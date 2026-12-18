import test from 'node:test';
import assert from 'node:assert/strict';
import {traceGeometry} from '../focus-side.mjs';
import {APERTURES,FOCUS_MIN,FOCUS_MAX,PHOTO_SUBJECTS,blurDisc,isSharp} from '../focus-optics.mjs';

test('the lens, moving plane, sharp zone and traces fit narrow and wide diagrams',()=>{
 for(const [w,h] of [[238,189],[256,218],[326,218],[469,260],[470,260],[630,288],[915,260],[1270,260]]){
  for(const s of [FOCUS_MIN,.4,.8,2,3,5.26,FOCUS_MAX]){
   for(const N of APERTURES){
    const g=traceGeometry(w,h,s,N);
    assert(0<g.far&&g.far<=g.start&&g.start<=g.plane&&g.plane<=g.end&&g.end<=g.near);
    assert(g.near<g.lens&&g.lens<g.sensor&&g.sensor<w);
    assert.deepEqual(g.points.map(p=>p.id),['plant','cat','bear','window']);
    const [near,middle,far,windowPoint]=g.points;
    assert(g.far<windowPoint.x&&windowPoint.x<far.x&&far.x<middle.x&&middle.x<near.x&&near.x<g.near);
    for(const p of g.points){
     assert.equal(p.sharp,isSharp(p.distance,s,N));
     assert.equal(p.diameter,Math.abs(blurDisc(p.distance,s,N)));
     assert(Math.abs(p.offset)<g.opening);
     assert(g.mid-Math.abs(p.offset)>0&&g.mid+Math.abs(p.offset)<h);
    }
   }
  }
 }
});

test('rays meet on the sensor at focus and cross before it for more distant objects',()=>{
 for(const {id,distance} of PHOTO_SUBJECTS){
  for(const n of APERTURES){
   const g=traceGeometry(734,280,distance,n);
   for(const p of g.points){
    if(p.id===id){
     assert.equal(g.plane,p.x);assert.equal(p.offset,0);assert(p.sharp);
    }else{
     assert.equal(p.offset>0,p.distance<distance);
     assert.equal(p.offset<0,p.distance>distance);
    }
   }
  }
 }
});

test('six stops reduce the aperture and blur diameters by eight at any width',()=>{
 for(const w of [256,804]){
  const large=traceGeometry(w,260,.8,2),small=traceGeometry(w,260,.8,16);
  assert.equal(large.opening,8*small.opening);
  for(const [i,p] of large.points.entries())assert.equal(p.offset,8*small.points[i].offset);
  assert(small.start<large.start&&small.end>large.end);
 }
});
