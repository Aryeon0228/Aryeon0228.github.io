#!/usr/bin/env bash
# 홈 히어로용 three.js 번들 생성
#
# 홈은 three.js 전체를 CDN에서 통째로 받고 있었다(r128, 589KB). 실제로 쓰는
# 클래스는 서른 몇 개뿐이라, 저장소에 이미 있는 vendor/three(r160)에서
# 그만큼만 추려 번들로 굽는다. 덤으로 랩 페이지들과 버전도 맞는다.
#
# 홈 인라인 스크립트가 전역 THREE를 쓰므로 iife 형식으로 내보낸다.
# 그래야 스크립트 본문을 모듈로 바꾸지 않아도 된다.
#
# 쓰는 클래스가 늘면 아래 목록에 추가하고 다시 돌린다:
#   bash tools/build-three-bundle.sh
#
# 필요한 것: npx esbuild

set -euo pipefail
cd "$(dirname "$0")/.."

OUT="vendor/three/three.home.min.js"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# 홈이 실제로 참조하는 심볼. 아래 명령으로 다시 뽑는다.
#
#   grep -oh '\b\(T\|THREE\)\.[A-Z][A-Za-z0-9_]*' index.html home-*.js \
#     | sed 's/^T\.//;s/^THREE\.//' | sort -u
#
# index.html만 보거나 'THREE.'만 찾으면 안 된다. home-horizon.js와 home-meadow.js는
# THREE를 인수 T로 받아 T.Matrix4 처럼 쓰므로 그렇게 뽑으면 통째로 빠진다.
# 실제로 그 탓에 잔디밭과 관측소가 화면에서 사라진 적이 있다.
SYMBOLS="
AdditiveBlending BackSide BoxGeometry BufferAttribute BufferGeometry
CanvasTexture Color CylinderGeometry DirectionalLight DoubleSide
Float32BufferAttribute Group HemisphereLight InstancedBufferAttribute
InstancedBufferGeometry LineBasicMaterial LineSegments LinearFilter
LinearSRGBColorSpace MathUtils Matrix4 Mesh MeshBasicMaterial
MeshStandardMaterial NormalBlending OrthographicCamera PerspectiveCamera
PlaneGeometry Points Quaternion REVISION RGBAFormat Ray Raycaster RingGeometry
Scene ShaderMaterial Sphere SphereGeometry Sprite SpriteMaterial Vector2
Vector3 Vector4 WebGLRenderTarget WebGLRenderer
"

{
  echo "// 생성 파일 — 직접 고치지 말 것. tools/build-three-bundle.sh 로 만든다."
  echo "export {"
  for s in $SYMBOLS; do echo "  $s,"; done
  # 진입 파일을 임시 디렉터리에 두므로 절대경로로 가리킨다
  echo "} from '$PWD/vendor/three/build/three.module.js';"
} > "$WORK/entry.mjs"

npx --yes esbuild "$WORK/entry.mjs" \
  --bundle \
  --minify \
  --format=iife \
  --global-name=THREE \
  --legal-comments=none \
  --target=es2019 \
  --outfile="$OUT"

printf '%s  %6.1f KB\n' "$OUT" "$(stat -c%s "$OUT" | awk '{print $1/1024}')"
