// One-command builds: a short draft by default, one review, or all final deliveries.
// See WORKFLOW.md for profiles, targeted ranges, cache dependencies and artistic acceptance.
// Each run writes a new numbered take in out/<film>/takeNN — nothing is overwritten.
import { mkdirSync, readdirSync, writeFileSync, copyFileSync, readFileSync, existsSync, appendFileSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildOptions, frameRange, validateConfig } from './lib/build-options.mjs';
import { fingerprint, cached, importGraph, vendorVersions } from './lib/cache.mjs';
import { buildCheck } from './lib/doctor.mjs';
import { run, video, textTimeline } from './lib/render.mjs';
import { probe, loudness, measureAll, contactSheet, gates } from './lib/measure.mjs';
import { assembleAudio, masterAudio, mux, shareCopy, captions, stillAt, webpPreview, deliveryExtras, captionLanguage } from './lib/finish.mjs';
import { loadProduction, reviewTimes } from './lib/production.mjs';
import { reviewEvidence, aspectCompare } from './lib/review.mjs';
import { loadMusicMap } from './lib/musicmap.mjs';
import { externalRender, validateEngine } from './lib/engines.mjs';
import { memoryBudget } from './lib/platform.mjs';
import { tasteGate } from './lib/tastegate.mjs';
import { mixCheck } from './lib/mixcheck.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
// Films live in <name>/ or examples/<name>/; output file names use the last path part.
const [filmName, ...flags] = process.argv.slice(2);
if (!filmName || !/^[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)?$/.test(filmName)) { console.error('usage: node make.mjs <film> [--profile=draft|review|final] [--only=name] [--range=start:end | --shot=id[,id]] [--workers=1..16]'); process.exit(2); }
const cfg = (await import(pathToFileURL(join(ROOT, filmName, 'config.mjs')).href)).default;
const label = filmName.split('/').pop();
// --shot=id[,id] → the range covering those production shots plus 0.5 s of entry/exit context.
const shotFlag = flags.find(f => f.startsWith('--shot='));
if (shotFlag) {
  try {
    const plan = JSON.parse(readFileSync(join(ROOT, cfg.production), 'utf8'));
    const ids = shotFlag.slice(7).split(','), shots = plan.shots.filter(s => ids.includes(s.id));
    if (shots.length !== ids.length) throw new Error(`unknown shot in ${shotFlag}; shots: ${plan.shots.map(s => s.id).join(', ')}`);
    const a = Math.max(0, Math.min(...shots.map(s => s.start)) - 0.5), b = Math.min(plan.duration, Math.max(...shots.map(s => s.end)) + 0.5);
    flags.splice(flags.indexOf(shotFlag), 1, `--range=${+a.toFixed(3)}:${+b.toFixed(3)}`);
  } catch (error) { console.error(error.message); process.exit(2); }
}
let options;
try {
  const profileFlag = flags.find((f) => f.startsWith('--profile='))?.slice(10) || 'draft', configErrors = validateConfig(cfg, { profile: profileFlag });
  if (configErrors.length) throw new Error(`${filmName}/config.mjs: ${configErrors.join('; ')}`);
  options = buildOptions(cfg, flags);
} catch (error) { console.error(error.message); process.exit(2); }
const { profile, selected, range, workers, settings } = options;
// Every line also goes to takes/<film>/build.log (appended once the folder exists), so a crashed run still leaves its story.
let logFile = null; const logBuffer = [];
const say = (line) => { console.log(line); if (logFile) { try { appendFileSync(logFile, line + '\n'); } catch {} } else logBuffer.push(line); };
const log = (...a) => say(`[${new Date().toISOString().slice(11, 19)}] ${a.join(' ')}`);
const started = performance.now();
// Fail on missing inputs/contradictory content before launching browsers or synthesizing a score.
const production = loadProduction(ROOT, cfg, { final: profile === 'final' });
for (const warning of production.warnings) log('content note:', warning);
production.errors.push(...validateEngine(cfg.engine));
const external = cfg.engine?.type === 'external';
if (production.errors.length) { console.error(production.errors.join('\n')); process.exit(1); }

// 0. Tools + syntax. Both are reused while their inputs are unchanged: every process launch costs ~1 s on Windows.
const doc = await buildCheck();
if (!doc.ok) { console.error('doctor failed — run node lib/doctor.mjs'); process.exit(1); }
const syntaxFiles = [...(external ? [] : [cfg.film]), ...(cfg.score ? [cfg.score] : []), 'lib/motion.js', 'lib/render.mjs', 'lib/audio.mjs'];
// One node process parses every module (vm.SourceTextModule: syntax only, nothing is linked or run) instead of one --check each.
const PARSE = "const vm=require('node:vm'),fs=require('node:fs');for(const f of process.argv.slice(1)){try{new vm.SourceTextModule(fs.readFileSync(f,'utf8'),{identifier:f})}catch(e){console.error(f+': '+e.message);process.exitCode=1}}";
await cached(join(ROOT, 'takes', filmName, 'syntax.cache.json'), fingerprint(ROOT, syntaxFiles, { node: process.version }), [],
  () => run(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', PARSE, ...syntaxFiles.map(f => join(ROOT, f))]), () => {});

const TAKES = join(ROOT, 'takes', filmName);
mkdirSync(TAKES, { recursive: true });
logFile = join(TAKES, 'build.log'); writeFileSync(logFile, `${new Date().toISOString()} ${process.argv.slice(2).join(' ')}\n${logBuffer.join('\n')}\n`);
// Memory decides the worker count (lib/platform.mjs): say so up front, with the one fix the owner can make.
const mem = memoryBudget();
log(`memory: ${mem.headroomGB} GB usable (RAM free ${mem.freeGB} of ${mem.totalGB} GB${mem.commitFreeGB !== null ? `, commit free ${mem.commitFreeGB} of ${mem.commitLimitGB} GB, page file ${mem.pagefileMB} MB ${mem.pagefileAuto ? 'system-managed' : 'FIXED'}` : ''})`);
if (mem.commitFreeGB !== null && !mem.pagefileAuto && mem.pagefileMB < 8192) log('note: a fixed small page file limits render workers; set the Windows page file to system-managed for faster builds');
// Score imports can live outside the film folder: conservative studio inputs keep reuse safe.
const audioAssets = (production.plan?.assets || []).filter(a => ['music', 'sfx'].includes(a.role)).map(a => a.path);
const visualAssets = (production.plan?.assets || []).filter(a => !['music', 'sfx', 'reference'].includes(a.role)).map(a => a.path);
const scoreInputs = [cfg.score, 'lib', 'assets', ...(cfg.production ? [cfg.production] : []), ...audioAssets, ...(cfg.cacheInputs || [])];
const scoreKey = fingerprint(ROOT, scoreInputs, { node: process.version });
let scoreCached = false;
if (profile !== 'draft') {
  log('score');
  scoreCached = await cached(join(TAKES, 'score.cache.json'), scoreKey, ['mix.wav', 'music.wav', 'sfx.wav'].map(f => join(TAKES, f)),
    () => run('node', [join(ROOT, cfg.score)]), log);
}

// 2. New take folder.
const outBase = join(ROOT, 'out', filmName); mkdirSync(outBase, { recursive: true });
const n = Math.max(0, ...readdirSync(outBase).map((d) => +(d.match(/^take(\d+)$/)?.[1] || 0))) + 1;
const OUT = join(outBase, `take${String(n).padStart(2, '0')}`); mkdirSync(OUT);
log('take', OUT);

// Picture cache includes local imported code, fonts and images, not just their mtimes.
// A sound-only edit leaves silent video reusable. Config values are hashed per artifact.
const pictureInputs = [filmName, 'lib', 'assets', ...(cfg.production ? [cfg.production] : []), ...(cfg.lut ? [cfg.lut] : []), ...visualAssets, ...(cfg.cacheInputs || []), ...(cfg.engine?.inputs || [])];
// Browser session mode is part of the key: an attached launcher browser and the private headless one rasterise slightly
// differently (measured 42 dB PSNR), so one film's frames must never mix modes.
const filmImports = external ? [] : importGraph(join(ROOT, cfg.film)).map((f) => relative(ROOT, f)).filter((f) => !f.startsWith('..'));
const pictureKey = fingerprint(ROOT, [...pictureInputs, ...filmImports], { chromium: doc.chromium.version, engine: cfg.engine ?? 'native', session: process.env.STUDIO_CDP_URL ? 'attach' : 'private', vendor: vendorVersions(ROOT) }, [cfg.score, ...audioAssets]);

const report = { film: filmName, take: n, profile, final: profile === 'final', at: new Date().toISOString(),
  content: { available: !!production.plan, warnings: production.warnings }, scoreCached, deliveries: {} };
if (production.plan) writeFileSync(join(OUT, 'review-plan.json'), JSON.stringify({
  timeline: 'source film seconds, not cut-down delivery seconds',
  times: reviewTimes(production.plan), shots: production.plan.shots,
  note: 'Inspect selected-delivery cut joins separately. Samples do not replace motion/audio playback.'
}, null, 2));
let allOk = true;
const unchecked = []; // checks that could not run: listed in the verdict, never silently counted as passed
// Optional music map (production.musicMap): musical descriptions of cuts/moments in the review gallery.
let music = null;
if (production.plan?.musicMap && existsSync(join(ROOT, production.plan.musicMap))) {
  try { music = loadMusicMap(join(ROOT, production.plan.musicMap)); } catch (error) { log('music map unusable:', error.message); }
}
// Review evidence works in exported-video seconds: shift source-time plan/text by the range start.
const shifted = (offset, plan, text, end = Infinity) => {
  if (!offset && end === Infinity) return { plan, text };
  const sh = (a, b) => ({ start: a - offset, end: Math.min(b, end) - offset });
  const keep = x => x.end > offset && x.start < end; // intersect with [offset, end): nothing outside the exported clip
  return {
    plan: plan && { ...plan, shots: plan.shots.filter(keep).map(x => ({ ...x, ...sh(Math.max(x.start, offset), x.end) })),
      cues: (plan.cues || []).filter(c => c.t >= offset && c.t < end).map(c => ({ ...c, t: c.t - offset })), creative: plan.creative && { ...plan.creative, styleFrames: undefined } },
    text: text && { ...text, lines: text.lines.filter(keep).map(l => ({ ...l, ...sh(Math.max(l.start, offset), l.end) })),
      camera: text.camera && { ...text.camera, samples: text.camera.samples.filter(([t]) => t >= offset && t <= end).map(([t, ...v]) => [t - offset, ...v]) } },
  };
};
// A failed step still leaves a report (audit R9): measure.json says what failed, where; an empty take folder is removed.
let step = 'deliveries';
const reviewed = [];
try {
  for (const d of selected) {
    const deliveryStarted = performance.now();
    const dw = d.w || cfg.w, dh = d.h || cfg.h;
    const renderSettings = { ...settings, w: dw, h: dh, variant: d.variant, segments: d.segments, fadeOut: d.fadeOut, t0: range?.[0] ?? 0, t1: range?.[1] ?? d.duration, ...(cfg.gpu ? { gpu: true } : {}), ...(cfg.dither ? { dither: true } : {}), ...(cfg.subframes > 1 ? { subframes: cfg.subframes } : {}), ...(cfg.lut ? { lut: join(ROOT, cfg.lut) } : {}) };
    const key = fingerprint(ROOT, [], { pictureKey, ...renderSettings });
    const silent = join(TAKES, `${d.name}-${profile}-video.mp4`);
    let renderStats;
    step = `render ${d.name}`; log(`render ${d.name} (${profile})`);
    const reused = await cached(silent + '.cache.json', key, [silent], async () => {
      renderStats = external
        ? await externalRender(cfg.engine, { ...renderSettings, out: silent, root: ROOT, profile })
        : await video({ ...renderSettings, workers, film: join(ROOT, cfg.film), out: silent, resumeKey: key, log: say, expect: { fps: cfg.fps, duration: d.duration } });
      log(`  ${renderStats.frames} frames in ${renderStats.seconds.toFixed(1)} s`);
    }, log);
    if (profile === 'draft') {
      const file = join(OUT, `${label}-${d.name}-DRAFT.mp4`); copyFileSync(silent, file);
      const p = await probe(file);
      const expected = frameRange(range[0], range[1], d.duration, settings.fps);
      const ok = p.width === Math.ceil(Math.round(dw * settings.scale) / 2) * 2 && p.height === Math.ceil(Math.round(dh * settings.scale) / 2) * 2 && p.fps === settings.fps && Math.abs(p.duration - expected.frames / settings.fps) < 1 / settings.fps;
      report.deliveries[d.name] = { file, probe: p, range, cached: reused, seconds: (performance.now() - deliveryStarted) / 1000, render: renderStats, gates: [{ name: 'draft size/fps/duration', ok }], note: 'Silent low-resolution preview; final QA and artistic review still required.' };
      allOk &&= ok; continue;
    }
    step = `text read-back ${d.name}`; log(`text read-back ${d.name}`);
    const textOptions = { w: dw, h: dh, variant: d.variant, segments: d.segments, fadeOut: d.fadeOut, safeRect: d.safe, t0: range?.[0] ?? 0, t1: range?.[1] ?? d.duration, step: 0.1, ...(cfg.gpu ? { gpu: true } : {}) };
    const textFile = join(TAKES, `${d.name}-${profile}-text.json`);
    const textKey = fingerprint(ROOT, [], { pictureKey, ...textOptions });
    const textCached = await cached(textFile + '.cache.json', textKey, [textFile], async () => {
      // External engines have no composer DOM to read back: say so instead of passing vacuously.
      writeFileSync(textFile, JSON.stringify(external ? { lines: [], issues: [], unavailable: `external engine ${cfg.engine.name || ''}: no DOM text read-back` }
        : await textTimeline({ film: join(ROOT, cfg.film), ...textOptions })));
    }, log);
    const text = JSON.parse(readFileSync(textFile, 'utf8'));
    step = `audio ${d.name}`; log(`audio ${d.name}`);
    const cut = join(TAKES, `${d.name}-${profile}-mix.wav`);
    const master = join(TAKES, `${d.name}-${profile}-master.wav`);
    const audioKey = fingerprint(ROOT, [cfg.score, 'lib/audio.mjs', 'lib/finish.mjs', 'lib/measure.mjs', `takes/${filmName}/mix.wav`], { scoreKey, segments: d.segments, fadeOut: d.fadeOut, range, lufs: cfg.lufs, tp: cfg.tp });
    const audioCached = await cached(master + '.cache.json', audioKey, [master], async () => {
      await assembleAudio(join(TAKES, 'mix.wav'), cut, { segments: d.segments, fadeOut: d.fadeOut });
      if (range) {
        const slice = cut + '.range.wav';
        await run('ffmpeg', ['-v', 'error', '-y', '-i', cut, '-ss', String(range[0]), '-t', String(range[1] - range[0]), '-c:a', 'pcm_f32le', slice]);
        await masterAudio(slice, master, { lufs: cfg.lufs, tp: cfg.tp });
      } else await masterAudio(cut, master, { lufs: cfg.lufs, tp: cfg.tp });
    }, log);
    const file = join(OUT, `${label}-${d.name}${profile === 'review' ? '-REVIEW' : ''}-${dw}x${dh}.mp4`);
    await mux(silent, master, file);
    const m = { ...(await measureAll(file)), text };
    const extras = deliveryExtras(cfg, d, { profile, first: d === selected[0] });
    if (extras.shareMB) {
      step = `share copy ${d.name}`; log('share copy');
      const share = join(OUT, `${label}-${d.name}-share-${extras.shareMB}MB.mp4`);
      await shareCopy(file, share, { targetMB: extras.shareMB, duration: m.probe.duration });
      m.share = await probe(share);
    }
    if (extras.musicOnly) {
      step = `music-only ${d.name}`;
      const mus = join(TAKES, 'music-master.wav');
      try {
        await cached(mus + '.cache.json', fingerprint(ROOT, ['lib', `takes/${filmName}/music.wav`], { lufs: cfg.lufs, tp: cfg.tp }), [mus], () => masterAudio(join(TAKES, 'music.wav'), mus, { lufs: cfg.lufs, tp: cfg.tp }), log);
        m.musicOnly = await loudness(mus);
        await run('ffmpeg', ['-v', 'error', '-y', '-i', mus, '-c:a', 'aac', '-b:a', '256k', join(OUT, `${label}-music-only.m4a`)]);
      } catch (error) { say(`   NOTE  no music-only file: ${error.message.split('\n')[0]}`); }
    }
    if (extras.captions) {
      if (text.unavailable || !text.lines?.length) say(`   NOTE  no caption file: ${text.unavailable || 'no readable text in the film'}`);
      else {
        const lang = captionLanguage(text.lines);
        captions(text.lines, join(OUT, `${label}-${d.name}.${lang}`));
        if (cfg.en && lang === 'ar') captions(text.lines, join(OUT, `${label}-${d.name}.en`), { translate: cfg.en });
      }
    }
    for (const [i, t] of extras.thumbs.entries()) await stillAt(file, t, join(OUT, `thumb-${i + 1}.jpg`));
    if (extras.poster !== null && extras.poster !== undefined) await stillAt(file, Math.min(extras.poster, m.probe.duration - 0.05), join(OUT, extras.posterName)); // poster: 0 is valid (audit B11)
    if (extras.sheet) await contactSheet(file, join(OUT, d === selected[0] ? 'contact-sheet.png' : `contact-sheet-${d.name}.png`));
    if (extras.preview) await webpPreview(file, join(OUT, `${label}-${d.name}-preview.webp`));
    // Episode thumbnail (EPISODES.md): config.thumbnail = the script.json "thumbnail" spec → one 1280×720 3D still, first delivery of a final build.
    if (profile === 'final' && cfg.thumbnail && d === selected[0]) { step = 'thumbnail'; log('thumbnail 1280x720'); const { renderThumbnail } = await import('./lib/thumbnail.mjs'); m.thumbnail = (await renderThumbnail(cfg.thumbnail, { out: join(OUT, 'thumbnail-1280x720.png'), language: cfg.language })).metrics; }
    const g = gates(m, { w: dw, h: dh, duration: range ? range[1] - range[0] : d.duration, fps: settings.fps, lufs: cfg.lufs, tp: cfg.tp, fadeOut: range ? Math.max(0, range[1] - (d.duration - (d.fadeOut || 0))) : (d.fadeOut || 0), shareMB: extras.shareMB, holds: (d.holds || (d.segments ? [] : cfg.holds) || []).map(([a, b]) => [a - (range?.[0] || 0), b - (range?.[0] || 0)]),
      darkSpans: (d.segments ? [] : (d.darkSpans || cfg.darkSpans || [])).map(([a, b]) => [a - (range?.[0] || 0), b - (range?.[0] || 0)]) });
    // One finishing checklist for both doors (audit L5): the taste gate and the mix notes ran only for Studio Engine films.
    if (profile === 'final') {
      step = `taste gate ${d.name}`;
      const declared = [...(d.darkSpans || cfg.darkSpans || []), ...(d.holds || (d.segments ? [] : cfg.holds) || [])];
      const tg = tasteGate(file), blank = tg.metrics.blankRuns.filter(([a, b]) => !declared.some(([x, y]) => a >= x - 0.1 && b <= y + 0.1));
      g.push({ name: 'taste: no empty frames mid-film', ok: !blank.length, value: blank.length ? blank.map(([a, b]) => `${a}–${b} s`).join(', ') : 'none outside declared dark spans/holds' });
      const motion = tg.lights.find((x) => x.id === 'motion');   // red only once taste/calibration.json is fitted on the owner's verdicts
      if (motion?.light === 'red') g.push({ name: 'taste: the film moves (owner-calibrated)', ok: false, value: motion.why });
      for (const l of tg.lights.filter((x) => x.light === 'yellow' && x.id !== 'blank-frames')) say(`   NOTE  taste ${l.id}: ${l.why}`);
      m.taste = { metrics: { ...tg.metrics, by10s: undefined }, lights: tg.lights.map(({ id, light }) => ({ id, light })) };
      try { const mc = await mixCheck(file); m.mix = mc; for (const n of mc.notes) say(`   NOTE  mix: ${n}`); } catch (error) { say(`   NOTE  mix check unavailable: ${error.message.split('\n')[0]}`); }
    }
    report.deliveries[d.name] = { file, ...m, cached: reused, textCached, audioCached,
      seconds: (performance.now() - deliveryStarted) / 1000, render: renderStats, range, gates: g };
    say(`\n  ${d.name}`);
    for (const x of g) { say(`   ${x.unchecked ? 'UNCHK' : x.advisory ? 'NOTE ' : x.ok ? 'PASS' : 'FAIL'}  ${x.name.padEnd(36)} ${x.value}`); allOk &&= x.ok; if (x.unchecked) unchecked.push(`${d.name}: ${x.name}`); }
    // Evidence for LOOKING at the export: frames at cuts/copy/camera peaks, strips, crops, advisory notes.
    step = `review evidence ${d.name}`; log(`review evidence ${d.name}`);
    const offset = range?.[0] || 0, sv = shifted(offset, production.plan, text, range?.[1]);
    const evidenceDir = join(OUT, `review-${d.name}`);
    const ev = await reviewEvidence({ video: file, outDir: evidenceDir, fps: settings.fps, plan: d.segments ? null : sv.plan, text: sv.text,
      music: d.segments || offset ? null : music, sourceTimeline: !d.segments,
      holds: (d.holds || (d.segments ? [] : cfg.holds) || []).map(([a, b]) => [a - offset, b - offset]),
      sfxStem: offset || d.segments ? null : join(TAKES, 'sfx.wav'), cues: sv.plan?.cues });
    report.deliveries[d.name].review = { dir: evidenceDir, notes: ev.notes, camera: ev.camera?.max ?? null };
    if (!d.segments && !offset) reviewed.push({ name: d.name, file });
    for (const n of ev.notes) say(`   NOTE  ${n}`);
    // Colour legal range from the same measurement pass: advisory (web players accept it; broadcast does not).
    if (m.range) {
      report.deliveries[d.name].colour = m.range;
      const out = Math.max(m.range.below16, m.range.above235);
      if (out) say(`   NOTE  colour: luma leaves 16–235 on up to ${out}/${m.range.frames} frames (Y ${m.range.minY}–${m.range.maxY}); fine for social/web, grade down for broadcast`);
    }
    say(`   LOOK  ${join(evidenceDir, 'index.html')}`);
  }
  if (reviewed.length > 1) {
    const times = production.plan?.creative?.styleFrames ? Object.values(production.plan.creative.styleFrames) : [0.25, 0.5, 0.75].map(f => f * Math.min(...selected.map(d => d.duration)));
    report.aspectCompare = await aspectCompare(reviewed.map(r => r.file), times.filter(t => selected.every(d => t < d.duration)), join(OUT, 'aspect-compare.jpg'));
    log('aspect comparison', report.aspectCompare);
  }
} catch (error) {
  report.failed = { step, message: String(error.message || error).split('\n').slice(0, 6).join('\n') };
  report.seconds = (performance.now() - started) / 1000;
  log(`FAILED during ${step}: ${report.failed.message}`);
  if (readdirSync(OUT).length) writeFileSync(join(OUT, 'measure.json'), JSON.stringify(report, (k, v) => (k === 'lines' || k === 'samples' ? undefined : v), 2));
  else rmSync(OUT, { recursive: true, force: true });
  process.exit(1);
}
report.seconds = (performance.now() - started) / 1000;
report.unchecked = unchecked;
writeFileSync(join(OUT, 'measure.json'), JSON.stringify(report, (k, v) => (k === 'lines' || k === 'samples' ? undefined : v), 2));
log(`build ${report.seconds.toFixed(1)}s; score ${profile === 'draft' ? 'skipped' : scoreCached ? 'reused' : 'built'}`);
log(allOk ? (profile === 'final' ? 'TECHNICAL GATES PASSED — ARTISTIC REVIEW REQUIRED' : 'PREVIEW CHECKS PASSED — NOT A FINAL DELIVERY') : 'SOME GATES FAILED', OUT);
if (unchecked.length) log(`UNCHECKED (inspect manually before delivery): ${unchecked.join('; ')}`);
process.exit(allOk ? 0 : 1);
