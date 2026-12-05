"use client";

import { useMemo, useRef, type JSX } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Small deterministic PRNG so the field is stable across renders without Math.random in render. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Depth dust: points in a spherical shell, additive, slow drift. */
export function ParticleField({ count, reducedMotion }: { count: number; reducedMotion: boolean }): JSX.Element {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rand = mulberry32(1337);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const volt = new THREE.Color("#00D2FF");
    const ultra = new THREE.Color("#7B5CFF");
    const white = new THREE.Color("#E8F1FF");
    for (let i = 0; i < count; i++) {
      const r = 3.2 + rand() * 4;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      positions[i * 3 + 2] = r * Math.cos(phi);
      const pick = rand();
      const c = pick < 0.6 ? volt : pick < 0.85 ? ultra : white;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useFrame((state, delta) => {
    const p = ref.current;
    if (!p) return;
    const k = reducedMotion ? 0.15 : 1;
    p.rotation.y += delta * 0.025 * k;
    p.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05 * k;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.028}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
