/**
 * Chat tools for Ibrahim's Assistant.
 *
 * Every tool executes server-side against REAL store data only: the live
 * catalog (via getStoreAsync), real order records (via getOrderAsync, only
 * for an order ID the customer provides), and the distilled contents of the
 * site's real pages (SITE_KNOWLEDGE). The tools never touch the admin area,
 * never read or change products, prices, settings or customers, and never
 * see any password or secret. add_to_bag only VALIDATES — the actual add
 * happens in the customer's browser, through the widget executing the
 * returned action with the site's own addToCart.
 *
 * Kept in its own module (relative imports only) so the tools can be tested
 * directly without the HTTP layer.
 */
import { getOrderAsync } from './store';
import { formatPKR, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, productUrl } from './types';
import type { Product } from './types';

export const STORE_FACTS = {
  phone: '0321-0066789',
  email: 'info@ibrahimsfc.com',
  address: 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan',
  hours: '10:00 AM to 8:00 PM, Monday to Saturday (closed Sundays)',
  facebook: 'https://www.facebook.com/ibrahimsfc.official/',
};

/* ---------------- distilled site knowledge (from the real pages) ---------------- */

export const SITE_KNOWLEDGE = {
  shipping: `SHIPPING & DELIVERY (/shipping): Delivery is PKR 250 anywhere in Pakistan, FREE on orders over PKR 5,000. Cash on Delivery only — pay in cash when the order arrives, no advance payment, no card needed. Delivered nationwide by courier (Faisalabad, Lahore, Islamabad, Karachi and beyond). After ordering, the store may call to confirm the order. Give a complete address (house number, street, area, city) and a phone number the courier can reach — an incomplete address is the most common reason a delivery is delayed. Track with the order ID at /track.`,
  returns: `RETURNS & EXCHANGES (/returns): 7 days from receiving the order to exchange a wrong-size or faulty item, IN STORE only — bring the item to ${STORE_FACTS.address} (open 10am–8pm, Mon–Sat, closed Sundays) together with the order ID. Items must be unworn and unwashed, in the same condition they arrived in; worn, washed or altered items cannot be exchanged. Faulty items (stitching fault, stain, delivery damage) are exchanged for the same item or, if out of stock, another item of the same value or store credit. NO cash refunds — COD orders are exchanged, never refunded in cash.`,
  sizes: `SIZE GUIDE (/size-guide): Men's trousers 28, 30, 32, 34, 36 (waist, inches). Suits, kurtas & shalwar kameez S, M, L, XL (some styles S–L only). Abayas S, M, L, XL. Sweaters, jackets & tops S, M, L, XL (some winter styles start at M). Kids wear 2–3Y, 4–5Y, 6–7Y, 8–9Y by age (some styles only to 6–7Y). Shawls & dupattas One Size. How to measure: waist around the natural waistline over normal clothes, tape level, not pulled tight; chest around the fullest part, arms relaxed; if between sizes choose the larger size; kids between two age ranges choose the larger. The size list on each product page is the final word.`,
  faq: `FAQ (/faq): (1) Delivery is PKR 250 anywhere in Pakistan, free over PKR 5,000. (2) Cash on Delivery is the only payment method — no cards, bank transfers or mobile wallets online. (3) Track an order with the order ID on /track; if the order ID is lost, call ${STORE_FACTS.phone} and the store will look it up. (4) Wrong size or faulty item can be exchanged in store within 7 days — unworn, unwashed, with the order ID; no cash refunds on COD orders. (5) Sizes: trousers 28–36, suits/kurtas/abayas S–XL, kids by age 2–3Y to 8–9Y, shawls/dupattas one size. (6) Where is the store: ${STORE_FACTS.address}, open 10am–8pm Mon–Sat, closed Sundays, phone ${STORE_FACTS.phone}, email ${STORE_FACTS.email}, Facebook ${STORE_FACTS.facebook}.`,
  privacy: `PRIVACY POLICY (/privacy): the store collects only name, phone number and delivery address when a COD order is placed, to pack, hand to the courier and confirm delivery. The bag and wishlist are saved in the customer's own browser (local storage) — they are never sent to the store or stored on its servers. Details are used only to fulfil the order and are shared with nobody except the courier delivering it. Questions about personal data: ${STORE_FACTS.email} or ${STORE_FACTS.phone}.`,
  terms: `TERMS OF SERVICE (/terms): all prices in PKR; Cash on Delivery only. Delivery PKR 250, free over PKR 5,000. An order ID is issued at checkout — keep it, it is how the order is tracked; the store may call to confirm the order and address, and if it cannot reach the customer the order may be delayed or cancelled. Stock shown is what the store has on hand; if an item sells out before packing, the store calls to offer a replacement size/colour or cancel that item. Exchange within 7 days in store, unworn/unwashed, no cash refunds. The store may cancel an order if the item is out of stock, the address is incomplete or undeliverable, or the order cannot be confirmed — the customer owes nothing, no payment is taken before delivery.`,
  contact: `CONTACT (/contact): store at ${STORE_FACTS.address}; hours ${STORE_FACTS.hours}; phone ${STORE_FACTS.phone}; email ${STORE_FACTS.email}; Facebook ${STORE_FACTS.facebook}. The contact form is front-end only — it tells the customer to call the store.`,
};

/* ---------------- shared helpers ---------------- */

export interface CartLineIn {
  productId: string;
  name: string;
  price: number;
  size: string;
  colour: string;
  qty: number;
}

export interface ChatAction {
  type: 'add_to_bag';
  productId: string;
  size: string;
  qty: number;
  product: Product;
}

export function compactProduct(p: Product) {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    compareAt: p.compareAt ?? null,
    category: p.category,
    sizes: p.sizes,
    colours: p.colours,
    stock: p.stock,
    link: productUrl(p),
  };
}

export interface ChatProductCard {
  id: string;
  name: string;
  price: number;
  compareAt: number | null;
  category: string;
  image: string;
  link: string;
}

/** The compact card the chat widget renders under a reply: photo, name, price, link. */
export function chatCardFor(p: Product): ChatProductCard {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    compareAt: p.compareAt ?? null,
    category: p.category,
    image: p.image,
    link: productUrl(p),
  };
}

/* ---------------- similar-product matching (vague descriptions) ---------------- */

/**
 * Synonyms so a vague description still finds the right styles: a customer
 * who types "something warm for my kid" or "a coat" means winter puffer
 * jackets, even though none of those exact words is in a product name.
 * Only words the store actually sells are mapped — never invent a category.
 */
const SYNONYMS: Record<string, string[]> = {
  warm: ['winter', 'puffer', 'hoodie', 'sweater', 'jacket'],
  warmest: ['winter', 'puffer', 'hoodie'],
  coat: ['jacket', 'puffer'],
  jacket: ['puffer', 'hoodie', 'coat'],
  winter: ['puffer', 'hoodie', 'warm'],
  cold: ['winter', 'puffer', 'hoodie'],
  baby: ['kids'],
  toddler: ['kids'],
  little: ['kids'],
  boy: ['kids'],
  girl: ['kids'],
  child: ['kids'],
  kid: ['kids'],
  son: ['kids'],
  daughter: ['kids'],
  nephew: ['kids'],
  niece: ['kids'],
  gift: ['kids'],
  shawl: ['dupatta'],
  dupatta: ['shawl'],
  suit: ['kurta', 'shalwar'],
  kurta: ['suit', 'shalwar'],
  trouser: ['trousers', 'pants'],
  trousers: ['pants'],
  pants: ['trousers'],
  cheap: ['sale'],
  affordable: ['sale'],
  offer: ['sale'],
  sale: ['sale'],
};

function scoreProduct(p: Product, words: Set<string>): number {
  const hay = `${p.name} ${p.category} ${p.description}`.toLowerCase();
  const hayWords = new Set(hay.split(/[^a-z0-9]+/).filter(Boolean));
  let score = 0;
  for (const w of words) {
    if (hayWords.has(w)) score += 2;
    else if (hay.includes(w)) score += 1;
    else if ([...hayWords].some((hw) => hw.length > 3 && (hw.startsWith(w) || w.startsWith(hw)))) score += 0.5;
  }
  return score;
}

/**
 * Closest matches for a vague description ("something warm for my 5 year
 * old", "blah blah jacket"). Always returns the best the store has — even a
 * weak match beats telling the customer "we don't have it" with nothing to
 * show. Age hints ("5 year old", "age 5") point at Kids. In-stock styles
 * rank first; never returns an out-of-stock style while an in-stock
 * alternative with the same score exists.
 */
export function findSimilarProducts(products: Product[], query: string, limit = 4): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const expanded = new Set<string>(words);
  for (const w of words) for (const s of SYNONYMS[w] ?? []) expanded.add(s);
  if (/\b([2-9])\s*(year|yr|y)\b/.test(q) || /\bage\s*[2-9]\b/.test(q)) expanded.add('kids');
  const scored = products
    .map((p) => ({ p, score: scoreProduct(p, expanded) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || (b.p.stock > 0 ? 1 : 0) - (a.p.stock > 0 ? 1 : 0) || a.p.price - b.p.price);
  return scored.slice(0, limit).map((s) => s.p);
}

export function findProduct(products: Product[], query: string): Product | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const byId = products.find((p) => p.id.toLowerCase() === q);
  if (byId) return byId;
  const byName = products.find((p) => p.name.toLowerCase().includes(q));
  if (byName) return byName;
  const qWords = new Set(q.split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
  let best: Product | undefined;
  let bestScore = 0;
  for (const p of products) {
    const score = p.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => qWords.has(w)).length;
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return bestScore > 0 ? best : undefined;
}

export function sanitizeCart(input: unknown): CartLineIn[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 20).flatMap((l) => {
    if (!l || typeof l !== 'object') return [];
    const line = l as Record<string, unknown>;
    const productId = String(line.productId || '').slice(0, 20);
    if (!productId) return [];
    const qty = Math.max(1, Math.min(10, Number(line.qty) || 1));
    return [{
      productId,
      name: String(line.name || '').slice(0, 120),
      price: Math.max(0, Number(line.price) || 0),
      size: String(line.size || '').slice(0, 20),
      colour: String(line.colour || '').slice(0, 40),
      qty,
    }];
  });
}

export function sanitizeWishlist(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input.filter((x) => typeof x === 'string').map((x) => String(x).slice(0, 20)).slice(0, 20);
}

export function collectionsDigest(products: Product[]): string {
  const counts = (['Women', 'Men', 'Kids', 'Abaya', 'Shoes'] as const).map(
    (c) => `${c} ${products.filter((p) => p.category === c).length}`,
  );
  const onSale = products
    .filter((p) => p.compareAt && p.compareAt > p.price)
    .sort((a, b) => (b.compareAt! - b.price) - (a.compareAt! - a.price));
  const biggest = onSale[0];
  const newArrivals = products.filter((p) => p.badge === 'New' || Number(p.id.slice(1)) >= 15);
  return [
    `COLLECTIONS: ${counts.join(' · ')} — ${products.length} styles in total. Browse: /shop (all), /category/women, /category/men, /category/kids, /category/abaya, /category/shoes.`,
    `WINTER SALE (/sale): ${onSale.length} styles discounted, up to 33% off.` +
      (biggest ? ` Biggest saving: ${formatPKR(biggest.compareAt! - biggest.price)} off the ${biggest.name} (${formatPKR(biggest.price)}, was ${formatPKR(biggest.compareAt!)}).` : ''),
    `NEW ARRIVALS (/new-arrivals): ${newArrivals.length} latest styles.`,
  ].join('\n');
}

export function cartDigest(cart: CartLineIn[]): string {
  if (!cart.length) return `CUSTOMER'S BAG: empty. The customer has not added anything yet.`;
  const subtotal = cart.reduce((n, l) => n + l.price * l.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const lines = cart.map((l) => `- ${l.name} — size ${l.size}${l.colour ? `, ${l.colour}` : ''} × ${l.qty} = ${formatPKR(l.price * l.qty)}`).join('\n');
  return [
    `CUSTOMER'S BAG (what is already in their bag — never suggest adding a duplicate blindly):`,
    lines,
    `Bag subtotal ${formatPKR(subtotal)}, delivery ${delivery === 0 ? 'FREE' : formatPKR(delivery)}, total ${formatPKR(subtotal + delivery)}. Checkout is at /checkout.`,
  ].join('\n');
}

/* ---------------- tool definitions (OpenAI-style function calling) ---------------- */

export const TOOL_DEFS = [
  {
    type: 'function',
    function: {
      name: 'search_products',
      description: 'Search the store catalog by words (product name, category or description). Use it for ANY product question — including a vague description ("something warm for my kid", "a jacket with a bear on it") — it returns the closest matching styles. Always call it before saying the store does not have something.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Search words, e.g. "kids winter set" or "abaya"' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_product',
      description: 'Get the full details (price, sizes, colours, stock, link) of one product by its id (e.g. p01) or name.',
      parameters: {
        type: 'object',
        properties: { idOrName: { type: 'string', description: 'Product id or name, e.g. "p01" or "cargo trousers"' } },
        required: ['idOrName'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'track_order',
      description: 'Look up one order by the order ID the customer provides (looks like IFC-XXXXXX). Only use an ID the customer gave you.',
      parameters: {
        type: 'object',
        properties: { orderId: { type: 'string', description: 'Order ID, e.g. IFC-ABC123' } },
        required: ['orderId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_store_info',
      description: 'Get the store\'s real information on one topic: shipping, returns, sizes, faq, privacy, terms, or contact.',
      parameters: {
        type: 'object',
        properties: { topic: { type: 'string', enum: ['shipping', 'returns', 'sizes', 'faq', 'privacy', 'terms', 'contact'], description: 'Which topic to look up' } },
        required: ['topic'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_category',
      description: 'List the products in one category: women, men, kids, abaya, or shoes.',
      parameters: {
        type: 'object',
        properties: { slug: { type: 'string', enum: ['women', 'men', 'kids', 'abaya', 'shoes'], description: 'Category slug' } },
        required: ['slug'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_to_bag',
      description: 'Add a product to the customer\'s bag. The site validates the product, size and stock and adds it in the customer\'s browser. Only call this when the customer asked to add something. Do not call it for something already in their bag unless they asked for another one.',
      parameters: {
        type: 'object',
        properties: {
          productId: { type: 'string', description: 'Product id, e.g. "p01"' },
          size: { type: 'string', description: 'Size, e.g. "32" or "M". If the customer did not say a size, use the first size of the product.' },
          qty: { type: 'number', description: 'Quantity, default 1, maximum 5' },
        },
        required: ['productId'],
      },
    },
  },
];

/* ---------------- tool executor ---------------- */

export interface ToolExecution {
  result: string;
  action?: ChatAction;
}

export async function executeTool(
  name: string,
  args: Record<string, unknown>,
  products: Product[],
  cart: CartLineIn[],
): Promise<ToolExecution> {
  const text = (v: unknown) => String(v ?? '').trim();
  switch (name) {
    case 'search_products': {
      // Synonym-aware: a vague description ("something warm", "a coat")
      // still finds the closest styles instead of returning nothing.
      const results = findSimilarProducts(products, text(args.query), 5);
      return { result: JSON.stringify({ ok: results.length > 0, count: results.length, results: results.map(compactProduct) }) };
    }
    case 'get_product': {
      const p = findProduct(products, text(args.idOrName));
      if (!p) return { result: JSON.stringify({ ok: false, error: `No product matches "${text(args.idOrName)}".` }) };
      return { result: JSON.stringify({ ok: true, product: compactProduct(p) }) };
    }
    case 'track_order': {
      const id = text(args.orderId).toUpperCase();
      if (!/^IFC-[A-Z0-9]{4,}$/.test(id)) {
        return { result: JSON.stringify({ ok: false, error: `"${text(args.orderId)}" is not an order ID. Order IDs look like IFC-XXXXXX.` }) };
      }
      const order = await getOrderAsync(id);
      if (!order) {
        return { result: JSON.stringify({ ok: false, error: `Order ${id} was not found. It may be mistyped, or placed before the new system.` }) };
      }
      return {
        result: JSON.stringify({
          ok: true,
          id: order.id,
          status: order.status,
          items: order.items.map((i) => `${i.name} × ${i.qty}`),
          total: order.total,
          customer: order.customer,
          city: order.city,
        }),
      };
    }
    case 'get_store_info': {
      const topic = text(args.topic).toLowerCase();
      const known = ['shipping', 'returns', 'sizes', 'faq', 'privacy', 'terms', 'contact'] as const;
      if ((known as readonly string[]).includes(topic)) {
        return { result: JSON.stringify({ ok: true, topic, info: SITE_KNOWLEDGE[topic as keyof typeof SITE_KNOWLEDGE] }) };
      }
      return { result: JSON.stringify({ ok: false, error: `Unknown topic "${topic}". Available topics: shipping, returns, sizes, faq, privacy, terms, contact.` }) };
    }
    case 'list_category': {
      const slug = text(args.slug).toLowerCase();
      const map: Record<string, string> = { women: 'Women', men: 'Men', kids: 'Kids', abaya: 'Abaya', shoes: 'Shoes' };
      const cat = map[slug];
      if (!cat) return { result: JSON.stringify({ ok: false, error: `Unknown category "${slug}". Use women, men, kids, abaya or shoes.` }) };
      const list = products.filter((p) => p.category === cat);
      return {
        result: JSON.stringify({
          ok: true,
          category: cat,
          count: list.length,
          link: `/category/${slug}`,
          results: list.slice(0, 6).map(compactProduct),
        }),
      };
    }
    case 'add_to_bag': {
      const p = findProduct(products, text(args.productId));
      if (!p) return { result: JSON.stringify({ ok: false, error: `No product matches "${text(args.productId)}".` }) };
      if (p.stock <= 0) return { result: JSON.stringify({ ok: false, error: `${p.name} is out of stock right now.` }) };
      const sizeArg = text(args.size);
      const size = sizeArg ? sizeArg : p.sizes[0] || 'One Size';
      if (sizeArg && !p.sizes.includes(size)) {
        return { result: JSON.stringify({ ok: false, error: `${p.name} does not come in size "${size}". Available sizes: ${p.sizes.join(', ')}.` }) };
      }
      const qty = Math.max(1, Math.min(5, Math.floor(Number(args.qty) || 1)));
      const alreadyInBag = cart.some((l) => l.productId === p.id && l.size === size);
      return {
        result: JSON.stringify({
          ok: true,
          added: { productId: p.id, name: p.name, size, qty, price: p.price },
          alreadyInBag,
          note: alreadyInBag ? 'This size is already in the customer\'s bag — tell them before adding another one.' : undefined,
        }),
        action: { type: 'add_to_bag', productId: p.id, size, qty, product: p },
      };
    }
    default:
      return { result: JSON.stringify({ ok: false, error: `Unknown tool "${name}".` }) };
  }
}
