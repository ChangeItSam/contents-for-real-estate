"""Nightly: every DLD project that has registered sales on Data Dubai (datadubai.ae, CC BY 4.0,
built from Dubai Land Department registrations), with its 12-month AED/sqft by bedroom type.
Used by the planner's property valuation. Output: checklist/data/dd_projects.json
Row: [pn, name, slug, community, status, pct, end, developer, psf12, n12, [[bed, psf, n, sqft, rent]]]"""
import json, re, os, urllib.request, concurrent.futures as cf, datetime
BASE = "https://datadubai.ae"
OUT = "checklist/data/dd_projects.json"

def get(path, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(BASE + path, headers={"User-Agent": "Mozilla/5.0 (samsuryarealty valuation refresh)"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            err = e
    raise err

idx = json.loads(get("/projects.json"))
comm = {p["slug"]: p.get("community") or "" for p in idx.get("projects", [])}
slugs = list(dict.fromkeys(re.findall(r"/projects/([^/<]+)/</loc>", get("/sitemap.xml"))))
for s in comm:
    if s not in slugs: slugs.append(s)

# community fallback by DLD project number, from our own DLD files
pn_comm = {}
for f, pick in (("checklist/data/projects.json", lambda r: (r[0], r[7])),):
    try:
        for r in json.load(open(f))["p"]:
            k, v = pick(r)
            if k and v: pn_comm[str(k)] = v
    except Exception: pass
try:
    for k, v in json.load(open("checklist/data/insights.json"))["p"].items():
        if len(v) > 9 and v[9]: pn_comm.setdefault(str(k), v[9])
except Exception: pass

DEV_TAIL = re.compile(r"[\s,]+(l\.?\s?l\.?\s?c|fze|fz[\s-]?llc|llc|p\.?j\.?s\.?c|pjsc|ltd|limited)\.?\s*$", re.I)

def one(s):
    p = json.loads(get(f"/projects/{s}.json"))
    g, sm = p.get("registry") or {}, p.get("summary") or {}
    beds = [[b["code"], round(b["psf_median"]), b.get("n") or 0, round(b.get("sqft_median") or 0), round(b.get("rent_median") or 0)]
            for b in p.get("bedrooms") or [] if b.get("psf_median")]
    pn = g.get("pn") or ""
    c = comm.get(s) or pn_comm.get(str(pn), "")
    pct = g.get("completion")
    return [pn, p.get("entity") or s, s, c, g.get("status") or "", "" if pct is None else round(pct),
            (g.get("completion_date") or "")[:10], DEV_TAIL.sub("", g.get("developer") or "").strip(),
            round(sm.get("psf_median") or 0), sm.get("n") or 0, beds]

rows, fails = [], []
with cf.ThreadPoolExecutor(8) as ex:
    for s, fut in [(s, ex.submit(one, s)) for s in slugs]:
        try: rows.append(fut.result())
        except Exception as e: fails.append(f"{s}: {e}")
rows.sort(key=lambda r: r[1].lower())
if len(rows) < 300:
    raise SystemExit(f"only {len(rows)} projects, keeping the old file; fails: {fails[:5]}")
json.dump({"updated": datetime.date.today().isoformat(), "through": idx.get("through"),
           "source": "Data Dubai (datadubai.ae), Dubai Land Department registrations, CC BY 4.0",
           "f": ["pn", "name", "slug", "community", "status", "pct", "end", "dev", "psf12", "n12", "beds"], "p": rows},
          open(OUT, "w"), separators=(",", ":"), ensure_ascii=False)
print(f"{len(rows)} projects, {len(fails)} failed", fails[:5])
