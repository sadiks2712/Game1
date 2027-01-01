'use client';

import { Home, Pause, Play, RotateCcw, Settings } from 'lucide-react';
import { useState } from 'react';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { GameMode, WorldId } from '@/types/game';
import { ConfirmDialog } from './ConfirmDialog';
import { AmbientSnowParticles, SnowCap } from './ThemePrimitives';

interface PauseOverlayProps {
  mode?: GameMode;
  worldId?: WorldId;
  score?: number;
  distance?: number;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

export function PauseOverlay({
  mode = 'story',
  worldId = 1,
  score = 0,
  distance = 0,
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}: PauseOverlayProps) {
  const [confirmAction, setConfirmAction] = useState<'restart' | 'menu' | null>(
    null
  );
  const worldName = WORLD_CONFIGS[worldId].name;

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Game Paused"
        className="animate-modal-backdrop pointer-events-auto fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(33,16,57,0.78)_0%,rgba(7,19,45,0.88)_100%)] p-4 backdrop-blur-md"
      >
        <AmbientSnowParticles />

        <div className="animate-modal-card relative w-full max-w-sm rounded-[22px] border-2 border-[#FFC94A]/75 bg-[linear-gradient(165deg,rgba(23,27,59,0.94)_0%,rgba(33,16,57,0.96)_60%,rgba(7,19,45,0.98)_100%)] p-6 text-center text-[#F5F7FF] shadow-[0_0_40px_rgba(255,201,74,0.22),0_22px_56px_rgba(4,6,22,0.88)] backdrop-blur-xl">
          <SnowCap position="top-left" compact />
          <SnowCap position="top-right" compact />

          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFC94A]/65 bg-[#07132D]/85 text-[#FFC94A] shadow-[0_0_16px_rgba(255,201,74,0.25)]">
            <Pause className="h-6 w-6" />
          </div>

          <h2 className="text-2xl font-black tracking-[0.14em] text-[#FFC94A]">
            PAUSED
          </h2>
          <p className="mt-1 text-xs font-medium text-[#F5F7FF]/75">
            {mode === 'endless'
              ? `Endless Rush · ${worldName}`
              : `World ${worldId}: ${worldName}`}
          </p>

          {/* Current Run Quick Snapshot */}
          <div className="my-4 grid grid-cols-2 gap-2 rounded-2xl border border-[#A855F7]/35 bg-[#07132D]/75 p-2.5 text-xs">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#FFC94A]">
                Score
              </div>
              <div className="text-sm font-extrabold text-[#F5F7FF]">
                {score.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7DD3FC]">
                Distance
              </div>
              <div className="text-sm font-extrabold text-[#F5F7FF]">
                {distance.toLocaleString()}m
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onResume();
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#6EE7B7]/45 bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] px-4 py-3 text-sm font-extrabold text-[#F5F7FF] shadow-[0_8px_20px_rgba(0,143,98,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                setConfirmAction('restart');
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#FCA5A5]/45 bg-[linear-gradient(180deg,#EC244B_0%,#D7193F_55%,#9F1239_100%)] px-4 py-3 text-sm font-extrabold text-[#F5F7FF] shadow-[0_8px_20px_rgba(215,25,63,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onOpenSettings();
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#A855F7]/40 bg-[#07132D]/80 px-4 py-3 text-sm font-bold text-[#F5F7FF] transition hover:-translate-y-0.5 hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                setConfirmAction('menu');
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#A855F7]/30 bg-[#07132D]/65 px-4 py-3 text-sm font-bold text-[#F5F7FF]/85 transition hover:-translate-y-0.5 hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
            >
              <Home className="h-4 w-4" />
              <span>Menu</span>
            </button>
          </div>

          <p className="mt-3 text-[11px] text-[#F5F7FF]/60">
            Resuming triggers a 3-second countdown.
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction === 'restart'}
        title="Restart Current Run?"
        message="Your current run distance, gifts, and score will be lost and you will start from the beginning."
        confirmLabel="Restart Run"
        variant="danger"
        onConfirm={() => {
          setConfirmAction(null);
          onRestart();
        }}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmDialog
        open={confirmAction === 'menu'}
        title="Return to Main Menu?"
        message="Leaving now will end your current run without saving progress from this attempt."
        confirmLabel="Leave Run"
        variant="warning"
        onConfirm={() => {
          setConfirmAction(null);
          onMainMenu();
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </>
  );
}

export function CountdownOverlay({ seconds }: { seconds: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#07132D]/55 backdrop-blur-[2px]">
      <div className="animate-modal-card rounded-[24px] border-2 border-[#FFC94A] bg-[linear-gradient(165deg,rgba(23,27,59,0.95)_0%,rgba(33,16,57,0.95)_100%)] px-12 py-7 text-center shadow-[0_0_38px_rgba(255,201,74,0.35)]">
        <div className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#A855F7]">
          Get Ready
        </div>
        <div className="mt-1 text-6xl font-black text-[#FFC94A] drop-shadow-[0_0_16px_rgba(255,201,74,0.45)]">
          {Math.max(1, seconds)}
        </div>
      </div>
    </div>
  );
}
