import {stage,diagram,paintGrid,sheet} from './uv-stage.mjs?v=c0af3a0e3c13';
import {panels} from './uv-panels.mjs?v=30f2fa6c5c02';
import {tabs,slider,bind,views,fit,mark,pointKey,clamp} from './uv-widgets.mjs?v=de064e02dcf6';
import {mountEditor} from './uv-edit.mjs?v=cf62fc69e34b';

const names=['별','하트','발바닥'];
const decals=[
  'M0 -29 Q3 -30 11 -11 L27 -8 Q30 -7 28 -3 L15 10 L17 26 Q17 30 12 28 L0 21 L-15 28 Q-19 28 -17 21 L-15 9 L-28 -4 Q-31 -8 -25 -9 L-10 -11 Z',
  'M0 24 C-57 -10 -15 -42 0 -18 C15 -42 57 -10 0 24',
  'M-20 15 Q-20 8 -6 -3 Q0 -9 6 -3 Q20 8 20 15 Q20 25 9 24 Q0 20 -9 24 Q-20 25 -20 15 M-29 -6 a5 7 0 1 0 10 0 a5 7 0 1 0 -10 0 M-16 -18 a6 8 0 1 0 12 0 a6 8 0 1 0 -12 0 M4 -18 a6 8 0 1 0 12 0 a6 8 0 1 0 -12 0 M19 -6 a5 7 0 1 0 10 0 a5 7 0 1 0 -10 0'
];
const fills=['#ffc34d','#fe8493','#a98bed'], edges=['#c56924','#b94b6a','#664da0'];
function stamp(ctx,u,v,id){
  const shape=new Path2D(decals[id]);
  ctx.save();ctx.translate(u*1024,(1-v)*1024);ctx.rotate(-.16);ctx.scale(1.2,1.2);
  ctx.lineJoin='round';ctx.strokeStyle='white';ctx.lineWidth=10;ctx.stroke(shape);
  ctx.strokeStyle=edges[id];ctx.lineWidth=3;ctx.stroke(shape);ctx.fillStyle=fills[id];ctx.fill(shape);
  ctx.restore();
}
export function mountSuitcase(root,id){
  const editing=id==='editor',start=id==='start',folding=id==='fold',follow=id==='point';
  const decalButtons=names.map((s,i)=>`<svg viewBox="-34 -34 68 68" aria-hidden="true"><path d="${decals[i]}" fill="${fills[i]}" stroke="${edges[i]}" stroke-width="2"/></svg>${s}`);
  const {a,b,show,report,settings}=views(root,{
    layout:editing?'right':follow?'both':'left',
    leftCaption:'모카의 우주 여행 가방',rightCaption:editing?'UV 편집':'UV 배치',
    hint:editing?'3D에서 면을 고르거나 UV에서 직접 끌어 보세요.':folding?'몸체 여섯 면을 펼쳐 보세요. 손잡이와 장식은 잠시 숨겨요.':follow?'모카의 코를 찾아보세요. 한쪽에서 찍은 점이 다른 쪽에도 표시돼요.':'가방을 끌어 돌리고, 가방이나 펼친 그림을 눌러 스티커를 옮겨 보세요.',
    controls:editing?'':(start?tabs('decal',decalButtons):follow?tabs('find',['모카의 코','행성','로켓']):tabs('pattern',['가방 그림','체커','면 색상']))+
      (follow?'<div data-coords class="uc-value"></div>':slider('unfold','표면 펼치기',0,100,0,'%')),
  });
  let editor,pos=null,style=0,sticker=0,t=0;
  const view=stage(a,(f,x,y)=>{
    if(editing){editor.pick(f,x,y);return}
    const face=panels[f]; setPoint(face.u+x*face.du,face.v+y*face.dv);
  });
  const base=sheet(),g=base.getContext('2d');g.drawImage(view.art,0,0);
  function repaint(){
    const c=view.ctx;
    if(style===1)paintGrid(c);
    else if(style===2){
      c.fillStyle='#242639';c.fillRect(0,0,1024,1024);
      panels.forEach(({u,v,du,dv},i)=>{
        c.fillStyle=['#fed190','#ad9ce7','#f49198','#7dcdb8','#9bcefa','#fbb5dd'][i];
        c.fillRect(u*1024,(1-v-dv)*1024,du*1024,dv*1024);
      });
    }else c.drawImage(base,0,0);
    if(start&&pos?.face>=0)stamp(c,pos.u,pos.v,sticker);
    view.refresh();
    atlas?.render();editor?.refresh();
  }
  function setPoint(u,v,rotate=false){
    const previous=pos?.face;
    const f=panels.findIndex(p=>u>=p.u-1e-6&&u<=p.u+p.du+1e-6&&v>=p.v-1e-6&&v<=p.v+p.dv+1e-6);
    const p=panels[f];
    if(!p){
      report.textContent='여백 · 이곳을 읽는 면이 없어요';
      pos={u,v,face:-1};view.locate(null);
    }else{
      pos={u,v,face:f,x:(u-p.u)/p.du,y:(v-p.v)/p.dv};
      if(rotate===true||rotate==='drag'&&previous!==f)view.face(f);
      view.locate(start?null:pos);
      report.textContent=`${p.label} · ${u.toFixed(3)}, ${v.toFixed(3)}`;
    }
    if(follow)settings.querySelector('[data-coords]').textContent=`U ${u.toFixed(3)}　 V ${v.toFixed(3)}`;
    repaint();
  }
  const atlas=editing?null:diagram(b,'가방의 UV 배치. 누르거나 방향키로 위치를 옮기세요.',(g,w,h)=>{
    const {x,y,s}=fit(w,h);
    g.drawImage(view.art,x,y,s,s);
    if(pos){
      if(pos.face>=0){
        const {u,v,du,dv}=panels[pos.face];
        g.strokeStyle='#eeeeff';g.lineWidth=1.5;g.strokeRect(x+s*u-1,y+s*(1-v-dv)-1,s*du+2,s*dv+2);
      }
      if(!start||pos.face<0)mark(g,x+pos.u*s,y+(1-pos.v)*s);
    }
  },(px,py,w,h,e)=>{
    const {x,y,s}=fit(w,h);
    setPoint(clamp((px-x)/s),clamp(1-(py-y)/s),e.type==='pointerdown'?true:'drag');
  },pointKey((dx,dy)=>setPoint(clamp((pos?.u??.22)+dx),clamp((pos?.v??.8)+dy),true)));
  const focus=i=>{
    const [f,x,y]=[[0,.401,.491],[0,.7,.76],[1,.522,.524]][i],p=panels[f];
    setPoint(p.u+p.du*x,p.v+p.dv*y,true);
  };
  if(editing){
    const controls=document.createElement('div');root.append(controls);
    const demo=document.createElement('button');demo.className='uc-link';demo.textContent='연습할 변 찾기';
    demo.onclick=()=>{editor.selectExampleEdge();view.face(1);show('both')};
    report.before(demo);
    settings.className='uc-mode';settings.hidden=false;
    settings.innerHTML=tabs('pattern',['가방 그림','체커','면 색상'])+'<a class="uc-link" href="uv-inspect.html">FBX · OBJ 검사 ↗</a>';
    editor=mountEditor({pane:b,controls,texture:view.art,onChange:({uv,faces})=>{
      view.uv(uv);view.select(faces);
      report.textContent=faces.map(f=>panels[f].label).join(' · ')||'선택 없음';
    }});
  }else if(start)setPoint(.035+.451*.73,.608+.3485*.43);
  else if(follow)focus(0);
  else report.textContent='아일랜드 6개';
  const off=bind(root,(action,i)=>{
    if(action==='home'){view.reset();if(t)view.fold(t)}
    if(action==='decal'){sticker=i;repaint()}
    if(action==='pattern'){style=i;repaint()}
    if(action==='find')focus(i);
  },(_,value)=>{
    t=value/100;view.fold(t);
    if(root.querySelector('.uc-views').dataset.layout==='right')show('both');
  });
  return {destroy(){off();atlas?.destroy();view.destroy();editor?.destroy()},reset:editing?()=>{editor.reset();view.reset();settings.querySelector('button').click()}:null};
}
