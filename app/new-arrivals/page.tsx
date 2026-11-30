import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard, StoreShell } from '@/lib/site';
import { getStoreAsync } from '@/lib/store';
import { jsonLdString, breadcrumbJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'New Arrivals',
  description:
    "New arrivals at Ibrahim's Family Collection, Faisalabad — the latest winter styles for Men, Women, Kids and Abaya, Cash on Delivery across Pakistan.",
  alternates: { canonical: '/new-arrivals' },
};

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'New Arrivals', path: '/new-arrivals' },
]);

export default async function NewArrivalsPage() {
  // Server-side, from the live store (getStore is sync). "New" = badge 'New', plus
  // the most recently added products (p15–p24, added 2026-11-27), newest first.
  const all = (await getStoreAsync()).products;
  const arrivals = all
    .filter((p) => p.badge === 'New' || Number(p.id.slice(1)) >= 15)
    .sort((a, b) => b.id.localeCompare(a.id));

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label hero-anim anim-d1">Fresh for winter</span>
          <h1 className="hero-anim anim-d2" style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>New Arrivals</h1>
          <p className="hero-anim anim-d3" style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            Our collection is updated for winter — the latest styles for the whole family,
            newest first. Cash on Delivery across Pakistan, delivery PKR 250, free over
            PKR 5,000.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 16px 48px' }}>
        {arrivals.length === 0 ? (
          <p style={{ color: '#6b6a7d', lineHeight: 1.8 }}>
            Nothing new just now — please check back, or{' '}
            <Link href="/shop">browse the full collection</Link>.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {arrivals.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
        <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 28, fontSize: 14 }}>
          The Men&rsquo;s Fleece Cargo Trousers (PKR 2,199) is our in-stock style; other styles
          shown are samples — call the store on{' '}
          <a href="tel:03210066789">0321-0066789</a> to confirm availability before ordering.
          Not sure about a size? See the <Link href="/size-guide">Size Guide</Link>.
        </p>
        <p style={{ marginTop: 20 }}>
          <Link href="/sale" className="btn btn-navy">Shop the Winter Sale</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">Shop all</Link>
        </p>
      </section>
    </StoreShell>
  );
}
