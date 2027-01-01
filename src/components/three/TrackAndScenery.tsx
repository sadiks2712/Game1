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
import { WorldHorizonBackdrop } from './WorldHorizonBackdrop';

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

    // Subtle tree wind sway & torch flame flicker
    const t = state.clock.elapsedTime;
    const wind = Math.sin(t * 1.6) * 0.032;
    const flicker = 1 + Math.sin(t * 13) * 0.14;
    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = segmentRefs.current[i];
      if (!seg) continue;
      seg.traverse((obj) => {
        if (obj.name === 'sway_group') {
          obj.rotation.z = wind;
        } else if (obj.name === 'torch_group') {
          obj.scale.set(1, flicker, 1);
        }
      });
    }
  });

  const roadMap =
    worldId === 1
      ? textures.roadVillage
      : worldId === 2
        ? textures.roadIce
        : worldId === 3
          ? textures.roadCandy
          : textures.roadShadow;

  return (
    <group>
      {/* Distant Horizon Vista (Mountains, Moon, Aurora, Candy/Shadow Castle) */}
      <WorldHorizonBackdrop worldId={worldId} />

      {/* Ground Snow/Terrain Plain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -78]} receiveShadow>
        <planeGeometry args={[220, 300]} />
        <meshStandardMaterial
          map={textures.snowAlbedo}
          roughnessMap={textures.snowRoughness}
          color={worldCfg.groundColor}
          roughness={0.9}
        />
      </mesh>

      {Array.from({ length: SEGMENT_COUNT }).map((_, segIdx) => (
        <group
          key={segIdx}
          ref={(el) => {
            segmentRefs.current[segIdx] = el;
          }}
          position={[0, 0, -segIdx * SEGMENT_LENGTH]}
        >
          {/* Main 3-lane Road Surface */}
          <mesh position={[0, -0.02, -SEGMENT_LENGTH / 2]} receiveShadow>
            <boxGeometry args={[TRACK_WIDTH, 0.1, SEGMENT_LENGTH]} />
            <meshStandardMaterial
              map={roadMap}
              color="#FFFFFF"
              roughness={worldId === 2 ? 0.16 : worldId === 3 ? 0.38 : 0.62}
              metalness={worldId === 2 ? 0.32 : worldId === 4 ? 0.18 : 0.08}
            />
          </mesh>

          {/* World-Specific Curbs, Borders & Walls */}
          <RoadBorders worldId={worldId} />

          {/* Glowing 3-Lane Dividers */}
          {[-1.6, 1.6].map((divX) =>
            [3.5, 11, 18.5, 26, 33].map((offsetZ) => (
              <mesh key={`${divX}-${offsetZ}`} position={[divX, 0.036, -offsetZ]}>
                <boxGeometry args={[0.16, 0.03, 3.4]} />
                <meshStandardMaterial
                  color={worldCfg.laneLineColor}
                  emissive={worldCfg.laneLineColor}
                  emissiveIntensity={worldId === 1 ? 0.75 : 1.0}
                />
              </mesh>
            ))
          )}

          {/* Subtle lane center guides */}
          {LANE_POSITIONS.map((lx) => (
            <mesh key={`marker-${lx}`} position={[lx, 0.03, -18]}>
              <boxGeometry args={[0.08, 0.015, 1.6]} />
              <meshStandardMaterial color="#FFFFFF" opacity={0.14} transparent />
            </mesh>
          ))}

          {/* High Overhead Decorative Arches (Worlds 2 & 3 every 2 segments) */}
          {worldId === 2 && segIdx % 2 === 1 && <GrandIceArch />}
          {worldId === 3 && segIdx % 2 === 1 && <GrandCandyArch />}

          {/* Roadside Street Lamps / Lanterns / Fire Torches */}
          <RoadsideLighting worldId={worldId} segIdx={segIdx} />

          {/* Dense World-Themed Architecture & Environment */}
          <ScenerySideProps worldId={worldId} segIdx={segIdx} />
        </group>
      ))}
    </group>
  );
}

function RoadBorders({ worldId }: { worldId: WorldId }) {
  const textures = useMemo(() => getProceduralTextures(), []);

  return (
    <>
      {[-1, 1].map((side) => {
        const edgeX = side * (TRACK_WIDTH / 2 + 0.28);

        if (worldId === 1) {
          // Snow-covered road edges + continuous rustic wooden fence
          return (
            <group key={side}>
              <mesh position={[edgeX, 0.14, -SEGMENT_LENGTH / 2]} receiveShadow>
                <boxGeometry args={[0.72, 0.3, SEGMENT_LENGTH]} />
                <meshStandardMaterial map={textures.snowAlbedo} color="#F8FAFC" roughness={0.88} />
              </mesh>
              <group position={[side * 6.05, 0, 0]}>
                {[3, 9, 15, 21, 27, 33].map((pz) => (
                  <group key={pz} position={[0, 0, -pz]}>
                    <mesh position={[0, 0.6, 0]} castShadow>
                      <boxGeometry args={[0.18, 1.2, 0.18]} />
                      <meshStandardMaterial color="#7C3F1D" roughness={0.85} />
                    </mesh>
                    <mesh position={[0, 1.22, 0]}>
                      <boxGeometry args={[0.24, 0.1, 0.24]} />
                      <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
                    </mesh>
                  </group>
                ))}
                {[0.48, 0.92].map((ry) => (
                  <mesh key={ry} position={[0, ry, -SEGMENT_LENGTH / 2]} castShadow>
                    <boxGeometry args={[0.1, 0.14, SEGMENT_LENGTH]} />
                    <meshStandardMaterial color="#8B4A24" roughness={0.82} />
                  </mesh>
                ))}
              </group>
            </group>
          );
        }

        if (worldId === 2) {
          // Glowing cyan crystalline road curbs + snowy outer bank
          return (
            <group key={side}>
              <mesh position={[edgeX, 0.24, -SEGMENT_LENGTH / 2]}>
                <boxGeometry args={[0.52, 0.48, SEGMENT_LENGTH]} />
                <meshStandardMaterial
                  map={textures.iceCrystal}
                  color="#38BDF8"
                  emissive="#06B6D4"
                  emissiveIntensity={1.15}
                  roughness={0.14}
                />
              </mesh>
              <mesh position={[side * 6.1, 0.18, -SEGMENT_LENGTH / 2]} receiveShadow>
                <boxGeometry args={[0.9, 0.36, SEGMENT_LENGTH]} />
                <meshStandardMaterial map={textures.snowAlbedo} color="#E0F2FE" roughness={0.85} />
              </mesh>
            </group>
          );
        }

        if (worldId === 3) {
          // Candy-cane striped rounded borders + snow banks
          return (
            <group key={side}>
              <mesh
                position={[edgeX, 0.2, -SEGMENT_LENGTH / 2]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.24, 0.24, SEGMENT_LENGTH, 12]} />
                <meshStandardMaterial map={textures.candyStripe} roughness={0.32} />
              </mesh>
              <mesh position={[side * 6.1, 0.16, -SEGMENT_LENGTH / 2]} receiveShadow>
                <boxGeometry args={[0.85, 0.34, SEGMENT_LENGTH]} />
                <meshStandardMaterial color="#FCE7F3" roughness={0.85} />
              </mesh>
            </group>
          );
        }

        // WORLD 4: Gothic stone battlement walls + glowing purple edge strip
        return (
          <group key={side}>
            <mesh position={[edgeX, 0.08, -SEGMENT_LENGTH / 2]}>
              <boxGeometry args={[0.26, 0.16, SEGMENT_LENGTH]} />
              <meshStandardMaterial
                color="#E879F9"
                emissive="#C026D3"
                emissiveIntensity={1.35}
              />
            </mesh>
            <group position={[side * 6.05, 0, 0]}>
              <mesh position={[0, 0.85, -SEGMENT_LENGTH / 2]} castShadow>
                <boxGeometry args={[0.85, 1.7, SEGMENT_LENGTH]} />
                <meshStandardMaterial
                  map={textures.castleStone}
                  color="#262540"
                  roughness={0.85}
                />
              </mesh>
              <mesh position={[0, 1.74, -SEGMENT_LENGTH / 2]}>
                <boxGeometry args={[0.92, 0.14, SEGMENT_LENGTH]} />
                <meshStandardMaterial map={textures.snowAlbedo} color="#CBD5E1" roughness={0.85} />
              </mesh>
              {/* Battlement crenels */}
              {[3, 9, 15, 21, 27, 33].map((cz) => (
                <mesh key={cz} position={[0, 2.02, -cz]} castShadow>
                  <boxGeometry args={[0.92, 0.48, 2.4]} />
                  <meshStandardMaterial map={textures.castleStone} color="#262540" roughness={0.85} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </>
  );
}

function GrandIceArch() {
  const textures = useMemo(() => getProceduralTextures(), []);
  return (
    <group position={[0, 0, -18]}>
      {/* Left & Right Ice Pillars */}
      {[-5.6, 5.6].map((px) => (
        <mesh key={px} position={[px, 2.8, 0]}>
          <cylinderGeometry args={[0.65, 0.95, 5.6, 7]} />
          <meshStandardMaterial
            map={textures.iceCrystal}
            color="#7DD3FC"
            emissive="#0284C7"
            emissiveIntensity={0.65}
            roughness={0.18}
          />
        </mesh>
      ))}
      {/* Overhead Glowing Ice Arch */}
      <mesh position={[0, 5.2, 0]}>
        <torusGeometry args={[5.6, 0.55, 8, 24, Math.PI]} />
        <meshStandardMaterial
          map={textures.iceCrystal}
          color="#BAE6FD"
          emissive="#0EA5E9"
          emissiveIntensity={0.75}
          roughness={0.15}
        />
      </mesh>
      {/* Hanging Icicles along Arch */}
      {[-3.4, -1.8, 0, 1.8, 3.4].map((ix) => (
        <mesh
          key={ix}
          position={[ix, 9.6 - Math.abs(ix) * 0.48, 0]}
          rotation={[Math.PI, 0, 0]}
        >
          <coneGeometry args={[0.22, 1.15, 5]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive="#38BDF8"
            emissiveIntensity={0.6}
            roughness={0.12}
          />
        </mesh>
      ))}
    </group>
  );
}

function GrandCandyArch() {
  const textures = useMemo(() => getProceduralTextures(), []);
  return (
    <group position={[0, 0, -18]}>
      {[-5.6, 5.6].map((px) => (
        <mesh key={px} position={[px, 2.6, 0]}>
          <cylinderGeometry args={[0.52, 0.6, 5.2, 12]} />
          <meshStandardMaterial map={textures.candyStripe} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 5.0, 0]}>
        <torusGeometry args={[5.6, 0.52, 10, 24, Math.PI]} />
        <meshStandardMaterial color="#FBCFE8" roughness={0.35} />
      </mesh>
      {/* Gumdrop dots across arch */}
      {[-4.2, -2.5, 0, 2.5, 4.2].map((gx, i) => (
        <mesh key={gx} position={[gx, 9.8 - Math.abs(gx) * 0.46, 0.42]}>
          <sphereGeometry args={[0.3, 10, 10]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#E11D48' : '#FACC15'}
            emissive={i % 2 === 0 ? '#BE123C' : '#EAB308'}
            emissiveIntensity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

function RoadsideLighting({
  worldId,
  segIdx,
}: {
  worldId: WorldId;
  segIdx: number;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);

  if (worldId === 4) {
    // Burning stone fire torches + hanging red snowflake banners
    return (
      <>
        {[6, 18, 30].map((lz) => (
          <group key={`w4-light-${lz}`}>
            {[-6.1, 6.1].map((lx) => (
              <group key={lx} position={[lx, 2.15, -lz]}>
                {/* Brazier Bowl */}
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.42, 0.24, 0.34, 8]} />
                  <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
                </mesh>
                {/* Flickering Fire Flame */}
                <group name="torch_group" position={[0, 0.34, 0]}>
                  <mesh>
                    <coneGeometry args={[0.28, 0.72, 7]} />
                    <meshStandardMaterial
                      color="#FB923C"
                      emissive="#F97316"
                      emissiveIntensity={2.2}
                    />
                  </mesh>
                  <mesh position={[0, -0.05, 0]}>
                    <coneGeometry args={[0.16, 0.44, 7]} />
                    <meshStandardMaterial
                      color="#FEF08A"
                      emissive="#FACC15"
                      emissiveIntensity={2.4}
                    />
                  </mesh>
                </group>
              </group>
            ))}
          </group>
        ))}

        {/* Hanging Crimson Snowflake Banners */}
        {[12, 26].map((bz, idx) => (
          <group key={`banner-${bz}-${segIdx}`}>
            {[-6.35, 6.35].map((bx) => (
              <group key={bx} position={[bx, 2.0, -bz]}>
                <mesh position={[0, 2.4, 0]}>
                  <cylinderGeometry args={[0.08, 0.1, 5.2, 8]} />
                  <meshStandardMaterial color="#1E293B" metalness={0.6} />
                </mesh>
                <mesh position={[bx < 0 ? 0.55 : -0.55, 4.7, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.05, 0.05, 1.2, 6]} />
                  <meshStandardMaterial color="#D97706" metalness={0.7} />
                </mesh>
                <mesh position={[bx < 0 ? 0.55 : -0.55, 3.65, 0]} rotation={[0, bx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                  <planeGeometry args={[0.95, 1.85]} />
                  <meshStandardMaterial
                    map={textures.castleBanner}
                    side={THREE.DoubleSide}
                    emissive={idx % 2 === 0 ? '#7F1D1D' : '#991B1B'}
                    emissiveIntensity={0.35}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </>
    );
  }

  // Warm street lamps / festive lanterns for Worlds 1, 2, 3
  return (
    <>
      {[6, 18, 30].map((lampZ) => (
        <group key={`lamps-${lampZ}`}>
          {[-6.35, 6.35].map((lx) => (
            <group key={lx} position={[lx, 0, -lampZ]}>
              <mesh position={[0, 1.75, 0]} castShadow>
                <cylinderGeometry args={[0.09, 0.14, 3.5, 8]} />
                <meshStandardMaterial
                  color={worldId === 3 ? '#F472B6' : '#1E293B'}
                  metalness={0.6}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[0, 3.6, 0]}>
                <sphereGeometry args={[0.28, 10, 10]} />
                <meshStandardMaterial
                  color={worldId === 2 ? '#FEF08A' : worldId === 3 ? '#FDE047' : '#FEF08A'}
                  emissive={worldId === 2 ? '#F59E0B' : worldId === 3 ? '#EC4899' : '#F59E0B'}
                  emissiveIntensity={1.7}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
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
  const offsets = [6, 15, 24, 33];

  return (
    <>
      {offsets.map((zPos, i) => {
        const side = (segIdx + i) % 2 === 0 ? -1 : 1;
        const mainX = side * 10.6;
        const altX = -side * 10.2;

        if (worldId === 1) {
          return (
            <group key={zPos}>
              {/* Wooden Christmas Cottage */}
              <group position={[mainX, 0, -zPos]}>
                <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
                  <boxGeometry args={[3.8, 2.9, 3.4]} />
                  <meshStandardMaterial color="#7C2D12" roughness={0.82} />
                </mesh>
                <mesh position={[0, 3.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                  <coneGeometry args={[3.1, 2.0, 4]} />
                  <meshStandardMaterial map={textures.snowAlbedo} color="#F8FAFC" roughness={0.88} />
                </mesh>
                <mesh position={[0.9, 4.1, -0.6]}>
                  <boxGeometry args={[0.58, 1.4, 0.58]} />
                  <meshStandardMaterial color="#991B1B" roughness={0.85} />
                </mesh>
                {/* Warm Yellow Glowing Windows */}
                {[-0.65, 0.65].map((wz) => (
                  <mesh key={wz} position={[side < 0 ? 1.92 : -1.92, 1.5, wz]}>
                    <boxGeometry args={[0.08, 0.85, 0.78]} />
                    <meshStandardMaterial
                      color="#FEF08A"
                      emissive="#F59E0B"
                      emissiveIntensity={1.7}
                    />
                  </mesh>
                ))}
                {/* Festive Holiday Wreath */}
                <mesh position={[side < 0 ? 1.94 : -1.94, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.32, 0.08, 8, 14]} />
                  <meshStandardMaterial color="#15803D" roughness={0.7} />
                </mesh>
              </group>

              {/* Decorated Christmas Tree with Colorful Lights */}
              <group name="sway_group" position={[altX, 0, -zPos]}>
                <mesh position={[0, 0.6, 0]} castShadow>
                  <cylinderGeometry args={[0.28, 0.36, 1.2, 8]} />
                  <meshStandardMaterial color="#5C3317" />
                </mesh>
                <mesh position={[0, 1.9, 0]} castShadow>
                  <coneGeometry args={[1.8, 2.4, 9]} />
                  <meshStandardMaterial color="#0F7B4F" roughness={0.85} />
                </mesh>
                <mesh position={[0, 3.15, 0]} castShadow>
                  <coneGeometry args={[1.3, 1.9, 9]} />
                  <meshStandardMaterial color="#15803D" roughness={0.85} />
                </mesh>
                <mesh position={[0, 4.25, 0]}>
                  <octahedronGeometry args={[0.28, 0]} />
                  <meshStandardMaterial color="#FDE047" emissive="#F5B82E" emissiveIntensity={1.4} />
                </mesh>
                {[
                  [0.85, 1.7, 0.75, '#EF4444'],
                  [-0.75, 2.3, 0.65, '#FACC15'],
                  [0.55, 2.9, -0.55, '#38BDF8'],
                  [-0.6, 1.5, -0.75, '#FDE047'],
                ].map(([ox, oy, oz, col], oi) => (
                  <mesh key={oi} position={[ox as number, oy as number, oz as number]}>
                    <sphereGeometry args={[0.14, 8, 8]} />
                    <meshStandardMaterial
                      color={col as string}
                      emissive={col as string}
                      emissiveIntensity={1.3}
                    />
                  </mesh>
                ))}
              </group>
            </group>
          );
        }

        if (worldId === 2) {
          return (
            <group key={zPos}>
              {/* Giant Glowing Cyan Ice Crystal Cluster */}
              <group position={[mainX, 0, -zPos]}>
                <mesh position={[0, 2.4, 0]} rotation={[0.08, 0.2, -0.1]}>
                  <coneGeometry args={[1.0, 4.8, 5]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#7DD3FC"
                    emissive="#06B6D4"
                    emissiveIntensity={0.85}
                    roughness={0.14}
                  />
                </mesh>
                <mesh position={[-0.9, 1.5, 0.5]} rotation={[0.15, 0, 0.35]}>
                  <coneGeometry args={[0.68, 3.2, 5]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#BAE6FD"
                    emissive="#0284C7"
                    emissiveIntensity={0.7}
                    roughness={0.16}
                  />
                </mesh>
                <mesh position={[0.95, 1.65, -0.4]} rotation={[-0.1, 0, -0.32]}>
                  <coneGeometry args={[0.64, 3.4, 5]} />
                  <meshStandardMaterial
                    map={textures.iceCrystal}
                    color="#38BDF8"
                    emissive="#0EA5E9"
                    emissiveIntensity={0.75}
                    roughness={0.15}
                  />
                </mesh>
              </group>

              {/* Frozen Waterfall Cliff (alternating segments) or Dense Frosted Pines */}
              {i % 2 === 0 ? (
                <group position={[altX + -side * 2.2, 0, -zPos]}>
                  <mesh position={[0, 3.6, 0]}>
                    <boxGeometry args={[4.4, 7.2, 4.2]} />
                    <meshStandardMaterial color="#1E3A5F" roughness={0.85} />
                  </mesh>
                  <mesh position={[side * 2.25, 3.4, 0]}>
                    <boxGeometry args={[0.25, 6.8, 2.6]} />
                    <meshStandardMaterial
                      map={textures.iceWaterfall}
                      color="#E0F2FE"
                      emissive="#38BDF8"
                      emissiveIntensity={0.55}
                      roughness={0.18}
                    />
                  </mesh>
                </group>
              ) : (
                <group name="sway_group" position={[altX, 0, -zPos]}>
                  <mesh position={[0, 0.7, 0]}>
                    <cylinderGeometry args={[0.28, 0.38, 1.4, 8]} />
                    <meshStandardMaterial color="#334155" />
                  </mesh>
                  <mesh position={[0, 2.3, 0]} castShadow>
                    <coneGeometry args={[1.9, 3.3, 8]} />
                    <meshStandardMaterial color="#065F46" roughness={0.85} />
                  </mesh>
                  <mesh position={[0, 3.9, 0]}>
                    <coneGeometry args={[1.3, 2.2, 8]} />
                    <meshStandardMaterial color="#E0F2FE" roughness={0.55} />
                  </mesh>
                </group>
              )}
            </group>
          );
        }

        if (worldId === 3) {
          return (
            <group key={zPos}>
              {/* Gingerbread House with Icing Roof & Glowing Golden Windows */}
              <group position={[mainX, 0, -zPos]}>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[3.6, 3.0, 3.2]} />
                  <meshStandardMaterial color="#9A3412" roughness={0.78} />
                </mesh>
                <mesh position={[0, 3.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                  <coneGeometry args={[3.0, 1.9, 4]} />
                  <meshStandardMaterial color="#FBCFE8" roughness={0.5} />
                </mesh>
                <mesh position={[side < 0 ? 1.82 : -1.82, 1.55, 0]}>
                  <boxGeometry args={[0.1, 0.95, 0.95]} />
                  <meshStandardMaterial
                    color="#FEF08A"
                    emissive="#F59E0B"
                    emissiveIntensity={1.6}
                  />
                </mesh>
                {/* Colorful Gumdrops beside house */}
                <mesh position={[side < 0 ? 2.1 : -2.1, 0.45, 1.5]}>
                  <sphereGeometry args={[0.5, 10, 10]} />
                  <meshStandardMaterial color="#06B6D4" roughness={0.35} />
                </mesh>
                <mesh position={[side < 0 ? 2.2 : -2.2, 0.4, -1.4]}>
                  <sphereGeometry args={[0.45, 10, 10]} />
                  <meshStandardMaterial color="#FACC15" roughness={0.35} />
                </mesh>
              </group>

              {/* Giant Swirled Lollipop Tree or Striped Candy Cane */}
              {i % 2 === 0 ? (
                <group position={[altX, 0, -zPos]}>
                  <mesh position={[0, 1.8, 0]}>
                    <cylinderGeometry args={[0.16, 0.18, 3.6, 10]} />
                    <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
                  </mesh>
                  <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <cylinderGeometry args={[1.35, 1.35, 0.36, 20]} />
                    <meshStandardMaterial
                      map={textures.lollipopSwirl}
                      roughness={0.25}
                    />
                  </mesh>
                </group>
              ) : (
                <group position={[altX, 0, -zPos]}>
                  <mesh position={[0, 2.2, 0]} castShadow>
                    <cylinderGeometry args={[0.34, 0.34, 4.4, 12]} />
                    <meshStandardMaterial map={textures.candyStripe} roughness={0.28} />
                  </mesh>
                  <mesh position={[0, 4.4, 0]}>
                    <torusGeometry args={[0.72, 0.3, 10, 16, Math.PI]} />
                    <meshStandardMaterial map={textures.candyStripe} roughness={0.28} />
                  </mesh>
                </group>
              )}
            </group>
          );
        }

        // WORLD 4: Gothic Watchtowers, Red Windows, Snowy Pines & Red Crystals
        return (
          <group key={zPos}>
            <group position={[mainX, 0, -zPos]}>
              <mesh position={[0, 3.4, 0]} castShadow>
                <boxGeometry args={[2.8, 6.8, 2.8]} />
                <meshStandardMaterial
                  map={textures.castleStone}
                  color="#1E1B38"
                  roughness={0.85}
                />
              </mesh>
              <mesh position={[0, 7.6, 0]}>
                <coneGeometry args={[2.1, 2.2, 4]} />
                <meshStandardMaterial color="#111026" roughness={0.75} />
              </mesh>
              <mesh position={[side < 0 ? 1.42 : -1.42, 3.5, 0]}>
                <boxGeometry args={[0.1, 1.5, 0.72]} />
                <meshStandardMaterial
                  color="#EF4444"
                  emissive="#DC2626"
                  emissiveIntensity={1.65}
                />
              </mesh>
            </group>

            <group position={[altX, 0, -zPos]}>
              <mesh position={[0, 0.7, 0]}>
                <cylinderGeometry args={[0.25, 0.34, 1.4, 8]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
              <mesh position={[0, 2.2, 0]}>
                <coneGeometry args={[1.65, 3.0, 8]} />
                <meshStandardMaterial color="#0F172A" roughness={0.85} />
              </mesh>
              <mesh position={[0, 3.5, 0]}>
                <coneGeometry args={[1.05, 1.8, 8]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.75} />
              </mesh>
            </group>
          </group>
        );
      })}
    </>
  );
}
