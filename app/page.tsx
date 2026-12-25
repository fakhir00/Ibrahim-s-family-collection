import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard, StoreShell } from '@/lib/site';
import { Reveal } from '@/components/Reveal';
import { Hero } from '@/components/Hero';
import { getContent, getPageMetadata, getStoreAsync } from '@/lib/store';
import { fillTemplate } from '@/lib/content';
import type { Product } from '@/lib/types';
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

/** One home product rail in the shared J.-style section design.
 *  Hidden entirely when it has nothing in stock to show. */
function ProductRail({
  id,
  heading,
  side,
  href,
  products,
  band = false,
}: {
  id?: string;
  heading: string;
  side: string;
  href: string;
  products: Product[];
  band?: boolean;
}) {
  if (products.length === 0) return null;
  const inner = (
    <>
      <SectionHead heading={heading} side={side} href={href} />
      <div className="product-grid">
        {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
    </>
  );
  return band ? (
    <section id={id} className="home-band">
      <div className="home-section">{inner}</div>
    </section>
  ) : (
    <section id={id} className="home-section">{inner}</section>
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

  // Extra home rails (owner order 2026-12-22: more sections like
  // Trending / Under 999 / Under 1999). All in-stock only, no counts.
  const discountPct = (p: Product) =>
    p.compareAt && p.compareAt > p.price ? ((p.compareAt - p.price) / p.compareAt) * 100 : 0;
  const byDiscount = (a: Product, b: Product) => discountPct(b) - discountPct(a) || a.price - b.price;
  // 50% OFF rail (owner order 2026-12-25): only products whose sale
  // price is at least 50% below compare-at. ProductRail hides itself
  // when empty, so this appears automatically once such a product is
  // added and disappears when none qualify. No prices are changed.
  const fiftyOff = inStock.filter((p) => discountPct(p) >= 50).sort(byDiscount).slice(0, 8);
  // Trending Now: biggest discount % first, cheaper first on ties.
  const trending = inStock.filter((p) => discountPct(p) > 0).sort(byDiscount).slice(0, 8);
  const trendingIds = new Set(trending.map((p) => p.id));
  // Kids: best discounts first, but pieces not already in Trending lead
  // so the two rails don't show the same jackets twice in a row.
  const kidsByDiscount = inStock.filter((p) => p.category === 'Kids').sort(byDiscount);
  const kids = [
    ...kidsByDiscount.filter((p) => !trendingIds.has(p.id)),
    ...kidsByDiscount.filter((p) => trendingIds.has(p.id)),
  ].slice(0, 8);
  // Under PKR 2,999: cheapest first.
  const under2999 = inStock.filter((p) => p.price <= 2999).sort((a, b) => a.price - b.price).slice(0, 8);
  // Shoes in catalogue order (running/casual shoes first, slides later)
  // so this rail doesn't just repeat the cheapest-slides price rails.
  const shoes = inStock.filter((p) => p.category === 'Shoes').slice(0, 8);
  // Women's Collection: women first, then men (the two smallest ranges
  // share one rail; a Biggest Savings rail would duplicate Trending).
  const womenCollection = [
    ...inStock.filter((p) => p.category === 'Women'),
    ...inStock.filter((p) => p.category === 'Men'),
  ].slice(0, 12);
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

      {/* New Year Sale banner — J.-style red band directly under the hero.
          Discount % is the real biggest saving in stock, never hardcoded. */}
      <section className="sale-banner" aria-label="New Year Sale">
        <Reveal>
          <span className="sale-banner-eyebrow">{c('home.saleBannerEyebrow')}</span>
          <h2 className="sale-banner-title">{c('home.saleBannerTitle')}</h2>
          <p className="sale-banner-discount">
            {fillTemplate(c('home.saleBannerDiscount'), { discount: maxDiscount })}
          </p>
          <p className="sale-banner-dates">{c('home.saleBannerDates')}</p>
          <div className="sale-banner-actions">
            <Link href="/sale" className="sale-banner-cta">{c('home.saleBannerButton')}</Link>
          </div>
          <div className="sale-banner-cats">
            <Link href="/category/kids" className="sale-banner-cat">{c('home.saleBannerKids')}</Link>
            <Link href="/category/women" className="sale-banner-cat">{c('home.saleBannerWomen')}</Link>
            <Link href="/category/men" className="sale-banner-cat">{c('home.saleBannerMen')}</Link>
            <Link href="/category/shoes" className="sale-banner-cat">{c('home.saleBannerShoes')}</Link>
          </div>
        </Reveal>
      </section>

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
                    Shop now
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 50% OFF rail — hidden until a product is 50%+ off */}
      <ProductRail
        id="fifty-off"
        heading={c('home.fiftyOffHeading')}
        side={c('home.fiftyOffLabel')}
        href="/sale"
        products={fiftyOff}
        band
      />

      {/* Trending Now rail */}
      <ProductRail
        heading={c('home.trendingHeading')}
        side={c('home.trendingLabel')}
        href="/sale"
        products={trending}
      />

      {/* New arrivals rail */}
      <ProductRail
        heading={c('home.newHeading')}
        side={fillTemplate(c('home.newViewAll'), { count: products.length })}
        href="/new-arrivals"
        products={newArrivals}
        band
      />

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

      {/* Kids Winter Collection rail */}
      <ProductRail
        heading={c('home.kidsHeading')}
        side={c('home.kidsLabel')}
        href="/category/kids"
        products={kids}
      />

      {/* Under 999 */}
      <ProductRail
        id="under999"
        heading={c('home.under999Heading')}
        side={c('home.under999Label')}
        href="/sale"
        products={under999}
        band
      />

      {/* Under 1999 */}
      <ProductRail
        id="under1999"
        heading={c('home.under1999Heading')}
        side={c('home.under1999Label')}
        href="/sale"
        products={under1999}
      />

      {/* Under 2,999 */}
      <ProductRail
        id="under2999"
        heading={c('home.under2999Heading')}
        side={c('home.under2999Label')}
        href="/shop"
        products={under2999}
        band
      />

      {/* Shoes rail */}
      <ProductRail
        heading={c('home.shoesHeading')}
        side={c('home.shoesLabel')}
        href="/category/shoes"
        products={shoes}
      />

      {/* Women's Collection rail */}
      <ProductRail
        heading={c('home.womenHeading')}
        side={c('home.womenLabel')}
        href="/category/women"
        products={womenCollection}
        band
      />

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
