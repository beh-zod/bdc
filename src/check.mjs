// Fail the preview build on a broken local link, invalid archive, or missing asset.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const essays = JSON.parse(read('content/essays.json'));
const { collections } = JSON.parse(read('content/writing.json'));
const routes = ['/', '/now', '/writing', '/photography', '/principles', '/bio', '/404'];
const pages = new Map();
const matches = (source, pattern) => [...source.matchAll(pattern)].map(m => m[1]);

for (const route of routes) {
  const path = route === '/404' ? 'dist/404.html' : 'dist' + (route === '/' ? '' : route) + '/index.html';
  const html = read(path);
  const ids = matches(html, / id="([^"]+)"/g);
  assert.equal(new Set(ids).size, ids.length, `Duplicate id at ${route}`);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, `Missing or duplicate title at ${route}`);
  assert(!html.includes('{{'), `Unresolved template at ${route}`);
  pages.set(route, { ids, html });
}
for (const [route, { html }] of pages) {
  for (const href of matches(html, / (?:href|src)="([^"]+)"/g)) {
    if (/^(?:https:|mailto:)/.test(href)) continue;
    const [path, hash] = href.split('#');
    const target = pages.get(path || route);
    if (target) {
      assert(!hash || target.ids.includes(hash), `Broken fragment ${href} on ${route}`);
    } else {
      assert(path.startsWith('/') && existsSync('dist' + path), `Broken link ${href} on ${route}`);
    }
  }
}
const fonts = matches(read('dist/site.css'), /url\(['"]?(\/fonts\/[^'")]+\.woff2)/g);
for (const file of fonts) {
  const bytes = readFileSync('dist' + file);
  assert.equal(bytes.toString('ascii', 0, 4), 'wOF2', 'Invalid WOFF2 file ' + file);
}

const urls = Object.values(essays).map(e => e.url);
assert.equal(new Set(urls).size, urls.length, 'Duplicate essay URL');
const collected = new Set(collections.flatMap(c => c.essays));
assert.deepEqual(collected, new Set(Object.keys(essays)), 'Every essay should have a collection');
const archive = pages.get('/writing').html.split('data-mode="year"')[1].split('data-mode="question"')[0];
assert.deepEqual(matches(archive, /class="row" href="([^"]+)"/g).sort(), urls.sort());
assert(!pages.get('/').html.match(/<(?:img|script)\b/), 'Keep the homepage text only');
console.log(`Checked ${pages.size} pages, all internal links, and ${urls.length} essays.`);
