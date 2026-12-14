import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard, StoreShell } from '@/lib/site';
import { getContent, getStoreAsync } from '@/lib/store';
import { fillTemplate } from '@/lib/content';
import { SITE_URL, jsonLdString, breadcrumbJsonLd, robotsMetadata } from '@/lib/seo';

const SLUGS = ['women', 'men', 'kids', 'shoes'] as const;

const CATEGORY_SLUGS: Record<string, string> = {
  women: 'Women',
  men: 'Men',
  kids: 'Kids',
  shoes: 'Shoes',
};

const CATEGORY_IMAGES: Record<string, string> = {
  Women: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80&auto=format&fit=crop',
  Men: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80&auto=format&fit=crop',
  Kids: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800&q=80&auto=format&fit=crop',
  Shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80&auto=format&fit=crop',
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Women: 'Suits, shawls and winter wear for women — embroidered lawn, khaddar, chiffon and warm wool blends, stitched ready to wear.',
  Men: 'Kurtas, shalwar kameez, sweaters, shawls and winter essentials for men — classic cuts at family-friendly prices.',
  Kids: 'Warm, comfortable clothing for children — winter sets, kurtas, frocks and party wear in soft, easy-wash fabrics.',
  Shoes: 'Running shoes, casual sneakers and slip-ons for the family — comfortable everyday styles in sizes EU 36–45.',
};

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = CATEGORY_SLUGS[params.slug.toLowerCase()];
  if (!category) return { title: 'Category not found', robots: robotsMetadata(true) };
  const catTitle = category === 'Shoes' ? 'Shoes' : `${category} Clothing`;
  return {
    title: catTitle,
    description: `${catTitle} at Ibrahim's Family Collection, Faisalabad — ${CATEGORY_DESCRIPTIONS[category]} Cash on Delivery across Pakistan.`,
    alternates: { canonical: `/category/${params.slug.toLowerCase()}` },
    robots: robotsMetadata(),
    openGraph: {
      type: 'website',
      siteName: "Ibrahim's Family Collection",
      locale: 'en_PK',
      title: `${catTitle} — Ibrahim's Family Collection`,
      description: CATEGORY_DESCRIPTIONS[category],
      url: `${SITE_URL}/category/${params.slug.toLowerCase()}`,
      images: [{ url: CATEGORY_IMAGES[category], alt: `${catTitle} at Ibrahim's Family Collection` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${catTitle} — Ibrahim's Family Collection`,
      description: CATEGORY_DESCRIPTIONS[category],
      images: [CATEGORY_IMAGES[category]],
    },
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const slug = params.slug.toLowerCase();
  const category = CATEGORY_SLUGS[slug];
  if (!category) notFound();
  const store = await getStoreAsync();
  const c = await getContent();
  const list = store.products.filter((p) => p.category === category);

  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: category, path: `/category/${slug}` }])) }} />
      <section style={{ position: 'relative', overflow: 'hidden', background: '#100f2e', color: '#fff' }}>
        <img src={CATEGORY_IMAGES[category]} alt={`${category} clothing`} className="banner-bg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
        <div style={{ position: 'relative', maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label hero-anim anim-d1">{fillTemplate(c('category.eyebrow'), { category })}</span>
          <h1 className="hero-anim anim-d2" style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>{category}</h1>
          <p className="hero-anim anim-d3" style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>{c(`category.${slug}Description`)}</p>
          <p className="hero-anim anim-d4" style={{ color: '#f2f35c', fontWeight: 700, marginTop: 12 }}>{fillTemplate(c('category.stylesLine'), { count: list.length })}</p>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 16px 48px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {SLUGS.map((s) => (
            <Link key={s} href={`/category/${s}`} className={`chip ${s === slug ? 'active' : ''}`} style={{ textDecoration: 'none' }}>
              {CATEGORY_SLUGS[s]}
            </Link>
          ))}
          <Link href="/shop" className="chip" style={{ textDecoration: 'none', marginLeft: 'auto' }}>{c('category.shopAllLink')}</Link>
        </div>
        {list.length === 0 ? (
          <p style={{ marginTop: 24 }}>{c('category.emptyText')}</p>
        ) : (
          <div className="product-grid">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </section>
    </StoreShell>
  );
}
