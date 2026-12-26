import { RefObject, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import Stage from "./Stage";
import GlassesModel, { partPosition } from "./GlassesModel";
import { fitDistance, useSimpleGraphics, type PartId } from "./shared";
import { CREW } from "./buildOrder";

/**
 * Turns the model with the build, and steers each agent cursor (plain DOM nodes over the canvas)
 * onto the part it is carrying, projected from 3D to the screen every frame.
 */
function Rig({ p, simple, cursors }: { p: MotionValue<number>; simple: boolean; cursors: RefObject<(HTMLDivElement | null)[]> }) {
  const ref = useRef<THREE.Group>(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  const pos = useRef(CREW.map(() => ({ x: -100, y: -100, o: 0 })));

  useFrame((state, dt) => {
    const b = p.get();
    const g = ref.current!;
    const t = state.clock.elapsedTime;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, THREE.MathUtils.lerp(-2.1, -0.55, b) + state.pointer.x * 0.15, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, THREE.MathUtils.lerp(0.42, 0.2, b) - state.pointer.y * 0.08, 4, dt);
    g.position.y = 0.4 + Math.sin(t * 0.8) * 0.12;
    const cam = state.camera as THREE.PerspectiveCamera;
    const z = fitDistance(20, 13, cam.fov, state.size.width / state.size.height) * THREE.MathUtils.lerp(1.12, 1, b);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 3, dt);
    cam.position.y = z * 0.13;
    cam.lookAt(0, 0, 0);
    g.updateMatrixWorld();

    const els = cursors.current;
    if (!els) return;
    CREW.forEach((agent, i) => {
      const el = els[i];
      if (!el) return;
      // the part this agent is carrying now, or the next one it will pick up
      let target: PartId | null = null;
      for (const id of agent.parts) {
        const tt = partPosition(id, b, v);
        if (tt < 1) { target = id; break; }
      }
      const c = pos.current[i];
      const visible = b > 0.005 && b < 0.985 && target !== null;
      if (target) {
        partPosition(target, b, v);
        v.applyMatrix4(g.matrixWorld).project(cam);
        const x = (v.x * 0.5 + 0.5) * state.size.width;
        const y = (-v.y * 0.5 + 0.5) * state.size.height;
        if (c.o < 0.05) { c.x = x; c.y = y; }
        c.x = THREE.MathUtils.damp(c.x, x, 9, dt);
        c.y = THREE.MathUtils.damp(c.y, y, 9, dt);
      }
      c.o = THREE.MathUtils.damp(c.o, visible ? 1 : 0, 8, dt);
      el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`;
      el.style.opacity = c.o.toFixed(3);
    });
  });

  return (
    <group ref={ref}>
      <GlassesModel source={p} simple={simple} />
    </group>
  );
}

export default function BuildScene({ p, cursors }: { p: MotionValue<number>; cursors: RefObject<(HTMLDivElement | null)[]> }) {
  const simple = useSimpleGraphics();
  return (
    <Stage className="absolute inset-0" camera={[0, 6, 44]} fov={26} shadowY={-4.6}>
      <Rig p={p} simple={simple} cursors={cursors} />
    </Stage>
  );
}
