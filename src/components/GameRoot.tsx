'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import { SantaGameEngine } from '@/lib/engine/gameEngine';
import { puzzleManager } from '@/lib/puzzles/puzzleManager';
import {
  createDefaultProgress,
  loadProgress,
  recordRunInProgress,
  saveProgress,
  updateSettingsInProgress,
} from '@/lib/storage/localProgress';
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from '@/lib/supabase/client';
import type {
  GameMode,
  GameSettings,
  HudSnapshot,
  PlayerProgress,
  PuzzleResponse,
  RunResults,
  WorldId,
} from '@/types/game';
import { GameCanvas } from './three/GameCanvas';
import { AchievementsModal } from './ui/AchievementsModal';
import { GameHud } from './ui/GameHud';
import { IntroCinematic } from './ui/IntroCinematic';
import { LeaderboardModal } from './ui/LeaderboardModal';
import { MainMenu } from './ui/MainMenu';
import { EndlessWorldModal } from './ui/EndlessWorldModal';
import { CountdownOverlay, PauseOverlay } from './ui/PauseOverlay';
import { PuzzleModal } from './ui/PuzzleModal';
import { ResultsScreen } from './ui/ResultsScreen';
import { SettingsModal } from './ui/SettingsModal';

export function GameRoot() {
  const [engine] = useState(() => new SantaGameEngine());

  const [progress, setProgress] = useState<PlayerProgress>(() =>
    createDefaultProgress()
  );
  const [selectedWorld, setSelectedWorld] = useState<WorldId>(1);
  const [hud, setHud] = useState<HudSnapshot>(() => engine.getHudSnapshot());
  const [activePuzzle, setActivePuzzle] = useState<{
    response: PuzzleResponse;
    reason: 'story_end' | 'endless_bonus';
  } | null>(null);
  const [results, setResults] = useState<RunResults | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [showEndlessSelector, setShowEndlessSelector] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const progressRef = useRef<PlayerProgress>(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Hydrate progress & audio settings from localStorage on mount
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const loaded = loadProgress();
      setProgress(loaded);
      setSelectedWorld(loaded.highestUnlockedWorld);
      soundEngine.configure(
        loaded.settings.musicVolume,
        loaded.settings.sfxVolume,
        loaded.settings.muted,
        loaded.settings.masterVolume ?? 0.85,
        loaded.settings.musicEnabled ?? true,
        loaded.settings.sfxEnabled ?? true
      );
      engine.updateEndlessOptions(
        loaded.settings.endlessAutoWorldSwitch ?? true,
        loaded.settings.endlessWorldDurationMeters ?? 1000
      );
      if (!loaded.seenIntro) {
        setShowIntro(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [engine]);

  // Unlock Web Audio + start Main Menu theme on first user gesture
  useEffect(() => {
    const unlockMenuAudio = () => {
      soundEngine.unlock();
      if (engine.phase === 'menu') {
        soundEngine.startMusic('menu');
      }
      window.removeEventListener('pointerdown', unlockMenuAudio);
      window.removeEventListener('keydown', unlockMenuAudio);
    };
    window.addEventListener('pointerdown', unlockMenuAudio);
    window.addEventListener('keydown', unlockMenuAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockMenuAudio);
      window.removeEventListener('keydown', unlockMenuAudio);
    };
  }, [engine]);

  // Ensure background music & ambience stop cleanly if GameRoot unmounts
  useEffect(() => {
    return () => {
      soundEngine.stopMusic();
    };
  }, []);

  const submitOnlineScoreIfSignedIn = useCallback(
    async (payload: {
      mode: GameMode;
      worldId: WorldId;
      won: boolean;
      score: number;
      distance: number;
      coins: number;
      gifts: number;
      puzzlesSolved: number;
      durationSeconds: number;
      levelsCompleted: number;
    }) => {
      if (!isSupabaseConfigured()) return;
      const client = getSupabaseBrowserClient();
      if (!client) return;
      const {
        data: { session },
      } = await client.auth.getSession();
      if (!session?.access_token) return;

      try {
        await fetch('/api/scores', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            mode: payload.mode,
            worldId: payload.worldId,
            won: payload.won,
            score: payload.score,
            distance: payload.distance,
            coins: payload.coins,
            giftsCollected: payload.gifts,
            puzzlesSolved: payload.puzzlesSolved,
            duration: Math.max(1, payload.durationSeconds),
            levelsCompleted: payload.levelsCompleted,
          }),
        });
      } catch {
        // Non-blocking: local progress is already saved
      }
    },
    []
  );

  // Wire engine callbacks once
  useEffect(() => {
    engine.setCallbacks({
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onTriggerPuzzle: (reason) => {
        const diff =
          engine.mode === 'endless'
            ? engine.distance >= 2000
              ? 'hard'
              : 'medium'
            : WORLD_CONFIGS[engine.worldId].puzzleDifficulty;
        const response = puzzleManager.getNextPuzzle(diff, false);
        setActivePuzzle({ response, reason });
      },
      onGameOver: (summary) => {
        const recorded = recordRunInProgress(progressRef.current, {
          mode: summary.mode,
          worldId: summary.worldId,
          won: summary.won,
          score: summary.score,
          distance: summary.distance,
          gifts: summary.gifts,
          puzzlesSolved: summary.puzzlesSolved,
          fragmentAwarded: summary.fragmentAwarded,
        });
        setProgress(recorded.next);
        if (recorded.unlockedNextWorld) {
          soundEngine.playWorldUnlock();
        }

        const worldCfg = WORLD_CONFIGS[summary.worldId];
        setResults({
          ...summary,
          clueUnlocked: summary.fragmentAwarded ? worldCfg.clueText : null,
          jackFrostRevealed:
            summary.mode === 'story' &&
            summary.won &&
            summary.worldId === 4,
          newBestEndless: recorded.newBestEndless,
          unlockedNextWorld: recorded.unlockedNextWorld,
          newlyEarnedAchievements: recorded.newlyEarnedAchievements,
        });

        void submitOnlineScoreIfSignedIn({
          ...summary,
          levelsCompleted: recorded.next.completedWorlds.length,
        });
      },
    });
  }, [engine, submitOnlineScoreIfSignedIn]);

  // Pause automatically when browser tab becomes hidden during play or countdown
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.hidden &&
        (engine.phase === 'playing' || engine.phase === 'countdown')
      ) {
        engine.pause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [engine]);

  const handleFinishIntro = useCallback(() => {
    setShowIntro(false);
    setProgress((prev) => {
      const next = { ...prev, seenIntro: true };
      saveProgress(next);
      return next;
    });
  }, []);

  // Keyboard controls (no key-repeat spam, blocked when paused/puzzle/menu)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      // Ignore keystrokes if typing in an auth form input
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (showIntro) {
          handleFinishIntro();
          return;
        }
        if (showEndlessSelector) {
          setShowEndlessSelector(false);
          return;
        }
        if (showSettings) {
          setShowSettings(false);
          return;
        }
        if (showAchievements) {
          setShowAchievements(false);
          return;
        }
        if (showLeaderboard) {
          setShowLeaderboard(false);
          return;
        }
        if (engine.phase === 'playing') {
          engine.pause();
        } else if (engine.phase === 'paused') {
          engine.resumeWithCountdown();
        }
        return;
      }

      if (engine.phase !== 'playing') return;

      switch (e.key) {
        case 'a':
        case 'A':
        case 'ArrowLeft':
          e.preventDefault();
          engine.moveLeft();
          break;
        case 'd':
        case 'D':
        case 'ArrowRight':
          e.preventDefault();
          engine.moveRight();
          break;
        case ' ':
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          engine.jump();
          break;
        case 's':
        case 'S':
        case 'ArrowDown':
          e.preventDefault();
          engine.slide();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine, showIntro, showEndlessSelector, showSettings, showAchievements, showLeaderboard, handleFinishIntro]);

  const startRun = useCallback(
    (mode: GameMode, worldId: WorldId) => {
      setResults(null);
      setActivePuzzle(null);
      setShowEndlessSelector(false);
      setShowSettings(false);
      setShowAchievements(false);
      setShowLeaderboard(false);
      puzzleManager.resetSession();
      const diff =
        mode === 'endless' ? 'medium' : WORLD_CONFIGS[worldId].puzzleDifficulty;
      puzzleManager.prefetchInBackground(diff);
      engine.startRun(mode, worldId, {
        autoSwitch: progressRef.current.settings.endlessAutoWorldSwitch ?? true,
        worldDurationMeters:
          progressRef.current.settings.endlessWorldDurationMeters ?? 1000,
      });
    },
    [engine]
  );

  const handleSettingsChange = (next: GameSettings) => {
    soundEngine.configure(
      next.musicVolume,
      next.sfxVolume,
      next.muted,
      next.masterVolume ?? 0.85,
      next.musicEnabled ?? true,
      next.sfxEnabled ?? true
    );
    engine.updateEndlessOptions(
      next.endlessAutoWorldSwitch ?? true,
      next.endlessWorldDurationMeters ?? 1000
    );
    setProgress((prev) => updateSettingsInProgress(prev, next));
  };

  const handleToggleMute = () => {
    handleSettingsChange({
      ...progress.settings,
      muted: !progress.settings.muted,
    });
  };

  // Swipe gestures on gameplay canvas (ignore touches starting on interactive buttons)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (engine.phase !== 'playing') return;
    if ((e.target as HTMLElement | null)?.closest('button')) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (engine.phase !== 'playing' || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 28 && Math.abs(dy) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) engine.moveLeft();
      else engine.moveRight();
    } else {
      if (dy < 0) engine.jump();
      else engine.slide();
    }
  };

  const inGameplay =
    hud.phase === 'playing' ||
    hud.phase === 'paused' ||
    hud.phase === 'countdown' ||
    hud.phase === 'puzzle';

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none bg-[#07132D]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <GameCanvas
        engine={engine}
        phase={showIntro ? 'intro' : hud.phase}
        worldId={hud.worldId}
        graphicsQuality={progress.settings.graphicsQuality}
      />

      {hud.phase === 'menu' && !showIntro && (
        <MainMenu
          progress={progress}
          selectedWorld={selectedWorld}
          onSelectWorld={setSelectedWorld}
          onStartGame={startRun}
          onOpenEndlessSelector={() => setShowEndlessSelector(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenIntro={() => setShowIntro(true)}
          onToggleMute={handleToggleMute}
        />
      )}

      {inGameplay && (
        <GameHud
          hud={hud}
          muted={progress.settings.muted}
          touchControlsSetting={progress.settings.touchControls}
          onPause={() => engine.pause()}
          onToggleMute={handleToggleMute}
          onMoveLeft={() => engine.moveLeft()}
          onMoveRight={() => engine.moveRight()}
          onJump={() => engine.jump()}
          onSlide={() => engine.slide()}
        />
      )}

      {hud.phase === 'countdown' && (
        <CountdownOverlay seconds={hud.countdownSeconds} />
      )}

      {hud.phase === 'paused' && !showSettings && (
        <PauseOverlay
          mode={hud.mode}
          worldId={hud.worldId}
          score={hud.score}
          distance={hud.distance}
          onResume={() => engine.resumeWithCountdown()}
          onRestart={() => startRun(hud.mode, hud.worldId)}
          onOpenSettings={() => setShowSettings(true)}
          onMainMenu={() => {
            setResults(null);
            setActivePuzzle(null);
            engine.setPhase('menu');
          }}
        />
      )}

      {hud.phase === 'puzzle' && activePuzzle && (
        <PuzzleModal
          key={activePuzzle.response.puzzle.id}
          puzzleResponse={activePuzzle.response}
          reason={activePuzzle.reason}
          onSolve={() => {
            const reason = activePuzzle.reason;
            setActivePuzzle(null);
            engine.resolvePuzzle(true, reason);
          }}
          onRequestNewPuzzle={() => {
            const diff = WORLD_CONFIGS[hud.worldId].puzzleDifficulty;
            const next = puzzleManager.getNextPuzzle(diff, false);
            setActivePuzzle({ response: next, reason: activePuzzle.reason });
          }}
          onSkipEndless={() => {
            setActivePuzzle(null);
            engine.skipEndlessBonusPuzzle();
          }}
        />
      )}

      {hud.phase === 'results' && results && (
        <ResultsScreen
          results={results}
          totalBadgesUnlocked={progress.achievements.length}
          onPlayAgain={() => startRun(results.mode, results.worldId)}
          onNextWorld={(nextId) => {
            setSelectedWorld(nextId);
            startRun('story', nextId);
          }}
          onMainMenu={() => {
            setResults(null);
            if (results.unlockedNextWorld) {
              setSelectedWorld(results.unlockedNextWorld);
            }
            engine.setPhase('menu');
          }}
          onOpenAchievements={() => setShowAchievements(true)}
        />
      )}

      {showIntro && <IntroCinematic onFinish={handleFinishIntro} />}

      {showEndlessSelector && (
        <EndlessWorldModal
          autoSwitch={progress.settings.endlessAutoWorldSwitch ?? true}
          worldDurationMeters={
            progress.settings.endlessWorldDurationMeters ?? 1000
          }
          highestUnlockedWorld={progress.highestUnlockedWorld}
          onStartEndless={(startWorldId) => startRun('endless', startWorldId)}
          onClose={() => setShowEndlessSelector(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={progress.settings}
          onChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showAchievements && (
        <AchievementsModal
          progress={progress}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          progress={progress}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  );
}
