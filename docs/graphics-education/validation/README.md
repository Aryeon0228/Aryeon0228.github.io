# Execution evidence · 2026-12-01

## Independent teaching prototypes

- Noise & Mask: browser WebGL2 versus JS, 45 fixed samples, max error 0.00191; tolerance 3/255 (8-bit readback).
- PBR Study: shared camera, lights, exposure and tone mapping. Two materials are rendered using Three r160 MeshPhysicalMaterial. Numerical checks cover Fresnel and generated channel maps, not physical accuracy of every display pixel.
- Basic/Advanced state persistence, experiment-specific parameter/baseline restoration, raw channel inspection and local PNG/JSON ZIP export were exercised in the browser.
- Game Feel: normal/heavy feedback presets preserve projectile damage. Engine tests verify differing freeze/shake/particle values and immediate removal of live effects. Browser exercised preset switching, card toggle, undo, keyboard range state and Korean/English copy. Mobile layout keeps the playground visible while scrolling cards.

## Unity 6000.5.0f1 · Metal

`unity-kernels.json` records 20 float components from an actual compute dispatch. Max absolute error: 3.5762786865234377e-7; tolerance 1e-4. Tested noise mask, dielectric F0 and patina metallic/roughness. This is **not** a Shader Graph, URP/HDRP material parity or Unreal test.

## Substance Designer 16.0.7

`designer-channels.json` records a real SBS Blend graph compiled with sbscooker and executed with sbsrender (`neon` requested). 256 distinct mask levels: mask and metallic exact at 8-bit, roughness max byte error 1. Input/output set to **Raw** to preserve data values. Default color processing initially introduced an unwanted transform; the corrected setup is documented in the reproducible tool instructions.

The procedural noise graph and full PBR appearance were not recreated inside Designer. Unreal was not installed/available for execution.

## Original GLSL studies

407/407 compile/link passed: 357 standalone shaders and 50 assembled scenes.

`original-webgl-check.json`: per-source SHA-256 plus compile/link result. Standalone source is unchanged; scene assemblies record every constituent path and assembled SHA. A compile pass does not validate uniforms, visual correctness, performance, semantics, or learning content.

The copper original was drawn at 512×512, GL error 0, nonconstant pixels. Its drain shape and runoff layout were visually compared with upstream preview (different aspect ratios; no pixel equivalence claim). The original RGB shader is distributed with its MIT license in `assets/studies/copper-verdigris/` and shown separately from the independent PBR extension.

The 47 function modules now have explicit callers: 39 diagnostic fields and 8 upstream example scenes. `function-webgl-check.json` records 47/47 compile/link and paired-frame smoke passes (94 frames). The combined compilation count is **454/454**, not a completed-lesson count.

`function-contact-sheet.png` and `function-visual-review.json` record manual inspection of all 47 primary/auxiliary output pairs. The review corrected invisible Damascus relief, weak height display ranges, the kelp slice offset, and mismatched base/stand-in radii for planar trimming. Small features and constant auxiliary masks are documented instead of being declared complete material renderings. No pixel-equivalence, full-semantic, all-454 visual, or cross-device GPU claim is made.

Game Feel decks: independent normal/heavy values and order survive reload. Actual pointer drag, keyboard reorder/Enter, tab changes, reset and one-shot demo were checked. Added 16 small SVG illustrations. Desktop 1280px and mobile 390px layout checked; no horizontal overflow. Model/engine tests: 5 passed, total relevant suite: 16 passed.
