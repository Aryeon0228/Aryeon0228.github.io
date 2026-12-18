// Small projection studies. The cap, lid and facial features are separate
// decorations. Only the printed surface participates in each experiment.
import * as T from 'three';
import {drawLabel} from './uv-micro-labels.mjs?v=f13f25c6995a';

const cream='#fff3d9', pink='#ff86a8', tau=Math.PI*2;
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}

function parts(root){
  const mats=new Map();
  function place(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({
      color:col,roughness:col===silver?.28:.64,metalness:col===silver?.24:0,side:T.DoubleSide
    }));
    const obj=new T.Mesh(g,mats.get(col));
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);root.add(obj);return obj;
  }
  const silver='#f0e9ef';
  const bead=(w,h,d,...args)=>place(new T.SphereGeometry(1,24,16).scale(w,h,d),...args);
  const box=(w,h,d,...args)=>place(new T.BoxGeometry(w,h,d),...args);
  function carton(){
    for(const i of [-1,1]){
      box(1,.704,.025,pink,0,.885,.249*i,-.805*i);
      box(1,.041,.027,cream,0,1.067,.062*i,-.805*i);
      for(let j=0;j<6;j++)bead(.026,.026,.026,cream,.134*j-.335,.893,.261*i);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([0,.647,-.5,0,.647,.5,0,1.134,0],3));
      g.computeVertexNormals();place(g,'#ec6987',.5*i);
    }
    box(1,.135,.048,pink,0,1.171,0);
    box(1,.025,.049,cream,0,1.199,0);
    box(1,.026,1,cream,0,-.938,0);
  }
  function soda(){
    const disk=(a,b,h,col,y)=>place(new T.CylinderGeometry(a,b,h,64),col,0,y);
    for(const i of [-1,1]){
      disk(i>0?.527:.605,i>0?.605:.527,.117,silver,.106+.928*i);
      place(new T.TorusGeometry(.526,.03,10,64),silver,0,.106+.99*i,0,Math.PI/2);
    }
    disk(.497,.497,.009,'#ccc9db',1.091);
    bead(.139,.011,.134,'#8c7f9c',0,1.102,.193);
    place(new T.TorusGeometry(.136,.045,10,32).scale(.78,1.45,1),'#f7ca73',0,1.137,-.036,Math.PI/2);
    bead(.087,.034,.084,silver,0,1.146,0);
  }
  function ear(scale,col,side){
    // Blunt triangular ears. Inset pads follow the same contour.
    const s=new T.Shape();
    s.moveTo(-.31,-.154);s.quadraticCurveTo(-.234,.029,-.05,.266);
    s.quadraticCurveTo(.006,.341,.079,.219);
    s.lineTo(.265,-.117);s.quadraticCurveTo(.31,-.202,.22,-.201);
    s.lineTo(-.21,-.194);s.quadraticCurveTo(-.31,-.194,-.31,-.154);
    const g=new T.ExtrudeGeometry(s,{depth:.141,bevelThickness:.078,bevelSize:.042,bevelSegments:5});
    g.translate(0,0,-.071);
    const base=scale===1;
    place(g,col,.6*side,base?.884:.871,base?.089:.245,0,0,-.39*side).scale.set(scale,scale,base?1:.218);
  }
  function kitten(){
    for(const i of [-1,1]){
      const col=i<0?'#fa9b52':'#766170';
      ear(1,col,i);ear(.57,'#ffaaa9',i);
      bead(.071,.095,.068,'#493340',.355*i,.142,.933);
      bead(.019,.02,.018,cream,.355*i-.021,.181,.991);
      bead(.126,.052,.024,'#ff9297',.457*i,-.023,.886,0,.5*i);
      bead(.186,.143,.18,cream,.413*i,-.723,.456);
      const mouth=new T.QuadraticBezierCurve3(new T.Vector3(0,.061,1.004),new T.Vector3(.05*i,-.04,1.008),new T.Vector3(.113*i,.033,1.002));
      place(new T.TubeGeometry(mouth,10,.018,8,false),'#633b41');
    }
    bead(.042,.027,.024,'#603c40',0,.062,1.01);
  }
  return {carton,soda,kitten};
}

// A stationary label is fixed in object space. Moving the cut changes the
// position of the split in the atlas, including cuts through a printed motif.
function wrap(c,g,can,option){
  const start=(can?[.5,1.5,2.5]:[1,2,.5])[option];
  const w=940,h=can?430:376,x=(1024-w)/2,y=(1024-h)/2;
  const colors=can?['#75dfc2','#309889']:['#ff98af','#df5575'];
  c.save();c.translate(x,y);
  rect(c,-2,-2,w+4,h+4,colors[0]);
  c.beginPath();c.rect(0,0,w,h);c.clip();
  for(let i=0;i<=6;i++){
    c.save();c.translate((i-start)*w/4,0);c.scale(w/400,h/200);
    if(i%4!==0){
      rect(c,0,0,100,200,colors[0]);
      rect(c,0,0,100,23,cream);
      rect(c,0,156,100,44,cream);
      for(const [pos,width] of [[9,4],[15,1.8],[187,2],[192,2]])rect(c,0,pos-width/2,100,width,colors[0]);
    }
    if(i%4===0)drawLabel(c,can);
    else if(i%4===2){
      circle(c,50,82,35,cream);
      c.save();c.translate(10,2);c.scale(.8,.8);
      c.beginPath();c.arc(50,100,39,0,tau);c.clip();drawLabel(c,can);c.restore();
      for(let j=0;j<14;j++)rect(c,21+j*4,125,j%2===0?1:3,12,colors[1]);
    }
    else{
      for(let k=0;k<3;k++){
        const x=k===1?60:40,y=55+35*k;
        c.fillStyle=k===1?colors[1]:cream;
        c.fill(new Path2D('M'+x+' '+y+' c-18 -19 -23 3 0 14 c23 -11 18 -33 0 -14Z'));
      }
      for(let j=0;j<6;j++)circle(c,18+j%2*64,38+j*20,j%3===0?3.2:1.8,cream);
    }
    if(can){
      // Match the bleed across the printed label so only the indicated cut shows.
      rect(c,0,0,100,19,cream);
      rect(c,0,19,100,16,colors[0]);
      for(const x of [5,15,25,35,45,55,65,75,85,95])circle(c,x,19,5,cream);
      for(const [pos,width] of [[9,4],[15,1.8]])rect(c,0,pos-width/2,100,width,colors[0]);
      rect(c,0,137,100,9,colors[0]);
      rect(c,0,146,100,54,cream);
      c.fillStyle=colors[0];
      c.fill(new Path2D('M0 146 H100 V152 Q75 143 50 152 T0 152Z'));
      rect(c,0,186,100,2,colors[0]);rect(c,0,191,100,2,colors[0]);
      if(i%4===0){
        // Embossed soda wordmark on the shared mint illustration.
        rect(c,8,33,84,29,colors[0]);
        const word=new Path2D('M23 43 C13 35 7 48 18 49 S23 60 12 55 M39 40 C30 40 30 57 39 57 C48 57 48 40 39 40 M54 40 V57 H58 C69 57 69 40 58 40Z M74 57 L81 40 L88 57 M77 52 H85');
        c.strokeStyle='#237679';c.lineWidth=6.5;c.stroke(word);
        c.save();c.translate(0,-2);
        c.strokeStyle=cream;c.lineWidth=4.6;c.stroke(word);c.restore();
        c.fillStyle=colors[1];c.fill(new Path2D('M50 167 C58 156 68 168 50 179 C32 168 42 156 50 167'));
      }
    }
    c.restore();
  }
  if(!can)for(let i=Math.ceil(start);i<start+4;i++)rect(c,(i-start)*w/4-2,0,4,h,'#95515f66');
  for(const q of [0,w]){
    rect(c,q-8,0,16,h,'#653e83');
    for(let j=4;j<h;j+=28)rect(c,q-4,j,8,16,'#fff3a4');
  }
  c.restore();
  const p=[],uv=[],idx=[];
  const count=can?96:8;
  const square=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]];
  for(let j=0;j<=count;j++){
    const s=(start+4*j/count)%4,a=(s-.5)*Math.PI/2;
    const i=Math.floor(s),t=s-i;
    const [px,pz]=can?[.605*Math.sin(a),.605*Math.cos(a)]:
      square[i].map((val,k)=>val*(1-t)+square[(i+1)%4][k]*t);
    p.push(px,can?-.764:-.95,pz,px,can?.976:.65,pz);
    const u=(x+w*j/count)/1024;uv.push(u,y/1024,u,1-y/1024);
    if(j){const k=j*2;idx.push(k-2,k,k+1,k-2,k+1,k-1)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  if(can){
    // Split UVs share the cylindrical lighting normal.
    const n=g.attributes.normal;
    for(let j=0;j<n.count;j++)n.setXYZ(j,p[j*3]/.605,0,p[j*3+2]/.605);
  }
}

function chocolate(c,g,mode){
  const {position:p,uv}=g.attributes;
  const tile=mode===2?72:142;
  // BoxGeometry face order +X -X +Y -Y +Z -Z. A planar projection
  // collapses the perpendicular faces to lines, including their corner UVs.
  const full=[[8.6,0,2,6],[10.9,0,2,6],[0,6.3,4,2],[4.3,6.3,4,2],[0,0,4,6],[4.3,0,4,6]];
  const pieces=mode===2?full:[[0,0,4,mode===0?6:2]];
  const rects=pieces.map(([a,b,w,h])=>[mode===2?47+a*tile:(1024-4*tile)/2,mode===2?213+b*tile:(1024-tile*h)/2,w*tile,h*tile]);
  for(const [x,y,w,h] of rects){
    c.save();c.translate(x,y);c.scale(tile,tile);
    rect(c,-.025,-.025,w/tile+.05,h/tile+.05,'#633b38');
    for(let j=0;j<h/tile;j++)for(let i=0;i<w/tile;i++){
      c.save();c.translate(i,j);c.fillStyle=(j+i)%2?'#c67852':'#aa593e';
      c.beginPath();c.roundRect(.033,.033,.934,.934,.15);c.fill();
      rect(c,.123,.106,.754,.776,'#6b2f2a47');
      rect(c,.143,.108,.713,.694,(i+j)%2?'#cb845a':'#b66446');
      rect(c,.146,.108,.706,.047,'#f5bc835a');
      if((i+j)%3===0){
        const color=(i+j)%2?'#fed7be':'#ffc6a4';
        for(const k of [-1,1]){
          circle(c,.5+.13*k,.355,.064,color);circle(c,.5+.228*k,.48,.055,color);
        }
        circle(c,.5,.554,.131,color);
      }
      c.restore();
    }
    c.restore();
  }
  for(let i=0;i<p.count;i++){
    const [x,y,w,h]=rects[mode===2?Math.floor(i/4):0];
    const u=mode===2?uv.getX(i):p.getX(i)/1.32+.5;
    const v=mode===2?uv.getY(i):mode===0?p.getY(i)/1.98+.5:.5-p.getZ(i)/.66;
    uv.setXY(i,(x+w*u)/1024,1-(y+h*(1-v))/1024);
  }
}

function sky(c,cat){
  if(cat){
    rect(c,0,0,400,400,'#fff4df');
    c.fillStyle='#fda757';c.fill(new Path2D('M0 0H173 C163 175 17 123 0 239Z'));
    c.fillStyle='#766170';c.fill(new Path2D('M205 0H400V158 Q227 116 205 0'));
    circle(c,313,344,69,'#ef9350');
  }else{
    rect(c,0,0,400,400,'#5ca6df');
    c.fillStyle='#79dcab';
    c.fill(new Path2D('M15 95 Q52 40 101 57 T179 47 L158 90 L131 96 L107 136 Q63 114 97 173 L55 146Z M93 170 Q154 161 171 198 L133 232 L117 294 Q85 256 98 231 L69 188Z M189 73 Q245 28 367 95 L345 172 L297 173 L253 141 Q257 189 288 194 L267 250 L213 283 L175 195 L143 163 L175 131 L222 132 L195 117Z M293 261 Q356 215 371 281 L329 315 L279 283Z'));
    c.fillStyle='#e0f4fc';c.fill(new Path2D('M0 0H400V30 Q297 60 230 34 T76 45 L0 60Z M0 400H400 V350 Q288 319 235 347 T87 351 L0 372Z'));
    for(const [x,y,r] of [[70,133,12],[90,142,8],[306,90,15],[338,97,10],[252,258,13],[231,261,8]])circle(c,x,y,r,'#fff9ee');
  }
}

function ball(c,g,mode,cat){
  const number=mode===0?1:2;
  const width=mode===0?880:452;
  const gap=mode===2?28:0;
  const x=(1024-number*width-gap)/2,y=(1024-width)/2;
  const isDisc=mode!==1;
  for(let i=0;i<number;i++){
    c.save();c.translate(x+i*(width+gap),y);c.scale(width/400,width/400);
    c.beginPath();c.rect(-1,-1,402,402);c.clip();
    if(isDisc){c.beginPath();c.arc(200,200,201,0,tau);c.clip()}
    c.save();
    if(mode===1){c.translate(-i*400,0);c.scale(2,1)}
    sky(c,cat);
    c.restore();
    // Square cells are a constant reference across the three projections.
    for(let j=0;j<10;j++)for(let k=0;k<10;k++){
      if((k+j)%2)rect(c,40*j,40*k,40,40,cat?'#be715437':'#19419259');
      rect(c,40*j,40*k,40,2,cat?'#c4775d67':'#ffffffe3');
      rect(c,40*j,40*k,2,40,cat?'#c4775d67':'#ffffffe3');
    }
    c.restore();
  }
  const {position:p,uv}=g.attributes;
  // Latitude rows and longitudinal columns include a duplicate at the seam.
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),z=p.getZ(i);
    let u=(1+a)/2,v=(1+b)/2;
    if(mode===1){
      u=(i%97)/48;v=1-Math.floor(i/97)/48;
    }else if(mode===2){
      const start=i-i%3;
      const back=p.getZ(start)+p.getZ(start+1)+p.getZ(start+2)<0;
      const theta=Math.acos(Math.min(1,Math.abs(z)));
      const r=theta/Math.PI/(Math.hypot(a,b)||1);
      u=.5+(back?-a:a)*r+(back?1+gap/width:0);v=.5+b*r;
    }
    uv.setXY(i,(x+u*width)/1024,(y+v*width)/1024);
  }
}

export function makeProp(id,texture){
  const group=new T.Group(),trim=parts(group);
  const wrapId=id==='can'||id==='milk';
  const mat=new T.MeshStandardMaterial({map:texture,roughness:.61,flatShading:id==='milk',side:T.DoubleSide});
  const mesh=new T.Mesh(new T.BufferGeometry(),mat);group.add(mesh);
  if(id==='can')trim.soda();
  if(id==='milk')trim.carton();
  if(id==='cat')trim.kitten();
  function update(option,ctx){
    ctx.save();ctx.scale(ctx.canvas.width/1024,ctx.canvas.height/1024);rect(ctx,0,0,1024,1024,'#242637');
    mesh.geometry.dispose();
    if(wrapId){
      mesh.geometry=new T.BufferGeometry();
      wrap(ctx,mesh.geometry,id==='can',option);
    }else if(id==='choco'){
      mesh.geometry=new T.BoxGeometry(1.32,1.98,.66);
      mesh.position.y=.12;chocolate(ctx,mesh.geometry,option);
    }else{
      mesh.geometry=new T.SphereGeometry(1,96,48,Math.PI*1.5);
      if(option===2)mesh.geometry=mesh.geometry.toNonIndexed();
      mesh.position.y=id==='cat'?0:.12;
      ball(ctx,mesh.geometry,option,id==='cat');
    }
    ctx.restore();
  }
  return {group,update};
}
