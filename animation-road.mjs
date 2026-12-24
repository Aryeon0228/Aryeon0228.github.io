import { drive, trackLength as lap } from './animation-drive.mjs?v=3f08ff2f065d';

const TAU = Math.PI * 2;
const k = TAU / lap;
const sat = x => Math.max(0, Math.min(1, x));
const wave = i => .5 + .5 * Math.sin(i * 71.31 + Math.sin(i * 13.6) * 37);
const loop = x => x - lap * Math.floor(x / lap);

function fill(ctx, color, pts) {
  ctx.beginPath();
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function fade(ctx, top, bottom, ...colors) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

function line(ctx, color, width, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

// Fixed sky dome. The camera samples a wider section at a shorter focal length.
let sky;
function panorama() {
  if (sky) return sky;
  sky = document.createElement('canvas');
  sky.width = 2800;
  sky.height = 1080;
  const ctx = sky.getContext('2d');
  ctx.scale(2, 2);
  ctx.translate(700, 470);
  ctx.fillStyle = fade(ctx, -236, 0, '#09102d', '#182956', '#354e89', '#806ca9', '#ffaf86');
  ctx.fillRect(-700, -470, 1400, 540);
  for (let i = 0; i < 490; i++) {
    const x = wave(i + 1) * 1380 - 690, y = -460 * wave(i + 71) - 49;
    const r = wave(i + 821);
    ctx.fillStyle = r < .9 ? '#e5f1ff94' : '#fff3db';
    ctx.fillRect(x, y, .4 + r, .4 + r);
    if (r > .98) {
      line(ctx, '#fff7ed94', .8, x - 2, y, x + 3, y);
      line(ctx, '#fff7ed94', .8, x, y - 3, x, y + 4);
    }
  }
  ctx.save();
  ctx.translate(154, -96);
  ctx.rotate(-.28);
  const aura = ctx.createRadialGradient(0, 0, 16, 0, 0, 83);
  aura.addColorStop(0, '#ffd8a451');
  aura.addColorStop(1, '#ffd8a400');
  ctx.fillStyle = aura;
  ctx.fillRect(-85, -85, 170, 170);
  for (const half of [0, 1]) {
    for (const [radius, color, width] of [[62, '#f2c3a994', 6], [69, '#ffebc4ad', 1], [56, '#ffe7cabb', 1.6]]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * .18, 0, (1 - half) * Math.PI, (2 - half) * Math.PI);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    if (!half) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 35, 0, TAU);
      ctx.fillStyle = fade(ctx, -35, 35, '#fff5cf', '#ffcd98', '#ab77a2');
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#fff2c730';
      for (let i = 0; i < 9; i++) ctx.fillRect(-36, -30 + wave(i) * 65, 72, 1 + wave(i + 5) * 3);
      ctx.restore();
    }
  }
  ctx.restore();
  for (let i = 0; i < 64; i++) {
    const x = wave(i + 7) * 1360 - 680, y = -wave(i + 93) * 52 - 7;
    fill(ctx, '#ffd3bc40', [[x, y], [x + 130 * wave(i), y - 3], [x + 24, y + 1]]);
  }
  for (let j = 0; j < 3; j++) {
    const ridge = [];
    const dx = [16, 24, 36][j];
    for (let i = -50; i <= 50; i++) {
      const x = i * dx;
      const y = 8 + j * 5 - (13 + wave(i + j * 61) * 24 + wave(i * 7 + j) * 26)
        * (.43 + .92 * sat((Math.abs(x) - 36) / 252));
      ridge.push([x, y]);
    }
    fill(ctx, ['#ac7693', '#664f83', '#333265'][j], [...ridge, [800, 72], [-800, 72]]);
    for (let i = 1; i < ridge.length; i++) {
      if (ridge[i][1] > ridge[i - 1][1]) continue;
      const [x, y] = ridge[i];
      fill(ctx, ['#ffc59b81', '#f8b7b45b', '#9284b75c'][j],
        [ridge[i - 1], [x, y], [x - dx * .35, y + 14], [x - dx * .25, y + 10], [x - dx, y + 38]]);
    }
  }
  return sky;
}

// Rear and front views share a chassis. Body panels use the same world projection as the road.
function vehicle(ctx, project, z, lane, { hero, front = false, braking = 0 }) {
  const w = hero ? 1.15 : .92;
  const body = hero ? '#f1ede1' : front ? '#8ad2e8' : '#ff9154';
  const trim = hero ? '#ed6b33' : '#373868';
  const lamp = front ? '#cafaff' : '#ff653b';
  const point = (x, y, dz = 0) => project(Math.max(.38, z + dz), lane + x * w, y);
  const panel = (col, ...pts) => fill(ctx, col, pts.map(p => point(...p)));
  if (hero) {
    // Brake lights reflect off the asphalt, with a soft falloff behind the tires.
    for (const side of [-1, 1]) {
      const [x, y] = point(side * .68, 0);
      const f = Math.abs(x - point(0, 0)[0]);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(.55, 1.25);
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, f * (1.08 + .5 * braking));
      glow.addColorStop(0, '#ff745c66');
      glow.addColorStop(1, '#ff6a4e00');
      ctx.fillStyle = glow;
      ctx.fillRect(-2 * f, -2 * f, f * 4, f * 4);
      ctx.restore();
    }
  }
  panel('#0b0b23b3', [-1.09, 0, -.28], [1.09, 0, -.28], [1.09, 0, 3], [-1.09, 0, 3]);
  for (const s of [-1, 1]) {
    panel('#465073', [s * 1.04, .68], [s * 1.02, .73, 2.91], [s * .98, .24, 2.8], [s * .98, .25]);
    panel('#0c112c', [s * .98, 0], [s * .98, .5], [s * .63, .5], [s * .63, 0]);
    panel('#242947', [s * .98, .21], [s * .98, .66], [s * 1.05, .5, 2.4], [s * 1.05, .21, 2.4]);
    panel(body, [s * 1.04, .68], [s * 1.02, .73, 2.91], [s * 1.02, .61, 2.91], [s * 1.04, .55]);
    for (const dz of [.43, 2.19]) {
      panel('#10142c', [s, 0, dz - .22], [s, .38, dz - .22], [s, .5, dz],
        [s, .38, dz + .22], [s, 0, dz + .22]);
    }
  }
  panel(body, [-1.05, .68], [1.05, .68], [1.02, .72, 2.9], [-1.02, .72, 2.9]);
  for (const s of [-1, 1]) {
    panel('#1d294d', [s * .79, .7, .4], [s * .5, 1.25, 1.45], [s * .53, 1.2, 1.9], [s * .7, .7, 2.6]);
  }
  panel('#1b2547', [-.8, .7, .4], [-.55, 1.18, 1.23], [-.52, 1.21, 1.94],
    [.52, 1.21, 1.94], [.55, 1.18, 1.23], [.8, .7, .4]);
  panel('#446188', [-.72, .83, .57], [-.54, 1.16, 1.2], [.51, 1.16, 1.2], [.71, .83, .57]);
  panel('#6999b6', [-.69, .87, .6], [-.54, 1.16, 1.2], [-.25, 1.16, 1.2]);
  panel(body, [-.59, 1.15, 1.15], [-.47, 1.26, 1.45], [.47, 1.26, 1.45], [.59, 1.15, 1.15]);
  for (const s of [-1, 1]) {
    panel(body, [s * .62, .7], [s * .5, 1.18, 1.21], [s * .6, 1.13, 1.18], [s * .9, .71]);
    panel(trim, [s * .68, .72], [s * .85, .72], [s * .9, .76, 2.4], [s * .77, .76, 2.4]);
  }
  panel('#929bb5', [-1.05, .72], [1.05, .72], [.94, .27], [.54, .17], [-.54, .17], [-.94, .27]);
  panel('#171d39', [-1.05, .68], [1.05, .68], [.96, .38], [.54, .29], [-.54, .29], [-.96, .38]);
  panel(body, [-1, .74], [1, .74], [.92, .67], [-.92, .67]);
  for (const s of [-1, 1]) {
    panel(trim, [s, .66], [s * .76, .66], [s * .68, .31], [s * .93, .35]);
    panel(lamp, [s * .94, .62], [s * .26, .62], [s * .29, .47], [s * .89, .47]);
    panel('#fff4d6', [s * .9, .59], [s * .33, .59], [s * .35, .54], [s * .88, .54]);
    if (z < 1) continue;
    const [x, y] = point(s * .65, .54);
    const radius = Math.abs(point(.58, 0)[0] - point(0, 0)[0]) * (.84 + .65 * braking);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, lamp + (front ? 'd9' : 'ac'));
    glow.addColorStop(1, lamp + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  panel('#fbf2cf', [-.14, .58], [.14, .58], [.14, .46], [-.14, .46]);
  if (hero) panel('#74f4f9', [-.32, .25], [.32, .25], [.27, .21], [-.27, .21]);
}

function speedLines(ctx, horizon, distance, intensity) {
  for (let i = 0; i < 62; i++) {
    const phase = loop(distance * 6 + i * 31) / lap;
    const angle = i * 2.4;
    const radius = .5 + phase * .64;
    const x = 412 * Math.cos(angle), y = 252 * Math.sin(angle);
    const len = intensity * (.06 + .32 * wave(i));
    ctx.globalAlpha = Math.sin(phase * Math.PI) * .8 * intensity;
    line(ctx, i % 4 ? '#cbeaff' : '#ffce97', 1 + wave(2 * i) * 2.1,
      360 + x * radius, horizon + y * radius, 360 + x * (radius + len), horizon + y * (radius + len));
  }
  ctx.globalAlpha = 1;
}

export function drawRoad(ctx, { time, effects, strength = .82, guides }) {
  const val = id => effects.has(id) ? strength : 0;
  const { distance, speed } = drive(time);
  const low = val('low');
  const focal = 422 - 134 * speed * val('fov');
  const horizon = 182 + low * 32;
  const height = 2.62 - 1.55 * low;
  const lag = val('lag') * drive(Math.max(0, time - .15)).speed * (3.35 - 2.43 * sat((time - 1.35) / 1.45));
  const gap = 7.6 + lag;
  const origin = distance - gap;
  const shake = val('shake') * speed * speed;
  const path = x => 3.5 * Math.sin(k * x + .7);
  const yaw = 3.5 * k * Math.cos(k * distance + .7);
  const roll = .102 * val('bank') * speed * Math.sin(k * distance + .7);
  const anchor = path(distance);
  const squeeze = val('narrow');
  const width = z => 5.86 - squeeze * 2.16 * sat(.9 - .8 * Math.cos(k * (origin + z)));
  const project = (z, x, y = 0) => [
    360 + (path(origin + z) - anchor - yaw * (z - gap) + x) * focal / z,
    horizon + (height - y) * focal / z,
  ];
  ctx.save();
  ctx.translate(360 + shake * (2.8 * Math.sin(106 * time) + 1.7 * Math.sin(55 * time)),
    216 + shake * (3 * Math.cos(93 * time) + 1.5 * Math.sin(72 * time)));
  ctx.rotate(roll);
  ctx.translate(-360, -216);

  const scale = focal / 422;
  ctx.drawImage(panorama(), 360 - 700 * scale - yaw * focal, horizon - 470 * scale, 1400 * scale, 540 * scale);
  ctx.fillStyle = fade(ctx, horizon - 1, horizon + 104, '#524577', '#222647', '#14182f');
  ctx.fillRect(-84, horizon, 888, 350);

  // Sample in view space so the curve stays smooth across the near plane.
  const near = .72;
  const far = 132;
  const depths = [];
  for (let z = near; z < far; z *= 1.12) depths.push(z);
  depths.push(far);
  const band = (color, a, b, y = 0, h = 0) => {
    const left = [], right = [];
    for (const z of depths) {
      const edge = width(z);
      left.push(project(z, edge * a, y));
      right.push(project(z, edge * b, h));
    }
    fill(ctx, color, left.concat(right.reverse()));
  };
  band(fade(ctx, horizon, 420, '#695a8e', '#313660', '#202449'), -1, 1);
  for (const s of [-1, 1]) {
    band('#121d3e', s * .91, s);
    band('#81e4f7', s * .895, s * .916);
    band('#345181', s * .94, s * .95);
    band('#191830', s, s, 0, .53);
    band('#6783aa', s, s, .49, .53);
    band('#ffb379', s, s, .36, .405);
  }

  // Space markings more closely around mid-course, then restore the start interval.
  const spacing = val('spacing');
  for (let i = 0; i < 16; i++) {
    const d = i * lap / 16;
    const start = loop(d + spacing * 11.8 * Math.sin(k * d) - origin + 2) - 2;
    const end = start + 2;
    if (end <= near) continue;
    const z = Math.max(near, start);
    ctx.globalAlpha = sat((lap - z) / 30);
    for (const s of [-1, 1]) {
      const x = s * width(z) * .327;
      const x2 = s * width(end) * .327;
      fill(ctx, '#c8cdf7', [project(z, x - .082), project(z, x + .082),
        project(end, x2 + .082), project(end, x2 - .082)]);
    }
  }
  // Road joints and edge studs give the eye stationary distance references.
  for (let i = 0; i < 20; i++) {
    const z = loop(i * 6 - origin);
    if (z < near || z > 60) continue;
    const extent = width(z);
    ctx.globalAlpha = sat((60 - z) / 20);
    line(ctx, '#17193261', 1, ...project(z, -.895 * extent), ...project(z, .895 * extent));
    for (const s of [-1, 1]) {
      const x = s * extent * .865;
      line(ctx, '#addbffe0', focal * .041 / z, ...project(z, x), ...project(z + .43, x));
    }
  }
  const blur = val('blur') * speed;
  for (let i = 11; i >= 0; i--) {
    const z = loop(4 - origin) % 10 + 10 * i;
    if (z < near) continue;
    const x = width(z) + .22;
    for (const s of [-1, 1]) {
      const [px] = project(z, s * x, 0);
      if (px < -150 || px > 870) continue;
      const spread = blur * sat((Math.abs(px - 360) - 78) / 184);
      const samples = 1 + Math.floor(32 * spread);
      for (let j = 0; j < samples; j++) {
        // Project each sample at its shutter time. Static posts stay fully opaque.
        const zd = z + (j / samples - .5 + .5 / samples) * spread * 2.36;
        const [cx, cy] = project(zd, s * x);
        const scale = focal / zd;
        ctx.globalAlpha = sat((lap - z) / 34) / (samples - j * (1 - spread * .69));
        ctx.fillStyle = '#1a244b';
        ctx.fillRect(cx - .132 * scale, cy - 3.5 * scale, .264 * scale, scale * 3.48);
        ctx.fillStyle = '#45689c';
        ctx.fillRect(cx - .065 * scale, cy - 3.5 * scale, .13 * scale, scale * 3);
        ctx.fillStyle = '#85e6ff';
        ctx.fillRect(cx - .132 * scale, cy - .93 * scale, .264 * scale, scale * .25);
        ctx.fillStyle = '#ffac71';
        ctx.fillRect(cx - .135 * scale, cy - 3.46 * scale, .27 * scale, scale * 1.14);
        ctx.fillStyle = '#fff1ca';
        ctx.fillRect(cx - .065 * scale, cy - 3.46 * scale, .13 * scale, scale * 1.14);
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.globalAlpha = 1;
  if (guides) {
    ctx.setLineDash([5, 5]);
    line(ctx, '#ffffffad', 1.6, -60, horizon, 780, horizon);
    band('#ffe9b7aa', -.009, .009);
    ctx.setLineDash([]);
  }

  // Relative lane speed +15, opposing lane -30 per second. Both tile every four seconds.
  const vehicles = [{ z: gap, lane: 0, hero: true,
    braking: time >= 2.65 && time <= 3.45 ? Math.sin(Math.PI * (time - 2.65) / .8) : 0 }];
  const queue = (factor, start, velocity, interval, front) => {
    if (!factor) return;
    const offset = start + velocity * time - origin;
    for (let z = offset - interval * Math.floor((offset + 3) / interval); z < far; z += interval) {
      vehicles.push({ z, lane: (front ? -1 : 1) * width(z) * (.765 - .112 * factor), front, opacity: sat(factor * 2.5) });
    }
  };
  queue(val('relative'), 25, 15, 60, false);
  queue(val('traffic'), 50, -30, 80, true);
  vehicles.sort((a, b) => b.z - a.z);
  for (const car of vehicles) {
    ctx.globalAlpha = sat((far - car.z) / 56) * (car.opacity ?? 1);
    vehicle(ctx, project, car.z, car.lane, car);
  }
  ctx.globalAlpha = 1;
  if (val('streaks') * speed) speedLines(ctx, horizon, distance, val('streaks') * speed);
  ctx.restore();
}
