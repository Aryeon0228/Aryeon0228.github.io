// The acting close-up and the small courier use the same face, in head-local units.
const tau = Math.PI * 2;
export function ellipse(c,x,y,rx,ry,color,angle=0) {
  c.fillStyle=color;
  c.beginPath();
  c.ellipse(x,y,rx,ry,angle,0,tau);
  c.fill();
}

// Highlights are painted in the part's local space, so the finish moves with it.
export const pearl = ['#fffefa','#f7fcff','#e2ecf7','#9cb6d3','#cce5f8'];
export const sky = ['#dcf8ff','#afe2f9','#77b6e0','#4a8cbf','#6eb5df'];

export function shell(c,x,y,rx,ry,colors,light=-1) {
  c.save();
  c.translate(x,y);
  c.scale(rx,ry);
  const sheen = c.createRadialGradient(.37*light,-.6,.1,0,-.04,1.12);
  colors.forEach((color,i) => sheen.addColorStop(i/(colors.length-1),color));
  ellipse(c,0,0,1,1,sheen);
  c.restore();
}

function stops(g,colors) {
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1), color));
  return g;
}
function lacquer(c,x,y,r,...colors) {
  return stops(c.createRadialGradient(x,y,0,x,y,r),colors);
}
function wash(c,y,b,...colors) {
  return stops(c.createLinearGradient(0,y,0,b),colors);
}
function paint(c,color) {
  c.fillStyle=color;
  c.fill();
}
function line(c,color,width) {
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}
function halo(c,x,y,rx,ry,color) {
  c.save();
  c.translate(x,y);
  c.scale(rx,ry);
  ellipse(c,0,0,1,1,lacquer(c,0,0,1,color,color.slice(0,7)+'00'));
  c.restore();
}

// A rounded, inset star. The warm bounce light lands on the suit as well.
export function badge(c,x,y,r) {
  c.save();
  c.translate(x,y);
  c.scale(r,r);
  halo(c,0,.05,1.93,1.75,'#ffd270cd');
  c.beginPath();
  c.moveTo(-.17,-.86);
  for(let i=0;i<5;i++) {
    c.quadraticCurveTo(0,-1.16,.17,-.86);
    c.quadraticCurveTo(.32,-.56,.4,-.54);
    c.rotate(tau/5);
    c.lineTo(-.17,-.86);
  }
  c.closePath();
  c.lineJoin='round';
  line(c,'#fffcdf',.17);
  line(c,wash(c,-1,1,'#e5a743','#ffd978','#ecab50'),.085);
  paint(c,lacquer(c,-.22,-.35,1.33,'#fffef1','#fffbce','#ffdf7c','#ffb34f'));
  c.restore();
}

const cheek = plain => .685 + plain*.195;

// Project the lower cheek along the floor normal, including the offset of
// the little head within its jump box. The tilted landing stays on the deck.
export function courierSupport(dx,dy,plain) {
  const k=cheek(plain);
  const p0=35*dy, p1=p0+169*.265*k*dx;
  const p2=35*(k+.12)*dy+169*.265*dx, p3=35*.09*dy+169*.265*dx;
  let edge=p0;
  for(let i=1;i<=24;i++) {
    const t=i/24, u=1-t;
    edge=Math.max(edge,u*u*u*p0+3*u*t*(u*p1+t*p2)+t*t*t*p3);
  }
  return edge+8*dy;
}

// A continuous cheek curve, slightly fuller under the eyes than at the crown.
function dome(c,x,y,w,h,plain,color) {
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  const shoulder = .563 + plain*.287;
  const corner = cheek(plain);
  c.beginPath();
  c.moveTo(0,-1);
  c.bezierCurveTo(shoulder,-1,1,-shoulder-.12,1,.09);
  c.bezierCurveTo(1,corner+.12,corner,1,0,1);
  c.bezierCurveTo(-corner,1,-1,corner+.12,-1,.09);
  c.bezierCurveTo(-1,-shoulder-.12,-shoulder,-1,0,-1);
  c.closePath();
  c.restore();
  paint(c,color);
}

function feeler(c,s,yaw,sway,lit) {
  const base=s*79+12*yaw;
  const tip=base+s*(23-5*s*yaw)-sway;
  const y=-148+s*4*yaw+s*sway*.32;
  c.beginPath();
  c.moveTo(base,-95);
  c.quadraticCurveTo(base+s*10,-122,tip,y);
  line(c,'#83b8d7',10);
  line(c,'#c3edfc',5);
  if(lit) {
    c.save();
    c.globalAlpha*=lit;
    halo(c,tip,y,38,38,'#ffcb64ef');
    c.restore();
  }
  ellipse(c,tip,y,15,15,lacquer(c,tip-5,y-6,22,'#ffffff','#f1faff','#badcf2','#7eadcf'));
  c.save();
  c.globalAlpha*=lit;
  ellipse(c,tip,y,15,15,lacquer(c,tip-4,y-5,22,'#ffffff','#fffdda','#ffe499','#ffb84f'));
  c.restore();
  ellipse(c,tip-5,y-6,4.5,3.5,'#ffffffdf',-.55);
}

function ear(c,side) {
  const x=side>0 ? 164+12*side-13*side*side : 164-27*side*side;
  const rx=19-17*side;
  c.save();
  c.globalAlpha*=Math.min(1,Math.max(0,1.45-2.1*side));
  c.translate(x,12);
  c.scale(rx/24,1);
  halo(c,-11,4,47,72,'#36577ac4');
  ellipse(c,-3,1,24,55,'#688baa');
  ellipse(c,0,0,25,55,lacquer(c,-8,-32,88,'#ebfaff','#b6e4fc','#7eb4df','#5081b2','#afe3f9'));
  ellipse(c,9,1,16,43,wash(c,-43,45,'#6a9ec8','#b5eaff','#8ab6da'));
  ellipse(c,10,1,14,38,'#c3ffff');
  ellipse(c,11,1,11,31,lacquer(c,7,-21,56,'#b3dbf4','#7daedc','#6393c4'));
  c.restore();
}

function eye(c,p,s,guides) {
  const {blink,gaze,curious,wary,brows,smile=0,plain=0}=p;
  const lift=brows[s<0?0:1];
  const open=(1-blink)*(1-smile);
  const iris=14*gaze;
  const height=(36+4*curious-12*wary-10*plain)*open;
  c.save();
  c.translate(0,-39-15*lift);
  c.rotate(s*(.07-.15*lift-.45*wary));
  c.beginPath();
  c.moveTo(-21,0);
  c.quadraticCurveTo(0,-9-7*lift,21,0);
  line(c,'#adf7ff',6);
  if(guides?.brows) guides.marker(c,0,-5);
  c.restore();

  c.save();
  c.translate(0,10);
  halo(c,0,2,57,60*open+2,'#25e8ff80');
  if(open>0) {
    const w=34-9*plain;
    c.save();
    c.rotate(-.16*s*wary);
    ellipse(c,0,0,w,height,wash(c,-36,36,'#5ad8ff','#a1f9ff','#e8ffff'));
    c.clip();
    ellipse(c,iris,0,27,31,wash(c,-30,30,'#122842','#061324','#061529','#225075'));
    ellipse(c,iris,-5,25,23,wash(c,-29,18,'#0e233c','#030e22','#071930'));
    ellipse(c,iris-8,-12,8.3,9.3,'#fffef6',.5);
    ellipse(c,iris+6,-18,3.6,3.6,'#ecffff');
    ellipse(c,iris-8,21,10,3,'#75e9ffab',.24);
    if(gaze>0) {
      c.globalAlpha*=gaze*(1-wary);
      c.translate(iris+6,8);
      c.beginPath();
      c.moveTo(0,-9);
      for(let i=0;i<4;i++) {
        c.quadraticCurveTo(1,-1,9,0);
        c.rotate(Math.PI/2);
      }
      paint(c,'#fff4b8');
    }
    c.restore();
  }
  if(open<.25) {
    c.globalAlpha*=1-4*open;
    c.beginPath();
    c.moveTo(-29,0);
    c.quadraticCurveTo(0,10-44*smile,29,0);
    line(c,'#a2f6ff',7);
  }
  c.restore();
  c.save();
  c.globalAlpha*=1-plain;
  halo(c,s*21,48,24,11,'#ff9fba99');
  ellipse(c,s*23,49,11,3.8,'#ffb2be98');
  c.restore();
}

function visor(c,p,yaw,guides) {
  const {plain=0,volume=1,curious,wary}=p;
  c.save();
  c.translate(yaw*(33+26*volume),9);
  c.scale(1-.21*Math.abs(yaw)*volume,1);
  dome(c,0,1,134,92,plain,wash(c,-91,92,'#93a8c1','#becddb','#ffffff'));
  dome(c,0,-1,131,89,plain,wash(c,-89,88,'#5c7995','#95b7d2','#86abc6'));
  dome(c,0,-1,128,86,plain,wash(c,-85,85,'#28486f','#112745','#091a30','#0d2d4f','#375a80'));
  c.save();
  c.clip();
  c.globalAlpha*=volume;
  // Light reflected across the lower pane and a softbox high on the dome.
  ellipse(c,0,158,293,138,wash(c,19,88,'#81dfff19','#bcf7ff36'));
  c.beginPath();
  c.moveTo(-124,4);
  c.bezierCurveTo(-124,-74,-66,-83,6,-81);
  c.quadraticCurveTo(-42,-63,-81,5);
  c.closePath();
  paint(c,wash(c,-83,4,'#f3fcff94','#addaff3b','#cffbff00'));
  c.beginPath();
  c.moveTo(-96,-56);
  c.quadraticCurveTo(-80,-74,-39,-78);
  line(c,'#e0f3ff68',2.2);
  c.beginPath();
  c.moveTo(62,-71);
  c.bezierCurveTo(72,-72,88,-66,96,-57);
  c.bezierCurveTo(85,-57,68,-64,62,-71);
  paint(c,'#ffffff48');
  c.restore();
  for(const s of [-1,1]) {
    c.save();
    c.translate(s*63+10*yaw,0);
    c.scale(1-s*yaw*.24*volume,1);
    eye(c,p,s,guides);
    c.restore();
  }
  c.beginPath();
  const x=14*yaw;
  c.moveTo(x-13,38);
  c.bezierCurveTo(x-8,50+curious*9-wary*21,x+8,50+curious*9-wary*21,x+13,38);
  line(c,'#dcfcff',5.8);
  if(guides?.eyes) {
    guides.line(c,[[-115,10],[115,10]]);
    for(const s of [-1,1]) guides.marker(c,s*63+10*yaw+14*p.gaze*(1-s*yaw*.24),10);
    guides.line(c,[[0,-96],[0,-72]]);
    guides.marker(c,0,-89);
  }
  c.restore();
}

export function robotHead(c,p,yaw,guides) {
  const {plain=0,volume=1,sway=0,antennae=true}=p;
  const lit=p.signal ?? 0;
  c.save();
  c.lineCap='round';
  if(antennae) {
    c.save();
    c.globalAlpha*=1-plain;
    for(const s of [-1,1]) feeler(c,s,yaw,sway,s===1?lit:0);
    c.restore();
  }
  for (const side of [-1,1]) {
    if (side*yaw>0) {
      c.save();
      c.globalAlpha*=(1-plain)*Math.min(1,side*yaw*7);
      const angle=side*yaw*volume;
      ellipse(c,side*(162-27*angle*angle),12,25-8*angle,55,
        wash(c,-43,67,'#dcf8ff','#9bddf5','#729bc7'));
      c.restore();
    }
  }
  const shellFinish=wash(c,-116,116,'#ffffff','#f9fbff','#eef5fe','#dae7f5','#acc3dd','#e9f8ff');
  dome(c,0,0,169,116,plain,'#fffdf6');
  c.save();
  c.clip();
  c.globalAlpha*=volume;
  c.fillStyle=shellFinish;
  c.fillRect(-170,-116,340,232);
  halo(c,-65,-40,213,168,'#fffdf6ff');
  halo(c,140,15,95,128,'#5474a460');
  halo(c,0,115,119,36,'#ffe7a9ae');
  halo(c,-90,-88,93,34,'#ffffffec');
  c.translate(yaw*36,0);
  c.beginPath();
  c.moveTo(-80,-115);
  c.bezierCurveTo(-57,-100,-72,-93,-43,-93);
  c.lineTo(43,-93);
  c.bezierCurveTo(72,-93,57,-100,80,-115);
  line(c,'#96adc24d',1.6);
  c.restore();
  for(const s of [-1,1]) {
    c.save();
    c.scale(s,1);
    c.globalAlpha*=1-plain;
    ear(c,s*yaw*volume);
    c.restore();
  }
  visor(c,p,yaw,guides);
  c.restore();
}

// Keep the contact point at y=43 for the wheel, floor and balance study.
// The follow-through study supplies its own longer spring antenna.
export function courier(c,{turn=.58,blink=0,gaze=0,smile=0,plain=0,volume=1,antennae=true}={}) {
  c.save();
  c.translate(0,8);
  c.scale(.265,35/116);
  robotHead(c,{blink,gaze,smile,volume,plain,antennae,brows:[0,0],curious:0,wary:0},turn);
  c.restore();
}
