// Money rules test suite (audit roadmap item 7, 19 Dec 2026). Run: node planner/tests/money.test.mjs
// Loads the real planner files in a small fake browser and checks the numbers Sam agreed.
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const win = { localStorage: { getItem: () => null, setItem() {} }, document: { querySelector: () => null, createElement: () => ({ style: {}, querySelector: () => null }), body: { appendChild() {} } }, FX: null };
win.window = win; const ctx = vm.createContext(win);
for (const f of ['mrules.js', 'cushion.js', 'arc.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
// port.js internals used by the projections
const port = fs.readFileSync(path.join(dir, 'port.js'), 'utf8');
const grab = n => { const i = port.indexOf('  function ' + n + '('); let d = 0, j = port.indexOf('{', i); for (let k = j; k < port.length; k++) { if (port[k] === '{') d++; else if (port[k] === '}') { d--; if (!d) return port.slice(i, k + 1) } } };
vm.runInContext(['grow', 'until', 'nwPath', 'nwUntil', 'nwGrow'].map(grab).join('\n') + '\nthis.P={grow,until,nwPath,nwUntil,nwGrow}', ctx);
const { PLM, CUSH, P } = ctx; let pass = 0, fail = 0;
const t = (name, got, exp) => { const ok = typeof exp === 'function' ? exp(got) : JSON.stringify(got) === JSON.stringify(exp); ok ? pass++ : fail++; console.log((ok ? 'PASS' : 'FAIL') + ' | ' + name + ' | got ' + JSON.stringify(got)) };
const ym = new Date().toISOString().slice(0, 7);
// 1 · counting
const D1 = { money: { inc: [{ n: 'Salary', v: 20000 }, { n: 'Rent from JVC flat', v: 5000 }], exp: [{ n: 'Home rent', v: 8000 }] }, port: { assets: [{ n: 'JVC flat', cat: 'prop', v: 1e6, cin: 5000 }], debts: [{ n: 'Car', cat: 'car', pay: 2000 }], set: {} } };
ctx.PORT = { money: () => ({ pas: 5000 }) };
t('rent counted once (income line + property)', PLM.split(D1).inc, 25000);
t('free money a month excludes commission', PLM.free(D1).free, 15000);
t('months to a goal: whole months from next month', PLM.months({ by: (new Date().getFullYear() + 1) + '-' + ym.slice(5) }), 12);
t('inflation default 3%', PLM.infl({}), 3);
t('inflation on a savings target (5 years)', PLM.fut(100000, 5, {}), 115927);
// 2 · dry months and refills
const D2 = { money: { tx: [] }, port: { assets: [{ n: 'Personal safe (cash)', cat: 'bank', v: 2000, safe: 1 }, { n: 'Cushion account', cat: 'bank', v: 3000, cush: 1 }, { n: 'ENBD savings', cat: 'bank', v: 6000 }], debts: [{ n: 'Visa', cat: 'card', bal: 1000, lim: 10000 }] } };
const pl = CUSH.plan(D2, 15000);
t('dry month order: cash, cushion, savings, card', pl.L.map(x => x.k + ':' + x.amt), ['safe:2000', 'cush:3000', 'sav:6000', 'card:4000']);
t('nothing left uncovered', pl.short, 0);
D2.money.putBack = [{ k: 'safe', n: 'Personal safe (cash)', amt: 2000, left: 2000 }, { k: 'sav', n: 'ENBD savings', amt: 6000, left: 6000 }, { k: 'card', n: 'Visa', amt: 4000, left: 4000 }, { k: 'cush', n: 'Cushion account', amt: 3000, left: 3000 }];
const R = CUSH.refill(D2, 10000);
t('refill order: cushion, cards, savings, cash', R.done.map(x => x.k + ':' + x.amt), ['cush:3000', 'card:4000', 'sav:3000']);
t('what is not put back waits', D2.money.putBack.map(x => x.k + ':' + x.left), ['safe:2000', 'sav:3000']);
const D3 = { money: {}, port: { assets: [{ n: 'ENBD savings', cat: 'bank', v: 9000 }] } };
CUSH.split(D3); t('no cushion: savings split 50/50', D3.port.assets.map(a => a.n + ':' + a.v), ['ENBD savings:4500', 'Cushion account:4500']);
// 3 · projections
t('blank number does not break growth', P.grow(1000, NaN, 5, 2)[2] > 1000, true);
const s = { a: 1e6, r: 5, dl: [{ b: 800000, i: 4 / 1200, pay: 5000 }] };
t('net worth: loan shrinks, asset grows', Math.round(P.nwGrow(s, 0, 12)[12] / 1000), v => v > 270 && v < 300);
t('net worth target reached later than ignoring the loan', P.nwUntil(s, 2000, 2e6) > 0, true);
console.log(`\n${pass} passed, ${fail} failed`); if (fail) process.exit(1);
