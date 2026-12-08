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
  - "check my site", "the share preview doesn't show" → `node <skill>/scripts/check-site.mjs <url>` and explain each ✗ and ! in plain words with the fix (for share previews, also `site-deploy` §8)
  - "use my brand colours", "change the colours to …" → `site.mjs brand` (see Setup §2), then `site-landing` to re-shoot the screenshots
  - "what's left" → the status output as a short checklist
  - add-ons → **Add-ons** below
- The folder has a site that this skill didn't make (a `package.json` with Next.js but no `site.config.json`): say this skill creates new sites, and offer to make one in a subfolder.

## Setup

Goal: a running site from a brief in a few minutes, then as much of Sanity and Vercel as the person wants. Everything is decided in **one question round and one summary**, and nothing is created until that summary is confirmed.

### 0. Check the computer

`node <skill>/scripts/doctor.mjs`: Node.js 22.12+, npm, the npm registry, Google Fonts and free disk space, each ✓, ! or ✗ with the exact fix for this OS. Exit 1 means a ✗ blocks; fix it first (show the person the `→` line; never install system software for them without asking). Without Google Fonts (offline, a blocked network), set `look.fonts` to `{ "body": "system" }` in the answers.

After the question round, if they chose Sanity or Vercel, run it again with `--for sanity` or `--for vercel` before the summary: it adds the sign-ins, `api.sanity.io` / `api.vercel.com` and git. `--json` gives the same result as data (`ok`, and per check `id`, `status`, `message`, `fix`).

### 1. Gather the brief (no questions yet)

Use what's there: the request itself, a URL they gave (read the page), a `README.md`, a `brand/` folder (`brief.md`, `logo.svg|png`, pictures), a pitch or notes they pasted. If there is nothing at all about the product, ask in one plain sentence for a few lines about it or a link, and wait.

Draft from it: name, one-line promise, who it's for, 3–6 features with the benefit of each, how it works in 3 steps, pricing (only if stated), 5–8 real questions buyers ask, the main call to action and where it goes (sign-up URL, email, waitlist), socials, legal name and country (for the legal pages).

### 2. Brand sources (one message, before the questions)

Ask in **one plain message** (free text, not `AskUserQuestion`) for what the brief and `brand/` don't already give. Leave out what you have, and say "skip" works and you'll start from a preset:

- the **logo** (a file path, or drop it in `brand/`)
- **brand colours** (hex codes, or "the green from my logo")
- **Instagram** or other social profiles (X, LinkedIn, YouTube, GitHub)
- their **current website**, if any
- **1–3 sites whose look they like**
- **fonts**, if they have them

Then use the answers:

- Read the website, the profiles and the inspiration sites with your web fetch tool. Instagram and some others block fetches: then ask for 2–3 screenshots dropped into `brand/` instead of guessing.
- Look at the logo and pictures (open the files) to pick **one accent colour** (and a page background only if the brand clearly has one, such as a cream or a dark navy) and fonts. Prefer colours they gave over ones you picked.
- Copy the logo to `brand/logo.svg|png` if it's elsewhere. Profiles found go into `socials` in the answers (`x`, `instagram`, `linkedin`, `youtube`, `github`).
- Preview the colours with `node <skill>/scripts/site.mjs brand --accent <hex> [--background <hex>] [--base clean|bold|developer] --dry-run`. It derives every light and dark colour with text contrast of at least 4.5:1, and prints a `note:` when a colour had to move to stay readable. Explain that note in plain words in the look question.

### 3. One question round (`AskUserQuestion`, 4 questions, recommended option first)

1. **How far today?** (single)
   - "Site on my computer now (recommended to start)": no accounts, about 5 minutes. Sanity and Vercel can follow any time. Sections picked in question 2 show "nothing here yet" pages until Sanity is connected.
   - "With Sanity": also creates the CMS (free Sanity account) so the sections in question 2 can be edited at `/studio`.
   - "With Sanity and live on Vercel": also deploys, connects the domain and the webhook. Vercel's free Hobby plan is for personal, non-commercial sites only; a commercial site needs Pro (about $20 per member per month).
2. **What should Sanity run for you?** (multi; none picked = a landing page alone, no Sanity account needed). One option each, with this description:
   - **Blog**: "Articles that bring visitors from search, with an RSS feed and a share picture per post. The SEO-blog add-on can write them for you."
   - **Help center**: "How-to articles grouped by category, so customers answer their own questions. The help-center add-on can keep it up to date."
   - **Changelog**: "Dated release notes (new, improved, fixed) that show the product is moving."
   - **Legal pages**: "Privacy, terms and cookies, drafted from your answers for you to review."
3. **Languages?** (single) "English only" / "English + Spanish" / "Other: list them, default first" (codes like `en`, `es`, `pt-BR`). Pick the options from the brief's language and market. The default language has no URL prefix; others get `/es`, `/fr`…
4. **Look?** (single, with previews). When step 2 found brand colours, the first option is **"From my brand (recommended)"**, previewed as the swatches and contrast lines from the `--dry-run`. Then one option per preset in `<skill>/presets/`, each with its `description` and its `preview.png` (at most 4 options in total: drop the least fitting preset). Mention that colours, fonts and logo can be changed later.

If they chose Vercel, ask one follow-up question, the **plan**, with the options and note from `site-deploy` §1 (Hobby for personal/non-commercial, Pro for commercial, Not sure). It's needed for the summary; `site-deploy` won't ask it again.

### 4. One summary to confirm

Show, in one message, two blocks.

**Content**: the name and promise, the hero headline and subtitle you'll use, the feature list, pricing (or "no pricing section"), the FAQ questions, the CTA target, the sections, languages, look, and the route names (`/blog`, `/help`, `/changelog`, `/legal`, Studio at `/studio`; renaming is possible now, e.g. `/articles`).

**What will be created**: only the stages they chose, each with its settings:

- **On this computer**: the folder (`./` if empty, else `./<slug>`), the look (preset, or the brand swatches), `npm install` (about 1 minute, ~1 GB), and the files: `site.config.json` (in git), `.launch-site/settings.json` and `.env.local` (local only, never in git).
- **Sanity**: the organization (`npx sanity organizations list`; ask only if there are several), a new project "<Name> website" (or the existing one they named), dataset `production` (public: published content is readable without a token, drafts stay private), the content types for the chosen sections, CORS origins (`http://localhost:3000`, then the live address), a viewer token "<Name> site preview" stored in `.env.local`, the starter content (which documents are published and which stay drafts, from `site-sanity` §5), and the Studio URL.
- **Vercel**: the plan, the team (`npx vercel teams list`; ask only if there are several), the project name (`<slug>`), the env var names it copies (never values), how it deploys (GitHub: the existing remote, or a new **private** repo `<slug>` created with `gh`; or straight from this computer), the address (`<slug>.vercel.app`, or their domain with the DNS records to set), and the Sanity webhook (1 of the 2 a free project allows).
- **Costs**: one line (free tiers, Vercel Pro if commercial, the domain at their registrar).

Then one `AskUserQuestion`, **"Create all of this?"**: "Create it (recommended)" · "Change something" (apply the changes they list in one go, show the summary again, don't re-ask what they didn't change) · "Only the local site for now" (drop the Sanity and Vercel blocks; they can say "connect Sanity" later). Save the confirmed plan with `site.mjs settings set` after the site exists (step 5) as `setup.confirmed` (stages, project names, plan, repo, domain).

### 5. Create and run

1. Write `answers.json` (a partial `site.config.json`, see [references/config.md](references/config.md)) and `settings.json` (the brief you drafted as `brief`, the brand sources and colours as `brand` (`{ "sources": {…}, "colors": { "accent", "background"? }, "base", "fonts"? }`) and the answers as `setup`), then run `node <skill>/scripts/site.mjs create <folder> --answers answers.json --settings settings.json --preset <look>` (`--preset brand` for "From my brand").
2. `node <skill>/scripts/site.mjs settings set setup.confirmed='<the confirmed plan as JSON>'`.
3. Follow `site-landing` to write the copy for every language, install, check and run the site, and show the screenshots.
4. If they chose Sanity: `site-sanity`. If they chose Vercel: `site-deploy` after it. The confirmed summary is their consent for every step it listed: don't ask again for those, only for anything new (a different name, a second domain).
5. End with the **Add-ons** offer, then the summary: the local URL (and live URL), the Studio URL, what's done, what's left (`site.mjs status`), and time taken.

After setup, every run reads `site.config.json` and `.launch-site/settings.json` and asks nothing it already knows. "Reset setup" means: ask the brand message and the four questions again with the saved answers as defaults, and apply the changes with `site.mjs` commands (never by recreating the folder).

## What is saved where

| File                         | In git? | What                                                                                                                                                                 | Written by                                                   |
| ---------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `site.config.json`           | yes     | Name, languages, sections, routes, look, socials, analytics, and the Sanity project ID (public; the Vercel build needs it)                                           | `site.mjs`                                                   |
| `.launch-site/settings.json` | no      | The brief, brand sources and colours, setup answers and the confirmed plan, Vercel team, project, plan and domain, Sanity organization and project name, GitHub repo | `site.mjs create`, `site.mjs settings set`, `site.mjs brand` |
| `.env.local`                 | no      | Secrets: the Sanity preview token, the webhook secret, the site address                                                                                              | `env.mjs`                                                    |
| `.vercel/`                   | no      | The Vercel CLI's link to the project                                                                                                                                 | `vercel link`                                                |

`.launch-site/` is in the site's `.gitignore`, so the settings stay on this computer. Never put a secret in it (`site.mjs settings set` refuses keys that look like one). On another computer, or after a fresh clone, the file is missing: rebuild what you can find (`npx vercel link`, `npx sanity projects list`, `git remote -v`) and save it with `site.mjs settings set`, asking only for what can't be found. Sites made with 0.1.x kept `deploy` in `site.config.json`; any `site.mjs` command moves it into the settings and says so.

## Add-ons (offer once, at the end of setup; never pre-selected)

Other open-source skills that publish into this site. `node <skill>/scripts/companions.mjs list` prints what each does and its install commands. Offer the ones whose section is on, in one multi-select question with "No thanks" first:

- **SEO blog on autopilot** (blog on): `companions.mjs seo-blog` pre-fills `content-flow/config.json` with this Sanity project and Studio.
- **Self-updating help center** (help on): `companions.mjs help-center` pre-fills `help-center.config.json`; this site's schema already has its types.
- **Faceless YouTube videos**: `companions.mjs youtube <channel URL>` links the channel in the footer; posts already play YouTube embeds.

Then show the printed install commands. Never install a plugin yourself.

## Rules

- **New sites only.** Never scaffold into a folder that already has a project; `site.mjs create` refuses anyway.
- **Secrets stay out of the chat.** Tokens and the webhook secret go straight into `.env.local` and Vercel through `env.mjs`; never print, echo or ask the person to paste one into the chat. Sign-ins are theirs: ask them to run `! npx sanity login` or `! npx vercel login`.
- **Ask before anything that leaves the computer for the first time**: creating a Sanity project, a Vercel project, a GitHub repo, a domain, a commit or a push. A confirmed setup summary (§4) is that consent for exactly the resources it listed; anything not in it gets its own question.
- **No invented facts on the site**: no testimonials, customer logos, numbers, awards or prices that the person didn't give. Leave the section out instead.
- **Honest credit**: the footer has one "Built with launch-site-skill" line; `"credit": false` in `site.config.json` removes it. Say so if asked; never add other links back to us.
- **Degrade, don't fail**: without Sanity the sections show empty states; without Vercel the site runs locally; without Playwright take screenshots with the browser tool or skip them and say so.

## Files

- `scripts/doctor.mjs`: every prerequisite per stage (`--for local|sanity|vercel|all`), with a fix per OS; read-only.
- `scripts/site.mjs`: create a site, add or remove languages and sections, apply a look, brand colours (`brand`) or fonts, read and write the local settings (`settings`), status.
- `scripts/palette.mjs`: brand colours → light and dark colours with checked contrast (used by `site.mjs brand`).
- `scripts/webhook.mjs`: create, update or check the Sanity webhook with the person's own sign-in.
- `scripts/env.mjs`: `.env.local` secrets (generate, store piped values, copy to Vercel) without printing them.
- `scripts/seed.mjs`: starter content into Sanity from a JSON file (Markdown bodies).
- `scripts/check-site.mjs`: crawl a local or live site for SEO, share-preview and wiring problems.
- `scripts/companions.mjs`: pre-fill the add-ons' configs and print their install commands.
- `scripts/screenshot.mjs`: phone and desktop screenshots, light and dark (Playwright, optional).
- `presets/<name>/preset.json` + `preview.png`: the looks.
- `references/config.md`: every key of `site.config.json`.
