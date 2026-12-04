# Example: Acme Invoice (invented)

A fictional invoicing app for freelancers, used for the screenshots in the README, the look previews and the tests. Every name, price and question here is invented; `example.com` addresses go nowhere.

- `brief.md`: the kind of brief the skill starts from.
- `answers.json`: the setup answers (English and Spanish, blog, help center, changelog, legal pages).
- `content/en.ts`, `content/es.ts`: the copy the skill wrote from the brief.

Make the site from it:

```bash
node skills/launch-site/scripts/site.mjs create /tmp/acme --answers examples/acme-invoice/answers.json --preset clean
cp examples/acme-invoice/content/*.ts /tmp/acme/src/content/
cd /tmp/acme && npm install && npm run check && npm run dev
```
