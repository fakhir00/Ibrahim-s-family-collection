import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard, StoreShell } from '@/lib/site';
import { getContent, getStoreAsync } from '@/lib/store';
import { fillTemplate } from '@/lib/content';
import { RichText } from '@/components/RichText';
import { formatPKR } from '@/lib/types';
import { jsonLdString, breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Winter Sale',
  description:
    "Winter Sale at Ibrahim's Family Collection, Faisalabad — discounted suits, kurtas, kids wear and winter essentials, Cash on Delivery across Pakistan.",
  path: '/sale',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Winter Sale', path: '/sale' },
]);

export default async function SalePage() {
  // Server-side, from the live store (getStore is sync). Discounted = compareAt > price,
  // sorted by biggest rupee saving first.
  const products = (await getStoreAsync()).products
    .filter((p) => p.compareAt && p.compareAt > p.price)
    .sort((a, b) => (b.compareAt! - b.price) - (a.compareAt! - a.price));
  const biggest = products[0];
  const c = await getContent();

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label hero-anim anim-d1">{c('sale.eyebrow')}</span>
          <h1 className="hero-anim anim-d2" style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{c('sale.heading')}</h1>
          <p className="hero-anim anim-d3" style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {fillTemplate(c('sale.intro'), {
              count: products.length,
              saving: biggest ? formatPKR(biggest.compareAt! - biggest.price) : '',
              product: biggest ? biggest.name : '',
            })}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 16px 48px' }}>
        {products.length === 0 ? (
          <p style={{ color: '#6b6a7d', lineHeight: 1.8 }}>
            <RichText text={c('sale.emptyText')} />
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
        <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 28, fontSize: 14 }}>
          <RichText text={c('sale.note')} />
        </p>
        <p style={{ marginTop: 20 }}>
          <Link href="/new-arrivals" className="btn btn-navy">{c('sale.newButton')}</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">{c('sale.shopButton')}</Link>
        </p>
      </section>
    </StoreShell>
  );
}
