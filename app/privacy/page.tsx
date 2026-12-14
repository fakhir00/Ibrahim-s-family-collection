import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent } from '@/lib/store';
import { RichText } from '@/components/RichText';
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

export default async function PrivacyPage() {
  const c = await getContent();
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('privacy.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{c('privacy.heading')}</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {c('privacy.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>{c('privacy.collectHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('privacy.collectText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('privacy.cartHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('privacy.cartText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('privacy.useHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('privacy.useText')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('privacy.questionsHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('privacy.questionsText')} />
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/terms" className="btn btn-navy">{c('privacy.termsButton')}</Link>{' '}
          <Link href="/shop" className="btn btn-ghost">{c('privacy.shopButton')}</Link>
        </p>
        <p style={{ color: '#6b6a7d', fontSize: 13, marginTop: 16 }}>
          {c('privacy.updated')}
        </p>
      </section>
    </StoreShell>
  );
}
