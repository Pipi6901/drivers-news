import { sitePath } from './site';
import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORY_SLUGS, type AuthorSlug, type CategorySlug } from '../config';

export type NewsEntry = CollectionEntry<'news'>;

// Drafts are visible ONLY in `npm run dev:drafts` (dev server, mode "drafts") and in the
// placeholder-domain preview build (`npm run preview:file`, PREVIEW_DRAFTS=1, always noindex).
// A normal build never contains drafts: not in pages, not in sitemaps, not in RSS.
const SHOW_DRAFTS =
	(import.meta.env.DEV && import.meta.env.MODE === 'drafts') || process.env.PREVIEW_DRAFTS === '1';

const warned = new Set<string>();

/** Words in the first paragraph of the article body (the lead). */
export function leadWordCount(body: string | undefined): number {
	const lead = (body ?? '')
		.split(/\n\s*\n/)
		.map((part) => part.trim())
		.find((part) => part && !part.startsWith('#'));
	return lead ? lead.split(/\s+/).length : 0;
}

export function readingMinutes(body: string | undefined): number {
	const words = (body ?? '').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

/** Published stories, newest first. */
export async function getPublishedNews(): Promise<NewsEntry[]> {
	const all = await getCollection('news');

	// One event = one page. Two files must never claim the same address (drafts included).
	const owner = new Map<string, string>();
	for (const entry of all) {
		const previous = owner.get(entry.data.slug);
		if (previous) {
			throw new Error(`Duplicate slug "${entry.data.slug}" in ${previous} and ${entry.id}`);
		}
		owner.set(entry.data.slug, entry.id);
	}

	const visible = all.filter((entry) => SHOW_DRAFTS || entry.data.draft !== true);

	for (const entry of visible) {
		const words = leadWordCount(entry.body);
		if ((words < 40 || words > 60) && !warned.has(entry.id)) {
			warned.add(entry.id);
			console.warn(`[news] ${entry.id}: lead is ${words} words, the standard is 40-60.`);
		}
	}

	return visible.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export const newsPath = (slug: string): string => sitePath(`/news/${slug}/`);
export const categoryPath = (slug: CategorySlug): string => sitePath(`/category/${slug}/`);
export const authorPath = (slug: AuthorSlug): string => sitePath(`/author/${slug}/`);

export function countByCategory(news: NewsEntry[]): Record<CategorySlug, number> {
	const counts = Object.fromEntries(CATEGORY_SLUGS.map((slug) => [slug, 0])) as Record<CategorySlug, number>;
	for (const entry of news) counts[entry.data.category] += 1;
	return counts;
}
