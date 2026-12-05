// Arabic cut of the bridge short: the upstream picture (MIT, Mr omi's claude-animated-shorts) + our Arabic voice and
// burned-in Arabic captions (≤ 5 words a chunk, inside the YouTube Shorts text band x 48–888, y 288–1248).
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { BridgeShort } from "./Bridge";
import capsFull from "./captions.json";
import caps15 from "./captions-15.json";
import { CUTS, CutContext } from "./remap";

// Cairo (OFL, studio/assets/fonts) loaded once before the first frame.
const fontHandle = typeof document !== "undefined" ? delayRender("cairo font") : 0;
if (typeof document !== "undefined") {
  new FontFace("Cairo", `url(${staticFile("fonts/Cairo.ttf")})`, { weight: "200 1000" }).load()
    .then((ff) => { document.fonts.add(ff); continueRender(fontHandle); }, () => continueRender(fontHandle));
}

type Cap = { a: number; b: number; text: string };
const CAPS: Record<string, Cap[]> = { full: capsFull as Cap[], "15": caps15 as Cap[] };

export const Captions: React.FC<{ cut: string }> = ({ cut }) => {
  const f = useCurrentFrame();
  const c = CAPS[cut].find((x) => f >= x.a && f < x.b);
  if (!c) return null;
  const k = Math.min(1, (f - c.a + 1) / 4); // 4-frame pop-in
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div dir="rtl" style={{
        position: "absolute", top: 1090, left: 60, width: 816, textAlign: "center",
        fontFamily: "Cairo, sans-serif", fontWeight: 900, fontSize: 78, lineHeight: 1.3,
        color: "#fff",
        textShadow: [...Array(16)].map((_, i) => `${(6 * Math.cos(i * Math.PI / 8)).toFixed(1)}px ${(6 * Math.sin(i * Math.PI / 8)).toFixed(1)}px 0 #1b1b1b`).join(",") + ",0 10px 0 rgba(0,0,0,.35)", transform: `scale(${0.86 + 0.14 * k})`, opacity: k,
      }}>{c.text}</div>
    </AbsoluteFill>
  );
};

export const BridgeAr: React.FC<{ cut?: string }> = ({ cut = "full" }) => (
  <CutContext.Provider value={CUTS[cut]}>
    <AbsoluteFill>
      <BridgeShort />
      <Captions cut={cut} />
    </AbsoluteFill>
  </CutContext.Provider>
);
