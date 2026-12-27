import { sampleEase } from './animation-beats.mjs?v=9187338ea2bf';
import { curves } from './animation-mix.mjs?v=5bf66bf1b1c5';

const descriptions = {
  linear:'처음부터 끝까지 속도가 일정합니다.',
  in:'천천히 출발해 점점 빨라집니다.',
  out:'빠르게 출발해 서서히 멈춥니다.',
  smooth:'시작과 끝은 느리고 중간은 빠릅니다.',
  strong:'가감속보다 중간 속도가 더 빠릅니다.'
};

function buildExamples() {
  const list = document.getElementById('ease-examples');
  const template = document.getElementById('ease-example');
  return Object.entries(curves).map(([kind, label]) => {
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('strong').textContent = label;
    row.querySelector('p').textContent = descriptions[kind];
    const points = Array.from({length:45}, (_, x) => [x + 2, 34 - 32 * sampleEase(x / 44, kind)]);
    row.querySelector('.ease-profile').setAttribute('d', 'M' + points.join(' L'));
    list.append(row);
    return {kind, dot:row.querySelector('.ease-dot')};
  });
}

export function connectEaseHelp(reduced, syncPlayback) {
  const trigger = document.getElementById('ease-help');
  const dialog = document.getElementById('ease-dialog');
  const play = document.getElementById('ease-play');
  const examples = buildExamples();
  const duration = 1800, leg = duration + 400;
  let playing, elapsed, lastTime, raf;

  function draw() {
    const t = Math.min(1, (elapsed % leg) / duration);
    for (const {kind, dot} of examples) {
      // Repeat the same acceleration on the return trip, as in the acting tracks.
      const progress = sampleEase(t, kind);
      dot.setAttribute('cx', 100 * (elapsed < leg ? progress : 1 - progress) + '%');
    }
  }

  function tick(now) {
    if (!dialog.open) return;
    if (lastTime != null) elapsed = (elapsed + now - lastTime) % (leg * 2);
    lastTime = now;
    draw();
    raf = requestAnimationFrame(tick);
  }

  function syncExample() {
    cancelAnimationFrame(raf);
    lastTime = null;
    if (!dialog.open) return;
    play.textContent = playing ? '일시 정지' : '재생';
    if (playing && !document.hidden) raf = requestAnimationFrame(tick);
  }

  trigger.addEventListener('click', () => {
    playing = !reduced.matches;
    elapsed = playing ? 0 : duration / 3;
    draw();
    dialog.showModal();
    syncPlayback();
    syncExample();
  });
  play.addEventListener('click', () => { playing = !playing; syncExample(); });
  document.getElementById('ease-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    syncExample();
    syncPlayback();
    trigger.focus({preventScroll:true});
  });
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
  document.addEventListener('visibilitychange', syncExample);
  reduced.addEventListener('change', () => {
    if (reduced.matches) { playing = false; syncExample(); }
  });
}
