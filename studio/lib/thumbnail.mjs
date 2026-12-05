// Episode thumbnails as a dedicated Three.js scene (guide §6: "a Three.js scene at a dramatic angle, high-contrast light,
// at most 3 visual elements and 3 words, rendered 1280×720 with every episode"). Not a frame grab (thumbnail-poster's
// stillAt) and not a flat card (covers.mjs): a lit 3D still with real shadows, rim light and a vignette.
//
//   renderThumbnail(spec, { out, language })  → { file, width, height, metrics: { contrast, mean, words, elements } }
//   thumbnailHtml(spec, { language })         → the page (pure; tests read it)
//   node studio.mjs thumbnail <episode | script.json | spec.json> [--out=studio/takes/…/thumbnail.png]
//
// spec (script.json "thumbnail"): { words: "≤ 3 words", angle: low|high|dutch|hero|top|close, side: left|right (text side),
//   elements: [{ kind: sphere|box|cylinder|cone|torus|pillar|coin|jar|crystal|arrow|model|image, color, metal, src }],
//   palette: { bg, key, rim, text, stroke } }   — elements[0] is the hero. model/image src is a studio-relative path
//   (CC0 or own assets only: studio/ASSETS.md).
// Renderer: the studio's Chromium (lib/cdp.mjs) with SwiftShader WebGL (render.mjs GPU_ARGS) and the vendored three
// (node studio.mjs setup gpu). Measures the rendered pixels: a flat, low-contrast result is reported, not hidden.
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { STUDIO, VENDOR } from './capabilities.mjs';
import { validateThumbnailSpec } from './episode.mjs';
import { tokenize } from './wordtime.mjs';
import { slash } from './platform.mjs';

export const SIZE = Object.freeze({ w: 1280, h: 720 });
const ARABIC = /[\u0600-\u06FF]/;
export const DEFAULT_PALETTE = Object.freeze({ bg: '#0b1020', key: '#ffd28a', rim: '#4cc9ff', text: '#ffffff', stroke: '#05070d' });
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

export function thumbnailHtml(spec, { language } = {}) {
  const arabic = language === 'ar' || ARABIC.test(spec.words || '');
  const palette = { ...DEFAULT_PALETTE, ...(spec.palette || {}) };
  const side = spec.side || (arabic ? 'right' : 'left');
  const font = arabic ? { family: 'Lalezar', file: '/assets/fonts/Lalezar-Regular.ttf', weight: 400 } : { family: 'Archivo', file: '/assets/fonts/Archivo.ttf', weight: 900 };
  const cfg = { angle: spec.angle, side, elements: spec.elements, palette, w: SIZE.w, h: SIZE.h };
  return `<!doctype html><html><head><meta charset="utf-8"><title>thumbnail</title>
<style>
@font-face { font-family: '${font.family}'; src: url('${font.file}'); font-weight: 100 900; }
html, body { margin: 0; width: ${SIZE.w}px; height: ${SIZE.h}px; overflow: hidden; background: ${palette.bg}; }
#gl { position: absolute; inset: 0; width: ${SIZE.w}px; height: ${SIZE.h}px; }
#words { position: absolute; top: 0; bottom: 0; ${side}: 56px; width: 46%; display: flex; align-items: center; justify-content: ${side === 'right' ? 'flex-end' : 'flex-start'};
  direction: ${arabic ? 'rtl' : 'ltr'}; text-align: ${side === 'right' ? 'right' : 'left'}; }
#words span { font-family: '${font.family}'; font-weight: ${font.weight}; color: ${palette.text}; line-height: ${arabic ? 1.15 : 0.95}; letter-spacing: ${arabic ? 0 : '-0.02em'};
  -webkit-text-stroke: 14px ${palette.stroke}; paint-order: stroke fill; text-shadow: 0 10px 36px rgba(0,0,0,.65); ${arabic ? '' : 'text-transform: uppercase;'} }
</style>
<script type="importmap">{ "imports": { "three": "/vendor/node_modules/three/build/three.module.js", "three/addons/": "/vendor/node_modules/three/examples/jsm/" } }</script>
</head><body><canvas id="gl" width="${SIZE.w}" height="${SIZE.h}"></canvas><div id="words"><span>${String(spec.words || '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</span></div>
<script type="module">
import * as THREE from 'three';
const C = ${json(cfg)};
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(C.w, C.h, false); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const P = C.palette, col = (h) => new THREE.Color(h);
// Backdrop: radial falloff from the palette background to near black (vignette = contrast around the hero).
{ const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d');
  const heroX = C.side === 'right' ? 0.3 : 0.7, grad = g.createRadialGradient(512 * heroX, 150, 10, 512 * heroX, 150, 360);
  grad.addColorStop(0, P.bg); grad.addColorStop(0.55, '#' + col(P.bg).multiplyScalar(0.45).getHexString()); grad.addColorStop(1, '#020205');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 288); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex; }
scene.fog = new THREE.Fog(col(P.bg).multiplyScalar(0.3), 9, 22);
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: col(P.bg).multiplyScalar(0.35), roughness: 0.6, metalness: 0.1 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.12));
const heroX = C.side === 'right' ? -1.55 : 1.55;
const key = new THREE.SpotLight(col(P.key), 260, 30, Math.PI / 6, 0.45, 1.6);
key.position.set(heroX + (C.side === 'right' ? -4 : 4), 6.5, 4.5); key.target.position.set(heroX, 1, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(col(P.rim), 4); rim.position.set(heroX + (C.side === 'right' ? 3 : -3), 3.5, -6); scene.add(rim);
const fill = new THREE.PointLight(col(P.rim), 3, 6); fill.position.set(heroX, 2.2, 3); scene.add(fill);
const mat = (e, base) => new THREE.MeshPhysicalMaterial({ color: col(e.color || base), metalness: e.metal ?? 0.15, roughness: e.roughness ?? 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 });
function primitive(e) {
  const m = mat(e, ['#ff4d4d', '#ffd21f', '#4cc9ff'][0]);
  switch (e.kind) {
    case 'sphere': return new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), m);
    case 'box': return new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), m);
    case 'cylinder': return new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.8, 64), m);
    case 'cone': return new THREE.Mesh(new THREE.ConeGeometry(1, 2, 64), m);
    case 'torus': { const t = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.32, 48, 128), m); t.rotation.x = 0.5; return t; }
    case 'pillar': return new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 3.4, 48), m);
    case 'coin': { m.metalness = e.metal ?? 1; m.roughness = 0.22; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 96), m); c.rotation.set(Math.PI / 2.4, 0, 0.3); return c; }
    case 'crystal': { m.flatShading = true; m.transmission = 0.35; m.roughness = 0.05; return new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), m); }
    case 'jar': { const curve = new THREE.SplineCurve([[0.001, 0], [0.6, 0.02], [0.8, 0.35], [0.8, 1.1], [0.62, 1.45], [0.48, 1.56], [0.5, 1.76], [0.001, 1.78]].map(([x, y]) => new THREE.Vector2(x, y)));
      m.transmission = 0.25; return new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(80), 128), m); }
    case 'arrow': { const g = new THREE.Group(), red = mat({ ...e, color: e.color || '#ff2d2d' });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.4, 24), red), head = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.55, 32), red);
      head.position.y = 0.95; g.add(shaft, head); return g; }
  }
  return new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m);
}
async function element(e) {
  if (e.kind === 'model') { const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const g = (await new GLTFLoader().loadAsync('/' + e.src)).scene;
    const box = new THREE.Box3().setFromObject(g), s = 2 / Math.max(...box.getSize(new THREE.Vector3()).toArray()); g.scale.setScalar(s);
    // Centre X/Z and ground Y after scaling: a model authored away from its origin still lands on its slot, under the key light.
    const b2 = new THREE.Box3().setFromObject(g), c2 = b2.getCenter(new THREE.Vector3()); g.position.x -= c2.x; g.position.z -= c2.z; g.position.y -= b2.min.y;
    const wrap = new THREE.Group(); wrap.add(g); return wrap; }
  if (e.kind === 'image') { const tex = await new THREE.TextureLoader().loadAsync('/' + e.src); tex.colorSpace = THREE.SRGBColorSpace;
    const a = tex.image.width / tex.image.height, p = new THREE.Mesh(new THREE.PlaneGeometry(2.2 * a, 2.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })); return p; }
  return primitive(e);
}
// Layout: hero big on its third; a second element behind and across; a third small in front. Never more than three.
const toText = C.side === 'right' ? 1 : -1; // second element sits behind and AWAY from the words, third small in front
const SLOTS = [{ x: heroX, z: 0, s: 1.15 }, { x: heroX - toText * 1.7, z: -2.4, s: 0.85 }, { x: heroX + toText * 0.85, z: 1.3, s: 0.42 }];
const objs = await Promise.all(C.elements.slice(0, 3).map(element));
objs.forEach((o, i) => {
  const s = SLOTS[i]; o.scale.multiplyScalar(s.s); o.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  const box = new THREE.Box3().setFromObject(o); o.position.set(s.x, -box.min.y + (C.elements[i].kind === 'arrow' ? 0.4 : 0), s.z);
  if (C.elements[i].kind === 'arrow') { o.rotation.z = C.side === 'right' ? -2.3 : 2.3; o.position.y += 1.2; }
  scene.add(o);
});
const hero = new THREE.Box3().setFromObject(objs[0]), hc = hero.getCenter(new THREE.Vector3()), hs = hero.getSize(new THREE.Vector3());
const cam = new THREE.PerspectiveCamera(32, C.w / C.h, 0.1, 100);
// Distance from the hero's size: it fills ~62 % of the frame height (close: ~85 %), whatever the element.
const fit = (share) => (Math.max(hs.y, hs.x * 0.8) / share) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
const look = hc.clone(), off = C.side === 'right' ? 1.25 : -1.25; // hero on its third, the words keep their half
const place = (dir, share = 0.62) => { const d = fit(share); cam.position.copy(hc).add(dir.normalize().multiplyScalar(d)); };
switch (C.angle) {
  case 'low': place(new THREE.Vector3(off * 0.12, -0.16, 1)); cam.position.y = Math.max(0.25, cam.position.y); look.y = hc.y + hs.y * 0.12; break;
  case 'high': place(new THREE.Vector3(off * 0.12, 0.75, 1)); break;
  case 'top': place(new THREE.Vector3(0.02, 1, 0.15), 0.5); break;
  case 'dutch': place(new THREE.Vector3(off * 0.15, 0.12, 1)); break;
  case 'close': place(new THREE.Vector3(off * 0.1, 0.05, 1), 0.85); break;
  default: cam.fov = 28; place(new THREE.Vector3(off * 0.45, -0.05, 1)); cam.position.y = Math.max(0.35, cam.position.y);
}
const shift = off * fit(0.62) * 0.18; look.x += shift; cam.position.x += shift; cam.lookAt(look); if (C.angle === 'dutch') cam.rotateZ(C.side === 'right' ? 0.21 : -0.21); cam.updateProjectionMatrix();
await document.fonts.ready;
// Words: as large as fits their half of the frame (≤ 3 words, so this stays huge).
const span = document.querySelector('#words span'), box = document.getElementById('words');
let size = 190; span.style.fontSize = size + 'px';
while (size > 40 && (span.scrollWidth > box.clientWidth || span.offsetHeight > C.h * 0.78)) { size -= 4; span.style.fontSize = size + 'px'; }
renderer.render(scene, cam);
// Pixel check of the 3D layer: luminance spread (p95 - p5) and mean, on a 160×90 sample.
const c2 = document.createElement('canvas'); c2.width = 160; c2.height = 90; const g2 = c2.getContext('2d'); g2.drawImage(renderer.domElement, 0, 0, 160, 90);
const px = g2.getImageData(0, 0, 160, 90).data, L = [];
for (let i = 0; i < px.length; i += 4) L.push((0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255);
L.sort((a, b) => a - b);
window.ready = { heroOffset: [+(hc.x - heroX).toFixed(3), +hc.z.toFixed(3)], contrast: +(L[Math.floor(L.length * 0.95)] - L[Math.floor(L.length * 0.05)]).toFixed(3), mean: +(L.reduce((a, b) => a + b, 0) / L.length).toFixed(3), fontSize: size };
</script></body></html>`;
}

const OUT_ROOTS = () => [resolve(STUDIO, 'out'), resolve(STUDIO, 'takes')];
export function assertThumbOut(file) {
  const abs = resolve(file);
  if (!OUT_ROOTS().some(r => abs.startsWith(r + sep))) throw new Error('thumbnail output must be inside studio/out or studio/takes (renders are never committed)');
  return abs;
}

export async function renderThumbnail(spec, { out, language } = {}) {
  const errors = validateThumbnailSpec(spec);
  if (errors.length) throw new Error(`thumbnail: ${errors.join('; ')}`);
  if (!existsSync(join(VENDOR, 'three', 'build', 'three.module.js'))) throw new Error('three is not vendored: run `node studio.mjs setup gpu` (MIT, nothing committed)');
  for (const e of spec.elements) if (e.src && !existsSync(join(STUDIO, e.src))) throw new Error(`thumbnail element source not found: studio/${e.src}`);
  out = assertThumbOut(out || join(STUDIO, 'out', 'thumbnails', 'thumbnail.png'));
  const page = join(STUDIO, 'takes', '_thumbnail', `t-${process.pid}-${Date.now()}.html`);
  mkdirSync(dirname(page), { recursive: true }); mkdirSync(dirname(out), { recursive: true });
  writeFileSync(page, thumbnailHtml(spec, { language }));
  const { serve } = await import('./serve.mjs'), { launch, screenshot, settleCapture, imageWidth } = await import('./cdp.mjs'), { GPU_ARGS } = await import('./render.mjs');
  const srv = await serve(STUDIO, { cache: 'no-cache' });
  let client;
  try {
    client = await launch({ width: SIZE.w, height: SIZE.h, scale: 1, extraArgs: GPU_ARGS });
    const errs = []; client.on('Runtime.exceptionThrown', p => errs.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text));
    await client.goto(`http://127.0.0.1:${srv.port}/${slash(relative(STUDIO, page))}`);
    let metrics = null;
    for (let i = 0; i < 400 && !(metrics = await client.eval('window.ready || null')); i++) {
      if (errs.length) throw new Error('thumbnail page error: ' + errs.join('\n'));
      await new Promise(r => setTimeout(r, 50));
    }
    if (!metrics) throw new Error('thumbnail page did not finish rendering (20 s)');
    await settleCapture(client);
    const shot = await screenshot(client, { format: 'png', captureBeyondViewport: false });
    const png = Buffer.from(shot.data, 'base64');
    if (imageWidth(png) !== SIZE.w) throw new Error(`thumbnail width ${imageWidth(png)} != ${SIZE.w}`);
    writeFileSync(out, png);
    const notes = [];
    if (metrics.contrast < 0.45) notes.push(`low contrast in the 3D layer (luminance spread ${metrics.contrast}); brighten the key light or darken the background`);
    if (metrics.mean > 0.6) notes.push(`very bright overall (mean ${metrics.mean}); thumbnails read best as a lit subject on a dark ground`);
    return { file: out, width: SIZE.w, height: SIZE.h, metrics: { ...metrics, words: tokenize(spec.words).length, elements: spec.elements.length }, notes };
  } finally {
    if (client) await client.close();
    srv.close(); rmSync(page, { force: true });
  }
}
