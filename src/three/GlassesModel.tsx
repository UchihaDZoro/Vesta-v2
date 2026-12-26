import { createContext, ReactNode, useContext, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TX, TY } from "./shared";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Stylised VESTA glasses, built from simple parts so that each part can fly in and lock into place.
 * Units are roughly centimetres. +x is the wearer's left, -z runs back along the temples.
 */

export type BuildSource = { get: () => number };

// ---------- materials (shared) ----------
function useMaterials(simple: boolean) {
  return useMemo(() => {
    const frame = new THREE.MeshPhysicalMaterial({ color: "#16222c", roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 });
    const gold = new THREE.MeshStandardMaterial({ color: "#d1a94f", metalness: 1, roughness: 0.24 });
    const lens = simple
      ? new THREE.MeshPhysicalMaterial({ color: "#9fd3c9", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0, clearcoat: 1 })
      : new THREE.MeshPhysicalMaterial({ color: "#eef4f1", transmission: 1, thickness: 0.35, roughness: 0.04, ior: 1.5, metalness: 0, clearcoat: 1, attenuationColor: new THREE.Color("#9cc2ba"), attenuationDistance: 4 });
    const pcb = new THREE.MeshStandardMaterial({ color: "#1d4a3a", roughness: 0.55, metalness: 0.2 });
    const chip = new THREE.MeshStandardMaterial({ color: "#0f1418", roughness: 0.4, metalness: 0.3 });
    const can = new THREE.MeshStandardMaterial({ color: "#c9cdd3", roughness: 0.28, metalness: 0.9 });
    const battery = new THREE.MeshStandardMaterial({ color: "#b8bec7", roughness: 0.35, metalness: 0.7 });
    const coral = new THREE.MeshStandardMaterial({ color: "#ef5b45", roughness: 0.35, emissive: "#ef5b45", emissiveIntensity: 0.25 });
    const teal = new THREE.MeshStandardMaterial({ color: "#34a39a", roughness: 0.15, metalness: 0.2, emissive: "#34a39a", emissiveIntensity: 0.6 });
    const pulse = new THREE.MeshBasicMaterial({ color: "#ff6a52", transparent: true, opacity: 0 });
    const ghost = new THREE.LineBasicMaterial({ color: "#c9a24a", transparent: true, opacity: 0.45 });
    return { frame, gold, lens, pcb, chip, can, battery, coral, teal, pulse, ghost };
  }, [simple]);
}
type Mats = ReturnType<typeof useMaterials>;
const MatCtx = createContext<Mats | null>(null);
const GhostCtx = createContext(false);

// ---------- primitives that can render as solid or as a gold wireframe "blueprint" ----------
function Prim({ geometry, mat, position, rotation }: {
  geometry: THREE.BufferGeometry; mat: keyof Mats; position?: [number, number, number]; rotation?: [number, number, number];
}) {
  const mats = useContext(MatCtx)!;
  const ghost = useContext(GhostCtx);
  const edges = useMemo(() => (ghost ? new THREE.EdgesGeometry(geometry, 25) : null), [geometry, ghost]);
  if (ghost) {
    if (mat === "pulse") return null;
    return <lineSegments geometry={edges!} material={mats.ghost} position={position} rotation={rotation} />;
  }
  return <mesh geometry={geometry} material={mats[mat] as THREE.Material} position={position} rotation={rotation} />;
}

const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r: number, h: number, seg = 28) => new THREE.CylinderGeometry(r, r, h, seg);

function roundedRectShape(w: number, h: number, r: number, bottomR = r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y + h);
  s.lineTo(x + w - r, y + h);
  s.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
  s.lineTo(x + w - 0.15, y + bottomR);
  s.quadraticCurveTo(x + w - 0.2, y, x + w - bottomR, y);
  s.lineTo(x + bottomR, y);
  s.quadraticCurveTo(x + 0.2, y, x + 0.15, y + bottomR);
  s.lineTo(x, y + h - r);
  s.quadraticCurveTo(x, y + h, x + r, y + h);
  return s;
}

function useGeometries() {
  return useMemo(() => {
    const LW = 5.5, LH = 4.0;
    const outer = roundedRectShape(LW, LH, 0.7, 1.6);
    const inner = roundedRectShape(LW - 0.62, LH - 0.62, 0.5, 1.3);
    const rimShape = outer.clone();
    rimShape.holes.push(new THREE.Path(inner.getPoints(48)));
    const rim = new THREE.ExtrudeGeometry(rimShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 3, curveSegments: 32 });
    rim.translate(0, 0, -0.21);
    const lens = new THREE.ExtrudeGeometry(inner, { depth: 0.08, bevelEnabled: false, curveSegments: 32 });
    lens.translate(0, 0, -0.04);
    return {
      rim, lens,
      brow: box(14.4, 1.25, 1.0, 0.36),
      browTrim: box(13.6, 0.07, 0.05, 0.02),
      pulse: box(4.2, 0.06, 0.04, 0.02),
      hinge: box(0.7, 1.0, 1.0, 0.18),
      temple: box(0.55, 1.15, 12.2, 0.26),
      earTip: box(0.5, 0.9, 3.2, 0.24),
      boardMain: box(0.08, 0.82, 8.0, 0.03),
      boardPower: box(0.08, 0.82, 5.0, 0.03),
      module: box(0.14, 0.56, 1.0, 0.04),
      chip: box(0.1, 0.36, 0.42, 0.03),
      battery: box(0.32, 0.86, 3.0, 0.12),
      speaker: cyl(0.36, 0.22),
      speakerRing: new THREE.TorusGeometry(0.36, 0.05, 10, 32),
      lra: cyl(0.25, 0.22),
      camBody: cyl(0.34, 0.55),
      camLens: cyl(0.18, 0.08),
      button: box(0.18, 0.36, 0.7, 0.08),
      smallButton: box(0.16, 0.26, 0.42, 0.06),
      mic: cyl(0.06, 0.06, 12),
    };
  }, []);
}
type Geos = ReturnType<typeof useGeometries>;

// ---------- the build timeline ----------
import type { PartId } from "./shared";
export type { PartId };

/** Order and timing of the self-assembly. `at` is the build progress (0..1) at which the part starts flying in. */
export const BUILD: { id: PartId; at: number; from: [number, number, number]; spin: [number, number, number] }[] = [
  { id: "mainBoard", at: 0.02, from: [9, 6, 4], spin: [1.2, 2.2, 0.6] },
  { id: "powerBoard", at: 0.1, from: [-9, 6, 4], spin: [-1.1, -2, 0.4] },
  { id: "battery", at: 0.18, from: [-10, -5, -2], spin: [0.8, 1.6, -1] },
  { id: "speakers", at: 0.26, from: [0, -8, -8], spin: [2, 0, 1] },
  { id: "haptics", at: 0.33, from: [0, 8, -10], spin: [-2, 1, 0] },
  { id: "camera", at: 0.4, from: [0, 7, 9], spin: [2.4, 0, 1.2] },
  { id: "frame", at: 0.48, from: [0, -6, 12], spin: [-0.6, 0.4, 0] },
  { id: "lenses", at: 0.57, from: [0, 3, 14], spin: [0.2, 0.9, 0] },
  { id: "temples", at: 0.66, from: [0, 0, -14], spin: [0, 0, 0] },
  { id: "controls", at: 0.76, from: [0, 9, 0], spin: [0, 3, 0] },
  { id: "pulse", at: 0.84, from: [0, 0, 0], spin: [0, 0, 0] },
];
const SPAN = 0.1;
export const BUILD_SPAN = SPAN;

import { TX as _TX, TY as _TY } from "./shared";
/** A representative point on each part, in model space, for pointing at it. */
const PART_ANCHOR: Record<PartId, [number, number, number]> = {
  mainBoard: [_TX, _TY, -5], powerBoard: [-_TX, _TY, -3.6], battery: [-_TX, _TY, -8.2], speakers: [_TX, _TY, -10.2],
  haptics: [_TX, _TY, -8.8], camera: [0, 0.42, 0.8], frame: [-3.6, 0.6, 0.4], lenses: [3.05, -1.55, 0.2],
  temples: [-_TX, _TY, -6.4], controls: [_TX + 0.3, _TY + 0.1, -2.6], pulse: [-3.6, 0.42, 0.53],
};

/** Where a part is right now (model space, including the model offset), and how far along its flight is. */
export function partPosition(id: PartId, p: number, out: THREE.Vector3) {
  const step = BUILD.find((b) => b.id === id)!;
  const t = THREE.MathUtils.clamp((p - step.at) / SPAN, 0, 1);
  const e = 1 - Math.pow(1 - t, 3);
  const s = 0.6 + 0.4 * e;
  const a = PART_ANCHOR[id];
  out.set(a[0] * s + step.from[0] * (1 - e), a[1] * s + step.from[1] * (1 - e) + 0.5, a[2] * s + step.from[2] * (1 - e) + 6.5);
  return t;
}
/** Large parts are not tinted when highlighted; the label is enough. */
const BIG = new Set<PartId>(["frame", "lenses", "temples"]);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function Part({ id, source, children, highlight, xray }: {
  id: PartId; source: BuildSource; children: ReactNode; highlight?: PartId | null; xray?: boolean;
}) {
  const solid = useRef<THREE.Group>(null);
  const ghost = useRef<THREE.Group>(null);
  const step = BUILD.find((b) => b.id === id)!;
  const isShell = id === "temples";

  useFrame((state) => {
    const p = source.get();
    const t = THREE.MathUtils.clamp((p - step.at) / SPAN, 0, 1);
    const e = ease(t);
    const g = solid.current;
    if (g) {
      g.visible = t > 0;
      g.position.set(step.from[0] * (1 - e), step.from[1] * (1 - e), step.from[2] * (1 - e));
      g.rotation.set(step.spin[0] * (1 - e), step.spin[1] * (1 - e), step.spin[2] * (1 - e));
      const s = 0.6 + 0.4 * e;
      g.scale.setScalar(s);
      // highlight pulse and x-ray transparency
      const hl = highlight === id && !BIG.has(id) ? 0.55 + 0.45 * Math.sin(state.clock.elapsedTime * 4) : 0;
      g.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (!m || !(o as THREE.Mesh).isMesh) return;
        if (!o.userData.own) {
          (o as THREE.Mesh).material = m.clone();
          o.userData.own = true;
          o.userData.baseEmissive = (m.emissive ?? new THREE.Color(0)).clone();
          o.userData.baseIntensity = m.emissiveIntensity ?? 0;
        }
        const mm = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mm.emissive) {
          if (hl > 0) { mm.emissive.set("#e2c784"); mm.emissiveIntensity = hl * 0.9; }
          else { mm.emissive.copy(o.userData.baseEmissive); mm.emissiveIntensity = o.userData.baseIntensity; }
        }
        if (isShell) {
          const target = xray ? 0.16 : 1;
          mm.transparent = true;
          mm.opacity = THREE.MathUtils.lerp(mm.opacity ?? 1, target * e, 0.2);
          mm.depthWrite = mm.opacity > 0.9;
        }
      });
    }
    if (ghost.current) {
      // the blueprint fades out as the real part locks in
      ghost.current.visible = t < 1 && p < 0.995;
      ghost.current.scale.setScalar(1);
    }
  });

  return (
    <>
      <group ref={ghost}>
        <GhostCtx.Provider value={true}>{children}</GhostCtx.Provider>
      </group>
      <group ref={solid}>{children}</group>
    </>
  );
}

// ---------- assemblies ----------

function Assemblies({ g, source, highlight, xray }: { g: Geos; source: BuildSource; highlight?: PartId | null; xray?: boolean }) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const mats = useContext(MatCtx)!;
  useFrame((st) => {
    const p = source.get();
    const on = THREE.MathUtils.clamp((p - 0.84) / 0.08, 0, 1);
    mats.pulse.opacity = on * (0.55 + 0.45 * Math.sin(st.clock.elapsedTime * 3.2));
  });
  return (
    <>
      <Part highlight={highlight} xray={xray} id="mainBoard" source={source}>
        <Prim geometry={g.boardMain} mat="pcb" position={[TX - 0.05, TY, -5]} />
        <Prim geometry={g.module} mat="can" position={[TX - 0.14, TY, -2.4]} />
        <Prim geometry={g.chip} mat="chip" position={[TX - 0.12, TY, -4.3]} />
        <Prim geometry={g.chip} mat="chip" position={[TX - 0.12, TY, -5.6]} />
        <Prim geometry={g.chip} mat="chip" position={[TX - 0.12, TY, -7.1]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="powerBoard" source={source}>
        <Prim geometry={g.boardPower} mat="pcb" position={[-TX + 0.05, TY, -3.6]} />
        <Prim geometry={g.chip} mat="chip" position={[-TX + 0.12, TY, -3.2]} />
        <Prim geometry={g.module} mat="can" position={[-TX + 0.14, TY, -5.4]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="battery" source={source}>
        <Prim geometry={g.battery} mat="battery" position={[-TX + 0.02, TY, -8.2]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="speakers" source={source}>
        <Prim geometry={g.speaker} mat="chip" position={[TX - 0.3, TY - 0.05, -10.2]} rotation={[0, 0, Math.PI / 2]} />
        <Prim geometry={g.speakerRing} mat="gold" position={[TX - 0.42, TY - 0.05, -10.2]} rotation={[0, Math.PI / 2, 0]} />
        <Prim geometry={g.speaker} mat="chip" position={[-TX + 0.3, TY - 0.05, -10.2]} rotation={[0, 0, Math.PI / 2]} />
        <Prim geometry={g.speakerRing} mat="gold" position={[-TX + 0.42, TY - 0.05, -10.2]} rotation={[0, Math.PI / 2, 0]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="haptics" source={source}>
        <Prim geometry={g.lra} mat="can" position={[TX - 0.25, TY, -8.8]} rotation={[0, 0, Math.PI / 2]} />
        <Prim geometry={g.lra} mat="can" position={[-TX + 0.25, TY, -10.9]} rotation={[0, 0, Math.PI / 2]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="camera" source={source}>
        <Prim geometry={g.camBody} mat="frame" position={[0, 0.42, 0.5]} rotation={[Math.PI / 2, 0, 0]} />
        <Prim geometry={g.speakerRing} mat="gold" position={[0, 0.42, 0.78]} />
        <Prim geometry={g.camLens} mat="teal" position={[0, 0.42, 0.79]} rotation={[Math.PI / 2, 0, 0]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="frame" source={source}>
        <Prim geometry={g.brow} mat="frame" position={[0, 0.42, 0]} />
        <Prim geometry={g.browTrim} mat="gold" position={[0, -0.05, 0.5]} />
        <Prim geometry={g.rim} mat="frame" position={[3.05, -1.55, 0]} />
        <Prim geometry={g.rim} mat="frame" position={[-3.05, -1.55, 0]} rotation={[0, Math.PI, 0]} />
        <Prim geometry={g.hinge} mat="gold" position={[TX, TY, -0.2]} />
        <Prim geometry={g.hinge} mat="gold" position={[-TX, TY, -0.2]} />
        {[-4.6, -4.35, -4.1, 4.1, 4.35, 4.6].map((x) => (
          <Prim key={x} geometry={g.mic} mat="gold" position={[x, 0.75, 0.5]} rotation={[Math.PI / 2, 0, 0]} />
        ))}
      </Part>
      <Part highlight={highlight} xray={xray} id="lenses" source={source}>
        <Prim geometry={g.lens} mat="lens" position={[3.05, -1.55, 0]} />
        <Prim geometry={g.lens} mat="lens" position={[-3.05, -1.55, 0]} rotation={[0, Math.PI, 0]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="temples" source={source}>
        <Prim geometry={g.temple} mat="frame" position={[TX, TY, -6.4]} />
        <Prim geometry={g.temple} mat="frame" position={[-TX, TY, -6.4]} />
        <Prim geometry={g.earTip} mat="frame" position={[TX, TY - 0.77, -13.9]} rotation={[-0.5, 0, 0]} />
        <Prim geometry={g.earTip} mat="frame" position={[-TX, TY - 0.77, -13.9]} rotation={[-0.5, 0, 0]} />
      </Part>
      <Part highlight={highlight} xray={xray} id="controls" source={source}>
        <Prim geometry={g.button} mat="coral" position={[TX + 0.3, TY + 0.1, -2.6]} />
        <Prim geometry={g.smallButton} mat="gold" position={[-TX - 0.28, TY + 0.1, -2.2]} />
        <Prim geometry={g.smallButton} mat="gold" position={[-TX - 0.28, TY + 0.1, -2.8]} />
        <Prim geometry={g.smallButton} mat="gold" position={[-TX - 0.28, TY + 0.1, -3.4]} />
      </Part>
      <mesh ref={pulseRef} geometry={g.pulse} material={mats.pulse} position={[-3.6, 0.42, 0.53]} />
    </>
  );
}

export default function GlassesModel({ source, highlight = null, xray = false, simple = false }: {
  source: BuildSource; highlight?: PartId | null; xray?: boolean; simple?: boolean;
}) {
  const mats = useMaterials(simple);
  const geos = useGeometries();
  return (
    <MatCtx.Provider value={mats}>
      <group position={[0, 0.5, 6.5]}>
        <Assemblies g={geos} source={source} highlight={highlight} xray={xray} />
      </group>
    </MatCtx.Provider>
  );
}
