// Duplicate check for news topics: "one event = one article".
// No dependencies. Used by scripts/dedupe.mjs and by the tests.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const STOP = new Set([
	'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'at', 'by', 'from', 'is', 'are', 'was', 'were',
	'be', 'as', 'it', 'its', 'this', 'that', 'new', 'says', 'say', 'after', 'over', 'will', 'has', 'have', 'how', 'what',
]);

/** Normalized words of a headline: lower case, no punctuation, no filler words, plural "s" removed. */
export function tokens(title) {
	const words = String(title)
		.toLowerCase()
		.replace(/[^a-z0-9\s]/g, ' ')
		.split(/\s+/)
		.filter((word) => word.length > 1 && !STOP.has(word))
		.map((word) => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word));
	return [...new Set(words)];
}

export function similarity(a, b) {
	const A = new Set(tokens(a));
	const B = new Set(tokens(b));
	if (A.size === 0 || B.size === 0) return { jaccard: 0, containment: 0, size: 0 };
	let shared = 0;
	for (const word of A) if (B.has(word)) shared += 1;
	return {
		jaccard: shared / (A.size + B.size - shared),
		containment: shared / Math.min(A.size, B.size),
		size: Math.min(A.size, B.size),
	};
}

/** Address without protocol, "www", tracking parameters, fragment and trailing slash. */
export function normalizeUrl(value) {
	try {
		const url = new URL(value);
		url.hash = '';
		for (const key of [...url.searchParams.keys()]) {
			if (/^(utm_|fbclid$|gclid$|ref$|ref_)/i.test(key)) url.searchParams.delete(key);
		}
		return (url.hostname.replace(/^www\./, '') + url.pathname.replace(/\/+$/, '') + url.search).toLowerCase();
	} catch {
		return String(value).trim().toLowerCase();
	}
}

// A site root (fmcsa.dot.gov) is cited by many stories. Only a specific page proves "same event".
const isSpecificPage = (normalized) => normalized.includes('/');

/**
 * @param {{title: string, url?: string}} candidate
 * @param {{title: string, urls?: string[], where: string}[]} known
 */
export function classify(candidate, known) {
	const matches = [];
	const candidateUrl = candidate.url ? normalizeUrl(candidate.url) : null;

	for (const item of known) {
		if (candidateUrl && isSpecificPage(candidateUrl) && item.urls?.some((u) => normalizeUrl(u) === candidateUrl)) {
			matches.push({ title: item.title, where: item.where, score: 1, reason: 'same source page', level: 'duplicate' });
			continue;
		}
		const s = similarity(candidate.title, item.title);
		let level = null;
		if (s.jaccard >= 0.6 || (s.containment >= 0.85 && s.size >= 3)) level = 'duplicate';
		else if (s.jaccard >= 0.4 || (s.containment >= 0.7 && s.size >= 3)) level = 'similar';
		if (level) {
			matches.push({
				title: item.title,
				where: item.where,
				score: Number(Math.max(s.jaccard, s.containment * 0.9).toFixed(2)),
				reason: `${Math.round(s.jaccard * 100)}% of the headline words match`,
				level,
			});
		}
	}

	matches.sort((x, y) => y.score - x.score);
	const status = matches.some((m) => m.level === 'duplicate') ? 'duplicate' : matches.length > 0 ? 'similar' : 'new';
	return { title: candidate.title, status, matches: matches.slice(0, 3) };
}

/** Title and source links from the frontmatter of a story file. */
export function parseFrontmatter(text) {
	const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!block) return { title: '', sources: [] };
	const fm = block[1];

	let title = fm.match(/^title:\s*(.+)$/m)?.[1].trim() ?? '';
	const quote = title[0];
	if ((quote === "'" || quote === '"') && title.endsWith(quote)) {
		title = title.slice(1, -1);
		if (quote === "'") title = title.replace(/''/g, "'");
	}

	const list = fm.match(/^sources:\s*\r?\n((?:[ \t]+-[ \t]+.+\r?\n?)+)/m)?.[1] ?? '';
	const sources = [...list.matchAll(/-\s+(\S+)/g)].map((m) => m[1]);
	return { title, sources };
}

/** Everything already written (drafts included) plus the queue of topics waiting for an editor. */
export function loadKnown({ newsDir = 'src/content/news', queueFile = 'queue/topics.json' } = {}) {
	const known = [];
	if (existsSync(newsDir)) {
		for (const file of readdirSync(newsDir).filter((name) => name.endsWith('.md'))) {
			const { title, sources } = parseFrontmatter(readFileSync(join(newsDir, file), 'utf8'));
			if (title) known.push({ title, urls: sources, where: `story ${file}` });
		}
	}
	if (existsSync(queueFile)) {
		const queue = JSON.parse(readFileSync(queueFile, 'utf8'));
		for (const entry of queue) known.push({ title: entry.title, urls: entry.url ? [entry.url] : [], where: 'queue' });
	}
	return known;
}
