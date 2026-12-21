import {overlaps, cx, cy, right, bottom, clear} from './uiux-geometry.mjs?v=d31301f8bd4e';

const repeat = (n, render) => Array.from({length:n}, (_, i) => render(i)).join('');
const art = body => `<div class="uhd-art"><svg viewBox="0 0 360 472" aria-hidden="true">${body}</svg></div>`;
const thumb = (bg, body) => `<svg viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" fill="${bg}"/>${body}</svg>`;
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const gapRule = ['간격','요소 사이를 8px 이상 띄우세요.','요소가 겹치지 않고 여유가 있어요.', boxes => clear(boxes,8),8];
const sameRow = (a,b) => Math.abs(cy(a)-cy(b)) <= 8;

// A coastal highway at sunset. The lane markers open up toward the player's car.
function palm(x,y,k) {
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="#30224d">
    <path d="M-5 0Q-10-49 3-103L6-103Q-1-55 5 0Z"/>
    <path d="M4-100Q-30-106-49-87Q-37-110-10-109Q-29-123-40-120Q-9-128 3-106Q-3-123 11-134L8-118L12-121L6-105Q28-131 46-115Q30-116 14-105Q46-110 52-90L36-98L39-93Q26-102 10-101Q31-91 29-69L20-84V-79L5-99Q-20-80-21-68Q-23-88-7-99L-23-97Z"/>
  </g>`;
}
const coast = art(`
  <defs>
    <linearGradient id="uhd-sunset" x2="0" y2="1">
      <stop stop-color="#31295b"/><stop offset=".37" stop-color="#bc548d"/><stop offset=".72" stop-color="#ff8661"/><stop offset="1" stop-color="#ffd488"/>
    </linearGradient>
    <linearGradient id="uhd-asphalt" x2="0" y2="1">
      <stop stop-color="#f39582"/><stop offset=".27" stop-color="#79456a"/><stop offset="1" stop-color="#171d38"/>
    </linearGradient>
    <linearGradient id="uhd-paint" x2="0" y2="1">
      <stop stop-color="#f9ffe2"/><stop offset=".16" stop-color="#69fbe1"/><stop offset=".59" stop-color="#11b6c7"/><stop offset="1" stop-color="#165585"/>
    </linearGradient>
  </defs>
  <rect width="360" height="224" fill="url(#uhd-sunset)"/>
  <circle cx="174" cy="151" r="83" fill="#ffa864" opacity=".18"/>
  <circle cx="174" cy="151" r="67" fill="#ffe194" opacity=".22"/>
  <circle cx="174" cy="151" r="55" fill="#fff3b2"/>
  <path fill="#ffb185" d="M71 131h196l-146 4Zm17 14h164l-82 5Zm20 13h162l-158 7Zm0 17h150l-88 9-54-4Z"/>
  <path fill="#ffccae" opacity=".7" d="M0 92q28-3 48-14l57 5-31 3 55 1-87 6ZM239 110l53-8 27 3 41-11v18h-39l12-3Z"/>
  <path fill="#a35a76" d="M0 149l23 4 13-6 30 9 31-7 38 28 14-2 16 10 51-10 17-11 18-4 21-16 27 12 23-10 38 13v45H0Z"/>
  <path fill="#61446c" d="M0 177l59 7 20-16 37 17 27 2 36 13 33-7 37-21 16-2 16-10 17 9 62-1v39H0Z"/>
  <path fill="#fcab87" d="M0 194h360v38H0Z"/>
  <path stroke="#fff1ac" stroke-width="2" d="M30 197h87m14 2h92m-5-3h21m-156 7h65"/>
  ${[33,16,45,27,21,48,32,59,49,18].map((h,i) => `<g transform="translate(${241+i*12} ${201-h})">
    <path fill="#422c56" d="M0 0h14v${h}H0Z"/>
    <path stroke="#ffb685" stroke-width="1.8" stroke-dasharray="2 4" d="M4 4v${h-9}m5 0V6"/></g>`).join('')}
  <path fill="#3c2d57" d="M0 181l36 9 28 14 37-2 48 9h110l30-15 71 5v65H0Z"/>
  ${palm(82,211,.6)}${palm(114,211,.29)}${palm(34,213,1.06)}${palm(303,211,.67)}${palm(347,218,1.21)}
  <path fill="url(#uhd-asphalt)" d="M0 272l153-68h54l153 68v200H0Z"/>
  ${[-1,1].map(sign => `<g transform="translate(180 204) scale(${sign} 1)">
    <path fill="#ffae9e" d="M12 0h9l181 62v13Z"/>
    <path fill="#2c2750" d="M28-4l155 33v42L28 1Z"/>
    <path fill="#ff9779" d="M26-4l164 30v5L26-3Z"/>
    <path fill="#ff635a" d="M28 0l179 52v9Z"/>
    <path fill="#ffe1a3" d="M10 0h2l190 100v11Z"/>
    ${[[4,7],[11,16],[22,30],[41,55],[72,96],[122,162],[199,266]].map(([a,b]) =>
      `<path fill="#fff2d5" opacity=".88" d="M${4+a*.42} ${a}L${5+a*.49} ${a} ${5+b*.49} ${b} ${4+b*.42} ${b}Z"/>`).join('')}
    <path fill="#ff726a" opacity=".5" d="M150 94L86 51l99 62ZM136 125L181 153V169Z"/>
    <path fill="#30385d" d="M140 221l35-35 7-10v20ZM17 245l9-70-6 97H9Z"/>
    <path fill="#15162f" d="M50-2v-38l-18-1v-3h21v43ZM119 20V-68l-34-4v-5l40 3v95Z"/>
    <path fill="#ffeaae" d="M32-41h17v2H32ZM85-72l28 3v3l-28-2Z"/>
  </g>`).join('')}
  <g transform="translate(180 315)">
    <ellipse cy="76" rx="79" ry="11" fill="#20172f" opacity=".7"/>
    <path fill="#0d152d" d="M-61 29h122v44q0 4-5 4H42l-4-10h-76l-4 10h-14q-5 0-5-4Z"/>
    <path fill="url(#uhd-paint)" d="M-65 36l16-8 14-23q4-5 13-5h44q9 0 13 5l14 23 16 8-4 29H-61Z"/>
    <path fill="#142542" d="M-41 26l12-20h58l12 20Z"/>
    <path fill="#4f6787" d="M-27 8H26L-30 14ZM26 10l9 14H9Z"/>
    <path fill="#0e1730" d="M-66 20H66v6H42v9h-7v-9h-70v9h-7v-9h-24ZM-60 37H60l-8 16H-52ZM-57 59H57l-5 11H-52Z"/>
    <path fill="none" stroke="#ff425d" stroke-width="6" d="M-55 42l5 4h27m78-4-5 4H23"/>
    <path fill="none" stroke="#ffd7ae" stroke-width="2" d="M-55 42l6 3h25m79-3-6 3H24"/>
    <path fill="#fff3ce" d="M-13 45H13v9h-26Z"/>
    <path fill="#49eab9" d="M-8 64H8L0 68Z"/>
    <g fill="#12243c" stroke="#91d9dc" stroke-width="2"><circle cx="-39" cy="64" r="4"/><circle cx="39" cy="64" r="4"/></g>
  </g>`);

const speedDial = `<svg viewBox="0 0 100 90" aria-hidden="true">
  <path d="M18 76a43 43 0 1 1 64 0Z" fill="#0c152bef" stroke="#ffe9d866"/>
  <path d="M20 68a36 36 0 1 1 60 0" fill="none" stroke="#ffffff44" stroke-width="5"/>
  <path d="M20 68a36 36 0 1 1 60 0" fill="none" stroke="var(--tone)" stroke-width="5" pathLength="100" stroke-dasharray="82 100"/>
  ${repeat(13,i=>`<path d="M50 20v${i%3?3:5}" transform="rotate(${i*20-120} 50 48)" stroke="#ffffff" stroke-width="1.5"/>`)}
</svg>`;

const racer = {
  id:'racer', name:'해안 레이싱', skill:'주행 시야', goal:'주행 경로',
  instruction:'주행 경로와 차가 잘 보이도록 계기를 화면 가장자리로 옮겨 보세요.',
  thumb:thumb('#e17a81',`
    <circle cx="23" cy="15" r="11" fill="#ffedac"/>
    <path fill="#553966" d="M0 13l16 9h14l16-9v33H0Z"/>
    <path fill="#221f44" d="M17 22h12l17 16v8H0v-8Z"/>
    <path fill="#fff5ce" d="M18 23L2 45h4ZM28 23l12 22h4Z"/>
    <path fill="#66efdc" d="M10 30l4-2 4-6h10l4 6 4 2v8H10Z"/>
    <path fill="#0d263b" d="M19 24h8l3 4H16ZM11 31h24v4H11Z"/>
    <path stroke="#ff685a" stroke-width="2" d="M12 33h7m8 0h7"/>`),
  scene:coast,
  pieces:[
    {name:'속도계',w:100,h:90,html:`<span class="uhd-speed">${speedDial}<b>184</b><small>km/h</small></span>`},
    {name:'바퀴 수',w:90,h:46,html:`<span class="uhd-lap">${icon('M4 21V4l5-2 6 3 5-1v11l-5 1-6-3-5 2M9 3v10m6-8v10M4 10l5-2 6 3 5-2')}<b>2/3</b></span>`},
    {name:'주행 시간',w:126,h:46,html:`<span class="uhd-clock">${icon('M12 6a8 8 0 1 0 0.1 0M9 2h6m-3 0v4m0 4v4l3 1m3-8 2-2')}01:24.6</span>`},
    {name:'부스터',w:100,h:48,html:`<span class="uhd-boost">BOOST<span>${repeat(8,()=>'<i></i>')}</span></span>`},
  ],
  start:[[126,245,100,4],[12,22,100,0],[103,88,95,0],[20,383,100,3]],
  example:[[8,366,100,4],[14,14,100,0],[220,14,100,0],[252,408,100,3]],
  rules:[
    ['시야','차와 도로 가운데를 비우고 계기를 옆으로 옮기세요.','차와 앞길이 잘 보여요.', boxes=>boxes.every(b=>!overlaps(b,{x:115,y:204,w:130,h:190}))],
    ['속도','속도계를 아래쪽 절반에 놓고 크기를 95% 이상으로 맞추세요.','주행 중에 속도를 읽기 쉬워요.', ([speed])=>speed.y>=236 && speed.size>=95],
    ['기록','바퀴 수와 시간을 화면 위쪽 ¼에 같은 줄로 놓으세요.','주행 기록을 한 줄에서 읽을 수 있어요.', ([,lap,timer])=>Math.max(bottom(lap),bottom(timer))<=118 && sameRow(lap,timer)],
    ['부스터','부스터를 아래쪽 절반에서 속도계와 반대편에 놓으세요.','부스터와 속도계를 양쪽에서 볼 수 있어요.', ([speed,,,boost])=>boost.y>=236 && (cx(speed)-180)*(cx(boost)-180)<0],
    gapRule,
  ],
};

// The playable area widens toward the judgment line. The artwork and hit test
// share one perspective function so that the side margins stay usable.
const laneHalf = y => 44+(y-126)*.3;
function blocksTrack(box) {
  const end = Math.min(392,bottom(box));
  return end>126 && box.y<392 && right(box)>180-laneHalf(end) && box.x<180+laneHalf(end);
}
function note(lane,y,color,hold=0) {
  const x = n=>180+(lane-1.5)*laneHalf(n)/2;
  const w = laneHalf(y)*.44;
  const ribbon = hold ? `<path fill="${color}" opacity=".47" d="M${x(y)-w*.33} ${y}L${x(y-hold)-10} ${y-hold}h20L${x(y)+w*.33} ${y}Z"/>` : '';
  return `${ribbon}<g transform="translate(${x(y)} ${y}) scale(${w/48})">
    <rect x="-24" y="-5" width="48" height="12" rx="4" fill="${color}" opacity=".4"/>
    <rect x="-22" y="-5" width="44" height="8" rx="2" fill="${color}"/>
    <path stroke="#fff" stroke-width="2" d="M-18-3h36"/>
  </g>`;
}
const beat = art(`
  <defs>
    <radialGradient id="uhd-night" cx=".5" cy=".26" r=".78">
      <stop stop-color="#b449c2"/><stop offset=".44" stop-color="#38206d"/><stop offset="1" stop-color="#0c0e32"/>
    </radialGradient>
    <linearGradient id="uhd-track" x2="0" y2="1">
      <stop stop-color="#320d54"/><stop offset="1" stop-color="#090f29"/>
    </linearGradient>
  </defs>
  <rect width="360" height="472" fill="url(#uhd-night)"/>
  ${repeat(72,i=>`<circle cx="${(i*113)%359}" cy="${(i*81)%455}" r="${i%6?.8:1.8}" fill="#c6eeff" opacity=".72"/>`)}
  ${repeat(5,i=>`<circle cx="180" cy="132" r="${52+i*16}" fill="none" stroke="#c8b2ff" stroke-width="${i===1?3:1}" opacity="${.54-i*.08}"/>`)}
  ${[-1,1].map(s=>`<g transform="translate(180 0) scale(${s} 1)">
    <path d="M60 163l60-39 68 21-72-39ZM67 183l53-47 45 20-45-10ZM85 222l100-40-6 15Z" fill="#b359f5" opacity=".48"/>
    <path fill="#72e4ff" d="M70 152l50-46 78 23-78-17ZM100 188l90-36-10 10Z"/>
    <path fill="#ff8bd8" d="M77 218l108-50-4 6Z"/>
    ${repeat(12,i=>`<rect x="${101+7*i}" y="${262-(i*37)%61}" width="4" height="${15+(i*37)%61}" rx="2" fill="${i%2?'#ad92fc':'#ff8bd8'}" opacity=".75"/>`)}
    <path fill="#322166" d="M0 297h180v40Z"/>
    <path stroke="#764abe" stroke-width="1.5" d="M0 297l200 4M0 297l200 34M0 297l200 84M0 297l153 175M0 297l78 175M0 323h180M0 361h180M0 420h180"/>
    <path fill="#65e4e7" d="M124 79l4-10 4 10 10 4-10 4-4 10-4-10-10-4Z"/>
  </g>`).join('')}
  <path fill="url(#uhd-track)" d="M136 126h88L328 472H32Z"/>
  ${repeat(5,i=>`<path d="M${136+22*i} 126L${180+74*(i-2)} 472" fill="none" stroke="${i%4?'#534b97':'#a3afff'}" stroke-width="${i%4?1.3:3}"/>`)}
  ${[151,183,223,274,337,420].map(y=>`<path stroke="#6a568f" d="M${180-laneHalf(y)} ${y}h${2*laneHalf(y)}" opacity=".57"/>`).join('')}
  ${note(0,155,'#73e4ff')}${note(1,181,'#fb6cb0')}${note(2,213,'#fb6cb0')}${note(3,228,'#73e4ff',62)}
  ${note(1,259,'#fb6cb0')}${note(0,297,'#73e4ff',81)}${note(3,323,'#73e4ff')}${note(2,359,'#fb6cb0',82)}
  <path stroke="#e2fbff" opacity=".7" stroke-dasharray="5 5" stroke-width="2" d="M54 392h252"/>
  ${[-1,1].map(s=>`<g transform="translate(180 392) scale(${s} 1)">
    <path d="M153-13l-19 13 19 13m14-26-19 13 19 13" stroke="#96fff1" stroke-width="5" fill="none"/>
    <path fill="#fff" d="M135-6l-10 6 10 6Z"/>
  </g>`).join('')}
  ${repeat(4,i=>`<g transform="translate(${180+(i-1.5)*66} 427)">
    <path fill="#888cff" opacity=".2" d="M-26-18h52l4 37h-60Z"/>
    <path stroke="#c1c0ff" stroke-width="2" fill="none" d="M-8 4l8-8 8 8"/>
  </g>`)}
`);
const rhythm = {
  id:'rhythm', name:'리듬 게임', skill:'판정선과 노트', goal:'판정선',
  instruction:'판정선을 양쪽 화살표에 맞추고 노트가 내려오는 길을 비워 보세요.',
  thumb:thumb('#331c65',`
    <circle cx="23" cy="13" r="10" fill="#ac60d2"/>
    <path d="M17 12h12l10 34H7Z" fill="#101437" stroke="#a593ff" stroke-width="1.5"/>
    <path stroke="#ff76be" stroke-width="3" d="M17 17h6m1 8h7m-18 4h7"/>
    <path stroke="#75f3e8" stroke-width="4" d="M8 36h30"/>
    <path fill="#fff" d="M19 6h2v7h-2Zm6-1h2v8h-2Z"/>`),
  scene:beat,
  pieces:[
    {name:'판정선',w:248,h:24,html:`<span class="uhd-strike">${repeat(4,()=>'<i></i>')}</span>`},
    {name:'점수',w:148,h:46,html:'<span class="uhd-score">082,460</span>'},
    {name:'콤보',w:98,h:54,html:'<span class="uhd-combo"><b>128</b><small>COMBO</small></span>'},
    {name:'배율',w:48,h:44,html:'<span class="uhd-multi">×4</span>'},
  ],
  start:[[72,307,90,4],[106,14,100,0],[133,177,100,2],[253,74,100,3]],
  example:[[56,380,100,3],[106,12,100,0],[101,66,100,5],[211,71,100,4]],
  rules:[
    ['판정선','판정선 양 끝을 양쪽 화살표 끝에서 16px 이내로 맞추세요.','화살표 사이에 판정선이 맞았어요.', ([line])=>Math.max(Math.abs(line.x-55),Math.abs(right(line)-305),Math.abs(cy(line)-392))<=16],
    ['노트','점수와 콤보, 배율은 노트가 지나가는 네 줄 밖에 놓으세요.','노트가 판정선까지 가려지지 않아요.', ([,...rest])=>rest.every(b=>!blocksTrack(b))],
    ['점수','점수를 화면 위쪽 ¼에 놓으세요.','연주 중에 점수를 올려다볼 수 있어요.', ([,score])=>bottom(score)<=118],
    ['콤보','콤보와 배율을 같은 줄에 24px 이내로 붙여 놓으세요.','콤보와 배율을 함께 읽을 수 있어요.', ([,,a,b])=>sameRow(a,b) && Math.max(a.x-right(b),b.x-right(a))<=24],
    gapRule,
  ],
};

// A mountain lake. Keep the jumping fish visible between two thumb controls.
function pines(x,y,h,color) {
  return `<g transform="translate(${x} ${y})" fill="${color}">${repeat(14,i=>`<path transform="translate(${i*11} 0) scale(${(h+(i*13)%33)/65})" d="M0-65l10 25-5-1 9 19-6-2 13 24h-42l13-24-6 2 9-19-5 1Z"/>`)}</g>`;
}
const lake = art(`
  <defs>
    <linearGradient id="uhd-morning" x2="0" y2="1">
      <stop stop-color="#7dbac2"/><stop offset="1" stop-color="#fff0b5"/>
    </linearGradient>
    <linearGradient id="uhd-lake" x2="0" y2="1">
      <stop stop-color="#7fdcd0"/><stop offset=".34" stop-color="#278e96"/><stop offset="1" stop-color="#104455"/>
    </linearGradient>
    <linearGradient id="uhd-silver" x2="0" y2="1">
      <stop stop-color="#246779"/><stop offset=".29" stop-color="#6bc9bc"/><stop offset=".57" stop-color="#f9c880"/><stop offset="1" stop-color="#fffacd"/>
    </linearGradient>
  </defs>
  <rect width="360" height="248" fill="url(#uhd-morning)"/>
  <circle cx="239" cy="102" r="55" fill="#fff2ae" opacity=".39"/>
  <circle cx="239" cy="102" r="39" fill="#fff8c6"/>
  <path fill="#fff9d9" d="M-4 68q5-19 32-15 7-18 30-9 23-35 52 6 14-2 23 11l36 7ZM146 93q21-7 42-6 7-15 34-4l43 10ZM264 73q16-13 34-10 13-19 31-12 14-21 40-11v33Z"/>
  <path fill="#7fb2ab" d="M0 99l20-11 25 12 37-21 64 61 16-10 36 25 36-25 19-3 41-34 28 11 38-36v170H0Z"/>
  <path fill="#deedcf" d="M48 100l34-21 34 32-25-10-4 8-14-15ZM264 119l30-26 18 7-12 4-5-3Z"/>
  <path fill="#478e8b" d="M0 110l51 9 48 30 54 18 21 17 84-33 39-24 32-1 31-22v139H0Z"/>
  <path fill="#317175" d="M0 132l93 47 100 22 167-61v84H0Z"/>
  ${pines(-17,205,35,'#296268')}${pines(245,190,27,'#276268')}
  <rect y="201" width="360" height="271" fill="url(#uhd-lake)"/>
  <path fill="#ffe8a2" opacity=".68" d="M148 201h159l-86 8 60 2-118 8 61-7-71-1 55-6ZM256 224h67l-106 8ZM217 243h135l-85 3Z"/>
  ${pines(-91,226,76,'#184856')}${pines(305,216,59,'#1c515a')}
  <path fill="#133e49" d="M0 216l98 14-98 6ZM360 206l-92 10 92 3Z"/>
  ${repeat(34,i=>`<path d="M${(i*53)%363} ${231+(i*83)%223}h${11+(i*17)%54}" stroke="#b7f5d8" opacity="${.16+(i%4)*.08}" stroke-width="${i%3+1}" stroke-linecap="round"/>`)}
  <ellipse cx="187" cy="281" rx="111" ry="17" fill="#1b6974" stroke="#cef3da" stroke-width="3"/>
  <ellipse cx="187" cy="281" rx="78" ry="9" fill="#124c5a" stroke="#7bdcc7" stroke-width="2"/>
  <path fill="#cdf5df" d="M101 280q-9-34-44-51 29 9 49 32l-4-21 23 26 31 11-13 5 67-9q44-21 35-54 21 14 8 35l28-9-24 21 49-4q-43 24-101 24Z"/>
  <path fill="#6acfc9" d="M106 270q35 17 104 3l40-14-24 15 42-6q-45 22-153 13Z"/>
  ${repeat(14,i=>`<circle cx="${i%2?60+(i*11)%68:226+(i*13)%74}" cy="${212+(i*23)%51}" r="${2+(i%4)}" fill="#dafff3"/>`)}
  <path d="M107 170Q65 116 7 23" stroke="#fffcec" fill="none" stroke-width="2"/>
  <g transform="translate(179 209) rotate(24)">
    <path fill="#ea804c" stroke="#3a6660" stroke-width="2" d="M-25-29q15-25 41-28l-3 32ZM-8 28q10 21 35 11L17 21ZM43 12l13 19 5-20Z"/>
    <path fill="#e99150" stroke="#365f65" stroke-width="2" d="M61-6Q87-24 104-20L91 2l11 19Q81 21 63 7Z"/>
    <path fill="url(#uhd-silver)" stroke="#244e57" stroke-width="2.5" d="M-89-8Q-69-33-31-37 5-45 42-18L71-7V8Q23 19 3 30-46 51-85 6L-63 1Z"/>
    <path fill="#f58f68" d="M-53-3Q-25-19 11-9L66 1Q18-1-2 5-26 12-53-3Z"/>
    <path fill="#276873" d="M-71-22Q-25-56 20-30L-27-28Z"/>
    ${repeat(14,i=>`<circle cx="${-40+i*6}" cy="${-24+(i*11)%17}" r="${1.2+(i%3)*.54}" fill="#24545c"/>`)}
    <path d="M-41-23Q-30 1-49 24" stroke="#447673" stroke-width="3" fill="none"/>
    <path fill="#ea8149" d="M-32 5Q-17 25 1 12L-26 4Z"/>
    <circle cx="-63" cy="-10" r="8" fill="#ffe488"/><circle cx="-63" cy="-10" r="5" fill="#173945"/><circle cx="-65" cy="-12" r="2" fill="#fff"/>
  </g>
  <path fill="#f46941" d="M85 136l10 6-3 12-11-5Z"/>
  <path stroke="#fffbec" stroke-width="4" d="M83 143l10 5"/>
  ${[-1,1].map(s=>`<g transform="translate(${s>0?0:360} 472) scale(${s} 1)">
    <path fill="#123844" d="M0-151l30 114 3-79L48-43q11-21 58-58L68-18l44-19-21 37H0Z"/>
    <path fill="#1c5f5a" d="M0-99l22 83L15-139l18 91 18-37-10 79 25-29-9 35H0Z"/>
  </g>`).join('')}`);
const reelButton = (label,dir) => `<span class="uhd-reel">
  <svg viewBox="0 0 36 30" aria-hidden="true"><g transform="translate(18 15) scale(${dir} 1)">
    <path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none" d="M11 5a12 12 0 1 1 1-9l3-7m-3 7-7-4"/>
    <circle r="5" fill="none" stroke="currentColor" stroke-width="3"/>
  </g></svg>${label}</span>`;

const fishing = {
  id:'fishing', name:'송어 낚시', skill:'두 손 조작', goal:'두 엄지',
  instruction:'송어가 잘 보이도록 두 엄지로 누를 버튼과 장력계를 배치해 보세요.',
  thumb:thumb('#175d6b',`
    <path d="M0 33l20-5 26 5v13H0Z" fill="#269d9b"/>
    <path fill="#ffb261" d="M29 20l13-9-3 11 3 9-13-6Z"/>
    <path fill="#97e8d5" d="M4 19q10-16 30 3Q13 38 4 24l7-1Z"/>
    <path fill="#fa9667" d="M13 20q6-4 20 2l-16 1Z"/>
    <circle cx="11" cy="17" r="2" fill="#113951"/>
    <path d="M6 36h17m3-2h13" stroke="#affdec" stroke-width="2"/>`),
  scene:lake,
  pieces:[
    {name:'감기',w:80,h:80,html:reelButton('감기',1)},
    {name:'풀기',w:80,h:80,html:reelButton('풀기',-1)},
    {name:'장력계',w:196,h:46,html:'<span class="uhd-tension"><span>장력<b>68%</b></span><i></i></span>'},
    {name:'어종',w:132,h:44,html:`<span class="uhd-fish">${icon('M2 12q6-10 15 0-9 10-15 0ZM17 12l5-4v8ZM7 11v1M11 7l2-3 2 5')}은빛 송어</span>`},
  ],
  start:[[274,365,85,3],[192,365,85,0],[88,174,95,4],[114,26,100,0]],
  example:[[264,376,100,4],[16,376,100,0],[82,309,100,3],[114,25,100,0]],
  rules:[
    ['송어','송어의 머리부터 꼬리까지 가리지 않게 비워 두세요.','송어가 뛰는 모습이 잘 보여요.', boxes=>boxes.every(b=>!overlaps(b,{x:92,y:147,w:191,h:121}))],
    ['양손','아래쪽 ⅓에서 풀기는 왼쪽 끝에, 감기는 오른쪽 끝에 놓으세요.','두 엄지로 줄을 감고 풀 수 있어요.', ([reel,release])=>Math.min(reel.y,release.y)>=315 && cx(reel)>=270 && cx(release)<=90],
    ['크기','감기와 풀기 버튼을 모두 100% 이상으로 키우세요.','두 버튼 모두 엄지로 누르기 넉넉해요.', ([reel,release])=>Math.min(reel.size,release.size)>=100],
    ['장력','장력계를 두 버튼보다 위에 놓고 화면 가운데로 맞추세요.','어느 손으로도 장력계를 가리지 않아요.', ([reel,release,tension])=>bottom(tension)<=Math.min(reel.y,release.y) && Math.abs(cx(tension)-180)<=30],
    gapRule,
  ],
};

export const huds = [racer,rhythm,fishing];
