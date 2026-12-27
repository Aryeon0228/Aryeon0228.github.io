import { drawActing } from './animation-acting.mjs?v=ca2a9254a23c';
import { actingFrame, connectTiming, resetTiming, setTimingStudy, timingAt } from './animation-timing.mjs?v=c23b4bbc7d43';
import { chapters, findLesson, defaultLesson } from './animation-lessons.mjs?v=6841db7d6231';
import { duration, fps, topSpeed, withSkid, extraTime, extraDistance } from './animation-drive.mjs?v=3f08ff2f065d';
import { drawPrinciple } from './animation-principles.mjs?v=9977ff1eef82';
import { drawSide } from './animation-side.mjs?v=466e350efc5d';
import { drawRoad } from './animation-road.mjs?v=7b3c841215bd';
import { connectEaseHelp } from './animation-easing-help.mjs?v=3bd4bc6623ad';

const $ = id => document.getElementById(id);
const frameCount = duration * fps;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const contexts = ['base','result'].map(id => $(id).getContext('2d', {alpha:false}));
const draw = {principles:drawPrinciple, side:drawSide, road:drawRoad, acting:drawActing};
const chapterNav = [...document.querySelectorAll('[data-chapter]')];
const strengthById = new Map();
const defaultMix = group => new Set(chapters.find(c => c.id === group).lessons
  .filter(item => !item.combined && !['skid','shake'].includes(item.id)).map(item => item.id));
const mixes = {side:defaultMix('side'), road:defaultMix('road')};
const lastSolo = {principles:'squash', acting:'gaze', side:'stretch', road:'low'};
const empty = new Set();
let lesson, effects, focusEffect, frame = 0, lastDrawn = -1, playing = !reduced.matches;
let lastTime, raf, inView = true, pinnedFrame = false;
const isActing = () => lesson.group === 'acting';
const isDrive = () => lesson.group === 'side' || lesson.group === 'road';
const currentFrame = () => Math.floor(frame);
const strength = () => $('amount').valueAsNumber / 100;

function focusFrame() {
  if (isActing()) return actingFrame();
  const item = effects.size === 1 ? findLesson([...effects][0]) :
    (effects.has(focusEffect) ? findLesson(focusEffect) : lesson);
  return Math.round(item.freeze * fps);
}

function render() {
  const f = currentFrame();
  const time = f / fps;
  for (const [i,ctx] of contexts.entries()) {
    ctx.save();
    ctx.scale(ctx.canvas.width / 720, ctx.canvas.height / 432);
    draw[lesson.group](ctx, {
      ...(isActing() ? timingAt(f, i === 1) : {}),
      time, id:lesson.id, applied:i === 1, guides:$('guides').checked,
      effects:i === 1 ? effects : empty, strength:strength()
    });
    ctx.restore();
    if (isDrive()) {
      const skid = i && effects.has('skid') ? strength() : 0;
      const velocity = withSkid(time, skid).speed * topSpeed;
      const meter = ctx.canvas.parentElement.querySelector('.speed');
      const text = (velocity * 3.6).toFixed(0) + ' km/h';
      if (meter.textContent !== text) meter.textContent = text;
    }
  }
  $('clock').textContent = time.toFixed(2);
  $('time').value = f;
  $('time').style.setProperty('--progress', (f / (frameCount - 1) * 100) + '%');
  $('time').setAttribute('aria-valuetext', time.toFixed(2) + '초, ' + f + '프레임');
  lastDrawn = f;
}

function resize() {
  const width = Math.min(1440, Math.ceil($('base').clientWidth * Math.max(1.5, devicePixelRatio)));
  if (!width) return;
  for (const {canvas} of contexts) {
    canvas.width = width;
    canvas.height = Math.round(width * .6);
  }
  render();
}

function tick(now) {
  if (lastTime != null) {
    frame = (frame + (now - lastTime) * fps * Number($('rate').value) / 1000) % frameCount;
    if (currentFrame() !== lastDrawn) render();
  }
  lastTime = now;
  raf = requestAnimationFrame(tick);
}

function syncPlayback() {
  cancelAnimationFrame(raf);
  lastTime = null;
  if (playing && inView && !document.hidden && !$('ease-dialog').open) raf = requestAnimationFrame(tick);
  const label = playing ? '일시 정지' : '재생';
  $('play').dataset.playing = playing;
  $('play').title = label;
  $('play').setAttribute('aria-label', label);
  $('play').querySelector('span').textContent = label;
}

function seek(f, pin = true) {
  pinnedFrame = pin;
  playing = false;
  frame = (f + frameCount) % frameCount;
  syncPlayback();
  render();
}

function markCurrent(target, active) {
  if (active) target.setAttribute('aria-current','page');
  else target.removeAttribute('aria-current');
}

function populateNav(chapter) {
  if (!lesson.combined) lastSolo[lesson.group] = lesson.id;
  for (const a of chapterNav) {
    markCurrent(a, a.dataset.chapter === chapter.id);
    if (a.dataset.chapter === chapter.id && !isDrive()) a.href = '#' + lesson.id;
  }
  $('modes').hidden = !isDrive() && !isActing();
  $('solo').href = '#' + lastSolo[chapter.id];
  $('combine').href = '#' + chapter.lessons[0].id;
  markCurrent($('solo'), !lesson.combined);
  markCurrent($('combine'), lesson.combined);
  $('choice').hidden = $('lesson-links').hidden = lesson.combined;
  $('mix').hidden = !lesson.combined || !isDrive();
  if (lesson.combined && isActing()) return;
  const items = chapter.lessons.filter(item => !item.combined);
  if (lesson.combined) {
    $('effects').replaceChildren(...items.map(item => {
      const label = document.createElement('label');
      label.className = 'check';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = item.id;
      input.checked = effects.has(item.id);
      label.append(input, item.title);
      return label;
    }));
  } else if ($('lesson-links').dataset.chapter !== lesson.group) {
    $('lesson-links').dataset.chapter = lesson.group;
    $('choice').replaceChildren(...items.map(item=>new Option(item.title,item.id)));
    $('lesson-links').replaceChildren(...items.map(item=>{
      const link = document.createElement('a');
      link.href = '#' + item.id;
      link.textContent = item.title;
      return link;
    }));
  }
  $('choice').value = lesson.id;
  for (const link of $('lesson-links').children) markCurrent(link, link.hash === '#' + lesson.id);
}

function explain(item) {
  $('question').textContent = item.question;
  $('explanation').textContent = item.description;
  const related = lesson.combined && item !== lesson ? item : findLesson(item.related);
  $('related').href = '#' + related.id;
  $('related').textContent = (item === related ? '이 효과만 보기' : '이어서 비교하기') + ' · ' +
    (related.combined ? chapters.find(c => c.id === related.group).title : related.title) + ' →';
}

function updateConditions() {
  const amount = strength();
  const isSpeed = isDrive();
  const moving = effects.has('skid') && amount > 0;
  const none = !effects.size || amount === 0;
  const captions = lesson.id === 'workflow' ? ['순차 작화','키 포즈'] :
    ['기준', none ? '효과 없음' : '적용'];
  for (const [i,{canvas}] of contexts.entries()) {
    canvas.nextElementSibling.textContent = captions[i];
    canvas.parentElement.querySelector('.speed').hidden = !isSpeed;
    canvas.setAttribute('aria-label', lesson.title + ' · ' + captions[i]);
  }
  if (lesson.combined) {
    const total = $('effects').children.length;
    $('count').textContent = effects.size + ' / ' + total;
    $('toggle-all').textContent = effects.size === total ? '모두 해제' : '전체 선택';
  }
  $('percent').textContent = $('amount').value + '%';
  let note = '';
  if (isSpeed) {
    if (moving) note = '미끄러짐을 켜면 제동 시간이 ' + extraTime(amount).toFixed(2) +
      '초 늘어나고 정지 거리가 ' + extraDistance(amount).toFixed(2) + 'm 길어집니다.';
    else note = '두 장면의 이동 거리와 속도는 같습니다.';
  } else if (lesson.id === 'timing') {
    note = '공중에 머무는 시간은 기준 60프레임, 적용 ' + Math.round(60 - amount * 30) + '프레임입니다.';
  }
  if (none && lesson.control) note = !effects.size ? '효과를 선택하면 기준 장면과 비교할 수 있습니다.' : '강도를 높이면 차이를 볼 수 있습니다.';
  $('comparison').hidden = !note;
  $('comparison').textContent = note;
}

function openLesson() {
  focusEffect = null;
  lesson = findLesson(location.hash.slice(1)) ?? defaultLesson;
  const chapter = chapters.find(c => c.id === lesson.group);
  effects = isActing() ? empty : lesson.combined ? mixes[lesson.group] : new Set([lesson.id]);
  $('lesson-title').textContent = lesson.combined && isDrive() ? chapter.title + ' 조합' : lesson.title;
  $('term').textContent = lesson.term;
  $('gain').hidden = !lesson.control;
  $('gain').querySelector('label').textContent = lesson.control || '';
  $('amount').value = strengthById.get(lesson.id) ?? (lesson.group === 'principles' ? 100 : 82);
  $('guides').parentElement.hidden = ['arc','ease'].includes(lesson.id);
  pinnedFrame = false;
  setTimingStudy(lesson);
  frame = playing ? (isActing() ? 24 : 0) : focusFrame();
  populateNav(chapter);
  explain(lesson);
  if (!isActing()) updateConditions();
  document.querySelector('.workspace').classList.toggle('mixing', lesson.combined);
  document.querySelector('.workspace').classList.toggle('acting',isActing());
  document.querySelector('.workspace').hidden = false;
  resize();
  syncPlayback();
}

connectEaseHelp(reduced, syncPlayback);
connectTiming({
  jump:seek,
  refresh() {
    if (playing || !pinnedFrame) seek(focusFrame(), false);
    else render();
  }
});
$('play').addEventListener('click', () => { playing = !playing; pinnedFrame = !playing; syncPlayback(); });
$('time').max = frameCount - 1;
$('time').addEventListener('input', () => seek($('time').valueAsNumber));
$('back').addEventListener('click', () => seek(currentFrame() - 1));
$('forward').addEventListener('click', () => seek(currentFrame() + 1));
$('freeze').addEventListener('click', () => seek(focusFrame(), false));
$('amount').addEventListener('input', () => {
  strengthById.set(lesson.id, $('amount').value);
  updateConditions();
  render();
});
$('guides').addEventListener('change',render);
$('choice').addEventListener('change', () => { location.hash = $('choice').value; });
$('effects').addEventListener('change', event => {
  const input = event.target;
  const atKey = !playing && currentFrame() === focusFrame();
  focusEffect = input.value;
  lastSolo[lesson.group] = input.value;
  $('solo').href = '#' + input.value;
  if (input.checked) effects.add(input.value);
  else effects.delete(input.value);
  if (atKey) frame = focusFrame();
  updateConditions();
  explain(findLesson(input.value));
  render();
});
$('toggle-all').addEventListener('click', () => {
  const atKey = !playing && currentFrame() === focusFrame();
  focusEffect = null;
  const enable = effects.size < $('effects').children.length;
  for (const input of $('effects').querySelectorAll('input')) {
    input.checked = enable;
    if (enable) effects.add(input.value);
    else effects.delete(input.value);
  }
  if (atKey) frame = focusFrame();
  updateConditions();
  explain(lesson);
  render();
});
$('reset').addEventListener('click', () => {
  $('guides').checked = false;
  $('rate').value = '1';
  resetTiming();
  strengthById.delete(lesson.id);
  if (lesson.combined && isDrive()) mixes[lesson.group] = defaultMix(lesson.group);
  playing = !reduced.matches;
  openLesson();
});
window.addEventListener('hashchange', () => {
  if (location.hash === '#main-content') return;
  openLesson();
  if (document.querySelector('.lab-heading').getBoundingClientRect().bottom < 52) {
    $('main-content').scrollIntoView();
  }
});
reduced.addEventListener('change', () => { if (reduced.matches) seek(currentFrame()); });
document.addEventListener('visibilitychange',syncPlayback);
openLesson();
new ResizeObserver(resize).observe($('base'));
const visible = new Set();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  if (inView !== Boolean(visible.size)) {
    inView = Boolean(visible.size);
    syncPlayback();
  }
});
for (const {canvas} of contexts) observer.observe(canvas);
