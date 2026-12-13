# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server at http://localhost:3000
npm run build    # production build + full type-check (requires internet — fetches Google Fonts once)
npm start        # serve the production build
```

`npm run lint` exists but ESLint has never been configured here — it drops into
Next's interactive setup. **`npm run build` is the real gate**: it type-checks
the whole project. There is no test suite.

## Architecture

This is a fully static Next.js 14 App Router site for a local business (Pacific Glass Films & Interior Solution, Kondhwa, Pune). All pages are SSG — there is no runtime server or database.

### Single source of truth: `src/lib/site.ts`

All business data lives here: NAP (name/address/phone), hours, `nav[]`, `services[]`, `areas[]`, and `reviews[]`.

The name has three tiers, all assembled from `site.brand` (`lead`, `trail`, `suffix`): `name` ("Pacific Glass Films & Interior Solution") wherever the business is identified — JSON-LD, ©, `og:site_name`, map queries, the share card; `shortName` ("Pacific Glass Films") wherever length is constrained — the `<title>` template, the WhatsApp greeting; and `legalName`. The `Logo` wordmark sets `site.brand.lead` / `site.brand.trail` as live text. The header carries no strapline, so the full `name` is shown in the home hero's eyebrow, the mobile menu and the footer. Use the tier, never a hand-typed variant. Copy that repeats the city or locality reads `site.address.city` / `site.address.locality`. **Keep NAP identical to the Google Business Profile** — it feeds the JSON-LD schema and the sitemap, so a mismatch hurts local SEO. When adding or changing content (new service, updated hours, new review), this is the only file to edit.

It also exports `mapsSearchUrl`, `mapsEmbedUrl` and `whatsappUrl(message?)`. Build
phone and map links from those rather than hand-writing `wa.me` or Maps URLs in a
page. Both map URLs search the neighbourhood (`site.address.neighbourhood`) while
`site.social.google` is null, and switch to the business name once it is set: a
name search before the Business Profile carries the new name returns a list of
other glass-film shops.

Copy that several pages repeat lives here too, so it reads the same everywhere:
`trustPoints` (the hero's ticks), `workProcess` (the four-step "how we work"),
`quoteSteps` (the three steps beside every quote form), `jobIncludes` (only
restates promises those two already make — don't add one they don't), `site.motto`
and `quoteMessage`.

`servicePillars` groups the services under the logo's five needs (sun control,
safety, privacy, blinds, interiors) plus a `secondary` group by property type.
It drives the home page's problem chooser, the grouping on `/services`, the
Services mega menu, the mobile menu's chips and the quote form's choices. Every
service belongs to exactly one pillar (`pillarOf(slug)`): a new service left out
of all of them still shows on `/services` under a fallback group, but not in the
menus or on the home page. `serviceMedia` gives each service its cover photo and
the project media its page shows; `serviceCover(slug)` falls back to the sun
control cover, so a missing entry fails silently.

**Nullable claim fields.** `site.rating`, `site.email` and every entry in
`site.social` are typed nullable and ship as `null`. This is deliberate, not an
oversight:

- `site.rating` drives every star/review-count claim in the UI **and** the
  `aggregateRating` in `localBusinessSchema` and on `/reviews`. Publishing a
  rating the Business Profile cannot back up is a Google structured-data
  violation. Components must keep rendering a sensible alternative when it is
  null — never hard-code "5.0" or a review count into copy.
- `site.social` nulls are filtered out of `sameAs` and the footer. Never point
  one at a network's homepage to fill the gap.

`reviews[]` ships empty: the previous brand's testimonials could not be attributed to this business. Home and `/reviews` render a Google Maps link while it is empty — keep that fallback.

`areas[]` is the exception to "one file": the data is long enough to live in `src/lib/areas.ts` and is re-exported from `site.ts`, so `@/lib/site` remains the single import point. Import area data from `site.ts`, not `areas.ts`.

### Service areas: `src/lib/areas.ts`

A `pune` hub plus 16 locality pages, grouped into three `AreaRegion`s (South & Central Pune, East Pune, West Pune). Each `Area` carries unique `blurb`, `intro`, `propertyMix`, `landmarks`, `postalCodes`, `topServices`, `nearby` and two area-specific `faqs`.

**These fields must stay genuinely distinct per area.** Google demotes sets of location pages that differ only by place name (its "doorway pages" guidance), so templated copy would actively harm rankings rather than just being lazy. Adding an area means writing real local detail for it.

Only state what is true of a locality: leave a landmark or PIN code out rather than guess it (`postalCodes` may be empty, and Pashan's is). No drive times, distances, project counts or client names, and only Kondhwa — the shop's own locality — may say the business is based there.

Other conventions:
- `covers?: string[]` — other names one page also targets: an official spelling (`Shivajinagar`) or the roads and annexes a locality is searched by (`NIBM Road`, `NIBM Annexe`). Each becomes a `Place` in the page's schema, so never put a housing society here — Raheja Vistas is named in NIBM's landmarks and FAQ instead.
- `isHub: true` — the city landing page (`pune`), excluded from region listings on `/areas` and from the `localities` list that drives every "N areas" count.
- `nearby[]` must reference valid slugs; it drives internal linking between area pages.
- `shortName?` — only for names long enough to push `<title>` past ~60 chars.
- `featuredAreaSlugs` in `site.ts` controls which areas appear on the home page and in the footer (8 of the 16). Keep the full list off the footer: it reads as link spam.

### Project media: `src/lib/projectMedia.ts`

Real project photos and video, served from `public/gallery/media/`. Every entry
was written after viewing the actual frame. `scripts/import-project-media.sh`
copies and renames originals out of a raw `project-media/` drop (gitignored) and
extracts video poster frames. It also splits the client's side-by-side
before/after composite of the cabin partition into the two halves that
`beforeAfterPairs` uses; add a pair only when both frames show the same glass.
`public/gallery/<category>/` holds licensed stock photography (Pexels) used for
supporting imagery; every project tile, featured shot and service "our work"
grid uses the real media.

### Structured data: `src/lib/schema.ts`

Exports functions (`localBusinessSchema`, `serviceSchema`, `areaServiceSchema`, `faqSchema`, `breadcrumbSchema`) that consume `site.ts` data and return JSON-LD objects.

`localBusinessSchema` is injected on **every** page via the root layout, so keep it small — its `areaServed` stays at region level deliberately. Per-locality `areaServed` belongs in `areaServiceSchema`, which is emitted once on its own area page.

Page `title` metadata must **not** include the brand: the root layout sets `title.template` to `%s · Pacific Glass Films` (the short name) and appends it, so a page title has ~38 characters to work with. Services and areas both take an optional `shortName` for names that would push the title past ~60. `openGraph.title` is the exception — it has no template inheritance, so it states the brand in full. These are injected via the `<JsonLd>` component. New page types that need structured data should add a helper here rather than inlining schema objects in page files.

### Dynamic routes

- `src/app/services/[slug]/page.tsx` — iterates `services[]` from `site.ts`; `generateStaticParams` returns all slugs.
- `src/app/areas/[slug]/page.tsx` — same pattern for `areas[]`.
- `src/app/areas/page.tsx` — the area index, grouped by `AreaRegion`. Required: with ~55 area pages, this is the crawl path that keeps them from being orphaned.

Adding a new service or area only requires adding an entry to the data file; the route pages, sitemap and index pick it up automatically.

### Design system

Black and gold, sampled from the logo. Tokens are in `tailwind.config.ts`, whose
doc comment records the WCAG AA contrast of every text pairing: `ink`
(near-black grounds; `ink.body` / `ink.muted` are the text greys on light),
`ivory` (text on dark), `paper` (warm off-white light bands), `gold`, `chrome`,
and `glass` (the skyline blue, used sparingly). The rule of thumb: **`gold-deep`
for brand text on light surfaces, `gold-light` on dark.** Plain `gold` on paper
is 2.1:1 — fills, lines and icons only, never text.

Pages alternate dark and light bands. A band sets `data-tone="dark"` or
`"light"`, which sets CSS variables (`--tone-heading`, `--tone-body`,
`--tone-muted`, `--tone-accent`, `--tone-line`, the field and focus colours)
that Tailwind exposes as `tone.*` colours, so a component reads correctly on
either ground without a prop.

Shared classes live in `@layer components` in `src/app/globals.css`; use them
rather than re-typing utility strings:

- type: `.display-1`, `.display-2`, `.heading-2`, `.heading-3`, `.lede`, `.eyebrow` / `.eyebrow-rule`, `.link-arrow`
- finishes: `.gold-text` / `.chrome-text` (gradient text), `.gold-metal` (fills), `.hairline-gold`, `.glow-field`, `.grain`, `.glint`
- surfaces: `.card` / `.card-hover` / `.card-dark`, `.glass-panel`, `.chip`, `.tag`
- buttons: `.btn` with `.btn-gold` / `.btn-ink` / `.btn-ghost` / `.btn-on-dark`, plus `.btn-sm` and `.icon-btn`
- forms: `.field-label`, `.field`, `.choice` (a radio drawn as a pill)
- data: `.meter-fill` (scales to `--pct`), `.step-num`, `.bento` (the gallery grid)

`.gold-text` and `.chrome-text` are gradients clipped to text: use them on
headline words on dark grounds only. An icon given one turns invisible, so icons
take the solid `text-gold`. They are deliberately not named `text-gold` /
`text-chrome`, which are Tailwind colour utilities and would paint the solid
colour over the gradient.

Layout primitives are in `Section.tsx`: `Container`, `Band` (`tone` paper /
white / tint / dark), `SectionHeading`, `Eyebrow`. The header is fixed and
transparent over the first band, so **every page opens with a dark band padded by
`var(--header-h)`** (4rem, 5rem from `lg`). `PageHeader` and the home hero do
this. Bands clip with `overflow-clip`, not `overflow-hidden`, so sticky children
keep working.

**Motion.** Put `data-reveal` on a wrapper (never on an interactive card) and
`RevealObserver`, mounted once in the layout, fades it in on scroll. It marks
whatever is already on screen before switching the effect on, so nothing
flashes. Nothing above the fold animates in, because the heading is usually the
Largest Contentful Paint. Reveals, the hero's drift and the count-ups all stop
under `prefers-reduced-motion`. Focus rings are set once on `:focus-visible` in
`@layer base`.

**Gallery grid.** `ProjectMediaGallery` does not use grid auto-placement, because
dense flow leaves a one-row hole beside wide tiles. `src/lib/bento.ts` packs the
shown tiles for 2, 3 and 4 columns, and each tile carries the three
`grid-area`s as `--area-2` / `--area-3` / `--area-4`, which `.bento` picks per
breakpoint. Tile shape comes from each still's width ÷ height, read from the file
header at build time (`src/lib/imageRatio.ts`). Change `COLUMNS` in the gallery,
its `grid-cols-*` classes and `.bento` together.

### Components (`src/components/`)

Shared UI only.

- Chrome: `Header` (server) renders `HeaderShell` (the bar that turns solid on scroll), `DesktopNav` (with the Services mega menu, grouped by pillar) and `MobileNav`. The mobile menu is the only navigation below `lg`, so don't remove it. It portals to `<body>`, because the header's `backdrop-filter` would otherwise contain its fixed panel. `Footer`; `MobileCTA` (sticky call/WhatsApp bar below `md` — the footer's bottom row carries matching padding so the dark background runs underneath it).
- Page parts: `Section`, `PageHeader` (+ `Breadcrumbs`), `CTABand` (the closing quote band on every page but Contact, which places `QuoteForm` itself using `quoteFormProps`), `QuoteForm`, `TrustPoints`, `FaqList`, `AreaDirectory` (the searchable area index).
- Cards and media: `ServiceCard`, `ProjectCard`, `ReviewCard`, `SpecReadout`, `CountUp`, `BeforeAfter` (the compare slider), `ProjectMediaGallery` + `MediaLightbox`.
- `Logo` / `LogoMark`, `Icons` (inline SVG set: `ServiceIcon` keyed by service slug, `PillarIcon` keyed by pillar id), `JsonLd`, `RevealObserver`.

Client components: `HeaderShell`, `DesktopNav`, `MobileNav`, `QuoteForm`,
`ProjectCard`, `CountUp`, `BeforeAfter`, `AreaDirectory`, `ProjectMediaGallery`,
`MediaLightbox` and `RevealObserver`. Everything else is a server component.
Client components take plain props and import only types from `site.ts`:
importing its values would ship the whole data file to the browser. No state
management library.

`ServiceIcon`, `SERVICE_AUDIENCE` in `ServiceCard` and `serviceMedia` in
`site.ts` are keyed by **service slug** — keep them in step with `services[]` or
cards silently fall back to a generic icon, label or photo.

**The logo is the supplied artwork, not a redrawing.** `src/assets/brand/logo-source.png`
(on black) is the master, and `python3 scripts/build-brand-assets.py` (needs
Pillow) derives everything from it: `pg-mark.webp` (the monogram `LogoMark`
shows), `pg-letters.png`, `lockup.png` (monogram and wordmark, for the share
card), `src/app/icon.png`, `src/app/apple-icon.png` and `public/favicon.ico`. To
change the logo, replace the master and rerun the script; never edit an output by
hand. The cut-outs are made by turning black into transparency, so they only
work on dark grounds. Every derived asset leaves out the artwork's "Interior
Solutions" line, which disagrees with `site.name`, and its icon row, which lists
wallpaper, a service the business does not list.

### Fonts

Three self-hosted Google Fonts loaded via `next/font`: Sora (display/headings), Inter (body), IBM Plex Mono (eyebrows and spec readouts). CSS variables `--font-display`, `--font-body`, `--font-mono` are set on `<html>` in `layout.tsx` and referenced in Tailwind config.

### SEO / meta

- `src/app/sitemap.ts` and `src/app/robots.ts` — auto-generated from `site.url`
- `src/app/layout.tsx` — root `<Metadata>` with OG tags; per-page metadata is defined in each `page.tsx`
- `src/app/opengraph-image.tsx` renders the 1200×630 share card at build time around `lockup.png`. `src/app/icon.png` and `apple-icon.png` are static outputs of the brand script.
- Canonical URL, `metadataBase` and the share image's address derive from `site.url` (`https://pacificglassfilms.in`, the host `www` redirects to)

### Pre-launch checklist

- Rename and move the Google Business Profile so its name and address match `site.name` and `site.address` exactly
- Set `site.social.google` to the real Google Business Profile URL (this also switches the map embed and directions links from the neighbourhood to the business name)
- Set `site.geo` from the Business Profile map pin (currently Google's pin for the Sant Dnyaneshwar Nagar neighbourhood, not the shop)
- Set `site.hours` / `hoursLabel` to the real opening hours (the current ones were carried over and are unconfirmed)
- Add real customer quotes to `reviews`
- Set `site.rating` once the profile has verifiable reviews
- Submit sitemap to Google Search Console
