"""Nightly: every DLD project that has registered sales on Data Dubai (datadubai.ae, CC BY 4.0,
built from Dubai Land Department registrations), with its 12-month AED/sqft by bedroom type.
Used by the planner's property valuation. Output: checklist/data/dd_projects.json
Row: [pn, name, slug, community, status, pct, end, developer, psf12, n12, [[bed, psf, n, sqft, rent]], registered, units]
Includes every project each developer has registered (new launches and Pending ones too)."""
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
# DLD land area of each project (the part after the comma in the registered address, e.g. "..., Al Yelayiss 2")
parea = {p["slug"]: (p.get("street") or "").split(",")[-1].strip() if "," in (p.get("street") or "") else "" for p in idx.get("projects", [])}
# DLD land areas and the communities inside them (Al Yelayiss 2 = Town Square)
areas = {}
try:
    aj = json.loads(get("/areas.json"))
    for a in aj.get("areas") or next(v for v in aj.values() if isinstance(v, list)):
        areas[a["name"]] = [a.get("communities") or [], round(a.get("psf_median") or 0), a.get("n") or 0]
except Exception: pass
slugs = list(dict.fromkeys(re.findall(r"/projects/([^/<]+)/</loc>", get("/sitemap.xml"))))
for s in comm:
    if s not in slugs: slugs.append(s)
# every project each developer has registered with DLD, including new launches and "Pending" ones the sitemap skips
dev_of = {}
try:
    devs = json.loads(get("/developers.json"))
    devs = devs.get("developers") or next(v for v in devs.values() if isinstance(v, list))
except Exception: devs = []
def dev_projects(d):
    u = (d.get("url") or "/developers/" + d["slug"] + "/").rstrip("/") + ".json"
    j = json.loads(get(u))
    return [(re.sub(r"^/projects/|/$", "", p.get("url") or ""), p) for p in (j.get("projects") or [])]
with cf.ThreadPoolExecutor(8) as ex:
    for d, fut in [(d, ex.submit(dev_projects, d)) for d in devs]:
        try:
            for s, p in fut.result():
                if s and "/" not in s:
                    dev_of[s] = d.get("name") or ""
                    if s not in slugs: slugs.append(s)
        except Exception: pass
# newest registrations by week (gives the community for launches)
launch_where = {}
try:
    pl = json.loads(get("/pulse.json"))
    for w in (pl.get("weeks") or [])[-12:] + (pl.get("weeks") or [])[:12]:
        try:
            wj = json.loads(get((w.get("url") or "").rstrip("/") + ".json"))
            for p in (wj.get("launches") or []) + (wj.get("projects") or []):
                s = re.sub(r"^/projects/|/$", "", p.get("url") or "")
                if s and p.get("where"): launch_where.setdefault(s, p["where"])
                if s and s not in slugs and "/" not in s: slugs.append(s)
        except Exception: pass
except Exception: pass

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
    c = comm.get(s) or pn_comm.get(str(pn), "") or launch_where.get(s, "")
    pct = g.get("completion")
    return [pn, p.get("entity") or s, s, c, g.get("status") or "", "" if pct is None else round(pct),
            (g.get("completion_date") or "")[:10], DEV_TAIL.sub("", g.get("developer") or dev_of.get(s, "")).strip(),
            round(sm.get("psf_median") or 0), sm.get("n") or 0, beds, (g.get("registration_date") or "")[:10], g.get("total_units") or 0,
            g.get("area_name") or parea.get(s, "")]

rows, fails = [], []
with cf.ThreadPoolExecutor(10) as ex:
    for s, fut in [(s, ex.submit(one, s)) for s in slugs]:
        try: rows.append(fut.result())
        except Exception as e: fails.append(f"{s}: {e}")
# a developer that builds almost only in one community (Nshama: Town Square) lends it to projects with no community on file
from collections import Counter
dc = {}
for r in rows:
    if r[3] and r[7]: dc.setdefault(r[7], Counter())[r[3]] += 1
for r in rows:
    if not r[3] and r[7] in dc:
        top, n = dc[r[7]].most_common(1)[0]
        if n >= 3 and n / sum(dc[r[7]].values()) >= 0.7: r[3] = top
# area from community for projects with no address on file, when the community sits in exactly one DLD area
c2a = {}
for a, v in areas.items():
    for c in v[0]: c2a.setdefault(c, []).append(a)
for r in rows:
    if not r[13] and len(c2a.get(r[3], [])) == 1: r[13] = c2a[r[3]][0]
rows.sort(key=lambda r: r[1].lower())
if len(rows) < 300:
    raise SystemExit(f"only {len(rows)} projects, keeping the old file; fails: {fails[:5]}")
json.dump({"updated": datetime.date.today().isoformat(), "through": idx.get("through"),
           "source": "Data Dubai (datadubai.ae), Dubai Land Department registrations, CC BY 4.0",
           "f": ["pn", "name", "slug", "community", "status", "pct", "end", "dev", "psf12", "n12", "beds", "reg", "units", "area"], "areas": areas, "p": rows},
          open(OUT, "w"), separators=(",", ":"), ensure_ascii=False)
print(f"{len(rows)} projects, {len(fails)} failed", fails[:5])
