"""Gold spot price in AED per gram (24K, 22K, 21K, 18K) for the planner's gold assets.
Output: checklist/data/gold_price.json. AED is pegged at 3.6725 per USD."""
import json, urllib.request, datetime
OZ, AED = 31.1034768, 3.6725
def get(u):
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (samsuryarealty gold refresh)"})
    with urllib.request.urlopen(req, timeout=30) as r: return json.loads(r.read())
usd, src, errs = None, "", []
for name, url, pick in [
    ("gold-api.com", "https://api.gold-api.com/price/XAU", lambda j: j["price"]),
    ("Yahoo Finance (COMEX gold)", "https://query1.finance.yahoo.com/v8/finance/chart/GC=F?range=1d&interval=1h", lambda j: j["chart"]["result"][0]["meta"]["regularMarketPrice"]),
]:
    try:
        v = float(pick(get(url)))
        if 500 < v < 20000: usd, src = v, name; break
    except Exception as e: errs.append(f"{name}: {e}")
if not usd: raise SystemExit("no gold price: " + "; ".join(errs))
g24 = usd / OZ * AED
json.dump({"updated": datetime.datetime.utcnow().isoformat(timespec="minutes") + "Z", "source": src, "usd_oz": round(usd, 2),
           "aed_g": {k: round(g24 * p, 2) for k, p in (("24", 1), ("22", 22 / 24), ("21", 21 / 24), ("18", 18 / 24))}},
          open("checklist/data/gold_price.json", "w"), indent=1)
print(open("checklist/data/gold_price.json").read())

# currency rates for assets held abroad (e.g. land in Nepal): how many NPR / INR one AED buys
try:
    fx = get("https://open.er-api.com/v6/latest/AED")["rates"]
    if 20 < fx["NPR"] < 80:
        json.dump({"updated": datetime.datetime.utcnow().isoformat(timespec="minutes") + "Z", "source": "open.er-api.com",
                   "npr_per_aed": round(fx["NPR"], 4), "inr_per_aed": round(fx["INR"], 4),
                   "per_aed": {c: round(fx[c], 6) for c in ("USD", "EUR", "GBP", "INR", "NPR", "SAR", "CNY", "SGD") if c in fx}}, open("checklist/data/fx.json", "w"), indent=1)
        print(open("checklist/data/fx.json").read())
except Exception as e:
    print("fx failed:", e)

# top cryptocurrencies in AED (backup for the planner when the browser can't reach CoinGecko)
try:
    rows = get("https://api.coingecko.com/api/v3/coins/markets?vs_currency=aed&order=market_cap_desc&per_page=150&page=1")
    json.dump({"updated": datetime.datetime.utcnow().isoformat(timespec="minutes") + "Z", "source": "CoinGecko",
               "c": [[r["id"], r["symbol"].upper(), r["name"], r["current_price"], round(r.get("price_change_percentage_24h") or 0, 2)] for r in rows if r.get("current_price")]},
              open("checklist/data/crypto_price.json", "w"), separators=(",", ":"))
    print("crypto", len(rows))
except Exception as e:
    print("crypto failed:", e)
