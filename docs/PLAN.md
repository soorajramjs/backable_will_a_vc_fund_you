# Pitch, Please: the plan (13 Dec 2026)

Fund: **Dumb Money Ventures** ("We fund vibes."). Partner: **Brayden**, a horse with a traffic cone taped on as a horn.

## What it does (two jobs, both visible)
1. **Checks how new your idea is** against 136,444 real Product Hunt launches (2013–2026), and shows the search happening.
2. **Helps you sharpen it**: finds the empty corners in your niche and gives strategic moves drawn from Sooraj's reading
   library (122 readings, 4,634 pointers), each with its source.

Brayden is the fun layer: he asks the questions, reacts and offers the money. The system underneath is serious and on show.

## The flow
| Step | What the player sees | What the system does |
|---|---|---|
| 1. **Pitch** | Types the idea in their own words (any idea, any length). Brayden reacts in one line. | Switchboard pulls out: what it is, who for, the problem, the mechanic. |
| 2. **Questions** | Brayden asks up to 3 short questions, only about what's missing ("Who is it for, exactly?", "What do they do today instead?", "What's the one thing yours does that others don't?"). Each can be skipped. | Each answer sharpens the search terms. |
| 3. **The scan** | A visible scan: "Searching 136,444 launches…", raw keyword hits, then the true lookalikes after checking, streaming in one by one (name, year, votes, link, the words that matched). Plus a launches-per-year curve for the niche. | Code runs a keyword search (FTS5) → top ~40 → Switchboard rates how close each really is (0–3) by ID → code counts the true lookalikes. |
| 4. **The niche map** | The lookalikes laid out on a grid of angles (e.g. *who it serves* × *how it works*). Crowded cells are full, empty ones glow as "open corners". | One Switchboard call labels each lookalike's angle from its tagline/description/topics; code builds the grid. |
| 5. **The offer** | Brayden offers a cheque. Three choices: **Take it** · **Sharpen it** · **Walk out**. | Code sets the amount from true lookalikes, their votes, recency and the niche trend. The AI never sets money. |
| 6. **Sharpen** (the loop) | 2–3 "moves", each = an open corner + a principle from the readings (with source) + a rewritten one-liner. Pick one, edit it, or write your own. Then the scan reruns and a new offer comes. | Readings retrieval (below) + one Switchboard call that picks pointers **by ID** and writes the moves. |
| 7. **Walk out** | Leave with your best version. (Later: a corridor of other investors, each with a different lens from the readings, e.g. a brand-obsessed one, a unit-economics one.) | Saves nothing unless asked. |
| 8. **The card** | The pitch evolution: v1 → vN, each with its true-lookalike count and offer, the moves used and their reading sources. Copy / share. | — |

### What a real run looks like (sample: "a journaling app for couples")
- Raw keyword hits: 1,805. That's far too loose, which is why step 3 re-checks closeness before counting.
- Closest launches found: Entie - Couple Assistant (2025, 341 votes), Happy Couple (2017, 222), COUPLESY (2023, 190),
  A Sex Journal for Couples (2019, 137), Maia (2023, 113), Appreciation Jar (2023, 60, "gratitude journaling app for couples").
- Niche curve: couples-app launches 50 (2021) → 48 (2023) → 12 (2025) → 8 (2026). The niche is cooling.
- Map angles it would show: quizzes (Happy Couple, Coupl, StoryDeck) · check-ins (COUPLESY) · gratitude (Appreciation Jar)
  · AI coach (Entie, Maia) · intimacy (Sex Journal). The open corners come from the "who it serves" axis.
- A move would read like: *"Everyone sells the feature. Pick a style instead"*, from the notes on Shantanu, Bombay Shaving
  Company ("style first beats technology first"), plus a rewritten one-liner, plus a rescan.

## The engine
- **Product data:** a slim Product Hunt index (name, tagline, description for matching, topics, year, votes, link) as SQLite
  FTS5, server-side only. Descriptions are used for matching and never displayed.
- **Readings:** `library.json` comes from the private companion repo at build time, the same way Daily Reader does it
  (`scripts/pull-private.mjs`, read-only token on Vercel). Server-only, never baked into pages.
- **Readings retrieval: done locally in code, no extra Switchboard call.**
  - Build time: `library.json` (4,634 pointers, each already tagged) becomes a small search index (MiniSearch JSON,
    keyword + tag fields, a few MB) that lives on the server.
  - Request time: the step-1 Switchboard call already returns the idea's keywords and "needs" (e.g. narrow audience,
    retention, trust, pricing). Code maps needs → tags and searches the index in milliseconds, for free → ~20 candidates.
  - The offer/moves call (already happening) receives those 20 by ID, picks 2–3 and rewrites each as a plain move.
    It can't invent a principle; the move is never shown with the reading's name.
  - Later, if keyword matching feels thin: embeddings for the 4,634 pointers computed once at build time; still local.
- **Product search is local too:** the slim Product Hunt index is a server-side SQLite FTS5 file (or MiniSearch).
  Switchboard only reads and writes language; code does every lookup and every count.
- **Novelty score (code):**
  - true lookalikes (closeness ≥ 2), weighted by votes and recency
  - trend factor: a rising niche means the crowd is coming; a fading one asks "why now"
  - score → cheque bands: You owe ME money · Lemonade Stand · Friends & Family · Seed · Series A · Unicorn
- **Switchboard calls per meeting:** about 4 (understand, rate closeness, map angles, offer + moves), plus 2 for each
  sharpen loop. So about 6–10 calls a meeting, or roughly 250–500 meetings a day on the free tiers. Identical ideas reuse the cache.
- **Honesty rules:**
  - Products and reading pointers are only ever referred to by ID from code-made lists.
  - Brayden roasts the idea, never the person, and is gentler on health and money ideas.
  - The page says plainly: "Not on Product Hunt doesn't mean not on Earth."

## Design (simple, refiner first): see `design/wireframe.html`
- **One workspace, two parts.** Main column = the current step's panel. Side = the pinned pitch card (current version,
  true lookalikes v1 → now, latest offer, sharpen rounds, version history). On a phone the card is a bar at the top.
- **Brayden is a strip, not the stage:** a small avatar + one line under the panel, "tap ▸" to continue. He asks the
  questions and delivers the offer; the data panels do the work.
- **Screens:** Pitch → Questions (max 3) → Scan (counters: scanned / keyword hits / true lookalikes, closest launches
  table with matched words highlighted, niche curve) → Niche map (crowded grey, open corners dashed green, "you" marked)
  → Offer (cheque, tier ladder, Take / Sharpen / Walk out) → Sharpen (3 moves: open corner + plain principle + rewritten
  one-liner, Use / Edit, or write your own) → Card (v1…vN with counts and offers, copy / share / new idea).
- **Look:** warm paper, ink black, one cone-orange accent, green only for "open". Fraunces for headings, Instrument
  Sans for text, JetBrains Mono for numbers. No gradients, no glass, no emoji.

## Interface principles (round 1 and 2 lessons)
- **The system is the hero, Brayden is the host.** Each step has one main panel (scan results, niche map, offer, moves).
  Brayden sits beside it with one line at a time, and the player taps to continue.
- **Not stuck inside a chat.** The conversation is a short dialogue strip. The data gets real, readable screens.
- **A pitch card pinned on screen** showing the current version, its true-lookalike count and the latest offer.
  It updates after every loop, so progress is visible.
- Phone-first, slow enough for jokes to land, no AI-ish look.

## Decisions for Sooraj
1. **Readings in a public app.** Daily Reader keeps full notes behind a password. Here they would be used server-side,
   and shown only as a one-line move plus the reading's name, never as full notes. OK?
2. **Product Hunt terms:** non-commercial, name + tagline + votes + link back only.
3. **Typed ideas are private:** not stored unless the player shares the card.

## First version, in order
1. Search API over the slim index, plus the closeness check (true-lookalike count).
2. Pitch → questions → scan → offer, with Brayden.
3. Niche map.
4. Sharpen loop with readings moves + rescan.
5. Evolution card.

**The number to watch:** the share of players who sharpen at least once, and how far their true-lookalike count drops.
