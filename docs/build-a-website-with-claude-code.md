# How to build a website with Claude Code

You can build a complete website with Claude Code by giving it a short brief and a set of instructions to follow. [Launch Site](https://github.com/zentesimal/launch-site-skill) is a free, MIT-licensed set of Claude Code skills that does this: it writes a landing page, adds a blog, help center, changelog and legal pages if you want them, and puts the site on Vercel. The first version runs on your computer in about 5 minutes, with no account other than Claude. This guide shows the steps, what each one creates and what it costs.

## Why use a skill instead of a single prompt

Claude Code can make a page from one prompt. A website you'll publish needs more than that page: a way to edit content without touching code, a title and description per page, a sitemap, share pictures, language links, and a deploy that updates when you publish.

A skill carries those decisions. Launch Site starts from a tested Next.js template, so Claude spends its time on your copy and your look instead of writing the plumbing again.

## Before you start

- **Claude Code**, which is part of Claude's paid plans ([prices](https://claude.com/pricing)).
- **Node.js 22.12 or newer**, with npm.
- **About 1.5 GB of free disk space.**
- **A few lines about your product:** what it does, who it's for, the price if you have one, and where the main button should go.

## Steps

### 1. Install the skills

In Claude Code:

```
/plugin marketplace add zentesimal/launch-site-skill
/plugin install launch-site@launch-site-skill
```

### 2. Ask for the website

In an empty folder:

```
make me a website for <your product, a link to it, or a few lines about it>
```

It asks for your logo, colours and profiles if the brief doesn't have them ("skip" works). Then it asks four questions: how far to go today, which sections you want, which languages, and which look.

### 3. Confirm one summary

Before creating anything, it shows the copy it drafted and every resource it would create, with the settings and costs. You can change it, accept it, or keep only the local site.

### 4. Review the site on your computer

The site runs at `http://localhost:3000`, and Claude shows you phone and desktop screenshots. Ask for changes in plain language: `change the hero`, `add a pricing page`, `add French`, `make it darker`.

Read the copy with care. The skill is told never to invent testimonials, customers, numbers or prices, but you're the one who knows whether each sentence is true.

### 5. Connect the CMS (optional)

Say `connect Sanity`. You sign in, and it creates a project and adds starter content. From then on you write posts and articles at `/studio`. A landing page alone doesn't need this step.

### 6. Put it live (optional)

Say `deploy it`. You sign in to Vercel and choose the plan. It deploys, shows the DNS records if you have a domain, and adds a webhook so published content appears without a new deploy. Then it checks the live site for SEO and share-preview problems.

## What it costs

| Item        | Cost                                                                                                                                | Needed for                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Launch Site | Free (MIT)                                                                                                                          | Everything                                |
| Claude Code | A paid Claude plan ([prices](https://claude.com/pricing))                                                                           | Running the skills                        |
| Sanity      | Free plan for most small sites ([limits](https://www.sanity.io/pricing))                                                            | Blog, help center, changelog, legal pages |
| Vercel      | Free for personal, non-commercial sites; about $20 per member per month for commercial ones ([pricing](https://vercel.com/pricing)) | Going live                                |
| Domain      | Whatever your registrar charges                                                                                                     | Optional                                  |

Vercel's free plan doesn't allow commercial use, so plan for the paid one if the site sells something. Prices checked in December 2026.

## What it doesn't do

- Web apps, online stores, logins or payments.
- Contact forms, waitlists or site search. They're ideas on the [roadmap](../README.md#roadmap).
- Adding pages to a website you already have. It makes new sites only.
- Hosting outside Vercel.

The Sanity and Vercel steps still need a full test on brand-new accounts, with timings. That's next on the roadmap. If one fails for you, please [open an issue](https://github.com/zentesimal/launch-site-skill/issues).

## FAQ

**Is Claude Code good for making websites?**
It suits people who want to own the code and are comfortable giving instructions in text. If you'd rather drag elements on a canvas, a visual builder such as Framer fits better. See the [comparison](../README.md#how-launch-site-compares-with-lovable-v0-framer-and-open-source-builders).

**Can I see an example first?**
Yes. [`examples/acme-invoice`](../examples/acme-invoice/) has the brief of an invented invoicing app, the setup answers and the copy the skill wrote.

**Does it commit or publish without asking?**
No. It creates only what you confirmed in the summary, and asks before anything new.

## Related

- [Next.js and Sanity starter template](nextjs-sanity-starter-template.md)
- [Back to the README](../README.md)
