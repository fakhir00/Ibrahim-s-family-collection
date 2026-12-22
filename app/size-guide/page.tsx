import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { getContent, getPageMetadata } from '@/lib/store';
import { RichText } from '@/components/RichText';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd } from '@/lib/seo';

// Meta title/description editable in admin Content tab (Meta Tags box).
export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata('sizeGuide', { path: '/size-guide' });
}

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Size Guide', path: '/size-guide' },
]);

export default async function SizeGuidePage() {
  const c = await getContent();
  const rows = [1, 2, 3, 4, 5, 6].map((n) => ({
    item: c(`sizeGuide.row${n}Item`),
    sizes: c(`sizeGuide.row${n}Sizes`),
    notes: c(`sizeGuide.row${n}Notes`),
  }));
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#ffffff', color: '#111111', borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('sizeGuide.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#111111', marginTop: 12 }}>{c('sizeGuide.heading')}</h1>
          <p style={{ color: '#4d4d4d', fontSize: 16, marginTop: 8, maxWidth: 640 }}>
            {c('sizeGuide.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>{c('sizeGuide.tableHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('sizeGuide.tableIntro')} />
          </p>
          <div style={{ overflowX: 'auto', marginTop: 18 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ background: '#ffffff', color: '#111111', borderBottom: '1px solid #e5e5e5', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>Item</th>
                  <th style={{ padding: '12px 14px' }}>Sizes</th>
                  <th style={{ padding: '12px 14px' }}>Notes</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.item} style={{ borderBottom: '1px solid #e8e6df' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: '#100f2e' }}>{r.item}</td>
                    <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>{r.sizes}</td>
                    <td style={{ padding: '12px 14px', color: '#6b6a7d', lineHeight: 1.6 }}>{r.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ padding: 28, marginTop: 24 }}>
          <h2 style={{ fontSize: 24 }}>{c('sizeGuide.measureHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('sizeGuide.measureWaist')} />
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('sizeGuide.measureChest')} />
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('sizeGuide.measureKids')} />
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('sizeGuide.measureShoes')} />
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>{c('sizeGuide.unsureHeading')}</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <RichText text={c('sizeGuide.unsureText')} />
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/shop" className="btn btn-navy">{c('sizeGuide.shopButton')}</Link>{' '}
          <Link href="/returns" className="btn btn-ghost">{c('sizeGuide.exchangeButton')}</Link>
        </p>
      </section>
    </StoreShell>
  );
}
