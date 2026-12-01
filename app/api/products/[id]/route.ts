import { NextResponse } from 'next/server';
import { deleteProductAsync, getProductsAsync, saveProductAsync } from '@/lib/store';
import { parseCommaList } from '@/lib/types';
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
    await saveProductAsync(updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const deleted = await deleteProductAsync(params.id);
  if (!deleted) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json({ deleted: params.id });
}
