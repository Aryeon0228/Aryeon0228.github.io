import { beat } from './animation-beats.mjs?v=3092428d0f92';

const ink = '#0d203c';
const pale = ['#fffef2', '#fff9e7', '#dce7ec', '#92acc7'];
const brass = ['#fff1bb', '#ffb34f', '#f46f31', '#b73f2f'];
const slate = ['#7796ac', '#476284', '#223859', '#12243f'];
const axis = 386;
const rad = Math.PI / 180;
const rows = [
  // knuckle height, finger radius, spread, joint positions around the grip
  [142, 21, -11, [-102, -29, 33, 84]],
  [194, 22,  -3, [-106, -30, 35, 89]],
  [246, 21,   5, [-104, -31, 31, 82]],
  [294, 18,  12, [ -99, -34, 21, 66]]
];

function ramp(c, x0, y0, x1, y1, colors) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function panel(c, x, y, w, h, r, color, stroke = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.stroke();
  }
}

function joint(c, x, y, r, color) {
  panel(c, x-r, y-r, r*2, r*2, r, color);
}

function shell(c, a, b, r, colors) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  const x = (a[0]+b[0])/2;
  const y = (a[1]+b[1])/2;
  c.strokeStyle = ink;
  c.lineWidth = 2*r + 6;
  c.stroke();
  c.lineWidth = 2*r;
  c.strokeStyle = ramp(c, x, y-r, x, y+r, colors);
  c.stroke();
}

// The fingers flex around the vertical axis in depth. Each closed phalanx
// is a chord tangent to the handle plus the thickness of its padded shell.
// Its length stays fixed as the two joints on either side rotate.
function fingerPose([height, r, spread, angles], curl) {
  const radius = 45 + r;
  const normals = angles.slice(1).map((a,i) => (a+angles[i]) * rad/2);
  const edges = [normals[0] - angles[0]*rad, (normals[1]-normals[0])/2,
    (normals[2]-normals[1])/2, angles[3]*rad - normals[2]];
  const spans = edges.map(delta => radius * Math.tan(delta));
  const baseRadius = radius / Math.cos(edges[0]);
  let x = baseRadius*Math.cos(angles[0]*rad);
  let z = baseRadius*Math.sin(angles[0]*rad);
  let y = height;
  const project = () => [axis + .966*x - .259*z, y + z*.06];
  const points = [project()];
  for (let i = 0; i < 3; i++) {
    const angle = normals[i] + Math.PI/2;
    const pitch = (1-curl) * spread * rad;
    const yaw = (1-curl) * (i*10 - 6)*rad + angle*curl;
    const length = spans[i] + spans[i+1];
    x += length * Math.cos(yaw) * Math.cos(pitch);
    z += length * Math.sin(yaw) * Math.cos(pitch);
    y += length * Math.sin(pitch);
    points.push(project());
  }
  return points;
}

function glove(c) {
  // Sleeve and locking collar.
  c.save();
  c.translate(157, 267);
  c.rotate(-.18);
  panel(c, -230,-61,278,127,40,ramp(c,0,-61,0,66,pale),5);
  panel(c, -240,-40,196,14,7,'#ff8a3f');
  for (let i=0;i<5;i++) panel(c,-60+i*16,-64,26,129,12,ramp(c,0,-64,0,65,slate),4);
  panel(c,-61,-79,55,158,17,ramp(c,0,-79,0,79,brass),5);
  panel(c,-43,-76,17,152,8,'#172c48');
  panel(c,-39,-50,9,45,4,'#83fffb');
  c.restore();

  // A dark flexible palm under the individual plates.
  c.beginPath();
  c.moveTo(151,220);c.quadraticCurveTo(173,169,231,154);
  c.lineTo(328,119);c.quadraticCurveTo(397,94,411,150);
  c.lineTo(402,288);c.quadraticCurveTo(399,322,351,321);
  c.lineTo(237,330);c.quadraticCurveTo(126,337,151,220);
  c.fillStyle = ramp(c,184,155,289,340,slate);
  c.fill();
  c.lineWidth=5;c.strokeStyle=ink;c.stroke();
  for (let i=0;i<4;i++) {
    const [y,r] = rows[i];
    shell(c, [293, y + (2-i)*10], [392,y-4],r,slate);
  }
  c.save();
  c.translate(151,211);c.rotate(-.22);
  panel(c,-6,-15,145,146,[38,27,52,44],ramp(c,24,-16,80,142,pale),5);
  panel(c,26,81,72,26,13,ramp(c,26,81,26,107,slate),4);
  for (let i=0;i<3;i++) panel(c,37+i*18,89,13,9,3,'#76fff7');
  c.restore();
}

function lever(c) {
  const shaft = ramp(c,axis-45,0,axis+45,0,['#7f322b','#f67936','#ffb856','#f9893a','#bf462d']);
  const cap = ramp(c,axis-58,0,axis+58,0,['#182f52','#4a6b8c','#7186a2','#344c6e','#142744']);
  panel(c,axis-45,62,90,338,14,shaft,5);
  for(let y=112;y<347;y+=19) {
    panel(c,axis-44,y,88,5,2,'#9d352a8f');
    panel(c,axis-41,y+5,82,2,1,'#fff8c144');
  }
  panel(c,axis-34,73,5,283,3,'#fff7c664');
  panel(c,axis-41,28,82,35,15,ramp(c,0,28,0,58,['#edffff','#72fff6','#2ac4de']),5);
  panel(c,axis-56,49,112,44,12,cap,5);
  panel(c,axis-55,60,110,10,3,'#80fff6');
  panel(c,axis-60,356,120,42,10,cap,5);
  panel(c,axis-58,370,116,8,2,'#80fff6');
  panel(c,axis-35,396,70,60,6,cap,5);
}

function thumb(c) {
  shell(c,[208,216],[266,151],38,pale);
  shell(c,[210,215],[225,198],9,brass);
  shell(c,[266,151],[304,120],28,slate);
  joint(c,266,151,20,ink);
  joint(c,266,151,15,'#ff9349');
  joint(c,266,151,7,'#ffe3ac');
  shell(c,[300,121],[342,103],27,pale);
  shell(c,[341,103],[373,100],23,slate);
  shell(c,[358,100],[397,100],23,pale);
  panel(c,376,92,25,14,7,'#7691ac');
}

export function drawGrip(ctx, {frame, offset, guides}) {
  const poses = rows.map((row,i) => fingerPose(row,beat(frame,Math.round(i*offset/3),14)));
  ctx.save();
  ctx.lineCap = 'round';
  glove(ctx);
  poses.forEach(([a,b],i) => shell(ctx,a,b,rows[i][1],pale));
  lever(ctx);
  // Contact shadows stay on the cylinder as the nearer fingertips close.
  ctx.save();
  ctx.beginPath();
  ctx.rect(axis-45, 80, 90, 268);
  ctx.clip();
  ctx.strokeStyle = '#65182c5c';
  poses.forEach(([, , b, d], i) => {
    ctx.lineWidth = 2 * rows[i][1];
    ctx.beginPath();
    ctx.moveTo(b[0]+4, b[1]+7);
    ctx.lineTo(d[0]+4, d[1]+7);
    ctx.stroke();
  });
  ctx.restore();
  thumb(ctx);
  poses.forEach(([,a,b,d],i) => {
    const r = rows[i][1];
    shell(ctx,a,b,r-1,pale);
    joint(ctx,...a,r*.7,ink);
    joint(ctx,...a,r*.5,'#ff9f4e');
    joint(ctx,...a,r*.2,'#ffdfad');
    shell(ctx,b,d,r-2,pale);
    joint(ctx,...b,r*.62,ink);
    joint(ctx,...b,r*.42,'#ff9846');
    joint(ctx,...d,r*.45,'#708eac');
  });
  if (guides) {
    for (const points of poses) {
      const [x,y] = points[3];
      joint(ctx,x,y,14,ink);
      joint(ctx,x,y,10,'#86fff8');
      joint(ctx,x,y,5,ink);
    }
  }
  ctx.restore();
}
