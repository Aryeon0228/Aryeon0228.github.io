# Graphics validation tools

These checks are deliberately separate from educational completion.

## Original GLSL compilation

`python3 prepare-originals.py /path/to/pinned/glsl-studies` checks the inventory SHA-256 before copying sources into ignored `generated/`. Serve this repository locally and open `tools/graphics-validation/originals.html`.

- 357 standalone fragments are compiled unchanged.
- 50 scene modules are assembled from their common layer, specimen, transport (interfaces only), and render host. Default WebGL2 highp float/int header is added.
- The remaining 47 function modules use the separate explicit hosts described below.
- Compile/link success is not a visual, numerical, scientific or pedagogical correctness guarantee.
- Copper's optional 512px draw is a one-frame smoke test, not a pixel-equivalence certification.

## Unity

Copy `unity/PenumbraValidation.compute`, `unity/expected.json` and `unity/Editor/PenumbraValidation.cs` to a **disposable** Unity project's Assets directory (Editor code stays in Editor). Run `PenumbraValidation.Run` using Unity's `-batchmode -executeMethod` option with graphics enabled. It writes `validation-result.json` in that project.

The test dispatches actual HLSL on Metal and reads 20 output components: mask, dielectric F0, metallic and roughness at five fixed UVs. It does not prove Shader Graph/URP/HDRP/Unreal material parity. The generated compute kernel is independent teaching code.

## Designer

Run `python3 designer/build_graph.py`, cook `designer/channel-check.sbs` with `sbscooker`, and render the resulting SBSAR with `sbsrender render`.

Bind `--set-entry mask@designer/mask-ramp.png`. **Use Raw for both input and outputs**: `--set-entry-colorspace mask@Raw --set-output-colorspace mask@Raw --set-output-colorspace metallic@Raw --set-output-colorspace roughness@Raw`. This prevents color conversion of data maps. Compare all 256 columns against `metallic=1-mask` and `roughness=lerp(.32,.78,mask)`. Expected 8-bit error ≤2.

This checks a real Blend graph with supplied mask, not the noise generator or full rendered appearance. Recorded versions/results are in `docs/graphics-education/validation/`. Unreal was not available for execution in this workspace.

## Function hosts · 47 connected

Run `python3 tools/graphics-validation/prepare-functions.py /path/to/pinned/glsl-studies` from the repository root. The source checkout must match `eedc89ba80088e3037cd4b8c739bc658a9e850db`; every study SHA is checked before assembly. Open `/tools/graphics-validation/functions.html` on the local preview server.

39 hosts show diagnostic height/distance/mask/color fields. 8 sculpting tools use the upstream `sculpt/examples/tool_studies.glsl` renderer. The viewer exposes the exact call and display transform; height amplification is display-only. The primary and auxiliary images use the same slice. The 8 original scenes use two camera views instead.

Click **47개 실행 검사** to compile/link and render 94 frames (160×120 each). A pass requires no GL errors or magenta nonfinite marker and a nonconstant primary output. Constant auxiliary masks can be valid for a particular slice and are described in the manual observations. This is a smoke check, not numerical or visual equivalence certification. Save the JSON and paired contact sheet using the page buttons.

- Recorded output: `docs/graphics-education/validation/function-webgl-check.json`
- Manual observations for every pair: `docs/graphics-education/validation/function-visual-review.json`
- Individual explanations and questions: `docs/graphics-education/FUNCTION-STUDIES.md`
- Caller manifest and source/assembly hashes: `docs/graphics-education/data/function-adapters.json`

Generated upstream files remain ignored local inputs. Keep their MIT notice and per-source credit records when distributing originals. These inspection hosts are not public learning modules or complete Unity/Designer ports.

After replacing evidence files, run `python3 docs/graphics-education/scripts/apply_execution_evidence.py` followed by `python3 docs/graphics-education/scripts/validate_inventory.py`. The overlay verifies source and assembly hashes and does not promote studies to completed lessons.
