import {makeGraph} from './shader-graph.mjs?v=a2820255c669';

export const repairs=[
  {
    title:'왜 낮에만 도시의 불이 켜질까요?',
    task:'밤에만 도시가 빛나게 하세요. 아래 그래프에서 ‘낮’ 대신 ‘뒤집기’의 출력을 행성의 점등 비율에 연결해 보세요.',
    hint:'‘뒤집기’ 출력 단자를 누르고, ‘행성’의 점등 비율 단자를 누르세요. 입력을 다른 선으로 바꿀 수 있어요.',
    graph:makeGraph(['day','day'],['night','inv','day'],['world','planet','day'],['end','out','world']),
    ok:(at,r)=>at(r,[0,0,0])==='day'&&at(r,[0,0])==='inv'&&at(r,[0])==='planet',
    why:'낮이 1이면 점등은 0, 낮이 0이면 점등은 1이에요. 태양을 돌려 경계도 확인해 보세요.'
  },
  {
    title:'지금은 그림이 오른쪽으로 흘러요',
    task:'달 그림이 왼쪽으로 흐르게 숫자 노드의 부호를 바꿔 보세요.',
    hint:'가로 이동량이 양수이면 오른쪽의 텍셀을 가져오므로 그림은 왼쪽으로 흘러요. 재생을 눌러 확인하세요.',
    graph:makeGraph(['t','time'],['speed','value',-.15],['mul','mul','t','speed'],['u','uv'],['shift','pan','u','mul'],['image','tex','shift'],['end','out','image']),
    ok:(at,r)=>at(r,[0])==='tex'&&at(r,[0,0])==='pan'&&at(r,[0,0,1])==='mul'&&at(r,[0,0,1,0])==='time'&&at(r,[0,0,1,1])==='value'&&at(r,[0,0,1,1],true)>0,
    why:'위치에 더하는 값이 클수록 오른쪽에서 더 멀리 떨어진 색을 읽어요. 화면에서 무늬는 그 반대 방향으로 이동합니다.',play:true
  },
  {
    title:'거친 해안선을 부드럽게 바꿀까요?',
    task:'노이즈와 경계값은 유지하고, 준비된 ‘부드러운 경계’의 출력을 혼합 비율에 연결해 보세요.',
    hint:'두 연산은 같은 무늬를 입력으로 받아요. ‘혼합’을 선택하고 비율 입력을 바꾸세요. 경계 폭은 0보다 커야 해요.',
    graph:makeGraph(['terrain','fbm'],['cut','value',.5],['width','value',.14],['hard','step','terrain','cut'],['soft','soft','terrain','cut','width'],['dark','color','#173968'],['bright','color','#67d9bf'],['blend','mix','dark','bright','hard'],['end','out','blend']),
    ok:(at,r)=>at(r,[0])==='mix'&&at(r,[0,2])==='soft'&&at(r,[0,2,0])==='fbm'&&at(r,[0,2,1],true)===.5&&at(r,[0,2,2],true)>0,
    why:'중간값이 생겨 색 사이가 부드러워졌어요. 단단한 경계가 필요할 때는 다시 Step으로 바꿀 수 있어요.'
  }
];
// Walk from the result towards the sources; detached correct-looking nodes do not count.
export function solved(graph,task) {
  const lookup=new Map(graph.nodes.map(n=>[n.id,n]));
  const at=(node,path,value=false)=>{
    for(const port of path)node=lookup.get(node?.inputs[port]);
    return value?node?.value:node?.op;
  };
  return task.ok(at,graph.nodes.find(n=>n.op==='out'));
}
export const questions=[
  ['triangle','삼각형 한가운데의 UV는 보통 어디에서 올까요?',['가장 가까운 이미지의 색','세 꼭짓점에서 넘긴 UV의 보간','카메라가 비추는 빛'],1,'같은 삼각형이라도 점마다 꼭짓점의 영향을 받는 비율이 달라요.'],
  ['rgb','색의 세 채널이 모두 0.3이면 어떤 색일까요?',['회색','파랑','흰색'],0,'같은 양의 RGB를 더하면 무채색이고, 화면 값이 1에 이르면 흰색이에요.'],
  ['uv','그림이 가로로 네 번 반복돼요. 한 번만 보려면?',['숫자 4를 더한다','U를 4배 더 키운다','U의 반복 배율을 4에서 1로 줄인다'],2,'한 화면에서 같은 좌표 구간을 한 번만 훑으면 그림도 한 장만 보여요.'],
  ['math','회색 0.6을 두 배 한 뒤 0~1로 제한하고 다시 반으로 줄였어요. 결과는?',['0.6','0.5','0.3'],1,'1.2가 1로 잘리고, 그다음 절반이 돼요. 중간값을 언제 제한하는지가 중요합니다.'],
  ['blend','mix(바다, 육지, 0.25)에서 육지의 비중은?',['25%','50%','75%'],0,'마지막 입력은 두 번째 값의 가중치예요. 바다가 75%, 육지가 25%입니다.'],
  ['shape','원의 안쪽과 바깥쪽에서 경계까지 같은 거리에 있는 두 점을 함께 고르려면?',['점의 가로 좌표만 읽기','반지름에 시간 더하기','부호가 있는 거리의 절댓값 비교하기'],2,'절댓값을 취하면 안팎의 부호는 없어지고 경계까지의 거리만 남아요.'],
  ['texture','작은 픽셀 그림을 확대해도 각진 모서리를 유지하고 싶어요.',['가까운 텍셀 하나 읽기','이웃 네 점 섞기','노이즈 더하기'],0,'가장 가까운 텍셀 하나를 선택하면 색이 섞이지 않아요.'],
  ['time','몇 초마다 움직임이 뚝 끊겨요. 시간의 소수부만 위치로 썼다면?',['빛 방향이 바뀌어서','소수부가 1에 가까워졌다가 0으로 돌아가서','노멀이 사라져서'],1,'무늬의 시작과 끝이 자연스럽게 이어지는지 확인하세요.'],
  ['vectors','길이 1인 법선과 빛 방향이 직각일 때 내적은?',['1','−1','0'],2,'cos(90°)는 0이에요. 이 직접광 모델에서는 표면을 스치는 빛의 기여가 0이 됩니다.'],
  ['fx','시선과 법선이 나란할 때보다 비스듬할 때 더 밝아야 해요. 어떤 값이 어울릴까요?',['N과 V의 내적','1에서 N과 V의 내적을 뺀 값','시간의 소수부'],1,'보이는 구의 중심에서는 0에, 가장자리에서는 1에 가까워져요.']
];
export function quiz(panel,store,load,topicName){
  const all=questions.map((_,i)=>i);
  let state=load('answers')||{};
  if(!Array.isArray(state.order)||!state.order.length||!state.order.every(i=>all.includes(i))||!state.answers||!Number.isInteger(state.pos)||state.pos<0||state.pos>state.order.length)
    state={answers:{},pos:0,order:all};
  const draw=()=>{
    const {answers,order,pos}=state;
    const i=order[pos];
    const wrong=all.filter(n=>answers[n]!==questions[n][3]);
    const finished=pos===order.length;
    store('answers',state);
    const question=questions[i];
    panel.innerHTML='<div class="sh-test"><article></article><aside><h3>풀이 기록</h3><div class="sh-scores">'+all.map(n=>'<a href="#'+questions[n][0]+'">'+topicName(questions[n][0])+' <span>'+(answers[n]===undefined?'미풀이':wrong.includes(n)?'다시 보기':'정답')+'</span></a>').join('')+'</div><p>이 브라우저에 저장해요. 수업을 다시 보고 복습으로 돌아오면 이어서 풀 수 있어요.</p></aside></div>';
    const board=panel.querySelector('article');
    if(finished){
      board.innerHTML='<p>정답 '+(all.length-wrong.length)+' / '+all.length+'</p><h3>'+(wrong.length?'헷갈린 문제를 한 번 더 볼까요?':'이제 직접 조합해 볼까요?')+'</h3>'+(wrong.length?'<button class="sh-primary" id="sh-wrong">오답만 풀기</button>':'<a class="sh-primary" href="#studio">자유 제작 열기 →</a>')+'<button class="sh-text" id="sh-again">처음부터 다시 풀기</button>';
      board.querySelector('#sh-wrong')?.addEventListener('click',()=>{state.order=wrong;state.pos=0;for(const n of wrong)delete answers[n];draw()});
      board.querySelector('#sh-again').onclick=()=>{state={answers:{},pos:0,order:all};draw()};
      return;
    }
    const [slug,title,choices,key,why]=question;
    const locked=answers[i]!==undefined;
    board.innerHTML='<div class="sh-row">'+topicName(slug)+'<output>'+(pos+1)+' / '+order.length+'</output></div><progress value="'+(pos+Number(locked))+'" max="'+order.length+'" aria-label="진행"></progress><h3>'+title+'</h3>'+choices.map((label,j)=>'<button class="sh-option" '+(locked?'disabled':'')+'>'+label+(locked&&key===j?' · 정답':answers[i]===j?' · 내 선택':'')+'</button>').join('');
    board.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{answers[i]=j;draw();panel.querySelector('[role=status]')?.focus({preventScroll:true})});
    if(locked){
      board.insertAdjacentHTML('beforeend','<div class="sh-answer" role="status" tabindex="-1"><strong>'+(answers[i]===key?'맞았어요.':'다시 짚어 봐요.')+'</strong> '+why+'</div><a class="sh-text" href="#'+slug+'">실험 다시 보기 ↗</a><button class="sh-primary">'+(pos===order.length-1?'결과 보기':'다음 문제 →')+'</button>');
      board.querySelector('.sh-primary').onclick=()=>{state.pos++;draw();window.scrollTo({top:0,behavior:'instant'});panel.querySelector('h3').tabIndex=-1;panel.querySelector('h3').focus({preventScroll:true})};
    }
  };
  draw();
}
