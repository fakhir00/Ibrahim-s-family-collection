import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent } from '@/lib/store';
import { RichText } from '@/components/RichText';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Frequently Asked Questions',
  description:
    "Answers about Ibrahim's Family Collection — delivery charges, Cash on Delivery, tracking your order, exchanges, sizing and how to contact the Faisalabad store.",
  path: '/faq',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Frequently Asked Questions', path: '/faq' },
]);

export default async function FaqPage() {
  const c = await getContent();
  const qa = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    q: c(`faq.q${n}`),
    a: c(`faq.a${n}`),
  }));
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('faq.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{c('faq.heading')}</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {c('faq.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div style={{ display: 'grid', gap: 16 }}>
          {qa.map((item) => (
            <div key={item.q} className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20 }}>{item.q}</h2>
              <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 8 }}>
                <RichText text={item.a} />
              </p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 32, background: '#f4efe6', borderRadius: 16, padding: '28px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: 24 }}>{c('faq.bannerHeading')}</h2>
            <p style={{ color: '#6b6a7d', marginTop: 6 }}>{c('faq.bannerText')}</p>
          </div>
          <Link href="/contact" className="btn btn-navy">{c('faq.bannerButton')}</Link>
        </div>
      </section>
    </StoreShell>
  );
}
