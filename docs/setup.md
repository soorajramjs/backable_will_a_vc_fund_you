# Setup

## What you need
- Node 22.13+ (uses Node's built-in `node:sqlite` with full-text search; no native packages).
- A key for the Inference Switchboard (optional: without it Backable runs in basic mode).
- The private companion folder `daily-reader-private` (shared with Daily Reader). It holds:
  - `library.json`: the reading notes
  - `backable/launches.sqlite.gz`: the slim launch index

## 1. Build the private launch index (only when the Product Hunt data changes)
```bash
npm run build-index -- "<path to ph_index.sqlite>" "<path to daily-reader-private>"
```
Writes `backable/launches.sqlite` and `.gz` into the private folder. Keeps name, tagline, topics, year, votes and a clean link;
descriptions are indexed for matching but not stored. Push the `.gz` to the private GitHub repo so Vercel can fetch it.

## 2. Environment
Copy `.env.example` to `.env.local`:
- `SWITCHBOARD_URL`, `SWITCHBOARD_KEY`: in the switchboard repo run `npm run new-app-key -- backable 400`, then `npm run sync-keys`.
- `PRIVATE_DIR`: the private folder on this computer.

`npm run dev` and `npm run build` first run `scripts/pull-private.mjs`, which copies (and unzips) the private files into `data/`.
`data/` is git-ignored.

## 3. Vercel
- Import the repo. Node 22+ runtime.
- Environment variables: `SWITCHBOARD_URL`, `SWITCHBOARD_KEY`, `PRIVATE_REPO` (owner/name of the private repo),
  `PRIVATE_TOKEN` (fine-grained, read-only, Contents on that repo only).
- The build pulls the private files from GitHub; `next.config.ts` ships `data/` with the API routes.

## Terms
Launch data comes from Product Hunt's API under personal and research use. Keep the site non-commercial, show only
name, tagline, votes and a link back, never offer downloads.
