import {stage,diagram,sheet,paintGrid} from './uv-stage.mjs?v=c0af3a0e3c13';
import {panels,defaultUV} from './uv-panels.mjs?v=30f2fa6c5c02';
import {pack,initialLayout,bounds} from './uv-edit-math.mjs?v=e84258dad90e';
import {bind,slider,tabs,views,path,fit,setSlider,clamp,pointKey} from './uv-widgets.mjs?v=de064e02dcf6';

const patterns=tabs('pattern',['체커','가방 그림']);
const settings={
  move:slider('u','U 이동',-15,44,0,'%')+slider('v','V 이동',-57,10,0,'%')+
    slider('size','UV 크기',35,150,100,'%')+slider('spin','UV 회전',-180,180,0,'°'),
  distort:patterns+slider('x','가로 읽기',50,140,68,'%')+slider('shear','윗변 밀기',-50,50,0,'%')+slider('spin','회전',-45,45,0,'°'),
  density:patterns+slider('size','앞면의 UV 크기',35,150,60,'%'),
  overlap:tabs('share',['따로 쓰기','겹치기','반전해 겹치기'],1)+slider('star','별 위치',15,85,72,'%'),
  packing:slider('gap','조각 사이 최소 간격',0,24,6,' px')+tabs('order',['기본 방향','옆면 돌리기'])
};
export function mountComparison(root,id){
  const compare=id==='density'||id==='distort',overlap=id==='overlap',packing=id==='packing';
  const {a,b,report,settings:tools}=views(root,{
    left:compare?'변경':'3D',right:compare?'기준':'UV',
    leftCaption:compare?'변경한 앞면':packing?'배치 후 체커':'모카의 가방',rightCaption:compare?'원래 앞면':'UV 배치',
    hint:compare?'변경한 가방을 돌리면 두 시점이 같이 움직여요.':overlap?'가방을 돌려 뒷면을 보세요. 별을 움직이면 몇 군데가 달라질까요?':packing?'간격을 늘렸을 때 체커 한 칸의 크기와 점유율을 비교하세요.':'그림에서 흰 테두리를 옮기거나 아래 값을 조절해 보세요.',
    controls:settings[id]+(overlap?tabs('side',['앞면 보기','뒷면 보기']):'')+'<p class="uc-tip wide" data-observe></p>'
  });
  const scene=stage(a),base=sheet(),p=panels[0],text=tools.querySelector('[data-observe]');
  base.getContext('2d').drawImage(scene.art,0,0);
  const data={x:100,u:0,v:0,shear:0,spin:0,size:100,pattern:compare||packing?0:1,share:1,order:0};
  for(const i of tools.querySelectorAll('input'))data[i.name]=+i.value;
  let uv=defaultUV();
  const painting=()=>{
    const ctx=scene.ctx;
    if(data.pattern===0)paintGrid(ctx,22);
    else{
      ctx.drawImage(base,0,0);
      if(overlap){
        ctx.save();ctx.translate(1024*(p.u+p.du*data.star/100),1024*(1-p.v-p.dv*.42));
        ctx.rotate(-.2);ctx.lineJoin='round';
        const star=new Path2D('M0 -33 L11 -10 35 -8 17 8 21 32 0 21 -21 32 -17 8 -35 -8 -11 -10 Z');
        ctx.strokeStyle='#fff';ctx.lineWidth=11;ctx.stroke(star);
        ctx.strokeStyle='#d1712d';ctx.lineWidth=5;ctx.stroke(star);ctx.fillStyle='#ffcf52';ctx.fill(star);ctx.restore();
      }
    }
    scene.refresh();
  };
  function redraw(){
    uv=defaultUV();
    if(packing){
      const source=initialLayout();
      if(data.order)for(const f of [4,5])source.uv[f]=source.uv[f].map(([u,v])=>[1-v,u]);
      uv=pack(source,data.gap/256).uv;
      const coverage=uv.reduce((sum,q)=>{const {w,h}=bounds(q);return sum+w*h},0);
      report.textContent=`점유율 ${(coverage*100).toFixed(1)}%`;
      text.textContent=`256 × 256 텍스처에서 앞면에 약 ${Math.round(bounds(uv[0]).w*256)} × ${Math.round(bounds(uv[0]).h*256)}칸을 배정했어요. 타일 가장자리에도 같은 최소 간격을 남겨요.`;
    }else if(overlap){
      if(data.share)uv[1]=(data.share===1?uv[0]:[uv[0][1],uv[0][0],uv[0][3],uv[0][2]]);
      report.textContent=data.share?'앞면 + 뒷면':'앞면 / 뒷면';
      text.textContent=['뒷면은 로켓 그림을 따로 읽어요.','앞뒤 모두 같은 고양이와 별을 읽어요.','뒷면의 U 방향이 반대라 별이 거울처럼 움직여요.'][data.share];
      painting();
    }else{
      const r=data.spin*Math.PI/180,c=Math.cos(r),s=Math.sin(r),cx=p.u+p.du/2,cy=p.v+p.dv/2;
      uv[0]=uv[0].map(([u,v])=>{
        const x=((u-cx)*data.x/100+(v-cy)*data.shear/100)*data.size/100,y=(v-cy)*data.size/100;
        return [cx+data.u/100+c*x-s*y,cy+data.v/100+s*x+c*y];
      });
      report.textContent=compare?'밀도 1.00×':`U ${(cx+data.u/100).toFixed(2)} · V ${(cy+data.v/100).toFixed(2)}`;
      const ratio=data.size/100;
      text.textContent=id==='density'?`기준과 비교해 길이당 ${ratio.toFixed(2)}배, 면적은 ${(ratio*ratio).toFixed(2)}배예요.`:
        id==='distort'?`두 축이 이루는 각도 ${(90-Math.atan(data.shear/100)*180/Math.PI).toFixed(1)}° · 가로와 세로를 똑같이 읽으려면 가로 100%와 밀기 0%로 맞춰 보세요.`:
        '위치와 크기를 바꿀 때 앞면에서 읽는 구간을 살펴보세요.';
      if(uv[0].some(q=>q.some(v=>v<0||v>1)))text.textContent+=' 타일 밖에서는 가장자리 색을 이어 써요.';
    }
    scene.uv(uv);pic?.render();
  }
  function move(u,v){
    data.u=clamp(Math.round(u),-15,44);data.v=clamp(Math.round(v),-57,10);
    for(const name of ['u','v'])setSlider(root,name,data[name]);
    redraw();
  }
  const pic=compare?null:diagram(b,'UV 조각의 배치',(g,w,h)=>{
    const {x,y,s}=fit(w,h);
    g.drawImage(scene.art,x,y,s,s);
    const points=q=>q.map(([u,v])=>[x+u*s,y+(1-v)*s]);
    const colors=['#ffcb8b','#a7dffc','#cfb6ff','#ffadc0','#97e2d4','#ffe68a'];
    uv.forEach((q,i)=>{
      if(packing)path(g,points(q),colors[i]+'9a',colors[i],1.5);
      else if(i===0||overlap&&i===1){
        path(g,points(q),null,'#191126b3',4);
        path(g,points(q),null,i===0?'#fff':'#b88dff',2);
      }
    });
  },id==='move'?(mx,my,w,h)=>{
    const {x,y,s}=fit(w,h); move(((mx-x)/s-p.u-p.du/2)*100,(1-(my-y)/s-p.v-p.dv/2)*100);
  }:null,pointKey((dx,dy)=>move(data.u+100*dx,data.v+100*dy)));
  if(compare){scene.reference(b);scene.face(0)}
  if(overlap)scene.face(0);
  const off=bind(root,(key,i)=>{
    if(key==='home'){scene.reset();return}
    if(key==='side'){scene.face(i);return}
    data[key]=i;
    if(key==='pattern')painting();
    redraw();
  },(key,n)=>{data[key]=n;redraw()});
  painting();redraw();
  return {destroy(){off();scene.destroy();pic?.destroy()}};
}
