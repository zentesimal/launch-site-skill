# Launch Site: open-source AI website builder for Claude Code

[![skills.sh](https://skills.sh/b/zentesimal/launch-site-skill)](https://skills.sh/zentesimal/launch-site-skill)

**English** · [Español](docs/i18n/README.es.md) · [简体中文](docs/i18n/README.zh-CN.md)

**An open-source website builder that runs in Claude Code and turns a few lines about your product into a fast Next.js website: a landing page in your words, plus a blog, help center, changelog and legal pages, live on Vercel.** A free, open-source [alternative to Lovable, v0 and Framer](#how-launch-site-compares-with-lovable-v0-framer-and-open-source-builders) for marketing and content websites, with code you own. One or several languages, SEO done, and new posts show up without a redeploy. For solopreneurs, indie hackers and vibecoders who want a real site today and a stack they can grow.

**How it runs today:** as a set of [Claude Code](https://claude.com/claude-code) skills you install as a plugin. The site it builds is plain Next.js and Sanity code that's yours, with no lock-in to this tool. Other ways to run it are on the [roadmap](#roadmap).

Built and used by [Zentesimal](https://zentesimal.com/?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill), AI agents for customer support. It packages the setup behind our own website. Free and MIT-licensed.

[Quickstart](#quickstart) · [Use cases](#use-cases) · [Alternatives](#how-launch-site-compares-with-lovable-v0-framer-and-open-source-builders) · [Guides](#guides) · [FAQ](#faq) · [Costs](#plans-and-costs) · [Requirements](#requirements)

![A site made from the example brief: the landing page, dark mode and the Spanish version](docs/demo.gif)

## Quickstart

1. **Install** in Claude Code:

   ```
   /plugin marketplace add zentesimal/launch-site-skill
   /plugin install launch-site@launch-site-skill
   ```

   Or with the [skills CLI](https://skills.sh/docs):

   ```bash
   npx skills add zentesimal/launch-site-skill
   ```

   Or clone this repo and run `claude --plugin-dir <path-to-the-clone>`.

2. **Ask**, in an empty folder:

   ```
   make me a website for <your product, a link to it, or a few lines about it>
   ```

   It asks for your brand sources (logo, colours, Instagram or other profiles, your current site, sites you like), then one round of four questions (how far to go today, what Sanity should run, which languages, which look). It shows one summary: the copy it drafted from your brief and every resource it will create (Sanity project, Vercel project, GitHub repo, domain) with their settings. Nothing is created until you confirm.

3. **Get**: the site running at `http://localhost:3000` with phone and desktop screenshots, in about **5 minutes** with no account (measured from the first prompt: about 1 minute for `npm install`, the rest is Claude writing the copy). Say `connect Sanity` and `deploy it` when you want the CMS and the live site; each takes a few minutes plus one sign-in.

Try it with no brief of your own: [`examples/acme-invoice/`](examples/acme-invoice/) is an invented invoicing app with a brief, the setup answers and the copy the skill wrote.

## What you get

- **A landing page in your words**: hero, features, how it works, pricing, testimonials, FAQ and a call to action, written from your brief (never invented testimonials, logos or numbers). More landing pages (`/pricing`, `/for-agencies`) are one entry in a content file.
- **A blog** with authors, topics, cover pictures, quick summaries, FAQs, related posts and an RSS feed.
- **A help center** with categories, a table of contents per article, FAQs and related articles.
- **A changelog** and **legal pages** (privacy, terms, cookies), drafted from your answers for you to review.
- **Everything editable at `/studio`**: Sanity Studio is part of the site, with live previews and click-to-edit on drafts.
- **Fresh without redeploys**: publishing in the Studio calls a webhook that refreshes the page, the lists, the sitemap, RSS and `llms.txt` in seconds.
- **Languages**: the default one at `/`, others at `/es`, `/fr`…, with hreflang links, translated site texts and a language menu. The site's own words ship in English, Spanish, French, German and Portuguese.
- **SEO and AI search**: titles and descriptions per page, canonical links, sitemap, robots, structured data (Organization, WebSite, BlogPosting, TechArticle, FAQPage, BreadcrumbList), `llms.txt` and `llms-full.txt`, redirects managed in Sanity.
- **Share previews that show up**: Open Graph and X card tags on every page, and a generated 1200×630 picture per page with your logo, colours and fonts, cached for a year so platforms never time out on it. `check-site.mjs` fetches it the way Facebook, X, LinkedIn and Slack do.
- **Fast and accessible**: static pages, Tailwind CSS, light and dark themes, a 16px gutter and no sideways scrolling on phones, skip link, visible focus.
- **Yours**: plain Next.js code in your folder. No lock-in to this skill: once it's made, it's a normal Next.js + Sanity project.

## Use cases

- **Launch a product website from a brief:** a landing page with your features, pricing and FAQ, running on your computer before you open any account. See [how to build a website with Claude Code](docs/build-a-website-with-claude-code.md).
- **Start a company blog you own:** posts in Sanity with authors, topics, RSS and structured data, on your own domain.
- **Add a help center and a changelog to the same site:** one CMS and one design instead of a separate tool for each.
- **Publish in several languages:** the same pages at `/`, `/es`, `/fr`…, with hreflang links and translated site texts.
- **Make landing pages per audience:** `/pricing` or `/for-agencies` is one entry in a content file, with its own title, description and share picture.
- **Start from a Next.js and Sanity template:** use the app on its own, with or without Claude. See [the Next.js and Sanity starter](docs/nextjs-sanity-starter-template.md).

It makes new content websites. It doesn't build web apps, online stores, logins or contact forms, and it can't yet be added to a site you already have ([roadmap](#roadmap)).

## How Launch Site compares with Lovable, v0, Framer and open-source builders

| Option                                                                                           | What it is                                                                                                                                   | Best when                                                                                            |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [Lovable](https://lovable.dev)                                                                   | Hosted AI platform that builds full-stack web apps from a chat, priced by credits, with Git sync for the code                                | You're building an app with a backend, a database and user accounts                                  |
| [v0](https://v0.app)                                                                             | Vercel's hosted AI builder for interfaces and full-stack apps in Next.js and React, deployed to Vercel                                       | You want to prompt, preview and edit an interface in the browser                                     |
| [Framer](https://www.framer.com)                                                                 | Hosted visual site builder with a CMS, hosting and AI agents                                                                                 | You want to design on a canvas and never touch code                                                  |
| [bolt.diy](https://github.com/stackblitz-labs/bolt.diy), [Dyad](https://github.com/dyad-sh/dyad) | Open-source AI app builders you run yourself with your own model keys                                                                        | You want a Lovable-style app builder on your computer                                                |
| [HugoBlox](https://github.com/HugoBlox/kit)                                                      | Open-source site framework on Hugo, with AI page generation and content in Markdown files                                                    | You want a static site with no database and everything in Markdown                                   |
| [Croftweaver](https://github.com/karero/croftweaver)                                             | Open-source website skills for Claude Code, Codex and Antigravity that build an Astro site on Cloudflare                                     | You prefer Astro and Cloudflare, or use Codex or Antigravity                                         |
| **This repo**                                                                                    | Open-source Claude Code skills that build a Next.js site with a landing page, blog, help center, changelog and legal pages, hosted on Vercel | You use Claude Code and want a content website whose code is yours, with a CMS other people can edit |

Reviewed in December 2026 from each product's own page or repository.

## The skills

Start with `launch-site`; it sends each request to the right one.

| Skill          | Job                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------ |
| `launch-site`  | The entry point: setup, status, live checks, add-ons                                             |
| `site-landing` | Copy and landing pages in every language, the look, running the site locally with screenshots    |
| `site-sanity`  | Creates or connects the Sanity project: Studio, schema, preview token, CORS, starter content     |
| `site-deploy`  | Vercel project, env vars, Git or CLI deploys, custom domain, the Sanity webhook and a live check |

Things to say: `add a pricing page` · `add French` · `make it darker` · `use my logo` · `add a changelog` · `connect my domain` · `check my site` · `what's left to set up`.

## Looks

Three neutral looks to start from, or your own brand: give one colour (or let the skill pick it from your logo, site or Instagram) and `site.mjs brand` derives every light and dark colour with readable contrast (4.5:1 or more). Every colour, the corner radius and the fonts (any Google font) can be changed in `site.config.json`.

![The clean, bold and developer looks, each on desktop in light mode and on a phone in dark mode](docs/presets.png)

| Look        | Feel                                                                           |
| ----------- | ------------------------------------------------------------------------------ |
| `clean`     | White and slate with a blue accent, Inter. Calm; fits most products            |
| `bold`      | Warm off-white, violet accent, Space Grotesk headings. Consumer apps, creators |
| `developer` | Dark first, emerald accent, Geist. Developer tools and APIs                    |

## Plans and costs

> [!WARNING]
> **Vercel's free Hobby plan is for personal, non-commercial use only.** Vercel's [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines) and [Hobby plan docs](https://vercel.com/docs/plans/hobby) say that all commercial use needs a Pro or Enterprise plan, and their [terms](https://vercel.com/terms) let them shut down Hobby projects. A site for a product or business that makes money (sign-ups, sales, client work) belongs on **Pro (about $20 per member per month)**. Gray areas, such as a free side project that supports a business, aren't settled publicly: ask Vercel when unsure. `site-deploy` asks which plan you're on before it deploys.

- **Sanity's free plan** works for most small sites. Limits that matter here (check [sanity.io/pricing](https://www.sanity.io/pricing) for the current ones): public datasets only (the template expects a public one), a cap on documents, and **two webhooks per project** (this site uses one).
- **Domain**: whatever your registrar charges; the skill never buys one.
- **Everything else** (Next.js, the template, the skills) is free and open source.

## Configuration

One file, `site.config.json`, at the root of your site, holds only what you changed: name, languages, sections, route names, Sanity project ID, look, analytics and the credit line. The defaults live next to it in `site.defaults.json` (don't edit it); [`site.config.example.json`](site.config.example.json) shows a typical one. Every key is documented in [`skills/launch-site/references/config.md`](skills/launch-site/references/config.md). Your copy lives in `src/content/<language>.ts`; secrets live in `.env.local` and Vercel, never in the config.

| Key                  | Default                                        |                                                                                      |
| -------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| `languages`          | `{ "default": "en", "others": [] }`            | Default at `/`, others prefixed                                                      |
| `sections`           | blog, help, changelog, legal all on            | Turn any off; a landing page alone needs no Sanity                                   |
| `routes`             | `blog`, `help`, `changelog`, `legal`, `studio` | Rename them (`articles`, `docs`, …)                                                  |
| `look`               | the `clean` preset                             | Colours for light and dark, radius, fonts (`"system"` downloads none), default theme |
| `ogImage`            | `null` (a generated card per page)             | A designed share picture for the home page                                           |
| `analytics.provider` | `none`                                         | `vercel`, `plausible` or `ga4` (with a consent banner)                               |
| `credit`             | `true`                                         | The footer's "Built with launch-site-skill" line                                     |

### What stays on your computer

| File                         | In git? | What                                                                                                             |
| ---------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `site.config.json`           | yes     | The settings above. The Sanity project ID is public and the Vercel build needs it                                |
| `.launch-site/settings.json` | no      | The brief, brand sources, setup answers, Vercel team, project, plan and domain, Sanity organization, GitHub repo |
| `.env.local`                 | no      | Secrets: the Sanity preview token and the webhook secret                                                         |
| `.vercel/`                   | no      | The Vercel CLI's link                                                                                            |

The skills read both files on every run, so they never ask twice. `site.mjs settings` shows the local one.

## Your brand kit

Put these in a `brand/` folder before you start (all optional):

```
brand/
├── brief.md     # a few lines about the product, the audience, pricing, the questions buyers ask
├── logo.svg     # or logo.png: copied to public/ and used in the header, footer, favicons and share pictures
└── *.png        # optional: screenshots of your Instagram or of sites you like, for colours and feel
```

Or just answer the brand question at setup: colours as hex codes, links to your site and profiles, sites whose look you like.

## Requirements

### Required

| What                                                                       | Why                                                               | Install / check                                                                      |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Claude Code                                                                | runs the skills                                                   | [claude.com/claude-code](https://claude.com/claude-code)                             |
| Node.js 22.12+ (24 LTS recommended)                                        | builds and runs the site; Sanity's packages prefer 22.22+         | `node -v`, or `node skills/launch-site/scripts/doctor.mjs` (the skill runs it first) |
| npm (or pnpm / bun)                                                        | installs the site's packages                                      | comes with Node                                                                      |
| About 1.5 GB of free disk                                                  | `node_modules` (Next.js, Sanity Studio, Vercel CLI) and the build | `doctor.mjs` checks it                                                               |
| Network: `registry.npmjs.org`, `fonts.googleapis.com`, `fonts.gstatic.com` | `npm install`, and Next.js downloads your fonts at build time     | Building offline? Set `look.fonts` to `{ "body": "system" }`                         |

Check all of it at once, read-only, with the fix for each missing piece on your OS:

```bash
node skills/launch-site/scripts/doctor.mjs --for all     # or --for local | sanity | vercel; --json for scripts
```

### Optional

| What                                                                                       | Turns on                                                        | Notes                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A Sanity account (free plan)                                                               | blog, help center, changelog, legal pages, `/studio`            | Signs in from the terminal (`npx sanity login`). Calls `api.sanity.io` and your project's API and CDN. Without it the sections show "nothing here yet". See [Plans and costs](#plans-and-costs) |
| A Vercel account (Hobby is free for personal sites; **a commercial site needs Pro**)       | the live site, deploys on every push, previews on pull requests | Signs in from the terminal (`npx vercel login`). Calls `api.vercel.com`. See [Plans and costs](#plans-and-costs)                                                                                |
| A GitHub repository                                                                        | deploys on every push                                           | The skill connects it with `vercel git connect` and asks you to give Vercel access if it can't see the repository. Without one, it deploys from your computer                                   |
| A domain                                                                                   | your own address                                                | You set two DNS records at your registrar; the skill shows them                                                                                                                                 |
| Playwright (`npm install` in `skills/launch-site`, then `npx playwright install chromium`) | automatic screenshots                                           | Without it, Claude uses its browser tool or skips them                                                                                                                                          |
| Analytics (Vercel, Plausible or Google Analytics)                                          | visitor stats                                                   | Off by default. Google Analytics loads only after a visitor accepts the cookie banner                                                                                                           |

No account is needed to get a running site. The skills send nothing to us and contain no telemetry; the only network calls are the ones above. Your visitors' browsers load pictures from `cdn.sanity.io`, YouTube videos you embed from `youtube-nocookie.com`, and the analytics script you turn on, if any; nothing else.

The scripts are plain Node.js and are written to run on macOS, Linux and Windows (Windows not tested yet; tell us in an issue). The Sanity and Vercel command-line tools have their own usage telemetry (`npx sanity telemetry disable`, `npx vercel telemetry disable`).

## Works with our other open-source skills (optional)

The site uses the same Sanity schema as these, so they publish into it with no mapping. At the end of setup the skill offers to pre-fill their config; you install them yourself.

- [**Self-Healing Autopilot SEO Blog**](https://github.com/zentesimal/automatic-seo-marketing-AI?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill): finds what your buyers search for, writes, reviews and illustrates posts, publishes them on a schedule and keeps them up to date.
- [**Self-Updating Help Center**](https://github.com/zentesimal/self-updating-help-center-skill?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill): plans the help center from your support tickets, writes articles with real screenshots, and flags the ones a release made stale.
- [**Faceless YouTube Video Creator**](https://github.com/zentesimal/faceless-youtube-video-creator-skill?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill): makes explainer videos locally; posts play YouTube links in the page and the footer links your channel.

## Use the template without Claude

[`templates/next-site/`](templates/next-site/) is a complete Next.js app. Copy it, rename `gitignore.template` to `.gitignore`, put your copy in `src/content/en.ts` and your settings in `site.config.json`, then `npm install && npm run dev`. The scripts in `skills/launch-site/scripts/` (`site.mjs`, `env.mjs`, `seed.mjs`, `check-site.mjs`) run from a plain terminal too.

## Guides

- [How to build a website with Claude Code](docs/build-a-website-with-claude-code.md): from a brief to a live site, what each step creates and what it costs.
- [Next.js and Sanity starter template](docs/nextjs-sanity-starter-template.md): the landing page, blog, help center and changelog as a plain template, with its content model.

## FAQ

**Can Claude Code build a full website?**
Yes. With these skills it writes the copy, builds a Next.js site, runs it on your computer and, if you want, creates the Sanity project and deploys to Vercel. You confirm one summary before anything is created.

**How much does it cost to build a website with Claude Code?**
This project is free. You need access to Claude Code, which is part of Claude's paid plans ([prices](https://claude.com/pricing)). A site on your computer needs nothing else. To go live, Sanity has a free plan, Vercel is free for personal sites and about $20 per member per month for commercial ones, and a domain is optional. See [Plans and costs](#plans-and-costs).

**Do I need to know how to code?**
Not for the usual path: you answer questions in plain language and edit posts and articles in Sanity Studio. You do need Claude Code and Node.js installed. Landing page copy lives in a code file, which you can ask Claude to change.

**Is it an open-source alternative to Lovable or v0?**
For content websites, yes. For web apps with logins or a database, no: Lovable, v0, bolt.diy or Dyad fit better. See the [comparison](#how-launch-site-compares-with-lovable-v0-framer-and-open-source-builders).

**Do I own the code, and what happens if I stop using the skill?**
The site is plain Next.js code in your folder and it keeps working without the skill. Your blog and help articles live in your own Sanity project.

**Do I need Sanity?**
Only for the blog, help center, changelog and legal pages. A landing page alone needs no Sanity account.

**Can I host it somewhere other than Vercel?**
The skills only deploy to Vercel today. Netlify and Cloudflare are ideas on the [roadmap](#roadmap).

**Can I use it without Claude Code?**
The skills need Claude Code. The [template](#use-the-template-without-claude) and its scripts run without it.

**Will it invent testimonials or numbers for my page?**
Its instructions forbid it: testimonials, customer logos, figures and prices you didn't give are left out. Read the copy before you publish, as with anything an AI writes.

## Roadmap

Ideas we're considering for upcoming versions. Want one sooner, or have another? [Open an idea issue](../../issues/new?template=idea.md) and say why.

**Status:** ✅ Shipped · 🔜 Next · 🤔 Considering

| Idea                                         | What it would do                                                                                                                   | Status             |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Landing, blog, help center, changelog, legal | A site from a brief in one or several languages, Sanity at `/studio`, Vercel with a refresh webhook                                | ✅ Shipped (0.1.0) |
| Tested end to end on real accounts           | The Sanity and Vercel steps run on fresh accounts, with timings for the full launch in this README                                 | 🔜 Next            |
| Add to an existing Next.js site              | Add the blog, help center, changelog or legal pages (and the Studio) to a site you already have, without touching its landing page | 🔜 Next            |
| Separate Studio                              | The Studio as its own app on `<name>.sanity.studio`, for teams and faster builds                                                   | 🔜 Next            |
| Run it outside Claude Code                   | Use it from other AI coding tools, a plain command line or a web app, not only as Claude Code skills                               | 🤔 Considering     |
| A blog without a Sanity account              | Start with a Sanity project you claim later (`sanity new`, 72 hours to claim), so the first post comes before any sign-up          | 🤔 Considering     |
| More hosts                                   | Netlify and Cloudflare Pages next to Vercel                                                                                        | 🤔 Considering     |
| More section types                           | Logo walls with images, comparison tables, video, a contact form, a waitlist                                                       | 🤔 Considering     |
| More looks                                   | Editorial and playful presets, and a look made from your logo's colours                                                            | 🤔 Considering     |
| Site search                                  | Search across the help center and the blog                                                                                         | 🤔 Considering     |
| Private datasets                             | Read published content with a token, for projects that keep their dataset private                                                  | 🤔 Considering     |
| More languages for the site's own words      | Italian, Dutch, Polish, Japanese and more, beside today's English, Spanish, French, German and Portuguese                          | 🤔 Considering     |

## Built by Zentesimal

[Zentesimal](https://zentesimal.com/?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill) builds AI agents that answer and resolve customer support conversations. Our website runs on this same stack (a code-first landing page, a Sanity blog and help center, a webhook that keeps it fresh), and this repo is that setup made reusable.

What links back to us, and how to turn it off:

- This README and the plugin's author field.
- One line in your site's footer, "Built with launch-site-skill", linking to this repo. `"credit": false` in `site.config.json` removes it.
- The add-on offer at the end of setup (our other open-source skills); never pre-selected, and "No thanks" is the first option.

**When this isn't enough:** once your help center has answers, a Zentesimal Play can use them to answer your customers' tickets and chats for you.

## License

MIT for code and docs ([LICENSE](LICENSE)). Packages the site installs and the fonts it downloads keep their own licences ([THIRD_PARTY.md](THIRD_PARTY.md)). The Zentesimal name and logo are trademarks and aren't covered by the MIT licence. Next.js and Vercel are trademarks of Vercel, Inc.; Sanity is a trademark of Sanity AS; Google Fonts and YouTube are trademarks of Google LLC. Other product names belong to their owners. This project isn't affiliated with or endorsed by any of them.
