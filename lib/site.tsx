'use client';

/**
 * Shared storefront shell for Ibrahim's Family Collection.
 *
 * ShopProvider (cart + wishlist, persisted to localStorage) lives in the root
 * layout so state survives client-side navigation between pages. Every
 * storefront page renders <StoreShell> (slim navy header + extensive footer
 * + bag drawer) around its own content. The admin panel does NOT use this
 * shell — it has its own header.
 *
 * Brand: navy #100f2e / yellow #f2f35c / red #c03128 only. Cropped wide logo,
 * bare on navy, no duplicate name text next to it.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatPKR, productUrl } from '@/lib/types';
import type { Order, Product, Settings } from '@/lib/types';
import { useContent } from '@/lib/content-context';
import { fillTemplate } from '@/lib/content';
import ChatWidget from '@/components/ChatWidget';
import { useInView } from '@/components/Reveal';

/* ---------------- icons ---------------- */
export function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
export const ICONS = {
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
  heart: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  bag: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
  truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  refresh: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  check: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18M6 6l12 12',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
  pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  cash: 'M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20M6 15h4',
};

/* ---------------- helpers ---------------- */
export function discountPct(p: Product): number {
  if (!p.compareAt || p.compareAt <= p.price) return 0;
  return Math.round(((p.compareAt - p.price) / p.compareAt) * 100);
}

export function initials(name: string): string {
  return name
    .replace(/[^A-Za-z ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function ProductImage({ product, height = 260, fit = 'cover', square = false }: { product: Product; height?: number; fit?: 'cover' | 'contain'; square?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed || !product.image) {
    return (
      <div
        style={{
          height: square ? undefined : height,
          aspectRatio: square ? '1 / 1' : undefined,
          background: '#100f2e',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#f2f35c',
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 44,
          fontWeight: 700,
          letterSpacing: 2,
        }}
      >
        {initials(product.name)}
      </div>
    );
  }
  return (
    <img
      src={product.image}
      alt={product.name}
      style={square ? { width: '100%', aspectRatio: '1 / 1', height: 'auto', objectFit: fit } : { width: '100%', height, objectFit: fit }}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function ProductSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="product-grid" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" aria-hidden="true">
          <div className="skeleton" style={{ height: 260 }} />
          <div style={{ padding: 16 }}>
            <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 20, width: '90%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 18, width: '50%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export const CATEGORY_IMAGES: Record<string, string> = {
  Women: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80&auto=format&fit=crop',
  Men: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80&auto=format&fit=crop',
  Kids: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800&q=80&auto=format&fit=crop',
};

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Women: 'Suits, shawls and winter wear for women — embroidered lawn, khaddar, chiffon and warm wool blends, stitched ready to wear.',
  Men: 'Kurtas, shalwar kameez, sweaters, shawls and winter essentials for men — classic cuts at family-friendly prices.',
  Kids: 'Warm, comfortable clothing for children — winter sets, kurtas, frocks and party wear in soft, easy-wash fabrics.',
  Shoes: 'Running shoes, casual sneakers and slip-ons for the family — comfortable everyday styles in sizes EU 36–45.',
};

export const CATEGORY_SLUGS: Record<string, string> = {
  women: 'Women',
  men: 'Men',
  kids: 'Kids',
  shoes: 'Shoes',
};

/* ---------------- shop state (cart + wishlist) ---------------- */
export interface CartLine {
  productId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  colour: string;
  qty: number;
}

interface ShopContextValue {
  cart: CartLine[];
  cartCount: number;
  subtotal: number;
  delivery: number;
  total: number;
  addToCart: (product: Product, size?: string, colour?: string, qty?: number) => void;
  setQty: (index: number, qty: number) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(readJSON<CartLine[]>('ifc_cart', []));
    setWishlist(readJSON<string[]>('ifc_wishlist', []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem('ifc_cart', JSON.stringify(cart)); } catch { /* ignore */ }
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem('ifc_wishlist', JSON.stringify(wishlist)); } catch { /* ignore */ }
    }
  }, [wishlist, hydrated]);

  const value = useMemo<ShopContextValue>(() => {
    const cartCount = cart.reduce((n, l) => n + l.qty, 0);
    const subtotal = cart.reduce((n, l) => n + l.price * l.qty, 0);
    const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    return {
      cart,
      cartCount,
      subtotal,
      delivery,
      total: subtotal + delivery,
      addToCart: (product, size, colour, qty = 1) => {
        const s = size || product.sizes[0] || 'One Size';
        const c = colour || product.colours[0] || '';
        setCart((prev) => {
          const idx = prev.findIndex((l) => l.productId === product.id && l.size === s && l.colour === c);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = { ...next[idx], qty: next[idx].qty + qty };
            return next;
          }
          return [...prev, { productId: product.id, name: product.name, price: product.price, image: product.image, size: s, colour: c, qty }];
        });
      },
      setQty: (index, qty) => {
        setCart((prev) => (qty <= 0 ? prev.filter((_, i) => i !== index) : prev.map((l, i) => (i === index ? { ...l, qty } : l))));
      },
      clearCart: () => setCart([]),
      wishlist,
      toggleWishlist: (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
      drawerOpen,
      setDrawerOpen,
    };
  }, [cart, wishlist, drawerOpen]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

/* ---------------- header ---------------- */
// Labels are editable in the admin Content tab (keys in lib/content.ts).
const NAV_LINKS: { labelKey: string; href: string }[] = [
  { labelKey: 'site.navHome', href: '/' },
  { labelKey: 'site.navShop', href: '/shop' },
  { labelKey: 'site.navWomen', href: '/category/women' },
  { labelKey: 'site.navMen', href: '/category/men' },
  { labelKey: 'site.navKids', href: '/category/kids' },
  { labelKey: 'site.navShoes', href: '/category/shoes' },
  { labelKey: 'site.navAbout', href: '/about' },
  { labelKey: 'site.navContact', href: '/contact' },
];

export function SiteHeader() {
  const c = useContent();
  const { cartCount, wishlist, setDrawerOpen } = useShop();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState('');
  const [maxDiscount, setMaxDiscount] = useState(33);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagPop, setBagPop] = useState(0);
  const prevCountRef = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCountRef.current) setBagPop((n) => n + 1);
    prevCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((ps: Product[]) => {
        const ds = ps.map(discountPct);
        if (ds.length) setMaxDiscount(Math.max(...ds));
      })
      .catch(() => undefined);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
  }

  return (
    <>
      <div style={{ background: '#f2f35c', color: '#100f2e', textAlign: 'center', padding: '7px 12px', fontSize: 12.5, fontWeight: 600, letterSpacing: '.03em', lineHeight: 1.4 }}>
        {fillTemplate(c('site.announcement'), { discount: maxDiscount || 33 })}
      </div>
      <header className="site-header" style={{ background: '#100f2e', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 6px 24px rgba(16,15,46,.25)' }}>
        <div className="site-header-row" style={{ maxWidth: 1180, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button className="hamburger" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            <span /><span /><span />
          </button>
          <Link href="/" aria-label="Ibrahim's Family Collection — home" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <img src={c('site.logoImage')} alt="Ibrahim's Family Collection logo" width={136} height={52} className="site-logo" style={{ objectFit: 'contain' }} />
          </Link>
          <form onSubmit={submitSearch} className="site-header-search" style={{ flex: 1, minWidth: 200, display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 999, padding: '2px 12px', gap: 8 }}>
            <span style={{ color: '#100f2e', display: 'inline-flex' }}><Icon d={ICONS.search} size={18} /></span>
            <input
              aria-label="Search products"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={c('site.searchPlaceholder')}
              style={{ border: 'none', outline: 'none', flex: 1, fontSize: 15, background: 'transparent', minHeight: 32 }}
            />
          </form>
          <Link
            href="/wishlist"
            className="header-icon-btn"
            aria-label="View wishlist"
          >
            <Icon d={ICONS.heart} size={20} />
            {wishlist.length > 0 && <span className="header-badge">{wishlist.length}</span>}
          </Link>
          <button className="header-bag-btn" onClick={() => setDrawerOpen(true)} aria-label="Open shopping bag">
            <Icon d={ICONS.bag} size={20} /> <span>{c('site.bagLabel')}</span>
            <span key={bagPop} className={`header-badge${bagPop > 0 ? ' bag-pop' : ''}`}>{cartCount}</span>
          </button>
        </div>
        <nav className={`site-nav${menuOpen ? ' open' : ''}`} aria-label="Main navigation" onClick={() => setMenuOpen(false)}>
          {NAV_LINKS.map((l) => {
            const active = pathname === l.href || (l.href.startsWith('/category/') && pathname === l.href);
            return (
              <Link key={l.href} href={l.href} className={`nav-link ${active ? 'active' : ''}`}>
                {c(l.labelKey)}
              </Link>
            );
          })}
          <Link href="/track" className={`nav-link nav-track ${pathname === '/track' ? 'active' : ''}`}>
            {c('site.navTrack')}
          </Link>
        </nav>
      </header>
      <BagDrawer />
    </>
  );
}

/* ---------------- bag drawer ---------------- */
function BagDrawer() {
  const c = useContent();
  const { cart, cartCount, subtotal, delivery, total, setQty, drawerOpen, setDrawerOpen } = useShop();
  if (!drawerOpen) return null;
  return (
    <>
      <div className="overlay" onClick={() => setDrawerOpen(false)} />
      <aside className="drawer" aria-label="Shopping bag">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px', borderBottom: '1px solid #e8e6df' }}>
          <h2 style={{ fontSize: 22 }}>{fillTemplate(c('site.bagHeading'), { count: cartCount })}</h2>
          <button className="btn btn-ghost" style={{ padding: '8px 10px' }} onClick={() => setDrawerOpen(false)} aria-label="Close bag"><Icon d={ICONS.x} size={18} /></button>
        </div>
        <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
          {cart.length === 0 ? (
            <p style={{ color: '#6b6a7d' }}>{c('site.bagEmpty')}</p>
          ) : (
            cart.map((line, i) => (
              <div key={`${line.productId}-${line.size}-${line.colour}-${i}`} style={{ display: 'flex', gap: 12, marginBottom: 16, borderBottom: '1px solid #e8e6df', paddingBottom: 14 }}>
                <Link href={`/product/${line.productId}`} onClick={() => setDrawerOpen(false)} style={{ width: 72, flexShrink: 0 }}>
                  {line.image ? (
                    <img src={line.image} alt={line.name} style={{ width: '100%', height: 84, objectFit: 'cover', borderRadius: 8 }} />
                  ) : (
                    <div style={{ width: '100%', height: 84, background: '#100f2e', borderRadius: 8 }} />
                  )}
                </Link>
                <div style={{ flex: 1 }}>
                  <Link href={`/product/${line.productId}`} onClick={() => setDrawerOpen(false)} style={{ fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>{line.name}</Link>
                  <div style={{ fontSize: 13, color: '#6b6a7d' }}>{line.size}{line.colour ? ` · ${line.colour}` : ''}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                    <span>
                      <button className="chip" style={{ padding: '3px 10px' }} onClick={() => setQty(i, line.qty - 1)} aria-label="Decrease quantity">−</button>
                      <span style={{ margin: '0 8px', fontWeight: 700 }}>{line.qty}</span>
                      <button className="chip" style={{ padding: '3px 10px' }} onClick={() => setQty(i, line.qty + 1)} aria-label="Increase quantity">+</button>
                    </span>
                    <strong>{formatPKR(line.price * line.qty)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
          {cart.length > 0 && (
            <div style={{ marginTop: 8, fontSize: 15, lineHeight: 2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>{formatPKR(subtotal)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery {subtotal >= FREE_DELIVERY_THRESHOLD ? '(free over PKR 5,000)' : ''}</span>
                <strong>{delivery === 0 ? 'FREE' : formatPKR(delivery)}</strong>
              </div>
              {subtotal < FREE_DELIVERY_THRESHOLD && (
                <div style={{ fontSize: 13, color: '#6b6a7d' }}>Add {formatPKR(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.</div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #100f2e', marginTop: 8, paddingTop: 8 }}>
                <span>Total</span><strong style={{ fontSize: 18 }}>{formatPKR(total)}</strong>
              </div>
            </div>
          )}
        </div>
        {cart.length > 0 && (
          <div style={{ padding: 20, borderTop: '1px solid #e8e6df', display: 'grid', gap: 10 }}>
            <Link href="/checkout" className="btn btn-navy" style={{ width: '100%' }} onClick={() => setDrawerOpen(false)}>{c('site.bagCheckout')}</Link>
            <button className="btn btn-ghost" onClick={() => setDrawerOpen(false)}>{c('site.bagContinue')}</button>
          </div>
        )}
      </aside>
    </>
  );
}

/* ---------------- footer ---------------- */
export function SiteFooter() {
  const c = useContent();
  const [settings, setSettings] = useState<Settings | null>(null);
  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => undefined);
  }, []);
  const address = settings?.address || 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan';
  const hours = settings?.hours || '10:00 AM to 8:00 PM Mon–Sat, closed Sundays';
  const phone = settings?.phone || '0321-0066789';
  const email = settings?.email || 'info@ibrahimsfc.com';
  const facebook = settings?.facebook || 'https://www.facebook.com/ibrahimsfc.official/';
  const tel = `tel:${phone.replace(/[^0-9+]/g, '')}`;
  const trustIcon = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: '#f2f35c', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <footer className="site-footer">
      <div className="footer-trust">
        <div className="footer-trust-inner">
          <span className="footer-trust-item">
            <svg {...trustIcon} aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 12h.01M18 12h.01" /></svg>
            {c('site.trust1')}
          </span>
          <span className="footer-trust-item">
            <svg {...trustIcon} aria-hidden="true"><path d="M1 8h13v8H1z" /><path d="M14 11h4l3 3v2h-7z" /><circle cx="6" cy="18.5" r="1.8" /><circle cx="17.5" cy="18.5" r="1.8" /></svg>
            {c('site.trust2')}
          </span>
          <span className="footer-trust-item">
            <svg {...trustIcon} aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" /><path d="M3 21v-5h5" /></svg>
            {c('site.trust3')}
          </span>
          <span className="footer-trust-item">
            <svg {...trustIcon} aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
            {c('site.trust4')}
          </span>
        </div>
      </div>
      <div className="footer-grid">
        <div>
          <img src={c('site.logoImage')} alt="Ibrahim's Family Collection logo" width={160} height={61} className="footer-logo" style={{ objectFit: 'contain' }} />
          <p className="footer-tagline">
            {c('site.footerTagline')}
          </p>
          <Link href="/about" className="footer-link">{c('site.footerAboutLink')}</Link>
          {facebook && (
            <a href={facebook} target="_blank" rel="noreferrer" className="footer-social">
              <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
              {c('site.footerFacebookText')}
            </a>
          )}
        </div>
        <nav aria-label="Shop">
          <h3 className="footer-heading">{c('site.footerShopHeading')}</h3>
          <Link href="/shop" className="footer-link">{c('site.footerShopAll')}</Link>
          <Link href="/category/women" className="footer-link">{c('site.footerWomen')}</Link>
          <Link href="/category/men" className="footer-link">{c('site.footerMen')}</Link>
          <Link href="/category/kids" className="footer-link">{c('site.footerKids')}</Link>
          <Link href="/sale" className="footer-link">{c('site.footerSale')}</Link>
          <Link href="/new-arrivals" className="footer-link">{c('site.footerNewArrivals')}</Link>
        </nav>
        <nav aria-label="Help">
          <h3 className="footer-heading">{c('site.footerHelpHeading')}</h3>
          <Link href="/track" className="footer-link">{c('site.footerTrack')}</Link>
          <Link href="/contact" className="footer-link">{c('site.footerContact')}</Link>
          <Link href="/wishlist" className="footer-link">{c('site.footerWishlist')}</Link>
          <Link href="/faq" className="footer-link">{c('site.footerFaq')}</Link>
          <Link href="/size-guide" className="footer-link">{c('site.footerSizeGuide')}</Link>
          <Link href="/shipping" className="footer-link">{c('site.footerShipping')}</Link>
          <Link href="/returns" className="footer-link">{c('site.footerReturns')}</Link>
        </nav>
        <div>
          <h3 className="footer-heading">{c('site.footerVisitHeading')}</h3>
          <p className="footer-contact">
            {address}
            <br />{hours}
          </p>
          <p className="footer-contact">
            Phone: <a href={tel} className="footer-contact-link">{phone}</a><br />
            Email: <a href={`mailto:${email}`} className="footer-contact-link">{email}</a>
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>{fillTemplate(c('site.footerBottom'), { year: new Date().getFullYear() })}</span>
        <nav className="footer-legal" aria-label="Legal">
          <Link href="/privacy">{c('site.footerPrivacy')}</Link>
          <span className="footer-dot" aria-hidden="true">·</span>
          <Link href="/terms">{c('site.footerTerms')}</Link>
          <span className="footer-dot" aria-hidden="true">·</span>
          <Link href="/admin">Admin</Link>
        </nav>
      </div>
    </footer>
  );
}

/* ---------------- page shell ---------------- */
export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <div>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <ChatWidget />
    </div>
  );
}

/* ---------------- product card ---------------- */
export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, toggleWishlist, wishlist, setDrawerOpen } = useShop();
  const pct = discountPct(product);
  const wished = wishlist.includes(product.id);
  const { ref, inView } = useInView<HTMLElement>();
  const [added, setAdded] = useState(false);
  const [wishPop, setWishPop] = useState(false);
  const timeouts = useRef<number[]>([]);

  useEffect(() => () => { timeouts.current.forEach((t) => window.clearTimeout(t)); }, []);

  function handleAdd() {
    addToCart(product);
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
    <article
      ref={ref}
      className={`card product-card${inView ? ' is-in' : ''}`}
      style={{ animationDelay: `${Math.min(index, 7) * 60}ms` }}
    >
      <Link href={productUrl(product)} className="card-media" style={{ display: 'block', position: 'relative', textDecoration: 'none' }}>
        <ProductImage product={product} height={260} />
        {pct > 0 && <span className="sale-tag" style={{ position: 'absolute', top: 12, left: 12 }}>-{pct}%</span>}
        {product.badge && <span className="gold-label" style={{ position: 'absolute', top: 12, right: 12 }}>{product.badge}</span>}
      </Link>
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 12, color: '#6b6a7d', fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase' }}>{product.category}</div>
        <Link href={productUrl(product)} style={{ textDecoration: 'none' }}>
          <h3 style={{ fontSize: 18, marginTop: 4 }}>{product.name}</h3>
        </Link>
        <p style={{ margin: '8px 0 0' }}>
          <strong className="card-price" style={{ fontSize: 18 }}>{formatPKR(product.price)}</strong>
          {product.compareAt && <span style={{ marginLeft: 8, color: '#6b6a7d', fontSize: 14 }}><s>{formatPKR(product.compareAt)}</s></span>}
        </p>
        <p style={{ fontSize: 13, color: '#6b6a7d', margin: '6px 0 0' }}>
          Sizes: {product.sizes.join(', ')} · {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </p>
        <div className="card-actions" style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button
            className={`btn btn-navy${added ? ' btn-added' : ''}`}
            style={{ flex: 1, padding: '10px 12px' }}
            disabled={product.stock <= 0}
            onClick={handleAdd}
          >
            {added ? (<><Icon d={ICONS.check} size={16} /> Added ✓</>) : (<><Icon d={ICONS.bag} size={16} /> Add to Bag</>)}
          </button>
          <button
            className={`btn btn-ghost${wishPop ? ' wish-pop' : ''}`}
            style={{ padding: '10px 12px', color: wished ? '#c03128' : '#100f2e', borderColor: wished ? '#c03128' : '#100f2e' }}
            onClick={handleWish}
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Icon d={ICONS.heart} size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
