// The two exercises use the same height field, so differences come from maps and lighting.
const size = 448;
const count = size * size;
const byId = id => document.getElementById('surface-' + id);
function text(id, value) {
  const el = byId(id);
  if (el.textContent !== value) el.textContent = value;
}
const clamp = v => Math.max(0, Math.min(1, v));
function smooth(lo, hi, x) {
  const t = clamp((x - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
}
const bell = v => Math.exp(-v * v);
const plane = () => new Float32Array(count);

// Repeatable value noise gives the chipped coating a stable contour under the slider.
function random(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const u = Math.floor(x), v = Math.floor(y);
  const s = smooth(0, 1, x - u), t = smooth(0, 1, y - v);
  return (1 - t) * ((1 - s) * random(u, v) + s * random(u + 1, v))
       + t * ((1 - s) * random(u, v + 1) + s * random(u + 1, v + 1));
}

const stars = [[-.45,-.42,.14],[.32,-.53,.095],[.48,.4,.137],[-.21,.61,.065],[-.15,-.68,.043],[.7,.035,.055]];
function medallion() {
  const height = plane(), ao = plane(), alpha = plane(), wear = plane(), grain = plane();
  const colors = new Uint8Array(count);
  const hist = new Uint32Array(4096);
  let total = 0;
  const step = 2 / size;
  for (let i = 0; i < count; i++) {
    const x = (i % size + .5) * step - 1;
    const y = (Math.floor(i / size) + .5) * step - 1;
    const r = Math.sqrt(x * x + y * y);
    if (r > 1.01) continue;
    alpha[i] = clamp((1 - r) / step + .5);
    const u = .924 * x - .383 * y, v = .383 * x + .924 * y;
    const orbit = Math.abs(Math.sqrt(u * u + 9 * v * v) - .666);
    const ring = smooth(.084, .028, orbit) * (v > 0 ? 1 : smooth(.35, .38, r));
    const planet = smooth(.376, .34, r);
    const rim = smooth(.825, .875, r) * smooth(1.01, .95, r);
    const notch = bell((r - .894) * 110);
    let sparkle = 0;
    for (const [sx, sy, radius] of stars) {
      if (Math.abs(x - sx) > radius || Math.abs(y - sy) > radius) continue;
      const star = Math.sqrt(Math.abs((x - sx) / radius)) + Math.sqrt(Math.abs((y - sy) / radius));
      sparkle = Math.max(sparkle, smooth(1.05, .5, star));
    }
    const relief = .14 * Math.sqrt(clamp(1 - (r / .383) ** 2)) * planet;
    height[i] = -.115 * r * r + .05 * rim - .006 * notch - .045 * smooth(.927, 1.035, r)
      + relief + .023 * ring + .034 * sparkle;
    colors[i] = ring > .45 || sparkle > .18 || r > .85 ? 2 : planet > .4 ? 1 : 0;
    // Occlusion stays tied to the grooves, independent of any of the colors.
    const valleys = .75 * bell((r - .819) * 26) + .45 * notch + .72 * bell((r - .382) * 26) * (1 - ring)
      + .42 * bell((orbit - .077) * 20) * (v > 0 ? 1 : smooth(.36, .44, r));
    ao[i] = clamp(1 - valleys * .85);
    grain[i] = random(i % size, Math.floor(i / size)) - .5;

    const scratch = Math.max(
      bell((y + .62 * x - .51) * 180) * bell((x - .29) * 2.7),
      bell((y + .68 * x - .49) * 220) * bell((x - .28) * 4),
      bell((x - .27 * y + .63) * 130) * bell((y + .23) * 4));
    const hit = .33 * smooth(.91, 1, r) + .19 * bell((r - .867) * 55)
      + .22 * bell((r - .344) * 42) + .18 * ring + .3 * sparkle + .5 * scratch;
    const chip = .43 * noise(x * 3, y * 3) + .22 * noise(x * 11, y * 11)
      + .12 * noise(x * 32, y * 32) + .07 * noise(x * 106, y * 106) + .034 * grain[i];
    const bin = Math.round(4095 * clamp((hit + chip) / 2));
    wear[i] = bin;
    if (alpha[i]) { hist[bin]++; total++; }
  }
  // Rank the samples to make the percentage refer to actual visible area.
  for (let k = hist.length - 2; k >= 0; k--) hist[k] += hist[k + 1];
  const nx = plane(), ny = plane(), nz = plane();
  for (let i = 0; i < count; i++) {
    if (!alpha[i]) continue;
    wear[i] = 100 * hist[wear[i]] / total;
    const neighbors = i >= size && i < count - size && i % size > 0 && i % size < size - 1;
    const dx = neighbors ? (height[i - 1] - height[i + 1]) / (2 * step) : 0;
    const dy = neighbors ? (height[i - size] - height[i + size]) / (2 * step) : 0;
    const length = Math.sqrt(dx * dx + dy * dy + 1);
    nx[i] = dx / length;
    ny[i] = dy / length;
    nz[i] = 1 / length;
  }
  return {nx, ny, nz, ao, alpha, wear, colors, grain};
}

// Only the final image is encoded as sRGB. The palette contains linear RGB values.
const lut = Uint8ClampedArray.from({length:4096}, (_, i) => {
  const v = i / 4095;
  return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
});
const byte = c => lut[Math.round(4095 * clamp(c))];
const enamel = [[.026,.19,.25],[.9,.32,.22],[.97,.73,.39]];
const casts = [.53,.8,1.31];
const samples = {
  paint: {
    title:'철 위의 페인트', substrate:'철', dark:'페인트 0', light:'철 1',
    tip:'불투명한 페인트가 덮인 곳은 비금속이에요. 철이 드러난 부분만 금속으로 지정해요.',
    covered:'빨간 페인트가 철을 가려요.', bare:'페인트가 벗겨져 철만 보여요.',
    partial:'같은 메달에서도 금속성이 달라져요.',
    compare:'밝은 부분이 다 금속일까요? 페인트 위에도 흰 반사가 생겨요. 금속성 맵에서 흰 곳과 비교해 보세요.',
  },
  gold: {
    title:'플라스틱 위의 금', substrate:'플라스틱', dark:'플라스틱 0', light:'금 1',
    tip:'빛을 막을 만큼 두껍게 금을 입혔어요. 도금이 벗겨지면 파란 플라스틱이 드러나요.',
    covered:'플라스틱을 감싼 금이 빛을 반사해요.', bare:'파란 플라스틱만 남았어요.',
    partial:'금도금이 벗겨진 곳은 비금속이에요.',
    compare:'금은 빛을 노랗게 반사해요. 파란 플라스틱의 표면 반사에는 흰 조명의 색이 남아요.',
  },
  clear: {
    title:'구리 위의 투명막', substrate:'구리', dark:'노출된 구리 0', light:'투명막 1',
    tip:'지금은 코팅 마스크를 보고 있어요. 바탕인 구리의 금속성은 전부 1로 유지하고 투명막의 유무를 따로 저장해요.',
    covered:'투명막 아래로도 구리색이 보여요.', bare:'투명막이 벗겨져 구리만 보여요.',
    partial:'투명막이 남은 곳에 흰 광택이 겹쳐요.',
    compare:'투명막은 빛의 일부만 반사해요. 나머지 빛은 막 아래까지 닿아 구리색을 띠고 돌아올 수 있어요.',
  },
};

function buffer() {
  return new ImageData(size, size);
}
function display(id, picture, description) {
  const canvas = byId(id);
  canvas.getContext('2d').putImageData(picture, 0, 0);
  canvas.setAttribute('aria-label', description);
}

// Shared, unlit linear colors. Roughness values below are authoring examples,
// chosen to resemble the approximate studio lobes rather than measured samples.
const materials = {
  steel: {color:[.53,.57,.62], metallic:1, roughness:.21},
  paint: {color:[.76,.049,.035], metallic:0, roughness:.43},
  copper: {color:[.95,.51,.31], metallic:1, roughness:.56},
  gold: {color:[1,.7,.24], metallic:1, roughness:.21},
  plastic: {color:[.032,.2,.5], metallic:0, roughness:.43},
};
const surfaces = {
  paint: [materials.paint, materials.steel],
  gold: [materials.gold, materials.plastic],
  clear: [materials.copper, materials.copper],
};

// A procedural studio with two windows, a dark wall and a soft white floor.
// Pre-shade each layer once. Scrubbing wear then only updates the cutout.
function coating(field, kind) {
  const {nx, ny, nz, ao, alpha, grain} = field;
  const top = buffer(), bottom = buffer();
  const [cover, bare] = surfaces[kind];
  const metal = cover.metallic ? cover.color : bare.color;
  const dielectric = cover.metallic ? bare.color : cover.color;
  for (let i = 0; i < count; i++) {
    if (!alpha[i]) continue;
    const x = nx[i], y = ny[i], z = nz[i];
    const u = 2 * x * z, v = 2 * y * z;
    const axis = u + .67 * v + .46;
    const band = smooth(.15, .07, Math.abs(axis)) * smooth(.54,.25,Math.abs(v + .25));
    const strip = smooth(.09,.025,Math.abs(axis - 1.2));
    const room = .065 + .39 * smooth(.18,-.58,v) + .28 * smooth(.23,.7,v) + .065 * grain[i];
    const gloss = room + 1.8 * band + .9 * strip + .52 * bell((axis + .025) * 3);
    const soft = room + .51 * bell(axis * 3) + .24 * bell((axis - 1.2) * 3);
    const diffuse = .16 + .88 * Math.max(0,.68*z - .5*x - .54*y);
    const edge = (1 - z) ** 5;
    const F = .04 + .96 * edge;
    const clear = room + 14 * band + 6 * strip;
    const specular = F * (room + 2.8 * bell(axis * 6) + 1.3 * strip);
    const light = ao[i] * (.97 + .065 * grain[i]);
    for (let ch = 0; ch < 3; ch++) {
      const n = 4 * i + ch;
      const reflected = (metal[ch] + (1 - metal[ch]) * edge) * (kind === 'clear' ? soft : gloss);
      const body = dielectric[ch] * (1 - F) * diffuse + specular;
      const coat = kind === 'clear' ? reflected * (1 - F) + F * clear : kind === 'gold' ? reflected : body;
      top.data[n] = byte(coat * light);
      bottom.data[n] = byte((kind === 'gold' ? body : reflected) * light);
    }
    top.data[i * 4 + 3] = bottom.data[i * 4 + 3] = 255 * alpha[i];
  }
  return {kind, picture:buffer(), mask:buffer(), top:new Uint32Array(top.data.buffer), bottom:new Uint32Array(bottom.data.buffer)};
}

function showWear(field, images) {
  const {kind, top, bottom} = images;
  const amount = +byId('wear').value;
  const {picture, mask} = images;
  const pixels = new Uint32Array(picture.data.buffer);
  for (let i = 0; i < count; i++) {
    if (!field.alpha[i]) continue;
    const bare = field.wear[i] <= amount;
    pixels[i] = bare ? bottom[i] : top[i];
    const n = i * 4;
    mask.data[n] = mask.data[n+1] = mask.data[n+2] = bare === (kind === 'paint') ? 255 : 0;
    mask.data[n+3] = 255 * field.alpha[i];
  }
  const s = samples[kind], clear = kind === 'clear';
  const channel = clear ? '코팅 마스크' : '금속성 맵';
  const result = amount === 0 ? s.covered : amount === 100 ? s.bare : s.partial;
  const percent = amount + '%';
  text('caption',amount === 100 ? s.substrate : s.title);
  text('result',result);
  text('channel',channel);
  text('black',s.dark);
  text('white',s.light);
  text('tip',s.tip);
  text('percent',percent);
  byId('wear').setAttribute('aria-valuetext', percent);
  if (byId('map-name').dataset.kind !== kind) {
    byId('map-name').firstChild.textContent = clear ? '코팅 ' : '금속성 ';
    byId('map-name').querySelector('span').textContent = clear ? 'Clearcoat' : 'Metallic';
    byId('map-name').dataset.kind = kind;
  }
  text('explain',amount === 0 || amount === 100
    ? '‘부분 마모’를 눌러 겉층이 남은 곳과 벗겨진 곳을 비교해 보세요.'
    : s.compare);
  display('medal', picture, byId('caption').textContent + ', 벗겨진 면적 ' + percent + '. ' + result);
  display('mask', mask, channel + '. 검정은 ' + s.dark + ', 흰색은 ' + s.light);
}

// A flat UV plane viewed from +Z. Canvas Y increases downward, tangent-space +Y upward.
const spots = {planet:[182,182], rim:[221,8], groove:[224,41]};
function buildMaps(field, kind, amount, maps) {
  const [cover, substrate] = surfaces[kind];
  const color = maps.color.data, normal = maps.normal.data, orm = maps.orm.data, coat = maps.coat.data;
  const surfaceRGB = cover.color.map(byte), substrateRGB = substrate.color.map(byte);
  for (let i = 0; i < count; i++) {
    const n = i * 4;
    const visible = field.alpha[i] > 0;
    const bare = field.wear[i] <= amount;
    const material = bare ? substrate : cover;
    const rgb = bare ? substrateRGB : surfaceRGB;
    color[n] = rgb[0];
    color[n + 1] = rgb[1];
    color[n + 2] = rgb[2];
    color[n + 3] = 255 * field.alpha[i];
    normal[n] = 127.5 * (1 + field.nx[i]);
    normal[n + 1] = 127.5 * (1 - field.ny[i]);
    normal[n + 2] = visible ? 127.5 * (1 + field.nz[i]) : 255;
    orm[n] = visible ? 255 * field.ao[i] : 255;
    orm[n + 1] = visible ? 255 * material.roughness : 255;
    orm[n + 2] = visible ? 255 * material.metallic : 0;
    coat[n] = coat[n + 1] = coat[n + 2] = visible && !bare && kind === 'clear' ? 255 : 0;
    normal[n + 3] = orm[n + 3] = coat[n + 3] = 255;
  }
}

function mapInspector(field, set, bind) {
  const panel = byId('maps');
  const grid = panel.querySelector('.surface-map-grid');
  let maps, kind, amount, point = spots.planet;
  function sample([x,y]) {
    if (x < 0 || y < 0 || x >= size || y >= size || !field.alpha[y * size + x]) return;
    point = [x,y];
    set('place',name => spots[name][0] === x && spots[name][1] === y);
    if (!maps) return;
    grid.style.setProperty('--probe-left', 100 * (x + .5) / size + '%');
    grid.style.setProperty('--probe-top', 100 * (y + .5) / size + '%');
    text('xy', 'X ' + x + ' · Y ' + y);
    const n = 4 * (y * size + x);
    for (const [name, image] of Object.entries(maps)) {
      const length = name === 'color' ? 4 : name === 'coat' ? 1 : 3;
      const channels = Array.from(image.data.subarray(n,n + length), v => String(v).padStart(3,' '));
      text(name + '-rgb', channels.join(' '));
    }
  }
  function render() {
    maps ??= {color:buffer(), normal:buffer(), orm:buffer(), coat:buffer()};
    buildMaps(field, kind, amount, maps);
    byId('extra').hidden = kind !== 'clear';
    for (const [name, image] of Object.entries(maps)) {
      byId('tex-' + name).getContext('2d').putImageData(image,0,0);
    }
    sample(point);
  }
  panel.addEventListener('toggle', () => { if (panel.open) render(); });
  bind('place',name => sample(spots[name]));
  const directions = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  for (const target of panel.querySelectorAll('[data-surface-probe]')) {
    target.addEventListener('click', event => {
      if (!event.detail) return sample(spots.planet);
      const rect = target.getBoundingClientRect();
      sample([Math.floor(size * (event.clientX - rect.left) / rect.width),
              Math.floor(size * (event.clientY - rect.top) / rect.height)]);
    });
    target.addEventListener('keydown', event => {
      if (!Object.hasOwn(directions,event.key)) return;
      event.preventDefault();
      const [dx,dy] = directions[event.key];
      sample([point[0] + dx, point[1] + dy]);
    });
  }
  bind('save',name => {
    if (name === 'coat' && kind !== 'clear') return;
    const files = {color:'BaseColor',normal:'Normal-OpenGL',orm:'ORM',coat:'Clearcoat'};
    const a = document.createElement('a');
    a.href = byId('tex-' + name).toDataURL('image/png');
    a.download = 'Medal-' + kind + '-' + amount + '-' + files[name] + '.png';
    a.click();
  });
  return {
    render,
    update(material) { kind = material; amount = +byId('wear').value; if (panel.open) render(); },
    reset() { point = spots.planet; },
  };
}

function showAlbedo(field, light, corrected) {
  const {nx, ny, nz, ao, alpha, colors, grain} = field;
  const base = buffer(), relit = buffer();
  const hx = light * .43, hy = light === 0 ? -.48 : -.23;
  const hz = Math.sqrt(1 - hx*hx - hy*hy);
  for (let i = 0; i < count; i++) {
    if (!alpha[i]) continue;
    const x = nx[i], y = ny[i], z = nz[i];
    const dx = x + .43, dy = y + .23;
    const oldSpot = corrected.has('glare') ? 0 : .88 * Math.exp(-27 * (dx*dx + dy*dy));
    const oldShadow = corrected.has('ao') ? 1 : ao[i] ** 2;
    const paint = enamel[colors[i]];
    const direct = Math.max(0, 2 * hz * (hx*x + hy*y + hz*z) - z);
    const spec = .04 * (ao[i] + 22 * Math.max(0,hx*x + hy*y + hz*z) ** 85);
    const illumination = .96 * (.27 * ao[i] + 1.17 * direct);
    for (let ch = 0; ch < 3; ch++) {
      const n = i * 4 + ch;
      const tint = corrected.has('tint') ? 1 : casts[ch];
      const color = clamp(paint[ch] * (1 + .062 * grain[i]) * oldShadow * tint + oldSpot);
      base.data[n] = byte(color);
      relit.data[n] = byte(color * illumination + spec);
    }
    base.data[i*4+3] = relit.data[i*4+3] = 255 * alpha[i];
  }
  const title = corrected.size === 3 ? '고유색만 남았어요.' : !corrected.has('glare')
    ? '왼쪽에 붙은 흰 점을 찾아보세요.' : !corrected.has('ao') ? '홈이 두 번 어두워졌어요.' : '푸른 조명 색이 남았어요.';
  const note = !corrected.has('glare') ? '빛을 오른쪽으로 옮겨도 왼쪽에 밝은 점이 남아요. 하이라이트를 지우면 새 조명이 만든 반사만 보여요.'
    : !corrected.has('ao') ? '메달 테두리에 남은 그늘 위에 셰이더가 차폐를 또 계산했어요. AO를 분리해 홈을 비교해 보세요.'
    : !corrected.has('tint') ? '흰빛을 비춰도 행성의 주황색이 탁해 보여요. 색과 밝기를 보정해 보세요.'
    : '빛을 옮기면 밝은 점도 따라 움직여요. 같은 기본 색상을 다른 조명에서도 쓸 수 있어요.';
  text('check',title);
  text('hint',note);
  text('count',corrected.size + ' / 3');
  const remaining = [];
  if (!corrected.has('glare')) remaining.push('하이라이트');
  if (!corrected.has('ao')) remaining.push('홈의 그늘');
  if (!corrected.has('tint')) remaining.push('푸른 조명 색');
  display('base',base,remaining.length ? '기본 색상에 남은 흔적. ' + remaining.join(', ') : '조명을 제거한 에나멜의 고유색');
  display('relit',relit,['왼쪽','위쪽','오른쪽'][light+1] + '에서 빛을 비춘 메달. ' + title);
}

// Idealized polarizers. The analyzer passes half of depolarized light in both positions.
function showCapture(field, gain) {
  const {nx, ny, nz, alpha, ao, grain, colors} = field;
  const parallel = buffer(), cross = buffer(), difference = buffer();
  for (let i = 0; i < count; i++) {
    if (!alpha[i]) continue;
    const x = nx[i], y = ny[i], z = nz[i];
    const direct = Math.max(0, .52*z - .75*x - .4*y);
    const diffuse = .48 * (.38 * ao[i] + .98 * direct) * (1 + .062 * grain[i]);
    const spec = .04 * (.32 * ao[i] + 5.4 * Math.max(0,.872*z - .43*x - .23*y) ** 46);
    for (let c = 0; c < 3; c++) {
      const n = 4*i + c;
      const crossed = enamel[colors[i]][c] * diffuse;
      const aligned = crossed + spec;
      parallel.data[n] = byte(aligned);
      cross.data[n] = byte(crossed);
      difference.data[n] = byte((aligned - crossed) * gain);
    }
    parallel.data[i*4+3] = cross.data[i*4+3] = difference.data[i*4+3] = 255 * alpha[i];
  }
  display('parallel', parallel, '평행 편광에서 하이라이트와 에나멜의 색이 함께 보이는 메달');
  display('cross', cross, '교차 편광으로 반짝임을 줄인 메달');
  display('difference', difference, '두 사진의 차이로 구한 표면 반사. 밝기 ' + gain + '배');
}

let inspector;
export function prepareMedalMaps() { inspector.render(); }
export function drawSurface() {
  if (inspector) return;
  const section = document.querySelector('[data-lesson="surface"]');
  const buttons = key => section.querySelectorAll('[data-surface-' + key + ']');
  const set = (key, test) => {
    for (const b of buttons(key)) {
      b.setAttribute('aria-pressed',String(test(b.getAttribute('data-surface-' + key))));
    }
  };
  const bind = (key, action) => {
    for (const b of buttons(key)) b.addEventListener('click',() => action(b.getAttribute('data-surface-' + key)));
  };
  const field = medallion();
  inspector = mapInspector(field, set, bind);
  const corrected = new Set();
  let images, light;
  function wear() {
    set('wear', v => v === byId('wear').value);
    showWear(field, images);
    inspector.update(images.kind);
  }
  function choose(kind) {
    if (images?.kind !== kind) images = coating(field,kind);
    set('cover', v => v === kind);
    wear();
  }
  function clean() {
    set('light', v => +v === light);
    set('clean', v => corrected.has(v));
    set('all', v => corrected.size === +v * 3);
    showAlbedo(field,light,corrected);
  }
  function capture(gain) {
    set('gain',v => +v === gain);
    if (byId('capture').open) showCapture(field,gain);
  }
  function reset() {
    inspector.reset();
    byId('wear').value = 22;
    choose('paint');
    corrected.clear();
    light = 1;
    clean();
    capture(1);
  }
  byId('reset').addEventListener('click',reset);
  byId('wear').addEventListener('input',wear);
  byId('capture').addEventListener('toggle', () => {
    if (byId('capture').open) {
      const selected = section.querySelector('[data-surface-gain][aria-pressed="true"]');
      showCapture(field,+selected.dataset.surfaceGain);
    }
  });
  bind('gain',v => capture(+v));
  bind('cover',choose);
  bind('wear',v => { byId('wear').value = v; wear(); });
  bind('light',v => { light = +v; clean(); });
  bind('clean',v => { corrected.has(v) ? corrected.delete(v) : corrected.add(v); clean(); });
  bind('all',v => {
    corrected.clear();
    if (+v) for (const step of buttons('clean')) corrected.add(step.dataset.surfaceClean);
    clean();
  });
  reset();
}
