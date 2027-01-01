'use client';

import { ArrowRight, Compass, ScrollText, Snowflake, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '@/lib/audio/soundEngine';
import { FestiveModalShell } from './ThemePrimitives';

interface IntroCinematicProps {
  onFinish: () => void;
}

const SLIDES = [
  {
    badge: 'Chapter 1 · North Pole Crisis',
    title: 'The Magical Gift List Vanishes!',
    body: 'On a quiet Christmas Eve, a cloaked figure swept through Santa’s workshop and stole the Magical Gift List—the enchanted ledger guiding every sleigh delivery.',
    Icon: ScrollText,
    accent: 'text-[#FFC94A] border-[#FFC94A]/55 shadow-[0_0_22px_rgba(255,201,74,0.22)]',
  },
  {
    badge: 'Chapter 2 · Four Frozen Worlds',
    title: 'Split Into Four Shards',
    body: 'To stop Santa in his tracks, the thief shattered the list into four glowing fragments hidden across Snowy Village, Frozen Forest, Candy Kingdom, and Shadow Castle.',
    Icon: Compass,
    accent: 'text-[#7DD3FC] border-[#7DD3FC]/55 shadow-[0_0_22px_rgba(125,211,252,0.22)]',
  },
  {
    badge: 'Chapter 3 · Icy Suspicions',
    title: 'Follow the Trail of Frost',
    body: 'Follow crystalline footprints, frozen emblems, and chilling echoes across all four worlds to uncover who is really behind the theft.',
    Icon: Snowflake,
    accent: 'text-[#A855F7] border-[#A855F7]/55 shadow-[0_0_22px_rgba(168,85,247,0.24)]',
  },
  {
    badge: 'Chapter 4 · Sleigh Takeoff',
    title: 'Run. Explore. Solve. Save Christmas!',
    body: 'Steer Santa’s sleigh across three lanes, collect gifts and magical power-ups, solve festive mysteries, and confront the Shadow Thief!',
    Icon: Sparkles,
    accent: 'text-[#FFC94A] border-[#FFC94A]/55 shadow-[0_0_22px_rgba(255,201,74,0.24)]',
  },
];

export function IntroCinematic({ onFinish }: IntroCinematicProps) {
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;
  const SlideIcon = slide.Icon;

  return (
    <FestiveModalShell
      maxWidthClass="max-w-lg"
      ariaLabel="Story Introduction"
      onClose={onFinish}
      closeLabel="Close story intro"
    >
      <div className="text-center">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/60 bg-[#07132D]/85 px-3.5 py-1 text-xs font-extrabold text-[#FFC94A]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{slide.badge}</span>
        </div>

        <div
          key={step}
          className={`animate-card-rise mx-auto my-4 flex h-16 w-16 items-center justify-center rounded-[20px] border bg-[#07132D]/90 ${slide.accent}`}
        >
          <SlideIcon className="h-8 w-8" />
        </div>

        <h2 className="mb-2 text-2xl font-black tracking-tight text-[#F5F7FF]">
          {slide.title}
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-[#F5F7FF]/85">
          {slide.body}
        </p>

        {/* Progress Dots */}
        <div className="mb-5 flex justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Chapter ${idx + 1}`}
              onClick={() => {
                soundEngine.playButtonClick();
                setStep(idx);
              }}
              className={`h-2 rounded-full transition-all ${
                idx === step
                  ? 'w-7 bg-[#FFC94A] shadow-[0_0_8px_rgba(255,201,74,0.6)]'
                  : 'w-2 bg-[#3B366B] hover:bg-[#A855F7]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onFinish();
            }}
            className="rounded-xl border border-[#A855F7]/40 bg-[#07132D]/80 px-4 py-2.5 text-xs font-bold text-[#F5F7FF]/85 transition hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
          >
            Skip Intro
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              if (isLast) {
                onFinish();
              } else {
                setStep((s) => s + 1);
              }
            }}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#FCA5A5]/45 bg-[linear-gradient(180deg,#EC244B_0%,#D7193F_55%,#9F1239_100%)] px-6 py-2.5 text-sm font-extrabold text-[#F5F7FF] shadow-[0_8px_20px_rgba(215,25,63,0.45)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
          >
            <span>{isLast ? 'Start Adventure' : 'Next'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </FestiveModalShell>
  );
}
