'use client';

import { ChevronLeft, ChevronRight, LogIn, LogOut, RefreshCw, Trophy, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from '@/lib/supabase/client';
import type { LeaderboardEntry, PlayerProgress } from '@/types/game';

interface LeaderboardModalProps {
  progress: PlayerProgress;
  onClose: () => void;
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

  // Optional Supabase Auth state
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

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#0B1528]/88 p-4">
      <div className="w-full max-w-xl rounded-2xl border-2 border-[#243B64] bg-[#12213C] p-6 text-[#F8FAFC]">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#F5B82E]" />
            <h2 className="text-lg font-extrabold text-[#F5B82E]">
              Leaderboard &amp; Best Runs
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close leaderboard"
            className="rounded-lg border border-[#243B64] bg-[#0B1528] p-1.5 hover:border-[#F5B82E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('local')}
            className={`flex-1 rounded-xl border py-2 text-xs font-extrabold ${
              tab === 'local'
                ? 'border-[#F5B82E] bg-[#0B1528] text-[#F5B82E]'
                : 'border-[#243B64] bg-[#0B1528]/50 text-[#F8FAFC]/70'
            }`}
          >
            My Local Runs
          </button>
          {supabaseReady && (
            <button
              type="button"
              onClick={() => setTab('online')}
              className={`flex-1 rounded-xl border py-2 text-xs font-extrabold ${
                tab === 'online'
                  ? 'border-[#F5B82E] bg-[#0B1528] text-[#F5B82E]'
                  : 'border-[#243B64] bg-[#0B1528]/50 text-[#F8FAFC]/70'
              }`}
            >
              Global Online Board
            </button>
          )}
        </div>

        {tab === 'local' ? (
          <div>
            <div className="mb-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3">
                <div className="text-base font-black text-[#F5B82E]">
                  {progress.bestEndlessScore.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#F8FAFC]/70">Best Endless</div>
              </div>
              <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3">
                <div className="text-base font-black text-[#7DD3FC]">
                  {progress.totalScore.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#F8FAFC]/70">Total Score</div>
              </div>
              <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3">
                <div className="text-base font-black text-[#6EE7B7]">
                  {progress.completedWorlds.length} / 4
                </div>
                <div className="text-[11px] text-[#F8FAFC]/70">Worlds Done</div>
              </div>
            </div>

            {progress.recentRuns.length === 0 ? (
              <p className="rounded-xl border border-[#243B64] bg-[#0B1528] p-4 text-center text-xs text-[#F8FAFC]/70">
                No completed runs saved yet. Start Story Mode or Endless Rush!
              </p>
            ) : (
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {progress.recentRuns.map((run) => (
                  <div
                    key={run.id}
                    className="flex items-center justify-between rounded-xl border border-[#243B64] bg-[#0B1528] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#F8FAFC]">
                        {run.mode === 'endless'
                          ? 'Endless Rush'
                          : `World ${run.worldId}`}
                      </span>
                      <span className="ml-2 text-[#F8FAFC]/60">
                        {run.distance}m · {run.gifts} gifts
                      </span>
                    </div>
                    <span className="font-extrabold text-[#F5B82E]">
                      {run.score.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Refresh & Pagination */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#F8FAFC]/75">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-[#243B64] bg-[#0B1528] p-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-[#243B64] bg-[#0B1528] p-1.5 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void loadOnlineLeaderboard(page)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#243B64] bg-[#0B1528] px-2.5 py-1.5 text-xs font-bold hover:border-[#F5B82E]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-lg border border-[#C81E2B] bg-[#0B1528] p-2.5 text-xs text-[#FCA5A5]">
                {errorMsg}
              </p>
            )}

            <div className="max-h-52 space-y-1.5 overflow-y-auto">
              {entries.length === 0 ? (
                <p className="rounded-xl border border-[#243B64] bg-[#0B1528] p-4 text-center text-xs text-[#F8FAFC]/70">
                  {loading ? 'Loading scores...' : 'No online scores yet.'}
                </p>
              ) : (
                entries.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border border-[#243B64] bg-[#0B1528] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 font-black text-[#F5B82E]">
                        #{(page - 1) * 8 + idx + 1}
                      </span>
                      <span className="font-bold text-[#F8FAFC]">
                        {entry.username}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#7DD3FC]">
                        {entry.levelsCompleted}/4 worlds
                      </span>
                      <span className="font-extrabold text-[#F5B82E]">
                        {entry.bestEndlessScore.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Optional Account Sync */}
            <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3.5">
              {userEmail ? (
                <div className="flex items-center justify-between text-xs">
                  <span>
                    Signed in as <strong className="text-[#6EE7B7]">{userEmail}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#243B64] px-2.5 py-1 font-bold hover:border-[#C81E2B]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Optional Account (Sync Scores Online)</span>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(!isSignUp)}
                      className="text-[#7DD3FC] underline"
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
                        className="rounded-lg border border-[#243B64] bg-[#12213C] px-2.5 py-1.5 text-xs text-[#F8FAFC] sm:col-span-2"
                      />
                    )}
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="rounded-lg border border-[#243B64] bg-[#12213C] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Password (6+ chars)"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="rounded-lg border border-[#243B64] bg-[#12213C] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F7B4F] py-1.5 text-xs font-extrabold text-[#F8FAFC]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>{isSignUp ? 'Sign Up' : 'Sign In'}</span>
                  </button>
                  {authStatus && (
                    <p className="text-[11px] text-[#F5B82E]">{authStatus}</p>
                  )}
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}