import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { promisify } from 'util';
import { getAdminPasswordHashOverride } from './store';

/**
 * Admin auth for Ibrahim's Family Collection.
 *
 * Password: stored ONLY as a hash in the ADMIN_PASSWORD_HASH env var
 * (set in Vercel Dashboard / .env.local for local dev). The plaintext
 * password is never written to any file.
 *
 * Hash format is scrypt: `scrypt:v1:<salt hex>:<key hex>` (no `$`
 * characters). This is deliberate: a bcrypt hash (`$2b$12$…`) stored in a
 * `.env.local` file gets MANGLED by Next.js's dotenv-expand, which treats
 * each `$…` segment as a variable reference (verified 2026-11-30:
 * `$2b$12$gn34…` loaded as `.fP6`, so no password could ever verify).
 * Vercel Dashboard env vars are injected straight into process.env and are
 * NOT mangled, but scrypt is used everywhere for one consistent format.
 * Verification still accepts a legacy `$2…` bcrypt hash (e.g. one set
 * directly in Vercel) as a fallback.
 *
 * If the password was changed from the Admin panel while a database is
 * connected, the new hash is stored in the settings table and takes
 * precedence over the env var (see lib/db.ts dbGetAdminPasswordHash).
 *
 * Session: a signed cookie `ifc_admin` — base64url({exp}).HMAC-SHA256 —
 * httpOnly, SameSite=Lax, Secure in production, 12-hour expiry.
 */

export const COOKIE_NAME = 'ifc_admin';
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const scryptAsync = promisify(crypto.scrypt);

// Dummy scrypt hash used only so a missing configuration takes about the
// same time as a real verify (avoids leaking "no password configured"
// by timing).
const DUMMY_SCRYPT_HASH = (() => {
  const salt = Buffer.alloc(16, 7);
  const key = crypto.scryptSync('dummy-password-never-matches', salt, 64);
  return `scrypt:v1:${salt.toString('hex')}:${key.toString('hex')}`;
})();

let ephemeralSecret: string | null = null;

/** Session signing secret. Env var is set in Vercel + .env.local; the
 *  ephemeral fallback only keeps local dev working without one (sessions
 *  then do not survive a server restart). */
export function getSessionSecret(): string {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralSecret;
}

/** Effective admin password hash: DB override first, then env var. */
export async function getAdminPasswordHash(): Promise<string | null> {
  try {
    const override = await getAdminPasswordHashOverride();
    if (override) return override;
  } catch {
    // DB unavailable — fall through to the env var.
  }
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  return envHash && envHash.length > 0 ? envHash : null;
}

export async function isAdminConfigured(): Promise<boolean> {
  return (await getAdminPasswordHash()) !== null;
}

/** Timing-safe password check: always runs a real hash compare, even when
 *  no hash is configured (against a dummy hash, which always fails). */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const hash = (await getAdminPasswordHash()) ?? DUMMY_SCRYPT_HASH;
  try {
    if (hash.startsWith('scrypt:')) {
      const [, , saltHex, keyHex] = hash.split(':');
      const salt = Buffer.from(saltHex, 'hex');
      const expected = Buffer.from(keyHex, 'hex');
      const derived = (await scryptAsync(password, salt, 64)) as Buffer;
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    }
    // Legacy bcrypt hash (only ever valid when set directly as an env var,
    // e.g. in Vercel — a bcrypt hash in a .env file is mangled, see above).
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt:v1:${salt.toString('hex')}:${key.toString('hex')}`;
}

function sign(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('hex');
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expected = sign(payloadB64);
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function isAuthenticated(req: Request): boolean {
  const cookie = req.headers.get('cookie') ?? '';
  const match = cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(COOKIE_NAME + '='));
  if (!match) return false;
  return verifySessionToken(decodeURIComponent(match.slice(COOKIE_NAME.length + 1)));
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  };
}
