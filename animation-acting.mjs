import { ellipse } from './animation-art.mjs?v=2bbb658cd2c5';
import { beat, blinkAt, breathAt, defaultLengths } from './animation-beats.mjs?v=9187338ea2bf';
import { drawGrip } from './animation-grip.mjs?v=a3c0c29f4c94';
import { drawBalance } from './animation-balance.mjs?v=bc7323e7b27a';

const ink = '#091932';
const cream = ['#fffff5', '#fff6e3', '#e4ecf0', '#a5bdd3', '#7894b4'];
const orange = ['#ffdc83', '#ff9b45', '#ef652b', '#b63429'];
const slate = ['#6380a0', '#354f71', '#112645'];
function gradient(c, top, bottom, colors) {
  const g = c.createLinearGradient(0,top,0,bottom);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function panel(c, x,y,w,h,r,paint,border=0) {
  c.beginPath();
  c.roundRect(x,y,w,h,r);
  c.fillStyle = Array.isArray(paint) ? gradient(c,y,y+h,paint) : paint;
  c.fill();
  if (border) {
    c.lineWidth = border;
    c.strokeStyle = ink;
    c.stroke();
  }
}
function stroke(c, color, width, points) {
  c.beginPath();
  c.moveTo(...points[0]);
  for(const xy of points.slice(1)) c.lineTo(...xy);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function guide(c, points) {
  c.save();
  stroke(c, '#102540a6',4,points);
  c.setLineDash([5,6]);
  stroke(c,'#ffe5a6',2.5,points);
  c.restore();
}
function marker(c,x,y) {
  ellipse(c,x,y,7,7,ink);
  ellipse(c,x,y,4.7,4.7,'#ffbd67');
}
function star(c, x,y,r) {
  c.save();
  c.translate(x,y);
  const g = c.createRadialGradient(0,0,0,0,0,r*2.6);
  g.addColorStop(0,'#ffd579ad');
  g.addColorStop(1,'#ffc96b00');
  ellipse(c,0,0,r*2.6,r*2.6,g);
  c.beginPath();
  c.moveTo(0,-r);
  for (let n=0;n<4;n++) {
    c.quadraticCurveTo(r*.11,-r*.1,r,0);
    c.rotate(Math.PI/2);
  }
  c.fillStyle='#ffdf94';
  c.fill();
  ellipse(c,0,0,r*.23,r*.23,'#ffffe9');
  c.restore();
}

let observatory;
function background(c) {
  if (!observatory) {
    observatory = document.createElement('canvas');
    observatory.width=1440;
    observatory.height=864;
    const bg=observatory.getContext('2d');
    bg.scale(2,2);
    bg.fillStyle=gradient(bg,0,430,['#081333','#142957','#374e81','#627fad','#233e68']);
    bg.fillRect(0,0,720,432);
    for (let i=1;i<=185;i++) {
      const x=360+356*Math.sin(i*32.56);
      const y=(i*79.27)%348;
      const r=.45+(i%7)*.16;
      ellipse(bg,x,y,r,r,i%3?'#c7eafe8c':'#fff0c1ad');
      if (i%23===0) {
        ellipse(bg,x,y,.5,4,'#eeffffd9');
        ellipse(bg,x,y,3,.5,'#eeffffd9');
      }
    }
    // The curved limb and the window frame remain fixed in both panels.
    for (const [r,tint] of [[240,'#81e5ff18'],[227,'#81e5ff33'],[217,'#adf0ff88'],[214,'#beeaff']]) {
      ellipse(bg,478,503,680,r,tint,-.115);
    }
    ellipse(bg,478,506,680,214,gradient(bg,277,422,['#86c4dc','#448cb6','#26466b','#111c3a']),-.115);
    bg.save();
    bg.clip();
    for (let i=0;i<27;i++) {
      const x=(i*437)%840;
      const y=310+(i*43)%120;
      ellipse(bg,x,y,20+(i%4)*25,1+i%4,'#d1eff830',-.165);
    }
    bg.restore();
    for (let s of [-1,1]) {
      bg.save();
      bg.translate(s>0?720:0,0);
      bg.scale(-s,1);
      for (const [x,color] of [[94,'#75c5d8'],[91,'#132544'],[75,'#304a6c'],[65,'#0c1b36']]) {
        stroke(bg,color,135,[[x-110,10],[x-148,224],[x-106,324],[x+30,443]]);
      }
      bg.restore();
    }
  }
  c.drawImage(observatory,0,0,720,432);
}

// Poses are sampled directly at integral frame indices. Only the selected
// channel (or its interpolated followers) receives the signed offset.
export function actingPose(id, frame, offset, mood='curious') {
  const move = (shift, span) => beat(frame,shift,span);
  const looking = id === 'gaze' || id === 'turn' || id === 'reaction';
  const turn = looking ? move(id === 'turn' ? Math.round(offset / 2) : 0,24) : 0;
  const gaze = looking || id === 'blink' ? move(id === 'gaze' ? offset : 0, id === 'blink' ? 4 : 6) : 0;
  const reaction = id === 'reaction' ? move(offset,14) : 0;
  const curious = mood === 'curious' ? reaction : 0;
  const wary = reaction - curious;
  const chest = id === 'breath' ? breathAt(frame,0) : 0;
  return {
    turn,
    gaze: (id === 'blink' ? -1 : looking ? -.62 : 0) + (id === 'blink' ? 2 : 1.62)*gaze,
    blink: id === 'blink' ? blinkAt(frame,offset) : 0,
    brows: id === 'brows' ? [move(0,14),move(offset,14)] : [curious-.5*wary,.74*curious-.65*wary],
    curious, wary, chest,
    torso: id === 'turn' ? move(offset,24) : 0,
    shoulders: id === 'breath' ? breathAt(frame,offset) : 0
  };
}

// Each track uses its own start, duration and easing on both turns.
// A muted track stays in its initial pose.
export function mixedPose(frame, channels, lengths = defaultLengths, easings = {}) {
  const move = key => channels[key] == null ? 0 :
    beat(frame,channels[key],lengths[key] ?? defaultLengths[key],easings[key]);
  return {
    gaze: -.62 + 1.62*move('gaze'),
    blink: channels.blink == null ? 0 : blinkAt(frame,channels.blink,lengths.blink,easings.blink),
    turn: move('head'),
    torso: move('shoulders'),
    brows:[0,0], curious:0, wary:0, chest:0, shoulders:0
  };
}

function suit(c, p, guides) {
  const spread = 139 - 22*p.torso;
  const sy = 113 - 22*p.shoulders;
  for(const s of [-1,1]) {
    c.save();
    c.translate(s*spread-19*p.torso,sy+s*10*p.torso);
    c.rotate(-s*(.24+.14*p.shoulders));
    panel(c,-42,3,88,140,38,slate,6);
    panel(c,-54,-12,108,84,39,cream,6);
    panel(c,-40,41,80,17,8,orange,4);
    panel(c,-17,13,34,6,3,ink);
    c.restore();
  }
  c.save();
  c.translate(8*p.torso, -15*p.chest);
  c.scale(1-.11*p.torso+.052*p.chest,1+.04*p.chest);
  panel(c,-134,70,268,197,78,cream,7);
  c.translate(44*p.torso,0);
  panel(c,-52,146,104,46,21,slate,5);
  panel(c,-32,165,64,8,4,'#85f6ef');
  c.restore();
  panel(c,-89,35,178,86,30,slate,7);
  panel(c,-123,67,246,47,23,orange,6);
  panel(c,-91,93,130,4,2,'#cc4928');
  if (guides) {
    const a = [-spread-19*p.torso,sy-10*p.torso+18];
    const b = [spread-19*p.torso,sy+10*p.torso+18];
    guide(c,[a,b]);
    marker(c,...a);
    marker(c,...b);
    marker(c,52*p.torso,168-15*p.chest);
  }
}

function eye(c,p,s,guideBrow) {
  const raised=p.brows[s===-1?0:1];
  const iris = 16*p.gaze;
  const open = 1-p.blink;
  const tilt = s*(.04-.11*raised-.38*p.wary);
  c.save();
  c.translate(0,-34-17*raised);
  c.rotate(tilt);
  c.beginPath();
  c.moveTo(-30,0);
  c.quadraticCurveTo(0,-11-6*raised,30,0);
  c.lineWidth=8;
  c.strokeStyle='#9df8f5';
  c.stroke();
  if (guideBrow) marker(c,0,-7);
  c.restore();
  c.save();
  c.translate(0,9);
  c.beginPath();
  c.moveTo(-37,0);
  const half = (31+5*p.curious-10*p.wary)*open;
  c.bezierCurveTo(-35,-1.42*half,31,-1.42*half,37,0);
  c.bezierCurveTo(35,1.23*half,-32,1.23*half,-37,0);
  c.fillStyle=gradient(c,-32,32,['#8bbad0','#f3fdfa','#c9f1ee']);
  c.fill();
  c.save();
  c.clip();
  ellipse(c,iris,0,21,26,'#091c3a');
  ellipse(c,iris,0,18,23,gradient(c,-22,22,['#146184','#4af8eb']));
  ellipse(c,iris,-3,13,18,'#091936');
  ellipse(c,iris-5,-12,5.6,5.6,'#ffffff');
  ellipse(c,iris+7,6,2.4,2.4,'#edffff');
  c.restore();
  if (open<.26) {
    c.globalAlpha = 1 - open/.26;
    stroke(c,'#86f2f4',6,[[-34,0],[0,2],[34,0]]);
  }
  c.restore();
}

function head(c,p,id,guides) {
  const yaw = ['blink','brows','breath'].includes(id) ? 0 : p.turn*.98 - .25;
  const faceX = yaw*57;
  for (const s of [-1,1]) {
    c.save();
    c.translate(s*148-21*yaw,3);
    c.scale(1-s*yaw*.35,1);
    panel(c,-27,-48,54,96,23,slate,6);
    panel(c,-21,-38,42,76,19,orange,5);
    panel(c,-6,-20,12,40,6,'#ffe9a7');
    c.restore();
  }
  panel(c,-165,-132,330,264,106,cream,7);
  panel(c,faceX-18,-118,36,7,3.5,'#8eacc3');
  c.save();
  c.translate(faceX,0);
  c.scale(1-.2*Math.abs(yaw),1);
  panel(c,-142,-92,284,190,75,'#fffdf0');
  panel(c,-141,-97,282,190,74,slate,5);
  panel(c,-136,-91,272,177,69,['#183b59','#0b1c38','#0b1a32','#193558'],4);
  panel(c,-78,-85,111,5,2.5,'#6dabc485');
  for(const s of [-1,1]) {
    c.save();
    c.translate(s*61+9*yaw,0);
    c.scale(1-s*yaw*.23,1);
    eye(c,p,s,guides && id==='brows');
    c.restore();
  }
  c.beginPath();
  c.moveTo(-15+14*yaw,53);
  c.quadraticCurveTo(14*yaw,60+18*p.curious-17*p.wary,15+14*yaw,53);
  c.strokeStyle='#80edef';
  c.lineWidth=5.5;
  c.stroke();
  if(guides && !['brows','breath'].includes(id)) {
    guide(c,[[-115,9],[115,9]]);
    for(const s of [-1,1])marker(c,s*61+9*yaw+16*p.gaze*(1-s*yaw*.23),9);
    guide(c,[[0,-99],[0,-77]]);
    marker(c,0,-97);
  }
  c.restore();
  panel(c,faceX-25,109,50,7,3,'#607d9e');
}

export function drawActing(ctx,{frame,id,offset,guides,mood,channels,lengths,easings}) {
  background(ctx);
  if (id==='grip') return drawGrip(ctx,{frame,offset,guides});
  if (id==='balance') return drawBalance(ctx,{frame,offset,guides});
  const mixing=id==='acting-mix';
  const p=mixing ? mixedPose(frame,channels,lengths,easings) : actingPose(id,frame,offset,mood);
  const medium=mixing || id==='turn' || id==='breath';
  ctx.save();
  ctx.lineCap='round';
  ctx.lineJoin='round';
  if (!['brows','breath'].includes(id)) {
    star(ctx,619,176,33);
    star(ctx,653,148,9);
  }
  ctx.translate(id==='breath' || id==='brows' ? 360 : 318, medium ? 214 : 242);
  const scale = mixing ? 1.04 : medium ? .91 : 1.21;
  ctx.scale(scale,scale);
  suit(ctx,p,guides && medium);
  ctx.translate(p.turn*15, -34 - p.chest*10 + p.turn*(1-p.turn)*22);
  ctx.rotate(-.057*p.turn);
  if (medium) ctx.scale(.83,.83);
  head(ctx,p,id,guides);
  ctx.restore();
}
