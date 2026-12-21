const icon = (paths, weight = 2) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const tabs = [
  ['홈', '<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>'],
  ['검색', '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>'],
  ['보관함', '<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z"/>'],
  ['내 정보', '<circle cx="12" cy="7.5" r="4.5"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/>'],
];

const cover = `<svg class="uxd-cover" aria-hidden="true" viewBox="0 0 144 144">
  <path fill="#ffa781" d="M0 0h144v144H0z"/>
  <circle cx="92" cy="55" r="35" fill="#ffec99"/>
  <path fill="#d26062" d="M0 55Q20 42 56 73T144 61V144H0Z"/>
  <path fill="#874373" d="M0 76Q31 90 80 77T144 51V144H0Z"/>
  <path fill="#433377" d="M0 53Q28 68 48 88T144 92V144H0Z"/>
  <path fill="#181f48" d="M0 99Q42 121 83 93T144 73V144H0Z"/>
  <path fill="#ff967b" d="M97 84Q97 92 64 99T43 114Q92 128 72 144h37q8-16-50-32t30-20z"/>
  <path stroke="#241f47" stroke-width="2" fill="none" stroke-linecap="round" d="M23 30q5-2 9 2 2-5 8-6m3 15q4-2 7 1 2-4 6-4"/>
</svg>`;

function player(good) {
  return `<span class="uxd-player">
    <span class="uxd-track">${cover}
      <span class="uxd-meta">
        <span class="uxd-playing"><span></span>재생 중</span>
        <span class="uxd-song">Sunset Ride</span>
        <span class="uxd-artist">Dune Radio</span>
        <span class="uxd-progress"></span>
        <span class="uxd-clock">01:24<span>03:30</span></span>
      </span>
    </span>
    <span class="uxd-tabs">${tabs.map(([title, paths], index) => `
      <span><span class="uxd-glyph"${index === 1 ? ' data-diff' : ''}>${icon(paths, index === 1 && !good ? 3.5 : 2)}</span>${title}</span>`).join('')}
    </span>
  </span>`;
}

// All item illustrations are independent of rarity. Only the frame encodes the grade.
const items = [
  ['서리 검', '희귀', `<g transform="rotate(38 40 40)">
    <path fill="#ceefff" d="M40 1 50 15 46 52H34l-4-37Z"/>
    <path fill="#658cf6" d="M40 1 50 15 46 52h-6Z"/>
    <path fill="#9aceff" d="m40 13 6 5-6 30-6-30Z"/>
    <path fill="#5378d5" d="m40 13 6 5-6 30Z"/>
    <path fill="#ac693a" d="M36 50h8v23h-8z"/>
    <path fill="#ffda80" d="m18 42 22 7 22-7-5 10-17 5-17-5Zm17 26h10v6l-5 4-5-4Z"/>
    <path fill="#ffc063" d="m40 41 9 10-9 10-9-10Z"/><path fill="#3247a6" d="m40 45 5 6-5 6-5-6Z"/>
  </g>`],
  ['달의 지팡이', '전설', `<path fill="#af6833" d="m49 28 5 5-41 41-5-5Z"/>
    <path fill="#ffe094" d="m49 28 3 2-41 42-3-3Z"/>
    <path fill="#e8a956" d="M53 5a21 21 0 1 0 21 23Q48 35 53 5Z"/>
    <path fill="#fff0ae" d="M53 5q-16 7-9 23 7 14 30 0Q46 32 53 5Z"/>
    <path fill="#f8a7ff" d="m64 3 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>
    <path fill="#e5adff" stroke="#feca6c" stroke-width="3" d="m28 32 13 6 6 13-13-6Z"/>
    <path fill="#ffe094" d="m20 55 6 4-7 9-7-7Z"/>
  `],
  ['바람 방패', '희귀', `<path fill="#f4e2ba" d="M40 5 72 17 68 44Q64 60 40 75 16 60 12 44L8 17Z"/>
    <path fill="#af7b59" d="m40 5 32 12-4 27Q64 60 40 75Z"/>
    <path fill="#277580" d="m40 12 25 10-3 20q-2 11-22 25-20-14-22-25l-3-20Z"/>
    <path fill="#23415f" d="m40 12 25 10-3 20q-2 11-22 25Z"/>
    <path fill="#ffdd8f" d="m40 19 5 14 14-6-7 14-7 2-5 15-5-15-7-2-7-14 14 6Z"/>
    <path fill="#2cb7aa" d="m40 30 5 8-5 8-5-8Z"/>
  `],
  ['새벽 반지', '전설', `<ellipse cx="40" cy="48" rx="25" ry="22" fill="none" stroke="#b06332" stroke-width="9"/>
    <ellipse cx="40" cy="46" rx="26" ry="21" fill="none" stroke="#ffdb79" stroke-width="6"/>
    <path fill="#ffebad" d="M6 17 31 28 40 43 17 35Zm68 0L49 28 40 43 63 35Z"/>
    <path fill="#faaf54" d="M40 3 62 21 40 49 18 21Z"/>
    <path fill="#ff819f" d="M40 8 56 21 40 43 24 21Z"/>
    <path fill="#a83970" d="M24 21h32L40 43Z"/><path fill="#ffcfce" d="M40 8v13H24Z"/>
    <path fill="#ec537c" d="m40 21 16 0-16 22Z"/>
  `],
];

function inventory(good) {
  return `<span class="uxd-inventory">
    <span class="uxd-inventory-head">장비 보관함<span>04 / 24</span></span>
    <span class="uxd-items">${items.map(([name, grade, art], i) => `
      <span>
        <span class="uxd-slot uxd-${grade === '전설' || (i === 2 && !good) ? 'gold' : 'violet'}"${i === 2 ? ' data-diff' : ''}>
          <svg viewBox="0 0 80 80" aria-hidden="true">${art}</svg>
        </span>
        <span class="uxd-item-name">${name}</span>
        <span class="uxd-grade">${grade}</span>
      </span>`).join('')}
    </span>
  </span>`;
}

const options = [
  ['음성 안내', '<path d="M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'],
  ['경로 옵션', '<path d="M6 16V7m-3 3 3-3 3 3m-3 6c0-5 11-4 11-11m-3 2 3-3 3 3"/><circle cx="6" cy="19" r="2.5"/>'],
  ['지도 표시', '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>'],
];

function menu(good) {
  return `<span class="uxd-menu">
    <span class="uxd-menu-title">길 안내 설정</span>
    <span class="uxd-menu-list">${options.map(([label, paths], i) => `
      <span class="uxd-menu-row">
        <span class="uxd-menu-icon">${icon(paths)}</span>${label}
        <span class="uxd-chevron${i === 1 && !good ? ' uxd-inset' : ''}"${i === 1 ? ' data-diff' : ''}>${icon('<path d="m9 5 7 7-7 7"/>')}</span>
      </span>`).join('')}
    </span>
  </span>`;
}

export const details = [
  { id: 'stroke', topic: '선 두께', question: '하단 메뉴의 아이콘 네 개가 같은 굵기로 그려진 쪽은 어디인가요?',
    explanation: '검색 아이콘의 선이 혼자 굵으면 선택된 메뉴처럼 보일 수 있어요. 네 아이콘의 선 두께를 맞추면 같은 위계로 읽혀요.', lab: 'similarity', render: player },
  { id: 'inventory', topic: '등급 구분', question: '같은 등급의 장비에 같은 테두리 색을 쓴 쪽은 어디인가요?',
    explanation: '서리 검과 바람 방패는 모두 희귀 등급이에요. 두 장비의 테두리 색을 맞추고 등급도 글자로 적으면 더 쉽게 구분할 수 있어요.', lab: 'similarity', render: inventory },
  { id: 'menu', topic: '정렬', question: '세 화살표가 한 줄로 가지런히 정렬된 쪽은 어디인가요?',
    explanation: '경로 옵션의 화살표가 왼쪽으로 10px 벗어나 있어요. 화살표를 같은 기준선에 두면 세 항목을 한눈에 훑기 쉬워요.', lab: 'hierarchy', render: menu },
];
