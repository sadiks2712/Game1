'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  COLLECTIBLE_POOL_SIZE,
  OBSTACLE_POOL_SIZE,
  type SantaGameEngine,
} from '@/lib/engine/gameEngine';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';

interface WorldObjectsProps {
  engine: SantaGameEngine;
}

const BURST_POOL_SIZE = 8;

interface BurstSlot {
  active: boolean;
  age: number;
  x: number;
  y: number;
  z: number;
  color: string;
}

export function WorldObjects({ engine }: WorldObjectsProps) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const obstacleRefs = useRef<Array<THREE.Group | null>>([]);
  const collectibleRefs = useRef<Array<THREE.Group | null>>([]);
  const burstGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const lastBurstIdRef = useRef(0);

  const burstSlotsRef = useRef<BurstSlot[]>(
    Array.from({ length: BURST_POOL_SIZE }, () => ({
      active: false,
      age: 0,
      x: 0,
      y: 0,
      z: 0,
      color: '#F5B82E',
    }))
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Obstacles
    for (let i = 0; i < OBSTACLE_POOL_SIZE; i++) {
      const group = obstacleRefs.current[i];
      const obs = engine.obstacles[i];
      if (!group || !obs) continue;

      if (!obs.active) {
        group.visible = false;
        continue;
      }

      group.visible = true;
      group.position.set(obs.x, 0, obs.z);

      for (const child of group.children) {
        child.visible = child.name === obs.kind;
        if (!child.visible) continue;

        if (obs.kind === 'moving_hazard') {
          child.rotation.y += dt * 5.2;
          child.rotation.z = Math.sin(t * 6 + i) * 0.25;
        } else if (obs.kind === 'snowman') {
          child.rotation.z = Math.sin(t * 3 + i) * 0.06;
        } else if (obs.kind === 'tree') {
          child.rotation.y = Math.sin(t * 1.8 + i) * 0.08;
        }
      }
    }

    // 2. Collectibles
    for (let i = 0; i < COLLECTIBLE_POOL_SIZE; i++) {
      const group = collectibleRefs.current[i];
      const col = engine.collectibles[i];
      if (!group || !col) continue;

      if (!col.active) {
        group.visible = false;
        continue;
      }

      group.visible = true;
      const bob = Math.sin(t * 4.2 + i * 0.9) * 0.16;
      group.position.set(col.x, col.y + bob, col.z);
      group.rotation.y += dt * 2.8;

      for (const child of group.children) {
        child.visible = child.name === col.kind;
      }
    }

    // 3. Collect Particle Bursts
    if (
      engine.recentBurst &&
      engine.recentBurst.id !== lastBurstIdRef.current
    ) {
      lastBurstIdRef.current = engine.recentBurst.id;
      const slot = burstSlotsRef.current.find((b) => !b.active) ?? burstSlotsRef.current[0];
      slot.active = true;
      slot.age = 0;
      slot.x = engine.recentBurst.x;
      slot.y = engine.recentBurst.y;
      slot.z = engine.recentBurst.z;
      slot.color = engine.recentBurst.color;
    }

    for (let i = 0; i < BURST_POOL_SIZE; i++) {
      const bSlot = burstSlotsRef.current[i];
      const bGroup = burstGroupRefs.current[i];
      if (!bGroup) continue;

      if (!bSlot.active) {
        bGroup.visible = false;
        continue;
      }

      bSlot.age += dt;
      if (bSlot.age >= 0.45) {
        bSlot.active = false;
        bGroup.visible = false;
        continue;
      }

      bGroup.visible = true;
      const progress = bSlot.age / 0.45;
      bGroup.position.set(bSlot.x, bSlot.y + progress * 0.7, bSlot.z);
      bGroup.scale.setScalar(1 + progress * 1.4);
      bGroup.rotation.y += dt * 6;
      for (const child of bGroup.children) {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.color.set(bSlot.color);
        mat.emissive.set(bSlot.color);
        mat.opacity = 1 - progress;
      }
    }
  });

  return (
    <group>
      {/* Pooled Obstacles */}
      {Array.from({ length: OBSTACLE_POOL_SIZE }).map((_, idx) => (
        <group
          key={`obs-${idx}`}
          ref={(el) => {
            obstacleRefs.current[idx] = el;
          }}
          visible={false}
        >
          {/* 1. Snowman (AVOID) */}
          <group name="snowman" visible={false}>
            <mesh position={[0, 0.56, 0]} castShadow>
              <sphereGeometry args={[0.58, 12, 12]} />
              <meshStandardMaterial
                map={textures.snowAlbedo}
                color="#F8FAFC"
                roughness={0.88}
              />
            </mesh>
            <mesh position={[0, 1.32, 0]} castShadow>
              <sphereGeometry args={[0.42, 12, 12]} />
              <meshStandardMaterial
                map={textures.snowAlbedo}
                color="#F8FAFC"
                roughness={0.88}
              />
            </mesh>
            <mesh position={[0, 1.88, 0]} castShadow>
              <sphereGeometry args={[0.3, 12, 12]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
              <cylinderGeometry args={[0.35, 0.35, 0.14, 10]} />
              <meshStandardMaterial color="#C81E2B" roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.88, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.07, 0.3, 8]} />
              <meshStandardMaterial color="#F97316" roughness={0.5} />
            </mesh>
            <mesh position={[0, 2.24, 0]}>
              <cylinderGeometry args={[0.24, 0.26, 0.36, 10]} />
              <meshStandardMaterial color="#0F172A" roughness={0.5} />
            </mesh>
            <mesh position={[0, 2.1, 0]}>
              <cylinderGeometry args={[0.27, 0.27, 0.06, 10]} />
              <meshStandardMaterial color="#F5B82E" metalness={0.6} />
            </mesh>
          </group>

          {/* 2. Christmas Tree (AVOID) */}
          <group name="tree" visible={false}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.28, 0.7, 8]} />
              <meshStandardMaterial color="#5C3317" roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.15, 0]} castShadow>
              <coneGeometry args={[1.02, 1.45, 9]} />
              <meshStandardMaterial color="#0F7B4F" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.95, 0]} castShadow>
              <coneGeometry args={[0.75, 1.25, 9]} />
              <meshStandardMaterial color="#15803D" roughness={0.8} />
            </mesh>
            <mesh position={[0, 2.75, 0]}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={1.1}
                metalness={0.6}
              />
            </mesh>
          </group>

          {/* 3. Ice Block (AVOID) */}
          <group name="ice_block" visible={false}>
            <mesh position={[0, 1.05, 0]} castShadow>
              <boxGeometry args={[1.45, 2.1, 1.2]} />
              <meshStandardMaterial
                map={textures.iceCrystal}
                color="#7DD3FC"
                emissive="#0284C7"
                emissiveIntensity={0.42}
                roughness={0.14}
                metalness={0.22}
                transparent
                opacity={0.88}
              />
            </mesh>
            <mesh position={[-0.35, 2.28, 0]} rotation={[0, 0, 0.2]}>
              <coneGeometry args={[0.28, 0.9, 6]} />
              <meshStandardMaterial color="#BAE6FD" roughness={0.18} />
            </mesh>
            <mesh position={[0.32, 2.38, 0]} rotation={[0, 0, -0.15]}>
              <coneGeometry args={[0.26, 1.0, 6]} />
              <meshStandardMaterial color="#BAE6FD" roughness={0.18} />
            </mesh>
          </group>

          {/* 4. Wooden Barrier (JUMP OVER) */}
          <group name="wood_barrier" visible={false}>
            <mesh position={[-0.82, 0.42, 0]} castShadow>
              <boxGeometry args={[0.2, 0.84, 0.26]} />
              <meshStandardMaterial color="#5C3317" roughness={0.8} />
            </mesh>
            <mesh position={[0.82, 0.42, 0]} castShadow>
              <boxGeometry args={[0.2, 0.84, 0.26]} />
              <meshStandardMaterial color="#5C3317" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.62, 0]} castShadow>
              <boxGeometry args={[1.88, 0.36, 0.24]} />
              <meshStandardMaterial map={textures.candyStripe} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.82, 0]}>
              <boxGeometry args={[1.92, 0.09, 0.28]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={0.9}
                metalness={0.5}
              />
            </mesh>
          </group>

          {/* 5. Frost Arch (SLIDE UNDER) */}
          <group name="frost_arch" visible={false}>
            <mesh position={[-1.08, 1.38, 0]} castShadow>
              <boxGeometry args={[0.26, 2.76, 0.34]} />
              <meshStandardMaterial map={textures.castleStone} color="#1E3A8A" />
            </mesh>
            <mesh position={[1.08, 1.38, 0]} castShadow>
              <boxGeometry args={[0.26, 2.76, 0.34]} />
              <meshStandardMaterial map={textures.castleStone} color="#1E3A8A" />
            </mesh>
            <mesh position={[0, 2.15, 0]} castShadow>
              <boxGeometry args={[2.42, 1.08, 0.44]} />
              <meshStandardMaterial
                map={textures.iceCrystal}
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.55}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <boxGeometry args={[2.3, 0.14, 0.48]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={1.0}
              />
            </mesh>
          </group>

          {/* 6. Moving Hazard (AVOID) */}
          <group name="moving_hazard" visible={false}>
            <mesh position={[0, 0.92, 0]} castShadow>
              <octahedronGeometry args={[0.78, 0]} />
              <meshStandardMaterial
                map={textures.candyStripe}
                color="#E11D48"
                emissive="#BE123C"
                emissiveIntensity={0.65}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.94, 0.11, 8, 18]} />
              <meshStandardMaterial
                color="#7DD3FC"
                emissive="#38BDF8"
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Pooled Collectibles */}
      {Array.from({ length: COLLECTIBLE_POOL_SIZE }).map((_, idx) => (
        <group
          key={`col-${idx}`}
          ref={(el) => {
            collectibleRefs.current[idx] = el;
          }}
          visible={false}
        >
          {/* Coin */}
          <group name="coin" visible={false}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.44, 0.44, 0.12, 16]} />
              <meshStandardMaterial
                map={textures.goldBrushed}
                color="#F5B82E"
                emissive="#D97706"
                emissiveIntensity={0.65}
                metalness={0.82}
                roughness={0.18}
              />
            </mesh>
          </group>

          {/* Gift Box */}
          <group name="gift" visible={false}>
            <mesh castShadow>
              <boxGeometry args={[0.8, 0.8, 0.8]} />
              <meshStandardMaterial
                map={textures.velvetRed}
                color="#C81E2B"
                emissive="#991B1B"
                emissiveIntensity={0.4}
                roughness={0.45}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.85, 0.18, 0.85]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={0.55}
                metalness={0.65}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.18, 0.85, 0.85]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={0.55}
                metalness={0.65}
              />
            </mesh>
          </group>

          {/* Mystery Box */}
          <group name="mystery" visible={false}>
            <mesh>
              <boxGeometry args={[0.88, 0.88, 0.88]} />
              <meshStandardMaterial
                color="#7C3AED"
                emissive="#6D28D9"
                emissiveIntensity={0.9}
                roughness={0.22}
                metalness={0.25}
              />
            </mesh>
            <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
              <torusGeometry args={[0.76, 0.065, 8, 18]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={1.1}
              />
            </mesh>
          </group>

          {/* Magical Fragment */}
          <group name="fragment" visible={false}>
            <mesh>
              <octahedronGeometry args={[0.65, 0]} />
              <meshStandardMaterial
                map={textures.iceCrystal}
                color="#7DD3FC"
                emissive="#38BDF8"
                emissiveIntensity={1.25}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Pooled Collection Particle Bursts */}
      {Array.from({ length: BURST_POOL_SIZE }).map((_, idx) => (
        <group
          key={`burst-${idx}`}
          ref={(el) => {
            burstGroupRefs.current[idx] = el;
          }}
          visible={false}
        >
          {[0, 1, 2, 3, 4, 5].map((p) => {
            const ang = (p / 6) * Math.PI * 2;
            return (
              <mesh
                key={p}
                position={[Math.cos(ang) * 0.55, (p % 2) * 0.22, Math.sin(ang) * 0.55]}
              >
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color="#F5B82E"
                  emissive="#F5B82E"
                  emissiveIntensity={1.2}
                  transparent
                  opacity={1}
                />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}
