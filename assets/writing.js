// Everything is present in the HTML. Enhance the archive with shareable views.
const all = selector => [...document.querySelectorAll(selector)];
const pairs = all('.pair');
const shuffle = document.querySelector('.shuffle');
let current = 0;

shuffle.addEventListener('click', () => {
  current = (current + 1) % pairs.length;
  pairs.forEach((pair, i) => { pair.hidden = i !== current; });
});
shuffle.hidden = pairs.length < 2;

const archive = document.querySelector('.archive');
const views = all('[data-mode]');
const years = all('[data-list]');
const lists = all('[data-mode] > details');
const modes = all('[data-view]');
const dates = all('[data-year]');

function show(mode, year = 'all') {
  for (const view of views) view.hidden = view.dataset.mode !== mode;
  for (const list of years) list.hidden = year !== 'all' && list.dataset.list !== year;
  for (const button of modes) button.setAttribute('aria-pressed', button.dataset.view === mode);
  for (const button of dates) button.setAttribute('aria-pressed', button.dataset.year === year);
  archive.classList.toggle('one-year', year !== 'all');
}

function remember(id) {
  history.replaceState(history.state, '', '#' + id);
}

for (const button of modes) {
  button.addEventListener('click', () => {
    show(button.dataset.view);
    remember('by-' + button.dataset.view);
  });
}
for (const button of dates) {
  button.addEventListener('click', () => {
    const year = button.dataset.year;
    show('year', year);
    remember(year === 'all' ? 'by-year' : year);
  });
}
for (const list of lists) {
  list.addEventListener('toggle', () => {
    if (list.closest('[data-mode]').hidden) return;
    if (list.open) remember(list.id);
    else if (location.hash === '#' + list.id) remember(list.closest('[data-mode]').id);
  });
}

function restore() {
  const target = document.getElementById(location.hash.slice(1));
  if (lists.includes(target)) {
    show(target.closest('[data-mode]').dataset.mode);
    target.open = true;
    target.scrollIntoView({ block: 'start' });
  } else if (years.includes(target) || views.includes(target)) {
    show(target.dataset.mode || 'year', target.dataset.list);
    archive.scrollIntoView({ block: 'start' });
  } else {
    show('year');
  }
}

document.documentElement.classList.add('enhanced');
window.addEventListener('hashchange', restore);
restore();
