# Factory effects

See also [FX.md](FX.md): the second library in the same engine (`shot.transition`, `fx` as an array of beat-driven layers, caption styles, code-made LUT looks, `node studio.mjs fx edit|catalog` for an existing video). An options object here may carry `layers` from that library.

The Factory reads optional `fx` settings from the shot in `script.json`. The shot clock still comes from the existing episode plan. For soundtrack-driven work, the beat map must be cut to that same timeline. Use `factory.beatTrack` to attach it.

```json
{
  "kind": "plate",
  "src": "performance.mp4",
  "headline": "The classics live on.",
  "fx": {
    "transition": "whip_pan",
    "direction": "left",
    "fromStill": "previous-last.jpg",
    "toStill": "performance-first.jpg",
    "typography": "kinetic_3d_slam",
    "atmosphere": ["stage_haze", "kick_glow"],
    "amount": 0.24,
    "tint": "#aed7ff",
    "kickPump": 0.028
  }
}
```

- **Transitions.** `engines/remotion/src/factory/fx/transitions.json` lists the WebGL presets, their frame lengths at the shot's render fps, and sound identifiers. Whip zoom in and out are separate presets. Supply matching-aspect incoming and outgoing frames for the two-texture shader. The 6–14-frame transition ends on the incoming image. Extract both plates at the actual edit to avoid discontinuity. Shots without those plates get an entry treatment on their live picture.
- **Sound.** Set `factory.sound.fxBank` to an object keyed by preset sound id, for example `"whoosh": {"src":"whoosh.wav","gain":-20}`. The Factory places the licensed cue three frames before each transition. Cue selection and gain stay explicit. Optional `trim` follows the existing cue convention `[sourceOffsetSeconds,durationSeconds]`.
- **Typography.** `typography` accepts the ten names in `presets.ts`. A still foreground PNG in `matte` enables text behind a person. The karaoke preset reads word timing from the existing Factory voice plan. Use the fitter for a long headline and check the still for safe-zone overlap.
- **Atmosphere.** Use `screen_overlay` with `overlay: "smoke.mp4"` for a licensed black-backed clip. The procedural alternatives are `stage_haze`, `volumetric_beam`, `bokeh`, `anamorphic_flare`, `specular_sweep` and `kick_glow`. On a supplied brand logo, put the sweep behind the mark.
- **Depth and motion.** A `still` may carry an aligned `depth` PNG and a small `depthAmount`. Use a canvas-matched photo and map. An authored matte is preferable for protected faces. `kickPump` is peak scale gain and `shakePx` is the maximum drift in pixels.
- **Grade.** Set `factory.look.floor` to `#081024` for a midnight floor. The built-in Factory grain and vignette finish the episode. Generate four portable Rec.709 looks with `python studio/pipeline/fx_prep/generate_luts.py`. Apply a cube to prepared footage with FFmpeg's `lut3d` filter or import it into the editor.

## Preview and prepare

`node studio/studio.mjs remotion FxShowcase` opens the two-second-per-preset render. Set `REMOTION_FRAMES` for a video slice or `REMOTION_STILLS` for individual frames. The sample plates are synthetic. A real overlay clip and supplied foreground matte need their own visual checks.

Scripts live under `studio/pipeline/fx_prep/`. The common dependencies are FFmpeg, Pillow, NumPy and SciPy. The optional depth script needs PyTorch, Transformers and local Depth Anything V2 Small files. Still mattes need rembg and an ONNX Runtime CPU session. The beat extractor estimates kicks/snare and permits a confirmed drop time with `--drop 14`. First listen for timing around the drop, then override the confirmed cue there. `04_velocity_ramp.py` uses motion-compensated interpolation and outputs a silent picture plate. The standalone mix helper takes a JSON with `cues` objects `{src,at,gainDb,pitch}` and `silence` time ranges in seconds. Factory itself retains its existing loudness mastering.

Reference selection: the studio's editing, matte and colour workflows apply to this music promo. The Giza hero uses layered editorial artwork. Industrial cutaways, inspection and working internals are outside this film. Chrome/WebGL and FFmpeg are the relevant renderer references. The model scripts are optional and the real footage, photographs, overlay files and sound recordings should be supplied with credits per episode. Video matting with RVM and full-pipeline benchmark runs remain open.
