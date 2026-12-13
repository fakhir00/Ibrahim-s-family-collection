import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description:
    "How Ibrahim's Family Collection uses your name, phone and address to fulfil Cash on Delivery orders — and nothing else. No data is sold.",
  path: '/privacy',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Privacy Policy', path: '/privacy' },
]);

export default function PrivacyPage() {
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">Ibrahim&rsquo;s Family Collection</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Privacy Policy</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            Your details are used only to get your order to you. Nothing more.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>What we collect</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            When you place a Cash on Delivery order, we ask for your name, phone number and
            delivery address. That is all we need to pack your order, hand it to the courier
            and confirm delivery with you. If you contact us through the{' '}
            <Link href="/contact">Contact Us page</Link>, we receive whatever you write in your
            message.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Cart and wishlist</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Your bag and wishlist are saved in your own browser (local storage on your device),
            so they are still there when you come back. They are not sent to us or stored on
            our servers, and they never leave your device unless you place an order.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>How we use your details</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Your name, phone and address are used only to fulfil your order — to confirm it,
            pack it, deliver it, and to contact you if there is a problem with delivery. We do
            not use your details for anything else, and we do not sell, rent or share your
            personal details with anyone except the courier delivering your order, who needs
            your name, phone and address to reach you.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Questions about your data</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            If you have a question about the details you shared with us, or you would like us
            to correct them, email us at{' '}
            <a href="mailto:info@ibrahimsfc.com">info@ibrahimsfc.com</a> or call the store on{' '}
            <a href="tel:03210066789">0321-0066789</a> (10am–8pm, Monday to Saturday). You can
            also visit the store at ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad.
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/terms" className="btn btn-navy">Read the Terms of Service</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">Continue shopping</Link>
        </p>
        <p style={{ color: '#6b6a7d', fontSize: 13, marginTop: 16 }}>
          Last updated: November 2026. Store: Ibrahim&rsquo;s Family Collection, Faisalabad, Pakistan.
        </p>
      </section>
    </StoreShell>
  );
}
