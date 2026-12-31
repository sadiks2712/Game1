'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { SantaGameEngine } from '@/lib/engine/gameEngine';
import { getProceduralTextures } from '@/lib/three/proceduralTextures';

interface SnowParticlesProps {
  engine: SantaGameEngine;
  count?: number;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function SnowParticles({ engine, count = 380 }: SnowParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const textures = useMemo(() => getProceduralTextures(), []);

  const { geometry, speeds, windOffsets } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const wind = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seededUnit(i * 5 + 1) - 0.5) * 38;
      positions[i * 3 + 1] = seededUnit(i * 5 + 2) * 16 + 0.5;
      positions[i * 3 + 2] = -seededUnit(i * 5 + 3) * 78 + 12;
      spd[i] = 2.0 + seededUnit(i * 5 + 4) * 3.0;
      wind[i] = seededUnit(i * 5 + 5) * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, speeds: spd, windOffsets: wind };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    if (engine.phase === 'paused' || engine.phase === 'puzzle') return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const forwardDrift = engine.phase === 'playing' ? engine.speed * 0.58 : 3.5;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      arr[idx] += Math.sin(t * 1.4 + windOffsets[i]) * 0.75 * dt;
      arr[idx + 1] -= speeds[i] * dt;
      arr[idx + 2] += forwardDrift * dt;

      if (arr[idx + 1] < 0) {
        arr[idx + 1] = 16.5;
        arr[idx] = (seededUnit(i + t) - 0.5) * 38;
      }
      if (arr[idx + 2] > 12) {
        arr[idx + 2] = -68;
      }
    }

    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        map={textures.glowSprite}
        color="#F8FAFC"
        size={0.32}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
