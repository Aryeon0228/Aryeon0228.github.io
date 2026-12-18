import {drawDecal} from './uv-case-art.mjs?v=fc7de642f478';
import {tasks} from './uv-repair-tasks.mjs?v=a5eff41b0666';

// Each drawing is centered in a 300-unit square. The left illustration is a
// fixed reference to the faulty UV, the right one uses the current controls.
const ink = '#3e3357', white = '#fffaf0', pink = [253,142,163], mint = [100,218,195];
const mix = t => 'rgb('+pink.map((n,i) => Math.round(n+t*(mint[i]-n))).join(',')+')';

function shape(c,path,color,stroke=null,w=3) {
  if (color) { c.fillStyle=color; c.fill(path); }
  if (stroke) { c.lineWidth=w; c.strokeStyle=stroke; c.stroke(path); }
}
function box(c,x,y,w,h,r,...colors) {
  const p = new Path2D();
  p.roundRect(x,y,w,h,r);
  shape(c,p,...colors);
}
function oval(c,x,y,rx,ry,...colors) {
  const p = new Path2D();
  p.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  shape(c,p,...colors);
}
function place(c,x,y,sx,sy,draw) {
  c.save(); c.translate(x,y); c.scale(sx,sy); draw(); c.restore();
}
function decal(c,name,x,y,k,ratio=1) {
  place(c,x,y,k*ratio,k,()=>drawDecal(c,name));
}
function gradient(c,a,b,y=-90,end=90) {
  const g = c.createLinearGradient(0,y,0,end);
  g.addColorStop(0,a);g.addColorStop(1,b);return g;
}

function portrait(c,{height}) {
  c.save();
  const clip = new Path2D();
  clip.roundRect(-134,-134,268,268,19);
  c.clip(clip);
  c.scale(1,height);
  for (let y=-7;y<=7;y++) for (let x=-5;x<=5;x++) {
    box(c,x*32,y*32,32,32,0,(x+y)%2 ? '#555575':'#424462');
  }
  decal(c,'astronaut',7,0,.85);
  c.restore();
}

function milk(c,{x,y}) {
  oval(c,0,121,85,9,'#14132665');
  box(c,-61,-119,122,28,7,'#ffa5be',ink);
  shape(c,new Path2D('M-60 -99 H60 L77 -61 H-77 Z'),gradient(c,'#ffb3c3','#ffeded',-99,-61),ink);
  box(c,-78,-65,156,181,11,gradient(c,'#fff8ee','#ffd5cb'),ink);
  box(c,-77,79,154,26,8,'#ff99b4',ink);
  box(c,-58,-48,116,115,26,'#fff9f2');
  place(c,0,8,x,y,()=>{
    shape(c,new Path2D('M-35 -10 C-39 -46 39 -46 35 -10 Q31 13 0 28 Q-31 13 -35 -10Z'),'#f37588','#a4445b');
    shape(c,new Path2D('M0 -30 Q-29 -45 -25 -30 L-14 -26 Q-34 -13 -6 -20 Q1 0 9 -20 Q38 -11 18 -27 Q38 -40 0 -30Z'),'#9bda99','#438663');
    for (const px of [-16,0,16]) oval(c,px,-6,2.4,4,'#ffeeb9');
    for (const px of [-8,8]) oval(c,px,8,2.4,4,'#ffeeb9');
    c.textBaseline='middle';c.textAlign='center';
    c.font='600 34px "IBM Plex Sans", sans-serif';c.fillStyle=ink;c.fillText('MILK',0,47);
  });
  for (const i of [-1,1]) { oval(c,53*i,-30,4,4,'#ffb1b3'); oval(c,60*i,23,6,6,'#ffc4bb'); }
}

function handle(c,{pixels}) {
  // Rasterize at the assigned texel width, then display without interpolation.
  const texture = document.createElement('canvas');
  texture.width=pixels; texture.height=pixels/2;
  const t = texture.getContext('2d');
  t.scale(pixels/224,pixels/224);
  t.translate(112,56);
  t.lineCap='round'; t.lineJoin='round';
  box(t,-98,-44,196,130,38,'#b2a1eb',ink,5);
  box(t,-66,-13,132,85,14,'#514b70',ink,4);
  for (let i=-2;i<=2;i++) decal(t,'star',i*25,-29,.145);
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(texture,-112,-77,224,112);
  c.restore();
  box(c,-132,19,264,98,24,gradient(c,'#fff0d6','#fcbe83',19,117),ink);
  box(c,-131,50,262,13,6,'#efa26c');
  for (const i of [-1,1]) {
    box(c,81*i-21,3,42,61,9,gradient(c,'#e2cdfa','#9280cd',3,64),ink);
    oval(c,81*i,37,10,10,'#f8cb7d',ink);
    oval(c,81*i-3,34,3,3,white);
  }
  decal(c,'star',0,63,.44);
}

function bleed(c,{ratio,padding}) {
  const s = 19;
  const start = -7*s;
  for (let j=0;j<14;j++) {
    const extended = j>=4 && j<4+padding*2;
    const color = mix(j>=4+padding ? 1:0);
    box(c,start+s*j,-59,s-1,35,2,color);
    if (extended) {
      for (let y=-55;y<=-33;y+=9) {
        shape(c,new Path2D(`M${start+s*j+3} ${y+4} l11 -6`),null,'#40294b55',2);
      }
    }
  }
  box(c,start+s-3,-64,s*5+5,45,5,null,white,4);
  shape(c,new Path2D(`M${start+3.5*s} -69 l-9 -16 h18 Z`),white);
  shape(c,new Path2D(`M${start+3.5*s} -13 Q-66 4 -22 13`),null,'#f9e9ffb8',3);
  oval(c,0,63,48,48,mix(ratio),white,4);
  oval(c,-14,47,10,9,'#fff7');
  oval(c,-22,63,4,4,'#fff7');
}

function globe(c,{width}) {
  const r = 111;
  oval(c,0,0,r+5,r+5,'#9bd9ff4d');
  oval(c,0,0,r,r,gradient(c,'#8bdffd','#3972cb'), '#ceeaff',3);
  c.save();
  const p = new Path2D(); p.arc(0,0,r,0,Math.PI*2); c.clip(p);
  // Orthographic graticule looking straight at the test point, 75° N.
  const lat0=75*Math.PI/180;
  function arc(f) {
    c.beginPath();
    let pen=false;
    for (let i=0;i<=180;i++) {
      const [lat,lon] = f(i/180);
      const x=Math.cos(lat)*Math.sin(lon), z=Math.cos(lat)*Math.cos(lon);
      const y=Math.cos(lat0)*Math.sin(lat)-Math.sin(lat0)*z;
      if (Math.sin(lat0)*Math.sin(lat)+Math.cos(lat0)*z<0) { pen=false;continue; }
      if (pen) c.lineTo(r*x,-r*y);else c.moveTo(r*x,-r*y);
      pen=true;
    }
    c.lineWidth=1.5;c.strokeStyle='#e0f3ff8c';c.stroke();
  }
  for(let i=0;i<12;i++) arc(t=>[(t-.5)*Math.PI,i*Math.PI/6]);
  for(let i=0;i<7;i++) arc(t=>[i*Math.PI/12,t*2*Math.PI]);
  c.restore();
  // Enlarged local sample, not a finite-area spherical decal.
  decal(c,'star',0,0,1.04,width);
}

function layout(c,{x,size,gap}) {
  const d=16;
  box(c,-128,-128,256,256,4,'#262a43','#979abd',2);
  for (const [j,color,name] of [[1,'#74c6db','saturn'],[x,'#ac95ef','star']]) {
    const u=(j-8)*d;
    box(c,u,-48,size*d,size*d,6,color,white);
    decal(c,name,u+48,0,.57);
  }
  if (gap<0) box(c,(x-8)*d,-48,-gap*d,96,0,'#ff56758a');
  for (let i=-7;i<=7;i++) {
    shape(c,new Path2D(`M${i*d} -128v256 M-128 ${i*d}h256`),null,'#eef0ff38',1);
  }
}

const draws = [portrait,milk,handle,bleed,globe,layout];
function paint(canvas,index,reading) {
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,300,300);
  const sky=c.createRadialGradient(-18,-47,20,0,0,204);
  sky.addColorStop(0,'#514b70');sky.addColorStop(1,'#232330');
  c.fillStyle=sky; c.fillRect(-150,-150,300,300);
  c.save();
  c.lineCap=c.lineJoin='round';
  for (const [x,y,r] of [[-98,-96,6],[109,-80,9],[84,107,6],[-121,-13,4],[108,24,4],[-62,106,4],[-25,-131,3]]) {
    place(c,x,y,r,r,()=>shape(c,new Path2D('M0 -1Q.08 -.05 1 0Q.08 .12 0 1Q-.08 .12 -1 0Q-.08 -.12 0 -1'),'#ffeece'));
  }
  draws[index](c,reading);
  c.restore();
}

const figure = (id,label) => `<figure>
  <canvas width="600" height="600" aria-hidden="true"></canvas>
  <figcaption>${label}<span id="uvr-${id}"></span></figcaption>
</figure>`;

export function mountRepair(root) {
  const section=document.createElement('div');
  section.className='uvr';
  section.innerHTML=`
    <div class="uc-tab uvr-tabs" role="group" aria-label="고쳐 볼 문제">
      ${tasks.map((t,i)=>`<button type="button" class="uc-btn" data-repair="${i}">${t.tab}</button>`).join('')}
    </div>
    <div class="uvr-main">
      <div class="uvr-pair">${figure('before','처음')}${figure('now','지금')}</div>
      <div class="uc-panel">
        <h3 id="uvr-title"></h3>
        <p id="uvr-goal"></p>
        <div id="uvr-input"></div>
        <p id="uvr-note"></p>
        <p id="uvr-result" role="status"></p>
        <div class="uc-line">
          <button type="button" class="uc-primary" id="uvr-check">결과 확인</button>
          <button type="button" class="uc-primary" id="uvr-next" hidden>다음 문제 →</button>
          <a href="#editor" class="uc-primary" id="uvr-done" hidden>미니 UV 에디터로 →</a>
          <span id="uvr-progress"></span>
        </div>
      </div>
    </div>`;
  root.append(section);
  const el = id=>section.querySelector('#uvr-'+id);
  const tabs=section.querySelectorAll('[data-repair]');
  const [before,now]=section.querySelectorAll('canvas');
  const values=tasks.map(t=>t.start), checked=new Set();
  let index=0;
  function update() {
    const task=tasks[index], value=values[index];
    const reading=task.assess(value);
    const slider=el('range');
    if (slider) {
      const label=value+task.unit;
      el('value').value=label;
      slider.value=value;
      slider.setAttribute('aria-valuetext',label);
    } else {
      for(const button of el('input').querySelectorAll('button')) {
        button.setAttribute('aria-pressed',Number(button.dataset.choice)===value);
      }
    }
    el('now').textContent=reading.result;
    paint(now,index,reading);
    const reviewed=checked.has(index), pass=reviewed&&reading.pass;
    const solved=i=>checked.has(i)&&tasks[i].assess(values[i]).pass;
    const count=tasks.reduce((n,_,i)=>n+Number(solved(i)),0);
    tabs.forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===index);
      button.textContent=tasks[i].tab+(solved(i)?' ✓':'');
      button.setAttribute('aria-label',tasks[i].tab+(solved(i)?' 해결함':''));
    });
    el('progress').textContent=count+' / '+tasks.length+' 해결';
    el('check').hidden=pass;
    el('next').hidden=!pass||count===tasks.length;
    el('done').hidden=count!==tasks.length;
    el('result').textContent=reviewed?(pass?'해결했어요! '+task.success:reading.hint):'';
    el('result').classList.toggle('uvr-pass',pass);
  }
  function open(i) {
    index=i;
    const t=tasks[i], original=t.assess(t.start);
    el('title').textContent=t.title;
    el('goal').textContent=t.goal.replace(/(\d) (px|cm)/g,'$1\u00a0$2');
    el('before').textContent=original.result;
    paint(before,i,original);
    el('note').textContent=({
      2:'실제 배정한 픽셀 수로 무늬를 그린 뒤 확대했어요.',
      3:'빗금은 빈칸에 확장한 색이에요. 아래 원은 다섯 칸을 섞은 결과예요.',
      4:'별은 해당 지점의 비율 차이를 확대해 보여 줍니다. 원래 너비를 100%로 두고 비교해요.',
    })[i]||'';
    if (t.range) {
      const [min,max,step]=t.range;
      el('input').innerHTML=`<label class="uc-slider" for="uvr-range">
        <span class="uc-line">${t.control}<output id="uvr-value" for="uvr-range"></output></span>
        <input id="uvr-range" type="range" min="${min}" max="${max}" step="${step}" aria-label="${t.control}">
      </label>`;
      el('range').oninput=e=>change(e.target.valueAsNumber);
    } else {
      el('input').innerHTML=`<div class="uvr-options" role="group" aria-label="${t.control}">
        ${t.choices.map((s,j)=>`<button type="button" class="uc-btn" data-choice="${j}">${s}</button>`).join('')}
      </div>`;
      for (const b of el('input').querySelectorAll('button')) b.onclick=()=>change(Number(b.dataset.choice));
    }
    update();
  }
  function change(value) {
    if (values[index]===value) return;
    values[index]=value;
    checked.delete(index);
    update();
  }
  tabs.forEach((b,i)=>{ b.onclick=()=>open(i); });
  el('check').onclick=()=>{
    checked.add(index);
    update();
    if (el('check').hidden) (el('next').hidden?el('done'):el('next')).focus({preventScroll:true});
  };
  el('next').onclick=()=>{
    const next = tasks.map((_,i)=>(index+1+i)%tasks.length)
      .find(i=>!checked.has(i)||!tasks[i].assess(values[i]).pass);
    if(next===undefined) return;
    open(next);
    tabs[next].focus({preventScroll:true});
    if (section.getBoundingClientRect().top<0) section.scrollIntoView({block:'start'});
  };
  open(0);
  return {
    reset(){ values[index]=tasks[index].start; checked.delete(index); open(index); },
    destroy(){ section.remove(); },
  };
}
