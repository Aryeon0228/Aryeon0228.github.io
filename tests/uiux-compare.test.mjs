import test from 'node:test';
import assert from 'node:assert/strict';
import {mountCompare} from '../uiux-compare.mjs';
import {combat} from '../uiux-compare-combat.mjs';
import {party} from '../uiux-compare-party.mjs';
import {loot} from '../uiux-compare-loot.mjs';
import {finale} from '../uiux-compare-finale.mjs';
import {missions} from '../uiux-layout.mjs';
import {perceptionModules} from '../uiux-perception.mjs';
import {behaviorModules} from '../uiux-behavior.mjs';
import {reviewModules} from '../uiux-review.mjs';

const games = [...combat, ...party, ...loot, ...finale];

function quiz(t) {
  const handlers = {};
  let saved;
  const root = {
    classList: {toggle() {}, contains: () => false}, style: {setProperty() {}},
    querySelector: () => root, getBoundingClientRect: () => ({width: 360}),
    scrollIntoView() {}, focus() {},
    addEventListener(type, fn) { handlers[type] = fn; }
  };
  const globals = {
    document: {...root, body: root},
    sessionStorage: {getItem: () => JSON.stringify(saved), setItem: (_, value) => { saved = JSON.parse(value); }},
    ResizeObserver: class {disconnect() {} observe() {}}
  };
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {configurable: true, value});
    t.after(() => original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name]);
  }
  const reload = () => mountCompare(root);
  const state = () => saved.rounds[saved.mode];
  function answer(correct) {
    const side = state().key[state().index];
    handlers.keydown({target: root, code: ['KeyA', 'KeyB'][correct ? side : 1 - side]});
  }
  function click(uxc) {
    handlers.click({target: {closest: () => ({hasAttribute: () => false, dataset: {uxc}})}});
  }
  function finish(hits) {
    while (state().index < state().ids.length) {
      answer(state().index < hits);
      assert.match(root.innerHTML, /uxc-answer/);
      click('next');
    }
  }
  reload();
  const press = code => handlers.keydown({target: root, code, preventDefault() {}});
  return {root, answer, click, reload, finish, state, press};
}

test('comparison balances sides, ignores hidden shortcuts and restores a locked answer', t => {
  const {root, answer, reload, state} = quiz(t);
  assert.equal(state().ids[0], 'danger');
  assert.equal(state().ids.length, 30);
  assert.equal(state().key.filter(Boolean).length, 15);
  root.hidden = true;
  answer(true);
  assert.deepEqual(state().picks, []);
  root.hidden = false;
  answer(true);
  reload();
  answer(false);
  assert.deepEqual(state().picks, [state().key[0]]);
  assert.match(root.innerHTML, /내 선택 · 정답/);
});

test('results round points, group principles and score only the current review', t => {
  const {root, click, finish, reload, state} = quiz(t);
  const missed = state().ids.slice(25);
  finish(25);
  assert.match(root.innerHTML, /83점.*100점/);
  assert.match(root.innerHTML, /전체 30문제 중 25문제 정답/);
  assert.match(root.innerHTML, /잘 짚은 원리.*색 대비/);
  assert.match(root.innerHTML, /다시 볼 원리.*보스 체력 눈금/);
  click('retry');
  assert.deepEqual(state().ids, missed);
  finish(3);
  reload();
  assert.match(root.innerHTML, /60점.*100점/);
  assert.match(root.innerHTML, /이번에 다시 푼 5문제 중 3문제 정답/);
  click('retry');
  finish(2);
  assert.match(root.innerHTML, /100점.*100점/);
  assert.doesNotMatch(root.innerHTML, /다시 볼 원리|data-uxc="retry"/);
  click('restart');
  assert.equal(state().ids.length, 30);
  assert.deepEqual(state().picks, []);
  assert.equal(state().review, false);
});

test('missing every question still produces a clearly labelled review', t => {
  const {root, click, finish, reload} = quiz(t);
  finish(0);
  assert.doesNotMatch(root.innerHTML, /잘 짚은 원리/);
  click('retry');
  reload();
  assert.match(root.innerHTML, /복습.*01 \/ 30/);
  finish(1);
  assert.match(root.innerHTML, /이번에 다시 푼 30문제 중 1문제 정답/);
});

test('each new game has two reproducible variants, a marked difference and a real practice link', () => {
  const routes = new Set([
    ...missions.map(m => `layout/${m.id}`),
    ...[...perceptionModules, ...behaviorModules, ...reviewModules].map(m => m.id)
  ]);
  assert.equal(new Set(games.map(g => g.id)).size, 18);
  for (const game of games) {
    assert.ok(routes.has(game.lab), game.lab);
    assert.notEqual(game.render(true), game.render(false), game.id);
    for (const good of [true, false]) {
      const screen = game.render(good);
      assert.equal(screen, game.render(good), game.id);
      assert.match(screen, /data-diff/, game.id);
      assert.doesNotMatch(screen, /undefined|NaN|<button| id="/, game.id);
    }
  }
});

test('six questions per level progress from contrast to 4px precision', t => {
  const {root, state, click, answer} = quiz(t);
  assert.equal(new Set(state().ids).size, 30);
  assert.equal(state().ids.at(-1), 'eclipse');
  for (let i = 0; i < 30; i++) {
    assert.match(root.innerHTML, new RegExp(`${1 + Math.floor(i / 6)}단계`));
    assert.equal(root.innerHTML.match(/uxc-gap/g).length, 4);
    answer(i % 6 !== 0);
    assert.match(root.innerHTML, /data-diff/);
    click('next');
  }
  assert.equal(root.innerHTML.match(/5 \/ 6/g).length, 5);
  click('retry');
  assert.deepEqual(state().ids, ['danger', 'drift', 'price', 'menu', 'guild']);
  answer(true);
  click('next');
  assert.match(root.innerHTML, /2단계/);
});

test('game filter has separate progress and reviews only game questions', t => {
  const {root, click, state, answer, finish, reload} = quiz(t);
  answer(true);
  click('next');
  const previous = state();
  click('game');
  assert.equal(state().ids.length, 19);
  assert.ok([9,10].includes(state().key.filter(Boolean).length));
  assert.deepEqual([...state().ids].sort(), ['inventory', ...games.map(g => g.id)].sort());
  finish(18);
  assert.match(root.innerHTML, /게임 UI 19문제 중 18문제 정답/);
  click('retry');
  reload();
  assert.deepEqual(state().ids, ['eclipse']);
  assert.match(root.innerHTML, /5단계/);
  click('all');
  assert.deepEqual(state(), previous);
  click('game');
  finish(1);
  click('restart');
  assert.equal(state().ids.length, 19);
  assert.equal(state().index, 0);
});

test('previewing sides does not choose an answer and an answer stays locked across views', t => {
  const {root, click, state, answer, reload, press} = quiz(t);
  click('view');
  click('show-1');
  assert.match(root.innerHTML, />B 선택</);
  assert.deepEqual(state().picks, []);
  press('ArrowLeft');
  assert.match(root.innerHTML, />A 선택</);
  press('ArrowRight');
  assert.match(root.innerHTML, />B 선택</);
  assert.deepEqual(state().picks, []);
  answer(true);
  click('show-1');
  reload();
  assert.match(root.innerHTML, /나란히 보기/);
  click('view');
  assert.match(root.innerHTML, /번갈아 보기/);
  assert.match(root.innerHTML, /내 선택 · 정답/);
  answer(false);
  assert.equal(state().picks.length, 1);
});
