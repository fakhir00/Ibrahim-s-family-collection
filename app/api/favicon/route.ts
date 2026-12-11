import { NextResponse } from 'next/server';
import { FAVICON_DATA_URI } from '@/lib/favicon-data';

/**
 * Serves the favicon (red tie on navy, 48x48 PNG) at /favicon.ico.
 *
 * Why a route and not public/favicon.ico: the git snapshot push that deploys
 * this repo validates every file as UTF-8 text, so a binary file cannot be
 * pushed through it. The PNG bytes live as base64 in lib/favicon-data.ts
 * (text) and this route decodes them on demand. next.config.js rewrites
 * /favicon.ico here.
 */
export async function GET() {
  const base64 = FAVICON_DATA_URI.split(',')[1] || '';
  const bytes = Buffer.from(base64, 'base64');
  return new NextResponse(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Length': String(bytes.length),
    },
  });
}
