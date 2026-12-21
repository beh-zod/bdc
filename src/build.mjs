import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { article, collections, essays, escape, homepage, newestFirst, timestamp, writing } from './writing.mjs';
import { photography, photoStory, stories } from './photography.mjs';

const origin = 'https://behzod.com';
const preview = process.env.INDEX_SITE !== 'true';
const fragment = id => readFileSync(`content/${id}.html`, 'utf8');
const pages = [
  ['home', 'Behzod Sirjani — Researcher and Writer in Seattle', 'I’m a researcher, writer, and occasional instigator of gatherings. I live in Seattle, where I run Yet Another Studio and publish Yet Another Magazine.'],
  ['now', 'What I’m up to now', 'What I’m working on, the questions I’m thinking about, and a few people I’d love to meet.'],
  ['maas', 'Me-As-A-Service', 'A few essays, annual reflections and interviews to read, listen to or watch before we talk about working for yourself.'],
  ['writing', 'Writing', 'Essays on work, friendship, and play. Start with a pair I think you’ll enjoy together, or browse by question, collection, or year.'],
  ['photography', 'Photography', 'A wedding in Bangalore, a studio in London, a drive from Austin to LA. Photographs and stories from time spent with good people.'],
  ['principles', 'Ideas I’m trying to live by', 'A few personal principles about friendship, work, time, and what we choose to do together.'],
  ['bio', 'Bio', 'A short biography of Behzod Sirjani, a Seattle-based researcher, writer, and advisor.'],
  ['404', 'Page not found', 'This page could not be found.']
];

const cards = {
  home: ['home.png', 'Hi, I’m Behzod. I’m long humanity.'],
  writing: ['writing.png', 'I like introducing my friends to each other, so I thought I’d try it with my essays.'],
  photography: ['photography.jpg', 'Catherine Ko Chen in her studio, Max and Dhrithi at their wedding, and a cyclist riding through the trees.'],
  now: ['now.png', 'Now in Seattle. What’s worth bringing people together for?']
};

function socialTags(id, title, description) {
  const section = id === 'essay' ? 'writing' : id === 'story' ? 'photography' : id;
  const [file, alt] = cards[section] ?? cards.home;
  const image = `${origin}/share/${file}`;
  const name = escape(title);
  return `<meta property="og:site_name" content="Behzod Sirjani">
  <meta property="og:title" content="${name}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="${id === 'essay' ? 'article' : 'website'}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="${file.endsWith('.jpg') ? 'image/jpeg' : 'image/png'}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${name}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${escape(alt)}">`;
}

function content(id) {
  if (id === 'home') return homepage(fragment(id));
  if (id === 'writing') return writing();
  if (id === 'photography') return photography(fragment(id));
  if (id === '404') return `<div class="title"><h1>Page not found</h1></div>
    <p>Try the <a href="/writing">writing archive</a> or <a href="/">head home</a>.</p>`;
  return fragment(id);
}

function document(id, title, description, path, body, date) {
  const canonical = origin + path;
  const isEssay = id === 'essay';
  const name = id === 'home' ? title
    : id === 'writing' || id === 'photography' ? `${title} by Behzod Sirjani`
    : `${title} — Behzod Sirjani`;
  const nav = (path, text, cls = '') => {
    const href = path === 'home' ? '/' : '/' + path;
    const parent = (isEssay && path === 'writing') || (id === 'story' && path === 'photography');
    return `<a href="${href}"${id === path ? ' aria-current="page"' : parent ? ' aria-current="true"' : ''}${cls ? ' class="' + cls + '"' : ''}>${text}</a>`;
  };
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="${preview || id === '404' ? 'noindex,nofollow' : 'max-image-preview:large'}">
  ${id === '404' ? '' : `<link rel="canonical" href="${canonical}">
  <meta property="og:url" content="${canonical}">`}
  <link rel="alternate" type="application/rss+xml" title="Writing by Behzod Sirjani" href="/writing/feed.xml">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png?v=dots">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon.png?v=dots">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=dots">
  <meta name="theme-color" content="#111">
  <title>${escape(name)}</title>
  <meta name="description" content="${escape(description)}">
  ${id === '404' ? '' : socialTags(id, name, description)}
  ${isEssay ? `<meta property="article:published_time" content="${date}">
  <meta name="author" content="Behzod Sirjani">` : ''}
  <link rel="preload" href="/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  ${id === 'story' || id === 'photography' ? '<link rel="stylesheet" href="/photography.css">' : ''}
  ${id === 'story' ? '<script defer src="/photography.js"></script>' : ''}
  ${id === 'writing' ? '<script defer src="/writing.js"></script>' : ''}
  ${preview ? '' : '<script defer src="/_vercel/insights/script.js"></script>'}
  ${preview ? '' : '<script defer src="/_vercel/speed-insights/script.js"></script>'}
</head>
<body>
  <a class="skip" href="#${id}">Skip to content</a>
  <div class="site">
    <header>
      ${nav('home', 'Behzod', 'name')}
      <nav aria-label="Main">${nav('writing','Writing')}${nav('photography','Photography')}${nav('now','Now')}</nav>
    </header>
    <main class="page" id="${id}" tabindex="-1">
      ${body}
    </main>
    <footer>
      <a href="mailto:b@behzod.com">Cold emails welcome!</a>
      <nav aria-label="More about Behzod">${nav('principles','Principles')}${nav('bio','Bio')}</nav>
    </footer>
  </div>
</body>
</html>
`;
}

const paths = [];
function publish(path, html) {
  if (path === '/404') return writeFileSync('dist/404.html', html);
  if (paths.includes(path)) throw new Error('Duplicate URL ' + path);
  paths.push(path);
  const dir = path === '/' ? 'dist' : 'dist' + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + '/index.html', html);
}

cpSync('assets', 'dist', { recursive: true });
for (const [id, title, description] of pages) {
  const path = id === 'home' ? '/' : '/' + id;
  publish(path, document(id, title, description, path, content(id)));
}

for (const [index, story] of stories.entries()) {
  const { url, title, description } = story;
  publish(url, document('story', title, description, url, photoStory(story, index)));
}

const bodies = new Map();
for (const [id, essay] of Object.entries(essays)) {
  const { slug, url, title, description, date } = essay;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid slug ' + slug);
  const body = fragment('writing/' + slug);
  bodies.set(id, body);
  publish(url, document('essay', title, description, url, article(id, body), date));
}

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync('dist/robots.txt', preview
  ? 'User-agent: *\nAllow: /\n' // Let crawlers read each page’s noindex directive.
  : `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);

function feed(file, title, href, ids) {
  const entries = newestFirst(ids).map(id => {
    const e = essays[id];
    const body = bodies.get(id)
      .replace(/ (src|href)="\//g, ` $1="${origin}/`)
      .replace(/ (srcset|sizes)="[^"]*"/g, '');
    return `  <item>
    <title>${escape(e.title)}</title>
    <dc:creator>Behzod Sirjani</dc:creator>
    <link>${origin}${e.url}</link>
    <guid isPermaLink="false">${escape(e.guid || origin + e.url)}</guid>
    <pubDate>${new Date(timestamp(e)).toUTCString()}</pubDate>
    <description>${escape(e.description)}</description>
    <content:encoded>${escape(body)}</content:encoded>
  </item>`;
  });
  writeFileSync('dist' + file, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>${escape(title)} — Behzod Sirjani</title>
  <link>${origin}${href}</link>
  <description>${escape(title)} by Behzod Sirjani</description>
  <atom:link href="${origin}${file}" rel="self" type="application/rss+xml"/>
${entries.join('\n')}
</channel>
</rss>
`);
}

feed('/writing/feed.xml', 'Writing', '/writing', Object.keys(essays));
const series = collections.find(c => c.id === 'organizations-as-ecosystems');
feed('/writing/organizations-as-ecosystems.xml', series.title, '/writing#' + series.id, series.essays);
console.log(`Built ${paths.length} pages, a 404, the sitemap and two feeds in dist/`);
