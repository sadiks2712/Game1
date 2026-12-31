import { LANE_POSITIONS } from '@/config/gameConfig';
import type {
  CollectibleKind,
  GameMode,
  LaneIndex,
  ObstacleKind,
  PowerUpType,
  WorldId,
} from '@/types/game';

export interface SpawnObstacleSpec {
  lane: LaneIndex;
  zOffset: number;
  kind: ObstacleKind;
  movePhase?: number;
  moveSpeed?: number;
}

export interface SpawnCollectibleSpec {
  lane: LaneIndex;
  zOffset: number;
  yOffset: number;
  kind: CollectibleKind;
  powerUpHint?: PowerUpType;
}

export interface SpawnWave {
  obstacles: SpawnObstacleSpec[];
  collectibles: SpawnCollectibleSpec[];
  waveDepth: number;
}

const POWERUP_LIST: PowerUpType[] = [
  'shield',
  'magnet',
  'speed',
  'double_gifts',
];

function randomChoice<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickTallObstacle(worldId: WorldId, mode: GameMode): ObstacleKind {
  if (mode === 'endless') {
    const pool: ObstacleKind[] = ['snowman', 'tree', 'ice_block'];
    return randomChoice(pool);
  }
  switch (worldId) {
    case 1:
      return Math.random() < 0.55 ? 'snowman' : 'tree';
    case 2:
      return randomChoice(['snowman', 'tree', 'ice_block', 'ice_block']);
    case 3:
      return randomChoice(['snowman', 'tree', 'ice_block']);
    case 4:
      return randomChoice(['ice_block', 'tree', 'snowman']);
  }
}

export function generateWave(
  worldId: WorldId,
  mode: GameMode,
  currentSpeed: number,
  distance: number
): SpawnWave {
  // Ensure generous reaction spacing that scales with speed
  const reactionGap = Math.max(19, currentSpeed * 0.92);
  const difficultyFactor =
    mode === 'endless'
      ? Math.min(1, distance / 1800)
      : (worldId - 1) / 3;

  const canUseIce = mode === 'endless' ? distance > 180 : worldId >= 2;
  const canUseMoving = mode === 'endless' ? distance > 420 : worldId >= 3;

  const roll = Math.random();
  const obstacles: SpawnObstacleSpec[] = [];
  const collectibles: SpawnCollectibleSpec[] = [];

  // 1. Gift Vault / Coin Fever wave (more common in Candy Kingdom World 3)
  const vaultChance = worldId === 3 && mode === 'story' ? 0.2 : 0.1;
  if (roll < vaultChance) {
    const safeLane = Math.floor(Math.random() * 3) as LaneIndex;
    const otherLanes = ([0, 1, 2] as LaneIndex[]).filter((l) => l !== safeLane);

    // Gate with 1 open lane and 2 jumpable barriers, followed by rich gifts
    obstacles.push({ lane: otherLanes[0], zOffset: 0, kind: 'wood_barrier' });
    obstacles.push({ lane: otherLanes[1], zOffset: 0, kind: 'wood_barrier' });

    for (let i = 0; i < 4; i++) {
      const z = -6 - i * 3.2;
      collectibles.push({
        lane: safeLane,
        zOffset: z,
        yOffset: 0.9,
        kind: i === 2 ? 'gift' : 'coin',
      });
      if (i === 3) {
        collectibles.push({
          lane: otherLanes[0],
          zOffset: z,
          yOffset: 0.9,
          kind: 'gift',
        });
      }
    }

    return { obstacles, collectibles, waveDepth: reactionGap + 14 };
  }

  // 2. Moving hazard wave (Worlds 3-4 or Endless > 420m)
  if (canUseMoving && roll < vaultChance + 0.18 + difficultyFactor * 0.1) {
    obstacles.push({
      lane: 1,
      zOffset: 0,
      kind: 'moving_hazard',
      movePhase: Math.random() * Math.PI * 2,
      moveSpeed: 1.9 + difficultyFactor * 1.1,
    });
    // Place coins in side lanes safely away
    const coinLane = Math.random() < 0.5 ? 0 : 2;
    collectibles.push({
      lane: coinLane as LaneIndex,
      zOffset: -4,
      yOffset: 0.9,
      kind: Math.random() < 0.35 ? 'mystery' : 'coin',
      powerUpHint: randomChoice(POWERUP_LIST),
    });
    return { obstacles, collectibles, waveDepth: reactionGap + 4 };
  }

  // 3. Jump + Slide combo row (always leaves at least 1 lane completely open OR jump/slide clear)
  if (roll < 0.48) {
    const lanes: LaneIndex[] = [0, 1, 2];
    const openLane = randomChoice(lanes);
    const remaining = lanes.filter((l) => l !== openLane);

    for (const lane of remaining) {
      const r = Math.random();
      if (r < 0.42) {
        obstacles.push({ lane, zOffset: 0, kind: 'wood_barrier' });
        // Arc of coins over jump barrier
        collectibles.push({ lane, zOffset: 0, yOffset: 2.1, kind: 'coin' });
      } else if (r < 0.78) {
        obstacles.push({ lane, zOffset: 0, kind: 'frost_arch' });
        // Coin/gift reward underneath slide arch
        collectibles.push({
          lane,
          zOffset: 0,
          yOffset: 0.55,
          kind: Math.random() < 0.3 ? 'gift' : 'coin',
        });
      } else {
        obstacles.push({
          lane,
          zOffset: 0,
          kind: canUseIce ? pickTallObstacle(worldId, mode) : 'snowman',
        });
      }
    }

    // Coin line in open lane
    for (let i = 0; i < 3; i++) {
      collectibles.push({
        lane: openLane,
        zOffset: -i * 3.0,
        yOffset: 0.9,
        kind: i === 1 && Math.random() < 0.25 ? 'gift' : 'coin',
      });
    }

    return { obstacles, collectibles, waveDepth: reactionGap + 6 };
  }

  // 4. Staggered S-curve slalom (2 obstacles spaced by half reactionGap)
  if (roll < 0.8) {
    const firstOpen = Math.floor(Math.random() * 3) as LaneIndex;
    const secondOpen = ((firstOpen + (Math.random() < 0.5 ? 1 : 2)) % 3) as LaneIndex;

    ([0, 1, 2] as LaneIndex[]).forEach((lane) => {
      if (lane !== firstOpen) {
        obstacles.push({
          lane,
          zOffset: 0,
          kind:
            Math.random() < 0.35
              ? 'wood_barrier'
              : pickTallObstacle(worldId, mode),
        });
      }
    });

    const secondZ = -(reactionGap * 0.68);
    ([0, 1, 2] as LaneIndex[]).forEach((lane) => {
      if (lane !== secondOpen) {
        obstacles.push({
          lane,
          zOffset: secondZ,
          kind:
            Math.random() < 0.4
              ? 'frost_arch'
              : pickTallObstacle(worldId, mode),
        });
      }
    });

    collectibles.push({
      lane: firstOpen,
      zOffset: 0,
      yOffset: 0.9,
      kind: 'coin',
    });
    collectibles.push({
      lane: secondOpen,
      zOffset: secondZ,
      yOffset: 0.9,
      kind: Math.random() < 0.22 ? 'mystery' : 'gift',
      powerUpHint: randomChoice(POWERUP_LIST),
    });

    return { obstacles, collectibles, waveDepth: reactionGap * 1.55 };
  }

  // 5. All-lane action wave: 2 tall blockers + 1 jumpable/slideable lane with bonus mystery box
  const actionLane = Math.floor(Math.random() * 3) as LaneIndex;
  const actionKind: ObstacleKind =
    Math.random() < 0.5 ? 'wood_barrier' : 'frost_arch';
  ([0, 1, 2] as LaneIndex[]).forEach((lane) => {
    if (lane === actionLane) {
      obstacles.push({ lane, zOffset: 0, kind: actionKind });
      collectibles.push({
        lane,
        zOffset: -3.5,
        yOffset: 0.95,
        kind: Math.random() < 0.4 ? 'mystery' : 'gift',
        powerUpHint: randomChoice(POWERUP_LIST),
      });
    } else {
      obstacles.push({
        lane,
        zOffset: 0,
        kind: pickTallObstacle(worldId, mode),
      });
    }
  });

  return { obstacles, collectibles, waveDepth: reactionGap + 4 };
}

export function laneToX(lane: LaneIndex): number {
  return LANE_POSITIONS[lane];
}
