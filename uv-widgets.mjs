export const button=(action,text,extra='')=>`<button class="uc-btn" data-act="${action}" ${extra}>${text}</button>`;
export const tabs=(id,names,value=0)=>`<div class="uc-row" data-tabs="${id}">${names.map((s,i)=>button(id,s,`data-index="${i}" aria-pressed="${i===value}"`)).join('')}</div>`;
export const slider=(key,label,min,max,value,suffix='',step=1)=>`<label class="uc-slider"><span class="uc-line">${label}<output>${value}${suffix}</output></span><input aria-label="${label}" data-unit="${suffix}" type="range" min="${min}" max="${max}" value="${value}" step="${step}" name="${key}"></label>`;
export function bind(root,act,adjust){
  const input=e=>{
    const el=e.target;
    if(!el.matches('.uc-slider input'))return;
    el.previousElementSibling.querySelector('output').textContent=el.value+el.dataset.unit;
    adjust?.(el.name,Number(el.value));
  };
  const click=e=>{
    const b=e.target.closest('[data-act]');if(!b)return;
    const row=b.closest('[data-tabs]');
    if(row)for(const kid of row.children)kid.setAttribute('aria-pressed',kid===b);
    act(b.dataset.act,Number(b.dataset.index),b);
  };
  root.addEventListener('input',input);root.addEventListener('click',click);
  return ()=>{root.removeEventListener('input',input);root.removeEventListener('click',click)};
}
export function setSlider(root,name,value){
  const el=root.querySelector(`input[name="${name}"]`);
  if(el){el.value=value;el.previousElementSibling.querySelector('output').textContent=el.value+el.dataset.unit}
}
export function views(root,{left='3D',right='UV',layout='both',leftCaption='',rightCaption='',before='',controls='',hint='',turn=true}={}){
  root.innerHTML=before+`<div class="uc-mobile">${[['left',left],['both','함께 보기'],['right',right]].map(([key,label])=>`<button class="uc-link" data-view="${key}" aria-pressed="${layout===key}">${label}</button>`).join('')}</div>
    <div class="uc-views" data-layout="${layout}">
      <div class="uc-pane"><div class="uc-stage uc-sky"></div><div class="uc-caption"><strong>${leftCaption||left}</strong>${turn?'<button class="uc-link" data-act="home">시점 초기화 ↺</button>':''}</div></div>
      <div class="uc-pane"><div class="uc-stage"></div><div class="uc-caption"><strong>${rightCaption||right}</strong><span class="uc-value" data-readout></span></div></div>
    </div>${hint?`<p class="uc-tip">${hint}</p>`:''}<div class="uc-settings" ${controls?'':'hidden'}>${controls}</div>`;
  const leftPane=root.querySelector('.uc-views');
  function show(layout){
    leftPane.dataset.layout=layout;
    for(const b of root.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===layout);
  }
  for(const b of root.querySelectorAll('[data-view]'))b.onclick=()=>show(b.dataset.view);
  const [a,b]=root.querySelectorAll('.uc-stage');
  return {a,b,show,report:root.querySelector('[data-readout]'),settings:root.querySelector('.uc-settings')};
}
export function path(g,points,fill,stroke,width=1,close=true){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(close)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
export function mark(g,x,y,r=6){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=5;g.strokeStyle='#211831bc';g.stroke();g.lineWidth=2;g.strokeStyle='white';g.stroke();
}
export function fit(w,h){
  const s=Math.min(w,h)*.94;
  return {s,x:(w-s)/2,y:(h-s)/2};
}
export function pointKey(fn,offset=.01){
  return e=>{
    const d={ArrowRight:[offset,0],ArrowLeft:[-offset,0],ArrowUp:[0,offset],ArrowDown:[0,-offset]}[e.key];
    if(!d)return;
    e.preventDefault();fn(...d);
  };
}
