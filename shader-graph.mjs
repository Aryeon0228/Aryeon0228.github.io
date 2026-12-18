// A scalar is broadcast to three channels. XY inputs read .xy, masks read .r.
// Student output is display RGB in [0,1] unless a lesson explicitly encodes it.
const entry = (label,symbol,group,ports=[],defaults=[],extra={}) =>
  ({label,symbol,group,ports,defaults,...extra});
const source = (a,b) => entry(a,b,'입력');
const op = (a,b,ports=['A','B'],defaults=[0,0]) => entry(a,b,'연산',ports,defaults);
const shape = (a,b,ports,defaults) => entry(a,b,'좌표와 무늬',ports,defaults);
export const catalog = {
  value:entry('숫자','Float','입력',[],[],{control:{min:-4,max:8,step:0.01},initial:0.5}),
  color:entry('색','Color','입력',[],[],{control:'color',initial:'#5da5ff'}),
  uv: source('화면 좌표','UV'), time: source('시간','Time'),
  r:op('빨강 · X','R',['입력']),g:op('초록 · Y','G',['입력']),b:op('파랑 · Z','B',['입력']),
  join:op('채널 합치기','RGB',['R','G','B']),
  add:op('더하기','Add'),sub:op('빼기','Subtract'),mul:op('곱하기','Multiply',['A','B'],[0,1]),
  div:op('나누기','Divide',['A','B'],[0,1]),inv:op('뒤집기','One Minus',['입력']),
  power:op('거듭제곱','Power',['밑','지수'],[0,2]),
  clamp:op('0~1 제한','Saturate',['입력']),abs:op('절댓값','Abs',['입력']),
  fract:op('소수부','Fract',['입력']),floor:op('내림','Floor',['입력']),
  sine:op('사인','Sin',['각도']),dot:op('내적','Dot'),
  norm:op('길이 1로','Normalize',['방향']),len:op('길이','Length',['벡터']),
  remap:op('범위 변환','Remap',['값','시작','끝'],[0,0,1]),
  step:op('경계','Step',['값','경계값'],[0,.5]),
  soft:op('부드러운 경계','Smoothstep',['값','중심','폭'],[0,.5,.1]),
  mix:op('혼합','Mix · Lerp',['A','B','비율'],[0,1,.5]),
  rotate:shape('회전','Rotate',['UV','라디안'],['uv',.7]),
  pan:shape('스크롤','Pan',['UV','X','Y'],['uv',0,0]),
  star:shape('별까지 거리','Star SDF',['UV','반지름','안쪽 비율'],['uv',.34,.47]),
  distance:shape('중심 거리','Distance',['UV'],['uv']),
  noise:shape('노이즈','Noise',['UV','크기'],['uv',5]),
  fbm:shape('겹친 노이즈','fBm',['UV','크기'],['uv',5]),
  tex:shape('무늬 읽기','Texture',['UV'],['uv']),
  pixel:shape('픽셀 읽기','Nearest',['UV'],['uv']),
  warp:shape('물결 왜곡','Distort',['UV','시간','크기'],['uv',0,.06]),
  normal:source('구의 법선','Normal'),light:source('빛 방향','Light'),view:source('시선','View'),
  day:entry('낮','Day','행성'),city:entry('도시','City','행성'),rim:entry('가장자리','Rim','행성'),
  planet:entry('행성','Planet','행성',['점등 비율','대기 강도'],[1,1]),
  out:entry('결과','Output','출력',['색'],[0])
};
const descriptions={
  value:'숫자 하나를 보냅니다. 색에 연결하면 빨강, 초록, 파랑에 같은 값이 들어가요.',
  color:'세 채널의 색을 보내요. 색상 칸을 눌러 다른 색을 골라 보세요.',
  uv:'화면 왼쪽 아래가 (0, 0)이에요. 오른쪽으로 갈수록 빨강, 위쪽으로 갈수록 초록이 커져요.',
  time:'재생한 시간을 초 단위로 보내요. 속도와 곱해서 위치나 각도에 더해 보세요.',
  r:'세 채널에서 첫 번째 값만 꺼내요. UV와 연결하면 가로 위치예요.',
  g:'두 번째 값만 꺼내요. UV와 연결하면 세로 위치예요.',
  b:'세 번째 값만 꺼내요. 색에서는 파랑, 방향에서는 Z 성분이에요.',
  join:'입력 세 개의 첫 번째 값을 각각 빨강, 초록, 파랑으로 묶어요.',
  add:'같은 위치의 두 값을 더해요. 두 무늬를 합칠 때 1을 넘는 부분도 점 추적으로 확인해 보세요.',
  sub:'A에서 B를 빼요. 조금씩 다른 두 마스크를 빼면 경계에만 띠가 남아요.',
  mul:'같은 채널끼리 곱해요. 마스크가 0이면 가리고 1이면 그대로 통과시켜요.',
  div:'A를 B로 나눠요. 0에 너무 가까운 분모는 크기를 0.00001로 제한해요.',
  inv:'입력값을 1에서 빼요. 흰 곳은 검게, 검은 곳은 희게 바뀌어요.',
  power:'각 채널을 거듭제곱해요. 음수인 밑은 0, 0에 가깝거나 음수인 지수는 0.001로 제한해요.',
  clamp:'0보다 작은 값은 0, 1보다 큰 값은 1로 잘라요.',
  abs:'부호를 없애요. −0.5와 0.5가 똑같이 0.5가 됩니다.',
  fract:'입력에서 내림한 수를 빼요. 반복하는 좌표나 시간을 만들 때 좋아요.',
  floor:'입력값을 넘지 않는 가장 큰 정수예요. 연속된 무늬에 계단을 만들어요.',
  sine:'라디안 단위의 각도를 −1에서 1 사이로 오르내리는 값으로 바꿔요.',
  dot:'채널별로 곱한 뒤 전부 더해요. 두 단위 벡터의 내적은 사이각의 코사인이에요.',
  norm:'방향은 유지하면서 길이를 1로 맞춰요. 길이가 0인 입력은 그대로 0이에요.',
  len:'세 성분을 각각 제곱해 더한 뒤 제곱근을 구해요. 벡터가 얼마나 긴지 알 수 있어요.',
  remap:'0을 시작값, 1을 끝값으로 옮겨요. 이 범위 밖의 값도 같은 기울기로 이어져요.',
  step:'경계값보다 작으면 0, 같거나 크면 1이 돼요.',
  soft:'중심에서 폭의 절반만큼 양쪽으로 부드럽게 이어져요. 폭이 0 이하면 단단한 경계가 돼요.',
  mix:'비율 0에서는 A, 1에서는 B가 나와요. 비율은 첫 채널을 사용해요.',
  rotate:'화면 중심을 기준으로 좌표를 돌려요. 각도는 라디안으로 받아요.',
  pan:'가로와 세로 위치에 이동량을 더해요. 한쪽에 시간 노드를 연결해 보세요.',
  distance:'화면 중심에서 얼마나 떨어져 있는지 알려 줘요. 짧은 변의 길이를 1로 둡니다.',
  star:'별의 경계까지 거리를 계산해요. 안쪽이 음수예요. 경계 노드에 연결하면 모양이 또렷해져요.',
  noise:'격자 값 사이를 부드럽게 이어요. 크기 값을 올릴수록 작은 무늬가 많아집니다.',
  fbm:'서로 다른 크기의 노이즈 네 겹을 더해요. 작은 겹일수록 약하게 섞어요.',
  tex:'좌표 근처의 텍셀 네 개를 섞어 색을 가져와요. 그림의 범위를 벗어나면 반복해요.',
  pixel:'가장 가까운 텍셀 하나의 색만 읽어요. 달 그림의 계단 모양을 확인해 보세요.',
  warp:'높이에 따라 가로 위치를 흔들어요. 시간 입력에 Time을 연결해 보세요.',
  normal:'정면에서 본 구의 각 점이 향하는 방향이에요. 구 밖은 0이에요.',
  light:'표면에서 태양을 향하는 단위 벡터예요. 태양 방향으로 바꿀 수 있어요.',
  view:'정면을 보는 직교 카메라를 가정해요. 표면에서 카메라 쪽으로 (0, 0, 1)을 보냅니다.',
  day:'행성의 낮은 1, 밤은 0이에요. 해가 지는 경계에서 부드럽게 이어져요.',
  city:'도시가 분포한 위치와 밝기예요. 낮과 밤의 변화는 아직 들어 있지 않아요.',
  rim:'행성 가장자리에서 커지는 값이에요. 색을 곱하면 테두리의 색을 바꿀 수 있어요.',
  planet:'점등 비율 1이면 모든 도시가 켜져요. 대기 강도에 0을 넣으면 푸른 대기광이 사라져요.',
  out:'결과에 이어진 노드만 화면에 반영돼요. 하나의 출력은 여러 곳으로 보낼 수 있고, 각 입력에는 한 개만 연결할 수 있어요.'
};
for(const [op,text] of Object.entries(descriptions))catalog[op].help=text;


export const makeGraph = (...rows) => ({nodes:rows.map(([id,op,...args])=>{
  const {control,initial,ports}=catalog[op];
  const node={id,op,inputs:ports.map((_,i)=>args[i]??null)};
  if(control) node.value=args[0]??initial;
  return node;
})});
const check=(condition,error)=>{if(!condition)throw new Error(error)};
export function checkedGraph(data) {
  check(Array.isArray(data?.nodes)&&data.nodes.length<=32,'노드는 최대 32개까지 쓸 수 있어요.');
  const index=new Map();
  const nodes=data.nodes.map(store=>{
    check(store&&/^[a-zA-Z][a-zA-Z0-9_]{0,38}$/.test(store.id)&&typeof store.id==='string'&&!index.has(store.id),'노드 이름을 확인해 주세요.');
    check(typeof store.op==='string'&&Object.hasOwn(catalog,store.op),'지원하지 않는 노드가 있어요.');
    const {control,ports,initial}=catalog[store.op];
    const n={id:store.id,op:store.op,inputs:ports.map((_,i)=>store.inputs?.[i]??null)};
    if(control==='color')n.value=/^#[\da-f]{6}$/i.test(store.value)?store.value:initial;
    else if(control)n.value=Number.isFinite(store.value)?Math.min(control.max,Math.max(control.min,store.value)):initial;
    for(const p of ['x','y'])if(Number.isFinite(store[p]))n[p]=Math.max(-15000,Math.min(15000,store[p]));
    index.set(n.id,n);
    return n;
  });
  check(nodes.filter(n=>n.op==='out').length===1,'결과 노드는 하나만 있어야 해요.');
  const open=new Set(),done=new Set();
  function visit(n){
    if(done.has(n))return;
    check(!open.has(n),'한 바퀴 돌아오는 연결은 만들 수 없어요.');
    open.add(n);
    for(const id of n.inputs)if(id!==null){
      const other=index.get(id);
      check(other&&other.op!=='out','입력에 연결된 노드를 확인해 주세요.');
      visit(other);
    }
    open.delete(n);done.add(n);
  }
  nodes.forEach(visit);
  return {nodes};
}

const operation = {
  uv:()=> 'vec3(uv, 0.0)',time:()=> 'vec3(uTime)',
  r:a=>'vec3('+a+'.r)',g:a=>'vec3('+a+'.g)',b:a=>'vec3('+a+'.b)',
  join:(a,b,c)=>'vec3('+a+'.r, '+b+'.r, '+c+'.r)',
  add:(a,b)=>a+' + '+b,sub:(a,b)=>a+' - '+b,mul:(a,b)=>a+' * '+b,
  div:(a,b)=>'safeDivide('+a+', '+b+')',inv:a=>'1.0 - '+a,
  power:(a,b)=>'pow(max('+a+', vec3(0.0)), max('+b+', vec3(0.001)))',
  clamp:a=>'clamp('+a+', 0.0, 1.0)',abs:a=>'abs('+a+')',sine:a=>'sin('+a+')',
  dot:(a,b)=>'vec3(dot('+a+', '+b+'))',norm:a=>a+' / max(length('+a+'), 0.00001)',len:a=>'vec3(length('+a+'))',
  remap:(a,b,c)=>'mix('+b+', '+c+', '+a+')',floor:a=>'floor('+a+')',fract:a=>'fract('+a+')',
  step:(a,b)=>'step('+b+', '+a+')',soft:(a,b,c)=>'threshold('+a+', '+b+', '+c+'.r)',
  mix:(a,b,c)=>'mix('+a+', '+b+', '+c+'.r)',
  rotate:(a,b)=>'vec3(turn('+a+'.xy, '+b+'.r), 0.0)',
  pan:(a,b,c)=>'vec3('+a+'.xy + vec2('+b+'.r, '+c+'.r), 0.0)',
  star:(a,b,c)=>'vec3(starDistance('+a+'.xy, '+b+'.r, '+c+'.r))',
  distance:a=>'vec3(length(('+a+'.xy - 0.5) * aspect()))',
  noise:(a,b)=>'vec3(cellNoise('+a+'.xy * '+b+'.r))',
  fbm:(a,b)=>'vec3(layerNoise('+a+'.xy * '+b+'.r))',
  tex:a=>'texture(uTexture, '+a+'.xy).rgb',pixel:a=>'texelFetch(uTexture, ivec2(floor(fract('+a+'.xy) * vec2(textureSize(uTexture,0)))), 0).rgb',
  warp:(a,b,c)=>'vec3('+a+'.xy + vec2(sin('+a+'.y * 24.0 + '+b+'.r) * '+c+'.r, 0.0), 0.0)',
  normal:()=>'globeNormal(uv)',light:()=>'sunDirection()',view:()=>'vec3(0.0, 0.0, 1.0)',
  day:()=>'vec3(planetDay(uv, uSize, uSun))',city:()=>'vec3(planetCity(uv, uSize, uSpin, uSea))',
  rim:()=>'vec3(planetRim(uv, uSize))',
  planet:(a,b)=>'planet(uv, uSize, uTime, uSpin, uSun, uSea, uCloud, uStage, '+a+'.r, '+b+'.r)',
  out:a=>a
};
const number=v=>Number.isInteger(v)?v+'.0':v.toFixed(6);
const literal=v=>v==='uv'?'vec3(uv, 0.0)':'vec3('+number(v)+')';
export function compileGraph(graph) {
  const {nodes}=checkedGraph(graph);
  const names=new Map(),steps=[],params=[],code=[],shader=[];
  function visit(n){
    if(names.has(n.id))return names.get(n.id);
    const spec=catalog[n.op];
    const args=n.inputs.map((ref,i)=>ref===null?literal(spec.defaults[i]??0):visit(nodes.find(a=>a.id===ref)));
    const name=n.op+(steps.length+1);
    let expr,source;
    if(spec.control){
      const rgb=n.op==='value'?Array(3).fill(n.value):n.value.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
      expr=n.op==='value'?literal(n.value):'vec3('+rgb.map(number).join(', ')+')';
      source='uParam['+params.length+']';
      params.push(rgb);
    }else source=expr=operation[n.op](...args);
    const decl='vec3 '+name+' = ';
    code.push(decl+expr+';');
    shader.push(decl+source+';','if (uPick == '+steps.length+') return '+name+';');
    names.set(n.id,name);
    steps.push({id:n.id,op:n.op,label:spec.label,name,expr});
    return name;
  }
  const root=visit(nodes.find(n=>n.op==='out'));
  code.push('return '+root+';');shader.push('return '+root+';');
  return {steps,params:params.flat(),code:code.join('\n'),shader:shader.join('\n'),
    usesPlanet:steps.some(s=>['planet','day','city','rim'].includes(s.op))};
}
