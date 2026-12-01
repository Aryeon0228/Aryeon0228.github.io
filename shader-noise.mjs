// Independent teaching implementation. No third-party shader source is copied.
export const DEFAULTS = Object.freeze({scale:8,threshold:0.5,softness:0.12,octaves:4,lacunarity:2,gain:0.5,seed:42});
export const LIMITS = Object.freeze({scale:[2,24,1],threshold:[0,1,0.01],softness:[0,0.5,0.01],octaves:[1,6,1],lacunarity:[1,3,0.1],gain:[0,1,0.05],seed:[0,65535,1]});
export function sanitize(input={}) {
 const clean={};
 for(const [key,[min,max,step]] of Object.entries(LIMITS)) {
  const raw=input?.[key], value=typeof raw==='number'&&Number.isFinite(raw)?raw:DEFAULTS[key];
  clean[key]=Number(Math.max(min,Math.min(max,Math.round(value/step)*step)).toFixed(4));
 }
 return clean;
}
export function hash2(x,y,seed) {
 // Integer arithmetic gives matching lattice values in JS and GLSL.
 let h=(Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(seed|0,1274126177))>>>0;
 h=Math.imul(h^(h>>>13),1274126177)>>>0;
 return ((h^(h>>>16))>>>8)/16777216;
}
const mix=(a,b,t)=>a+(b-a)*t;
export function valueNoise(x,y,seed) {
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 return mix(mix(hash2(ix,iy,seed),hash2(ix+1,iy,seed),u),mix(hash2(ix,iy+1,seed),hash2(ix+1,iy+1,seed),u),v);
}
export function fractalNoise(x,y,p) {
 let sum=0,weight=0,amp=1,freq=1;
 for(let i=0;i<p.octaves;i++){sum+=amp*valueNoise(x*freq,y*freq,p.seed+i*101);weight+=amp;freq*=p.lacunarity;amp*=p.gain;}
 return sum/weight;
}
export function maskValue(n,threshold,softness) {
 if(softness===0)return n>=threshold?1:0;
 const t=Math.max(0,Math.min(1,(n-threshold+softness/2)/softness));
 return t*t*(3-2*t);
}
export function sample(u,v,p){const x=u*p.scale,y=v*p.scale,n=valueNoise(x,y,p.seed),f=fractalNoise(x,y,p);return {noise:n,fbm:f,mask:maskValue(f,p.threshold,p.softness)};}
export function coverage(p,size=64){let sum=0;for(let y=0;y<size;y++)for(let x=0;x<size;x++)sum+=sample((x+.5)/size,(y+.5)/size,p).mask;return sum/(size*size);}
export function stepCurve(n,p){return maskValue(n,p.threshold,p.softness);}
