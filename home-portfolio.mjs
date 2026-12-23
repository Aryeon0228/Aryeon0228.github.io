// Until this module loads, both career sections, the Lab cards and native links work.
function switcher(key, update) {
  const buttons = [...document.querySelectorAll('[data-' + key + ']')];
  const group = buttons[0].closest('.view-switch');
  function select(value) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset[key] === value));
    }
    update(value);
  }
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset[key]));
  select(buttons.find(button => button.getAttribute('aria-pressed') === 'true').dataset[key]);
  group.hidden = false;
  return select;
}

const labs = document.getElementById('lab-experiments');
switcher('layout', value => labs.classList.toggle('is-list', value === 'list'));

const tracks = document.querySelectorAll('.career-track');
const selectTrack = switcher('track', value => {
  for (const track of tracks) track.hidden = track.id !== value;
});

// Resolve old bookmarks as well as new links. Reveal content before native fragment scrolling.
function reveal(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  const track = target.closest('.career-track');
  if (track?.hidden) selectTrack(track.id);
  if (target.id === 'lab-tools') target.querySelector('.script-fold').open = true;
  for (let node = target; node; node = node.parentElement) {
    if (node.matches('details')) node.open = true;
  }
  return target;
}
function followFragment() {
  const target = reveal(location.hash);
  if (target?.closest('.career-track,#lab-tools')) target.scrollIntoView({ block: 'start', behavior: 'instant' });
}
followFragment();
window.addEventListener('hashchange', followFragment);

const sceneInfo = document.querySelector('.scene-data');
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !sceneInfo.open || document.querySelector('dialog[open]')) return;
  sceneInfo.open = false;
  sceneInfo.querySelector('summary').focus({ preventScroll: true });
});

const art = document.getElementById('art-view');
const game = document.getElementById('colorzzle-view');
for (const viewer of [art, game]) {
  const zoom = viewer.querySelector('.actual-size');
  function setSize(actual) {
    const frame = viewer.querySelector('.viewer-image');
    zoom.setAttribute('aria-pressed', String(actual));
    if (!frame) return;
    frame.classList.toggle('is-actual', actual);
    frame.tabIndex = actual ? 0 : -1;
    if (actual) {
      // Center the subject. A multi-image sheet can mark its first panel.
      const x = Number(frame.dataset.focusX || .5) * frame.scrollWidth;
      const y = Number(frame.dataset.focusY || .5) * frame.scrollHeight;
      frame.scrollTo(x - frame.clientWidth / 2, y - frame.clientHeight / 2);
    } else {
      frame.scrollTo(0, 0);
    }
  }
  // Dimensions come from the original asset. A small image needs no enlargement.
  function measure() {
    const img = viewer.querySelector('.viewer-image img');
    if (!viewer.open || !img) return;
    const fits = Number(img.getAttribute('width')) <= img.parentElement.clientWidth &&
      Number(img.getAttribute('height')) <= innerHeight * .62;
    if (fits) setSize(false);
    zoom.hidden = fits;
  }
  zoom.addEventListener('click', () => {
    const actual = zoom.getAttribute('aria-pressed') !== 'true';
    setSize(actual);
    viewer.scrollTop = 0;
    if (actual) {
      const bottom = viewer.querySelector('.viewer-image').getBoundingClientRect().bottom;
      viewer.scrollTop = Math.max(0, bottom + 10 - viewer.getBoundingClientRect().bottom);
    }
  });
  viewer.addEventListener('close', () => { if (!viewer.open) setSize(false); });
  const observer = new ResizeObserver(measure);
  observer.observe(viewer);
  viewer.querySelector('[data-close-viewer]').addEventListener('click', () => viewer.close());
  // Ignore drags that start in the image and end on the backdrop.
  let outside = false;
  viewer.addEventListener('pointerdown', event => { outside = event.target === viewer; });
  viewer.addEventListener('click', event => {
    if (outside && event.target === viewer) viewer.close();
    outside = false;
  });
}
art.addEventListener('close', () => {
  if (!art.open) art.querySelector('.art-detail').replaceChildren();
});

document.addEventListener('click', event => {
  if (!sceneInfo.contains(event.target)) sceneInfo.open = false;
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a');
  if (!link) return;
  const viewer = link.hasAttribute('data-open-case') ? game : link.hasAttribute('data-work-art') ? art : null;
  if (!viewer?.showModal) {
    if (link.getAttribute('href')?.startsWith('#')) reveal(link.hash);
    return;
  }
  event.preventDefault();
  if (viewer === art) {
    const row = link.closest('.game-entry');
    art.querySelector('h2').textContent = row.querySelector('.job-name').textContent.trim();
    art.querySelector('.viewer-project').textContent = row.querySelector('.job-project').textContent;
    const content = row.querySelector('template').content.cloneNode(true);
    for (const paragraph of row.querySelectorAll('.job-more p')) content.append(paragraph.cloneNode(true));
    art.style.setProperty('--art-width', content.querySelector('img').getAttribute('width') + 'px');
    art.querySelector('.art-detail').replaceChildren(content);
  }
  // Safari doesn't focus a link on a pointer click. Give the native dialog a return target.
  link.focus({ preventScroll: true });
  viewer.showModal();
  viewer.scrollTop = 0;
});
