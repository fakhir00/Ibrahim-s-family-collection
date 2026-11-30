import { NextResponse } from 'next/server';
import { getStoreAsync, getOrderAsync } from '@/lib/store';
import { formatPKR, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '@/lib/types';
import type { Product } from '@/lib/types';

/**
 * Ibrahim's Assistant — real AI via OpenRouter when OPENROUTER_API_KEY is set,
 * with the rule-based engine kept intact as the fallback (key missing, timeout,
 * or any API error). BOTH paths answer ONLY from real store data.
 *
 * Grounding: on every AI request the system prompt is built from the live
 * catalog (via getStoreAsync) plus the fixed store facts below. The model is
 * told to answer only from that data and to say it does not know otherwise.
 * Order tracking never goes to the model — it is looked up from the real
 * order record first, exactly as before.
 *
 * No key is ever read from a file. The Vercel deployment gets the key from
 * the OPENROUTER_API_KEY env var (set in the Vercel dashboard by the user).
 */
export const dynamic = 'force-dynamic';

const STORE_FACTS = {
  phone: '0321-0066789',
  email: 'info@ibrahimsfc.com',
  address: 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan',
  hours: '10:00 AM to 8:00 PM, Monday to Saturday (closed Sundays)',
  facebook: 'https://www.facebook.com/ibrahimsfc.official/',
};

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_TIMEOUT_MS = 8000;
const SITE_URL = 'https://ibrahim-s-family-collection.vercel.app';

function contactLine(): string {
  return `If you need more help, call us on ${STORE_FACTS.phone} (10am–8pm, Mon–Sat) or visit our Contact page.`;
}

function productLine(p: { id: string; name: string; price: number; compareAt?: number; category: string; sizes: string[]; colours: string[]; stock: number }): string {
  const sale = p.compareAt && p.compareAt > p.price ? ` (was ${formatPKR(p.compareAt)})` : '';
  return `• ${p.name} — ${formatPKR(p.price)}${sale}, ${p.category}, sizes ${p.sizes.join(', ') || 'One Size'}, colours ${p.colours.join(', ') || '—'}, ${p.stock > 0 ? `${p.stock} in stock` : 'out of stock'}. See it here: /product/${p.id}`;
}

/* ---------------- real-AI path (OpenRouter) ---------------- */

function buildSystemPrompt(products: Product[]): string {
  const catalog = products
    .map((p) => {
      const sale = p.compareAt && p.compareAt > p.price ? ` (was ${formatPKR(p.compareAt)})` : '';
      return `- ${p.name} — ${formatPKR(p.price)}${sale}, ${p.category}, sizes: ${p.sizes.join(', ') || 'One Size'}, colours: ${p.colours.join(', ') || '—'}, ${p.stock > 0 ? `${p.stock} in stock` : 'out of stock'}, /product/${p.id}`;
    })
    .join('\n');
  return [
    `You are "Ibrahim's Assistant", the shopping assistant for Ibrahim's Family Collection, a family clothing store in Faisalabad, Pakistan. Answer the customer's question using ONLY the store data below.`,
    ``,
    `STORE FACTS`,
    `- Serving families since 2015.`,
    `- Store: ${STORE_FACTS.address}.`,
    `- Hours: ${STORE_FACTS.hours}.`,
    `- Phone: ${STORE_FACTS.phone}. Email: ${STORE_FACTS.email}.`,
    `- Facebook: ${STORE_FACTS.facebook}`,
    `- Payment: Cash on Delivery only. No JazzCash, Easypaisa, cards or bank transfers online.`,
    `- Delivery: ${formatPKR(DELIVERY_FEE)} per order across Pakistan, FREE on orders over ${formatPKR(FREE_DELIVERY_THRESHOLD)}.`,
    `- Exchange: a wrong size or faulty item can be exchanged in the Faisalabad store within 7 days of delivery (unworn, unwashed, bring the order ID). COD orders are exchanged, not refunded in cash.`,
    `- Track an order at /track with the order ID (looks like IFC-XXXXXX).`,
    `- Useful pages: /shop (all products), /category/women, /category/men, /category/kids, /category/abaya, /sale (discounted styles), /new-arrivals, /shipping, /returns, /size-guide, /faq, /contact, /track.`,
    ``,
    `PRODUCT CATALOG — all ${products.length} styles. These are the ONLY products the store sells:`,
    catalog,
    ``,
    `RULES`,
    `- Never invent a product, price, size, colour, stock level, discount, delivery promise or policy. If the answer is not in the data above, say you don't know and tell the customer to call ${STORE_FACTS.phone} or visit /contact.`,
    `- Keep replies short: 2–4 sentences, plain friendly English.`,
    `- Where it helps, include one relevant page link from the list above.`,
    `- Do not mention that you are an AI, a language model, or that you were given a product list. Just answer naturally as the store's assistant.`,
    `- Prices are in Pakistani Rupees (PKR).`,
  ].join('\n');
}

async function askOpenRouter(message: string, products: Product[]): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OPENROUTER_TIMEOUT_MS);
  try {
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
        max_tokens: 300,
        temperature: 0.3,
        messages: [
          { role: 'system', content: buildSystemPrompt(products) },
          { role: 'user', content: message },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return null;
    return text.slice(0, 1500);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- rule-based fallback (unchanged replies) ---------------- */

function ruleBasedReply(raw: string, q: string, products: Product[]): string {
  // --- Delivery / shipping ---
  if (/(deliver|delivery|shipping|ship|courier|charges|charge|fee)/.test(q)) {
    return `Delivery across Pakistan is ${formatPKR(DELIVERY_FEE)} per order, and FREE on orders over ${formatPKR(FREE_DELIVERY_THRESHOLD)}. We deliver nationwide and you pay cash when your order arrives (Cash on Delivery). See Shipping & Delivery (/shipping) for details.`;
  }
  // --- Payment / COD ---
  if (/(pay|payment|cod|cash|jazzcash|easypaisa|card|bank)/.test(q)) {
    return `We accept Cash on Delivery only — you pay in cash when your order arrives. We do not take JazzCash, Easypaisa, cards or bank transfers online. Delivery is ${formatPKR(DELIVERY_FEE)}, free over ${formatPKR(FREE_DELIVERY_THRESHOLD)}.`;
  }
  // --- Exchange / returns ---
  if (/(exchange|return|refund|wrong size|faulty|damaged)/.test(q)) {
    return `Wrong size or a faulty item? You can exchange it in our Faisalabad store within 7 days of delivery — bring the item (unworn, unwashed) and your order ID to ${STORE_FACTS.address}. COD orders are exchanged, not refunded in cash. Full details: Returns & Exchanges (/returns).`;
  }
  // --- Hours / address / contact ---
  if (/(open|hours|timing|time|when.*open|address|location|where.*store|visit|phone|call|contact|email)/.test(q)) {
    return `Our store is at ${STORE_FACTS.address}. Hours: ${STORE_FACTS.hours}. Phone: ${STORE_FACTS.phone}. Email: ${STORE_FACTS.email}. You can also send us a message on the Contact page (/contact).`;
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
      return `${named.name} comes in sizes: ${named.sizes.join(', ')}. See the Size Guide (/size-guide) for how to measure, or call ${STORE_FACTS.phone} if you are unsure.`;
    }
    return `Sizes in our store: trousers 28–36 (waist, inches), suits, kurtas and abayas S / M / L / XL, kids 2–3Y, 4–5Y, 6–7Y, 8–9Y (age). See the Size Guide (/size-guide) for how to measure. If you tell me a product name I can give you its exact sizes.`;
  }
  // --- Categories ---
  const catMatch = (['women', 'men', 'kids', 'abaya'] as const).find((c) => q.includes(c) || q.includes(c === 'kids' ? 'children' : c));
  if (/(women|men|kids|abaya|children|collection|shop|browse|have|stock|available|show me|looking for)/.test(q) || catMatch) {
    let list = products;
    if (catMatch) {
      const catName = catMatch === 'women' ? 'Women' : catMatch === 'men' ? 'Men' : catMatch === 'kids' ? 'Kids' : 'Abaya';
      list = products.filter((p) => p.category === catName);
      if (!list.length) return `We do not have any ${catName} styles listed right now. ${contactLine()}`;
      const lines = list.slice(0, 6).map(productLine).join('\n');
      return `Here are our ${catName} styles (${list.length} in total — see them all at /category/${catMatch}):\n${lines}`;
    }
    // General product search: match words against name/category/description.
    const words = q.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !['what', 'have', 'your', 'does', 'with', 'show', 'tell', 'about', 'price', 'much', 'cost'].includes(w));
    const scored = products
      .map((p) => ({ p, score: words.filter((w) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(w)).length }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    if (scored.length) {
      return `Here is what I found:\n${scored.map((s) => productLine(s.p)).join('\n')}\nSee the full shop at /shop.`;
    }
    return `We have ${products.length} styles across Women, Men, Kids and Abaya — from ${formatPKR(Math.min(...products.map((p) => p.price)))} to ${formatPKR(Math.max(...products.map((p) => p.price)))}. Tell me what you are looking for (for example "kids winter set" or "abaya") and I will list matching styles. Or browse the full shop at /shop.`;
  }
  // --- Sale / discount / offers ---
  if (/(sale|discount|offer|off|deal|cheap|under 999|under 1999)/.test(q)) {
    const onSale = products.filter((p) => p.compareAt && p.compareAt > p.price).sort((a, b) => (b.compareAt! - b.price) - (a.compareAt! - a.price));
    const under999 = products.filter((p) => p.price <= 999);
    return `Our Winter Sale is on — up to 33% off selected styles. ${onSale.length} styles are discounted (see them all at /sale). Best Buys Under PKR 999: ${under999.length} styles, from ${formatPKR(Math.min(...under999.map((p) => p.price)))}. Delivery is ${formatPKR(DELIVERY_FEE)}, free over ${formatPKR(FREE_DELIVERY_THRESHOLD)}.`;
  }
  // --- Greetings / help ---
  if (/^(hi|hello|hey|salam|assalam|aoa)\b/.test(q) || q.includes('help')) {
    return `Hello! I am Ibrahim's Assistant. I can help with products, prices, sizes, delivery charges, Cash on Delivery, exchanges, and tracking your order. Try asking: "What are the delivery charges?", "Do you have kids wear?", or "How do I track my order?"`;
  }

  return `I am not sure about that — I can only answer from our store's real products, prices, delivery, exchange and order information. Try asking about delivery charges, sizes, a product, or tracking an order. ${contactLine()}`;
}

/* ---------------- handler ---------------- */

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { message?: string };
    const raw = (body.message || '').trim();
    const q = raw.toLowerCase();
    if (!raw) return NextResponse.json({ reply: 'Please type a question — for example, "What are the delivery charges?" or "Do you have kids wear?"' });
    if (raw.length > 500) return NextResponse.json({ reply: 'Please keep your question a bit shorter so I can help.' });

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

    // --- Real AI first; rule-based engine on any failure. ---
    const aiReply = await askOpenRouter(raw, products);
    if (aiReply) return NextResponse.json({ reply: aiReply });
    return NextResponse.json({ reply: ruleBasedReply(raw, q, products) });
  } catch {
    return NextResponse.json({ reply: `Sorry, something went wrong on my side. Please try again, or call us on ${STORE_FACTS.phone}.` }, { status: 200 });
  }
}
