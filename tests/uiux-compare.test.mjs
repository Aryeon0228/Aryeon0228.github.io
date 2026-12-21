import test from 'node:test';
import assert from 'node:assert/strict';
import {mountCompare} from '../uiux-compare.mjs';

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
  function answer(correct) {
    const side = saved.key[saved.index];
    handlers.keydown({target: root, code: ['KeyA', 'KeyB'][correct ? side : 1 - side]});
  }
  function click(uxc) {
    handlers.click({target: {closest: () => ({hasAttribute: () => false, dataset: {uxc}})}});
  }
  function finish(hits) {
    while (saved.index < saved.ids.length) {
      answer(saved.index < hits);
      assert.match(root.innerHTML, /uxc-answer/);
      click('next');
    }
  }
  reload();
  return {root, answer, click, reload, finish, state: () => saved};
}

test('comparison balances sides, ignores hidden shortcuts and restores a locked answer', t => {
  const {root, answer, reload, state} = quiz(t);
  assert.equal(state().ids[0], 'weather');
  assert.equal(state().ids.length, 12);
  assert.equal(state().key.filter(Boolean).length, 6);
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
  const missed = state().ids.slice(7);
  finish(7);
  assert.match(root.innerHTML, /58점.*100점/);
  assert.match(root.innerHTML, /전체 12문제 중 7문제 정답/);
  assert.match(root.innerHTML, /잘 짚은 원리.*색 대비/);
  assert.match(root.innerHTML, /다시 볼 원리.*선 두께/);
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
  assert.equal(state().ids.length, 12);
  assert.deepEqual(state().picks, []);
  assert.equal(state().review, false);
});

test('missing every question still produces a clearly labelled review', t => {
  const {root, click, finish, reload} = quiz(t);
  finish(0);
  assert.doesNotMatch(root.innerHTML, /잘 짚은 원리/);
  click('retry');
  reload();
  assert.match(root.innerHTML, /복습.*01 \/ 12/);
  finish(1);
  assert.match(root.innerHTML, /이번에 다시 푼 12문제 중 1문제 정답/);
});
