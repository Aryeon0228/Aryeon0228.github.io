import {drawDecal} from './uv-case-art.mjs?v=fc7de642f478';
import {basisAt, tileInfo} from './uv-applied-math.mjs?v=ff9986139c2e';

const pale='#fff8de', deep='#3a365e', pink='#ff99ab', aqua='#7ddbd6', violet='#ae95eb';
const motifs=['astronaut','saturn','postcard','star'];
const sizeByMotif=[.78,1.28,.64,1.1];
function sheet(w,h=w) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas.getContext('2d');
}
function paint(c,x,y,w,h,colour,r=0) {
  c.fillStyle=colour;
  if(!r) c.fillRect(x,y,w,h);
  else {c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();}
}
function gradient(c,x,y,dx,dy,...colours) {
  const g=c.createLinearGradient(x,y,x+dx,y+dy);
  colours.forEach((colour,i)=>g.addColorStop(i/(colours.length-1),colour));
  return g;
}
function decal(c,motif,x,y,scale,angle=0) {
  c.save(); c.translate(x,y); c.scale(scale,scale); c.rotate(angle);
  drawDecal(c,motif);
  c.restore();
}
function selected(c,x,y,w,h) {
  c.lineJoin='round'; c.lineWidth=8; c.strokeStyle='#181530c0'; c.strokeRect(x,y,w,h);
  c.lineWidth=4; c.strokeStyle='#fff'; c.strokeRect(x,y,w,h);
}
function space(c,w,h) {
  paint(c,0,0,w,h,gradient(c,0,0,w/3,h,'#171832','#2e2855','#63538b'));
  for(let i=1;i<=72;i++) {
    const x=(i*131+.03*i*i)%w, y=(i*89+.67*i*i)%h, r=i%8?1.6:3;
    paint(c,x,y,r,r,'#fffed9c9',1);
    if(!(i%8)) {
      paint(c,x+1,y-4,1,11,pale);
      paint(c,x-4,y+1,11,1,pale);
    }
  }
}
function trims() {
  // The sheet and the wall sample the very same three source bands.
  const c=sheet(672,756);
  c.scale(3,3);
  [aqua,pink,violet].forEach((tint,row)=>{
    c.save(); c.translate(0,row*84);
    paint(c,0,0,224,84,deep);
    paint(c,0,3,224,78,gradient(c,0,0,0,78,pale,tint,tint,'#6f658f'));
    paint(c,8,11,208,60,'#423955',18);
    paint(c,10,13,204,55,'#574f7f',16);
    for(const x of [24,200])for(const y of [26,54])paint(c,x-3,y-3,6,6,'#bebde5',3);
    if(row===0) {
      paint(c,38,24,148,34,'#343252',15);
      c.shadowBlur=9;c.shadowColor=aqua;
      for(let i=0;i<3;i++) paint(c,46+46*i,32,40,18,'#b1fff0',7);
    } else if(row===1) {
      for(let i=0;i<6;i++) {
        c.fillStyle=i%2?pink:pale;c.beginPath();
        const x=38+i*24;
        c.moveTo(x,57);c.lineTo(x+14,57);c.lineTo(x+27,24);c.lineTo(x+13,24);c.fill();
      }
    } else {
      for(const x of [36,147])for(let i=0;i<4;i++)paint(c,x,24+i*10,41,5,'#b7a4e5',2.5);
      decal(c,'star',112,40,.37);
    }
    c.restore();
  });
  return c.canvas;
}
function trimViews(a,b,{band,repeat}) {
  const source=trims(), x=112,y=26;
  a.drawImage(source,x,y,352,396);
  for(let i=0;i<3;i++){
    if(i===band) continue;
    paint(a,x,y+132*i,352,132,'#17142c6b');
  }
  selected(a,x-2,y+band*132-2,356,136);
  for(let i=0;i<3;i++){
    b.save(); b.translate(i*192,78);
    paint(b,0,0,192,278,deep);
    paint(b,3,6,186,264,gradient(b,0,0,0,278,'#a199cd','#fff5db','#e7dced','#aa9ecd'),9);
    paint(b,11,16,170,226,'#6f679d',14);
    paint(b,13,18,166,220,'#e1d7f1',12);
    paint(b,22,30,148,172,deep,65);
    b.save();b.translate(27,35);
    b.beginPath(); b.roundRect(0,0,138,158,61); b.clip();
    space(b,138,158);
    decal(b,['saturn','astronaut','star'][i],69,i===1?100:80,[.84,.68,.57][i],[-.28,.12,-.15][i]);
    paint(b,22,8,70,5,'#ffffff40',2.5);
    b.restore();
    paint(b,50,216,92,10,'#9f92c4',5);paint(b,53,218,86,4,pale,2);
    b.restore();
  }
  const step=576/repeat;
  for(const y of [22,354])for(let i=0;i<repeat;i++)
    b.drawImage(source,0,band*252,672,252,step*i,y,step,72);
}

function tileViews(a,b,{piece,udim}) {
  const active=tileInfo(piece,udim);
  a.imageSmoothingEnabled=b.imageSmoothingEnabled=false;
  for(let i=0;i<4;i++){
    const {x,y,size}=tileInfo(i,udim);
    const sticker=sheet(220);
    paint(sticker,0,0,220,220,[violet,'#699bce','#e3a48b','#4bb5ad'][i]);
    decal(sticker,motifs[i],110,110,sizeByMotif[i],[-.08,-.26,-.13,.12][i]);
    const tile=sheet(size);
    tile.imageSmoothingQuality='high';
    tile.drawImage(sticker.canvas,0,0,size,size);
    a.drawImage(tile.canvas,96+192*x,224-192*y,192,192);
    if(i===piece) b.drawImage(tile.canvas,96,32,384,384);
  }
  if(udim) {
    paint(a,283,32,10,384,'#181726');
    paint(a,96,219,384,10,'#181726');
  }
  selected(a,96+active.x*192,224-active.y*192,192,192);
}

function lamp(right) {
  const c=sheet(240);
  paint(c,0,0,240,240,gradient(c,0,0,140,240,...(right ? ['#b7b4ff','#5a5577','#383468'] : ['#fffffb','#ffebbc','#cf9576'])));
  c.transform(1,0,-.45,1,0,0);
  for(let i=0;i<3;i++) paint(c,59+125*i,0,40,240,right?'#13102a77':'#a2512255');
  return c.canvas;
}
function door() {
  const c=sheet(240);
  paint(c,0,0,240,240,'#e9e1f3');
  paint(c,6,6,228,228,'#736e9d',21);
  paint(c,9,9,222,220,'#f2e4d8',20);
  for(const x of [24,202]) for(const y of [24,202])paint(c,x,y,14,14,'#aa9abc',7);
  paint(c,30,30,180,180,deep,90);
  paint(c,37,37,166,166,'#9087d6',83);
  decal(c,'astronaut',119,120,.65);
  return c.canvas;
}
function channelViews(a,b,{split,pass}) {
  const base=door(), light=[lamp(false),lamp(true)];
  const separate=split && pass!==1;
  const uv=pass===1?[base]:light;
  if(separate){
    for(let i=0;i<2;i++){
      a.drawImage(uv[i],54+i*240,110,228,228);
      selected(a,54+i*240,110,228,228);
    }
  }else{
    a.drawImage(uv[0],96,32,384,384);
    selected(a,96,32,384,384);
  }
  for(let i=0;i<2;i++){
    const x=16+i*275;
    if(pass!==2) b.drawImage(base,x,90,269,269);
    if(pass!==1) {
      b.save();
      if(pass===0) b.globalCompositeOperation='multiply';
      b.drawImage(light[split?i:0],x,90,269,269);
      b.restore();
    }
  }
}
function arrow(c,x,y,dx,dy,colour) {
  const distance=Math.hypot(dx,dy);
  if(distance<4) return;
  c.save(); c.translate(x,y); c.rotate(Math.atan2(dy,dx));
  const head = Math.min(distance*.45,20);
  c.fillStyle=colour;
  paint(c,0,-4,distance-head*.8,8,colour);
  c.beginPath(); c.moveTo(distance,0);c.lineTo(distance-head,-head*.6);c.lineTo(distance-head,head*.6);c.fill();
  c.restore();
}
function normalViews(a,b,state) {
  for(const right of [false,true]){
    const basis=basisAt(0,right,state), x=right?430:146;
    // Oblique projection of the frame at each side of the crease.
    const line=(v,colour)=>arrow(a,x,230,(v[0]+v[2]*.54)*118,(-v[1]+v[2]*.64+v[0]*.17)*118,colour);
    line(basis.T,'#ff8f97'); line(basis.B,'#76efd8'); line(basis.N,'#9bbaff');
    paint(a,x-10,220,20,20,pale,10);
    const offset=right?1:-1;
    for(let i=0;i<236;i++) {
      const energy=basisAt(i/235,right,state).brightness;
      const channels=[190,179,244].map(component=>Math.round(component*(.18+.82*energy)**(1/2.2)));
      paint(b,right?288+i:287-i,48+.21*i,1,352-.42*i,'rgb('+channels.join(',')+')');
    }
    const centre=288+offset*58;
    b.save();
    b.shadowColor="#22183a"; b.shadowBlur=7; b.shadowOffsetY=3;
    arrow(b,centre,227,basis.normal[0]*106,-basis.normal[1]*106,pale);
    paint(b,centre-8,219,16,16,pale,8);
    b.restore();
    for(const px of [288+offset*24,288+offset*211])for(const y of [0,1]){
      const py=79+.21*Math.abs(px-288);
      paint(b,px-7,(y?448-py:py)-7,14,14,'#30274555',7);
    }
  }
}

export function drawApplied(views,id,state) {
  const contexts=views.map(canvas=>{
    const c=canvas.getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    c.imageSmoothingEnabled=true;
    space(c,576,448);
    return c;
  });
  ({trim:trimViews,udim:tileViews,channel:channelViews,normal:normalViews})[id](...contexts,state);
}
