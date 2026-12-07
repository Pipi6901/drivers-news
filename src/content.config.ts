import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { AUTHOR_SLUGS, CATEGORY_SLUGS } from './config';

const news = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
	schema: z.object({
		kind: z.enum(['news', 'guide']).default('news'),
		title: z.string().min(10).max(110), // 110 = Google's headline limit for NewsArticle
		description: z.string().min(60).max(200),
		// Latin letters, digits and hyphens only: it becomes the page address.
		slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug: latin lowercase letters, digits and hyphens only'),
		category: z.enum(CATEGORY_SLUGS),
		author: z.enum(AUTHOR_SLUGS),
		publishedAt: z.coerce.date(),
		updatedAt: z.coerce.date().optional(),
		// At least one primary source. No source, no story.
		sources: z.array(z.url()).min(1),
		// The block "What it means for drivers" (1-3 sentences).
		takeaway: z.string().min(40),
		image: z.string().optional(),
		imageAlt: z.string().optional(),
		imageCaption: z.string().optional(),
		imagePosition: z.string().optional(),
		// A story is NOT public until someone changes this to false.
		draft: z.boolean().default(true),
	}),
});

export const collections = { news };
