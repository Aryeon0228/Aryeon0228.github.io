import test from 'node:test';
import assert from 'node:assert/strict';
import {tasks} from '../uv-repair-tasks.mjs';

test('the six interactive repair tasks have one reachable correction each and explain other values',()=>{
  const solutions = tasks.map(({start,choices,range,assess})=>{
    assert.equal(assess(start).pass,false);
    const values = choices ? choices.map((_,i)=>i) :
      Array.from({length:1+(range[1]-range[0])/range[2]},(_,i)=>range[0]+range[2]*i);
    return values.filter(v=>{
      const r=assess(v);
      assert.ok(r.result.length>0);
      if(!r.pass) assert.ok(r.hint.length>5);
      return r.pass;
    });
  });
  assert.deepEqual(solutions,[[100],[1],[64],[4],[1],[9]]);
});

test('UV span acts inversely on local aspect and a half-turn cannot undo a mirror',()=>{
  assert.equal(tasks[0].assess(160).height,1/1.6);
  const label=tasks[1].assess;
  assert.equal(label(0).x*label(0).y,-1);
  assert.equal(label(3).x*label(3).y,-1);
  assert.deepEqual([label(1).x,label(1).y],[1,1]);
});

test('handle density, two-sided expansion and the filter footprint have compatible units',()=>{
  assert.equal(tasks[2].assess(64).density,128/20);
  assert.deepEqual([0,2,4,6,8].map(v=>tasks[3].assess(v).ratio),[.4,.2,0,0,0]);
  assert.equal(tasks[3].assess(6).pass,false);
});

test('polar comparison uses local aspect and packing checks both tile and island margins',()=>{
  const c=Math.cos(75*Math.PI/180);
  assert.ok(Math.abs(tasks[4].assess(0).width-c)<1e-6);
  assert.ok(Math.abs(tasks[4].assess(2).width-c*c)<1e-6);
  const pack=tasks[5].assess;
  assert.equal(pack(4).gap,-3);
  assert.equal(pack(9).gap,2);
  assert.equal(pack(9).border,1);
  assert.equal(pack(10).border,0);
});
