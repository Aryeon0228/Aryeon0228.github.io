import { badge, courier, ellipse, pearl, shell, sky } from './animation-art.mjs?v=e7e90fe6f670';
import { beat } from './animation-beats.mjs?v=9187338ea2bf';

const ink = '#0a1b37';
const deck = 373;
const support = 306;
const free = 414;

function gradient(c, y0, y1, ...stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((color,i) => g.addColorStop(i / (stops.length - 1), color));
  return g;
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
  // Keep the falloff along the thigh, even as it passes through horizontal.
  const thigh = c.createLinearGradient(...hip,...knee);
  thigh.addColorStop(0,'#577496');
  thigh.addColorStop(.62,'#cfdfec');
  thigh.addColorStop(1,'#86a5c6');
  segment(c,hip,knee,42,thigh);
  const normal = Math.atan2(ankle[0]-knee[0],ankle[1]-knee[1]);
  c.save();
  c.translate(...knee);
  c.rotate(-normal);
  const length = Math.hypot(ankle[0]-knee[0],ankle[1]-knee[1]);
  shell(c,0,length/2,26,length/2+18,pearl);
  c.restore();
  shell(c,...knee,20,19,sky);
  ellipse(c,...knee,13,12,'#5685ac');
  ellipse(c,...knee,12,11,'#cbfaff');
  shell(c,...knee,9,8,sky);

  c.save();
  c.translate(...ankle);
  c.rotate(.22*lift);
  c.scale(side,1);
  // Keep the flat of the sole on the deck until the free foot lifts.
  c.beginPath();
  c.roundRect(-34,2,74,21,10);
  c.fillStyle = gradient(c,2,23,'#4974a6','#5088b9','#8cdce9');
  c.fill();
  c.beginPath();
  c.moveTo(-35,3);
  c.bezierCurveTo(-35,-34,9,-34,32,-14);
  c.bezierCurveTo(50,3,44,17,25,17);
  c.lineTo(-19,17);
  c.quadraticCurveTo(-35,17,-35,3);
  c.fillStyle = gradient(c,-25,17,'#fafdff','#bde4f8','#8ac3e8','#689ec8');
  c.fill();
  ellipse(c,20,-8,10,3,'#fffefa75',.25);
  c.restore();
}

function arm(c, side, reach, lift = 0) {
  c.save();
  c.scale(side,1);
  c.translate(55,-1-7*lift);
  c.rotate(-.46 - 1.23*reach - .22*lift);
  shell(c,0,9,22,26,sky,-side);
  c.save();
  c.translate(0,18);
  c.rotate(-.32 + .41*reach);
  shell(c,0,49,18,20,sky,-side);
  shell(c,-13,47,8,12,sky,-side);
  shell(c,0,19,21,30,pearl,-side);
  c.restore();
  shell(c,0,1,21,21,sky,-side);
  ellipse(c,8,1,10,14,'#def9ff');
  ellipse(c,9,1,7,11,'#8dbde2');
  c.restore();
}

function suit(c, transfer, lift) {
  // The free-side arm also clears the raised knee if the body moves late.
  const reach = transfer + lift*(1-transfer);
  arm(c,1,reach,lift);
  arm(c,-1,transfer);
  shell(c,0,6,56,55,pearl);
  const shade = c.createRadialGradient(0,-50,20,0,-50,76);
  shade.addColorStop(0,'#203c63b5');
  shade.addColorStop(1,'#34517a00');
  ellipse(c,0,6,56,55,shade);
  badge(c,0,4,21);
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
  ctx.translate(0,-115);
  ctx.rotate(.05*transfer);
  ctx.scale(2.08,2.08);
  courier(ctx,{turn:.26});
  ctx.restore();
  // A marker on the trunk projects onto the current contact area.
  if (guides) supportGuide(ctx,x-5*transfer,y+40,lift);
  ctx.restore();
}
