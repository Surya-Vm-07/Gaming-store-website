"use client";

import type { JSX } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PresentationControls } from "@react-three/drei";
import { GpuModel } from "./GpuModel";

/** Store spotlight: drag to rotate with snap-back. Lit by local Lightformers, so no HDR download. */
export default function GpuShowcaseCanvas({ reducedMotion }: { reducedMotion: boolean }): JSX.Element {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 35, position: [0, 0, 6.2] }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <pointLight position={[-3, -1, 2]} intensity={14} color="#7B5CFF" />
      <PresentationControls
        global={false}
        cursor
        snap
        speed={1.4}
        polar={[-0.35, 0.35]}
        azimuth={[-0.9, 0.9]}
      >
        <Float enabled={!reducedMotion} speed={1.6} rotationIntensity={0.25} floatIntensity={0.5}>
          <GpuModel reducedMotion={reducedMotion} />
        </Float>
      </PresentationControls>
      <ContactShadows position={[0, -1.35, 0]} opacity={0.45} scale={8} blur={2.6} far={3} color="#00D2FF" />
      <Environment resolution={64} environmentIntensity={1.1}>
        <Lightformer form="rect" intensity={4} color="#E8F1FF" position={[0, 3, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={3} color="#00D2FF" position={[0, -2, 3]} scale={[6, 1, 1]} />
        <Lightformer form="rect" intensity={2} color="#7B5CFF" position={[-4, 0, -1]} scale={[1, 4, 1]} />
        <Lightformer form="ring" intensity={2} color="#E8F1FF" position={[4, 1, 3]} scale={2} />
      </Environment>
    </Canvas>
  );
}
