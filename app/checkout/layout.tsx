import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// The page itself is a client component and cannot export metadata,
// so it lives here. Renders children unchanged — no visual effect.
export const metadata: Metadata = pageMetadata({
  title: 'Checkout',
  description:
    "Checkout at Ibrahim's Family Collection — Cash on Delivery across Pakistan, delivery PKR 250, free on orders over PKR 5,000.",
  path: '/checkout',
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
