import { RefObject, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Stage from "./Stage";
import GlassesModel from "./GlassesModel";
import { ANCHORS, FOCUS_PART, fitDistance } from "./shared";

const DONE = { get: () => 1 };
const MODEL_OFFSET = new THREE.Vector3(0, 0.5, 6.5);

/** Turns the model to face the selected feature; dragging adds a spring-back offset. Projects a DOM label onto the feature. */
function Turntable({ focus, xray, simple, labelRef }: { focus: string; xray: boolean; simple: boolean; labelRef: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<THREE.Group>(null);
  const drag = useRef({ on: false, x: 0, y: 0, ox: 0, oy: 0 });
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const [rx, ry] = ANCHORS[focus].rot;
    const g = ref.current!;
    const d = drag.current;
    if (!d.on) { d.ox = THREE.MathUtils.damp(d.ox, 0, 1.6, dt); d.oy = THREE.MathUtils.damp(d.oy, 0, 1.6, dt); }
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry + d.oy + Math.sin(state.clock.elapsedTime * 0.5) * 0.06, 3.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx + 0.12 + d.ox, 3.5, dt);
    const cam = state.camera as THREE.PerspectiveCamera;
    const z = fitDistance(19, 12, cam.fov, state.size.width / state.size.height);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 4, dt);
    cam.position.y = z * 0.12;
    cam.lookAt(0, 0, 0);
    const el = labelRef.current;
    if (el) {
      v.set(...ANCHORS[focus].pos).add(MODEL_OFFSET);
      g.localToWorld(v);
      v.project(state.camera);
      const x = (v.x * 0.5 + 0.5) * state.size.width;
      const y = (-v.y * 0.5 + 0.5) * state.size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      el.style.opacity = "1";
    }
  });
  return (
    <group
      ref={ref}
      onPointerDown={(e) => { e.stopPropagation(); drag.current.on = true; drag.current.x = e.clientX; drag.current.y = e.clientY; }}
      onPointerUp={() => { drag.current.on = false; }}
      onPointerOut={() => { drag.current.on = false; }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d.on) return;
        d.oy += (e.clientX - d.x) * 0.008; d.ox = THREE.MathUtils.clamp(d.ox + (e.clientY - d.y) * 0.004, -0.5, 0.6);
        d.x = e.clientX; d.y = e.clientY;
      }}
    >
      <GlassesModel source={DONE} xray={xray || focus === "sense" || focus === "haptics"} simple={simple} highlight={FOCUS_PART[focus]} />
    </group>
  );
}

export default function ProductScene({ focus, xray, simple, label }: { focus: string; xray: boolean; simple: boolean; label: string }) {
  const labelRef = useRef<HTMLDivElement>(null);
  return (
    <div className="absolute inset-0">
      <Stage className="absolute inset-0" camera={[0, 4, 40]} fov={26} shadowY={-4}>
        <Turntable focus={focus} xray={xray} simple={simple} labelRef={labelRef} />
      </Stage>
      <div ref={labelRef} className="pointer-events-none absolute left-0 top-0 hidden opacity-0 transition-opacity duration-500 sm:block" aria-hidden>
        <div key={label} className="caption-5 animate-[fadeUp_.5s_cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap rounded-md bg-ink px-2 py-1 font-medium text-ivory">
                    {label}
        </div>
        <div className="mx-auto h-4 w-px bg-ink/60" />
      </div>
    </div>
  );
}
