import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    "Answers about Ibrahim's Family Collection — delivery charges, Cash on Delivery, tracking your order, exchanges, sizing and how to contact the Faisalabad store.",
  alternates: { canonical: '/faq' },
};

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Frequently Asked Questions', path: '/faq' },
]);

const QA: { q: string; a: React.ReactNode }[] = [
  {
    q: 'How much is delivery?',
    a: (
      <>
        Delivery is PKR 250 anywhere in Pakistan, and free on orders over PKR 5,000. Full
        details are on the <Link href="/shipping">Shipping &amp; Delivery page</Link>.
      </>
    ),
  },
  {
    q: 'Do you take Cash on Delivery?',
    a: (
      <>
        Yes — Cash on Delivery (COD) is our only payment method. You pay in cash when your
        order arrives. We do not accept cards, bank transfers or mobile wallets online.
      </>
    ),
  },
  {
    q: 'How do I track my order?',
    a: (
      <>
        Keep the order ID you received when you placed your order, then enter it on the{' '}
        <Link href="/track">Track Your Order page</Link> to see its status. If you have lost
        your order ID, call the store on <a href="tel:03210066789">0321-0066789</a> and we will
        look it up for you.
      </>
    ),
  },
  {
    q: 'What is your exchange policy?',
    a: (
      <>
        Wrong size or a faulty item can be exchanged in the store within 7 days of receiving
        it. Bring the item — unworn and unwashed — with your order ID to ABC Road, Near Ideal
        Bakery, Gulfishan Colony, Faisalabad. There are no cash refunds on COD orders;
        exchanges are for another item or store credit. See the{' '}
        <Link href="/returns">Returns &amp; Exchanges page</Link>.
      </>
    ),
  },
  {
    q: 'How do I choose the right size?',
    a: (
      <>
        Trousers come in waist sizes 28–36 inches; suits, kurtas and abayas in S, M, L and XL;
        kids wear by age (2–3Y to 8–9Y); shawls and dupattas are one size. The{' '}
        <Link href="/size-guide">Size Guide</Link> explains how to measure, and if you are
        still unsure, call us on <a href="tel:03210066789">0321-0066789</a>.
      </>
    ),
  },
  {
    q: 'What payment methods do you accept?',
    a: <>Cash on Delivery only — pay in cash when your order arrives. No advance payment is needed.</>,
  },
  {
    q: 'Where is the store, and when is it open?',
    a: (
      <>
        ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad. Open 10am–8pm, Monday to
        Saturday, closed on Sundays. Phone <a href="tel:03210066789">0321-0066789</a>, email{' '}
        <a href="mailto:info@ibrahimsfc.com">info@ibrahimsfc.com</a>. You can also message us
        on Facebook —{' '}
        <a href="https://www.facebook.com/ibrahimsfc.official/" target="_blank" rel="noreferrer">
          facebook.com/ibrahimsfc.official
        </a>
        .
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">Ibrahim&rsquo;s Family Collection</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Frequently Asked Questions</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            Delivery, payment, tracking, exchanges and sizing — answered plainly.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div style={{ display: 'grid', gap: 16 }}>
          {QA.map((item) => (
            <div key={item.q} className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20 }}>{item.q}</h2>
              <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 8 }}>{item.a}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 32, background: '#f4efe6', borderRadius: 16, padding: '28px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: 24 }}>Still have a question?</h2>
            <p style={{ color: '#6b6a7d', marginTop: 6 }}>Call 0321-0066789 or write to info@ibrahimsfc.com — 10am–8pm, Monday to Saturday.</p>
          </div>
          <Link href="/contact" className="btn btn-navy">Contact the store</Link>
        </div>
      </section>
    </StoreShell>
  );
}
