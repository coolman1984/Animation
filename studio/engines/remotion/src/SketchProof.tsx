// SketchProof: the hand-drawn kit on paper (1080×1920, 30 fps, 4 s). Demo numbers are placeholders, labelled as such on screen.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Sketch, SketchBars } from "./lib/Sketch";

export const SketchProof: React.FC = () => {
  const f = useCurrentFrame(), p = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #fbf6ea 0%, #efe6d2 100%)" }}>
      <svg width={1080} height={1920}>
        <text x={110} y={300} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={72} fill="#1d1b2e" opacity={p(0, 8)}>Hand-drawn kit</text>
        <Sketch shape={{ kind: "line", x1: 110, y1: 330, x2: 640, y2: 330 }} progress={p(6, 24)} seed={5} stroke="#e4572e" strokeWidth={6} />
        <SketchBars x={130} y={520} w={820} h={620} progress={p(14, 80)} ink="#1d1b2e"
          data={[{ label: "A", value: 12 }, { label: "B", value: 24, color: "#2e86ab" }, { label: "C", value: 18, color: "#f2a541" }]} />
        <Sketch shape={{ kind: "circle", x: 540, y: 1420, d: 300 }} progress={p(70, 100)} seed={8} stroke="#2e86ab" strokeWidth={5} />
        <Sketch shape={{ kind: "arrow", x1: 250, y1: 1650, x2: 450, y2: 1480 }} progress={p(90, 112)} seed={9} stroke="#e4572e" strokeWidth={6} boil={4} frame={f} />
        <text x={110} y={1800} fontFamily="Inter, sans-serif" fontSize={30} fill="#6b6478">Demo values only</text>
      </svg>
    </AbsoluteFill>
  );
};
