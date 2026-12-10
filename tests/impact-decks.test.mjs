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
 assert.equal(state.active,'normal');assert.equal(state.decks.normal.order.length,27);assert.equal(new Set(state.decks.normal.order).size,27);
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

test('each card belongs to one of seven groups, with local stun separate from global hit stop',()=>{
 const {categories,limits}=scope.impactPresets;
 assert.equal(Object.keys(categories).length,7);
 assert.deepEqual(Object.values(categories).flat().sort(),Object.keys(limits).sort());
 assert.ok(categories.time.includes('hitstop'));
 assert.ok(categories.reaction.includes('hitstun'));
 assert.ok(categories.camera.includes('shake'));
});

test('a saved 26-card deck gains one inactive stun without disturbing the original cards',()=>{
 const legacy=create();
 move(legacy,'zoom',true,'hitstop');
 for(const deck of Object.values(legacy.decks)){
  delete deck.effects.hitstun;
  deck.order=deck.order.filter(id=>id!=='hitstun');
 }
 const restored=create(legacy);
 for(const [name,deck] of Object.entries(restored.decks)){
  assert.deepEqual(deck.order.slice(0,-1),legacy.decks[name].order);
  assert.equal(deck.order.at(-1),'hitstun');
  assert.equal(deck.effects.hitstun.on,false);
  assert.equal(deck.effects.hitstun.value,150);
  for(const id of legacy.decks[name].order)assert.deepEqual(deck.effects[id],legacy.decks[name].effects[id]);
 }
 assert.equal(scope.impactPresets.levelKind('hitstun'),'duration');
});

test('each recommended mix uses legal levels, persists and changes only the active deck',()=>{
 const {recommendations,levels,limits}=scope.impactPresets;
 const {recommend,clone}=scope.impactDecks;
 assert.equal(Object.keys(recommendations).length,5);
 for(const [key,mixes] of Object.entries(recommendations)){
  assert.notDeepEqual(mixes.normal,mixes.heavy);
  for(const [name,other] of [['normal','heavy'],['heavy','normal']]){
   const state=create({active:name});
   const before=clone(state.decks[other]);
   const selected=state.decks[name];
   selected.effects.damage.on=true;
   selected.effects.slowmo.value=75;
   assert.equal(recommend(state,key),true);
   assert.deepEqual(state.decks[other],before);
   assert.equal(selected.effects.slowmo.value,75);
   assert.deepEqual([...selected.order].sort(),Object.keys(limits).sort());
   assert.deepEqual([...selected.order].filter(id=>selected.effects[id].on),Object.keys(mixes[name]));
   for(const [id,n] of Object.entries(mixes[name])){
    assert.ok((levels[id]??[1]).includes(n),key+':'+id);
    assert.equal(selected.effects[id].value,n);
   }
   assert.deepEqual(create(clone(state)),state);
  }
 }
 const state=create(), before=clone(state);
 assert.equal(recommend(state,'unknown'),false);
 assert.deepEqual(state,before);
});

test('guided stages isolate the initial reactions, then add weight and opt-in excess',()=>{
 const {experiences,levels,limits}=scope.impactPresets;
 assert.equal(experiences.length,4);
 const [plain,basic,balanced,excess]=experiences;
 assert.deepEqual(Object.keys(plain),[]);
 assert.deepEqual(Object.keys(basic),['flash','knockback','hitsound']);
 assert.deepEqual(Object.keys(balanced),[...Object.keys(basic),'hitstop','shake','squash','particles']);
 for(const [id,value] of Object.entries(basic))assert.equal(balanced[id],value);
 for(const [id,value] of Object.entries(balanced))assert.ok(excess[id]>value,id);
 assert.ok(excess.zoom && excess.shockwave);
 for(const mix of experiences){
  assert.ok(!('screenflash' in mix));
  for(const [id,value] of Object.entries(mix)){
   assert.ok(Object.hasOwn(limits,id),id);
   assert.ok((levels[id]??[1]).includes(value),id);
  }
 }
});
