import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Service',
  description:
    "Terms for shopping at Ibrahim's Family Collection, Faisalabad — prices in PKR, Cash on Delivery, order confirmation, stock and 7-day in-store exchange.",
  path: '/terms',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Terms of Service', path: '/terms' },
]);

export default function TermsPage() {
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">Ibrahim&rsquo;s Family Collection</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Terms of Service</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            The plain terms for ordering from our Faisalabad store and this website.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>Prices and payment</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            All prices on this website are in Pakistani Rupees (PKR). We accept Cash on Delivery
            (COD) only — you pay in cash when your order arrives. We do not accept cards, bank
            transfers or mobile wallets online. Delivery costs PKR 250, and is free on orders
            over PKR 5,000.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Order confirmation</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            When you place an order you receive an order ID — keep it safe, it is how you{' '}
            <Link href="/track">track your order</Link>. We may call you on the phone number
            you gave to confirm your order and address before packing. If we cannot reach you,
            your order may be delayed or cancelled.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Stock</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Stock shown on the website is what the store has on hand. If an item sells out
            between your order and packing, we will call you to offer a replacement size or
            colour, or to cancel that item from your order.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Exchange</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Wrong size or a faulty item? Bring it to the store within 7 days of receiving it,
            with your order ID, and we will exchange it. Items must be unworn and unwashed.
            There are no cash refunds on Cash on Delivery orders — exchanges are for another
            item or store credit. Full details are on our{' '}
            <Link href="/returns">Returns &amp; Exchanges page</Link>.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Our right to cancel</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            We may cancel an order if the item is out of stock, the delivery address is
            incomplete or cannot be delivered to, or we cannot confirm the order with you. If
            we cancel, you owe nothing — no payment is taken before delivery.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>The store</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Ibrahim&rsquo;s Family Collection is a family clothing store in Faisalabad, Pakistan —
            ABC Road, Near Ideal Bakery, Gulfishan Colony. Open 10am–8pm, Monday to Saturday,
            closed on Sundays. These terms are governed by the laws of Pakistan. Questions? Call{' '}
            <a href="tel:03210066789">0321-0066789</a> or email{' '}
            <a href="mailto:info@ibrahimsfc.com">info@ibrahimsfc.com</a>.
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/shipping" className="btn btn-navy">Delivery information</Link>{' '}
          <Link href="/returns" className="btn btn-ghost">Returns &amp; exchanges</Link>
        </p>
        <p style={{ color: '#6b6a7d', fontSize: 13, marginTop: 16 }}>
          Last updated: November 2026. Store: Ibrahim&rsquo;s Family Collection, Faisalabad, Pakistan.
        </p>
      </section>
    </StoreShell>
  );
}
