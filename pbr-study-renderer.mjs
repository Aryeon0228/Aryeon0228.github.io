import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {patinaMaps} from './pbr-study-math.mjs?v=19cc39ea69b9';
export function createStudyRenderer(container,onCameraChange){
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;container.append(renderer.domElement);
 const camera=new THREE.PerspectiveCamera(38,1,.1,30);camera.position.set(2.4,1.4,4.3);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=false;controls.minDistance=3.2;controls.maxDistance=8;controls.listenToKeyEvents(container);
 const generator=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(renderer),env=generator.fromScene(room,.04);room.dispose();generator.dispose();
 const scenes=[0,1].map(()=>{const scene=new THREE.Scene();scene.background=new THREE.Color('#17191e');scene.environment=env.texture;const light=new THREE.DirectionalLight('#ffffff',2.2);scene.add(light);const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,64,40),new THREE.MeshPhysicalMaterial());scene.add(mesh);return {scene,light,mesh,textures:[],material:null};});
 let state=null,raf=0,disposed=false,geometry='sphere';const mapCache=new Map();
 function getMaps(p){const key=JSON.stringify([p.scale,p.threshold,p.softness,p.seed,p.roughness,p.patinaRoughness]);if(!mapCache.has(key)){if(mapCache.size>=3)mapCache.delete(mapCache.keys().next().value);mapCache.set(key,patinaMaps(p));}return mapCache.get(key);}
 function schedule(){if(!raf&&!disposed)raf=requestAnimationFrame(draw);}
 function draw(){raf=0;if(!state||document.hidden||disposed)return;const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=(w/2)/h;camera.updateProjectionMatrix();renderer.setScissorTest(true);scenes.forEach(({scene},i)=>{const x=i?Math.floor(w/2):0,width=i?w-Math.floor(w/2):Math.floor(w/2);renderer.setViewport(x,0,width,h);renderer.setScissor(x,0,width,h);renderer.render(scene,camera);});renderer.setScissorTest(false);}
 function texture(bytes,size,color=false){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').putImageData(new ImageData(bytes,size,size),0,0);const tex=new THREE.CanvasTexture(c);tex.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;return tex;}
 function materialFor(p,side){
  const {study,channel,compare}=state;
  const material=new THREE.MeshPhysicalMaterial({color:p.color,roughness:p.roughness,metalness:compare||side===0?0:1,ior:p.ior,envMapIntensity:.8});
  if(study==='reflection')return {material,textures:[]};
  const maps=getMaps(p),textures=Object.fromEntries(Object.entries(maps.arrays).map(([k,v])=>[k,texture(v,maps.size,k==='baseColor')]));
  // Channel inspection displays raw image bytes, not a lit material or a gamma-shifted mask.
  if(channel!=='material'){material.dispose();textures[channel].colorSpace=THREE.SRGBColorSpace;return {material:new THREE.MeshBasicMaterial({map:textures[channel],toneMapped:false}),textures:Object.values(textures)};}
  material.color.set('#ffffff');material.map=textures.baseColor;material.roughness=1;material.roughnessMap=textures.roughness;material.metalness=1;
  // The left example deliberately leaves oxidized areas metallic; isolate that single mistake.
  if(side===1||compare)material.metalnessMap=textures.metalness;
  return {material,textures:Object.values(textures)};
 }
 function update(next){state=next;if(next.geometry!==geometry){geometry=next.geometry;for(const s of scenes){s.mesh.geometry.dispose();s.mesh.geometry=geometry==='box'?new THREE.BoxGeometry(1.6,1.6,1.6):geometry==='cylinder'?new THREE.CylinderGeometry(.8,.8,1.7,64):new THREE.SphereGeometry(1,64,40);}}
  scenes.forEach((s,i)=>{const p=i===0&&next.compare?next.baseline:next.params;s.mesh.material.dispose();s.textures.forEach(t=>t.dispose());const built=materialFor(p,i);s.mesh.material=built.material;s.textures=built.textures;
   // Lighting remains shared even when comparing a saved material.
   const a=next.params.light*Math.PI/180;s.light.position.set(Math.sin(a)*5,3,Math.cos(a)*5);s.light.intensity=next.lighting==='environment'?0:2.2;s.light.color.set(next.lightColor||'#ffffff');s.scene.environment=next.lighting==='direct'?null:env.texture;
  });schedule();
 }
 controls.addEventListener('change',()=>{onCameraChange?.({position:camera.position.toArray(),target:controls.target.toArray()});schedule();});
 const observer=new ResizeObserver(schedule);observer.observe(container);
 const visible=()=>{if(!document.hidden)schedule();};document.addEventListener('visibilitychange',visible);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();container.dispatchEvent(new Event('study-context-lost'));});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{if(state)update(state);container.dispatchEvent(new Event('study-context-restored'));});
 return {update,resetCamera(){camera.position.set(2.4,1.4,4.3);controls.target.set(0,0,0);controls.update();schedule();},restoreCamera(saved){if(saved?.position?.length===3&&saved.position.every(Number.isFinite)&&Math.hypot(...saved.position)>=3.2&&Math.hypot(...saved.position)<=8){camera.position.fromArray(saved.position);controls.update();schedule();}},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();controls.dispose();scenes.forEach(s=>{s.mesh.geometry.dispose();s.mesh.material.dispose();s.textures.forEach(t=>t.dispose());});env.dispose();renderer.dispose();document.removeEventListener('visibilitychange',visible);}};
}
