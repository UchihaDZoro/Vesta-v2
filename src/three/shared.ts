import { useEffect, useState } from "react";

export const TX = 6.95; // temple x offset
export const TY = 0.35; // temple height

export type PartId =
  | "mainBoard" | "powerBoard" | "battery" | "speakers" | "haptics" | "camera"
  | "frame" | "lenses" | "temples" | "controls" | "pulse";

/** Where each feature lives, for labels and camera focus. */
export const ANCHORS: Record<string, { pos: [number, number, number]; rot: [number, number] }> = {
  sos: { pos: [TX + 0.4, TY + 0.2, -2.6], rot: [0.1, -1.1] },
  camera: { pos: [0, 0.42, 0.9], rot: [0.05, 0.2] },
  mics: { pos: [4.35, 0.8, 0.5], rot: [0.25, 0.35] },
  sense: { pos: [TX - 0.1, TY, -4.3], rot: [0.15, -0.9] },
  haptics: { pos: [-TX, TY, -10.9], rot: [0.1, 1.2] },
  lens: { pos: [-3.05, -1.55, 0.2], rot: [0, -0.3] },
};
export const FOCUS_PART: Record<string, PartId> = {
  sos: "controls", camera: "camera", mics: "frame", sense: "mainBoard", haptics: "haptics", lens: "lenses",
};


/** True on small or touch screens, where we use cheaper materials. */
export function useSimpleGraphics() {
  const [simple, setSimple] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const f = () => setSimple(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return simple;
}

/**
 * Camera distance that fits a box of `w` by `h` world units inside the view,
 * for a perspective camera with vertical field of view `fovDeg` and the given aspect ratio.
 */
export function fitDistance(w: number, h: number, fovDeg: number, aspect: number) {
  const v = (fovDeg * Math.PI) / 180;
  const hz = h / 2 / Math.tan(v / 2);
  const wz = w / 2 / (Math.tan(v / 2) * aspect);
  return Math.max(hz, wz);
}
