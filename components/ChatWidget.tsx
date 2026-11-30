'use client';

import { useEffect, useRef, useState } from 'react';

interface Msg { from: 'user' | 'bot'; text: string }

const SUGGESTIONS = [
  'What are the delivery charges?',
  'Do you have kids wear?',
  'How do I track my order?',
  'What sizes does the cargo trouser come in?',
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { from: 'bot', text: "Hello! I am Ibrahim's Assistant. Ask me about products, prices, sizes, delivery, Cash on Delivery, exchanges, or tracking your order." },
  ]);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [messages, open]);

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
        body: JSON.stringify({ message: msg }),
      });
      const data = (await res.json()) as { reply?: string };
      setMessages((m) => [...m, { from: 'bot', text: data.reply || 'Sorry, I could not answer that. Please call us on 0321-0066789.' }]);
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
                {m.text.split('\n').map((line, j) => (<span key={j}>{line}<br /></span>))}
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
