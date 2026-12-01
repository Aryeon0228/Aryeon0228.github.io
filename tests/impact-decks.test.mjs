import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const scope={};vm.createContext(scope);
for(const file of ['impact-presets.js','impact-decks.js'])vm.runInContext(readFileSync(new URL('../'+file,import.meta.url),'utf8'),scope);
const {create,move}=scope.impactDecks;
test('moving and tuning a card leaves the other attack deck unchanged across saving',()=>{
 const state=create();move(state,'muzzle',false);state.decks.normal.effects.muzzle.value=70;
 const restored=create(JSON.parse(JSON.stringify(state)));
 assert.equal(restored.decks.normal.effects.muzzle.on,false);assert.equal(restored.decks.normal.effects.muzzle.value,70);
 assert.equal(restored.decks.heavy.effects.muzzle.on,true);assert.equal(restored.decks.heavy.effects.muzzle.value,95);
 move(restored,'muzzle',true,'hitstop');assert.equal(restored.decks.normal.order[0],'muzzle');assert.equal(restored.decks.normal.effects.muzzle.value,70);
});
test('invalid storage cannot add cards, duplicate them, or exceed engine limits',()=>{
 const state=create({active:'unknown',decks:{normal:{order:['bad','shake','shake'],effects:{shake:{on:true,value:99999},zoom:{value:'oops'}}}}});
 assert.equal(state.active,'normal');assert.equal(state.decks.normal.order.length,26);assert.equal(new Set(state.decks.normal.order).size,26);
 assert.equal(state.decks.normal.effects.shake.value,10);assert.equal(state.decks.normal.effects.zoom.value,4);
 assert.equal(move(state,'unknown',true),false);
});

test('old slider values migrate to the nearest level without changing card membership or order',()=>{
 const legacy=create();legacy.decks.normal.effects.muzzle={on:false,value:67};
 move(legacy,'muzzle',false,'hitstop');
 const migrated=create(legacy);
 assert.equal(migrated.decks.normal.effects.muzzle.value,70);
 assert.equal(migrated.decks.normal.effects.muzzle.on,false);
 assert.deepEqual(migrated.decks.normal.order,legacy.decks.normal.order);
 assert.equal(migrated.decks.heavy.effects.muzzle.value,95);
});
test('every adjustable effect has three ordered legal levels and presets retain their exact feel',()=>{
 const p=scope.impactPresets;
 for(const [id,max] of Object.entries(p.limits)){
  if(max===1){assert.equal(p.levels[id],undefined);continue;}
  const values=p.levels[id];assert.equal(values.length,3,id);
  assert.ok(values[0]>0&&values[0]<values[1]&&values[1]<values[2]&&values[2]<=max,id);
  for(const name of ['normal','heavy'])assert.ok(values.includes(p[name][id].value),name+':'+id);
 }
});
