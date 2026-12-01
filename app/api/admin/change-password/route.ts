import { NextResponse } from 'next/server';
import {
  hashPassword,
  isAuthenticated,
  verifyAdminPassword,
} from '@/lib/auth';
import { isDatabaseBacked, setAdminPasswordHashOverride } from '@/lib/store';

/**
 * Change the admin password. Requires the current password; the new one
 * must be at least 12 characters.
 *
 * Persistence:
 * - If a database is connected (TURSO_DATABASE_URL set), the new bcrypt hash is
 *   stored in the settings table and takes precedence over the
 *   ADMIN_PASSWORD_HASH env var from then on.
 * - Without a database the hash cannot be persisted by the server: the
 *   response says so and the owner must update the ADMIN_PASSWORD_HASH
 *   env var in the Vercel Dashboard (see README-DB-SETUP.md) and redeploy.
 *   The old password keeps working until then.
 */
export async function POST(req: Request) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (typeof body.newPassword !== 'string' || body.newPassword.length < 12) {
      return NextResponse.json(
        { error: 'New password must be at least 12 characters' },
        { status: 400 },
      );
    }
    if (typeof body.currentPassword !== 'string') {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    if (!(await verifyAdminPassword(body.currentPassword))) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    const newHash = await hashPassword(body.newPassword);
    if (isDatabaseBacked()) {
      await setAdminPasswordHashOverride(newHash);
      return NextResponse.json({
        ok: true,
        persisted: 'database',
        message: 'Password changed and saved to the database.',
      });
    }
    return NextResponse.json({
      ok: false,
      persisted: 'env-var-required',
      message:
        'No database is connected, so the new password could not be saved. ' +
        'Update the ADMIN_PASSWORD_HASH env var in the Vercel Dashboard (see README-DB-SETUP.md) and redeploy. ' +
        'Your old password still works until then.',
    });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}
