const $=id=>document.getElementById(id),canvas=$('view'),gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true});
const cases=await fetch('./generated/functions.json').then(r=>r.json());let stopped=false,running=false,program=null,current=cases[0],report={date:'2026-12-01',sourceCommit:'eedc89ba80088e3037cd4b8c739bc658a9e850db',scope:'47 explicit function hosts: diagnostic fields or upstream tool scenes. Not full educational ports or pixel equivalence.',results:[]};
const vertex='#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
function compile(source){
 const shaders=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((type,index)=>{const s=gl.createShader(type);gl.shaderSource(s,index?source:vertex);gl.compileShader(s);return s;});
 const p=gl.createProgram();shaders.forEach(s=>gl.attachShader(p,s));gl.linkProgram(p);const passed=gl.getProgramParameter(p,gl.LINK_STATUS),log=[...shaders.map(s=>gl.getShaderInfoLog(s)),gl.getProgramInfoLog(p)].filter(Boolean).join('\n');shaders.forEach(s=>gl.deleteShader(s));return {p,passed,log};
}
function render(p,item,{size=384,output=0,slice=0,scale=item.scale}={}){
 canvas.width=size;canvas.height=Math.round(size*.75);gl.useProgram(p);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform2f(gl.getUniformLocation(p,'uResolution'),canvas.width,canvas.height);gl.uniform1f(gl.getUniformLocation(p,'uScale'),scale);gl.uniform1f(gl.getUniformLocation(p,'uSlice'),slice);gl.uniform1i(gl.getUniformLocation(p,'uOutput'),output);gl.uniform1i(gl.getUniformLocation(p,'uView'),output);gl.uniform1f(gl.getUniformLocation(p,'uLightAzimuth'),.7);
 gl.drawArrays(gl.TRIANGLES,0,3);const data=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
 let min=255,max=0,invalid=0,hash=2166136261;for(let i=0;i<data.length;i+=4){const v=(data[i]+data[i+1]+data[i+2])/3;min=Math.min(min,v);max=Math.max(max,v);if(data[i]===255&&data[i+1]===0&&data[i+2]===255)invalid++;hash=Math.imul(hash^data[i],16777619);hash=Math.imul(hash^data[i+1],16777619);hash=Math.imul(hash^data[i+2],16777619);}
 return {output,slice,scale,size:[canvas.width,canvas.height],min,max,invalidPixels:invalid,hash:hash>>>0,glError:gl.getError()};
}
function paint(){
 $('case-title').textContent=current.title;$('case-note').textContent=current.note;$('case-question').textContent=current.question;$('source').href=current.source_url;$('entry').textContent=current.entry;
 $('legend').textContent=current.kind==='upstream-scene'?'원본 예제의 RGB 조명 결과 · 보조 출력은 낮은 시점입니다.':`기본: ${current.primary} · 보조: ${current.secondary} (0–1로 제한). `+({'diagnostic-height':'높이는 0.5 + atan(h × 8) / π로 밝기에 대응합니다.','diagnostic-distance':'파랑은 바깥, 황토색은 안쪽, 흰 선은 거리 0 부근입니다.','diagnostic-mask':'0은 검정, 1은 흰색입니다.','diagnostic-color':'선형 RGB를 0–1로 제한하고 1/2.2 감마로 표시합니다.'}[current.kind]);
 $('scale').disabled=$('slice').disabled=current.kind==='upstream-scene';
}
async function select(id){if(running)return;current=cases.find(c=>c.id===id);if(program){gl.deleteProgram(program);program=null;}paint();$('scale').value=current.scale;$('slice').value=0;$('output').value=0;
 const {p,passed,log}=compile(await fetch('./generated/'+current.file).then(r=>r.text()));if(!passed){gl.deleteProgram(p);$('status').textContent='컴파일 실패: '+log;return;}program=p;render(program,current);}
for(const c of cases){const o=document.createElement('option');o.value=c.id;o.textContent=c.title+' · '+c.id;$('case-list').append(o);}
$('case-list').onchange=()=>select($('case-list').value);
function draw(){if(program&&!running)render(program,current,{output:Number($('output').value),slice:Number($('slice').value),scale:Number($('scale').value)});}
for(const id of ['scale','slice'])$(id).onchange=draw;$('output').onchange=draw;$('draw').onclick=draw;
$('stop').onclick=()=>stopped=true;
function update(){report.total=report.results.length;report.passed=report.results.filter(r=>r.passed).length;report.failed=report.total-report.passed;$('report').value=JSON.stringify(report,null,2);$('status').textContent=`검사 ${report.total} / 47 · 통과 ${report.passed} · 점검 필요 ${report.failed}`;}
$('run').onclick=async()=>{
 stopped=false;running=true;report.results=[];$('sheet').replaceChildren();$('run').disabled=true;$('stop').disabled=false;$('case-list').disabled=true;
 try{for(const item of cases){if(stopped)break;const {p,passed,log}=compile(await fetch('./generated/'+item.file).then(r=>r.text()));
 const result={id:item.id,sha256:item.sha256,assembly_sha256:item.assembly_sha256,assembly_paths:item.assembly_paths,kind:item.kind,compiled:passed,log,frames:[]};
 if(passed){
 result.frames.push(render(p,item,{size:160}));
 const figure=document.createElement('figure'),thumb=document.createElement('canvas'),caption=document.createElement('figcaption'),button=document.createElement('button');thumb.width=320;thumb.height=120;thumb.getContext('2d').drawImage(canvas,0,0);button.type='button';button.style.cssText='padding:0;border:0;display:block';button.setAttribute('aria-label',item.title+' 살펴보기');button.append(thumb);button.onclick=()=>{$('case-list').value=item.id;select(item.id);$('case-list').scrollIntoView({block:'start'});};caption.textContent=item.id;figure.append(button,caption);$('sheet').append(figure);
 result.frames.push(render(p,item,{size:160,output:1,slice:0}));thumb.getContext('2d').drawImage(canvas,160,0);result.passed=result.frames.every(f=>!f.glError&&!f.invalidPixels)&&result.frames[0].max>result.frames[0].min;
 }else result.passed=false;
 gl.deleteProgram(p);report.results.push(result);update();await new Promise(resolve=>setTimeout(resolve,0));
 }}catch(e){report.error=String(e);update();}finally{running=false;$('run').disabled=false;$('stop').disabled=true;$('case-list').disabled=false;await select($('case-list').value);}
};
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
$('download').onclick=()=>download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'function-webgl-check.json');
$('save-sheet').onclick=()=>{const figures=[...$('sheet').children],c=document.createElement('canvas');c.width=1440;c.height=Math.ceil(figures.length/4)*180;const ctx=c.getContext('2d');ctx.fillStyle='#101112';ctx.fillRect(0,0,c.width,c.height);ctx.font='11px monospace';ctx.fillStyle='#eee';figures.forEach((f,i)=>{const x=i%4*360,y=Math.floor(i/4)*180;ctx.drawImage(f.querySelector('canvas'),x+20,y+8);ctx.fillText(f.querySelector('figcaption').textContent.slice(0,48),x+6,y+148);});c.toBlob(blob=>download(blob,'function-contact-sheet.png'));};
await select(current.id);
