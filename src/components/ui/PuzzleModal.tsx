'use client';

import {
  Bell,
  CandyCane,
  CheckCircle2,
  Compass,
  FastForward,
  Gift,
  HelpCircle,
  RefreshCw,
  Signal,
  Snowflake,
  Sparkles,
  Star,
  Trees,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { Puzzle, PuzzleResponse } from '@/types/game';
import { AmbientSnowParticles, SnowCap } from './ThemePrimitives';

interface PuzzleModalProps {
  puzzleResponse: PuzzleResponse;
  reason: 'story_end' | 'endless_bonus';
  onSolve: () => void;
  onRequestNewPuzzle: () => void;
  onSkipEndless: () => void;
}

const CATEGORY_LABELS: Record<Puzzle['category'], string> = {
  riddle: 'Christmas Riddle',
  multiple_choice: 'Holiday Trivia',
  logic: 'Logic Deduction',
  pattern: 'Pattern Lock',
  memory: 'Memory Recall',
};

const MODAL_SNOWFLAKES = [
  { left: '8%', top: '14%', size: 22, opacity: 'opacity-15' },
  { left: '84%', top: '20%', size: 26, opacity: 'opacity-15' },
  { left: '19%', top: '42%', size: 14, opacity: 'opacity-10' },
  { left: '72%', top: '10%', size: 14, opacity: 'opacity-10' },
];

/** Holly sprig with 3 red berries for the wooden challenge banner. */
function HollySprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 32"
      className={`h-7 w-9 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] ${
        flip ? 'scale-x-[-1]' : ''
      }`}
    >
      <path
        d="M26 15 C19 6, 9 5, 3 10 C7 14, 7 18, 4 23 C12 24, 20 22, 26 15 Z"
        fill="#008F62"
        stroke="#064E3B"
        strokeWidth="1"
      />
      <path
        d="M27 18 C20 22, 14 27, 13 31 C19 30, 25 27, 29 22 Z"
        fill="#16A34A"
        stroke="#064E3B"
        strokeWidth="1"
      />
      <circle cx="28" cy="14" r="3.4" fill="#D7193F" />
      <circle cx="33" cy="18" r="3.2" fill="#DC2626" />
      <circle cx="27" cy="20" r="3.1" fill="#B91C1C" />
      <circle cx="27" cy="12.8" r="1" fill="#FCA5A5" />
      <circle cx="32" cy="16.8" r="0.9" fill="#FCA5A5" />
    </svg>
  );
}

/** Thoughtful Santa illustration overlapping the left edge of the parchment. */
function ThinkingSantaIllustration() {
  return (
    <div className="pointer-events-none relative flex shrink-0 flex-col items-center select-none">
      <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FFC94A] bg-[#211039]/90 text-lg font-black text-[#FFC94A] shadow-[0_0_16px_rgba(255,201,74,0.6)]">
        ?
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 130 132"
        className="h-24 w-24 drop-shadow-[0_8px_14px_rgba(7,19,45,0.65)] sm:h-32 sm:w-32"
      >
        <defs>
          <radialGradient id="santaCoat" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="65%" stopColor="#D7193F" />
            <stop offset="100%" stopColor="#88131D" />
          </radialGradient>
          <radialGradient id="santaFace" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#FFE0C8" />
            <stop offset="100%" stopColor="#F5B692" />
          </radialGradient>
          <linearGradient id="santaBeard" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCE8F8" />
          </linearGradient>
        </defs>

        <path
          d="M22 126 C22 96, 40 84, 64 84 C88 84, 106 96, 106 126 Z"
          fill="url(#santaCoat)"
        />
        <rect x="57" y="92" width="14" height="34" rx="5" fill="#F5F7FF" />
        <path d="M27 112 Q64 118 101 112 L103 122 Q64 128 25 122 Z" fill="#171B3B" />
        <rect
          x="54"
          y="109"
          width="20"
          height="16"
          rx="3"
          fill="none"
          stroke="#FFC94A"
          strokeWidth="3.5"
        />

        <path
          d="M36 44 C34 20, 56 8, 82 14 C96 17, 106 27, 110 38 C98 34, 88 35, 82 40 Z"
          fill="url(#santaCoat)"
        />
        <circle cx="111" cy="39" r="8" fill="#F5F7FF" />

        <ellipse cx="64" cy="54" rx="22" ry="20" fill="url(#santaFace)" />
        <ellipse cx="50" cy="59" rx="5" ry="3.2" fill="#F87171" opacity="0.5" />
        <ellipse cx="78" cy="59" rx="5" ry="3.2" fill="#F87171" opacity="0.5" />
        <path
          d="M52 50 Q55.5 46.5 59 50"
          fill="none"
          stroke="#3B1D1A"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M69 50 Q72.5 46.5 76 50"
          fill="none"
          stroke="#3B1D1A"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M50 44 Q55 41 60 44"
          fill="none"
          stroke="#F5F7FF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M68 43 Q73 40 78 43"
          fill="none"
          stroke="#F5F7FF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <ellipse cx="64" cy="56" rx="4.5" ry="3.6" fill="#F08A78" />

        <path
          d="M34 42 C42 32, 86 32, 94 42 C96 47, 92 50, 86 48 C72 44, 56 44, 42 48 C36 50, 32 47, 34 42 Z"
          fill="#F5F7FF"
        />

        <path
          d="M38 62 C36 86, 48 103, 64 104 C80 103, 92 86, 90 62 C82 67, 74 66, 64 68 C54 66, 46 67, 38 62 Z"
          fill="url(#santaBeard)"
        />
        <path
          d="M46 62 C52 57, 60 58, 64 62 C68 58, 76 57, 82 62 C78 68, 70 68, 64 65 C58 68, 50 68, 46 62 Z"
          fill="#FFFFFF"
        />

        <path
          d="M32 108 C22 100, 26 84, 44 76"
          fill="none"
          stroke="#B91C1C"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <circle cx="44" cy="76" r="7.5" fill="#F5F7FF" />
        <path
          d="M45 73 C49 69, 55 71, 56 76 C56 80, 50 82, 46 80 Z"
          fill="#FFE0C8"
        />
      </svg>
    </div>
  );
}

/** Festive pine tree, lantern, and gift boxes beside the parchment on desktop. */
function RightWinterSceneDecoration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 136"
      className="pointer-events-none hidden h-32 w-28 shrink-0 select-none drop-shadow-[0_6px_12px_rgba(7,19,45,0.65)] md:block"
    >
      <path d="M84 18 L64 52 H104 Z" fill="#008F62" />
      <path d="M84 18 L73 36 Q84 40 95 36 Z" fill="#E2E8F0" />
      <path d="M84 42 L58 84 H110 Z" fill="#166534" />
      <path d="M84 42 L70 62 Q84 66 98 62 Z" fill="#CBD5E1" />
      <path d="M84 68 L52 112 H116 Z" fill="#14532D" />

      <rect x="64" y="64" width="24" height="32" rx="4" fill="#171B3B" />
      <rect x="68" y="70" width="16" height="20" rx="2" fill="#FFC94A" />
      <ellipse cx="76" cy="80" rx="5" ry="7" fill="#FFFBEB" />
      <path d="M61 64 L76 54 L91 64 Z" fill="#334155" />
      <circle cx="76" cy="52" r="3" fill="none" stroke="#94A3B8" strokeWidth="2" />

      <rect x="26" y="88" width="32" height="28" rx="4" fill="#D7193F" />
      <rect x="39" y="88" width="6" height="28" fill="#FFC94A" />
      <rect x="26" y="99" width="32" height="6" fill="#FFC94A" />
      <path
        d="M42 88 C36 80, 30 82, 34 88 C38 88, 42 88, 42 88 Z M42 88 C48 80, 54 82, 50 88 C46 88, 42 88, 42 88 Z"
        fill="#FFC94A"
      />

      <rect x="12" y="102" width="18" height="16" rx="3" fill="#008F62" />
      <rect x="19" y="102" width="4" height="16" fill="#FFC94A" />
      <rect x="12" y="108" width="18" height="4" fill="#FFC94A" />

      <path
        d="M4 118 Q36 108 66 116 Q92 108 116 118 L116 130 L4 130 Z"
        fill="#E2EDF8"
      />
    </svg>
  );
}

/** Custom outlined fireplace & chimney icons plus Lucide fallbacks for answer cards. */
function OptionIllustration({ optionText, index }: { optionText: string; index: number }) {
  const t = optionText.toLowerCase();
  const iconClass = 'h-7 w-7 shrink-0 text-[#A855F7]/85';

  if (t.includes('fireplace') || t.includes('hearth') || t.includes('fire')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 32 32" className={iconClass} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 27h22M7 27V14a9 9 0 0 1 18 0v13" />
        <path d="M11 27v-7a5 5 0 0 1 10 0v7" />
        <path d="M16 25c-2-1.5-2.5-4 0-6.5 2.5 2.5 2 5 0 6.5Z" />
      </svg>
    );
  }
  if (t.includes('chimney') || t.includes('smoke')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 32 32" className={iconClass} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 17h14v10H9zM7 14h18v3H7z" />
        <path d="M15 11c0-2 3-2 3-4s-2-2.5-1-4" />
        <path d="M19 11c1-1.5 3-1.5 3-3.5" />
      </svg>
    );
  }
  if (t.includes('sack') || t.includes('gift') || t.includes('present') || t.includes('toy') || t.includes('stocking')) {
    return <Gift className={iconClass} strokeWidth={1.7} />;
  }
  if (t.includes('bell') || t.includes('sleigh') || t.includes('jingle')) {
    return <Bell className={iconClass} strokeWidth={1.7} />;
  }
  if (t.includes('snow') || t.includes('ice') || t.includes('icicle') || t.includes('frost')) {
    return <Snowflake className={iconClass} strokeWidth={1.7} />;
  }
  if (t.includes('tree') || t.includes('pine') || t.includes('wreath') || t.includes('evergreen')) {
    return <Trees className={iconClass} strokeWidth={1.7} />;
  }
  if (t.includes('candy') || t.includes('gingerbread') || t.includes('cookie') || t.includes('milk')) {
    return <CandyCane className={iconClass} strokeWidth={1.7} />;
  }
  if (t.includes('star') || t.includes('moon') || t.includes('lantern') || t.includes('light')) {
    return <Star className={iconClass} strokeWidth={1.7} />;
  }

  const fallbackIcons = [Gift, Compass, Sparkles, Bell];
  const FallbackIcon = fallbackIcons[index % fallbackIcons.length];
  return <FallbackIcon className={iconClass} strokeWidth={1.7} />;
}

export function PuzzleModal({
  puzzleResponse,
  reason,
  onSolve,
  onRequestNewPuzzle,
  onSkipEndless,
}: PuzzleModalProps) {
  const { puzzle, source, notice } = puzzleResponse;
  const [selected, setSelected] = useState<string | null>(null);
  const [memoryPhase, setMemoryPhase] = useState<'reveal' | 'question'>(
    puzzle.memoryReveal ? 'reveal' : 'question'
  );
  const [memorySeconds, setMemorySeconds] = useState(4);

  useEffect(() => {
    if (memoryPhase !== 'reveal') return;
    const timer = window.setInterval(() => {
      setMemorySeconds((prev) => {
        if (prev <= 1) {
          setMemoryPhase('question');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [memoryPhase]);

  const isAnswered = selected !== null;
  const isCorrect =
    selected !== null &&
    selected.trim().toLowerCase() === puzzle.correctAnswer.trim().toLowerCase();

  const handleChoose = (option: string) => {
    if (isAnswered) return;
    setSelected(option);
    const correct =
      option.trim().toLowerCase() === puzzle.correctAnswer.trim().toLowerCase();
    if (correct) {
      soundEngine.playPuzzleCorrect();
    } else {
      soundEngine.playPuzzleWrong();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        reason === 'story_end'
          ? 'Fragment Lock Challenge'
          : 'Bonus Mystery Challenge'
      }
      className="animate-modal-backdrop pointer-events-auto fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(33,16,57,0.85)_0%,rgba(7,19,45,0.93)_100%)] p-3 backdrop-blur-md sm:p-5"
    >
      <AmbientSnowParticles />

      <div className="animate-modal-card winter-scroll relative my-auto max-h-[94vh] w-full max-w-[780px] overflow-y-auto rounded-[24px] border-2 border-[#FFC94A]/85 bg-[linear-gradient(165deg,rgba(33,16,57,0.96)_0%,rgba(23,27,59,0.97)_52%,rgba(7,19,45,0.99)_100%)] px-4 pt-5 pb-6 text-[#F5F7FF] shadow-[0_0_44px_rgba(255,201,74,0.28),0_22px_60px_rgba(4,6,22,0.88),inset_0_1px_0_rgba(245,247,255,0.18)] sm:px-7 sm:pt-6 sm:pb-7">
        {/* Decorative Snow Corners */}
        <SnowCap position="top-left" />
        <SnowCap position="top-right" />
        <SnowCap position="bottom-left" compact />
        <SnowCap position="bottom-right" />

        {/* Subtle Snowflake, Snowy Hills & Winter Berry Decorations */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]">
          {MODAL_SNOWFLAKES.map((flake, i) => (
            <Snowflake
              key={i}
              style={{
                left: flake.left,
                top: flake.top,
                width: flake.size,
                height: flake.size,
              }}
              className={`absolute text-sky-200 ${flake.opacity}`}
            />
          ))}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 90"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-16 w-full opacity-25"
          >
            <path
              d="M0 70 Q150 25 340 62 Q540 20 800 58 L800 90 L0 90 Z"
              fill="#93C5FD"
            />
            <path
              d="M0 78 Q220 45 450 74 Q640 48 800 72 L800 90 L0 90 Z"
              fill="#F5F7FF"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 90 64"
            className="absolute bottom-1 left-2 h-14 w-20 opacity-75"
          >
            <path
              d="M6 62 Q22 38 48 22 M22 44 Q38 44 54 34 M16 52 Q10 34 18 18"
              fill="none"
              stroke="#475569"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="18" cy="18" r="4" fill="#D7193F" />
            <circle cx="48" cy="22" r="4" fill="#DC2626" />
            <circle cx="54" cy="34" r="3.5" fill="#D7193F" />
            <circle cx="31" cy="32" r="5" fill="#F5F7FF" />
            <circle cx="24" cy="24" r="4" fill="#E2E8F0" />
            <circle cx="40" cy="40" r="4.5" fill="#F5F7FF" />
          </svg>
        </div>

        {/* Content Layer */}
        <div className="relative z-10">
          {/* Header Badges */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FCA5A5]/45 bg-[linear-gradient(180deg,#E8294F_0%,#D7193F_100%)] px-3.5 py-1 text-xs font-bold text-[#F5F7FF] shadow-[0_3px_10px_rgba(215,25,63,0.45)]">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{CATEGORY_LABELS[puzzle.category]}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/55 bg-[#07132D]/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#D8B4FE]">
                <Signal className="h-3.5 w-3.5 text-[#A855F7]" />
                <span>{puzzle.difficulty}</span>
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/80 bg-[#07132D]/90 px-3.5 py-1 text-xs font-bold text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.22)]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFC94A]" />
              <span>{source === 'gnani' ? 'Gnani Evon AI' : 'Curated Bank'}</span>
            </span>
          </div>

          {/* Wooden Christmas Banner Title */}
          <div className="mb-2 flex flex-col items-center">
            <div className="relative inline-flex max-w-full items-center gap-1.5 sm:gap-2.5">
              <HollySprig />
              <div className="relative rounded-2xl border border-[#FFC94A]/50 bg-[linear-gradient(180deg,#8A4721_0%,#6A3215_55%,#4B200B_100%)] px-4 py-2 text-center shadow-[0_6px_18px_rgba(6,4,18,0.6),inset_0_1px_0_rgba(255,220,175,0.28)] sm:px-7">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 14"
                  className="pointer-events-none absolute -top-[6px] right-4 h-3.5 w-24 drop-shadow-sm"
                >
                  <path
                    d="M2 8 C12 2, 28 1, 44 5 C58 2, 76 1, 90 5 C102 3, 114 4, 118 8 C108 11, 95 9, 82 11 C68 13, 52 9, 38 11 C24 13, 11 10, 2 8 Z"
                    fill="#F5F7FF"
                  />
                </svg>
                <h2 className="text-base font-extrabold tracking-tight text-[#FFC94A] drop-shadow-[0_2px_3px_rgba(26,10,4,0.9)] sm:text-xl">
                  {reason === 'story_end'
                    ? 'Fragment Lock Challenge!'
                    : '1,000m Bonus Mystery Challenge!'}
                </h2>
              </div>
              <HollySprig flip />
            </div>

            {notice && (
              <p className="mt-2 text-center text-xs font-medium text-[#F5F7FF]/80">
                {notice}
              </p>
            )}
          </div>

          {/* Question Section: Santa + Warm Parchment Scroll + Winter Props */}
          <div className="my-3.5 flex flex-col items-center gap-2 sm:flex-row sm:items-end sm:gap-0">
            <div className="z-20 -mb-3 sm:-mr-5 sm:mb-0">
              <ThinkingSantaIllustration />
            </div>

            <div className="relative flex-1 rounded-[20px] border-2 border-[#D4A366] bg-[linear-gradient(180deg,#FBEAD0_0%,#F1D19C_58%,#E3B675_100%)] px-5 py-5 text-center shadow-[0_10px_24px_rgba(7,19,45,0.55),inset_0_2px_8px_rgba(161,98,37,0.22)] sm:px-7 sm:py-6">
              <SnowCap position="top-left" compact />
              <SnowCap position="top-right" compact />

              {memoryPhase === 'reveal' && puzzle.memoryReveal ? (
                <div>
                  <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7C2D12]">
                    Memorize This Sleigh Clue ({memorySeconds}s)
                  </p>
                  <div className="my-2 text-xl font-black tracking-wide text-[#450A0A] sm:text-2xl">
                    {puzzle.memoryReveal}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMemoryPhase('question')}
                    className="mt-2 rounded-xl bg-[#008F62] px-4 py-1.5 text-xs font-bold text-[#F5F7FF] shadow hover:brightness-110"
                  >
                    I’m Ready!
                  </button>
                </div>
              ) : (
                <p className="text-[15px] font-extrabold leading-relaxed text-[#450A0A] sm:text-[17px]">
                  {puzzle.question}
                </p>
              )}
            </div>

            <div className="z-20 -ml-4 hidden md:block">
              <RightWinterSceneDecoration />
            </div>
          </div>

          {/* 2x2 Interactive Answer Cards */}
          {memoryPhase === 'question' && (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {puzzle.options.map((opt, idx) => {
                const isThisSelected = selected === opt;
                const isThisCorrect =
                  opt.trim().toLowerCase() ===
                  puzzle.correctAnswer.trim().toLowerCase();

                let cardStyle =
                  'border-[#A855F7]/65 bg-[linear-gradient(180deg,rgba(33,16,57,0.92)_0%,rgba(23,27,59,0.96)_100%)] shadow-[0_4px_16px_rgba(7,19,45,0.5),0_0_14px_rgba(168,85,247,0.22),inset_0_1px_0_rgba(245,247,255,0.18)] hover:-translate-y-0.5 hover:border-[#FFC94A] hover:shadow-[0_8px_22px_rgba(168,85,247,0.38),inset_0_1px_0_rgba(245,247,255,0.25)]';

                if (isAnswered) {
                  if (isThisCorrect) {
                    cardStyle =
                      'border-[#008F62] ring-2 ring-[#6EE7B7]/40 bg-[linear-gradient(180deg,rgba(0,143,98,0.92)_0%,rgba(6,78,59,0.96)_100%)] shadow-[0_0_24px_rgba(0,143,98,0.45),inset_0_1px_0_rgba(255,255,255,0.25)]';
                  } else if (isThisSelected) {
                    cardStyle =
                      'border-[#D7193F] ring-2 ring-[#FCA5A5]/40 bg-[linear-gradient(180deg,rgba(215,25,63,0.92)_0%,rgba(127,29,29,0.96)_100%)] shadow-[0_0_24px_rgba(215,25,63,0.45),inset_0_1px_0_rgba(255,255,255,0.2)]';
                  } else {
                    cardStyle =
                      'border-[#3B366B]/40 bg-[#171B3B]/55 opacity-55';
                  }
                }

                return (
                  <button
                    key={`${puzzle.id}-${idx}`}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChoose(opt)}
                    className={`group flex items-center justify-between gap-3 rounded-[18px] border-[1.5px] px-3.5 py-3 text-left transition-all duration-200 active:scale-[0.98] ${cardStyle}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-base font-black shadow-[0_2px_6px_rgba(0,0,0,0.4)] ${
                          isThisSelected
                            ? 'border-[#FFC94A] bg-[#FFC94A] text-[#07132D]'
                            : 'border-[#FFC94A]/55 bg-[linear-gradient(180deg,#E8294F_0%,#D7193F_100%)] text-[#FFC94A]'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm font-bold leading-snug text-[#F5F7FF] sm:text-[15px]">
                        {opt}
                      </span>
                    </div>

                    {isAnswered && isThisCorrect ? (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-[#6EE7B7]" />
                    ) : isAnswered && isThisSelected ? (
                      <XCircle className="h-6 w-6 shrink-0 text-[#FCA5A5]" />
                    ) : (
                      <OptionIllustration optionText={opt} index={idx} />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback & Explanation */}
          {isAnswered && (
            <div
              className={`animate-card-rise mt-4 rounded-[18px] border px-4 py-3 ${
                isCorrect
                  ? 'border-[#008F62]/70 bg-[#07132D]/90'
                  : 'border-[#D7193F]/70 bg-[#211039]/90'
              }`}
            >
              <div className="mb-1 flex items-center gap-2 text-sm font-extrabold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#6EE7B7]" />
                    <span className="text-[#6EE7B7]">
                      Correct! +200 Points
                      {reason === 'endless_bonus' ? ' & +2 Gifts' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-[#FCA5A5]" />
                    <span className="text-[#FCA5A5]">
                      Not quite! Correct answer: {puzzle.correctAnswer}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#F5F7FF]/90">
                {puzzle.explanation}
              </p>
            </div>
          )}

          {/* Actions Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            {reason === 'endless_bonus' && !isAnswered && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onSkipEndless();
                }}
                className="relative inline-flex items-center gap-2.5 rounded-full border-[1.5px] border-[#FFC94A] bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] px-5 py-2.5 text-sm font-extrabold text-[#F5F7FF] shadow-[0_0_18px_rgba(255,201,74,0.28),0_6px_16px_rgba(0,143,98,0.45),inset_0_1px_0_rgba(255,255,255,0.3)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
              >
                <SnowCap position="top-right" compact />
                <FastForward className="h-4 w-4 fill-current text-[#F5F7FF]" />
                <span>Skip Bonus &amp; Keep Running</span>
              </button>
            )}

            {isAnswered && isCorrect && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onSolve();
                }}
                className="rounded-full border-[1.5px] border-[#FFC94A] bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] px-6 py-2.5 text-sm font-extrabold text-[#F5F7FF] shadow-[0_0_18px_rgba(0,143,98,0.38)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
              >
                {reason === 'story_end'
                  ? 'Claim Fragment & Continue'
                  : 'Resume Endless Rush'}
              </button>
            )}

            {isAnswered && !isCorrect && reason === 'story_end' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onRequestNewPuzzle();
                }}
                className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#FCA5A5]/60 bg-[linear-gradient(180deg,#EC244B_0%,#D7193F_100%)] px-6 py-2.5 text-sm font-extrabold text-[#F5F7FF] shadow-[0_6px_18px_rgba(215,25,63,0.45)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try New Puzzle</span>
              </button>
            )}

            {isAnswered && !isCorrect && reason === 'endless_bonus' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onSkipEndless();
                }}
                className="rounded-full border border-[#A855F7]/50 bg-[#07132D] px-6 py-2.5 text-sm font-extrabold text-[#F5F7FF] transition hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
              >
                Resume Endless Rush
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
