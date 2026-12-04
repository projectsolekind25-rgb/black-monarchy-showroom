# Black Monarchy Showroom

Project: Black Monarchy — editorial fashion e-commerce site



Black Monarchy is a South African clothing brand (Instagram: @blackmonarchy_sa). Current collection: EXODUS COLLECTION 24/25. Build a collection-based, editorial fashion website — this should feel like browsing a fashion brand's digital showroom, not an online catalogue.



SUPABASE — IMPORTANT

Connect to my existing Supabase project at [your project URL] — do not create a new Supabase project. Use the schema already set up there (products, categories, collections as proper foreign-key relations, RLS policies, and an is_admin flag / admins table for gating the dashboard).



DESIGN SYSTEM (apply across the entire site)



Typography

- Never use Inter, Roboto, Poppins, Open Sans, Montserrat, Space Grotesk, or system defaults

- One bold display font + one clean text font, max two families

- Display options: Clash Display, Cabinet Grotesk, Satoshi, General Sans, Bricolage Grotesque, Syne, Unbounded

- Text options: Instrument Sans, Switzer, Geist

- Big, confident headlines — heavy weight, tight tracking (-0.02em to -0.04em), tight line height. Small body text with generous spacing

- Self-host fonts, preload them, font-display: swap, no layout shift



Feel — Apple, not Android

- Smooth, instant, precise, like iPhone/MacBook. No Material Design: no ripple effects, no heavy drop shadows, no floating action buttons

- Continuous rounded corners, soft blur (backdrop-filter), thin borders, iOS-style bottom sheets

- Animate only transform and opacity, spring easing cubic-bezier(0.32, 0.72, 0, 1), 60fps or cut it

- Instant interaction response, subtle press states (scale 0.97). Respect prefers-reduced-motion



Performance

- Code-split routes, lazy-load images, WebP/AVIF with set dimensions

- No heavy animation/UI libraries where CSS can do it. Target Lighthouse 95+ on mobile



Reference level of craft: apple.com, linear.app, stripe.com, vercel.com, arc.net, nothing.tech



SITE STRUCTURE



1. Homepage

Full-bleed hero image/video slot, minimal branding overlay, one CTA button ("Shop Current Collection") linking to the active collection. No product grid here.



2. Shop — three category destinations

Men's Wear / Women's Wear / Accessories, each with its own hero treatment and accent so they feel distinct within one shared layout system. Collections (e.g. EXODUS COLLECTION 24/25) live inside each category — a collection filtered under Men's only ever shows Men's products from that collection, never cross-category. Product grid: large imagery, name + price only.



3. About / Brand Story

Editorial long-form layout, brand story copy, embedded YouTube video or button linking to the brand's channel.



NAVIGATION

Home, Shop (Men's/Women's/Accessories → collections), About, Profile, Wishlist. Mobile gets a condensed nav — iOS-style bottom tab bar, not a hamburger copy-pasted from desktop.



FOOTER

Instagram (@blackmonarchy_sa), TikTok ([TikTok handle]), WhatsApp ([WhatsApp number/link]) icons only. No newsletter box, no clutter.



WISHLIST & PROFILE

Supabase-authenticated users can save products to a wishlist. Profile page shows order history and saved wishlist.



RESPONSIVE BEHAVIOR

Three real breakpoints — mobile, tablet, desktop — each deliberately designed, not scaled. Continuous natural scroll throughout the whole site. No scroll-snap, no forced pagination. Each section is generously sized and visually distinct, but the page scrolls normally.



ADMIN DASHBOARD

Same app, same Supabase project — not separate infrastructure. Route /admin, left out of the main nav, gated by the is_admin flag / admins table via Supabase auth + RLS, so only an authenticated admin can reach it or hit its write operations. Full CRUD for products (images, price, sizes, stock), collections, categories, homepage hero content, and order management.



IMAGES — CRITICAL

Do not generate, source, or insert any placeholder, stock, or AI-generated imagery anywhere in this build. Leave clean, correctly-sized empty image slots at every image area (homepage hero, category heroes, product cards, about section) — real brand photography will be added manually afterward.



DATA MODEL

Give products real relational fields for category and collection, not tags — this is what makes "a collection only shows its own category's products" actually work. Leave the schema room to add a payment gateway (PayFast & payflex) later without restructuring.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c4b4b774-345d-4d83-a60a-fd6423b2be79).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

## GitHub Pages showcase

In GitHub, open **Settings → Pages → Build and deployment → Source** and select
**GitHub Actions** (not “Deploy from a branch”). The **Deploy storefront to GitHub
Pages** workflow runs on pushes to `main`, or manually from **Actions → Run workflow**.
After it finishes, the live URL appears in **Settings → Pages** and the
`github-pages` deployment. Add that URL to the repository's **About → Website**.

The workflow obtains the correct repository prefix automatically, builds a static
application shell, downloads the existing uploaded photography/logos into the
deployment artifact, and uploads only `dist/pages`. The download requires the
existing asset URLs to remain accessible when the workflow runs; already deployed
media is served by GitHub independently. `404.html` loads the same shell
for direct product/collection URLs and refreshes; GitHub still returns HTTP 404
for these fallback requests, although the page renders normally. This is a
storefront showcase, not live checkout or account functionality. Shared links
do not have server-rendered per-product previews in this mode.

The ordinary build remains unchanged for later server hosting; Netlify will need
its own deployment target/configuration when it is connected.

## Local development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
