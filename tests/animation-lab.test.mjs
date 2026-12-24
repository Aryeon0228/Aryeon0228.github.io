import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chapters, lessons, findLesson } from '../animation-lessons.mjs';
import { duration, fps, trackLength, topSpeed, drive, withSkid,
  brakeStart, extraTime, extraDistance } from '../animation-drive.mjs';
import { pose } from '../animation-principles.mjs';
import { actingPose, mixedPose } from '../animation-acting.mjs';
import { tracks, mixTakes, mixFrame, curves, trackProgress } from '../animation-mix.mjs';
import { firstBeat, returnBeat, maxShift, defaultLengths, maxLength, comparisonFrame, cueList, sampleEase, blinkAt } from '../animation-beats.mjs';

const close = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);

test('all principles, speed effects and acting studies have a comparison and a valid cross-link', () => {
  assert.deepEqual(chapters.map(c => c.lessons.filter(l => !l.combined).length), [12, 8, 11, 8]);
  assert.deepEqual(lessons.filter(l => l.combined).map(l => l.group), ['side','road','acting']);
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
    if (item.combined) continue;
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

const defaults = Object.fromEntries(tracks.map(({key,shift})=>[key,shift]));
const fields = {gaze:'gaze',blink:'blink',head:'turn',shoulders:'torso'};

test('the five easing curves share endpoints and have distinct spacing', () => {
  const quarter = {linear:.25,in:1/64,out:37/64,smooth:5/32,strong:1/16};
  assert.deepEqual(Object.keys(curves).sort(),Object.keys(quarter).sort());
  for (const kind of Object.keys(curves)) {
    close(sampleEase(.25,kind),quarter[kind]);
    for (const n of [-2,0,1,3]) close(sampleEase(n,kind),Math.min(1,Math.max(0,n)));
    for (let i=0;i<120;i++) assert.ok(sampleEase(i/120,kind)<sampleEase((i+1)/120,kind));
  }
});

test('easing comparison preserves every offset, duration, endpoint and disabled action', () => {
  const lengths={gaze:13,blink:27,head:48,shoulders:18};
  const shifts={gaze:-24,blink:4,head:24,shoulders:0};
  for (const key of Object.keys(shifts)) {
    for (const kind of Object.keys(curves)) {
      const pair=mixTakes(shifts,lengths,{[key]:kind},true);
      assert.deepEqual(pair.reference,shifts);
      assert.deepEqual(pair.referenceLengths,lengths);
      assert.equal(pair.referenceEasings[key],'linear');
      for (let f=0;f<duration*fps;f++) {
        const pose=mixedPose(f,shifts,lengths,pair.easings);
        const base=mixedPose(f,shifts,lengths);
        const value=trackProgress(f,key,pair);
        close(pose[fields[key]],key==='gaze'?-.62+1.62*value:value);
        for (const [other,field] of Object.entries(fields)) {
          if (other!==key) close(pose[field],base[field]);
        }
        if (![firstBeat,returnBeat].some(start=>f>start+shifts[key] && f<start+shifts[key]+lengths[key])) {
          close(pose[fields[key]],base[fields[key]]);
        }
      }
      const at=mixFrame(pair,key);
      const a=mixedPose(at,pair.reference,pair.referenceLengths,pair.referenceEasings);
      const b=mixedPose(at,shifts,lengths,pair.easings);
      if (kind==='linear') close(a[fields[key]],b[fields[key]]);
      else assert.notEqual(a[fields[key]],b[fields[key]]);
    }
    const muted=mixTakes({...shifts,[key]:null},lengths,{[key]:'out'},true);
    assert.equal(muted.reference[key],null);
    assert.equal(trackProgress(68,key,muted),0);
  }
});

test('easing a blink preserves the fully closed frames at all lengths', () => {
  for (let length=2; length<=maxLength; length++) {
    for (let n=0;n<=length;n++) {
      const base=blinkAt(firstBeat+n,0,length);
      for (const kind of Object.keys(curves)) {
        const eased=blinkAt(firstBeat+n,0,length,kind);
        assert.equal(eased===1,base===1);
        assert.equal(eased===0,base===0);
        close(eased,blinkAt(returnBeat+n,0,length,kind));
      }
    }
  }
});

test('each combined action moves on its own clock through both turns and wraps cleanly', () => {
  assert.deepEqual(Object.keys(defaults),Object.keys(fields));
  const sync = mixTakes(defaults).reference;
  for (const [key,field] of Object.entries(fields)) {
    for (let n=-maxShift; n<=maxShift; n++) {
      const timings = {...defaults,[key]:n};
      for (let f=0; f<duration*fps; f++) {
        const result = mixedPose(f,timings);
        const normal = mixedPose(f,defaults);
        close(result[field],mixedPose(f-n,sync)[field]);
        for (const other of Object.values(fields)) if (other !== field) close(result[other],normal[other]);
      }
      assert.deepEqual(mixedPose(0,timings),mixedPose(duration*fps-1,timings));
    }
  }
});

test('muting any combination removes those movements from both takes and the sorted cues', () => {
  for (let mask=0; mask<16; mask++) {
    const input = {...defaults};
    tracks.forEach(({key},i)=>{if (mask & 1<<i) input[key] = null});
    const {reference,channels,cues} = mixTakes(input);
    assert.deepEqual(cues,tracks.filter(t=>input[t.key]!=null).map(t=>({
      part:t.part, frame:firstBeat+t.shift, end:firstBeat+t.shift+defaultLengths[t.key]
    })));
    for (const [key,field] of Object.entries(fields)) {
      if (input[key] !== null) {
        assert.equal(reference[key],0);
        continue;
      }
      for (const take of [reference,channels]) {
        for (let f=0; f<duration*fps; f++) close(mixedPose(f,take)[field],mixedPose(0,defaults)[field]);
      }
    }
  }
  const reversed = mixTakes({gaze:24,blink:null,head:-24,shoulders:0});
  assert.deepEqual(reversed.cues.map(c=>c.frame),[36,60,84]);
});

test('action lengths control their own endpoints and preserve the rest of the pose', () => {
  assert.deepEqual(defaultLengths,{gaze:6,blink:16,head:24,shoulders:24});
  assert.ok(firstBeat+maxShift+maxLength < returnBeat-maxShift);
  assert.ok(returnBeat+maxShift+maxLength < duration*fps);
  for (const {key,part} of tracks) {
    const field = fields[key];
    for (const shift of [-maxShift,0,maxShift]) {
      const channels = {...defaults,[key]:shift};
      for (let n=key==='blink'?2:1; n<=maxLength; n++) {
        const lengths = {...defaultLengths,[key]:n};
        const pair = mixTakes(channels,lengths);
        const cue = pair.cues.find(c=>c.part===part);
        assert.equal(cue.frame,firstBeat+shift);
        assert.equal(cue.end,cue.frame+n);
        const sample = f => mixedPose(f,channels,lengths);
        for (const start of [firstBeat+shift,returnBeat+shift]) {
          const from = sample(start)[field], to = sample(start+n)[field];
          close(sample(start-1)[field],from);
          close(sample(start+n+1)[field],to);
          assert.notEqual(sample(start+1)[field],from);
          assert.notEqual(sample(start+n-1)[field],to);
          if (key === 'blink') {
            close(from,0);
            close(to,0);
            close(sample(start+Math.floor(n/2)).blink,1);
          } else assert.notEqual(from,to);
        }
        for (let f=0; f<duration*fps; f++) {
          const a = sample(f), b = mixedPose(f,channels);
          for (const other of Object.values(fields)) if (other!==field) close(a[other],b[other]);
        }
        assert.deepEqual(sample(0),sample(duration*fps-1));
      }
    }
  }
});

test('a duration-only edit is visible at the suggested frame even with synchronized starts', () => {
  const sync = mixTakes(defaults).reference;
  for (const [key,field] of Object.entries(fields)) {
    for (let n=key==='blink'?2:1; n<=maxLength; n++) {
      const pair = mixTakes(sync,{...defaultLengths,[key]:n});
      const f = mixFrame(pair,key);
      const a = mixedPose(f,pair.reference);
      const b = mixedPose(f,pair.channels,pair.lengths);
      if (n===defaultLengths[key]) assert.deepEqual(a,b);
      else assert.notEqual(a[field],b[field]);
    }
  }
});

test('the freeze frame reveals the edited action for every single nonzero offset', () => {
  const sync = mixTakes(defaults).reference;
  for (const [key,field] of Object.entries(fields)) {
    for (let n=-maxShift; n<=maxShift; n++) {
      const pair = mixTakes({...sync,[key]:n});
      const f = mixFrame(pair,key);
      const a = mixedPose(f,pair.reference), b = mixedPose(f,pair.channels);
      if (!n) assert.deepEqual(a,b);
      else {
        assert.notEqual(a[field],b[field]);
        if (key === 'gaze') assert.ok(a.blink < 1 && b.blink < 1);
      }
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
