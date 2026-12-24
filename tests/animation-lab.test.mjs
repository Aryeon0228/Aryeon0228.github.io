import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chapters, lessons, findLesson } from '../animation-lessons.mjs';
import { duration, fps, trackLength, topSpeed, drive, withSkid,
  brakeStart, extraTime, extraDistance } from '../animation-drive.mjs';
import { pose } from '../animation-principles.mjs';
import { actingPose } from '../animation-acting.mjs';
import { firstBeat, maxShift, comparisonFrame, cueList } from '../animation-beats.mjs';

const close = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);

test('all principles, speed effects and acting studies have a comparison and a valid cross-link', () => {
  assert.deepEqual(chapters.map(c => c.lessons.filter(l => !l.combined).length), [12, 8, 11, 8]);
  assert.deepEqual(lessons.filter(l => l.combined).map(l => l.group), ['side','road']);
  assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);
  for (const lesson of lessons) {
    assert.ok(lesson.title && lesson.question && lesson.description && lesson.term, lesson.id);
    assert.ok(findLesson(lesson.related) && lesson.id !== lesson.related, lesson.id);
    assert.ok(lesson.freeze > 0 && lesson.freeze < duration, lesson.id);
  }
});

test('acting cues use signed frame offsets and stay within the shared timeline', () => {
  const acting = chapters.find(c => c.id === 'acting').lessons;
  for (const item of acting) {
    assert.ok(item.sources.length && item.sources.every(([,url]) => new URL(url).protocol === 'https:'));
    assert.ok(Math.abs(item.shift) <= maxShift && item.shift !== 0);
    close(item.freeze * fps, comparisonFrame(item,item.shift));
    for (let n = -maxShift; n <= maxShift; n++) {
      const cues = cueList(item.id,item.anchor,item.part,n);
      const at = part => cues.find(c => c.part === part).frame;
      assert.equal(at(item.anchor),firstBeat);
      assert.equal(at(item.part),firstBeat + n);
      assert.ok(cues.every((c,i) => !i || c.frame >= cues[i-1].frame));
      if (item.id === 'turn') assert.equal(at('고개'), firstBeat + Math.round(n / 2));
      if (item.id === 'grip') {
        assert.equal(at('중지'), firstBeat + Math.round(n / 3));
        assert.equal(at('약지'), firstBeat + Math.round(2*n / 3));
      }
      const f = comparisonFrame(item,n);
      assert.ok(Number.isInteger(f) && f >= 0 && f < duration*fps);
    }
  }
});

test('the comparison frame exposes each facial or upper-body offset and the loop closes', () => {
  for (const id of ['gaze','blink','brows','turn','breath','reaction']) {
    for (let n = -maxShift; n <= maxShift; n++) {
      const f = comparisonFrame(findLesson(id), n);
      const result = actingPose(id,f,n);
      if (n) assert.notDeepEqual(result,actingPose(id,f,0),id + ' ' + n);
      assert.deepEqual(actingPose(id,0,n),actingPose(id,duration*fps-1,n));
    }
  }
});

test('leading the gaze changes only eye timing, and mood changes preserve head timing', () => {
  const t = firstBeat - 1;
  const early = actingPose('gaze',t,-8), base = actingPose('gaze',t,0);
  assert.ok(early.gaze > base.gaze);
  assert.equal(early.turn,base.turn);
  const curious = actingPose('reaction',t,-12,'curious');
  const wary = actingPose('reaction',t,-12,'wary');
  assert.equal(curious.turn,wary.turn);
  assert.equal(curious.gaze,wary.gaze);
  assert.notDeepEqual(curious.brows,wary.brows);
});

test('distance follows the common speed curve at every sample rate', () => {
  assert.deepEqual(drive(0), {distance:0, speed:0});
  assert.deepEqual(drive(duration), {distance:trackLength, speed:0});
  for (const rate of [24, 30, fps, 120]) {
    for (let i = 0; i <= rate * duration; i++) {
      const time = i / rate;
      const {speed, distance} = drive(time);
      assert.ok(speed >= 0 && speed <= 1);
      assert.ok(distance >= 0 && distance <= trackLength);
      assert.deepEqual(withSkid(time,0), drive(time));
      const dt = .00001;
      close((drive(time + dt).distance - drive(time - dt).distance) / (2 * dt), speed * topSpeed, .00001);
    }
  }
});

test('only skidding increases the stopping distance, with no pre-brake offset', () => {
  for (const level of [.1, .5, .82, 1]) {
    for (let i = 0; i <= brakeStart * fps; i++) assert.deepEqual(withSkid(i/fps, level), drive(i/fps));
    const end = 3.45 + extraTime(level);
    assert.ok(withSkid(3.45,level).speed > 0);
    close(withSkid(end,level).speed,0);
    close(withSkid(end,level).distance - trackLength, extraDistance(level));
    close(withSkid(duration,level).distance, withSkid(end,level).distance);
    assert.ok(withSkid(findLesson('skid').freeze,level).distance > drive(findLesson('skid').freeze).distance);
  }
});

test('the two jumps loop in place and all guide positions stay finite', () => {
  for (const lesson of chapters[0].lessons) {
    for (const level of [0,.5,1]) {
      const sample = time => pose(time, lesson.id, level);
      const start = sample(0), end = sample(duration);
      for (const key of ['x','y','turn','tilt','height','spring']) close(start[key],end[key]);
      for (let frame=0; frame<duration*fps; frame++) {
        const p = sample(frame/fps);
        assert.ok(Object.values(p).every(Number.isFinite));
        assert.ok(p.x > 0 && p.x < 720 && p.y > 0 && p.y < 344 && p.sy > 0);
      }
    }
  }
});

test('squash keeps contact, timing changes duration and spacing preserves endpoints', () => {
  const land = pose(1.46,'squash',1);
  assert.ok(land.sy < 1);
  close(land.y + land.sy * 43,344);
  assert.ok(pose(1.05,'timing',0).height > 0);
  close(pose(1.05,'timing',1).height,0);
  for(const time of [.4,1.4]) close(pose(time,'ease',0).x,pose(time,'ease',1).x);
  assert.ok(pose(.6,'ease',0).x > pose(.6,'ease',1).x);
  assert.ok(pose(.7,'arc',0).height < pose(.7,'arc',1).height);
});
