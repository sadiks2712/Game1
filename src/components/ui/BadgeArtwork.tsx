'use client';

import { Lock } from 'lucide-react';
import type { AchievementId } from '@/types/game';

interface BadgeArtworkProps {
  id: AchievementId;
  unlocked?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const BADGE_THEMES: Record<
  AchievementId,
  { ring: string; bg: string; glow: string; accent: string }
> = {
  first_run: {
    ring: '#FFC94A',
    bg: 'from-[#D7193F] to-[#7F1D1D]',
    glow: 'shadow-[0_0_18px_rgba(255,201,74,0.42)]',
    accent: '#FFC94A',
  },
  village_hero: {
    ring: '#FFC94A',
    bg: 'from-[#008F62] to-[#064E3B]',
    glow: 'shadow-[0_0_18px_rgba(0,143,98,0.45)]',
    accent: '#F5F7FF',
  },
  forest_explorer: {
    ring: '#38BDF8',
    bg: 'from-[#0284C7] to-[#0C2E4E]',
    glow: 'shadow-[0_0_18px_rgba(56,189,248,0.45)]',
    accent: '#BAE6FD',
  },
  candy_champion: {
    ring: '#F472B6',
    bg: 'from-[#DB2777] to-[#6B1349]',
    glow: 'shadow-[0_0_18px_rgba(244,114,182,0.45)]',
    accent: '#FFC94A',
  },
  unmask_jack_frost: {
    ring: '#A855F7',
    bg: 'from-[#7C3AED] to-[#211039]',
    glow: 'shadow-[0_0_20px_rgba(168,85,247,0.55)]',
    accent: '#FFC94A',
  },
  endless_1000: {
    ring: '#FFC94A',
    bg: 'from-[#F59E0B] to-[#92400E]',
    glow: 'shadow-[0_0_18px_rgba(255,201,74,0.5)]',
    accent: '#F5F7FF',
  },
  puzzle_master: {
    ring: '#A855F7',
    bg: 'from-[#6D28D9] to-[#1E1B4B]',
    glow: 'shadow-[0_0_18px_rgba(168,85,247,0.48)]',
    accent: '#7DD3FC',
  },
  gift_hoarder: {
    ring: '#008F62',
    bg: 'from-[#D7193F] to-[#881337]',
    glow: 'shadow-[0_0_18px_rgba(215,25,63,0.48)]',
    accent: '#FFC94A',
  },
};

function BadgeGlyph({ id, color }: { id: AchievementId; color: string }) {
  switch (id) {
    case 'first_run':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M6 23h21c2.5 0 4.5-1.5 5-4M9 23v3m14-3v3M5 26h24"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M11 20l2-7h10l2 4H11z"
            fill={color}
            opacity="0.9"
          />
          <path
            d="M18 6l1.7 3.4 3.8.5-2.7 2.6.6 3.7L18 14.4l-3.4 1.8.6-3.7-2.7-2.6 3.8-.5L18 6z"
            fill="#F5F7FF"
          />
        </svg>
      );
    case 'village_hero':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M18 5L7 15h3v13h16V15h3L18 5z"
            fill={color}
            opacity="0.22"
            stroke={color}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="15" y="19" width="6" height="9" rx="1.5" fill="#FFC94A" />
          <circle cx="18" cy="13" r="2.2" fill="#FFC94A" />
        </svg>
      );
    case 'forest_explorer':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M18 5v26M5 18h26M8.8 8.8l18.4 18.4M27.2 8.8L8.8 27.2"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="4.5" fill="#07132D" stroke="#FFC94A" strokeWidth="2" />
        </svg>
      );
    case 'candy_champion':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M23 12a5 5 0 0 0-10 0v15"
            stroke="#F5F7FF"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M23 12a5 5 0 0 0-10 0v15"
            stroke="#D7193F"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="3.5 4"
          />
          <circle cx="25" cy="23" r="4.5" fill={color} />
        </svg>
      );
    case 'unmask_jack_frost':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M7 24L10 11l8 5 8-5 3 13H7z"
            fill={color}
            stroke="#F5F7FF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="19" r="2.5" fill="#07132D" />
          <circle cx="18" cy="7.5" r="2" fill="#F5F7FF" />
        </svg>
      );
    case 'endless_1000':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M11 25c-3.5 0-6-2.8-6-7s2.5-7 6-7c4.5 0 9.5 14 14 14 3.5 0 6-2.8 6-7s-2.5-7-6-7c-4.5 0-9.5 14-14 14z"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'puzzle_master':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M10 10h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 1 0 5v5H10v-5a2.5 2.5 0 1 0 0-5v-6z"
            fill={color}
            opacity="0.28"
            stroke={color}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="18" r="3" fill="#FFC94A" />
        </svg>
      );
    case 'gift_hoarder':
      return (
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <rect
            x="8"
            y="14"
            width="20"
            height="14"
            rx="2.5"
            fill={color}
            opacity="0.25"
            stroke={color}
            strokeWidth="2.1"
          />
          <path d="M18 14v14M8 20h20" stroke="#FFC94A" strokeWidth="2.4" />
          <path
            d="M18 14c-3-4-7-3-5.5 0H18zm0 0c3-4 7-3 5.5 0H18z"
            fill="#FFC94A"
          />
        </svg>
      );
  }
}

export function BadgeArtwork({
  id,
  unlocked = true,
  size = 'md',
}: BadgeArtworkProps) {
  const theme = BADGE_THEMES[id];
  const dims =
    size === 'sm'
      ? 'h-10 w-10 rounded-xl'
      : size === 'lg'
        ? 'h-16 w-16 rounded-2xl'
        : 'h-12 w-12 rounded-2xl';

  if (!unlocked) {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center border border-[#3B366B]/60 bg-[#07132D]/85 text-slate-500 ${dims}`}
      >
        <div className="opacity-30">
          <BadgeGlyph id={id} color="#94A3B8" />
        </div>
        <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#3B366B] bg-[#171B3B] text-slate-300">
          <Lock className="h-2.5 w-2.5" />
        </span>
      </div>
    );
  }

  return (
    <div
      style={{ borderColor: theme.ring }}
      className={`relative flex shrink-0 items-center justify-center border-2 bg-gradient-to-br ${theme.bg} ${theme.glow} ${dims}`}
    >
      <BadgeGlyph id={id} color={theme.accent} />
    </div>
  );
}

/** Golden Christmas trophy crest for Endless Rush Completion & Story Victory. */
export function TrophyIllustration({
  variant = 'gold',
}: {
  variant?: 'gold' | 'emerald';
}) {
  const cupStart = variant === 'emerald' ? '#34D399' : '#FFE27A';
  const cupEnd = variant === 'emerald' ? '#008F62' : '#E59A17';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 112 96"
      className="mx-auto h-20 w-24 drop-shadow-[0_10px_22px_rgba(255,201,74,0.35)] sm:h-24 sm:w-28"
    >
      <defs>
        <linearGradient id="trophyCup" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={cupStart} />
          <stop offset="100%" stopColor={cupEnd} />
        </linearGradient>
      </defs>
      {/* Radiating aura stars */}
      <circle cx="20" cy="24" r="2.5" fill="#FFC94A" opacity="0.85" />
      <circle cx="92" cy="22" r="2.5" fill="#A855F7" opacity="0.85" />
      <circle cx="88" cy="56" r="2" fill="#F5F7FF" opacity="0.8" />
      <circle cx="24" cy="58" r="2" fill="#FFC94A" opacity="0.8" />

      {/* Cup handles */}
      <path
        d="M34 26 C20 26, 20 48, 36 50"
        fill="none"
        stroke="#FFC94A"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M78 26 C92 26, 92 48, 76 50"
        fill="none"
        stroke="#FFC94A"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Cup body */}
      <path
        d="M34 20 H78 L73 50 C71 61, 63 67, 56 67 C49 67, 41 61, 39 50 Z"
        fill="url(#trophyCup)"
        stroke="#FFF3C4"
        strokeWidth="2"
      />
      {/* Star emblem on cup */}
      <path
        d="M56 30 L59.1 36.4 L66 37.4 L61 42.3 L62.2 49.2 L56 45.9 L49.8 49.2 L51 42.3 L46 37.4 L52.9 36.4 Z"
        fill="#211039"
        opacity="0.85"
      />
      {/* Stem & Pedestal */}
      <rect x="51" y="66" width="10" height="12" rx="2" fill="#FFC94A" />
      <rect x="38" y="77" width="36" height="8" rx="3" fill="#D7193F" stroke="#FFC94A" strokeWidth="1.8" />
      <rect x="32" y="84" width="48" height="6" rx="3" fill="#171B3B" stroke="#FFC94A" strokeWidth="1.5" />
    </svg>
  );
}

/** Dramatic frost-cracked emblem for Story Game Over. */
export function GameOverFrostIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 112 96"
      className="mx-auto h-20 w-24 drop-shadow-[0_10px_22px_rgba(215,25,63,0.4)] sm:h-24 sm:w-28"
    >
      <circle
        cx="56"
        cy="48"
        r="34"
        fill="#171B3B"
        stroke="#D7193F"
        strokeWidth="3"
      />
      <circle
        cx="56"
        cy="48"
        r="27"
        fill="#211039"
        stroke="#A855F7"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      {/* Shattered Snowflake / Shield */}
      <path
        d="M56 26v44M34 48h44M40 32l32 32M72 32L40 64"
        stroke="#7DD3FC"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M44 36 L68 60 M68 36 L44 60"
        stroke="#D7193F"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Festive Santa illustration for the Loading Screen. */
export function SantaSleighIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 120"
      className="mx-auto h-28 w-32 drop-shadow-[0_10px_22px_rgba(7,19,45,0.75)] sm:h-32 sm:w-36"
    >
      <defs>
        <linearGradient id="loadCoat" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#D7193F" />
        </linearGradient>
      </defs>
      {/* Golden aura */}
      <circle cx="70" cy="58" r="46" fill="#FFC94A" opacity="0.1" />
      <circle cx="70" cy="58" r="36" fill="#A855F7" opacity="0.12" />

      {/* Sleigh Runners */}
      <path
        d="M24 98 H108 C118 98, 123 90, 120 83"
        fill="none"
        stroke="#FFC94A"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path d="M40 88v10M92 88v10" stroke="#FFC94A" strokeWidth="3.5" strokeLinecap="round" />

      {/* Sleigh Body */}
      <path
        d="M28 66 C34 86, 48 90, 100 88 L112 68 C92 72, 62 72, 28 66 Z"
        fill="url(#loadCoat)"
        stroke="#FFC94A"
        strokeWidth="2.2"
      />

      {/* Santa Torso & Head */}
      <circle cx="62" cy="58" r="14" fill="url(#loadCoat)" />
      <circle cx="62" cy="40" r="11" fill="#FFE0C8" />
      {/* Hat */}
      <path d="M50 36 C52 22, 68 18, 82 26 C76 32, 68 35, 50 36 Z" fill="#D7193F" />
      <circle cx="83" cy="27" r="4" fill="#F5F7FF" />
      <rect x="49" y="34" width="26" height="5" rx="2.5" fill="#F5F7FF" />
      {/* Beard */}
      <path d="M52 44 C52 55, 72 55, 72 44 Z" fill="#F5F7FF" />
      {/* Eyes */}
      <circle cx="58" cy="39" r="1.5" fill="#07132D" />
      <circle cx="66" cy="39" r="1.5" fill="#07132D" />

      {/* Gift sack in back */}
      <circle cx="42" cy="58" r="11" fill="#008F62" stroke="#FFC94A" strokeWidth="1.8" />
      <rect x="82" y="57" width="14" height="12" rx="2" fill="#A855F7" stroke="#FFC94A" strokeWidth="1.5" />
    </svg>
  );
}
