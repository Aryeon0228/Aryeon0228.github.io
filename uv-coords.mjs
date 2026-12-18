import {drawDecal} from './uv-case-art.mjs?v=fc7de642f478';
import {diagram,sheet} from './uv-stage.mjs?v=c0af3a0e3c13';
import {views,tabs,slider,setSlider,bind,mark,path,pointKey,clamp} from './uv-widgets.mjs?v=de064e02dcf6';

const labels=['A','B','C'], hues=['#ffb29d','#aedbff','#ebd0ff'];
const rectUV=[[.08,.14],[.91,.08],[.61,.92]];
const plane=[[.11,.11],[.89,.24],[.32,.89]];
const fixed=n=>Math.abs(n)<.0005?'0.000':n.toFixed(3);
const fmt=([x,y])=>fixed(x)+', '+fixed(y);
const blend=(tri,m)=>[0,1].map(i=>tri.reduce((sum,p,j)=>sum+p[i]*m[j],0));
const diff=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const cross=([x,y],[s,t])=>x*t-y*s;
const dot=([x,y],[s,t])=>x*s+y*t;

function weights([a,b,c],p){
  const u=diff(b,a),v=diff(c,a),d=diff(p,a);
  const s=cross(d,v)/cross(u,v),t=cross(u,d)/cross(u,v);
  return [1-s-t,s,t];
}

// Outside the face, snap to the closest point on one of its three edges.
// This keeps the interpolation within the face, including on small touch screens.
function pickTriangle(tri,p){
  const w=weights(tri,p);
  if(w.every(n=>n>=0))return w;
  let best=Infinity,closest;
  tri.forEach((a,i)=>{
    const j=(i+1)%3,dir=diff(tri[j],a);
    const t=clamp(dot(diff(p,a),dir)/dot(dir,dir));
    const k=[0,0,0];k[i]=1-t;k[j]=t;
    const d=diff(blend(tri,k),p),l=dot(d,d);
    if(l<best){best=l;closest=k}
  });
  return closest;
}
function motif(){
  const image=sheet(768),c=image.getContext('2d');
  c.scale(1.5,1.5);
  const sky=c.createLinearGradient(0,10,320,527);
  ['#393267','#8778cd','#d893b5','#ffd899'].forEach((col,i)=>sky.addColorStop(i/3,col));
  c.fillStyle=sky;c.fillRect(0,0,512,512);
  c.fillStyle='#fff8df';
  for(let i=0;i<58;i++){
    const x=(i*73)%511,y=(i*37*Math.cos(i))%239+251,s=i%6===0?8:2;
    c.save();c.translate(x,y);c.scale(s,s);
    c.fill(new Path2D('M0 -1 Q.12 -.1 .82 0 Q.11 .12 0 1 Q-.11 .12 -.82 0 Q-.12 -.1 0 -1'));c.restore();
  }
  c.save();c.translate(266,272);c.rotate(.12);c.scale(1.42,1.42);drawDecal(c,'astronaut');c.restore();
  c.save();c.translate(111,97);c.rotate(-.4);c.scale(1.17,1.17);drawDecal(c,'saturn');c.restore();
  c.save();c.translate(435,371);c.rotate(.24);c.scale(.55,.55);drawDecal(c,'star');c.restore();
  return image;
}
function repeated(image,mode){
  const dst=sheet(1152),c=dst.getContext('2d'),q=dst.width/3,n=image.width;
  for(const i of [-1,0,1])for(const j of [-1,0,1]){
    c.save();c.translate((i+1)*q,(j+1)*q);
    if(mode===1){
      c.drawImage(image,i>0?n-1:0,j>0?n-1:0,i?1:n,j?1:n,0,0,q,q);
    }else{
      if(mode===2){
        if(i){c.translate(q,0);c.scale(-1,1)}
        if(j){c.translate(0,q);c.scale(1,-1)}
      }
      c.drawImage(image,0,0,q,q);
    }
    c.restore();
  }
  return dst;
}
function remap(n,mode){
  if(mode===1)return clamp(n);
  const tile=Math.floor(n),u=n-tile;
  return mode===2&&tile%2!==0?1-u:u;
}
function raster(image,n){
  const tex=sheet(n),ctx=tex.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,n,n);
  const pixels=ctx.getImageData(0,0,n,n).data;
  // Explicit pixel blocks keep magnified texels sharp, including on WebKit.
  const blocks=n<=64?sheet(n*16):null;
  if(blocks){
    const g=blocks.getContext('2d');
    for(let row=0;row<n;row++)for(let col=0;col<n;col++){
      const k=(row*n+col)*4;
      g.fillStyle='rgb('+pixels[k]+','+pixels[k+1]+','+pixels[k+2]+')';
      g.fillRect(col*16,row*16,16,16);
    }
  }
  return {tex,pixels,blocks};
}
function coordsBox(w,h,triangle){
  const s=Math.max(1,Math.min(w,h)-(triangle?12:Math.min(w,h)>215?58:38));
  const x=(w-s)/2,y=(h-s)/2;
  return {s,x,y,project:([u,v])=>[x+s*u,y+s*(1-v)],uv:(a,b)=>[(a-x)/s,1-(b-y)/s]};
}
function ticks(c,box,multiple){
  const {x,y,s}=box;
  c.strokeStyle='#fffcff90';c.lineWidth=1;c.strokeRect(x,y,s,s);
  c.fillStyle='#ede9ff';c.textBaseline='middle';
  const list=multiple?[-1,0,1,2]:[0,1];
  const pad=s>162?14:10;
  c.textAlign='center';
  list.forEach((n,i)=>{
    const t=i/(list.length-1);
    c.fillText(n,x+s*t,y+s+pad);
    c.fillText(n,x-pad,y+s*(1-t));
  });
  c.fillStyle='#d5c8ff';
  c.fillText('U',x+s/2,y+s+pad);
  c.fillText('V',x-pad,y+s/2);
}
function crosshair(c,box,point){
  const [x,y]=box.project(point);
  c.save();c.setLineDash([4,4]);
  path(c,[[box.x,y],[x,y],[x,box.y+box.s]],null,'#312237cf',2,false);
  path(c,[[box.x,y],[x,y],[x,box.y+box.s]],null,'#fff',1,false);
  c.restore();mark(c,x,y,box.s<200?4:7);
}

function triangleView(c,box,image,left,w){
  const tri=(left?plane:rectUV).map(box.project),pin=blend(tri,w);
  if(left){
    // The texture-space triangle maps affinely onto the displayed face.
    const map=(x,y)=>blend(tri,weights(rectUV,[x,1-y]));
    const o=map(0,0),u=diff(map(1,0),o),v=diff(map(0,1),o);
    c.save();path(c,tri);c.clip();c.transform(...u,...v,...o);
    c.drawImage(image,0,0,1,1);c.restore();
  }else{
    c.drawImage(image,box.x,box.y,box.s,box.s);
    c.beginPath();c.rect(box.x,box.y,box.s,box.s);
    tri.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle='#160e339f';c.fill('evenodd');
  }
  path(c,tri,null,'#2a204d88',4);path(c,tri,null,'#fff',1.6);
  const small=box.s<205;
  tri.forEach((p,i)=>{
    path(c,[p,pin],null,'#30264ba3',2.8,false);
    path(c,[p,pin],null,hues[i],1.4,false);
    c.fillStyle=hues[i];c.beginPath();c.arc(...p,small?10:13,0,2*Math.PI);c.fill();
    c.fillStyle='#241830';c.textAlign='center';c.textBaseline='middle';
    c.fillText(labels[i],...p);
  });
  mark(c,...pin,small?4:7);
}

function baryLesson(root){
  const preset=[[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[1/3,1/3,1/3]];
  const image=motif();
  let m=preset[4];
  const {a,b,report,settings}=views(root,{
    left:'삼각형',right:'그림',leftCaption:'표면의 한 점',rightCaption:'UV',turn:false,
    controls:'<div>'+tabs('vertex',['A','B','C','AB 중점','중심'],4)+'<p class="uc-note" data-mix></p></div><div class="uco-weights">'+
      labels.map((label,i)=>'<div><span>'+label+'</span><span>('+fmt(rectUV[i])+')</span><i><b style="background:'+hues[i]+'"></b></i><output></output></div>').join('')+'</div>',
    hint:'삼각형 안을 누르거나 방향키로 점을 옮겨 보세요. 오른쪽 그림에서 같은 점을 찾을 수 있어요.'
  });
  a.classList.remove('uc-sky');
  function change(k){
    m=k;
    for(const el of settings.querySelectorAll('button'))el.setAttribute('aria-pressed',String(preset[el.dataset.index]===m));
    report.textContent=fmt(blend(rectUV,m));
    settings.querySelector('[data-mix]').textContent=m===preset[4]?'UV = (A + B + C) ÷ 3':
      (preset.includes(m)?'UV = ':'UV ≈ ')+labels.map((v,i)=>fixed(m[i])+' × '+v).join(' + ');
    settings.querySelectorAll('output').forEach((el,i)=>{
      el.textContent=(m[i]*100).toFixed(1)+'%';
      el.previousElementSibling.firstChild.style.width=100*m[i]+'%';
    });
    panels.forEach(panel=>panel.render());
  }
  const panels=[a,b].map((target,i)=>{
    const tri=i?rectUV:plane;
    return diagram(target,i?'그림의 UV 삼각형':'표면의 삼각형',
      (c,w,h)=>triangleView(c,coordsBox(w,h,true),image,!i,m),
      (x,y,w,h)=>change(pickTriangle(tri,coordsBox(w,h,true).uv(x,y))),
      pointKey((dx,dy)=>{
        const [x,y]=blend(tri,m);change(pickTriangle(tri,[x+dx,y+dy]));
      }));
  });
  const unbind=bind(root,(_,i)=>change(preset[i]));
  change(m);
  return {destroy(){unbind();panels.forEach(panel=>panel.destroy())}};
}

export function mountCoords(root,id){
  if(id==='triangle')return baryLesson(root);
  const wrap=id==='wrap',sizes=[8,16,32,64];
  let u=wrap?1.3:.405,v=.57,mode=wrap?0:1,grid,tiles;
  const range=wrap?[-1,2]:[0,1],image=motif();
  const {a,b,report,settings}=views(root,{
    left:wrap?'경계 밖':'원본',right:wrap?'원본':'텍셀',leftCaption:wrap?'입력 UV':'UV',
    rightCaption:wrap?'읽는 UV':'텍셀 번호',turn:false,
    controls:'<div>'+tabs('lookup',wrap?['반복','고정','거울 반복']:sizes.map(n=>n+'²'),mode)+
      '<div class="uco-sample"><i></i><output></output><span></span></div></div><div>'+
      slider('u','U',...range,u,'',.001)+slider('v','V',...range,v,'',.001)+'</div>',
    hint:wrap?'왼쪽에서 가운데 칸을 벗어나 보세요. 같은 위치에서 경계 처리 방식만 바꿔 보세요.':
      '모카의 얼굴을 누른 다음 해상도를 바꿔 보세요. 테두리로 표시한 한 칸이 선택한 텍셀이에요.'
  });
  a.classList.remove('uc-sky');
  const readout=document.createElement('span');readout.className='uc-value';a.nextElementSibling.append(readout);
  const sample=settings.querySelector('.uco-sample');
  function mapped(){return wrap?[remap(u,mode),remap(v,mode)]:[u,v]}
  function cell(){return mapped().map(q=>Math.min(Math.floor(q*grid.tex.width),grid.tex.width-1))}
  function draw(c,w,h,left){
    const box=coordsBox(w,h),{x,y,s}=box;
    if(left||wrap){
      c.drawImage(left&&wrap?tiles:image,x,y,s,s);
      if(left&&wrap){
        c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(x+s/3,y+s/3,s/3,s/3);
      }
      crosshair(c,box,left&&wrap?[(u+1)/3,(v+1)/3]:mapped());
    }else{
      const n=grid.tex.width,d=s/n,[i,j]=cell();
      c.imageSmoothingEnabled=false;c.drawImage(grid.blocks,x,y,s,s);
      if(d>=5)for(let k=1;k<n;k++){
        c.strokeStyle='#281a4155';c.lineWidth=.75;c.beginPath();
        c.moveTo(x+d*k,y);c.lineTo(x+d*k,y+s);c.moveTo(x,y+d*k);c.lineTo(x+s,y+d*k);c.stroke();
      }
      const r=[x+i*d,y+(n-j-1)*d,d,d];
      c.strokeStyle='#281a41';c.lineWidth=4;c.strokeRect(...r);
      c.strokeStyle='#fff';c.lineWidth=1.8;c.strokeRect(...r);
      if(d<5)mark(c,r[0]+d/2,r[1]+d/2,6);
    }
    ticks(c,box,left&&wrap);
  }
  function move(x,y){
    const limit=n=>clamp(Math.round(n*1000)/1000,...range);
    u=limit(x);v=limit(y);
    setSlider(root,'u',u);setSlider(root,'v',v);
    readout.textContent=fmt([u,v]);
    const [i,j]=cell(),n=grid.tex.width,idx=4*((n-1-j)*n+i);
    const color='#'+Array.from(grid.pixels.slice(idx,idx+3),ch=>ch.toString(16).padStart(2,'0')).join('').toUpperCase();
    report.textContent=wrap?fmt(mapped()):i+', '+j;
    sample.querySelector('i').style.background=color;
    sample.querySelector('output').textContent=color;
    sample.querySelector('span').textContent=wrap?'읽은 색':n+' × '+n+' 텍셀';
    panels.forEach(p=>p.render());
  }
  const panels=[a,b].map((node,i)=>{
    const input=!i&&wrap;
    return diagram(node,i?'그림에서 읽는 위치':'UV 위치 선택',(c,w,h)=>draw(c,w,h,!i),
      (x,y,w,h)=>{
        const [s,t]=coordsBox(w,h).uv(x,y);
        move(input?3*s-1:clamp(s),input?3*t-1:clamp(t));
      },pointKey((dx,dy)=>move(u+dx,v+dy)));
  });
  function choose(i){
    mode=i;
    if(wrap){
      tiles=repeated(image,i);
      grid??=raster(image,image.width);
    }else grid=raster(image,sizes[mode]);
    move(u,v);
  }
  const unbind=bind(root,(_,i)=>choose(i),(key,n)=>key==='u'?move(n,v):move(u,n));
  choose(mode);
  return {destroy(){unbind();panels.forEach(p=>p.destroy())}};
}
