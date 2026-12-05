// 홈 히어로 장면과 공개 메뉴. index.html 안에 인라인으로 102KB가 박혀 있던 것을
// 떼어냈다. 인라인은 캐시되지 않아 방문할 때마다 다시 받고, 파싱도 막는다.
// vendor/three/three.home.min.js 가 먼저 실행되어야 한다 — 둘 다 defer 이므로
// 문서에 적힌 순서대로 실행된다.
/* Accessible disclosure menu and section location indicator. */
(function(){
  const header=document.querySelector('.site-header');
  if(!header)return;
  const toggle=header.querySelector('.menu-toggle');
  const panel=header.querySelector('.site-links');
  const label=toggle.querySelector('.menu-toggle-label');
  const mobile=window.matchMedia('(max-width:1399px)');
  const links=Array.from(panel.querySelectorAll('[data-section]'));
  const sections=links.map(link=>document.getElementById(link.dataset.section));
  const locationLinks=Array.from(header.querySelectorAll('[data-section]'));
  const location=header.querySelector('.nav-location');
  location.hidden=false;
  function setOpen(open){
    open=mobile.matches && open;
    header.classList.toggle('menu-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    label.textContent=open?'닫기':'메뉴';
    panel.hidden=mobile.matches && !open;
  }
  toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
  header.addEventListener('click',event=>{if(event.target.closest('a'))setOpen(false);});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
      setOpen(false);toggle.focus();
    }
  });
  document.addEventListener('click',event=>{if(!header.contains(event.target))setOpen(false);});
  header.addEventListener('focusout',()=>{
    requestAnimationFrame(()=>{if(!header.contains(document.activeElement))setOpen(false);});
  });
  mobile.addEventListener('change',()=>setOpen(false));
  setOpen(false);
  let pending=false;
  function updateLocation(){
    pending=false;
    const threshold=header.getBoundingClientRect().height+110;
    let active=-1;
    sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=threshold)active=i;});
    const activeId=active>=0 ? links[active].dataset.section : null;
    location.textContent=activeId ? ({career:'Career',lab:'Lab',research:'Research',education:'Education',awards:'Awards',about:'Contact'}[activeId]) : 'Lab';
    location.href='#'+(activeId || 'lab');
    if(activeId)location.setAttribute('aria-current','location');
    else location.removeAttribute('aria-current');
    locationLinks.forEach(link=>{
      if(link.dataset.section===activeId)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(updateLocation);}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('load',schedule);
  updateLocation();
})();

// A local, short-lived meteor cursor; no animation loop runs when the tail is gone.
(function(){
  "use strict";
  var hero=document.querySelector('.hero');
  var trailCanvas=document.getElementById('meteor-trail');
  var ctx=trailCanvas.getContext('2d');
  if(!ctx) return;
  var finePointer=window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  var motion=window.penumbraMotion;
  var points=[], dust=[], head=null, frameId=0, width=0, height=0, pixelRatio=1;
  var lifetime=360, previous=null, dustDistance=0;
  var meteorDay=document.documentElement.dataset.theme==='day';
  window.addEventListener('penumbra-theme-change',function(){
    meteorDay=document.documentElement.dataset.theme==='day';
    clearMeteor();
  });

  function clearMeteor(){
    if(frameId) cancelAnimationFrame(frameId);
    frameId=0; points=[]; dust=[]; head=null; previous=null; dustDistance=0;
    ctx.clearRect(0,0,width,height);
    hero.classList.remove('meteor-active');
  }
  function sizeMeteor(){
    var w=hero.clientWidth,h=hero.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
    if(w===width && h===height && dpr===pixelRatio) return;
    clearMeteor(); width=w; height=h; pixelRatio=dpr;
    trailCanvas.width=Math.round(w*dpr); trailCanvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function drawMeteor(now){
    frameId=0;
    ctx.clearRect(0,0,width,height);
    points=points.filter(function(point){ return now-point.t<lifetime; });
    dust=dust.filter(function(particle){ return now-particle.t<particle.life; });
    ctx.lineCap='round'; ctx.lineJoin='round';
    // A tapered silver filament follows the actual pointer path.
    for(var i=1;i<points.length;i++){
      var a=points[i-1],b=points[i];
      var fade=Math.pow(Math.max(0,1-(now-b.t)/lifetime),1.8);
      ctx.strokeStyle=(meteorDay ? 'rgba(56,61,67,' : 'rgba(232,232,232,')+(fade*0.60)+')';
      ctx.lineWidth=0.25+fade*(0.55+b.speed*0.42);
      ctx.shadowColor=meteorDay ? 'rgba(82,88,95,.18)' : 'rgba(245,245,245,.40)'; ctx.shadowBlur=4*fade;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    }
    ctx.shadowBlur=0;
    dust.forEach(function(particle){
      var age=(now-particle.t)/particle.life,fade=Math.pow(1-age,1.6);
      ctx.fillStyle=(meteorDay ? 'rgba(69,75,83,' : 'rgba(240,240,240,')+(fade*0.62)+')';
      ctx.fillRect(particle.x+particle.vx*age,particle.y+particle.vy*age,particle.size,particle.size);
    });
    if(head){
      var glow=ctx.createRadialGradient(head.x,head.y,0,head.x,head.y,6);
      glow.addColorStop(0,meteorDay ? 'rgba(42,47,54,.72)' : 'rgba(255,255,255,.90)');
      glow.addColorStop(0.22,meteorDay ? 'rgba(72,79,88,.16)' : 'rgba(248,248,248,.35)');
      glow.addColorStop(1,meteorDay ? 'rgba(72,79,88,0)' : 'rgba(248,248,248,0)');
      ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(head.x,head.y,6,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=meteorDay ? 'rgba(42,47,54,.90)' : 'rgba(255,255,255,.95)';
      ctx.beginPath(); ctx.arc(head.x,head.y,1.15,0,Math.PI*2); ctx.fill();
    }
    if(points.length || dust.length) frameId=requestAnimationFrame(drawMeteor);
  }
  function moveMeteor(e){
    if(e.pointerType!=='mouse' || !finePointer.matches || !motion.enabled || document.hidden){
      clearMeteor(); return;
    }
    var rect=hero.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    if(x<0 || y<0 || x>width || y>height || e.target.closest('.rack')){
      clearMeteor(); return;
    }
    var now=performance.now(),dx=previous ? x-previous.x : 0,dy=previous ? y-previous.y : 0;
    var distance=Math.hypot(dx,dy);
    if(previous && (now-previous.t>120 || distance>220)){
      points=[]; dust=[]; previous=null; distance=0;
    }
    var speed=previous ? Math.min(distance/Math.max(8,now-previous.t),2) : 0;
    head={x:x,y:y};
    if(distance>0.8 || !previous){
      points.push({x:x,y:y,t:now,speed:speed});
      // Keep a modest maximum tail length even with high-frequency pointer events.
      var length=0,limit=65+speed*65;
      for(var j=points.length-1;j>0;j--){
        length+=Math.hypot(points[j].x-points[j-1].x,points[j].y-points[j-1].y);
        if(length>limit){ points.splice(0,j); break; }
      }
      if(points.length>64) points.splice(0,points.length-64);
      dustDistance+=distance;
      if(dustDistance>11 && speed>0.20){
        dustDistance=0;
        var ux=dx/Math.max(distance,1),uy=dy/Math.max(distance,1);
        for(var spark=0;spark<2+(speed>1 ? 1 : 0);spark++){
          var spread=(Math.random()-.5)*30,lag=7+Math.random()*16;
          var drift=15+Math.random()*26+speed*7;
          dust.push({x:x-ux*lag,y:y-uy*lag,t:now,life:450+Math.random()*320,
            vx:-ux*drift-uy*spread,vy:-uy*drift+ux*spread,
            size:Math.random()<.22 ? 1.3 : .65+Math.random()*.4});
        }
        if(dust.length>64) dust.splice(0,dust.length-64);
      }
      previous={x:x,y:y,t:now};
    }
    hero.classList.add('meteor-active');
    if(!frameId) frameId=requestAnimationFrame(drawMeteor);
  }
  hero.addEventListener('pointermove',moveMeteor,{passive:true});
  hero.addEventListener('pointerenter',moveMeteor,{passive:true});
  hero.addEventListener('pointerleave',clearMeteor,{passive:true});
  hero.addEventListener('pointercancel',clearMeteor,{passive:true});
  window.addEventListener('blur',clearMeteor);
  window.addEventListener('scroll',clearMeteor,{passive:true});
  window.addEventListener('keydown',clearMeteor);
  document.addEventListener('visibilitychange',clearMeteor);
  if(finePointer.addEventListener) finePointer.addEventListener('change',clearMeteor);
  motion.subscribe(clearMeteor);
  window.addEventListener('resize',sizeMeteor);
  if('ResizeObserver' in window) new ResizeObserver(sizeMeteor).observe(hero);
  sizeMeteor();
})();

(function(){
  "use strict";
  var canvas = document.getElementById('gl');
  function showSceneFallback(message){
    canvas.style.display='none';
    document.querySelector('.hero').classList.remove('has-planet-renderer');
    var status=document.getElementById('scene-status');
    status.textContent=message;
    status.hidden=false;
    document.querySelector('.tele').hidden=true;
  }
  if(typeof THREE === 'undefined'){ showSceneFallback('3D 화면을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 새로고침해 주세요.'); return; }

  var renderer, sceneReady=false;
  try{
    renderer = new THREE.WebGLRenderer({ canvas:canvas, antialias:true, alpha:false });
    // 이 장면은 r128에서 선형 출력을 전제로 색을 맞춰 두었다. r152부터
    // 출력 색공간 기본값이 sRGB로 바뀌었으므로 명시적으로 되돌린다.
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    // 판에 박아 두면 번들을 올릴 때마다 어긋난다. 실제 값을 읽어 쓴다.
    var engLabel = document.getElementById('t-eng');
    if(engLabel) engLabel.textContent = 'THREE r' + THREE.REVISION;
  }catch(e){ showSceneFallback('3D 화면을 표시할 수 없어 기본 이미지를 보여드려요. 브라우저의 그래픽 가속 설정을 확인해 주세요.'); return; }
  var isDay=document.documentElement.dataset.theme==='day';
  var uDay={value:isDay ? 1 : 0};
  renderer.setClearColor(isDay ? 0xdce5f3 : 0x000000, 1);

  var scene  = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 6.6);

  // 행성 + 눈금테를 한 그룹에 담아 함께 이동시킨다
  var rig = new THREE.Group();
  scene.add(rig);
  // Rotate the celestial system while keeping the observation scale facing the viewer.
  var celestial = new THREE.Group();
  // It opens turned as dragged for the opening view, about 149° round an axis 57° up the screen:
  // the ring's near side sweeps down across the name and its far side arcs over the planet.
  celestial.quaternion.set(0.5204, 0.8112, -0.0244, 0.2655).normalize();
  rig.add(celestial);

  /* ---------- 천체 ---------- */
  // Turbulence, banding and the ring's opacity stay as tuned; they barely show in the crescent,
  // so the panel no longer offers them.
  var planetBaseline = { pen:0.01, sun:0.74, atmo:1, turb:0, ring:0.42, band:1 };
  // 대기 밀도는 본체 · 대기 껍질 · 고리가 모두 같은 객체를 공유한다
  var uDens = { value: planetBaseline.atmo };

  var bodyUniforms = {
    uDay:    uDay,
    uAtmo:   uDens,
    uTime:   { value: 0 },
    uLight:  { value: new THREE.Vector3(1,0,0) },
    uPen:    { value: planetBaseline.pen },
    uTurb:   { value: planetBaseline.turb },
    uBand:   { value: planetBaseline.band }
  };
  // ECLIPSE's backlight: how much of the far sun stands behind what we see.
  var uFwd = { value:0 };

  var BODY_VERT = [
    'varying vec3 vN;',
    'varying vec3 vP;',
    'varying vec3 vV;',
    'void main(){',
    '  vN = normalize(normalMatrix * normal);',
    '  vP = position;',
    '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
    '  vV = normalize(-mv.xyz);',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var BODY_FRAG = [
    "precision highp float;",
    "uniform float uTime; uniform vec3 uLight; uniform float uPen; uniform float uTurb; uniform float uBand; uniform float uAtmo; uniform float uDay;",
    "varying vec3 vN; varying vec3 vP; varying vec3 vV;",
    "mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }",
    "float hash13(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }",
    "float noise3(vec3 x){",
    "  vec3 i=floor(x),f=fract(x); f=f*f*f*(f*(f*6.0-15.0)+10.0);",
    "  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),",
    "             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);",
    "}",
    "float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise3(p); p=p*2.03+vec3(5.2,1.3,3.8); a*=.5; } return s; }",
    "void main(){",
    "  vec3 n=normalize(vN), v=normalize(vV), L=normalize(uLight);",
    // Rotate the surface independently of the rings; continuous noise advects the clouds without popping.
    "  vec3 p=normalize(vP); p.xz*=rot(uTime*.035);",
    "  float drift=uTime*.018;",
    "  vec3 flow=vec3(noise3(p*2.1+vec3(drift,3.2,7.1)),noise3(p*2.1+vec3(5.4,-drift,1.7)),noise3(p*2.1+vec3(9.3,2.6,drift*.7)))-.5;",
    "  vec3 cloudP=normalize(p+flow*.22);",
    "  float cloud=fbm(cloudP*2.4+vec3(drift*.35,0.,0.));",
    "  float warp=fbm(cloudP*5.2+cloud*2.1+vec3(0.,drift*.18,0.))-.5;",
    // Broad, asymmetric regions vary both the spacing and strength of the fine markings.
    // Sample the sphere in 3D so there is no longitude seam or pinching at the poles.
    "  float region=fbm(p*1.65+vec3(7.3,-2.8,4.1));",
    "  float polar= smoothstep(.28,.94,abs(p.y+(region-.46)*.65));",
    "  float density=smoothstep(.28,.64,region)*mix(1.,.48,polar);",
    "  float latitude=p.y+(cloud-.5)*(.20+uTurb*.75)+warp*(.10+uTurb*.26);",
    "  float spacing=mix(7.0,18.0,density);",
    "  float silk=fbm(vec3(cloudP.x*3.0,latitude*spacing,cloudP.z*3.0)+cloud*1.8);",
    "  float ribbons=sin(latitude*20.0+warp*4.5+region*6.0)*.028;",
    "  float texture=((silk-.47)*.48+ribbons)*mix(.15,1.10,density)+(cloud-.48)*.16+(region-.46)*.13;",
    "  float albedo=clamp(.70+texture*uBand*2.2,.25,.95);",
    "",
    "  float ndl=dot(n,L), mu=clamp(dot(n,v),.035,1.);",
    "  float pen=max(uPen,.012);",
    "  float daylight=smoothstep(-pen*.65,pen,ndl);",
    "  float incident=pow(max(ndl+pen*.32,0.)/(1.+pen*.32),.64);",
    "  float surface=albedo*daylight*incident;",
    "  float transmission=exp(-uAtmo*.095*(1./mu-1.));",
    "  float limb=pow(1.-mu,3.0);",
    "  float scattered=smoothstep(-.28,.58,ndl)*limb*uAtmo*.42;",
    "  float earthshine=.0035*(.65+.35*cloud)*pow(mu,.6);",
    "  float lum=surface*transmission+scattered+earthshine;",
    "  if(uDay>0.5){",
    "    float tone=smoothstep(.38,.88,albedo);",
    "    vec3 serenity=mix(vec3(.66,.75,.89),vec3(.85,.89,.97),tone);",
    // A broad sun-facing gradient keeps the matte softness; blue, never black, is the shadow floor.
    "    float softLight=smoothstep(-.30,.78,ndl);",
    "    float highlight=smoothstep(.60,.98,tone)*(.55+.45*softLight);",
    "    vec3 pearl=mix(serenity,vec3(.94,.95,.99),highlight);",
    "    vec3 shadow=mix(vec3(.66,.75,.89),vec3(.70,.79,.92),tone);",
    "    vec3 lit=mix(shadow,pearl,softLight);",
    "    lit=mix(lit,vec3(.69,.80,.98),(1.-transmission)*.32);",
    "    lit+=vec3(.68,.75,.90)*scattered*.3;",
    // A soft inner rim defines the sphere, strongest toward the sun and during backlight.
    "    float rim=pow(1.-mu,3.2);",
    "    float rimSun=smoothstep(-.35,.65,ndl);",
    "    float backlit=pow(max(dot(-L,v),0.),4.);",
    "    float rimStrength=rim*(.16+.66*rimSun+.24*backlit);",
    "    lit=mix(lit,vec3(.96,.98,1.),clamp(rimStrength,0.,.86));",
    "    gl_FragColor=vec4(lit,1.);",
    "  }else{ gl_FragColor=vec4(vec3(max(lum,0.)),1.); }",
    "}"
  ].join('\n');

  var body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 96),
    new THREE.ShaderMaterial({ uniforms:bodyUniforms, vertexShader:BODY_VERT, fragmentShader:BODY_FRAG })
  );
  celestial.add(body);

  /* Distant stars stay behind the whole planetary system, independent of dragging. */
  var starSeed=91723,starPositions=[],starSizes=[],starPhases=[],starBrightness=[];
  function starRandom(){
    starSeed=(Math.imul(starSeed,1664525)+1013904223)>>>0;
    return starSeed/4294967296;
  }
  for(var starIndex=0;starIndex<190;starIndex++){
    starPositions.push(starRandom()*2-1,starRandom()*2-1,-(22+starRandom()*48));
    var prominence=starRandom();
    starSizes.push(0.95+Math.pow(prominence,3)*1.25);
    starPhases.push(starRandom()*Math.PI*2);
    starBrightness.push(0.075+Math.pow(prominence,2)*0.45);
  }
  var starGeometry=new THREE.BufferGeometry();
  starGeometry.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
  starGeometry.setAttribute('aSize',new THREE.Float32BufferAttribute(starSizes,1));
  starGeometry.setAttribute('aPhase',new THREE.Float32BufferAttribute(starPhases,1));
  starGeometry.setAttribute('aBrightness',new THREE.Float32BufferAttribute(starBrightness,1));
  // Keep a small, crisp core in CSS pixels. Only a few stars bloom into a tiny
  // diffraction cross, on separate slow cycles; the shared clock freezes with reduced motion.
  var STAR_APPEARANCE = [
    '  float seed=fract(sin(aPhase*31.71)*43758.5453);',
    '  float cycle=fract(uTime/(24.0+seed*19.0)+aPhase*0.15915494);',
    '  vGlint=step(0.87,seed)*smoothstep(0.91,0.955,cycle)*(1.0-smoothstep(0.955,1.0,cycle));',
    '  float pulse=0.88+0.12*sin(uTime*(0.21+aPhase*0.018)+aPhase);',
    '  vBrightness=aBrightness*pulse*(1.0+vGlint*0.7);',
    '  vRadius=starSize*0.42;',
    '  vFootprint=max(2.4,starSize+1.4)+vGlint*4.0;',
    '  gl_PointSize=vFootprint*uDpr;'
  ].join('\n');
  var STAR_FRAG = [
    'precision highp float; uniform float uDay; uniform float uDpr;',
    'varying float vBrightness; varying float vGlint; varying float vRadius; varying float vFootprint;',
    'void main(){',
    '  vec2 p=(gl_PointCoord-0.5)*vFootprint;',
    '  float aa=0.4/max(uDpr,1.0);',
    '  float core=1.0-smoothstep(max(0.0,vRadius-aa),vRadius+aa,length(p));',
    '  vec2 q=abs(p);',
    '  float horizontal=(1.0-smoothstep(0.10,0.10+aa,q.y))*(1.0-smoothstep(0.35,2.4,q.x));',
    '  float vertical=(1.0-smoothstep(0.10,0.10+aa,q.x))*(1.0-smoothstep(0.35,2.4,q.y));',
    '  float light=max(core,max(horizontal,vertical)*vGlint*0.72);',
    '  vec3 ink=mix(vec3(0.88,0.92,1.0),mix(vec3(.40,.51,.70),vec3(.69,.61,.73),vGlint*.55),uDay);',
    '  gl_FragColor=vec4(ink,light*vBrightness*mix(1.0,0.82,uDay));',
    '}'
  ].join('\n');
  var starMaterial=new THREE.ShaderMaterial({
    uniforms:{uTime:bodyUniforms.uTime,uAspect:{value:1},uDpr:{value:1},uDay:uDay,uShift:{value:new THREE.Vector2()}},
    vertexShader:[
      'attribute float aSize; attribute float aPhase; attribute float aBrightness;',
      'uniform float uTime; uniform float uAspect; uniform float uDpr; uniform vec2 uShift;',
      'varying float vBrightness; varying float vGlint; varying float vRadius; varying float vFootprint;',
      'void main(){',
      // Dragging the planet slides the sky a little, nearer stars more than farther ones
      // (parallax), wrapping round the frame so the field never runs out.
      '  vec2 xy=mod(position.xy+uShift*(22.0/-position.z)+1.0,2.0)-1.0;',
      // View-aligned positions at different depths keep the sky stable on resize.
      '  vec3 p=vec3(xy*vec2(uAspect,1.0)*(-position.z)*0.286745,position.z);',
      '  gl_Position=projectionMatrix*vec4(p,1.0);',
      '  float starSize=aSize;',
      STAR_APPEARANCE,
      '}'
    ].join('\n'),
    fragmentShader:STAR_FRAG,
    transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending
  });
  var distantStars=new THREE.Points(starGeometry,starMaterial);
  distantStars.frustumCulled=false; distantStars.renderOrder=-10;
  scene.add(distantStars);

  /* ---------- 대기 ----------
     껍질을 안쪽에서 바라본다(BackSide). 실루엣에 가까울수록 광선이 대기를
     길게 통과하므로 가장자리가 밝아지고, 행성 본체가 앞을 가려 고리만 남는다.
     밤 쪽에도 아주 옅게 남겨 반그림자가 표면 너머로 이어지게 한다. */
  var ATMO_VERT = [
    'varying vec3 vMV; varying vec3 vCen;',
    'void main(){',
    '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
    '  vMV  = mv.xyz;',
    '  vCen = (modelViewMatrix * vec4(0.0,0.0,0.0,1.0)).xyz;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var ATMO_FRAG = [
    "precision highp float;",
    "uniform vec3 uLight; uniform float uDens; uniform float uRp; uniform float uRs; uniform float uDay; uniform float uFwd;",
    "varying vec3 vMV; varying vec3 vCen;",
    "float band(float x,float k){ float a=exp(-k); return max(0.,(exp(-x*k)-a)/(1.-a)); }",
    "void main(){",
    "  vec3 ray=normalize(vMV);",
    "  vec3 c=ray*dot(vCen,ray)-vCen;",
    "  float b=max(length(c),.0001);",
    "  float x=clamp((b-uRp)/max(uRs-uRp,.0001),0.,1.);",
    "  float density=band(x,20.)*.86+band(x,3.6)*.14;",
    "  float light=smoothstep(-.36,.70,dot(c/b,normalize(uLight)));",
    "  float glow=density*(.006+.994*pow(light,1.3))*uDens*.92;",
    "  // ECLIPSE: backlit, the thinnest layer scatters the hidden sun forward (Henyey-Greenstein,",
    "  // g = .76): a thin ring all round the limb, brightest where it lines up with the sun.",
    "  float mu=dot(ray,normalize(uLight));",
    "  glow+=band(x,32.)*.019/pow(1.5776-1.52*mu,1.5)*uFwd*uDens;",
    "  // Alpha stays 1: additive blending must not square the faint halo.",
    "  if(uDay>0.5){",
    "    // A bright Serenity-blue atmosphere blends toward icy white in stronger backlight.",
    "    vec3 skyGlow=mix(vec3(.65,.77,.98),vec3(.94,.97,1.),smoothstep(.12,.85,glow));",
    "    gl_FragColor=vec4(skyGlow,min(.30,glow*.34));",
    "  }else{ gl_FragColor=vec4(vec3(glow),1.); }",
    "}"
  ].join('\n');

  // The closing approach uses the same planet surface, without another hero scene.
  window.penumbraPlanetShaders = Object.freeze({ bodyVertex:BODY_VERT, bodyFragment:BODY_FRAG, atmosphereVertex:ATMO_VERT, atmosphereFragment:ATMO_FRAG });

  var ATMO_R = 1.28;
  var atmo = new THREE.Mesh(
    new THREE.SphereGeometry(ATMO_R, 64, 64),
    new THREE.ShaderMaterial({
      uniforms: {
        uLight: bodyUniforms.uLight,        // 본체와 같은 벡터를 공유
        uDens:  uDens,
        uDay:   uDay,
        uFwd:   uFwd,
        uRp:    { value: 1.0 },
        uRs:    { value: ATMO_R }
      },
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    })
  );
  atmo.renderOrder = 2;   // 고리의 먼 쪽 위, 가까운 쪽 아래에 그린다
  celestial.add(atmo);

  /* ---------- 고리 ----------
     행성이 고리 위에 그림자를 드리운다. 그 그림자의 흐린 가장자리 역시 반그림자이므로
     PENUMBRA 슬라이더가 표면과 고리를 동시에 지배한다 — 같은 현상이니 같은 값이어야 한다. */
  var uRing = { value: planetBaseline.ring };
  var RING_I = 1.25, RING_O = 4.80;

  // Fixed-seed irregular spacing: distinct orbits, with real empty gaps.
  // Keep the layout stable as the light, viewport and pointer change.
  var strandSeed = 72831;
  function strandRandom(){
    strandSeed = (Math.imul(strandSeed,1664525) + 1013904223) >>> 0;
    return strandSeed / 4294967296;
  }
  var strandGaps = [], gapTotal = 0;
  for(var i=0;i<8;i++){
    var gapWeight = 0.6 + Math.pow(strandRandom(),1.8)*2.4;
    strandGaps.push(gapWeight);
    gapTotal += gapWeight;
  }
  var strands = [], accumulatedGap = 0;
  for(var i=0;i<9;i++){
    if(i) accumulatedGap += strandGaps[i-1];
    strands.push(new THREE.Vector3(
      0.045 + accumulatedGap/gapTotal*0.91,
      0.0015 + strandRandom()*0.0018,
      0.56 + strandRandom()*0.38
    ));
  }

  // A few slightly fuller orbits give the fine streams a gentle rhythm.
  strands[1].y *= 2.2;
  strands[4].y *= 2.8;
  strands[7].y *= 1.9;
  // Keep the original nine paths and insert nine more at irregular offsets.
  var extraStrands = [];
  for(var i=0;i<9;i++){
    var inner = strands[i].x;
    var outer = i < 8 ? strands[i+1].x : 1.0;
    extraStrands.push(new THREE.Vector3(
      inner + (outer-inner)*(0.30 + strandRandom()*0.40),
      0.0015 + strandRandom()*0.0018,
      0.56 + strandRandom()*0.38
    ));
  }
  extraStrands[1].y *= 2.4;
  extraStrands[4].y *= 3.0;
  extraStrands[7].y *= 2.2;
  strands = strands.concat(extraStrands);

  // Sparse full orbits stay intact; uneven outer clusters enrich the near side.
  var continuousStrandCount = strands.length;
  var foregroundClusters = [
    { center:0.46, spread:0.024, count:3 },
    { center:0.64, spread:0.032, count:5 },
    { center:0.80, spread:0.027, count:4 },
    { center:0.93, spread:0.028, count:4 }
  ];
  foregroundClusters.forEach(function(cluster){
    for(var j=0;j<cluster.count;j++){
      var width = (0.0014 + strandRandom()*0.0017)*(j === 1 ? 1.6 : 1);
      for(var attempt=0;attempt<100;attempt++){
        var radius=cluster.center+(strandRandom()*2-1)*cluster.spread;
        var clear=strands.every(function(strand){
          return Math.abs(strand.x-radius) > (strand.y+width)*0.67/(RING_O-RING_I)+0.001;
        });
        if(clear){
          strands.push(new THREE.Vector3(radius,width,0.54+strandRandom()*0.36));
          break;
        }
      }
    }
  });

  // Give the small, planet-adjacent orbits distinct pairs, a trio and open gaps.
  // Only these seven inner paths change; outer clusters keep their existing layout.
  var innerStrands = strands.filter(function(strand){ return strand.x < 0.40; })
    .sort(function(a,b){ return a.x-b.x; });
  var innerLayout = [
    [0.036,2.8], [0.049,1.3],
    [0.111,3.4], [0.120,1.5], [0.177,2.8],
    [0.294,2.5], [0.343,1.2]
  ];
  innerStrands.forEach(function(strand,index){
    strand.x = innerLayout[index][0];
    strand.y *= innerLayout[index][1];
  });

  // Expand the spacing without multiplying the physical strand thickness.
  strands.forEach(function(strand){ strand.y *= 0.67/(RING_O-RING_I); });

  // Four small brush footprints: xy is a point in the ring plane, z the radius, w the pressure.
  // Shared by every dust pass so displaced grains keep their shadows and occlusion aligned.
  var ringBrushes={value:Array.from({length:4},function(){ return new THREE.Vector4(0,0,.12,0); })};
  // A click on a ring throws its grains off their orbits round the point it caught (uGrab).
  var ringScatter={value:0}, ringGrab={value:new THREE.Vector3()}, ringHeld=false;
  var ringPlanetRadius={ value:1.0 };
  // The ring's plane is never drawn; the dust below is the ring. The plane stays to catch the
  // pointer (raycasting ignores visibility), and to carry the dust and the moons.
  var ring = new THREE.Mesh(
    new THREE.RingGeometry(RING_I, RING_O, 256, 1),
    new THREE.MeshBasicMaterial({ visible:false, side:THREE.DoubleSide })
  );
  ring.rotation.set(1.22, 0.12, -0.38, 'ZYX');
  celestial.add(ring);

  // Two tiny moons travel along existing strands, showing the orbit's direction.
  var moonMaterial=new THREE.ShaderMaterial({
    uniforms:{
      uLight:bodyUniforms.uLight,
      uPen:bodyUniforms.uPen,
      uDay:uDay,
      uPlanetRadius:ringPlanetRadius,
      // The planet is centered on the rig, not on either orbiting moon.
      uPlanetCenter:{value:rig.position},
      uColor:{value:new THREE.Color(0xc4c6cb)}
    },
    vertexShader:[
      'uniform vec3 uPlanetCenter;',
      'varying vec3 vNormal; varying vec3 vFromPlanet; varying vec3 vToEye;',
      'void main(){',
      '  vec4 mv=modelViewMatrix*vec4(position,1.0);',
      '  vNormal=normalMatrix*normal;',
      '  vToEye=-mv.xyz;',
      '  vFromPlanet=mv.xyz-(viewMatrix*vec4(uPlanetCenter,1.0)).xyz;',
      '  gl_Position=projectionMatrix*mv;',
      '}'
    ].join('\n'),
    fragmentShader:[
      'precision highp float;',
      'uniform vec3 uLight; uniform vec3 uColor;',
      'uniform float uPlanetRadius; uniform float uPen; uniform float uDay;',
      'varying vec3 vNormal; varying vec3 vFromPlanet; varying vec3 vToEye;',
      'void main(){',
      '  vec3 L=normalize(uLight);',
      // Match the ring shadow in view space, at each point on the moon's surface.
      '  float towardSun=-dot(vFromPlanet,L);',
      '  float sunlight=1.0;',
      '  if(towardSun>0.0){',
      '    float distanceToAxis=length(vFromPlanet+L*towardSun);',
      '    sunlight=smoothstep(uPlanetRadius*(1.0-uPen),uPlanetRadius*(1.0+uPen),distanceToAxis);',
      '  }',
      // Use the planet's soft day/night transition without an emissive fill.
      '  vec3 n=normalize(vNormal);',
      '  float ndl=dot(n,L),mu=clamp(dot(n,normalize(vToEye)),0.035,1.0);',
      '  float pen=max(uPen,0.012);',
      '  float daylight=smoothstep(-pen*0.65,pen,ndl);',
      '  float incident=pow(max(ndl+pen*0.32,0.0)/(1.0+pen*0.32),0.64);',
      '  float earthshine=0.0035*pow(mu,0.6);',
      '  float irradiance=daylight*incident*sunlight;',
      '  if(uDay>0.5){',
      '    float indirect=.055+.28*pow(mu,.72);',
      '    gl_FragColor=vec4(uColor*(indirect+irradiance*.64),1.0);',
      '  }else{ gl_FragColor=vec4(uColor*(irradiance+earthshine),1.0); }',
      '}'
    ].join('\n')
  });
  var orbitMoons=[
    {strand:2,phase:1.80,speed:0.060,size:0.023},
    {strand:5,phase:2.70,speed:0.038,size:0.017}
  ];
  orbitMoons.forEach(function(orbit){
    orbit.radius=RING_I+strands[orbit.strand].x*(RING_O-RING_I);
    orbit.mesh=new THREE.Mesh(new THREE.SphereGeometry(orbit.size,20,12),moonMaterial);
    orbit.mesh.renderOrder=1;
    ring.add(orbit.mesh);
  });

  /* ---------- 고리 먼지 ----------
     The ring is dust: some of the orbits above (chosen below) are streams of fine grains, so the
     open gaps keep their places. Every stream is one straight line of grains along its orbit;
     the orbits that were fuller threads carry slightly larger grains. Grains orbit with the
     moons: a power law through both moons' radii and speeds, so each moon rides its own stream
     and the inner streams overtake the outer ones. A hand-sized hover parts nearby grains and a
     click flings them wide; released grains settle back into the orbit that has carried their place. */
  var dustSeed = 40531;
  function dustRandom(){
    dustSeed = (Math.imul(dustSeed,1664525) + 1013904223) >>> 0;
    return dustSeed / 4294967296;
  }
  var spinPower = Math.log(orbitMoons[0].speed / orbitMoons[1].speed) / Math.log(orbitMoons[1].radius / orbitMoons[0].radius);
  var ringSpin = { value:new THREE.Vector2(orbitMoons[0].speed * Math.pow(orbitMoons[0].radius, spinPower), spinPower) };
  // Half as many rings, each a denser line: the two closest orbits merge until half remain, so
  // the open gaps keep their places, and the grains of the dropped orbits are shared out among
  // the rest. A moon's orbit always stays; a full orbit outlasts a near-side cluster.
  function strandGrains(strand){ return (RING_I + strand.x * (RING_O - RING_I)) * 400 * (0.5 + strand.z * 0.6); }
  function strandRank(index){
    var moon = orbitMoons.some(function(orbit){ return orbit.strand === index; });
    return (moon ? 2 : 0) + (index < continuousStrandCount ? 1 : 0) + strands[index].y;
  }
  var strandKept = strands.map(function(){ return true; });
  function dropClosest(){
    var order = strands.map(function(strand, index){ return index; })
      .filter(function(index){ return strandKept[index]; })
      .sort(function(a, b){ return strands[a].x - strands[b].x; });
    var tightest = 1;
    for(var k = 2; k < order.length; k++){
      if(strands[order[k]].x - strands[order[k-1]].x < strands[order[tightest]].x - strands[order[tightest-1]].x) tightest = k;
    }
    var near = order[tightest-1], far = order[tightest];
    strandKept[strandRank(near) >= strandRank(far) ? far : near] = false;
  }
  var halfKept = strands.length - (strands.length >> 1);
  for(var merges = strands.length >> 1; merges > 0; merges--) dropClosest();
  var allGrains = 0, keptGrains = 0;
  strands.forEach(function(strand, index){
    allGrains += strandGrains(strand);
    if(strandKept[index]) keptGrains += strandGrains(strand);
  });
  // A quarter of those rings and three more then give way, the closest first, and their grains go with them:
  // the rings that stay keep their weight, and there are fewer of them (10 of the 17).
  for(var drops = Math.round(halfKept / 4) + 3; drops > 0; drops--) dropClosest();
  var dustOrbits = [], dustKicks = [], dustLooks = [], dustLaneRadii = [];
  // Real rings are uneven: most rings split into a bundle of fine lanes packed close together,
  // while a few stay single with open space around them. Each ring keeps its own radius as one
  // lane (so the moons still ride it); the others sit at small, uneven steps to either side.
  var laneCounts = [1, 3, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1];
  var keptOrder = 0;
  strands.forEach(function(strand, index){
    if(!strandKept[index]) return;
    var span = RING_O - RING_I, center = RING_I + strand.x * span;
    var fuller = strand.y * span * 0.25;
    var ringCount = Math.round(strandGrains(strand) * allGrains / keptGrains);
    var lanes = orbitMoons.some(function(orbit){ return orbit.strand === index; }) ? 1 : laneCounts[keptOrder % laneCounts.length];
    keptOrder++;
    var offsets = [0], step = 0;
    for(var lane = 1; lane < lanes; lane++){
      step += 0.008 + Math.pow(dustRandom(), 2) * 0.07;
      offsets.push(step);
    }
    var shift = offsets[Math.floor(dustRandom() * lanes)];
    offsets.forEach(function(offset){
      var radius = center + offset - shift;
      dustLaneRadii.push(radius);
      // Each lane is packed densely enough to read as a solid line rather than a trail of dots.
      var count = Math.round(ringCount * (lanes > 1 ? 1.7 + 0.4 * dustRandom() : 2.1));
      // Loose clumps along each stream; the threads that used to carry moving breaks keep three open arcs.
      var clump = dustRandom() * 0.12, phase = dustRandom() * Math.PI * 2;
      var breaks = [1,4,7,10,13].indexOf(index) >= 0 ? [dustRandom(), dustRandom(), dustRandom()] : [];
      for(var grain = 0; grain < count; grain++){
        var turn = (grain + dustRandom()) / count;
        if(breaks.some(function(at){ var d = Math.abs(turn - at); return Math.min(d, 1 - d) < 0.012; })) continue;
        if(dustRandom() < clump * (0.5 + 0.5 * Math.sin(turn * Math.PI * 6 + phase))) continue;
        // Most grains are fine; a few are boulders, a little larger and brighter, but never so large they break the line.
        var boulder = Math.pow(dustRandom(), 3);
        dustOrbits.push(turn * Math.PI * 2, radius + (dustRandom() + dustRandom() + dustRandom() - 1.5) * 0.0005, (dustRandom() - .5) * 0.0004);
        // Each grain keeps its own small, unequal response; no new random direction each frame.
        var fling = 0.12 + 0.88 * Math.pow(dustRandom(), 2.5);
        dustKicks.push((dustRandom() - .5) * 0.60 * fling, (dustRandom() - .5) * 0.48 * fling, (dustRandom() - .5) * 0.42 * fling);
        dustLooks.push(0.0022 + boulder * 0.0022 + fuller, 0.55 + dustRandom() * 0.3 + boulder * 0.15, dustRandom(), index >= continuousStrandCount ? 1 : 0);
      }
    });
  });
  // Only the rings that stay can be grabbed.
  strands = strands.filter(function(strand, index){ return strandKept[index]; });
  var dustGeometry = new THREE.BufferGeometry();
  // position holds each grain's angle at t = 0, its radius and its height above the ring plane.
  dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustOrbits, 3));
  dustGeometry.setAttribute('aKick', new THREE.Float32BufferAttribute(dustKicks, 3));
  dustGeometry.setAttribute('aLook', new THREE.Float32BufferAttribute(dustLooks, 4));

  var DUST_VERT = [
    'attribute vec3 aKick; attribute vec4 aLook;',
    'uniform float uTime; uniform vec2 uSpin; uniform vec4 uBrush[4]; uniform float uScatter; uniform vec3 uGrab;',
    'uniform vec3 uLight; uniform float uPen; uniform float uPlanetRadius; uniform float uOpa; uniform float uProj; uniform float uPixel;',
    'uniform float uFwd; uniform float uAtmo; uniform float uHalf; uniform mediump float uDay; uniform float uHalo;',
    'varying float vLum; varying float vAlpha; varying float vCover; varying float vSpark; varying float vSize; varying float vZ;',
    'varying vec3 vLight; varying float vBlock; varying float vGlint; varying float vHalo;',
    'void main(){',
    '  float a = position.x + uTime * uSpin.x * pow(position.y, -uSpin.y);',
    '  vec2 dir = vec2(cos(a), sin(a));',
    '  vec3 p = vec3(dir * position.y, position.z);',
    // A compact footprint has exactly zero influence outside its radius. Stable grain offsets
    // and a gentle outward parting make this feel like sand, without swelling the entire orbit.
    '  vec3 displacement = vec3(0.0); float pressure = 0.0;',
    '  for(int i=0;i<4;i++){',
    '    if(uBrush[i].w>0.001){',
    '      vec2 away = p.xy-uBrush[i].xy;',
    '      float footprint = max(0.0,1.0-dot(away,away)/(uBrush[i].z*uBrush[i].z));',
    '      float influence = footprint*footprint*uBrush[i].w;',
    '      vec2 part = away/max(length(away),0.012)*(0.02+aLook.z*0.025);',
    '      displacement += vec3((dir*aKick.x+vec2(-dir.y,dir.x)*aKick.y)*0.24+part,aKick.z*0.22)*influence;',
    '      pressure += influence;',
    '    }',
    '  }',
    '  p += displacement/max(1.0,pressure);',
    // A click flings the grains near the caught point along and across their orbits.
    '  vec2 grab = p.xy - uGrab.xy;',
    '  p += vec3(dir * aKick.x + vec2(-dir.y, dir.x) * aKick.y, aKick.z) * uScatter * 1.4 * exp(-dot(grab, grab) * 0.65);',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  vZ = -mv.z;',
    // Lit as the ring always was: the planet's shadow and its penumbra, brighter toward the sun,
    // dimmer on the far side; the outer clusters fade out behind the planet.
    '  vec3 P = mv.xyz - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;',
    '  vec3 L = normalize(uLight);',
    '  float s0 = -dot(P, L), shadow = 1.0, bent = 0.0;',
    '  if(s0 > 0.0){',
    '    float axis = length(P + L * s0);',
    '    shadow = smoothstep(uPlanetRadius * (1.0 - uPen), uPlanetRadius * (1.0 + uPen), axis);',
    // Inside the shadow, light bent through the atmosphere still reaches the grains, as it reaches
    // the Moon in a lunar eclipse: faint, and brighter toward the shadow's edge. So the ring stays
    // visible where it crosses in front of the dark disc; with no atmosphere the shadow is black.
    '    bent = (1.0 - shadow) * (0.45 + 0.55 * smoothstep(0.0, uPlanetRadius, axis)) * uAtmo;',
    '  }',
    '  float toward = 0.45 + 0.55 * smoothstep(-0.8, 0.8, dot(normalize(P), L));',
    '  float near = mix(0.58, 1.0, smoothstep(-1.3, 1.3, P.z / uPlanetRadius));',
    '  float front = aLook.w > 0.5 ? mix(0.18, 1.0, smoothstep(-0.15, 1.10, P.z / uPlanetRadius)) : 1.0;',
    // ECLIPSE: grains near the line to the hidden sun scatter it forward (Henyey-Greenstein, g = .7)
    // and glow, unless the planet's shadow takes their light.
    '  float fwd = uFwd * shadow * 0.02 / pow(1.49 - 1.4 * dot(normalize(mv.xyz), L), 1.5);',
    '  vLum = (0.018 + 0.982 * shadow) * toward * 0.90 + bent * 0.09 + fwd;',
    // Concentrate daylight on a short arc facing the sun, with the planet's shadow intact.
    '  vec3 ringNormal=normalize(modelViewMatrix[2].xyz);',
    '  vec3 planarLight=L-ringNormal*dot(L,ringNormal);',
    '  float alignment=dot(normalize(P),planarLight/max(length(planarLight),.001));',
    '  vGlint=pow(max(alignment,0.0),18.0)*shadow*(.65+.35*aLook.y);',
    '  vHalo=0.0;',

    // The grain's true size on screen, at most six pixels; under two it keeps two and fades
    // instead, so a moving grain never flickers between one and four pixels.
    '  float px = 2.0 * aLook.x * length(modelViewMatrix[0].xyz) * uProj * uPixel / vZ;',
    '  vCover = min(1.0, px * px / 4.0);',
    // Hover changes the grains' position only: no extra glitter or point-size burst.
    '  vSpark = 0.0;',
    '  vSize = clamp(px, 2.0, 6.0 * uPixel);',
    '  vHalo=uHalo*uDay*vGlint*(3.0*uPixel/vSize);',
    '  gl_PointSize = vSize * (1.0 + vSpark * 2.6) * (1.0 + vHalo);',
    '  vAlpha = min(1.0, min(1.0, uOpa * 2.0) * near * front * aLook.y * vCover * (1.0 + fwd));',
    // The passes read these in the fragment shader, where uniforms shared with this one would clash in precision.
    '  vLight = L;',
    '  vBlock = vCover * min(1.0, uOpa * 2.0);',
    // The planet's glow lies between the ring's far and near halves, so the ring is drawn in two:
    // uHalf 1 keeps the grains beyond the point of the sight line nearest the planet's centre,
    // -1 the grains before it, 0 all of them. Every orbit lies outside the glow's shell, so a grain
    // on it is wholly in front of the glow or wholly behind it.
    '  if(uHalf * dot(P, mv.xyz) < 0.0){ gl_Position = vec4(0.0, 0.0, 2.0, 1.0); gl_PointSize = 0.0; }',
    '}'
  ].join('\n');
  // The grain itself: flat below three pixels, a soft disc above; glints add the old plus-shaped rays.
  var DUST_SHAPE = [
    'float grainShape(){',
    '  vec2 q = abs(gl_PointCoord - 0.5);',
    '  float scale = (1.0 + vSpark * 2.6) * (1.0 + vHalo), r = length(q) * scale;',
    '  float disc = vSize < 3.0 ? step(r, 0.5) : 1.0 - smoothstep(0.5 - 1.0 / vSize, 0.5, r);',
    '  float rays = (1.0 - smoothstep(0.025, 0.095, min(q.x, q.y))) * (1.0 - smoothstep(0.08, 0.48, max(q.x, q.y)));',
    '  return max(disc, rays * vSpark * 0.92);',
    '}'
  ].join('\n');
  function dustMaterial(fragment, options){
    return new THREE.ShaderMaterial(Object.assign({
      uniforms:{
        uTime:bodyUniforms.uTime, uSpin:ringSpin, uBrush:ringBrushes, uScatter:ringScatter, uGrab:ringGrab,
        uLight:bodyUniforms.uLight, uPen:bodyUniforms.uPen, uPlanetRadius:ringPlanetRadius, uOpa:uRing, uDay:uDay,
        uFwd:uFwd, uAtmo:uDens, uHalf:{ value:options && options.half || 0 }, uHalo:{value:options && options.halo || 0},
        uProj:dustProjection, uPixel:{ value:options && options.pixel || 1 }
      },
      vertexShader:DUST_VERT,
      fragmentShader:[
        'precision mediump float;',
        'uniform float uDay;',
        'varying float vLum; varying float vAlpha; varying float vCover; varying float vSpark; varying float vSize; varying float vZ;',
        'varying vec3 vLight; varying float vBlock; varying float vGlint; varying float vHalo;',
        DUST_SHAPE,
        'void main(){', fragment, '}'
      ].join('\n')
    }, options && options.material));
  }
  // Device pixels per world unit at unit depth; set on resize.
  var dustProjection = { value:1 };
  var DUST_LOOK = [
    '  float shape = grainShape();',
    '  if(uDay > 0.5){',
    '    float r=length(gl_PointCoord-.5);',
    '    float halo=exp(-r*r*18.0)*(1.0-smoothstep(.35,.5,r))*vGlint*vAlpha*.16;',
    '    float core=min(1.0,vAlpha*mix(1.20,1.85,vGlint))*shape;',
    '    vec3 ink=mix(vec3(.40,.43,.60)+vLum*vec3(.34,.31,.37),vec3(.99,.99,1.),vGlint);',
    '    float alpha=core+halo*(1.0-core);',
    '    if(alpha<.001) discard;',
    '    gl_FragColor=vec4((ink*core+vec3(.94,.96,1.)*halo*(1.0-core))/max(alpha,.001),alpha);',
    '  }else{',
    '    if(shape <= 0.0) discard;',
    '    gl_FragColor=vec4(vec3(vLum+vSpark*.5),vAlpha*shape);',
    '  }'
  ].join('\n');
  // The far half goes down before the planet's glow and the near half after it, so the ring
  // passes behind the glow and in front of it, and cuts across the lit rim of an eclipse.
  var ringDust = new THREE.Points(dustGeometry, dustMaterial(DUST_LOOK, { halo:1, half:1, material:{ transparent:true, depthWrite:false, depthTest:true } }));
  ringDust.renderOrder = 1; ringDust.frustumCulled = false;
  ring.add(ringDust);
  var ringDustNear = new THREE.Points(dustGeometry, dustMaterial(DUST_LOOK, { halo:1, half:-1, material:{ transparent:true, depthWrite:false, depthTest:true } }));
  ringDustNear.renderOrder = 2.5; ringDustNear.frustumCulled = false;
  ring.add(ringDustNear);

  /* ---------- 간결한 관측 표시 ---------- */
  var reticle = new THREE.Group();
  reticle.renderOrder = 3;
  rig.add(reticle);

  function instrumentLines(points, opacity, parent){
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points,3));
    var line = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
      color:0xffffff, transparent:true, opacity:opacity, depthTest:false, depthWrite:false
    }));
    (parent || reticle).add(line);
    return line;
  }
  function instrumentLabel(text, x, y, width, opacity){
    var labelCanvas = document.createElement('canvas');
    labelCanvas.width=512; labelCanvas.height=96;
    var context=labelCanvas.getContext('2d');
    var texture=new THREE.CanvasTexture(labelCanvas);
    var sprite=new THREE.Sprite(new THREE.SpriteMaterial({
      map:texture, transparent:true, opacity:opacity, depthTest:false, depthWrite:false
    }));
    sprite.position.set(x,y,0.02);
    sprite.scale.set(width,width*96/512,1);
    context.font='30px monospace'; context.fillStyle='#ffffff';
    context.textAlign='center'; context.textBaseline='middle';
    context.fillText(text,256,48);
    texture.needsUpdate=true;
    reticle.add(sprite);
    return sprite;
  }

  // Interrupted angular brackets replace the complete circular instrument frame.
  for(var corner=0;corner<4;corner++){
    var sx=corner%2 ? 1 : -1, sy=corner<2 ? 1 : -1;
    instrumentLines([
      sx*0.90,sy*1.02,0, sx*1.02,sy*1.02,0,
      sx*1.02,sy*1.02,0, sx*1.02,sy*0.90,0,
      sx*1.07,sy*0.99,0, sx*1.07,sy*0.92,0
    ],0.31);
  }
  instrumentLines([-0.79,1.01,0, -1.02,1.28,0,
                   -1.02,1.28,0, -1.57,1.28,0],0.20);
  instrumentLabel('PENUM / ARRAY',-1.28,1.37,1.10,0.42);
  var reticleRest=new THREE.Quaternion();

  // One quiet, camera-facing marker follows the inner moon.
  var moonReticle=new THREE.Group(),moonCorners=[];
  for(var moonCorner=0;moonCorner<4;moonCorner++){
    var mx=moonCorner%2 ? 1 : -1,my=moonCorner<2 ? 1 : -1;
    moonCorners.push(mx*0.038,my*0.062,0, mx*0.062,my*0.062,0,
                     mx*0.062,my*0.062,0, mx*0.062,my*0.038,0);
  }
  var moonMarker=instrumentLines(moonCorners,0.20,moonReticle);
  moonMarker.material.depthTest=true;
  moonMarker.renderOrder=3;
  scene.add(moonReticle);
  var trackedFromPlanet=new THREE.Vector3(),trackedAxis=new THREE.Vector3();
  var trackedPlanetView=new THREE.Vector3();
  var markerRay=new THREE.Ray(),markerPlanet=new THREE.Sphere(),markerHit=new THREE.Vector3();

  /* ---------- 별 ---------- */
  var skyStars;
  var skyStarMaterial=new THREE.ShaderMaterial({
    uniforms:{uTime:bodyUniforms.uTime,uDpr:starMaterial.uniforms.uDpr,uDay:uDay},
    vertexShader:[
      'attribute float aSize; attribute float aPhase; attribute float aBrightness;',
      'uniform float uTime; uniform float uDpr;',
      'varying float vBrightness; varying float vGlint; varying float vRadius; varying float vFootprint;',
      'void main(){',
      '  vec4 mv=modelViewMatrix*vec4(position,1.0);',
      '  gl_Position=projectionMatrix*mv;',
      '  float starSize=aSize*clamp(34.0/max(-mv.z,1.0),0.75,1.3);',
      STAR_APPEARANCE,
      '}'
    ].join('\n'),
    fragmentShader:STAR_FRAG,
    transparent:true,depthTest:true,depthWrite:false,blending:THREE.AdditiveBlending
  });
  (function(){
    var N = 520, pos = new Float32Array(N*3), sizes = new Float32Array(N),
      phases = new Float32Array(N), brightness = new Float32Array(N), i, r, th, ph;
    for(i=0;i<N;i++){
      r = 26 + starRandom()*22;
      th = starRandom()*Math.PI*2;
      ph = Math.acos(2*starRandom()-1);
      pos[i*3]   = r*Math.sin(ph)*Math.cos(th);
      pos[i*3+1] = r*Math.sin(ph)*Math.sin(th);
      pos[i*3+2] = r*Math.cos(ph);
      var prominence=starRandom();
      sizes[i] = 0.85+prominence*0.65;
      phases[i] = starRandom()*Math.PI*2;
      brightness[i] = 0.12+prominence*0.28;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    g.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
    skyStars=new THREE.Points(g,skyStarMaterial);
    scene.add(skyStars);
  })();

  /* ---------- 블룸 ----------
     r128의 UnrealBloomPass는 별도 addon 파일이 필요해 CDN 제약에 걸린다.
     필요한 만큼만 직접: 밝은 부분 추출 → 1/4 축소 → 가로세로 블러 2왕복 → 합성. */
  var RT = { minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, depthBuffer:true };
  var rtScene = new THREE.WebGLRenderTarget(2, 2, RT);
  var rtA = new THREE.WebGLRenderTarget(2, 2, { minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, depthBuffer:false });
  var rtB = new THREE.WebGLRenderTarget(2, 2, { minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, depthBuffer:false });

  var postScene = new THREE.Scene();
  var postCam   = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  var postQuad  = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  postScene.add(postQuad);

  var POST_VERT = [
    'varying vec2 vUv;',
    'void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
  ].join('\n');

  var cutMat = new THREE.ShaderMaterial({
    uniforms:{ tD:{value:null}, uCut:{value:0.18} },
    vertexShader: POST_VERT,
    fragmentShader:[
      'precision mediump float;',
      'uniform sampler2D tD; uniform float uCut; varying vec2 vUv;',
      'void main(){',
      '  vec3 c = texture2D(tD, vUv).rgb;',
      '  float l = max(max(c.r,c.g),c.b);',
      '  float k = smoothstep(uCut*0.5, uCut+0.32, l);',
      '  gl_FragColor = vec4(c*k, 1.0);',
      '}'
    ].join('\n')
  });

  var blurMat = new THREE.ShaderMaterial({
    uniforms:{ tD:{value:null}, uDir:{value:new THREE.Vector2()} },
    vertexShader: POST_VERT,
    fragmentShader:[
      'precision mediump float;',
      'uniform sampler2D tD; uniform vec2 uDir; varying vec2 vUv;',
      'void main(){',
      '  vec3 s = texture2D(tD, vUv).rgb * 0.2270270;',
      '  s += (texture2D(tD, vUv + uDir*1.3846154).rgb + texture2D(tD, vUv - uDir*1.3846154).rgb) * 0.3162162;',
      '  s += (texture2D(tD, vUv + uDir*3.2307692).rgb + texture2D(tD, vUv - uDir*3.2307692).rgb) * 0.0702702;',
      '  gl_FragColor = vec4(s, 1.0);',
      '}'
    ].join('\n')
  });

  // A tiny distant disc with a restrained everyday glow. At the limb, a separate wide
  // lens bloom opens around it; the underlying planet, rings and star field stay sharp.
  var SUN_GLSL = [
    'uniform vec2 uSun; uniform float uSunR; uniform float uAspect; uniform float uDisc; uniform float uRayLength;',
    'float sunDist(vec2 uv){ vec2 d = uv - uSun; d.x *= uAspect; return length(d); }',
    'float sunDisc(vec2 uv){ float r = sunDist(uv); return (1.0-smoothstep(uDisc*.55, uDisc, r))*4.0 + exp(-r/(uDisc*1.8))*.22; }',
    'float sunLight(vec2 uv){ return exp(-sunDist(uv) / uSunR); }',
    // Direction-space noise closes around the circle without a seam or equally spaced spokes.
    'float lightHash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }',
    'float lightNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);',
    '  return mix(mix(lightHash(i),lightHash(i+vec2(1.,0.)),f.x),mix(lightHash(i+vec2(0.,1.)),lightHash(i+1.),f.x),f.y); }',
    'float lightBundle(vec2 dir){ return pow(smoothstep(.24,.82,lightNoise(dir*1.65+vec2(8.3,2.8))),1.7); }'
  ].join('\n');

  var compMat = new THREE.ShaderMaterial({
    uniforms:{
      tScene:{value:null}, tBloom:{value:null}, uStr:{value:0.42}, uDay:uDay,
      tOcc:{value:null}, uOccTexel:{value:new THREE.Vector2(1,1)}, tRays:{value:null}, uRaysTexel:{value:new THREE.Vector2(1,1)}, uEclipse:{value:0}, uExposure:{value:1}, uBacklit:{value:1}, uBurst:{value:0}, uFlash:{value:0},
      uSun:{value:new THREE.Vector2(.5,.5)}, uSunR:{value:1}, uAspect:{value:1}, uDisc:{value:.012}, uRayLength:{value:.28},
      uPlanet:{value:new THREE.Vector3(.5,.5,.2)}, uTotality:{value:0},
      uFlareTime:bodyUniforms.uTime
    },
    vertexShader: POST_VERT,
    fragmentShader:[
      'precision highp float;',
      'uniform sampler2D tScene; uniform sampler2D tBloom; uniform float uStr; uniform float uDay; varying vec2 vUv;',
      'uniform vec3 uPlanet; uniform float uTotality; uniform float uFlareTime;',
      'uniform sampler2D tOcc; uniform vec2 uOccTexel; uniform sampler2D tRays; uniform vec2 uRaysTexel; uniform float uEclipse; uniform float uExposure; uniform float uBacklit; uniform float uBurst; uniform float uFlash;',
      // Four bilinear taps half a texel apart: a 3x3 tent over a low-resolution target.
      'vec3 tent(sampler2D t, vec2 texel){ vec2 e = texel * .5, f = vec2(e.x, -e.y);',
      '  return (texture2D(t, vUv - e).rgb + texture2D(t, vUv + e).rgb + texture2D(t, vUv - f).rgb + texture2D(t, vUv + f).rgb) * .25; }',
      SUN_GLSL,
      'void main(){',
      '  vec3 base = texture2D(tScene, vUv).rgb;',
      '  vec3 c = uDay > .5 ? vec3(0.) : base + texture2D(tBloom, vUv).rgb * uStr;',
      // Sample the full-resolution silhouette directly so thin grains remain in front of the sun.
      // Blur only the low-resolution scattered rays, not their foreground occlusion.
      '  if(uEclipse > 0.0){',
      '    float open = texture2D(tOcc, vUv).r;',
      '    c += (vec3(sunDisc(vUv) + sunLight(vUv) * .02) + tent(tRays, uRaysTexel) * uBacklit) * open * uEclipse;',
      // A soft, uneven corona remains visible at totality, outside the opaque silhouette.
      '    vec2 pd=vUv-uPlanet.xy; pd.x*=uAspect; float pr=length(pd); vec2 pn=pd/max(pr,.0001);',
      '    float limb=pr-uPlanet.z, tufts=lightBundle(pn);',
      '    float corona=exp(-max(limb,0.0)/mix(.013,.065,tufts))*(.045+.16*tufts);',
      '    corona*=smoothstep(-.002,.008,limb)*open*uTotality*uEclipse;',
      '    c+=vec3(corona);',
      // Lens flare: how much of the disc is uncovered, and how far inside the frame it is.
      '    vec2 o = vec2(uDisc / uAspect, uDisc) * .92;',
      // Nine bilinear samples cover the solar disc continuously without another render pass.
      '    vec2 diagonal=o*.7071;',
      '    float seen=(texture2D(tOcc,uSun).r*2.0+texture2D(tOcc,uSun+vec2(o.x,0.)).r+texture2D(tOcc,uSun-vec2(o.x,0.)).r',
      '      +texture2D(tOcc,uSun+vec2(0.,o.y)).r+texture2D(tOcc,uSun-vec2(0.,o.y)).r',
      '      +texture2D(tOcc,uSun+diagonal).r+texture2D(tOcc,uSun-diagonal).r',
      '      +texture2D(tOcc,uSun+vec2(diagonal.x,-diagonal.y)).r+texture2D(tOcc,uSun+vec2(-diagonal.x,diagonal.y)).r)/10.0;',
      '    vec2 outside = max(max(-uSun, uSun - 1.0), 0.0);',
      // A last sliver can still flare brightly; the lens goes dark once the disc is covered.
      '    float flare = mix(seen,smoothstep(0.0,.28,seen),uFlash) * (1.0 - smoothstep(0.0, .12, max(outside.x, outside.y))) * uEclipse;',
      '    if(flare > 0.0){',
      // The flare follows a real lens: a small white-hot core, dozens of fine rays of unequal
      // length, two long spikes split by colour at their edges, an anamorphic line strung with
      // coloured beads, a soft cyan fan, a faint broken arc, and ghosts along the lens axis:
      // crystal shards lit on the side facing the sun, and soft discs. k is how hard it flares:
      // a little in open sky, more near the limb, most at the flash.
      '      vec2 d = vUv - uSun; d.x *= uAspect; float r = length(d); vec2 dir = d / max(r, .0001);',
      '      float k = .20 + .35 * uBurst + 1.0 * uFlash;',
      '      float core = exp(-r / .0045) * 2.4;',
      '      float glow = exp(-r / .012) * 1.1 + exp(-r / .04) * .35 + exp(-r / .12) * .08;',
      // Rays: one per angular cell, each with its own offset, thinness, reach and strength.
      '      vec3 rays = vec3(0.0);',
      '      float cells = 72.0, fa = (atan(d.y, d.x) / 6.2831853 + .5) * cells;',
      '      for(int j = -1; j <= 1; j++){',
      '        float id = mod(floor(fa) + float(j), cells);',
      '        float h1 = lightHash(vec2(id, 3.1)), h2 = lightHash(vec2(id, 7.7)), h3 = lightHash(vec2(id, 12.9)), h4 = lightHash(vec2(id, 19.3));',
      '        float off = fa - (id + .5 + (h1 - .5) * .8); off -= cells * floor(off / cells + .5);',
      '        float across = off * 6.2831853 / cells * r, w = .0007 + .003 * h2 * h2 + r * .006;',
      '        float ray = exp(-across * across / (w * w)) * exp(-r / (mix(.03, .42, pow(h3, 2.2)) * uRayLength)) * (.12 + .6 * h4 * h4);',
      '        rays += ray * mix(vec3(1.0), vec3(.5, .8, 1.0), smoothstep(0.0, .12, r));',
      '      }',
      // Two long spikes on one line through the sun, white at the heart and split red and blue at the edges.
      '      vec2 sd = vec2(.36, .933);',
      '      float sAlong = dot(d, sd), sw = .0009 + abs(sAlong) * .004;',
      '      vec3 sAcross = (vec3(dot(d, vec2(-sd.y, sd.x))) + vec3(.0018, 0.0, -.0018)) / sw;',
      '      vec3 spike = exp(-sAcross * sAcross) * exp((-max(sAlong, 0.0) / .62 - max(-sAlong, 0.0) / .45) / uRayLength) * vec3(.8, .92, 1.0);',
      // The anamorphic line, strung with warm and cool beads.
      '      float lineW = .0011 + abs(d.x) * .0012, cell = floor(d.x * 38.0);',
      '      float line = exp(-d.y * d.y / (lineW * lineW)) * exp(-abs(d.x) / (.9 * uRayLength));',
      '      vec3 beadTint = mix(vec3(1.0, .38, .16), vec3(.35, .85, 1.0), step(.55, lightHash(vec2(cell, 9.1))));',
      '      vec3 streak = line * (vec3(.72, .86, 1.0) * .6 + beadTint * pow(lightNoise(vec2(d.x * 38.0, 4.2)), 5.0) * 2.4);',
      // A soft fan of broad cyan beams, and a faint arc that breaks and splits by wavelength.
      '      float fan = pow(lightNoise(dir * 3.1 + vec2(3.7, 5.3)), 3.0) * exp(-r / (.32 * uRayLength)) * .26;',
      // As in a photograph: one faint, wide arc on the far side of the sun, toward the frame's
      // centre, its colours split only a little and mostly washed out.
      '      vec2 toCentre = vec2(.5) - uSun; toCentre.x *= uAspect; toCentre /= max(length(toCentre), .0001);',
      '      float arc = smoothstep(.5, .95, dot(dir, toCentre)) * (.7 + .3 * lightNoise(dir * 3.0 + 2.0));',
      '      vec3 band = exp(-pow((vec3(r) - vec3(.395, .38, .365)) / .032, vec3(2.0)));',
      '      vec3 halo = mix(vec3(dot(band, vec3(.3333))), band, .45) * arc * (.035 + .05 * uFlash);',
      // Ghosts along the axis from the sun through the frame centre.
      '      vec2 axis = vec2(.5) - uSun; axis.x *= uAspect; float axisLength = length(axis);',
      '      vec2 lensDir = axisLength > .0001 ? axis / axisLength : vec2(-.8, -.6);',
      // Camera ghosts. Close to the sun, small round dots in blue, pink and warm white, each with a
      // smaller white-hot centre; further along the axis, flat bokeh faces, hexagons and circles.
      '      vec3 ghosts = vec3(0.0);',
      '      float span = max(axisLength, .15) * 2.0;',
      '      vec2 across = vec2(-lensDir.y, lensDir.x);',
      '      for(int i = 0; i < 5; i++){',
      '        float fi = float(i);',
      '        float s1 = lightHash(vec2(fi + 4.0, 17.3)), s2 = lightHash(vec2(fi + 1.0, 8.9));',
      '        vec2 g = d - lensDir * span * (.06 + fi * .06 + s1 * .03) - across * (s2 - .5) * .02;',
      '        float size = .006 + .010 * s2, gd = length(g) / size;',
      '        vec3 tint = fi < 1.0 ? vec3(.45, .75, 1.0) : fi < 2.0 ? vec3(1.0, .55, .8) : fi < 3.0 ? vec3(.9, .95, 1.0)',
      '          : fi < 4.0 ? vec3(.4, .6, 1.0) : vec3(1.0, .8, .55);',
      '        ghosts += (exp(-gd * gd * 1.4) * 1.6 + exp(-gd * .9) * .15) * tint + vec3(exp(-gd * gd * 9.0) * 2.4);',
      '      }',
      '      for(int i = 0; i < 5; i++){',
      '        float fi = float(i);',
      '        float s1 = lightHash(vec2(fi + 9.0, 3.7)), s2 = lightHash(vec2(fi + 2.0, 21.4));',
      '        vec2 g = d - lensDir * span * (.42 + fi * .2 + s1 * .1) - across * (s2 - .5) * .06;',
      '        float size = .025 + .045 * s2;',
      '        float ang = s1 * 6.283 + .1 * sin(uFlareTime * (.3 + s1 * .3) + fi);',
      '        g = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * g / size;',
      '        float shape = mod(fi, 2.0) < 1.0 ? max(abs(g.x) * .8660254 + abs(g.y) * .5, abs(g.y)) : length(g);',
      '        vec3 tint = fi < 1.0 ? vec3(.55, .85, 1.0) : fi < 2.0 ? vec3(.85, .6, 1.0) : fi < 3.0 ? vec3(1.0, .75, .5)',
      '          : fi < 4.0 ? vec3(.6, 1.0, .85) : vec3(1.0, .6, .75);',
      '        ghosts += ((1.0 - smoothstep(.86, 1.0, shape)) * .40 + smoothstep(.7, .98, shape) * (1.0 - smoothstep(.98, 1.04, shape)) * .15) * tint;',
      '      }',
      // At the flash a wide white bloom opens round the sun.
      '      float bloom = (exp(-r / .05) * 1.5 + exp(-r / .15) * .45) * uFlash;',

      '      vec3 lens = vec3(glow + bloom) + rays * .9 + spike * .8 + streak + vec3(.45, .75, 1.0) * fan + halo;',
      '      c += ((vec3(core) + lens * k) * open + ghosts * .12 * (.25 + .5 * uBurst + 1.6 * uFlash)) * flare;',
      '    }',
      '  }',
      // 은빛 하이라이트를 잘라내지 않고 완만하게 압축한다.
      // Day composites only the solar light, leaving the pale sky and blue planet intact.
      '  if(uDay > .5){',
      '    vec3 energy=1.0-exp(-max(c,vec3(0.0))*1.45);',
      '    float glow=max(energy.r,max(energy.g,energy.b));',
      '    vec3 lightTint=mix(vec3(.68,.66,.87),vec3(.91,.76,.83),smoothstep(.10,.55,glow));',
      '    lightTint=mix(lightTint,vec3(.98,.95,.72),smoothstep(.45,.85,glow));',
      '    c=mix(base,lightTint,glow*.65);',
      '    c=mix(c,vec3(1.,.995,.94),smoothstep(.60,.98,glow));',
      '  }else{ c = pow(1.0-exp(-max(c,vec3(0.0))*1.45*uExposure), vec3(0.88)); }',
      '  float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453);',
      '  gl_FragColor = vec4(c + (d-0.5)/255.0, 1.0);',
      '}'
    ].join('\n')
  });

  // Light scattering (GPU Gems 3, ch. 13): march from each pixel toward the sun through the
  // occlusion mask, so light leaking past the planet's limb streaks outward as rays.
  // Each step brings the sample the same distance closer to the sun, so the glow's weight
  // grows by a constant factor and the loop needs no exp(). Every pixel starts the march at
  // its own offset within a step (interleaved gradient noise): the steps no longer print
  // copies of the thin threads, and the grain left behind is smoothed in the composite.
  function raysMaterial(samples){
    return new THREE.ShaderMaterial({
      uniforms:{ tOcc:compMat.uniforms.tOcc, uSun:compMat.uniforms.uSun, uSunR:compMat.uniforms.uSunR, uAspect:compMat.uniforms.uAspect, uDisc:compMat.uniforms.uDisc, uRayLength:compMat.uniforms.uRayLength },
      defines:{ SAMPLES:samples },
      vertexShader: POST_VERT,
      fragmentShader:[
        'precision highp float;',
        'uniform sampler2D tOcc; varying vec2 vUv;',
        SUN_GLSL,
        'void main(){',
        // March toward the sun for at most one screen length; beyond the frame the sky is open.
        '  vec2 toSun = uSun - vUv; float reach = min(1.0, 1.0 / max(length(toSun),.0001));',
        '  vec2 stride = toSun * reach / float(SAMPLES);',
        '  highp vec2 pixel = gl_FragCoord.xy;',
        '  float offset = fract(52.9829189 * fract(dot(pixel, vec2(.06711056, .00583715))));',
        '  float grow = exp(sunDist(vUv) * reach / (float(SAMPLES) * uSunR));',
        // Fewer steps decay faster, so the rays keep their length in screen space.
        '  float fade = grow * pow(.975, 56.0 / float(SAMPLES));',
        '  float weight = sunLight(vUv) * pow(grow, 1.0 - offset), sum = 0.0;',
        '  for(int i = 0; i < SAMPLES; i++){',
        '    vec2 uv = vUv + stride * (float(i) + 1.0 - offset);',
        '    sum += weight * texture2D(tOcc, clamp(uv, 0.0, 1.0)).r;',
        '    weight *= fade;',
        '  }',
        // Normalise by the total weight of 56 steps (about 32), then square: the glow stays close
        // to the sun and the sky away from it black, while the light leaking past the limb and
        // between the grains reads as streaks.
        '  float v = sum * 56.0 / float(SAMPLES) / 32.0;',
        '  vec2 d=vUv-uSun; d.x*=uAspect; vec2 dir=d/max(length(d),.0001);',
        '  float bundle=lightBundle(dir);',
        '  float envelope=exp(-length(d)/(mix(.055,.26,bundle)*uRayLength));',
        '  gl_FragColor = vec4(vec3(v * v * .24 * (.12+bundle) * envelope), 1.0);',
        '}'
      ].join('\n')
    });
  }
  // Phones march half the steps into a quarter-resolution target (see raysTier below).
  var raysMats = { high:raysMaterial(56), low:raysMaterial(28) };

  function drawPost(mat, target){
    postQuad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(postScene, postCam);
  }

  function applySceneTheme(){
    isDay=document.documentElement.dataset.theme==='day';
    uDay.value=isDay ? 1 : 0;
    atmo.visible=true;
    renderer.setClearColor(isDay ? 0xdce5f3 : 0x000000,1);
    // Light ink over paper needs normal alpha; Night retains its original additive glow.
    [starMaterial,skyStarMaterial,atmo.material].forEach(function(material){
      material.blending=isDay ? THREE.NormalBlending : THREE.AdditiveBlending;
    });
    reticle.traverse(function(object){
      if(object.material && object.material.color) object.material.color.setHex(isDay ? 0x39414b : 0xffffff);
    });
    moonMarker.material.color.setHex(isDay ? 0x39414b : 0xffffff);
  }
  window.addEventListener('penumbra-theme-change',applySceneTheme);
  applySceneTheme();

  /* ---------- 조작 ---------- */
  // Preserve the saved appearance while the light follows its automatic orbit.
  var P = { pen:planetBaseline.pen, sun:planetBaseline.sun, atmo:planetBaseline.atmo };

  var dragControl = document.getElementById('planet-drag');
  var activePointer = null, lastX = 0, lastY = 0;
  var turnAxis = new THREE.Vector3(), turnStep = new THREE.Quaternion();
  var dragDiameter = 400;
  function turnPlanet(dx,dy){
    var distance = Math.hypot(dx,dy);
    if(!distance) return;
    turnAxis.set(dy/distance,dx/distance,0);
    turnStep.setFromAxisAngle(turnAxis,distance*Math.PI/dragDiameter);
    celestial.quaternion.premultiply(turnStep).normalize();
    // Far away, the sky drifts the same way, as if the view were orbiting the planet.
    var shift=starMaterial.uniforms.uShift.value, span=Math.max(1,canvas.clientWidth);
    shift.x=(shift.x+dx/span*.16)%2; shift.y=(shift.y-dy/span*.16)%2;
    if(skyStars){ skyStars.rotation.y+=dx/span*.05; skyStars.rotation.x+=dy/span*.05; }
  }
  function flingRing(point){
    if(reduce) return;
    ringGrab.value.copy(point); ringHeld=true;
    ringScatter.value=Math.max(ringScatter.value,.85);
  }
  function finishDrag(e){
    if(e && e.pointerId !== activePointer) return;
    ringHeld=false;
    var pointerId = activePointer;
    activePointer = null;
    dragControl.classList.remove('is-dragging');
    if(pointerId !== null && dragControl.hasPointerCapture(pointerId)){
      dragControl.releasePointerCapture(pointerId);
    }
  }
  function beginPlanetDrag(e){
    if(activePointer !== null || !e.isPrimary || e.button !== 0) return;
    activePointer=e.pointerId; lastX=e.clientX; lastY=e.clientY;
    releaseRingBrush();
    dragControl.setPointerCapture(e.pointerId);
    dragControl.focus({preventScroll:true});
    dragControl.classList.add('is-dragging');
    e.preventDefault();
  }
  dragControl.addEventListener('pointerdown',beginPlanetDrag);
  var ringRay=new THREE.Raycaster(),ringPointer=new THREE.Vector2();
  // Keep hit tolerance in CSS pixels, even when an orbit is nearly edge-on. Hover checks
  // these sparse orbit segments at most 24 times a second; particles are never raycast.
  var ringHitSlop=12,ringHitSegments=128;
  var hitPrev=new THREE.Vector3(),hitNext=new THREE.Vector3();
  var hitLocal=new THREE.Vector3(),hitWorld=new THREE.Vector3(),hitDirection=new THREE.Vector3();
  var hitPlanetCenter=new THREE.Vector3(),hitPlanetScale=new THREE.Vector3(),hitOcclusion=new THREE.Vector3();
  var hitPlanet=new THREE.Sphere(),hitRay=new THREE.Ray();
  function nearestVisibleOrbit(clientX,clientY,bounds,slop){
    var px=clientX-bounds.left,py=clientY-bounds.top;
    var hitSlop=slop===undefined ? ringHitSlop : slop;
    var bestDistance=hitSlop*hitSlop,bestPoint=null;
    body.getWorldPosition(hitPlanetCenter); body.getWorldScale(hitPlanetScale);
    hitPlanet.set(hitPlanetCenter,hitPlanetScale.x);
    dustLaneRadii.forEach(function(radius){
      hitPrev.set(radius,0,0).applyMatrix4(ring.matrixWorld).project(camera);
      for(var segment=1;segment<=ringHitSegments;segment++){
        var angle=segment/ringHitSegments*Math.PI*2;
        hitNext.set(Math.cos(angle)*radius,Math.sin(angle)*radius,0).applyMatrix4(ring.matrixWorld).project(camera);
        if(Math.abs(hitPrev.z)<=1 && Math.abs(hitNext.z)<=1){
          var ax=(hitPrev.x+1)*bounds.width/2,ay=(1-hitPrev.y)*bounds.height/2;
          var bx=(hitNext.x+1)*bounds.width/2,by=(1-hitNext.y)*bounds.height/2;
          var dx=bx-ax,dy=by-ay,lengthSquared=dx*dx+dy*dy;
          var along=lengthSquared ? Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/lengthSquared)) : 0;
          var ex=px-ax-dx*along,ey=py-ay-dy*along,distance=ex*ex+ey*ey;
          if(distance<bestDistance){
            var nearAngle=(segment-1+along)/ringHitSegments*Math.PI*2;
            hitLocal.set(Math.cos(nearAngle)*radius,Math.sin(nearAngle)*radius,0);
            hitWorld.copy(hitLocal).applyMatrix4(ring.matrixWorld);
            hitDirection.copy(hitWorld).sub(camera.position);
            var distanceToOrbit=hitDirection.length();
            hitRay.set(camera.position,hitDirection.normalize());
            var blocked=hitRay.intersectSphere(hitPlanet,hitOcclusion)
              && hitOcclusion.distanceTo(camera.position)<distanceToOrbit-0.01;
            if(!blocked){bestDistance=distance;bestPoint=hitLocal.clone();}
          }
        }
        hitPrev.copy(hitNext);
      }
    });
    return bestPoint;
  }

  // A held brush eases into the stream; previous touches travel with the local orbit and
  // critically damp back to zero. Four independent slots keep a short trail while sweeping.
  var ringHoverMedia=window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  var ringHover={inside:false,x:0,y:0,nextCheck:0}, ringBrushActive=-1;
  var ringBrushVelocity=[0,0,0,0];
  var ringHoverHero=document.querySelector('.hero');
  function releaseRingBrush(){
    ringHover.inside=false; ringBrushActive=-1;
  }
  function clearRingBrush(){
    releaseRingBrush();
    ringBrushes.value.forEach(function(brush,index){ brush.w=0; ringBrushVelocity[index]=0; });
  }
  function moveRingBrush(e){
    if(e.pointerType!=='mouse' || !ringHoverMedia.matches || reduce || document.hidden || activePointer!==null
      || (e.target!==dragControl && e.target.closest('.rack,.hero-name,.hero-role,.hero-mark,.tele,a,button,input,summary'))){
      releaseRingBrush(); return;
    }
    ringHover.inside=true; ringHover.x=e.clientX; ringHover.y=e.clientY;
  }
  function touchRingBrush(point,radius){
    var current=ringBrushActive>=0 ? ringBrushes.value[ringBrushActive] : null;
    if(current && Math.hypot(current.x-point.x,current.y-point.y)>radius*.85){
      ringBrushActive=-1; current=null;
    }
    if(!current){
      var weakest=0;
      for(var index=1;index<4;index++) if(ringBrushes.value[index].w<ringBrushes.value[weakest].w) weakest=index;
      // A fast sweep can leave four settling touches; wait for one to fade rather than teleport it.
      if(ringBrushes.value[weakest].w>.035) return;
      ringBrushActive=weakest; current=ringBrushes.value[weakest];
      current.set(point.x,point.y,radius,0); ringBrushVelocity[weakest]=0;
    }else{
      current.x=point.x; current.y=point.y; current.z=radius;
    }
  }
  function stepRingBrush(dt,now){
    if(reduce || !ringHoverMedia.matches || document.hidden){ clearRingBrush(); return; }
    if(ringHover.inside && activePointer===null && now>=ringHover.nextCheck){
      ringHover.nextCheck=now+1000/24;
      var bounds=canvas.getBoundingClientRect();
      scene.updateMatrixWorld(true);
      var point=nearestVisibleOrbit(ringHover.x,ringHover.y,bounds,5);
      if(point) touchRingBrush(point,Math.max(.24,Math.min(.60,54*2.08/dragDiameter)));
      else ringBrushActive=-1;
    }
    ringBrushes.value.forEach(function(brush,index){
      var held=index===ringBrushActive && ringHover.inside && activePointer===null;
      if(!held && brush.w<.001 && Math.abs(ringBrushVelocity[index])<.005){
        brush.w=0; ringBrushVelocity[index]=0; return;
      }
      // A closed-form critically damped spring gives the same smooth response at 30 or 120 Hz.
      var target=held ? 1 : 0, frequency=held ? 11 : 7;
      var offset=brush.w-target, velocity=ringBrushVelocity[index], decay=Math.exp(-frequency*dt);
      var impulse=velocity+frequency*offset;
      brush.w=Math.max(0,Math.min(1,target+(offset+impulse*dt)*decay));
      ringBrushVelocity[index]=(velocity-frequency*impulse*dt)*decay;
      if(!held){
        var radius=Math.max(.1,Math.hypot(brush.x,brush.y));
        var turn=dt*ringSpin.value.x*Math.pow(radius,-ringSpin.value.y),c=Math.cos(turn),s=Math.sin(turn);
        var x=brush.x; brush.x=x*c-brush.y*s; brush.y=x*s+brush.y*c;
      }
    });
  }
  ringHoverHero.addEventListener('pointerenter',moveRingBrush,{passive:true});
  ringHoverHero.addEventListener('pointermove',moveRingBrush,{passive:true});
  ringHoverHero.addEventListener('pointerleave',releaseRingBrush,{passive:true});
  ringHoverHero.addEventListener('pointercancel',releaseRingBrush,{passive:true});
  window.addEventListener('blur',clearRingBrush);
  window.addEventListener('scroll',clearRingBrush,{passive:true});
  document.addEventListener('visibilitychange',function(){ if(document.hidden){ clearRingBrush(); finishDrag(); } });
  if(ringHoverMedia.addEventListener) ringHoverMedia.addEventListener('change',clearRingBrush);

  document.querySelector('.hero').addEventListener('pointerdown',function(e){
    if(activePointer!==null || e.pointerType!=='mouse' || e.button!==0) return;
    if(e.target.closest('.rack,.hero-name,.hero-role,.hero-mark,.tele,a,button,input,summary')) return;
    var bounds=canvas.getBoundingClientRect();
    ringPointer.set((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2);
    scene.updateMatrixWorld(true);
    ringRay.setFromCamera(ringPointer,camera);
    var hits=ringRay.intersectObject(ring,false);
    if(hits.length){
      var local=ring.worldToLocal(hits[0].point.clone());
      var radius=(Math.hypot(local.x,local.y)-RING_I)/(RING_O-RING_I);
      var bodyHits=ringRay.intersectObject(body,false);
      var occluded=bodyHits.length && bodyHits[0].distance<hits[0].distance;
      if(!occluded && strands.some(function(strand){ return Math.abs(strand.x-radius)<Math.max(0.025,strand.y*4); })){
        beginPlanetDrag(e); flingRing(local); return;
      }
    }
    var nearby=nearestVisibleOrbit(e.clientX,e.clientY,bounds);
    if(nearby){ beginPlanetDrag(e); flingRing(nearby); }
  });
  dragControl.addEventListener('pointermove',function(e){
    if(e.pointerId !== activePointer) return;
    var dx=e.clientX-lastX,dy=e.clientY-lastY;
    turnPlanet(dx,dy);
    lastX=e.clientX; lastY=e.clientY;
  });
  dragControl.addEventListener('pointerup',finishDrag);
  dragControl.addEventListener('pointercancel',finishDrag);
  dragControl.addEventListener('lostpointercapture',finishDrag);
  window.addEventListener('blur',function(){ finishDrag(); });
  dragControl.addEventListener('keydown',function(e){
    var delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta) return;
    e.preventDefault();
    releaseRingBrush();
    var step=dragDiameter*(e.shiftKey ? 5 : 1)/180;
    turnPlanet(delta[0]*step,delta[1]*step);
  });

  /* ---------- Eclipse lighting ----------
     A far sun passes behind the name and the planet: rays, totality and a flare. */
  var heroEl = document.querySelector('.hero');
  heroEl.dataset.fx = 'eclipse';
  var heroName = document.querySelector('.hero-name'), nameShadow = '', nameBlur = '';
  // The name is shaded letter by letter, so each letter darkens and glows by its own distance
  // from the sun. Screen readers get the whole name from the heading's label.
  heroName.setAttribute('aria-label', heroName.innerText.replace(/\s+/g, ' ').trim());
  var nameLetters = [], lettersDirty = true;
  (function splitLetters(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(child){
      if(child.nodeType === 1){ splitLetters(child); return; }
      if(child.nodeType !== 3 || !child.textContent.trim()) return;
      var run = document.createDocumentFragment(), ko = node.classList.contains('ko');
      Array.prototype.forEach.call(child.textContent, function(character){
        if(/\s/.test(character)){ run.appendChild(document.createTextNode(character)); return; }
        var letter = document.createElement('span');
        letter.textContent = character;
        letter.setAttribute('aria-hidden', 'true');
        run.appendChild(letter);
        // Keep both names readable; the smaller Korean letters dim less in the sun's glare.
        nameLetters.push({ el:letter, from:255, to:ko ? 235 : 212, x:0, y:0, w:0, h:0, shadow:'', color:'' });
      });
      node.replaceChild(run, child);
    });
  })(heroName);
  // Where each letter sits over the canvas, in CSS pixels; re-measured when the layout or the fonts change.
  function measureLetters(){
    lettersDirty = false;
    var box = canvas.getBoundingClientRect();
    nameLetters.forEach(function(letter){
      var rect = letter.el.getBoundingClientRect();
      letter.x = rect.left - box.left; letter.y = rect.top - box.top; letter.w = rect.width; letter.h = rect.height;
    });
  }
  var occluderMaterial = new THREE.MeshBasicMaterial({ color:0x000000 });
  // Match the visible grains at full resolution; downsampling loses fine ring crossings.
  var dustOccluder = dustMaterial('  gl_FragColor = vec4(0.0, 0.0, 0.0, vBlock * grainShape());',
    { pixel:1, material:{ transparent:true, depthWrite:false, depthTest:true } });
  var rtOcc = new THREE.WebGLRenderTarget(2, 2, RT);
  var rtRays = new THREE.WebGLRenderTarget(2, 2, { minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, format:THREE.RGBAFormat, depthBuffer:false });

  // The rays are ECLIPSE's costliest pass. Phones (a coarse pointer on a small screen) march
  // half the steps into a quarter-resolution target; any other device that turns out slow in
  // its first seconds of ECLIPSE steps down to the same, once. ?fxq=low or ?fxq=high fixes the
  // tier, to compare the two on one screen.
  var fxQuality = new URLSearchParams(location.search).get('fxq');
  var phone = window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 600;
  var raysTier = fxQuality === 'low' || fxQuality === 'high' ? fxQuality : phone ? 'low' : 'high';
  var tierWatch = fxQuality || raysTier === 'low' ? null : { since:0, frames:[] };
  function sizeRays(){
    var shift = raysTier === 'low' ? 2 : 1;
    var rw = Math.max(2, rtScene.width >> shift), rh = Math.max(2, rtScene.height >> shift);
    if(rtRays.width !== rw || rtRays.height !== rh) rtRays.setSize(rw, rh);
    compMat.uniforms.uRaysTexel.value.set(1 / rw, 1 / rh);
    canvas.dataset.rays = raysTier;
  }
  // Frame intervals while the rays run: a second of warm-up, then a second and a half of
  // frames (at least eight). Hiding the page or scrolling the hero away restarts the warm-up.
  // A median over 28 ms (under ~36 fps) steps down.
  function watchTier(now, interval){
    if(!tierWatch.since){ tierWatch.since = now; tierWatch.frames.length = 0; return; }
    if(now - tierWatch.since < 1000) return;
    tierWatch.frames.push(interval);
    if(now - tierWatch.since < 2500 || tierWatch.frames.length < 8) return;
    tierWatch.frames.sort(function(a, b){ return a - b; });
    if(tierWatch.frames[tierWatch.frames.length >> 1] > 28){ raysTier = 'low'; sizeRays(); }
    tierWatch = null;
  }
  document.addEventListener('visibilitychange', function(){ if(tierWatch) tierWatch.since = 0; });

  // The name is part of the eclipse: its letters go into the occlusion mask, so a stroke hides
  // the sun and dims the flare, and the rays stream out between the letters. Each letter is
  // drawn where the page lays it out, redrawn when the layout or the fonts change.
  var nameMask = document.createElement('canvas'), nameMaskDirty = true;
  var nameTexture = new THREE.CanvasTexture(nameMask);
  nameTexture.minFilter = THREE.LinearFilter; nameTexture.generateMipmaps = false;
  var nameMaskMat = new THREE.ShaderMaterial({
    uniforms:{ tName:{ value:nameTexture } },
    vertexShader: POST_VERT,
    fragmentShader:'precision mediump float; uniform sampler2D tName; varying vec2 vUv;' +
      ' void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, texture2D(tName, vUv).a); }',
    transparent:true, depthTest:false, depthWrite:false
  });
  function drawNameMask(){
    nameMaskDirty = false;
    var box = canvas.getBoundingClientRect();
    nameMask.width = rtOcc.width; nameMask.height = rtOcc.height;
    var context = nameMask.getContext('2d');
    context.setTransform(rtOcc.width / box.width, 0, 0, rtOcc.height / box.height, 0, 0);
    context.fillStyle = '#fff';
    if(lettersDirty) measureLetters();
    nameLetters.forEach(function(letter){
      var style = getComputedStyle(letter.el), character = letter.el.textContent;
      context.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      var ascent = context.measureText(character).fontBoundingBoxAscent || letter.h * .8;
      context.fillText(character, letter.x, letter.y + ascent);
    });
    nameTexture.needsUpdate = true;
  }
  if('ResizeObserver' in window) new ResizeObserver(function(){ nameMaskDirty = lettersDirty = true; }).observe(heroName);
  if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function(){ nameMaskDirty = lettersDirty = true; });

  // Render the solid bodies with one material and the ring's grains with the pass's own;
  // stars, lines, labels and the glow shell step aside.
  function renderPass(material, dustMat, target, clearHex){
    var hidden = [], swapped = [];
    scene.traverse(function(object){
      if(object === ringDust){ swapped.push(object, object.material); object.material = dustMat; }
      else if(object.visible && (object.isPoints || object.isLine || object.isSprite || object === atmo)){
        object.visible = false; hidden.push(object);
      }else if(object.isMesh && object !== ring){ swapped.push(object, object.material); object.material = material; }
    });
    renderer.setClearColor(clearHex, 1);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setClearColor(isDay ? 0xdce5f3 : 0x000000, 1);
    for(var i = 0; i < swapped.length; i += 2) swapped[i].material = swapped[i + 1];
    hidden.forEach(function(object){ object.visible = true; });
  }

  // Where the planet sits on screen, in CSS pixels, for the eclipse lighting.
  var fxCenter = new THREE.Vector3();
  function planetOnScreen(){
    fxCenter.copy(rig.position).project(camera);
    return { x:(fxCenter.x + 1) * canvas.clientWidth / 2, y:(1 - fxCenter.y) * canvas.clientHeight / 2 };
  }
  function ease(current, target, dt, speed){ return current + (target - current) * (1 - Math.exp(-dt * speed)); }

  // The sun sweeps behind the name and planet, then returns from the left.
  var sunTarget = new THREE.Vector3(), sunUp = new THREE.Vector3(0, 1, 0), sunRight = new THREE.Vector3();
  var sunTilt = new THREE.Quaternion(), sunTurn = new THREE.Quaternion(), sunProbe = new THREE.Vector3();
  function sweepLight(out, angle){
    sunTurn.setFromAxisAngle(sunUp, -angle);
    return out.copy(sunTarget).applyQuaternion(sunTilt).applyQuaternion(sunTurn);
  }
  function screenOf(L, w, h, tanHalf){
    var back = Math.max(-L.z, .02);
    return { x:(1 + L.x / back / (tanHalf * camera.aspect)) * w / 2, y:(1 - L.y / back / tanHalf) * h / 2 };
  }
  // How far the sun can come back in from the left while its screen point (CSS pixels) still fits.
  function sweepUntil(fits, w, h, tanHalf){
    var lo = Math.PI, hi = Math.PI * 2;
    for(var i = 0; i < 18; i++){
      var mid = (lo + hi) / 2;
      if(fits(screenOf(sweepLight(sunProbe, mid), w, h, tanHalf))) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  // A letter lies in the glare when it is within about a quarter of the canvas height of the sun.
  function sunGlare(height){ return Math.max(90, height * .24); }
  function letterGap(letter, x, y){
    return Math.hypot(Math.max(letter.x - x, 0, x - (letter.x + letter.w)), Math.max(letter.y - y, 0, y - (letter.y + letter.h)));
  }
  // Start just outside the frame and keep drifting; Animation Off pauses the orbit.
  var sunDrift = 1 - .14 / (Math.PI * 2), sunPace = 1;
  function driftSun(dt){
    if(reduce) return;
    var at = compMat.uniforms.uSun.value, L = bodyUniforms.uLight.value;
    var inFrame = L.z < -.05 && at.x > -.3 && at.x < 1.3;
    sunPace += ((inFrame ? 1 : 2.5) - sunPace) * (1 - Math.exp(-dt * 1.5));
    sunDrift = (sunDrift + dt * sunPace * .012 / (Math.PI * 2)) % 1;
    P.sun = planetBaseline.sun + sunDrift;
  }
  // Day and eclipse lighting share the same sun direction and screen position.
  function aimSun(){
    var w = canvas.clientWidth, h = canvas.clientHeight, tanHalf = Math.tan(camera.fov * Math.PI / 360);
    sunTarget.copy(rig.position).sub(camera.position).normalize();
    sunRight.crossVectors(sunTarget, sunUp).normalize();
    sunTilt.setFromAxisAngle(sunRight, .02);
    // At rest it stands just inside the left edge, but never within the glare's reach of a letter:
    // where the name starts close to the edge it waits further out, beyond it on narrow screens.
    if(lettersDirty) measureLetters();
    var reach = sunGlare(h) * 1.15, edge = w * .038;
    var rest = sweepUntil(function(at){
      return at.x <= edge && nameLetters.every(function(letter){ return letterGap(letter, at.x, at.y) >= reach; });
    }, w, h, tanHalf);
    var turn = ((P.sun - planetBaseline.sun) % 1 + 1) % 1;
    var L = sweepLight(bodyUniforms.uLight.value, rest + turn * Math.PI * 2);
    var back = Math.max(-L.z, .02);
    compMat.uniforms.uSun.value.set(.5 + L.x / back / (tanHalf * camera.aspect) / 2, .5 + L.y / back / tanHalf / 2);
  }
  // The text's dark DOM veil sits above WebGL. Let the source pierce it locally, otherwise
  // even a white shader pixel becomes a grey dot. Rounded pixels avoid needless mask paints.
  var sunVeil=document.querySelector('.hero-veil'), sunVeilMask='';
  function updateSunVeil(amount,contact){
    var mask='', sun=compMat.uniforms.uSun.value;
    var opening=amount*THREE.MathUtils.smoothstep(contact,-1,-.45);
    if(opening>.005 && sun.x>-.2 && sun.x<1.2 && sun.y>-.2 && sun.y<1.2){
      var x=Math.round(sun.x*canvas.clientWidth), y=Math.round((1-sun.y)*canvas.clientHeight);
      var radius=Math.round(Math.max(90,Math.min(150,canvas.clientHeight*.19)));
      mask='radial-gradient(circle at '+x+'px '+y+'px,rgba(0,0,0,'+(1-opening).toFixed(2)+') 24px,#000 '+radius+'px)';
    }
    if(mask===sunVeilMask) return;
    sunVeilMask=mask;
    sunVeil.style.maskImage=mask;
    sunVeil.style.webkitMaskImage=mask;
  }
  // ECLIPSE shows that sun: how much of it stands behind what we see, and the name it shades.
  var nameRayGap = Infinity;
  function sunRayLength(nameGap, contact){
    var atName = 1 - THREE.MathUtils.smoothstep(nameGap, 0, 28);
    var atPlanet = 1 - THREE.MathUtils.smoothstep(contact, 1.5, 4.0);
    return .28 + .72 * Math.max(atName, atPlanet);
  }
  function updateSun(dt){
    var w = canvas.clientWidth, h = canvas.clientHeight;
    compMat.uniforms.uAspect.value = w / h;
    compMat.uniforms.uSunR.value = .22;
    compMat.uniforms.uDisc.value = Math.max(5, Math.min(w, h) * .009) / h;
    var amount = THREE.MathUtils.smoothstep(-bodyUniforms.uLight.value.z, -.1, .2);
    shadeName(amount, dt);
    // The backlit glow (the limb's forward scatter and the rays) waits for the planet: faint
    // while the sun is still in open sky, it swells as the sun nears the limb and burns white
    // once the sun is behind the disc.
    var tanHalf = Math.tan(camera.fov * Math.PI / 360), sun = compMat.uniforms.uSun.value;
    planetNdc.copy(rig.position).project(camera);
    var reach = ringPlanetRadius.value / (camera.position.distanceTo(rig.position) * tanHalf * 2);
    var gap = Math.hypot((sun.x - (planetNdc.x + 1) / 2) * w / h, sun.y - (planetNdc.y + 1) / 2) / reach;
    compMat.uniforms.uPlanet.value.set((planetNdc.x + 1) / 2, (planetNdc.y + 1) / 2, reach);
    compMat.uniforms.uTotality.value = 1 - THREE.MathUtils.smoothstep(gap, .8, 1.35);
    compMat.uniforms.uBacklit.value = THREE.MathUtils.lerp(.15, 1.4, 1 - THREE.MathUtils.smoothstep(gap, .95, 1.8));
    // Measure contact against the actual sphere's angular silhouette, not its approximate
    // projected radius. Zero is centre-on-limb; one unit is the sun's small angular radius.
    var distance = camera.position.distanceTo(rig.position);
    var planetAngle = Math.asin(Math.min(.99, ringPlanetRadius.value / distance));
    var separation = Math.acos(THREE.MathUtils.clamp(sunTarget.dot(bodyUniforms.uLight.value), -1, 1));
    var projection = 1 + Math.pow((sun.x - .5) * 2 * tanHalf * camera.aspect, 2) + Math.pow((sun.y - .5) * 2 * tanHalf, 2);
    var sunAngle = Math.max(.0001, compMat.uniforms.uDisc.value * 2 * tanHalf / projection);
    var contact = (separation - planetAngle) / sunAngle;
    // Short in open sky; full behind the name and a quick extension at the planet's rim.
    compMat.uniforms.uRayLength.value = sunRayLength(nameRayGap, contact);
    compMat.uniforms.uBurst.value = 1 - THREE.MathUtils.smoothstep(contact, 1.0, 12.0);
    // A single optical flash at contact, not a repeating time-based strobe.
    compMat.uniforms.uFlash.value = Math.exp(-Math.pow((contact + .2) / 1.3, 2));
    updateSunVeil(amount,contact);
    return amount;
  }
  var planetNdc = new THREE.Vector3();

  // The name casts no shadow. Where the sun passes behind the name, the letters inside its
  // glare eclipse it: they dim to a light gray, the light
  // spills round their edges, the nearest most, and they turn white again as the sun moves on.
  function shadeName(amount, dt){
    var canvasBox = canvas.getBoundingClientRect(), nameBox = heroName.getBoundingClientRect();
    var home = planetOnScreen(), planetR = dragDiameter / 2.08;
    var sx = compMat.uniforms.uSun.value.x * canvasBox.width, sy = (1 - compMat.uniforms.uSun.value.y) * canvasBox.height;
    var covered = 1 - THREE.MathUtils.smoothstep(Math.hypot(sx - home.x, sy - home.y), planetR * .9, planetR * 1.12);
    var light = amount * (1 - covered);
    var nx = nameBox.left - canvasBox.left, ny = nameBox.top - canvasBox.top;
    var gapX = Math.max(nx - sx, 0, sx - (nx + nameBox.width)), gapY = Math.max(ny - sy, 0, sy - (ny + nameBox.height));
    nameRayGap = Math.hypot(gapX, gapY);
    if(isDay){ clearName(); if(cam.exposure !== 1 || nameBlur) resetCamera(); return; }
    var behind = 1 - THREE.MathUtils.smoothstep(nameRayGap, 0, 150);
    var inFrame = sx > -40 && sy > -40 && sx < canvasBox.width + 40 && sy < canvasBox.height + 40 ? 1 : 0;
    if(lettersDirty) measureLetters();
    var glare = sunGlare(canvasBox.height), strongest = 0;
    nameLetters.forEach(function(letter){
      letter.silhouette = Math.round(light * inFrame * (1 - THREE.MathUtils.smoothstep(letterGap(letter, sx, sy), glare * .3, glare * 1.15)) * 100) / 100;
      strongest = Math.max(strongest, letter.silhouette);
    });
    // Only letters in the sun's glare glow round their edges.
    setNameShadow('');
    if(strongest <= 0) unshadeLetters();
    else{
      nameLetters.forEach(function(letter){
        var s = letter.silhouette, layers = [], color = '';
        if(s > 0){
          layers.push('0 0 1px rgba(255,255,255,' + (.9 * s).toFixed(2) + ')',
            '0 0 5px rgba(255,255,255,' + (.6 * s).toFixed(2) + ')',
            '0 0 16px rgba(255,255,255,' + (.35 * s).toFixed(2) + ')');
          // Keep the eclipse readable: English dims to #d4d4d4, Korean only to #ebebeb.
          var v = Math.round(letter.from + (letter.to - letter.from) * s);
          color = 'rgb(' + v + ',' + v + ',' + v + ')';
        }
        var shadow = layers.join(',');
        if(shadow !== letter.shadow){ letter.el.style.textShadow = shadow; letter.shadow = shadow; }
        if(color !== letter.color){ letter.el.style.color = color; letter.color = color; }
      });
    }
    runCamera(light * inFrame, behind * light, dt);
  }
  function setNameShadow(value){
    if(value !== nameShadow){ heroName.style.textShadow = value; nameShadow = value; }
  }
  function unshadeLetters(){
    nameLetters.forEach(function(letter){
      if(letter.shadow){ letter.el.style.textShadow = ''; letter.shadow = ''; }
      if(letter.color){ letter.el.style.color = ''; letter.color = ''; }
    });
  }
  function clearName(){
    setNameShadow('');
    unshadeLetters();
  }

  // Like a phone camera meeting a sudden bright light. Auto exposure follows the sun's
  // brightness with a lag and a small overshoot (a spring), so the frame dims a beat late and
  // settles. When the light behind the name jumps, autofocus hunts: the name blurs, pulls in
  // and out a couple of times, and settles sharp, leaving only a trace of veiling glare.
  var cam = { exposure:1, velocity:0, glare:0, hunt:0, age:9 };
  function runCamera(sunInFrame, backlight, dt){
    dt = Math.min(dt, .05);
    var target = 1 - .3 * sunInFrame;
    if(reduce){ cam.exposure = target; cam.velocity = 0; }
    else{
      cam.velocity += ((target - cam.exposure) * 38 - cam.velocity * 7.5) * dt;
      cam.exposure += cam.velocity * dt;
    }
    var jump = backlight - cam.glare;
    if(jump > .015 && !reduce){ cam.hunt = Math.min(1, cam.hunt * Math.exp(-cam.age * 1.6) + jump * 3.2); cam.age = 0; }
    cam.glare = backlight;
    cam.age += dt;
    var hunting = cam.hunt * Math.exp(-cam.age * 1.6) * (.55 + .45 * Math.cos(cam.age * 13));
    applyCamera((hunting * 14 + backlight * 3).toFixed(1));
  }
  function applyCamera(blur){
    compMat.uniforms.uExposure.value = cam.exposure;
    // The name follows the exposure only halfway, so it stays readable.
    var nameExposure = 1 - (1 - cam.exposure) * .5;
    // Keep a readable core while focus hunting drives the surrounding lens bloom.
    var b = Number(blur), focusBlur = Math.min(.6, b * .12), bloom = Math.min(.75, b / 9);
    var filter = (b === 0 ? '' : 'blur(' + focusBlur.toFixed(2) + 'px) drop-shadow(0 0 ' + (b * 1.4).toFixed(1) + 'px rgba(255,255,255,' + bloom.toFixed(2) + '))'
      + ' drop-shadow(0 0 ' + (b * 4).toFixed(1) + 'px rgba(190,215,255,' + (bloom * .45).toFixed(2) + ')) ')
      + (Math.abs(nameExposure - 1) > .005 ? 'brightness(' + nameExposure.toFixed(3) + ')' : '');
    if(filter !== nameBlur){ heroName.style.filter = filter; nameBlur = filter; }
  }
  function resetCamera(){
    cam.exposure = 1; cam.velocity = 0; cam.glare = 0; cam.hunt = 0; cam.age = 9;
    applyCamera('0.0');
  }

  var motion = window.penumbraMotion;
  var reduce = !motion.enabled;
  var sceneDirty = true;
  function invalidateScene(){ sceneDirty = true; }
  motion.subscribe(function(enabled){
    reduce = !enabled;
    lastFrame = performance.now();
    frames = 0; fpsT = lastFrame;
    if(reduce){ clearRingBrush(); ringHeld=false; ringScatter.value=0; }
    invalidateScene();
  });
  ['input','change','click','pointerup','keydown'].forEach(function(type){
    heroEl.addEventListener(type,invalidateScene,{passive:true});
  });
  heroEl.addEventListener('pointermove',function(){ if(activePointer !== null) invalidateScene(); },{passive:true});
  window.addEventListener('resize',invalidateScene,{passive:true});
  window.addEventListener('penumbra-theme-change',invalidateScene);
  document.addEventListener('visibilitychange',function(){
    lastFrame = performance.now();
    invalidateScene();
  });
  if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',invalidateScene);

  var visible = true;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){ visible = en[0].isIntersecting; lastFrame=performance.now(); invalidateScene(); },{threshold:0.01}).observe(canvas);
  }

  var dragCenter = new THREE.Vector3();
  var renderWidth=0, renderHeight=0, renderDpr=0;
  function resize(){
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.25 : 1.6);
    // r128 setPixelRatio also calls setSize. Avoid resetting the same drawing
    // buffer and updating projection/hit-area styles on every animation frame.
    // Keep measuring here so CSS layout, zoom and display-DPR changes are caught.
    if(w===renderWidth && h===renderHeight && dpr===renderDpr) return;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    // Keep the crescent clear of the title, including tablet-width previews.
    var mobile = w <= 600;
    var viewHeight = 2 * camera.position.z * Math.tan(camera.fov*Math.PI/360);
    var centerFraction = w <= 1040 ? 0.71 : 0.69;
    rig.position.x = mobile ? 0.08 : (centerFraction-0.5)*viewHeight*camera.aspect;
    rig.position.y = mobile ? -0.56 : 0.08;
    var scale = mobile ? 0.51 : Math.min(1.0,w/1200);
    rig.scale.setScalar(scale);
    camera.updateMatrixWorld();
    dragCenter.copy(rig.position).project(camera);
    dragDiameter=2.08*scale*h/viewHeight;
    dragControl.style.left=((dragCenter.x+1)*w/2)+'px';
    dragControl.style.top=((1-dragCenter.y)*h/2)+'px';
    dragControl.style.width=dragControl.style.height=dragDiameter+'px';
    dragControl.hidden=false;
    atmo.material.uniforms.uRp.value=scale;
    atmo.material.uniforms.uRs.value=ATMO_R*scale;
    ringPlanetRadius.value=scale;
    dustProjection.value=h*dpr/(2*Math.tan(camera.fov*Math.PI/360));
    starMaterial.uniforms.uDpr.value=dpr;
    starMaterial.uniforms.uAspect.value=camera.aspect;

    var pw = Math.max(2, Math.floor(w*dpr)), ph = Math.max(2, Math.floor(h*dpr));
    if(rtScene.width !== pw || rtScene.height !== ph){
      rtScene.setSize(pw, ph);
      var bw = Math.max(2, pw>>2), bh = Math.max(2, ph>>2);
      rtA.setSize(bw, bh); rtB.setSize(bw, bh);
      blurMat.uniforms.uDir.value.set(1/bw, 1/bh);
      rtOcc.setSize(pw, ph);
      compMat.uniforms.uOccTexel.value.set(1 / rtOcc.width, 1 / rtOcc.height);
      nameMaskDirty = lettersDirty = true;
      sizeRays();
    }
    renderWidth=w; renderHeight=h; renderDpr=dpr;
  }
  window.addEventListener('resize', resize);
  resize();

  var elRot = document.getElementById('t-rot'),
      elInc = document.getElementById('t-inc'),
      elFps = document.getElementById('t-fps');

  var t0 = performance.now(), sceneTime = 0;
  var fpsT = t0, frames = 0, lastTele = 0, lastFrame=t0;

  function frame(now,captureOnly){
    if(!captureOnly) requestAnimationFrame(frame);
    var interval=captureOnly ? 0 : now-lastFrame;
    if(!captureOnly) lastFrame=now;
    if(!visible || document.hidden){ if(tierWatch) tierWatch.since = 0; return; }
    if(reduce && !sceneDirty) return;
    sceneDirty = false;
    resize();

    var dt=reduce ? 0 : Math.max(0,Math.min(interval/1000,0.05));
    sceneTime += dt;
    var t=sceneTime;
    stepRingBrush(dt,now);
    // Held, the thrown grains stay out; let go, they drift back into their orbits.
    ringScatter.value+=((ringHeld ? 1 : 0)-ringScatter.value)*(1-Math.exp(-dt*(ringHeld ? 10 : 2.2)));
    if(!ringHeld && ringScatter.value<.002) ringScatter.value=0;

    // 태양 방위각: every mode lights the planet from the same sun, before anything is drawn.
    driftSun(dt);
    aimSun();
    var eclipseAmount = updateSun(dt);
    uFwd.value = eclipseAmount * compMat.uniforms.uBacklit.value;
    if(!eclipseAmount){ updateSunVeil(0,0); if(compMat.uniforms.uExposure.value !== 1) resetCamera(); if(isDay) clearName(); }
    bodyUniforms.uTime.value  = t;
    orbitMoons.forEach(function(orbit){
      var angle=orbit.phase+t*orbit.speed;
      orbit.mesh.position.set(Math.cos(angle)*orbit.radius,Math.sin(angle)*orbit.radius,0.008);
    });
    bodyUniforms.uPen.value   = Math.max(P.pen, 0.012);
    uDens.value = P.atmo;

    // A restrained tilt connects the display to the manipulated planetary system.
    reticle.quaternion.copy(reticleRest).slerp(celestial.quaternion,0.22);

    orbitMoons[0].mesh.getWorldPosition(moonReticle.position);
    moonReticle.quaternion.copy(camera.quaternion);
    moonReticle.scale.copy(rig.scale);
    trackedPlanetView.copy(rig.position).applyMatrix4(camera.matrixWorldInverse);
    trackedFromPlanet.copy(moonReticle.position).applyMatrix4(camera.matrixWorldInverse).sub(trackedPlanetView);
    var trackTowardSun=-trackedFromPlanet.dot(bodyUniforms.uLight.value),trackSunlight=1;
    if(trackTowardSun>0){
      var axisDistance=trackedAxis.copy(bodyUniforms.uLight.value).multiplyScalar(trackTowardSun).add(trackedFromPlanet).length();
      var planetRadius=ringPlanetRadius.value,penWidth=bodyUniforms.uPen.value;
      trackSunlight=THREE.MathUtils.smoothstep(axisDistance,planetRadius*(1-penWidth),planetRadius*(1+penWidth));
    }
    moonMarker.material.opacity=0.20*trackSunlight;
    markerRay.set(camera.position,trackedAxis.copy(moonReticle.position).sub(camera.position).normalize());
    markerPlanet.set(rig.position,rig.scale.x);
    var markerOccluded=markerRay.intersectSphere(markerPlanet,markerHit)
      && markerHit.distanceTo(camera.position)<moonReticle.position.distanceTo(camera.position)-orbitMoons[0].size*rig.scale.x;
    moonReticle.visible=trackSunlight>0.01 && !markerOccluded;

    if(isDay && eclipseAmount <= 0){
      // No solar light to composite while the sun is behind the viewer.
      // The same geometry and lighting remain, with no extra render target or animation loop.
      renderer.setRenderTarget(null);
      renderer.render(scene,camera);
    }else{
    // 씬 → 오프스크린
    renderer.setRenderTarget(rtScene);
    // autoClear already clears this target immediately before rendering.
    renderer.render(scene, camera);

    // Bloom the scene only at night; a pale sky is not a light source.
    if(!isDay){
    cutMat.uniforms.tD.value = rtScene.texture;
    drawPost(cutMat, rtA);

    // 가로·세로 블러 2왕복
    var dx = blurMat.uniforms.uDir.value.x, dy = blurMat.uniforms.uDir.value.y;
    for(var pass=0; pass<2; pass++){
      blurMat.uniforms.tD.value = rtA.texture;
      blurMat.uniforms.uDir.value.set(dx, 0);
      drawPost(blurMat, rtB);
      blurMat.uniforms.tD.value = rtB.texture;
      blurMat.uniforms.uDir.value.set(0, dy);
      drawPost(blurMat, rtA);
    }
    blurMat.uniforms.uDir.value.set(dx, dy);
    }

    // With the sun behind the viewer there is nothing to mask or scatter.
    if(eclipseAmount > 0){
      renderPass(occluderMaterial, dustOccluder, rtOcc, 0xffffff);
      if(nameMaskDirty) drawNameMask();
      renderer.autoClear = false;
      drawPost(nameMaskMat, rtOcc);
      renderer.autoClear = true;
      compMat.uniforms.tOcc.value = rtOcc.texture;
      drawPost(raysMats[raysTier], rtRays);
      compMat.uniforms.tRays.value = rtRays.texture;
      compMat.uniforms.uEclipse.value = eclipseAmount;
      if(tierWatch && !reduce) watchTier(now, interval);
    }else compMat.uniforms.uEclipse.value = 0;

    // 합성 → 화면
    compMat.uniforms.tScene.value = rtScene.texture;
    compMat.uniforms.tBloom.value = rtA.texture;
    drawPost(compMat, null);
    }

    if(!sceneReady){
      document.querySelector('.hero').classList.add('has-planet-renderer');
      sceneReady=true;
    }

    // 텔레메트리
    if(reduce) elFps.textContent = '일시정지';
    frames++;
    if(now - lastTele > 120){
      lastTele = now;
      elRot.textContent = ((t*0.009*180/Math.PI) % 360).toFixed(1) + '°';
      elInc.textContent = ((P.sun % 1)*360).toFixed(1) + '°';
    }
    if(!reduce && now - fpsT > 1000){
      elFps.textContent = Math.round(frames*1000/(now-fpsT)) + ' fps';
      frames = 0; fpsT = now;
    }
  }
  window.addEventListener('penumbra-theme-paint',function(){
    invalidateScene(); frame(performance.now(),true);
  });
  requestAnimationFrame(frame);
})();
