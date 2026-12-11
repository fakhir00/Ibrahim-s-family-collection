import { NextResponse } from 'next/server';
import { dbGetUploadedImage } from '@/lib/db';

/**
 * Serves admin-uploaded images stored in Turso (uploaded_images table).
 * Public GET — same pattern as /api/product-image/[name]: real image
 * bytes with immutable caching. Only names the upload route generates
 * (up-<time>-<random>) are valid.
 */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const name = params.name;
  if (!/^up-[a-z0-9]+-[a-z0-9]+$/.test(name)) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }
  const img = await dbGetUploadedImage(name);
  if (!img) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }
  const bytes = Buffer.from(img.data, 'base64');
  return new NextResponse(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': img.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Length': String(bytes.length),
    },
  });
}
