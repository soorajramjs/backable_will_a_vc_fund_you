// Brings Backable's private files into data/ before `npm run dev` and `npm run build`.
//
// Two private files, both kept out of this public repo:
//   library.json                 my reading notes (shared with Daily Reader)
//   backable/launches.sqlite.gz  the slim Product Hunt launch index (built by scripts/build-index.py)
//
// Sources, in order:
//   1. PRIVATE_DIR   a folder on this computer (.env.local). Default: ../../daily-reader-private
//   2. PRIVATE_REPO + PRIVATE_TOKEN   the private GitHub repo, read-only token (this is how Vercel gets them)
//   3. neither       keeps copies already in data/, or stops the build on Vercel.
// data/ is git-ignored.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const f of [".env.local", ".env"]) {
  const p = join(ROOT, f);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf-8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const dir = process.env.PRIVATE_DIR || resolve(ROOT, "..", "..", "daily-reader-private");
const repo = (process.env.PRIVATE_REPO || "").trim().replace(/^https:\/\/github\.com\//, "").replace(/\.git$|\/$/g, "");
const token = (process.env.PRIVATE_TOKEN || "").trim();
const branch = (process.env.PRIVATE_BRANCH || "main").trim();

// private path -> [target in data/, gunzip?]
const FILES = {
  "library.json": ["data/library.json", false],
  "backable/launches.sqlite.gz": ["data/launches.sqlite", true],
};

async function fromGitHub(name) {
  const url = `https://api.github.com/repos/${repo}/contents/${name.split("/").map(encodeURIComponent).join("/")}?ref=${branch}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw+json", "User-Agent": "pull-private" } });
  if (!res.ok) throw new Error(`GitHub said ${res.status} for ${name}. Check PRIVATE_REPO, PRIVATE_TOKEN and that the file is pushed.`);
  return Buffer.from(await res.arrayBuffer());
}

let failed = false;
for (const [name, [target, gz]] of Object.entries(FILES)) {
  const out = join(ROOT, target);
  mkdirSync(dirname(out), { recursive: true });
  const local = join(dir, name);
  try {
    if (existsSync(local)) {
      const buf = readFileSync(local);
      writeFileSync(out, gz ? gunzipSync(buf) : buf);
      console.log(`pull-private: ${name} from the private folder`);
    } else if (repo && token) {
      const buf = await fromGitHub(name);
      writeFileSync(out, gz ? gunzipSync(buf) : buf);
      console.log(`pull-private: ${name} from the private repo`);
    } else if (existsSync(out)) {
      console.log(`pull-private: no private source, keeping the ${target} already here`);
    } else {
      console.error(`pull-private: ${name} not found. Set PRIVATE_DIR (this computer) or PRIVATE_REPO + PRIVATE_TOKEN (Vercel).`);
      failed = true;
    }
  } catch (e) {
    console.error(`pull-private: ${e.message}`);
    failed = true;
  }
}
if (failed) process.exit(1);
