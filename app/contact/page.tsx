'use client';

import { useEffect, useState } from 'react';
import { ICONS, Icon, StoreShell } from '@/lib/site';
import { useContent } from '@/lib/content-context';
import type { Settings } from '@/lib/types';

export default function ContactPage() {
  const c = useContent();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => undefined);
  }, []);

  const address = settings?.address || 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan';
  const hours = settings?.hours || '10:00 AM to 8:00 PM Mon–Sat, closed Sundays';
  const phoneNo = settings?.phone || '0321-0066789';
  const email = settings?.email || 'info@ibrahimsfc.com';
  const facebook = settings?.facebook || 'https://www.facebook.com/ibrahimsfc.official/';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim() || !message.trim()) {
      setError('Please add your name and your message.');
      return;
    }
    // Front-end only: no form backend is connected yet. The confirmation
    // tells the customer to call for a fast reply.
    setSent(true);
  }

  return (
    <StoreShell>
      <section style={{ background: '#ffffff', color: '#111111', borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 16px' }}>
          <span className="gold-label">{c('contact.eyebrow')}</span>
          <h1 style={{ fontSize: 44, color: '#111111', marginTop: 12 }}>{c('contact.heading')}</h1>
          <p style={{ color: '#4d4d4d', fontSize: 16, marginTop: 8, maxWidth: 640 }}>
            {c('contact.intro')}
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 16px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          <div>
            <h2 style={{ fontSize: 26 }}>{c('contact.visitHeading')}</h2>
            <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
              {[
                { icon: ICONS.pin, title: 'Address', text: address },
                { icon: ICONS.phone, title: 'Phone', text: phoneNo },
                { icon: ICONS.clock, title: 'Hours', text: hours },
                { icon: ICONS.cash, title: 'Email', text: email },
              ].map((row) => (
                <div key={row.title} className="card" style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ color: '#100f2e', display: 'inline-flex' }}><Icon d={row.icon} size={22} /></span>
                  <span>
                    <strong style={{ display: 'block', color: '#100f2e' }}>{row.title}</strong>
                    <span style={{ fontSize: 14, color: '#6b6a7d' }}>{row.text}</span>
                  </span>
                </div>
              ))}
            </div>
            {facebook && (
              <p style={{ marginTop: 16 }}>
                <a href={facebook} target="_blank" rel="noreferrer" style={{ color: '#100f2e', fontWeight: 700 }}>
                  {c('contact.facebookText')}
                </a>
              </p>
            )}
            <p style={{ color: '#6b6a7d', fontSize: 14, lineHeight: 1.7, marginTop: 8 }}>
              {c('contact.deliveryLine')}
            </p>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 26 }}>{c('contact.formHeading')}</h2>
            {sent ? (
              <div style={{ marginTop: 16 }}>
                <span style={{ display: 'inline-flex', color: '#100f2e', background: '#f4efe6', borderRadius: '50%', padding: 12 }}>
                  <Icon d={ICONS.check} size={28} />
                </span>
                <p style={{ color: '#6b6a7d', lineHeight: 1.7, marginTop: 12 }}>
                  Thank you, {name.trim()} — your message has been noted. This form is not
                  connected to a mailbox yet, so for a fast reply please call us at{' '}
                  <strong style={{ color: '#100f2e' }}>{phoneNo}</strong> (10 AM–8 PM, Mon–Sat).
                </p>
                <button className="btn btn-ghost" onClick={() => { setSent(false); setName(''); setPhone(''); setMessage(''); }}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} style={{ display: 'grid', gap: 12, marginTop: 16 }}>
                <div>
                  <label className="lbl" htmlFor="ct-name">{c('contact.nameLabel')}</label>
                  <input id="ct-name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder={c('contact.namePlaceholder')} />
                </div>
                <div>
                  <label className="lbl" htmlFor="ct-phone">{c('contact.phoneLabel')}</label>
                  <input id="ct-phone" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={c('contact.phonePlaceholder')} />
                </div>
                <div>
                  <label className="lbl" htmlFor="ct-msg">{c('contact.messageLabel')}</label>
                  <textarea id="ct-msg" className="field" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={c('contact.messagePlaceholder')} />
                </div>
                {error && <p style={{ color: '#c03128', fontSize: 14, margin: 0 }}>{error}</p>}
                <div>
                  <button className="btn btn-navy" type="submit">{c('contact.sendButton')}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
