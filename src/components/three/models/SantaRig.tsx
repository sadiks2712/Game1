'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';

export interface SantaRigHandles {
  torso: THREE.Group | null;
  head: THREE.Group | null;
  beard: THREE.Group | null;
  hatTip: THREE.Group | null;
  leftArm: THREE.Group | null;
  rightArm: THREE.Group | null;
}

interface SantaRigProps {
  onMountRefs: (handles: SantaRigHandles) => void;
}

export function SantaRig({ onMountRefs }: SantaRigProps) {
  const textures = useMemo(() => getProceduralTextures(), []);

  const handlesRef = useMemo<SantaRigHandles>(
    () => ({
      torso: null,
      head: null,
      beard: null,
      hatTip: null,
      leftArm: null,
      rightArm: null,
    }),
    []
  );

  const assign =
    <K extends keyof SantaRigHandles>(key: K) =>
    (node: SantaRigHandles[K]) => {
      handlesRef[key] = node;
      onMountRefs(handlesRef);
    };

  return (
    <group position={[0, 0.56, 0.18]}>
      {/* Seated Legs & Leather Boots tucked inside Sleigh */}
      {[-0.2, 0.2].map((lx) => (
        <group key={lx} position={[lx, 0.04, -0.25]}>
          {/* Thigh */}
          <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.12, 0.28, 6, 10]} />
            <meshStandardMaterial map={textures.velvetRed} color="#B91C1C" roughness={0.78} />
          </mesh>
          {/* Boot */}
          <mesh position={[0, -0.1, -0.45]} castShadow>
            <boxGeometry args={[0.19, 0.22, 0.3]} />
            <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.15} />
          </mesh>
        </group>
      ))}

      {/* Pelvis / Lower Fur Coat Hem */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.4, 0.22, 12]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.92} />
      </mesh>

      {/* Articulated Upper Torso */}
      <group ref={assign('torso')} position={[0, 0.18, 0]}>
        {/* Velvet Coat Chest */}
        <mesh position={[0, 0.32, 0]} castShadow>
          <cylinderGeometry args={[0.31, 0.37, 0.62, 14]} />
          <meshStandardMaterial
            map={textures.velvetRed}
            color="#C81E2B"
            roughness={0.75}
          />
        </mesh>

        {/* White Fur Vertical Trim */}
        <mesh position={[0, 0.32, -0.33]}>
          <boxGeometry args={[0.12, 0.58, 0.06]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
        </mesh>

        {/* Leather Belt & Brass Buckle */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.365, 0.375, 0.11, 14]} />
          <meshStandardMaterial color="#1F2937" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.18, -0.37]}>
          <boxGeometry args={[0.17, 0.13, 0.05]} />
          <meshStandardMaterial
            map={textures.goldBrushed}
            color="#F5B82E"
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Fur Collar */}
        <mesh position={[0, 0.63, 0]}>
          <torusGeometry args={[0.24, 0.075, 8, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.92} />
        </mesh>

        {/* Articulated Left Arm & Leather Glove */}
        <group ref={assign('leftArm')} position={[-0.36, 0.54, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.28, 6, 10]} />
            <meshStandardMaterial map={textures.velvetRed} color="#C81E2B" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 0.08, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.44, -0.03]}>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#27272A" roughness={0.42} />
          </mesh>
        </group>

        {/* Articulated Right Arm & Leather Glove */}
        <group ref={assign('rightArm')} position={[0.36, 0.54, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.28, 6, 10]} />
            <meshStandardMaterial map={textures.velvetRed} color="#C81E2B" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 0.08, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.44, -0.03]}>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#27272A" roughness={0.42} />
          </mesh>
        </group>

        {/* Sculpted Head & Facial Structure */}
        <group ref={assign('head')} position={[0, 0.82, 0]}>
          {/* Natural Head Sphere */}
          <mesh castShadow>
            <sphereGeometry args={[0.22, 16, 14]} />
            <meshStandardMaterial color="#F3C39B" roughness={0.62} />
          </mesh>

          {/* Rosy Cheeks */}
          {[-0.1, 0.1].map((cx) => (
            <mesh key={cx} position={[cx, -0.02, -0.19]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#F87171" roughness={0.7} />
            </mesh>
          ))}

          {/* Sculpted Nose */}
          <mesh position={[0, 0.01, -0.22]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#E89E78" roughness={0.55} />
          </mesh>

          {/* Eyes & Brows */}
          {[-0.075, 0.075].map((ex) => (
            <group key={ex} position={[ex, 0.055, -0.195]}>
              <mesh>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshStandardMaterial color="#1E293B" roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.038, 0.005]}>
                <boxGeometry args={[0.055, 0.018, 0.02]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
              </mesh>
            </group>
          ))}

          {/* Hair around temples */}
          <mesh position={[0, 0.06, 0.04]}>
            <sphereGeometry args={[0.222, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.88} />
          </mesh>

          {/* Layered Beard & Mustache */}
          <group ref={assign('beard')} position={[0, -0.07, -0.15]}>
            {/* Mustache */}
            {[-0.055, 0.055].map((mx) => (
              <mesh
                key={mx}
                position={[mx, 0.035, -0.07]}
                rotation={[0, 0, mx < 0 ? 0.22 : -0.22]}
              >
                <capsuleGeometry args={[0.03, 0.07, 4, 8]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
              </mesh>
            ))}
            {/* Flowing Beard Tiers */}
            <mesh position={[0, -0.05, -0.03]} castShadow>
              <coneGeometry args={[0.19, 0.28, 12]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.16, -0.01]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.17, 0.24, 12]} />
              <meshStandardMaterial color="#F1F5F9" roughness={0.92} />
            </mesh>
          </group>

          {/* Fur Hat Brim */}
          <mesh position={[0, 0.17, 0.01]} rotation={[-0.12, 0, 0]}>
            <torusGeometry args={[0.21, 0.062, 8, 18]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.92} />
          </mesh>

          {/* Articulated Hat Tip & Pom-Pom */}
          <group ref={assign('hatTip')} position={[0, 0.2, 0.02]}>
            <mesh position={[0, 0.16, 0.04]} rotation={[-0.25, 0, 0]} castShadow>
              <coneGeometry args={[0.19, 0.38, 12]} />
              <meshStandardMaterial map={textures.velvetRed} color="#C81E2B" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.33, 0.1]}>
              <sphereGeometry args={[0.068, 10, 10]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
