# SEO added — Ibrahim's Family Collection

## What was added (Nov 2026, no deploy)

### Global metadata — `app/layout.tsx` (metadata object only)
- `metadataBase` = `https://ibrahim-s-family-collection.vercel.app`
- Title template `"%s — Ibrahim's Family Collection"` + default title
- Description, Open Graph (`type: website`, `siteName`, `locale: en_PK`, hero image
  `https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=1200&q=80&auto=format&fit=crop`)
- Twitter `summary_large_image`, canonical `/`

### Helpers — `lib/seo.ts`
- `SITE_URL`, `SITE_NAME`, `HERO_IMAGE`
- `orgJsonLd()` — ClothingStore (address, phone +92-321-0066789, hours Mon–Sat
  10:00–20:00, founded 2015, Facebook sameAs). No reviews, testimonials, awards
  or customer counts — none are verified.
- `websiteJsonLd()`, `productJsonLd(product)`, `breadcrumbJsonLd(items)`,
  `JsonLd` component for inline `<script type="application/ld+json">`.

### New pages (all server components, inside `<StoreShell>`, one `<h1>` each,
### unique title + description + canonical, BreadcrumbList JSON-LD)
- `/privacy` — data collected (name/phone/address for COD; cart/wishlist in the
  browser only), used only to fulfil orders, no data sold, contact
  info@ibrahimsfc.com.
- `/terms` — prices in PKR, COD only, order confirmation, stock, 7-day exchange,
  right to cancel, Faisalabad / Pakistan.
- `/shipping` — nationwide COD, PKR 250 delivery, free over PKR 5,000, packed
  after confirmation, courier delivery, complete address required.
- `/returns` — 7-day in-store exchange (wrong size / faulty), bring item + order
  ID to the ABC Road store, unworn/unwashed, exchange or store credit, no cash
  refunds on COD orders.
- `/size-guide` — sizes taken only from the catalog: trousers 28–36 (waist
  inches), suits/kurtas/abayas S/M/L/XL, kids 2–3Y/4–5Y/6–7Y/8–9Y, shawls &
  dupattas One Size; how to measure waist and chest; call 0321-0066789 if unsure.
- `/faq` — delivery charges, COD, tracking by order ID, exchange, sizing, payment
  (COD only), contact details. Answers from real store facts only.
- `/sale` — "Winter Sale": all products with `compareAt > price`, server-side
  from `getStore()`, sorted by biggest rupee saving first (21 products at build
  time). Biggest saving: PKR 1,500 (three styles).
- `/new-arrivals` — products with badge `New` plus the most recently added
  (p15–p24), newest first (11 products at build time), with a note that the
  collection is updated for winter.

### Sitemap & robots
- `app/sitemap.ts` — home, /shop, /about, /contact, /track, /checkout,
  /wishlist, /faq, /privacy, /terms, /shipping, /returns, /size-guide, /sale,
  /new-arrivals, 4 category URLs, all 24 product URLs (from `STARTER_PRODUCTS`).
- `app/robots.ts` — allow all, sitemap `https://ibrahim-s-family-collection.vercel.app/sitemap.xml`.

## Footer links still needed (lib/site.tsx was NOT edited — coordinator to add)
Add to the **Help** column of `SiteFooter`:
- Privacy Policy — `/privacy`
- Terms of Service — `/terms`
- Shipping & Delivery — `/shipping`
- Returns & Exchanges — `/returns`
- Size Guide — `/size-guide`
- FAQ — `/faq`
- Winter Sale — `/sale`
- New Arrivals — `/new-arrivals`

## "5,000+ families served"
Searched the whole repo (app/, lib/, README.md, excluding node_modules) for
`5,000`, `5000+` and `families served`: **not found anywhere**. The only
`5,000` hits are the genuine free-delivery threshold ("Free over PKR 5,000").
Nothing was removed because there was nothing to remove in these files; if the
line still exists, it is on the live site only (or in a file outside this repo)
and needs checking there.

## How to verify
```bash
cd ~/workspace/ibrahim-family-collection
npm run build            # must pass; new routes listed in the output
npm run start            # then curl the routes below (all should be 200)
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/privacy
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/sitemap.xml
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/robots.txt
# JSON-LD / canonical spot-checks:
curl -s http://localhost:3000/privacy | grep -o 'application/ld+json' | head -1
curl -s http://localhost:3000/sale | grep -o '<link rel="canonical"[^>]*>'
curl -s http://localhost:3000/sitemap.xml | grep -c '<url>'
```
Or after deploy: Google Search Console → Sitemaps → submit
`https://ibrahim-s-family-collection.vercel.app/sitemap.xml`, and use the
Rich Results Test on `/sale` and `/privacy`.
