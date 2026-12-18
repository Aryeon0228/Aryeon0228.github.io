// The diagrams share a camera-independent 2D overlay. Only the backing buffer
// uses device pixels. Pointer coordinates and annotations stay in CSS pixels.
const TAU = 2 * Math.PI;
const rad = Math.PI / 180;
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const fmt = x => (Math.abs(x) < .005 ? 0 : x).toFixed(2);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const channel = v => Math.round(255 * (v <= .0031308 ? 12.92*v : 1.055*v**(1/2.4)-.055));
const ramp = Uint8Array.from({length:4097}, (_, i) => channel(i/4096));
const encode = v => ramp[Math.round(4096 * clamp(v))];
const hex = rgb => '#' + rgb.map(v => encode(v).toString(16).padStart(2,'0')).join('').toUpperCase();

function segment(name, labels) {
  return '<div class="sd-seg" role="group" aria-label="'+name+'">' +
    labels.map((s, i) => '<button type="button" data-sd="'+i+'">'+s+'</button>').join('') +
    '</div>';
}
function press(group, value) {
  for (const b of group.children) b.setAttribute('aria-pressed', String(+b.dataset.sd === value));
}
function slider(name, min, max, step = 1) {
  return '<label class="sd-range"><span>'+name+'</span><span class="sd-value"></span>' +
    '<input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
}
function setRange(input, value, label) {
  input.value = value;
  input.previousElementSibling.textContent = label;
  input.setAttribute('aria-valuetext', label);
}
function disc(ctx, [x, y], radius, fill, border = '', width = 1) {
  ctx.beginPath();
  ctx.arc(x,y,radius,0,TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function line(ctx, points, stroke, width = 1, dash = []) {
  ctx.beginPath();
  for (const p of points) ctx.lineTo(...p);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}
function label(ctx, point, text, color, size = 14) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 '+size+'px "IBM Plex Sans", "IBM Plex Sans KR", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(text, point[0], point[1]+.5);
}

// Isolated mount, including drag capture, key-accessible controls, resize and teardown.
function setup(host, description, modes, controls, hint) {
  const root = document.createElement('div');
  root.className = 'sd-wrap';
  root.innerHTML = '<div class="sd-main"><div class="sd-scene">' +
    '<canvas role="img" aria-label="'+description+'"></canvas><div class="sd-view">'+
    segment('표시 방식', modes)+'</div></div><p class="sd-help">'+hint+'</p></div>' +
    '<div class="sd-controls">'+controls+'<div class="sd-explain"><p></p><code></code></div></div>';
  host.replaceChildren(root);
  const find = selector => root.querySelector(selector);
  const canvas = find('canvas');
  const ctx = canvas.getContext('2d');
  const controller = new AbortController();
  const bind = (el, ev, fn) => el.addEventListener(ev, fn, {signal:controller.signal});
  let onDraw = () => {}, frame = 0;
  function update() {
    if (frame || controller.signal.aborted) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(width * scale), h = Math.round(height * scale);
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
      ctx.clearRect(0,0,width,height);
      onDraw(ctx,width,height);
    });
  }
  const observer = new ResizeObserver(update);
  observer.observe(canvas);
  document.fonts?.ready.then(update);
  function controlsFor(group, fn) {
    bind(group, 'click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      fn(+button.dataset.sd);
      update();
    });
  }
  function run(draw, dragStart, dragMove, reset) {
    let active;
    const pos = e => {
      const box = canvas.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    bind(canvas, 'pointerdown', e => {
      if (active !== undefined || e.button !== 0) return;
      active = e.pointerId;
      canvas.setPointerCapture(active);
      dragStart(pos(e));
      update();
    });
    bind(canvas, 'pointermove', e => {
      if (active !== e.pointerId) return;
      dragMove(pos(e));
      update();
    });
    bind(canvas, 'lostpointercapture', () => { active = undefined; });
    bind(find('.sd-reset'), 'click', () => { reset(); update(); });
    onDraw = draw;
    update();
    return () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.remove();
    };
  }
  return { find, bind, update, controlsFor, run, modes:find('.sd-view .sd-seg'),
    info:find('.sd-explain p'), code:find('.sd-explain code'), inputs:root.querySelectorAll('input') };
}

// In this flat example all clip-space w values are equal, so the ordinary
// screen-space barycentric weights are the perspective-correct weights too.
function area([a,b,c]) {
  return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
}
function weights(p, [a,b,c]) {
  const d = area([a,b,c]);
  return [area([p,b,c])/d, area([a,p,c])/d, area([a,b,p])/d];
}
function closest(p, triangle) {
  if (weights(p, triangle).every(v => v >= 0)) return p;
  const points = triangle.map((a, i) => {
    const b = triangle[(i+1)%3], dx = b[0]-a[0], dy = b[1]-a[1];
    const t = clamp(((p[0]-a[0])*dx + (p[1]-a[1])*dy)/(dx*dx + dy*dy));
    return [a[0]+t*dx,a[1]+t*dy];
  });
  return points.sort((a,b) => distance(a,p)-distance(b,p))[0];
}
// Cache a linear RGB ramp in barycentric coordinates. An affine map places
// the ramp on the three vertices and the canvas clips its edges smoothly.
function makeRamp(invert) {
  const ramp = document.createElement('canvas');
  const size = ramp.width = ramp.height = 1024;
  const ctx = ramp.getContext('2d');
  const img = ctx.createImageData(size,size);
  const bytes = img.data;
  for (let y=0; y<size; y++) {
    for (let x=0; x<size; x++) {
      const i = (y*size+x)*4;
      const g = (x+.5)/size, b = (y+.5)/size;
      bytes[i] = encode(invert ? g+b : 1-g-b);
      bytes[i+1] = encode(invert ? 1-g : g);
      bytes[i+2] = encode(invert ? 1-b : b);
      bytes[i+3] = 255;
    }
  }
  ctx.putImageData(img,0,0);
  return ramp;
}
function fillTriangle(ctx, [a,b,c], image) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.lineTo(...b);
  ctx.lineTo(...c);
  ctx.clip();
  ctx.transform(b[0]-a[0], b[1]-a[1], c[0]-a[0], c[1]-a[1], ...a);
  ctx.drawImage(image,0,0,1,1);
  ctx.restore();
}
const vertexColors = ['#ff6266','#6bee99','#749eff'];
const vertexNames = ['A','B','C'];

export function mountTriangle(container) {
  const ui = setup(container, '세 꼭짓점과 삼각형 안의 색이 섞이는 지점 P', ['꼭짓점','보간','색 반전'],
    '<div class="sd-row"><strong class="sd-caption"></strong><button type="button" class="sd-reset">초기화 ↺</button></div>' +
    '<div class="sd-sample"><span></span><div><output></output><div class="sd-muted sd-value"></div></div></div>' +
    '<div class="sd-bars">'+['빨강','초록','파랑'].map((name,i) =>
      '<div style="--tone:'+vertexColors[i]+'"><span>'+vertexNames[i]+' · '+name+'</span><i><b></b></i><span class="sd-value"></span></div>'
    ).join('')+'</div>' +
    '<div class="sd-choose">'+segment('움직일 점',['A','B','C','P'])+'</div>'+
    slider('가로 X',0,1,.01)+slider('세로 Y',0,1,.01),
    '삼각형 안을 눌러 P의 색을 확인하세요. A, B, C를 끌면 삼각형의 모양이 바뀌어요.');
  const {find,inputs} = ui;
  const select = find('.sd-choose .sd-seg');
  const textures = [];
  let corners, probe, phase, point;
  let toScreen, toModel;
  function reset() {
    corners = [[.49,.94],[.08,.09],[.92,.09]];
    probe = [.57,.36];
    phase = 1;
    point = 3;
  }
  reset();
  function move(p) {
    if (point === 3) {
      probe = closest(p,corners);
    } else {
      const start = corners[point];
      const before = area(corners);
      corners[point] = p;
      // Leave a safety margin so a vertex cannot collapse or invert the face.
      const after = area(corners);
      if (after < .075) {
        const limit = (before-.075)/(before-after);
        corners[point] = p.map((x,i) => start[i]+limit*(x-start[i]));
      }
      probe = closest(probe,corners);
    }
  }
  for (const [axis,input] of inputs.entries()) {
    ui.bind(input, 'input', () => {
      const p = [...(corners[point] || probe)];
      p[axis] = +input.value;
      move(p);
      ui.update();
    });
  }
  ui.controlsFor(ui.modes, i => {
    phase = i;
    if (!phase && point === 3) point = 0;
    if (phase) point = 3;
  });
  ui.controlsFor(select, i => { point=i; });
  function render(ctx,w,h) {
    const padding = w<450 ? 22 : 30;
    const fieldW = Math.min(w-2*padding, (h-2*padding)*1.58);
    const fieldH = h-2*padding;
    const left = (w-fieldW)/2;
    toScreen = ([x,y]) => [left+x*fieldW,h-padding-y*fieldH];
    toModel = ([x,y]) => [clamp((x-left)/fieldW),clamp((h-padding-y)/fieldH)];
    const tri = corners.map(toScreen), center = toScreen(probe);
    for (let i=0; i<=10; i++) {
      const stroke = i%5 ? '#a1c1f514' : '#a1c1f532';
      line(ctx, [toScreen([i/10,0]), toScreen([i/10,1])], stroke);
      line(ctx, [toScreen([0,i/10]), toScreen([1,i/10])], stroke);
    }
    const ratios = weights(probe,corners).map(x => clamp(x));
    const rgb = phase ? ratios.map(x => phase===2 ? 1-x : x) : [0,1,2].map(i => +(i===point));
    if (phase) fillTriangle(ctx,tri,textures[phase] ??= makeRamp(phase===2));
    line(ctx, [...tri,tri[0]], '#ffffffaa',1.25);
    if (phase) {
      for (const p of tri) line(ctx,[p,center],'#161824aa',1.2,[4,4]);
    }
    tri.forEach((p,i) => {
      if (point === i) disc(ctx,p,18,'#09102299','#fff',1.5);
      disc(ctx,p,13,vertexColors[i],'#111927',1.5);
      label(ctx,p,vertexNames[i],'#080e17',15);
    });
    if (phase) {
      const collision = tri.find(p => distance(p,center)<22);
      if (collision) {
        disc(ctx,collision,17,'#0000','#111726',4);
        disc(ctx,collision,17,'#0000','#fff',2);
        disc(ctx,center,2.5,'white','#111726');
      } else {
        disc(ctx,center,10,hex(rgb),'#141726',5);
        disc(ctx,center,10,'#0000','#fff',2);
      }
      const labelPos = [[22,-22],[-22,-22],[22,22],[-22,22]]
        .map(([x,y])=>[center[0]+x,center[1]+y])
        .find(([x,y])=>x>13&&x<w-13&&y>13&&y<h-13&&tri.every(p=>distance(p,[x,y])>28));
      if (labelPos) {
        disc(ctx,labelPos,11,'#101726ee',point===3?'white':'#cad6f0aa');
        label(ctx,labelPos,'P','white');
      }
    }
    find('.sd-help').textContent = phase
      ? '삼각형 안을 눌러 P의 색을 확인하세요. A, B, C를 끌면 삼각형의 모양이 바뀌어요.'
      : 'A, B, C를 움직여 보세요. 오른쪽으로 갈수록 X가, 위로 갈수록 Y가 커져요.';
    press(ui.modes,phase);
    press(select,point);
    select.children[3].disabled = !phase;
    find('.sd-caption').textContent = phase ? 'P에서 나온 색' : vertexNames[point]+'에 지정한 색';
    find('.sd-sample > span').style.backgroundColor = hex(rgb);
    find('.sd-sample output').textContent = 'RGB ('+rgb.map(fmt).join(', ')+')';
    find('.sd-sample .sd-value').textContent = hex(rgb)+' · sRGB';
    Array.from(find('.sd-bars').children).forEach((el,i)=>{
      el.querySelector('i').hidden = !phase;
      el.querySelector('b').style.width = ratios[i]*100+'%';
      el.querySelector('.sd-value').textContent = phase ? fmt(ratios[i]) :
        '('+corners[i].map(fmt).join(', ')+')';
    });
    const p = corners[point] || probe;
    inputs.forEach((el,i)=>setRange(el,p[i],fmt(p[i])));
    ui.info.textContent = [
      '정점 셰이더는 각 점의 위치와 다음 단계로 보낼 값을 정해요. 여기서는 세 점에 빨강, 초록, 파랑을 하나씩 지정했어요.',
      'P를 한 꼭짓점 쪽으로 옮기면 그 색의 비율이 커져요. 세 비율의 합은 1이에요. 위 RGB는 선형 값이고, 화면에는 sRGB로 바꿔 표시해요.',
      '막대는 보간한 색의 비율이에요. 프래그먼트 셰이더에서 1 − RGB를 계산하면 P의 색이 반전돼요. 꼭짓점 색은 그대로예요.'
    ][phase];
    ui.code.textContent = ['vColor = aColor;', 'rgb = vColor;', 'rgb = 1.0 - vColor;'][phase];
  }
  const drag = p => { if (toModel) move(toModel(p)); };
  return ui.run(render,p=>{
    if (!toScreen) return;
    const d = corners.map(v=>distance(toScreen(v),p));
    const near = Math.min(...d);
    if (near<=21 && !(phase && point===3 && distance(toScreen(probe),p)<near)) point=d.indexOf(near);
    else if (phase) { point=3; drag(p); }
  },drag,reset);
}

// The surface point and all four directions are in the XZ plane. The side
// view looks along Y, so lengths and angles in this plane are not distorted.
// The orthographic camera looks along -Z. Its view vector V is always +Z.
const tones = {N:'#79ceff', L:'#ffd078', V:'#84efbe', R:'#e1a5ff'};
function sphere(ctx, layer, center, radius, light, front, specular) {
  const scale = ctx.getTransform().a;
  const r = Math.max(1, Math.round(radius * scale));
  const img = ctx.createImageData(2*r,2*r), data = img.data;
  const lx = Math.sin(light), lz = Math.cos(light);
  for (let j = 0; j < 2*r; j++) {
    const up = (r-j-.5)/r;
    for (let i = 0; i < 2*r; i++) {
      const x = (i-r+.5)/r;
      const q = x*x + up*up;
      if (q>1) continue;
      const depth = Math.sqrt(1-q);
      const z = front ? depth : up;
      const nl = Math.max(0, x*lx + z*lz);
      // A faint ambient term keeps the outline legible on the unlit side.
      const sky = .024 + .015 * up;
      const rim = (1-depth)**3;
      const glint = front && specular && nl>0 ? Math.max(2*nl*z-lz,0)**32 : 0;
      const n = (j*2*r+i)*4;
      data[n] = encode(sky*.75 + nl*.35 + rim*.18 + glint*.98);
      data[n+1] = encode(sky*1.4 + nl*.57 + rim*.32 + glint*.93);
      data[n+2] = encode(sky*3.1 + nl*.86 + rim*.46 + glint*.88);
      data[n+3] = Math.round(255 * clamp((1-q)*r/2));
    }
  }
  // Preserve the background outside the sphere's transparent silhouette.
  if (layer.width !== 2*r) layer.width = layer.height = 2*r;
  layer.getContext('2d').putImageData(img,0,0);
  ctx.drawImage(layer,center[0]-radius,center[1]-radius,2*radius,2*radius);
}
function ray(origin, angle, radius) {
  return [origin[0]+Math.sin(angle)*radius,origin[1]-Math.cos(angle)*radius];
}
function arrow(ctx, p, angle, size, color, hidden) {
  const end = ray(p,angle,size);
  line(ctx,[p,end],'#0a1228bb',4.5);
  line(ctx,[p,end],color,2.25,hidden?[5,4]:[]);
  const tip = [ray(end,angle+2.65,9), end, ray(end,angle-2.65,9)];
  line(ctx,tip,color,2.25);
}
// Arrange the labels around the point without touching the vector directions.
// Cut the circle at its largest gap, then pool adjacent labels into clusters
// until their centres are at least 27 CSS pixels apart on the guide ring.
function arrange(entries, radius) {
  const gap = 2 * Math.asin(Math.min(1, 13.5 / radius));
  const tags = entries.map(([key,a])=>({key,a:(a+TAU)%TAU})).sort((u,v)=>u.a-v.a);
  let cut=0, widest=TAU+tags[0].a-tags.at(-1).a;
  for (let i=1; i<tags.length; i++) {
    const space = tags[i].a-tags[i-1].a;
    if (space>widest) { cut=i; widest=space; }
  }
  for (const tag of tags.splice(0,cut)) { tag.a+=TAU; tags.push(tag); }
  const clusters=[];
  for (const [i,tag] of tags.entries()) {
    clusters.push({sum:tag.a-i*gap,size:1});
    while (clusters.length>1) {
      const first = clusters.at(-2), second = clusters.at(-1);
      if (first.sum/first.size <= second.sum/second.size) break;
      first.sum+=second.sum;
      first.size+=second.size;
      clusters.pop();
    }
  }
  let i=0;
  for (const {sum,size} of clusters) {
    for (let j=0; j<size; j++,i++) tags[i].angle = sum/size+i*gap;
  }
  return tags;
}
function drawArrows(ctx, p, radius, w,h, n,l,lit) {
  const entries = lit ? [['V',0],['R',2*n-l],['N',n],['L',l]] : [['V',0],['N',n],['L',l]];
  const length = Math.min(radius*.96+14, Math.min(p[0], p[1], w-p[0], h-p[1])-15);
  const tags = arrange(entries,length);
  for (const {key,a,angle} of tags) {
    if (Math.abs(a-angle)>.01) line(ctx,[ray(p,a,length-13),ray(p,angle,length)],tones[key]+'90',1);
  }
  for (const {key,a} of tags) {
    const together = tags.some(t=>t.key!==key && Math.cos(t.a-a) > .999999);
    arrow(ctx,p,a,length-16,together ? '#f2f5ff' : tones[key],!lit && key==='L');
  }
  let lamp;
  for (const {key,angle} of tags) {
    const pos = ray(p,angle,length);
    disc(ctx,pos,11.5,'#111826',tones[key],1.5);
    label(ctx,pos,key,tones[key]);
    if (key==='L') lamp=pos;
  }
  return lamp;
}
export function mountVectors(container) {
  const ui = setup(container,'구 위의 표면점과 빛, 법선, 시선, 반사 방향', ['옆에서 보기','카메라로 보기'],
    '<div class="sd-row"><strong>빛과 표면의 각도</strong><button type="button" class="sd-reset">초기화 ↺</button></div>'+
    '<div class="sd-reads"><div><span>사잇각</span><output></output></div><div><span>내적 N · L</span><output></output></div>' +
    '<div><span>확산 계수</span><output></output></div></div>' +
    slider('빛의 방향 L',-180,180)+slider('표면 위치',-80,80)+
    '<div class="sd-choose">'+segment('빛을 비추는 방향',['정면 입사','스치는 빛','정반사'])+'</div>' +
    '<div class="sd-row sd-gloss"><label><input type="checkbox" checked> 하이라이트</label><span class="sd-value"></span></div>',
    '흰 점을 끌어 표면 위치를 바꾸고, 노란 L을 돌려 빛의 방향을 바꿔 보세요.');
  const {find,inputs} = ui;
  const [lamp, surface, gloss] = inputs;
  const select = find('.sd-choose .sd-seg');
  const key = document.createElement('div');
  key.className='sd-legend';
  const labels = [['N','법선'],['L','광원'],['V','카메라'],['R','반사']].map(([letter,name])=>
    '<span><b style="color:'+tones[letter]+'">'+letter+'</b>'+name+'</span>').join('');
  find('canvas').after(key);
  const values = Array.from(find('.sd-reads').querySelectorAll('output'));
  const layer = document.createElement('canvas');
  let normal, light, front, point, center, radius, lampPos, draggingLight;
  function reset() {
    normal = 20;
    light = -30;
    gloss.checked = true;
    front = false;
  }
  reset();
  ui.controlsFor(ui.modes,i=>{front = i===1;});
  ui.controlsFor(select,i=>{
    light = [normal,normal+(normal>0?-90:90),2*normal][i];
    if (i===2) {
      gloss.checked = true;
      front = true;
    }
  });
  ui.bind(gloss,'change',()=>{ front = true; ui.update(); });
  ui.bind(lamp,'input',()=>{light = +lamp.value; ui.update();});
  ui.bind(surface,'input',()=>{normal = +surface.value; ui.update();});
  function render(ctx,w,h) {
    const n = normal*rad, l = light*rad;
    const nl = Math.cos(n-l), lit = nl > 1e-7;
    const incidence = Math.round(Math.acos(clamp(nl,-1,1))/rad);
    const rv = Math.cos(2*n-l);
    const shine = lit && gloss.checked ? Math.max(rv,0)**32 : 0;
    radius = front ? Math.min(w*.365,h*.395) : Math.min(w*.208,h*.265);
    center = [w*.5,h*(front ? .5 : .627)];
    point = front ? [center[0]+radius*Math.sin(n),center[1]] : ray(center,n,radius);
    const [cx,cy] = center;
    const glow = ctx.createRadialGradient(cx,cy,.6*radius,cx,cy,radius*1.58);
    glow.addColorStop(0,'#86aff632');
    glow.addColorStop(1,'#86aff600');
    disc(ctx,center,1.58*radius,glow);
    ctx.save();
    ctx.translate(cx,cy);
    for (let i=0; i<120; i++) {
      const a = i*TAU/120;
      line(ctx,[ray([0,0],a,radius+5),ray([0,0],a,radius+(i%10?8:13))],i%10?'#adc1ef55':'#adc1efaa',1);
    }
    ctx.restore();
    sphere(ctx,layer,center,radius,l,front,gloss.checked);
    if (front) {
      line(ctx,[[cx-radius,cy],[cx+radius,cy]],'#08143299',1,[4,4]);
      line(ctx,[[cx-radius,cy+1],[cx+radius,cy+1]],'#ecf4ff99',1,[4,4]);
      lampPos = ray(center,l,radius+17);
      disc(ctx,lampPos,11.5,'#111826',tones.L,1.5);
      label(ctx,lampPos,'L',tones.L);
    } else {
      line(ctx,[center,point],'#0e1937a8',3,[4,4]);
      line(ctx,[center,point],tones.N,1.2,[4,4]);
      disc(ctx,center,3,'#f4f8ff','#193254');
      const a = Math.atan2(Math.sin(l-n),Math.cos(l-n));
      ctx.beginPath();
      ctx.arc(...point,Math.min(30,radius*.29),n-Math.PI/2,n+a-Math.PI/2,a<0);
      ctx.strokeStyle = '#ffffff99';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      lampPos = drawArrows(ctx,point,radius,w,h,n,l,lit);
    }
    disc(ctx,point,6.5,'#fff','#101628',2.5);
    press(ui.modes,+front);
    press(select,light===normal?0:incidence===90?1:light===2*normal?2:-1);
    const legend = front ?
      '<span>반사 방향과 시선</span><span class="sd-value">R · V &nbsp;'+(lit ? fmt(rv) : '—')+'</span>' : labels;
    if (key.dataset.mode !== String(front) || front) {
      key.dataset.mode = String(front);
      key.innerHTML = legend;
    }
    setRange(lamp, light, light+'°');
    setRange(surface, normal, normal+'°');
    values[0].textContent = incidence+'°';
    values[1].textContent = fmt(nl);
    values[2].textContent = fmt(Math.max(nl,0));
    find('.sd-gloss .sd-value').textContent = '강도 '+fmt(shine);
    find('.sd-help').textContent = front
      ? '평행 투영 카메라에서는 시선 방향 V가 일정해요. 흰 점은 좌우로 움직여요. 노란 L은 옆에서 본 방향이에요.'
      : '흰 점을 끌어 표면 위치를 바꾸고, 노란 L을 돌려 빛의 방향을 바꿔 보세요.';
    ui.info.textContent = !lit ?
      '빛이 표면을 스치거나 뒤에서 와요. 내적이 0 이하면 이 점은 직접광을 받지 않아요. 구의 윤곽에는 약한 주변광을 더했어요.' :
      front ? (gloss.checked ? 'R과 V가 겹치면 이 점에서 가장 밝게 반짝여요. 빛의 방향을 살짝 바꿔 하이라이트를 움직여 보세요.' :
       '정반사 하이라이트를 껐어요. 표면이 광원을 향할수록 밝아지는 확산광에 주목하세요.') :
      incidence===0 ? '법선 N이 빛을 정면으로 향해요. 빛을 향하는 L과 반사 방향 R이 N과 일치해서 화살표가 겹쳐요.' :
      'N과 L은 길이가 1인 방향 벡터예요. 내적은 두 방향 사이 각도의 코사인이에요. 두 방향이 일치하면 확산 계수가 1이 돼요.';
    ui.code.textContent = front && gloss.checked && lit
      ? 'R = reflect(-L, N);\ns = max(dot(R, V), 0.0);\nspec = pow(s, 32.0);'
      : 'diffuse = max(dot(N, L), 0.0);';
  }
  function drag(p) {
    if (!point) return;
    const from = draggingLight && !front ? point : center;
    const angle = Math.round(Math.atan2(p[0]-from[0],from[1]-p[1])/rad);
    if (draggingLight) light=angle;
    else normal=clamp(front ? Math.round(Math.asin(clamp((p[0]-center[0])/radius,-1,1))/rad) : angle,-80,80);
  }
  return ui.run(render, p => {
    if (!point) return;
    draggingLight = distance(p,lampPos)<=23 || (distance(p,point)>22 && distance(p,center)>radius+5);
    if (distance(p,draggingLight?lampPos:point)>12) drag(p);
  },drag,reset);
}
