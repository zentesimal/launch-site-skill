---
name: launch-site
description: >-
  Launches a website for a product or a solo business: a Next.js landing page written from a short
  brief, plus an optional blog, help center, changelog and legal pages edited in Sanity, deployed on
  Vercel with a webhook so new content shows up without a redeploy. In one or several languages,
  with SEO done (sitemap, hreflang, structured data, Open Graph cards, RSS, llms.txt). Start here for
  "make me a website", "build a landing page", "launch my site", "set up a blog / help center with
  Sanity", "deploy my site to Vercel", "add Spanish to my site", "add a pricing page", "change the
  look", "what's left to set up" or "check my site". It routes to site-landing, site-sanity and
  site-deploy. Creates new sites only; it never commits, pushes or publishes without asking.
---

# Launch a site

The front door. It sets the site up, then sends each job to the right skill:

| Skill          | Job                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------- |
| `launch-site`  | This one: setup, status, checks, add-ons, and routing everything else                    |
| `site-landing` | The landing copy and pages, languages, the look; runs the site locally with screenshots  |
| `site-sanity`  | Creates or connects the Sanity project: Studio, schema, tokens, CORS, starter content    |
| `site-deploy`  | Vercel: project, env vars, Git or CLI deploy, domain, then the webhook, and a live check |

`<skill>` below means this skill's folder; scripts are in `<skill>/scripts/` and need only Node 22.

## Route the request

First, `node <skill>/scripts/site.mjs status` (it looks for `site.config.json` in this folder and above).

- **No site yet** and the request is to make one → **Setup** below.
- **A site exists** →
  - copy, sections of the landing page, a new page, a language, the look → `site-landing`
  - "connect Sanity", "the blog is empty", tokens, CORS, Studio, seed content → `site-sanity`
  - "deploy", "go live", domain, "content doesn't update" → `site-deploy`
  - "add a blog / help center / changelog / legal pages" → `site.mjs add-section <name>`, then `site-sanity` if the site had no Sanity yet, and update the nav and footer links (`site-landing`)
  - "check my site" → `node <skill>/scripts/check-site.mjs <url>` and explain each ✗ in plain words with the fix
  - "what's left" → the status output as a short checklist
  - add-ons → **Add-ons** below
- The folder has a site that this skill didn't make (a `package.json` with Next.js but no `site.config.json`): say this skill creates new sites, and offer to make one in a subfolder.

## Setup

Goal: a running site from a brief in a few minutes, then as much of Sanity and Vercel as the person wants. Everything is decided in **one question round and one summary**.

### 0. Check the computer

`node <skill>/scripts/doctor.mjs`: Node.js 22.12+, npm, the npm registry, Google Fonts and free disk space, each ✓, ! or ✗ with the exact fix for this OS. Exit 1 means a ✗ blocks; fix it first (show the person the `→` line; never install system software for them without asking). Without Google Fonts (offline, a blocked network), set `look.fonts` to `{ "body": "system" }` in the answers.

After the question round, if they chose Sanity or Vercel, run it again with `--for sanity` or `--for vercel`: it adds the sign-ins, `api.sanity.io` / `api.vercel.com` and git. `--json` gives the same result as data (`ok`, and per check `id`, `status`, `message`, `fix`).

### 1. Gather the brief (no questions yet)

Use what's there: the request itself, a URL they gave (read the page), a `README.md`, a `brand/` folder (`brief.md`, `logo.svg|png`), a pitch or notes they pasted. If there is nothing at all about the product, ask in one plain sentence for a few lines about it or a link, and wait.

Draft from it: name, one-line promise, who it's for, 3–6 features with the benefit of each, how it works in 3 steps, pricing (only if stated), 5–8 real questions buyers ask, the main call to action and where it goes (sign-up URL, email, waitlist), socials, legal name and country (for the legal pages).

### 2. One question round (`AskUserQuestion`, 4 questions, recommended option first)

1. **How far today?** (single)
   - "Site on my computer now (recommended to start)": no accounts, about 5 minutes. Sanity and Vercel can follow any time.
   - "With Sanity": also creates the CMS (free Sanity account) so the blog and help center work.
   - "With Sanity and live on Vercel": also deploys, connects the domain and the webhook. Vercel's free Hobby plan is for personal, non-commercial sites only; a commercial site needs Pro (about $20 per member per month). `site-deploy` asks which before deploying.
2. **Which sections besides the landing page?** (multi) Blog · Help center · Changelog · Legal pages (privacy, terms, cookies). None is fine: a landing page alone needs no Sanity.
3. **Languages?** (single) "English only" / "English + Spanish" / "Other: list them, default first" (codes like `en`, `es`, `pt-BR`). Pick the options from the brief's language and market. The default language has no URL prefix; others get `/es`, `/fr`…
4. **Look?** (single, with previews) one option per preset in `<skill>/presets/`, each with its `description` and its `preview.png` shown as the option preview. Mention that colours, fonts and logo come from `brand/` or can be changed later.

### 3. One summary to confirm

Show, in one message: the name and promise, the hero headline and subtitle you'll use, the feature list, pricing (or "no pricing section"), the FAQ questions, the CTA target, sections, languages, look, the folder (`./` if empty, else `./<slug>`), and the route names (`/blog`, `/help`, `/changelog`, `/legal`, Studio at `/studio`; renaming is possible now, e.g. `/articles`). Ask for changes in one go; apply them; don't re-ask what they didn't change.

### 4. Create and run

1. Write `answers.json` (a partial `site.config.json`, see [references/config.md](references/config.md)) and run `node <skill>/scripts/site.mjs create <folder> --answers answers.json --preset <look>`.
2. Follow `site-landing` to write the copy for every language, install, check and run the site, and show the screenshots.
3. If they chose Sanity: `site-sanity`. If they chose Vercel: `site-deploy` after it.
4. End with the **Add-ons** offer, then the summary: the local URL (and live URL), the Studio URL, what's done, what's left (`site.mjs status`), and time taken.

After setup, every run reads `site.config.json` and asks nothing it already knows. "Reset setup" means: ask the four questions again and apply the changes with `site.mjs` commands (never by recreating the folder).

## Add-ons (offer once, at the end of setup; never pre-selected)

Other open-source skills that publish into this site. `node <skill>/scripts/companions.mjs list` prints what each does and its install commands. Offer the ones whose section is on, in one multi-select question with "No thanks" first:

- **SEO blog on autopilot** (blog on): `companions.mjs seo-blog` pre-fills `content-flow/config.json` with this Sanity project and Studio.
- **Self-updating help center** (help on): `companions.mjs help-center` pre-fills `help-center.config.json`; this site's schema already has its types.
- **Faceless YouTube videos**: `companions.mjs youtube <channel URL>` links the channel in the footer; posts already play YouTube embeds.

Then show the printed install commands. Never install a plugin yourself.

## Rules

- **New sites only.** Never scaffold into a folder that already has a project; `site.mjs create` refuses anyway.
- **Secrets stay out of the chat.** Tokens and the webhook secret go straight into `.env.local` and Vercel through `env.mjs`; never print, echo or ask the person to paste one into the chat. Sign-ins are theirs: ask them to run `! npx sanity login` or `! npx vercel login`.
- **Ask before anything that leaves the computer for the first time**: creating a Sanity project, a Vercel project, a domain, a commit or a push. The setup answers count as that consent for the steps they named.
- **No invented facts on the site**: no testimonials, customer logos, numbers, awards or prices that the person didn't give. Leave the section out instead.
- **Honest credit**: the footer has one "Built with launch-site-skill" line; `"credit": false` in `site.config.json` removes it. Say so if asked; never add other links back to us.
- **Degrade, don't fail**: without Sanity the sections show empty states; without Vercel the site runs locally; without Playwright take screenshots with the browser tool or skip them and say so.

## Files

- `scripts/doctor.mjs`: every prerequisite per stage (`--for local|sanity|vercel|all`), with a fix per OS; read-only.
- `scripts/site.mjs`: create a site, add or remove languages and sections, apply a look or fonts, status.
- `scripts/webhook.mjs`: create, update or check the Sanity webhook with the person's own sign-in.
- `scripts/env.mjs`: `.env.local` secrets (generate, store piped values, copy to Vercel) without printing them.
- `scripts/seed.mjs`: starter content into Sanity from a JSON file (Markdown bodies).
- `scripts/check-site.mjs`: crawl a local or live site for SEO and wiring problems.
- `scripts/companions.mjs`: pre-fill the add-ons' configs and print their install commands.
- `scripts/screenshot.mjs`: phone and desktop screenshots, light and dark (Playwright, optional).
- `presets/<name>/preset.json` + `preview.png`: the looks.
- `references/config.md`: every key of `site.config.json`.
