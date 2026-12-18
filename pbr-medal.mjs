import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Only loaded on request. The lesson canvases are the source of the material,
// so every slider change and every exported PNG describes the very same sample.
export function mountMedal() {
  const el = suffix=>document.getElementById('medal-'+suffix);
  const canvas = el('canvas');
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36,1,.1,30);
  const controls = new OrbitControls(camera,canvas);
  const scope = new AbortController(), listeners = {signal:scope.signal};
  const maps = new Map();
  let env, resizeObserver, frame;
  function dispose() {
    scope.abort();
    resizeObserver?.disconnect();
    cancelAnimationFrame(frame);
    controls.dispose();
    const materials = new Set();
    scene.traverse(o=>{ if(o.isMesh){o.geometry.dispose();materials.add(o.material);} });
    for (const material of materials) material.dispose();
    for (const map of maps.values()) map.dispose();
    env?.dispose();
    // A new renderer may reuse this canvas and its unpack state.
    const gl = renderer.getContext();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    renderer.dispose();
  }
  try {
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .89;
    const generator = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    try { env = generator.fromScene(room,.03); }
    finally { generator.dispose(); room.dispose(); }
    scene.environment = env.texture;
    function texture(name) {
      if (!maps.has(name)) {
        const tex = new THREE.CanvasTexture(document.getElementById('surface-tex-'+name));
        tex.colorSpace = name==='color' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
        maps.set(name,tex);
      }
      return maps.get(name);
    }
    const orm = texture('orm'), normal = texture('normal');
    const coated = !document.getElementById('surface-extra').hidden;
    const face = new THREE.MeshPhysicalMaterial({
      map:texture('color'), aoMap:orm, normalMap:normal, roughnessMap:orm, metalnessMap:orm,
      metalness:1, roughness:1, envMapIntensity:.88, ior:1.5,
      clearcoat:coated ? 1 : 0, clearcoatMap:coated ? texture('coat') : null,
      clearcoatNormalMap:coated ? normal : null, clearcoatRoughness:.12
    });
    const disc = new THREE.CircleGeometry(1.2,192);
    // Stay inside the image cutout at the bevel, including its filtered edge.
    const uv = disc.attributes.uv;
    for (let i=0; i<uv.count; i++) uv.setXY(i,.5+.991*(uv.getX(i)-.5),.5+.991*(uv.getY(i)-.5));
    for (const sign of [-1,1]) {
      const side = new THREE.Mesh(disc,face);
      side.position.z = sign*.087;
      if (sign<0) side.rotation.y=Math.PI;
      scene.add(side);
    }
    const silver = new THREE.MeshStandardMaterial({color:0xc5c3bc,metalness:.92,roughness:.28});
    const profile = [[1.19,-.087],[1.206,-.087],[1.217,-.083],[1.228,-.071],[1.231,-.055],
      [1.231,-.041],[1.225,-.036],[1.225,.036],[1.231,.041],[1.231,.055],[1.228,.071],
      [1.217,.083],[1.206,.087],[1.19,.087]];
    const edge = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),192),silver);
    edge.rotation.x = Math.PI/2;
    scene.add(edge);
    const grooves = new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.013,.068),silver,180);
    for(let i=0;i<grooves.count;i++){
      const a=2*Math.PI*i/grooves.count;
      grooves.setMatrixAt(i,new THREE.Matrix4().makeRotationZ(a).setPosition(1.226*Math.cos(a),1.226*Math.sin(a),0));
    }
    scene.add(grooves);
    const lamp = new THREE.DirectionalLight(0xfff4e0,2.9);
    scene.add(lamp);
    const rim = new THREE.DirectionalLight(0xbbddff,2.1);
    rim.position.set(2,1,-2);
    scene.add(rim);
    const draw = () => {
      if (!frame) frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera);});
    };
    const resize = () => {
      const {clientWidth:w,clientHeight:h} = el('stage');
      if (!w || !h) return;
      camera.aspect=w/h;
      camera.zoom=Math.min(1,camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w,h,false);
      draw();
    };
    function home() {
      camera.position.set(1.64,.88,4.53);
      controls.target.set(0,0,0);
      controls.update();
      draw();
    }
    controls.enablePan=false;
    controls.minDistance=2.2;
    controls.maxDistance=8;
    controls.addEventListener('change',draw);
    canvas.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const s=new THREE.Spherical().setFromVector3(camera.position);
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')s.theta+=e.key==='ArrowLeft'?-.16:.16;
      else s.phi=THREE.MathUtils.clamp(s.phi+(e.key==='ArrowUp'?-.16:.16),.08,Math.PI-.08);
      camera.position.setFromSpherical(s);
      controls.update();
    },listeners);
    function light() {
      const theta = +el('lamp').value*Math.PI/180;
      lamp.position.set(2.6*Math.sin(theta),1.2,2.6*Math.cos(theta));
      el('angle').textContent = el('lamp').value+'°';
      draw();
    }
    const buttons = document.querySelectorAll('[data-medal]');
    function show(mode) {
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.medal===mode));
      face.normalMap = mode==='normal'?null:normal;
      face.clearcoatNormalMap = coated && mode!=='normal'?normal:null;
      face.roughnessMap = mode==='roughness'?null:orm;
      face.roughness = mode==='roughness' ? .58 : 1;
      face.metalness = mode==='metal'?0:1;
      face.needsUpdate=true;
      el('result').textContent = ({
        full:'조명을 움직여 행성의 고리와 테두리에 반사가 맺히는 위치를 살펴보세요.',
        normal:'노멀 맵을 빼면 볼록한 행성과 고리가 평평하게 보여요. 색과 차폐는 그대로예요.',
        roughness:'바탕의 거칠기를 0.58로 맞췄어요. 표면마다 다르던 반사의 폭을 비교하세요.',
        metal:'금속성을 모두 0으로 바꾸면 기본 색상을 확산 반사에 써요. 이미 비금속인 부분은 그대로예요.'
      })[mode];
      draw();
    }
    el('home').addEventListener('click',home,listeners);
    el('lamp').value=-45;
    el('lamp').addEventListener('input',light,listeners);
    for(const b of buttons)b.addEventListener('click',()=>show(b.dataset.medal),listeners);
    home();
    light();
    show('full');
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el('stage'));
    resize();
    return dispose;
  } catch(error) { dispose(); throw error; }
}
