import * as T from 'three';
import {makeCase,drawCase,lightCase,cameraPosition,cameraTarget} from './uv-case.mjs?v=c11bb2e3384e';
import {panels,corners,defaultUV} from './uv-panels.mjs?v=30f2fa6c5c02';

export function sheet(size=1024){
  const c=document.createElement('canvas'); c.width=c.height=size;
  return c;
}
export function paintGrid(ctx,n=22) {
  const step=ctx.canvas.width/n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    ctx.fillStyle=(x+y)%2?'#534b78':'#f2eaff';
    ctx.fillRect(x*step,y*step,step+.5,step+.5);
  }
}
const V=(...xyz)=>new T.Vector3(...xyz);
const axes=panels.map(({ids})=>{
  const [o,b,,d]=ids.map(i=>V(...corners[i]));
  const x=b.sub(o).normalize(),y=d.sub(o).normalize(),z=x.clone().cross(y);
  return {z,q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).invert()};
});
const home=V(...cameraPosition).sub(V(...cameraTarget));
const initial=new T.Spherical().setFromVector3(home);
let renderer;
export function stage(node, onPick, factory=makeCase) {
  const art=sheet(),ctx=art.getContext('2d');
  if(factory===makeCase)drawCase(ctx);
  let canvas;
  try {
    renderer??=new T.WebGLRenderer({antialias:true,alpha:true});
    canvas=renderer.domElement;
  }catch{
    node.innerHTML='<div class="uc-msg">3D를 보려면 WebGL 2와 그래픽 가속을 켜 주세요. 오른쪽 UV 실습은 계속할 수 있어요.</div>';
    const noop=()=>{};
    return {art,ctx,refresh:noop,reset:noop,fold:noop,select:noop,destroy:noop,uv:noop,face:noop,locate:noop,reference:noop};
  }
  canvas.className='uc-scene';canvas.tabIndex=0;canvas.setAttribute('aria-label','3D 모델. 드래그나 방향키로 회전하고 Home 키로 처음 시점으로 돌아갑니다.');
  const pin=document.createElement('i');pin.className='uc-mark';pin.hidden=true;
  node.append(canvas,pin);
  const map=new T.CanvasTexture(art);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,50);
  const unlight=lightCase(scene,renderer), item=factory(map);
  scene.add(item.group);
  const ray=new T.Raycaster(),orbit=initial.clone();
  const ctrl=new AbortController(),on=(name,fn)=>canvas.addEventListener(name,fn,{signal:ctrl.signal});
  let comparison=null,quads=defaultUV();
  let position=null,amount=0,request=0,drag=null,closed=false;
  const pieces=item.panels?.map((mesh,f)=>{
    mesh.material=mesh.material.clone();
    const {position,normal,uvLocal}=mesh.geometry.attributes;
    const flat=new T.BufferAttribute(new Float32Array(position.count*3),3);
    const {ids,w,h}=panels[f];
    const [o,b,,d]=ids.map(i=>V(...corners[i]));
    const ex=b.sub(o),ey=d.sub(o);
    for(let i=0;i<position.count;i++){
      const v=o.clone().addScaledVector(ex,uvLocal.getX(i)).addScaledVector(ey,uvLocal.getY(i));
      flat.setXYZ(i,v.x,v.y,v.z);
    }
    return {mesh,orig:position.clone(),norm:normal.clone(),flat,center:o.clone().addScaledVector(ex,.5).addScaledVector(ey,.5)};
  });
  function render(){
    request=0;
    const w=node.clientWidth||comparison?.clientWidth,h=node.clientHeight||comparison?.clientHeight;
    if(!w||!h||closed)return;
    const dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){
      renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    }
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const target=V(...cameraTarget).multiplyScalar(1-amount);
    const dist=initial.radius/Math.min(1,w/h);
    camera.position.setFromSpherical(orbit).normalize().multiplyScalar(dist).add(target);
    camera.lookAt(target);
    if(comparison?.clientWidth){
      item.updateUV(defaultUV());
      renderer.render(scene,camera);
      if(comparison.width!==canvas.width||comparison.height!==canvas.height){
        comparison.width=canvas.width;comparison.height=canvas.height;
      }
      comparison.getContext('2d').drawImage(canvas,0,0);
      item.updateUV(quads);
    }
    renderer.render(scene,camera);
    pin.hidden=true;
    if(position&&pieces){
      const {face,x,y}=position;
      const {mesh}=pieces[face],{position:pos,uvLocal}=mesh.geometry.attributes;
      // Interpolate on the actual rounded surface, including during unfolding.
      const idx=mesh.geometry.index.array, p=V(x,y,0);
      for(let k=0;k<idx.length;k+=3){
        const ids=[idx[k],idx[k+1],idx[k+2]];
        const tri=ids.map(i=>V(uvLocal.getX(i),uvLocal.getY(i),0));
        const weights=T.Triangle.getBarycoord(p,...tri,V());
        if(!weights||Math.min(weights.x,weights.y,weights.z)<-1e-5)continue;
        const world=V();
        ids.forEach((j,i)=>world.addScaledVector(V().fromBufferAttribute(pos,j),weights.getComponent(i)));
        mesh.localToWorld(world);
        const screen=world.clone().project(camera);
        ray.setFromCamera(screen,camera);
        const first=ray.intersectObjects(item.panels,false)[0];
        if(!first||world.distanceTo(camera.position)<first.distance+.012){
          pin.style.left=(screen.x+1)*50+'%';pin.style.top=(1-screen.y)*50+'%';pin.hidden=false;
        }
        break;
      }
    }
  }
  function schedule(){if(!request&&!closed)request=requestAnimationFrame(render)}
  const observer=new ResizeObserver(schedule);observer.observe(node);
  function reset(){orbit.copy(initial);schedule()}
  function face(i){
    if(amount<.5)orbit.setFromVector3(axes[i].z.clone().multiplyScalar(initial.radius)).makeSafe();
    else orbit.set(initial.radius,Math.PI/2,0);
    schedule();
  }
  function fold(t){
    amount=t;
    // Separate the faces before they rotate through one another. Settle into
    // the final atlas at full scale only after the side panels have turned.
    const ease=1-(1-t)**2.8;
    const spread=Math.sin(Math.PI*t);
    orbit.theta=initial.theta*(1-ease);orbit.phi=T.MathUtils.lerp(initial.phi,Math.PI/2,ease);
    item.details.visible=t<.045;
    for(const [f,{mesh,orig,norm,flat,center}] of pieces.entries()){
      const {u,v,du,dv}=panels[f],{z,q}=axes[f],{position,normal}=mesh.geometry.attributes;
      const end=V((u+du/2-.5)*2.68,(v+dv/2-.5)*2.68,0);
      const progress=f<2?ease:1-(1-t)**5;
      const move=center.clone().lerp(end,progress);
      move.z+=[.52,-.52,-.04,-.44,-.03,.19][f]*spread;
      move.x+=[-.045,.095,-.06,.09,-.05,.015][f]*spread;
      move.y+=[.075,.16,-.12,.02,-.06,-.085][f]*spread;
      mesh.quaternion.identity().slerp(q,progress);
      mesh.scale.setScalar(T.MathUtils.lerp(1,.205*2.68,ease)-.19*spread);
      mesh.position.copy(move.sub(center.clone().applyQuaternion(mesh.quaternion).multiplyScalar(mesh.scale.x)));
      for(let i=0;i<position.count;i++){
        const p=V().fromBufferAttribute(orig,i).lerp(V().fromBufferAttribute(flat,i),ease);
        const n=V().fromBufferAttribute(norm,i).lerp(z,ease).normalize();
        position.setXYZ(i,p.x,p.y,p.z);normal.setXYZ(i,n.x,n.y,n.z);
      }
      position.needsUpdate=normal.needsUpdate=true;
      mesh.geometry.computeBoundingSphere();
    }
    schedule();
  }
  function pick(x,y){
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height),camera);
    const hit=ray.intersectObjects(item.panels||[item.group],true)[0];
    if(!hit)return;
    if(!pieces){onPick?.(hit);return}
    const {object,point,face,uv}=hit;
    const ids=[face.a,face.b,face.c],{position,uvLocal}=object.geometry.attributes;
    const bary=T.Triangle.getBarycoord(object.worldToLocal(point),...ids.map(i=>V().fromBufferAttribute(position,i)),V());
    const local=new T.Vector2();
    ids.forEach((j,i)=>local.addScaledVector(new T.Vector2().fromBufferAttribute(uvLocal,j),bary.getComponent(i)));
    onPick?.(item.panels.indexOf(object),local.x,local.y,uv.x,uv.y);
  }
  function turn(dx,dy){orbit.theta-=dx;orbit.phi=T.MathUtils.clamp(orbit.phi+dy,.02,Math.PI-.02);schedule()}
  on('pointerdown',e=>{
    if(e.button||!e.isPrimary)return;
    drag={x:e.clientX,y:e.clientY,active:false};canvas.setPointerCapture(e.pointerId);
  });
  on('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active&&Math.hypot(dx,dy)<5)return;
    turn(dx*.011,dy*.011);drag={x:e.clientX,y:e.clientY,active:true};
  });
  on('pointerup',e=>{if(drag&&e.isPrimary&&!drag.active)pick(e.clientX,e.clientY);drag=null});
  on('lostpointercapture',()=>drag=null);
  on('keydown',e=>{
    const step={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[e.key];
    if(step)turn(...step);else if(e.key==='Home')reset();else if(e.key==='Enter'){
      const r=canvas.getBoundingClientRect();pick(r.x+r.width/2,r.y+r.height/2);
    }else return;
    e.preventDefault();
  });
  schedule();
  return {ctx,art,item,map,reset,face,fold,
    refresh(){map.needsUpdate=true;schedule()},
    locate(point){position=point;schedule()},
    select(faces){pieces.forEach(({mesh},i)=>{mesh.material.emissive.setHex(faces.includes(i)?0x392448:0)});schedule()},
    uv(value){quads=value;item.updateUV(value);schedule()},
    reference(node){
      comparison=document.createElement('canvas');comparison.className='uc-diagram';comparison.style.touchAction='pan-y';
      comparison.setAttribute('aria-label','원래 UV의 기준 모델');node.classList.add('uc-sky');node.append(comparison);
      observer.observe(node);schedule();
    },
    destroy(){
      closed=true;observer.disconnect();ctrl.abort();cancelAnimationFrame(request);unlight?.();
      const resources=new Set([map]);
      scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of [o.material].flat())if(m){resources.add(m);if(m.map)resources.add(m.map)}});
      resources.forEach(r=>r.dispose());renderer.renderLists.dispose();
      canvas.remove();pin.remove();
    }};
}

// Draw at CSS-pixel coordinates; pixel ratio never affects picking or UV maths.
export function diagram(node,label,draw,hit,keyboard){
  const c=document.createElement('canvas');
  c.className='uc-map';c.setAttribute('aria-label',label);node.append(c);
  let w,h;
  const render=()=>{
    w=node.clientWidth;h=node.clientHeight;if(!w||!h)return;
    const d=Math.min(2,devicePixelRatio);
    c.width=Math.round(w*d);c.height=Math.round(h*d);
    const g=c.getContext('2d');g.scale(d,d);
    g.font='500 13px "IBM Plex Mono", "IBM Plex Sans KR", sans-serif';
    draw(g,w,h);
  };
  const observer=new ResizeObserver(render);observer.observe(node);
  if(hit){
    c.tabIndex=0;
    const move=e=>{const b=c.getBoundingClientRect();hit(e.clientX-b.left,e.clientY-b.top,w,h,e)};
    c.onpointerdown=e=>{if(e.button||!e.isPrimary)return;c.setPointerCapture(e.pointerId);move(e)};
    c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))move(e)};
    c.onkeydown=keyboard;
  }else c.style.cssText='touch-action:pan-y;cursor:default';
  return {render,destroy:()=>observer.disconnect()};
}
