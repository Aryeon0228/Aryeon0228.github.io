import * as T from 'three';
import { panels as faces, corners, defaultUV } from './uv-panels.mjs?v=30f2fa6c5c02';
export {drawCase} from './uv-case-art.mjs?v=fc7de642f478';

export const cameraPosition=[2.35,1.55,4.6], cameraTarget=[0,.12,0];
const V = (...xyz)=>new T.Vector3(...xyz);
const halves=[1.10,.85,.40], radius=.195;
const signs=[-1,1];

export function lightCase(scene){
  const lights=new T.Group();
  const beam=(color,power,x,y,z)=>{
    const lamp=new T.DirectionalLight(color,power);
    lamp.position.set(x,y,z);lights.add(lamp);
  };
  lights.add(new T.HemisphereLight(0xfff9ff,0xffddd4,1.4));
  beam(0xfff3ef,2,-4,5,5);
  beam(0xe4eeff,.98,5,1,3);
  beam(0xffe8ca,2.15,-3,4,-5);
  scene.add(lights);
  return ()=>scene.remove(lights);
}

// Round the box in object space without changing the UV domain: the six
// rectangular panels share the same boundary samples even when a side is flipped.
function grid(half,r,n,m){
  const pts=[];
  for(let i=0;i<=n;i++)pts.push(i*r/n);
  for(let i=1;i<m;i++)pts.push(r+i*(half*2-2*r)/m);
  for(let i=n;i>=0;i--)pts.push(2*half-i*r/n);
  return pts.map(n=>n/(2*half));
}
function geometry(id,half,r,steps=6,innerSteps=4){
  const face=faces[id];
  const [o,b,,d]=face.ids.map(i=>V(...corners[i].map((n,k)=>Math.sign(n)*half[k])));
  const right=b.sub(o), up=d.sub(o);
  const cols=grid(right.length()/2,r,steps,innerSteps),rows=grid(up.length()/2,r,steps,innerSteps);
  const pos=[],tex=[],normals=[],index=[],n=cols.length;
  rows.forEach((t,j)=>cols.forEach((s,i)=>{
    const p=o.clone().addScaledVector(right,s).addScaledVector(up,t);
    const inner=V(...p.toArray().map((v,k)=>T.MathUtils.clamp(v,r-half[k],half[k]-r)));
    const normal=p.sub(inner).normalize();
    pos.push(...inner.addScaledVector(normal,r).toArray());
    normals.push(...normal.toArray());tex.push(s,t);
    if(i>0&&j>0){const k=j*n+i;index.push(k-n-1,k-n,k,k-n-1,k,k-1)}
  }));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('uvLocal',new T.Float32BufferAttribute(tex,2));
  g.setAttribute('uv',g.attributes.uvLocal.clone());
  g.setIndex(index);
  return g;
}

export function makeCase(texture) {
  const group=new T.Group(), details=new T.Group();
  const material=new T.MeshStandardMaterial({map:texture,roughness:.74,side:T.DoubleSide});
  const panels=faces.map((f,id)=>{
    const mesh=new T.Mesh(geometry(id,halves,radius),material);
    mesh.name=f.label;
    group.add(mesh);return mesh;
  });
  function updateUV(quads){
    panels.forEach((panel,id)=>{
      const {uvLocal,uv}=panel.geometry.attributes;
      const [a,b,c,d]=quads[id];
      for(let i=0;i<uv.count;i++){
        const s=uvLocal.getX(i),t=uvLocal.getY(i);
        const component=k=>(1-t)*((1-s)*a[k]+s*b[k])+t*((1-s)*d[k]+s*c[k]);
        uv.setXY(i,component(0),component(1));
      }
      uv.needsUpdate=true;
    });
  }
  updateUV(defaultUV());
  addDetails(details);addContact(details);group.add(details);
  return {group,panels,details,updateUV};
}

function addDetails(details){
  // Batch each finish into a single draw, including the zipper teeth and rivets.
  const finishes = {
    leather:{roughness:.62},
    brass:{roughness:.28,metalness:.24},
    enamel:{roughness:.34},
  };
  const batches={};
  function add(g,hex,x,y,z,finish='leather',rotation=[0,0,0]){
    const b=batches[finish]??={positions:[],normals:[],colors:[],indices:[]};
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation));
    m.setPosition(x,y,z);g.applyMatrix4(m);
    const offset=b.positions.length/3,{position,normal}=g.attributes;
    const tint=new T.Color(hex);
    for(let i=0;i<position.count;i++){
      b.positions.push(position.getX(i),position.getY(i),position.getZ(i));
      b.normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      b.colors.push(tint.r,tint.g,tint.b);
    }
    if(g.index)for(const index of g.index.array)b.indices.push(index+offset);
    else for(let i=0;i<position.count;i++)b.indices.push(i+offset);
  }
  const dot=(x,y,z,w,h,d,color,finish,rotation)=>add(new T.SphereGeometry(1,w<.021?6:18,w<.021?4:12).scale(w,h,d),color,x,y,z,finish,rotation);
  const pipe=(points,r,col,finish)=>{
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    add(new T.TubeGeometry(curve,Math.max(8,points.length*(points.length===9?1:5)),r,12,false),col,0,0,0,finish);
  };
  const box=(x,y,z,w,h,d,r,col,finish,rot)=>{
    const half=[w/2,h/2,d/2],steps=r>.15?5:3;
    for(let i=0;i<6;i++)add(geometry(i,half,r,steps,1),col,x,y,z,finish,rot);
  };
  const lavender=0xb39ce2, dark=0x74599f, gold=0xf7b357;
  // Protective caps and pressed metal buttons.
  for(const i of signs)for(const j of signs)for(const k of signs){
    dot(.836*i,.59*j,.44*k,.05,.05,.029,gold,'brass');
    dot(.836*i,.59*j,.437*k,.06,.06,.01,0x9363a2);
    box(.878*i,.628*j,.206*k,.52,.52,.467,.222,lavender);
  }
  // Continuous piped zip. Its straight runs meet the rounded caps tangentially.
  for(const i of signs){
    box(0,i*.85,0,1.82,.032,.162,.012,dark);
    box(i*1.1,0,0,.032,1.32,.162,.012,dark);
    for(const j of signs){
      const z=.063*j;
      pipe([[-.91,.863*i,z],[.91,.863*i,z]],.024,lavender);
      pipe([[1.113*i,-.66,z],[1.113*i,.66,z]],.024,lavender);
    }
    for(const j of signs){
      const bend=(q,r,z)=>[i*(.905+r*Math.cos(q)),j*(.655+r*Math.sin(q)),z];
      const points=Array.from({length:9},(_,i)=>i*Math.PI/16);
      for(const k of signs)pipe(points.map(q=>bend(q,.208,.063*k)),.024,lavender);
      for(const k of signs)pipe(points.map(q=>bend(q,.187,.019*k)),.023,dark);
      for(let k=1;k<7;k++)dot(...bend(k*Math.PI/14,.21,0),.015,.015,.035,0xf3c67c,'brass');
    }
    for(let k=-16;k<=16;k++)dot(.052*k,.866*i,0,.017,.011,.038,0xf3c67c,'brass');
    for(let k=-12;k<=12;k++)dot(1.116*i,.052*k,0,.011,.017,.038,0xf3c67c,'brass');
    box(.472*i,.886,0,.283,.11,.273,.053,gold,'brass');
    box(.472*i,.959,0,.174,.186,.186,.055,dark);
    dot(.472*i,.958,.094,.043,.043,.017,gold,'brass');
    box(.665*i,-.878,0,.24,.125,.283,.056,lavender);
    box(1.115*i,.382,0,.096,.263,.267,.045,gold,'brass');
    box(1.16*i,.404,0,.046,.128,.156,.022,0xffde8a,'brass');
  }
  const handle=[[-.47,.952,0],[-.457,1.088,0],[-.355,1.167,0],[0,1.197,0],[.355,1.167,0],[.457,1.088,0],[.47,.952,0]];
  pipe(handle,.083,lavender);
  const curve=new T.CatmullRomCurve3(handle.map(p=>V(...p)));
  for(const i of signs)for(let k=0;k<22;k++){
    const p=curve.getPointAt(.091+k*.039),t=curve.getTangentAt(.091+k*.039);
    dot(p.x,p.y,.082*i,.017,.005,.004,0xf9e4dc,'leather',[0,0,Math.atan2(t.y,t.x)]);
  }
  // A brass ring, a short two-bead chain and Mocha's enameled paw tag.
  dot(.857,.596,.464,.05,.05,.034,gold,'brass');
  add(new T.TorusGeometry(.119,.018,8,32),gold,.952,.529,.449,'brass',[0,.22,0]);
  pipe([[.979,.414,.456],[1.003,.335,.465],[1.02,.275,.47]],.012,0xe59954,'brass');
  dot(.99,.377,.462,.041,.041,.041,0xffb29b,'enamel');
  dot(1.004,.308,.466,.036,.036,.036,gold,'brass');
  const paw=(x,y,z,w,h,d,c)=>dot(1.036+x*.967-y*.118,.118+y+x*.118,.465+z-x*.267,w,h,d,c,'enamel',[0,.27,.118]);
  paw(0,0,0,.182,.185,.066,gold);
  paw(0,0,.019,.167,.17,.065,0xfff1e3);
  paw(0,-.032,.077,.083,.064,.031,0xff928a);

  for(const i of signs){
    paw(.043*i,.083,.072,.027,.036,.025,0xff928a);
    paw(.108*i,.032,.061,.025,.034,.024,0xff928a);
  }
  for(const [name,{positions,normals,colors,indices}] of Object.entries(batches)){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({...finishes[name],vertexColors:true}));
    mesh.name=name;details.add(mesh);
  }
}

// A light, baked contact pass. The shadows vanish with the hardware during unfold.
// Sampling in model space keeps them stationary while the UVs slide underneath.
function addContact(group){
  const positions=[],colors=[],indices=[];
  const falloff=(d,r)=>Math.exp(-((d/r)**2));
  for(let i=0;i<6;i++){
    const g=geometry(i,halves,radius,6,24);
    const {position:p,normal:n}=g.attributes,offset=positions.length/3;
    for(let j=0;j<p.count;j++){
      const x=Math.abs(p.getX(j)), y=Math.abs(p.getY(j)), z=Math.abs(p.getZ(j));
      const top=p.getY(j)>0;
      const cap=Math.hypot(Math.max(0,.842-x),Math.max(0,.592-y),Math.max(0,.193-z));
      let a=.14*falloff(cap-.149,.055);
      if(i>1){
        a+=.36*falloff(z,.105);
        if(i<4)a+=.28*falloff(x-(top?.472:.665),.215)*falloff(z,.208);
        else a+=.2*falloff(p.getY(j)-.382,.19)*falloff(z,.22);
      }
      if(i===0||i===5)a+=.31*falloff(p.getX(j)-1.04,.161)*falloff(p.getY(j)-.087,.183)*falloff(p.getZ(j)-.397,.08);
      colors.push(.103,.046,.116,Math.min(a,.51));
      positions.push(p.getX(j)+n.getX(j)*.001,p.getY(j)+n.getY(j)*.001,p.getZ(j)+n.getZ(j)*.001);
    }
    for(const j of g.index.array)indices.push(j+offset);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));geo.setIndex(indices);
  group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})));
}
