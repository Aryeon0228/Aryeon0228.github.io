import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {LENS} from './focus-optics.mjs?v=cafde8e8ff0d';

// The viewpoint is fixed. Cycles renders the three models once, without DOF.
// R/G of the second (lossless, untagged) texture hold 11 bits of reciprocal
// axial distance, in 1/m. B restores radiance in the fairy lights for bokeh.
// Keep the full colour plate for the sharp pass, including during a resize.
const colorURL=new URL('./assets/focus/starfall.webp?v=a5ecf19df6ad',import.meta.url);
const depthURL=new URL('./assets/focus/starfall-depth.webp?v=af5ff9c347ff',import.meta.url);
const vertexShader=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quad=(fragmentShader,uniforms)=>new FullScreenQuad(
 new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false})
);

const PRE=`
uniform sampler2D tColor,tDepth;
uniform vec2 uTexel;
uniform float uS,uN,uF,uPx,uMax;
varying vec2 vUv;
void main(){
 vec2 o=uTexel*.5;
 vec3 c=(texture2D(tColor,vUv+vec2(-o.x,-o.y)).rgb+texture2D(tColor,vUv+vec2(o.x,-o.y)).rgb+
         texture2D(tColor,vUv+vec2(-o.x,o.y)).rgb+texture2D(tColor,vUv+o).rgb)*.25;
 // Sample Z at the pixel centre. Average the light separately at the
 // size of a blur texel so subpixel bulbs cannot flash on and off.
 vec2 z=texture2D(tDepth,vUv,-12.).rg;
 float energy=texture2D(tDepth,vUv).b;
 float inverseDistance=dot(z.rg,vec2(255./64.,255./16384.));
 // Signed blur on the sensor, in mm. Negative radius for near occluders.
 float disc=uF*uF/(uN*(uS*1000.-uF))*(uS*inverseDistance-1.);
 gl_FragColor=vec4(c*exp2(energy*4.),clamp(-disc*uPx*.5,-uMax,uMax));
}`;

// Gather along a sunflower spiral. A smaller blur radius needs fewer samples.
// Far surfaces cannot spill over a sharp foreground edge.
const GATHER=`
uniform sampler2D tHalf;
uniform vec2 uTexel;
uniform float uMax,uPoly,uRot;
varying vec2 vUv;
float iris(float a){
 const float seg=6.2831853/7.;
 return mix(1.,cos(seg*.5)/cos(mod(a+uRot,seg)-seg*.5),uPoly);
}
void main(){
 vec4 center=texture2D(tHalf,vUv,-10.);
 float radius=abs(center.a),total=1.,foreground=0.;
 vec3 col=center.rgb;
 float a=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2831853;
 float lod=max(0.,log2(max(radius*.18,.01)));
 float stride=clamp(radius*radius/296.,.165,3.1);
 float r=.78*sqrt(stride);
 for(int i=0;i<196;i++){
  if(r>=uMax)break;
  vec2 uv=vUv+vec2(cos(a),sin(a))*uTexel*r;
  vec4 s=textureLod(tHalf,uv,lod);
  float sr=abs(s.a);
  if(s.a>center.a)sr=min(sr,radius*2.);
  float m=smoothstep(r-.85,r+.85,sr*iris(a));
  col+=mix(col/total,s.rgb,m);
  total+=1.;
  if(s.a<0.)foreground=max(foreground,m*sr);
  a+=2.39996;
  // Only a closer silhouette can contribute beyond the local disc.
  r+=r>radius+1.?max(.56,stride/r):stride/r;
 }
 gl_FragColor=vec4(col/total,max(radius,foreground));
}`;

const COMP=`
uniform sampler2D tColor,tBlur;
uniform vec2 uTexel;
uniform float uExposure,uFlip;
varying vec2 vUv;
void main(){
 vec2 uv=vec2(vUv.x,mix(vUv.y,1.-vUv.y,uFlip));
 vec3 s=texture2D(tColor,uv).rgb;
 vec4 b=texture2D(tBlur,uv);
 vec2 dx=vec2(uTexel.x,0.),dy=vec2(0.,uTexel.y);
 vec3 soft=(b.rgb*4.+texture2D(tBlur,uv+dx).rgb+texture2D(tBlur,uv-dx).rgb+
            texture2D(tBlur,uv+dy).rgb+texture2D(tBlur,uv-dy).rgb)/8.;
 vec3 c=mix(s,soft,smoothstep(.35,1.4,b.a))*uExposure;
 gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`;

export async function createFocusPhoto(canvas,software=false){
 const loader=new THREE.TextureLoader();
 const [color,depth]=await Promise.all([loader.loadAsync(colorURL.href),loader.loadAsync(depthURL.href)]);
 color.colorSpace=THREE.SRGBColorSpace;
 depth.magFilter=THREE.NearestFilter;
 const context=software?null:canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false});
 if(!context||!context.getExtension('EXT_color_buffer_float')){
  // A canvas that has already acquired a GL context cannot switch to 2D.
  if(context){
   const next=canvas.cloneNode(false);
   canvas.replaceWith(next);
   canvas=next;
  }
  const {createCanvasPhoto}=await import('./focus-canvas.mjs?v=3f5ea4527be6');
  return createCanvasPhoto(canvas,color.image,depth.image);
 }
 const renderer=new THREE.WebGLRenderer({canvas,context});
 renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
 const half=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:false});
 const blur=half.clone();
 // Filter bright points at the sampling footprint of large defocus discs.
 half.texture.generateMipmaps=true;
 half.texture.minFilter=THREE.LinearMipmapLinearFilter;
 const U={
  tColor:{value:color},tDepth:{value:depth},tHalf:{value:half.texture},tBlur:{value:blur.texture},
  uTexel:{value:new THREE.Vector2()},uS:{value:.8},uN:{value:2},uF:{value:LENS.focal*1000},
  uPx:{value:1},uMax:{value:28},uPoly:{value:0},uRot:{value:0},uExposure:{value:1},uFlip:{value:0}
 };
 const pre=quad(PRE,U),gather=quad(GATHER,U),comp=quad(COMP,U);
 const frame=new THREE.Vector2(),readTargets=new Map();

 function develop(s,N,w,h,out,exposure=1){
  const hw=Math.max(1,Math.ceil(w/2)),hh=Math.max(1,Math.ceil(h/2));
  half.setSize(hw,hh);
  blur.setSize(hw,hh);
  U.uS.value=s;
  U.uN.value=N;
  U.uPx.value=hh/LENS.sensorHeight;
  // A bound on the largest possible blur across the 32 cm–3.31 m desk.
  const f=LENS.focal*1000,mm=f*f/(N*(s*1000-f))*Math.max(Math.abs(s/.32-1),Math.abs(s/3.31-1));
  U.uMax.value=Math.min(30,mm*U.uPx.value/2+1.5);
  U.uPoly.value=Math.min(1,Math.max(0,(N-2.8)/5.2))*.85;
  U.uRot.value=(16-N)*.08;
  U.uExposure.value=exposure;
  U.uTexel.value.set(1/w,1/h);
  renderer.setRenderTarget(half);
  pre.render(renderer);
  U.uTexel.value.set(1/hw,1/hh);
  renderer.setRenderTarget(blur);
  gather.render(renderer);
  U.uFlip.value=out?1:0;
  renderer.setRenderTarget(out);
  comp.render(renderer);
  renderer.setRenderTarget(null);
 }

 function drawTo(ctx,s,N,exposure=1){
  const {width,height}=ctx.canvas,key=width+'x'+height;
  if(!readTargets.has(key)){
   const target=new THREE.WebGLRenderTarget(width,height,{depthBuffer:false});
   const image=ctx.createImageData(width,height);
   readTargets.set(key,{target,image,pixels:new Uint8Array(image.data.buffer)});
  }
  const {target,image,pixels}=readTargets.get(key);
  develop(s,N,width,height,target,exposure);
  renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
  ctx.putImageData(image,0,0);
 }
 return {
  resize(w,h,ratio){
   renderer.setDrawingBufferSize(w,h,ratio);
   renderer.getDrawingBufferSize(frame);
  },
  draw(s,N){if(frame.x)develop(s,N,frame.x,frame.y,null);},
  drawTo,
  dispose(){
   for(const {target} of readTargets.values())target.dispose();
   for(const item of [pre,gather,comp]){item.material.dispose();item.dispose();}
   half.dispose();blur.dispose();color.dispose();depth.dispose();renderer.dispose();
  }
 };
}
