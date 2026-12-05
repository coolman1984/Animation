// Fonts (OFL: Inter, Geist; public/fonts), loaded once before the first frame.
import { continueRender, delayRender, staticFile } from "remotion";
let started = false;
export function loadFonts() {
  if (started || typeof document === "undefined") return; started = true;
  const h = delayRender("factory fonts");
  Promise.all([new FontFace("Inter", `url(${staticFile("fonts/Inter-latin.woff2")})`, { weight: "100 900" }).load(),
    new FontFace("Geist", `url(${staticFile("fonts/Geist-500-latin.woff2")})`, { weight: "500" }).load()])
    .then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(h); }, () => continueRender(h));
}
