'use client';

import { CheckCircle2, HelpCircle, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { Puzzle, PuzzleResponse } from '@/types/game';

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
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#0B1528]/90 p-4">
      <div className="w-full max-w-xl rounded-2xl border-2 border-[#F5B82E] bg-[#12213C] p-6 text-[#F8FAFC]">
        {/* Header Badges */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C81E2B] px-3 py-1 text-xs font-bold text-[#F8FAFC]">
              <HelpCircle className="h-3.5 w-3.5" />
              {CATEGORY_LABELS[puzzle.category]}
            </span>
            <span className="rounded-full border border-[#243B64] bg-[#0B1528] px-2.5 py-1 text-xs font-semibold uppercase text-[#7DD3FC]">
              {puzzle.difficulty}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-[#243B64] bg-[#0B1528] px-2.5 py-1 text-[11px] font-semibold text-[#F5B82E]">
            <Sparkles className="h-3 w-3" />
            {source === 'gnani' ? 'Gnani Evon AI' : 'Curated Bank'}
          </span>
        </div>

        <h2 className="mb-1 text-lg font-extrabold text-[#F5B82E]">
          {reason === 'story_end'
            ? 'Fragment Lock Challenge!'
            : '1,000m Bonus Mystery Challenge!'}
        </h2>

        {notice && (
          <p className="mb-3 text-xs text-[#F8FAFC]/65">{notice}</p>
        )}

        {/* Memory Reveal Stage */}
        {memoryPhase === 'reveal' && puzzle.memoryReveal ? (
          <div className="my-4 rounded-xl border border-[#7DD3FC] bg-[#0B1528] p-6 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7DD3FC]">
              Memorize This Sleigh Clue ({memorySeconds}s)
            </p>
            <div className="my-4 text-2xl font-extrabold tracking-wide text-[#F5B82E]">
              {puzzle.memoryReveal}
            </div>
            <button
              type="button"
              onClick={() => setMemoryPhase('question')}
              className="mt-2 rounded-lg bg-[#0F7B4F] px-4 py-2 text-xs font-bold text-[#F8FAFC] hover:bg-[#15803D]"
            >
              I’m Ready!
            </button>
          </div>
        ) : (
          <>
            <p className="my-4 text-base font-semibold leading-relaxed text-[#F8FAFC]">
              {puzzle.question}
            </p>

            {/* Four Options */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {puzzle.options.map((opt, idx) => {
                const isThisSelected = selected === opt;
                const isThisCorrect =
                  opt.trim().toLowerCase() ===
                  puzzle.correctAnswer.trim().toLowerCase();

                let btnClass =
                  'border-[#243B64] bg-[#0B1528] hover:border-[#F5B82E]';
                if (isAnswered) {
                  if (isThisCorrect) {
                    btnClass = 'border-[#0F7B4F] bg-[#0F7B4F]/30';
                  } else if (isThisSelected) {
                    btnClass = 'border-[#C81E2B] bg-[#C81E2B]/30';
                  } else {
                    btnClass = 'border-[#243B64]/50 bg-[#0B1528]/60 opacity-60';
                  }
                }

                return (
                  <button
                    key={`${puzzle.id}-${idx}`}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChoose(opt)}
                    className={`flex items-center gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-sm font-bold text-[#F8FAFC] transition ${btnClass}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#12213C] text-xs font-extrabold text-[#F5B82E]">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Feedback & Explanation */}
        {isAnswered && (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              isCorrect
                ? 'border-[#0F7B4F] bg-[#0B1528]'
                : 'border-[#C81E2B] bg-[#0B1528]'
            }`}
          >
            <div className="mb-1 flex items-center gap-2 text-sm font-extrabold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-[#0F7B4F]" />
                  <span className="text-[#6EE7B7]">
                    Correct! +200 Points{reason === 'endless_bonus' ? ' & +2 Gifts' : ''}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-[#C81E2B]" />
                  <span className="text-[#FCA5A5]">
                    Not quite! Correct answer: {puzzle.correctAnswer}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[#F8FAFC]/85">
              {puzzle.explanation}
            </p>
          </div>
        )}

        {/* Actions Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          {reason === 'endless_bonus' && !isAnswered && (
            <button
              type="button"
              onClick={onSkipEndless}
              className="rounded-lg border border-[#243B64] bg-[#0B1528] px-4 py-2 text-xs font-bold text-[#F8FAFC]/80 hover:border-[#F5B82E]"
            >
              Skip Bonus &amp; Keep Running
            </button>
          )}

          {isAnswered && isCorrect && (
            <button
              type="button"
              onClick={onSolve}
              className="rounded-xl bg-[#0F7B4F] px-5 py-2.5 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#15803D]"
            >
              {reason === 'story_end'
                ? 'Claim Fragment & Continue'
                : 'Resume Endless Rush'}
            </button>
          )}

          {isAnswered && !isCorrect && reason === 'story_end' && (
            <button
              type="button"
              onClick={onRequestNewPuzzle}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C81E2B] px-5 py-2.5 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#DC2626]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Try New Puzzle</span>
            </button>
          )}

          {isAnswered && !isCorrect && reason === 'endless_bonus' && (
            <button
              type="button"
              onClick={onSkipEndless}
              className="rounded-xl bg-[#243B64] px-5 py-2.5 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#334E82]"
            >
              Resume Endless Rush
            </button>
          )}
        </div>
      </div>
    </div>
  );
}