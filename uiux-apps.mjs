import {bottom, clear, cx, cy, inside, overlaps, right} from './uiux-geometry.mjs?v=d31301f8bd4e';

const icon = (path, size = 24) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"
 fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const thumb = (color, body) => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="${color}"/>${body}</svg>`;
const widget = (name, w, h, cls, content) => ({name, w, h, html:`<span class="uap-piece uap-${cls}">${content}</span>`});
const gap = ['간격','요소끼리 겹치지 않게 조금씩 띄우세요.','각 요소 사이에 여백이 있어요.', boxes => clear(boxes, 6),6];
const spread = values => Math.max(...values) - Math.min(...values);
const skip = '<path d="M6 5v14l10-7Z" fill="currentColor"/><path d="M18 5v14" stroke-width="3"/>';
const cover = `<svg class="uap-cover" viewBox="0 0 310 166" aria-hidden="true">
  <rect width="310" height="166" fill="#fc907b"/>
  <circle cx="202" cy="77" r="86" fill="#ffab77"/><circle cx="202" cy="77" r="62" fill="#ffbc76"/>
  <circle cx="202" cy="77" r="43" fill="#fff6c5"/>
  <path d="M0 58Q28 43 58 56Q65 46 98 55L142 60H0M245 34q10-6 20-3q16-7 45-5v8" fill="#ffceab"/>
  <path d="M98 45q6 0 10 4q2-4 8-7m4-6q3 0 6 3q1-4 6-6" fill="none" stroke="#542b54" stroke-width="2"/>
  <path d="M0 93Q38 95 63 94Q100 80 124 88Q148 98 185 99L310 93V166H0Z" fill="#ba5d78"/>
  <path d="M0 101H310V166H0Z" fill="#4e3979"/>
  <path d="M172 103h60l-32 4 17 2-41 2 18 2-7 2h23l-15 4h-38l32-3-26-3 32-5Z" fill="#ffb381"/>
  <path d="M310 69L282 72L268 77L256 86L232 89L205 101H310Z" fill="#773c67"/>
  <path d="M55 38L69 38L73 83H51Z" fill="#fff8d4"/><path d="M64 39H69L73 83H65Z" fill="#f15d52"/>
  <path d="M51 38H73M54 31H70M62 24V19M55 38V31M69 38V31" stroke="#242247" stroke-width="2"/>
  <path d="M51 30L62 22L73 30Z" fill="#242247"/><path d="M58 32H66V37H58Z" fill="#fff7bf"/>
  <path d="M0 76L45 71L59 75L86 78L98 91L141 108L0 117Z" fill="#292851"/>
  <path d="M0 115Q42 131 109 115T230 116T310 109V166H0Z" fill="#ff7b6f"/>
  <path d="M0 119Q66 148 151 124T310 118V166H0Z" fill="#663a73"/>
  <path d="M0 138Q77 157 154 136T310 126V166H0Z" fill="#352852"/>
  <path d="M0 142Q73 164 177 141T310 141V166H0Z" fill="#191d3d"/>
  <path d="M19 97h35m13 3h18m118 49h34m10-4h18M78 137h21" stroke="#ffcf95" stroke-width="2"/>
</svg>`;
const player = {
  id:'app-player', name:'음악 재생기', skill:'컨트롤 정렬', goal:'재생 버튼',
  instruction:'재생 버튼을 중심으로 이전 곡과 다음 곡 버튼을 나란히 정렬하세요.',
  thumb:thumb('#4b2d57',`<circle cx="24" cy="24" r="20" fill="#fc8b72"/><g fill="none" stroke="#662f52" opacity=".4">
    <circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="16"/></g>
    <circle cx="24" cy="24" r="10" fill="#fff2b9"/><path d="M21 18v12l9-6Z" fill="#432546"/>`),
  scene:`<div class="uap-scene uap-player">
    <div class="uap-bar">${icon('<path d="m5 9 7 7 7-7"/>')}재생 중${icon('<path d="M4 12h.2m7.8 0h.2m7.8 0h.2" stroke-width="4"/>')}</div>
    ${cover}
    <div class="uap-song"><span>Afterglow<small>Mono Bay</small></span>
    ${icon('<path d="M12 21C8 18 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-6 10-10 13Z" fill="#ff9984" stroke="none"/>',28)}</div>
    <div class="uap-track"></div><div class="uap-time">1:24<span>3:30</span></div>
  </div>`,
  pieces:[
    widget('이전 곡',52,52,'skip',icon(`<g transform="translate(24 0) scale(-1 1)">${skip}</g>`,32)),
    widget('재생',72,72,'play',icon('<path d="M7 5v14l12-7Z" fill="currentColor"/>',36)),
    widget('다음 곡',52,52,'skip',icon(skip,32)),
  ],
  start:[[52,365,100,0],[213,367,80,5],[136,327,100,0]], selected:1,
  example:[[60,362,100,0],[144,352,100,5],[248,362,100,0]],
  rules:[
    ['순서','재생 바 아래에 이전 곡, 재생, 다음 곡 순으로 놓으세요.','세 버튼이 재생 바 아래에 순서대로 놓였어요.',
      ([a,b,c]) => Math.min(a.y,b.y,c.y)>=313 && cx(a)<cx(b) && cx(b)<cx(c)],
    ['수평','세 버튼의 중심을 같은 높이에 맞추세요.','세 버튼이 한 줄로 정렬됐어요.', boxes => spread(boxes.map(cy))<=8],
    ['중심','재생 버튼을 화면 가운데에 두고 좌우 간격을 맞추세요.','재생 버튼을 중심으로 간격이 고르게 맞아요.',
      ([a,b,c]) => Math.abs(cx(b)-180)<=10 && Math.abs((b.x-right(a))-(c.x-right(b)))<=12],
    ['크기','양쪽 버튼은 같은 크기로, 재생 버튼은 한눈에 더 크게 만드세요.','가장 큰 재생 버튼이 눈에 먼저 들어와요.',
      ([a,b,c]) => a.size===c.size && b.w>=a.w*1.2],
    gap,
  ],
};

const turn = '<path d="M6 20v-8a5 5 0 0 1 5-5h9m-5-5 5 5-5 5" stroke-width="3"/>';
const mapRoute = [[79,330],[79,270],[157,270],[157,202],[250,202],[250,157]];
const protectedMap = mapRoute.slice(1).map(([x,y], i) => {
  const [a,b] = mapRoute[i];
  return {x:Math.min(a,x)-7, y:Math.min(b,y)-7, w:Math.abs(x-a)+14, h:Math.abs(y-b)+14};
});
protectedMap.push({x:60,y:311,w:38,h:38},{x:231,y:111,w:38,h:47});
const map = {
  id:'app-route', name:'길 안내', skill:'경로 가림 방지', goal:'파란 경로',
  instruction:'파란 경로와 양 끝의 표식이 보이도록 길 안내 화면을 정리하세요.',
  thumb:thumb('#b7edc5',`<path d="M0 36L48 12" stroke="#66bce7" stroke-width="10"/>
    <path d="M10 39V24H33V11" fill="none" stroke="#fff" stroke-width="8"/>
    <path d="M10 39V24H33V11" fill="none" stroke="#3058e4" stroke-width="4"/>
    <circle cx="10" cy="39" r="5" fill="#3058e4"/><circle cx="33" cy="11" r="7" fill="#ef6068"/><circle cx="33" cy="11" r="3" fill="white"/>`),
  scene:`<div class="uap-scene uap-map">
    <svg viewBox="0 0 360 472" aria-hidden="true">
      <defs><pattern id="uap-blocks" width="77" height="65" patternUnits="userSpaceOnUse">
        <rect width="77" height="65" fill="#f8f7ee"/><path d="M5 6h31v50H5ZM42 6h30v26H42ZM42 38h30v18H42Z" fill="#e8e5d9"/>
        <path d="M10 13H30V42H10ZM47 11H67V24H47Z" fill="#dcdcd5"/></pattern></defs>
      <rect width="360" height="472" fill="url(#uap-blocks)"/>
      <path d="M0 104H133V170L90 201H0ZM278 278H360V404H282L258 350Z" fill="#afdba5"/>
      <path d="M-14 186Q30 146 53 156T106 109M268 328Q315 303 346 365" fill="none" stroke="#d8ebba" stroke-width="7"/>
      <path d="M-24 246Q98 200 174 260T405 232" fill="none" stroke="#aedcca" stroke-width="62"/>
      <path d="M-24 246Q98 200 174 260T405 232" fill="none" stroke="#89cfed" stroke-width="42"/>
      <g stroke="white" fill="none" stroke-width="13">
        <path d="M0 99H360M0 202H360M79 0V472M157 0V472M250 0V472M0 370H360M241 487L178 370L28 277H0"/>
      </g>
      <path d="M0 370H360M241 487L178 370L28 277H0" fill="none" stroke="#efcb88" stroke-width="8"/>
      <g font-size="13" font-weight="600" fill="#46765b"><text x="14" y="137">솔숲공원</text><text x="292" y="324">파란숲</text>
      <text x="12" y="253" fill="#226580">달내천</text><text x="176" y="138" fill="#804343">미술관</text>
      <text x="91" y="336" fill="#405070">해안역</text></g>
      <polyline points="${mapRoute.join(' ')}" stroke="#2855ea" fill="none" stroke-width="9" stroke-linejoin="round"/>
      <path d="m75 299 4-6 4 6m36-33 6 4-6 4m34-45 4-6 4 6m32-31 6 4-6 4" fill="none" stroke="white" stroke-width="2"/>
      <circle cx="79" cy="330" r="17" fill="#2855ea" stroke="white" stroke-width="3"/><path d="M79 320L88 338L79 334L70 338Z" fill="white"/>
      <path d="M250 157Q233 140 233 130A17 17 0 0 1 267 130Q267 140 250 157Z" fill="#ec4b58" stroke="#fff" stroke-width="3"/>
      <circle cx="250" cy="130" r="6" fill="white"/>
    </svg>
  </div>`,
  palette:[['남색','#152f50'],['파랑','#244bcd'],['보라','#57439a'],['청록','#00695e'],['노랑','#ffd46a'],['주황','#ff9a70']],
  pieces:[
    widget('방향 안내',300,68,'turn',`${icon(turn,36)}<span>90m 앞 우회전<small>강변길 방면</small></span>`),
    widget('도착 정보',218,64,'eta',`${icon('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',28)}<span>도보 8분<small>510m · 오후 3:42 도착</small></span>`),
    widget('내 위치',52,52,'locate',icon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 1V4M12 20v3M1 12h3m16 0h3"/>',28)),
  ],
  start:[[28,174,100,0],[20,381,100,3],[224,108,100,1]],
  example:[[30,22,100,0],[20,385,100,3],[280,391,100,1]],
  rules:[
    ['경로','파란 길과 출발·도착 표식 위를 비우세요.','출발부터 도착까지 경로가 보여요.',
      boxes => boxes.every(b => protectedMap.every(area => !overlaps(b,area)))],
    ['방향','방향 안내를 지도 맨 위의 가로 도로 위쪽에 놓으세요.','다음에 꺾을 방향이 위쪽에 보여요.', ([b]) => bottom(b)<=99],
    ['도착','도착 정보를 아래쪽 노란 도로 밑에 놓으세요.','남은 시간과 거리가 아래에 모였어요.', ([,b]) => b.y>=374],
    ['위치','내 위치 버튼을 한 손으로 누르기 쉽게 아래쪽 모서리에 두세요.','아래쪽 모서리에서 내 위치를 찾을 수 있어요.',
      ([,,b]) => cy(b)>=374 && (cx(b)<=68 || cx(b)>=292)],
    gap,
  ],
};

const ticket = {
  id:'app-ticket', name:'티켓 찾기', skill:'오류 안내', goal:'오류 안내',
  instruction:'예매 번호를 바로 고칠 수 있도록 오류 안내와 버튼을 정리하세요.',
  thumb:thumb('#f8cda8',`<g transform="rotate(-18 24 24)">
    <path d="M5 11H43V20Q35 24 43 28V37H5V28Q13 24 5 20Z" fill="#ae2948"/>
    <path d="M32 11V37" stroke="white" stroke-width="2" stroke-dasharray="3 3"/><path d="M17 17V31L28 24Z" fill="#ffdf9f"/></g>`),
  scene:`<div class="uap-scene uap-ticket">
    <div class="uap-bar">${icon('<path d="m15 5-7 7 7 7"/>')}모바일 티켓<span></span></div>
    <div class="uap-film"><svg viewBox="0 0 86 96" aria-hidden="true">
      <rect width="86" height="96" fill="#654584"/><circle cx="40" cy="44" r="34" fill="#ff996d"/>
      <circle cx="40" cy="44" r="26" fill="#ffc578"/><circle cx="40" cy="44" r="19" fill="#fff4ba"/>
      <path d="M0 68L14 58L26 52L40 63L62 40L86 63V96H0Z" fill="#b05465"/>
      <path d="M0 57L16 65L33 63L46 70L79 51L86 54V96H0Z" fill="#633759"/>
      <path d="M0 70L14 75L28 74L43 80L78 64L86 64V96H0Z" fill="#291f46"/>
      <path d="M9 13H17M13 9V17M70 27H76M73 24V30" stroke="white" stroke-width="1.4"/>
    </svg><span>보랏빛 봉우리<small>9월 9일 (수) 19:30<br>달빛극장 2관</small></span></div>
    <div class="uap-code">예매 번호</div><div class="uap-entry">721${icon('<circle cx="12" cy="12" r="9"/><path d="M12 6v7m0 4v.2"/>')}</div>
  </div>`,
  palette:[['먹색','#252139'],['회청색','#566179'],['보라','#6045bc'],['초록','#186949'],['갈색','#925114'],['빨강','#b42344']],
  pieces:[
    widget('오류 안내',253,36,'error',`${icon('<path d="M12 3 2 21h20Z"/><path d="M12 9v5m0 3v.1"/>',20)}숫자 네 자리를 입력해 주세요.`),
    widget('티켓 확인',312,50,'confirm',`티켓 확인${icon('<path d="M4 12h16m-7-7 7 7-7 7"/>',20)}`),
    widget('번호 찾기',186,40,'help','예매 번호를 잊으셨나요?'),
  ],
  start:[[34,371,100,1],[50,276,85,0],[87,414,100,1]],
  example:[[24,264,100,5],[24,330,100,0],[87,396,100,1]],
  rules:[
    ['근접','오류 안내를 입력칸 바로 아래에 붙여 놓으세요.','입력칸과 해결 방법을 함께 읽을 수 있어요.',
      ([b]) => b.y>=256 && b.y<=278 && Math.abs(b.x-24)<=16],
    ['색상','오류 안내를 입력칸 테두리와 같은 빨강으로 바꾸세요.','같은 빨강이 오류가 난 곳과 해결 방법을 연결해요.', ([b]) => b.color===5],
    ['순서','오류 안내, 티켓 확인, 번호 찾기 순으로 위에서 아래로 놓으세요.','안내를 읽고 확인하거나 번호를 다시 찾을 수 있어요.',
      ([a,b,c]) => bottom(a)<=b.y && bottom(b)<=c.y],
    ['강조','티켓 확인 버튼을 입력칸만큼 넓게 키우세요.','확인 버튼이 충분히 넓어 눈에 잘 띄어요.', ([,b]) => b.w>=300],
    ['겹침','입력칸 아래에서 세 요소 사이에 여백을 두세요.','입력칸과 세 요소가 서로 가리지 않아요.',
      boxes => boxes.every(b => b.y>=256) && clear(boxes,6),6],
  ],
};

const hours = Array.from({length:7},(_,i) => `<span style="top:${122+i*52}px">${i===0?'09':9+i}:00</span>`).join('');
const lunch = {x:68,y:278,w:272,h:52};
const agenda = {x:68,y:122,w:272,h:312};
const planner = {
  id:'app-planner', name:'하루 일정', skill:'색으로 묶기', goal:'사진 작업',
  instruction:'사진 작업 두 개를 같은 색으로 묶고 점심 약속에 맞춰 일정을 짜세요.',
  thumb:thumb('#30264d',`<rect x="6" y="10" width="36" height="32" rx="5" fill="#f0ebff"/>
    <path d="M14 6V14M34 6V14" stroke="#ffbd83" stroke-width="4" stroke-linecap="round"/>
    <path d="M13 22h15M13 29h22" stroke="#8f65df" stroke-width="4" stroke-linecap="round"/>
    <path d="M13 36H24" stroke="#ec747a" stroke-width="4" stroke-linecap="round"/>`),
  scene:`<div class="uap-scene uap-planner">
    <div class="uap-day">9월 9일 <span>수요일</span>${icon('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v5m8-5v5M3 11h18"/>')}</div>
    <div class="uap-week">${Array.from('월화수목금토일', (d,i)=>`<span>${d}<b>${i+7}</b></span>`).join('')}</div>
    <div class="uap-hours">${hours}</div>
    <div class="uap-lunch">${icon('<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 2-5 11h5"/>',20)}점심 약속${icon('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',18)}</div>
  </div>`,
  pieces:[
    widget('사진 촬영',242,44,'event',`${icon('<path d="M3 6h4l2-3h6l2 3h4v15H3Z"/><circle cx="12" cy="13" r="4"/>',22)}사진 촬영`),
    widget('사진 보정',242,44,'event',`${icon('<path d="M4 8h8m5 0h3M4 16h3m5 0h8"/><circle cx="14" cy="8" r="2.5"/><circle cx="10" cy="16" r="2.5"/>',22)}사진 보정`),
    widget('시안 전달',242,44,'event',`${icon('<path d="M3 10 21 3l-7 18-3-8Zm8 3L21 3"/>',22)}시안 전달`),
  ],
  start:[[76,192,100,3],[92,295,100,2],[70,128,100,5]], selected:1,
  example:[[76,126,100,3],[76,230,100,3],[76,386,100,5]],
  rules:[
    ['영역','세 일정을 9시부터 15시 사이의 시간표 안에 넣으세요.','시간을 가리지 않고 일정이 시간표 안에 들어왔어요.',
      boxes => boxes.every(b => inside(b,agenda))],
    ['점심','12시부터 13시까지는 다른 일정을 잡지 마세요.','점심 약속과 겹치는 일정이 없어요.',
      boxes => boxes.every(b => !overlaps(b,lunch))],
    ['순서','촬영, 보정, 시안 전달 순으로 일정을 배치하세요.','촬영한 사진을 보정한 다음 전달하는 순서예요.',
      ([a,b,c]) => a.y<b.y && b.y<c.y],
    ['구분','촬영과 보정은 같은 색, 시안 전달은 다른 색으로 정하세요.','사진 작업과 시안 전달이 색으로 구분돼요.',
      ([a,b,c]) => a.color===b.color && a.color!==c.color],
    ['겹침','세 일정이 같은 시간에 겹치지 않게 나누세요.','세 일정의 시간이 서로 겹치지 않아요.', boxes => clear(boxes)],
  ],
};

export const apps = [player, map, ticket, planner];
