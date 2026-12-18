import test from 'node:test';
import assert from 'node:assert/strict';
import {layout, SIZE, encode, makeBase, half, readTexel, sample} from '../uv-micro-sampling.mjs';

function build(gap, extension) {
  const rect = layout(gap);
  const labels = [255,0].map(value => {
    const bytes = new Uint8ClampedArray(rect.width*rect.height*4);
    for (let i=0; i<bytes.length; i+=4) bytes.set([value,255-value,0,255],i);
    return bytes;
  });
  return makeBase(rect,extension,labels);
}
function edge(gap) { return [layout(gap).edge-0.25,SIZE/2]; }
const channel = (base,x,y) => [...readTexel(base,x,y)].slice(3);

test('packing preserves the label aspect and the exact gap; colour extension never changes island occupancy', () => {
  for (let gap=0; gap<=16; gap+=2) {
    const rect = layout(gap), base = build(gap,0);
    assert.equal(rect.width*2,rect.height);
    assert.equal(SIZE-2*rect.edge,gap);
    assert.deepEqual(channel(base,rect.edge-1,64),[1,0]);
    assert.deepEqual(channel(base,rect.edge+gap,64),[0,1]);
    const extended = build(gap,8);
    assert.deepEqual(channel(extended,63,64),[1,0]);
    assert.deepEqual(channel(extended,64,64),[0,1]);
    assert.deepEqual(channel(extended,0,0),[0,0]);
    let count = 0;
    for (let i=3; i<base.data.length; i+=5) count += base.data[i]+base.data[i+1];
    assert.equal(count,2*rect.width*rect.height);
  }
});

test('point, linear interpolation and edge clamping use centre-based weights in linear light', () => {
  const image = build(0,0);
  assert.deepEqual(sample(image,edge(0),'point').shares,[1,0,0]);
  const result = sample(image,edge(0),'linear');
  assert.deepEqual(result.samples.map(t=>t.weight),[.375,.125,.375,.125]);
  assert.deepEqual(result.shares,[.75,.25,0]);
  assert.deepEqual(sample(image,[64,64],'linear').sum.slice(0,3).map(encode),[188,188,0]);
  for (const corner of [0,SIZE]) {
    assert.deepEqual(sample(image,[corner,corner],'linear').sum.slice(0,3).map(encode),[39,47,63]);
  }
  assert.deepEqual(sample(image,[63.5,64.5],'linear').shares,[1,0,0]);
});

test('separation alone swaps mint bleed for the empty background; one texel of extension solves it only up close', () => {
  const gap = 2;
  const probe = edge(gap);
  assert.deepEqual(sample(build(gap,0),probe,'linear').shares,[.75,0,.25]);
  const padded = build(gap,1);
  assert.deepEqual(sample(padded,probe,'linear').shares,[1,0,0]);
  assert.deepEqual(sample(half(half(half(padded))),probe,'linear').shares,[.65625,.34375,0]);
  assert.deepEqual(sample(half(half(half(build(8,4)))),edge(8),'linear').shares,[1,0,0]);
});

test('each box-filtered mip retains fractional ownership including empty pixels', () => {
  const base = build(2,0);
  assert.equal(readTexel(half(base),31,32)[3],.5);
  let level = base;
  while (level.size>1) level=half(level);
  const rect = layout(2);
  assert.deepEqual(channel(level,0,0),Array(2).fill(rect.width*rect.height/SIZE**2));
});
