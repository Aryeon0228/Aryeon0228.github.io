// Each drawing is local to the quiz. Both sides use exactly the same art.
const svg = (box, body) => `<svg aria-hidden="true" focusable="false" viewBox="${box}">${body}</svg>`;
const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
const mirror = art => `<g>${art}</g><g transform="scale(-1 1)">${art}</g>`;
const star = (x,y,r=1) => `<path d="M0-6Q1 0 5 0Q0 1 0 6Q-1 0-5 0Q0-1 0-6" transform="translate(${x} ${y}) scale(${r})" fill="#fff7ce"/>`;
const coin = svg('0 0 22 22',`<circle cx="11" cy="11" r="10" fill="#ffba37" stroke="#bc6b22" stroke-width="1.5"/>
  <circle cx="11" cy="11" r="7" fill="#e19220" stroke="#ffe18a"/><path d="M11 5l4 6-4 6-4-6Z" fill="#ffe67c"/>`);
const produce = [
  ['딸기','280',`<path d="M13 35Q13 16 36 24Q59 15 62 34Q59 53 38 62Q20 59 13 35" fill="#d84d5a"/>
    <path d="M15 34Q19 20 35 25Q59 18 59 32Q52 54 34 58Q15 53 15 34" fill="#ff7473"/>
    <path d="M36 27Q39 12 46 8" fill="none" stroke="#2b8057" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 22Q25 13 17 19L28 25L20 31L33 29L39 37L43 28L55 31L48 22L56 17L42 18Z" fill="#409b63"/>
    <g fill="#ffe89d">${[[23,36],[33,41],[47,36],[39,50],[27,48],[51,43]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.5"/>`).join('')}</g>`],
  ['당근','160',`<path d="M43 27Q43 8 51 6Q57 7 52 21Q68 8 67 17Q66 23 55 27Q73 25 65 34L49 34Z" fill="#429856"/>
    <path d="M10 64Q32 9 48 24Q70 45 14 66Z" fill="#f38b33"/>
    <path d="M13 62Q32 16 46 25Q54 34 13 62" fill="#ffb453"/>
    <path d="M30 34l8 6m-17 7 6 4m18-4 5 3" stroke="#da6224" fill="none" stroke-width="3" stroke-linecap="round"/>`],
  ['포도','320',`<path d="M40 23Q39 15 50 9" stroke="#699052" stroke-width="4" fill="none"/>
    <path d="M41 22Q48 11 66 19L62 24L67 30Q47 35 41 22M36 24Q35 7 15 12Q14 22 36 24" fill="#49a76d"/>
    ${[[39,54],[29,43],[48,42],[21,30],[55,30],[38,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="#7051a1"/><circle cx="${x-1}" cy="${y-2}" r="9" fill="#956fc8"/><circle cx="${x-4}" cy="${y-5}" r="3" fill="#ccb2f5"/>`).join('')}`],
];
function orchard(good) {
  return `<span class="uf-farm">
    <span class="uf-awning"></span>
    <span class="uf-shop-title">아침 장터<span>${coin} 1,280</span></span>
    <span class="uf-stalls">${produce.map(([name,amount,art],i)=>`
      <span class="uf-stall">
        ${svg('0 0 76 76',`<ellipse cx="38" cy="62" rx="26" ry="6" fill="#efdfbc"/>${art}`)}
        <b>${name}</b>
        <span class="uf-cost"><span${i===1?' data-diff':''} style="top:${i===1&&!good?7:0}px">${coin}${amount}</span></span>
      </span>`).join('')}</span>
    </span>`;
}

const river = svg('0 0 420 272',`
  <path d="M0 80L60 27L120 94L198 17L282 78L346 18L420 80V149H0" fill="#73aea5"/>
  <path d="M142 73L198 17L236 51L208 42L196 52L185 42Z" fill="#e4f5e9"/>
  <path d="M0 55Q114 123 238 94T420 46V170H0" fill="#367c77"/>
  <path fill="#1a5258" d="M0 69L14 47L30 81L43 64L60 93L70 78L94 118L105 98L122 131H298L329 87L338 99L361 61L371 76L395 34L420 90V190H0Z"/>
  <path fill="#368d98" d="M0 131H420V272H0Z"/>
  <path fill="#267081" d="M0 160Q117 196 203 171T420 167V272H0Z"/>
  <path stroke="#8bdfce" stroke-width="2" fill="none" d="M8 147h91m-54 9h80m169-7h74m-54 9h106M45 180h39m239-6h60"/>
  <ellipse cx="205" cy="165" rx="86" ry="9" fill="none" stroke="#93e2df" stroke-width="3"/>
  <path d="M277 149q21-43 51-47l-20 18 30-7q-25 24-61 36M130 148q-38-34-36-52l21 23-3-16 30 34Z" fill="#cbfff3"/>
  <g transform="translate(207 103) rotate(-14)">
    <path d="M-27 0Q-22-39 18-42L38-24L81-16L105-32L97-4L107 22L76 8L14 28Q-20 47-22 18Z" fill="#ea7347"/>
    <path d="M-80 0Q-52-58 36-26L84-7L86 5Q1 52-70 17Z" fill="#ffd27b"/>
    <path d="M-80 0Q-52-58 36-26L84-7L43 2Q-1-23-80 0Z" fill="#fa9452"/>
    <path d="M-58 13Q-16 18 16 8L55 11Q-6 40-58 13" fill="#fff6c4"/>
    <path d="M-18 0L14 0Q20 19-18 0" fill="#d45b39"/>
    <circle cx="-56" cy="-9" r="7" fill="#fff5c2"/><circle cx="-56" cy="-9" r="4" fill="#263d49"/>
    <path d="M-77 5l14-1M-41-18q12 13 3 25" fill="none" stroke="#ad482d" stroke-width="2.4"/>
    ${repeat(7,i=>`<circle cx="${i*11-21}" cy="${-18+(i%2)*6+i}" r="2" fill="#be5238"/>`)}
  </g>
  ${star(313,62,1.1)}${star(129,87,1.5)}${star(101,116,.8)}
`);
function tide(good) {
  return `<span class="uf-river">${river}
    <span class="uf-catch">황금 잉어</span>
    <span class="uf-cast">찌 맞추기<span class="uf-gauge">
      <span class="uf-zone" data-diff><span style="left:${good?50:56}%"></span></span>
    </span></span></span>`;
}

const eclipse = svg('0 0 420 272',`
  <circle cx="210" cy="126" r="90" fill="#8654a1" opacity=".55"/>
  <circle cx="210" cy="126" r="69" fill="#fff1b0" opacity=".6"/>
  <circle cx="210" cy="126" r="60" fill="#ffe8a5"/>
  <circle cx="210" cy="118" r="57" fill="#47336f"/>
  ${repeat(39,i=>star(i*137%420,64+i*i*31%150,(i%4+1)*.17))}
  <path d="M0 205L74 143L152 194L224 167L245 195L352 138L420 180V272H0" fill="#452966"/>
  <g transform="translate(210 134)">
    ${mirror(`
      <path d="M199-22L158-42L164 8L145 5L152 63H122V28L114 17L106 28V66H72L20 115L83 138H210V-39Z" fill="#241f47"/>
      <path d="M154-44L185-47L180-36L153-35ZM159-20H181V-15H159ZM110 35L115 31V42H110Z" fill="#a76089"/>
      <path fill="#f69d6c" stroke="#ffcf77" stroke-width="2" d="M0-3L31-23L55-13L86-49L153-66L119-37L162-46L114-14L141-16L89 15L113 13L63 31L70 39L17 24L0 51Z"/>
      <path fill="#a33d66" d="M0 11L32-17L58-6L89-39L133-56L90-25L100-24L151-43L105-12L78-4L119-10L80 11L83 17L49 17L24 22L0 58Z"/>
      <path fill="#56255a" d="M0 10L35-7L56 4L74-7L108-36L78 1L51 11L66 19L39 18L25 27L16 53L9 35L0 68Z"/>
      <path fill="#ffdc76" d="M29 0L52 8L40 11ZM76-8L82-18L88-16L81-9ZM15 17L22 18L9 31Z"/>
      <path fill="#261637" d="M0-23L26-49L16-15L31-22L19 2L0 22Z"/>
      <path fill="#ffda8a" d="M1-13L23-36L12-10L23-12L12 2L0 8Z"/>
      <path d="M3-5L14-9L8-3Z" fill="#b4194d"/>
      <path d="M196 86L108 71L73 90L12 88L0 113V138H210Z" fill="#17162d"/>
      <path d="M188 87L110 72L83 87L152 78Z" fill="#9c5a84"/>
    `)}
    <path d="M0-30L6-12L0 0L-6-12Z" fill="#f65a61"/>
    <path d="M0 3L7 8L0 20L-7 8Z" fill="#ffc256"/>
    <ellipse cy="111" rx="100" ry="16" fill="#673b62" stroke="#f6a06e" stroke-width="2"/>
    <ellipse cy="110" rx="64" ry="10" fill="#302348" stroke="#ffa077" stroke-width="2"/>
    <path d="M-10 107L-5 95L0 91L5 95L9 107L15 112L-13 112Z" fill="#10162e" stroke="#ffcf91" stroke-width="1.5"/>
    <path d="M-1 93L-7 81L0 79L6 82L4 92Z" fill="#ffcd81"/>
    <path d="M2 95L21 83L35 86L21 91L8 103Z" fill="#f27558"/>
  </g>
`);
function lastBoss(good) {
  return `<span class="uf-eclipse">${eclipse}
    <span class="uf-boss-title">황혼의 불사조</span>
    <span class="uf-boss-meter">${repeat(4,i=>
      `<span ${i===2?'data-diff':''} style="left:${(i+1)*72-2+(i===2&&!good?4:0)}px"></span>`)}</span>
    <span class="uf-hp">5,000 / 5,000</span>
  </span>`;
}

export const finale = [
  {id:'orchard',topic:'가격표 정렬',lab:'layout/blades',
    question:'세 상품의 가격 표시가 같은 높이에 놓인 쪽은?',
    explanation:'당근 가격이 7px 아래로 내려가면 다른 가격과 한 줄에 놓이지 않아요. 숫자와 동전을 한 묶음으로 맞추면 가격을 훑기 편해요.',render:orchard},
  {id:'tide',topic:'게이지 중심',lab:'layout/fishing',
    question:'찌의 흰 표시가 민트색 성공 구간의 정중앙에 있는 쪽은?',
    explanation:'흰 선 양옆에 남은 민트색 폭을 비교해 보세요. 오른쪽으로 약 5px 치우치면 실제 판정의 중심을 잘못 짚을 수 있어요.',render:tide},
  {id:'eclipse',topic:'보스 체력 눈금',lab:'layout/boss',
    question:'불사조의 체력 막대가 다섯 등분으로 정확히 나뉜 쪽은?',
    explanation:'왼쪽에서 세 번째 눈금이 4px 밀리면 한 칸은 길고 옆 칸은 짧아져요. 같은 체력을 나타내는 구간은 폭도 같아야 해요.',render:lastBoss},
];
