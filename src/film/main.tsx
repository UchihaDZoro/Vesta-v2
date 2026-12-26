/**
 * Offline renderer for the VESTA brand film. Not part of the site build.
 * Everything on screen is a pure function of time t (seconds), so frames can be captured one by one:
 *   window.seek(t) -> Promise that resolves once that frame is drawn.
 */
import { createRoot } from "react-dom/client";
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import GlassesModel from "../three/GlassesModel";
import "../index.css";

const W = 1920, H = 1080;
export const DURATION = 12;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Build progress over the film: parts drift in, assemble, hold, then part again for the loop. */
function buildAt(t: number) {
  if (t < 1) return 0.0;
  if (t < 6.2) return easeInOut((t - 1) / 5.2);
  if (t < 11) return 1;
  return 1 - easeInOut((t - 11) / 1) * 0.0; // holds; the fade to black closes the loop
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
      // a continuous orbit, slowing as the build completes
      const orbit = -1.9 + t * 0.16 + easeInOut(clamp((t - 1) / 5.2)) * 1.05;
      g.rotation.set(0.2 + Math.sin(t * 0.5) * 0.04, orbit, 0);
      g.position.y = 0.4 + Math.sin(t * 0.9) * 0.12;
      const cam = camera as THREE.PerspectiveCamera;
      // slow dolly in from a wide establishing frame
      const z = THREE.MathUtils.lerp(52, 38, easeInOut(clamp(t / 9)));
      cam.position.set(Math.sin(t * 0.2) * 2, z * 0.13, z);
      cam.lookAt(0, 0.2, 0);
      clock.elapsedTime = t;
      advance(t * 1000);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group ref={group}>
      <GlassesModel source={source} />
    </group>
  );
}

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

  // overlay timing
  const fadeIn = smooth(0, 0.8, t);
  const fadeOut = 1 - smooth(11.2, 12, t);
  const vis = fadeIn * fadeOut;
  const sos = smooth(6.4, 6.8, t) * (1 - smooth(8.8, 9.1, t));
  const ring = ((((t - 6.6) % 0.9) + 0.9) % 0.9) / 0.9;
  const lines = [
    { text: "One press.", a: 6.6, b: 8.9 },
    { text: "Your people are alerted.", a: 9.0, b: 9.9 },
    { text: "Your location is shared.", a: 9.9, b: 10.6 },
    { text: "Evidence is recorded.", a: 10.6, b: 11.4 },
  ];
  const title = smooth(1.2, 2.0, t) * (1 - smooth(4.6, 5.2, t));
  const orbitDraw = smooth(0.6, 5.5, t);

  return (
    <div style={{ width: W, height: H, position: "relative", background: "#0c0c0b", overflow: "hidden" }}>
      {/* liquid colour fields, moving with time */}
      <div style={{ position: "absolute", inset: 0, opacity: vis }}>
        <div style={{ position: "absolute", left: `${8 + Math.sin(t * 0.4) * 4}%`, top: `${14 + Math.cos(t * 0.3) * 5}%`, width: "48%", height: "70%", borderRadius: "50%", background: "rgba(184,145,63,0.30)", filter: "blur(120px)" }} />
        <div style={{ position: "absolute", right: `${6 + Math.cos(t * 0.35) * 5}%`, bottom: `${4 + Math.sin(t * 0.45) * 5}%`, width: "42%", height: "64%", borderRadius: "50%", background: "rgba(31,107,104,0.34)", filter: "blur(120px)" }} />
        <div style={{ position: "absolute", left: "52%", top: "38%", width: "18%", height: "26%", borderRadius: "50%", background: "rgba(239,91,69,0.5)", filter: "blur(90px)", opacity: sos * 0.8 }} />
      </div>

      {/* thin gold orbit drawn around the product */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: vis * 0.9 }}>
        <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.36} ry={H * 0.2} fill="none" stroke="rgba(226,199,132,0.35)" strokeWidth={1.2}
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - orbitDraw} transform={`rotate(-8 ${W / 2} ${H * 0.52})`} />
        <ellipse cx={W / 2} cy={H * 0.52} rx={W * 0.27} ry={H * 0.31} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={1}
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - smooth(1.2, 6, t)} transform={`rotate(14 ${W / 2} ${H * 0.52})`} />
      </svg>

      <div style={{ position: "absolute", inset: 0, opacity: fadeIn * fadeOut }}>
        <Canvas
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
          dpr={1}
          frameloop="never"
          camera={{ position: [0, 6, 52], fov: 26, near: 0.1, far: 200 }}
          style={{ width: W, height: H }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[8, 14, 10]} intensity={1.7} />
          <directionalLight position={[-10, 6, -8]} intensity={0.8} color="#ffe6b0" />
          <Suspense fallback={null}>
            <Environment resolution={512} frames={1}>
              <Lightformer form="rect" intensity={3} position={[0, 6, 8]} scale={[18, 4, 1]} color="#fff6e6" />
              <Lightformer form="rect" intensity={2.2} position={[-10, 2, 2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} color="#ffe2a8" />
              <Lightformer form="rect" intensity={1.8} position={[10, 1, -2]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} color="#d8fff6" />
              <Lightformer form="ring" intensity={2.4} position={[0, 10, -8]} scale={6} color="#ffffff" />
            </Environment>
            <Rig onReady={(d) => { draw.current = d; setTimeout(() => setReady(true), 1500); }} />
            <ContactShadows position={[0, -4.4, 0]} opacity={0.5} scale={40} blur={2.6} far={9} resolution={1024} color="#000000" frames={Infinity} />
          </Suspense>
        </Canvas>
      </div>

      {/* SOS pulse rings at the right temple button */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: sos * vis }}>
        {[0, 0.33, 0.66].map((o) => {
          const k = (ring + o) % 1;
          return <circle key={o} cx={W * 0.655} cy={H * 0.47} r={20 + k * 120} fill="none" stroke="#ef5b45" strokeWidth={2} opacity={(1 - k) * 0.8} />;
        })}
      </svg>

      {/* type */}
      <div style={{ position: "absolute", left: 120, top: 110, opacity: title * vis, transform: `translateY(${(1 - title) * 24}px)`, fontFamily: "'Outfit Variable'", color: "#f7f3ea" }}>
        <div style={{ fontFamily: "'Geist Variable'", fontSize: 18, letterSpacing: "0.3em", color: "#e2c784" }}>VESTA</div>
        <div style={{ fontSize: 76, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1, marginTop: 20 }}>Every part,<br />in its place.</div>
      </div>
      {lines.map((l) => {
        const k = smooth(l.a, l.a + 0.35, t) * (1 - smooth(l.b - 0.3, l.b, t));
        return (
          <div key={l.text} style={{ position: "absolute", left: 120, bottom: 120, opacity: k * vis, transform: `translateY(${(1 - k) * 28}px)`, fontFamily: "'Outfit Variable'", fontSize: 88, fontWeight: 500, letterSpacing: "-0.035em", color: "#f7f3ea" }}>
            {l.text}
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 120, bottom: 128, opacity: vis * 0.7, fontFamily: "'Geist Variable'", fontSize: 18, color: "rgba(247,243,234,0.6)", letterSpacing: "0.02em" }}>
        AI smart glasses for women's safety
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Film />);
