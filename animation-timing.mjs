import { fps, duration } from './animation-drive.mjs?v=3f08ff2f065d';
import { cueList, comparisonFrame, maxShift } from './animation-beats.mjs?v=3092428d0f92';

const $ = id => document.getElementById(id);
const positions = new Map();
let study, mood = 'curious';
const offset = () => positions.get(study.id) ?? study.shift;
const direction = delta => delta === 0 ? '동시 시작' :
  Math.abs(delta) + '프레임 ' + (delta < 0 ? '먼저' : '나중');

export function actingFrame() {
  return comparisonFrame(study,offset());
}

export function timingAt(frame,applied) {
  if (applied) $('frame-clock').textContent = frame + ' / ' + (duration*fps - 1) + ' f';
  return {frame, mood, offset:applied ? offset() : 0};
}

function update() {
  const n = offset();
  const label = study.part + ' ' + direction(n);
  const delta = Math.round(Math.abs(n) * 1000 / fps);
  const value = (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  $('offset').value = n;
  $('offset').setAttribute('aria-valuetext', direction(n));
  $('offset-value').textContent = value + ' f';
  $('earlier').disabled = n <= -maxShift;
  $('later').disabled = n >= maxShift;
  $('sync').disabled = n === 0;
  $('comparison').hidden = false;
  $('comparison').textContent = !n ? '두 장면이 같습니다. 시간차를 조절해 보세요.' :
    study.part + ' 시작 시점을 ' + study.anchor + '보다 ' + Math.abs(n) + '프레임(' + delta +
      'ms) ' + (n < 0 ? '앞당겼습니다.' : '늦췄습니다.');
  for(const [canvas, caption] of [[$('base'),'기준 · 동시 시작'],[$('result'),label]]) {
    canvas.nextElementSibling.textContent = caption;
    canvas.setAttribute('aria-label',study.title + ' · ' + caption);
    canvas.parentElement.querySelector('.speed').hidden = true;
  }
  const cues = cueList(study.id,study.anchor,study.part,n);
  const list = [];
  cues.forEach(({frame, part},i) => {
    if (i) {
      const divider = document.createElement('span');
      divider.textContent = frame === cues[i-1].frame ? '=' : '→';
      divider.setAttribute('aria-hidden','true');
      list.push(divider);
    }
    const cue = document.createElement('button');
    cue.type = 'button';
    cue.className = 'text-button';
    cue.dataset.frame = frame;
    cue.textContent = part + ' ' + frame + 'f';
    cue.title = cue.ariaLabel = part + ' 시작 프레임으로 이동 · ' + frame + 'f';
    list.push(cue);
  });
  $('cues').replaceChildren(...list);
}

function updateMood() {
  for (const button of $('moods').children) {
    button.setAttribute('aria-pressed',button.dataset.mood === mood);
  }
}

export function setTimingStudy(lesson) {
  const acting = lesson.group === 'acting';
  study = acting ? lesson : null;
  $('time-clock').hidden = acting;
  $('moods').hidden = lesson.id !== 'reaction';
  for(const id of ['offset-controls','cues','frame-clock','acting-material']) $(id).hidden = !acting;
  if (!acting) return;
  $('offset-name').textContent = lesson.part + ' 시작';
  $('acting-material').open = false;
  $('acting-links').replaceChildren(...lesson.sources.map(([text,url])=>{
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.textContent = text;
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label',text+' (새 탭)');
    li.append(a);
    return li;
  }));
  updateMood();
  update();
}

export function resetTiming() {
  if (!study) return;
  positions.delete(study.id);
  if (study.id === 'reaction') mood = 'curious';
}

export function connectTiming({jump, refresh}) {
  $('offset').min = -maxShift;
  $('offset').max = maxShift;
  function change(value) {
    positions.set(study.id, Math.max(-maxShift, Math.min(maxShift, value)));
    update();
    refresh();
  }
  $('offset').addEventListener('input',e=>change(e.target.valueAsNumber));
  $('earlier').addEventListener('click',()=>change(offset()-1));
  $('later').addEventListener('click',()=>change(offset()+1));
  $('sync').addEventListener('click',()=>change(0));
  $('cues').addEventListener('click',e=>{
    if (e.target.matches('button')) jump(Number(e.target.dataset.frame));
  });
  $('moods').addEventListener('click',e=>{
    if (!e.target.dataset.mood) return;
    mood=e.target.dataset.mood;
    updateMood();
    refresh();
  });
}
