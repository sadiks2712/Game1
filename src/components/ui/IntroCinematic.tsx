'use client';

import { ArrowRight, Compass, ScrollText, Snowflake, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface IntroCinematicProps {
  onFinish: () => void;
}

const SLIDES = [
  {
    badge: 'Chapter 1 · North Pole Crisis',
    title: 'The Magical Gift List Vanishes!',
    body: 'On a quiet Christmas Eve, a cloaked figure swept through Santa’s workshop and stole the Magical Gift List—the enchanted ledger guiding every sleigh delivery.',
    Icon: ScrollText,
    accent: 'text-[#F5B82E] border-[#F5B82E]/50',
  },
  {
    badge: 'Chapter 2 · Four Frozen Worlds',
    title: 'Split Into Four Shards',
    body: 'To stop Santa in his tracks, the thief shattered the list into four glowing fragments hidden across Snowy Village, Frozen Forest, Candy Kingdom, and Shadow Castle.',
    Icon: Compass,
    accent: 'text-[#7DD3FC] border-[#7DD3FC]/50',
  },
  {
    badge: 'Chapter 3 · Icy Suspicions',
    title: 'Follow the Trail of Frost',
    body: 'Follow crystalline footprints, frozen emblems, and chilling echoes across all four worlds to uncover who is really behind the theft.',
    Icon: Snowflake,
    accent: 'text-[#7DD3FC] border-[#7DD3FC]/50',
  },
  {
    badge: 'Chapter 4 · Sleigh Takeoff',
    title: 'Run. Explore. Solve. Save Christmas!',
    body: 'Steer Santa’s sleigh across three lanes, collect gifts and magical power-ups, solve festive mysteries, and confront the Shadow Thief!',
    Icon: Sparkles,
    accent: 'text-[#F5B82E] border-[#F5B82E]/50',
  },
];

export function IntroCinematic({ onFinish }: IntroCinematicProps) {
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;
  const SlideIcon = slide.Icon;

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#0B1528]/88 p-4">
      <div className="w-full max-w-lg rounded-2xl border-2 border-[#F5B82E] bg-[#12213C] p-6 text-center text-[#F8FAFC]">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#243B64] bg-[#0B1528] px-3 py-1 text-xs font-bold text-[#F5B82E]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{slide.badge}</span>
        </div>

        <div
          className={`mx-auto my-4 flex h-16 w-16 items-center justify-center rounded-2xl border bg-[#0B1528] ${slide.accent}`}
        >
          <SlideIcon className="h-8 w-8" />
        </div>

        <h2 className="mb-2 text-2xl font-black text-[#F8FAFC]">
          {slide.title}
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-[#F8FAFC]/85">
          {slide.body}
        </p>

        {/* Progress Dots */}
        <div className="mb-5 flex justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-all ${
                idx === step ? 'w-6 bg-[#F5B82E]' : 'w-2 bg-[#243B64]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onFinish}
            className="rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-2.5 text-xs font-bold text-[#F8FAFC]/80 hover:border-[#F5B82E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B82E]"
          >
            Skip Intro
          </button>

          <button
            type="button"
            onClick={() => {
              if (isLast) {
                onFinish();
              } else {
                setStep((s) => s + 1);
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C81E2B] px-5 py-2.5 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B82E]"
          >
            <span>{isLast ? 'Start Adventure' : 'Next'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
