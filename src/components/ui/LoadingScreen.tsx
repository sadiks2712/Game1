'use client';

import { Compass, Sparkles } from 'lucide-react';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import type { WorldId } from '@/types/game';
import { SantaSleighIllustration } from './BadgeArtwork';
import { AmbientSnowParticles, SnowCap } from './ThemePrimitives';

interface LoadingScreenProps {
  worldId?: WorldId;
  statusText?: string;
}

export function LoadingScreen({
  worldId = 1,
  statusText = 'Preparing North Pole 3D Sleigh Track...',
}: LoadingScreenProps) {
  const worldCfg = WORLD_CONFIGS[worldId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#211039_0%,#07132D_68%,#040A1A_100%)] p-4 text-[#F5F7FF]">
      <AmbientSnowParticles />

      <div className="animate-modal-card relative w-full max-w-md rounded-[24px] border-2 border-[#FFC94A]/75 bg-[linear-gradient(165deg,rgba(23,27,59,0.92)_0%,rgba(33,16,57,0.94)_100%)] p-6 text-center shadow-[0_0_42px_rgba(255,201,74,0.22),0_24px_56px_rgba(4,6,22,0.88)] backdrop-blur-xl sm:p-7">
        <SnowCap position="top-left" />
        <SnowCap position="top-right" />

        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/60 bg-[#07132D]/85 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC94A]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Santa’s Mystery Rush</span>
        </div>

        <SantaSleighIllustration />

        <h2 className="mt-2 text-xl font-black tracking-tight text-[#F5F7FF] sm:text-2xl">
          {worldCfg.name}
        </h2>
        <div className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#A855F7]">
          <Compass className="h-3.5 w-3.5 text-[#FFC94A]" />
          <span>{worldCfg.subtitle}</span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[#F5F7FF]/80">
          {worldCfg.description}
        </p>

        {/* Animated Loading Progress Track */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-[#F5F7FF]/75">
            <span>{statusText}</span>
            <span className="text-[#FFC94A]">Loading</span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-[#A855F7]/40 bg-[#07132D]">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#D7193F] via-[#FFC94A] to-[#008F62]" />
            <div className="animate-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
          </div>
        </div>
      </div>
    </div>
  );
}
