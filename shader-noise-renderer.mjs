import {sample,DEFAULTS} from './shader-noise.mjs?v=006d126c703a';
export const kernelGLSL = `
float hash2(ivec2 p, uint seed) {
 uint h=uint(p.x)*374761393u ^ uint(p.y)*668265263u ^ seed*1274126177u;
 h=(h^(h>>13u))*1274126177u;
 return float((h^(h>>16u))>>8u)/16777216.0;
}
float valueNoise(vec2 p,uint seed) {
 ivec2 cell=ivec2(floor(p)); vec2 f=fract(p);
 vec2 w=f*f*(3.0-2.0*f);
 return mix(mix(hash2(cell,seed),hash2(cell+ivec2(1,0),seed),w.x),
            mix(hash2(cell+ivec2(0,1),seed),hash2(cell+ivec2(1,1),seed),w.x),w.y);
}
float fractalNoise(vec2 p) {
 float sum=0.0,weight=0.0,amplitude=1.0,frequency=1.0;
 for(int i=0;i<6;i++) {
  if(i>=uOctaves) break;
  sum+=amplitude*valueNoise(p*frequency,uSeed+uint(i)*101u);
  weight+=amplitude; frequency*=uLacunarity; amplitude*=uGain;
 }
 return sum/weight;
}
float maskValue(float n) {
 if(uSoftness==0.0) return step(uThreshold,n);
 return smoothstep(uThreshold-uSoftness*0.5,uThreshold+uSoftness*0.5,n);
}`;
export const fragmentSource=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uScale,uThreshold,uSoftness,uLacunarity,uGain;
uniform int uOctaves,uStage;
uniform uint uSeed;
out vec4 fragColor;
${kernelGLSL}
void main() {
 vec2 uv=gl_FragCoord.xy/uResolution;
 vec2 p=uv*uScale;
 float n=valueNoise(p,uSeed), f=fractalNoise(p), m=maskValue(f);
 vec3 color;
 if(uStage==0) {
  vec2 cell=fract(p), edge=min(cell,1.0-cell);
  float grid=1.0-smoothstep(0.0,uScale/uResolution.x*1.2,min(edge.x,edge.y));
  color=mix(vec3(cell,0.18)*0.65+0.12,vec3(0.9),grid);
 } else if(uStage==1) color=vec3(n);
 else if(uStage==2) color=vec3(f);
 else if(uStage==3) color=vec3(m);
 else {
  // Two constant LINEAR colors, then sRGB encoding for display; not PBR lighting.
  vec3 linearColor=mix(vec3(0.055,0.085,0.14),vec3(0.48,0.64,0.44),m);
  color=mix(12.92*linearColor,1.055*pow(linearColor,vec3(1.0/2.4))-0.055,step(vec3(0.0031308),linearColor));
 }
 fragColor=vec4(color,1.0);
}`;
const vertexSource=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;
export const hlslReference = `// HLSL reference kernel. Bind parameters in your target graph.
// Kernel checked in Unity 6000.5 / Metal; graph/material integration remains unverified.
float hash2(int2 p, uint seed) {
 uint h=(uint)p.x*374761393u ^ (uint)p.y*668265263u ^ seed*1274126177u;
 h=(h^(h>>13u))*1274126177u;
 return (float)((h^(h>>16u))>>8u)/16777216.0;
}
float valueNoise(float2 p,uint seed) {
 int2 cell=(int2)floor(p);float2 f=frac(p),w=f*f*(3-2*f);
 return lerp(lerp(hash2(cell,seed),hash2(cell+int2(1,0),seed),w.x),
             lerp(hash2(cell+int2(0,1),seed),hash2(cell+int2(1,1),seed),w.x),w.y);
}
float noiseMask(float2 uv,float scale,uint seed,int octaves,
                float lacunarity,float gain,float threshold,float softness) {
 float sum=0,weight=0,amplitude=1,frequency=1;
 for(int i=0;i<6;i++) {if(i>=octaves)break;
  sum+=amplitude*valueNoise(uv*scale*frequency,seed+(uint)i*101u);
  weight+=amplitude;frequency*=lacunarity;amplitude*=gain;
 }
 float n=sum/weight;
 return softness==0 ? step(threshold,n) : smoothstep(threshold-softness*.5,threshold+softness*.5,n);
}`;
export function createRenderer(canvas) {
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)throw new Error('WebGL2를 사용할 수 없습니다. 브라우저의 그래픽 가속 설정을 확인해 주세요.');
 function compile(type,source){const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(log);}return shader;}
 const vert=compile(gl.VERTEX_SHADER,vertexSource),frag=compile(gl.FRAGMENT_SHADER,fragmentSource),program=gl.createProgram();
 gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.disable(gl.DITHER);
 const names=['Resolution','Scale','Threshold','Softness','Lacunarity','Gain','Octaves','Stage','Seed'];
 const loc=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,'u'+n)]));
 function render(p,stage=3){
  gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.uniform2f(loc.Resolution,canvas.width,canvas.height);
  for(const [name,key] of [['Scale','scale'],['Threshold','threshold'],['Softness','softness'],['Lacunarity','lacunarity'],['Gain','gain']])gl.uniform1f(loc[name],p[key]);
  gl.uniform1i(loc.Octaves,p.octaves);gl.uniform1ui(loc.Seed,p.seed);gl.uniform1i(loc.Stage,stage);gl.drawArrays(gl.TRIANGLES,0,3);
 }
 function verify(){
  // Compare actual GPU pixels against independent JS sampling, including hard boundaries.
  const old=[canvas.width,canvas.height];canvas.width=64;canvas.height=64;
  let maxError=0,count=0;
  for(const settings of [DEFAULTS,{...DEFAULTS,softness:0,threshold:.37},{...DEFAULTS,seed:65535,octaves:6,gain:.8,lacunarity:2.3}]){
   for(const stage of [1,2,3]){
    render(settings,stage);
    for(const [x,y] of [[2,3],[13,47],[31,32],[50,11],[61,60]]){
     const pixel=new Uint8Array(4);gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
     const expected=sample((x+.5)/64,(y+.5)/64,settings)[['','noise','fbm','mask'][stage]];
     maxError=Math.max(maxError,Math.abs(pixel[0]/255-expected));count++;
    }
   }
  }
  [canvas.width,canvas.height]=old;
  return {count,maxError,passed:maxError<=3/255};
 }
 return {render,verify,dispose(){gl.deleteProgram(program);}};
}
