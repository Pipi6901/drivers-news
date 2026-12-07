// Everything that is a DECISION (names, labels, links) lives here, not in the templates.
// Lines marked TODO(manager) wait for the manager's answer.

export const SITE = {
	// TODO(manager): working title. Replace when the domain is chosen.
	name: 'Drivers News',
	tagline: 'Practical guides for your next CDL job',
	description:
		'Practical guides for US CDL drivers comparing jobs, researching carriers and preparing for hiring.',
	lang: 'en',
	locale: 'en-US',
	// TODO(manager): final link format and UTM tags for job.cdlscan.com. Plain link for now.
	jobsUrl: 'https://job.cdlscan.com/',
	driverReviewsUrl: 'https://cdlscan.com/',
	contactUrl: 'https://github.com/Pipi6901/drivers-news/issues/new',
} as const;

export const CATEGORY_SLUGS = [
	'cdl-rules-fmcsa',
	'getting-your-cdl',
	'pay-jobs',
	'carrier-news',
	'accidents-road-news',
	'trucks-equipment',
	'owner-operator',
	'life-on-the-road',
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const CATEGORIES: Record<CategorySlug, { name: string; description: string }> = {
	'cdl-rules-fmcsa': {
		name: 'CDL Rules & FMCSA',
		description:
			'Federal and state rules that affect CDL drivers: hours of service, medical cards, ELDs, drug and alcohol testing, English proficiency and more.',
	},
	'getting-your-cdl': {
		name: 'New CDL Drivers',
		description:
			'First CDL jobs, training arrangements, trainer support and questions to ask before your first solo assignment.',
	},
	'pay-jobs': {
		name: 'Pay & Jobs',
		description: 'Driver pay, sign-on bonuses and job openings at carriers across the United States.',
	},
	'carrier-news': {
		name: 'Carrier Research',
		description: 'Read trucking company reviews, verify carrier details and compare the employer behind a job advertisement.',
	},
	'accidents-road-news': {
		name: 'Road Conditions',
		description: 'Road closures, truck detours, official travel information and safer trip-planning decisions.',
	},
	'trucks-equipment': {
		name: 'Trucks & Equipment',
		description: 'Pre-trip checklists, assigned-truck handovers, defect reports and maintenance support for CDL drivers.',
	},
	'owner-operator': {
		name: 'Owner-Operator',
		description: 'Diesel prices, freight rates and everything that changes an owner-operator’s income.',
	},
	'life-on-the-road': {
		name: 'Life on the Road',
		description: 'Truck parking, rest stops, tolls, weigh stations and weather on the road.',
	},
};

export const AUTHOR_SLUGS = ['editorial-team'] as const;
export type AuthorSlug = (typeof AUTHOR_SLUGS)[number];

// TODO(manager): under what name do the stories appear (a real person, an editor, "the team")?
export const AUTHORS: Record<
	AuthorSlug,
	{ name: string; type: 'Person' | 'Organization'; bio: string }
> = {
	'editorial-team': {
		name: 'Drivers News',
		type: 'Organization',
		bio: 'Practical guides for US CDL drivers, with worked examples and links to original sources.',
	},
};
