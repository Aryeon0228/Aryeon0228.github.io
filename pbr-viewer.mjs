import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {TGALoader} from 'three/addons/loaders/TGALoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {presets,presetCategories} from './pbr-presets.mjs';
import {presetCategoryLabels,presetLabels,specularToIor,iorToSpecular} from './pbr-preset-library.mjs';
import {materialNotes} from './pbr-material-notes.mjs?v=d6ba9b853a8b';
import {createMaterialHelp} from './pbr-material-help.mjs?v=c7a9d59e7402';
const $=id=>document.getElementById(id),container=$('canvas-container');
const materialHelp=createMaterialHelp(materialNotes,presetLabels);
const parameters=['roughness','metallic','specular','clearcoat','clearcoatRoughness','transmission','sheen','sheenRoughness','iridescence','iridescenceIOR','envMapIntensity'];
const envFiles={studio:'studio_small_03_1k.hdr',daylight:'kloofendal_48d_partly_cloudy_puresky_1k.hdr',sunset:'the_sky_is_on_fire_1k.hdr',night:'moonlit_golf_1k.hdr',forest:'forest_slope_1k.hdr',warehouse:'empty_warehouse_01_1k.hdr'};
let scene,camera,renderer,controls,material,mesh,composer,ao,mainLight,fillLight,backLight,ambientLight;
let dirty=true,disposed=false,frame=0,previousTime=0,activeEnvironment,environmentSerial=0,environmentLoading=false,modelSerial=0,normalSerial=0;
let currentPreset='brass',activePresetCategory='metals',currentIor=specularToIor(presets.brass.specular);const envCache=new Map(),envTargets=[];
const status=message=>$('pbrStatus').textContent=message;
let pendingLoads=0;const loading=delta=>{pendingLoads=Math.max(0,pendingLoads+delta);$('loading').hidden=pendingLoads===0;};
function fill(input){input.style.setProperty('--fill',((+input.value-+input.min)/(+input.max-+input.min)*100)+'%');}
function syncIorControls(preserveNumber=false){
 const displayedIor=String(Number(currentIor.toFixed(3)));
 $('ior').value=displayedIor;if(!preserveNumber)$('iorNumber').value=displayedIor;
 $('specular').value=String(iorToSpecular(currentIor));
 fill($('ior'));
}
function syncPresetSelection(){
 $('selectedPreset').textContent=currentPreset?presetLabels[currentPreset]:'직접 조절';
 document.querySelectorAll('[data-preset]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.preset===currentPreset)));
}
function updateMaterial(custom=true,preserveIorNumber=false){
 const v=Object.fromEntries(parameters.map(id=>[id,+$(id).value]));
 material.color.set($('baseColor').value);material.roughness=v.roughness;material.metalness=v.metallic;
 // Keep the precise IOR independent of the two sliders' display step sizes.
 material.ior=currentIor;material.specularIntensity=$('iorToggle').checked?1:0;syncIorControls(preserveIorNumber);
 material.clearcoat=v.clearcoat;material.clearcoatRoughness=v.clearcoatRoughness;material.transmission=v.transmission;material.thickness=v.transmission>0?.65:0;
 material.sheen=v.sheen;material.sheenRoughness=v.sheenRoughness;material.iridescence=v.iridescence;material.iridescenceIOR=v.iridescenceIOR;material.envMapIntensity=v.envMapIntensity;material.needsUpdate=true;
 for(const id of parameters){const out=$(id==='envMapIntensity'?'envMapValue':id+'Value');if(out)out.textContent=(+$(id).value).toFixed(2);fill($(id));}
 $('colorReading').textContent=$('baseColor').value;
 for(const button of document.querySelectorAll('[data-roughness]')){
  button.setAttribute('aria-pressed',String(+button.dataset.roughness===v.roughness));
 }
 if(custom){currentPreset='';$('specimenName').textContent='CUSTOM';}
 $('reflectionContext').textContent=v.metallic===1?'금속성 1에서는 비금속 반사 조절이 표면에 나타나지 않습니다. 비금속 프리셋에서도 비교해보세요.':!$('iorToggle').checked?'비금속 프레넬 반사가 꺼져 있습니다. 반사 차이를 보려면 위에서 켜세요.':'현재 비금속 성분에 반사 설정을 적용합니다. 투과를 높이면 내부로 통과하는 빛도 볼 수 있어요.';
 syncPresetSelection();
 dirty=true;
}
function showPresetCategory(category){
 if(!presetCategories[category])return;
 materialHelp.close();
 activePresetCategory=category;
 $('presetGrid').setAttribute('aria-label',presetCategoryLabels[category]+' 프리셋');
 $('presetGrid').classList.toggle('has-notes',presetCategories[category].some(item=>materialNotes[item.id]));
 document.querySelectorAll('[data-preset-category]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.presetCategory===category)));
 const cards=presetCategories[category].map(item=>{
  const button=document.createElement('button');button.type='button';button.className='preset-card';button.dataset.preset=item.id;button.title=item.name;button.setAttribute('aria-label',presetLabels[item.id]);
  const swatch=document.createElement('span');swatch.className='preset-swatch';swatch.style.backgroundColor=presets[item.id].color;swatch.setAttribute('aria-hidden','true');
  const name=document.createElement('span');name.className='preset-name';name.textContent=presetLabels[item.id];button.append(swatch,name);
  button.addEventListener('click',()=>{materialHelp.close();applyPreset(item.id);});
  const card=document.createElement('div');card.className='preset-item';card.append(button);
  if(materialNotes[item.id]){card.classList.add('has-note');card.append(materialHelp.createButton(item.id));}
  return card;
 });
 $('presetGrid').replaceChildren(...cards);syncPresetSelection();
}
function applyPreset(name){
 const preset=presets[name];if(!preset||!material)return;
 const category=Object.keys(presetCategories).find(key=>presetCategories[key].some(p=>p.id===name));
 if(category!==activePresetCategory)showPresetCategory(category);
 $('baseColor').value=preset.color;
 for(const id of parameters){if(id==='envMapIntensity')continue;$(id).value=id==='transmission'?(['glass','soapBubble'].includes(name)?.94:0):(preset[id]??0);}
 currentIor=specularToIor(preset.specular??0);
 currentPreset=name;$('specimenName').textContent=presetCategories[category].find(p=>p.id===name).name.toUpperCase();updateMaterial(false);status(presetLabels[name]+' · 조명과 거칠기를 바꾸며 비교해보세요.');
}
function disposeGeometry(object){if(!object)return;const geometries=new Set();object.traverse(child=>{if(child.geometry)geometries.add(child.geometry);});geometries.forEach(g=>g.dispose());}
function replaceModel(object,normalize=true){
 if(normalize){
  const box=new THREE.Box3().setFromObject(object),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
  const max=Math.max(size.x,size.y,size.z);if(!Number.isFinite(max)||max<=0)throw Error('모델의 크기를 읽을 수 없습니다.');
  const group=new THREE.Group();object.position.sub(center);group.add(object);group.scale.setScalar(2.4/max);group.updateMatrixWorld(true);object=group;
 }
 object.traverse(child=>{if(child.isMesh){child.material=material;child.castShadow=true;child.receiveShadow=true;}});
 if(mesh){scene.remove(mesh);disposeGeometry(mesh);}mesh=object;scene.add(mesh);dirty=true;
}
function createGeometry(type){
 const constructors={sphere:()=>new THREE.SphereGeometry(1.2,80,56),torusKnot:()=>new THREE.TorusKnotGeometry(.8,.3,144,32),cube:()=>new THREE.BoxGeometry(1.8,1.8,1.8,4,4,4),cylinder:()=>new THREE.CylinderGeometry(1,1,2,80),cone:()=>new THREE.ConeGeometry(1,2,80),torus:()=>new THREE.TorusGeometry(.9,.4,48,120),icosahedron:()=>new THREE.IcosahedronGeometry(1.2,0),octahedron:()=>new THREE.OctahedronGeometry(1.2,0)};
 replaceModel(new THREE.Mesh((constructors[type]||constructors.sphere)(),material));
}
function updateLighting(){
 const main=+$('mainLight').value,ambient=+$('ambientLight').value;
 mainLight.intensity=main;fillLight.intensity=main*.32;backLight.intensity=main*.48;ambientLight.intensity=ambient;
 $('mainLightValue').textContent=main.toFixed(2);$('ambientLightValue').textContent=ambient.toFixed(2);fill($('mainLight'));fill($('ambientLight'));dirty=true;
}
function setBackground(){scene.background=$('backgroundToggle').checked&&activeEnvironment?.background?activeEnvironment.background:new THREE.Color(0x0b0b0b);scene.backgroundBlurriness=.12;dirty=true;}
async function loadEnvironment(name){
 const serial=++environmentSerial;
 // Only the current environment keeps the loading indicator active.
 if(!environmentLoading){environmentLoading=true;loading(1);}
 try{
  if(!envCache.has(name)){
   envCache.set(name,new RGBELoader().loadAsync('assets/environments/'+envFiles[name]).then(texture=>{
    texture.mapping=THREE.EquirectangularReflectionMapping;
    const generator=new THREE.PMREMGenerator(renderer);const target=generator.fromEquirectangular(texture);generator.dispose();envTargets.push(target);return {texture:target.texture,background:texture};
   }).catch(error=>{envCache.delete(name);throw error;}));
  }
  const environment=await envCache.get(name);if(serial!==environmentSerial||disposed)return;
  activeEnvironment=environment;scene.environment=environment.texture;$('environmentName').textContent=name.toUpperCase();setBackground();status('환경 조명: '+name+' · 재질과 시점 설정은 유지됩니다.');
 }catch(error){if(serial===environmentSerial){console.error(error);status('환경 파일을 불러오지 못해 현재 스튜디오 조명을 유지합니다.');}}
 finally{if(serial===environmentSerial){environmentLoading=false;loading(-1);}}
}
function resize(){
 if(!renderer)return;
 const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);
 camera.aspect=w/h;
 // A fixed vertical field of view cuts off the sides on a portrait screen.
 // Adapt the projection, preserving the distance and angle set with OrbitControls.
 camera.zoom=Math.min(1,camera.aspect*1.4);
 camera.updateProjectionMatrix();
 renderer.setSize(w,h,false);composer?.setSize(w,h);dirty=true;
}
function resetView(){controls.target.set(0,0,0);camera.position.set(3.4,1.65,5.2);controls.update();dirty=true;}
function animate(now){
 if(disposed)return;frame=requestAnimationFrame(animate);if(document.hidden){previousTime=now;return;}
 const delta=Math.min(.05,(now-previousTime)/1000||0);previousTime=now;
 if($('autoRotate').checked&&mesh){mesh.rotation.y+=delta*.18;dirty=true;}
 controls.update();if(dirty){composer?composer.render():renderer.render(scene,camera);dirty=false;}
}
function toggleAO(){if(ao)ao.enabled=$('ssaoToggle').checked;dirty=true;}
function fileState(input,state,message){const note=$(input.id+'Status');note.dataset.state=state;note.textContent=message;input.setAttribute('aria-busy',String(state==='loading'));}
async function loadCustomModel(input){
 const files=Array.from(input.files||[]),file=files.find(f=>/\.(obj|glb|gltf)$/i.test(f.name));if(!file){fileState(input,'error','OBJ, GLB 또는 GLTF 파일을 선택해 주세요.');return;}
 const serial=++modelSerial,urls=new Map();const makeURL=file=>{if(!urls.has(file.name))urls.set(file.name,URL.createObjectURL(file));return urls.get(file.name);};
 loading(1);fileState(input,'loading',file.name+' · 모델 확인 중…');
 try{
  const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{
   if(url.startsWith('blob:')||url.startsWith('data:'))return url;
   const filename=decodeURIComponent(url.split('/').pop()),match=files.find(f=>f.name===filename);
   if(!match)throw Error('함께 선택해야 하는 참조 파일: '+filename);return makeURL(match);
  });
  let object;if(/\.obj$/i.test(file.name))object=new OBJLoader(manager).parse(await file.text());
  else{const result=await new GLTFLoader(manager).loadAsync(makeURL(file));object=result.scene;}
  if(serial!==modelSerial){disposeGeometry(object);return;}
  const oldMaterials=new Set();object.traverse(child=>{if(child.isMesh){for(const m of Array.isArray(child.material)?child.material:[child.material])oldMaterials.add(m);}});
  replaceModel(object);oldMaterials.forEach(m=>{for(const value of Object.values(m))if(value?.isTexture)value.dispose();m.dispose();});
  fileState(input,'ready',file.name+' · 적용 완료');status(file.name+' · 현재 재질을 적용했습니다.');$('specimenName').textContent=file.name;dirty=true;
 }catch(error){console.error(error);if(serial===modelSerial)fileState(input,'error',file.name+' · 모델을 읽지 못했습니다. 파일 형식과 함께 필요한 파일을 확인해 주세요. 기존 모델은 유지됩니다.');}
 finally{for(const url of urls.values())URL.revokeObjectURL(url);loading(-1);if(serial===modelSerial){input.value='';input.setAttribute('aria-busy','false');}}
}
async function loadNormalMap(input){
 const file=input.files?.[0];if(!file)return;const serial=++normalSerial,url=URL.createObjectURL(file);fileState(input,'loading',file.name+' · 이미지 확인 중…');
 try{
  const loader=/\.tga$/i.test(file.name)?new TGALoader():new THREE.TextureLoader();const texture=await loader.loadAsync(url);
  if(serial!==normalSerial){texture.dispose();return;}
  texture.colorSpace=THREE.NoColorSpace;material.normalMap?.dispose();material.normalMap=texture;material.normalScale.set(1,1);material.needsUpdate=true;dirty=true;fileState(input,'ready',file.name+' · 적용 완료');status(file.name+' · 노멀맵을 적용했습니다.');
 }catch(error){console.error(error);if(serial===normalSerial)fileState(input,'error',file.name+' · 이미지를 읽지 못했습니다. PNG, JPG, WebP, TGA 파일을 확인해 주세요. 기존 노멀맵은 유지됩니다.');}
 finally{URL.revokeObjectURL(url);if(serial===normalSerial){input.value='';input.setAttribute('aria-busy','false');}}
}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x0b0b0b);scene.fog=new THREE.Fog(0x0b0b0b,12,27);
 camera=new THREE.PerspectiveCamera(38,1,.1,60);renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 container.append(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','PBR 재질 미리보기');
 renderer.domElement.setAttribute('aria-describedby','orbit-hint');
 controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=2.7;controls.maxDistance=14;controls.minPolarAngle=0;controls.maxPolarAngle=Math.PI;controls.addEventListener('change',()=>dirty=true);controls.listenToKeyEvents(renderer.domElement);resetView();
 material=new THREE.MeshPhysicalMaterial({color:0xb5a642,metalness:1,roughness:.3,reflectivity:.5,envMapIntensity:1,sheenColor:new THREE.Color(0xffffff),iridescenceThicknessRange:[100,400]});
 mainLight=new THREE.DirectionalLight(0xfff5e8,1.5);mainLight.position.set(-3.5,6,4);mainLight.castShadow=true;mainLight.shadow.mapSize.set(1024,1024);mainLight.shadow.camera.left=-4;mainLight.shadow.camera.right=4;mainLight.shadow.camera.top=4;mainLight.shadow.camera.bottom=-4;mainLight.shadow.normalBias=.02;mainLight.shadow.bias=-.0002;scene.add(mainLight);
 fillLight=new THREE.DirectionalLight(0xe7edff,.48);fillLight.position.set(5,1,2);scene.add(fillLight);backLight=new THREE.DirectionalLight(0xffffff,.72);backLight.position.set(1,4,-4);scene.add(backLight);ambientLight=new THREE.AmbientLight(0xffffff,.12);scene.add(ambientLight);
 const generator=new THREE.PMREMGenerator(renderer),studio=new RoomEnvironment(renderer),target=generator.fromScene(studio,.035);envTargets.push(target);studio.dispose();generator.dispose();scene.environment=target.texture;
 createGeometry('sphere');
 // Actual SSAO, followed by a single output transform. The switch never changes exposure.
 const canAO=renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture');
 if(canAO){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));ao=new SSAOPass(scene,camera,1,1,16);ao.kernelRadius=8;ao.minDistance=.005;ao.maxDistance=.07;composer.addPass(ao);composer.addPass(new OutputPass());}
 else{$('ssaoToggle').checked=false;$('ssaoToggle').disabled=true;$('aoNote').textContent='이 브라우저에서는 SSAO를 지원하지 않습니다. 기본 그림자로 표시합니다.';}
 new ResizeObserver(resize).observe(container);resize();applyPreset('brass');updateLighting();loadEnvironment('studio');frame=requestAnimationFrame(animate);
}
// Three distinct panels keep the important material controls close to the specimen.
const panelKeys=['material','lighting','import'];
function selectPanel(key,focus=false){materialHelp.close();for(const name of panelKeys){const selected=name===key;$(name+'Tab').setAttribute('aria-selected',String(selected));$(name+'Tab').tabIndex=selected?0:-1;$(name+'Panel').hidden=!selected;}if(focus)$(key+'Tab').focus();}
for(const [index,key] of panelKeys.entries()){$(key+'Tab').addEventListener('click',()=>selectPanel(key));$(key+'Tab').addEventListener('keydown',event=>{const n=event.key==='ArrowRight'?(index+1)%3:event.key==='ArrowLeft'?(index+2)%3:event.key==='Home'?0:event.key==='End'?2:-1;if(n>=0){event.preventDefault();selectPanel(panelKeys[n],true);}});}
for(const button of document.querySelectorAll('[data-roughness]')){
 button.addEventListener('click',()=>{
  if(+$('roughness').value===+button.dataset.roughness)return;
  $('roughness').value=button.dataset.roughness;
  $('roughness').dispatchEvent(new Event('input',{bubbles:true}));
 });
}
for(const id of parameters)$(id).addEventListener('input',()=>{
 if(!material)return;if(id==='specular')currentIor=specularToIor(+$(id).value);updateMaterial(id!=='envMapIntensity');
});$('baseColor').addEventListener('input',()=>material&&updateMaterial());
function updateIorFromInput(input,commit=false){
 if(!material)return;
 const value=input.valueAsNumber,min=+input.min,max=+input.max;
 if(!Number.isFinite(value)){if(commit)syncIorControls();return;}
 if(!commit&&(value<min||value>max))return;
 currentIor=Math.min(max,Math.max(min,value));updateMaterial(true,!commit&&input.id==='iorNumber');
}
for(const id of ['ior','iorNumber'])$(id).addEventListener('input',event=>updateIorFromInput(event.target));
$('iorNumber').addEventListener('change',event=>updateIorFromInput(event.target,true));
$('geometrySelect').addEventListener('change',()=>{++modelSerial;createGeometry($('geometrySelect').value);});
document.querySelectorAll('[data-preset-category]').forEach(button=>button.addEventListener('click',()=>showPresetCategory(button.dataset.presetCategory)));showPresetCategory('metals');
for(const id of ['mainLight','ambientLight'])$(id).addEventListener('input',updateLighting);$('envMapSelect').addEventListener('change',()=>{$('backgroundToggle').checked=true;setBackground();loadEnvironment($('envMapSelect').value);});$('backgroundToggle').addEventListener('change',setBackground);$('iorToggle').addEventListener('change',()=>updateMaterial(false));$('ssaoToggle').addEventListener('change',toggleAO);$('resetView').addEventListener('click',resetView);
$('modelFile').addEventListener('change',event=>loadCustomModel(event.target));$('normalMapFile').addEventListener('change',event=>loadNormalMap(event.target));
$('resetModel').addEventListener('click',()=>{
 ++modelSerial;createGeometry('sphere');$('geometrySelect').value='sphere';$('modelFile').value='';
 const preset=Object.values(presetCategories).flat().find(item=>item.id===currentPreset);
 $('specimenName').textContent=preset?preset.name.toUpperCase():'CUSTOM';
 fileState($('modelFile'),'ready','기본 구');status('기본 구로 돌아왔습니다. 재질 설정과 노멀맵은 유지됩니다.');
});
$('openReference').addEventListener('click',()=>$('referencePanel').showModal());
document.querySelectorAll('[data-open-guide]').forEach(button=>button.addEventListener('click',()=>{const guide=$('infoModal');guide.showModal();guide.scrollTop=0;}));
document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dirty=true;});
window.addEventListener('pagehide',event=>{if(event.persisted)return;disposed=true;cancelAnimationFrame(frame);controls?.dispose();composer?.dispose();renderer?.dispose();for(const target of envTargets)target.dispose();});
try{init();}catch(error){console.error('PBR initialization:',error);$('renderError').hidden=false;status('그래픽 미리보기를 시작하지 못했습니다.');}
