// Builds the whole site WITH the sample drafts and packs it into ONE html file
// that opens by double click (no server, no internet needed).
//
//   npm run preview:file      ->   preview/site-preview.html
//
// Nothing here goes online: the build uses the placeholder domain (noindex) and its own
// folder dist-preview/. Inside the file the pages are switched by the address after "#".

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const OUT = 'dist-preview';
const TARGET = 'preview/site-preview.html';

const build = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
	stdio: 'inherit',
	env: { ...process.env, PREVIEW_DRAFTS: '1' },
});
if (build.status !== 0) process.exit(build.status ?? 1);

function* walk(dir) {
	for (const name of readdirSync(dir)) {
		const full = join(dir, name);
		if (statSync(full).isDirectory()) yield* walk(full);
		else yield full;
	}
}

// 1. Every page of the build: route -> html.
const pages = new Map();
for (const file of walk(OUT)) {
	if (!file.endsWith('index.html')) continue;
	const dir = relative(OUT, dirname(file)).split(sep).filter(Boolean).join('/');
	pages.set(dir ? `/${dir}/` : '/', readFileSync(file, 'utf8'));
}
const home = pages.get('/');
if (!home) throw new Error(`home page not found in ${OUT}`);

const titleOf = (html) => /<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? 'Drivers News';

function mainOf(html) {
	const open = html.indexOf('<main');
	if (open < 0) throw new Error('no <main> in page');
	const innerStart = html.indexOf('>', open) + 1;
	const innerEnd = html.lastIndexOf('</main>');
	return { innerStart, innerEnd, inner: html.slice(innerStart, innerEnd) };
}

// 2. Shell = header, ticker and footer of the home page, with the main part left empty.
// Scripts of the site are dropped, except the small one marked data-keep (slider arrows).
const bodyHtml = /<body[^>]*>([\s\S]*)<\/body>/.exec(home)[1].replace(/<script[\s\S]*?<\/script>/g, (tag) => (tag.includes('data-keep') ? tag : ''));
const shellMain = mainOf(bodyHtml);

// 3. Every page becomes a hidden "view" inside the shell.
const views = [...pages.entries()]
	.sort(([a], [b]) => a.localeCompare(b))
	.map(
		([route, html]) =>
			`<div class="view" data-route="${route}" data-title="${titleOf(html).replace(/"/g, '&quot;')}" hidden>${mainOf(html).inner}</div>`,
	)
	.join('\n');

let doc = bodyHtml.slice(0, shellMain.innerStart) + views + bodyHtml.slice(shellMain.innerEnd);

// 4. Links between pages: "/news/x/" -> "#/news/x/". Links that have no page in a single file are removed.
const routes = new Set(pages.keys());
doc = doc
	.replace(/<a class="skip"[^>]*>[^<]*<\/a>/, '')
	.replace(/href="\/rss\.xml"/g, 'href="#/" data-note="the RSS feed is not part of the single-file preview"')
	.replace(/href="(\/[^"#?]*)"/g, (match, path) => (routes.has(path) ? `href="#${path}"` : match));

// 4b. Photos: every picture is embedded ONCE (as a data URI) and the <img> tags get it at load time,
// otherwise a photo used in five cards would be copied five times into the file.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const photoNames = new Set();
doc = doc.replace(/src="\/images\/([^"]+)\.jpg"/g, (match, name) => {
	photoNames.add(name);
	return `data-photo="${name}" src="${BLANK}"`;
});
const photos = Object.fromEntries(
	[...photoNames].map((name) => [
		name,
		`data:image/jpeg;base64,${readFileSync(join(OUT, 'images', `${name}.jpg`)).toString('base64')}`,
	]),
);

const unresolved = [...new Set([...doc.matchAll(/(?:href|src)="\/(?!\/)[^"]*"/g)].map((m) => m[0]))];
if (unresolved.length > 0) {
	console.error('Links that would be broken inside a single file:', unresolved);
	process.exit(1);
}

// 5. Styles and icon go inside the file.
const css =
	[...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => readFileSync(join(OUT, m[1]), 'utf8')).join('\n') +
	[...home.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const favicon = readFileSync('public/favicon.svg').toString('base64');

const router = `
(function () {
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var byRoute = {};
  views.forEach(function (v) { byRoute[v.getAttribute('data-route')] = v; });
  function current() {
    var h = decodeURI(location.hash.replace(/^#/, '')) || '/';
    if (h.charAt(0) !== '/') h = '/' + h;
    if (h.charAt(h.length - 1) !== '/') h += '/';
    return h;
  }
  function show() {
    var h = current();
    var v = byRoute[h] || byRoute['/'];
    views.forEach(function (x) { x.hidden = x !== v; });
    document.title = v.getAttribute('data-title') || document.title;
    var links = document.querySelectorAll('.cats a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === '#' + h) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', show);
  show();
})();`;

const file = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titleOf(home)}</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="data:image/svg+xml;base64,${favicon}">
<style>
${css}
.view[hidden]{display:none}
.photo-credits summary{cursor:pointer}
.photo-credits ul{columns:2;padding-left:1.1rem;font-size:.78rem}
@media(max-width:48rem){.photo-credits ul{columns:1}}
</style>
</head>
<body>
${doc}
<script>
var PHOTOS = ${JSON.stringify(photos)};
Array.prototype.forEach.call(document.querySelectorAll('img[data-photo]'), function (img) {
  img.src = PHOTOS[img.getAttribute('data-photo')];
});
</script>
<script>${router}</script>
</body>
</html>
`;

mkdirSync(dirname(TARGET), { recursive: true });
writeFileSync(TARGET, file);
console.log(`\nPreview file: ${TARGET}  (${Math.round(file.length / 1024)} KB, ${pages.size} pages)`);
