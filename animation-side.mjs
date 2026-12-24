// Side view. Everything, including the particles, is sampled from the playhead.
import { drive, trackLength, brakeStart, extraDistance, withSkid } from './animation-drive.mjs?v=3f08ff2f065d';
import { courier } from './animation-art.mjs?v=2bbb658cd2c5';

const turn = Math.PI * 2;
const radius = 40;
const pixels = turn * radius * 10 / trackLength;
const ground = 324;
const center = 340;
const unit = n => Math.max(0, Math.min(1, n));
const smooth = t => unit(t) ** 2 * (3 - 2 * unit(t));
const noise = n => (Math.sin(39.72 * n + 1.317) * 43487.39 % 1 + 1) % 1;

function disc(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, turn);
  c.fill();
}

function line(c, color, width, ...points) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function gradient(c, y, end, ...colors) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function sky(c) {
  c.fillStyle = gradient(c, 0, 277, '#0a1230', '#223970', '#7562a4', '#ffac86');
  c.fillRect(0, 0, 720, 320);
  for (let i = 0; i < 97; i++) {
    const x = noise(i) * 720, y = noise(i + 107) * 185;
    disc(c, x, y, .45 + noise(i + 203) * 1.05, i % 4 ? '#ccedffaa' : '#fff8dd');
    if (i % 19 === 0) {
      line(c, '#e7f8ffb0', 1, x - 4, y, x + 4, y);
      line(c, '#e7f8ffb0', 1, x, y - 5, x, y + 5);
    }
  }
  c.save();
  c.translate(534, 109);
  c.rotate(-.32);
  const halo = c.createRadialGradient(0, 0, 34, 0, 0, 98);
  halo.addColorStop(0, '#ffcc9570');
  halo.addColorStop(1, '#ffa87400');
  disc(c, 0, 0, 98, halo);
  for (const side of [0, 1]) {
    if (side) {
      disc(c, 0, 0, 43, gradient(c, -44, 44, '#fff8ca', '#ffd69b', '#eb836e'));
      c.save();
      c.clip();
      line(c, '#fffcdd45', 7, -45, -18, 45, -18);
      line(c, '#fff3b855', 3, -45, -10, 45, -10);
      line(c, '#e5867388', 6, -45, 20, 45, 20);
      c.restore();
    }
    for (const r of [75, 86]) {
      c.beginPath();
      c.ellipse(0, 0, r, r * .18, 0, side ? 0 : Math.PI, side ? Math.PI : turn);
      c.strokeStyle = r === 75 ? '#fff2becc' : '#ffdfacbc';
      c.lineWidth = r === 75 ? 6 : 1.5;
      c.stroke();
    }
  }
  disc(c, -82, -37, 5, '#ffe1ac');
  c.restore();
}

function mountains(c, progress, width, y, height, seed, color) {
  const count = 23;
  const point = i => y - height * noise((i + count) % count + seed);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-1, 310);
  for (let i = 0; i <= count * 2; i++) {
    const x = width * (i / count - progress);
    c.lineTo(x, point(i));
    c.lineTo(x + width / count * .38, point(i) * .7 + point(i + 1) * .3 - 9 * noise(i % count));
  }
  c.lineTo(width, 310);
  c.fill();
}

function landscape(c, camera, length) {
  sky(c);
  mountains(c, camera / length, 760, 244, 73, 13, '#67568a');
  mountains(c, camera / length, 1030, 269, 66, 47, '#413f70');
  mountains(c, camera / length, 1420, 292, 54, 82, '#252f58');
  // A few towers on a separate, nearer plane.
  const gap = length * .75 / 8;
  for (let i = 0; i < 8; i++) {
    const x = (i * gap + gap * 8 + 66 - camera * .75) % (gap * 8) - 32;
    const y = 252 - 48 * noise(i);
    line(c, '#22294e', 6, x, 294, x, y);
    line(c, '#93edff', 2, x + 2, y + 14, x + 2, y + 24);
    line(c, '#22294e', 2, x, y, x, y - 18);
    disc(c, x, y - 18, 5, '#ff996638');
    disc(c, x, y - 18, 2, '#ffd4a2');
  }
  c.fillStyle = '#101e37';
  c.fillRect(0, 288, 720, 144);
  c.fillStyle = gradient(c, 300, 363, '#41567a', '#2b4165', '#1d2949');
  c.fillRect(0, 300, 720, 63);
  line(c, '#68ccdd', 2, 0, 288, 720, 288);
  line(c, '#1a2840', 3, 0, 345, 720, 345);
  line(c, '#485c79', 1, 0, 365, 720, 365);
  const step = length / 16;
  for (let x = -camera % step - step; x < 780; x += step) {
    c.fillStyle = '#86edfb';
    c.fillRect(x, 292, 47, 3);
    line(c, '#63768a', 2, x + 41, 309, x + 67, 309);
    line(c, '#fff6e0', 4, x + 23, 346, x + 103, 346);
    line(c, '#34435f', 2, x, 366, x - 52, 415, x + 67, 415);
    line(c, '#436481', 2, x - 46, 380, x + 12, 380);
  }
}

function foreground(c, camera, length, strength) {
  const gap = 1.9 * length / 12;
  c.save();
  c.globalAlpha = strength;
  for (let x = -(camera * 1.9 + 102) % gap; x < 740; x += gap) {
    line(c, '#080e23', 35, x + 48, 356, x + 4, 460);
    line(c, '#51566d', 6, x + 29, 360, x - 3, 432);
    line(c, '#ff9569', 12, x + 28, 359, x + 67, 359);
    line(c, '#ffe1a2', 3, x + 29, 355, x + 67, 355);
  }
  c.fillStyle = '#090e23';
  c.fillRect(0, 389, 720, 43);
  line(c, '#344c69', 6, 0, 389, 720, 389);
  for (let x = -(camera * 1.9) % gap; x < 720; x += gap) {
    line(c, '#144462', 8, x, 409, x + 69, 409);
    line(c, '#5dd3df', 4, x, 409, x + 69, 409);
  }
  c.restore();
}

// The wheel follows the ordinary clock, even when the tyre skids.
// Extending the braking ramp adds v_max * extraTime / 2 to the run.
function motion(time, skid) {
  const base = drive(time);
  const brake = drive(brakeStart);
  const {distance, speed} = withSkid(time, skid);
  // Rephase the repeating scenery only during braking. The wheel and the
  // relative displacement use true distances. The camera still moves forward
  // throughout, since the correction rate is at most 37.5% of base speed.
  const braking = (base.distance - brake.distance) / (trackLength - brake.distance);
  const projected = distance - extraDistance(skid) * smooth(braking);
  const lead = (distance - base.distance) * (1 - smooth((time - 3.34) / .66));
  return {
    wheel: base.distance * pixels / radius, speed,
    slip: speed - base.speed, distance: projected * pixels,
    length: trackLength * pixels, x: center + lead * pixels,
    camera: (projected - lead) * pixels
  };
}

function wheel(c, angle, smear) {
  c.save();
  c.translate(0, ground - radius);
  disc(c, 0, 0, radius, '#080f22');
  disc(c, 0, 0, 34, '#586782');
  disc(c, 0, 0, 30, '#111d35');
  c.rotate(angle);
  // Overlap successive exposures only inside the tyre.
  const count = smear > 0 ? Math.ceil(20 * smear) : 0;
  for (let j = count; j >= 0; j--) {
    c.globalAlpha = j === 0 ? 1 - .83 * smear : (1.35 - j / count) * .1;
    c.save();
    if (j) c.rotate(-smear * 1.48 * j / count);
    for (let i = 0; i < 4; i++) {
      line(c, '#dbfaff', 7, 0, 0, 30, 0);
      line(c, '#5fdbe5', 3, 21, 0, 30, 0);
      c.rotate(turn / 4);
    }
    c.restore();
  }
  c.globalAlpha = 1;
  disc(c, 0, 0, 13, '#202a43');
  disc(c, 0, 0, 9, '#ffa05a');
  disc(c, 0, 0, 4.5, '#ffedbe');
  c.restore();
}

function scarf(c, time, speed, strength) {
  const drag = drive(time - .15).speed;
  const recoil = smooth((time - 3.17) / .21) * smooth((3.96 - time) / .47) *
    Math.sin((time - 3.2) * 15) * strength;
  c.save();
  c.translate(-26, 23);
  for (const tail of [1, 0]) {
    const stretch = 1 - tail * .21;
    const path = (t, edge) => {
      const wind = (speed * (1 - t) + drag * t) * strength;
      const wave = Math.sin(time * 21 - t * 8 + tail * .86) * 9 +
        Math.sin(time * 13 - t * 5) * 6;
      const x = -t * (79 + wind * 100 + recoil * 20) * stretch;
      const y = t * (41 + tail * 12 - wind * 78 - recoil * 25 +
        wave * wind + 10 * Math.sin(t * 6 + tail));
      return [x, y + edge * (13 - 5 * t)];
    };
    const band = (a, b, color) => {
      c.beginPath();
      for (let i = 0; i <= 24; i++) c.lineTo(...path(i / 24, a));
      c.lineTo(...path(.92, (a + b) / 2));
      for (let i = 24; i >= 0; i--) c.lineTo(...path(i / 24, b));
      c.fillStyle = color;
      c.fill();
    };
    band(-1, 1, tail ? '#b84331' : '#ff7838');
    if (!tail) band(-1, -.66, '#ffc369');
  }
  c.restore();
}

function dust(c, time, m, skid, strength) {
  c.save();
  for (let i = 0; i < 73; i++) {
    const start = i * .01 + time - time % .01 - .72;
    if (start < .25 || start >= 3.46) continue;
    const age = time - start;
    const seed = Math.round(start * 100);
    const heavy = seed % 3 === 0;
    const lifetime = heavy ? .22 + .14 * noise(seed) : .55 + .17 * noise(seed);
    if (age > lifetime || age < 0) continue;
    const source = motion(start, skid);
    const t = age / lifetime;
    const x = center + source.distance - m.camera - 16 - age * 65 * noise(seed + 56);
    if (x < -55) continue;
    const y = ground - (heavy ? 4 * t * (1 - t) * (17 + 47 * noise(seed + 3)) :
      (11 + 66 * noise(seed + 89)) * Math.sqrt(t));
    c.globalAlpha = strength * source.speed * smooth((4 - time) / .28) *
      smooth(t * 8) * (1 - t) * (heavy ? 1 : .48);
    const r = heavy ? 2 + noise(seed + 7) * 4 : (14 + 23 * noise(seed + 7)) * (.6 + t);
    if (heavy) disc(c, x, y - r, r, '#f1be95');
    else {
      const cloud = c.createRadialGradient(x, y, 0, x, y, r);
      cloud.addColorStop(0, '#ffe1cd');
      cloud.addColorStop(.55, '#ecc6b8af');
      cloud.addColorStop(1, '#ecc6b800');
      disc(c, x, y, r, cloud);
    }
  }
  c.restore();
}

function wake(c, time, m, skid, strength) {
  // Solve the passing time of each scrap independently of playback direction.
  for (let i = 0; i < 14; i++) {
    const position = m.length * ((i + .4 + noise(i) * .25) / 14);
    const x = (center + position - m.camera + 32 + m.length) % m.length - 32;
    if (x < -22 || x > 750) continue;
    let a = .25, b = 3.65;
    for (let j = 0; strength && j < 12; j++) {
      const mid = (a + b) / 2;
      if (motion(mid, skid).distance < position) a = mid;
      else b = mid;
    }
    const t = strength ? unit((time - b) / .61) : 0;
    const lift = 4 * t * (1 - t) * strength * motion(b, skid).speed;
    c.save();
    c.translate(x + lift * 34, ground - 3 - lift * (88 + 59 * noise(i + 42)));
    c.rotate(2.6 * strength * Math.sin(turn * 1.5 * t));
    c.scale(1, .25 + lift * .75);
    c.fillStyle = i % 2 ? '#ffb967' : '#78e5df';
    c.fillRect(-9, -7, 18, 14);
    c.fillStyle = '#ffeed5';
    c.fillRect(-9, 0, 18, 5);
    c.restore();
  }
}

function sparks(c, time, m, skid) {
  const amount = smooth((time - 2.68) / .48) * smooth((4 - time) / .43) * skid;
  c.save();
  c.globalAlpha = amount;
  const start = center + motion(2.9, skid).distance - m.camera;
  if (m.x > start) {
    line(c, '#11172d', 6, start, ground, m.x, ground);
    line(c, '#db8858', 2, start, ground + 3, m.x, ground + 3);
  }
  c.globalAlpha = unit(m.slip * 6);
  for (let i = 0; i < 15; i++) {
    const t = (time * 3.5 + noise(i)) % 1;
    const x = m.x - t * (68 + noise(i + 27) * 102);
    const y = ground - t * (1 - t) * 200 * noise(i + 87);
    line(c, i % 2 ? '#ff9a45' : '#ffec9b', 3 * (1 - t), x, y, x + 16, y + 4 * (1 - 2 * t));
  }
  c.restore();
}

// Integrate the courier's silhouette along the direction of travel once,
// then vary the exposure distance and opacity with the instantaneous speed.
let exposure;
function motionBlur(c, trail, stretch) {
  if (!exposure) {
    exposure = document.createElement('canvas');
    exposure.width = 480;
    exposure.height = 180;
    const image = exposure.getContext('2d', { willReadFrequently: true });
    const sample = document.createElement('canvas');
    sample.width = 200;
    sample.height = 180;
    const stamp = sample.getContext('2d', { willReadFrequently: true });
    stamp.setTransform(2, 0, 0, 2, 100, 90);
    courier(stamp);
    for (let i = 190; i > 0; i--) {
      image.globalAlpha = .036 * (1 - i / 190);
      image.drawImage(sample, 380 - 2 * i, 0);
    }
  }
  const reach = 190 * trail / stretch + 30;
  c.globalAlpha = trail;
  c.drawImage(exposure, -reach - 30, -45, reach, 90);
}

export function drawSide(c, { time, effects, strength = .82, guides }) {
  const effect = id => effects.has(id) ? strength : 0;
  const skid = effect('skid');
  const m = motion(time, skid);
  c.save();
  landscape(c, m.camera, m.length);
  wake(c, time, m, skid, effect('wake'));
  if (effect('dust')) dust(c, time, m, skid, effect('dust'));
  if (skid) sparks(c, time, m, skid);
  c.save();
  c.translate(m.x, 0);
  c.fillStyle = '#0610229a';
  c.beginPath();
  c.ellipse(0, ground + 2, 70, 7, 0, 0, turn);
  c.fill();
  wheel(c, m.wheel, effect('smear') * drive(time).speed);
  line(c, '#142139', 20, 0, 260, 0, 222);
  line(c, '#8caabe', 10, 0, 259, 0, 220);
  const stretch = 1 + effect('stretch') * m.speed * .62;
  c.translate(0, 249);
  c.rotate(-m.slip * 1.16);
  c.translate(0, -43 / stretch);
  c.save();
  c.scale(stretch, 1 / stretch);
  const trail = effect('motion-blur') * m.speed;
  if (trail > 0) motionBlur(c, trail, stretch);
  c.restore();
  scarf(c, time, m.speed, effect('secondary'));
  c.scale(stretch, 1 / stretch);
  courier(c, { blink: 0 });
  c.restore();
  if (effect('foreground')) foreground(c, m.camera, m.length, effect('foreground'));
  if (guides) {
    c.setLineDash([6, 8]);
    line(c, '#fff4c0bf', 2, center, 86, center, ground + 29);
    line(c, '#fff4c0bf', 2, 45, ground, 675, ground);
    c.setLineDash([]);
    disc(c, m.x, ground, 5, '#ffbc72');
  }
  c.restore();
}
