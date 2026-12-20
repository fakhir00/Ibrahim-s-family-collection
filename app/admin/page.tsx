'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { colourGalleryToText, colourImagesToText, formatPKR, parseColourGallery, parseColourImages, parseCommaList, validateSchemaMarkup } from '@/lib/types';
import type { Order, OrderStatus, Product, Settings } from '@/lib/types';
import { CONTENT_DEFAULTS, CONTENT_PAGES, type ContentField } from '@/lib/content';

type Tab = 'dashboard' | 'products' | 'content' | 'orders' | 'customers' | 'settings';

const STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const EMPTY_PRODUCT: Omit<Product, 'id'> = {
  name: '',
  price: 0,
  compareAt: undefined,
  category: 'Women',
  sizes: ['One Size'],
  colours: [],
  stock: 0,
  image: '',
  badge: '',
  description: '',
  schemaMarkup: '',
};

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY_PRODUCT);
  // Sizes/colours are edited as RAW TEXT and parsed only on submit.
  // Parsing on every keystroke (split + re-join into the input value)
  // strips the commas/spaces as they are typed, so "S, M, L, XL"
  // collapsed to "SMLXL" (bug found 2026-12-01).
  const [sizesText, setSizesText] = useState('One Size');
  const [coloursText, setColoursText] = useState('');
  // Per-colour photos, one per line: Colour=/image-url (raw text, parsed on submit).
  const [imagesText, setImagesText] = useState('');
  // Per-colour gallery, one colour per line, shots separated by | :
  // Colour=/tryon-url | /flatlay-url | /inuse-url (Model Try On, Flatlay, In Use).
  const [galleryText, setGalleryText] = useState('');
  const [deleteArmed, setDeleteArmed] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteNote, setDeleteNote] = useState('');
  const [settingsForm, setSettingsForm] = useState<Settings | null>(null);
  const [savedNote, setSavedNote] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwNote, setPwNote] = useState('');
  const [pwError, setPwError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState('');
  // Content tab: saved overrides from the API (null = not loaded yet),
  // the working copy being edited, and which page is open.
  const [contentOverrides, setContentOverrides] = useState<Record<string, string> | null>(null);
  const [contentValues, setContentValues] = useState<Record<string, string>>({});
  const [contentPageId, setContentPageId] = useState<string | null>(null);
  const [contentNote, setContentNote] = useState('');
  const [contentError, setContentError] = useState('');
  const [contentBusy, setContentBusy] = useState(false);
  const [contentUploadingKey, setContentUploadingKey] = useState('');
  const [contentUploadNote, setContentUploadNote] = useState<{ key: string; note: string } | null>(null);

  async function loadContent() {
    try {
      const res = await fetch('/api/admin/content');
      if (!res.ok) throw new Error('load failed');
      const data = (await res.json()) as { content: Record<string, string> };
      setContentOverrides(data.content);
      setContentValues({ ...CONTENT_DEFAULTS, ...data.content });
    } catch {
      setContentError('Could not load the page content. Please refresh and try again.');
    }
  }

  useEffect(() => {
    if (tab === 'content' && contentOverrides === null) loadContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function saveContentPage(pageId: string) {
    const page = CONTENT_PAGES.find((p) => p.id === pageId);
    if (!page) return;
    const entries: Record<string, string> = {};
    for (const section of page.sections) {
      for (const field of section.fields) {
        entries[field.key] = contentValues[field.key] ?? field.default;
      }
    }
    setContentBusy(true);
    setContentNote('');
    setContentError('');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not update the content.');
      // Refresh the saved overrides so "edited" markers stay truthful.
      const fresh = await fetch('/api/admin/content');
      if (fresh.ok) {
        const freshData = (await fresh.json()) as { content: Record<string, string> };
        setContentOverrides(freshData.content);
        setContentValues({ ...CONTENT_DEFAULTS, ...freshData.content });
      }
      setContentNote(`Updated — the ${page.label} now shows the new content on the live site.`);
    } catch (err) {
      setContentError(err instanceof Error ? err.message : 'Could not update the content.');
    } finally {
      setContentBusy(false);
    }
  }

  // Content image fields (hero, category previews, logo): upload a photo
  // the same way as product images, sized per field; the returned URL
  // fills the field and goes live when Update is pressed.
  async function uploadContentImage(field: ContentField, file: File) {
    setContentUploadingKey(field.key);
    setContentUploadNote(null);
    try {
      const blob = await resizeImageFile(file, field.imageMaxDim ?? 1200, field.keepPng);
      const fd = new FormData();
      fd.append('file', blob, blob.type === 'image/png' ? 'image.png' : 'image.jpg');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setContentUploadNote({ key: field.key, note: data.error || 'Upload failed.' });
        return;
      }
      setContentValues((v) => ({ ...v, [field.key]: data.url as string }));
      setContentUploadNote({ key: field.key, note: 'Uploaded — press Update to put it live.' });
    } catch {
      setContentUploadNote({ key: field.key, note: 'Upload failed. Is the server running?' });
    } finally {
      setContentUploadingKey('');
    }
  }

  async function refresh() {
    try {
      const [ps, os, st] = await Promise.all([
        fetch('/api/products').then((r) => r.json()),
        fetch('/api/orders').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ]);
      setProducts(ps);
      // Merge API orders with the browser mirror (localStorage `ifc_orders`),
      // deduped by order id — so orders placed in this browser still show
      // even if the server instance recycled.
      let local: Order[] = [];
      try {
        local = JSON.parse(localStorage.getItem('ifc_orders') || '[]');
      } catch { /* ignore */ }
      const seen = new Set<string>();
      const merged = [...(os as Order[]), ...local].filter((o) => {
        if (seen.has(o.id)) return false;
        seen.add(o.id);
        return true;
      });
      setOrders(merged);
      setSettings(st);
      setSettingsForm(st);
    } catch {
      setError('Could not load admin data. Is the server running?');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const revenue = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled').reduce((n, o) => n + o.total, 0),
    [orders],
  );
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; orders: number; spent: number }>();
    for (const o of orders) {
      const key = o.phone || o.customer;
      const cur = map.get(key) || { name: o.customer, phone: o.phone, orders: 0, spent: 0 };
      cur.orders += 1;
      cur.spent += o.status === 'Cancelled' ? 0 : o.total;
      map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [orders]);

  // --- Image upload (Dec 2026): the panel used to take images only as
  // pasted links. The file is resized in the browser (product photos:
  // max 1024px, JPEG q85, white background, matching the store's 1024px
  // photo standard; content images pass their own max size, and the
  // logo keeps PNG transparency), then POSTed to /api/admin/upload,
  // which saves it in Turso and returns a /api/uploaded-image/... URL.
  async function resizeImageFile(file: File, maxDim = 1024, keepPng = false): Promise<Blob> {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error('Could not read image'));
        i.src = url;
      });
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      const asPng = keepPng && file.type === 'image/png';
      if (!asPng) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      const blob = await new Promise<Blob | null>((resolve) =>
        asPng ? canvas.toBlob(resolve, 'image/png') : canvas.toBlob(resolve, 'image/jpeg', 0.85),
      );
      return blob ?? file;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setUploadNote('');
    try {
      const blob = await resizeImageFile(file);
      const fd = new FormData();
      fd.append('file', blob, 'image.jpg');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadNote(data.error || 'Upload failed.');
        return;
      }
      setForm({ ...form, image: data.url });
      setUploadNote(`Uploaded — saved as ${data.url}`);
    } catch {
      setUploadNote('Upload failed. Is the server running?');
    } finally {
      setUploading(false);
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const schema = validateSchemaMarkup(form.schemaMarkup);
    if ('error' in schema) {
      setError(schema.error);
      return;
    }
    const sizes = parseCommaList(sizesText);
    const payload: Omit<Product, 'id'> = {
      ...form,
      sizes: sizes.length ? sizes : ['One Size'],
      colours: parseCommaList(coloursText),
      images: parseColourImages(imagesText),
      gallery: parseColourGallery(galleryText),
      schemaMarkup: schema.value,
    };
    const url = editing ? `/api/products/${editing.id}` : '/api/products';
    const res = await fetch(url, {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error || 'Could not save product.');
      return;
    }
    setEditing(null);
    setForm(EMPTY_PRODUCT);
    setSizesText('One Size');
    setColoursText('');
    setImagesText('');
    setGalleryText('');
    refresh();
  }

  async function deleteProduct(id: string, name: string) {
    // Two-step in-page confirm (no window.confirm): the native dialog
    // never surfaced in the 2026-12-01 browser test, so the click silently
    // did nothing. First click arms, second click deletes for real.
    if (deleteArmed !== id) {
      setDeleteArmed(id);
      setDeleteNote('');
      return;
    }
    setDeleteArmed(null);
    setDeleteBusy(true);
    setDeleteNote('');
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || `Could not delete ${name} (server returned ${res.status}).`);
        return;
      }
      setDeleteNote(`Deleted ${name}.`);
      setTimeout(() => setDeleteNote(''), 5000);
      refresh();
    } catch {
      setError(`Could not delete ${name}. Is the server running?`);
    } finally {
      setDeleteBusy(false);
    }
  }

  async function setOrderStatus(order: Order, status: OrderStatus) {
    // Update the server copy when it exists; always update the browser mirror.
    await fetch(`/api/orders/${order.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => undefined);
    try {
      const local: Order[] = JSON.parse(localStorage.getItem('ifc_orders') || '[]');
      localStorage.setItem(
        'ifc_orders',
        JSON.stringify(local.map((o) => (o.id === order.id ? { ...o, status } : o))),
      );
    } catch { /* ignore */ }
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    window.location.href = '/admin/login';
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwNote('');
    setPwError('');
    if (newPw.length < 12) {
      setPwError('New password must be at least 12 characters.');
      return;
    }
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
    if (res.ok && data.message) {
      setPwNote(data.message);
      setCurrentPw('');
      setNewPw('');
    } else {
      setPwError(data.error || data.message || 'Could not change password.');
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      setSettings(settingsForm);
      setSavedNote('Settings saved.');
      setTimeout(() => setSavedNote(''), 3000);
    } else {
      setError('Could not save settings.');
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Products' },
    { id: 'content', label: 'Content' },
    { id: 'orders', label: 'Orders' },
    { id: 'customers', label: 'Customers' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f2' }}>
      <header style={{ background: '#100f2e', borderBottom: '3px solid #f2f35c' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <img src="/logo.png" alt="Ibrahim's Family Collection logo" width={125} height={48} className="admin-logo" style={{ objectFit: 'contain' }} />
          <div>
            <h1 style={{ fontSize: 22, color: '#fff' }}>Admin — {settings?.storeName || "Ibrahim's Family Collection"}</h1>
            <div style={{ fontSize: 13, color: '#cfcfe0' }}>Store owner panel · {settings?.phone || '0321-0066789'}</div>
          </div>
          <Link href="/" className="btn btn-ghost" style={{ marginLeft: 'auto', padding: '9px 16px' }}>View Store</Link>
          <button className="btn" style={{ background: '#f2f35c', color: '#100f2e', padding: '9px 16px', fontWeight: 700 }} onClick={logout}>Log Out</button>
        </div>
        <nav style={{ maxWidth: 1180, margin: '0 auto', padding: '0 16px 8px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tabs.map((t) => (
            <button key={t.id} className={`chip ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id === 'orders' && orders.length > 0 ? ` (${orders.length})` : ''}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 16px 48px' }}>
        <p style={{ fontSize: 13, color: '#6b6a7d', background: '#fff', border: '1px solid #e8e6df', borderRadius: 10, padding: '10px 14px' }}>
          Note: when a database is connected (TURSO_DATABASE_URL set — see README-DB-SETUP.md),
          orders and product edits are stored in Turso and survive restarts. Without it
          they are kept in the server&rsquo;s memory (and mirrored in this browser) and can
          be lost if the server restarts.
        </p>
        {loading && <p>Loading…</p>}
        {error && <p style={{ color: '#c03128' }}>{error}</p>}

        {!loading && tab === 'dashboard' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              {[
                { label: 'Total Revenue', value: formatPKR(revenue) },
                { label: 'Orders', value: String(orders.length) },
                { label: 'Products', value: String(products.length) },
                { label: 'Customers', value: String(customers.length) },
              ].map((s) => (
                <div key={s.label} className="card" style={{ padding: 20 }}>
                  <div style={{ fontSize: 13, color: '#6b6a7d', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>{s.label}</div>
                  <div className="serif" style={{ fontSize: 30, marginTop: 6 }}>{s.value}</div>
                </div>
              ))}
            </div>
            <h2 style={{ fontSize: 24, marginTop: 28 }}>Recent Orders</h2>
            {orders.length === 0 ? (
              <p style={{ color: '#6b6a7d' }}>No orders yet. Orders placed on the storefront will appear here.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
                {orders.slice(0, 8).map((o) => (
                  <div key={o.id} className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <span><strong>{o.id}</strong> · {o.customer} · {o.items.length} item{o.items.length === 1 ? '' : 's'}</span>
                    <span><strong>{formatPKR(o.total)}</strong> · {o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && tab === 'products' && (
          <div>
            <h2 style={{ fontSize: 24 }}>Products ({products.length})</h2>
            {deleteNote && <p style={{ color: '#100f2e', fontWeight: 700, marginTop: 8 }}>{deleteNote}</p>}
            <form onSubmit={saveProduct} className="card" style={{ padding: 20, marginTop: 14, display: 'grid', gap: 12 }}>
              <h3 style={{ fontSize: 18 }}>{editing ? `Edit: ${editing.name}` : 'Add a Product'}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div><label className="lbl">Name</label><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
                <div><label className="lbl">Price (PKR)</label><input className="field" type="number" min={0} value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required /></div>
                <div><label className="lbl">Compare-at price (PKR, optional)</label><input className="field" type="number" min={0} value={form.compareAt || ''} onChange={(e) => setForm({ ...form, compareAt: e.target.value ? Number(e.target.value) : undefined })} /></div>
                <div>
                  <label className="lbl">Category</label>
                  <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Product['category'] })}>
                    {(['Women', 'Men', 'Kids', 'Shoes'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="lbl">Sizes (comma separated)</label><input className="field" value={sizesText} onChange={(e) => setSizesText(e.target.value)} placeholder="e.g. S, M, L, XL" /></div>
                <div><label className="lbl">Colours (comma separated)</label><input className="field" value={coloursText} onChange={(e) => setColoursText(e.target.value)} placeholder="e.g. Black, White" /></div>
                <div><label className="lbl">Stock</label><input className="field" type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
                <div>
                  <label className="lbl">Image URL</label>
                  <input className="field" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) uploadImage(f); }}
                    />
                    <button className="btn btn-ghost" type="button" disabled={uploading} onClick={() => fileInputRef.current?.click()} style={{ padding: '7px 12px' }}>
                      {uploading ? 'Uploading…' : 'Upload image'}
                    </button>
                    {form.image ? (
                      <img src={form.image} alt="Main product photo preview" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid #e8e6df' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : null}
                    {uploadNote ? (
                      <span style={{ fontSize: 13, color: '#100f2e' }}>{uploadNote}</span>
                    ) : (
                      <span style={{ fontSize: 13, color: '#6b6a7d' }}>Upload a photo instead of pasting a link — it is resized to max 1024px and saved on the store. Copy the URL above to use it in the colour lines too.</span>
                    )}
                  </div>
                </div>
                <div><label className="lbl">Badge (optional)</label><input className="field" value={form.badge || ''} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="e.g. Winter Sale" /></div>
              </div>
              <div><label className="lbl">Colour photos (optional, one per line: Colour=/image-url) — picking a colour on the product page shows its photo</label><textarea className="field" rows={2} value={imagesText} onChange={(e) => setImagesText(e.target.value)} placeholder={'Chocolate Brown=/api/product-image/bear-jacket-brown\nOlive Green=/api/product-image/bear-jacket-olive'} /></div>
              <div><label className="lbl">Colour gallery (optional, one colour per line: Colour=/tryon | /flatlay | /inuse) — Model Try On, Flatlay and In Use thumbnails under the photo</label><textarea className="field" rows={3} value={galleryText} onChange={(e) => setGalleryText(e.target.value)} placeholder={'Chocolate Brown=/api/product-image/bear-brown-tryon | /api/product-image/bear-brown-flatlay | /api/product-image/bear-brown-inuse'} /></div>
              <div><label className="lbl">Description</label><textarea className="field" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div>
                <label className="lbl">Schema Markup (optional, JSON-LD)</label>
                <textarea className="field" rows={5} value={form.schemaMarkup || ''} onChange={(e) => setForm({ ...form, schemaMarkup: e.target.value })} placeholder={'{"@context":"https://schema.org","@type":"Product","name":"…"}'} style={{ fontFamily: 'monospace', fontSize: 13 }} />
                <span style={{ fontSize: 12, color: '#6b6a7d' }}>Custom structured data for this product page. Paste valid JSON (an object, or an array of objects). Leave empty to use the store&rsquo;s default product schema. Invalid JSON is rejected on save.</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-navy" type="submit">{editing ? 'Save Changes' : 'Add Product'}</button>
                {editing && <button className="btn btn-ghost" type="button" onClick={() => { setEditing(null); setForm(EMPTY_PRODUCT); setSizesText('One Size'); setColoursText(''); setImagesText(''); setGalleryText(''); }}>Cancel</button>}
              </div>
            </form>
            <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
              {products.map((p) => (
                <div key={p.id} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span><strong>{p.name}</strong> · {p.category} · {formatPKR(p.price)}{p.compareAt ? ` (was ${formatPKR(p.compareAt)})` : ''} · Stock {p.stock} · Sizes {p.sizes.join(', ')}</span>
                  <span style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-ghost" style={{ padding: '7px 12px' }} onClick={() => { setEditing(p); setForm({ ...p }); setSizesText(p.sizes.join(', ')); setColoursText(p.colours.join(', ')); setImagesText(colourImagesToText(p.images)); setGalleryText(colourGalleryToText(p.gallery)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
                    {deleteArmed === p.id ? (
                      <>
                        <button className="btn btn-red" style={{ padding: '7px 12px' }} disabled={deleteBusy} onClick={() => deleteProduct(p.id, p.name)}>Confirm Delete</button>
                        <button className="btn btn-ghost" style={{ padding: '7px 12px' }} disabled={deleteBusy} onClick={() => setDeleteArmed(null)}>Cancel</button>
                      </>
                    ) : (
                      <button className="btn btn-red" style={{ padding: '7px 12px' }} onClick={() => deleteProduct(p.id, p.name)}>Delete</button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && tab === 'content' && (
          <div>
            <h2 style={{ fontSize: 24 }}>Page Content</h2>
            <p style={{ color: '#6b6a7d', marginTop: 6, maxWidth: 760, lineHeight: 1.7 }}>
              Edit the text and images on every page of the site — headings, paragraphs,
              buttons, the hero photo and category previews
              (products are edited in the Products tab). Open a page, change the boxes,
              then press <strong>Update</strong> and the live page changes right away.
              Each text box shows its character count and the max that still looks good;
              image boxes take an upload or a pasted image link.
            </p>
            {contentError && <p style={{ color: '#c03128', marginTop: 10 }}>{contentError}</p>}
            {contentNote && <p style={{ color: '#100f2e', fontWeight: 700, marginTop: 10 }}>{contentNote}</p>}
            {contentOverrides === null ? (
              <p style={{ marginTop: 16 }}>Loading content…</p>
            ) : contentPageId === null ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14, marginTop: 18 }}>
                {CONTENT_PAGES.map((page) => {
                  const fieldCount = page.sections.reduce((n, s) => n + s.fields.length, 0);
                  const editedCount = page.sections.reduce(
                    (n, s) => n + s.fields.filter((fld) => contentOverrides[fld.key] !== undefined).length,
                    0,
                  );
                  return (
                    <button
                      key={page.id}
                      className="card"
                      style={{ padding: 18, textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
                      onClick={() => { setContentPageId(page.id); setContentNote(''); setContentError(''); }}
                    >
                      <strong style={{ display: 'block', fontSize: 17, color: '#100f2e' }}>{page.label}</strong>
                      <span style={{ display: 'block', fontSize: 13, color: '#6b6a7d', marginTop: 4 }}>
                        {page.path} · {fieldCount} boxes
                        {editedCount > 0 ? ` · ${editedCount} edited` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (() => {
              const page = CONTENT_PAGES.find((p) => p.id === contentPageId);
              if (!page) return null;
              const updateButton = (
                <button
                  className="btn btn-navy"
                  disabled={contentBusy}
                  onClick={() => saveContentPage(page.id)}
                >
                  {contentBusy ? 'Updating…' : `Update ${page.label}`}
                </button>
              );
              return (
                <div style={{ marginTop: 18 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <button className="btn btn-ghost" onClick={() => { setContentPageId(null); setContentNote(''); setContentError(''); }}>
                      ← All pages
                    </button>
                    <h3 style={{ fontSize: 22 }}>{page.label}</h3>
                    <span style={{ fontSize: 13, color: '#6b6a7d' }}>{page.path}</span>
                    <span style={{ marginLeft: 'auto' }}>{updateButton}</span>
                  </div>
                  {page.sections.map((section) => (
                    <div key={section.title} className="card" style={{ padding: 20, marginTop: 16 }}>
                      <h4 style={{ fontSize: 18, color: '#100f2e' }}>{section.title}</h4>
                      <div style={{ display: 'grid', gap: 16, marginTop: 14 }}>
                        {section.fields.map((field) => {
                          const value = contentValues[field.key] ?? field.default;
                          const edited = value !== field.default;
                          return (
                            <div key={field.key}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
                                <label className="lbl" htmlFor={`content-${field.key}`} style={{ marginBottom: 0 }}>
                                  {field.label}
                                  {edited && <span style={{ color: '#c03128', fontWeight: 700 }}> · edited</span>}
                                </label>
                                <span style={{ fontSize: 12, color: field.kind !== 'image' && value.length >= field.max ? '#c03128' : '#6b6a7d', fontWeight: 700 }}>
                                  {field.kind === 'image' ? 'Image' : `${value.length} / ${field.max} characters`}
                                </span>
                              </div>
                              {field.kind === 'image' ? (
                                <div>
                                  {value ? (
                                    <img
                                      src={value}
                                      alt={`${field.label} preview`}
                                      style={{ display: 'block', maxWidth: '100%', maxHeight: 180, objectFit: 'contain', borderRadius: 10, border: '1px solid #e8e6df', background: '#f7f5ef' }}
                                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                    />
                                  ) : null}
                                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                                    <label className="btn btn-ghost" style={{ padding: '7px 12px', cursor: contentUploadingKey === field.key ? 'wait' : 'pointer' }}>
                                      {contentUploadingKey === field.key ? 'Uploading…' : 'Upload image'}
                                      <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        hidden
                                        disabled={contentUploadingKey === field.key}
                                        onChange={(e) => { const fl = e.target.files?.[0]; e.target.value = ''; if (fl) uploadContentImage(field, fl); }}
                                      />
                                    </label>
                                    {contentUploadNote?.key === field.key && (
                                      <span style={{ fontSize: 13, color: '#100f2e', fontWeight: 700 }}>{contentUploadNote.note}</span>
                                    )}
                                  </div>
                                  <input
                                    id={`content-${field.key}`}
                                    className="field"
                                    style={{ marginTop: 8 }}
                                    maxLength={field.max}
                                    value={value}
                                    placeholder="…or paste an image link (https://…)"
                                    onChange={(e) => setContentValues((v) => ({ ...v, [field.key]: e.target.value }))}
                                  />
                                </div>
                              ) : field.multiline ? (
                                <textarea
                                  id={`content-${field.key}`}
                                  className="field"
                                  rows={Math.min(6, Math.max(2, Math.ceil(value.length / 90)))}
                                  maxLength={field.max}
                                  value={value}
                                  onChange={(e) => setContentValues((v) => ({ ...v, [field.key]: e.target.value }))}
                                />
                              ) : (
                                <input
                                  id={`content-${field.key}`}
                                  className="field"
                                  maxLength={field.max}
                                  value={value}
                                  onChange={(e) => setContentValues((v) => ({ ...v, [field.key]: e.target.value }))}
                                />
                              )}
                              <div style={{ display: 'flex', gap: 12, alignItems: 'baseline', flexWrap: 'wrap' }}>
                                {field.hint && <span style={{ fontSize: 12, color: '#6b6a7d' }}>{field.hint}</span>}
                                {edited && (
                                  <button
                                    type="button"
                                    style={{ background: 'none', border: 'none', padding: 0, fontSize: 12, color: '#c03128', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                                    onClick={() => setContentValues((v) => ({ ...v, [field.key]: field.default }))}
                                  >
                                    Reset to original
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: 18, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    {updateButton}
                    <span style={{ fontSize: 13, color: '#6b6a7d' }}>The live page updates as soon as you press Update.</span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {!loading && tab === 'orders' && (
          <div>
            <h2 style={{ fontSize: 24 }}>Orders ({orders.length})</h2>
            {orders.length === 0 ? (
              <p style={{ color: '#6b6a7d', marginTop: 12 }}>No orders yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
                {orders.map((o) => (
                  <div key={o.id} className="card" style={{ padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <strong>{o.id}</strong>
                      <span>{new Date(o.createdAt).toLocaleString('en-PK')}</span>
                      <strong>{formatPKR(o.total)}</strong>
                    </div>
                    <div style={{ fontSize: 14, color: '#6b6a7d', marginTop: 6, lineHeight: 1.7 }}>
                      {o.customer} · {o.phone}<br />
                      {o.address}, {o.city}<br />
                      {o.items.map((i) => `${i.name} (${i.size}${i.colour ? ', ' + i.colour : ''}) × ${i.qty}`).join(' · ')}
                      <br />Subtotal {formatPKR(o.subtotal)} + Delivery {o.delivery === 0 ? 'FREE' : formatPKR(o.delivery)}
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
                      <label className="lbl" style={{ margin: 0 }}>Status:</label>
                      <select className="field" style={{ width: 'auto' }} value={o.status} onChange={(e) => setOrderStatus(o, e.target.value as OrderStatus)}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && tab === 'customers' && (
          <div>
            <h2 style={{ fontSize: 24 }}>Customers ({customers.length})</h2>
            <p style={{ color: '#6b6a7d', fontSize: 14 }}>Derived from orders — no separate customer accounts on this store.</p>
            {customers.length === 0 ? (
              <p style={{ color: '#6b6a7d' }}>No customers yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
                {customers.map((c) => (
                  <div key={c.phone} className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <span><strong>{c.name}</strong> · {c.phone}</span>
                    <span>{c.orders} order{c.orders === 1 ? '' : 's'} · {formatPKR(c.spent)} spent</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && tab === 'settings' && settingsForm && (
          <div>
            <h2 style={{ fontSize: 24 }}>Store Settings</h2>
            <form onSubmit={saveSettings} className="card" style={{ padding: 20, marginTop: 14, display: 'grid', gap: 12, maxWidth: 640 }}>
              {(
                [
                  ['storeName', 'Store name'],
                  ['phone', 'Phone'],
                  ['email', 'Email'],
                  ['address', 'Address'],
                  ['hours', 'Hours'],
                  ['facebook', 'Facebook URL'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="lbl">{label}</label>
                  <input className="field" value={settingsForm[key]} onChange={(e) => setSettingsForm({ ...settingsForm, [key]: e.target.value })} />
                </div>
              ))}
              {(
                [
                  ['instagram', 'Instagram URL'],
                  ['youtube', 'YouTube URL'],
                  ['tiktok', 'TikTok URL'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="lbl">{label}</label>
                  <input
                    className="field"
                    value={settingsForm[key]}
                    placeholder="Add your official link"
                    onChange={(e) => setSettingsForm({ ...settingsForm, [key]: e.target.value })}
                  />
                </div>
              ))}
              <p style={{ fontSize: 13, color: '#6b6a7d', margin: 0 }}>
                Instagram, YouTube and TikTok are intentionally blank — no official accounts have
                been verified for this brand. Add links here only once they are confirmed.
              </p>
              <div>
                <button className="btn btn-navy" type="submit">Save Settings</button>
                {savedNote && <span style={{ marginLeft: 12, color: '#100f2e', fontWeight: 700 }}>{savedNote}</span>}
              </div>
            </form>

            <h2 style={{ fontSize: 24, marginTop: 36 }}>Change Admin Password</h2>
            <form onSubmit={changePassword} className="card" style={{ padding: 20, marginTop: 14, display: 'grid', gap: 12, maxWidth: 640 }}>
              <div>
                <label className="lbl">Current password</label>
                <input className="field" type="password" autoComplete="current-password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required />
              </div>
              <div>
                <label className="lbl">New password (at least 12 characters)</label>
                <input className="field" type="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required />
              </div>
              {pwError && <p style={{ color: '#c03128', fontSize: 14, margin: 0, fontWeight: 600 }}>{pwError}</p>}
              {pwNote && <p style={{ color: '#100f2e', fontSize: 14, margin: 0, fontWeight: 600 }}>{pwNote}</p>}
              <p style={{ fontSize: 13, color: '#6b6a7d', margin: 0 }}>
                When a database is connected, the new password is saved in the database and
                takes effect immediately. Without a database, update the ADMIN_PASSWORD_HASH
                env var in the Vercel Dashboard instead (see README-DB-SETUP.md).
              </p>
              <div>
                <button className="btn btn-navy" type="submit">Change Password</button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
