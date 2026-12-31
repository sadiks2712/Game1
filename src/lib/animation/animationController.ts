'use client';

export type SantaAnimState =
  | 'idle'
  | 'ride'
  | 'lane_left'
  | 'lane_right'
  | 'jump_prep'
  | 'jump_air'
  | 'land'
  | 'slide'
  | 'hit_recoil'
  | 'victory'
  | 'game_over';

export type JackFrostAnimState =
  | 'villain_idle'
  | 'villain_entrance'
  | 'villain_cast'
  | 'villain_defeat';

export interface RigPoseTarget {
  torsoPitch: number;
  torsoRoll: number;
  torsoYaw: number;
  torsoBobY: number;
  headPitch: number;
  headYaw: number;
  leftArmPitch: number;
  leftArmRoll: number;
  rightArmPitch: number;
  rightArmRoll: number;
  hatTipPitch: number;
  beardSway: number;
  sleighPitch: number;
  sleighRoll: number;
  sleighYaw: number;
  sleighSquashY: number;
}

const STATE_PRIORITY: Record<SantaAnimState, number> = {
  idle: 0,
  ride: 1,
  lane_left: 2,
  lane_right: 2,
  land: 3,
  jump_prep: 4,
  jump_air: 4,
  slide: 4,
  hit_recoil: 6,
  victory: 10,
  game_over: 10,
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export class AnimationController {
  public santaState: SantaAnimState = 'idle';
  public villainState: JackFrostAnimState = 'villain_idle';
  private stateElapsed = 0;
  private villainElapsed = 0;
  private landImpulseTimer = 0;
  private hitImpulseTimer = 0;

  public pose: RigPoseTarget = {
    torsoPitch: 0,
    torsoRoll: 0,
    torsoYaw: 0,
    torsoBobY: 0,
    headPitch: 0,
    headYaw: 0,
    leftArmPitch: -0.45,
    leftArmRoll: 0.12,
    rightArmPitch: -0.45,
    rightArmRoll: -0.12,
    hatTipPitch: -0.25,
    beardSway: 0,
    sleighPitch: 0,
    sleighRoll: 0,
    sleighYaw: 0,
    sleighSquashY: 1,
  };

  public triggerLanding(): void {
    this.landImpulseTimer = 0.28;
    if (
      this.santaState !== 'victory' &&
      this.santaState !== 'game_over' &&
      this.santaState !== 'hit_recoil'
    ) {
      this.transitionSanta('land', true);
    }
  }

  public triggerHit(): void {
    this.hitImpulseTimer = 0.45;
    this.transitionSanta('hit_recoil', true);
  }

  public transitionSanta(next: SantaAnimState, force = false): void {
    if (this.santaState === next) return;
    if (!force && STATE_PRIORITY[next] < STATE_PRIORITY[this.santaState]) {
      return;
    }
    this.santaState = next;
    this.stateElapsed = 0;
  }

  public transitionVillain(next: JackFrostAnimState): void {
    if (this.villainState === next) return;
    this.villainState = next;
    this.villainElapsed = 0;
  }

  public syncFromGameplay(params: {
    phase: string;
    won?: boolean;
    isJumping: boolean;
    isSliding: boolean;
    vy: number;
    leanAngle: number;
    hitFlashTimer: number;
  }): void {
    if (params.phase === 'results') {
      this.transitionSanta(params.won ? 'victory' : 'game_over', true);
      return;
    }
    if (params.phase === 'menu' || params.phase === 'intro') {
      this.transitionSanta('idle', true);
      return;
    }
    if (this.hitImpulseTimer > 0 || params.hitFlashTimer > 0.1) {
      this.transitionSanta('hit_recoil', true);
      return;
    }
    if (params.isSliding) {
      this.transitionSanta('slide', true);
      return;
    }
    if (params.isJumping) {
      this.transitionSanta(params.vy > 8 ? 'jump_prep' : 'jump_air', true);
      return;
    }
    if (this.landImpulseTimer > 0) {
      this.transitionSanta('land', true);
      return;
    }
    if (params.leanAngle > 0.06) {
      this.transitionSanta('lane_left', true);
      return;
    }
    if (params.leanAngle < -0.06) {
      this.transitionSanta('lane_right', true);
      return;
    }
    this.transitionSanta('ride', true);
  }

  public update(dt: number, time: number, leanAngle: number, speed: number): void {
    this.stateElapsed += dt;
    this.villainElapsed += dt;
    if (this.landImpulseTimer > 0) {
      this.landImpulseTimer = Math.max(0, this.landImpulseTimer - dt);
    }
    if (this.hitImpulseTimer > 0) {
      this.hitImpulseTimer = Math.max(0, this.hitImpulseTimer - dt);
    }

    const breath = Math.sin(time * 2.4) * 0.025;
    const rideBounce = Math.sin(time * Math.max(6, speed * 0.55)) * 0.028;

    let targetTorsoPitch = 0.06;
    let targetTorsoRoll = leanAngle * 0.75;
    const targetTorsoYaw = leanAngle * 0.35;
    let targetBobY = breath;
    let targetHeadPitch = 0;
    let targetHeadYaw = Math.sin(time * 1.1) * 0.06;
    let targetLArmPitch = -0.55; // Holding sleigh reins
    let targetLArmRoll = 0.18;
    let targetRArmPitch = -0.55;
    let targetRArmRoll = -0.18;
    let targetHatPitch = -0.25 - Math.min(0.35, speed * 0.012);
    const targetBeardSway = Math.sin(time * 7.5) * 0.06;
    let targetSleighPitch = 0;
    let targetSleighRoll = leanAngle * 0.9;
    const targetSleighYaw = leanAngle * 0.25;
    let targetSleighSquashY = 1;

    switch (this.santaState) {
      case 'idle':
        targetTorsoPitch = breath * 0.4;
        targetLArmPitch = -0.25 + breath;
        targetRArmPitch = -0.25 - breath;
        targetSleighPitch = Math.sin(time * 1.5) * 0.015;
        break;
      case 'ride':
      case 'lane_left':
      case 'lane_right':
        targetBobY = rideBounce;
        targetTorsoPitch = 0.08 + rideBounce * 0.5;
        targetLArmPitch = -0.58 + Math.sin(time * 6) * 0.05;
        targetRArmPitch = -0.58 - Math.sin(time * 6) * 0.05;
        targetSleighPitch = rideBounce * 0.35;
        break;
      case 'jump_prep':
        targetTorsoPitch = -0.14;
        targetSleighPitch = 0.24;
        targetLArmPitch = -0.85;
        targetRArmPitch = -0.85;
        targetHatPitch = -0.05;
        break;
      case 'jump_air':
        targetTorsoPitch = 0.05;
        targetSleighPitch = 0.12;
        targetLArmPitch = -1.05;
        targetRArmPitch = -1.05;
        targetLArmRoll = 0.45;
        targetRArmRoll = -0.45;
        targetHatPitch = -0.45;
        break;
      case 'land':
        targetBobY = -0.12;
        targetTorsoPitch = 0.24;
        targetSleighPitch = -0.14;
        targetSleighSquashY = 0.88;
        break;
      case 'slide':
        targetBobY = -0.28;
        targetTorsoPitch = -0.68;
        targetHeadPitch = 0.38;
        targetLArmPitch = 0.2;
        targetRArmPitch = 0.2;
        targetSleighSquashY = 0.58;
        targetSleighPitch = -0.08;
        targetHatPitch = -0.58;
        break;
      case 'hit_recoil': {
        const recoil = Math.sin(this.stateElapsed * 24) * 0.22;
        targetTorsoPitch = -0.32;
        targetTorsoRoll = recoil;
        targetHeadPitch = -0.25;
        targetLArmPitch = -1.2;
        targetRArmPitch = -1.2;
        targetSleighRoll = recoil * 0.8;
        break;
      }
      case 'victory': {
        const cheer = Math.sin(time * 7.2) * 0.25;
        targetTorsoPitch = -0.08;
        targetBobY = Math.abs(Math.sin(time * 5)) * 0.08;
        targetHeadYaw = Math.sin(time * 2.8) * 0.18;
        targetLArmPitch = -2.4 + cheer;
        targetRArmPitch = -2.4 - cheer;
        targetLArmRoll = 0.45;
        targetRArmRoll = -0.45;
        break;
      }
      case 'game_over':
        targetTorsoPitch = 0.36;
        targetHeadPitch = 0.32;
        targetLArmPitch = -0.15;
        targetRArmPitch = -0.15;
        targetSleighPitch = 0.06;
        break;
    }

    const blend = 14;
    this.pose.torsoPitch = damp(this.pose.torsoPitch, targetTorsoPitch, blend, dt);
    this.pose.torsoRoll = damp(this.pose.torsoRoll, targetTorsoRoll, blend, dt);
    this.pose.torsoYaw = damp(this.pose.torsoYaw, targetTorsoYaw, blend, dt);
    this.pose.torsoBobY = damp(this.pose.torsoBobY, targetBobY, blend, dt);
    this.pose.headPitch = damp(this.pose.headPitch, targetHeadPitch, blend, dt);
    this.pose.headYaw = damp(this.pose.headYaw, targetHeadYaw, blend, dt);
    this.pose.leftArmPitch = damp(this.pose.leftArmPitch, targetLArmPitch, blend, dt);
    this.pose.leftArmRoll = damp(this.pose.leftArmRoll, targetLArmRoll, blend, dt);
    this.pose.rightArmPitch = damp(this.pose.rightArmPitch, targetRArmPitch, blend, dt);
    this.pose.rightArmRoll = damp(this.pose.rightArmRoll, targetRArmRoll, blend, dt);
    this.pose.hatTipPitch = damp(this.pose.hatTipPitch, targetHatPitch, 10, dt);
    this.pose.beardSway = damp(this.pose.beardSway, targetBeardSway, 12, dt);
    this.pose.sleighPitch = damp(this.pose.sleighPitch, targetSleighPitch, blend, dt);
    this.pose.sleighRoll = damp(this.pose.sleighRoll, targetSleighRoll, blend, dt);
    this.pose.sleighYaw = damp(this.pose.sleighYaw, targetSleighYaw, blend, dt);
    this.pose.sleighSquashY = damp(this.pose.sleighSquashY, targetSleighSquashY, 16, dt);
  }
}
