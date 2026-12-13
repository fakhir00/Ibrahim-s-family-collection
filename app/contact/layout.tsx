import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

// The page itself is a client component and cannot export metadata,
// so it lives here. Renders children unchanged — no visual effect.
export const metadata: Metadata = pageMetadata({
  title: 'Contact Us',
  description:
    "Contact Ibrahim's Family Collection, ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad. Call or WhatsApp 0321-0066789, email info@ibrahimsfc.com. Open 10 AM–8 PM, Monday to Saturday.",
  path: '/contact',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
