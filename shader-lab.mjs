import {mountLesson} from './lab-lessons.mjs?v=2213d2b379ec';
import {loadState,saveState} from './lab-state.mjs?v=cb44b26db6e6';
import {DEFAULTS,LIMITS,sanitize,coverage,stepCurve} from './shader-noise.mjs?v=006d126c703a';
import {createRenderer,fragmentSource,hlslReference} from './shader-noise-renderer.mjs?v=b8d7fe9d9011';
const $=id=>document.getElementById(id), KEY='penumbra-shader-noise-v1';
let params={...DEFAULTS},baseline=null,mode='basic',stage=3,compare=false,language='glsl';
try{const saved=loadState(KEY,1);if(saved?.version===1){params=sanitize(saved.params);baseline=saved.baseline?sanitize(saved.baseline):null;mode=saved.mode==='advanced'?'advanced':'basic';stage=Number.isInteger(saved.stage)&&saved.stage>=0&&saved.stage<=4?saved.stage:3;compare=Boolean(saved.compare&&baseline);}}catch{}
// A direct link opens the mask without discarding a saved experiment.
const openMask = location.hash === '#mask';
if(openMask)stage=3;
const stages=[
 {name:'좌표',title:'무늬를 놓을 자리를 정합니다.',description:'빨강은 셀 안의 가로 위치, 초록은 세로 위치입니다. 선은 격자의 경계입니다.',explanation:'UV는 이미지 안의 위치입니다. 좌표에 격자 수를 곱해 작은 칸으로 나누면, 각 칸 안에서 같은 규칙을 반복할 수 있습니다.',advanced:'p = UV × scale. floor(p)는 셀 번호, fract(p)는 셀 안의 0–1 위치입니다. 이 화면의 영역은 가로·세로 모두 0–1인 정사각형입니다.'},
 {name:'노이즈',title:'격자점의 값을 부드럽게 잇습니다.',description:'회색은 계산한 값입니다. 어두울수록 0, 밝을수록 1에 가깝습니다.',explanation:'각 격자점에 정해진 값을 주고 사이를 부드럽게 이었습니다. 같은 무늬 번호를 쓰면 언제든 같은 결과를 얻습니다.',advanced:'정수 hash로 격자 값을 만들고, w = f²(3−2f)로 보간하는 value noise입니다. gradient noise나 Perlin noise가 아닙니다.'},
 {name:'겹친 노이즈',title:'다른 크기의 무늬를 겹칩니다.',description:'큰 얼룩 위에 더 작은 무늬를 더한 결과입니다. 고급 설정에서 겹칠 횟수를 바꿔 보세요.',explanation:'큰 무늬는 덩어리를, 작은 무늬는 세부를 만듭니다. 각 겹에 가중치를 주어 더한 뒤, 가중치 합으로 나눠 값의 범위를 유지합니다.',advanced:'각 겹의 주파수는 lacunarity배, 가중치는 gain배로 바뀝니다. octave마다 seed에 101을 더하며, 정규화한 fBm을 표시합니다.'},
 {name:'마스크',title:'밝기 값을 선택 가중치로 바꿉니다.',description:'흰색은 선택, 검은색은 제외, 회색은 부분 선택입니다.',explanation:'경계값을 올리면 더 밝은 부분만 남습니다. 부드러움을 늘리면 두 영역 사이에 회색 띠가 생깁니다. 이 회색은 색칠이 아니라 적용할 비율입니다.',advanced:'경계값 t의 양쪽에 width/2를 두고 smoothstep을 계산합니다. width가 0일 때는 step으로 분기해 같은 경계에서의 정의되지 않은 계산을 피합니다.'},
 {name:'색 혼합',title:'같은 마스크로 두 색을 섞습니다.',description:'검은 영역은 파랑, 흰 영역은 연두로 바꿨습니다. 평면 색 혼합이며 PBR 재질은 아닙니다.',explanation:'마스크를 혼합 비율로 쓰면 다른 두 결과를 자연스럽게 이을 수 있습니다. 실제 재질에서는 색뿐 아니라 거칠기와 금속성도 각각 따로 구성해야 합니다.',advanced:'두 색을 선형 공간에서 mix한 뒤 화면 표시를 위해 sRGB로 변환합니다. 마스크 자체에는 sRGB 변환을 적용하지 않습니다.'}
];
const questions=[
 '격자 수를 늘리면 한 칸의 크기는 어떻게 달라질까요?',
 '같은 크기에서 무늬 번호를 바꾸면 어떻게 될까요?',
 '여러 크기의 노이즈를 겹치면 어떤 무늬가 생길까요?',
 '경계값을 올리면 흰 영역은 어떻게 달라질까요?',
 '경계값을 올리면 어느 색이 더 많이 보일까요?'
];
const labels={scale:'격자 수',threshold:'경계값',softness:'부드러움',octaves:'겹칠 횟수',lacunarity:'주파수 배율',gain:'가중치',seed:'무늬 번호'};
let currentRenderer,baselineRenderer,pending=0;
function announce(text){$('announcement').textContent=text;}
function persist(){try{if(!saveState(KEY,1,{params,baseline,mode,stage,compare}))throw Error("storage unavailable");}catch{$('session-note').textContent='브라우저 저장 공간을 사용할 수 없어, 이번 설정은 탭을 닫으면 사라집니다.';}}
function initRenderer(canvas){
 const renderer=createRenderer(canvas);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('render-error').hidden=false;$('render-error').textContent='그래픽 연결이 끊겼습니다. 복구되면 같은 설정으로 다시 그립니다.';});
 return renderer;
}
try{
 currentRenderer=initRenderer($('current-view'));baselineRenderer=initRenderer($('baseline-view'));
 const check=currentRenderer.verify();
 $('verification').textContent=`이 브라우저의 GPU·CPU 비교: ${check.count}개 표본, 최대 오차 ${check.maxError.toFixed(5)}. 허용 오차 ${(3/255).toFixed(5)} 이내 ${check.passed?'통과':'실패'}. 전체 GPU·엔진의 정확성을 보장하는 검사는 아닙니다.`;
 $('verification').dataset.result=check.passed?'passed':'failed';
 if(!check.passed){$('render-error').hidden=false;$('render-error').textContent='이 기기에서 계산값 차이가 확인됐습니다. 결과 해석에 주의해 주세요.';}
}catch(error){$('render-error').hidden=false;$('render-error').textContent='실험 화면을 열지 못했습니다. WebGL2를 지원하는 브라우저와 그래픽 가속 설정을 확인해 주세요.';$('verification').textContent='GPU 비교를 실행하지 못했습니다.';console.error('Shader Lab renderer:',error);}
for(const [canvas,key] of [[$('current-view'),'current'],[$('baseline-view'),'baseline']])canvas.addEventListener('webglcontextrestored',()=>{
 try{const r=createRenderer(canvas);if(key==='current')currentRenderer=r;else baselineRenderer=r;$('render-error').hidden=true;schedule();}catch{$('render-error').textContent='그래픽 연결을 복구하지 못했습니다. 페이지를 다시 열어 주세요.';}
});
function draw(renderer,canvas,p){if(!renderer||!canvas.clientWidth)return;const size=Math.min(720,Math.max(128,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2))));if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size;}renderer.render(p,stage);}
function render(){pending=0;if(document.hidden)return;draw(currentRenderer,$('current-view'),params);if(compare&&baseline)draw(baselineRenderer,$('baseline-view'),baseline);}
function schedule(){if(!pending)pending=requestAnimationFrame(render);}
function sync(save=true){
 for(const key of Object.keys(LIMITS)){
  const range=$(key),number=$(key+'-number');if(range&&document.activeElement!==range)range.value=params[key];if(number&&document.activeElement!==number)number.value=params[key];
 }
 const mask=stage>=3,advanced=mode==='advanced';
 $('experiment-title').textContent=questions[stage];
 $('more-settings').setAttribute('aria-expanded',String(advanced));
 for(const button of document.querySelectorAll('[data-threshold]'))button.setAttribute('aria-pressed',String(+button.dataset.threshold===params.threshold));
 for(const button of document.querySelectorAll('[data-stage]'))button.setAttribute('aria-pressed',String(+button.dataset.stage===stage));
 for(const id of ['advanced-reading','advanced-explanation'])$(id).hidden=mode!=='advanced';
 $('advanced-applied').hidden=stage<2||advanced||['octaves','lacunarity','gain'].every(k=>params[k]===DEFAULTS[k]);
 for(const key of ['threshold','softness']){const inactive=stage<3;$(key).disabled=inactive;$(key+'-number').disabled=inactive;}
 for(const key of ['octaves','lacunarity','gain']){$(key).disabled=stage<2;$(key+'-number').disabled=stage<2;}
 $('mask-controls').hidden=!mask;
 document.querySelector('[data-control="softness"]').hidden=!mask;
 document.querySelector('.seed-row').hidden=stage===0;
 $('coverage-method').hidden=!mask;
 document.querySelector('.curve-figure').hidden=!mask;
 $('practice-lesson').hidden=!mask;
 $('advanced-controls').hidden=!advanced||stage<2;
 $('more-settings').textContent=stage<2?'연산과 코드':'고급 설정 및 코드';
 $('baseline-figure').hidden=!compare||!baseline;$('view-pair').classList.toggle('comparing',compare&&!!baseline);
 $('toggle-compare').hidden=!baseline;$('toggle-compare').setAttribute('aria-pressed',String(compare));$('restore-baseline').hidden=!baseline;
 const entry=stages[stage];$('stage-name').textContent=compare?'현재':entry.name;
 $('stage-description').textContent=entry.description;$('current-view').setAttribute('aria-label','현재 '+entry.name+' 결과. '+entry.description);
 $('explanation-title').textContent=entry.title;$('explanation').textContent=entry.explanation;$('advanced-explanation').textContent=entry.advanced;
 const amount=mask?(coverage(params)*100).toFixed(1)+'%':'';
 const reading=p=>stage===0?p.scale+' × '+p.scale:'무늬 '+p.seed;
 $('view-readout').textContent=compare&&mask?amount:reading(params);
 $('baseline-readout').textContent=baseline&&compare?(mask?(coverage(baseline)*100).toFixed(1)+'%':reading(baseline)):'';
 $('coverage').textContent=amount;
 $('coverage-fill').style.width=amount;
 $('toggle-compare').textContent=compare?'비교 닫기':'기준과 비교';
 if(baseline){const diff=Object.keys(LIMITS).filter(k=>params[k]!==baseline[k]).map(k=>`${labels[k]} ${baseline[k]} → ${params[k]}`);$('compare-note').textContent=diff.length?'기준과 다른 값: '+diff.join(' · '):'현재 설정이 저장한 기준과 같습니다. 값을 바꿔 비교해 보세요.';}
 else $('compare-note').textContent='지금 설정을 저장한 뒤 값을 바꿔 두 결과를 비교하세요.';
 const points=Array.from({length:129},(_,i)=>`${i?'L':'M'}${(30+i/128*278).toFixed(2)},${(120-stepCurve(i/128,params)*108).toFixed(2)}`);
 $('curve-path').setAttribute('d',points.join(' '));
 $('curve').setAttribute('aria-label',`경계값 ${params.threshold}, 부드러움 ${params.softness}의 입력 밝기와 선택 가중치 그래프`);
 schedule();if(save)persist();
}
for(const [key,[min,max]] of Object.entries(LIMITS)){
 const range=$(key),number=$(key+'-number');
 const commit=(element)=>{
  if(element.value.trim()===''||!Number.isFinite(element.valueAsNumber)){element.value=params[key];return;}
  params=sanitize({...params,[key]:Math.min(max,Math.max(min,element.valueAsNumber))});element.value=params[key];sync();
 };
 if(key==='seed'){
  range.addEventListener('input',()=>{if(range.value.trim()!==''&&Number.isFinite(range.valueAsNumber)){params=sanitize({...params,seed:range.valueAsNumber});sync();}});
  range.addEventListener('change',()=>commit(range));
  range.addEventListener('keydown',event=>{if(event.key==='Enter')commit(range);});
 }else range.addEventListener('input',()=>commit(range));
 number?.addEventListener('input',()=>{
  if(number.value.trim()!==''&&Number.isFinite(number.valueAsNumber)){params=sanitize({...params,[key]:number.valueAsNumber});sync();}
 });
 number?.addEventListener('change',()=>commit(number));
 number?.addEventListener('keydown',event=>{if(event.key==='Enter')commit(number);if(event.key==='Escape'){number.value=params[key];number.blur();}});
}
$('more-settings').addEventListener('click',()=>{
 mode=mode==='advanced'?'basic':'advanced';sync();
 if(mode==='advanced'&&stage<2)$('advanced-reading').querySelector('summary').focus();
});
for(const button of document.querySelectorAll('[data-threshold]'))button.addEventListener('click',()=>{
 params.threshold=+button.dataset.threshold;sync();announce('경계값 '+params.threshold+', 선택량 '+$('coverage').textContent);
});
function revealExperiment(){
 const workspace=document.querySelector('.shader-workspace');
 if(workspace.getBoundingClientRect().top<52)workspace.scrollIntoView({block:'start'});
}
for(const button of document.querySelectorAll('[data-stage]'))button.addEventListener('click',()=>{
 stage=+button.dataset.stage;
 if(stage!==3&&location.hash==='#mask')history.replaceState(history.state,'',location.pathname+location.search);
 sync();revealExperiment();
});
$('new-seed').addEventListener('click',()=>{params={...params,seed:(params.seed+1+crypto.getRandomValues(new Uint32Array(1))[0]%65535)%65536};sync();announce('새 무늬를 만들었습니다.');});
$('reset-current').addEventListener('click',()=>{params={...DEFAULTS};sync();announce('현재 설정을 처음 값으로 돌렸습니다. 비교 기준은 유지됩니다.');});
$('save-baseline').addEventListener('click',()=>{baseline={...params};compare=true;sync();revealExperiment();announce('현재 설정을 비교 기준으로 저장했습니다.');});
$('toggle-compare').addEventListener('click',()=>{compare=!compare;sync();});
$('restore-baseline').addEventListener('click',()=>{if(baseline){params={...baseline};sync();announce('기준 설정을 불러왔습니다.');}});
function showCode(){for(const b of document.querySelectorAll('[data-code]'))b.setAttribute('aria-pressed',String(b.dataset.code===language));$('source-code').textContent=language==='glsl'?fragmentSource:hlslReference;$('code-note').textContent=language==='glsl'?'현재 화면을 그리는 WebGL2 fragment 코드입니다. uniform은 위 설정과 연결됩니다.':'동일 연산을 옮긴 HLSL 참조 코드입니다. 엔진별 입력 연결과 컴파일 검증은 별도로 필요합니다.';}
for(const b of document.querySelectorAll('[data-code]'))b.addEventListener('click',()=>{language=b.dataset.code;showCode();});
$('copy-code').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('source-code').textContent);announce('코드를 복사했습니다.');$('copy-code').textContent='복사됨';setTimeout(()=>{$('copy-code').textContent='코드 복사';},1800);}catch{announce('복사하지 못했습니다. 코드 영역에서 직접 선택해 복사해 주세요.');}});
new ResizeObserver(schedule).observe($('view-pair'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
window.addEventListener('pagehide',()=>{if(pending)cancelAnimationFrame(pending);pending=0;});
window.addEventListener('pageshow',schedule);
showCode();sync(!openMask);

mountLesson(document.getElementById("practice-lesson"),"noise");
