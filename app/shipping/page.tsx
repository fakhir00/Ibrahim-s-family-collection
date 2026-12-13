import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Shipping & Delivery',
  description:
    "Nationwide Cash on Delivery across Pakistan from Ibrahim's Family Collection, Faisalabad. Delivery PKR 250, free on orders over PKR 5,000.",
  path: '/shipping',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Shipping & Delivery', path: '/shipping' },
]);

export default function ShippingPage() {
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">Cash on Delivery · All Pakistan</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Shipping &amp; Delivery</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            We deliver to homes across Pakistan — and you only pay when your order arrives.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 20 }}>Delivery charges</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8 }}>
              Delivery is PKR 250 anywhere in Pakistan. Orders over PKR 5,000 are delivered free.
            </p>
          </div>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 20 }}>Cash on Delivery</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8 }}>
              Pay in cash when your order arrives. No advance payment, no card needed.
            </p>
          </div>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 20 }}>Nationwide</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8 }}>
              We deliver across Pakistan by courier — Faisalabad, Lahore, Islamabad, Karachi and
              beyond.
            </p>
          </div>
        </div>

        <div className="card" style={{ padding: 28, marginTop: 24 }}>
          <h2 style={{ fontSize: 24 }}>How delivery works</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            After you place your order, we may call you to confirm it. Your order is then packed
            at the store and handed to our courier for delivery. You can follow it with your
            order ID on the <Link href="/track">Track Your Order page</Link>.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Give a complete address</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Please write your full delivery address — house number, street, area and city — and a
            phone number where the courier can reach you. An incomplete address is the most common
            reason a delivery is delayed. If your address changes after ordering, call the store
            as soon as you can.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Questions about your delivery?</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Call the store on <a href="tel:03210066789">0321-0066789</a> (10am–8pm, Monday to
            Saturday) or email <a href="mailto:info@ibrahimsfc.com">info@ibrahimsfc.com</a> — and
            keep your order ID ready so we can find your order quickly. You can also visit us at
            ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad.
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/track" className="btn btn-navy">Track your order</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">Shop the collection</Link>
        </p>
      </section>
    </StoreShell>
  );
}
