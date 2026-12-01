# Interactive Graphics Education Lab — 분석·설계 검토본

2026-12-01 · 기존 홈페이지 `07b7f3b` 기준

> **이 문서는 개발 전 분석 스냅샷이다.** 이후 사용자가 설계를 승인해 첫 Noise & Mask 프로토타입을 구현했다. 최신 변경·검증·잔여 작업은 [구현 진행](PROGRESS.md)을 참고한다.

**Shader Lab은 생성 원리, PBR Lab은 빛과 표면 반응, Material Lab은 재질 제작을 맡는 구성을 권한다.** 기존 기능을 버리지 않고 연결한다. 현재 Material Lab의 기능은 PBR Lab으로 이어가고, 숨겨 둔 Weathering의 마스크·표면 코드는 새 Material Lab의 기반으로 검토한다.

요청한 15개 항목을 아래 문서와 데이터로 정리했다. 기존 홈페이지·랩의 실행 파일은 변경하지 않았고, 새 페이지나 프로토타입도 구현하지 않았다. 커밋·푸시하지 않은 검토본이다.

## 핵심 발견

1. 참고 저장소는 요청 당시 307개에서 **454개**로 늘었다. 분석 기준은 `eedc89ba80088e3037cd4b8c739bc658a9e850db`다. 34개 collection, 보조 파일까지 GLSL 479개다.
2. 454개가 모두 바로 실행하는 fragment shader는 아니다. standalone 357개, 공통 renderer가 필요한 scene 50개, host가 필요한 함수 모듈 47개다.
3. 현재 재질 랩은 실제 Three.js PBR 렌더링을 사용한다. 조명 랩에도 조도·노출·공유 시점과 1회 간접광 근사 기반이 있어 다시 만들 필요가 없다.
4. 원본 ‘구리 녹청’은 RGB 결과를 만드는 연구 사례다. 이를 PBR 재질 제작으로 가르치려면 구리/녹청 마스크와 표면 채널을 별도로 구성해야 한다.
5. 교육 개념은 Shader 19묶음, PBR 16묶음, Material 22묶음으로 제안한다. 57개 묶음을 57개 긴 페이지로 고정하는 것은 아니다. 짧은 실험을 공유하고 사례가 해당 단계로 연결된다.

## 먼저 읽을 문서

| 문서 | 내용 |
|---|---|
| [기존 Lab 분석](01-existing-labs.md) | 실제 프로젝트 위치, 기술 스택, 재사용·보완·유지 제안 |
| [교육 체계](02-curriculum.md) | 세 Lab의 전체 범위, 수준·선수 관계, 추천 경로 |
| [설명 모드·데이터·도구](03-learning-and-data.md) | Basic/Advanced, 텍스처 의미, Unity/Unreal/Designer 연결 |
| [프로토타입·검증·결정](04-prototypes-and-validation.md) | A/B/C 구성, 기술 제약, 완료 기준, 논의할 사항 |
| [인벤토리 조사 방식](05-inventory-method.md) | 전수 목록과 의미·실행 검토의 차이, 상태 관리 |
| [전체 사례 목록](STUDY-INDEX.md) | 454개 원본·개념 후보·검토 상태 |
| [출처와 라이선스](SOURCES.md) | 고정 commit, 공식 문서, 확인 범위·미확인 항목 |

## 현재 진행 상태 — 완료율을 섞지 않는다

| 항목 | 상태 |
|---|---|
| 기존 파일·기술 구조 조사 | 주요 대상 조사, 별도 앱은 연계 범위만 확인 |
| 기존 화면 확인 | Material/Light 초기 화면과 실내 탭 확인; 전체 기능·모바일 회귀 검증 아님 |
| 원본 파일 인벤토리·정적 추출 | **454/454** |
| 개념 연결 후보·계획 실험 ID | **454/454**, 연결 후보 5,986개; 확정 교육 연결 수 아님 |
| 개별 파일 집중 검토 | **3/454**, 공통 host까지 완전 검증 아님 |
| 원본 전체 의미·동작 검증 | **미완료** |
| 원본 GPU 실행·프리뷰 대조 | **0/454** |
| 새 인터랙티브 교육 실험 | **0/454**, 개발 전 설계 단계 |
| 도구별 실제 재현 | 미실시 |
| 교육 체계 | 검토용 초안 작성 |
| 자료 정합성 검사 | 454개 고유 ID, 57개 개념, 개념/실험 연결, 선수 관계 순환, 크레딧 항목, 문서 링크 검사 통과 |

**Phase 1 전체 분석 완료로 표시하지 않는다.** 자동 추출은 의미 검증을 대신하지 않는다. Phase 2 초안은 전수 정적 조사와 기존 구현을 바탕으로 만들었으며, 남은 의미·시각 검토에 따라 사례 연결과 난도는 달라질 수 있다. 새 구현으로 넘어가기 전 이 구분과 주요 설계 방향부터 검토한다.

## 요청 항목별 위치

| 요청 | 결과 위치 | 상태/주요 범위 |
|---|---|---|
| 1. 기존 홈페이지·Lab | 01 | 보존/통합/확장 구분 |
| 2. 기술·파일 구조 | 01 | 정적 ES module, Three 버전, 별도 앱 소유권 |
| 3. 전체 인벤토리·현황 | 05 + STUDY-INDEX + data | 전수 정적 목록, 의미·실행 검토 잔여 명시 |
| 4. Shader 교육 분류 | 02 S01–S19 | 수학·좌표·패턴·noise·mask·SDF·합성·시간·고급 |
| 5. 모든 사례→개념 | data/study-concept-map.csv | 전수 **후보** 연결; 파일별 근거 링크 |
| 6. PBR 커리큘럼 | 02 P01–P16 | 물리·전도체·BRDF·microfacet·IBL·표면·색·확장 |
| 7. Material 커리큘럼 | 02 M01–M22 | 재질별 제작과 변화·적층 |
| 8. 데이터 분류 | 03 | A–E, 역할·범위/단위·공간·생성·오류 |
| 9. Basic/Advanced | 03 | 동일 상태·결과 공유, 설명/노출 제어만 변경 |
| 10. 도구 연계 | 03 + SOURCES | GLSL/HLSL·Unity·Unreal·Designer, 비동등·버전 |
| 11. 세 Lab 연결 | 02 | 재사용 개념과 Applied Study/Challenge |
| 12. 기존 콘텐츠 처리 | 01 | Light/UV/Focus/Color/Interior 연결, 기타 유지 |
| 13. 프로토타입 | 04 | Noise & Mask → Conductor & Dielectric → Copper Patina |
| 14. 제약·검증 | 04 + 05 | 수치/화면/기기/설명/라이선스 별도 |
| 15. 논의할 결정 | 04 마지막 표 | 이름·홈 배치·툴 버전·공개 범위·소스 소유권 |

## 이어서 작업할 때

- 원 요청: [REQUEST.md](REQUEST.md).
- 사람이 읽을 목록: [STUDY-INDEX.md](STUDY-INDEX.md).
- 상세 데이터: [shader-studies.json](data/shader-studies.json), [concepts.json](data/concepts.json), [experiments.json](data/experiments.json).
- 수치 현황: [coverage.json](data/coverage.json).
- 집중 검토: [manual-reviews.json](data/manual-reviews.json).
- 원본은 임시 로컬 checkout `/tmp/penumbra-glsl-audit-20261201`에 있다. 임시 폴더가 사라지면 원격 저장소를 위 커밋으로 다시 준비한다. 영구 자료는 이 docs 폴더다.
- `scripts/build_inventory.py`는 원본에서 목록을 재생성한다. 수동 검토는 manual-reviews.json에 남긴다. 자동 산출 파일을 직접 고치면 다음 실행에서 사라진다.
- 스크립트 검사는 `python3 docs/graphics-education/scripts/validate_inventory.py`. 앱 기능 테스트가 아니다.
- 배포 화면/메뉴/URL 변경은 아직 하지 않는다. 기존 Material Lab의 이름과 수업용 도구 버전을 검토한 뒤 개발한다.

우선 합의할 권장안은 **기존 Material→PBR 역할 정리, 홈페이지의 평평한 Lab 목록 유지, A→B→C 순서로 첫 구현 검증**이다. Unity/Unreal/Designer 버전은 사용 중인 수업 환경을 확인한 뒤 고정한다.
