import type { Metadata } from 'next';
import Link from 'next/link';
import { StoreShell } from '@/lib/site';
import { jsonLdString, breadcrumbJsonLd, orgJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Size Guide',
  description:
    "Size guide for Ibrahim's Family Collection — trousers waist 28–36 inches, suits, kurtas and abayas S–XL, kids 2–3Y to 8–9Y, shoes EU 36–45, plus how to measure.",
  alternates: { canonical: '/size-guide' },
};

const CRUMBS = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Size Guide', path: '/size-guide' },
]);

const ROWS: { item: string; sizes: string; notes: string }[] = [
  {
    item: "Men's trousers",
    sizes: '28, 30, 32, 34, 36',
    notes: 'Waist size in inches. The Men\'s Fleece Cargo Trousers come in all five waist sizes.',
  },
  {
    item: 'Suits, kurtas & shalwar kameez',
    sizes: 'S, M, L, XL',
    notes: 'Women\'s suits, men\'s kurtas and shalwar kameez. Some styles run S–L only — the size list on each product page is the final word.',
  },
  {
    item: 'Abayas',
    sizes: 'S, M, L, XL',
    notes: 'All abayas in the collection come in S, M, L and XL.',
  },
  {
    item: 'Sweaters, jackets & tops',
    sizes: 'S, M, L, XL',
    notes: 'Most styles run S–XL; some winter sweaters and jackets start at M. Check the product page.',
  },
  {
    item: 'Kids wear',
    sizes: '2–3Y, 4–5Y, 6–7Y, 8–9Y',
    notes: 'Sizes are by age. Some styles run 2–3Y to 6–7Y only — the size list on each product page is the final word.',
  },
  {
    item: 'Shawls & dupattas',
    sizes: 'One Size',
    notes: 'Shawls and dupattas are one size, made to fit everyone.',
  },
  {
    item: 'Shoes',
    sizes: 'EU 36–45',
    notes: 'European sizes. Running shoes run 40–45, casual shoes 40–44, slip-ons 36–41 — the size list on each product page is the final word.',
  },
];

export default function SizeGuidePage() {
  return (
    <StoreShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(CRUMBS) }} />
      <section style={{ background: '#100f2e', color: '#fff' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">Find your fit</span>
          <h1 style={{ fontSize: 44, color: '#fff', marginTop: 12 }}>Size Guide</h1>
          <p style={{ color: '#cfcfe0', fontSize: 17, marginTop: 8, maxWidth: 640 }}>
            Every size we stock, and how to measure yourself before you order.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontSize: 24 }}>Sizes in the collection</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Only the sizes listed below exist in our collection. The size list on each{' '}
            <Link href="/shop">product page</Link> shows exactly which sizes that item comes in.
          </p>
          <div style={{ overflowX: 'auto', marginTop: 18 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ background: '#100f2e', color: '#fff', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>Item</th>
                  <th style={{ padding: '12px 14px' }}>Sizes</th>
                  <th style={{ padding: '12px 14px' }}>Notes</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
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
          <h2 style={{ fontSize: 24 }}>How to measure</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <strong style={{ color: '#100f2e' }}>Waist (trousers):</strong> measure around your
            natural waistline, over the clothes you would normally wear with the trousers, with
            the tape level and not pulled tight. Match the number to the waist size — 28, 30, 32,
            34 or 36 inches.
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <strong style={{ color: '#100f2e' }}>Chest (suits, kurtas, abayas, sweaters):</strong>{' '}
            measure around the fullest part of your chest, with your arms relaxed at your sides
            and the tape level. If you are between sizes, choose the larger size — our kurtas
            and abayas are cut for a comfortable fit.
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <strong style={{ color: '#100f2e' }}>Kids (by age):</strong> choose the age range
            your child is in now. If your child is between two ranges, or tall for their age,
            choose the larger size.
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            <strong style={{ color: '#100f2e' }}>Shoes (EU sizes):</strong> if you know your UK
            or US size, match it to the EU number — EU 40 is about UK 6 / US 7, EU 42 about UK
            8 / US 9, EU 44 about UK 10 / US 11. If you are between two sizes, choose the larger
            one.
          </p>
          <h2 style={{ fontSize: 24, marginTop: 28 }}>Still unsure?</h2>
          <p style={{ color: '#6b6a7d', lineHeight: 1.8, marginTop: 10 }}>
            Call the store on <a href="tel:03210066789">0321-0066789</a> (10am–8pm, Monday to
            Saturday) and we will help you pick the right size. And if it still does not fit,
            you can exchange it in store within 7 days — see the{' '}
            <Link href="/returns">Returns &amp; Exchanges page</Link>.
          </p>
        </div>
        <p style={{ marginTop: 24 }}>
          <Link href="/shop" className="btn btn-navy">Shop the collection</Link>{' '}
          <Link href="/returns" className="btn btn-ghost">Exchange policy</Link>
        </p>
      </section>
    </StoreShell>
  );
}
