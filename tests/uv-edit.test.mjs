import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initialLayout, validLayout, mates, next, selection, island, islands, joined,
  stitch, cut, transform, align, straighten, relax, equalize, pack, snap, bounds, measure,
} from '../uv-edit-math.mjs';

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
const connectedNet = () => [0,1,2,3,12].reduce(stitch,initialLayout());

test('all twelve physical edges have opposite windings and both directions can be stitched', () => {
  const start = initialLayout();
  assert.equal(mates.length,24);
  for (const [id,mate] of mates.entries()) {
    assert.notEqual(mate,id);
    assert.equal(mates[mate],id);
    const state = stitch(start,id);
    const uv = state.uv.flat();
    assert.ok(validLayout(state));
    assert.equal(islands(state).length,5);
    assert.ok(joined(state,mate));
    assert.deepEqual(uv[id],uv[next(mate)]);
    assert.deepEqual(uv[mate],uv[next(id)]);
    assert.throws(() => stitch(state,mate),RangeError);
    assert.equal(islands(cut(state,mate)).length,6);
  }
  assert.deepEqual(start,initialLayout());
});

test('selection follows UV links and separates without moving the cut endpoints', () => {
  const net = connectedNet();
  assert.ok(validLayout(net));
  assert.equal(island(net,0).length,6);
  assert.throws(() => stitch(net,5),RangeError);
  assert.equal(selection(net,'island',0).length,24);
  assert.equal(selection(net,'vertex',0).length,3);
  assert.equal(selection(net,'edge',0).length,6);
  assert.equal(selection(net,'face',0).length,12);
  const separate = cut(net,0);
  assert.deepEqual(separate.uv,net.uv);
  assert.equal(islands(separate).length,2);
  assert.equal(selection(separate,'vertex',0).length,2);
  const shifted = transform(separate,selection(separate,'vertex',0),{dx:.021});
  assert.ok(validLayout(shifted));
  assert.deepEqual(shifted.uv[3],net.uv[3]);
  assert.notDeepEqual(shifted.uv[4],net.uv[4]);
});

test('point moves change stretch, relaxation improves it, and straightening restores aspect', () => {
  const net = connectedNet();
  const shifted = transform(net,selection(net,'vertex',0),{dx:.055,dy:.04});
  const bent = measure(shifted,0);
  assert.ok(bent.stretch>1.2);
  const eased = relax(shifted,0);
  assert.ok(validLayout(eased));
  assert.ok(measure(eased,0).stretch < bent.stretch);
  const square = straighten(shifted,0);
  assert.ok(validLayout(square));
  close(measure(square,0).stretch,1);
});

test('alignment rotates the entire island and snapping preserves all welds', () => {
  const net = connectedNet();
  const turned = transform(net,selection(net,'island',0),{angle:.431});
  for (const vertical of [true,false]) {
    const fixed = align(turned,0,vertical);
    assert.ok(validLayout(fixed));
    const axis = vertical ? 0 : 1;
    close(fixed.uv[0][0][axis],fixed.uv[0][1][axis]);
    close(measure(fixed,0).stretch,1);
    const onGrid = snap(fixed,selection(fixed,'edge',0),1024);
    assert.ok(validLayout(onGrid));
    for (const x of onGrid.uv[0][0]) assert.ok(Number.isInteger(x*1024));
  }
});

test('overlap and out-of-tile checks distinguish stitched borders from overlapping interiors', () => {
  const net = measure(connectedNet(),0);
  assert.deepEqual(net.collisions,[]);
  assert.ok(net.outside.length>0);
  const start = initialLayout();
  const stack = transform(start,selection(start,'island',0),{dx:.479});
  assert.deepEqual(measure(stack,0).collisions,[[1,0]]);
  const touching = transform(start,selection(start,'face',0),{dx:.028});
  assert.deepEqual(measure(touching,0).collisions,[]);
});

test('equalization and packing are separate operations; packing preserves relative density and gap', () => {
  const net = cut(connectedNet(),0);
  const resized = transform(net,selection(net,'island',0),{scale:.64});
  const normalized = equalize(resized);
  assert.ok(validLayout(normalized));
  for (const f of net.uv.keys()) close(measure(normalized,f).density,1);
  assert.ok(measure(resized,0).density<1);
  const gap = 8/1024;
  const packed = pack(resized,gap);
  assert.ok(validLayout(packed));
  const {outside,collisions,density} = measure(packed,0);
  assert.deepEqual(outside,[]);
  assert.deepEqual(collisions,[]);
  close(density,measure(resized,0).density);
  const [a,b] = islands(packed).map(g => bounds(g.flatMap(i => packed.uv[i])));
  assert.ok(Math.max(a.x-b.x-b.w,b.x-a.x-a.w,a.y-b.y-b.h,b.y-a.y-a.h)>=gap-1e-8);
  assert.ok(packed.uv.flat(2).every(n => n>=gap-1e-8 && n<=1-gap+1e-8));
});

test('invalid saved UVs, false welds and folded quads cannot enter the editor', () => {
  const state = initialLayout();
  const folded = transform(state,[0],{dx:.32,dy:.23});
  for (const data of [undefined,null,{uv:[]},{...state,links:[0]},{...state,links:['x']},folded,
    transform(state,[2],{dy:NaN}),transform(state,[1],{dx:Infinity})]) {
    assert.equal(validLayout(data),false);
  }
  assert.ok(validLayout(JSON.parse(JSON.stringify(connectedNet()))));
});
