import { readFileSync } from 'node:fs';

const read = name => JSON.parse(readFileSync(`content/${name}.json`, 'utf8'));
const essays = read('essays');
const questions = read('questions');
const { pairings, collections, selected } = read('writing');

const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function row(id, label) {
  const { title, url } = essays[id];
  return `<li><a class="row" href="${escape(url)}">
    <span>${escape(title)}</span><small>${escape(label)}</small>
  </a></li>`;
}

function rows(ids, dated = false) {
  const format = new Intl.DateTimeFormat('en-US', {
    month: 'short', ...(dated ? { day: 'numeric' } : { year: 'numeric' }), timeZone: 'UTC'
  });
  return `<ul class="rows">${ids.map(id => row(id, format.format(new Date(essays[id].date)))).join('\n')}</ul>`;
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

function readingList({ id, title, intro, essays, references }) {
  const extra = references
    ? `<p class="more"><a href="${escape(references)}">Readings and references ↗</a></p>`
    : '';
  return `<details id="${id}">
    <summary><span>${escape(title)}</span><span class="count">${essays.length}</span></summary>
    <div class="inside">
      <p class="caption">${escape(intro)}</p>
      ${rows(essays)}
      ${extra}
    </div>
  </details>`;
}

function byYear() {
  const ids = Object.keys(essays).sort((a,b) => essays[b].date.localeCompare(essays[a].date));
  const years = [...new Set(ids.map(id => essays[id].date.slice(0, 4)))];
  const buttons = years.map(year => `<button data-year="${year}" type="button">${year}</button>`);
  const lists = years.map(year => `<div data-list="${year}">
    <h3>${year}</h3>${rows(ids.filter(id => essays[id].date.startsWith(year)), true)}
  </div>`);
  return `<div class="years" role="group" aria-label="Choose a year">${buttons.join('')}</div>
    ${lists.join('\n')}`;
}

export function writing() {
  const modes = [
    ['year', 'By year', byYear()],
    ['question', 'By question', questions.map(readingList).join('\n')],
    ['collection', 'By collection', collections.map(readingList).join('\n')]
  ];
  const buttons = modes.map(([key,label]) => `<button type="button" data-view="${key}">${label}</button>`);
  const panels = modes.map(([key,label,body]) => `<div class="view" data-mode="${key}">
    <h3>${label}</h3>${body}
  </div>`);

  return `<div class="title"><h1>Writing</h1></div>
  <p>I like introducing my friends to each other. I thought I’d try it with my essays.</p>
  <div id="pairings" aria-live="polite" aria-atomic="true">
    ${pairings.map(pairing).join('\n')}
  </div>
  <button class="shuffle" type="button" hidden>Another pairing <span aria-hidden="true">↻</span></button>
  <section class="block archive">
    <div class="sectionTop">
      <h2>All writing</h2>
      <div class="modes" role="group" aria-label="Browse all writing">${buttons.join('')}</div>
    </div>
    ${panels.join('\n')}
  </section>
  <section class="block">
    <p>I also publish <a href="https://yetanothermagazine.substack.com/">Yet Another Magazine</a>, where I write about how work is changing.</p>
  </section>`;
}
