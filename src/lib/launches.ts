// Local full-text search over the private launch index (data/launches.sqlite, Node's built-in SQLite + FTS5).
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";

export type Launch = { id: number; name: string; tagline: string; topics: string; year: number; votes: number; url: string; score: number };

let db: DatabaseSync | null = null;
function open() {
  if (!db) db = new DatabaseSync(join(process.cwd(), "data", "launches.sqlite"), { readOnly: true });
  return db;
}

const STOP = new Set(("a an and the for of to in on with that this app apps tool platform which who where when your you my our their it its is are be as at by from or into using use help helps people users user based " +
  "both few each every other others see sees write writes make makes get gets lets let can will would could should just like more most very also new simple easy best way ways thing things day days night nights time times one two three lines line entries entry their them they").split(" "));

/** How many launches mention a word (prefix match). Used to keep distinctive words and drop filler. */
export function docFreq(word: string): number {
  try { return (open().prepare("SELECT COUNT(*) AS n FROM f WHERE f MATCH ?").get(`${clean(word)}*`) as { n: number }).n; } catch { return 0; }
}

/** No-AI keyword pick: content words, ranked rarest-first, ignoring words that are too common or absent. */
export function distinctiveWords(text: string, max = 4): string[] {
  return keywordsFrom(text, 12)
    .map((w) => ({ w, n: docFreq(w) }))
    .filter((x) => x.n >= 3 && x.n <= 6000)
    .sort((a, b) => a.n - b.n)
    .slice(0, max)
    .map((x) => x.w);
}

/** Core query: the first two concept groups must BOTH match. Used for "close" in basic mode and for the trend. */
export function coreQuery(groups: string[][]): string {
  const g = groups.slice(0, 2).map((alts) => buildQuery([alts])).filter(Boolean);
  return g.length === 2 ? `(${g[0]}) AND (${g[1]})` : g[0] || "";
}

export function matchIds(query: string): Set<number> {
  if (!query) return new Set();
  try { return new Set((open().prepare("SELECT rowid AS id FROM f WHERE f MATCH ? LIMIT 5000").all(query) as { id: number }[]).map((r) => r.id)); } catch { return new Set(); }
}

/** Clean a word for FTS5: letters/numbers only. */
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function keywordsFrom(text: string, max = 8): string[] {
  const seen = new Set<string>();
  for (const w of clean(text).split(/\s+/)) if (w.length > 2 && !STOP.has(w)) seen.add(w);
  return [...seen].slice(0, max);
}

/** Build an FTS5 query: core terms OR'd as groups; each group can carry synonyms. Phrases are quoted. */
export function buildQuery(groups: string[][]): string {
  const g = groups
    .map((alts) => alts.map(clean).filter(Boolean).map((a) => (a.includes(" ") ? `"${a}"` : `${a}*`)))
    .filter((a) => a.length);
  return g.map((a) => (a.length > 1 ? `(${a.join(" OR ")})` : a[0])).join(" OR ");
}

export function totalLaunches(): number {
  return (open().prepare("SELECT COUNT(*) AS n FROM p").get() as { n: number }).n;
}

/** Ranked search. Weights: name 6, tagline 4, description 1, topics 2; votes nudge ties. */
export function search(query: string, limit = 40): { hits: number; rows: Launch[] } {
  if (!query) return { hits: 0, rows: [] };
  const d = open();
  try {
    const hits = (d.prepare("SELECT COUNT(*) AS n FROM f WHERE f MATCH ?").get(query) as { n: number }).n;
    const rows = d
      .prepare(
        `SELECT p.id, p.name, p.tagline, p.topics, p.year, p.votes, p.url, bm25(f, 6, 4, 1, 2) - ln(1 + p.votes) * 0.15 AS score
         FROM f JOIN p ON p.id = f.rowid WHERE f MATCH ? ORDER BY score LIMIT ?`
      )
      .all(query, limit) as Launch[];
    return { hits, rows };
  } catch {
    return { hits: 0, rows: [] };
  }
}

/** Launches per year for a query, 2014 onward, plus all-launch totals for context. */
export function trend(query: string): { year: number; n: number }[] {
  if (!query) return [];
  try {
    const rows = open()
      .prepare("SELECT p.year AS year, COUNT(*) AS n FROM f JOIN p ON p.id = f.rowid WHERE f MATCH ? AND p.year >= 2014 GROUP BY p.year ORDER BY p.year")
      .all(query) as { year: number; n: number }[];
    const by = new Map(rows.map((r) => [r.year, r.n]));
    const last = new Date().getFullYear();
    return Array.from({ length: last - 2014 + 1 }, (_, i) => ({ year: 2014 + i, n: by.get(2014 + i) ?? 0 }));
  } catch {
    return [];
  }
}
