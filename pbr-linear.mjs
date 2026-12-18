import { toLinear, toSRGB } from './pbr-study-math.mjs?v=19cc39ea69b9';
import { lightingAt, componentAt, displayChannel } from './pbr-spheres.mjs?v=e9552411c3bf';

const el = suffix => document.getElementById('linear-' + suffix);
const middle = Math.round(toSRGB(.5) * 255);
const code = n => n / 255;
const pct = v => (100 * v).toFixed(1) + '%';
const state = { pattern: 'large', map: 'rough', mode: 'on' };
let initialized = false;

function selected(key, value) {
  const attr = 'data-linear-' + key;
  for (const button of document.querySelectorAll('[' + attr + ']')) {
    button.setAttribute('aria-pressed', String(button.getAttribute(attr) === String(value)));
  }
}

function pattern() {
  const canvas = el('pattern');
  // Both dimensions in the bitmap are even. The checker never has a partial cell.
  const density = state.pattern === 'small' ? devicePixelRatio : 1 / 6;
  const even = px => Math.max(2, Math.round(px * density / 2) * 2);
  canvas.width = even(canvas.clientWidth);
  canvas.height = even(canvas.clientHeight);
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(canvas.width, canvas.height);
  for (let y = 0, i = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++, i += 4) {
      const c = state.pattern === 'mean' ? middle : (x + y) % 2 * 255;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = c;
      pixels.data[i + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  selected('pattern', state.pattern);
}

function readGray() {
  const n = el('byte').valueAsNumber;
  const x = code(n), light = toLinear(x), y = 100 * (1 - light);
  const label = '회색 ' + n;
  el('code').textContent = n + ' / 255';
  el('light').textContent = el('patch-light').textContent = pct(light);
  el('patch-label').textContent = label;
  el('patch').style.background = 'rgb(' + n + ',' + n + ',' + n + ')';
  el('byte').setAttribute('aria-valuetext', label + ', 흰색 대비 광량 ' + pct(light));
  el('field').setAttribute('aria-label', '양쪽의 평균 광량은 50%, 가운데 ' + label + '의 광량은 ' + pct(light));
  el('chart').setAttribute('aria-label', 'sRGB ' + n + '을 그대로 읽으면 ' + pct(x) + ', 선형 광량은 ' + pct(light));
  el('guide').setAttribute('d', 'M0 ' + y + 'H' + n + 'V100');
  el('marker').style.left = (x * 100) + '%';
  el('marker').style.top = y + '%';
  el('verdict').textContent = n === middle
    ? '188이 흰색의 절반에 가장 가까워요.'
    : '가운데가 양옆의 평균보다 ' + (light < .5 ? '어두워요.' : '밝아요.');
  el('math').textContent = [
    'x = ' + n + ' / 255 = ' + x.toFixed(5),
    '감마 2.2  ' + (x ** 2.2).toFixed(5),
    'sRGB     ' + light.toFixed(5), '',
    'x ≤ 0.04045', '  x / 12.92',
    'x > 0.04045', '  ((x + 0.055) / 1.055) ^ 2.4'
  ].join('\n');
  selected('byte', n);
}

// A glazed relief lit by the same studio as the reflection lesson. Its
// height field generates a tangent-space normal map, quantized to RGB8.
const base = [112, 159, 202].map(code);
const rough = code(128);
const tileCache = new Map();
let texture;

function height(x, y) {
  const r = Math.hypot(x, y), a = Math.atan2(y, x);
  const ridge = (d, w) => Math.exp(-((d / w) ** 2));
  const petal = Math.cos(4 * a) ** 2;
  return .08 * ridge(r, .15) + .03 * ridge(r - .18, .029)
    + .15 * ridge(r - .44, .146) * petal
    + .025 * ridge(r - .61 - .07 * petal, .024)
    + .057 * ridge(r - .80, .048)
    - .040 * ridge(r - .90, .022) - .12 * ridge(r - 1.04, .088);
}
function bakeNormals(size) {
  const pixels = new Uint8ClampedArray(size * size * 4);
  const step = .003;
  for (let j = 0; j < size; j++) {
    const y = 1 - (2 * j + 1) / size;
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1;
      const coverage = Math.min(1, (1 - Math.hypot(x, y)) * size / 2 + .5);
      if (coverage <= 0) continue;
      const u = (height(x-step,y) - height(x+step,y)) / (2 * step);
      const v = (height(x,y-step) - height(x,y+step)) / (2 * step);
      const k = 127.5 / Math.hypot(u, v, 1);
      const offset = (j * size + i) * 4;
      pixels[offset] = 127.5 + u * k;
      pixels[offset + 1] = 127.5 + v * k;
      pixels[offset + 2] = 127.5 + k;
      pixels[offset + 3] = 255 * coverage;
    }
  }
  return pixels;
}
function drawTile(canvas, error) {
  const ctx = canvas.getContext('2d');
  if (!tileCache.has(error)) {
    const size = canvas.width;
    texture ??= bakeNormals(size);
    const image = ctx.createImageData(size, size);
    const rgb = error === 'base' ? base : base.map(toLinear);
    const r = error === 'rough' ? toLinear(rough) : rough;
    const colors = new Map();
    for (let i = 0; i < texture.length; i += 4) {
      if (!texture[i + 3]) continue;
      const key = texture[i] << 16 | texture[i+1] << 8 | texture[i+2];
      if (!colors.has(key)) {
        const n = [texture[i], texture[i+1], texture[i+2]].map(v =>
          (error === 'normal' ? toLinear(code(v)) : code(v)) * 2 - 1);
        const length = Math.hypot(...n);
        const light = lightingAt(n[0]/length, n[1]/length, n[2]/length, r);
        const shaded = componentAt(light, rgb, [1,1,1], false, .04).both;
        colors.set(key, shaded.map(displayChannel));
      }
      image.data.set(colors.get(key), i);
      image.data[i + 3] = texture[i + 3];
    }
    tileCache.set(error, image);
  }
  ctx.putImageData(tileCache.get(error), 0, 0);
}
function compare() {
  const {map, mode} = state;
  const decode = mode === 'on';
  const correct = decode === (map === 'base');
  const label = on => on ? 'sRGB 켬' : 'sRGB 끔';
  selected('map', map);
  selected('mode', mode);
  el('reference-label').textContent = label(map === 'base');
  el('result-label').textContent = label(decode);
  drawTile(el('reference'), null);
  drawTile(el('result'), correct ? null : map);
  const notes = {
    base: [
      '기본 색상의 파란 채널 202를 선형 값 ' + toLinear(base[2]).toFixed(3) + '으로 읽었어요. 색상은 sRGB 변환을 켜요.',
      '파란 채널 202를 그대로 나누면 ' + base[2].toFixed(3) + '이에요. 선형 값 ' + toLinear(base[2]).toFixed(3) + '보다 커서 유약이 밝아져요.'
    ],
    rough: [
      '거칠기 128을 255로 나눈 0.502로 읽었어요. 거칠기 맵은 색상 변환을 꺼요.',
      '거칠기 128을 색으로 읽으면 0.502가 0.216으로 낮아져요. 표면이 더 매끈해져 반짝이는 곳이 좁아집니다.'
    ],
    normal: [
      '평평한 곳의 RGB는 (128, 128, 255)예요. 방향으로 풀면 거의 정면을 가리켜요.',
      '평평한 곳의 R과 G가 0.502에서 0.216으로 줄어요. 표면이 약 39° 기운 것처럼 빛을 받아요.'
    ]
  };
  el('result-title').textContent = correct ? '기준과 일치해요.' : {base:'유약이 옅어졌어요.', rough:'반짝임이 달라졌어요.', normal:'빛을 받는 방향이 바뀌었어요.'}[map];
  el('result-note').textContent = notes[map][correct ? 0 : 1];
  el('result').setAttribute('aria-label', el('result-title').textContent);
}

function bind() {
  el('curve').setAttribute('d', Array.from({length:256}, (_, i) =>
    (i ? 'L' : 'M') + i + ' ' + (100 * (1 - toLinear(code(i)))).toFixed(3)).join(''));
  const chart = el('chart');
  function inspect(event) {
    const box = chart.getBoundingClientRect();
    el('byte').value = Math.round((event.clientX - box.left) * 255 / box.width);
    readGray();
  }
  chart.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    chart.setPointerCapture(event.pointerId);
    inspect(event);
  });
  chart.addEventListener('pointermove', event => {
    if (chart.hasPointerCapture(event.pointerId)) inspect(event);
  });
  el('byte').addEventListener('input', readGray);
  for (const key of ['byte', 'pattern', 'map', 'mode']) {
    const attr = 'data-linear-' + key;
    for (const button of document.querySelectorAll('[' + attr + ']')) {
      button.addEventListener('click', () => {
        const value = button.getAttribute(attr);
        if (key === 'byte') {
          el('byte').value = value;
          readGray();
        } else {
          state[key] = value;
          if (key === 'pattern') pattern();
          else compare();
        }
      });
    }
  }
  el('reset').addEventListener('click', () => {
    Object.assign(state, {pattern:'large', map:'rough', mode:'on'});
    el('byte').value = 128;
    readGray();
    pattern();
    compare();
  });
}

export function drawLinear() {
  if (!initialized) {
    bind();
    readGray();
    compare();
    initialized = true;
  }
  pattern();
}
