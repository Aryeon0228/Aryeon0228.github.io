(() => {
  'use strict';
  function createImpactGame(canvas, options = {}) {
  if (!canvas) throw new TypeError('A canvas is required.');
  const tr = (key, values) => window.impactI18n.t(key, values);
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const passive = !!options.passive;
  const manual = !!options.manual;
  let muted = options.silent === undefined ? passive : !!options.silent;
  let inputEnabled = options.inputEnabled !== false;
  let disposed = false, animationFrame = null, comparisonScene = false;
  let experience = false, freeAuto = false;
  const listeners = [];
  function listen(target, type, handler, settings) {
    target.addEventListener(type, handler, settings);
    listeners.push(() => target.removeEventListener?.(type, handler, settings));
  }
  const seed = Number.isFinite(options.seed) ? options.seed >>> 0 : null;
  let randomState = seed ?? 0;
  function random() {
    if (seed === null) return Math.random();
    randomState += 0x6D2B79F5;
    let n = randomState;
    n = Math.imul(n ^ n >>> 15, n | 1);
    n ^= n + Math.imul(n ^ n >>> 7, n | 61);
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  }
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = 1100, H = 740, TAU = Math.PI * 2;
  const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
  const lerp = (a,b,t) => a+(b-a)*t;
  const defaults = {screenflash:0,lighting:0,camerakick:0,variation:0,casings:0,dust:0,scorch:0,oil:0,wreck:0,slowmo:0,hitstop:60,hitstun:150,shake:7,zoom:4,recoil:12,knockback:35,squash:22,flash:80,damage:1,muzzle:75,trail:1,particles:25,shockwave:1,defeatburst:40,shotsound:35,hitsound:35,breaksound:35};
  const limits = {screenflash:25,lighting:100,camerakick:18,variation:70,casings:1,dust:24,scorch:18,oil:20,wreck:10,slowmo:80,hitstop:140,hitstun:300,shake:16,zoom:8,recoil:24,knockback:70,squash:35,flash:180,damage:1,muzzle:120,trail:1,particles:50,shockwave:1,defeatburst:80,shotsound:100,hitsound:100,breaksound:100};
  const effects = Object.fromEntries(Object.entries(defaults).map(([id,value])=>[id,{on:value>0&&id!=='hitstun',value}]));
  const keys = new Set(), pointerKeys = new Map();
  let auto=false, paused=false, reduced=false, reducedCache=null, applyingReduced=false, shooting=false;
  const comboWindow = 1.8;
  let comboAbove = false;
  let player, targets, bullets, motes, rings, texts, hits, shots, destroyed, combo, lastHit, lastWave;
  let elapsed=0, realTime=0, freeze=0, shake=0, zoom=0, muzzle=0, shotCooldown=0, slashCooldown=0, slash=0, recoil=0;
  let aim={x:800,y:370}, aimAngle=0, pointerInside=false, lastFrame=0, view={scale:1,x:0,y:0};
  let audio=null, master=null, noiseBuffer=null, soundReady=false, lastStats=0;
  let marks=[],wrecks=[],lights=[],screenFlash=0,flashGate=0,kickX=0,kickY=0,slowTime=0,slowAmount=0;
  const audioSources = new Map();
  const soundEffects = new Set(['shotsound','hitsound','breaksound']);
  let cssW=1,cssH=1,dpr=1;
  const enabled = id => effects[id].on && effects[id].value>0;
  const value = id => enabled(id)?effects[id].value:0;
  const event = (name,detail) => { if(!passive&&!disposed)window.dispatchEvent(new CustomEvent(name,{detail})); };
  const getState = () => ({effects:structuredClone(effects),experience,auto,paused,reduced,hits,shots,destroyed,combo,
    player:{x:player.x,y:player.y},targets:targets.map(t=>({x:t.x+t.ox,y:t.y+t.oy,hp:t.hp,respawn:t.respawn,hitstun:t.hitstun,flash:t.flash,squash:t.squash})),
    bullets:bullets.length,particles:motes.length,freeze,shake,soundReady,
    feedback:{zoom,recoil,muzzle,impactParticles:motes.filter(p=>p.effect==='particles').length,defeatParticles:motes.filter(p=>p.effect==='defeatburst').length,shockwaves:rings.length,damageNumbers:texts.length,
      screenFlash,cameraKick:Math.hypot(kickX,kickY),slowTime,timeScale:slowTime>0?1-slowAmount:1,lights:lights.length,marks:marks.length,wrecks:wrecks.length,
      casings:motes.filter(p=>p.effect==='casings').length,dust:motes.filter(p=>p.effect==='dust').length,oil:motes.filter(p=>p.effect==='oil').length,
      wallMarks:marks.filter(p=>p.effect==='scorch').length,oilMarks:marks.filter(p=>p.effect==='oil').length,bulletVariation:bullets.map(b=>b.variant)}});
  const settings = () => event('impact:settings', getState());
  function stats(){event('impact:stats',{hits,shots,combo,destroyed,active:Object.values(effects).filter(e=>e.on&&e.value>0).length,paused,auto});}
  function setExperience(active) {
    if (active && !experience) freeAuto = auto;
    if (experience && !active) {
      auto = freeAuto;
      aim = {x:800,y:370};
      aimAngle = 0;
    }
    experience = !!active;
    if (experience) auto = false;
    keys.clear();pointerKeys.clear();shooting=false;pointerInside=false;
    reset();
  }
  function reset(){
    comparisonScene=experience;
    stopSounds();
    randomState=seed??0;
    player={x:295,y:385,vx:0,vy:0};
    targets=[{x:795,y:210},{x:825,y:385},{x:755,y:560}].map((t,i)=>({...t,i,ox:0,oy:0,vx:0,vy:0,hp:100,respawn:0,hitstun:0,flash:0,wobble:0,squash:0}));
    if(experience){
      player.x=385;
      targets=targets.slice(0,1);
      Object.assign(targets[0],{x:695,y:385});
      aim={x:695,y:385};aimAngle=0;
      shooting=false;pointerInside=false;keys.clear();pointerKeys.clear();
    }
    bullets=[];motes=[];rings=[];texts=[];hits=0;shots=0;destroyed=0;combo=0;lastHit=lastWave=-Infinity;comboAbove=false;
    marks=[];wrecks=[];lights=[];screenFlash=0;flashGate=0;kickX=0;kickY=0;slowTime=0;slowAmount=0;
    elapsed=0;freeze=0;shake=0;zoom=0;muzzle=0;shotCooldown=0;slashCooldown=0;slash=0;recoil=0;
    if(cssW>1)resize();
    stats();
  }
  // A repeatable, close-up scene; effect settings are deliberately not reset.
  function resetComparisonScene(kind = 'shoot') {
    reset();
    comparisonScene = true;
    auto=false;paused=false;shooting=false;pointerInside=false;
    keys.clear();pointerKeys.clear();realTime=0;lastFrame=0;lastStats=0;
    player={x:kind==='melee'?470:340,y:385,vx:0,vy:0};
    targets=[{x:kind==='melee'?610:730,y:385,i:0,ox:0,oy:0,vx:0,vy:0,hp:kind==='break'?10:100,respawn:0,hitstun:0,flash:0,wobble:0,squash:0}];
    aim=kind==='wall'?{x:W-10,y:170}:{x:targets[0].x,y:targets[0].y};aimAngle=Math.atan2(aim.y-player.y,aim.x-player.x);
    if(kind==='wall')comparisonScene=false;
    if(master)master.gain.setTargetAtTime(muted?0:1,audio.currentTime,.025);
    resize();
  }
  function setInputEnabled(value) {
    inputEnabled=!!value;
    keys.clear();pointerKeys.clear();shooting=false;pointerInside=false;
  }
  function setMuted(value) {
    muted=!!value;
    if(muted)stopSounds();
    if(master)master.gain.setTargetAtTime(muted||paused?0:1,audio.currentTime,.025);
  }
  function setEffect(id,on,n){
    if(!effects[id])return;
    if(reduced&&!applyingReduced){reduced=false;reducedCache=null;}
    effects[id].on=!!on;
    if(Number.isFinite(Number(n)))effects[id].value=clamp(Number(n),0,limits[id]);
    if(id==='shake'&&!enabled(id))shake=0;
    if(!enabled(id)){
      motes=motes.filter(p=>p.effect!==id);marks=marks.filter(p=>p.effect!==id);
      if(id==='wreck')wrecks=[];
      if(id==='lighting')lights=[];
      if(id==='screenflash')screenFlash=0;
      if(id==='camerakick'){kickX=0;kickY=0;}
      if(id==='slowmo'){slowTime=0;slowAmount=0;}
      if(id==='variation')bullets.forEach(b=>b.variant=1);
      if(id==='particles'||id==='defeatburst')motes=motes.filter(p=>p.effect!==id);
      if(id==='shockwave')rings=[];
      if(id==='damage')texts=[];
      if(id==='muzzle')muzzle=0;
      if(id==='zoom')zoom=0;
      if(id==='hitstun')targets.forEach(t=>t.hitstun=0);
      if(id==='squash')targets.forEach(t=>t.squash=0);
      if(soundEffects.has(id))stopSounds(id);
    }
    if(id==='recoil'&&!enabled(id))recoil=0;
    if(id==='knockback'&&!enabled(id))targets.forEach(t=>{t.ox=0;t.oy=0;t.vx=0;t.vy=0;t.wobble=0;});
    if(id==='hitstop'&&!enabled(id))freeze=0;
    if(id==='flash'&&!enabled(id))targets.forEach(t=>t.flash=0);
    settings();stats();
  }
  function setAll(on){Object.keys(effects).forEach(id=>setEffect(id,on,effects[id].value));}
  function setPaused(v){paused=!!v;shooting=false;keys.clear();pointerKeys.clear();if(paused)stopSounds();if(master)master.gain.setTargetAtTime(paused||muted?0:1,audio.currentTime,.025);settings();stats();}
  function setReduced(v){
    if(v===reduced)return;
    reduced=!!v;
    applyingReduced=true;
    if(reduced){reducedCache=structuredClone(effects);['shake','zoom','hitstop','hitstun','squash','flash','muzzle','particles','shockwave','defeatburst','screenflash','lighting','camerakick','dust','oil','casings','slowmo'].forEach(id=>setEffect(id,false,effects[id].value));}
    else if(reducedCache){for(const [id,e] of Object.entries(reducedCache))setEffect(id,e.on,e.value);reducedCache=null;}
    applyingReduced=false;settings();
  }
  function unlockAudio(){
    if(muted||disposed)return;
    try{
      if(!audio){
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
        audio=new AC();master=audio.createGain();master.gain.value=paused?0:1;master.connect(audio.destination);
        noiseBuffer=audio.createBuffer(1,audio.sampleRate*.3,audio.sampleRate);
        // Audio initialization must not advance the visual effect seed.
        const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended')audio.resume().then(()=>{soundReady=audio.state==='running';}).catch(()=>{soundReady=false;});
      soundReady=audio.state==='running';
    }catch{}
  }
  function trackSound(effect, source, ...nodes) {
    audioSources.set(source,effect);
    source.onended=()=>{
      audioSources.delete(source);
      source.disconnect?.();
      nodes.forEach(node=>node.disconnect?.());
    };
  }
  function stopSounds(effect = null) {
    for(const [source,sourceEffect] of audioSources){
      if(effect&&effect!==sourceEffect)continue;
      try{source.stop();}catch{}
      source.onended();
    }
  }
  function tone(effect,freq,end,duration,gain,type='sine',volume=value(effect)){
    const t=audio.currentTime,osc=audio.createOscillator(),g=audio.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain*volume/100*.42,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(g);g.connect(master);trackSound(effect,osc,g);osc.start(t);osc.stop(t+duration+.02);
  }
  function sound(kind){
    const effect=kind==='shot'?'shotsound':kind==='break'?'breaksound':'hitsound';
    if(muted||!enabled(effect)||!audio||audio.state!=='running'||paused||disposed)return;
    if(kind==='shot'){tone(effect,260,80,.065,.11,'triangle');return;}
    impactSound(effect,kind==='break'||kind==='melee');
  }
  // Shared synthesis keeps the teaching example and actual hit sound consistent.
  function impactSound(effect,heavy,layer='both',volume=value(effect)){
    if(layer!=='high')tone(effect,heavy?110:170,42,heavy?.22:.12,heavy?.45:.27,'sine',volume);
    if(layer==='low')return;
    tone(effect,heavy?540:900,heavy?170:340,.065,.1,'triangle',volume);
    const t=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
    src.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=heavy?2000:3800;
    g.gain.setValueAtTime((heavy?.32:.2)*volume/100*.42,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
    src.connect(filter);filter.connect(g);g.connect(master);trackSound(effect,src,filter,g);src.start(t);src.stop(t+.15);
  }
  async function previewImpactSound(layer){
    if(!['low','high','both'].includes(layer)||muted||disposed)return 'unavailable';
    if(paused)return 'paused';
    unlockAudio();
    try{if(audio?.state==='suspended')await audio.resume();}catch{return 'unavailable';}
    if(disposed||muted||paused||audio?.state!=='running')return 'unavailable';
    // Preview has its own source group and never changes the deck or its stored volume.
    stopSounds('preview');impactSound('preview',false,layer,30);
    return 'played';
  }
  function burst(effect,x,y,angle,heavy=false){
    if(!enabled(effect))return;
    const defeat=effect==='defeatburst';
    const n=Math.round(value(effect)*(heavy&&!defeat?1.6:1));
    for(let i=0;i<n;i++){
      const a=defeat?random()*TAU:angle+Math.PI+(random()-.5)*3.4,speed=90+random()*(defeat?390:330);
      motes.push({effect,x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.16+random()*(defeat?.64:.42),max:defeat?.8:.6,size:1.5+random()*(defeat?6:3.5),color:defeat?(i%2?'#ff7735':'#ffbb58'):i%3===0?'#5bd6ff':i%3===1?'#ffbb58':'#ff7735',type:i%4===0?'line':'square'});
    }
    if(motes.length>900)motes.splice(0,motes.length-900);
  }
  function lightAt(x,y,life=.16){
    if(!enabled('lighting'))return;
    lights.push({x,y,life,max:life});if(lights.length>12)lights.shift();
  }
  function addMark(effect,x,y,size,angle=0){
    if(!enabled(effect))return;
    marks.push({effect,x,y,size,angle,life:effect==='scorch'?8:5});
    if(marks.length>100)marks.shift();
  }
  function softBurst(effect,x,y,angle){
    if(!enabled(effect))return;
    for(let i=0;i<value(effect);i++){
      const a=angle+Math.PI+(random()-.5)*3,speed=25+random()*100,life=effect==='oil'?.45+random()*.4:.5+random()*.5;
      motes.push({effect,type:effect,x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life,max:life,size:effect==='oil'?2+random()*3:5+random()*9,color:effect==='oil'?'#555c69':'#ad9b84'});
      if(effect==='oil')addMark('oil',x+Math.cos(a)*speed*.35,y+16+Math.sin(a)*speed*.2,2+random()*5,a);
    }
    if(motes.length>900)motes.splice(0,motes.length-900);
  }
  function hit(t,damage,a,x,y){
    if(t.respawn>0||t.hp<=0)return;
    t.hp=Math.max(0,t.hp-damage);hits++;combo=realTime-lastHit<comboWindow?combo+1:1;lastHit=realTime;
    if(combo===1)comboAbove=false;
    if(combo%10===0)lastWave=realTime;
    if(enabled('hitstop'))freeze=Math.max(freeze,value('hitstop')/1000);
    shake=Math.max(shake,value('shake')*(damage>10?1.3:1));
    zoom=Math.max(zoom,value('zoom')/100);
    if(enabled('screenflash')&&flashGate<=0){screenFlash=value('screenflash')/100;flashGate=.3;}
    if(enabled('camerakick')){kickX=-Math.cos(a)*value('camerakick');kickY=-Math.sin(a)*value('camerakick');}
    lightAt(x,y);softBurst('dust',x,y,a);softBurst('oil',x,y,a);
    // Repeated hits refresh the hold without banking multiple impulses.
    if(t.hitstun>0){t.vx=0;t.vy=0;}
    t.hitstun=t.hp>0?value('hitstun')/1000:0;
    if(enabled('knockback')){t.vx+=Math.cos(a)*value('knockback')*12;t.vy+=Math.sin(a)*value('knockback')*12;t.wobble=.2;}
    t.squash=enabled('squash')?.18:0;
    t.flash=value('flash')/1000;
    burst('particles',x,y,a,damage>10);
    if(enabled('shockwave'))rings.push({x,y,life:.25,max:.25,size:damage>10?82:48});
    if(enabled('damage'))texts.push({x:t.x+t.ox,y:t.y+t.oy-55,life:.7,text:damage.toString()});
    sound(damage>10?'melee':'hit');
    if(t.hp===0){
      destroyed++;t.respawn=1.3;burst('defeatburst',t.x+t.ox,t.y+t.oy,a,true);sound('break');
      if(enabled('wreck')){
        wrecks.push({x:t.x+t.ox,y:t.y+t.oy+45,angle:a*.3,life:value('wreck')});
        if(wrecks.length>20)wrecks.shift();
      }
      if(enabled('slowmo')){slowTime=.6;slowAmount=value('slowmo')/100;}
    }
    if(experience)event('impact:experience-hit',{hits,damage,hp:t.hp});
    stats();
  }
  function attack(kind='shoot'){
    if(disposed||paused||freeze>0)return false;
    if(experience && (kind!=='shoot'||targets[0].respawn>0))return false;
    if(kind==='melee'){
      if(slashCooldown>0)return false;
      slashCooldown=.55;slash=.23;recoil=value('recoil')*.6;shots++;sound('shot');
      for(const t of targets){const dx=t.x+t.ox-player.x,dy=t.y+t.oy-player.y,dist=Math.hypot(dx,dy);const diff=Math.atan2(Math.sin(Math.atan2(dy,dx)-aimAngle),Math.cos(Math.atan2(dy,dx)-aimAngle));if(dist<175&&Math.abs(diff)<1.1)hit(t,25,Math.atan2(dy,dx),t.x+t.ox-20*Math.cos(aimAngle),t.y+t.oy-20*Math.sin(aimAngle));}
      stats();return true;
    }
    if(shotCooldown>0)return false;
    // One repeatable tap per beat. Even the longest demo freeze ends before the next beat.
    shotCooldown=experience ? .55 : .2;recoil=value('recoil');muzzle=value('muzzle')/1000;shots++;
    const x=player.x+Math.cos(aimAngle)*41,y=player.y+Math.sin(aimAngle)*41;
    bullets.push({x,y,px:x,py:y,vx:Math.cos(aimAngle)*930,vy:Math.sin(aimAngle)*930,life:1.4,a:aimAngle,variant:enabled('variation')?1+(random()-.5)*2*value('variation')/100:1});
    lightAt(x,y,.1);
    if(enabled('casings')){
      const a=aimAngle+Math.PI/2;
      motes.push({effect:'casings',type:'casing',x:player.x+Math.cos(aimAngle)*20,y:player.y+Math.sin(aimAngle)*20,vx:Math.cos(a)*75,vy:Math.sin(a)*75,life:2,max:2,size:7,z:12,vz:105,angle:random()*TAU,color:'#c8b57e'});
      if(motes.length>900)motes.shift();
    }
    sound('shot');stats();return true;
  }
  function moveAxis(positive,negative){return [...positive].some(k=>keys.has(k))-[...negative].some(k=>keys.has(k));}
  function update(dt){
    realTime+=dt;
    // Envelopes use real time: hit stop cannot hold a full-screen flash or slow motion.
    screenFlash=Math.max(0,screenFlash-dt*3);flashGate=Math.max(0,flashGate-dt);
    kickX=lerp(kickX,0,Math.min(1,dt*16));kickY=lerp(kickY,0,Math.min(1,dt*16));
    for(const l of lights)l.life-=dt;lights=lights.filter(l=>l.life>0);
    const timeScale=slowTime>0?1-slowAmount:1;slowTime=Math.max(0,slowTime-dt);
    shake=Math.max(0,shake-dt*35);zoom=Math.max(0,zoom-dt*.16);
    if(realTime-lastHit>comboWindow)combo=0;
    if(experience)shotCooldown=Math.max(0,shotCooldown-dt);
    if(freeze>0){freeze=Math.max(0,freeze-dt);return;}
    dt*=timeScale;
    if(!experience)shotCooldown=Math.max(0,shotCooldown-dt);
    elapsed+=dt;muzzle=Math.max(0,muzzle-dt);slashCooldown=Math.max(0,slashCooldown-dt);slash=Math.max(0,slash-dt);recoil=lerp(recoil,0,Math.min(1,dt*24));
    const mx=moveAxis(['d','arrowright'],['a','arrowleft']),my=moveAxis(['s','arrowdown'],['w','arrowup']),len=Math.hypot(mx,my)||1;
    const speed=290;player.x=clamp(player.x+mx/len*speed*dt,72,W-72);player.y=clamp(player.y+my/len*speed*dt,130,H-95);player.vx=mx/len;player.vy=my/len;
    if(auto){const active=targets.filter(t=>t.respawn<=0);if(active.length){const nearest=active.reduce((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)<Math.hypot(b.x-player.x,b.y-player.y)?a:b);aim={x:nearest.x+nearest.ox,y:nearest.y+nearest.oy};}}
    aimAngle=Math.atan2(aim.y-player.y,aim.x-player.x);
    if(auto||shooting)attack('shoot');if(keys.has(' '))attack('melee');
    for(const t of targets){
      if(t.respawn>0){t.respawn-=dt;if(t.respawn<=0){t.hp=100;t.ox=0;t.oy=0;t.vx=0;t.vy=0;t.flash=0;t.squash=0;t.wobble=0;}continue;}
      // Only this robot's motion stops. Its flash keeps its own duration.
      t.flash=Math.max(0,t.flash-dt);
      const moveTime=Math.max(0,dt-t.hitstun);
      t.hitstun=Math.max(0,t.hitstun-dt);
      if(!moveTime)continue;
      t.wobble=Math.max(0,t.wobble-moveTime);t.squash=Math.max(0,t.squash-moveTime);
      t.vx+=(-t.ox*140-t.vx*16)*moveTime;t.vy+=(-t.oy*140-t.vy*16)*moveTime;
      t.ox+=t.vx*moveTime;t.oy+=t.vy*moveTime;
    }
    for(const b of bullets){
      b.px=b.x;b.py=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      for(const t of targets){
        if(t.respawn>0)continue;
        const tx=t.x+t.ox,ty=t.y+t.oy,dx=b.x-b.px,dy=b.y-b.py;
        const q=clamp(((tx-b.px)*dx+(ty-b.py)*dy)/(dx*dx+dy*dy||1),0,1),cx=b.px+dx*q,cy=b.py+dy*q;
        if(Math.hypot(cx-tx,cy-ty)<30){hit(t,10,b.a,cx,cy);b.life=-1;break;}
      }
      if(b.life>0&&(b.x<=10||b.x>=W-10||b.y<=100||b.y>=H-60)){
        addMark('scorch',clamp(b.x,12,W-12),clamp(b.y,102,H-62),value('scorch'),b.a);b.life=-1;
      }
    }
    bullets=bullets.filter(b=>b.life>0&&b.x>10&&b.x<W-10&&b.y>100&&b.y<H-60);
    for(const p of motes){
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.max(0,1-dt*3);p.vy*=Math.max(0,1-dt*3);p.life-=dt;
      if(p.type==='casing'){p.z+=p.vz*dt;p.vz-=420*dt;if(p.z<0){p.z=0;p.vz=Math.abs(p.vz)>25?-p.vz*.3:0;}if(p.z>0)p.angle+=dt*8;}
    }
    motes=motes.filter(p=>p.life>0);
    for(const m of marks)m.life-=dt;marks=marks.filter(m=>m.life>0);
    for(const w of wrecks)w.life-=dt;wrecks=wrecks.filter(w=>w.life>0);
    for(const r of rings)r.life-=dt;rings=rings.filter(r=>r.life>0);
    for(const t of texts){t.y-=dt*44;t.life-=dt;}texts=texts.filter(t=>t.life>0);
  }
  function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
  function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function circle(x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
  const worldText=size=>Math.max(size,11/view.scale);
  const uiFamily='"IBM Plex Sans KR", "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  function label(text,x,y,size,color,align='left',weight=400,mono=false){
    const family=mono?'"IBM Plex Mono", "IBM Plex Sans KR", ui-monospace, monospace':uiFamily;
    ctx.font=`${weight} ${size}px ${family}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);
  }
  function polygon(points,fill,stroke,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
  function floor(){
    ctx.fillStyle='#070707';ctx.fillRect(0,0,W,H);
    // Dimmer panels continue past the room so wide or tall canvases never show empty bands.
    const m=128, x0=-view.x/view.scale-m, y0=-view.y/view.scale-m, x1=(cssW-view.x)/view.scale+m, y1=(cssH-view.y)/view.scale+m;
    for(let y=100+Math.floor((y0-100)/64)*64;y<y1;y+=64)for(let x=34+Math.floor((x0-34)/64)*64;x<x1;x+=64){
      if(x>=34&&x<W-34&&y>=100&&y<H-60)continue;
      ctx.fillStyle=(((x-34)/64+(y-100)/64)%2+2)%2?'#090909':'#0b0b0b';ctx.fillRect(x+1,y+1,62,62);
    }
    // Floor panels give the test space a fixed reference for camera motion.
    for(let y=100;y<H-60;y+=64)for(let x=34;x<W-34;x+=64){ctx.fillStyle=((x-34)/64+(y-100)/64)%2?'#0c0c0c':'#101010';ctx.fillRect(x+1,y+1,62,62);}
    ctx.save();ctx.strokeStyle='rgba(255,255,255,.09)';ctx.lineWidth=1;
    ctx.strokeRect(34,100,W-68,H-160);
    for(let y=100;y<=H-60;y+=64){ctx.beginPath();ctx.moveTo(34,y);ctx.lineTo(W-34,y);ctx.stroke();}
    for(let x=34;x<W-34;x+=64){ctx.beginPath();ctx.moveTo(x,100);ctx.lineTo(x,H-60);ctx.stroke();}
    ctx.restore();
    for(const [x,y,sx,sy] of [[52,118,1,1],[W-52,118,-1,1],[52,H-78,1,-1],[W-52,H-78,-1,-1]]){line(x,y,x+22*sx,y,'#606060',2);line(x,y,x,y+22*sy,'#606060',2);}
    ctx.save();ctx.setLineDash([5,11]);line(590,125,590,H-85,'#303030');ctx.restore();
    if(!experience&&view.scale>=.6)label(tr('canvas.start'),150,H-112,13,'#a4a4a4');
    if(!experience&&view.scale>=.6)label(tr('canvas.zone'),W-160,H-112,13,'#a4a4a4','center');
    ctx.save();ctx.globalAlpha=.45;label('GAME FEEL',W/2,H/2-45,70,'#303030','center',500);label('TRAINING ROOM',W/2,H/2+18,16,'#505050','center',400,true);ctx.restore();
  }
  function drawMitt(x, y, tilt, outline, shade, face, rim) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.lineWidth = 1.6;
    round(-6.4, -8.4, 12.8, 16.8, 6.4, shade, outline);
    round(-5.6, -7.6, 11.2, 13.6, 5.6, rim);
    round(-5.6, -6.1, 11.2, 13.3, 5.6, face);
    ctx.restore();
  }

  // Layer rounded octagons to keep the target's beveled silhouette at small sizes.
  const targetShell = [
    [-26,-16], [-16,-26], [16,-26], [26,-16],
    [26,16], [16,26], [-16,26], [-26,16]
  ];

  function drawTargetShell(flash, surprised) {
    const outline = flash ? '#ffcc8e' : '#251311';
    const shade = flash ? '#ffd696' : '#ad3f21';
    const face = flash ? '#fff3d9' : '#ff8439';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.translate(0, 2);
    polygon(targetShell, shade, outline, 8);
    polygon(targetShell, shade, shade, 4);
    ctx.translate(0, -5);
    ctx.save();
    ctx.scale(1, .91);
    polygon(targetShell, null, outline, 7);
    polygon(targetShell, face, flash ? '#fffdf2' : '#ffb662', 4);
    polygon(targetShell, face);
    line(-22, -16, -16, -22, '#ffdfa1', 2.8);
    round(-20, -12, 40, 22, 8, flash ? '#ffdfaa' : '#321c23');
    const eye = flash ? '#a43b21' : '#ffdc98';
    for (const x of [-9, 7]) {
      if (surprised) circle(x, -1, 3.8, eye);
      else round(x - 4.4, -2.9, 8.8, 3.8, 1.9, eye);
    }
    round(-8, 17, 16, 3.2, 1.6, flash ? '#ffdcaa' : '#d95629');
    ctx.restore();
    const mitt = flash ? '#ffedcd' : '#b94a2f';
    const rim = flash ? '#fff9ed' : '#e47c50';
    drawMitt(-26, 13, -.45, outline, shade, mitt, rim);
    drawMitt(26, 11, .45, outline, shade, mitt, rim);
  }

  function drawTarget(t){
    const x=t.x+t.ox,y=t.y+t.oy;
    circle(t.x,t.y+26,45,null,'#343434',1);
    line(t.x-50,t.y+26,t.x-42,t.y+26,'#727272');line(t.x+42,t.y+26,t.x+50,t.y+26,'#727272');
    if(t.respawn>0){
      ctx.save();ctx.setLineDash([4,6]);circle(t.x,t.y,25,null,'#606060',1.5);ctx.restore();
      label(tr('canvas.respawning'),t.x,t.y+60,worldText(13),'#a4a4a4','center');return;
    }
    ctx.save();ctx.translate(x,y);ctx.scale(1, .45);circle(0,63,30,'#000000');ctx.restore();
    ctx.save();ctx.translate(x,y);
    if(t.squash>0&&enabled('squash')){const s=t.squash/.18*value('squash')/100;ctx.scale(1+s,1-s);}
    if(t.hitstun===0&&t.wobble>0)ctx.rotate(Math.sin(elapsed*60)*t.wobble*.32);
    const flash=t.flash>0&&enabled('flash');
    ctx.rotate(.065);
    drawTargetShell(flash, t.hitstun > 0 || flash || t.wobble > 0 || t.squash > 0);
    ctx.restore();
    if(experience){
      // A single 10-point hit must be visible even with every feedback card off.
      round(x-36,y-50,72,5,2,'#333333');
      round(x-36,y-50,72*t.hp/100,5,2,'#ffad60');
    }else for(let i=0;i<5;i++)round(x-29+i*12,y-47,9,3,1,i<t.hp/20?'#ffad60':'#333333');
    label(tr('canvas.target', {name:String.fromCharCode(65+t.i)}),t.x,t.y+67,worldText(13),'#a4a4a4','center');
  }
  function drawPlayer(){
    const x=player.x,y=player.y;
    ctx.save();ctx.translate(x,y);ctx.scale(1,.45);circle(0,65,28,'#000000');ctx.restore();
    ctx.save();ctx.translate(x,y);ctx.rotate(aimAngle);
    // The barrel moves independently: recoil never changes movement speed.
    round(12-recoil,-10,38,20,5,'#173765','#538fce');
    round(39-recoil,-7,11,14,2,'#b5eaff');
    if(muzzle>0&&enabled('muzzle')){
      ctx.save();ctx.translate(51-recoil,0);ctx.globalAlpha=Math.min(1,muzzle/.025);
      polygon([[0,-8],[13,-5],[28,0],[13,5],[0,8],[5,0]],'#ffb955');
      polygon([[0,-4],[12,0],[0,4]],'#fff2cb');ctx.restore();
    }
    ctx.save();ctx.rotate(-aimAngle);
    ctx.rotate(-.095);
    const outline = '#05152b';
    ctx.lineWidth = 1.8;
    round(-27, -27, 54, 56, 16, '#185ab2', outline);
    round(-26, -26, 52, 45, 15, '#6cddff');
    round(-26, -24, 52, 43, 14, '#30baf5');
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-21, -14);
    ctx.quadraticCurveTo(-19, -20, -13, -21);
    ctx.strokeStyle = '#9cedff';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    round(-20, -14, 40, 21, 8, '#082143');
    const ex = Math.cos(aimAngle) * 4;
    const ey = Math.sin(aimAngle) * 2;
    for (const x of [-7.5, 7.5]) {
      round(x + ex - 2.8, ey - 7.6, 5.6, 8.2, 2.8, '#baf6ff');
    }
    round(-8, 22, 16, 3.2, 1.6, '#3189e7');
    drawMitt(-24, 10, -.62, outline, '#154da8', '#2076df', '#56a9ff');
    drawMitt(24, 8, .62, outline, '#154da8', '#2076df', '#56a9ff');
    ctx.restore();ctx.restore();
    if(slash>0){
      const t=1-slash/.23,a=aimAngle-1.2+t*2.4;
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=1-t;
      ctx.beginPath();ctx.arc(0,0,145,-.6,.12);ctx.strokeStyle='#bcf5ff';ctx.lineWidth=12*(1-t)+3;ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,128,-.8,0);ctx.strokeStyle='#28bbff';ctx.lineWidth=3;ctx.stroke();ctx.restore();
    }
    if(!shots&&!auto&&!comparisonScene){label(tr('canvas.you'),x,y+(coarsePointer.matches&&cssH<275?-72:61),worldText(13),'#c6c6c6','center',500);}
  }
  const textWidth=(text,size)=>ctx.measureText?.(text)?.width??text.length*size*.6;
  function hudBadge(top){
    if(!auto && (shots||paused||coarsePointer.matches||cssW<600))return null;
    const text=tr(auto?'canvas.auto':'canvas.hint');
    const compact=cssH<190, size=compact?12:13, h=compact?22:32;
    ctx.font='400 '+size+'px '+uiFamily;
    const w=textWidth(text,size)+(compact?16:32);
    return {text,size,w,h,x:(cssW-w)/2,y:top+(compact?14:20)};
  }
  function drawCombo(scoreTop,badge){
    const age=realTime-lastHit;
    const text=tr('canvas.combo',{count:combo});
    let scale=clamp(Math.min(cssW/590,cssH/320),.52,1.15);
    let y=cssH-46*scale-4, x=cssW/2;
    // Leave the bottom target and its caption clear on short screens.
    const bottom=targets[2];
    if(bottom && view.y+(bottom.y+67)*view.scale>y-52*scale){
      const right=view.x+bottom.x*view.scale-34;
      x=Math.min(x,Math.max(right/2,right-150*scale));
    }
    // Keep the HUD still while aiming. Only change lanes when the player enters
    // its footprint, with a wider return threshold to avoid toggling at the edge.
    const px=view.x+player.x*view.scale, py=view.y+player.y*view.scale;
    const top=scoreTop+36;
    const clearance=Math.min((y-top)/2-4,42*scale+50*view.scale);
    if(py<y-clearance-12*scale)comboAbove=false;
    else if(py>y-clearance && Math.abs(px-x)<106*scale+50*view.scale)comboAbove=true;

    ctx.save();
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(comboAbove){
      y=top;
      if(badge){
        const space=badge.x;
        x=Math.min(x,Math.max(space/2,space-154*scale));
        scale=Math.min(scale,Math.max(.36,(space-6)/204));
      }
    }
    if(window.drawImpactCombo){
      window.drawImpactCombo(ctx,{count:combo,text,age,waveAge:realTime-lastWave,
        remaining:comboWindow-age,reduced:reduced||motionPreference.matches,x,y,scale});
    }else label(text,x,y,16,'#ffad63','center',600);
    ctx.restore();
  }
  function draw(){
    if(disposed)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#070707';ctx.fillRect(0,0,cssW,cssH);
    const pad=cssW<600?12:20, top=cssH<245?14:pad+12;
    const badge=comparisonScene?null:hudBadge(top);
    ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.scale,view.scale);
    if(zoom>0&&enabled('zoom')){const cy=comparisonScene?385:H/2;ctx.translate(W/2,cy);ctx.scale(1+zoom,1+zoom);ctx.translate(-W/2,-cy);}
    if(shake>0&&enabled('shake'))ctx.translate(Math.sin(realTime*139)*shake,Math.cos(realTime*113)*shake*.7);
    ctx.translate(kickX,kickY);
    floor();
    for(const m of marks){
      ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.angle);ctx.globalAlpha=Math.min(1,m.life);
      if(m.effect==='oil'){ctx.scale(1,.55);circle(0,0,m.size,'#333942','#59616e');}
      else{circle(0,0,m.size,'#312b28','#716054');line(-m.size,0,m.size,0,'#b19b78',1.5);circle(0,0,2,'#070707');}
      ctx.restore();
    }
    for(const w of wrecks){
      ctx.save();ctx.translate(w.x,w.y);ctx.rotate(w.angle);ctx.globalAlpha=Math.min(.8,w.life);
      round(-19,-10,35,22,5,'#785044','#b37a57');round(-13,-6,20,10,3,'#211e24');
      round(-36,7,10,7,2,'#94715c');round(25,-4,12,8,2,'#94715c');circle(23,17,4,'#8c929b');ctx.restore();
    }
    // Draw beneath the actors, projectiles and reticle so aiming stays clear.
    if(!comparisonScene && combo>1)drawCombo(top,badge);
    [...targets.map(t=>({y:t.y+t.oy,draw:()=>drawTarget(t)})),{y:player.y,draw:drawPlayer}].sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
    for(const b of bullets){
      ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);
      if(enabled('variation')){ctx.scale(b.variant,1);ctx.globalAlpha=clamp(b.variant,.45,1);}
      round(-13,-3,20,6,3,'#b3f4ff');
      if(enabled('trail')){ctx.globalAlpha=.35;round(-31,-2,20,4,2,'#2d98f4');}ctx.restore();
    }
    for(const r of rings){const t=1-r.life/r.max;circle(r.x,r.y,r.size*t,null,`rgba(255,197,126,${(1-t)*.8})`,(1-t)*3+1);}
    for(const p of motes){
      ctx.save();ctx.globalAlpha=clamp(p.life/.15,0,1);ctx.fillStyle=p.color;
      if(p.type==='dust'){
        const r=p.size*(1+(1-p.life/p.max)*2),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
        g.addColorStop(0,'rgba(185,165,139,.25)');g.addColorStop(1,'rgba(185,165,139,0)');circle(p.x,p.y,r,g);
      }else if(p.type==='oil')circle(p.x,p.y,p.size,p.color);
      else if(p.type==='casing'){ctx.translate(p.x,p.y-p.z);ctx.rotate(p.angle);round(-4,-2,8,4,1,p.color);}
      else if(p.type==='line')line(p.x,p.y,p.x-p.vx*.025,p.y-p.vy*.025,p.color,p.size*.5);
      else ctx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size);
      ctx.restore();
    }
    ctx.globalAlpha=1;
    for(const t of texts){ctx.globalAlpha=clamp(t.life/.25,0,1);label(t.text,t.x,t.y,20,'#ffd38b','center',600,true);}ctx.globalAlpha=1;
    for(const l of lights){
      const r=110+value('lighting'),g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,r);
      g.addColorStop(0,`rgba(255,222,161,${l.life/l.max*value('lighting')/180})`);g.addColorStop(1,'rgba(255,200,120,0)');
      ctx.save();ctx.globalCompositeOperation='screen';circle(l.x,l.y,r,g);ctx.restore();
    }
    if(pointerInside&&!auto){circle(aim.x,aim.y,10,null,'#c6c6c6',1);line(aim.x-16,aim.y,aim.x-7,aim.y,'#c6c6c6');line(aim.x+7,aim.y,aim.x+16,aim.y,'#c6c6c6');line(aim.x,aim.y-16,aim.x,aim.y-7,'#c6c6c6');line(aim.x,aim.y+7,aim.x,aim.y+16,'#c6c6c6');}
    ctx.restore();
    if(screenFlash>0){ctx.save();ctx.fillStyle=`rgba(255,242,216,${screenFlash})`;ctx.fillRect(0,0,cssW,cssH);ctx.restore();}
    if(experience){
      if(paused){
        ctx.fillStyle='rgba(0,0,0,.76)';ctx.fillRect(0,0,cssW,cssH);
        label(tr('canvas.paused'),cssW/2,cssH/2-13,20,'#fff','center',500);
        label(tr('canvas.resume'),cssW/2,cssH/2+16,13,'#bbb','center');
      }else if(!shots){
        const x=view.x+targets[0].x*view.scale,y=cssH/2-86*view.scale;
        const size=clamp(16*view.scale,12,18);
        label(tr('canvas.experienceHint'),x,y-size, size,'#ffcc99','center',500);
        line(x-4,y,x,y+4,'#ffcc99',1.5);line(x,y+4,x+4,y,'#ffcc99',1.5);
      }
    }
    if(comparisonScene)return;
    // HUD is drawn in screen pixels, outside the shaken and zoomed scene, so it stays readable at every size.
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=String(hits).padStart(3,'0');
    label(count,pad,top,cssW<600?20:24,'#ffffff','left',500,true);
    label(tr('canvas.hits'),pad+textWidth(count,cssW<600?20:24)+8,top+1,13,'#a4a4a4');
    label(tr('canvas.destroyed', {count:destroyed}),cssW-pad,top+1,cssH<245?12:13,'#a4a4a4','right');
    if(badge&&!paused){
      const {x,y,w,h,text,size}=badge;
      round(x,y,w,h,6,'#101010','rgba(255,255,255,.22)');
      label(text,cssW/2,y+h/2,size,'#b9b9b9','center');
    }
    if(paused){
      ctx.fillStyle='rgba(0,0,0,.76)';ctx.fillRect(0,0,cssW,cssH);
      label(tr('canvas.paused'),cssW/2,cssH/2-13,20,'#ffffff','center',500);
      label(tr('canvas.resume'),cssW/2,cssH/2+16,13,'#a4a4a4','center');
    }
  }
  function resize(){
    if(disposed)return;
    const r=canvas.getBoundingClientRect();cssW=r.width;cssH=r.height;dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.round(cssW*dpr));canvas.height=Math.max(1,Math.round(cssH*dpr));
    const frame=experience?{x:285,y:220,w:530,h:330}:comparisonScene?{x:250,y:205,w:600,h:360}:{x:24,y:90,w:W-48,h:H-140};
    // Leave room for the score above the first target in compact touch layouts.
    const inset=!experience&&!comparisonScene ? clamp(190-cssH,0,Math.min(16,cssH/4)) : 0;
    view.scale=Math.min(cssW/frame.w,(cssH-inset)/frame.h);
    view.x=(cssW-frame.w*view.scale)/2-frame.x*view.scale;
    view.y=(cssH+inset-frame.h*view.scale)/2-frame.y*view.scale;draw();
  }
  function aimFrom(e){
    const r=canvas.getBoundingClientRect();
    let x=(e.clientX-r.left-view.x)/view.scale,y=(e.clientY-r.top-view.y)/view.scale;
    if(zoom>0&&enabled('zoom')){const cy=comparisonScene?385:H/2;x=(x-W/2)/(1+zoom)+W/2;y=(y-cy)/(1+zoom)+cy;}
    if(shake>0&&enabled('shake')){x-=Math.sin(realTime*139)*shake;y-=Math.cos(realTime*113)*shake*.7;}
    x-=kickX;y-=kickY;
    aim.x=clamp(x,0,W);aim.y=clamp(y,0,H);aimAngle=Math.atan2(aim.y-player.y,aim.x-player.x);
  }
  if(!passive){
  const editing=e=>e.target.closest('input,select,textarea,[contenteditable="true"]');
  listen(document,'pointerdown',()=>{if(inputEnabled)unlockAudio();},{capture:true});
  listen(document,'keydown',e=>{
    if(!inputEnabled||editing(e)||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(e.target.closest('button,summary,a,.site-header'))return;
    if(experience && (k===' '||k==='enter') && e.target===canvas){
      e.preventDefault();
      if(!e.repeat){unlockAudio();attack();}
      return;
    }
    if(!experience && [' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
    if(k==='p'&&!e.repeat)setPaused(!paused);
    if(k==='r'&&!e.repeat)reset();
    if(!experience && ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){keys.add(k);unlockAudio();}
  });
  listen(document,'keyup',e=>keys.delete(e.key.toLowerCase()));
  listen(canvas,'pointermove',e=>{if(!inputEnabled||experience)return;if(e.pointerType!=='touch'||shooting)aimFrom(e);pointerInside=true;});
  listen(canvas,'pointerleave',()=>pointerInside=false);
  listen(canvas,'pointerdown',e=>{if(!inputEnabled||e.button!==0)return;e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    if(!experience){aimFrom(e);shooting=true;}
    unlockAudio();attack('shoot');});
  const stopPointer=()=>{shooting=false;};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,type,stopPointer);
  listen(canvas,'contextmenu',e=>e.preventDefault());
  document.querySelectorAll('[data-move]').forEach(button=>{
    const key={up:'w',down:'s',left:'a',right:'d'}[button.dataset.move];
    listen(button,'pointerdown',e=>{if(!inputEnabled||experience)return;e.preventDefault();button.setPointerCapture(e.pointerId);keys.add(key);pointerKeys.set(e.pointerId,key);});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])listen(button,n,e=>{keys.delete(pointerKeys.get(e.pointerId));pointerKeys.delete(e.pointerId);});
  });
  const touchFire=document.getElementById('touch-fire');
  if(touchFire){listen(touchFire,'pointerdown',e=>{if(!inputEnabled||experience)return;e.preventDefault();touchFire.setPointerCapture(e.pointerId);const live=targets.filter(t=>t.respawn<=0);if(live.length){const nearest=live.reduce((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)<Math.hypot(b.x-player.x,b.y-player.y)?a:b);aim={x:nearest.x+nearest.ox,y:nearest.y+nearest.oy};aimAngle=Math.atan2(aim.y-player.y,aim.x-player.x);}shooting=true;unlockAudio();attack();});for(const n of ['pointerup','pointercancel','lostpointercapture'])listen(touchFire,n,stopPointer);}
  const touchMelee=document.getElementById('touch-melee');
  if(touchMelee)listen(touchMelee,'pointerdown',e=>{if(!inputEnabled||experience)return;e.preventDefault();unlockAudio();attack('melee');});
  listen(window,'blur',()=>{keys.clear();shooting=false;pointerKeys.clear();});
  listen(document,'visibilitychange',()=>{if(document.hidden)setPaused(true);});
  }
  reset();
  if(!passive&&motionPreference.matches)setReduced(true);
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  function step(dt) {
    if(disposed||paused)return;
    dt=Number(dt);
    if(Number.isFinite(dt)&&dt>0)update(Math.min(dt,.05));
  }
  function frame(time){
    if(disposed)return;
    const dt=Math.min((time-lastFrame)/1000||.016,.033);lastFrame=time;
    step(dt);draw();if(time-lastStats>250){stats();lastStats=time;}
    animationFrame=requestAnimationFrame(frame);
  }
  function destroy(){
    if(disposed)return;
    disposed=true;
    if(animationFrame!==null)cancelAnimationFrame(animationFrame);
    observer.disconnect?.();listeners.forEach(remove=>remove());
    keys.clear();pointerKeys.clear();shooting=false;
    stopSounds();
    if(audio){try{Promise.resolve(audio.close()).catch(()=>{});}catch{}}
  }
  if(!manual)animationFrame=requestAnimationFrame(frame);
  return {setEffect,setAll,reset,setExperience,setAuto:v=>{if(experience)return;auto=!!v;unlockAudio();settings();stats();},setPaused,setReduced,attack,getState,
    step,draw,resize,resetComparisonScene,setInputEnabled,setMuted,unlockAudio,previewImpactSound,destroy};
  }
  window.createImpactGame=createImpactGame;
  window.impactGame=createImpactGame(document.getElementById('arena'));
  window.dispatchEvent(new CustomEvent('impact:ready',{detail:window.impactGame.getState()}));
})();
