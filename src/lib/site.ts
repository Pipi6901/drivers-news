// Small helpers shared by pages and endpoints.

const FALLBACK_SITE = new URL('https://example.com');

/** True while SITE_URL is not a real domain. Such a build is always noindex. */
export function isPlaceholderSite(site: URL | undefined): boolean {
	if (!site) return true;
	return /(^|\.)example\.(com|org|net)$/i.test(site.hostname) || site.hostname === 'localhost';
}

/** Prefix a local URL with the deployment base, preserving already-prefixed paths. */
export function sitePath(path: string): string {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	if (!path.startsWith('/') || path.startsWith('//') || !base) return path;
	if (path === base || path.startsWith(base + '/')) return path;
	return base + path;
}

/** Absolute URL on this site. */
export function abs(path: string, site: URL | undefined): string {
	return new URL(sitePath(path), site ?? FALLBACK_SITE).href;
}

export function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = (date: Date): string => dateFormat.format(date);

const shortDateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
export const formatShortDate = (date: Date): string => shortDateFormat.format(date);
