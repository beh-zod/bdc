import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homepage, writing } from './writing.mjs';

const fragment = id => readFileSync(`content/${id}.html`, 'utf8');
const pages = [
  ['home', 'Behzod Sirjani', 'I’m interested in the things we do for one another, the things we can only do together, and the things we wouldn’t want to delegate even if we could.'],
  ['now', 'Now', 'What I’m working on, thinking about, and making time for in Seattle. Plus a few requests for introductions.'],
  ['writing', 'Writing', 'Pairs of essays and an archive of writing by Behzod Sirjani, organized by year, question, and collection.'],
  ['photography', 'Photography', 'Portraits, concerts, friends, and places I’ve been with a camera.'],
  ['principles', 'Things I’m trying to live by', 'A few personal principles about friendship, work, time, and what we choose to do together.'],
  ['bio', 'Bio', 'A short biography of Behzod Sirjani, a Seattle-based researcher, writer, and advisor.'],
  ['404', 'Page not found', 'This page could not be found.']
];

function content(id) {
  if (id === 'home') return homepage(fragment(id));
  if (id === 'writing') return writing();
  if (id === '404') return `<div class="title"><h1>Page not found</h1></div>
    <p>Try the <a href="/writing">writing archive</a> or <a href="/">head home</a>.</p>`;
  return fragment(id);
}

function document(id, title, description) {
  const name = id === 'home' ? title : `${title} — Behzod Sirjani`;
  const nav = (path, text, cls = '') => {
    const href = path === 'home' ? '/' : '/' + path;
    return `<a href="${href}"${id === path ? ' aria-current="page"' : ''}${cls ? ' class="' + cls + '"' : ''}>${text}</a>`;
  };
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#111112">
  <title>${name}</title>
  <meta name="description" content="${description}">
  <meta property="og:title" content="${name}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <link rel="preload" href="/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  ${id === 'writing' ? '<script defer src="/writing.js"></script>' : ''}
</head>
<body>
  <a class="skip" href="#${id}">Skip to content</a>
  <div class="site">
    <header>
      ${nav('home', 'Behzod Sirjani', 'name')}
      <nav aria-label="Main">${nav('now','Now')}${nav('writing','Writing')}${nav('photography','Photography')}</nav>
    </header>
    <main class="page" id="${id}" tabindex="-1">
      ${content(id)}
    </main>
    <footer>
      <a href="mailto:b@behzod.com">b@behzod.com</a>
      <nav aria-label="More about Behzod">${nav('principles','Principles')}${nav('bio','Bio')}</nav>
    </footer>
  </div>
</body>
</html>
`;
}

cpSync('assets', 'dist', { recursive: true });
for (const [id, title, description] of pages) {
  const dir = ['home','404'].includes(id) ? 'dist' : `dist/${id}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${id === '404' ? '404' : 'index'}.html`, document(id, title, description));
}
console.log('Built six pages and a 404 in dist/');
