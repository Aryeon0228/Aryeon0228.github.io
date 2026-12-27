import { courier, courierSupport, ellipse } from './animation-art.mjs?v=e7e90fe6f670';
import { duration } from './animation-drive.mjs?v=3f08ff2f065d';

const PI = Math.PI;
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
const pulse = (t, a, b, c) => smooth((t - a) / (b - a)) * (1 - smooth((t - b) / (c - b)));
const floor = 344;
const start = 142;
const travel = 436;

// Half a cycle is one jump. Mirroring the travel, with a turn between jumps,
// keeps the comparison continuous even when the two jumps have different lengths.
export function pose(time, id, amount) {
  const t = time % (duration / 2);
  const dir = time % duration < 2 ? 1 : -1;
  const effect = key => id === key ? amount : 0;
  const length = 1 - .5 * effect('timing');
  const u = clamp((t - .4) / length);
  const v = u + effect('ease') * (smooth(u) - u);
  const peak = 154 + effect('exaggerate') * 74;
  const parabola = 4 * u * (1 - u);
  const triangle = 1 - Math.abs(2 * u - 1);
  let height = peak * (id === 'arc' ? triangle + amount * (parabola - triangle) : parabola);
  if (id === 'ease' || id === 'solid') height = 0;
  const windup = pulse(t, .025, .305, .4) * effect('anticipation');
  const squeeze = effect('squash') * (
    .32 * pulse(t, .335, .45, .72) + .23 * pulse(t, 1.1, 1.33, 1.4)
    - .39 * pulse(t, 1.37, 1.46, 1.61) + .08 * pulse(t, 1.53, 1.62, 1.75)
  );
  const sy = 1 + squeeze - .35 * windup;
  const nod = effect('appeal') * pulse(t, 1.39, 1.55, 1.7);
  const tilt = dir * (.22 * windup - .52 * effect('exaggerate') * Math.sin(u * 2 * PI) - .24 * nod);
  // Support of the rounded silhouette along the floor normal after scale/tilt.
  const dx = Math.abs(Math.sin(tilt)) / sy;
  const dy = Math.abs(Math.cos(tilt)) * sy;
  const foot = courierSupport(dx,dy,id === 'appeal' ? 1-amount : 0);
  const x = 360 + dir * (travel * (v - .5) - windup * 36);
  const turn = id === 'solid' ? .94 * Math.sin(PI * time) : dir * .62 * (1 - 2 * smooth((t - 1.7) / .3));
  const age = Math.max(0, t - 1.4);
  const spring = effect('follow') * dir * (
    -.88 * pulse(t, .40, .62, 1.45) + 1.28 * Math.sin(18 * age) * Math.exp(-5.9 * age) * (1 - smooth((age - .43) / .17))
  );
  return {x, y: floor - height - foot, height, turn, sy, tilt, spring, nod, dir, u, t};
}

function path(ctx, points, color, stroke = 0) {
  ctx.beginPath();
  for (const [x,y] of points) ctx.lineTo(x,y);
  if (stroke) {
    ctx.lineWidth = stroke;
    ctx.strokeStyle = color;
    ctx.stroke();
  } else {
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function backdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 350);
  ['#09132e', '#172c58', '#355881', '#70acb4', '#ffc592'].forEach((c,i)=>sky.addColorStop(i/4,c));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 720, 432);
  for (let i = 0; i < 155; i++) {
    const x = (i * 125.19 + 84 * Math.sin(i * 36) + 720) % 720;
    const y = (i * 119.72 + 27) % 248;
    const radius = i % 17 === 0 ? 1.65 : .48 + (i % 5) / 7;
    ellipse(ctx,x,y,radius,radius, i % 4 ? '#caedff97' : '#ffedc8');
    if (i % 17 === 0) {
      ellipse(ctx,x,y,.55,5,'#fffcdfb0');
      ellipse(ctx,x,y,4,.55,'#fffcdfb0');
    }
  }
  const glow = ctx.createRadialGradient(567, 106, 20, 567, 106, 116);
  glow.addColorStop(0, '#ffc29651');
  glow.addColorStop(1, '#ffd89000');
  ellipse(ctx,567,106,116,116,glow);
  ctx.save();
  ctx.translate(567,106);
  ctx.rotate(-.34);
  const disk = ctx.createLinearGradient(0,-37,0,37);
  disk.addColorStop(0,'#fff5cb');
  disk.addColorStop(.46,'#ffca8a');
  disk.addColorStop(1,'#c97575');
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-100, i ? 0 : -25, 200, 25);
    ctx.clip();
    for (const [r,w,color] of [[72,6,'#ffdfbabf'],[81,1,'#ffcd99'],[64,1.3,'#ffeecf']]) {
      ctx.beginPath();
      ctx.ellipse(0,0,r,r*.152,0,0,PI*2);
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    ctx.restore();
    if (!i) {
      ellipse(ctx,0,0,37,37,disk);
      ctx.save();
      ctx.clip();
      ellipse(ctx,0,-11,47,3,'#ffffcf67');
      ellipse(ctx,5,19,42,4,'#e1877b7a');
      ellipse(ctx,26,7,33,48,'#85527d41');
      ctx.restore();
    }
  }
  ctx.restore();
  // Long thin clouds and overlapping ridges frame the motion without crossing it.
  for (let i = 0; i < 13; i++) {
    const x = (i * 427) % 720, y = 198 + i * 6;
    path(ctx, [[x-70,y],[x+12,y-2],[x+25,y-6],[x+35,y-2],[x+76,y]], '#ffdfc025');
  }
  for (const [layer,color,light] of [[0,'#577291','#8299a9'],[1,'#304d73','#426286'],[2,'#1c3457','#284569']]) {
    const base = 288 + layer * 28;
    for (let i = -2; i <= 10; i++) {
      const x = 86 * i + 36 * layer;
      const high = base - 15 - 52 * Math.abs(Math.cos(i*1.43 + layer*13));
      path(ctx, [[x-122,base+32],[x-42,high+21],[x-21,high+18],[x,high],[x+12,high+4],[x+22,high+17],[x+112,base+32]],color);
      path(ctx, [[x-95,high+53],[x-42,high+21],[x-21,high+18],[x,high],[x-19,high+25],[x-40,high+27]],light);
    }
    ctx.fillStyle = color;
    ctx.fillRect(0,base+31,720,90);
  }
  ctx.fillStyle = '#112745';
  ctx.fillRect(0, floor, 720, 90);
  path(ctx, [[0, floor],[720,floor]], '#a6e9ed', 3);
  path(ctx, [[0, 361],[720,361]], '#345974', 2);
  for (let i = 0; i <= 36; i++) {
    ctx.fillStyle = i % 5 ? '#668ca6' : '#aacce0';
    ctx.fillRect(i * 20,350,2,i % 5 ? 3 : 7);
    if (i % 3) continue;
    path(ctx, [[i*20,361],[(i*20-360)*1.43+360,432]], '#254561',1.5);
  }
  path(ctx, [[0,396],[720,396]], '#254561',1.5);
  for (const x of [start,start+travel]) {
    ellipse(ctx,x,378,55,4,'#08162d');
    ellipse(ctx,x,377,50,2.3,'#65d9e9');
    ellipse(ctx,x,377,43,1.5,'#133055');
    for (const k of [-1,1]) {
      ctx.fillStyle='#ffb875';
      ctx.fillRect(x+52*k-10,342,20,4);
    }
  }
}

let background;
function stage(ctx) {
  if (!background) {
    background = document.createElement('canvas');
    background.width = 1440;
    background.height = 864;
    const art = background.getContext('2d');
    art.scale(2,2);
    backdrop(art);
  }
  ctx.drawImage(background,0,0,720,432);
}

function antenna(ctx, angle) {
  ctx.save();
  ctx.translate(0,-24);
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.quadraticCurveTo(0,-29, Math.sin(angle)*62,-Math.cos(angle)*62);
  ctx.lineWidth = 6;
  ctx.strokeStyle='#eef6ff';
  ctx.stroke();
  ellipse(ctx,Math.sin(angle)*62,-Math.cos(angle)*62,12,12,'#ff8741');
  ellipse(ctx,Math.sin(angle)*62-3,-Math.cos(angle)*62-4,4,4,'#fff1bc');
  ctx.restore();
}

// Compare the order in which drawings appear, not two arbitrary finished runs.
function construction(ctx, time, keysFirst) {
  const order = keysFirst ? [0,10,5,2,8,1,3,4,6,7,9] : Array.from({length:11},(_,i)=>i);
  const count = Math.min(11, 1 + Math.floor(time / .28));
  ctx.save();
  const fade = smooth((time - 3.55) / .4);
  for (let i=0; i<count; i++) {
    const n = order[i];
    const p = pose(.4 + n/10, 'workflow', 0);
    ctx.save();
    ctx.translate(p.x, p.y);
    const key = keysFirst && n % 5 === 0;
    ctx.scale(.72,.72);
    if (key) {
      ctx.globalAlpha = i === 0 ? 1 : 1 - fade;
      ctx.strokeStyle = '#ffbd78';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-54,-47,108,94,37);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Keep the initial pose as the remaining sketches fade at the loop boundary.
    const alpha = i < count - 1 ? (key ? .84 : .48) : 1;
    ctx.globalAlpha *= alpha * (1 - fade) + (i === 0 ? fade : 0);
    courier(ctx);
    ctx.restore();
  }
  ctx.restore();
}

function beacons(ctx, t, amount) {
  for(let i=0; i<6; i++) {
    const x = 89 + 109 * i + (i<3 ? -1 : 1) * amount * 268;
    const y = 215 + 68 * Math.cos(i*5.12+t*PI);
    ctx.save();
    ctx.globalAlpha *= .95 - amount * .74;
    ellipse(ctx,x,y,43,43,'#ffb85842');
    ellipse(ctx,x,y,24,24,'#ff9653');
    ellipse(ctx,x,y,16,16,'#ffe191');
    ellipse(ctx,x,y,9,9,'#fffcef');
    ctx.restore();
  }
}

export function drawPrinciple(ctx, {time, id, strength, guides, applied}) {
  stage(ctx);
  const a = applied ? strength : 0;
  if (id === 'staging') beacons(ctx, time, a);
  if (guides || id === 'arc' || id === 'ease') {
    for(let i=0; i<=20; i++) {
      const p = pose(.4 + i * (1 - (id === 'timing' ? a * .5 : 0))/20, id, a);
      ellipse(ctx,p.x,p.y,3.2,3.2,'#ffedb6');
    }
  }
  if (id === 'workflow') return construction(ctx, time, applied);
  const p = pose(time,id,a);
  const {x,y,height,turn,sy,tilt,t,dir,u} = p;
  const shadow = 1 - height / 360;
  ellipse(ctx,x,349,62*shadow/sy,6*shadow,'#0511288a');
  const expressive = id === 'appeal' ? a : 0;
  const wave = id === 'action' ? a * pulse(t,.43,.7,1.38) : 0;
  const nod = p.nod;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(1/sy,sy);
  if (id === 'follow') antenna(ctx, p.spring);
  if (id === 'appeal' && a > 0) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(0,16);
    ctx.scale(turn/.62,1);
    path(ctx, [[-10,-36],[-27,-62],[-9,-58],[0,-43],[19,-55],[12,-37]],'#ff8b3f');
    ctx.restore();
  }
  courier(ctx,{
    turn, antennae: id !== 'follow' && id !== 'appeal', volume: id === 'solid' ? a : 1,
    plain: id === 'appeal' ? 1-a : 0,
    smile: nod, gaze: wave*dir, blink: id === 'action' ? wave*pulse(u,.51,.57,.66) : 0
  });
  if (id === 'action') {
    ctx.save();
    ctx.translate(46 * turn/.62, 1);
    ctx.scale(dir,1);
    ctx.rotate(-wave * (2.65 + Math.sin(u * 6 * PI) * .3));
    path(ctx, [[0,0],[0,24]],'#9db4c8',10);
    ellipse(ctx,0,24,13,16,'#ff9248');
    ellipse(ctx,-5 * turn/(dir*.62),15,6,8,'#ffb860');
    ctx.restore();
  }
  ctx.restore();
}
