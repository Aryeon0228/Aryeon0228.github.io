import {PHOTO_SUBJECTS as SUBJECTS,blurDisc,isSharp,sharpZone,focusToScale,formatLength,formatAperture} from './focus-optics.mjs?v=cafde8e8ff0d';

const colors={plant:'#87deb0',cat:'#89caff',bear:'#ffbb85',window:'#ffabd5'};
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));

// A log axis for object space. Sensor distances are deliberately magnified.
// All the traces use the same scale. In particular, keep the sign of the
// blur until AFTER drawing the rays so a far ray crosses before the sensor.
export function traceGeometry(w,h,s,N){
 const lens=Math.round(w*.665),sensor=w-(w<420?24:39);
 const far=w<420?18:34,near=lens-(w<420?23:54);
 const x=d=>near-clamp(focusToScale(d),0,1)*(near-far);
 const narrow=w<470,mid=Math.round(h/2)-(narrow?5:0);
 const radius=mid-(narrow?49:56),opening=radius*2/N;
 const zone=sharpZone(s,N);
 const points=SUBJECTS.map(subject=>{
  const diameter=blurDisc(subject.distance,s,N);
  return {...subject,x:x(subject.distance),offset:diameter*radius/6.25,
   diameter:Math.abs(diameter),sharp:isSharp(subject.distance,s,N)};
 });
 return {w,h,lens,sensor,far,near,mid,radius,opening,
  start:x(zone.far),end:x(zone.near),plane:x(s),points};
}

const ns='http://www.w3.org/2000/svg';
function attrs(node,values){
 for(const [name,value] of Object.entries(values))node.setAttribute(name,value);
 return node;
}
function add(parent,tag,values={},text){
 const node=attrs(document.createElementNS(ns,tag),values);
 if(text)node.textContent=text;
 parent.append(node);
 return node;
}
function label(parent,x,y,text,cls='sv-caption'){
 return add(parent,'text',{class:cls,x,y,'text-anchor':'middle'},text);
}
function makeButton(subject){
 const button=document.createElement('button');
 button.type='button';
 button.dataset.disc=subject.id;
 button.style.setProperty('--trace',colors[subject.id]);
 const disc=document.createElement('span');
 disc.className='fl-disc';
 disc.setAttribute('aria-hidden','true');
 const name=document.createElement('span');
 name.textContent=subject.name;
 const dist=document.createElement('small');
 dist.textContent=formatLength(subject.distance);
 name.append(dist);
 const size=document.createElement('b');
 button.append(disc,name,size);
 document.getElementById('discs').append(button);
 return {button,disc,size};
}

function makeIris(svg){
 const blades=Array.from({length:7},(_,i)=>add(svg,'path',{
  fill:'#9ea7b4',stroke:'#13161b','stroke-width':1,'stroke-linejoin':'round',
  transform:`rotate(${360*i/7})`
 }));
 const t=2*Math.PI/7;
 let aperture;
 return N=>{
  if(N===aperture)return;
  aperture=N;
  const r=14*2/N,a=.18+(1-r/14)*.86;
  // Seven identical rotating leaves surround a hole proportional to 1/N.
  const edge=`M ${r} 0 L ${19*Math.cos(a)} ${19*Math.sin(a)} A19 19 0 0 1 ${19*Math.cos(a+t)} ${19*Math.sin(a+t)} L ${r*Math.cos(t)} ${r*Math.sin(t)} Z`;
  for(const blade of blades)blade.setAttribute('d',edge);
 };
}

function build(svg,g){
 const {w,h,far,near,lens,sensor,mid,radius,points}=g;
 const narrow=w<470,top=mid-radius-8,bottom=mid+radius+8;
 const planeInput=document.getElementById('plane');
 // Native 16 px thumb aligns at both ends of the reversed distance scale.
 planeInput.style.left=far-8+'px';
 planeInput.style.width=near-far+16+'px';
 attrs(svg,{viewBox:`0 0 ${w} ${h}`});
 svg.innerHTML=`<defs>
  <linearGradient id="fl-glaze" x1="0" x2="1">
   <stop stop-color="#e1fcff" stop-opacity=".8"/>
   <stop offset=".22" stop-color="#9be8ff" stop-opacity=".27"/>
   <stop offset=".52" stop-color="#709abc" stop-opacity=".12"/>
   <stop offset=".85" stop-color="#b6d7ff" stop-opacity=".38"/>
   <stop offset="1" stop-color="#dffaff" stop-opacity=".75"/>
  </linearGradient>
  <linearGradient id="fl-steel">
   <stop stop-color="#6a7587"/><stop offset=".45" stop-color="#e6effd"/>
   <stop offset=".61" stop-color="#a9b4c7"/><stop offset="1" stop-color="#525c6c"/>
  </linearGradient>
  <linearGradient id="fl-sharp" x2="0" y2="1">
   <stop stop-color="#e7f9ff" stop-opacity="0"/><stop offset=".48" stop-color="#e7f9ff" stop-opacity=".23"/>
   <stop offset="1" stop-color="#e7f9ff" stop-opacity="0"/>
  </linearGradient>
  <pattern id="fl-grid" patternUnits="userSpaceOnUse" width="20" height="20">
   <circle cx="1" cy="1" r=".84" fill="#deedff" fill-opacity=".125"/>
  </pattern>
 </defs>`;
 add(svg,'rect',{width:w,height:h,fill:'url(#fl-grid)'});
 const zone=add(svg,'rect',{y:top,height:bottom-top,fill:'url(#fl-sharp)'});
 add(svg,'path',{d:`M${far-10} ${mid} H${sensor+10}`,stroke:'#8798b7','stroke-opacity':.48,'stroke-dasharray':'4 5'});
 const planes=add(svg,'g');
 const rays=add(svg,'g');
 const glass=add(svg,'g');
 const rim=narrow?12:17,ry=radius+6;
 add(glass,'ellipse',{cx:lens,cy:mid,rx:rim,ry,fill:'url(#fl-glaze)',stroke:'#c4edff','stroke-width':1.25});
 add(glass,'ellipse',{cx:lens,cy:mid,rx:rim*.7,ry:ry*.9,fill:'none',stroke:'#ccedff','stroke-opacity':.26});
 const blades=[-1,1].map(()=>add(glass,'rect',{x:lens-4,width:8,rx:2,fill:'url(#fl-steel)',stroke:'#061020','stroke-width':.65}));
 add(svg,'rect',{x:sensor-3,y:top+3,width:6,height:bottom-top-6,rx:3,fill:'url(#fl-steel)'});
 add(svg,'line',{x1:sensor-3,x2:sensor-3,y1:top+6,y2:bottom-6,stroke:'#fff'});
 label(svg,lens,25,'렌즈');
 label(svg,sensor,25,'센서');
 const plane=add(planes,'g');
 add(plane,'path',{d:`M0 ${top} V${bottom}`,stroke:'#fcfdff','stroke-width':1.3,'stroke-dasharray':'4 4'});
 for(const [y,dy] of [[top,6],[bottom,-6]]){
  add(plane,'path',{d:`M-5 ${y} h10 L0 ${y+dy} Z`,fill:'#f7fcff'});
 }
 const focusLabel=label(svg,0,25,'','sv-focus');
 const dots=add(svg,'g');
 if(w>=740){
  for(const [x,text] of [[far,'10 m'],[near,'25 cm']]){
   add(dots,'path',{d:`M${x} ${mid-4}v8`,stroke:'#8798b7'});
   attrs(label(dots,x,h-18,text,'sv-distance'),{fill:'#afbbcf'});
  }
 }
 const marks=points.map(({id,x,distance},i)=>{
  const color=colors[id];
  const beam=add(rays,'g',{fill:color,stroke:color});
  const tint=add(beam,'path',{stroke:'none'});
  const edge=add(beam,'path',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
  const end=add(dots,'line',{stroke:color,'stroke-width':3.5,'stroke-linecap':'round'});
  const halo=add(dots,'circle',{cx:x,cy:mid,r:10,fill:color,'fill-opacity':.2,stroke:color});
  add(dots,'circle',{cx:x,cy:mid,r:5,fill:color,stroke:'#0c1521','stroke-width':1.4});
  const labelY=w<740?h-(i%2?11:33):h-18;
  const dx=narrow?clamp(x+(i===3?-5:i===0?4:0),23,lens-22):x;
  add(dots,'path',{d:`M${x} ${mid+13} V${labelY-17}`,stroke:color,'stroke-opacity':.36,'stroke-dasharray':'2 4'});
  const title=label(dots,dx,labelY,formatLength(distance),'sv-distance');
  title.setAttribute('fill',color);
  return {edge,tint,beam,end,halo};
 });
 return {zone,plane,focusLabel,blades,marks,rays,top,bottom};
}

export function createSideView(svg){
 const controls=SUBJECTS.map(makeButton);
 const iris=makeIris(document.getElementById('iris'));
 const advice=document.getElementById('lens-why');
 let w=0,h=0,currentS=.8,currentN=2,nodes;
 function update(s,N){
  currentS=s;currentN=N;
  iris(N);
  const g=traceGeometry(w||640,h||280,s,N);
  const {mid,lens,sensor,opening,plane,points}=g;
  const sharp=points.filter(p=>p.sharp).sort((a,b)=>a.diameter-b.diameter);
  const target=sharp[0];
  const message=target
   ? target.diameter<1e-6?`${target.name}의 빛이 센서 위 한 점에 모여요.`:`${target.name}의 원반이 작아서 선명하게 보여요.`
   :'어느 한 지점에도 초점이 맞지 않아 센서 위에 빛이 퍼져 보여요.';
  advice.textContent=message+(sharp.length>1?' '+sharp.slice(1).map(o=>o.name).join(', ')+'도 함께 선명해요.':'');
  attrs(svg,{'aria-label':`초점면 ${formatLength(s)}, 조리개 ${formatAperture(N)}. ${advice.textContent}`});
  for(const [i,p] of points.entries()){
   const {button,disc,size}=controls[i];
   const mm=p.diameter.toFixed(2)+' mm';
   button.setAttribute('aria-pressed',String(p.sharp));
   button.setAttribute('aria-description',p.name+'에 초점 맞추기. 원반 지름 '+mm);
   size.textContent=p.sharp?'선명':mm;
   disc.style.setProperty('--diameter',Math.max(4,p.diameter*6.8)+'px');
  }
  if(!nodes)return;
  const {zone,plane:line,focusLabel,blades,marks,rays,top,bottom}=nodes;
  attrs(zone,{x:g.start,width:Math.max(1,g.end-g.start)});
  line.setAttribute('transform',`translate(${plane},0)`);
  focusLabel.setAttribute('x',clamp(plane,62,lens-76));
  focusLabel.textContent='초점면 '+formatLength(s);
  attrs(blades[0],{y:top,height:mid-opening-top});
  attrs(blades[1],{y:mid+opening,height:bottom-mid-opening});
  for(const [i,p] of points.entries()){
   const {beam,tint,edge,end,halo}=marks[i];
   const y1=mid-opening,y2=mid+opening,off=p.offset;
   const first=`M${p.x} ${mid} L${lens} ${y1} L${sensor} ${mid-off}`;
   const second=`M${p.x} ${mid} L${lens} ${y2} L${sensor} ${mid+off}`;
   attrs(edge,{d:first+' '+second,'stroke-width':p.sharp?2:1.35,opacity:p.sharp ? .98 : target ? .63 : .88});
   attrs(tint,{d:first+` V${mid+off} L${lens} ${y2} Z`,opacity:p.sharp ? .115 : .037});
   halo.setAttribute('opacity',p.sharp?'1':'0');
   // Stagger the tiny footprints to keep the sharp point visible on top.
   const x=sensor+(i-(points.length-1)/2)*2.5;
   attrs(end,{x1:x,x2:x,y1:mid-Math.abs(off),y2:mid+Math.abs(off),'stroke-width':p.sharp?6:3});
   if(p===target&&beam!==rays.lastElementChild)rays.append(beam);
  }
 }
 function measure(){
  const width=svg.clientWidth,height=svg.clientHeight;
  if(!width||!height||(width===w&&height===h))return;
  w=width;h=height;
  nodes=build(svg,traceGeometry(w,h,currentS,currentN));
  update(currentS,currentN);
 }
 new ResizeObserver(measure).observe(svg);
 measure();
 return update;
}
