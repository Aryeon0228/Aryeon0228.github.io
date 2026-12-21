// Both choices share their art. Each variant only changes one CSS property.
const repeat = (n, render) => Array.from({length:n}, (_,i)=>render(i)).join('');
const frame = (name, good, content) =>
  `<span class="ucb-frame ucb-${name}${good?'':' ucb-offset'}">${content}</span>`;
const layer = (content,w=420,h=272) =>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${content}</svg>`;
const mirror = (x,content) => [-1,1].map(s=>`<g transform="translate(${x} 0) scale(${s} 1)">${content}</g>`).join('');
const sparks = (count,color) => repeat(count,i=>
  `<circle cx="${i*173%420}" cy="${i*i*73%272}" r="${i%4?.9:1.8}" fill="${color}" opacity="${i%3?.58:1}"/>`);

// Crystal guardian and cavern.
const cavern = layer(`
  <ellipse cx="210" cy="188" rx="227" ry="77" fill="#1b4262"/>
  <path fill="#224877" d="M0 139l65-17 48 11 170-13 137 21v131H0Z"/>
  <path stroke="#66aac5" opacity=".4" stroke-width="1.5" fill="none" d="M0 160h420M0 196h420M0 254h420M0 221l149-91M91 272l85-142M210 272V133M328 272l-86-142M420 220l-146-90"/>
  <ellipse cx="210" cy="188" rx="181" ry="62" stroke="#5191b1" stroke-width="3" fill="#0d2546" fill-opacity=".35"/>
  <ellipse cx="210" cy="188" rx="165" ry="54" stroke="#4681a4" stroke-width="2" fill="none" stroke-dasharray="26 7"/>
  ${mirror(210,`
    <path fill="#14234d" d="M122 0l16 50 10-29 17 61 13-8 14 38 18 5V0ZM210 162l-70-34-4-61-26 43-8-40-28 55 68 19 68 39Z"/>
    <path fill="#245290" d="M190 155l-43-64 6-31 27 12 2 30 13-62 15-15v124Z"/>
    <path fill="#59c5dd" d="M157 98l-10-7 6-31 27 12 10 80ZM181 110l14-70 15-15-8 67Z"/>
    <path fill="#b3fff5" d="M154 60l12 24 13-12ZM195 40l5 12 10-27Z"/>
    <path fill="#3683c5" d="M154 60l12 24 24 68-33-54ZM201 52l-20 58 21-18Z"/>
    <path fill="#0d1b3a" d="M168 155l28-33 14-6v70ZM117 272l45-35 13-34 9 13 26-50v106Z"/>
    <path fill="#3f8fc6" d="M164 245l10-42 14 18-3 17 25-50v63Z"/>
  `)}
  ${sparks(41,'#91f9ff')}
  <ellipse cx="210" cy="148" rx="102" ry="16" fill="#0b1538" opacity=".65"/>
  ${mirror(210,`
    <path stroke="#0a1132" stroke-width="3" fill="#273675" d="M0 75l46-9 31 16 16 35-21-7-10 35-28-23-34 29Z"/>
    <path fill="#5baecc" d="M30 101l55-40-8 26 21 8 18 44-15 14-4-26-8-13-21-3-14 17Z"/>
    <path fill="#8ef7ef" d="M85 61l-8 26-26 13ZM97 95l19 44-21-29-20-7Z"/>
    <path fill="#26639c" d="M62 113l-2 19 12 20 4-18 8 17 6-27-6-12ZM95 109l6 44-4-26-10-12Z"/>
    <path fill="#153066" d="M0 74l45-8 19 27-13 25-22 21L0 150Z"/>
    <path fill="#61bace" d="M0 91l40 1 28-13 13-38-22 19-25 5-14 15-20-8Z"/>
    <path fill="#aafdf0" d="M0 91l19-8 15-18 25-5-15 10 37-29-13 38-9-11-19 15Z"/>
    <path fill="#307db6" d="M0 91l40-8 19-15-11 19-23 10Z"/>
    <path fill="#0c1436" d="M0 92l48-6-7 28-26 15-15-3Z"/>
    <path fill="#ff763c" d="M5 106l34-13-11 17-16 3Z"/>
    <path fill="#fff6b0" d="M10 106l23-9-8 10-11 3Z"/>
    <path fill="#5bb8db" d="M5 118l33-6-14 22L0 146Z"/>
    <path fill="#bdfff6" d="M27 116l10-4-14 22-5-8ZM0 143l10-9-10 16Z"/>
  `)}
  <path d="M210 46l15 24-15 29-15-29Z" fill="#40e5db"/>
  <path d="M210 46v53l-15-29Z" fill="#effff8"/>
  <path d="M210 58l6 12-6 13-6-13Z" fill="#368db5"/>
`);
const shock = layer(`
  <ellipse cx="79" cy="32" rx="76" ry="29" fill="#f4393f" fill-opacity=".61" stroke="#ff5936" stroke-width="5"/>
  <ellipse cx="79" cy="32" rx="73" ry="27" fill="none" stroke="#ffe391" stroke-width="2"/>
  <path fill="#ffcc84" d="M15 27l12 5-12 5Zm128 0-12 5 12 5ZM69 11l10 4 10-4Zm0 42 10-4 10 4Z"/>
  <path d="M79 17l18 27H61Z" fill="#ffefae" stroke="#6d1e37" stroke-width="2" stroke-linejoin="round"/>
  <path stroke="#75223d" stroke-width="3.2" d="M79 27v8m0 2v3"/>
`,158,64);
const adventurer = layer(`
  <g transform="translate(112 191)">
    <ellipse rx="26" ry="7" cy="22" fill="#0d1836"/>
    <path stroke="#112044" stroke-width="3" fill="#fec248" d="M-10 4l-1 18h-8l4-19M3 1l5 18h7L11-3M-14-6Q-15-26 4-24l14 11-3 14-13 4 12 11-30 1-11 4 10-16Z"/>
    <path fill="#fff8ad" d="M-14-10q7-20 19-13l7 6-11-1ZM-13 0l-5 13 14-9Z"/>
    <path fill="#492d45" d="M0-9l18-4-2 12L6 1Z"/>
    <path fill="#ee7143" d="M-14-1l24 1-15 6-12-1-21-8 17 1Z"/>
    <path fill="#e8fffe" stroke="#133252" stroke-width="2" d="M11 6l25-30 1 9L14 9Z"/>
    <path stroke="#ffcf76" stroke-width="4" d="M8 0l11 10"/>
  </g>
  ${repeat(3,i=>`<path transform="translate(${16+i*26} 232)" d="M10 20L1 10C-4-1 7-3 10 3 14-3 25-1 19 10Z" fill="#ff6b77" stroke="#ffd3b7" stroke-width="1.6"/>`)}
  <g fill="#16214a" stroke="#b2e6f6" stroke-width="2"><circle cx="336" cy="232" r="20"/><circle cx="385" cy="232" r="20"/></g>
  <path fill="#a0fff3" d="M337 218l-11 14 9 1-1 12 12-15-10-1ZM385 220l10 4v7q0 9-10 13-10-4-10-13v-7Z"/>
`);
const danger = {
  id:'danger', topic:'공격 경고', lab:'layout/boss',
  question:'보스의 공격이 닿을 범위를 한눈에 알 수 있는 쪽은?',
  explanation:'바닥과 뚜렷이 구별되는 경고 원이 공격 범위를 보여 줘요. 원의 경계를 보면 어디까지 피해야 할지 알 수 있어요.',
  render:good=>frame('danger',good,`${cavern}<span class="ucb-boss">빙정의 파수꾼</span>
    <span data-diff class="ucb-shock">${shock}</span>${adventurer}`),
};


// Alpine hairpin.
const pass = layer(`
  <path fill="#fff9e0" d="M0 39l66 2q20-21 49-5 29-8 41 5l37 5L0 52ZM214 57q20-13 49-6 25-23 54-12l57-2 46-13v37Z"/>
  <path fill="#7194a4" d="M0 89l71-33 30 8 63-43 61 42 47-6 64 36 41-19 43 22v47H0Z"/>
  <path fill="#e8f7f2" d="M109 59l55-38 61 42-39-12-5 14-20-24-25 24 2-13Z"/>
  <path fill="#496f71" d="M0 68l63 19 31 9 33-16 43 21 41-15 53-17 79 21 77-28v70H0Z"/>
  <path fill="#c76a3e" d="M0 83l120 18 44 11 82-21h76l98-20v95H0Z"/>
  ${repeat(26,i=>`<g transform="translate(${i*17} ${i*7%23+86})">
    <path fill="${['#aa4636','#e58b38','#ffbf52','#de7135'][i%4]}" d="M-15 4l8-19 8-3 12 7 3 19-19 5Z"/>
    <path stroke="#914332" stroke-width="3" d="M0-3v20"/></g>`)}
  <path fill="#f3b14e" d="M0 130h420v142H0Z"/>
  <path fill="#444651" d="M0 106l152 6q97 3 268 57v103H0l168-117q13-12-29-23L0 115Z"/>
  <path stroke="#fff3d8" stroke-width="5" fill="none" d="M0 112l125 15q80 13 36 38L18 279M0 105l150 9q111 4 270 63"/>
  <path stroke="#e65d40" stroke-width="6" stroke-dasharray="21 16" d="M13 271l153-114" fill="none"/>
  <path fill="#fcf0cb" d="M101 115l48 3-13 1Zm92 9 23 5-7 2Zm60 17 19 10-6 3Zm63 34 29 23-13 3Zm67 60 53 37h-29Z"/>
  <path fill="#603e35" d="M210 117l210 33v18l-210-46Z"/>
  <path stroke="#c2ccd4" stroke-width="6" d="M219 118l201 33"/>
  ${repeat(3,i=>`<g transform="translate(${248+34*i} ${86+i*6})">
    <path stroke="#323145" stroke-width="4" d="M14 23v16"/>
    <rect width="29" height="28" fill="#ffe049" rx="2" stroke="#262437" stroke-width="2.5"/>
    <path stroke="#262437" stroke-width="6" fill="none" d="M21 4L9 14l12 10"/></g>`)}
  <g fill="#f6eccf" opacity=".6">
    <path d="M46 227q-1-29 38-19 12-26 40-10l32 27-107 21-49 9ZM210 231q25-32 57-13 29-5 61 19l-99 12Z"/>
    <path d="M103 238l48-10-61 43ZM230 236l83 36h-51Z"/>
  </g>
  <g transform="translate(181 195) rotate(-7)">
    <ellipse rx="86" ry="13" cy="39" fill="#242238"/>
    <path fill="#241d30" d="M-74 4h132v38H38V29h-85v12h-19Z"/>
    <path fill="#ffa924" stroke="#392638" stroke-width="3" d="M-78 12l4-24 16-6 18-23h60l26 24L62-8l2 36-110 5-29-8Z"/>
    <path fill="#fff2a5" d="M-73-10l29-19-8 21 89-3 15 7-113 5Z"/>
    <path fill="#212e49" d="M-55-16l18-22h53l23 22Z"/>
    <path fill="#58859b" d="M-37-36h49l-36 18h-26Z"/>
    <path fill="#251e33" d="M-67-19H57v6H40V1h-8v-14h-75V0h-8v-13h-16ZM-66 3H57v12H-59ZM-47 22H58l-3 8-96 4Z"/>
    <path stroke="#ff4946" stroke-width="7" d="M-59 9h20m65 0h25"/>
    <path stroke="#ffc7a2" stroke-width="2" d="M-59 7h20m65 0h25"/>
    <path fill="#fff7da" d="M-15 7h30v9h-30Z"/>
    <path fill="#7dfaff" d="M-38 28h16l-10 28Zm68 0h16l8 28Z"/>
  </g>`);
const drift = {
  id:'drift', topic:'주행 시야', lab:'layout/racer',
  question:'커브 방향을 알리는 노란 표지판이 모두 보이는 화면은?',
  explanation:'속도계를 아래 모서리에 놓으면 도로 옆 표지판을 가리지 않아요. 운전자는 다음 코너의 방향을 미리 볼 수 있어요.',
  render:good=>frame('drift',good,`${pass}
    <span class="ucb-lap">2 / 3</span><span class="ucb-clock">01:38.2</span>
    <span class="ucb-speed" data-diff><b>136</b>km/h</span>`),
};

// Five tracks share a horizontal judgment line.
const pad = layer(`<path d="M1 12h52" stroke="#e4fdff" stroke-width="4"/>
  <path d="M27 1l14 11-14 11-14-11Z" fill="#53edfa" stroke="#fff" stroke-width="2"/>
  <path d="M27 7l7 5-7 5-7-5Z" fill="#172961"/>`,54,24);
const rhythm = layer(`
  <circle cx="322" cy="93" r="63" fill="#ffd783"/>
  <path stroke="#fe7e9e" stroke-width="5" d="M255 102h132m-132 12h132m-132 12h132"/>
  ${sparks(42,'#fff6af')}
  ${repeat(27,i=>`<g transform="translate(${i*16} ${140-i*23%54})">
    <path fill="#452268" d="M0 90V5h6v-8h3v8h8v85Z"/>
    <path stroke="#ffb79a" stroke-width="3" stroke-dasharray="4 8" d="M4 9v30m8-27v48"/></g>`)}
  <rect y="169" width="420" height="104" fill="#201549"/>
  <path stroke="#a145b6" fill="none" d="M0 180h420M0 198h420M0 225h420M0 262h420M151 169L0 202m193-33L0 245M269 169l151 34m-193-34 193 77"/>
  <rect x="60" width="300" height="272" fill="#130e42" opacity=".82"/>
  ${repeat(6,i=>`<path stroke="${i%5?'#8154b4':'#f8c9ff'}" stroke-width="${i%5?1:3}" d="M${60+60*i} 0v272"/>`)}
  ${[[0,73],[0,158],[1,125],[2,34],[2,84],[3,108],[3,174],[4,68],[4,143]].map(([lane,y])=>`
    <g transform="translate(${67+lane*60} ${y})">
      <rect width="46" height="12" rx="5" fill="${lane%2?'#ff70b9':'#89a3ff'}"/>
      <path d="M5 3h36" stroke="#ffe7ff" stroke-width="2"/>
    </g>`).join('')}
  <path stroke="#84fdf3" stroke-width="8" opacity=".2" d="M47 211h326"/>
  <path fill="#fff" d="M35 203l14 8-14 8Zm350 0-14 8 14 8Z"/>
  ${repeat(5,i=>`<g transform="translate(${67+60*i} 233)">
    <rect width="46" height="26" rx="5" stroke="#b786ef" fill="#55327f"/>
    <path fill="none" stroke-width="3" stroke="#f6dfed" d="M17 16l6-6 6 6"/></g>`)}
`);
const combo = {
  id:'combo', topic:'판정선', lab:'layout/rhythm',
  question:'다섯 레인의 판정선이 한 줄로 이어지는 쪽은?',
  explanation:'세 번째 레인의 판정선이 위로 올라가면 그 레인만 먼저 눌러야 하는 것처럼 보여요. 판정 시점이 같다면 선의 높이도 맞춰 주세요.',
  render:good=>frame('combo',good,`${rhythm}
    <span class="ucb-chain">42 COMBO</span><span class="ucb-points">036,480</span>
    ${repeat(5,i=>`<span class="ucb-pad" style="left:${63+i*60}px"${i===2?' data-diff':''}>${pad}</span>`)}`),
};


// Orbital flight deck. The four tick strips form perpendicular axes at (210,136).
const orbit = layer(`
  <path fill="#613761" opacity=".4" d="M0 170L420 25V95L0 247Z"/>
  ${sparks(131,'#fff')}
  <g transform="translate(73 93) rotate(-24)">
    <ellipse rx="113" ry="16" fill="none" stroke="#e0a6aa" stroke-width="9"/>
    <circle r="68" fill="#854471"/>
    <circle cx="-4" cy="-4" r="64" fill="#ec867c"/>
    <path fill="#f8c59b" d="M-59-31q46 17 115-2l6 12Q4 0-65-19ZM-67 0Q3 23 62-8L60 2Q6 34-66 6Z"/>
    <path fill="#b65579" d="M-41-52Q9-39 37-51L46-42Q20-29-54-41ZM-58 28Q-9 44 50 16L30 43Q-6 58-45 45Z"/>
    <path fill="#412753" opacity=".6" d="M-47-50A68 68 0 1 1-60 32Q12 69 22 0T-47-50Z"/>
    <path d="M-113 0a113 16 0 0 0 226 0" fill="none" stroke="#ffe3b8" stroke-width="7"/>
    <path d="M-125 0a125 22 0 0 0 250 0" fill="none" stroke="#d9abd0" stroke-width="2"/>
  </g>
  ${[[323,68,1],[391,100,.55],[259,180,.39],[339,190,.8],[298,84,.38],[145,177,.7]].map(([x,y,s])=>`
    <g transform="translate(${x} ${y}) scale(${s})">
      <path fill="#895b84" d="M-22-3l12-16 20-2 13 13-4 20-21 8-15-5Z"/>
      <path fill="#eaa492" d="M-22-3l12-16 20-2L0-13-13-6-17 15Z"/>
      <path fill="#33244f" d="M-16 14l14-7 7-11 9 2 5-10 4 5-4 19-21 8Z"/>
      <path fill="#583658" d="M-4-8l6-3L0-3-5 2-8-1Z"/></g>`).join('')}
  ${mirror(210,`
    <path fill="#0b132b" d="M210 0H52l13 11 83 5 62 62Zm0 160-62 45-54 3-29 27H0v37h210Z"/>
    <path fill="#244365" d="M210 184l-48 32-54-1-24 21 126-19ZM210 0l-35 15 35 33Z"/>
    <path stroke="#6ad0d0" stroke-width="2" fill="none" d="M210 174l-59 40-45-1-22 22h-84"/>
    <path fill="#101d35" d="M149 225h48v41h-65Z"/>
    <path stroke="#f7b77e" stroke-width="12" stroke-dasharray="3 4" d="M145 251h48"/>
    <path stroke="#85eff7" stroke-width="6" d="M153 237h39"/>
    <path stroke="#78d4e7" stroke-width="2" d="M38 136h67"/>
    ${repeat(7,i=>`<path stroke="#9dfdf5" stroke-width="2" d="M${45+10*i} 136v${i%3?4:9}"/>`)}
  `)}
  <g stroke="#a1fff5" stroke-width="2" fill="none">
    <path d="M210 67v31m0 76v35M205 32l5 6 5-6M205 220l5-6 5 6"/>
    ${repeat(9,i=>`<path d="M${142+17*i} 44v${i===4?14:i%2?5:9}"/>`)}
    <circle cx="210" cy="136" r="47" opacity=".38" stroke-dasharray="1 8"/>
  </g>
`);
const reticle = layer(`
  <g stroke="#a1fff5" stroke-width="2.5" fill="none">
    <circle cx="30" cy="30" r="19"/>
    <path d="M0 30h18m24 0h18M30 0v18m0 24v18"/>
  </g><circle cx="30" cy="30" r="3" fill="#fffbc3"/>
`,60,60);
const aim = {
  id:'aim', topic:'조준점', lab:'continuity',
  question:'조준경의 중심이 조종석의 가로·세로 눈금과 모두 맞는 쪽은?',
  explanation:'위아래 눈금을 이은 선이 조준점의 한가운데를 지나야 해요. 조준경이 오른쪽으로 밀리면 실제 비행 방향을 잘못 읽기 쉬워요.',
  render:good=>frame('aim',good,`${orbit}<span class="ucb-flight">고도  842 m</span>
    <span class="ucb-velocity">340 m/s</span><span class="ucb-course">항로  024°</span>
    <span class="ucb-sight" data-diff>${reticle}</span>`),
};

// The three flag colors correspond to the three moorings on the chart.
const ports = [
  [58,100,300,112,'#ff855f'],
  [189,48,365,86,'#ffde71'],
  [205,210,373,167,'#9ffde3'],
];
const islands = layer(`
  ${repeat(55,i=>`<path stroke="#b9fff6" opacity=".44" stroke-width="2" fill="none" d="M${i*53%417} ${i*i*13%272}q4 4 8 0t8 0"/>`)}
  <path fill="#95d6c3" d="M0 44q77-8 103 40t-38 63L0 163ZM143 0q-30 69 43 82t60-82ZM136 272q-2-109 77-104t67 104Z"/>
  ${ports.map(([x,y])=>`<g transform="translate(${x} ${y})">
    <path fill="#f9d78c" stroke="#e5ffdc" stroke-width="3" d="M-48-5q2-19 21-20l17-8 23 5 21 20q17 22-14 28L1 25l-12-6-17 6-18-5Z"/>
    <path fill="#477d53" d="M-46-4l20-18h37l20 13 1 10-15 9-21 3-17-4-12 5-13-6Z"/>
    <path fill="#9aca67" d="M-44-9l19-14h37L28-9l-7 6L-4 4l-25-4-5 7-11-6Z"/>
    <path fill="#986142" d="M0 11h12v24H0Z"/>
    <path fill="none" stroke="#ffca81" stroke-width="3" stroke-dasharray="3 3" d="M5 11v24"/>
    <path fill="#2f6b43" d="M-36-12l8-16 8 16h-5l7 11h-21l7-11Z"/>
    <path stroke="#493444" stroke-width="2.5" d="M20-7v-33"/>
  </g>`).join('')}
  <g transform="translate(58 100)">
    <path fill="#fffad8" d="M-10-43H5L9 3h-24Z"/>
    <path fill="#db5646" d="M-10-38H5l1 11h-17ZM-13-17H7l1 10h-22ZM-15-44l12-11L9-44Z"/>
    <path fill="#313f4a" d="M-6-43h7v5h-7ZM-6-5h7v8h-7Z"/>
  </g>
  <path fill="#e6bd89" d="M170 49V22h10v7h12v-7h10v27Z"/>
  <path fill="#bd5d3f" d="M168 22l7-10 7 10Zm22 0 7-10 7 10Z"/>
  <path fill="#59343e" d="M182 49V39q4-6 8 0v10Z"/>
  <path fill="#fbd89a" d="M193 211l4-29h11l4 29Z"/>
  <path fill="#974738" d="M192 184l11-14 11 14Z"/>
  <path stroke="#fffbe7" stroke-width="5" d="M189 171l28 28m-28 0 28-28"/>
  ${ports.map(([x,y,,,color])=>`<path transform="translate(${x+20} ${y-40})" d="M0 0l20 6L0 13Z" fill="${color}" stroke="#443442" stroke-width="1.8"/>`).join('')}
  <path stroke="#fff8bd" stroke-width="2.5" stroke-dasharray="4 6" fill="none" d="M65 138q31 22 67 8 44-19 62-62M132 146q4 96 77 96"/>
  <g transform="translate(132 137)">
    <ellipse rx="27" ry="6" cy="18" fill="#19627d"/>
    <path stroke="#6e4536" stroke-width="3" d="M0-29v40"/>
    <path fill="#fff9e4" d="M-2-25L-24 6h22ZM3-17V6h15Z"/>
    <path fill="#da493b" d="M-2-15l-8 11h8ZM3-13V5h7Z"/>
    <path fill="#834931" stroke="#ffbc69" stroke-width="2" d="M-24 10h47l-9 10h-31Z"/>
  </g>
  <g transform="translate(337 130)">
    <circle r="72" fill="#112e45" stroke="#e6cb89" stroke-width="3"/>
    <circle r="65" fill="#18546a" stroke="#e6cb89" stroke-width="1.5"/>
    <circle r="45" stroke="#79d6c9" opacity=".4" stroke-dasharray="3 4" fill="none"/>
    <path stroke="#a7ebe0" opacity=".4" d="M-65 0H65M0-65V65"/>
    <path fill="#547f76" d="M-57-26l20-11 15 12-4 18-23 6ZM12-52l14-7 17 14-5 14-20 2ZM15 28l19-10 17 10-7 15-19 9Z"/>
    <path d="M-5 7L0-10 5 7 0 4Z" fill="#fffbe9"/>
  </g>
  ${ports.map(([,,x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#142f40" stroke="#fffad7" stroke-width="2"/>`).join('')}
`);
const radar = {
  id:'radar', topic:'항구 표식', lab:'similarity',
  question:'미니맵에서 세 항구의 마름모가 모두 원의 중심에 놓인 쪽은?',
  explanation:'등대 섬의 주황색 마름모가 원의 왼쪽에 치우쳐 있었어요. 표식과 원의 중심을 맞추면 같은 지점을 가리킨다는 게 분명해져요.',
  render:good=>frame('radar',good,`${islands}<span class="ucb-voyage">산호 해협</span>
    <span class="ucb-range">500 m</span>
    ${ports.map(([,,x,y,color],i)=>`<span class="ucb-port" style="left:${x-13}px;top:${y-13}px;color:${color}"${i?'':' data-diff'}><span></span></span>`).join('')}`),
};

export const combat = [danger,drift,combo,aim,radar];
