'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';

interface SantaSleighProps {
  speedBoostActive?: boolean;
}

export function SantaSleigh({ speedBoostActive = false }: SantaSleighProps) {
  const textures = useMemo(() => getProceduralTextures(), []);

  // Curved metallic runner geometry
  const runnerGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 1.35),
      new THREE.Vector3(0, 0.06, 0.2),
      new THREE.Vector3(0, 0.06, -0.95),
      new THREE.Vector3(0, 0.22, -1.38),
      new THREE.Vector3(0, 0.52, -1.52),
      new THREE.Vector3(0, 0.68, -1.32),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.048, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      runnerGeometry.dispose();
    };
  }, [runnerGeometry]);

  return (
    <group>
      {/* Left & Right Gold Runners */}
      {[-0.62, 0.62].map((rx) => (
        <group key={rx} position={[rx, 0, 0]}>
          <mesh geometry={runnerGeometry} castShadow>
            <meshStandardMaterial
              map={textures.goldBrushed}
              color="#F5B82E"
              metalness={0.82}
              roughness={0.22}
            />
          </mesh>
          {/* Support Struts */}
          {[-0.65, 0.15, 0.85].map((sz) => (
            <mesh key={sz} position={[0, 0.22, sz]} castShadow>
              <cylinderGeometry args={[0.032, 0.038, 0.34, 8]} />
              <meshStandardMaterial color="#D97706" metalness={0.8} roughness={0.25} />
            </mesh>
          ))}
          {/* Subtle glowing runner trail edge */}
          <mesh position={[0, 0.05, 0.95]}>
            <boxGeometry args={[0.05, 0.04, 1.1]} />
            <meshStandardMaterial
              color={speedBoostActive ? '#F5B82E' : '#7DD3FC'}
              emissive={speedBoostActive ? '#F5B82E' : '#38BDF8'}
              emissiveIntensity={speedBoostActive ? 1.5 : 0.7}
              transparent
              opacity={0.75}
            />
          </mesh>
        </group>
      ))}

      {/* Sleigh Base Deck */}
      <mesh position={[0, 0.38, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.34, 0.14, 2.35]} />
        <meshStandardMaterial
          map={textures.woodCrimson}
          color="#991B1B"
          roughness={0.42}
          metalness={0.12}
        />
      </mesh>

      {/* Sculpted Side Panels */}
      {[-0.65, 0.65].map((sx) => (
        <group key={sx} position={[sx, 0.68, 0.08]}>
          <mesh castShadow>
            <boxGeometry args={[0.09, 0.56, 2.15]} />
            <meshStandardMaterial
              map={textures.woodCrimson}
              color="#B91C1C"
              roughness={0.38}
              metalness={0.15}
            />
          </mesh>
          {/* Gold Trim Rail */}
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[0.12, 0.07, 2.22]} />
            <meshStandardMaterial
              map={textures.goldBrushed}
              color="#F5B82E"
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Curved Front Prow / Dashboard */}
      <mesh position={[0, 0.68, -1.04]} rotation={[0.28, 0, 0]} castShadow>
        <boxGeometry args={[1.36, 0.62, 0.14]} />
        <meshStandardMaterial
          map={textures.woodCrimson}
          color="#B91C1C"
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, 0.99, -1.12]} rotation={[0.28, 0, 0]}>
        <boxGeometry args={[1.42, 0.08, 0.16]} />
        <meshStandardMaterial
          color="#F5B82E"
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Warm Sleigh Headlight Lantern */}
      <group position={[0, 0.88, -1.2]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.12, 0.2, 8]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#F59E0B"
            emissiveIntensity={1.8}
          />
        </mesh>
      </group>

      {/* High Backrest with Golden Snowflake Emblem & Side Lanterns */}
      <mesh position={[0, 0.88, 1.06]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.34, 0.86, 0.14]} />
        <meshStandardMaterial
          map={textures.woodCrimson}
          color="#991B1B"
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0.88, 1.14]} rotation={[-0.18, 0, 0]}>
        <planeGeometry args={[0.92, 0.68]} />
        <meshStandardMaterial
          map={textures.snowflakeEmblem}
          emissive="#F59E0B"
          emissiveIntensity={0.28}
          roughness={0.35}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0, 1.31, 1.14]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[1.44, 0.1, 0.18]} />
        <meshStandardMaterial color="#F5B82E" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Twin Rear Corner Glowing Sleigh Lanterns */}
      {[-0.74, 0.74].map((lx) => (
        <group key={`rear-lantern-${lx}`} position={[lx, 1.06, 1.06]}>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.18, 8]} />
            <meshStandardMaterial color="#D97706" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.1, 0.09, 0.22, 8]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F59E0B"
              emissiveIntensity={2.0}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <coneGeometry args={[0.13, 0.1, 8]} />
            <meshStandardMaterial color="#F5B82E" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Emerald Velvet Seat Cushion */}
      <mesh position={[0, 0.5, 0.18]} castShadow>
        <boxGeometry args={[1.14, 0.16, 0.84]} />
        <meshStandardMaterial color="#0F7B4F" roughness={0.82} />
      </mesh>

      {/* Rear Gift Sack & Overflowing Presents */}
      <group position={[0, 0.78, 0.74]}>
        <mesh castShadow>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#065F46" roughness={0.85} />
        </mesh>
        <mesh position={[-0.22, 0.34, 0.04]} rotation={[0.2, 0.4, 0.1]}>
          <boxGeometry args={[0.28, 0.28, 0.28]} />
          <meshStandardMaterial color="#C81E2B" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 0.36, -0.05]} rotation={[-0.15, -0.3, 0.2]}>
          <boxGeometry args={[0.26, 0.26, 0.26]} />
          <meshStandardMaterial color="#F5B82E" metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
