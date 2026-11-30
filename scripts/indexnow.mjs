// Tells search engines (Bing, Yandex and others) about new URLs right after a deploy (IndexNow).
//
//   npm run build && npm run indexnow:dry     -- show what would be sent, send nothing
//   npm run build && npm run indexnow         -- send for real (needs the real SITE_URL)
//
// It takes the stories from dist/news-sitemap.xml (the last 48 hours) plus the home page.

import { existsSync, readFileSync, readdirSync } from 'node:fs';

try {
	process.loadEnvFile('.env');
} catch {
	// no .env: fine
}

const dryRun = process.argv.includes('--dry-run');
const siteUrl = process.env.SITE_URL;

if (!siteUrl || /(^|\.)example\.(com|org|net)$/i.test(new URL(siteUrl).hostname)) {
	console.error('SITE_URL is not set to the real domain. Nothing was sent.');
	process.exit(1);
}
const host = new URL(siteUrl).hostname;

// The key is a file in /public named <key>.txt that contains the same key.
const keyFile = readdirSync('public').find((name) => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) {
	console.error('No IndexNow key file in public/ (expected <32 hex chars>.txt).');
	process.exit(1);
}
const key = keyFile.replace('.txt', '');
if (readFileSync(`public/${keyFile}`, 'utf8').trim() !== key) {
	console.error(`public/${keyFile} must contain exactly its own name: ${key}`);
	process.exit(1);
}

if (!existsSync('dist/news-sitemap.xml')) {
	console.error('dist/news-sitemap.xml not found. Run `npm run build` first.');
	process.exit(1);
}
const sitemap = readFileSync('dist/news-sitemap.xml', 'utf8');
const urlList = [new URL('/', siteUrl).href, ...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])];

if (urlList.length === 1) {
	console.log('No stories from the last 48 hours: only the home page would be sent.');
}

const payload = { host, key, keyLocation: new URL(`/${keyFile}`, siteUrl).href, urlList };

if (dryRun) {
	console.log('DRY RUN. Nothing is sent. Payload:');
	console.log(JSON.stringify(payload, null, 2));
	process.exit(0);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json; charset=utf-8' },
	body: JSON.stringify(payload),
});
console.log(`IndexNow answered ${response.status} ${response.statusText} for ${urlList.length} URL(s).`);
if (!response.ok) process.exit(1);
