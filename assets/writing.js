// All years and lists are present in the HTML. Only hide them after the controls work.
const all = selector => [...document.querySelectorAll(selector)];
const pairs = all('.pair');
const shuffle = document.querySelector('.shuffle');
let current = 0;

shuffle.addEventListener('click', () => {
  current = (current + 1) % pairs.length;
  pairs.forEach((pair, i) => { pair.hidden = i !== current; });
});
shuffle.hidden = pairs.length < 2;

function switcher(buttonKey, listKey) {
  const buttons = all(`[data-${buttonKey}]`);
  const lists = all(`[data-${listKey}]`);
  function select(key) {
    for (const item of lists) item.hidden = item.dataset[listKey] !== key;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset[buttonKey] === key));
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (location.hash && document.querySelector('details:target')) {
        history.replaceState(null, '', location.pathname + location.search);
      }
      select(button.dataset[buttonKey]);
    });
  }
  select(buttons[0].dataset[buttonKey]);
  return select;
}

const setView = switcher('view', 'mode');
switcher('year', 'list');
document.documentElement.classList.add('enhanced');

function openReadingList() {
  const list = document.getElementById(location.hash.slice(1));
  if (!list?.matches('details')) return;
  setView(list.closest('[data-mode]').dataset.mode);
  list.open = true;
  list.querySelector('summary').focus({ preventScroll: true });
  list.scrollIntoView({ block: 'start' });
}

window.addEventListener('hashchange', openReadingList);
openReadingList();
