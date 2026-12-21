import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard, StoreShell } from '@/lib/site';
import { Reveal } from '@/components/Reveal';
import { Hero } from '@/components/Hero';
import { getContent, getPageMetadata, getStoreAsync } from '@/lib/store';
import { fillTemplate } from '@/lib/content';
import { jsonLdString, orgJsonLd, websiteJsonLd } from '@/lib/seo';

// Meta title/description editable in admin Content tab (Meta Tags box).
export async function generateMetadata(): Promise<Metadata> {
  const meta = await getPageMetadata('home', { path: '/' });
  // Absolute title: the layout template would otherwise append the store
  // name twice. OG/Twitter already carry the full edited title.
  const title = typeof meta.title === 'string' ? meta.title : '';
  return { ...meta, title: { absolute: title } };
}

const CATEGORIES = ['Women', 'Men', 'Kids', 'Shoes'] as const;

function SectionHead({ heading, side, href }: { heading: string; side?: string; href?: string }) {
  return (
    <Reveal>
      <div className="section-head">
        <h2 className="section-title">{heading}</h2>
        <span className="section-rule" aria-hidden="true" />
        {side && href ? (
          <Link href={href} className="section-seeall">{side}</Link>
        ) : side ? (
          <span className="section-side">{side}</span>
        ) : null}
      </div>
    </Reveal>
  );
}

export default async function Home() {
  const store = await getStoreAsync();
  const c = await getContent();
  const products = store.products;
  // Out-of-stock products never show on the home page (owner order
  // 2026-12-15); they still appear in Shop/category pages.
  const inStock = products.filter((p) => p.stock > 0);
  const maxDiscount = inStock.length
    ? Math.max(...inStock.map((p) => (p.compareAt && p.compareAt > p.price ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0)))
    : 0;
  // "Under PKR 999" includes products priced exactly PKR 999 (<=, not <).
  const under999 = inStock.filter((p) => p.price <= 999);
  const under1999 = inStock.filter((p) => p.price >= 999 && p.price < 1999);
  const newArrivals = inStock.filter((p) => p.badge && p.badge.startsWith('New')).slice(0, 8);
  // Hero heading: the last word carries the underline accent.
  const heroHeading = c('home.heroHeading');
  const heroSplit = heroHeading.lastIndexOf(' ');
  const heroHead = heroSplit > 0 ? heroHeading.slice(0, heroSplit + 1) : '';
  const heroTail = heroSplit > 0 ? heroHeading.slice(heroSplit + 1) : heroHeading;

  const perks = [
    { icon: 'M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', title: c('home.perk1Title'), text: c('home.perk1Text') },
    { icon: 'M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20M6 15h4', title: c('home.perk2Title'), text: c('home.perk2Text') },
    { icon: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15', title: c('home.perk3Title'), text: c('home.perk3Text') },
    { icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', title: c('home.perk4Title'), text: c('home.perk4Text') },
  ];

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(websiteJsonLd()) }} />

      {/* Hero — full-bleed crossfading seasonal imagery, minimal headline */}
      <Hero
        images={[
          c('home.heroImage'),
          c('category.womenImage'),
          c('category.kidsImage'),
          c('category.menImage'),
        ]}
        eyebrow={c('home.heroEyebrow')}
        headingHead={heroHead}
        headingTail={heroTail}
        text={c('home.heroText')}
        button1={c('home.heroButton1')}
        button2={c('home.heroButton2')}
        note={c('home.heroNote')}
        saleLine1={c('home.saleTagLine1')}
        saleLine2={fillTemplate(c('home.saleTagLine2'), { discount: maxDiscount || 33 })}
      />

      {/* Scrolling ticker */}
      <div className="ticker-band" aria-hidden="true">
        <span className="ticker-track">{c('home.ticker').repeat(2)}</span>
      </div>

      {/* Trust strip */}
      <section className="trust-strip" aria-label="Why shop with us">
        {perks.map((p, i) => (
          <Reveal key={p.title} delay={i * 70} className="trust-cell">
            <span className="trust-icon">
              <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={p.icon} /></svg>
            </span>
            <span>
              <strong className="trust-title">{p.title}</strong>
              <span className="trust-text">{p.text}</span>
            </span>
          </Reveal>
        ))}
      </section>

      {/* Shop by category */}
      <section className="home-section">
        <SectionHead heading={c('home.categoriesHeading')} side={c('home.categoriesText')} />
        <div className="cat-grid">
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat} delay={i * 80}>
              <Link href={`/category/${cat.toLowerCase()}`} className="cat-tile-ent">
                <img src={c(`category.${cat.toLowerCase()}Image`)} alt={`${cat} clothing`} loading="lazy" />
                <span className="cat-tile-scrim" aria-hidden="true" />
                <span className="cat-tile-label">
                  <span className="cat-tile-name">{cat}</span>
                  <span className="cat-tile-meta">
                    {products.filter((p) => p.category === cat).length} styles · Shop now
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* New arrivals rail (hidden when nothing in stock to show) */}
      {newArrivals.length > 0 && (
        <section className="home-section">
          <SectionHead
            heading={c('home.newHeading')}
            side={fillTemplate(c('home.newViewAll'), { count: products.length })}
            href="/new-arrivals"
          />
          <div className="product-grid">
            {newArrivals.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      {/* Collection banner */}
      <section className="collection-banner">
        <img src={c('category.kidsImage')} alt="Kids winter clothing" className="collection-banner-bg" loading="lazy" />
        <div className="collection-banner-scrim" aria-hidden="true" />
        <div className="collection-banner-inner">
          <Reveal>
            <span className="micro-label">{c('home.bannerEyebrow')}</span>
            <h2 className="collection-banner-title">{c('home.bannerHeading')}</h2>
            <p className="collection-banner-text">{c('home.bannerText')}</p>
            <Link href="/category/kids" className="btn btn-gold">{c('home.bannerButton')}</Link>
          </Reveal>
        </div>
      </section>

      {/* Under 999 (hidden when nothing in stock to show) */}
      {under999.length > 0 && (
        <section id="under999" className="home-band">
          <div className="home-section">
            <SectionHead heading={c('home.under999Heading')} side={c('home.under999Label')} href="/sale" />
            <div className="product-grid">
              {under999.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Under 1999 (hidden when nothing in stock to show) */}
      {under1999.length > 0 && (
        <section id="under1999" className="home-section">
          <SectionHead heading={c('home.under1999Heading')} side={c('home.under1999Label')} href="/sale" />
          <div className="product-grid">
            {under1999.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      {/* Shop-all call to action */}
      <section className="home-section home-section-last">
        <Reveal>
          <div className="cta-ent">
            <span className="micro-label">Ibrahim&rsquo;s Family Collection · Since 2015</span>
            <h2 className="cta-ent-title">{fillTemplate(c('home.ctaHeading'), { count: products.length })}</h2>
            <p className="cta-ent-text">{c('home.ctaText')}</p>
            <Link href="/shop" className="btn btn-gold">{c('home.ctaButton')}</Link>
          </div>
        </Reveal>
      </section>
    </StoreShell>
  );
}
