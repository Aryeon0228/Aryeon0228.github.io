import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../home-horizon.js', import.meta.url), 'utf8');
function harness({enabled=true, fail=false, meadow=false, guestbookBottom=null}={}) {
  const window=new EventTarget(), document=new EventTarget(), canvas=new EventTarget();
  const timers=new Map(), meadowFrames=[], brushes=[];
  const frames=new Map(), meshes=[], groups=[], classes=new Set();
  let seq=0, created=0, draws=0, ratio=0, contactBottom=400, change;
  class Vector3 {
    constructor(x=0,y=0,z=0) { this.set(x,y,z); }
    set(x,y,z) { Object.assign(this,{x,y,z}); return this; }
    copy(v) { return this.set(v.x,v.y,v.z); }
    normalize() { return this; }
  }
  class Colour {
    constructor(value) { this.set(value); }
    set(value) { this.value=value; return this; }
    setHex(value) { this.value=value; return this; }
  }
  const THREE={Vector3,Vector2:Vector3,Color:Colour,
    AdditiveBlending:'additive', NormalBlending:'normal', BackSide:'back',
    WebGLRenderer:class {
      constructor() { created++; if(fail) throw Error('WebGL unavailable'); }
      setClearColor() {} getPixelRatio(){return ratio;} setPixelRatio(v) { ratio=v; } setSize() {} dispose() {}
      render() { draws++; }
    },
    Scene:class { add() {} },
    Group:class { position=new Vector3(); rotation={}; scale={setScalar(v){this.value=v;}}; children=[];
      userData={}; visible=true;
      constructor(){groups.push(this);} add(...items){this.children.push(...items);}},
    BoxGeometry:class {}, CylinderGeometry:class {}, PlaneGeometry:class {},
    // The station tints itself by day, so colours must behave like THREE.Color.
    MeshStandardMaterial:class {constructor(o){Object.assign(this,o);this.color=new Colour(o?.color);this.emissive=new Colour(o?.emissive);}},
    MeshBasicMaterial:class {constructor(o){Object.assign(this,o);this.color=new Colour(o?.color);}},
    HemisphereLight:class {}, DirectionalLight:class {position=new Vector3();},
    OrthographicCamera:class { position=new Vector3(); updateProjectionMatrix() {} },
    SphereGeometry:class {}, ShaderMaterial:class { constructor(o) { Object.assign(this,o); } },
    Mesh:class { position=new Vector3(); rotation={}; scale={setScalar(v){ this.value=v; }};
      userData={}; visible=true;
      constructor(g,m) { this.material=m; meshes.push(this); }
    }
  };
  canvas.style={};
  const contact={getBoundingClientRect:()=>({bottom:contactBottom})};
  const guestbook=guestbookBottom===null ? null : {getBoundingClientRect:()=>({bottom:guestbookBottom})};
  const about={offsetHeight:800,querySelector:selector=>selector==='.contact-links'?contact:null};
  const elements=new Map([['about',about],['planet-horizon',canvas],['guestbook',guestbook]]);
  const landing={offsetHeight:300,classList:{add:v=>classes.add(v),remove:v=>classes.delete(v)}};
  Object.assign(window,{THREE,innerWidth:1200,innerHeight:800,devicePixelRatio:3,scrollY:0,
    penumbraPlanetShaders:{bodyVertex:'',bodyFragment:'max(lum,0.)',atmosphereVertex:'',atmosphereFragment:''},
    penumbraMotion:{enabled,subscribe(fn){change=fn;}}
  });
  if(meadow) window.createPenumbraMeadow=(T,renderer,scene)=>({
    brush(from,to){brushes.push([from.x,to.x]);},
    update(value){meadowFrames.push(value);},render(camera){renderer.render(scene,camera);}
  });
  Object.assign(document,{hidden:false,body:{},documentElement:{scrollHeight:10000,dataset:{}},
    getElementById:id=>elements.get(id)??null,querySelector:()=>landing});
  vm.runInNewContext(source,{window,document,performance:{now:()=>1000},
    getComputedStyle:()=>({getPropertyValue:()=>''}),
    setTimeout(fn){timers.set(++seq,fn);return seq;},clearTimeout(id){timers.delete(id);},MutationObserver:class {observe(){}},
    requestAnimationFrame(fn){frames.set(++seq,fn);return seq;},cancelAnimationFrame(id){frames.delete(id);}});
  return {THREE,window,document,canvas,frames,timers,meadowFrames,brushes,meshes,groups,classes,created:()=>created,draws:()=>draws,ratio:()=>ratio,
    flush(){for(const [id,fn] of [...frames]){frames.delete(id);fn();}},
    scroll(y){window.scrollY=y;window.dispatchEvent(new Event('scroll'));},
    contact(v){contactBottom=v;},motion(v){change(v);}};
}
test('allocates no renderer before the final section; batches scroll without an idle loop',()=>{
  const h=harness(); h.flush(); assert.equal(h.created(),0);
  h.scroll(8500); h.scroll(8600); assert.equal(h.frames.size,1); h.flush();
  assert.equal(h.created(),1); assert.equal(h.draws(),1); assert.equal(h.frames.size,0);
  assert.equal(h.ratio(),1.5);
  h.scroll(0); h.flush(); assert.equal(h.canvas.style.opacity,'0'); assert.equal(h.draws(),1);
});
test('approach enlarges the same sphere and reverses deterministically; its outer rim clears contact copy',()=>{
  const h=harness(); h.scroll(8400); h.flush(); const early=h.meshes[0].scale.value;
  const earlyDetail=h.meshes[0].material.uniforms.uGround.value;
  assert.ok(earlyDetail<.1);
  h.contact(730); h.scroll(9200); h.flush();
  const globe=h.meshes[0], atmo=h.meshes[1], radius=globe.scale.value;
  assert.ok(radius>early);
  const top=400-globe.position.y-atmo.material.uniforms.uRs.value;
  assert.ok(top>=778-.001);
  assert.ok(atmo.material.uniforms.uRp.value>radius);
  assert.ok(atmo.material.uniforms.uRp.value<atmo.material.uniforms.uRs.value);
  const edgeDrop=radius-Math.sqrt(radius*radius-600*600);
  assert.ok(edgeDrop<25, "The visible horizon should read as a much larger planet");
  assert.equal(globe.material.uniforms.uGround.value,1);
  h.scroll(8400); h.flush(); assert.equal(globe.scale.value,early);
  assert.equal(globe.material.uniforms.uGround.value,earlyDetail);
});
test('the horizon and observatory clear the guestbook below the contact links',()=>{
  const guestbookBottom=680;
  const h=harness({guestbookBottom});
  h.contact(240); h.scroll(9200); h.flush();
  const [globe,atmosphere]=h.meshes, [station]=h.groups;
  const middle=h.window.innerHeight/2;
  const rimTop=middle-globe.position.y-atmosphere.material.uniforms.uRs.value;
  assert.ok(rimTop>=guestbookBottom+48-.001);
  assert.ok(station.visible);
  assert.ok(middle-station.position.y-26*station.scale.value>guestbookBottom+48);
});
// Reduced motion keeps the artwork and drops the animation: the arrival is painted
// straight to its finished state in one frame, with nothing queued after it.
test('motion off paints the arrival in one frame; hidden tabs do not render and mobile caps resolution',()=>{
  const h=harness({enabled:false}); h.scroll(9200); h.flush();
  assert.equal(h.created(),1); assert.equal(h.draws(),1);
  assert.ok(h.classes.has('has-planet-renderer'));
  assert.equal(h.frames.size,0);
  h.window.innerWidth=390; h.motion(true); h.flush(); assert.equal(h.ratio(),1);
  h.document.hidden=true; h.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(h.frames.size,0);
  const draws=h.draws(); h.scroll(9000); assert.equal(h.draws(),draws);
  h.document.hidden=false; h.document.dispatchEvent(new Event('visibilitychange')); h.flush();
  assert.equal(h.draws(),draws+1);
});
test('WebGL failure keeps the fallback and does not repeatedly allocate renderers',()=>{
  const h=harness({fail:true}); h.scroll(9200); h.flush();
  h.scroll(9100); h.flush(); assert.equal(h.created(),1);
  assert.equal(h.classes.has('has-planet-renderer'),false);
  assert.equal(h.canvas.style.opacity,'0');
});

test('observatory appears only on approach and stays below the contact copy',()=>{
  const h=harness(); h.contact(730); h.scroll(8400); h.flush();
  assert.equal(h.groups[0].visible,false);
  h.scroll(9200); h.flush();
  assert.equal(h.groups.length,1, "Path lamps are removed");
  const station=h.groups[0];
  assert.equal(station.visible,true);
  assert.ok(station.rotation.x<=.09, "Keep the observation angle near grass level");
  assert.equal(station.rotation.z,0);
  // Allow the entire dome (26 local units) above its foot, not just its anchor.
  const stationTop=400-station.position.y-26*station.scale.value;
  assert.ok(stationTop>730+48);
  h.scroll(8400); h.flush(); assert.equal(station.visible,false);
});

test('breeze runs only over the visible meadow and stops offscreen, hidden, or with motion off',()=>{
  const h=harness({meadow:true});h.flush();assert.equal(h.timers.size,0);
  h.scroll(9200);h.flush();assert.equal(h.timers.size,1);
  assert.equal(h.meadowFrames.at(-1).reveal,1);
  h.scroll(0);h.flush();assert.equal(h.timers.size,0);
  h.scroll(9200);h.flush();h.motion(false);assert.equal(h.timers.size,0);h.flush();
  h.motion(true);h.flush();assert.equal(h.timers.size,1);
  h.document.hidden=true;h.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(h.timers.size,0);assert.equal(h.frames.size,0);
});

test('brush strokes follow the visible meadow frame, without touch or motion-off input',()=>{
  const h=harness({meadow:true});
  function move(x,y,type='mouse'){
    h.window.dispatchEvent(Object.assign(new Event('pointermove'),{clientX:x,clientY:y,pointerType:type}));
  }
  h.scroll(9200); h.flush();
  move(200,100);move(300,100);
  move(100,700,'touch');move(500,700,'touch');
  h.scroll(9200); h.flush();
  assert.deepEqual(h.brushes,[]);
  move(220,700);move(240,700);move(360,700);
  assert.equal(h.frames.size,0,'mouse input reuses the breeze timer');
  h.scroll(9200);h.flush();
  assert.deepEqual(h.brushes,[[220,360]]);
  move(210,700);h.scroll(9200);h.flush();
  assert.deepEqual(h.brushes.at(-1),[360,210]);
  h.motion(false);h.flush();move(120,700);move(460,700);
  h.motion(true);h.flush();move(440,700);h.scroll(9200);h.flush();
  assert.equal(h.brushes.length,2,'resume starts a fresh stroke');
  h.scroll(0);h.flush();move(330,700);move(120,700);h.scroll(9200);h.flush();
  assert.equal(h.brushes.length,2,'no stale stroke after leaving the meadow');
});

// initialise() catches its own errors so the page can fall back when WebGL is missing.
// That also hides a stale mock: one absent class reads as "WebGL unavailable" and every
// assertion about the scene quietly stops testing anything. Name the gap instead.
test('the fake THREE covers every member the module uses',()=>{
  const {THREE}=harness();
  const used=[...new Set(source.match(/\bT\.[A-Z][A-Za-z0-9_]*/g)||[])].map(ref=>ref.slice(2));
  assert.ok(used.length>10, 'expected to find the module’s THREE usage');
  const missing=used.filter(name=>!(name in THREE));
  assert.deepEqual(missing,[], `add these to the THREE mock above: ${missing.join(', ')}`);
});
