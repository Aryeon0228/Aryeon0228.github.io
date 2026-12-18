import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groups, lessons} from '../uv-lessons.mjs';
import {defaultUV, panels, corners} from '../uv-panels.mjs';
import {initialLayout, stitch, island, measure, cut} from '../uv-edit-math.mjs';

test('UV course has one route per exercise, with a question, explanation and self-check', () => {
  const ids = groups.flatMap(([, ...ids]) => ids);
  assert.equal(ids[0],'start');
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual([...ids].sort(),Object.keys(lessons).sort());
  assert.ok(groups.some(([, first]) => first === 'editor'));
  for (const id of ids) {
    assert.match(id,/^[a-z]+$/);
    const lesson=lessons[id];
    for (const i of [0,1,2,3,4,5,7]) assert.ok(lesson[i]?.trim(),id);
    assert.equal(typeof lesson[6],'boolean');
  }
});

test('printable panels point outwards, keep equal density and fit the atlas', () => {
  const uv=defaultUV();
  panels.forEach(({ids,w,h},f)=>{
    const [a,b,,d]=ids.map(id=>corners[id]);
    const x=b.map((n,i)=>n-a[i]),y=d.map((n,i)=>n-a[i]);
    assert.equal(Math.hypot(...x),w);
    assert.equal(Math.hypot(...y),h);
    const orientation=a.reduce((sum,n,i)=>{
      const j=(i+1)%3,k=(i+2)%3;
      return sum+n*(x[j]*y[k]-x[k]*y[j]);
    },0);
    assert.ok(orientation>0);
    const {collisions,outside,density}=measure({uv,links:[]},f);
    assert.deepEqual(collisions,[]);
    assert.deepEqual(outside,[]);
    assert.ok(Math.abs(density-1)<1e-6);
  });
});

test('the guided first seam joins the back and bottom without overlap or leaving the tile', () => {
  const next=stitch(initialLayout(),4);
  assert.deepEqual(new Set(island(next,1)),new Set([1,3]));
  const {count,collisions,outside}=measure(next,1);
  assert.equal(count,5);
  assert.deepEqual(collisions,[]);
  assert.deepEqual(outside,[]);
  assert.equal(measure(cut(next,4),1).count,6);
});

test('the course and original FBX/OBJ inspector both remain accessible', () => {
  const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
  assert.match(read('uv-lab.html'),/src="uv-course\.mjs/);
  assert.match(read('uv-course.mjs'),/href="uv-inspect\.html"/);
  const inspector=read('uv-inspect.html');
  assert.match(inspector,/href="uv-lab\.html#editor"/);
  assert.match(inspector,/id="model-file"/);
  assert.match(inspector,/src="uv-lab\.mjs/);
});
