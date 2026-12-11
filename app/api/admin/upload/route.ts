import { NextResponse } from 'next/server';
import { dbSaveUploadedImage } from '@/lib/db';

/**
 * Admin image upload (Dec 2026) — POST /api/admin/upload.
 *
 * The admin panel used to take images only as pasted links. This route
 * accepts a file upload (multipart form field `file`) and stores it in
 * Turso (uploaded_images table), returning a URL the product form can use:
 *   { "url": "/api/uploaded-image/up-<time>-<random>" }
 *
 * Protected by middleware: /api/admin/* requires the admin session.
 * Only image files (JPEG/PNG/WebP) up to 5 MB are accepted. The admin
 * panel resizes to max 1024px JPEG before uploading, so stored images
 * stay small and match the store's 1024×1024 photo standard.
 */
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return NextResponse.json({ error: 'Only JPEG, PNG or WebP images.' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be under 5 MB.' }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const name = `up-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    await dbSaveUploadedImage(name, file.type, bytes.toString('base64'), bytes.length);
    return NextResponse.json({ url: `/api/uploaded-image/${name}`, name, size: bytes.length });
  } catch {
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 });
  }
}
