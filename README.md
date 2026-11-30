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

GitHub Pages publishes this project at https://pipi6901.github.io/drivers-news/ after Pages is enabled with GitHub Actions as its source.
The verification workflow builds and deploys successful pushes to main.

For another host, set the build-time variable `SITE_URL` to the final origin and `SITE_BASE` to the URL path prefix (`/` for a root domain). Builds using the default placeholder domain are marked `noindex`.
DigitalOcean App Platform can use `npm ci && npm run build` and the output directory `dist`.
The `.do/app.yaml` template points to `Pipi6901/drivers-news`; fill in the final domain before applying it.

Before public launch, review the author attribution and publication dates. The contact page currently directs feedback to this repository's Issues. Analytics is optional through `PUBLIC_GA_ID`.
Photo credits from the supplied design appear in the footer.
