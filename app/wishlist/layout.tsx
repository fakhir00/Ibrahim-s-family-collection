import type { Metadata } from 'next';
import { getPageMetadata } from '@/lib/store';

// The page itself is a client component and cannot export metadata,
// so it lives here. Renders children unchanged — no visual effect.
// Meta title/description editable in admin Content tab (Meta Tags box).
export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata('wishlist', { path: '/wishlist', noindex: true });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
