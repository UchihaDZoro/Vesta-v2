/**
 * Offline renderer for the VESTA motion film. Not part of the site build.
 * Everything on screen is a pure function of time t (seconds), so frames can be captured one by one:
 *   window.seek(t) -> Promise that resolves once that frame is drawn.
 * Landscape only (1920x1080 by default, ?w=&h= to change). The site shows it uncropped at 16:9 on every screen.
 *
 * Look: graphite stage with drifting construction lines and a soft silver light, product UI shown on planes
 * tilted in 3-D with a slow camera drift, counters that tick, tags that pop forward, one light scene for contrast.
 */
import { createRoot } from "react-dom/client";
import { Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  BellRingingIcon, CheckIcon, HeartbeatIcon, MapPinIcon, MicrophoneIcon, NavigationArrowIcon, PersonSimpleWalkIcon,
  ShareNetworkIcon, SunHorizonIcon, UsersThreeIcon, WarningIcon, WaveformIcon,
} from "@phosphor-icons/react";
import GlassesModel from "../three/GlassesModel";
import { AreaChart, RiskRing, waveHeights } from "../components/viz";
import NavMap from "../components/NavMap";
import "../index.css";

const q = new URLSearchParams(location.search);
const W = Number(q.get("w") || 1920), H = Number(q.get("h") || 1080);
const U = H / 1080; // layout unit
export const DURATION = 24;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (a: number, b: number, t: number) => clamp((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 4);
const easeInOut = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const smooth = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const io = (a: number, b: number, t: number) => easeInOut(lin(a, b, t));
const out = (a: number, b: number, t: number) => easeOut(lin(a, b, t));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Scene table: start, end. Neighbours overlap by 0.2 s; each scene opens as a card growing to the full frame. */
const S = {
  logo: [0, 3.4],
  title: [3.2, 7.0],
  listen: [6.8, 10.6],
  dash: [10.4, 14.6],
  route: [14.4, 18.6],
  circle: [18.4, 21.8],
  end: [21.6, 24],
} as const;
type Key = keyof typeof S;

const FONT = "'Outfit Variable', sans-serif";
const MONO = "'Geist Variable', sans-serif";
const GOLD: CSSProperties = {
  background: "linear-gradient(100deg,#f6e3a8 0%,#e2c06a 30%,#b8892c 55%,#e7c873 75%,#f8e7b4 100%)",
  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
};
const px = (v: number) => v * U;

// ------------------------------------------------------------------ shared pieces

/** Graphite (or light) stage: soft silver light, a slow-drifting construction grid and two long diagonals. */
function Stage({ t, light = false, glow = [50, 35] }: { t: number; light?: boolean; glow?: [number, number] }) {
  const step = px(160);
  const off = (t * px(10)) % step;
  const line = light ? "rgba(20,24,32,0.06)" : "rgba(255,255,255,0.045)";
  const cols = Math.ceil(W / step) + 2, rows = Math.ceil(H / step) + 2;
  return (
    <div style={{ position: "absolute", inset: 0, background: light
      ? "radial-gradient(110% 90% at 50% 30%, #f3f4f6 0%, #dde0e5 60%, #cdd2d9 100%)"
      : `radial-gradient(90% 75% at ${glow[0]}% ${glow[1]}%, #34363b 0%, #232428 45%, #18191b 100%)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: cols }, (_, i) => <line key={`v${i}`} x1={i * step - off} x2={i * step - off} y1={0} y2={H} stroke={line} />)}
        {Array.from({ length: rows }, (_, i) => <line key={`h${i}`} y1={i * step - off * 0.6} y2={i * step - off * 0.6} x1={0} x2={W} stroke={line} />)}
        <line x1={-W * 0.1} y1={H * 1.1} x2={W * 0.6} y2={-H * 0.1} stroke={light ? "rgba(20,24,32,0.07)" : "rgba(255,255,255,0.06)"} />
        <line x1={W * 0.45} y1={H * 1.1} x2={W * 1.1} y2={H * 0.05} stroke={light ? "rgba(20,24,32,0.07)" : "rgba(255,255,255,0.06)"} />
      </svg>
    </div>
  );
}

/** A scene layer: enters as a rounded card growing from the centre, with a slight push-in on its content. */
function Layer({ k, t, z, children }: { k: Key; t: number; z: number; children: ReactNode }) {
  const [a, b] = S[k];
  if (t < a || t > b + 0.3) return null;
  const e = k === "logo" ? 1 : out(a, a + 0.7, t);
  const ix = (1 - e) * 20, iy = (1 - e) * 18;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: z, clipPath: `inset(${iy}% ${ix}% round ${(1 - e) * px(48)}px)`, overflow: "hidden", background: "#1d1e21" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.1 - 0.1 * e})` }}>{children}</div>
    </div>
  );
}

/** Feature label and headline: words rise out of a mask one after another, then lift away before the cut. */
function Caption({ t, a, b, label, text, pos, dark = false, size = 88 }: { t: number; a: number; b: number; label: string; text: string; pos: CSSProperties; dark?: boolean; size?: number }) {
  const words = text.split(" ");
  const gone = io(b - 0.35, b, t);
  return (
    <div style={{ position: "absolute", ...pos, opacity: 1 - gone, transform: `translateY(${-gone * px(30)}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: px(19), letterSpacing: "0.24em", textTransform: "uppercase", ...(dark ? { color: "#8a6a24" } : GOLD), opacity: out(a, a + 0.5, t) }}>{label}</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: px(size), letterSpacing: "-0.04em", lineHeight: 1, color: dark ? "#111" : "#fff", marginTop: px(16) }}>
        {words.map((w, i) => {
          const k = out(a + 0.15 + i * 0.09, a + 0.8 + i * 0.09, t);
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

/** A tag that pops forward from the plane behind it with a little overshoot, then keeps bobbing. */
function Tag({ t, at, children, style, bg = "#fff", color = "#111", rot = -6 }: { t: number; at: number; children: ReactNode; style: CSSProperties; bg?: string; color?: string; rot?: number }) {
  const k = lin(at, at + 0.5, t);
  const s = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI) * 0.12 * (1 - k) + (1 - easeOut(k)) * -0.6;
  return (
    <div style={{
      position: "absolute", ...style, transform: `translateY(${Math.sin((t - at) * 1.6) * px(6)}px) rotate(${rot}deg) scale(${Math.max(0, s)})`,
      opacity: clamp(k * 3), background: bg, color, borderRadius: px(16), padding: `${px(14)}px ${px(20)}px`, fontFamily: MONO, fontSize: px(20),
      fontWeight: 600, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.55)", display: "flex", alignItems: "center", gap: px(10), whiteSpace: "nowrap",
    }}>{children}</div>
  );
}

const card = (light = false): CSSProperties => ({
  background: light ? "#ffffff" : "#232427", borderRadius: px(22), border: `1px solid ${light ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.07)"}`,
  boxShadow: light ? "0 30px 60px -30px rgba(30,40,60,0.35)" : "inset 0 1px 0 rgba(255,255,255,0.05)", padding: px(24),
});

// ------------------------------------------------------------------ 3-D glasses

function buildAt(t: number) {
  if (t < 7.0) return 0;
  if (t < 9.4) return easeInOut((t - 7.0) / 2.4);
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
      if (t < 15) {
        // listen: assembling on the right, slow orbit and dolly in
        const k = lin(S.listen[0], S.listen[1], t);
        g.rotation.set(0.2, -1.45 + smooth(k) * 1.15, 0);
        g.position.set(4.4, 0.3, 0);
        const z = mix(52, 38, smooth(k));
        cam.position.set(0, z * 0.12, z);
      } else {
        // end: three-quarter hero angle, gentle drift
        const k = lin(S.end[0], S.end[1], t);
        g.rotation.set(0.14 + k * 0.04, -0.5 + k * 0.26, 0);
        g.position.set(0, 3.1, 0);
        const z = mix(46, 41, smooth(k));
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
      <ambientLight intensity={0.45} />
      <directionalLight position={[8, 14, 10]} intensity={1.8} />
      <directionalLight position={[-10, 6, -8]} intensity={0.9} color="#ffe6b0" />
      <Suspense fallback={null}>
        <Environment resolution={512} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 6, 8]} scale={[18, 4, 1]} color="#fff6e6" />
          <Lightformer form="rect" intensity={2.2} position={[-10, 2, 2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} color="#ffe2a8" />
          <Lightformer form="rect" intensity={1.8} position={[10, 1, -2]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={2.4} position={[0, 10, -8]} scale={6} color="#ffffff" />
        </Environment>
        <Rig onReady={onReady} />
        <ContactShadows position={[0, -4.4, 0]} opacity={0.45} scale={40} blur={2.6} far={9} resolution={1024} color="#000000" frames={Infinity} />
      </Suspense>
    </Canvas>
  );
}

// ------------------------------------------------------------------ 1. logo built on construction lines

function LogoScene({ t }: { t: number }) {
  const cx = W / 2, cy = H / 2 - px(30);
  const draw = (a: number, d = 0.9) => smooth(lin(a, a + d, t));
  const lines: [number, number, number, number, number][] = [
    [0, cy - px(150), W, cy - px(150), 0.05], [0, cy + px(150), W, cy + px(150), 0.15],
    [cx - px(150), 0, cx - px(150), H, 0.1], [cx + px(150), 0, cx + px(150), H, 0.2],
    [cx - px(560), H, cx + px(260), 0, 0.3], [cx - px(260), 0, cx + px(560), H, 0.35],
  ];
  const r1 = px(150), r2 = px(212);
  const logoK = out(1.0, 1.7, t);
  const letters = "VESTA".split("");
  const spread = mix(0.9, 0.2, io(1.3, 2.6, t));
  const fill = lin(2.0, 2.8, t);
  const fadeLines = 1 - io(2.6, 3.4, t) * 0.7;
  const zoom = 1 + lin(0, 3.4, t) * 0.05;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})` }}>
      <Stage t={t} glow={[50, 45]} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: fadeLines }}>
        {lines.map(([x1, y1, x2, y2, a], i) => {
          const k = draw(a);
          return <line key={i} x1={x1} y1={y1} x2={mix(x1, x2, k)} y2={mix(y1, y2, k)} stroke="rgba(255,255,255,0.22)" strokeWidth={1} />;
        })}
        {[r1, r2].map((r, i) => {
          const c = 2 * Math.PI * r;
          return <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1} strokeDasharray={c} strokeDashoffset={c * (1 - draw(0.4 + i * 0.2, 1.1))} transform={`rotate(-90 ${cx} ${cy})`} />;
        })}
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2 + t * 0.15;
          const on = draw(0.8 + i * 0.008, 0.3);
          return <line key={`k${i}`} x1={cx + Math.cos(a) * (r2 + px(10))} y1={cy + Math.sin(a) * (r2 + px(10))} x2={cx + Math.cos(a) * (r2 + px(i % 5 === 0 ? 30 : 20))} y2={cy + Math.sin(a) * (r2 + px(i % 5 === 0 ? 30 : 20))} stroke="rgba(255,255,255,0.3)" opacity={on} />;
        })}
      </svg>
      <img src="/media/logo.webp" alt="" style={{
        position: "absolute", left: cx - px(110), top: cy - px(110), width: px(220), height: px(220), borderRadius: "50%",
        opacity: logoK, transform: `scale(${mix(0.6, 1, logoK)}) rotate(${(1 - logoK) * -30}deg)`, boxShadow: "0 0 0 1px rgba(255,255,255,0.15), 0 30px 80px -20px rgba(0,0,0,0.8)",
      }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + px(250), textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: px(110), letterSpacing: `${spread}em`, lineHeight: 1, paddingLeft: `${spread}em` }}>
        {letters.map((l, i) => {
          const k = out(1.2 + i * 0.08, 1.8 + i * 0.08, t);
          return (
            <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * px(40)}px)`, color: fill > 0 ? `rgba(255,255,255,${fill})` : "transparent", WebkitTextStroke: `${px(1.5)}px rgba(255,255,255,${0.8 - fill * 0.8})` }}>{l}</span>
          );
        })}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ 2. title over a feature marquee

const FEATURES: [typeof MicrophoneIcon, string, string][] = [
  [MicrophoneIcon, "Distress detection", "#ef5b45"], [WaveformIcon, "Multimodal risk", "#a89bff"],
  [WarningIcon, "Predictive alerts", "#f0d48f"], [NavigationArrowIcon, "Safer routes", "#3aa8ff"],
  [MapPinIcon, "Area safety", "#7fd3cb"], [UsersThreeIcon, "Travel together", "#a89bff"],
  [BellRingingIcon, "Check-ins", "#f0d48f"], [ShareNetworkIcon, "Live journey", "#7fd3cb"],
];

function Marquee({ t, y, dir, shift, a }: { t: number; y: number; dir: 1 | -1; shift: number; a: number }) {
  const tw = px(380), gap = px(20), total = FEATURES.length * (tw + gap);
  const x = (((dir * t * px(70) + shift) % total) + total) % total;
  const k = out(a, a + 0.8, t);
  const row = [...FEATURES, ...FEATURES, ...FEATURES];
  return (
    <div style={{ position: "absolute", left: -total + x, top: y, display: "flex", gap, opacity: k, transform: `translateY(${(1 - k) * px(80)}px)` }}>
      {row.map(([I, l, c], i) => {
        const hot = Math.floor(t * 1.4 + i * 0.37) % 6 === 0;
        return (
          <div key={i} style={{ ...card(), width: tw, height: px(130), display: "flex", alignItems: "center", gap: px(18), padding: `0 ${px(26)}px`, background: hot ? "#2c2d31" : "#232427" }}>
            <span style={{ width: px(64), height: px(64), borderRadius: px(18), display: "grid", placeItems: "center", background: hot ? c : "rgba(255,255,255,0.06)", color: hot ? "#111" : c, transition: "none" }}><I size={px(30)} weight="bold" /></span>
            <span style={{ fontFamily: FONT, fontSize: px(30), fontWeight: 500, color: "#fff", letterSpacing: "-0.02em" }}>{l}</span>
          </div>
        );
      })}
    </div>
  );
}

function TitleScene({ t }: { t: number }) {
  const a = S.title[0];
  const swap = io(a + 1.9, a + 2.2, t);
  const size = px(132);
  const block = (ls: string[], at: number, o: number, y: number, gold: boolean) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: px(150), textAlign: "center", opacity: o, transform: `translateY(${y}px)`, fontFamily: FONT, fontWeight: 500, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.98, color: "#fff" }}>
      {ls.map((l, i) => {
        const k = out(at + i * 0.14, at + 0.75 + i * 0.14, t);
        return (
          <div key={l} style={{ overflow: "hidden", paddingBottom: "0.06em" }}>
            <div style={{ transform: `translateY(${(1 - k) * 105}%)`, ...(i === 1 && gold ? GOLD : {}) }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
  return (
    <>
      <Stage t={t} glow={[50, 25]} />
      {block(["Not another", "panic button."], a + 0.35, 1 - swap, -swap * px(40), false)}
      {t > a + 2.0 && block(["AI that watches", "over you."], a + 2.05, 1, 0, true)}
      <Marquee t={t} y={px(620)} dir={-1} shift={0} a={a + 0.6} />
      <Marquee t={t} y={px(790)} dir={1} shift={px(200)} a={a + 0.8} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#18191b 0%,rgba(24,25,27,0) 14%,rgba(24,25,27,0) 86%,#18191b 100%)" }} />
    </>
  );
}

// ------------------------------------------------------------------ 3. listen: the glasses assemble, callouts and live voice

const CALLOUTS: [string, string, number, number, number, number][] = [
  // label, detail, label x, label y, anchor x, anchor y (fractions of the frame, matched to the pose after assembly)
  ["Front camera", "At the bridge", 0.56, 0.16, 0.575, 0.58],
  ["Two microphones", "Voice and surroundings", 0.8, 0.16, 0.737, 0.592],
  ["SOS button", "Press and hold", 0.88, 0.86, 0.868, 0.572],
];

function ListenScene({ t }: { t: number }) {
  const a = S.listen[0];
  const bars = waveHeights(48, t * 1.1, 0.35 + io(a + 2.3, a + 2.7, t) * 0.65);
  const spike = t > a + 2.4;
  const panelK = out(a + 0.6, a + 1.3, t);
  const parts = Math.round(lin(a + 0.2, a + 2.6, t) * 14);
  return (
    <>
      <Caption t={t} a={a + 0.4} b={S.listen[1]} label="Distress detection" text="It listens for trouble." pos={{ left: px(110), top: px(110), maxWidth: px(760) }} />
      {/* live voice panel */}
      <div style={{ ...card(), position: "absolute", left: px(110), top: px(430), width: px(640), height: px(280), opacity: panelK, transform: `translateY(${(1 - panelK) * px(40)}px)`, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: px(12), fontFamily: MONO, fontSize: px(19), color: "rgba(255,255,255,0.65)" }}>
          <span style={{ width: px(10), height: px(10), borderRadius: 99, background: "#ef5b45", boxShadow: `0 0 0 ${px(4 + Math.sin(t * 6) * 3)}px rgba(239,91,69,0.25)` }} />
          Listening on device
          <span style={{ marginLeft: "auto", color: spike ? "#ff8a6e" : "rgba(255,255,255,0.4)" }}>{spike ? "Possible distress" : `00:${String(Math.floor((t - a) * 4) % 60).padStart(2, "0")}`}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: px(5), marginTop: px(14) }}>
          {bars.map((h, i) => <span key={i} style={{ flex: 1, height: `${h * 100}%`, borderRadius: 99, background: spike && i > 26 && i < 36 ? "linear-gradient(#ff9b80,#e2412b)" : "#45474c" }} />)}
        </div>
        <div style={{ display: "flex", gap: px(10), marginTop: px(14) }}>
          {[["Voice", spike], ["Behaviour", t > a + 2.7], ["Location", false]].map(([l, on]) => (
            <span key={l as string} style={{ fontFamily: MONO, fontSize: px(16), padding: `${px(7)}px ${px(14)}px`, borderRadius: 99, background: on ? "#ef5b45" : "rgba(255,255,255,0.06)", color: on ? "#111" : "rgba(255,255,255,0.55)" }}>{l as string}</span>
          ))}
        </div>
      </div>
      <div style={{ ...card(), position: "absolute", left: px(110), top: px(740), width: px(300), opacity: out(a + 0.9, a + 1.5, t), display: "flex", alignItems: "baseline", gap: px(12), padding: `${px(18)}px ${px(22)}px` }}>
        <span style={{ fontFamily: FONT, fontSize: px(54), color: "#fff", fontWeight: 500 }}>{parts}</span>
        <span style={{ fontFamily: MONO, fontSize: px(17), color: "rgba(255,255,255,0.5)" }}>of 14 parts in place</span>
      </div>
      <div style={{ ...card(), position: "absolute", left: px(430), top: px(740), width: px(320), opacity: out(a + 1.1, a + 1.7, t), padding: `${px(18)}px ${px(22)}px` }}>
        <div style={{ fontFamily: MONO, fontSize: px(17), color: "rgba(255,255,255,0.5)" }}>Processed on the glasses</div>
        <div style={{ marginTop: px(12), height: px(8), borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div style={{ width: `${lin(a + 1.2, a + 3.2, t) * 100}%`, height: "100%", borderRadius: 99, background: "linear-gradient(90deg,#7fd3cb,#3aa8ff)" }} />
        </div>
      </div>
      {/* callouts around the glasses */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {CALLOUTS.map(([, , lx, ly, ax, ay], i) => {
          const k = smooth(lin(a + 2.6 + i * 0.18, a + 3.1 + i * 0.18, t));
          const x1 = ax * W, y1 = ay * H, x2 = lx * W, y2 = ly * H + (ly < 0.5 ? px(70) : -px(10));
          return (
            <g key={i} opacity={k}>
              <circle cx={x1} cy={y1} r={px(6)} fill="#fff" />
              <circle cx={x1} cy={y1} r={px(6 + ((t * 1.2 + i * 0.3) % 1) * 16)} fill="none" stroke="rgba(255,255,255,0.5)" opacity={1 - ((t * 1.2 + i * 0.3) % 1)} />
              <line x1={x1} y1={y1} x2={mix(x1, x2, k)} y2={mix(y1, y2, k)} stroke="rgba(255,255,255,0.5)" />
            </g>
          );
        })}
      </svg>
      {CALLOUTS.map(([l, d, lx, ly], i) => {
        const k = out(a + 2.8 + i * 0.18, a + 3.3 + i * 0.18, t);
        return (
          <div key={l} style={{ position: "absolute", left: lx * W - px(130), top: ly * H - (ly < 0.5 ? 0 : px(70)), width: px(260), textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * px(14)}px)` }}>
            <div style={{ fontFamily: FONT, fontSize: px(26), color: "#fff", fontWeight: 500 }}>{l}</div>
            <div style={{ fontFamily: MONO, fontSize: px(16), color: "rgba(255,255,255,0.5)", marginTop: px(4) }}>{d}</div>
          </div>
        );
      })}
    </>
  );
}

// ------------------------------------------------------------------ 4. dashboard plane: reading the risk

const SIG: [typeof MapPinIcon, string, string, string][] = [
  [MapPinIcon, "Location", "Quiet street", "#7fd3cb"], [PersonSimpleWalkIcon, "Movement", "Sudden stop", "#ef5b45"],
  [HeartbeatIcon, "Physiological", "Heart rate up", "#a89bff"], [SunHorizonIcon, "Context", "Late, low light", "#f0d48f"],
];

function Stat({ l, v, unit, c }: { l: string; v: string; unit: string; c: string }) {
  return (
    <div style={{ ...card(), padding: `${px(20)}px ${px(24)}px` }}>
      <div style={{ fontFamily: MONO, fontSize: px(16), color: "rgba(255,255,255,0.5)" }}>{l}</div>
      <div style={{ marginTop: px(10), display: "flex", alignItems: "baseline", gap: px(8) }}>
        <span style={{ fontFamily: FONT, fontSize: px(52), fontWeight: 500, color: "#fff", letterSpacing: "-0.03em" }}>{v}</span>
        <span style={{ fontFamily: MONO, fontSize: px(16), color: c }}>{unit}</span>
      </div>
    </div>
  );
}

function DashScene({ t }: { t: number }) {
  const a = S.dash[0], b = S.dash[1];
  const k = lin(a, b, t);
  const p = out(a + 0.3, a + 1.6, t);
  const step = t < a + 1.6 ? -1 : Math.floor((t - a - 1.6) / 0.55);
  const active = step >= 0 && step < 4 ? step : undefined;
  const all = step >= 4;
  const rx = mix(30, 20, smooth(k)), rz = mix(-12, -6, smooth(k)), ry = mix(10, 4, smooth(k));
  const tx = mix(px(160), px(-120), smooth(k)), ty = mix(px(40), px(-20), smooth(k));
  const hr = Math.round(mix(84, 118, out(a + 0.8, a + 2.6, t)));
  const db = Math.round(mix(48, 76, out(a + 0.6, a + 2.2, t)));
  return (
    <>
      <Stage t={t} glow={[60, 30]} />
      <div style={{ position: "absolute", inset: 0, perspective: px(2200) }}>
        <div style={{
          position: "absolute", left: W / 2 - px(820), top: H / 2 - px(410), width: px(1640), height: px(940),
          transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, transformStyle: "preserve-3d",
          background: "#141517", borderRadius: px(36), border: "1px solid rgba(255,255,255,0.08)", padding: px(32),
          boxShadow: "0 120px 160px -60px rgba(0,0,0,0.9)", display: "flex", flexDirection: "column", gap: px(20),
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: px(16), fontFamily: MONO, color: "#fff" }}>
            <span style={{ fontSize: px(22), fontWeight: 700, letterSpacing: "0.2em" }}>VESTA</span>
            <span style={{ fontSize: px(19), color: "rgba(255,255,255,0.45)" }}>Risk assessment</span>
            {["Overview", "Signals", "Forecast", "Circle"].map((l, i) => (
              <span key={l} style={{ marginLeft: i === 0 ? px(40) : 0, fontSize: px(17), padding: `${px(8)}px ${px(18)}px`, borderRadius: 99, background: i === 0 ? "#fff" : "transparent", color: i === 0 ? "#111" : "rgba(255,255,255,0.5)" }}>{l}</span>
            ))}
            <span style={{ marginLeft: "auto", fontSize: px(18), padding: `${px(8)}px ${px(18)}px`, borderRadius: 99, background: all ? "#ef5b45" : "rgba(240,212,143,0.15)", color: all ? "#111" : "#f0d48f" }}>{all ? "Elevated" : "Watching"}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: px(20) }}>
            <Stat l="Voice level" v={String(db)} unit="dB" c="#ef5b45" />
            <Stat l="Heart rate" v={String(hr)} unit="bpm" c="#a89bff" />
            <Stat l="Walking speed" v={(Math.max(0, 1.4 - out(a + 1.0, a + 2.0, t) * 1.4)).toFixed(1)} unit="m/s" c="#7fd3cb" />
            <Stat l="Light" v={String(Math.round(mix(40, 8, out(a + 0.6, a + 2.0, t))))} unit="lux" c="#f0d48f" />
          </div>
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "0.9fr 1.1fr 0.9fr", gap: px(20), minHeight: 0 }}>
            <div style={{ ...card(), display: "grid", placeItems: "center" }}>
              <div style={{ width: px(400), height: px(400) }}>
                <RiskRing p={p} id="film-rr" spin={(t - a) * 10} active={active}
                  center={active !== undefined ? SIG[active][1] : all ? "Elevated" : "Risk picture"}
                  sub={active !== undefined ? SIG[active][2] : all ? "All signals combined" : undefined} />
              </div>
            </div>
            <div style={{ ...card(), display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: px(17), color: "rgba(255,255,255,0.55)" }}><span>Risk forecast</span><span style={{ color: "#f0d48f" }}>next 15 min</span></div>
              <div style={{ flex: 1, display: "flex", alignItems: "flex-end" }}>
                <div style={{ width: "100%" }}>
                  <AreaChart id="film-fc" p={out(a + 0.8, a + 3.0, t)} values={[0.22, 0.28, 0.25, 0.34, 0.42, 0.58, 0.74, 0.86]} labels={["now", "+5", "+10", "+15"]} color="#f0d48f" height={230} yLabels={["high", "", "low"]} />
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: px(12) }}>
              {SIG.map(([I, l, v, c], i) => {
                const on = active === i || all;
                const kk = out(a + 0.5 + i * 0.15, a + 1.1 + i * 0.15, t);
                return (
                  <div key={l} style={{ ...card(), flex: 1, display: "flex", alignItems: "center", gap: px(14), padding: `0 ${px(20)}px`, opacity: kk, background: on ? "#2b2c30" : "#232427", borderColor: on ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.07)" }}>
                    <span style={{ width: px(44), height: px(44), borderRadius: px(14), display: "grid", placeItems: "center", background: on ? c : "rgba(255,255,255,0.06)", color: on ? "#111" : c }}><I size={px(22)} weight="bold" /></span>
                    <span style={{ fontFamily: MONO, fontSize: px(17), color: "rgba(255,255,255,0.55)" }}>{l}</span>
                    <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: px(18), color: "#fff" }}>{v}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <Tag t={t} at={a + 1.7} style={{ left: px(1320), top: px(150) }} bg="#ef5b45" rot={6}><WarningIcon size={px(22)} weight="fill" /> Sudden stop on a quiet street</Tag>
      <Tag t={t} at={a + 2.9} style={{ left: px(1240), top: px(830) }} bg="#a89bff" rot={-5}><WaveformIcon size={px(22)} weight="bold" /> Risk rising in ~6 min</Tag>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(24,25,27,0.85) 0%,rgba(24,25,27,0) 30%)" }} />
      <Caption t={t} a={a + 0.4} b={b} label="Multimodal risk assessment" text="It reads the risk." pos={{ left: px(110), top: px(70) }} size={80} />
    </>
  );
}

// ------------------------------------------------------------------ 5. real map on a tilted plane

function RouteScene({ t }: { t: number }) {
  const a = S.route[0], b = S.route[1];
  const k = lin(a, b, t);
  const p = io(a + 0.3, a + 2.2, t);
  const time = Math.max(0, t - a - 2.1) * 1.8;
  const rx = mix(42, 30, smooth(k)), rz = mix(-14, -6, smooth(k));
  const tx = mix(px(-120), px(80), smooth(k));
  const score = Math.min(8.4, out(a + 1.2, a + 2.8, t) * 8.4);
  return (
    <>
      <Stage t={t} glow={[50, 20]} />
      <div style={{ position: "absolute", inset: 0, perspective: px(2000) }}>
        <div style={{ position: "absolute", left: -W * 0.18, top: -H * 0.12, width: W * 1.36, height: H * 1.3, transform: `translateX(${tx}px) rotateX(${rx}deg) rotateZ(${rz}deg)`, borderRadius: px(40), overflow: "hidden", boxShadow: "0 0 0 1px rgba(255,255,255,0.08)" }}>
          <NavMap p={p} time={time} legend={false} className="h-full w-full" />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(24,25,27,0.92) 0%,rgba(24,25,27,0) 34%), linear-gradient(90deg,rgba(24,25,27,0.6) 0%,rgba(24,25,27,0) 30%)" }} />
      <Caption t={t} a={a + 0.5} b={b} label="Safer route recommendations" text="It finds the safer way." pos={{ left: px(110), top: px(90) }} size={84} />
      {/* comparison card */}
      <div style={{ ...card(), position: "absolute", right: px(110), top: px(90), width: px(520), background: "rgba(20,21,23,0.92)", opacity: out(a + 0.9, a + 1.5, t), transform: `translateY(${(1 - out(a + 0.9, a + 1.5, t)) * px(30)}px)` }}>
        {[["#ff5c8a", "Direct, quiet lanes", "26 min", 0.41, "4.1"], ["#3aa8ff", "Safer, main roads", "30 min", 0.84, score.toFixed(1)]].map(([c, l, m, v, s], i) => (
          <div key={l as string} style={{ marginTop: i ? px(18) : 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: px(10), fontFamily: MONO, fontSize: px(19), color: "#fff" }}>
              <span style={{ width: px(12), height: px(12), borderRadius: 99, background: c as string }} />{l as string}
              <span style={{ marginLeft: "auto", color: "rgba(255,255,255,0.5)" }}>{m as string}</span>
              <span style={{ width: px(48), textAlign: "right", fontWeight: 600 }}>{s as string}</span>
            </div>
            <div style={{ marginTop: px(10), height: px(8), borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div style={{ width: `${(v as number) * out(a + 1.2, a + 2.6, t) * 100}%`, height: "100%", borderRadius: 99, background: c as string }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...card(), position: "absolute", right: px(110), bottom: px(110), width: px(330), background: "rgba(20,21,23,0.92)", opacity: out(a + 1.3, a + 1.9, t) }}>
        <div style={{ fontFamily: MONO, fontSize: px(16), color: "rgba(255,255,255,0.5)" }}>Area safety · Connaught Place</div>
        <div style={{ fontFamily: FONT, fontSize: px(72), fontWeight: 500, color: "#fff", lineHeight: 1, marginTop: px(8) }}>{score.toFixed(1)}<span style={{ fontSize: px(26), color: "rgba(255,255,255,0.4)" }}> /10</span></div>
        <div style={{ display: "flex", gap: px(5), marginTop: px(14) }}>{Array.from({ length: 10 }, (_, i) => <span key={i} style={{ flex: 1, height: px(8), borderRadius: 99, background: i < Math.round(score) ? (i === Math.floor(t * 3) % 10 ? "#a9dcff" : "#3aa8ff") : "#2a2a2a" }} />)}</div>
      </div>
      <Tag t={t} at={a + 2.3} style={{ left: px(110), bottom: px(130) }} bg="#3aa8ff" rot={-4}><NavigationArrowIcon size={px(22)} weight="fill" /> Rerouting along main roads</Tag>
      <span style={{ position: "absolute", right: px(16), bottom: px(10), fontFamily: MONO, fontSize: px(14), color: "rgba(255,255,255,0.45)" }}>© OpenStreetMap contributors</span>
    </>
  );
}

// ------------------------------------------------------------------ 6. light scene: the circle is told

function Phone({ t, a, h }: { t: number; a: number; h: number }) {
  const w = h * 0.49, fs = h / 640;
  const o = io(a + 0.6, a + 1.0, t);
  const iw = mix(w * 0.36, w * 0.9, o), ih = mix(h * 0.055, h * 0.3, o);
  const people = [["M", "#e2c784"], ["A", "#7fd3cb"], ["R", "#a89bff"]];
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.17, border: `${7 * fs}px solid #1c1c1e`, background: "#000", padding: 6 * fs, boxShadow: "0 80px 120px -40px rgba(20,30,50,0.55)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.14, overflow: "hidden", background: "conic-gradient(from 210deg at 40% 60%, #b8913f, #2f8f88, #5b45e0, #e2412b, #b8913f)" }}>
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.22)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.36, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 92 * fs, color: "rgba(255,255,255,0.92)" }}>21:47</div>
        <div style={{ position: "absolute", left: "50%", top: 14 * fs, transform: "translateX(-50%)", width: iw, height: ih, borderRadius: 26 * fs + o * 24 * fs, background: "#000", overflow: "hidden", color: "#fff" }}>
          <div style={{ padding: 20 * fs, opacity: io(a + 0.9, a + 1.15, t), fontFamily: MONO }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 * fs }}>
              <span style={{ width: 44 * fs, height: 44 * fs, borderRadius: 99, background: "#ef5b45", display: "grid", placeItems: "center", color: "#111" }}><BellRingingIcon size={22 * fs} weight="bold" /></span>
              <span style={{ flex: 1, fontSize: 21 * fs, fontWeight: 600 }}>Missed check-in</span>
              <span style={{ fontSize: 16 * fs, color: "#ef5b45" }}>now</span>
            </div>
            <div style={{ marginTop: 12 * fs, fontSize: 16 * fs, color: "rgba(255,255,255,0.6)" }}>Your circle has your live location</div>
            <div style={{ marginTop: 14 * fs, height: 8 * fs, borderRadius: 99, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ width: `${io(a + 1.0, a + 2.2, t) * 100}%`, height: "100%", background: "#ef5b45", borderRadius: 99 }} />
            </div>
            <div style={{ marginTop: 14 * fs, display: "flex", gap: 8 * fs }}>
              {people.map(([i, c], j) => <span key={i} style={{ width: 40 * fs, height: 40 * fs, borderRadius: 99, background: c, color: "#111", display: "grid", placeItems: "center", fontSize: 17 * fs, fontWeight: 700, boxShadow: t > a + 1.4 + j * 0.3 ? `0 0 0 ${3 * fs}px #7fd3cb` : "none" }}>{i}</span>)}
              <span style={{ marginLeft: "auto", alignSelf: "center", fontSize: 14 * fs, padding: `${6 * fs}px ${12 * fs}px`, borderRadius: 99, background: "rgba(255,255,255,0.1)" }}>Live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CircleScene({ t }: { t: number }) {
  const a = S.circle[0], b = S.circle[1];
  const k = lin(a, b, t);
  const people = [["M", "Mother", "#e2c784"], ["A", "Aisha", "#7fd3cb"], ["R", "Rahul", "#a89bff"]];
  const rise = (d: number) => out(a + d, a + d + 0.6, t);
  const drift = mix(px(30), px(-30), smooth(k));
  const eta = 21 * 60 + 52;
  const left = Math.max(0, Math.round(mix(14, 11, lin(a + 0.6, b, t))));
  return (
    <>
      <Stage t={t} light glow={[50, 30]} />
      <Caption t={t} a={a + 0.4} b={b} label="Live journey tracking" text="Your people know." pos={{ left: px(110), top: px(110), maxWidth: px(600) }} dark size={84} />
      <div style={{ position: "absolute", inset: 0, perspective: px(2200) }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${drift}px) rotateX(${mix(10, 6, k)}deg) rotateY(${mix(-12, -6, k)}deg)`, transformStyle: "preserve-3d" }}>
          <div style={{ position: "absolute", left: px(740), top: px(160) + (1 - rise(0.1)) * px(90), opacity: rise(0.1) }}><Phone t={t} a={a} h={px(780)} /></div>
          {/* contacts */}
          <div style={{ ...card(true), position: "absolute", left: px(1190), top: px(170), width: px(560), opacity: rise(0.5), transform: `translateY(${(1 - rise(0.5)) * px(50)}px)` }}>
            <div style={{ fontFamily: MONO, fontSize: px(17), color: "rgba(0,0,0,0.45)" }}>Your circle</div>
            {people.map(([i, n, c], j) => {
              const ok = t > a + 1.4 + j * 0.3;
              return (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: px(16), marginTop: px(16), fontFamily: MONO, fontSize: px(21), color: "#111" }}>
                  <span style={{ width: px(46), height: px(46), borderRadius: 99, background: c, display: "grid", placeItems: "center", fontWeight: 700 }}>{i}</span>
                  {n}
                  <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: px(8), fontSize: px(16), padding: `${px(8)}px ${px(14)}px`, borderRadius: 99, background: ok ? "#d8f3ef" : "#eef0f3", color: ok ? "#1f7a70" : "rgba(0,0,0,0.45)" }}>{ok && <CheckIcon size={px(16)} weight="bold" />}{ok ? "Location shared" : "Sending"}</span>
                </div>
              );
            })}
          </div>
          {/* journey */}
          <div style={{ ...card(true), position: "absolute", left: px(1190), top: px(520), width: px(560), opacity: rise(0.8), transform: `translateY(${(1 - rise(0.8)) * px(50)}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: px(12), fontFamily: MONO, fontSize: px(17), color: "rgba(0,0,0,0.45)" }}>Journey home<span style={{ marginLeft: "auto", color: "#111", fontWeight: 600 }}>ETA {Math.floor(eta / 60)}:{String(eta % 60).padStart(2, "0")}</span></div>
            <div style={{ fontFamily: FONT, fontSize: px(62), fontWeight: 500, color: "#111", marginTop: px(8), letterSpacing: "-0.03em" }}>{left} min<span style={{ fontSize: px(24), color: "rgba(0,0,0,0.4)" }}> · 1.2 km left</span></div>
            <div style={{ marginTop: px(14), height: px(10), borderRadius: 99, background: "#eef0f3", overflow: "hidden" }}>
              <div style={{ width: `${mix(48, 70, lin(a + 0.8, b, t))}%`, height: "100%", borderRadius: 99, background: "linear-gradient(90deg,#7fd3cb,#3aa8ff)" }} />
            </div>
          </div>
          {/* check-ins */}
          <div style={{ ...card(true), position: "absolute", left: px(110), top: px(470), width: px(520), opacity: rise(1.0), transform: `translateY(${(1 - rise(1.0)) * px(50)}px)` }}>
            <div style={{ fontFamily: MONO, fontSize: px(17), color: "rgba(0,0,0,0.45)" }}>Check-ins this week</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: px(12), height: px(160), marginTop: px(16) }}>
              {[0.5, 0.7, 0.45, 0.85, 0.6, 0.95, 0.3].map((v, i) => (
                <div key={i} style={{ flex: 1, height: `${v * out(a + 1.1 + i * 0.06, a + 1.7 + i * 0.06, t) * 100}%`, borderRadius: px(10), background: i === 6 ? "#ef5b45" : i === 5 ? "#3aa8ff" : "#dfe3e8" }} />
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: px(14), color: "rgba(0,0,0,0.4)", marginTop: px(10) }}>{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} style={{ flex: 1, textAlign: "center" }}>{d}</span>)}</div>
          </div>
        </div>
      </div>
      <Tag t={t} at={a + 1.6} style={{ left: px(1290), top: px(800) }} bg="#111" color="#fff" rot={5}><UsersThreeIcon size={px(22)} weight="bold" /> Riya is heading the same way</Tag>
    </>
  );
}

// ------------------------------------------------------------------ 7. end

function EndScene({ t }: { t: number }) {
  const a = S.end[0];
  const k = out(a + 0.5, a + 1.2, t);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.68, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: px(22), letterSpacing: "0.4em", ...GOLD, opacity: k }}>VESTA</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: px(108), letterSpacing: "-0.04em", color: "#fff", marginTop: px(16), overflow: "hidden" }}>
        <div style={{ transform: `translateY(${(1 - out(a + 0.6, a + 1.4, t)) * 105}%)` }}>Safety you can wear.</div>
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

  // the 3-D layer shows during "listen" and "end", over its own stage; it is clipped like a scene card on entry
  const inListen = t >= S.listen[0] && t <= S.listen[1] + 0.3;
  const inEnd = t >= S.end[0];
  const e = inEnd ? out(S.end[0], S.end[0] + 0.7, t) : out(S.listen[0], S.listen[0] + 0.7, t);
  const glClip = `inset(${(1 - e) * 18}% ${(1 - e) * 20}% round ${(1 - e) * px(48)}px)`;
  const glZ = inEnd ? 8 : 3;
  const fade = 1 - io(23.5, 24, t);

  return (
    <div style={{ width: W, height: H, position: "relative", background: "#18191b", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Layer k="logo" t={t} z={1}><LogoScene t={t} /></Layer>
        <Layer k="title" t={t} z={2}><TitleScene t={t} /></Layer>
        <div style={{ position: "absolute", inset: 0, zIndex: glZ, clipPath: glClip, visibility: inListen || inEnd ? "visible" : "hidden" }}>
          <Stage t={t} glow={inEnd ? [50, 40] : [70, 45]} />
          <Glasses3D onReady={(d) => { draw.current = d; setTimeout(() => setReady(true), 1500); }} />
        </div>
        <div style={{ position: "absolute", inset: 0, zIndex: 4, visibility: inListen ? "visible" : "hidden" }}>{inListen && <ListenScene t={t} />}</div>
        <Layer k="dash" t={t} z={5}><DashScene t={t} /></Layer>
        <Layer k="route" t={t} z={6}><RouteScene t={t} /></Layer>
        <Layer k="circle" t={t} z={7}><CircleScene t={t} /></Layer>
        <div style={{ position: "absolute", inset: 0, zIndex: 9, visibility: inEnd ? "visible" : "hidden" }}><EndScene t={t} /></div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Film />);
