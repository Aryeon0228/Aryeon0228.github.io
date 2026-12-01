import {fractalNoise,maskValue} from './shader-noise.mjs?v=006d126c703a';
export const DEFAULTS={roughness:.32,ior:1.5,color:'#5b80b8',scale:7,threshold:.5,softness:.12,seed:42,patinaRoughness:.78,light:35};
export const LIMITS={roughness:[.04,1,.01],ior:[1,2.5,.01],scale:[2,20,1],threshold:[0,1,.01],softness:[0,.4,.01],seed:[0,65535,1],patinaRoughness:[.04,1,.01],light:[-180,180,1]};
export function sanitize(p={}){const out={...DEFAULTS};for(const [k,[a,b,s]]of Object.entries(LIMITS)){if(typeof p[k]==='number'&&Number.isFinite(p[k]))out[k]=+Math.max(a,Math.min(b,Math.round(p[k]/s)*s)).toFixed(4);}if(/^#[0-9a-f]{6}$/i.test(p.color))out.color=p.color;return out;}
export const dielectricF0=(ior,outside=1)=>((ior-outside)/(ior+outside))**2;
export const iorFromF0=f0=>(1+Math.sqrt(f0))/(1-Math.sqrt(f0));
export const schlick=(cosTheta,f0)=>f0+(1-f0)*(1-Math.max(0,Math.min(1,cosTheta)))**5;
export const toLinear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
export const toSRGB=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055;
export const hexLinear=hex=>[1,3,5].map(i=>toLinear(parseInt(hex.slice(i,i+2),16)/255));
const copper=[.955,.638,.538],patina=hexLinear('#427d70');
export function patinaAt(u,v,p){
 const config={...p,octaves:4,lacunarity:2,gain:.5};
 const broad=fractalNoise(u*p.scale,v*p.scale,config);
 const streak=fractalNoise(u*p.scale*2.7,v*p.scale*.45,{...config,seed:p.seed+917});
 const mask=maskValue(broad*.75+streak*.25,p.threshold,p.softness);
 return {mask,baseColor:copper.map((c,i)=>c*(1-mask)+patina[i]*mask),metalness:1-mask,roughness:p.roughness*(1-mask)+p.patinaRoughness*mask};
}
export function patinaMaps(p,size=256){
 const arrays=Object.fromEntries(['baseColor','metalness','roughness','mask'].map(k=>[k,new Uint8ClampedArray(size*size*4)]));let total=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const q=patinaAt((x+.5)/size,1-(y+.5)/size,p),offset=(y*size+x)*4;total+=q.mask;
  for(const key of Object.keys(arrays)){const values=key==='baseColor'?q.baseColor.map(toSRGB):[q[key],q[key],q[key]];arrays[key].set([...values.map(v=>Math.round(v*255)),255],offset);}
 }
 return {arrays,coverage:total/(size*size),size};
}
// Isotropic GGX normal distribution, alpha = perceptualRoughness².
export function ggxDistribution(cosTheta,roughness){const a=Math.max(.04,roughness)**2,a2=a*a,d=cosTheta*cosTheta*(a2-1)+1;return a2/(Math.PI*d*d);}
