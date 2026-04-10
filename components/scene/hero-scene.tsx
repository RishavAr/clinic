"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function ScanPulse() {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mesh.current) {
      mesh.current.scale.setScalar(1 + Math.sin(t * 2) * 0.1);
    }
    if (mat.current) {
      mat.current.opacity = 0.28 + Math.sin(t * 2) * 0.12;
    }
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0.45]}>
      <ringGeometry args={[0.75, 1, 40]} />
      <meshBasicMaterial
        ref={mat}
        color="#22d3ee"
        transparent
        opacity={0.35}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Wand() {
  return (
    <Float speed={1.8} rotationIntensity={0.35} floatIntensity={0.3}>
      <group rotation={[0.35, 0.45, -0.55]} position={[-0.85, 0.15, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.065, 0.085, 1, 20]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.11, 20, 20]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#0e7490"
            emissiveIntensity={0.45}
            metalness={0.35}
            roughness={0.35}
          />
        </mesh>
      </group>
    </Float>
  );
}

function ScanPanel() {
  return (
    <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.18}>
      <group position={[0.48, 0, 0]}>
        <RoundedBox args={[1.05, 1.35, 0.07]} radius={0.05} smoothness={3}>
          <meshPhysicalMaterial
            color="#0c1222"
            roughness={0.4}
            metalness={0.15}
            transmission={0.12}
            thickness={0.4}
            emissive="#075985"
            emissiveIntensity={0.06}
          />
        </RoundedBox>
        <mesh position={[0.32, 0.42, 0.05]}>
          <planeGeometry args={[0.32, 0.1]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.9} />
        </mesh>
        <mesh position={[-0.12, -0.08, 0.05]}>
          <planeGeometry args={[0.5, 0.32]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
      </group>
    </Float>
  );
}

function SceneContent({ pointer }: { pointer: { x: number; y: number } }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.22, 0.05);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, pointer.y * 0.1, 0.05);
  });
  return (
    <group ref={group}>
      <Wand />
      <ScanPanel />
      <ScanPulse />
      <Sparkles count={20} scale={2.8} size={1.8} speed={0.35} opacity={0.4} color="#a5f3fc" />
    </group>
  );
}

export default function HeroSceneCanvas({ pointer }: { pointer: { x: number; y: number } }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 40 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full touch-none"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 7, 4]} intensity={1.05} />
      <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#7dd3fc" />
      <SceneContent pointer={pointer} />
    </Canvas>
  );
}
