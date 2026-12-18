import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { energyBudget } from '../pbr-energy.mjs';
import { chipValues, reference } from '../pbr-atlas.mjs';
import { toLinear, toSRGB, iorFromF0 } from '../pbr-study-math.mjs';
import { normalReflectance } from '../pbr-optics.mjs';
import { questions, readReview, reviewStats } from '../pbr-review.mjs';

const html = readFileSync(new URL('../brdf-viewer.html', import.meta.url),'utf8');

test('all energy inputs count each ray once, including diffuse transmission', () => {
  for (const kind of ['paint','paper','glass']) {
    for (let n=0; n<=100; n++) {
      const result = energyBudget(kind,n);
      assert.ok(result.every(v=>Number.isInteger(v) && v>=0));
      assert.equal(result[0],n);
      assert.equal(result.reduce((a,b)=>a+b,0),100);
      if (kind==='paint') assert.equal(result[2],0);
      if (kind==='glass') assert.equal(result[1],0);
    }
    assert.deepEqual(energyBudget(kind,100),[100,0,0,0]);
  }
  assert.deepEqual(energyBudget('paint',4),[4,60,0,36]);
  assert.deepEqual(energyBudget('paper',4),[4,39,48,9]);
});

test('half linear light rounds to byte 188 and numeric midpoint decodes to 21.6%', () => {
  assert.equal(Math.round(toSRGB(.5)*255),188);
  assert.equal(toLinear(128/255).toFixed(3),'0.216');
  for(let b=0;b<=255;b++) assert.equal(Math.round(255*toSRGB(toLinear(b/255))),b);
});

test('the atlas keeps linear source data independent of the display encoding', () => {
  assert.equal(new Set(reference.map(v=>v.name)).size,10);
  assert.equal(reference.filter(v=>v.rgb).length,5);
  for (const sample of reference) {
    const {hex,linear,bytes,encoded} = chipValues(sample);
    assert.match(hex,/^#[0-9A-F]{6}$/);
    if (sample.f0) {
      assert.deepEqual(linear,Array(3).fill(sample.f0));
      const ior=iorFromF0(sample.f0);
      assert.ok(ior>=1.01 && ior<=2.5);
      assert.ok(Math.abs(normalReflectance(ior)-sample.f0)<1e-12);
    }
    for(let k=0;k<3;k++) {
      assert.ok(Math.abs(toLinear(encoded[k])-linear[k])<1e-12);
      assert.equal(bytes[k],parseInt(hex.slice(1+2*k,3+2*k),16));
    }
  }
  assert.deepEqual(chipValues(reference.find(s=>s.name==='구리')).bytes,[249,209,194]);
  assert.equal(chipValues({f0:.04}).hex,'#383838');
});

test('every review has one valid key, an explanation and an existing lesson to revisit', () => {
  assert.equal(questions.length,10);
  assert.equal(new Set(questions.map(q=>q.ask)).size,questions.length);
  for (const q of questions) {
    assert.ok(q.why.trim().length && q.choices[q.key] && q.ask);
    assert.equal(new Set(q.choices).size,3);
    assert.ok(html.includes('data-lesson="'+q.lesson+'"'));
  }
  const saved = {index:8, done:true, answers:questions.map(q=>q.key)};
  assert.deepEqual(readReview(saved),saved);
  assert.deepEqual(reviewStats(saved.answers),{missed:[],pending:[],score:10});
  saved.answers[1]=(questions[1].key+1)%3;
  saved.answers[6]=null;
  const resumed=readReview(saved);
  assert.equal(resumed.done,false);
  assert.deepEqual(reviewStats(resumed.answers),{missed:[1],pending:[6],score:8});
  assert.deepEqual(readReview({index:-1,done:true,answers:[-1,3,'1',.4]}),readReview());
});

test('the basic course stays usable without importing either WebGL experiment', () => {
  const main = readFileSync(new URL('../pbr-principles.mjs', import.meta.url),'utf8');
  for (const name of ['medal','viewer']) {
    assert.ok(main.includes("import('./pbr-"+name+".mjs?"));
    assert.ok(!html.includes('src="pbr-'+name+'.mjs'));
  }
  for(const name of ['color','normal','orm','coat']) {
    assert.ok(html.includes('id="surface-tex-'+name+'"'));
    assert.ok(html.includes('data-surface-save="'+name+'"'));
  }
});
