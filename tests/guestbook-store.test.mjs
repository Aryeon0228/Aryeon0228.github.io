import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, validateEntry } from '../guestbook-store.mjs';
const entry={name:'방문자',message:'반갑습니다.',pixels:[19,20,19]};
function storage(){const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};return data;}
test('rejects empty, oversized and malformed entries',()=>{
  assert.deepEqual(validateEntry(entry).pixels,[19,20]);
  for(const override of [{name:' '},{message:'x'.repeat(161)},{pixels:[-1]},{pixels:[64]},{pixels:[1.5]},{pixels:[null]}]) assert.throws(()=>validateEntry({...entry,...override}));
});
test('local preview persists, deletes and reports storage failure',async()=>{
  storage();const store=createStore({},true);const saved=await store.add(entry);assert.equal((await createStore({},true).list()).rows[0].id,saved.id);
  await store.remove(saved.id);assert.equal((await store.list()).rows.length,0);
  globalThis.localStorage.setItem=()=>{throw new Error('quota')};await assert.rejects(store.add(entry));
});
test('unconfigured public sites cannot submit',async()=>{storage();const store=createStore({},false);assert.equal(store.mode,'unavailable');await assert.rejects(store.add(entry),/unavailable/);});
test('staged public credentials keep the guestbook offline until activation',async()=>{
  storage();
  const config={enabled:false,url:'https://example.supabase.co',publishableKey:'sb_publishable_test'};
  const store=createStore(config,false);
  assert.equal(store.mode,'unavailable');
  assert.deepEqual(await store.list(),{rows:[],more:false});
  await assert.rejects(store.add(entry),/unavailable/);
  assert.equal(createStore(config,true).mode,'preview');
  assert.equal(createStore({...config,enabled:true},false).mode,'shared');
});
const config={url:'https://example.supabase.co',publishableKey:'sb_publishable_test'};
const publicRow={...entry,id:1,created_at:new Date().toISOString()};
const consent={collect:true,transfer:true,age:true};
test('each consent and age confirmation must be explicit before posting',async t=>{
  storage();
  const store=createStore(config,false);
  const send=t.mock.method(globalThis,'fetch',async()=>Response.json([publicRow]));
  await assert.rejects(store.add(entry),/consent/);
  for(const field of Object.keys(consent)){
    for(const value of [undefined,false,'true',1]) await assert.rejects(store.add(entry,{...consent,[field]:value}),/consent/);
  }
  assert.equal(send.mock.callCount(),0);
});
test('shared posts use only a publishable key and a per-note deletion secret',async t=>{
  const data=storage(),store=createStore(config,false),tokens=[];
  let deleted=false;
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.headers.apikey,config.publishableKey);
    assert.equal(options.headers.Authorization,undefined);
    if(url.includes('/guestbook_entries?')){
      assert.equal(options.body,undefined);
      return Response.json([publicRow,{...publicRow,id:3}]);
    }
    const body=JSON.parse(options.body);
    assert.equal(options.method,'POST');
    if(url.endsWith('/guestbook_post')){
      assert.deepEqual(body,{p_name:entry.name,p_message:entry.message,p_pixels:[19,20],p_token:body.p_token,p_notice:'2026-12-06',p_collect:true,p_transfer:true,p_age:true});
      assert.match(body.p_token,/^[0-9a-f]{64}$/);
      tokens.push(body.p_token);
      return Response.json([{...publicRow,id:tokens.length}]);
    }
    assert.ok(url.endsWith('/guestbook_remove'));
    assert.deepEqual(body,{p_id:'1',p_token:tokens[0]});
    return Response.json(deleted);
  });
  const row=await store.add(entry,consent);
  assert.equal(row.own,true);
  assert.equal(JSON.stringify(row).includes(tokens[0]),false);
  await store.add(entry,consent);
  assert.notEqual(tokens[0],tokens[1]);
  const fresh=createStore(config,false);
  assert.deepEqual((await fresh.list()).rows.map(r=>r.own),[true,false]);
  await assert.rejects(fresh.remove('3'),/unavailable/);
  await assert.rejects(fresh.remove('1'),/network/);
  assert.equal(data.size,2);
  deleted=true;
  await fresh.remove('1');
  assert.deepEqual([...data.values()],[tokens[1]]);
  assert.equal((await fresh.list()).rows[0].own,false);
});
test('rejected writes never create a preview or save a deletion secret',async t=>{
  const data=storage();
  t.mock.method(globalThis,'fetch',async()=>Response.json({message:'guestbook_rate_limit'},{status:400}));
  await assert.rejects(createStore(config,false).add(entry,consent),/rate/);
  assert.equal(data.size,0);
});
test('blocked storage still allows deletion until leaving the page',async t=>{
  storage();
  const store=createStore(config,false);
  globalThis.localStorage.setItem=()=>{throw new Error('quota')};
  t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('/guestbook_remove')?true:[publicRow]));
  assert.equal((await store.add(entry,consent)).temporary,true);
  assert.equal((await store.list()).rows[0].own,true);
  assert.equal((await createStore(config,false).list()).rows[0].own,false);
  await store.remove('1');
  assert.equal((await store.list()).rows[0].own,false);
});
test('a malformed note cannot hide its neighbors',async t=>{
  storage();
  t.mock.method(globalThis,'fetch',async()=>Response.json([
    {...publicRow,id:5}, null, {...publicRow,id:4,message:'\uFEFF'},
    {...publicRow,id:3,pixels:[100]}, {...publicRow,id:2}
  ]));
  const result=await createStore(config,false).list();
  assert.deepEqual(result.rows.map(row=>row.id),['5','2']);
  assert.equal(result.more,false);
});
test('fully invalid pages advance by raw ID until a readable note is found',async t=>{
  storage();
  const cursors=[];
  t.mock.method(globalThis,'fetch',async url=>{
    const cursor=new URL(url).searchParams.get('id');
    cursors.push(cursor);
    if(cursor==='lt.2') return Response.json([publicRow]);
    assert.ok(cursors.length<=2);
    return Response.json(Array.from({length:20},(_,i)=>({...publicRow,id:Number(cursor.slice(3))-1-i,name:' '})));
  });
  const result=await createStore(config,false).list('42');
  assert.deepEqual(cursors,['lt.42','lt.22','lt.2']);
  assert.deepEqual(result.rows.map(row=>row.id),['1']);
  assert.equal(result.more,false);
});
test('an API repeating the same invalid page cannot cause an infinite loop',async t=>{
  storage();
  const send=t.mock.method(globalThis,'fetch',async()=>{
    assert.ok(send.mock.callCount()<=2);
    return Response.json(Array.from({length:20},(_,i)=>({...publicRow,id:30-i,message:''})));
  });
  assert.deepEqual(await createStore(config,false).list(),{rows:[],more:false});
  assert.equal(send.mock.callCount(),2);
});

function rgbDrawing(size = 32) {
  const pixels = [-1, ...Array(size * size).fill(0)];
  pixels[1] = 1;
  pixels[2] = 0x1000000;
  pixels[size * size] = 0x91a8d0 + 1;
  return pixels;
}

test('32×32 and 64×64 art preserves pixel order, transparency, repeats, black and white', async () => {
  storage();
  const store = createStore({}, true);
  const pixels = rgbDrawing();
  await store.add(entry);
  await store.add({...entry, pixels:rgbDrawing(64)});
  await store.add({...entry, pixels});
  const {rows} = await createStore({}, true).list();
  assert.deepEqual(rows[0].pixels, pixels);
  assert.deepEqual(rows[1].pixels, rgbDrawing(64));
  assert.deepEqual(rows[2].pixels, [19, 20]);
  assert.deepEqual(validateEntry({...entry, pixels:[]}).pixels, []);
});

test('rejects unmarked, truncated, oversized and invalid RGB pixels', () => {
  const image = rgbDrawing();
  for (const pixels of [image.slice(1), image.slice(0, -1), [...image, 0],
    ...[-1, 0x1000001, 0.25, '1', null].map(value => image.with(-1, value))]) {
    assert.throws(() => validateEntry({...entry, pixels}), /pixels/);
  }
});

test('shared notes preserve RGB values through posting and reading next to legacy art', async t => {
  storage();
  const pixels = rgbDrawing();
  const store = createStore(config, false);
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const posted = {...publicRow, id:2, pixels};
    if (url.endsWith('/guestbook_post')) {
      assert.deepEqual(JSON.parse(options.body).p_pixels, pixels);
      return Response.json([posted]);
    }
    return Response.json([posted, publicRow]);
  });
  assert.deepEqual((await store.add({...entry, pixels}, consent)).pixels, pixels);
  const {rows} = await store.list();
  assert.deepEqual(rows.map(row => row.pixels), [pixels, [19, 20]]);
});
