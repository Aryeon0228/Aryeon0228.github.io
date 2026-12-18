import { displayChannel } from './pbr-spheres.mjs?v=e9552411c3bf';

// A low-frequency cylindrical bend exposes the broad dielectric highlight.
// Local tangent-space slopes and pigment are held fixed as the lamp moves.
const materials = {
  denim: { name:'청바지', base:[.045,.112,.24], roughness:.68 },
  cotton:{ name:'면', base:[.72,.66,.53], roughness:.78 },
  paper: { name:'골판지', base:[.46,.243,.10], roughness:.72 }
};
const size = 336, tau = 2*Math.PI;
function threads(kind) {
  const field = new Float32Array(size*size*5);
  let seed = 127;
  function noise() {
    seed = Math.imul(seed,1664525) + 1013904223 | 0;
    return (seed>>>0)/4294967296 - .5;
  }
  for(let j=0;j<size;j++){
    const v = j/size;
    for(let i=0;i<size;i++){
      const u = i/size, idx = (i+j*size)*5;
      const bend = (u-.5)*1.45+.11*Math.sin(tau*(v*.81+u*1.3));
      const x = tau*(u*29+.16*Math.sin(4*v)+.04*Math.sin(39*v));
      const y = tau*(v*28+.24*Math.sin(6*u)+.035*Math.sin(23*u));
      const warp = Math.sin(x), weft = Math.sin(y);
      let du, dv, tint;
      if (kind==='denim') {
        const rib = (x-y)*.57, strand = Math.cos(rib);
        du = .19*Math.sin(rib)+.15*warp;
        dv = -.17*Math.sin(rib)+.12*weft;
        tint = .9+.32*strand+.09*Math.sin(3*x+y)+.14*warp;
      } else if (kind==='cotton') {
        const over = Math.sin(x*.5)*Math.sin(y*.5);
        du = .28*warp*(.57+over);
        dv = .28*weft*(.57-over);
        tint = .88+.09*(Math.cos(x)+Math.cos(y))+.06*Math.sin(y*3-x);
      } else {
        const ridge = x*.36;
        du = .14*Math.sin(ridge)+.035*warp;
        dv = .025*weft;
        tint = .95+.06*Math.cos(ridge)+.03*Math.cos(y*3);
      }
      field[idx] = Math.cos(bend);
      field[idx+1] = Math.sin(bend);
      field[idx+2] = du+.12*noise();
      field[idx+3] = dv+.12*noise();
      field[idx+4] = tint+.28*noise();
    }
  }
  return field;
}
export function createWeave() {
  const el = name=>document.getElementById('weave-'+name);
  let kind='denim', mode='on', field=threads(kind), frame;
  const parts = ['both','diffuse','spec'];
  const layers = parts.map(id=>{
    const canvas = el(id);
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    return {ctx,img:ctx.createImageData(size,size)};
  });
  const [all,body,spec] = layers.map(x=>x.img.data);
  function draw() {
    const angle = +el('light').value;
    const {name,base,roughness} = materials[kind];
    const phi = angle*Math.PI/180;
    const lx=Math.sin(phi)*.96, ly=.28, lz=Math.cos(phi)*.96;
    const norm = Math.sqrt(2+2*lz), hx=lx/norm, hy=ly/norm, hz=(1+lz)/norm;
    const a2 = roughness**4, f=.04+.96*(1-hz)**5;
    for (let k=0,i=0;k<field.length;k+=5,i+=4) {
      const ca=field[k], sa=field[k+1], dx=field[k+2], dy=field[k+3];
      const inv=1/Math.sqrt(1+dx*dx+dy*dy);
      const nx=mode==='off'?sa:(sa+dx*ca)*inv;
      const ny=mode==='off'?0:dy*inv;
      const nz=Math.max(.001,mode==='off'?ca:(ca-dx*sa)*inv);
      const nl=Math.max(0,nx*lx+ny*ly+nz*lz);
      const nh=Math.max(0,nx*hx+ny*hy+nz*hz);
      const d=a2/(Math.PI*(1+(a2-1)*nh*nh)**2);
      const vis=.5/(nl*Math.sqrt(a2+(1-a2)*nz*nz)+nz*Math.sqrt(a2+(1-a2)*nl*nl));
      const reflected=4.2*nl*d*vis*f+.006;
      const diffuse=field[k+4]*(1-f)*(.14+4.2*nl/Math.PI);
      for(let c=0;c<3;c++){
        const scatter=base[c]*diffuse;
        all[i+c]=displayChannel(scatter+reflected);
        body[i+c]=displayChannel(scatter);
        spec[i+c]=displayChannel(reflected);
      }
      if (mode==='map') {
        // One tangent normal, encoded as linear UNORM in all three channels.
        body[i]=127.5*(1+dx*inv);
        body[i+1]=127.5*(1+dy*inv);
        body[i+2]=127.5*(1+inv);
      }
      all[i+3]=body[i+3]=spec[i+3]=255;
    }
    layers.forEach(({ctx,img})=>ctx.putImageData(img,0,0));
    el('diffuse').nextElementSibling.textContent = mode==='map'?'노멀 맵':'확산 반사';
    for(const id of parts){
      const canvas=el(id);
      canvas.setAttribute('aria-label',name+' · '+canvas.nextElementSibling.textContent);
    }
    el('angle').textContent=angle===0?'가운데':(angle<0?'왼쪽 ':'오른쪽 ')+Math.abs(angle)+'°';
    el('note').textContent = mode==='map'?'가운데는 표면의 기울기를 색으로 기록한 맵이에요. 빛을 옮겨도 이 색은 변하지 않아요.':
      mode==='off'?'색 무늬와 큰 굽이는 남고, 작은 결을 따라 반짝이던 빛이 사라져요.':
      name+'의 가는 결을 따라 빛이 맺혀요. 노멀 맵을 끄고 오른쪽을 비교해 보세요.';
    for(const b of document.querySelectorAll('[data-weave]')) b.setAttribute('aria-pressed',String(kind===b.dataset.weave));
    for(const b of document.querySelectorAll('[data-weave-view]')) b.setAttribute('aria-pressed',String(mode===b.dataset.weaveView));
  }
  for(const b of document.querySelectorAll('[data-weave]')) b.addEventListener('click',()=>{
    kind=b.dataset.weave; field=threads(kind); draw();
  });
  for(const b of document.querySelectorAll('[data-weave-view]')) b.addEventListener('click',()=>{mode=b.dataset.weaveView; draw();});
  el('light').addEventListener('input',()=>{cancelAnimationFrame(frame); frame=requestAnimationFrame(draw);});
  draw();
  return () => { kind='denim'; mode='on'; field=threads(kind); el('light').value=-32; draw(); };
}
