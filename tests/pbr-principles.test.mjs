import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalReflectance, opticalSample, fresnel, interfaceSample, metals, probes, daylightReflectance } from '../pbr-optics.mjs';
import { hexLinear, schlick } from '../pbr-study-math.mjs';
import { createStudio, lightingAt, componentAt, displayChannel } from '../pbr-spheres.mjs';

const close = (a, b, epsilon = 1e-10) => assert.ok(Math.abs(a - b) < epsilon, a + ' vs ' + b);

test('air to glass at normal incidence, Brewster angle and grazing incidence', () => {
  close(normalReflectance(1.5), .04);
  close(fresnel(60, 1.5), .08918671280221276);
  close(fresnel(90, 1.5), 1);
  close(fresnel(90, 1), 0);
  const thetaB = Math.atan(1.5);
  close(fresnel(thetaB * 180 / Math.PI, 1.5), .5 * ((1 - 1.5**2)/(1 + 1.5**2))**2);
  close(interfaceSample('Cu', 548.6, 60, 1.5).refracted, 35.264389682754654);
});

test('unpolarized interface calculation agrees with independent Snell s/p amplitudes', () => {
  for (const n of [1.01, 1.33, 1.5, 2.42, 2.5]) for (let angle=0; angle<90; angle++) {
    const t = angle * Math.PI / 180;
    const ci = Math.cos(t), ct = Math.cos(Math.asin(Math.sin(t)/n));
    const rs = (ci - n*ct) / (ci + n*ct), rp = (n*ci - ct) / (n*ci + ct);
    close(fresnel(angle, n), (rs*rs + rp*rp)/2);
  }
});

test('measured samples, linear interpolation of n and k, and spectral contrast', () => {
  assert.deepEqual(opticalSample('Cu', 659.5), [.22, 3.747]);
  assert.deepEqual(opticalSample('Au', 450.9), [1.38, 1.914]);
  assert.deepEqual(opticalSample('Ag', 548.6), [.06, 3.586]);
  const [n,k] = opticalSample('Cu', (616.8+659.5)/2);
  close(n, .26); close(k, 3.476);
  const f = metal => probes.map(wavelength => interfaceSample(metal, wavelength, 0, 1.5).metal);
  const cu = f('Cu'), au = f('Au'), ag = f('Ag');
  assert.deepEqual(cu.map(r => (r * 100).toFixed(1)), ['94.3','61.9','53.9']);
  assert.ok(au[0] > au[1] && au[1] > au[2] + .3);
  assert.ok(ag.every(r => r > .98));
});

test('spectral samples stay bounded and do not couple metal constants to dielectric IOR', () => {
  for (const id of Object.keys(metals)) for (let nm=400; nm<=700; nm+=5) {
    const [n,k] = opticalSample(id,nm);
    const f0 = normalReflectance(n,k);
    for (let t=0; t<=90; t++) {
      const {metal,metalF0,dielectric} = interfaceSample(id,nm,t,1.33);
      assert.ok([metal,dielectric].every(r => r >= 0 && r <= 1));
      close(metalF0, f0);
      close(metal,interfaceSample(id,nm,t,2.42).metal);
      if (t===90) close(metal,1);
    }
  }
  const grazing = interfaceSample('Cu',659.5,75,1.5);
  assert.ok(grazing.metal < grazing.metalF0, 'the conductor dip must survive Schlick comparison');
  assert.ok(schlick(Math.cos(75*Math.PI/180),grazing.metalF0) > grazing.metal);
});

test('D65 chips integrate the full reflected spectrum and approach white at grazing angles', () => {
  // Independent reference: complex Snell equations, CIE XYZ integration at
  // 1 nm, then the XYZ-to-sRGB matrix and white normalization. Clip only in UI.
  const samples = [
    ['Cu', 0, [.9319313811, .6226759083, .5225490861]],
    ['Au', 0, [1.0381447635, .7282622035, .3644523292]],
    ['Ag', 0, [.9893624563, .9839424962, .9778788546]],
    ['Au', 78, [.9930603874, .8146959107, .5594465138]],
  ];
  for (const [metal, angle, expected] of samples) {
    const rgb = daylightReflectance(metal, angle);
    rgb.forEach((channel, i) => close(channel, expected[i], 1e-7));
  }
  for (const metal of Object.keys(metals)) {
    assert.deepEqual(daylightReflectance(metal, 90), [1,1,1]);
  }
});

test('equal illumination, linear color and independent shader components', () => {
  const red = hexLinear('#ec513b'), blue = hexLinear('#549aff');
  const white = [1,1,1], lamp = [1,.6,.2];
  for (const roughness of [.22,.23,.5,.8,1]) {
    const weights = lightingAt(0,0,1,roughness);
    const a = componentAt(weights,red,white,false,.04), b = componentAt(weights,blue,white,false,.04);
    assert.deepEqual(a.spec,b.spec);
    assert.deepEqual(a.spec,Array(3).fill(a.spec[0]));
    assert.ok(a.diffuse[0] > a.diffuse[2] && b.diffuse[2] > b.diffuse[0]);
    const c = componentAt(weights,red,white,true,.04), d = componentAt(weights,blue,white,true,.04);
    assert.ok(c.spec[0] > c.spec[2] && d.spec[2] > d.spec[0]);
    assert.deepEqual(c.diffuse,[0,0,0]);
    assert.deepEqual(c.spec, c.both);
    const warm = componentAt(weights,red,lamp,false,.04);
    for (let i=0; i<3; i++) {
      close(a.spec[i] + a.diffuse[i],a.both[i]);
      close(warm.both[i],lamp[i]*a.both[i]);
    }
  }
});

test('studio pixels match shader readouts, including isolated black diffuse metal', () => {
  const render = createStudio(), size = 25, offset = 4 * (size*size-1)/2;
  let image;
  const canvas = {getContext: () => ({
    createImageData: () => ({data:new Uint8ClampedArray(size*size*4)}),
    putImageData: img => {image = img.data;},
  })};
  const base = hexLinear('#ec513b'), lamp = hexLinear('#90caff');
  for (const metal of [true,false]) for (const layer of ['both','spec','diffuse']) {
    render(canvas,{size,base,lamp,layer,metal,f0:.04,roughness:.23});
    const linear = componentAt(lightingAt(0,0,1,.23),base,lamp,metal,.04);
    assert.deepEqual([...image.slice(offset,offset+3)],linear[layer].map(displayChannel));
    assert.equal(image[offset+3],255);
    assert.equal(image[3],0);
  }
});

test('the learning path has one navigation target per lesson and preserves existing bookmarks', () => {
  const html = readFileSync(new URL('../brdf-viewer.html',import.meta.url),'utf8');
  const links = html.match(/<nav class="pbr-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const lessons = [...html.matchAll(/data-lesson="(\w+)"/g)].map(m=>m[1]);
  assert.deepEqual(lessons,['color','energy','linear','fresnel','finish','surface','review','studio']);
  assert.deepEqual([...links.matchAll(/href="#(\w+)"/g)].map(m=>m[1]),lessons);
  const steps = html.split(/<section [^>]*data-lesson="/).slice(1);
  for (const [i, step] of steps.slice(0,-1).entries()) {
    assert.ok(step.includes('href="#' + lessons[i+1] + '" class="pbr-next"'), lessons[i]);
  }
  assert.equal(new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])).size,html.match(/ id="/g).length);
  assert.match(html,/pbr-principles\.mjs/);
  assert.doesNotMatch(html,/<script[^>]+src="pbr-viewer\.mjs/);
  assert.ok(html.indexOf('type="importmap"') < html.indexOf('type="module"'));
});
