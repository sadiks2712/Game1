'use client';

import { AlertTriangle, RotateCcw, ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import { soundEngine } from '@/lib/audio/soundEngine';
import { SnowCap } from './ThemePrimitives';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning';
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Reusable AAA confirmation modal for destructive/interruptive actions
 * (Restart run, Return to menu, Reset settings).
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      className="animate-modal-backdrop pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#07132D]/85 p-4 backdrop-blur-md"
    >
      <div className="animate-modal-card relative w-full max-w-sm rounded-[22px] border-2 border-[#FFC94A]/75 bg-[linear-gradient(165deg,rgba(23,27,59,0.97)_0%,rgba(33,16,57,0.98)_100%)] p-6 text-center text-[#F5F7FF] shadow-[0_0_38px_rgba(255,201,74,0.22),0_22px_54px_rgba(4,6,22,0.9)]">
        <SnowCap position="top-left" compact />
        <SnowCap position="top-right" compact />

        <div
          className={`mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border ${
            isDanger
              ? 'border-[#D7193F]/70 bg-[#D7193F]/20 text-[#FCA5A5] shadow-[0_0_18px_rgba(215,25,63,0.3)]'
              : 'border-[#FFC94A]/70 bg-[#FFC94A]/15 text-[#FFC94A] shadow-[0_0_18px_rgba(255,201,74,0.25)]'
          }`}
        >
          {isDanger ? (
            <AlertTriangle className="h-6 w-6" />
          ) : (
            <ShieldAlert className="h-6 w-6" />
          )}
        </div>

        <h3
          id="confirm-dialog-title"
          className="mb-1.5 text-lg font-extrabold tracking-tight text-[#F5F7FF]"
        >
          {title}
        </h3>
        <p
          id="confirm-dialog-desc"
          className="mb-5 text-xs leading-relaxed text-[#F5F7FF]/80 sm:text-sm"
        >
          {message}
        </p>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onCancel();
            }}
            className="flex-1 rounded-xl border border-[#A855F7]/40 bg-[#07132D]/85 px-4 py-2.5 text-sm font-bold text-[#F5F7FF]/90 transition hover:-translate-y-0.5 hover:border-[#FFC94A] active:scale-[0.98]"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onConfirm();
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-extrabold text-[#F5F7FF] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] ${
              isDanger
                ? 'border-[#FCA5A5]/45 bg-[linear-gradient(180deg,#E8294F_0%,#D7193F_55%,#9F1239_100%)] shadow-[0_8px_20px_rgba(215,25,63,0.45)]'
                : 'border-[#FFC94A]/50 bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] shadow-[0_8px_20px_rgba(0,143,98,0.45)]'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
