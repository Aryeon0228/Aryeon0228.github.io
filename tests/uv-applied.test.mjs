import test from 'node:test';
import assert from 'node:assert/strict';
import {tileInfo, trimUV, basisAt, encodedNormal} from '../uv-applied-math.mjs';

test('UV tiles are indexed up from the lower left and an atlas shares one texel budget',()=>{
  const set = [0,1,2,3].map(i=>tileInfo(i,true));
  assert.deepEqual(set.map(t=>t.number),[1001,1002,1011,1012]);
  assert.deepEqual(set.map(t=>t.centre),[[.5,.5],[1.5,.5],[.5,1.5],[1.5,1.5]]);
  for(let i=0; i<4; i++){
    const shared = tileInfo(i,false);
    assert.equal(shared.size,32);
    assert.equal(shared.texels*4,set[i].texels);
    assert.deepEqual(shared.centre,set[i].centre.map(n=>n/2));
  }
});

test('strip selection narrows V while repetition lengthens U and controls aspect',()=>{
  assert.deepEqual(trimUV(0,3),{u:[0,3],v:[2/3,1],ratio:1});
  assert.deepEqual(trimUV(2,6),{u:[0,6],v:[0,1/3],ratio:.5});
});

test('mirroring U reverses T and the correct handedness restores B without altering the seam normals',()=>{
  for(const x of [0,.4,1]){
    const get=mode=>basisAt(x,true,{mode,smooth:true,tilt:60});
    const ref=get(0), wrong=get(1), fixed=get(2);
    assert.equal(fixed.T[0],-ref.T[0]);
    assert.equal(fixed.B[1],1);
    assert.equal(wrong.B[1],-1);
    assert.ok(wrong.brightness<ref.brightness);
    assert.equal(fixed.brightness,ref.brightness);
    assert.deepEqual(fixed.normal,ref.normal);
  }
  assert.deepEqual(encodedNormal(.6),[128,204,230]);
});

test('vertex normals and UV handedness are separate choices; a flat normal is insensitive to B',()=>{
  const light=(right,mode,smooth)=>basisAt(0,right,{mode,smooth,tilt:0}).brightness;
  assert.equal(light(true,0,true),light(false,0,true));
  assert.notEqual(light(true,0,false),light(false,0,false));
  assert.equal(light(true,0,false),light(true,1,false));
});
