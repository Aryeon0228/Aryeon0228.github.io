// Original miniature travel decals. Draw every motif in panel space, then print it
// into the actual UV atlas. A point in the illustration has just one texture address.
import { panels } from './uv-panels.mjs?v=30f2fa6c5c02';

const paper = '#fffcf6', ink = '#483337', gold = '#ffbd45';

function painter(c) {
  c.lineJoin = c.lineCap = 'round';
  function paint(p,fill,stroke,w=1){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function path(d,...colors){paint(new Path2D(d),...colors)}
  function oval(x,y,a,b,...colors){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,Math.PI*2);paint(p,...colors);
  }
  function box(x,y,w,h,r,...colors){
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...colors);
  }
  function at(x,y,scale,turn,draw){
    c.save();c.translate(x,y);c.rotate(turn);c.scale(scale,scale);draw();c.restore();
  }
  function gradient(start,end,...colors){
    const g=c.createLinearGradient(0,start,0,end);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function sparkle(x,y,s,col,angle=0){
    at(x,y,s/12,angle,()=>path('M0 -13 Q2 -2 10 0 Q2 2 0 13 Q-2 2 -10 0 Q-2 -2 0 -13Z',col));
  }
  function star(x,y,s,angle=0){
    at(x,y,s/20,angle,()=>{
      path('M-6 -10 Q0 -25 6 -10 L13 -9 Q25 -8 14 2 L12 5 L14 13 Q15 22 0 14 Q-15 22 -14 13 L-12 5 L-14 2 Q-25 -8 -13 -9Z',gradient(-19,19,'#ffed88','#ffcb4b','#fc9541'),'#e48139',2.5);
      path('M-2 -9 L0 -13',null,paper,3);
    });
  }
  function saturn(){
    oval(1,4,62,19,'#563e5036');
    oval(0,3,39,39,'#563e5036');
    oval(0,0,61,17,null,paper,12);
    oval(0,0,37,37,paper,paper,11);
    oval(0,0,58,14,null,'#f59155',9);
    oval(0,0,37,37,gradient(-38,37,'#afa5f3','#8171ca','#6155a8'));
    path('M-33 -12 Q-19 -27 -5 -19 T31 -15',null,'#d0bef9',7);
    path('M-24 25 Q-7 21 13 26',null,'#8c78da',6);
    path('M-56 -3 C-85 18 80 26 57 -3',null,'#f18f58',11);
    path('M-56 -5 C-85 16 80 24 57 -5',null,'#ffda74',7);
    sparkle(-17,-16,9,paper);
    oval(10,-7,3,3,paper);
  }
  function astronaut(){
    const suit='M-63 72 C-102 71 -122 53 -106 34 Q-98 25 -88 40 L-74 48 C-100 34 -102 -25 -82 -45 L-80 -88 Q-79 -108 -59 -98 L-33 -83 Q5 -97 40 -80 L62 -94 Q81 -107 81 -81 L82 -40 Q111 25 60 54 L55 80 Q64 101 36 99 L-28 99 Q-53 108 -56 83Z';
    at(0,4,1,0,()=>path(suit,'#7654714d','#76547138',14));
    path(suit,paper,paper,13);
    // Tail and little boots.
    path('M-40 63 Q-92 73 -99 43',null,'#675061',23);
    path('M-40 63 Q-92 73 -99 43',null,'#f09052',17);
    path('M-68 56 L-72 71 M-83 51 L-91 63',null,'#fcf3df',7);
    path('M-48 46 Q-61 57 -48 85 L47 85 Q64 61 45 44Z','#a89ae0','#695286',4);
    for(const x of [-34,34]){
      oval(x,84,19,14,'#9581cd','#695286',4);
      oval(x,81,17,9,paper);
      oval(x,82,7,5,'#fa9585');
    }
    star(0,68,36,.06);
    // Visor with a wide periwinkle rubber seal.
    oval(0,-10,91,77,gradient(-72,64,'#e9e3ff','#b9a6f1','#9184d4'),'#625181',4.5);
    oval(1,-14,83,65,gradient(-80,50,'#79c8e4','#b6eef7','#ecfaff'),'#6f65ad',3);
    for(const x of [-86,86]){
      box(x-12,-31,24,48,11,'#afa3ec','#675287',4);
      box(x-8,-26,16,28,8,'#e1d8ff');
    }
    // Mocha's asymmetrical marmalade and cocoa markings.
    const head='M-71 -45 Q-73 -81 -69 -91 Q-64 -102 -35 -69 Q-3 -83 35 -69 Q65 -101 71 -88 Q75 -79 71 -42 Q85 -15 77 12 Q67 45 -1 46 Q-73 44 -78 10 Q-84 -17 -71 -45Z';
    path(head,gradient(-64,44,'#fffef3','#fff7de','#ffe4ca'));
    c.save();c.clip(new Path2D(head));
    path('M-86 -21 Q-7 -24 -11 -61 Q-10 -81 -52 -95 L-92 -109Z',gradient(-91,-22,'#ffbb65','#f39454'));
    path('M11 -80 Q7 -41 82 -28 L91 -93Z','#70606a');
    path('M53 -10 Q70 -9 72 7',null,'#f8ba96',5);
    c.restore();
    path(head,null,'#654650',4.5);
    path('M-64 -60 L-63 -86 L-44 -68 Q-56 -68 -64 -60 M46 -67 L64 -83 L64 -58 Q55 -66 46 -67','#ff968a');
    for(const i of [-1,1]){
      at(34*i,-13,1,0,()=>{
        oval(0,0,8.4,9.3,ink);oval(-2.9,-3.4,2.8,2.8,'#fff9ee');
        oval(8*i,17,12,6,'#fa9687');oval(6*i,15,3,1.7,'#ffc0ad');
      });
      for(const j of [0,1])path('M'+55*i+' '+(-5+11*j)+' l'+(14*i)+' '+(-4+7*j),null,'#7d544e',3.5);
      oval(40*i,56,15,13,'#fff4e3','#6c5274',3.5);
      path('M'+40*i+' 64 v4',null,'#cca3a8',2);
    }
    path('M-10 1 Q-3 7 0 -3 Q3 7 10 1',null,ink,3.8);
    oval(0,-4,4.2,3.2,ink);
    path('M-82 -40 L-77 -49 M-83 -28 L-83 -29',null,'#fffdf7',6);
  }
  function postcard(){
    box(-128,-74,256,154,12,'#71546548');
    box(-128,-78,256,154,12,'#fffef7');
    box(-120,-70,240,138,8,gradient(-70,75,'#7768bd','#9c8bde','#e8b3e1'));
    c.save();const clip=new Path2D();clip.roundRect(-120,-70,240,138,8);c.clip(clip);
    for(const [x,y,r] of [[-34,-17,10],[2,-52,8],[90,-24,5],[-90,-42,7],[40,17,6],[-65,23,7]])sparkle(x,y,r,paper);
    for(let i=0;i<14;i++)oval(110*Math.cos(i*9),54*Math.sin(i*4),2,2,'#ffeec9');
    at(-79,-12,.46,-.4,saturn);
    oval(-68,112,138,75,'#fff5db');oval(-80,51,19,5,'#ecc5b6');oval(-29,64,30,9,'#e4b5b7');
    oval(129,86,97,59,'#b99afb');oval(96,61,18,6,'#947de0');
    at(19,-5,1,.64,()=>{
      path('M-10 24 Q-12 50 0 68 Q12 50 10 24','#ffd465');
      path('M-4 27 L0 46 L4 27',paper);
      path('M-19 -2 Q-37 10 -34 38 L-10 23 H10 L34 38 Q37 10 19 -2','#ff827e');
      path('M-14 28 Q-31 -18 0 -58 Q31 -18 14 28Z',paper);
      path('M-14 -31 Q-10 -45 0 -58 Q10 -45 14 -31Z','#ff9087');
      oval(0,-6,12,12,'#78d6e4','#7166bc',5);
      oval(-2,-10,4,3,paper);
    });c.restore();
    at(108,-58,.85,.24,()=>{oval(0,0,23,23,paper);star(0,0,21)});
  }
  function print(id,w,h){
    box(-2,-2,w+4,h+4,0,gradient(0,h,'#fff4da','#ffe9cf','#ffdfb9'));
    // Soft embossed seam, then a dashed saddle stitch.
    box(22,22,w-44,h-44,26,null,'#c58d643e',3);
    box(22,24,w-44,h-44,26,null,'#fff9e2b3',2);
    c.save();c.setLineDash([6,6]);box(30,30,w-60,h-60,21,null,'#cfa78b',1.85);c.restore();
    if(id===0){
      at(177,177,1,-.105,astronaut);
      at(308,82,.79,-.34,saturn);
      for(const [x,y,s,col] of [[72,98,13,gold],[56,120,7,'#af9bdf'],[65,183,7,gold],[264,266,13,'#ae90d6'],[288,248,6,gold],[350,131,10,gold],[97,268,7,'#e79382']])sparkle(x,y,s,col,.08);
    }else if(id===1){
      at(213,170,1.02,-.13,postcard);
      at(331,247,1,.15,()=>{star(0,0,23);star(29,-29,14)});
      sparkle(103,83,16,'#e7a04e');
    }else if(id===2||id===3){
      for(const y of [42,h-42])for(const x of [w*.28,w*.72])sparkle(x,y,8,'#daaf78');
    }else{
      for(const [x,y] of [[46,104],[114,227]])sparkle(x,y,11,'#d89b52');
      for(const [x,y] of [[46,120],[114,211]])oval(x,y,3,3,'#b9a8e7');
      for(const x of [45,116])for(const y of [137,168,195])sparkle(x,y,y===168?9:5,y===168?'#af98dd':'#ffa975');
    }
  }
  return {print,astronaut,saturn,postcard,star:()=>star(0,0,70)};
}

export function drawDecal(ctx,id){
  ctx.save();painter(ctx)[id]();ctx.restore();
}

export function drawCase(ctx){
  ctx.save();
  ctx.scale(ctx.canvas.width/1024,ctx.canvas.height/1024);
  ctx.fillStyle='#242637';ctx.fillRect(0,0,1024,1024);
  const {print}=painter(ctx);
  panels.forEach(({u,v,du,dv,w,h},id)=>{
    ctx.save();ctx.translate(u*1024,(1-v-dv)*1024);ctx.scale(du*1024/(w*200),dv*1024/(h*200));
    print(id,w*200,h*200);ctx.restore();
  });
  ctx.restore();
}
