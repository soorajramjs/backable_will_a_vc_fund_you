<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <img src="docs/assets/banner-light.svg" alt="Backable by Sooraj Ram: an investment committee for your idea" width="100%">
  </picture>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-1b1a17?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/launches-136%2C444-e8641c?style=flat-square" alt="136,444 launches">
  <img src="https://img.shields.io/badge/AI-via%20Inference%20Switchboard-2f7d4f?style=flat-square" alt="AI via Inference Switchboard">
  <img src="https://img.shields.io/badge/non--commercial-hobby-6b6b66?style=flat-square" alt="Non-commercial hobby">
</p>

<p align="center">
  <b>Is your idea backable? Find out, then make it better.</b><br>
  An investment-committee memo for any idea: checked against 136,444 real launches, sharpened with real strategy.
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="docs/setup.md">Setup guide</a> ·
  <a href="docs/PLAN.md">The plan</a>
</p>

<br>

## What is this

You pitch an idea in a sentence. Backable runs the diligence a fund would and writes it up as a memo from **Dumb Money Ventures**, a fund that does not exist, reviewed by **Brayden**, a partner who is a horse with a traffic cone taped to his head.

The memo checks how new the idea is against every Product Hunt launch since 2013, maps your niche, finds the empty corner, sizes it on a napkin, asks what investors ask, and tells you exactly what gets you to the next stage. Then you sharpen the pitch and watch the memo re-run.

## Why it exists

Most idea checkers either flatter you or just tell you "it exists". Neither helps. I wanted the honest version: here's who already built it, here's where nobody is, here's how to get there. Funny on the surface, serious underneath. Brayden is there so the bad news lands with a laugh, and you can switch him off.

## Caveats

- **Product Hunt only.** Not finding something here doesn't mean nobody built it. The memo says so.
- **Fake money.** Stages and round sizes are indicative and set by code from the data. Not advice.
- **Strategy is AI-written.** It's grounded in a private library of reading notes and standard VC frameworks, but it's a draft to think with, not a verdict to obey.
- **Basic mode without a key.** Search and counts work without AI; the niche map, closeness check and idea-specific strategy need the switchboard.

## How it works

```
pitch ──► /api/understand ──► search terms + up to 2 questions        (Switchboard)
      ──► /api/scan ────────► full-text search over 136,444 launches   (code, SQLite FTS5)
                              closeness check + niche map by id        (Switchboard)
      ──► /api/strategy ────► notes picked from the reading library    (code)
                              job, wedge, sizing, moats, moves, risks  (Switchboard)
      ──► stage + round ────► set by code from lookalikes, answers, sizing, moves
```

Code does every lookup and every count. The AI only reads and writes language, and can only refer to launches and notes by the ids code hands it.

## What you get

| | |
|---|---|
| **A real market check** | Launches searched, keyword hits, true lookalikes, each linked to Product Hunt |
| **The niche over time** | Launches per year, peak and direction: rising, steady or cooling |
| **The niche map** | Who each lookalike serves and how it works, with the open corners marked |
| **Strategy, not vibes** | The real job, the wedge and why now, napkin sizing you can drag, what could become a moat |
| **Refine as you go** | Pick a move or write your own; the market check re-runs and the stage updates |
| **Investor questions** | Who pays, why now, what stops a copycat, scored as you answer |
| **A memo you keep** | Version history, download as PDF, copy the final pitch |
| **Brayden, optional** | Margin notes and the verdict signature; one switch hides him |

## Run it

```bash
npm install
cp .env.example .env.local   # add your switchboard key and private folder
npm run dev
```

Full detail, including how the private data is built and pulled in: [docs/setup.md](docs/setup.md).

## Files that matter

| File | What it holds |
|---|---|
| `src/lib/engine.ts` | The three steps: understand, scan, strategy, each with a no-AI fallback |
| `src/lib/launches.ts` | Full-text search over the private launch index (Node's built-in SQLite) |
| `src/lib/readings.ts` | Picks strategy notes from the private reading library |
| `src/lib/switchboard.ts` | The one call to the Inference Switchboard |
| `public/backable.js` | The memo: step-by-step flow, refine loop, desk, Brayden |
| `scripts/build-index.py` | Builds the private launch index |
| `scripts/pull-private.mjs` | Brings the private files into `data/` before dev and build |
| `docs/design/` | The design rounds that led here |

## License

Code: MIT. The launch index and reading notes are private and not part of this repo.
