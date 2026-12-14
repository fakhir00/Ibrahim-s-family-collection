import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Renders editable content text with a tiny bit of formatting:
 *   [label](/path) or [label](https://…) or [label](tel:…) → link
 *   **text** → bold
 *   newline → line break
 * Everything else is plain text (never raw HTML), so content edited in
 * the admin panel cannot inject markup into the storefront.
 */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  // Split on links and bold spans, keeping the delimiters.
  const tokens = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  tokens.forEach((tok, i) => {
    if (!tok) return;
    const link = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (href.startsWith('/')) {
        parts.push(<Link key={i} href={href}>{label}</Link>);
      } else if (/^(https?:\/\/|tel:|mailto:)/.test(href)) {
        const external = href.startsWith('http');
        parts.push(
          <a key={i} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {label}
          </a>,
        );
      } else {
        parts.push(<span key={i}>{label}</span>);
      }
      return;
    }
    const bold = tok.match(/^\*\*([^*]+)\*\*$/);
    if (bold) {
      parts.push(<strong key={i} style={{ color: '#100f2e' }}>{bold[1]}</strong>);
      return;
    }
    // Plain text: honour newlines as line breaks.
    const lines = tok.split('\n');
    lines.forEach((line, j) => {
      if (j > 0) parts.push(<br key={`${i}-${j}`} />);
      if (line) parts.push(<span key={`${i}-${j}-t`}>{line}</span>);
    });
  });
  return <>{parts}</>;
}
