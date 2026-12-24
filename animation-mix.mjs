import { fps } from './animation-drive.mjs?v=3f08ff2f065d';
import { firstBeat, maxShift, defaultLengths, maxLength, sampleEase, beat, blinkAt } from './animation-beats.mjs?v=9187338ea2bf';
import { mixedPose } from './animation-acting.mjs?v=97705bd98baf';

export const tracks = [
  {key:'gaze', part:'눈동자', shift:-12},
  {key:'blink', part:'눈 깜빡임', shift:-4},
  {key:'head', part:'고개', shift:0},
  {key:'shoulders', part:'어깨', shift:10}
];

export const curves = {
  linear:'등속', in:'가속', out:'감속', smooth:'가감속', strong:'강한 가감속'
};
const linear = Object.fromEntries(tracks.map(({key}) => [key,'linear']));

function drawCurve(path,kind) {
  if (path.dataset.kind === kind) return;
  path.dataset.kind = kind;
  const points = Array.from({length:31},(_,i) => (1+i) + ' ' + (23-22*sampleEase(i/30,kind)));
  path.setAttribute('d','M' + points.join(' L'));
}

// A disabled action stays out of both takes. Its settings live in the
// sliders so re-enabling the action restores its timing, even after syncing.
export function mixTakes(channels, lengths = defaultLengths, easings = {}, matched = false) {
  const reference = {}, cues = [];
  for (const {key,part} of tracks) {
    const n = channels[key];
    reference[key] = n == null ? null : matched ? n : 0;
    if (n != null) {
      const frame = firstBeat+n;
      cues.push({part,frame,end:frame+lengths[key]});
    }
  }
  cues.sort((a,b) => a.frame-b.frame);
  return {reference, channels, lengths, easings, cues, matched,
    referenceLengths:matched ? lengths : defaultLengths,
    referenceEasings:matched ? linear : {}};
}

export function trackProgress(frame,key,{channels,lengths,easings}) {
  if (channels[key] == null) return 0;
  const fn = key === 'blink' ? blinkAt : beat;
  return fn(frame,channels[key],lengths[key],easings[key]);
}

function comparePoses(pair, focus) {
  const {reference,referenceLengths,referenceEasings,channels,lengths,easings} = pair;
  // Search the first turn only, and only when an edit is made. The largest
  // difference in pupil position can be invisible behind a closed eyelid.
  let best = 0, at = firstBeat, occlusion = 1;
  for (let f = firstBeat-maxShift; f <= firstBeat+maxShift+maxLength; f++) {
    const a = mixedPose(f,reference,referenceLengths,referenceEasings);
    const b = mixedPose(f,channels,lengths,easings);
    const delta = {
      gaze:Math.abs(a.gaze-b.gaze) * (1-Math.max(a.blink,b.blink)),
      blink:Math.abs(a.blink-b.blink),
      head:Math.abs(a.turn-b.turn),
      shoulders:Math.abs(a.torso-b.torso)
    };
    const total = delta.gaze + delta.blink + delta.head + delta.shoulders;
    const score = focus ? delta[focus] : total;
    const closed = Math.max(a.blink,b.blink);
    const clearer = pair.matched && focus !== 'blink' && score > 0 &&
      Math.abs(score - best) < 1e-9 && closed < occlusion;
    if (score > best + 1e-9 || clearer) {
      best = score;
      at = f;
      occlusion = closed;
    }
  }
  if (best < 1e-9 && pair.matched && focus && channels[focus] != null) {
    at = firstBeat + channels[focus] + Math.round(lengths[focus]/2);
  }
  return {frame:at,visible:best >= 1e-9};
}

export function mixFrame(pair,focus) {
  const result = comparePoses(pair,focus);
  if (!result.visible && focus && !pair.matched) return comparePoses(pair).frame;
  return result.frame;
}

const $ = id => document.getElementById(id);
const rows = [];
let take, keyFrame, matched, initialMode, selected;

export const currentMix = () => take;
export const mixKeyFrame = () => keyFrame;

export function observeTrack(key) {
  if (!take.matched || take.track?.key === key || take.channels[key] == null) return false;
  readTracks(key);
  return true;
}

function refreshControl({slider,minus,plus,output}, enabled, signed) {
  const n = slider.valueAsNumber;
  slider.disabled = !enabled;
  minus.disabled = !enabled || n <= Number(slider.min);
  plus.disabled = !enabled || n >= Number(slider.max);
  output.textContent = (n < 0 ? '−' : signed && n > 0 ? '+' : '') + Math.abs(n) + ' f';
  slider.setAttribute('aria-valuetext',signed ? (firstBeat+n) + '프레임에 시작' : n + '프레임 동안');
  return n;
}

function readTracks(focus) {
  const channels = {}, lengths = {}, easings = {};
  if (focus) selected = focus;
  for (const {key,check,start,length,seconds,select,path} of rows) {
    const active = check.checked;
    const shift = refreshControl(start,active,true);
    lengths[key] = refreshControl(length,active,false);
    seconds.textContent = active ? (lengths[key] / fps).toFixed(2) + '초' : '꺼짐';
    select.disabled = !active;
    easings[key] = select.value;
    drawCurve(path,select.value);
    channels[key] = active ? shift : null;
  }
  take = mixTakes(channels,lengths,easings,matched);
  take.track = tracks.find(t=>t.key===selected && channels[t.key]!=null) ??
    tracks.find(t=>channels[t.key]!=null);
  if (matched && take.track) {
    const result = comparePoses(take,take.track.key);
    keyFrame = result.frame;
    take.visible = result.visible;
  } else keyFrame = mixFrame(take,focus);
  for (const {row,key} of rows) row.classList.toggle('observed',matched && take.track?.key === key);
  for (const button of $('comparison-mode').children) {
    button.setAttribute('aria-pressed',matched === (button.dataset.compare === 'easing'));
  }
  $('mix-toggle').textContent = take.cues.length === tracks.length ? '모두 해제' : '전체 선택';
  $('mix-sync').disabled = take.cues.every(cue => cue.frame === firstBeat);
  $('mix-lengths').disabled = tracks.every(({key}) => channels[key] == null || lengths[key] === defaultLengths[key]);
  $('mix-easings').disabled = tracks.every(({key}) => channels[key] == null || easings[key] === 'smooth');
}

export function resetMix() {
  selected = 'head';
  matched = initialMode;
  for (const {key,check,start,length,shift,select} of rows) {
    check.checked = true;
    start.slider.value = shift;
    length.slider.value = defaultLengths[key];
    select.value = 'smooth';
  }
  readTracks();
}

function makeControl(row,{key,part},isStart,commit) {
  const control = $('track-control').content.firstElementChild.cloneNode(true);
  const slider = control.querySelector('input');
  const output = control.querySelector('output');
  const label = control.querySelector('label');
  const [minus,plus] = control.querySelectorAll('button');
  slider.id = (isStart ? 'mix-' : 'length-') + key;
  slider.min = isStart ? -maxShift : key === 'blink' ? 2 : 1;
  slider.max = isStart ? maxShift : maxLength;
  slider.setAttribute('aria-label',part + (isStart ? ' 시작 시점' : ' 동작 길이'));
  label.textContent = isStart ? '시작' : '길이';
  label.htmlFor = slider.id;
  output.setAttribute('for',slider.id);
  if (!isStart) control.classList.add('track-length');
  for (const button of [minus,plus]) {
    const step = Number(button.dataset.step);
    const action = isStart ? (step < 0 ? '앞당기기' : '늦추기') : (step < 0 ? '줄이기' : '늘리기');
    button.title = part + (isStart ? ' 시작을' : ' 길이를') + ' 한 프레임 ' + action;
    button.setAttribute('aria-label',button.title);
    button.addEventListener('click',()=>{
      slider.value = slider.valueAsNumber + step;
      commit(key);
    });
  }
  slider.addEventListener('input',()=>commit(key));
  row.append(control);
  return {slider,output,minus,plus};
}

export function connectMix(onChange) {
  initialMode = new URLSearchParams(location.search).get('compare') === 'easing';
  function commit(focus) {
    readTracks(focus);
    onChange();
  }
  for (const track of tracks) {
    const row = $('track-template').content.firstElementChild.cloneNode(true);
    const check = row.querySelector('[type=checkbox]');
    const seconds = row.querySelector('.track-seconds');
    const select = row.querySelector('select');
    const path = row.querySelector('.ease-curve');
    select.id = 'ease-' + track.key;
    select.setAttribute('aria-label',track.part + ' 이징');
    select.title = track.part + ' 이징';
    for (const [value,text] of Object.entries(curves)) select.add(new Option(text,value));
    select.addEventListener('change',()=>commit(track.key));
    row.querySelector('label span').textContent = track.part;
    check.value = track.key;
    const start = makeControl(row,track,true,commit);
    const length = makeControl(row,track,false,commit);
    check.addEventListener('change',()=>commit(track.key));
    rows.push({...track,check,start,length,seconds,select,path,row});
    $('tracks').append(row);
  }
  $('mix-toggle').addEventListener('click',()=>{
    const enable = take.cues.length !== tracks.length;
    for (const {check} of rows) check.checked = enable;
    commit();
  });
  $('mix-sync').addEventListener('click',()=>{
    for (const {check,start} of rows) if (check.checked) start.slider.value = 0;
    commit();
  });
  $('mix-lengths').addEventListener('click',()=>{
    for (const {key,check,length} of rows) if (check.checked) length.slider.value = defaultLengths[key];
    commit();
  });
  $('mix-easings').addEventListener('click',()=>{
    for (const {check,select} of rows) if (check.checked) select.value = 'smooth';
    commit();
  });
  for (const button of $('comparison-mode').children) {
    button.addEventListener('click',()=>{
      matched = button.dataset.compare === 'easing';
      commit();
    });
  }
  resetMix();
}
