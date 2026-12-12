const test = require('node:test'); const assert = require('node:assert');
const L = require('../landlord-engine.js');

test('stage follows the existing record until the owner sets one', () => {
  assert.equal(L.stageOf({ kind: 'off' }), 'off');
  assert.equal(L.stageOf({ kind: 'rent', rent: { a: 80000, end: '2099-01-01' } }), 'leased');
  assert.equal(L.stageOf({ kind: 'rent', rent: { a: 80000, end: '2001-01-01' } }), 'vacant');
  assert.equal(L.stageOf({ kind: 'live' }), 'live');
});
test('changing stage keeps an audit history and refuses unknown stages', () => {
  const a = { kind: 'off' };
  assert.ok(L.setStage(a, 'notice', 'Letter from developer'));
  assert.ok(L.setStage(a, 'snag'));
  assert.equal(L.setStage(a, 'snag'), false);
  assert.equal(L.setStage(a, 'nonsense'), false);
  assert.deepEqual(a.lc.hist.map(h => [h.from, h.to]), [['off', 'notice'], ['notice', 'snag']]);
  assert.equal(a.lc.hist[0].note, 'Letter from developer');
});
test('an estimated completion date never marks handover done', () => {
  const a = { kind: 'off', est: { ho: '2020-01-01' } };
  assert.equal(L.stageOf(a), 'off');
  assert.equal(L.hoProgress(a).pct, 0);
});
test('defects: reopen, late and critical', () => {
  const a = { hov: { d: [{ id: 'd1', what: 'Leak', sev: 'critical', st: 'open', due: '2026-12-01' }, { id: 'd2', what: 'Scratch', sev: 'minor', st: 'open', due: '2027-01-01' }] } };
  assert.equal(L.defectsLate(a, '2026-12-12').length, 1);
  L.defectMove(a.hov.d[0], 'ok'); assert.equal(L.defectsOpen(a).length, 1);
  L.defectMove(a.hov.d[0], 'reopen'); assert.equal(L.defectsOpen(a).length, 2); assert.equal(a.hov.d[0].hist.length, 2);
  assert.equal(L.defectMove(a.hov.d[0], 'bogus'), false);
});
test('NOI excludes capex and tenant-paid costs; yields on three bases', () => {
  const a = { kind: 'rent', op: 1000000, v: 1200000, rent: { a: 80000, ch: 4, st: '2026-01-01', end: '2027-01-01', got: { 0: '2026-01-02', 1: '2026-04-01' } },
    mx: [{ c: 'sc', v: 12000, d: '2026-03-01', by: 'me' }, { c: 'fix', v: 1500.55, d: '2026-05-01', by: 'me' }, { c: 'fix', v: 900, d: '2026-06-01', by: 'ten' }, { c: 'capex', v: 20000, d: '2026-07-01', by: 'me' }] };
  const f = L.finance(a, '2026');
  assert.equal(f.rentAnnual, 80000); assert.equal(f.collected, 40000); assert.equal(f.dueThisYear, 80000); assert.equal(f.collectRate, 50);
  assert.equal(f.opex, 13500.55); assert.equal(f.capex, 20000); assert.equal(f.noi, 66499.45);
  assert.equal(f.gross.purchase, 8); assert.equal(f.gross.value, 6.67); assert.equal(f.gross.allIn, 7.69);
  assert.equal(f.net.purchase, 6.65); assert.equal(f.gain, 200000);
});
test('service charge estimate is used and flagged only when none was recorded', () => {
  const a = { kind: 'rent', op: 1000000, v: 1000000, rent: { a: 60000, ch: 1, st: '2026-01-01', end: '2027-01-01' } };
  const f = L.finance(a, '2026', { sc: 10000 }); assert.equal(f.opex, 10000); assert.equal(f.opexEstimated, true); assert.equal(f.noi, 50000);
});
test('occupancy by rentable days, after handover only', () => {
  const a = { kind: 'rent', hoAt: '2026-03-01', rent: { a: 60000, st: '2026-06-01', end: '2027-06-01' } };
  const o = L.occupancy(a, '2026-06-30');
  assert.equal(o.of, 122); assert.equal(o.days, 30); assert.equal(o.pct, 25);
  assert.equal(L.occupancy({ kind: 'off' }), null);
});
test('urgent actions are ranked, upcoming payments signed (out negative, rent positive)', () => {
  const a = { n: 'Unit A', kind: 'rent', rent: { a: 60000, ch: 2, st: '2026-06-01', end: '2026-12-31', got: {} }, hov: { d: [{ sev: 'critical', st: 'open' }] } };
  const b = { n: 'Unit B', kind: 'off' };
  const u = L.urgent([a, b], '2026-12-12', { overdue: x => x === b ? [{ v: 50000 }] : [] });
  assert.equal(u[0].lvl, 3); assert.ok(u.some(x => /rent not received/.test(x.t))); assert.ok(u.some(x => /lease ends in 19 days/.test(x.t))); assert.ok(u.some(x => /developer payment overdue/.test(x.t)));
  const up = L.upcoming([a, b], '2026-12-01', 60, { rowsOf: x => x === b ? [{ d: '2026-12-20', v: 25000, n: '10% instalment' }] : [] });
  assert.deepEqual(up.map(x => x.v), [-25000]);
});
