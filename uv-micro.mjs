import {clamp, encode, half, layout, makeBase, readTexel, sample, SIZE} from './uv-micro-sampling.mjs?v=ad03eab19590';
import {createLabels} from './uv-micro-labels.mjs?v=f13f25c6995a';

const lensSize = 6;
const colour = texel => '#' + [0,1,2].map(i=>encode(texel[i]).toString(16).padStart(2,'0')).join('').toUpperCase();
const percent = weight => (Math.round(weight * 1000) / 10).toFixed(1) + '%';
const range = (key,name,max,step) => `<label class="um-control">
  <span>${name} <output data-value="${key}"></output></span>
  <input type="range" min="0" max="${max}" step="${step}" data-set="${key}" aria-label="${name}">
</label>`;

function microscope(id) {
  const filtering = id === 'filter';
  const canvas = (key,title) => `<div><div class="um-row">${title} <span data-value="${key}"></span></div>
    <canvas width="768" height="768" tabindex="0" role="application" aria-label="${title}. 방향키로 점 이동, Shift와 함께 누르면 한 칸 이동. Home 키로 딸기 가장자리 선택" data-${key}></canvas>
  </div>`;
  return `<div class="um-view">
    <div class="um-picture">
      ${canvas('atlas','UV 배치')}
      ${canvas('lens','확대경')}
      <div class="um-tools">
        <span>터치 또는 방향키로 점 이동</span>
        <button type="button" data-edge>딸기 끝으로 ↺</button>
      </div>
    </div>
    <div class="um-settings">
      ${filtering ? `<div class="um-choices" role="group" aria-label="필터">
        <button type="button" data-filter="point">최근접</button>
        <button type="button" data-filter="linear">바이리니어</button>
      </div>` : `
      ${id === 'mip' ? range('mip','상대 거리',4,1) : ''}
      <div class="um-sliders">
        ${range('gap','조각 간격',16,2)}
        ${range('extension','색 확장',8,1)}
      </div>`}
      <div class="um-result">
        <div class="um-row">읽은 색 <span data-value="colour"></span></div>
        ${filtering ? `<div class="um-row">가중치<span data-value="cells"></span></div>
          <div class="um-weights"></div>` : `<div class="um-row">${id === 'mip' ? '밉맵 단계' : 'UV 점유율'} <span data-value="metric"></span></div>`}
        <div class="um-bar" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="um-shares">${['딸기','민트','빈칸'].map(name=>`<span>${name} <output></output></span>`).join('')}</div>
      </div>
      <p data-tip role="status"></p>
    </div>
  </div>`;
}

function basePixels(image) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(SIZE,SIZE);
  for(let p=0, t=0; p<pixels.data.length; p+=4,t+=5) {
    for(let i=0; i<3; i++) pixels.data[p+i] = encode(image.data[t+i]);
    pixels.data[p+3] = 255;
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

function windowAt(xy, level) {
  const step = SIZE / level.size;
  const [x,y] = xy.map(t=>clamp(Math.round(t/step - lensSize/2), 0, level.size-lensSize));
  return {x,y,step};
}

function outline(ctx,x,y,w,h,line=3) {
  ctx.strokeStyle = '#141822cf';
  ctx.lineWidth = line*2.3;
  ctx.strokeRect(x,y,w,h);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = line;
  ctx.strokeRect(x,y,w,h);
}

function mark(ctx,x,y) {
  ctx.beginPath();
  ctx.arc(x,y,16,0,Math.PI*2);
  ctx.strokeStyle = '#191a26';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.stroke();
}

function drawAtlas(canvas,pixels,rect,xy,win) {
  const ctx=canvas.getContext('2d'), scale=canvas.width/SIZE;
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(pixels,0,0,canvas.width,canvas.height);
  // Solid outlines delimit the UVs, not the extended texels.
  ctx.strokeStyle='#242534c0';
  ctx.lineWidth=3;
  for (const x of [rect.x, SIZE-rect.edge]) {
    ctx.strokeRect(x*scale,rect.y*scale,rect.width*scale,rect.height*scale);
  }
  const unit=scale*win.step;
  outline(ctx,win.x*unit,win.y*unit,lensSize*unit,lensSize*unit,4);
  if(win.step>1) mark(ctx,xy[0]*scale,xy[1]*scale);
}

function drawLens(canvas,level,xy,win,result) {
  const ctx = canvas.getContext('2d'), span=canvas.width/lensSize;
  for(let y=0; y<lensSize; y++) for(let x=0; x<lensSize; x++) {
    ctx.fillStyle=colour(readTexel(level,win.x+x,win.y+y));
    ctx.fillRect(x*span,y*span,span,span);
    ctx.lineWidth=2;
    ctx.strokeStyle='#0d213d47';
    ctx.strokeRect(x*span,y*span,span,span);
  }
  for(const {u,v,weight} of result.samples) {
    const x=(u-win.x)*span, y=(v-win.y)*span;
    if (!weight) continue;
    outline(ctx,x+4,y+4,span-8,span-8,4);
    // Area of each disc is proportional to its interpolation weight.
    ctx.beginPath();
    ctx.arc(x+span/2,y+span/2,span*.3*Math.sqrt(weight),0,Math.PI*2);
    ctx.fillStyle='#20203599';
    ctx.fill();
    ctx.lineWidth=3;
    ctx.strokeStyle='#ffffffdf';
    ctx.stroke();
  }
  mark(ctx,(xy[0]/win.step-win.x)*span,(xy[1]/win.step-win.y)*span);
}

function message(id,state,result) {
  const [pink,mint,blank] = result.shares;
  if(id==='filter') {
    if(state.filter==='point') return '가장 가까운 칸 하나에서만 색을 읽어요. 점을 경계 너머로 옮겨 보세요.';
    if(result.samples.some(t=>t.weight===1)) return '칸의 정중앙에서는 그 칸이 100%를 차지해요. 점을 조금 옮겨 보세요.';
    return '원이 클수록 그 칸의 색을 많이 써요. 각 색에 가중치를 곱해 더하면 최종 색이 돼요.';
  }
  if(!state.pinned) {
    if(blank===1) return '이 위치에는 색을 채우지 않았어요. 딸기와 민트가 만나는 쪽을 눌러 보세요.';
    if(pink>0 && mint>0) return '두 조각의 색이 함께 잡혔어요. 확대경에서 점을 한쪽으로 옮겨 보세요.';
    if(blank>0) return '빈칸의 어두운 바탕색이 섞였어요. 색 확장을 바꿔 보세요.';
    return '이 점에는 한 조각의 색만 들어와요. 딸기 끝으로 돌아가 다른 설정을 비교해 보세요.';
  }
  if(mint>0) {
    if(id==='mip' && state.mip>0) return '한 칸에 더 넓은 영역이 담겨요. 조각 간격을 넓혀 민트색을 분리해 보세요.';
    return '딸기 쪽인데 민트색이 섞였어요. 두 조각의 간격을 2 px 벌려 보세요.';
  }
  if(blank>0) return '민트색이 빠진 자리에 빈칸의 어두운 색이 섞였어요. 가장자리 색을 더 넓게 확장해 보세요.';
  if(id==='mip') return '이 거리에서는 딸기색만 남아요. 거리를 더 늘리거나 간격을 좁혀 비교해 보세요.';
  return '딸기 가장자리가 깨끗해졌어요. 색을 확장해도 UV 조각의 면적은 그대로예요.';
}

export function mountMicro(root,id) {
  const view=document.createElement('div');
  view.className='um-demo';
  view.innerHTML=microscope(id);
  root.replaceChildren(view);
  const find=selector=>view.querySelector(selector);
  const all=selector=>view.querySelectorAll(selector);
  const value=key=>find('[data-value="'+key+'"]');
  const atlas=find('[data-atlas]'), lens=find('[data-lens]');
  const labels=createLabels();
  let state, rect, pixels, levels, win, drag;

  function build() {
    rect=layout(state.gap);
    levels=[makeBase(rect,state.extension,labels(rect))];
    pixels=basePixels(levels[0]);
  }

  function draw() {
    const {mip,filter}=state;
    if (state.pinned) state.xy=[rect.edge-.25,SIZE/2];
    const {xy}=state;
    while(levels.length<=mip) levels.push(half(levels[levels.length-1]));
    const level=levels[mip], result=sample(level,xy,filter);
    win=drag?.frame || windowAt(xy,level);
    drawAtlas(atlas,pixels,rect,xy,win);
    drawLens(lens,level,xy,win,result);
    value('atlas').textContent='128 × 128';
    value('lens').textContent='6 × 6 칸';
    for (const input of all('[data-set]')) {
      const field=input.dataset.set;
      const text=field==='mip' ? 2**mip+'배' : state[field]+' px';
      value(field).textContent=text;
      input.value=state[field];
      input.setAttribute('aria-valuetext',text);
    }
    all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
    const swatch=colour(result.sum);
    value('colour').innerHTML='<i style="background:'+swatch+'"></i>'+swatch;
    if(id==='filter') {
      value('cells').textContent=filter==='point' ? '한 칸' : '네 칸';
      find('.um-weights').innerHTML=result.samples.map(t=>
        '<span><i style="background:'+colour(t.texel)+'"></i>'+percent(t.weight)+'</span>'
      ).join('');
    } else {
      value('metric').textContent=id==='mip' ? mip+' · '+level.size+' × '+level.size : percent(rect.width*rect.height*2/SIZE**2);
    }
    all('.um-bar i').forEach((part,i)=>part.style.width=result.shares[i]*100+'%');
    all('.um-shares output').forEach((part,i)=>part.textContent=percent(result.shares[i]));
    const tip=message(id,state,result);
    if(find('[data-tip]').textContent!==tip) find('[data-tip]').textContent=tip;
  }

  function reset() {
    drag=null;
    const mip=id==='mip';
    state={gap:mip?2:0, extension:mip?1:0, mip:mip?3:0, filter:'linear', pinned:true};
    build();
    draw();
  }

  function place(x,y) {
    state.pinned=false;
    // Quantise positions for reproducible readings from touch, mouse and keys.
    state.xy=[x,y].map(t=>clamp(Math.round(t*4)/4,0,SIZE-.25));
    draw();
  }
  function follow(event) {
    if(!drag || event.pointerId!==drag.id || event.currentTarget!==drag.canvas) return;
    const bounds=drag.canvas.getBoundingClientRect();
    const tx=clamp((event.clientX-bounds.left)/bounds.width,0,1);
    const ty=clamp((event.clientY-bounds.top)/bounds.height,0,1);
    const frame=drag.frame;
    if(frame) {
      const axis=(start,t)=>start*frame.step+clamp(t*lensSize*frame.step,.5*frame.step,(lensSize-.5)*frame.step);
      place(axis(frame.x,tx),axis(frame.y,ty));
    } else place(tx*SIZE,ty*SIZE);
  }
  for(const canvas of [atlas,lens]) {
    canvas.addEventListener('pointerdown',event=>{
      if(event.button!==0 || drag) return;
      drag={id:event.pointerId,canvas,frame:canvas===lens?win:null};
      canvas.setPointerCapture(event.pointerId);
      follow(event);
    });
    canvas.addEventListener('pointermove',follow);
    canvas.addEventListener('lostpointercapture',event=>{
      if(event.pointerId===drag?.id) {drag=null; draw();}
    });
    canvas.addEventListener('keydown',event=>{
      if(event.key==='Home') {event.preventDefault(); state.pinned=true; draw(); return;}
      const step=({ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]})[event.key];
      if(!step) return;
      event.preventDefault();
      const d=(event.shiftKey?1:.25)*(canvas===lens?win.step:1);
      place(state.xy[0]+step[0]*d,state.xy[1]+step[1]*d);
    });
  }
  find('[data-edge]').addEventListener('click',()=>{state.pinned=true; draw();});
  all('[data-set]').forEach(input=>input.addEventListener('input',()=>{
    const field=input.dataset.set;
    state[field]=Number(input.value);
    if(field!=='mip') build();
    draw();
  }));
  all('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
    state.filter=b.dataset.filter;
    draw();
  }));
  reset();
  return {reset,destroy(){view.remove();}};
}
