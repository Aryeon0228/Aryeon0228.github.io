import {examples} from './uiux-compare-examples.mjs?v=50a56734cd0c';
import {details} from './uiux-compare-details.mjs?v=5d37c07c35d0';
import {scenes} from './uiux-compare-scenes.mjs?v=529c7538db80';

const questions = new Map([...examples, ...details, ...scenes].map(item => [item.id, item]));
const order = ['weather', 'form', 'train', 'switch', 'cart', 'inventory', 'calendar', 'chat', 'price', 'menu', 'music', 'stroke'];
const sessionKey = 'penumbra-uiux-compare-v1';
const sides = ['A', 'B'];
const pad = n => String(n).padStart(2, '0');

// Keep the correct side balanced, including on short review rounds.
function start(ids, review = false) {
  const first = Math.floor(Math.random() * 2);
  const key = ids.map((_, i) => (first + i) % 2);
  for (let i = key.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [key[i], key[j]] = [key[j], key[i]];
  }
  return {ids, key, index: 0, picks: [], review};
}

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    const {ids, key, index, picks} = saved;
    if (Array.isArray(ids) && ids.length && ids.every(id => questions.has(id))
        && new Set(ids).size === ids.length && Number.isInteger(index) && index >= 0 && index <= ids.length
        && Array.isArray(key) && key.length === ids.length && Array.isArray(picks)
        && picks.length >= index && picks.length <= Math.min(index + 1, ids.length)
        && [...key, ...picks].every(value => value === 0 || value === 1)) {
      return {...saved, review: saved.review === true || ids.length < order.length};
    }
  } catch { /* A fresh round also works without browser storage. */ }
  return start(order);
}

function result({ids, review}, missed) {
  const correct = ids.filter(id => !missed.includes(id));
  const points = Math.round(100 * correct.length / ids.length);
  const perfect = !missed.length;
  const topics = list => list.map(id => questions.get(id).topic).join(' · ');
  return `<div class="uxc-result">
    <h2 id="uxc-question" tabindex="-1" aria-describedby="uxc-score uxc-count">${perfect ? '모든 차이를 찾아냈어요!' : review ? '오답 복습을 마쳤어요' : '비교를 마쳤어요'}</h2>
    <p class="uxc-score" id="uxc-score"><strong>${points}점</strong> / 100점</p>
    <p id="uxc-count">${review ? '이번에 다시 푼' : '전체'} ${ids.length}문제 중 ${correct.length}문제 정답</p>
    <dl class="uxc-topics">
      ${correct.length ? `<dt class="uxc-correct">잘 짚은 원리</dt><dd>${topics(correct)}</dd>` : ''}
      ${perfect ? '' : `<dt class="uxc-missed">다시 볼 원리</dt><dd>${topics(missed)}</dd>`}
    </dl>
    <div class="uxc-buttons">
      ${perfect ? '' : `<button type="button" class="uxc-primary" data-uxc="retry">틀린 ${missed.length}문제 다시 풀기</button>`}
      <button type="button" class="${perfect ? 'uxc-primary' : ''}" data-uxc="restart">${review ? '전체 ' + order.length + '문제 ' : ''}처음부터 풀기</button>
    </div>
  </div>`;
}

function choice(question, side, right, pick) {
  const answered = pick !== undefined, chosen = side === pick, good = side === right;
  const status = !answered ? '화면 선택' : good ? (chosen ? '내 선택 · 정답' : '정답') : (chosen ? '내 선택 · 오답' : '다른 화면');
  return `<button class="uxc-choice" type="button" data-side="${side}" aria-keyshortcuts="${sides[side]}"
      ${answered ? `disabled data-result="${good ? 'correct' : chosen ? 'missed' : 'other'}"` : ''}>
    <span class="uxc-screen"><span class="uxc-art">${question.render(good)}</span></span>
    <span class="uxc-label"><kbd>${sides[side]}</kbd> ${status}</span>
  </button>`;
}

function feedback(question, right, pick, last) {
  const good = right === pick;
  return `<div class="uxc-answer">
    <div class="uxc-explanation" id="uxc-note">
      <h3 class="${good ? 'uxc-correct' : 'uxc-missed'}">${good ? '맞았어요' : '정답은 ' + sides[right] + '예요'} · ${question.topic}</h3>
      <p>${question.explanation}</p>
    </div>
    <div class="uxc-buttons">
      <button type="button" data-uxc="marks" aria-pressed="true">차이 표시</button>
      <a href="#${question.lab}">관련 실험 보기</a>
      <button type="button" data-uxc="next" aria-describedby="uxc-note" class="uxc-primary">${last ? '결과 보기' : '다음 문제'} →</button>
    </div>
  </div>`;
}

export function mountCompare(root) {
  let round = restore();
  const missed = () => round.ids.slice(0, round.picks.length).filter((_, i) => round.picks[i] !== round.key[i]);
  const scale = width => { if (width) root.style.setProperty('--uxc-scale', String(width / 420)); };
  const resize = new ResizeObserver(([entry]) => scale(entry.contentRect.width));

  function render(action) {
    try { sessionStorage.setItem(sessionKey, JSON.stringify(round)); } catch { /* Retain the live round. */ }
    const {ids, key, picks, index} = round;
    const incorrect = missed();
    const score = picks.length - incorrect.length;
    const item = questions.get(ids[index]), pick = picks[index];
    resize.disconnect();
    root.classList.toggle('uxc-marked', pick !== undefined);
    if (!item) root.innerHTML = result(round, incorrect);
    else {
      root.innerHTML = `
        <div class="uxc-meter">
          <span>${round.review ? '복습' : '문제'} <b>${pad(index + 1)} / ${pad(ids.length)}</b></span>
          <span class="uxc-strip" aria-hidden="true">${ids.map((_, i) => `<span class="${i >= picks.length ? (i === index ? 'uxc-now' : '') : picks[i] === key[i] ? 'uxc-hit' : 'uxc-miss'}"></span>`).join('')}</span>
          <span>맞힌 수 <b>${pad(score)}</b></span>
        </div>
        <h2 id="uxc-question" tabindex="-1">${item.question}</h2>
        <div class="uxc-pair" role="group" aria-labelledby="uxc-question">
          ${sides.map((_, i) => choice(item, i, key[index], pick)).join('')}
        </div>
        ${pick === undefined ? '<p class="uxc-tip">화면을 누르거나 A 또는 B 키로 선택하세요.</p>' : feedback(item, key[index], pick, index === ids.length - 1)}`;
      const screen = root.querySelector('.uxc-screen');
      scale(screen.getBoundingClientRect().width);
      resize.observe(screen);
    }
    if (!action) return;
    if (action === 'pick') {
      const answer = root.querySelector('.uxc-answer');
      root.querySelector('[data-uxc="next"]').focus({preventScroll: true});
      answer.scrollIntoView({block: 'nearest'});
    } else {
      root.querySelector('#uxc-question').focus({preventScroll: true});
      root.scrollIntoView({block: 'nearest'});
    }
  }

  function select(side) {
    if (round.index === round.ids.length || round.index < round.picks.length) return;
    round.picks.push(side);
    render('pick');
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || root.hidden) return;
    if (button.hasAttribute('data-side')) return select(Number(button.dataset.side));
    const action = button.dataset.uxc;
    if (action === 'marks') {
      button.setAttribute('aria-pressed', String(root.classList.toggle('uxc-marked')));
      return;
    }
    if (action === 'next') round.index++;
    else if (action === 'retry') round = start(missed(), true);
    else if (action === 'restart') round = start(order);
    else return;
    render(action);
  });
  document.addEventListener('keydown', event => {
    if (root.hidden || event.repeat || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey
        || event.target.isContentEditable || event.target.closest?.('input,textarea,select,dialog,[role="dialog"]')
        || document.body.classList.contains('menu-open')) return;
    const side = ['KeyA', 'KeyB'].indexOf(event.code);
    if (side >= 0) select(side);
  });
  render();
}
