# 전체 인벤토리와 분석 상태

## 범위 고정

`gokayfem/glsl-studies`의 `eedc89ba80088e3037cd4b8c739bc658a9e850db`를 조사했다. 기존 요청의 307개보다 늘어난 **454개 연구 사례**, 34개 collection이다. 보조/예제/검사 파일을 포함한 GLSL은 479개다. 454개 프리뷰 경로가 git tree에 있으나 이번에 전부 열어 대조하지 않았다.

| 유형 | 수 | 의미 |
|---|---:|---|
| standalone fragment | 357 | 자체 main이 있는 파일. host uniform과 WebGL2 문맥은 여전히 필요 |
| scene module | 50 | interfaces 10, volumes 40. 별도 renderer/transport에 장면 정의 제공 |
| function module | 47 | sculpt 28, materials 19. host·공통 함수와 연결 필요 |
| helper/example/check | 25 | 공통 함수·조립 renderer·검사; 454개에 중복 합산하지 않음 |

## 파일별 조사 항목

[shader-studies.json](data/shader-studies.json)은 모든 사례에 고유 ID, 경로, 원본 링크/commit/SHA-256, README 제목, 소스 첫 설명, 프리뷰 경로, 함수 정의/인수/행 번호/호출, 지역 호출 그래프, 수학 연산, uniform, 구조체 입력, 상수, texture 입력, 반복문, 의존 파일 조립안, 렌더 유형을 기록한다.

교육 필드는 주/보조 개념 후보, 권장 난도·선수 개념, 중간 출력 후보, 도구 대응 상태, 응용 경로, 계획 실험 ID, 라이선스·파일별 크레딧, 검토/실행/교육 상태를 분리했다. 알고리즘·시각적 특징은 검증 전에는 원본 설명 또는 후보로 표시한다.

읽기 쉬운 전체 목록은 [STUDY-INDEX](STUDY-INDEX.md), 표 계산용은 [CSV](data/shader-studies.csv), 사례↔개념 연결은 [study-concept-map.csv](data/study-concept-map.csv)다. [experiments.json](data/experiments.json)은 454개 계획 실험 ID이며 완성된 화면 목록이 아니다.

## 분석의 깊이와 한계

- **전수 정적 조사:** 454개, 총 192,035줄을 스크립트로 읽었다. 함수 본문 범위·호출·기본 연산·입력과 의존 조립 단서를 추출했다.
- **집중 소스 검토:** copper runoff, half-filled tumbler, backlit cumulus 세 사례의 개별 파일을 읽고 관찰 내용을 [manual-reviews.json](data/manual-reviews.json)에 기록했다. 공통 host까지 전부 의미 검증한 것은 아니다.
- **전수 의미 검토:** 미완료. 함수명의 noise/mix/trace가 특정 알고리즘·색 합성·정확한 raymarch를 증명하지 않는다. collection별 재질 연결도 교육 배치 제안이지 실제 소재 판정이 아니다.
- **프리뷰 시각 대조·브라우저 실행:** 원본 454개 모두 미실시.
- **새 교육 실험:** 구현 0개. 현재 요청이 설계까지이므로 제작하지 않았다.

분석기를 GLSL parser·preprocessor·compiler처럼 취급하지 않는다. 오버로드 함수 이름 합침, 전처리 분기, 외부 함수 호출, 미분이 실행되는 제어 흐름은 추가 검토가 필요하다. `external_call_candidates`에는 built-in/생성자도 남을 수 있다. `constant_declarations`는 안전한 UI 제어값 목록이 아니다. 원본 소스에서 상수로 쓰였다고 무조건 slider로 노출하지 않는다.

출처별 크레딧은 저장소 고지를 확인했지만 외부 링크 전체의 원저자 조건까지 별도 검증하지 않았다. 현재 자료로 ‘454개 분석·라이선스·실행 검증 완료’라고 발표하면 안 된다.

## 연결 확정 절차

1. 원본 함수/의존성에서 실제 데이터 흐름을 추적한다.
2. 핵심 알고리즘, 좌표 공간, 입력·출력, 근사 조건을 기록한다.
3. 원본 프리뷰와 실행 결과를 대조한다. 화면 유사성과 수학 정확성은 따로 검사한다.
4. 후보 개념을 확정하거나 삭제한다. 원본에 없는 확장은 별도 표시한다.
5. 중간 출력과 파라미터를 설계하고 설명·툴 연결을 검증한다.
6. 실제 인터랙티브 실험·설명·출처·검증까지 통과한 사례만 complete로 바꾼다.

모든 사례에 일단 개념과 계획 실험이 연결됐다는 것은 누락 방지 장치다. 의미 검증이나 학습 콘텐츠 완성률을 대신하지 않는다. 저장소가 갱신되면 SHA/추가·삭제 파일을 비교하고 기존 ID의 이력과 새 분석 기준을 함께 남긴다.
