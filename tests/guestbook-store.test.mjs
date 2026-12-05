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
test('shared requests use real auth; rejected writes never become local successes',async()=>{
  storage();const original=globalThis.fetch;const calls=[];const config={url:'https://example.supabase.co',publishableKey:'sb_publishable_test'};
  globalThis.fetch=async(url,options)=>{calls.push({url,options});if(url.endsWith('/signup'))return Response.json({access_token:'session',refresh_token:'refresh',expires_in:3600,user:{id:'owner'}});return Response.json({message:'guestbook_rate_limit'},{status:400});};
  try{await assert.rejects(createStore(config,false).add(entry,'captcha'),/rate/);assert.equal(calls[1].options.headers.Authorization,'Bearer session');assert.equal(JSON.parse(calls[0].options.body).gotrue_meta_security.captcha_token,'captcha');assert.equal(localStorage.getItem('penumbra-guestbook-preview-v1'),null);}finally{globalThis.fetch=original;}
});
test('expired identity does not hide public notes; no-row deletion is an error',async()=>{
  storage();localStorage.setItem('penumbra-guestbook-session-v1',JSON.stringify({access_token:'stale',refresh_token:'refresh',expires_at:0,user:{id:'owner'}}));
  const original=globalThis.fetch;const config={url:'https://example.supabase.co',publishableKey:'sb_publishable_test'};
  globalThis.fetch=async url=>url.includes('/token?')?Response.json({}, {status:401}):Response.json([{...entry,id:1,created_at:new Date().toISOString()}]);
  try{const result=await createStore(config,false).list();assert.equal(result.rows.length,1);assert.equal(result.rows[0].own,false);assert.equal(localStorage.getItem('penumbra-guestbook-session-v1'),null);
    localStorage.setItem('penumbra-guestbook-session-v1',JSON.stringify({access_token:'live',expires_at:Date.now()/1000+3600,user:{id:'owner'}}));globalThis.fetch=async()=>Response.json([]);await assert.rejects(createStore(config,false).remove('99'));
  }finally{globalThis.fetch=original;}
});
