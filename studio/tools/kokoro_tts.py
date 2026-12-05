#!/usr/bin/env python3
"""Kokoro-82M narrator voices, fully local (lib/voice.mjs provider 'kokoro').

Runtime: sherpa-onnx (Apache-2.0). Weights: hexgrad/Kokoro-82M (Apache-2.0), converted to ONNX by the
sherpa-onnx project and downloaded by `node studio.mjs setup kokoro` into studio/models/ (git-ignored).
No network here: this script only reads the model folder.

  python tools/kokoro_tts.py jobs.json            jobs: [{"text": "...", "voice": "af_heart", "speed": 1.0, "out": "a.wav"}]
  python tools/kokoro_tts.py --check              prints the model folder and exits 0 when ready, 2 when not

Languages in this model: English (US/UK voices) and Chinese. No Arabic: Arabic lines stay on the other providers.
"""
import json, os, sys

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.path.join(STUDIO, 'models')
CANDIDATES = ['kokoro-multi-lang-v1_0', 'kokoro-int8-multi-lang-v1_0', 'kokoro-en-v0_19']

# Speaker ids of kokoro-multi-lang-v1_0 (sherpa-onnx model card).
SPEAKERS = ('af_alloy af_aoede af_bella af_heart af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky '
            'am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa '
            'bf_alice bf_emma bf_isabella bf_lily bm_daniel bm_fable bm_george bm_lewis '
            'ef_dora em_alex ff_siwis hf_alpha hf_beta hm_omega hm_psi if_sara im_nicola '
            'jf_alpha jf_gongitsune jf_nezumi jf_tebukuro jm_kumo pf_dora pm_alex pm_santa '
            'zf_xiaobei zf_xiaoni zf_xiaoxiao zf_xiaoyi zm_yunjian zm_yunxi zm_yunxia zm_yunyang em_santa').split()
# The smaller English-only kokoro-en-v0_19 has its own 11 speakers in another order (am_michael is 6 there, 16 above).
SPEAKERS_EN_V0_19 = 'af af_bella af_nicole af_sarah af_sky am_adam am_michael bf_emma bf_isabella bm_george bm_lewis'.split()


def speakers(d):
    return SPEAKERS_EN_V0_19 if 'v0_19' in os.path.basename(os.path.normpath(d)) else SPEAKERS


def model_dir():
    env = os.environ.get('STUDIO_KOKORO_DIR')
    if env and os.path.isdir(env): return env
    for name in CANDIDATES:
        d = os.path.join(MODELS, name)
        if os.path.isdir(d): return d
    return None


def onnx_file(d):
    for f in ('model.onnx', 'model.int8.onnx'):
        if os.path.isfile(os.path.join(d, f)): return os.path.join(d, f)
    found = [f for f in os.listdir(d) if f.endswith('.onnx')]
    if not found: raise SystemExit(f'no .onnx model in {d}')
    return os.path.join(d, found[0])


def engine(d):
    import sherpa_onnx
    lex = ','.join(os.path.join(d, f) for f in ('lexicon-us-en.txt', 'lexicon-zh.txt') if os.path.isfile(os.path.join(d, f)))
    kw = dict(model=onnx_file(d), voices=os.path.join(d, 'voices.bin'), tokens=os.path.join(d, 'tokens.txt'),
              data_dir=os.path.join(d, 'espeak-ng-data'), lexicon=lex)
    if os.path.isdir(os.path.join(d, 'dict')): kw['dict_dir'] = os.path.join(d, 'dict')
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(**kw), num_threads=max(1, min(8, os.cpu_count() or 2))), max_num_sentences=1)
    if not cfg.validate(): raise SystemExit(f'invalid Kokoro model folder: {d}')
    return sherpa_onnx.OfflineTts(cfg)


def main(argv):
    d = model_dir()
    if '--check' in argv:
        print(d or 'missing'); return 0 if d else 2
    if not d: raise SystemExit('Kokoro model missing: run `node studio.mjs setup kokoro`')
    import numpy as np, soundfile as sf
    jobs = json.load(open(argv[0], encoding='utf-8'))
    tts = engine(d)
    for j in jobs:
        v, names = j.get('voice', 'af_heart'), speakers(d)
        sid = names.index(v) if v in names else int(v) if str(v).isdigit() else None
        if sid is None: raise SystemExit(f'unknown Kokoro voice {v} in {os.path.basename(d)}; known: {", ".join(names[:28])} ...')
        a = tts.generate(j['text'], sid=sid, speed=float(j.get('speed', 1.0)))
        if not len(a.samples): raise SystemExit(f'Kokoro produced no audio for: {j["text"][:60]}')
        os.makedirs(os.path.dirname(os.path.abspath(j['out'])), exist_ok=True)
        sf.write(j['out'], np.array(a.samples, np.float32), a.sample_rate, subtype='PCM_16')
    print(f'kokoro: {len(jobs)} lines', file=sys.stderr)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
