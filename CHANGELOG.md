# Changelog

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
