'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  LANE_POSITIONS,
  SEGMENT_COUNT,
  SEGMENT_LENGTH,
  TRACK_WIDTH,
  WORLD_CONFIGS,
} from '@/config/gameConfig';
import type { SantaGameEngine } from '@/lib/engine/gameEngine';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';
import type { WorldId } from '@/types/game';
import { JackFrostRig } from './models/JackFrostRig';

interface TrackAndSceneryProps {
  engine: SantaGameEngine;
  worldId: WorldId;
}

export function TrackAndScenery({ engine, worldId }: TrackAndSceneryProps) {
  const segmentRefs = useRef<Array<THREE.Group | null>>([]);
  const textures = useMemo(() => getProceduralTextures(), []);
  const worldCfg = WORLD_CONFIGS[worldId];

  useFrame((state) => {
    const totalLength = SEGMENT_COUNT * SEGMENT_LENGTH;
    const baseMod = engine.worldOffset % totalLength;

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = segmentRefs.current[i];
      if (!seg) continue;

      let z = -i * SEGMENT_LENGTH + baseMod;
      if (z > SEGMENT_LENGTH) {
        z -= totalLength;
      }
      seg.position.z = z;
    }

    // Subtle tree wind sway via segment child names if present
    const wind = Math.sin(state.clock.elapsedTime * 1.6) * 0.035;
    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = segmentRefs.current[i];
      if (!seg) continue;
      for (const child of seg.children) {
        if (child.name === 'sway_group') {
          child.rotation.z = wind;
        }
      }
    }
  });

  const trackMap =
    worldId === 4
      ? textures.castleStone
      : worldId === 2
        ? textures.iceCrystal
        : textures.snowAlbedo;

  return (
    <group>
      {/* Textured Snow Ground Plain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -70]} receiveShadow>
        <planeGeometry args={[200, 280]} />
        <meshStandardMaterial
          map={textures.snowAlbedo}
          roughnessMap={textures.snowRoughness}
          color={worldCfg.groundColor}
          roughness={0.92}
        />
      </mesh>

      {/* World 4: Jack Frost looming on distant Shadow Castle spire */}
      {worldId === 4 && (
        <group position={[0, 7.2, -78]}>
          <mesh position={[0, -2.5, 0]}>
            <cylinderGeometry args={[1.6, 2.5, 5.2, 8]} />
            <meshStandardMaterial
              map={textures.castleStone}
              color="#1E293B"
              roughness={0.85}
            />
          </mesh>
          <JackFrostRig
            animState="villain_cast"
            position={[0, 0.1, 0]}
            rotationY={0}
            scale={1.55}
          />
        </group>
      )}

      {Array.from({ length: SEGMENT_COUNT }).map((_, segIdx) => (
        <group
          key={segIdx}
          ref={(el) => {
            segmentRefs.current[segIdx] = el;
          }}
          position={[0, 0, -segIdx * SEGMENT_LENGTH]}
        >
          {/* Main 3-lane track surface with procedural texture */}
          <mesh position={[0, -0.02, -SEGMENT_LENGTH / 2]} receiveShadow>
            <boxGeometry args={[TRACK_WIDTH, 0.1, SEGMENT_LENGTH]} />
            <meshStandardMaterial
              map={trackMap}
              color={worldCfg.trackColor}
              roughness={worldId === 2 ? 0.35 : 0.72}
              metalness={worldId === 2 ? 0.18 : 0.05}
            />
          </mesh>

          {/* Outer Curbs & Glowing Rails */}
          {[-TRACK_WIDTH / 2 - 0.22, TRACK_WIDTH / 2 + 0.22].map((bx) => (
            <group key={bx} position={[bx, 0.14, -SEGMENT_LENGTH / 2]}>
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.32, SEGMENT_LENGTH]} />
                <meshStandardMaterial
                  color={worldId === 4 ? '#1E293B' : '#F8FAFC'}
                  roughness={0.7}
                />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <boxGeometry args={[0.14, 0.08, SEGMENT_LENGTH]} />
                <meshStandardMaterial
                  color={worldCfg.accentColor}
                  emissive={worldCfg.accentColor}
                  emissiveIntensity={0.65}
                  roughness={0.3}
                />
              </mesh>
            </group>
          ))}

          {/* Lane dividers */}
          {[-1.6, 1.6].map((divX) =>
            [4, 12, 20, 28].map((offsetZ) => (
              <mesh key={`${divX}-${offsetZ}`} position={[divX, 0.035, -offsetZ]}>
                <boxGeometry args={[0.14, 0.03, 3.8]} />
                <meshStandardMaterial
                  color={worldCfg.laneLineColor}
                  emissive={worldCfg.laneLineColor}
                  emissiveIntensity={0.5}
                />
              </mesh>
            ))
          )}

          {/* Roadside Festive Street Lamps */}
          {[6, 18, 30].map((lampZ) => (
            <group key={`lamps-${lampZ}`}>
              {[-6.5, 6.5].map((lx) => (
                <group key={lx} position={[lx, 0, -lampZ]}>
                  <mesh position={[0, 1.7, 0]} castShadow>
                    <cylinderGeometry args={[0.09, 0.14, 3.4, 8]} />
                    <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
                  </mesh>
                  <mesh position={[0, 3.5, 0]}>
                    <sphereGeometry args={[0.28, 10, 10]} />
                    <meshStandardMaterial
                      color={worldId === 4 ? '#A78BFA' : worldId === 2 ? '#7DD3FC' : '#FEF08A'}
                      emissive={worldId === 4 ? '#7C3AED' : worldId === 2 ? '#38BDF8' : '#F59E0B'}
                      emissiveIntensity={1.6}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          ))}

          {/* World-Themed Detailed Architecture & Nature */}
          <ScenerySideProps worldId={worldId} segIdx={segIdx} />

          {/* Subtle lane center guides */}
          {LANE_POSITIONS.map((lx) => (
            <mesh key={`marker-${lx}`} position={[lx, 0.03, -18]}>
              <boxGeometry args={[0.08, 0.015, 1.6]} />
              <meshStandardMaterial color="#FFFFFF" opacity={0.16} transparent />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function ScenerySideProps({
  worldId,
  segIdx,
}: {
  worldId: WorldId;
  segIdx: number;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const offsets = [9, 24];

  return (
    <>
      {offsets.map((zPos, i) => {
        const side = (segIdx + i) % 2 === 0 ? -1 : 1;
        const houseX = side < 0 ? -10.5 : 10.5;
        const propX = side < 0 ? 10.2 : -10.2;

        if (worldId === 1) {
          // WORLD 1: SNOWY VILLAGE — Timber cottages with chimneys & warm lit windows + swaying pines
          return (
            <group key={zPos}>
              <group position={[houseX, 0, -zPos]}>
                {/* Cottage Body */}
                <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
                  <boxGeometry args={[3.4, 2.7, 3.2]} />
                  <meshStandardMaterial color="#7C2D12" roughness={0.82} />
                </mesh>
                {/* Snow-covered Pitched Roof */}
                <mesh position={[0, 3.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                  <coneGeometry args={[2.8, 1.85, 4]} />
                  <meshStandardMaterial
                    map={textures.snowAlbedo}
                    color="#F8FAFC"
                    roughness={0.88}
                  />
                </mesh>
                {/* Brick Chimney */}
                <mesh position={[0.9, 3.9, -0.6]}>
                  <boxGeometry args={[0.55, 1.3, 0.55]} />
                  <meshStandardMaterial color="#991B1B" roughness={0.85} />
                </mesh>
                {/* Illuminated Windows */}
                <mesh position={[side < 0 ? 1.72 : -1.72, 1.45, -0.55]}>
                  <boxGeometry args={[0.08, 0.78, 0.72]} />
                  <meshStandardMaterial
                    color="#FEF08A"
                    emissive="#F59E0B"
                    emissiveIntensity={1.5}
                  />
                </mesh>
                <mesh position={[side < 0 ? 1.72 : -1.72, 1.45, 0.65]}>
                  <boxGeometry args={[0.08, 0.78, 0.72]} />
                  <meshStandardMaterial
                    color="#FEF08A"
                    emissive="#F59E0B"
                    emissiveIntensity={1.5}
                  />
                </mesh>
              </group>

              {/* Multi-tier Decorated Pine */}
              <group name="sway_group" position={[propX, 0, -zPos]}>
                <mesh position={[0, 0.6, 0]} castShadow>
                  <cylinderGeometry args={[0.26, 0.34, 1.2, 8]} />
                  <meshStandardMaterial color="#5C3317" />
                </mesh>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <coneGeometry args={[1.6, 2.1, 8]} />
                  <meshStandardMaterial color="#0F7B4F" roughness={0.85} />
                </mesh>
                <mesh position={[0, 2.9, 0]} castShadow>
                  <coneGeometry args={[1.15, 1.7, 8]} />
                  <meshStandardMaterial color="#15803D" roughness={0.85} />
                </mesh>
                <mesh position={[0, 3.85, 0]}>
                  <octahedronGeometry args={[0.26, 0]} />
                  <meshStandardMaterial
                    color="#F5B82E"
                    emissive="#F5B82E"
                    emissiveIntensity={1.1}
                  />
                </mesh>
              </group>
            </group>
          );
        }

        if (worldId === 2) {
          // WORLD 2: FROZEN FOREST — Mirror ice lakes, tall frosted evergreens, crystal monoliths
          return (
            <group key={zPos}>
              {/* Frozen Lake Patch */}
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[houseX, -0.02, -zPos]}
                receiveShadow
              >
                <circleGeometry args={[3.4, 20]} />
                <meshStandardMaterial
                  map={textures.iceCrystal}
                  color="#7DD3FC"
                  roughness={0.08}
                  metalness={0.45}
                />
              </mesh>
              {/* Jagged Crystal Spire */}
              <group position={[houseX + (side < 0 ? -1.4 : 1.4), 0, -zPos]}>
                <mesh position={[0, 2.7, 0]} castShadow>
                  <coneGeometry args={[1.25, 5.4, 5]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#7DD3FC"
                    emissive="#0284C7"
                    emissiveIntensity={0.42}
                    roughness={0.18}
                    metalness={0.2}
                  />
                </mesh>
              </group>
              {/* Frosted Tall Pine */}
              <group name="sway_group" position={[propX, 0, -zPos]}>
                <mesh position={[0, 0.7, 0]}>
                  <cylinderGeometry args={[0.26, 0.36, 1.4, 8]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[0, 2.2, 0]} castShadow>
                  <coneGeometry args={[1.7, 3.0, 8]} />
                  <meshStandardMaterial color="#065F46" roughness={0.85} />
                </mesh>
                <mesh position={[0, 3.8, 0]}>
                  <coneGeometry args={[1.1, 2.0, 8]} />
                  <meshStandardMaterial color="#E0F2FE" roughness={0.6} />
                </mesh>
              </group>
            </group>
          );
        }

        if (worldId === 3) {
          // WORLD 3: CANDY KINGDOM — Peppermint candy canes, gingerbread towers, frosted lollipops
          return (
            <group key={zPos}>
              <group position={[houseX, 0, -zPos]}>
                {/* Gingerbread Candy Tower */}
                <mesh position={[0, 1.7, 0]} castShadow>
                  <cylinderGeometry args={[1.45, 1.65, 3.4, 12]} />
                  <meshStandardMaterial color="#9A3412" roughness={0.75} />
                </mesh>
                <mesh position={[0, 3.85, 0]} castShadow>
                  <coneGeometry args={[1.85, 1.6, 12]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
                </mesh>
                <mesh position={[0, 4.75, 0]}>
                  <sphereGeometry args={[0.32, 10, 10]} />
                  <meshStandardMaterial
                    color="#E11D48"
                    emissive="#E11D48"
                    emissiveIntensity={0.6}
                  />
                </mesh>
              </group>
              {/* Giant Peppermint Candy Cane */}
              <group position={[propX, 0, -zPos]}>
                <mesh position={[0, 2.1, 0]} castShadow>
                  <cylinderGeometry args={[0.32, 0.32, 4.2, 10]} />
                  <meshStandardMaterial map={textures.candyStripe} roughness={0.3} />
                </mesh>
                <mesh position={[0, 4.2, 0]}>
                  <torusGeometry args={[0.68, 0.28, 10, 16, Math.PI]} />
                  <meshStandardMaterial map={textures.candyStripe} roughness={0.3} />
                </mesh>
              </group>
            </group>
          );
        }

        // WORLD 4: SHADOW CASTLE — Stone battlements, glowing violet-cyan frost crystals
        return (
          <group key={zPos}>
            <group position={[houseX, 0, -zPos]}>
              <mesh position={[0, 3.1, 0]} castShadow>
                <boxGeometry args={[2.5, 6.2, 2.5]} />
                <meshStandardMaterial
                  map={textures.castleStone}
                  color="#1E293B"
                  roughness={0.85}
                />
              </mesh>
              <mesh position={[0, 6.9, 0]}>
                <coneGeometry args={[1.8, 2.0, 4]} />
                <meshStandardMaterial
                  color="#312E81"
                  emissive="#4F46E5"
                  emissiveIntensity={0.45}
                />
              </mesh>
              <mesh position={[side < 0 ? 1.28 : -1.28, 3.2, 0]}>
                <boxGeometry args={[0.1, 1.2, 0.6]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#38BDF8"
                  emissiveIntensity={1.4}
                />
              </mesh>
            </group>
            <group position={[propX, 0, -zPos]}>
              <mesh position={[0, 2.8, 0]}>
                <octahedronGeometry args={[1.3, 0]} />
                <meshStandardMaterial
                  map={textures.iceCrystal}
                  color="#60A5FA"
                  emissive="#3B82F6"
                  emissiveIntensity={0.75}
                  roughness={0.18}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </>
  );
}