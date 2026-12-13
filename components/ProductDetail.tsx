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
  // Combined first-view gallery (Dec 9): the main colour's full
  // [Model Try On, Flatlay, In Use] set first, then ONE model try-on
  // per other colour. The customer swipes through every colour on the
  // first view instead of tapping a colour toggle to see a colour.
  // (Before Dec 9 the gallery swapped per colour, so a colour could
  // only be seen by tapping it.) For colours generated under the new
  // rule only the try-on exists per other colour — that is all this
  // gallery needs from them. Products already done keep their full
  // 3-shot galleries in the data; this view shows only their try-on
  // for non-main colours, by design.
  const main = mainColour(product);
  const MAIN_LABELS = ['Model Try On', 'Flatlay', 'In Use'];
  type GalleryShot = { src: string; label: string; colour: string };
  const combinedShots: GalleryShot[] = [];
  const mainGallery = (main && product.gallery?.[main]) || [];
  mainGallery.forEach((src, i) => combinedShots.push({ src, label: `${main} — ${MAIN_LABELS[i] || `Photo ${i + 1}`}`, colour: main }));
  if (combinedShots.length === 0 && main && product.images?.[main]) {
    combinedShots.push({ src: product.images[main], label: `${main} — Model Try On`, colour: main });
  }
  for (const c of product.colours) {
    if (c === main) continue;
    const src = product.images?.[c];
    if (src) combinedShots.push({ src, label: `${c} — Model Try On`, colour: c });
  }
  if (combinedShots.length === 0) combinedShots.push({ src: product.image, label: 'Photo 1', colour: main });
  const shots = combinedShots.map((s) => s.src);
  const [shot, setShot] = useState(0);
  const shownImage = shots[shot] || product.image;
  // First gallery position of each colour — tapping a colour jumps the
  // gallery to that colour's photo instead of swapping the gallery.
  function colourShotIndex(c: string): number {
    const i = combinedShots.findIndex((s) => s.colour === c);
    return i < 0 ? 0 : i;
  }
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
  // Photo arrows + swipe (Dec 4): the combined gallery has several shots,
  // so the main photo gets prev/next arrows and a touch swipe. They only
  // change the shot — no auto-scroll, the customer is already looking at
  // the photo. Wraps around at both ends. Going to a shot also selects
  // that shot's colour (Dec 9): the variant in the bag must match the
  // photo the customer is looking at — otherwise swiping to Cream and
  // tapping Add to Bag would order Brown.
  function goToShot(i: number) {
    setShot(i);
    const c = combinedShots[i];
    if (c) setColour(c.colour);
  }
  function prevShot() {
    if (shots.length > 1) goToShot((shot - 1 + shots.length) % shots.length);
  }
  function nextShot() {
    if (shots.length > 1) goToShot((shot + 1) % shots.length);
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
    setShot(colourShotIndex(c));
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
            style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #e8e6df', background: '#fff', position: 'relative', touchAction: 'pan-y' }}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <ProductImage product={{ ...product, image: shownImage }} square fit="contain" />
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
                  onClick={() => { goToShot(i); scrollToPhoto(); }}
                  aria-label={combinedShots[i].label}
                  style={{
                    flex: 1, padding: 0, border: shot === i ? '2px solid #c9a227' : '1px solid #e8e6df',
                    borderRadius: 10, overflow: 'hidden', background: '#fff', cursor: 'pointer',
                  }}
                >
                  <img src={src} alt={`${product.name} — ${combinedShots[i].label}`} style={{ display: 'block', width: '100%', height: 92, objectFit: 'cover' }} />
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
