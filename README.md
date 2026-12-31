# Santa’s Mystery Rush

**Run. Explore. Solve. Save Christmas!**

A playable 3D browser Christmas runner, mystery adventure, and puzzle game built with **Next.js (App Router)**, **React**, **TypeScript**, **Three.js / React Three Fiber / Drei**, **Tailwind CSS**, **Zod**, **Gnani Evon AI (`evon-v3.5`)**, and optional **Supabase** leaderboards.

---

## Story

The Shadow Thief has stolen Santa’s Magical Gift List and split it into four fragments hidden across four wintry worlds:
1. **Snowy Village** — Movement basics, snowmen, workshop fences, Clue #1
2. **Frozen Forest** — Ice crystal hazards and frost arches, Clue #2
3. **Candy Kingdom** — Moving peppermint hazards and gift vaults, Clue #3
4. **Shadow Castle** — Fastest gauntlet, final mystery, and the unmasking of **Jack Frost**!

---

## Features

- **Story Mode (Worlds 1–4):** ~90-second 3D runner stages ending in a puzzle to claim each fragment, unlock a clue, and progress to the next world.
- **Endless Rush:** Recycled 3D track segments, rising speed up to a fair cap, high-score tracking in `localStorage`, and optional bonus puzzles every 1,000 metres.
- **Power-Ups (8s each):**
  - **Magic Shield:** Absorbs one obstacle hit.
  - **Gift Magnet:** Pulls nearby coins and gifts toward Santa.
  - **Speed Boost:** Raises speed and grants hit invulnerability.
  - **Double Gifts:** Doubles gift count and gift score.
- **Puzzle Engine + Gnani AI (`evon-v3.5`):**
  - Five puzzle types: Riddles, Multiple Choice, Logic, Pattern Recognition, and Memory Recall.
  - 48 hand-checked puzzles in the offline fallback bank (`src/lib/puzzles/puzzleBank.ts`) with per-session deduplication.
  - Server-side `/api/puzzles/generate` calls `POST https://api.vachana.ai/v1/chat/completions` (`evon-v3.5`, `stream: false`, `reasoning_effort: "none"`) for Riddles & Multiple Choice only, validated with **Zod** (`4` distinct options, verified matching `correctAnswer`), with rate limiting, timeout, caching, and background prefetching so gameplay never stalls.
- **Procedural 3D & Web Audio:** Zero external model or audio files; low-poly Three.js meshes, falling snow particles, and synthesized Web Audio music & sound effects with volume/mute controls.
- **Guest Mode + Optional Supabase Leaderboard:** Full guest play via `localStorage`. When Supabase is configured, players can sign in, view a paginated/refreshable online leaderboard, and submit server-verified runs protected by Row Level Security.

---

## Controls

| Action | Keyboard | Touch / Mobile |
| --- | --- | --- |
| Move Left | `A` or `Left Arrow` | Left button / Swipe Left |
| Move Right | `D` or `Right Arrow` | Right button / Swipe Right |
| Jump (low red barriers) | `Space`, `W`, or `Up Arrow` | Jump button / Swipe Up |
| Slide (cyan frost arches) | `S` or `Down Arrow` | Slide button / Swipe Down |
| Pause / Resume | `Escape` | Pause button |

---

## Installation & Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

All environment variables are optional for local guest play:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `GNANI_API_KEY` | Server only | Bearer token for `https://api.vachana.ai/v1/chat/completions` (`evon-v3.5`). Never exposed to the browser. |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | Supabase project URL for optional accounts & global leaderboard. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Supabase anon key for auth & read-only queries. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Used exclusively by `/api/scores` to write plausibility-checked runs and stats. |

---

## Build & Typecheck Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

---

## Deployment (Vercel + Optional Supabase)

1. Push the repository to GitHub/GitLab/Bitbucket and import it into **Vercel**.
2. Add environment variables in Vercel Project Settings (`GNANI_API_KEY`, and optionally the Supabase keys).
3. If using Supabase:
   - Run `supabase/schema.sql` in the Supabase SQL Editor to create `profiles`, `player_stats`, `game_sessions`, and RLS policies.
   - Ensure Email Auth is enabled in Supabase Authentication settings.
4. Deploy with the default Next.js build settings (`npm run build`).

---

## Known Limitations

- **Client-side game physics & cheating:** Like all browser-based games, client-side simulation state can theoretically be modified in browser devtools. `/api/scores` enforces server-side plausibility bounds (checking duration vs. max speed distance, coin/gift rates, and score formula consistency) and RLS blocks direct client inserts, which deters casual tampering but cannot guarantee 100% cheat prevention in a pure browser game.
- **Physical mobile hardware testing:** Touch buttons and swipe handlers were verified structurally and via desktop browser testing; real physical phone/tablet touch ergonomics were not tested on hardware.
- **External AI availability:** When `GNANI_API_KEY` is unset or the Gnani API times out/errors, the game automatically serves from the 48-puzzle curated fallback bank and displays a brief notice.
