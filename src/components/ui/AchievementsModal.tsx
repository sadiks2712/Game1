'use client';

import { Award, CheckCircle2, Lock } from 'lucide-react';
import { ACHIEVEMENTS } from '@/config/gameConfig';
import type { AchievementId, PlayerProgress } from '@/types/game';
import { BadgeArtwork } from './BadgeArtwork';
import { FestiveModalShell } from './ThemePrimitives';

interface AchievementsModalProps {
  progress: PlayerProgress;
  onClose: () => void;
}

const ACHIEVEMENT_ORDER: AchievementId[] = [
  'first_run',
  'village_hero',
  'forest_explorer',
  'candy_champion',
  'unmask_jack_frost',
  'endless_1000',
  'puzzle_master',
  'gift_hoarder',
];

function getProgressMeta(
  id: AchievementId,
  progress: PlayerProgress,
  unlocked: boolean
): { current: number; target: number; label: string } {
  switch (id) {
    case 'first_run': {
      const val = unlocked || progress.recentRuns.length > 0 ? 1 : 0;
      return { current: val, target: 1, label: `${val} / 1 run` };
    }
    case 'village_hero': {
      const val = unlocked || progress.completedWorlds.includes(1) ? 1 : 0;
      return { current: val, target: 1, label: `${val} / 1 world` };
    }
    case 'forest_explorer': {
      const val = unlocked || progress.completedWorlds.includes(2) ? 1 : 0;
      return { current: val, target: 1, label: `${val} / 1 world` };
    }
    case 'candy_champion': {
      const val = unlocked || progress.completedWorlds.includes(3) ? 1 : 0;
      return { current: val, target: 1, label: `${val} / 1 world` };
    }
    case 'unmask_jack_frost': {
      const val = unlocked || progress.completedWorlds.includes(4) ? 1 : 0;
      return { current: val, target: 1, label: `${val} / 1 mystery` };
    }
    case 'endless_1000': {
      const dist = Math.min(1000, progress.bestEndlessDistance);
      return {
        current: unlocked ? 1000 : dist,
        target: 1000,
        label: `${(unlocked ? 1000 : dist).toLocaleString()} / 1,000m`,
      };
    }
    case 'puzzle_master': {
      const solved = Math.min(5, progress.totalPuzzlesSolved);
      return {
        current: unlocked ? 5 : solved,
        target: 5,
        label: `${unlocked ? 5 : solved} / 5 puzzles`,
      };
    }
    case 'gift_hoarder': {
      const gifts = Math.min(25, progress.totalGifts);
      return {
        current: unlocked ? 25 : gifts,
        target: 25,
        label: `${unlocked ? 25 : gifts} / 25 gifts`,
      };
    }
  }
}

export function AchievementsModal({
  progress,
  onClose,
}: AchievementsModalProps) {
  const unlockedCount = progress.achievements.length;
  const pct = Math.round((unlockedCount / ACHIEVEMENT_ORDER.length) * 100);

  return (
    <FestiveModalShell
      title="Achievements & Detective Badges"
      icon={<Award className="h-5 w-5" />}
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/55 bg-[#07132D]/85 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC94A]">
          <Award className="h-3 w-3" />
          <span>{unlockedCount} / 8 Unlocked</span>
        </span>
      }
      onClose={onClose}
      closeLabel="Close achievements"
      maxWidthClass="max-w-2xl"
    >
      {/* Overall Completion Bar */}
      <div className="mb-4 rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/80 p-3.5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span className="text-[#F5F7FF]/90">Holiday Detective Collection</span>
          <span className="text-[#FFC94A]">{pct}% Complete</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#171B3B]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D7193F] via-[#FFC94A] to-[#008F62] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACHIEVEMENT_ORDER.map((id, idx) => {
          const unlocked = progress.achievements.includes(id);
          const info = ACHIEVEMENTS[id];
          const prog = getProgressMeta(id, progress, unlocked);
          const barPct = Math.round((prog.current / prog.target) * 100);

          return (
            <div
              key={id}
              style={{ animationDelay: `${idx * 40}ms` }}
              className={`animate-card-rise flex flex-col justify-between rounded-[20px] border p-3.5 transition ${
                unlocked
                  ? 'border-[#FFC94A]/70 bg-[linear-gradient(160deg,rgba(255,201,74,0.12)_0%,rgba(23,27,59,0.92)_100%)] shadow-[0_0_20px_rgba(255,201,74,0.14)]'
                  : 'border-[#3B366B]/60 bg-[#07132D]/78 opacity-85'
              }`}
            >
              <div className="flex items-start gap-3">
                <BadgeArtwork id={id} unlocked={unlocked} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`truncate text-sm font-extrabold ${
                        unlocked ? 'text-[#FFC94A]' : 'text-[#F5F7FF]/85'
                      }`}
                    >
                      {info.title}
                    </h3>
                    {unlocked ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#008F62]/25 px-2 py-0.5 text-[10px] font-extrabold text-[#6EE7B7]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#171B3B] px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        <Lock className="h-2.5 w-2.5" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#F5F7FF]/75">
                    {info.description}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#F5F7FF]/60">Progress</span>
                  <span
                    className={
                      unlocked ? 'font-bold text-[#6EE7B7]' : 'text-[#FFC94A]'
                    }
                  >
                    {prog.label}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#171B3B]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      unlocked
                        ? 'bg-[#008F62]'
                        : 'bg-gradient-to-r from-[#A855F7] to-[#FFC94A]'
                    }`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </FestiveModalShell>
  );
}
