import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Returns & Exchanges',
  description:
    "7-day in-store exchange at Ibrahim's Family Collection, Faisalabad — wrong size or faulty item, unworn and unwashed, with your order ID. Exchange or store credit, no cash refunds on COD orders.",
  path: '/returns',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Returns & Exchanges', path: '/returns' },
]);

export default function ReturnsPage() {
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">7-day exchange · In store</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Returns &amp; Exchanges</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            Wrong size or a faulty piece? Bring it back to the store within 7 days and we will
            sort it out.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>7-day in-store exchange</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            You have 7 days from receiving your order to exchange an item for the wrong size or a
            fault. Exchanges are done in the store — bring the item to Ibrahim&rsquo;s Family
            Collection, ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad (open 10am–8pm,
            Monday to Saturday, closed on Sundays), together with your order ID.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Condition</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Items must be unworn and unwashed, in the same condition they arrived in. We cannot
            exchange items that have been worn, washed or altered.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Faulty items</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            If an item arrives faulty — a stitching fault, a stain, or damage in delivery — bring
            it to the store with your order ID and we will exchange it for the same item or, if
            it is out of stock, for another item of the same value or store credit.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>No cash refunds</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Because all orders are Cash on Delivery, there are no cash refunds. Exchanges are for
            another item or for store credit to use in the store.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Not sure about a size?</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Check the <Link href="/size-guide">Size Guide</Link> before ordering, or call the
            store on <a href="tel:03210066789">0321-0066789</a> and we will help you pick the
            right size. For delivery questions, see the{' '}
            <Link href="/shipping">Shipping &amp; Delivery page</Link>.
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/size-guide" className="btn btn-navy">Check the size guide</Link>{' '}
          <Link href="/contact" className="btn btn-ghost">Contact the store</Link>
        </p>
      </section>
    </StoreShell>
  );
}
