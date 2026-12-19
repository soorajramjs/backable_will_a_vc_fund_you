"""Builds Backable's private launch index from a local Product Hunt index.

    python scripts/build-index.py <source ph_index.sqlite> <PRIVATE_DIR>

Writes <PRIVATE_DIR>/backable/launches.sqlite (+ a .gz copy for the private GitHub repo).
The output is private data: it never goes into this repo. scripts/pull-private.mjs brings it into data/ at build time.

What it keeps per launch: name, tagline, topics, year, votes, a clean Product Hunt link.
Descriptions are only indexed for matching (contentless full-text index); their text is not stored.
"""
import gzip
import shutil
import sqlite3
import sys
from pathlib import Path

src, private = Path(sys.argv[1]), Path(sys.argv[2])
out_dir = private / "backable"
out_dir.mkdir(parents=True, exist_ok=True)
out = out_dir / "launches.sqlite"
tmp = out.with_suffix(".tmp")
tmp.unlink(missing_ok=True)

s = sqlite3.connect(f"file:{src}?mode=ro", uri=True)
d = sqlite3.connect(tmp)
d.executescript("""
CREATE TABLE p(id INTEGER PRIMARY KEY, name TEXT, tagline TEXT, topics TEXT, year INTEGER, votes INTEGER, url TEXT);
CREATE VIRTUAL TABLE f USING fts5(name, tagline, description, topics, content='', tokenize='porter unicode61');
CREATE INDEX py ON p(year);
""")
rows = s.execute("SELECT name, tagline, description, topics, year, votes, link FROM p WHERE year > 0")
n = 0
for i, (name, tag, desc, topics, year, votes, link) in enumerate(rows, 1):
    url = (link or "").split("?")[0]
    d.execute("INSERT INTO p VALUES (?,?,?,?,?,?,?)", (i, name, tag, topics, year, votes or 0, url))
    d.execute("INSERT INTO f(rowid, name, tagline, description, topics) VALUES (?,?,?,?,?)", (i, name, tag, desc or "", topics))
    n += 1
d.execute("CREATE TABLE y AS SELECT year, COUNT(*) AS n FROM p GROUP BY year")
d.execute("INSERT INTO f(f) VALUES('optimize')")
d.commit()
d.execute("VACUUM")
d.close()
tmp.replace(out)
with open(out, "rb") as a, gzip.open(str(out) + ".gz", "wb", compresslevel=9) as b:
    shutil.copyfileobj(a, b)
print(f"{n:,} launches -> {out} ({out.stat().st_size/1e6:.1f} MB, gz {Path(str(out)+'.gz').stat().st_size/1e6:.1f} MB)")
