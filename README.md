# Drivers News

Astro site with ten English-language job guides for US CDL drivers, based on the supplied design.

## Run locally

Use Node.js 22.23.4 or later.

```sh
npm ci
npm run dev
```

## Build

```sh
npm run check
npm run build
```

The generated site is in `dist/`. Each article has its own `/news/<slug>/` URL.
Edit articles in `src/content/news/`. Article-level buttons link to `https://cdlscan.com/`.

## Hosting

Set the build-time variable `SITE_URL` to the final site URL. Builds using the default placeholder domain are marked `noindex`.
DigitalOcean App Platform can use `npm ci && npm run build` and the output directory `dist`.
The `.do/app.yaml` template points to `Pipi6901/drivers-news`; fill in the final domain before applying it.

Before public launch, configure the real contact mailbox, confirm the author attribution and review the publication dates. Analytics is optional through `PUBLIC_GA_ID`.
Photo credits from the supplied design appear in the footer.
