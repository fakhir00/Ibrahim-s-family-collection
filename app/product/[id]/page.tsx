import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StoreShell } from '@/lib/site';
import { getStoreAsync } from '@/lib/store';
import { SITE_URL, jsonLdString, productJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import ProductDetail from '@/components/ProductDetail';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const store = await getStoreAsync();
  const product = store.products.find((p) => p.id === params.id);
  if (!product) return { title: 'Product not found' };
  return {
    title: `${product.name} — ${product.price.toLocaleString('en-PK')} PKR`,
    description: `${product.name} (${product.category}) — PKR ${product.price.toLocaleString('en-PK')}. ${product.description} Cash on Delivery across Pakistan.`,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title: product.name,
      description: product.description,
      url: `${SITE_URL}/product/${product.id}`,
      images: [{ url: product.image }],
    },
  };
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const store = await getStoreAsync();
  const product = store.products.find((p) => p.id === params.id);
  if (!product) notFound();
  const related = store.products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(productJsonLd(product)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: product.category, path: `/category/${product.category.toLowerCase()}` }, { name: product.name, path: `/product/${product.id}` }])) }} />
      <ProductDetail product={product} related={related} />
    </StoreShell>
  );
}
