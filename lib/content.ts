/**
 * Editable site content (Dec 2026).
 *
 * Every visible text block on the storefront (except product data) is
 * defined here as a field with its current text as the default and a max
 * character count chosen so the design still looks good. The admin
 * panel's Content tab edits these fields; saved values live in the Turso
 * `site_content` table and override the defaults below. Clearing a field
 * (or saving it back to the default) removes the override.
 *
 * Placeholders in braces are filled in by the page at render time, e.g.
 * {count} = number of products, {discount} = biggest sale percentage.
 * In longer texts, [label](/path) renders as a link and **text** as bold
 * (see components/RichText.tsx).
 */

export interface ContentField {
  key: string;
  label: string;
  default: string;
  max: number;
  multiline?: boolean;
  hint?: string;
  /** 'image' fields hold an image URL and render a preview + upload button in admin. */
  kind?: 'image';
  /** Longest side (px) an uploaded image is resized to in the browser. */
  imageMaxDim?: number;
  /** Keep PNG transparency on upload (logo) instead of flattening to JPEG. */
  keepPng?: boolean;
}

export interface ContentSection {
  title: string;
  fields: ContentField[];
}

export interface ContentPage {
  id: string;
  label: string;
  path: string;
  sections: ContentSection[];
}

function f(key: string, label: string, def: string, max: number, opts?: { multiline?: boolean; hint?: string }): ContentField {
  return { key, label, default: def, max, multiline: opts?.multiline, hint: opts?.hint };
}

function img(key: string, label: string, def: string, opts: { imageMaxDim: number; hint: string; keepPng?: boolean }): ContentField {
  return { key, label, default: def, max: 500, kind: 'image', imageMaxDim: opts.imageMaxDim, keepPng: opts.keepPng, hint: opts.hint };
}

const LINK_HINT = 'Links: [text](/page) · Bold: **text**';

export const CONTENT_PAGES: ContentPage[] = [
  {
    id: 'home',
    label: 'Home page',
    path: '/',
    sections: [
      {
        title: 'Hero',
        fields: [
          img('home.heroImage', 'Hero background image', '/api/product-image/c6861-inuse', { imageMaxDim: 1920, hint: 'The big photo behind the hero card. Wide photo works best, at least 1600px wide. Upload a photo or paste an image link, then press Update.' }),
          f('home.heroEyebrow', 'Hero eyebrow (small label above heading)', 'Winter Collection · Faisalabad', 40),
          f('home.heroHeading', 'Hero heading (H1)', 'Cozy. Simple. Winter.', 40, { hint: 'The last word is underlined.' }),
          f('home.heroText', 'Hero paragraph', 'Quality clothing for the whole family — women, men and kids — at prices that respect your budget. Serving families since 2015.', 220, { multiline: true }),
          f('home.heroButton1', 'Hero button 1', 'SHOP NOW', 20),
          f('home.heroButton2', 'Hero button 2', 'STYLE STEALS UNDER 1,999', 30),
          f('home.heroNote', 'Hero small print', 'Free delivery on orders over PKR 5,000 · Delivery PKR 250 otherwise · Easy 7-day exchange in store', 140, { multiline: true }),
          f('home.saleTagLine1', 'Sale tag line 1 (red badge)', 'WINTER SALE', 20),
          f('home.saleTagLine2', 'Sale tag line 2', 'Up to {discount}% OFF', 24, { hint: '{discount} = biggest sale % right now.' }),
        ],
      },
      {
        title: 'New Year Sale banner (red band under hero)',
        fields: [
          f('home.saleBannerEyebrow', 'Eyebrow (small label above heading)', 'Limited Time', 40),
          f('home.saleBannerTitle', 'Heading', 'NEW YEAR SALE', 40),
          f('home.saleBannerDiscount', 'Discount line', 'UP TO {discount}% OFF', 30, { hint: '{discount} = biggest sale % right now, filled in automatically.' }),
          f('home.saleBannerDates', 'Dates line', '25TH DEC – 5TH JAN', 40),
          f('home.saleBannerButton', 'Main button (goes to Sale page)', 'SHOP THE SALE', 24),
          f('home.saleBannerKids', 'Kids button label', 'KIDS', 16),
          f('home.saleBannerWomen', 'Women button label', 'WOMEN', 16),
          f('home.saleBannerMen', 'Men button label', 'MEN', 16),
          f('home.saleBannerShoes', 'Shoes button label', 'SHOES', 16),
        ],
      },
      {
        title: 'Ticker (yellow scrolling bar)',
        fields: [
          f('home.ticker', 'Ticker text', 'STYLE STEALS UNDER PKR 1,999 · EASY SIZE EXCHANGE AT OUR FAISALABAD STORE · NEW WINTER ARRIVALS — KHADDAR & FLEECE · FREE DELIVERY OVER PKR 5,000 · ', 220, { multiline: true, hint: 'Keep the trailing " · " so the loop joins smoothly.' }),
        ],
      },
      {
        title: 'Perks row',
        fields: [
          f('home.perk1Title', 'Perk 1 title', 'Nationwide Delivery', 30),
          f('home.perk1Text', 'Perk 1 text', 'We deliver all across Pakistan', 60),
          f('home.perk2Title', 'Perk 2 title', 'Cash on Delivery', 30),
          f('home.perk2Text', 'Perk 2 text', 'Pay when your order arrives', 60),
          f('home.perk3Title', 'Perk 3 title', 'Easy Exchange', 30),
          f('home.perk3Text', 'Perk 3 text', '7-day exchange in store', 60),
          f('home.perk4Title', 'Perk 4 title', 'Quality Checked', 30),
          f('home.perk4Text', 'Perk 4 text', 'Every piece checked before packing', 60),
        ],
      },
      {
        title: 'Categories section',
        fields: [
          f('home.categoriesHeading', 'Heading (H2)', 'Shop by Category', 40),
          f('home.categoriesText', 'Text under heading', 'One store for the whole family — pick a category to start.', 120),
        ],
      },
      {
        title: '50% OFF section (appears automatically when a product is 50%+ off)',
        fields: [
          f('home.fiftyOffHeading', 'Heading (H2)', '50% OFF', 40),
          f('home.fiftyOffLabel', 'See-all link', 'See all →', 40),
        ],
      },
      {
        title: 'Trending section',
        fields: [
          f('home.trendingHeading', 'Heading (H2)', 'Trending Now', 40),
          f('home.trendingLabel', 'See-all link', 'See all →', 40),
        ],
      },
      {
        title: 'New arrivals section',
        fields: [
          f('home.newHeading', 'Heading (H2)', 'New Arrivals', 40),
          f('home.newViewAll', 'View-all link', 'View all products →', 40),
        ],
      },
      {
        title: 'Collection banner (full-width photo band)',
        fields: [
          f('home.bannerEyebrow', 'Eyebrow (small label above heading)', 'Kids Winter Collection', 40),
          f('home.bannerHeading', 'Heading (H2)', 'Warm layers for little ones', 50),
          f('home.bannerText', 'Text', 'Puffer jackets, fleece sets and cosy winter wear for kids — cash on delivery across Pakistan.', 160, { multiline: true }),
          f('home.bannerButton', 'Button', 'SHOP KIDS', 20),
        ],
      },
      {
        title: 'Kids section',
        fields: [
          f('home.kidsHeading', 'Heading (H2)', 'Kids Winter Collection', 40),
          f('home.kidsLabel', 'See-all link', 'See all →', 40),
        ],
      },
      {
        title: 'Best buys section',
        fields: [
          f('home.under999Heading', 'Heading (H2)', 'Best Buys Under PKR 999', 40),
          f('home.under999Label', 'Side label', 'Small prices · Big warmth', 40),
        ],
      },
      {
        title: 'Style steals section',
        fields: [
          f('home.under1999Heading', 'Heading (H2)', 'Style Steals Under PKR 1,999', 40),
          f('home.under1999Label', 'Side label', 'Everyday favourites', 40),
        ],
      },
      {
        title: 'Under 2,999 section',
        fields: [
          f('home.under2999Heading', 'Heading (H2)', 'Under PKR 2,999', 40),
          f('home.under2999Label', 'See-all link', 'See all →', 40),
        ],
      },
      {
        title: 'Shoes section',
        fields: [
          f('home.shoesHeading', 'Heading (H2)', 'Shoes', 40),
          f('home.shoesLabel', 'See-all link', 'See all →', 40),
        ],
      },
      {
        title: "Women's collection section",
        fields: [
          f('home.womenHeading', 'Heading (H2)', "Women's Collection", 40),
          f('home.womenLabel', 'See-all link', 'See all →', 40),
        ],
      },
      {
        title: 'Full collection banner',
        fields: [
          f('home.ctaHeading', 'Heading (H2)', 'The Full Collection', 60),
          f('home.ctaText', 'Text', 'Women, men and kids — search, filter by price and sort. Cash on Delivery across Pakistan.', 160, { multiline: true }),
          f('home.ctaButton', 'Button', 'Browse All Products', 30),
        ],
      },
    ],
  },
  {
    id: 'shop',
    label: 'Shop page',
    path: '/shop',
    sections: [
      {
        title: 'Header',
        fields: [
          f('shop.eyebrow', 'Eyebrow (small label above heading)', "Ibrahim's Family Collection", 40),
          f('shop.heading', 'Heading (H1)', 'Shop All', 40),
          f('shop.intro', 'Intro paragraph', 'The full collection — women, men, kids and shoes. Cash on Delivery across Pakistan, delivery PKR 250, free on orders over PKR 5,000.', 220, { multiline: true }),
          f('shop.searchPlaceholder', 'Search box placeholder', 'Search suits, kurtas, kids wear…', 50),
          f('shop.emptyText', 'No-results text', 'No products match — try a different filter or search.', 120),
        ],
      },
    ],
  },
  {
    id: 'category',
    label: 'Category pages (Women / Men / Kids / Shoes)',
    path: '/category/women',
    sections: [
      {
        title: 'Category header',
        fields: [
          f('category.eyebrow', 'Eyebrow', '{category} Collection', 40, { hint: '{category} = Women, Men, Kids or Shoes.' }),
          f('category.womenDescription', 'Women description', 'Suits, shawls and winter wear for women — embroidered lawn, khaddar, chiffon and warm wool blends, stitched ready to wear.', 220, { multiline: true }),
          f('category.menDescription', 'Men description', 'Kurtas, shalwar kameez, sweaters, shawls and winter essentials for men — classic cuts at family-friendly prices.', 220, { multiline: true }),
          f('category.kidsDescription', 'Kids description', 'Warm, comfortable clothing for children — winter sets, kurtas, frocks and party wear in soft, easy-wash fabrics.', 220, { multiline: true }),
          f('category.shoesDescription', 'Shoes description', 'Running shoes, casual sneakers and slip-ons for the family — comfortable everyday styles in sizes EU 36–45.', 220, { multiline: true }),
          f('category.stylesLine', 'Styles line', 'Cash on Delivery', 50),
          f('category.shopAllLink', 'Shop-all link', 'Shop All →', 20),
          f('category.emptyText', 'Empty category text', 'No products in this category yet.', 80),
        ],
      },
      {
        title: 'Category preview images',
        fields: [
          img('category.womenImage', 'Women preview image', '/api/product-image/s09-tryon', { imageMaxDim: 1200, hint: 'Shown on the home page Women tile and the Women page banner. Landscape photo, at least 800px wide.' }),
          img('category.menImage', 'Men preview image', '/api/uploaded-image/up-mxoa5erl-v7axfc', { imageMaxDim: 1200, hint: 'Shown on the home page Men tile and the Men page banner. Landscape photo, at least 800px wide.' }),
          img('category.kidsImage', 'Kids preview image', '/api/product-image/c6861-tryon', { imageMaxDim: 1200, hint: 'Shown on the home page Kids tile and the Kids page banner. Landscape photo, at least 800px wide.' }),
          img('category.shoesImage', 'Shoes preview image', '/api/product-image/shoe1-black-running-tryon', { imageMaxDim: 1200, hint: 'Shown on the home page Shoes tile and the Shoes page banner. Landscape photo, at least 800px wide.' }),
        ],
      },
    ],
  },
  {
    id: 'about',
    label: 'About page',
    path: '/about',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('about.eyebrow', 'Eyebrow', 'Since 2015 · Faisalabad', 40),
          f('about.heading', 'Heading (H1)', 'Our Story', 40),
          f('about.intro', 'Intro paragraph', "Ibrahim's Family Collection is a family clothing store in Faisalabad — one store for the whole family.", 200, { multiline: true }),
        ],
      },
      {
        title: 'Story',
        fields: [
          f('about.storyHeading', 'Heading (H2)', 'A store for the whole family', 50),
          f('about.storyPara1', 'Paragraph 1', "Since 2015, Ibrahim's Family Collection has dressed families in Faisalabad — women, men, kids and shoes. Our promise has stayed the same from the beginning: quality clothing at prices that respect your budget.", 400, { multiline: true }),
          f('about.storyPara2', 'Paragraph 2', "You'll find embroidered lawn suits, kurtas, shalwar kameez, winter shawls and sweaters, kids' sets and frocks — stitched ready to wear, in sizes for the whole family.", 400, { multiline: true }),
        ],
      },
      {
        title: 'Visit card',
        fields: [
          f('about.visitHeading', 'Heading (H3)', 'Visit the Store', 30),
          f('about.visitText', 'Address and hours (one per line)', 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad, Pakistan\n10:00 AM to 8:00 PM, Monday to Saturday\nClosed on Sundays', 220, { multiline: true }),
          f('about.visitButton', 'Button', 'Get in touch', 20),
        ],
      },
      {
        title: 'How we work',
        fields: [
          f('about.howHeading', 'Heading (H2)', 'How we work', 40),
          f('about.card1Title', 'Card 1 title', 'Quality checked', 30),
          f('about.card1Text', 'Card 1 text', 'Every piece is checked before packing, so what arrives is what you would pick in the store.', 160, { multiline: true }),
          f('about.card2Title', 'Card 2 title', 'Cash on Delivery', 30),
          f('about.card2Text', 'Card 2 text', 'Shop online and pay in cash when your order arrives — anywhere in Pakistan.', 160, { multiline: true }),
          f('about.card3Title', 'Card 3 title', 'Easy exchange', 30),
          f('about.card3Text', 'Card 3 text', 'Wrong size? Exchange it in store within 7 days.', 160, { multiline: true }),
          f('about.card4Title', 'Card 4 title', 'Family prices', 30),
          f('about.card4Text', 'Card 4 text', 'Small prices, big warmth — winter sale styles up to 33% off, and best buys under PKR 999.', 160, { multiline: true }),
        ],
      },
      {
        title: 'Bottom banner',
        fields: [
          f('about.bannerHeading', 'Heading (H2)', 'Cozy. Simple. Winter.', 40),
          f('about.bannerText', 'Text', 'Browse the winter collection — new arrivals, style steals under PKR 1,999 and best buys under PKR 999.', 160, { multiline: true }),
          f('about.bannerButton', 'Button', 'Shop the Collection', 30),
        ],
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact page',
    path: '/contact',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('contact.eyebrow', 'Eyebrow', "We'd love to hear from you", 40),
          f('contact.heading', 'Heading (H1)', 'Contact Us', 40),
          f('contact.intro', 'Intro paragraph', 'Questions about a product, an order, sizes or exchange? Visit the store, call us, or send a message below.', 200, { multiline: true }),
        ],
      },
      {
        title: 'Visit column (address, phone, hours and email come from Settings)',
        fields: [
          f('contact.visitHeading', 'Heading (H2)', 'Visit the Store', 30),
          f('contact.facebookText', 'Facebook link text', 'Follow us on Facebook — 2,580 followers', 60),
          f('contact.deliveryLine', 'Delivery line', 'Cash on Delivery across Pakistan · Delivery PKR 250 · Free on orders over PKR 5,000 · 7-day exchange in store.', 180, { multiline: true }),
        ],
      },
      {
        title: 'Message form',
        fields: [
          f('contact.formHeading', 'Heading (H2)', 'Send a Message', 30),
          f('contact.nameLabel', 'Name label', 'Your name', 24),
          f('contact.namePlaceholder', 'Name placeholder', 'Your full name', 40),
          f('contact.phoneLabel', 'Phone label', 'Phone (optional)', 24),
          f('contact.phonePlaceholder', 'Phone placeholder', '03XX-XXXXXXX', 24),
          f('contact.messageLabel', 'Message label', 'Message', 24),
          f('contact.messagePlaceholder', 'Message placeholder', 'Ask about a product, an order, sizes, exchange…', 60),
          f('contact.sendButton', 'Send button', 'Send Message', 20),
        ],
      },
    ],
  },
  {
    id: 'faq',
    label: 'FAQ page',
    path: '/faq',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('faq.eyebrow', 'Eyebrow', "Ibrahim's Family Collection", 40),
          f('faq.heading', 'Heading (H1)', 'Frequently Asked Questions', 50),
          f('faq.intro', 'Intro paragraph', 'Delivery, payment, tracking, exchanges and sizing — answered plainly.', 160, { multiline: true }),
        ],
      },
      {
        title: 'Questions and answers',
        fields: [
          f('faq.q1', 'Question 1', 'How much is delivery?', 90),
          f('faq.a1', 'Answer 1', 'Delivery is PKR 250 anywhere in Pakistan, and free on orders over PKR 5,000. Full details are on the [Shipping & Delivery page](/shipping).', 600, { multiline: true, hint: LINK_HINT }),
          f('faq.q2', 'Question 2', 'Do you take Cash on Delivery?', 90),
          f('faq.a2', 'Answer 2', 'Yes — Cash on Delivery (COD) is our only payment method. You pay in cash when your order arrives. We do not accept cards, bank transfers or mobile wallets online.', 600, { multiline: true, hint: LINK_HINT }),
          f('faq.q3', 'Question 3', 'How do I track my order?', 90),
          f('faq.a3', 'Answer 3', 'Keep the order ID you received when you placed your order, then enter it on the [Track Your Order page](/track) to see its status. If you have lost your order ID, call the store on [0321-0066789](tel:03210066789) and we will look it up for you.', 600, { multiline: true, hint: LINK_HINT }),
          f('faq.q4', 'Question 4', 'What is your exchange policy?', 90),
          f('faq.a4', 'Answer 4', 'Wrong size or a faulty item can be exchanged in the store within 7 days of receiving it. Bring the item — unworn and unwashed — with your order ID to ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad. There are no cash refunds on COD orders; exchanges are for another item or store credit. See the [Returns & Exchanges page](/returns).', 700, { multiline: true, hint: LINK_HINT }),
          f('faq.q5', 'Question 5', 'How do I choose the right size?', 90),
          f('faq.a5', 'Answer 5', 'Trousers come in waist sizes 28–36 inches; suits and kurtas in S, M, L and XL; kids wear by age (2–3Y to 8–9Y); shawls and dupattas are one size. The [Size Guide](/size-guide) explains how to measure, and if you are still unsure, call us on [0321-0066789](tel:03210066789).', 700, { multiline: true, hint: LINK_HINT }),
          f('faq.q6', 'Question 6', 'What payment methods do you accept?', 90),
          f('faq.a6', 'Answer 6', 'Cash on Delivery only — pay in cash when your order arrives. No advance payment is needed.', 600, { multiline: true, hint: LINK_HINT }),
          f('faq.q7', 'Question 7', 'Where is the store, and when is it open?', 90),
          f('faq.a7', 'Answer 7', 'ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad. Open 10am–8pm, Monday to Saturday, closed on Sundays. Phone [0321-0066789](tel:03210066789), email [info@ibrahimsfc.com](mailto:info@ibrahimsfc.com). You can also message us on Facebook — [facebook.com/ibrahimsfc.official](https://www.facebook.com/ibrahimsfc.official/).', 700, { multiline: true, hint: LINK_HINT }),
        ],
      },
      {
        title: 'Bottom banner',
        fields: [
          f('faq.bannerHeading', 'Heading (H2)', 'Still have a question?', 40),
          f('faq.bannerText', 'Text', 'Call 0321-0066789 or write to info@ibrahimsfc.com — 10am–8pm, Monday to Saturday.', 140, { multiline: true }),
          f('faq.bannerButton', 'Button', 'Contact the store', 24),
        ],
      },
    ],
  },
  {
    id: 'size-guide',
    label: 'Size Guide page',
    path: '/size-guide',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('sizeGuide.eyebrow', 'Eyebrow', 'Find your fit', 40),
          f('sizeGuide.heading', 'Heading (H1)', 'Size Guide', 40),
          f('sizeGuide.intro', 'Intro paragraph', 'Every size we stock, and how to measure yourself before you order.', 160, { multiline: true }),
        ],
      },
      {
        title: 'Sizes table',
        fields: [
          f('sizeGuide.tableHeading', 'Heading (H2)', 'Sizes in the collection', 40),
          f('sizeGuide.tableIntro', 'Intro', 'Only the sizes listed below exist in our collection. The size list on each [product page](/shop) shows exactly which sizes that item comes in.', 300, { multiline: true, hint: LINK_HINT }),
          f('sizeGuide.row1Item', 'Row 1 item', "Men's trousers", 40),
          f('sizeGuide.row1Sizes', 'Row 1 sizes', '28, 30, 32, 34, 36', 40),
          f('sizeGuide.row1Notes', 'Row 1 notes', "Waist size in inches. The Men's Fleece Cargo Trousers come in all five waist sizes.", 220, { multiline: true }),
          f('sizeGuide.row2Item', 'Row 2 item', 'Suits, kurtas & shalwar kameez', 40),
          f('sizeGuide.row2Sizes', 'Row 2 sizes', 'S, M, L, XL', 40),
          f('sizeGuide.row2Notes', 'Row 2 notes', "Women's suits, men's kurtas and shalwar kameez. Some styles run S–L only — the size list on each product page is the final word.", 220, { multiline: true }),
          f('sizeGuide.row3Item', 'Row 3 item', 'Sweaters, jackets & tops', 40),
          f('sizeGuide.row3Sizes', 'Row 3 sizes', 'S, M, L, XL', 40),
          f('sizeGuide.row3Notes', 'Row 3 notes', 'Most styles run S–XL; some winter sweaters and jackets start at M. Check the product page.', 220, { multiline: true }),
          f('sizeGuide.row4Item', 'Row 4 item', 'Kids wear', 40),
          f('sizeGuide.row4Sizes', 'Row 4 sizes', '2–3Y, 4–5Y, 6–7Y, 8–9Y', 40),
          f('sizeGuide.row4Notes', 'Row 4 notes', 'Sizes are by age. Some styles run 2–3Y to 6–7Y only — the size list on each product page is the final word.', 220, { multiline: true }),
          f('sizeGuide.row5Item', 'Row 5 item', 'Shawls & dupattas', 40),
          f('sizeGuide.row5Sizes', 'Row 5 sizes', 'One Size', 40),
          f('sizeGuide.row5Notes', 'Row 5 notes', 'Shawls and dupattas are one size, made to fit everyone.', 220, { multiline: true }),
          f('sizeGuide.row6Item', 'Row 6 item', 'Shoes', 40),
          f('sizeGuide.row6Sizes', 'Row 6 sizes', 'EU 36–45', 40),
          f('sizeGuide.row6Notes', 'Row 6 notes', 'European sizes. Running shoes run 40–45, casual shoes 40–44, slip-ons 36–41 — the size list on each product page is the final word.', 220, { multiline: true }),
        ],
      },
      {
        title: 'How to measure',
        fields: [
          f('sizeGuide.measureHeading', 'Heading (H2)', 'How to measure', 40),
          f('sizeGuide.measureWaist', 'Waist paragraph', '**Waist (trousers):** measure around your natural waistline, over the clothes you would normally wear with the trousers, with the tape level and not pulled tight. Match the number to the waist size — 28, 30, 32, 34 or 36 inches.', 500, { multiline: true, hint: LINK_HINT }),
          f('sizeGuide.measureChest', 'Chest paragraph', '**Chest (suits, kurtas, sweaters):** measure around the fullest part of your chest, with your arms relaxed at your sides and the tape level. If you are between sizes, choose the larger size — our kurtas and kurtas are cut for a comfortable fit.', 500, { multiline: true, hint: LINK_HINT }),
          f('sizeGuide.measureKids', 'Kids paragraph', '**Kids (by age):** choose the age range your child is in now. If your child is between two ranges, or tall for their age, choose the larger size.', 400, { multiline: true, hint: LINK_HINT }),
          f('sizeGuide.measureShoes', 'Shoes paragraph', '**Shoes (EU sizes):** if you know your UK or US size, match it to the EU number — EU 40 is about UK 6 / US 7, EU 42 about UK 8 / US 9, EU 44 about UK 10 / US 11. If you are between two sizes, choose the larger one.', 500, { multiline: true, hint: LINK_HINT }),
          f('sizeGuide.unsureHeading', 'Still unsure heading (H2)', 'Still unsure?', 40),
          f('sizeGuide.unsureText', 'Still unsure text', 'Call the store on [0321-0066789](tel:03210066789) (10am–8pm, Monday to Saturday) and we will help you pick the right size. And if it still does not fit, you can exchange it in store within 7 days — see the [Returns & Exchanges page](/returns).', 500, { multiline: true, hint: LINK_HINT }),
          f('sizeGuide.shopButton', 'Button 1', 'Shop the collection', 30),
          f('sizeGuide.exchangeButton', 'Button 2', 'Exchange policy', 30),
        ],
      },
    ],
  },
  {
    id: 'sale',
    label: 'Winter Sale page',
    path: '/sale',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('sale.eyebrow', 'Eyebrow', 'Winter Sale', 40),
          f('sale.heading', 'Heading (H1)', 'Winter Sale', 40),
          f('sale.intro', 'Intro paragraph', 'Styles on sale, sorted by the biggest saving first — up to {saving} off the {product}. Cash on Delivery across Pakistan, delivery PKR 250, free over PKR 5,000.', 260, { multiline: true, hint: '{saving} = biggest saving · {product} = that product name.' }),
        ],
      },
      {
        title: 'Below the products',
        fields: [
          f('sale.emptyText', 'No sale styles text', 'No sale styles right now — please check back, or [browse the full collection](/shop).', 200, { multiline: true, hint: LINK_HINT }),
          f('sale.note', 'Note paragraph', "The Men's Fleece Cargo Trousers (PKR 2,199) is our in-stock style; other styles shown are samples — call the store on [0321-0066789](tel:03210066789) to confirm availability before ordering. Wrong size? Exchange it in store within 7 days — see the [Returns & Exchanges page](/returns).", 500, { multiline: true, hint: LINK_HINT }),
          f('sale.newButton', 'Button 1', "See what's new", 24),
          f('sale.shopButton', 'Button 2', 'Shop all', 20),
        ],
      },
    ],
  },
  {
    id: 'new-arrivals',
    label: 'New Arrivals page',
    path: '/new-arrivals',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('newArrivals.eyebrow', 'Eyebrow', 'Fresh for winter', 40),
          f('newArrivals.heading', 'Heading (H1)', 'New Arrivals', 40),
          f('newArrivals.intro', 'Intro paragraph', 'Our collection is updated for winter — the latest styles for the whole family, newest first. Cash on Delivery across Pakistan, delivery PKR 250, free over PKR 5,000.', 260, { multiline: true }),
        ],
      },
      {
        title: 'Below the products',
        fields: [
          f('newArrivals.emptyText', 'Nothing new text', 'Nothing new just now — please check back, or [browse the full collection](/shop).', 200, { multiline: true, hint: LINK_HINT }),
          f('newArrivals.note', 'Note paragraph', "The Men's Fleece Cargo Trousers (PKR 2,199) is our in-stock style; other styles shown are samples — call the store on [0321-0066789](tel:03210066789) to confirm availability before ordering. Not sure about a size? See the [Size Guide](/size-guide).", 500, { multiline: true, hint: LINK_HINT }),
          f('newArrivals.saleButton', 'Button 1', 'Shop the Winter Sale', 30),
          f('newArrivals.shopButton', 'Button 2', 'Shop all', 20),
        ],
      },
    ],
  },
  {
    id: 'shipping',
    label: 'Shipping & Delivery page',
    path: '/shipping',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('shipping.eyebrow', 'Eyebrow', 'Cash on Delivery · All Pakistan', 40),
          f('shipping.heading', 'Heading (H1)', 'Shipping & Delivery', 40),
          f('shipping.intro', 'Intro paragraph', 'We deliver to homes across Pakistan — and you only pay when your order arrives.', 180, { multiline: true }),
        ],
      },
      {
        title: 'Cards',
        fields: [
          f('shipping.card1Title', 'Card 1 title', 'Delivery charges', 30),
          f('shipping.card1Text', 'Card 1 text', 'Delivery is PKR 250 anywhere in Pakistan. Orders over PKR 5,000 are delivered free.', 180, { multiline: true }),
          f('shipping.card2Title', 'Card 2 title', 'Cash on Delivery', 30),
          f('shipping.card2Text', 'Card 2 text', 'Pay in cash when your order arrives. No advance payment, no card needed.', 180, { multiline: true }),
          f('shipping.card3Title', 'Card 3 title', 'Nationwide', 30),
          f('shipping.card3Text', 'Card 3 text', 'We deliver across Pakistan by courier — Faisalabad, Lahore, Islamabad, Karachi and beyond.', 180, { multiline: true }),
        ],
      },
      {
        title: 'Details',
        fields: [
          f('shipping.howHeading', 'Heading 1 (H2)', 'How delivery works', 40),
          f('shipping.howText', 'Paragraph 1', 'After you place your order, we may call you to confirm it. Your order is then packed at the store and handed to our courier for delivery. You can follow it with your order ID on the [Track Your Order page](/track).', 500, { multiline: true, hint: LINK_HINT }),
          f('shipping.addressHeading', 'Heading 2 (H2)', 'Give a complete address', 40),
          f('shipping.addressText', 'Paragraph 2', 'Please write your full delivery address — house number, street, area and city — and a phone number where the courier can reach you. An incomplete address is the most common reason a delivery is delayed. If your address changes after ordering, call the store as soon as you can.', 600, { multiline: true, hint: LINK_HINT }),
          f('shipping.questionsHeading', 'Heading 3 (H2)', 'Questions about your delivery?', 40),
          f('shipping.questionsText', 'Paragraph 3', 'Call the store on [0321-0066789](tel:03210066789) (10am–8pm, Monday to Saturday) or email [info@ibrahimsfc.com](mailto:info@ibrahimsfc.com) — and keep your order ID ready so we can find your order quickly. You can also visit us at ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad.', 600, { multiline: true, hint: LINK_HINT }),
          f('shipping.trackButton', 'Button 1', 'Track your order', 30),
          f('shipping.shopButton', 'Button 2', 'Shop the collection', 30),
        ],
      },
    ],
  },
  {
    id: 'returns',
    label: 'Returns & Exchanges page',
    path: '/returns',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('returns.eyebrow', 'Eyebrow', '7-day exchange · In store', 40),
          f('returns.heading', 'Heading (H1)', 'Returns & Exchanges', 40),
          f('returns.intro', 'Intro paragraph', 'Wrong size or a faulty piece? Bring it back to the store within 7 days and we will sort it out.', 180, { multiline: true }),
        ],
      },
      {
        title: 'Policy',
        fields: [
          f('returns.exchangeHeading', 'Heading 1 (H2)', '7-day in-store exchange', 40),
          f('returns.exchangeText', 'Paragraph 1', "You have 7 days from receiving your order to exchange an item for the wrong size or a fault. Exchanges are done in the store — bring the item to Ibrahim's Family Collection, ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad (open 10am–8pm, Monday to Saturday, closed on Sundays), together with your order ID.", 600, { multiline: true, hint: LINK_HINT }),
          f('returns.conditionHeading', 'Heading 2 (H2)', 'Condition', 40),
          f('returns.conditionText', 'Paragraph 2', 'Items must be unworn and unwashed, in the same condition they arrived in. We cannot exchange items that have been worn, washed or altered.', 400, { multiline: true, hint: LINK_HINT }),
          f('returns.faultyHeading', 'Heading 3 (H2)', 'Faulty items', 40),
          f('returns.faultyText', 'Paragraph 3', 'If an item arrives faulty — a stitching fault, a stain, or damage in delivery — bring it to the store with your order ID and we will exchange it for the same item or, if it is out of stock, for another item of the same value or store credit.', 500, { multiline: true, hint: LINK_HINT }),
          f('returns.refundHeading', 'Heading 4 (H2)', 'No cash refunds', 40),
          f('returns.refundText', 'Paragraph 4', 'Because all orders are Cash on Delivery, there are no cash refunds. Exchanges are for another item or for store credit to use in the store.', 400, { multiline: true, hint: LINK_HINT }),
          f('returns.sizeHeading', 'Heading 5 (H2)', 'Not sure about a size?', 40),
          f('returns.sizeText', 'Paragraph 5', 'Check the [Size Guide](/size-guide) before ordering, or call the store on [0321-0066789](tel:03210066789) and we will help you pick the right size. For delivery questions, see the [Shipping & Delivery page](/shipping).', 500, { multiline: true, hint: LINK_HINT }),
          f('returns.sizeButton', 'Button 1', 'Check the size guide', 30),
          f('returns.contactButton', 'Button 2', 'Contact the store', 30),
        ],
      },
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy Policy page',
    path: '/privacy',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('privacy.eyebrow', 'Eyebrow', "Ibrahim's Family Collection", 40),
          f('privacy.heading', 'Heading (H1)', 'Privacy Policy', 40),
          f('privacy.intro', 'Intro paragraph', 'Your details are used only to get your order to you. Nothing more.', 160, { multiline: true }),
        ],
      },
      {
        title: 'Policy',
        fields: [
          f('privacy.collectHeading', 'Heading 1 (H2)', 'What we collect', 40),
          f('privacy.collectText', 'Paragraph 1', 'When you place a Cash on Delivery order, we ask for your name, phone number and delivery address. That is all we need to pack your order, hand it to the courier and confirm delivery with you. If you contact us through the [Contact Us page](/contact), we receive whatever you write in your message.', 600, { multiline: true, hint: LINK_HINT }),
          f('privacy.cartHeading', 'Heading 2 (H2)', 'Cart and wishlist', 40),
          f('privacy.cartText', 'Paragraph 2', 'Your bag and wishlist are saved in your own browser (local storage on your device), so they are still there when you come back. They are not sent to us or stored on our servers, and they never leave your device unless you place an order.', 600, { multiline: true, hint: LINK_HINT }),
          f('privacy.useHeading', 'Heading 3 (H2)', 'How we use your details', 40),
          f('privacy.useText', 'Paragraph 3', 'Your name, phone and address are used only to fulfil your order — to confirm it, pack it, deliver it, and to contact you if there is a problem with delivery. We do not use your details for anything else, and we do not sell, rent or share your personal details with anyone except the courier delivering your order, who needs your name, phone and address to reach you.', 700, { multiline: true, hint: LINK_HINT }),
          f('privacy.questionsHeading', 'Heading 4 (H2)', 'Questions about your data', 40),
          f('privacy.questionsText', 'Paragraph 4', 'If you have a question about the details you shared with us, or you would like us to correct them, email us at [info@ibrahimsfc.com](mailto:info@ibrahimsfc.com) or call the store on [0321-0066789](tel:03210066789) (10am–8pm, Monday to Saturday). You can also visit the store at ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad.', 700, { multiline: true, hint: LINK_HINT }),
          f('privacy.termsButton', 'Button 1', 'Read the Terms of Service', 30),
          f('privacy.shopButton', 'Button 2', 'Continue shopping', 30),
          f('privacy.updated', 'Last updated line', "Last updated: November 2026. Store: Ibrahim's Family Collection, Faisalabad, Pakistan.", 140),
        ],
      },
    ],
  },
  {
    id: 'terms',
    label: 'Terms of Service page',
    path: '/terms',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('terms.eyebrow', 'Eyebrow', "Ibrahim's Family Collection", 40),
          f('terms.heading', 'Heading (H1)', 'Terms of Service', 40),
          f('terms.intro', 'Intro paragraph', 'The plain terms for ordering from our Faisalabad store and this website.', 160, { multiline: true }),
        ],
      },
      {
        title: 'Terms',
        fields: [
          f('terms.pricesHeading', 'Heading 1 (H2)', 'Prices and payment', 40),
          f('terms.pricesText', 'Paragraph 1', 'All prices on this website are in Pakistani Rupees (PKR). We accept Cash on Delivery (COD) only — you pay in cash when your order arrives. We do not accept cards, bank transfers or mobile wallets online. Delivery costs PKR 250, and is free on orders over PKR 5,000.', 600, { multiline: true, hint: LINK_HINT }),
          f('terms.confirmHeading', 'Heading 2 (H2)', 'Order confirmation', 40),
          f('terms.confirmText', 'Paragraph 2', 'When you place an order you receive an order ID — keep it safe, it is how you [track your order](/track). We may call you on the phone number you gave to confirm your order and address before packing. If we cannot reach you, your order may be delayed or cancelled.', 600, { multiline: true, hint: LINK_HINT }),
          f('terms.stockHeading', 'Heading 3 (H2)', 'Stock', 40),
          f('terms.stockText', 'Paragraph 3', 'Stock shown on the website is what the store has on hand. If an item sells out between your order and packing, we will call you to offer a replacement size or colour, or to cancel that item from your order.', 500, { multiline: true, hint: LINK_HINT }),
          f('terms.exchangeHeading', 'Heading 4 (H2)', 'Exchange', 40),
          f('terms.exchangeText', 'Paragraph 4', 'Wrong size or a faulty item? Bring it to the store within 7 days of receiving it, with your order ID, and we will exchange it. Items must be unworn and unwashed. There are no cash refunds on Cash on Delivery orders — exchanges are for another item or store credit. Full details are on our [Returns & Exchanges page](/returns).', 700, { multiline: true, hint: LINK_HINT }),
          f('terms.cancelHeading', 'Heading 5 (H2)', 'Our right to cancel', 40),
          f('terms.cancelText', 'Paragraph 5', 'We may cancel an order if the item is out of stock, the delivery address is incomplete or cannot be delivered to, or we cannot confirm the order with you. If we cancel, you owe nothing — no payment is taken before delivery.', 500, { multiline: true, hint: LINK_HINT }),
          f('terms.storeHeading', 'Heading 6 (H2)', 'The store', 40),
          f('terms.storeText', 'Paragraph 6', "Ibrahim's Family Collection is a family clothing store in Faisalabad, Pakistan — ABC Road, Near Ideal Bakery, Gulfishan Colony. Open 10am–8pm, Monday to Saturday, closed on Sundays. These terms are governed by the laws of Pakistan. Questions? Call [0321-0066789](tel:03210066789) or email [info@ibrahimsfc.com](mailto:info@ibrahimsfc.com).", 700, { multiline: true, hint: LINK_HINT }),
          f('terms.shippingButton', 'Button 1', 'Delivery information', 30),
          f('terms.returnsButton', 'Button 2', 'Returns & exchanges', 30),
          f('terms.updated', 'Last updated line', "Last updated: November 2026. Store: Ibrahim's Family Collection, Faisalabad, Pakistan.", 140),
        ],
      },
    ],
  },
  {
    id: 'track',
    label: 'Track Order page',
    path: '/track',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('track.eyebrow', 'Eyebrow', 'Cash on Delivery', 40),
          f('track.heading', 'Heading (H1)', 'Track Your Order', 40),
          f('track.intro', 'Intro paragraph', 'Enter the order ID from your confirmation — it looks like IFC-ABC123.', 160, { multiline: true }),
          f('track.button', 'Track button', 'Track Order', 20),
        ],
      },
      {
        title: 'Order not found',
        fields: [
          f('track.notFoundHeading', 'Heading (H2)', 'Order not found', 40),
          f('track.notFoundText', 'Text', "We could not find an order with ID **{id}**. Please check the ID and try again. If you placed the order in a different browser, it may only be visible on the device you ordered from — and orders can be lost if the store's server restarted, because no permanent database is connected yet.", 500, { multiline: true, hint: '{id} = the order ID the customer typed. ' + LINK_HINT }),
          f('track.helpLine', 'Help line', 'Need help? Call 0321-0066789 (10 AM–8 PM, Mon–Sat).', 100),
        ],
      },
    ],
  },
  {
    id: 'checkout',
    label: 'Checkout page',
    path: '/checkout',
    sections: [
      {
        title: 'Hero',
        fields: [
          f('checkout.eyebrow', 'Eyebrow', 'Cash on Delivery', 40),
          f('checkout.heading', 'Heading (H1)', 'Checkout', 40),
          f('checkout.intro', 'Intro paragraph', 'Pay in cash when your order arrives. No online payment needed.', 160, { multiline: true }),
        ],
      },
      {
        title: 'Delivery form',
        fields: [
          f('checkout.formHeading', 'Heading (H2)', 'Delivery Details', 40),
          f('checkout.nameLabel', 'Name label', 'Full name', 24),
          f('checkout.namePlaceholder', 'Name placeholder', 'Your full name', 40),
          f('checkout.phoneLabel', 'Phone label', 'Phone', 24),
          f('checkout.phonePlaceholder', 'Phone placeholder', '03XX-XXXXXXX', 24),
          f('checkout.addressLabel', 'Address label', 'Delivery address', 24),
          f('checkout.addressPlaceholder', 'Address placeholder', 'House, street, area', 40),
          f('checkout.cityLabel', 'City label', 'City', 24),
          f('checkout.cityPlaceholder', 'City placeholder', 'Faisalabad', 40),
          f('checkout.codNote', 'COD note', 'Cash on Delivery only. Delivery {fee} — free on orders over {threshold}.', 140, { multiline: true, hint: '{fee} = delivery charge · {threshold} = free-delivery amount.' }),
        ],
      },
      {
        title: 'Order summary',
        fields: [
          f('checkout.summaryHeading', 'Heading (H2)', 'Order Summary', 40),
          f('checkout.questionsLine', 'Questions line', 'Questions? Call 0321-0066789 (10 AM–8 PM, Mon–Sat).', 100),
        ],
      },
      {
        title: 'Empty bag and success',
        fields: [
          f('checkout.emptyText', 'Empty bag text', 'Your bag is empty — there is nothing to check out yet.', 120),
          f('checkout.emptyButton', 'Empty bag button', 'Browse the shop', 24),
          f('checkout.successHeading', 'Success heading (H2)', 'Order placed — thank you!', 50),
          f('checkout.successText', 'Success text', 'Your order **{orderId}** is confirmed. Please keep **{total}** ready — you will pay in cash when it arrives.', 300, { multiline: true, hint: '{orderId} and {total} are filled in from the order. ' + LINK_HINT }),
          f('checkout.trackButton', 'Track button', 'Track This Order', 24),
          f('checkout.continueButton', 'Continue button', 'Continue Shopping', 24),
        ],
      },
    ],
  },
  {
    id: 'wishlist',
    label: 'Wishlist page',
    path: '/wishlist',
    sections: [
      {
        title: 'Header',
        fields: [
          f('wishlist.eyebrow', 'Eyebrow', 'Saved for later', 40),
          f('wishlist.heading', 'Heading (H1)', 'Your Wishlist', 40),
          f('wishlist.intro', 'Intro line', '{count} {itemWord} saved · Saved on this device, so you can come back to them any time.', 140, { multiline: true, hint: '{count} = saved items · {itemWord} = item/items.' }),
          f('wishlist.loadingText', 'Loading text', 'Loading your wishlist…', 40),
          f('wishlist.emptyText', 'Empty text', 'Your wishlist is empty. Tap the heart on any product to save it here.', 140, { multiline: true }),
          f('wishlist.emptyButton', 'Empty button', 'Browse the shop', 24),
        ],
      },
    ],
  },
  {
    id: 'site',
    label: 'Header, footer & bag (every page)',
    path: '/',
    sections: [
      {
        title: 'Header',
        fields: [
          img('site.logoImage', 'Logo image', '/logo.png?v=20261222c', { imageMaxDim: 600, keepPng: true, hint: 'Shown in the header and footer. A transparent PNG works best.' }),
          f('site.announcement', 'Announcement bar (top strip)', 'Winter Sale is on — up to {discount}% off selected styles · Cash on Delivery across Pakistan', 120, { hint: '{discount} = biggest sale % right now.' }),
          f('site.searchPlaceholder', 'Search box placeholder', 'Search suits, kurtas, kids wear…', 50),
          f('site.bagLabel', 'Bag button label', 'Bag', 14),
        ],
      },
      {
        title: 'Navigation labels',
        fields: [
          f('site.navHome', 'Home', 'Home', 14),
          f('site.navShop', 'Shop', 'Shop', 14),
          f('site.navWomen', 'Women', 'Women', 14),
          f('site.navMen', 'Men', 'Men', 14),
          f('site.navKids', 'Kids', 'Kids', 14),
          f('site.navShoes', 'Shoes', 'Shoes', 14),
          f('site.navAbout', 'About', 'About', 14),
          f('site.navContact', 'Contact', 'Contact', 14),
          f('site.navTrack', 'Track Order', 'Track Order', 16),
          f('site.navSale', 'Sale', 'Sale', 14),
          f('site.navNew', 'New Arrivals', 'New Arrivals', 16),
        ],
      },
      {
        title: 'Bag drawer',
        fields: [
          f('site.bagHeading', 'Heading', 'Your Bag ({count})', 30, { hint: '{count} = items in the bag.' }),
          f('site.bagEmpty', 'Empty bag text', 'Your bag is empty. Add something cosy from the collection.', 120),
          f('site.bagCheckout', 'Checkout button', 'Checkout — Cash on Delivery', 36),
          f('site.bagContinue', 'Continue button', 'Continue Shopping', 24),
        ],
      },
      {
        title: 'Footer trust row',
        fields: [
          f('site.trust1', 'Trust item 1', 'Cash on Delivery across Pakistan', 40),
          f('site.trust2', 'Trust item 2', 'Free delivery over PKR 5,000', 40),
          f('site.trust3', 'Trust item 3', '7-day in-store exchange', 40),
          f('site.trust4', 'Trust item 4', 'Since 2015, Faisalabad', 40),
        ],
      },
      {
        title: 'Footer columns',
        fields: [
          f('site.footerTagline', 'Tagline under logo', 'Family clothing for Men, Women and Kids — serving Faisalabad since 2015.', 120, { multiline: true }),
          f('site.footerAboutLink', 'About link', 'About Us', 24),
          f('site.footerFacebookText', 'Facebook link text', 'Follow us — 2,580 followers', 40),
          f('site.footerShopHeading', 'Shop column heading', 'Shop', 20),
          f('site.footerShopAll', 'Shop All link', 'Shop All', 24),
          f('site.footerWomen', 'Women link', 'Women', 24),
          f('site.footerMen', 'Men link', 'Men', 24),
          f('site.footerKids', 'Kids link', 'Kids', 24),
          f('site.footerSale', 'Winter Sale link', 'Winter Sale', 24),
          f('site.footerNewArrivals', 'New Arrivals link', 'New Arrivals', 24),
          f('site.footerHelpHeading', 'Help column heading', 'Help', 20),
          f('site.footerTrack', 'Track link', 'Track Your Order', 28),
          f('site.footerContact', 'Contact link', 'Contact Us', 24),
          f('site.footerWishlist', 'Wishlist link', 'Your Wishlist', 24),
          f('site.footerFaq', 'FAQ link', 'FAQ', 24),
          f('site.footerSizeGuide', 'Size Guide link', 'Size Guide', 24),
          f('site.footerShipping', 'Shipping link', 'Shipping & Delivery', 28),
          f('site.footerReturns', 'Returns link', 'Returns & Exchanges', 28),
          f('site.footerVisitHeading', 'Visit column heading', 'Visit the Store', 24),
        ],
      },
      {
        title: 'Footer bottom',
        fields: [
          f('site.footerBottom', 'Bottom line', "© {year} Ibrahim's Family Collection · ibrahims.store · Stitched with care in Faisalabad", 120, { hint: '{year} = current year.' }),
          f('site.footerPrivacy', 'Privacy link', 'Privacy Policy', 24),
          f('site.footerTerms', 'Terms link', 'Terms of Service', 24),
        ],
      },
    ],
  },
];


/**
 * Meta Tags (owner order 2026-12-20): every page listed in the Content
 * tab gets a "Meta Tags" box with editable meta title + meta description.
 * Defaults are the metadata each page already shipped with; saving empty
 * or back to the default clears the override like every other field.
 * Pages read these via getPageMetadata() in lib/store.ts (category pages
 * fill {category} / {categoryDescription} per category). The 'site'
 * entry is the sitewide default used by the root layout for any page
 * without its own metadata.
 */
const META_DEFAULTS: Record<string, { title: string; description: string; hint?: string }> = {
  home: {
    title: "Ibrahim's Family Collection — Family Clothing, Faisalabad",
    description:
      "Ibrahim's Family Collection — clothing and shoes for Men, Women and Kids in Faisalabad since 2015. Winter sale up to 33% off, Cash on Delivery across Pakistan.",
  },
  shop: {
    title: 'Shop All',
    description:
      "Shop clothing and shoes for Men, Women and Kids at Ibrahim's Family Collection, Faisalabad — winter wear, suits, kurtas and sneakers, Cash on Delivery across Pakistan.",
  },
  category: {
    title: '{category} Clothing',
    description:
      "{category} Clothing at Ibrahim's Family Collection, Faisalabad — {categoryDescription} Cash on Delivery across Pakistan.",
    hint: '{category} = Women, Men, Kids or Shoes · {categoryDescription} = that category\'s description above. One box covers all four category pages.',
  },
  about: {
    title: 'About Us',
    description:
      "Ibrahim's Family Collection — a family clothing and shoes store in Faisalabad since 2015. One store for Men, Women and Kids, Cash on Delivery across Pakistan.",
  },
  contact: {
    title: 'Contact Us',
    description:
      "Contact Ibrahim's Family Collection, ABC Road, Near Ideal Bakery, Gulfishan Colony, Faisalabad. Call or WhatsApp 0321-0066789, email info@ibrahimsfc.com. Open 10 AM–8 PM, Monday to Saturday.",
  },
  faq: {
    title: 'Frequently Asked Questions',
    description:
      "Answers about Ibrahim's Family Collection — delivery charges, Cash on Delivery, tracking your order, exchanges, sizing and how to contact the Faisalabad store.",
  },
  'size-guide': {
    title: 'Size Guide',
    description:
      "Size guide for Ibrahim's Family Collection — trousers waist 28–36 inches, suits and kurtas S–XL, kids 2–3Y to 8–9Y, shoes EU 36–45, plus how to measure.",
  },
  sale: {
    title: 'Winter Sale',
    description:
      "Winter Sale at Ibrahim's Family Collection, Faisalabad — discounted suits, kurtas, kids wear and winter essentials, Cash on Delivery across Pakistan.",
  },
  'new-arrivals': {
    title: 'New Arrivals',
    description:
      "New arrivals at Ibrahim's Family Collection, Faisalabad — the latest winter styles for Men, Women and Kids, Cash on Delivery across Pakistan.",
  },
  shipping: {
    title: 'Shipping & Delivery',
    description:
      "Nationwide Cash on Delivery across Pakistan from Ibrahim's Family Collection, Faisalabad. Delivery PKR 250, free on orders over PKR 5,000.",
  },
  returns: {
    title: 'Returns & Exchanges',
    description:
      "7-day in-store exchange at Ibrahim's Family Collection, Faisalabad — wrong size or faulty item, unworn and unwashed, with your order ID. Exchange or store credit, no cash refunds on COD orders.",
  },
  privacy: {
    title: 'Privacy Policy',
    description:
      "How Ibrahim's Family Collection uses your name, phone and address to fulfil Cash on Delivery orders — and nothing else. No data is sold.",
  },
  terms: {
    title: 'Terms of Service',
    description:
      "Terms for shopping at Ibrahim's Family Collection, Faisalabad — prices in PKR, Cash on Delivery, order confirmation, stock and 7-day in-store exchange.",
  },
  track: {
    title: 'Track Your Order',
    description:
      "Track your Ibrahim's Family Collection order with your order ID and phone number.",
  },
  checkout: {
    title: 'Checkout',
    description:
      "Checkout at Ibrahim's Family Collection — Cash on Delivery across Pakistan, delivery PKR 250, free on orders over PKR 5,000.",
  },
  wishlist: {
    title: 'Your Wishlist',
    description: "Your saved items at Ibrahim's Family Collection.",
  },
  site: {
    title: "Ibrahim's Family Collection — Family Clothing, Faisalabad",
    description:
      "Ibrahim's Family Collection — clothing and shoes for Men, Women and Kids in Faisalabad since 2015. Cash on Delivery across Pakistan.",
    hint: 'Sitewide default meta tags — used on any page that does not set its own.',
  },
};

for (const page of CONTENT_PAGES) {
  const meta = META_DEFAULTS[page.id];
  if (!meta) continue;
  // Field-key prefix of this page (home, shop, sizeGuide, newArrivals, …).
  const prefix = page.sections[0].fields[0].key.split('.')[0];
  page.sections.push({
    title: 'Meta Tags',
    fields: [
      f(`${prefix}.metaTitle`, 'Meta title (browser tab / Google heading)', meta.title, 120, {
        hint: meta.hint ?? 'Shown in the browser tab and as the Google result heading. The store name is added after it on most pages.',
      }),
      f(`${prefix}.metaDescription`, 'Meta description (Google / share preview text)', meta.description, 320, {
        multiline: true,
        hint: 'Shown under the heading in Google results and when the page link is shared. Around 150 characters displays best.',
      }),
    ],
  });
}

/** key -> field definition, for validation and defaults. */
export const CONTENT_FIELDS: Record<string, ContentField> = {};
for (const page of CONTENT_PAGES) {
  for (const section of page.sections) {
    for (const field of section.fields) {
      CONTENT_FIELDS[field.key] = field;
    }
  }
}

export const CONTENT_DEFAULTS: Record<string, string> = {};
for (const [key, field] of Object.entries(CONTENT_FIELDS)) {
  CONTENT_DEFAULTS[key] = field.default;
}

/** Look up a field's current text: saved override wins, else the default. */
export function contentValue(overrides: Record<string, string>, key: string): string {
  const v = overrides[key];
  if (typeof v === 'string' && v.trim() !== '') return v;
  return CONTENT_DEFAULTS[key] ?? '';
}

/** Replace {placeholders} with values; unknown placeholders are left as-is. */
export function fillTemplate(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, name: string) =>
    name in vars ? String(vars[name]) : m,
  );
}
