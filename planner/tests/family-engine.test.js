const test = require('node:test'); const assert = require('node:assert');
const F = require('../family-engine.js');

test('yearly birthday: next occurrence this year or next', () => {
  assert.equal(F.nextOcc({ date: '1986-12-20', rep: 'y' }, '2026-12-11'), '2026-12-20');
  assert.equal(F.nextOcc({ date: '1986-03-05', rep: 'y' }, '2026-12-11'), '2027-03-05');
  assert.equal(F.nextOcc({ date: '12-11', rep: 'y' }, '2026-12-11'), '2026-12-11');
});
test('29 Feb birthdays follow the member choice in non-leap years', () => {
  assert.equal(F.nextOcc({ date: '2000-02-29', rep: 'y' }, '2027-01-01'), '2027-02-28');
  assert.equal(F.nextOcc({ date: '2000-02-29', rep: 'y' }, '2027-01-01', 'mar1'), '2027-03-01');
  assert.equal(F.nextOcc({ date: '2000-02-29', rep: 'y' }, '2028-01-01', 'mar1'), '2028-02-29');
});
test('one-off dates in the past are not repeated', () => {
  assert.equal(F.nextOcc({ date: '2026-01-01' }, '2026-12-11'), null);
  assert.equal(F.nextOcc({ date: '2027-01-01' }, '2026-12-11'), '2027-01-01');
});
test('a yearly date that starts in the future starts then', () => {
  assert.equal(F.nextOcc({ date: '2028-06-01', rep: 'y' }, '2026-12-11'), '2028-06-01');
});
test('turns N and ordinals', () => {
  assert.equal(F.nth({ date: '1986-12-20', rep: 'y' }, '2026-12-20'), 40);
  assert.equal(F.ord(1), '1st'); assert.equal(F.ord(12), '12th'); assert.equal(F.ord(22), '22nd'); assert.equal(F.ord(103), '103rd');
});
test('reminders use lead days and skip days already past', () => {
  const r = F.reminders({ date: '2010-12-20', rep: 'y', lead: [30, 7, 1, 0] }, '2026-12-11', 400);
  assert.deepEqual(r.slice(0, 3).map(x => [x[0], x[1]]), [['2026-12-13', 7], ['2026-12-19', 1], ['2026-12-20', 0]]);
  assert.ok(r.some(x => x[0] === '2027-11-20' && x[1] === 30));   // next year's 30-day reminder is inside 400 days
});
test('monthly savings = remaining / months left (spec example)', () => {
  assert.equal(F.perMonth(30000, 6000, '2026-12-11', '2027-12-11'), 2000);
  assert.equal(F.months('2026-12-11', '2027-12-11'), 12);
});
test('feasibility against budget and free hours', () => {
  const f = F.feas([{ month: 500, hpw: 1 }, { month: 1000, hpw: 2 }], { bud: 2000, hfree: 3 });
  assert.equal(f.cost, 1500); assert.equal(f.money, 'ok'); assert.equal(f.time, 'tight');
  assert.equal(F.feasOne({ month: 1500 }, { bud: 2000 }).k, 'over');
  assert.equal(F.feasOne({ month: 0 }, { bud: 0 }).k, 'ok');
});
test('suggestions never assume a partner or children', () => {
  const s = F.suggest({ status: 'single' }, [], '2026-12-11');
  assert.ok(!s.some(g => g.id === 'date_night' || /^kid_/.test(g.id)));
});
test('suggestions follow the answers and people, with every field', () => {
  const ppl = [{ id: 'p1', name: 'Shanti', rel: 'spouse' }, { id: 'p2', name: 'Aarav', rel: 'child' }, { id: 'p3', name: 'Mum', rel: 'parent' }];
  const s = F.suggest({ status: 'married', sup: ['calls', 'bring'], asp: ['travel', 'home'], hnow: 5, hwant: 10, bud: 6000, trav: 15000 }, ppl, '2026-12-11');
  const ids = s.map(g => g.id);
  ['date_night', 'kid_p2', 'call_parents', 'parents_visit', 'family_trip', 'family_hours', 'dream_home'].forEach(id => assert.ok(ids.includes(id), id));
  s.forEach(g => ['title', 'why', 'cat', 'people', 'pri', 'by', 'cost', 'month', 'hpw', 'res', 'ms', 'acts', 'crit', 'measure', 'deps', 'review'].forEach(k => assert.ok(k in g, g.id + ' ' + k)));
  assert.match(s.find(g => g.id === 'date_night').title, /Shanti/);
  assert.equal(s[0].pri, 'high');
});
test('rejected suggestions stay out when regenerating', () => {
  const s = F.suggest({ status: 'married' }, [], '2026-12-11', { date_night: 1 });
  assert.ok(!s.some(g => g.id === 'date_night'));
});
test('gift ideas respect budget, dislikes and what was already given', () => {
  const p = { name: 'Shanti', rel: 'spouse', hob: 'cooking, music', gdis: 'perfume', gifts: [{ t: 'x', got: '2026-01-01', k: 'dinner' }] };
  const g = F.gifts(p, 'ann', 500, 30);
  assert.ok(g.length > 3); assert.ok(g.every(x => x.lo <= 500)); assert.ok(!g.some(x => x.k === 'perfume')); assert.ok(!g.some(x => x.k === 'dinner'));
  assert.ok(['course', 'concert', 'cook'].includes(g[0].k), g[0].k);
});
test('a zero budget still gives meaningful free ideas', () => {
  const g = F.gifts({ name: 'Mum', rel: 'parent' }, 'bd', 0, 10);
  assert.ok(g.length >= 3); assert.ok(g.every(x => x.lo === 0));
});
test('children and pets get suitable ideas only', () => {
  assert.ok(F.gifts({ rel: 'pet' }, '', 300, 10).every(x => x.k === 'petgift'));
  assert.ok(!F.gifts({ rel: 'child' }, '', 5000, 50).some(x => ['jewel', 'perfume', 'spa', 'trip'].includes(x.k)));
});
test('activity due dates follow the chosen frequency', () => {
  assert.equal(F.actDue({ freq: 'w', log: ['2026-12-05'] }, '2026-12-11'), '2026-12-12');
  assert.equal(F.actDue({ freq: 'm', log: [] }, '2026-12-11'), '2026-12-11');
});
test('balance: weighted average and focus areas', () => {
  const b = F.balance({ family: 8, health: 4, wealth: 6 }, { health: 3, family: 2, wealth: 1 });
  assert.equal(b.avg, 5.7); assert.equal(b.focus[0][0], 'health');
});
test('Money link: free cash from income and expenses', () => {
  assert.deepEqual(F.freeCash({ inc: [{ v: 20000 }], exp: [{ v: 12000 }, { v: 3000 }] }), { inc: 20000, exp: 15000, free: 5000 });
  assert.equal(F.freeCash({}), null);
});
test('trip checklist asks for official visa sources when abroad', () => {
  assert.ok(F.tripChecklist({ abroad: 'yes' }).some(x => /official government/.test(x)));
  assert.ok(!F.tripChecklist({ abroad: 'no' }).some(x => /visa/i.test(x)));
});
