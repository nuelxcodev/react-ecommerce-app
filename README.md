# Nuelmart Storefront (v2 — luxury redesign)

React 18 + Vite + Tailwind + Framer Motion. Pairs with the Nuelmart API v2.

## Run
```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:8080/api  (product images load from the same server's /images)
npm run dev
```
Optional: `VITE_STRIPE_PUBLIC_KEY` (falls back to the test key the project already used).

## What changed

**1. Images over HTTP** — product images no longer ship in the frontend bundle; they're served by the API at `/images/*`. `src/lib/images.js` resolves any stored value (legacy `/images/x.jpg`, spaces/parentheses, absolute URLs, new uploads) to the API origin. Cards use small WebP thumbnails; full images load lazily.

**2. Business strategy → features** (each targets a revenue lever)
| Lever | Feature |
|---|---|
| Average order value | Free-shipping progress bar (bag drawer + cart), cross-sell "Complete the look", sale pricing with compare-at + % badge |
| Conversion | Instant search overlay (`/` or ⌘K), URL-synced filters/sort, mini-bag drawer, sticky mobile add-to-bag, real low-stock urgency, trust signals, 2-step checkout with server-confirmed totals |
| Retention | Wishlist, recently viewed, order history, order confirmation emails |
| Lead capture | Newsletter + concierge contact form saved to the DB (admin Inbox) |
| Merchandising | Admin "Feature on homepage" flag drives the hero/spotlight; categories & stats are built from live data |
| Operations | Admin console: dashboard, product CRUD + multi-image upload, orders & status, low-stock alerts, inbox |

**3. Luxury UI/UX** — ivory/ink/antique-gold palette, Cormorant Garamond + Jost, editorial layouts, warm "bone" product stages (product photos are white-background cut-outs, so `mix-blend-multiply` makes them sit naturally), hairline details, generous whitespace, accessible focus states, full mobile layouts.

**4. Admin** at `/admin` (admins only; also enforced server-side). Create/edit products with drag-and-drop images (reorder, set primary, auto-optimised), pricing, stock, highlights, specs.

**5. Performance** — router was rebuilt on every cart change (fixed); route-level code splitting; vendor chunks; `LazyMotion` (smaller animation bundle); stale-while-revalidate catalogue cache; memoised cards/context; skeleton loaders (no layout shift); lazy/async images with aspect-ratio boxes; fonts via preconnect + `display=swap`; Netlify immutable caching for hashed assets; removed server-only packages (`stripe`, `multer`, `jsonwebtoken`, …) and unused Google OAuth from the browser bundle; the 3.9 MB `header.jpg` is gone.

**6. Motion & icons** — page fade-ins, scroll reveals, hero float/rotating seal, marquee, drawers, accordion, animated badges, spring confirmations; Lucide icons via `react-icons/lu`. `prefers-reduced-motion` is respected.

## Things to review
- Edit `src/config/site.js`: policy copy (30-day returns, "authenticity guaranteed"), shipping countries (Nigeria added), support email, social links. Make sure these match what the business really offers.
- Users must **sign in again once** (sessions now carry a token).
- Legacy product photos are small (some ≈225 px). Re-upload sharper originals via the admin to make the new layouts shine.
- Brand spelling unified to "Nuelmart".
- Routes kept: `/products` redirects to `/shop`; `/shipping` is checkout (`/checkout` aliases it).
