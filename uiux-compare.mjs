import {examples} from './uiux-compare-examples.mjs?v=50a56734cd0c';
import {details} from './uiux-compare-details.mjs?v=5d37c07c35d0';
import {scenes} from './uiux-compare-scenes.mjs?v=529c7538db80';
import {combat} from './uiux-compare-combat.mjs?v=c4e3368be63a';
import {loot} from './uiux-compare-loot.mjs?v=f8ff85926aa5';
import {party} from './uiux-compare-party.mjs?v=e41138e70475';
import {finale} from './uiux-compare-finale.mjs?v=9d19132e3f6f';

const games = [...combat, ...loot, ...party, ...finale];
const questions = new Map([...examples, ...details, ...scenes, ...games].map(item => [item.id, item]));
const gameIds = new Set(['inventory', ...games.map(item => item.id)]);
// Keep the original difficulty of a question in filtered rounds and retries.
const levels = [
  ['입문', ['danger', 'weather', 'train', 'reward', 'calendar', 'form']],
  ['기본', ['drift', 'cart', 'switch', 'locked', 'inventory', 'craft']],
  ['응용', ['price', 'team', 'music', 'blades', 'chat', 'combo']],
  ['심화', ['menu', 'rank', 'stroke', 'orchard', 'talent', 'aim']],
  ['도전', ['guild', 'radar', 'slots', 'tide', 'loadout', 'eclipse']]
];
const stage = new Map(levels.flatMap(([, ids], i) => ids.map(id => [id, i])));
const stageName = i => `${i + 1}단계 · ${levels[i][0]}`;
const all = [...stage.keys()];
const decks = {all, game: all.filter(id => gameIds.has(id))};
const sessionKey = 'penumbra-uiux-compare-v2';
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

function validRound(round, deck) {
  const {ids, key, index, picks, review} = round ?? {};
  return Array.isArray(ids) && ids.length > 0 && typeof review === 'boolean'
    && (review || ids.length === deck.length)
    && ids.every((id, i) => deck.indexOf(id) > (i ? deck.indexOf(ids[i - 1]) : -1))
    && Number.isInteger(index) && index >= 0 && index <= ids.length
    && Array.isArray(key) && key.length === ids.length && Array.isArray(picks)
    && picks.length >= index && picks.length <= Math.min(index + 1, ids.length)
    && [...key, ...picks].every(value => value === 0 || value === 1);
}

function restore() {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(sessionKey)); } catch { /* Storage is optional. */ }
  const rounds = {};
  for (const [mode, deck] of Object.entries(decks)) {
    const round = saved?.rounds?.[mode];
    rounds[mode] = validRound(round, deck) ? round : start(deck);
  }
  return {mode: saved?.mode === 'game' ? 'game' : 'all', solo: saved?.solo === true, rounds};
}

function toolbar(mode, solo, finished) {
  return `<div class="uxc-bar">
    <div class="uxc-decks" role="group" aria-label="문제 종류">
      <button type="button" data-uxc="all" aria-pressed="${mode === 'all'}">전체 <b>${all.length}</b></button>
      <button type="button" data-uxc="game" aria-pressed="${mode === 'game'}">게임 UI <b>${decks.game.length}</b></button>
    </div>
    ${finished ? '' : `<button type="button" class="uxc-view" data-uxc="view">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
        ${solo ? '<rect x="1" y="3.5" width="7" height="13" rx="1.5"/><rect x="12" y="3.5" width="7" height="13" rx="1.5"/>' : '<rect x="1.5" y="6" width="12" height="11.5" rx="2"/><path d="M6 4v-.5A1.5 1.5 0 0 1 7.5 2h9A1.5 1.5 0 0 1 18 3.5v8a2 2 0 0 1-2 2"/>'}
      </svg>${solo ? '나란히 보기' : '번갈아 보기'}
    </button>`}
  </div>`;
}

function meter({ids, index, key, picks, review}, score) {
  const steps = ids.map((id, i) => {
    const state = i < picks.length ? (picks[i] === key[i] ? 'uxc-hit' : 'uxc-miss') : i === index ? 'uxc-now' : '';
    const gap = i && stage.get(id) !== stage.get(ids[i - 1]);
    return `<span class="${state}${gap ? ' uxc-gap' : ''}"></span>`;
  });
  return `<div class="uxc-meter">
    <span class="uxc-stage">${stageName(stage.get(ids[index]))}</span>
    <span>${review ? '복습' : '문제'} <b>${pad(index + 1)} / ${pad(ids.length)}</b></span>
    <span class="uxc-strip" aria-hidden="true">${steps.join('')}</span>
    <span>맞힌 수 <b>${pad(score)}</b></span>
  </div>`;
}

function result({ids, review}, missed, mode) {
  const correct = ids.filter(id => !missed.includes(id));
  const points = Math.round(100 * correct.length / ids.length);
  const perfect = !missed.length;
  const topics = list => list.map(id => questions.get(id).topic).join(' · ');
  const rows = levels.map(([, group], i) => {
    const count = group.filter(id => ids.includes(id)).length;
    const hits = group.filter(id => correct.includes(id)).length;
    return count ? `<li><span>${stageName(i)}</span>
      <span class="uxc-track"><span style="width:${100 * hits / count}%"></span></span><b>${hits} / ${count}</b></li>` : '';
  });
  return `<div class="uxc-result">
    <h2 id="uxc-question" tabindex="-1" aria-describedby="uxc-score uxc-count">${perfect ? '모든 차이를 찾아냈어요!' : review ? '오답 복습을 마쳤어요' : '비교를 마쳤어요'}</h2>
    <p class="uxc-score" id="uxc-score"><strong>${points}점</strong> / 100점</p>
    <p id="uxc-count">${review ? '이번에 다시 푼' : mode === 'game' ? '게임 UI' : '전체'} ${ids.length}문제 중 ${correct.length}문제 정답</p>
    <ul class="uxc-stages" aria-label="단계별 정답 수">${rows.join('')}</ul>
    <div class="uxc-buttons">
      ${perfect ? '' : `<button type="button" class="uxc-primary" data-uxc="retry">틀린 ${missed.length}문제 다시 풀기</button>`}
      <button type="button" class="${perfect ? 'uxc-primary' : ''}" data-uxc="restart">${review ? decks[mode].length + '문제 ' : ''}처음부터 풀기</button>
    </div>
    <dl class="uxc-topics">
      ${perfect ? '' : `<dt class="uxc-missed">다시 볼 원리</dt><dd>${topics(missed)}</dd>`}
      ${correct.length ? `<dt class="uxc-correct">잘 짚은 원리</dt><dd>${topics(correct)}</dd>` : ''}
    </dl>
  </div>`;
}

function choice(question, side, right, pick, solo) {
  const answered = pick !== undefined, chosen = side === pick, good = side === right;
  const status = !answered ? '화면 선택' : good ? (chosen ? '내 선택 · 정답' : '정답') : (chosen ? '내 선택 · 오답' : '다른 화면');
  const result = answered ? `data-result="${good ? 'correct' : chosen ? 'missed' : 'other'}"` : '';
  const screen = `<span class="uxc-screen"><span class="uxc-art">${question.render(good)}</span></span>`;
  const label = `<span class="uxc-label"><kbd>${sides[side]}</kbd> ${status}</span>`;
  if (solo) return `<div class="uxc-choice" ${result}>${screen}${answered ? label : ''}</div>`;
  return `<button class="uxc-choice" type="button" data-side="${side}" aria-keyshortcuts="${sides[side]}"
      aria-label="${sides[side]} ${status}" ${answered ? 'disabled' : ''} ${result}>${screen}${label}</button>`;
}

function display(question, right, pick, solo, shown) {
  if (!solo) return `<div class="uxc-pair" role="group" aria-labelledby="uxc-question">
    ${sides.map((_, i) => choice(question, i, right, pick, false)).join('')}
  </div>`;
  return `<div class="uxc-solo" role="group" aria-labelledby="uxc-question">
    ${choice(question, shown, right, pick, true)}
    <div class="uxc-buttons">
      ${sides.map((side, i) => `<button type="button" data-uxc="show-${i}" aria-pressed="${i === shown}">${side} 보기</button>`).join('')}
      ${pick === undefined ? `<button type="button" class="uxc-primary" data-side="${shown}">${sides[shown]} 선택</button>` : ''}
    </div>
  </div>`;
}

function feedback(question, right, pick, last, marked) {
  const good = right === pick;
  return `<div class="uxc-answer">
    <div class="uxc-explanation" id="uxc-note">
      <h3 class="${good ? 'uxc-correct' : 'uxc-missed'}">${good ? '맞았어요' : '정답은 ' + sides[right] + '예요'} · ${question.topic}</h3>
      <p>${question.explanation}</p>
    </div>
    <div class="uxc-buttons">
      <button type="button" data-uxc="marks" aria-pressed="${marked}">차이 표시</button>
      <a href="#${question.lab}">${question.lab.startsWith('layout/') ? '직접 배치하기' : '관련 실험 보기'}</a>
      <button type="button" data-uxc="next" aria-describedby="uxc-note" class="uxc-primary">${last ? '결과 보기' : '다음 문제'} →</button>
    </div>
  </div>`;
}

export function mountCompare(root) {
  const session = restore();
  let round = session.rounds[session.mode];
  let shown = round.picks[round.index] ?? 0;
  let marked = true;
  const missed = () => round.ids.slice(0, round.picks.length).filter((_, i) => round.picks[i] !== round.key[i]);
  const scale = width => { if (width) root.style.setProperty('--uxc-scale', String(width / 420)); };
  const resize = new ResizeObserver(([entry]) => scale(entry.contentRect.width));

  function render(action) {
    try { sessionStorage.setItem(sessionKey, JSON.stringify(session)); } catch { /* Retain the live round. */ }
    const {ids, key, picks, index} = round;
    const incorrect = missed();
    const item = questions.get(ids[index]), pick = picks[index];
    const bar = toolbar(session.mode, session.solo, !item);
    resize.disconnect();
    root.classList.toggle('uxc-marked', marked && pick !== undefined);
    if (!item) root.innerHTML = bar + result(round, incorrect, session.mode);
    else {
      const tip = session.solo
        ? 'A와 B를 번갈아 본 뒤 원하는 화면을 선택하세요.<span class="uxc-keytip"> ← → 키로도 바꿀 수 있어요.</span>'
        : '화면을 누르거나 A 또는 B 키로 선택하세요.';
      root.innerHTML = bar + meter(round, picks.length - incorrect.length) + `
        <h2 id="uxc-question" tabindex="-1">${item.question}</h2>
        ${display(item, key[index], pick, session.solo, shown)}
        ${pick === undefined ? `<p class="uxc-tip">${tip}</p>` : feedback(item, key[index], pick, index === ids.length - 1, marked)}`;
      const screen = root.querySelector('.uxc-screen');
      scale(screen.getBoundingClientRect().width);
      resize.observe(screen);
    }
    if (!action) return;
    if (action === 'pick') {
      root.querySelector('[data-uxc="next"]').focus({preventScroll: true});
      root.querySelector('.uxc-answer').scrollIntoView({block: 'nearest'});
    } else if (action === 'view' || action.startsWith('show-')) {
      root.querySelector(`[data-uxc="${action}"]`).focus({preventScroll: true});
    } else {
      root.querySelector('#uxc-question').focus({preventScroll: true});
      // The result can be taller than the viewport. Keep its start below the fixed header.
      root.querySelector('.uxc-bar').scrollIntoView({block: 'nearest'});
    }
  }

  function select(side) {
    if (round.index === round.ids.length || round.index < round.picks.length) return;
    shown = side;
    round.picks.push(side);
    render('pick');
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || root.hidden) return;
    if (button.hasAttribute('data-side')) return select(Number(button.dataset.side));
    const action = button.dataset.uxc;
    if (action === 'marks') {
      marked = !marked;
      root.classList.toggle('uxc-marked', marked);
      button.setAttribute('aria-pressed', String(marked));
      return;
    }
    if (action === 'view') {
      session.solo = !session.solo;
      return render(action);
    }
    if (action === 'show-0' || action === 'show-1') {
      shown = Number(action.at(-1));
      return render(action);
    }
    if (action === 'all' || action === 'game') {
      if (session.mode === action) return;
      session.mode = action;
      round = session.rounds[action];
    } else if (action === 'next' && round.index < round.picks.length) round.index++;
    else if (action === 'retry' && missed().length) round = start(missed(), true);
    else if (action === 'restart') round = start(decks[session.mode]);
    else return;
    session.rounds[session.mode] = round;
    shown = round.picks[round.index] ?? 0;
    marked = true;
    render(action);
  });
  document.addEventListener('keydown', event => {
    if (root.hidden || event.repeat || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey
        || event.target.isContentEditable || event.target.closest?.('input,textarea,select,dialog,[role="dialog"]')
        || document.body.classList.contains('menu-open')) return;
    if (session.solo && round.index < round.ids.length && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
      shown = event.code === 'ArrowLeft' ? 0 : 1;
      return render('show-' + shown);
    }
    const side = ['KeyA', 'KeyB'].indexOf(event.code);
    if (side >= 0) select(side);
  });
  render();
}
