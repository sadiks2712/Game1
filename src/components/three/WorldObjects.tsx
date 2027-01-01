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
import type { WorldId } from '@/types/game';

interface WorldObjectsProps {
  engine: SantaGameEngine;
  worldId: WorldId;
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

export function WorldObjects({ engine, worldId }: WorldObjectsProps) {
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
          if (worldId === 3) {
            child.rotation.z += dt * 4.5;
          } else {
            child.rotation.y += dt * 5.2;
            child.rotation.z = Math.sin(t * 6 + i) * 0.22;
          }
        } else if (obs.kind === 'snowman' && worldId !== 3 && worldId !== 4) {
          child.rotation.z = Math.sin(t * 3 + i) * 0.06;
        } else if (obs.kind === 'tree' && worldId <= 2) {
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
      const bob = Math.sin(t * 4.2 + i * 0.9) * 0.14;
      group.position.set(col.x, col.y + bob, col.z);
      group.rotation.y += dt * 2.6;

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
      const slot =
        burstSlotsRef.current.find((b) => !b.active) ?? burstSlotsRef.current[0];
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
      {/* Pooled Obstacles (themed dynamically per worldId) */}
      {Array.from({ length: OBSTACLE_POOL_SIZE }).map((_, idx) => (
        <group
          key={`obs-${idx}`}
          ref={(el) => {
            obstacleRefs.current[idx] = el;
          }}
          visible={false}
        >
          {/* 1. AVOID: Snowman (W1/W2) | Peppermint Disc (W3) | Crimson Crystal (W4) */}
          <group name="snowman" visible={false}>
            {worldId === 3 ? (
              <group position={[0, 1.0, 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.98, 0.98, 0.36, 22]} />
                  <meshStandardMaterial map={textures.candyStripe} roughness={0.28} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.98, 0.1, 8, 22]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
                </mesh>
              </group>
            ) : worldId === 4 ? (
              <group>
                <mesh position={[0, 1.1, 0]} castShadow>
                  <coneGeometry args={[0.62, 2.2, 5]} />
                  <meshStandardMaterial
                    color="#EF4444"
                    emissive="#DC2626"
                    emissiveIntensity={1.15}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[-0.42, 0.72, 0.18]} rotation={[0.15, 0, 0.32]}>
                  <coneGeometry args={[0.36, 1.4, 5]} />
                  <meshStandardMaterial
                    color="#F87171"
                    emissive="#B91C1C"
                    emissiveIntensity={1.0}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.56, 0]} castShadow>
                  <sphereGeometry args={[0.58, 12, 12]} />
                  <meshStandardMaterial
                    map={textures.snowAlbedo}
                    color={worldId === 2 ? '#E0F2FE' : '#F8FAFC'}
                    roughness={0.88}
                  />
                </mesh>
                <mesh position={[0, 1.32, 0]} castShadow>
                  <sphereGeometry args={[0.42, 12, 12]} />
                  <meshStandardMaterial
                    map={textures.snowAlbedo}
                    color={worldId === 2 ? '#E0F2FE' : '#F8FAFC'}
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
            )}
          </group>

          {/* 2. AVOID: Decorated Tree (W1/W2) | Chocolate Tower (W3) | Gothic Stone Pillar (W4) */}
          <group name="tree" visible={false}>
            {worldId === 3 ? (
              <group>
                <mesh position={[0, 0.7, 0]} castShadow>
                  <boxGeometry args={[1.45, 1.4, 1.2]} />
                  <meshStandardMaterial map={textures.chocolateBar} roughness={0.35} />
                </mesh>
                <mesh position={[0, 1.65, 0]} castShadow>
                  <boxGeometry args={[1.05, 0.85, 0.95]} />
                  <meshStandardMaterial map={textures.chocolateBar} roughness={0.35} />
                </mesh>
              </group>
            ) : worldId === 4 ? (
              <group>
                <mesh position={[0, 1.15, 0]} castShadow>
                  <boxGeometry args={[1.45, 2.3, 1.35]} />
                  <meshStandardMaterial
                    map={textures.castleStone}
                    color="#334155"
                    roughness={0.85}
                  />
                </mesh>
                <mesh position={[0, 2.35, 0]}>
                  <boxGeometry args={[1.55, 0.22, 1.45]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.35, 0]} castShadow>
                  <cylinderGeometry args={[0.22, 0.28, 0.7, 8]} />
                  <meshStandardMaterial color="#5C3317" roughness={0.9} />
                </mesh>
                <mesh position={[0, 1.15, 0]} castShadow>
                  <coneGeometry args={[1.02, 1.45, 9]} />
                  <meshStandardMaterial
                    color={worldId === 2 ? '#065F46' : '#0F7B4F'}
                    roughness={0.8}
                  />
                </mesh>
                <mesh position={[0, 1.95, 0]} castShadow>
                  <coneGeometry args={[0.75, 1.25, 9]} />
                  <meshStandardMaterial
                    color={worldId === 2 ? '#BAE6FD' : '#15803D'}
                    roughness={0.7}
                  />
                </mesh>
                <mesh position={[0, 2.75, 0]}>
                  <octahedronGeometry args={[0.26, 0]} />
                  <meshStandardMaterial
                    color={worldId === 2 ? '#38BDF8' : '#F5B82E'}
                    emissive={worldId === 2 ? '#0EA5E9' : '#F5B82E'}
                    emissiveIntensity={1.2}
                    metalness={0.6}
                  />
                </mesh>
              </group>
            )}
          </group>

          {/* 3. AVOID: Ice Block (W1/W2) | Chocolate Blocks (W3) | Gothic Stone Block (W4) */}
          <group name="ice_block" visible={false}>
            {worldId === 3 ? (
              <group>
                <mesh position={[0, 0.65, 0]} castShadow>
                  <boxGeometry args={[1.5, 1.3, 1.2]} />
                  <meshStandardMaterial map={textures.chocolateBar} roughness={0.35} />
                </mesh>
                <mesh position={[0, 1.55, 0]} castShadow>
                  <boxGeometry args={[1.2, 0.75, 1.0]} />
                  <meshStandardMaterial map={textures.chocolateBar} roughness={0.35} />
                </mesh>
              </group>
            ) : worldId === 4 ? (
              <group>
                <mesh position={[0, 0.9, 0]} castShadow>
                  <boxGeometry args={[1.5, 1.8, 1.3]} />
                  <meshStandardMaterial
                    map={textures.castleStone}
                    color="#475569"
                    roughness={0.82}
                  />
                </mesh>
                <mesh position={[0, 1.85, 0]}>
                  <boxGeometry args={[1.56, 0.16, 1.36]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.85} />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 1.0, 0]} castShadow>
                  <boxGeometry args={[1.48, 2.0, 1.24]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#7DD3FC"
                    emissive="#0284C7"
                    emissiveIntensity={0.55}
                    roughness={0.12}
                    metalness={0.25}
                    transparent
                    opacity={0.88}
                  />
                </mesh>
                <mesh position={[-0.35, 2.2, 0]} rotation={[0, 0, 0.2]}>
                  <coneGeometry args={[0.26, 0.82, 6]} />
                  <meshStandardMaterial color="#BAE6FD" roughness={0.18} />
                </mesh>
                <mesh position={[0.32, 2.3, 0]} rotation={[0, 0, -0.15]}>
                  <coneGeometry args={[0.24, 0.92, 6]} />
                  <meshStandardMaterial color="#BAE6FD" roughness={0.18} />
                </mesh>
              </group>
            )}
          </group>

          {/* 4. JUMP OVER: Red-White Barrier (W1) | Ice Wall (W2) | Peppermint Hurdle (W3) | Red Spike Trap (W4) */}
          <group name="wood_barrier" visible={false}>
            {worldId === 2 ? (
              <group>
                <mesh position={[0, 0.48, 0]} castShadow>
                  <boxGeometry args={[1.95, 0.88, 0.34]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#7DD3FC"
                    emissive="#0EA5E9"
                    emissiveIntensity={0.85}
                    transparent
                    opacity={0.82}
                  />
                </mesh>
              </group>
            ) : worldId === 4 ? (
              <group>
                {/* Metal Base Plate with Glowing Red Rim */}
                <mesh position={[0, 0.14, 0]} castShadow>
                  <boxGeometry args={[2.0, 0.24, 1.35]} />
                  <meshStandardMaterial
                    map={textures.castleStone}
                    color="#1E1B38"
                    roughness={0.7}
                  />
                </mesh>
                <mesh position={[0, 0.06, 0]}>
                  <boxGeometry args={[2.08, 0.08, 1.42]} />
                  <meshStandardMaterial
                    color="#EF4444"
                    emissive="#DC2626"
                    emissiveIntensity={1.5}
                  />
                </mesh>
                {/* Red-Tipped Spikes */}
                {[-0.65, -0.22, 0.22, 0.65].map((sx) =>
                  [-0.3, 0.3].map((sz) => (
                    <mesh key={`${sx}-${sz}`} position={[sx, 0.56, sz]} castShadow>
                      <coneGeometry args={[0.14, 0.68, 6]} />
                      <meshStandardMaterial
                        color="#FCA5A5"
                        emissive="#DC2626"
                        emissiveIntensity={0.9}
                        metalness={0.65}
                        roughness={0.25}
                      />
                    </mesh>
                  ))
                )}
              </group>
            ) : (
              <group>
                <mesh position={[-0.82, 0.42, 0]} castShadow>
                  <boxGeometry args={[0.2, 0.84, 0.26]} />
                  <meshStandardMaterial color="#5C3317" roughness={0.8} />
                </mesh>
                <mesh position={[0.82, 0.42, 0]} castShadow>
                  <boxGeometry args={[0.2, 0.84, 0.26]} />
                  <meshStandardMaterial color="#5C3317" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0.62, 0]} castShadow>
                  <boxGeometry args={[1.92, 0.38, 0.24]} />
                  <meshStandardMaterial map={textures.candyStripe} roughness={0.42} />
                </mesh>
                <mesh position={[0, 0.84, 0]}>
                  <boxGeometry args={[1.96, 0.08, 0.28]} />
                  <meshStandardMaterial
                    color="#F5B82E"
                    emissive="#F5B82E"
                    emissiveIntensity={0.75}
                    metalness={0.5}
                  />
                </mesh>
              </group>
            )}
          </group>

          {/* 5. SLIDE UNDER: Village Arch (W1) | Semicircular Frost Arch (W2) | Candy Arch (W3) | Gothic Gate (W4) */}
          <group name="frost_arch" visible={false}>
            {worldId === 2 ? (
              <group>
                <mesh position={[0, 1.45, 0]}>
                  <torusGeometry args={[1.15, 0.28, 10, 22, Math.PI]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#BAE6FD"
                    emissive="#06B6D4"
                    emissiveIntensity={1.0}
                    transparent
                    opacity={0.88}
                  />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[-1.08, 1.38, 0]} castShadow>
                  <boxGeometry args={[0.26, 2.76, 0.34]} />
                  <meshStandardMaterial
                    map={worldId === 3 ? textures.candyStripe : textures.castleStone}
                    color={worldId === 1 ? '#7C2D12' : '#FFFFFF'}
                  />
                </mesh>
                <mesh position={[1.08, 1.38, 0]} castShadow>
                  <boxGeometry args={[0.26, 2.76, 0.34]} />
                  <meshStandardMaterial
                    map={worldId === 3 ? textures.candyStripe : textures.castleStone}
                    color={worldId === 1 ? '#7C2D12' : '#FFFFFF'}
                  />
                </mesh>
                <mesh position={[0, 2.15, 0]} castShadow>
                  <boxGeometry args={[2.42, 1.08, 0.44]} />
                  <meshStandardMaterial
                    map={worldId === 4 ? textures.castleStone : textures.iceCrystal}
                    color={
                      worldId === 3
                        ? '#F472B6'
                        : worldId === 4
                          ? '#312E81'
                          : '#38BDF8'
                    }
                    emissive={
                      worldId === 3
                        ? '#DB2777'
                        : worldId === 4
                          ? '#7E22CE'
                          : '#0284C7'
                    }
                    emissiveIntensity={0.55}
                    roughness={0.22}
                  />
                </mesh>
                <mesh position={[0, 1.5, 0]}>
                  <boxGeometry args={[2.3, 0.14, 0.48]} />
                  <meshStandardMaterial
                    color="#F5B82E"
                    emissive="#F5B82E"
                    emissiveIntensity={0.95}
                  />
                </mesh>
              </group>
            )}
          </group>

          {/* 6. MOVING HAZARD: Spinning Peppermint Wheel (W3) | Fiery Blade Orb (W1/W2/W4) */}
          <group name="moving_hazard" visible={false}>
            {worldId === 3 ? (
              <group position={[0, 0.96, 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.92, 0.92, 0.36, 22]} />
                  <meshStandardMaterial map={textures.candyStripe} roughness={0.28} />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.92, 0]} castShadow>
                  <octahedronGeometry args={[0.78, 0]} />
                  <meshStandardMaterial
                    color={worldId === 4 ? '#EF4444' : '#E11D48'}
                    emissive={worldId === 4 ? '#DC2626' : '#BE123C'}
                    emissiveIntensity={0.95}
                    roughness={0.25}
                  />
                </mesh>
                <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.94, 0.11, 8, 18]} />
                  <meshStandardMaterial
                    color={worldId === 4 ? '#F97316' : '#7DD3FC'}
                    emissive={worldId === 4 ? '#EA580C' : '#38BDF8'}
                    emissiveIntensity={0.95}
                  />
                </mesh>
              </group>
            )}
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
          {/* Golden Coin */}
          <group name="coin" visible={false}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.45, 0.45, 0.12, 18]} />
              <meshStandardMaterial
                map={textures.goldBrushed}
                color="#FDE047"
                emissive="#D97706"
                emissiveIntensity={0.8}
                metalness={0.82}
                roughness={0.18}
              />
            </mesh>
          </group>

          {/* World-Themed Gift / Crystal / Candy Collectible */}
          <group name="gift" visible={false}>
            {worldId === 2 ? (
              <group>
                <mesh>
                  <octahedronGeometry args={[0.62, 0]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#7DD3FC"
                    emissive="#0EA5E9"
                    emissiveIntensity={1.2}
                    roughness={0.14}
                  />
                </mesh>
              </group>
            ) : worldId === 3 ? (
              <group>
                <mesh rotation={[0, 0, Math.PI / 4]}>
                  <cylinderGeometry args={[0.44, 0.44, 0.3, 16]} />
                  <meshStandardMaterial
                    map={textures.lollipopSwirl}
                    emissive="#EC4899"
                    emissiveIntensity={0.35}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            ) : worldId === 4 ? (
              <group>
                <mesh>
                  <octahedronGeometry args={[0.62, 0]} />
                  <meshStandardMaterial
                    color="#F87171"
                    emissive="#DC2626"
                    emissiveIntensity={1.25}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh castShadow>
                  <boxGeometry args={[0.8, 0.8, 0.8]} />
                  <meshStandardMaterial
                    map={textures.velvetRed}
                    color="#C81E2B"
                    emissive="#991B1B"
                    emissiveIntensity={0.45}
                    roughness={0.45}
                  />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.85, 0.18, 0.85]} />
                  <meshStandardMaterial
                    color="#F5B82E"
                    emissive="#F5B82E"
                    emissiveIntensity={0.65}
                    metalness={0.65}
                  />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.18, 0.85, 0.85]} />
                  <meshStandardMaterial
                    color="#F5B82E"
                    emissive="#F5B82E"
                    emissiveIntensity={0.65}
                    metalness={0.65}
                  />
                </mesh>
              </group>
            )}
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
                position={[
                  Math.cos(ang) * 0.55,
                  (p % 2) * 0.22,
                  Math.sin(ang) * 0.55,
                ]}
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
