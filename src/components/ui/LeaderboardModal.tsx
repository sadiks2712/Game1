'use client';

import {
  ChevronLeft,
  ChevronRight,
  Crown,
  LogIn,
  LogOut,
  Medal,
  RefreshCw,
  Snowflake,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio/soundEngine';
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from '@/lib/supabase/client';
import type { LeaderboardEntry, PlayerProgress } from '@/types/game';
import { FestiveModalShell } from './ThemePrimitives';

interface LeaderboardModalProps {
  progress: PlayerProgress;
  onClose: () => void;
}

const PODIUM_STYLES = {
  1: {
    label: '1st',
    border: 'border-[#FFC94A]',
    bg: 'bg-[linear-gradient(165deg,rgba(255,201,74,0.24)_0%,rgba(23,27,59,0.94)_100%)]',
    badge: 'bg-[#FFC94A] text-[#07132D]',
    glow: 'shadow-[0_0_24px_rgba(255,201,74,0.32)]',
    text: 'text-[#FFC94A]',
    height: 'sm:min-h-[146px]',
  },
  2: {
    label: '2nd',
    border: 'border-[#CBD5E1]/80',
    bg: 'bg-[linear-gradient(165deg,rgba(203,213,225,0.18)_0%,rgba(23,27,59,0.92)_100%)]',
    badge: 'bg-[#CBD5E1] text-[#07132D]',
    glow: 'shadow-[0_0_16px_rgba(203,213,225,0.2)]',
    text: 'text-[#E2E8F0]',
    height: 'sm:min-h-[128px]',
  },
  3: {
    label: '3rd',
    border: 'border-[#D97706]/85',
    bg: 'bg-[linear-gradient(165deg,rgba(217,119,6,0.22)_0%,rgba(23,27,59,0.92)_100%)]',
    badge: 'bg-[#F59E0B] text-[#07132D]',
    glow: 'shadow-[0_0_16px_rgba(217,119,6,0.24)]',
    text: 'text-[#FBBF24]',
    height: 'sm:min-h-[118px]',
  },
} as const;

function PodiumSlot({
  entry,
  rank,
}: {
  entry: LeaderboardEntry;
  rank: 1 | 2 | 3;
}) {
  const style = PODIUM_STYLES[rank];
  return (
    <div
      className={`flex flex-col items-center justify-between rounded-[20px] border-2 p-3 text-center transition hover:-translate-y-0.5 ${style.border} ${style.bg} ${style.glow} ${style.height}`}
    >
      <div className="flex flex-col items-center">
        <span
          className={`mb-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${style.badge}`}
        >
          {rank === 1 ? (
            <Crown className="h-3 w-3" />
          ) : (
            <Medal className="h-3 w-3" />
          )}
          <span>{style.label}</span>
        </span>
        <div className="max-w-[120px] truncate text-xs font-extrabold text-[#F5F7FF] sm:text-sm">
          {entry.username}
        </div>
        <div className="text-[10px] font-semibold text-[#F5F7FF]/65">
          {entry.levelsCompleted}/4 Worlds
        </div>
      </div>

      <div className={`mt-2 text-base font-black sm:text-lg ${style.text}`}>
        {entry.bestEndlessScore.toLocaleString()}
      </div>
    </div>
  );
}

export function LeaderboardModal({ progress, onClose }: LeaderboardModalProps) {
  const supabaseReady = isSupabaseConfigured();
  const [tab, setTab] = useState<'local' | 'online'>(
    supabaseReady ? 'online' : 'local'
  );
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Optional Supabase Auth state (Guest Mode preserved seamlessly)
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authStatus, setAuthStatus] = useState<string | null>(null);

  const loadOnlineLeaderboard = useCallback(async (targetPage: number) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/scores?page=${targetPage}&limit=8`);
      const data = (await res.json()) as {
        configured: boolean;
        entries: LeaderboardEntry[];
        page: number;
        totalPages: number;
        error?: string;
      };
      if (data.error) {
        setErrorMsg(data.error);
      } else {
        setEntries(data.entries ?? []);
        setPage(data.page ?? 1);
        setTotalPages(data.totalPages ?? 1);
      }
    } catch {
      setErrorMsg('Unable to reach leaderboard server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabaseReady) return;
    const client = getSupabaseBrowserClient();
    if (!client) return;
    void client.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, [supabaseReady]);

  useEffect(() => {
    if (tab === 'online' && supabaseReady) {
      const timerId = window.setTimeout(() => {
        void loadOnlineLeaderboard(page);
      }, 0);
      return () => window.clearTimeout(timerId);
    }
  }, [tab, page, supabaseReady, loadOnlineLeaderboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabaseBrowserClient();
    if (!client) return;
    setAuthStatus('Signing in...');

    if (isSignUp) {
      const { error } = await client.auth.signUp({
        email: emailInput.trim(),
        password: passwordInput,
        options: {
          data: {
            username:
              usernameInput.trim().slice(0, 20) ||
              emailInput.split('@')[0].slice(0, 20),
          },
        },
      });
      setAuthStatus(
        error
          ? error.message
          : 'Account created! Check email if confirmation is enabled.'
      );
    } else {
      const { data, error } = await client.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });
      if (error) {
        setAuthStatus(error.message);
      } else {
        setUserEmail(data.user?.email ?? null);
        setAuthStatus('Signed in! Your future runs will sync online.');
      }
    }
  };

  const handleSignOut = async () => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    await client.auth.signOut();
    setUserEmail(null);
    setAuthStatus(null);
  };

  const showOnlinePodium = page === 1 && entries.length > 0;
  const podiumTop = showOnlinePodium ? entries.slice(0, 3) : [];
  const listEntries = showOnlinePodium ? entries.slice(3) : entries;
  const topLocalRuns = [...progress.recentRuns]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <FestiveModalShell
      title="Leaderboard & Best Runs"
      icon={<Trophy className="h-5 w-5" />}
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC94A]/55 bg-[#07132D]/85 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC94A]">
          <Crown className="h-3 w-3" />
          <span>Hall of Fame</span>
        </span>
      }
      onClose={onClose}
      closeLabel="Close leaderboard"
      maxWidthClass="max-w-2xl"
    >
      {/* Tabs */}
      <div className="mb-4 flex gap-2 rounded-2xl border border-[#A855F7]/30 bg-[#07132D]/75 p-1.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playButtonClick();
            setTab('local');
          }}
          className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition ${
            tab === 'local'
              ? 'bg-[linear-gradient(180deg,#FFC94A_0%,#E5A022_100%)] text-[#07132D] shadow-[0_4px_14px_rgba(255,201,74,0.3)]'
              : 'text-[#F5F7FF]/75 hover:text-[#F5F7FF]'
          }`}
        >
          My Local Runs
        </button>
        {supabaseReady && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              setTab('online');
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition ${
              tab === 'online'
                ? 'bg-[linear-gradient(180deg,#FFC94A_0%,#E5A022_100%)] text-[#07132D] shadow-[0_4px_14px_rgba(255,201,74,0.3)]'
                : 'text-[#F5F7FF]/75 hover:text-[#F5F7FF]'
            }`}
          >
            Global Online Board
          </button>
        )}
      </div>

      {tab === 'local' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-[18px] border border-[#FFC94A]/50 bg-[#07132D]/82 p-3">
              <div className="text-base font-black text-[#FFC94A] sm:text-lg">
                {progress.bestEndlessScore.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/70">
                Best Endless
              </div>
            </div>
            <div className="rounded-[18px] border border-[#A855F7]/45 bg-[#07132D]/82 p-3">
              <div className="text-base font-black text-[#7DD3FC] sm:text-lg">
                {progress.totalScore.toLocaleString()}
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/70">
                Total Score
              </div>
            </div>
            <div className="rounded-[18px] border border-[#008F62]/50 bg-[#07132D]/82 p-3">
              <div className="text-base font-black text-[#6EE7B7] sm:text-lg">
                {progress.completedWorlds.length} / 4
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/70">
                Worlds Done
              </div>
            </div>
          </div>

          {progress.recentRuns.length === 0 ? (
            <div className="flex flex-col items-center rounded-[20px] border border-[#A855F7]/35 bg-[#07132D]/78 p-7 text-center">
              <Snowflake className="mb-2 h-8 w-8 text-[#FFC94A]/70" />
              <div className="text-sm font-extrabold text-[#F5F7FF]">
                No Saved Runs Yet
              </div>
              <p className="mt-1 max-w-xs text-xs text-[#F5F7FF]/70">
                Complete a Story World or Endless Rush run to claim your spot on
                the local podium!
              </p>
            </div>
          ) : (
            <>
              {/* Local Top 3 Podium */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {topLocalRuns.map((run, idx) => {
                  const rank = (idx + 1) as 1 | 2 | 3;
                  const style = PODIUM_STYLES[rank];
                  return (
                    <div
                      key={run.id}
                      className={`rounded-[18px] border-2 p-3 text-center ${style.border} ${style.bg} ${style.glow}`}
                    >
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${style.badge}`}
                      >
                        <Medal className="h-3 w-3" />
                        <span>{style.label} Best</span>
                      </span>
                      <div className="mt-1.5 text-xs font-bold text-[#F5F7FF]">
                        {run.mode === 'endless'
                          ? 'Endless Rush'
                          : `World ${run.worldId}`}
                      </div>
                      <div className={`mt-0.5 text-lg font-black ${style.text}`}>
                        {run.score.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-[#F5F7FF]/65">
                        {run.distance.toLocaleString()}m · {run.gifts} gifts
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Runs Log */}
              <div>
                <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#F5F7FF]/70">
                  Recent Adventures
                </div>
                <div className="winter-scroll max-h-52 space-y-2 overflow-y-auto pr-1">
                  {progress.recentRuns.map((run, idx) => (
                    <div
                      key={run.id}
                      className="flex items-center justify-between rounded-[16px] border border-[#3B366B]/60 bg-[#07132D]/80 px-3.5 py-2.5 text-xs transition hover:border-[#FFC94A]/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#171B3B] text-[11px] font-extrabold text-[#A855F7]">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-[#F5F7FF]">
                            {run.mode === 'endless'
                              ? 'Endless Rush'
                              : `World ${run.worldId}`}
                          </div>
                          <div className="text-[11px] text-[#F5F7FF]/65">
                            {run.distance.toLocaleString()}m · {run.gifts} gifts
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-black text-[#FFC94A]">
                        {run.score.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Refresh & Pagination */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F5F7FF]/75">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="rounded-xl border border-[#A855F7]/40 bg-[#07132D]/80 p-1.5 transition hover:border-[#FFC94A] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="rounded-xl border border-[#A855F7]/40 bg-[#07132D]/80 p-1.5 transition hover:border-[#FFC94A] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void loadOnlineLeaderboard(page)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#A855F7]/40 bg-[#07132D]/80 px-3 py-1.5 text-xs font-bold transition hover:border-[#FFC94A] hover:text-[#FFC94A]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-[#D7193F] bg-[#3B0D1E]/75 p-3 text-xs font-medium text-[#FCA5A5]">
              {errorMsg}
            </p>
          )}

          {/* Loading Skeleton */}
          {loading ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-[18px] border border-[#3B366B]/60 bg-[#07132D]/75"
                  />
                ))}
              </div>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-11 animate-pulse rounded-[14px] border border-[#3B366B]/50 bg-[#07132D]/70"
                />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center rounded-[20px] border border-[#A855F7]/35 bg-[#07132D]/78 p-7 text-center">
              <Trophy className="mb-2 h-8 w-8 text-[#FFC94A]/70" />
              <div className="text-sm font-extrabold text-[#F5F7FF]">
                No Online Scores Recorded Yet
              </div>
              <p className="mt-1 max-w-xs text-xs text-[#F5F7FF]/70">
                Sign in below and complete a run to become the very first North
                Pole champion!
              </p>
            </div>
          ) : (
            <>
              {/* Gold, Silver, Bronze Podium on Page 1 */}
              {showOnlinePodium && (
                <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-3">
                  {podiumTop[1] && (
                    <div className="order-2 sm:order-1">
                      <PodiumSlot entry={podiumTop[1]} rank={2} />
                    </div>
                  )}
                  {podiumTop[0] && (
                    <div className="order-1 sm:order-2">
                      <PodiumSlot entry={podiumTop[0]} rank={1} />
                    </div>
                  )}
                  {podiumTop[2] && (
                    <div className="order-3">
                      <PodiumSlot entry={podiumTop[2]} rank={3} />
                    </div>
                  )}
                </div>
              )}

              {/* Remaining Ranked Rows */}
              {listEntries.length > 0 && (
                <div className="winter-scroll max-h-48 space-y-1.5 overflow-y-auto pr-1">
                  {listEntries.map((entry, idx) => {
                    const rank = showOnlinePodium
                      ? idx + 4
                      : (page - 1) * 8 + idx + 1;
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between rounded-[16px] border border-[#3B366B]/60 bg-[#07132D]/82 px-3.5 py-2.5 text-xs transition hover:border-[#FFC94A]/55"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-6 w-7 shrink-0 items-center justify-center rounded-lg bg-[#171B3B] font-black text-[#FFC94A]">
                            #{rank}
                          </span>
                          <span className="truncate font-bold text-[#F5F7FF]">
                            {entry.username}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="hidden text-[#7DD3FC] sm:inline">
                            {entry.levelsCompleted}/4 worlds
                          </span>
                          <span className="font-black text-[#FFC94A]">
                            {entry.bestEndlessScore.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Optional Account Sync (Guest Mode stays default) */}
          <div className="rounded-[18px] border border-[#A855F7]/35 bg-[#07132D]/82 p-3.5">
            {userEmail ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  Signed in as{' '}
                  <strong className="text-[#6EE7B7]">{userEmail}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D7193F]/45 px-3 py-1.5 font-bold text-[#FCA5A5] transition hover:border-[#D7193F] hover:bg-[#D7193F]/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleAuthSubmit(e)}
                className="space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-[#F5F7FF]/90">
                    Optional Account (Guest Mode plays offline seamlessly)
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-[#FFC94A] underline hover:text-[#F5F7FF]"
                  >
                    {isSignUp ? 'Use Existing Account' : 'Create Account'}
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {isSignUp && (
                    <input
                      type="text"
                      required
                      placeholder="Username"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      className="rounded-xl border border-[#3B366B] bg-[#171B3B] px-3 py-2 text-xs text-[#F5F7FF] placeholder:text-[#F5F7FF]/45 sm:col-span-2"
                    />
                  )}
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="rounded-xl border border-[#3B366B] bg-[#171B3B] px-3 py-2 text-xs text-[#F5F7FF] placeholder:text-[#F5F7FF]/45"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (6+ chars)"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="rounded-xl border border-[#3B366B] bg-[#171B3B] px-3 py-2 text-xs text-[#F5F7FF] placeholder:text-[#F5F7FF]/45"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[linear-gradient(180deg,#00A873_0%,#008F62_100%)] py-2 text-xs font-extrabold text-[#F5F7FF] shadow-[0_4px_14px_rgba(0,143,98,0.4)] transition hover:brightness-110"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{isSignUp ? 'Sign Up' : 'Sign In'}</span>
                </button>
                {authStatus && (
                  <p className="text-[11px] text-[#FFC94A]">{authStatus}</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </FestiveModalShell>
  );
}
