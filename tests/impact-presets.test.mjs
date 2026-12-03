import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function setup({audioContext,silent=true}={}){
  const gradient={addColorStop(){}};
  const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>k.startsWith('create')?gradient:undefined),set:(o,k,v)=>(o[k]=v,true)});
  const canvas={getContext:()=>ctx,getBoundingClientRect:()=>({width:800,height:600}),addEventListener(){},removeEventListener(){}};
  const noop=()=>{};
  const scope={structuredClone,console,Math,ResizeObserver:class{observe(){} disconnect(){}},CustomEvent:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,
    document:{getElementById:id=>id==='arena'?canvas:null,querySelectorAll:()=>[],addEventListener:noop,removeEventListener:noop},
    window:{AudioContext:audioContext,impactI18n:{t:k=>k},dispatchEvent:noop,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})}};
  vm.createContext(scope);
  vm.runInContext(readFileSync(new URL('../impact-presets.js',import.meta.url),'utf8'),scope);
  vm.runInContext(readFileSync(new URL('../impact-lab.js',import.meta.url),'utf8'),scope);
  return {game:scope.window.createImpactGame(canvas,{manual:true,passive:true,silent,seed:42}),presets:scope.impactPresets};
}
function strike(game,preset){
  for(const [id,e] of Object.entries(preset)) game.setEffect(id,e.on,e.value);
  game.resetComparisonScene();game.attack();
  for(let i=0;i<100&&game.getState().hits===0;i++)game.step(.01);
  return game.getState();
}
test('normal and heavy hits keep damage identical while changing actual feedback',()=>{
  const {game,presets}=setup();const light=strike(game,presets.normal),heavy=strike(game,presets.heavy);
  assert.equal(light.hits,1);assert.equal(heavy.hits,1);assert.equal(light.targets[0].hp,heavy.targets[0].hp);
  assert.ok(heavy.freeze>light.freeze);assert.ok(heavy.shake>light.shake);
  assert.ok(heavy.feedback.impactParticles>light.feedback.impactParticles);
  assert.equal(light.feedback.shockwaves,0);assert.equal(heavy.feedback.shockwaves,1);game.destroy();
});
test('removed cards clear live feedback and preserve strength for re-adding',()=>{
  const {game,presets}=setup();strike(game,presets.heavy);
  for(const id of ['hitstop','shake','particles','shockwave'])game.setEffect(id,false);
  const state=game.getState();assert.equal(state.freeze,0);assert.equal(state.shake,0);
  assert.equal(state.feedback.impactParticles,0);assert.equal(state.feedback.shockwaves,0);
  assert.equal(state.effects.hitstop.value,105);game.setEffect('hitstop',true);assert.equal(game.getState().effects.hitstop.value,105);game.destroy();
});
test('reduced motion restores the selected combination',()=>{
  const {game,presets}=setup();strike(game,presets.normal);game.setReduced(true);
  assert.equal(game.getState().effects.shake.on,false);game.setReduced(false);
  assert.equal(game.getState().effects.shake.value,2);assert.equal(game.getState().effects.zoom.on,false);game.destroy();
});
test('additional hit effects create feedback and removing cards clears it immediately',()=>{
 const {game,presets}=setup();strike(game,presets.heavy);game.setEffect('screenflash',true,12);game.setEffect('scorch',true,9);
 game.resetComparisonScene();game.attack();for(let i=0;i<100&&!game.getState().hits;i++)game.step(.01);
 let f=game.getState().feedback;
 assert.ok(f.dust>0&&f.oil>0&&f.oilMarks>0&&f.lights>0&&f.cameraKick>0&&f.screenFlash>0&&f.casings>0);
 for(const id of ['screenflash','lighting','camerakick','casings','dust','oil'])game.setEffect(id,false);
 f=game.getState().feedback;for(const key of ['screenFlash','lights','cameraKick','casings','dust','oil','oilMarks'])assert.equal(f[key],0,key);
 game.destroy();
});
test('defeat keeps parts and slows simulation briefly; a wall shot creates scorch marks',()=>{
 const {game}=setup();game.setAll(false);game.setEffect('wreck',true,4);game.setEffect('slowmo',true,60);
 game.resetComparisonScene('break');game.attack();for(let i=0;i<100&&!game.getState().destroyed;i++)game.step(.01);
 assert.equal(game.getState().destroyed,1);assert.equal(game.getState().feedback.wrecks,1);assert.equal(game.getState().feedback.timeScale,.4);
 for(let i=0;i<70;i++)game.step(.01);assert.equal(game.getState().feedback.timeScale,1);
 game.setEffect('wreck',false);assert.equal(game.getState().feedback.wrecks,0);
 game.setEffect('scorch',true,9);game.resetComparisonScene('wall');game.attack();for(let i=0;i<120;i++)game.step(.01);
 assert.equal(game.getState().hits,0);assert.ok(game.getState().feedback.wallMarks>0);
 game.setEffect('scorch',false);assert.equal(game.getState().feedback.wallMarks,0);game.destroy();
});
test('bullet variation changes only appearance and reduced motion suppresses new flashes',()=>{
 const {game}=setup();game.setAll(false);game.setEffect('variation',true,70);game.resetComparisonScene();game.attack();
 assert.notEqual(game.getState().feedback.bulletVariation[0],1);
 for(let i=0;i<100&&!game.getState().hits;i++)game.step(.01);assert.equal(game.getState().targets[0].hp,90);
 for(const id of ['screenflash','lighting','camerakick','slowmo'])game.setEffect(id,true,10);
 game.setReduced(true);for(const id of ['screenflash','lighting','camerakick','slowmo'])assert.equal(game.getState().effects[id].on,false);
 game.setReduced(false);assert.equal(game.getState().effects.screenflash.on,true);game.destroy();
});

test('sound previews isolate layers without changing deck values, damage, or attack counts',async()=>{
  const started=[];
  const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
  const node=kind=>({kind,frequency:param(),gain:param(),connect(){},disconnect(){},start(){started.push(this);},stop(){}});
  class AudioContext {
    state='running';currentTime=0;sampleRate=8000;destination={};
    createGain(){return node('gain');}createOscillator(){return node('oscillator');}
    createBufferSource(){return node('noise');}createBiquadFilter(){return node('filter');}
    createBuffer(){return {getChannelData:()=>new Float32Array(2400)};}
    close(){this.state='closed';return Promise.resolve();}
  }
  const {game}=setup({audioContext:AudioContext,silent:false});
  game.setEffect('hitsound',false,55);
  const before=game.getState();
  for(const [layer,expected] of [['low',['sine']],['high',['triangle','noise']],['both',['sine','triangle','noise']]]){
    started.length=0;
    assert.equal(await game.previewImpactSound(layer),'played');
    assert.deepEqual(started.map(source=>source.kind==='oscillator'?source.type:source.kind),expected);
  }
  const after=game.getState();
  assert.deepEqual(after.effects,before.effects);
  assert.equal(after.shots,before.shots);assert.equal(after.hits,before.hits);
  assert.deepEqual(after.targets,before.targets);
  game.setPaused(true);started.length=0;
  assert.equal(await game.previewImpactSound('both'),'paused');assert.equal(started.length,0);
  game.destroy();assert.equal(await game.previewImpactSound('both'),'unavailable');
});
