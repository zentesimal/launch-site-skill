# Next.js and Sanity starter template with a blog, help center and changelog

[`templates/next-site`](../templates/next-site/) is an open-source Next.js and Sanity starter with a landing page, a blog, a help center, a changelog and legal pages already built. Sanity Studio is part of the app, at `/studio`. It's MIT-licensed and works without Claude. It belongs to [Launch Site](https://github.com/zentesimal/launch-site-skill), whose Claude Code skills can fill it in and deploy it for you.

## What's included

| Part          | What you get                                                                               |
| ------------- | ------------------------------------------------------------------------------------------ |
| Landing pages | Copy in one typed file per language; a new page is one entry in that file                  |
| Blog          | Authors, topics, cover pictures, quick summaries, FAQs, related posts, RSS                 |
| Help center   | Categories, table of contents, FAQs, related articles                                      |
| Changelog     | Dated entries: new, improved, fixed                                                        |
| Legal pages   | Privacy, terms and cookies, one document each                                              |
| Studio        | Embedded at `/studio`, with draft previews and click-to-edit                               |
| Languages     | Default at `/`, others at `/es`, `/fr`…, with hreflang links                               |
| SEO           | Sitemap, robots, canonical links, JSON-LD, generated share pictures, redirects, `llms.txt` |

The stack is Next.js 16 (App Router), React 19, Sanity 6, Tailwind CSS 4 and TypeScript.

## Run it

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/zentesimal/launch-site-skill.git
cp -R launch-site-skill/templates/next-site my-site
cd my-site
mv gitignore.template .gitignore
npm install
npm run dev
```

Open `http://localhost:3000`. It runs without a Sanity project: the landing page works, the blog, help center and changelog show empty pages, and legal pages return a 404 until you publish them.

Then change two files:

- `src/content/en.ts`: your copy.
- `site.config.json`: name, languages, sections, colours and fonts. Every key is in the [configuration reference](../skills/launch-site/references/config.md).

`npm run check` runs the types, the linter and the content tests.

## Connect Sanity

From your site's folder:

```bash
npx sanity login
npx sanity projects create "My site" --dataset production --dataset-visibility public
```

Put the project ID in `site.config.json`, under `sanity.projectId`. Then:

```bash
npx sanity cors add http://localhost:3000 --credentials
npx sanity schema deploy
```

Restart `npm run dev` and open `http://localhost:3000/studio`. Draft previews also need a viewer token in `.env.local`, as `SANITY_API_READ_TOKEN`.

The dataset has to be public, because the site reads published content without a token. Drafts stay private.

## Content model

| Type                          | Used for                        |
| ----------------------------- | ------------------------------- |
| `post`, `author`, `topic`     | Blog                            |
| `helpArticle`, `helpCategory` | Help center                     |
| `changelogEntry`              | Changelog                       |
| `legalPage`                   | Legal pages                     |
| `redirect`                    | Redirects managed in the Studio |

## How new content appears without a redeploy

Pages are static. When you publish, a Sanity webhook calls `/api/revalidate`, which checks the signature and clears the cache for that document and the lists, the sitemap, RSS and `llms.txt`. The signing secret is `SANITY_REVALIDATE_SECRET`. The script [`webhook.mjs`](../skills/launch-site/scripts/webhook.mjs) creates the webhook with your own Sanity sign-in.

## When another starter fits better

- **[SanityPress](https://github.com/nuotsu/sanitypress)**: editors build pages from modules inside Sanity. Here, landing pages live in code and only articles live in Sanity.
- **[Turbo Start Sanity](https://github.com/robotostudio/turbo-start-sanity)**: a monorepo with a page builder and a separate Studio app, for teams that want shared packages.
- **This one**: you want the help center, changelog and legal pages next to the blog from the start, and you're fine with landing page copy in code.

Reviewed in December 2026 from each repository.

## Related

- [How to build a website with Claude Code](build-a-website-with-claude-code.md)
- [Back to the README](../README.md)
