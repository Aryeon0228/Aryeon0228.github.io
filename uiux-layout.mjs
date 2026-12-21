import {createExperimentSession} from './uiux-session.mjs?v=3ba308e9f6f1';
import {buttonInk, relativeLuminance} from './uiux-perception.mjs?v=ad0bef6c9a14';

const light = [
  ['먹색','#202336'], ['회청색','#5c657a'], ['보라','#5742be'],
  ['청록','#006b63'], ['주홍','#bc412b'], ['살구','#ffa170'],
];
const dark = [
  ['흰색','#f6fbff'], ['하늘색','#91caff'], ['연보라','#c8afff'],
  ['민트','#65e4c9'], ['노랑','#ffcf68'], ['먹색','#43516b'],
];
export const missions = [
  {
    name:'열차 승차권', image:'crossing-preview.webp', tag:'SUNSET LINE', paper:'#fffaf4', palette:light,
    goal:'출발 시각', instruction:'출발 시각이 한눈에 들어오도록 승차권을 정리해 보세요.',
    text:['구름역 → 노을항', '12월 24일  ·  3호차 8A', '출발 시각', '18:42', '승차권 보기'],
    start:[[24,22,26,0],[44,65,15,1],[24,112,16,1],[56,162,22,2],[24,244,16,2]],
    example:[[24,22,21,0],[24,56,15,1],[24,114,15,1],[24,141,42,2],[24,244,16,2]],
  },
  {
    name:'탐험 의뢰', image:'diorama-island-preview.webp', tag:'ISLAND QUEST', paper:'#172038', palette:dark,
    goal:'완료 보상', instruction:'의뢰를 수락하기 전에 완료 보상이 먼저 보이게 해 보세요.',
    text:['섬의 잃어버린 빛','등대에 조각 3개 전달하기','완료 보상','1,200 G','의뢰 수락'],
    start:[[24,20,24,0],[24,76,16,3],[102,144,14,0],[180,134,20,5],[24,240,17,3]],
    example:[[24,127,22,0],[24,163,16,1],[24,28,16,0],[24,54,34,4],[24,244,16,3]],
  },
  {
    name:'전시 예매', image:'ihan-forest.jpg', tag:'FOREST GALLERY', paper:'#f5faf4', palette:light,
    goal:'관람료', instruction:'전시를 예매할 때 관람료를 바로 찾을 수 있게 해 보세요.',
    text:['숲의 기억','봄 기획전  ·  3월 2일 – 31일','관람료','12,000원','관람 예약'],
    start:[[32,24,30,3],[24,72,15,1],[24,130,16,1],[202,132,18,0],[24,210,16,5]],
    example:[[24,22,24,0],[24,62,15,1],[24,142,16,1],[82,132,32,3],[24,244,16,3]],
  },
];
const WIDTH = 360, HEIGHT = 316, ACTION = 4, KEY = 3;
const maxSize = [32,22,24,44,22];
const fromValues = values => values.map(([x,y,size,color]) => ({x,y,size,color}));
const clamp = (n,min,max) => Math.max(min, Math.min(n,max));
const above = b => b.y + b.h;
const right = b => b.x + b.w;
const xAxes = b => [b.x,b.x+b.w/2,right(b)];
const yAxes = b => [b.y,b.y+b.h/2,above(b)];
const distance = (a,b) => Math.max(a.x-right(b),b.x-right(a),a.y-above(b),b.y-above(a));
const aligned = (a,b) => {
  const axes = right(a) <= b.x || right(b) <= a.x ? yAxes : xAxes;
  return axes(a).some((value,i) => Math.abs(value-axes(b)[i]) <= 5);
};
function contrast(ink,bg) {
  const a = relativeLuminance(ink), b = relativeLuminance(bg);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
function paint(mission,item,i) {
  const color = mission.palette[item.color][1];
  const ink = i === ACTION ? buttonInk(color) : color;
  const bg = i === ACTION ? color : mission.paper;
  return {ink,bg,ratio:contrast(ink,bg)};
}

// Score relationships, not distance from the example. Pairs can be rows or columns.
export function evaluateLayout(mission,boxes) {
  const [title,desc,label,key,action] = boxes;
  const focusSize = Math.max(24, Math.max(title.size,desc.size,label.size,action.size)+4);
  const pairs = [[title,desc],[label,key]];
  const offAxis = pairs.find(([a,b]) => !aligned(a,b));
  const within = pairs.map(([a,b]) => distance(a,b));
  const between = Math.min(...[title,desc].flatMap(a => [label,key].map(b => distance(a,b))));
  const separate = within.every(g => g >= 0 && g <= 16) && between >= 24;
  const overlap = boxes.some((a,i) => boxes.slice(i+1).some(b => distance(a,b)<0));
  const safe = boxes.every(b => Math.min(b.x,b.y,WIDTH-right(b),HEIGHT-above(b))>=12);
  const below = boxes.slice(0,ACTION).every(b => above(b)+12<=action.y);
  const ratios = boxes.map((b,i) => paint(mission,b,i).ratio);
  const worst = ratios.indexOf(Math.min(...ratios));
  const group = offAxis === pairs[0] ? '제목과 설명' : '항목명과 값';
  const gapIndex = within.findIndex(g=>g<0 || g>16);
  const gapTarget = gapIndex===0?'제목과 설명':'항목명과 값';
  const gapTip = gapIndex<0 ? '두 묶음 사이가 '+Math.max(0,between)+'px예요. 24px 이상 띄워 보세요.'
    : within[gapIndex]<0 ? gapTarget+'이 겹쳐요. 살짝 떼어 놓으세요.'
    : gapTarget+' 사이가 '+within[gapIndex]+'px예요. 16px 이내로 좁혀 보세요.';
  const criteria = [
    ['강조',key.size >= focusSize, '핵심 정보의 글자가 가장 커요.', '‘'+mission.text[KEY]+'’의 크기를 '+focusSize+'px 이상으로 키워 보세요.'],
    ['정렬',!offAxis, '관련된 글자끼리 기준선이 맞아요.', group+'의 왼쪽, 가운데 또는 끝선을 맞춰 보세요.'],
    ['간격',separate,'관련된 두 정보가 한 묶음으로 보여요.', gapTip],
    ['여백',!overlap && safe && below,'글자가 겹치지 않고 버튼도 찾기 쉬워요.', overlap ? '겹친 글자나 버튼을 떼어 놓으세요.' : !safe ? '카드 가장자리에서 12px 이상 띄워 보세요.' : '버튼을 모든 글자보다 12px 이상 아래에 놓으세요.'],
    ['대비',ratios[worst]>=4.5, '모든 글자의 배경 대비가 4.5:1 이상이에요.', '‘'+mission.text[worst]+'’의 대비가 '+ratios[worst].toFixed(1)+':1이에요. 4.5:1 이상인 색을 골라 보세요.'],
  ];
  return {score:criteria.filter(c=>c[1]).length*20,criteria:criteria.map(([name,pass,yes,no])=>({name,pass,tip:pass?yes:no}))};
}

const icon = path => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const arrows = {
  left: ['왼쪽 정렬','M4 4v16m4-13h12M8 12h8m-8 5h12'],
  center:['가운데 정렬','M12 3v18M4 7h16M7 12h10M4 17h16'],
  right:['오른쪽 정렬','M20 4v16M4 7h12M8 12h8M4 17h12'],
  up:['위로 4px','M12 20V4m-7 7 7-7 7 7'],
  down:['아래로 4px','M12 4v16m-7-7 7 7 7-7'],
};
function markup() {
  return `
    <div class="uxl-intro">
      <h2 id="uxl-heading" tabindex="-1"></h2>
      <p></p>
    </div>
    <div class="uxl-workbench">
      <aside class="uxl-list" aria-label="배치 과제">
        <h3>배치 과제</h3>
        <div class="uxl-missions">${missions.map((m,i)=>`
          <button type="button" data-mission="${i}"><img src="assets/work/${m.image}" alt=""><span>${m.name}<small></small></span></button>`).join('')}
        </div>
        <details class="uxl-rules">
          <summary>채점 기준</summary>
          <p>이번 실습은 다섯 항목을 각 20점으로 계산해요.</p>
          <ul><li>핵심 글자는 24px 이상, 다른 글자보다 4px 이상 크게</li>
          <li>관련된 글자끼리 기준선 맞추기</li>
          <li>짝 안의 간격은 16px 이하, 묶음 사이는 24px 이상</li>
          <li>겹침 없이 카드 안쪽과 하단 버튼 위에 12px 이상 여백</li>
          <li>글자와 배경의 대비는 4.5:1 이상</li></ul>
        </details>
      </aside>
      <div class="uxl-stage">
        <div class="uxl-frame">
          <div class="uxl-card">
            <div class="uxl-art"><img alt="" draggable="false"><span></span></div>
            <div class="uxl-paper" role="group" aria-label="카드 배치 영역">
              ${maxSize.map((_,i)=>`<button type="button" data-item="${i}" aria-describedby="uxl-hint"></button>`).join('')}
              <div class="uxl-guide" hidden></div>
            </div>
          </div>
        </div>
        <p id="uxl-hint"></p>
        <button type="button" data-do="example" aria-pressed="false" hidden>배치 예시 보기</button>
      </div>
      <div class="uxl-tools">
        <div class="uxl-editor">
          <div class="uxl-row">
            <label for="uxl-element">선택한 요소</label>
            <button type="button" data-do="undo" aria-label="실행 취소" title="실행 취소">${icon('M9 5 3 11l6 6M3 11h12a6 6 0 0 1 6 6v2')}</button>
          </div>
          <select id="uxl-element"></select>
          <div class="uxl-row uxl-position" role="group" aria-label="정렬 및 이동">
            ${Object.entries(arrows).map(([key,[label,path]])=>`<button type="button" data-move="${key}" title="${label}" aria-label="${label}">${icon(path)}</button>`).join('')}
          </div>
          <div class="uxl-row"><label for="uxl-size">글자 크기</label><output for="uxl-size"></output></div>
          <input id="uxl-size" type="range" min="14" step="1">
          <div class="uxl-row"><span id="uxl-color"></span><span class="uxl-contrast"></span></div>
          <div class="uxl-swatches" role="group" aria-labelledby="uxl-color"></div>
          <div class="uxl-commands"><button type="button" data-do="reset">초기화</button><button type="button" class="uxl-primary" data-do="submit">배치 확정 ${icon('m5 12 4 4L19 6')}</button></div>
        </div>
        <div class="uxl-report" hidden></div>
      </div>
    </div>`;
}

function validItems(items) {
  return Array.isArray(items) && items.length===maxSize.length && items.every((b,i) =>
    b && [b.x,b.y,b.color,b.size].every(Number.isInteger) && b.color>=0 && b.color<light.length &&
    b.size>=14 && b.size<=maxSize[i] && b.x>=0 && b.x<WIDTH && b.y>=0 && b.y<HEIGHT);
}

export function mountLayout(root,storage) {
  const session = createExperimentSession(storage,'penumbra-uiux-layout-v1');
  const drafts = missions.map((mission,i) => {
    const saved = session.get(i);
    return {
      items:validItems(saved?.items) ? saved.items : fromValues(mission.start),
      best:Number.isInteger(saved?.best) && saved.best>=0 && saved.best<=100 ? saved.best : null,
      history:[],
    };
  });
  let index = 0, selected = KEY, drag = null, adjusting = false;
  let mission, draft, example, report = false, showingExample = false;
  const $ = selector => root.querySelector(selector);
  root.innerHTML = markup();
  const frame = $('.uxl-frame'), paper = $('.uxl-paper'), guide = $('.uxl-guide');
  const elements = [...paper.querySelectorAll('[data-item]')];
  const picker = $('#uxl-element'), range = $('#uxl-size');
  const editor = $('.uxl-editor'), results = $('.uxl-report');
  const missionButtons = [...root.querySelectorAll('[data-mission]')];
  const position = (i,b) => {
    const el = elements[i];
    b.x = clamp(Math.round(b.x),0,WIDTH-el.offsetWidth);
    b.y = clamp(Math.round(b.y),0,HEIGHT-el.offsetHeight);
    el.style.left = b.x+'px';
    el.style.top = b.y+'px';
  };
  function draw() {
    if (root.hidden) return;
    const items = showingExample ? example : draft.items;
    for (const [i,b] of items.entries()) {
      const el = elements[i], {ink,bg} = paint(mission,b,i);
      el.style.fontSize = b.size+'px';
      el.style.color = ink;
      el.style.backgroundColor = i===ACTION ? bg : 'transparent';
      el.disabled = report;
      el.setAttribute('aria-pressed',String(!report && selected===i));
      position(i,b);
    }
    $('#uxl-hint').hidden = report;
    $('#uxl-hint').textContent = '선택한 요소는 방향키로도 옮길 수 있어요.';
    const preview = $('[data-do="example"]');
    preview.hidden = !report;
    preview.setAttribute('aria-pressed',String(showingExample));
    preview.textContent = showingExample?'내 배치 보기':'배치 예시 보기';
    $('.uxl-intro p').textContent = !report ? '글자와 버튼을 드래그하고 색과 크기를 조절하세요.'
      : showingExample ? '배치 예시예요. 내 배치는 그대로 남아 있어요.' : '내 배치와 예시를 번갈아 보며 차이를 찾아보세요.';
    if (report) return;
    const current = items[selected], {ratio} = paint(mission,current,selected);
    picker.value = String(selected);
    range.max = maxSize[selected];
    range.value = current.size;
    $('output').textContent = current.size+'px';
    $('#uxl-color').textContent = selected===ACTION ? '버튼 색' : '글자 색';
    $('.uxl-contrast').textContent = '대비 '+ratio.toFixed(1)+':1';
    $('.uxl-contrast').classList.toggle('uxl-low',ratio<4.5);
    for (const swatch of root.querySelectorAll('[data-swatch]')) {
      swatch.setAttribute('aria-pressed',String(Number(swatch.dataset.swatch)===current.color));
    }
    $('[data-do="undo"]').disabled = !draft.history.length;
  }
  function save() {
    session.set(index,{items:draft.items,best:draft.best});
    session.set('last',index);
  }
  function checkpoint() {
    if (draft.history.length>=50) draft.history.shift();
    draft.history.push({items:draft.items.map(b=>({...b})),selected});
  }
  function pick(i) {
    selected = i;
    adjusting = false;
    draw();
  }
  function setReport(value) {
    report = value;
    showingExample = false;
    editor.hidden = report;
    results.hidden = !report;
    draw();
  }
  function updateList() {
    missionButtons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      const best = drafts[i].best;
      button.querySelector('small').textContent = best===null ? missions[i].goal+' 강조' : '최고 '+best+'점';
    });
  }
  function openMission(next) {
    drag = null;
    adjusting = false;
    guide.hidden = true;
    index = next;
    mission = missions[index];
    draft = drafts[index];
    selected = KEY;
    example = fromValues(mission.example);
    updateList();
    const [before,after] = mission.instruction.split(mission.goal);
    const highlight = document.createElement('span');
    highlight.textContent = mission.goal;
    $('#uxl-heading').replaceChildren(before,highlight,after);
    $('.uxl-art img').src = 'assets/work/'+mission.image;
    $('.uxl-art span').textContent = mission.tag;
    paper.style.backgroundColor = mission.paper;
    paper.style.setProperty('--uxl-outline',mission.palette===dark?'#82f5df':'#008b80');
    picker.replaceChildren();
    elements.forEach((el,i)=>{
      const text = mission.text[i];
      el.textContent = text;
      if (i===ACTION) el.insertAdjacentHTML('beforeend',icon('M4 12h16m-7-7 7 7-7 7'));
      picker.add(new Option(text,String(i)));
    });
    $('.uxl-swatches').innerHTML = mission.palette.map(([name,color],i)=>
      `<button type="button" data-swatch="${i}" aria-label="${name}" title="${name}" style="--swatch:${color};color:${buttonInk(color)}">${icon('m5 12 4 4L19 6')}</button>`).join('');
    setReport(false);
    save();
  }
  function submit() {
    const boxes = draft.items.map((item,i) => ({...item,w:elements[i].offsetWidth,h:elements[i].offsetHeight}));
    const {score,criteria} = evaluateLayout(mission,boxes);
    draft.best = Math.max(score,draft.best??0);
    save();
    updateList();
    results.innerHTML = `<h3 tabindex="-1">내 배치 점수 <b>${score}점</b></h3>
      <ul>${criteria.map(c=>`<li class="${c.pass?'uxl-pass':'uxl-revise'}"><strong>${c.pass?'✓':'↗'} ${c.name}</strong><span>${c.tip}</span></li>`).join('')}</ul>
      <div class="uxl-commands"><button type="button" data-do="edit">다시 편집</button>
      <button type="button" class="uxl-primary" data-do="next">${index===missions.length-1?'첫 과제':'다음 과제'} →</button></div>`;
    setReport(true);
    $('h3[tabindex]').focus({preventScroll:true});
    results.scrollIntoView({block:'nearest'});
  }
  function move(key,step=4) {
    const b = draft.items[selected], w = elements[selected].offsetWidth;
    const moves = {left:{x:24},center:{x:(WIDTH-w)/2},right:{x:WIDTH-w-24},
      up:{y:b.y-step},down:{y:b.y+step},back:{x:b.x-step},forward:{x:b.x+step}};
    checkpoint();
    Object.assign(b,moves[key]);
    draw();
    save();
  }
  function focusCard() {
    frame.parentElement.scrollIntoView({block:'nearest'});
  }
  root.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if (data.mission!==undefined) {
      if (index!==Number(data.mission)) openMission(Number(data.mission));
      return;
    }
    if (data.do==='next') {
      openMission((index+1)%missions.length);
      $('#uxl-heading').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    if (data.do==='edit') {
      setReport(false);
      elements[selected].focus({preventScroll:true});
      focusCard();
      return;
    }
    if (data.do==='example') {
      showingExample = !showingExample;
      draw();
      focusCard();
      return;
    }
    if (report) return;
    if (data.item!==undefined) return pick(Number(data.item));
    if (data.move) return move(data.move);
    if (data.do==='submit') return submit();
    if (data.do==='undo' && draft.history.length) {
      const previous = draft.history.pop();
      draft.items = previous.items;
      selected = previous.selected;
    } else if (data.do==='reset') {
      checkpoint();
      draft.items = fromValues(mission.start);
      selected = KEY;
    } else if (data.swatch!==undefined) {
      if (draft.items[selected].color===Number(data.swatch)) return;
      checkpoint();
      draft.items[selected].color = Number(data.swatch);
    } else return;
    draw();
    save();
  });
  picker.addEventListener('change',()=>pick(Number(picker.value)));
  range.addEventListener('input',()=>{
    if (!adjusting) checkpoint();
    adjusting = true;
    draft.items[selected].size = range.valueAsNumber;
    draw();
    save();
  });
  range.addEventListener('change',()=>{adjusting=false;});
  paper.addEventListener('focusin',event=>{
    if (event.target.hasAttribute('data-item')) pick(Number(event.target.dataset.item));
  });
  paper.addEventListener('keydown',event=>{
    const moveKey = {ArrowLeft:'back',ArrowRight:'forward',ArrowUp:'up',ArrowDown:'down'}[event.key];
    if (!moveKey || report || drag) return;
    event.preventDefault();
    move(moveKey,event.shiftKey?10:1);
  });
  paper.addEventListener('pointerdown',event=>{
    const el = event.target.closest('[data-item]');
    if (!el || drag || report || event.button!==0 || !event.isPrimary) return;
    pick(Number(el.dataset.item));
    el.setPointerCapture(event.pointerId);
    const b = draft.items[selected];
    drag = {id:event.pointerId,el,i:selected,moved:false,x:b.x,y:b.y,
      clientX:event.clientX,clientY:event.clientY,scale:paper.getBoundingClientRect().width/WIDTH};
  });
  paper.addEventListener('pointermove',event=>{
    if (!drag || drag.id!==event.pointerId) return;
    const dx = (event.clientX-drag.clientX)/drag.scale, dy = (event.clientY-drag.clientY)/drag.scale;
    if (!drag.moved) {
      if (Math.hypot(dx,dy)<3) return;
      checkpoint();
      drag.moved = true;
    }
    const b = draft.items[drag.i], w = drag.el.offsetWidth;
    b.x = drag.x+dx;
    b.y = drag.y+dy;
    guide.hidden = true;
    for (const [x,axis] of [[24,24],[(WIDTH-w)/2,WIDTH/2],[WIDTH-w-24,WIDTH-24]]) {
      if (Math.abs(x-b.x)>5) continue;
      b.x = x;
      guide.style.left = axis+'px';
      guide.hidden = false;
      break;
    }
    position(drag.i,b);
  });
  function release(event) {
    if (!drag || drag.id!==event.pointerId) return;
    if (drag.moved) save();
    drag = null;
    guide.hidden = true;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) paper.addEventListener(type,release);
  const last = session.get('last');
  openMission(Number.isInteger(last) && missions[last] ? last : 0);
  const resize = new ResizeObserver(([entry])=>{
    if (!entry.contentRect.width) return;
    frame.style.setProperty('--uxl-scale',entry.contentRect.width/WIDTH);
    draw();
  });
  resize.observe(frame);
  document.fonts.ready.then(draw);
}
