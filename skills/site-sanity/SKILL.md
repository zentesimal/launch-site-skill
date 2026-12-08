---
name: site-sanity
description: >-
  Creates or connects the Sanity project behind a site made with launch-site, so its blog, help
  center, changelog and legal pages can be edited at /studio: signs in, creates a free project and
  dataset (or uses an existing one), deploys the schema, adds CORS origins, stores a preview token
  and the webhook secret without showing them, and seeds starter content drafted from the brief
  (help categories, an author, a first post, a changelog entry, legal page drafts). Use for "connect
  Sanity", "set up the CMS", "create the Sanity project", "the Studio doesn't load", "CORS error",
  "add starter content" or "my blog is empty".
---

# Sanity for the site

`<scripts>` is the `scripts/` folder of the `launch-site` skill (`../launch-site/scripts/` from this skill). Run every command from the site folder (the one with `site.config.json`). Say what each step does in one line before running it.

The site already contains everything Sanity needs: the Studio at `/studio` (`sanity.config.ts`), the schema (`schemaTypes/`), queries, preview and the webhook endpoint. This skill only creates and connects the project. Run `npm install` first if `node_modules` is missing.

Read `node <scripts>/site.mjs settings` first. When setup's confirmed summary (`setup.confirmed`) lists Sanity, that is the consent for what it named: follow it without asking again. **Run on its own** (no confirmed Sanity plan, e.g. "connect Sanity" weeks later): before step 2 creates anything, show a short "will create" block and ask once: the organization, the project name (or the existing project), dataset `production` (public), the content types for the sections that are on (`site.mjs status`), the CORS origins, the viewer token stored in `.env.local`, and the starter documents (published or draft). If no section is on yet, first ask which ones with the four options and descriptions from `launch-site` Setup §3 question 2, and add them with `site.mjs add-section`.

## 1. Sign in

`node <scripts>/doctor.mjs --for sanity` first: it says whether the Sanity CLI is signed in and `api.sanity.io` is reachable, with the fix for each ✗. Then `npx sanity whoami`. If it says you're not logged in, ask the person to run `! npx sanity login` (it opens the browser; free account with Google, GitHub or email) and wait until they say it worked.

## 2. The project

Ask once (skip if the setup answers already said "create one"):

- **"Create a new free project (recommended)"**: a project and a `production` dataset for this site.
- **"Use one I already have"**: list them with the Sanity MCP `list_projects` when it's connected, else `npx sanity projects list`. Warn that the site's schema types (`post`, `helpArticle`, `helpCategory`, `author`, `topic`, `changelogEntry`, `legalPage`, `redirect`, and the objects in `helpCenter.ts`) are added to it; if that project's Studio already defines types with those names elsewhere, stop and say which clash.

Sanity's free plan is enough for most small sites; the limits that matter here: datasets are public only (the template expects a public one), documents are capped, and a project has two webhooks (the site uses one). Say so once; for current numbers point to https://www.sanity.io/pricing.

Create:

```bash
npx sanity projects create "<Name> website" --dataset production --dataset-visibility public --json -y
```

If the account has several organizations, `npx sanity organizations list`, ask which (or use `sanity.organization` from the settings), and add `--organization <id>`. A **public** dataset lets the site read published content without a token (published pages are public anyway); drafts stay private. The template reads published content without a token, so keep the dataset public; if the person needs a private one, say the site's published reads would need the read token too (`src/lib/sanity/client.ts`), which this version doesn't do.

Write the project ID into `site.config.json` → `sanity.projectId` (and `sanity.dataset` if not `production`). It is not a secret, and the Vercel build reads it from there. The rest stays local: `node <scripts>/site.mjs settings set sanity.organization=<id> sanity.projectName="<Name> website"`.

## 3. Access

```bash
npx sanity cors add http://localhost:3000 --credentials          # the Studio at localhost:3000/studio
npx sanity tokens add "<Name> site preview" --role viewer --json -y | node <scripts>/env.mjs set SANITY_API_READ_TOKEN --json-field token
node <scripts>/env.mjs secret SANITY_REVALIDATE_SECRET
node <scripts>/env.mjs status
```

The token goes from the CLI straight into `.env.local`; never print it, never ask for it in the chat. If `tokens add` fails (older CLI, no permission): give the link `https://www.sanity.io/manage/project/<id>/api#tokens` → Add API token, Viewer, and ask them to paste it after `SANITY_API_READ_TOKEN=` in `.env.local` themselves.

## 4. Schema

```bash
npx sanity schema deploy
```

So the Sanity MCP, the API and the companion skills see the types. Re-run it after any change in `schemaTypes/`.

## 5. Starter content

Draft `.launch-site/seed.json` from the brief, the setup answers and `site.config.json` (format: `node <scripts>/seed.mjs --example`). Only for the sections that are on:

- **Author** (blog): the person's name and profile URL. Published.
- **Help categories** (help): 3–5 from the product's main jobs (Getting started, Account and billing, one per main feature…), with `order`. Published: articles can only reference published categories. Optionally one article draft, "Getting started", with real steps from the brief.
- **First post** (blog): a short draft, "Why we built <Name>", from the brief, in the person's voice. Draft.
- **Changelog** (changelog): "<Name> is live", kind `new`, today. Draft.
- **Legal pages** (legal): one draft per slug in `sections.legal`, in each language, from the legal name, country, contact email and what the site actually collects (analytics provider, sign-up form, cookies only with `ga4`). Start each body with: "Draft generated from your answers. It is not legal advice: review it, ideally with a lawyer, before publishing." Keep them generic and factual; never claim certifications or compliance the person didn't state.

```bash
node <scripts>/seed.mjs .launch-site/seed.json
```

It writes through the Sanity CLI with the person's sign-in. Without the CLI (or if it fails on permissions), run it with `--emit` and create the printed documents with the Sanity MCP `create_documents` (then `publish_documents` for the ones without `drafts.`).

## 6. Check

1. Restart `npm run dev` (it read the old config) and open `http://localhost:3000/studio`: the person signs in with the same Sanity account and sees the menu with only their sections.
2. Publish one draft in the Studio; within a minute it shows on the site (locally pages refresh every 60 s; live, the webhook makes it instant).
3. In the Studio's **Presentation** tab, the page opens with the draft and click-to-edit overlays (needs the preview token).

Tell the person: drafts (first post, legal pages) wait for their review in the Studio; legal pages 404 until published. Then continue with `site-deploy` if they chose Vercel.

## When something fails

| Symptom                                   | Fix                                                                                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Studio says "CORS origin not allowed"     | `npx sanity cors add <origin> --credentials` for that exact origin (localhost port, the Vercel URL, the domain)                         |
| Studio says the project ID is missing     | `sanity.projectId` empty in `site.config.json`, or the dev server started before it was set: restart it                                 |
| Pages stay empty                          | `npx sanity documents query '*[_type=="post"]{_id,language}'`: documents must be published and have `language` equal to a site language |
| Preview shows published content only      | `SANITY_API_READ_TOKEN` missing or invalid: redo step 3; restart the dev server                                                         |
| `schema deploy` fails to load the config  | run `npm run build` to see the real error in `sanity.config.ts` or `schemaTypes/`                                                       |
| Help-center skill says the schema clashes | it shouldn't: `schemaTypes/helpCenter.ts` is its own file. If it was renamed, rename it back                                            |

## Rules

- Never delete projects, datasets or documents. Never print tokens or the secret.
- Creating a project or seeding content changes the person's account: do it only when setup or the person asked for it.
- The blog and help-center companion skills write into this same schema; don't rename types or fields they use (`post`, `helpArticle`, `helpCategory`, `faqItem`, `callout`, `quote`, `table`).
