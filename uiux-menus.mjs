import {bottom, clear, cy, inside} from './uiux-geometry.mjs?v=d31301f8bd4e';

const svg = (art, viewBox = '0 0 80 80') =>
  `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${art}</svg>`;
const badge = (art, bg) => svg(`<rect width="80" height="80" fill="${bg}"/>${art}`);
const spark = (x, y, s = 1) => `<path fill="#fff4c9" transform="translate(${x} ${y}) scale(${s})" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z"/>`;
const spread = values => Math.max(...values) - Math.min(...values);
const gapRule = ['간격', '조각끼리 8px 이상 띄워 보세요.', '서로 겹치지 않고 여백이 충분해요.', boxes => clear(boxes, 8),8];

// A maritime hold. The item names and group headings remain legible without color.
const bottle = `
  <path fill="#99502a" d="M30 4h20l-2 16H32z"/><path fill="#efab5e" d="M30 4h20v5H30z"/>
  <path d="M29 14H51V23H48V28C79 40 68 75 40 75S1 40 32 28V23H29Z" fill="#578eb3" stroke="#dbfdff" stroke-width="2.5"/>
  <path fill="#e72f54" d="M18 45Q28 38 42 44T62 43C68 59 56 72 40 72S12 59 18 45"/>
  <path d="M18 45Q28 38 42 44T62 43" fill="none" stroke="#ffa192" stroke-width="3"/>
  <path d="M31 19h17M30 34l-6 5m-3 13 2 7" fill="none" stroke="#fffaff" stroke-width="4" stroke-linecap="round"/>
  <path fill="#ffda9b" d="M37 48h6v6h6v6h-6v6h-6v-6h-6v-6h6Z"/>
  ${spark(65,26)}${spark(14,22,.55)}`;
const ration = `
  <path fill="#68351c" d="M11 49Q14 32 29 26L21 6 38 11 52 5 48 25Q77 34 69 62L60 72H21L11 64Z"/>
  <path fill="#d77b37" d="M14 55Q14 32 32 26L25 9 39 14 50 7 46 27Q63 39 58 57L51 67H23Z"/>
  <path fill="#ffc85b" d="M15 53Q14 39 29 31L26 44 22 59ZM31 14l9 4-6 8Z"/>
  <path d="M29 25l21-3m-21 7 20-3M34 27q14 9 28 2" stroke="#ffe7ae" fill="none" stroke-width="3" stroke-linecap="round"/>
  <g fill="#fac267" stroke="#985122" stroke-width="2"><circle cx="57" cy="50" r="14"/><circle cx="43" cy="60" r="15"/></g>
  <path fill="#a2552b" d="M39 52h4v4h-4zm8 5h4v4h-4zm-11 4h4v4h-4zm7 5h4v4h-4zm12-24h4v4h-4zm6 9h4v4h-4z"/>
  ${spark(64,20,.7)}`;
const compass = `
  <g transform="rotate(23 40 42)">
    <circle cx="40" cy="11" r="7" fill="none" stroke="#efb657" stroke-width="4"/>
    <circle cx="40" cy="44" r="30" fill="#9a5429"/>
    <circle cx="40" cy="42" r="27" fill="#164456" stroke="#ffd98d" stroke-width="5"/>
    <path fill="#f6c878" d="m40 19 5 19 17 4-17 5-5 18-5-18-17-5 17-4Z"/>
    <path fill="#ff6353" d="M40 19 48 42H32Z"/><path fill="#f8ffff" d="M40 65 48 42H32Z"/>
    <circle cx="40" cy="42" r="4" fill="#4e3041"/>
  </g>${spark(13,22,.8)}`;
const chart = `
  <path fill="#bb834a" d="M5 16 28 9 50 16 75 9V63L50 71 28 64 5 71Z"/>
  <path fill="#ffdc97" d="M5 16 28 9V61L5 67ZM50 16L75 9V59L50 67Z"/>
  <path fill="#efbc74" d="M28 9 50 16V67L28 61Z"/>
  <path fill="#269292" d="m5 38 14 2 9 8 11 4 11-4 12 4 13-11v18l-25 8-22-6-23 6Z"/>
  <path d="M14 30Q20 15 31 30T63 33" stroke="#743a29" stroke-width="3" stroke-dasharray="4 3" fill="none"/>
  <path d="m57 21 12 12m0-12L57 33" stroke="#c4302a" stroke-width="5" stroke-linecap="round"/>
  <path d="m23 49 7-13v13zm10-9 6 9h-6zm-14 12h25l-6 6H25z" fill="#613428"/>`;
const harbor = svg(`
  <circle cx="266" cy="44" r="40" fill="#ffd576"/>
  <path fill="#2b7982" d="M112 88 194 42 205 48 223 37 246 73 275 61 292 74 337 52 360 62V98H95Z"/>
  <path fill="#195469" d="M0 62 34 49 78 66 116 55 182 82 246 64 287 78 337 61 360 68V96H0Z"/>
  <path fill="#f8f5cb" d="M275 8 272 63H232Q265 46 275 8ZM280 19 312 62H280Z"/>
  <path fill="#f2a44b" d="M278 8h22l-6 4 6 5h-22Z"/>
  <path fill="#0e2438" d="M226 65l52 5 42-6-19 18h-57ZM275 7h4v62h-4Z"/>
  <path d="M206 17q7-3 11 3 3-7 10-7m-35 14q6-2 9 2 1-4 6-5" stroke="#fff0d6" stroke-width="2" fill="none"/>
  <path fill="#0d3147" d="M0 74Q58 89 111 76T255 78 360 71V96H0Z"/>
  <path stroke="#4f9ca4" stroke-width="2" d="M182 79h31m9 6h38m36 1h18m8-9h28"/>
`,'0 0 360 96');
const cargo = (name, art, count) => ({
  name, w: 132, h: 112,
  html: `<span class="ugm-cargo">${svg(art)}<span>×${count}</span>${name}</span>`,
});
const inHold = (box, y) => inside(box, {x:16, y, w:328, h:144});
const bag = {
  id:'sail-bag', name:'항해 가방', skill:'용도별 분류', goal:'회복용과 탐험용',
  instruction:'회복용과 탐험용을 칸별로 나누고 같은 용도에 같은 색을 써 보세요.',
  thumb:badge(compass,'#22455e'),
  scene:`<div class="ugm-scene ugm-hold">
    <div class="ugm-sea">${harbor}<span>바람항</span>항해 가방</div>
    <div class="ugm-shelf"><span>회복용</span></div><div class="ugm-shelf"><span>탐험용</span></div>
  </div>`,
  pieces:[cargo('회복 물약',bottle,5),cargo('비상식량',ration,3),cargo('나침반',compass,1),cargo('보물 지도',chart,2)],
  start:[[36,136,100,3],[36,320,100,4],[192,136,100,4],[192,320,100,2]],
  example:[[36,136,100,3],[192,136,100,3],[36,320,100,4],[192,320,100,4]],
  selected:1,
  rules:[
    ['회복용','회복 물약과 비상식량을 회복용 칸 안에 넣어 보세요.','회복용 두 가지를 함께 찾을 수 있어요.',([a,b])=>inHold(a,120)&&inHold(b,120)],
    ['탐험용','나침반과 보물 지도를 탐험용 칸 안에 넣어 보세요.','탐험 도구를 한 칸에 모았어요.',([,,a,b])=>inHold(a,304)&&inHold(b,304)],
    ['색 구분','같은 용도의 테두리는 같은 색으로, 다른 용도는 다른 색으로 맞춰 보세요.','테두리 색으로 두 용도를 구분할 수 있어요.',([a,b,c,d])=>a.color===b.color&&c.color===d.color&&a.color!==c.color],
    ['크기','네 카드의 크기를 똑같이 맞춰 보세요.','네 카드가 같은 위계로 보여요.',boxes=>boxes.every(b=>b.size===boxes[0].size)],
    gapRule,
  ],
};

// Matched rows support a direct comparison of the two weapons.
const frost = `
  <g transform="rotate(32 40 40)">
    <path fill="#dafbff" d="M40 1 51 21 47 52H33L29 21Z"/>
    <path fill="#5287e8" d="M40 1 51 21 47 52H40Z"/>
    <path fill="#87edff" d="M40 11 45 25 40 47 35 25Z"/>
    <path fill="#9b6b43" d="M36 52h8v22h-8Z"/><path fill="#d7e6ff" d="M17 40 40 50 63 40 57 52 40 58 23 52ZM34 70h12l-6 9Z"/>
    <path fill="#5268c8" stroke="#f4dcac" stroke-width="1.8" d="m40 42 8 9-8 9-8-9Z"/>
  </g>${spark(32,15,.66)}${spark(67,44,.52)}`;
const ember = `
  <g transform="rotate(-32 40 40)">
    <path fill="#ee5246" d="M37 1Q58 17 50 30L57 25 47 52H33L26 27 32 31Q26 19 37 1Z"/>
    <path fill="#f9994a" d="M37 1Q50 24 39 52H33L26 27 32 31Q26 19 37 1Z"/>
    <path fill="#ffdc7b" d="M40 13 45 32 40 50 35 32Z"/>
    <path fill="#c66c39" d="M36 52h8v22h-8Z"/><path fill="#ffdb7a" d="M16 44 25 40 40 50 55 40 64 44 56 50 40 57 24 50ZM34 70h12l-6 9Z"/>
    <path fill="#e83a4b" stroke="#ffa56b" stroke-width="2" d="m40 42 8 9-8 9-8-9Z"/>
  </g>${spark(48,15,.66)}${spark(13,44,.52)}`;
const weapon = (name,status,blade) => `<div class="ugm-weapon">
  <span>${status}</span>${svg(`<g fill="none" stroke="currentColor" stroke-width=".4"><circle cx="40" cy="40" r="30"/><path d="m40 3 37 37-37 37L3 40Z"/></g>${blade}`)}${name}
</div>`;
const stat = (name, attribute, value) => ({
  name:`${name} ${attribute}`, w:148, h:70,
  html:`<span class="ugm-stat"><span>${name}</span><span>${attribute}<b>${value}</b></span></span>`,
});
const armory = {
  id:'blades', name:'장비 비교', skill:'수치 정렬', goal:'같은 능력치',
  instruction:'검마다 능력치를 제자리에 놓고 같은 능력치를 가로 한 줄에 맞춰 보세요.',
  thumb:badge(frost,'#373464'),
  scene:`<div class="ugm-scene ugm-armory"><div class="ugm-armory-title">무기 교체</div>
    <div class="ugm-weapons">${weapon('서리날','장착 중',frost)}${weapon('화염검','새 장비',ember)}</div>
    <div class="ugm-trays"><span></span><span></span></div>
  </div>`,
  pieces:[stat('서리날','공격력','218'),stat('화염검','공격력','246'),stat('서리날','치명타','18%'),stat('화염검','치명타','12%')],
  start:[[20,260,100,1],[196,364,95,4],[20,364,100,2],[196,272,100,5]],
  example:[[20,268,100,4],[192,268,100,4],[20,356,100,2],[192,356,100,2]],
  selected:1,
  rules:[
    ['소속','서리날 수치는 왼쪽 칸에, 화염검 수치는 오른쪽 칸에 넣어 보세요.','두 검의 수치가 각자 소속된 칸에 있어요.',boxes=>boxes.every((b,i)=>inside(b,{x:i%2?186:10,y:246,w:164,h:210}))],
    ['행 정렬','같은 능력치끼리 세로 중심 높이를 8px 이내로 맞춰 보세요.','같은 능력치를 가로로 비교할 수 있어요.',([a,b,c,d])=>Math.abs(cy(a)-cy(b))<=8&&Math.abs(cy(c)-cy(d))<=8],
    ['열 정렬','검마다 두 카드의 왼쪽 끝을 8px 이내로 맞춰 보세요.','두 열 모두 왼쪽 기준선이 맞아요.',([a,b,c,d])=>Math.abs(a.x-c.x)<=8&&Math.abs(b.x-d.x)<=8],
    ['크기','두 검을 대등하게 비교하도록 네 카드의 크기를 같게 해 보세요.','크기 차이 때문에 특정 수치가 돋보이지 않아요.',boxes=>spread(boxes.map(b=>b.size))===0],
    gapRule,
  ],
};

// A hand-drawn panorama stays visible above the payout and actions.
const star = `<path fill="#db7c26" d="M40 5 51 28 76 31 58 51 62 76 40 65 18 76 22 51 4 31 29 28Z"/>
  <path fill="#ffdf6d" d="M40 3 51 26 76 29 58 47 62 71 40 60 18 71 22 47 4 29 29 26Z"/>
  <path fill="#fff3a8" d="M40 3V42L4 29 29 26ZM40 42 62 71 40 60Z"/>
  <path fill="#f6ab47" d="M40 42 76 29 58 47 62 71ZM40 42 18 71 22 47Z"/>`;
const skyGate = svg(`
  <circle cx="180" cy="68" r="118" fill="#fff7cb" opacity=".2"/>
  <circle cx="180" cy="68" r="91" fill="#fff7cb" opacity=".25"/>
  <path fill="#ffe7b6" d="M0 52Q22 32 33 54T65 70H0ZM360 76Q332 34 307 69L281 81H360Z"/>
  <path fill="#de7e76" d="M0 64 56 109 101 88 165 140 236 118 286 86 335 108 360 80V232H0Z"/>
  <path fill="#99557a" d="M0 140 54 100 134 169 214 129 253 162 360 110V232H0Z"/>
  <g fill="#583b65"><path d="M0 93 20 127 40 122 99 182 77 213H0ZM276 197l27-54 27-3 30-38v104Z"/>
    <path d="M16 134V76h10v58Zm14-40V72h8v44Zm-17-12V69h28v13ZM322 163v-62h13v62Zm21 0V96h11v67Zm-25-52V91h42v20Z"/>
  </g>
  <path fill="#3c2d56" d="M0 149Q54 162 90 199Q184 163 235 189 315 161 360 145V236H0Z"/>
  <path fill="#251e3d" d="M0 184Q36 159 89 211 180 175 279 209 311 182 360 167V236H0Z"/>
  <g transform="translate(72 86) scale(.84)">${star}</g>
  <g transform="translate(136 58) scale(1.1)">${star}</g>
  <g transform="translate(220 86) scale(.84)">${star}</g>
  ${spark(55,74)}${spark(297,96)}${spark(221,49,.66)}${spark(153,159,.8)}${spark(210,150,.65)}
`,'0 0 360 236');
const coins = `<g transform="rotate(18 40 40)">
  <circle cx="40" cy="44" r="32" fill="#ad5628"/><circle cx="40" cy="39" r="31" fill="#ffb332" stroke="#ffe78c" stroke-width="5"/>
  <path fill="#ffed9b" d="m40 16 15 22-15 22-15-22Z"/><path fill="#d68226" d="m40 26 8 12-8 12-8-12Z"/>
</g>${spark(65,12)}`;
const gem = `<path fill="#51b8ec" d="M6 32 23 10H57L74 32 40 73Z"/>
  <path fill="#c8ffff" d="M6 32 23 10 28 32 40 10H57L52 32Z"/>
  <path fill="#4072db" d="M28 32 40 73 74 32Z"/><path fill="#68e7ff" d="M28 32 40 73 52 32Z"/>${spark(60,10)}`;
const reward = (name, art, value) => ({
  name, w:144, h:66,
  html:`<span class="ugm-prize">${svg(art)}<span>${name}<b>${value}</b></span></span>`,
});
const payout = {
  id:'sky-prizes', name:'탐사 보상', skill:'행동 강조', goal:'다음 탐사',
  instruction:'보상을 먼저 보여 주고 다음 탐사 버튼을 거점 복귀보다 눈에 띄게 해 보세요.',
  thumb:badge(star,'#953f6f'),
  scene:`<div class="ugm-scene ugm-sky">${skyGate}<span>노을 관문 · 3구역</span><b>탐사 성공</b></div>`,
  pieces:[
    reward('금화',coins,'+2,400'),reward('결정',gem,'+36'),
    {name:'다음 탐사',w:174,h:54,html:'<span class="ugm-next">다음 탐사 →</span>'},
    {name:'거점 복귀',w:122,h:54,html:'<span class="ugm-home">거점 복귀</span>'},
  ],
  start:[[24,240,100,4],[196,272,95,1],[188,368,85,2],[24,344,125,2]],
  example:[[28,252,100,4],[188,252,100,1],[148,364,110,4],[20,368,90,0]],
  selected:2,
  rules:[
    ['제목','네 조각 모두 탐사 성공 배너 아래로 옮겨 보세요.','별과 탐사 결과가 가려지지 않아요.',boxes=>boxes.every(b=>b.y>=224)],
    ['보상','금화와 결정을 같은 크기로 맞추고 위쪽 끝을 8px 이내로 나란히 놓으세요.','두 보상을 한 줄에서 볼 수 있어요.',([a,b])=>a.size===b.size&&Math.abs(a.y-b.y)<=8],
    ['순서','두 버튼을 보상보다 16px 이상 아래에 놓으세요.','보상을 확인한 뒤 다음 행동을 고를 수 있어요.',([a,b,c,d])=>Math.min(c.y,d.y)>=Math.max(bottom(a),bottom(b))+16],
    ['강조','다음 탐사의 배율을 거점 복귀보다 10%p 이상 키우고 두 버튼의 색을 구분하세요.','다음 탐사가 크기와 색으로 구분돼요.',([,,a,b])=>a.size>=b.size+10&&a.color!==b.color],
    gapRule,
  ],
};

// The sockets describe the routes. Each chip can sit anywhere over its socket.
const drone = `
  <path fill="#99b6d6" d="m8 27 31 10 33-10v7L40 48 8 34Z"/>
  <g fill="#23456b" stroke="#a0deff" stroke-width="2">
    <rect x="9" y="21" width="10" height="14" rx="4"/><rect x="61" y="21" width="10" height="14" rx="4"/>
  </g>
  <path stroke="#75efda" stroke-width="4" stroke-linecap="round" d="M3 20h22m30 0h22"/>
  <path fill="#74c7f7" d="M17 37 25 28H55L63 37 54 58H26Z"/>
  <path fill="#d3f2ff" d="m25 28 9 13h12l9-13Z"/>
  <path fill="#385d93" d="M17 37 34 41h12l17-4-9 21H26Z"/>
  <circle cx="40" cy="51" r="13" stroke="#aeedff" stroke-width="3" fill="#132844"/>
  <circle cx="40" cy="51" r="7" fill="#5ce9d1"/><circle cx="43" cy="48" r="2" fill="white"/>`;
const circuits = svg(`
  <g fill="none" stroke="#35647f" stroke-width="2">
    <path d="M180 124v58H92v70m88-70H268v70M92 252v72H180v66m0-66H268v-72"/>
    <path d="M180 124v58H92v70m88-70H268v70M92 252v72H180v66m0-66H268v-72" stroke="#6bddf7" stroke-dasharray="3 7"/>
    <path d="M86 212l6 6 6-6m164 0 6 6 6-6m-100 134 6 6 6-6" stroke="#95ffff" stroke-width="3"/>
  </g>
  <g fill="#8be9f6"><circle cx="180" cy="182" r="4"/><circle cx="180" cy="324" r="4"/></g>
  ${[[180,124],[92,252],[268,252],[180,390]].map(([x,y])=>`
    <g transform="translate(${x} ${y})" stroke="#89dffa">
      <circle r="22" fill="#10283c" stroke-dasharray="2 3"/><circle r="11" fill="#214b60"/>
      <path d="M0-6V6M-6 0H6" stroke-width="2"/>
    </g>`).join('')}
`, '0 0 360 472');
const chip = (name, path) => ({
  name, w:138, h:64,
  html:`<span class="ugm-chip">${svg(`<path d="${path}" stroke="var(--tone)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,'0 0 24 24')}${name}</span>`,
});
const covers = (box, x, y) => inside({x:x-12,y:y-12,w:24,h:24},box);
const modules = {
  id:'drone-tree', name:'드론 회로', skill:'스킬 분기', goal:'회로의 연결점',
  instruction:'회로의 연결점 위에 스킬을 올려 드론의 성장 경로를 완성해 보세요.',
  thumb:badge(drone,'#102840'),
  scene:`<div class="ugm-scene ugm-system">
    <div class="ugm-circuits">${circuits}</div>
    <div class="ugm-drone">${svg(drone)}정찰 드론<span>LV. 04</span></div>
  </div>`,
  pieces:[
    chip('기본 회로','M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3'),
    chip('감지 강화','M12 3v3m0 12v3M3 12h3m12 0h3M20 12a8 8 0 1 1-8-8m0 8 7-7m-3 7a4 4 0 1 1-4-4'),
    chip('기동 강화','M3 12 12 3l9 9M3 20l9-9 9 9'),
    chip('공중 정찰','M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'),
  ],
  start:[[16,360,100,1],[20,220,100,2],[204,220,95,3],[208,92,100,4]],
  example:[[108,92,100,1],[24,220,100,3],[200,220,100,3],[108,356,105,4]],
  selected:0,
  rules:[
    ['시작','맨 위 연결점의 작은 원을 기본 회로로 덮으세요.','기본 회로가 두 갈래의 출발점이에요.',([base])=>covers(base,180,124)],
    ['분기','감지 강화와 기동 강화로 가운데 두 연결점의 작은 원을 하나씩 덮으세요.','두 갈래에 강화 스킬을 하나씩 놓았어요.',([,a,b])=>(covers(a,92,252)&&covers(b,268,252))||(covers(a,268,252)&&covers(b,92,252))],
    ['완성','맨 아래 연결점의 작은 원을 공중 정찰로 덮으세요.','두 갈래가 공중 정찰로 이어져요.',([,,,end])=>covers(end,180,390)],
    ['동급','두 강화 스킬의 색과 크기를 맞추고 가로로 나란히 놓으세요.','두 강화 스킬이 같은 단계로 보여요.',([,a,b])=>a.color===b.color&&a.size===b.size&&Math.abs(cy(a)-cy(b))<=8],
    ['간격','상단 드론 이름 아래에서 스킬끼리 8px 이상 띄워 보세요.','스킬과 드론 이름이 겹치지 않아요.',boxes=>boxes.every(b=>b.y>=72)&&clear(boxes,8),8],
  ],
};

export const menus = [bag, armory, payout, modules];
