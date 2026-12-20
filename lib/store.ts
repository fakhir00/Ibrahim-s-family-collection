import fs from 'fs';
import { cache as reactCache } from 'react';
import {
  dbDeleteProduct,
  dbGetAdminPasswordHash,
  dbGetOrder,
  dbGetOrders,
  dbGetProducts,
  dbGetSettings,
  dbGetSiteContent,
  dbPlaceOrder,
  dbSaveSettings,
  dbSaveSiteContent,
  dbSetAdminPasswordHash,
  dbUpdateOrderStatus,
  dbUpsertProduct,
  isDbConfigured,
} from './db';
import { contentValue, fillTemplate } from './content';
import { pageMetadata } from './seo';
import type { Metadata } from 'next';
import { DEFAULT_SETTINGS, STARTER_PRODUCTS } from './products';
import type { Order, Product, Settings } from './types';

const STORE_PATH = '/tmp/ifc-store.json';

export interface StoreData {
  products: Product[];
  orders: Order[];
  settings: Settings;
}

let cache: StoreData | null = null;

function seed(): StoreData {
  return {
    products: STARTER_PRODUCTS.map((p) => ({ ...p })),
    orders: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function loadFromDisk(): StoreData | null {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as StoreData;
      if (Array.isArray(parsed.products) && Array.isArray(parsed.orders) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // Disk persistence is best-effort only.
  }
  return null;
}

function persist() {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(cache), 'utf8');
  } catch {
    // /tmp may not be writable in some environments — memory store still works.
  }
}

/**
 * Sync file/memory store — kept for any server code that still calls it.
 * NOTE: when TURSO_DATABASE_URL is set, the async functions below are the
 * source of truth and the sync store is only a fallback; do not mix the two
 * paths for writes in the same process.
 */
export function getStore(): StoreData {
  if (!cache) {
    cache = loadFromDisk() ?? seed();
  }
  return cache;
}

export function saveStore() {
  persist();
}

export function resetStore() {
  cache = seed();
  persist();
}

/** True when the store is backed by Turso (TURSO_DATABASE_URL is set). */
export function isDatabaseBacked(): boolean {
  return isDbConfigured();
}

/** Async read of the whole store: Turso when configured, else file/memory. */
export async function getStoreAsync(): Promise<StoreData> {
  if (!isDbConfigured()) return getStore();
  const [products, orders, settings] = await Promise.all([
    dbGetProducts(),
    dbGetOrders(),
    dbGetSettings(),
  ]);
  return { products, orders, settings };
}

export async function getProductsAsync(): Promise<Product[]> {
  if (!isDbConfigured()) return getStore().products;
  return dbGetProducts();
}

export async function saveProductAsync(product: Product): Promise<void> {
  if (!isDbConfigured()) {
    const store = getStore();
    const idx = store.products.findIndex((p) => p.id === product.id);
    if (idx === -1) store.products.push(product);
    else store.products[idx] = product;
    saveStore();
    return;
  }
  await dbUpsertProduct(product);
}

export async function deleteProductAsync(id: string): Promise<boolean> {
  if (!isDbConfigured()) {
    const store = getStore();
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    store.products.splice(idx, 1);
    saveStore();
    return true;
  }
  return dbDeleteProduct(id);
}

export async function getOrdersAsync(): Promise<Order[]> {
  if (!isDbConfigured()) return getStore().orders;
  return dbGetOrders();
}

export async function getOrderAsync(id: string): Promise<Order | null> {
  if (!isDbConfigured()) {
    return getStore().orders.find((o) => o.id === id) ?? null;
  }
  return dbGetOrder(id);
}

/**
 * Place an order (stock is decremented). In DB mode this runs as a single
 * transaction that re-checks stock; in file mode it mirrors the old behaviour.
 */
export async function placeOrderAsync(order: Order): Promise<void> {
  if (!isDbConfigured()) {
    const store = getStore();
    for (const item of order.items) {
      const product = store.products.find((p) => p.id === item.productId);
      if (product) product.stock -= item.qty;
    }
    store.orders.unshift(order);
    saveStore();
    return;
  }
  await dbPlaceOrder(order);
}

export async function updateOrderStatusAsync(
  id: string,
  status: Order['status'],
): Promise<Order | null> {
  if (!isDbConfigured()) {
    const store = getStore();
    const order = store.orders.find((o) => o.id === id);
    if (!order) return null;
    order.status = status;
    saveStore();
    return order;
  }
  return dbUpdateOrderStatus(id, status);
}

export async function getSettingsAsync(): Promise<Settings> {
  if (!isDbConfigured()) return getStore().settings;
  return dbGetSettings();
}

export async function saveSettingsAsync(settings: Settings): Promise<void> {
  if (!isDbConfigured()) {
    getStore().settings = { ...settings };
    saveStore();
    return;
  }
  await dbSaveSettings(settings);
}

/** Admin-password hash override stored in the DB (see lib/auth.ts). */
export async function getAdminPasswordHashOverride(): Promise<string | null> {
  if (!isDbConfigured()) return null;
  return dbGetAdminPasswordHash();
}

export async function setAdminPasswordHashOverride(hash: string): Promise<void> {
  if (!isDbConfigured()) {
    throw new Error('No database connected — cannot store the new password hash.');
  }
  await dbSetAdminPasswordHash(hash);
}

/**
 * Editable site content overrides (admin Content tab). Cached per
 * request so the layout and the page share one DB read. Any failure
 * (no DB, Turso down) falls back to the defaults in lib/content.ts —
 * the storefront must never break because content could not load.
 */
export const getContentOverrides = reactCache(async (): Promise<Record<string, string>> => {
  if (!isDbConfigured()) return {};
  try {
    return await dbGetSiteContent();
  } catch {
    return {};
  }
});

/** Server-side content lookup: const c = await getContent(); c('home.heroHeading') */
export async function getContent(): Promise<(key: string) => string> {
  const overrides = await getContentOverrides();
  return (key: string) => contentValue(overrides, key);
}

export async function saveContentAsync(entries: Record<string, string>): Promise<void> {
  if (!isDbConfigured()) {
    throw new Error('No database connected — cannot save content.');
  }
  await dbSaveSiteContent(entries);
}

/**
 * Page metadata from the admin Content tab's "Meta Tags" box (owner
 * order 2026-12-20): title/description come from the saved overrides
 * (`<prefix>.metaTitle` / `<prefix>.metaDescription`), falling back to
 * the defaults in lib/content.ts. OG + Twitter tags follow the same
 * values via pageMetadata(). `vars` fills placeholders (category pages).
 * The noindex switch in lib/seo.ts is untouched.
 */
export async function getPageMetadata(
  prefix: string,
  opts: { path: string; noindex?: boolean; vars?: Record<string, string | number> },
): Promise<Metadata> {
  const c = await getContent();
  const vars = opts.vars ?? {};
  return pageMetadata({
    title: fillTemplate(c(`${prefix}.metaTitle`), vars),
    description: fillTemplate(c(`${prefix}.metaDescription`), vars),
    path: opts.path,
    noindex: opts.noindex,
  });
}
