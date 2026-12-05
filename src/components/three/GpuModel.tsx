"use client";

import { useRef, type JSX } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type * as THREE from "three";

const FAN_X = [-1.05, 0, 1.05];

function Fan({ x, spin }: { x: number; spin: (el: THREE.Group | null, i: number) => void; }): JSX.Element {
  const i = FAN_X.indexOf(x);
  return (
    <group position={[x, 0, 0.19]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.47, 0.025, 8, 48]} />
        <meshStandardMaterial color="#1a2132" metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={(el) => spin(el, i)}>
        {Array.from({ length: 9 }, (_, b) => (
          <mesh key={b} rotation={[0, 0, (b / 9) * Math.PI * 2]} position={[0, 0, 0]}>
            <boxGeometry args={[0.07, 0.44, 0.02]} />
            <meshStandardMaterial color="#0B0E14" metalness={0.2} roughness={0.6} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.06, 32]} />
          <meshStandardMaterial color="#131824" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/** Procedural graphics card: shroud, backplate, PCIe bracket, three spinning fans and a volt RGB strip. */
export function GpuModel({ reducedMotion }: { reducedMotion: boolean }): JSX.Element {
  const fans = useRef<(THREE.Group | null)[]>([]);
  const spin = (el: THREE.Group | null, i: number) => {
    fans.current[i] = el;
  };

  useFrame((_, delta) => {
    const speed = reducedMotion ? 0.6 : 7;
    fans.current.forEach((fan, i) => {
      if (fan) fan.rotation.z += delta * speed * (i % 2 === 0 ? 1 : -1);
    });
  });

  return (
    <group rotation={[0.25, -0.5, 0.05]}>
      <RoundedBox args={[3.4, 1.3, 0.34]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color="#131824" metalness={0.85} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0, -0.2]}>
        <boxGeometry args={[3.36, 1.26, 0.04]} />
        <meshStandardMaterial color="#0B0E14" metalness={0.95} roughness={0.2} />
      </mesh>
      {FAN_X.map((x) => (
        <Fan key={x} x={x} spin={spin} />
      ))}
      <mesh position={[0, -0.6, 0.18]}>
        <boxGeometry args={[3.1, 0.035, 0.02]} />
        <meshStandardMaterial color="#00D2FF" emissive="#00D2FF" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <mesh position={[0.6, 0.66, 0]}>
        <boxGeometry args={[1.4, 0.04, 0.3]} />
        <meshStandardMaterial color="#00D2FF" emissive="#00D2FF" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
      <mesh position={[-1.78, 0, -0.05]}>
        <boxGeometry args={[0.06, 1.5, 0.5]} />
        <meshStandardMaterial color="#8A94A8" metalness={1} roughness={0.35} />
      </mesh>
      <mesh position={[-0.4, -0.72, -0.08]}>
        <boxGeometry args={[1.9, 0.14, 0.05]} />
        <meshStandardMaterial color="#F5B544" metalness={1} roughness={0.25} />
      </mesh>
    </group>
  );
}
