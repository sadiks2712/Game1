'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { AnimationController } from '@/lib/animation/animationController';
import type { SantaGameEngine } from '@/lib/engine/gameEngine';
import { SantaRig, type SantaRigHandles } from './models/SantaRig';
import { SantaSleigh } from './models/SantaSleigh';

interface SantaCharacterProps {
  engine: SantaGameEngine;
}

export function SantaCharacter({ engine }: SantaCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const sleighGroupRef = useRef<THREE.Group>(null);
  const rigHandlesRef = useRef<SantaRigHandles | null>(null);
  const [anim] = useState(() => new AnimationController());

  const shieldRef = useRef<THREE.Mesh>(null);
  const magnetRef = useRef<THREE.Group>(null);
  const speedAuraRef = useRef<THREE.Group>(null);
  const doubleGiftsRef = useRef<THREE.Group>(null);

  const prevLandTimerRef = useRef(0);
  const prevHitFlashRef = useRef(0);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const sleighGroup = sleighGroupRef.current;
    if (!root || !sleighGroup) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const s = engine.santa;

    // Trigger one-shot animation events from engine state
    if (s.justLandedTimer > prevLandTimerRef.current) {
      anim.triggerLanding();
    }
    prevLandTimerRef.current = s.justLandedTimer;

    if (s.hitFlashTimer > prevHitFlashRef.current) {
      anim.triggerHit();
    }
    prevHitFlashRef.current = s.hitFlashTimer;

    anim.syncFromGameplay({
      phase: engine.phase,
      won: engine.wonLastRun,
      isJumping: s.isJumping,
      isSliding: s.isSliding,
      vy: s.vy,
      leanAngle: s.leanAngle,
      hitFlashTimer: s.hitFlashTimer,
    });

    anim.update(dt, t, s.leanAngle, engine.speed);

    // Move root to exact gameplay coordinates (Santa + Sleigh stay locked together)
    root.position.set(s.x, s.y, 0);

    // Invulnerability blink (only when not speed-boosted)
    if (s.invulnTimer > 0 && engine.powerUpTimers.speed <= 0) {
      root.visible = Math.floor(s.invulnTimer * 14) % 2 === 0;
    } else {
      root.visible = true;
    }

    // Apply sleigh transforms
    const p = anim.pose;
    sleighGroup.rotation.set(p.sleighPitch, p.sleighYaw, p.sleighRoll);
    sleighGroup.scale.set(1, p.sleighSquashY, 1);

    // Apply hierarchical Santa rig joint rotations
    const rig = rigHandlesRef.current;
    if (rig) {
      if (rig.torso) {
        rig.torso.position.y = 0.18 + p.torsoBobY;
        rig.torso.rotation.set(p.torsoPitch, p.torsoYaw, p.torsoRoll);
      }
      if (rig.head) {
        rig.head.rotation.set(p.headPitch, p.headYaw, 0);
      }
      if (rig.beard) {
        rig.beard.rotation.x = p.beardSway;
      }
      if (rig.hatTip) {
        rig.hatTip.rotation.x = p.hatTipPitch;
      }
      if (rig.leftArm) {
        rig.leftArm.rotation.set(p.leftArmPitch, 0, p.leftArmRoll);
      }
      if (rig.rightArm) {
        rig.rightArm.rotation.set(p.rightArmPitch, 0, p.rightArmRoll);
      }
    }

    // --- Power-Up Visual Effects ---
    if (shieldRef.current) {
      const shieldRem = engine.powerUpTimers.shield;
      shieldRef.current.visible = shieldRem > 0;
      if (shieldRem > 0) {
        shieldRef.current.rotation.y += dt * 1.4;
        const pulse =
          shieldRem < 2
            ? 0.25 + Math.abs(Math.sin(t * 14)) * 0.3
            : 0.32 + Math.sin(t * 3.5) * 0.06;
        (shieldRef.current.material as THREE.MeshStandardMaterial).opacity = pulse;
      }
    }

    if (magnetRef.current) {
      const active = engine.powerUpTimers.magnet > 0;
      magnetRef.current.visible = active;
      if (active) {
        magnetRef.current.rotation.y += dt * 3.2;
      }
    }

    if (speedAuraRef.current) {
      const active = engine.powerUpTimers.speed > 0;
      speedAuraRef.current.visible = active;
      if (active) {
        speedAuraRef.current.rotation.z += dt * 7;
      }
    }

    if (doubleGiftsRef.current) {
      const active = engine.powerUpTimers.double_gifts > 0;
      doubleGiftsRef.current.visible = active;
      if (active) {
        doubleGiftsRef.current.rotation.y -= dt * 2.5;
        doubleGiftsRef.current.position.y = 1.65 + Math.sin(t * 4) * 0.1;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      <group ref={sleighGroupRef}>
        <SantaSleigh speedBoostActive={engine.powerUpTimers.speed > 0} />
        <SantaRig
          onMountRefs={(handles) => {
            rigHandlesRef.current = handles;
          }}
        />
      </group>

      {/* 1. Magic Shield Bubble */}
      <mesh ref={shieldRef} position={[0, 1.05, -0.05]} visible={false}>
        <icosahedronGeometry args={[1.55, 2]} />
        <meshStandardMaterial
          color="#7DD3FC"
          emissive="#38BDF8"
          emissiveIntensity={0.65}
          transparent
          opacity={0.32}
          roughness={0.1}
        />
      </mesh>

      {/* 2. Gift Magnet Energy Rings */}
      <group ref={magnetRef} position={[0, 0.95, 0]} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.45, 0.04, 8, 28]} />
          <meshStandardMaterial
            color="#F5B82E"
            emissive="#F5B82E"
            emissiveIntensity={1.1}
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.5, 0]}>
          <torusGeometry args={[1.35, 0.035, 8, 28]} />
          <meshStandardMaterial
            color="#C81E2B"
            emissive="#EF4444"
            emissiveIntensity={0.9}
          />
        </mesh>
      </group>

      {/* 3. Speed Boost Acceleration Ring */}
      <group ref={speedAuraRef} position={[0, 0.85, 0.7]} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.06, 8, 24]} />
          <meshStandardMaterial
            color="#F5B82E"
            emissive="#F59E0B"
            emissiveIntensity={1.4}
          />
        </mesh>
      </group>

      {/* 4. Double Gifts Golden Crown Aura */}
      <group ref={doubleGiftsRef} position={[0, 1.65, 0]} visible={false}>
        {[0, 1, 2, 3].map((i) => {
          const angle = (i / 4) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.95, 0, Math.sin(angle) * 0.95]}
            >
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial
                color="#F5B82E"
                emissive="#F5B82E"
                emissiveIntensity={1.3}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
