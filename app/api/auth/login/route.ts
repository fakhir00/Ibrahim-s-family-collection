import { NextResponse } from 'next/server';
import {
  COOKIE_NAME,
  createSessionToken,
  isAdminConfigured,
  sessionCookieOptions,
  verifyAdminPassword,
} from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { password?: string };
    if (typeof body.password !== 'string' || body.password.length === 0) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    if (!(await isAdminConfigured())) {
      // Same generic response as a wrong password — do not leak config state.
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    if (!(await verifyAdminPassword(body.password))) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, createSessionToken(), sessionCookieOptions());
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}
