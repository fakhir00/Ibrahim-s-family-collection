import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { StoreShell } from '@/lib/site';
import { getStoreAsync } from '@/lib/store';
import { SITE_URL, absoluteUrl, customSchemaString, jsonLdString, productJsonLd, breadcrumbJsonLd, robotsMetadata } from '@/lib/seo';
import { productSlug, productUrl } from '@/lib/types';
import type { Product } from '@/lib/types';
import ProductDetail from '@/components/ProductDetail';

/**
 * Always render live from the store at request time. Without this, a
 * product added through the admin could 404: the page must never be
 * prerendered/cached from the build-time seed catalogue, because the live
 * store (admin-added products included) is the only source of truth.
 */
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

/**
 * Product URLs use the product name, not the internal code:
 * /product/kids-bear-hood-winter-puffer-jacket-with-teddy-bag.
 * An old /product/<id> link still resolves — it permanently redirects
 * to the name URL, so bookmarks, bag links and old chatbot links keep
 * working. (The route folder stays [id] because the push route cannot
 * delete files — the param simply holds a slug now.)
 */
function findProduct(products: Product[], param: string): { product: Product; viaId: boolean } | null {
  const bySlug = products.find((p) => productSlug(p) === param);
  if (bySlug) return { product: bySlug, viaId: false };
  const byId = products.find((p) => p.id === param);
  return byId ? { product: byId, viaId: true } : null;
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const store = await getStoreAsync();
  const found = findProduct(store.products, params.id);
  if (!found) return { title: 'Product not found', robots: robotsMetadata(true) };
  const { product } = found;
  const description =
    `${product.name} (${product.category}) — PKR ${product.price.toLocaleString('en-PK')}. ` +
    `${product.description} Cash on Delivery across Pakistan.`;
  return {
    title: `${product.name} — PKR ${product.price.toLocaleString('en-PK')}`,
    // Search engines truncate around 160 chars; keep the price up front.
    description: description.length > 160 ? `${description.slice(0, 157).trimEnd()}…` : description,
    alternates: { canonical: productUrl(product) },
    robots: robotsMetadata(),
    openGraph: {
      type: 'website',
      siteName: "Ibrahim's Family Collection",
      locale: 'en_PK',
      title: product.name,
      description: product.description,
      url: `${SITE_URL}${productUrl(product)}`,
      images: [{ url: absoluteUrl(product.image), alt: product.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description,
      images: [absoluteUrl(product.image)],
    },
  };
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const store = await getStoreAsync();
  const found = findProduct(store.products, params.id);
  if (!found) notFound();
  const { product, viaId } = found;
  // Old code-style URL: send it to the name URL for good.
  if (viaId) permanentRedirect(productUrl(product));
  const related = store.products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <StoreShell>
      {/* Custom schema markup from the admin Products tab replaces the
          default Product schema when set; empty keeps the default. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: customSchemaString(product.schemaMarkup) ?? jsonLdString(productJsonLd(product)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: product.category, path: `/category/${product.category.toLowerCase()}` }, { name: product.name, path: productUrl(product) }])) }} />
      <ProductDetail product={product} related={related} />
    </StoreShell>
  );
}
