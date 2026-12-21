// Illustrated specimens for the RPG comparison round.
const svg = (art, frame = '64 64') => `<svg aria-hidden="true" viewBox="0 0 ${frame}">${art}</svg>`;
const glint = (x, y, scale = 1) => `<path fill="#fffbcf" transform="translate(${x} ${y}) scale(${scale})" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z"/>`;
const mirrored = paths => `${paths}<g transform="translate(420 0) scale(-1 1)">${paths}</g>`;

// The two actions keep their labels and positions. Only the primary treatment switches.
const summit = svg(`
  <circle cx="210" cy="62" r="127" fill="#ffe9bd" opacity=".11"/>
  <circle cx="210" cy="62" r="88" fill="#ffe9bd" opacity=".2"/>
  <circle cx="210" cy="62" r="64" fill="#fff1b6" opacity=".56"/>
  <path fill="#ef957b" d="M0 88 38 66 67 91 102 69 142 93 199 79 253 100 286 82 300 84 347 52 395 96 420 88V166H0Z"/>
  <path fill="#a7618b" d="M0 75 42 95 68 86 109 108 202 91 240 93 300 104 358 77 392 83 420 60V176H0Z"/>
  ${mirrored(`
    <path fill="#4e3667" d="M0 81 36 92 102 120 161 110 212 108V179H0Z"/>
    <path fill="#493263" d="M32 96V61H28L41 32 54 61H50V100ZM73 122V86H69L80 65 91 86H87V125Z"/>
    <path d="M41 34V20l18 5-18 4" fill="#9c3550" stroke="#73364c"/>
    <path d="M40 66v11m40 13v8" stroke="#ffe69b" stroke-width="4"/>
    <path d="M0 118Q39 103 83 135L109 125 184 110H212V273H0Z" fill="#241c41"/>
    <path d="M182 52Q139 52 106 27 115 59 139 60L127 61Q142 83 175 76L157 84Q174 94 192 84Z" fill="#c07b38" stroke="#fff3b7" stroke-width="2"/>
    <path d="M187 51Q139 46 106 27 132 60 180 61ZM181 63 127 61Q147 72 183 70ZM183 74 157 84 187 78Z" fill="#fff5c9"/>
  `)}
  <path fill="#9e4e35" stroke="#ffd675" stroke-width="3" d="M210 8 230 39 258 55 229 78 210 104 188 78 162 55 190 38Z"/>
  <circle cx="210" cy="56" r="33" fill="#643559" stroke="#fff2ae" stroke-width="4"/>
  <path d="M210 23 219 47 237 56 219 65 210 90 201 65 183 56 201 47Z" fill="#ffe37c"/>
  <path fill="#f5a037" d="M210 56V23L219 47ZM237 56H210L219 65ZM210 56V90L201 65ZM183 56H210L201 47Z"/>
  ${glint(210,56,1.4)}${glint(114,78)}${glint(154,27,.7)}${glint(311,83,1.2)}${glint(248,23,.75)}
`, '420 272');
const victory = good => `<span class="uxlt-scene uxlt-summit">
  ${summit}<span class="uxlt-triumph">별탑 12층 돌파</span>
  <span class="uxlt-wins">경험치 <span>+1,080</span>금화 <span>+240</span></span>
  <span class="uxlt-pair">
    <span data-diff class="uxlt-action${good ? '' : ' uxlt-filled'}">마을로</span>
    <span data-diff class="uxlt-action${good ? ' uxlt-filled' : ''}">다음 층으로</span>
  </span>
</span>`;

// Recipe and bag share a set of illustrated ingredients.
const elixir = svg(`
  <ellipse cx="32" cy="59" rx="19" ry="3" fill="#442a54" opacity=".2"/>
  <path d="M24 4H40L38 15H26Z" fill="#ab6234" stroke="#754734" stroke-width="1.5"/>
  <path d="M25 5H39L38 8H26Z" fill="#f0bd73"/>
  <path d="M23 12H41V17H38V22C60 29 57 58 32 58S4 29 26 22V17H23Z" fill="#cbe5ed" stroke="#537198" stroke-width="2"/>
  <path fill="#eb416d" d="M16 36Q22 31 33 36T49 34C53 48 42 55 32 55S12 48 16 36Z"/>
  <path fill="#982a68" d="M17 44Q33 51 49 40 47 54 32 55 20 54 17 44Z"/>
  <path stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" d="M19 34Q20 30 26 28M43 45l2-3"/>
  <path fill="#ca7e25" stroke="#955139" d="M23 16H41V21L32 24 23 21Z"/>
  <path fill="#fff39e" d="M23 17H41V19H23ZM32 18 37 24 32 30 27 24Z"/>
  <circle cx="32" cy="24" r="2.4" fill="#199585"/>
  <circle cx="28" cy="40" r="2.6" fill="#ffab98"/><circle cx="34" cy="44" r="1.4" fill="#ffd2b0"/>
  ${glint(46,30,.7)}${glint(21,43,.4)}`);
const sprig = svg(`
  <path fill="#196446" d="M21 44Q3 25 23 8 35 24 26 42 33 22 57 22 54 47 23 48Z"/>
  <path d="M22 42Q9 28 23 8L26 34Q37 25 57 22L28 43Z" fill="#6dc987"/>
  <path d="M34 28Q28 13 50 5 52 24 34 28Z" fill="#9cdc55"/>
  <path d="M11 57Q30 39 46 12M23 44 21 23M23 44 47 30" stroke="#d2ec75" stroke-linecap="round" stroke-width="3" fill="none"/>
  <path fill="#fbebb9" d="M31 44Q34 36 37 44T31 44ZM13 36Q17 27 20 36T13 36Z"/>`);
const blossom = svg(`
  ${Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60} 32 32)">
    <path d="M32 33Q14 18 32 3 50 18 32 33Z" fill="#6441a4" stroke="#4a3288"/>
    <path d="M32 30Q19 18 32 3 45 18 32 30Z" fill="#aa86ef"/>
    <path d="M32 30 29 16 32 11 35 16Z" fill="#efd2fc"/>
  </g>`).join('')}
  <circle cx="32" cy="32" r="10" fill="#e78434"/><circle cx="32" cy="31" r="7" fill="#ffd268"/>
  ${glint(31,30,.8)}`);
const ingredient = (art, label, enough) => `<span class="uxlt-ingredient">
  ${art}${label}<span data-diff class="uxlt-check ${enough ? 'uxlt-enough' : 'uxlt-short'}">
    ${svg(enough ? '<path d="M5 12 10 17 19 7" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' :
      '<path d="M12 5V13M12 18v.2" stroke="white" stroke-width="3.5" stroke-linecap="round"/>','24 24')}
  </span>
</span>`;
const recipe = good => `<span class="uxlt-scene uxlt-craft${good ? '' : ' uxlt-dots'}">
  <span class="uxlt-brew">${elixir}<span>이슬 영약</span>체력 +240</span>
  <span class="uxlt-needs">필요한 재료
    ${ingredient(sprig,'새잎 3개',true)}
    ${ingredient(blossom,'밤꽃 1개',false)}
    <span class="uxlt-wait">재료 부족</span>
  </span>
</span>`;

// Both daggers use the same three stat rows.
const coral = svg(`
  <path fill="#fd9474" stroke="#753b4c" stroke-width="2" d="M29 71Q46 23 85 8 74 30 72 39L81 32Q75 66 29 71Z"/>
  <path fill="#bf3964" d="M29 71 85 8 60 49 74 43Q58 65 29 71Z"/>
  <path fill="#ffe4a5" d="M29 71Q39 30 85 8 49 36 29 71Z"/>
  <path d="M38 55 62 28M18 82 38 62" stroke="#fff7e1" stroke-width="5"/>
  <path d="M24 88 11 75 30 55 44 69Z" fill="#9b3355" stroke="#efa65d" stroke-width="3"/>
  <path stroke="#ffb769" stroke-width="3" d="m17 73 11 11m-6-17 11 11"/>
  <path fill="#ffe598" d="M39 58 12 46 22 65 35 67 42 82 59 89 50 66Z"/>
  <path d="M22 35V54L39 66 50 77H68M12 55H20M47 70 61 68" fill="none" stroke="#ffa878" stroke-width="5" stroke-linecap="round"/>
  <path fill="#ef3761" stroke="#fff0a4" stroke-width="3" d="M22 58 36 52 46 65 32 75Z"/>
  ${glint(32,61,.6)}${glint(71,18)}`,'100 100');
const shell = svg(`
  <path d="M30 69Q19 28 83 7 64 18 68 39T30 69Z" fill="#e0fbff"/>
  <path d="M30 69Q35 33 83 7 62 25 60 44L68 39Q58 63 30 69Z" fill="#44d5dd"/>
  <path d="M30 69Q43 63 55 37L68 39Q61 63 30 69Z" fill="#2d76b5"/>
  <path d="M36 50Q40 36 56 25" stroke="#bffff3" stroke-width="3" fill="none"/>
  <path d="M18 83 39 61" stroke="#ffdfa1" stroke-width="14"/>
  <path d="M18 83 39 61" stroke="#4b589b" stroke-width="9"/>
  <path d="M16 79 23 86M21 73 28 80M26 68 33 75" stroke="#ffe6a0" stroke-width="3"/>
  <path d="M35 66 12 55Q8 48 20 48 19 39 29 42 32 33 43 41 50 39 53 48 63 49 61 56 75 66 59 70 60 82 47 80L35 66Z" fill="#bfeffc" stroke="#fbcd78" stroke-width="3"/>
  <path d="M17 52 36 65 28 42 42 60 42 41 47 63 60 56 46 68 59 70 42 72Z" fill="#7691d1"/>
  <circle cx="38" cy="62" r="10" fill="#609ad5" stroke="#ffe9ac" stroke-width="3"/>
  <circle cx="36" cy="60" r="7" fill="#e5fcff"/>${glint(34,57,.6)}${glint(57,22)}`,'100 100');
const daggers = good => `<span class="uxlt-scene uxlt-blades">
  <span class="uxlt-knives">
    <span>${coral}산호 단검</span>
    <span>${shell}진주 단검</span>
  </span>
  <span class="uxlt-stat">286<span>공격력</span>250</span>
  <span class="uxlt-stat">12%<span>치명타 확률</span><span data-diff class="uxlt-rate${good ? '' : ' uxlt-lower'}">18%</span></span>
  <span class="uxlt-stat">46<span>내구도</span>50</span>
</span>`;

// The highlighted bridge belongs to the upper branch of the lunar talent tree.
const constellations = good => svg(`
  ${Array.from({length:48},(_,i)=>`<circle cx="${i*71%410+2}" cy="${i*i*23%264+4}" r="${.6+i%4*.3}" fill="#dec9ff" opacity=".48"/>`).join('')}
  <path d="M0 108 45 65 115 70 170 34 225 44M279 227 333 263 387 235 420 250" stroke="#544980" fill="none"/>
  ${glint(45,65,.65)}${glint(115,70,.5)}${glint(387,235,.5)}${glint(279,227,.6)}${glint(256,153,.6)}
  <g stroke="#f0cf91" fill="none" stroke-width="3">
    <path d="M62 148H132V96H208M132 148V198H208M208 96${good ? "" : "H266M273 96"}H352M208 198H352"/>
  </g>
  <path d="m132 140 8 8-8 8-8-8Z" fill="#fff2b7"/>
`,'420 272');
const lunar = [
  [62,148,'달빛','<path d="M41 6Q21 16 34 30T58 29Q50 60 24 55T10 18Q21 3 41 6Z" fill="#ffe198"/>',glint(45,17,1.35)],
  [208,96,'그믐','<circle cx="32" cy="32" r="23" fill="#a8a9ff"/><circle cx="40" cy="29" r="22" fill="#372868"/>',glint(31,34)],
  [208,198,'보름','<circle cx="32" cy="32" r="22" fill="#ffe7ad"/><path d="M23 13Q0 38 29 52 9 18 48 18 36 5 23 13" fill="#ffb976"/>',glint(39,19)],
  [352,96,'은신','<path d="M4 32Q32-3 60 32 32 67 4 32Z" fill="#bbabff"/><circle cx="32" cy="32" r="10" fill="#493671"/><path d="M12 53 53 12" stroke="#493671" stroke-width="10"/><path d="M12 53 53 12" stroke="#eee3ff" stroke-width="5"/>',''],
  [352,198,'섬광','<path fill="#ffbf64" d="M32 0 38 22 53 11 42 26 64 32 42 38 53 53 38 42 32 64 26 42 11 53 22 38 0 32 22 26 11 11 26 22Z"/>',glint(32,32,2.5)],
];
const magic = good => `<span class="uxlt-scene uxlt-magic">
  ${constellations(good)}<span class="uxlt-heading">달의 마법<span>SP 03</span></span>
  <span data-diff class="uxlt-bridge"></span>
  ${lunar.map(([x,y,name,art,shine])=>`<span class="uxlt-node" style="left:${x}px;top:${y}px">${svg(art+shine)}${name}</span>`).join('')}
</span>`;

const feather = svg(`
  <path fill="#3684ae" d="M11 54Q6 23 26 13L24 23 32 9Q49 2 58 4L51 25 42 27 48 29Q39 47 27 45L29 40 21 50Z"/>
  <path fill="#7cd6fb" d="M11 54Q6 23 26 13L24 23 32 9Q49 2 58 4Z"/>
  <path d="M6 60Q25 30 56 6" fill="none" stroke-width="3" stroke="#dafffb"/>${glint(37,19)}`);
const honey = svg(`
  <g stroke="#ae5a31" stroke-width="2" fill="#ffb531">
    <path d="m19 6 12 7v14l-12 7-12-7V13Zm26 0 12 7v14l-12 7-12-7V13ZM32 29l12 7v14l-12 7-12-7V36Z"/>
  </g>
  <path d="m12 24 7 5 8-5V15L19 11 12 15ZM38 24l7 5 7-5V15L45 11 38 15ZM25 47l7 5 7-5V38L32 34 25 38Z" fill="#ef7322"/>
  <path d="m7 15 12-7 12 7m2 0 12-7 12 7M20 38l12-7 12 7" stroke="#ffe8a0" stroke-width="4" fill="none"/>
  ${glint(44,20,.8)}${glint(30,38,.6)}`);
const ore = svg(`
  <path d="M6 39 17 18 34 13 44 6 57 22 51 48 29 58 12 52Z" fill="#494d89" stroke="#273561" stroke-width="2"/>
  <path d="M6 39 17 18 34 13 27 31ZM29 58 32 37 57 22 51 48Z" fill="#858bd0"/>
  <path d="M27 31 34 13 44 6 57 22 32 37ZM12 52 6 39 20 40 29 58Z" fill="#c1c9ff"/>
  <path d="M34 13 44 6 57 22 45 16Z" fill="#fbf4ff"/>${glint(43,17,.9)}`);
const key = svg(`
  <path d="m33 30-24 24 4 4 24-24m-19 14 7 7m-1-13 6 6" fill="#e09a39" stroke="#f7c559" stroke-width="5"/>
  <path d="M7 53 34 26" stroke="#ffefaf" stroke-width="3"/>
  <path d="M30 12 42 14 50 5 59 14 50 22 52 34 36 36 28 28Z" stroke="#ffe697" stroke-width="3" fill="#e2923c"/>
  <path d="M34 17 45 19 48 30 37 28Z" fill="#58dec4" stroke="#49696c" stroke-width="2"/>
  ${glint(42,24,.7)}`);
const mushroom = svg(`
  <path d="M24 26Q31 40 18 51 26 61 44 53L39 26Z" fill="#ffd8a3" stroke="#8d5360" stroke-width="2"/>
  <path d="M24 26Q20 40 41 40L39 26Z" fill="#ce825a"/>
  <path d="M7 31C5 13 25 4 40 8S71 43 40 36Q33 33 18 37T7 31Z" fill="#e34648" stroke="#993644" stroke-width="2"/>
  <path d="M11 26Q17 4 40 9 17 13 11 26Z" fill="#ff9584"/>
  <g fill="#fff0c7"><ellipse cx="33" cy="20" rx="8" ry="6"/><circle cx="17" cy="27" r="4"/><circle cx="50" cy="28" r="4"/></g>`);
const roll = svg(`
  <g transform="rotate(32 32 32)">
    <path d="M14 9H48L51 52H16Z" fill="#f0c582" stroke="#935236" stroke-width="2"/>
    <rect x="11" y="4" width="41" height="10" rx="4" fill="#ffe9a6" stroke="#935236" stroke-width="2"/>
    <rect x="12" y="48" width="42" height="10" rx="4" fill="#e1a857" stroke="#935236" stroke-width="2"/>
    <path d="M20 19H43M21 24H40M22 42H42" stroke="#b57249" stroke-width="2.5"/>
    <path d="M14 30H51V36H14Z" fill="#99313a"/><circle cx="32" cy="33" r="8" fill="#dd4538" stroke="#8c3841" stroke-width="2"/>
    ${glint(32,33,.65)}
  </g>`);
const shard = svg(`
  <path fill="#126960" d="M12 22 39 4 54 27 28 59 14 53Z"/>
  <path fill="#18c899" d="M12 22 39 4 36 23 28 59Z"/>
  <path fill="#c3ffcd" d="M12 22 39 4 24 29Z"/>
  <path fill="#47eecc" d="M39 4 54 27 36 23 28 59Z"/>
  <path fill="#a2f2f1" d="M36 23 54 27 36 31Z"/>${glint(37,21)}`);
const stocks = [blossom, key, sprig, honey, feather, mushroom, roll, shard, elixir, ore];
const quantities = [12,2,8,5,3,6,3,9,4,7];
const pouch = good => `<span class="uxlt-scene uxlt-pouch">
  <span class="uxlt-heading">연금술 가방<span>10 / 24</span></span>
  <span class="uxlt-grid">
    ${stocks.map((art,i)=>`<span class="uxlt-cell">
      ${art}<span class="uxlt-qty${i===7 && !good ? ' uxlt-higher' : ''}"${i===7 ? ' data-diff' : ''}>${quantities[i]}</span>
    </span>`).join('')}
  </span>
</span>`;

export const loot = [
  {
    id:'reward', topic:'주요 행동', lab:'layout/sky-prizes',
    question:'바로 다음 층에 도전하도록 버튼을 강조한 쪽은 어디인가요?',
    explanation:'밝은 금색으로 채운 버튼이 먼저 보여요. 다음 층으로 이어지는 행동에 이 색을 줬어요.',
    render:victory,
  },
  {
    id:'craft', topic:'재료 표시', lab:'similarity',
    question:'색을 구별하지 않아도 어떤 재료가 부족한지 알 수 있는 쪽은 어디인가요?',
    explanation:'새잎 옆의 체크는 충분하다는 뜻이고 밤꽃 옆의 느낌표는 부족하다는 뜻이에요. 기호를 함께 쓰면 색이 비슷해 보여도 구분할 수 있어요.',
    render:recipe,
  },
  {
    id:'blades', topic:'수치 비교', lab:'layout/blades',
    question:'두 단검의 능력치를 같은 항목끼리 가로로 맞춘 쪽은 어디인가요?',
    explanation:'진주 단검의 18%가 왼쪽의 12%와 같은 높이에 있어야 두 검의 치명타 확률을 한 줄에서 비교할 수 있어요.',
    render:daggers,
  },
  {
    id:'talent', topic:'경로 연결', lab:'layout/drone-tree',
    question:'모든 마법의 연결선이 끊김 없이 이어지는 쪽은 어디인가요?',
    explanation:'그믐에서 은신으로 가는 선 중간에 틈이 있으면 두 마법의 관계가 끊겨 보여요.',
    render:magic,
  },
  {
    id:'slots', topic:'수량 위치', lab:'similarity',
    question:'모든 칸에서 수량 표시의 위치가 일정한 쪽은 어디인가요?',
    explanation:'아래쪽 초록 결정의 수량 9가 다른 칸과 같은 높이에 있으면 시선을 옮기면서 수량만 훑어보기 쉬워요.',
    render:pouch,
  },
];
