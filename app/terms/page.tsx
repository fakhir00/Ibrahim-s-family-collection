import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent } from '@/lib/store';
import { RichText } from '@/components/RichText';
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

export default async function TermsPage() {
  const c = await getContent();
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('terms.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{c('terms.heading')}</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {c('terms.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>{c('terms.pricesHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('terms.pricesText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('terms.confirmHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('terms.confirmText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('terms.stockHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('terms.stockText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('terms.exchangeHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('terms.exchangeText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('terms.cancelHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('terms.cancelText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('terms.storeHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('terms.storeText')} />
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/shipping" className="btn btn-navy">{c('terms.shippingButton')}</Link>{' '}
          <Link href="/returns" className="btn btn-ghost">{c('terms.returnsButton')}</Link>
        </p>
        <p style={{ color: '#6b6a7d', fontSize: 13, marginTop: 16 }}>
          {c('terms.updated')}
        </p>
      </section>
    </StoreShell>
  );
}
