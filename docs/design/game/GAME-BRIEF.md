# Pitch, Please: round 2 brief (game UI/UX)

Read `../BRIEF.md` first: product, Brayden, funding tiers and the REAL demo data (Pitch A water app, Pitch B grandma tiffins,
hype ticker). Use that data verbatim. This file adds what round 1 got wrong.

## Sooraj's feedback on round 1
- The content and jokes were fun. **The interfaces looked bad**: like web pages with a theme painted on, not like games.
- The chat version was **too fast**: lines flew by and no joke had time to land.
- He wants it to feel like a **game**: UI and UX first, theme second.

## Game UX rules (MUST, every version)
1. **Player-paced.** Every Brayden line waits for a tap/click/Space to advance. Text types out (TypeIt-style), a tap
   finishes the line instantly, a second tap advances. A bouncing ▼ shows it's waiting. Never auto-advance dialogue.
2. **Let jokes land.** After a punchline: a 0.6–1.0 s beat where Brayden reacts (face change, squash/stretch, a sound),
   THEN the ▼ appears. One joke per screen.
3. **One thing on screen at a time.** Big character, one dialogue box, one reveal. No dashboards, no walls of panels.
   Results can be a final summary screen, reached after the reveals.
4. **Reveals are game moments.** Each comp is revealed one by one with a tap (card flip, enemy entrance, slot stop,
   object drop…), with motion + sound. The verdict is a big moment: stamp slam, screen shake, coin burst or sad trombone.
5. **Give the player choices.** At least 2 points where the player picks a button that changes Brayden's next line
   (e.g. "Defend my idea" / "Take the vest"; "Is it AI?" → "Yes" / "No" / "…it could be"). Re-pitch = picking one of
   the conditions (Kill / Steal / Pivot) as a power-up, then watching the cheque grow.
6. **Juice.** Easing, overshoot, squash & stretch, particles, small screen shake, hover/press states on every button,
   sound effects (ZzFX or WebAudio, muted by default with a visible toggle). Use GSAP or anime.js for motion.
7. **A skip.** A small "Skip to verdict" for impatient players, and a "Replay" at the end.
8. **Phone first.** Designed for a 375×750 portrait screen; on desktop, centre it in a framed play area that suits the
   world (not a phone mock unless the concept is a device). No horizontal scroll. Big thumb-friendly buttons.
9. **Progress feel.** A scene/step indicator (e.g. ROUND 1/4), and at least one achievement toast
   (e.g. "Achievement: Late to the water cooler").
10. **Crafted art.** Brayden must look GOOD: a properly drawn character with real shapes, shading and personality,
    not a doodle of rectangles. Brown horse, orange traffic cone duct-taped as a horn, grey fleece vest with "DMV",
    white earbuds, smartwatch, oat-milk latte. Four expressions: hyped, bored, horrified, scheming.
    Backgrounds are designed scenes (CSS/SVG/canvas), not flat colour.

## Flow every version must have (both demo pitches playable)
Title screen → choose/enter pitch → Brayden's reaction + a choice → due diligence (the 136,444 scan as a short game
moment) → comps revealed one by one (5) → verdict moment → conditions as power-ups → re-pitch (cheque grows) →
final card with "Copy announcement" (Pitch B) or "Copy pass email" (Pitch A) + Replay.
Re-pitch amounts: Pitch A $40,000 → $250,000 (Friends & Family); Pitch B $1.8M → $6M (Series A). Use exactly these.

## Tech
- One self-contained HTML file. Libraries only from unpkg.com / cdn.jsdelivr.net/npm / cdnjs.cloudflare.com with exact
  versions, fonts from Google Fonts. Verified useful libraries (pick what the concept needs):
  - gsap@3.12.5 (https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js), animejs@3.2.2
  - kaplay@3001.0.19 (https://unpkg.com/kaplay@3001.0.19/dist/kaplay.js), matter-js@0.20.0, zdog@1.1.3, pixi.js@7.4.2
  - canvas-confetti@1.9.3, typeit@8.8.7, rough-notation@0.5.1, howler@2.2.4, zzfx@1.3.0 (or inline WebAudio)
- If a CDN version 404s, try the nearest older version that exists, or write it inline.
- Test it: a local server serves this folder at http://localhost:5195/game/<your-file>.html. Use the in-app browser tools
  to click through BOTH pitches at phone width and check the console for errors. Fix what you find.
- Never AI-ish: no gradient hero, purple glow, glassy cards, emoji as icons/art, stock SaaS look.
