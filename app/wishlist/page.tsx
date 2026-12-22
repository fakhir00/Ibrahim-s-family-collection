'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProductCard, StoreShell, useShop } from '@/lib/site';
import { useContent } from '@/lib/content-context';
import { fillTemplate } from '@/lib/content';
import type { Product } from '@/lib/types';

export default function WishlistPage() {
  const c = useContent();
  const { wishlist } = useShop();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <StoreShell>
      <section style={{ background: '#ffffff', color: '#111111', borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '40px 16px' }}>
          <span className="gold-label">{c('wishlist.eyebrow')}</span>
          <h1 style={{ fontSize: 42, color: '#111111', marginTop: 12 }}>{c('wishlist.heading')}</h1>
          <p style={{ color: '#4d4d4d', fontSize: 16, marginTop: 8 }}>
            {fillTemplate(c('wishlist.intro'), { count: saved.length, itemWord: saved.length === 1 ? 'item' : 'items' })}
          </p>
        </div>
      </section>
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 16px 48px' }}>
        {loading ? (
          <p>{c('wishlist.loadingText')}</p>
        ) : saved.length === 0 ? (
          <div>
            <p style={{ color: '#6b6a7d', lineHeight: 1.7 }}>
              {c('wishlist.emptyText')}
            </p>
            <p style={{ marginTop: 16 }}>
              <Link href="/shop" className="btn btn-navy">{c('wishlist.emptyButton')}</Link>
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {saved.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </StoreShell>
  );
}
