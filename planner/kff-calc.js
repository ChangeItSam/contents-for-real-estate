/* KFC — Kids' Future Fund calculation engine (Sam, 24 Dec 2026; blueprint "Kids' Future Fund 2.0" §8–10).
   Pure functions, no screen code, tested in node (tools/kff-test.js). One place for every formula:
   the screens only show what this file returns.
   Conventions (documented so results can be checked by hand):
   - Years are academic years: costs of year Y (Sep Y → Jun Y+1) are taken from the fund at the start of year Y.
   - Inflation: future cost = base × (1 + rate)^(year − base year), per cost item.
   - Savings: month-end contributions; monthly rate = (1 + annual)^(1/12) − 1; FV = P(1+r)^N + M((1+r)^N − 1)/r (r = 0 → P + MN).
   - Ledger per year: opening − withdrawals (start of year) → grows 12 months with month-end contributions → + lump sums + property cash.
     Balances may go negative: shortfalls are shown, never hidden.
   - Property: gross rent − vacancy = collected; − operating costs = NOI; − finance = cash after finance. Owner share applied once.
     Only positive cash is allocated; rent only from the year it starts (handover / lease start). Appreciation is never cash.
   - Money is added in fils (integers) to avoid floating-point drift. */
(function (root) {
  var VERSION = 'KF-1.0 (2026-12-24)';
  var fils = function (v) { return Math.round((+v || 0) * 100) }, aed = function (f) { return Math.round(f) / 100 };
  var PER = { year: 1, term: 3, month: 12, once: 1 };
  var STAGES = [['nursery', '🍼', 'Nursery'], ['kg', '🧸', 'Kindergarten'], ['primary', '📗', 'Primary'], ['secondary', '📘', 'Secondary'], ['uni', '🎓', 'University'], ['post', '🎓', 'Postgraduate'], ['custom', '✏️', 'Other']];
  var CATS = [['tuition', 'Tuition'], ['admission', 'Admission / registration'], ['exam', 'Exam fees'], ['transport', 'Transport'], ['books', 'Books & uniforms'], ['devices', 'Devices'], ['meals', 'Meals'], ['activities', 'Activities'], ['accom', 'Accommodation'], ['living', 'Living costs'], ['flights', 'Flights'], ['visa', 'Insurance / visa'], ['other', 'Other']];
  // scenario presets (blueprint §9): changes applied on top of the member's own numbers
  var SCEN = {
    careful: { n: 'Careful', infAdd: 0.02, retMode: 'zero', contribMul: 0.9, vacAdd: 0.10, opexMul: 1.15, rentGrowthAdd: -1, fxAdd: 0.03 },
    base: { n: 'Base', infAdd: 0, retMode: 'own', contribMul: 1, vacAdd: 0, opexMul: 1, rentGrowthAdd: 0, fxAdd: 0 },
    hopeful: { n: 'Hopeful', infAdd: -0.01, retMode: 'plus1', contribMul: 1, vacAdd: -0.03, opexMul: 1, rentGrowthAdd: 0.01, fxAdd: 0 }
  };

  function futureCost(base, rate, baseYear, year) { var n = Math.max(0, (+year || 0) - (+baseYear || 0)); return (+base || 0) * Math.pow(1 + (+rate || 0), n) }
  function monthlyRate(annual) { return Math.pow(1 + (+annual || 0), 1 / 12) - 1 }
  function fv(P, M, annual, months) { var r = monthlyRate(annual), N = +months || 0; P = +P || 0; M = +M || 0; if (!r) return P + M * N; var g = Math.pow(1 + r, N); return P * g + M * (g - 1) / r }
  // single target: monthly amount so that FV(P, M) reaches `target` in `months`
  function pmtFor(target, P, annual, months) { var r = monthlyRate(annual), N = +months || 0; if (N <= 0) return Math.max(0, (+target || 0) - (+P || 0)); var g = r ? Math.pow(1 + r, N) : 1, need = (+target || 0) - (+P || 0) * g; if (need <= 0) return 0; return r ? need * r / (g - 1) : need / N }

  // exchange rate to plan currency; missing → null (never guessed)
  function rate(fx, cur, planCur, add) { if (!cur || cur === planCur) return 1; var r = fx && fx[cur] && +fx[cur].r; return r > 0 ? r * (1 + (add || 0)) : null }

  // active pathway of a child
  function plan(kid) { var P = (kid && kid.plans) || []; return P.filter(function (p) { return p.id === kid.act })[0] || P[0] || null }

  // year-by-year costs of one child, in plan currency (fils). Returns { years: {Y: fils}, items: [...], warn: [...] }
  function childCosts(kid, F, sc) {
    sc = sc || SCEN.base; var out = { years: {}, items: [], warn: [] }, P = plan(kid), pc = F.cur || 'AED';
    if (!P) return out;
    (P.stages || []).forEach(function (s) {
      var y0 = +s.y0, y1 = +s.y1; if (!y0 || !y1 || y1 < y0) { out.warn.push({ t: 'years', s: s.id }); return }
      (s.costs || []).forEach(function (c) {
        var fr = rate(F.fx, c.cur || pc, pc, sc.fxAdd); if (fr == null) { out.warn.push({ t: 'fx', cur: c.cur, c: c.id }); return }
        var per = PER[c.freq] || 1, inf = (c.inf == null || c.inf === '' ? (F.inf != null ? +F.inf : 0.05) : +c.inf) + (sc.infAdd || 0);
        for (var y = y0; y <= (c.freq === 'once' ? y0 : y1); y++) {
          var v = fils(futureCost(+c.amt * per, inf, +c.base || y0, y) * fr);
          out.years[y] = (out.years[y] || 0) + v; out.items.push({ y: y, c: c.id, s: s.id, cat: c.cat, v: v, today: fils(+c.amt * per * fr) });
        }
      });
    });
    return out;
  }

  // one linked property, one year (blueprint §7.6). p = link record; a = the Portfolio asset (source of truth, read only)
  function propYear(p, a, y, sc, asOfYear) {
    sc = sc || SCEN.base; var sh = Math.max(0, Math.min(100, p.share == null ? 100 : +p.share)) / 100;
    var start = +String(p.start || '').slice(0, 4) || 0, live = !start || y >= start;
    var g = Math.max(-0.5, (+p.growth || 0) + (sc.rentGrowthAdd === -1 ? -(+p.growth || 0) : (sc.rentGrowthAdd || 0)));
    var gross = live ? fils((+p.rent || 0) * Math.pow(1 + g, Math.max(0, y - (asOfYear || y)))) : 0;
    var vac = Math.max(0, Math.min(1, (+p.vac || 0) / 100 + (sc.vacAdd || 0))), vacF = Math.round(gross * vac), coll = gross - vacF;
    var opex = live ? Math.round(fils(p.opex) * (sc.opexMul || 1)) : 0, noi = coll - opex, fin = fils(p.fin), cash = noi - fin;
    var mine = function (v) { return Math.round(v * sh) };
    return { y: y, live: live, gross: mine(gross), vac: mine(vacF), coll: mine(coll), opex: mine(opex), noi: mine(noi), fin: mine(fin), cash: mine(cash) };
  }
  // amount given to education that year, before splitting by child; never more than the cash available, never from a deficit
  function allocOf(p, py) { if (py.cash <= 0) return 0; if (p.mode === 'fix') return Math.min(py.cash, fils(p.fix)); return Math.round(py.cash * Math.max(0, Math.min(100, +p.pct || 0)) / 100) }
  // share of one property's cash already promised to other goals + this one (cap 100%)
  function overCap(p) { return p.mode !== 'fix' && (+p.pct || 0) + (+p.other || 0) > 100 }

  // full plan: per-year ledger for the household or one child (kidId)
  function run(F, opts) {
    opts = opts || {}; var sc = SCEN[opts.scen || 'base'] || SCEN.base, kids = (F.kids || []).filter(function (k) { return !opts.kid || k.id === opts.kid });
    var nowY = opts.year || new Date().getFullYear(), costs = {}, warn = [], cost0 = 0, byKid = {};
    kids.forEach(function (k) { var c = childCosts(k, F, sc); byKid[k.id] = c; warn = warn.concat(c.warn); Object.keys(c.years).forEach(function (y) { costs[y] = (costs[y] || 0) + c.years[y] }) });
    var allCost = 0; Object.keys(costs).forEach(function (y) { allCost += costs[y] });
    // share of household-level money that belongs to this child (by projected cost), when run for one child
    var tot = 0; if (opts.kid) { var all = run(F, { scen: opts.scen, year: nowY, noShare: 1 }); tot = all.total } var share = opts.kid ? (tot ? allCost / tot : 0) : 1;
    var fund = F.fund || {}, ret = sc.retMode === 'zero' ? 0 : (+fund.ret || 0) / 100 + (sc.retMode === 'plus1' && +fund.ret ? 0.01 : 0);
    var M0 = opts.monthly != null ? opts.monthly : (+fund.mo || 0) * (sc.contribMul || 1) * share, esc = (+fund.esc || 0) / 100;
    var ys = Object.keys(costs).map(Number), y1 = ys.length ? Math.max.apply(null, ys) : nowY, rows = [], bal = fils((+fund.bal || 0) * share), low = bal, lowY = nowY, propT = 0, contT = 0, grT = 0;
    var props = (F.props || []).map(function (p) { return { p: p, a: (opts.assets || {})[p.id] || null } });
    for (var y = nowY; y <= y1; y++) {
      var open = bal, wd = costs[y] || 0; bal -= wd;
      var M = fils(M0 * Math.pow(1 + esc, y - nowY)), gr = fils(fv(aed(bal), aed(M), ret, 12)) - bal - M * 12;
      var pc = 0; props.forEach(function (o) {
        var py = propYear(o.p, o.a, y, sc, nowY), al = allocOf(o.p, py), ks = o.p.kids || {}, kshare = opts.kid ? (ks[opts.kid] != null ? +ks[opts.kid] / 100 : (F.kids || []).length ? 1 / F.kids.length : 0) : 1;
        pc += Math.round(al * kshare);
      });
      var lump = 0; ((fund.lumps) || []).forEach(function (l) { if (+String(l.d || '').slice(0, 4) === y && (!opts.kid || !l.kid || l.kid === opts.kid)) lump += fils(l.amt) * (opts.kid && !l.kid ? share : 1) });
      bal = bal + M * 12 + gr + pc + lump; propT += pc; contT += M * 12 + lump; grT += gr;
      if (bal < low) { low = bal; lowY = y }
      rows.push({ y: y, open: aed(open), out: aed(wd), contrib: aed(M * 12 + lump), prop: aed(pc), growth: aed(gr), close: aed(bal) });
    }
    var res = { version: VERSION, scen: opts.scen || 'base', cur: F.cur || 'AED', rows: rows, total: allCost, totalA: aed(allCost), prop: aed(propT), contrib: aed(contT), growth: aed(grT), end: aed(bal), low: aed(low), lowY: lowY, gap: low < 0 ? aed(-low) : 0, short: rows.filter(function (r) { return r.close < 0 }).map(function (r) { return r.y }), warn: warn, byKid: byKid, share: share, monthly: aed(fils(M0)) };
    if (!opts.noShare && !opts.noSolve) res.need = need(F, opts);
    return res;
  }
  // monthly amount (today, before yearly increase) that keeps the fund at or above zero every year (bisection)
  function need(F, opts) {
    var o = {}; for (var k in opts) o[k] = opts[k]; o.noSolve = 1;
    var ok = function (m) { o.monthly = m; return run(F, o).low >= 0 };
    if (ok(0)) return 0; var lo = 0, hi = 1000; while (!ok(hi) && hi < 1e8) hi *= 2; if (hi >= 1e8) return null;
    for (var i = 0; i < 50; i++) { var mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid }
    return Math.ceil(hi / 10) * 10;
  }

  // education payment calendar (blueprint §7.7): next `months` months of expected payments
  var DUE = { term: ['09', '01', '04'], year: ['09'], once: ['09'] };
  function calendar(F, from, months, sc) {
    var f = from || new Date().toISOString().slice(0, 7), end = (function () { var d = new Date(+f.slice(0, 4), +f.slice(5, 7) - 1 + (months || 12), 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) })(), out = [];
    (F.kids || []).forEach(function (k) {
      var c = childCosts(k, F, SCEN[sc || 'base']), cat = {};
      c.items.forEach(function (it) {
        var item = null; ((plan(k) || {}).stages || []).forEach(function (s) { (s.costs || []).forEach(function (x) { if (x.id === it.c) item = x }) });
        if (!item) return; var fr = item.freq || 'year', per = PER[fr] || 1, mm = fr === 'month' ? ['09', '10', '11', '12', '01', '02', '03', '04', '05', '06', '07', '08'] : (item.due && item.due.length ? item.due : DUE[fr]);
        mm.forEach(function (m) { var ym = (+m >= 8 ? it.y : it.y + 1) + '-' + m; if (ym < f || ym >= end) return; var key = k.id + '|' + item.id + '|' + ym;
          out.push({ ym: ym, kid: k.id, item: item.id, cat: item.cat, v: aed(Math.round(it.v / (fr === 'term' ? 3 : fr === 'month' ? 12 : 1))), key: key, paid: (F.paid || {})[key] || null }) });
      });
    });
    return out.sort(function (a, b) { return a.ym < b.ym ? -1 : a.ym > b.ym ? 1 : 0 });
  }

  // plain-language reasons, built only from engine numbers (blueprint §7.8: every number traces to a calculation)
  function explain(F, base, careful, hope) {
    var L = [], fmt = function (n) { return Math.round(n).toLocaleString('en-US') }, c = F.cur || 'AED';
    if (!base.totalA) return ['Add a child and their school costs to see the plan.'];
    if (base.gap > 0) L.push('In the base plan the fund runs ' + c + ' ' + fmt(base.gap) + ' short at its lowest point, in ' + base.lowY + '.');
    else L.push('In the base plan the fund stays above zero every year and ends with ' + c + ' ' + fmt(base.end) + '.');
    if (base.need != null && base.need > (+((F.fund || {}).mo) || 0)) L.push('Saving ' + c + ' ' + fmt(base.need) + ' a month (now ' + c + ' ' + fmt(+(F.fund || {}).mo || 0) + ') covers every year.');
    if (base.prop) L.push('Property cash adds ' + c + ' ' + fmt(base.prop) + ' over the plan (net, after costs and finance).');
    if (careful && careful.gap > base.gap) L.push('If fees grow 2 points faster, savings earn nothing and rent is weaker, the gap grows to ' + c + ' ' + fmt(careful.gap) + '.');
    if (hope && hope.gap < base.gap) L.push('With better assumptions it is ' + (hope.gap ? c + ' ' + fmt(hope.gap) : 'fully covered') + '. That is illustrative, not a promise.');
    if (base.warn.some(function (w) { return w.t === 'fx' })) L.push('Some costs are in a currency with no exchange rate yet, so they are left out. Add the rate in Costs.');
    return L;
  }

  var api = { VERSION: VERSION, STAGES: STAGES, CATS: CATS, SCEN: SCEN, PER: PER, futureCost: futureCost, monthlyRate: monthlyRate, fv: fv, pmtFor: pmtFor, plan: plan, childCosts: childCosts, propYear: propYear, allocOf: allocOf, overCap: overCap, run: run, need: need, calendar: calendar, explain: explain };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KFC = api;
})(this);
