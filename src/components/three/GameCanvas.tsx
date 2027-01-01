'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useMemo, useRef, useState, useSyncExternalStore } from 'react';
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
import { LoadingScreen } from '../ui/LoadingScreen';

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

/** Smoothly interpolates sky, fog, and world lights during Endless Rush world transitions. */
function WorldAtmosphereController({
  isMenuView,
  worldId,
}: {
  isMenuView: boolean;
  worldId: WorldId;
}) {
  const { scene } = useThree();
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);

  const worldCfg = WORLD_CONFIGS[worldId];
  const targets = useMemo(() => {
    const sky = new THREE.Color(isMenuView ? '#0B1528' : worldCfg.skyColor);
    const fog = new THREE.Color(isMenuView ? '#0B1528' : worldCfg.fogColor);
    const key = new THREE.Color(
      isMenuView
        ? '#FFFBEB'
        : worldId === 2
          ? '#E0F2FE'
          : worldId === 3
            ? '#FFE4F3'
            : worldId === 4
              ? '#DDD6FE'
              : '#FFF3D1'
    );
    const rim = new THREE.Color(
      isMenuView
        ? '#7DD3FC'
        : worldId === 2
          ? '#22D3EE'
          : worldId === 3
            ? '#F472B6'
            : worldId === 4
              ? '#F43F5E'
              : '#7DD3FC'
    );
    const hemiSky = new THREE.Color(
      worldId === 3 && !isMenuView ? '#F9A8D4' : '#93C5FD'
    );
    const hemiGround = new THREE.Color(
      worldId === 4 && !isMenuView ? '#1E1038' : '#0F172A'
    );
    return { sky, fog, key, rim, hemiSky, hemiGround };
  }, [isMenuView, worldCfg.fogColor, worldCfg.skyColor, worldId]);

  const initializedRef = useRef(false);

  useFrame((_, delta) => {
    const alpha = initializedRef.current ? Math.min(1, delta * 2.2) : 1;
    initializedRef.current = true;
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(targets.sky, alpha);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targets.fog, alpha);
    }
    if (dirLightRef.current) {
      dirLightRef.current.color.lerp(targets.key, alpha);
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targets.rim, alpha);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(targets.hemiSky, alpha);
      hemiLightRef.current.groundColor.lerp(targets.hemiGround, alpha);
    }
  });

  return (
    <>
      <color attach="background" args={['#0B1528']} />
      <fog attach="fog" args={['#0B1528', 44, 152]} />
      <ambientLight
        intensity={worldId === 4 && !isMenuView ? 0.52 : 0.68}
        color="#E0F2FE"
      />
      <hemisphereLight ref={hemiLightRef} args={['#93C5FD', '#0F172A', 0.72]} />
      <directionalLight
        ref={dirLightRef}
        position={[14, 24, 12]}
        intensity={1.55}
        color="#FFFBEB"
        castShadow={false}
      />
      <directionalLight
        ref={rimLightRef}
        position={[-10, 8, -14]}
        intensity={0.75}
        color="#7DD3FC"
      />
    </>
  );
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
    return <LoadingScreen worldId={worldId} />;
  }

  if (!webglSupported) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#07132D] p-6 text-center text-[#F5F7FF]">
        <div className="max-w-md rounded-[22px] border-2 border-[#FFC94A]/70 bg-[#171B3B] p-6 shadow-[0_0_32px_rgba(255,201,74,0.2)]">
          <h2 className="mb-2 text-xl font-bold text-[#FFC94A]">
            3D WebGL Unavailable
          </h2>
          <p className="text-sm text-[#F5F7FF]/80">
            Your browser or device currently has WebGL disabled. Please enable
            hardware acceleration or try a modern desktop/mobile browser to play
            Santa’s Mystery Rush in 3D.
          </p>
        </div>
      </div>
    );
  }

  const isMenuDashboard = phase === 'menu';
  const isMenuView = phase === 'menu' || phase === 'intro';

  return (
    <div className="fixed inset-0 bg-[#07132D]">
      <Suspense
        fallback={
          <LoadingScreen
            worldId={worldId}
            statusText="Loading 3D Winter World..."
          />
        }
      >
        <Canvas
          frameloop={isMenuDashboard ? 'demand' : 'always'}
          shadows={graphicsQuality === 'high'}
          dpr={graphicsQuality === 'high' ? [1, 1.5] : [1, 1.0]}
          gl={{
            antialias: graphicsQuality === 'high',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          camera={{ position: [0, 4.4, 8.6], fov: 56, near: 0.2, far: 170 }}
        >
          <WorldAtmosphereController
            isMenuView={isMenuView}
            worldId={worldId}
          />
          {graphicsQuality === 'high' && (
            <directionalLight
              position={[14, 24, 12]}
              intensity={0.25}
              color="#FFFFFF"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
          )}

          {!isMenuDashboard && (
            <SnowParticles
              engine={engine}
              count={graphicsQuality === 'high' ? 320 : 160}
            />
          )}

          {isMenuView ? (
            !isMenuDashboard && (
              <>
                <FollowCamera engine={engine} isMenuView />
                <MenuBackdropScene />
              </>
            )
          ) : (
            <>
              <SimulationTicker engine={engine} />
              <FollowCamera engine={engine} isMenuView={false} />
              <TrackAndScenery engine={engine} worldId={worldId} />
              <SantaCharacter engine={engine} />
              <WorldObjects engine={engine} worldId={worldId} />
            </>
          )}
        </Canvas>
      </Suspense>
    </div>
  );
}
