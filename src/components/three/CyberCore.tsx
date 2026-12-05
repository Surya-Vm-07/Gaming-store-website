"use client";

import { useMemo, useRef, useState, type JSX } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "motion/react";

interface CyberCoreProps {
  /** 0 at top of hero → 1 when scrolled past. */
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

function glowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Transmissive icosahedron with a wireframe shell and an emissive heart; leans toward the pointer. */
export function CyberCore({ progress, reducedMotion }: CyberCoreProps): JSX.Element {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const glow = useMemo(() => glowTexture(), []);
  const bg = useMemo(() => new THREE.Color("#05060A"), []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    if (reducedMotion) {
      g.rotation.y += delta * 0.08;
      return;
    }
    const tx = -state.pointer.y * 0.3;
    const ty = state.pointer.x * 0.4 + t * 0.12;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tx, 3, delta);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ty, 3, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, -1.5 * progress.get(), 6, delta);
    g.position.y = Math.sin(t * 0.8) * 0.06;
    const s = THREE.MathUtils.damp(g.scale.x, hovered ? 1.06 : 1, 8, delta);
    g.scale.setScalar(s);
    if (shell.current) shell.current.rotation.z -= delta * 0.15;
  });

  return (
    <group ref={group}>
      <mesh onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <icosahedronGeometry args={[1.15, 1]} />
        <MeshTransmissionMaterial
          samples={4}
          resolution={256}
          thickness={0.9}
          roughness={0.08}
          ior={1.4}
          chromaticAberration={0.06}
          anisotropy={0.2}
          distortion={0.25}
          distortionScale={0.4}
          temporalDistortion={0.08}
          color="#cfeeff"
          background={bg}
        />
      </mesh>
      <mesh ref={shell} scale={1.35}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshBasicMaterial color="#00D2FF" wireframe transparent opacity={0.22} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.3, 2]} />
        <meshStandardMaterial color="#00D2FF" emissive="#00D2FF" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      <sprite scale={2.6}>
        <spriteMaterial map={glow} color="#00D2FF" transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite scale={5.5}>
        <spriteMaterial map={glow} color="#7B5CFF" transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}
