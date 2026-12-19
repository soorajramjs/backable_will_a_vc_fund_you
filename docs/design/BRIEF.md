# Pitch, Please: design brief for the 6 mockups

## The product (one paragraph)
**Pitch, Please** is a fun, unserious idea checker. You pitch your app or product idea in one line to **Brayden**, a partner at
**Dumb Money Ventures** ("We fund vibes."). Brayden knows nothing about product but is obsessed with trends. He "does due
diligence" on 136,444 real Product Hunt launches (2013 to 2026), then offers fake funding: **the more unique the idea, the
bigger the cheque**. He is brutally honest because he's too dumb to be polite: he just reads the numbers out. His feedback
comes as **term-sheet conditions** (Kill / Steal / Pivot / a joke clause), and you can **re-pitch** with the fix to raise more.

## Brayden (keep these traits in every version, draw him in the version's own style)
- A brown horse with an **orange traffic cone duct-taped to his forehead** (a fake unicorn horn). He is desperate to find unicorns and isn't one.
- Grey **fleece vest** with a small "DMV" logo (Dumb Money Ventures), white earbuds, a smartwatch, an oat-milk latte.
- Expressions needed: **hyped** (eyes wide, nostrils flared), **bored** (half-lidded, scrolling phone), **horrified** (cone askew), **scheming** (fingers/hooves steepled).
- Voice: bro-speak, short lines, CAPS when excited, loves buzzwords, roasts the IDEA never the person.
- Draw him as inline SVG (or CSS pixel art / ASCII where the style calls for it). No external images, no emoji as art.

## Funding scale (code sets it from the data, never the AI)
| Tier | Range | Brayden says |
|---|---|---|
| You owe ME money | below $0 | "Bro, you're paying for my latte." |
| Lemonade Stand | $0–50K | "Here's $40K and a vest." |
| Friends & Family | $50K–500K | "My cousin's in." |
| Seed | $500K–5M | "Okay okay OKAY." |
| Series A | $5M–50M | "I'm calling my LPs from the bathroom." |
| Unicorn | $1B | rare. Confetti-level. "I searched 136,000 launches and found NOTHING." |

## Demo data: use exactly this (it's real, from the Product Hunt index)

### Pitch A (crowded): "An app that reminds you to drink water"
- Due diligence: **87 matching launches** out of 136,444 scanned.
- Verdict: **Lemonade Stand: $40,000 + one (1) fleece vest**, and the **pass email**.
- Comps (name · launch month · votes · tagline):
  - Waterful · 2021-03 · 225 · "Turn daily hydration into a fun habit"  (top-voted)
  - Daily Water Reminder · 2025-09 · 174 · "Hydration tracker for iOS & watchOS"
  - Hydrate [Beta] · 2017-07 · 144 · "A water intake app for iOS"
  - Waterllama · 2019-12 · 117 · "Drink water reminder & tracker. Stay hydrated & happy!"
  - Hydrate NOW · 2017-09 · 80 · "Drink water, end hangovers."
- Vibe curve (launches per year, 2014→2026): 2, 5, 5, 5, 9, 10, 9, 15, 7, 5, 2, 4, 9  (peak 2021: 15)
- Brayden lines (pick/adapt):
  - "Bro. 87 people built this. That's not a market, that's a group chat."
  - "Waterllama already has a LLAMA, bro. You're not even the first animal."
  - "Peak hydration was 2021. 15 launches. You're late to the water cooler."
- Term-sheet conditions:
  - **Kill:** reminder notifications. All 87 already have them.
  - **Steal:** what Waterful did (the top one, 225 votes): it turned drinking water into a game-like habit.
  - **Pivot:** (sample AI output) remind teams, not people: an office water-cooler leaderboard.
  - **Joke clause:** Founder must stop saying "disrupt hydration".

### Pitch B (fairly fresh): "Grandmothers cook office lunches, delivered as a weekly tiffin subscription"
- Due diligence: **5 close lookalikes**.
- Verdict: **Seed: $1.8M** and a **term sheet**.
- Comps:
  - Homemade · 2016-01 · 192 · "Buy unique Homemade food from local cooks"
  - Airbnb Cooking Experiences · 2019-11 · 158 · "Cook and eat meals with locals who treat you like family"
  - Nonna MarIA · 2023-07 · 156 · "The first AI-powered Italian grandma"
  - Feast · 2019-09 · 90 · "Home cooking delivered straight to your door"
  - CookApp · 2014-06 · 79 · "Introducing the 'Meet & Eat': Airbnb meets homemade meals."
- Brayden lines: "Only FIVE? And one's an AI grandma? Okay okay OKAY." / "Homemade tried random home cooks in 2016. You've got GRANDMAS. That's a brand."
- Conditions:
  - **Kill:** a marketplace of random home cooks. Homemade tried that in 2016.
  - **Steal:** Nonna MarIA made the grandma the brand.
  - **Pivot:** office subscriptions, not one-off orders.
  - **Joke clause:** Brayden gets free lunch on Fridays.

### Hype ticker (real counts of launches per year mentioning the word)
- NFT: 268 (2021) → 1 (2026)
- Metaverse: 29 (2021) → 1 (2026)
- Crypto: 451 (2022) → 28 (2026)
- VR: 174 (2016) → 6 (2026)
- "Uber for": 23 (2014) → 0 since 2023 (1 in 2023)
- Vibe coding: 114 (2025) → 166 (2026)
- AI agent: 193 (2024) → 783 (2025) → 2,060 (2026)
- Hottest topics since 2025 (growth vs 3 years before): Menu Bar Apps 5.4x, Mac 4.6x, Open Source 3.6x, GitHub 3.2x

### Copy to reuse
- Pass email: "Hey! Loved meeting you. Super impressed with your energy. Unfortunately it's not a fit for our thesis right now
  (87 people got there first), but let's 100% stay in touch. Sent from my Vision Pro. — Brayden, Partner, Dumb Money Ventures"
- Fake LinkedIn post (share button "Copy announcement"): "Thrilled to announce we've raised $1.8M from Dumb Money Ventures to bring
  grandma's cooking to the office. Humbled. Grateful. Hiring. #founderlife"
- Footer: "Fake money. Not advice. Brayden is a horse." and "Launch data: Product Hunt, each comp links back."

## What each mockup must show (one self-contained HTML file)
1. **Reception / pitch screen:** the one-line pitch box, Brayden, the fund name, a hint of the 136,444 launches.
2. **The meeting:** a "due diligence" moment (2–4 s animation) that shows off the data: launches scrolling, a counter, Brayden reacting/interrupting ("wait, is it AI?").
3. **Verdict for Pitch A:** the cheque/tier, comps, vibe curve, conditions, the pass email.
4. **Verdict for Pitch B:** the term sheet version (a toggle or second demo button is fine).
5. **Re-pitch** button (cheque goes up after applying a condition: just fake the animation) and the **share** artifact (LinkedIn post or pass-email card).
- Plain HTML/CSS/JS, no build step, no backend: clicking a demo pitch walks through the flow with fake timing.
- Must work at 375px wide (phone) and at desktop. No horizontal scroll on phone.
- External CSS/JS only from unpkg.com, cdn.jsdelivr.net/npm, cdnjs.cloudflare.com with exact versions; fonts from Google Fonts.

## Never (Sooraj's rule: never AI-ish)
- No generic gradient hero, no purple-blue glow, no glassy cards, no emoji-icon grids, no stock "SaaS dashboard" look.
- No lorem ipsum. Every word on screen is in-character and specific.
- Aim for a crafted, specific feel, like penfight.xyz's school-desk look.
