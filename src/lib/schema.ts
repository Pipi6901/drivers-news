import { AUTHORS, CATEGORIES, SITE } from '../config';
import { authorPath, categoryPath, newsPath, type NewsEntry } from './news';
import { abs } from './site';

export const DEFAULT_IMAGE = '/og-default.png';

export function organizationLd(site: URL) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: SITE.name,
		url: abs('/', site),
		description: SITE.description,
	};
}

export function websiteLd(site: URL) {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE.name,
		url: abs('/', site),
		inLanguage: SITE.locale,
	};
}

export function newsArticleLd(entry: NewsEntry, site: URL) {
	const d = entry.data;
	const author = AUTHORS[d.author];
	return {
		'@context': 'https://schema.org',
		'@type': d.kind === 'guide' ? 'Article' : 'NewsArticle',
		mainEntityOfPage: { '@type': 'WebPage', '@id': abs(newsPath(d.slug), site) },
		headline: d.title,
		description: d.description,
		image: [abs(d.image ?? DEFAULT_IMAGE, site)],
		datePublished: d.publishedAt.toISOString(),
		dateModified: (d.updatedAt ?? d.publishedAt).toISOString(),
		author: { '@type': author.type, name: author.name, url: abs(authorPath(d.author), site) },
		publisher: { '@type': 'Organization', name: SITE.name, url: abs('/', site) },
		articleSection: CATEGORIES[d.category].name,
		inLanguage: SITE.locale,
	};
}

export function breadcrumbLd(entry: NewsEntry, site: URL) {
	const d = entry.data;
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: 'Home', item: abs('/', site) },
			{ '@type': 'ListItem', position: 2, name: CATEGORIES[d.category].name, item: abs(categoryPath(d.category), site) },
			{ '@type': 'ListItem', position: 3, name: d.title, item: abs(newsPath(d.slug), site) },
		],
	};
}
