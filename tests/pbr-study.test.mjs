import test from 'node:test';import assert from 'node:assert/strict';
import {DEFAULTS,dielectricF0,iorFromF0,schlick,patinaAt,patinaMaps,hexLinear,sanitize} from '../pbr-study-math.mjs';
import {loadState,saveState} from '../lab-state.mjs';
import { readFileSync } from 'node:fs';
test('air/glass Fresnel reference and grazing endpoints',()=>{assert.ok(Math.abs(dielectricF0(1.5)-.04)<1e-12);assert.ok(Math.abs(iorFromF0(.04)-1.5)<1e-12);assert.equal(schlick(1,.04),.04);assert.equal(schlick(0,.04),1);assert.equal(dielectricF0(1),0);});
test('patina channels use one shared coverage mask, not green metal',()=>{for(let y=0;y<20;y++)for(let x=0;x<20;x++){const p=patinaAt(x/20,y/20,DEFAULTS);assert.ok(p.mask>=0&&p.mask<=1);assert.equal(p.metalness,1-p.mask);assert.ok(Math.abs(p.roughness-(.32*(1-p.mask)+.78*p.mask))<1e-12);assert.ok(p.baseColor.every(c=>Number.isFinite(c)&&c>=0&&c<=1));}});
test('raising threshold removes oxide; fixed seed reproduces every map byte',()=>{const a=patinaMaps(DEFAULTS,32),b=patinaMaps(DEFAULTS,32),c=patinaMaps({...DEFAULTS,threshold:.8},32);assert.deepEqual(a,b);assert.ok(c.coverage<a.coverage);for(let i=0;i<a.arrays.mask.length;i+=4)assert.equal(a.arrays.mask[i]+a.arrays.metalness[i],255);});
test('color channels are linearized and saved state survives unavailable storage',()=>{assert.ok(Math.abs(hexLinear('#808080')[0]-.21586)<.00001);assert.equal(sanitize({ior:Infinity}).ior,1.5);const bad={getItem(){throw Error();},setItem(){throw Error();}};assert.equal(loadState('x',1,bad),null);assert.equal(saveState('x',1,{},bad),false);});
test('GGX distribution broadens with roughness and stays finite',async()=>{const {ggxDistribution:d}=await import('../pbr-study-math.mjs');assert.ok(d(1,.1)>d(1,.8));assert.ok(d(.7,.8)>d(.7,.1));for(const r of [.04,.1,.5,1])for(let i=0;i<=100;i++)assert.ok(Number.isFinite(d(i/100,r))&&d(i/100,r)>0);});

test('WebKit sees the Three.js import map before loading the PBR module graph', () => {
  const html = readFileSync(new URL('../pbr-study.html', import.meta.url), 'utf8');
  const map = html.match(/<script[^>]*type="importmap"[^>]*>([^<]+)<\/script>/);
  const firstModule = html.search(/<script[^>]*type="module"/);
  assert.ok(map && map.index < firstModule);
  assert.ok(JSON.parse(map[1]).imports.three);
});
