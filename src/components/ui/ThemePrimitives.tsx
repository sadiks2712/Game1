'use client';

import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { soundEngine } from '@/lib/audio/soundEngine';

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
}

/** Smoothly counts up a numeric stat with requestAnimationFrame, respecting reduced motion. */
export function CountUpValue({
  value,
  durationMs = 850,
  suffix = '',
  prefix = '',
}: {
  value: number;
  durationMs?: number;
  suffix?: string;
  prefix?: string;
}) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => (reducedMotion ? value : 0));

  useEffect(() => {
    if (reducedMotion || value <= 0) {
      const raf = window.requestAnimationFrame(() => setDisplay(value));
      return () => window.cancelAnimationFrame(raf);
    }

    let frameId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value, durationMs, reducedMotion]);

  return (
    <>
      {prefix}
      {(reducedMotion ? value : display).toLocaleString()}
      {suffix}
    </>
  );
}

const SNOW_PARTICLES = [
  { left: '6%', size: 3, duration: '11s', delay: '0s' },
  { left: '14%', size: 4, duration: '14s', delay: '-3s' },
  { left: '24%', size: 2.5, duration: '9.5s', delay: '-6s' },
  { left: '35%', size: 3.5, duration: '13s', delay: '-2s' },
  { left: '46%', size: 3, duration: '10.5s', delay: '-5s' },
  { left: '57%', size: 4, duration: '15s', delay: '-7s' },
  { left: '68%', size: 2.5, duration: '12s', delay: '-1s' },
  { left: '77%', size: 3.5, duration: '10s', delay: '-4s' },
  { left: '86%', size: 3, duration: '13.5s', delay: '-8s' },
  { left: '94%', size: 4, duration: '11.5s', delay: '-2.5s' },
];

const CELEBRATION_SPARKLES = [
  { left: '10%', bottom: '12%', color: 'bg-[#FFC94A]', size: 6, delay: '0s' },
  { left: '22%', bottom: '18%', color: 'bg-[#A855F7]', size: 5, delay: '0.6s' },
  { left: '36%', bottom: '10%', color: 'bg-[#F5F7FF]', size: 4, delay: '1.2s' },
  { left: '52%', bottom: '14%', color: 'bg-[#FFC94A]', size: 6, delay: '0.3s' },
  { left: '68%', bottom: '16%', color: 'bg-[#008F62]', size: 5, delay: '0.9s' },
  { left: '80%', bottom: '12%', color: 'bg-[#D7193F]', size: 5, delay: '1.5s' },
  { left: '90%', bottom: '20%', color: 'bg-[#FFC94A]', size: 4, delay: '0.4s' },
];

/** Subtle ambient snow particles rendered inside backgrounds & overlays. */
export function AmbientSnowParticles({
  celebrate = false,
}: {
  celebrate?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {SNOW_PARTICLES.map((flake, idx) => (
        <span
          key={idx}
          className="animate-snowfall absolute -top-3 rounded-full bg-[#F5F7FF]/80 blur-[0.3px]"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
      {celebrate &&
        CELEBRATION_SPARKLES.map((sparkle, idx) => (
          <span
            key={`sparkle-${idx}`}
            className={`animate-celebrate-float absolute rounded-full ${sparkle.color} opacity-80 shadow-[0_0_8px_currentColor]`}
            style={{
              left: sparkle.left,
              bottom: sparkle.bottom,
              width: `${sparkle.size}px`,
              height: `${sparkle.size}px`,
              animationDelay: sparkle.delay,
            }}
          />
        ))}
    </div>
  );
}

/** Fluffy layered snow drift perched on top or bottom corners of cards and CTA buttons. */
export function SnowCap({
  position = 'top-left',
  compact = false,
}: {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  compact?: boolean;
}) {
  const posClass =
    position === 'top-left'
      ? '-top-[7px] left-3'
      : position === 'top-right'
        ? '-top-[7px] right-3 scale-x-[-1]'
        : position === 'bottom-right'
          ? '-bottom-[7px] right-3 scale-[-1]'
          : '-bottom-[7px] left-3 scale-y-[-1]';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 128 24"
      width={compact ? 76 : 128}
      height={compact ? 18 : 24}
      className={`pointer-events-none absolute z-20 drop-shadow-[0_3px_4px_rgba(7,19,45,0.55)] ${
        compact ? 'w-14 sm:w-[76px]' : 'w-20 sm:w-32'
      } ${posClass}`}
    >
      <path
        d="M2 14 C6 5, 19 2, 31 5 C40 1, 56 1, 66 6 C77 3, 93 4, 102 9 C112 8, 121 10, 125 14 C118 17, 108 15, 99 18 C89 21, 78 16, 67 19 C55 22, 43 16, 31 19 C19 21, 9 18, 2 14 Z"
        fill="#CFE4FF"
      />
      <path
        d="M4 12 C8 5, 20 2, 31 5 C41 1, 56 1, 66 6 C77 3, 92 4, 101 8 C110 7, 118 9, 122 12 C113 14, 104 12, 95 14 C85 16, 75 12, 65 15 C54 17, 43 12, 31 15 C20 17, 10 14, 4 12 Z"
        fill="#F5F7FF"
      />
    </svg>
  );
}

/** Delicate snowflake accent etched inside primary buttons or headers. */
export function SnowflakeOrnament({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M16 3v26M3 16h26M6.8 6.8l18.4 18.4M25.2 6.8L6.8 25.2" />
      <path d="M13 6l3 3 3-3M13 26l3-3 3 3M6 13l3 3-3 3M26 13l-3 3 3 3" />
    </svg>
  );
}

/** Subtle evergreen tree silhouette along bottom corners of cards/buttons. */
export function PineSilhouette({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 28"
      className={className}
      fill="currentColor"
    >
      <path d="M10 28 L17 12 L24 28 Z M20 28 L29 6 L38 28 Z M34 28 L42 14 L50 28 Z" />
    </svg>
  );
}

interface FestiveModalShellProps {
  children: ReactNode;
  title?: string;
  badge?: ReactNode;
  icon?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  maxWidthClass?: string;
  zIndexClass?: string;
  borderAccentClass?: string;
  celebrate?: boolean;
  showSnowCaps?: boolean;
  ariaLabel?: string;
}

/**
 * Reusable AAA glassmorphism modal frame matching the Midnight Navy, Deep Purple,
 * and Glowing Gold design system with smooth entrance and responsive scrolling.
 */
export function FestiveModalShell({
  children,
  title,
  badge,
  icon,
  onClose,
  closeLabel = 'Close modal',
  maxWidthClass = 'max-w-xl',
  zIndexClass = 'z-40',
  borderAccentClass = 'border-[#FFC94A]/80 shadow-[0_0_40px_rgba(255,201,74,0.24),0_24px_60px_rgba(4,6,22,0.88),inset_0_1px_0_rgba(245,247,255,0.16)]',
  celebrate = false,
  showSnowCaps = true,
  ariaLabel,
}: FestiveModalShellProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? title ?? 'Game modal'}
      className={`animate-modal-backdrop pointer-events-auto fixed inset-0 ${zIndexClass} flex items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(33,16,57,0.82)_0%,rgba(7,19,45,0.92)_100%)] p-3 backdrop-blur-md sm:p-5`}
    >
      <AmbientSnowParticles celebrate={celebrate} />

      <div
        className={`animate-modal-card winter-scroll relative my-auto max-h-[93vh] w-full ${maxWidthClass} overflow-y-auto rounded-[22px] border-2 bg-[linear-gradient(165deg,rgba(23,27,59,0.95)_0%,rgba(33,16,57,0.96)_60%,rgba(7,19,45,0.98)_100%)] p-5 text-[#F5F7FF] backdrop-blur-xl sm:p-6 ${borderAccentClass}`}
      >
        {showSnowCaps && (
          <>
            <SnowCap position="top-left" compact />
            <SnowCap position="top-right" compact />
          </>
        )}

        {/* Ambient Purple/Gold top inner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 rounded-t-[20px] bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.16)_0%,transparent_70%)]"
        />

        {(title || badge || onClose) && (
          <div className="relative z-10 mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              {badge && <div className="mb-1.5">{badge}</div>}
              {title && (
                <div className="flex items-center gap-2.5">
                  {icon && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FFC94A]/50 bg-[#07132D]/80 text-[#FFC94A] shadow-[0_0_14px_rgba(255,201,74,0.2)]">
                      {icon}
                    </div>
                  )}
                  <h2 className="truncate text-lg font-extrabold tracking-tight text-[#F5F7FF] sm:text-xl">
                    {title}
                  </h2>
                </div>
              )}
            </div>

            {onClose && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onClose();
                }}
                aria-label={closeLabel}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A855F7]/40 bg-[#07132D]/80 text-[#F5F7FF]/85 transition hover:-translate-y-0.5 hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC94A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}
