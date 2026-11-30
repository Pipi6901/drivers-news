import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { classify, loadKnown, normalizeUrl, parseFrontmatter, tokens } from './lib/dedupe-core.mjs';

const known = (...titles) => titles.map((title) => ({ title, urls: [], where: 'story test.md' }));

test('tokens ignore case, punctuation, filler words and plurals', () => {
	assert.deepEqual(tokens('FMCSA: New Rules for Drivers!'), ['fmcsa', 'rule', 'driver']);
	assert.deepEqual(tokens('Drivers rules FMCSA'), ['driver', 'rule', 'fmcsa']);
});

test('the same headline is a duplicate', () => {
	const r = classify({ title: 'Trucking company Acme Freight closes after 30 years' }, known('Trucking company Acme Freight closes after 30 years'));
	assert.equal(r.status, 'duplicate');
});

test('a reworded headline about the same event is a duplicate', () => {
	const r = classify(
		{ title: 'Acme Freight closes its doors, trucking company shuts down' },
		known('Trucking company Acme Freight shuts down and closes'),
	);
	assert.equal(r.status, 'duplicate');
});

test('a related but different story is only "similar" or new, never silently dropped', () => {
	const r = classify({ title: 'Acme Freight drivers look for jobs after closure' }, known('Trucking company Acme Freight closes after 30 years'));
	assert.notEqual(r.status, 'duplicate');
});

test('unrelated headlines are new', () => {
	const r = classify({ title: 'Diesel prices fall for the third week in a row' }, known('Trucking company Acme Freight closes after 30 years', 'CDL medical card renewal rules explained'));
	assert.equal(r.status, 'new');
	assert.deepEqual(r.matches, []);
});

test('the same source page is a duplicate even when the headline differs, tracking tags ignored', () => {
	const r = classify(
		{ title: 'Completely different words here', url: 'https://www.fmcsa.dot.gov/newsroom/press-release-1/?utm_source=x#top' },
		[{ title: 'Old headline', urls: ['https://fmcsa.dot.gov/newsroom/press-release-1'], where: 'story a.md' }],
	);
	assert.equal(r.status, 'duplicate');
	assert.equal(r.matches[0].reason, 'same source page');
});

test('a site root cited by many stories does not count as the same event', () => {
	const r = classify(
		{ title: 'Diesel prices fall for the third week in a row', url: 'https://www.fmcsa.dot.gov/' },
		[{ title: 'Rule change explained', urls: ['https://www.fmcsa.dot.gov/'], where: 'story a.md' }],
	);
	assert.equal(r.status, 'new');
});

test('normalizeUrl drops protocol, www, tracking and trailing slash', () => {
	assert.equal(normalizeUrl('https://www.Example.com/a/b/?utm_campaign=1&id=7#x'), 'example.com/a/b?id=7');
});

test('frontmatter: quoted title with an escaped apostrophe and a list of sources', () => {
	const text = "---\ntitle: 'SAMPLE: How a driver''s day starts'\nsources:\n  - https://a.example/x\n  - https://b.example/y\ndraft: true\n---\nBody";
	assert.deepEqual(parseFrontmatter(text), { title: "SAMPLE: How a driver's day starts", sources: ['https://a.example/x', 'https://b.example/y'] });
});

test('loadKnown reads stories and the queue', () => {
	const dir = mkdtempSync(join(tmpdir(), 'dedupe-'));
	try {
		mkdirSync(join(dir, 'news'));
		writeFileSync(join(dir, 'news', 'a.md'), "---\ntitle: 'Story A headline here'\nsources:\n  - https://x.example/a\n---\nBody");
		writeFileSync(join(dir, 'queue.json'), JSON.stringify([{ title: 'Queued topic title', url: 'https://x.example/q' }]));
		const list = loadKnown({ newsDir: join(dir, 'news'), queueFile: join(dir, 'queue.json') });
		assert.equal(list.length, 2);
		assert.equal(list[0].title, 'Story A headline here');
		assert.equal(list[1].where, 'queue');
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
