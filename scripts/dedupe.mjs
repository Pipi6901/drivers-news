// Is this topic already covered? One event = one article.
//
//   npm run dedupe -- "Headline one" "Headline two"
//   npm run dedupe -- --file candidates.json        (a list of strings or {title, url})
//   npm run dedupe -- --file candidates.json --add  (new topics are added to the queue)
//   add --json for machine-readable output
//
// It compares each headline with all stories in src/content/news (drafts too) and with the queue
// (queue/topics.json). Exit code: 0 = nothing duplicated, 1 = at least one duplicate.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { classify, loadKnown } from './lib/dedupe-core.mjs';

const argv = process.argv.slice(2);
const booleans = new Set(['--json', '--add']);
const valued = new Set(['--file', '--queue']);

const positional = [];
const options = {};
for (let i = 0; i < argv.length; i += 1) {
	const arg = argv[i];
	if (booleans.has(arg)) options[arg] = true;
	else if (valued.has(arg)) options[arg] = argv[++i];
	else positional.push(arg);
}

const queueFile = options['--queue'] ?? 'queue/topics.json';

const candidates = positional.map((title) => ({ title }));
if (options['--file']) {
	const list = JSON.parse(readFileSync(options['--file'], 'utf8'));
	for (const item of list) candidates.push(typeof item === 'string' ? { title: item } : item);
}
if (candidates.length === 0) {
	console.error('Nothing to check. Pass headlines as arguments or use --file candidates.json');
	process.exit(2);
}

const known = loadKnown({ queueFile });
const queue = existsSync(queueFile) ? JSON.parse(readFileSync(queueFile, 'utf8')) : [];
const results = [];

for (const candidate of candidates) {
	const result = classify(candidate, known);
	results.push(result);
	if (result.status === 'new') {
		// Later headlines of the same batch are compared with this one too.
		known.push({ title: candidate.title, urls: candidate.url ? [candidate.url] : [], where: 'this batch' });
		if (options['--add']) queue.push({ title: candidate.title, url: candidate.url ?? null, addedAt: new Date().toISOString() });
	}
}

if (options['--add']) {
	mkdirSync(dirname(queueFile), { recursive: true });
	writeFileSync(queueFile, JSON.stringify(queue, null, 2) + '\n');
}

if (options['--json']) {
	console.log(JSON.stringify(results, null, 2));
} else {
	for (const r of results) {
		console.log(`${r.status.toUpperCase().padEnd(9)} ${r.title}`);
		for (const m of r.matches) console.log(`           ↳ ${m.level}: "${m.title}" (${m.where}; ${m.reason})`);
	}
	const count = (status) => results.filter((r) => r.status === status).length;
	console.log(`\n${count('new')} new, ${count('similar')} similar (check by hand), ${count('duplicate')} duplicate`);
}

process.exit(results.some((r) => r.status === 'duplicate') ? 1 : 0);
