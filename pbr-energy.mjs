// Single-channel bookkeeping. The ratios describe a teaching example, not
// material constants. Round nested splits so the four whole numbers add to 100.
const samples = {
  paint: { returned:60, transmitted:0, note:'불투명한 페인트예요. 안료에 부딪혀 흩어진 빛이 일부 돌아오고 나머지는 흡수돼요.' },
  glass: { returned:0, transmitted:93, note:'맑은 유리예요. 공기에서 유리로 들어간 빛은 방향이 꺾이고 대부분 반대편으로 나와요.' },
  paper: { returned:39, transmitted:48, note:'얇은 종이예요. 섬유 사이에서 흩어진 빛이 앞뒤로 퍼져 나와요.' }
};

export function energyBudget(sample, specular) {
  const {returned, transmitted} = samples[sample];
  const scatter = returned + transmitted;
  const escaped = Math.round((100 - specular) * scatter / 96);
  const diffuse = Math.round(escaped * returned / scatter);
  return [specular, diffuse, escaped - diffuse, 100 - specular - escaped];
}

// Smooth rectangular emitters in a procedural environment. Window coordinates
// are projected onto a vertical plane, so the bars bend across the sphere.
function band(x, radius, softness) {
  const t = Math.min(1, Math.max(0, .5 + .5 * (radius - Math.abs(x)) / softness));
  return t * t * (3 - 2 * t);
}
function roomLight(x, y, z, windowMode, rgb) {
  const floor = Math.max(0, -y);
  const sky = Math.max(0, y);
  const base = .04 + .68 * sky ** 1.4 + 1.8 * floor * (1 - floor);
  // Bounce from the pale floor with a dark contact patch under the sample.
  const bounce = .42 * band(y+.52,.32,.23) * (.75 + .2 * z);
  let key = 0, rim = 0;
  if (windowMode) {
    const forward = .727 * x + .687 * z;
    if (forward > .46) {
      const u = (.687 * x - .727 * z) / forward;
      const v = y / forward;
      const frame = band(u,.73,.05) * band(v - .49,.68,.06);
      const panes = (1 - band(Math.abs(u) - .24,.037,.042)) *
        (1 - band(v - .39,.042,.045));
      const horizon = .5 + .35 * Math.sin(9 * u) + .16 * Math.sin(21 * u);
      const outside = 4 + 26 * Math.max(0,Math.min(1,.8 + 1.85 * v - .3 * horizon));
      key = frame * panes * outside;
    }
    rim = 8 * band(.52 * x - .85 * z,.17,.045) *
      band(y - .13,.6,.068) * (x < 0 ? 1 : 0);
  } else {
    // Two warm strip lights and a cool ceiling panel.
    if (x > 0) {
      rim = 19 * band(Math.abs(z) - .34,.073,.047) * band(y - .13,.71,.066);
    }
    if (y > .2) {
      key = 14 * band(z + .31,.115,.043) * band(x,.77,.067);
      rim += 8 * band(z - .46,.047,.038) * band(x,.42,.052);
    }
    if (x < 0) key += 9 * band(z + .55,.12,.04) * band(y,.54,.06);
  }
  rgb[0] = base + bounce + key * .74 + rim * 1.14;
  rgb[1] = base + bounce * .75 + key * .95 + rim * .77;
  rgb[2] = base * 1.15 + bounce * .62 + key * 1.26 + rim * .5;
}
function display(v) {
  const x = v / (1 + v);
  return 255 * (x < .0031308 ? x * 12.92 : 1.055 * x ** (1/2.4) - .055);
}

// Orthographic view, fixed world-space lamp, GGX with correlated Smith
// visibility. Isolate the high-frequency environment reflection on the right.
// The ambient diffuse term stays fixed, even when the backdrop changes.
function renderPair(left, right, azimuth, room, layer, size) {
  const s = Math.sin(azimuth), c = Math.cos(azimuth);
  const lx = -.49 * c - .65 * s, ly = Math.sqrt(1 - .49 ** 2 - .65 ** 2);
  const lz = -.49 * s + .65 * c;
  const h = Math.sqrt(2 + 2 * lz);
  const fKey = .04 + .96 * (1 - h * .5) ** 5;
  const a2 = .22 ** 4;
  const paint = [.91, .108, .023];
  const env = [0,0,0];
  const ctx = left.getContext('2d'), ctxRoom = right.getContext('2d');
  const lamp = ctx.createImageData(size, size), full = ctxRoom.createImageData(size, size);
  for (let j = 0; j < size; j++) {
    const y = 1 - (2 * j + 1) / size;
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1;
      const nz2 = 1 - x * x - y * y;
      const alpha = Math.min(1, nz2 * size * .25 + .5);
      if (alpha <= 0) continue;
      const z = Math.sqrt(Math.max(0,nz2));
      const cosine = x * lx + y * ly + z * lz;
      const nl = Math.max(0,cosine);
      let spec = 0;
      if (nl > 0 && layer !== 'diffuse') {
        const nh = (nl + z) / h;
        const g = .5 / (nl * Math.sqrt(a2 + (1 - a2) * z * z)
          + z * Math.sqrt(a2 + (1 - a2) * nl * nl));
        const d = a2 / (Math.PI * (1 + (a2 - 1) * nh * nh) ** 2);
        spec = 4.6 * fKey * d * g * nl;
      }
      const fEnv = .04 + .96 * (1 - z) ** 5;
      if (layer !== 'diffuse') {
        const rx = 2 * x * z, ry = 2 * y * z, rz = 2 * z * z - 1;
        roomLight(rx * c + rz * s, ry, rz * c - rx * s, room === 'window', env);
      }
      // Approximate a diffuse fill over a broad upper hemisphere plus a floor.
      const fill = (.072 + .32 * (.5 + .5 * y) ** 2 + .066 * Math.max(0,-y) ** 3)
        * (1 - .93 * Math.max(0,-y) ** 8);
      const direct = (cosine + Math.sqrt(.018 + cosine * cosine)) / 2;
      // Keep the diffuse illustration independent of the viewer.
      const diffuse = layer === 'spec' ? 0 : .96 * (4.6 * direct / Math.PI + fill);
      const offset = 4 * (j * size + i);
      for (let k = 0; k < 3; k++) {
        const radiance = diffuse * paint[k] + spec;
        lamp.data[offset + k] = display(radiance);
        full.data[offset + k] = display(radiance + env[k] * fEnv);
      }
      lamp.data[offset + 3] = full.data[offset + 3] = 255 * alpha;
    }
  }
  for (const cv of [left, right]) if (cv.width !== size) cv.width = cv.height = size;
  ctx.putImageData(lamp, 0, 0);
  ctxRoom.putImageData(full, 0, 0);
}

function arrow(points, tone, dashed = false) {
  const [x1,y1] = points[points.length-2], [x2,y2] = points[points.length-1];
  const angle = 180 * Math.atan2(y2-y1,x2-x1) / Math.PI;
  const color = tone === 'incident' ? '#f4f4f5' : 'var(--energy-' + tone + ')';
  const d = points.map(p => p.join(' ')).join(' L');
  return '<path d="M' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"' +
    (dashed ? ' stroke-dasharray="5 4"' : '') + '></path><path d="M-10 -5 L1 0 L-10 5 Z" fill="' +
    color + '" transform="translate(' + x2 + ' ' + y2 + ') rotate(' + angle + ')"></path>';
}
function rayPaths(sample, [spec, diffuse, pass, absorb]) {
  // Front and back faces of a parallel slab. Air-to-glass, n = 1.5.
  const entry = [190,86];
  const rayAngle = Math.atan2(70,68);
  const inside = Math.asin(Math.sin(rayAngle) / 1.5);
  const exit = [190 + 64 * Math.tan(inside),150];
  const label = (x,y,tone,text) => '<text x="' + x + '" y="' + y + '" fill="' +
    (tone === 'incident' ? '#f4f4f5' : 'var(--energy-' + tone + ')') + '">' + text + '</text>';
  let lines = arrow([[120,18],entry],'incident') + label(37,24,'incident','입사 100');
  if (spec) {
    lines += arrow([entry,[260,18]],'spec') + label(272,24,'spec','표면 반사 ' + spec);
  }
  if (diffuse) {
    for (const [x,y,k] of [[101,58,145],[150,60,164],[192,20,213],[318,56,228]]) {
      lines += arrow([entry,[197,103],[181,117],[k,110],[x,y]],'scatter');
    }
    lines += label(18,64,'scatter','확산 ' + diffuse);
  }
  if (pass) {
    if (sample === 'glass') {
      lines += arrow([entry,exit,[exit[0]+48*Math.tan(rayAngle),198]],'pass');
    } else {
      for (const x of [112,185,275]) {
        lines += arrow([entry,[197,103],[214,119],[197,133],[x,193]],'pass');
      }
    }
    lines += label(288,197,'pass','투과 ' + pass);
  }
  if (absorb) {
    lines += arrow([entry,[197,103],[181,117],[110,132]],'absorb',true);
    lines += label(22,138,'absorb','흡수 ' + absorb);
  }
  return lines + '<circle cx="190" cy="86" r="4" fill="#fff"></circle>';
}

function initEnergy(section) {
  const byId = id => section.querySelector('#energy-' + id);
  const camera = byId('camera'), fraction = byId('fraction');
  const left = byId('lamp'), right = byId('room');
  const state = {room:'window',layer:'both',sample:'paint'};
  const modes = [...section.querySelectorAll('.pbr-seg button')];
  let idle;
  function render(quick = false) {
    clearTimeout(idle);
    const angle = Number(camera.value);
    const size = quick ? 150 : Math.min(540,Math.max(250,Math.ceil(left.clientWidth * Math.max(1.6, devicePixelRatio))));
    renderPair(left, right, angle * Math.PI / 180, state.room, state.layer, size);
    const where = (angle === 0 ? '정면' : angle < 0 ? '왼쪽' : '오른쪽') + ' ' + Math.abs(angle) + '°';
    byId('angle').textContent = where;
    camera.setAttribute('aria-valuetext',where);
    const backdrop = state.room === 'window' ? '창문' : '스튜디오 조명';
    const appearance = state.layer === 'diffuse' ? '주황색 확산 반사만 보이는 구' :
      state.layer === 'spec' ? '표면 반사만 보이는 구' : '전등이 비치는 주황색 구';
    left.setAttribute('aria-label',where + '에서 본 ' + appearance);
    right.setAttribute('aria-label',where + '에서 본 ' + appearance +
      (state.layer !== 'diffuse' ? '. ' + backdrop + '의 반사가 더해짐' : '. 왼쪽과 같음'));
    if (quick) idle = setTimeout(() => { if (!section.hidden) render(); },125);
  }
  function explain() {
    const windowMode = state.room === 'window';
    const [title,caption] = state.layer === 'both' ?
      ['밝은 점은 전등이 비친 모습이에요.', '두 구의 재질과 조명은 같아요. 오른쪽에는 ' +
       (windowMode ? '창문도 비쳐요. 카메라를 돌리면서 밝은 점과 창틀이 어디로 옮겨 가는지 보세요.' :
         '길쭉한 스튜디오 조명도 비쳐요. 카메라를 돌리면서 빛의 띠를 따라가 보세요.')] :
      state.layer === 'spec' ?
      ['반짝이는 모양은 주변 풍경을 따라가요.', '검게 보이는 곳에도 표면은 있어요. 카메라 쪽으로 반사되는 빛이 적을 뿐이에요. 주변 환경을 바꾸며 오른쪽 구를 관찰해 보세요.'] :
      ['확산 반사만 남기면 두 구가 같아요.', '전등의 둥근 반사와 주변 풍경이 모두 사라졌어요. 이 실험에서는 표면 반사만 비교하려고 두 구에 같은 확산광을 썼어요.'];
    byId('title').textContent = title;
    byId('caption').textContent = caption;
  }
  function updateBudget() {
    const values = energyBudget(state.sample,Number(fraction.value));
    const [spec, diffuse, pass, absorb] = values;
    const total = spec + diffuse + pass;
    byId('count').textContent = spec + ' / 100';
    byId('sample-note').textContent = samples[state.sample].note;
    byId('lines').innerHTML = rayPaths(state.sample,values);
    byId('rays').setAttribute('aria-label','들어온 빛 100 중 표면 반사 ' + spec + ', 확산 반사 ' +
      diffuse + ', 투과 ' + pass + ', 흡수 ' + absorb);
    section.querySelectorAll('.energy-allocation i').forEach((el,i) => el.style.width = values[i] + '%');
    section.querySelectorAll('.energy-shares dd').forEach((el,i) => el.textContent = values[i]);
    byId('balance').textContent = '나온 빛 ' + total + ' + 흡수된 빛 ' + absorb + ' = 100';
    const hint = {
      paint:'페인트가 두꺼워서 모든 빛이 앞쪽으로 돌아오거나 흡수돼요.',
      glass:'유리 뒤로 나간 빛은 모두 투과에 들어가요.',
      paper:'종이 앞쪽으로 흩어져 나오면 확산 반사, 뒤쪽으로 나오면 투과예요.'
    };
    byId('result').textContent = spec === 100 ?
      '안으로 들어간 빛이 없으니 확산 반사와 투과도 모두 0이에요.' :
      '안으로 ' + (100 - spec) + '만큼 들어갔어요. ' + hint[state.sample];
  }
  function syncButtons() {
    for (const button of modes) {
      const active = Object.entries(state).some(([k,v]) => button.getAttribute('data-energy-' + k) === v);
      button.setAttribute('aria-pressed',String(active));
    }
  }
  for (const key of Object.keys(state)) {
    for (const button of section.querySelectorAll('[data-energy-' + key + ']')) {
      button.addEventListener('click', () => {
        state[key] = button.getAttribute('data-energy-' + key);
        syncButtons();
        if (key === 'sample') updateBudget();
        else { render(); explain(); }
      });
    }
  }
  camera.addEventListener('input', () => render(true));
  camera.addEventListener('change', () => render());
  fraction.addEventListener('input',updateBudget);
  byId('reset').addEventListener('click', () => {
    Object.assign(state,{room:'window',layer:'both',sample:'paint'});
    camera.value = 0;
    fraction.value = 4;
    syncButtons();
    render(); explain(); updateBudget();
  });
  syncButtons();
  explain();
  updateBudget();
  return render;
}

let redraw;
export function drawEnergy() {
  const section = document.querySelector('[data-lesson="energy"]');
  if (!section || section.hidden) return;
  if (!redraw) redraw = initEnergy(section);
  redraw();
}
