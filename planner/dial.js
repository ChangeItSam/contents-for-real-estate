// Goal dial (Sam, 7 Dec 2026): the first goal broken into targets — deals a month, meetings a week, calls a day —
// from the member's own numbers (commission per deal, meetings per deal, calls per meeting). It stays on screen
// as a glowing watch, fills up from what they log, and moves to the next goal once one is reached.
(function () {
  var MIN = 'pl_dialmin', HIDE = 'pl_dialhide';
  try { localStorage.removeItem(HIDE); localStorage.setItem(MIN, '1') } catch (e) {}   // every start or refresh: the meter comes back as the small bar (Sam, 21 Dec 2026)
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function ld(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }   // local date, not UTC (Dubai is 4 hours ahead)
  function td(o) { var d = new Date(); if (o) d.setDate(d.getDate() + o); return ld(d) }
  function f(n) { n = +n || 0; return n >= 1e6 ? (Math.round(n / 1e5) / 10) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? Math.round(n) + '' : (Math.round(n * 10) / 10) + '' }
  function A(n) { return (window.PLCUR&&PLCUR.lab?PLCUR.lab():'AED') + ' ' + Math.round((window.PLCUR&&PLCUR.cv?PLCUR.cv(n):(+n || 0))).toLocaleString('en-US') }
  function due(g) { var b = String(g.by || g.year || ''); if (/^\d{4}-\d{2}$/.test(b)) return new Date(+b.slice(0, 4), +b.slice(5, 7), 0); if (/^\d{4}$/.test(b)) return new Date(+b, 11, 31); var d = new Date(); d.setFullYear(d.getFullYear() + 1); return d }
  function wkKey(d) { var x = d ? new Date(d + 'T12:00:00') : new Date(); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ld(x) }
  function goals(D) {   // open goals with a number, earliest deadline first
    var L = []; if (D.goal && String(D.goal.text || '').trim() && !D.goal.done && !D.goal.reached) L.push({ id: 'main', g: D.goal });
    (D.goals || []).forEach(function (g) { if (!g.done && !g.reached && !g.auto && !g.health && !g.fam) L.push({ id: g.id, g: g }) });   // ladder rungs copied into My goals (auto) stay off the dial unless planned
    L.forEach(function (x) { var a = +x.g.amt; if (a >= 1000) { var m = Math.pow(10, Math.floor(Math.log(a) / Math.LN10) - 2), r = Math.round(a / m) * m; if (r !== a && Math.abs(r - a) / a < 3e-4) x.g.amt = r } });   // 700,015 → 700,000: leftovers of old currency round trips (Sam, 9 Dec 2026)
    L.forEach(function (x) { if (!(+x.g.amt > 0) && window.GPLAN && GPLAN.parseTarget) { var t = GPLAN.parseTarget(x.g.text); if (t.amt) { x.g.amt = t.amt; x.g.unit = x.g.unit || t.unit } } });
    return L.filter(function (x) { var B = x.g.lad || x.g.pm; return +x.g.amt > 0 || !!(B && B.params && B.params.length) })   /* career, study and other goals with levels or 5 parameters can be on the dial too (Sam, 14 Dec 2026) */.sort(function (a, b) { return due(a.g) - due(b.g) });
  }
  function GT(g) { return window.ONB && ONB.gTitle ? ONB.gTitle(g) : String(g.text || "") }
  function isComm(g) { return window.GPLAN && GPLAN.src ? GPLAN.src(g) === 'comm' : /commission/i.test(g.text || '') }
  function avgComm(D) { var ds = ((D.plan || {}).deals || []).filter(function (x) { return x.t === 'deal' && +x.comm > 0 }); return ds.length ? Math.round(ds.reduce(function (t, x) { return t + +x.comm }, 0) / ds.length) : 50000 }
  // which goal is on the dial: the earliest one; goals ending in the same year take turns, a week each (or every other day) — Sam, 7 Dec 2026
  function rotSet(G) { if (!G.length) return []; var y = due(G[0].g).getFullYear(); return G.filter(function (x) { return due(x.g).getFullYear() === y }) }
  function cfg(D) {
    var c = D.dial = D.dial || {}, G = goals(D), cur = c.pin ? G.filter(function (x) { return x.id === c.gid })[0] : null;
    if (!cur) { var RS = rotSet(G), rot = c.rot || 'w', n = Math.floor((new Date(td() + 'T12:00:00') - new Date(2024, 0, 1, 12)) / 864e5), idx = rot === 'd' ? n : Math.floor(n / 7);
      cur = rot !== 'off' && RS.length > 1 ? RS[idx % RS.length] : G[0]; c.turns = RS.length > 1 && rot !== 'off' ? RS.length : 0;
      if (cur && c.gid !== cur.id) { c.gid = cur.id; delete c.won } }
    if (!cur) return null;
    if (!c.avg) c.avg = avgComm(D); if (!c.mpd) c.mpd = 4; if (!c.cpm) c.cpm = 60; if (!c.wd) c.wd = 6; if (window.PLM && PLM.workDays && Array.isArray(D.workDays) && D.workDays.length) c.wd = D.workDays.length;
    return { c: c, id: cur.id, g: cur.g };
  }
  function useDeals(D, g) { var P = D.plan || {}; if (!(+g.amt > 0)) return false; if (g.src && !/^(in|comm|deals)$/.test(g.src)) return false; return isComm(g) || ((g.unit || 'AED') === 'AED' && (P.pro === 'realestate' || /real ?estate|realtor|broker|propert/i.test(String((D.prof || {}).role || '')) || (D.prof || {}).pay === 'comm' || (D.dial && D.dial.deals))) }
  // goals add up (Sam, 18 Dec 2026): a money goal that follows an earlier commission goal is the next step on the same ladder:
  // its target is the earlier goals plus its own, and every deal's commission since the first of them counts towards it
  // savings goals never add to a commission target; only earning goals chain (Sam, 19 Dec 2026, audit H5)
  function earnG(z) { return window.GQ && GQ.kind ? GQ.kind(z) === 'earn' : isComm(z) }
  function chainOf(D, id, g) { if ((g.unit || 'AED') !== 'AED' || !(+g.amt > 0)) return null; var me = due(g);
    var L = (D.goal ? [Object.assign({ id: 'main' }, D.goal)] : []).concat(D.goals || []).filter(function (z) { return z.id !== id && !(g.stg && +z.amt <= +g.amt && String(z.by || z.year || '').slice(0, 4) === String(g.by || g.year || '').slice(0, 4)) && !z.auto && !z.health && !z.fam && +z.amt > 0 && (z.unit || 'AED') === 'AED' && useDeals(D, z) && earnG(z) && due(z) <= me });
    if (!L.length) return null; var st0 = ''; L.forEach(function (z) { var s1 = String(z.from || z.at || '').slice(0, 7); if (/^\d{4}-\d{2}$/.test(s1) && (!st0 || s1 < st0)) st0 = s1 });
    return { add: L.reduce(function (t, z) { return t + (+z.amt) }, 0), st: st0, n: L.length, L: L } }
  function startOf(D, g) {
    var c = D.dial, key = c.gid + '|' + (g.by || g.year), sm = c.sm = c.sm || {}, d = due(g), now = new Date();
    if (c.start && c.gstart) { sm[c.gstart] = c.start; delete c.start; delete c.gstart }   // older single start → per goal
    if (sm[key]) return sm[key];
    var set = String(g.from || g.at || (now.getFullYear() + '-01')).slice(0, 7), def = d.getFullYear() === now.getFullYear() + 1 && (d - now) > 300 * 864e5 ? d.getFullYear() + '-01' : ld(now).slice(0, 7);   // a goal for next year counts from 1 January…
    return /^\d{4}-\d{2}$/.test(set) && set < def ? set : def;   // …unless it was set earlier: then deals and commission count from the month it was set (Sam, 8 Dec 2026)
  }
  function callKey(D) { var P = D.plan = D.plan || {}, cm = P.cm = P.cm || [], c = cm.filter(function (x) { return !x.off && /call/i.test(x.n || '') })[0]; if (!c) { c = { id: 'c_calls', n: 'Calls made' }; cm.push(c) } return c.id }
  window.PLCALLKEY = callKey;
  function logVal(D, day, key) { if (key === 'q') key = callKey(D); var P = D.plan || {}, L = ((P.log || {})[day] || {})[key] || 0, dr = P.draft && P.draft.date === day ? +P.draft[key] || 0 : 0; return Math.max(+L || 0, dr) }
  // 🌅 1st half (before 1 pm): calls + messages · 🌇 2nd half: follow-ups + referrals (Sam, 16 Dec 2026)
  // Counts come from today's numbers (each new count is put in the half it was logged in), goal parameters logged today, and Lead to Deal follow-ups done today.
  function halves(D, R) {
    var t = td(), h = new Date().getHours() < 13 ? 1 : 2, P = D.plan || {}, L = (P.log || {})[t] || {}, cm = P.cm || [], dl = D.dial = D.dial || {};
    var cat = function (n) { n = String(n || '').toLowerCase(); return /follow/.test(n) ? 'fu' : /referr/.test(n) ? 'ref' : /call/.test(n) ? 'call' : /whats|sms|e-?mail|message|text|\bwa\b|dm/.test(n) ? 'msg' : '' };
    var cur = { call: 0, msg: 0, fu: 0, ref: 0 }; cur.call += logVal(D, t, 'q'); cm.forEach(function (c) { var k2 = cat(c.n); if (k2 && k2 !== 'call' && !c.off) cur[k2] += logVal(D, t, c.id) });
    (R.rows || []).slice(1).forEach(function (r) { var k2 = r.h1 ? 'msg' : cat(r.nm || r.lab); if (k2 && r.k === 'd' && r.v != null) cur[k2] = Math.max(cur[k2], +r.v || 0) });   // whatever the day box already counts
    var S = dl.hv && dl.hv.d === t ? dl.hv : (dl.hv = { d: t, last: {}, h1: {}, h2: {} });
    Object.keys(cur).forEach(function (k2) { var d2 = cur[k2] - (S.last[k2] || 0); if (d2 > 0) { var hk = k2 === 'call' || k2 === 'msg' ? 1 : 2; S['h' + hk][k2] = (S['h' + hk][k2] || 0) + d2 } /* 1st half = calls & messages, 2nd half = follow-ups & referrals, whatever the time (Sam, 21 Dec 2026) */ S.last[k2] = Math.max(S.last[k2] || 0, cur[k2]) });
    var Hc = { 1: { call: S.h1.call || 0, msg: S.h1.msg || 0, fu: S.h1.fu || 0, ref: S.h1.ref || 0 }, 2: { call: S.h2.call || 0, msg: S.h2.msg || 0, fu: S.h2.fu || 0, ref: S.h2.ref || 0 } }, tg = { call: 0, msg: 0, fu: 0, ref: 0 }, lvH = { 1: { call: 0, msg: 0, fu: 0, ref: 0 }, 2: { call: 0, msg: 0, fu: 0, ref: 0 } };
    var G = (D.goals || []).concat(D.goal ? [Object.assign({ id: 'main' }, D.goal)] : []).filter(function (g) { return g.id === R.gid });
    G.forEach(function (g) { var src = g.id === 'main' ? D.goal : g, B = src && (src.lad || src.pm); if (!B || !B.params) return; B.params.forEach(function (p, i) { var k2 = cat(p.n || p.u); if (!k2) return; var per = p.per === 'd' ? 1 : p.per === 'w' ? 1 / (dl.c && dl.c.wd || 6) : 1 / 26; tg[k2] += Math.ceil((+p.of || 0) * per); (B.log || []).forEach(function (l) { if (l.i === i && l.d === t) lvH[l.h || 1][k2] += +l.n || 0 }) }) });
    (R.rows || []).slice(1).forEach(function (r) { var k2 = cat(r.nm || r.lab); if (!k2 || tg[k2] || !r.of) return; tg[k2] = Math.ceil(r.of * (r.k === 'd' ? 1 : r.k === 'w' ? 1 / (dl.c && dl.c.wd || 6) : 1 / 26)) });   // targets from the goal's own month / week / day numbers
    Object.keys(lvH[1]).forEach(function (k2) { var a = Hc[1][k2] + Hc[2][k2], b = lvH[1][k2] + lvH[2][k2]; if (b >= a && b > 0) { Hc[1][k2] = lvH[1][k2]; Hc[2][k2] = lvH[2][k2] } });   // the same call logged both ways counts once, in the half it was logged (Sam, 16 Dec 2026)
    var C = D.crm; if (C && C.tasks) { var due = 0; C.tasks.forEach(function (tk) { if (tk.st === 'open' && tk.due <= t) due++; if (tk.st === 'done' && String(tk.endAt || '').slice(0, 10) === t) { var hh = new Date(tk.endAt).getHours() < 13 ? 1 : 2; Hc[hh].fu++; due++ } }); if (!tg.fu && !R.pmode && R.mode !== 'lad') tg.fu = due;
      (C.opps || []).forEach(function (o) { if (!/referr/i.test(o.src || '')) return; var a = (o.acts || []).filter(function (x) { return String(x.d).slice(0, 10) === t })[0]; if (a) Hc[new Date(a.d).getHours() < 13 ? 1 : 2].ref++ }) }
    S.tg = tg;
    var tile = function (x) { var A1 = x === 1 ? ['msg', 'msg'] : ['fu', 'ref'], T2 = function (k3) { return Hc[1][k3] + Hc[2][k3] }, v = x === 1 ? T2('msg') : T2(A1[0]) + T2(A1[1]), of = x === 1 ? tg.msg : tg[A1[0]] + tg[A1[1]];   // 1st half: messages · 2nd half: follow-ups + referrals · calls count for the whole day (Sam, 16 Dec 2026)
      return { half: x, ic: x === 1 ? '🌅' : '🌇', v: v, of: of || null, col: x === 1 ? '#FFB547' : '#9B8CFF', sub: x === 1 ? '💬 ' + T2('msg') : '🔁 ' + T2('fu') + ' · 🤝 ' + T2('ref'), now: h === x } };
    var OUT = [tile(1), tile(2)]; try { var MXg = window.FOCUS && R.g ? FOCUS.mx(R.g) : null; if (MXg) OUT = OUT.filter(function (x) { return x.half === 1 ? MXg.h1 : MXg.h2 }) } catch (eM) {} /* 🌅/🌇 can be switched off on the goal (Sam, 26 Dec 2026) */ if (R.pmode || R.mode === 'lad') { var has = {}; (R.rows || []).slice(1).forEach(function (r) { var k2 = cat(r.nm || r.u || r.lab); if (k2) has[k2] = 1 });
      OUT = OUT.filter(function (x) { return x.half === 1 ? has.msg : has.fu || has.ref }) }   // half tiles only for what the goal's parameters count (Sam, 16 Dec 2026)
    if ((R.rows || []).some(function (r) { return r.h1 || /^1st half/i.test(r.nm || '') })) OUT = OUT.filter(function (x) { return x.half !== 1 });   // no separate 1st half tile: the messages tile is it
    return OUT;
  }
  // a goal's own parameters as goal-meter rows (Sam, 16 Dec 2026): month first, then week, then today; at most 8
  function pmSort(MS) { var ord = { m: 0, w: 1, d: 2 }; return MS.map(function (m, i) { return [m, i] }).sort(function (a, b) { return ((ord[a[0].k] || 0) - (ord[b[0].k] || 0)) || a[1] - b[1] }).map(function (x) { return x[0] }).slice(0, 8) }
  function lvRow(m) { var fu2 = function (n, u) { return u === 'AED' ? A(n) : f(n) }, wn = m.k === 'm' ? 'This month' : m.k === 'w' ? 'This week' : 'Today', l = Math.max(0, Math.ceil(m.of - m.v));
    var isMsg = m.u !== 'AED' && /whats|sms|e-?mail|message/i.test((m.nm || '') + ' ' + (m.u || ''));   /* the messages counter IS the 1st half tile (Sam, 21 Dec 2026) */
    return { lg: 'lv', gid: m.gid, pi: m.pi, u: m.u, k: m.k, ic: isMsg ? '🌅' : m.ic, nm: isMsg ? '1st half' : m.nm, h1: isMsg ? 1 : 0, col: m.col, lab: 'Each ' + (m.k === 'm' ? 'month' : m.k === 'w' ? 'week' : 'day') + ': ' + fu2(m.of, m.u) + ' ' + (m.u === 'AED' ? '' : String(m.u || m.nm).toLowerCase()), t: fu2(m.of, m.u), v: m.v, of: m.of, show: wn + ': ' + fu2(m.v, m.u) + ' done · ' + (l ? '<b class="gd-pend">' + fu2(l, m.u) + ' pending</b>' : '✅ done') } }
  function pmOnly(D, R, x) {   // the goal has parameters: show them instead of the worked-out deals / meetings / calls
    var B = R.g.lad || R.g.pm; if (!B || !B.params || !B.params.length) return R;
    var MS = []; try { MS = window.LVL ? LVL.meters(D).filter(function (m) { return m.gid === x.id }) : [] } catch (e) {} if (!MS.length) return R;
    MS = pmSort(MS); var hasDeal = MS.some(function (m) { return /\bdeal|clos/i.test(m.nm + ' ' + m.u) }), keep = hasDeal ? [] : R.rows.slice(1).filter(function (r) { return r.lg === 'deal' });   // the deal row stays: it is the goal itself
    var sh3 = function (n) { n = String(n); return n.length > 14 ? n.slice(0, 13) + '…' : n }, per = function (k2) { return k2 === 'm' ? ' this month' : k2 === 'w' ? ' this week' : ' today' };
    // deals: the Deals parameter and the goal count the same deals (Sam, 16 Dec 2026)
    var dl = MS.filter(function (m) { return /\bdeal|clos/i.test(m.nm + ' ' + m.u) })[0], g0 = R.rows[0];
    if (dl) { var ym = td().slice(0, 7), wk0 = wkKey(), DL = ((D.plan || {}).deals || []).filter(function (d2) { return d2.t === 'deal' }), mD = DL.filter(function (d2) { return String(d2.date).slice(0, 7) === ym }).length;
      dl.v = dl.k === 'm' ? mD : dl.k === 'w' ? DL.filter(function (d2) { return d2.date >= wk0 && d2.date <= td() }).length : dl.k === 'd' ? DL.filter(function (d2) { return d2.date === td() }).length : dl.v;   /* deals = the real deals in your Deals list, nothing typed (Sam, 22 Dec 2026) */
      if (g0 && g0.v != null && g0.of && g0.of <= 1000 && /deal/i.test(String(R.g.unit || '') + ' ' + String(R.g.text || '') + ' ' + String(g0.t || '')) && dl.v > g0.v) { g0.v = dl.v; g0.show = String(g0.show || '').replace(/^\d+/, String(dl.v)) } }
    R.rows = [R.rows[0]].concat(keep, MS.map(lvRow)); R.pmode = 1;
    // deals are one number everywhere (Sam, 16 Dec 2026): the Deals parameter logs through the deal form, counts real deals, and the 🏆 goal counts the same deals
    var ym = td().slice(0, 7), real = ((D.plan || {}).deals || []).filter(function (d) { return d.t === 'deal' && String(d.date).slice(0, 7) === ym }).length, dealGoal = /\bdeal/i.test(String(R.g.text || '') + ' ' + (R.g.unit || '')) || R.mode === 'comm';
    R.rows.slice(1).forEach(function (r) { if (r.lg === 'lv' && /\bdeal|clos/i.test(r.nm + ' ' + r.u)) { r.lg = 'deal'; r.v = Math.max(+r.v || 0, real) } });
    var dr = R.rows.slice(1).filter(function (r) { return r.lg === 'deal' })[0], g0 = R.rows[0];
    if (dr && dealGoal && R.mode !== 'comm' && g0.of && g0.of <= 1000 && g0.v != null) g0.v = Math.max(+g0.v || 0, Math.min(dr.v, g0.of));
    R.lbm = R.rows.map(function (r, i) { return i === 0 ? '🏆 Goal' : r.ic + ' ' + esc(sh3(r.nm || (r.lg === 'deal' ? 'Deals' : ''))) + per(r.k) });
    R.lbs = R.rows.map(function (r, i) { return i === 0 ? '🏆' : r.ic + ' ' + (r.k === 'm' ? 'mo' : r.k === 'w' ? 'wk' : 'day') });
    R.units = R.rows.map(function (r) { return r.lg === 'deal' ? 'deals' : r.u === 'AED' ? 'AED' : esc(String(r.u || r.nm || '').toLowerCase()) });
    R.rows.forEach(function (r) { r.pct = r.of && r.v != null ? Math.min(100, Math.round(r.v / r.of * 100)) : null }); return R }
  // 🏆 ring timing (Sam, 16 Dec 2026): slides in from the left when the app opens, stays 5 minutes, slides slowly back out, hidden 1 minute, again and again
  var RG0 = Date.now(), RGT = null;
  function rgShown() { var P = window.PLRG || [300000, 360000], t = Date.now() - RG0 - 600; return t >= 0 && t % P[1] < P[0] }
  function rgSet(el, fresh) { var on = rgShown(); if (fresh) { el.classList.add('rg-now'); el.classList.toggle('rg-out', !on); el.offsetWidth; el.classList.remove('rg-now') } else if (on === el.classList.contains('rg-out')) { el.classList.toggle('rg-in', on); el.classList.toggle('rg-out', !on) }
    if (!RGT) RGT = setInterval(function () { var r = document.querySelector('#gdial .gd-ring'); if (r) rgSet(r, false) }, 1000) }
  // a goal with a first stage (Sam, 19 Dec 2026): the goal ring fills toward stage 1, then toward the whole number; the plan still works out the whole number
  function calc(D) { var R = null; try { R = calc0(D) } catch (e) { R = null }
    // the goal meter never disappears: if this week's goal can't be worked out, it shows the main goal (Sam, 19 Dec 2026)
    // and if the main goal can't be worked out either, the next goal that can (Sam, 19 Dec 2026: the meter was gone after reopening)
    if (!R && D) { D.dial = D.dial || {}; var sv = [D.dial.gid, D.dial.pin], L = []; try { L = goals(D) } catch (e) {} if (D.goal && String(D.goal.text || '').trim() && !L.some(function (x) { return x.id === 'main' })) L.unshift({ id: 'main' });
      for (var i = 0; i < L.length && !R; i++) { D.dial.gid = L[i].id; D.dial.pin = 1; try { R = calc0(D) } catch (e) { R = null } if (R) R.gid = L[i].id }
      D.dial.gid = sv[0]; D.dial.pin = sv[1]; if (sv[0] === undefined) delete D.dial.gid; if (sv[1] === undefined) delete D.dial.pin }
    try { var g = R && R.g, t = g && g.stg, r0 = R && R.rows && R.rows[0];
      if (t && +t.amt > 0 && +g.amt > +t.amt && r0 && r0.k === 'goal' && r0.v != null) { var s = +t.amt, got = +r0.v || 0, nm = t.n ? ' · ' + esc(String(t.n).slice(0, 40)) : '';
        R.stg = { amt: s, n: t.n || '', done: got >= s };
        if (got < s) { r0.of = s; r0.pct = Math.min(100, Math.round(got / s * 100)); r0.show = '🪜 Stage 1' + nm + ': ' + A(got) + ' of ' + A(s) + ' · then ' + A(+g.amt - s) + ' more' }
        else r0.show = '✅ Stage 1 done · ' + A(got) + ' of ' + A(+g.amt) + ' · ' + A(Math.max(0, +g.amt - got)) + ' to go' } } catch (e) {} return R }
  function calc0(D) {
    var x = cfg(D); if (!x) return null; var c = x.c, g = x.g, T = +g.amt, st = startOf(D, g), end = due(g), CH = chainOf(D, x.id, g); if (CH) { T += CH.add; if (CH.st && CH.st < st) st = CH.st }
    var s0 = new Date(st + '-01T00:00:00'), now = new Date();
    var days = Math.max(1, Math.round((end - s0) / 864e5) + 1), months = Math.max(1, (end.getFullYear() - s0.getFullYear()) * 12 + end.getMonth() - s0.getMonth() + 1), weeks = days / 7, wdays = days * c.wd / 7;
    var ym = td().slice(0, 7), wk = wkKey(), today = td(), P = D.plan || {}, started = now >= s0, R = { D: D, g: g, gid: x.id, c: c, T: T, ch: CH, st: st, end: end, started: started, startsIn: Math.ceil((s0 - now) / 864e5), chainAdd: CH ? CH.add : 0, chainN: CH ? CH.n : 0 };
    if (!(T > 0) && (g.lad || g.pm)) {   // a goal in levels or measured by its 5 parameters (Sam, 14 Dec 2026)
      var LD = g.lad, Lv = LD && LD.levels || [], dn = Lv.filter(function (l) { return l.done }).length, nx = Lv.filter(function (l) { return !l.done })[0];
      var MS = []; try { MS = window.LVL ? LVL.meters(D).filter(function (m) { return m.gid === x.id }) : [] } catch (e) {}
      MS = pmSort(MS);   /* every parameter set in the goal, nothing else (Sam, 16 Dec 2026) */
      var pcs = MS.map(function (m) { return Math.min(1, m.v / (m.of || 1)) }), avg = pcs.length ? Math.round(pcs.reduce(function (t, v) { return t + v }, 0) / pcs.length * 100) : 0;
      var fu2 = function (n, u) { return u === 'AED' ? A(n) : f(n) };
      R.mode = 'lad';
      R.rows = [Lv.length ? { k: 'goal', ic: '🏆', lab: 'Goal', t: Lv.length + ' levels by ' + end.toLocaleString('en-US', { month: 'short', year: 'numeric' }), v: dn, of: Lv.length, show: 'Level ' + dn + ' of ' + Lv.length + (nx ? ' · next: ' + esc(nx.n) : ' · ✅ all done'), col: '#F3C448' }
        : { k: 'goal', ic: '🏆', lab: 'Goal', t: 'by ' + end.toLocaleString('en-US', { month: 'short', year: 'numeric' }), v: avg, of: 100, show: avg + '% of this period\'s targets done', col: '#F3C448' }].concat(MS.map(function (m) {
        var wn = m.k === 'm' ? 'This month' : m.k === 'w' ? 'This week' : 'Today', l = Math.max(0, Math.ceil(m.of - m.v));
        return lvRow(m) }));
      R.sub0 = Lv.length ? 'level ' + dn + ' of ' + Lv.length : avg + '% done';
      var sh3 = function (n) { n = String(n); return n.length > 14 ? n.slice(0, 13) + '…' : n };
      R.lbm = R.rows.map(function (r, i) { return i === 0 ? (Lv.length ? '🪜 Levels' : '🏆 Goal') : r.ic + ' ' + esc(sh3(r.nm)) + (r.k === 'm' ? ' this month' : r.k === 'w' ? ' this week' : ' today') });
      R.lbs = R.rows.map(function (r, i) { return i === 0 ? (Lv.length ? '🪜' : '🏆') : r.ic + ' ' + (r.k === 'm' ? 'mo' : r.k === 'w' ? 'wk' : 'day') });
      R.units = R.rows.map(function (r) { return r.u === 'AED' ? 'AED' : esc(String(r.u || r.nm || '').toLowerCase()) });
      R.rows.forEach(function (r) { r.pct = r.of && r.v != null ? Math.min(100, Math.round(r.v / r.of * 100)) : null });
      return R;
    }
    var reDeal = useDeals(D, g) || !!CH;   // money goals for agents: broken into deals, meetings and calls (Sam, 7 Dec 2026)
    if (window.FLOWP && g.chain && !g.chain.auto && g.chain.L && g.chain.L.length > 1) {   // the person's own goal flow (📐 My flow)
      var F = FLOWP.calc(D, g), S2 = F.rows, top = S2[0], mid = S2.length > 2 ? S2[1] : null, last = S2[S2.length - 1], isM = F.isM, fu = function (n) { return isM ? A(n) : f(n) };
      var pend2 = function (r) { var need = Math.ceil(r.need - 1e-9), l = Math.max(0, need - r.done); return f(r.done) + ' done · ' + (l ? '<b class="gd-pend">' + l + ' ' + esc(String(r.n).toLowerCase()) + ' pending</b>' : '✅ done') };
      var icU = function (n, ic) { n = String(n || '').toLowerCase(); return /operat|procedur|surg|patient/.test(n) ? '🩺' : /referr/.test(n) ? '🤝' : /follow/.test(n) ? '🔁' : /review/.test(n) ? '⭐' : /enquir|booking/.test(n) ? '📥' : /visit|talk/.test(n) ? '🗣️' : /student|lesson/.test(n) ? '🎓' : /meet|viewing|appoint|consult|interview/.test(n) ? '👥' : /\bcall|phone/.test(n) ? '📞' : /deal|sale|clos/.test(n) ? '🤝' : /message|whatsapp|sms|email|outreach|dm/.test(n) ? '💬' : /lead|prospect/.test(n) ? '🎯' : /client|customer/.test(n) ? '👤' : /proposal|quote/.test(n) ? '📄' : /table|cover/.test(n) ? '🍽️' : /hour|session|class|lesson/.test(n) ? '⏱️' : /post|reel|video|content/.test(n) ? '📣' : /trip|order|deliver/.test(n) ? '🚕' : ic };   // the emoji says what it is (Sam, 14 Dec 2026)
      var mk = function (k, ic, r, when, col) { var need = Math.ceil(r.need - 1e-9), mp = FLOWP.mOf ? FLOWP.mOf(g.chain.L[r.i] || {}, r.i) : (g.chain.L[r.i] || {}).m; return { mk: mp, lg: mp === 'deals' ? 'deal' : mp === 'meet' ? 'meet' : mp === 'q' ? 'q' : 'fp', k: k, ic: icU(r.n, ic), lab: 'Each ' + (k === 'm' ? 'month' : k === 'w' ? 'week' : 'day') + ': ' + need + ' ' + String(r.n).toLowerCase(), t: need + ' ' + r.n, v: r.done, of: need, show: when + ': ' + pend2(r), col: col, nm: r.n, fi: r.i } };
      if (mid && !g.chain.meter) { mid.per = 'w'; mid.need = mid.w; mid.done = mid.done }
      R.mode = 'flow'; R.rows = [{ k: 'goal', ic: '🏆', lab: 'Goal', t: fu(F.target) + ' by ' + end.toLocaleString('en-US', { month: 'short', year: 'numeric' }), v: F.got, of: F.target, show: fu(F.got) + ' of ' + fu(F.target) + (isM ? ' · ' + A(F.left / F.M) + ' a month' : ''), col: '#F3C448' }];
      if (g.chain.meter) { R.meter = 1; var PK2 = { q: ['m', '📅', 'This quarter'], mo: ['m', '📅', 'This month'], w: ['w', '🗓️', 'This week'], d: ['d', '☀️', 'Today'] }, CL = ['#4DA3FF', '#3CE6D2', '#7CF29C', '#B98CFF', '#F3C448'];   // 🎛️ goal meter: every number the person picked, each at its own pace (Sam, 22 Dec 2026)
        S2.slice(0, 5).forEach(function (r, j) { if (r.money) return; var z = PK2[r.per] || PK2.w, row = mk(z[0], z[1], r, z[2], CL[j % 5]); if (r.per === 'q') row.lab = row.lab.replace('Each month', 'Each quarter'); R.rows.push(row) }) }
      else R.rows = R.rows.concat([mk('m', '📅', top, 'This month', '#4DA3FF')]).concat(mid ? [mk('w', '🗓️', mid, 'This week', '#3CE6D2')] : []).concat([mk('d', '☀️', last, 'Today', '#7CF29C')]);
      /* one target everywhere: when a goal sets "Close 4 deals a month" (or meetings a week, calls a day), the tile uses that number, the same as inside (Sam, 22 Dec 2026) */
      try { if (window.LVL && LVL.meters) { var LM = LVL.meters(D) || [], kd = function (x) { var n = String((x.nm || '') + ' ' + (x.u || '')).toLowerCase(); return /\bdeal|clos/.test(n) ? 'deals' : /meet|viewing|appoint/.test(n) ? 'meet' : /\bcall/.test(n) ? 'q' : '' };
        R.rows.forEach(function (r, i) { if (!i || !r.mk || ['deals', 'meet', 'q'].indexOf(r.mk) < 0) return; var hit = LM.filter(function (x) { return x.u !== 'AED' && kd(x) === r.mk && x.k === r.k })[0]; if (hit && +hit.of > 0) { r.of = +hit.of; if (r.mk === 'deals') r.v = hit.v; r.lab = String(r.lab).replace(/: \d+ /, ': ' + r.of + ' '); r.t = r.of + ' ' + r.nm; r.show = (r.k === 'm' ? 'This month' : r.k === 'w' ? 'This week' : 'Today') + ': ' + (r.v >= r.of ? 'done ✓' : (r.of - r.v) + ' to go') } }) } } catch (e) {}
      R.rows.forEach(function (r, i) { if (i && r.k === 'd' && !r.h1 && (r.mk === 'msg' || /message|whats|sms|e-?mail|outreach|\bdm/i.test(String(r.nm || '') + ' ' + String(r.t || '')))) { r.h1 = 1; r.ic = '🌅' } });   /* My flow too: the messages tile IS the 1st half tile, no second one (Sam, 22 Dec 2026) */
      var sh = function (n) { n = String(n); return n.length > 9 ? n.slice(0, 8) + '…' : n };
      R.lbm = R.rows.map(function (r, i) { return i === 0 ? '🏆 Goal' : r.ic + ' ' + (r.h1 ? '1st half · ' : '') + esc(r.nm) + (r.k === 'm' ? ' this month' : r.k === 'w' ? ' this week' : ' today') }); R.lbs = R.rows.map(function (r, i) { return i === 0 ? '🏆' : r.ic + ' ' + (r.k === 'm' ? 'mo' : r.k === 'w' ? 'wk' : 'day') }); R.units = R.rows.map(function (r) { return esc(String(r.nm || '').toLowerCase()) });
      R.rows.forEach(function (r) { r.pct = r.of && r.v != null ? Math.min(100, Math.round(r.v / r.of * 100)) : null });
      return pmOnly(D, R, x);
    }
    if (reDeal) {
      // his own chain: amount a month ÷ his average deal = deals a month; × meetings a deal; × calls a meeting
      var mAmt = T / months, dM = Math.max(1, Math.ceil(mAmt / Math.max(1, c.avg))), mM = dM * c.mpd, mW = Math.max(1, Math.ceil(mM * 12 / 52)), cW = mW * c.cpm, cD = Math.ceil(cW / c.wd);
      var deals = dM * months, meets = mM * months, calls = cW * Math.ceil(weeks);
      var dealAmt = (P.deals || []).filter(function (d) { return d.t === 'deal' && d.date >= st + '-01' && d.date <= ld(end) }).reduce(function (t, d) { return t + (+d.comm || 0) }, 0);
      // the commission of every deal closed counts straight away, received or not (Sam, 8 Dec 2026); money-in goals still count other income when that is more
      var got = Math.max(dealAmt, window.GPLAN && GPLAN.src && GPLAN.track && GPLAN.src(g) !== 'comm' ? (+GPLAN.track(D, g).got || 0) : 0);
      var mDeals = (P.deals || []).filter(function (d) { return d.t === 'deal' && String(d.date).slice(0, 7) === ym }).length;
      var wMeet = 0; for (var i = 0; i < 7; i++) { var dd = new Date(wk + 'T12:00:00'); dd.setDate(dd.getDate() + i); var k2 = ld(dd); if (k2 > today) break; wMeet += logVal(D, k2, 'meet') }
      var tCalls = logVal(D, today, 'q'), pend = function (n, of, w) { var l = Math.max(0, of - n); return n + ' done · ' + (l ? '<b class="gd-pend">' + l + ' ' + w + ' pending</b>' : '✅ done') };
      R.mode = 'comm'; R.need = { deals: deals, meets: meets, calls: calls, dM: dM, mM: mM, mW: mW, cW: cW, cD: cD, mAmt: mAmt };
      R.rows = [
        { k: 'goal', ic: '🏆', lab: 'Goal', t: A(T) + ' by ' + end.toLocaleString('en-US', { month: 'short', year: 'numeric' }), v: got, of: T, show: A(got) + ' of ' + A(T) + ' · ' + A(mAmt) + ' a month', col: '#F3C448' },
        { lg: 'deal', k: 'm', ic: '🤝', lab: 'Each month: ' + dM + ' deal' + (dM > 1 ? 's' : ''), t: dM + ' deals a month', v: mDeals, of: dM, show: 'This month: ' + pend(mDeals, dM, dM - mDeals === 1 ? 'deal' : 'deals'), col: '#4DA3FF' },
        { lg: 'meet', k: 'w', ic: '👥', lab: 'Each week: ' + mW + ' meeting' + (mW > 1 ? 's' : ''), t: mW + ' meetings a week', v: wMeet, of: mW, show: 'This week: ' + pend(wMeet, mW, mW - wMeet === 1 ? 'meeting' : 'meetings'), col: '#3CE6D2' },
        { lg: 'q', k: 'd', ic: '📞', lab: 'Each day: ' + cD + ' calls', t: cD + ' calls a day (' + cW + ' a week)', v: tCalls, of: cD, show: 'Today: ' + pend(tCalls, cD, 'calls') + ' · ' + cW + ' calls a week', col: '#7CF29C' }];
    } else {
      var tr = window.GPLAN && GPLAN.track ? GPLAN.track(D, g) : { got: +g.got || 0 }, left = Math.max(0, T - tr.got);
      R.mode = 'amt'; var u = g.unit || 'AED', fmtU = function (n) { return u === 'AED' ? A(n) : f(n) + ' ' + u };
      R.rows = [
        { k: 'goal', ic: '🏆', lab: 'Goal', t: fmtU(T) + ' by ' + end.toLocaleString('en-US', { month: 'short', year: 'numeric' }), v: tr.got, of: T, show: fmtU(tr.got) + ' of ' + fmtU(T), col: '#F3C448' },
        { k: 'm', ic: '📅', lab: 'Each month', t: fmtU(left / months), v: null, of: 0, show: fmtU(left / months) + ' a month', col: '#4DA3FF' },
        { k: 'w', ic: '🗓️', lab: 'Each week', t: fmtU(left / weeks), v: null, of: 0, show: fmtU(left / weeks) + ' a week', col: '#3CE6D2' },
        { k: 'd', ic: '☀️', lab: 'Each working day', t: fmtU(left / wdays), v: null, of: 0, show: fmtU(left / wdays) + ' a day', col: '#7CF29C' }];
    }
    R.rows.forEach(function (r) { r.pct = r.of && r.v != null ? Math.min(100, Math.round(r.v / r.of * 100)) : null });
    return pmOnly(D, R, x);   // any goal with parameters: the meter shows those (Sam, 16 Dec 2026)
  }
  // the watch: four glowing rings, outside in = goal, month, week, today
  function watch(R, size) {
    var cx = size / 2, sw = size * 0.065, gap = sw * 1.45, h = '';
    R.rows.forEach(function (r, i) { var rad = cx - sw / 2 - 4 - i * gap, C = 2 * Math.PI * rad, p = r.pct == null ? 0 : r.pct;
      h += '<circle cx="' + cx + '" cy="' + cx + '" r="' + rad + '" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="' + sw + '"/>' +
        '<circle cx="' + cx + '" cy="' + cx + '" r="' + rad + '" fill="none" stroke="' + r.col + '" stroke-width="' + sw + '" stroke-linecap="' + (p ? 'round' : 'butt') + '" stroke-dasharray="' + (C * p / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cx + ')" style="filter:drop-shadow(0 0 ' + (sw * 0.6) + 'px ' + r.col + ')"/>' });
    var g0 = R.rows[0];
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" class="gd-svg">' + h + '<text x="' + cx + '" y="' + (cx - size * 0.01) + '" text-anchor="middle" fill="#fff" font-family="Montserrat,system-ui" font-weight="900" font-size="' + (size * 0.15) + '">' + (g0.pct || 0) + '%</text><text x="' + cx + '" y="' + (cx + size * 0.11) + '" text-anchor="middle" fill="#F3DC97" font-family="Montserrat,system-ui" font-weight="700" font-size="' + (size * 0.065) + '">' + esc(f(g0.v)) + ' / ' + esc(f(g0.of)) + '</text></svg>';
  }
  function css() {
    if (document.getElementById('gd-css')) return; var s = document.createElement('style'); s.id = 'gd-css';
    s.textContent = '#gdial{position:fixed;z-index:60;left:0;right:0;bottom:0;color:#E8EEF7;font:600 12.5px/1.35 Montserrat,system-ui,sans-serif;padding:34px 18px 12px;pointer-events:none;' +
      'background:linear-gradient(to bottom,rgba(6,14,30,0) 0,rgba(6,14,30,.9) 30px,rgba(7,17,36,.97) 56px,rgba(7,17,36,.98) 100%);' +
      '}' +
      '#gdial>*{pointer-events:auto}#gdial::before{content:"";position:absolute;left:0;right:0;bottom:6px;height:70%;background:radial-gradient(60% 80% at 50% 70%,rgba(255,210,63,.16),transparent 70%);pointer-events:none;animation:gdglow 3.6s ease-in-out infinite}' +
      '@keyframes gdglow{0%,100%{opacity:.55}50%{opacity:1}}' +
      '#gdial .gd-full{position:relative;max-width:1180px;margin:0 auto;display:flex;align-items:center;gap:18px}#gdial .gd-t{min-width:0;flex:0 1 230px}#gdial .gd-t b{display:block;color:#F3DC97;font-size:11px;letter-spacing:.08em;text-transform:uppercase}#gdial .gd-t span{display:block;color:#fff;font-weight:800;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gdial .gd-t em{display:block;font-style:normal;color:#3ce6d2;font-size:11.5px}' +
      '#gdial .gd-rows{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}#gdial .gd-row{margin:0}#gdial .gd-row i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:middle;box-shadow:0 0 8px currentColor}#gdial .gd-row b{color:#fff}#gdial .gd-row b.gd-pend,.gd-card b.gd-pend{color:#FF9F5A}#gdial .gd-row small{display:block;color:#AFC0D8;font-weight:600;font-size:11px;line-height:1.3}#gdial .gd-pc{float:right;font-weight:900}' +
      '#gdial .gd-row .gd-bar{height:5px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:4px}#gdial .gd-row .gd-bar i{display:block;width:0;height:100%;margin:0;border-radius:5px;vertical-align:top}' +
      '#gdial .gd-btn{background:none;border:0;color:#9FB2CF;font:800 15px Montserrat;cursor:pointer;padding:2px 6px}' +
      '#gdial .gd-hide{position:absolute;top:-9px;right:-6px;width:22px;height:22px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:#0E1F3D;color:#fff;font-size:11px;line-height:20px;padding:0;text-align:center;cursor:pointer;z-index:3;opacity:.85}#gdial .gd-hide:hover{opacity:1}#gdial.min .gd-hide{display:block}' +
      '#gdial .gd-mini{position:relative;display:grid;grid-template-columns:auto repeat(calc(var(--gdn,3) + 1),minmax(0,1fr)) auto;align-items:center;gap:10px;cursor:pointer;width:100%}#gdial .gd-mb{min-width:0;padding:7px 12px;border-radius:12px;background:#0d1a33;border:1px solid rgba(255,255,255,.08)}#gdial .gd-mb small{display:block;font:800 11.5px/1.2 Montserrat,system-ui;color:#AFC0D8;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gdial .gd-mb strong{display:block;font:900 24px/1.15 Montserrat,system-ui;white-space:nowrap}@media (max-width:999px){#gdial .gd-one>.gd-mb:not(:first-of-type) em{color:#8a7a55!important;font-weight:700!important}#gdial .gd-mini.gd-one>.gd-mb.gd-ring{position:absolute!important;left:-6px;top:-74px;transform:none;width:69px;height:69px;padding:0!important;border-radius:50%!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:0;grid-column:auto!important;z-index:2;text-align:center}#gdial .gd-mini.gd-one>.gd-mb.gd-ring{transition:transform 6s ease-in,opacity 6s ease-in}#gdial .gd-mini.gd-one>.gd-mb.gd-ring.rg-out{transform:translateX(-135%)!important;opacity:0}#gdial .gd-mini.gd-one>.gd-mb.gd-ring.rg-in{transition:transform 1.4s cubic-bezier(.2,.8,.2,1),opacity 1.2s}#gdial .gd-mini.gd-one>.gd-mb.gd-ring.rg-now{transition:none!important}#gdial .gd-ring svg{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px)}#gdial .gd-mini.gd-one>.gd-mb.gd-ring>:not(svg){position:relative;display:block!important;margin:0!important;white-space:nowrap!important;line-height:1.1!important;flex:none!important}#gdial .gd-mini.gd-one>.gd-mb.gd-ring small{font:800 8px Montserrat,system-ui!important;color:#8a7a55!important}#gdial .gd-mini.gd-one>.gd-mb.gd-ring strong{font:900 16px Montserrat,system-ui!important;color:#B8860B!important}#gdial .gd-mini.gd-one>.gd-mb.gd-ring em{font:800 8px Montserrat,system-ui!important;color:#8a7a55!important}#gdial .gd-mini.gd-one>.gd-mb:not(.gd-ring)>*{flex:none!important;margin:0!important;line-height:1.25!important}#gdial .gd-one{gap:4px!important}#gdial .gd-one>.gd-mb:not(:first-of-type){display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:center;text-align:center;padding:4px 2px!important;min-width:0}#gdial .gd-one>.gd-mb:not(:first-of-type) small,#gdial .gd-one>.gd-mb:not(:first-of-type) strong,#gdial .gd-one>.gd-mb:not(:first-of-type) em{display:block!important;max-width:100%;white-space:nowrap!important;overflow:hidden!important;text-overflow:clip}#gdial .gd-one>.gd-mb:not(:first-of-type) small{font-size:10px!important}#gdial .gd-one>.gd-mb:not(:first-of-type) em{font-size:9.5px!important}#gdial .gd-one .gd-dc{display:inline}#gdial .gd-one .gd-dc i{font-size:.78em!important}#gdial .gd-one .gd-dc+.gd-dc{margin-left:2px}#gdial .gd-one .gd-dc b{font:inherit;color:inherit}}#gdial .gd-day{grid-column:1/-1;display:block!important;padding:5px 7px!important}#gdial .gd-day .gd-dt{display:none!important}#gdial .gd-dh{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px}#gdial .gd-dh>.gd-hf:last-child{flex:1.3}#gdial .gd-hf{min-width:0;border-radius:10px;padding:3px 6px 4px;border:1px solid rgba(243,196,72,.25);cursor:pointer}#gdial .gd-hf.now{border-color:rgba(243,196,72,.8);background:rgba(243,196,72,.1)}#gdial .gd-hf>small{display:block!important;font:800 10.5px/1.2 Montserrat,system-ui!important;letter-spacing:.02em!important;text-transform:uppercase;color:#AFC0D8;white-space:nowrap;overflow:hidden}#gdial .gd-hf>div{display:flex;justify-content:space-between;gap:6px;white-space:nowrap}#gdial .gd-dc{display:inline-flex;align-items:baseline;gap:2px;min-width:0;cursor:pointer}#gdial .gd-dc i{font-style:normal;font-size:15px}#gdial .gd-dc b{font:900 clamp(13px,4vw,18px)/1.15 Montserrat,system-ui}#gdial .gd-dc i{font-size:13px!important}#gdial .gd-dc u{text-decoration:none;font:800 clamp(10px,3vw,12px) Montserrat,system-ui;color:#AFC0D8}@media (min-width:1000px){#gdial .gd-day{grid-column:span 2}}#gdial .gd-hv.now{border-color:rgba(255,210,63,.55)!important}#gdial .gd-mb em{display:block;font:700 12px/1.2 Montserrat,system-ui;font-style:normal;color:#FF9F5A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gdial .gd-up{font:900 20px Montserrat;color:#9FB2CF;padding:0 6px}@media (max-width:999px){#gdial .gd-mini{grid-template-columns:repeat(var(--gdc,3),minmax(0,1fr));gap:5px}#gdial .gd-mini>.gd-mb:first-of-type{grid-column:1/-1;display:flex!important;flex-wrap:nowrap;align-items:baseline;gap:10px;padding:5px 12px!important}#gdial .gd-mini>.gd-mb:first-of-type small,#gdial .gd-mini>.gd-mb:first-of-type strong,#gdial .gd-mini>.gd-mb:first-of-type em{display:inline-block!important;width:auto}#gdial .gd-mini>.gd-mb:first-of-type strong{font-size:20px}#gdial .gd-mini>.gd-mb:first-of-type em{margin-left:auto}#gdial .gd-mini>.gd-mb:not(:first-of-type) strong{font-size:clamp(13px,4vw,18px)}#gdial .gd-mini>.gd-mb:not(:first-of-type){padding:5px 5px}#gdial .gd-mini>svg,#gdial .gd-up{display:none}#gdial .gd-mb{padding:6px 7px}#gdial .gd-mb small{font-size:10px;letter-spacing:0}#gdial .gd-mb strong{font-size:19px}#gdial .gd-mb em{font-size:10.5px}#gdial .gd-mb .gd-l{display:none}#gdial .gd-mb .gd-s{display:inline}}#gdial .gd-s{display:none}#gdial.min{padding:20px 14px 8px;background:linear-gradient(to bottom,rgba(6,14,30,0) 0,rgba(6,14,30,.96) 16px,#071124 26px,#071124 100%)}#gdial.min .gd-full{display:none}#gdial:not(.min) .gd-mini{display:none}' +
      '@media (max-width:999px){#gdial .gd-full{flex-wrap:wrap;gap:10px;padding-right:34px}#gdial .gd-full>span:last-child{position:absolute;right:0;top:0}#gdial .gd-t{flex:1 1 60%}#gdial .gd-rows{grid-template-columns:repeat(2,minmax(0,1fr));flex-basis:100%;gap:8px 14px}}' +
      '.gd-card .gd-grid{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.gd-card .gd-eq{font:700 13.5px/1.6 Montserrat,system-ui,sans-serif;color:#D5DDEA;flex:1;min-width:230px}.gd-card .gd-eq b{color:#fff}.gd-card .gd-bar{height:7px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:3px 0 8px}.gd-card .gd-bar i{display:block;height:100%;border-radius:6px}.gd-card .gd-row i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}.gd-card .gd-row small{display:block;color:#AFC0D8}.gd-card .gd-pc{float:right;font-weight:900}.gd-pend{color:#FF9F5A}';
    document.head.appendChild(s);
  }
  function rowsHTML(R, big) {
    return R.rows.map(function (r) { return '<div class="gd-row"' + (r.lg ? ' data-gdq="' + R.rows.indexOf(r) + '" title="Tap to log" style="cursor:pointer"' : '') + '><i style="color:' + r.col + ';background:' + r.col + '"></i><b>' + r.ic + ' ' + esc(r.lab) + '</b>' + (r.pct != null ? '<span class="gd-pc" style="color:' + r.col + '">' + r.pct + '%</span>' : '') + '<small>' + (R.mode === 'amt' ? esc(r.show) : r.show) + '</small>' + (big ? '<div class="gd-bar"><i style="width:' + (r.pct || 0) + '%;background:' + r.col + ';box-shadow:0 0 10px ' + r.col + '"></i></div>' : '') + '</div>' }).join('') + (function () { var HV = []; try { HV = R.D ? halves(R.D, R) : [] } catch (e) {} return HV.map(function (hv) { var pc = hv.of ? Math.min(100, Math.round(hv.v / hv.of * 100)) : 0; return '<div class="gd-row" title="' + (hv.half === 1 ? 'Before 1 pm: calls and messages' : 'After 1 pm: follow-ups and referrals') + '"><i style="color:' + hv.col + ';background:' + hv.col + '"></i><b>' + hv.ic + ' ' + (hv.half === 1 ? '1st half · calls & messages' : '2nd half · follow-ups & referrals') + '</b>' + (hv.of ? '<span class="gd-pc" style="color:' + hv.col + '">' + pc + '%</span>' : '') + '<small>' + hv.v + (hv.of ? ' of ' + hv.of : '') + ' · ' + hv.sub + '</small>' + (big ? '<div class="gd-bar"><i style="width:' + pc + '%;background:' + hv.col + '"></i></div>' : '') + '</div>' }).join('') })();
  }
  // the dock: always on screen (bottom right on a computer, above the bottom menu on a phone)

  // tap Deals / Meetings / Calls on the dial: log it right there (Sam, 7 Dec 2026)
  // log a level-goal parameter right from the dial (Sam, 14 Dec 2026)
  function lvLog(D, k, R, r) {
    var old = document.getElementById('gdq'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'ob-wel'; m.id = 'gdq'; var added = 0;
    var draw = function () { var v = r.v + added, lf = Math.max(0, Math.ceil(r.of - v)), wn = r.k === 'm' ? 'this month' : r.k === 'w' ? 'this week' : 'today', fu = function (n) { return r.u === 'AED' ? A(n) : f(n) };
      m.innerHTML = '<div style="text-align:center"><h2>' + r.ic + ' ' + esc(r.nm) + '</h2><p class="sub">' + esc(GT(R.g)) + '</p><div style="font:900 44px Montserrat,system-ui;color:' + r.col + '">' + fu(v) + '</div><p class="sub">' + (lf ? '<b style="color:#FF9F5A">' + fu(lf) + ' pending</b> ' + wn : '✅ target reached ' + wn) + '</p>' +
        '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0">' + (r.u === 'AED' ? [100, 500, 1000] : [1, 2, 5]).map(function (n) { return '<button class="btn sm" data-qv="' + n + '" style="min-width:64px">+' + f(n) + '</button>' }).join('') + '</div>' +
        (r.u === 'AED' ? fromSel() : '') + '<div class="row" style="gap:8px"><input class="in" id="gdqn" inputmode="decimal" placeholder="Or type how many to add" style="flex:1"><button class="btn sm" id="gdqs">Add</button></div>' +
        '<button class="btn full" id="gdqx" style="margin-top:12px">Done</button></div>';
      [].forEach.call(m.querySelectorAll('[data-qv]'), function (b) { b.onclick = function () { put(+b.getAttribute('data-qv')) } });
      m.querySelector('#gdqs').onclick = function () { var n = +String(m.querySelector('#gdqn').value).replace(/[^\d.]/g, ''); if (n > 0) put(n) };
      m.querySelector('#gdqx').onclick = function () { m.remove(); dock(D, k) } };
    var fromSel = function () { var BK = window.LVL && LVL.banks ? LVL.banks(D) : [], g = R.g, Bx = g.lad || g.pm || {}, cur = r.from != null ? r.from : Bx.from || (BK[0] || {}).n || '', fa = window.LVL && LVL.gacc ? LVL.gacc(D, g, r.gid, 0) : null;
      return '<label class="lbl" for="gdqf">Take it from</label><select class="sel" id="gdqf">' + BK.map(function (a) { return '<option value="' + esc(a.n) + '"' + (a.n === cur ? ' selected' : '') + '>' + esc(a.n) + ' · ' + A(a.v) + '</option>' }).join('') + '<option value=""' + (cur === '' ? ' selected' : '') + '>Cash / not from an account</option></select>' +
        '<p class="sub" style="font-size:12px;margin:6px 0 10px">➡️ Into <b>' + esc(fa ? fa.n : String(GT(g)).replace(/\s+by\s+\w+\s+\d{4}.*$/i, '').slice(0, 34) + ' fund') + '</b>' + (fa ? ' · ' + A(fa.v) : ' (opened for this goal)') + '. Your net worth stays the same; the money is just set aside.</p>' };
    var put = function (n) { if (r.u === 'AED') { var fs = m.querySelector('#gdqf'); r.from = fs ? fs.value : ''; var fr = r.from && LVL.banks(D).filter(function (a) { return a.n === r.from })[0]; if (fr && +fr.v < n) { if (!(+fr.v > 0)) { if (window.FX && FX.win) FX.win(r.from + ' is empty', 'Pick another account'); return } n = Math.floor(+fr.v); if (window.FX && FX.win) FX.win('Moved ' + A(n), 'That is all ' + r.from + ' had') } } if (window.LVL) LVL.log(D, r, n); added += n; k.save(); draw(); dock(D, k); if (window.FX && FX.pop) try { FX.pop() } catch (e) {} };
    m.onclick = function (e) { if (e.target === m) { m.remove(); dock(D, k) } };
    draw(); document.body.appendChild(m);
  }
  // tap 🌅 1st half → log calls & messages · tap 🌇 2nd half → log follow-ups & referrals (Sam, 16 Dec 2026)
  function hvAdd(D, kind, n, name) { var P = D.plan = D.plan || {}; P.log = P.log || {}; var t = td(), L = P.log[t] = P.log[t] || {}, cm = P.cm = P.cm || [], hit = window.BAH && BAH.tick ? BAH.tick(D, kind, n) : 0;
    var key = kind === 'call' ? callKey(D) : null; if (!key) { var re = { msg: /whats|sms|message|e-?mail/i, fu: /follow/i, ref: /referr/i }[kind], c = cm.filter(function (z) { return !z.off && re.test(z.n || '') })[0]; if (!c && !hit) { c = { id: 'c_' + kind, n: name || ({ msg: 'Messages', fu: 'Follow-ups', ref: 'Referrals' }[kind]) }; cm.push(c) } key = c && c.id }
    if (key && (kind === 'call' || !hit)) { L[key] = (+L[key] || 0) + n; if (P.draft && P.draft.date === t) P.draft[key] = L[key] } }   // calls always go in today's log; the rest there only when no goal number takes them
  function hvToday(D) { var R = calc(D); if (!R) return null; halves(D, R); var S = (D.dial || {}).hv || { h1: {}, h2: {} }, v = {}; ['call', 'msg', 'fu', 'ref'].forEach(function (k2) { v[k2] = (S.h1[k2] || 0) + (S.h2[k2] || 0) }); v.tg = S.tg || {}; return v }
  function hvLog(D, k, half) {
    var KS = half === 1 ? [['msg', '💬 WhatsApp, SMS & emails']] : [['fu', '🔁 Follow-ups'], ['ref', '🤝 Referrals']];
    var m = document.createElement('div'); m.className = 'ob-wel'; m.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(3,8,20,.78);display:flex;align-items:center;justify-content:center;padding:14px';
    m.innerHTML = '<div class="card" role="dialog" style="max-width:400px;width:100%;margin:0;max-height:92vh;overflow:auto;text-align:left"><div style="display:flex;align-items:center;gap:8px"><div class="h2" style="flex:1;min-width:0;margin:0;font-size:19px;white-space:normal">' + (half === 1 ? '🌅 1st half · calls & messages' : '🌇 2nd half · follow-ups & referrals') + '</div><button class="btn ghost sm" id="hvx" aria-label="Close" style="flex:none;width:40px;padding:6px 0">✕</button></div><p class="sub">How many did you just do? It counts on your goal numbers' + (half === 2 ? ' (for follow-ups on a client, ✍️ Update in Lead to Deal logs it on that lead too)' : '') + '.</p>' +
      KS.map(function (x) { return '<label class="lbl">' + x[1] + '</label><div class="row" style="gap:6px;align-items:center"><button class="btn ghost sm" data-hm="' + x[0] + '" style="width:44px">−</button><input class="in" id="hv_' + x[0] + '" type="number" inputmode="numeric" min="0" value="0" style="text-align:center;flex:1"><button class="btn ghost sm" data-hp="' + x[0] + '" style="width:44px">＋</button></div>' }).join('') +
      '<button class="btn full" id="hvs" style="margin-top:12px">Save</button><button class="btn ghost full sm" id="hvc" style="margin-top:6px">Cancel</button></div>';
    document.body.appendChild(m); var q = function (s2) { return m.querySelector(s2) }, close = function () { m.remove() };
    q('#hvx').onclick = close; q('#hvc').onclick = close; m.onclick = function (e) { if (e.target === m) close() };
    [].forEach.call(m.querySelectorAll('[data-hp],[data-hm]'), function (b) { b.onclick = function () { var kk = b.getAttribute('data-hp') || b.getAttribute('data-hm'), i = q('#hv_' + kk); i.value = Math.max(0, (+i.value || 0) + (b.hasAttribute('data-hp') ? 1 : -1)) } });
    q('#hvs').onclick = function () { var P = D.plan = D.plan || {}; P.log = P.log || {}; var t = td(), L = P.log[t] = P.log[t] || {}, cm = P.cm = P.cm || [], any = 0;
      KS.forEach(function (x) { var n = Math.max(0, Math.round(+q('#hv_' + x[0]).value || 0)); if (!n) return; any = 1; hvAdd(D, x[0], n, x[1].replace(/^\S+\s/, '')) });
      close(); if (!any) return; k.save(); dock(D, k); if (window.toast) toast('✅ Logged') };
  }
  function quick(D, k, R, r) {
    if (!r || !r.lg) return;
    if (r.mk === 'win' && window.WINS) { WINS.open(D, k, { c: R.g && R.g.chain }); return }   // operations, projects, clients…: their own form (Sam, 22 Dec 2026)
    if ((r.lg === 'deal' || ((r.lg === 'lv' || r.lg === 'fp') && r.u !== 'AED' && /\bdeal|clos/i.test((r.nm || '') + ' ' + (r.u || '')))) && window.PLAN && PLAN.pipe) { PLAN.pipe(D, { save: k.save, go: k.go, cur: '__stay' }, 'deal', { pick: 1 }); return }   // the goal meter's Deal tile: which EOI or lead became a deal (Sam, 18 Dec 2026)
    if (r.lg === 'deal') { k.go('plan'); setTimeout(function () { var b = document.querySelector('[data-gn="deal"]'); if (b) { b.click(); var f = document.getElementById('gnf'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }) } }, 350); return }
    // calls, messages and referrals: the tile opens only its own split (cold / warm / hot / referral…) and logs it into today's daily log (Sam, 20 Dec 2026)
    var sk = window.SUBC ? (r.h1 ? 'msg' : r.mk === 'ref' ? 'ref' : r.lg === 'q' ? 'call' : r.lg === 'meet' ? 'meet' : r.lg === 'lv' && r.u !== 'AED' ? SUBC.kindOfName((r.nm || '') + ' ' + (r.u || '')) : '') : '';
    if (sk) { SUBC.sheet(D, sk, { sub: (r.lg === 'lv' ? GT(R.g) + ' · ' : '') + 'How many of each? It all goes to today\'s daily log.' }, function (n, parts) {
        if (r.lg === 'lv' && window.LVL) { LVL.log(D, r, n); SUBC.add(D, td(), sk, parts) } else SUBC.logToday(D, sk, n, parts);
        if (r.lg === 'fp' && R.g && R.g.chain && R.g.chain.L) { var si = -1; R.g.chain.L.forEach(function (z, j) { if (si < 0 && j && String(z.n || '') && String(r.t || '').indexOf(z.n) >= 0) si = j }); if (si > 0 && !(window.FLOWP && FLOWP.mOf ? FLOWP.mOf(R.g.chain.L[si], si) : R.g.chain.L[si].m)) { R.g.cl = R.g.cl || []; R.g.cl.push({ i: si, d: td(), n: n }) } }   /* My flow: the 1st half tile counts in the flow too */
        D.plan.sub = D.plan.sub || {}; D.plan.sub[td()] = new Date().toISOString(); k.save(); dock(D, k); if (window.FX && FX.pop) try { FX.pop() } catch (e) {} }); return }
    if (r.lg === 'lv') { lvLog(D, k, R, r); return }
    if (r.lg === 'fp') { if (window.FLOWP) FLOWP.log(D, R.g, k, function () { k.save(); dock(D, k) }); return }
    // calls and meetings: go to "Log today's numbers" in Goals, to that counter (Sam, 7 Dec 2026)
    var gk = r.lg === 'q' ? callKey(D) : r.lg; k.save(); k.go('plan');
    setTimeout(function () { var e = document.getElementById('gc_' + gk); if (!e) return; e.scrollIntoView({ behavior: 'smooth', block: 'center' }); e.style.transition = 'box-shadow .4s'; e.style.boxShadow = '0 0 0 3px #F3C448, 0 0 24px rgba(243,196,72,.6)'; e.style.borderRadius = '12px'; setTimeout(function () { e.style.boxShadow = '' }, 2600) }, 350);
    return;
    var key = r.lg === 'q' ? callKey(D) : r.lg, nm = key === 'q' ? 'calls' : 'meetings', today = td(), P = D.plan = D.plan || {}; P.log = P.log || {};
    var cur = function () { return logVal(D, today, key) };
    var old = document.getElementById('gdq'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'ob-wel'; m.id = 'gdq';
    var draw = function () {
      var v = cur(), need = r.of || 0, lf = Math.max(0, need - v);
      m.innerHTML = '<div style="text-align:center"><h2>' + (r.lg === 'q' ? '📞 Calls today' : '🗓️ Meetings') + '</h2><p class="sub">' + (r.lg === 'q' ? 'Today' : 'Today (this week so far: ' + r.v + ')') + '</p>' +
        '<div style="font:900 44px Montserrat,system-ui;color:' + r.col + '">' + v + '</div><p class="sub">' + (lf ? '<b style="color:#FF9F5A">' + lf + ' ' + nm + ' pending</b> ' + (r.lg === 'q' ? 'today' : 'this week') : '✅ target reached') + '</p>' +
        '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0">' + [-1, 1, 5, 10].map(function (n) { return '<button class="btn ' + (n < 0 ? 'ghost ' : '') + 'sm" data-qv="' + n + '" style="min-width:64px">' + (n > 0 ? '+' : '−') + Math.abs(n) + '</button>' }).join('') + '</div>' +
        '<div class="row" style="gap:8px"><input class="in" id="gdqn" inputmode="numeric" placeholder="Or type today\'s total" style="flex:1"><button class="btn sm" id="gdqs">Set</button></div>' +
        '<button class="btn full" id="gdqx" style="margin-top:12px">Done</button><p class="sub" style="font-size:11.5px;margin-top:6px">Saved to today\'s numbers in Goals.</p></div>';
      [].forEach.call(m.querySelectorAll('[data-qv]'), function (b) { b.onclick = function () { put(cur() + +b.getAttribute('data-qv')) } });
      m.querySelector('#gdqs').onclick = function () { var n = +String(m.querySelector('#gdqn').value).replace(/[^\d]/g, ''); if (m.querySelector('#gdqn').value !== '') put(n) };
      m.querySelector('#gdqx').onclick = function () { m.remove(); dock(D, k) };
    };
    var put = function (n) {
      n = Math.max(0, Math.round(n)); var L = P.log[today] = P.log[today] || {}; L[key] = n; P.sub = P.sub || {}; P.sub[today] = new Date().toISOString();
      if (P.draft && P.draft.date === today) P.draft[key] = n; else P.draft = Object.assign({ date: today }, P.draft && P.draft.date === today ? P.draft : {}, { raw: +L.raw || 0, q: +L.q || 0, meet: +L.meet || 0 }); P.draft[key] = n;
      k.save(); var fresh = calc(D); if (fresh) { var nr = fresh.rows.filter(function (x) { return x.lg === r.lg })[0]; if (nr) r = nr } draw(); dock(D, k);
      if (window.FX && FX.pop && n) try { FX.pop() } catch (e) {}
    };
    m.onclick = function (e) { if (e.target === m) { m.remove(); dock(D, k) } };
    document.body.appendChild(m); draw();
  }
  function dock(D, k) {
    if (['tfam', 'tapps', 'tastro', 'tstudio', 'treview', 'tideas'].some(function (c) { return document.body.classList.contains(c) })) {   // no goal dial inside the extra apps (Sam, 13 Dec 2026)
     var e1 = document.getElementById('gdial'); if (e1) e1.remove(); return }   // Family shows no work goals (Sam, 12 Dec 2026)
    if (document.body.classList.contains('thealth')) { var e0 = document.getElementById('gdial'); if (e0) e0.remove(); if (window.HEALTH && HEALTH.dock) HEALTH.dock(D, k); return }   // the Health section shows its own health meter (Sam, 11 Dec 2026)
    var hm = document.getElementById('hlmeter'); if (hm) hm.remove();
    css(); var R = calc(D), el = document.getElementById('gdial');
    if (!R || !document.body.classList.contains('in')) { if (el) el.remove(); document.body.style.paddingBottom = ''; return }
    // ✕ hides the goal meter for 30 minutes, then it comes back by itself (Sam, 18 Dec 2026)
    var hid = +localStorage.getItem(HIDE) || 0; clearTimeout(window.__gdHideT);
    if (hid > Date.now()) { if (el) el.remove(); document.body.style.paddingBottom = ''; window.__gdHideT = setTimeout(function () { dock(D, k) }, Math.min(hid - Date.now() + 500, 18e5 + 500)); return }
    if (hid) localStorage.removeItem(HIDE);
    if (!el) { el = document.createElement('div'); el.id = 'gdial'; document.body.appendChild(el) }
    var min = localStorage.getItem(MIN); min = min == null ? innerWidth < 1000 : min === '1'; el.classList.toggle('min', min);
    var g0 = R.rows[0];
    var LB2 = function (l, sh) { return '<span class="gd-l">' + l + '</span><span class="gd-s">' + sh + '</span>' }, LBM = R.lbm ? R.lbm.map(function (l, i) { return LB2(l, R.lbs[i]) }) : R.mode === 'comm' ? [LB2('🏆 Goal', '🏆'), LB2('🤝 Deals this month', '🤝 mo'), LB2('👥 Meetings this week', '👥 wk'), LB2('📞 Calls today', '📞 day')] : ['🏆 Goal', '📅 Month', '🗓️ Week', '☀️ Day'], unitM = R.units ? R.units : R.mode === 'comm' ? ['', 'deals', 'meetings', 'calls'] : [];
    var HV = []; try { HV = halves(D, R) } catch (e) {}
    // several parameters for the same period share one tile: one ☀️ DAY, one 🗓️ WK, one 📅 MO (Sam, 16 Dec 2026)
    var GRP = [{ i: 0 }], seenK = {}, nPar = R.rows.length - 1; R.rows.forEach(function (r, i) { if (!i) return; var same = R.rows.filter(function (x, j) { return j && x.k === r.k && x.v != null && x.lg }); if (R.pmode && nPar > 5 && same.length > 1 && r.v != null && r.lg) { if (seenK[r.k]) return; seenK[r.k] = 1; GRP.push({ g: 1, k: r.k, R2: same }) } else GRP.push({ i: i }) });
    var grp = function (G) { var L2 = G.R2, lf = L2.reduce(function (t, x) { return t + Math.max(0, Math.ceil(x.of - x.v)) }, 0), ic = G.k === 'm' ? '📅 MO' : G.k === 'w' ? '🗓️ WK' : '☀️ DAY';
      return '<div class="gd-mb" data-gdg="' + G.k + '" title="Tap to log these" style="cursor:pointer;box-shadow:inset 0 -2px 0 ' + (lf ? '#FFB547' : '#3ce67a') + '"><small>' + ic + '</small><strong style="color:' + (lf ? '#F3C448' : '#3ce67a') + '">' + L2.map(function (x) { return x.ic + f(x.v) }).join(' ') + '</strong><em' + (lf ? '' : ' style="color:#AFC0D8"') + '>' + (lf ? 'of ' + L2.map(function (x) { return f(x.of) }).join(' · ') : '✅ all done') + '</em></div>' };
    // ☀️ DAY as one wide tile: 🌅 1st half 📞 calls · 💬 SMS/WhatsApp/email, 🌇 2nd half 🔁 follow-ups · 🤝 referrals (Sam, 16 Dec 2026)
    var DAYB = ''; if (R.meter) HV = [];   /* 🎛️ goal meter: exactly the numbers the person picked, one tile each */
    if (HV.length) { var ct = function (r) { var n = String((r.nm || '') + ' ' + (r.u || '') + ' ' + (r.lab || '')).toLowerCase();   /* every goal gets the same meter as Sam's first goal (18 Dec 2026) */ return /follow/.test(n) ? 'fu' : /referr/.test(n) ? 'ref' : /call/.test(n) ? 'call' : /whats|sms|e-?mail|message|text|\bwa\b/.test(n) ? 'msg' : '' };
      var dayR = R.rows.map(function (r, i) { return { r: r, i: i } }).filter(function (x) { return x.i && x.r.k === 'd' && x.r.v != null && ct(x.r) });
      if (dayR.length || HV.length) { var HS = (D.dial && D.dial.hv) || { h1: {}, h2: {} }, nowH = new Date().getHours() < 13 ? 1 : 2, used = {};
        var cell = function (c, ic) { var x = dayR.filter(function (y) { return ct(y.r) === c })[0]; if (x) used[x.i] = 1; var v = x ? x.r.v : (+(HS.h1 || {})[c] || 0) + (+(HS.h2 || {})[c] || 0), of = x ? x.r.of : 0, done = of && v >= of;
          return '<span class="gd-dc"' + (x ? ' data-gdq="' + x.i + '"' : '') + '><i>' + ic + '</i><b style="color:' + (done ? '#3ce67a' : x ? x.r.col : '#F3C448') + '">' + f(v) + (of ? '/' + f(of) : '') + '</b></span>' };
        var callX = dayR.filter(function (y) { return ct(y.r) === 'call' })[0]; if (callX) delete used[callX.i];
        var hvT = function (x, lab, items, cap) { var v = 0, of = 0, hit = 0, HVt = HV.filter(function (h) { return h.half === x })[0]; items.forEach(function (c) { var y = dayR.filter(function (z) { return ct(z.r) === c })[0]; if (y) { hit = 1; v += +y.r.v || 0; of += +y.r.of || 0 } }); if (!hit) { if (HVt) { v = +HVt.v || 0; of = +HVt.of || 0 } }   // both halves always show, 0 when nothing is set (Sam, 19 Dec 2026)
          return '<div class="gd-mb gd-hv' + (nowH === x ? ' now' : '') + '" data-gdh="' + x + '" style="cursor:pointer"><small>' + lab + '</small><strong style="color:' + (of && v >= of ? '#3ce67a' : x === 1 ? '#1E40AF' : '#6D28D9') + '">' + f(v) + (of ? ' / ' + f(of) : '') + '</strong><em>' + cap + '</em></div>' };
        var H1R = (R.rows || []).some(function (r) { return r.h1 || /^1st half/i.test(r.nm || '') }); var MXd = window.FOCUS && R.g ? FOCUS.mx(R.g) : { h1: 1, h2: 1 }; DAYB = (H1R || !MXd.h1 ? '' : hvT(1, '🌅 1st half', ['msg'], 'WA/SMS/Email')) + (MXd.h2 ? hvT(2, '🌇 2nd half', ['fu', 'ref'], 'Follow & Ref') : '');
        var G2 = GRP.filter(function (G) { return G.g ? G.k !== 'd' : !used[G.i] && !(callX && G.i === callX.i) }); if (callX) G2.push({ i: callX.i }); GRP = G2; HV = [] } }
    // phones: exactly Month · Week · Day · 1st half · 2nd half, stretched across the footer; several parameters of one period share its tile (Sam, 19 Dec 2026)
    if (innerWidth < 1000 && !R.meter) {
      var IX = []; GRP.forEach(function (G) { if (G.i === 0) return; if (G.g) G.R2.forEach(function (r) { var j = R.rows.indexOf(r); if (j > 0) IX.push(j) }); else IX.push(G.i) });
      var byK = { m: [], w: [], d: [] }; IX.forEach(function (j) { var r = R.rows[j]; (byK[r.k] || (r.k === 'goal' ? [] : byK.d)).push(j) });
      // phones: DAY = calls, 🌅 1st half = WhatsApp / SMS / Email, 🌇 2nd half = follow-ups & referrals (Sam, 22 Dec 2026)
      var mJ = byK.d.filter(function (j) { var r = R.rows[j]; return r.h1 || /^1st half/i.test(r.nm || '') || (r.lg === 'lv' && /whats|sms|e-?mail|message/i.test((r.nm || '') + ' ' + (r.u || ''))) })[0], PH1 = '';
      if (mJ != null) { var mr2 = R.rows[mJ], mof = +mr2.of || 0; byK.d = byK.d.filter(function (j) { return j !== mJ && !/follow|referr/i.test((R.rows[j].nm || '') + ' ' + (R.rows[j].u || '')) });   /* follow-ups & referrals live in 🌇 2nd half */
        PH1 = '<div class="gd-mb gd-hv" data-gdq="' + mJ + '" style="cursor:pointer"><small>🌅 1st half</small><strong style="color:' + (mof && mr2.v >= mof ? '#3ce67a' : '#1E40AF') + '">' + f(mr2.v || 0) + (mof ? ' / ' + f(mof) : '') + '</strong><em>WA/SMS/Email</em></div>';
        if (!(window.FOCUS && R.g && !FOCUS.mx(R.g).calls) && !byK.d.some(function (j) { return /call/i.test((R.rows[j].nm || '') + ' ' + (R.rows[j].u || '') + ' ' + (R.rows[j].lab || '')) })) { var cv = logVal(D, td(), 'q');
          PH1 = '<div class="gd-mb gd-hv" data-gdcall="1" style="cursor:pointer;box-shadow:inset 0 -2px 0 #3ce6d2"><small>📞 DAY</small><strong style="color:#3ce6d2">' + f(cv) + '</strong><em>Calls</em></div>' + PH1 } }
      GRP = [{ i: 0 }]; ['m', 'w', 'd'].forEach(function (k) { var L = byK[k]; if (!L.length) return; if (L.length === 1) GRP.push({ i: L[0] }); else GRP.push({ g: 1, k: k, R2: L.map(function (j) { return R.rows[j] }) }) });
      if (!DAYB && typeof hvT === 'undefined') { var HS2 = (D.dial && D.dial.hv) || { h1: {}, h2: {} }, nowH2 = new Date().getHours() < 13 ? 1 : 2, hz = function (x, lab, cap) { var o = HS2['h' + x] || {}, v = 0; Object.keys(o).forEach(function (kk) { v += +o[kk] || 0 }); return '<div class="gd-mb gd-hv' + (nowH2 === x ? ' now' : '') + '" data-gdh="' + x + '" style="cursor:pointer"><small>' + lab + '</small><strong style="color:' + (x === 1 ? '#1E40AF' : '#6D28D9') + '">' + f(v) + '</strong><em>' + cap + '</em></div>' };
        var MXz = window.FOCUS && R.g ? FOCUS.mx(R.g) : { h1: 1, h2: 1 }; DAYB = ((R.rows || []).some(function (r) { return r.h1 || /^1st half/i.test(r.nm || '') }) || !MXz.h1 ? '' : hz(1, '🌅 1st half', 'WA/SMS/Email')) + (MXz.h2 ? hz(2, '🌇 2nd half', 'Follow & Ref') : '') }
      if (PH1) DAYB = PH1 + String(DAYB || '').replace(/<div class="gd-mb gd-hv[^"]*" data-gdh="1"[\s\S]*?<\/em><\/div>/, '');
      HV = [] }
    // 🪜 a goal with focus steps: the strip shows exactly those steps, one box each, in the order set on the goal, then the extras switched on (Sam, 26 Dec 2026)
    try { var Bfs = R.g && (R.g.lad || R.g.pm), FSi = []; if (window.FOCUS && Bfs && Bfs.params && Bfs.params.length) { R.rows.forEach(function (r, j) { if (j && r.lg === 'lv' && r.pi != null) FSi.push(j) }) }
      FSi = FSi.filter(function (j) { return R.rows[j].pi < 3 });   /* ⭐ the main 3; the day boxes come after */
      if (FSi.length || (window.FOCUS && R.g && R.g.sl)) { FSi.sort(function (a, b) { return R.rows[a].pi - R.rows[b].pi }); var keepD = R.rows.map(function (r, j) { return j && r.lg === 'deal' ? j : -1 }).filter(function (j) { return j > 0 && !FSi.some(function (x) { return /\bdeal|clos/i.test((R.rows[x].nm || '') + ' ' + (R.rows[x].u || '')) }) });
        GRP = [{ i: 0 }].concat(keepD.map(function (j) { return { i: j } })).concat(FSi.map(function (j) { return { i: j } }));
        var pw = { m: ['this month', 'mo'], w: ['this week', 'wk'], d: ['today', 'day'] }, shn = function (n) { n = String(n || ''); return n.length > 11 ? n.slice(0, 10) + '…' : n };
        FSi.forEach(function (j) { var r = R.rows[j], z = pw[r.k] || pw.d; LBM[j] = LB2(r.ic + ' ' + esc(r.nm) + ' ' + z[0], r.ic + ' ' + esc(shn(r.nm)) + ' · ' + z[1]) });
        var MXs = FOCUS.mx(R.g), hasCall = FSi.some(function (j) { return /\bcall/i.test((R.rows[j].nm || '') + ' ' + (R.rows[j].u || '')) }), hasMsg = FSi.some(function (j) { return R.rows[j].h1 }), HVs = []; try { HVs = halves(D, R) } catch (eh) {}
        var hvB = function (x) { var h = HVs.filter(function (y) { return y.half === x })[0] || { v: 0, of: 0 }; return '<div class="gd-mb gd-hv" data-gdh="' + x + '" style="cursor:pointer"><small>' + (x === 1 ? '🌅 1st half' : '🌇 2nd half') + '</small><strong style="color:' + (h.of && h.v >= h.of ? '#3ce67a' : x === 1 ? '#1E40AF' : '#6D28D9') + '">' + f(h.v || 0) + (h.of ? ' / ' + f(h.of) : '') + '</strong><em>' + (x === 1 ? 'WA/SMS/Email' : 'Follow & Ref') + '</em></div>' };
        if (FOCUS.slotTiles) { DAYB = FOCUS.slotTiles(D, R.g, f); HV = [] } else DAYB = (MXs.calls && !hasCall ? '<div class="gd-mb gd-hv" data-gdcall="1" style="cursor:pointer;box-shadow:inset 0 -2px 0 #3ce6d2"><small>📞 Calls today</small><strong style="color:#3ce6d2">' + f(logVal(D, td(), 'q')) + '</strong><em>Calls</em></div>' : '') + (MXs.h1 && !hasMsg ? hvB(1) : '') + (MXs.h2 ? hvB(2) : ''); HV = [] } } catch (eF) {}
    var nT = GRP.length - 1 + HV.length + (DAYB ? (DAYB.match(/class="gd-mb gd-hv/g) || []).length : 0), ONE = innerWidth < 1000;   // on phones every goal: the ring on top, the tiles in one row (Sam, 19 Dec 2026)   // all in one row (Sam, 16 Dec 2026)
    el.innerHTML = '<div class="gd-mini" title="Tap to open my goal dial" style="--gdn:' + nT + ';--gdc:' + (nT > 4 ? Math.ceil(nT / Math.ceil(nT / 4)) : nT) + '">' + watch(R, 52) + GRP.map(function (G) { if (G.g) return grp(G); var i = G.i, r = R.rows[i]; return (function (r, i) { var big = i === 0 ? (g0.v != null && g0.of && g0.of <= 1000 && R.mode !== 'amt' ? f(g0.v) + ' / ' + f(g0.of) : (g0.pct || 0) + '%') : r.v != null ? r.v + ' / ' + f(r.of) : esc(r.show.split(' a ')[0]), left = r.v != null && r.of ? Math.max(0, Math.ceil(r.of - r.v)) : null, sub = i === 0 ? (g0.v != null && g0.of && g0.of <= 1000 && R.mode !== 'amt' ? (g0.pct || 0) + '% · ' + Math.max(0, Math.ceil(g0.of - g0.v)) + ' left' : R.sub0 ? esc(R.sub0) : esc(A(r.v || 0).replace(/^\S+\s/, '') + ' of ' + A(r.of).replace(/^\S+\s/, ''))) : left == null ? '' : left ? LB2(left + ' ' + unitM[i] + ' pending', left + ' left') : '✅ done';
      return '<div class="gd-mb"' + (r.lg ? ' data-gdq="' + i + '" title="Tap to log"' : i === 0 ? ' data-gdp="1" title="Tap to see this goal\'s parameters" style="cursor:pointer"' : '') + ' style="box-shadow:inset 0 -2px 0 ' + r.col + '"><small>' + LBM[i] + '</small><strong style="color:' + r.col + '">' + big + '</strong>' + (sub ? '<em' + (i === 0 || !left ? ' style="color:#AFC0D8"' : '') + '>' + sub + '</em>' : '') + '</div>' })(r, i) }).join('') + DAYB + HV.map(function (hv) { var lf = hv.of ? Math.max(0, hv.of - hv.v) : null; return '<div class="gd-mb gd-hv' + (hv.now ? ' now' : '') + '" data-gdh="' + hv.half + '" style="cursor:pointer;"box-shadow:inset 0 -2px 0 ' + hv.col + '" title="' + (hv.half === 1 ? '1st half of the day (before 1 pm): calls and messages' : '2nd half (after 1 pm): follow-ups and referrals') + '"><small><span class="gd-l">' + hv.ic + (hv.half === 1 ? ' 1st half' : ' 2nd half') + '</span><span class="gd-s">' + hv.ic + (hv.half === 1 ? ' 1st' : ' 2nd') + '</span></small><strong style="color:' + hv.col + '">' + hv.v + (hv.of ? ' / ' + hv.of : '') + '</strong><em style="color:#AFC0D8">' + hv.sub + '</em></div>' }).join('') + '<span class="gd-up">⌃</span><button class="gd-hide" data-gdhide title="Hide for 30 minutes" aria-label="Hide the goal meter for 30 minutes">✕</button></div>' +
      '<div class="gd-full">' + watch(R, innerWidth < 1000 ? 70 : 86) + '<div class="gd-t"><b>⌚ ' + (R.c.turns && !R.c.pin ? (R.c.rot === 'd' ? 'Today\'s goal' : 'This week\'s goal') + ' · ' + R.c.turns + ' take turns' : R.c.pin ? 'My goal' : 'My earliest goal') + '</b><span class="notranslate">' + esc(GT(R.g)) + '</span>' + (R.started ? '<em>' + Math.max(0, Math.ceil((R.end - new Date()) / 864e5)) + ' days left</em>' : '<em>🚀 Counting starts ' + new Date(R.st + '-01T00:00:00').toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + R.startsIn + ' days to warm up</em>') + '</div><div class="gd-rows">' + rowsHTML(R, true) + '</div><span style="display:flex;flex-direction:column"><button class="gd-btn" data-gdp title="Edit my goal parameters" aria-label="Edit">✏️</button><button class="gd-btn" data-gdset title="My numbers">⚙️</button><button class="gd-btn" data-gdmin title="Make it small">⌄</button></span><button class="gd-btn" data-gdhide title="Hide for 30 minutes" aria-label="Close" style="position:absolute;top:-6px;left:-6px;z-index:4;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(14,31,61,.9);color:#fff;font-size:13px;line-height:26px">✕</button></div>';
    // 📞 Calls always has its own tile, between Viewings / meetings and 🌅 1st half, on phones and computers (Sam, 26 Dec 2026)
    (function () { var MI0 = el.querySelector('.gd-mini'); if (!MI0 || MI0.querySelector('[data-gdcall]') || (window.FOCUS && R.g && !FOCUS.mx(R.g).calls)) return; var tl = [].slice.call(MI0.querySelectorAll('.gd-mb')); if (tl.some(function (t) { var sm = t.querySelector('small'); return sm && /call/i.test(sm.textContent) && !/whats|sms|e-?mail/i.test(sm.textContent) })) return;
      var cv = logVal(D, td(), 'q'), w = document.createElement('div'); w.innerHTML = '<div class="gd-mb gd-hv" data-gdcall="1" title="Tap to log calls or count them from a screenshot" style="cursor:pointer;box-shadow:inset 0 -2px 0 #3ce6d2"><small>📞 Calls today</small><strong style="color:#3ce6d2">' + f(cv) + '</strong><em>' + (window.AUTOCALL && AUTOCALL.on() ? '⚡ auto' : 'Tap · 📸 screenshot') + '</em></div>';
      var h1 = tl.filter(function (t) { var sm = t.querySelector('small'); return t.getAttribute('data-gdh') === '1' || (sm && /1st half/i.test(sm.textContent)) })[0], ref = h1 || tl.filter(function (t) { return t.getAttribute('data-gdh') === '2' })[0] || null;
      MI0.insertBefore(w.firstChild, ref || (tl.length ? tl[tl.length - 1].nextSibling : null)); nT++; MI0.style.setProperty('--gdn', nT); MI0.style.setProperty('--gdc', nT > 4 ? Math.ceil(nT / Math.ceil(nT / 4)) : nT) })();
    // ⚙️ above the ✕: opens the full goal meter (settings · ✏️ edit · minimise), the same as tapping the ring (Sam, 26 Dec 2026)
    (function () { var X = el.querySelector('[data-gdhide]'); if (!X || el.querySelector('[data-gdgear]') || !el.querySelector('.gd-mini')) return; var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-gdgear', '1'); b.title = 'Goal meter settings'; b.setAttribute('aria-label', 'Goal meter settings'); b.textContent = '⚙️';
      b.style.cssText = 'position:absolute;z-index:4;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(243,196,72,.8);background:rgba(14,31,61,.92);color:#fff;font-size:14px;line-height:26px;cursor:pointer'; X.parentNode.insertBefore(b, X);
      var place = function () { var op = b.offsetParent; if (!op || !X.offsetParent) return; var pr = op.getBoundingClientRect(), xr = X.getBoundingClientRect(); b.style.left = Math.round(xr.left - pr.left) + 'px'; b.style.top = Math.round(xr.top - pr.top - 34) + 'px' }; place(); setTimeout(place, 300); setTimeout(place, 1200);
      b.onclick = function (e) { e.stopPropagation(); e.preventDefault(); localStorage.setItem(MIN, '0'); dock(D, k) } })();
    // each tile on one line: icon, period and number side by side, shrunk to fit if needed (Sam, 16 Dec 2026)
    if (ONE) { var MI = el.querySelector('.gd-mini'); MI.classList.add('gd-one'); MI.style.setProperty('--gdc', nT - 0);
      // 🏆 the goal as a ring on top, the 5 boxes in one row below (Sam, 16 Dec 2026)
      var G1 = MI.querySelector('.gd-mb'), pc = Math.max(0, Math.min(100, g0.pct || 0));
      // the goal tab: % done / the AED target, e.g. "25% / 100K" (Sam, 16 Dec 2026)
      var kf = function (n) { n = +n || 0; return n >= 1e6 ? (Math.round(n / 1e5) / 10) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : f(n) }, aed = 0, cnt = g0.of && g0.of <= 1000 && !(String(R.g.unit || 'AED') === 'AED' && R.T > 1000);
      var aT = +((D.dial || {}).aedT || {})[R.gid] || 0;   // the goal amount Sam typed wins (16 Dec 2026)
      if (aT) aed = aT + (R.chainAdd || 0); else if (String(R.g.unit || 'AED') === 'AED' && R.T > 0) aed = R.T; else if (cnt) { var dls = ((D.plan || {}).deals || []).filter(function (d2) { return d2.t === 'deal' && +d2.comm > 0 }), per = +(R.c && R.c.avg) || (dls.length ? dls.reduce(function (t, d2) { return t + (+d2.comm) }, 0) / dls.length : 0); aed = per * g0.of }
      if (R.stg && !R.stg.done && aed > R.stg.amt) aed = R.stg.amt;   // stage 1 first (Sam, 19 Dec 2026)
      // real commission entered on a deal counts at its real amount; deals without one count at "1 deal ≈ AED" (Sam, 16 Dec 2026)
      if (aed && cnt) { var st0 = String(R.st || '') + '-01', en0 = R.end ? ld(R.end) : '9999', mine2 = ((D.plan || {}).deals || []).filter(function (d2) { return d2.t === 'deal' && d2.date >= st0 && d2.date <= en0 }), withC = mine2.filter(function (d2) { return +d2.comm > 0 }), per2 = aed / g0.of,
          earned = withC.reduce(function (t, d2) { return t + (+d2.comm) }, 0) + Math.max(0, (+g0.v || 0) - withC.length) * per2; pc = Math.max(0, Math.floor(earned / aed * 100)) }
      var C2 = 2 * Math.PI * 25, pr = Math.min(100, pc);   // 🏆 the ring on top: done / target, % and the AED target inside (Sam, 16 Dec 2026)
      if (G1) { G1.classList.add('gd-ring'); G1.innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="none" stroke="rgba(150,130,90,.22)" stroke-width="4"/><circle cx="30" cy="30" r="25" fill="none" stroke="' + (pr >= 100 ? '#3ce67a' : '#F3C448') + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (C2 * pr / 100).toFixed(1) + ' ' + C2.toFixed(1) + '" transform="rotate(-90 30 30)"/></svg>' + '<small>🏆</small>' + '<strong>' + pc + '%</strong><em>' + (aed ? '/ ' + Math.round(aed).toLocaleString('en-US') : '🏆') + '</em>' }
      if (G1) rgSet(G1, true);
      var TT = [].slice.call(MI.querySelectorAll('.gd-mb:not(.gd-ring):not(.gd-hv)')), PL = { m: 'MO', w: 'WK', d: 'DAY' }, cap = function (r) { var n = String((r.u || '') + ' ' + (r.nm || '')).toLowerCase(); if (r.mk === 'win') return String(r.nm || '').replace(/ \/.*$/, ''); return r.lg === 'deal' || /deal/.test(n) ? 'Deal' : /meet|viewing/.test(n) ? 'Meet' : /call/.test(n) ? 'Call' : String(r.nm || r.u || '').replace(/^./, function (c) { return c.toUpperCase() }) };
      GRP.slice(1).forEach(function (G, j) { var t = TT[j]; if (!t) return; var sm = t.querySelector('small'), em = t.querySelector('em'); if (G.g) { if (sm) sm.textContent = PL[G.k]; return } var r = R.rows[G.i]; if (sm) sm.textContent = (r.ic || '') + ' ' + (r.h1 ? '1st half' : (PL[r.k] || '')); if (em) { em.textContent = r.h1 ? 'WA/SMS/Email' : cap(r); em.style.color = '' } }) }
    if (innerWidth < 1000 && !ONE) { var TL = [].slice.call(el.querySelectorAll('.gd-mini>.gd-mb:not(.gd-day)')).slice(1), n0 = TL.length, cols = n0 > 4 ? Math.ceil(n0 / Math.ceil(n0 / 4)) : n0, rem = n0 % cols;   // a short last row shares the full width
      el.querySelector('.gd-mini').style.setProperty('--gdc', Math.max(1, cols));
      if (rem) { var M2 = cols * rem; el.querySelector('.gd-mini').style.setProperty('--gdc', M2); TL.forEach(function (b, i) { b.style.gridColumn = 'span ' + (i >= n0 - rem ? cols : rem) }) } }
    if (ONE) [].forEach.call(el.querySelectorAll('.gd-mini>.gd-mb'), function (b, i) { [[i ? 'strong' : 'nil', 15, 8], [i ? 'small' : 'nil', 10, 6.5], [i ? 'em' : 'nil', 9.5, 6.5]].forEach(function (q) { var e2 = q[0] === 'nil' ? null : b.querySelector(q[0]); if (!e2) return; var fs = q[1]; e2.style.setProperty('font-size', fs + 'px', 'important'); for (var n = 0; n < 14 && fs > q[2] && e2.scrollWidth > e2.clientWidth + 1; n++) { fs -= .5; e2.style.setProperty('font-size', fs + 'px', 'important') } }) });   // small text is fine, never cut off (Sam, 16 Dec 2026)
    if (innerWidth < 1000 && !ONE) [].forEach.call(el.querySelectorAll('.gd-mini>.gd-mb'), function (b, i) { if (!i || b.classList.contains('gd-day')) return; var sm = b.querySelector('small'), st = b.querySelector('strong'); if (!sm || !st) return; var ln = document.createElement('span'); ln.className = 'gd-ln'; b.insertBefore(ln, sm); ln.appendChild(sm); ln.appendChild(st);
      var fs = 16, fl = 11; st.style.setProperty('font-size', fs + 'px', 'important'); sm.style.setProperty('font-size', fl + 'px', 'important');
      for (var n = 0; n < 8 && ln.scrollWidth > ln.clientWidth + 1; n++) { fs -= 1; if (n % 2) fl = Math.max(8.5, fl - .5); st.style.setProperty('font-size', fs + 'px', 'important'); sm.style.setProperty('font-size', fl + 'px', 'important') } });
    // phones: a box opens the check-in pop-up at that item, so every log goes through the same place (Sam, 16 Dec 2026)
    var popAt = function (test) { if (!(window.METER && METER.pop)) return false; METER.pop(D, k, 0, null, 1); setTimeout(function () { var o = document.getElementById('mtrpop'); if (!o) return; var hit = [].filter.call(o.querySelectorAll('.mtr-m'), function (r) { return test(r.innerText || '') })[0]; if (hit) { var row = hit; row.scrollIntoView({ block: 'center' }); row.style.transition = 'box-shadow .3s'; row.style.boxShadow = '0 0 0 3px #F3C448'; setTimeout(function () { row.style.boxShadow = '' }, 1800) } }, 120); return true };
    [].forEach.call(el.querySelectorAll('[data-gdcall]'), function (b) { b.onclick = function (e) { e.stopPropagation(); if (window.SUBC) SUBC.sheet(D, 'call', { sub: '📞 Today\'s calls: how many of each? It all goes to today\'s daily log.' }, function (n, parts) { SUBC.logToday(D, 'call', n, parts); k.save(); dock(D, k) }) } });
    [].forEach.call(el.querySelectorAll('[data-gdq]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var r = R.rows[+b.getAttribute('data-gdq')], nm = String(r.nm || (r.lg === 'deal' ? 'Deal' : '')).toLowerCase(); var spl = window.SUBC && (r.h1 || r.mk === 'ref' || r.lg === 'q' || r.lg === 'meet' || (r.lg === 'lv' && r.u !== 'AED' && SUBC.kindOfName(nm + ' ' + (r.u || '')))); if (!spl && ONE && nm && popAt(function (t) { return t.toLowerCase().indexOf(nm) >= 0 })) return; quick(D, k, R, r) } });   // calls / messages / referrals open their own split (Sam, 20 Dec 2026)
    [].forEach.call(el.querySelectorAll('[data-gdh]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var h = +b.getAttribute('data-gdh'); var mr = h === 1 && window.SUBC ? (R.rows || []).filter(function (r) { return r.lg === 'lv' && r.u !== 'AED' && SUBC.kindOfName((r.nm || '') + ' ' + (r.u || '')) === 'msg' })[0] : null; if (mr) { quick(D, k, R, mr); return }   /* same counter as the WhatsApp, SMS & email tile (Sam, 21 Dec 2026) */
      if (h === 1 && window.SUBC) { SUBC.sheet(D, 'msg', { sub: '🌅 1st half · how many of each? Tap 📣 for bulk sending. It all goes to today\'s daily log.' }, function (n, parts) { SUBC.logToday(D, 'msg', n, parts); k.save(); dock(D, k); if (window.toast) toast('✅ Logged') }); return }   // 🌅 1st half → WhatsApp / SMS / Email + bulk tools (Sam, 21 Dec 2026)
      if (ONE && popAt(function (t) { return h === 1 ? /whats|sms|e-?mail|message/i.test(t) : /follow|referr/i.test(t) })) return; hvLog(D, k, h) } });
    [].forEach.call(el.querySelectorAll('[data-gdg]'), function (b) { b.onclick = function (e) { e.stopPropagation(); if (window.METER && METER.pop) METER.pop(D, k, 0, null, 1) } });   // the check-in, with − / ＋ for each
    // 🪜 a smaller goal of the same year is added on top (600K + 700K = 1.3M): ask once if it is stage 1 of this goal (Sam, 21 Dec 2026)
    try { var sq = stgQ(D, R), fu = el.querySelector('.gd-full'); if (sq && fu && !fu.querySelector('[data-gdstg]')) { var sb2 = document.createElement('button'); sb2.type = 'button'; sb2.setAttribute('data-gdstg', '1'); sb2.style.cssText = 'display:block;width:100%;margin:4px 0;padding:7px 10px;border-radius:12px;border:1px dashed #D4AF37;background:rgba(212,175,55,.12);color:inherit;font:800 12.5px/1.35 Montserrat,system-ui;text-align:left';
      sb2.innerHTML = '🪜 ' + A(R.T) + ' = ' + A(+sq.B.amt) + ' + ' + A(+sq.S.amt) + '. Is the ' + A(+sq.S.amt) + ' stage 1 of the ' + A(+sq.B.amt) + '? Tap'; fu.insertBefore(sb2, fu.firstChild);
      sb2.onclick = function (e) { e.stopPropagation(); stgAsk(D, k, R, sq) } } } catch (e2) {}
    [].forEach.call(el.querySelectorAll('[data-gdp]'), function (b) { b.onclick = function (e) { e.stopPropagation(); if (b.classList.contains('gd-ring')) { localStorage.setItem(MIN, '0'); dock(D, k); return } if (window.FOCUS && R.gid) return FOCUS.edit(R.gid); openParams(D, k, R) } });   // the ring opens the full dial: details, ⇄ swap, ⚙️ (Sam, 16 Dec 2026)
    el.onclick = function (e) { if (el.classList.contains('min')) { localStorage.setItem(MIN, '0'); dock(D, k) } };
    var mb = el.querySelector('[data-gdmin]'); if (mb) mb.onclick = function (e) { e.stopPropagation(); localStorage.setItem(MIN, '1'); dock(D, k) };
    [].forEach.call(el.querySelectorAll('[data-gdhide]'), function (b) { b.onclick = function (e) { e.stopPropagation(); localStorage.setItem(HIDE, String(Date.now() + 18e5)); dock(D, k); if (window.toast) toast('🙈 Goal meter hidden for 30 minutes') } });
    var sb = el.querySelector('[data-gdset]'); if (sb) sb.onclick = function (e) { e.stopPropagation(); setup(D, k) };
    // on a phone it sits just above the bottom menu, and the page leaves room for it
    if (innerWidth < 1000) { var t2 = document.getElementById('tabs2'), h2 = t2 && !t2.hidden ? t2.offsetHeight : 0; el.style.bottom = h2 + 'px'; document.body.style.paddingBottom = (el.offsetHeight + h2 - 20) + 'px' } else { el.style.bottom = ''; document.body.style.paddingBottom = (el.offsetHeight - 16) + 'px' }
    won(D, k, R);
  }
  // the same dial in full, at the end of every page, just before the footer
  var OPENP = false;
  function panel(D, k) {
    var R = calc(D); if (!R) return null; css();
    var c = R.c, eq = R.mode === 'comm' && !R.pmode ? '<div style="font:900 17px Montserrat,system-ui;color:#F3DC97">🏆 ' + A(R.T) + ' <small style="font-weight:700;color:#AFC0D8">by ' + R.end.toLocaleString('en-US', { month: 'short', year: 'numeric' }) + '</small></div><div style="color:#AFC0D8;margin-bottom:6px">= ' + A(R.need.mAmt) + ' a month · 1 deal ≈ ' + A(c.avg) + '</div>' +
      '📅 Each month: <b style="font-size:16px;color:#4DA3FF">' + R.need.dM + ' deal' + (R.need.dM > 1 ? 's' : '') + '</b><br>🗓️ Each week: <b style="font-size:16px;color:#3CE6D2">' + R.need.mW + ' meeting' + (R.need.mW > 1 ? 's' : '') + '</b> <small>(' + R.need.mM + ' a month · ' + c.mpd + ' meetings = 1 deal)</small><br>📞 Each day: <b style="font-size:16px;color:#7CF29C">' + R.need.cD + ' calls</b> <small>(' + R.need.cW + ' a week · ' + c.cpm + ' calls = 1 meeting)</small>'
      : '🏆 <b>' + esc(R.rows[0].t) + '</b><br>' + R.rows.slice(1).map(function (r) { return r.ic + ' ' + esc(r.lab) + ': <b>' + (R.mode === 'amt' ? esc(r.show) : r.show) + '</b>' }).join('<br>');
    var el = k.card('<div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><div class="h2" style="margin:0;white-space:nowrap">⌚ My goal dial</div><span style="display:flex;gap:6px"><button class="btn ghost sm" data-gdp2>📏 My parameters</button><button class="btn ghost sm" data-gdset2>⚙️ My numbers</button></span></div><p class="sub notranslate" style="color:#fff;font-weight:800">' + esc(GT(R.g)) + '</p>' +
      (R.started ? '' : '<p class="sub" style="color:#3ce6d2">🚀 Counting starts ' + new Date(R.st + '-01T00:00:00').toLocaleString('en-US', { month: 'long', year: 'numeric' }) + '. Use the ' + R.startsIn + ' days before to build your pipeline.</p>') +
      // the ring in the centre; the numbers fold under "Show details" (Sam, 18 Dec 2026)
      '<div style="display:flex;justify-content:center;margin:8px 0 4px">' + watch(R, 190) + '</div>' +
      '<button type="button" class="btn ghost full sm" data-gdmore style="margin-top:6px">' + (OPENP ? 'Hide details ▴' : 'Show details ▾') + '</button>' +
      '<div data-gddet' + (OPENP ? '' : ' hidden') + '><div class="gd-eq" style="margin-top:10px">' + eq + '</div><div style="margin-top:10px">' + rowsHTML(R, true) + '</div>' +
      '<p class="sub" style="font-size:12px">' + (R.mode === 'comm' ? 'Fills up by itself: deals from Goals → My EOIs & deals, meetings and calls from Log today\'s numbers (calls = conversations had).' : 'Fills up by itself from where this goal is counted.') + ' When this goal is reached, the next one takes its place.</p></div>');
    el.classList.add('gd-card'); el.id = 'gdpanel';
    el.querySelector('[data-gdmore]').onclick = function () { OPENP = !OPENP; var d = el.querySelector('[data-gddet]'); d.hidden = !OPENP; this.textContent = OPENP ? 'Hide details ▴' : 'Show details ▾' };
    el.querySelector('[data-gdset2]').onclick = function () { setup(D, k) };
    el.querySelector('[data-gdp2]').onclick = function () { openParams(D, k, R) };
    [].forEach.call(el.querySelectorAll('[data-gdq]'), function (b) { b.onclick = function (e) { e.stopPropagation(); quick(D, k, R, R.rows[+b.getAttribute('data-gdq')]) } });   // the Goals page meter's rows log too (Sam, 20 Dec 2026)
    return el;
  }
  // 📏 straight to the goal's own parameters in Goals (Sam, 16 Dec 2026): what's set there is exactly what the meter and the check-in ask for
  function stgQ(D, R) { if (!R || !R.ch || !R.ch.L) return null; var g = R.g, y = String(g.by || g.year || '').slice(0, 4), sep = (D.dial && D.dial.stNo) || [];
    var z = R.ch.L.filter(function (z) { return +z.amt !== +g.amt && String(z.by || z.year || '').slice(0, 4) === y && sep.indexOf((R.gid || 'main') + '|' + z.id) < 0 })[0]; if (!z) return null; var big = +z.amt > +g.amt;
    return { z: z, big: big, B: big ? z : g, S: big ? g : z, bid: big ? z.id : (R.gid || 'main'), sid: big ? (R.gid || 'main') : z.id } }
  function stgAsk(D, k, R, sq) { var z = sq.z, m = document.createElement('div'); m.className = 'ob-wel'; m.style.zIndex = '10055';
    m.innerHTML = '<div style="max-width:420px;margin:0 auto;text-align:left"><h2 style="margin:0 0 8px">🪜 One goal or two?</h2><p class="sub" style="font-size:14px;line-height:1.5">Your meter shows <b>' + A(R.T) + '</b> because it adds:<br>• ' + esc(String(sq.B.text || '').slice(0, 70)) + ': <b>' + A(+sq.B.amt) + '</b><br>• ' + esc(String(sq.S.text || '').slice(0, 70)) + ': <b>' + A(+sq.S.amt) + '</b></p><p class="sub" style="font-size:14px">Is the ' + A(+sq.S.amt) + ' part of the ' + A(+sq.B.amt) + ' (its first stage), or extra on top?</p>' +
      '<button class="btn full" id="gsy">🪜 Part of it: Stage 1 = ' + A(+sq.S.amt) + ', total ' + A(+sq.B.amt) + '</button><button class="btn ghost full" id="gsn" style="margin-top:6px">➕ Extra: keep ' + A(R.T) + ' in total</button><button class="btn ghost full sm" id="gsx" style="margin-top:6px">Later</button></div>';
    document.body.appendChild(m);
    m.querySelector('#gsx').onclick = function () { m.remove() };
    m.querySelector('#gsn').onclick = function () { var q = D.dial = D.dial || {}; (q.stNo = q.stNo || []).push((R.gid || 'main') + '|' + z.id); k.save(); m.remove(); dock(D, k); if (window.toast) toast('👍 Kept as two goals') };
    m.querySelector('#gsy').onclick = function () { m.remove(); if (window.ONB && ONB.combine) ONB.combine(D, k, sq.bid, sq.sid); setTimeout(function () { dock(D, k) }, 300) } }
  function openParams(D, k, R) { var id = R && R.gid || 'main'; window.__gview = 'mine'; k.go('plan');
    var n = 0, t = setInterval(function () { var b = document.querySelector('[data-mge="' + id + '"]'); if (!b && ++n < 20) return; clearInterval(t); if (!b) return; b.click();
      setTimeout(function () { var p = document.getElementById('ngpm'); if (p) { var lb = p.previousElementSibling && p.previousElementSibling.previousElementSibling; (lb || p).scrollIntoView({ behavior: 'smooth', block: 'start' }) } }, 250) }, 150) }
  // a reached goal celebrates once: the fanfare plays one time, poppers stay in the background for the day, and the goal leaves the dial
  // (before 13 Dec 2026 the dial picked the reached goal again and replayed the win sound on every tap)
  function won(D, k, R) {
    var W = D.dial.wonIds = D.dial.wonIds || []; if (R.rows[0].pct < 100 || D.dial.won === R.gid) return;
    if (R.g) R.g.reached = R.g.reached || td(); D.dial.won = R.gid; if (W.indexOf(R.gid) >= 0) { if (k && k.save) k.save(); return } W.push(R.gid); if (W.length > 50) W.splice(0, W.length - 50);
    if (window.CELE && CELE.add) { CELE.add(D, { t: 'goal', msg: 'Goal reached: ' + GT(R.g), sub: '' }); try { CELE.run(D, k) } catch (e) {} }
    var nx = goals(D).filter(function (x) { return x.id !== R.gid })[0];
    if (window.FX && FX.win) FX.win('First goal reached! 🏆', nx ? 'Next up on your dial: ' + nx.g.text : 'Set your next goal in Goals');
    if (nx) { D.dial.gid = nx.id; D.dial.pin = 0; delete D.dial.start } if (k && k.save) k.save();
  }
  // the member's own numbers: which goal, commission per deal, meetings per deal, calls per meeting
  function setup(D, k, after) {
    css(); var x = cfg(D), c = D.dial || {}, G = goals(D), m = document.createElement('div'); m.className = 'ob-wel';
    if (!G.length) { if (window.FX && FX.win) FX.win('Add a goal with a number first', 'Goals → My goals → Add a new goal'); return }
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">⌚ My goal dial</h2><p class="sub" style="text-align:center">Pick the goal to show on your dial above the menu: money, career or study.</p>' +
      '<label class="lbl" for="gdg">Goal on my dial</label><select class="sel" id="gdg"><option value=""' + (c.pin ? '' : ' selected') + '>⏱ My earliest goal (automatic)</option>' + G.map(function (y) { return '<option value="' + y.id + '"' + (c.pin && y.id === c.gid ? ' selected' : '') + '>' + esc(GT(y.g)) + ' · ' + (+y.g.amt > 0 ? (y.g.unit && y.g.unit !== 'AED' ? f(y.g.amt) + ' ' + esc(y.g.unit) : A(y.g.amt)) : y.g.lad ? '🪜 levels' : '📏 5 parameters') + '</option>' }).join('') + '</select>' +
      '<label class="lbl" for="gdr">Goals ending in the same year</label><select class="sel" id="gdr">' + [['w', '🔁 Take turns: one week each'], ['d', '🔁 Take turns: every other day'], ['off', '⏱ Earliest only']].map(function (o) { return '<option value="' + o[0] + '"' + ((c.rot || 'w') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>' }).join('') + '</select>' +
      '<label class="lbl" for="gdt">🏆 Goal amount in AED (shown in the ring, e.g. 100000)</label><input class="in" id="gdt" inputmode="numeric" placeholder="Leave empty to work it out" value="' + (((c.aedT || {})[(x && x.id) || ''] ) || '') + '">' +
      '<div id="gdcm"><label class="lbl" for="gda">Average commission per deal (AED)</label><input class="in" id="gda" inputmode="numeric" value="' + (c.avg || '') + '">' +
      '<div class="grid2"><div><label class="lbl" for="gdm">Meetings to close 1 deal</label><input class="in" id="gdm" inputmode="numeric" value="' + (c.mpd || 4) + '"></div><div><label class="lbl" for="gdc">Calls to get 1 meeting</label><input class="in" id="gdc" inputmode="numeric" value="' + (c.cpm || 60) + '"></div></div></div>' +
      (window.PLM && PLM.daysHTML ? '<label class="lbl">🗓️ The days I work</label>' + PLM.daysHTML(D, 'gdwk') + '<input type="hidden" id="gdw" value="' + (c.wd || 6) + '">' : '') + '<div class="grid2"><div style="display:none"></div><div><label class="lbl" for="gds">Start counting from</label><input class="in" type="month" id="gds" value="' + esc((c.sm || {})[c.gid + '|' + ((x && (x.g.by || x.g.year)) || '')] || '') + '"></div></div>' +
      '<div class="ob-tip" id="gdpv" style="margin-top:10px"></div><button class="btn full" id="gdsv" style="margin-top:10px">Save my dial →</button><div style="text-align:center;margin-top:8px"><a href="#" id="gdcx" class="sub" style="color:#9FB2CF">Cancel</a></div></div>';
    document.body.appendChild(m); if (window.PLM && PLM.daysBind) PLM.daysBind(m, D, function (W) { var h = m.querySelector('#gdw'); if (h) { h.value = W.length; try { h.dispatchEvent(new Event('input', { bubbles: true })) } catch (e) {} } });
    var rd = function () { return { gid: m.querySelector('#gdg').value, avg: +String(m.querySelector('#gda').value).replace(/[^\d]/g, '') || 0, mpd: Math.max(1, +m.querySelector('#gdm').value || 1), cpm: Math.max(1, +m.querySelector('#gdc').value || 1), wd: +m.querySelector('#gdw').value || 6, rot: m.querySelector('#gdr').value, start: m.querySelector('#gds').value } };
    var pv = function () { var v = rd(), g = (G.filter(function (y) { return y.id === v.gid })[0] || G[0]).g, T = +g.amt; m.querySelector('#gdcm').style.display = T > 0 && useDeals(D, g) ? '' : 'none'; if (!(T > 0)) { m.querySelector('#gdpv').textContent = g.lad ? '🪜 The dial shows your levels done and your parameters for this month, this week and today. Tap one on the dial to log it.' : '📏 The dial shows your parameters for this month, this week and today. Tap one on the dial to log it.'; return } if (!useDeals(D, g)) { m.querySelector('#gdpv').textContent = 'This goal isn\'t a commission goal, so the dial splits its amount by month, week and day.'; return } var dl = Math.max(1, Math.ceil(T / Math.max(1, v.avg))), mt = dl * v.mpd, cl = mt * v.cpm; m.querySelector('#gdpv').innerHTML = '📐 ' + A(T) + ' ÷ ' + A(v.avg) + ' = <b>' + dl + ' deals</b> → × ' + v.mpd + ' = <b>' + mt + ' meetings</b> → × ' + v.cpm + ' = <b>' + cl.toLocaleString('en-US') + ' calls</b>' };
    [].forEach.call(m.querySelectorAll('input,select'), function (e) { e.oninput = pv; e.onchange = pv }); pv();
    m.querySelector('#gdcx').onclick = function (e) { e.preventDefault(); m.remove() };
    m.querySelector('#gdsv').onclick = function () { var v = rd(), d = D.dial = D.dial || {}; d.pin = v.gid ? 1 : 0; if (!v.gid) v.gid = G[0].id; if (d.gid !== v.gid) delete d.won; d.gid = v.gid; d.avg = v.avg || avgComm(D); d.aedT = d.aedT || {}; var at = +String((m.querySelector('#gdt') || {}).value || '').replace(/[^\d]/g, '') || 0; if (at) d.aedT[v.gid] = at; else delete d.aedT[v.gid]; d.mpd = v.mpd; d.cpm = v.cpm; d.wd = v.wd; d.rot = v.rot; var gg = (G.filter(function (y) { return y.id === v.gid })[0] || G[0]).g, sk = d.gid + '|' + (gg.by || gg.year); d.sm = d.sm || {}; if (v.start) d.sm[sk] = v.start; else delete d.sm[sk];
      if (k && k.save) k.save(); m.remove(); localStorage.setItem(MIN, '0'); if (window.FX && FX.tick) FX.tick(); if (after) after(); else if (k && k.go) k.go(typeof window.PLTAB === 'function' ? PLTAB() : window.PLTAB || 'home') };
  }
  window.DIAL = { dock: dock, panel: panel, setup: setup, calc: calc, hvAdd: function (D, kind, n) { return hvAdd(D, kind, n) }, hvToday: hvToday };
})();
