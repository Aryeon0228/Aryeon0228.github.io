import {mountSizing} from './uv-strip.mjs?v=279bbb8a63df';
import {mountApplied} from './uv-applied.mjs?v=0a2cdd73a81b';
import {mountCoords} from './uv-coords.mjs?v=73edd29baa89';
import {mountRepair} from './uv-repair.mjs?v=bcf496db37f3';
import {mountComparison} from './uv-comparison.mjs?v=38b4917531f5';
import {makeProp} from "./uv-props.mjs?v=5a4635e8216b";
import {mountProps} from "./uv-unfold.mjs?v=12a45e797ea2";
import {groups,lessons} from './uv-lessons.mjs?v=a924e1b4764c';
import {mountSuitcase} from './uv-suitcase.mjs?v=a2e009d46267';
import {mountMicro} from './uv-micro.mjs?v=4aede5b7b663';
const el=id=>document.getElementById('uv-'+id);
const root=el('practice'),reset=el('reset');
const ids=groups.flatMap(([, ...list])=>list).filter(id=>lessons[id]);
const more={
  coords:'<a href="shader-lab.html#uv">Shader Lab에서 좌표 보기 ↗</a>',
  normal:'<a href="brdf-viewer.html">PBR Lab에서 반사 보기 ↗</a>',
  editor:'<a href="uv-inspect.html">모델 검사 ↗</a>',
  inspect:'<a href="https://studio-penumbra.com/#lab-tools">3ds Max용 UV Exporter · Snap UV Vertices ↗</a>'
};
let active,current;
function mount(id){
  if(['relax','budget'].includes(id))return mountSizing(root,id);
  if(['coords','wrap','triangle'].includes(id))return mountCoords(root,id);
  if(['move','density','distort','packing','overlap'].includes(id))return mountComparison(root,id);
  if(['channel','trim','normal','udim'].includes(id))return mountApplied(root,id);
  if(id==='repair')return mountRepair(root);
  if(groups[2].includes(id))return mountProps(root,id,makeProp);
  if(['start','point','fold','editor'].includes(id))return mountSuitcase(root,id);
  if(['filter','mip','padding'].includes(id))return mountMicro(root,id);
  if(id==='inspect'){
    root.innerHTML=`<div class="uc-panel"><h3>예제 비교와 파일 검사</h3><p>라운드 케이스의 네 가지 배치를 비교하거나 FBX·OBJ를 열어 보세요. 20 MiB, 삼각형 6만 개까지 이 브라우저 안에서 검사하며 원본을 바꾸지 않아요.</p><br><a class="uc-primary" href="uv-inspect.html">검사기 열기 ↗</a></div>`;
    return;
  }
}
function render(id,focus=false){
  const [name,question,heading,body,detail,quiz,correct,solution]=lessons[id];
  const group=groups.find(g=>g.includes(id)),i=ids.indexOf(id);
  current=id;active?.destroy();active=null;
  const link=(key,label,selected)=>`<a href="#${key}"${selected?' aria-current="page"':''}>${label}</a>`;
  el('groups').innerHTML=groups.map(g=>link(g[1],g[0],g===group)).join('');
  el('topics').innerHTML=group.slice(1).filter(k=>lessons[k]).map(k=>link(k,lessons[k][0],id===k)).join('');
  el('question').textContent=question;
  document.title=`${name} · UV Lab | Studio Penumbra`;
  reset.hidden=id==='inspect';
  root.replaceChildren();
  el('reading').innerHTML=`<div class="uc-reading">
    <div><h3>${heading}</h3><p>${body}</p>${more[id]||''}</div>
    <div><details><summary>원리 더 알아보기</summary><p>${detail}</p></details>
    <details><summary>이해했는지 확인하기</summary><p>${quiz}</p>
      <div class="uc-row"><button class="uc-btn" data-response="yes">네</button><button class="uc-btn" data-response="no">아니요</button></div>
      <p role="status" hidden></p></details></div></div>`;
  const answers=el('reading').querySelectorAll('[data-response]');
  answers.forEach(b=>b.onclick=()=>{
    for(const option of answers)option.setAttribute('aria-pressed',option===b);
    const result=el('reading').querySelector('[role=status]');
    result.hidden=false;
    result.textContent=((b.dataset.response==='yes')===correct?'맞아요. ':'한 번 더 살펴볼까요? ')+solution;
  });
  const last=i?ids[i-1]:'editor',next=ids[i+1]||'start';
  el('next').innerHTML=`<a class="uc-link" href="#${last}">${i?'← '+lessons[last][0]:'미니 UV 에디터 바로 가기'}</a><a class="uc-primary" href="#${next}">${lessons[next][0]} →</a>`;
  active=mount(id);
  if(focus){window.scrollTo({top:0,behavior:'instant'});el('question').focus({preventScroll:true})}
}
reset.onclick=()=>{if(active?.reset)active.reset();else render(current)};
const route=()=>ids.includes(location.hash.slice(1))?location.hash.slice(1):'start';
window.addEventListener('hashchange',()=>{
  if(location.hash==='#uv-study'){el('question').focus();return}
  if(route()!==current)render(route(),true);
});
render(route());
