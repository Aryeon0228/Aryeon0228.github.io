import {diagram,sheet} from './uv-stage.mjs?v=c0af3a0e3c13';
import {views,bind,tabs,slider,path} from './uv-widgets.mjs?v=de064e02dcf6';
import {drawCase} from './uv-case.mjs?v=c11bb2e3384e';
import {panels} from './uv-panels.mjs?v=30f2fa6c5c02';

const curve=s=>.113*Math.cos(Math.PI*2*s);
const model=(s,t)=>[.06+.88*s,.5+curve(s)+(t-.5)*.4];
// Only the two border rows move when straightening. The interior row
// subsequently relaxes towards the midpoint of the fixed rows.
export function stripUV(s,t,straight,relax){
  const [u,v]=model(s,t);
  const edge=Math.abs(t*2-1);
  return [u,v-straight*curve(s)*(edge+(1-edge)*relax)];
}
function strip(root){
  const {a,b,report,settings}=views(root,{
    turn:false,left:'표면',right:'UV',leftCaption:'굽은 띠에 입힌 무늬',rightCaption:'UV 격자',
    controls:slider('straight','경계 펴기',0,100,100,'%')+slider('relax','안쪽 점 이완',0,100,0,'%')+'<p class="wide" data-tip></p>'
  });
  const values={straight:1,relax:0},uv=(s,t)=>stripUV(s,t,values.straight,values.relax);
  const sample=sheet(720),ctx=sample.getContext('2d');
  const draw=(flat)=>(g,w,h)=>{
    const k=Math.min(w,h*1.42);
    const screen=p=>[w/2+(p[0]-.5)*k,h/2-(p[1]-.5)*k];
    const point=(s,t)=>screen(flat?uv(s,t):model(s,t));
    const line=(f,n=96)=>Array.from({length:n+1},(_,j)=>f(j/n));
    if(flat){
      const size=k*.1;
      for(let i=-5;i<5;i++)for(let j=-4;j<4;j++){
        g.fillStyle=(i+j)%2?'#232337':'#302e45';g.fillRect(w/2+i*size,h/2+j*size,size+.25,size+.25);
      }
      const outline=[...line(s=>point(s,0)),...line(s=>point(1-s,1))];
      path(g,outline,'#9283e77a','#f9f2ff',1.6);
      for(let i=1;i<4;i++)path(g,line(s=>point(s,i/4)),null,i===2?'#ffdd9d':'#d2bfec',1.3,false);
      for(let j=0;j<=12;j++){
        path(g,[point(j/12,0),point(j/12,1)],null,'#e8dfffaa',1,false);
        for(let i=0;i<=4;i++){
          g.beginPath();g.arc(...point(j/12,i/4),i===2?3:1.8,0,Math.PI*2);g.fillStyle=i===2?'#ffdd9d':'#fafaff';g.fill();
        }
      }
    }else{
      const image=ctx.createImageData(720,720);
      for(let x=0;x<720;x++){
        const s=(x/720-.06)/.88;if(s<0||s>1)continue;
        const center=.5+curve(s);
        for(let y=0;y<720;y++){
          const t=(1-y/720-center)/.4+.5;if(t<0||t>1)continue;
          const [u,v]=uv(s,t),light=(Math.floor(10*u)+Math.floor(10*v))%2;
          const i=4*(y*720+x);
          image.data[i]=light?246:123;image.data[i+1]=light?223:104;image.data[i+2]=light?252:185;image.data[i+3]=255;
        }
      }
      ctx.putImageData(image,0,0);g.drawImage(sample,(w-k)/2,(h-k)/2,k,k);
      path(g,line(s=>point(s,.5)),null,'#ffd192',1.5,false);
    }
  };
  a.classList.remove('uc-sky');
  const images=[diagram(a,'고정된 표면에 비친 체커',draw(false)),diagram(b,'펼친 두 경계와 중앙선',draw(true))];
  const update=()=>{
    images.forEach(d=>d.render());
    const r=.113*values.straight*(1-values.relax)/.2;
    report.textContent=`간격비 ${((1+r)/(1-r)).toFixed(2)}×`;
    settings.querySelector('[data-tip]').textContent=r>.001?'금색 선과 위아래 경계 사이의 UV 간격이 달라요. 왼쪽에서 어느 쪽의 체커가 더 길어졌나요?':values.straight?'안쪽 점이 두 경계의 한가운데에 있어요. 간격은 같아도 굽은 표면에 맞추며 칸의 각도는 달라져요.':'UV가 원래 띠 모양과 같아요. 경계를 먼저 펴고 이완을 조절해 보세요.';
  };
  const off=bind(root,()=>{},(k,v)=>{values[k]=v/100;update()});
  update();
  return {destroy(){images.forEach(d=>d.destroy());off()}};
}
export function mountSizing(root,id){
  if(id==='relax')return strip(root);
  const {a,b,settings,report}=views(root,{
    turn:false,left:'앞면',right:'한 장',leftCaption:'실제 크기',rightCaption:'필요한 영역',
    controls:slider('width','앞면 너비',10,100,44,' cm')+slider('density','목표 밀도',2,50,16,' px/cm')+
      '<div>'+tabs('resolution',['256','512','1K','2K','4K'],2)+'</div><div class="uc-column" data-summary></div>'
  });
  const img=sheet();drawCase(img.getContext('2d'));
  const front=panels[0],ratio=front.h/front.w;
  let width=44,density=16,n=1024;
  const frontImage=(g,x,y,w)=>g.drawImage(img,front.u*1024,(1-front.v-front.dv)*1024,front.du*1024,front.dv*1024,x,y,w,w*ratio);
  const paint=(flat)=>(g,w,h)=>{
    const s=Math.min(w,h)*.83,x=(w-s)/2,y=(h-s)/2;
    const pixels=width*density, factor=Math.max(1,pixels/n),k=s/factor;
    if(flat){
      g.fillStyle='#323242';g.fillRect(x,y,k,k);
      frontImage(g,x,y,k*pixels/n);
      if(factor>1){
        g.fillStyle='#bd3e4e9e';g.fillRect(x+k,y,s-k,s*ratio);
        if(k<s*ratio)g.fillRect(x,y+k,k,s*ratio-k);
      }
      g.strokeStyle='#ffffff';g.lineWidth=1.5;g.strokeRect(x,y,k,k);
      g.fillStyle='#fff';g.textAlign='center';g.fillText(`${n} × ${n}`,w/2,y+s+Math.min(20,y-2));
    }else{
      const v=s*(.4+width*.006);
      frontImage(g,(w-v)/2,(h-v*ratio)/2,v);
      const y=(h+v*ratio)/2+11;
      path(g,[[(w-v)/2,y],[(w+v)/2,y]],null,'#e4dafa',1,false);
      g.textAlign='center';g.fillStyle='#fff';g.fillText(`${width} × ${+(width*ratio).toFixed(1)} cm`,w/2,y+18);
    }
  };
  a.classList.remove('uc-sky');
  const images=[diagram(a,'가방 앞면의 실제 폭과 높이',paint(false)),diagram(b,'흰 테두리 안에 넣을 그림의 크기',paint(true))];
  const apply=()=>{
    images.forEach(d=>d.render());
    const px=width*density,py=Math.ceil(px*ratio);
    report.textContent=`${(px*py/n/n*100).toFixed(1)}%`;
    settings.querySelector('[data-summary]').innerHTML=`<div class="uc-line">필요한 영역 <span class="uc-value">${px} × ${py} px</span></div>
      <div class="uc-line">한 장 메모리 <span class="uc-value">${n*n*4/1024**2} MiB</span></div>
      <p class="uc-tip">${px>n?'앞면이 흰 테두리를 벗어나요. 해상도를 키우거나 목표 밀도를 낮춰 보세요.':'앞면이 흰 테두리 안에 들어가요. 다른 면과 여백도 고려하세요.'}</p>`;
  };
  const off=bind(root,(_,i)=>{n=256*2**i;apply()},(key,v)=>{if(key==='width')width=v;else density=v;apply()});
  apply();
  return {destroy(){off();images.forEach(d=>d.destroy())}};
}
