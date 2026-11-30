import { abs } from '../lib/site';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { CATEGORIES, SITE } from '../config';
import { getPublishedNews, newsPath } from '../lib/news';

export async function GET(context: APIContext) {
	const news = await getPublishedNews();
	return rss({
		title: SITE.name,
		description: SITE.description,
		site: abs('/', context.site),
		items: news.slice(0, 50).map((entry) => ({
			title: entry.data.title,
			description: entry.data.description,
			pubDate: entry.data.publishedAt,
			link: newsPath(entry.data.slug),
			categories: [CATEGORIES[entry.data.category].name],
		})),
		customData: `<language>${SITE.locale.toLowerCase()}</language>`,
	});
}
