import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard, StoreShell } from '@/lib/site';
import { Reveal } from '@/components/Reveal';
import { getContent, getStoreAsync } from '@/lib/store';
import { fillTemplate } from '@/lib/content';
import { SITE_URL, jsonLdString, orgJsonLd, robotsMetadata, websiteJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  // Absolute: the layout template would otherwise append the store name twice.
  title: { absolute: "Ibrahim's Family Collection — Family Clothing, Faisalabad" },
  description:
    "Ibrahim's Family Collection — clothing and shoes for Men, Women and Kids in Faisalabad since 2015. Winter sale up to 33% off, Cash on Delivery across Pakistan.",
  alternates: { canonical: '/' },
  robots: robotsMetadata(),
  openGraph: {
    type: 'website',
    siteName: "Ibrahim's Family Collection",
    locale: 'en_PK',
    url: SITE_URL,
    title: "Ibrahim's Family Collection — Family Clothing, Faisalabad",
    description:
      "Clothing and shoes for Men, Women and Kids in Faisalabad since 2015. Winter sale up to 33% off, Cash on Delivery across Pakistan.",
    images: [{ url: `${SITE_URL}/logo.png`, alt: "Ibrahim's Family Collection" }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Ibrahim's Family Collection — Family Clothing, Faisalabad",
    description:
      "Clothing and shoes for Men, Women and Kids in Faisalabad since 2015. Cash on Delivery across Pakistan.",
    images: [`${SITE_URL}/logo.png`],
  },
};

const CATEGORIES = ['Women', 'Men', 'Kids', 'Shoes'] as const;
const CATEGORY_IMAGES: Record<string, string> = {
  Women: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80&auto=format&fit=crop',
  Men: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80&auto=format&fit=crop',
  Kids: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800&q=80&auto=format&fit=crop',
  Shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80&auto=format&fit=crop',
};

export default async function Home() {
  const store = await getStoreAsync();
  const c = await getContent();
  const products = store.products;
  const settings = store.settings;
  const maxDiscount = products.length
    ? Math.max(...products.map((p) => (p.compareAt && p.compareAt > p.price ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0)))
    : 0;
  // "Under PKR 999" includes products priced exactly PKR 999 (<=, not <).
  const under999 = products.filter((p) => p.price <= 999);
  const under1999 = products.filter((p) => p.price >= 999 && p.price < 1999);
  const newArrivals = products.filter((p) => p.badge === 'New').slice(0, 8);
  // Hero heading: the last word carries the underline accent.
  const heroHeading = c('home.heroHeading');
  const heroSplit = heroHeading.lastIndexOf(' ');
  const heroHead = heroSplit > 0 ? heroHeading.slice(0, heroSplit + 1) : '';
  const heroTail = heroSplit > 0 ? heroHeading.slice(heroSplit + 1) : heroHeading;

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(websiteJsonLd()) }} />
      {/* Hero — full-bleed background photo, white card on the left */}
      <section className="hero-full">
        <img
          src="https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=2000&q=85&auto=format&fit=crop"
          alt="Woman in a winter dress — Ibrahim's Family Collection"
          className="hero-full-bg"
        />
        <span className="hero-tag" style={{ position: 'absolute', top: 28, right: 28, zIndex: 2, transform: 'rotate(6deg)', background: '#c03128', color: '#fff', padding: '10px 18px', borderRadius: 6, fontWeight: 800, fontSize: 15, lineHeight: 1.25, textAlign: 'center', boxShadow: '0 8px 20px rgba(16,15,46,.30)' }}>
          {c('home.saleTagLine1')}<br />{fillTemplate(c('home.saleTagLine2'), { discount: maxDiscount || 33 })}
        </span>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1180, margin: '0 auto', padding: '64px 16px', minHeight: 620, display: 'flex', alignItems: 'center' }}>
          <div className="hero-card hero-card-anim">
            <span className="gold-label hero-anim anim-d1">{c('home.heroEyebrow')}</span>
            <h1 className="hero-title hero-anim anim-d2" style={{ fontSize: 56, lineHeight: 1.05, marginTop: 16 }}>
              {heroHead}<span className="hero-underline">{heroTail}</span>
            </h1>
            <p className="hero-anim anim-d3" style={{ fontSize: 18, color: '#4a4860', lineHeight: 1.6, marginTop: 14 }}>
              {c('home.heroText')}
            </p>
            <div className="hero-anim anim-d4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
              <Link className="btn btn-gold" href="/shop">{c('home.heroButton1')}</Link>
              <a className="btn btn-ghost" href="#under1999" style={{ border: '1.5px dashed #100f2e' }}>{c('home.heroButton2')}</a>
            </div>
            <p className="hero-anim anim-d5" style={{ fontSize: 13, color: '#6b6a7d', marginTop: 16 }}>
              {c('home.heroNote')}
            </p>
          </div>
        </div>
      </section>

      {/* Yellow scrolling ticker */}
      <div style={{ background: '#f2f35c', color: '#100f2e', overflow: 'hidden', padding: '10px 0', fontWeight: 700, fontSize: 14, letterSpacing: '.04em' }}>
        <span className="ticker-track">
          {c('home.ticker').repeat(2)}
        </span>
      </div>

      {/* Perks */}
      <section className="perks-grid" style={{ maxWidth: 1180, margin: '0 auto', padding: '22px 16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {[
          { title: c('home.perk1Title'), text: c('home.perk1Text') },
          { title: c('home.perk2Title'), text: c('home.perk2Text') },
          { title: c('home.perk3Title'), text: c('home.perk3Text') },
          { title: c('home.perk4Title'), text: c('home.perk4Text') },
        ].map((p, i) => (
          <Reveal key={p.title} delay={i * 70}>
            <div style={{ border: '1px solid #e8e6df', borderRadius: 12, padding: 16, background: '#fff', height: '100%' }}>
              <strong style={{ display: 'block', color: '#100f2e' }}>{p.title}</strong>
              <span style={{ fontSize: 13, color: '#6b6a7d' }}>{p.text}</span>
            </div>
          </Reveal>
        ))}
      </section>

      {/* Categories */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '10px 16px 28px' }}>
        <Reveal>
          <h2 style={{ fontSize: 30 }}>{c('home.categoriesHeading')}</h2>
          <p style={{ color: '#6b6a7d', marginTop: 6 }}>{c('home.categoriesText')}</p>
        </Reveal>
        <div className="product-grid">
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat} delay={i * 80}>
              <Link href={`/category/${cat.toLowerCase()}`} className="cat-tile" style={{ textDecoration: 'none' }}>
                <div className="card" style={{ padding: 0 }}>
                  <img src={CATEGORY_IMAGES[cat]} alt={cat + ' clothing'} style={{ width: '100%', height: 190, objectFit: 'cover' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
                    <span className="serif cat-name" style={{ fontSize: 20, fontWeight: 700 }}>{cat}</span>
                    <span className="gold-label">{products.filter((p) => p.category === cat).length} styles</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* New Winter Arrivals */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '10px 16px 28px' }}>
        <Reveal>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: 30 }}>{c('home.newHeading')}</h2>
            <Link href="/shop" style={{ fontWeight: 700, fontSize: 14 }}>{fillTemplate(c('home.newViewAll'), { count: products.length })}</Link>
          </div>
        </Reveal>
        <div className="product-grid">
          {newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* Under 999 */}
      <section id="under999" className="weave" style={{ borderTop: '1px solid #e8e6df', borderBottom: '1px solid #e8e6df' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '30px 16px' }}>
          <Reveal>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 30 }}>{c('home.under999Heading')}</h2>
              <span className="gold-label">{c('home.under999Label')}</span>
            </div>
          </Reveal>
          <div className="product-grid">
            {under999.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* Under 1999 */}
      <section id="under1999" style={{ maxWidth: 1180, margin: '0 auto', padding: '30px 16px' }}>
        <Reveal>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: 30 }}>{c('home.under1999Heading')}</h2>
            <span className="gold-label">{c('home.under1999Label')}</span>
          </div>
        </Reveal>
        <div className="product-grid">
          {under1999.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* Shop-all call to action */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px 48px' }}>
        <Reveal>
          <div style={{ background: '#100f2e', borderRadius: 16, padding: '32px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: 28, color: '#fff' }}>{fillTemplate(c('home.ctaHeading'), { count: products.length })}</h2>
              <p style={{ color: '#cfcfe0', marginTop: 6 }}>
                {c('home.ctaText')}
              </p>
            </div>
            <Link href="/shop" className="btn btn-gold">{c('home.ctaButton')}</Link>
          </div>
        </Reveal>
      </section>
    </StoreShell>
  );
}
