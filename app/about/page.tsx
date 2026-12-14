import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent } from '@/lib/store';
import { RichText } from '@/components/RichText';
import { breadcrumbJsonLd, jsonLdString, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About Us',
  description:
    "Ibrahim's Family Collection — a family clothing and shoes store in Faisalabad since 2015. One store for Men, Women and Kids, Cash on Delivery across Pakistan.",
  path: '/about',
});

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
]);

export default async function AboutPage() {
  const c = await getContent();
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('about.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{c('about.heading')}</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            {c('about.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          <div>
            <h2 style={{ fontSize: 28 }}>{c('about.storyHeading')}</h2>
            <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
              {c('about.storyPara1')}
            </p>
            <p style={{ color: '#6b6a7d', lineHeight: 1.8 }}>
              {c('about.storyPara2')}
            </p>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20 }}>{c('about.visitHeading')}</h3>
            <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
              <RichText text={c('about.visitText')} />
            </p>
            <p style={{ marginTop: 12 }}>
              <Link href="/contact" className="btn btn-navy">{c('about.visitButton')}</Link>
            </p>
          </div>
        </div>

        <h2 style={{ fontSize: 28, marginTop: 40 }}>{c('about.howHeading')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 18 }}>
          {[
            { title: c('about.card1Title'), text: c('about.card1Text') },
            { title: c('about.card2Title'), text: c('about.card2Text') },
            { title: c('about.card3Title'), text: c('about.card3Text') },
            { title: c('about.card4Title'), text: c('about.card4Text') },
          ].map((card) => (
            <div key={card.title} className="card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 19 }}>{card.title}</h3>
              <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 8, fontSize: 14 }}>{card.text}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40, background: '#f4efe6', borderRadius: 16, padding: '28px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontSize: 26 }}>{c('about.bannerHeading')}</h2>
            <p style={{ color: '#6b6a7d', marginTop: 6 }}>{c('about.bannerText')}</p>
          </div>
          <Link href="/shop" className="btn btn-gold">{c('about.bannerButton')}</Link>
        </div>
      </section>
    </StoreShell>
  );
}
