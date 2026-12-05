import type { ShotFx } from "./fx/presets";
import type { BeatMap } from "./fx/core";
// The plan written by lib/factory.mjs (studio.factory-plan/1): everything in frames, nothing hand-timed.
export type Shot = {
  scene: string; beat: string | null; kind: "still" | "plate" | "number" | "sketch" | "title"; from: number; dur: number;
  pictureFx?: ShotFx; src?: string; bg?: string; move?: "push-in" | "pull-out" | "drift" | "static"; origin?: string; rate?: number;
  value?: string; sub?: string | string[]; bars?: { label: string; value: number; color?: string }[]; max?: number;
  headline?: string; tag?: string; transition?: import("./fx/transitions").TransitionSpec; fx?: import("./fx/layers").LayerSpec[]; start?: number; loop?: number; pulse?: { bpm?: number; lub?: number; dub?: number; vel?: number; sfx?: boolean }; filters?: import("./fx/picture").PictureSpec[]; grade?: import("./fx/resolve").GradeSpec; landFrame?: number; subFrom?: number; card?: string; cardLabel?: string; note?: string;
};
export type Plan = {
  words?: {scene:string; text:string; from:number; to:number}[];
  beatMap?: BeatMap; beatTrack?: string;
  schema: string; episode: string | null; fps: number; width: number; height: number; total: number; base: string;
  look: { bg?: string; accent?: string; font?: string; label?: string; paper?: string; ink?: string; floor?: string };
  scenes: { id: string; beat: string | null; from: number; voiceFrom: number; voiceTo: number; light: string | null; color: string | null }[];
  shots: Shot[]; captions: { from: number; to: number; text: string; words?: { w: string; from: number; to: number }[] }[]; audio: string | null; fxmap?: string; captionStyle?: string;
};
