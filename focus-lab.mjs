// Focus Lab: move the plane of focus through a desk and watch what lands as a point.
import {APERTURES,PHOTO_SUBJECTS,photoTarget,sharpZone,stopsBetween,focusToScale,scaleToFocus,formatLength,formatFocusRange,formatAperture,FOCUS_MIN,FOCUS_MAX} from './focus-optics.mjs?v=cafde8e8ff0d';
import {explain} from './focus-why.mjs?v=68bc0cdd0e53';
import {createSideView} from './focus-side.mjs?v=1d50b239339e';

const $=id=>document.getElementById(id);
const entryId=new URLSearchParams(location.search).get('focus');
const entrySubject=PHOTO_SUBJECTS.find(subject=>subject.id===entryId);
const INITIAL={s:entrySubject?.distance ?? .8,N:2};
const state={...INITIAL};
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const clampFocus=d=>Math.min(FOCUS_MAX,Math.max(FOCUS_MIN,d));
const segments=parts=>parts.map(part=>{if(!part.strong)return part.text;const b=document.createElement('strong');b.textContent=part.text;return b;});
const drawSide=createSideView($('side'));
const spots=[...document.querySelectorAll('[data-spot]')];
const focusId=id=>(id==='mocha'||id==='tulips')?'window':id;
for(const N of APERTURES)$('lens-aperture').add(new Option(formatAperture(N),N));
const frameButtons=[...document.querySelectorAll('.fl-frame-btn')];
let photo=null,rack=null,frame=0,thumbsAperture=null,activeTab='focus';
let selectedFrame=null;

function showFrame(button){
 if(!button||button===selectedFrame||!button.offsetWidth)return;
 selectedFrame=button;
 const strip=button.parentElement;
 if(strip.scrollWidth<=strip.clientWidth)return;
 const item=button.getBoundingClientRect(),box=strip.getBoundingClientRect();
 strip.scrollLeft+=item.left+item.width/2-box.left-box.width/2;
}

// ---------------------------------------------------------------- what the page says
function syncControls(){
 const {s,N}=state,zone=sharpZone(s,N),slider=$('focus');
 const sharp=photoTarget(s,N);
 slider.value=focusToScale(s)*1000;
 // The exact cm input observes this output. Replace the text node even when
 // the rounded label is unchanged at the end of a rack (e.g. 40.4 → 40.0).
 $('focus-out').replaceChildren(formatLength(s));
 slider.setAttribute('aria-valuetext',`${formatLength(s)}, 선명 범위 ${formatLength(zone.depth)}`);
 $('plane').value=slider.value;
 $('plane').setAttribute('aria-valuetext',slider.getAttribute('aria-valuetext'));
 $('lens-aperture').value=String(N);
 const left=focusToScale(Math.max(zone.near,FOCUS_MIN)),right=Number.isFinite(zone.far)?focusToScale(Math.min(zone.far,FOCUS_MAX)):1;
 $('zone-band').style.left=(left*100)+'%';$('zone-band').style.width=Math.max(0,(Math.min(1,right)-left)*100)+'%';
 for(const b of document.querySelectorAll('[data-subject]'))b.setAttribute('aria-pressed',String(b.dataset.subject===sharp?.id));
 for(const b of document.querySelectorAll('[data-aperture]'))b.setAttribute('aria-pressed',String(+b.dataset.aperture===N));
 const stops=stopsBetween(2,N);
 $('r-zone').textContent=formatFocusRange(zone);
 $('r-depth').textContent=Number.isFinite(zone.far)?formatLength(zone.depth):'∞';
 $('r-hyper').textContent=formatLength(zone.hyperfocal);
 $('r-light').textContent=N===2?'기준':`−${stops.toFixed(1)} 스톱`;
 $('hud-lens').textContent=formatAperture(N);
 $('hud-focus').textContent=(sharp?sharp.name+' ':'초점 ')+formatLength(s);
 $('hud-depth').textContent='깊이 '+$('r-depth').textContent;
 $('why').replaceChildren(...segments(explain(s,N)));
 drawSide(s,N);
 let nearest=0;frameButtons.forEach((b,i)=>{if(Math.abs(Math.log(+b.dataset.focus/s))<Math.abs(Math.log(+frameButtons[nearest].dataset.focus/s)))nearest=i;});
 frameButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===nearest&&Math.abs(Math.log(+b.dataset.focus/s))<.06)));
 if(!rack&&activeTab==='focus')showFrame(frameButtons[nearest]);
 $('strip-aperture').textContent=formatAperture(N);
 for(const spot of spots){
  const active=focusId(spot.dataset.spot)===sharp?.id;
  spot.setAttribute('aria-pressed',String(active));
  spot.firstElementChild.classList.toggle('is-soft',!active);
 }
}

// ---------------------------------------------------------------- drawing: only when something changed
function requestDraw(){if(!frame)frame=requestAnimationFrame(draw);}
function draw(now){
 frame=0;
 if(rack){const t=smooth((now-rack.start)/rack.duration);state.s=1/(rack.from+(rack.to-rack.from)*t);if(t<1)frame=requestAnimationFrame(draw);else{state.s=1/rack.to;rack=null;}}
 syncControls();
 if(activeTab==='focus'&&photo){photo.draw(state.s,state.N);if(!rack&&thumbsAperture!==state.N)drawThumbs();}
 if(activeTab==='exposure'&&!rack)drawExposure();
}
function drawThumbs(){thumbsAperture=state.N;for(const b of frameButtons)photo.drawTo(b.querySelector('canvas').getContext('2d'),+b.dataset.focus,state.N,1);}
function setFocus(d,animate=false){
 d=clampFocus(d);
 if(animate&&!reduceMotion.matches&&photo)rack={from:1/state.s,to:1/d,start:performance.now(),duration:650};
 else{rack=null;state.s=d;}
 requestDraw();
}
function setAperture(N){state.N=N;requestDraw();}
const announce=()=>{$('announce').textContent=$('why').textContent;};

// ---------------------------------------------------------------- aperture and exposure
const SHUTTERS=[1/4000,1/2000,1/1000,1/500,1/250,1/125,1/60,1/30,1/15,1/8,1/4,1/2,1];
const shutterText=t=>{const n=SHUTTERS.reduce((a,b)=>Math.abs(Math.log(b/t))<Math.abs(Math.log(a/t))?b:a);return n>=1?'1초':`1/${Math.round(1/n)}초`;};
let compensate=false;
function drawExposure(){
 const N=+$('cmp-aperture').value,stops=stopsBetween(2,N),gain=2**stops,za=sharpZone(state.s,2),zb=sharpZone(state.s,N),depth=z=>Number.isFinite(z.far)?formatLength(z.depth):'∞';
 if(photo){photo.drawTo($('cmp-a').getContext('2d'),state.s,2,1);photo.drawTo($('cmp-b').getContext('2d'),state.s,N,compensate?1:1/gain);}
 const subject=[...$('cmp-subject').options].find(option=>Math.abs(+option.value-state.s)<.001);
 const custom=$('cmp-subject').querySelector('[value="custom"]');
 custom.textContent='직접 조절 · '+formatLength(state.s);
 $('cmp-subject').value=subject?.value||'custom';
 $('cmp-question').textContent=compensate?'같은 밝기에서 어디까지 선명할까요?':'셔터를 고정하면 얼마나 어두워질까요?';
 $('cmp-a-note').textContent=`선명 범위 ${depth(za)}`;$('cmp-b-name').textContent=formatAperture(N);
 $('cmp-b-note').textContent=compensate?`선명 범위 ${depth(zb)}`:`−${stops.toFixed(1)} 스톱 · 선명 범위 ${depth(zb)}`;
 for(const b of document.querySelectorAll('[data-compensate]'))b.setAttribute('aria-pressed',String((b.dataset.compensate==='1')===compensate));
 const parts=compensate
  ?[{text:`${formatAperture(N)}에서 셔터를 `},{text:Math.round(gain)+'배',strong:true},{text:` 더 오래 열어 밝기를 맞췄어요. f/2에서 1/500초라면 ${formatAperture(N)}에서는 약 ${shutterText(gain/500)}예요.`}]
  :[{text:`${formatAperture(N)}에서 들어오는 빛은 f/2의 `},{text:`1/${Math.round(gain)}`,strong:true},{text:`이에요. 셔터와 ISO를 그대로 두면 사진이 ${stops.toFixed(1)}스톱 어두워져요.`}];
 $('exposure-why').replaceChildren(...segments(parts));
}

// ---------------------------------------------------------------- tabs
const tabs=['focus','exposure','guide'];
function updateLocation(){
 const anchor=activeTab==='exposure'&&compensate&&$('cmp-aperture').value==='16'?'compare':activeTab;
 history.replaceState(history.state,'',anchor==='focus'?location.pathname+location.search:'#'+anchor);
}
function selectTab(name,focus=false,writeLocation=true){
 activeTab=name;
 for(const t of tabs){const tab=$('tab-'+t),panel=$('panel-'+t),on=t===name;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;panel.hidden=!on;if(on&&focus)tab.focus();}
 if(name!=='focus'){
  stopTour();
  if(rack)setFocus(1/rack.to);
 }
 if(writeLocation)updateLocation();
 requestDraw();
}
tabs.forEach((t,i)=>{$('tab-'+t).addEventListener('click',()=>selectTab(t));$('tab-'+t).addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();selectTab(tabs[(i+k+tabs.length)%tabs.length],true);}});});

function compareEqual(focus=false){
 compensate=true;
 $('cmp-aperture').value='16';
 selectTab('exposure',focus);
}
function openLink(){
 const target=location.hash.slice(1).replace(/^panel-/,'');
 if(target==='compare')compareEqual();
 else if(!target||target==='lens')selectTab('focus',false,false);
 else if(tabs.includes(target))selectTab(target,false,false);
}
$('compare-equal').addEventListener('click',()=>compareEqual(true));
$('cmp-subject').addEventListener('change',()=>setFocus(+$('cmp-subject').value));
window.addEventListener('hashchange',openLink);

// ---------------------------------------------------------------- controls
for(const slider of [$('focus'),$('plane')]){
 slider.addEventListener('input',()=>{stopTour();setFocus(scaleToFocus(+slider.value/1000));});
 slider.addEventListener('change',announce);
}
$('lens-aperture').addEventListener('change',e=>{stopTour();setAperture(+e.target.value);setTimeout(announce,50);});
function pickSubject(id){
 stopTour();
 const subject=focusId(id);
 setFocus(PHOTO_SUBJECTS.find(S=>S.id===subject).distance,true);
 setTimeout(announce,700);
}
for(const b of document.querySelectorAll('[data-subject]'))b.addEventListener('click',()=>pickSubject(b.dataset.subject));
for(const b of spots)b.addEventListener('click',()=>pickSubject(b.dataset.spot));

// A short tap near a dot lands exactly on its subject. A drag retains the
// full logarithmic scale, including distances between subjects.
let planeTap=null;
const plane=$('plane');
plane.addEventListener('pointerdown',e=>{if(e.isPrimary)planeTap=[e.clientX,e.clientY];});
plane.addEventListener('pointermove',e=>{
 if(planeTap&&Math.hypot(e.clientX-planeTap[0],e.clientY-planeTap[1])>5)planeTap=null;
});
plane.addEventListener('pointercancel',()=>{planeTap=null;});
// A native range on touch screens can finish without firing click.
plane.addEventListener('pointerup',e=>{
 if(!e.isPrimary||!planeTap)return;
 const [x,y]=planeTap;
 planeTap=null;
 if(Math.hypot(e.clientX-x,e.clientY-y)>5)return;
 const box=plane.getBoundingClientRect();

 const delta=S=>Math.abs(box.right-8-(box.width-16)*focusToScale(S.distance)-x);
 const nearest=PHOTO_SUBJECTS.reduce((a,b)=>delta(b)<delta(a)?b:a);
 const subject=delta(nearest)<=11?nearest:null;
 if(subject)pickSubject(subject.id);
});
$('discs').addEventListener('click',e=>{
 const disc=e.target.closest('[data-disc]');
 if(disc)pickSubject(disc.dataset.disc);
});
for(const b of document.querySelectorAll('[data-aperture]'))b.addEventListener('click',()=>{setAperture(+b.dataset.aperture);setTimeout(announce,50);});
for(const b of frameButtons)b.addEventListener('click',()=>{setFocus(+b.dataset.focus,true);setTimeout(announce,700);});
$('cmp-aperture').addEventListener('change',()=>{updateLocation();requestDraw();});
for(const b of document.querySelectorAll('[data-compensate]'))b.addEventListener('click',()=>{compensate=b.dataset.compensate==='1';updateLocation();requestDraw();});
$('reset').addEventListener('click',()=>{stopTour();compensate=false;$('cmp-aperture').value='16';state.N=INITIAL.N;setFocus(INITIAL.s,true);$('announce').textContent='처음 상태로 되돌렸습니다.';});

// ---------------------------------------------------------------- auto tour: racks focus and stops down until the visitor takes over
const TOUR=[{s:.4,N:2},{s:2,N:2},{s:3,N:2},{s:.8,N:2},{s:.8,N:16},{s:.8,N:2}];
let touring=false,tourTimer=0,tourBeat=0,onScreen=true;
function tourButton(){$('tour').setAttribute('aria-pressed',String(touring));$('tour').textContent=touring?'초점 자동 비교 ❚❚':'초점 자동 비교 ▶';}
function tourStep(){
 if(!touring)return;
 if(onScreen&&!document.hidden&&activeTab==='focus'){const beat=TOUR[tourBeat%TOUR.length];tourBeat++;setAperture(beat.N);setFocus(beat.s,true);}
 tourTimer=setTimeout(tourStep,3400);
}
function startTour(){if(touring||!photo)return;touring=true;tourBeat=0;tourButton();tourTimer=setTimeout(tourStep,1600);}
function stopTour(){if(!touring)return;touring=false;clearTimeout(tourTimer);tourButton();}
$('tour').addEventListener('click',()=>touring?stopTour():startTour());
for(const event of ['pointerdown','keydown'])for(const el of [$('frame'),document.querySelector('.fl-controls')])el.addEventListener(event,e=>{if(!e.target.closest('#tour'))stopTour();},true);
document.querySelector('.fl-examples').addEventListener('click',stopTour);

// ---------------------------------------------------------------- the photo
function fillGuideTable(){
 const Ns=[2,5.6,16],rows=[.4,.8,2,3];
 const head=`<thead><tr><th scope="col">초점을 맞춘 거리</th>${Ns.map(N=>`<th scope="col">${formatAperture(N)}</th>`).join('')}</tr></thead>`;
 const body=rows.map(s=>`<tr><th scope="row">${formatLength(s)}</th>${Ns.map(N=>{const z=sharpZone(s,N);return `<td>${Number.isFinite(z.far)?formatLength(z.depth):'∞'}</td>`;}).join('')}</tr>`).join('');
 const hyper=`<tr><th scope="row">과초점 거리</th>${Ns.map(N=>`<td>${formatLength(sharpZone(1,N).hyperfocal)}</td>`).join('')}</tr>`;
 $('dof-table').insertAdjacentHTML('beforeend',head+'<tbody>'+body+hyper+'</tbody>');
}
fillGuideTable();
syncControls();
openLink();
function unavailable(error){
 console.error('Focus Lab photo:',error);
 photo=null;
 stopTour();
 $('tags').hidden=true;
 $('tour').hidden=true;
 $('photo-error').hidden=false;
 $('compare-error').hidden=false;
}
try{
 const {createFocusPhoto}=await import('./focus-photo.mjs?v=2e1ee17c6335');
 photo=await createFocusPhoto($('photo'));
 $('tags').hidden=false;
 const frameEl=$('frame');
 // A deep link can start with the focus photo hidden. Prepare a 3:2 render
 // for both comparison canvases before the first layout of the focus tab.
 if(!frameEl.clientWidth){
  photo.resize($('cmp-a').width,$('cmp-a').height,1);
  requestDraw();
 }
 const fit=()=>{const w=frameEl.clientWidth,h=frameEl.clientHeight;if(!w||!h)return;const ratio=Math.min(Math.max(devicePixelRatio||1,1.25),2,Math.sqrt(1.8e6/(w*h)));photo.resize(w,h,ratio);thumbsAperture=null;requestDraw();};
 new ResizeObserver(fit).observe(frameEl);fit();
 $('photo').addEventListener('webglcontextlost',async e=>{
  e.preventDefault();
  stopTour();
  const next=e.currentTarget.cloneNode(false);
  e.currentTarget.replaceWith(next);
  photo?.dispose();
  photo=null;
  try{
   photo=await createFocusPhoto(next,true);
   thumbsAperture=null;
   requestDraw();
  }catch(error){unavailable(error);}
 },{once:true});
 new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;}).observe(frameEl);
 $('tour').hidden=false;tourButton();

}catch(error){unavailable(error);}
