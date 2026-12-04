# Contributing

Maintained by [Zentesimal](https://zentesimal.com/?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill). Issues and pull requests are welcome; we read every one, usually within a week.

## Run it locally

```bash
# make a site from the example answers into a scratch folder
node skills/launch-site/scripts/site.mjs create /tmp/acme --answers examples/acme-invoice/answers.json --preset clean
cp examples/acme-invoice/content/*.ts /tmp/acme/src/content/
cd /tmp/acme && npm install && node <repo>/skills/launch-site/scripts/site.mjs fonts && npm run check && npm run build && npm start

# in another terminal
node skills/launch-site/scripts/check-site.mjs http://localhost:3000 --site /tmp/acme
npm install --prefix skills/launch-site && npx playwright install chromium
node skills/launch-site/scripts/screenshot.mjs http://localhost:3000 --paths /,/es --full
```

Settings defaults are in `templates/next-site/site.defaults.json`; a site's `site.config.json` holds only what differs. The template itself is `templates/next-site/`: `npm install && npm run check && npm run build` there works too (it builds with the placeholder copy and no Sanity).

## Pull requests

- One change per PR, with a before/after screenshot when it changes what visitors see (phone and desktop, light and dark).
- Keep it generic: anything specific to one site goes in `site.config.json`, the content files or a preset, not the code.
- Don't rename schema types or fields: the blog and help-center skills write into them.
- A new look is a folder in `skills/launch-site/presets/` with `preset.json` and a `preview.png` rendered from the example.
- A new language for the site's own words is a file in `templates/next-site/src/content/ui/`.
- No new network calls without listing them in the README's Requirements. Nothing phones home.
- Examples use invented data only.
