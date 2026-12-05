# "Sugar and your heart" — voice (Kokoro, offline, Apache-2.0 model via sherpa-onnx), scene timing, original score + SFX, mix.
#   python build_audio.py <kokoro-model-dir> <out-dir>
# Writes ../timing.json (scene starts in frames, the heartbeat times) and <out>/mix.wav (48 kHz stereo).
# Real recorded SFX + licensed music from public/sugar-heart/audio (CREDITS.md there); the synth layers are the fallback when that folder is missing.
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.dirname(HERE)
model, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
FPS, SR, TOTAL = 30, 48000, 30.0
SID, SPEED, LEAD, GAP = 6, 1.0, 0.35, 0.32          # am_michael: calm adult male
import sherpa_onnx
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
    model=f'{model}/model.onnx', voices=f'{model}/voices.bin', tokens=f'{model}/tokens.txt', data_dir=f'{model}/espeak-ng-data'), num_threads=4)))
lines = [l.strip() for l in open(os.path.join(BASE, 'voice', 'script.txt')) if l.strip()]
def rs(x, a, b): n = int(round(len(x) * b / a)); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)
clips = []
for l in lines:
    g = tts.generate(l, sid=SID, speed=SPEED); x = rs(np.array(g.samples, np.float32), g.sample_rate, SR)
    i = np.where(np.abs(x) > 0.008)[0]; clips.append(x[max(0, i[0] - 480): i[-1] + 2400])
N = int(TOTAL * SR); voice = np.zeros(N, np.float32); starts, t = [], LEAD
for x in clips: starts.append(t); voice[int(t * SR): int(t * SR) + len(x)] += x; t += len(x) / SR + GAP
assert t - GAP < TOTAL - 0.8, f'voice runs {t:.2f} s'
# scene starts: each scene begins 0.25 s before its line (the picture leads the word); scene 1 at 0
scenes = [0] + [int(round((s - 0.25) * FPS)) for s in starts[1:]]
ends = [int(round((s + len(c) / SR) * FPS)) for s, c in zip(starts, clips)]
# heartbeat: 66 bpm, tightens (stress) through scenes 2-4, steadies again on the good news
def bpm(tt):
    if tt < scenes[1] / FPS: return 66
    if tt < scenes[4] / FPS: return 66 + 16 * min(1, (tt - scenes[1] / FPS) / ((scenes[4] - scenes[1]) / FPS))
    return 64
beats, tt = [], 0.12
while tt < TOTAL - 0.2: beats.append(round(tt, 3)); tt += 60 / bpm(tt)
words = [{'line': i, 'text': l, 'start': round(s, 3), 'end': round(s + len(c) / SR, 3)} for i, (l, s, c) in enumerate(zip(lines, starts, clips))]
json.dump({'fps': FPS, 'total': int(TOTAL * FPS), 'scenes': scenes, 'lineEnds': ends, 'beats': beats, 'lines': words}, open(os.path.join(BASE, 'timing.json'), 'w'), indent=1)

# ---------------- score + SFX (original synthesis)
rng = np.random.default_rng(7); T = np.arange(N) / SR
def env(n, a, d): e = np.ones(n); a = int(a * SR); e[:a] = np.linspace(0, 1, a); e *= np.exp(-np.arange(n) / (d * SR)); return e
def thump(f0, dur, amp):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (1 + 1.2 * np.exp(-tt * 30))
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, dur / 4)
def add(buf, x, t0): i = int(t0 * SR); j = min(N, i + len(x)); buf[i:j] += x[: j - i]
sfx = np.zeros(N); mus = np.zeros(N)
for b in beats:                                   # lub-dub
    add(sfx, thump(52, 0.22, 0.9), b); add(sfx, thump(64, 0.16, 0.55), b + 0.17)
# drone pad: A minor (A1 + E2) under scenes 1-4, opening to C major (C2 + G2 + E3) from the good news
def pad(freqs, a, b, amp):
    i, j = int(a * SR), int(b * SR); tt = T[i:j]; x = sum(np.sin(2 * np.pi * f * tt + k) * (0.6 ** k) for k, f in enumerate(freqs))
    x *= np.minimum(1, np.minimum((tt - a) / 1.2, (b - tt) / 0.8)); mus[i:j] += amp * x
s = [x / FPS for x in scenes]
pad([55, 82.4, 110], 0, s[4], 0.18); pad([65.4, 98, 164.8], s[4] - 0.4, TOTAL, 0.2)
# shimmer of sugar (scene 1-2): soft high sine grains
for k in range(70):
    t0 = rng.uniform(0.2, s[2]); f = rng.uniform(2500, 5200); n = int(0.09 * SR)
    add(sfx, 0.035 * np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.002, 0.03), t0)
# sandpaper scrape: band-limited noise on each beat in scene 2-3
def noise(dur, lo, hi):
    n = int(dur * SR); X = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR); X[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(X, n); return x / (np.abs(x).max() + 1e-9)
for b in beats:
    if s[1] <= b < s[3]: add(sfx, 0.16 * noise(0.28, 1800, 6000) * env(int(0.28 * SR), 0.03, 0.1), b + 0.05)
# ECG blips: steady, then skipping in scene 3, steady again from the good news
for k, b in enumerate(beats):
    if s[3] - 1 <= b < s[3] or b >= s[4]:
        add(sfx, 0.05 * np.sin(2 * np.pi * 988 * np.arange(int(.07 * SR)) / SR) * env(int(.07 * SR), .002, .03), b)
    elif s[2] <= b < s[3] and k % 3 != 1:
        add(sfx, 0.05 * np.sin(2 * np.pi * (988 if k % 2 else 1175) * np.arange(int(.07 * SR)) / SR) * env(int(.07 * SR), .002, .03), b + (0.06 if k % 4 == 0 else 0))
# riser into "x2" and a low hit on it
n = int(1.2 * SR); add(sfx, 0.12 * noise(1.2, 400, 9000) * np.linspace(0, 1, n) ** 2, s[3] - 1.2); add(sfx, thump(40, 0.9, 1.0), s[3])
# warm bell on "The good news"
for f, a in [(523.3, .1), (659.3, .07), (784, .06)]:
    n = int(2.5 * SR); add(mus, a * np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.01, 0.9), s[4])
# ---- real recorded media (2026-12-05, sourced by billy; credits in public/sugar-heart/CREDITS.md) ----
import subprocess
REAL = os.path.join(BASE, '..', '..', '..', 'public', 'sugar-heart', 'audio')
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(REAL, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def cut_peak(x, pre, post):                       # one event cut around the loudest moment, with short fades
    i = int(np.argmax(np.abs(x))); y = x[max(0, i - int(pre * SR)): i + int(post * SR)].copy(); f = int(0.01 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y / (np.abs(y).max() + 1e-9)
if os.path.isdir(REAL):
    sfx[:] = 0; mus[:] = 0                         # the synth layers above become the fallback only
    hb = cut_peak(load('heartbeat-stethoscope.mp3'), 0.12, 0.55)
    for b in beats: add(sfx, 0.95 * hb, b - 0.12)  # the real lub-dub on every beat of the score
    sc = load('rough-scrape.mp3'); sc /= np.abs(sc).max() + 1e-9
    for b in beats:
        if s[1] <= b < s[3]: add(sfx, 0.32 * sc[: int(0.45 * SR)] * env(int(0.45 * SR), 0.02, 0.18)[: len(sc[: int(0.45 * SR)])], b + 0.05)
    wa = load('gentle-water.mp3'); wa /= np.abs(wa).max() + 1e-9; n = int((s[2] - s[1]) * SR)
    seg = np.resize(wa, n) * np.minimum(1, np.minimum(np.arange(n) / (0.4 * SR), (n - np.arange(n)) / (0.4 * SR))); add(sfx, 0.22 * seg, s[1])
    bp = cut_peak(load('hospital-monitor.mp3'), 0.02, 0.16)
    for k, b in enumerate(beats):               # monitor: steady, skipping while the nerve is hurt, steady again after the good news
        if s[3] - 1 <= b < s[3] or b >= s[4]: add(sfx, 0.22 * bp, b)
        elif s[2] <= b < s[3] and k % 3 != 1: add(sfx, 0.22 * bp, b + (0.06 if k % 4 == 0 else 0))
    n = int(1.2 * SR); add(sfx, 0.12 * noise(1.2, 400, 9000) * np.linspace(0, 1, n) ** 2, s[3] - 1.2); add(sfx, thump(40, 0.9, 1.0), s[3])
    m = load('comfortable-mystery-2.mp3'); m = m[-N:] if len(m) >= N else np.pad(m, (N - len(m), 0))   # end-aligned: the closing phrase lands on the end card
    mus += 0.42 * m / (np.abs(m).max() + 1e-9)
    for f, a in [(523.3, .06), (659.3, .045), (784, .04)]:
        n = int(2.5 * SR); add(mus, a * np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.01, 0.9), s[4])
# duck music + sfx under speech (-5 dB, 80 ms ramps)
speech = np.zeros(N); [speech.__setitem__(slice(int(w['start'] * SR), int(w['end'] * SR)), 1) for w in words]
k = np.ones(int(0.08 * SR)) / int(0.08 * SR); speech = np.convolve(speech, k, 'same'); duck = 10 ** (-5 * speech / 20)
bed = (mus + 0.8 * sfx) * duck
mix = voice + 0.55 * bed
fade = np.ones(N); fade[-int(0.25 * SR):] = np.linspace(1, 0, int(0.25 * SR)); mix *= fade
mix /= max(1e-9, np.abs(mix).max()) / 0.7
st = np.stack([mix, mix], 1).astype(np.float32)
sf.write(os.path.join(out, 'mix.wav'), st, SR); sf.write(os.path.join(out, 'voice.wav'), voice, SR)
print(json.dumps({'scenes_s': [round(x, 2) for x in s], 'voice_end': round(t - GAP, 2), 'beats': len(beats)}))
