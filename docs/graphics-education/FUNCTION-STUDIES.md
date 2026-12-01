# 함수 모듈 47개 연결 기록

기준 커밋: `eedc89ba80088e3037cd4b8c739bc658a9e850db`.

39개는 호출 계약을 확인하는 진단 출력이며 원본 프리뷰를 재현한 최종 재질이 아니다. 8개는 원본에 포함된 예제 렌더러를 연결했다. 완전한 의미 검토·엔진 이식 완료와 구분한다.

## 깃털 · materials-01-feather

중심 축과 깃가지를 함께 평가한 거리장입니다. 두 번째 출력은 갈라짐 마스크입니다.

단면 위치를 바꾸면 얇은 깃판이 사라지는지 확인하세요.

- 출력: `r.d` / `r.split`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/01_feather.glsl)

## 브로케이드 직물 · materials-02-brocade

바탕 직조 위에 무늬용 실을 얹습니다. 높이와 무늬 마스크를 따로 봅니다. 높이는 표시할 때만 10배 확대합니다.

높은 곳이 모두 무늬 영역인지 두 출력을 비교하세요.

- 출력: `r.h*10.` / `r.motif`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/02_brocade.glsl)

## 젤리 틀 · materials-04-jelly

홈이 있는 틀과 처짐을 조합한 형상 단면입니다. 투과·굴절 렌더링은 이 화면에 포함하지 않습니다.

단면 높이를 바꾸며 틀의 홈이 끊기지 않고 이어지는지 보세요.

- 출력: `r.d` / `r.flute`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/04_jelly.glsl)

## 감귤 단면 · materials-05-citrus

방사형 과육 조각과 껍질을 구분하고 작은 과즙 주머니의 높이를 더합니다. 높이는 표시할 때만 10배 확대합니다.

과육 마스크와 높이를 바꿔 보며 경계와 세부를 구분하세요.

- 출력: `r.h*10.` / `r.flesh`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/05_citrus.glsl)

## 얇은 막의 간섭색 · materials-06-thinfilm

가로축은 막 두께 40–1000nm, 세로축은 입사각 코사인 0.02–1입니다. RGB 반사율을 직접 표시합니다.

두께가 증가할 때 색이 단순히 밝아지는 대신 반복해 바뀌는지 보세요.

- 출력: `r` / `dot(r,vec3(.2126,.7152,.0722))`
- 화면: `diagnostic-color`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/06_thinfilm.glsl)

## 목재 단면 · materials-07-endgrain

성장 고리의 위상과 열린 도관 마스크를 표시합니다. 고리마다 같은 색을 칠한 텍스처가 아닙니다.

고리 경계와 큰 도관이 모인 위치를 비교하세요.

- 출력: `r.phase` / `r.pore`
- 화면: `diagnostic-mask`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/07_endgrain.glsl)

## 자성 유체 봉우리 · materials-08-ferrofluid

임계 자기장 위에서 생기는 봉우리의 절차적 근사입니다. 실제 유체 시간 적분은 아닙니다.

높이 분포와 봉우리 끝 마스크가 같은 위치에 놓이는지 보세요.

- 출력: `r.h` / `r.tip`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/08_ferrofluid.glsl)

## 서리 결정 · materials-09-frost

육각 가지와 곁가지를 선분 거리로 조합합니다. 두 번째 출력은 가지 차수를 나눈 값입니다.

큰 가지와 곁가지의 방향이 어떻게 반복되는지 보세요.

- 출력: `r.d` / `r.order/3.`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/09_frost.glsl)

## 오팔 색 변화 · materials-10-opal

고정된 시선·광원에서 미세 영역의 반사색을 평가합니다. 출력은 원석 전체의 조명 결과가 아닙니다.

색 영역의 경계와 브래그 반사 기여를 비교하세요.

- 출력: `r.color` / `r.bragg`
- 화면: `diagnostic-color`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/10_opal.glsl)

## 종이 벌집 · materials-11-honeycomb

종이 띠를 벌린 벽의 단면입니다. 접착된 이중 벽은 별도 마스크로 나옵니다.

빈 공간과 종이 벽, 접착부를 구분해 보세요.

- 출력: `r.d` / `r.glue`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/11_honeycomb.glsl)

## 해초 리본 · materials-12-kelp

얇은 리본의 굽힘과 가장자리 주름, 잎맥을 평가합니다. 색과 투과는 별도 함수입니다.

단면 위치를 조금씩 옮겨 리본의 굴곡을 확인하세요.

- 출력: `r.d` / `r.vein`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/12_kelp.glsl)

## 산호 가지 · materials-13-coral

분기한 가지를 거리장으로 묶고 표면 폴립 정보를 따로 반환합니다.

단면에서 가지의 합쳐지는 부분을 확인하세요.

- 출력: `r.d` / `r.polyp`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/13_coral.glsl)

## 흘러내린 왁스 · materials-14-wax

기둥·녹은 가장자리·흘러내린 왁스를 조합합니다. 불꽃과 투과광은 제외한 단면입니다.

몸체와 물방울처럼 굳은 부분이 어떻게 이어지는지 보세요.

- 출력: `r.d` / `r.drip`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/14_wax.glsl)

## 가죽 결 · materials-15-leather

연속된 가죽 표면에 작은 굴곡과 모공을 더합니다. 균열 마스크와는 다릅니다. 높이는 표시할 때만 50배 확대합니다.

모공이 높이의 골 전체를 차지하는지 비교하세요.

- 출력: `r.h*50.` / `r.follicle`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/15_leather.glsl)

## 다육식물 잎 배열 · materials-16-rosette

나이와 회전각에 따라 잎의 크기·기울기가 달라지는 배열입니다.

단면 위치를 올리면 어린 잎과 오래된 잎 중 무엇이 남는지 보세요.

- 출력: `r.d` / `r.age`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/16_rosette.glsl)

## 나선으로 쌓인 줄 · materials-17-coiling

이어진 줄이 겹쳐 쌓이는 형상과 접촉 영역을 계산합니다. 흐르는 액체 해석은 아닙니다.

접촉 마스크가 줄의 모든 면에 나타나는지 비교하세요.

- 출력: `r.d` / `r.contact`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/17_coiling.glsl)

## 이슬 단면 · materials-18-dew

접촉 반경과 각도를 받는 물방울 형상입니다. 여기서는 렌즈·굴절 효과 없이 단면만 봅니다.

바닥과 닿는 부분의 폭과 곡률을 살펴보세요.

- 출력: `r.d` / `r.rim`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/18_dew.glsl)

## 다마스커스 층 · materials-19-damascus

변형된 금속 층을 절단하고 서로 다른 부식 깊이를 부여합니다. 높이는 표시할 때만 1000배 확대합니다.

높이와 합금 구분 마스크가 어떻게 대응하는지 보세요.

- 출력: `r.h*1000.` / `r.alloy`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/19_damascus.glsl)

## 버섯 주름 · materials-20-gills

갓 아래 방사형 주름과 짧은 보조 주름을 거리장으로 만듭니다.

단면 위치에 따라 갓과 주름이 분리되어 보이는 이유를 살펴보세요.

- 출력: `r.d` / `r.gill`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/materials/lib/20_gills.glsl)

## 계단식 지형 · sculpt-01-terrace

연속 높이를 층으로 나누고 경사면·둑·층간 변화를 더합니다.

높이의 밝기 변화가 급한 부분과 경사면 마스크를 비교하세요.

- 출력: `r.h` / `r.riser`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/01_terrace.glsl)

## 표면 연마 · sculpt-02-polish

사인파로 만든 요철을 평면으로 연마합니다. 표시 높이는 10배 확대하며 남은 표면과 연마면을 구분합니다.

연마면 마스크 안의 높이가 평평한지 확인하세요.

- 출력: `r.h*10.` / `r.land`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/02_polish.glsl)

## 충돌 구덩이 · sculpt-03-crater

파인 중심·솟은 가장자리·바깥 분출물을 합성합니다.

파인 부분과 솟은 테두리가 단순 원형 마스크와 어떻게 다른지 보세요.

- 출력: `r.h` / `r.rim`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/03_crater.glsl)

## 마른 진흙 · sculpt-04-mudcrack

큰 균열에서 작은 균열로 나누고 판 가장자리를 들어 올립니다.

높이와 균열 마스크를 번갈아 보며 판과 틈을 구분하세요.

- 출력: `r.h` / `r.crack`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/04_mudcrack.glsl)

## 망치 자국 · sculpt-05-hammered

여러 망치 면의 겹침에서 더 깊이 누른 면이 남습니다. 정규화한 구 방향을 입력합니다.

서로 겹친 자국의 경계를 살펴보세요.

- 출력: `r.h` / `r.struck`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/05_hammered.glsl)

## 겹친 비늘 · sculpt-06-scales

앞줄이 뒷줄의 뿌리를 덮는 높이 구조를 만듭니다.

겹침 마스크가 비늘 중심이 아닌 어느 부분에 생기는지 보세요.

- 출력: `r.h` / `r.overlap`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/06_scales.glsl)

## 미끄럼 방지 무늬 · sculpt-07-knurl

교차하는 압인으로 산과 골을 만들고 윗면의 평평한 부분을 구분합니다.

산의 꼭대기와 경사면을 비교하세요.

- 출력: `r.h` / `r.crest`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/07_knurl.glsl)

## 패널 분할 · sculpt-08-panels

격자를 재귀적으로 나누고 틈·패널 높이·체결부를 더합니다. 높이는 표시할 때만 40배 확대합니다.

패널 크기가 달라도 틈의 폭이 어떻게 유지되는지 보세요.

- 출력: `r.h*40.` / `r.seam`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/08_panels.glsl)

## 암석 지층 · sculpt-09-strata

기울고 휘어진 층마다 돌출량을 달리하고 절리를 더합니다.

층을 따라 이어지는 변화와 가로지르는 절리를 구분하세요.

- 출력: `r.push` / `r.joint`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/09_strata.glsl)

## 직조 · sculpt-10-weave

격자 교차점의 규칙으로 경사와 위사 중 위에 오는 실을 고릅니다.

교차점마다 실의 높낮이가 어떻게 바뀌는지 보세요.

- 출력: `r.h` / `r.warp`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/10_weave.glsl)

## 점토 쌓기 · sculpt-11-claystrips

방향을 가진 스트로크의 시작·몸통·끝을 합성해 점토를 쌓습니다.

스트로크 끝과 중간의 높이를 비교하세요.

- 출력: `r.h` / `r.cover`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/11_claystrips.glsl)

## 평면 노이즈 · sculpt-12-facetnoise

격자 꼭짓점 사이를 평면으로 이어 매끈한 노이즈와 다른 꺾임을 만듭니다.

밝기가 연속이어도 기울기가 바뀌는 경계를 찾아보세요.

- 출력: `r.h` / `r.crease`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/12_facetnoise.glsl)

## 돌 모서리 깨짐 · sculpt-13-chiseledge

모서리 가까이에 평면적인 파손을 더하고 면의 가공 흔적과 구분합니다.

단면을 모서리 가까이 옮겨 깨진 부분을 살펴보세요.

- 출력: `r.d` / `r.chip`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/13_chiseledge.glsl)

## 평면으로 깎기 · sculpt-14-trimfacet

기존 구의 거리장에 평면 절삭을 교차시킵니다. 재료를 더하는 연산이 아닙니다.

원래 둥근 경계에서 잘려 나간 부분을 찾아보세요.

- 출력: `r.d` / `r.cut`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/14_trimfacet.glsl)

## 파편 분할 · sculpt-15-fracture

셀로 나눈 조각의 변환을 역으로 적용한 뒤 원래 형상을 평가합니다.

외곽 표면과 새로 생긴 파단면을 비교하세요.

- 출력: `r.d` / `r.wall`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/15_fracture.glsl)

## 그어진 홈 · sculpt-16-damgroove

선분을 따라 압력이 변하는 홈을 파고 가장자리의 밀린 부분을 만듭니다. 높이는 표시할 때만 8배 확대합니다.

선의 양 끝에서 홈이 어떻게 가늘어지는지 보세요.

- 출력: `r.h*8.` / `r.groove`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/16_damgroove.glsl)

## 용접 비드 · sculpt-17-weldbead

두 면이 만나는 이음부에 둥근 용접층과 진행 방향의 물결을 만듭니다.

단면 위치를 움직여 비드의 반복을 확인하세요.

- 출력: `r.d` / `r.bead`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/17_weldbead.glsl)

## 도장층 벗겨짐 · sculpt-18-peellayer

노출량에 따라 두 도장층이 깨지고 아래 부식층이 드러납니다.

단면 높이와 노출 방향에 따라 남는 층을 비교하세요.

- 출력: `r.d` / `r.rust`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/18_peellayer.glsl)

## 내부 채움 · sculpt-19-gyroidinfill

외벽과 내부 채움을 출력층 단위로 구성합니다. 두 번째 출력은 부품 구분값입니다.

단면에서 겉벽과 내부 패턴을 구분해 보세요.

- 출력: `r.d` / `float(r.part)/4.`
- 화면: `diagnostic-distance`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/19_gyroidinfill.glsl)

## 천 주름 · sculpt-20-wrinkle

압축 방향에 따라 길게 이어지는 주름을 높이로 만듭니다.

주름 방향과 압축량이 높은 영역을 비교하세요.

- 출력: `r.h` / `r.compression`
- 화면: `diagnostic-height`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/20_wrinkle.glsl)

## 모서리 다듬기 · sculpt-21-edge-finish

두 면의 거리와 법선 각도로 모따기 또는 둥근 마감을 만듭니다.

시선을 낮추고 평평한 모따기와 둥근 필렛의 반사를 비교하세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/21_edge_finish.glsl)

## 국소 평면 깎기 · sculpt-22-local-scrape

유한한 도구 범위 안에서만 표면을 평면으로 깎습니다.

깎인 면과 도구가 닿지 않은 면의 연결을 살펴보세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/22_local_scrape.glsl)

## 단면을 가진 음각 · sculpt-23-profile-engrave

경로에서의 거리와 도구 단면으로 홈을 팝니다.

V자·둥근 바닥·평평한 바닥의 홈을 비교하세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/23_profile_engrave.glsl)

## 윤곽으로 찍기 · sculpt-24-outline-stamp

닫힌 윤곽의 부호로 양각과 음각을 만듭니다.

글자 안쪽의 구멍이 막히지 않았는지 확인하세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/24_outline_stamp.glsl)

## 단차가 있는 포켓 · sculpt-25-stepped-pocket

윤곽 안쪽에 얕은 받침과 깊은 바닥을 따로 만듭니다.

낮은 시점에서 받침과 바닥의 깊이를 구분하세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/25_stepped_pocket.glsl)

## 맞춤 상감 · sculpt-26-fitted-inlay

하나의 윤곽으로 바탕의 홈과 삽입물을 만들고 틈을 지정합니다.

바탕과 삽입물의 경계·높이·간격을 살펴보세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/26_fitted_inlay.glsl)

## 집어 올린 주름 · sculpt-27-pinch-crease

가로 좌표를 되매핑하고 능선 높이를 더합니다.

아래쪽 결이 주름 안으로 함께 휘는지 살펴보세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/27_pinch_crease.glsl)

## 방향을 가진 파내기 · sculpt-28-scallop-gouge

구간의 진입과 이탈 깊이를 조절하며 둥근 도구로 깎습니다.

스트로크 시작과 끝에서 깊이가 어떻게 바뀌는지 보세요.

- 출력: `원본 예제의 RGB 조명 결과` / `원본 예제의 낮은 시점`
- 화면: `upstream-scene`
- [원본 소스](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/sculpt/lib/28_scallop_gouge.glsl)
