import { readFileSync } from 'node:fs';

const read = name => JSON.parse(readFileSync(`content/${name}.json`, 'utf8'));
export const essays = read('essays');
for (const essay of Object.values(essays)) essay.url = '/writing/' + essay.slug;
const questions = read('questions');
export const { pairings, collections, selected } = read('writing');

export const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function row(id, label) {
  const { title, url } = essays[id];
  return `<li><a class="row" href="${escape(url)}">
    <span>${escape(title)}</span><small>${escape(label)}</small>
  </a></li>`;
}

// A new essay may use just the local calendar date. Keep original timestamps for RSS.
export const timestamp = ({ date }) => date.length === 10 ? date + 'T12:00:00Z' : date;

// Keep the original collection order for the reading suggestions on essay pages.
export function newestFirst(ids) {
  return [...ids].sort((a, b) => Date.parse(timestamp(essays[b])) - Date.parse(timestamp(essays[a])));
}

function rows(ids, dated = false) {
  const format = new Intl.DateTimeFormat('en-US', {
    month: 'short', ...(dated ? { day: 'numeric' } : { year: 'numeric' }), timeZone: 'America/Los_Angeles'
  });
  return `<ul class="rows">${ids.map(id => row(id, format.format(new Date(timestamp(essays[id]))))).join('\n')}</ul>`;
}

export function homepage(template) {
  // Editorial copy in project is trusted HTML, like the other content fragments.
  const entries = questions.map(({ id, title, project, essays }) => `
    <div class="entry">
      <div class="qtop">
        <h3>${escape(title)}</h3>
        <a class="read" href="/writing#${id}" aria-label="${essays.length} essays on “${escape(title)}”">
          ${essays.length} essays <span aria-hidden="true">→</span>
        </a>
      </div>
      <p>${project}</p>
    </div>`);
  const favorites = selected.map(({ id, label }) => row(id, label));
  return template.replace('{{questions}}', () => entries.join('\n'))
    .replace('{{selected}}', () => `<ul class="rows selected">${favorites.join('\n')}</ul>`);
}

function pairing({ essays: ids, note }, i) {
  const links = ids.map(id => `<a href="${escape(essays[id].url)}">${escape(essays[id].title)}</a>`);
  return `<div class="pair"${i ? ' hidden' : ''}>
    <h2>${links.join(' <em>&amp;</em> ')}</h2>
    <p>${escape(note)}</p>
  </div>`;
}

function readingList({ id, title, intro, continuation, essays, references }) {
  const note = continuation
    ? ` ${escape(continuation.text)} <a href="${escape(continuation.url)}">${escape(continuation.label)}</a>.`
    : '';
  const extra = references
    ? `<h3>Readings and references</h3>
       ${readFileSync('content/' + references + '.html', 'utf8')}`
    : '';
  return `<details id="${id}">
    <summary><span>${escape(title)}</span><span class="count">${essays.length}</span></summary>
    <div class="inside">
      <p class="caption">${escape(intro)}${note}</p>
      ${rows(essays)}
      ${extra}
    </div>
  </details>`;
}

function byYear() {
  const ids = newestFirst(Object.keys(essays));
  const years = [...new Set(ids.map(id => essays[id].date.slice(0, 4)))];
  const buttons = years.map(year => `<button data-year="${year}" type="button">${year}</button>`);
  const lists = years.map(year => `<div id="${year}" data-list="${year}">
    <h3>${year}</h3>${rows(ids.filter(id => essays[id].date.startsWith(year)), true)}
  </div>`);
  return `<div class="years" role="group" aria-label="Choose a year">
    <button data-year="all" type="button">All</button>${buttons.join('')}</div>
    ${lists.join('\n')}`;
}

export function writing() {
  const byCollection = collections.map(list => readingList(
    list.order === 'manual' ? list : { ...list, essays: newestFirst(list.essays) }
  ));
  const modes = [
    ['year', 'By year', byYear()],
    ['question', 'By question', questions.map(readingList).join('\n')],
    ['collection', 'By collection', byCollection.join('\n')]
  ];
  const buttons = modes.map(([key,label]) => `<button type="button" data-view="${key}">${label}</button>`);
  const panels = modes.map(([key,label,body]) => `<div class="view" id="by-${key}" data-mode="${key}">
    <h3>${label}</h3>${body}
  </div>`);

  return `<div class="title"><h1>Writing</h1></div>
  <p>I like introducing my friends to each other, so I thought I’d try it with my essays.</p>
  <div id="pairings" aria-live="polite" aria-atomic="true">
    ${pairings.map(pairing).join('\n')}
  </div>
  <button class="shuffle" type="button" hidden>Another pairing <span aria-hidden="true">↻</span></button>
  <section class="block archive" id="archive">
    <div class="sectionTop">
      <h2>All writing</h2>
      <div class="modes" role="group" aria-label="Browse all writing">${buttons.join('')}</div>
    </div>
    ${panels.join('\n')}
  </section>
  <section class="block">
    <p>I also publish <a href="https://yetanothermagazine.substack.com/">Yet Another Magazine</a>, where I write about how work is changing.</p>
    <p class="more"><a href="/writing/feed.xml">Subscribe to these essays via RSS</a></p>
  </section>`;
}

const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'America/Los_Angeles' });

export function article(id, body) {
  const essay = essays[id];
  const collection = collections.find(list => list.essays.includes(id));
  const pair = pairings.find(list => list.essays.includes(id));
  const position = collection.essays.indexOf(id);
  const related = pair ? pair.essays.find(key => key !== id)
    : collection.essays[position + 1] ?? collection.essays[position - 1];
  const label = pair ? 'Read alongside' : 'More from';
  const source = pair ? '' : ` <a href="/writing#${collection.id}">${escape(collection.title)}</a>`;
  const further = related ? `<aside class="block related">
    <p class="place">${label}${source}</p>
    <h2><a href="${essays[related].url}">${escape(essays[related].title)} <span aria-hidden="true">→</span></a></h2>
    ${pair ? `<p>${escape(pair.note)}</p>` : ''}
  </aside>` : '';
  return `<article>
    <div class="dateline">
      <a href="/writing#archive">← All writing</a>
      <time datetime="${essay.date}">${fullDate.format(new Date(timestamp(essay)))}</time>
    </div>
    <h1>${escape(essay.title)}</h1>
    <div class="prose">
${body}
    </div>
  </article>
  ${further}
  ${pair ? `<p class="more"><a href="/writing#${collection.id}">${escape(collection.title)} →</a></p>` : ''}`;
}
