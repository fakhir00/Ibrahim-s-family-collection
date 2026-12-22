import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent, getPageMetadata } from '@/lib/store';
import { RichText } from '@/components/RichText';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd } from '@/lib/seo';

// Meta title/description editable in admin Content tab (Meta Tags box).
export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata('shipping', { path: '/shipping' });
}

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Shipping & Delivery', path: '/shipping' },
]);

export default async function ShippingPage() {
  const c = await getContent();
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#ffffff', color: '#111111', borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('shipping.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#111111', marginTop: 12 }}>{c('shipping.heading')}</h1>
          <p style={{ color: '#4d4d4d', fontSize: 16, marginTop: 8, maxWidth: 640 }}>
            {c('shipping.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 20 }}>{c('shipping.card1Title')}</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8 }}>
              {c('shipping.card1Text')}
            </p>
          </div>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 20 }}>{c('shipping.card2Title')}</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8 }}>
              {c('shipping.card2Text')}
            </p>
          </div>
          <div className="card" style={{ padding: 22 }}>
            <h2 style={{ fontSize: 20 }}>{c('shipping.card3Title')}</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8 }}>
              {c('shipping.card3Text')}
            </p>
          </div>
        </div>

        <div className="card" style={{ padding: 28, marginTop: 24 }}>
          <h2 style={{ fontSize: 24 }}>{c('shipping.howHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('shipping.howText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('shipping.addressHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('shipping.addressText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('shipping.questionsHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('shipping.questionsText')} />
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/track" className="btn btn-navy">{c('shipping.trackButton')}</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">{c('shipping.shopButton')}</Link>
        </p>
      </section>
    </StoreShell>
  );
}
