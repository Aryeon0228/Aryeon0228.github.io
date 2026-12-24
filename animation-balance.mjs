import { courier, ellipse } from './animation-art.mjs?v=2bbb658cd2c5';
import { beat } from './animation-beats.mjs?v=44e0cd4018c4';

const ink = '#0a1b37';
const deck = 373;
const support = 306;
const free = 414;

function gradient(c, y0, y1, ...stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((color,i) => g.addColorStop(i / (stops.length - 1), color));
  return g;
}

function panel(c, x, y, w, h, r, fill, stroke = 0) {
  c.beginPath();
  c.roundRect(x,y,w,h,r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = ink;
    c.lineWidth = stroke;
    c.stroke();
  }
}

function segment(c, a, b, width, color) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function pad(c, lift) {
  const surface = gradient(c, 329, 432, '#446585','#1b3354','#10213d');
  ellipse(c,360,399,475,72,surface);
  c.beginPath();
  c.ellipse(360,385,358,48,0,0,Math.PI*2);
  c.strokeStyle = '#6990ae';
  c.lineWidth = 2;
  c.stroke();
  for (const s of [-1,1]) {
    segment(c,[360+126*s,350],[360+237*s,432],3,'#122545');
    segment(c,[360+203*s,364],[360+243*s,364],3,'#7de8ef');
    segment(c,[360+268*s,364],[360+280*s,364],3,'#7de8ef');
  }
  for (let i=-7; i<=7; i++) {
    segment(c,[360+i*27,399],[360+i*27,i%2 ? 404 : 410],2,'#7593b4');
  }
  ellipse(c, support, deck, 54, 8, '#081834cc');
  c.save();
  c.globalAlpha = 1-.65*lift;
  ellipse(c,free + 15*lift,deck,54-9*lift,8-2*lift,'#081834cc');
  c.restore();
}

// Bend around the midpoint of equal length links. Most of the bend points
// toward the camera when standing, turning outward as the knee comes up.
function leg(c, side, hip, ankle, lift) {
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1];
  const distance = Math.hypot(dx,dy);
  const bend = side * Math.sqrt(Math.max(0, 59**2 - distance**2/4)) * (.27 + .73*lift);
  const knee = [hip[0]+dx/2 + bend*dy/distance, hip[1]+dy/2 - bend*dx/distance];
  segment(c,hip,knee,34,ink);
  segment(c,hip,knee,24,'#7893b1');
  segment(c,hip,knee,12,'#a3bccf');
  segment(c,knee,ankle,38,ink);
  segment(c,knee,ankle,29,gradient(c,knee[1],ankle[1],'#a8c0d0','#eef2ea'));
  ellipse(c,...knee,20,20,ink);
  ellipse(c,...knee,16,16,'#5f799c');
  ellipse(c,...knee,11,11,'#243957');
  ellipse(c,...knee,6,6,'#ff9845');
  ellipse(c,knee[0]-1,knee[1]-2,3,2,'#ffe9b6');

  c.save();
  c.translate(...ankle);
  c.rotate(.22*lift);
  c.scale(side,1);
  panel(c,-32,-14,73,34,14,gradient(c,-14,19,'#fffbed','#cddae6','#8ea5c2'),4);
  panel(c,-33,10,76,13,6,ink);
  panel(c,-23,13,54,4,2,'#74dbeb');
  panel(c,16,-7,23,15,[5,11,4,4],'#ff8244');
  panel(c,-17,-10,18,6,3,'#6b88ad');
  c.restore();
}

function arm(c, side, reach, correction = 0) {
  c.save();
  c.scale(side,1);
  c.translate(42,-11);
  c.rotate(-.46 - 1.23*reach - correction);
  const elbow = [0,34], wrist = [12 - 15*reach,67];
  segment(c,[0,0],elbow,29,ink);
  segment(c,[0,0],elbow,20,'#6c85a6');
  segment(c,elbow,wrist,32,ink);
  segment(c,elbow,wrist,24,'#c6d6e0');
  ellipse(c,...elbow,12,12,'#294363');
  ellipse(c,...elbow,5,5,'#94ffff');
  panel(c,-16,-7,32,27,12,gradient(c,-7,20,'#ffcd70','#ff782c'),4);
  c.translate(...wrist);
  panel(c,-18,-9,36,32,14,gradient(c,-9,23,'#fffbe5','#c1d1dd'),4);
  ellipse(c,-13,1,8,8,ink);
  ellipse(c,-13,1,5,5,'#ffc068');
  segment(c,[-1,10],[-1,18],2,'#788faa');
  segment(c,[6,10],[6,16],2,'#788faa');
  c.restore();
}

function suit(c, transfer, lift) {
  // The free-side arm also clears the raised knee if the body moves late.
  const reach = transfer + lift*(1-transfer);
  arm(c,1,reach,.25*lift*(1-transfer));
  arm(c,-1,transfer);
  panel(c,-37,22,74,29,14,ink);
  panel(c,-27,27,54,18,8,'#607c9b');
  panel(c,-44,-34,88,74,24,gradient(c,-34,40,'#859bbb','#fffdeb','#cbd7e3'),5);
  panel(c,-26,-9,52,31,11,'#385172',3);
  panel(c,-19,-3,23,8,3,'#85fdfc');
  panel(c,9,-3,9,8,3,'#ff8947');
  panel(c,-18,10,36,4,2,'#152d4f');
  panel(c,-48,-33,96,18,9,gradient(c,-33,-15,'#ffc87f','#ee5a29'),4);
}

function supportGuide(c, x, y, lift) {
  c.save();
  c.fillStyle = '#69f9e924';
  c.fillRect(support-34,deck+2,68,18);
  segment(c,[support-34,deck+13],[support+34,deck+13],5,'#71fbeb');
  c.save();
  c.globalAlpha = Math.max(0,1-10*lift);
  segment(c,[support+34,deck+13],[free+34,deck+13],5,'#71fbeb');
  c.restore();
  segment(c,[x,y],[x,deck+13],5,'#10214296');
  c.setLineDash([7,7]);
  segment(c,[x,y],[x,deck+13],3,'#ffe9a5');
  for(const [cy,r] of [[y,10],[deck+13,7]]) {
    ellipse(c,x,cy,r+3,r+3,ink);
    ellipse(c,x,cy,r,r,'#ffb044');
    ellipse(c,x,cy,r*.48,r*.48,'#fff1be');
  }
  c.restore();
}

export function drawBalance(ctx, {frame,offset,guides}) {
  // A leading transfer on the way up should release after the foot lands.
  const transfer = beat(frame,frame < 120 ? offset : -offset,20);
  const lift = beat(frame,0,20);
  const x = 360 - 48*transfer;
  const y = 212 + 12*transfer;
  ctx.save();
  ctx.lineCap = 'round';
  pad(ctx,lift);
  leg(ctx,-1,[x-25,y+43],[support,deck-23],0);
  leg(ctx,1,[x+25,y+43],[free+15*lift,deck-23-58*lift],lift);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.1*transfer);
  suit(ctx,transfer,lift);
  ctx.translate(0,-91);
  ctx.rotate(.05*transfer);
  ctx.scale(1.66,1.66);
  courier(ctx,{turn:.26});
  ctx.restore();
  // A marker on the trunk projects onto the current contact area.
  if (guides) supportGuide(ctx,x-5*transfer,y+24,lift);
  ctx.restore();
}
