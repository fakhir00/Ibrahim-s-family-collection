import { NextRequest, NextResponse } from 'next/server';

/**
 * Protects /admin pages and /api write routes.
 *
 * Pages: unauthenticated /admin* (except /admin/login) redirect to /admin/login.
 * API: unauthenticated writes get 401 JSON.
 *
 * Public (no login needed):
 *   GET  /api/products, GET /api/settings
 *   GET  /api/orders/[id]        (public track-order lookup)
 *   POST /api/orders             (customer checkout)
 *   POST /api/auth/login, POST /api/auth/logout
 * Login required:
 *   GET  /api/orders             (order list)
 *   POST/PUT/PATCH/DELETE on /api/products, /api/orders, /api/settings
 *   /api/admin/change-password
 *
 * The session cookie `ifc_admin` is `<base64url({exp})>.<hex HMAC-SHA256>`
 * signed with ADMIN_SESSION_SECRET (lib/auth.ts). Verification here uses
 * WebCrypto because middleware runs on the Edge runtime.
 */

const COOKIE_NAME = 'ifc_admin';

async function verifySessionToken(token: string): Promise<boolean> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const mac = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(payloadB64),
    );
    const expected = [...new Uint8Array(mac)]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    if (sig.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
    if (diff !== 0) return false;
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function readSessionCookie(req: NextRequest): string | undefined {
  return req.cookies.get(COOKIE_NAME)?.value;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const authed = await verifySessionToken(readSessionCookie(req) ?? '');

  // --- Admin pages ---
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return NextResponse.next();
  }
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (authed) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    return NextResponse.redirect(url);
  }

  // --- API routes ---
  if (pathname.startsWith('/api/')) {
    const method = req.method.toUpperCase();
    const isWrite = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';

    // Always public: login/logout, public GETs, customer checkout.
    if (pathname === '/api/auth/login' || pathname === '/api/auth/logout') {
      return NextResponse.next();
    }
    if (method === 'GET' && (pathname === '/api/products' || pathname === '/api/settings')) {
      return NextResponse.next();
    }
    if (method === 'GET' && pathname.startsWith('/api/orders/')) {
      return NextResponse.next(); // public track-order lookup
    }
    if (method === 'POST' && pathname === '/api/orders') {
      return NextResponse.next(); // customer checkout
    }
    if (method === 'POST' && pathname === '/api/chat') {
      return NextResponse.next(); // public AI assistant
    }

    // Everything else under /api/products, /api/orders, /api/settings,
    // /api/admin/* (and any other /api write) requires login.
    if (isWrite || pathname === '/api/orders' || pathname.startsWith('/api/admin/')) {
      if (authed) return NextResponse.next();
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
