# Changelog

## 0.2.3 (2026-12-17)

- **Half the JavaScript on every page**: the Sanity preview tools (visual editing and the "Exit preview" button) now load only in draft mode. Before, every visitor downloaded them: on a new site's home page, JavaScript goes from 1,158 KB to 616 KB (377 to 192 KB gzipped). Sites made with 0.2.2 or earlier can copy `src/components/site/preview-tools.tsx` and the last lines of `src/app/[locale]/layout.tsx`.
- **Fewer fonts to download**: `fonts.ts` preloads only the `latin` subset, and adds `latin-ext` only when a language needs it (Polish, Czech, Turkish, Romanian and others). `add-language` and `remove-language` now rewrite `fonts.ts` too.

## 0.2.2 (2026-12-15)

- **Pushes deploy, or you're told they don't**: `site-deploy` puts the code on GitHub first, connects it to Vercel, and makes the first deploy with a push. When `vercel git connect` fails because Vercel's GitHub app can't see the repo (a new private repo, or an organization that gave the app only some repositories), it gives the link to grant access and waits, instead of quietly deploying from your computer. Deploying from your computer is still there when you choose it, and the closing message says that pushing won't update the site.
- **`doctor.mjs --for vercel` checks how the site deploys** (`vercel.git`): ✓ with the repo when Vercel deploys on every push, `!` with the fix when the project has a GitHub remote but isn't connected. `site-deploy` offers to connect when it sees that.
- **`npm run deploy`** in the site runs `vercel deploy --prod`, and `site.mjs status` says whether the site deploys on push or with that command.

## 0.2.1 (2026-12-15)

- **The first deploy no longer serves a 404**: the site ships a `vercel.json` with `"framework": "nextjs"`. A Vercel project created by `vercel link --yes` could get the "Other" preset, so the deploy was Ready but every page answered 404. Sites made with 0.2.0 or earlier get the file from the next `site.mjs` command, which says so. `site-deploy` explains the symptom, and `check-site.mjs` names the cause when the home page gets Vercel's `NOT_FOUND`. Fixes [#1](https://github.com/zentesimal/launch-site-skill/issues/1).
- **`doctor.mjs` checks Playwright from the first stage**: screenshots are part of setup, so a missing Playwright or Chromium now shows as `!` with the fix before setup starts, not only with `--for all`.

## 0.2.0 (2026-12-08)

- **Your brand at setup**: before the questions, one message asks for what the brief lacks: logo, brand colours, Instagram and other profiles, your current site, sites whose look you like, fonts. The skill reads the links (or screenshots in `brand/` when a site blocks it), picks an accent colour, and offers "From my brand" as the first look.
- **`site.mjs brand --accent <hex> [--background <hex>]`** derives all light and dark colours from your brand colours, with text contrast of at least 4.5:1 everywhere the site puts text on colour. A colour that would be unreadable as is (a yellow on white) is darkened or lightened just enough, and the command says so. `--dry-run` previews it; `create --preset brand` uses it.
- **Settings that stay on your computer**: the brief, brand sources, setup answers and account details (Vercel team, project, plan and domain; Sanity organization; GitHub repo) live in `.launch-site/settings.json`, which is gitignored. `site.mjs settings` reads it, `site.mjs settings set` writes it and refuses anything that looks like a secret. `deploy` is gone from `site.config.json`; sites made with 0.1.x have it moved over automatically.
- **"What should Sanity run for you?"**: the sections question now says what each option gives you (blog, help center, changelog, legal pages), and that picking none means no Sanity account.
- **One summary before anything is created**: next to the copy, setup lists every resource it will create with its settings (Sanity organization, project, dataset, CORS origins, token, starter content; Vercel plan, team, project, env var names, deploy mode, GitHub repo, domain; costs) and asks once. `site-sanity` and `site-deploy` show their own short list when run on their own.
- **Share previews**: the generated card (`/og`) now carries your logo and your fonts (bold titles actually render bold), is cached for a year with a version in its URL that changes with your look, and declares `og:image:type`. Favicons use the logo too. `"ogImage"` sets a designed picture for the home page. Instagram joins the social links.
- **Better index pages**: `sectionMeta` in the copy gives the blog, help center and changelog pages a real title and description instead of "Blog · Name".
- **`check-site.mjs` checks more**: the share preview the way Facebook, X, LinkedIn and Slack fetch it (page readable without a login, picture type, size, dimensions, speed, caching), one `<h1>`, title and description length, a canonical that points at the page itself, `og:*` and `twitter:card` tags, images without alt text, and the same title or description on two pages. It prints links to preview the card and to refresh LinkedIn's cache. `site-deploy` gained a step on share previews (platform caches, and why deployment URLs show nothing).

## 0.1.1 (2026-12-07)

- **Faster first byte on every page**: the site's proxy no longer waits for Sanity when its one-minute cache of redirects has expired. It answers from the previous list and refreshes it in the background, so only the first request after a cold start waits. On Vercel the proxy runs before the CDN cache, so the wait used to delay pages that were already cached.
- **Removed** an `x-locale` request header the proxy set but nothing read. Pages still take the language from the URL (`[locale]`), which keeps them static.

## 0.1.0 (2026-12-04)

First public release.

- **`launch-site`**: the front door. One question round (how far today, sections, languages, look) and one summary drafted from your brief; then a running site in about five minutes with no accounts. Status, live checks (`check-site.mjs`) and optional add-ons.
- **`site-landing`**: landing copy from a brief in every language (hero, features, steps, pricing, testimonials, FAQ, call to action), extra landing pages with no routing work, three looks (`clean`, `bold`, `developer`), any Google font, phone and desktop screenshots in light and dark.
- **`site-sanity`**: creates or connects a Sanity project from the terminal (project, dataset, CORS, preview token, webhook secret, schema deploy) and seeds starter content: help categories, an author, a first post, a changelog entry and legal page drafts.
- **`site-deploy`**: Vercel project, env vars without printing secrets, Git-connected deploys or CLI, custom domain with DNS records, then the Sanity webhook (created with your own Sanity sign-in) and a live check.
- **The site** (`templates/next-site/`): Next.js 16 App Router, Tailwind 4, embedded Studio at `/studio`, blog with RSS, help center with categories, changelog, legal pages, languages with hreflang, sitemap, robots, `llms.txt`, generated Open Graph cards, JSON-LD, redirects from Sanity, draft previews with click-to-edit, analytics off by default (Vercel, Plausible or GA4 with a consent banner).
- **Works with** the open-source SEO blog and help-center skills: same Sanity schema, and their configs pre-filled on request.
- **Settings**: `site.config.json` holds only what you changed; defaults live in `site.defaults.json`. Colours for callouts and changelog badges are tokens too. `look.fonts: { "body": "system" }` builds with no font download.
- **Plans and costs** in the README: Vercel Hobby is for personal, non-commercial sites (commercial sites need Pro), and `site-deploy` asks before deploying; Sanity free-plan limits that matter (public datasets, two webhooks).
- **`doctor.mjs`** checks every prerequisite for the stage you're about to run (`--for local|sanity|vercel|all`): Node.js, npm, disk space, the npm registry and Google Fonts, the Sanity and Vercel sign-ins and APIs, git and the GitHub remote, the GitHub CLI and Playwright. Each check has a fixed id, a status and the fix for your OS; exit code 1 when a required one fails, `--json` for scripts. The scripts start `npx` in a way that works on Windows; `webhook.mjs` replaces shell-only commands.
