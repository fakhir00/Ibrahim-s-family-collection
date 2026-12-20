import type { Metadata } from 'next';
import { Fraunces, Public_Sans } from 'next/font/google';
import './globals.css';
import { ShopProvider } from '@/lib/site';
import { ContentProvider } from '@/lib/content-context';
import { getContent, getContentOverrides } from '@/lib/store';
import { SITE_URL, robotsMetadata } from '@/lib/seo';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-heading', weight: ['500', '600', '700'] });
const publicSans = Public_Sans({ subsets: ['latin'], variable: '--font-body', weight: ['400', '500', '600', '700', '800'] });

// Sitewide default meta tags, editable in admin Content tab
// (Header, footer & bag -> Meta Tags). Pages with their own Meta Tags
// box override title/description; the title template and the noindex
// switch (lib/seo.ts SITE_INDEXABLE, owner order 2026-12-13) stay.
export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const title = c('site.metaTitle');
  const description = c('site.metaDescription');
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: "%s — Ibrahim's Family Collection",
      default: title,
    },
    description,
    keywords: [
      "Ibrahim's Family Collection",
      'family clothing Faisalabad',
      'women clothing Pakistan',
      'men clothing Pakistan',
      'kids clothing Pakistan',
      'shoes Pakistan',
      'winter clothing Pakistan',
      'cash on delivery clothing',
      'clothing store Faisalabad',
    ],
    robots: robotsMetadata(),
    openGraph: {
      type: 'website',
      siteName: "Ibrahim's Family Collection",
      locale: 'en_PK',
      url: SITE_URL,
      title,
      description,
      images: [{ url: `${SITE_URL}/logo.png`, alt: "Ibrahim's Family Collection" }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/logo.png`],
    },
    alternates: {
      canonical: '/',
    },
    icons: {
      icon: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Editable site content overrides (admin Content tab); falls back to
  // the defaults in lib/content.ts when the DB is unreachable.
  const contentOverrides = await getContentOverrides();
  return (
    <html lang="en" className={`${fraunces.variable} ${publicSans.variable}`}>
      <body>
        <ContentProvider overrides={contentOverrides}>
          <ShopProvider>{children}</ShopProvider>
        </ContentProvider>
      </body>
    </html>
  );
}
