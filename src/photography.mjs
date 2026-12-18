import { readFileSync } from 'node:fs';
import { escape } from './writing.mjs';

const read = path => readFileSync('content/photography' + path, 'utf8');
export const stories = JSON.parse(read('.json')).map(story => ({
  ...story,
  url: '/photography/' + story.slug,
  photos: JSON.parse(read('/' + story.slug + '.json'))
}));

export function photography(template) {
  const covers = stories.map(({ url, title, photos, cover, slug }, index) => {
    const column = index % 2 === 0 ? 'min(39vw, 676px)' : 'min(46vw, 793px)';
    const sizes = `(max-width: 767px) ${88 / cover.length}vw, calc(${column} / ${cover.length})`;
    const images = cover.map(n => {
      const { width, height } = photos[n - 1];
      const source = '/photos/' + slug + '/' + String(n).padStart(2, '0');
      return `<img src="${source}-small.webp" alt="" width="${width}" height="${height}"
        srcset="${source}-small.webp 600w, ${source}.webp ${width}w" sizes="${index < 2 ? '' : 'auto, '}${sizes}"
        style="--ratio: ${width / height}" ${index < 2 ? '' : 'loading="lazy"'} decoding="async">`;
    });
    return `<li><a href="${url}">
      <span class="cover">${images.join('\n')}</span>
      <span class="legend"><span>${escape(title)}</span><small>${photos.length} photos →</small></span>
    </a></li>`;
  });
  return template.replace('{{stories}}', () => `<ul class="stories">${covers.join('\n')}</ul>`);
}

function frame(story, n, solo) {
  const { width, height, alt, itemId } = story.photos[n - 1];
  const path = '/photos/' + story.slug + '/' + String(n).padStart(2, '0');
  const ratio = (width / height).toFixed(4);
  const source = solo ? `srcset="${path}-small.webp 600w, ${path}.webp ${width}w" sizes="(max-width: 680px) 88vw, 540px"` : '';
  return `<a class="frame" href="${path}.webp" style="--ratio: ${ratio}"${width > height ? ' data-wide' : ''}${itemId ? ` data-item="${escape(itemId)}"` : ''}>
      <img src="${path}-small.webp" ${source} width="${width}" height="${height}"
        alt="${escape(alt)}" ${n === 1 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    </a>`;
}

export function photoStory(story, index) {
  const { slug, title, photos } = story;
  const next = stories[(index + 1) % stories.length];
  const body = read('/' + slug + '.html').replace(/\{\{photos:(\d+)(?:-(\d+))?\}\}/g, (_, start, end) => {
    if (!end) return frame(story, Number(start), true);
    const frames = [];
    for (let n = Number(start); n <= Number(end); n++) frames.push(frame(story, n, false));
    return `<div class="photo-row">${frames.join('\n')}</div>`;
  });
  return `<div class="dateline">
    <a href="/photography">← Photography</a>
    <span>${story.dateline ? escape(story.dateline) + ' · ' : ''}${photos.length} photos</span>
  </div>
  <h1>${escape(title)}</h1>
  <div class="prose">${body}</div>
  <aside class="block related">
    <p class="place">Up next</p>
    <h2><a href="${next.url}">${escape(next.title)} <span aria-hidden="true">→</span></a></h2>
    <p><a href="/photography">All stories &amp; galleries</a></p>
  </aside>
  <dialog id="viewer" aria-label="${escape(title)}">
    <div class="viewer-stage"><img alt=""></div>
    <div class="viewer-bar">
      <button type="button" aria-label="Previous photo" data-step="-1">←</button>
      <output aria-live="polite" aria-atomic="true"></output>
      <button type="button" aria-label="Next photo" data-step="1">→</button>
      <button type="button" aria-label="Close viewer" autofocus>×</button>
    </div>
  </dialog>`;
}
