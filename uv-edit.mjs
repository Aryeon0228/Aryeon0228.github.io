import {panels} from './uv-panels.mjs?v=30f2fa6c5c02';
import {
  initialLayout, validLayout, panelOf, mates, joined, next, island, selection, bounds,
  transform, cut, stitch, align, straighten, relax, equalize, pack, snap, measure,
} from './uv-edit-math.mjs?v=e84258dad90e';

const saveKey = 'penumbra-uv-case-v1';
const edgeNames = ['아래 변','오른쪽 변','위 변','왼쪽 변'];
const pointNames = ['왼쪽 아래','오른쪽 아래','오른쪽 위','왼쪽 위'];
const selectModes = {island:'조각',face:'면',edge:'변',vertex:'점'};
const toolNames = {move:'이동',rotate:'회전',scale:'크기'};
const options = names => names.map((n,i) => `<option value="${i}">${n}</option>`).join('');
const button = (id,name,label='') =>
  `<button type="button" data-uve-action="${id}" ${label ? `aria-label="${label}" title="${label}"` : ''}>${name}</button>`;
const group = (key,label,items) => `<div class="uve-strip" role="group" aria-label="${label}">` +
  Object.entries(items).map(([k,n]) => `<button type="button" data-uve-${key}="${k}">${n}</button>`).join('') + '</div>';
const html = `
<div class="uve-bar">
  ${group('select','선택 단위',selectModes)}
  ${group('tool','변형 도구',toolNames)}
  <div class="uve-history">
    ${button('undo','↶ 취소','실행 취소')}${button('redo','↷ 다시','다시 실행')}
    ${button('export','PNG 저장 ↓','UV 선을 투명한 PNG로 저장')}
  </div>
</div>
<div class="uve-status">
  <div class="uve-target">
    <select id="uve-face" aria-label="가방 면 선택">${options(panels.map(p => p.label))}</select>
    <select id="uve-part" aria-label="기준 모서리 선택" hidden></select>
  </div>
  <div class="uve-info">
    <span>조각 <strong id="uve-count"></strong></span>
    <span>상대 밀도 <strong id="uve-density"></strong></span>
    <span>늘어짐 <strong id="uve-stretch"></strong></span>
  </div>
</div>
<p id="uve-hint"></p>
<p id="uve-status" role="status"></p>
<p id="uve-warning" hidden></p>
<div class="uve-work">
  <div class="uve-set">
    <div class="uve-row"><strong>선택한 부분</strong><span id="uve-unit"></span></div>
    <div class="uve-buttons" data-uve-when="move">
      ${button('left','←','왼쪽으로 이동')}${button('right','→','오른쪽으로 이동')}
      ${button('down','↓','아래로 이동')}${button('up','↑','위로 이동')}
    </div>
    <div class="uve-buttons" data-uve-when="rotate">
      ${button('cw90','−90°')}${button('cw','−5°')}${button('ccw','+5°')}${button('ccw90','+90°')}
    </div>
    <div class="uve-buttons" data-uve-when="scale">
      ${button('half','×0.5')}${button('shrink','×0.95')}${button('grow','×1.05')}${button('double','×2')}
    </div>
    <div class="uve-buttons" data-uve-when="edge">
      ${button('cut','자르기')}${button('stitch','붙이기')}
    </div>
    <div class="uve-buttons" data-uve-when="edge">
      ${button('horizontal','가로 정렬')}${button('vertical','세로 정렬')}
    </div>
    <div class="uve-buttons">
      ${button('snap','픽셀에 맞추기')}${button('straighten','면 펴기')}${button('relax','이완')}
    </div>
  </div>
  <div class="uve-set">
    <div class="uve-row"><strong>전체 조각</strong><label>간격
      <select id="uve-gap" aria-label="자동 배치 최소 간격">
        ${[2,4,8,16,32].map(n => `<option value="${n}" ${n===8?'selected':''}>${n} px</option>`).join('')}
      </select>
    </label></div>
    <div class="uve-buttons">${button('density','밀도 맞추기')}${button('pack','자동 배치')}</div>
    <p id="uve-pack-note"></p>
  </div>
</div>
<details class="uve-help">
  <summary>편집 도구 사용법</summary>
  <p>조각은 서로 붙은 면 전체예요. 면·변·점을 움직이면 붙어 있는 이웃 면의 모양도 바뀝니다. 분리하려면 변을 고르고 ‘자르기’를 눌러요. 자른 직후 두 변은 같은 위치에 있어요. 조각을 따로 옮겨 보세요.</p>
  <p>‘붙이기’는 가방에서 같은 모서리를 공유하는 두 변을 연결합니다. 선택한 변을 기준으로 반대쪽 조각을 돌리고 크기를 맞춰요. 이미 한 조각으로 이어진 두 면은 더 붙일 수 없어요.</p>
  <p>가로·세로 정렬은 선택한 변을 기준으로 조각 전체를 돌립니다. ‘면 펴기’는 기준 면의 원래 비율을 복원하고, ‘이완’은 연결된 조각에서 면마다 늘어짐과 밀도 차이를 조금씩 줄입니다.</p>
  <p>상대 밀도는 선택한 면의 길이당 픽셀 수를 가방 전체 평균과 비교합니다. 늘어짐은 그 면의 두 삼각형 중 더 큰 변형 비율로, 1배이면 원래 비율을 유지한 상태예요. 가방의 여섯 면을 평평한 직사각형으로 계산합니다.</p>
  <p>방향키로 1픽셀씩, Shift와 함께 누르면 8픽셀씩 이동합니다. 편집 중 Ctrl 또는 ⌘와 Z로 취소하고 Shift를 더하면 다시 실행해요. Esc로 드래그를 취소할 수 있어요.</p>
  <p id="uve-store"></p>
</details>`;

function distance([x,y],[a,b]) { return Math.hypot(x-a,y-b); }

function edgeDistance(p,a,b) {
  const x = b[0]-a[0], y = b[1]-a[1];
  const t = Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));
  return distance(p,[a[0]+x*t,a[1]+y*t]);
}

function hit(state,mode,id,point,tolerance) {
  const order = state.uv.map((_,i) => i).sort((i,j) => Number(j===panelOf(id))-Number(i===panelOf(id)));
  let best = null, d = tolerance;
  for (const f of order) {
    const q = state.uv[f];
    if (mode==='face' || mode==='island') {
      if (q.every(([u,v],j) => {
        const [x,y] = q[(j+1)%4];
        return (x-u)*(point[1]-v) >= (y-v)*(point[0]-u);
      })) return 4*f;
    } else {
      q.forEach((a,j) => {
        const delta = mode==='vertex' ? distance(point,a) : edgeDistance(point,a,q[(j+1)%4]);
        if (delta < d) { d = delta; best = 4*f+j; }
      });
    }
  }
  return best;
}

function frame(canvas,uv) {
  const {width:w,height:h} = canvas.getBoundingClientRect();
  const {x,y,w:du,h:dv} = bounds(uv.flat().concat([[0,0],[1,1]]));
  const k = Math.max(1,Math.min((w-22)/du,(h-22)/dv));
  const ox = (w-k*du)/2-x*k, oy = (h+k*dv)/2+y*k;
  return {w,h,k,xy:([u,v]) => [ox+k*u,oy-k*v], point:(x,y) => [(x-ox)/k,(oy-y)/k]};
}

function trace(c,pts,loop=true) {
  c.beginPath();
  c.moveTo(...pts[0]);
  for (const p of pts.slice(1)) c.lineTo(...p);
  if (loop) c.closePath();
}

function paint(canvas,texture,view,state,mode,id,faces) {
  const {w,h,k,xy} = view;
  if (!w || !h) return;
  const ratio = Math.min(3,window.devicePixelRatio || 1);
  if (canvas.width!==Math.round(w*ratio)) canvas.width = Math.round(w*ratio);
  if (canvas.height!==Math.round(h*ratio)) canvas.height = Math.round(h*ratio);
  const c = canvas.getContext('2d');
  c.setTransform(ratio,0,0,ratio,0,0);
  c.clearRect(0,0,w,h);
  const [x,y] = xy([0,1]);
  c.drawImage(texture,x,y,k,k);
  c.strokeStyle = '#8c96ab';
  c.lineWidth = 1;
  c.strokeRect(x,y,k,k);
  const points = state.uv.flat().map(xy);
  const stroke = (color,width) => {
    c.strokeStyle = '#102133ed';
    c.lineWidth = width+2;
    c.stroke();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  const active = '#8be8ff', pair = '#ffbe66';
  c.lineJoin = c.lineCap = 'round';
  for (const [f,quad] of state.uv.entries()) {
    trace(c,quad.map(xy));
    c.fillStyle = faces.includes(f) ? '#64ceff12' : '#0c142b45';
    c.fill();
  }
  for (const [i,p] of points.entries()) {
    const shared = joined(state,i);
    if (shared && mates[i]<i) continue;
    trace(c,[p,points[next(i)]],false);
    if (shared) c.setLineDash([5,4]);
    stroke(faces.includes(panelOf(i)) ? active : '#fffdf4',faces.includes(panelOf(i)) ? 2 : 1);
    c.setLineDash([]);
  }
  if (mode==='edge') {
    if (!joined(state,id)) {
      trace(c,[points[mates[id]],points[next(mates[id])]],false);
      stroke(pair,3.5);
    }
    trace(c,[points[id],points[next(id)]],false);
    stroke(active,4);
  }
  const selected = selection(state,mode,id);
  points.forEach(([u,v],i) => {
    const strong = mode==='vertex' && selected.includes(i);
    c.beginPath();
    c.arc(u,v,strong?6:mode==='vertex'?4:2.6,0,Math.PI*2);
    c.fillStyle = strong ? active : '#fff';
    c.fill();
    c.strokeStyle = '#15243a';
    c.lineWidth = 1.5;
    c.stroke();
  });
}

function exportPNG(state,size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d');
  c.lineWidth = 2;
  c.strokeStyle = '#15243a';
  for (const q of state.uv) {
    trace(c,q.map(([u,v]) => [u*size,(1-v)*size]));
    c.stroke();
  }
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'Mocha-UV-'+size+'.png';
  a.click();
}

export function mountEditor({pane,controls,texture,onChange}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'uve-canvas';
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label','가방 UV 편집. 아래에서 면을 고르고 방향키로 움직일 수 있어요.');
  pane.classList.add('uve-pane');
  pane.append(canvas);
  const ui = document.createElement('div');
  ui.className = 'uve';
  ui.innerHTML = html;
  controls.append(ui);
  const size = texture.width;
  const field = key => ui.querySelector('#uve-'+key);
  const action = key => ui.querySelector(`[data-uve-action="${key}"]`);
  const message = text => { field('status').textContent = text; };
  const previous = [], future = [];
  let id = 1, mode = 'island', tool = 'move';
  let state = initialLayout(), drag = null, view;
  const faces = () => mode==='island' ? island(state,panelOf(id)) : [panelOf(id)];
  const ids = () => selection(state,mode,id);
  field('store').textContent = '편집 결과는 이 브라우저에 저장되며 원본 모델은 바뀌지 않아요. 0–1 안에 놓인 UV 선을 투명한 PNG로 저장할 수 있어요.';
  const noSave = () => { field('store').textContent = '브라우저 저장소를 사용할 수 없어요. 페이지를 떠나면 작업이 사라집니다.'; };
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (validLayout(saved)) state = saved;
  } catch { noSave(); }

  function refresh() {
    view = drag?.view ?? frame(canvas,state.uv);
    paint(canvas,texture,view,state,mode,id,faces());
  }
  function draw() {
    refresh();
    const f = panelOf(id);
    const {count,density,stretch,collisions,outside} = measure(state,f);
    field('count').textContent = count;
    field('density').textContent = density.toFixed(2)+'×';
    field('stretch').textContent = stretch.toFixed(2)+'×';
    const warnings = [];
    if (outside.length) warnings.push('0–1 밖에 있는 면이 '+outside.length+'개예요. PNG로 저장하기 전에 안으로 옮겨 주세요.');
    if (collisions.length) {
      const [i,j] = collisions[0];
      warnings.push(`겹친 면 ${collisions.length}쌍 (${panels[i].label} · ${panels[j].label}${collisions.length>1 ? ' 외' : ''}) ${island(state,i).includes(j)?'변을 잘라 두 면을 분리해 보세요.':'자동 배치로 조각을 분리해 보세요.'}`);
    }
    field('warning').textContent = warnings.join(' ');
    field('warning').hidden = !warnings.length;
    action('export').disabled = !!outside.length;
    action('undo').disabled = !previous.length;
    action('redo').disabled = !future.length;
    onChange({uv:state.uv,faces:faces()});
  }

  function render() {
    const f = panelOf(id), other = panelOf(mates[id]);
    for (const b of ui.querySelectorAll('[data-uve-select]')) b.setAttribute('aria-pressed',b.dataset.uveSelect===mode);
    for (const b of ui.querySelectorAll('[data-uve-tool]')) {
      b.setAttribute('aria-pressed',b.dataset.uveTool===tool);
      b.disabled = mode==='vertex' && b.dataset.uveTool!=='move';
    }
    for (const row of ui.querySelectorAll('[data-uve-when]')) {
      row.hidden = ![mode,tool].includes(row.dataset.uveWhen);
    }
    field('face').value = f;
    field('part').hidden = !['edge','vertex'].includes(mode);
    if (!field('part').hidden) {
      if (field('part').dataset.mode!==mode) {
        field('part').innerHTML = options(mode==='vertex' ? pointNames : edgeNames);
        field('part').dataset.mode = mode;
      }
      field('part').value = id%4;
    }
    action('cut').disabled = !joined(state,id);
    action('stitch').disabled = island(state,f).includes(other);
    const mate = panels[other].label+'의 '+edgeNames[mates[id]%4];
    const edgeTip = joined(state,id) ? `이 변은 ${mate}과 붙어 있어요. 자른 뒤 조각을 옮겨 보세요.`
      : action('stitch').disabled ? '한 조각 안의 변이에요. 먼저 다른 변을 잘라야 붙일 수 있어요.'
      : `하늘색 변과 주황색 변(${mate})을 붙일 수 있어요.`;
    field('unit').textContent = {move:'한 번에 1 px',rotate:'양수는 반시계 방향',scale:'선택 영역의 중심 기준'}[tool];
    field('hint').textContent = {
      move:{island:'UV에서 조각을 끌어 보세요. 가방이 읽는 그림의 위치가 달라져요.',face:'면을 끌어 보세요. 붙어 있는 이웃 면도 함께 변해요.',edge:edgeTip,vertex:'모서리의 점을 끌어 보세요. 같은 점을 공유하는 모든 면이 함께 변해요.'}[mode],
      rotate:'UV에서 좌우로 밀어 회전하세요. 왼쪽으로 밀면 반시계 방향으로 돌아가요.',
      scale:'UV에서 좌우로 밀어 크기를 바꿔 보세요. 오른쪽으로 밀면 선택 영역이 커져요.',
    }[tool];
    canvas.dataset.tool = tool;
    field('pack-note').textContent = `${size} × ${size} 기준이에요. 밀도는 조각별 평균을 맞추고, 자동 배치는 조각 사이에 선택한 간격 이상을 남깁니다.`;
    draw();
  }

  function store() {
    try { localStorage.setItem(saveKey,JSON.stringify(state)); } catch { noSave(); }
  }
  function commit(before,after,text) {
    const afterCoords = after.uv.flat(2);
    if (!validLayout(after)) {
      state = before;
      message('면이 접히거나 너무 크게 변해요. 조금만 움직여 보세요.');
    } else if (before.links.length === after.links.length &&
      before.uv.flat(2).every((n,i) => Math.abs(n-afterCoords[i]) < 1e-10)) {
      state = before;
      message('이미 같은 상태예요.');
    } else {
      previous.push(before);
      if (previous.length>50) previous.shift();
      future.length = 0;
      state = after;
      store();
      message(text);
    }
    render();
  }
  function cancelDrag() {
    if (!drag) return;
    state = drag.initial;
    drag = null;
    render();
  }
  function restore(source,target) {
    if (!source.length) return;
    target.push(state);
    state = source.pop();
    store();
    message(source===previous?'한 단계 취소했어요.':'한 단계 다시 실행했어요.');
    render();
  }
  function run(name,step=1) {
    cancelDrag();
    const update = (result,msg) => commit(state,result,msg);
    const shift = step/size;
    const spin = Math.PI/180;
    const delta = {
      left:{dx:-shift},right:{dx:shift},down:{dy:-shift},up:{dy:shift},
      cw90:{angle:-90*spin},cw:{angle:-5*spin},ccw:{angle:5*spin},ccw90:{angle:90*spin},
      half:{scale:.5},shrink:{scale:.95},grow:{scale:1.05},double:{scale:2},
    }[name];
    const gap = Number(field('gap').value);
    if (delta) {
      const text = delta.angle ? Math.round(delta.angle/spin)+'° 회전' :
        delta.scale ? delta.scale+'배로 크기 변경' : step+' px 이동';
      return update(transform(state,ids(),delta),text);
    }
    switch (name) {
      case 'undo': return restore(previous,future);
      case 'redo': return restore(future,previous);
      case 'export': return exportPNG(state,size);
      case 'cut': return update(cut(state,id),'변을 잘랐어요. 조각 모드에서 따로 움직여 보세요.');
      case 'stitch': return update(stitch(state,id),'두 조각을 붙였어요. 점선은 연결된 변이에요.');
      case 'horizontal': case 'vertical': return update(align(state,id,name==='vertical'),'이 변을 기준으로 조각을 돌렸어요.');
      case 'straighten': return update(straighten(state,panelOf(id)),'기준 면을 원래 비율의 직사각형으로 폈어요.');
      case 'relax': return update(relax(state,panelOf(id)),'연결된 면의 크기와 모양을 함께 조정했어요.');
      case 'density': return update(equalize(state),'조각별 평균 밀도를 맞췄어요.');
      case 'pack': return update(pack(state,gap/size),'조각 사이에 '+gap+' px 이상 남겼어요.');
      case 'snap': return update(snap(state,ids(),size),'선택한 점을 가장 가까운 픽셀 경계로 옮겼어요.');
    }
  }

  function choose(index) {
    cancelDrag();
    id = index;
    message('');
    render();
  }
  ui.addEventListener('click',e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const {uveSelect,uveTool,uveAction} = b.dataset;
    if (uveAction) return run(uveAction);
    if (uveSelect==='edge' && (mode==='island'||mode==='face')) id=panelOf(id)*4+1;
    mode = uveSelect ?? mode;
    tool = mode==='vertex' ? 'move' : uveTool ?? tool;
    choose(id);
  });
  field('face').addEventListener('change',e => choose(Number(e.target.value)*4+id%4));
  field('part').addEventListener('change',e => choose(panelOf(id)*4+Number(e.target.value)));
  function key(e) {
    if (e.key==='Escape') { cancelDrag(); return; }
    if (e.target.tagName==='SELECT' || e.altKey) return;
    const k = e.key.toLowerCase();
    let cmd;
    if (e.metaKey || e.ctrlKey) {
      if (k==='z') cmd = e.shiftKey ? 'redo':'undo';
      if (k==='y') cmd = 'redo';
    } else if (k.startsWith('arrow')) cmd = k.slice(5);
    if (cmd) { e.preventDefault(); run(cmd,e.shiftKey?8:1); }
  }
  ui.addEventListener('keydown',key);
  canvas.addEventListener('keydown',key);
  canvas.addEventListener('pointerdown',e => {
    if (drag || e.button!==0 || !e.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    const point = view.point(e.clientX-rect.left,e.clientY-rect.top);
    const target = hit(state,mode,id,point,(e.pointerType==='touch'?19:11)/view.k);
    canvas.focus({preventScroll:true});
    if (target===null) {
      message(mode==='vertex'?'모서리의 점을 선택하세요.':mode==='edge'?'조각의 변을 선택하세요.':'조각 안쪽을 선택하세요.');
      return;
    }
    choose(target);
    canvas.setPointerCapture(e.pointerId);
    drag = {initial:state,view,ids:ids(),x:e.clientX,y:e.clientY,pointer:e.pointerId};
  });
  canvas.addEventListener('pointermove',e => {
    if (drag?.pointer!==e.pointerId) return;
    const x = e.clientX-drag.x, y = drag.y-e.clientY;
    if (!drag.moved && Math.hypot(x,y)<3) return;
    drag.moved = true;
    const dx = x/drag.view.k, dy = y/drag.view.k;
    const change = {move:{dx,dy},rotate:{angle:-dx*Math.PI*2},scale:{scale:Math.pow(2,dx*2)}}[tool];
    const proposed = transform(drag.initial,drag.ids,change);
    if (!validLayout(proposed)) { message('면이 접히지 않도록 조금만 움직여 주세요.'); return; }
    state = proposed;
    drag.note = {
      move:`U ${Math.round(dx*size)} px · V ${Math.round(dy*size)} px 이동`,
      rotate:Math.round(-dx*360)+'° 회전',
      scale:change.scale?.toFixed(2)+'배로 크기 변경',
    }[tool];
    message(drag.note);
    draw();
  });
  canvas.addEventListener('pointerup',e => {
    if (drag?.pointer!==e.pointerId) return;
    const done = drag;
    drag = null;
    if (done.moved) commit(done.initial,state,done.note);
  });
  canvas.addEventListener('lostpointercapture',e => {
    if (drag?.pointer===e.pointerId) cancelDrag();
  });
  const observer = new ResizeObserver(refresh);
  observer.observe(canvas);
  render();
  return {
    refresh,
    reset() { cancelDrag(); id=1; mode='island'; tool='move'; commit(state,initialLayout(),'처음 배치로 돌아왔어요.'); },
    selectExampleEdge() {
      mode='edge'; tool='move';
      choose(4); // Back panel's lower edge joins the bottom without initial overlap.
      message(joined(state,4)?'이 변은 이미 붙어 있어요. 자르기를 눌러 보세요.':'아래의 붙이기를 누르고 조각 수를 확인하세요.');
    },
    pick(f,x=.5,y=.5) {
      if (!panels[f]) return;
      const d = [y,1-x,1-y,x];
      let offset = 0;
      if (mode==='vertex') offset = y<.5 ? (x<.5?0:1) : (x<.5?3:2);
      if (mode==='edge') offset = d.indexOf(Math.min(...d));
      choose(f*4+offset);
    },
    destroy() { observer.disconnect(); canvas.remove(); ui.remove(); pane.classList.remove('uve-pane'); },
  };
}
