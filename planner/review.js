/* 📊 My review & forecast (Sam, 13 Dec 2026)
   6-month and 1-year review of money and promises kept, a behaviour forecast, 10 and 20-year projections,
   and the 3 actions that change the result most. Calculated on the phone from the member's own data.
   Also: 💡 Ideas (Family & Kids mode, Screen-time Guard, life journey, kids' income ideas). */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(n || 0).toLocaleString('en-US') };
  var cv = function (n) { return window.PLCUR && PLCUR.cv ? PLCUR.cv(n) : n };
  var cur = function () { return (window.PLCUR && PLCUR.get && PLCUR.get()) || 'AED' };
  var M = function (n) { n = Math.round(cv(n)); var a = Math.abs(n), s = n < 0 ? '−' : ''; return cur() + ' ' + s + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'K' : fmt(a)) };
  var td = function (o) { var d = new Date(); d.setDate(d.getDate() + (o || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)) };
  var addYM = function (ym, n) { var d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 15); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) };

  function css() {
    if (document.getElementById('rvcss')) return; var st = document.createElement('style'); st.id = 'rvcss';
    st.textContent = '.rv-g{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}@media(min-width:700px){.rv-g{grid-template-columns:repeat(4,1fr)}}.rv-g>div{border:1px solid rgba(243,220,151,.22);border-radius:14px;padding:10px;background:rgba(255,255,255,.03)}.rv-g small{display:block;font-size:11px;font-weight:800;letter-spacing:.04em;opacity:.75;text-transform:uppercase}.rv-g b{display:block;font:900 19px Montserrat,system-ui,sans-serif;margin-top:2px}.rv-g i{font-style:normal;font-size:12px;font-weight:800}' +
      '.rv-bar{height:10px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:4px 0 8px}.rv-bar i{display:block;height:100%;border-radius:6px}.rv-row{display:flex;justify-content:space-between;gap:8px;font-size:14px;margin-top:6px}.rv-adv{border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:12px;margin-top:10px;background:rgba(255,255,255,.03)}.rv-adv b{font-size:15px}.rv-tab{display:flex;gap:6px;margin:6px 0 4px}.rv-tab .btn{flex:1}.rv-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:12.5px;margin-top:4px}.rv-leg span{display:flex;align-items:center;gap:5px}.rv-leg i{width:12px;height:4px;border-radius:2px;display:inline-block}' +
      '.rv-idea{border:1px solid rgba(243,220,151,.25);border-radius:16px;padding:14px;margin-top:10px;background:rgba(255,255,255,.03)}.rv-idea h3{margin:0;font:900 17px Montserrat,system-ui,sans-serif;color:inherit}.rv-chip{display:inline-block;font:800 11px Montserrat,system-ui;border-radius:999px;padding:3px 9px;background:rgba(255,210,63,.15);color:#ffd23f;margin-left:6px;vertical-align:middle}.rv-idea ul{margin:8px 0 0;padding-left:18px;font-size:14px;line-height:1.6}';
    document.head.appendChild(st);
  }

  // ---------- the numbers ----------
  function months(D) {
    var A = (D.money && D.money.auto) || {}, sv = {};
    ((D.money && D.money.saved) || []).forEach(function (x) { sv[x.m] = (sv[x.m] || 0) + (+x.amt || 0) });
    return Object.keys(A).filter(function (k) { return /^\d{4}-\d{2}$/.test(k) && A[k] && typeof A[k] === 'object' }).sort().map(function (k) {
      var v = A[k], i = (+v.i || 0) + (+v.p || 0) + (+v.c || 0), o = (+v.e || 0) + (+v.d || 0); return { m: k, i: i, o: o, net: i - o, sv: sv[k] || 0 } }).filter(function (r) { return r.i + r.o > 0 });
  }
  // least-squares slope as a share of the average, per month
  function trend(arr) {
    var n = arr.length; if (n < 3) return 0; var mx = (n - 1) / 2, my = arr.reduce(function (t, v) { return t + v }, 0) / n; if (!my) return 0;
    var num = 0, den = 0; arr.forEach(function (v, x) { num += (x - mx) * (v - my); den += (x - mx) * (x - mx) }); return den ? num / den / Math.abs(my) : 0;
  }
  function promises(D, days) {
    var since = String(D.created || '').slice(0, 10), from = td(-days + 1); if (since && since > from) from = since;
    var N = Math.max(1, Math.round((new Date(td() + 'T12:00:00') - new Date(from + 'T12:00:00')) / 864e5) + 1);
    var inW = function (d) { return d && d >= from && d <= td() };
    var rl = (D.routine && D.routine.log) || {}, jr = D.journal || [], sub = (D.plan && D.plan.sub) || {}, pd = (D.pth && D.pth.days) || {};
    var rt = Object.keys(rl).filter(function (d) { return inW(d) && (rl[d] || []).length }).length;
    var jd = {}; jr.forEach(function (j) { if (inW(j.date) && (j.win || j.grat || j.lesson || j.text)) jd[j.date] = 1 }); var jn = Object.keys(jd).length;
    var eod = Object.keys(sub).filter(inW).length, ms = Object.keys(pd).filter(function (d) { return inW(d) && (pd[d] || []).length }).length;
    var cal = (D.cal || []).filter(function (e) { return inW(e.date) }), cd = cal.filter(function (e) { return e.done }).length;
    var L = [['☀️', 'Routine days', rt, N, 'day'], ['✍️', 'Journal days', jn, N, 'jr'], ['📝', 'End-of-day reports', eod, N, 'plan'], ['🧭', 'Mission days', ms, N, 'path'], ['📅', 'Calendar steps done', cd, cal.length, 'cal']].filter(function (x) { return x[3] > 0 });
    var used = L.filter(function (x) { return x[2] > 0 || x[4] === 'cal' }), score = used.length ? Math.round(used.reduce(function (t, x) { return t + x[2] / x[3] }, 0) / used.length * 100) : 0;
    return { N: N, from: from, L: L, score: score };
  }
  function netWorth(D) {
    var p = D.port || {}, sn = p.snaps || [];
    var now = (p.assets || []).reduce(function (t, a) { var s = +a.own; return t + (+a.v || 0) * (s > 0 && s < 100 ? s / 100 : 1) }, 0) - (p.debts || []).reduce(function (t, d) { return t + (+d.bal || 0) }, 0);
    return { now: now, sn: sn };
  }
  function analyse(D, W) {
    var all = months(D), ym = td().slice(0, 7), first = addYM(ym, -(W - 1)), R = all.filter(function (r) { return r.m >= first });
    var S = (D.port && D.port.set) || {}, avg = function (L, k) { return L.length ? L.reduce(function (t, r) { return t + r[k] }, 0) / L.length : 0 };
    var last3 = R.slice(-3), I = avg(last3, 'i') || (+S.earned || 0) + (+S.otherin || 0), O = avg(last3, 'o') || (+S.expenses || 0);
    var tI = clamp(trend(R.map(function (r) { return r.i })), -0.03, 0.03), tO = clamp(trend(R.map(function (r) { return r.o })), -0.03, 0.03);
    var inc = R.reduce(function (t, r) { return t + r.i }, 0), out = R.reduce(function (t, r) { return t + r.o }, 0), saved = R.reduce(function (t, r) { return t + r.sv }, 0);
    var best = R.slice().sort(function (a, b) { return b.net - a.net })[0], worst = R.slice().sort(function (a, b) { return a.net - b.net })[0];
    var P = promises(D, W === 6 ? 183 : 365), NW = netWorth(D), sn0 = NW.sn.filter(function (x) { return x.d >= first + '-01' })[0];
    var rate = inc ? (inc - out) / inc : (I ? (I - O) / I : 0);
    var mScore = Math.round(clamp(30 + rate * 230, 0, 100)), all2 = Math.round(mScore * 0.55 + P.score * 0.45);
    return { W: W, R: R, n: R.length, I: I, O: O, tI: tI, tO: tO, inc: inc, out: out, saved: saved, rate: rate, best: best, worst: worst, P: P, NW: NW.now, NW0: sn0 ? sn0.a - sn0.b : null, mScore: mScore, score: all2, target: +S.target || 0, ret: (+S.ret || 6) / 100 };
  }
  // year-by-year net worth: income and spending follow the recent trend for 5 years (capped), then grow 4% and 3.5% a year
  function project(A, mI, mO, years) {
    var gI = clamp(Math.pow(1 + A.tI, 12) - 1, -0.05, 0.10), gO = clamp(Math.pow(1 + A.tO, 12) - 1, -0.05, 0.10);
    var I = A.I * mI, O = A.O * mO, nw = A.NW, r = clamp(A.ret, 0.02, 0.09), pts = [nw], hit = 0;
    for (var y = 1; y <= years; y++) {
      var add = (I - O) * 12; nw = nw * (1 + (nw > 0 ? r : 0.08)) + add * (1 + r / 2); pts.push(nw);
      if (!hit && A.target && nw >= A.target) hit = y;
      I *= 1 + (y <= 5 ? gI : 0.04); O *= 1 + (y <= 5 ? gO : 0.035);
    }
    return { pts: pts, hit: hit };
  }
  function chart(S, years) {
    var W = 340, H = 150, LX = 44, all = []; S.forEach(function (s) { all = all.concat(s.p.pts) });
    var mx = Math.max.apply(null, all.concat([1])), mn = Math.min.apply(null, all.concat([0])), rg = mx - mn || 1;
    var X = function (i) { return LX + i / years * (W - LX - 6) }, Y = function (v) { return 8 + (mx - v) / rg * (H - 22) };
    var g = [0, 1, 2, 3].map(function (k) { var v = mn + rg * k / 3, y = Y(v); return '<line x1="' + LX + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="rgba(140,140,140,.22)" stroke-dasharray="3 3"/><text x="' + (LX - 5) + '" y="' + (y + 3.5) + '" text-anchor="end" font-size="9.5" fill="#9fb0c8" font-weight="600">' + M(v).replace(cur() + ' ', '') + '</text>' }).join('');
    var xl = [0, 5, 10, 15, 20].filter(function (y) { return y <= years }).map(function (y) { return '<text x="' + X(y) + '" y="' + (H + 6) + '" text-anchor="middle" font-size="10" fill="#9fb0c8" font-weight="700">' + (y ? '+' + y + 'y' : 'Now') + '</text>' }).join('');
    var zero = mn < 0 ? '<line x1="' + LX + '" x2="' + W + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="rgba(255,93,122,.5)"/>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + (H + 12) + '" style="width:100%;height:auto;display:block;margin-top:6px" data-nolt>' + g + zero + S.map(function (s) { return '<polyline fill="none" stroke="' + s.c + '" stroke-width="' + (s.w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"' + (s.dash ? ' stroke-dasharray="5 4"' : '') + ' points="' + s.p.pts.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1) }).join(' ') + '"/>' }).join('') + xl + '</svg>' +
      '<div class="rv-leg">' + S.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>' }).join('') + '</div>';
  }
  var pct = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%' };
  var mon = function (k) { return new Date(k + '-15T12:00:00').toLocaleString('en-US', { month: 'short', year: 'numeric' }) };

  // ---------- 📊 the review page ----------
  function render(D, k) {
    css(); window.__rvW = window.__rvW || 6; var A = analyse(D, window.__rvW), Y = 20;
    var keep = project(A, 1, 1, Y), better = project(A, 1.05, 0.9, Y), slip = project(A, 1, 1.1, Y);
    var c = k.card('<p class="sub">Loading…</p>'); c.classList.add('full');
    var grade = A.score >= 80 ? ['🏆', 'Excellent', '#3ce6d2'] : A.score >= 60 ? ['💪', 'Good, with room to grow', '#ffd23f'] : A.score >= 40 ? ['🌱', 'Getting started', '#ff9f43'] : ['⚠️', 'Needs attention', '#ff5d7a'];
    var h = '<div class="h2">📊 My ' + (A.W === 6 ? '6-month' : '1-year') + ' review</div>' +
      '<div class="rv-tab"><button class="btn ' + (A.W === 6 ? '' : 'ghost ') + 'sm" data-rvw="6">Last 6 months</button><button class="btn ' + (A.W === 12 ? '' : 'ghost ') + 'sm" data-rvw="12">Last 12 months</button></div>' +
      '<p class="sub" style="margin:4px 0 0">🤖 SamAI reads your own numbers on this phone: money in and out, what you saved and how often you kept your promises to yourself. ' + (A.n < 3 ? '<b>You have ' + A.n + ' month' + (A.n === 1 ? '' : 's') + ' of history so far, so this starts from your profile numbers and gets sharper every month.</b>' : '') + '</p>' +
      '<div style="display:flex;align-items:center;gap:14px;margin-top:12px"><div style="font:900 44px Montserrat,system-ui;color:' + grade[2] + ';line-height:1">' + A.score + '</div><div><b style="font-size:16px">' + grade[0] + ' ' + grade[1] + '</b><small class="sub" style="display:block;margin:0">Overall score out of 100 · money ' + A.mScore + ' · promises ' + A.P.score + '</small></div></div>' +
      // money
      '<div class="lbl" style="margin-top:14px">💰 Money · ' + (A.R.length ? mon(A.R[0].m) + ' to ' + mon(A.R[A.R.length - 1].m) : 'this month') + '</div><div class="rv-g">' +
      [['Came in', M(A.inc || A.I), A.tI ? '<i style="color:' + (A.tI >= 0 ? '#3ce6d2' : '#ff5d7a') + '">' + pct(A.tI) + ' a month</i>' : ''], ['Went out', M(A.out || A.O), A.tO ? '<i style="color:' + (A.tO <= 0 ? '#3ce6d2' : '#ff5d7a') + '">' + pct(A.tO) + ' a month</i>' : ''], ['Kept', Math.round(A.rate * 100) + '%', '<i>of what came in</i>'], ['Saved (logged)', M(A.saved), '']].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b>' + x[2] + '</div>' }).join('') + '</div>' +
      (A.best && A.n > 1 ? '<div class="rv-row"><span>🌟 Best month</span><b>' + mon(A.best.m) + ' · kept ' + M(A.best.net) + '</b></div><div class="rv-row"><span>🌧️ Hardest month</span><b>' + mon(A.worst.m) + ' · ' + M(A.worst.net) + '</b></div>' : '') +
      (A.NW0 != null ? '<div class="rv-row"><span>📈 Net worth</span><b>' + M(A.NW0) + ' → ' + M(A.NW) + '</b></div>' : '<div class="rv-row"><span>📈 Net worth today</span><b>' + M(A.NW) + '</b></div>') +
      // promises
      '<div class="lbl" style="margin-top:14px">🤝 Promises kept · last ' + A.P.N + ' days</div>' +
      (A.P.L.length ? A.P.L.map(function (x) { var r = x[3] ? x[2] / x[3] : 0; return '<div class="rv-row"><span>' + x[0] + ' ' + x[1] + '</span><b>' + x[2] + ' / ' + x[3] + '</b></div><div class="rv-bar"><i style="width:' + Math.round(r * 100) + '%;background:' + (r >= 0.7 ? '#3ce6d2' : r >= 0.4 ? '#ffd23f' : '#ff7a8a') + '"></i></div>' }).join('') : '<p class="sub">Nothing ticked yet. Your routine, journal, missions and calendar steps show up here.</p>');

    // behaviour forecast
    var I12 = A.I * Math.pow(1 + A.tI, 12), O12 = A.O * Math.pow(1 + A.tO, 12), weak = A.P.L.slice().sort(function (a, b) { return a[2] / a[3] - b[2] / b[3] })[0];
    h += '<div class="lbl" style="margin-top:14px">🔮 If nothing changes, the next 12 months</div>' +
      '<div class="rv-row"><span>💵 Income a month</span><b>' + M(A.I) + ' → ' + M(I12) + '</b></div><div class="rv-row"><span>💳 Spending a month</span><b>' + M(A.O) + ' → ' + M(O12) + '</b></div>' +
      '<div class="rv-row"><span>🪙 Left over a month</span><b style="color:' + (I12 - O12 >= 0 ? '#3ce6d2' : '#ff5d7a') + '">' + M(I12 - O12) + '</b></div>' +
      '<p class="sub" style="margin:8px 0 0">' + (A.tO > A.tI + 0.002 ? '⚠️ Your spending is growing faster than your income. If that keeps up, the gap closes and saving gets harder every month.' : A.tI > A.tO + 0.002 ? '✅ Your income is growing faster than your spending. Keep the extra, don\'t spend it.' : 'Income and spending are moving together. A small cut in spending now makes a big difference later.') +
      (weak && weak[3] ? (weak[2] ? ' At your current pace you\'ll keep your ' + weak[1].toLowerCase().replace(' done', '') + ' only about ' + Math.round(weak[2] / weak[3] * 100) + '% of the time: this is the promise to fix first.' : ' You haven\'t started your ' + weak[1].toLowerCase().replace(' done', '') + ' yet: this is the promise to start first.') : '') + '</p>';

    // long term
    var at = function (p, y) { return p.pts[Math.min(y, p.pts.length - 1)] };
    h += '<div class="lbl" style="margin-top:14px">🧭 Your net worth in 10 and 20 years</div>' + chart([{ n: 'Spend 10% less, earn 5% more', p: better, c: '#3ce6d2', w: 3 }, { n: 'Keep going as now', p: keep, c: '#ffd23f' }, { n: 'Spend 10% more', p: slip, c: '#ff7a8a', dash: 1 }], Y) +
      '<div class="rv-g">' + [['As now · 10 yrs', at(keep, 10)], ['As now · 20 yrs', at(keep, 20)], ['Better · 10 yrs', at(better, 10)], ['Better · 20 yrs', at(better, 20)]].map(function (x) { return '<div><small>' + x[0] + '</small><b style="color:' + (x[1] < 0 ? '#ff5d7a' : 'inherit') + '">' + M(x[1]) + '</b></div>' }).join('') + '</div>' +
      (A.target ? '<p class="sub" style="margin:8px 0 0">🏁 Your Ultimate Goal (' + M(A.target) + '): ' + (keep.hit ? 'reached in about <b>' + keep.hit + ' years</b> as you are' : 'not within 20 years as you are') + (better.hit ? ', about <b>' + better.hit + ' years</b> with the better habits.' : '.') + '</p>' : '');

    // what to change: the levers ranked by what they add in 20 years
    var lev = [['✂️', 'Spend 10% less', project(A, 1, 0.9, Y), 'Pick your biggest spending line and cut it by a tenth. Set it as your new limit in Expenses.', 'exp', 'Open my expenses'],
      ['📈', 'Earn 10% more', project(A, 1.1, 1, Y), 'One extra deal, a side income or a raise. Even AED ' + fmt(Math.round(A.I * 0.1 / 100) * 100) + ' more a month counts.', 'inc', 'Open my income'],
      ['💰', 'Save AED 500 every month', (function () { var x = JSON.parse(JSON.stringify(A)); x.O = A.O - 500; return project(x, 1, 1, Y) })(), 'Move it the day your salary lands, before you can spend it. Start with this month.', 'save', 'Save AED 500 now']]
      .map(function (l) { l.push(at(l[2], 20) - at(keep, 20)); return l }).sort(function (a, b) { return b[6] - a[6] });
    h += '<div class="lbl" style="margin-top:14px">🎯 What to change: biggest result first</div>' + lev.map(function (l, i) { return '<div class="rv-adv"><b>' + (i + 1) + '. ' + l[0] + ' ' + l[1] + '</b><span style="float:right;color:#3ce6d2;font-weight:900">+' + M(l[6]) + '</span><p class="sub" style="margin:4px 0 8px">' + esc(l[3]) + ' Adds about ' + M(l[6]) + ' in 20 years.</p><button class="btn sm" data-rva="' + l[4] + '">' + l[5] + ' ›</button></div>' }).join('') +
      (weak ? '<div class="rv-adv"><b>🤝 Keep one promise every day: ' + weak[0] + ' ' + esc(weak[1]) + '</b><p class="sub" style="margin:4px 0 8px">You kept it ' + weak[2] + ' of ' + weak[3] + ' times. Money follows habits: make this the one thing you never skip for the next 30 days.</p><button class="btn sm" data-rvt="' + weak[4] + '">Do it today ›</button></div>' : '') +
      '<p class="sub" style="font-size:11.5px;margin-top:10px">Estimates from your own numbers, assuming your recent trends carry on for 5 years and then grow steadily, with savings growing about ' + Math.round(clamp(A.ret, 0.02, 0.09) * 100) + '% a year. Not financial advice: real life will differ.</p>';
    c.innerHTML = h;
    [].forEach.call(c.querySelectorAll('[data-rvw]'), function (b) { b.onclick = function () { window.__rvW = +b.getAttribute('data-rvw'); k.go('review') } });
    [].forEach.call(c.querySelectorAll('[data-rvt]'), function (b) { b.onclick = function () { k.go(b.getAttribute('data-rvt')) } });
    [].forEach.call(c.querySelectorAll('[data-rva]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-rva');
      if (a === 'save') { if (window.PTH && PTH.saveProof) PTH.saveProof(D, 500, function (amt) { D.money.saved = D.money.saved || []; D.money.saved.push({ m: td().slice(0, 7), amt: amt, n: 'Saved from my review (proof checked)' }); k.save(); if (window.FX && FX.win) FX.win('AED ' + fmt(amt) + ' saved 💰', 'Your future self says thank you.'); k.go('review') }); return }
      D.ui = D.ui || {}; D.ui.mtab = a; k.save(); k.go('money') } });
  }

  // ---------- 💡 Ideas: what's coming, and ways to earn for every age ----------
  var IDEAS = [
    ['fam', '👨‍👩‍👧', 'Family & Kids mode', 'The same app on your child\'s phone, with a parent in charge.', ['A parent approves the child\'s account (parental consent) and links it to the family', 'Children see only their part: savings jar, chores and pocket money, missions, learning and income ideas', 'Property portfolio, debts and big-money tools stay locked until they are 18, or until a parent unlocks them', 'Parents see progress and cheer them on from their own Planner']],
    ['scr', '📱', 'Screen-time Guard', 'Healthy phone habits, earned like money.', ['Reads daily screen time and game time on the child\'s phone (with permission)', 'Parents set limits; games lock when the limit is reached', 'Extra minutes are earned by finishing money missions, chores and reading', 'Needs the Android app with usage access; on iPhone it uses Apple\'s Screen Time controls']],
    ['life', '🌱', 'Life journey: birth to legacy', 'One plan that grows with you for life.', ['Stages: child, teen, first job, marriage, children, first home, wealth, retirement and legacy', 'At each stage: what to learn, save, protect and own, with reminders before each big step', 'Your history and reviews stay with you, so the advice gets better every year']],
    ['ai', '🤖', 'SamAI coach that talks back', 'Ask anything about your money and get an answer from your own numbers.', ['Explains your review in plain words and answers follow-up questions', 'Monthly check-in: what went well, what to change, your next 3 steps', 'Works in your language']]];
  var KIDS = [
    ['🧒 Ages 6–11 (with a parent)', ['Pocket money for chores, tracked in a savings jar', 'Sell drawings, crafts or bracelets at a school or family market', 'Bake or lemonade stall with family and friends', 'Grow seedlings or herbs and sell them to neighbours', 'Collect cans and bottles for recycling rewards']],
    ['🧑 Ages 12–15', ['Help younger children with homework or reading', 'Pet sitting and plant watering for neighbours on holiday', 'Sell outgrown toys, books and clothes online with a parent\'s account', 'Simple designs in Canva for family and friends: invitations, posters, menus', 'Wash cars or tidy gardens on weekends']],
    ['🧑‍🎓 Ages 16–18 (where the law allows, with a parent)', ['Tutoring in a subject you are strong in', 'Edit reels and short videos for small shops and creators', 'Run social media for a local business', 'Build simple websites or learn to code and take small jobs', 'Photography for events, products and property listings', 'Holiday and part-time jobs where the law allows']],
    ['🧑‍💼 Adults: extra income', ['Rent out a room or a property', 'Sell a skill online: design, writing, video, tutoring', 'Referral and commission work', 'A small online subscription or app (see My online income)', 'Dividends from shares and rent from property: income that works while you sleep']]];
  function ideas(D, k) {
    css(); var adm = !!k.admin, want = D.ideasWant = D.ideasWant || {};
    var brief = function (x) { return 'I run the Wealth Path Planner app (planner.samsuryarealty.com, repo ChangeItSam/contents-for-real-estate, planner/ folder; Android app com.samsuryarealty.planner on Google Play). Please plan and build this idea: ' + x[2] + ' — ' + x[3] + ' Details: ' + x[4].join('; ') + '. Start with what can ship now in the web app, then the Android parts, and list anything that needs my approval (cost, permissions, Play Store policy, child privacy and parental consent).' };
    var h = '<div class="h2">💡 Ideas & coming next</div><p class="sub">The Planner is built to stay with you for life, from your children\'s first savings jar to the legacy you leave. These are on the way. Tap 🔔 to be told when one is ready.</p>' +
      IDEAS.map(function (x) { return '<div class="rv-idea"><h3>' + x[1] + ' ' + esc(x[2]) + '<span class="rv-chip">Coming soon</span></h3><p class="sub" style="margin:4px 0 0">' + esc(x[3]) + '</p><ul>' + x[4].map(function (l) { return '<li>' + esc(l) + '</li>' }).join('') + '</ul>' +
        '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn ' + (want[x[0]] ? 'ghost ' : '') + 'sm" data-idw="' + x[0] + '" style="flex:1">' + (want[x[0]] ? '✅ You\'ll be told' : '🔔 Tell me when ready') + '</button>' +
        (adm ? '<a class="btn sm" style="flex:1;text-align:center" target="_blank" rel="noopener" href="https://claude.ai/new?q=' + encodeURIComponent(brief(x)) + '">🚀 Execute this idea ›</a>' : '') + '</div></div>' }).join('') +
      '<div class="h2" style="margin-top:18px">💸 Income ideas for every age</div><p class="sub">Earning starts early. Children learn that money comes from helping people; adults add income that keeps paying. Always with a parent\'s OK for children, and only where the law allows.</p>' +
      KIDS.map(function (g) { return '<div class="rv-idea"><h3>' + esc(g[0]) + '</h3><ul>' + g[1].map(function (l) { return '<li>' + esc(l) + '</li>' }).join('') + '</ul></div>' }).join('');
    var c = k.card(h); c.classList.add('full');
    [].forEach.call(c.querySelectorAll('[data-idw]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-idw'); want[id] = want[id] ? 0 : td(); k.save(); k.go('ideas') } });
  }
  window.REVIEW = { render: render, ideas: ideas, analyse: analyse };
})();
