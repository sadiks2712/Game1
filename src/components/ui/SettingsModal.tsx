'use client';

import { X } from 'lucide-react';
import type { GameSettings } from '@/types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onChange,
  onClose,
}: SettingsModalProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#0B1528]/85 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-[#243B64] bg-[#12213C] p-6 text-[#F8FAFC]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#F5B82E]">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg border border-[#243B64] bg-[#0B1528] p-1.5 text-[#F8FAFC] hover:border-[#F5B82E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          {/* Mute Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3">
            <span className="font-bold">Mute All Audio</span>
            <button
              type="button"
              onClick={() => onChange({ ...settings, muted: !settings.muted })}
              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                settings.muted
                  ? 'bg-[#C81E2B] text-[#F8FAFC]'
                  : 'bg-[#0F7B4F] text-[#F8FAFC]'
              }`}
            >
              {settings.muted ? 'MUTED' : 'ACTIVE'}
            </button>
          </div>

          {/* Master Volume */}
          <label className="block rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3">
            <div className="mb-1.5 flex justify-between font-bold">
              <span>Master Volume</span>
              <span className="text-[#F5B82E]">
                {Math.round((settings.masterVolume ?? 0.85) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume ?? 0.85}
              onChange={(e) =>
                onChange({ ...settings, masterVolume: Number(e.target.value) })
              }
              className="w-full accent-[#F5B82E]"
            />
          </label>

          {/* Music Volume */}
          <label className="block rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3">
            <div className="mb-1.5 flex justify-between font-bold">
              <span>Music Volume</span>
              <span className="text-[#F5B82E]">
                {Math.round(settings.musicVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onChange({ ...settings, musicVolume: Number(e.target.value) })
              }
              className="w-full accent-[#F5B82E]"
            />
          </label>

          {/* SFX Volume */}
          <label className="block rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3">
            <div className="mb-1.5 flex justify-between font-bold">
              <span>Sound Effects Volume</span>
              <span className="text-[#F5B82E]">
                {Math.round(settings.sfxVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onChange({ ...settings, sfxVolume: Number(e.target.value) })
              }
              className="w-full accent-[#F5B82E]"
            />
          </label>

          {/* Touch Controls */}
          <div className="rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3">
            <div className="mb-2 font-bold">On-Screen Touch Buttons</div>
            <div className="grid grid-cols-3 gap-2">
              {(['auto', 'always', 'off'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ ...settings, touchControls: opt })}
                  className={`rounded-lg border py-1.5 text-xs font-bold capitalize ${
                    settings.touchControls === opt
                      ? 'border-[#F5B82E] bg-[#12213C] text-[#F5B82E]'
                      : 'border-[#243B64] bg-[#0B1528] text-[#F8FAFC]/75'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality */}
          <div className="rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3">
            <div className="mb-2 font-bold">3D Graphics Quality</div>
            <div className="grid grid-cols-2 gap-2">
              {(['high', 'balanced'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() =>
                    onChange({ ...settings, graphicsQuality: q })
                  }
                  className={`rounded-lg border py-1.5 text-xs font-bold capitalize ${
                    settings.graphicsQuality === q
                      ? 'border-[#F5B82E] bg-[#12213C] text-[#F5B82E]'
                      : 'border-[#243B64] bg-[#0B1528] text-[#F8FAFC]/75'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-[#0F7B4F] py-2.5 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#15803D]"
        >
          Done
        </button>
      </div>
    </div>
  );
}