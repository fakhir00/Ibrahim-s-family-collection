import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// The page itself is a client component and cannot export metadata,
// so it lives here. Renders children unchanged — no visual effect.
export const metadata: Metadata = pageMetadata({
  title: 'Shop All',
  description:
    "Shop clothing and shoes for Men, Women and Kids at Ibrahim's Family Collection, Faisalabad — winter wear, suits, kurtas and sneakers, Cash on Delivery across Pakistan.",
  path: '/shop',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
