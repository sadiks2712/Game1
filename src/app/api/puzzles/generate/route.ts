import { NextRequest, NextResponse } from 'next/server';
import { FALLBACK_PUZZLE_BANK } from '@/lib/puzzles/puzzleBank';
import { AiPuzzlePayloadSchema } from '@/lib/puzzles/puzzleSchema';
import type { Puzzle, PuzzleDifficulty } from '@/types/game';

const GNANI_ENDPOINT = 'https://api.vachana.ai/v1/chat/completions';
const GNANI_MODEL = 'evon-v3.5';

// Server-side in-memory cache and simple per-IP sliding-window rate limiter
const aiCache: Puzzle[] = [];
const MAX_CACHE_SIZE = 12;
const ipHits = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size > 500) {
    for (const [key, list] of ipHits.entries()) {
      const fresh = list.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) ipHits.delete(key);
      else ipHits.set(key, fresh);
    }
  }
  const timestamps = (ipHits.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return true;
}

function pickFallback(
  category: 'riddle' | 'multiple_choice',
  difficulty: PuzzleDifficulty,
  excludeIds: Set<string>
): Puzzle {
  const pool = FALLBACK_PUZZLE_BANK.filter(
    (p) => p.category === category && !excludeIds.has(p.id)
  );
  const diffPool = pool.filter((p) => p.difficulty === difficulty);
  const candidates =
    diffPool.length > 0
      ? diffPool
      : pool.length > 0
        ? pool
        : FALLBACK_PUZZLE_BANK.filter(
            (p) => p.category === 'riddle' || p.category === 'multiple_choice'
          );
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Could not parse JSON from Gnani AI response.');
  }
}

export async function POST(req: NextRequest) {
  let category: 'riddle' | 'multiple_choice' = 'riddle';
  let difficulty: PuzzleDifficulty = 'easy';
  let excludeIds = new Set<string>();

  try {
    const body = (await req.json()) as {
      category?: string;
      difficulty?: string;
      excludeIds?: string[];
    };
    if (body.category === 'multiple_choice' || body.category === 'riddle') {
      category = body.category;
    }
    if (
      body.difficulty === 'easy' ||
      body.difficulty === 'medium' ||
      body.difficulty === 'hard'
    ) {
      difficulty = body.difficulty;
    }
    if (Array.isArray(body.excludeIds)) {
      excludeIds = new Set(body.excludeIds.filter((x) => typeof x === 'string'));
    }
  } catch {
    // Use defaults on empty/malformed request body
  }

  const apiKey = process.env.GNANI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      puzzle: pickFallback(category, difficulty, excludeIds),
      source: 'fallback',
      notice: 'Using offline puzzle bank (Gnani AI key not configured).',
    });
  }

  // Serve cached AI puzzle if one matches and wasn't already used
  const cachedIdx = aiCache.findIndex(
    (p) =>
      p.category === category &&
      p.difficulty === difficulty &&
      !excludeIds.has(p.id)
  );
  if (cachedIdx !== -1) {
    const [cached] = aiCache.splice(cachedIdx, 1);
    return NextResponse.json({ puzzle: cached, source: 'gnani' });
  }

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json({
      puzzle: pickFallback(category, difficulty, excludeIds),
      source: 'fallback',
      notice: 'Using curated puzzle bank (AI rate limit reached).',
    });
  }

  try {
    const promptTypeText =
      category === 'riddle'
        ? 'a short, clever, family-friendly Christmas riddle'
        : 'a simple, unambiguous, family-friendly Christmas trivia multiple-choice question';

    const response = await fetch(GNANI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(7500),
      body: JSON.stringify({
        model: GNANI_MODEL,
        stream: false,
        reasoning_effort: 'none',
        temperature: 0.7,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'christmas_puzzle',
            schema: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                  minItems: 4,
                  maxItems: 4,
                },
                correctAnswer: { type: 'string' },
                explanation: { type: 'string' },
                difficulty: {
                  type: 'string',
                  enum: ['easy', 'medium', 'hard'],
                },
                category: {
                  type: 'string',
                  enum: ['riddle', 'multiple_choice'],
                },
              },
              required: [
                'question',
                'options',
                'correctAnswer',
                'explanation',
                'difficulty',
                'category',
              ],
            },
          },
        },
        messages: [
          {
            role: 'system',
            content:
              'You create family-friendly Christmas game puzzles. Reply with valid JSON only. Keep questions simple, factually unambiguous, and cheerful. Provide exactly 4 distinct answer options, and ensure correctAnswer matches one option verbatim.',
          },
          {
            role: 'user',
            content: `Create ${promptTypeText} with difficulty "${difficulty}" and category "${category}".`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Gnani API returned ${response.status}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Empty Gnani AI completion content.');
    }

    const rawJson = extractJsonObject(content);
    const validated = AiPuzzlePayloadSchema.parse(rawJson);

    const puzzle: Puzzle = {
      id: `gnani-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      question: validated.question.trim(),
      options: [
        validated.options[0].trim(),
        validated.options[1].trim(),
        validated.options[2].trim(),
        validated.options[3].trim(),
      ],
      correctAnswer: validated.correctAnswer.trim(),
      explanation: validated.explanation.trim(),
      difficulty: validated.difficulty,
      category: validated.category,
    };

    // Keep small cache warm without bloating memory
    if (aiCache.length >= MAX_CACHE_SIZE) {
      aiCache.shift();
    }
    aiCache.push(puzzle);

    return NextResponse.json({ puzzle, source: 'gnani' });
  } catch {
    return NextResponse.json({
      puzzle: pickFallback(category, difficulty, excludeIds),
      source: 'fallback',
      notice: 'Using curated puzzle bank (Gnani AI unavailable).',
    });
  }
}
