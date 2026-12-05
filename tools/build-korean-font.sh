#!/usr/bin/env bash
# IBM Plex Sans KR 서브셋 생성
#
# 사이트 전체에서 실제로 쓰는 한글만 골라 woff2 하나씩으로 굽는다.
# Google Fonts는 한글을 유니코드 범위별로 쪼개 보내는데, 그 탓에
# 홈 한 장을 여는 데 폰트 파일 42개 + @font-face 470블록이 따라붙었다.
#
# 쓰는 글자가 늘면(새 문구 추가 등) 다시 돌려야 한다:
#   bash tools/build-korean-font.sh
#
# 필요한 것: python3, fonttools, brotli
#   python3 -m pip install fonttools brotli

set -euo pipefail
cd "$(dirname "$0")/.."

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

OUT="assets/fonts"
GLYPHS="tools/korean-glyphs.txt"
mkdir -p "$OUT"

# ── 1. 사이트에서 쓰는 한글 글리프를 다시 수집 ──────────────────────────
python3 - "$GLYPHS" <<'PY'
import io, os, sys
exts = ('.html', '.js', '.mjs', '.css', '.json', '.csv', '.md', '.txt', '.svg')
# 빌드 산출물과 외부 라이브러리는 사이트 문구가 아니므로 제외
skip = {'.git', 'node_modules', 'vendor', 'assets',
        'diorama-island', 'jelly-island', 'cupcake-zombie', 'cupcake-zombie-preview'}
ko = set()
for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in skip]
    for f in files:
        if not f.endswith(exts):
            continue
        try:
            s = io.open(os.path.join(root, f), encoding='utf-8', errors='ignore').read()
        except OSError:
            continue
        ko |= {c for c in s if '가' <= c <= '힣' or 'ㄱ' <= c <= 'ㆎ'}
io.open(sys.argv[1], 'w', encoding='utf-8').write(''.join(sorted(ko)))
print(f'  글리프 {len(ko)}자 수집', file=sys.stderr)
PY

# ── 2. 원본 TTF 내려받기 ────────────────────────────────────────────────
BASE="https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsanskr"
for name in ExtraLight Light Regular Medium SemiBold; do
  curl -sSfL -o "$WORK/IBMPlexSansKR-$name.ttf" "$BASE/IBMPlexSansKR-$name.ttf"
done

# ── 3. 서브셋 ───────────────────────────────────────────────────────────
# 라틴·구두점은 한글 사이에 섞여 나오므로 함께 넣는다.
RANGES="U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030,U+203B,U+20A9,U+2192,U+3131-318E,U+2018-201D,U+2026"

# --no-hinting 이 핵심: CJK 힌팅 테이블이 파일 크기를 두 배로 불린다.
# 웹 렌더링에서는 쓰이지 않으므로 Google Fonts도 배포본에서 제거한다.
for pair in ExtraLight:200 Light:300 Regular:400 Medium:500 SemiBold:600; do
  name="${pair%%:*}"; weight="${pair##*:}"
  python3 -m fontTools.subset "$WORK/IBMPlexSansKR-$name.ttf" \
    --text-file="$GLYPHS" \
    --unicodes="$RANGES" \
    --flavor=woff2 \
    --no-hinting \
    --layout-features=kern,liga,ccmp,locl \
    --drop-tables+=DSIG \
    --output-file="$OUT/ibm-plex-sans-kr-$weight.woff2"
  printf '  %s  %6.1f KB\n' \
    "ibm-plex-sans-kr-$weight.woff2" \
    "$(stat -c%s "$OUT/ibm-plex-sans-kr-$weight.woff2" | awk '{print $1/1024}')"
done

echo "완료 — assets/fonts/"
