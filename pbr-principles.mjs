import { drawEnergy } from './pbr-energy.mjs?v=6a6ea1ec1fc5';
import { drawLinear } from './pbr-linear.mjs?v=1ae01ab6acdd';
import { drawSurface, prepareMedalMaps } from './pbr-surface.mjs?v=b4a2d5a460f2';
import { drawReview } from './pbr-review.mjs?v=52870b3567f5';
import { makeAtlas } from './pbr-atlas.mjs?v=11c47f0e1760';
import { createWeave } from './pbr-weave.mjs?v=e05b6b503783';
import { hexLinear, schlick, toSRGB } from './pbr-study-math.mjs?v=19cc39ea69b9';
import { metals, interfaceSample, normalReflectance, probes, daylightReflectance } from './pbr-optics.mjs?v=afc5fa796805';
import { createStudio, componentAt, lightingAt } from './pbr-spheres.mjs?v=e9552411c3bf';

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const percent = ratio => (100 * ratio).toFixed(1) + '%';
const triplet = rgb => rgb.map(v => v.toFixed(3)).join(', ');
const output = (id, value) => {
  if ($(id).textContent !== value) $(id).textContent = value;
};
const render = createStudio();
const lamps = {white: '#ffffff', warm: '#ffc185', cool: '#90caff'};
const baseColor = '#ec513b';
const surface = .23;
const plasticF0 = normalReflectance(1.5);
const colors = { '#ec513b': '빨강', '#549aff': '파랑', '#52c597': '초록', '#ffc65b': '노랑', '#cccccc': '회색' };
const spots = {highlight:[-.31,.36], center:[0,0], shadow:[.05,-.84]};
let spot = 'highlight';
let layer = 'both', lamp = 'white', finish = 'metal', element = 'Cu';

function pressed(name, value) {
  for (const button of all('[data-' + name + ']')) {
    const v = button.dataset[name];
    button.setAttribute('aria-pressed', String(typeof value === 'number' ? +v === value : v === value));
  }
}
function onChoice(name, apply) {
  for (const button of all('[data-' + name + ']')) {
    button.addEventListener('click', () => apply(button.dataset[name]));
  }
}

function sphere(id, options, quick = false) {
  const canvas = $(id);
  const size = quick ? 128 : Math.min(520, Math.max(240, Math.round(canvas.clientWidth * Math.max(1.6, devicePixelRatio))));
  render(canvas, { f0: plasticF0, size, ...options });
}
function values(id, numbers) {
  const cells = $(id).querySelectorAll('td');
  numbers.forEach((number, i) => {
    cells[i].textContent = percent(number);
    cells[i].style.setProperty('--amount', 100 * number + '%');
  });
}

// A schematic uses linear RGB multiplication for hue. Its arrow length and
// thickness deliberately do not encode energy or travel distance.
function crossSection(id, metal, base, illumination) {
  const svg = $(id);
  const light = lamps[lamp];
  const reflected = 'rgb(' + base.map((v, i) => Math.round(toSRGB(v * illumination[i]) * 255)).join(',') + ')';
  const spec = metal ? reflected : light;
  const alpha = layer === 'spec' ? .14 : 1;
  const film = metal ? '#626975' : reflected;
  const title = metal ? '금속 내부에서 빠르게 흡수' : '내부 산란으로 빛의 일부가 돌아옵니다';
  svg.setAttribute('aria-label', (metal ? '금속' : '플라스틱') + ' 단면. ' + title);
  const path = (d, hue, tip) => `<path d="${d}" fill="none" stroke="${hue}" stroke-width="4" stroke-linejoin="round" marker-end="url(#${id}-${tip})"/>
     <path d="${d}" class="ray-pulse" pathLength="100" fill="none" stroke="${hue}"/>`;
  const marker = (name, hue) => `<marker id="${id}-${name}" markerUnits="userSpaceOnUse" orient="auto" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12">
    <path fill="${hue}" d="M0 0 12 6 0 12 2 6Z"/></marker>`;
  svg.innerHTML = `<defs>
    ${marker('in',light)}${marker('out',spec)}${marker('body',reflected)}
    <linearGradient id="${id}-fade" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="${light}"/><stop offset="1" stop-color="${light}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="${id}-dots" patternUnits="userSpaceOnUse" width="31" height="24">
      <circle cx="6" cy="7" r="2.4" fill="${film}"/>
      <circle cx="22" cy="19" r="2.8" fill="${film}"/>
    </pattern>
  </defs>
  <rect x="2" y="102" width="216" height="106" rx="6" fill="#11151d"/>
  <rect x="2" y="102" width="216" height="106" rx="6" fill="${film}" opacity=".16"/>
  <rect x="2" y="102" width="216" height="106" rx="6" fill="url(#${id}-dots)" opacity=".29"/>
  <path d="M2 102H218" stroke="#cbd2e2" stroke-width="2"/>
  <g font-weight="500" text-anchor="middle" fill="#f0f2f6">
    <text x="53" y="21">입사</text>
    <g opacity="${layer === 'diffuse' ? .14 : 1}">
      <text x="167" y="21">표면 반사</text>
      ${path('M110 102 165 32', spec, 'out')}
    </g>
    ${path('M55 32 108 100', light, 'in')}
    <g opacity="${alpha}">
     ${metal ? `<path d="M110 103l9 45" stroke="url(#${id}-fade)" stroke-width="6"/>` :
       `<path d="M110 103 137 145" stroke="${light}" stroke-width="3"/>
        <g fill="${reflected}"><circle cx="137" cy="145" r="5"/><circle cx="78" cy="153" r="5"/></g>
        ${path('M137 145 78 153 43 102 13 79',reflected,'body')}
        ${path('M137 145 180 126 190 102 207 78',reflected,'body')}`}
      <text x="110" y="193">${metal?'내부 흡수':'내부 산란'}</text>
    </g>
    <circle cx="110" cy="102" r="4" fill="${light}"/>
  </g>`;
}
const vision = $('path-toggle');
function selectView(show) {
  vision.setAttribute('aria-pressed', String(show));
  for (const id of ['plastic','metal']) {
    $(id + '-path').toggleAttribute('hidden', !show);
    $(id + '-sphere').setAttribute('aria-hidden',String(show));
  }
}
vision.addEventListener('click', () => {
  selectView(vision.getAttribute('aria-pressed') !== 'true');
  drawColor();
});

function drawColor() {
  const hex = $('lesson-base').value.toLowerCase();
  const base = hexLinear(hex);
  const illumination = hexLinear(lamps[lamp]);
  const neutral = Math.max(...base) - Math.min(...base) < .01;
  const params = {base, lamp: illumination, layer, roughness: surface};
  sphere('plastic-sphere', {...params, metal:false});
  sphere('metal-sphere', {...params, metal:true});
  pressed('lamp', lamp);
  pressed('layer', layer);
  pressed('swatch', hex);
  document.querySelector('.pbr-custom').style.setProperty('--picked', colors[hex] ? 'transparent' : hex);
  output('base-value', hex.toUpperCase());
  const color = colors[hex] || '기본 색상';
  const light = {white:'흰빛',warm:'주황빛',cool:'푸른빛'}[lamp];
  output('color-question', `같은 ${color}인데 왜 다르게 빛날까요?`);
  let title, note;
  if (layer === 'both') {
    title = '밝게 반짝이는 곳을 비교해 보세요.';
    note = '기본 색상과 조명, 거칠기는 같아요. ‘표면 반사만’을 눌러 어느 쪽에 색이 남는지 보세요.';
    if (lamp !== 'white') {
      title = '조명을 바꿔도 정면 반사율은 그대로예요.';
      note = '눈에 보이는 빛에는 조명 색도 섞입니다. ‘표면 반사만’을 누른 뒤 흰빛과 지금 조명을 번갈아 비춰 보세요.';
    }
  } else if (layer === 'spec') {
    title = neutral ? '금속의 반사도 무채색일 수 있어요.' : '표면 반사 · Specular';
    note = neutral
      ? '기본 색상의 빨강·초록·파랑 값이 비슷하면 금속도 조명에 가까운 색을 반사합니다. 이번에는 파랑을 골라 보세요.'
      : '플라스틱의 경계는 세 색을 같은 비율로 반사해요. 금속은 기본 색상에 따라 비율이 달라져요. 이번에는 파랑과 빨강을 번갈아 골라 보세요.';
  } else {
    title = '확산 반사 · Diffuse';
    note = '플라스틱 안에서 흩어진 빛은 안료의 색을 띠고 다시 나와요. 금속 안에 들어간 빛은 금세 흡수돼요. 그래서 확산 반사만 보면 금속은 검게 보입니다.';
  }
  if (vision.getAttribute('aria-pressed') === 'true') {
    crossSection('plastic-path', false, base, illumination);
    crossSection('metal-path', true, base, illumination);
    if (layer === 'both') {
      title = '빛이 나오는 길을 따라가 보세요.';
      note = '기본 색상만 바꿔 보세요. 플라스틱은 안에서 흩어져 나온 빛에, 금속은 표면에서 반사된 빛에 색이 실려요. 화살표는 빛의 경로와 색을 보여 줍니다.';
    } else if (layer === 'diffuse') {
      note = '플라스틱은 안에서 흩어진 빛의 일부가 밖으로 나와요. 두꺼운 금속에 들어간 빛은 깊이 들어가기 전에 흡수돼서 밖으로 나오는 화살표가 없어요.';
    }
  }
  output('layer-title', title);
  output('layer-note', note);
  const part = {both:'표면 반사와 확산 반사의 합', spec:'표면 반사', diffuse:'확산 반사'}[layer];
  $('plastic-sphere').setAttribute('aria-label', `플라스틱의 ${part}. ${light}, 기본 색상 ${color}.`);
  $('metal-sphere').setAttribute('aria-label', `금속의 ${part}. ${light}, 기본 색상 ${color}.` + (layer === 'diffuse' ? ' 확산 반사 없음.' : ''));
  values('plastic-values', [plasticF0, plasticF0, plasticF0]);
  values('metal-values', base);
  output('values-note', '선형 RGB 기준 · 플라스틱의 굴절률은 1.5예요. 금속은 직접 고른 색을 쓴 예시예요.');

  drawSample();
}

function drawSample() {
  pressed('spot', spot);
  const [x, y] = spots[spot];
  const base = hexLinear($('lesson-base').value);
  const illumination = hexLinear(lamps[lamp]);
  const weights = lightingAt(x, y, Math.sqrt(1 - x*x - y*y), surface);
  const sample = metal => {
    const result = componentAt(weights, base, illumination, metal, plasticF0);
    return `표면  ${triplet(result.spec)}\n확산  ${triplet(result.diffuse)}\n합계  ${triplet(result.both)}`;
  };
  output('color-code', `기본 색상 · 선형 RGB\n${triplet(base)}\n\n플라스틱\n${sample(false)}\n\n금속\n${sample(true)}`);
}
onChoice('spot', value => { spot = value; drawSample(); });
onChoice('layer', value => { layer = value; drawColor(); });
onChoice('lamp', value => { lamp = value; drawColor(); });
onChoice('swatch', value => { $('lesson-base').value = value; drawColor(); });
$('lesson-base').addEventListener('input', drawColor);

function drawPlot(nm, angle, ior, sample) {
  const points = Array.from({length:151}, (_, i) => {
    const r = interfaceSample(element, 400 + 2*i, angle, ior).metal;
    return `${i === 0 ? 'M' : 'L'}${i*4} ${(220*(1-r)).toFixed(3)}`;
  }).join('');
  const x = 2 * (nm - 400);
  $('metal-area').setAttribute('d', points + 'V220H0Z');
  $('metal-curve').setAttribute('d', points);
  $('insulator-curve').setAttribute('d', 'M0 ' + 220*(1 - sample.dielectric) + 'H600');
  $('plot-guide').setAttribute('d', 'M' + x + ' 0V220');
  for (const [id, value] of [['metal-dot',sample.metal], ['insulator-dot',sample.dielectric]]) {
    $(id).style.left = (x / 6) + '%';
    $(id).style.top = 100*(1-value) + '%';
  }
  $('reflectance-plot').setAttribute('aria-label', `${nm} nm, 입사각 ${angle}도에서 반사율. ${metals[element]} ${percent(sample.metal)}, 유전체 ${percent(sample.dielectric)}.`);
  $('reflectance-plot').closest('.spectrum-panel').dataset.metal = element;
}

// Incoming and reflected rays coincide at normal incidence. Stagger them by
// a few screen units there so that both arrowheads remain visible.
function drawRay(id, angle, sample, isMetal) {
  const a = angle * Math.PI / 180;
  const t = sample.refracted * Math.PI / 180;
  const dx = 78 * Math.sin(a), dy = 78 * Math.cos(a);
  const split = Math.max(0, 5 - .6 * dx);
  const ray = (x0,y0,x1,y1,color) => {
    const a = Math.atan2(y1-y0,x1-x0)*180/Math.PI;
    return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${color}" stroke-width="2.6" fill="none"/>
      <path transform="translate(${x0*.32+x1*.68} ${y0*.32+y1*.68}) rotate(${a})" fill="${color}" d="M-6 -5L4 0L-6 5Z"/>`;
  };
  const inside = isMetal
    ? `<path d="M168 92V130" stroke="url(#absorb)" stroke-width="6"/>`
    : ray(168,92,168+50*Math.sin(t),92+50*Math.cos(t),'#9edbd2');
  $(id).innerHTML = `${isMetal ? '<defs><linearGradient id="absorb" gradientUnits="userSpaceOnUse" x1="0" y1="92" x2="0" y2="130"><stop stop-color="#ffcf94"/><stop offset="1" stop-color="#ffcf94" stop-opacity="0"/></linearGradient></defs>' : ''}
    <path d="M0 92H336V158H0Z" fill="${isMetal ? '#403630' : '#20323b'}"/>
    <path d="M0 92H336M168 8V148" stroke="#a4acbb" stroke-dasharray="3 5"/>
    <g fill="#eaecef" font-size="13">
      <text x="12" y="24">입사</text><text x="324" text-anchor="end" y="24">반사</text>
      <text x="12" y="141">${isMetal ? '흡수' : '굴절'}</text>
      <text x="324" text-anchor="end" y="141">${angle}°</text>
    </g>
    ${ray(168-dx-split,92-dy,168-split,92,'#fafafa')}
    ${ray(168+split,92,168+dx+split,92-dy,'#ffcf94')}
    ${angle < 90 ? inside : ''}`;
}
// The cursor reads one wavelength. The chips always integrate *all* wavelengths
// under D65. The transparent interface has no dispersion in this experiment.
function showChip(id, linear) {
  const rgb = linear.map(v => Math.round(255 * toSRGB(Math.min(1, Math.max(0, v)))));
  const hex = '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  if ($(id + '-hex').textContent === hex) return;
  const [r,g,b] = hexLinear(hex);
  const chip = $(id + '-chip');
  chip.style.backgroundColor = hex;
  chip.style.color = .2126*r + .7152*g + .0722*b > .179 ? '#000' : '#fff';
  output(id + '-hex', hex);
}
function drawDaylight(angle, dielectric) {
  const name = metals[element], label = '전체 파장 · ' + angle + '°';
  if ($('daylight-angle').textContent !== label || $('daylight-metal').textContent !== name) {
    output('daylight-angle', label);
    output('daylight-metal', name);
    showChip('metal', daylightReflectance(element, angle));
  }
  showChip('dielectric', [dielectric,dielectric,dielectric]);
}
// Read a different slice of the same data: hold wavelength fixed, vary angle.
let angleCacheKey;
function drawAngle(nm, angle, ior, sample) {
  const key = [element,nm,ior].join('/');
  if (key !== angleCacheKey) {
    angleCacheKey = key;
    const data = Array.from({length:181},(_,i)=>interfaceSample(element,nm,i/2,ior));
    for (const [name,field] of [['metal','metal'],['insulator','dielectric']]) {
      const d = data.map((v,i)=>(i?'L':'M')+(3*i)+' '+(200*(1-v[field])).toFixed(3)).join('');
      $('angle-'+name+'-line').setAttribute('d',d);
    }
  }
  $('angle-panel').dataset.metal = element;
  $('angle-marker').setAttribute('d','M'+(6*angle)+' 0V200');
  for (const [name,value] of [['metal',sample.metal],['insulator',sample.dielectric]]) {
    const dot = $('angle-'+name+'-dot');
    dot.style.left = (angle/90*100)+'%';
    dot.style.top = (1-value)*100+'%';
    output('angle-'+name+'-r',percent(value));
  }
  for(const b of all('[data-angle-step]')) b.setAttribute('aria-pressed',String(+b.dataset.angleStep===angle));
  output('angle-material',metals[element]);
  const f0 = normalReflectance(ior);
  output('angle-result','굴절률 '+ior.toFixed(2)+'인 유전체의 정면 반사율은 '+percent(f0)+'예요. '+
    (angle===0 ? '85°로 옮겨 가장자리에서의 변화를 보세요.' :
    '지금 '+angle+'°에서의 반사율은 '+percent(sample.dielectric)+'예요. '+
    (angle===90?'두 곡선이 100%에서 만나는 극한이에요.':sample.metal<sample.metalF0?'이 파장의 금속은 정면보다 반사율이 조금 낮아졌어요.':'다른 각도와 비교해 보세요.')));
  $('angle-plot').setAttribute('aria-label',nm+' nm, '+angle+'도에서 유전체 '+percent(sample.dielectric)+', '+metals[element]+' '+percent(sample.metal)+'. 가로축은 입사각, 세로축은 반사율.');
}
for(const button of all('[data-angle-step]')) button.addEventListener('click',()=>{
  $('incidence').value = button.dataset.angleStep;
  drawSpectrum();
});

function drawSpectrum() {
  const nm = +$('wave').value, angle = +$('incidence').value, ior = +$('insulator-ior').value;
  const s = interfaceSample(element, nm, angle, ior), name = metals[element];
  const [red,,blue] = probes.map(w => interfaceSample(element, w, angle, ior).metal);
  pressed('element', element);
  pressed('wave', nm);
  pressed('ior', ior);
  output('spectrum-question', {
    Cu:'구리는 왜 붉게 보일까요?', Au:'금은 왜 노랗게 보일까요?', Ag:'은은 왜 흰빛에 가까울까요?',
  }[element]);
  output('wave-value', nm.toFixed(1) + ' nm');
  output('angle-value', angle + '°');
  output('ray-value', angle + '°');
  $('ray-incidence').value = angle;
  $('ray-incidence').setAttribute('aria-valuetext', angle + '도');
  output('ior-value', ior.toFixed(2));
  output('legend-metal', name);
  output('insulator-r', percent(s.dielectric));
  output('metal-r', percent(s.metal));
  $('wave').setAttribute('aria-valuetext', nm + ' 나노미터');
  $('incidence').setAttribute('aria-valuetext', angle + '도');
  drawPlot(nm, angle, ior, s);
  drawAngle(nm, angle, ior, s);
  drawDaylight(angle, s.dielectric);
  const insight = {
    Cu:'구리는 짧은 파장의 빛을 더 많이 흡수해요. 흰빛에서 반사된 빛에는 빨간 성분이 많이 남아요.',
    Au:'금은 파랑보다 빨강과 초록을 많이 반사해요. 흰 조명에서 이 빛이 함께 눈에 들어오면 노랗게 보여요.',
    Ag:'은은 가시광선의 여러 파장을 고르게 많이 반사해요. 그래서 주변 조명의 색이 잘 드러납니다.',
  }[element];
  if (angle === 90) {
    output('wave-title', '표면을 스치는 극한에서는 두 곡선이 100%에서 겹쳐요.');
    output('wave-note', '프레넬 반사율은 1에 가까워져요. 면에 도달하는 빛의 양도 함께 변하기 때문에 화면이 항상 밝아지는 건 아니에요.');
  } else {
    output('wave-title', `${name} · 빨강 ${percent(red)}, 파랑 ${percent(blue)} 반사`);
    output('wave-note', angle > 72
      ? '유전체의 반사율이 올라가는 모습을 보세요. 금속은 파장에 따라 조금 낮아졌다가, 표면을 스칠수록 모든 파장의 반사율이 100%에 가까워져요.'
      : insight);
  }
  drawRay('dielectric-ray', angle, s, false);
  drawRay('conductor-ray', angle, s, true);
  output('ray-settings', `${nm.toFixed(1)} nm · ${angle}°`);
  output('conductor-name', name + ' · 전도체');
  output('dielectric-split', `반사 ${percent(s.dielectric)} · 안으로 진행 ${percent(1-s.dielectric)}`);
  output('conductor-split', `반사 ${percent(s.metal)} · 내부 흡수 ${percent(1-s.metal)}`);
  output('ior-math', `n = ${ior.toFixed(2)}, k = 0일 때 F₀는 ${percent(s.dielectricF0)}입니다.`);
  output('metal-math', `${name} · ${nm.toFixed(1)} nm에서 n = ${s.n.toFixed(3)}, k = ${s.k.toFixed(3)}이므로 F₀는 ${percent(s.metalF0)}입니다.`);
  const approx = schlick(Math.cos(angle * Math.PI/180), s.metalF0);
  output('schlick-note', `실시간 셰이더에서는 계산을 줄이기 위해 F ≈ F₀ + (1 − F₀)(1 − cos θ)⁵로 근사하기도 해요. 선택한 금속에서 ${angle}°일 때 정확한 식은 ${percent(s.metal)}, Schlick 근사는 ${percent(approx)}입니다.`);
}
onChoice('element', v => { element = v; drawSpectrum(); });
onChoice('wave', v => { $('wave').value = v; drawSpectrum(); });
onChoice('ior', v => { $('insulator-ior').value = v; drawSpectrum(); });
for (const id of ['wave','incidence','insulator-ior']) $(id).addEventListener('input', drawSpectrum);
$('ray-incidence').addEventListener('input', () => {
  $('incidence').value = $('ray-incidence').value;
  drawSpectrum();
});
function scrubPlot(plot, input, position) {
  function move(e) {
    const box = plot.getBoundingClientRect();
    input.value = position(Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)));
    drawSpectrum();
  }
  plot.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    plot.setPointerCapture(e.pointerId);
    move(e);
  });
  plot.addEventListener('pointermove', e => {
    if (plot.hasPointerCapture(e.pointerId)) move(e);
  });
}
scrubPlot(document.querySelector('.spectrum-plot'), $('wave'), x=>(400+300*x).toFixed(1));
scrubPlot($('angle-plot'), $('incidence'), x=>Math.round(x*90));

// A fixed cross-section exaggerates the slope distribution, without changing
// the placement of the little facets. The outgoing angle follows each normal.
function facets(r) {
  const profile = [0,.8,-.5,.95,-.75,.48,-.94,.55,-.44,1,-.55,.19,0];
  const height = i => 91 - profile[i] * (1 + r*r * 6.4);
  const surface = profile.map((_, i) => `${i ? 'L' : 'M'}${i*26+4} ${height(i)}`).join('');
  let rays = '';
  for (const i of [1, 4, 7, 10]) {
    const x = i*26 + 17, y = (height(i) + height(i+1))/2;
    const theta = .36 + 2 * Math.atan2(height(i+1) - height(i), 26);
    rays += `<path d="M${x-26} ${y-69}L${x} ${y}" stroke="#9da6b5"/>
      <g transform="translate(${x} ${y}) rotate(${theta * 180 / Math.PI})">
        <path d="M0 0V-64" stroke="#ffe1b1"/><path d="M-3 -60L0 -68L3 -60Z" fill="#ffe1b1"/>
      </g>`;
  }
  $('facet-plot').innerHTML = `<g stroke-width="1.8">${rays}</g><path fill="#525359" d="${surface}V114H4Z"/><path d="${surface}" stroke="#eee" fill="none" stroke-width="2"/>`;
}
let polishTimer;
function drawFinish(quick = false) {
  const r = +$('lesson-roughness').value;
  const metal = finish === 'metal', base = hexLinear(baseColor);
  const params = {base, lamp:[1,1,1], metal, layer:'both'};
  if (!quick) sphere('reference-sphere', {...params, roughness:surface});
  sphere('finish-sphere', {...params, roughness:r}, quick);
  pressed('finish', finish);
  pressed('grain', r);
  output('finish-value', r.toFixed(2));
  output('finish-control', r.toFixed(2));
  $('lesson-gloss').value = (1-r).toFixed(2);
  output('gloss-control', (1-r).toFixed(2));
  const gray = Math.round(255*r);
  output('gloss-note', '같은 표면을 8비트 맵으로 만들면 거칠기는 '+gray+', 매끄러움은 '+(255-gray)+'예요.');
  output('finish-title', r === surface ? '같은 조건에서는 같은 모습이에요.' :
    r > surface ? '반사광이 넓게 퍼져도 정면 반사율은 같아요.' : '반사광이 더 좁게 모여도 정면 반사율은 같아요.');
  const levels = metal ? `R ${percent(base[0])} · G ${percent(base[1])} · B ${percent(base[2])}` : '세 색 모두 4%';
  output('finish-note', `두 구의 정면 반사율은 ${levels}예요. 오른쪽 구의 거칠기만 바꿔서 반짝이는 부분의 폭과 밝기를 비교해 보세요.`);
  output('alpha-value', `지금 비교하는 구의 α는 ${r.toFixed(2)}² = ${(r*r).toFixed(4)}입니다.`);
  $('finish-sphere').setAttribute('aria-label', `${metal?'금속':'플라스틱'}의 거칠기 ${r.toFixed(2)}`);
  facets(r);
  clearTimeout(polishTimer);
  if (quick) polishTimer = setTimeout(() => { if (current === 'finish') drawFinish(); }, 115);
}
onChoice('finish', v => { finish = v; drawFinish(); });
onChoice('grain', v => { $('lesson-roughness').value = v; drawFinish(); });
$('lesson-roughness').addEventListener('input', () => drawFinish(true));

$('lesson-gloss').addEventListener('input', () => {
  $('lesson-roughness').value = (1-Number($('lesson-gloss').value)).toFixed(2);
  drawFinish(true);
});

let resetWeave, atlas;
function showFresnel() {
  if (!atlas) {
    atlas = makeAtlas(render, hex => {
      selectView(false);
      layer = 'spec';
      lamp = 'white';
      $('lesson-base').value = hex;
      location.hash = 'color';
    }, ior => {
      $('insulator-ior').value = ior;
      $('incidence').value = 0;
      drawSpectrum();
      $('spectrum-question').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    });
    atlas.draw();
  }
  drawSpectrum();
}
function showFinish() {
  drawFinish();
  resetWeave ??= createWeave();
}
onChoice('clear', value => {
  if (value === 'color') {
    selectView(false);
    spot = 'highlight';
    layer = 'both';
    lamp = 'white';
    $('lesson-base').value = baseColor;
    drawColor();
  } else if (value === 'fresnel') {
    element = 'Cu';
    $('wave').value = probes[0];
    $('incidence').value = 0;
    $('insulator-ior').value = 1.5;
    drawSpectrum();
    atlas?.reset();
  } else if (value === 'finish') {
    resetWeave?.();
    finish = 'metal';
    $('lesson-roughness').value = .64;
    drawFinish();
  }
});
// Load Three.js and the HDR environment only for the existing model inspector.
// The introductory experiments and their reference dialog work without WebGL.
let studio;
function openStudio() {
  if (studio) return;
  $('studio-status').hidden = false;
  studio = import('./pbr-viewer.mjs?v=1c85b772009a')
    .then(() => { $('studio-status').hidden = true; })
    .catch(error => {
      console.warn('PBR studio:', error);
      output('studio-status', '3D 실험을 불러오지 못했어요. 연결을 확인하고 새로고침해 주세요.');
    });
}

const lessons = {
  color:drawColor, energy:drawEnergy, linear:drawLinear, fresnel:showFresnel,
  finish:showFinish, surface:drawSurface, review:drawReview, studio:openStudio
};
let returnToReview = false;
$('review-return').addEventListener('click', () => { returnToReview = true; });
for (const link of all('.course-start a')) {
  link.addEventListener('click', () => {
    $('infoModal').close();
    if (location.hash === link.hash) window.scrollTo({top:0,behavior:'instant'});
  });
}
let current;
function navigate(initial) {
  const slug = location.hash.slice(1);
  const next = Object.hasOwn(lessons, slug) ? slug : 'color';
  if (current === next) return;
  const focusHeading = !document.activeElement?.closest('.pbr-nav');
  document.querySelector('[data-resume]')?.remove();
  if (returnToReview && next !== 'review' && next !== 'studio') {
    const resume = document.createElement('a');
    resume.href = '#review';
    resume.dataset.resume = '';
    resume.textContent = '풀던 문제로 돌아가기';
    document.querySelector('[data-lesson="'+next+'"] .pbr-bottom').prepend(resume);
  }
  returnToReview = false;
  current = next;
  const page = document.querySelector('.pbr-nav a[href="#'+current+'"]');
  document.title = page.textContent + ' · PBR Lab | Studio Penumbra';
  for (const link of all('.pbr-nav a')) {
    if (link.hash === '#' + current) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  for (const section of all('[data-lesson]')) section.hidden = section.dataset.lesson !== current;
  if (!initial) {
    window.scrollTo({top:0, behavior:'instant'});
    if (focusHeading) document.querySelector('[data-lesson]:not([hidden]) h2').focus({preventScroll:true});
  }
  lessons[current]();
}
window.addEventListener('hashchange', () => navigate(false));
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (current !== 'studio' && current !== 'review' && current !== 'fresnel') lessons[current]();
  }, 120);
});

for (const button of all('[data-open-guide]')) {
  button.addEventListener('click', () => {
    $('infoModal').showModal();
    $('infoModal').scrollTop = 0;
  });
}
onChoice('close', id => $(id).close());
for (const dialog of all('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}
// Load the optional 3D view only when the learner asks for a 3D inspection.
const medalDialog = $('medal-preview');
let releaseMedal, medalRequest = 0;
$('open-medal').addEventListener('click', async () => {
  const request = ++medalRequest;
  $('medal-body').hidden = true;
  $('medal-status').hidden = false;
  output('medal-status','3D 메달을 준비하고 있어요.');
  medalDialog.showModal();
  medalDialog.scrollTop = 0;
  try {
    prepareMedalMaps();
    const {mountMedal} = await import('./pbr-medal.mjs?v=6a9310b7a226');
    if (request !== medalRequest || !medalDialog.open) return;
    $('medal-body').hidden = false;
    releaseMedal = mountMedal();
    $('medal-status').hidden = true;
  } catch (error) {
    console.warn('PBR medal:',error);
    $('medal-body').hidden = true;
    output('medal-status','이 환경에서는 3D 미리보기를 열 수 없어요. 창을 닫으면 메달의 각 맵을 비교하고 PNG로 저장할 수 있어요.');
  }
});
medalDialog.addEventListener('close', () => {
  medalRequest++;
  releaseMedal?.();
  releaseMedal = null;
});
window.addEventListener('hashchange', () => { if (medalDialog.open) medalDialog.close(); });

navigate(true);
