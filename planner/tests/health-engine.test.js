// node --test planner/tests/  (synthetic profiles only)
const test = require('node:test'), assert = require('node:assert');
const E = require('../health-engine.js');
const base = { sex: 'm', age: 38, ht: 175, wt: 88, job: 'desk', wpw: 1, goal: 'lose', twt: 78, now: ['none'], parq: ['none'], cond: ['none'], ed: 'no' };

test('units convert both ways', () => {
  assert.equal(E.U.lbToKg(200), 90.7); assert.equal(E.U.kgToLb(90.7), 200);
  assert.equal(E.U.ftInToCm(5, 9), 175); assert.deepEqual(E.U.cmToFtIn(175), [5, 9]);
});
test('Mifflin-St Jeor BMR and BMI', () => {
  const b = E.baseline(base);
  assert.equal(b.bmr, Math.round(10 * 88 + 6.25 * 175 - 5 * 38 + 5)); // 1789
  assert.equal(b.bmi.toFixed(1), '28.7');
  const f = E.baseline({ ...base, sex: 'f' }); assert.equal(f.bmr, b.bmr - 166);
});
test('weight-loss calories never go under the floor', () => {
  const b = E.baseline({ ...base, sex: 'f', wt: 50, ht: 150, age: 60, twt: 48 });
  assert.ok(b.kcal >= 1200);
});
test('standard profile is standard', () => { assert.equal(E.safety(base).cls, 'standard') });
test('urgent symptoms suspend the plan', () => {
  const s = E.safety({ ...base, now: ['chest'] }); assert.equal(s.cls, 'urgent'); assert.ok(s.block.plan);
});
test('PAR-Q heart answers need professional assessment and block intensity', () => {
  const s = E.safety({ ...base, parq: ['cpact'] }); assert.equal(s.cls, 'assess'); assert.ok(s.block.intensity);
  assert.equal(E.safety({ ...base, parq: ['joint'] }).cls, 'modified');
});
test('pregnancy and eating-disorder risk block the calorie deficit', () => {
  for (const a of [{ ...base, sex: 'f', cond: ['preg'] }, { ...base, ed: 'yes' }, { ...base, ed: 'skip' }]) {
    const s = E.safety(a); assert.equal(s.cls, 'assess'); assert.ok(s.block.deficit);
    const b = E.baseline(a, s); assert.ok(b.kcal >= b.tdee - 10, 'no deficit');
    assert.equal(E.validateGoal(a, s).ok, false);
  }
});
test('under 18 gets no adult weight plan', () => { const s = E.safety({ ...base, age: 16 }); assert.ok(s.block.deficit && s.block.weightGoal) });
test('missing body data blocks calculations', () => { const a = { ...base }; delete a.wt; assert.equal(E.baseline(a), null) });
test('unsafe low target is raised to BMI 18.5', () => {
  const g = E.validateGoal({ ...base, twt: 50 }); assert.equal(g.target, 56.7); assert.ok(g.msgs[0].includes('18.5'));
});
test('too-fast requested date is replaced by a safe date', () => {
  const g = E.validateGoal({ ...base, byM: 1 }, null, '2026-12-11'); assert.equal(g.weeks, 20); assert.equal(g.by, '2027-04-30'); assert.ok(g.msgs.some(m => m.includes('faster than is safe')));
  const g2 = E.validateGoal({ ...base, byM: 12 }, null, '2026-12-11'); assert.equal(g2.by, g2.reqBy);
});
test('milestones end at the target', () => { const g = E.validateGoal(base, null, '2026-12-11'); const m = E.milestones(base, g, '2026-12-11'); assert.equal(m[m.length - 1].kg, 78); assert.ok(m[0].kg < 88) });
test('weekly review: pain holds progression, low adherence simplifies, plateau needs 3 weeks', () => {
  const end = '2026-12-20', log = {}, wl = [];
  for (let i = 0; i < 14; i++) { const d = E.addD(end, -i); log[d] = { steps: 9000, water: 10, ml: [0], wdone: 1, ci: { en: 4, pain: i < 2 ? 1 : 0 } }; wl.push([d, 88]) }
  const ctx = { end, planDays: [1, 3, 5], stepT: 8000, glasses: 10, goal: 'lose', rate: 0.5, S: E.safety(base) };
  assert.equal(E.review({ log, wl }, ctx).status, 'hold');
  for (const d in log) log[d].ci.pain = 0;
  assert.equal(E.review({ log, wl }, ctx).status, 'watch');
  assert.equal(E.review({ log, wl }, { ...ctx, stall: 2 }).status, 'adjust');
  assert.equal(E.review({ log, wl }, { ...ctx, stall: 2 }).prop.type, 'steps'); // never an automatic calorie cut
  const low = {}; for (const d in log) low[d] = {};
  assert.equal(E.review({ log: low, wl }, ctx).status, 'simplify');
  assert.equal(E.review({ log, wl }, { ...ctx, S: E.safety({ ...base, parq: ['heart'] }) }).status, 'paused');
});
test('strength progression stops on pain', () => { assert.equal(E.progress({ rpe: 6, pain: 1 }).act, 'hold'); assert.equal(E.progress({ rpe: 6 }).act, 'up') });
test('quiet hours across midnight', () => { const q = { on: 1, from: '22:00', to: '07:00' }; assert.ok(E.quiet('23:30', q)); assert.ok(E.quiet('06:00', q)); assert.ok(!E.quiet('12:00', q)) });
