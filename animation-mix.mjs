import { firstBeat, maxShift } from './animation-beats.mjs?v=3092428d0f92';
import { mixedPose } from './animation-acting.mjs?v=9d5225ba547a';

export const tracks = [
  {key:'gaze', part:'눈동자', shift:-12},
  {key:'blink', part:'눈 깜빡임', shift:-4},
  {key:'head', part:'고개', shift:0},
  {key:'shoulders', part:'어깨', shift:10}
];

// A disabled action stays out of both takes. Its last offset lives in the
// slider so re-enabling the action restores its timing, even after syncing.
export function mixTakes(channels) {
  const reference = {}, cues = [];
  for (const {key,part} of tracks) {
    const n = channels[key];
    reference[key] = n == null ? null : 0;
    if (n != null) cues.push({part,frame:firstBeat+n});
  }
  cues.sort((a,b) => a.frame-b.frame);
  return {reference, channels, cues};
}

export function mixFrame({reference,channels}, focus) {
  // Search the first turn only, and only when an edit is made. The largest
  // difference in pupil position can be invisible behind a closed eyelid.
  let best = 0, at = firstBeat;
  for (let f = firstBeat-maxShift; f <= firstBeat+maxShift+24; f++) {
    const a = mixedPose(f,reference), b = mixedPose(f,channels);
    const delta = {
      gaze:Math.abs(a.gaze-b.gaze) * (1-Math.max(a.blink,b.blink)),
      blink:Math.abs(a.blink-b.blink),
      head:Math.abs(a.turn-b.turn),
      shoulders:Math.abs(a.torso-b.torso)
    };
    const total = delta.gaze + delta.blink + delta.head + delta.shoulders;
    const score = focus && channels[focus] ? delta[focus] : total;
    if (score > best) {
      best = score;
      at = f;
    }
  }
  return !best && focus ? mixFrame({reference,channels}) : at;
}

const $ = id => document.getElementById(id);
const rows = [];
let take, keyFrame;

export const currentMix = () => take;
export const mixKeyFrame = () => keyFrame;

function readTracks(focus) {
  const channels = {};
  for (const {key,part,check,slider,output,minus,plus} of rows) {
    const n = slider.valueAsNumber;
    const active = check.checked;
    slider.disabled = !active;
    minus.disabled = !active || n <= -maxShift;
    plus.disabled = !active || n >= maxShift;
    output.textContent = !active ? '꺼짐' : (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n) + ' f';
    slider.setAttribute('aria-valuetext', (firstBeat+n) + '프레임에 ' + part + ' 시작');
    channels[key] = active ? n : null;
  }
  take = mixTakes(channels);
  keyFrame = mixFrame(take,focus);
  $('mix-toggle').textContent = take.cues.length === tracks.length ? '모두 해제' : '전체 선택';
  $('mix-sync').disabled = take.cues.every(cue => cue.frame === firstBeat);
}

export function resetMix() {
  for (const {check,slider,shift} of rows) {
    check.checked = true;
    slider.value = shift;
  }
  readTracks();
}

export function connectMix(onChange) {
  $('beat-label').textContent = '기준 ' + firstBeat + 'f';
  function commit(focus) {
    readTracks(focus);
    onChange();
  }
  for (const track of tracks) {
    const {key,part} = track;
    const row = $('track-template').content.firstElementChild.cloneNode(true);
    const check = row.querySelector('[type=checkbox]');
    const slider = row.querySelector('[type=range]');
    const output = row.querySelector('output');
    const [minus,plus] = row.querySelectorAll('button');
    row.querySelector('label span').textContent = part;
    check.value = key;
    slider.id = 'mix-' + key;
    slider.min = -maxShift;
    slider.max = maxShift;
    slider.setAttribute('aria-label',part + ' 시작 시점');
    output.setAttribute('for',slider.id);
    for (const button of [minus,plus]) {
      const step = Number(button.dataset.step);
      button.title = part + ' 한 프레임 ' + (step < 0 ? '앞당기기' : '늦추기');
      button.setAttribute('aria-label',button.title);
      button.addEventListener('click',()=>{
        slider.value = slider.valueAsNumber + step;
        commit(key);
      });
    }
    slider.addEventListener('input',()=>commit(key));
    check.addEventListener('change',()=>commit(key));
    rows.push({...track,check,slider,output,minus,plus});
    $('tracks').append(row);
  }
  $('mix-toggle').addEventListener('click',()=>{
    const enable = take.cues.length !== tracks.length;
    for (const {check} of rows) check.checked = enable;
    commit();
  });
  $('mix-sync').addEventListener('click',()=>{
    for (const {check,slider} of rows) if (check.checked) slider.value = 0;
    commit();
  });
  resetMix();
}
