import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const scope={};vm.createContext(scope);
for(const file of ['impact-presets.js','impact-decks.js'])vm.runInContext(readFileSync(new URL('../'+file,import.meta.url),'utf8'),scope);
const {create,move}=scope.impactDecks;
test('moving and tuning a card leaves the other attack deck unchanged across saving',()=>{
 const state=create();move(state,'muzzle',false);state.decks.normal.effects.muzzle.value=12;
 const restored=create(JSON.parse(JSON.stringify(state)));
 assert.equal(restored.decks.normal.effects.muzzle.on,false);assert.equal(restored.decks.normal.effects.muzzle.value,12);
 assert.equal(restored.decks.heavy.effects.muzzle.on,true);assert.equal(restored.decks.heavy.effects.muzzle.value,95);
 move(restored,'muzzle',true,'hitstop');assert.equal(restored.decks.normal.order[0],'muzzle');assert.equal(restored.decks.normal.effects.muzzle.value,12);
});
test('invalid storage cannot add cards, duplicate them, or exceed engine limits',()=>{
 const state=create({active:'unknown',decks:{normal:{order:['bad','shake','shake'],effects:{shake:{on:true,value:99999},zoom:{value:'oops'}}}}});
 assert.equal(state.active,'normal');assert.equal(state.decks.normal.order.length,26);assert.equal(new Set(state.decks.normal.order).size,26);
 assert.equal(state.decks.normal.effects.shake.value,16);assert.equal(state.decks.normal.effects.zoom.value,4);
 assert.equal(move(state,'unknown',true),false);
});
