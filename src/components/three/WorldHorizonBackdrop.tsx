'use client';

import { useMemo } from 'react';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';
import type { WorldId } from '@/types/game';
import { JackFrostRig } from './models/JackFrostRig';

interface WorldHorizonBackdropProps {
  worldId: WorldId;
}

const MOUNTAIN_PEAKS = [
  { x: -64, w: 34, h: 32, z: -128 },
  { x: -34, w: 28, h: 25, z: -124 },
  { x: -8, w: 26, h: 22, z: -130 },
  { x: 18, w: 30, h: 26, z: -126 },
  { x: 46, w: 36, h: 34, z: -128 },
  { x: 74, w: 32, h: 28, z: -124 },
];

export function WorldHorizonBackdrop({ worldId }: WorldHorizonBackdropProps) {
  const textures = useMemo(() => getProceduralTextures(), []);

  return (
    <group>
      {/* Distant Snow-Capped Mountains (all worlds except Candy Kingdom uses pastel hills) */}
      {MOUNTAIN_PEAKS.map((peak, idx) => (
        <group key={`mtn-${idx}`} position={[peak.x, -0.5, peak.z]}>
          <mesh position={[0, peak.h / 2, 0]}>
            <coneGeometry args={[peak.w / 2, peak.h, 5]} />
            <meshStandardMaterial
              color={
                worldId === 3
                  ? '#9D4EDD'
                  : worldId === 4
                    ? '#1A1636'
                    : worldId === 2
                      ? '#164E78'
                      : '#234273'
              }
              roughness={0.92}
            />
          </mesh>
          {/* Snow cap peak */}
          <mesh position={[0, peak.h * 0.78, 0]}>
            <coneGeometry args={[peak.w * 0.21, peak.h * 0.44, 5]} />
            <meshStandardMaterial
              color={worldId === 3 ? '#FBCFE8' : worldId === 4 ? '#94A3B8' : '#E2F1FF'}
              roughness={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* WORLD 1: Full Moon & Warm Village Horizon Glow */}
      {worldId === 1 && (
        <group>
          <mesh position={[0, 26, -125]}>
            <sphereGeometry args={[4.4, 24, 24]} />
            <meshStandardMaterial
              color="#FFFBEB"
              emissive="#FDE68A"
              emissiveIntensity={1.25}
            />
          </mesh>
          <mesh position={[0, 7, -122]}>
            <planeGeometry args={[180, 22]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0.14} />
          </mesh>
        </group>
      )}

      {/* WORLD 2: Shimmering Green & Violet Aurora Borealis Ribbons */}
      {worldId === 2 && (
        <group position={[0, 24, -120]}>
          <mesh position={[-12, 2, 0]} rotation={[0.15, 0, -0.18]}>
            <torusGeometry args={[28, 2.2, 8, 40, Math.PI * 0.72]} />
            <meshBasicMaterial color="#34D399" transparent opacity={0.28} />
          </mesh>
          <mesh position={[14, 5, -4]} rotation={[0.2, 0, 0.14]}>
            <torusGeometry args={[24, 1.8, 8, 36, Math.PI * 0.65]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.26} />
          </mesh>
          <mesh position={[28, 3, -6]} rotation={[0.1, 0, 0.28]}>
            <torusGeometry args={[20, 1.5, 8, 32, Math.PI * 0.58]} />
            <meshBasicMaterial color="#A855F7" transparent opacity={0.22} />
          </mesh>
        </group>
      )}

      {/* WORLD 3: Distant Fairytale Candy Castle & Pink Twilight Horizon */}
      {worldId === 3 && (
        <group position={[0, 0, -112]}>
          {/* Warm Pink/Gold Horizon Glow */}
          <mesh position={[0, 10, -8]}>
            <planeGeometry args={[190, 28]} />
            <meshBasicMaterial color="#F472B6" transparent opacity={0.2} />
          </mesh>

          {/* Central Candy Castle */}
          <group position={[0, 0, 0]}>
            <mesh position={[0, 7, 0]}>
              <boxGeometry args={[16, 14, 10]} />
              <meshStandardMaterial color="#F9A8D4" roughness={0.6} />
            </mesh>
            {/* Central Tall Spire */}
            <mesh position={[0, 18, 0]}>
              <cylinderGeometry args={[3.2, 3.8, 12, 12]} />
              <meshStandardMaterial color="#FBCFE8" roughness={0.55} />
            </mesh>
            <mesh position={[0, 27, 0]}>
              <coneGeometry args={[4.4, 8, 12]} />
              <meshStandardMaterial
                color="#EC4899"
                emissive="#BE185D"
                emissiveIntensity={0.35}
              />
            </mesh>
            {/* Flanking Candy Turrets */}
            {[-7.5, 7.5, -13, 13].map((tx, idx) => (
              <group key={tx} position={[tx, 0, idx > 1 ? 2 : 0]}>
                <mesh position={[0, idx > 1 ? 6 : 9, 0]}>
                  <cylinderGeometry args={[2.1, 2.5, idx > 1 ? 12 : 18, 10]} />
                  <meshStandardMaterial color="#FDE68A" roughness={0.6} />
                </mesh>
                <mesh position={[0, idx > 1 ? 14 : 20, 0]}>
                  <coneGeometry args={[3.0, 5.5, 10]} />
                  <meshStandardMaterial
                    color={idx % 2 === 0 ? '#E11D48' : '#A855F7'}
                    emissive={idx % 2 === 0 ? '#9F1239' : '#7E22CE'}
                    emissiveIntensity={0.35}
                  />
                </mesh>
              </group>
            ))}
            {/* Warm Golden Gate Arch */}
            <mesh position={[0, 3.2, 5.2]}>
              <boxGeometry args={[4.4, 6.4, 0.4]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#F59E0B"
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* WORLD 4: Massive Gothic Shadow Castle, Red Windows, Full Moon & Jack Frost */}
      {worldId === 4 && (
        <group>
          {/* Pale Full Moon Upper-Left */}
          <mesh position={[-22, 26, -124]}>
            <sphereGeometry args={[4.8, 24, 24]} />
            <meshStandardMaterial
              color="#E2E8F0"
              emissive="#CBD5E1"
              emissiveIntensity={1.15}
            />
          </mesh>

          {/* Purple Atmospheric Horizon Mist */}
          <mesh position={[0, 8, -118]}>
            <planeGeometry args={[190, 24]} />
            <meshBasicMaterial color="#7E22CE" transparent opacity={0.22} />
          </mesh>

          {/* Massive Gothic Castle */}
          <group position={[0, 0, -106]}>
            {/* Main Citadel Keep */}
            <mesh position={[0, 10, 0]}>
              <boxGeometry args={[26, 20, 12]} />
              <meshStandardMaterial
                map={textures.castleStone}
                color="#1B1936"
                roughness={0.85}
              />
            </mesh>
            {/* Central Cathedral Spire */}
            <mesh position={[0, 23, -1]}>
              <boxGeometry args={[9, 14, 9]} />
              <meshStandardMaterial
                map={textures.castleStone}
                color="#16142C"
                roughness={0.85}
              />
            </mesh>
            <mesh position={[0, 35, -1]}>
              <coneGeometry args={[6.4, 12, 4]} />
              <meshStandardMaterial color="#111026" roughness={0.75} />
            </mesh>

            {/* Glowing Red Arched Windows */}
            <mesh position={[0, 9.5, 6.1]}>
              <boxGeometry args={[5.5, 9, 0.3]} />
              <meshStandardMaterial
                color="#EF4444"
                emissive="#DC2626"
                emissiveIntensity={1.8}
              />
            </mesh>
            {[-8.5, 8.5].map((wx) => (
              <mesh key={wx} position={[wx, 11, 6.1]}>
                <boxGeometry args={[2.2, 5.2, 0.3]} />
                <meshStandardMaterial
                  color="#F87171"
                  emissive="#DC2626"
                  emissiveIntensity={1.6}
                />
              </mesh>
            ))}

            {/* Flanking Gothic Turrets */}
            {[-14, 14, -22, 22].map((tx, idx) => (
              <group key={tx} position={[tx, 0, idx > 1 ? 3 : 0]}>
                <mesh position={[0, idx > 1 ? 9 : 13, 0]}>
                  <cylinderGeometry args={[2.6, 3.1, idx > 1 ? 18 : 26, 8]} />
                  <meshStandardMaterial
                    map={textures.castleStone}
                    color="#1E1B3A"
                    roughness={0.85}
                  />
                </mesh>
                <mesh position={[0, idx > 1 ? 21 : 29, 0]}>
                  <coneGeometry args={[3.5, 8, 8]} />
                  <meshStandardMaterial color="#0F0D20" roughness={0.75} />
                </mesh>
                <mesh position={[0, idx > 1 ? 11 : 15, 2.7]}>
                  <boxGeometry args={[1.1, 2.8, 0.25]} />
                  <meshStandardMaterial
                    color="#EF4444"
                    emissive="#DC2626"
                    emissiveIntensity={1.5}
                  />
                </mesh>
              </group>
            ))}

            {/* Jack Frost looming on foreground spire */}
            <group position={[0, 17, 6.5]}>
              <JackFrostRig
                animState="villain_cast"
                position={[0, 0, 0]}
                rotationY={0}
                scale={1.5}
              />
            </group>
          </group>
        </group>
      )}
    </group>
  );
}
