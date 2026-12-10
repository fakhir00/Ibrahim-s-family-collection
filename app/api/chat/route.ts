import { NextResponse } from 'next/server';
import { getStoreAsync, getOrderAsync } from '@/lib/store';
import { formatPKR, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, productUrl } from '@/lib/types';
import type { Product } from '@/lib/types';
import {
  STORE_FACTS,
  SITE_KNOWLEDGE,
  TOOL_DEFS,
  executeTool,
  collectionsDigest,
  cartDigest,
  findProduct,
  findSimilarProducts,
  chatCardFor,
  sanitizeCart,
  sanitizeWishlist,
  type CartLineIn,
  type ChatAction,
  type ChatProductCard,
} from '@/lib/chat-tools';

/**
 * Ibrahim's Assistant — full access to the storefront.
 *
 * Real-AI path (OpenRouter, gpt-4o-mini): the system prompt is built on every
 * request from the LIVE catalog plus compact digests of the site's real
 * content pages (shipping, returns, size guide, FAQ, privacy, terms), the
 * collections, and the customer's current bag + wishlist. The model can call
 * server-side tools (search/get product, track order, store info, list a
 * category, add to bag) — every tool executes against real data only, and
 * add-to-bag is validated server-side and returned as an action for the
 * widget to execute in the customer's own browser. The model NEVER places
 * orders, never sees the admin area, orders, settings or any secret.
 *
 * Rule-based engine: kept intact as the fallback (key missing, timeout, or
 * any API error). It also answers "what's in my bag?" and "add X to my bag"
 * from the cart the widget sends, so the new powers work without a key.
 *
 * No key is ever read from a file. The Vercel deployment gets the key from
 * the OPENROUTER_API_KEY env var (set in the Vercel dashboard by the user).
 */
export const dynamic = 'force-dynamic';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_TIMEOUT_MS = 8000;
/** Free fallback when the paid model fails on credits/rate limits (402/429/5xx). A bad key (401) is not retried — it falls back to the rule-based engine. */
const FALLBACK_MODEL = 'meta-llama/llama-3.1-8b-instruct:free';
const SITE_URL = 'https://ibrahims.store';
const MAX_TOOL_ROUNDS = 3;

/* ---------------- shared types ---------------- */

interface ChatResult {
  reply: string;
  actions?: ChatAction[];
  /** Product cards the widget renders under the reply (photo, name, price, link). */
  products?: ChatProductCard[];
}

function contactLine(): string {
  return `If you need more help, call us on ${STORE_FACTS.phone} (10am–8pm, Mon–Sat) or visit our Contact page.`;
}

function productLine(p: Product): string {
  const sale = p.compareAt && p.compareAt > p.price ? ` (was ${formatPKR(p.compareAt)})` : '';
  return `• ${p.name} — ${formatPKR(p.price)}${sale}, ${p.category}, sizes ${p.sizes.join(', ') || 'One Size'}, colours ${p.colours.join(', ') || '—'}, ${p.stock > 0 ? `${p.stock} in stock` : 'out of stock'}. See it here: ${productUrl(p)}`;
}

/**
 * Products a reply actually talks about, so the widget can show them as
 * cards (photo, name, price, link) instead of plain text. Matches product
 * links (/product/<slug>) and product names in the reply, longest names
 * first so "Kids Panda Puffer Jacket" wins over a shorter substring.
 * Caps at 4 cards, in-stock first.
 */
function extractMentionedProducts(reply: string, products: Product[]): Product[] {
  const found = new Map<string, Product>();
  const lower = reply.toLowerCase();
  for (const p of products) {
    if (lower.includes(productUrl(p).toLowerCase())) found.set(p.id, p);
  }
  const byName = [...products].sort((a, b) => b.name.length - a.name.length);
  for (const p of byName) {
    if (found.size >= 4) break;
    if (lower.includes(p.name.toLowerCase())) found.set(p.id, p);
  }
  return [...found.values()]
    .sort((a, b) => (b.stock > 0 ? 1 : 0) - (a.stock > 0 ? 1 : 0))
    .slice(0, 4);
}

/** True when the customer's message is about finding/buying a product (not delivery, payment, exchange, hours, tracking or the bag). Only then do we attach "closest match" cards to a reply that named no product. */
function isProductQuestion(q: string): boolean {
  return !/(deliver|shipping|ship|courier|pay|payment|cod|cash|jazzcash|easypaisa|card|bank|exchange|return|refund|open|hours|timing|address|location|visit|phone|call|contact|email|track|order|bag|cart|basket|checkout)/.test(q);
}

/** Attach product cards to a finished reply: products it mentions, else the closest matches when the question is a product question. */
function withProductCards(result: ChatResult, raw: string, q: string, products: Product[], toolProductIds: string[] = []): ChatResult {
  const mentioned = extractMentionedProducts(result.reply, products);
  const toolProducts = toolProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
  const combined = new Map<string, Product>();
  for (const p of [...toolProducts, ...mentioned]) combined.set(p.id, p);
  let cards = [...combined.values()].slice(0, 4);
  if (!cards.length && isProductQuestion(q)) {
    cards = findSimilarProducts(products, raw, 4);
  }
  if (!cards.length) return result;
  return { ...result, products: cards.map(chatCardFor) };
}


/* ---------------- system prompt: full site knowledge ---------------- */

function buildSystemPrompt(products: Product[], cart: CartLineIn[], wishlist: string[]): string {
  const wishlistNames = wishlist
    .map((id) => products.find((p) => p.id === id)?.name)
    .filter((n): n is string => Boolean(n));
  const catalog = products
    .map((p) => {
      const sale = p.compareAt && p.compareAt > p.price ? ` (was ${formatPKR(p.compareAt)})` : '';
      return `- ${p.name} — ${formatPKR(p.price)}${sale}, ${p.category}, sizes: ${p.sizes.join(', ') || 'One Size'}, colours: ${p.colours.join(', ') || '—'}, ${p.stock > 0 ? `${p.stock} in stock` : 'out of stock'}, ${productUrl(p)}`;
    })
    .join('\n');
  return [
    `You are "Ibrahim's Assistant", the shopping assistant for Ibrahim's Family Collection, a family clothing store in Faisalabad, Pakistan. You know the whole store — its products, prices, delivery, exchange, sizing, policies and pages — and you can add items to the customer's bag when they ask. Answer using ONLY the store data below.`,
    ``,
    `STORE FACTS`,
    `- Serving families since 2015.`,
    `- Store: ${STORE_FACTS.address}.`,
    `- Hours: ${STORE_FACTS.hours}.`,
    `- Phone: ${STORE_FACTS.phone}. Email: ${STORE_FACTS.email}.`,
    `- Facebook: ${STORE_FACTS.facebook}`,
    `- Payment: Cash on Delivery only. No JazzCash, Easypaisa, cards or bank transfers online.`,
    `- Delivery: ${formatPKR(DELIVERY_FEE)} per order across Pakistan, FREE on orders over ${formatPKR(FREE_DELIVERY_THRESHOLD)}.`,
    ``,
    `SITE KNOWLEDGE — these are the real contents of the store's pages. Answer questions about a topic from its section and link to that page:`,
    SITE_KNOWLEDGE.shipping,
    SITE_KNOWLEDGE.returns,
    SITE_KNOWLEDGE.sizes,
    SITE_KNOWLEDGE.faq,
    SITE_KNOWLEDGE.privacy,
    SITE_KNOWLEDGE.terms,
    SITE_KNOWLEDGE.contact,
    ``,
    collectionsDigest(products),
    ``,
    `PRODUCT CATALOG — all ${products.length} styles. These are the ONLY products the store sells:`,
    catalog,
    ``,
    cartDigest(cart),
    wishlistNames.length
      ? `CUSTOMER'S WISHLIST: ${wishlistNames.join(', ')} (see it at /wishlist).`
      : `CUSTOMER'S WISHLIST: empty.`,
    ``,
    `WHAT YOU CAN DO`,
    `- Answer questions about any product, price, size, colour, stock level, delivery, exchange, sizing, policy or page — from the data above.`,
    `- When the customer names a product, show it: name it exactly as listed, with its price and its link.`,
    `- When the customer describes something vaguely ("something warm for my kid", "a jacket with a bear on it", "blah blah") or asks for something the store does not carry by that exact name, ALWAYS use search_products first and show the closest matches from the catalogue — name 2–4 of them with prices and links. Never answer "we don't have that" without listing the closest alternatives. If nothing is even close, say so and point them to the nearest category page.`,
    `- Use the tools to look things up instead of guessing. When the customer asks you to add something to their bag, call add_to_bag with the product and size; the site will add it and show the customer. If the item (same product and size) is already in their bag, say so and ask if they want another one — do not add it again unasked.`,
    `- You may suggest checkout at /checkout and link to it.`,
    ``,
    `HARD BOUNDARIES — never cross these`,
    `- You cannot place orders. Never ask for the customer's name, phone, address or city in this chat, and never try to create an order. Checkout happens only when the customer goes to /checkout themselves.`,
    `- You have no access to the admin area, to orders (except looking up one order ID the customer gives you), to customers, to product editing, to prices or settings, or to any password or secret. Never claim to have changed, cancelled or checked anything in the admin area.`,
    `- Never invent a product, price, size, colour, stock level, discount, delivery promise or policy. If the answer is not in the data above, say you don't know and tell the customer to call ${STORE_FACTS.phone} or visit /contact.`,
    `- Keep replies short: 2–4 sentences, plain friendly English. Where it helps, include one relevant page link.`,
    `- Do not mention that you are an AI, a language model, or that you were given a product list. Just answer naturally as the store's assistant.`,
    `- Prices are in Pakistani Rupees (PKR).`,
  ].join('\n');
}

/* ---------------- real-AI path with tool calling ---------------- */

type ChatMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: { id: string; type: 'function'; function: { name: string; arguments: string } }[] }
  | { role: 'tool'; tool_call_id: string; content: string };

async function askOpenRouter(
  message: string,
  products: Product[],
  cart: CartLineIn[],
  wishlist: string[],
): Promise<{ result: ChatResult | null; toolProductIds: string[] }> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return { result: null, toolProductIds: [] };
  let model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);
  try {
    const messages: ChatMessage[] = [
      { role: 'system', content: buildSystemPrompt(products, cart, wishlist) },
      { role: 'user', content: message },
    ];
    const actions: ChatAction[] = [];
    const toolProductIds: string[] = [];
    let lastToolSummary: string | null = null;

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const res = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': SITE_URL,
          'X-Title': "Ibrahim's Family Collection Assistant",
        },
        body: JSON.stringify({
          model,
          max_tokens: 400,
          temperature: 0.3,
          tools: TOOL_DEFS,
          tool_choice: 'auto',
          messages,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        // Paid model failed on credits/rate limits/server error: one retry
        // on the free model. A bad key (401) is not retried.
        if (model !== FALLBACK_MODEL && [402, 429, 500, 502, 503].includes(res.status)) {
          model = FALLBACK_MODEL;
          continue;
        }
        return { result: null, toolProductIds };
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string | null; tool_calls?: { id: string; type: string; function: { name: string; arguments: string } }[] } }[];
      };
      const msg = data.choices?.[0]?.message;
      if (!msg) return { result: null, toolProductIds };
      const toolCalls = (msg.tool_calls?.filter((t) => t.type === 'function') ?? []).map((t) => ({
        id: t.id,
        type: 'function' as const,
        function: { name: t.function.name, arguments: t.function.arguments },
      }));
      const text = (msg.content || '').trim();

      if (!toolCalls.length) {
        if (text) return { result: { reply: text.slice(0, 1500), actions: actions.length ? actions : undefined }, toolProductIds };
        return { result: null, toolProductIds };
      }

      // Execute the tools, then let the model answer with the real results.
      messages.push({ role: 'assistant', content: msg.content ?? null, tool_calls: toolCalls });
      const summaries: string[] = [];
      for (const call of toolCalls) {
        let parsed: Record<string, unknown> = {};
        try { parsed = JSON.parse(call.function.arguments || '{}') as Record<string, unknown>; } catch { /* keep {} */ }
        const exec = await executeTool(call.function.name, parsed, products, cart);
        if (exec.action) actions.push(exec.action);
        try {
          const toolOut = JSON.parse(exec.result) as { results?: { id?: string }[]; product?: { id?: string } };
          for (const r of toolOut.results ?? []) if (r.id) toolProductIds.push(r.id);
          if (toolOut.product?.id) toolProductIds.push(toolOut.product.id);
        } catch { /* tool result is not JSON, ignore */ }
        summaries.push(`${call.function.name}: ${exec.result}`);
        messages.push({ role: 'tool', tool_call_id: call.id, content: exec.result });
      }
      lastToolSummary = summaries.join('\n');
      if (text) return { result: { reply: text.slice(0, 1500), actions: actions.length ? actions : undefined }, toolProductIds };
    }

    // Ran out of tool rounds without a final text reply — answer from the
    // tool results deterministically instead of calling the model again.
    if (lastToolSummary) {
      try {
        const parsed = JSON.parse(lastToolSummary.split('\n')[0]?.split(': ').slice(1).join(': ') || 'null') as
          | { ok?: boolean; results?: { name: string; price: number; link: string }[]; count?: number }
          | null;
        if (parsed?.ok && parsed.results?.length) {
          const lines = parsed.results.map((r) => `• ${r.name} — ${formatPKR(r.price)}. See it here: ${r.link}`).join('\n');
          return { result: { reply: `Here is what I found:\n${lines}\nSee the full shop at /shop.`, actions: actions.length ? actions : undefined }, toolProductIds };
        }
      } catch { /* fall through */ }
    }
    return { result: null, toolProductIds };
  } catch {
    return { result: null, toolProductIds: [] };
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- rule-based fallback ---------------- */

function ruleBasedReply(raw: string, q: string, products: Product[], cart: CartLineIn[]): ChatResult {
  const reply = (text: string, actions?: ChatAction[]): ChatResult => ({ reply: text, actions });

  // --- Delivery / shipping ---
  if (/(deliver|delivery|shipping|ship|courier|charges|charge|fee)/.test(q)) {
    return reply(`Delivery across Pakistan is ${formatPKR(DELIVERY_FEE)} per order, and FREE on orders over ${formatPKR(FREE_DELIVERY_THRESHOLD)}. We deliver nationwide and you pay cash when your order arrives (Cash on Delivery). See Shipping & Delivery (/shipping) for details.`);
  }
  // --- Payment / COD ---
  if (/(pay|payment|cod|cash|jazzcash|easypaisa|card|bank)/.test(q)) {
    return reply(`We accept Cash on Delivery only — you pay in cash when your order arrives. We do not take JazzCash, Easypaisa, cards or bank transfers online. Delivery is ${formatPKR(DELIVERY_FEE)}, free over ${formatPKR(FREE_DELIVERY_THRESHOLD)}.`);
  }
  // --- Exchange / returns ---
  if (/(exchange|return|refund|wrong size|faulty|damaged)/.test(q)) {
    return reply(`Wrong size or a faulty item? You can exchange it in our Faisalabad store within 7 days of delivery — bring the item (unworn, unwashed) and your order ID to ${STORE_FACTS.address}. COD orders are exchanged, not refunded in cash. Full details: Returns & Exchanges (/returns).`);
  }
  // --- Hours / address / contact ---
  if (/(open|hours|timing|time|when.*open|address|location|where.*store|visit|phone|call|contact|email)/.test(q)) {
    return reply(`Our store is at ${STORE_FACTS.address}. Hours: ${STORE_FACTS.hours}. Phone: ${STORE_FACTS.phone}. Email: ${STORE_FACTS.email}. You can also send us a message on the Contact page (/contact).`);
  }
  // --- Add to bag (checked before sizes, so "size 32" in an add request works) ---
  if (/(add|put)\b.*\b(to|in)\b.*\b(bag|cart|basket)\b/.test(q) || /\badd\b.*\bbag\b/.test(q)) {
    const words = q.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !['what', 'have', 'your', 'does', 'with', 'show', 'tell', 'about', 'price', 'much', 'cost', 'please', 'want', 'like'].includes(w));
    let named: Product | undefined;
    let best = 0;
    for (const prod of products) {
      const score = prod.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => words.includes(w)).length;
      if (score > best) { best = score; named = prod; }
    }
    if (!named || best === 0) {
      return reply(`Tell me which product to add — for example "Add the cargo trousers in size 32 to my bag". You can browse all ${products.length} styles at /shop.`);
    }
    if (named.stock <= 0) {
      return reply(`${named.name} is out of stock right now. ${contactLine()}`);
    }
    const sizeMatch = raw.match(/size\s*([0-9]+|[A-Za-z]{1,2})\b/i);
    const size = sizeMatch ? sizeMatch[1].toUpperCase() : named.sizes[0] || 'One Size';
    if (sizeMatch && !named.sizes.map((s) => s.toUpperCase()).includes(size)) {
      return reply(`${named.name} does not come in size ${size}. Available sizes: ${named.sizes.join(', ')}.`);
    }
    const already = cart.find((l) => l.productId === named!.id && l.size.toUpperCase() === size);
    const newCount = cart.reduce((n, l) => n + l.qty, 0) + 1;
    return reply(
      already
        ? `That size is already in your bag — I added one more ${named.name} (size ${size}) to it. Your bag now has ${newCount} item${newCount === 1 ? '' : 's'}. Review it in your bag or check out at /checkout.`
        : `Added to your bag ✓: ${named.name} (size ${size}) — ${formatPKR(named.price)}. Your bag now has ${newCount} item${newCount === 1 ? '' : 's'}. You can review it in your bag or check out at /checkout.`,
      [{ type: 'add_to_bag', productId: named.id, size, qty: 1, product: named }],
    );
  }
  // --- What's in my bag? ---
  if (/\b(bag|cart|basket)\b/.test(q) && /(what|show|list|in my|my|have|see|check)/.test(q)) {
    if (!cart.length) {
      return reply(`Your bag is empty right now. Tell me what you are looking for — for example "kids winter set" or "abaya" — and I can find it and add it for you. Or browse the full shop at /shop.`);
    }
    const subtotal = cart.reduce((n, l) => n + l.price * l.qty, 0);
    const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const lines = cart.map((l) => `• ${l.name} — size ${l.size} × ${l.qty} = ${formatPKR(l.price * l.qty)}`).join('\n');
    return reply(`Here is your bag:\n${lines}\nSubtotal ${formatPKR(subtotal)}, delivery ${delivery === 0 ? 'FREE' : formatPKR(delivery)}, total ${formatPKR(subtotal + delivery)}. You can check out at /checkout.`);
  }
  // --- Sizes ---
  if (/(size|measure|fit|waist|chest)/.test(q)) {
    const qWords = new Set(q.split(/[^a-z0-9]+/).filter((w) => w.length >= 4));
    let named: Product | undefined;
    let best = 0;
    for (const prod of products) {
      const score = prod.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => qWords.has(w)).length;
      if (score > best) { best = score; named = prod; }
    }
    if (named) {
      return reply(`${named.name} comes in sizes: ${named.sizes.join(', ')}. See the Size Guide (/size-guide) for how to measure, or call ${STORE_FACTS.phone} if you are unsure.`);
    }
    return reply(`Sizes in our store: trousers 28–36 (waist, inches), suits, kurtas and abayas S / M / L / XL, kids 2–3Y, 4–5Y, 6–7Y, 8–9Y (age), shoes EU 36–45. See the Size Guide (/size-guide) for how to measure. If you tell me a product name I can give you its exact sizes.`);
  }
  // --- Categories ---
  const catMatch = (['women', 'men', 'kids', 'abaya', 'shoes'] as const).find((c) => q.includes(c) || q.includes(c === 'kids' ? 'children' : c));
  if (/(women|men|kids|abaya|shoes|children|collection|shop|browse|have|stock|available|show me|looking for)/.test(q) || catMatch) {
    let list = products;
    if (catMatch) {
      const catName = catMatch === 'women' ? 'Women' : catMatch === 'men' ? 'Men' : catMatch === 'kids' ? 'Kids' : catMatch === 'shoes' ? 'Shoes' : 'Abaya';
      list = products.filter((p) => p.category === catName);
      if (!list.length) return reply(`We do not have any ${catName} styles listed right now. ${contactLine()}`);
      const lines = list.slice(0, 6).map(productLine).join('\n');
      return reply(`Here are our ${catName} styles (${list.length} in total — see them all at /category/${catMatch}):\n${lines}`);
    }
    // General product search: match words against name/category/description.
    const words = q.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !['what', 'have', 'your', 'does', 'with', 'show', 'tell', 'about', 'price', 'much', 'cost'].includes(w));
    const scored = products
      .map((p) => ({ p, score: words.filter((w) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(w)).length }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    if (scored.length) {
      return reply(`Here is what I found:\n${scored.map((s) => productLine(s.p)).join('\n')}\nSee the full shop at /shop.`);
    }
    return reply(`We have ${products.length} styles across Women, Men, Kids, Abaya and Shoes — from ${formatPKR(Math.min(...products.map((p) => p.price)))} to ${formatPKR(Math.max(...products.map((p) => p.price)))}. Tell me what you are looking for (for example "kids winter set" or "abaya") and I will list matching styles. Or browse the full shop at /shop.`);
  }
  // --- Sale / discount / offers ---
  if (/(sale|discount|offer|off|deal|cheap|under 999|under 1999)/.test(q)) {
    const onSale = products.filter((p) => p.compareAt && p.compareAt > p.price).sort((a, b) => (b.compareAt! - b.price) - (a.compareAt! - a.price));
    const under999 = products.filter((p) => p.price <= 999);
    return reply(`Our Winter Sale is on — up to 33% off selected styles. ${onSale.length} styles are discounted (see them all at /sale). Best Buys Under PKR 999: ${under999.length} styles, from ${formatPKR(Math.min(...under999.map((p) => p.price)))}. Delivery is ${formatPKR(DELIVERY_FEE)}, free over ${formatPKR(FREE_DELIVERY_THRESHOLD)}.`);
  }
  // --- Greetings / help ---
  if (/^(hi|hello|hey|salam|assalam|aoa)\b/.test(q) || q.includes('help')) {
    return reply(`Hello! I am Ibrahim's Assistant. I can find products, add them to your bag, and help with prices, sizes, delivery charges, Cash on Delivery, exchanges, and tracking your order. Try asking: "Add the cargo trousers in size 32 to my bag", "What's in my bag?", or "What is your exchange policy?"`);
  }

  // --- General product search: runs even when the question has no category
  // word ("How much is the Panda jacket?", "something warm for my kid").
  // The old code only searched inside the category branch, so these fell
  // through to "I am not sure" even though the store had the answer.
  if (isProductQuestion(q)) {
    const similar = findSimilarProducts(products, raw, 5);
    if (similar.length) {
      return reply(`Here is what I found:\n${similar.map(productLine).join('\n')}\nSee the full shop at /shop.`);
    }
  }

  return reply(`I am not sure about that — I can only answer from our store's real products, prices, delivery, exchange and order information. Try asking about delivery charges, sizes, a product, or tracking an order. ${contactLine()}`);
}

/* ---------------- handler ---------------- */

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { message?: string; cart?: unknown; wishlist?: unknown };
    const raw = (body.message || '').trim();
    const q = raw.toLowerCase();
    if (!raw) return NextResponse.json({ reply: 'Please type a question — for example, "What are the delivery charges?" or "Do you have kids wear?"' });
    if (raw.length > 500) return NextResponse.json({ reply: 'Please keep your question a bit shorter so I can help.' });

    const cart = sanitizeCart(body.cart);
    const wishlist = sanitizeWishlist(body.wishlist);

    const store = await getStoreAsync();
    const products = store.products;

    // --- Track order: IFC-XXXXXX — always answered from the real record,
    // never sent to the model. ---
    const orderMatch = raw.match(/IFC-[A-Z0-9]{4,}/i);
    if (q.includes('track') || orderMatch) {
      if (!orderMatch) {
        return NextResponse.json({ reply: `To track your order, send me your order ID — it looks like IFC-XXXXXX and is on your order confirmation. You can also use the Track Order page (/track). ${contactLine()}` });
      }
      const order = await getOrderAsync(orderMatch[0].toUpperCase());
      if (!order) {
        return NextResponse.json({ reply: `I could not find order ${orderMatch[0].toUpperCase()}. It may have been placed before our new system, or the ID may be mistyped — please check it and try again, or track it on the Track Order page (/track). ${contactLine()}` });
      }
      return NextResponse.json({
        reply: `Order ${order.id}: ${order.status}. ${order.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}. Total ${formatPKR(order.total)} (Cash on Delivery). Placed for ${order.customer} in ${order.city}. You can follow it on the Track Order page (/track).`,
      });
    }

    // --- Real AI first (with tools); rule-based engine on any failure. ---
    // Either way the reply goes out with product cards attached, so the
    // customer always sees the product, not just a text link.
    const ai = await askOpenRouter(raw, products, cart, wishlist);
    if (ai.result) return NextResponse.json(withProductCards(ai.result, raw, q, products, ai.toolProductIds));
    return NextResponse.json(withProductCards(ruleBasedReply(raw, q, products, cart), raw, q, products));
  } catch {
    return NextResponse.json({ reply: `Sorry, something went wrong on my side. Please try again, or call us on ${STORE_FACTS.phone}.` }, { status: 200 });
  }
}
