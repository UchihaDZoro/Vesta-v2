import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import Stage from "./Stage";
import GlassesModel from "./GlassesModel";
import { useSimpleGraphics } from "./shared";

/** Hero model: assembles once on arrival, then floats and follows the pointer; turns away as the hero scrolls out. */
function Rig({ build, out, simple }: { build: MotionValue<number>; out: MotionValue<number>; simple: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const g = ref.current!;
    const t = state.clock.elapsedTime;
    const b = build.get();
    const o = out.get();
    const wide = state.size.width > 900;
    const ry = THREE.MathUtils.lerp(-1.9, -0.42, b) + Math.sin(t * 0.35) * 0.12 + state.pointer.x * 0.32 + o * 1.4;
    const rx = 0.2 - state.pointer.y * 0.12 + o * 0.35;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 3.2, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx, 3.2, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, Math.sin(t * 0.5) * 0.03, 3, dt);
    const tx = wide ? 5.6 : 0;
    const ty = (wide ? 0.4 : -25) + Math.sin(t * 0.9) * 0.18 + o * 4;
    g.position.x = THREE.MathUtils.damp(g.position.x, tx, 3, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, ty, 4, dt);
    const z = (wide ? 50 : 128) - b * 3 + o * 10;
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, z, 2.5, dt);
    state.camera.lookAt(0, 0, 0);
  });
  return (
    <group ref={ref} rotation={[0.2, -1.9, 0]}>
      <GlassesModel source={build} simple={simple} />
    </group>
  );
}

export default function HeroScene({ build, out }: { build: MotionValue<number>; out: MotionValue<number> }) {
  const simple = useSimpleGraphics();
  return (
    <Stage className="absolute inset-0" camera={[0, 5, 40]} fov={28} shadowY={-4.4}>
      <Rig build={build} out={out} simple={simple} />
    </Stage>
  );
}
