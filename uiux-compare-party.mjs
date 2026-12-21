const art = (view, paths) => `<svg aria-hidden="true" viewBox="0 0 ${view}">${paths}</svg>`;
const star = art('24 24','<path fill="#ffca49" d="m12 1 3.5 7 7.5 1-5.5 5.5L19 22l-7-3.5L5 22l1.5-7.5L1 9l7.5-1z"/><path fill="#fff4ae" d="m12 1 3.5 7-3.5 4-3.5-4z"/>');
const lock = art('28 32','<path d="M6 15V10a8 8 0 0 1 16 0v5" stroke="#f9e6be" stroke-width="4" fill="none"/><rect x="1" y="12" width="26" height="19" rx="5" fill="#ffd16a"/><path fill="#553358" d="M12 22a3 3 0 1 1 4 0v5h-4z"/>');
const check = art('20 20','<path stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" d="m3 10 5 5 9-10"/>');
const wait = art('20 20','<path d="M3 10h.1M10 10h.1M17 10h.1" stroke="currentColor" stroke-linecap="round" stroke-width="4.5"/>');

function island(x,y,s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-48 1-37 25-25 27-13 42 0 35 12 45 28 22 39 19 48 0Z" fill="#805478"/>
    <path d="M-48 1-37 25-25 27-19 14-13 42-2 33 1 12 12 45 28 22 27 6Z" fill="#ae7080"/>
    <ellipse rx="49" ry="17" fill="#408d83"/><ellipse cy="-5" rx="49" ry="16" fill="#b1e082"/>
    <path d="M-45 0q17 9 31-2Q8-14 41-8Q15-6 2 1Q-10 15-45 0Z" fill="#ffe29d"/>
    <path d="M-42-5l9-25 9 25zm14-6 9-32 9 32z" fill="#257977"/>
    <path d="M-42-5l9-25v25zm14-6 9-32v32z" fill="#55b782"/>
    <ellipse cx="31" cy="2" rx="8" ry="3" fill="#88bd61"/>
  </g>`;
}
const islands = art('420 272',`
  <path fill="#fff9e7" opacity=".85" d="M0 58q8-15 26-11t24 19q22-4 29 9H0Zm159 56q19-15 40-7 17-24 39-7 12-8 34 14Zm149 53q6-18 30-14 18-34 48-13 21-21 34-4v42H307Z"/>
  <path fill="#8aa8cb" opacity=".4" d="M0 183 42 144 61 152 127 112 180 155 220 138 274 165 335 94 420 184V272H0Z"/>
  <path d="M68 153Q137 142 169 93T323 122" fill="none" stroke="#fff9bc" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 11"/>
  ${island(62,146,.89)}${island(173,86,.85)}${island(325,126,1.27)}
  <g fill="#254c75" stroke="#fff6cc" stroke-width="3"><circle cx="62" cy="128" r="15"/><circle cx="173" cy="68" r="15"/></g>
  <path stroke="#8affc5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m55 128 5 5 9-11m97-54 5 5 9-11"/>
  <path d="M305 121V69h12V47h20v22h12v52Z" fill="#3f437d"/>
  <path d="M305 121V69h7v52Zm12-52V47h9v22Zm20 52V69h5v52Z" fill="#6962a1"/>
  <path d="m297 70 14-21 13 21zm13-21 17-28 17 28zm22 21 12-22 13 22z" fill="#50396d"/>
  <path d="M327 22V9l23 6Z" fill="#f3807c"/><circle cx="326" cy="96" r="24" fill="#302349" stroke="#ffe39d" stroke-width="3"/>
  <path d="m116 115 3 7 7 3-7 3-3 7-3-7-7-3 7-3zm122-85 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm140 55 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fff7bf"/>
`);
function locked(good) {
  return `<span class="uxp-art uxp-map">${islands}
    <span class="uxp-zone">구름 군도</span><span class="uxp-stars">${star}8</span>
    <span class="uxp-padlock">${lock}</span>
    <span class="uxp-gate"><span>바람의 탑</span>
      <span data-diff>${good ? '별 1개를 더 모으면 열려요.' : '아직 이곳에 갈 수 없어요.'}</span>
    </span>
  </span>`;
}

// Round, hand-drawn animal explorers, each with a different silhouette.
const animals = [
  ['해솔','#ffad57','#ffdc97','<path d="M14 44Q-2 0 37 24M46 24Q86 0 70 45Z" fill="#bf6538"/><circle cx="42" cy="18" r="9" fill="#80bc59"/>'],
  ['여울','#86baf8','#d5f0ff','<path d="m11 45 1-35 24 15m14 0 25-15-2 35" fill="#5790df"/><path fill="#bce0ff" d="m17 30 0-10 10 5m30 0 11-5v10"/>'],
  ['달비','#ef9cb7','#ffe1e0','<path d="M19 35Q10 1 22 1T40 31M43 31Q54 1 65 1T67 35" fill="#d66b98"/><path d="M26 25 22 10M58 25 64 10" stroke="#ffc6d2" stroke-width="5" stroke-linecap="round"/>'],
  ['나루','#7cd4bd','#dbfcbe','<circle cx="23" cy="25" r="14" fill="#48aa9c"/><circle cx="61" cy="25" r="14" fill="#48aa9c"/><path d="M25 18 16 6l18 5 9-10 6 11 16-7-6 13Z" fill="#ffcf5b"/>'],
];
function animal([,fur,cream,ears]) {
  return art('84 90',`<ellipse cx="42" cy="81" rx="32" ry="6" fill="#1c2541" opacity=".25"/>
    <path d="M15 81q0-39 27-39T69 81Z" fill="${fur}"/>
    <path d="M24 81Q42 41 61 81" fill="${cream}"/>${ears}
    <rect x="9" y="19" width="66" height="50" rx="25" fill="${fur}"/>
    <path d="M17 54Q18 40 30 43Q42 50 54 43Q66 40 67 54Q66 66 42 67T17 54Z" fill="${cream}"/>
    <path d="M28 41v5m28-5v5" stroke="#2d243e" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M38 49h8l-4 4Z" fill="#583147"/><path d="M35 55q4 3 7-2 3 5 7 2" fill="none" stroke="#583147" stroke-width="1.7"/>
    <path d="M19 52h5m35 0h5" stroke="#f17785" stroke-width="3" stroke-linecap="round"/>
    <path d="M18 65Q41 73 66 65L61 73Q42 77 22 73Z" fill="#4d4598"/><path d="m42 68 6 5-6 6-6-6Z" fill="#ffca5a"/>`);
}
function team(good) {
  return `<span class="uxp-art uxp-team">
    <span class="uxp-team-head">숲길 탐험대<span>준비 3 / 4</span></span>
    <span class="uxp-members">${animals.map((a,i) => `
      <span class="uxp-member"><span class="uxp-pet">${animal(a)}</span>${a[0]}
      <span class="uxp-ready${i===1?' uxp-wait':''}">
        <span ${i===1?'data-diff':''}>${i===1 && good ? wait : check}</span>${i===1?'대기':'준비'}
      </span></span>`).join('')}
    </span>
  </span>`;
}

const trophy = art('48 48',`<path d="M10 11H4Q4 27 19 27M38 11H44Q44 27 29 27" stroke="#ed9126" stroke-width="4" fill="none"/>
  <path d="M10 5H38Q38 28 27 30V37H34V42H14V37H21V30Q10 28 10 5Z" fill="#ffd25c"/>
  <path d="M24 5H38Q38 28 27 30V37H34V42H24Z" fill="#f7a52a"/>
  <path d="m24 10 2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1Z" fill="#fff8cb"/>`);
const runners = [
  ['오로라','01:08.12','#fe7945'],['은빛바퀴','01:08.36','#2abda7'],
  ['파도타기','01:09.45','#798eff'],['라일락','01:10.04','#ab65ce']
];
function helmet(color) {
  return art('48 44',`<path d="M8 37Q1 30 5 17A19 19 0 0 1 42 18L43 37Z" fill="${color}"/>
    <path d="M11 36Q3 16 20 4Q12 21 21 36Z" fill="#fff" opacity=".65"/>
    <path d="M20 15H44V27L25 26Q17 22 20 15Z" fill="#1b2244"/>
    <path d="M26 18H35L30 23H24Z" fill="#80ddff"/><path d="M6 37H43" stroke="#2e2944" stroke-width="4"/>
    <circle cx="16" cy="22" r="4" stroke="#373054" stroke-width="2" fill="#fffbf1"/>`);
}
function rank(good) {
  return `<span class="uxp-art uxp-rank">
    <span class="uxp-rank-head">${trophy}해안 질주<span>최고 기록</span></span>
    ${runners.map(([name,time,color],i)=>`<span class="uxp-lap">
      <span class="uxp-place">${i+1}</span>${helmet(color)}${name}
      <span class="uxp-clock" ${i===2?'data-diff':''} style="right:${!good && i===2?7:0}px">${time}</span>
    </span>`).join('')}
  </span>`;
}

const guildmates = [
  ['무명별','기사','#c96d9f','M24 7 39 15 36 28 24 40 12 28 9 15 24 7ZM24 12V35L32 26 34 17Z'],
  ['온새미','마도사','#697bdd','M24 4 29 19 42 24 29 29 24 44 19 29 6 24 19 19Z'],
  ['소금비','사제','#339b95','M18 7H30V18H41V30H30V41H18V30H7V18H18Z'],
  ['오월','검사','#aa657b','M9 8 17 9 38 33 33 38 9 17ZM39 8 39 17 15 38 10 33 31 9Z'],
  ['연못','궁수','#8973cc','M8 8H40V14L24 40 8 14ZM17 14 24 27 31 14Z'],
  ['레몬빛','정령사','#ad7940','M7 27Q7 13 41 7Q41 41 24 41L18 38 34 16 12 34Z'],
];
function badge(color,path) {
  return art('48 48',`<path d="m24 1 21 12v22L24 47 3 35V13Z" fill="${color}"/>
    <path d="M3 13 24 1v46L3 35Z" fill="#fff" opacity=".16"/><path d="${path}" transform="translate(5 5) scale(.79)" fill="#fff4d5" fill-rule="evenodd"/>`);
}
function guild(good) {
  return `<span class="uxp-art uxp-guild">
    <span class="uxp-guild-head">${badge('#8566bc','M7 16L18 20 24 8 30 20 41 16 36 37H12Z')}별무리 길드<span>6명 접속 중</span></span>
    <span class="uxp-roll">${guildmates.map(([name,job,color,path],i) => `
      <span class="uxp-ally"><span class="uxp-shield">${badge(color,path)}
        <span class="uxp-online" ${i===3?'data-diff':''} style="bottom:${!good && i===3?4:-1}px"></span></span>
        <span>${name}<span class="uxp-job">${job}</span></span>
      </span>`).join('')}</span>
  </span>`;
}

const craft = [
  ['혜성','Q','#ffac68','#e95040','M9 80 20 51 22 16 28 9 32 42 51 54 68 42 72 9 78 16 80 51 91 80 65 72 50 86 35 72Z'],
  ['솔개','W','#72e7d6','#21a8b7','M4 66 25 24 40 16 50 31 60 16 75 24 96 66 78 60 80 88 50 70 20 88 22 60Z'],
  ['유성','E','#cab2ff','#8653d6','M1 40 16 16 24 48 38 24 62 24 76 48 84 16 99 40 90 81 69 70 50 82 31 70 10 81Z'],
];
function jet([,,light,dark,wings]) {
  return art('100 108',`
    <path d="M31 72 40 105 48 72 52 72 60 105 69 72Z" fill="#66b8ff"/>
    <path d="M34 72 40 95 45 72 55 72 60 95 66 72Z" fill="#b6faff"/>
    <path d="${wings}" fill="${dark}"/>
    <path d="M14 64 37 44 48 62 28 58 12 75ZM86 64 63 44 52 62 72 58 88 75Z" fill="${light}"/>
    <path d="M30 78V49L39 32 50 22 61 32 70 49V78H57L50 65 43 78Z" fill="#29365d"/>
    <path d="M34 70 38 33 50 4 62 33 66 70 50 62Z" fill="#f4f6ff"/>
    <path d="M50 4 62 33 66 70 50 62Z" fill="#9ba6ca"/>
    <path d="M40 54 43 30 50 16 57 30 60 54 50 48Z" fill="${light}"/>
    <path d="M43 48 45 33 50 24 55 33 57 48 50 44Z" fill="#18234b"/>
    <path d="M45 40 47 32 50 27 53 32Z" fill="#a3edff"/>
    <path d="M33 72h10m14 0h10" stroke="${light}" stroke-width="3"/>
    <path d="M46 56 50 52 54 56 50 60Z" fill="${dark}"/>`);
}
function loadout(good) {
  return `<span class="uxp-art uxp-hangar">
    <span class="uxp-hangar-head">출격 기체<span>편대 01</span></span>
    <span class="uxp-squad">${craft.map((item,i) => `<span class="uxp-jet" style="--uxp-glow:${item[2]}">
      ${jet(item)}${item[0]}
      <span class="uxp-key" ${i===0?'data-diff':''} style="--uxp-depth:${i===0 && !good?1:5}px">${item[1]}</span>
    </span>`).join('')}</span>
  </span>`;
}

export const party = [
  {id:'locked', topic:'잠금 조건', lab:'heuristics', render:locked,
    question:'바람의 탑을 열려면 무엇을 해야 하는지 알려 주는 쪽은 어디인가요?',
    explanation:'별이 한 개 더 필요하다고 알려 주면 잠긴 이유와 다음 목표를 함께 알 수 있어요.'},
  {id:'team', topic:'준비 상태', lab:'similarity', render:team,
    question:'모든 파티원의 준비 상태와 아이콘이 일치하는 쪽은 어디인가요?',
    explanation:'준비를 마친 세 명에게만 체크 표시를 쓰면 대기 중인 여울을 바로 구분할 수 있어요.'},
  {id:'rank', topic:'기록 비교', lab:'continuity', render:rank,
    question:'완주 기록의 소수점이 세로로 나란히 맞는 쪽은 어디인가요?',
    explanation:'3위 기록도 같은 열에 맞추면 초와 소수점 아래 자릿수를 위아래로 비교하기 쉬워요.'},
  {id:'guild', topic:'접속 표시', lab:'similarity', render:guild,
    question:'길드원마다 접속 표시가 아이콘의 같은 위치에 붙은 쪽은 어디인가요?',
    explanation:'오월의 초록 점도 다른 길드원처럼 아이콘 오른쪽 아래에 두면 같은 자리에서 접속 상태를 확인할 수 있어요.'},
  {id:'loadout', topic:'단축키 모양', lab:'similarity', render:loadout,
    question:'세 단축키의 아래쪽 테두리 두께가 일정한 쪽은 어디인가요?',
    explanation:'Q 키의 아래쪽 테두리만 얇으면 혼자 눌린 것처럼 보여요. 같은 상태의 키는 두께도 맞춰 주세요.'},
];
