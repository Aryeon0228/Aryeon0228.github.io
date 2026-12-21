// Standalone, noninteractive UI specimens. Only the tested detail changes between choices.
const icon = (paths, size = 24) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const calendar = icon('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2"/>', 21);
const camera = icon('<path d="M3 7h3l2-3h8l2 3h3q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/><path d="M18 10h.1"/>', 25);
const alert = icon('<circle cx="12" cy="12" r="9.5"/><path d="M12 7v6m0 3.5v.1"/>', 20);
const artwork = `<svg class="uxex-cover" aria-hidden="true" viewBox="0 0 100 100">
  <path fill="#fbac99" d="M0 0h100v100H0z"/><circle fill="#ffecb8" cx="65" cy="32" r="18"/>
  <path fill="#c46c94" d="M0 31l16 7 10 11 19-8 19 10 23-11 13-2v62H0z"/>
  <path fill="#6d4f91" d="M0 57l19-7 23 6 20-2 29-6 9 2v50H0z"/>
  <path fill="#e591a5" d="M0 59h100v41H0z"/>
  <path stroke="#ffdfac" stroke-width="2" d="M58 62h13m-16 3h12m-8 4h17m-21 4h11m-7 5h14"/>
  <path fill="#372e61" d="M0 56l24 8 9 7 15 4-12 6 40 4 24-15v30H0z"/>
  <path stroke="#fff4dc" stroke-width="1.7" fill="none" d="m14 22 4 2 4-4m4-5 3 2 4-4"/>
</svg>`;
const previous = icon('<path fill="currentColor" stroke="none" d="M5 4h3v16H5zm14 0L8 12l11 8z"/>', 30);
const heart = icon('<path d="M12 20 4 12a5 5 0 0 1 7-7l1 1 1-1a5 5 0 0 1 7 7Z"/>');
const artPrint = `<svg aria-hidden="true" viewBox="0 0 72 72" width="72" height="72">
  <rect width="72" height="72" rx="10" fill="#f1dcd1"/>
  <g transform="rotate(-11 36 36)"><path fill="#feffed" d="M9 20h54v37H9z"/>
  <path fill="#ec9364" d="M12 23h48v28H12z"/><circle cx="43" cy="34" r="7" fill="#ffe3ab"/>
  <path fill="#8a5261" d="M12 36l10-4 16 11 22-5v13H12z"/><path fill="#423758" d="M12 45l11 2 20-4 17 2v6H12z"/></g>
</svg>`;
const notebook = `<svg aria-hidden="true" viewBox="0 0 72 72" width="72" height="72">
  <rect width="72" height="72" rx="10" fill="#d4e6df"/>
  <g transform="rotate(9 36 36)"><rect x="17" y="13" width="38" height="49" rx="4" fill="#155c61"/>
  <rect x="17" y="10" width="38" height="49" rx="4" fill="#5baca9"/><path d="M22 10v49" stroke="#26736d" stroke-width="2"/>
  <path d="M28 21h20v9H28z" fill="#faf3df"/><path d="M28 42q5-5 10 0t10 0m-20 5q5-5 10 0t10 0" fill="none" stroke="#e4fcf5" stroke-width="2"/></g>
</svg>`;
const bell = icon('<path d="M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0"/>');
const moon = icon('<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z"/>');

export const examples = [
  {
    id: 'form', topic: '오류 안내', lab: 'heuristics',
    question: '어느 쪽이 반납일을 어떻게 고쳐야 할지 알려 주나요?',
    explanation: '선택할 수 있는 가장 이른 날짜를 알려 주면, 사용자가 날짜를 바꿔 가며 대여 조건을 추측할 필요가 없어요.',
    render: good => `<span class="uxex-screen uxex-form">
      <span class="uxex-heading"><span class="uxex-camera">${camera}</span>카메라 대여</span>
      <span class="uxex-dates">
        <span>대여일<span class="uxex-field">5월 16일${calendar}</span></span>
        <span>반납일<span class="uxex-field uxex-invalid">5월 15일${calendar}</span></span>
      </span>
      <span class="uxex-error" data-diff>${alert}${good ? '반납일은 5월 16일부터 선택할 수 있어요.' : '입력한 날짜를 다시 확인해 주세요.'}</span>
    </span>`,
  },
  {
    id: 'music', topic: '아이콘 정렬', lab: 'hierarchy',
    question: '재생 버튼과 양옆 아이콘의 중심이 수평으로 맞는 쪽은 어디인가요?',
    explanation: '다음 곡 아이콘이 아래로 치우치면 한 줄로 놓인 재생 도구의 흐름이 끊겨 보여요.',
    render: good => `<span class="uxex-screen uxex-player">
      <span class="uxex-track">${artwork}<span>After Sunset<span>Evening Coast</span></span>${heart}</span>
      <span class="uxex-timeline"></span><span class="uxex-times"><span>1:24</span><span>3:50</span></span>
      <span class="uxex-transport">
        ${icon('<path d="M3 6h3c6 0 6 12 12 12h3l-3-3m3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3l-3-3m3 3-3 3"/>', 21)}
        ${previous}
        <span class="uxex-play">${icon('<path fill="currentColor" stroke="none" d="M7 4v16l13-8Z"/>', 32)}</span>
        <span data-diff class="uxex-next${good ? '' : ' uxex-low'}">${previous}</span>
        ${icon('<path d="M4 10V8q0-2 2-2h14l-3-3m3 3-3 3m3 5v2q0 2-2 2H4l3-3m-3 3 3 3"/>', 21)}
      </span>
    </span>`,
  },
  {
    id: 'cart', topic: '근접성', lab: 'proximity',
    question: '어느 쪽이 상품명과 가격을 한 묶음으로 읽기 쉬운가요?',
    explanation: '가격을 해당 상품명에 붙이고 다음 상품과는 간격을 두면, 두 가격을 바꿔 읽을 가능성이 줄어요.',
    render: good => `<span class="uxex-screen uxex-cart${good ? '' : ' uxex-loose'}">
      <span class="uxex-heading">장바구니<span class="uxex-count">2</span></span>
      <span class="uxex-item">${artPrint}<span>노을 엽서 세트<span data-diff>8,000원</span></span></span>
      <span class="uxex-item">${notebook}<span>파도 노트<span data-diff>12,000원</span></span></span>
    </span>`,
  },
  {
    id: 'switch', topic: '상태 표시', lab: 'similarity',
    question: '색 없이도 두 스위치의 상태를 구별할 수 있는 쪽은 어디인가요?',
    explanation: '켜진 스위치는 손잡이가 오른쪽, 꺼진 스위치는 왼쪽에 있어요. 위치로도 상태를 전달하면 색에만 의존하지 않아도 돼요.',
    render: good => `<span class="uxex-screen uxex-settings">
      <span class="uxex-heading">알림 설정</span>
      <span class="uxex-setting">${bell}예약 알림<span class="uxex-toggle uxex-on"></span></span>
      <span class="uxex-setting">${moon}야간 알림<span data-diff class="uxex-toggle${good ? '' : ' uxex-stuck'}"></span></span>
    </span>`,
  },
];
