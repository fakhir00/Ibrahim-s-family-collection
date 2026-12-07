'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ICONS, Icon, ProductCard, ProductImage, discountPct, useShop } from '@/lib/site';
import { formatPKR } from '@/lib/types';
import type { Product } from '@/lib/types';

/** Interactive product detail (size/colour/qty, add to bag, wishlist). Rendered by the server product page with the product already loaded. */
export default function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const { addToCart, toggleWishlist, wishlist, setDrawerOpen } = useShop();
  const [size, setSize] = useState(product.sizes[0] || 'One Size');
  // Open on the MAIN colour — the one whose photo is the product's main
  // image (the Pomelli try-on) and that has a gallery. Opening on
  // colours[0] showed a strip-thumb for products whose main colour is
  // not first in the list (Dec 7: e.g. Lavender is 2nd for c66199,
  // Beige is 4th for s09/s03). Falls back to colours[0] for products
  // with no gallery at all (the original sample products).
  function mainColour(p: Product): string {
    for (const c of p.colours) {
      if (p.images?.[c] && p.images[c] === p.image) return c;
    }
    for (const c of p.colours) {
      if (p.gallery?.[c]?.length) return c;
    }
    return p.colours[0] || '';
  }
  const [colour, setColour] = useState(mainColour(product));
  const [qty, setQty] = useState(1);
  const pct = discountPct(product);
  const wished = wishlist.includes(product.id);
  // Per-colour photo set: [Model Try On, Flatlay, In Use]. Picking a colour
  // resets to the first shot; the thumbnails switch shots within the colour.
  const GALLERY_LABELS = ['Model Try On', 'Flatlay', 'In Use'];
  const [shot, setShot] = useState(0);
  const shots = (colour && product.gallery?.[colour]) || [];
  const shownImage = shots[shot] || (colour && product.images?.[colour]) || product.image;
  // On a phone the toggles sit below the photo: tapping one changes a
  // picture the customer can no longer see, so every toggle tap scrolls
  // the photo back into view. (A "scroll only if off-screen" check does
  // NOT work: the sticky header covers the photo's top edge while its
  // rect still reads as on-screen, so the tap looked dead — Dec 4.)
  // scroll-margin-top on the media column lands the photo just below
  // the sticky header instead of underneath it.
  const mediaRef = useRef<HTMLDivElement>(null);
  function scrollToPhoto() {
    mediaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // Photo arrows + swipe (Dec 4): the gallery has several shots per
  // colour, so the main photo gets prev/next arrows and a touch swipe.
  // They only change the shot — no auto-scroll, the customer is already
  // looking at the photo. Wraps around at both ends.
  function prevShot() {
    if (shots.length > 1) setShot((s) => (s - 1 + shots.length) % shots.length);
  }
  function nextShot() {
    if (shots.length > 1) setShot((s) => (s + 1) % shots.length);
  }
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e: React.TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextShot(); else prevShot();
    }
  }
  const arrowBtn = (side: 'left' | 'right'): React.CSSProperties => ({
    position: 'absolute', top: '50%', [side]: 10, transform: 'translateY(-50%)',
    width: 44, height: 44, borderRadius: '50%', border: '1px solid #e8e6df',
    background: 'rgba(255,255,255,0.92)', color: '#100f2e', fontSize: 26,
    lineHeight: 1, cursor: 'pointer', boxShadow: '0 2px 8px rgba(16,15,46,0.18)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
  });
  function pickColour(c: string) {
    setColour(c);
    setShot(0);
    scrollToPhoto();
  }
  const [added, setAdded] = useState(false);
  const [wishPop, setWishPop] = useState(false);
  const timeouts = useRef<number[]>([]);

  useEffect(() => () => { timeouts.current.forEach((t) => window.clearTimeout(t)); }, []);

  function handleAdd() {
    addToCart(product, size, colour, qty);
    setAdded(true);
    timeouts.current.push(window.setTimeout(() => setAdded(false), 1400));
    // Let the "Added ✓" confirmation show first, then slide the bag open.
    timeouts.current.push(window.setTimeout(() => setDrawerOpen(true), 700));
  }

  function handleWish() {
    toggleWishlist(product.id);
    setWishPop(true);
    timeouts.current.push(window.setTimeout(() => setWishPop(false), 450));
  }

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 16px 48px' }}>
      <p style={{ fontSize: 14, color: '#6b6a7d', margin: 0 }}>
        <Link href="/">Home</Link> &nbsp;›&nbsp; <Link href="/shop">Shop</Link> &nbsp;›&nbsp;{' '}
        <Link href={`/category/${product.category.toLowerCase()}`}>{product.category}</Link> &nbsp;›&nbsp; {product.name}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32, marginTop: 20 }}>
        <div ref={mediaRef} style={{ scrollMarginTop: 76 }}>
          <div
            className="detail-media"
            style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #e8e6df', position: 'relative', touchAction: 'pan-y' }}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <ProductImage product={{ ...product, image: shownImage }} height={520} />
            {shots.length > 1 && (
              <>
                <button onClick={prevShot} aria-label="Previous photo" style={arrowBtn('left')}>‹</button>
                <button onClick={nextShot} aria-label="Next photo" style={arrowBtn('right')}>›</button>
                <span style={{
                  position: 'absolute', bottom: 10, right: 10, background: 'rgba(16,15,46,0.75)',
                  color: '#fff', fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 999,
                }}>
                  {shot + 1} / {shots.length}
                </span>
              </>
            )}
          </div>
          {shots.length > 1 && (
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              {shots.map((src, i) => (
                <button
                  key={i}
                  onClick={() => { setShot(i); scrollToPhoto(); }}
                  aria-label={GALLERY_LABELS[i] || `Photo ${i + 1}`}
                  style={{
                    flex: 1, padding: 0, border: shot === i ? '2px solid #c9a227' : '1px solid #e8e6df',
                    borderRadius: 10, overflow: 'hidden', background: '#fff', cursor: 'pointer',
                  }}
                >
                  <img src={src} alt={GALLERY_LABELS[i] || `Photo ${i + 1}`} style={{ display: 'block', width: '100%', height: 92, objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <span className="gold-label">{product.category}</span>
          {product.badge && <span className="gold-label" style={{ marginLeft: 8 }}>{product.badge}</span>}
          <h1 style={{ fontSize: 36, marginTop: 12 }}>{product.name}</h1>
          <p style={{ marginTop: 10 }}>
            <strong style={{ fontSize: 26 }}>{formatPKR(product.price)}</strong>
            {product.compareAt && (
              <span style={{ marginLeft: 10, color: '#6b6a7d' }}>
                <s>{formatPKR(product.compareAt)}</s>{' '}
                <span className="sale-tag" style={{ marginLeft: 6 }}>-{pct}%</span>
              </span>
            )}
          </p>
          <p style={{ color: '#6b6a7d', lineHeight: 1.7 }}>{product.description}</p>

          <div style={{ marginTop: 18 }}>
            <label className="lbl">Size</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {product.sizes.map((s) => (
                <button key={s} className={`chip ${size === s ? 'active' : ''}`} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
          </div>
          {product.colours.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <label className="lbl">Colour</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.colours.map((c) => (
                  <button key={c} className={`chip ${colour === c ? 'active' : ''}`} onClick={() => pickColour(c)}>{c}</button>
                ))}
              </div>
            </div>
          )}
          <p style={{ fontSize: 14, color: product.stock > 0 ? '#100f2e' : '#c03128', marginTop: 16, fontWeight: 700 }}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <button className="chip" style={{ padding: '8px 12px' }} onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease quantity">−</button>
              <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
              <button className="chip" style={{ padding: '8px 12px' }} onClick={() => setQty((n) => Math.min(product.stock, n + 1))} aria-label="Increase quantity">+</button>
            </span>
            <button
              className={`btn btn-navy${added ? ' btn-added' : ''}`}
              disabled={product.stock <= 0}
              onClick={handleAdd}
            >
              {added ? (<><Icon d={ICONS.check} size={18} /> Added ✓</>) : (<><Icon d={ICONS.bag} size={18} /> Add to Bag</>)}
            </button>
            <button className={`btn btn-ghost${wishPop ? ' wish-pop' : ''}`} onClick={handleWish}>
              <Icon d={ICONS.heart} size={18} /> {wished ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>
          </div>

          <div style={{ border: '1px solid #e8e6df', borderRadius: 12, padding: 16, marginTop: 20, fontSize: 14, lineHeight: 1.9, color: '#6b6a7d' }}>
            <strong style={{ color: '#100f2e' }}>Cash on Delivery</strong> — pay when your order arrives.<br />
            Delivery PKR 250 · Free on orders over PKR 5,000<br />
            7-day exchange in store · Every piece quality-checked before packing
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 28 }}>You may also like — {product.category}</h2>
          <div className="product-grid">
            {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
