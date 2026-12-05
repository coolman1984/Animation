import type { CSSProperties } from 'react';
import { clamp, shake } from './core';
import { transitions, type ShotFx } from './presets';

export function enterTransition(options: ShotFx, frame: number): { plate: CSSProperties; overlay: CSSProperties } {
  const id = options.transition;
  if (!id || !Object.hasOwn(transitions, id)) return { plate: {}, overlay: {} };
  const length = transitions[id].frames;
  if (frame < 0 || frame >= length) return { plate: {}, overlay: {} };
  const p = clamp(frame / (length - 1)), q = (1 - p) ** 2;
  const tint = options.tint || '#b5dcff';
  const plate: CSSProperties = {}, overlay: CSSProperties = {};
  const dir = options.direction || 'left';
  const offset = 14 * q * (dir === 'right' || dir === 'down' ? -1 : 1);
  const axis = dir === 'up' || dir === 'down' ? 'Y' : 'X';
  switch (id) {
    case 'whip_pan':
      plate.transform = `scale(${1 + .32 * q}) translate${axis}(${offset}%)`;
      plate.filter = `blur(${18 * q}px)`;
      break;
    case 'whip_zoom_in':
    case 'whip_zoom_out':
      plate.transform = `scale(${1 + (id === 'whip_zoom_in' ? -.18 : .36) * q})`;
      plate.filter = `blur(${20 * q}px)`;
      break;
    case 'exposure_flash':
      Object.assign(overlay, { background: tint, opacity: .65 * q, mixBlendMode: 'screen' });
      break;
    case 'light_leak_wipe':
      Object.assign(overlay, { background: `linear-gradient(111deg,transparent 30%,${tint} 49%,transparent 68%)`,
        opacity: Math.sin(Math.PI * p) * .65, transform: `translateX(${(p - .5) * 190}%)`, mixBlendMode: 'screen' });
      break;
    case 'rgb_glitch_tear':
      plate.transform = `translateX(${q * Math.sin(frame * 2.1) * 13}px) scale(1.035)`;
      Object.assign(overlay, { opacity: .27 * q, background: 'repeating-linear-gradient(0deg,transparent 0 19px,#0ff 20px,#f01959 22px,transparent 24px 53px)', mixBlendMode: 'screen' });
      break;
    case 'spin_blur_360':
      plate.transform = `scale(${1 + .75 * q}) rotate(${90 * q}deg)`;
      plate.filter = `blur(${16 * q}px)`;
      break;
    case 'luma_fade_dissolve':
      plate.opacity = p;
      plate.filter = `contrast(${1 + 2 * q})`;
      break;
    case 'ink_matte_wipe':
      plate.maskImage = `radial-gradient(ellipse at 41% 53%,#000 ${p * 110 - 15}%,transparent ${p * 110 + 3}%)`;
      break;
    case 'camera_shake_cut': {
      const [x, y] = shake(frame, 15 * q);
      plate.transform = `scale(${1 + .045 * q}) translate(${x}px,${y}px)`;
      break;
    }
    case 'iris_portal_zoom':
      plate.clipPath = `circle(${115 * p}% at 50% 50%)`;
      plate.transform = `scale(${1 + .27 * q})`;
      break;
    case 'split_shutter':
      plate.clipPath = `inset(0 ${50 * q}% 0 ${50 * q}%)`;
      break;
    case 'match_scale_morph':
      plate.transform = `scale(${1 + .17 * q})`;
      plate.filter = `blur(${4 * q}px)`;
      break;
  }
  return { plate, overlay };
}
