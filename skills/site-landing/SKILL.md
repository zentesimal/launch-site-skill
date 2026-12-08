---
name: site-landing
description: >-
  Writes and changes the landing page of a site made with launch-site: the copy for every language
  from a brief (hero, features, how it works, pricing, FAQ, call to action), extra landing pages
  such as /pricing or /for-agencies, nav and footer links, new languages, the look (colours, fonts,
  logo), then installs, checks and runs the site locally and shows phone and desktop screenshots in
  light and dark. Use for "write my landing page", "change the hero", "add a pricing page", "add
  French", "make it darker", "use my logo", "run the site" or "show me the site".
---

# Landing page and copy

`<scripts>` is the `scripts/` folder of the `launch-site` skill (`../launch-site/scripts/` from this skill). The site is the folder with `site.config.json`.

## Where things live

- **Copy**: `src/content/<language>.ts`, one `SiteContent` per language (types in `src/content/types.ts`): `tagline`, `nav`, `footer`, `sectionMeta` (the blog, help and changelog index pages' title and description), and `pages`, a map from path to `{ meta, sections }`. `'/'` is the home page; any other key (`'/pricing'`, `'/for-agencies'`) is served at that path with no routing work.
- **Sections** a page can use, in any order: `hero`, `logos`, `features`, `steps`, `testimonials`, `pricing`, `faq`, `cta`, `text`. Their look is in `src/components/landing/sections.tsx`.
- **The site's own words** (buttons, dates, "Read more", empty states): `src/content/ui/<language>.ts`.
- **Look**: `look` in `site.config.json` (colours light and dark, radius, default theme, fonts). Logo: `logo` (a file in `public/`); it's also used on the share picture and the favicons. Brand sources from setup (colours, profiles, inspiration) are in `.launch-site/settings.json` → `brand`: read them before changing the look.

## Write the copy from the brief

Write the default language first, then translate it. Rules:

- **Hero**: the outcome the customer gets, not the feature list. `title` + `titleAccent` read as one sentence (≤ 12 words in total). `subtitle`: who it's for and what changes, ≤ 30 words. One primary CTA to the real next step (sign-up URL, `mailto:`, waitlist form, `/#pricing`).
- **Features**: 3 or 6 items (the grid fills evenly), each a benefit with a concrete detail. Icons from `IconName` in `types.ts`.
- **Steps**: exactly 3 when the product has a setup flow; leave the section out otherwise.
- **Pricing**: only prices the person gave. No prices → no pricing section, and no `#pricing` links.
- **Testimonials, logos, numbers**: only real ones the person gave, with names. Never invent them; leave the section out.
- **FAQ**: 5–8 questions buyers really ask (price, setup time, data, cancel, who it's for), answered in 1–3 sentences. They also become FAQPage structured data.
- **Meta**: `title` 50–60 characters with the product name, `description` 140–160 characters. Every page has its own; the title is also the headline of that page's share picture (`/og`). Write `sectionMeta` too, for each section that's on: e.g. "<Name> blog: <what it's about>" and a description of what readers find there, so the index pages aren't a bare "Blog · <Name>" in search results and shares. `check-site.mjs` flags titles and descriptions out of range and the same title on two pages.
- **Links**: locale-neutral paths (`/blog`, `/#features`); the site adds the language prefix. Link only to sections that are on (`site.mjs status`) and legal slugs that exist (`sections.legal`). External links are full URLs.
- **Voice**: the person's (from the brief or their site); plain words, short sentences, second person. No filler ("revolutionary", "seamless", "unlock").
- **Translations**: same pages, same sections in the same order (`npm test` checks it). Translate meaning, not word for word; keep product names and URLs. Remove the `// TRANSLATE` line at the top when done. A language without a `src/content/ui/<code>.ts` gets an English copy marked `// TRANSLATE`: translate it too.

## Run it

```bash
npm install                                   # first time only (about a minute)
node <scripts>/site.mjs fonts                 # picks font subsets now that Next.js is installed
npm run check                                 # types, lint, content tests
npm run dev                                   # http://localhost:3000 (start it in the background)
node <scripts>/screenshot.mjs http://localhost:3000 --paths /,/blog,/help --full --out .launch-site/screens
```

Use the paths that exist (add `/es` etc. for other languages). Look at every screenshot before showing them: text overflowing or clipped, a section that looks empty, dark-mode contrast, the phone menu. `screenshot.mjs` prints a ⚠ when a page is wider than the phone. Fix, re-shoot, then show the person the home page on phone and desktop. If Playwright isn't installed (`screenshot.mjs` exits 2), take screenshots with the browser tool, or ask to run `npm install && npx playwright install chromium` in `<scripts>/..`.

`npm run build` before deploying catches anything `dev` doesn't.

## Changes later

| Request            | Do                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Change copy        | Edit `src/content/<language>.ts` in every language; `npm run check`                                                                                                                                                |
| New landing page   | Add a `pages` entry with the same path in every language; link it from the nav or footer                                                                                                                           |
| New language       | `node <scripts>/site.mjs add-language <code>`, translate the copied files, `npm run check`                                                                                                                         |
| Remove a language  | `node <scripts>/site.mjs remove-language <code>`                                                                                                                                                                   |
| Another look       | `node <scripts>/site.mjs look <preset>` (presets in `../launch-site/presets/`, show their `preview.png`)                                                                                                           |
| Own colours        | `node <scripts>/site.mjs brand --accent <hex> [--background <hex>]`: derives every light and dark token with contrast ≥ 4.5:1 (`--dry-run` to preview). By hand: `look.light` / `look.dark`, keeping that contrast |
| Own fonts          | `look.fonts` in `site.config.json` (any Google font), then `node <scripts>/site.mjs fonts`                                                                                                                         |
| Logo               | Put it in `brand/logo.svg` (or `.png`; WebP isn't drawn on the share picture) and copy it to `public/`, set `"logo": "/logo.svg"`                                                                                  |
| Share picture      | Generated per page from its title. For a designed one on the home page: a 1200×630 file in `public/` and `"ogImage": "/og.png"`                                                                                    |
| Hero picture       | A file in `public/` and `image: { src, alt, width, height }` on the hero section                                                                                                                                   |
| A new section type | Add it to `Section` in `types.ts` and a case in `sections.tsx`; keep it in every language                                                                                                                          |

Never edit generated pages for copy changes: the content files are the single place.
