# 출처·확인 범위

확인일 2026-12-01. ‘공식 문서 확인’과 ‘이 프로젝트에서 실제 실행 검증’을 구분한다. 웹 문서는 갱신될 수 있어 실제 adapter 제작 때 제품 버전과 문서 스냅샷을 함께 고정해야 한다.

## 참고 셰이더 저장소

- 저장소: [gokayfem/glsl-studies](https://github.com/gokayfem/glsl-studies)
- 분석 커밋: `eedc89ba80088e3037cd4b8c739bc658a9e850db`
- [고정 README](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/README.md): 454개라고 명시. 이 커밋의 git tree에서 번호가 붙은 연구 파일 454개를 대조했다. 웹 캐시의 367/424 등과 혼용하지 않는다.
- [LICENSE](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/LICENSE): MIT, Copyright 2026 Gökay Aydoğan. 원문은 [upstream-license.txt](data/upstream-license.txt)에 보존했다.
- [개별 크레딧](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/credit.md): 파일별 항목을 인벤토리에 연결했다.
- [외부 코드 고지](https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/THIRD_PARTY_NOTICES.md): Hoskins hash, Hill ACES fit, Narkowicz curve, Quilez distance/blend 등 별도 고지를 확인했다. 원저자의 모든 연결 자료까지 독립적으로 권리 검증한 것은 아니다.

저장소 README는 코드·문서·프리뷰를 MIT 범위로 안내한다. 코드나 상당 부분을 복제/수정 배포하면 필요한 저작권·허락 고지를 유지한다. 개별 외부 코드에는 해당 고지도 함께 보존한다. 설명에 출처 링크 하나를 붙이는 것만으로 라이선스 고지를 대체하지 않는다. Jimenez noise 등 참조 출처는 원문 조건 추가 확인 대상이다. 외부 무드보드·영상·이미지는 저장소 라이선스가 자동 적용된다고 보지 않는다.

이번 결과물에는 원본 GLSL나 프리뷰 파일을 배포용으로 복사하지 않았다. 인벤토리에 함수 서명·호출 이름·일부 상수 선언·출처 설명과 크레딧 발췌가 포함되어 있어 MIT 고지 원문을 함께 둔다. 후속 구현에서는 원본 차용과 독립 구현을 각 파일에 명시한다.

## 이론과 구현 문서

| 출처 | 이번에 확인한 범위 | 적용·제한 |
|---|---|---|
| [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) | v2.0.1 문서의 material/MR 규격 | Base Color·metallic/roughness와 채널 저장 기준. 모든 엔진의 공통 texture packing 규약은 아님 |
| [PBRT 4 Reflection Models](https://pbr-book.org/4ed/Reflection_Models) | 모델 분류 및 연결 장 | 물리 모델의 기준 문헌. 책 전체를 검토했다는 뜻은 아님 |
| [PBRT Dielectric BSDF](https://pbr-book.org/4ed/Reflection_Models/Dielectric_BSDF) | 비전도체 반사·굴절 식 설명 | IOR/각도와 Fresnel의 전제 확인 |
| [PBRT Conductor BRDF](https://pbr-book.org/4ed/Reflection_Models/Conductor_BRDF) | 복소 IOR 전도체 반사 설명 | 금속에 비금속 IOR 식을 그대로 쓰지 않는 근거 |
| [PBRT Microfacet](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory) | 미세면 분포·거칠기 이론 | 교육 모식도/수학 모델/실제 표면 구분 |
| [Filament PBR](https://google.github.io/filament/main/filament.html) | materials/lighting 구조와 실시간 근사 설명 | D/F/G·energy compensation·IBL·확장 재질 설계 참고. 현재 Three 구현과 동일하다고 가정하지 않음 |
| [Disney Physically Based Shading](https://www.disneyanimation.com/publications/physically-based-shading-at-disney/) | 공식 논문 소개·서지 정보 | 2012 Burley 논문 참고 후보. PDF 전체 검토·식 구현 검증은 미실시 |
| [Unity Shader Graph Custom Function](https://docs.unity3d.com/Packages/com.unity.shadergraph@17.0/manual/Custom-Function-Node.html) | 17.0 문서, metadata 17.0.4, String/File/precision 방식 | HLSL adapter 설계. 실제 Unity 프로젝트 실행 미검증 |
| [Unity URP Lit](https://docs.unity.com/en-us/engine/6000.0/manual/materials-and-shaders/built-in/shaders-in-universalrp/reference/lit-shader) | 공식 페이지와 버전 경로 | URP 대응 참고. HDRP를 같은 설정으로 취급하지 않음 |
| [Unreal PBR Materials](https://dev.epicgames.com/documentation/en-us/unreal-engine/physically-based-materials-in-unreal-engine) | BaseColor/Roughness/Metallic/Specular 설명 | 표준 입력 의미. 수업용 Unreal 버전 아직 미정 |
| [Unreal Custom Expressions](https://dev.epicgames.com/documentation/en-us/unreal-engine/custom-material-expressions-in-unreal-engine) | HLSL·입출력·include·최적화 유의점 | 도구 연결 설계. 노드/셰이더 실제 컴파일 미검증 |
| [Designer Pixel Processor](https://experienceleague.adobe.com/en/docs/substance-3d-designer/using/substance-graphs/nodes-reference-for-substance-graphs/atomic-nodes/pixel-processor) | 2026-11-13 갱신, Function Graph와 픽셀 위치/샘플 처리 | 이미지 생성/데이터 베이크 연결. 전체 광선 렌더러의 동등 실행을 뜻하지 않음 |
| [WebGL 2 specification](https://registry.khronos.org/webgl/specs/latest/2.0/) | 현재 편집 초안과 GLES3 기반 규격 | 문서가 editor draft임을 유의. 실제 브라우저 기능 검사는 별도 |

Adobe의 예전 helpx 경로는 정상 열람되지 않아 현재 Experience League 공식 문서로 대체했다. Real-Time Rendering, Adobe PBR Guide 등 추가 문헌은 추천 후보일 뿐 이번 검토 근거로 계산하지 않았다.

## 검토 재현

프로젝트 기준 커밋 `07b7f3b`, 원본 분석 커밋은 위 SHA다. 원본 checkout을 같은 커밋으로 준비한 뒤 아래 스크립트를 실행한다. sparse checkout이라면 모든 GLSL·README·credit 파일이 있어야 한다.

```sh
python3 docs/graphics-education/scripts/build_inventory.py /path/to/glsl-studies
python3 docs/graphics-education/scripts/validate_inventory.py
```

첫 명령은 원본을 읽고 인벤토리 문서만 갱신한다. 원본 셰이더를 실행하거나 앱을 배포하지 않는다. 두 번째 명령은 자료 간 연결·누락·중복·상태 정합성만 검사하며 셰이더의 정확성 테스트가 아니다.
