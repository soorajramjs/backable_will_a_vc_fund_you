// The Backable engine. Code does every lookup and every count; the Switchboard only reads and writes language,
// and may only refer to launches and notes by the ids code hands it. Each step has a no-AI fallback.
import { askJSON } from "./switchboard";
import { buildQuery, coreQuery, distinctiveWords, matchIds, search, totalLaunches, trend, type Launch } from "./launches";
import { pickNotes } from "./readings";

// Brayden's voice. The examples are the no-AI fallback lines below, so both modes sound like one character.
const VOICE = `Write as Brayden, a partner at the parody fund "Dumb Money Ventures" (he happens to be a horse with a traffic cone for a horn; that is the joke, not his vocabulary).
Voice: a deadpan, overconfident investor. Dry, short sentences, often fragments. Judges the IDEA, never the person. Funny through understatement and investor clichés, not through slang.
Rules: plain English. At most one "bro" per line, and most lines have none; no "yo", "dude", "fam", "lit" or text-speak. Never start with "Horse" or address anyone as "horse"; horse jokes only rarely and only about himself. No emoji, no exclamation marks, no slurs, no swearing. Gentle on health or money-hardship ideas.
Lines that sound right: "Okay. Reading it. Slowly. Like a horse." | "That's not a market, that's a group chat." | "Some company in here. Not a crowd. Yet." | "Bro. It's quiet in here. Suspiciously quiet." | "Fill these in. I can't fund vibes. Okay, I can." | "A real business. My LPs want bigger."
Do not reuse those lines; write a new one about THIS idea.`;

/* ---------- 1. understand ---------- */
export type Understanding = { summary: string; audience: string; mechanic: string; groups: string[][]; questions: { id: string; q: string; why: string }[]; brayden: string };

export async function understand(idea: string): Promise<Understanding> {
  const ai = await askJSON<Understanding>(
    `You turn a startup/product idea into search terms for a Product Hunt launch index, and spot what's missing.
Return JSON: {"summary": one plain sentence, "audience": who it serves (2-5 words), "mechanic": how it works (2-5 words),
"groups": 3-5 arrays of search terms; each array is ONE concept with 1-4 synonyms (single words or short phrases, lowercase),
"questions": 0-2 objects {"id","q","why"} asking ONLY what is genuinely missing and would change the search (e.g. who exactly, what they use today). q under 14 words. why under 16 words.,
"brayden": one first-reaction line in Brayden's voice, under 18 words}. ${VOICE}`,
    idea
  );
  if (ai && Array.isArray(ai.groups) && ai.groups.length) {
    ai.questions = (ai.questions || []).slice(0, 2);
    return ai;
  }
  const kw = distinctiveWords(idea, 4);
  return {
    summary: idea, audience: "", mechanic: "", groups: kw.map((w) => [w]),
    questions: [
      { id: "who", q: "Who exactly is it for?", why: "A specific audience changes who your real competitors are." },
      { id: "today", q: "What do they do today instead?", why: "Tells us what you're really replacing." },
    ],
    brayden: "Okay. Reading it. Slowly. Like a horse.",
  };
}

/* ---------- 2. scan ---------- */
export type Lookalike = { id: number; name: string; tagline: string; year: number; votes: number; url: string; c: number };
export type NicheMap = { rows: string[]; cols: string[]; cells: { id: number; r: number; c: number }[]; you: { r: number; c: number } };
export type Scan = { total: number; hits: number; checked: number; close: number; lookalikes: Lookalike[]; trend: { year: number; n: number }[]; map: NicheMap | null; note: string; terms: string[] };

export async function scan(idea: string, groups?: string[][]): Promise<Scan> {
  if (!groups || !groups.length) {
    const t = await askJSON<{ groups: string[][] }>(
      `Turn this product idea into 3-5 arrays of Product Hunt search terms; each array is one concept with 1-4 lowercase synonyms. Return JSON {"groups": [...]}.`,
      idea, "json", 15000
    );
    groups = t?.groups?.length ? t.groups : distinctiveWords(idea, 4).map((w) => [w]);
  }
  const q = buildQuery(groups);
  const { hits, rows } = search(q, 40);
  const core = coreQuery(groups);
  const tr = trend(core || q);
  let ratings = new Map<number, number>();
  let map: NicheMap | null = null;
  let note = "";

  if (rows.length) {
    const list = rows.map((r) => `${r.id} | ${r.name} | ${r.tagline} | ${r.topics}`).join("\n");
    const ai = await askJSON<{ ratings: { id: number; c: number }[]; rows: string[]; cols: string[]; cells: { id: number; r: number; c: number }[]; you: { r: number; c: number }; note: string }>(
      `You are a careful analyst. Rate how close each launch is to the pitched idea:
3 = basically the same product, 2 = same job for the same people, 1 = adjacent, 0 = unrelated (keyword accident).
Then build a niche map of the launches rated 2-3: "rows" = 3-4 audiences (who it serves; include the pitch's own audience), "cols" = 3-4 mechanics (how it works; include the pitch's own).
Place each 2-3 launch in one cell {"id","r","c"} (0-based indexes). "you" = the cell the pitch sits in.
"note" = one Brayden line about how crowded it is, under 16 words. ${VOICE}
Only use ids from the list. Return JSON {"ratings":[{"id","c"}],"rows":[],"cols":[],"cells":[],"you":{"r","c"},"note":""}.`,
      `IDEA: ${idea}\n\nLAUNCHES (id | name | tagline | topics):\n${list}`
    );
    const ids = new Set(rows.map((r) => r.id));
    if (ai?.ratings?.length) {
      ratings = new Map(ai.ratings.filter((x) => ids.has(+x.id)).map((x) => [+x.id, Math.max(0, Math.min(3, +x.c))]));
      if (ai.rows?.length && ai.cols?.length && ai.you) {
        map = {
          rows: ai.rows.slice(0, 4), cols: ai.cols.slice(0, 4),
          cells: (ai.cells || []).filter((c) => ids.has(+c.id) && c.r < 4 && c.c < 4).map((c) => ({ id: +c.id, r: +c.r, c: +c.c })),
          you: { r: Math.min(3, +ai.you.r || 0), c: Math.min(3, +ai.you.c || 0) },
        };
      }
      note = ai.note || "";
    } else {
      // no-AI fallback: "close" = matches both core concepts; the strongest few of those count as very close
      const both = matchIds(core);
      let strong = 0;
      rows.forEach((r, i) => ratings.set(r.id, both.has(r.id) ? (strong++ < 3 ? 3 : 2) : i < 15 ? 1 : 0));
    }
  }
  const ranked = rows
    .map((r: Launch) => ({ id: r.id, name: r.name, tagline: r.tagline, year: r.year, votes: r.votes, url: r.url, c: ratings.get(r.id) ?? 0 }))
    .sort((a, b) => b.c - a.c || b.votes - a.votes);
  const close = ranked.filter((r) => r.c >= 2).length;
  if (!note) note = close >= 15 ? "That's not a market, that's a group chat." : close >= 5 ? "Some company in here. Not a crowd. Yet." : "Bro. It's quiet in here. Suspiciously quiet.";
  return { total: totalLaunches(), hits, checked: rows.length, close, lookalikes: ranked.slice(0, 8), trend: tr, map, note, terms: groups.flat().slice(0, 12) };
}

/* ---------- 3. strategy ---------- */
export type Move = { title: string; why: string; pitch: string; gain: string };
export type Strategy = {
  job: string; jobPrinciple: string; wedge: string; whyNow: string; wedgePrinciple: string;
  path: { wedge: string; expand: string; later: string };
  sizing: { reachLabel: string; reachHint: string; reach: number; payPct: number; price: number; priceLabel: string };
  notMoat: string; moats: { type: string; text: string }[]; moves: Move[];
  questions: { q: string; why: string }[]; risks: string[];
  notes: { edge: string; business: string; risks: string; sizeLow: string; sizeMid: string; sizeHigh: string };
};

export async function strategy(idea: string, u: Partial<Understanding>, s: Partial<Scan>, answers: Record<string, string>): Promise<Strategy> {
  const words = [...(u.groups || []).flat(), ...String(u.audience || "").split(/\s+/), ...String(u.mechanic || "").split(/\s+/)];
  const notes = pickNotes(words, 18);
  const comps = (s.lookalikes || []).filter((l) => l.c >= 2).slice(0, 6).map((l) => `${l.name} (${l.year}, ${l.votes} votes): ${l.tagline}`).join("\n");
  const tr = (s.trend || []).map((t) => `${t.year}:${t.n}`).join(" ");
  const ans = Object.entries(answers || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
  const ai = await askJSON<Strategy>(
    `You are a sharp early-stage VC analyst writing the strategy part of an investment memo. Plain, specific language, no jargon without explanation.
Use standard VC frameworks (jobs to be done, wedge then expand, why now, bottom-up sizing, moat types) AND the strategy NOTES given.
Ground principles in the NOTES where one fits: rewrite the idea of the note in your own words as a short principle; never quote notes, never name books or people.
Return JSON:
{"job": the real job the customer hires this for (1-2 sentences),
"jobPrinciple": short principle (under 20 words),
"wedge": the narrow first audience/use to win (1-2 sentences), "whyNow": why this moment works for them or the market (1-2 sentences),
"wedgePrinciple": short principle (under 20 words),
"path": {"wedge": under 10 words, "expand": under 12 words, "later": under 12 words},
"sizing": {"reachLabel": what to count (e.g. "Couples you could reach in a year"), "reachHint": short hint, "reach": realistic number, "payPct": typical % who'd pay (1-20), "price": realistic yearly price in USD, "priceLabel": short label},
"notMoat": what is NOT a moat here (1 sentence),
"moats": 3 items {"type": e.g. SWITCHING COST / RITUAL / BRAND / DATA / NETWORK / DISTRIBUTION, "text": 1 sentence specific to this idea},
"moves": 3 items {"title": 2-5 words, "why": the principle in 1-2 sentences, "pitch": the rewritten one-sentence pitch, "gain": short expected effect},
"questions": 3 items {"q": an investor question for THIS idea (who pays / why now / copycat etc.), "why": why it matters, under 18 words},
"risks": 3 specific risks (1 sentence each),
"notes": an OBJECT (not a list) of six Brayden margin lines, each under 14 words: {"edge":"","business":"","risks":"","sizeLow":"","sizeMid":"","sizeHigh":""}}
The six "notes" are NOT analysis and carry no numbers: they are Brayden's deadpan one-liners scribbled in the margin next to each section, reacting to it in character (sizeLow/sizeMid/sizeHigh react to a small, medium and big market). Everything else in the memo stays plain and serious.
Brayden's voice for those six lines: ${VOICE}`,
    `IDEA: ${idea}
AUDIENCE: ${u.audience || "?"} | MECHANIC: ${u.mechanic || "?"}
FOUNDER ANSWERS:\n${ans || "(none)"}
CLOSE LOOKALIKES (${s.close ?? "?"} of ${s.checked ?? "?"} checked):\n${comps || "(none found)"}
LAUNCHES PER YEAR IN THIS NICHE: ${tr}
NOTES:\n${notes.map((n) => `- ${n.text}`).join("\n")}`,
    "json", 40000
  );
  const fb = fallbackStrategy(idea);
  if (ai && ai.moves?.length) {
    // If the model sends notes in the wrong shape, keep its strategy and use the fallback margin lines.
    const n = ai.notes as unknown;
    if (!n || typeof n !== "object" || Array.isArray(n)) ai.notes = fb.notes;
    else ai.notes = { ...fb.notes, ...Object.fromEntries(
      Object.entries(n)
        .filter(([, v]) => typeof v === "string" && v.trim())
        // drop a label the model sometimes repeats at the start, e.g. "Edge: ..." or "Low market: ..."
        .map(([k, v]) => [k, (v as string).replace(/^\s*(edge|business|risks?|(low|mid|high)(\s+market)?|size\s*(low|mid|high))\s*:\s*/i, "")])
    ) };
    return ai;
  }
  return fb;
}

function fallbackStrategy(idea: string): Strategy {
  const base = idea.replace(/\.$/, "");
  return {
    job: "Ask what people are really trying to get done. The product is only how you deliver it.",
    jobPrinciple: "A need is the benefit people want, not the feature that delivers it.",
    wedge: "Pick the one group that feels this problem most sharply and win them first.",
    whyNow: "Look for a moment when people's habits are being reset. That's when they try something new.",
    wedgePrinciple: "Target people at a fresh start, when old habits are weakest.",
    path: { wedge: "One sharp audience", expand: "The next closest group", later: "The broad market" },
    sizing: { reachLabel: "People you could reach in a year", reachHint: "in your first markets", reach: 200000, payPct: 4, price: 36, priceLabel: "Price per person, per year" },
    notMoat: "Features. Anyone can copy a feature in weeks.",
    moats: [
      { type: "SWITCHING COST", text: "Something people build up inside the product that they wouldn't want to leave behind." },
      { type: "RITUAL", text: "A fixed moment of use that becomes a habit." },
      { type: "BRAND", text: "A look, voice or object people remember and recommend." },
    ],
    moves: [
      { title: "Narrow the audience", why: "Small, specific audiences are where challengers win, because big players don't bother.", pitch: `${base}, built first for one specific group.`, gain: "fewer lookalikes" },
      { title: "Build a habit", why: "Products that last create a reason to come back, not just a reason to download.", pitch: `${base}, with a daily ritual that brings people back.`, gain: "answers retention" },
      { title: "Own a style", why: "Features become table stakes fast. A distinctive feel is harder to copy.", pitch: `${base}, with a look and voice nobody else has.`, gain: "harder to copy" },
    ],
    questions: [
      { q: "Who pays, and why?", why: "Without a payer this is a hobby." },
      { q: "Why now?", why: "What changed that makes this the right moment?" },
      { q: "What stops a copycat?", why: "Lookalikes can copy a feature in a week." },
    ],
    risks: ["Close lookalikes already exist.", "People may try it once and not come back.", "It's unclear who pays."],
    notes: { edge: "Find the empty corner. Stand in it.", business: "Fill these in. I can't fund vibes. Okay, I can.", risks: "Risk two keeps me up at night.", sizeLow: "Bro. That's a nice dinner, not a fund.", sizeMid: "A real business. My LPs want bigger.", sizeHigh: "NOW we're talking." },
  };
}
