import { badge, ellipse, pearl, robotHead, shell, sky } from './animation-art.mjs?v=e7e90fe6f670';
import { beat, blinkAt, breathAt, defaultLengths } from './animation-beats.mjs?v=9187338ea2bf';
import { drawGrip } from './animation-grip.mjs?v=dd952571b7a8';
import { drawBalance } from './animation-balance.mjs?v=16f35048aaf0';

const ink = '#091932';
function gradient(c, top, bottom, colors) {
  const g = c.createLinearGradient(0,top,0,bottom);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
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

function arm(c,x,y,s,angle,size) {
  c.save();
  c.translate(x,y);
  c.scale(s*size,size);
  c.rotate(-angle);
  shell(c,0,8,28,34,sky,-s);
  c.save();
  c.translate(0,8);
  c.rotate(.39);
  shell(c,0,45,24,25,sky,-s);
  shell(c,-17,43,11,14,sky,-s);
  shell(c,0,19,27,30,pearl,-s);
  c.restore();
  shell(c,0,0,27,27,sky,-s);
  ellipse(c,10,0,13,18,'#def9ff');
  ellipse(c,11,0,9,14,'#8dbde2');
  c.restore();
}

function suit(c,p,guides) {
  const turn=p.torso;
  const sy=146-21*p.shoulders;
  const left=[-92+22*turn,sy-12*turn];
  const right=[92-12*turn,sy+12*turn];
  const angle=.29+.35*p.shoulders;
  arm(c,...right,1,angle+.32*turn,1-.13*turn);
  c.save();
  c.translate(6*turn,-14*p.chest);
  c.scale(1-.07*turn+.068*p.chest,1+.05*p.chest);
  shell(c,0,158,93,82,pearl);
  c.fillStyle=gradient(c,106,165,['#0c2246ab','#4066944d','#5e719800']);
  c.beginPath();
  c.ellipse(0,158,93,82,0,0,Math.PI*2);
  c.fill();
  c.translate(42*turn,160);
  c.scale(1-.2*turn,1);
  badge(c,0,0,34);
  c.restore();
  // The boots stay put as the shoulders turn or lift.
  for(const s of [-1,1]) {
    c.save();
    c.translate(s*54,226);
    c.rotate(.42*s);
    shell(c,0,-3,36,39,sky);
    shell(c,-1,5,33,34,['#f5faff','#d5eafe','#acd6f4','#6a9bc9']);
    c.restore();
  }
  arm(c,...left,-1,angle-.23*turn,1+.09*turn);
  if(guides) {
    guide(c,[left,right]);
    marker(c,...left);
    marker(c,...right);
    marker(c,6*turn+42*turn*(1-.07*turn+.068*p.chest),160-6*p.chest);
  }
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
  ctx.translate(id==='breath' || id==='brows' ? 360 : 318,medium ? 174 : 222);
  const scale=medium ? .929 : 1.24;
  ctx.scale(scale,scale);
  suit(ctx,p,guides && medium);
  const arc=p.turn*(1-p.turn);
  ctx.translate(p.turn*16, -p.chest*9 + arc*22);
  ctx.rotate(-.069*p.turn);
  const yaw = ['blink','brows','breath'].includes(id) ? 0 : p.turn*.98 - .25;
  // Sample flex from the pose so seeking and playing the same frame agree.
  // Keep the beacon steady through a blink. In the blink study the pupils
  // alone should reveal when the gaze changes behind the closed lids.
  p.signal=id==='blink' ? 0 : Math.max(0,p.gaze);
  p.sway=arc*(1-2*p.turn)*92;
  robotHead(ctx,p,yaw,guides && {
    marker,line:guide,brows:id==='brows',eyes:!['brows','breath'].includes(id)
  });
  ctx.restore();
}
