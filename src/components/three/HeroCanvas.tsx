"use client";

import { useState, type JSX, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { CyberCore } from "./CyberCore";
import { OrbitRings } from "./OrbitRings";
import { ParticleField } from "./ParticleField";

interface HeroCanvasProps {
  eventSource: RefObject<HTMLElement | null>;
  progress: MotionValue<number>;
  /** False once the hero is off-screen: the loop drops to "demand" so the GPU idles. */
  active: boolean;
  particles: number;
  reducedMotion: boolean;
}

/** Hero WebGL root. Loaded with next/dynamic(ssr: false); DPR capped at 1.75 and lowered on slow frames. */
export default function HeroCanvas({ eventSource, progress, active, particles, reducedMotion }: HeroCanvasProps): JSX.Element {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 40, position: [0, 0, 6] }}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true }}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      frameloop={active ? "always" : "demand"}
      aria-hidden="true"
    >
      <PerformanceMonitor
        bounds={() => [45, 58]}
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(1.75, d + 0.25))}
      />
      <AdaptiveDpr pixelated />
      <ambientLight intensity={0.3} />
      <pointLight position={[3, 2, 4]} intensity={40} color="#00D2FF" />
      <pointLight position={[-4, -2, 2]} intensity={30} color="#7B5CFF" />
      <CyberCore progress={progress} reducedMotion={reducedMotion} />
      <OrbitRings reducedMotion={reducedMotion} />
      <ParticleField count={particles} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
