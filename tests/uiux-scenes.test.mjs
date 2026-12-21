import test from 'node:test';
import assert from 'node:assert/strict';
import {categories,missions,evaluateLayout} from '../uiux-layout.mjs';
import {pieceBounds, inside, clear, maxScale} from '../uiux-geometry.mjs';

const screen = {x:0,y:0,w:360,h:472};
const scenes = missions.filter(m=>m.pieces);
const bounds = (m,state='example') => m[state].map(([x,y,size,color],i) =>
  pieceBounds(m.pieces[i],{x,y,size,color}));
const byId = id => scenes.find(m=>m.id===id);

test('each mission has a unique shareable URL and a focus phrase',()=>{
  assert.deepEqual(categories.map(group=>group.tasks.length),[4,4,4,3]);
  assert.equal(new Set(missions.map(m=>m.id)).size,15);
  for (const m of missions) {
    assert.match(m.id,/^[a-z-]+$/);
    assert.equal(m.instruction.split(m.goal).length,2);
  }
});
for (const m of scenes) {
  test(m.id+' fits the artboard, has five criteria and allows another full-credit layout',()=>{
    assert.equal(m.rules.length,5);
    assert.equal(m.palette.length,6);
    assert.equal(new Set(m.pieces.map(p=>p.name)).size,m.pieces.length);
    for (const state of ['start','example']) {
      const boxes = bounds(m,state);
      assert.equal(boxes.length,m.pieces.length);
      boxes.forEach((box,i)=>{
        assert.ok(inside(box,screen),m.pieces[i].name);
        assert.ok(box.color>=0 && box.color<m.palette.length);
        assert.ok(box.size>=75 && box.size<=maxScale(m.pieces[i]) && box.size%5===0);
        const largest = pieceBounds(m.pieces[i],{...box,x:0,y:0,size:maxScale(m.pieces[i])});
        assert.ok(inside(largest,screen));
      });
      const result = evaluateLayout(m,boxes);
      for(const c of result.criteria) {
        assert.equal(typeof c.pass,'boolean');
        assert.ok(c.name && c.tip);
      }
      if(state==='start') {
        assert.ok(result.score < 100);
      } else {
        assert.ok(clear(boxes));
        assert.equal(result.score,100);
        const moved = boxes.map(b=>({...b,x:b.x+4}));
        assert.ok(moved.every(b=>inside(b,screen)));
        assert.equal(evaluateLayout(m,moved).score,100);
        const stacked = boxes.map(b=>({...b,x:0,y:0}));
        assert.ok(evaluateLayout(m,stacked).score<100);
      }
    }
  });
}
test('the boss marker uses its actual ellipse and spacing reports the widgets and distance',()=>{
  const m=byId('boss'), boxes=bounds(m);
  const result=name=>evaluateLayout(m,boxes).criteria.find(c=>c.name===name);
  boxes[3].x=280;
  boxes[3].y=324;
  assert.equal(result('시야').pass,true);
  boxes[3].y=290;
  assert.equal(result('시야').pass,false);
  boxes[1].x=21;
  assert.match(result('간격').tip,/보스 체력.*내 체력.*3px.*8px/);
  boxes[1].x=29;
  assert.match(result('간격').tip,/겹쳐/);
});
test('bag groups by meaning, without requiring one particular palette',()=>{
  const m=byId('sail-bag'), boxes=bounds(m);
  boxes.forEach((b,i)=>b.color=i<2?2:3);
  assert.equal(evaluateLayout(m,boxes).score,100);
  boxes[1].color=3;
  assert.equal(evaluateLayout(m,boxes).score,80);
});
test('hidden route markers or lunch conflicts affect the specific exercise feedback',()=>{
  for(const [id,name,index] of [['app-route','경로',2],['app-planner','점심',1]]) {
    const m=byId(id),boxes=bounds(m);
    boxes[index]=bounds(m,'start')[index];
    assert.equal(evaluateLayout(m,boxes).criteria.find(c=>c.name===name).pass,false);
  }
});
