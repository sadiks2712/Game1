'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { SantaGameEngine } from '@/lib/engine/gameEngine';

interface FollowCameraProps {
  engine: SantaGameEngine;
  isMenuView?: boolean;
}

export function FollowCamera({ engine, isMenuView = false }: FollowCameraProps) {
  const lookTarget = useRef(new THREE.Vector3(0, 1.4, -12));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cam = state.camera as THREE.PerspectiveCamera;

    if (isMenuView) {
      // Gentle cinematic showcase orbit framing Santa's sleigh and Jack Frost
      const orbitX = Math.sin(t * 0.25) * 1.4;
      const orbitY = 3.1 + Math.sin(t * 0.4) * 0.2;
      const orbitZ = 6.8 + Math.cos(t * 0.25) * 0.4;
      cam.position.x = THREE.MathUtils.lerp(cam.position.x, orbitX, Math.min(1, dt * 3));
      cam.position.y = THREE.MathUtils.lerp(cam.position.y, orbitY, Math.min(1, dt * 3));
      cam.position.z = THREE.MathUtils.lerp(cam.position.z, orbitZ, Math.min(1, dt * 3));
      lookTarget.current.set(0.2, 1.4, -3.5);
      cam.lookAt(lookTarget.current);
      if (Math.abs(cam.fov - 52) > 0.1) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, 52, Math.min(1, dt * 4));
        cam.updateProjectionMatrix();
      }
      return;
    }

    const s = engine.santa;
    const isSpeedBoost = engine.powerUpTimers.speed > 0;
    const isResults = engine.phase === 'results';

    // Cinematic framing on victory / game over
    if (isResults) {
      const targetX = s.x + (engine.wonLastRun ? Math.sin(t * 0.6) * 2.2 : 1.6);
      const targetY = 2.6;
      const targetZ = 5.4;
      cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, Math.min(1, dt * 3));
      cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, Math.min(1, dt * 3));
      cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, Math.min(1, dt * 3));
      lookTarget.current.set(s.x, 1.35, -0.2);
      cam.lookAt(lookTarget.current);
      return;
    }

    // Gameplay third-person follow camera matching reference composition:
    // centered foreground sleigh, 3 clear lanes converging toward distant horizon
    const clampedX = THREE.MathUtils.clamp(s.x * 0.56, -2.4, 2.4);
    const shakeMag = s.cameraShake * 0.24;
    const shakeX = shakeMag > 0.002 ? Math.sin(t * 58) * shakeMag : 0;
    const shakeY = shakeMag > 0.002 ? Math.cos(t * 47) * shakeMag * 0.7 : 0;

    const targetCamX = clampedX + shakeX;
    const targetCamY = 3.7 + s.y * 0.42 + shakeY;
    const targetCamZ = isSpeedBoost ? 7.6 : 6.7;

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetCamX, Math.min(1, dt * 8.5));
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetCamY, Math.min(1, dt * 8.5));
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetCamZ, Math.min(1, dt * 6));

    const targetFov = isSpeedBoost ? 64 : 58;
    if (Math.abs(cam.fov - targetFov) > 0.1) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, Math.min(1, dt * 5));
      cam.updateProjectionMatrix();
    }

    lookTarget.current.set(s.x * 0.42, 1.48 + s.y * 0.28, -16.5);
    cam.lookAt(lookTarget.current);
  });

  return null;
}
