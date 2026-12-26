import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import Stage from "./Stage";
import GlassesModel from "./GlassesModel";
import { useSimpleGraphics } from "./shared";

/** Rotates the model with scroll and follows the pointer a little. */
function Rig({ p, simple }: { p: MotionValue<number>; simple: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const v = p.get();
    const wide = state.size.width > 900;
    const g = ref.current!;
    const targetY = THREE.MathUtils.lerp(-2.2, 0.62, Math.min(1, v * 1.08)) + state.pointer.x * 0.25 + Math.sin(state.clock.elapsedTime * 0.4) * 0.04;
    const targetX = THREE.MathUtils.lerp(0.42, 0.16, v) - state.pointer.y * 0.1;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 4, dt);
    g.position.y = (wide ? 0.6 : 3) + Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
    g.position.x = THREE.MathUtils.damp(g.position.x, wide ? 4.6 : 0, 3, dt);
    const z = THREE.MathUtils.lerp(wide ? 56 : 140, wide ? 47 : 118, v);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, z, 3, dt);
    state.camera.lookAt(0, 0, 0);
  });
  return (
    <group ref={ref}>
      <GlassesModel source={p} simple={simple} />
    </group>
  );
}

export default function BuildScene({ p }: { p: MotionValue<number> }) {
  const simple = useSimpleGraphics();
  return (
    <Stage className="absolute inset-0" camera={[0, 6, 36]} fov={28} shadowY={-4.6}>
      <Rig p={p} simple={simple} />
    </Stage>
  );
}
