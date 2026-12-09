'use client';

import { useEffect, useRef, useState } from 'react';
import { useShop } from '@/lib/site';
import { formatPKR } from '@/lib/types';
import type { Product } from '@/lib/types';

interface Msg { from: 'user' | 'bot'; text: string; products?: ChatProductCard[] }

interface ChatProductCard {
  id: string;
  name: string;
  price: number;
  compareAt: number | null;
  category: string;
  image: string;
  link: string;
}

interface ChatAction {
  type: 'add_to_bag';
  productId: string;
  size: string;
  qty: number;
  product: Product;
}

const SUGGESTIONS = [
  'I need something warm for my 5 year old',
  'Add the cargo trousers in size 32 to my bag',
  "What's in my bag?",
  'What is your exchange policy?',
];

/** Turn site links and full URLs in a bot reply into clickable links. */
const LINK_RE = /(https?:\/\/[^\s]+|\/product\/[a-z0-9-]+|\/category\/[a-z]+|\/shop|\/sale|\/new-arrivals|\/track|\/contact|\/shipping|\/returns|\/size-guide|\/faq|\/privacy|\/terms|\/checkout|\/wishlist)/gi;

function renderText(text: string) {
  return text.split('\n').map((line, j) => (
    <span key={j}>
      {line.split(LINK_RE).map((part, k) =>
        part.startsWith('http') || part.startsWith('/') ? (
          <a key={k} href={part}>{part}</a>
        ) : (
          part
        ),
      )}
      <br />
    </span>
  ));
}

export default function ChatWidget() {
  const { cart, wishlist, addToCart, setDrawerOpen } = useShop();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { from: 'bot', text: "Hello! I am Ibrahim's Assistant. I can find products, add them to your bag, and answer questions about delivery, sizes, exchanges, or tracking your order." },
  ]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const timeouts = useRef<number[]>([]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => () => { timeouts.current.forEach((t) => window.clearTimeout(t)); }, []);

  async function send(text: string) {
    const msg = text.trim();
    if (!msg || busy) return;
    setMessages((m) => [...m, { from: 'user', text: msg }]);
    setInput('');
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          // The assistant knows what is already in the bag/wishlist, so it
          // never suggests adding a duplicate blindly.
          cart: cart.map((l) => ({
            productId: l.productId,
            name: l.name,
            price: l.price,
            size: l.size,
            colour: l.colour,
            qty: l.qty,
          })),
          wishlist,
        }),
      });
      const data = (await res.json()) as { reply?: string; actions?: ChatAction[]; products?: ChatProductCard[] };
      setMessages((m) => [...m, { from: 'bot', text: data.reply || 'Sorry, I could not answer that. Please call us on 0321-0066789.', products: data.products }]);
      // Execute add-to-bag actions in the customer's own browser, using the
      // same addToCart the product cards use, then open the bag drawer so
      // the customer sees the item — mirroring the card's "Added ✓" flow.
      const actions = (data.actions || []).filter((a) => a.type === 'add_to_bag' && a.product);
      if (actions.length) {
        for (const a of actions) {
          addToCart(a.product, a.size, undefined, a.qty);
        }
        const addedLines = actions.map(
          (a) => `✓ ${a.product.name} (size ${a.size}) × ${a.qty} — ${formatPKR(a.product.price * a.qty)}`,
        );
        setMessages((m) => [...m, { from: 'bot', text: `Added to your bag:\n${addedLines.join('\n')}` }]);
        timeouts.current.push(window.setTimeout(() => setDrawerOpen(true), 700));
      }
    } catch {
      setMessages((m) => [...m, { from: 'bot', text: 'Sorry, I could not reach the store just now. Please try again, or call us on 0321-0066789.' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat-widget" aria-label="Ibrahim's Assistant chat">
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Chat with Ibrahim's Assistant">
          <div className="chat-head">
            <div>
              <strong>Ibrahim&apos;s Assistant</strong>
              <span>Ask about products, delivery, sizes, orders</span>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from === 'user' ? 'chat-user' : 'chat-bot'}`}>
                {renderText(m.text)}
                {m.from === 'bot' && m.products?.length ? (
                  <div className="chat-products">
                    {m.products.map((p) => (
                      <a key={p.id} className="chat-product-card" href={p.link}>
                        {p.image ? (
                          <img src={p.image} alt={p.name} loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        ) : null}
                        <span className="chat-product-info">
                          <span className="chat-product-name">{p.name}</span>
                          <span className="chat-product-price">
                            {formatPKR(p.price)}
                            {p.compareAt && p.compareAt > p.price ? <s>{formatPKR(p.compareAt)}</s> : null}
                          </span>
                        </span>
                        <span className="chat-product-view">View →</span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {busy && <div className="chat-msg chat-bot">Typing…</div>}
          </div>
          <div className="chat-suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => { e.preventDefault(); send(input); }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              aria-label="Type your question"
              maxLength={500}
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message">Send</button>
          </form>
        </div>
      )}
      <button
        className={`chat-fab${open ? ' chat-fab-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
      >
        {open ? '×' : (
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        )}
      </button>
    </div>
  );
}
