import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PHYSICS_CONFIG, ENDLESS_CONFIG, SCORE_CONFIG } from '@/config/gameConfig';

const SubmitScoreSchema = z.object({
  mode: z.enum(['story', 'endless']),
  worldId: z.number().int().min(1).max(4),
  won: z.boolean(),
  score: z.number().int().min(0).max(5_000_000),
  distance: z.number().int().min(0).max(250_000),
  coins: z.number().int().min(0).max(50_000),
  giftsCollected: z.number().int().min(0).max(10_000),
  puzzlesSolved: z.number().int().min(0).max(100),
  duration: z.number().int().min(1).max(7200),
  levelsCompleted: z.number().int().min(0).max(4),
});

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return {
    url,
    anonKey,
    serviceKey,
  };
}

export async function GET(req: NextRequest) {
  const cfg = getServerSupabase();
  if (!cfg) {
    return NextResponse.json({
      configured: false,
      entries: [],
      page: 1,
      totalPages: 1,
      total: 0,
    });
  }

  const page = Math.max(
    1,
    Number(req.nextUrl.searchParams.get('page') || '1') || 1
  );
  const limit = Math.min(
    25,
    Math.max(1, Number(req.nextUrl.searchParams.get('limit') || '10') || 10)
  );
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = createClient(cfg.url, cfg.serviceKey || cfg.anonKey);

  const { data, error, count } = await supabase
    .from('player_stats')
    .select(
      'user_id, total_score, best_endless_score, total_gifts, puzzles_solved, levels_completed, profiles!inner(username, avatar)',
      { count: 'exact' }
    )
    .order('best_endless_score', { ascending: false })
    .order('total_score', { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json(
      { configured: true, error: 'Failed to load leaderboard.', entries: [] },
      { status: 500 }
    );
  }

  const entries = (data ?? []).map((row) => {
    const profile = Array.isArray(row.profiles)
      ? row.profiles[0]
      : (row.profiles as { username?: string; avatar?: string | null } | null);
    return {
      id: row.user_id as string,
      username: profile?.username ?? 'Elf Runner',
      avatar: profile?.avatar ?? '🎅',
      bestEndlessScore: Number(row.best_endless_score ?? 0),
      totalScore: Number(row.total_score ?? 0),
      totalGifts: Number(row.total_gifts ?? 0),
      puzzlesSolved: Number(row.puzzles_solved ?? 0),
      levelsCompleted: Number(row.levels_completed ?? 0),
    };
  });

  const total = count ?? entries.length;
  return NextResponse.json({
    configured: true,
    entries,
    page,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(req: NextRequest) {
  const cfg = getServerSupabase();
  if (!cfg || !cfg.serviceKey) {
    return NextResponse.json(
      { error: 'Online score submission is not configured on the server.' },
      { status: 503 }
    );
  }

  const authHeader = req.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const authClient = createClient(cfg.url, cfg.anonKey);
  const {
    data: { user },
    error: authError,
  } = await authClient.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }

  let body: z.infer<typeof SubmitScoreSchema>;
  try {
    const json = await req.json();
    body = SubmitScoreSchema.parse(json);
  } catch {
    return NextResponse.json({ error: 'Invalid score payload' }, { status: 400 });
  }

  // Server-side plausibility checks (note: browser games cannot fully prevent client tampering)
  const maxPossibleSpeed =
    ENDLESS_CONFIG.maxSpeed * PHYSICS_CONFIG.speedBoostMultiplier;
  const maxPlausibleDistance = Math.ceil(maxPossibleSpeed * body.duration + 45);
  const maxPlausibleCoins = Math.ceil(body.duration * 9 + 60);
  const maxPlausibleGifts = Math.ceil(body.duration * 3 + body.puzzlesSolved * 2 + 12);
  const expectedScore =
    body.distance * SCORE_CONFIG.perMeter +
    body.coins * SCORE_CONFIG.perCoin +
    body.giftsCollected * SCORE_CONFIG.perGift +
    body.puzzlesSolved * SCORE_CONFIG.perPuzzle;

  if (
    body.distance > maxPlausibleDistance ||
    body.coins > maxPlausibleCoins ||
    body.giftsCollected > maxPlausibleGifts ||
    Math.abs(body.score - expectedScore) > 50
  ) {
    return NextResponse.json(
      { error: 'Score rejected by plausibility check.' },
      { status: 422 }
    );
  }

  const admin = createClient(cfg.url, cfg.serviceKey);

  // Ensure profile exists
  const fallbackName =
    (user.user_metadata?.username as string | undefined) ||
    user.email?.split('@')[0]?.slice(0, 20) ||
    `Santa-${user.id.slice(0, 5)}`;

  await admin.from('profiles').upsert(
    {
      id: user.id,
      username: fallbackName,
      avatar: '🎅',
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  const { error: sessionErr } = await admin.from('game_sessions').insert({
    user_id: user.id,
    mode: body.mode,
    score: body.score,
    distance: body.distance,
    gifts_collected: body.giftsCollected,
    duration: body.duration,
  });

  if (sessionErr) {
    return NextResponse.json(
      { error: 'Could not save game session.' },
      { status: 500 }
    );
  }

  const { data: existing } = await admin
    .from('player_stats')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  const nextBestEndless =
    body.mode === 'endless'
      ? Math.max(Number(existing?.best_endless_score ?? 0), body.score)
      : Number(existing?.best_endless_score ?? 0);

  const { error: statsErr } = await admin.from('player_stats').upsert(
    {
      user_id: user.id,
      total_score: Number(existing?.total_score ?? 0) + body.score,
      best_endless_score: nextBestEndless,
      total_gifts: Number(existing?.total_gifts ?? 0) + body.giftsCollected,
      puzzles_solved: Number(existing?.puzzles_solved ?? 0) + body.puzzlesSolved,
      levels_completed: Math.max(
        Number(existing?.levels_completed ?? 0),
        body.levelsCompleted
      ),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (statsErr) {
    return NextResponse.json(
      { error: 'Could not update player stats.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
