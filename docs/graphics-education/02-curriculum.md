# 교육 체계 설계안

문서 전체는 검토용이다. 아래 ID는 유지 가능한 개념 묶음이며 현재 완성된 수업 목록이 아니다. 각 묶음은 여러 짧은 실험을 가질 수 있다. 난이도와 Basic/Advanced는 별개다.

## 학습 수준

| 수준 | 선수 역량 | 학습에서 확인할 일 |
|---|---|---|
| L1 Beginner | 이미지·숫자 비교 | 조절 전 결과를 예상하고 관찰한 차이를 말한다 |
| L2 Intermediate | 좌표·재질 제작 경험 | 중간 출력과 결과의 인과를 설명하고 다른 예에 적용한다 |
| L3 Advanced | 벡터·셰이더 기초 | 구현·성능·근사 차이를 설명하고 재현한다 |
| L4 Expert | 미적분·렌더링 이론 | 가정·오차·수치 안정성을 분석하고 기준 모델과 검증한다 |

수준 표시는 학습 목표 기준이다. 복잡한 셰이더가 있다고 관찰 실험까지 L4로 만들지 않는다. 예를 들어 체적광 관찰은 Basic으로 제공하되 수치 적분 구현은 L4로 표시한다.

## Shader Lab — 생성 원리

| ID | 영역·범위 | 수준 | 선수 | 조절·관찰 목표 |
|---|---|---|---|---|
| S01 | 스칼라·벡터, 크기·정규화, dot/cross | L1→2 | 없음 | 방향 화살표와 수치·색 결과를 동기화 |
| S02 | abs/min/max/clamp, step/smoothstep, lerp/mix, remap, gradient | L1 | S01 | 함수 그래프와 2D 출력; 경계·범위가 바뀌는 이유 |
| S03 | 삼각·지수·로그·power | L1→2 | S02 | 진폭·주기·위상·지수와 그래프 |
| S04 | UV·화면·object/world/view/tangent 좌표, 단위 | L1→2 | S01 | 같은 점을 서로 다른 좌표로 표시 |
| S05 | 이동·회전·크기·대칭·반전·극좌표 | L2 | S03/S04 | 원본 격자와 변환 격자를 비교 |
| S06 | floor/ceil/fract/mod, tiling·domain repetition | L1→2 | S02/S04 | 셀 ID와 셀 내부 좌표 분리 |
| S07 | UV distortion·domain warping·비선형 변형 | L2 | S05/S06/S08 | 좌표가 움직인 것과 색이 변한 것 구별 |
| S08 | random/hash, white/value/gradient/Perlin/Simplex noise | L2 | S02/S04/S06 | 보간 전 격자·격자 값·연속 출력; 알고리즘 이름 검증 |
| S09 | fBm, octave/frequency/amplitude/lacunarity/gain, turbulence/ridged | L2→3 | S08 | 각 옥타브와 합산·정규화; detail과 aliasing |
| S10 | Worley/Voronoi, cellular·불규칙 셀 | L2 | S01/S06/S08 | seed, 최근접 거리, 경계, 셀 ID 분리 |
| S11 | binary/grayscale/gradient/noise 마스크, threshold·반전·합성·경계 | L1→2 | S02/S08 | 선택/가중치 데이터임을 확인; coverage와 threshold 구별 |
| S12 | 방향·높이·position·curvature·AO 마스크 | L2→3 | S04/S11/P10 | UV만으로 얻는 값과 메시/베이크 입력 구별 |
| S13 | 도형·SDF/UDF, union/intersection/subtraction/smooth union, outline | L2→3 | S01/S02/S04 | signed distance→0 경계→모양→외곽선 |
| S14 | 도함수·AA·pixel footprint | L3 | S02/S13 | 경계 확대·해상도·subpixel 변화 비교 |
| S15 | RGB/HSV/HSL·ramp/palette, add/multiply/screen/overlay/alpha | L1→3 | S02/P12 | 색 데이터/비색 데이터, 선형/sRGB 합성 차이 |
| S16 | time·phase·scroll/flow/pulse/ripple/morph·시간 noise·loop | L2 | S03/S05/S08 | 같은 공간의 시간 변화와 루프 연결점 |
| S17 | ray casting/raymarching, procedural geometry | L3 | S04/S13/S14 | ray의 발걸음·거리 오차·surface hit; 진짜 SDF와 distance bound 구별 |
| S18 | volume·fractal·optical/screen-space 복합 기법 | L3→4 | S09/S17/P03 | 밀도와 투과·산란의 관계; 근사와 물리식 구분 |
| S19 | stripe/grid/checker/brick/hex/radial/spiral/wave, 복합 패턴·VFX | L1→3 | S05/S06/S11/S16 | 결과 모양별 검색; 공통 연산 모듈을 조합 |

원본의 모든 알고리즘을 위 이름으로 확정하지 않는다. 특히 noise라는 함수명이 Perlin이라는 증거는 아니다. 인벤토리의 S08 연결은 우선 후보이며 실제 보간·gradient·lattice 정의를 읽어 확정한다. 저장소에서 검증되지 않은 이론은 ‘교육 확장’으로 표시한다. 각 개념의 `confirmed_source_coverage`는 검토 전에는 비워 둔다.

## PBR Lab — 빛과 표면 반응

| ID | 범위 | 수준·선수 | 실험/정확성 기준 |
|---|---|---|---|
| P01 | 파장·색, 입사/반사, radiance/irradiance, 조도·거리·에너지 | L1→3; S01 | Light Lab 재사용. W 계열과 lm/lx 계열 구분 |
| P02 | 반사 법칙, Snell, IOR, 굴절·전반사 | L1→3; S01/P01 | 입사/관찰 방향·법선 표시, 임계각 비교 |
| P03 | 흡수·투과·표면/내부 산란·Beer–Lambert | L2→4; P01/P02 | 두께·파장·밀도, 표면색과 감쇠 구별 |
| P04 | Fresnel·F0·grazing, 정확식/Schlick | L2→4; P02 | 그래프/3D 동기화. 외부 매질 IOR 포함 |
| P05 | conductor/dielectric, 자유전자·복소 IOR, MR Base Color 역할 | L2→3; P03/P04 | 흰/유색 광원, 플라스틱/구리/철, 도장·녹·먼지 비교 |
| P06 | microfacet·roughness, NDF GGX/Beckmann, D/F/G, masking/shadowing | L2→4; P04 | 단면·로브·3D 동기화; roughness는 단순 밝기가 아님 |
| P07 | BRDF, Lambert/Phong/Blinn-Phong/Cook–Torrance, BSDF/BTDF/BSSRDF | L2→4; P01/P04/P06 | 구성 항 보기, 에너지 보존/손실/보상·multiple scattering, 비교용 항 제거 표시 |
| P08 | direct/indirect/ambient, point/directional/area, inverse square | L1→3; P01 | 조명·거리·법선 변화와 측정면; bloom과 조도 분리 |
| P09 | IBL/HDRI, irradiance·prefilter·BRDF LUT·split-sum·probe | L2→3; P06/P08 | 직접광/환경광만 보기; 경로추적과 실시간 근사의 차이 |
| P10 | vertex/surface normal, TBN·tangent/object normal, bump | L2→3; S04 | 법선 화살표·최종 음영; normal은 geometry가 아님 |
| P11 | height/parallax/displacement/tessellation | L2→3; P10/S13 | 실루엣·자기 가림·시차·비용 비교 |
| P12 | linear/sRGB/gamma, HDR/exposure/tone mapping/color management | L1→3; S02 | 선형값·display값 병렬; Color/Light 연결 |
| P13 | 텍스처 색 공간·압축·정밀도, MR/SG workflow, packing | L2→3; P05/P10/P12 | 데이터 역할별 import 설정·손실; 엔진/파이프라인 버전 명시 |
| P14 | clearcoat/transmission/refraction/thin/thickness/SSS/film/iridescence | L3→4; P03/P04/P07 | 단일층의 한계와 다층 근사·분산·박막 구별 |
| P15 | anisotropy/direction, sheen·fabric·hair, specular AA | L3→4; P06/P10 | 방향성 로브, 계층적 표면·filament 근사 |
| P16 | 카메라·노출·DOF·초점 | L1→3; P01/P12 | Focus Lab 확장 연결. 렌더러의 blur를 물리 정확식으로 오인하지 않음 |

P04의 비흡수성 매질 정상 입사 관계는 `F0=((n2−n1)/(n2+n1))²`. 공기→IOR 1.5에서 약 0.04다. 금속은 복소 IOR 또는 측정 반사 데이터가 필요하므로 이 식을 그대로 적용하지 않는다. P05의 표준 MR 모델에서 금속의 Base Color는 specular 쪽에, 비금속의 Base Color는 diffuse 쪽에 쓰인다. ‘비금속 반사는 무조건 흰색’이라는 문구는 사용하지 않는다. [PBRT conductor/dielectric와 Khronos 재질 정의](SOURCES.md).

## Material Lab — 제작 적용

공통 순서: 관찰 → 특징 분해 → 좌표/스케일 → 패턴/노이즈 → 마스크 → 채널 생성 → 혼합 → 조명 검증 → 도구별 구현. 비교 대상은 결과 RGB만이 아니라 생성 데이터다.

| ID | 제작 대상 | 핵심 실험·연결 | 권장 수준 |
|---|---|---|---|
| M01 | 목재 | 방향성·나이테·절단면; S05/S07/S09, P10/P13 | L2 |
| M02 | 석재 | 입자·층리·침식; S09/S10/S13, P10/P11 | L2 |
| M03 | 벽돌 | 셀·줄눈·모서리; S06/S11/S13 | L1→2 |
| M04 | 콘크리트 | 골재·공극·오염; S09/S10/S12 | L2 |
| M05 | 흙 | 입도·층·습윤; S09/S11, P03/P06 | L2 |
| M06 | 모래 | 입자와 넓은 dune 분리; S09/S14, P06 | L2 |
| M07 | 철 | 금속 반사·표면방향·녹층; P05/P06/S12 | L2 |
| M08 | 구리 | 구리/녹청 분리; S07/S09/S11/P05 | L2→3 |
| M09 | 금 | 유색 반사와 거칠기; P04/P05/P06 | L2 |
| M10 | 은 | 반사색·표면과 환경광 구분; P05/P09 | L2 |
| M11 | 알루미늄 | 산화막·브러시 방향; P05/P14/P15 | L2→3 |
| M12 | 플라스틱 | 비금속 반사·미세 흠집·마모; P05/P06/P10 | L2 |
| M13 | 고무 | 작은 반사와 넓은 로브·표면변형; P05/P06 | L2 |
| M14 | 도장 표면 | 도막/프라이머/기재·박리/노출마스크; S12/P14 | L2→3 |
| M15 | 직물 | 짜임/섬유/보풀·sheen/anisotropy; S06/S14/P15 | L3 |
| M16 | 가죽 | 셀·주름·코팅; S10/S13/P14 | L2→3 |
| M17 | 유리 | 표면 반사·두께·투과·흡수; P02/P03/P14 | L3 |
| M18 | 물 | 파동·법선·굴절·흡수; S16/P02/P03 | L3 |
| M19 | 얼음 | 기포·균열·산란; S09/S13/P03/P14 | L3 |
| M20 | 세라믹 | 몸체/유약·crazing·광택; S10/P14 | L2→3 |
| M21 | 유기물 | 잎·피부·이끼·균류를 별 실험으로 분리; P03/P15 | L3→4 |
| M22 | 변화·적층 공통 | 녹/산화/녹청·먼지/오염/물때·습윤·긁힘/마모/모서리 손상·균열/침식·이끼/유기물 성장·재질 혼합 | L2→3 |

M22는 모든 재질을 같은 오염 함수로 처리하는 강좌가 아니다. 원인(수분·접촉·기재·노출), 필요한 데이터(UV/법선/높이/베이크), 시각적 근사를 각각 기록한다. 복합 효과는 여러 실험 ID를 연결하며 원래 소스 하나당 최소 한 Applied Study를 유지한다.

## 연결 구조

```mermaid
flowchart LR
 S[Shader Lab · 생성 원리] --> M[Material Lab · 제작 적용]
 P[PBR Lab · 빛과 표면] --> M
 UV[기존 UV Lab] --> S
 L[기존 Light Lab] --> P
 C[기존 Color Lab] --> S
 C --> P
 F[기존 Focus Lab] --> P
 S --> A[454개 Applied Study 계획]
 P --> A
 A --> M
 M --> Q[Challenge · 조건 바꿔 재제작]
```

하나의 개념에는 하나의 원본 설명을 둔다. 사례 페이지는 설명을 복제하지 않고 개념의 해당 연산 단계로 연결한다. 원본은 Applied Study, 새 제작 과제는 Challenge로 구분한다. 454개의 실행 계획 ID를 만들었으나 작동하는 실험은 아직 0개다.

## 추천 경로

| 목표 | 순서 |
|---|---|
| 입문 | S01→S02→S04→S06→S11→P01→P05→M03 |
| 게임 배경 | S04→S05→S09→S12→P10→P13→M01/M02/M04→M22 |
| 텍스처·재질 | S08→S09→S10→S11→P05→P06→P13→M08/M14 |
| VFX | S03→S05→S07→S15→S16→S19→S18 |
| TA | S04→S13→S14→S17→P06→P09→P10/P13 |
| 셰이더 프로그래밍 | S01→S04→S08→S13→S17→P07→P09→P14 |
| 연구 | P01→P03→P04→P06→P07→P14/P15→S18 |

추천 경로는 선수 학습 DAG의 대체물이 아니다. 필요하면 곁가지 선수 개념을 펼쳐볼 수 있고, 경로마다 같은 콘텐츠를 재작성하지 않는다.
