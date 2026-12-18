import {planetGLSL} from './shader-planet.mjs?v=2c139a4df231';
import {compileGraph} from './shader-graph.mjs?v=a2820255c669';

const vert = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0.,1.);}';
const base = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize, uProbe;
uniform vec3 uOcean;
uniform float uTime, uSpin, uSun, uSea, uCloud, uStage;
uniform sampler2D uTexture;
uniform vec3 uParam[32];
uniform bool uTrace;
out vec4 fragColor;
int uPick;
vec2 aspect(){return uSize / min(uSize.x,uSize.y);}
vec3 safeDivide(vec3 a, vec3 b){
  return a / mix(min(b,vec3(-0.00001)),max(b,vec3(0.00001)),greaterThanEqual(b,vec3(0.0)));
}
vec3 threshold(vec3 a,vec3 center,float width){
  if(width<=0.0)return step(center,a);
  return smoothstep(center-width*0.5,center+width*0.5,a);
}
vec2 turn(vec2 uv,float angle){
  float c=cos(angle),s=sin(angle);
  return (mat2(c,s,-s,c)*((uv-0.5)*aspect()))/aspect()+0.5;
}
float shRandom(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float cellNoise(vec2 p){
  vec2 i=floor(p), f=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(shRandom(i),shRandom(i+vec2(1,0)),f.x),
             mix(shRandom(i+vec2(0,1)),shRandom(i+vec2(1)),f.x),f.y);
}
float layerNoise(vec2 p){
  return (cellNoise(p)+.5*cellNoise(p*2.+1.37)+.25*cellNoise(p*4.+3.5)+.125*cellNoise(p*8.+2.1))/1.875;
}
// Fold rotation and reflection into one of the star's ten equivalent edges.
float starDistance(vec2 uv,float radius,float ratio){
  vec2 p=(uv-0.5)*aspect();
  float sector=0.628318531;
  float phi=length(p)>0.000001?abs(mod(atan(p.x,p.y)+sector,2.0*sector)-sector):0.0;
  vec2 q=length(p)*vec2(cos(phi),sin(phi));
  vec2 a=vec2(max(0.001,radius),0.0);
  vec2 dir=a.x*clamp(ratio,0.05,1.0)*vec2(cos(sector),sin(sector))-a;
  vec2 r=q-a;
  vec2 closest=r-dir*clamp(dot(r,dir)/dot(dir,dir),0.0,1.0);
  return length(closest)*sign(dir.y*r.x-dir.x*r.y);
}
vec3 globeNormal(vec2 uv){
  vec2 q=(uv-0.5)*aspect()/0.412;
  return dot(q,q)>1.?vec3(0.):vec3(q,sqrt(max(0.,1.-dot(q,q))));
}
vec3 sunDirection(){float x=uSun+0.26;return normalize(vec3(-cos(x),0.54*cos(uSun)+0.1,sin(x)));}
`;
const main = `
void main(){
  uPick=uTrace?int(gl_FragCoord.x)/3:-1;
  vec2 uv=uTrace?uProbe:gl_FragCoord.xy/uSize;
  vec3 result=shade(uv);
  if(uTrace){
    uint f=floatBitsToUint(result[int(gl_FragCoord.x)%3]);
    fragColor=vec4(uvec4(f,f>>8u,f>>16u,f>>24u)&uvec4(255u))/255.0;
  }else fragColor=vec4(clamp(result,0.,1.),1.);
}`;

export function validateBody(body){
  const code=body.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,' ');
  if(body.length>8000||/[\0#\\]|\b(for|do|while|discard|uniform|layout|precision|gl_FragDepth|uPick|uTrace|uParam)\b/.test(code))
    throw Error('여기서는 반복문, 전처리문, 외부 선언 없이 색을 계산하는 함수 본문만 쓸 수 있어요.');
  let depth=0;
  for(const c of code){
    if(c==='{')depth++;
    if(c==='}'&&--depth<0)throw Error('닫는 중괄호가 많아요. 함수 안에 들어갈 코드만 적어 주세요.');
  }
  if(depth)throw Error('여는 중괄호와 닫는 중괄호의 수를 맞춰 주세요.');
  if(!/\breturn\b/.test(code))throw Error('마지막에 return vec3(uv, 0.0); 처럼 색을 돌려주세요.');
}
function source(body, planet){
  return base+(planet?planetGLSL:'')+'\nvec3 shade(vec2 uv){\n#line 1\n'+body+'\n}\n#line 9000\n'+main;
}

// A tiny texture is generated locally so the filtering lesson also works offline.
function createTile(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');
  const ramp=ctx.createLinearGradient(0,0,0,32);
  ramp.addColorStop(0,'#101939');ramp.addColorStop(1,'#936d9a');
  ctx.fillStyle=ramp;ctx.fillRect(0,0,32,32);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const dot=(a,b,r)=>(x-a)**2+(y-b)**2<r*r;
    if(dot(16,14,8)&&!dot(19,11,7)){ctx.fillStyle='#ffda91';ctx.fillRect(x,y,1,1);}
    if(y>24+2*Math.cos(.4*x)&&y>21){ctx.fillStyle='#36456e';ctx.fillRect(x,y,1,1);}
    if(y>27+1.5*Math.sin(.4*x)){ctx.fillStyle='#171d3a';ctx.fillRect(x,y,1,1);}
  }
  ctx.fillStyle='#fffde6';
  for(const [x,y,r] of [[5,12,1],[21,8,2],[9,4,0],[3,22,0],[27,4,0],[26,18,1],[16,11,0],[13,23,0]]){
    ctx.fillRect(x-r,y,1+2*r,1);ctx.fillRect(x,y-r,1,1+2*r);
  }
  return canvas;
}
export const initialScene=()=>({ocean:'#1b5c98',spin:0,sun:0,sea:.5,cloud:.6,stage:6,time:0});
export function createScreen(canvas,onReset){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
  if(!gl)throw Error('실험 화면에는 WebGL 2가 필요해요. 그래픽 가속을 켜고 다시 열어 주세요.');
  let program=null,key='',uniform={},model,texture,src=createTile(),buffer,vertex;
  const compile=(type,code)=>{
    const s=gl.createShader(type);
    gl.shaderSource(s,code);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
      const log=gl.getShaderInfoLog(s)||'렌더러가 코드를 읽지 못했어요.';
      gl.deleteShader(s);
      throw Error(log.replace(/ERROR:\s*\d+:(\d+):/g,'$1행 ·').slice(0,440));
    }
    return s;
  };
  function upload(image){
    src=image;
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  }
  function init(){
    key='';program=null;gl.disable(gl.DITHER);
    vertex=compile(gl.VERTEX_SHADER,vert);
    texture=gl.createTexture();
    buffer=gl.createFramebuffer();
    const color=gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,color);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,96,1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    upload(src);
  }
  function load(graph,custom){
    const next=compileGraph(graph);
    const manual=typeof custom==='string';
    if(manual)validateBody(custom);
    const code=source(manual?custom:next.shader,manual?/\bplanet(Day|City|Rim)?\s*\(/.test(custom):next.usesPlanet);
    if(code!==key){
      const frag=compile(gl.FRAGMENT_SHADER,code);
      const tmp=gl.createProgram();
      gl.attachShader(tmp,vertex);gl.attachShader(tmp,frag);
      gl.linkProgram(tmp);gl.deleteShader(frag);
      if(!gl.getProgramParameter(tmp,gl.LINK_STATUS)){
        const err=gl.getProgramInfoLog(tmp);
        gl.deleteProgram(tmp);throw Error(err);
      }
      if(program)gl.deleteProgram(program);
      gl.useProgram(tmp);program=tmp;key=code;
      uniform=Object.fromEntries(['uOcean','uSize','uProbe','uTrace','uTime','uSun','uSpin','uSea','uCloud','uStage','uParam[0]'].map(k=>[k,gl.getUniformLocation(program,k)]));
    }
    if(next.params.length)gl.uniform3fv(uniform['uParam[0]'],new Float32Array(next.params));
    model={...next,manual,steps:manual?[{label:'코드 결과',op:'out'}]:next.steps};
    return model;
  }
  function draw(scene,animate=false,probe=null){
    if(!program||gl.isContextLost())return;
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const scale=Math.min(devicePixelRatio||1.0,(animate?680:1250)/rect.width,2);
    const w=Math.max(1,Math.round(rect.width*scale)),h=Math.max(1,Math.round(rect.height*scale));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);gl.uniform2f(uniform.uSize,w,h);
    for(const prop of ['Sun','Spin','Sea','Cloud','Time','Stage'])gl.uniform1f(uniform['u'+prop],scene[prop.toLowerCase()]);
    if(uniform.uOcean){
      const rgb=scene.ocean.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
      gl.uniform3fv(uniform.uOcean,rgb);
    }
    gl.uniform1i(uniform.uTrace,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(!probe)return;
    const width=model.steps.length*3;
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
    gl.uniform2f(uniform.uProbe,...probe);gl.uniform1i(uniform.uTrace,1);
    gl.viewport(0,0,width,1);gl.drawArrays(gl.TRIANGLES,0,3);
    const bits=new Uint8Array(width*4);
    gl.readPixels(0,0,width,1,gl.RGBA,gl.UNSIGNED_BYTE,bits);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const data=new DataView(bits.buffer);
    return model.steps.map((s,i)=>[0,1,2].map(k=>data.getFloat32((i*3+k)*4,true)));
  }
  init();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onReset(false)});
  canvas.addEventListener('webglcontextrestored',()=>{init();onReset(true)});
  return {load,draw,upload,restoreTile(){upload(createTile())}};
}
