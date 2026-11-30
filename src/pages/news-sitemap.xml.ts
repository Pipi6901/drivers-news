import type { APIContext } from 'astro';
import { SITE } from '../config';
import { getPublishedNews, newsPath } from '../lib/news';
import { abs, escapeXml } from '../lib/site';

// Google News sitemap: only stories from the last 48 hours.
// The file is produced at build time, so it is current as of the last deploy.
const WINDOW_MS = 48 * 60 * 60 * 1000;

export async function GET({ site }: APIContext) {
	const now = Date.now();
	const news = (await getPublishedNews()).filter((entry) => entry.data.kind === 'news' && now - entry.data.publishedAt.getTime() <= WINDOW_MS);

	const urls = news
		.map(
			(entry) => `  <url>
    <loc>${escapeXml(abs(newsPath(entry.data.slug), site))}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(SITE.name)}</news:name>
        <news:language>${SITE.lang}</news:language>
      </news:publication>
      <news:publication_date>${entry.data.publishedAt.toISOString()}</news:publication_date>
      <news:title>${escapeXml(entry.data.title)}</news:title>
    </news:news>
  </url>`,
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
