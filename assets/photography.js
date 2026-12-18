// Each frame is a plain image link when the viewer is unavailable.
const dialog = document.querySelector('#viewer');
if (dialog.showModal) {
  const links = [...document.querySelectorAll('.frame')];
  const stage = dialog.querySelector('.viewer-stage');
  const image = stage.querySelector('img');
  const position = dialog.querySelector('output');
  let index = -1;

  function display(i) {
    index = (i + links.length) % links.length;
    const link = links[index];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    position.textContent = `${index + 1} / ${links.length}`;
    if (!dialog.open) dialog.showModal();
  }

  function move(step) {
    display(index + step);
    history.replaceState(history.state, '', '#photo-' + (index + 1));
  }

  function restore() {
    // Old gallery links used Squarespace item IDs.
    const item = new URLSearchParams(location.search).get('itemId');
    const hash = location.hash.match(/^#photo-(\d+)$/);
    const i = hash ? Number(hash[1]) - 1 : item ? links.findIndex(link => link.dataset.item === item) : -1;
    if (links[i]) display(i);
    else if (dialog.open) dialog.close();
  }

  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ viewer: true }, '', '#photo-' + (i + 1));
      display(i);
    });
  });

  for (const button of dialog.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => move(Number(button.dataset.step)));
  }
  dialog.querySelector('[autofocus]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    if (history.state?.viewer) history.back();
    else {
      const url = new URL(location.href);
      url.searchParams.delete('itemId');
      if (url.hash.startsWith('#photo-')) url.hash = '';
      history.replaceState(history.state, '', url);
    }
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) move(dx < 0 ? 1 : -1);
    start = null;
  });
  stage.addEventListener('click', event => {
    if (event.target === stage) dialog.close();
  });
  window.addEventListener('popstate', restore);
  restore();
}
