'use client';

import {
  ArrowRight,
  Check,
  Flame,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { getEndlessWorldOrder, WORLD_CONFIGS } from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { WorldId } from '@/types/game';
import { FestiveModalShell } from './ThemePrimitives';

interface EndlessWorldModalProps {
  autoSwitch: boolean;
  worldDurationMeters: number;
  highestUnlockedWorld?: WorldId;
  onStartEndless: (startWorldId: WorldId) => void;
  onClose: () => void;
}

const WORLD_IDS: WorldId[] = [1, 2, 3, 4];

const WORLD_THEME: Record<
  WorldId,
  {
    badge: string;
    activeBorder: string;
    activeGlow: string;
    idleBorder: string;
    gradient: string;
    pillText: string;
  }
> = {
  1: {
    badge: 'bg-[#D7193F] text-[#FFC94A] border-[#FFC94A]/70',
    activeBorder: 'border-[#FFC94A]',
    activeGlow: 'shadow-[0_0_26px_rgba(255,201,74,0.45)]',
    idleBorder: 'border-[#3B366B]/70 hover:border-[#FFC94A]/80',
    gradient: 'from-[#171B3B]/95 via-[#07132D]/95 to-[#211039]/95',
    pillText: 'text-[#FFC94A]',
  },
  2: {
    badge: 'bg-[#0284C7] text-[#F5F7FF] border-[#7DD3FC]/70',
    activeBorder: 'border-[#7DD3FC]',
    activeGlow: 'shadow-[0_0_26px_rgba(125,211,252,0.45)]',
    idleBorder: 'border-[#3B366B]/70 hover:border-[#7DD3FC]/80',
    gradient: 'from-[#0C2E4E]/95 via-[#07132D]/95 to-[#171B3B]/95',
    pillText: 'text-[#7DD3FC]',
  },
  3: {
    badge: 'bg-[#DB2777] text-[#F5F7FF] border-[#F472B6]/70',
    activeBorder: 'border-[#F472B6]',
    activeGlow: 'shadow-[0_0_26px_rgba(244,114,182,0.45)]',
    idleBorder: 'border-[#3B366B]/70 hover:border-[#F472B6]/80',
    gradient: 'from-[#4A174F]/95 via-[#211039]/95 to-[#171B3B]/95',
    pillText: 'text-[#F9A8D4]',
  },
  4: {
    badge: 'bg-[#A855F7] text-[#F5F7FF] border-[#D8B4FE]/70',
    activeBorder: 'border-[#A855F7]',
    activeGlow: 'shadow-[0_0_26px_rgba(168,85,247,0.5)]',
    idleBorder: 'border-[#3B366B]/70 hover:border-[#A855F7]/80',
    gradient: 'from-[#211039]/95 via-[#171B3B]/95 to-[#07132D]/95',
    pillText: 'text-[#D8B4FE]',
  },
};

export function EndlessWorldModal({
  autoSwitch,
  worldDurationMeters,
  highestUnlockedWorld = 4,
  onStartEndless,
  onClose,
}: EndlessWorldModalProps) {
  const [selectedStartWorld, setSelectedStartWorld] = useState<WorldId>(1);
  const worldOrder = getEndlessWorldOrder(selectedStartWorld);

  return (
    <FestiveModalShell
      title="Select Your Starting World"
      icon={<Flame className="h-5 w-5 fill-[#FFC94A] text-[#FFC94A]" />}
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/55 bg-[#07132D]/85 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC94A]">
          <Sparkles className="h-3 w-3" />
          <span>Endless Rush · World Selection</span>
        </span>
      }
      onClose={onClose}
      closeLabel="Close world selection"
      maxWidthClass="max-w-[820px]"
    >
      {/* 4 World Cards Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {WORLD_IDS.map((wId, idx) => {
          const cfg = WORLD_CONFIGS[wId];
          const theme = WORLD_THEME[wId];
          const isSelected = selectedStartWorld === wId;
          const storyUnlocked = wId <= highestUnlockedWorld;

          return (
            <button
              key={wId}
              type="button"
              style={{ animationDelay: `${idx * 50}ms` }}
              onClick={() => {
                soundEngine.playButtonClick();
                setSelectedStartWorld(wId);
              }}
              className={`animate-card-rise group relative flex flex-col overflow-hidden rounded-[20px] border-2 bg-gradient-to-br p-3 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] ${
                theme.gradient
              } ${
                isSelected
                  ? `${theme.activeBorder} ${theme.activeGlow} scale-[1.01]`
                  : theme.idleBorder
              }`}
            >
              {/* Preview Artwork Thumbnail */}
              <div className="relative mb-2.5 h-28 w-full overflow-hidden rounded-2xl border border-[#F5F7FF]/15 sm:h-32">
                <Image
                  src={`/images/world-${wId}.jpg`}
                  alt={cfg.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 360px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07132D]/90 via-transparent to-transparent" />

                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${theme.badge}`}
                  >
                    World {wId}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm ${
                      storyUnlocked
                        ? 'border-[#008F62]/60 bg-[#07132D]/80 text-[#6EE7B7]'
                        : 'border-[#A855F7]/50 bg-[#07132D]/80 text-[#F5F7FF]/75'
                    }`}
                  >
                    {storyUnlocked ? (
                      <>
                        <Unlock className="h-2.5 w-2.5" />
                        <span>Unlocked</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-2.5 w-2.5" />
                        <span>Endless Open</span>
                      </>
                    )}
                  </span>
                </div>

                {isSelected && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#008F62] px-2.5 py-0.5 text-[10px] font-extrabold text-[#F5F7FF] shadow-[0_0_12px_rgba(0,143,98,0.6)]">
                    <Check className="h-3 w-3 stroke-[3]" />
                    <span>Selected</span>
                  </span>
                )}

                <div className="absolute right-2.5 bottom-2 left-2.5 flex items-center justify-between gap-2">
                  <span className="truncate text-base font-extrabold text-[#F5F7FF] drop-shadow">
                    {cfg.name}
                  </span>
                  <span
                    className={`shrink-0 text-[11px] font-bold ${theme.pillText}`}
                  >
                    {cfg.subtitle.split('·')[1]?.trim()}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#F5F7FF]/80">
                {cfg.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* World Progression Order Preview */}
      <div className="mt-4 rounded-[18px] border border-[#A855F7]/40 bg-[#07132D]/85 px-4 py-3 text-xs">
        {autoSwitch ? (
          <div className="flex flex-wrap items-center gap-1.5 text-[#F5F7FF]/90">
            <span className="inline-flex items-center gap-1 font-bold text-[#FFC94A]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                World Cycle (every {worldDurationMeters.toLocaleString()}m):
              </span>
            </span>
            {worldOrder.map((wId, idx) => (
              <span key={wId} className="inline-flex items-center gap-1">
                <span
                  className={`font-bold ${
                    idx === 0
                      ? 'text-[#F5F7FF] underline decoration-[#FFC94A]'
                      : WORLD_THEME[wId].pillText
                  }`}
                >
                  {WORLD_CONFIGS[wId].name}
                </span>
                {idx < worldOrder.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-[#F5F7FF]/45" />
                )}
              </span>
            ))}
            <span className="text-[#F5F7FF]/55">→ Repeat</span>
          </div>
        ) : (
          <div className="text-[#F5F7FF]/85">
            <strong className="text-[#FFC94A]">Single World Mode:</strong>{' '}
            Automatic world switching is turned OFF in Settings. You will stay
            in <strong>{WORLD_CONFIGS[selectedStartWorld].name}</strong> for the
            full run.
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playButtonClick();
            onClose();
          }}
          className="rounded-xl border border-[#A855F7]/40 bg-[#07132D]/85 px-5 py-3 text-sm font-bold text-[#F5F7FF]/90 transition hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playButtonClick();
            onStartEndless(selectedStartWorld);
          }}
          className="flex items-center justify-center gap-2 rounded-2xl border border-[#6EE7B7]/45 bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] px-6 py-3 text-sm font-extrabold tracking-wide text-[#F5F7FF] shadow-[0_8px_24px_rgba(0,143,98,0.48),inset_0_1px_0_rgba(255,255,255,0.3)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] sm:text-base"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>Start Endless Rush</span>
        </button>
      </div>
    </FestiveModalShell>
  );
}
