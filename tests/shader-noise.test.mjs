import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,sanitize,hash2,valueNoise,fractalNoise,maskValue,coverage} from '../shader-noise.mjs';
test('seed and lattice coordinates produce repeatable bounded noise',()=>{
 for(const seed of [0,42,65535])for(let x=-8;x<8;x++)for(let y=-8;y<8;y++){
  const h=hash2(x,y,seed);assert.ok(h>=0&&h<1);assert.equal(h,valueNoise(x,y,seed));assert.equal(h,hash2(x,y,seed));
 }
 assert.notEqual(hash2(3,5,42),hash2(3,5,43));
});
test('value noise is continuous across lattice boundaries',()=>{
 for(let i=-3;i<=3;i++){assert.ok(Math.abs(valueNoise(i-1e-6,.31,42)-valueNoise(i+1e-6,.31,42))<1e-5);}
});
test('single octave and zero gain reduce to original noise; normalized sums stay bounded',()=>{
 for(let i=0;i<100;i++){
  const x=i*.13,y=i*.071;
  assert.equal(fractalNoise(x,y,{...DEFAULTS,octaves:1}),valueNoise(x,y,DEFAULTS.seed));
  assert.equal(fractalNoise(x,y,{...DEFAULTS,gain:0}),valueNoise(x,y,DEFAULTS.seed));
  const f=fractalNoise(x,y,{...DEFAULTS,octaves:6,gain:1});assert.ok(f>=0&&f<=1);
 }
});
test('zero-width masks define equality and smooth masks have expected endpoints',()=>{
 assert.equal(maskValue(.5,.5,0),1);assert.equal(maskValue(.499,.5,0),0);
 assert.ok(Math.abs(maskValue(.4,.5,.2))<1e-12);assert.ok(Math.abs(maskValue(.6,.5,.2)-1)<1e-12);assert.equal(maskValue(.5,.5,.2),.5);
});
test('higher threshold never increases selection and extremes select none/all',()=>{
 let last=1;
 for(let threshold=0;threshold<=1;threshold+=.1){const c=coverage({...DEFAULTS,threshold},24);assert.ok(c<=last);last=c;}
 assert.equal(coverage({...DEFAULTS,threshold:0,softness:0},24),1);
 assert.equal(coverage({...DEFAULTS,threshold:1,softness:0},24),0);
});
test('persisted or numeric inputs cannot introduce nonfinite values or excessive cost',()=>{
 const p=sanitize({scale:Infinity,seed:-5,octaves:999,lacunarity:2.37,gain:NaN,threshold:'bad'});
 assert.equal(p.scale,DEFAULTS.scale);assert.equal(p.seed,0);assert.equal(p.octaves,6);assert.equal(p.lacunarity,2.4);assert.equal(p.gain,DEFAULTS.gain);assert.equal(p.threshold,DEFAULTS.threshold);
 assert.deepEqual(sanitize(null),DEFAULTS);
});
