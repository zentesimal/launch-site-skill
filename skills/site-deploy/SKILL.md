---
name: site-deploy
description: >-
  Puts a site made with launch-site live on Vercel and wires it to Sanity: links or creates the
  Vercel project, copies the env vars without showing secrets, deploys through GitHub (every push
  deploys, previews on pull requests) or straight from this computer, connects a custom domain with
  the DNS records to set, then adds the production CORS origin and the Sanity webhook so published
  content refreshes pages, the sitemap, RSS and llms.txt at once, and checks the live site. Use for
  "deploy", "go live", "put it on Vercel", "connect my domain", "content doesn't update on the live
  site", "pushing doesn't update the site", "connect GitHub to Vercel", "set up the webhook" or
  "check the live site".
---

# Deploy on Vercel

`<scripts>` is the `scripts/` folder of the `launch-site` skill (`../launch-site/scripts/` from this skill). Run commands from the site folder. Say what each step does in one line before running it.

Before anything: `npm run build` passes locally, and `node <scripts>/doctor.mjs --for vercel` has no ✗ other than `vercel.login` (signing in is step 1). Fix them first.

Read `node <scripts>/site.mjs settings`: `vercel.*` (plan, team, project, domain, mode) and `github.repo` may already be known, and `setup.confirmed` may list what to create. A confirmed summary that lists Vercel is the consent for what it named: don't ask again for those. **Run on its own** (no confirmed Vercel plan): after step 1, show a short "will create" block and ask once: the team, the project name, the env var names it copies (never values), how it deploys (GitHub remote, a new private repo, or from this computer), and the address (`<slug>.vercel.app` or their domain). Every answer is saved with `site.mjs settings set`, never in `site.config.json`.

## 1. The plan, then sign in

Skip this question when `vercel.plan` is already in the settings (setup asked it). Otherwise, before anything is created, ask once (`AskUserQuestion`), with this note in the question: "Vercel's free Hobby plan is for personal, non-commercial use only; Vercel's fair use guidelines say all commercial use needs Pro (about $20 per member per month), and Vercel can shut down Hobby projects. A site for a product or business that makes money belongs on Pro."

- **"Personal or non-commercial site: Hobby (free)"**
- **"Commercial site: I have or will get Pro"**: they upgrade the team at vercel.com/account/billing themselves; deploy to that team.
- **"Not sure"**: give the links (https://vercel.com/docs/limits/fair-use-guidelines, https://vercel.com/docs/plans/hobby), suggest asking Vercel for gray areas, and continue only when they choose.

Never pick the plan for them and never upgrade on their behalf. Save the answer: `node <scripts>/site.mjs settings set vercel.plan=hobby` (or `pro`). Then `npx vercel whoami` (the template pins the Vercel CLI as a dev dependency, so `npx vercel` is always the same version). If not signed in, ask the person to run `! npx vercel login` (GitHub sign-in makes step 4 simpler) and wait.

## 2. The project

```bash
npx vercel link --yes --project <slug-of-name>            # creates it if it doesn't exist
```

With several teams (`npx vercel teams list`), ask which (or use `vercel.team` from the settings) and add `--scope <team>`. Save them locally: `node <scripts>/site.mjs settings set vercel.project=<slug> vercel.team=<team>`. `.vercel/` and `.launch-site/` are gitignored, so none of it reaches the repo.

The site's `vercel.json` sets `"framework": "nextjs"`. Without it, a project that `vercel link --yes` creates can get the **Other** preset, and every page answers 404 (`x-vercel-error: NOT_FOUND`) even though the deploy is Ready. Sites made before 0.2.1 get the file from any `site.mjs` command; commit it before deploying. If `npx vercel project inspect <slug>` still shows `Framework Preset  Other`, set it to Next.js in the project settings (Build and Deployment).

## 3. Env vars

```bash
node <scripts>/env.mjs vercel SANITY_API_READ_TOKEN SANITY_REVALIDATE_SECRET
```

Values go from `.env.local` to Vercel on stdin; production and preview copies are marked sensitive. Only the keys that exist: a landing page with no Sanity has none. Never send `SANITY_API_WRITE_TOKEN`. The project ID and dataset are in `site.config.json`, not env vars.

`NEXT_PUBLIC_SITE_URL` comes in step 5, once the address is known. Until then the site uses Vercel's production URL (`VERCEL_PROJECT_PRODUCTION_URL`) for canonical links and the sitemap.

## 4. Deploy

Look at `vercel.mode` in the settings (`auto` when missing), `github.repo`, and `git remote get-url origin`. Git mode is the goal whenever the code is or will be on GitHub: every push to the main branch deploys and pull requests get preview URLs. Uploading from this computer is the fallback, never a silent one.

**Already in CLI mode with a GitHub remote** (`vercel.mode=cli`, or `doctor.mjs --for vercel` shows `! vercel.git`): before anything else, say that pushes don't update the live site and offer once to connect it (steps 2–3 below).

### Git mode

1. **Code on GitHub first.** With a remote, push what's there (show `git status` and ask before the first commit and push, unless the confirmed summary covered it). With a new repo in the confirmed summary, create it now: `gh repo create <owner>/<name> --private --source . --push`. Save `github.repo=<owner/name>`.
2. **Connect:** `npx vercel git connect`. It fails when Vercel's GitHub app can't see the repo, which is the usual case for a **new private repo** and for repos in an **organization** where the app was installed for "Only select repositories". Don't fall back: tell the person, in one message, to open https://github.com/apps/vercel/installations/new, pick the account or organization, and give it access to this repo (for an organization, an owner may have to approve). Wait for them, then run `git connect` again. Only if they say they'd rather not, use CLI mode, and say in that message that pushes won't deploy until it's connected.
3. **First deploy from Git:** `git commit --allow-empty -m "Deploy on Vercel" && git push` (or push the pending commits). Find it with `npx vercel ls <project>` and wait for **Ready**. `node <scripts>/doctor.mjs --for vercel` should now show `✓ vercel.git`.

Save it: `site.mjs settings set vercel.mode=git github.repo=<owner/name>`.

### CLI mode (no GitHub, or the person chose it)

`npx vercel deploy --prod` (the site's `npm run deploy` runs the same). Save `site.mjs settings set vercel.mode=cli`. Offer once to put the code on GitHub for automatic deploys; a repo listed in the confirmed summary is created without asking again, then follow Git mode from step 2.

Get the production URL from the deploy output (`https://<project>.vercel.app`).

## 5. Address and domain

Ask whether they have a domain (Other: type it). Skip if not: the `vercel.app` address works.

```bash
npx vercel domains add <domain> <project>
npx vercel domains add www.<domain> <project> --redirect <domain> --redirect-status-code 308
npx vercel domains inspect <domain>                    # the DNS records to set at the registrar
```

Show the records in a small table (type, name, value) and say where people usually set them (the registrar's DNS page). DNS can take minutes to hours.

Then the site address, used for canonical links, the sitemap and social cards:

```bash
node <scripts>/env.mjs set NEXT_PUBLIC_SITE_URL --value https://<domain or project>.vercel.app
node <scripts>/env.mjs vercel NEXT_PUBLIC_SITE_URL --env production
```

Set `url` in `site.config.json` (the site reads it) and `site.mjs settings set vercel.domain=<domain>`, and redeploy (Git mode: commit and push after asking; CLI mode: `npm run deploy`).

## 6. Wire Sanity to the live site (sites with Sanity sections)

```bash
npx sanity cors add https://<address> --credentials        # the Studio at <address>/studio
node <scripts>/webhook.mjs                                  # uses NEXT_PUBLIC_SITE_URL from .env.local
```

Sanity's free plan allows two webhooks per project; this uses one. The webhook calls `<address>/api/revalidate` on every publish, update or delete of the site's document types, signed with `SANITY_REVALIDATE_SECRET` (read from `.env.local`, never printed). Re-running it updates the same webhook, e.g. after the domain changes. If the person's Sanity role can't create webhooks, it fails with 401/403: ask a project admin, or give them the values to add at `https://www.sanity.io/manage/project/<id>/api/webhooks` (URL, filter `_type in ["post","author","topic","helpArticle","helpCategory","changelogEntry","legalPage","redirect"]`, projection `{_type, slug, language}`, trigger on create, update and delete, secret = the value in `.env.local`, which they copy themselves).

## 7. Check it live

```bash
node <scripts>/check-site.mjs https://<address>
```

Explain every ✗ in plain words with its fix. Then a live test: publish a small change in `<address>/studio`, reload the page after a few seconds, and confirm it changed without a redeploy. `node <scripts>/webhook.mjs --check` shows the webhook's last deliveries (status 200 = working; 401 = the secret on Vercel differs from `.env.local`; 503 = the secret isn't set on Vercel).

## 8. Check the share preview

`check-site.mjs` already fetched the home page and its picture the way Facebook, X, LinkedIn and Slack do (the `share preview:` lines). Then show the person how it will look and how to clear old previews:

- See it as people will: `https://www.opengraph.xyz/url/<the URL, encoded>` (check-site prints the link).
- **Platforms cache previews.** A link shared before the site was live (or before a fix) keeps its old, empty preview: LinkedIn for about 7 days unless refreshed in its Post Inspector (`https://www.linkedin.com/post-inspector/inspect/<encoded URL>`, also printed); Slack, X and Facebook refetch after a while (Facebook's Sharing Debugger has a "Scrape again" button).
- **Share the production address** (`<project>.vercel.app` or the domain), never a deployment URL like `<project>-<hash>-<team>.vercel.app`: Vercel protects those with a login by default (Deployment Protection), so platforms get a 401 and show nothing. check-site reports that as `share preview: page … 401`.
- Every page has its own card: its `meta.title` on the generated picture (`/og`), or the post's cover picture from Sanity. A designed picture for the home page goes in `public/` and `"ogImage": "/og.png"` in `site.config.json` (1200×630, under 300 KB so WhatsApp shows it too).

End with: the live URL, the Studio URL, how deploys happen from now on ("push to main" in Git mode, or "run `npm run deploy`: pushing to GitHub doesn't update the site" in CLI mode), and anything left (DNS propagation, legal drafts to publish).

## Rules

- Ask before the first commit and push, and before adding a domain.
- Never switch to CLI mode on your own when `git connect` fails: give the GitHub app link and wait, and if the person picks CLI mode, say that pushes won't deploy.
- Never print secrets; env values only move through `env.mjs`.
- Never delete Vercel projects, domains or env vars.
- `npx vercel` and `npx sanity` have their own usage telemetry; `npx vercel telemetry disable` and `npx sanity telemetry disable` turn it off if the person asks.
