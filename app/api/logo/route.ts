import { NextResponse } from 'next/server';
import { LOGO_WIDE_DATA_URI } from '@/lib/logo-data';

/**
 * Serves the cropped wide logo as a real PNG.
 *
 * Why a route and not public/logo.png: the git snapshot push that deploys
 * this repo validates every file as UTF-8 text, so a binary PNG cannot be
 * pushed through it — and the GitHub file API only accepts text content, so
 * the PNG cannot be uploaded that way either. The PNG bytes live as base64
 * in lib/logo-data.ts (text) and this route decodes them on demand.
 */
export async function GET() {
  const base64 = LOGO_WIDE_DATA_URI.split(',')[1] || '';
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
