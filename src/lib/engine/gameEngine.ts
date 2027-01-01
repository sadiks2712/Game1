import {
  ENDLESS_CONFIG,
  getEndlessWorldForDistance,
  LANE_POSITIONS,
  PHYSICS_CONFIG,
  SCORE_CONFIG,
  WORLD_CONFIGS,
} from '@/config/gameConfig';
import { type MusicTheme, soundEngine } from '@/lib/audio/soundEngine';
import { generateWave, laneToX } from '@/lib/engine/spawner';
import type {
  ActivePowerUpState,
  CollectibleKind,
  GameMode,
  GamePhase,
  HudSnapshot,
  LaneIndex,
  ObstacleKind,
  PowerUpType,
  WorldId,
} from '@/types/game';

export const OBSTACLE_POOL_SIZE = 32;
export const COLLECTIBLE_POOL_SIZE = 48;

export interface PooledObstacle {
  active: boolean;
  kind: ObstacleKind;
  lane: LaneIndex;
  x: number;
  z: number;
  movePhase: number;
  moveSpeed: number;
  hitChecked: boolean;
}

export interface PooledCollectible {
  active: boolean;
  kind: CollectibleKind;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  powerUpHint?: PowerUpType;
}

export interface CollectBurstEvent {
  id: number;
  x: number;
  y: number;
  z: number;
  color: string;
}

export interface SantaRuntimeState {
  targetLane: LaneIndex;
  x: number;
  y: number;
  vy: number;
  isJumping: boolean;
  isSliding: boolean;
  pendingSlide: boolean;
  slideTimer: number;
  invulnTimer: number;
  runCycle: number;
  leanAngle: number;
  hitFlashTimer: number;
  justLandedTimer: number;
  cameraShake: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onTriggerPuzzle: (reason: 'story_end' | 'endless_bonus') => void;
  onGameOver: (summary: {
    mode: GameMode;
    worldId: WorldId;
    won: boolean;
    score: number;
    distance: number;
    coins: number;
    gifts: number;
    puzzlesSolved: number;
    durationSeconds: number;
    fragmentAwarded: boolean;
  }) => void;
}

const POWERUPS: PowerUpType[] = ['shield', 'magnet', 'speed', 'double_gifts'];

export class SantaGameEngine {
  public phase: GamePhase = 'menu';
  public mode: GameMode = 'story';
  public worldId: WorldId = 1;

  public santa: SantaRuntimeState = {
    targetLane: 1,
    x: 0,
    y: 0,
    vy: 0,
    isJumping: false,
    isSliding: false,
    pendingSlide: false,
    slideTimer: 0,
    invulnTimer: 0,
    runCycle: 0,
    leanAngle: 0,
    hitFlashTimer: 0,
    justLandedTimer: 0,
    cameraShake: 0,
  };

  public obstacles: PooledObstacle[] = [];
  public collectibles: PooledCollectible[] = [];

  public worldOffset = 0;
  public distance = 0;
  public coins = 0;
  public gifts = 0;
  public puzzlesSolved = 0;
  public lives: number = PHYSICS_CONFIG.maxLives;
  public speed = 15;
  public elapsedRunSeconds = 0;
  public countdownTimer = 0;
  public lastCountdownBeep = 0;
  public toastMessage: string | null = null;
  private toastTimer = 0;
  public wonLastRun = false;
  public recentBurst: CollectBurstEvent | null = null;
  private burstCounter = 0;

  public powerUpTimers: Record<PowerUpType, number> = {
    shield: 0,
    magnet: 0,
    speed: 0,
    double_gifts: 0,
  };

  private nextSpawnCursor = -52;
  private nextEndlessBonusMeter = ENDLESS_CONFIG.bonusPuzzleIntervalMeters;
  private storyPuzzleTriggered = false;
  private hudEmitAccumulator = 0;
  private callbacks: EngineCallbacks | null = null;

  public startingWorldId: WorldId = 1;
  private endlessAutoSwitch = true;
  private endlessWorldDurationMeters = 1000;
  private lastEndlessWorldStep = 0;
  private worldTransitionTimer = 0;
  public worldTransitionBanner: {
    worldId: WorldId;
    worldName: string;
    subtitle: string;
  } | null = null;

  constructor() {
    for (let i = 0; i < OBSTACLE_POOL_SIZE; i++) {
      this.obstacles.push({
        active: false,
        kind: 'snowman',
        lane: 1,
        x: 0,
        z: 100,
        movePhase: 0,
        moveSpeed: 0,
        hitChecked: false,
      });
    }
    for (let i = 0; i < COLLECTIBLE_POOL_SIZE; i++) {
      this.collectibles.push({
        active: false,
        kind: 'coin',
        lane: 1,
        x: 0,
        y: 0.9,
        z: 100,
      });
    }
  }

  public setCallbacks(callbacks: EngineCallbacks): void {
    this.callbacks = callbacks;
  }

  public startRun(
    mode: GameMode,
    worldId: WorldId,
    endlessOptions?: { autoSwitch?: boolean; worldDurationMeters?: number }
  ): void {
    this.mode = mode;
    this.worldId = worldId;
    this.startingWorldId = worldId;
    this.endlessAutoSwitch = endlessOptions?.autoSwitch ?? this.endlessAutoSwitch;
    this.endlessWorldDurationMeters =
      endlessOptions?.worldDurationMeters ?? this.endlessWorldDurationMeters;
    this.lastEndlessWorldStep = 0;
    this.worldTransitionTimer = 0;
    this.worldTransitionBanner = null;
    this.phase = 'playing';

    this.santa = {
      targetLane: 1,
      x: 0,
      y: 0,
      vy: 0,
      isJumping: false,
      isSliding: false,
      pendingSlide: false,
      slideTimer: 0,
      invulnTimer: 0,
      runCycle: 0,
      leanAngle: 0,
      hitFlashTimer: 0,
      justLandedTimer: 0,
      cameraShake: 0,
    };
    this.wonLastRun = false;
    this.recentBurst = null;

    for (const obs of this.obstacles) {
      obs.active = false;
      obs.z = 100;
    }
    for (const col of this.collectibles) {
      col.active = false;
      col.z = 100;
    }

    this.worldOffset = 0;
    this.distance = 0;
    this.coins = 0;
    this.gifts = 0;
    this.puzzlesSolved = 0;
    this.lives = PHYSICS_CONFIG.maxLives;
    this.elapsedRunSeconds = 0;
    this.countdownTimer = 0;
    this.lastCountdownBeep = 0;
    this.storyPuzzleTriggered = false;
    this.nextEndlessBonusMeter = ENDLESS_CONFIG.bonusPuzzleIntervalMeters;
    this.toastMessage = null;
    this.toastTimer = 0;

    this.powerUpTimers = {
      shield: 0,
      magnet: 0,
      speed: 0,
      double_gifts: 0,
    };

    this.speed =
      mode === 'endless'
        ? ENDLESS_CONFIG.baseSpeed
        : WORLD_CONFIGS[worldId].baseSpeed;

    // Seed initial waves ahead of Santa
    this.nextSpawnCursor = -52;
    while (this.nextSpawnCursor > -135) {
      this.spawnNextWaveAt(this.nextSpawnCursor);
    }

    soundEngine.unlock();
    soundEngine.startAmbience(worldId);
    soundEngine.startMusic(`story_${worldId}` as MusicTheme);
    this.emitHud();
  }

  public updateEndlessOptions(
    autoSwitch: boolean,
    worldDurationMeters: number
  ): void {
    this.endlessAutoSwitch = autoSwitch;
    this.endlessWorldDurationMeters = Math.max(250, worldDurationMeters);
    if (this.mode === 'endless' && this.endlessWorldDurationMeters > 0) {
      // Align step index cleanly so changing duration mid-run does not trigger stale jumps
      this.lastEndlessWorldStep = Math.floor(
        this.distance / this.endlessWorldDurationMeters
      );
    }
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    if (phase === 'menu') {
      soundEngine.setPaused(false);
      soundEngine.startMusic('menu');
      soundEngine.stopAmbience();
    } else if (phase === 'results') {
      soundEngine.stopAmbience();
    }
    this.emitHud();
  }

  public pause(): void {
    if (this.phase === 'playing' || this.phase === 'countdown') {
      this.phase = 'paused';
      soundEngine.setPaused(true);
      soundEngine.playPause();
      this.emitHud();
    }
  }

  public resumeWithCountdown(): void {
    if (this.phase === 'paused' || this.phase === 'puzzle') {
      this.phase = 'countdown';
      this.countdownTimer = PHYSICS_CONFIG.countdownSeconds;
      this.lastCountdownBeep = Math.ceil(this.countdownTimer);
      soundEngine.setPaused(false);
      soundEngine.playResume();
      soundEngine.playCountdownTick();
      this.emitHud();
    }
  }

  public moveLeft(): void {
    if (this.phase !== 'playing') return;
    if (this.santa.targetLane > 0) {
      this.santa.targetLane = (this.santa.targetLane - 1) as LaneIndex;
      soundEngine.playMove();
    }
  }

  public moveRight(): void {
    if (this.phase !== 'playing') return;
    if (this.santa.targetLane < 2) {
      this.santa.targetLane = (this.santa.targetLane + 1) as LaneIndex;
      soundEngine.playMove();
    }
  }

  public jump(): void {
    if (this.phase !== 'playing') return;
    if (!this.santa.isJumping) {
      this.santa.isJumping = true;
      this.santa.isSliding = false;
      this.santa.pendingSlide = false;
      this.santa.slideTimer = 0;
      this.santa.vy = PHYSICS_CONFIG.jumpVelocity;
      soundEngine.playJump();
    }
  }

  public slide(): void {
    if (this.phase !== 'playing') return;
    if (this.santa.isJumping) {
      // Fast-fall and queue full ground slide upon landing
      this.santa.vy = Math.min(this.santa.vy, -20);
      this.santa.pendingSlide = true;
      return;
    }
    if (!this.santa.isSliding) {
      this.santa.isSliding = true;
      this.santa.slideTimer = PHYSICS_CONFIG.slideDuration;
      soundEngine.playSlide();
    } else if (this.santa.slideTimer < 0.25) {
      this.santa.slideTimer = PHYSICS_CONFIG.slideDuration;
    }
  }

  public getCurrentScore(): number {
    return (
      Math.floor(this.distance) * SCORE_CONFIG.perMeter +
      this.coins * SCORE_CONFIG.perCoin +
      this.gifts * SCORE_CONFIG.perGift +
      this.puzzlesSolved * SCORE_CONFIG.perPuzzle
    );
  }

  public resolvePuzzle(solved: boolean, reason: 'story_end' | 'endless_bonus'): void {
    if (reason === 'story_end') {
      if (solved) {
        this.puzzlesSolved += 1;
        this.wonLastRun = true;
        soundEngine.setMusicTheme('victory');
        soundEngine.playVictory();
        this.phase = 'results';
        soundEngine.stopAmbience();
        this.emitHud();
        this.callbacks?.onGameOver({
          mode: this.mode,
          worldId: this.worldId,
          won: true,
          score: this.getCurrentScore(),
          distance: Math.floor(this.distance),
          coins: this.coins,
          gifts: this.gifts,
          puzzlesSolved: this.puzzlesSolved,
          durationSeconds: Math.round(this.elapsedRunSeconds),
          fragmentAwarded: true,
        });
      }
      return;
    }

    // Endless bonus puzzle
    if (solved) {
      this.puzzlesSolved += 1;
      this.gifts += 2;
      this.showToast('Bonus Solved! +200 pts & +2 Gifts');
    } else {
      this.showToast('Keep running! Next bonus at +1,000m');
    }
    soundEngine.setMusicTheme(`story_${this.worldId}` as MusicTheme);
    this.resumeWithCountdown();
  }

  public skipEndlessBonusPuzzle(): void {
    soundEngine.setMusicTheme(`story_${this.worldId}` as MusicTheme);
    this.resumeWithCountdown();
  }

  public update(rawDelta: number): void {
    const dt = Math.min(rawDelta, 0.05);

    if (this.phase === 'countdown') {
      this.countdownTimer -= dt;
      const ceilVal = Math.ceil(this.countdownTimer);
      if (ceilVal > 0 && ceilVal < this.lastCountdownBeep) {
        this.lastCountdownBeep = ceilVal;
        soundEngine.playCountdownTick();
      }
      if (this.countdownTimer <= 0) {
        this.countdownTimer = 0;
        this.phase = 'playing';
        soundEngine.playCountdownGo();
      }
      this.hudEmitAccumulator += dt;
      if (this.hudEmitAccumulator >= 0.08 || this.phase === 'playing') {
        this.hudEmitAccumulator = 0;
        this.emitHud();
      }
      return;
    }

    if (this.phase !== 'playing') {
      return;
    }

    this.elapsedRunSeconds += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastMessage = null;
      }
    }

    if (this.worldTransitionTimer > 0) {
      this.worldTransitionTimer -= dt;
      if (this.worldTransitionTimer <= 0) {
        this.worldTransitionTimer = 0;
        this.worldTransitionBanner = null;
      }
    }

    // Update power-up timers
    for (const key of POWERUPS) {
      if (this.powerUpTimers[key] > 0) {
        this.powerUpTimers[key] = Math.max(0, this.powerUpTimers[key] - dt);
      }
    }

    // Compute current base speed & speed boost
    let baseSpeed: number;
    if (this.mode === 'endless') {
      baseSpeed = Math.min(
        ENDLESS_CONFIG.maxSpeed,
        ENDLESS_CONFIG.baseSpeed +
          this.elapsedRunSeconds * ENDLESS_CONFIG.speedRampPerSecond
      );
    } else {
      const worldCfg = WORLD_CONFIGS[this.worldId];
      const t = Math.min(1, this.elapsedRunSeconds / worldCfg.durationSeconds);
      baseSpeed =
        worldCfg.baseSpeed + (worldCfg.maxSpeed - worldCfg.baseSpeed) * t;
    }

    this.speed =
      this.powerUpTimers.speed > 0
        ? baseSpeed * PHYSICS_CONFIG.speedBoostMultiplier
        : baseSpeed;

    const travel = this.speed * dt;
    this.distance += travel;
    this.worldOffset += travel;

    // Automatic distance-based world switching in Endless Rush
    if (
      this.mode === 'endless' &&
      this.endlessAutoSwitch &&
      this.endlessWorldDurationMeters > 0
    ) {
      const stepIndex = Math.floor(
        this.distance / this.endlessWorldDurationMeters
      );
      if (stepIndex > this.lastEndlessWorldStep) {
        this.lastEndlessWorldStep = stepIndex;
        const nextWorld = getEndlessWorldForDistance(
          this.startingWorldId,
          this.distance,
          this.endlessWorldDurationMeters,
          true
        );
        if (nextWorld !== this.worldId) {
          this.worldId = nextWorld;
          const cfg = WORLD_CONFIGS[nextWorld];
          this.worldTransitionTimer = 2.6;
          this.worldTransitionBanner = {
            worldId: nextWorld,
            worldName: cfg.name,
            subtitle: cfg.subtitle,
          };
          soundEngine.startAmbience(nextWorld);
          soundEngine.startMusic(`story_${nextWorld}` as MusicTheme);
          soundEngine.playWorldUnlock();
          this.emitHud();
        }
      }
    }

    // Santa lane interpolation & lean
    const targetX = LANE_POSITIONS[this.santa.targetLane];
    const diffX = targetX - this.santa.x;
    this.santa.x += diffX * Math.min(1, PHYSICS_CONFIG.laneLerpSpeed * dt);
    this.santa.leanAngle = Math.max(-0.32, Math.min(0.32, -diffX * 0.12));

    // Jump physics
    if (this.santa.isJumping) {
      this.santa.y += this.santa.vy * dt;
      this.santa.vy += PHYSICS_CONFIG.gravity * dt;
      if (this.santa.y <= 0) {
        this.santa.y = 0;
        this.santa.vy = 0;
        this.santa.isJumping = false;
        this.santa.justLandedTimer = 0.22;
        this.santa.cameraShake = Math.max(this.santa.cameraShake, 0.14);
        if (this.santa.pendingSlide) {
          this.santa.pendingSlide = false;
          this.santa.isSliding = true;
          this.santa.slideTimer = PHYSICS_CONFIG.slideDuration;
          soundEngine.playSlide();
        } else {
          soundEngine.playLand();
        }
      }
    }

    if (this.santa.justLandedTimer > 0) {
      this.santa.justLandedTimer = Math.max(0, this.santa.justLandedTimer - dt);
    }
    if (this.santa.cameraShake > 0) {
      this.santa.cameraShake = Math.max(0, this.santa.cameraShake - dt * 2.4);
    }

    // Slide timer
    if (this.santa.isSliding) {
      this.santa.slideTimer -= dt;
      if (this.santa.slideTimer <= 0) {
        this.santa.isSliding = false;
        this.santa.slideTimer = 0;
      }
    }

    // Invulnerability timer
    if (this.santa.invulnTimer > 0) {
      this.santa.invulnTimer = Math.max(0, this.santa.invulnTimer - dt);
    }
    if (this.santa.hitFlashTimer > 0) {
      this.santa.hitFlashTimer = Math.max(0, this.santa.hitFlashTimer - dt);
    }

    this.santa.runCycle += dt * (this.speed * 0.72);

    // Advance spawn cursor toward +Z as world moves, spawn new waves in -Z
    this.nextSpawnCursor += travel;
    while (this.nextSpawnCursor > -128) {
      this.spawnNextWaveAt(this.nextSpawnCursor - 24);
    }

    // Update obstacles & check collisions
    const santaHeight = this.santa.isSliding
      ? PHYSICS_CONFIG.santaSlideHeight
      : PHYSICS_CONFIG.santaHitboxHeight;
    const santaBottom = this.santa.y;
    const santaTop = this.santa.y + santaHeight;
    const santaHalfW = PHYSICS_CONFIG.santaHitboxWidth * 0.5;
    const santaHalfD = PHYSICS_CONFIG.santaHitboxDepth * 0.5;

    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      obs.z += travel;

      if (obs.kind === 'moving_hazard') {
        obs.movePhase += obs.moveSpeed * dt;
        obs.x = Math.sin(obs.movePhase) * LANE_POSITIONS[2];
      }

      if (obs.z > 14) {
        obs.active = false;
        continue;
      }

      // Collision check near z = 0
      if (!obs.hitChecked && Math.abs(obs.z) < 1.15 + santaHalfD) {
        const hit = this.checkObstacleCollision(
          obs,
          santaBottom,
          santaTop,
          santaHalfW
        );
        if (hit) {
          obs.hitChecked = true;
          this.handleHit();
          if (this.phase !== 'playing') {
            return;
          }
        }
      }
    }

    // Update collectibles & magnet pull
    const magnetActive = this.powerUpTimers.magnet > 0;
    for (const col of this.collectibles) {
      if (!col.active) continue;
      col.z += travel;

      if (magnetActive) {
        const dx = this.santa.x - col.x;
        const dy = this.santa.y + 0.9 - col.y;
        const dz = 0 - col.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < PHYSICS_CONFIG.magnetRadius * PHYSICS_CONFIG.magnetRadius) {
          const pull = Math.min(1, dt * 11);
          col.x += dx * pull;
          col.y += dy * pull;
          col.z += dz * pull;
        }
      }

      if (col.z > 14) {
        col.active = false;
        continue;
      }

      const dx = Math.abs(col.x - this.santa.x);
      const dy = Math.abs(col.y - (this.santa.y + 0.85));
      const dz = Math.abs(col.z);
      if (dx < 1.05 && dy < 1.35 && dz < 1.25) {
        col.active = false;
        this.handleCollect(col);
      }
    }

    // Check Story Mode completion (~90s)
    if (
      this.mode === 'story' &&
      !this.storyPuzzleTriggered &&
      this.elapsedRunSeconds >= WORLD_CONFIGS[this.worldId].durationSeconds
    ) {
      this.storyPuzzleTriggered = true;
      this.phase = 'puzzle';
      soundEngine.playPuzzleOpen();
      soundEngine.setMusicTheme('puzzle');
      this.emitHud();
      this.callbacks?.onTriggerPuzzle('story_end');
      return;
    }

    // Check Endless Mode 1000m bonus puzzle
    if (
      this.mode === 'endless' &&
      this.distance >= this.nextEndlessBonusMeter
    ) {
      this.nextEndlessBonusMeter += ENDLESS_CONFIG.bonusPuzzleIntervalMeters;
      this.phase = 'puzzle';
      soundEngine.playPuzzleOpen();
      soundEngine.setMusicTheme('puzzle');
      this.emitHud();
      this.callbacks?.onTriggerPuzzle('endless_bonus');
      return;
    }

    this.hudEmitAccumulator += dt;
    if (this.hudEmitAccumulator >= 0.08) {
      this.hudEmitAccumulator = 0;
      this.emitHud();
    }
  }

  private checkObstacleCollision(
    obs: PooledObstacle,
    santaBottom: number,
    santaTop: number,
    santaHalfW: number
  ): boolean {
    const obsHalfW =
      obs.kind === 'frost_arch'
        ? 1.15
        : obs.kind === 'moving_hazard'
          ? 0.72
          : 0.78;
    if (Math.abs(obs.x - this.santa.x) > obsHalfW + santaHalfW) {
      return false;
    }

    switch (obs.kind) {
      case 'wood_barrier':
        // Low barrier: jump over!
        return santaBottom < 0.76;
      case 'frost_arch':
        // Overhead arch: slide under!
        return santaTop > 1.12;
      case 'moving_hazard':
        return santaBottom < 1.55;
      case 'snowman':
      case 'ice_block':
      case 'tree':
        return santaBottom < 2.25;
    }
  }

  private handleHit(): void {
    // Speed boost grants safety from hits
    if (this.powerUpTimers.speed > 0 || this.santa.invulnTimer > 0) {
      return;
    }

    // Magic shield absorbs 1 hit
    if (this.powerUpTimers.shield > 0) {
      this.powerUpTimers.shield = 0;
      this.santa.invulnTimer = PHYSICS_CONFIG.hitSafetyDuration;
      this.santa.hitFlashTimer = 0.35;
      this.santa.cameraShake = 0.35;
      soundEngine.playShieldBlock();
      this.showToast('Magic Shield blocked the hit!');
      this.emitHud();
      return;
    }

    this.lives -= 1;
    this.santa.invulnTimer = PHYSICS_CONFIG.hitSafetyDuration;
    this.santa.hitFlashTimer = 0.5;
    this.santa.cameraShake = 0.55;
    soundEngine.playHit();

    if (this.lives <= 0) {
      this.lives = 0;
      this.santa.isSliding = false;
      this.santa.pendingSlide = false;
      this.wonLastRun = false;
      this.phase = 'results';
      soundEngine.stopAmbience();
      soundEngine.setMusicTheme('game_over');
      soundEngine.playGameOver();
      this.emitHud();
      this.callbacks?.onGameOver({
        mode: this.mode,
        worldId: this.worldId,
        won: false,
        score: this.getCurrentScore(),
        distance: Math.floor(this.distance),
        coins: this.coins,
        gifts: this.gifts,
        puzzlesSolved: this.puzzlesSolved,
        durationSeconds: Math.round(this.elapsedRunSeconds),
        fragmentAwarded: false,
      });
      return;
    }

    this.showToast(`Ouch! ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left`);
    this.emitHud();
  }

  private handleCollect(col: PooledCollectible): void {
    const giftMultiplier = this.powerUpTimers.double_gifts > 0 ? 2 : 1;
    this.burstCounter += 1;
    const burstColor =
      col.kind === 'coin'
        ? '#F5B82E'
        : col.kind === 'gift'
          ? '#C81E2B'
          : col.kind === 'mystery'
            ? '#A855F7'
            : '#7DD3FC';
    this.recentBurst = {
      id: this.burstCounter,
      x: col.x,
      y: col.y,
      z: col.z,
      color: burstColor,
    };

    switch (col.kind) {
      case 'coin':
        this.coins += 1;
        soundEngine.playCollectCoin();
        break;
      case 'gift':
        this.gifts += 1 * giftMultiplier;
        soundEngine.playCollectGift();
        break;
      case 'fragment':
        this.gifts += 2 * giftMultiplier;
        soundEngine.playFragmentCollect();
        break;
      case 'mystery': {
        const roll = Math.random();
        if (roll < 0.72) {
          const p =
            col.powerUpHint ??
            POWERUPS[Math.floor(Math.random() * POWERUPS.length)];
          this.powerUpTimers[p] = PHYSICS_CONFIG.powerUpDuration;
          soundEngine.playPowerUp(p);
          const labels: Record<PowerUpType, string> = {
            shield: 'Magic Shield! Blocks 1 hit (8s)',
            magnet: 'Gift Magnet! Pulls items in (8s)',
            speed: 'Sleigh Speed Boost! Invincible (8s)',
            double_gifts: 'Double Gifts! 2x gift value (8s)',
          };
          this.showToast(labels[p]);
        } else if (roll < 0.86) {
          this.coins += 25;
          soundEngine.playMysteryBox();
          this.showToast('Mystery Bonus: +25 Coins!');
        } else {
          this.gifts += 2 * giftMultiplier;
          soundEngine.playMysteryBox();
          this.showToast(`Mystery Bonus: +${2 * giftMultiplier} Gifts!`);
        }
        break;
      }
    }

    this.emitHud();
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastTimer = 2.4;
  }

  private spawnNextWaveAt(anchorZ: number): void {
    const wave = generateWave(this.worldId, this.mode, this.speed, this.distance);

    for (const spec of wave.obstacles) {
      const slot = this.obstacles.find((o) => !o.active);
      if (!slot) break;
      slot.active = true;
      slot.kind = spec.kind;
      slot.lane = spec.lane;
      slot.x = laneToX(spec.lane);
      slot.z = anchorZ + spec.zOffset;
      slot.movePhase = spec.movePhase ?? 0;
      slot.moveSpeed = spec.moveSpeed ?? 0;
      slot.hitChecked = false;
    }

    for (const spec of wave.collectibles) {
      const slot = this.collectibles.find((c) => !c.active);
      if (!slot) break;
      slot.active = true;
      slot.kind = spec.kind;
      slot.lane = spec.lane;
      slot.x = laneToX(spec.lane);
      slot.y = spec.yOffset;
      slot.z = anchorZ + spec.zOffset;
      slot.powerUpHint = spec.powerUpHint;
    }

    this.nextSpawnCursor = anchorZ - wave.waveDepth;
  }

  public getHudSnapshot(): HudSnapshot {
    const activePowerUps: ActivePowerUpState[] = [];
    for (const type of POWERUPS) {
      const remaining = this.powerUpTimers[type];
      if (remaining > 0) {
        activePowerUps.push({
          type,
          remaining,
          duration: PHYSICS_CONFIG.powerUpDuration,
        });
      }
    }

    const worldDuration = WORLD_CONFIGS[this.worldId].durationSeconds;
    const storyProgress =
      this.mode === 'story'
        ? Math.min(1, this.elapsedRunSeconds / worldDuration)
        : 0;
    const storyTimeRemaining =
      this.mode === 'story'
        ? Math.max(0, Math.ceil(worldDuration - this.elapsedRunSeconds))
        : 0;

    return {
      phase: this.phase,
      mode: this.mode,
      worldId: this.worldId,
      score: this.getCurrentScore(),
      distance: Math.floor(this.distance),
      coins: this.coins,
      gifts: this.gifts,
      puzzlesSolved: this.puzzlesSolved,
      lives: this.lives,
      maxLives: PHYSICS_CONFIG.maxLives,
      speed: Math.round(this.speed * 10) / 10,
      storyProgress,
      storyTimeRemaining,
      activePowerUps,
      hasShield: this.powerUpTimers.shield > 0,
      isInvulnerable:
        this.santa.invulnTimer > 0 || this.powerUpTimers.speed > 0,
      countdownSeconds: Math.ceil(this.countdownTimer),
      toastMessage: this.toastMessage,
      worldTransitionBanner: this.worldTransitionBanner,
    };
  }

  private emitHud(): void {
    this.callbacks?.onHudUpdate(this.getHudSnapshot());
  }
}
