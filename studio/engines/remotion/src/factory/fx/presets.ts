import registry from "./transitions.json";
export const transitions = registry;
export const typography = [
  'capcut_pop_bounce', 'karaoke_word_sweep', 'masked_slide_up', 'kinetic_3d_slam',
  'text_behind_subject', 'glitch_typewriter', 'neon_beat_pulse', 'gradient_shimmer_text',
  'tracking_expand_out', 'safe_zone_auto_fitter',
] as const;
export const atmospheres = ['stage_haze', 'bokeh', 'screen_overlay', 'volumetric_beam', 'anamorphic_flare', 'specular_sweep', 'kick_glow'] as const;
export type Transition = keyof typeof transitions;
export type Typography = typeof typography[number];
export type Atmosphere = typeof atmospheres[number];
export type ShotFx = {
  transition?: Transition; typography?: Typography; atmosphere?: Atmosphere[];
  depth?: string; depthAmount?: number; kickPump?: number; shakePx?: number;
  fromStill?: string; toStill?: string;
  overlay?: string; matte?: string; amount?: number; tint?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
};
