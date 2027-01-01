'use client';

import {
  Check,
  Compass,
  Monitor,
  Music,
  RotateCcw,
  Settings,
  Sliders,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import {
  DEFAULT_SETTINGS,
  ENDLESS_WORLD_DURATIONS,
} from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { GameSettings } from '@/types/game';
import { ConfirmDialog } from './ConfirmDialog';
import { FestiveModalShell } from './ThemePrimitives';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

function applyAudioPreview(s: GameSettings) {
  soundEngine.configure(
    s.musicVolume,
    s.sfxVolume,
    s.muted,
    s.masterVolume ?? 0.85,
    s.musicEnabled ?? true,
    s.sfxEnabled ?? true
  );
}

export function SettingsModal({
  settings,
  onChange,
  onClose,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<GameSettings>(() => ({ ...settings }));
  const [confirmReset, setConfirmReset] = useState(false);

  const musicEnabled = draft.musicEnabled ?? true;
  const sfxEnabled = draft.sfxEnabled ?? true;
  const endlessAutoSwitch = draft.endlessAutoWorldSwitch ?? true;
  const endlessWorldDuration = draft.endlessWorldDurationMeters ?? 1000;

  const updateDraft = (patch: Partial<GameSettings>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      applyAudioPreview(next);
      return next;
    });
  };

  const handleCloseWithoutSaving = () => {
    applyAudioPreview(settings);
    onClose();
  };

  const handleSave = () => {
    soundEngine.playButtonClick();
    onChange(draft);
    onClose();
  };

  return (
    <>
      <FestiveModalShell
        title="Game & Audio Settings"
        icon={<Settings className="h-5 w-5" />}
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/55 bg-[#07132D]/85 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC94A]">
            <Sliders className="h-3 w-3" />
            <span>Preferences</span>
          </span>
        }
        onClose={handleCloseWithoutSaving}
        closeLabel="Close settings"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-3.5 text-sm">
          {/* Audio Toggles */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                updateDraft({ muted: !draft.muted });
              }}
              className="flex flex-col items-center justify-center gap-1.5 rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/80 px-2 py-2.5 text-center transition hover:border-[#FFC94A]/70 active:scale-[0.98]"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#F5F7FF]/85">
                {draft.muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#D7193F]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#008F62]" />
                )}
                <span>All Audio</span>
              </div>
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                  draft.muted
                    ? 'bg-[#D7193F] text-[#F5F7FF]'
                    : 'bg-[#008F62] text-[#F5F7FF]'
                }`}
              >
                {draft.muted ? 'OFF' : 'ON'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                updateDraft({ musicEnabled: !musicEnabled });
              }}
              className="flex flex-col items-center justify-center gap-1.5 rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/80 px-2 py-2.5 text-center transition hover:border-[#FFC94A]/70 active:scale-[0.98]"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#F5F7FF]/85">
                <Music className="h-3.5 w-3.5 text-[#FFC94A]" />
                <span>Music</span>
              </div>
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                  musicEnabled
                    ? 'bg-[#008F62] text-[#F5F7FF]'
                    : 'bg-[#D7193F] text-[#F5F7FF]'
                }`}
              >
                {musicEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                updateDraft({ sfxEnabled: !sfxEnabled });
                if (!sfxEnabled) {
                  setTimeout(() => soundEngine.playButtonClick(), 20);
                }
              }}
              className="flex flex-col items-center justify-center gap-1.5 rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/80 px-2 py-2.5 text-center transition hover:border-[#FFC94A]/70 active:scale-[0.98]"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#F5F7FF]/85">
                <Volume2 className="h-3.5 w-3.5 text-[#A855F7]" />
                <span>SFX</span>
              </div>
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                  sfxEnabled
                    ? 'bg-[#008F62] text-[#F5F7FF]'
                    : 'bg-[#D7193F] text-[#F5F7FF]'
                }`}
              >
                {sfxEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* Volume Sliders */}
          <div className="space-y-2.5 rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/78 p-3.5">
            <label className="block">
              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-[#F5F7FF]/90">Master Volume</span>
                <span className="text-[#FFC94A]">
                  {Math.round((draft.masterVolume ?? 0.85) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={draft.masterVolume ?? 0.85}
                onChange={(e) =>
                  updateDraft({ masterVolume: Number(e.target.value) })
                }
                className="w-full cursor-pointer accent-[#FFC94A]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-[#F5F7FF]/90">Music Volume</span>
                <span className="text-[#FFC94A]">
                  {Math.round(draft.musicVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={draft.musicVolume}
                onChange={(e) =>
                  updateDraft({ musicVolume: Number(e.target.value) })
                }
                className="w-full cursor-pointer accent-[#FFC94A]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-[#F5F7FF]/90">SFX Volume</span>
                <span className="text-[#FFC94A]">
                  {Math.round(draft.sfxVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={draft.sfxVolume}
                onChange={(e) =>
                  updateDraft({ sfxVolume: Number(e.target.value) })
                }
                className="w-full cursor-pointer accent-[#FFC94A]"
              />
            </label>
          </div>

          {/* Graphics & Touch Controls */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/78 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#F5F7FF]">
                <Monitor className="h-3.5 w-3.5 text-[#FFC94A]" />
                <span>Graphics Quality</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['high', 'balanced'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      soundEngine.playButtonClick();
                      updateDraft({ graphicsQuality: q });
                    }}
                    className={`rounded-xl border py-1.5 text-xs font-bold capitalize transition ${
                      draft.graphicsQuality === q
                        ? 'border-[#FFC94A] bg-[#211039] text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.25)]'
                        : 'border-[#3B366B]/60 bg-[#171B3B]/60 text-[#F5F7FF]/75 hover:border-[#A855F7]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/78 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#F5F7FF]">
                <Smartphone className="h-3.5 w-3.5 text-[#7DD3FC]" />
                <span>Touch Buttons</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['auto', 'always', 'off'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      soundEngine.playButtonClick();
                      updateDraft({ touchControls: opt });
                    }}
                    className={`rounded-xl border py-1.5 text-xs font-bold capitalize transition ${
                      draft.touchControls === opt
                        ? 'border-[#FFC94A] bg-[#211039] text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.25)]'
                        : 'border-[#3B366B]/60 bg-[#171B3B]/60 text-[#F5F7FF]/75 hover:border-[#A855F7]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Endless World Switching & Duration */}
          <div className="rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/78 p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5F7FF] sm:text-sm">
                <Compass className="h-4 w-4 text-[#A855F7]" />
                <span>Automatic World Switching</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  updateDraft({ endlessAutoWorldSwitch: !endlessAutoSwitch });
                }}
                className={`rounded-full px-3.5 py-1 text-xs font-extrabold transition ${
                  endlessAutoSwitch
                    ? 'bg-[#008F62] text-[#F5F7FF] shadow-[0_0_12px_rgba(0,143,98,0.4)]'
                    : 'bg-[#D7193F] text-[#F5F7FF]'
                }`}
              >
                {endlessAutoSwitch ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="mb-1.5 text-xs font-semibold text-[#F5F7FF]/75">
              World Duration (Metres)
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {ENDLESS_WORLD_DURATIONS.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  disabled={!endlessAutoSwitch}
                  onClick={() => {
                    soundEngine.playButtonClick();
                    updateDraft({ endlessWorldDurationMeters: dist });
                  }}
                  className={`rounded-xl border py-1.5 text-xs font-bold transition ${
                    !endlessAutoSwitch
                      ? 'cursor-not-allowed border-[#3B366B]/30 bg-[#07132D]/40 text-[#F5F7FF]/35'
                      : endlessWorldDuration === dist
                        ? 'border-[#FFC94A] bg-[#211039] text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.25)]'
                        : 'border-[#3B366B]/60 bg-[#171B3B]/60 text-[#F5F7FF]/80 hover:border-[#A855F7]'
                  }`}
                >
                  {dist.toLocaleString()}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions: Reset, Close, Save */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#A855F7]/25 pt-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              setConfirmReset(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D7193F]/45 bg-[#07132D]/75 px-3 py-2.5 text-xs font-bold text-[#FCA5A5] transition hover:border-[#D7193F] hover:bg-[#D7193F]/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex flex-1 justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                handleCloseWithoutSaving();
              }}
              className="rounded-xl border border-[#A855F7]/40 bg-[#07132D]/80 px-4 py-2.5 text-sm font-bold text-[#F5F7FF]/90 transition hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
            >
              Close
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#6EE7B7]/45 bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] px-6 py-2.5 text-sm font-extrabold text-[#F5F7FF] shadow-[0_8px_20px_rgba(0,143,98,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
            >
              <Check className="h-4 w-4" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </FestiveModalShell>

      <ConfirmDialog
        open={confirmReset}
        title="Reset Settings to Default?"
        message="This will restore all audio levels, graphics quality, touch controls, and Endless world-switching options to their factory defaults."
        confirmLabel="Reset Settings"
        variant="danger"
        onConfirm={() => {
          setConfirmReset(false);
          const defaults = { ...DEFAULT_SETTINGS };
          setDraft(defaults);
          applyAudioPreview(defaults);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}
