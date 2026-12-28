"""Rebuild content/ and public/ from the research files.

    python -I -X utf8 scripts/import-content.py <content folder> <visuals web-ready folder>

<content folder> holds stories/, design/ and source/History/. Run this again after the
research changes, then review the diff. Working notes (doubts, cut, visual ideas, quotes)
are left out on purpose: this repository is public.
"""
import importlib.util, json, pathlib, re, shutil, sqlite3, sys

SRC, VIS = map(pathlib.Path, sys.argv[1:3])
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT, PUB = ROOT / "content", ROOT / "public"
def number(t):
    """Keep the point of a figure, and leave the working out."""
    t = t.replace("; both figures are 'more than'.", ". Both figures are given as “more than.”")
    if "Our arithmetic:" in t:
        t = re.sub(r"\.\s*Our arithmetic: .*?(\.(?=\s[A-Z])|\.?$)", " (our arithmetic).", t, count=1)
    return re.sub(r"\d+ / \d+ = ", "That is ", t.replace("116 / 20; includes", "Includes"))
YEARS = range(2018, 2027)

def load(p): return json.loads(pathlib.Path(p).read_text(encoding="utf8"))
def save(name, data):
    OUT.mkdir(exist_ok=True)
    (OUT / name).write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n")
def curl(t):
    """Straight quotes and apostrophes to typographic ones."""
    t = re.sub(r"(?<=[\w.,!?%)\]”])'|'(?=\d0s)", "’", t or "")
    t = re.sub(r"'(?=\w)", "‘", t)
    t = re.sub(r'(^|[\s(\[])"', r"\1“", t)
    return t.replace('"', "”")
def plain(t):
    for a, b in {"ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬀ": "ff", "\u2010": "-"}.items(): t = t.replace(a, b)
    return re.sub(r"[\s●]+", " ", t).strip()

db = sqlite3.connect((SRC / "source/History/Data/history.sqlite").resolve().as_uri() + "?mode=ro", uri=True)
ledger = {f["id"]: f for f in load(SRC / "source/History/Data/forecast-ledger.json")}

# Verdicts that rest on estimates or reported figures. Readers see this note beside the verdict.
UNCERTAIN = {
    "2022-f06": "The price and the valuation come from press and market-data reports, and no public filing confirms them. Nothing shows that NVIDIA’s dominance caused the sale.",
    "2023-f05": "It rests on outside estimates, which leave out the cost of experiments. In June 2024 Anthropic’s chief executive said some models then in training cost “more like a billion,” without naming any.",
}

# Predictions
preds = []
for p in load(SRC / "design/predictions.json"):
    f = ledger[p["i"]]
    preds.append(dict(id=p["i"], year=p["y"], n=p["n"], quote=curl(p["q"]), authors=p["a"], check=p["b"],
        topic=p["t"], short=curl(p["h"]), finding=curl(p["x"]), page=p["p"], gradePage=p["r"], uncertain=UNCERTAIN.get(p["i"]), due=f["anniversary"],
        sources=[dict(title=curl(s["title"]), publisher=s["publisher"], locator=s["locator"], url=s["url"]) for s in f["sources"]]))
save("predictions.json", preds)

# Years: story, dates, numbers, references, segments
def summary(year):
    """The report's own executive summary, by segment, from the text of its slide."""
    row = db.execute("select page,native from pages where edition=? and page<12 and heading='Executive Summary'", (year,)).fetchone()
    if not row: return None, {}
    out, seg = {}, None
    for line in row[1].splitlines():
        line = plain(line)
        if line == "Executive Summary": break
        if line in ("Research", "Talent", "Industry", "Politics", "Safety"): seg = out.setdefault(line, []); continue
        if seg is None or not line: continue
        if line == "-": seg.append("")
        elif line.startswith("- "): seg.append(line[2:])
        else: seg[-1] = (seg[-1] + " " + line).strip()
    return row[0], out

for y in YEARS:
    s = load(SRC / f"stories/{y}.json")
    spage, lines = summary(y)
    pdf, pages = db.execute("select pdf,page_count from editions where year=?", (y,)).fetchone()
    segs = []
    for name, a, b in db.execute("select section,first_page,last_page from sections where edition=? order by first_page", (y,)):
        if name in ("Introduction", "Predictions", "Conclusion", "Closing material"): continue
        slides = []
        for page, head in db.execute("select page,heading from pages where edition=? and page between ? and ? and role='body' order by page", (y, a, b)):
            head = plain(head)
            if slides and slides[-1]["heading"] == head: slides[-1]["to"] = page
            else: slides.append(dict(page=page, to=page, heading=head))
        segs.append(dict(name=name, count=sum(x["to"] - x["page"] + 1 for x in slides), slides=slides, summary=lines.get(name, [])))
    issue, authors = db.execute("select issue,authors from editions where year=?", (y,)).fetchone()
    save(f"{y}.json", dict(year=y, title=curl(s["title"]), standfirst=curl(s["standfirst"]),
        report=dict(issued=issue, authors=authors.replace(" / ", ", "), pages=pages, pdf=f"https://www.stateof.ai/State-of-AI-Report-{y}.pdf", summaryPage=spage),
        sections=[dict(heading=curl(x["heading"]), paragraphs=[curl(t) for t in x["paragraphs"]]) for x in s["sections"]],
        dates=[dict(date=t["date"], text=curl(t["text"]), ref=t["ref"]) for t in s["timeline"]],
        numbers=[dict(value=curl(t["value"]), what=curl(number(t["what"])), ref=t["ref"]) for t in s["numbers"]],
        refs=[dict(n=r["n"], title=curl(r["title"]), publisher=curl(r["publisher"]), date=r["date"], locator=curl(r["locator"]),
                   url=r["url"].replace("http://web.archive", "https://web.archive"), tier=r["tier"]) for r in s["refs"]],
        segments=segs))

# 2022: our summary and segment commentary, with the slides it discusses
d22 = SRC / "design/year-2022-source"
spec = importlib.util.spec_from_file_location("c22", d22 / "content.py"); c = importlib.util.module_from_spec(spec); spec.loader.exec_module(c)
ref = lambda k: dict(zip(("title", "publisher", "locator", "url"), c.R[k]))
heads = dict(db.execute("select page,heading from pages where edition=2022"))
(PUB / "slides/2022").mkdir(parents=True, exist_ok=True)
segs = []
for name, _, _, intro, entries in c.SEG:
    es = []
    for e in entries:
        es.append(dict(page=e["p"], slideTitle=plain(heads[e["p"]]), heading=e["h"], quote=e["q"], evidence=e["f"], after=e["a"],
                       caution=e["c"], chart=e["g"], refs=[dict(key=k, **ref(k)) for k in e["refs"]]))
        shutil.copy(d22 / f"slides/{e['p']:03d}.jpg", PUB / f"slides/2022/{e['p']:03d}.jpg")
    segs.append(dict(name=name, intro=intro, entries=es))
save("2022-commentary.json", dict(
    summary=[dict(name=n, rows=[dict(theirs=t, ours=o, slide=int(l[1:]) if l else None, sources=[ref(k) for k in ks]) for t, o, l, ks in rows]) for n, rows in c.SUM],
    missing=[dict(heading=h, text=t, slide=int(l[1:]) if l else None) for h, t, l in c.MISS], segments=segs))

# Scenes, loops and photos
v = load(VIS / "visuals.json"); items = []
(PUB / f"visuals/{v['year']}").mkdir(parents=True, exist_ok=True)
for i in v["items"]:
    for f in filter(None, (i["file"], i.get("poster"))): shutil.copy(VIS / f, PUB / f"visuals/{v['year']}/{f}")
    items.append({k: (curl(x) if k in ("title", "caption", "alt", "credit", "story_section") else x) for k, x in i.items() if k not in ("bytes", "sha256")})
save(f"visuals-{v['year']}.json", items)
print("years", len(YEARS), "predictions", len(preds), "visuals", len(items), "slides", sum(len(s["entries"]) for s in segs))
