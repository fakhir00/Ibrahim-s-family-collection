import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { deleteProductAsync, getProductsAsync, saveProductAsync } from '@/lib/store';
import { parseColourGallery, parseColourImages, parseCommaList, productUrl, slugify, validateSchemaMarkup } from '@/lib/types';
import type { Product } from '@/lib/types';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = (await req.json()) as Partial<Product>;
    const products = await getProductsAsync();
    const existing = products.find((p) => p.id === params.id);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    const updated: Product = { ...existing, ...body, id: params.id };
    // Sizes/colours must stay arrays — a stray string ("SMLXL") would
    // render as one size chip. Normalise any string the same way as POST.
    if (body.sizes !== undefined) {
      const sizes = parseCommaList(body.sizes);
      updated.sizes = sizes.length ? sizes : ['One Size'];
    }
    if (body.colours !== undefined) updated.colours = parseCommaList(body.colours);
    if (body.images !== undefined) updated.images = parseColourImages(body.images);
    if (body.gallery !== undefined) updated.gallery = parseColourGallery(body.gallery);
    if (body.schemaMarkup !== undefined) {
      const schema = validateSchemaMarkup(body.schemaMarkup);
      if ('error' in schema) {
        return NextResponse.json({ error: schema.error }, { status: 400 });
      }
      updated.schemaMarkup = schema.value || undefined;
    }
    // Keep the URL in step with the name: a renamed product gets a fresh
    // slug from its new name (Dec 4, 2026 — the owner wants supplier codes
    // out of both the title and the URL). An explicit slug in the body wins.
    if (body.name !== undefined && body.slug === undefined) {
      updated.slug = slugify(updated.name);
    }
    await saveProductAsync(updated);
    // Purge any cached render of this product (a deleted/edited product's
    // page must not keep serving after the change — observed live Dec 1:
    // a deleted test product's page kept returning 200 from a cached render
    // even after a redeploy, while the catalogue API already showed it gone).
    revalidatePath(`/product/${params.id}`);
    revalidatePath(productUrl(updated));
    revalidatePath('/shop');
    revalidatePath('/');
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  // Purge any cached render of this product page FIRST, even if the row is
  // already gone (a delete attempt means this URL must stop serving it —
  // the ghost render of a deleted product is purged by this call).
  const doomed = (await getProductsAsync()).find((p) => p.id === params.id);
  revalidatePath(`/product/${params.id}`);
  if (doomed) revalidatePath(productUrl(doomed));
  revalidatePath('/shop');
  revalidatePath('/');
  const deleted = await deleteProductAsync(params.id);
  if (!deleted) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json({ deleted: params.id });
}
