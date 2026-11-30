import { Pool } from 'pg';
import { DEFAULT_SETTINGS, STARTER_PRODUCTS } from './products';
import type { Order, Product, Settings } from './types';

/**
 * Postgres layer for Ibrahim's Family Collection.
 *
 * Uses DATABASE_URL when set (Vercel Postgres / any Postgres, e.g. Neon).
 * When DATABASE_URL is not set, lib/store.ts falls back to the JSON file +
 * in-memory store — this module is simply never called in that case.
 *
 * Tables are auto-created on first use (CREATE TABLE IF NOT EXISTS) and
 * seeded from STARTER_PRODUCTS / DEFAULT_SETTINGS when empty, so a fresh
 * database behaves exactly like the previous file-backed store.
 */

let pool: Pool | null = null;

export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      // Hosted Postgres (Neon / Vercel) terminates TLS with certs Node does
      // not trust by default; this matches the standard Vercel/Neon setup.
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
    pool.on('error', () => {
      // Idle-client errors must not crash the server; the next query retries.
    });
  }
  return pool;
}

let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const db = getPool();
      await db.query(`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          price INTEGER NOT NULL,
          compare_at INTEGER,
          category TEXT NOT NULL,
          sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
          colours JSONB NOT NULL DEFAULT '[]'::jsonb,
          stock INTEGER NOT NULL DEFAULT 0,
          image TEXT NOT NULL DEFAULT '',
          badge TEXT,
          description TEXT NOT NULL DEFAULT ''
        );
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          customer TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          city TEXT NOT NULL,
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          subtotal INTEGER NOT NULL,
          delivery INTEGER NOT NULL,
          total INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'Pending',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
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
      `);
      // Seed products when the table is empty.
      const { rows } = await db.query('SELECT COUNT(*)::int AS n FROM products');
      if (rows[0].n === 0) {
        for (const p of STARTER_PRODUCTS) {
          await db.query(
            `INSERT INTO products (id, name, price, compare_at, category, sizes, colours, stock, image, badge, description)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
            [p.id, p.name, p.price, p.compareAt ?? null, p.category, JSON.stringify(p.sizes), JSON.stringify(p.colours), p.stock, p.image, p.badge ?? null, p.description],
          );
        }
      }
      // Seed settings row (id = 1) when missing.
      const s = await db.query('SELECT COUNT(*)::int AS n FROM settings WHERE id = 1');
      if (s.rows[0].n === 0) {
        const d = DEFAULT_SETTINGS;
        await db.query(
          `INSERT INTO settings (id, store_name, phone, email, address, hours, facebook, instagram, youtube, tiktok)
           VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9)`,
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

function rowToProduct(r: Record<string, unknown>): Product {
  return {
    id: String(r.id),
    name: String(r.name),
    price: Number(r.price),
    compareAt: r.compare_at == null ? undefined : Number(r.compare_at),
    category: String(r.category) as Product['category'],
    sizes: asStringArray(r.sizes),
    colours: asStringArray(r.colours),
    stock: Number(r.stock),
    image: String(r.image ?? ''),
    badge: r.badge == null ? undefined : String(r.badge),
    description: String(r.description ?? ''),
  };
}

function rowToOrder(r: Record<string, unknown>): Order {
  const items = Array.isArray(r.items) ? r.items : [];
  return {
    id: String(r.id),
    customer: String(r.customer),
    phone: String(r.phone),
    address: String(r.address),
    city: String(r.city),
    items: items as Order['items'],
    subtotal: Number(r.subtotal),
    delivery: Number(r.delivery),
    total: Number(r.total),
    status: String(r.status) as Order['status'],
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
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
  const { rows } = await getPool().query('SELECT * FROM products ORDER BY id');
  return rows.map(rowToProduct);
}

export async function dbUpsertProduct(p: Product): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `INSERT INTO products (id, name, price, compare_at, category, sizes, colours, stock, image, badge, description)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name, price = EXCLUDED.price, compare_at = EXCLUDED.compare_at,
       category = EXCLUDED.category, sizes = EXCLUDED.sizes, colours = EXCLUDED.colours,
       stock = EXCLUDED.stock, image = EXCLUDED.image, badge = EXCLUDED.badge,
       description = EXCLUDED.description`,
    [p.id, p.name, p.price, p.compareAt ?? null, p.category, JSON.stringify(p.sizes), JSON.stringify(p.colours), p.stock, p.image, p.badge ?? null, p.description],
  );
}

export async function dbDeleteProduct(id: string): Promise<boolean> {
  await ensureSchema();
  const { rowCount } = await getPool().query('DELETE FROM products WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0;
}

export async function dbGetOrders(): Promise<Order[]> {
  await ensureSchema();
  const { rows } = await getPool().query('SELECT * FROM orders ORDER BY created_at DESC');
  return rows.map(rowToOrder);
}

export async function dbGetOrder(id: string): Promise<Order | null> {
  await ensureSchema();
  const { rows } = await getPool().query('SELECT * FROM orders WHERE id = $1', [id]);
  return rows.length ? rowToOrder(rows[0]) : null;
}

/** Insert the order and decrement stock in one transaction (re-checks stock). */
export async function dbPlaceOrder(order: Order): Promise<void> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    for (const item of order.items) {
      const { rows } = await client.query(
        'SELECT stock FROM products WHERE id = $1 FOR UPDATE',
        [item.productId],
      );
      if (!rows.length) throw new Error(`Product not found: ${item.productId}`);
      if (Number(rows[0].stock) < item.qty) {
        throw new Error(`Not enough stock for ${item.name}`);
      }
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [
        item.qty,
        item.productId,
      ]);
    }
    await client.query(
      `INSERT INTO orders (id, customer, phone, address, city, items, subtotal, delivery, total, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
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
    );
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function dbUpdateOrderStatus(id: string, status: string): Promise<Order | null> {
  await ensureSchema();
  const { rows } = await getPool().query(
    'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
    [status, id],
  );
  return rows.length ? rowToOrder(rows[0]) : null;
}

export async function dbGetSettings(): Promise<Settings> {
  await ensureSchema();
  const { rows } = await getPool().query('SELECT * FROM settings WHERE id = 1');
  if (!rows.length) return { ...DEFAULT_SETTINGS };
  return rowToSettings(rows[0]);
}

export async function dbSaveSettings(s: Settings): Promise<void> {
  await ensureSchema();
  await getPool().query(
    `UPDATE settings SET store_name=$1, phone=$2, email=$3, address=$4, hours=$5,
       facebook=$6, instagram=$7, youtube=$8, tiktok=$9 WHERE id = 1`,
    [s.storeName, s.phone, s.email, s.address, s.hours, s.facebook, s.instagram, s.youtube, s.tiktok],
  );
}

/**
 * Admin-password override (used by change-password when a DB is connected).
 * The override takes precedence over the ADMIN_PASSWORD_HASH env var.
 */
export async function dbGetAdminPasswordHash(): Promise<string | null> {
  await ensureSchema();
  const { rows } = await getPool().query(
    'SELECT admin_password_hash FROM settings WHERE id = 1',
  );
  const v = rows[0]?.admin_password_hash;
  return typeof v === 'string' && v.length > 0 ? v : null;
}

export async function dbSetAdminPasswordHash(hash: string): Promise<void> {
  await ensureSchema();
  await getPool().query(
    'UPDATE settings SET admin_password_hash = $1 WHERE id = 1',
    [hash],
  );
}
