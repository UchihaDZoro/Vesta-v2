/**
 * Offline renderer for the VESTA motion film. Not part of the site build.
 * Everything on screen is a pure function of time t (seconds), so frames can be captured one by one:
 *   window.seek(t) -> Promise that resolves once that frame is drawn.
 * Size comes from the query string (?w=1920&h=1080, or ?w=1080&h=1920 for the portrait cut). In portrait,
 * every caption and visual sits inside the central band so the site can crop the frame to any phone shape.
 */
import { createRoot } from "react-dom/client";
import { Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import GlassesModel from "../three/GlassesModel";
import { RiskRing, waveHeights } from "../components/viz";
import NavMap from "../components/NavMap";
import "../index.css";

const q = new URLSearchParams(location.search);
const W = Number(q.get("w") || 1920), H = Number(q.get("h") || 1080);
const PORTRAIT = H > W;
const U = Math.min(W, H) / 1080; // layout unit
export const DURATION = 14;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (a: number, b: number, t: number) => clamp((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 4);
const easeInOut = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const io = (a: number, b: number, t: number) => easeInOut(lin(a, b, t));
const out = (a: number, b: number, t: number) => easeOut(lin(a, b, t));

/** Scene table: start, end. Each scene opens as a rounded card that grows to the full frame over the last. */
const S = {
  title: [0, 2.5],
  listen: [2.3, 5.0],
  risk: [4.8, 7.4],
  route: [7.2, 10.2],
  circle: [10.0, 12.2],
  end: [12.0, 14],
} as const;
type Key = keyof typeof S;
const local = (k: Key, t: number) => t - S[k][0];

const FONT = "'Outfit Variable', sans-serif";
const MONO = "'Geist Variable', sans-serif";
const GOLD: CSSProperties = {
  background: "linear-gradient(100deg,#f6e3a8 0%,#e2c06a 30%,#b8892c 55%,#e7c873 75%,#f8e7b4 100%)",
  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
};

/** A scene layer: enters as a card growing from the centre, with a slight push-in on its content. */
function Layer({ k, t, z, bg = "#0a0a0a", children }: { k: Key; t: number; z: number; bg?: string; children: ReactNode }) {
  const [a, b] = S[k];
  if (t < a || t > b + 0.4) return null;
  const e = k === "title" ? 1 : out(a, a + 0.55, t);
  const ix = (1 - e) * (PORTRAIT ? 14 : 22), iy = (1 - e) * (PORTRAIT ? 22 : 18);
  const r = (1 - e) * 40 * U;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: z, clipPath: `inset(${iy}% ${ix}% round ${r}px)`, background: bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.12 - 0.12 * e})` }}>{children}</div>
    </div>
  );
}

/** Feature label and headline: words rise out of a mask one after another. */
function Caption({ t, a, b, label, text, pos }: { t: number; a: number; b: number; label: string; text: string; pos: CSSProperties }) {
  const words = text.split(" ");
  const gone = io(b - 0.35, b, t);
  return (
    <div style={{ position: "absolute", ...pos, opacity: 1 - gone, transform: `translateY(${-gone * 30 * U}px)`, textAlign: PORTRAIT ? "center" : "left" }}>
      <div style={{ fontFamily: MONO, fontSize: 20 * U, letterSpacing: "0.22em", textTransform: "uppercase", ...GOLD, opacity: out(a, a + 0.4, t) }}>{label}</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: (PORTRAIT ? 96 : 92) * U, letterSpacing: "-0.04em", lineHeight: 1, color: "#fff", marginTop: 18 * U }}>
        {words.map((w, i) => {
          const k = out(a + 0.1 + i * 0.07, a + 0.6 + i * 0.07, t);
          return (
            <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.08em", marginRight: "0.24em" }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - k) * 110}%)` }}>{w}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Caption placement: lower left in landscape, centred under the visual in portrait. */
const capPos: CSSProperties = PORTRAIT ? { left: 0, right: 0, top: H * 0.6 } : { left: 120 * U, bottom: 110 * U, maxWidth: 900 * U };

// ------------------------------------------------------------------ 3-D glasses

function buildAt(t: number) {
  if (t < 2.4) return 0;
  if (t < 4.6) return easeInOut((t - 2.4) / 2.2);
  return 1;
}
const source = { t: 0, get() { return buildAt(this.t); } };

function Rig({ onReady }: { onReady: (draw: (t: number) => void) => void }) {
  const { advance, camera, clock } = useThree();
  const group = useRef<THREE.Group>(null);
  useEffect(() => {
    clock.autoStart = false;
    clock.stop();
    onReady((t) => {
      source.t = t;
      const g = group.current!;
      const cam = camera as THREE.PerspectiveCamera;
      const fit = PORTRAIT ? 2.7 : 1;
      if (t < 8) {
        // listen: assembling, slow orbit, dolly in
        const k = lin(2.3, 5.0, t);
        g.rotation.set(0.18, -1.5 + easeInOut(k) * 1.25, 0);
        g.position.set(PORTRAIT ? 0 : 3.2, PORTRAIT ? 9 : 0.6, 0);
        const z = THREE.MathUtils.lerp(50, 36, easeInOut(k)) * fit;
        cam.position.set(0, z * 0.12, z);
      } else {
        // end: three-quarter hero angle, gentle drift
        const k = lin(12.0, 14, t);
        g.rotation.set(0.12 + k * 0.04, -0.42 + k * 0.22, 0);
        g.position.set(0, PORTRAIT ? 7 : 3.4, 0);
        const z = THREE.MathUtils.lerp(44, 40, easeInOut(k)) * fit;
        cam.position.set(0, z * 0.1, z);
      }
      cam.lookAt(0, 0.4, 0);
      clock.elapsedTime = t;
      advance(t * 1000);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <group ref={group}><GlassesModel source={source} /></group>;
}

function Glasses3D({ onReady }: { onReady: (d: (t: number) => void) => void }) {
  return (
    <Canvas gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} dpr={1} frameloop="never"
      camera={{ position: [0, 6, 52], fov: 26, near: 0.1, far: 300 }} style={{ width: W, height: H }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[8, 14, 10]} intensity={1.7} />
      <directionalLight position={[-10, 6, -8]} intensity={0.8} color="#ffe6b0" />
      <Suspense fallback={null}>
        <Environment resolution={512} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 6, 8]} scale={[18, 4, 1]} color="#fff6e6" />
          <Lightformer form="rect" intensity={2.2} position={[-10, 2, 2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} color="#ffe2a8" />
          <Lightformer form="rect" intensity={1.8} position={[10, 1, -2]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={2.4} position={[0, 10, -8]} scale={6} color="#ffffff" />
        </Environment>
        <Rig onReady={onReady} />
        <ContactShadows position={[0, -4.4, 0]} opacity={0.5} scale={40} blur={2.6} far={9} resolution={1024} color="#000000" frames={Infinity} />
      </Suspense>
    </Canvas>
  );
}

// ------------------------------------------------------------------ scenes

function TitleScene({ t }: { t: number }) {
  const lines = ["Not another", "panic button."];
  const swap = io(1.35, 1.6, t);
  const lines2 = ["AI that watches", "over you."];
  const size = (PORTRAIT ? 120 : 150) * U;
  const block = (ls: string[], a: number, o: number, y: number) => (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.98, color: "#fff" }}>
        {ls.map((l, i) => {
          const k = out(a + i * 0.12, a + 0.55 + i * 0.12, t);
          return (
            <div key={l} style={{ overflow: "hidden", paddingBottom: "0.06em" }}>
              <div style={{ transform: `translateY(${(1 - k) * 105}%)`, ...(i === 1 && ls === lines2 ? GOLD : {}) }}>{l}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <>
      {block(lines, 0.15, 1 - swap, -swap * 40 * U)}
      {t > 1.4 && block(lines2, 1.5, 1, 0)}
    </>
  );
}

function ListenScene({ t }: { t: number }) {
  const lt = local("listen", t);
  const bars = waveHeights(56, t * 1.1, io(3.4, 4.0, t));
  const chipO = out(3.0, 3.5, t);
  const wave = (
    <div style={{
      position: "absolute", ...(PORTRAIT ? { left: W * 0.1, right: W * 0.1, top: H * 0.42 } : { left: 120 * U, top: 300 * U, width: 640 * U }),
      height: 150 * U, opacity: chipO, transform: `translateY(${(1 - chipO) * 30 * U}px)`,
      background: "#141414", borderRadius: 28 * U, border: "1px solid rgba(255,255,255,0.08)", padding: `${22 * U}px ${26 * U}px`,
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 17 * U, color: "rgba(255,255,255,0.6)" }}>
        <span>Voice and behaviour</span>
        <span style={{ color: "#ff8a6e", opacity: io(3.4, 3.6, t) }}>Possible distress</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 4 * U, marginTop: 10 * U }}>
        {bars.map((h, i) => (
          <span key={i} style={{ flex: 1, height: `${h * 100}%`, borderRadius: 99, background: i > 30 && i < 40 && t > 3.4 ? "linear-gradient(#ff8a6e,#e2412b)" : "#383838" }} />
        ))}
      </div>
    </div>
  );
  return (
    <>
      {wave}
      <Caption t={t} a={S.listen[0] + 0.5} b={S.listen[1]} label="Distress detection" text="It listens for trouble." pos={capPos} />
      <div style={{ position: "absolute", right: PORTRAIT ? undefined : 120 * U, left: PORTRAIT ? 0 : undefined, width: PORTRAIT ? W : undefined, top: PORTRAIT ? H * 0.26 : 120 * U, textAlign: PORTRAIT ? "center" : "right", fontFamily: MONO, fontSize: 18 * U, color: "rgba(255,255,255,0.45)", opacity: out(2.6, 3.0, t) * (1 - io(4.7, 5.0, t)) }}>
        {lt < 0 || PORTRAIT ? "" : "Assembling · 14 parts"}
      </div>
    </>
  );
}

const SIG = [["Location", "Quiet street"], ["Movement", "Sudden stop"], ["Physiological", "Heart rate up"], ["Context", "Late, low light"]];

function RiskScene({ t }: { t: number }) {
  const a = S.risk[0];
  const p = io(a + 0.2, a + 1.3, t);
  const step = t < a + 1.25 ? -1 : Math.floor((t - a - 1.25) / 0.3);
  const active = step < 0 ? undefined : step < 4 ? step : undefined;
  const all = step >= 4;
  const size = PORTRAIT ? W * 0.62 : 700 * U;
  return (
    <>
      <div style={{ position: "absolute", width: size, height: size, ...(PORTRAIT ? { left: (W - size) / 2, top: H * 0.25 } : { right: 160 * U, top: (H - size) / 2 }), transform: `rotate(${(1 - p) * -40}deg)` }}>
        <RiskRing p={p} id="film-rr" spin={(t - a) * 10} active={active}
          center={active !== undefined ? SIG[active][0] : all ? "Elevated" : "Risk picture"}
          sub={active !== undefined ? SIG[active][1] : all ? "All signals combined" : undefined} />
      </div>
      {!PORTRAIT && (
        <div style={{ position: "absolute", left: 120 * U, top: 150 * U, display: "flex", flexDirection: "column", gap: 12 * U }}>
          {SIG.map(([l, v], i) => {
            const k = out(a + 0.5 + i * 0.12, a + 1.0 + i * 0.12, t);
            const on = active === i || all;
            return (
              <div key={l} style={{ display: "flex", gap: 20 * U, alignItems: "center", width: 440 * U, padding: `${16 * U}px ${22 * U}px`, borderRadius: 18 * U, background: on ? "#1d1d1d" : "#151515", border: `1px solid ${on ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.07)"}`, opacity: k, transform: `translateX(${(1 - k) * -40 * U + (active === i ? 12 * U : 0)}px)`, fontFamily: MONO, fontSize: 19 * U }}>
                <span style={{ color: on ? "#fff" : "rgba(255,255,255,0.5)" }}>{l}</span><span style={{ marginLeft: "auto", color: "#fff" }}>{v}</span>
              </div>
            );
          })}
        </div>
      )}
      <Caption t={t} a={a + 0.5} b={S.risk[1]} label="Multimodal risk assessment" text="It reads the risk." pos={capPos} />
    </>
  );
}

function Chips() {
  const c = (dot: string, text: string) => (
    <span style={{ display: "flex", alignItems: "center", gap: 10 * U, padding: `${10 * U}px ${18 * U}px`, borderRadius: 99, background: "rgba(0,0,0,0.8)", color: "#fff", fontFamily: MONO, fontSize: 17 * U }}>
      <span style={{ width: 10 * U, height: 10 * U, borderRadius: 99, background: dot }} />{text}
    </span>
  );
  return <div style={{ display: "flex", gap: 10 * U, flexWrap: "wrap" }}>{c("#ff5c8a", "Direct, through quiet lanes")}{c("#3aa8ff", "Safer, along main roads")}</div>;
}

function RouteScene({ t }: { t: number }) {
  const a = S.route[0];
  const p = io(a + 0.15, a + 1.7, t);
  const time = Math.max(0, t - a - 1.6) * 1.8;
  const push = 1.12 - 0.12 * io(a, S.route[1], t);
  const credit = <span style={{ position: "absolute", right: 16 * U, bottom: 10 * U, fontFamily: MONO, fontSize: 14 * U, color: "rgba(255,255,255,0.4)" }}>© OpenStreetMap contributors</span>;
  if (PORTRAIT) {
    const cw = W * 0.9, ch = cw * 0.8;
    return (
      <>
        <div style={{ position: "absolute", left: (W - cw) / 2, top: H * 0.2, width: cw, height: ch, borderRadius: 36 * U, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}><NavMap p={p} time={time} legend={false} className="h-full w-full" /></div>
          <div style={{ position: "absolute", left: 18 * U, top: 18 * U, opacity: out(a + 0.6, a + 1, t) }}><Chips /></div>
          {credit}
        </div>
        <Caption t={t} a={a + 0.7} b={S.route[1]} label="Safer route recommendations" text="It finds the safer way." pos={capPos} />
      </>
    );
  }
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}><NavMap p={p} time={time} legend={false} className="h-full w-full" /></div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg,rgba(10,10,10,0.92) 0%,rgba(10,10,10,0) 38%)" }} />
      <Caption t={t} a={a + 0.7} b={S.route[1]} label="Safer route recommendations" text="It finds the safer way." pos={{ left: 120 * U, top: 100 * U }} />
      <div style={{ position: "absolute", left: 120 * U, bottom: 90 * U, opacity: out(a + 0.9, a + 1.3, t) }}><Chips /></div>
      {credit}
    </>
  );
}

/** Phone on the lock screen; the island opens into the missed check-in, then contacts confirm one by one. */
function Phone({ t, a, h }: { t: number; a: number; h: number }) {
  const w = h * 0.49;
  const o = io(a + 0.45, a + 0.85, t);
  const iw = w * 0.36 + (w * 0.9 - w * 0.36) * o, ih = h * 0.055 + (h * 0.3 - h * 0.055) * o;
  const people = [["M", "#e2c784"], ["A", "#7fd3cb"], ["R", "#a89bff"]];
  const fs = h / 640;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.17, border: `${7 * fs}px solid #2a2a2a`, background: "#000", padding: 6 * fs, boxShadow: "0 60px 90px -40px rgba(0,0,0,1)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.14, overflow: "hidden", background: "conic-gradient(from 210deg at 40% 60%, #b8913f, #2f8f88, #5b45e0, #e2412b, #b8913f)" }}>
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.25)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.36, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 92 * fs, color: "rgba(255,255,255,0.9)" }}>21:47</div>
        <div style={{ position: "absolute", left: "50%", top: 14 * fs, transform: "translateX(-50%)", width: iw, height: ih, borderRadius: 26 * fs + o * 24 * fs, background: "#000", overflow: "hidden", color: "#fff" }}>
          <div style={{ padding: 20 * fs, opacity: io(a + 0.75, a + 1.0, t), fontFamily: MONO }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 * fs }}>
              <span style={{ width: 44 * fs, height: 44 * fs, borderRadius: 99, background: "#ef5b45", display: "grid", placeItems: "center", fontSize: 22 * fs }}>!</span>
              <span style={{ flex: 1, fontSize: 21 * fs, fontWeight: 600 }}>Missed check-in</span>
              <span style={{ fontSize: 16 * fs, color: "#ef5b45" }}>now</span>
            </div>
            <div style={{ marginTop: 12 * fs, fontSize: 16 * fs, color: "rgba(255,255,255,0.6)" }}>Your circle has your live location</div>
            <div style={{ marginTop: 14 * fs, height: 8 * fs, borderRadius: 99, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ width: `${io(a + 0.9, a + 1.8, t) * 100}%`, height: "100%", background: "#ef5b45", borderRadius: 99 }} />
            </div>
            <div style={{ marginTop: 14 * fs, display: "flex", gap: 8 * fs }}>
              {people.map(([i, c], j) => {
                const ok = t > a + 1.1 + j * 0.25;
                return <span key={i} style={{ width: 40 * fs, height: 40 * fs, borderRadius: 99, background: c, color: "#111", display: "grid", placeItems: "center", fontSize: 17 * fs, fontWeight: 700, boxShadow: ok ? `0 0 0 ${3 * fs}px #7fd3cb` : "none" }}>{i}</span>;
              })}
              <span style={{ marginLeft: "auto", alignSelf: "center", fontSize: 14 * fs, padding: `${6 * fs}px ${12 * fs}px`, borderRadius: 99, background: "rgba(255,255,255,0.1)" }}>Live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CircleScene({ t }: { t: number }) {
  const a = S.circle[0];
  const people = [["M", "Mother", "#e2c784"], ["A", "Aisha", "#7fd3cb"], ["R", "Rahul", "#a89bff"]];
  const rise = out(a + 0.1, a + 0.7, t);
  if (PORTRAIT) {
    const ph = H * 0.4;
    return (
      <>
        <div style={{ position: "absolute", left: (W - ph * 0.49) / 2, top: H * 0.17 + (1 - rise) * 60 * U }}><Phone t={t} a={a} h={ph} /></div>
        <Caption t={t} a={a + 0.5} b={S.circle[1]} label="Live journey tracking" text="Your people know." pos={{ left: 0, right: 0, top: H * 0.64 }} />
      </>
    );
  }
  return (
    <>
      <div style={{ position: "absolute", left: W * 0.47, top: 150 * U + (1 - rise) * 80 * U }}><Phone t={t} a={a} h={760 * U} /></div>
      <div style={{ position: "absolute", right: 140 * U, top: 300 * U, width: 400 * U, display: "flex", flexDirection: "column", gap: 12 * U }}>
        {people.map(([i, n, c], j) => {
          const k = out(a + 0.6 + j * 0.2, a + 1.0 + j * 0.2, t);
          const ok = t > a + 1.1 + j * 0.25;
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 16 * U, padding: `${14 * U}px ${20 * U}px`, borderRadius: 18 * U, background: "#151515", border: "1px solid rgba(255,255,255,0.07)", opacity: k, transform: `translateY(${(1 - k) * 30 * U}px)`, fontFamily: MONO, fontSize: 20 * U, color: "#fff" }}>
              <span style={{ width: 40 * U, height: 40 * U, borderRadius: 99, background: c, color: "#111", display: "grid", placeItems: "center", fontWeight: 600 }}>{i}</span>
              {n}
              <span style={{ marginLeft: "auto", fontSize: 16 * U, padding: `${6 * U}px ${14 * U}px`, borderRadius: 99, background: ok ? "#7fd3cb" : "rgba(255,255,255,0.08)", color: ok ? "#0b0b0b" : "rgba(255,255,255,0.5)" }}>{ok ? "Location shared" : "Sending"}</span>
            </div>
          );
        })}
      </div>
      <Caption t={t} a={a + 0.5} b={S.circle[1]} label="Live journey tracking" text="Your people know." pos={capPos} />
    </>
  );
}

function EndScene({ t }: { t: number }) {
  const a = S.end[0];
  const k = out(a + 0.5, a + 1.2, t);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: PORTRAIT ? H * 0.6 : H * 0.7, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 22 * U, letterSpacing: "0.4em", ...GOLD, opacity: k }}>VESTA</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: (PORTRAIT ? 92 : 104) * U, letterSpacing: "-0.04em", color: "#fff", marginTop: 16 * U, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${(1 - out(a + 0.6, a + 1.3, t)) * 105}%)` }}>Safety you can wear.</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ film

function Film() {
  const [t, setT] = useState(0);
  const draw = useRef<(t: number) => void>(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (window as unknown as { seek: (t: number) => Promise<void> }).seek = (time: number) =>
      new Promise((res) => {
        setT(time);
        draw.current(time);
        requestAnimationFrame(() => requestAnimationFrame(() => res()));
      });
  }, []);
  useEffect(() => { (window as unknown as { filmReady: boolean }).filmReady = ready; }, [ready]);

  // the 3-D layer shows during "listen" and "end"; it is clipped like a scene card when it enters
  const inListen = t >= S.listen[0] && t <= S.listen[1] + 0.4;
  const inEnd = t >= S.end[0];
  const e = inEnd ? out(S.end[0], S.end[0] + 0.55, t) : out(S.listen[0], S.listen[0] + 0.55, t);
  const glClip = `inset(${(1 - e) * (PORTRAIT ? 22 : 18)}% ${(1 - e) * (PORTRAIT ? 14 : 22)}% round ${(1 - e) * 40 * U}px)`;
  const glZ = inEnd ? 7 : 2;
  const fade = 1 - io(13.5, 14, t);

  return (
    <div style={{ width: W, height: H, position: "relative", background: "#0a0a0a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Layer k="title" t={t} z={1}><TitleScene t={t} /></Layer>
        <div style={{ position: "absolute", inset: 0, zIndex: glZ, clipPath: glClip, background: "#0d0d0d", visibility: inListen || inEnd ? "visible" : "hidden" }}>
          <Glasses3D onReady={(d) => { draw.current = d; setTimeout(() => setReady(true), 1500); }} />
        </div>
        <div style={{ position: "absolute", inset: 0, zIndex: 3, visibility: inListen ? "visible" : "hidden" }}><ListenScene t={t} /></div>
        <Layer k="risk" t={t} z={4}><RiskScene t={t} /></Layer>
        <Layer k="route" t={t} z={5} bg={PORTRAIT ? "#0a0a0a" : "#151c24"}><RouteScene t={t} /></Layer>
        <Layer k="circle" t={t} z={6}><CircleScene t={t} /></Layer>
        <div style={{ position: "absolute", inset: 0, zIndex: 8, visibility: inEnd ? "visible" : "hidden" }}><EndScene t={t} /></div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Film />);
