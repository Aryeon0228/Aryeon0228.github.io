import { fps } from './animation-drive.mjs?v=3f08ff2f065d';
import { firstBeat, maxShift, defaultLengths, maxLength } from './animation-beats.mjs?v=44e0cd4018c4';
import { mixedPose } from './animation-acting.mjs?v=1113726a6c6a';

export const tracks = [
  {key:'gaze', part:'눈동자', shift:-12},
  {key:'blink', part:'눈 깜빡임', shift:-4},
  {key:'head', part:'고개', shift:0},
  {key:'shoulders', part:'어깨', shift:10}
];

// A disabled action stays out of both takes. Its settings live in the
// sliders so re-enabling the action restores its timing, even after syncing.
export function mixTakes(channels, lengths = defaultLengths) {
  const reference = {}, cues = [];
  for (const {key,part} of tracks) {
    const n = channels[key];
    reference[key] = n == null ? null : 0;
    if (n != null) {
      const frame = firstBeat+n;
      cues.push({part,frame,end:frame+lengths[key]});
    }
  }
  cues.sort((a,b) => a.frame-b.frame);
  return {reference, channels, lengths, cues};
}

export function mixFrame({reference,channels,lengths}, focus) {
  // Search the first turn only, and only when an edit is made. The largest
  // difference in pupil position can be invisible behind a closed eyelid.
  let best = 0, at = firstBeat;
  for (let f = firstBeat-maxShift; f <= firstBeat+maxShift+maxLength; f++) {
    const a = mixedPose(f,reference), b = mixedPose(f,channels,lengths);
    const delta = {
      gaze:Math.abs(a.gaze-b.gaze) * (1-Math.max(a.blink,b.blink)),
      blink:Math.abs(a.blink-b.blink),
      head:Math.abs(a.turn-b.turn),
      shoulders:Math.abs(a.torso-b.torso)
    };
    const total = delta.gaze + delta.blink + delta.head + delta.shoulders;
    const score = focus ? delta[focus] : total;
    if (score > best) {
      best = score;
      at = f;
    }
  }
  return !best && focus ? mixFrame({reference,channels,lengths}) : at;
}

const $ = id => document.getElementById(id);
const rows = [];
let take, keyFrame;

export const currentMix = () => take;
export const mixKeyFrame = () => keyFrame;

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
  const channels = {}, lengths = {};
  for (const {key,check,start,length,seconds} of rows) {
    const active = check.checked;
    const shift = refreshControl(start,active,true);
    lengths[key] = refreshControl(length,active,false);
    seconds.textContent = active ? (lengths[key] / fps).toFixed(2) + '초' : '꺼짐';
    channels[key] = active ? shift : null;
  }
  take = mixTakes(channels,lengths);
  keyFrame = mixFrame(take,focus);
  $('mix-toggle').textContent = take.cues.length === tracks.length ? '모두 해제' : '전체 선택';
  $('mix-sync').disabled = take.cues.every(cue => cue.frame === firstBeat);
  $('mix-lengths').disabled = tracks.every(({key}) => channels[key] == null || lengths[key] === defaultLengths[key]);
}

export function resetMix() {
  for (const {key,check,start,length,shift} of rows) {
    check.checked = true;
    start.slider.value = shift;
    length.slider.value = defaultLengths[key];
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
  $('beat-label').textContent = '기준 ' + firstBeat + 'f';
  function commit(focus) {
    readTracks(focus);
    onChange();
  }
  for (const track of tracks) {
    const row = $('track-template').content.firstElementChild.cloneNode(true);
    const check = row.querySelector('[type=checkbox]');
    const seconds = row.querySelector('.track-seconds');
    row.querySelector('label span').textContent = track.part;
    check.value = track.key;
    const start = makeControl(row,track,true,commit);
    const length = makeControl(row,track,false,commit);
    check.addEventListener('change',()=>commit(track.key));
    rows.push({...track,check,start,length,seconds});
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
  resetMix();
}
