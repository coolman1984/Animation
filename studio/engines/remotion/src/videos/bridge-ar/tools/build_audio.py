# Arabic bridge short: voice → section timing → picture remap + captions + final mix.
#   python build_audio.py <tts-model-dir> <stems-dir> <out-dir> [--cut=15]
# --cut=15: the 15 s Short (sections 1, 7, 8: hook → snap and fall → the shallow-river twist); writes remap-15.json / captions-15.json.
# 1. Piper ar_JO "kareem" (offline, sherpa-onnx <2) speaks voice/script.txt, one line per picture section.
# 2. Each section of the upstream picture (frames SRC below) is stretched/squeezed to fit its line: remap.json (out frame → source frame).
# 3. captions.json: ≤ 4 words a chunk, timed by letters inside each spoken line.
# 4. The upstream original march + SFX stems (rendered on the source timeline) are remapped section by section with ffmpeg atempo
#    (pitch kept), so footfalls stay on the picture; music ducks under the voice; written to <out>/mix.wav.
import sys, os, re, json, subprocess, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.dirname(HERE)
FPS, SR = 30, 48000
model, stems, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
CUT = next((a.split('=', 1)[1] for a in sys.argv[4:] if a.startswith('--cut=')), '')
KEEP = {'': None, '15': [0, 6, 7]}[CUT]       # section indexes kept (0-based); None = all
SUF = f'-{CUT}' if CUT else ''
EXACT = int(CUT) * FPS if CUT else None          # a cut lasts exactly N seconds
if CUT: SPEED, LEAD, TAIL, END_HOLD = 1.2, 0.1, 0.18, 0.0
SRC = [0, 130, 283, 444, 643, 823, 987, 1134, 1303, 1411, 1620, 1735, 1863, 2025]   # section starts (upstream shots)
SPEED, LEAD, TAIL, END_HOLD, MIN_K = 1.1, 0.18, 0.32, 1.2, 0.72

import sherpa_onnx
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(
    model=f'{model}/ar_JO-kareem-medium.onnx', tokens=f'{model}/tokens.txt', data_dir=f'{model}/espeak-ng-data', length_scale=1.1 / SPEED), num_threads=4)))
lines = [l.strip() for l in open(os.path.join(BASE, 'voice', 'script.txt'), encoding='utf-8') if l.strip()]
assert len(lines) == len(SRC) - 1, (len(lines), len(SRC))
SEC = [(SRC[i], SRC[i + 1]) for i in range(len(SRC) - 1)]
if KEEP:
    SEC = [SEC[i] for i in KEEP]
    alt = os.path.join(BASE, 'voice', f'script{SUF}.txt')   # a cut may have its own, shorter lines
    lines = [l.strip() for l in open(alt, encoding='utf-8') if l.strip()] if os.path.exists(alt) else [lines[i] for i in KEEP]
    assert len(lines) == len(SEC)

def resample(x, a, b):
    n = int(round(len(x) * b / a)); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)

clips = []
for l in lines:
    g = tts.generate(l, sid=0, speed=SPEED); x = resample(np.array(g.samples, np.float32), g.sample_rate, SR)
    idx = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, idx[0] - 240): idx[-1] + 2400]
    clips.append(x)

# section lengths in output frames
outlen, t = [], 0
for i, x in enumerate(clips):
    src = SEC[i][1] - SEC[i][0]
    want = (LEAD + len(x) / SR + TAIL + (END_HOLD if i == len(clips) - 1 else 0)) * FPS
    outlen.append(int(round(max(want, MIN_K * src))))
if EXACT:
    outlen[-1] += EXACT - sum(outlen)
    assert LEAD + len(clips[-1]) / SR < outlen[-1] / FPS, ('the last line does not fit the cut', outlen, [round(len(c) / SR, 2) for c in clips])
    assert outlen[-1] > 0.6 * (SEC[-1][1] - SEC[-1][0]), outlen
OUT = [0]; [OUT.append(OUT[-1] + n) for n in outlen]
json.dump({'out': OUT, 'src': [list(x) for x in SEC]}, open(os.path.join(BASE, f'remap{SUF}.json'), 'w'))

strip = lambda s: re.sub(r'[ً-ْٰ]', '', s)
caps, voice = [], np.zeros(int(OUT[-1] / FPS * SR) + SR, np.float32)
for i, (l, x) in enumerate(zip(lines, clips)):
    t0 = OUT[i] / FPS + LEAD; s0 = int(t0 * SR); voice[s0:s0 + len(x)] += x
    words = strip(l).split(); chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 5 or re.search(r'[،.!؟:?]$', w): chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    n = sum(len(''.join(c)) for c in chunks); d = len(x) / SR; acc = 0
    for c in chunks:
        a = t0 + d * acc / n; acc += len(''.join(c)); b = t0 + d * acc / n
        caps.append({'a': int(round(a * FPS)), 'b': int(round(b * FPS)) + 3, 'text': ' '.join(c).rstrip('،.:')})
for j in range(len(caps) - 1): caps[j]['b'] = min(caps[j]['b'], caps[j + 1]['a'])
json.dump(caps, open(os.path.join(BASE, f'captions{SUF}.json'), 'w'), ensure_ascii=False, indent=0)
voice = voice[: int(OUT[-1] / FPS * SR)]
out = os.path.join(out, CUT) if CUT else out; os.makedirs(out, exist_ok=True)
sf.write(os.path.join(out, 'voice.wav'), voice, SR)

# remap the stems: one atempo segment per section (atempo = source length / output length)
def remap(name):
    segs = []
    for i in range(len(SEC)):
        a, b = SEC[i][0] / FPS, SEC[i][1] / FPS; k = (b - a) / (outlen[i] / FPS)
        segs.append(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,atempo={k:.5f}[s{i}]')
    f = ';'.join(segs) + ';' + ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1[o]'
    dst = os.path.join(out, f'{name}.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(stems, f'{name}_raw.wav'), '-filter_complex', f, '-map', '[o]', '-ar', str(SR), dst], check=True)
    return dst
music, sfx = remap('music'), remap('sfx')
dur = OUT[-1] / FPS
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(out, 'voice.wav'), '-i', music, '-i', sfx, '-filter_complex',
    '[0:a]aformat=channel_layouts=stereo,volume=1.0,asplit[v][key];'
    '[1:a]volume=0.55[m0];[m0][key]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=350[m];'
    '[2:a]volume=0.8[s];[v][m][s]amix=inputs=3:normalize=0,'
    f'atrim=0:{dur:.3f},afade=t=out:st={dur - 0.6:.3f}:d=0.6,alimiter=limit=0.89[o]',
    '-map', '[o]', '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(out, 'mix.wav')], check=True)
print(json.dumps({'frames': OUT[-1], 'seconds': round(dur, 2), 'sections': outlen, 'stretch': [round(o / (SEC[i][1] - SEC[i][0]), 2) for i, o in enumerate(outlen)]}))
