# Interactive Graphics Education Lab
## 실시간 3D 그래픽스 교육 플랫폼 구축 프로젝트

## 1. 프로젝트 배경

나는 17년 경력의 3D 배경 그래픽 아티스트이자 아트디렉터이며, 대학에서 게임 그래픽 및 AI 콘텐츠 제작 관련 과목을 가르치고 있다.

현재 운영 중인 개인 홈페이지에 그래픽스 교육용 인터랙티브 Lab을 구축하고자 한다.

기존 작업 세션에서 해당 프로젝트의 방향을 논의하였으나, 세션 접근이 불가능해져 새로운 세션에서 작업을 이어가고자 한다.

기존 홈페이지 및 로컬 프로젝트에 이미 구현된 Lab이 있을 수 있으므로, 신규 개발에 앞서 반드시 기존 구조와 구현 현황을 파악한다.

기존 결과물을 무조건 폐기하거나 새로 제작하지 말고, 재사용 및 개선 가능한 부분을 우선 검토한다.

## 2. 프로젝트의 교육 철학

이 프로젝트는 단순한 그래픽 제작 도구 사용법을 가르치는 튜토리얼 사이트가 아니다.

그래픽이 생성되는 수학적 원리, 빛과 재질이 상호작용하는 물리적 원리, 그리고 이러한 원리가 실제 게임 그래픽 제작에 적용되는 과정을 학습하는 인터랙티브 교육 플랫폼이다.

학생이 특정 노드나 파라미터의 사용법을 암기하는 것이 아니라 다음 질문에 스스로 답할 수 있도록 하는 것이 목표다.

- 왜 이러한 무늬가 생성되는가?
- 어떤 수학적 연산이 이러한 시각적 특징을 만드는가?
- 마스크는 어떻게 생성되고 활용되는가?
- 왜 금속과 비금속의 반사광은 서로 다른가?
- Roughness는 실제로 무엇을 의미하는가?
- Specular와 Metallic은 어떤 관계인가?
- PBR 텍스처의 각 채널은 렌더링 과정에서 어떤 역할을 하는가?
- 동일한 그래픽스 원리를 서로 다른 제작 도구에서 어떻게 구현할 수 있는가?

특정 엔진이나 제작 도구에 종속되지 않는 그래픽스 지식을 제공하는 것을 최우선으로 한다.

## 3. 확정된 교육 설계 조건

다음 네 가지 조건은 사용자와 논의를 통해 확정된 사항이다.

### 3.1. 학습 대상

입문자부터 현업 전문가까지 단계별 학습이 가능한 교육 플랫폼으로 구성한다.

- Level 1. Beginner — 그래픽스 입문자
- Level 2. Intermediate — 게임 그래픽 전공 학생 및 제작 경험자
- Level 3. Advanced — 현업 그래픽 아티스트 및 테크니컬 아티스트
- Level 4. Expert — 셰이더 개발자 및 그래픽스 연구자

각 모듈의 난이도, 선수 학습 항목 및 관련 학습 모듈을 표시한다.

### 3.2. 설명의 깊이

각 학습 모듈에 Basic Mode와 Advanced Mode를 제공한다.

두 모드는 동일한 인터랙티브 실험 환경과 그래픽 결과를 공유하되, 설명의 깊이와 노출되는 제어 항목이 달라진다.

**Basic Mode**

- 직관적인 개념 설명
- 시각적 비유
- 그래픽 결과 중심 설명
- 핵심 파라미터 조절
- 단계별 연산 시각화
- 실제 제작 활용 사례
- 수학 및 프로그래밍 지식이 부족해도 이해 가능한 구성

**Advanced Mode**

- 수학적 정의
- 관련 수식 및 유도 과정
- 알고리즘 분석
- GLSL 및 HLSL 구현
- 중간 연산값 확인
- 좌표 공간 및 데이터 흐름
- 렌더링 파이프라인에서의 역할
- 성능 및 최적화
- 구현상의 한계
- 엔진별 근사 방식 및 차이
- 학술 자료와 기술 문서 연결

난이도와 설명 모드는 별개의 개념으로 관리한다.

### 3.3. 제작 도구 연계

다음 세 가지 제작 환경을 모두 지원한다.

- Unity
- Unreal Engine
- Adobe Substance 3D Designer

각 그래픽스 개념을 우선 엔진 독립적으로 설명하고, 이후 각 도구에서 해당 원리를 구현하는 방법을 비교한다.

가능한 경우 다음 내용을 제공한다.

- GLSL 코드
- HLSL 코드
- Unity Shader Graph 노드 구성
- Unreal Material Editor 노드 구성
- Substance Designer 노드 구성

각 도구의 기능과 노드가 반드시 일대일로 대응한다고 가정하지 않는다. 직접 대응이 어려운 경우 구현상의 차이를 명시한다.

### 3.4. GLSL 참고 저장소 활용 범위

https://github.com/gokayfem/glsl-studies

기존 논의에서 확인한 307개의 셰이더 연구 사례 전체를 분석 대상으로 삼으며, 최종적으로 모든 사례를 교육 콘텐츠에 반영한다.

실제 분석 시 저장소의 최신 상태와 예제 개수를 재확인하고, 분석 기준이 되는 커밋을 기록한다.

일부 대표 사례만 구현하고 나머지를 누락하는 방식은 최종 목표에 부합하지 않는다.

단, 모든 사례를 독립적인 기초 강좌로 제작할 필요는 없다.

공통 연산을 학습 모듈로 통합하고, 개별 셰이더 사례는 해당 학습 모듈의 응용 및 복합 구현 사례로 연결한다.

## 4. 전체 교육 플랫폼 구조

다음 세 가지 Lab을 중심으로 구성한다.

### Shader Lab

그래픽이 생성되는 수학적·알고리즘적 원리를 학습한다.

### PBR Lab

빛과 재질이 상호작용하는 물리적 원리와 실시간 렌더링 방식을 학습한다.

### Material Lab

Shader Lab과 PBR Lab의 지식을 실제 게임 그래픽 재질 제작에 적용한다.

세 Lab은 독립적인 학습 영역이면서 상호 연결된 교육 체계를 구성한다.

기존 홈페이지의 Lab 명칭 및 분류 체계와 충돌하는 경우, 기존 구현을 분석한 후 개선안을 제시한다.

---

# PART A. Shader Lab

## 5. GLSL 저장소 전체 분석

참고 저장소의 README, 프리뷰 이미지뿐 아니라 실제 소스 코드와 함수 구조를 분석한다.

- 디렉터리 구조
- 전체 셰이더 목록
- 셰이더 유형
- 사용된 수학 함수
- 핵심 알고리즘
- 좌표 변환
- 입력 변수 및 Uniform
- 함수 간 의존성
- 공통 함수
- 렌더링 방식
- 시각적 특징
- 시간 기반 애니메이션
- 외부 라이브러리 의존성
- 라이선스 및 저작자 표기 조건
- 브라우저에서의 구현 가능성

개별 셰이더를 외형에 따라 분류하는 것에 그치지 않고, 해당 결과물을 생성하는 근본적인 연산 구조를 분석한다.

## 6. 전체 셰이더 인벤토리

모든 셰이더 연구 사례를 관리할 수 있는 구조화된 인벤토리를 구축한다.

각 사례에 다음 정보를 기록한다.

- 고유 ID
- 원본 파일명
- 원본 소스 경로
- 원본 URL 및 기준 커밋
- 프리뷰
- 주요 시각적 특징
- 핵심 수학적 연산
- 사용된 알고리즘
- 공통 함수 및 의존성
- 주 분류
- 보조 분류 및 태그
- 학습 난이도
- 선수 학습 모듈
- 연계 학습 모듈
- 조절 가능한 파라미터
- 중간 연산 시각화 가능 여부
- 실무 활용 사례
- 제작 도구별 대응 구현
- 라이선스 및 출처
- 분석 및 구현 진행 상태
- 검증 상태

복합 셰이더는 하나의 카테고리에 강제로 귀속하지 않고 복수의 학습 모듈과 연결한다.

확인하지 않은 소스에 대해 알고리즘이나 동작 방식을 추측하지 않는다.

최종적으로 모든 원본 사례가 적어도 하나 이상의 학습 모듈과 인터랙티브 콘텐츠에 연결되어야 한다.

## 7. Shader Lab 커리큘럼

다음은 초기 교육 분류안이며, 전체 저장소 분석 결과를 바탕으로 확장 및 조정한다.

### 7.1. Mathematics & Foundation

그래픽스 수학 및 기초 연산

- 스칼라와 벡터
- UV 좌표계
- 화면 좌표계
- 좌표 공간
- 벡터의 크기와 정규화
- 거리 계산
- Dot Product
- Cross Product
- 삼각함수
- 지수 및 로그 함수
- Power
- Abs
- Min / Max
- Clamp / Saturate
- Floor / Ceil
- Fract / Mod
- Step
- Smoothstep
- Lerp / Mix
- Remapping
- Gradient

입력값과 출력값의 관계를 그래프 및 2D 이미지로 동시에 시각화한다.

### 7.2. Coordinate & Transformation

좌표와 공간 변환

- Translation
- Rotation
- Scale
- Tiling
- Cartesian Coordinates
- Polar Coordinates
- 좌표계 변환
- UV Distortion
- Domain Repetition
- Domain Warping
- 대칭 및 반전
- 비선형 좌표 변형

원본 좌표계와 변환된 좌표계를 함께 보여준다.

### 7.3. Pattern

무늬와 반복 구조 생성

- Stripe
- Grid
- Checker
- Brick Pattern
- Hexagonal Pattern
- Cellular Pattern
- Voronoi
- Radial Pattern
- Spiral
- Wave Pattern
- 기하학적 패턴
- 불규칙한 반복
- 복합 패턴

패턴이 생성되는 좌표 분할과 반복 연산을 시각화한다.

### 7.4. Noise

불규칙성과 자연스러운 변화 생성

- Random
- Hash Function
- White Noise
- Value Noise
- Gradient Noise
- Perlin Noise
- Simplex Noise
- Worley Noise
- Voronoi Noise
- Fractal Brownian Motion
- Octave
- Frequency
- Amplitude
- Lacunarity
- Gain
- Turbulence
- Ridged Noise
- Domain Warping

노이즈의 종류별 생성 원리와 시각적 특징을 비교한다.

주파수, 진폭, 스케일 등의 변화가 실제 텍스처 제작에 어떤 영향을 미치는지 설명한다.

### 7.5. Mask

영역 선택과 데이터 제어

- Binary Mask
- Grayscale Mask
- Gradient Mask
- Threshold
- Distance Mask
- Directional Mask
- Height Mask
- Position Mask
- Curvature Mask
- Ambient Occlusion 기반 마스크
- Noise 기반 마스크
- 마스크 반전
- 마스크 합성
- 마스크 경계 제어
- 재질 블렌딩

마스크를 단순한 흑백 이미지가 아니라, 연산 결과를 선택하고 가중치를 제어하는 데이터로 이해하도록 구성한다.

Height, Curvature, Position 등의 마스크는 단순 UV 기반 마스크와 구분하고, 필요한 입력 데이터 및 기하학적 정보를 설명한다.

### 7.6. Shape & Distance Field

형태 및 거리장 생성

- 기본 도형
- Signed Distance Function
- Unsigned Distance Function
- SDF 연산
- Union
- Intersection
- Subtraction
- Smooth Union
- Outline
- Edge
- Distance 기반 Gradient
- Anti-aliasing

거리장의 값과 최종 도형의 관계를 시각화한다.

### 7.7. Color & Compositing

색상 및 합성 연산

- RGB
- HSV / HSL
- Color Gradient
- Color Ramp
- Palette Function
- Color Interpolation
- Add
- Multiply
- Screen
- Overlay
- Alpha Blending
- 색 공간에 따른 합성 결과 차이

그래픽 데이터와 색상 데이터의 차이를 설명한다.

### 7.8. Motion & Animation

시간에 따른 그래픽 변화

- Time
- Periodic Motion
- Sinusoidal Motion
- Phase
- Flow
- Scrolling
- Pulsation
- Ripple
- Morphing
- 시간 기반 노이즈
- 프로시저럴 애니메이션
- Loop Animation

시간 변수와 공간 좌표의 상호작용을 설명한다.

### 7.9. Advanced Rendering

고급 셰이더 및 렌더링 기법

- Raymarching
- Ray Casting
- Procedural Geometry
- Volumetric Rendering
- Fractal
- Optical Effects
- Screen Space Effects
- 복합 셰이더
- 프로시저럴 VFX

저장소에 존재하지 않는 개념은 별도 확장 교육 항목으로 표시하고, 원본 저장소에서 확인된 내용과 구분한다.

## 8. 개별 Shader 학습 모듈 구성

각 학습 모듈은 다음 구조를 기본으로 한다.

1. 개념 및 학습 목표
2. 실시간 그래픽 결과
3. 입력 데이터
4. 핵심 연산 원리
5. 단계별 연산 시각화
6. 파라미터 제어
7. 파라미터별 결과 비교
8. 중간 출력 확인
9. 최종 결과 확인
10. 실제 제작 활용 사례
11. 제작 도구별 대응 구현
12. 관련 원본 셰이더 사례
13. 관련 학습 모듈
14. 출처 및 참고 문헌

Advanced Mode에서는 수식, GLSL/HLSL 코드, 알고리즘 및 성능 관련 설명을 추가한다.

코드와 결과가 일치하도록 검증하며, 가능하면 특정 연산 단계에 대응하는 코드 부분을 강조한다.

## 9. GLSL 전체 사례 적용 방식

전체 원본 셰이더를 다음 세 가지 교육 콘텐츠 유형으로 연결한다.

### Concept Module

공통 수학적·알고리즘적 원리를 독립적으로 학습하는 모듈.

### Applied Study

원본 셰이더 사례를 활용하여 하나 이상의 학습 개념이 실제로 어떻게 적용되는지 분석하고 실험하는 모듈.

### Challenge

학생이 여러 학습 개념을 조합하여 새로운 결과물을 만드는 응용 실습.

전체 셰이더 사례에 대해 원본 결과와 핵심 알고리즘을 확인할 수 있도록 하되, 교육적 중복을 피하기 위해 공통 개념은 재사용한다.

모든 사례가 분석 및 구현되었는지 추적할 수 있는 관리 체계를 구축한다.

---

# PART B. PBR Lab

## 10. PBR Lab의 핵심 목표

PBR 텍스처의 종류와 사용법을 알려주는 수준을 넘어, 빛의 물리적 특성부터 실시간 렌더링 알고리즘, 엔진별 구현 및 실제 재질 제작까지 체계적으로 학습할 수 있도록 한다.

Metallic, Roughness, Specular 등의 값을 암기하는 것이 아니라 해당 값이 존재하는 물리적 이유와 렌더링 과정에서 수행하는 역할을 이해하도록 한다.

PBR의 근간이 되는 물리학적 개념과 실시간 렌더링을 위해 단순화한 근사 모델을 명확히 구분한다.

## 11. PBR Lab 커리큘럼

### 11.1. Light Physics — 빛의 물리적 특성

- 빛의 파장과 색상
- 입사광
- 반사광
- 반사 법칙
- 굴절
- 흡수
- 투과
- 산란
- 표면 반사
- 내부 산란
- 굴절률(IOR)
- Snell's Law
- Fresnel Effect
- 전반사
- Radiance
- Irradiance
- Energy Conservation

빛이 표면에 도달하고 반사, 굴절, 흡수 및 산란되는 과정을 단계별로 시각화한다.

입사광의 방향, 표면 법선, 관찰 방향 및 굴절률을 제어할 수 있도록 한다.

### 11.2. Conductor & Dielectric — 전도체와 비전도체

PBR 교육에서 핵심적으로 다룰 영역이다.

- 전도체와 비전도체의 물리적 차이
- 물질의 광학적 특성
- 자유전자와 금속의 반사 특성
- 파장에 따른 반사와 흡수
- 비전도체에서 표면 반사가 일반적으로 무채색에 가까운 이유
- 비전도체의 Diffuse Color가 형성되는 원리
- 금속 반사광에 색상이 나타나는 이유
- 금속의 복소 굴절률
- 금속의 Diffuse 성분을 일반적인 PBR 모델에서 제거하는 이유
- 전도체와 비전도체의 Fresnel Reflectance
- F0의 물리적 의미
- IOR과 F0의 관계
- Metallic-Roughness 모델에서 Base Color의 역할 변화

다음 조건을 직접 비교할 수 있도록 한다.

- 흰색 광원과 유색 광원
- 파란색 플라스틱과 유색 금속
- 순수 구리와 산화된 구리
- 순수 철과 녹슨 철
- 금속과 도장된 금속
- 깨끗한 금속과 먼지가 쌓인 금속

비전도체의 반사광이 항상 흰색이라는 식의 절대적인 설명은 피한다.

일반적인 비흡수성 비전도체, 흰색 광원 및 표준 PBR 근사 모델에서 성립하는 특성임을 설명하고, 유색 광원, 파장 의존적 굴절률, 박막 간섭 등 예외를 구분한다.

### 11.3. Specular & Microfacet

- Specular Reflection
- Diffuse Reflection
- Specular와 Metallic의 관계
- Specular와 Roughness의 차이
- Smooth Surface
- Rough Surface
- Microfacet Theory
- 미세 표면의 법선 분포
- Reflection Lobe
- Roughness에 따른 반사광 분포 변화
- Fresnel과 Roughness의 상호작용
- Masking
- Shadowing
- Multiple Scattering
- Anisotropic Reflection
- Specular Anti-aliasing

Roughness를 단순히 반사광의 밝기를 조절하는 값으로 설명하지 않는다.

미세 표면의 방향 분포와 반사광의 공간적 분포가 변화한다는 점을 중심으로 설명한다.

다음 세 가지 시각화를 동기화하는 방안을 검토한다.

- 미세 표면의 단면
- 반사 로브의 분포
- 실제 3D 재질 렌더링

### 11.4. Fresnel & IOR

- Fresnel Reflectance
- 입사각에 따른 반사율 변화
- F0
- Grazing Angle
- IOR과 F0의 관계
- Fresnel Equations
- Schlick Approximation
- 전도체와 비전도체의 반사 곡선
- 정확한 물리식과 실시간 근사식의 차이

사용자가 입사각과 IOR을 변경하면 반사율 그래프와 시각적 결과가 동시에 변화하도록 한다.

F0 4%는 모든 비전도체의 고정된 물리값이 아니라, IOR이 약 1.5인 일반적인 비전도체에 대한 대표적인 근삿값임을 설명한다.

### 11.5. BRDF & Shading Models

- BRDF의 정의
- Lambert Diffuse
- Phong
- Blinn-Phong
- 물리 기반 셰이딩과 기존 셰이딩 모델의 차이
- Microfacet BRDF
- Cook-Torrance BRDF
- Normal Distribution Function
- GGX
- Beckmann
- Geometry Function
- Visibility Function
- Fresnel Function
- Energy Conservation
- Energy Compensation
- Diffuse BRDF
- Specular BRDF
- BSDF
- BTDF
- BSSRDF

Advanced Mode에서 각 연산의 수학적 구조와 구현 방식을 설명한다.

BRDF 구성 요소별 기여도와 중간 결과를 관찰할 수 있도록 한다.

특정 항을 제거하는 실험은 학습 목적의 비교 시각화임을 명시하고, 물리적으로 유효한 렌더링 모델과 혼동하지 않도록 한다.

### 11.6. Direct Lighting & Image Based Lighting

- Direct Lighting
- Indirect Lighting
- Ambient Lighting
- Point Light
- Directional Light
- Area Light
- 거리 감쇠
- Environment Map
- HDRI
- Image Based Lighting
- Diffuse Irradiance
- Specular Prefiltering
- BRDF LUT
- Split-Sum Approximation
- Reflection Probe
- 실시간 렌더링과 경로 추적의 차이

조명 조건이 달라져도 물리적으로 일관된 재질 특성이 유지되어야 한다는 PBR의 핵심 목적을 설명한다.

### 11.7. Geometry & Surface Detail

- Surface Normal
- Vertex Normal
- Tangent Space
- TBN Matrix
- Normal Map
- Object Space Normal Map
- Height Map
- Bump Mapping
- Parallax Mapping
- Displacement Mapping
- Tessellation
- Normal Map과 실제 기하학적 변형의 차이
- Normal Map과 Roughness의 차이
- 기하학적 정보와 셰이딩 정보의 관계

메시 형태, 실제 표면, 셰이딩 법선 및 렌더링 결과를 비교한다.

### 11.8. Color Science & Rendering Pipeline

- Linear Color Space
- sRGB
- Gamma
- HDR
- Exposure
- Tone Mapping
- Color Management
- Texture Color Space
- 색상 데이터와 비색상 데이터
- 텍스처 압축 및 정밀도
- 렌더링 결과의 색상 변환

렌더링 계산에서 사용하는 선형 데이터와 화면에 표시되는 색상 데이터의 차이를 설명한다.

### 11.9. Advanced Materials

- Clear Coat
- Anisotropy
- Sheen
- Transmission
- Refraction
- Thin Surface
- Thickness
- Subsurface Scattering
- Thin Film Interference
- Iridescence
- Layered Materials
- Hair Shading
- Fabric Shading

기초 PBR 모델로 표현하기 어려운 재질 특성과 확장 셰이딩 모델을 학습한다.

## 12. 텍스처 및 재질 데이터 분류 체계

모든 텍스처를 동일한 의미의 PBR Map으로 묶지 않는다.

각 데이터의 의미와 사용 목적을 기준으로 구분한다.

### A. Core PBR Parameters

핵심 표면 재질 및 반사 모델을 정의하는 데이터.

- Base Color
- Albedo
- Metallic
- Roughness
- Smoothness
- Specular Color
- Specular Level
- Glossiness
- IOR

### B. Surface & Geometry Data

표면의 기하학적 형태와 셰이딩 방향을 제어하는 데이터.

- Normal
- Height
- Bump
- Displacement
- Tangent
- Anisotropy Direction

### C. Rendering Support Data

렌더링 과정에서 특정 효과를 보조하거나 근사하는 데이터.

- Ambient Occlusion
- Bent Normal
- 기타 렌더링 보조 데이터

### D. Extended Material Parameters

확장 재질 모델에서 사용하는 물리적·광학적 데이터.

- Emissive
- Opacity
- Transmission
- Thickness
- Subsurface Color
- Clear Coat
- Sheen
- Anisotropy
- Iridescence

### E. Authoring & Utility Maps

재질 제작 및 프로시저럴 연산에 사용하는 보조 데이터.

- Curvature
- Position
- World Space Normal
- Material ID
- Color ID
- Thickness Bake
- Gradient
- Noise
- Edge Wear Mask
- Dirt Mask
- Custom Mask

위 분류는 교육용 초기 분류안이다.

동일한 데이터라도 사용하는 렌더러와 제작 파이프라인에 따라 역할이 달라질 수 있으므로, 중복 관계와 예외를 설명한다.

각 데이터에 대해 다음 내용을 제공한다.

- 데이터의 정의
- 물리적 의미
- 렌더링에서의 역할
- 입력값 및 단위
- 값의 범위
- 색 공간
- 데이터 생성 방식
- 제작 도구별 명칭
- 일반적인 실수
- 실제 렌더링 결과에 미치는 영향

## 13. PBR Workflow 비교

- Metallic-Roughness Workflow
- Specular-Glossiness Workflow
- 두 워크플로의 개념적 차이
- 데이터 표현 방식
- 변환 가능 범위 및 한계
- 채널 패킹
- 엔진별 텍스처 규격
- Shader 및 Material 설정 방식

Unity URP/HDRP, Unreal Engine, Substance Designer의 PBR 워크플로를 비교한다.

엔진 버전 및 렌더링 파이프라인별 차이를 명확하게 표기한다.

## 14. PBR 인터랙티브 실험 환경

통제된 환경에서 학생이 물리적 원리를 직접 검증할 수 있도록 한다.

### 공통 실험 설정

- 구체
- 평면
- 큐브
- 실제 복합 메시
- 카메라 방향
- 광원 위치
- 광원 색상
- 광원 강도
- HDRI 환경
- Exposure
- Tone Mapping

### 재질 파라미터

- Base Color
- Metallic
- Roughness
- Specular
- F0
- IOR
- Normal Strength
- Height
- Anisotropy
- Clear Coat
- Transmission
- 기타 확장 파라미터

서로 종속된 파라미터를 독립적으로 조절하여 물리적으로 모순되는 결과가 발생하지 않도록 한다.

예를 들어 표준 비전도체 모델에서는 IOR과 F0의 관계를 유지하고, 의도적으로 물리적 제약을 해제하는 실험은 별도 모드로 구분한다.

### 렌더링 디버그

- Base Color Only
- Diffuse Only
- Specular Only
- Direct Lighting Only
- Indirect Lighting Only
- Fresnel Term
- Normal Distribution Term
- Geometry / Visibility Term
- Normal Visualization
- 최종 PBR 렌더링

### 비교 기능

- A/B Comparison
- Before/After
- 동일 조명 및 카메라 조건
- 파라미터별 결과 비교
- 물리적 재질과 비물리적 설정 비교
- 반사율 그래프
- 반사 로브
- 미세 표면 모식도
- 광선의 진행 방향
- 각 데이터의 중간 출력

교육용 모식도와 실제 물리 기반 렌더링 결과를 명확히 구분한다.

---

# PART C. Material Lab

## 15. Material Lab의 목표

Shader Lab에서 학습한 패턴, 노이즈, 마스크 및 좌표 연산과 PBR Lab에서 학습한 빛과 재질의 물리적 원리를 결합하여 실제 재질을 제작한다.

재질의 외형을 모방하는 것이 아니라, 해당 재질의 시각적·물리적 특징을 분석하고 이를 데이터 및 연산 구조로 재구성하는 과정을 학습한다.

## 16. 재질별 학습

- 목재
- 석재
- 벽돌
- 콘크리트
- 흙
- 모래
- 철
- 구리
- 금
- 은
- 알루미늄
- 플라스틱
- 고무
- 도장 표면
- 직물
- 가죽
- 유리
- 물
- 얼음
- 세라믹
- 유기물

## 17. 표면 변화 및 환경적 특성

- 녹
- 산화
- 녹청
- 먼지
- 오염
- 물때
- 습윤 표면
- 도장 박리
- 긁힘
- 마모
- 모서리 손상
- 균열
- 침식
- 이끼
- 유기물 성장
- 재질의 적층
- 서로 다른 재질의 혼합

재질 변화의 실제 물리적 원인과 이를 그래픽에서 표현하기 위한 프로시저럴 근사 방식을 구분한다.

## 18. 재질 제작 실습 구조

각 재질 제작 모듈은 다음 과정을 포함한다.

1. 실제 재질의 물리적·시각적 특성 분석
2. 주요 표면 특징 분해
3. 패턴 및 노이즈 선택
4. 좌표 및 방향성 제어
5. 마스크 생성
6. 마스크 합성 및 경계 조절
7. Base Color 생성
8. Metallic 데이터 생성
9. Roughness 데이터 생성
10. Normal 및 Height 데이터 생성
11. 재질 혼합
12. 조명 환경에 따른 검증
13. 제작 도구별 구현
14. 관련 Shader Lab 및 PBR Lab 연결

## 19. 대표 실습 — 구리 배수구의 녹청

다음 내용을 결합하는 대표적인 종합 실습으로 구성한다.

- 순수 구리의 반사 특성
- 구리 부식 및 녹청 형성
- 전도체와 비전도체의 표면 특성 차이
- 노이즈 기반 불규칙한 마스크
- 방향성 및 흐름 자국
- UV 기반 마스크와 기하학적 데이터 기반 마스크의 차이
- 마스크 경계 및 스케일 조절
- 구리와 녹청의 Base Color
- Metallic 변화
- Roughness 변화
- 표면 미세 구조 및 Normal 변화
- 재질 블렌딩

최종 재질뿐 아니라 각 중간 데이터와 연산 결과를 개별적으로 확인할 수 있도록 한다.

가능하면 학생이 직접 마스크와 물리적 재질 파라미터를 변경하며 결과의 차이를 비교할 수 있도록 한다.

---

# PART D. 교육 플랫폼 UI 및 UX

## 20. 기본 디자인 원칙

기존 홈페이지 디자인 시스템을 우선 분석하고 일관성을 유지한다.

- 전문적인 그래픽스 교육 플랫폼
- 실시간 뷰포트 중심 구성
- 높은 정보 가독성
- 과도한 장식 및 애니메이션 지양
- 일관된 파라미터 제어 방식
- 학습 내용과 결과물의 명확한 연결
- 한글 중심 설명
- 영문 전문 용어 병기
- 모바일 및 데스크톱 대응
- 접근성 고려

## 21. 공통 학습 모듈 인터페이스

다음 요소를 공통 컴포넌트로 설계한다.

- 모듈 제목
- 학습 목표
- 난이도
- 선수 학습 항목
- Basic / Advanced Mode 전환
- 실시간 렌더링 뷰포트
- 파라미터 제어 패널
- 값의 범위 및 현재값
- 기본값 초기화
- 프리셋
- 입력 및 출력 데이터
- 중간 연산 결과
- 수식 및 그래프
- 코드 하이라이팅
- 제작 도구별 구현 탭
- 관련 학습 항목
- 실무 적용 사례
- 출처 및 참고 문헌

단순 모드 전환을 위해 렌더링 상태를 불필요하게 초기화하지 않는다.

## 22. 학습 탐색 체계

다음 기준으로 콘텐츠를 탐색할 수 있도록 한다.

- Lab 종류
- 학습 난이도
- 수학적 개념
- 알고리즘
- 시각적 특징
- 재질 종류
- 제작 목적
- 제작 도구
- 선수 학습 관계
- 원본 GLSL 사례

학생이 원하는 결과물을 기준으로 관련 원리를 역으로 찾아볼 수 있도록 한다.

예를 들어 녹청 재질을 검색하면 Material Lab의 제작 실습뿐 아니라 관련 Noise, Mask, Metallic, Fresnel 학습 모듈에도 접근할 수 있도록 한다.

## 23. 학습 경로

학습 목표별 추천 경로를 구성한다.

- 그래픽스 입문
- 게임 배경 그래픽 아티스트
- 텍스처 및 머티리얼 아티스트
- VFX 아티스트
- 테크니컬 아티스트
- 셰이더 프로그래머
- 그래픽스 심화 연구

각 학습 경로는 새로운 콘텐츠를 중복 제작하는 방식이 아니라 기존 학습 모듈을 조합하는 방식으로 설계한다.

---

# PART E. 기술 및 콘텐츠 관리

## 24. 기술 아키텍처

기존 프로젝트의 기술 스택을 먼저 확인한다.

다음 항목은 확정된 구현 방식이 아니라 검토 대상이다.

- WebGL2
- Three.js
- Custom GLSL Shader
- ShaderMaterial
- 실제 PBR 렌더링 환경
- 렌더 타깃 기반 중간 데이터 시각화
- 공통 Shader Uniform 시스템
- 파라미터 정의 시스템
- 재사용 가능한 UI 컴포넌트
- 모듈별 콘텐츠 데이터
- 학습 모듈 간 연결 정보
- 원본 사례 인벤토리
- 브라우저 및 GPU 호환성
- Lazy Loading
- GPU 및 메모리 자원 관리

307개 이상의 사례를 확장 가능한 방식으로 관리할 수 있도록 콘텐츠와 렌더링 코드, UI를 적절히 분리한다.

각 모듈을 수작업으로 독립적인 웹페이지에 하드코딩하는 구조는 지양한다.

## 25. 콘텐츠 관리

다음 세 가지 데이터 구조를 분리하여 관리하는 방안을 검토한다.

**Concept Registry**

학습 개념, 정의, 난이도, 선수 학습 관계 및 이론 설명을 관리한다.

**Shader Study Registry**

원본 셰이더 사례, 소스 코드, 연산 분석, 출처 및 구현 상태를 관리한다.

**Experiment Registry**

인터랙티브 실험, 파라미터, 렌더링 방식, 중간 출력 및 관련 학습 개념을 관리한다.

각 데이터는 고유 ID를 통해 서로 연결한다.

## 26. 성능 및 안정성

- 페이지별 필요한 셰이더만 로딩
- 화면 밖 렌더링 일시 정지
- 렌더링 자원 해제
- 불필요한 Shader Compilation 최소화
- 실시간 렌더링 해상도 조절
- 브라우저별 호환성 검증
- 모바일 GPU 성능 고려
- 고부하 셰이더의 품질 설정
- Shader Compilation Error 표시
- 기본값 및 예외 상황 처리

모든 셰이더를 동시에 실행하는 갤러리 구조는 성능상의 문제를 고려하여 신중하게 설계한다.

---

# PART F. 학술적 정확성 및 라이선스

## 27. 참고 자료

PBR 및 그래픽스 이론은 다음과 같은 신뢰할 수 있는 전문 자료를 우선 참고한다.

- Physically Based Rendering: From Theory to Implementation
- Real-Time Rendering
- Disney Principled BRDF 관련 원문
- Unreal Engine 공식 렌더링 문서
- Unity 공식 렌더링 문서
- Adobe Substance 3D PBR Guide
- Google Filament PBR 문서
- Khronos glTF Specification
- SIGGRAPH 및 관련 그래픽스 학술 논문
- 원본 GLSL 저장소 및 소스 코드

실제로 확인한 문서의 제목, URL, 해당 개념 및 관련 페이지나 섹션을 기록한다.

존재하지 않는 논문이나 확인하지 않은 문헌을 인용하지 않는다.

## 28. 학술적 설명 원칙

다음 내용을 구분한다.

- 실제 물리적 현상
- 수학적 모델
- 실시간 렌더링 근사
- 엔진별 구현
- 교육을 위한 시각적 단순화
- 아트 디렉션을 위한 비물리적 표현

정확한 물리식과 교육용 모식도를 혼동하지 않는다.

그래픽스 이론이 엔진이나 제작 도구의 버전에 따라 달라지는 것처럼 설명하지 않는다.

다만 해당 이론을 구현하는 알고리즘과 인터페이스는 버전 및 렌더링 파이프라인별로 구분한다.

## 29. 라이선스 및 출처 관리

참고 저장소의 실제 LICENSE 및 개별 소스의 저작권 표기를 확인한다.

- 저장소 전체 라이선스
- 개별 셰이더 라이선스
- 외부 코드 및 에셋의 라이선스
- 저작자 표기
- 원본 소스 연결
- 수정 및 재구현 여부
- 배포 조건

원본 코드를 재사용하는 경우와 해당 원리를 독립적으로 재구현하는 경우를 구분한다.

라이선스가 불명확한 사례는 임의로 복제하여 배포하지 않는다. 필요한 경우 교육적 분석과 독립 구현으로 대체할 수 있는지 검토하고 기록한다.

---

# PART G. 개발 로드맵

## Phase 1. 기존 프로젝트 및 참고 저장소 분석

- 기존 홈페이지 및 Lab 확인
- 기존 로컬 프로젝트 구조 확인
- 기술 스택 확인
- 기존 학습 콘텐츠 목록 작성
- 기존 UI 및 UX 분석
- GLSL 저장소의 기준 커밋 확정
- 전체 셰이더 인벤토리 작성
- 실제 소스 코드 및 알고리즘 분석
- 라이선스 확인
- 재사용 가능한 기존 코드 확인
- 누락된 정보 및 접근 불가능한 자료 명시

## Phase 2. 전체 교육 체계 설계

- Shader Lab 전체 커리큘럼
- PBR Lab 전체 커리큘럼
- Material Lab 전체 커리큘럼
- 학습 난이도 체계
- Basic / Advanced Mode 구성
- 선수 학습 관계
- 전체 GLSL 사례와 학습 개념의 매핑
- Unity / Unreal / Substance 연계 체계
- 텍스처 및 재질 데이터 분류
- 기존 콘텐츠 유지·통합·개선 여부
- 공통 학습 모듈 설계

## Phase 3. 기술 구조 및 UI 설계

- 렌더링 아키텍처
- 데이터 구조
- 콘텐츠 관리 방식
- 공통 UI
- 공통 파라미터 시스템
- 실험 환경
- 뷰포트 구조
- 중간 연산 시각화
- 학습 탐색 구조
- 기존 홈페이지와의 연계

## Phase 4. 대표 프로토타입 제작

다음 세 가지 모듈을 우선 제작 대상으로 검토한다.

### Prototype A. Noise & Mask

기초 연산이 실제 패턴과 마스크로 발전하는 과정을 구현한다.

### Prototype B. Conductor & Dielectric

전도체와 비전도체의 반사 특성, Base Color, Metallic, Roughness, IOR 및 Fresnel 관계를 실제 PBR 렌더링과 시각적 다이어그램으로 구현한다.

### Prototype C. Copper Patina

Shader Lab과 PBR Lab의 지식을 결합하여 실제 구리 녹청 재질을 제작하는 종합 실습을 구현한다.

세 프로토타입 모두 Basic / Advanced Mode와 제작 도구별 연계 설명을 제공한다.

## Phase 5. 교육 및 기술 검증

- 학습 목표 충족 여부
- 설명의 정확성
- 인터랙션 작동 여부
- 셰이더 출력 검증
- 실제 PBR 렌더링 정확성
- 파라미터 및 수식의 일치 여부
- 엔진별 대응 정보 정확성
- 브라우저 호환성
- 확장성
- UI 일관성

## Phase 6. 전체 콘텐츠 확장

검증된 공통 구조를 기반으로 모든 원본 GLSL 사례를 학습 콘텐츠에 반영한다.

- 공통 개념 모듈 확장
- 개별 셰이더 응용 사례 구현
- 관련 모듈 연결
- PBR Lab 전체 구현
- Material Lab 확장
- 기술 문서 및 학술 자료 연결
- 엔진별 구현 설명 확장

분석 및 구현 완료율을 별도로 관리한다.

완료 기준은 단순히 페이지를 생성한 것이 아니라, 소스 분석, 개념 연결, 작동하는 인터랙티브 실험, 설명 작성 및 검증까지 완료된 상태로 정의한다.

---

# PART H. 작업 진행 지시

## 30. 작업 원칙

- 기존 프로젝트를 먼저 확인한다.
- 기존 코드 및 파일을 임의로 삭제하거나 덮어쓰지 않는다.
- 전체 프로젝트를 성급하게 새 기술 스택으로 전환하지 않는다.
- 실제로 확인한 자료를 기준으로 분석한다.
- 확인하지 못한 내용을 추측으로 채우지 않는다.
- 단순 목업을 실제 작동하는 기능으로 간주하지 않는다.
- 학습 콘텐츠의 수보다 교육적 완성도를 우선한다.
- 단, 최종적으로 전체 GLSL 사례를 반영한다는 목표는 유지한다.
- 주요 설계 결정은 사용자와 논의한다.
- 작업 진행 상태를 구조화된 문서로 남긴다.

## 31. 이번 작업에서 우선 수행할 사항

우선 Phase 1과 Phase 2를 진행한다.

지금 당장 전체 홈페이지를 구현하거나 기존 Lab을 대규모로 수정하지 않는다.

다음 결과물을 제시해 달라.

1. 기존 홈페이지 및 Lab 현황 분석
2. 기존 프로젝트의 기술 스택 및 파일 구조
3. GLSL 저장소 전체 인벤토리와 분석 현황
4. Shader Lab 전체 교육 분류 체계
5. 전체 원본 셰이더와 교육 개념 간의 매핑
6. PBR Lab 전체 교육 커리큘럼
7. Material Lab 전체 교육 커리큘럼
8. 텍스처 및 재질 데이터의 분류 체계
9. Basic / Advanced Mode의 상세 구성
10. Unity / Unreal / Substance 연계 방식
11. 세 Lab 간 연결 구조
12. 기존 Lab의 유지·수정·통합 제안
13. 대표 프로토타입 구성안
14. 예상되는 기술적 제약 및 검증 과제
15. 추가 논의가 필요한 설계 사항

프로젝트 분석 결과는 추후 다른 작업 세션에서도 이어갈 수 있도록 프로젝트 내부에 문서화할 것을 권장한다.

접근할 수 없는 기존 파일이나 자료가 있다면 명확히 밝히고, 필요한 경우 파일 위치를 사용자에게 확인한다.

전체 교육 체계와 구현 방향을 사용자와 검토한 후 실제 개발 단계로 진행한다.