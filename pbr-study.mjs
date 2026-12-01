import {drawCopperReference} from './original-study.mjs?v=bfe410d6a513';
import {mountLesson} from './lab-lessons.mjs?v=2213d2b379ec';
import {DEFAULTS,LIMITS,sanitize,dielectricF0,schlick,hexLinear,patinaMaps,ggxDistribution} from './pbr-study-math.mjs?v=19cc39ea69b9';
import {createStudyRenderer} from './pbr-study-renderer.mjs?v=5f375ad3970a';
import {loadState,saveState,cloneParameters} from './lab-state.mjs?v=cb44b26db6e6';
import {zipFiles} from './lab-zip.mjs?v=4706649fb9ad';
const $=id=>document.getElementById(id),key='penumbra-pbr-study-v1',saved=loadState(key,1);
let study=['#reflection','#patina'].includes(location.hash)?location.hash.slice(1):saved?.study==='patina'?'patina':'reflection';
const sessions=saved?.sessions&&typeof saved.sessions==='object'?saved.sessions:{};
const initial=sessions[study]||saved;
let params=sanitize(initial?.params),baseline=initial?.baseline?sanitize(initial.baseline):null,mode=saved?.mode==='advanced'?'advanced':'basic',compare=!!(initial?.compare&&baseline),channel='material',geometry=['sphere','box','cylinder'].includes(saved?.geometry)?saved.geometry:'sphere',camera=saved?.camera,renderer,frame=0;
let lighting=['both','direct','environment'].includes(saved?.lighting)?saved.lighting:'both',lightColor=/^#[0-9a-f]{6}$/i.test(saved?.lightColor)?saved.lightColor:'#ffffff';
const labels={roughness:'표면 거칠기',ior:'비금속 굴절률',scale:'무늬 크기 · 격자 수',threshold:'녹청 경계값',softness:'경계 부드러움',seed:'무늬 번호',patinaRoughness:'녹청 거칠기',light:'주광 방향'};
const patinaKeys=['scale','threshold','softness','seed','patinaRoughness'];
function persist(){sessions[study]={params,baseline,compare};if(!saveState(key,1,{study,sessions,mode,geometry,camera,lighting,lightColor}))$('session-note').textContent='이 브라우저에서 저장할 수 없습니다. 탭을 닫기 전 재질 맵을 내려받으세요.';}
function announce(text){$('announcement').textContent=text;}
for(const [id,[min,max,step]] of Object.entries(LIMITS)){
 const field=document.createElement('div');field.className='control-field';field.dataset.parameter=id;
 const label=document.createElement('label');label.htmlFor=id;label.textContent=labels[id];
 const number=document.createElement('input');number.type='number';number.id=id+'-number';number.min=min;number.max=max;number.step=step;number.setAttribute('aria-label',labels[id]+' 숫자');
 const range=document.createElement('input');range.type='range';range.id=id;range.min=min;range.max=max;range.step=step;
 field.append(label,number,range);$('parameter-controls').append(field);
 range.addEventListener('input',()=>{params=sanitize({...params,[id]:Number(range.value)});sync();});
 const commit=()=>{if(number.value.trim()&&Number.isFinite(number.valueAsNumber))params=sanitize({...params,[id]:number.valueAsNumber});number.value=params[id];sync();};
 number.addEventListener('change',commit);number.addEventListener('keydown',e=>{if(e.key==='Enter')commit();});
}
function curve(){const f0=dielectricF0(params.ior),rgb=hexLinear(params.color);$('f0-readout').textContent=`공기 → 비금속: IOR ${params.ior.toFixed(2)}, F₀ ${(f0*100).toFixed(2)}%. 금속 F₀ 선형 RGB: ${rgb.map(v=>v.toFixed(3)).join(', ')}. 거칠기 α = r² = ${(params.roughness**2).toFixed(3)}.`;
 const points=Array.from({length:91},(_,i)=>`${i?'L':'M'}${30+i/90*350},${135-schlick(Math.cos(i*Math.PI/180),f0)*120}`).join(' ');
 $('fresnel-curve').innerHTML=`<path d="M30 15V135H380" opacity=".3"/><path d="${points}"/><text x="8" y="20">1</text><text x="8" y="138">0</text><text x="28" y="154">0°</text><text x="352" y="154">90°</text>`;
 const facets=Array.from({length:31},(_,i)=>`${i?'L':'M'}${10+i*12.6},${37+Math.sin(i*7.31)*params.roughness*28}`).join(' ');
 $('facet-diagram').innerHTML=`<path d="${facets}"/>`;
 const peak=ggxDistribution(1,params.roughness),dist=Array.from({length:181},(_,i)=>`${i?'L':'M'}${20+i*2},${80-ggxDistribution(Math.cos(i*.5*Math.PI/180),params.roughness)/peak*65}`).join(' ');
 $('distribution-curve').innerHTML=`<path d="${dist}"/><text x="18" y="96">0°</text><text x="352" y="96">90°</text>`;
 $('distribution-note').textContent=`정면의 D = ${peak.toFixed(3)}. 곡선 높이는 정면값을 1로 맞췄습니다. 표면 방향의 분포이며, 최종 밝기나 전체 BRDF가 아닙니다.`;

}
let lessonStudy='';
function sync(){
 if(lessonStudy!==study){mountLesson($('practice-lesson'),study);lessonStudy=study;}
 const patina=study==='patina';$('original-study').hidden=!patina;
 document.querySelectorAll('[data-study]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.study===study)));
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 for(const id of Object.keys(LIMITS)){const row=document.querySelector(`[data-parameter="${id}"]`);row.hidden=patinaKeys.includes(id)?!patina:id==='ior'?patina||mode!=='advanced':false;
  if(document.activeElement!==$(id))$(id).value=params[id];if(document.activeElement!==$(id+'-number'))$(id+'-number').value=params[id];
 }
 $('advanced-applied').hidden=mode==='advanced'||(params.ior===DEFAULTS.ior&&lighting==='both'&&lightColor==='#ffffff');$('advanced-applied').textContent='자세히 설정 적용 중 · 굴절률 '+params.ior.toFixed(2)+' · '+({both:'직접광 + 환경광',direct:'직접광만',environment:'환경광만'}[lighting]);$('lighting-controls').hidden=mode!=='advanced';$('lighting-source').value=lighting;$('light-color').value=lightColor;$('light-color').disabled=lighting==='environment';
 $('base-color').value=params.color;$('geometry').value=geometry;$('reflection-controls').hidden=patina;$('patina-controls').hidden=!patina;$('advanced-readout').hidden=patina||mode!=='advanced';$('advanced-copy').hidden=mode!=='advanced';
 $('compare-baseline').disabled=!baseline;$('compare-baseline').setAttribute('aria-pressed',String(compare));$('restore-baseline').disabled=!baseline;
 $('study-question').textContent=patina?'녹청은 왜 금속처럼 빛나면 안 될까요?':'같은 색인데 반사는 왜 다를까요?';
 $('study-description').textContent=patina?'색·금속성·거칠기에 같은 마스크를 연결합니다. 왼쪽은 금속성을 그대로 둔 잘못된 예입니다.':'왼쪽은 비금속, 오른쪽은 금속입니다. 색과 거칠기를 같게 두고 반사를 비교하세요.';
 if(compare)$('study-description').textContent=patina?'왼쪽은 저장한 기준, 오른쪽은 현재 재질입니다. 조명과 시점은 현재값으로 통일합니다.':'두 비금속 재질의 저장값과 현재값을 비교합니다. 금속·비금속 차이는 기준 비교를 끄면 다시 볼 수 있어요.';
 $('left-label').textContent=compare?(patina?'저장한 기준':'기준 비금속 · 플라스틱'):patina?(channel==='material'?'금속성을 1로 둔 예':'같은 마스크 · 채널 비교'):'비금속 · 플라스틱';
 $('right-label').textContent=patina?(channel==='material'?'구리 + 비금속 녹청':$('channel').selectedOptions[0].textContent):(compare?'현재 비금속 · 플라스틱':'금속 · 반사색');
 $('compare-note').textContent=compare?'저장한 조명 방향은 재질 비교에 쓰지 않습니다. 두 화면 모두 현재 조명으로 봅니다.':'한 번에 한 값씩 바꾸면 차이를 찾기 쉽습니다.';
 $('lesson-title').textContent=patina?'색만 바꾸면 재질은 바뀌지 않습니다.':'기본 색상의 역할이 다릅니다.';
 $('lesson-copy').textContent=patina?'마스크가 흰 곳은 녹청입니다. 그곳의 금속성을 낮추고 거칠기를 높여, 금속 구리와 다르게 빛을 받게 합니다. 표면의 부식 과정을 재현한 시뮬레이션은 아닙니다.':'비금속은 기본 색상이 주로 확산 반사에 쓰이고, 반사 하이라이트는 조명 색을 따릅니다. 금속은 기본 색상이 반사색에 쓰이며 확산 반사는 없습니다.';
 $('advanced-copy').textContent=patina?'UV 기반 2D 노이즈이므로 구의 극점에서 무늬가 늘어나고 이음매가 보일 수 있습니다. 이 마스크는 실제 곡률·중력·수분을 측정하지 않습니다. 거칠기·금속성 맵은 선형 데이터이며 색상 맵만 sRGB입니다.':'공기 IOR=1, 투과 없는 표면을 가정합니다. F₀=((n−1)/(n+1))², Schlick F=F₀+(1−F₀)(1−cosθ)⁵. 그래프는 경계면의 근사, 구체는 Three.js r160의 GGX 기반 MeshPhysicalMaterial 렌더링입니다. 금속 IOR를 이 실수 식으로 계산하지 않습니다.';
 $('formula-code').textContent=patina?'m = smoothstep(t - w/2, t + w/2, noise); // w=0이면 step\nbaseColor = mix(copperLinear, patinaLinear, m);\nmetalness = 1 - m;\nroughness = mix(copperRoughness, patinaRoughness, m);':'F0 = pow((IOR - 1) / (IOR + 1), 2);\nF = F0 + (1 - F0) * pow(1 - cosTheta, 5);\nalpha = roughness * roughness;';
 curve();persist();if(!frame)frame=requestAnimationFrame(()=>{frame=0;renderer?.update({study,params,baseline,compare,channel,geometry,lighting,lightColor});if(patina)$('mask-coverage').textContent='평균 선택량 ' +(patinaMaps(params,32).coverage*100).toFixed(1)+'% · 32 × 32 표본';});
}
try{renderer=createStudyRenderer($('study-view'),next=>{camera=next;persist();});renderer.restoreCamera(camera);}catch(error){$('render-error').hidden=false;$('render-error').textContent='3D 화면을 열지 못했습니다. 그래픽 가속을 확인해 주세요.';console.error(error);}
$('study-view').addEventListener('study-context-lost',()=>{$('render-error').hidden=false;$('render-error').textContent='그래픽 연결이 끊겼습니다. 복구되면 같은 설정으로 다시 그립니다.';});
$('study-view').addEventListener('study-context-restored',()=>{$('render-error').hidden=true;});
function switchStudy(next){if(next===study)return;persist();study=next;const session=sessions[study];params=sanitize(session?.params);baseline=session?.baseline?sanitize(session.baseline):null;compare=!!(session?.compare&&baseline);channel='material';$('channel').value=channel;sync();}
document.querySelectorAll('[data-study]').forEach(b=>b.addEventListener('click',()=>{switchStudy(b.dataset.study);location.hash=study;}));
window.addEventListener('hashchange',()=>{if(['#patina','#reflection'].includes(location.hash))switchStudy(location.hash.slice(1));});
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;sync();}));
$('base-color').addEventListener('input',e=>{params.color=e.target.value;sync();});$('geometry').addEventListener('change',e=>{geometry=e.target.value;sync();});$('channel').addEventListener('change',e=>{channel=e.target.value;sync();});
$('save-baseline').addEventListener('click',()=>{baseline=cloneParameters(params);compare=true;sync();announce('현재 재질을 비교 기준으로 저장했습니다.');});
$('compare-baseline').addEventListener('click',()=>{compare=!compare;sync();});$('restore-baseline').addEventListener('click',()=>{params=cloneParameters(baseline);sync();});$('reset-camera').addEventListener('click',()=>renderer?.resetCamera());$('reset-params').addEventListener('click',()=>{params={...DEFAULTS};lighting='both';lightColor='#ffffff';sync();});
$('export-maps').addEventListener('click',async()=>{
 const button=$('export-maps');button.disabled=true;
 try{const exportParams=cloneParameters(params),{arrays,size}=patinaMaps(exportParams),files={};
  for(const [name,bytes] of Object.entries(arrays)){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').putImageData(new ImageData(bytes,size,size),0,0);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG conversion failed');files[name+'.png']=new Uint8Array(await blob.arrayBuffer());}
  files['settings.json']=new TextEncoder().encode(JSON.stringify({version:1,experiment:'copper-patina-independent-v1',params:exportParams,size,bitDepth:8,colorSpace:{baseColor:'sRGB',metalness:'linear',roughness:'linear',mask:'linear'},notes:'UV 2D procedural pattern, not a corrosion simulation. Unity smoothness = 1 - roughness.'},null,2));
  const url=URL.createObjectURL(zipFiles(files)),a=document.createElement('a');a.href=url;a.download='penumbra-copper-patina.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);announce('재질 맵과 설정 파일을 저장했습니다.');
 }catch{announce('파일을 만들지 못했습니다. 다시 시도해 주세요.');}finally{button.disabled=false;}
});
window.addEventListener('pagehide',()=>renderer?.dispose(),{once:true});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});sync();

let originalReady=false;
$('original-study').addEventListener('toggle',async()=>{if(!$('original-study').open||originalReady)return;$('original-status').textContent='원본 셰이더를 그리는 중…';try{await drawCopperReference($('original-view'));originalReady=true;$('original-status').textContent='512 × 512 · 원본 RGB 출력. 실제 부식 시뮬레이션은 아닙니다.';}catch{$('original-status').textContent='원본 화면을 열지 못했습니다. 위의 재질 실험은 계속 사용할 수 있습니다.';}});

$('lighting-source').addEventListener('change',e=>{lighting=e.target.value;sync();});$('light-color').addEventListener('input',e=>{lightColor=e.target.value;sync();});
