import { beat } from './animation-beats.mjs?v=9187338ea2bf';

const ink = '#0d203c';
const pale = ['#e4f1fe','#fffefa','#f7fbff','#cadbec','#92aaca','#bbdcf9'];
const blue = ['#a4d5f2','#d5f7ff','#a2d9f4','#76b7de','#4f86b1','#7ac3e8'];
const slate = ['#6084ad','#91b7d3','#638ab0','#344e74','#597a99'];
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
    c.strokeStyle = '#2343656b';
    c.stroke();
  }
}

function joint(c, x, y, r, color) {
  panel(c, x-r, y-r, r*2, r*2, r, color);
}

// Projected length can pass through zero as a finger wraps around the grip.
// A fixed overhead light avoids a sudden lighting flip at that point.
function shell(c, a, b, r, colors) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  const x = (a[0]+b[0])/2;
  const y = (a[1]+b[1])/2;
  const height = r + Math.abs(a[1]-b[1])/2;
  c.strokeStyle = '#25456899';
  c.lineWidth = 2*r + 2;
  c.stroke();
  c.lineWidth = 2*r;
  c.strokeStyle = ramp(c,x,y-height,x,y+height,colors);
  c.stroke();
  const sheen = c.createRadialGradient(x-.45*r,y-.42*height,1,x,y,r*1.9);
  sheen.addColorStop(0,'#ffffff40');
  sheen.addColorStop(1,'#ffffff00');
  c.strokeStyle = sheen;
  c.stroke();
}

function hinge(c,x,y,r) {
  joint(c,x,y,r,ramp(c,x,y-r,x,y+r,['#43648b','#84a2bd','#ffffff']));
  joint(c,x,y,r*.86,ramp(c,x,y-r,x,y+r,blue));
  joint(c,x,y,r*.56,'#d7faff');
  joint(c,x,y,r*.39,'#80b9d7');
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
  panel(c,-230,-61,278,127,40,ramp(c,0,-61,0,66,pale));
  for (let i=0;i<5;i++) panel(c,-60+i*16,-64,26,129,12,ramp(c,0,-64,0,65,slate),2);
  panel(c,-65,-78,62,158,27,ramp(c,0,-78,0,80,blue),2);
  panel(c,-49,-71,23,145,12,ramp(c,0,-71,0,74,slate));
  panel(c,-44,-57,13,114,7,ramp(c,0,-57,0,57,['#ffffff','#bbfaff','#6cd3ea']));
  c.restore();

  // A flexible glove under the enamel plates.
  c.beginPath();
  c.moveTo(151,220);c.quadraticCurveTo(173,169,231,154);
  c.lineTo(328,119);c.quadraticCurveTo(397,94,411,150);
  c.lineTo(402,288);c.quadraticCurveTo(399,322,351,321);
  c.lineTo(237,330);c.quadraticCurveTo(126,337,151,220);
  c.fillStyle = ramp(c,184,155,289,340,slate);
  c.fill();
  for (let i=0;i<4;i++) {
    const [y,r] = rows[i];
    shell(c, [293, y + (2-i)*10], [392,y-4],r,blue);
  }
  c.save();
  c.translate(151,211);c.rotate(-.22);
  panel(c,-7,-17,164,149,[55,39,58,50],ramp(c,24,-16,80,142,pale),2);
  panel(c,26,80,78,28,14,ramp(c,26,80,26,108,slate));
  for (let i=0;i<3;i++) panel(c,36+i*21,88,16,11,6,'#bffaff');
  c.restore();
}

function lever(c) {
  const shaft = ramp(c,axis-45,0,axis+45,0,['#a84730','#ff954b','#ffcb71','#f79141','#b34f38']);
  const cap = ramp(c,axis-58,0,axis+58,0,['#182f52','#4a6b8c','#7186a2','#344c6e','#142744']);
  panel(c,axis-45,62,90,338,14,shaft,2);
  for(let y=112;y<347;y+=19) {
    panel(c,axis-44,y,88,5,2,'#9d352a8f');
    panel(c,axis-41,y+5,82,2,1,'#fff8c144');
  }
  panel(c,axis-34,73,5,283,3,'#fff7c664');
  panel(c,axis-41,28,82,35,15,ramp(c,0,28,0,58,['#edffff','#72fff6','#2ac4de']),2);
  panel(c,axis-56,49,112,44,14,cap,2);
  panel(c,axis-55,60,110,10,3,'#80fff6');
  panel(c,axis-60,356,120,42,12,cap,2);
  panel(c,axis-58,370,116,8,2,'#80fff6');
  panel(c,axis-35,396,70,60,6,cap,2);
}

function thumb(c) {
  shell(c,[208,216],[266,151],38,pale);
  shell(c,[210,215],[225,198],9,blue);
  shell(c,[266,151],[304,120],28,slate);
  hinge(c,266,151,19);
  shell(c,[300,121],[342,103],27,pale);
  shell(c,[341,103],[373,100],23,slate);
  shell(c,[358,100],[397,100],23,pale);
  panel(c,376,92,25,14,7,ramp(c,376,92,376,106,blue));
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
    hinge(ctx,...a,r*.68);
    shell(ctx,b,d,r-2,pale);
    hinge(ctx,...b,r*.57);
    joint(ctx,...d,r*.51,'#507ba7');
    joint(ctx,...d,r*.42,ramp(ctx,d[0],d[1]-r*.45,d[0],d[1]+r*.45,blue));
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
