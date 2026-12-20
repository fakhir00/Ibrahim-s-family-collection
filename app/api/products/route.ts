import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getProductsAsync, saveProductAsync } from '@/lib/store';
import { parseColourGallery, parseColourImages, parseCommaList, validateSchemaMarkup } from '@/lib/types';
import type { Product } from '@/lib/types';

export async function GET() {
  return NextResponse.json(await getProductsAsync());
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Product>;
    if (!body.name || typeof body.price !== 'number' || !body.category) {
      return NextResponse.json(
        { error: 'name, price and category are required' },
        { status: 400 },
      );
    }
    const schema = validateSchemaMarkup(body.schemaMarkup);
    if ('error' in schema) {
      return NextResponse.json({ error: schema.error }, { status: 400 });
    }
    const sizes = parseCommaList(body.sizes);
    const product: Product = {
      id: 'p' + Date.now().toString(36),
      name: body.name,
      price: body.price,
      compareAt: body.compareAt,
      category: body.category,
      sizes: sizes.length ? sizes : ['One Size'],
      colours: parseCommaList(body.colours),
      stock: typeof body.stock === 'number' ? body.stock : 0,
      image: body.image || '',
      images: parseColourImages(body.images),
      gallery: parseColourGallery(body.gallery),
      badge: body.badge,
      description: body.description || '',
      schemaMarkup: schema.value || undefined,
    };
    await saveProductAsync(product);
    // Purge list renders so the new product shows up immediately.
    revalidatePath('/shop');
    revalidatePath('/');
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
}
