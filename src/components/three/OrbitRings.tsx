"use client";

import { useRef, type JSX } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

const RINGS = [
  { radius: 2.1, tilt: [1.2, 0.2, 0] as const, speed: 0.35, color: "#00D2FF", opacity: 0.75 },
  { radius: 2.45, tilt: [0.5, -0.9, 0.3] as const, speed: -0.22, color: "#0077FF", opacity: 0.55 },
  { radius: 2.8, tilt: [-0.4, 0.6, 1.1] as const, speed: 0.14, color: "#7B5CFF", opacity: 0.45 },
];

/** Three thin tori on tilted axes in volt, deep and ultra, each at its own speed. */
export function OrbitRings({ reducedMotion }: { reducedMotion: boolean }): JSX.Element {
  const refs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((_, delta) => {
    const k = reducedMotion ? 0.2 : 1;
    refs.current.forEach((mesh, i) => {
      const ring = RINGS[i];
      if (mesh && ring) mesh.rotation.z += delta * ring.speed * k;
    });
  });

  return (
    <group>
      {RINGS.map((ring, i) => (
        <group key={ring.color} rotation={[...ring.tilt]}>
          <mesh
            ref={(el) => {
              refs.current[i] = el;
            }}
          >
            <torusGeometry args={[ring.radius, 0.008, 8, 180]} />
            <meshBasicMaterial color={ring.color} transparent opacity={ring.opacity} toneMapped={false} />
          </mesh>
          <mesh position={[ring.radius, 0, 0]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color={ring.color} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
