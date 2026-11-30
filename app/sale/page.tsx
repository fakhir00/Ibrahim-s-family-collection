import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard, StoreShell } from '@/lib/site';
import { getStoreAsync } from '@/lib/store';
import { formatPKR } from '@/lib/types';
import { jsonLdString, breadcrumbJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Winter Sale',
  description:
    "Winter Sale at Ibrahim's Family Collection, Faisalabad — discounted suits, kurtas, abayas, kids wear and winter essentials, Cash on Delivery across Pakistan.",
  alternates: { canonical: '/sale' },
};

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

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label hero-anim anim-d1">Winter Sale</span>
          <h1 className="hero-anim anim-d2" style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Winter Sale</h1>
          <p className="hero-anim anim-d3" style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {products.length} styles on sale, sorted by the biggest saving first
            {biggest
              ? ` — up to ${formatPKR(biggest.compareAt! - biggest.price)} off the ${biggest.name}`
              : ''}
            . Cash on Delivery across Pakistan, delivery PKR 250, free over PKR 5,000.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 16px 48px' }}>
        {products.length === 0 ? (
          <p style={{ color: '#6b6a7d', lineHeight: 1.8 }}>
            No sale styles right now — please check back, or{' '}
            <Link href="/shop">browse the full collection</Link>.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
        <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 28, fontSize: 14 }}>
          The Men&rsquo;s Fleece Cargo Trousers (PKR 2,199) is our in-stock style; other styles
          shown are samples — call the store on{' '}
          <a href="tel:03210066789">0321-0066789</a> to confirm availability before ordering.
          Wrong size? Exchange it in store within 7 days — see the{' '}
          <Link href="/returns">Returns &amp; Exchanges page</Link>.
        </p>
        <p style={{ marginTop: 20 }}>
          <Link href="/new-arrivals" className="btn btn-navy">See what&rsquo;s new</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">Shop all</Link>
        </p>
      </section>
    </StoreShell>
  );
}
