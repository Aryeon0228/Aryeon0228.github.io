# 기존 홈페이지와 Lab 분석

기준일: 2026-12-01. 홈페이지 코드 기준: `07b7f3b`. 이번 작업에서는 배포 파일을 수정하지 않는다.

## 실제 프로젝트 위치와 구성

주 작업 저장소는 `Documents/Codex/Projects/PenumbraWebsite`다. 대화에 남은 2026-09-15 경로와 구분한다. GitHub Pages용 정적 HTML·CSS·ES module 구조이며 루트 package.json은 없다. 테스트는 `node --test`, 정적 파일 캐시 갱신은 `scripts/update-asset-versions.mjs`로 수행한다.

| 영역 | 확인한 파일·스택 | 재사용 판단 |
|---|---|---|
| 홈페이지 | index.html, home-*.js/mjs/css; 인라인 Three.js r128 장면 | 포트폴리오·교육 입구로 유지. 교육 렌더러와 분리 |
| 공통 Lab UI | penumbra-ui.*, lab-navigation.*, lab-shell.*, lab-kit.css, lab-polish.*, lab-typography.css, lab-interface.css | 글꼴·색상·폼·모바일 패널·접근성 동작 재사용 |
| 3D Lab | vendor/three/build/three.module.js **r160**, addons | 현 버전에 고정한 어댑터부터 개발. 전면 업그레이드는 별도 과제 |
| 재질 | pbr-viewer.mjs, pbr-presets.mjs, pbr-preset-library.mjs, pbr-material-notes.mjs | PBR Lab의 실제 3D 결과 기반 |
| 조명 | lighting-physics.mjs, room-physics.mjs, room-indirect.mjs, room-renderer.mjs | 단위·노출·직접광·간접광 학습 기반 |
| 절차적 표면 | weathering-model/geometry/surface/light/camera.mjs | Material Lab의 마스크·표면 변화 기반 |
| UV | uv-lab.mjs, uv-preview/grid/color-atlas.mjs 등 | 메시·UV·텍셀 밀도 연결 기반 |
| 초점 | focus-optics.mjs, focus-side.mjs, focus-why.mjs | 광학과 카메라 확장 경로 |
| 창문 깊이 | interior-lab.mjs, interior-shaders.mjs, interior-source.mjs | Shader Lab의 ray/좌표 응용 사례 |
| 별도 프로젝트 | GamePalette, prompt-coach, DisneyBRDF | 아래 연계 범위 참고 |

`GamePalette/package.json`은 Next 15.5.10, React 18, TypeScript, Zustand, chroma-js를 선언한다. Color/Composition은 이 프로젝트의 별도 서비스다. `prompt-coach/package.json`은 React 19·Vite 8·TypeScript 6을 선언하며 MCP 연동도 별도다. 이 숫자는 manifest의 선언 버전이며 모든 설치·배포 버전의 검증 결과는 아니다. `DisneyBRDF`에도 조명·재질 실험 원본과 build-site.mjs가 있다. 같은 이름 파일을 무조건 동기화하면 현재 홈페이지 수정분을 덮을 수 있으므로 소유권부터 정해야 한다.

## 기존 학습 콘텐츠와 제안

| 현재 Lab | 실제 확인한 범위 | 새 체계에서의 위치 | 유지·보완 |
|---|---|---|---|
| Material / brdf-viewer.html | MeshPhysicalMaterial; 금속성·거칠기·IOR, 코팅·sheen·박막·투과, HDRI/PMREM, 모델·노멀맵 입력, 재질 설명 | **PBR Lab** 중심 실험 | URL 유지. 명칭 변경은 승인 후. F/D/G·로브·그래프·A/B 동기화 추가 |
| Light | 조도·거리·노출·색순응; 3D 방의 두 화면; 움직이는 점광원과 가림; 1회 확산 반사 추정 | PBR P01/P08/P09/P12 | 독립 진입점 유지, 동일 설명 재작성 대신 연결 |
| UV | FBX/OBJ, 아일랜드, 밀도·늘어짐·픽셀 배분, 2D/3D 대응 | Shader S04/S07 + PBR P10/P13 | 검사 도구를 개념 실험과 연결 |
| Focus | 초점면·조리개·착란원·노출의 교육용 광학 실험 | PBR 카메라 확장 P16 | 독립 유지; 렌더링용 DOF와 물리 모식도 구분 |
| Interior | GLSL 창문 내부 ray-box 기법, 코드 보기, 시점 조작 | Shader S17 Applied Study | 기존 셰이더·원리 설명 재사용 |
| Weathering (비공개 목록) | 먼지·마모·녹·습윤·이끼·흐름, 색상 레이어/흑백 마스크, 조명 핸들, 접촉 위치 규칙 | **Material Lab** 개발 기반 | 홈에 다시 노출하지 않음. 모델과 마스크만 검증 후 이관 |
| Color (외부) | 이미지 팔레트·색 분석·배색/쉐이딩, 별도 Next 앱 | S15/P12 관련 자료 | 기능 복제보다 링크·공통 용어 연결 |
| Composition (외부) | 별도 composition 경로, 배치 학습·세션 저장 코드 | 제작 기초 관련 경로 | 3개 새 Lab에 억지로 편입하지 않음 |
| UI/UX | 게슈탈트·지각 실험, 동적 주제 구성 | 학습 인터페이스 참고 | 독립 유지 |
| Game Feel | 효과 토글과 실시간 반응 | S16/S19 적용 연결 | 독립 유지; 물리 PBR 정확성의 근거로 삼지 않음 |
| Prompt Coach / Diorama | 질문 기반 제작 계획·MCP / 3D 웹 시연 | 제작 계획→응용 사례 | 독립 유지 |
| 3ds Max Scripts | 제작 보조 도구 다운로드 | 제작 지원 | 교육 과정과 별도 유지 |

## 이미 좋은 기반

- 실험 결과를 먼저 보고 조절하는 구조, 한글 중심 설명, 전문 용어 병기.
- 공통 폰트는 IBM Plex Sans/KR와 Mono. 기존 버튼·보조 설명 위계를 새 페이지에도 적용할 수 있다.
- 모바일 `lab-shell.js`는 원래 canvas를 패널로 이동한다. 렌더러를 복제하지 않으므로 모드 전환 상태 보존의 좋은 기반이다.
- `pbr-viewer.mjs:39–40`은 IOR를 재질에 전달하고 반사 강도와 구분한다. 기존 변환식을 그대로 학습 데이터의 물리값으로 오인하지 않아야 한다.
- `room-indirect.mjs`는 유한 패치 기반 1회 확산 반사라는 가정을 명시한다. 실제 전역조명 전체로 소개하지 않는다.
- Weathering은 임의 오염 노이즈뿐 아니라 표면 방향·접촉·재질 차이를 고려한다. 새 마스크 교육에 재사용 가치가 있다.

## 새 교육 체계에 부족한 부분

1. 현재 Material이라는 이름은 ‘PBR 반응 실험’과 ‘절차적 재질 제작’을 구별하지 못한다. 새 PBR/Material 역할 분리를 먼저 합의한다.
2. 공통 메뉴 링크가 HTML 여러 곳에 중복되고 lab-navigation.js가 일부 항목을 동적으로 추가한다. 앞으로 목록은 한 registry에서 생성한다. 기존 페이지를 한 번에 전환하지 않는다.
3. 페이지마다 reset·preset·시점 상태가 독립적이다. Basic/Advanced가 두 렌더러를 각각 생성하지 않게 공통 상태 계약이 필요하다.
4. 현재 재질 뷰어의 반사 끄기는 비교 실험으로는 유용하지만 ‘물리 제약 해제’ 표시가 필요하다. IOR/F0 관계와 엔진 slider의 의미를 구분한다.
5. 재질 뷰어는 ACES·환경 강도·SSAO가 개입한다. F0를 화면 픽셀 밝기로 읽지 않도록 선형 중간값과 표시 결과를 분리한다.
6. pbr-viewer.mjs의 animate는 탭 숨김을 검사하지만 viewport 밖 정지는 별도 검토 대상이다. 매 slider 입력의 material.needsUpdate도 실제 variant 변경과 구분할 여지가 있다.
7. 그림자·조명·재질의 독립 변인 통제가 부족하다. A/B에서 카메라·HDRI·노출을 공유하고 한 변인만 바꾸는 모드를 추가한다.
8. 제목→질문/실험→보조 설명의 3단계는 유지한다. 문서의 14항목을 14개 상단 제목으로 나열하지 않는다.

## UI 검토 범위

코드 구조와 표시 항목은 위 파일에서 확인했다. 기존 Lab 전부를 이번 세션에서 끝까지 사용하거나 모든 브라우저·모바일 기기에서 검증한 것은 아니다. 원본 GLSL 454개는 실행하지 않았다. 화면 점검 기록은 README의 검증 상태에 별도로 남긴다.

학습 모드의 새 기본 배치는 결과 뷰포트 + 현재 질문 하나 + 핵심 조절값, 그 아래 연산 단계·설명·도구별 연결이다. 포트폴리오의 우주 장식은 바깥 shell에 두고, 재질 비교 뷰포트의 조명·배경에는 영향을 주지 않게 한다.

### 화면에서 추가 확인한 사항

2026-12-01 로컬 미리보기 1280×720에서 Material Lab의 실제 황동 구체와 오른쪽 재질/조명/가져오기 탭을 확인했다. Light Lab에서는 광원 비교에서 실내 빛 더하기 탭으로 이동해 두 3D 방과 측정값이 나타남을 확인했다. 이 확인은 화면 구성과 초기 렌더링에 한정한다. 모든 슬라이더·두 화면 시점 동기화·간접광 수치·모바일 동작을 이번에 다시 검증한 것은 아니다.

재질 화면의 금속성 1인 황동에도 IOR 1.500이 함께 표시된다. 일반 비금속 IOR가 금속의 광학 상수처럼 읽힐 수 있으므로, 향후 PBR Lab에서는 현재 모델에 적용되는 값과 적용되지 않는 값을 구분해 표시할 필요가 있다.
