// Word timings for generated speech, in the shape the rest of the voice stack already reads
// (tools/live.py / lib/whisper.mjs: { engine, lang, words: [{ w, start, end, conf }], wordTiming }), so
// lib/transcript.mjs fromLive(), captions, word highlighting and episode re-timing work on TTS lines too.
//
//   speechBounds(wavBuffer)            → { start, end, duration }  first/last audible sample (16-bit or float PCM WAV)
//   estimateWords(text, duration, …)   → words spread over the audible span by syllable weight, pauses at punctuation
//   wordsFile(text, duration, …)       → the whole JSON object written next to every generated line (<line>.words.json)
//   offsetWords(words, t)              → the same words moved to film time (episode / voice-script words.json)
//
// Honest limit: these are ESTIMATED times (wordTiming: 'estimated'). They follow the audio's real speech start/end and
// sentence pauses, which is enough for captions and cue placement. For frame-exact hits run forced alignment
// (python tools/live.py align, or node studio.mjs captions on the line) and the file is replaced with real times.

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const HARAKAT = /[\u064B-\u0652\u0670]/g;

// Rough syllable weight of one written word. Latin: vowel groups. Arabic: letters / 2 (short vowels are unwritten).
// Digits count as spoken words ("2026" is long). Never below 1 so short words still get time.
export function syllables(word) {
  const w = String(word).normalize('NFC').replace(HARAKAT, '');
  const digits = (w.match(/\d/g) || []).length;
  if (ARABIC.test(w)) return Math.max(1, Math.round((w.replace(/[^\p{L}]/gu, '').length) / 2) + digits);
  const groups = (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length;
  return Math.max(1, groups + digits);
}

// Pause weight after a word, in syllable units, from its trailing punctuation.
export function pauseAfter(word) {
  if (/[.!?؟…]["'»”)]*$/u.test(word)) return 1.6;
  if (/[,،;:؛—–-]["'»”)]*$/u.test(word)) return 0.8;
  return 0;
}

export function tokenize(text) { return String(text || '').trim().split(/\s+/u).filter(w => /[\p{L}\p{N}]/u.test(w)); }

// Spread words over [lead, duration - tail]. Each word gets syllables × unit; punctuation pauses take time between words.
export function estimateWords(text, duration, { start = 0, end = duration, lang } = {}) {
  const toks = tokenize(text);
  if (!toks.length || !(end > start)) return [];
  const sy = toks.map(syllables), pa = toks.map((w, i) => (i === toks.length - 1 ? 0 : pauseAfter(w)));
  const unit = (end - start) / (sy.reduce((a, b) => a + b, 0) + pa.reduce((a, b) => a + b, 0));
  let t = start;
  return toks.map((w, i) => {
    const s = t, e = t + sy[i] * unit; t = e + pa[i] * unit;
    return { w, start: +s.toFixed(3), end: +Math.min(end, e).toFixed(3), conf: null, ...(lang ? { lang } : {}) };
  });
}

// Read a RIFF/WAVE buffer (PCM 16/24/32-bit or float32) and find the audible span: the first and last 10 ms window
// louder than `threshold` dBFS. Returns null for anything that is not a WAV we can read (callers fall back to [0, dur]).
export function speechBounds(buf, { threshold = -45, win = 0.01 } = {}) {
  if (!Buffer.isBuffer(buf) || buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') return null;
  let p = 12, fmt = null, data = null;
  while (p + 8 <= buf.length) {
    const id = buf.toString('ascii', p, p + 4), size = buf.readUInt32LE(p + 4), body = p + 8;
    if (id === 'fmt ') fmt = { format: buf.readUInt16LE(body), channels: buf.readUInt16LE(body + 2), rate: buf.readUInt32LE(body + 4), bits: buf.readUInt16LE(body + 14) };
    if (id === 'data') { data = [body, Math.min(buf.length, body + size)]; break; }
    p = body + size + (size & 1);
  }
  if (!fmt || !data || !fmt.rate || !fmt.channels) return null;
  const bytes = fmt.bits / 8, frame = bytes * fmt.channels, n = Math.floor((data[1] - data[0]) / frame);
  const float = fmt.format === 3;
  const read = (off) => (float ? buf.readFloatLE(off) : bytes === 2 ? buf.readInt16LE(off) / 32768 : bytes === 3 ? buf.readIntLE(off, 3) / 8388608 : bytes === 4 ? buf.readInt32LE(off) / 2147483648 : (buf[off] - 128) / 128);
  if (![1, 2, 3, 4].includes(bytes)) return null;
  const step = Math.max(1, Math.round(fmt.rate * win)), lim = 10 ** (threshold / 20), loud = [];
  for (let i = 0; i < n; i += step) {
    let sum = 0, c = 0;
    for (let k = i; k < Math.min(n, i + step); k++) { const v = read(data[0] + k * frame); sum += v * v; c++; }
    loud.push(Math.sqrt(sum / c) > lim);
  }
  const duration = +(n / fmt.rate).toFixed(3), first = loud.indexOf(true), last = loud.lastIndexOf(true);
  if (first < 0) return { start: 0, end: 0, duration, silent: true };
  return { start: +((first * step) / fmt.rate).toFixed(3), end: +Math.min(duration, ((last + 1) * step) / fmt.rate).toFixed(3), duration };
}

export function wordsFile(text, duration, { engine = 'tts', lang = null, bounds = null, voice = null } = {}) {
  const start = bounds && !bounds.silent ? bounds.start : 0, end = bounds && !bounds.silent && bounds.end > start ? bounds.end : duration;
  return { engine, voice, lang, duration, wordTiming: 'estimated', note: 'Syllable-weighted inside the audible span; run forced alignment for frame-exact hits.',
    words: estimateWords(text, duration, { start, end }) };
}

export function offsetWords(words, t, extra = {}) {
  return (words || []).map(w => ({ ...w, start: +(w.start + t).toFixed(3), end: +(w.end + t).toFixed(3), ...extra }));
}
