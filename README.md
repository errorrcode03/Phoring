# Phoring Café

A two-page website for Phoring Café, built with Vite, React, and TypeScript.
Home introduces the café, previews the menu, and carries the Visit, Reviews, and
“A moment at Phoring?” Google review sections. `/menu` is a dedicated page with
the complete transcribed AC-room menu. Both pages share the header, footer,
design system, and first-load logo screen.

The site deploys to Cloudflare Workers with static assets, plus a small Worker
that serves one API route (`/api/lifetime-visits`) backed by a Cloudflare D1
database.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (by default `http://127.0.0.1:5173`).
Vite serves both `/` and `/menu`.

## Production build

```bash
npm run build
npm run preview
```

The build type-checks the app and the Worker, regenerates the Google QR code,
writes the static site to `dist/`, copies the built shell to
`dist/menu/index.html` (so `/menu` works on a refresh without a rewrite rule),
and then runs a `wrangler deploy --dry-run` to validate the Worker bundle.

`npm run preview` serves `dist/` as plain static files, so it shows the site but
not the visitor counter (the API route lives in the Worker). To run the full
stack locally — Worker, static assets, and a local D1 database — use:

```bash
npm run db:migrate:local
npx wrangler dev
```

There is no cart, payment, or ordering integration; the menu is presented for
reading.

## Deploying to Cloudflare

`wrangler.jsonc` defines the Worker entry (`worker/index.ts`), the static asset
directory (`dist/`), and the D1 binding (`VISIT_COUNTER`). First deployment:

```bash
npx wrangler login
npx wrangler d1 create phoring-visits        # prints a database_id
```

Paste the printed `database_id` into `d1_databases[0].database_id` in
`wrangler.jsonc` (it ships as `REPLACE_WITH_YOUR_D1_DATABASE_ID`), then:

```bash
npm run db:migrate    # applies migrations/ to the remote D1 database
npm run deploy        # npm run build && wrangler deploy
```

Without the database step the site still builds and serves, and the counter
shows an unavailable state instead of a number.

## Pages and navigation

- `/` — hero, tagline marquee, menu preview, Visit, Reviews, and “A moment at
  Phoring?” (the Google review QR code).
- `/menu` — the full menu, with a back link to Home and category shortcuts.

Navigation uses the browser History API, so links update the URL without a full
reload. Home section links (`/#visit`, `/#reviews`) scroll to their sections;
the Menu links and menu calls to action open `/menu`. The RATE US button sits at
the far right of the desktop navigation, after Reviews, and directly after
Reviews in the mobile menu; both open the Google listing. The router lives in
`src/router.tsx`; it has no runtime dependency.

## Editing the menu

`src/data/menu.ts` is the single source of truth for every section, item, and
price. `src/components/MenuSection.tsx` renders the full page, and
`src/components/MenuPreview.tsx` chooses a few items for Home.

A normal item looks like this:

```ts
{ name: 'Chicken Nuggets (6 Pcs)', price: '₹120' }
```

- Keep names and prices exactly as printed, including the rupee sign.
- Use `addOn: true` for optional extras; the UI prefixes those prices with `+`.
- The `id` on a section must stay unique; it is used by the category shortcuts.
- Add a section in poster order. The menu page numbers sections automatically.
- Do not add descriptions, ingredients, dietary labels, or prices that are not
  on the café's printed menu.

The current 13 sections and 67 items are transcribed from the updated portrait
AC-room poster supplied on 6 December 2026. The older flagged “confirm” notes
have been removed because the new poster settles those details.

## Editing café details

`src/data/cafe.ts` holds the address, opening hours, phone, email, Google Maps
link, and the Instagram and Facebook profiles shown in Visit and the footer.
Empty optional fields are omitted, and `hasCafeDetails` is calculated
automatically.

Opening hours are Monday–Friday, 1:30 pm–11:00 pm, and Saturday–Sunday,
11:00 am–11:00 pm. Update `src/data/cafe.ts` if the café changes them.

The Google Maps link is not stored in `cafe.ts`. `src/data/google-listing.json`
holds the single canonical listing URL, and `cafe.ts` and `reviews.ts` both read
it, so the Address link, Directions button, Read on Google link, the navigation
RATE US button, and the “A moment at Phoring?” section all point at the same
verified listing. The URL
is Phoring's place page with Google's review-dialog panel request
(`!18m1!1e1`); Google opens the review flow from it where supported and falls
back to the place page otherwise. Do not swap in a short share link or another
business's listing.

## Google logo and QR code

Only the official Google brand artwork is used, never plain text or a generic
“G”. The originals were downloaded from Google's own asset host:

- `https://www.gstatic.com/images/branding/googleg/1x/googleg_standard_color_128dp.png`
- `https://www.gstatic.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png`

They are kept in `scripts/google-assets/` and copied to
`public/images/google-g.png` / `.webp` (Reviews) and
`public/images/google-logo.png` / `.webp` (A moment at Phoring?, above the QR
code) by `npm run prepare:images`.

The QR code is generated from `src/data/google-listing.json` at build time, so it
cannot drift from the link:

```bash
npm run prepare:qr
```

That writes `public/images/phoring-google-qr.png` (800 px, black on off-white for
maximum contrast, quiet-zone margin of four modules, no artwork over the code).
`npm run build` runs it automatically. If you change the listing URL, the QR
updates with the link. The section shows the code above a “Scan to review”
caption and links the listing directly for anyone who cannot scan it.

## Guest reviews

`src/data/reviews.ts` is the single source of truth for the Google rating,
review count, and guest comments. The current 4.2 rating from 34 reviews is a
dated snapshot checked on 6 December 2026, not live API data. The carousel shows
ten owner-supplied positive comments as a static selection, not the complete set
of reviews.

Individual star ratings are omitted because the supplied comments did not include
verified per-review ratings. Keep the review text, reviewer name, and relative
date exactly as provided; add a per-review rating or source link only when it can
be verified. Do not add sample, scraped, or inferred reviews, and never put OAuth
credentials or API keys in client-side code or the repository.

## Lifetime visits

The Reviews section shows a compact “Lifetime visits” total read from the
`/api/lifetime-visits` route. The number is real server data — never hard-coded,
estimated, or substituted. While the request is in flight the value is a dash
(`—`); if the route fails or D1 is not configured, the dash stays and the label
reads “Unavailable”. It is exposed through `role="status"` and `aria-live` so
assistive tech announces the update.

Storage and counting rule:

- The Worker (`worker/index.ts`, `worker/lifetime-visits.ts`) reads and writes a
  Cloudflare D1 database through the `VISIT_COUNTER` binding.
  `migrations/0001_lifetime_visits.sql` creates `visits (session_id TEXT PRIMARY
  KEY, created_at TEXT)`, so the total is `COUNT(*)` over that table.
- `GET /api/lifetime-visits` returns `{ "count": n }` without changing anything.
- `POST /api/lifetime-visits` with `{ "sessionId": "..." }` inserts the session
  with `INSERT OR IGNORE`, so the primary key makes it exactly one increment per
  visitor session: repeat calls, reloads, rerenders, and route changes never add
  a second row. The response carries the updated total.
- The browser keeps a stable session id in `localStorage`
  (`phoring.visit-session`, a random UUID). `src/utils/lifetimeVisits.ts` posts
  once per tab session — a `sessionStorage` flag (`phoring.visit-counted`)
  prevents repeat posts — and only reads (GET) on later visits. There is no
  client-side counting: the number always comes from D1.
- No secrets are involved; the route is public and only accepts a 16–64
  character `[A-Za-z0-9_-]` session id. Invalid ids return `400`, other methods
  `405`, and a missing or failing binding `503`, which the UI shows as
  “Unavailable”.
- A `POST` carrying the `x-phoring-visit: 1` header is read-only. The client
  sends it for the retry of a failed first attempt so a broken response cannot
  double-count.

Apply migrations with `npm run db:migrate` (remote) or
`npm run db:migrate:local` (local D1) before relying on the counter.

## Images

Source photos used for the current update:

- `WhatsApp Image 2026-12-06 at 12.07.52 PM.jpeg` — updated printed menu poster
- `WhatsApp Image 2026-12-06 at 10.40.40 PM.jpeg` — white sauce pasta

Earlier logo, room, and gallery originals were used to generate the included
assets and are not needed at runtime. Browser-ready derivatives live in
`public/images/`. To regenerate them:

```bash
npm run prepare:images
```

The script uses `sharp` to create the logo mark, responsive room photos, and
gallery WebPs. It skips a source photo that is not present and leaves the
already-generated asset alone, so a partial set of originals is safe to run.
The printed poster is not displayed on the site; its contents are transcribed
into `src/data/menu.ts`.

## Visit photo slideshow

The Visit section shows eight café photos as an automatic, crossfading
slideshow. The slide list, captions, alt text, and crop positions live in
`visitSlides` in `src/components/Visit.tsx`; each `src`/`srcSet` points at a
WebP generated by `scripts/prepare-images.mjs` from the matching root JPEG.

The pasta photo is landscape, so that slide uses a framed treatment: the whole
photo is shown without rotation, stretching, or cropping inside the portrait
gallery frame, over a blurred, warm-toned copy of the same photo. Its visible
caption is “White sauce pasta”.

To change the gallery, add the new source photo to the root, add it to the
`visitPhotos` list in `scripts/prepare-images.mjs`, run
`npm run prepare:images`, and add a matching entry to `visitSlides`.

Behaviour:

- A new photo fades in every four seconds and the gallery loops.
- Slides are stacked and crossfade, so the frame keeps its size and never goes
  blank.
- Autoplay pauses while the gallery is off-screen, while the browser tab is
  hidden, and when the visitor prefers reduced motion. There are no manual
  slideshow controls.
- Every photo is preloaded so a slide does not appear empty.

## Structure

```text
src/
  App.tsx                 page composition, metadata, and first-load timing
  router.tsx              dependency-free History API router and Link
  components/             header, hero, menu preview, menu page, visit, reviews,
                          A moment at Phoring?, footer, loader
  data/menu.ts            complete menu source
  data/cafe.ts            editable café details
  data/google-listing.json  canonical Google Maps listing URL (links and QR)
  data/reviews.ts         dated Google rating and static review selection
  hooks/                  scroll spy, active section, and scroll-reveal helpers
  utils/lifetimeVisits.ts session id, one-count-per-session POST, and formatting
  styles/base.css         theme tokens, reset, shared UI
  styles/site.css         page and component layouts
worker/index.ts           Worker entry: /api routes, otherwise static assets
worker/lifetime-visits.ts lifetime visit count backed by D1
worker/env.d.ts           Worker bindings (ASSETS, VISIT_COUNTER)
migrations/               D1 schema
scripts/prepare-images.mjs         image derivatives and Google assets
scripts/prepare-qr.mjs             QR code from the listing URL
scripts/google-assets/             official Google logo originals
scripts/prepare-static-routes.mjs  copies the built shell for /menu
public/images/            generated site imagery
```

The site includes a skip link, semantic landmarks, keyboard-operable
navigation, visible focus states, a native dialog for the mobile menu,
reduced-motion support, and a logo-loading fallback that cannot leave the page
stuck.
