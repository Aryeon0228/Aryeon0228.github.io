import {makeGraph} from './shader-graph.mjs?v=a2820255c669';
const num=(key,v)=>[key,'value',v], col=(key,v)=>[key,'color',v];
const uv=['coord','uv'], time=['clock','time'];
const ctrl=(id,label,min=0,max=1,step=.01)=>[id,label,min,max,step];
const sun=ctrl('@sun','태양 방향',-180,180,1),spin=ctrl('@spin','행성 회전',-180,180,1);
const sea=ctrl('@sea','해수면',.28,.74),cloud=ctrl('@cloud','구름 양');
const stages=['바다','좌표','지형','구름','도시','대기'];
const prog=(name,formula,hint,rows,controls=[],extra={})=>({
  name,formula,hint,controls,...extra,graph:makeGraph(...rows,['result','out',rows.at(-1)[0]])
});
const day=['light','day'],night=['night','inv','light'],city=['town','city'],planet=['world','planet','night'];
const earth=[day,night,planet];
const launch=prog('행성','도시 불빛 × (1 − 낮)','태양을 돌려 밤을 옮겨 보세요. 낮의 값이 1에 가까워질수록 도시 불빛은 사라져요.',earth,[sun,spin],{space:true});
const lights=prog('불빛','도시 × 밤','바다와 빈 땅은 밤에도 어두워요. 도시가 있는 곳과 해가 진 곳이 겹쳐야 불이 켜집니다.',[day,night,city,['lamps','mul','town','night']],[sun,spin],{space:true});
const coord=[uv,num('size',3),['zoom','mul','coord','size'],['tiles','fract','zoom']];
const tiling=ctrl('size','반복 횟수',1,8,.25);
const seed=[uv,num('scale',4),['pattern','fbm','coord','scale']];
const scale=ctrl('scale','무늬 반복 배율',1,8,.1);
const mask=[...seed,num('edge',.48),num('width',.08),['mask','soft','pattern','edge','width']];
const edges=[ctrl('edge','경계값'),ctrl('width','경계 폭',0,.65)];
const palette=[col('sea','#123874'),col('land','#58d6ac')];
const ramp=[uv,['x','r','coord']];
const math=(id,name,formula,help,initial,min,max)=>prog(name,formula,help,[...ramp,num('amount',initial),['math',id,'x','amount']],[ctrl('amount',id==='power'?'지수':'숫자',min,max)],{curve:id});
const tile=(op,name,hint)=>prog(name,op==='tex'?'texture(image, uv)':'texelFetch(image, pixel, 0)',hint,[...coord,['picture',op,'tiles']],[tiling],{tile:true});
const circle=[uv,['d','distance','coord'],num('radius',.28),['signed','sub','d','radius']];
const radius=ctrl('radius','반지름',.04,.48);
const wave=[time,num('speed',1.5),['angle','mul','clock','speed'],['wave','sine','angle'],num('half',.5),['small','mul','wave','half'],['pulse','add','small','half']];
const speed=ctrl('speed','속도',-3,3);
const rim=[['n','normal'],['v','view'],['facing','dot','n','v'],['edge','inv','facing'],num('falloff',2.4),['glow','power','edge','falloff'],['inside','len','n'],['ring','mul','glow','inside']];
const panner=[uv,time,num('speed',.12),['dx','mul','clock','speed'],['shift','pan','coord','dx'],['picture','tex','shift']];
const shade=[['n','normal'],['l','light'],['nl','dot','n','l'],['diffuse','clamp','nl']];
export const lessons=[
  {id:'start',label:'첫 실험',title:'밤이 된 도시에만 불을 켜려면?',views:[
    launch,prog('낮','낮 = 0 → 1','흰 곳은 낮, 검은 곳은 밤이에요. 해가 지는 경계에는 중간값이 있어요.',[day],[sun],{space:true}),
    prog('도시','도시의 위치와 밝기','모든 도시를 밝히면 낮에도 불빛이 보여요. 이 무늬에 밤의 비율을 곱해 보세요.',[city],[spin],{space:true}),lights],
    why:'셰이더는 GPU에서 실행되는 프로그램이에요. 이 장면에서는 화면의 위치와 태양 방향을 받아, 그 위치에 어떤 색을 그릴지 계산해요. 태양 방향 하나가 바뀌면 수많은 점에서 같은 규칙으로 색을 다시 구합니다.',
    tryIt:'낮이 0.8이면 밤은 0.2예요. 원래 밝기가 0.5인 도시라면 빛의 세기는 0.1이 됩니다. 마지막 행성에서는 여기에 땅의 색, 구름, 대기까지 합쳐요. 아래의 점 추적으로 계산 중간값을 확인해 보세요.',
    step:0},
  {id:'triangle',label:'꼭짓점과 픽셀',title:'세 점 사이의 색은 누가 정할까요?',diagram:'triangle',
    why:'모델은 작은 삼각형으로 그릴 수 있어요. 정점 셰이더는 꼭짓점마다 위치를 계산하고 색이나 UV 같은 값도 넘겨요. GPU는 삼각형이 화면의 어느 부분을 덮는지 찾고, 그 안에서 세 꼭짓점의 값을 이어 줍니다. 이 과정을 보간이라고 해요.',
    tryIt:'프래그먼트 셰이더는 보간된 값을 받아 색을 계산해요. 한 픽셀 자리에는 여러 삼각형의 후보가 겹칠 수 있어요. 이후 깊이 검사와 혼합 등을 거쳐 화면에 남을 색이 정해집니다. 이 실험에서는 한 평면 위의 삼각형 하나만 봐요.'},
  {id:'rgb',label:'숫자와 색',title:'숫자 세 개로 어떻게 색을 만들까요?',views:[
    prog('RGB','vec3(R, G, B)','세 값을 같게 맞춰 보세요. 어느 하나도 더 강하지 않으면 회색으로 보여요.',[num('red',.26),num('green',.65),num('blue',.98),['rgb','join','red','green','blue']],[ctrl('red','빨강 R'),ctrl('green','초록 G'),ctrl('blue','파랑 B')]),
    prog('한 숫자','vec3(x) = (x, x, x)','하나의 숫자를 세 채널에 똑같이 보냈어요. 0은 검정, 1은 흰색이에요.',[num('gray',.46)],[ctrl('gray','회색')]),
    prog('채널 분리','vec3(image.r)','달 그림의 빨강 채널 하나만 읽어 세 채널에 복사했어요. 원래 빨간 부분이 밝은 회색이 됩니다.',[uv,['pic','tex','coord'],['red','r','pic']],[],{tile:true})],
    why:'float는 숫자 하나, vec2는 두 개, vec3는 세 개예요. 같은 vec3라도 쓰임에 따라 RGB 색, XYZ 위치, 방향이 돼요. 색에 투명도 등으로 쓸 A 채널을 더하면 vec4가 됩니다.',
    tryIt:'노드에서 숫자 하나는 세 채널에 반복해요. 여기서는 연산 결과를 화면 RGB로 바로 보내요. 화면 값 0.5와 빛의 양 절반은 달라요. 실제 조명 계산의 선형 색공간은 PBR Lab에서 더 연습할 수 있어요.',link:['brdf-viewer.html#linear','색공간 실험'],step:1},
  {id:'uv',label:'좌표',title:'좌표를 두 배로 키우면 왜 그림은 작아질까요?',views:[
    prog('좌표','uv = 위치 ÷ 화면 크기','왼쪽 아래에서 오른쪽 위까지 드래그해 보세요. 가로 U가 빨강, 세로 V가 초록이에요.',[uv]),
    prog('반복','fract(uv × 횟수)','칸을 지날 때마다 소수부가 다시 0에서 시작해요. 한 점을 찍어 곱하기 전후를 비교하세요.',coord,[tiling]),
    prog('그림','texture(image, fract(uv × 횟수))','좌표가 두 번 반복되면 그림도 두 번 들어가요. 같은 화면에 더 많이 들어갈수록 한 장은 작아져요.',[...coord,['pic','tex','tiles']],[tiling],{tile:true}),
    prog('이동·회전','회전한 좌표 + 이동량','그림을 읽어 올 위치를 오른쪽으로 옮기면 무늬는 왼쪽으로 가요. 그림을 보는 창이 움직인다고 생각해 보세요.',[uv,num('rad',.35),['rot','rotate','coord','rad'],num('dx',.12),num('dy',0),['place','pan','rot','dx','dy'],['img','tex','place']],[ctrl('dx','가로 이동',-1,1),ctrl('dy','세로 이동',-1,1),ctrl('rad','회전 · 라디안',-3.14,3.14)],{tile:true})],
    why:'좌표는 값을 읽을 주소예요. 이 화면에서는 왼쪽 아래가 (0, 0), 오른쪽 위쪽 끝이 (1, 1)이에요. 모델의 UV는 보통 꼭짓점에 저장하고 삼각형 안에서 보간해요.',
    tryIt:'2.3에서 floor는 칸 번호 2를, fract는 칸 안 위치 0.3을 돌려줘요. 화면과 그림의 가로세로 비가 다르면 모양도 달라집니다. 회전은 중심을 원점으로 옮기고 돌린 다음 제자리에 놓아요.',link:['uv-lab.html','입체 UV 실험'],step:2},
  {id:'math',label:'연산',title:'같은 회색에 더할 때와 곱할 때, 무엇이 다를까요?',views:[
    math('mul','곱하기','y = x × k','왼쪽 끝의 검정에 무엇을 곱해도 0이에요. 기울기가 달라지는지 보세요.',.6,-1,3),
    math('add','더하기','y = x + k','밝기가 똑같이 이동해요. 1보다 큰 구간은 화면에서 모두 흰색이 됩니다.',.25,-1,1),
    math('power','거듭제곱','y = pow(x, k)','0과 1은 그대로예요. 지수가 1보다 크면 중간값이 어두워집니다.',2,.1,5),
    prog('범위','mix(시작, 끝, x)','0~1을 원하는 두 값 사이로 옮겨요. 시작과 끝을 바꾸면 밝기가 반전돼요.',[...ramp,num('start',.8),num('end',.2),['remap','remap','x','start','end']],[ctrl('start','시작'),ctrl('end','끝')],{curve:'remap'}),
    prog('제한','clamp(x × k, 0, 1)','계산값 자체를 0~1에 가둬요. 오른쪽 밝은 곳을 찍어 곱셈 결과와 제한한 결과를 비교해 보세요.',[...ramp,num('amount',2),['mul','mul','x','amount'],['limit','clamp','mul']],[ctrl('amount','배율',-1,3)],{curve:'clamp'})],
    why:'가로로 갈수록 0에서 1까지 커지는 값을 준비했어요. 그래프의 가로축은 입력값, 세로축은 연산한 값이에요. 한 점을 찍으면 같은 입력이 그래프에도 표시됩니다.',
    tryIt:'이 실습의 화면은 0보다 작으면 검정, 1보다 크면 흰색으로 보여요. 중간에 값을 잘라 버리면 나중에 다시 줄여도 차이가 돌아오지 않아요. 점 추적으로 화면에 보이기 전 값을 확인하세요.'},
  {id:'blend',label:'마스크',title:'회색 무늬로 두 색을 어떻게 섞을까요?',views:[
    prog('자르기','step(경계값, 무늬)','경계값과 같거나 큰 부분만 흰색이 돼요. 경계값 0.5가 면적 절반을 뜻하지는 않아요.',[...seed,num('edge',.48),['m','step','pattern','edge']],[edges[0],scale]),
    prog('부드럽게','smoothstep(아래, 위, 무늬)','경계 폭 안에서만 선택량이 0에서 1로 부드럽게 변해요. 폭 0은 step으로 처리합니다.',mask,[...edges,scale]),
    prog('색 혼합','A × (1 − m) + B × m','흰 쪽은 육지, 검은 쪽은 바다예요. 경계값을 올리면 물에 잠기는 육지가 늘어요.',[...mask,...palette,['mix','mix','sea','land','mask']],[...edges,ctrl('sea','바다'),ctrl('land','육지')]),
    prog('뒤집기','1 − 마스크','육지와 바다가 뒤바뀌었어요. 가중치가 0.25인 곳은 0.75가 돼요.',[...mask,['inv','inv','mask'],...palette,['mix','mix','sea','land','inv']],[...edges])],
    why:'마스크는 효과를 얼마나 적용할지 정하는 값이에요. GLSL의 mix와 HLSL의 lerp는 두 값 사이를 선형으로 보간해요. 가운데 회색 0.5라면 두 값의 산술 평균이에요.',
    tryIt:'이 실험은 화면용 색 숫자를 직접 섞어요. 빛이나 실제 재질을 혼합할 때는 적절한 색공간을 먼저 확인하세요. 비율이 0~1 밖이면 양 끝을 넘어갈 수 있어요.',step:3},
  {id:'shape',label:'거리와 도형',title:'그림 파일 없이 어떻게 고리를 그릴까요?',views:[
    prog('거리','length(uv − 중심)','중심에서 멀어질수록 값이 커져요. 같은 거리의 점을 모으면 원이 됩니다.',[uv,['d','distance','coord']]),
    prog('원','d = 거리 − 반지름','원의 안은 음수, 경계는 0, 밖은 양수예요. 부호가 있는 거리를 이용해 안과 밖을 골라내요.',[...circle,num('zero',0),num('width',.015),['m','soft','signed','zero','width'],['inside','inv','m']],[radius,ctrl('width','경계 폭',0,.25,.005)]),
    prog('고리','abs(d) − 두께의 절반','부호를 없애면 원 안팎에서 경계까지의 거리만 남아요. 경계 가까이만 빛나게 해 봐요.',[...circle,['line','abs','signed'],num('thin',.024),num('width',.028),['m','soft','line','thin','width'],['inside','inv','m'],col('tint','#9de6ff'),['ring','mul','inside','tint']],[radius,ctrl('thin','두께의 절반',.005,.15,.005),ctrl('width','부드러움',0,.2,.005)]),
    prog('별','별의 경계까지 거리 → 마스크','다섯 꼭짓점을 따라 같은 계산을 반복해요. 안쪽 비율을 줄일수록 별의 끝이 뾰족해져요.',[uv,num('radius',.36),num('ratio',.48),['d','star','coord','radius','ratio'],num('zero',0),num('width',.012),['mask','soft','d','zero','width'],['star','inv','mask'],col('gold','#ffcf8a'),['light','mul','star','gold']],[radius,ctrl('ratio','안쪽 비율',.15,.81),ctrl('width','부드러움',0,.2,.002)])],
    why:'SDF는 도형의 경계까지의 거리에 안팎을 나타내는 부호를 붙인 값이에요. 여기서는 화면의 짧은 변을 1로 두고 가로세로 비를 맞췄어요. 그래야 창을 늘려도 원이 타원이 되지 않아요.',
    tryIt:'도형을 그릴 때는 색을 바로 정하기보다 거리부터 만들면 좋아요. 같은 거리로 면, 테두리, 빛 번짐을 각각 만들 수 있어요.'},
  {id:'texture',label:'텍스처',title:'같은 그림이 왜 뭉개져 보일까요?',views:[
    tile('pixel','가까운 점','32 × 32 그림에서 가장 가까운 텍셀 하나를 골라요. 한 번만 반복해 모서리를 보세요.'),
    tile('tex','선형 보간','이웃 네 점을 거리에 따라 섞어요. 점 사이를 부드럽게 이어도 원래 없던 세부가 생기지는 않아요.'),
    prog('노이즈','cellNoise(uv × 크기)','그림을 읽는 대신 격자의 네 모서리에 값을 정하고 부드럽게 이어요.',seed.slice(0,-1).concat([['pattern','noise','coord','scale']]),[scale]),
    prog('겹치기','큰 얼룩 + 작은 얼룩 + 더 작은 얼룩','크기를 줄여 가며 네 겹을 더해요. 가중치 합으로 나누니 밝기 범위는 유지됩니다.',seed,[scale])],
    why:'텍스처를 이루는 칸은 텍셀, 화면의 칸은 픽셀이에요. 지금은 같은 그림을 반복해서 읽고, 확대할 때 생기는 차이를 살펴봐요. 축소할 때는 작은 무늬가 깜박일 수 있어요. 미리 줄여 둔 여러 해상도인 밉맵이 도움이 됩니다.',
    tryIt:'색 외에 거칠기, 방향, 마스크도 텍스처에 담아요. 색을 표시할 때의 변환을 수치 데이터에 똑같이 적용하면 값이 바뀝니다. 이 예시는 이미지의 RGB 값만 읽어요.',step:3},
  {id:'mask',label:'노이즈 비교',title:'',legacy:true},
  {id:'time',label:'시간',title:'같은 계산을 반복하는데 왜 움직일까요?',views:[
    prog('흐르기','UV.x + 시간 × 속도','속도의 부호를 바꾸면 읽는 방향도 바뀌어요. 속도 0에서 그림이 멈춥니다.',panner,[ctrl('speed','가로 속도',-1,1)],{tile:true,play:true}),
    prog('맥동','sin(시간 × 속도) × 0.5 + 0.5','사인의 범위 −1~1을 밝기 0~1로 옮겼어요. 속도는 초당 변하는 각도예요.',[...wave,col('tint','#bb97ff'),['pulseColor','mul','pulse','tint']],[speed,ctrl('tint','색')],{play:true}),
    prog('물결','UV.x + sin(UV.y × 24 + 시간) × 세기','행마다 이동량이 다르면 물결처럼 보여요. 세기를 0으로 줄여 원본과 비교해 보세요.',[uv,time,num('strength',.06),['w','warp','coord','clock','strength'],['img','tex','w']],[ctrl('strength','왜곡 세기',0,.25,.005)],{tile:true,play:true})],
    why:'시간은 매 프레임 바뀌는 입력값이에요. 같은 프로그램이라도 입력이 달라지면 새 화면이 나와요. GPU에 여러 위치가 함께 쓰도록 건네는 이런 값을 유니폼이라고 합니다.',
    tryIt:'시간에 속도를 곱하면 이동한 거리가 돼요. 프레임 수와 달리 초 단위의 시간을 쓰면 화면을 그리는 속도가 달라도 움직임이 일정해요. 재생을 멈추고 시간을 한 칸씩 옮겨 보세요.',step:4},
  {id:'vectors',label:'방향과 빛',title:'빛의 방향을 바꾸면 어디가 밝아질까요?',diagram:'vectors',
    why:'위치는 어디에 있는지, 방향은 어느 쪽을 향하는지 알려 줘요. 두 위치의 차이를 길이로 나누면 길이 1인 방향 벡터를 얻어요. 길이가 0이면 방향을 정할 수 없어요.',
    tryIt:'두 단위 벡터의 내적은 사이각의 코사인이에요. 같은 방향이면 1, 직각이면 0, 반대면 −1이에요. 표면에서 광원으로 향하는 L을 쓰면 빛이 들어오는 방향은 −L이고, 반사 방향은 reflect(−L, N)이에요.'},
  {id:'shade',label:'명암',title:'표면의 방향을 어떻게 밝기로 바꿀까요?',views:[
    prog('명암','max(dot(N, L), 0)','빛을 마주한 곳이 가장 밝아요. 어두운 쪽의 점을 찍어 내적이 음수인지 확인하세요.',shade,[sun]),
    prog('색 입히기','기본 색 × 직접광','똑같은 색에도 방향에 따라 명암이 생겨요. 이 예시는 주변에서 들어오는 빛을 생략했어요.',[...shade,col('base','#f4a573'),['tint','mul','base','diffuse']],[sun,ctrl('base','기본 색')]),
    prog('만화 음영','step(경계값, 밝기)','빛과 어둠을 두 단계로 나눠요. 경계값을 움직여 밝은 면의 크기를 조절하세요.',[...shade,num('edge',.38),['toon','step','diffuse','edge'],col('a','#694361'),col('b','#ffba8c'),['mix','mix','a','b','toon'],['disc','len','n'],['c','mul','disc','mix']],[sun,ctrl('edge','경계값')])],
    why:'법선 N은 표면이 향하는 방향이에요. 빛을 비스듬히 받으면 같은 양의 빛이 더 넓게 퍼져요. 그래서 단위 벡터 N과 L의 내적을 이용하고, 빛을 등진 면에서는 직접광을 0으로 제한해요.',
    tryIt:'여기서는 방향에 따른 변화만 분리해 봐요. 주변광, 그림자, 정반사와 색공간을 모두 다루는 재질은 PBR Lab에서 이어서 살펴보세요.',link:['brdf-viewer.html','PBR Lab'],step:5},
  {id:'fx',label:'특수 효과',title:'가장자리만 반짝이게 만들 수 있을까요?',views:[
    prog('보호막','pow(1 − dot(N, V), 지수)','시선과 법선이 직각에 가까울수록 밝아요. 지수를 올려 얇게 만들어 보세요.',[...rim,col('a','#72ebff'),['c','mul','ring','a']],[ctrl('falloff','지수',.2,6,.1),ctrl('a','발광색')]),
    prog('디졸브','두 경계의 차이 = 불타는 띠','두 마스크의 기준을 조금 다르게 주면 그 사이에만 띠가 남아요. 검은색은 사라진 부분을 나타냅니다.',[...mask,num('offset',.06),['outer','add','edge','offset'],['m2','soft','pattern','outer','width'],['band','sub','mask','m2'],col('ember','#ff9640'),['fire','mul','band','ember'],['pic','tex','coord'],['keep','mul','pic','m2'],['sum','add','keep','fire']],[edges[0],ctrl('offset','불빛 폭',0,.2,.005),edges[1]],{tile:true}),
    prog('홀로그램','가장자리 + 흐르는 줄무늬','세로 위치에 시간을 더해 가느다란 줄을 움직여요. 재생을 멈추고 줄 간격을 바꿔 보세요.',[...rim,uv,['y','g','coord'],num('freq',8),['a','mul','y','freq'],['b','mul','a','freq'],time,['t','add','b','clock'],['scan','sine','t'],num('v1',.15),['f','mul','scan','v1'],['z','add','f','v1'],['lines','mul','z','inside'],['sum','add','lines','ring'],col('color','#65d8ff'),['c','mul','sum','color']],[ctrl('freq','줄 밀도',1,8),ctrl('color','색')],{play:true})],
    why:'프레넬 효과에서 착안해 시선에 비스듬한 부분을 강조했어요. 예술적 표현을 위해 지수를 바꾸는 근사식이에요. 실제 반사율은 재질과 파장에도 의존해요.',
    tryIt:'발광색을 더하면 조명이 없는 부분도 밝힐 수 있어요. 주변으로 번지는 블룸은 별도 화면 효과예요. 이 실험은 검은 배경에 RGB를 그리므로 실제 투명도나 주변 물체에 비치는 빛까지 계산하지 않아요.',step:6},
  {id:'planet',label:'내 행성',title:'내 행성의 하루를 만들어 보세요',views:[
    {...launch,name:'완성',hint:'표면을 끌어 돌리거나 태양을 옮겨 보세요. 단계별로 무엇을 더했는지 비교할 수 있어요.',controls:[sun,spin,sea,cloud,ctrl('@ocean','바다 색')]},
    {...lights,name:'불빛만'},prog('대기만','(1 − N·V)²·⁵','시선과 표면이 만드는 각도로 가장자리를 골랐어요. 완성 장면에서는 태양 쪽의 빛 번짐을 더해요.',[['rim','rim']],[],{space:true})],
    why:'지형과 도시의 위치는 행성과 함께 돌아가고, 낮과 밤은 태양을 따라가요. 같은 화면 안에서도 어떤 좌표를 선택하느냐에 따라 무늬가 붙어 있는 곳이 달라집니다.',
    tryIt:'행성 노드에는 구 표면, 절차적 지형, 구름, 도시가 준비돼 있어요. 점등 비율과 대기 강도 입력에 직접 만든 마스크를 연결할 수 있어요. 아래에서 만든 장면을 PNG로 저장하세요.',step:6},
  {id:'repair',label:'노드 수리',title:'',repair:true},
  {id:'review',label:'복습',title:'다른 장면에서도 원인을 찾을 수 있나요?',review:true},
  {id:'studio',label:'자유 제작',title:'나만의 셰이더',studio:true}
];
export const groups=[['시작','start'],['기초','rgb'],['무늬와 움직임','texture'],['빛과 효과','vectors'],['실습','planet'],['자유 제작','studio']];
export const stageLabels=stages;
export const studioPresets=[launch,lights, ...['uv','blend','shape','time','shade','fx'].map((id,i)=>lessons.find(l=>l.id===id).views[[2,2,2,2,2,0][i]]),
  prog('빈 화면','색 → 결과','색을 눌러 바꾸거나 새 노드를 추가해 보세요.',[col('start','#5484d4')])];
