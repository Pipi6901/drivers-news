import type { APIContext } from 'astro';
import { abs, isPlaceholderSite } from '../lib/site';

export function GET({ site }: APIContext) {
	// While SITE_URL is a placeholder the whole site is closed to robots.
	const body = isPlaceholderSite(site)
		? 'User-agent: *\nDisallow: /\n'
		: `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml', site)}\nSitemap: ${abs('/news-sitemap.xml', site)}\n`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
