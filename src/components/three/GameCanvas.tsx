'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import type { SantaGameEngine } from '@/lib/engine/gameEngine';
import type { GamePhase, WorldId } from '@/types/game';
import { FollowCamera } from './FollowCamera';
import { MenuBackdropScene } from './MenuBackdropScene';
import { SantaCharacter } from './SantaCharacter';
import { SnowParticles } from './SnowParticles';
import { TrackAndScenery } from './TrackAndScenery';
import { WorldObjects } from './WorldObjects';

interface GameCanvasProps {
  engine: SantaGameEngine;
  phase: GamePhase;
  worldId: WorldId;
  graphicsQuality: 'high' | 'balanced';
}

function SimulationTicker({ engine }: { engine: SantaGameEngine }) {
  useFrame((_, delta) => {
    engine.update(delta);
  });
  return null;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

const emptySubscribe = () => () => { };

export function GameCanvas({
  engine,
  phase,
  worldId,
  graphicsQuality,
}: GameCanvasProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [webglSupported] = useState(() =>
    typeof window === 'undefined' ? true : detectWebGL()
  );

  if (!mounted) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0B1528] text-[#F8FAFC]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#F5B82E] border-t-transparent" />
          <p className="text-sm font-semibold tracking-wide text-[#F8FAFC]/80">
            Preparing North Pole 3D Sleigh Track...
          </p>
        </div>
      </div>
    );
  }

  if (!webglSupported) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#0B1528] p-6 text-center text-[#F8FAFC]">
        <div className="max-w-md rounded-xl border border-[#243B64] bg-[#12213C] p-6">
          <h2 className="mb-2 text-xl font-bold text-[#F5B82E]">
            3D WebGL Unavailable
          </h2>
          <p className="text-sm text-[#F8FAFC]/80">
            Your browser or device currently has WebGL disabled. Please enable
            hardware acceleration or try a modern desktop/mobile browser to play
            Santa’s Mystery Rush in 3D.
          </p>
        </div>
      </div>
    );
  }

  const isMenuView = phase === 'menu' || phase === 'intro';
  const worldCfg = WORLD_CONFIGS[worldId];

  const keyLightColor =
    worldId === 2 ? '#BAE6FD' : worldId === 4 ? '#C4B5FD' : '#FFFBEB';
  const rimLightColor =
    worldId === 3 ? '#F472B6' : worldId === 4 ? '#38BDF8' : '#7DD3FC';

  return (
    <div className="fixed inset-0 bg-[#0B1528]">
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#0B1528] text-[#F8FAFC]">
            <p className="text-sm font-semibold text-[#F5B82E]">
              Loading 3D Winter World...
            </p>
          </div>
        }
      >
        <Canvas
          shadows={graphicsQuality === 'high'}
          dpr={graphicsQuality === 'high' ? [1, 1.75] : [1, 1.1]}
          gl={{
            antialias: graphicsQuality === 'high',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          camera={{ position: [0, 4.4, 8.6], fov: 56, near: 0.2, far: 170 }}
        >
          <color
            attach="background"
            args={[isMenuView ? '#0B1528' : worldCfg.skyColor]}
          />
          <fog
            attach="fog"
            args={[isMenuView ? '#0B1528' : worldCfg.fogColor, 26, 112]}
          />

          <ambientLight intensity={0.55} color="#E0F2FE" />
          <hemisphereLight args={['#93C5FD', '#0F172A', 0.65]} />
          <directionalLight
            position={[14, 24, 12]}
            intensity={1.55}
            color={isMenuView ? '#FFFBEB' : keyLightColor}
            castShadow={graphicsQuality === 'high'}
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          {/* Subtle cool rim/fill light for character & sleigh silhouette pop */}
          <directionalLight
            position={[-10, 8, -14]}
            intensity={0.75}
            color={isMenuView ? '#7DD3FC' : rimLightColor}
          />

          <SnowParticles
            engine={engine}
            count={graphicsQuality === 'high' ? 380 : 180}
          />

          {isMenuView ? (
            <>
              <FollowCamera engine={engine} isMenuView />
              <MenuBackdropScene />
            </>
          ) : (
            <>
              <SimulationTicker engine={engine} />
              <FollowCamera engine={engine} isMenuView={false} />
              <TrackAndScenery engine={engine} worldId={worldId} />
              <SantaCharacter engine={engine} />
              <WorldObjects engine={engine} />
            </>
          )}
        </Canvas>
      </Suspense>
    </div>
  );
}
