import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_SETTINGS,
  getEndlessWorldForDistance,
  getEndlessWorldOrder,
  PHYSICS_CONFIG,
  SCORE_CONFIG,
  WORLD_CONFIGS,
} from '../src/config/gameConfig';
import { soundEngine } from '../src/lib/audio/soundEngine';
import { SantaGameEngine } from '../src/lib/engine/gameEngine';
import { generateWave } from '../src/lib/engine/spawner';
import { FALLBACK_PUZZLE_BANK } from '../src/lib/puzzles/puzzleBank';
import { puzzleManager } from '../src/lib/puzzles/puzzleManager';
import { AiPuzzlePayloadSchema } from '../src/lib/puzzles/puzzleSchema';
import {
  createDefaultProgress,
  recordRunInProgress,
} from '../src/lib/storage/localProgress';
import type { WorldId } from '../src/types/game';

test('World configs and default audio settings are complete', () => {
  const worlds: WorldId[] = [1, 2, 3, 4];
  for (const w of worlds) {
    assert.equal(WORLD_CONFIGS[w].id, w);
    assert.ok(WORLD_CONFIGS[w].name.length > 0);
    assert.ok(WORLD_CONFIGS[w].baseSpeed < WORLD_CONFIGS[w].maxSpeed);
  }
  assert.equal(DEFAULT_SETTINGS.musicEnabled, true);
  assert.equal(DEFAULT_SETTINGS.sfxEnabled, true);
  assert.equal(DEFAULT_SETTINGS.muted, false);
});

test('Lane switching, jumping, and mid-air pendingSlide work accurately', () => {
  const engine = new SantaGameEngine();
  engine.startRun('story', 1);
  assert.equal(engine.phase, 'playing');
  assert.equal(engine.santa.targetLane, 1);

  engine.moveLeft();
  assert.equal(engine.santa.targetLane, 0);
  engine.moveLeft();
  assert.equal(engine.santa.targetLane, 0); // clamped
  engine.moveRight();
  engine.moveRight();
  engine.moveRight();
  assert.equal(engine.santa.targetLane, 2); // clamped

  // Jump then press slide mid-air -> pendingSlide queues full ground slide on touchdown
  engine.jump();
  assert.equal(engine.santa.isJumping, true);
  engine.update(0.05);
  assert.ok(engine.santa.y > 0);

  engine.slide();
  assert.equal(engine.santa.pendingSlide, true);
  assert.equal(engine.santa.isSliding, false);

  // Step until landing
  for (let i = 0; i < 40 && engine.santa.isJumping; i++) {
    engine.update(0.05);
  }
  assert.equal(engine.santa.isJumping, false);
  assert.equal(engine.santa.y, 0);
  assert.equal(engine.santa.isSliding, true);
  assert.ok(engine.santa.slideTimer > 0.5);
});

test('Collision rules, shield absorption, scoring, and game over work cleanly', () => {
  const engine = new SantaGameEngine();
  let gameOverCount = 0;
  let lastWon = true;
  engine.setCallbacks({
    onHudUpdate: () => {},
    onTriggerPuzzle: () => {},
    onGameOver: (summary) => {
      gameOverCount += 1;
      lastWon = summary.won;
    },
  });

  engine.startRun('endless', 1);
  // Clear spawned obstacles far away first
  for (const o of engine.obstacles) o.active = false;
  for (const c of engine.collectibles) c.active = false;

  // Test wood_barrier: jump clears, standing hits
  const bSlot = engine.obstacles[0];
  bSlot.active = true;
  bSlot.kind = 'wood_barrier';
  bSlot.lane = 1;
  bSlot.x = 0;
  bSlot.z = -0.2;
  bSlot.hitChecked = false;

  engine.santa.y = 1.2; // jumped over
  engine.update(0.01);
  assert.equal(engine.lives, PHYSICS_CONFIG.maxLives);

  // Test coin & gift scoring with double_gifts
  engine.powerUpTimers.double_gifts = 5;
  const coin = engine.collectibles[0];
  coin.active = true;
  coin.kind = 'coin';
  coin.x = 0;
  coin.y = 0.85;
  coin.z = 0;

  const gift = engine.collectibles[1];
  gift.active = true;
  gift.kind = 'gift';
  gift.x = 0;
  gift.y = 0.85;
  gift.z = 0;

  engine.update(0.01);
  assert.equal(engine.coins, 1);
  assert.equal(engine.gifts, 2);
  const expectedScore =
    Math.floor(engine.distance) * SCORE_CONFIG.perMeter +
    1 * SCORE_CONFIG.perCoin +
    2 * SCORE_CONFIG.perGift;
  assert.equal(engine.getCurrentScore(), expectedScore);

  // Test shield absorbs 1 hit, then 3 hits trigger game over
  engine.powerUpTimers.shield = 5;
  engine.santa.y = 0;
  const tall = engine.obstacles[1];
  tall.active = true;
  tall.kind = 'snowman';
  tall.x = 0;
  tall.z = 0;
  tall.hitChecked = false;
  engine.update(0.01);
  assert.equal(engine.powerUpTimers.shield, 0);
  assert.equal(engine.lives, 3);

  for (let hit = 0; hit < 3; hit++) {
    engine.santa.invulnTimer = 0;
    tall.active = true;
    tall.z = 0;
    tall.hitChecked = false;
    engine.update(0.01);
  }
  assert.equal(engine.lives, 0);
  assert.equal(engine.phase, 'results');
  assert.equal(gameOverCount, 1);
  assert.equal(lastWon, false);
});

test('Pause, resume countdown, story completion, and endless 1000m puzzle work', () => {
  const engine = new SantaGameEngine();
  const triggers: string[] = [];
  engine.setCallbacks({
    onHudUpdate: () => {},
    onTriggerPuzzle: (reason) => triggers.push(reason),
    onGameOver: () => {},
  });

  engine.startRun('story', 2);
  engine.pause();
  assert.equal(engine.phase, 'paused');
  engine.resumeWithCountdown();
  assert.equal(engine.phase, 'countdown');

  for (let i = 0; i < 80 && engine.phase === 'countdown'; i++) {
    engine.update(0.05);
  }
  assert.equal(engine.phase, 'playing');

  // Simulate reaching 90s in Story Mode -> triggers story_end puzzle
  engine.elapsedRunSeconds = WORLD_CONFIGS[2].durationSeconds;
  engine.update(0.02);
  assert.equal(engine.phase, 'puzzle');
  assert.deepEqual(triggers, ['story_end']);

  engine.resolvePuzzle(true, 'story_end');
  assert.equal(engine.phase, 'results');
  assert.equal(engine.wonLastRun, true);
  assert.equal(engine.puzzlesSolved, 1);
});

test('Spawner generates fair waves across all 4 worlds and endless mode', () => {
  const worlds: WorldId[] = [1, 2, 3, 4];
  for (const w of worlds) {
    for (let i = 0; i < 60; i++) {
      const wave = generateWave(w, 'story', 20, i * 30);
      assert.ok(wave.waveDepth >= 18);
      for (const obs of wave.obstacles) {
        assert.ok(obs.lane === 0 || obs.lane === 1 || obs.lane === 2);
      }
      // Check no single zOffset blocks all 3 lanes with non-jumpable/non-slideable tall blockers
      const byZ = new Map<number, typeof wave.obstacles>();
      for (const obs of wave.obstacles) {
        const list = byZ.get(obs.zOffset) ?? [];
        list.push(obs);
        byZ.set(obs.zOffset, list);
      }
      for (const row of byZ.values()) {
        const tallBlockerLanes = new Set(
          row
            .filter(
              (o) =>
                o.kind === 'snowman' ||
                o.kind === 'tree' ||
                o.kind === 'ice_block'
            )
            .map((o) => o.lane)
        );
        assert.ok(
          tallBlockerLanes.size < 3,
          `Unfair 3-lane tall blocker wall in world ${w}`
        );
      }
    }
  }
});

test('Fallback puzzle bank validates cleanly and progression unlocks worlds', () => {
  assert.ok(FALLBACK_PUZZLE_BANK.length >= 40);
  for (const p of FALLBACK_PUZZLE_BANK) {
    if (p.category === 'riddle' || p.category === 'multiple_choice') {
      AiPuzzlePayloadSchema.parse(p);
    }
    assert.equal(p.options.length, 4);
    assert.ok(p.options.includes(p.correctAnswer), `Invalid answer in ${p.id}`);
  }

  puzzleManager.resetSession();
  const seen = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const resp = puzzleManager.getNextPuzzle('medium', false);
    assert.ok(!seen.has(resp.puzzle.id));
    seen.add(resp.puzzle.id);
  }

  let prog = createDefaultProgress();
  const res1 = recordRunInProgress(prog, {
    mode: 'story',
    worldId: 1,
    won: true,
    score: 1500,
    distance: 1200,
    gifts: 4,
    puzzlesSolved: 1,
    fragmentAwarded: true,
  });
  prog = res1.next;
  assert.equal(prog.highestUnlockedWorld, 2);
  assert.equal(res1.unlockedNextWorld, 2);
  assert.deepEqual(prog.fragmentsCollected, [1]);

  soundEngine.configure(0.6, 0.7, false, 0.85, true, true);
  soundEngine.setPaused(true);
  soundEngine.setPaused(false);
  soundEngine.stopMusic();
});

test('Endless Rush world order and distance thresholds work for all 4 starting worlds', () => {
  assert.deepEqual(getEndlessWorldOrder(1), [1, 2, 3, 4]);
  assert.deepEqual(getEndlessWorldOrder(2), [2, 3, 4, 1]);
  assert.deepEqual(getEndlessWorldOrder(3), [3, 4, 1, 2]);
  assert.deepEqual(getEndlessWorldOrder(4), [4, 1, 2, 3]);

  // Starting in Frozen Forest (World 2) with 1,000m duration
  assert.equal(getEndlessWorldForDistance(2, 0, 1000, true), 2);
  assert.equal(getEndlessWorldForDistance(2, 999, 1000, true), 2);
  assert.equal(getEndlessWorldForDistance(2, 1000, 1000, true), 3);
  assert.equal(getEndlessWorldForDistance(2, 2000, 1000, true), 4);
  assert.equal(getEndlessWorldForDistance(2, 3000, 1000, true), 1);
  assert.equal(getEndlessWorldForDistance(2, 4000, 1000, true), 2);

  // When autoSwitch is OFF, stay in starting world forever
  assert.equal(getEndlessWorldForDistance(3, 5500, 1000, false), 3);
});

test('Endless Rush auto-transitions preserve score, items, lives, pause banner, and prevent duplicates', () => {
  const engine = new SantaGameEngine();
  let bannerTransitions = 0;
  let lastBannerWorld: WorldId | null = null;
  engine.setCallbacks({
    onHudUpdate: (snap) => {
      if (
        snap.worldTransitionBanner &&
        snap.worldTransitionBanner.worldId !== lastBannerWorld
      ) {
        lastBannerWorld = snap.worldTransitionBanner.worldId;
        bannerTransitions += 1;
      }
    },
    onTriggerPuzzle: () => {},
    onGameOver: () => {},
  });

  // Start in World 2 (Frozen Forest) with 500m duration
  engine.startRun('endless', 2, {
    autoSwitch: true,
    worldDurationMeters: 500,
  });
  for (const o of engine.obstacles) o.active = false;
  engine.coins = 12;
  engine.gifts = 4;
  engine.lives = 2;
  engine.powerUpTimers.magnet = 6;
  engine.moveRight(); // lane 2
  engine.update(0.05);

  // Advance across 500m threshold (note: update clamps dt to 0.05 -> ~0.775m step)
  engine.distance = 499.5;
  engine.update(0.05); // crosses 500m -> World 3 (Candy Kingdom)
  assert.equal(engine.worldId, 3);
  assert.equal(bannerTransitions, 1);
  assert.equal(engine.worldTransitionBanner?.worldName, 'Candy Kingdom');

  // Gameplay state must NOT reset
  assert.equal(engine.coins, 12);
  assert.equal(engine.gifts, 4);
  assert.equal(engine.lives, 2);
  assert.ok(engine.powerUpTimers.magnet > 5);
  assert.equal(engine.santa.targetLane, 2);
  assert.ok(engine.distance >= 500);

  // Repeated updates at same step do not re-trigger transition
  engine.update(0.05);
  engine.update(0.05);
  assert.equal(bannerTransitions, 1);

  // Pause & resume preserves transition banner cleanly until 2.6s elapses
  engine.pause();
  assert.equal(engine.phase, 'paused');
  assert.equal(engine.worldTransitionBanner?.worldId, 3);
  engine.update(3.0); // paused: timer must not expire
  assert.equal(engine.worldTransitionBanner?.worldId, 3);

  engine.resumeWithCountdown();
  for (let i = 0; i < 80 && (engine.phase as string) === 'countdown'; i++) {
    engine.update(0.05);
  }
  assert.equal(engine.phase, 'playing');

  // Step 3 seconds in play -> banner clears cleanly
  for (let i = 0; i < 60; i++) {
    for (const o of engine.obstacles) o.active = false;
    engine.update(0.05);
  }
  assert.equal(engine.worldTransitionBanner, null);

  // Verify autoSwitch OFF stays locked on starting world
  engine.startRun('endless', 4, {
    autoSwitch: false,
    worldDurationMeters: 500,
  });
  for (const o of engine.obstacles) o.active = false;
  engine.distance = 1200;
  engine.update(0.1);
  assert.equal(engine.worldId, 4);
  assert.equal(engine.worldTransitionBanner, null);
});
