import { NextResponse } from 'next/server';
import { APPLE_TOUCH_DATA_URI } from '@/lib/favicon-data';

/**
 * Serves the Apple touch icon (red tie on navy, 180x180 PNG) at
 * /apple-touch-icon.png, for iOS home-screen bookmarks.
 *
 * Same text-only constraint as the favicon: the PNG bytes live as base64 in
 * lib/favicon-data.ts and this route decodes them on demand.
 * next.config.js rewrites /apple-touch-icon.png here.
 */
export async function GET() {
  const base64 = APPLE_TOUCH_DATA_URI.split(',')[1] || '';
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
