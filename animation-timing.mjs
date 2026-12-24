import { fps, duration } from './animation-drive.mjs?v=3f08ff2f065d';
import { cueList, comparisonFrame, firstBeat, maxShift, defaultLengths, maxLength } from './animation-beats.mjs?v=9187338ea2bf';
import { connectMix, currentMix, mixKeyFrame, resetMix, tracks, curves, trackProgress, observeTrack } from './animation-mix.mjs?v=ab65695ec834';

const $ = id => document.getElementById(id);
const positions = new Map();
let study, mood = 'curious';
const offset = () => positions.get(study.id) ?? study.shift;
const chartSpan = 2 * maxShift + maxLength;
const chartPosition = frame => (frame - firstBeat + maxShift) / chartSpan * 100 + '%';
const direction = delta => delta === 0 ? '동시 시작' :
  Math.abs(delta) + '프레임 ' + (delta < 0 ? '먼저' : '나중');

export function actingFrame() {
  return study.combined ? mixKeyFrame() : comparisonFrame(study,offset());
}

export function timingAt(frame,applied) {
  if (applied) $('frame-clock').textContent = frame + ' / ' + (duration*fps - 1) + ' f';
  if (study.combined) {
    const {channels,reference,lengths,referenceLengths,easings,referenceEasings,matched,track} = currentMix();
    if (applied) $('cues').style.setProperty('--playhead',chartPosition(frame));
    const pose = applied ? {frame,channels,lengths,easings} :
      {frame,channels:reference,lengths:referenceLengths,easings:referenceEasings};
    if (matched && track) {
      const meter = $(applied ? 'result' : 'base').parentElement.querySelector('.speed');
      const prefix = track.key === 'blink' ? '눈 감김' : track.part;
      const percent = Math.round(trackProgress(frame,track.key,pose)*100);
      const label = prefix + ' ' + percent + '%';
      if (meter.textContent !== label) meter.textContent = label;
    }
    return pose;
  }
  return {frame, mood, offset:applied ? offset() : 0};
}

function explainMix() {
  const {cues,channels,lengths,easings,matched,track,visible} = currentMix();
  document.querySelector('.workspace').classList.toggle('matching',matched);
  $('beat-label').textContent = matched ? '기준 등속' : '기준 ' + firstBeat + 'f';
  if (!cues.length) return showTiming('동작 없음', '비교할 동작을 선택해 주세요.', cues);
  if (matched) {
    const {key,part} = track;
    const kind = easings[key];
    const hint = {
      in:'처음에는 천천히 움직이다가 끝에 가까워질수록 빨라집니다.',
      out:'처음에 빠르게 움직이고 끝에 가까워질수록 느려집니다.',
      smooth:'시작과 끝에서 천천히 움직이고 중간에 빨라집니다.',
      strong:'시작과 끝에서 더 오래 머물고 중간에 빠르게 움직입니다.'
    };
    const note = kind === 'linear' ? '선택한 동작은 양쪽 모두 등속입니다. 다른 이징을 골라 보세요.' :
      !visible ? (key === 'gaze' && lengths[key] > 2 ?
        '눈꺼풀에 가려 눈동자 차이가 보이지 않습니다. 눈 깜빡임을 잠시 꺼 보세요.' :
        '이 길이에서는 프레임별 자세가 같습니다. 동작 길이를 늘려 보세요.') :
      part + ' · ' + lengths[key] + '프레임 · ' + hint[kind];
    return showTiming('조합 · ' + curves[kind], note, cues, '기준 · 등속');
  }
  const start = cues[0].frame;
  const span = Math.max(...cues.map(cue=>cue.end)) - start;
  const same = tracks.every(({key}) => channels[key] == null ||
    (channels[key] === 0 && lengths[key] === defaultLengths[key] && easings[key] === 'smooth'));
  const note = same ? '두 장면이 같습니다. 시작 시점, 길이 또는 이징을 바꿔 보세요.' :
    '첫 움직임부터 모든 동작이 끝날 때까지 ' + span + '프레임(' +
    Math.round(span * 1000 / fps) + 'ms)이 걸립니다.';
  showTiming('조합 · ' + cues.length + '개 동작', note, cues);
}

function update() {
  if (study.combined) return explainMix();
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
  const note = !n ? '두 장면이 같습니다. 시간차를 조절해 보세요.' :
    study.part + ' 시작 시점을 ' + study.anchor + '보다 ' + Math.abs(n) + '프레임(' + delta +
      'ms) ' + (n < 0 ? '앞당겼습니다.' : '늦췄습니다.');
  showTiming(label,note,cueList(study.id,study.anchor,study.part,n));
}

function frameButton(part,frame,end=false) {
  const cue = document.createElement('button');
  cue.type = 'button';
  cue.className = 'text-button';
  cue.dataset.frame = frame;
  cue.textContent = (end ? '' : part + ' ') + frame + 'f';
  cue.title = part + (end ? ' 끝' : ' 시작') + ' 프레임으로 이동 · ' + frame + 'f';
  cue.setAttribute('aria-label',cue.title);
  return cue;
}

function showTiming(label,note,cues,referenceLabel) {
  $('comparison').hidden = false;
  $('comparison').textContent = note;
  const base = referenceLabel ?? (study.combined ? (cues.length ? '기준 · ' + firstBeat + 'f 시작' : '기준 · 동작 없음') : '기준 · 동시 시작');
  for(const [canvas, caption] of [[$('base'),base],[$('result'),label]]) {
    canvas.nextElementSibling.textContent = caption;
    canvas.setAttribute('aria-label',study.title + ' · ' + caption);
    canvas.parentElement.querySelector('.speed').hidden = !referenceLabel;
  }
  const list = [];
  $('cues').setAttribute('aria-label',study.combined ? '동작별 시작과 끝 프레임으로 이동' : '부위별 시작 프레임으로 이동');
  cues.forEach(({frame,part,end},i) => {
    if (study.combined) {
      const row = document.createElement('div');
      row.className = 'cue-range';
      row.dataset.track = tracks.find(t=>t.part===part).key;
      const bar = document.createElement('span');
      bar.setAttribute('aria-hidden','true');
      bar.style.setProperty('--start',chartPosition(frame));
      bar.style.setProperty('--span',(end-frame) / chartSpan * 100 + '%');
      row.append(frameButton(part,frame),bar,frameButton(part,end,true));
      list.push(row);
      return;
    }
    if (i) {
      const divider = document.createElement('span');
      divider.textContent = frame === cues[i-1].frame ? '=' : '→';
      divider.setAttribute('aria-hidden','true');
      list.push(divider);
    }
    list.push(frameButton(part,frame));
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
  document.querySelector('.workspace').classList.remove('matching');
  study = acting ? lesson : null;
  $('time-clock').hidden = acting;
  $('moods').hidden = lesson.id !== 'reaction';
  $('timing-mix').hidden = !acting || !lesson.combined;
  $('comparison-mode').hidden = !acting || !lesson.combined;
  $('offset-controls').hidden = !acting || lesson.combined;
  for(const id of ['cues','frame-clock','acting-material']) $(id).hidden = !acting;
  if (!acting) return;
  if (!lesson.combined) $('offset-name').textContent = lesson.part + ' 시작';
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
  if (study.combined) return resetMix();
  positions.delete(study.id);
  if (study.id === 'reaction') mood = 'curious';
}

export function connectTiming({jump, refresh}) {
  connectMix(()=>{
    update();
    refresh();
  });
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
    const button = e.target.closest('button');
    if (!button) return;
    const key = button.parentElement.dataset.track;
    const frame = Number(button.dataset.frame);
    if (key && observeTrack(key)) {
      update();
      $('cues').querySelector('[data-track="' + key + '"] [data-frame="' + frame + '"]').focus({preventScroll:true});
    }
    jump(frame);
  });
  $('moods').addEventListener('click',e=>{
    if (!e.target.dataset.mood) return;
    mood=e.target.dataset.mood;
    updateMood();
    refresh();
  });
}
