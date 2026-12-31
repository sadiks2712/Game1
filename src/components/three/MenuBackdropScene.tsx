'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';
import { JackFrostRig } from './models/JackFrostRig';
import { SantaRig, type SantaRigHandles } from './models/SantaRig';
import { SantaSleigh } from './models/SantaSleigh';

export function MenuBackdropScene() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const treeStarRef = useRef<THREE.Mesh>(null);
  const santaGroupRef = useRef<THREE.Group>(null);
  const santaHandlesRef = useRef<SantaRigHandles | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (treeStarRef.current) {
      treeStarRef.current.rotation.y += delta * 1.1;
      treeStarRef.current.position.y = 5.15 + Math.sin(t * 2.2) * 0.1;
    }
    if (santaGroupRef.current) {
      santaGroupRef.current.position.y = Math.sin(t * 1.6) * 0.05;
    }
    const rig = santaHandlesRef.current;
    if (rig) {
      if (rig.torso) rig.torso.rotation.x = Math.sin(t * 2.0) * 0.03;
      if (rig.head) rig.head.rotation.y = -0.25 + Math.sin(t * 1.1) * 0.08;
      if (rig.leftArm) rig.leftArm.rotation.x = -0.35 + Math.sin(t * 2.2) * 0.05;
      if (rig.rightArm) rig.rightArm.rotation.x = -0.35 - Math.sin(t * 2.2) * 0.05;
    }
  });

  return (
    <group>
      {/* Textured Snowy Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <circleGeometry args={[34, 48]} />
        <meshStandardMaterial
          map={textures.snowAlbedo}
          roughnessMap={textures.snowRoughness}
          color="#E2EDF8"
          roughness={0.85}
        />
      </mesh>

      {/* Center Grand Decorated Pine Tree */}
      <group position={[0.4, 0, -5.2]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.52, 1.4, 10]} />
          <meshStandardMaterial color="#5C3317" roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.0, 0]} castShadow>
          <coneGeometry args={[2.2, 2.4, 10]} />
          <meshStandardMaterial color="#0F7B4F" roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.25, 0]} castShadow>
          <coneGeometry args={[1.65, 2.0, 10]} />
          <meshStandardMaterial color="#15803D" roughness={0.82} />
        </mesh>
        <mesh position={[0, 4.3, 0]} castShadow>
          <coneGeometry args={[1.05, 1.5, 10]} />
          <meshStandardMaterial color="#166534" roughness={0.82} />
        </mesh>
        <mesh ref={treeStarRef} position={[0, 5.15, 0]}>
          <octahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial
            color="#F5B82E"
            emissive="#F5B82E"
            emissiveIntensity={1.4}
            metalness={0.6}
          />
        </mesh>
        {/* Warm Tree Ornaments */}
        {[
          [-1.1, 1.7, 1.1, '#C81E2B'],
          [1.0, 2.2, 0.9, '#F5B82E'],
          [-0.7, 3.0, 0.9, '#7DD3FC'],
          [0.8, 3.4, 0.7, '#C81E2B'],
        ].map(([ox, oy, oz, col], idx) => (
          <mesh key={idx} position={[ox as number, oy as number, oz as number]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial
              color={col as string}
              emissive={col as string}
              emissiveIntensity={0.6}
              metalness={0.5}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Hero Santa & Sleigh */}
      <group ref={santaGroupRef} position={[-2.6, 0, -1.8]} rotation={[0, 0.45, 0]}>
        <SantaSleigh />
        <SantaRig
          onMountRefs={(handles) => {
            santaHandlesRef.current = handles;
          }}
        />
      </group>

      {/* Antagonist Jack Frost on Icy Dais */}
      <group position={[3.3, 0, -3.2]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[1.2, 1.45, 0.4, 8]} />
          <meshStandardMaterial
            map={textures.iceCrystal}
            color="#7DD3FC"
            emissive="#0369A1"
            emissiveIntensity={0.35}
            roughness={0.2}
          />
        </mesh>
        <JackFrostRig
          animState="villain_idle"
          position={[0, 0.4, 0]}
          rotationY={-0.45}
          scale={1.08}
        />
      </group>

      {/* Warm Village Street Lanterns */}
      {[-4.8, 5.2].map((lx) => (
        <group key={lx} position={[lx, 0, -4.5]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 3.6, 8]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 3.7, 0]}>
            <sphereGeometry args={[0.28, 10, 10]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F59E0B"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}