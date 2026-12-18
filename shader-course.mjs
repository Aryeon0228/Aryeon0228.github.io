import {initNoise} from './shader-lab.mjs?v=0239901e0c68';
import {catalog,checkedGraph,compileGraph} from './shader-graph.mjs?v=a2820255c669';
import {createScreen,initialScene} from './shader-screen.mjs?v=5415e9131832';
import {lessons,groups,studioPresets,stageLabels} from './shader-lessons.mjs?v=5ca303353d08';
import {mountTriangle,mountVectors} from './shader-diagrams.mjs?v=393bc82f1950';
import {mountNodes} from './shader-nodes.mjs?v=22bf8fcd495c';
import {repairs,solved,quiz} from './shader-review.mjs?v=60f72b621030';

const $=id=>document.getElementById('sh-'+id);
const canvas=$('canvas'), preview=$('preview'), bench=$('bench');
const copy=x=>JSON.parse(JSON.stringify(x));
const storageKey='penumbra-shader-course-v1-';
const load=key=>{try{return JSON.parse(localStorage.getItem(storageKey+key));}catch{return null;}};
function store(key,data){
  try{localStorage.setItem(storageKey+key,JSON.stringify(data))}
  catch{$('notice').textContent='이 브라우저에서는 기록을 저장할 수 없어요. 작업은 파일로 내려받으세요.'}
}
const radians=Math.PI/180;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const wrap=d=>((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
const number=v=>Number.isFinite(v)?Number(v.toFixed(3)).toString():'—';
const node=id=>graph.nodes.find(n=>n.id===id);
const lesson=id=>lessons.find(o=>o.id===id);
const getGroup=i=>groups.reduce((last,g,j)=>lessons.indexOf(lesson(g[1]))<=i?j:last,0);
const makeLinks=(items,selected)=>items.map(([text,id])=>'<a href="#'+id+'" '+(id===selected?'aria-current="page"':'')+'>'+text+'</a>').join('');
const button=(text,id='',cls='sh-choice')=>'<button type="button" class="'+cls+'" '+(id?'id="sh-'+id+'"':'')+'>'+text+'</button>';
const nextLink=(label,id,cls='sh-primary')=>'<a href="#'+id+'" class="'+cls+'">'+label+' →</a>';
const row=content=>'<div class="sh-row">'+content+'</div>';
function saveUrl(url,name){
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
}
function download(text,name){
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  saveUrl(url,name);setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function message(text){
  $('message').hidden=!text;$('message').textContent=text;
}
let current,view,graph,model,scene=initialScene(),screen,editor,cleanup,legacy,repairIndex=0;
let applied=null,manual=false,openGraph=null,lessonState=new Map(),backToLesson='',selectedPreset=0;
let playing=false,frame=0,previous=0,queued=0,lastProbe=0,point=[.5,.5],picking=false,visible=true;
const canDraw=()=>screen&&model&&!bench.hidden&&!$('course').hidden&&!document.hidden;
function redraw(){
  if(queued||!canDraw())return;
  queued=requestAnimationFrame(()=>{queued=0;draw(true)});
}
function draw(updateProbe=false){
  if(!canDraw())return;
  const values=screen.draw(scene,playing,picking&&updateProbe?point:null);
  if(values)showValues(values);
}
function tick(now){
  frame=0;if(!playing||!canDraw()||!visible)return;
  if(!previous)previous=now;
  if(now-previous>32){
    scene.time+=Math.min(.125,(now-previous)/1000);previous=now;
    if($('time')){$('time').value=scene.time%60;$('seconds').textContent=scene.time.toFixed(1)+' s'}
    const sample=now-lastProbe>180;if(sample)lastProbe=now;
    draw(sample);
  }
  frame=requestAnimationFrame(tick);
}
function play(enabled){
  playing=enabled;previous=0;
  if(frame)cancelAnimationFrame(frame);
  frame=0;
  $('play').textContent=enabled?'Ⅱ 정지':'▷ 재생';
  if(enabled&&visible&&!document.hidden)frame=requestAnimationFrame(tick);else redraw();
}
$('play').onclick=()=>play(!playing);
$('save').onclick=()=>{
  if(!screen)return;
  play(false);draw(true);
  saveUrl(canvas.toDataURL('image/png'),'penumbra-'+current.id+'.png');
};
function updateScreen(custom=null){
  try{
    if(!screen)screen=createScreen(canvas,restored=>{
      if(!restored){message('그래픽 연결이 끊겼어요. 복구되면 같은 장면을 다시 그려요.');return;}
      updateScreen(applied);
    });
    model=screen.load(graph,custom);applied=custom;
    message('');redraw();return true;
  }catch(err){
    message(err.message);return false;
  }
}
function showValues(values){
  const label=v=>v.every(c=>Math.abs(c-v[0])<.00001)?number(v[0]):v.map(number).join('  ');
  const end=values.at(-1);
  const color=end.map(x=>Math.round(clamp(x)*255).toString(16).padStart(2,'0')).join('');
  $('point').innerHTML='<span>UV <output>'+point.map(x=>x.toFixed(3)).join(' · ')+'</output></span><span><i style="background:#'+color+'"></i>#'+color.toUpperCase()+'</span>';
  $('steps').innerHTML=values.map((v,i)=>{
    const step=model.steps[i];
    let labelText=step.label;
    const name=view?.controls?.find(c=>c[0]===step.id)?.[1];
    if(name&&!current.studio)labelText=name;
    if(step.id==='night'&&step.op==='inv')labelText='밤 · 1 − 낮';
    return '<div><span>'+labelText+'</span><output>'+label(v)+'</output></div>';
  }).join('');
}
function marker(){
  $('pointer').style.left=point[0]*100+'%';$('pointer').style.top=(1-point[1])*100+'%';
  redraw();plot();
}
function pick(on){
  picking=on;$('data').hidden=$('pointer').hidden=!on;
  $('pick').setAttribute('aria-pressed',String(on));
  canvas.classList.toggle('tracking',on);
  marker();
}
$('pick').onclick=()=>pick(!picking);
let drag=null;
function pos(e){
  const r=canvas.getBoundingClientRect();
  point=[clamp((e.clientX-r.left)/r.width),clamp(1-(e.clientY-r.top)/r.height)];
  pick(true);
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,spin:scene.spin,moved:false,pick:picking||!model?.usesPlanet||!model.steps.some(s=>s.op==='planet'||s.op==='city')};
  if(drag.pick)pos(e);
});
canvas.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.pick){pos(e);return}
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)<3&&!drag.moved)return;
  drag.moved=true;
  scene.spin=wrap(drag.spin+dx*4/canvas.clientWidth);
  syncRange('@spin');redraw();
});
canvas.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.moved&&!drag.pick)pos(e);
  remember();drag=null;
});
canvas.addEventListener('lostpointercapture',()=>{drag=null});
canvas.addEventListener('keydown',e=>{
  if(e.key==='Escape'){pick(false);return}
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(!delta)return;
  e.preventDefault();
  point=point.map((v,i)=>clamp(v+delta[i]*(e.shiftKey?.05:.005)));pick(true);
});
new ResizeObserver(redraw).observe(canvas);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(playing)play(true)}).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(playing)play(true);else redraw()});

function defaultPoint(){
  point=[.56,.54];
  if(model?.usesPlanet){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1,r=.412*Math.min(w,h);
    point=[.5+.366325*r/w,.5+.123607*r/h];
  }
  marker();
}
function plot(){
  if(!$('curve')||!view?.curve)return;
  const k=node('amount')?.value;
  const fn=x=>({mul:()=>x*k,add:()=>x+k,clamp:()=>clamp(x*k),power:()=>x**k,remap:()=>node('start').value*(1-x)+node('end').value*x})[view.curve]();
  const path=Array.from({length:151},(_,i)=>(i?'L':'M')+(i*2)+' '+(112-108*fn(i/150))).join(' ');
  const x=point[0],y=fn(x);
  $('curve').innerHTML='<div class="sh-row"><span>입력 → 출력</span><output>'+number(x)+' → '+number(y)+'</output></div><svg viewBox="-18 -3 329 134" aria-hidden="true"><path d="M0 4V112H300 M0 58H300 M150 4V112 M0 4H300V112 M0 112L300 4" stroke="currentColor" opacity=".2" fill="none"/><text x="-14" y="12">1</text><text x="-14" y="116">0</text><text x="293" y="128">1</text><svg y="3" width="300" height="110" viewBox="0 3 300 110"><path d="'+path+'" stroke="currentColor" stroke-width="2" fill="none"/></svg><circle cx="'+x*300+'" cy="'+(112-108*clamp(y))+'" r="4" fill="currentColor"/></svg>';
}
function getControl(id){
  if(!id.startsWith('@'))return node(id)?.value;
  const val=scene[id.slice(1)];
  return ['@sun','@spin'].includes(id)?Math.round(val/radians):val;
}
function syncRange(id){
  const input=$('c-'+id);
  if(!input)return;
  const v=getControl(id);
  input.value=v;$('o-'+id).textContent=(typeof v==='string'?v.toUpperCase():number(v))+(['@spin','@sun'].includes(id)?'°':'');
}
function controls(container,spec){
  container.replaceChildren();
  for(const [id,label,min,max,step] of spec){
    const color=typeof getControl(id)==='string';
    const slot=document.createElement('div');slot.className='sh-control'+(color?' is-color':'');
    slot.innerHTML=row('<label for="sh-c-'+id+'">'+label+'</label><output id="sh-o-'+id+'" for="sh-c-'+id+'"></output>')+'<input id="sh-c-'+id+'" type="'+(color?'color':'range')+'" min="'+min+'" max="'+max+'" step="'+step+'">';
    container.append(slot);syncRange(id);
    $('c-'+id).oninput=e=>{
      const v=color?e.target.value:e.target.valueAsNumber;
      if(id.startsWith('@')){scene[id.slice(1)]=['@sun','@spin'].includes(id)?v*radians:v;redraw()}
      else {node(id).value=v;updateScreen();lessonCode()}
      syncRange(id);plot();remember();
    };
  }
}
function timeControls(container){
  container.insertAdjacentHTML('beforeend','<div class="sh-control">'+row('<label for="sh-time">시간</label><output id="sh-seconds" for="sh-time">'+scene.time.toFixed(1)+' s</output>')+'<input type="range" id="sh-time" min="0" max="60" step=".05" value="'+scene.time%60+'"></div>');
  $('time').oninput=e=>{play(false);scene.time=e.target.valueAsNumber;$('seconds').textContent=scene.time.toFixed(2)+' s';redraw();remember()};
}
function textureTools(container){
  container.insertAdjacentHTML('beforeend','<div class="sh-texture">'+button('내 그림 열기','file','sh-text')+button('달 그림 복원','tile','sh-text')+'<input hidden id="sh-upload" aria-label="그림 파일" type="file" accept="image/png,image/jpeg,image/webp"><p id="sh-file-name" class="sh-small">이미지는 이 탭에서만 사용해요.</p></div>');
  $('file').onclick=()=>$('upload').click();
  $('upload').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=url;await img.decode();
      const scale=Math.min(1,2048/Math.max(img.naturalWidth,img.naturalHeight));
      const temp=document.createElement('canvas');
      temp.width=Math.max(1,Math.round(img.naturalWidth*scale));temp.height=Math.max(1,Math.round(img.naturalHeight*scale));
      temp.getContext('2d').drawImage(img,0,0,temp.width,temp.height);
      screen.upload(temp);redraw();
      if($('file-name'))$('file-name').textContent=file.name+' · '+temp.width+' × '+temp.height;
    }catch{message('그림을 읽지 못했어요. PNG, JPG, WebP로 다시 열어 주세요.')}
    finally{URL.revokeObjectURL(url)}
  };
  $('tile').onclick=()=>{screen.restoreTile();$('file-name').textContent='달 그림 · 32 × 32';redraw()};
}
function lessonCode(){
  if(!$('formula-code')||!model)return;
  $('formula-code').textContent=model.code;
  const display=id=>{
    const n=node(id);
    if(!n)return '';
    return view.controls.find(c=>c[0]===id)?.[1]||catalog[n.op].label;
  };
  $('flow').innerHTML=model.steps.filter(s=>node(s.id).inputs.length).map(s=>{
    const n=node(s.id),spec=catalog[s.op];
    const args=n.inputs.map((id,i)=>spec.ports[i]+' = '+(id?display(id):(spec.defaults[i]??0)));
    return '<div><span>'+args.join(' · ')+'</span><b> → </b>'+spec.label+' ('+spec.symbol+')</div>';
  }).join('');
}
function stagePicker(container){
  container.insertAdjacentHTML('beforeend','<div id="sh-layers" class="sh-seg" aria-label="행성 제작 단계" role="group">'+stageLabels.map((label,i)=>button(label,'s'+i)).join('')+'</div>');
  const set=()=>stageLabels.forEach((l,i)=>$('s'+i).setAttribute('aria-pressed',String(scene.stage===i+1)));
  set();
  stageLabels.forEach((l,i)=>$('s'+i).onclick=()=>{scene.stage=i+1;set();redraw();remember()});
}
function lessonView(i,reset=false){
  view=current.views[i];
  const saved=lessonState.get(current.id);
  graph=copy(!reset&&saved?.i===i?saved.graph:view.graph);
  scene=!reset&&saved?copy(saved.scene):initialScene();
  if(current.id==='planet'&&!reset&&!saved)scene=validScene(load('planet'));
  if(reset&&current.id==='planet')store('planet',scene);
  if(current.id==='planet'&&i!==0)scene.stage=6;
  const area=$('lesson');
  area.innerHTML=(current.views.length>1?'<div class="sh-seg" role="group" aria-label="실험 선택">'+current.views.map((v,j)=>button(v.name,'view-'+j)).join('')+'</div>':'')+
    '<div id="sh-settings"></div><div class="sh-insight"><code>'+view.formula+'</code><p>'+view.hint+'</p></div>'+
    (view.curve?'<div id="sh-curve"></div>':'')+'<div id="sh-extras"></div>'+
    '<div class="sh-actions">'+button('노드로 열기 ↗','fork',current.id==='start'?'sh-choice':'sh-primary')+
    (current.id==='start'?nextLink('첫 수업','triangle'):'')+'</div>';
  current.views.forEach((v,j)=>{
    const b=$('view-'+j);if(!b)return;
    b.setAttribute('aria-pressed',String(i===j));
    b.onclick=()=>{if(j!==i){remember();lessonView(j)}};
  });
  if(current.id==='planet'&&i===0)stagePicker($('extras'));
  controls($('settings'),view.controls);
  if(view.play)timeControls($('settings'));
  if(view.tile)textureTools($('extras'));
  $('play').hidden=!(view.play||graph.nodes.some(n=>n.op==='planet'));
  updateScreen();defaultPoint();pick(false);plot();lessonCode();
  play(!!view.play&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  $('fork').onclick=()=>{
    openGraph={graph:copy(graph),scene:{...scene,stage:6},source:current.id,play:playing};
    location.hash='studio';
  };
}
function remember(){
  if(current?.views&&view){
    lessonState.set(current.id,{i:current.views.indexOf(view),graph:copy(graph),scene:copy(scene)});
    if(current.id==='planet')store('planet',scene);
  }
  if(current?.studio&&!backToLesson&&graph)saveStudio();
}
function validScene(data){
  const s=initialScene();
  if(/^#[a-f0-9]{6}$/i.test(data?.ocean))s.ocean=data.ocean;
  for(const key of Object.keys(s))if(key!=='ocean'&&Number.isFinite(data?.[key])){
    const [low,high]={sea:[.28,.74],cloud:[0,1],sun:[-Math.PI,Math.PI],spin:[-Math.PI,Math.PI],time:[0,86400],stage:[1,6]}[key];
    s[key]=clamp(data[key],low,high);
  }
  return s;
}


const mobile=matchMedia('(max-width:760px)');
function mobileTools(){
  const root=$('world-options');
  if(!root)return;
  const detail=$('mobile');
  const useful=!!root.querySelector(':scope>div:not([hidden]) .sh-control,:scope>div:not([hidden]) .sh-texture');
  if(mobile.matches&&useful&&!detail){
    const menu=document.createElement('details');menu.id='sh-mobile';
    menu.innerHTML='<summary>화면 설정</summary>'+button('PNG 저장 ↓','save-mobile','sh-text');
    menu.querySelector('button').onclick=()=>$('save').click();
    preview.append(menu);menu.append(root);
  }else if((!mobile.matches||!useful)&&detail){
    preview.append(root);detail.remove();
  }
}
mobile.addEventListener('change',mobileTools);
let draft='',reviewBack=false,liveTimer;
function saveStudio(){
  if(!current?.studio||!graph||backToLesson)return;
  store('studio',{graph,scene,manual,draft,applied,selectedPreset,source:backToLesson});
}
function showMode(asCode){
  clearTimeout(liveTimer);
  manual=asCode;
  $('source').hidden=!manual;$('editor').hidden=manual;
  $('code-mode').setAttribute('aria-pressed',String(manual));
  $('graph-mode').setAttribute('aria-pressed',String(!manual));
  if(manual){
    $('body').value=draft||compileGraph(graph).code;
    $('status').textContent=applied===null?'현재 노드가 화면에 적용돼 있어요.':draft===applied?'코드를 적용했어요.':'수정한 코드는 아직 적용되지 않았어요.';
  }else{
    updateScreen();editor.fit();
  }
}
function editCode(){
  const source=$('source');
  source.innerHTML='<div class="sh-source-head"><label for="sh-body">vec3 shade(vec2 uv) {</label>'+button('노드에서 다시 읽기','read','sh-text')+'</div>'+
    '<textarea id="sh-body" aria-label="GLSL 함수 본문" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="10"></textarea><code>}</code>'+
    '<div class="sh-row"><label id="sh-auto-label"><input id="sh-live" type="checkbox" checked>실시간 적용</label>'+button('코드 복사','copy','sh-text')+button('적용','apply','sh-primary')+'</div>'+
    '<p role="status" id="sh-status"></p><details><summary>사용할 수 있는 값과 함수</summary>'+
    '<p>GLSL ES 3.00의 프래그먼트 함수 본문을 편집해요. 마지막에 vec3 색을 반환하세요. 전체 프로그램 선언과 반복문은 생략합니다. ⌘ 또는 Ctrl과 Enter를 누르면 적용돼요.</p>'+
    '<p><code>uv</code>는 화면 좌표, <code>uTime</code>은 초, <code>uSize</code>는 해상도예요. <code>uTexture</code>는 그림을 읽는 sampler2D예요. <code>cellNoise(vec2)</code>와 <code>layerNoise(vec2)</code>는 숫자 하나를 반환해요.</p>'+
    '<p>예를 들어 <code>return vec3(uv, 0.5 + 0.5 * sin(uTime));</code>를 입력하고 재생해 보세요. 행성 함수는 이 랩에서 제공해요. 복사한 본문을 다른 프로그램에 옮길 때는 함수와 유니폼 선언도 필요합니다.</p>'+
    '<p>코드 편집은 노드의 별도 사본이에요. 노드 탭으로 돌아오면 노드 결과를 표시하고, 작성한 코드는 남겨 둡니다.</p></details>';
  const body=$('body');
  $('live').onchange=()=>{clearTimeout(liveTimer);if($('live').checked)$('apply').click()};
  body.oninput=()=>{
    draft=body.value;
    clearTimeout(liveTimer);
    const live=$('live').checked;
    $('status').textContent=live?'편집 중…':'적용을 누르면 결과가 바뀌어요.';
    if(live)liveTimer=setTimeout(()=>{if(manual&&body.isConnected)$('apply').click()},420);
    saveStudio();
  };
  $('apply').onclick=()=>{
    clearTimeout(liveTimer);
    draft=body.value;
    const success=updateScreen(draft);
    $('status').textContent=success?'코드를 적용했어요.':'마지막 화면을 유지했어요. '+$('message').textContent;
    if(!success)$('message').hidden=true;
    saveStudio();
  };
  body.onkeydown=e=>{
    if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();$('apply').click()}
  };
  $('read').onclick=()=>{
    if(draft&&draft!==compileGraph(graph).code&&!confirm('지금 편집한 코드를 현재 노드의 코드로 바꿀까요?'))return;
    draft=body.value=compileGraph(graph).code;
    updateScreen();$('status').textContent='현재 노드에서 코드를 가져왔어요.';saveStudio();
  };
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(body.value);$('status').textContent='코드를 복사했어요.'}
    catch{body.focus();body.select();$('status').textContent='선택한 코드를 직접 복사해 주세요.'}
  };
}
function checkRepair(){
  const task=repairs[repairIndex],ok=solved(graph,task);
  $('solution').textContent=ok?'해결했어요! '+task.why:'';
  $('solution').hidden=!ok;
  $('continue').hidden=!ok;
  if(ok){
    const pass=load('repairs')||{};
    pass[repairIndex]=true;store('repairs',pass);
    $('task-'+repairIndex).textContent='✓ '+(repairIndex+1);
  }
}
function repairTask(i){
  repairIndex=i;
  const task=repairs[i];
  $('question').textContent=task.title;
  graph=copy(task.graph);scene=initialScene();view=task;
  $('tools').innerHTML='<div class="sh-row"><div class="sh-seg" role="group" aria-label="수리 문제">'+repairs.map((_,i)=>button((load('repairs')?.[i]?'✓ ':'')+(i+1),'task-'+i)).join('')+'</div>'+button('힌트','hint','sh-text')+'</div>'+
    '<p>'+task.task+'</p><p hidden id="sh-tell">'+task.hint+'</p><div id="sh-solution" role="status"></div>'+button(i===repairs.length-1?'복습 열기 →':'다음 수리 →','continue','sh-primary');
  $('hint').setAttribute('aria-expanded','false');
  $('hint').onclick=()=>{$('tell').hidden=!$('tell').hidden;$('hint').setAttribute('aria-expanded',String(!$('tell').hidden))};
  $('continue').onclick=()=>{if(i===repairs.length-1)location.hash='review';else repairTask(i+1)};
  repairs.forEach((_,k)=>{
    const b=$('task-'+k);b.setAttribute('aria-pressed',String(k===i));b.setAttribute('aria-label','수리 문제 '+(k+1));
    b.onclick=()=>repairTask(k);
  });
  openEditor();checkRepair();play(!!task.play&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  $('play').hidden=!task.play;
  $('world-options').innerHTML='<div id="sh-params"></div>';
  if(!i)controls($('params'),[['@sun','태양 방향',-180,180,1]]);
  mobileTools();
}
function openEditor(code=null){
  if(editor)editor.destroy();
  editor=mountNodes($('editor'),{catalog,graph,onChange:next=>{
    try{
      graph=checkedGraph(next);updateScreen();
      if(current.repair)checkRepair();
      else {saveStudio();refreshTools()}
    }catch(e){message(e.message)}
  }});
  if(!updateScreen(code)&&code!==null)updateScreen();
  defaultPoint();pick(false);
}
function refreshTools(){
  const show=o=>graph.nodes.some(n=>o.includes(n.op));
  $('world-fields').hidden=!manual&&!show(['planet','day','city','light']);
  $('tex-fields').hidden=!manual&&!show(['tex','pixel']);
  $('clock-fields').hidden=!manual&&!show(['time','planet']);
  $('play').hidden=$('clock-fields').hidden;mobileTools();
}
function setupStudio(data){
  selectedPreset=Number.isInteger(data?.selectedPreset)&&studioPresets[data.selectedPreset]?data.selectedPreset:0;
  view=studioPresets[selectedPreset];
  try{graph=checkedGraph(data?.graph||view.graph)}catch{graph=copy(view.graph)}
  scene=validScene(data?.scene);
  backToLesson=lesson(data?.source)?.id||'';
  draft=typeof data?.draft==='string'?data.draft:'';
  const code=data?.manual&&typeof data?.applied==='string'?data.applied:null;
  $('tools').innerHTML='<div class="sh-row sh-edit-bar"><select id="sh-preset" aria-label="노드 예제">'+
    '<option value="" selected>예제 열기</option>'+
    studioPresets.map((a,j)=>'<option value="'+j+'">'+a.name+'</option>').join('')+'</select>'+
    '<div class="sh-seg" role="group" aria-label="편집 방식">'+button('노드','graph-mode')+button('GLSL','code-mode')+'</div></div>';
  $('preset').onchange=e=>{
    const n=e.target.value;e.target.value='';
    if(n==='')return;
    if(!confirm('현재 작업을 선택한 예제로 바꿀까요? 보관하려면 먼저 작업 파일을 저장하세요.'))return;
    const pre=studioPresets[+n];
    setupStudio({selectedPreset:+n,play:pre.play,source:backToLesson});
    saveStudio();
  };
  $('world-options').innerHTML='<div id="sh-world-fields"></div><div id="sh-clock-fields"></div><div id="sh-tex-fields"></div>';
  controls($('world-fields'),[['@sun','태양 방향',-180,180,1],['@spin','행성 회전',-180,180,1],['@sea','해수면',.28,.74,.01],['@cloud','구름 양',0,1,.01],['@ocean','바다 색']]);
  timeControls($('clock-fields'));textureTools($('tex-fields'));
  $('editor').hidden=false;$('source').hidden=true;
  openEditor(code);editCode();showMode(!!data?.manual);
  $('graph-mode').onclick=()=>{if(manual){showMode(false);refreshTools();saveStudio()}};
  $('code-mode').onclick=()=>{if(!manual){showMode(true);refreshTools();saveStudio()}};
  refreshTools();
  play(!!data?.play&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  $('reading').innerHTML='<div class="sh-filebar">'+
    (backToLesson?'<a class="sh-text" href="#'+backToLesson+'">← '+lesson(backToLesson).label+' 수업</a>':'')+
    button('작업 파일 열기','open-file','sh-text')+button('작업 파일 저장 ↓','download','sh-text')+
    '<input type="file" accept=".json" hidden id="sh-json" aria-label="셰이더 작업 파일"></div>'+
    '<p class="sh-small">'+(backToLesson?'수업 예제 사본이에요. 저장한 자유 제작은 그대로예요.':'현재 작업은 이 브라우저에 자동으로 저장해요.')+
    ' 직접 연 그림은 작업 파일에 포함되지 않아요.</p>'+
    '<details><summary>노드 연결 방법</summary><p>‘추가’로 노드를 고르세요. 출력을 누르고 다른 노드의 입력을 누르면 연결돼요. 선을 끌어도 돼요. 아래 목록에서 노드를 골라 각 입력을 지정하거나 연결을 끊을 수도 있어요.</p>'+
    '<p>색은 세 채널, 숫자 하나는 세 채널에 같은 값을 보내요. UV는 앞의 두 채널, 혼합 비율은 첫 채널을 씁니다. 결과까지 이어진 노드만 계산해요. 값이 화면에서 잘릴 때는 점 추적으로 확인하세요.</p>'+
    '<p>예를 들어 ‘낮 → 뒤집기 → 행성 → 결과’에서 뒤집기를 건너뛰면 대낮에 불이 켜져요. 행성은 여러 계산을 묶은 노드예요. 첫 입력은 도시 불빛, 두 번째 입력은 대기의 강도를 조절해요.</p></details>';
  $('download').onclick=()=>download(JSON.stringify({format:'penumbra-shader-1',graph,scene,manual,draft,applied,selectedPreset},null,2),'Penumbra-Shader.json');
  $('open-file').onclick=()=>$('json').click();
  $('json').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      if(file.size>100000)throw Error();
      const next=JSON.parse(await file.text());
      if(next.format!=='penumbra-shader-1'||!current.studio)throw Error();
      checkedGraph(next.graph);
      if(!confirm('현재 작업을 파일의 노드로 바꿀까요? 파일의 GLSL 코드는 직접 적용해야 실행돼요.'))return;
      setupStudio({...next,source:null,manual:false,applied:null,play:false});saveStudio();
    }catch{message('작업 파일을 열 수 없어요. Shader Lab에서 저장한 JSON 파일을 선택하세요.')}
  };
}


function reading(){
  const l=current;
  if(!l.why)return;
  $('reading').innerHTML='<div class="sh-copy"><div><h3>원리</h3><p>'+l.why+'</p></div><div><h3>더 살펴보기</h3><p>'+l.tryIt+'</p>'+
    (l.link?'<a class="sh-text" href="'+l.link[0]+'">'+l.link[1]+' ↗</a>':'')+'</div></div>'+
    (l.views?'<details><summary>연산과 GLSL 코드</summary><div id="sh-flow"></div><pre id="sh-formula-code"></pre><p>화면의 한 점에서 실행하는 함수 본문이에요. 노드로 열면 직접 수정할 수 있어요.</p></details>':'')+
    (l.step&&l.id!=='planet'?button('내 행성에서 보기 · '+stageLabels[l.step-1],'build','sh-text'):'');
  if($('build'))$('build').onclick=()=>{
    const next=validScene(load('planet'));
    next.stage=l.step;
    if(l.id==='shade')next.sun=scene.sun;
    if(l.id==='rgb'&&node('red')?.op==='value')
      next.ocean='#'+['red','green','blue'].map(id=>Math.round(node(id).value*255).toString(16).padStart(2,'0')).join('');
    if(l.id==='blend'&&node('sea'))next.ocean=node('sea').value;
    if(l.id==='uv'&&node('rad'))next.spin=node('rad').value;
    if(l.id==='blend'&&node('edge'))next.sea=clamp(node('edge').value,.28,.74);
    if(l.id==='time')next.time=scene.time;
    store('planet',next);lessonState.delete('planet');location.hash='planet';
  };
}
function navigate(){
  clearTimeout(liveTimer);
  const id=location.hash.slice(1);
  const target=lesson(id)||lessons[0];
  if(current===target)return;
  const old=current;
  if(current)remember();
  if(old?.review&&target.id!=='studio')reviewBack=true;
  if(target.review)reviewBack=false;
  current=target;play(false);model=null;applied=null;view=null;graph=null;
  pick(false);message('');
  cleanup?.();cleanup=null;
  editor?.destroy();editor=null;
  for(const k of ['special','lesson','reading','tools','editor','source'])$(k).replaceChildren();
  $('world-options')?.remove();$('mobile')?.remove();
  const index=lessons.indexOf(current),group=getGroup(index);
  $('groups').innerHTML=makeLinks(groups,groups[group][1]);
  const options=lessons.filter((l,i)=>getGroup(i)===group).map(l=>[l.label,l.id]);
  $('topics').hidden=options.length===1;
  $('topics').innerHTML=makeLinks(options,current.id);
  $('course').hidden=!!current.legacy;$('noise').hidden=!current.legacy;
  $('question').textContent=current.title;
  $('reset').hidden=!!(current.diagram||current.review);
  const work=current.studio||current.repair;
  bench.classList.toggle('work',!!work);
  bench.hidden=!(current.views||work);
  $('workshop').hidden=!work;$('lesson').hidden=!!work;
  $('play').hidden=false;
  $('special').hidden=!(current.review||current.diagram);
  $('reading').hidden=!!(current.repair||current.review);
  if(work){
    const item=document.createElement('div');item.id='sh-world-options';preview.append(item);
    if(current.studio){
      setupStudio(openGraph||load('studio'));openGraph=null;
    }else repairTask(repairIndex);
  }else if(current.legacy){
    if(!legacy)legacy=initNoise();else legacy();
  }else if(current.review){
    quiz($('special'),store,load,id=>lesson(id).label);
  }else{
    reading();
    if(current.diagram)cleanup=(current.diagram==='triangle'?mountTriangle:mountVectors)($('special'));
    else lessonView(lessonState.get(current.id)?.i||0);
  }
  $('reset').onclick=()=>{
    if(current.studio){
      if(confirm('현재 작업을 기본 행성으로 되돌릴까요?')){setupStudio({source:backToLesson});saveStudio()}
    }else if(current.repair)repairTask(repairIndex);
    else if(current.views)lessonView(current.views.indexOf(view),true);
  };
  const prev=lessons[index-1],next=lessons[index+1];
  $('next').innerHTML=(prev?'<a class="sh-text" href="#'+prev.id+'">← '+prev.label+'</a>':'<span></span>')+
    (reviewBack?nextLink('복습으로 돌아가기','review'):next?nextLink(next.label,next.id):nextLink('첫 실험','start'));
  if(old){
    window.scrollTo({top:0,behavior:'instant'});
    const heading=current.legacy?document.getElementById('experiment-title'):$('question');
    heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  redraw();
}
window.addEventListener('hashchange',navigate);
window.addEventListener('pagehide',()=>{remember();if(frame)cancelAnimationFrame(frame)});
window.addEventListener('pageshow',()=>{if(playing)play(true);else redraw()});
navigate();
