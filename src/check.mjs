// Check the generated site before publishing either a preview or production.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

import { essays, collections, timestamp } from './writing.mjs';
import { stories } from './photography.mjs';

const read = path => readFileSync(path, 'utf8');
const urls = Object.values(essays).map(e => e.url);
const routes = ['/', '/now', '/maas', '/writing', '/photography', '/principles', '/bio', '/404', ...urls, ...stories.map(s => s.url)];
const pages = new Map();
const matches = (source, pattern) => [...source.matchAll(pattern)].map(m => m[1]);
const production = process.env.INDEX_SITE === 'true';
const analytics = '/_vercel/insights/script.js';
const previews = [];

for (const route of routes) {
  const path = route === '/404' ? 'dist/404.html' : 'dist' + (route === '/' ? '' : route) + '/index.html';
  const html = read(path);
  const mainNav = html.split('<nav aria-label="Main">')[1]?.split('</nav>')[0] ?? '';
  assert.deepEqual(matches(mainNav, /href="([^"]+)"/g), ['/writing', '/photography', '/now'], `Main navigation on ${route}`);
  const ids = matches(html, / id="([^"]+)"/g);
  assert.equal(new Set(ids).size, ids.length, `Duplicate id at ${route}`);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, `Missing or duplicate title at ${route}`);
  assert(!html.includes('{{'), `Unresolved template at ${route}`);
  const canonical = matches(html, /rel="canonical" href="([^"]+)"/g);
  assert.deepEqual(canonical, route === '/404' ? [] : ['https://behzod.com' + route], route);
  assert.equal(html.includes('noindex'), !production || route === '/404', route);
  if (route !== '/404') {
    const meta = key => {
      const values = matches(html, new RegExp(`(?:property|name)="${key}" content="([^"]+)"`, 'g'));
      assert.equal(values.length, 1, `Missing or duplicate ${key} on ${route}`);
      return values[0];
    };
    assert.equal(meta('og:url'), canonical[0]);
    assert.equal(meta('og:description'), meta('description'));
    assert.equal(meta('twitter:card'), 'summary_large_image');
    for (const key of ['title', 'description', 'image', 'image:alt']) {
      assert.equal(meta('og:' + key), meta('twitter:' + key), route);
    }
    const image = meta('og:image');
    assert.match(image, /^https:\/\/behzod\.com\/share\/[\w-]+\.(png|jpg)$/);
    assert(existsSync('dist' + new URL(image).pathname), `Missing preview image for ${route}`);
    if (['/', '/writing', '/photography', '/now'].includes(route)) {
      previews.push({ title: meta('og:title'), description: meta('og:description'), image });
    }
  }
  const scripts = [];
  if (route === '/writing') scripts.push('/writing.js');
  if (route.startsWith('/photography/')) scripts.push('/photography.js');
  if (production) {
    scripts.push(analytics);
    scripts.push('/_vercel/speed-insights/script.js');
  }
  assert.deepEqual(matches(html, /(<script\b[^>]*>[\s\S]*?<\/script>)/gi),
    scripts.map(src => `<script defer src="${src}"></script>`), `Unexpected or missing script at ${route}`);
  if (route.startsWith('/writing/')) {
    assert(html.includes('<article>') && html.includes('<time datetime='));
    const article = html.split('<article>')[1].split('</article>')[0];
    const levels = matches(article, /<h([1-6])\b/g).map(Number);
    assert.equal(levels[0], 1, `Missing essay title at ${route}`);
    for (let i = 1; i < levels.length; i++) {
      assert(levels[i] <= levels[i - 1] + 1, `Skipped heading level at ${route} before H${levels[i]}`);
    }
    assert(!/squarespace-cdn|sqs-block/i.test(html) && !/<script\b/i.test(article), route);
    for (const srcset of matches(html, / srcset="([^"]+)"/g)) {
      for (const src of srcset.split(', ')) assert(existsSync('dist' + src.split(' ')[0]), src);
    }
  }
  pages.set(route, { ids, html });
}
for (const key of ['title', 'description', 'image']) {
  assert.equal(new Set(previews.map(card => card[key])).size, 4, `Expected distinct preview ${key} values`);
}
assert.equal(read('dist/robots.txt'), 'User-agent: *\nAllow: /\n' +
  (production ? 'Sitemap: https://behzod.com/sitemap.xml\n' : ''));
for (const [route, { html }] of pages) {
  for (const href of matches(html, / (?:href|src)="([^"]+)"/g)) {
    assert(!/^(?:https?:\/\/(?:www\.)?behzod\.com)?\/(?:blog|oae|organizations-as-ecosystems|angel|now-ish)(?:[?#/]|$)/.test(href), `Legacy URL ${href} on ${route}`);
    if (/^(?:https?:|mailto:)/.test(href) || href === analytics || href === '/_vercel/speed-insights/script.js') continue; // Served by Vercel.
    const [url, hash] = href.split('#');
    const path = url.split('?')[0];
    const target = pages.get(path || route);
    if (target) {
      assert(!hash || target.ids.includes(hash), `Broken fragment ${href} on ${route}`);
    } else {
      assert(path.startsWith('/') && existsSync('dist' + path), `Broken link ${href} on ${route}`);
    }
  }
}
for (const { url, slug, photos } of stories) {
  const { html } = pages.get(url);
  assert(pages.get('/photography').html.includes(`href="${url}"`), `Missing gallery link: ${url}`);
  assert(!/squarespace-cdn|sqs-block/.test(html), url);
  const links = matches(html, /class="frame" href="([^"]+)"/g);
  const expected = photos.map((photo, i) => {
    assert(photo.alt.trim() && photo.width > 0 && photo.height > 0, `Invalid photo in ${slug}`);
    return '/photos/' + slug + '/' + String(i + 1).padStart(2, '0') + '.webp';
  });
  assert.deepEqual(links, expected, `Missing or misplaced photos in ${slug}`);
}
const fonts = matches(read('dist/site.css'), /url\(['"]?(\/fonts\/[^'")]+\.woff2)/g);
for (const file of fonts) {
  const bytes = readFileSync('dist' + file);
  assert.equal(bytes.toString('ascii', 0, 4), 'wOF2', 'Invalid WOFF2 file ' + file);
}

assert.equal(new Set(urls).size, urls.length, 'Duplicate essay URL');
const collected = new Set(collections.flatMap(c => c.essays));
assert.deepEqual(collected, new Set(Object.keys(essays)), 'Every essay should have a collection');
const archive = pages.get('/writing').html.split('data-mode="year"')[1].split('data-mode="question"')[0];
assert.deepEqual(matches(archive, /class="row" href="([^"]+)"/g).sort(), urls.sort());
const collectionView = pages.get('/writing').html.split('data-mode="collection"')[1];
for (const { id, essays: ids, order } of collections) {
  const list = collectionView.split(`<details id="${id}">`)[1]?.split('</details>')[0];
  assert(list, `Missing collection: ${id}`);
  const links = matches(list, /class="row" href="([^"]+)"/g);
  const expected = ids.map(key => essays[key]);
  if (order !== 'manual') expected.sort((a, b) => Date.parse(timestamp(b)) - Date.parse(timestamp(a)));
  assert.deepEqual(links, expected.map(e => e.url), `Check essay membership and order in ${id}`);
}
assert(!pages.get('/').html.match(/<img\b/i), 'Keep the homepage text only');
const files = readdirSync('content/writing').filter(file => file.endsWith('.html'));
assert.deepEqual(files.sort(), Object.values(essays).map(e => e.slug + '.html').sort());
const sitemap = matches(read('dist/sitemap.xml'), /<loc>([^<]+)<\/loc>/g);
assert.deepEqual(sitemap.sort(), routes.filter(p => p !== '/404').map(p => 'https://behzod.com' + p).sort());
const series = collections.find(c => c.id === 'organizations-as-ecosystems');
for (const [file, expected] of [['feed', urls], [series.id, series.essays.map(k => essays[k].url)]]) {
  const xml = read('dist/writing/' + file + '.xml');
  const links = matches(xml, /<link>https:\/\/behzod\.com(\/writing\/[^<]+)<\/link>/g);
  assert.deepEqual(links.sort(), [...expected].sort());
  assert.equal(new Set(matches(xml, /<guid isPermaLink="false">([^<]+)<\/guid>/g)).size, links.length);
  assert(!xml.includes('Invalid Date'));
}
const { redirects } = JSON.parse(read('vercel.json'));
assert(redirects.some(r => r.source === '/now-ish' && r.destination === '/now' && r.permanent), 'Missing permanent /now-ish redirect');
assert(!redirects.some(r => r.source === '/angel') && !existsSync('dist/angel'), 'Retired /angel should return 404');
assert(pages.get('/maas').html.includes('href="/writing/me-as-a-service"'), 'Link the resource page to the essay');
for (const { source, destination } of redirects) {
  if (source.includes(':slug')) continue;
  const [path, hash] = destination.split('#');
  assert(pages.has(path) || existsSync('dist' + path), source);
  if (hash) assert(pages.get(path).ids.includes(hash), source);
}
console.log(`Checked ${pages.size} pages, all internal links, ${urls.length} essays, sitemap and RSS feeds.`);
