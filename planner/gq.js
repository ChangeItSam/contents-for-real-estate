// Goals made simple (Sam, 19 Dec 2026)
// 1. reality check: what a goal needs a month against what the member really has
// 2. money goes to goal 1 first: free money a month fills the goals in their order (the "waterfall")
(function () {
  var A = function (n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en-US') };
  var K = function (n) { n = Math.round(+n || 0); return n >= 1e6 ? 'AED ' + (Math.round(n / 1e5) / 10) + 'M' : n >= 1e4 ? 'AED ' + Math.round(n / 1e3) + 'K' : A(n) };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  function due(g) { var b = String(g.by || g.year || ''); if (/^\d{4}-\d{2}$/.test(b)) return new Date(+b.slice(0, 4), +b.slice(5, 7), 0); if (/^\d{4}$/.test(b)) return new Date(+b, 11, 31); var d = new Date(); d.setFullYear(d.getFullYear() + 1); return d }
  function monthsLeft(g) { var e = due(g), n = new Date(); return Math.max(1, (e.getFullYear() - n.getFullYear()) * 12 + e.getMonth() - n.getMonth() + 1) }
  function ymAdd(m) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m - 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) }
  function ymTxt(ym) { var d = new Date(ym + '-01T12:00:00'); return isNaN(d) ? ym : d.toLocaleString('en-US', { month: 'short', year: 'numeric' }) }
  // earn = money the member has to bring in (commission, sales, income); save = money set aside from what is left over
  function kind(g) { if ((g.unit || 'AED') !== 'AED' || !(+g.amt > 0) || g.lad) return null;
    var s = window.GPLAN && GPLAN.src ? GPLAN.src(g) : null;
    if (s === 'comm' || s === 'deals') return 'earn'; if (s === 'in' && g.type === 'pro') return 'earn';
    if (/commission|earn|income|sales|revenue|salary|bonus/i.test(g.text || '') && !/save|saving|deposit/i.test(g.text || '')) return 'earn';
    return 'save' }
  function got(D, g) { try { return window.GPLAN && GPLAN.track ? (+GPLAN.track(D, g).got || 0) : 0 } catch (e) { return 0 } }
  // what comes in from deals, a month, over the last 12 months
  function commAvg(D) { var P = D.plan || {}, now = new Date(), from = new Date(now.getFullYear() - 1, now.getMonth(), 1).toISOString().slice(0, 10);
    var L = (P.deals || []).filter(function (d) { return d.t === 'deal' && String(d.date || '') >= from && +d.comm > 0 }); return { avg: L.reduce(function (t, d) { return t + (+d.comm) }, 0) / 12, n: L.length, per: L.length ? L.reduce(function (t, d) { return t + (+d.comm) }, 0) / L.length : (+P.perDeal || 0) } }
  // free money a month: income minus costs and debt repayments (Portfolio numbers, else the Money tab)
  function free(D) { var inc = 0, out = 0;
    try { if (window.PORT && PORT.money && D.port) { var m = PORT.money(D); inc = +m.inc || 0; out = +m.out || 0 } } catch (e) {}
    if (!inc && D.money) { var s = function (a) { return (a || []).reduce(function (t, x) { return t + (+x.v || +x.amt || 0) }, 0) }; inc = s(D.money.inc); out = s(D.money.exp) }
    var c = commAvg(D), earned = +(((D.port || {}).set || {}).earned) || 0, addC = c.n && c.avg > 0 && !(earned > c.avg * 0.8) ? c.avg : 0;   // commission counts once: not when "earned" already holds it
    return { inc: inc + addC, out: out, free: Math.max(0, inc + addC - out), comm: addC, known: inc > 0 } }
  function list(D) { var L = []; if (D.goal && String(D.goal.text || '').trim()) L.push(Object.assign({ id: 'main' }, D.goal, { __o: D.goal })); (D.goals || []).forEach(function (g) { L.push(Object.assign({}, g, { __o: g })) }); return L.filter(function (g) { return !g.done && !g.health && !g.fam }) }
  // the waterfall: free money fills the saving goals in their order
  function waterfall(D, extra, skipId) {
    var F = free(D), left = F.free, rows = [];
    var L = list(D).filter(function (g) { return g.id !== skipId && kind(g) === 'save' });
    if (extra) L.push(extra);
    L.forEach(function (g) { var rem = Math.max(0, +g.amt - (g === extra ? 0 : got(D, g.__o || g))), mo = monthsLeft(g), need = rem / mo, give = Math.min(need, left); left -= give;
      rows.push({ g: g, rem: rem, mo: mo, need: need, give: give, st: rem <= 0 ? 'done' : give >= need - 1 ? 'ok' : give > 0 ? 'part' : 'wait', when: give > 0 ? ymAdd(Math.ceil(rem / give)) : '' }) });
    return { F: F, rows: rows, left: Math.max(0, left) } }
  // ---------- 1+2: the reality check in the goal form ----------
  function check(D, g, skipId) {
    var k = kind(g); if (!k) return null; var mo = monthsLeft(g), amt = +g.amt;
    if (k === 'earn') { var c = commAvg(D), need = amt / mo, per = c.per || 0, dealsMo = per ? need / per : 0, have = c.avg;
      var st = !have ? 'new' : have >= need * 0.95 ? 'ok' : have >= need * 0.6 ? 'tight' : 'red';
      return { k: k, st: st, need: need, have: have, mo: mo, txt: 'Means bringing in <b>' + A(need) + ' a month</b> for ' + mo + ' months' + (dealsMo ? ' (about ' + (Math.round(dealsMo * 10) / 10) + ' deal' + (dealsMo > 1.05 ? 's' : '') + ' a month at ' + K(per) + ')' : '') + '.' +
        (have ? ' Your last 12 months: <b>' + A(have) + ' a month</b>.' : ' Log your deals and I\'ll compare it with your real pace.'),
        fixDate: have > 0 && st === 'red' ? ymAdd(Math.ceil(amt / have)) : '', fixAmt: have > 0 && st === 'red' ? Math.round(have * mo / 1000) * 1000 : 0 } }
    var W = waterfall(D, Object.assign({}, g, { id: '__new' }), skipId), me = W.rows[W.rows.length - 1], above = W.rows.slice(0, -1).reduce(function (t, r) { return t + r.give }, 0);
    var st2 = !W.F.known ? 'new' : me.st === 'ok' ? 'ok' : me.give >= me.need * 0.6 ? 'tight' : 'red';
    return { k: k, st: st2, need: me.need, have: me.give, mo: mo, txt: 'Needs <b>' + A(me.need) + ' a month</b> for ' + mo + ' months.' + (W.F.known ? ' You have about <b>' + A(W.F.free) + ' free a month</b> after costs' + (above > 0 ? ', and your goals above this one take ' + A(above) : '') + ', so <b>' + A(me.give) + '</b> can go here.' : ' Add your income and costs in Money and I\'ll check it against them.'),
      fixDate: st2 !== 'ok' && me.give > 0 ? me.when : '', fixAmt: st2 !== 'ok' && me.give > 0 ? Math.round(me.give * mo / 1000) * 1000 : 0 } }
  var ICON = { ok: ['✅', 'Doable', '#3ce6d2'], tight: ['⚠️', 'Tight', '#ffb347'], red: ['🔴', 'Not at this pace', '#ff8fb0'], new: ['💡', 'Reality check', '#ffd23f'] };
  function checkHTML(R) { if (!R) return ''; var I = ICON[R.st];
    return '<div style="margin-top:10px;padding:10px 12px;border-radius:14px;border:1px solid ' + I[2] + '88;background:' + I[2] + '14"><b style="color:' + I[2] + '">' + I[0] + ' ' + I[1] + '</b><div class="sub" style="font-size:13px;margin-top:3px">' + R.txt + '</div>' +
      (R.fixDate || R.fixAmt ? '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">' + (R.fixDate ? '<button type="button" class="btn ghost sm" style="flex:1" data-rcd="' + R.fixDate + '">📅 By ' + ymTxt(R.fixDate) + '</button>' : '') + (R.fixAmt ? '<button type="button" class="btn ghost sm" style="flex:1" data-rca="' + R.fixAmt + '">🎯 Make it ' + K(R.fixAmt) + '</button>' : '') + '</div>' : '') + '</div>' }
  // ---------- 3: where my money goes, in the My goals card ----------
  function flowHTML(D) {
    var W = waterfall(D); if (!W.rows.length) return '';
    var ST = { ok: ['✅', 'fully funded', '#3ce6d2'], part: ['⚠️', 'partly', '#ffb347'], wait: ['⏳', 'waiting its turn', '#9FB2CF'], done: ['🏆', 'reached', '#ffd23f'] };
    var E = list(D).filter(function (g) { return kind(g) === 'earn' }), eNeed = E.reduce(function (t, g) { return t + Math.max(0, +g.amt - got(D, g.__o || g)) / monthsLeft(g) }, 0);
    var rows = W.rows.map(function (r, i) { var s = ST[r.st]; return '<div style="padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)"><div style="display:flex;justify-content:space-between;gap:8px"><b style="color:#fff;font-size:13.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (i + 1) + '. ' + esc(r.g.text) + '</b><b style="color:' + s[2] + ';white-space:nowrap">' + K(r.give) + '</b></div><small class="sub">' + s[0] + ' ' + s[1] + ' · needs ' + K(r.need) + ' a month' + (r.st === 'part' || r.st === 'wait' ? (r.when ? ' · at this pace ' + ymTxt(r.when) : '') : '') + '</small></div>' }).join('');
    return '<div class="gq-flow" style="margin:12px 0 4px;padding:12px;border-radius:16px;border:1px solid rgba(243,196,72,.35);background:rgba(243,196,72,.05)"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="color:#ffd23f">💧 Where my money goes</b><small class="sub">' + (W.F.known ? K(W.F.free) + ' free a month' : 'add income & costs in Money') + '</small></div>' +
      (function () { var c = { ok: 0, part: 0, wait: 0 }; W.rows.forEach(function (r) { if (c[r.st] != null) c[r.st]++ }); return '<div class="sub" style="font-size:13px;margin-top:4px">' + [c.ok ? '✅ ' + c.ok + ' funded' : '', c.part ? '⚠️ ' + c.part + ' partly' : '', c.wait ? '⏳ ' + c.wait + ' waiting' : ''].filter(Boolean).join(' · ') + '</div>' })() +
      '<details style="margin-top:4px"><summary style="cursor:pointer;color:#ffd23f;font-weight:800;font-size:13px">Show how it splits ▾</summary><p class="sub" style="font-size:12.5px;margin:4px 0 2px">Goal 1 is filled first, then the next. Change the order with ▲ ▼ on each goal.</p>' + rows +
      (W.F.known ? '<small class="sub" style="display:block;margin-top:6px">' + (W.left > 0 ? '💚 ' + K(W.left) + ' a month left over' : '🔴 Every dirham is taken: move a date or a goal down') + '</small>' : '') +
      (eNeed > 0 ? '<small class="sub" style="display:block;margin-top:4px">💼 Earning goals: bring in about ' + K(eNeed) + ' a month in commission or income. That fills this pot.</small>' : '') + '</details></div>' }
  // ---------- 4: one-tap templates, filled from the member's own numbers ----------
  function templates(D) { var F = free(D), c = commAvg(D), y = new Date().getFullYear(), mo = new Date().getMonth(), dbt = 0, ym = function (m) { return ymAdd(m) };
    try { if (window.PORT && PORT.money && D.port) dbt = +PORT.money(D).D || 0 } catch (e) {}
    var cy = mo >= 9 ? y + 1 : y, cAmt = c.avg > 0 ? Math.round(c.avg * 12 * 1.2 / 10000) * 10000 : 300000;
    return [
      { id: 'comm', ic: '💼', n: 'Commission year', tp: 'pro', u: 'AED', text: 'Earn AED ' + cAmt.toLocaleString('en-US') + ' commission in ' + cy, amt: cAmt, by: cy + '-12' },
      { id: 'dep', ic: '🏠', n: 'Property deposit', tp: 'per', u: 'AED', text: 'Save a property deposit (20% + 4% DLD on AED 1M)', amt: 240000, by: ym(36) },
      { id: 'debt', ic: '🔓', n: 'Debt-free', tp: 'per', u: 'AED', text: 'Pay off all my debts', amt: Math.round(dbt) || '', by: ym(24) },
      { id: 'cush', ic: '🛟', n: 'Emergency fund', tp: 'per', u: 'AED', text: 'Emergency fund: 6 months of my costs', amt: F.out > 0 ? Math.round(F.out * 6 / 1000) * 1000 : '', by: ym(12) },
      { id: 'deg', ic: '🎓', n: 'Degree', tp: 'pro', u: 'levels', text: 'Get my degree', amt: '', by: ym(36) }] }
  // ---------- 5: two goals that overlap (one inside the other, or the same goal twice) ----------
  function overlaps(D) { var L = list(D).filter(function (g) { return (g.unit || 'AED') === 'AED' && +g.amt > 0 }), out = [], yr = function (g) { return String(g.by || g.year || '').slice(0, 4) };
    L.forEach(function (a) { L.forEach(function (b) { if (a === b || a.stg || b.stg) return; if (yr(a) === yr(b) && a.type === b.type && kind(a) === kind(b) && +b.amt < +a.amt && !out.some(function (o) { return o.s.id === b.id })) out.push({ big: a, s: b }) }) });
    return out }
  function nmOf(r) { var n = r.nm || r.u; if (n) return String(n); var L = { deal: 'Deals', meet: 'Meetings', q: 'Calls', fp: 'Steps' }; if (L[r.lg]) return L[r.lg]; var t = String(r.lab || r.t || ''); return t.replace(/^Each (day|week|month|working day):\s*[\d.,]+\s*/i, '') || 'Steps' }
  // ---------- 6: the one next step for Home ----------
  function nextStep(D) { var X = null; try { X = window.METER && METER.rows ? METER.rows(D) : null } catch (e) {} if (!X || !X.M || !X.M.length) return null;
    var f = (D.wk && D.wk.focus) || '', P = X.M.filter(function (r) { return r.of > 0 && (+r.v || 0) < r.of && !r.opt }), O = { d: 0, w: 1, m: 2 };
    P.sort(function (a, b) { var fa = f && nmOf(a) === f ? -1 : 0, fb = f && nmOf(b) === f ? -1 : 0; return fa - fb || (O[a.k] || 0) - (O[b.k] || 0) });
    var r = P[0], g = (!X.noDial && X.R && X.R.g) || X.g || D.goal || {}; if (!r) return { done: 1, g: g };
    var left = Math.ceil(r.of - (+r.v || 0)), w = r.k === 'd' ? 'today' : r.k === 'w' ? 'this week' : 'this month';
    return { g: g, r: r, txt: (r.ic || '👉') + ' ' + left + ' more ' + (left === 1 ? nmOf(r).toLowerCase().replace(/s$/, '') : nmOf(r).toLowerCase()) + ' ' + w, focus: f && nmOf(r) === f } }
  // ---------- 7: the 1-minute Sunday check-in ----------
  function wkKey() { var d = new Date(); d.setHours(12); d.setDate(d.getDate() - d.getDay()); return d.toISOString().slice(0, 10) }   // this week's Sunday
  function weekly(D, k, force) {
    var W = D.wk = D.wk || {}, key = wkKey(); if (!force && (W.last === key || document.querySelector('.ob-wel'))) return false;
    var X = null; try { X = window.METER && METER.rows ? METER.rows(D) : null } catch (e) {} if (!X || !X.M || !X.M.length) return false;
    var g = (!X.noDial && X.R && X.R.g) || X.g || D.goal || {}, r0 = X.R && X.R.rows && X.R.rows[0], pc = null; try { pc = window.GPLAN && GPLAN.pace ? GPLAN.pace(g, D) : null } catch (e) {}
    var o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'gqwk';
    var tile = function (r) { var p = r.of ? Math.min(100, Math.round((+r.v || 0) / r.of * 100)) : 0; return '<div style="flex:1 1 30%;min-width:92px;padding:8px;border-radius:12px;background:rgba(255,255,255,.06);text-align:center"><div style="font-size:18px">' + (r.ic || '•') + '</div><b style="color:#fff">' + (+r.v || 0) + ' / ' + r.of + '</b><div class="sub" style="font-size:11.5px">' + esc(nmOf(r)) + ' · ' + (r.k === 'd' ? 'today' : r.k === 'w' ? 'week' : 'month') + '</div><div style="height:5px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:4px"><i style="display:block;height:100%;width:' + p + '%;background:#3ce6d2;border-radius:3px"></i></div></div>' };
    o.innerHTML = '<div style="text-align:left;max-width:440px;margin:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🗓️ My week, in 1 minute</h2><button class="btn ghost sm" data-wx aria-label="Close">✕</button></div>' +
      '<p class="sub" style="margin:6px 0"><b style="color:#fff">' + esc(String(g.text || 'My goal').slice(0, 90)) + '</b><br>' + (r0 && r0.show ? r0.show : '') + '</p>' +
      (pc ? '<div style="font-weight:900;margin:4px 0 8px;color:' + (pc.ok ? '#3ce6d2' : '#ffb347') + '">' + (pc.ok ? '✅ On track' : '⚠️ Behind: a strong week catches it up') + '</div>' : '') +
      '<div class="lbl">My 5 numbers</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px">' + X.M.slice(0, 5).map(tile).join('') + '</div>' +
      '<button class="btn ghost sm full" data-wlog>✍️ Log anything I missed</button>' +
      '<div class="lbl" style="margin-top:12px">Next week, my focus is…</div><div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + X.M.slice(0, 5).map(function (r, i) { var n = nmOf(r); return '<button type="button" data-wf="' + i + '"' + (W.focus === n ? ' class="on"' : '') + '>' + (r.ic || '') + ' ' + esc(n) + '</button>' }).join('') + '</div>' +
      '<button class="btn full" data-wok style="margin-top:8px">Done ✓ See you next Sunday</button></div>';
    document.body.appendChild(o);
    var close = function (ok) { W.last = key; if (ok) W.done = (W.done || 0) + 1; try { k.save() } catch (e) {} o.remove(); if (ok && window.FX && FX.toast) FX.toast(W.focus ? '🎯 Next week: ' + W.focus + ' first' : 'Week reviewed ✓') };
    o.querySelector('[data-wx]').onclick = function () { close(0) }; o.querySelector('[data-wok]').onclick = function () { close(1); try { k.go('home') } catch (e) {} };
    [].forEach.call(o.querySelectorAll('[data-wf]'), function (b) { b.onclick = function () { var r = X.M[+b.getAttribute('data-wf')]; W.focus = nmOf(r); [].forEach.call(o.querySelectorAll('[data-wf]'), function (x) { x.classList.toggle('on', x === b) }) } });
    o.querySelector('[data-wlog]').onclick = function () { W.last = key; o.remove(); try { METER.pop(D, k, 0, null, 1) } catch (e) {} };
    return true }
  function weeklyDue(D) { var d = new Date(); return d.getDay() === 0 || (D.wk && D.wk.last && D.wk.last < wkKey()) || !(D.wk && D.wk.last) && d.getDay() === 0 }
  window.GQ = { templates: templates, overlaps: overlaps, nextStep: nextStep, weekly: weekly, weeklyDue: weeklyDue, commAvg: commAvg, kind: kind, free: free, waterfall: waterfall, check: check, checkHTML: checkHTML, flowHTML: flowHTML, monthsLeft: monthsLeft };
})();
