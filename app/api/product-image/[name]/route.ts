import { NextResponse } from 'next/server';
import { PRODUCT_IMAGES } from '@/lib/product-images';
import { BATCH1_IMAGES } from '@/lib/product-images-batch1';
import { POMELLI1_IMAGES } from '@/lib/product-images-pomelli1';
import { POMELLI2_IMAGES } from '@/lib/product-images-pomelli2';
import { POMELLI3_IMAGES } from '@/lib/product-images-pomelli3';
import { POMELLI4_IMAGES } from '@/lib/product-images-pomelli4';
import { POMELLI_REDO1_IMAGES } from '@/lib/product-images-pomelli-redo1';
import { POMELLI_REDO2_IMAGES } from '@/lib/product-images-pomelli-redo2';
import { POMELLI_REDO3_IMAGES } from '@/lib/product-images-pomelli-redo3';
import { POMELLI_REDO4_IMAGES } from '@/lib/product-images-pomelli-redo4';
import { POMELLI_REDO5_IMAGES } from '@/lib/product-images-pomelli-redo5';
import { POMELLI_REDO6_IMAGES } from '@/lib/product-images-pomelli-redo6';
import { POMELLI_REDO7_IMAGES } from '@/lib/product-images-pomelli-redo7';
import { POMELLI_REDO8_IMAGES } from '@/lib/product-images-pomelli-redo8';
import { POMELLI_REDO9_IMAGES } from '@/lib/product-images-pomelli-redo9';
import { POMELLI_REDO10_IMAGES } from '@/lib/product-images-pomelli-redo10';
import { POMELLI_REDO11_IMAGES } from '@/lib/product-images-pomelli-redo11';
import { POMELLI_REDO12_IMAGES } from '@/lib/product-images-pomelli-redo12';
import { POMELLI_REDO13_IMAGES } from '@/lib/product-images-pomelli-redo13';
import { POMELLI_REDO14_IMAGES } from '@/lib/product-images-pomelli-redo14';
import { POMELLI_REDO15_IMAGES } from '@/lib/product-images-pomelli-redo15';
import { POMELLI_REDO16_IMAGES } from '@/lib/product-images-pomelli-redo16';
import { POMELLI_REDO17_IMAGES } from '@/lib/product-images-pomelli-redo17';
import { POMELLI_REDO18_IMAGES } from '@/lib/product-images-pomelli-redo18';
import { POMELLI_REDO19_IMAGES } from '@/lib/product-images-pomelli-redo19';
import { POMELLI_REDO20_IMAGES } from '@/lib/product-images-pomelli-redo20';
import { POMELLI_REDO21_IMAGES } from '@/lib/product-images-pomelli-redo21';
import { POMELLI_REDO22_IMAGES } from '@/lib/product-images-pomelli-redo22';
import { POMELLI_REDO23_IMAGES } from '@/lib/product-images-pomelli-redo23';
import { POMELLI_REDO24_IMAGES } from '@/lib/product-images-pomelli-redo24';
import { POMELLI_REDO25_IMAGES } from '@/lib/product-images-pomelli-redo25';
import { POMELLI_REDO26_IMAGES } from '@/lib/product-images-pomelli-redo26';
import { POMELLI_REDO27_IMAGES } from '@/lib/product-images-pomelli-redo27';
import { POMELLI_REDO28_IMAGES } from '@/lib/product-images-pomelli-redo28';
import { POMELLI_REDO29_IMAGES } from '@/lib/product-images-pomelli-redo29';
import { POMELLI_REDO30_IMAGES } from '@/lib/product-images-pomelli-redo30';
import { POMELLI_REDO32_IMAGES } from '@/lib/product-images-pomelli-redo32';
import { POMELLI_REDO33_IMAGES } from '@/lib/product-images-pomelli-redo33';
import { POMELLI_REDO34_IMAGES } from '@/lib/product-images-pomelli-redo34';
import { SHOES1_IMAGES } from '@/lib/product-images-shoes1';
import { SHOES1B_IMAGES } from '@/lib/product-images-shoes1b';
import { SHOES2_IMAGES } from '@/lib/product-images-shoes2';
import { SHOES3_IMAGES } from '@/lib/product-images-shoes3';
import { SHOES4_IMAGES } from '@/lib/product-images-shoes4';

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
 * and lib/product-images-pomelli3.ts / -pomelli4.ts (batch 3 + 4 shots,
 * Dec 4, new account fakhirbaig847@gmail.com; same split, 19 shots each)
 * and this route decodes them on demand. Used for per-colour product
 * photos, e.g. /api/product-image/bear-jacket-olive
 */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const dataUri = PRODUCT_IMAGES[params.name] ?? BATCH1_IMAGES[params.name] ?? POMELLI1_IMAGES[params.name] ?? POMELLI2_IMAGES[params.name] ?? POMELLI3_IMAGES[params.name] ?? POMELLI4_IMAGES[params.name] ?? POMELLI_REDO1_IMAGES[params.name] ?? POMELLI_REDO2_IMAGES[params.name] ?? POMELLI_REDO3_IMAGES[params.name] ?? POMELLI_REDO4_IMAGES[params.name] ?? POMELLI_REDO5_IMAGES[params.name] ?? POMELLI_REDO6_IMAGES[params.name] ?? POMELLI_REDO7_IMAGES[params.name] ?? POMELLI_REDO8_IMAGES[params.name] ?? POMELLI_REDO9_IMAGES[params.name] ?? POMELLI_REDO10_IMAGES[params.name] ?? POMELLI_REDO11_IMAGES[params.name] ?? POMELLI_REDO12_IMAGES[params.name] ?? POMELLI_REDO13_IMAGES[params.name] ?? POMELLI_REDO14_IMAGES[params.name] ?? POMELLI_REDO15_IMAGES[params.name] ?? POMELLI_REDO16_IMAGES[params.name] ?? POMELLI_REDO17_IMAGES[params.name] ?? POMELLI_REDO18_IMAGES[params.name] ?? POMELLI_REDO19_IMAGES[params.name] ?? POMELLI_REDO20_IMAGES[params.name] ?? POMELLI_REDO21_IMAGES[params.name] ?? POMELLI_REDO22_IMAGES[params.name] ?? POMELLI_REDO23_IMAGES[params.name] ?? POMELLI_REDO24_IMAGES[params.name] ?? POMELLI_REDO25_IMAGES[params.name] ?? POMELLI_REDO26_IMAGES[params.name] ?? POMELLI_REDO27_IMAGES[params.name] ?? POMELLI_REDO28_IMAGES[params.name] ?? POMELLI_REDO29_IMAGES[params.name] ?? POMELLI_REDO30_IMAGES[params.name] ?? POMELLI_REDO32_IMAGES[params.name] ?? POMELLI_REDO33_IMAGES[params.name] ?? POMELLI_REDO34_IMAGES[params.name] ?? SHOES1_IMAGES[params.name] ?? SHOES1B_IMAGES[params.name] ?? SHOES2_IMAGES[params.name] ?? SHOES3_IMAGES[params.name] ?? SHOES4_IMAGES[params.name];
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
