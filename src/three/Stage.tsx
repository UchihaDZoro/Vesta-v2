import { ReactNode, Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";

/** Shared 3D stage: soft studio lighting made from light panels (no downloaded HDR), contact shadow, transparent background. */
export default function Stage({ children, camera = [0, 5, 30], fov = 30, shadowY = -4.2, className = "" }: {
  children: ReactNode; camera?: [number, number, number]; fov?: number; shadowY?: number; className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dpr, setDpr] = useState(1.75);
  useEffect(() => {
    const el = wrap.current!;
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    a.observe(el); b.observe(el);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);

  return (
    <div ref={wrap} className={className}>
      {near && (
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={dpr}
          camera={{ position: camera, fov, near: 0.1, far: 200 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          {/* drop resolution if the device cannot hold the frame rate, raise it back when it can */}
          <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.35))} onIncline={() => setDpr((d) => Math.min(1.75, d + 0.2))} flipflops={4} />
          <ambientLight intensity={0.35} />
          <directionalLight position={[8, 14, 10]} intensity={1.6} />
          <directionalLight position={[-10, 6, -8]} intensity={0.6} color="#ffe6b0" />
          <Suspense fallback={null}>
            <Environment resolution={256} frames={1}>
              <Lightformer form="rect" intensity={3} position={[0, 6, 8]} scale={[18, 4, 1]} color="#fff6e6" />
              <Lightformer form="rect" intensity={2} position={[-10, 2, 2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} color="#ffe2a8" />
              <Lightformer form="rect" intensity={1.6} position={[10, 1, -2]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} color="#d8fff6" />
              <Lightformer form="ring" intensity={2.4} position={[0, 10, -8]} scale={6} color="#ffffff" />
            </Environment>
            {children}
            <ContactShadows position={[0, shadowY, 0]} opacity={0.38} scale={40} blur={2.6} far={9} resolution={384} color="#3a2a10" />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
