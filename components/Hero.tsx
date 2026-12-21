'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

/**
 * Enterprise hero: full-bleed seasonal imagery with a slow crossfade
 * between the hero photo and the category photos, gentle Ken Burns zoom,
 * and a minimal left-aligned headline over a navy scrim. Pauses for
 * prefers-reduced-motion (first image stays, no cycling).
 */
export function Hero({
  images,
  eyebrow,
  headingHead,
  headingTail,
  text,
  button1,
  button2,
  note,
  saleLine1,
  saleLine2,
}: {
  images: string[];
  eyebrow: string;
  headingHead: string;
  headingTail: string;
  text: string;
  button1: string;
  button2: string;
  note: string;
  saleLine1: string;
  saleLine2: string;
}) {
  const slides = images.filter(Boolean);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % slides.length), 5500);
    return () => window.clearInterval(id);
  }, [slides.length]);

  return (
    <section className="hero-ent" aria-label="Featured collection">
      {slides.map((src, i) => (
        <img
          key={`${src}-${i}`}
          src={src}
          alt={i === 0 ? "Ibrahim's Family Collection — winter clothing for the family" : ''}
          aria-hidden={i !== 0}
          className={`hero-ent-slide${i === active ? ' is-active' : ''}`}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}
      <div className="hero-ent-scrim" aria-hidden="true" />
      <span className="hero-ent-sale">
        {saleLine1}
        <strong>{saleLine2}</strong>
      </span>
      <div className="hero-ent-inner">
        <span className="micro-label hero-anim anim-d1">{eyebrow}</span>
        <h1 className="hero-ent-title hero-anim anim-d2">
          {headingHead}
          <span className="hero-underline">{headingTail}</span>
        </h1>
        <p className="hero-ent-text hero-anim anim-d3">{text}</p>
        <div className="hero-ent-actions hero-anim anim-d4">
          <Link className="btn btn-gold" href="/shop">{button1}</Link>
          <a className="btn btn-outline-light" href="#under1999">{button2}</a>
        </div>
        <p className="hero-ent-note hero-anim anim-d5">{note}</p>
        {slides.length > 1 && (
          <div className="hero-ent-dots" role="tablist" aria-label="Hero images">
            {slides.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === active}
                aria-label={`Show hero image ${i + 1}`}
                className={`hero-ent-dot${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
