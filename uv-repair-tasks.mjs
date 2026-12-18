// The feedback and illustrations read the same computed quantities.
export const tasks = [
  {
    tab:'모카', title:'모카가 납작해졌어요',
    goal:'가로는 그대로 두고, 정사각형 체커가 보이도록 세로 UV 범위를 맞춰 보세요.',
    start:160, control:'세로 UV 범위', range:[70,180,5], unit:'%',
    success:'같은 높이에서 읽는 V 범위를 줄이니 모카가 길어졌어요. 체커가 정사각형일 때 원래 비율로 보여요.',
    assess(v) {
      const height = 100/v;
      return {height,pass:height===1,result:'세로 '+Math.round(height*100)+'%',
        hint:height<1 ? '체커가 위아래로 눌렸어요. V 범위를 조금 줄여 보세요.' : '체커가 길어졌어요. V 범위를 다시 늘려 보세요.'};
    },
  },
  {
    tab:'우유팩', title:'우유팩 글씨가 뒤집혔어요',
    goal:'딸기 꼭지가 위를 향하고 MILK를 왼쪽부터 읽을 수 있게 라벨을 고쳐 보세요.',
    start:0, control:'라벨 변형', choices:['그대로','U 반전','V 반전','180° 회전'],
    success:'U 방향을 뒤집어 좌우가 돌아왔어요. 글씨나 문양이 있는 면은 미러링할 때 방향을 확인하세요.',
    assess(v) {
      const [x,y] = [[-1,1],[1,1],[-1,-1],[1,-1]][v];
      return {x,y,pass:x===1&&y===1,result:y<0 ? '위아래 반전' : x<0 ? '좌우 반전' : '바른 방향',
        hint:y<0?'딸기 꼭지가 아래로 내려갔어요. 가로 방향만 바꿔 보세요.':'라벨이 거울처럼 보여요. 어느 좌표가 가로를 뜻할까요?'};
    },
  },
  {
    tab:'손잡이', title:'손잡이의 무늬만 흐릿해요',
    goal:'가방 몸체는 20 cm에 128 px을 써요. 너비 10 cm인 손잡이에도 같은 밀도로 픽셀을 배정하세요.',
    start:16, control:'손잡이에 배정할 폭', range:[8,96,8], unit:' px',
    success:'64 px을 10 cm로 나누면 몸체와 같은 6.4 px/cm예요. 부위별로 보이는 디테일을 비슷하게 맞췄어요.',
    assess(v) {
      const density = v/10;
      return {density,pixels:v,pass:density===128/20,result:density.toFixed(1)+' px/cm',
        hint:density<6.4?'같은 길이에 들어가는 픽셀이 몸체보다 적어요. 너비에 비례해 배정해 보세요.':'몸체보다 촘촘해요. 손잡이는 몸체 너비의 절반이에요.'};
    },
  },
  {
    tab:'색 번짐', title:'딸기우유에 민트색이 묻어요',
    goal:'두 색을 빈칸에 똑같이 확장했어요. 흰 테두리 속 다섯 칸의 평균에 민트가 섞이지 않게 최소 간격을 찾아보세요.',
    start:0, control:'조각 사이 간격', range:[0,8,2], unit:' px',
    success:'간격 4 px을 반씩 채워 분홍 쪽에 2 px이 더 생겼어요. 이 실험은 가로 5칸 평균을 써요. 실제 여백은 필터와 밉맵 조건에 따라 달라집니다.',
    assess(v) {
      const reach = 2, padding = v/2;
      const ratio = Math.max(0,reach-padding)/(2*reach+1);
      return {padding,ratio,pass:padding===reach,result:'민트 '+Math.round(ratio*100)+'%',
        hint:ratio>0?'마지막 분홍 칸에서 오른쪽으로 두 칸까지 색을 읽어요. 여백을 늘려 보세요.':'색이 깨끗해졌어요. 간격을 더 줄여도 분홍색이 유지될까요?'};
    },
  },
  {
    tab:'극점', title:'북극 근처의 별이 홀쭉해요',
    goal:'북위 75°에서 작은 별의 가로와 세로 비율이 가장 잘 유지되는 UV를 고르세요.',
    start:0, control:'표면 펼치기', choices:['위경도 지도','북극 중심 원판','원통 등적도법'],
    success:'북극을 중심으로 편 원판은 극점 근처의 비율을 잘 보존해요. 극점에서 멀어질수록 오차가 커져요.',
    assess(v) {
      // Differential east/north map scales at 75°N. A texture mark seen on
      // the surface is compressed by their ratio in the opposite direction.
      const theta = Math.PI/12, r = Math.sin(theta);
      const width = [r, r/theta, r*r][v];
      return {width,pass:width>.95,result:'가로 '+Math.round(width*100)+'%',
        hint:v===0?'경선 사이 거리는 극점에 가까워질수록 짧아져요. 극점을 중심으로 펼쳐 보세요.':'면적이 같아도 모양이 달라질 수 있어요. 북극 가까운 곳에서 비율을 보존하는 방법을 찾아보세요.'};
    },
  },
  {
    tab:'배치', title:'두 조각이 겹쳐 있어요',
    goal:'한 칸은 1 px이에요. 별을 옮겨 조각 사이에 2 px 이상, 타일 가장자리에는 1 px 이상 남기세요.',
    start:4, control:'별 조각의 왼쪽 경계', range:[3,10,1], unit:' px',
    success:'두 조각 사이와 타일 테두리에 여백을 남겼어요. 겹침을 풀고 테두리와의 거리도 살피는 게 중요해요.',
    assess(x) {
      const size = 6, gap = x-(1+size), border = 16-(x+size);
      return {x,size,gap,border,pass:gap>=2&&border>=1,result:gap<0 ? '겹침 '+(-gap)+' px':'간격 '+gap+' px',
        hint:gap<0?'노란 별이 왼쪽 조각을 덮고 있어요. 오른쪽으로 옮겨 보세요.':gap<2?'두 조각 사이에 빈칸을 두 칸 남겨 주세요.':'별 조각이 타일 끝에 닿았어요. 왼쪽으로 한 칸 옮겨 보세요.'};
    },
  },
];
