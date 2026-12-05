// Overlays any shot may carry (tag · headline · card · note · sub), each in its fixed safe-zone slot (safe.ts).
import React from "react";
import { SAFE, SAFE_W, SLOT, clamp01, smoother } from "./safe";

const shadow = "0 3px 18px rgba(0,0,0,.6)";
/** "*word*" in a headline is drawn in the accent colour */
const accentText = (s: string, accent: string) => s.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color: accent }}>{p.slice(1, -1)}</span> : <React.Fragment key={i}>{p}</React.Fragment>));

export const Headline: React.FC<{ text: string; accent: string; t: number }> = ({ text, accent, t }) => (
  <div style={{ position: "absolute", top: SLOT.headline.top, left: SAFE.left, width: SAFE_W, fontFamily: "Inter", fontWeight: 800, fontSize: 66, lineHeight: 1.08, color: "#fff",
    letterSpacing: -1.5, textShadow: shadow, opacity: clamp01(t / 0.25) }}>{accentText(text, accent)}</div>
);
export const Tag: React.FC<{ text: string; top?: number; dim?: boolean }> = ({ text, top = SLOT.tag.top, dim }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_W, fontFamily: "Geist", fontSize: 28, letterSpacing: 4, textTransform: "uppercase",
    color: dim ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.8)", textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>{text}</div>
);
export const Note: React.FC<{ text: string; t: number; delay?: number }> = ({ text, t, delay = 0 }) => (
  <div style={{ position: "absolute", top: SLOT.note.top, left: SAFE.left, width: SAFE_W, fontFamily: "Geist", fontSize: 34, lineHeight: 1.25, color: "rgba(255,255,255,.85)",
    textShadow: "0 2px 10px rgba(0,0,0,.7)", opacity: clamp01((t - delay) / 0.4) }}>{text}</div>
);
export const Card: React.FC<{ text: string; label?: string; accent: string; t: number }> = ({ text, label = "Daily habits", accent, t }) => (
  <div style={{ position: "absolute", left: SAFE.left, top: SLOT.card.top, width: SAFE_W, opacity: clamp01(t / 0.3), transform: `translateY(${(1 - smoother(t / 0.4)) * 16}px)` }}>
    <div style={{ width: 44, height: 4, background: accent, marginBottom: 14 }} />
    <div style={{ fontFamily: "Geist", fontSize: 24, letterSpacing: 4, color: "rgba(255,255,255,.85)", textTransform: "uppercase" }}>{label}</div>
    <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 58, color: "#fff", letterSpacing: -1, textShadow: shadow }}>{text}</div>
  </div>
);
/** lines under a number: the first big, the rest small (comparison group + source) */
export const Sub: React.FC<{ lines: string[]; t: number; delay?: number }> = ({ lines, t, delay = 1.0 }) => (
  <div style={{ position: "absolute", top: SLOT.sub.top, left: SAFE.left, width: SAFE_W, textAlign: "center" }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: i ? "Geist" : "Inter", fontWeight: i ? 500 : 800, fontSize: i ? 34 : 54, color: i ? "rgba(255,255,255,.7)" : "#fff",
        marginTop: i ? 24 : 0, opacity: clamp01((t - delay - 0.2 * i) / 0.4), textShadow: shadow }}>{l}</div>
    ))}
  </div>
);
