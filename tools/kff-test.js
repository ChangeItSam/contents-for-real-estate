// Kids' Future Fund engine tests (blueprint §19). Run: node tools/kff-test.js
const K = require('../planner/kff-calc.js'); let n = 0, bad = 0;
const eq = (a, b, m, tol = 0.01) => { n++; if (Math.abs(a - b) > tol) { bad++; console.log('FAIL', m, a, '≠', b) } };
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m) } };
// inflation from the right base year
eq(K.futureCost(10000, 0.05, 2026, 2026), 10000, 'no growth same year');
eq(K.futureCost(10000, 0.05, 2026, 2028), 11025, 'two years 5%');
eq(K.futureCost(10000, 0.05, 2028, 2026), 10000, 'year before base not deflated');
// FV formula and zero-rate edge case
eq(K.fv(1000, 100, 0, 12), 2200, 'r=0: P+MN');
const r = K.monthlyRate(0.06); eq(K.fv(0, 100, 0.06, 12), 100 * ((Math.pow(1 + r, 12) - 1) / r), 'month-end annuity');
eq(K.fv(1000, 0, 0.06, 12), 1060, 'lump grows by annual rate', 0.001);
eq(K.fv(0, 0, 0.06, 0), 0, 'zero periods');
// required monthly (single target) reconciles with FV
const m = K.pmtFor(50000, 5000, 0.04, 120); eq(K.fv(5000, m, 0.04, 120), 50000, 'pmtFor reconciles', 0.05);
eq(K.pmtFor(1000, 5000, 0.04, 12), 0, 'already funded'); eq(K.pmtFor(1200, 0, 0, 12), 100, 'r=0 target');
// household with two children, termly + once costs, FX
const F = { cur: 'AED', inf: 0.05, fx: { GBP: { r: 4.66 } }, fund: { bal: 0, mo: 0, ret: 0 },
  kids: [ { id: 'a', name: 'A', act: 'p1', plans: [{ id: 'p1', stages: [
      { id: 's1', type: 'primary', y0: 2026, y1: 2027, costs: [{ id: 'c1', cat: 'tuition', amt: 10000, freq: 'term', base: 2026, inf: 0.05 }, { id: 'c2', cat: 'admission', amt: 3000, freq: 'once', base: 2026, inf: 0 }] },
      { id: 's2', type: 'uni', y0: 2028, y1: 2028, costs: [{ id: 'c3', cat: 'tuition', amt: 1000, cur: 'GBP', freq: 'year', base: 2026, inf: 0 }] } ] }] },
    { id: 'b', name: 'B', plans: [{ id: 'q', stages: [{ id: 's3', y0: 2027, y1: 2027, costs: [{ id: 'c4', amt: 5000, cur: 'USD', freq: 'year', base: 2027 }] }] }] } ] };
const ca = K.childCosts(F.kids[0], F); eq(ca.years[2026] / 100, 33000, 'termly ×3 + once in first year'); eq(ca.years[2027] / 100, 31500, '2027 inflated termly, once not repeated'); eq(ca.years[2028] / 100, 4660, 'GBP converted with dated rate');
const cb = K.childCosts(F.kids[1], F); ok(cb.warn.some(w => w.t === 'fx' && w.cur === 'USD') && !cb.years[2027], 'missing FX rate is excluded and warned, never guessed');
// ledger: zero contributions shows the shortfall instead of hiding it
const R0 = K.run(F, { year: 2026, noSolve: 1 }); eq(R0.rows[0].close, -33000, 'negative balance kept'); eq(R0.gap, 33000 + 31500 + 4660, 'gap = deepest point'); ok(R0.short.length === 3, 'every short year listed');
// required monthly covers every year
const nd = K.need(F, { year: 2026 }); const R1 = K.run(F, { year: 2026, monthly: nd, noSolve: 1 }); ok(R1.low >= 0, 'solved monthly keeps fund ≥ 0'); ok(K.run(F, { year: 2026, monthly: nd - 20, noSolve: 1 }).low < 0, 'solver is tight (10s rounding)');
// property cash flow: vacancy, costs, finance, ownership share, handover
const p = { id: 'x', rent: 85000, vac: 5, opex: 15900, fin: 7650, share: 100, mode: 'pct', pct: 50, growth: 0, start: '2027-01' };
const py = K.propYear(p, null, 2027, K.SCEN.base, 2026); eq(py.gross / 100, 85000, 'gross'); eq(py.vac / 100, 4250, 'vacancy 5%'); eq(py.noi / 100, 64850, 'NOI'); eq(py.cash / 100, 57200, 'cash after finance'); eq(K.allocOf(p, py) / 100, 28600, '50% of positive cash');
eq(K.propYear(p, null, 2026, K.SCEN.base, 2026).gross, 0, 'no rent before handover/start');
const half = K.propYear(Object.assign({}, p, { share: 50 }), null, 2027, K.SCEN.base, 2026); eq(half.cash / 100, 28600, 'owner share applied once');
const neg = K.propYear(Object.assign({}, p, { fin: 90000 }), null, 2027, K.SCEN.base, 2026); ok(neg.cash < 0 && K.allocOf(p, neg) === 0, 'deficit gives zero allocation');
eq(K.allocOf(Object.assign({}, p, { mode: 'fix', fix: 99999 }), py) / 100, 57200, 'fixed amount capped at available cash');
ok(K.overCap({ pct: 60, other: 50 }) && !K.overCap({ pct: 50, other: 50 }), 'allocations past 100% are flagged');
// property cash reaches the fund, split between children, never double counted
const F2 = JSON.parse(JSON.stringify(F)); F2.fx.USD = { r: 3.6725 }; F2.props = [Object.assign({}, p, { kids: { a: 60, b: 40 } })];
const H = K.run(F2, { year: 2026, noSolve: 1 }), A = K.run(F2, { year: 2026, kid: 'a', noSolve: 1 }), B = K.run(F2, { year: 2026, kid: 'b', noSolve: 1 });
eq(H.prop, 28600 * 2, 'household gets 2027+2028 allocation once'); eq(A.prop, 17160 * 2, 'child A 60% of 2027+2028'); eq(B.prop, 11440, 'child B 40% of 2027 only (plan ends)'); ok(A.prop + B.prop <= H.prop, 'children never get more than the household');
// scenarios: careful never looks better than base
const sb = K.run(F2, { year: 2026, noSolve: 1 }), scf = K.run(F2, { year: 2026, scen: 'careful', noSolve: 1 }); ok(scf.gap >= sb.gap, 'careful gap ≥ base gap');
// identical inputs → identical outputs
ok(JSON.stringify(K.run(F2, { year: 2026 })) === JSON.stringify(K.run(F2, { year: 2026 })), 'deterministic');
// calendar: termly fees fall in Sep, Jan, Apr of the right calendar years
const cal = K.calendar(F, '2026-09', 12); ok(cal.filter(x => x.item === 'c1').map(x => x.ym).join() === '2026-09,2027-01,2027-04', 'term dates');
console.log(n - bad + '/' + n + ' passed'); process.exit(bad ? 1 : 0);
