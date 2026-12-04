import { NextResponse } from 'next/server';
import { PRODUCT_IMAGES } from '@/lib/product-images';
import { BATCH1_IMAGES } from '@/lib/product-images-batch1';

/**
 * Serves product photos as real JPEGs.
 *
 * Same pattern as /api/logo: the git snapshot push accepts UTF-8 text
 * only, so binary images cannot be pushed as files — the JPEG bytes live
 * as base64 in lib/product-images.ts (bear jacket) and
 * lib/product-images-batch1.ts (28 Madina Garments designs, Dec 4;
 * split out because one 6.8 MB file exceeds the push transport limit)
 * and this route decodes them on demand. Used for per-colour product
 * photos, e.g. /api/product-image/bear-jacket-olive
 */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const dataUri = PRODUCT_IMAGES[params.name] ?? BATCH1_IMAGES[params.name];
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
