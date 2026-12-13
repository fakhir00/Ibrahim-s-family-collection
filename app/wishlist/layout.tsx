import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// The page itself is a client component and cannot export metadata,
// so it lives here. Renders children unchanged — no visual effect.
export const metadata: Metadata = pageMetadata({
  title: 'Your Wishlist',
  description:
    "Your saved items at Ibrahim's Family Collection.",
  path: '/wishlist',
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
