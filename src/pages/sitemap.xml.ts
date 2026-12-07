import type { APIContext } from 'astro';
import { AUTHOR_SLUGS, CATEGORY_SLUGS } from '../config';
import { authorPath, categoryPath, getPublishedNews, newsPath, type NewsEntry } from '../lib/news';
import { abs, escapeXml } from '../lib/site';

const modified = (entry: NewsEntry): Date => entry.data.updatedAt ?? entry.data.publishedAt;
const newest = (entries: NewsEntry[]): Date | undefined =>
	entries.length ? new Date(Math.max(...entries.map((entry) => modified(entry).getTime()))) : undefined;

// All indexable pages. Drafts are never here because getPublishedNews() drops them.
export async function GET({ site }: APIContext) {
	const news = await getPublishedNews();

	const pages: { path: string; lastmod?: Date }[] = [
		{ path: '/', lastmod: newest(news) },
		{ path: '/news/', lastmod: newest(news) },
		{ path: '/about/' },
		{ path: '/editorial-policy/' },
		{ path: '/contact/' },
		{ path: '/privacy/' },
	];

	// An empty category or author page is noindex, so it stays out of the sitemap too.
	for (const slug of CATEGORY_SLUGS) {
		const posts = news.filter((entry) => entry.data.category === slug);
		if (posts.length) pages.push({ path: categoryPath(slug), lastmod: newest(posts) });
	}
	for (const slug of AUTHOR_SLUGS) {
		const posts = news.filter((entry) => entry.data.author === slug);
		if (posts.length) pages.push({ path: authorPath(slug), lastmod: newest(posts) });
	}
	for (const entry of news) {
		pages.push({ path: newsPath(entry.data.slug), lastmod: modified(entry) });
	}

	const urls = pages
		.map(
			({ path, lastmod }) =>
				`  <url>\n    <loc>${escapeXml(abs(path, site))}</loc>${
					lastmod ? `\n    <lastmod>${lastmod.toISOString()}</lastmod>` : ''
				}\n  </url>`,
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
