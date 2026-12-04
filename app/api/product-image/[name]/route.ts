import { NextResponse } from 'next/server';
import { PRODUCT_IMAGES } from '@/lib/product-images';
import { BATCH1_IMAGES } from '@/lib/product-images-batch1';
import { POMELLI1_IMAGES } from '@/lib/product-images-pomelli1';
import { POMELLI2_IMAGES } from '@/lib/product-images-pomelli2';

/**
 * Serves product photos as real JPEGs.
 *
 * Same pattern as /api/logo: the git snapshot push accepts UTF-8 text
 * only, so binary images cannot be pushed as files — the JPEG bytes live
 * as base64 in lib/product-images.ts (bear jacket),
 * lib/product-images-batch1.ts (28 Madina Garments designs, Dec 4) and
 * lib/product-images-pomelli1.ts / -pomelli2.ts (Pomelli Photoshoot
 * Model Try On / Flatlay / In Use shots, Dec 4; split in two because
 * one 6.8 MB file exceeds the push transport limit — HTTP 413, Dec 4)
 * and this route decodes them on demand. Used for per-colour product
 * photos, e.g. /api/product-image/bear-jacket-olive
 */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const dataUri = PRODUCT_IMAGES[params.name] ?? BATCH1_IMAGES[params.name] ?? POMELLI1_IMAGES[params.name] ?? POMELLI2_IMAGES[params.name];
  if (!dataUri) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }
  const base64 = dataUri.split(',')[1] || '';
  const bytes = Buffer.from(base64, 'base64');
  return new NextResponse(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Length': String(bytes.length),
    },
  });
}
