import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent } from '@/lib/store';
import { RichText } from '@/components/RichText';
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

export default async function ReturnsPage() {
  const c = await getContent();
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('returns.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{c('returns.heading')}</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {c('returns.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>{c('returns.exchangeHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('returns.exchangeText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('returns.conditionHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('returns.conditionText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('returns.faultyHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('returns.faultyText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('returns.refundHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('returns.refundText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('returns.sizeHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('returns.sizeText')} />
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/size-guide" className="btn btn-navy">{c('returns.sizeButton')}</Link>{' '}
          <Link href="/contact" className="btn btn-ghost">{c('returns.contactButton')}</Link>
        </p>
      </section>
    </StoreShell>
  );
}
