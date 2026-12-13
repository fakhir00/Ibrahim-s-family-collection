import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// The page itself is a client component and cannot export metadata,
// so it lives here. Renders children unchanged — no visual effect.
export const metadata: Metadata = pageMetadata({
  title: 'Track Your Order',
  description:
    "Track your Ibrahim's Family Collection order with your order ID and phone number.",
  path: '/track',
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
