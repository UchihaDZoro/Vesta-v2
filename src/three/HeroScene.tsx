import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import Stage from "./Stage";
import GlassesModel from "./GlassesModel";
import { fitDistance, useSimpleGraphics } from "./shared";

/** Hero model: assembles on cue, then rests with a slow turn and a light response to the pointer. */
function Rig({ build, simple }: { build: MotionValue<number>; simple: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const g = ref.current!;
    const t = state.clock.elapsedTime;
    const b = build.get();
    const ry = THREE.MathUtils.lerp(-1.6, -0.5, b) + Math.sin(t * 0.3) * 0.1 + state.pointer.x * 0.25;
    const rx = 0.22 - state.pointer.y * 0.1;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx, 3, dt);
    g.position.y = 0.4 + Math.sin(t * 0.8) * 0.15;
    const cam = state.camera as THREE.PerspectiveCamera;
    const z = fitDistance(19, 12, cam.fov, state.size.width / state.size.height);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 4, dt);
    cam.position.y = z * 0.12;
    cam.lookAt(0, 0, 0);
  });
  return (
    <group ref={ref} rotation={[0.22, -1.6, 0]}>
      <GlassesModel source={build} simple={simple} />
    </group>
  );
}

export default function HeroScene({ build }: { build: MotionValue<number> }) {
  const simple = useSimpleGraphics();
  return (
    <Stage className="absolute inset-0" camera={[0, 5, 44]} fov={26} shadowY={-4.4}>
      <Rig build={build} simple={simple} />
    </Stage>
  );
}
