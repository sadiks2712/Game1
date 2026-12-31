'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { JackFrostAnimState } from '@/lib/animation/animationController';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';

interface JackFrostRigProps {
  animState?: JackFrostAnimState;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}

export function JackFrostRig({
  animState = 'villain_idle',
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: JackFrostRigProps) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const auraRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    const breath = Math.sin(t * 2.1) * 0.03;

    if (animState === 'villain_defeat') {
      root.scale.setScalar(
        THREE.MathUtils.lerp(root.scale.x, scale * 0.05, Math.min(1, delta * 3))
      );
      root.rotation.y += delta * 6;
      return;
    }

    root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, scale, Math.min(1, delta * 6)));

    if (animState === 'villain_entrance') {
      root.position.y = position[1] + Math.abs(Math.sin(t * 3.5)) * 0.35;
    } else {
      root.position.y = position[1] + Math.sin(t * 1.8) * 0.1;
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.x =
        animState === 'villain_cast' ? -0.18 : breath * 0.6;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 1.2) * 0.16;
      headRef.current.rotation.x = animState === 'villain_cast' ? -0.12 : 0.05;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x =
        animState === 'villain_cast'
          ? -1.4 + Math.sin(t * 6) * 0.15
          : -0.35 + breath;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x =
        animState === 'villain_cast'
          ? -1.55 + Math.cos(t * 6) * 0.15
          : -0.6 + breath;
    }
    if (orbRef.current) {
      orbRef.current.rotation.y += delta * 2.4;
      orbRef.current.rotation.x += delta * 1.6;
      const pulse = 1 + Math.sin(t * 4.5) * 0.12;
      orbRef.current.scale.setScalar(pulse);
    }
    if (auraRingRef.current) {
      auraRingRef.current.rotation.z += delta * 1.2;
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    >
      {/* Armored Lower Coat & Boots */}
      {[-0.2, 0.2].map((lx) => (
        <mesh key={lx} position={[lx, 0.48, 0]} castShadow>
          <capsuleGeometry args={[0.11, 0.62, 6, 10]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.48, 0.85, 10]} />
        <meshStandardMaterial color="#1E293B" roughness={0.55} />
      </mesh>

      {/* Upper Torso & Jagged Ice Armor */}
      <group ref={torsoRef} position={[0, 1.15, 0]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.3, 0.72, 10]} />
          <meshStandardMaterial color="#0F172A" roughness={0.45} metalness={0.3} />
        </mesh>

        {/* Icy Chest Crest */}
        <mesh position={[0, 0.38, 0.32]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial
            map={textures.iceCrystal}
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={0.8}
            roughness={0.18}
          />
        </mesh>

        {/* Jagged Ice Shoulder Pauldrons */}
        {[-0.45, 0.45].map((px) => (
          <group key={px} position={[px, 0.65, 0]}>
            <mesh rotation={[0, 0, px < 0 ? 0.55 : -0.55]} castShadow>
              <coneGeometry args={[0.18, 0.52, 5]} />
              <meshStandardMaterial
                map={textures.iceCrystal}
                color="#7DD3FC"
                emissive="#0369A1"
                emissiveIntensity={0.45}
                roughness={0.2}
                metalness={0.2}
              />
            </mesh>
          </group>
        ))}

        {/* Dark Flowing Cape */}
        <mesh position={[0, 0.25, -0.34]} rotation={[0.16, 0, 0]}>
          <boxGeometry args={[0.78, 1.28, 0.08]} />
          <meshStandardMaterial color="#1E1B4B" roughness={0.75} />
        </mesh>

        {/* Articulated Left Arm + Frost Orb */}
        <group ref={leftArmRef} position={[-0.44, 0.58, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.09, 0.38, 6, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          <mesh ref={orbRef} position={[0, -0.52, 0.16]}>
            <octahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={1.5}
              roughness={0.1}
            />
          </mesh>
        </group>

        {/* Articulated Right Arm + Ice Staff */}
        <group ref={rightArmRef} position={[0.44, 0.58, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <capsuleGeometry args={[0.09, 0.38, 6, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          {/* Ice Staff */}
          <group position={[0.04, -0.45, 0.12]}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.035, 0.04, 1.7, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <octahedronGeometry args={[0.19, 0]} />
              <meshStandardMaterial
                color="#BAE6FD"
                emissive="#38BDF8"
                emissiveIntensity={1.4}
                roughness={0.12}
              />
            </mesh>
          </group>
        </group>

        {/* Sculpted Villain Head, Glowing Eyes & Ice Crown */}
        <group ref={headRef} position={[0, 0.92, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.21, 14, 12]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
          </mesh>
          {/* Glowing Icy Eyes */}
          {[-0.075, 0.075].map((ex) => (
            <mesh key={ex} position={[ex, 0.03, 0.185]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial
                color="#E0F2FE"
                emissive="#38BDF8"
                emissiveIntensity={2.2}
              />
            </mesh>
          ))}
          {/* Spiked Frost Crown */}
          {[-0.14, 0, 0.14].map((cx, idx) => (
            <mesh
              key={cx}
              position={[cx, 0.26 + (idx === 1 ? 0.06 : 0), 0.02]}
              rotation={[0, 0, cx * -1.4]}
            >
              <coneGeometry args={[0.06, idx === 1 ? 0.34 : 0.24, 5]} />
              <meshStandardMaterial
                color="#BAE6FD"
                emissive="#0284C7"
                emissiveIntensity={0.65}
                roughness={0.15}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Subtle Frozen Magic Ground Ring */}
      <mesh
        ref={auraRingRef}
        position={[0, 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.85, 1.05, 24]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={0.9}
          transparent
          opacity={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
