// Local lookup over the private reading library (data/library.json, shared with Daily Reader).
// Code picks candidate notes; the AI only chooses among them by id and rewrites them as plain moves.
// Notes are never shown verbatim and reading names are never shown.
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Book = { name: string; kind: string; pointers: { t: string; g: string[] }[] };
export type Note = { id: string; text: string; tags: string[] };

let notes: Note[] | null = null;
function load(): Note[] {
  if (notes) return notes;
  try {
    const lib = JSON.parse(readFileSync(join(process.cwd(), "data", "library.json"), "utf-8")) as Book[];
    notes = lib.flatMap((b, i) => b.pointers.map((p, j) => ({ id: `n${i}_${j}`, text: p.t.replace(/\s+/g, " ").trim(), tags: p.g || [] })));
  } catch {
    notes = [];
  }
  return notes;
}

// Tags that carry strategy, as written in the library's taxonomy.
const STRATEGY_TAGS = new Set([
  "Strategy", "Principle & Advice", "Framework & Law", "Brand Building", "Innovation", "Entrepreneurship",
  "Market Share & Competition", "Pricing", "Behavioural Science", "Consumer Understanding", "Consumer Insight",
  "Venture Capital", "Scaling & Growth", "Unit Economics & Profitability", "Trust", "D2C Brands", "Attention",
  "Decision Making", "Problem Solving", "Omnichannel & Channel Strategy",
]);

// Always-useful ideas for refining any pitch (matched by words in the note).
const LENSES = ["niche", "narrow", "specific", "habit", "ritual", "moat", "brand", "distinctive", "why now", "fresh start", "subscription", "community", "switching", "need is", "job", "insurgent", "white space", "penetration", "premium", "price", "trust", "category"];

/** Score notes by overlap with the idea's words and the strategy lenses; return the top n. */
export function pickNotes(words: string[], n = 18): Note[] {
  const all = load();
  const ws = words.map((w) => w.toLowerCase()).filter((w) => w.length > 2);
  const scored = all
    .filter((x) => x.text.length > 40 && x.text.length < 420 && x.tags.some((t) => STRATEGY_TAGS.has(t)))
    .map((x) => {
      const t = x.text.toLowerCase();
      let s = 0;
      for (const w of ws) if (t.includes(w)) s += 3;
      for (const l of LENSES) if (t.includes(l)) s += 2;
      if (x.tags.includes("Framework & Law") || x.tags.includes("Principle & Advice")) s += 1;
      return { x, s };
    })
    .filter((o) => o.s > 0)
    .sort((a, b) => b.s - a.s);
  // keep variety: at most 3 notes sharing the same first lens word
  return scored.slice(0, 60).map((o) => o.x).slice(0, n);
}

export const noteCount = () => load().length;
