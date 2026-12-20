import { createClient, type Client } from '@libsql/client';
import { DEFAULT_SETTINGS, STARTER_PRODUCTS } from './products';
import { slugify } from './types';
import type { Order, Product, Settings } from './types';

/**
 * Turso (libSQL) layer for Ibrahim's Family Collection.
 *
 * Uses TURSO_DATABASE_URL + TURSO_AUTH_TOKEN when set (Vercel env vars,
 * Production + Preview + Development). When TURSO_DATABASE_URL is not set,
 * lib/store.ts falls back to the JSON file + in-memory store — this module
 * is simply never called in that case.
 *
 * Tables are auto-created on first use (CREATE TABLE IF NOT EXISTS) and
 * seeded from STARTER_PRODUCTS / DEFAULT_SETTINGS when empty, so a fresh
 * database behaves exactly like the previous file-backed store.
 *
 * NOTE: Turso is a shared database — unlike the old per-instance /tmp file,
 * every server instance reads and writes the same rows, so admin-added
 * products and orders survive restarts and are visible on every page.
 */

let client: Client | null = null;

export function isDbConfigured(): boolean {
  return Boolean(process.env.TURSO_DATABASE_URL);
}

export function getClient(): Client {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL as string,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return client;
}

let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const db = getClient();
      // JSON arrays (sizes, colours, order items) are stored as TEXT holding
      // a JSON string — libSQL has no JSONB type.
      await db.executeMultiple(`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          slug TEXT NOT NULL DEFAULT '',
          name TEXT NOT NULL,
          price INTEGER NOT NULL,
          compare_at INTEGER,
          category TEXT NOT NULL,
          sizes TEXT NOT NULL DEFAULT '[]',
          colours TEXT NOT NULL DEFAULT '[]',
          stock INTEGER NOT NULL DEFAULT 0,
          image TEXT NOT NULL DEFAULT '',
          images TEXT NOT NULL DEFAULT '{}',
          gallery TEXT NOT NULL DEFAULT '{}',
          badge TEXT,
          description TEXT NOT NULL DEFAULT '',
          schema_markup TEXT NOT NULL DEFAULT ''
        );
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          customer TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          items TEXT NOT NULL DEFAULT '[]',
          subtotal INTEGER NOT NULL,
          delivery INTEGER NOT NULL,
          total INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'Pending',
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY,
          store_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT NOT NULL,
          address TEXT NOT NULL,
          hours TEXT NOT NULL,
          facebook TEXT NOT NULL DEFAULT '',
          instagram TEXT NOT NULL DEFAULT '',
          youtube TEXT NOT NULL DEFAULT '',
          tiktok TEXT NOT NULL DEFAULT '',
          admin_password_hash TEXT
        );
        CREATE TABLE IF NOT EXISTS uploaded_images (
          name TEXT PRIMARY KEY,
          mime TEXT NOT NULL,
          data TEXT NOT NULL,
          size INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE TABLE IF NOT EXISTS site_content (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);
      // Migration: products created before the per-colour images feature
      // (Dec 2026) lack the `images` column — CREATE TABLE IF NOT EXISTS
      // does not add it, so add it here. The duplicate-column error on
      // later runs is expected and ignored.
      try {
        await db.execute(`ALTER TABLE products ADD COLUMN images TEXT NOT NULL DEFAULT '{}'`);
      } catch {
        /* column already exists */
      }
      try {
        await db.execute(`ALTER TABLE products ADD COLUMN gallery TEXT NOT NULL DEFAULT '{}'`);
      } catch {
        /* column already exists */
      }
      try {
        await db.execute(`ALTER TABLE products ADD COLUMN slug TEXT NOT NULL DEFAULT ''`);
      } catch {
        /* column already exists */
      }
      // Custom per-product JSON-LD schema markup (admin Products tab,
      // owner order 2026-12-20); empty = default product schema.
      try {
        await db.execute(`ALTER TABLE products ADD COLUMN schema_markup TEXT NOT NULL DEFAULT ''`);
      } catch {
        /* column already exists */
      }
      // Seed products when the table is empty.
      const count = await db.execute('SELECT COUNT(*) AS n FROM products');
      if (Number(count.rows[0]?.n ?? 0) === 0) {
        for (const p of STARTER_PRODUCTS) {
          await db.execute(
            `INSERT INTO products (id, name, price, compare_at, category, sizes, colours, stock, image, images, gallery, badge, description)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            [p.id, p.name, p.price, p.compareAt ?? null, p.category, JSON.stringify(p.sizes), JSON.stringify(p.colours), p.stock, p.image, JSON.stringify(p.images ?? {}), JSON.stringify(p.gallery ?? {}), p.badge ?? null, p.description],
          );
        }
      }
      // Backfill slugs for products created before slug URLs (Dec 2026):
      // slug = URL-friendly product name; a duplicate name gets -2, -3, …
      // Runs after seeding so a fresh database gets slugs too.
      const existing = await db.execute('SELECT id, name, slug FROM products');
      const usedSlugs = new Set<string>();
      for (const r of existing.rows) {
        const s = String(r.slug ?? '');
        if (s) usedSlugs.add(s);
      }
      for (const r of existing.rows) {
        if (String(r.slug ?? '')) continue;
        const base = slugify(String(r.name)) || String(r.id);
        let slug = base;
        let n = 2;
        while (usedSlugs.has(slug)) slug = `${base}-${n++}`;
        usedSlugs.add(slug);
        await db.execute('UPDATE products SET slug = ? WHERE id = ?', [slug, String(r.id)]);
      }
      // Seed settings row (id = 1) when missing.
      const s = await db.execute('SELECT COUNT(*) AS n FROM settings WHERE id = 1');
      if (Number(s.rows[0]?.n ?? 0) === 0) {
        const d = DEFAULT_SETTINGS;
        await db.execute(
          `INSERT INTO settings (id, store_name, phone, email, address, hours, facebook, instagram, youtube, tiktok)
           VALUES (1,?,?,?,?,?,?,?,?,?)`,
          [d.storeName, d.phone, d.email, d.address, d.hours, d.facebook, d.instagram, d.youtube, d.tiktok],
        );
      }
    })().catch((err) => {
      // Allow a later call to retry schema creation.
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

function asStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      return [];
    }
  }
  return [];
}

function asStringMap(v: unknown): Record<string, string> {
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const out: Record<string, string> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (typeof val === 'string' && val) out[k] = val;
    }
    return out;
  }
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return asStringMap(parsed);
    } catch {
      return {};
    }
  }
  return {};
}

function asStringArrayMap(v: unknown): Record<string, string[]> {
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const out: Record<string, string[]> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      const shots = Array.isArray(val) ? val.map(String).filter(Boolean) : [];
      if (shots.length) out[k] = shots;
    }
    return out;
  }
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return asStringArrayMap(parsed);
    } catch {
      return {};
    }
  }
  return {};
}

function rowToProduct(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    slug: String(r.slug ?? '') || undefined,
    name: String(r.name),
    price: Number(r.price),
    compareAt: r.compare_at == null ? undefined : Number(r.compare_at),
    category: String(r.category) as Product['category'],
    sizes: asStringArray(r.sizes),
    colours: asStringArray(r.colours),
    stock: Number(r.stock),
    image: String(r.image ?? ''),
    images: asStringMap(r.images),
    gallery: asStringArrayMap(r.gallery),
    badge: r.badge == null ? undefined : String(r.badge),
    description: String(r.description ?? ''),
    schemaMarkup: String(r.schema_markup ?? '') || undefined,
  };
}

function rowToOrder(r: Record<string, unknown>): Order {
  // items is stored as a JSON string of OrderItem[].
  let parsed: Order['items'] = [];
  if (typeof r.items === 'string') {
    try {
      const v = JSON.parse(r.items);
      if (Array.isArray(v)) parsed = v as Order['items'];
    } catch {
      parsed = [];
    }
  } else if (Array.isArray(r.items)) {
    parsed = r.items as Order['items'];
  }
  return {
    id: String(r.id),
    customer: String(r.customer),
    phone: String(r.phone),
    address: String(r.address),
    city: String(r.city),
    items: parsed,
    subtotal: Number(r.subtotal),
    delivery: Number(r.delivery),
    total: Number(r.total),
    status: String(r.status) as Order['status'],
    createdAt: String(r.created_at),
  };
}

function rowToSettings(r: Record<string, unknown>): Settings {
  return {
    storeName: String(r.store_name),
    phone: String(r.phone),
    email: String(r.email),
    address: String(r.address),
    hours: String(r.hours),
    facebook: String(r.facebook ?? ''),
    instagram: String(r.instagram ?? ''),
    youtube: String(r.youtube ?? ''),
    tiktok: String(r.tiktok ?? ''),
  };
}

export async function dbGetProducts(): Promise<Product[]> {
  await ensureSchema();
  const rs = await getClient().execute('SELECT * FROM products ORDER BY id');
  return rs.rows.map((r) => rowToProduct(r as unknown as Record<string, unknown>));
}

export async function dbUpsertProduct(p: Product): Promise<void> {
  await ensureSchema();
  // Slug: stored slug wins, else the name; a slug already used by another
  // product gets -2, -3, … so two same-named products never share a URL.
  const takenRs = await getClient().execute('SELECT slug FROM products WHERE id != ?', [p.id]);
  const used = new Set(takenRs.rows.map((r) => String(r.slug ?? '')).filter(Boolean));
  const base = p.slug?.trim() || slugify(p.name) || p.id;
  let slug = base;
  let n = 2;
  while (used.has(slug)) slug = `${base}-${n++}`;
  p.slug = slug;
  await getClient().execute(
    `INSERT INTO products (id, slug, name, price, compare_at, category, sizes, colours, stock, image, images, gallery, badge, description, schema_markup)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT (id) DO UPDATE SET
       slug = excluded.slug, name = excluded.name, price = excluded.price, compare_at = excluded.compare_at,
       category = excluded.category, sizes = excluded.sizes, colours = excluded.colours,
       stock = excluded.stock, image = excluded.image, images = excluded.images,
       gallery = excluded.gallery, badge = excluded.badge, description = excluded.description,
       schema_markup = excluded.schema_markup`,
    [p.id, slug, p.name, p.price, p.compareAt ?? null, p.category, JSON.stringify(p.sizes), JSON.stringify(p.colours), p.stock, p.image, JSON.stringify(p.images ?? {}), JSON.stringify(p.gallery ?? {}), p.badge ?? null, p.description, p.schemaMarkup ?? ''],
  );
}

export async function dbDeleteProduct(id: string): Promise<boolean> {
  await ensureSchema();
  const rs = await getClient().execute('DELETE FROM products WHERE id = ?', [id]);
  return (rs.rowsAffected ?? 0) > 0;
}

export async function dbGetOrders(): Promise<Order[]> {
  await ensureSchema();
  const rs = await getClient().execute('SELECT * FROM orders ORDER BY created_at DESC');
  return rs.rows.map((r) => rowToOrder(r as unknown as Record<string, unknown>));
}

export async function dbGetOrder(id: string): Promise<Order | null> {
  await ensureSchema();
  const rs = await getClient().execute('SELECT * FROM orders WHERE id = ?', [id]);
  return rs.rows.length ? rowToOrder(rs.rows[0] as unknown as Record<string, unknown>) : null;
}

/** Insert the order and decrement stock in one transaction (re-checks stock). */
export async function dbPlaceOrder(order: Order): Promise<void> {
  await ensureSchema();
  const tx = await getClient().transaction('write');
  try {
    for (const item of order.items) {
      const rs = await tx.execute({
        sql: 'SELECT stock FROM products WHERE id = ?',
        args: [item.productId],
      });
      if (!rs.rows.length) throw new Error(`Product not found: ${item.productId}`);
      if (Number(rs.rows[0].stock) < item.qty) {
        throw new Error(`Not enough stock for ${item.name}`);
      }
      await tx.execute({
        sql: 'UPDATE products SET stock = stock - ? WHERE id = ?',
        args: [item.qty, item.productId],
      });
    }
    await tx.execute({
      sql: `INSERT INTO orders (id, customer, phone, address, city, items, subtotal, delivery, total, status, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      args: [
        order.id,
        order.customer,
        order.phone,
        order.address,
        order.city,
        JSON.stringify(order.items),
        order.subtotal,
        order.delivery,
        order.total,
        order.status,
        order.createdAt,
      ],
    });
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  } finally {
    tx.close();
  }
}

export async function dbUpdateOrderStatus(id: string, status: string): Promise<Order | null> {
  await ensureSchema();
  const rs = await getClient().execute(
    'UPDATE orders SET status = ? WHERE id = ? RETURNING *',
    [status, id],
  );
  return rs.rows.length ? rowToOrder(rs.rows[0] as unknown as Record<string, unknown>) : null;
}

export async function dbGetSettings(): Promise<Settings> {
  await ensureSchema();
  const rs = await getClient().execute('SELECT * FROM settings WHERE id = 1');
  if (!rs.rows.length) return { ...DEFAULT_SETTINGS };
  return rowToSettings(rs.rows[0] as unknown as Record<string, unknown>);
}

export async function dbSaveSettings(s: Settings): Promise<void> {
  await ensureSchema();
  await getClient().execute(
    `UPDATE settings SET store_name=?, phone=?, email=?, address=?, hours=?,
       facebook=?, instagram=?, youtube=?, tiktok=? WHERE id = 1`,
    [s.storeName, s.phone, s.email, s.address, s.hours, s.facebook, s.instagram, s.youtube, s.tiktok],
  );
}

/**
 * Admin-password override (used by change-password when a DB is connected).
 * The override takes precedence over the ADMIN_PASSWORD_HASH env var.
 */
export async function dbGetAdminPasswordHash(): Promise<string | null> {
  await ensureSchema();
  const rs = await getClient().execute(
    'SELECT admin_password_hash FROM settings WHERE id = 1',
  );
  const v = rs.rows[0]?.admin_password_hash;
  return typeof v === 'string' && v.length > 0 ? v : null;
}

export async function dbSetAdminPasswordHash(hash: string): Promise<void> {
  await ensureSchema();
  await getClient().execute(
    'UPDATE settings SET admin_password_hash = ? WHERE id = 1',
    [hash],
  );
}

/**
 * Admin-uploaded images (Dec 2026): photos uploaded from the admin panel
 * are stored as base64 in Turso and served by /api/uploaded-image/[name].
 * Names look like `up-<base36 time>-<random>` and are generated by the
 * upload route — never trust a client-supplied name.
 */
export async function dbSaveUploadedImage(name: string, mime: string, dataB64: string, size: number): Promise<void> {
  await ensureSchema();
  await getClient().execute(
    `INSERT INTO uploaded_images (name, mime, data, size) VALUES (?,?,?,?)
     ON CONFLICT (name) DO UPDATE SET mime = excluded.mime, data = excluded.data, size = excluded.size`,
    [name, mime, dataB64, size],
  );
}

export async function dbGetUploadedImage(name: string): Promise<{ mime: string; data: string } | null> {
  await ensureSchema();
  const rs = await getClient().execute('SELECT mime, data FROM uploaded_images WHERE name = ?', [name]);
  if (!rs.rows.length) return null;
  return { mime: String(rs.rows[0].mime), data: String(rs.rows[0].data) };
}

/**
 * Editable site content (Dec 2026): text overrides edited from the admin
 * panel's Content tab. Only fields the owner changed are stored; every
 * other field falls back to its default in lib/content.ts. Saving a
 * field empty (or back to its default) deletes the override row.
 */
export async function dbGetSiteContent(): Promise<Record<string, string>> {
  await ensureSchema();
  const rs = await getClient().execute('SELECT key, value FROM site_content');
  const out: Record<string, string> = {};
  for (const r of rs.rows) out[String(r.key)] = String(r.value);
  return out;
}

export async function dbSaveSiteContent(entries: Record<string, string>): Promise<void> {
  await ensureSchema();
  const db = getClient();
  for (const [key, value] of Object.entries(entries)) {
    if (value.trim() === '') {
      await db.execute('DELETE FROM site_content WHERE key = ?', [key]);
    } else {
      await db.execute(
        'INSERT INTO site_content (key, value) VALUES (?,?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
        [key, value],
      );
    }
  }
}
