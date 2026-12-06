<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- GitHub Pages uses a dedicated `github-pages` build mode and a generated SPA shell with repository-aware asset/router prefixes; upload only static files so the ordinary SSR build stays available for later hosting.
- GitHub Pages builds keep Nitro's default Worker target with output pinned to `dist/` (shell in `dist/client`); the `node-server` target breaks the prerender pass so no shell is produced.
- Run the GitHub Pages Vite build explicitly with Node and cap the build job at ten minutes so CI cannot wait indefinitely on a stalled process.
- The GitHub Pages-only post-build watchdog validates `dist/client/_shell.html` before exiting with the current status after five seconds; never set `LOVABLE_SANDBOX` in Pages CI because it overrides the Node preset and output paths.
- Backend is the user's own Supabase project (not Lovable Cloud); products link to category and collection by foreign key so collections never cross categories.
- Image areas use `ImageSlot` (empty sized slots) until real photography is added.
- Category accents come from `[data-cat]` in styles.css via the `accent-cat` token.
- Theme: `.dark` on <html>, set before paint by an inline script in __root.tsx from localStorage `bm-theme` (falls back to system preference) — avoids a flash of the wrong theme.
- Ambient smoke background lives in `AmbientBackground` (fixed, -z-10, colors from `--smoke-*` tokens per theme); keep page sections transparent so it shows through the glass.
- Card and product-card surfaces (image slots, card primitives, media frames) are square-cornered — no rounded utilities on them; pills and buttons keep their own shape.
- Real brand photos live in `src/lib/brand-images.ts` (CDN asset pointers); `ImageSlot` renders a photo when given `src`, else stays an empty slot.
- Until the external database is connected, typed preview products live in `src/lib/products.ts` with category and collection identifiers; filter these explicitly to prevent cross-category listings, and do not treat the browser cart as a paid order.

- Payment partner and method logos (Payflex, `pay-mono-*.svg` method marks) are official artwork stored as CDN asset pointers and rendered by `PaymentBadges` (method marks as theme-coloured masks in outlined badges), never text labels or redrawn marks; they are trust badges only until a real checkout exists — never imply payment is live.
- Product photos: `image` is the primary photo; optional `images` adds gallery thumbnails (use `productImages`); thumbnails render only when extra real photos exist — never filler.
- Navigation is the top header plus the slide-out menu only; there is no bottom tab bar (the user removed it as cramped), so pages need no bottom clearance for one.
- Product page stays compact on phones: photo capped at half the screen, then name, price, Payflex and sizes with no back link or collection label above the name — Payflex and sizes must show without scrolling.
- Product photos start at the viewport top behind the transparent header; photo-side controls use the header-photo token while desktop detail-side controls remain theme-aware for contrast.
- The brand emblem is the uploaded official artwork (`black-monarchy-logo.png` asset pointer), rendered by `BrandMark` in `SiteChrome.tsx` as black artwork with `dark:invert` so it follows the theme; `public/favicon.png` is derived from it — never redraw the mark.
- Collection pages are the showroom: banner photo from `COLLECTION_IMAGES`, then category filter tabs kept in the URL (`?cat=`) and all products in a grid — never category tiles; the home "Shop Current Collection" button links there.
