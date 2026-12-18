// One practical decision per topic. Answers are stored only on this device.
export const questions = [
  {
    topic: '반사색', lesson: 'color',
    ask: '흰 조명 아래에서 빨간 플라스틱의 몸통은 빨간데, 반짝이는 점은 왜 거의 흰색일까요?',
    choices: ['빨간 안료가 흰빛을 만들어서', '안료에 닿기 전에 경계에서 반사된 빛이라서', '거칠기가 색을 모두 지워서'], key: 1,
    why: '보통의 플라스틱 표면은 가시광선의 여러 파장을 비슷한 비율로 반사해요. 안으로 들어갔다가 나온 빛은 안료 때문에 색이 달라져요. 조명을 푸른빛으로 바꿔 표면 반사만 보세요.'
  },
  {
    topic: '환경 반사', lesson: 'energy',
    ask: '매끈한 구에 비친 창문 모양을 확인하려고 해요. 재질을 유지하면서 무엇을 바꿔야 할까요?',
    choices: ['조명에 주변 공간의 정보를 더해요', '구의 기본 색상에 창문을 그려요', '금속성을 무조건 1로 올려요'], key: 0,
    why: '광원에서 직접 오는 빛도 주변 공간에서 오는 빛도 표면에 반사돼요. 시점을 옮길 때 창문이 무늬처럼 붙어 있지 않고 구 위에서 움직이는지 확인하세요.'
  },
  {
    topic: '에너지 보존', lesson: 'energy',
    ask: '빛 100 중 12가 표면에서 반사되고, 28이 흡수되고, 40이 반대편으로 나갔어요. 나머지가 모두 확산 반사된다면 그 양은 얼마일까요?',
    choices: ['60', '48', '20'], key: 2,
    why: '100에서 12, 28, 40을 차례로 빼면 20이 남아요. 반대편으로 흩어져 나온 빛도 이미 투과한 40에 들어 있으니 두 번 세지 않아요.'
  },
  {
    topic: '선형 색공간', lesson: 'linear',
    ask: '흰색의 절반에 해당하는 빛을 내는 회색을 만들려면 8비트 sRGB에서 어느 값이 가장 가까울까요?',
    choices: ['64', '128', '188'], key: 2,
    why: '선형값 0.5를 sRGB로 바꾸면 약 187.52가 돼요. 128은 선형으로 약 0.216이에요. 흑백 무늬에 두 회색을 번갈아 놓아 보세요.'
  },
  {
    topic: '프레넬', lesson: 'fresnel',
    ask: '공기 중의 매끈한 유리에 비친 풍경이 바닥 가까이 시선을 낮추자 더 강하게 보여요. 어떤 값이 바뀌었을까요?',
    choices: ['입사각에 따른 반사율', '유리의 정면 반사율 F₀', '유리의 금속성'], key: 0,
    why: '각도는 표면의 법선에서 재요. 굴절률 1.5인 매끈한 유리의 F₀는 약 4%예요. 같은 경계라도 빛이 표면을 스치듯 닿으면 반사율이 100%에 가까워져요.'
  },
  {
    topic: '금속과 파장', lesson: 'fresnel',
    ask: '같은 흰빛에서 깨끗한 구리의 반사가 은보다 붉게 보여요. 어느 설명이 맞을까요?',
    choices: ['구리 속의 빨간 안료가 빛을 확산해요', '구리는 파란빛보다 붉은빛을 더 많이 반사해요', '구리는 은보다 항상 거칠어요'], key: 1,
    why: '금속마다 파장에 따른 굴절률과 소광 계수가 달라요. 구리와 은을 고르고 파란빛의 반사율을 비교하세요. 두꺼운 금속에서는 내부에서 돌아오는 확산 반사가 거의 없어요.'
  },
  {
    topic: '맵 불러오기', lesson: 'linear',
    ask: '거칠기 맵의 중간 회색이 엔진에서 0.22로 읽혀 예상보다 반짝여요. 가장 먼저 확인할 설정은 무엇일까요?',
    choices: ['조명의 색온도', '거칠기 맵의 sRGB 색상 변환', '카메라의 노출'], key: 1,
    why: '거칠기 128은 255로 나눈 약 0.502를 그대로 써야 해요. 색상처럼 sRGB 변환을 거치면 약 0.216이 돼요. 데이터 맵으로 읽고 거칠기와 매끄러움 중 어느 규칙인지 확인하세요.'
  },
  {
    topic: '무광 표면', lesson: 'finish',
    ask: '청바지 원단에서 또렷한 반짝임이 잘 안 보여요. 어떻게 표현할까요?',
    choices: ['거칠기를 높여 넓게 퍼지는 표면 반사를 남겨요', '표면 반사를 전부 지워요', '빛나는 무늬를 기본 색상에 그려요'], key: 0,
    why: '무광 직물도 표면에서 빛을 반사해요. 미세한 면들이 빛을 여러 방향으로 보내서 보통 하이라이트의 중심은 낮아지고 폭은 넓어집니다. 섬유 특유의 결은 추가 모델로 다듬을 수 있어요.'
  },
  {
    topic: '표면의 층', lesson: 'surface',
    ask: '철판에 불투명한 일반 페인트를 칠했고, 일부가 벗겨져 맨 철이 보여요. 두 영역의 금속성은 어떻게 정할까요?',
    choices: ['둘 다 1', '둘 다 0.5', '페인트는 0, 맨 철은 1'], key: 2,
    why: '빛이 닿는 불투명한 층을 기준으로 골라요. 두 재질이 한 픽셀에 걸치면 중간값이 나올 수 있어요. 맑은 코팅이라면 그 아래층까지 보이므로 둘의 반사를 함께 고려해요.'
  },
  {
    topic: '알베도', lesson: 'surface',
    ask: '야외에서 찍은 표면을 실내에 놓았더니 파란빛, 밝은 얼룩, 진한 홈 그림자가 그대로 남았어요. 다른 환경에서도 쓰려면 어떻게 할까요?',
    choices: ['실내 조명도 항상 파랗게 만들어요', '조명색과 반짝임을 걷어 내고 차폐를 별도 맵으로 나눠요', '기본 색상을 전체적으로 어둡게 해요'], key: 1,
    why: '촬영 때 생긴 그림자와 색 번짐을 걷어 내고 표면 고유의 무늬와 얼룩은 남겨요. 새 조명 아래에서 반사가 제자리에 붙거나 홈이 두 번 어두워지지 않는지 살펴보세요.'
  },
];

const storageKey = 'penumbra-pbr-review-v1';
export function readReview(saved) {
  const answers = questions.map((q, i) => {
    const pick = saved?.answers?.[i];
    return Number.isInteger(pick) && pick >= 0 && pick < q.choices.length ? pick : null;
  });
  const index = Number.isInteger(saved?.index) && saved.index >= 0 && saved.index < questions.length ? saved.index : 0;
  return { answers, index, done: saved?.done === true && !answers.includes(null) };
}

export function reviewStats(answers) {
  const missed = [], pending = [];
  questions.forEach(({key}, i) => {
    if (answers[i] === null) pending.push(i);
    else if (answers[i] !== key) missed.push(i);
  });
  return { missed, pending, score: questions.length - missed.length - pending.length };
}

let initialized = false;
export function drawReview() {
  if (initialized) return;
  initialized = true;
  const el = name => document.getElementById('review-' + name);
  const unavailable = () => { el('storage').textContent = '지금은 이 페이지를 열어 둔 동안에만 기록을 보관해요.'; };
  let state = readReview();
  try { state = readReview(JSON.parse(localStorage.getItem(storageKey))); } catch { unavailable(); }
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { unavailable(); }
  };
  const button = (text, call) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = text;
    node.addEventListener('click', call);
    return node;
  };
  function show(index, done = false) {
    state.index = index;
    state.done = done;
    save();
    render();
    el('prompt').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  const list = questions.map((q, i) => {
    const item = button(q.topic, () => show(i));
    item.append(document.createElement('span'));
    return item;
  });
  el('list').append(...list);
  function render(answered = false) {
    const {index, answers, done} = state;
    const {score, missed, pending} = reviewStats(answers);
    const total = questions.length;
    const q = questions[index], selected = answers[index];
    el('topic').textContent = done ? '복습 결과' : q.topic;
    el('count').textContent = done ? '정답 ' + score + ' / ' + total : (index+1) + ' / ' + total;
    el('progress').max = total;
    el('progress').value = total - pending.length;
    list.forEach((item, i) => {
      if (i === index && !done) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
      item.lastElementChild.textContent = answers[i] === null ? '미풀이' : answers[i] === questions[i].key ? '정답' : '다시 보기';
    });
    el('choices').hidden = done;
    el('actions').hidden = !done && selected === null;
    el('return').hidden = done;
    if (done) {
      el('prompt').textContent = missed.length ? missed.length + '문제를 다시 살펴볼까요?' : '열 가지 상황을 모두 풀었어요.';
      el('feedback').textContent = missed.length ? missed.map(i=>questions[i].topic).join(' · ') + '에서 헷갈린 부분만 다시 풀 수 있어요.' : '이제 자유 실험에서 한 가지 재질을 골라 보세요. 조명을 바꾸기 전에 반짝임이 어떻게 달라질지 예상해 보세요.';
      el('next').textContent = missed.length ? '틀린 문제만 다시 풀기' : '자유 실험 열기 →';
      return;
    }
    el('prompt').textContent = q.ask;
    if (!answered) {
      el('choices').replaceChildren(...q.choices.map((text,i) => button(text, () => {
        if (state.answers[index] !== null) return;
        state.answers[index] = i;
        save();
        render(true);
      })));
    }
    [...el('choices').children].forEach((item,i) => {
      if (selected === null) return;
      item.setAttribute('aria-disabled','true');
      item.tabIndex = i === selected ? 0 : -1;
      const marking = i === q.key ? '정답' : i === selected ? '내 답' : '';
      if (marking) {
        item.dataset.outcome = i === q.key ? 'correct' : 'missed';
        const mark = document.createElement('span');
        mark.textContent = marking;
        item.append(mark);
      }
    });
    el('feedback').textContent = selected === null ? '' : (selected === q.key ? '맞았어요. ' : '정답은 ' + ['첫','두','세'][q.key] + ' 번째예요. ') + q.why;
    el('return').href = '#' + q.lesson;
    el('return').textContent = document.querySelector('.pbr-nav a[href="#'+q.lesson+'"]').textContent + ' 실험 다시 보기';
    el('next').textContent = pending.length ? '다음 문제 →' : '결과 보기 →';
  }
  el('next').addEventListener('click', () => {
    const {missed,pending} = reviewStats(state.answers);
    if (state.done) {
      if (!missed.length) { location.hash = 'studio'; return; }
      for (const i of missed) state.answers[i] = null;
      show(missed[0]);
    } else if (!pending.length) show(state.index,true);
    else show(pending.find(i=>i>state.index) ?? pending[0]);
  });
  el('reset').addEventListener('click', () => { state = readReview(); show(0); });
  render();
}
