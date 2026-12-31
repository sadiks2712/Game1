'use client';

import { Home, Play, RotateCcw, Settings } from 'lucide-react';

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

export function PauseOverlay({
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}: PauseOverlayProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#0B1528]/85 p-4">
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#243B64] bg-[#12213C] p-6 text-center text-[#F8FAFC]">
        <h2 className="mb-1 text-2xl font-extrabold text-[#F5B82E]">
          Game Paused
        </h2>
        <p className="mb-5 text-xs text-[#F8FAFC]/75">
          Resuming starts a 3-second countdown so you’re ready.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0F7B4F] px-4 py-3 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#15803D]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#C81E2B] px-4 py-3 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#DC2626]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Run</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3 text-sm font-bold text-[#F8FAFC] hover:border-[#F5B82E]"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3 text-sm font-bold text-[#F8FAFC]/85 hover:border-[#F5B82E]"
          >
            <Home className="h-4 w-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CountdownOverlay({ seconds }: { seconds: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#0B1528]/55">
      <div className="rounded-2xl border-2 border-[#F5B82E] bg-[#0B1528]/95 px-10 py-6 text-center">
        <div className="text-xs font-bold uppercase tracking-widest text-[#7DD3FC]">
          Get Ready
        </div>
        <div className="text-6xl font-black text-[#F5B82E]">
          {Math.max(1, seconds)}
        </div>
      </div>
    </div>
  );
}