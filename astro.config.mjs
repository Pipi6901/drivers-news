// @ts-check
import { defineConfig } from 'astro/config';

// Local settings live in .env (copy .env.example). On the host, SITE_URL is a build-time variable.
try {
	process.loadEnvFile('.env');
} catch {
	// no .env file: fine
}

// `npm run preview:file` builds a one-file preview of the site WITH the sample drafts.
// That build always uses the placeholder domain (so it is noindex) and its own folder,
// so it can never end up on the real site.
const preview = process.env.PREVIEW_DRAFTS === '1';

// Until the real domain is bought the site uses a placeholder and is built as "noindex"
// (see src/lib/site.ts). Canonical URLs, sitemaps and RSS all take their address from here.
const site = preview ? 'https://example.com' : process.env.SITE_URL || 'https://example.com';

// https://astro.build/config
export default defineConfig({
	site,
	base: preview ? '/' : process.env.SITE_BASE || '/',
	outDir: preview ? './dist-preview' : './dist',
	trailingSlash: 'always',
	build: { format: 'directory' },
});
