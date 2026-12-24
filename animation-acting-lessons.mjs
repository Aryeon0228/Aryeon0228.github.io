import { comparisonFrame, firstBeat } from './animation-beats.mjs?v=3092428d0f92';
import { fps } from './animation-drive.mjs?v=3f08ff2f065d';

const eyes = ['AnimSchool · 시선 이동', 'https://blog.animschool.edu/2022/08/31/animating-the-eye-dart/'];
const turn = ['Character Turn Tips · 고개 돌리기', 'https://iwanttobeananimator.wordpress.com/2020/04/08/character-turn-tips/'];
const face = ['CLIP STUDIO TIPS · 표정과 눈 깜빡임', 'https://tips.clip-studio.com/ko-kr/articles/10706'];
const acting = [
  {
    id:'gaze', title:'시선과 고개', term:'Eye Lead',
    anchor:'고개', part:'눈동자', shift:-8, span:6,
    question:'고개를 돌리기 전에 별을 발견한 순간이 보이나요?',
    description:'눈동자를 먼저 움직이면 몸을 돌리려는 의도가 미리 보입니다. 순서를 바꿔 고개를 돌린 뒤에야 별을 발견하는 듯한 인상과 비교해 보세요.',
    related:'blink', sources:[turn,eyes]
  },
  {
    id:'blink', title:'눈 깜빡임과 시선', term:'Blink Timing',
    anchor:'시선', part:'눈 깜빡임', shift:-5, span:5,
    question:'시선이 바뀌는 순간을 눈꺼풀로 가릴 수 있나요?',
    description:'눈을 감았다 뜨는 사이에 시선을 옮겨 보세요. 눈동자가 움직이는 과정이 보일 때와 눈을 뜨자마자 다른 곳을 볼 때, 어느 쪽이 더 머뭇거리는 듯한가요?',
    related:'brows', sources:[face,turn]
  },
  {
    id:'brows', title:'두 눈썹의 시간차', term:'Brow Offset',
    anchor:'왼쪽 눈썹', part:'오른쪽 눈썹', shift:10, span:14,
    question:'한쪽 눈썹이 먼저 올라가면 어떤 표정이 스쳐 가나요?',
    description:'화면 왼쪽과 오른쪽 눈썹이 같은 높이에 도착합니다. 두 눈썹이 올라가는 사이에 잠깐 나타나는 비대칭이 의심이나 호기심으로 읽히는지 살펴보세요.',
    related:'reaction', sources:[['AnimSchool · 눈썹 연기','https://blog.animschool.edu/2018/09/20/the-basics-of-bangin-brows/'],face]
  },
  {
    id:'turn', title:'시선과 고개, 어깨', term:'Overlapping Action',
    anchor:'시선', part:'어깨', shift:16, span:24,
    question:'어느 부위가 몸을 돌리는 동작을 이끄나요?',
    description:'시선과 어깨 사이에 고개가 움직이기 시작합니다. 어깨를 늦추면 눈이 먼저 별을 찾고, 앞당기면 몸이 돌아가는 도중에 시선이 별에 닿습니다.',
    related:'balance', sources:[eyes,['Animation Mentor · 동작 다듬기','https://www.animationmentor.com/blog/tutorial-how-to-polish-your-animation/']]
  },
  {
    id:'grip', title:'손잡이 쥐기', term:'Finger Overlap',
    anchor:'검지', part:'새끼손가락', shift:14, span:14,
    question:'손가락을 하나씩 감을 때와 한꺼번에 쥘 때 힘이 어떻게 달라 보이나요?',
    description:'검지와 새끼손가락 사이에 중지와 약지가 차례로 접힙니다. 시간차를 반대로 주고 어느 손가락부터 손잡이에 닿는지 살펴보세요.',
    related:'balance', sources:[['Animation Mentor · 손동작','https://www.animationmentor.com/blog/tutorial-how-to-animate-hand-gestures/']]
  },
  {
    id:'balance', title:'발을 들기 전 체중 이동', term:'Weight Shift',
    anchor:'발 들기', part:'체중 이동', shift:-16, span:20,
    question:'한쪽 발이 바닥에서 떨어질 때 몸통은 어디에 있나요?',
    description:'몸을 지지하는 발 쪽으로 먼저 옮겨 보세요. 보조선을 켜면 몸통 아래의 점과 발이 바닥에 닿는 범위를 비교할 수 있습니다. 발을 내릴 때는 순서가 반대입니다.',
    related:'breath', sources:[['Animation Mentor · 체중 이동과 방향 전환','https://www.animationmentor.com/blog/animate-a-character-turnaround/']]
  },
  {
    id:'breath', title:'숨 쉴 때의 어깨', term:'Breathing',
    anchor:'가슴', part:'어깨', shift:12, span:46,
    question:'가슴이 먼저 부풀고 어깨가 따라오면 호흡이 어떻게 느껴지나요?',
    description:'들숨에는 가슴이 천천히 부풀고 날숨에는 조금 더 빨리 내려갑니다. 어깨의 시작 시점을 옮겨 편안한 호흡과 긴장한 호흡을 표현해 보세요.',
    related:'turn', sources:[['AnimSchool · 호흡 연기','https://blog.animschool.edu/2024/11/15/breathing-life-into-your-animation/']]
  },
  {
    id:'reaction', title:'감정이 드러나는 순간', term:'Thought and Reaction',
    anchor:'고개', part:'표정', shift:-12, span:14,
    question:'별을 보기 전에 이미 무언가를 눈치챈 것 같나요?',
    description:'같은 방향으로 고개를 돌리며 눈썹과 입 모양이 바뀝니다. 표정이 먼저 바뀔 때와 별을 바라본 뒤 반응할 때를 비교하고, 호기심과 경계심을 번갈아 살펴보세요.',
    related:'gaze', sources:[face,['Animation Mentor · 감정과 눈 깜빡임','https://www.animationmentor.com/blog/blink-for-a-reason-acting-advice-from-ilm-lead-animator-shawn-kelly/']]
  }
];

const mix = {
  id:'acting-mix', title:'연기 타이밍 조합', term:'Acting Timing',
  group:'acting', combined:true, freeze:firstBeat / fps,
  question:'별을 먼저 발견한 순간과 몸을 돌리는 순간을 어떻게 나눌까요?',
  description:'눈동자가 별을 향한 뒤에 눈을 깜빡이고, 고개와 어깨가 차례로 따라오게 해 보세요. 이번에는 어깨부터 돌려 보세요. 어느 쪽이 더 급하게 반응하는 것처럼 보이나요?',
  related:'turn', sources:[eyes,turn,face]
};

export const actingChapter = {
  id:'acting', title:'캐릭터 연기 팁',
  lessons:[mix, ...acting.map(item => ({
    ...item, group:'acting', combined:false, freeze:comparisonFrame(item,item.shift) / fps
  }))]
};
