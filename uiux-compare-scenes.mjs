// Each pair shares its markup and data. The modifier class changes one visual choice.
const screen = (name, good, content) =>
  `<span class="uxs-scene uxs-${name}${good ? '' : ' uxs-alt'}">${content}</span>`;

const icon = (path, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

const harbor = `<svg class="uxs-harbor" viewBox="0 0 420 272" aria-hidden="true">
  <circle cx="318" cy="86" r="76" fill="#fffdda" opacity=".26"/>
  <circle cx="318" cy="86" r="58" fill="#fffdda" opacity=".5"/>
  <circle cx="318" cy="86" r="46" fill="#ffce67"/>
  <circle cx="312" cy="79" r="38" fill="#ffe688"/>
  <path fill="#fff" opacity=".86" d="M171 68q0-11 17-11c1-22 26-27 36-6q16-1 17 13h18q8 0 9 4Z"/>
  <path fill="#fff" d="M245 126q2-14 21-14 17-27 42-4 17-3 22 11h17q12 0 16 7Zm98-21q3-18 22-18 7-35 44-21l13-7v46Z"/>
  <path fill="none" stroke="#446488" stroke-width="2.1" stroke-linecap="round" d="M219 119q5-1 9 4 2-6 9-8m3-12q4-1 7 3 1-4 6-6"/>
  <path fill="#76b5db" d="M0 202l48-8 23 4 48-7 37 4 58-16 19 4 52-13 14 6 50-19 71-3v60H0Z"/>
  <path fill="#3973a2" d="M0 202v-31l30 9 26 14 47 11 134-1 39-10 35-4 42-24 20 1 30-16 17 1v61H0Z"/>
  <path fill="#399abd" d="M0 205h420v67H0Z"/>
  <path fill="#176798" d="M0 214q48-2 95 9t99 1q76-10 128 0t98-5v53H0Z"/>
  <path stroke="#d0ffff" stroke-width="2" opacity=".75" stroke-linecap="round" d="M28 209h68m26 5h48m-9 28h65m20-31h44m22 10h64m-63 17h24m-137-20h11m-94 4h53m-97 16h46m161-6h17"/>
  <path fill="#fff8e5" d="M198 210l22-36v36Zm25-29v29h17Z"/>
  <path fill="#ff9068" d="M194 213h49l-6 7h-37Z"/>
  <path fill="#143e61" d="M0 235l43 7 15 10 70 20H0Zm420-35-36 7-13 17-29 10-10 13-69 25h157Z"/>
  <path fill="#fffdf8" d="M365 149h15l5 67h-25Z"/>
  <path fill="#ed6961" d="M364 167h17l1 14h-19Zm2-27h13v12h-13Zm-5 0 11-10 12 10Zm1 57h21l1 12h-23Z"/>
  <path fill="#173d65" d="M369 142h7v7h-7Zm-8 9h23v4h-23Zm9 34h5v8h-5Z"/>
</svg>`;

const avatar = (color, art) =>
  `<svg width="50" height="50" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="25" fill="${color}"/>${art}</svg>`;

const chats = [
  [avatar('#fde0ac', '<path d="M8 30 12 10l10 8h7l9-8 4 20c0 15-34 15-34 0Z" fill="#d26341"/><path d="M11 30q8-9 14 0 8-9 14 0-13 19-28 0Z" fill="#fff2da"/><path stroke="#5e352d" stroke-width="3" stroke-linecap="round" d="M18 25v1m14-1v1m-8 5h2"/>'), '가을', '엽서 두 장 챙겨 갈게!', '14:20'],
  [avatar('#b5dcfa', '<circle cx="32" cy="17" r="9" fill="#fff3a5"/><path fill="#4387a5" d="m4 26 10-11 9 11 6-6 17 15q-20 26-42-3Z"/><path fill="#345b73" d="m7 33 11 1 14-6 12 6q-16 23-37 2Z"/>'), '사진 산책', '이번 주는 바닷가에서 만나요.', '13:45'],
  [avatar('#ccbee9', '<path fill="#5a458a" d="M11 18h28v23H11Z"/><path fill="#fff5dc" d="M10 15h13v23H10Zm17 0h13v23H27Z"/><path stroke="#bc6b7b" stroke-width="2" d="M31 15v10"/>'), '여름 서점', '예약하신 책이 도착했습니다.', '09:10'],
];

const charges = [['인화지', '8,800'], ['필름 스캐너', '124,000'], ['사진 액자', '35,000']];

export const scenes = [
  {
    id: 'weather', topic: '색 대비', lab: 'hierarchy',
    question: '밝은 하늘 위에서 기온이 더 또렷하게 보이는 쪽은?',
    explanation: '글자와 하늘의 밝기 차이가 클수록 숫자의 윤곽이 뚜렷해져요. 이곳에서는 진한 남색이 더 잘 읽혀요.',
    render: good => screen('weather', good, `
      ${harbor}
      <span class="uxs-location">${icon('M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z')}등대마을</span>
      <span class="uxs-temperature" data-diff>24°</span>
      <span class="uxs-forecast">맑음 · 최고 26° / 최저 18°</span>`),
  },
  {
    id: 'train', topic: '크기와 위계', lab: 'hierarchy',
    question: '열차가 언제 출발하는지 먼저 눈에 들어오는 승차권은?',
    explanation: '출발 시각을 좌석 번호보다 크게 표시했어요. 승강장으로 향하는 승객이 열차 시간을 한눈에 확인할 수 있어요.',
    render: good => screen('train', good, `
      <span class="uxs-panorama"><span>${icon('M5 16V6q0-3 7-3t7 3v10q0 2-2 2H7q-2 0-2-2ZM5 11h14M9 18l-3 3m9-3 3 3M8 14h1m6 0h1M12 4v7', 19)}해안선 07</span></span>
      <span class="uxs-route">달빛역 ${icon('M3 12h18m-7-7 7 7-7 7')} 노을항역 <span>9월 16일 (수)</span></span>
      <span class="uxs-ticket-info">
        <span>출발 시각<span data-diff>18:42</span></span>
        <span>좌석 번호<span data-diff>12A</span></span>
      </span>`),
  },
  {
    id: 'calendar', topic: '선택 상태', lab: 'heuristics',
    question: '예약하려고 선택한 날짜를 더 빨리 찾을 수 있는 달력은?',
    explanation: '선택한 날짜 뒤에 둥근 배경을 넣었어요. 숫자의 색만 조금 바꿀 때보다 선택 상태를 구별하기 쉬워요.',
    render: good => screen('calendar', good, `
      <span class="uxs-month">${icon('m15 6-6 6 6 6')}2026년 9월${icon('m9 6 6 6-6 6')}</span>
      <span class="uxs-days">
        ${Array.from('월화수목금토일', day => `<span class="uxs-weekday">${day}</span>`).join('')}
        ${Array.from({length: 21}, (_, i) => i + 7).map(day => day === 16 ? '<span data-diff>16</span>' : `<span>${day}</span>`).join('')}
      </span>`),
  },
  {
    id: 'chat', topic: '기준선', lab: 'hierarchy',
    question: '모든 대화에서 이름과 메시지의 왼쪽 끝이 일치하는 쪽은?',
    explanation: '가운데 대화의 이름과 메시지가 같은 곳에서 시작해요. 행마다 시작점이 일정하면 눈을 곧게 내려가며 읽을 수 있어요.',
    render: good => screen('chat', good, `
      <span class="uxs-chat-top">대화 ${icon('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6')}</span>
      ${chats.map(([face, title, message, time], index) => `
        <span class="uxs-chat-row">${face}<span>
          <span class="uxs-chat-name">${title}<span>${time}</span></span>
          <span class="uxs-message"${index === 1 ? ' data-diff' : ''}>${message}</span>
        </span></span>`).join('')}`),
  },
  {
    id: 'price', topic: '숫자 정렬', lab: 'hierarchy',
    question: '금액의 같은 자릿수가 세로로 나란히 놓인 쪽은?',
    explanation: '폭이 일정한 숫자를 오른쪽으로 정렬하면 일의 자리끼리, 천의 자리끼리 같은 열에 놓여요.',
    render: good => screen('price', good, `
      <span class="uxs-price-top">${icon('M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2ZM9 9h6m-6 5h4')}주문 내역</span>
      <span class="uxs-prices">
        <span>${charges.map(([name]) => `<span>${name}</span>`).join('')}</span>
        <span data-diff>${charges.map(([, price]) => `<span>${price}원</span>`).join('')}</span>
      </span>
      <span class="uxs-total">결제 금액<span>167,800원</span></span>`),
  },
];
