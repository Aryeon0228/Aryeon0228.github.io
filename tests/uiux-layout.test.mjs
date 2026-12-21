import test from 'node:test';
import assert from 'node:assert/strict';
import {missions, evaluateLayout} from '../uiux-layout.mjs';

// Approximate the unwrapped editor labels in CSS pixels, without a browser or fonts.
function boxesFor(mission, values = mission.example) {
  return values.map(([x, y, size, color], i) => {
    const width = [...mission.text[i]].reduce((em, ch) =>
      em + (/[가-힣→–]/.test(ch) ? 1 : /[a-z0-9]/i.test(ch) ? 0.6 : 0.3), 0);
    return {x, y, size, color, w: i === 4 ? 312 : Math.ceil(width * size), h: i === 4 ? 48 : Math.ceil(1.3 * size)};
  });
}

for (const mission of missions.filter(m=>!m.pieces)) {
  test(`${mission.name} starts with room to improve and has a full-credit example`, () => {
    const start = evaluateLayout(mission, boxesFor(mission, mission.start));
    assert.ok(start.score < 100);
    const example = evaluateLayout(mission, boxesFor(mission));
    assert.deepEqual(example.criteria.filter(c => !c.pass), []);
    assert.equal(example.score, 100);
  });
}

const ticket = missions.find(m=>m.id==='ticket');
// A centered ticket with the two groups in reverse order from the supplied example.
function centeredTicket(keySize = 34) {
  const boxes = boxesFor(ticket, [
    [0, 132, 20, 0], [0, 174, 15, 1], [0, 16, 15, 1],
    [0, 44, keySize, 3], [0, 244, 16, 5],
  ]);
  for (const b of boxes) b.x = Math.round((360 - b.w) / 2);
  return boxes;
}

test('a different layout earns full credit at the 24px and 4px emphasis thresholds', () => {
  assert.equal(evaluateLayout(ticket, centeredTicket(24)).score, 100);
  assert.equal(evaluateLayout(ticket, centeredTicket()).score, 100);
});

function checkFeedback(boxes, name, message) {
  const {score, criteria} = evaluateLayout(ticket, boxes);
  const failed = criteria.filter(c => !c.pass);
  assert.deepEqual(failed.map(c => c.name), [name]);
  assert.match(failed[0].tip, message);
  assert.equal(score, 80);
}

test('only contrast fails when the light button color is applied to the key text', () => {
  const boxes = centeredTicket();
  boxes[3].color = boxes[4].color;
  checkFeedback(boxes, '대비', /18:42.*4\.5/);
});

test('hierarchy identifies the undersized value and suggests the required size', () => {
  checkFeedback(centeredTicket(23), '강조', /18:42.*24px/);
});

test('misaligned description identifies the affected pair', () => {
  const boxes = centeredTicket();
  boxes[1].x += 28;
  checkFeedback(boxes, '정렬', /제목과 설명/);
});

test('a 16px inner gap passes but 17px breaks the group', () => {
  const boxes = centeredTicket();
  boxes[1].y += 1;
  checkFeedback(boxes, '간격', /16px/);
});

test('adjacent groups need a gap of at least 24px', () => {
  const boxes = centeredTicket();
  const key = boxes[3];
  key.y = boxes[0].y - key.h - 24;
  boxes[2].y = key.y - boxes[2].h - 8;
  assert.equal(evaluateLayout(ticket, boxes).score, 100);
  boxes[2].y++;
  key.y++;
  checkFeedback(boxes, '간격', /24px/);
});

test('feedback distinguishes collisions, button clearance, and the outer margin', () => {
  const boxes = centeredTicket();
  const descBottom = boxes[1].y + boxes[1].h;
  boxes[4].y = descBottom - 1;
  checkFeedback(boxes, '여백', /겹/);
  boxes[4].y = descBottom + 11;
  checkFeedback(boxes, '여백', /버튼.*12px/);
  boxes[4].y = descBottom + 12;
  assert.equal(evaluateLayout(ticket, boxes).score, 100);
  boxes[4].x = 11;
  checkFeedback(boxes, '여백', /가장자리.*12px/);
});
