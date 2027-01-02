/* Wealth Path Planner: Money managers (Sam, 9 Dec 2026: "do all 16").
   One budget card on the Money tab, plus a grid of 16 managers. Each opens as a sheet, and everything it
   records (spends, bills, debts, savings pots, gratuity…) adds up into the Money dashboard and net worth.
   Plain manual entry: no bank login. */
(function () {
  var D, k, M;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var td = function (o) { var d = new Date(); d.setDate(d.getDate() + (o || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  var ymOf = function (s) { return String(s).slice(0, 7) };
  var CUR = function () { return (window.PLCUR && PLCUR.get()) || 'AED' };
  var V = function (n) { return window.PLCUR && PLCUR.cv ? PLCUR.cv(n) : +n || 0 }, LB = function () { return window.PLCUR && PLCUR.lab ? PLCUR.lab() : CUR() };   // screen currency (saved amounts never change)
  var f = function (n) { return LB() + ' ' + Math.round(V(n)).toLocaleString('en-US') };
  var kf = function (n) { n = Math.round(V(n)); var a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'K' : a.toLocaleString('en-US')) };
  var num = function (v) { v = +String(v || '').replace(/,/g, ''); return isFinite(v) ? v : 0 };
  var uid = function () { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
  var mAdd = function (ds, n) { var d = new Date(ds + 'T12:00:00'); var day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return d.toISOString().slice(0, 10) };
  var daysTo = function (ds) { return Math.round((new Date(ds + 'T12:00:00') - new Date(td() + 'T12:00:00')) / 864e5) };
  var nice = function (ds) { return new Date(ds + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) };
  function toast(t) { var e = document.createElement('div'); e.textContent = t; e.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#111a2e;color:#fff;border:1px solid #ffd23f;border-radius:14px;padding:10px 16px;font-weight:700;z-index:10001;max-width:90vw;text-align:center'; document.body.appendChild(e); setTimeout(function () { e.remove() }, 2600) }
  function init() {
    M = D.money; ['tx', 'bills', 'subs', 'rem', 'pots'].forEach(function (x) { if (!Array.isArray(M[x])) M[x] = [] });
    if (!M.bud || typeof M.bud !== 'object') M.bud = {};
    try { M.tx.forEach(function (t) { if (t.c === 'Other' && !t.uo && t.n && t.n !== 'From bank message') { var g = guess(t.n); if (g && g !== 'Other') t.c = g } }) } catch (e) {}   // auto-sort old ones too (Sam, 17 Dec 2026)
    try { autoTitles() } catch (e) {}
    try { if (Array.isArray(M.gone) && M.gone.length) { var G = {}; M.gone.forEach(function (g) { G[g] = 1 }); M.tx = M.tx.filter(function (t) { return !t.id || !G[t.id] }) } } catch (e) {}   // a payment you sorted or removed never comes back when another device syncs (Sam, 1 Jan 2027)
    try { fixNotices(D, !!M.fx27); M.fx27 = 1 } catch (e) {}
    try { if (!M.fx29) { M.fx29 = 1; var nb = fixFuturePays(D); if (nb) setTimeout(function () { toast('🧹 Removed ' + nb + ' card “payment”' + (nb > 1 ? 's' : '') + ' that came from a statement message, not a real payment') }, 3500) } } catch (e) {}
    try { if (!M.fx30) { M.fx30 = 1; var ng = fixGoldDouble(D); if (ng) setTimeout(function () { toast('🧹 Removed the duplicate gold coin entry: the AED ' + ng.toLocaleString() + ' now counts once, as your Gold Bracelet') }, 4500) } } catch (e) {}
    try { if (!M.fx28) { M.fx28 = 1; var nd = fixDoubles(D); if (nd) setTimeout(function () { toast('🧹 ' + nd + ' payment' + (nd > 1 ? 's were' : ' was') + ' saved twice: fixed, each now counted once') }, 2500) } } catch (e) {}
    try { setTimeout(function () { stmtRems(D) }, 4000) } catch (e) {}
    try { ((D.port && D.port.debts) || []).forEach(function (d) { var st = d.stmt; if (!st) return; if (st.paid == null) st.paid = (d.log || []).filter(function (l) { return l.k === 'cpay' && l.d >= (st.at || '') }).reduce(function (a, l) { return a + (+l.v || 0) }, 0); if (st.due && st.paid >= st.v - 0.5 && dd(td(), st.due) > 35) delete d.stmt }) } catch (e) {}   // keep the statement (and what was paid on it) until a month after its due date
  }
  // 📄 card statements and bank notices ("E-stmt… Total due", "to avoid service interruption", "will be debited") were once read as spends:
  // take them out, put back what they took off the bank, and keep a statement on the card as what is due (Sam, 1 Jan 2027)
  var NOTICE = /total due|min\.?\s?due|e-?stmt|avoid (service )?interruption|avoid commitment|under maintenance|will be (debited|deducted|charged)/i;
  // 🧹 the same sorting saved twice (card paid twice, investment added twice, transfer moved twice): undo the extra copy (Sam, 1 Jan 2027)
  function fixDoubles(Dd) { var n = 0, Mx = Dd.money, P = Dd.port || {}, A = P.assets || [], B = banks(Dd), near = function (a, b) { return Math.abs(dd(String(a || '').slice(0, 10) || td(), String(b || '').slice(0, 10) || td())) <= 3 };
    (P.debts || []).forEach(function (d) { if (!Array.isArray(d.log)) return; var keep = []; d.log.forEach(function (l) { if (l.k === 'cpay' && keep.some(function (z) { return z.k === 'cpay' && Math.abs((+z.v || 0) - (+l.v || 0)) < 0.011 && near(z.d, l.d) })) { d.bal = d.base = Math.round(((+(d.base != null ? d.base : d.bal) || 0) + +l.v) * 100) / 100; n++ } else keep.push(l) }); d.log = keep });
    if (Array.isArray(Mx.inv)) { var ki = []; Mx.inv.forEach(function (x) { if (ki.some(function (z) { return z.to === x.to && z.n === x.n && Math.abs(z.v - x.v) < 0.011 && z.d === x.d })) { var a = A.filter(function (q) { return q.n === x.to })[0]; if (a) { a.v = Math.round(((+a.v || 0) - x.v) * 100) / 100; a.op = Math.max(0, Math.round(((+a.op || 0) - x.v) * 100) / 100) } n++ } else ki.push(x) }); Mx.inv = ki }
    if (Array.isArray(Mx.xfer)) { var kx = []; Mx.xfer.forEach(function (x) { if (!x.cp && kx.some(function (z) { return !z.cp && z.f === x.f && z.t === x.t && z.n === x.n && Math.abs(z.v - x.v) < 0.011 && z.d === x.d })) { var F = B.filter(function (q) { return q.n === x.f })[0], T = B.filter(function (q) { return q.n === x.t })[0]; if (F && T) { F.v = Math.round(((+F.v || 0) + x.v) * 100) / 100; T.v = Math.round(((+T.v || 0) - x.v) * 100) / 100 } n++ } else kx.push(x) }); Mx.xfer = kx }
    return n }
  // a statement SMS once read as a transfer ("Total due AED 1,115.25", dated the due date) could be sorted as a card payment: undo it
  // everywhere: the card owes it again, the bank gets it back, it leaves the payments list (Sam, 1 Jan 2027)
  // Sam, 1 Jan 2027: the 31 Dec AED 5,200 went in twice, as "jewellery gold coin" and as "Gold Bracelet". Keep the bracelet, undo the coin (record + asset value).
  function fixGoldDouble(Dd) { var Mx = Dd.money, I = Mx.inv || [], A = (Dd.port && Dd.port.assets) || [], lo = function (x) { return String(x || '').trim().toLowerCase() }, done = 0;
    I.slice().forEach(function (c) { if (!/jewell?ery\s*gold\s*coin/.test(lo(c.to))) return; var twin = I.filter(function (b) { return b !== c && /gold\s*bracelet/.test(lo(b.to)) && Math.abs((+b.v || 0) - (+c.v || 0)) < 0.011 && Math.abs(dd(String(b.d).slice(0, 10), String(c.d).slice(0, 10))) <= 3 })[0]; if (!twin) return;
      Mx.inv = Mx.inv.filter(function (x) { return x !== c }); I = Mx.inv; var v = +c.v || 0, a = A.filter(function (x) { return lo(x.n) === lo(c.to) })[0];
      if (a) { a.v = Math.round(((+a.v || 0) - v) * 100) / 100; a.op = Math.max(0, Math.round(((+a.op || 0) - v) * 100) / 100); if (a.v <= 0.5) Dd.port.assets = A = A.filter(function (x) { return x !== a }) }
      done += v });
    return done }
  function fixFuturePays(Dd) { var Mx = Dd.money, n = 0, today = td(), P = Dd.port || {}, DB = P.debts || [], B = banks(Dd); if (!Array.isArray(Mx.xfer)) return 0;
    Mx.xfer = Mx.xfer.filter(function (x) { if (!x.cp || !(String(x.d || '') > today)) return true; var v = +x.v || 0, d = DB.filter(function (z) { return z.n === x.t })[0];
      if (d) { d.bal = d.base = Math.round(((+(d.base != null ? d.base : d.bal) || 0) + v) * 100) / 100; if (Array.isArray(d.log)) { var k = d.log.findIndex(function (l) { return l.k === 'cpay' && Math.abs((+l.v || 0) - v) < 0.011 && l.d === x.d }); if (k >= 0) d.log.splice(k, 1) }
        if (d.stmt) { d.stmt.paid = Math.max(0, Math.round(((+d.stmt.paid || 0) - v) * 100) / 100); if (Array.isArray(d.stmt.pays)) { var q = d.stmt.pays.findIndex(function (p) { return p[0] === String(x.d).slice(0, 10) && Math.abs(p[1] - v) < 0.011 }); if (q >= 0) d.stmt.pays.splice(q, 1) } } }
      var A = x.f && x.f !== 'Bank (SMS)' ? B.filter(function (b) { return b.n === x.f })[0] : null; if (A) A.v = Math.round(((+A.v || 0) + v) * 100) / 100;
      if (Array.isArray(Mx.cpl)) { var c = Mx.cpl.findIndex(function (z) { return Math.abs((+z.v || 0) - v) < 0.011 && z.d === x.d }); if (c >= 0) Mx.cpl.splice(c, 1) }
      n++; return false }); return n }
  function tomb(Dd, t) { if (!t || !t.id) return; var Mx = Dd.money; Mx.gone = Mx.gone || []; if (Mx.gone.indexOf(t.id) < 0) Mx.gone.push(t.id); if (Mx.gone.length > 800) Mx.gone.splice(0, Mx.gone.length - 800) }
  function fixNotices(Dd, done) { var Mx = Dd.money, B = banks(Dd), C = ((Dd.port && Dd.port.debts) || []).filter(function (d) { return d.cat === 'card' || /card/i.test(d.n || '') });
    Mx.tx = Mx.tx.filter(function (t) { if (!NOTICE.test(t.n || '') || t.srt) return true;
      if (!done && t.bo && t.bi != null && B[t.bi]) B[t.bi].v = Math.round(((+B[t.bi].v || 0) + +t.v) * 100) / 100;   // the bank was given back once already
      if (/total due|e-?stmt/i.test(t.n || '')) { var d = C.filter(function (z) { return t.c4 && z.c4 === t.c4 })[0] || (C.length === 1 ? C[0] : null); if (d && !(d.stmt && d.stmt.v === +t.v)) d.stmt = { v: +t.v, min: 0, due: t.d, at: td() } }
      return false }) }
  // 🔔 each card statement due date goes to the Planner reminders (email / phone): 5 days before, 1 day before and on the day; a paid statement's reminders are taken away (Sam, 1 Jan 2027)
  // a credit card has 3 numbers: the minimum due, the statement balance (pay it by the due date to avoid interest) and the full card balance today.
  // A payment is added to what was paid on this statement; the statement itself stays, so you see minimum ✅ / statement ✅ / left to pay (Sam, 1 Jan 2027)
  function stmtPay(d, v, dt) { var s2 = d.stmt; if (!s2) return; s2.paid = Math.round(((+s2.paid || 0) + (+v || 0)) * 100) / 100; (s2.pays = s2.pays || []).push([String(dt || td()).slice(0, 10), +v]); if (s2.pays.length > 20) s2.pays = s2.pays.slice(-20) }
  function stmtLeft(s2) { return s2 ? Math.max(0, Math.round(((+s2.v || 0) - (+s2.paid || 0)) * 100) / 100) : 0 }
  function stmtRems(Dd) { var me = {}; try { me = JSON.parse(localStorage.getItem('pl_s') || '{}') } catch (e) {} if (!me.t) return;
    var now = td(), out = []; ((Dd.port && Dd.port.debts) || []).forEach(function (d, i) { var s2 = d.stmt; if (!s2 || !s2.due || stmtLeft(s2) <= 0.5) return; var left = stmtLeft(s2), minL = Math.max(0, (+s2.min || 0) - (+s2.paid || 0));
      [5, 1, 0].forEach(function (r) { var x = new Date(s2.due + 'T12:00:00'); x.setDate(x.getDate() - r); var day = x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); if (day < now) return;
        out.push({ id: 'c' + (d.c4 || i) + '_' + s2.due + '_' + r, day: day, title: '💳 ' + String(d.n).slice(0, 40) + (d.c4 ? ' ··' + d.c4 : '') + ': AED ' + fmtN(left) + (r ? ' due in ' + r + ' day' + (r === 1 ? '' : 's') : ' due today'), note: 'Statement balance AED ' + fmtN(s2.v) + (s2.paid ? ', paid AED ' + fmtN(s2.paid) : '') + ', left AED ' + fmtN(left) + ' · due ' + nice(s2.due) + (minL ? ' · minimum still to pay AED ' + fmtN(minL) : s2.min ? ' · minimum paid ✅' : '') + '. Pay the full amount to avoid interest. Once your bank SMS shows it paid, the Planner clears this reminder.' }) }) });
    var sig = JSON.stringify(out); if (Dd.money.cardRemSig === sig) return;
    fetch('/api/pl/rems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: me.t, em: me.em || '', kind: 'card', list: out }) }).then(function (r) { if (r.ok) { Dd.money.cardRemSig = sig; try { PLK.save() } catch (e) {} } }).catch(function () {}) }
  function cardDues(Dd) { return ((Dd.port && Dd.port.debts) || []).filter(function (d) { return d.stmt && d.stmt.due && stmtLeft(d.stmt) > 0.5 }).map(function (d) { return { n: d.n, c4: d.c4 || '', v: d.stmt.v, min: d.stmt.min || 0, due: d.stmt.due } }).sort(function (a, b) { return a.due < b.due ? -1 : 1 }) }
  function stmtIn(Dd, x) { var C = ((Dd.port && Dd.port.debts) || []).filter(function (d) { return d.cat === 'card' || /card/i.test(d.n || '') }), d = C.filter(function (z) { return x.c4 && z.c4 === x.c4 })[0];
    if (!d) { var free = C.filter(function (z) { return !z.c4 }); if (C.length === 1 && !C[0].c4) d = C[0]; else if (free.length === 1 && C.length === 1) d = free[0] } if (d && x.c4 && !d.c4) d.c4 = x.c4;
    var when = x.due ? nice(x.due) : '';
    if (!d) return '📄 Card statement' + (x.c4 ? ' ··' + x.c4 : '') + ': AED ' + fmtN(x.v) + ' due' + (when ? ' by ' + when : '') + '. Not spending. Add this card in Portfolio › What I owe to track it.';
    if (d.stmt && d.stmt.due === (x.due || '') && Math.abs(d.stmt.v - +x.v) < 0.01) return '📄 ' + d.n + ' statement already noted.'; d.stmt = { v: +x.v, min: +x.min || 0, due: x.due || '', at: td(), paid: 0 };
    return '📄 ' + d.n + ' statement: AED ' + fmtN(x.v) + ' due' + (when ? ' by ' + when : '') + (x.min ? ' (min AED ' + fmtN(x.min) + ')' : '') + '. Not spending: pay it, then it comes off the card.' }
  // ---- shared numbers ----
  function cats() { var c = (M.exp || []).map(function (x) { return x.n }), lim = td(-92); ['Food & groceries', 'Transport & fuel', 'Fun & eating out'].forEach(function (x) { if (c.indexOf(x) < 0) c.push(x) });
    (M.tx || []).forEach(function (t) { if (t.c && t.d >= lim && c.indexOf(t.c) < 0 && t.c !== 'Other') c.push(t.c) }); XC.forEach(function (x) { if (c.indexOf(x) < 0) c.push(x) }); c = c.filter(function (x) { return x !== 'Other' }); c.push('Other'); return c }
  // the usual household categories are always there to pick (Sam, 1 Jan 2027)
  var XC = ['Rent & housing', 'DEWA & utilities', 'Phone & internet', 'Coffee & snacks', 'Shopping & clothes', 'Gifts & flowers', 'Health & medical', 'Pharmacy', 'Insurance', 'School & education', 'Kids & childcare', 'Maid & home help', 'Home & furniture', 'Personal care & salon', 'Gym & sports', 'Subscriptions & apps', 'Travel & flights', 'Hotels & holidays', 'Car service & parking', 'Salik & fines', 'Taxi & metro', 'Money sent home', 'Charity & zakat', 'Pets', 'Government & visa fees', 'Bank fees & charges', 'Business expenses'];   // categories in recent use show too; Other always last
  function budOf(c) { if (M.bud[c] != null) return +M.bud[c] || 0; var e = (M.exp || []).filter(function (x) { return x.n === c })[0]; return e ? (window.PLDUE ? PLDUE.amt(e, td().slice(0, 7)) : +e.v || 0) : 0 }   // an every-3-months payment is its full amount in the month it is due
  function spent(ym, c) { return M.tx.filter(function (t) { return ymOf(t.d) === ym && (!c || t.c === c) }).reduce(function (s, t) { return s + (+t.v || 0) }, 0) }
  function debts() { if (D.port) return (D.port.debts || []).map(function (d) { return { n: d.n, bal: +d.bal || 0, rate: +d.rate || 0, pay: +d.pay || 0, ref: d } }); return (D.money.debts || []).map(function (d) { return { n: d.n, bal: +d.v || 0, rate: +d.rate || 0, pay: +d.pay || 0, ref: d } }) }
  function assets() { return D.port ? (D.port.assets || []) : (M.assets || []) }
  function liquid() { var a = assets().filter(function (x) { return !D.port || x.cat === 'bank' || x.qz }).reduce(function (s, x) { return s + (+x.v || 0) }, 0); var sv = (M.saved || []).reduce(function (s, x) { return s + (+x.amt || 0) }, 0); return Math.max(a, sv) }   // savings pots are money set aside inside these savings, so they are not added again
  function potsTotal() { return M.pots.reduce(function (s, p) { return s + (+p.s || 0) }, 0) }
  function month() { var L = k.LG ? k.LG.cur : { i: 0, e: 0, d: 0 }; return { i: (+L.i || 0) + (+L.p || 0) + (+L.c || 0), e: +L.e || 0, d: +L.d || 0 } }   // income includes passive income, as on the Money month card
  function netWorth() { var a = assets().reduce(function (s, x) { return s + (+x.v || 0) * (function (x) { var s0 = +x.own; return s0 > 0 && s0 < 100 ? s0 / 100 : 1 })(x) }, 0), d = debts().reduce(function (s, x) { return s + x.bal }, 0); return a - d }
  function upsertAsset(tag, row) { var A = assets(), i = -1; A.forEach(function (x, j) { if (x.mtag === tag) i = j }); row.mtag = tag; if (D.port) row.cat = row.cat || 'other'; if (i >= 0) A[i] = Object.assign(A[i], row); else A.push(row) }
  function calAdd(id, date, title) { D.cal = D.cal || []; if (D.cal.some(function (e) { return e.id === id })) return false; D.cal.push({ id: id, date: date, time: '10:00', title: title, done: false, remind: 1 }); return true }
  var RATES = {};
  function rate(from, to, cb) {
    if (from === to) return cb(1); var key = from + '>' + to; if (RATES[key]) return cb(RATES[key]);
    var c = M.fxc && M.fxc[key]; if (c && c.at === td()) { RATES[key] = c.r; return cb(c.r) }
    fetch('https://open.er-api.com/v6/latest/' + from).then(function (r) { return r.json() }).then(function (j) { var r = j && j.rates && j.rates[to]; if (!r) throw 0; RATES[key] = r; M.fxc = M.fxc || {}; M.fxc[key] = { r: r, at: td() }; k.save(); cb(r) }).catch(function () { cb(c ? c.r : 0) });
  }
  var HOMEDEF = { ne: 'NPR', hi: 'INR', ur: 'PKR', bn: 'BDT', tl: 'PHP', si: 'LKR', ta: 'INR', te: 'INR', ml: 'INR', kn: 'INR', mr: 'INR', gu: 'INR', pa: 'INR', id: 'IDR', ms: 'MYR', th: 'THB', vi: 'VND', 'zh-CN': 'CNY', ru: 'RUB', tr: 'TRY', fa: 'IRR' };
  function homeCur() { return M.homeCur || HOMEDEF[(window.PLLANG && PLLANG.get()) || 'en'] || 'INR' }
  function curSel(id, v) { var L = (window.PLCUR && PLCUR.list) || [['INR', ''], ['NPR', ''], ['PKR', '']]; return '<select class="sel in" id="' + id + '" data-aed="1">' + L.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === v ? ' selected' : '') + '>' + c[0] + ' · ' + c[1] + '</option>' }).join('') + '</select>' }

  // ---- sheet ----
  function sheet(title, draw) {
    var o = document.createElement('div'); o.className = 'ob-wel msheet';
    o.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.85);overflow:hidden;touch-action:pan-y;display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';   // sheets open at the top, wide on tablets (Sam, 9 Dec 2026)
    document.body.appendChild(o);
    var api = {
      el: o,
      redraw: function () {
        var st = (o.querySelector('.msb') || {}).scrollTop || 0;
        o.innerHTML = '<div class="card" style="text-align:left;max-width:min(760px,100%);width:100%;min-width:0;overflow:hidden;box-sizing:border-box;margin:0;border-radius:22px;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;padding-bottom:0">' +
          '<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">' + title + '</div><button class="btn ghost sm" data-close style="flex:none">✕ Cancel</button></div>' +
          '<div class="msb" style="overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;padding:8px 2px 18px;min-width:0">' + draw.html() + '</div></div>';
        o.querySelector('[data-close]').onclick = api.close; draw.bind(o, api); o.querySelector('.msb').scrollTop = st;
      },
      close: function () { o.remove(); k.go('money') }
    };
    o.onclick = function (e) { if (e.target === o) api.close() };
    api.redraw(); return api;
  }
  var row = function (l, r, c) { return '<div class="pt-row"><span>' + l + '</span><b style="color:' + (c || '#fff') + '">' + r + '</b></div>' };
  var bar = function (p, c) { p = Math.max(0, Math.min(100, p)); return '<div style="height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:4px 0 2px"><i style="display:block;height:100%;width:' + p + '%;background:' + (c || '#3ce6d2') + '"></i></div>' };
  var lbl = function (t) { return '<label class="lbl">' + t + '</label>' };
  var inp = function (id, v, ph, ty) {   // date/time fields: no inputmode (it stopped the iPhone date picker from opening), full width, tall enough to tap (Sam, 10 Dec 2026)
    if (ty === 'date' || ty === 'time') return '<input class="in" id="' + id + '" type="' + ty + '" value="' + esc(v == null ? '' : v) + '" style="display:block;width:100%;max-width:100%;box-sizing:border-box;min-height:50px;-webkit-appearance:none;appearance:none;text-align:left">';
    return '<input class="in" id="' + id + '" type="' + (ty || 'number') + '" inputmode="' + (ty ? 'text' : 'decimal') + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(ph || '') + '">' };
  var $ = function (o, s) { return o.querySelector(s) };

  // ======== 1+2 · budgets and quick spend ========
  // 📷 read a bill, receipt or payment screenshot on the phone (Sam, 15 Dec 2026): total, shop and date go into the form. Nothing is uploaded or kept.
  function billParse(t) { var L = String(t || '').split(/\n+/).map(function (x) { return x.replace(/\s+/g, ' ').trim() }).filter(Boolean), all = L.join(' '), N = function (x) { var m = String(x).match(/(\d{1,3}(?:[,\s]\d{3})+(?:\.\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?!.*\d)/); return m ? +m[1].replace(/[,\s](?=\d{3}\b)/g, '').replace(',', '.') : 0 }, v = 0, best = -1;
    L.forEach(function (x, i) { var w = /grand\s*total|total\s*(amount|due|payable|incl|aed|inc)|amount\s*(paid|due|payable)|net\s*(amount|total|payable)|balance\s*due|to\s*pay|you\s*paid|paid\s*amount|الإجمالي|المجموع/i.test(x) ? 3 : /^total\b|\btotal\b/i.test(x) && !/sub\s*-?\s*total|vat|tax|qty|items?\b|discount|saving/i.test(x) ? 2 : 0; if (!w) return; var n = N(x) || N(L[i + 1] || ''); if (n > 0 && n < 1e6 && (w > best || (w === best && n >= v))) { v = n; best = w } });
    if (!v) { var m = all.match(/(?:AED|Dhs?\.?|USD|EUR|GBP|INR|NPR|SAR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i) || all.match(/([\d,]+\.\d{2})\s*(?:AED|Dhs?)\b/i); if (m) v = +m[1].replace(/,/g, '') }
    if (!v) L.forEach(function (x) { (x.match(/\d[\d,]*\.\d{2}\b/g) || []).forEach(function (q) { var n = +q.replace(/,/g, ''); if (n > v && n < 1e5) v = n }) });
    var d = '', iso = all.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/); if (iso) d = iso[1] + '-' + iso[2] + '-' + iso[3]; else L.some(function (ln) { var re = /\b(\d{1,2})[\/\-. ](\d{1,2}|[A-Za-z]{3,9})[\/\-., ]+(\d{2,4})\b/g, dm; while ((dm = re.exec(ln))) { var mo = isNaN(+dm[2]) ? 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(dm[2].toLowerCase().slice(0, 3)) / 3 + 1 : +dm[2], yy = +dm[3] < 100 ? 2000 + +dm[3] : +dm[3]; if (mo >= 1 && mo <= 12 && +dm[1] >= 1 && +dm[1] <= 31 && yy > 2019) { d = yy + '-' + String(mo).padStart(2, '0') + '-' + String(+dm[1]).padStart(2, '0'); if (d <= td()) return 1; d = '' } } return 0 });
    if (d && (d > td() || d < '2020-01-01')) d = '';
    var to = ''; L.some(function (ln) { to = (ln.match(/\b(?:paid to|sent to|to|at|merchant)\s*:?\s+([A-Za-z][A-Za-z0-9&'.\- ]{2,30}?)(?=\s+(?:on|for|ref|via|from|aed|amount)\b|[.,;]|$)/i) || [])[1] || ''; return !!to });
    var n = to || (L.filter(function (x) { return /[A-Za-z]{3,}/.test(x) && !/tax invoice|invoice|receipt|welcome|thank|trn|vat|tel|phone|date|time|cashier|order|table|bill no|^\W*$/i.test(x) && x.replace(/[^A-Za-z]/g, '').length >= 3 })[0] || '');
    return { v: Math.round(v * 100) / 100, d: d, n: n.replace(/[^A-Za-z0-9&'.\- ]/g, '').trim().slice(0, 40) } }
  var QS = {};
  function quickSpend(cat) {
    QS = {}; var c0 = cat || M.lastCat || cats()[0], srt = cat === '__sort';
    if (srt) c0 = M.lastCat || cats()[0];
    var s = sheet('➕ Add a spend', {
      html: function () {
        var BK = banks(D); return '<button class="btn ghost full" id="qs_scan" style="margin-bottom:4px">📷 Scan a bill or upload a screenshot</button><input type="file" id="qs_f" accept="image/*,application/pdf" style="display:none"><div class="sub" id="qs_sm" style="text-align:center;font-size:12.5px">' + (QS.msg || 'Take a photo of the bill, or pick a receipt or payment screenshot. It is read on your phone and not saved.') + '</div>' +
          lbl('How much') + inp('qs_v', QS.v || '', CUR()) + lbl('What for') + (function () { var C = cats(), lim = td(-92), used = {}; (M.tx || []).forEach(function (t) { if (t.d >= lim) used[t.c] = 1 });
          var main = C.filter(function (c) { return XC.indexOf(c) < 0 || used[c] || c === c0 }), more = C.filter(function (c) { return main.indexOf(c) < 0 });
          return '<div style="display:flex;flex-wrap:wrap;gap:6px">' + main.map(function (c) { return '<button class="btn ' + (c === c0 ? '' : 'ghost ') + 'sm" data-c="' + esc(c) + '">' + esc(c) + '</button>' }).join('') + '</div>' +
            (more.length ? '<select class="sel" data-cm style="margin-top:8px"><option value="">➕ More categories (' + more.length + ')…</option>' + more.map(function (c) { return '<option>' + esc(c) + '</option>' }).join('') + '</select>' : '') })() +
          lbl('Note (optional)') + inp('qs_n', QS.n || '', 'e.g. Carrefour', 'text') + lbl('Date') + inp('qs_d', QS.d || td(), '', 'date') +
          lbl('Paid with') + '<select class="sel" id="qs_p"><option value="-1">💵 Cash</option>' + BK.map(function (a2, i) { return '<option value="' + i + '"' + (String(QS.p) === String(i) ? ' selected' : '') + '>🏦 ' + esc(a2.n) + (a2.l4 ? ' ••' + esc(a2.l4) : '') + ' (takes it off this account)</option>' }).join('') + '</select>' +
          '<button class="btn full" id="qs_s" style="margin-top:12px">✅ Add</button>' +
          '<button class="btn ghost full sm" id="qs_cp" style="margin-top:8px">💳 I paid my credit card bill (not a spend)</button>' +
          (M.tx.length ? (function () { var oth = M.tx.filter(function (t) { return t.c === 'Other' }), L2 = srt ? oth.slice().reverse() : M.tx.slice(-12).reverse(), C = cats();
            return '<div class="row" style="justify-content:space-between;align-items:center;margin-top:14px"><div class="lbl" style="margin:0">' + (srt ? '📥 To sort (' + oth.length + ')' : 'Latest') + '</div>' + (oth.length || srt ? '<button class="btn ghost sm" id="qs_srt" style="flex:none">' + (srt ? '← Latest' : '📥 To sort: ' + oth.length) + '</button>' : '') + '</div>' + (srt && !oth.length ? '<p class="sub">All sorted. 🎉</p>' : '') +
            L2.map(function (t) { return '<div class="li" style="align-items:center;min-width:0;max-width:100%"><span class="tx" style="min-width:0;flex:1 1 auto;overflow-wrap:anywhere"><select class="sel" data-tc="' + t.id + '" aria-label="Category" style="margin:0 0 3px;padding:4px 8px;font-size:12.5px;width:auto;max-width:100%' + (t.c === 'Other' ? ';border-color:#ffd23f' : '') + '">' + (C.indexOf(t.c) < 0 ? '<option>' + esc(t.c) + '</option>' : '') + C.map(function (c) { return '<option' + (c === t.c ? ' selected' : '') + '>' + esc(c) + '</option>' }).join('') + '<option value="__xfer">↔️ Transfer between my accounts</option><option value="__cpay">💳 Credit card payment (not spending)</option></select>' + (t.n ? ' · <small class="sub">' + esc(t.n) + '</small>' : '') + '<br><small class="sub">' + nice(t.d) + '</small>' + (t.tr || /transfer/i.test(t.n || '') || t.c === 'Other' || +t.v >= 1000 ? ' <button class="btn ghost sm" data-own="' + t.id + '" style="padding:2px 8px;font-size:11.5px;margin-left:4px">↔️ To my own account</button>' : '') + '</span><b style="color:#ff9f43">' + kf(t.v) + '</b><button class="x" data-del="' + t.id + '">✕</button></div>' }).join('') })() : '')
      },
      bind: function (o, api) {
        var keepF = function () { QS.v = $(o, '#qs_v').value; QS.n = $(o, '#qs_n').value; QS.d = $(o, '#qs_d').value; QS.p = $(o, '#qs_p').value };
        $(o, '#qs_scan').onclick = function () { $(o, '#qs_f').click() };
        $(o, '#qs_f').onchange = function () { var fl = this.files && this.files[0]; if (!fl) return; keepF(); var sm = $(o, '#qs_sm'), done2 = function (t) { var b = billParse(t); if (!b.v) { QS.msg = '⚠️ Could not find the total. Type the amount yourself.'; api.redraw(); return } QS.v = String(b.v); if (b.n) QS.n = b.n; if (b.d) QS.d = b.d; if (b.n) { var g = guess(b.n); if (g && g !== 'Other' && cats().indexOf(g) >= 0) c0 = g } QS.p = '-1'; QS.msg = '✅ Read: AED ' + fmtN(b.v) + (b.n ? ' · ' + b.n : '') + (b.d ? ' · ' + nice(b.d) : '') + '. Check it, pick what it was for, then ✅ Add.'; api.redraw() };
          sm.textContent = 'Reading on your phone…'; if (/pdf$/i.test(fl.type) || /\.pdf$/i.test(fl.name)) loadPdf(fl, function (t) { if (t) done2(t); else ocrImgs([fl], function (t2, err) { if (!t2) { sm.textContent = err || 'Could not read it. Try a clearer photo.'; return } done2(t2) }) }); else ocrImgs([fl], function (t, err) { if (!t) { sm.textContent = err || 'Could not read it. Try a clearer photo.'; return } done2(t) }, function (m) { sm.textContent = m }) };
        var v = $(o, '#qs_v'); setTimeout(function () { if (srt) { var sb = o.querySelector('.msb') || o, ls = $(o, '#qs_srt'); if (ls) sb.scrollTop = Math.max(0, ls.offsetTop - 80); return } try { v.focus() } catch (e) {} }, 60);
        [].forEach.call(o.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { c0 = b.getAttribute('data-c'); keepF(); api.redraw() } }); var cm = o.querySelector('[data-cm]'); if (cm) cm.onchange = function () { if (!cm.value) return; c0 = cm.value; keepF(); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-del]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-del'), t0 = M.tx.filter(function (t) { return t.id === id })[0]; if (t0 && (t0.bo || (t0.im === 2 && !t0.cc && t0.bo !== 0)) && t0.bi != null && banks(D)[t0.bi]) { var A0 = banks(D)[t0.bi]; A0.v = Math.round(((+A0.v || 0) + +t0.v) * 100) / 100 } M.tx = M.tx.filter(function (t) { return t.id !== id }); k.save(); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-own]'), function (b) { b.onclick = function () { var t = M.tx.filter(function (y) { return y.id === b.getAttribute('data-own') })[0]; if (!t) return;
          xferSheet(D, t, function (ok) { if (!ok) return; M = D.money; k.save(); toast('↔️ Moved between your accounts · removed from spending'); api.redraw() }) } });
        var sb2 = $(o, '#qs_srt'); if (sb2) sb2.onclick = function () { srt = !srt; api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-tc]'), function (sl) { sl.onchange = function () { var t = M.tx.filter(function (y) { return y.id === sl.getAttribute('data-tc') })[0]; if (!t) return; if (sl.value === '__cpay') { cardPaySheet(D, t, function (ok) { if (ok) { M = D.money; k.save() } api.redraw() }); return } if (sl.value === '__xfer') { xferSheet(D, t, function (ok) { if (ok) { M = D.money; k.save(); toast('↔️ Moved between your accounts · removed from spending') } api.redraw() }); return } t.c = sl.value; var more = learn(t.n, t.c);   // sort the same shop everywhere, and remember it for next time
          k.save(); if (more) toast('✅ ' + t.c + ': ' + (more + 1) + ' from ' + t.n.slice(0, 24) + ' sorted. Next time automatic.'); else toast('✅ Saved. ' + (t.n ? t.n.slice(0, 24) + ' goes to ' + t.c + ' from now on.' : '')); api.redraw() } });
        $(o, '#qs_cp').onclick = function () { cardPaySheet(D, null, function (ok) { if (ok) { M = D.money; k.save() } api.redraw() }) };
        $(o, '#qs_s').onclick = function () {
          var a = num($(o, '#qs_v').value); if (!a) return; var nt0 = $(o, '#qs_n').value; if (/credit ?card|card (bill|payment)|cc (bill|payment)|paid (my )?card/i.test(nt0 + ' ' + c0)) { var tt = { v: a, d: $(o, '#qs_d').value || td(), n: nt0 }; cardPaySheet(D, tt, function (ok) { if (ok) { M = D.money; k.save() } api.redraw() }); return } var pi = +$(o, '#qs_p').value, PA = pi >= 0 ? banks(D)[pi] : null; if (PA) PA.v = Math.round(((+PA.v || 0) - a) * 100) / 100; M.tx.push({ id: uid(), d: $(o, '#qs_d').value || td(), c: c0, v: a, n: $(o, '#qs_n').value.trim().slice(0, 60), bo: PA ? 1 : undefined, bi: PA ? pi : undefined, cash: PA ? undefined : 1 }); M.lastCat = c0; QS = {}; k.save();
          var ym = td().slice(0, 7), b = budOf(c0), sp = spent(ym, c0);
          toast(b ? (sp > b ? '⚠️ ' + c0 + ': over budget by ' + f(sp - b) : sp >= b * 0.8 ? '⚠️ ' + c0 + ': ' + Math.round(sp / b * 100) + '% of budget used' : '✅ Added · ' + f(b - sp) + ' left for ' + c0) : '✅ Added');
          api.redraw();
        };
      }
    });
  }
  // the month's budget as a picture: a ring, a daily amount and a cheer (Sam, 2 Jan 2027)
  function budHero(used, tot, dl) {
    var ld = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate(), el = ld - dl + 1, pc = tot ? Math.min(100, used / tot * 100) : 0, pace = tot ? tot * el / ld : 0;
    var st = !tot ? ['✏️', 'Set your budgets to see your pace', '#9FB2CF'] : used > tot ? ['⚠️', 'Over budget by ' + kf(used - tot), '#ff5d7a'] : used <= pace ? ['🟢', 'On track! Keep it up', '#3ce6d2'] : ['🟠', 'A little ahead of pace. Go easy this week', '#ff9f43'];
    var R = 52, C = 2 * Math.PI * R, col = used > tot ? '#ff5d7a' : used > pace ? '#ff9f43' : '#3ce6d2';
    var tl = function (e, v, t) { return '<div class="stat" style="text-align:center;padding:10px 4px;min-width:0"><div style="font-size:24px;line-height:1.1">' + e + '</div><b style="display:block;font:900 14px Montserrat,system-ui;margin-top:3px">' + v + '</b><small style="font-size:11px;font-weight:700;opacity:.8">' + t + '</small></div>' };
    return (window.PLI ? PLI('Your spending this month against your budget. The ring shows how much is used; stay under the daily amount and you finish the month on budget.') : '') +
      '<div style="display:flex;align-items:center;gap:14px;margin:8px 0 4px"><div style="position:relative;flex:none;width:124px;height:124px"><svg viewBox="0 0 124 124" width="124" height="124" aria-hidden="true"><circle cx="62" cy="62" r="' + R + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="12"/><circle cx="62" cy="62" r="' + R + '" fill="none" stroke="' + col + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (C * pc / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 62 62)"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font:900 22px Montserrat,system-ui;color:' + col + '">' + Math.round(pc) + '%</b><small style="font-size:10.5px;font-weight:800;opacity:.8">used</small></div></div>' +
      '<div style="flex:1;min-width:0;text-align:left"><small style="font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.75">You can spend</small><div style="font:900 24px Montserrat,system-ui;color:#ffd23f;line-height:1.15">' + (tot > used ? kf((tot - used) / dl) : kf(0)) + '<small style="font-size:13px"> /day</small></div><div style="margin-top:6px;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:1px solid ' + st[2] + ';color:' + st[2] + ';font:800 12px Montserrat,system-ui"><span>' + st[0] + '</span>' + st[1] + '</div></div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0">' + tl('🛒', kf(used), 'spent') + tl('🎯', kf(tot), 'budget') + tl('📅', dl + ' day' + (dl > 1 ? 's' : ''), 'left') + '</div>';
  }
  function budgetCard() {
    var ym = td().slice(0, 7), C = cats(), tot = 0, used = 0, dl = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - new Date().getDate() + 1;
    var rows = C.map(function (c) { var b = budOf(c), s = spent(ym, c); tot += b; used += s; if (!b && !s) return ''; var p = b ? s / b * 100 : 100, col = p >= 100 ? '#ff5d7a' : p >= 80 ? '#ff9f43' : '#3ce6d2';
      var ex0 = (M.exp || []).filter(function (x) { return x.n === c })[0], au = ex0 && isAutoExp(ex0) && !s; var ldm = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
      return '<div style="margin:8px 0"><div class="row" style="justify-content:space-between;font-size:14px"><span>' + esc(c) + (ex0 ? ' <small style="color:' + (isAutoExp(ex0) ? '#3ce6d2' : '#9fb3d1') + ';font-size:11px">' + (isAutoExp(ex0) ? '🔁 auto' + (au ? ' · end of month' : '') : '✋ manual') + '</small>' : '') + '</span><span><b style="color:' + col + '">' + kf(s) + '</b> <small class="sub">/ ' + (b ? kf(b) : 'no budget') + '</small> <button class="btn ghost sm" data-qs="' + esc(c) + '" style="padding:2px 9px;min-height:0">＋</button> <button class="btn ghost sm" data-bed="' + esc(c) + '" title="Edit the expense and its budget" style="padding:2px 8px;min-height:0">✏️</button></span></div>' + bar(p, col) + '</div>' }).join('');
    var c = k.card('<div class="h2" style="justify-content:space-between">🧮 This month\'s budget <button class="btn sm" id="mb_add" style="padding:6px 12px">＋ Spend</button></div>' +
      budHero(used, tot, dl) +
      (rows || '<p class="sub">Add your expenses (quick setup) to get a budget for each one.</p>') +
      '<button class="btn ghost sm" id="mb_set" style="margin-top:8px">✏️ Set budgets</button>');
    c.setAttribute('data-calm', '1');
    $(c, '#mb_add').onclick = function () { quickSpend() };
    [].forEach.call(c.querySelectorAll('[data-qs]'), function (b) { b.onclick = function () { quickSpend(b.getAttribute('data-qs')) } });
    [].forEach.call(c.querySelectorAll('[data-bed]'), function (b) { b.onclick = function () { var n = b.getAttribute('data-bed'), x = (M.exp || []).filter(function (y) { return y.n === n })[0]; if (x && window.PLEXPEDIT) PLEXPEDIT(x); else $(c, '#mb_set').click() } });   // the same expense form, with its budget (Sam, 13 Dec 2026)
    $(c, '#mb_set').onclick = function () {
      sheet('✏️ My budgets', {
        // one list with Expenses (Sam, 13 Dec 2026): every expense has its budget here, edit or remove it with the same form; a spending category given a budget joins your expenses list
        html: function () {
          var E = M.exp || [], names = E.map(function (x) { return x.n }), O = cats().filter(function (x) { return names.indexOf(x) < 0 }), ym = td().slice(0, 7);
          var per = function (x) { return +x.every > 1 ? f(+x.pay || 0) + ' every ' + x.every + ' months' + (x.next ? ' · next ' + nice(x.next) : '') : f(+x.v || 0) + ' a month' };
          return '<p class="sub">Your monthly limit for each expense. Empty = the amount in your expenses list. ✏️ edits the expense itself.</p>' +
            '<div class="lbl" style="margin-top:6px">📋 My expenses</div>' +
            (E.length ? E.map(function (x, i) { var due = window.PLDUE ? PLDUE.amt(x, ym) : +x.v || 0; return '<div class="li" style="align-items:center;flex-wrap:wrap;gap:6px;min-width:0"><span class="tx" style="flex:1 1 140px;min-width:0;overflow-wrap:anywhere"><b>' + esc(x.n) + '</b><br><small class="sub">' + per(x) + '</small></span>' +
              '<input class="in" style="flex:0 1 120px;min-width:90px;margin:0" type="number" inputmode="numeric" data-be="' + i + '" value="' + (M.bud[x.n] != null ? M.bud[x.n] : '') + '" placeholder="' + (due ? Math.round(due) : (+x.every > 1 ? '0 now' : '0')) + '" aria-label="Budget for ' + esc(x.n) + '">' +
              '<button class="x" data-ee="' + i + '" title="Edit" style="color:#ffd23f">✏️</button><button class="x" data-er="' + i + '" title="Remove">✕</button></div>' }).join('') : '<p class="sub">No expenses yet. Add your first one below.</p>') +
            '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input class="in" id="bs_nn" placeholder="New expense" style="flex:1 1 150px;min-width:0;margin:0"><input class="in" id="bs_nv" type="number" inputmode="numeric" placeholder="Amount" style="flex:0 1 120px;min-width:90px;margin:0"><button class="btn sm" id="bs_na" style="flex:none">+ Add</button></div>' +
            (O.length ? '<div class="lbl" style="margin-top:14px">🛒 Also in your spending</div><p class="sub" style="font-size:12px;margin:0 0 4px">Give one a budget and it joins your expenses list.</p>' + O.map(function (x, i) { return '<div class="li" style="align-items:center;min-width:0"><span class="tx" style="flex:1;min-width:0;overflow-wrap:anywhere">' + esc(x) + '</span><input class="in" style="flex:0 1 120px;min-width:90px;margin:0" type="number" inputmode="numeric" data-bo="' + i + '" value="' + (M.bud[x] != null ? M.bud[x] : '') + '" placeholder="None" aria-label="Budget for ' + esc(x) + '"></div>' }).join('') : '') +
            '<button class="btn full" id="bs_s" style="margin-top:12px">Save budgets</button>';
        },
        bind: function (o, api) {
          var E = M.exp || [], names = E.map(function (x) { return x.n }), O = cats().filter(function (x) { return names.indexOf(x) < 0 });
          var keep = function () { [].forEach.call(o.querySelectorAll('[data-be]'), function (x) { var n = (E[+x.getAttribute('data-be')] || {}).n; if (!n) return; if (x.value === '') delete M.bud[n]; else M.bud[n] = num(x.value) }) };
          $(o, '#bs_na').onclick = function () { var n = $(o, '#bs_nn').value.trim(), v = num($(o, '#bs_nv').value); if (!n || !v) { alert('Type a name and the amount a month.'); return } keep(); M.exp = M.exp || []; M.exp.push({ n: n.slice(0, 50), v: v }); k.save(); api.redraw() };
          [].forEach.call(o.querySelectorAll('[data-ee]'), function (b) { b.onclick = function () { keep(); k.save(); var x = E[+b.getAttribute('data-ee')]; api.close(); if (window.PLEXPEDIT) PLEXPEDIT(x) } });
          [].forEach.call(o.querySelectorAll('[data-er]'), function (b) { b.onclick = function () { var x = E[+b.getAttribute('data-er')]; if (!x || !confirm('Remove “' + x.n + '” from your expenses and budgets?')) return; keep(); M.exp.splice(M.exp.indexOf(x), 1); delete M.bud[x.n]; k.save(); api.redraw() } });
          $(o, '#bs_s').onclick = function () { keep();
            [].forEach.call(o.querySelectorAll('[data-bo]'), function (x) { var n = O[+x.getAttribute('data-bo')]; if (!n) return; var v = x.value === '' ? 0 : num(x.value); if (v > 0) { M.exp = M.exp || []; M.exp.push({ n: n, v: v }); delete M.bud[n] } else delete M.bud[n] });
            k.save(); api.close(); if (k.go) k.go('money') }
        }
      });
    };
    return c;
  }

  // ======== 3 · bills ========
  function nextDue(b) { var t = td(), d; if (b.rep === 'once') return b.date || t; var day = Math.min(28, +b.day || 1); var base = t.slice(0, 8) + ('0' + day).slice(-2); d = base;
    var step = b.rep === 'y' ? 12 : b.rep === 'q' ? 3 : 1; if (b.rep !== 'm' && b.start) { d = b.start; while (d < t) d = mAdd(d, step) } else if (d < t) d = mAdd(d, 1);
    if (b.paidFor === d) d = mAdd(d, step); return d }
  // every due date of a bill inside one month (calendar view)
  function dueIn(b, ym) { var out = []; if (b.rep === 'once') { var d0 = b.date || b.start; if (d0 && ymOf(d0) === ym) out.push(d0); return out }
    var step = b.rep === 'y' ? 12 : b.rep === 'q' ? 3 : 1;
    if (step === 1) { var last = new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate(); out.push(ym + '-' + ('0' + Math.min(+b.day || 1, last)).slice(-2)); return out }
    var d = b.start || b.date; if (!d) return out; var g = 0; while (ymOf(d) < ym && g++ < 400) d = mAdd(d, step); if (ymOf(d) === ym) out.push(d); return out }
  // 🔎 repeat payments found in the member's own spending: same payee, about the same amount, month after month (Sam, 18 Dec 2026: "like Monarch")
  var normN = function (n) { return String(n || '').toLowerCase().replace(/\(bill\)|\(auto\)/g, '').replace(/[^a-z\u0600-\u06ff ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ') };
  function detectBills() {
    var lim = td(-200), G = {}, no = M.billNo || [], have = M.bills.map(function (b) { return normN(b.n) }).concat(M.subs.map(function (x) { return normN(x.n) }));
    M.tx.forEach(function (t) { if (!t.d || t.d < lim || !(+t.v > 0) || t.tr || /\(bill\)/i.test(t.n || '')) return; var key = normN(t.n); if (!key || key.length < 3 || /^(from bank message|spend|other|cash|atm)/.test(key)) return; (G[key] = G[key] || []).push(t) });
    var out = [];
    Object.keys(G).forEach(function (key) {
      if (no.indexOf(key) >= 0 || have.some(function (h) { return h && (h === key || h.indexOf(key) === 0 || key.indexOf(h) === 0) })) return;
      var L = G[key].slice().sort(function (x, y) { return x.d < y.d ? -1 : 1 }), mons = {}; L.forEach(function (t) { mons[ymOf(t.d)] = (mons[ymOf(t.d)] || 0) + 1 });
      var mk = Object.keys(mons).sort(); if (mk.length < 2 || L.length / mk.length > 1.5) return;   // groceries and coffee repeat many times a month: not a bill
      var vs = L.map(function (t) { return +t.v }).sort(function (x, y) { return x - y }), med = vs[Math.floor(vs.length / 2)], near = vs.filter(function (v) { return Math.abs(v - med) <= med * 0.25 }).length;
      if (near < 2 || near < L.length * 0.6) return;
      var gaps = []; for (var i = 1; i < mk.length; i++) { var a = mk[i - 1], b2 = mk[i]; gaps.push((+b2.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b2.slice(5, 7) - +a.slice(5, 7))) }
      var gap = gaps.reduce(function (x, y) { return x + y }, 0) / gaps.length, rep = gap >= 2.5 ? 'q' : 'm';
      if (rep === 'm' && gap > 1.6) return;
      var days = L.map(function (t) { return +t.d.slice(8, 10) }).sort(function (x, y) { return x - y }), day = Math.min(28, days[Math.floor(days.length / 2)]), last = L[L.length - 1];
      out.push({ key: key, n: String(last.n || key).replace(/\s*\((bill|auto)\)/i, '').slice(0, 40), v: Math.round(med * 100) / 100, day: day, rep: rep, cnt: L.length, last: last.d, c: last.c });
    });
    return out.sort(function (x, y) { return y.v - x.v }).slice(0, 8);
  }
  // reminders before each charge, and on the day (Calendar alerts)
  function remindBill(b) { var d = nextDue(b), n = M.billRem == null ? 7 : +M.billRem;
    calAdd('bill' + b.id + d, d, '🗓️ Pay ' + b.n + ' today · ' + f(b.v));
    if (n > 0) { var e = new Date(d + 'T12:00:00'); e.setDate(e.getDate() - n); var ds = e.getFullYear() + '-' + ('0' + (e.getMonth() + 1)).slice(-2) + '-' + ('0' + e.getDate()).slice(-2); if (ds >= td()) calAdd('billp' + b.id + d, ds, '⏰ ' + b.n + ' is due in ' + n + ' day' + (n > 1 ? 's' : '') + ' · ' + f(b.v)) } }
  function bills() {
    var view = M.billView || 'list', cym = td().slice(0, 7), selD = null;
    sheet('🗓️ Bills & due dates', {
      html: function () {
        var L = M.bills.map(function (b) { return { b: b, d: nextDue(b) } }).sort(function (x, y) { return x.d < y.d ? -1 : 1 }), mo = 0, F = detectBills();
        M.bills.forEach(function (b) { mo += (+b.v || 0) / (b.rep === 'y' ? 12 : b.rep === 'q' ? 3 : b.rep === 'once' ? 99999 : 1) });
        var tabs = '<div class="grid2" style="margin:6px 0 10px"><button class="btn sm' + (view === 'list' ? '' : ' ghost') + '" data-vw="list">📋 List</button><button class="btn sm' + (view === 'cal' ? '' : ' ghost') + '" data-vw="cal">📅 Calendar</button></div>';
        var found = F.length ? '<div class="stat" style="text-align:left;margin:4px 0 12px;border:1px solid rgba(255,210,63,.45)"><b style="color:#ffd23f">🔎 Found in your spending</b><p class="sub" style="margin:4px 0 6px;font-size:12.5px">These repeat regularly. Add them so you get a reminder before each one.</p>' +
          F.map(function (x, i) { return '<div class="li"><span class="tx"><b>' + esc(x.n) + '</b> · ' + kf(x.v) + '<br><small class="sub">' + (x.rep === 'q' ? 'Every 3 months' : 'Every month') + ' around the ' + x.day + (x.day % 10 === 1 && x.day !== 11 ? 'st' : x.day % 10 === 2 && x.day !== 12 ? 'nd' : x.day % 10 === 3 && x.day !== 13 ? 'rd' : 'th') + ' · seen ' + x.cnt + ' times</small></span><button class="btn sm" data-fa="' + i + '">＋ Add</button><button class="x" data-fn="' + i + '" title="Not a bill">✕</button></div>' }).join('') + '</div>' : '';
        var listV = L.map(function (x) { var dd = daysTo(x.d), col = dd < 0 ? '#ff5d7a' : dd <= 3 ? '#ff9f43' : '#9fb3d1';
            return '<div class="li"><span class="tx"><b>' + esc(x.b.n) + '</b> · ' + kf(x.b.v) + '<br><small style="color:' + col + '">' + (dd < 0 ? 'Overdue ' + (-dd) + 'd' : dd === 0 ? 'Due today' : 'Due in ' + dd + ' day' + (dd > 1 ? 's' : '')) + ' · ' + nice(x.d) + '</small></span>' +
              '<button class="btn ghost sm" data-pd="' + x.b.id + '">✓ Paid</button><button class="x" data-bx="' + x.b.id + '">✕</button></div>' }).join('') || '<p class="sub">No bills yet. Add one below' + (F.length ? ', or add the ones found above' : '') + '.</p>';
        var calV = (function () {
          var y = +cym.slice(0, 4), m = +cym.slice(5, 7), first = new Date(y, m - 1, 1).getDay(), nd = new Date(y, m, 0).getDate(), by = {}, tot = 0;
          M.bills.forEach(function (b) { dueIn(b, cym).forEach(function (d) { (by[d] = by[d] || []).push(b); tot += +b.v || 0 }) });
          M.subs.forEach(function (x) { if (!x.day || x.y) return; var d = cym + '-' + ('0' + Math.min(+x.day, nd)).slice(-2); (by[d] = by[d] || []).push({ n: x.n, v: x.v, sub: 1 }); tot += +x.v || 0 });
          var cells = ''; for (var i = 0; i < (first + 6) % 7; i++) cells += '<div></div>';
          for (var dd = 1; dd <= nd; dd++) { var ds = cym + '-' + ('0' + dd).slice(-2), B = by[ds] || [], sum = B.reduce(function (s, b) { return s + (+b.v || 0) }, 0), isT = ds === td(), sel = ds === selD;
            cells += '<button data-cd="' + ds + '" style="aspect-ratio:1/1.05;min-width:0;border-radius:10px;border:1px solid ' + (sel ? '#ffd23f' : isT ? 'rgba(60,230,210,.7)' : 'rgba(255,255,255,.08)') + ';background:' + (B.length ? 'rgba(255,159,67,.16)' : 'rgba(255,255,255,.03)') + ';color:#fff;font:inherit;padding:3px 2px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;cursor:pointer">' +
              '<span style="font-size:12px;font-weight:' + (isT ? 800 : 600) + '">' + dd + '</span>' + (B.length ? '<span style="font-size:9.5px;color:#ffd23f;line-height:1.1;overflow:hidden;max-width:100%">' + kf(sum) + '</span>' : '') + '</button>' }
          var name = new Date(y, m - 1, 15).toLocaleString('en-US', { month: 'long', year: 'numeric' }), SB = selD ? (by[selD] || []) : [];
          return '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px"><button class="btn ghost sm" data-mv="-1">‹</button><b>' + name + '</b><button class="btn ghost sm" data-mv="1">›</button></div>' +
            '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;font-size:11px;color:#9fb3d1;text-align:center;margin-bottom:4px">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<span>' + x + '</span>' }).join('') + '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px">' + cells + '</div>' +
            '<p class="sub" style="margin-top:8px">Due this month: <b style="color:#ffd23f">' + f(tot) + '</b></p>' +
            (selD ? '<div class="stat" style="text-align:left;margin-top:6px"><b>' + nice(selD) + '</b>' + (SB.length ? SB.map(function (b) { return row(esc(b.n) + (b.sub ? ' <small class="sub">· subscription</small>' : ''), kf(b.v)) }).join('') : '<p class="sub" style="margin:4px 0 0">Nothing due.</p>') + '</div>' : '<p class="sub" style="font-size:12px">Tap a day to see what is due.</p>');
        })();
        var rm = M.billRem == null ? 7 : +M.billRem;
        return '<p class="sub">Rent cheques, DEWA, phone, school fees, card due date. About <b style="color:#ffd23f">' + f(mo) + '</b> a month.</p>' + tabs + found + (view === 'cal' ? calV : listV) +
          '<div class="row" style="gap:8px;align-items:center;margin-top:12px;font-size:13px">⏰ Remind me <select class="sel" id="bl_rm" style="margin:0;width:auto">' + [[0, 'on the day only'], [1, '1 day before'], [2, '2 days before'], [3, '3 days before'], [7, '1 week before']].map(function (z) { return '<option value="' + z[0] + '"' + (z[0] === rm ? ' selected' : '') + '>' + z[1] + '</option>' }).join('') + '</select></div>' +
          '<div class="lbl" style="margin-top:14px">Add a bill</div>' + inp('bl_n', '', 'Name, e.g. DEWA', 'text') + '<div class="grid2">' + inp('bl_v', '', 'Amount') + inp('bl_day', '', 'Day of month (1–28)') + '</div>' +
          '<select class="sel in" id="bl_r"><option value="m">Every month</option><option value="q">Every 3 months</option><option value="y">Every year</option><option value="once">Once</option></select>' +
          '<div id="bl_sw" style="display:none">' + lbl('First / next due date') + inp('bl_st', td(), '', 'date') + '</div>' +
          '<label class="row" style="gap:8px;margin-top:8px;font-size:13px"><input type="checkbox" id="bl_c" checked> Remind me in Calendar</label><button class="btn full" id="bl_s" style="margin-top:10px">＋ Add bill</button>' +
          '<p class="sub" style="font-size:12px;margin-top:8px">Tap ✓ Paid and it also goes into this month\'s spending.</p>';
      },
      bind: function (o, api) {
        var F = detectBills();
        [].forEach.call(o.querySelectorAll('[data-vw]'), function (b) { b.onclick = function () { view = M.billView = b.getAttribute('data-vw'); k.save(); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-mv]'), function (b) { b.onclick = function () { cym = mAdd(cym + '-15', +b.getAttribute('data-mv')).slice(0, 7); selD = null; api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-cd]'), function (b) { b.onclick = function () { var d = b.getAttribute('data-cd'); selD = selD === d ? null : d; api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-fa]'), function (b) { b.onclick = function () { var x = F[+b.getAttribute('data-fa')]; if (!x) return;
          var nb = { id: uid(), n: x.n, v: x.v, rep: x.rep, day: x.day, auto: 1 }; if (x.rep !== 'm') { var st = x.last; while (st < td()) st = mAdd(st, 3); nb.start = nb.date = st }
          M.bills.push(nb); remindBill(nb); k.save(); toast('🗓️ ' + nb.n + ' added, with a reminder'); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-fn]'), function (b) { b.onclick = function () { var x = F[+b.getAttribute('data-fn')]; if (!x) return; (M.billNo = M.billNo || []).push(x.key); k.save(); api.redraw() } });
        $(o, '#bl_rm').onchange = function () { M.billRem = +this.value; M.bills.forEach(remindBill); k.save(); toast('⏰ Reminders updated') };
        $(o, '#bl_r').onchange = function () { $(o, '#bl_sw').style.display = this.value === 'm' ? 'none' : 'block' };
        $(o, '#bl_s').onclick = function () { var n = $(o, '#bl_n').value.trim(), v = num($(o, '#bl_v').value), r = $(o, '#bl_r').value; if (!n || !v) return;
          var b = { id: uid(), n: n.slice(0, 40), v: v, rep: r, day: Math.max(1, Math.min(28, num($(o, '#bl_day').value) || +$(o, '#bl_st').value.slice(8, 10) || 1)) };
          if (r !== 'm') { b.start = $(o, '#bl_st').value || td(); b.date = b.start; b.day = +b.start.slice(8, 10) }
          M.bills.push(b); if ($(o, '#bl_c').checked) remindBill(b); k.save(); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-pd]'), function (x) { x.onclick = function () { var b = M.bills.filter(function (y) { return y.id === x.getAttribute('data-pd') })[0]; if (!b) return; var d = nextDue(b);
          b.paidFor = d; M.tx.push({ id: uid(), d: td(), c: /rent|cheque/i.test(b.n) ? 'Rent / housing' : 'Bills & phone', v: +b.v, n: b.n + ' (bill)' });
          if (b.rep === 'once') M.bills = M.bills.filter(function (y) { return y !== b }); else remindBill(b);
          k.save(); toast('✅ ' + b.n + ' paid'); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-bx]'), function (x) { x.onclick = function () { M.bills = M.bills.filter(function (y) { return y.id !== x.getAttribute('data-bx') }); k.save(); api.redraw() } });
      }
    });
  }

  // ======== 4 · subscriptions ========
  function subs() {
    var edI = -1;
    var SUG = ['Netflix', 'Spotify', 'YouTube Premium', 'Gym', 'iCloud / Google One', 'Amazon Prime', 'Shahid', 'OSN+', 'ChatGPT / AI', 'Mobile data add-on'];
    sheet('🔁 Subscriptions', {
      html: function () { var t = M.subs.reduce(function (s, x) { return s + (+x.v || 0) / (x.y ? 12 : 1) }, 0);
        return '<div class="grid2"><div class="stat"><b style="color:#ff9f43">' + kf(t) + '</b><small>a month</small></div><div class="stat"><b>' + kf(t * 12) + '</b><small>a year</small></div></div>' +
          M.subs.map(function (x, i) {
            if (edI === i) return '<div class="stat" style="margin:6px 0;text-align:left"><div class="grid2"><input class="in" data-en="' + i + '" value="' + esc(x.n) + '" style="margin:0"><input class="in" type="number" inputmode="decimal" data-ev="' + i + '" value="' + (+x.v || '') + '" style="margin:0"></div>' +
              '<select class="sel in" data-ey="' + i + '" style="margin-top:6px"><option value=""' + (x.y ? '' : ' selected') + '>a month</option><option value="1"' + (x.y ? ' selected' : '') + '>a year</option></select>' +
              '<div class="grid2" style="margin-top:6px"><button class="btn sm" data-es="' + i + '">✅ Save</button><button class="btn ghost sm" data-ec="1">Cancel</button></div></div>';
            var h = (x.hist || [])[x.hist ? x.hist.length - 1 : 0], ch = h && +h.v !== +x.v ? (+x.v > +h.v ? '<span style="color:#ff9f43"> · ▲ upgraded from ' + kf(h.v) + '</span>' : '<span style="color:#3ce6d2"> · ▼ downgraded from ' + kf(h.v) + '</span>') : '';
            return '<div class="li"><span class="tx">' + esc(x.n) + '<br><small class="sub">' + kf(x.v) + (x.y ? ' a year' : ' a month') + ch + (x.use === 0 ? ' · 😴 not used' : '') + '</small></span><button class="btn ghost sm" data-ed="' + i + '" title="Change price or plan">✏️</button><button class="btn ghost sm" data-u="' + i + '">' + (x.use === 0 ? 'I use it' : 'Not using?') + '</button><button class="x" data-sx="' + i + '">✕</button></div>' }).join('') +
          (M.subs.some(function (x) { return x.use === 0 }) ? '<p class="sub" style="color:#ffd23f">💡 Cancel the 😴 ones and save ' + f(M.subs.filter(function (x) { return x.use === 0 }).reduce(function (s, x) { return s + (+x.v || 0) / (x.y ? 12 : 1) }, 0) * 12) + ' a year.</p>' : '') +
          '<div class="lbl" style="margin-top:12px">Add</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">' + SUG.map(function (s) { return '<button class="btn ghost sm" data-sg="' + esc(s) + '">' + esc(s) + '</button>' }).join('') + '</div>' +
          '<div class="grid2">' + inp('sb_n', '', 'Name', 'text') + inp('sb_v', '', 'Price') + '</div><select class="sel in" id="sb_y"><option value="">a month</option><option value="1">a year</option></select><button class="btn full" id="sb_s" style="margin-top:8px">＋ Add</button>' },
      bind: function (o, api) {
        [].forEach.call(o.querySelectorAll('[data-sg]'), function (b) { b.onclick = function () { $(o, '#sb_n').value = b.getAttribute('data-sg'); $(o, '#sb_v').focus() } });
        $(o, '#sb_s').onclick = function () { var n = $(o, '#sb_n').value.trim(), v = num($(o, '#sb_v').value); if (!n || !v) return; M.subs.push({ n: n.slice(0, 40), v: v, y: !!$(o, '#sb_y').value }); k.save(); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-u]'), function (b) { b.onclick = function () { var x = M.subs[+b.getAttribute('data-u')]; x.use = x.use === 0 ? 1 : 0; k.save(); api.redraw() } });
        // ✏️ change the price or plan when it is upgraded or downgraded; the old price is kept so the change shows
        [].forEach.call(o.querySelectorAll('[data-ed]'), function (b) { b.onclick = function () { edI = +b.getAttribute('data-ed'); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-ec]'), function (b) { b.onclick = function () { edI = -1; api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-es]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-es'), x = M.subs[i], nv = num(o.querySelector('[data-ev="' + i + '"]').value), nn = o.querySelector('[data-en="' + i + '"]').value.trim(), ny = !!o.querySelector('[data-ey="' + i + '"]').value;
          if (!nv) return; if (nv !== +x.v || ny !== !!x.y) { (x.hist = x.hist || []).push({ v: +x.v, y: !!x.y, at: td() }); if (x.hist.length > 12) x.hist.shift() } x.v = nv; x.y = ny; if (nn) x.n = nn.slice(0, 40); edI = -1; k.save(); toast('✅ ' + x.n + ' updated'); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-sx]'), function (b) { b.onclick = function () { M.subs.splice(+b.getAttribute('data-sx'), 1); k.save(); api.redraw() } });
      }
    });
  }

  // ======== 5 · debt payoff plan ========
  function simulate(ds, extra, how) {
    var L = ds.filter(function (d) { return d.bal > 0 }).map(function (d) { return { n: d.n, b: d.bal, r: (d.rate || (/card/i.test(d.n) ? 36 : 0)) / 1200, p: d.pay || Math.max(50, d.bal * 0.03) } }), m = 0, int = 0, order = [];
    var budget = L.reduce(function (s, d) { return s + d.p }, 0) + (+extra || 0);
    while (L.some(function (d) { return d.b > 0.5 }) && m < 600) {
      m++; L.forEach(function (d) { if (d.b > 0) { var i = d.b * d.r; d.b += i; int += i } });
      var left = budget; L.forEach(function (d) { if (d.b > 0) { var x = Math.min(d.p, d.b); d.b -= x; left -= x } });
      var act = L.filter(function (d) { return d.b > 0.5 }).sort(how === 'snow' ? function (a, b) { return a.b - b.b } : function (a, b) { return b.r - a.r || a.b - b.b });
      act.forEach(function (d) { if (left > 0) { var x = Math.min(left, d.b); d.b -= x; left -= x } });
      L.forEach(function (d) { if (d.b <= 0.5 && order.indexOf(d.n) < 0) { d.b = 0; order.push(d.n + ' · ' + mAdd(td(), m).slice(0, 7)) } });
    }
    return { m: m >= 600 ? -1 : m, int: int, order: order };
  }
  function debtPlan() {
    sheet('🔓 Debt payoff plan', {
      html: function () { var ds = debts().filter(function (d) { return d.bal > 0 });
        if (!ds.length) return '<p class="sub">No debts. 🎉 Add one in Portfolio → What I owe, or in the quick setup.</p>';
        var ex = +M.dExtra || 0, sn = simulate(ds, ex, 'snow'), av = simulate(ds, ex, 'aval'), base = simulate(ds, 0, 'aval'), how = M.dHow || 'aval', R = how === 'snow' ? sn : av;
        var mm = function (x) { return x.m < 0 ? 'never at this payment' : nice(mAdd(td(), x.m)).replace(/^\d+ /, '') + ' (' + (x.m >= 12 ? Math.floor(x.m / 12) + 'y ' : '') + (x.m % 12) + 'm)' };
        return ds.map(function (d) { return row(esc(d.n) + '<br><small class="sub">' + (d.rate || (/card/i.test(d.n) ? '36 (assumed)' : 0)) + '% · pays ' + kf(d.pay) + '/mo</small>', kf(d.bal), '#ff9f43') }).join('') +
          lbl('Extra I can add each month') + inp('dp_x', ex || '', '0') +
          '<div class="grid2" style="margin-top:8px"><button class="btn ' + (how === 'aval' ? '' : 'ghost ') + 'sm" data-h="aval">🏔️ Avalanche<br><small>highest rate first</small></button><button class="btn ' + (how === 'snow' ? '' : 'ghost ') + 'sm" data-h="snow">⛄ Snowball<br><small>smallest first</small></button></div>' +
          '<div class="stat" style="margin-top:10px;text-align:center"><small>Debt-free</small><b style="color:#3ce6d2;font-size:22px;display:block">' + mm(R) + '</b><small>Interest paid: ' + f(R.int) + '</small></div>' +
          (ex > 0 && base.m > 0 ? '<p class="sub" style="color:#ffd23f">💡 The extra ' + f(ex) + '/month makes you free ' + (base.m - R.m) + ' months sooner and saves ' + f(base.int - R.int) + ' interest.</p>' : '') +
          '<div class="lbl" style="margin-top:10px">Order</div>' + R.order.map(function (x, i) { return '<div class="pt-row"><span>' + (i + 1) + '. ' + esc(x.split(' · ')[0]) + '</span><b>' + esc(x.split(' · ')[1]) + '</b></div>' }).join('') +
          '<p class="sub" style="font-size:12px;margin-top:8px">Avalanche saves the most interest; snowball gives quicker wins. Pay at least the minimum on all, put the extra on the first one. ' + (Math.abs(sn.int - av.int) > 1 ? 'Here avalanche saves ' + f(sn.int - av.int) + '.' : '') + '</p>' },
      bind: function (o, api) {
        var x = $(o, '#dp_x'); if (x) x.onchange = function () { M.dExtra = num(this.value); k.save(); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-h]'), function (b) { b.onclick = function () { M.dHow = b.getAttribute('data-h'); k.save(); api.redraw() } });
      }
    });
  }

  // ======== 6 · credit card checker ========
  function cardCheck() {
    sheet('💳 Credit card checker', {
      html: function () { var cs = debts().filter(function (d) { return /card/i.test(d.n) });
        var h = '<p class="sub">UAE cards often charge about 3% a month (36% a year) on any amount you don\'t clear by the due date.</p>';
        if (!cs.length) h += '<p class="sub">No card added. Add your card balance and monthly payment here:</p>';
        h += cs.map(function (d) { var r = (d.rate || 36) / 1200, i = d.bal * r, full = d.pay >= d.bal, mo = 0, b = d.bal, ti = 0; if (!full && d.pay > i) { while (b > 0.5 && mo < 600) { var ii = b * r; ti += ii; b = b + ii - d.pay; mo++ } }
          return '<div class="stat" style="margin:8px 0"><b>' + esc(d.n) + '</b>' + row('Balance', f(d.bal)) + row('You pay a month', f(d.pay)) +
            (full ? '<p style="color:#3ce6d2;margin:6px 0 0">✅ Paying in full: no interest. Perfect.</p>' : d.pay <= i ? '<p style="color:#ff5d7a;margin:6px 0 0">🚨 Your payment (' + kf(d.pay) + ') is less than the interest (' + kf(i) + ' a month). The balance never goes down.</p>' :
              '<p style="color:#ff9f43;margin:6px 0 0">⚠️ About ' + f(i) + ' interest this month. At this payment: cleared in ' + mo + ' months, costing ' + f(ti) + ' in interest.</p><p class="sub" style="font-size:12.5px">Pay ' + f(d.bal) + ' in full by the due date and it costs nothing.</p>') + '</div>' }).join('');
        return h + '<div class="lbl" style="margin-top:10px">Add / update a card</div>' + inp('cc_n', 'Credit card', 'Name', 'text') + '<div class="grid2">' + inp('cc_b', '', 'Balance') + inp('cc_p', '', 'Pay a month') + '</div>' + inp('cc_r', '', 'Interest % a year (empty = 36)') + '<button class="btn full" id="cc_s" style="margin-top:8px">Save card</button>' },
      bind: function (o, api) {
        $(o, '#cc_s').onclick = function () { var n = $(o, '#cc_n').value.trim() || 'Credit card'; if (!/card/i.test(n)) n += ' (card)'; var b = num($(o, '#cc_b').value), p = num($(o, '#cc_p').value), r = num($(o, '#cc_r').value) || 36; if (!b) return;
          var T = D.port ? D.port.debts : (M.debts = M.debts || []), i = -1; T.forEach(function (x, j) { if (x.n === n) i = j });
          var rw = D.port ? { n: n, cat: 'card', bal: b, base: b, at: td(), rate: r, pay: p } : { n: n, v: b, rate: r, pay: p }; if (i >= 0) T[i] = rw; else T.push(rw); k.save(); api.redraw() };
      }
    });
  }

  // ======== 7 · money sent home ========
  function remit() {
    var hc = homeCur(), base = CUR(), rt = 0;
    sheet('👨‍👩‍👧 Money sent home', {
      html: function () { var yr = td().slice(0, 4), Y = M.rem.filter(function (x) { return String(x.d).slice(0, 4) === yr }), tb = Y.reduce(function (s, x) { return s + (+x.v || 0) }, 0), th = Y.filter(function (x) { return x.hc === hc }).reduce(function (s, x) { return s + (+x.hv || 0) }, 0);
        return '<div class="grid2"><div class="stat"><b style="color:#ffd23f">' + kf(tb) + '</b><small>' + base + ' sent in ' + yr + '</small></div><div class="stat"><b>' + kf(th) + '</b><small>' + hc + ' received</small></div></div>' +
          lbl('Home currency') + curSel('rm_hc', hc) + lbl('Amount sent (' + base + ')') + inp('rm_v', '', base) + lbl('Rate: 1 ' + base + ' = ? ' + hc) + inp('rm_r', '', 'loading today\'s rate…') +
          '<div id="rm_out" class="sub" style="margin:6px 0;font-weight:700"></div>' + lbl('To (optional)') + inp('rm_n', '', 'e.g. Mum, family, loan back home', 'text') + lbl('Date') + inp('rm_d', td(), '', 'date') +
          '<button class="btn full" id="rm_s" style="margin-top:8px">＋ Record transfer</button>' +
          (M.rem.length ? '<div class="lbl" style="margin-top:12px">History</div>' + M.rem.slice(-15).reverse().map(function (x, i) { return '<div class="li"><span class="tx">' + nice(x.d) + (x.n ? ' · ' + esc(x.n) : '') + '<br><small class="sub">' + kf(x.v) + ' ' + esc(x.bc || base) + ' → ' + kf(x.hv) + ' ' + esc(x.hc) + ' @ ' + (+x.r).toFixed(2) + '</small></span><button class="x" data-rx="' + x.id + '">✕</button></div>' }).join('') : '') +
          '<p class="sub" style="font-size:12px;margin-top:8px">Each transfer also counts in this month\'s spending under “Money sent home”. Rate from open.er-api.com; your exchange house rate may differ, so you can type theirs.</p>' },
      bind: function (o, api) {
        var calc = function () { var v = num($(o, '#rm_v').value), r = num($(o, '#rm_r').value); $(o, '#rm_out').textContent = v && r ? '≈ ' + hc + ' ' + Math.round(v * r).toLocaleString('en-US') : '' };
        rate(base, hc, function (r) { rt = r; var e = $(o, '#rm_r'); if (e && !e.value && r) { e.value = r.toFixed(4); e.placeholder = '' } else if (e && !r) e.placeholder = 'type the rate'; calc() });
        $(o, '#rm_v').oninput = calc; $(o, '#rm_r').oninput = calc;
        $(o, '#rm_hc').onchange = function () { M.homeCur = hc = this.value; k.save(); api.redraw() };
        $(o, '#rm_s').onclick = function () { var v = num($(o, '#rm_v').value), r = num($(o, '#rm_r').value); if (!v || !r) return; var d = $(o, '#rm_d').value || td();
          var id = uid(); M.rem.push({ id: id, d: d, v: v, bc: base, hc: hc, r: r, hv: Math.round(v * r), n: $(o, '#rm_n').value.trim().slice(0, 40) }); M.tx.push({ id: 'r' + id, d: d, c: 'Money sent home', v: v, n: 'Transfer' }); k.save(); toast('✅ Recorded'); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-rx]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-rx'); M.rem = M.rem.filter(function (x) { return x.id !== id }); M.tx = M.tx.filter(function (x) { return x.id !== 'r' + id }); k.save(); api.redraw() } });
      }
    });
  }

  // ======== 8 · rent cheques ========
  // Sam (9 Dec 2026): the cheque dates and amounts come first; one tap puts them in the calendar with a reminder 2 weeks before,
  // on the phone calendar and by email
  function rentList(R) { var L = []; if (!(R.a && R.n && R.f)) return L; var each = R.a / R.n; for (var i = 0; i < R.n; i++) L.push({ i: i, d: mAdd(R.f, i * 12 / R.n), v: each }); return L }
  function rentRems(R, on) {
    var me = window.PLAPI ? PLAPI.me() : {}; if (!me || !me.t) return;
    var L = on ? rentList(R).filter(function (x) { return daysTo(x.d) >= 0 }).map(function (x) {
      var dd = new Date(x.d + 'T12:00:00'); dd.setDate(dd.getDate() - 14); var day = dd.toISOString().slice(0, 10);
      return { id: x.d, day: day < td() ? td() : day, title: 'Rent cheque ' + (x.i + 1) + ': ' + f(x.v) + ' on ' + nice(x.d), note: 'Your rent cheque of ' + f(x.v) + ' clears on ' + nice(x.d) + '. Make sure the money is in the account before then.' } }) : [];
    fetch('/api/pl/rems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: me.t, em: me.em || '', kind: 'rent', list: L }) }).catch(function () {});
  }
  function rent() {
    sheet('🏠 Rent cheques', {
      html: function () { var R = M.rent || {}, h = '', L = rentList(R);
        if (L.length) { var nx = L.filter(function (x) { return x.d >= td() })[0], mo = R.a / 12, saved = +R.s || 0, needBy = nx ? Math.max(0, nx.v - saved) : 0, mLeft = nx ? Math.max(1, Math.ceil(daysTo(nx.d) / 30)) : 1, left = L.filter(function (x) { return x.d >= td() });
          h += '<div class="stat" style="text-align:center"><small>Next cheque</small><b style="display:block;font-size:22px;color:#ffd23f">' + (nx ? f(nx.v) + ' · ' + nice(nx.d) : 'All cheques for this contract are past') + '</b>' + (nx ? '<small>in ' + daysTo(nx.d) + ' days</small>' : '') + '</div>' +
            '<div class="lbl" style="margin-top:12px">📋 Cheque dates · money going out</div>' +
            L.map(function (x) { var past = x.d < td(), nxt = nx && x.d === nx.d; var pd = (R.pd || {})[x.i]; return '<div class="pt-row"' + (nxt ? ' style="background:rgba(255,210,63,.1);border-radius:10px;padding-left:8px;padding-right:8px"' : '') + '><span>' + (pd ? '✅ ' : past ? '✓ ' : nxt ? '👉 ' : '') + 'Cheque ' + (x.i + 1) + ' · ' + nice(x.d) + (pd ? ' <small style="color:#3ce6d2">(paid ' + nice(pd) + ')</small>' : '') + (past ? '' : ' <small style="color:#9fb3d1">(' + daysTo(x.d) + ' days)</small>') + '</span><b style="color:' + (past ? '#9fb3d1' : '#fff') + '">' + f(x.v) + '</b></div>' }).join('') +
            row('Still to pay on this contract', f(left.length * (R.a / R.n)), '#ff9f43') +
            '<label class="row" style="gap:8px;margin-top:10px;font-size:13.5px;align-items:flex-start"><input type="checkbox" id="rc_em"' + (R.em === 0 ? '' : ' checked') + ' style="margin-top:2px"> 📧 Email me 2 weeks before each cheque</label>' +
            '<button class="btn full" id="rc_c" style="margin-top:8px">' + (R.cal ? '📅 Update the cheque dates in my Calendar' : '📅 Put all cheque dates in my Calendar') + '</button>' +
            '<p class="sub" style="font-size:12px;margin-top:6px">Each cheque goes in your Calendar with a reminder 2 weeks before. If your phone calendar is linked to the Planner, it reminds you there too.</p>' +
            row('Put aside every month', f(mo), '#3ce6d2') + (nx ? row('Saved for the next cheque', f(saved)) + row('Still needed', f(needBy), needBy ? '#ff9f43' : '#3ce6d2') + (needBy ? '<p class="sub">Put aside about <b>' + f(needBy / mLeft) + '</b> a month until then.</p>' : '') : '') +
            lbl('I have saved for the next cheque') + inp('rc_s', saved || '', '0') +
            '<div class="lbl" style="margin-top:16px">✏️ My rent details</div>' }
        h += lbl('Yearly rent') + inp('rc_a', R.a || '', 'e.g. 60000') + lbl('Number of cheques') + '<div style="display:flex;gap:6px">' + [1, 2, 4, 6, 12].map(function (n) { return '<button class="btn ' + (+R.n === n ? '' : 'ghost ') + 'sm" data-n="' + n + '" style="flex:1">' + n + '</button>' }).join('') + '</div>' + lbl('First cheque date (contract start)') + inp('rc_f', R.f || td(), '', 'date');
        return h + '<button class="btn full" id="rc_v" style="margin-top:10px">Save</button>' },
      bind: function (o, api) {
        var R = M.rent = M.rent || {};
        var resync = function () { if (R.cal) { putCal(); rentRems(R, R.em !== 0) } };
        var putCal = function () { var n = 0; D.cal = (D.cal || []).filter(function (e) { return !(/^(rent|rmd_rent)/.test(e.id || '') && !e.done && e.date >= td()) });
          rentList(R).forEach(function (x) { if (x.d < td()) return; if (calAdd('rent' + R.f + x.i, x.d, '🏠 Rent cheque ' + (x.i + 1) + ' · ' + f(x.v))) n++;
            var w = new Date(x.d + 'T12:00:00'); w.setDate(w.getDate() - 14); var wd = w.toISOString().slice(0, 10); if (wd >= td()) calAdd('rmd_rent' + R.f + x.i, wd, '⏰ Rent cheque in 2 weeks · ' + f(x.v) + ' on ' + nice(x.d)) });
          return n };
        [].forEach.call(o.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { R.a = num($(o, '#rc_a').value) || R.a; R.f = $(o, '#rc_f').value || R.f; R.n = +b.getAttribute('data-n'); resync(); k.save(); api.redraw() } });
        $(o, '#rc_v').onclick = function () { R.a = num($(o, '#rc_a').value); R.f = $(o, '#rc_f').value; R.n = R.n || 4; var s = $(o, '#rc_s'); if (s) R.s = num(s.value); resync(); k.save(); api.redraw() };
        var em = $(o, '#rc_em'); if (em) em.onchange = function () { R.em = em.checked ? 1 : 0; if (R.cal) rentRems(R, em.checked); k.save() };
        var c = $(o, '#rc_c'); if (c) c.onclick = function () { var n = putCal(); R.cal = 1; var mail = !em || em.checked; R.em = mail ? 1 : 0; rentRems(R, mail); k.save(); toast('📅 ' + n + ' cheque date' + (n === 1 ? '' : 's') + ' in your Calendar' + (mail ? ' · 📧 email 2 weeks before' : '')); api.redraw() };
      }
    });
  }

  // ======== 🛒 invest or buy? (Sam, 9 Dec 2026) ========
  // An investment goes to the asset side. A purchase for use is a liability: it shows what it really costs. A business purchase shows its payback.
  // Then, for those who believe in it, a tentative astrology reading (Hindu / Vedic tradition) for a good day, time and colour, with Vastu pointers.
  var BUYT = { car: ['🚗', 'Car', 15, 1200, 'car'], phone: ['📱', 'Phone / laptop', 35, 0, 'other'], watch: ['⌚', 'Watch / jewellery', 3, 0, 'watch'], home: ['🛋️', 'Furniture / home', 20, 0, 'other'], gold: ['🪙', 'Gold', -4, 0, 'gold'], trip: ['✈️', 'Trip / wedding / event', 100, 0, ''], other: ['📦', 'Something else', 20, 0, 'other'] };
  var RASHI = [['Makara (Capricorn)', 1, 14, 'Saturn'], ['Kumbha (Aquarius)', 2, 13, 'Saturn'], ['Meena (Pisces)', 3, 14, 'Jupiter'], ['Mesha (Aries)', 4, 14, 'Mars'], ['Vrishabha (Taurus)', 5, 15, 'Venus'], ['Mithuna (Gemini)', 6, 15, 'Mercury'], ['Karka (Cancer)', 7, 17, 'Moon'], ['Simha (Leo)', 8, 17, 'Sun'], ['Kanya (Virgo)', 9, 17, 'Mercury'], ['Tula (Libra)', 10, 17, 'Venus'], ['Vrischika (Scorpio)', 11, 16, 'Mars'], ['Dhanu (Sagittarius)', 12, 16, 'Jupiter']];
  var LORD = { Sun: [0, 'Sunday', ['Gold', 'Orange', 'Red'], 1], Moon: [1, 'Monday', ['White', 'Silver', 'Cream'], 2], Mars: [2, 'Tuesday', ['Red', 'Coral', 'Maroon'], 9], Mercury: [3, 'Wednesday', ['Green', 'Emerald', 'Light green'], 5], Jupiter: [4, 'Thursday', ['Yellow', 'Gold', 'Saffron'], 3], Venus: [5, 'Friday', ['White', 'Pink', 'Light blue'], 6], Saturn: [6, 'Saturday', ['Navy blue', 'Black', 'Dark grey'], 8] };
  var RAHU = ['16:30–18:00', '07:30–09:00', '15:00–16:30', '12:00–13:30', '13:30–15:00', '10:30–12:00', '09:00–10:30'];   // Rahu Kaal by weekday (Sun..Sat), for a 6 am–6 pm day
  function rashiOf(dob) { var d = new Date(dob + 'T12:00:00'); if (isNaN(d)) return null; var m = d.getMonth() + 1, day = d.getDate(), r = null;
    for (var i = RASHI.length - 1; i >= 0; i--) { var x = RASHI[i]; if (m > x[1] || (m === x[1] && day >= x[2])) { r = x; break } }
    return r || RASHI[11] }   // before 14 Jan: Dhanu
  function nameNum(n) { var C = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 }, t = 0;
    String(n || '').toLowerCase().replace(/[^a-z]/g, '').split('').forEach(function (c) { t += C[c] || 0 }); while (t > 9) t = String(t).split('').reduce(function (a, b) { return a + +b }, 0); return t || null }
  function goodDays(wd) { var L = [], d = new Date(); for (var i = 1; i <= 35 && L.length < 4; i++) { d.setDate(d.getDate() + 1); var w = d.getDay(); if (w === wd || w === 4) L.push(new Date(d)) } return L }
  var VASTU = {
    car: ['Take delivery on a good day and time, and do a small puja or break a coconut before the first drive if that is your custom.', 'Many keep a small idol or a lemon-and-chilli charm in the car.', 'Your lucky colours below are a good guide for the car colour.'],
    prop: ['Main door facing North, East or North-East is seen as best.', 'Master bedroom in the South-West, kitchen in the South-East, prayer room in the North-East.', 'Do the Griha Pravesh on a good day and time before you move in.'],
    gold: ['Akshaya Tritiya and Dhanteras are the traditional days to buy gold.', 'Keep jewellery in a locker in the South-West, facing North.'],
    phone: ['Keep electronics in the South-East of the room (the fire corner).'], watch: ['Thursday (Jupiter) and Friday (Venus) are traditional days for jewellery and watches.'],
    home: ['Heavy furniture in the South and West; keep the North-East light and open.'], trip: ['Start the journey at the good time below; many avoid starting travel in Rahu Kaal.'], other: ['Bring it home at the good time below, and keep the entrance clean and bright.'] };
  function astroCard(a, type) {
    var r = rashiOf(a.dob); if (!r) return '';
    var L = LORD[r[3]], nn = nameNum(a.name), days = goodDays(L[0]), V2 = (VASTU[type] || VASTU.other);
    return '<div class="stat" style="margin-top:12px;text-align:left;border:2px solid #ffd23f;background:linear-gradient(135deg,rgba(255,159,67,.16),rgba(255,210,63,.10)),#0b1830">' +
      '<div style="font:900 18px Montserrat,system-ui;color:#ffd23f">🪔 Your tentative reading, ' + esc((a.name || '').split(' ')[0]) + '</div>' +
      '<div class="sub" style="margin-top:4px">' + esc(r[0]) + ' · ruled by ' + r[3] + (a.place ? ' · born in ' + esc(a.place) : '') + (nn ? ' · name number ' + nn : '') + '</div>' +
      '<div class="lbl" style="margin-top:10px">📅 Good days to buy (next weeks)</div>' + days.map(function (d) { return '<div class="pt-row"><span><b style="color:#ffd23f">' + d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</b></span><span style="color:#AFC0D8;font-size:12.5px">avoid ' + RAHU[d.getDay()] + '</span></div>' }).join('') +
      '<div class="sub" style="font-size:12.5px;margin-top:4px">' + L[1] + ' is your planet\'s day; Thursday (Guru) is good for buying in general.</div>' +
      '<div class="lbl" style="margin-top:10px">⏰ Good time</div><div style="font:800 15px Montserrat,system-ui">Abhijit Muhurat, around 11:50 am – 12:40 pm</div><div class="sub" style="font-size:12.5px">And stay out of Rahu Kaal, the "avoid" time next to each day.</div>' +
      '<div class="lbl" style="margin-top:10px">🎨 Lucky colours</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + L[2].map(function (c) { return '<span style="padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.08);font:800 13px Montserrat">' + c + '</span>' }).join('') + '</div>' +
      '<div class="lbl" style="margin-top:10px">🔢 Lucky numbers</div><div style="font:800 15px Montserrat">' + [L[3], nn].filter(function (x, i, A) { return x && A.indexOf(x) === i }).join(' · ') + '</div><div class="sub" style="font-size:12.5px">For a car plate, flat number or the date.</div>' +
      '<div class="lbl" style="margin-top:10px">🏠 Vastu pointers</div>' + V2.map(function (x) { return '<div class="sub" style="margin:3px 0">• ' + x + '</div>' }).join('') +
      '<p class="sub" style="font-size:11.5px;margin-top:10px;opacity:.85">A tentative reading from your date of birth (sidereal sun sign) and name, following Hindu (Vedic) tradition, for those who believe in it. A full Moon-sign reading needs your exact birth time and place: ask your family pandit. Times are approximate for your city. This is not financial advice.</p></div>';
  }
  // ---- 🔭 the deeper reading: real chart from birth date, time and place (planner/astro.js + astronomy-engine) ----
  var DMEAN = { Sun: 'authority, career, recognition, father', Moon: 'mind, home, mother, travel and comfort', Mars: 'property, land, energy and courage', Mercury: 'business, trade, deals and communication', Jupiter: 'growth, wisdom, wealth and children', Venus: 'comfort, vehicles, luxury and relationships', Saturn: 'hard work, discipline, slow and steady gains', Rahu: 'big ambition, foreign lands, sudden changes', Ketu: 'letting go, spirituality, inner work' };
  function astroLib(cb) { if (window.ASTROCALC && window.Astronomy) return cb(); var n = 0, ok = function () { if (++n === 2) cb() };
    if (!window.Astronomy) { var a = document.createElement('script'); a.src = '/planner/lib/astronomy.min.js'; a.onload = function () { var b = document.createElement('script'); b.src = '/planner/astro.js?v=4'; b.onload = function () { n = 1; ok() }; document.head.appendChild(b) }; document.head.appendChild(a) }
    else { var b2 = document.createElement('script'); b2.src = '/planner/astro.js?v=4'; b2.onload = function () { n = 1; ok() }; document.head.appendChild(b2) } }
  function geo(q, cb) { fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=' + encodeURIComponent(q)).then(function (r) { return r.json() }).then(function (j) { cb((j.results || []).map(function (x) { return { name: [x.name, x.admin1, x.country].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude, tz: x.timezone } })) }).catch(function () { cb(null) }) }
  function r0ok(d) { return d.wd === 3 ? 'morning, after sunrise ' + d.rise : 'after ' + d.after }
  function astroDeep(type) {
    var A = M.astro = M.astro || {}, R = null, found = { b: null, c: null }; if (!A.cplace) A.cplace = { name: 'Dubai, United Arab Emirates', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' };
    A.type = type || A.type || 'other';
    if (!document.getElementById('actcss')) { var st = document.createElement('style'); st.id = 'actcss'; st.textContent = '.actg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}.actb{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:9px 10px;border-radius:12px;border:1px solid rgba(243,220,151,.3);background:rgba(255,255,255,.04);color:#fff;cursor:pointer}.actb{padding:0 0 9px!important;overflow:hidden}.actb>span,.actb>b,.actb>small{padding:0 10px}.actim{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;margin-bottom:2px;background:#1b2b4f;-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent);mask-image:linear-gradient(180deg,#000 62%,transparent)}.actb>span{font-size:20px;margin-top:-22px;position:relative}.actb b{font:800 13px/1.25 Montserrat,system-ui}.actb small{font:500 11.5px/1.3 Montserrat,system-ui;color:#b9c3d6}.actb.on{border:2px solid #ffd23f;background:rgba(255,210,63,.12)}.amseg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 10px;padding:4px;border-radius:999px;background:rgba(0,0,0,.25);border:1px solid rgba(243,220,151,.3)}.amseg button{border:0;border-radius:999px;padding:10px 6px;background:transparent;color:#c9d3e6;font:800 13.5px Montserrat,system-ui;cursor:pointer}.amseg button.on{background:linear-gradient(135deg,#F3DC97,#ffd23f);color:#08142a}.chimg{width:100%;max-height:260px;object-fit:contain;border-radius:12px;border:1px solid rgba(243,220,151,.35);background:#000;cursor:zoom-in;display:block}.chimg.big{max-height:none}'; document.head.appendChild(st) }
    var dd = function (d, tz) { try { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: tz }) } catch (e) { return d.toDateString() } };
    var ym = function (d) { return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) };
    sheet('🔭 My full reading', {
      html: function () {
        var cm = A.mode === 'cheena', CH = A.chart = A.chart || { signs: {} };
        var h = '<img alt="" src="/planner/img/muhurat/' + (cm ? 'cheena' : 'tile') + '.jpg" style="width:100%;aspect-ratio:16/7;object-fit:cover;border-radius:14px;display:block;margin:0 0 10px">' + '<div class="amseg"><button type="button" data-amode="birth" class="' + (cm ? '' : 'on') + '">🗓️ My birth details</button><button type="button" data-amode="cheena" class="' + (cm ? 'on' : '') + '">📜 My cheena</button></div>';
        if (cm) h += cheenaForm(CH, A) + lbl('Where I live now (for the timings)') + '<div class="row" style="gap:6px"><input class="in" id="ad_c" value="' + esc(A.cplace.name) + '" autocomplete="off" style="flex:1"><button class="btn sm" data-geo="c" style="flex:none">🔎</button></div><div id="ad_cl"></div>';
        else h += '<p class="sub">The deeper reading works out your real chart from the planets at the moment you were born. The exact birth time makes it precise.</p>' +
          lbl('Full name') + '<input class="in" id="ad_n" value="' + esc(A.name || '') + '" autocomplete="off">' +
          '<div class="grid2"><div>' + lbl('Date of birth') + inp('ad_d', A.dob || '', '', 'date') + '</div><div>' + lbl('Birth time') + inp('ad_t', A.tob || '', '', 'time') + '</div></div>' +
          '<label class="row" style="gap:8px;font-size:13px;margin-top:6px"><input type="checkbox" id="ad_tx"' + (A.notime ? ' checked' : '') + '> I don\'t know my birth time</label>' +
          lbl('Place of birth') + '<div class="row" style="gap:6px"><input class="in" id="ad_b" value="' + esc(A.bplace ? A.bplace.name : (A.place || '')) + '" placeholder="Town or city" autocomplete="off" style="flex:1"><button class="btn sm" data-geo="b" style="flex:none">🔎</button></div><div id="ad_bl"></div>' +
          lbl('Where I live now (for the timings)') + '<div class="row" style="gap:6px"><input class="in" id="ad_c" value="' + esc(A.cplace.name) + '" autocomplete="off" style="flex:1"><button class="btn sm" data-geo="c" style="flex:none">🔎</button></div><div id="ad_cl"></div>';
        h += lbl('What are you planning?') + ACTS.map(function (g) { return '<div style="font:800 12px Montserrat;color:#F3DC97;margin:10px 0 5px">' + g[0] + '</div><div class="actg">' + g[1].map(function (x) { var on = A.type === x[0]; return '<button type="button" class="actb' + (on ? ' on' : '') + '" data-aty="' + x[0] + '"><img class="actim" alt="" decoding="async" src="/planner/img/muhurat/' + x[0] + '.jpg"><span>' + x[1] + '</span><b>' + x[2] + '</b><small>' + x[3] + '</small></button>' }).join('') + '</div>' }).join('') +
          (ACT1(A.type) ? '<p class="sub" style="margin-top:8px">' + ACT1(A.type)[1] + ' <b>' + ACT1(A.type)[2] + '</b>: ' + ACT1(A.type)[4] + '</p>' : '') +
          '<button class="btn full" id="ad_go" style="margin-top:12px">🔭 Read my chart</button><div class="sub" id="ad_m" style="text-align:center"></div>';
        if (!R) return h;
        if (R.err) return h + '<p class="sub" style="color:#ff9f43">Could not load the star tables. Check your connection and try again.</p>';
        var cp = A.cplace, tz = cp.tz, cur = R.dasha.cur, sub = R.dasha.sub;
        h += '<div class="stat" style="margin-top:14px;text-align:left;border:2px solid #ffd23f;background:linear-gradient(135deg,rgba(255,159,67,.18),rgba(255,210,63,.10)),#0b1830">' +
          '<div style="font:900 19px Montserrat;color:#ffd23f">🪔 ' + (R.fromChart ? 'Your cheena' : esc((A.name || 'Your').split(' ')[0]) + '\'s chart') + '</div>' +
          row('🌙 Moon sign (rashi)', R.rasi + (R.unsure === 'sign' ? ' *' : '')) + row('⭐ Nakshatra', R.nakName + ' · pada ' + R.pada + (R.unsure ? ' *' : '')) + (R.lagnaName ? row('⬆️ Lagna (rising sign)', R.lagnaName) : '') +
          row('🔤 Lucky first letter', R.syl) + row('🎨 Lucky colours', R.colours.join(', ')) + row('🔢 Lucky numbers', R.numbers.join(' · ')) +
          (R.unsure === 'nakc' ? '<p class="sub" style="font-size:12px">* Add the nakshatra from your cheena to make the good days and the dasha personal.</p>' : R.unsure ? '<p class="sub" style="font-size:12px">* The Moon changed ' + (R.unsure === 'sign' ? 'sign' : 'nakshatra') + ' on your birthday. Add your birth time to be sure.</p>' : '') + '</div>';
        h += '<div class="lbl" style="margin-top:14px">📅 Your best days · ' + esc(ACT1(A.type) ? ACT1(A.type)[2] : 'to buy') + ' · ' + esc(cp.name.split(',')[0]) + ' time</div>' + R.best.map(function (d) {
          return '<div class="stat" style="text-align:left;margin-top:8px;border:1px solid ' + (d.score >= 8 ? '#3ce6d2' : 'rgba(243,220,151,.35)') + '"><b style="font-size:16px;color:#ffd23f">' + dd(d.date, tz) + (d.score >= 8 ? ' · ⭐ very good' : '') + '</b>' +
            '<div class="sub" style="margin-top:3px">' + esc(d.why.join(' · ')) + '</div>' +
            (d.abhijit ? row('✅ Best time (Abhijit Muhurat)', d.abhijit, '#3ce6d2') : row('✅ Good time', r0ok(d), '#3ce6d2')) + row('⛔ Avoid (Rahu Kaal)', d.rahu, '#ff9f43') +
            '<div class="sub" style="font-size:12px">' + esc(d.tithi) + ' · ' + esc(d.nak) + ' · ' + esc(d.yoga) + ' yoga</div></div>' }).join('') +
          (R.fest.length ? '<div class="lbl" style="margin-top:12px">🪔 Festival days (approximate)</div>' + R.fest.map(function (x) { return row(x.n, dd(x.d, tz)) + '<div class="sub" style="font-size:12px;margin-bottom:6px">' + x.tip + '</div>' }).join('') : '');
        h += '<div class="lbl" style="margin-top:12px">🪐 Your period now (Vimshottari dasha)</div>' + (cur ? row(cur.lord + ' period', ym(cur.from) + ' – ' + ym(cur.to)) + (sub ? row('↳ ' + sub.lord + ' sub-period', ym(sub.from) + ' – ' + ym(sub.to)) : '') +
          '<p class="sub">Traditionally a time of <b>' + DMEAN[cur.lord] + '</b>' + (sub && sub.lord !== cur.lord ? ', coloured by ' + DMEAN[sub.lord] : '') + '.</p>' : '<p class="sub">Add your date of birth and the nakshatra from your cheena to see your dasha.</p>') +
          (R.sade ? '<p class="sub">🪐 <b>Sade Sati</b> (' + R.sade + ' phase): Saturn is passing over your Moon. Tradition says go slow on big risks and finish what you start.</p>' : '<p class="sub">🪐 No Sade Sati now.</p>') +
          '<p class="sub">🔴 Manglik: <b>' + (R.manglik === 'yes' ? 'yes' : R.manglik === 'mild' ? 'mild' : 'no') + '</b>' + (R.lagnaName ? '' : ' (from the Moon only)') + '.</p>';
        var T0 = R.today; if (T0) h += '<div class="lbl" style="margin-top:12px">📿 Today\'s panchang · ' + esc(cp.name.split(',')[0]) + '</div>' + row('Tithi', T0.tithi) + row('Nakshatra', T0.nak) + row('Yoga', T0.yoga) + row('Sunrise · sunset', T0.rise + ' · ' + T0.set) + row(T0.abhijit ? 'Abhijit Muhurat' : 'Good time', T0.abhijit || r0ok(T0), '#3ce6d2') + row('Rahu Kaal', T0.rahu, '#ff9f43');
        if (R.houses && R.houses.length) h += '<div class="lbl" style="margin-top:12px">📜 What your chart says, house by house</div>' + R.houses.map(function (x) { return '<div class="stat" style="text-align:left;margin-top:6px"><b style="color:#ffd23f;font-size:15px;display:block">' + PLN[x.b] + ' · house ' + x.h + '</b><div class="sub" style="margin-top:2px">' + esc(x.txt) + '</div></div>' }).join('');
        h += '<details style="margin-top:12px"><summary class="btn ghost full" style="list-style:none">🪐 Read more: where your planets sit</summary>' + R.planets.map(function (p) { return row(p.b, window.ASTROCALC.RAS[p.sign].split(' ')[0] + (R.fromChart ? '' : ' ' + p.deg.toFixed(1) + '°') + (p.house ? ' · house ' + p.house : '') + ' · ' + window.ASTROCALC.NAK[p.nak]) }).join('') + '</details>';
        h += '<p class="sub" style="font-size:11.5px;margin-top:12px;opacity:.85">Calculated from real planet positions (Lahiri ayanamsa, whole-sign houses) following Hindu (Vedic) tradition, for those who believe in it. A tentative reading: timings are for ' + esc(cp.name) + '. Not financial advice.</p>';
        return h;
      },
      bind: function (o, api) {
        var keep = function () { if (A.mode === 'cheena') { var CH = A.chart; var v = function (id) { var e = $(o, id); return e && e.value !== '' ? +e.value : null };
            CH.lagna = v('#ch_l'); ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'].forEach(function (b) { var hh = v('#ch_' + b); CH.signs[b] = hh == null || CH.lagna == null ? null : (CH.lagna + hh - 1) % 12; (CH.hs = CH.hs || {})[b] = hh });
            CH.signs.Ketu = CH.signs.Rahu == null ? null : (CH.signs.Rahu + 6) % 12; CH.nak = v('#ch_n'); CH.pada = v('#ch_p'); var dd = $(o, '#ch_d'); A.dob = dd && dd.value || A.dob; return }
          A.name = $(o, '#ad_n').value.trim(); A.dob = $(o, '#ad_d').value; A.notime = $(o, '#ad_tx').checked; A.tob = A.notime ? '' : $(o, '#ad_t').value };
        [].forEach.call(o.querySelectorAll('[data-amode]'), function (b) { b.onclick = function () { keep(); A.mode = b.getAttribute('data-amode'); R = null; k.save(); api.redraw() } });
        var ph = $(o, '#ch_f'); if (ph) ph.onchange = function () { var f = ph.files && ph.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var W = Math.min(1100, im.width), c = document.createElement('canvas'); c.width = W; c.height = Math.round(im.height * W / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); try { localStorage.setItem('pl_cheena', c.toDataURL('image/jpeg', .72)) } catch (e) { alert('That photo is too big to keep on this phone. Try a smaller one.') } keep(); api.redraw() }; im.src = rd.result }; rd.readAsDataURL(f) };
        var phx = $(o, '#ch_fx'); if (phx) phx.onclick = function () { try { localStorage.removeItem('pl_cheena') } catch (e) {} keep(); api.redraw() };
        var pz = $(o, '#ch_img'); if (pz) pz.onclick = function () { pz.classList.toggle('big') };
        [].forEach.call(o.querySelectorAll('[data-aty]'), function (b) { b.onclick = function () { keep(); A.type = b.getAttribute('data-aty'); k.save(); R = null; api.redraw();   // tapping an activity reads it straight away, or says what is still missing (Sam, 10 Dec 2026)
          setTimeout(function () { var g2 = $(o, '#ad_go'); if (g2) g2.click(); setTimeout(function () { var m2 = $(o, '#ad_m'), sb = o.querySelector('.msb'); if (!m2 || !sb) return; var tx = String(m2.textContent || '').trim(); if (tx && !/^Reading/.test(tx)) { sb.scrollTop = Math.max(0, m2.offsetTop - 160); m2.style.transition = 'color .3s'; m2.style.color = '#ffd23f' } }, 120) }, 30) } });
        [].forEach.call(o.querySelectorAll('[data-geo]'), function (b) { b.onclick = function () { var w = b.getAttribute('data-geo'), q = $(o, w === 'b' ? '#ad_b' : '#ad_c').value.trim(), box = $(o, w === 'b' ? '#ad_bl' : '#ad_cl'); if (q.length < 2) return; box.innerHTML = '<p class="sub">Searching…</p>';
          geo(q, function (L) { if (!L) { box.innerHTML = '<p class="sub">No connection.</p>'; return } if (!L.length) { box.innerHTML = '<p class="sub">Not found. Try the nearest town.</p>'; return }
            box.innerHTML = L.map(function (x, i) { return '<button class="btn ghost sm" data-gp="' + i + '" style="width:100%;margin-top:4px;text-align:left;justify-content:flex-start">📍 ' + esc(x.name) + '</button>' }).join('');
            [].forEach.call(box.querySelectorAll('[data-gp]'), function (bb) { bb.onclick = function () { keep(); var x = L[+bb.getAttribute('data-gp')]; if (w === 'b') A.bplace = x; else A.cplace = x; k.save(); api.redraw() } }) }) } });
        // details missing → one clear pop-up: type my birth details, or upload my cheena (Sam, 12 Dec 2026)
        var askFirst = function (why) {
          var old = document.getElementById('adneed'); if (old) old.remove();
          var w = document.createElement('div'); w.id = 'adneed'; w.className = 'ob-wel'; w.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(3,8,20,.9);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px';
          w.innerHTML = '<div class="card" style="max-width:420px;width:100%;margin:0;text-align:center;background-color:#0c1a36"><div style="font-size:38px">🔭</div><div class="h2" style="margin:4px 0 6px">First, your details</div><p class="sub" style="margin:0 0 6px">To read your chart I need either your birth details or a photo of your cheena (janma kundali).</p>' + (why ? '<p class="sub" style="font-size:13px;color:#ffd23f;margin:0 0 10px">' + esc(why) + '</p>' : '') +
            '<button class="btn full" data-nd="birth">🗓️ Enter my birth details</button><button class="btn full" data-nd="cheena" style="margin-top:8px">📜 Upload my cheena</button><button class="btn ghost full sm" data-nd="x" style="margin-top:8px">Not now</button></div>';
          document.body.appendChild(w); w.onclick = function (e) { if (e.target === w) w.remove() };
          [].forEach.call(w.querySelectorAll('[data-nd]'), function (b) { b.onclick = function () { var t = b.getAttribute('data-nd'); w.remove(); if (t === 'x') return;
            if (A.mode !== t) { A.mode = t; R = null; k.save(); api.redraw() }
            var sb = o.querySelector('.msb'), f = t === 'cheena' ? ($(o, '#ch_f') || $(o, '#ch_l')) : $(o, '#ad_n');   // start at the name: the whole form is in view, filled top to bottom
            if (t === 'cheena' && $(o, '#ch_f')) { try { $(o, '#ch_f').click() } catch (e) {} }
            if (f && sb) { var el = f.closest('label') || f; sb.scrollTop = Math.max(0, el.offsetTop - 170); if (t !== 'cheena' || !$(o, '#ch_f')) try { f.focus() } catch (e) {} }
          } }) };
        var go = function () { keep(); var m = $(o, '#ad_m');
          if (A.mode === 'cheena') { var CH = A.chart; if (CH.lagna == null) { m.textContent = 'Pick your Lagna (the number in the top-middle box).'; askFirst(CH.signs.Moon == null && !(function () { try { return localStorage.getItem('pl_cheena') } catch (e) { return '' } })() ? '' : 'Still needed from your cheena: the Lagna (the number in the top-middle box).'); return } if (CH.signs.Moon == null) { m.textContent = 'Tap which house the Moon (Chandra) is in.'; askFirst('Still needed from your cheena: which house the Moon (Chandra) is in.'); return }
            m.textContent = 'Reading your cheena…'; k.save();
            astroLib(function () { try { R = window.ASTROCALC.calc({ chart: CH, dob: A.dob || null, cplace: A.cplace, type: ACTMAP[A.type] || A.type, days: 60 }) } catch (e) { R = { err: 1 } } api.redraw(); setTimeout(function () { var s = o.querySelector('.msb'), c = o.querySelector('.msb .stat'); if (s && c) s.scrollTop = c.offsetTop - 60 }, 60) }); return }
          if (!A.dob) { m.textContent = 'Add your date of birth.'; askFirst(''); return } if (!A.bplace) { m.textContent = 'Search and pick your place of birth (🔎).'; askFirst('Still needed: your place of birth (type it, then tap 🔎).'); return } if (!A.notime && !A.tob) { m.textContent = 'Add your birth time, or tick "I don\'t know my birth time".'; askFirst('Still needed: your birth time, or tick "I don\'t know my birth time".'); return }
          m.textContent = 'Reading the stars…'; k.save();
          astroLib(function () { try { R = window.ASTROCALC.calc({ name: A.name, dob: A.dob, tob: A.tob, bplace: A.bplace, cplace: A.cplace, type: ACTMAP[A.type] || A.type, days: 60 }) } catch (e) { R = { err: 1 } } api.redraw(); setTimeout(function () { var s = o.querySelector('.msb'), c = o.querySelector('.msb .stat'); if (s && c) s.scrollTop = c.offsetTop - 60 }, 60) }) };
        $(o, '#ad_go').onclick = go;
      }
    });
  }

  // Shubh muhurat for many good works (Sam, 10 Dec 2026): [code, icon, name, one line, tradition tip]; code is the astro.js activity
  var ACTS = [
    ['🏠 Property', [['prop', '🏠', 'Buy property or land', 'Paying for or registering a purchase', 'start the payment or registration inside the good time and keep Rahu Kaal free.'],
      ['book', '📝', 'Book a unit (EOI / booking)', 'Paying the booking amount or EOI', 'pay the EOI or booking amount in the good time; many families keep the first cheque or transfer for this moment.'],
      ['sign', '✍️', 'Sign the SPA or contract', 'Signing the sale agreement', 'sign with a good pen in the good time; tradition favours Wednesday, Thursday and Friday for agreements.'],
      ['handover', '🔑', 'Property handover', 'Collecting the keys and taking possession', 'collect the keys in the good time; many families carry sweets or a kalash and step in with the right foot first.'],
      ['griha', '🪔', 'Griha Pravesh (move in)', 'First entry and house-warming in your new home', 'traditionally done with a small puja; boil milk in the new kitchen and enter with the right foot first.'],
      ['bhoomi', '🏗️', 'Start building or fit-out', 'Bhoomi pujan, first brick or renovation start', 'begin with a small Bhoomi pujan at the site before the work starts.']]],
    ['🛍️ Buying', [['car', '🚗', 'Vehicle', 'Car, bike or any vehicle', 'take delivery in the good time; many do a small puja and tie a red thread on the first drive.'],
      ['gold', '🪙', 'Gold / jewellery', 'Gold, silver, diamonds, watches', 'Akshaya Tritiya and Dhanteras are the favourite days for gold when they fall in your dates.'],
      ['other', '📦', 'Something else', 'Phone, furniture, anything big', 'buy or order in the good time and avoid Rahu Kaal.']]],
    ['💼 Work & money', [['biz', '🚀', 'Start a business / open an office', 'Launch day, opening, new licence', 'open the doors or make the first sale in the good time; many start with a Ganesh puja.'],
      ['deal', '🤝', 'Sign a deal or partnership', 'Business agreements and big contracts', 'sign in the good time and avoid Rahu Kaal.'],
      ['invest', '📈', 'Start an investment', 'Shares, funds or a new savings plan', 'place the first order or transfer in the good time. Tradition only; check the investment itself first.'],
      ['job', '💼', 'New job / interview', 'Joining day or an important interview', 'leave home for it in the good time.']]],
    ['✈️ Life', [['travel', '✈️', 'Travel / long journey', 'A big trip or moving abroad', 'start the journey (leave home) in the good time.'],
      ['wed', '💍', 'Engagement / wedding', 'Roka, engagement or wedding date', 'these are good days from your chart alone; for a wedding, families confirm the exact time with a priest who matches both charts.']]]];
  var ACTMAP = { book: 'prop', deal: 'sign' };
  var PLN = { Sun: '☀️ Sun (Surya)', Moon: '🌙 Moon (Chandra)', Mars: '🔴 Mars (Mangal)', Mercury: '🟢 Mercury (Budh)', Jupiter: '🟡 Jupiter (Guru)', Venus: '⚪ Venus (Shukra)', Saturn: '🔵 Saturn (Shani)', Rahu: '🐍 Rahu', Ketu: '☄️ Ketu' };
  var NAKN = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  var RASN = ['1 · Mesh', '2 · Vrishabh', '3 · Mithun', '4 · Karkat', '5 · Simha', '6 · Kanya', '7 · Tula', '8 · Vrishchik', '9 · Dhanu', '10 · Makar', '11 · Kumbha', '12 · Meen'];
  // the family cheena (janma kundali) typed in from its photo (Sam, 10 Dec 2026): the photo stays on this phone only
  function cheenaForm(CH, A) {
    var img = ''; try { img = localStorage.getItem('pl_cheena') || '' } catch (e) {}
    var opt = function (n, cur, lab) { var o2 = '<option value="">' + lab + '</option>'; for (var i = 0; i < n.length; i++) o2 += '<option value="' + n[i][0] + '"' + (cur === n[i][0] ? ' selected' : '') + '>' + n[i][1] + '</option>'; return o2 };
    var houses = []; for (var i = 1; i <= 12; i++) houses.push([i, 'House ' + i]);
    var hs = CH.hs || {};
    var h = '<p class="sub">Have a cheena (janma kundali) from your pandit? Add a photo, then copy what is written in it. The app reads it the same way.</p>' +
      (img ? '<img id="ch_img" class="chimg" src="' + img + '" alt="My cheena"><div class="row" style="gap:6px;margin:6px 0"><label class="btn ghost sm" style="flex:1;text-align:center">🔄 New photo<input type="file" id="ch_f" accept="image/*" hidden></label><button class="btn ghost sm" id="ch_fx" style="flex:none">🗑️ Remove</button></div><p class="sub" style="font-size:11.5px">Tap the photo to make it bigger. It stays on this phone only.</p>'
        : '<label class="btn full" style="text-align:center;margin:4px 0">📷 Add a photo of my cheena<input type="file" id="ch_f" accept="image/*" hidden></label><p class="sub" style="font-size:11.5px">The photo stays on this phone only.</p>') +
      '<div class="stat" style="text-align:left;margin-top:8px"><b style="color:#ffd23f;font-size:15px;display:block">How to read the chart</b><div class="sub" style="margin-top:4px">In the diamond chart, the <u style="text-decoration:none;color:#fff;font-weight:800">top-middle box is house 1 (Lagna)</u>. Count the boxes <u style="text-decoration:none;color:#fff;font-weight:800">to the left (anti-clockwise)</u>: 2, 3, 4 … 12. The small number in house 1 is your Lagna. Then find the box where each planet is written (Su/सू Sun, Ch/चं Moon, Ma/मं Mars, Bu/बु Mercury, Gu/गु Jupiter, Sh/शु Venus, Sa/श Saturn, Ra/रा Rahu).</div></div>' +
      lbl('Lagna (number in house 1)') + '<select class="in" id="ch_l">' + opt(RASN.map(function (x, i) { return [i, x] }), CH.lagna, 'Pick…') + '</select>' +
      '<div class="grid2">' + ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'].map(function (b) { return '<div>' + lbl(PLN[b]) + '<select class="in" id="ch_' + b + '">' + opt(houses, hs[b] != null ? hs[b] : null, 'House?') + '</select></div>' }).join('') + '</div>' +
      '<p class="sub" style="font-size:11.5px">Ketu is always opposite Rahu, so the app fills it in.</p>' +
      '<div class="grid2"><div>' + lbl('Nakshatra (if written)') + '<select class="in" id="ch_n">' + opt(NAKN.map(function (x, i) { return [i, (i + 1) + ' · ' + x] }), CH.nak, 'Not sure') + '</select></div><div>' + lbl('Pada / charan') + '<select class="in" id="ch_p">' + opt([[1, '1'], [2, '2'], [3, '3'], [4, '4']], CH.pada, 'Not sure') + '</select></div></div>' +
      lbl('Date of birth (for the dasha)') + inp('ch_d', A.dob || '', '', 'date');
    return h;
  }
  function ACT1(c) { var r = null; ACTS.forEach(function (g) { g[1].forEach(function (x) { if (x[0] === c) r = x }) }); return r }

  function buy() {
    var B = M.buy = M.buy || { step: 0 }, A = M.astro = M.astro || {};
    var loanCost = function (P, r, y) { if (!P || !y) return 0; var i = (r || 0) / 1200, n = y * 12; if (!i) return 0; var pay = P * i / (1 - Math.pow(1 + i, -n)); return pay * n - P };
    var emi = function (P, r, y) { if (!P || !y) return 0; var i = (r || 0) / 1200, n = y * 12; return i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n };
    sheet('🛒 Invest or buy?', {
      html: function () {
        var h = '<p class="sub">Before you spend big, check: does it put money in your pocket, or take money out?</p>' +
          lbl('What is it?') + '<input class="in" id="by_n" autocomplete="off" value="' + esc(B.n || '') + '" placeholder="e.g. Toyota Land Cruiser, 1BR in JVC, gold bar">' +
          lbl('Price') + inp('by_p', B.p || '', 'e.g. 250000') +
          lbl('Why are you buying it?') + '<div style="display:grid;gap:6px">' + [['inv', '📈 To invest', 'it grows in value or pays me income'], ['use', '🛍️ To use or enjoy', 'car, phone, watch, furniture, a trip…'], ['biz', '💼 For my business', 'it should help me earn more']].map(function (x) { return '<button class="btn ' + (B.why === x[0] ? '' : 'ghost ') + 'full" data-bw="' + x[0] + '" style="text-align:left;justify-content:flex-start;display:block"><b>' + x[1] + '</b><br><small style="font-weight:600;opacity:.8">' + x[2] + '</small></button>' }).join('') + '</div>';
        if (!B.why) return h;
        if (B.why !== 'inv') h += lbl('What kind?') + '<div style="display:flex;flex-wrap:wrap;gap:6px">' + Object.keys(BUYT).map(function (x) { return '<button class="btn ' + (B.t === x ? '' : 'ghost ') + 'sm" data-bt="' + x + '">' + BUYT[x][0] + ' ' + BUYT[x][1] + '</button>' }).join('') + '</div>';
        else h += lbl('What kind of asset?') + '<div style="display:flex;flex-wrap:wrap;gap:6px">' + [['prop', '🏠 Property'], ['land', '🏞️ Land'], ['shares', '📊 Shares'], ['gold', '🪙 Gold'], ['crypto', '🪙 Crypto'], ['biz', '💼 Business'], ['other', '📦 Other']].map(function (x) { return '<button class="btn ' + (B.t === x[0] ? '' : 'ghost ') + 'sm" data-bt="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>';
        h += lbl('How will you pay?') + '<div style="display:flex;gap:6px"><button class="btn ' + (B.loan ? 'ghost ' : '') + 'sm" data-bl="0" style="flex:1">💵 Cash</button><button class="btn ' + (B.loan ? '' : 'ghost ') + 'sm" data-bl="1" style="flex:1">🏦 Loan / instalments</button></div>' +
          (B.loan ? '<div class="grid2"><div>' + lbl('Down payment') + inp('by_d', B.d || '', '0') + '</div><div>' + lbl('Interest % a year') + inp('by_r', B.r || '', 'e.g. 4.5') + '</div></div>' + lbl('Years') + inp('by_y', B.y || '', 'e.g. 5') : '') +
          (B.why === 'biz' ? lbl('Extra income it brings a month (your best guess)') + inp('by_i', B.i || '', 'e.g. 3000') : '') +
          (B.why === 'use' && B.t ? lbl('Running cost a month (fuel, insurance, service…)') + inp('by_c', B.c != null ? B.c : (BUYT[B.t] || BUYT.other)[3] || '', '0') : '') +
          '<button class="btn full" id="by_go" style="margin-top:12px">Check it →</button>';
        if (!B.done || !B.p) return h;
        var P = +B.p, loanP = B.loan ? Math.max(0, P - (+B.d || 0)) : 0, int = loanCost(loanP, +B.r, +B.y), mo = emi(loanP, +B.r, +B.y), opp = P * (Math.pow(1.08, 10) - 1);
        if (B.why === 'inv') {
          h += '<div class="stat" style="margin-top:14px;border:2px solid #3ce6d2;text-align:left"><div style="font:900 19px Montserrat;color:#3ce6d2">📈 This is an ASSET</div><p class="sub" style="margin:4px 0 0">It should grow or pay you. It goes on the asset side of your net worth' + (B.loan ? ', and the loan goes on the debt side' : '') + '.</p>' +
            (B.loan ? row('Loan', f(loanP)) + row('Monthly instalment', f(mo)) + row('Total interest', f(int), '#ff9f43') : '') +
            '<p class="sub" style="font-size:12.5px">Check the 10 factors before you buy property: the Off-Plan Stress Test.</p><button class="btn full" id="by_add" style="margin-top:6px">➕ Add it to my assets</button></div>';
        } else if (B.why === 'use') {
          var T = BUYT[B.t] || BUYT.other, dep = T[2], resale = dep >= 100 ? 0 : P * Math.pow(1 - dep / 100, 5), run = (+B.c || 0) * 60, tot = P + int + run - resale;
          h += '<div class="stat" style="margin-top:14px;border:2px solid #ff5d7a;text-align:left"><div style="font:900 19px Montserrat;color:#ff5d7a">🧾 This is a LIABILITY</div><p class="sub" style="margin:4px 0 0">It takes money out of your pocket every month. Here is what it really costs you over 5 years:</p>' +
            row('Price', f(P)) + (B.loan ? row('Loan interest', f(int), '#ff9f43') + row('Instalment', f(mo) + '/month') : '') + (run ? row('Running costs (5 years)', f(run), '#ff9f43') : '') + (dep < 100 ? row(dep < 0 ? 'Likely worth in 5 years' : 'Worth after 5 years (' + dep + '% a year)', f(resale), '#3ce6d2') : '') +
            row('Real cost to you', f(tot), '#ff5d7a') +
            '<p class="sub">💡 The same ' + f(P) + ' invested at 8% a year could grow by about <b style="color:#ffd23f">' + f(opp) + '</b> in 10 years.</p>' +
            '<p style="font-weight:700;margin:6px 0 0">If it\'s a well-thought-out decision, and it helps your main business or your family, go ahead with a clear mind. 🙏</p>' +
            '<button class="btn ghost full" id="by_add" style="margin-top:10px">➕ Record it in my Portfolio' + (B.loan ? ' (with the loan)' : '') + '</button></div>';
        } else {
          var inc = +B.i || 0, cost = (B.loan ? mo : 0), net = inc - cost, pb = inc > 0 ? Math.ceil((B.loan ? (+B.d || 0) : P) / Math.max(1, net)) : 0;
          h += '<div class="stat" style="margin-top:14px;border:2px solid #ffd23f;text-align:left"><div style="font:900 19px Montserrat;color:#ffd23f">💼 A business tool</div><p class="sub" style="margin:4px 0 0">A liability that can pay for itself, if it really brings the income.</p>' +
            (B.loan ? row('Instalment', f(mo) + '/month') + row('Total interest', f(int), '#ff9f43') : '') + row('Extra income', f(inc) + '/month', '#3ce6d2') + row('Net each month', f(net), net >= 0 ? '#3ce6d2' : '#ff5d7a') +
            (inc ? (net > 0 ? '<p class="sub">✅ Pays for itself in about <b>' + pb + ' months</b>.</p>' : '<p class="sub" style="color:#ff9f43">⚠️ The income doesn\'t cover the cost yet. Check your numbers before you buy.</p>') : '<p class="sub">Add the extra income it brings to see the payback.</p>') +
            '<button class="btn ghost full" id="by_add" style="margin-top:10px">➕ Record it in my Portfolio</button></div>';
        }
        // astrology, for those who believe in it
        h += '<div class="stat" style="margin-top:14px;text-align:left;border:1px solid rgba(255,159,67,.6)"><div style="font:900 17px Montserrat;color:#ff9f43">🪔 A good time to buy?</div>' +
          (A.ask ? '<p class="sub">Tell me a little about you (saved only in your Planner):</p>' + lbl('Full name (as you use it)') + '<input class="in" id="as_n" value="' + esc(A.name || '') + '" autocomplete="off">' +
            '<div class="grid2"><div>' + lbl('Date of birth') + inp('as_d', A.dob || '', '', 'date') + '</div><div>' + lbl('Birth time (optional)') + inp('as_t', A.tob || '', '', 'time') + '</div></div>' +
            lbl('Place of birth') + '<input class="in" id="as_p" value="' + esc(A.place || '') + '" placeholder="e.g. Gorkha, Nepal" autocomplete="off">' +
            '<button class="btn full" id="as_go" style="margin-top:10px">🪔 Read it for me</button>' + '<button class="btn ghost full" id="as_deep" style="margin-top:8px">🔭 Go deeper: my real chart, best days & dasha</button>' + (A.dob ? astroCard(A, B.why === 'inv' ? (B.t === 'prop' || B.t === 'land' ? 'prop' : B.t === 'gold' ? 'gold' : 'other') : B.t) : '')
            : '<p class="sub">If you believe in astrology, I can give you a tentative reading from your date of birth, name and place of birth: good days, time, colours and Vastu pointers (Hindu / Vedic tradition).</p><div class="grid2"><button class="btn sm" id="as_y">🪔 Yes, read it</button><button class="btn ghost sm" id="as_no">No thanks</button></div>') + '</div>';
        return h;
      },
      bind: function (o, api) {
        var keep = function () { var n = $(o, '#by_n'); if (n) B.n = n.value.trim(); ['p', 'd', 'r', 'y', 'i', 'c'].forEach(function (x) { var e = $(o, '#by_' + x); if (e) B[x] = num(e.value) }) };
        [].forEach.call(o.querySelectorAll('[data-bw]'), function (b) { b.onclick = function () { keep(); B.why = b.getAttribute('data-bw'); B.t = ''; B.done = 0; k.save(); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-bt]'), function (b) { b.onclick = function () { keep(); B.t = b.getAttribute('data-bt'); delete B.c; B.done = 0; k.save(); api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-bl]'), function (b) { b.onclick = function () { keep(); B.loan = +b.getAttribute('data-bl'); B.done = 0; k.save(); api.redraw() } });
        var g = $(o, '#by_go'); if (g) g.onclick = function () { keep(); if (!B.p) { toast('Put the price first'); return } if (!B.t) B.t = B.why === 'inv' ? 'other' : 'other'; B.done = 1; k.save(); api.redraw(); setTimeout(function () { var s = o.querySelector('.msb'); if (s) s.scrollTop = s.scrollHeight * 0.45 }, 50) };
        var ad = $(o, '#by_add'); if (ad) ad.onclick = function () {
          D.port = D.port || { assets: [], debts: [], snaps: [] }; var P = D.port, now = td(), nm = B.n || (BUYT[B.t] ? BUYT[B.t][1] : 'New asset');
          var cat = B.why === 'inv' ? (B.t || 'other') : B.why === 'biz' ? 'biz' : ((BUYT[B.t] || BUYT.other)[4] || '');
          if (cat) P.assets.push({ n: nm, cat: cat, v: +B.p, paid: +B.p, r: 0, at: now });
          if (B.loan) { var lp = Math.max(0, +B.p - (+B.d || 0)); if (lp) P.debts.push({ n: 'Loan: ' + nm, cat: B.t === 'car' ? 'car' : B.t === 'prop' ? 'mort' : 'loan', bal: lp, base: lp, rate: +B.r || 0, pay: Math.round(emi(lp, +B.r, +B.y)), at: now }) }
          k.save(); toast('✅ Added to your Portfolio' + (B.loan ? ' with the loan' : '')); api.redraw() };
        var dp = $(o, '#as_deep'); if (dp) dp.onclick = function () { A.name = $(o, '#as_n').value.trim() || A.name; A.dob = $(o, '#as_d').value || A.dob; A.tob = $(o, '#as_t').value || A.tob; A.place = $(o, '#as_p').value.trim() || A.place; k.save(); o.remove(); astroDeep(B.why === 'inv' ? (B.t === 'prop' || B.t === 'land' ? 'prop' : B.t === 'gold' ? 'gold' : 'other') : B.t === 'car' ? 'car' : B.t === 'gold' || B.t === 'watch' ? 'gold' : 'other') };
        var ay = $(o, '#as_y'); if (ay) ay.onclick = function () { A.ask = 1; k.save(); api.redraw() };
        var an = $(o, '#as_no'); if (an) an.onclick = function () { A.ask = 0; toast('No problem 🙏'); };
        var ag = $(o, '#as_go'); if (ag) ag.onclick = function () { A.name = $(o, '#as_n').value.trim(); A.dob = $(o, '#as_d').value; A.tob = $(o, '#as_t').value; A.place = $(o, '#as_p').value.trim(); if (!A.dob) { toast('Add your date of birth'); return } k.save(); api.redraw(); setTimeout(function () { var s = o.querySelector('.msb'); if (s) s.scrollTop = s.scrollHeight }, 60) };
      }
    });
  }

  // ======== 9 · gratuity ========
  function gratCalc(G) { if (!G || !G.st || !G.b) return null; var y = (new Date(td()) - new Date(G.st)) / (365.25 * 864e5); if (y < 1) return { y: y, v: 0, d: 0 };
    var days = Math.min(y, 5) * 21 + Math.max(0, y - 5) * 30, v = G.b / 30 * days; return { y: y, d: days, v: Math.min(v, G.b * 24) } }
  function gratuity() {
    sheet('🧾 End-of-service gratuity', {
      html: function () { var G = M.grat || {}, r = gratCalc(G);
        return '<p class="sub">UAE private sector (Federal Decree-Law 33 of 2021): after 1 year, 21 days\' <b>basic</b> salary per year for the first 5 years, 30 days per year after that, up to 2 years\' pay in total.</p>' +
          lbl('Start date with this employer') + inp('gr_s', G.st || '', '', 'date') + lbl('Basic monthly salary (not total)') + inp('gr_b', G.b || '', 'e.g. 6000') + '<button class="btn full" id="gr_c" style="margin-top:8px">Work it out</button>' +
          (r ? '<div class="stat" style="margin-top:12px;text-align:center"><small>Earned so far (' + r.y.toFixed(1) + ' years)</small><b style="display:block;font-size:24px;color:#3ce6d2">' + f(r.v) + '</b>' + (r.y < 1 ? '<small>You qualify after your first year</small>' : '<small>' + Math.round(r.d) + ' days of basic pay</small>') + '</div>' +
            (r.v ? '<button class="btn ghost full" id="gr_nw" style="margin-top:8px">' + (assets().some(function (x) { return x.mtag === 'grat' }) ? '🔄 Update it in my net worth' : '➕ Count it in my net worth') + '</button>' : '') : '') +
          '<p class="sub" style="font-size:12px;margin-top:8px">An estimate only. Free zones, government jobs, resignation terms and unpaid leave can change it. Not legal advice.</p>' },
      bind: function (o, api) {
        $(o, '#gr_c').onclick = function () { M.grat = { st: $(o, '#gr_s').value, b: num($(o, '#gr_b').value) }; var r = gratCalc(M.grat); if (r && assets().some(function (x) { return x.mtag === 'grat' })) upsertAsset('grat', { n: 'End-of-service gratuity', v: Math.round(r.v), cat: 'ret', r: 0 }); k.save(); api.redraw() };
        var b = $(o, '#gr_nw'); if (b) b.onclick = function () { var r = gratCalc(M.grat); upsertAsset('grat', { n: 'End-of-service gratuity', v: Math.round(r.v), cat: 'ret', r: 0 }); k.save(); toast('✅ Added to your net worth'); api.redraw() };
      }
    });
  }

  // ======== 10 · home currency view ========
  function multi() {
    var hc = homeCur(), base = CUR();
    sheet('🌍 My money in ' + hc, {
      html: function () { return lbl('Show my numbers also in') + curSel('mc_h', hc) + '<div id="mc_o" style="margin-top:10px"><p class="sub">Getting today\'s rate…</p></div>' +
        '<label class="row" style="gap:8px;margin-top:10px;font-size:13px"><input type="checkbox" id="mc_d"' + (M.showHome ? ' checked' : '') + '> Show it on my Money dashboard too</label>' },
      bind: function (o, api) {
        $(o, '#mc_h').onchange = function () { M.homeCur = hc = this.value; k.save(); api.redraw() };
        $(o, '#mc_d').onchange = function () { M.showHome = this.checked; k.save() };
        rate(base, hc, function (r) { var x = $(o, '#mc_o'); if (!x) return; if (!r) { x.innerHTML = '<p class="sub">Could not get the rate right now.</p>'; return }
          var mt = month(), L = [['💵 Income a month', mt.i], ['🧾 Spent + debts', mt.e + mt.d], ['💰 Left over', mt.i - mt.e - mt.d], ['📈 Net worth', netWorth()], ['🏦 Savings', liquid()]];
          x.innerHTML = '<p class="sub">1 ' + base + ' = ' + r.toFixed(r < 1 ? 4 : 2) + ' ' + hc + ' (today)</p>' + L.map(function (l) { return '<div class="pt-row"><span>' + l[0] + '</span><b>' + kf(l[1]) + ' <small class="sub">' + base + '</small><br><span style="color:#ffd23f">' + Math.round(l[1] * r).toLocaleString('en-US') + ' ' + hc + '</span></b></div>' }).join('') });
      }
    });
  }

  // ======== 11 · sinking funds ========
  function pots() {
    var SUG = [['✈️', 'Flight home'], ['🌙', 'Eid / festivals'], ['🎒', 'School fees'], ['🚗', 'Car renewal & insurance'], ['🏠', 'Next rent cheque'], ['🎁', 'Gifts'], ['🩺', 'Medical']];
    sheet('🫙 Savings pots', {
      html: function () { return '<p class="sub">Small pots for big known costs, so they never surprise you. Pots are part of your savings (' + f(liquid()) + '), marked for a purpose: ' + f(Math.max(0, liquid() - potsTotal())) + ' is still free.</p>' + M.pots.map(function (p, i) { var ml = p.by ? Math.max(1, Math.ceil(daysTo(p.by) / 30)) : 0, need = Math.max(0, p.t - (p.s || 0)), pc = p.t ? (p.s || 0) / p.t * 100 : 0;
          return '<div class="stat" style="margin:8px 0"><div class="row" style="justify-content:space-between"><b>' + esc(p.n) + '</b><button class="x" data-px="' + i + '">✕</button></div>' + bar(pc, pc >= 100 ? '#3ce6d2' : '#ffd23f') +
            '<small>' + kf(p.s || 0) + ' of ' + kf(p.t) + (p.by ? ' · by ' + nice(p.by) : '') + (need && ml ? ' · put in <b style="color:#ffd23f">' + kf(need / ml) + '/month</b>' : pc >= 100 ? ' · ✅ ready' : '') + '</small>' +
            '<div class="row" style="gap:6px;margin-top:6px"><input class="in" style="margin:0" type="number" placeholder="Amount" data-pa="' + i + '"><button class="btn sm" data-pin="' + i + '">＋ Add</button><button class="btn ghost sm" data-pout="' + i + '">− Use</button></div></div>' }).join('') +
        '<div class="lbl" style="margin-top:12px">New pot</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">' + SUG.map(function (s) { return '<button class="btn ghost sm" data-ps="' + esc(s[0] + ' ' + s[1]) + '">' + s[0] + ' ' + esc(s[1]) + '</button>' }).join('') + '</div>' +
        inp('po_n', '', 'Name', 'text') + '<div class="grid2">' + inp('po_t', '', 'Target') + inp('po_by', '', '', 'date') + '</div><button class="btn full" id="po_s" style="margin-top:8px">＋ Create pot</button>' },
      bind: function (o, api) {
        [].forEach.call(o.querySelectorAll('[data-ps]'), function (b) { b.onclick = function () { $(o, '#po_n').value = b.getAttribute('data-ps'); $(o, '#po_t').focus() } });
        $(o, '#po_s').onclick = function () { var n = $(o, '#po_n').value.trim(), t = num($(o, '#po_t').value); if (!n || !t) return; M.pots.push({ n: n.slice(0, 40), t: t, s: 0, by: $(o, '#po_by').value || '' }); k.save(); api.redraw() };
        var mv = function (i, sg) { var x = o.querySelector('[data-pa="' + i + '"]'), a = num(x.value); if (!a) return; var p = M.pots[i]; var b0 = p.s || 0; p.s = Math.max(0, b0 + sg * a); k.save(); if (window.FX && b0 < p.t && p.s >= p.t) FX.win('Pot full! 🫙', p.n); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-pin]'), function (b) { b.onclick = function () { mv(+b.getAttribute('data-pin'), 1) } });
        [].forEach.call(o.querySelectorAll('[data-pout]'), function (b) { b.onclick = function () { mv(+b.getAttribute('data-pout'), -1) } });
        [].forEach.call(o.querySelectorAll('[data-px]'), function (b) { b.onclick = function () { M.pots.splice(+b.getAttribute('data-px'), 1); k.save(); api.redraw() } });
      }
    });
  }

  // ======== 12 · emergency fund ========
  function emerg() {
    // Rainy-day fund (Sam, 12 Dec 2026): set the target as months OR your own amount, and see where the money saved from
    // your payday / commission split sits (Money › saved), with edit, delete and add
    var src = function (x) { var t = String(x.src || ''); return t.indexOf('c_') === 0 ? '💼 Commission split' : t.indexOf('p_') === 0 ? '💸 Payday split' : t.indexOf('b_') === 0 ? '🎁 Extra income split' : '✋ ' + (x.n ? esc(x.n) : 'Added by me') };
    sheet('🛟 Rainy-day fund', {
      html: function () { var mt = month(), need = ((M.exp || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) || mt.e) + mt.d, pt = potsTotal(),   // a month of your planned costs + debt repayments (same base as the Future rainy-day bar)
        have = Math.max(0, liquid() - pt), goal = +M.efGoal || 6, own = +M.efAmt || 0, T = own || need * goal, mo = need ? have / need : 0, pc = T ? have / T * 100 : 0, sv = M.saved || [], svT = sv.reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
        return '<p class="sub">Money you can reach in a day if you lose your job or get sick. Aim for 3–6 months of what you spend.</p>' +
          '<div class="stat" style="text-align:center"><b style="font-size:30px;color:' + (pc >= 100 ? '#3ce6d2' : mo >= 3 ? '#ffd23f' : '#ff9f43') + '">' + f(have) + '</b><small style="display:block">saved of ' + f(T) + ' target' + (need ? ' · ' + mo.toFixed(1) + ' months covered' : '') + '</small></div>' + bar(pc, pc >= 100 ? '#3ce6d2' : '#ffd23f') +
          (pt ? '<p class="sub" style="font-size:12px">' + f(pt) + ' is set aside in savings pots for planned costs, so it is not counted here.</p>' : '') + (need ? row('You spend a month', f(need)) : '') + (T > have ? row('Still to build', f(T - have), '#ff9f43') : '<p style="color:#3ce6d2">✅ Fully built. Keep it safe and separate.</p>') +
          lbl('My target') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + [3, 4, 6, 9, 12].map(function (n) { return '<button class="btn ' + (!own && goal === n ? '' : 'ghost ') + 'sm" data-g="' + n + '" style="flex:1">' + n + ' months</button>' }).join('') + '</div>' +
          lbl('Or my own target amount') + '<div style="display:flex;gap:6px">' + inp('ef_amt', own || '', 'e.g. 60000') + '<button class="btn sm" id="ef_set" style="flex:none">Save</button></div>' +
          (T > have && (mt.i - need) > 0 ? '<p class="sub" style="margin-top:8px">Putting half your left-over (' + f((mt.i - need) / 2) + ') in each month, you get there in about <b>' + Math.ceil((T - have) / ((mt.i - need) / 2)) + ' months</b>.</p>' : '') +
          '<div class="lbl" style="margin-top:16px">🏦 Where my saved money is</div><p class="sub" style="font-size:12px">The Savings % of your payday and commission split lands here, in your rainy-day fund. Your bank and cash in Portfolio count too: the bigger of the two is used, so nothing is counted twice.</p>' +
          row('Saved from my splits and added', f(svT)) +
          sv.map(function (x, i) { return { x: x, i: i } }).slice(-12).reverse().map(function (r) { return '<div class="li" style="align-items:center"><span class="tx">' + src(r.x) + '<br><small class="sub">' + esc(r.x.m || '') + '</small></span><input class="in" type="number" data-sva="' + r.i + '" value="' + (+r.x.amt || 0) + '" style="max-width:110px;margin:0"><button class="x" data-svx="' + r.i + '" aria-label="Remove">✕</button></div>' }).join('') +
          '<button class="btn ghost full sm" id="sv_add" style="margin-top:6px">💰 I saved: add it (with proof)</button>' },
      bind: function (o, api) {
        [].forEach.call(o.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { M.efGoal = +b.getAttribute('data-g'); M.efAmt = 0; k.save(); api.redraw() } });
        $(o, '#ef_set').onclick = function () { M.efAmt = Math.max(0, num($(o, '#ef_amt').value)); k.save(); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-sva]'), function (e) { e.onchange = function () { var x = M.saved[+e.getAttribute('data-sva')]; if (x) { x.amt = Math.max(0, num(e.value)); k.save(); api.redraw() } } });
        [].forEach.call(o.querySelectorAll('[data-svx]'), function (b) { b.onclick = function () { M.saved.splice(+b.getAttribute('data-svx'), 1); k.save(); api.redraw() } });
        $(o, '#sv_add').onclick = function () { if (window.PLSAVE) PLSAVE(D, k.save, function () { api.redraw() }) };
      }
    });
  }

  // ======== 13 · 30-day challenge ========
  function challenge() {
    sheet('🔥 30-day saving challenge', {
      html: function () { var C = M.chal;
        if (!C) return '<p class="sub">Save a small amount every day for 30 days. Tick it each day. Miss a day? Just keep going.</p><div class="grid2">' + [5, 10, 20, 50].map(function (a) { return '<button class="btn ghost" data-a="' + a + '">' + CUR() + ' ' + a + '/day<br><small>= ' + a * 30 + '</small></button>' }).join('') + '</div>' + lbl('Or my own amount a day') + inp('ch_o', '', 'e.g. 15') + '<button class="btn full" id="ch_go" style="margin-top:8px">Start</button>';
        var dn = Object.keys(C.log).length, st = 0;
        var cells = ''; for (var j = 0; j < 30; j++) { var dd = new Date(C.st + 'T12:00:00'); dd.setDate(dd.getDate() + j); var ds = dd.toISOString().slice(0, 10), on = !!C.log[ds], fut = ds > td();
          cells += '<button data-d="' + ds + '" ' + (fut ? 'disabled ' : '') + 'style="aspect-ratio:1;border-radius:50%;border:2px solid ' + (on ? '#3ce6d2' : ds === td() ? '#ffd23f' : 'rgba(255,255,255,.15)') + ';background:' + (on ? '#3ce6d2' : 'transparent') + ';color:' + (on ? '#04101f' : '#9fb3d1') + ';font-weight:800;font-size:12px;opacity:' + (fut ? .4 : 1) + '">' + (j + 1) + '</button>' }
        for (var q = 0; q < 30; q++) { var d2 = new Date(td() + 'T12:00:00'); d2.setDate(d2.getDate() - q); if (C.log[d2.toISOString().slice(0, 10)]) st++; else if (q) break }
        return '<div class="grid2"><div class="stat"><b style="color:#3ce6d2">' + kf(dn * C.a) + '</b><small>saved of ' + kf(30 * C.a) + '</small></div><div class="stat"><b>🔥 ' + st + '</b><small>day streak · ' + dn + '/30</small></div></div>' +
          '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:12px">' + cells + '</div>' + (C.log[td()] ? '<p style="color:#3ce6d2;text-align:center;margin-top:10px">✅ Done today</p>' : '<button class="btn full" id="ch_t" style="margin-top:12px">💪 I saved ' + f(C.a) + ' today</button>') +
          '<button class="btn ghost sm" id="ch_x" style="margin-top:10px">Start over</button>' },
      bind: function (o, api) {
        [].forEach.call(o.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { M.chal = { st: td(), a: +b.getAttribute('data-a'), log: {} }; k.save(); api.redraw() } });
        var g = $(o, '#ch_go'); if (g) g.onclick = function () { var a = num($(o, '#ch_o').value); if (!a) return; M.chal = { st: td(), a: a, log: {} }; k.save(); api.redraw() };
        var tick = function (ds) { var C = M.chal; if (C.log[ds]) delete C.log[ds]; else C.log[ds] = 1; k.save(); if (Object.keys(C.log).length === 30 && window.FX) FX.win('30-day challenge done! 🔥', f(30 * C.a) + ' saved'); api.redraw() };
        var t = $(o, '#ch_t'); if (t) t.onclick = function () { tick(td()) };
        [].forEach.call(o.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { tick(b.getAttribute('data-d')) } });
        var x = $(o, '#ch_x'); if (x) x.onclick = function () { if (confirm('Start the challenge again?')) { delete M.chal; k.save(); api.redraw() } };
      }
    });
  }

  // ======== 14 · monthly report ========
  function lastYm() { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) }
  function reportData(ym) {
    var A = (M.auto || {})[ym] || {}, i = +A.i || 0, o = (+A.e || 0) + (+A.d || 0), sp = spent(ym), by = {};
    M.tx.forEach(function (t) { if (ymOf(t.d) === ym) by[t.c] = (by[t.c] || 0) + (+t.v || 0) });
    var top = Object.keys(by).sort(function (a, b) { return by[b] - by[a] })[0];
    var sn = (D.port && D.port.snaps) || [], inM = sn.filter(function (s) { return ymOf(s.d) === ym }), ch = inM.length > 1 ? (inM[inM.length - 1].a - inM[inM.length - 1].b) - (inM[0].a - inM[0].b) : null;
    var kept = cats().filter(function (c) { var b = budOf(c); return b && by[c] != null && by[c] <= b }).length, tracked = cats().filter(function (c) { return budOf(c) && by[c] != null }).length;
    return { ym: ym, i: i, o: sp > o ? sp + (+A.d || 0) : o, rate: i ? Math.round((i - Math.max(o, sp)) / i * 100) : 0, top: top, topv: top ? by[top] : 0, ch: ch, kept: kept, tracked: tracked, rem: M.rem.filter(function (x) { return ymOf(x.d) === ym }).reduce(function (s, x) { return s + (+x.v || 0) }, 0) };
  }
  function report() {
    var ym = lastYm();
    sheet('📊 Monthly money report', {
      html: function () { var r = reportData(ym), name = new Date(ym + '-15T12:00:00').toLocaleString('en-US', { month: 'long', year: 'numeric' });
        if (!r.i && !r.o) return '<p class="sub">Your first report appears on the 1st of next month, once a full month is recorded.</p>';
        var lines = ['💵 Income: ' + f(r.i), '🧾 Spent + debts: ' + f(r.o), '💰 Saved: ' + r.rate + '% of income ' + (r.rate >= 20 ? '🏆' : r.rate >= 10 ? '👍' : '💪'), r.top ? '📌 Biggest spend: ' + r.top + ' (' + f(r.topv) + ')' : '', r.tracked ? '🧮 Budgets kept: ' + r.kept + ' of ' + r.tracked : '', r.rem ? '👨‍👩‍👧 Sent home: ' + f(r.rem) : '', r.ch != null ? '📈 Net worth ' + (r.ch >= 0 ? 'up ' : 'down ') + f(Math.abs(r.ch)) : ''].filter(Boolean);
        M.repSeen = ym; k.save();
        return '<div class="h2" style="font-size:18px">' + name + '</div>' + lines.map(function (l) { return '<div class="pt-row"><span>' + esc(l) + '</span></div>' }).join('') +
          '<p class="sub" style="margin-top:10px">' + (r.rate >= 20 ? 'Great month. Keep the same plan.' : r.rate >= 10 ? 'Good. Try to cut ' + (r.top || 'your biggest spend') + ' by 10% next month.' : 'Tight month. Set a budget for ' + (r.top || 'your biggest spend') + ' and use the ＋ Spend button daily.') + '</p>' +
          '<div class="grid2" style="margin-top:10px"><button class="btn" id="rp_sh">📤 Share my month</button><button class="btn ghost" id="rp_wa">💬 WhatsApp</button></div><p class="sub" style="font-size:11.5px;margin-top:6px">Sharing shows your savings rate only, never your amounts.</p>' },
      bind: function (o) {
        var r = reportData(ym), name = new Date(ym + '-15T12:00:00').toLocaleString('en-US', { month: 'long' }), txt = 'I saved ' + r.rate + '% of my income in ' + name + ' with my Wealth Path Planner 💰 Plan your money free: https://planner.samsuryarealty.com';
        var s = $(o, '#rp_sh'); if (s) s.onclick = function () { if (navigator.share) navigator.share({ text: txt }).catch(function () {}); else { try { navigator.clipboard.writeText(txt); toast('Copied') } catch (e) {} } };
        var w = $(o, '#rp_wa'); if (w) w.onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank') };
      }
    });
  }

  // ======== 14b · money flow: where the month's money came from and where it went (Sam, 18 Dec 2026: "like Monarch") ========
  function flowData(ym) {
    var cur = ym === td().slice(0, 7), A = cur ? (k.LG ? k.LG.cur : {}) : ((M.auto || {})[ym] || {}), by = {}, sp = 0;
    M.tx.forEach(function (t) { if (ymOf(t.d) !== ym || t.tr) return; var c = t.c || 'Other'; by[c] = (by[c] || 0) + (+t.v || 0); sp += +t.v || 0 });
    var S = [['💵 Salary & main income', +A.i || 0], ['🤝 Commission', +A.c || 0], ['🏠 Passive income', +A.p || 0]].filter(function (x) { return x[1] > 0 });
    var U = Object.keys(by).map(function (c) { return [c, by[c], 'sp'] }).sort(function (a, b) { return b[1] - a[1] });
    if (U.length > 6) { var rest = U.slice(5).reduce(function (s2, x) { return s2 + x[1] }, 0); U = U.slice(0, 5).concat([['Other spending', rest, 'sp']]) }
    var pl = +A.e || 0; if (pl > sp + 1) U.push(['Planned expenses not logged', pl - sp, 'sp']);
    var dbt = +A.d || 0; if (dbt > 0) U.push(['💳 Debt payments', dbt, 'debt']);
    var rem = M.rem.filter(function (x) { return ymOf(x.d) === ym }).reduce(function (s2, x) { return s2 + (+x.v || 0) }, 0); if (rem > 0) U.push(['👨‍👩‍👧 Sent home', rem, 'home']);
    var tin = S.reduce(function (s2, x) { return s2 + x[1] }, 0), tout = U.reduce(function (s2, x) { return s2 + x[1] }, 0);
    if (tin > tout + 1) U.push(['💰 Saved / left over', tin - tout, 'save']); else if (tout > tin + 1) S.push(['🏦 From savings', tout - tin]);
    return { S: S, U: U, tin: tin, tout: tout, total: Math.max(tin, tout) };
  }
  function flowSvg(F) {
    var W = 360, pad = 6, MIN = 30, tot = F.total || 1;
    var colU = function (u, i) { return u[2] === 'save' ? '#3ce6a0' : u[2] === 'debt' ? '#ff5d7a' : u[2] === 'home' ? '#b48cff' : ['#4d9fff', '#3ccfe6', '#7aa7ff', '#5fd0ff', '#8fb8ff', '#6fa0d8', '#9ab0c8'][i % 7] };
    // bar heights follow the money; each row keeps at least MIN px so its two-line label never overlaps the next
    var sc = 220 / tot;
    var place = function (L) { var y = 8; return L.map(function (x) { var h = Math.max(3, x[1] * sc), slot = Math.max(h, MIN), r = { y: y + (slot - h) / 2, h: h, v: x[1], n: x[0], k: x[2], cy: y + slot / 2 }; y += slot + pad; return r }) };
    var PS = place(F.S), PU = place(F.U), H = Math.max.apply(null, PS.concat(PU).map(function (n) { return n.cy + Math.max(n.h, MIN) / 2 })) + 8, x1 = 92, x2 = 222, nw = 9, paths = '';
    var sOff = PS.map(function (n) { return n.y }), uOff = PU.map(function (n) { return n.y });
    PS.forEach(function (sN, i) { PU.forEach(function (uN, j) { var share = sN.v / tot * uN.v, hs = sN.h * (uN.v / tot), hu = uN.h * (sN.v / tot); if (share <= 0) return;
      var a0 = sOff[i], a1 = a0 + hs, b0 = uOff[j], b1 = b0 + hu, mx = (x1 + nw + x2) / 2; sOff[i] = a1; uOff[j] = b1;
      paths += '<path d="M' + (x1 + nw) + ' ' + a0.toFixed(1) + ' C' + mx + ' ' + a0.toFixed(1) + ' ' + mx + ' ' + b0.toFixed(1) + ' ' + x2 + ' ' + b0.toFixed(1) + ' L' + x2 + ' ' + b1.toFixed(1) + ' C' + mx + ' ' + b1.toFixed(1) + ' ' + mx + ' ' + a1.toFixed(1) + ' ' + (x1 + nw) + ' ' + a1.toFixed(1) + ' Z" fill="' + colU(PU[j], j) + '" fill-opacity=".32"><title>' + esc(sN.n.replace(/^\S+\s/, '') + ' → ' + uN.n.replace(/^\S+\s/, '') + ': ' + f(share)) + '</title></path>' }) });
    var cut = function (t, n) { t = String(t).replace(/^[^\w\u0600-\u06ff]+\s*/, ''); return t.length > n ? t.slice(0, n - 1) + '…' : t };
    var lab = function (n, x, anchor, len) { return '<text x="' + x + '" y="' + (n.cy - 2).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" fill="#fff" font-weight="700">' + esc(cut(n.n, len)) + '</text><text x="' + x + '" y="' + (n.cy + 12).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11.5" fill="#ffd23f">' + esc(kf(n.v)) + '</text>' };
    var nodes = PS.map(function (n) { return '<rect x="' + x1 + '" y="' + n.y.toFixed(1) + '" width="' + nw + '" height="' + n.h.toFixed(1) + '" rx="2" fill="#ffd23f"/>' + lab(n, x1 - 5, 'end', 13) }).join('') +
      PU.map(function (n, j) { return '<rect x="' + x2 + '" y="' + n.y.toFixed(1) + '" width="' + nw + '" height="' + n.h.toFixed(1) + '" rx="2" fill="' + colU(F.U[j], j) + '"/>' + lab(n, x2 + nw + 5, 'start', 17) }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + Math.round(H) + '" role="img" aria-label="Money flow for the month" style="width:100%;height:auto;display:block;margin:8px 0">' + paths + nodes + '</svg>';
  }
  function flow() {
    var ym = td().slice(0, 7);
    sheet('🌊 Money flow', {
      html: function () {
        var F = flowData(ym), name = new Date(ym + '-15T12:00:00').toLocaleString('en-US', { month: 'long', year: 'numeric' }), months = [];
        for (var i = 0; i < 6; i++) months.push(mAdd(td().slice(0, 7) + '-15', -i).slice(0, 7));
        var sel = '<select class="sel in" id="fl_m" style="margin:4px 0 8px">' + months.map(function (m) { return '<option value="' + m + '"' + (m === ym ? ' selected' : '') + '>' + new Date(m + '-15T12:00:00').toLocaleString('en-US', { month: 'long', year: 'numeric' }) + '</option>' }).join('') + '</select>';
        if (!F.tin && !F.tout) return sel + '<p class="sub">Nothing recorded for ' + name + ' yet. Add your income and spends and the flow appears here.</p>';
        var sv = F.U.filter(function (u) { return u[2] === 'save' })[0], fs = F.S.filter(function (x) { return /From savings/.test(x[0]) })[0];
        return sel + '<p class="sub">Where your money came from (left) and where it went (right) in ' + name + '.</p>' + flowSvg(F) +
          '<div class="grid2"><div class="stat"><b style="color:#ffd23f">' + kf(F.tin) + '</b><small>came in</small></div><div class="stat"><b style="color:#4d9fff">' + kf(F.tout) + '</b><small>went out</small></div></div>' +
          '<p class="sub" style="margin-top:10px">' + (sv ? '💰 You kept <b style="color:#3ce6a0">' + Math.round(sv[1] / (F.tin || 1) * 100) + '%</b> of what came in.' : fs ? '⚠️ You spent ' + f(fs[1]) + ' more than came in: it came from savings.' : 'Everything that came in went out.') + '</p>' +
          '<p class="sub" style="font-size:11.5px">Hover or long-press a band to see the amount. Transfers between your own accounts are left out.</p>';
      },
      bind: function (o, api) { var m = $(o, '#fl_m'); if (m) m.onchange = function () { ym = this.value; api.redraw() } }
    });
  }

  // ======== 14c · 👫 household: share the money view with a partner (Sam, 18 Dec 2026: "like Monarch") ========
  // Each phone sends only what its owner ticks below; either partner can stop and both summaries are deleted at once.
  function hhApi(body, cb) { var t = k && k.S && k.S.t; if (!t) return cb({ ok: false, err: 'login' }); body.t = t;
    fetch('/api/pl/hh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json() }).then(function (j) { cb(j || { ok: false }) }).catch(function () { cb({ ok: false, err: 'net' }) }) }
  function hhSh() { M.hh = M.hh || {}; if (!M.hh.sh) M.hh.sh = { sp: 1, bills: 1, nw: 0 }; return M.hh.sh }
  function hhSnap() {
    var sh = hhSh(), ym = td().slice(0, 7), lm = mAdd(ym + '-15', -1).slice(0, 7), by = {}, byl = {}, o = { cur: CUR(), ym: ym, at: new Date().toISOString() };
    if (sh.sp) { M.tx.forEach(function (t) { if (t.tr) return; var m = ymOf(t.d), c = t.c || 'Other'; if (m === ym) by[c] = Math.round(((by[c] || 0) + (+t.v || 0)) * 100) / 100; else if (m === lm) byl[c] = Math.round(((byl[c] || 0) + (+t.v || 0)) * 100) / 100 });
      o.sp = by; o.spl = byl; o.inc = Math.round(month().i); var bu = {}; cats().forEach(function (c) { var v = budOf(c); if (v) bu[c] = Math.round(v) }); o.bud = bu }
    if (sh.bills) { var lim = td(45); o.bills = M.bills.map(function (b) { return { n: String(b.n).slice(0, 40), v: +b.v || 0, d: nextDue(b) } }).filter(function (x) { return x.d <= lim }).sort(function (x, y) { return x.d < y.d ? -1 : 1 }).slice(0, 30);
      o.subsM = Math.round(M.subs.reduce(function (a, x) { return a + (+x.v || 0) / (x.y ? 12 : 1) }, 0)) }
    if (sh.nw) { var A = assets().reduce(function (a, x) { return a + (+x.v || 0) * (function (x) { var s0 = +x.own; return s0 > 0 && s0 < 100 ? s0 / 100 : 1 })(x) }, 0), Dt = debts().reduce(function (a, d) { return a + d.bal }, 0); o.nw = { a: Math.round(A), d: Math.round(Dt) } }
    return o }
  function hhPush(cb) { hhApi({ act: 'snap', snap: hhSnap() }, function (j) { if (j.ok) { M.hh.sent = Date.now(); try { k.save() } catch (e) {} } cb && cb(j) }) }
  function house() {
    var st = { load: 1 }, P = null, R = 1, code = '', peek = null, err = '';
    var load = function (api, push) {
      var go2 = function () { hhApi({ act: 'mine' }, function (j) { st.load = 0; if (!j.ok) { err = j.err === 'login' ? 'login' : 'net'; api.redraw(); return } err = ''; st.hh = j.hh;
        M.hh = M.hh || {}; M.hh.on = !!(j.hh && j.hh.on); M.hh.pn = j.hh && j.hh.pn || ''; k.save();
        P = j.hh && j.hh.partner && j.hh.partner.snap || null; R = 1;
        if (P && P.cur && P.cur !== CUR()) rate(P.cur, CUR(), function (r) { R = r || 1; api.redraw() }); else api.redraw() }) };
      if (push && M.hh && M.hh.on) hhPush(go2); else go2() };
    var api0 = sheet('👫 Household', {
      html: function () {
        if (st.load) return '<p class="sub">Loading…</p>';
        if (err === 'login') return '<p class="sub">Sign in to your Planner account to share with a partner.</p>';
        if (err) return '<p class="sub">No connection. Try again in a moment.</p><button class="btn full" data-rl>↻ Try again</button>';
        var hh = st.hh, sh = hhSh();
        var what = '<div class="stat" style="text-align:left;margin-top:10px"><b>What I share</b>' +
          [['sp', '🧾 Spending by category, income and budgets'], ['bills', '🗓️ Bills due in the next 45 days'], ['nw', '📈 My net worth (assets and debts totals)']].map(function (z) { return '<label class="row" style="gap:8px;margin-top:6px;font-size:13.5px"><input type="checkbox" data-sh="' + z[0] + '"' + (sh[z[0]] ? ' checked' : '') + '> ' + z[1] + '</label>' }).join('') +
          '<p class="sub" style="font-size:11.5px;margin:6px 0 0">Never shared: single payments, bank messages, account names, documents or photos.</p></div>';
        if (!hh) {
          return '<p class="sub">See your money together, like one household: what each of you spent this month, your bills, and (if you both choose) your net worth. Each of you decides what to share, and either of you can stop any time.</p>' + what +
            '<button class="btn full" data-inv style="margin-top:12px">📤 Invite my partner</button>' +
            '<div class="lbl" style="margin-top:14px">Got a code from your partner?</div><div class="grid2">' + inp('hh_c', code, 'ABCD-1234', 'text') + '<button class="btn ghost" data-pk>Check code</button></div>' +
            (peek ? '<div class="stat" style="text-align:left;margin-top:8px"><b>' + esc(peek) + '</b> invited you.<p class="sub" style="margin:4px 0 8px">You will see what they share, and they will see what you tick above.</p><button class="btn full" data-jn>✅ Accept and share</button></div>' : '') +
            (err === 'nf' ? '<p class="sub" style="color:#ff9f43">That code wasn\'t found, or was already used.</p>' : '');
        }
        if (!hh.on) return '<p class="sub">Send this code to your partner. They open Money › Household in their Planner and enter it.</p>' +
          '<div class="stat" style="font-size:26px;letter-spacing:2px;color:#ffd23f;font-weight:800">' + esc(hh.code || '') + '</div>' +
          '<div class="grid2" style="margin-top:10px"><button class="btn" data-shr>📤 Share code</button><button class="btn ghost" data-wa>💬 WhatsApp</button></div>' + what +
          '<button class="btn ghost full" data-lv style="margin-top:12px">Cancel the invite</button>';
        // both joined: the household view
        var me = hhSnap(), pn = esc(hh.pn || 'Partner'), cv = function (n) { return (+n || 0) * R };
        var C = {}; Object.keys(me.sp || {}).forEach(function (c) { C[c] = C[c] || [0, 0]; C[c][0] += me.sp[c] }); if (P && P.sp) Object.keys(P.sp).forEach(function (c) { C[c] = C[c] || [0, 0]; C[c][1] += cv(P.sp[c]) });
        var keys = Object.keys(C).sort(function (a, b) { return (C[b][0] + C[b][1]) - (C[a][0] + C[a][1]) }), mx = keys.length ? C[keys[0]][0] + C[keys[0]][1] : 1;
        var tMe = keys.reduce(function (a, c) { return a + C[c][0] }, 0), tP = keys.reduce(function (a, c) { return a + C[c][1] }, 0);
        var hasP = !!P, ago = hh.partner && hh.partner.at ? Math.round((Date.now() - new Date(hh.partner.at)) / 36e5) : null;
        var out = '<p class="sub">Shared with <b>' + pn + '</b>' + (hasP ? ' · their numbers updated ' + (ago < 1 ? 'just now' : ago < 48 ? ago + 'h ago' : Math.round(ago / 24) + ' days ago') : ' · waiting for their first update (they open Money in their Planner)') + '.</p>';
        out += '<div class="grid2" style="margin-top:8px"><div class="stat"><b style="color:#4d9fff">' + kf(tMe) + '</b><small>You spent</small></div><div class="stat"><b style="color:#ffd23f">' + (hasP && P.sp ? kf(tP) : '—') + '</b><small>' + pn + ' spent</small></div></div>';
        if (hasP && P.inc != null && sh.sp) out += '<div class="grid2" style="margin-top:6px"><div class="stat"><b style="color:#ffd23f">' + kf(me.inc + cv(P.inc)) + '</b><small>Income together</small></div><div class="stat"><b style="color:#3ce6a0">' + kf(me.inc + cv(P.inc) - tMe - tP) + '</b><small>Left together</small></div></div>';
        out += '<div class="lbl" style="margin-top:12px">This month by category</div><div class="row" style="gap:12px;font-size:12px;color:#9fb3d1;margin-bottom:4px"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#4d9fff;vertical-align:-1px"></i> You</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#ffd23f;vertical-align:-1px"></i> ' + pn + '</span></div>' +
          (keys.length ? keys.slice(0, 10).map(function (c) { var a = C[c][0], b2 = C[c][1]; return '<div style="margin:6px 0"><div class="row" style="justify-content:space-between;font-size:13px"><span>' + esc(c) + '</span><b>' + kf(a + b2) + '</b></div><div style="display:flex;height:8px;border-radius:6px;overflow:hidden;background:rgba(255,255,255,.06)"><i style="width:' + (a / mx * 100).toFixed(1) + '%;background:#4d9fff"></i><i style="width:' + (b2 / mx * 100).toFixed(1) + '%;background:#ffd23f"></i></div></div>' }).join('') : '<p class="sub">No spending recorded this month yet.</p>');
        var BL = (me.bills || []).map(function (x) { return { n: x.n, v: x.v, d: x.d, w: 'You' } }).concat(((P && P.bills) || []).map(function (x) { return { n: x.n, v: cv(x.v), d: x.d, w: hh.pn || 'Partner' } })).sort(function (x, y) { return x.d < y.d ? -1 : 1 });
        if (BL.length) out += '<div class="lbl" style="margin-top:12px">Bills due in the next 45 days</div>' + BL.slice(0, 14).map(function (x) { return '<div class="li"><span class="tx"><b>' + esc(x.n) + '</b> · ' + kf(x.v) + '<br><small class="sub">' + nice(x.d) + ' · ' + esc(x.w) + '</small></span></div>' }).join('');
        if (me.nw && P && P.nw) { var nw = me.nw.a - me.nw.d + cv(P.nw.a) - cv(P.nw.d); out += '<div class="stat" style="margin-top:12px"><b style="color:#3ce6a0">' + kf(nw) + '</b><small>Net worth together (you ' + kf(me.nw.a - me.nw.d) + ' · ' + pn + ' ' + kf(cv(P.nw.a) - cv(P.nw.d)) + ')</small></div>' }
        else if (sh.nw || (P && P.nw)) out += '<p class="sub" style="font-size:12px;margin-top:8px">Net worth together shows when you both tick it.</p>';
        if (P && P.cur && P.cur !== CUR()) out += '<p class="sub" style="font-size:11.5px">' + pn + '\'s amounts are in ' + esc(P.cur) + ', shown in ' + esc(CUR()) + ' at today\'s rate.</p>';
        return out + what + '<div class="grid2" style="margin-top:12px"><button class="btn" data-up>↻ Update now</button><button class="btn ghost" data-lv>Stop sharing</button></div>';
      },
      bind: function (o, api) {
        var c = $(o, '#hh_c'); if (c) c.oninput = function () { code = this.value };
        [].forEach.call(o.querySelectorAll('[data-sh]'), function (b) { b.onchange = function () { hhSh()[b.getAttribute('data-sh')] = b.checked ? 1 : 0; k.save(); if (st.hh && st.hh.on) hhPush(function () { api.redraw() }); else api.redraw() } });
        var q = function (sel, fn) { var e = $(o, sel); if (e) e.onclick = fn };
        q('[data-rl]', function () { st.load = 1; api.redraw(); load(api) });
        q('[data-inv]', function () { hhApi({ act: 'invite' }, function (j) { if (!j.ok) { toast(j.err === 'already' ? 'You already share with a partner' : 'No connection'); return } load(api) }) });
        q('[data-pk]', function () { var cd = (code || '').trim().toUpperCase(); if (!cd) return; hhApi({ act: 'peek', code: cd }, function (j) { peek = j.ok ? j.name : null; err = j.ok ? '' : 'nf'; api.redraw() }) });
        q('[data-jn]', function () { hhApi({ act: 'join', code: (code || '').trim().toUpperCase() }, function (j) { if (!j.ok) { err = j.err === 'self' ? '' : 'nf'; toast(j.err === 'self' ? 'That is your own code' : j.err === 'already' ? 'You already share with a partner' : 'Code not found'); api.redraw(); return }
          M.hh = M.hh || {}; M.hh.on = true; M.hh.pn = j.pn; k.save(); toast('👫 Now sharing with ' + j.pn); st.load = 1; api.redraw(); load(api, true) }) });
        var txt = function () { return 'Let\'s see our money together in Wealth Path Planner 👫 Open Money › Household and enter my code: ' + ((st.hh && st.hh.code) || '') + '  https://planner.samsuryarealty.com' };
        q('[data-shr]', function () { if (navigator.share) navigator.share({ text: txt() }).catch(function () {}); else { try { navigator.clipboard.writeText(txt()); toast('Copied') } catch (e) {} } });
        q('[data-wa]', function () { window.open('https://wa.me/?text=' + encodeURIComponent(txt()), '_blank') });
        q('[data-up]', function () { st.load = 1; api.redraw(); load(api, true) });
        q('[data-lv]', function () { if (!confirm(st.hh && st.hh.on ? 'Stop sharing with ' + (st.hh.pn || 'your partner') + '? Both shared summaries are deleted. Your own money stays as it is.' : 'Cancel this invite?')) return;
          hhApi({ act: 'leave' }, function (j) { if (!j.ok) { toast('No connection'); return } M.hh = { sh: hhSh() }; k.save(); toast('Sharing stopped'); P = null; st.load = 1; api.redraw(); load(api) }) });
      }
    });
    load(api0, true);
  }

  // ======== 15 · SamAI money coach (works from the member's own numbers) ========
  function coach() {
    var mode = 'menu';
    sheet('🤖 SamAI money coach', {
      html: function () { var mt = month(), out = mt.e + mt.d, left = mt.i - out, rate = mt.i ? Math.round(left / mt.i * 100) : 0;
        if (mode === 'menu') return '<p class="sub">Ask about your own money. Answers use your numbers in the Planner.</p>' + [['afford', '🏠 Can I afford it?'], ['cut', '✂️ Where can I cut?'], ['track', '🧭 Am I on track?'], ['debt', '🔓 Should I pay debt or save?'], ['target', '🎯 When do I reach my savings target?']].map(function (q) { return '<button class="btn ghost full" data-q="' + q[0] + '" style="margin-top:8px;justify-content:flex-start">' + q[1] + '</button>' }).join('');
        var back = '<button class="btn ghost sm" data-q="menu" style="margin-bottom:8px">← Questions</button>', say = function (h) { return back + '<div style="line-height:1.6;font-size:14.5px;background:rgba(255,255,255,.05);border:1px solid rgba(60,230,210,.22);border-radius:14px;padding:12px">' + h + '</div>' };
        if (!mt.i) return say('Add your income first (Money → ✏️ Redo quick setup), then ask me again.');
        if (mode === 'afford') return back + lbl('Price of what you want') + inp('co_p', M.coP || '', 'e.g. 800000') + lbl('Upfront you need (%)') + inp('co_d', M.coD || 24, 'e.g. 24 for an off-plan deposit + 4% DLD') + '<button class="btn full" id="co_go" style="margin-top:8px">Ask</button><div id="co_a" style="margin-top:10px"></div>';
        if (mode === 'cut') { var ex = (M.exp || []).slice().sort(function (a, b) { return b.v - a.v }), B = { 'rent': 35, 'food': 15, 'transport': 12, 'fun': 8, 'bills': 8 }, tips = [];
          ex.forEach(function (x) { var p = x.v / mt.i * 100, key = Object.keys(B).filter(function (b) { return x.n.toLowerCase().indexOf(b) >= 0 })[0]; if (key && p > B[key]) tips.push('<b>' + esc(x.n) + '</b> is ' + Math.round(p) + '% of your income (a healthy level is under ' + B[key] + '%). Cutting it to ' + B[key] + '% frees ' + f(x.v - mt.i * B[key] / 100) + ' a month.') });
          var sb = M.subs.reduce(function (s, x) { return s + (+x.v || 0) / (x.y ? 12 : 1) }, 0); if (sb) tips.push('Subscriptions cost ' + f(sb) + ' a month. Cancel the ones you rarely use.');
          if (!tips.length && ex[0]) tips.push('Your spending looks balanced. Your biggest cost is <b>' + esc(ex[0].n) + '</b> (' + f(ex[0].v) + '). Even 10% less there is ' + f(ex[0].v * 0.1) + ' a month, ' + f(ex[0].v * 1.2) + ' a year.');
          return say(tips.join('<br><br>') || 'Add your expenses so I can see where your money goes.') }
        if (mode === 'track') { var em = out ? liquid() / out : 0, db = debts().reduce(function (s, d) { return s + d.bal }, 0), L = [];
          L.push((rate >= 20 ? '✅' : rate >= 10 ? '🟡' : '🔴') + ' You keep <b>' + rate + '%</b> of your income. ' + (rate >= 20 ? 'Excellent.' : 'Aim for 20%: that is ' + f(mt.i * 0.2) + ' a month.'));
          L.push((em >= 6 ? '✅' : em >= 3 ? '🟡' : '🔴') + ' Your safety money covers <b>' + em.toFixed(1) + ' months</b>. ' + (em >= 6 ? 'Strong.' : 'Build it to 3–6 months first.'));
          L.push(db ? (debts().some(function (d) { return /card/i.test(d.n) && d.pay < d.bal }) ? '🔴 You carry a credit card balance. Clear it first: it costs about 36% a year.' : '🟡 You owe ' + f(db) + '. Check your debt-free date in 🔓 Debt plan.') : '✅ No debt.');
          L.push(M.target ? '🎯 Savings target ' + f(M.target) + ': ' + Math.round(liquid() / M.target * 100) + '% there.' : '🎯 Set a savings target (e.g. a property deposit) to see your date.');
          return say(L.join('<br><br>')) }
        if (mode === 'debt') { var cd = debts().filter(function (d) { return (d.rate || (/card/i.test(d.n) ? 36 : 0)) >= 8 && d.bal > 0 }), em2 = out ? liquid() / out : 0;
          return say(em2 < 1 ? 'First keep at least <b>1 month</b> of spending (' + f(out) + ') as safety money. Then attack high-interest debt.' : cd.length ? 'Pay off <b>' + esc(cd[0].n) + '</b> first: its interest (' + (cd[0].rate || 36) + '% a year) is more than savings or most investments earn. Keep paying the minimum on the rest.' : 'Your debts are low-interest. Keep paying them as planned and put your extra into savings and investing.') }
        if (mode === 'target') { var T = +M.target || 0, have = liquid(); if (!T) return say('Set a savings target in the quick setup first.'); if (have >= T) return say('🎉 You already have ' + f(have) + ', over your target of ' + f(T) + '.');
          var mm = left > 0 ? Math.ceil((T - have) / left) : -1; return say(mm < 0 ? 'Right now nothing is left over each month, so the target never comes. Cut one expense or add income: even ' + f(500) + ' a month gets you there in ' + Math.ceil((T - have) / 500) + ' months.' : 'Saving everything left over (' + f(left) + ' a month), you reach ' + f(T) + ' in about <b>' + mm + ' months</b> (' + nice(mAdd(td(), mm)).replace(/^\d+ /, '') + '). Half of it: ' + mm * 2 + ' months.') }
        return '';
      },
      bind: function (o, api) {
        [].forEach.call(o.querySelectorAll('[data-q]'), function (b) { b.onclick = function () { mode = b.getAttribute('data-q'); api.redraw() } });
        var g = $(o, '#co_go'); if (g) g.onclick = function () { var p = num($(o, '#co_p').value), d = num($(o, '#co_d').value) || 24; M.coP = p; M.coD = d; k.save(); if (!p) return; var mt = month(), left = mt.i - mt.e - mt.d, need = p * d / 100, have = liquid(), gap = Math.max(0, need - have);
          $(o, '#co_a').innerHTML = '<div style="line-height:1.6;background:rgba(255,255,255,.05);border:1px solid rgba(60,230,210,.22);border-radius:14px;padding:12px">You need about <b>' + f(need) + '</b> upfront. You have ' + f(have) + '.<br>' + (gap <= 0 ? '✅ You can cover the upfront part now. Speak to Sam about the payment plan.' : left > 0 ? 'Saving all your left-over (' + f(left) + '/month), you have it in about <b>' + Math.ceil(gap / left) + ' months</b> (' + nice(mAdd(td(), Math.ceil(gap / left))).replace(/^\d+ /, '') + ').' : 'Nothing is left over each month yet: free up some money first (ask ✂️ Where can I cut?).') + '</div>' };
      }
    });
  }

  // ======== 16 · statement / SMS import ========
  // vendor → category (Sam, 12 Dec 2026): learned choices first, then UAE merchant keywords; unknown vendors go to Other for the member to sort later
  var KW = [
    [/carrefour|lulu hyper|lulu center|spinneys|waitrose|union coop|grocer|supermarket|hypermarket|choithrams|\bviva\b|nesto|kirana|general store|provision store|kibsons|west zone|al maya|almaya|grandiose|aswaaq|geant|park n shop|instashop|talabat mart|careem quik|noon minutes|amazon fresh|baqala|bakery|butcher|fruit|vegetable|madina|mini ?mart|daily fresh|bigbasket|blinkit|zepto|dmart|d-mart|reliance (fresh|smart)|jiomart|instamart|nature'?s basket|spencer|more retail|star bazaar|bhat-?bhateni|big ?mart|salesberry|walmart|costco|kroger|whole foods|trader joe|safeway|publix|aldi|h-e-b|wegmans|instacart|tesco|sainsbury|asda|morrisons|lidl|co-?op food|ocado|m&s food|iceland foods|panda|tamimi|othaim|bin dawood|farm superstores|manuel market|\bnana\b|lulu ksa|\bdanube\b(?! home)|al raya|carrefour ksa/i, 'Food & groceries'],
    [/talabat|deliveroo|noon food|careem food|restaurant|resto|\brest\b|\brst\b|rstr|rstrnt|restr|\bcafet|\bf ?& ?b\b|mandi|karahi|tikka|tandoor|falafel|kebab|kabab|kabob|shawerma|manakish|mana'?eesh|biryani|bhojan|thali|korma|masala|curry|dosa|chaat|momo|grills?\b|bbq|barbecue|pizzeria|buffet|canteen|cafeteria|\bdine\b|dining|bakehouse|patisserie|creamery|gelato|ice cream|donut|doughnut|shake shack|five guys|popeyes|jollibee|al baik|albaik|operation falafel|tim ?hortons|caribou|\%arabica|joe ?& ?the ?juice|cafe|caf[eé]|coffee|trattoria|bistro|diner|steak|sushi|ramen|noodle|karak|chai|tea house|lounge|brasserie|food court|starbucks|costa|tim hortons|dunkin|mcdonald|kfc|burger|pizza|domino|papa john|shawarma|hardee|subway|nando|zomato|eatery|kitchen|grill|biryani|dhaba|sweets|juice|baskin|cinema|vox|reel cinemas|novo|dubai parks|ifly|global village|wild wadi|aquaventure|bowling|swiggy|haldiram|chaayos|cafe coffee day|\bccd\b|barbeque nation|foodmandu|bhojdeals|doordash|grubhub|uber ?eats|chipotle|chick-fil-a|wendy|taco bell|panera|just eat|greggs|\bpret\b|wetherspoon|\bpub\b|pvr|inox|bookmyshow|ticketmaster|fandango|odeon|cineworld|hungerstation|hunger station|jahez|\btoyou\b|mrsool|the chefz|albaik|al baik|kudu|herfy|maestro pizza|barn'?s|dr\.? cafe|half million|shawarmer/i, 'Fun & eating out'],
    [/enoc|adnoc|eppco|emarat|petrol|fuel|salik|\brta\b|\bnol\b|uber|careem|hala|taxi|metro|parking|mawaqif|darb|tasjeel|shamil|car wash|autopro|tyre|tire|garage|service cent|ekar|udrive|yango|\bola\b|rapido|indian ?oil|iocl|hpcl|bpcl|fastag|nayara|pathao|indrive|tootle|\blyft\b|chevron|exxon|\bshell\b|\bbp\b|\bmobil\b|sunoco|valero|\btfl\b|oyster|trainline|national rail|\besso\b|\bbolt\b|ez-?pass|aldrees|sasco|petromin|\bnaft\b|jeeny|saptco|riyadh metro|mawqif/i, 'Transport & fuel'],
    [/dewa|sewa|addc|aadc|fewa|etisalat|\be&|\bdu\b|virgin mobile|internet|empower|emicool|lootah|chiller|district cooling|tabreed|gas bill|\bjio\b|airtel|vodafone ?idea|\bvi\b|bsnl|tata power|adani electricity|bescom|msedcl|tneb|mahanagar gas|act fibernet|tata ?play|dish ?tv|ncell|\bntc\b|nepal telecom|worldlink|vianet|classic tech|nepal electricity|\bnea\b|comcast|xfinity|verizon|at&t|t-mobile|spectrum|pg&e|con ?edison|duke energy|british gas|octopus energy|\bedf\b|e\.?on|\bovo\b|thames water|\bbt\b|virgin media|\bsky\b|vodafone|\bee\b|\bo2\b|three\.co|council tax|tv licen[cs]e|\bstc\b|mobily|\bzain\b|salam mobile|saudi electricity|\bsec\b|\bnwc\b|national water|marafiq|sadad/i, 'Bills & phone'],
    [/\brent\b|ejari|landlord|real estate|property management|service charge|owners association|\bejar\b|إيجار/i, 'Rent / housing'],
    [/al ansari|lulu exchange|lulu money|western union|uae exchange|remit|\bwise\b|al fardan|exchange house|joyalukkas exchange|ria money|moneygram|remitly|xoom|ime pay|prabhu|city express|instarem|enjaz|tahweel|telemoney|\burpay\b|stc pay transfer/i, 'Money sent home'],
    [/school|tuition|gems|taaleem|nursery|university|college|kumon|academy|books/i, 'School & kids'],
    [/netflix|spotify|apple\.com|itunes|icloud|google|youtube|amazon prime|osn|shahid|disney|anghami|starzplay|chatgpt|openai|claude|anthropic|microsoft|adobe|canva|linkedin|subscription|hotstar|jiocinema|sonyliv|zee5|\bhulu\b|hbo|paramount|peacock|audible|kindle/i, 'Subscriptions'],
    [/pharmacy|aster|life pharmacy|boots|bin sina|supercare|hospital|clinic|medcare|mediclinic|nmc|prime hospital|dental|dentist|optical|lab|salon|barber|spa|gym|fitness|gold'?s gym|fitness first|crossfit|yoga|apollo|medplus|1mg|pharmeasy|netmeds|practo|cult\.?fit|cvs|walgreens|rite aid|\bnhs\b|lloyds pharmacy|superdrug|specsavers|bupa|nahdi|al-?dawaa|whites pharmacy|habib|mouwasat|dallah|fitness time|leejam/i, 'Health & personal care'],
    [/tailor|laundry|dry clean|noon|amazon|namshi|shein|ikea|home ?centre|centrepoint|\bmax\b|splash|h&m|zara|sharaf dg|emax|jumbo|virgin megastore|apple store|ace hardware|dragon mart|daiso|decathlon|mall|lulu|dubai duty free|sephora|bath & body|nike|adidas|electronics|furniture|pan emirates|danube home|flipkart|myntra|ajio|meesho|nykaa|croma|reliance digital|tata ?cliq|pantaloons|westside|lifestyle|daraz|best buy|home depot|lowe'?s|tj ?maxx|marshalls|macy|\betsy\b|\bebay\b|walmart\.com|\btarget\b|argos|primark|john lewis|currys|\bnext\b|sports direct|b&q|wilko|jarir|\bextra\b|eXtra|saco|amazon\.sa|nahdi online/i, 'Shopping'],
    [/emirates|flydubai|fly dubai|air arabia|etihad|qatar airways|airline|booking\.com|agoda|airbnb|expedia|hotel|resort|travel|visa fee|tours|makemytrip|goibibo|cleartrip|ixigo|irctc|indigo|air india|vistara|spicejet|akasa|\boyo\b|buddha air|yeti airlines|shree airlines|nepal airlines|delta air|united airlines|american airlines|southwest|jetblue|british airways|easyjet|ryanair|jet2|saudia|flynas|flyadeal|riyadh air|almosafer|tajawal|haramain/i, 'Travel'],
    [/insurance|takaful|axa|orient|oman insurance|sukoon|gig gulf|daman|\blic\b|hdfc ergo|icici lombard|star health|policybazaar|geico|progressive|state farm|allstate|aviva|admiral|direct line|tawuniya|bupa arabia|medgulf|al rajhi takaful|walaa|malath/i, 'Insurance'],
    [/digital dubai|dubai digital|amer|tasheel|tawjeeh|gdrfa|\bica\b|dubai police|fine|municipality|dubai now|tamm|smart dubai|typing cent|government|passport seva|income tax|gst|traffic police|irs|hmrc|dvla|dmv|absher|muqeem|tawakkalna|\bqiwa\b|saher|jawazat|balady|zatca|zakat|iqama|exit re-?entry/i, 'Government & fees'],
    [/annual fee|late fee|late payment|bank charge|service fee|finance charge|interest charge|vat on|processing fee/i, 'Bank fees'],
    [/cash withdrawal|\batm\b/i, 'Cash']];
  // the member's own category names win when they mean the same thing
  var SYN = { 'Food & groceries': /grocer|food|supermarket|kitchen/i, 'Fun & eating out': /eat|dining|restaurant|takeaway|fun|entertain|going out/i, 'Transport & fuel': /transport|car|fuel|petrol|taxi|travel to work|commute/i, 'Bills & phone': /bill|utilit|phone|mobile|internet|dewa/i, 'Rent / housing': /rent|housing|home|house/i, 'Money sent home': /home|family|remit|sent/i, 'School & kids': /school|kid|child|education/i, 'Subscriptions': /subscri|stream|apps?\b/i, 'Health & personal care': /health|medic|pharm|gym|personal|care|beauty/i, 'Shopping': /shop|clothes|clothing|online/i, 'Travel': /travel|holiday|trip|flight/i, 'Insurance': /insur/i, 'Government & fees': /gov|visa|fees?\b|fine/i, 'Bank fees': /bank|fee|charge/i, 'Cash': /cash/i };
  // a payee that keeps coming back (3+ times in ~3 months) and that no title fits gets its own title (Sam, 17 Dec 2026)
  function autoTitles() {
    var lim = td(-92), G = {};
    M.tx.forEach(function (t) { if (t.im !== 2 || t.c !== 'Other' || t.uo || !t.n || t.n === 'From bank message' || (t.d || '') < lim) return; var key = vkey(t.n); if (!key || key.length < 3) return; (G[key] = G[key] || []).push(t) });
    var made = [];
    Object.keys(G).forEach(function (key) { var L = G[key]; if (L.length < 3) return;
      var nm = String(L[0].n).replace(/^↗️\s*transfer to\s*/i, 'To ').replace(/[^A-Za-z0-9&' ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ').toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase() });
      if (!nm || nm.length < 3) return; if (nm === 'Other') nm = 'Other payee';
      L.forEach(function (t) { t.c = nm; t.at = 1 }); M.vmap = M.vmap || {}; M.vmap[key] = nm; made.push(nm + ' (' + L.length + ')') });
    if (made.length) { M.autoT = (M.autoT || []).concat(made).slice(-20); setTimeout(function () { try { toast('🗂️ New expense title made for repeat payments: ' + made.join(', ')) } catch (e) {} }, 1500) }
  }
  function vkey(n) { return String(n || '').toLowerCase().replace(/^↗️\s*transfer to\s*/, 'to ').replace(/[^a-z& ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ') }
  // remember the shop → category, and sort every other payment from the same shop that is still in Other (Sam, 1 Jan 2027)
  function learn(n, c) { var key = vkey(n); if (!key || key.length < 3 || !c) return 0; M.vmap = M.vmap || {}; if (c === 'Other') { delete M.vmap[key]; return 0 } M.vmap[key] = c; var ks = Object.keys(M.vmap); if (ks.length > 400) delete M.vmap[ks[0]];
    var more = 0; (M.tx || []).forEach(function (y) { if (y.c === 'Other' && !y.uo && y.n && vkey(y.n) === key) { y.c = c; more++ } }); return more }
  function ownCat(std) { var C = cats(); if (C.indexOf(std) >= 0) return std; var re = SYN[std]; var m = re ? C.filter(function (c) { return c !== 'Other' && re.test(c) })[0] : null; return m || std }
  // the same shop is matched even when the bank adds a branch or site number ("ENOC SITE 1011" / "ENOC SITE 1020") (Sam, 1 Jan 2027)
  var GEN = /^(to|the|pos|purchase|payment|card|transfer|apple|pay|from|at|in|of|and|online|uae|dubai|abu|llc|l l c|co|shop|store|www)$/;
  function guess(t) { var key = vkey(t); if (key && M.vmap && M.vmap[key]) return M.vmap[key];
    if (key && M.vmap) { var w = key.split(' '), k2 = w.slice(0, 2).join(' '), hit = null;
      if (w.length >= 2 && k2.length >= 5) Object.keys(M.vmap).some(function (k) { if (k === k2 || k.indexOf(k2 + ' ') === 0) { hit = M.vmap[k]; return true } });
      if (!hit && w[0].length >= 4 && !GEN.test(w[0])) Object.keys(M.vmap).some(function (k) { if (k === w[0] || k.indexOf(w[0] + ' ') === 0) { hit = M.vmap[k]; return true } });
      if (hit) return hit }
    for (var i = 0; i < KW.length; i++) if (KW[i][0].test(t)) return ownCat(KW[i][1]); return 'Other' }
  function parse(text) {
    var out = [], lines = String(text).replace(/\.\s+(?=(Your|Dear|Purchase|AED)\b)/g, '.\n').split(/\r?\n/);
    lines.forEach(function (l) { l = l.trim(); if (!l || l.length < 6) return;
      if (/credited|salary|refund|reversal|received|deposit(ed)? to your/i.test(l) && !/debited|purchase|spent|paid|withdraw/i.test(l)) return;
      var csv = l.split(/[,;\t]/), m = l.match(/(?:AED|Dhs?\.?|د\.إ|USD|INR)\s*([\d,]+(?:\.\d{1,2})?)/i) || l.match(/([\d,]+\.\d{2})\s*(?:AED|Dhs?)/i);
      if (!m && csv.length >= 3) { var nums = csv.map(function (c) { return c.replace(/["\s]/g, '') }).filter(function (c) { return /^-?[\d,]+\.\d{2}$/.test(c) }); if (nums.length) m = [0, nums[0].replace('-', '')] }
      if (!m) return; var v = num(m[1]); if (!v || v > 1e6) return;
      if (!/debit|purchase|spent|paid|payment|withdraw|pos|txn|transaction|-/i.test(l) && csv.length < 3) return;
      var dm = l.match(/(\d{1,2})[\/\-. ](\d{1,2}|[A-Za-z]{3})[\/\-. ](\d{2,4})/), d = td();
      if (dm) { var mo = isNaN(+dm[2]) ? 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(dm[2].toLowerCase().slice(0, 3)) / 3 + 1 : +dm[2], yy = +dm[3] < 100 ? 2000 + +dm[3] : +dm[3]; if (mo >= 1 && mo <= 12 && +dm[1] <= 31) d = yy + '-' + ('0' + mo).slice(-2) + '-' + ('0' + dm[1]).slice(-2) }
      var who = (l.match(/\b(?:at|to|@)\s+([A-Za-z0-9&'.\- ]{3,30})/i) || [])[1] || (csv.length >= 3 ? csv.filter(function (c) { return /[A-Za-z]{3}/.test(c) }).sort(function (a, b) { return b.length - a.length })[0] : '') || '';
      out.push({ on: true, d: d, v: v, n: String(who).replace(/\s+on\s.*$/i, '').replace(/\s+\d[\d\/\-]*$/, '').trim().slice(0, 40), c: (function (g) { return g !== 'Other' ? g : guess(l) })(guess(String(who))) });
    });
    return out;
  }
  function loadPdf(file, cb) {
    var go = function () { var r = new FileReader(); r.onload = function () { pdfjsLib.getDocument({ data: new Uint8Array(r.result) }).promise.then(function (pdf) { var ps = []; for (var i = 1; i <= Math.min(pdf.numPages, 30); i++) ps.push(pdf.getPage(i).then(function (pg) { return pg.getTextContent().then(function (tc) { var rows = {}; tc.items.forEach(function (it) { var y = Math.round(it.transform[5]); (rows[y] = rows[y] || []).push(it.str) }); return Object.keys(rows).sort(function (a, b) { return b - a }).map(function (y) { return rows[y].join(' ') }).join('\n') }) })); return Promise.all(ps) }).then(function (t) { cb(t.join('\n')) }).catch(function () { cb('') }) }; r.readAsArrayBuffer(file) };
    if (window.pdfjsLib) return go(); var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload = function () { pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; go() }; s.onerror = function () { cb('') }; document.head.appendChild(s);
  }
  // 💳 the same spend must never be counted twice: same amount, within a day, same shop (or no shop name) = duplicate (Sam, 12 Dec 2026)
  function dupOf(x) { var nm = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) }, a = nm(x.n), t0 = new Date(x.d + 'T12:00:00').getTime();
    return (M.tx || []).some(function (y) { if (Math.abs((+y.v || 0) - (+x.v || 0)) > 0.011) return false; if (Math.abs(new Date(y.d + 'T12:00:00').getTime() - t0) > 1.01 * 864e5) return false; var b = nm(y.n); return !a || !b || a === b || a.indexOf(b) === 0 || b.indexOf(a) === 0 }) }
  // spends that the member's iPhone forwarded from bank SMS / Apple Pay are added here, once
  // credit card debt from bank SMS (Sam, 12 Dec 2026): the bank's balance wins; else limit − available; else add the purchase. A card bill payment takes it off.
  // Only the card debt the member already has in Portfolio › What I owe is touched (matched by its last 4 digits, or the only card). No automatic monthly deduction.
  function cardSync(Dd, x) {
    if (!x) return ''; var P = Dd.port, L = ((P && P.debts) || []).filter(function (d) { return d.cat === 'card' || (x.k === 'cpay' && /card/i.test(d.n || '')) }); if (!L.length) return '';
    if (!(x.cc || x.k === 'cpay' || (x.c4 && L.some(function (z) { return z.c4 === x.c4 })))) return '';   // a spend on a card you listed (by its last 4 digits) is a credit card spend even when the SMS doesn't say 'credit card'
    var d = x.c4 ? L.filter(function (z) { return z.c4 === x.c4 })[0] : null;
    if (!d) { var free = L.filter(function (z) { return !z.c4 }); if (L.length === 1 && (!x.c4 || !L[0].c4)) d = L[0]; else if (x.c4 && free.length === 1 && L.length === free.length) d = free[0] }
    if (!d) return '';
    if (x.c4 && !d.c4) d.c4 = x.c4;
    var cur = +(d.base != null ? d.base : d.bal) || 0, v = +x.v || 0, b, why;
    if (x.ob != null && +x.ob >= 0) { b = +x.ob; why = 'bank balance' }
    else if (x.k === 'cpay') { b = Math.max(0, cur - v); why = 'paid' }
    else if (x.al != null && +d.lim > 0) { b = Math.max(0, +d.lim - +x.al); why = 'limit − available' }
    else { b = cur + v; why = x.k === 'atm' ? 'cash withdrawal' : 'purchase' }
    b = Math.round(b * 100) / 100; var dd = /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td();
    d.bal = d.base = b; d.at = td(); d.sms = dd; if (x.k === 'cpay' && d.stmt) stmtPay(d, v, dd) (d.log = d.log || []).push({ d: dd, v: v, k: x.k || 'buy', b: b, w: why }); if (d.log.length > 40) d.log = d.log.slice(-40);
    return x.k === 'cpay' ? '✅ ' + d.n + ': AED ' + fmtN(v) + ' paid · you now owe AED ' + fmtN(b) : '💳 ' + d.n + ' balance updated: AED ' + fmtN(b);
  }
  // money that leaves your bank account (Sam's number audit, 12 Dec 2026): a card bill paid from the bank, a debit card spend or a transfer
  // takes the amount off your biggest bank account in Portfolio, so net worth, savings and goals move with it (credit card spends raise the card debt instead; cash withdrawals only move money into cash)
  function bankOut(Dd, x) {
    var isCard = x.cc || (x.c4 && ((Dd.port && Dd.port.debts) || []).some(function (z) { return z.cat === 'card' && z.c4 === x.c4 }));
    if (!(+x.v > 0) || x.k === 'atm' || (isCard && x.k !== 'cpay')) return;
    var BB = ((Dd.port && Dd.port.assets) || []).filter(function (a) { return a.cat === 'bank' }), A = BB.filter(function (a) { return x.c4 && String(a.l4 || '') === String(x.c4) })[0] || BB.filter(function (a) { return +a.v > 0 }).sort(function (a, b) { return b.v - a.v })[0]; if (!A) return;
    A.v = Math.max(0, Math.round(((+A.v || 0) - +x.v) * 100) / 100); A.smsAt = td(); return 1 + banks(Dd).indexOf(A);
  }
  // transfers between your own accounts are not spending (Sam, 13 Dec 2026): known by the account they went to (last 4 digits), a payee you marked as yourself, or your own name
  function ownKey(x) { return (x.to4 ? 'a:' + x.to4 : '') || (vkey(String(x.n || '').replace(/^↗️\s*transfer to\s*/i, '')) ? 'n:' + vkey(String(x.n || '').replace(/^↗️\s*transfer to\s*/i, '')) : '') }
  function isOwn(Dd, x, S) { var o = (Dd.money && Dd.money.own) || [], nm = String(x.n || '').toLowerCase(), me = String((S && S.name) || '').toLowerCase().split(/\s+/).filter(function (w) { return w.length > 2 });
    if (x.to4 && o.indexOf('a:' + x.to4) >= 0) return 1; if (x.to4 && ((Dd.port && Dd.port.assets) || []).some(function (a) { return a.cat === 'bank' && String(a.l4 || '') === String(x.to4) })) return 1;
    var k = /account|a\/c|acc\b|x{2,}|\*{2,}|\d{3}/i.test(x.n || '') ? '' : ownKey({ n: x.n }); if (k && o.indexOf(k) >= 0) return 1; return me.length >= 2 && me.every(function (w) { return nm.indexOf(w) >= 0 }) ? 1 : 0 }
  // move money between two of your own bank accounts in Portfolio (Sam, 13 Dec 2026): one goes down, the other goes up, net worth stays the same
  // 🏦 the balance your bank sends (Sam, 1 Jan 2027): the account with the same last 4 digits is set to it; an unknown account waits in Cash to be linked
  function balIn(Dd, c4, v, d) { c4 = String(c4 || ''); if (!c4 || !isFinite(v)) return ''; var Mx = Dd.money, dt = /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : td(); Mx.bals = Mx.bals || {}; Mx.bals[c4] = { v: Math.round(v * 100) / 100, d: dt, at: Date.now() };
    var a = banks(Dd).filter(function (x) { return String(x.l4 || '') === c4 })[0];
    if (!a) return '🏦 Your bank says account ··' + c4 + ' has AED ' + fmtN(v) + '. Tap Cash in Portfolio to link it to one of your accounts.';
    a.v = Math.round(v * 100) / 100; a.at = dt; a.bs = 'sms'; return '🏦 ' + a.n + ' ··' + c4 + ' set to AED ' + fmtN(v) + ', the balance your bank sent' }
  function banks(Dd) { return ((Dd.port && Dd.port.assets) || []).filter(function (a) { return a.cat === 'bank' }) }
  function xferMove(Dd, v, fi, ti, d, note) { var B = banks(Dd), F = B[fi], T = B[ti]; if (F) F.v = Math.round(((+F.v || 0) - v) * 100) / 100; if (T) T.v = Math.round(((+T.v || 0) + v) * 100) / 100;
    Dd.money.xfer = Dd.money.xfer || []; Dd.money.xfer.push({ d: d || td(), v: v, f: F ? F.n : '', t: T ? T.n : '', n: note || '' }); if (Dd.money.xfer.length > 200) Dd.money.xfer = Dd.money.xfer.slice(-200) }
  function xferSheet(Dd, t, done) {
    var B = banks(Dd); if (B.length < 2) { alert('Add both accounts first in Portfolio › What I own › Bank & cash (for example "CBD Current" and "ENBD Savings"), then come back and pick them here.'); return }
    var big = B.indexOf(B.slice().sort(function (a, b) { return b.v - a.v })[0]), opt = function (sel) { return B.map(function (a, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(a.n) + ' · AED ' + fmtN(a.v) + '</option>' }).join('') };
    var fi = Math.max(0, B.findIndex(function (a) { return t.c4 && String(a.l4) === String(t.c4) })), ti = B.findIndex(function (a) { return t.to4 && String(a.l4) === String(t.to4) }); if (!(t.c4 && B[fi] && String(B[fi].l4) === String(t.c4))) fi = big; if (ti < 0 || ti === fi) ti = fi === 0 ? 1 : 0;
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:rgba(3,8,20,.85);display:flex;align-items:center;justify-content:center;padding:12px';
    o.innerHTML = '<div class="card" style="max-width:440px;width:100%;margin:0"><div class="h2">↔️ Transfer between my accounts</div><p class="sub">AED ' + fmtN(t.v) + ' · ' + nice(t.d) + '. It comes out of your spending, one account goes down and the other goes up, so your total stays the same.</p>' +
      '<label class="lbl">From</label><select class="sel" id="xf">' + opt(fi) + '</select><label class="lbl">To</label><select class="sel" id="xt">' + opt(ti) + '</select>' +
      '<button class="btn full" id="xok" style="margin-top:12px">✅ Move AED ' + fmtN(t.v) + '</button><button class="btn ghost full sm" id="xno" style="margin-top:6px">Cancel</button></div>';
    document.body.appendChild(o); o.querySelector('#xno').onclick = function () { o.remove(); done && done(0) };
    o.querySelector('#xok').onclick = function () { var f = +o.querySelector('#xf').value, to = +o.querySelector('#xt').value; if (f === to) { alert('Pick two different accounts.'); return }
      if (t.bo || (t.im === 2 && !t.cc && t.bo !== 0)) { var A = B[t.bi != null && B[t.bi] ? t.bi : big]; if (A) A.v = Math.round(((+A.v || 0) + +t.v) * 100) / 100 }   // undo what the SMS already took off
      xferMove(Dd, +t.v, f, to, t.d, t.n); Dd.money.own = Dd.money.own || []; [B[to].l4 ? 'a:' + B[to].l4 : '', t.to4 ? 'a:' + t.to4 : ''].forEach(function (k) { if (k && Dd.money.own.indexOf(k) < 0) Dd.money.own.push(k) });
      Dd.money.tx = Dd.money.tx.filter(function (y) { return y !== t }), tomb(Dd, t); o.remove(); done && done(1) };
  }
  // 💳 paying a credit card bill (Sam, 14 Dec 2026): not spending. The card debt goes down and the bank account it came from goes down,
  // so net worth stays the same. From ➕ Add a spend, or by changing a wrongly recorded spend to "Credit card payment".
  function cardPaySheet(Dd, t, done) {
    var P = Dd.port = Dd.port || {}, DL = P.debts = P.debts || [], C = DL.filter(function (d) { return d.cat === 'card' || /card/i.test(d.n || '') }), B = banks(Dd);
    if (!C.length) { alert('Add your credit card first in Portfolio › What I owe (type: Credit card, with what you owe now). Then come back and record the payment.'); done && done(0); return }
    var took = t && (t.bo || (t.im === 2 && !t.cc && t.bo !== 0)), ci = Math.max(0, C.findIndex(function (d) { return t && t.c4 && d.c4 === t.c4 })), big = B.indexOf(B.slice().sort(function (a, b) { return b.v - a.v })[0]);
    var owe = function (d) { return +(d.base != null ? d.base : d.bal) || 0 };
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:rgba(3,8,20,.85);display:flex;align-items:center;justify-content:center;padding:12px';
    o.innerHTML = '<div class="card" style="max-width:440px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto"><div class="h2">💳 I paid my credit card</div><p class="sub">This is not spending: your card debt goes down and your bank goes down by the same amount. Your spending on the card was already counted when you bought things.</p>' +
      '<label class="lbl" for="cpc">Which card</label><select class="sel" id="cpc">' + C.map(function (d, i) { return '<option value="' + i + '"' + (i === ci ? ' selected' : '') + '>' + esc(d.n) + ' · you owe AED ' + fmtN(owe(d)) + '</option>' }).join('') + '</select>' +
      '<label class="lbl" for="cpv">How much did you pay?</label><input class="in" id="cpv" inputmode="decimal" value="' + (t ? fmtN(t.v).replace(/,/g, '') : '') + '" placeholder="AED">' +
      (t ? '' : '<div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn ghost sm" id="cpfull" style="flex:1">Full balance</button></div>') +
      (took ? '<p class="sub" style="margin-top:8px">🏦 Your bank SMS already took it off your bank account.</p>' : B.length ? '<label class="lbl" for="cpb">Paid from</label><select class="sel" id="cpb">' + B.map(function (a, i) { return '<option value="' + i + '"' + (i === big ? ' selected' : '') + '>' + esc(a.n) + ' · AED ' + fmtN(a.v) + '</option>' }).join('') + '<option value="-1">Cash / somewhere not listed</option></select>' : '') +
      '<label class="lbl" for="cpd">Date</label><input class="in" type="date" id="cpd" value="' + ((t && t.d) || td()) + '">' +
      '<button class="btn full" id="cpok" style="margin-top:12px">✅ Record the payment</button><button class="btn ghost full sm" id="cpno" style="margin-top:6px">Cancel</button><div class="sub" id="cpm" style="text-align:center;color:#ff9b9b"></div></div>';
    document.body.appendChild(o); var q = function (s) { return o.querySelector(s) };
    if (q('#cpfull')) q('#cpfull').onclick = function () { q('#cpv').value = owe(C[+q('#cpc').value]) };
    q('#cpno').onclick = function () { o.remove(); done && done(0) };
    q('#cpok').onclick = function () {
      var v = +String(q('#cpv').value).replace(/[^\d.]/g, '') || 0, d = C[+q('#cpc').value], dt = q('#cpd').value || td(); if (!v) { q('#cpm').textContent = 'Put in the amount you paid.'; return }
      var b = Math.max(0, Math.round((owe(d) - v) * 100) / 100); d.bal = d.base = b; if (d.stmt) stmtPay(d, v, dt); d.at = td(); (d.log = d.log || []).push({ d: dt, v: v, k: 'cpay', b: b, w: 'paid' }); if (d.log.length > 40) d.log = d.log.slice(-40);
      var bi = q('#cpb') ? +q('#cpb').value : -1, A = bi >= 0 ? B[bi] : null; if (A) A.v = Math.round(((+A.v || 0) - v) * 100) / 100;
      Dd.money.xfer = Dd.money.xfer || []; Dd.money.xfer.push({ d: dt, v: v, f: took ? 'Bank (SMS)' : A ? A.n : 'Cash', t: d.n, n: 'Credit card payment', cp: 1 }); if (Dd.money.xfer.length > 200) Dd.money.xfer = Dd.money.xfer.slice(-200);
      var CP = Dd.money.cpl = Dd.money.cpl || []; CP.push({ v: v, d: dt, bi: A ? bi : -1, ex: 1 }); if (CP.length > 60) CP.splice(0, CP.length - 60);   // a bank SMS for this payment later won't count it again
      if (t) Dd.money.tx = Dd.money.tx.filter(function (y) { return y !== t }), tomb(Dd, t);
      o.remove(); toast('✅ ' + d.n + ': AED ' + fmtN(v) + ' paid · you now owe AED ' + fmtN(b) + '. Not counted as spending.'); done && done(1) };
  }
  // 💸 a payment on any debt (loan, card, car, mortgage…) comes out of one of your accounts (Sam, 15 Dec 2026).
  // opt.only = the debt balance was already lowered by hand, so only the account is taken from.
  function debtPay(Dd, d, opt, done) {
    opt = opt || {}; var B = banks(Dd), o = document.createElement('div'); o.className = 'ob-wel'; o.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(3,8,20,.82);display:flex;align-items:center;justify-content:center;padding:14px';
    var owe0 = +d.bal || 0, def = B.findIndex(function (a) { return d.from && a.n === d.from }); if (def < 0) def = B.length ? B.map(function (a) { return +a.v || 0 }).indexOf(Math.max.apply(null, B.map(function (a) { return +a.v || 0 }))) : -1;
    o.innerHTML = '<div class="card" style="max-width:420px;width:100%;margin:0;max-height:92vh;overflow:auto;text-align:left"><div class="h2">💸 ' + (opt.only ? 'Which account paid it?' : 'Payment on ' + esc(d.n)) + '</div>' +
      (opt.only ? '<p class="sub">You lowered <b>' + esc(d.n) + '</b> by AED ' + fmtN(opt.v) + '. Take the same amount out of the account you paid from, so your accounts stay right.</p>' : '<p class="sub">You owe AED ' + fmtN(owe0) + '. The debt goes down and the money leaves the account you paid from. It is a transfer, not spending.</p>') +
      (opt.pick && opt.pick.length > 1 ? '<label class="lbl" for="dpw">Which debt</label><select class="sel" id="dpw">' + opt.pick.map(function (z, i) { return '<option value="' + i + '"' + (z === d ? ' selected' : '') + '>' + esc(z.n) + ' · you owe AED ' + fmtN(z.bal) + '</option>' }).join('') + '</select>' : '') + '<label class="lbl" for="dpv">Amount paid (AED)</label><input class="in" id="dpv" type="number" inputmode="decimal" value="' + (opt.v ? Math.round(opt.v * 100) / 100 : '') + '"' + (opt.only ? ' readonly' : '') + '>' + (opt.t ? '<p class="sub" style="margin:6px 0 0">This was recorded as spending' + (opt.t.bi != null && banks(Dd)[opt.t.bi] ? ' and taken from <b>' + esc(banks(Dd)[opt.t.bi].n) + '</b>' : '') + '. That is undone and it is taken from the account you pick here instead.</p>' : '') +
      '<label class="lbl" for="dpb">Paid from</label><select class="sel" id="dpb">' + B.map(function (a, i) { return '<option value="' + i + '"' + (i === def ? ' selected' : '') + '>' + esc(a.n) + (a.l4 ? ' ••' + esc(a.l4) : '') + ' · AED ' + fmtN(a.v) + '</option>' }).join('') + '<option value="-1"' + (def < 0 ? ' selected' : '') + '>Cash / an account not in the Planner</option></select>' +
      '<label class="lbl" for="dpd">Date</label><input class="in" type="date" id="dpd" value="' + ((opt.t && opt.t.d) || td()) + '">' +
      (opt.only ? '' : '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" id="dpo" style="width:auto"> I already lowered the balance here (only take it from the account)</label>') +
      '<button class="btn full" id="dpok" style="margin-top:12px">✅ Record the payment</button><button class="btn ghost full sm" id="dpno" style="margin-top:6px">' + (opt.only ? 'Skip: the account is already right' : 'Cancel') + '</button><div class="sub" id="dpm" style="text-align:center;color:#ff9b9b"></div></div>';
    document.body.appendChild(o); var q = function (x) { return o.querySelector(x) };
    q('#dpno').onclick = function () { o.remove(); done && done(0) };
    q('#dpok').onclick = function () {
      var v = Math.round((+String(q('#dpv').value).replace(/[^\d.]/g, '') || 0) * 100) / 100, bi = +q('#dpb').value, A = bi >= 0 ? B[bi] : null, dt = q('#dpd').value || td(), only = opt.only || (q('#dpo') && q('#dpo').checked); if (!v) { q('#dpm').textContent = 'Put in the amount you paid.'; return }
      if (q('#dpw')) { d = opt.pick[+q('#dpw').value] || d; owe0 = +d.bal || 0 }
      if (opt.t) { var T = opt.t, BB = banks(Dd); if ((T.bo || (T.im === 2 && !T.cc && T.bo !== 0)) && T.bi != null && BB[T.bi]) BB[T.bi].v = Math.round(((+BB[T.bi].v || 0) + +T.v) * 100) / 100; Dd.money.tx = Dd.money.tx.filter(function (y) { return y !== T }) }   // the SMS took it from the wrong account and called it spending: undo that first
      if (!only) { var b = Math.max(0, Math.round((owe0 - v) * 100) / 100); d.bal = d.base = b; d.at = td() }
      (d.log = d.log || []).push({ d: dt, v: v, k: 'cpay', b: +d.bal || 0, w: 'paid', f: A ? A.n : 'Cash' }); if (d.log.length > 40) d.log = d.log.slice(-40); if (A) d.from = A.n;
      if (A) A.v = Math.round(((+A.v || 0) - v) * 100) / 100;
      Dd.money = Dd.money || {}; Dd.money.xfer = Dd.money.xfer || []; Dd.money.xfer.push({ d: dt, v: v, f: A ? A.n : 'Cash', t: d.n, n: 'Debt payment', cp: 1 }); if (Dd.money.xfer.length > 200) Dd.money.xfer = Dd.money.xfer.slice(-200);
      var CP = Dd.money.cpl = Dd.money.cpl || []; CP.push({ v: v, d: dt, bi: A ? bi : -1, ex: 1 }); if (CP.length > 60) CP.splice(0, CP.length - 60);   // the bank SMS for this payment later won't count it again
      o.remove(); toast('✅ ' + d.n + ': AED ' + fmtN(v) + ' paid' + (A ? ' from ' + A.n : '') + ' · you now owe AED ' + fmtN(d.bal) + '. Not counted as spending.'); done && done(1) };
  }
  // 💳 a card bill payment from bank SMS (Sam, 14 Dec 2026): the card debt goes down AND the bank it came from goes down, once.
  // The bank's SMS and the card's SMS for the same payment (or one you already recorded yourself) count as one payment.
  function cardPayIn(Dd, x) {
    var v = +x.v || 0, dt = /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td(), CP = Dd.money.cpl = Dd.money.cpl || [], B = banks(Dd);
    var acct = x.bk ? x.c4 : '', card4 = x.bk ? x.cd4 : x.c4, exact = acct ? B.findIndex(function (a) { return String(a.l4 || '') === String(acct) }) : -1;
    var seen = CP.filter(function (p) { return Math.abs(p.v - v) < 0.011 && Math.abs(dd(p.d, dt)) <= 3 })[0];
    if (seen) {   // the other half of a payment already counted: only put it on the right bank if we now know it
      if (exact >= 0 && !seen.ex && seen.bi !== exact) { var Fb = B[seen.bi], Tb = B[exact]; if (Fb) Fb.v = Math.round(((+Fb.v || 0) + v) * 100) / 100; if (Tb) Tb.v = Math.round(((+Tb.v || 0) - v) * 100) / 100; seen.bi = exact; seen.ex = 1 }
      return '' }
    var cm = cardSync(Dd, { k: 'cpay', v: v, d: dt, c4: card4 || '', ob: x.ob, cc: 1 });
    // the bank's own SMS for this payment ("AED 1,150 deducted… Telegraphic Transfer") may already be in the list: it was the same money, so it leaves spending and the bank is not charged twice (Sam, 1 Jan 2027)
    var twin = cm ? Dd.money.tx.filter(function (t) { return t.im === 2 && !t.cc && Math.abs((+t.v || 0) - v) < 0.011 && Math.abs(dd(String(t.d || dt).slice(0, 10), dt)) <= 3 && (t.tr || t.bo || /transfer|deducted|to /i.test(t.n || '')) })[0] : null;
    if (twin) { Dd.money.tx = Dd.money.tx.filter(function (t) { return t !== twin }), tomb(Dd, twin); CP.push({ v: v, d: dt, bi: twin.bi != null ? twin.bi : -1, ex: 1 }); if (CP.length > 60) CP.splice(0, CP.length - 60); return cm + ' · the bank transfer for it is the same money, counted once' }
    var bo = bankOut(Dd, { k: 'cpay', v: v, c4: exact >= 0 ? acct : '', cc: 1 }), bi = bo ? bo - 1 : -1;
    CP.push({ v: v, d: dt, bi: bi, ex: exact >= 0 ? 1 : 0 }); if (CP.length > 60) CP.splice(0, CP.length - 60);
    if (!cm) {   // no credit card listed in What I owe yet: keep it to sort, with the bank already taken care of
      Dd.money.tx.push({ id: uid(), d: dt, c: 'Other', v: v, n: 'Credit card payment (add your card in What I owe)', im: 2, bo: bo ? 1 : 0, bi: bo ? bi : undefined, c4: card4 || undefined });
      return '💳 Card payment of AED ' + fmtN(v) + ' seen' + (B[bi] ? ' · taken from ' + B[bi].n : '') + '. Add your credit card in Portfolio › What I owe, then mark it 💳 Credit card payment.' }
    return cm + (B[bi] ? ' · taken from ' + B[bi].n : '');
  }
  function markOwn(Dd, t) { Dd.money.own = Dd.money.own || []; [t.to4 ? 'a:' + t.to4 : '', t.to4 || /account|a\/c|acc\b|x{2,}|\*{2,}|\d{3}/i.test(t.n || '') ? '' : ownKey({ n: t.n })].forEach(function (k) { if (k && Dd.money.own.indexOf(k) < 0) Dd.money.own.push(k) });
    if (t.bo || (t.im === 2 && !t.cc && t.bo !== 0)) { var A = ((Dd.port && Dd.port.assets) || []).filter(function (a) { return a.cat === 'bank' }).sort(function (a, b) { return b.v - a.v })[0]; if (A) A.v = Math.round(((+A.v || 0) + +t.v) * 100) / 100 }   // put back what the SMS took off your bank
    Dd.money.tx = Dd.money.tx.filter(function (y) { return y !== t }), tomb(Dd, t) }
  function fmtN(n) { return (Math.round((+n || 0) * 100) / 100).toLocaleString('en-US') }
  // 💰 money coming in from bank SMS (Sam, 13 Dec 2026): into the right bank account; a tenant's rent is matched to its cheque in My properties;
  // a refund to a credit card lowers the card debt; salary is already in your income; anything else waits for you to say what it was
  function rentDatesM(R) { if (!R || !R.end || !(+R.a > 0)) return []; var aM = function (d, m) { var x = new Date(d + 'T12:00:00'); x.setMonth(x.getMonth() + m); return x.toISOString().slice(0, 10) };
    var n = Math.max(1, +R.ch || 1), st = R.st || aM(R.end, -12), mo = Math.max(1, (+R.end.slice(0, 4) - +st.slice(0, 4)) * 12 + (+R.end.slice(5, 7) - +st.slice(5, 7)) || 12), got = R.got || {}, L = [];
    for (var i = 0; i < n; i++) L.push({ d: aM(st, Math.round(mo / n * i)), v: Math.round(R.a / n), i: i, got: got[i] || '' }); return L }
  function dd(a, b) { return Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 864e5) }
  function rentMatch(Dd, x) {
    var best = null, nm = String(x.n || '').toLowerCase();
    ((Dd.port && Dd.port.assets) || []).forEach(function (a) { if (!a.rent || a.kind !== 'rent') return; rentDatesM(a.rent).forEach(function (c) { if (c.got) return;
      var off = dd(x.d, c.d), close = Math.abs(+x.v - c.v) <= Math.max(1, c.v * 0.005); if (!close || off < -20 || off > 90) return;
      var sc = Math.abs(off) + (a.rent.tn && nm && String(a.rent.tn).toLowerCase().split(/\s+/).some(function (w) { return w.length > 2 && nm.indexOf(w) >= 0 }) ? -100 : 0) + (x.ik === 'chq' ? -5 : 0);
      if (!best || sc < best.sc) best = { a: a, c: c, sc: sc } }) });
    if (!best) return null; var R = best.a.rent; R.got = R.got || {}; R.got[best.c.i] = x.d; var id = best.a.uid || '';
    if (id) Dd.cal = (Dd.cal || []).filter(function (e) { var q = e.id || ''; return !(/^(rts|rc|rcb|rln)/.test(q) && q.indexOf(id + '_' + best.c.i) >= 0 && !e.done) });
    return best;
  }
  function bankIn(Dd, x) {
    var B = ((Dd.port && Dd.port.assets) || []).filter(function (a) { return a.cat === 'bank' }), A = B.filter(function (a) { return x.c4 && String(a.l4 || '') === String(x.c4) })[0] || B.slice().sort(function (a, b) { return (+b.v || 0) - (+a.v || 0) })[0];
    if (A) { A.v = Math.round(((+A.v || 0) + +x.v) * 100) / 100; A.smsAt = td(); return A.n } if (window.PLBANK) { PLBANK(Dd, +x.v); return 'your bank' } return '';
  }
  function moneyIn(Dd, x, main) {
    var M2 = Dd.money; M2.inlog = M2.inlog || []; var log = function (what) { M2.inlog.push({ d: x.d, v: +x.v, n: x.n || '', w: what }); if (M2.inlog.length > 200) M2.inlog = M2.inlog.slice(-200) };
    // a reversed or refunded charge cancels the matching expense: same amount, same shop or card, within 60 days (Sam, 13 Dec 2026)
    if (x.ik === 'rev' || x.ik === 'ref') { var ri = revMatch(Dd, x); if (ri >= 0) { var t0 = M2.tx.splice(ri, 1)[0], back = '';
        if (t0.bo && t0.bi != null && banks(Dd)[t0.bi]) { var B0 = banks(Dd)[t0.bi]; B0.v = Math.round(((+B0.v || 0) + +x.v) * 100) / 100; back = B0.n }
        else { var cd0 = ((Dd.port && Dd.port.debts) || []).filter(function (z) { return z.cat === 'card' && ((t0.c4 && String(z.c4) === String(t0.c4)) || (x.c4 && String(z.c4) === String(x.c4))) })[0]; if (cd0) { cd0.bal = cd0.base = Math.max(0, Math.round(((+(cd0.base != null ? cd0.base : cd0.bal) || 0) - +x.v) * 100) / 100); cd0.at = td(); back = cd0.n } }
        (M2.rev = M2.rev || []).push({ d: x.d || td(), v: +x.v, n: t0.n || x.n || '', on: t0.d }); if (M2.rev.length > 100) M2.rev = M2.rev.slice(-100);
        log('reversed · ' + (t0.n || '')); return '↩️ AED ' + fmtN(x.v) + (t0.n ? ' at ' + t0.n : '') + ' was reversed, so it\'s off your expenses' + (back ? ' and back in ' + back : '') } }
    var card = ((Dd.port && Dd.port.debts) || []).filter(function (z) { return z.cat === 'card' && x.c4 && String(z.c4) === String(x.c4) })[0];
    if (card) { card.bal = card.base = Math.max(0, Math.round(((+(card.base != null ? card.base : card.bal) || 0) - +x.v) * 100) / 100); card.at = td(); (card.log = card.log || []).push({ d: x.d, v: +x.v, k: 'ref', b: card.bal, w: 'refund' }); log('refund to ' + card.n); return '↩️ AED ' + fmtN(x.v) + ' back on ' + card.n + ' · you now owe AED ' + fmtN(card.bal) }
    var into = bankIn(Dd, x), rm = rentMatch(Dd, x);
    if (rm) { log('rent · ' + rm.a.n); return '🏠 Rent received: AED ' + fmtN(x.v) + ' from ' + (rm.a.rent.tn || 'your tenant') + ' · ' + rm.a.n + ' cheque ' + (rm.c.i + 1) + ' marked ✅' }
    if (x.ik === 'sal') { M2.rcvd = M2.rcvd || []; var si = (M2.inc || []).findIndex(function (q) { return /salary|wage|pay/i.test(q.n || '') }); M2.rcvd.push({ d: x.d, v: +x.v, n: 'Salary (bank SMS)', k: 'sal', src: si >= 0 ? 'inc:' + si : 'sal', into: into || '' }); log('salary'); return '💵 Salary AED ' + fmtN(x.v) + ' landed' + (into ? ' in ' + into : '') }
    if (x.ik === 'ref') { log('refund'); return '↩️ Refund AED ' + fmtN(x.v) + (into ? ' back in ' + into : '') }
    M2.inq = M2.inq || []; M2.inq.push({ id: uid(), d: x.d, v: +x.v, n: x.n || '', into: into }); log('to check');
    return '💰 AED ' + fmtN(x.v) + ' came in' + (x.n ? ' from ' + x.n : '') + '. Open Money to tell me what it was.';
  }
  // once in a while: a refund or reversal already logged whose charge is still in expenses gets matched and the expense removed (its money was already put back)
  function revSweep(Dd) { var L = (Dd.money && Dd.money.inlog) || [], ch = 0; L.forEach(function (e) { if (e.m || !/^refund/.test(e.w || '')) return; var i = revMatch(Dd, { v: e.v, d: e.d, n: e.n, ik: 'ref' }); if (i >= 0) { var t0 = Dd.money.tx.splice(i, 1)[0]; e.m = 1; (Dd.money.rev = Dd.money.rev || []).push({ d: e.d, v: +e.v, n: t0.n || e.n || '', on: t0.d }); ch = 1 } else e.m = 2 }); return ch }
  function revMatch(Dd, x) {
    var T = Dd.money.tx || [], v = +x.v, xd = new Date((x.d || td()) + 'T12:00:00'), nm = String(x.n || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    for (var i = T.length - 1; i >= 0; i--) { var t = T[i]; if (!t || t.au || Math.abs((+t.v || 0) - v) > 0.01) continue;
      var dd = (xd - new Date((t.d || td()) + 'T12:00:00')) / 864e5; if (dd < -3 || dd > 60) continue;
      var tn = String(t.n || '').toLowerCase().replace(/[^a-z0-9]/g, ''), nameOk = nm.length >= 4 && tn.length >= 4 && (tn.indexOf(nm.slice(0, 6)) >= 0 || nm.indexOf(tn.slice(0, 6)) >= 0), cardOk = x.c4 && t.c4 && String(x.c4) === String(t.c4);
      if (nameOk || cardOk || (x.ik === 'rev' && !nm && !x.c4 && t.im === 2)) return i }
    return -1;
  }
  // what was this money? extra income counts in this month's income; from my own account or a loan back does not
  function inqSheet(Dd, save, done) {
    var Q = (Dd.money.inq || [])[0]; if (!Q) return;
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:rgba(3,8,20,.85);display:flex;align-items:center;justify-content:center;padding:12px';
    o.innerHTML = '<div class="card" style="max-width:440px;width:100%;margin:0"><div class="h2">💰 AED ' + fmtN(Q.v) + ' came in</div><p class="sub">' + nice(Q.d) + (Q.n ? ' · from ' + esc(Q.n) : '') + (Q.into ? ' · added to ' + esc(Q.into) : '') + '. What was it?</p>' +
      (function () { var PS = Dd.port && Dd.port.set, L = ((PS && PS.pending) || []).filter(function (q) { return q.deal }); if (!L.length) return ''; L = L.slice().sort(function (a, b) { return Math.abs(a.amt - Q.v) - Math.abs(b.amt - Q.v) });
        return '<div class="lbl" style="margin-top:8px">💼 Is it one of your commissions?</div>' + L.slice(0, 6).map(function (q) { return '<button class="btn full" data-iqc="' + esc(q.deal) + '" style="margin-top:6px;text-align:left;justify-content:space-between;display:flex;gap:8px"><span>💸 ' + esc(q.n.replace(/^Commission: /, '')) + '</span><b>AED ' + fmtN(q.amt) + '</b></button>' }).join('') + '<div class="lbl" style="margin-top:10px">Or something else</div>' })() +
      [['inc', '💼 Extra income (commission, bonus, side work)'], ['rent', '🏠 Rent from my tenant'], ['own', '↔️ From my own account'], ['back', '🔁 Money paid back to me / loan'], ['oth', '📦 Something else (not income)']].map(function (x) { return '<button class="btn ghost full" data-iq="' + x[0] + '" style="margin-top:6px;text-align:left;justify-content:flex-start">' + x[1] + '</button>' }).join('') +
      '<button class="btn ghost full sm" id="iqx" style="margin-top:10px">Later</button></div>';
    document.body.appendChild(o); o.querySelector('#iqx').onclick = function () { o.remove() };
    // a commission lands in your bank: tap the deal it belongs to; the deal is marked paid, the money is already in the account (Sam, 2 Jan 2027)
    [].forEach.call(o.querySelectorAll('[data-iqc]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-iqc'), dl = ((Dd.plan && Dd.plan.deals) || []).filter(function (q) { return String(q.id) === id })[0];
      if (dl && window.PLAN && PLAN.rcv) PLAN.rcv(Dd, dl, Q.v, Q.d, 1); Dd.money.inq.shift(); save(); o.remove(); toast('💼 Commission received · ' + (dl ? (dl.proj || dl.dev || 'deal') : '')); if (Dd.money.inq.length) setTimeout(function () { inqSheet(Dd, save, done) }, 500); else done && done() } });
    [].forEach.call(o.querySelectorAll('[data-iq]'), function (b) { b.onclick = function () { var w = b.getAttribute('data-iq'), msg = '';
      if (w === 'inc') { Dd.money.bonus = Array.isArray(Dd.money.bonus) ? Dd.money.bonus : []; Dd.money.bonus.push({ d: Q.d, v: Q.v, n: Q.n || 'Money in (bank SMS)', banked: 1 }); msg = '💼 Added to this month\'s income' }
      if (w === 'rent') { var rm = rentMatch(Dd, { d: Q.d, v: Q.v, n: Q.n }); msg = rm ? '🏠 Cheque ' + (rm.c.i + 1) + ' of ' + rm.a.n + ' marked ✅ received' : '🏠 No unpaid cheque of AED ' + fmtN(Q.v) + ' found. Mark it in My properties › Landlord.' }
      if (w === 'own') { var B = ((Dd.port && Dd.port.assets) || []).filter(function (a) { return a.cat === 'bank' && a.n !== Q.into }).sort(function (a, b) { return (+b.v || 0) - (+a.v || 0) })[0]; if (B) { B.v = Math.max(0, Math.round(((+B.v || 0) - Q.v) * 100) / 100); msg = '↔️ Moved from ' + B.n + ': your total stays the same' } else msg = '↔️ Noted: not income' }
      Dd.money.inq.shift(); save(); o.remove(); if (msg) toast(msg); if (Dd.money.inq.length) setTimeout(function () { inqSheet(Dd, save, done) }, 500); else done && done() } });
  }
  // 📨 bank messages that look like adverts or offers: kept aside with no effect on any number, until you add or ignore them (Sam, 13 Dec 2026)
  function heldSheet(Dd, save, done) {
    var H = Dd.money.held || [], o = document.createElement('div'); if (!H.length) return;
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:rgba(3,8,20,.85);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
    var draw = function () { H = Dd.money.held || []; if (!H.length) { o.remove(); done && done(); return }
      o.innerHTML = '<div class="card" style="max-width:520px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto"><div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">📨 Messages to check (' + H.length + ')</div><button class="btn ghost sm" id="hdx" style="flex:none">✕</button></div><p class="sub">These looked like bank offers or adverts, so nothing was added to your money. If one is a real payment, add it; otherwise ignore it.</p>' +
        H.map(function (h, i) { return '<div class="stat" style="text-align:left;margin-top:8px"><small class="sub">' + nice(h.d) + '</small><div style="font-size:13px;line-height:1.5;margin:4px 0 8px">' + esc(h.t) + '</div><div class="grid2"><input class="in" type="number" data-hv="' + i + '" value="' + (h.v || '') + '" placeholder="Amount (AED)" style="margin:0"><select class="sel" data-hk="' + i + '" style="margin:0"><option value="out">Money out (spend)</option><option value="in">Money in</option></select></div><div class="grid2" style="margin-top:6px"><button class="btn sm" data-ha="' + i + '">➕ Add it</button><button class="btn ghost sm" data-hi="' + i + '">🗑️ Ignore</button></div></div>' }).join('') +
        (H.length > 1 ? '<button class="btn ghost full sm" id="hdall" style="margin-top:10px">🗑️ Ignore all ' + H.length + '</button>' : '') + '</div>';
      o.querySelector('#hdx').onclick = function () { o.remove(); done && done() };
      var al = o.querySelector('#hdall'); if (al) al.onclick = function () { Dd.money.held = []; save(); draw() };
      [].forEach.call(o.querySelectorAll('[data-hi]'), function (b) { b.onclick = function () { Dd.money.held.splice(+b.getAttribute('data-hi'), 1); save(); draw() } });
      [].forEach.call(o.querySelectorAll('[data-ha]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-ha'), h = Dd.money.held[i], v = +o.querySelector('[data-hv="' + i + '"]').value || 0, kd = o.querySelector('[data-hk="' + i + '"]').value; if (!(v > 0)) { alert('Type the amount first.'); return }
        D = Dd; init(); var x = { d: h.d, v: v, n: '' };
        if (kd === 'in') toast(moneyIn(Dd, x, 'AED')); else { var bo = bankOut(Dd, x); M.tx.push({ id: uid(), d: h.d, c: guess(h.t), v: v, n: 'From bank message', im: 2, bo: bo ? 1 : 0, bi: bo ? bo - 1 : undefined }); toast('💳 AED ' + fmtN(v) + ' added to Expenses') }
        Dd.money.held.splice(i, 1); save(); draw() } });
    };
    document.body.appendChild(o); draw();
  }
  // which of your debts an SMS payment went to (Sam, 15 Dec 2026): "RAKBANK", "RAK BANK LOAN" → your "RAKBANK loan"
  function dkey(s) { return String(s || '').toLowerCase().replace(/\b(loan|loans|finance|personal|payment|repayment|installment|instalment|emi|pjsc|psc|ltd|llc|the|my|a\/c|account|to|for)\b/g, ' ').replace(/[^a-z0-9]/g, '') }
  function debtOf(Dd, x) { var DL = ((Dd.port && Dd.port.debts) || []).filter(function (d) { return d.cat !== 'card' }), k = dkey(x.n), hit = null;
    if (k.length >= 3) DL.forEach(function (d) { var dk = dkey(d.n); if (!hit && dk.length >= 3 && (dk.indexOf(k) >= 0 || k.indexOf(dk) >= 0)) hit = d });
    if (!hit && x.k === 'lpay' && DL.length === 1) hit = DL[0]; return hit }
  // already recorded with 💸 (or a card payment) in the last few days? then the SMS changes nothing
  function cplHit(Dd, x) { var CP = (Dd.money && Dd.money.cpl) || [], dt = /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td(), i = CP.findIndex(function (c) { return c.ex && Math.abs((+c.v || 0) - +x.v) < 0.01 && Math.abs(dd(dt, c.d || dt)) <= 5 }); if (i < 0) return 0; CP.splice(i, 1); return 1 }
  function debtSms(Dd, x, d) { var dt = /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td();
    if (cplHit(Dd, x)) return '✅ Bank SMS: AED ' + fmtN(x.v) + (d ? ' to ' + d.n : '') + ' · already recorded, nothing counted twice';
    var bo = bankOut(Dd, Object.assign({}, x, { cc: 0, k: 'lpay' })), A = bo ? banks(Dd)[bo - 1] : null;
    if (d) { d.bal = d.base = Math.max(0, Math.round(((+d.bal || 0) - +x.v) * 100) / 100); d.at = td(); (d.log = d.log || []).push({ d: dt, v: +x.v, k: 'cpay', b: d.bal, w: 'paid', f: A ? A.n : 'Bank (SMS)' }); if (d.log.length > 40) d.log = d.log.slice(-40); if (A) d.from = A.n }
    Dd.money.xfer = Dd.money.xfer || []; Dd.money.xfer.push({ d: dt, v: +x.v, f: A ? A.n : 'Bank (SMS)', t: d ? d.n : (x.n || 'Loan'), n: 'Debt payment (bank SMS)', cp: 1 }); if (Dd.money.xfer.length > 200) Dd.money.xfer = Dd.money.xfer.slice(-200);
    return '💸 ' + (d ? d.n : (x.n || 'Loan payment')) + ': AED ' + fmtN(x.v) + ' paid' + (A ? ' from ' + A.n + (x.c4 && String(A.l4 || '') === String(x.c4) ? '' : ' (no account has last 4 digits ' + (x.c4 || '—') + ': check it)') : '') + (d ? ' · you now owe AED ' + fmtN(d.bal) : ' · tap 💸 on the debt in Portfolio to lower it') + '. Not spending.' }
  function pullSpends(Dd, S, save, quiet) {
    if (!S || !S.t || pullSpends.busy) return; pullSpends.busy = 1;
    fetch('/api/pl/spend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S.t }) }).then(function (r) { return r.json() }).then(function (j) {
      pullSpends.busy = 0; pullSpends.on = !!(j && j.on); if (!j || !j.ok || !(j.items || []).length) return; D = Dd; init();
      var BALQ = [], main = (window.PLCUR && PLCUR.get && PLCUR.get()) || 'AED', add = 0, own = 0, dup = 0, ids = [], cmsg = [], inmsg = [], held = 0;
      j.items.sort(function (a, b) { return (a.at || 0) - (b.at || 0) }).forEach(function (x) { ids.push(x.id); if (!(+x.v > 0)) return;
        var SEEN = Dd.money.sps = Dd.money.sps || []; if (x.id && SEEN.indexOf(x.id) >= 0) return; if (x.id) { SEEN.push(x.id); if (SEEN.length > 300) SEEN.splice(0, SEEN.length - 300) }   // never apply the same bank SMS twice
        if (x.k === 'bal' || (x.ab != null && x.c4 && !x.cc)) BALQ.push(x); if (x.k === 'bal') return;   // the bank's own balance: applied after the payment itself (Sam, 1 Jan 2027)
        if (x.cur === 'RS') x.cur = main === 'NPR' ? 'NPR' : 'INR';   // "Rs" = rupees: Nepal or India, whichever is the member's currency
        if (x.k === 'stmt') { inmsg.push(stmtIn(Dd, x)); return }   // a statement moves no money (Sam, 1 Jan 2027)
        if (x.k === 'ad') { M.held = M.held || []; M.held.push({ id: uid(), d: /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td(), v: +x.v || 0, t: String(x.n || '').slice(0, 220) }); if (M.held.length > 50) M.held = M.held.slice(-50); held++; return }   // a bank advert: nothing is counted, it waits for you to check
        if (x.k === 'in') { if (/^\d{4}-\d{2}-\d{2}$/.test(x.d || '') === false) x.d = td(); if (x.cur && x.cur !== 'AED' && x.cur !== main) return; inmsg.push(moneyIn(Dd, x, main)); return }
        if (x.k === 'tr' && isOwn(Dd, x, S)) { own += +x.v; var Bk = banks(Dd), fI = Bk.findIndex(function (a) { return x.c4 && String(a.l4) === String(x.c4) }), tI = Bk.findIndex(function (a) { return x.to4 && String(a.l4) === String(x.to4) }); if (fI >= 0 && tI >= 0 && fI !== tI) xferMove(Dd, +x.v, fI, tI, x.d, 'from bank SMS'); return }   // between your own accounts: not spending, net worth unchanged
        var dueM = null; if (!x.cc && window.PLDUE) (M.exp || []).forEach(function (e) { if (!(+e.every > 1) || !e.next) return; var dt = /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td(); [-1, 0, 1].forEach(function (o) { var ym = new Date(dt + 'T12:00:00'); ym.setMonth(ym.getMonth() + o); ym = ym.toISOString().slice(0, 7); if (!PLDUE.due(e, ym)) return; var dd2 = PLDUE.dateIn(e, ym), off = dd(dt, dd2); if ((e.paid || {})[dd2] || off < -15 || off > 25 || Math.abs(+x.v - +e.pay) > Math.max(1, e.pay * 0.005)) return; if (!dueM || Math.abs(off) < Math.abs(dueM.off)) dueM = { e: e, d: dd2, off: off } }) });
        if (dueM) { var e2 = dueM.e, BA = ((Dd.port && Dd.port.assets) || []).filter(function (a) { return a.cat === 'bank' }), Ab = BA.filter(function (a) { return x.c4 && String(a.l4 || '') === String(x.c4) })[0] || BA.filter(function (a) { return a.n === e2.acct })[0];
          e2.paid = e2.paid || {}; e2.paid[dueM.d] = x.d || td(); if (Ab) { Ab.v = Math.round(((+Ab.v || 0) - +x.v) * 100) / 100; Ab.smsAt = td() } else bankOut(Dd, x);
          M.tx.push({ id: uid(), d: /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td(), c: e2.n, v: +x.v, n: e2.n + ' (bank confirmed)', im: 2 }); inmsg.push('✅ ' + e2.n + ' AED ' + fmtN(x.v) + ' paid · ' + (Ab ? Ab.n : 'bank') + ' balance updated'); return }
        if (!x.cc && x.k !== 'cpay' && x.k !== 'atm') { var dOf = debtOf(Dd, x); if (dOf || x.k === 'lpay') { inmsg.push(debtSms(Dd, x, dOf)); return } }   // a payment on a loan / debt: not spending (Sam, 15 Dec 2026)
        if (x.k === 'cpay') { var cpm = cardPayIn(Dd, x); if (cpm) cmsg.push(cpm); return } var cm = cardSync(Dd, x); if (cm) cmsg.push(cm); var bo = bankOut(Dd, x);   // a card bill payment lowers the card debt; it is not a new expense
        var n = (x.k === 'atm' ? '🏧 Cash withdrawal' : x.k === 'tr' ? '↗️ Transfer' + (x.n ? ' to ' + x.n : '') : (x.n || (x.src === 'pay' ? 'Apple Pay' : 'Card payment'))) + (x.cur && x.cur !== main ? ' (' + x.cur + ' ' + x.v + ')' : ''), r = { d: /^\d{4}-\d{2}-\d{2}$/.test(x.d || '') ? x.d : td(), v: +x.v, n: n.slice(0, 60) };
        var rc = null; if (M.rent && M.rent.a && M.rent.n && M.rent.f) rentList(M.rent).forEach(function (c) { if ((M.rent.pd || {})[c.i]) return; var off = dd(r.d, c.d); if (Math.abs(r.v - c.v) <= Math.max(1, c.v * 0.005) && off >= -20 && off <= 30) rc = c });
        if (rc) { M.rent.pd = M.rent.pd || {}; M.rent.pd[rc.i] = r.d; inmsg.push('🏠 Rent cheque ' + (rc.i + 1) + ' of AED ' + fmtN(rc.v) + ' paid · marked in your rent cheques') }
        if (dupOf(r)) { dup++; return } M.tx.push({ id: uid(), d: r.d, c: rc ? 'Rent / housing' : guess(x.n || r.n), v: r.v, n: r.n, im: 2, tr: x.k === 'tr' ? 1 : undefined, to4: x.to4 || undefined, bo: bo ? 1 : 0, bi: bo ? bo - 1 : undefined, c4: x.c4 || undefined, cc: x.cc || (x.c4 && ((Dd.port && Dd.port.debts) || []).some(function (z) { return z.cat === 'card' && z.c4 === x.c4 })) ? 1 : undefined }); add++ });
      BALQ.forEach(function (x) { inmsg.push(balIn(Dd, x.c4, x.k === 'bal' ? (x.bv != null ? +x.bv : +x.v) : +x.ab, x.d)) });
      if (own && !quiet) setTimeout(function () { toast('↔️ AED ' + fmtN(own) + ' moved between your own accounts · not counted as spending') }, add ? 3200 : 0);
      if (inmsg.length && !quiet) setTimeout(function () { toast(inmsg[inmsg.length - 1]) }, add || cmsg.length ? 6400 : 0);
      if (held && !quiet) setTimeout(function () { toast('📨 ' + held + ' bank message' + (held > 1 ? 's look' : ' looks') + ' like an offer or advert: not counted. Check it in Money.') }, 800);
      if (add || cmsg.length || own || inmsg.length || held) save(); fetch('/api/pl/spend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S.t, act: 'ack', ids: ids }) }).catch(function () {});
      if (cmsg.length && !quiet) setTimeout(function () { toast(cmsg[cmsg.length - 1]) }, add ? 3200 : 0);
      if (add && !quiet) toast('💳 ' + add + ' payment' + (add > 1 ? 's' : '') + ' added from your phone' + (j.items.some(function (x) { return x.k === 'tr' }) ? ' · transfers marked ↗️, check their category' : '') + (dup ? ' · ' + dup + ' duplicate' + (dup > 1 ? 's' : '') + ' skipped' : ''));
    }).catch(function () { pullSpends.busy = 0 });
  }
  // read screenshots of bank SMS / app payments on the phone itself (Tesseract OCR); the images never leave the device and are not kept
  function ocrImgs(files, cb, prog) {
    var go = function () { var out = [], i = 0, next = function () { if (i >= files.length) return cb(out.join('\n')); var f = files[i++]; prog && prog('Reading screenshot ' + i + ' of ' + files.length + '…');
        Tesseract.recognize(f, 'eng').then(function (r) { out.push(String((r && r.data && r.data.text) || '').replace(/\n(?=[a-z0-9])/g, ' ')); next() }).catch(function () { next() }) }; next() };
    if (window.Tesseract) return go(); var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js'; sc.onload = go; sc.onerror = function () { cb('', 'Could not load the screenshot reader. Check your internet.') }; document.head.appendChild(sc);
  }
  // ⚡ set up automatic card spends from the iPhone (one time): a private link + a Shortcuts automation on bank SMS
  function spendSetup() {
    var S = k.S || {}, link = '', on = !!pullSpends.on, msg = '', dev = /android/i.test(navigator.userAgent) ? 'and' : 'ios';
    var get = function (act, cb) { fetch('/api/pl/spend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S.t, act: act }) }).then(function (r) { return r.json() }).then(cb).catch(function () { cb(null) }) };
    sheet('⚡ Automatic bank SMS', {
      html: function () {
        return '<div class="grid2" style="margin-bottom:8px"><button class="btn ' + (dev === 'ios' ? '' : 'ghost ') + 'sm" data-dev="ios">🍎 iPhone</button><button class="btn ' + (dev === 'and' ? '' : 'ghost ') + 'sm" data-dev="and">🤖 Android</button></div>' +
          '<p class="sub">Every time money goes out or comes in, your bank sends an SMS. Your phone can pass that SMS to the Planner by itself: spends go to Expenses, money in goes to your bank balance, a tenant\'s rent is matched to its cheque, and salary and refunds are recognised. The SMS text is read and thrown away; only the spend is kept. Same spend twice (or also in a screenshot) is added once.</p>' +
          (link ? '<div class="lbl">1. Your private link (copy it)</div><div class="row" style="gap:6px"><input class="in" id="sp_l" readonly value="' + esc(link) + '" style="flex:1;margin:0;font-size:12px"><button class="btn sm" id="sp_c" style="flex:none">📋 Copy</button></div><p class="sub" style="font-size:11.5px">Keep it private: anyone with it could add spends to your Expenses. Make a new one any time.</p>' +
            (dev === 'and' ? '<div class="lbl" style="margin-top:10px">2. On your Android phone: the free MacroDroid app</div><ol class="sub" style="font-size:13px;line-height:1.55;padding-left:18px;margin:4px 0">' +
              '<li>Install <b>MacroDroid</b> from Google Play (free) and open it. Tap <b>Add Macro</b>.</li>' +
              '<li><b>Triggers ＋</b> › <b>Call/SMS</b> › <b>SMS Received</b> › <b>Any Number</b>. For the message content choose <b>Contains</b> and type <b>' + esc(((window.PLCUR && PLCUR.get && PLCUR.get()) || 'AED') === 'AED' ? 'AED' : ((window.PLCUR && PLCUR.get && PLCUR.get()) || 'AED')) + '</b>. Allow the SMS permission when asked.</li>' +
              '<li><b>Actions ＋</b> › <b>Connectivity</b> › <b>HTTP Request</b>. Method <b>POST</b>, URL: paste your link.</li>' +
              '<li>Open <b>Content body</b>, choose <b>text/plain</b>, tap <b>…</b> (magic text) and pick <b>SMS message</b>. Tap ✓ to save.</li>' +
              '<li>Name the macro "Planner SMS" and save. In your phone settings, set <b>Battery</b> › MacroDroid to <b>Unrestricted</b>, so it works in the background.</li></ol>' +
              '<p class="sub" style="font-size:12.5px">💡 Test it: ask a friend to send you an SMS like "AED 10.00 spent on your card at TEST SHOP", then open Money. Delete the test spend afterwards.</p>' : '') +
            (dev === 'ios' ? '<div class="lbl" style="margin-top:10px">2. On your iPhone: Shortcuts › Automation › ＋</div><ol class="sub" style="font-size:13px;line-height:1.55;padding-left:18px;margin:4px 0">' +
            '<li>Choose <b>Message</b>. Tap ⌄ next to <b>where</b>, untick <b>Sender</b> (one automation then covers every bank). Tap <b>Message Contains</b> and type <b>' + (function () { var c = (window.PLCUR && PLCUR.get && PLCUR.get()) || 'AED', K = { AED: 'AED', INR: 'Rs', NPR: 'NPR', USD: '$', GBP: '£', EUR: '€', SAR: 'SAR' }, X = { INR: 'INR', NPR: 'Rs', SAR: 'ريال' }; return esc(K[c] || c) + '</b>' + (X[c] ? ' (some banks write <b>' + X[c] + '</b>: make a second automation the same way with that word)' : '') })() + '.</li>' +
            '<li>Choose <b>Run Immediately</b> › <b>Next</b> › <b>New Blank Automation</b>.</li>' +
            '<li>Add action <b>Get Contents of URL</b>. Paste your link as the URL.</li>' +
            '<li>Tap the arrow ▸ to show more: <b>Method</b> = POST, <b>Request Body</b> = JSON, <b>Add new field</b> › Text, key <b>sms</b>, value: tap and choose <b>Shortcut Input</b> (or <b>Message</b>).</li>' +
            '<li>Tap <b>Done</b>. Make sure <b>Automation</b> is on and <b>Confirm Before Run</b> is off.</li></ol>' +
            '<p class="sub" style="font-size:12.5px">💡 Apple Pay only (no bank SMS)? Use the <b>Transaction</b> automation instead, with JSON fields <b>amount</b> = Amount and <b>merchant</b> = Merchant. Use one or the other, not both.</p>' +
            '' : '') + '<p class="sub" style="font-size:12.5px">New spends appear in Money › Expenses next time you open the Planner, marked 💳. Money in goes to your bank balance; anything the app can\'t place, it asks you about.</p>' +
            '<button class="btn ghost full" id="sp_new">🔄 Make a new link (the old one stops working)</button><button class="btn ghost full" id="sp_off" style="margin-top:6px">⛔ Turn off automatic spends</button>'
          : '<button class="btn full" id="sp_go">' + (on ? '🔗 Show my link again (makes a new one)' : '⚡ Set it up') + '</button>') + (msg ? '<p class="sub" style="margin-top:8px">' + msg + '</p>' : '');
      },
      bind: function (o, api) {
        var mk = function () { get('key', function (j) { if (j && j.ok) { link = location.origin + '/api/pl/spend?k=' + j.k; pullSpends.on = true } else msg = 'Could not make the link. Check your internet and try again.'; api.redraw() }) };
        [].forEach.call(o.querySelectorAll('[data-dev]'), function (b) { b.onclick = function () { dev = b.getAttribute('data-dev'); api.redraw() } });
        var g = $(o, '#sp_go'); if (g) g.onclick = mk; var n2 = $(o, '#sp_new'); if (n2) n2.onclick = mk;
        var c = $(o, '#sp_c'); if (c) c.onclick = function () { var i = $(o, '#sp_l'); i.select(); try { navigator.clipboard.writeText(link) } catch (e) { document.execCommand('copy') } c.textContent = '✅ Copied' };
        var f = $(o, '#sp_off'); if (f) f.onclick = function () { if (!confirm('Turn off automatic card spends? Your link stops working. Spends already added stay.')) return; get('del', function () { link = ''; pullSpends.on = false; msg = 'Turned off. Also delete the automation in the Shortcuts app.'; api.redraw() }) };
      } });
  }
  function importer() {
    var found = [];
    sheet('📥 Import from SMS or statement', {
      html: function () {
        if (found.length) return '<p class="sub">Found ' + found.length + '. Untick any that are not spending, fix the category, then add.</p>' + found.map(function (x, i) { return '<div class="li" style="align-items:center"><input type="checkbox" data-on="' + i + '"' + (x.on ? ' checked' : '') + '><span class="tx" style="font-size:13px">' + esc(x.n || '—') + '<br><small class="sub">' + nice(x.d) + '</small></span><b style="color:#ff9f43;margin-right:6px">' + kf(x.v) + '</b><select class="sel" data-cat="' + i + '" style="max-width:120px;font-size:12px">' + cats().map(function (c) { return '<option' + (c === x.c ? ' selected' : '') + '>' + esc(c) + '</option>' }).join('') + '</select></div>' }).join('') +
          '<div class="grid2" style="margin-top:10px"><button class="btn ghost" id="im_b">← Back</button><button class="btn" id="im_add">✅ Add ' + found.filter(function (x) { return x.on }).length + '</button></div>';
        return '<button class="btn full" id="im_auto" style="margin-bottom:10px">⚡ Make it automatic from my iPhone (no screenshots)</button><p class="sub">No bank login. Paste your bank SMS alerts, or upload screenshots or a statement (PDF or CSV). The text itself is not saved: only the spends you choose to add.</p>' +
          '<textarea class="ta" id="im_t" rows="7" placeholder="e.g. Purchase of AED 54.25 with Debit Card ending 1234 at CARREFOUR on 05/12/2026…"></textarea>' +
          '<div class="grid2" style="margin-top:8px"><button class="btn" id="im_p">🔎 Read the text</button><label class="btn ghost" style="text-align:center">📄 Upload screenshots or a file<input type="file" id="im_f" accept=".pdf,.csv,.txt,image/*" multiple style="display:none"></label></div><p class="sub" id="im_m" style="margin-top:8px"></p>' +
          '<p class="sub" style="font-size:12px">Tip: on your phone, long-press a bank SMS → Copy, then paste here. Salary and refunds are skipped automatically.</p>';
      },
      bind: function (o, api) {
        var run = function (t) { found = parse(t); if (!found.length) { var m = $(o, '#im_m'); if (m) m.textContent = 'No spending found in that. Try another SMS or a CSV export.'; return } api.redraw() };
        var p = $(o, '#im_p'); if (p) p.onclick = function () { run($(o, '#im_t').value) };
        var au = $(o, '#im_auto'); if (au) au.onclick = function () { o.remove(); spendSetup() };
        var fi = $(o, '#im_f'); if (fi) fi.onchange = function () { var fl = fi.files[0]; if (!fl) return;
          var imgs = [].filter.call(fi.files, function (f) { return /^image\//.test(f.type) || /\.(png|jpe?g|heic|webp)$/i.test(f.name) });
          if (imgs.length) { $(o, '#im_m').textContent = 'Reading ' + imgs.length + ' screenshot' + (imgs.length > 1 ? 's' : '') + ' on your phone… (the pictures are not uploaded or saved)'; ocrImgs(imgs, function (t, err) { if (!t) { $(o, '#im_m').textContent = err || 'Could not read the screenshot. Try a clearer one.'; return } run(t) }, function (msg) { var m = $(o, '#im_m'); if (m) m.textContent = msg }); return } $(o, '#im_m').textContent = 'Reading ' + fl.name + '…'; if (/\.pdf$/i.test(fl.name)) loadPdf(fl, function (t) { if (!t) { $(o, '#im_m').textContent = 'Could not read this PDF (it may be a scanned image). Try the CSV export.'; return } run(t) }); else { var r = new FileReader(); r.onload = function () { run(r.result) }; r.readAsText(fl) } };
        [].forEach.call(o.querySelectorAll('[data-on]'), function (c) { c.onchange = function () { found[+c.getAttribute('data-on')].on = c.checked; api.redraw() } });
        [].forEach.call(o.querySelectorAll('[data-cat]'), function (c) { c.onchange = function () { var x = found[+c.getAttribute('data-cat')]; x.c = c.value; learn(x.n, c.value) } });
        var b = $(o, '#im_b'); if (b) b.onclick = function () { found = []; api.redraw() };
        var a = $(o, '#im_add'); if (a) a.onclick = function () { var seen = {}; M.tx.forEach(function (t) { seen[t.d + '|' + t.v + '|' + t.n] = 1 }); var n = 0;
          var dupN = 0; found.forEach(function (x) { if (!x.on || seen[x.d + '|' + x.v + '|' + x.n]) return; if (dupOf(x)) { dupN++; return } M.tx.push({ id: uid(), d: x.d, c: x.c, v: x.v, n: x.n, im: 1 }); n++ }); k.save(); toast('✅ ' + n + ' spend' + (n === 1 ? '' : 's') + ' added' + (dupN ? ' · ' + dupN + ' already in your records, skipped' : '')); found = []; api.close() };
      }
    });
  }


  // ======== 🗂️ my accounts (topics) and 📑 monthly statement (SOA) · Sam, 12 Dec 2026 ========
  // Every dirham that came in this month is matched by where it went, so money in = money out: spends by topic, debt repayments,
  // what your split sent to savings, property, investments and goals, and the balance kept in the bank.
  var SPN = { prop: '🏠 Property fund', oth: '📈 Shares, crypto, business', sav: '🏦 Savings (rainy-day fund)', me: '🎓 Invest in me', fam: '👨‍👩‍👧 Family', fun: '🎁 Personal / treats' };
  function ledger(ymS) {
    var t0 = td(), end = ymS === t0.slice(0, 7) ? t0 : (function () { var y = +ymS.slice(0, 4), mo = +ymS.slice(5, 7); return ymS + '-' + ('0' + new Date(y, mo, 0).getDate()).slice(-2) })();
    var E = [], In = function (d, a, n, v) { if (+v > 0) E.push({ d: d, a: a, n: n, i: Math.round(+v * 100) / 100, o: 0 }) }, Out = function (d, a, n, v) { if (+v > 0) E.push({ d: d, a: a, n: n, i: 0, o: Math.round(+v * 100) / 100 }) };
    if (ymS > t0.slice(0, 7)) return { E: E, end: end };
    var G = D.grow || {}, pd = Math.min(28, +G.payday || 1), pdd = ymS + '-' + ('0' + pd).slice(-2), A = (M.auto || {})[ymS];
    // money in
    if (A && A.ed) In(ymS + '-01', '💵 Income', 'Your income for the month (your number)', A.i);
    else if (pdd <= end) (M.inc || []).forEach(function (x) { In(pdd, '💵 Income: ' + x.n, 'Regular income', x.v) });
    (Array.isArray(M.bonus) ? M.bonus : []).concat(window.PLARC ? PLARC.list(ymS.slice(0, 4), 'bonus') : []).forEach(function (x) { var d = String(x.d || '').slice(0, 10); if (d.slice(0, 7) === ymS && d <= end) In(d, '🎁 Bonus & other income', x.n || 'Extra income', x.v) });
    ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q) { var d = String(q.d || '').slice(0, 10); if (d.slice(0, 7) === ymS && d <= end) In(d, '💼 Commission', x.proj || x.dev || 'Deal', q.amt) }) });
    if (window.PORT && PORT.cin && D.port) (D.port.assets || []).forEach(function (a) { var v = PORT.cin(a); if (v > 0) In(end, '📘 Passive income', a.n, v) });
    // money out
    (M.tx || []).concat(window.PLARC ? PLARC.list(ymS.slice(0, 4), 'tx') : []).forEach(function (x) { var d = String(x.d || '').slice(0, 10); if (d.slice(0, 7) === ymS && d <= end) { Out(d, '🧾 ' + (x.c || 'Other'), (x.n || '') + (x.au ? ' (planned, auto)' : ''), x.v); if (x.cc) In(d, '💳 Paid with credit card (borrowed)', x.n || x.c || '', x.v) } });   // a credit card spend is money borrowed now and repaid later
    ((D.port && D.port.debts) || []).forEach(function (dt) { var paid = (dt.log || []).filter(function (l) { return l.k === 'cpay' && String(l.d || '').slice(0, 7) === ymS }); if (paid.length) paid.forEach(function (l) { Out(l.d, '🏦 Debt repayment', dt.n, l.v) }); else if (+dt.pay > 0 && pdd <= end) Out(pdd, '🏦 Debt repayment', dt.n + ' (monthly payment)', dt.pay) });
    (G.log || []).forEach(function (l) { var d = String(l.at || '').slice(0, 10); if (d.slice(0, 7) !== ymS || d > end) return; Object.keys(l.parts || {}).forEach(function (pk) { if (SPN[pk]) Out(d, SPN[pk], 'From my split', l.parts[pk]) }); Object.keys(l.goals || {}).forEach(function (gk) { var g = (D.goals || []).filter(function (z) { return z.id === gk })[0] || (gk === 'main' ? D.goal : null); Out(d, '🎯 Goal: ' + String((g && g.text) || gk).slice(0, 40), 'From my split', l.goals[gk]) }) });
    E.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (b.i - a.i) });
    var ti = E.reduce(function (t, x) { return t + x.i }, 0), to = E.reduce(function (t, x) { return t + x.o }, 0), df = Math.round((ti - to) * 100) / 100;
    if (df > 0) E.push({ d: end, a: '🏦 Kept in the bank', n: 'Not spent or moved yet: balance carried forward', i: 0, o: df, bal: 1 });
    else if (df < 0) E.push({ d: end, a: '⚠️ Drawn from savings or credit', n: 'You spent more than came in this month', i: -df, o: 0, bal: 1 });
    return { E: E, end: end, ti: ti, to: to };
  }
  function soaSum(L) { var S = {}; L.E.forEach(function (x) { var s = S[x.a] = S[x.a] || { i: 0, o: 0 }; s.i += x.i; s.o += x.o }); return Object.keys(S).map(function (a) { return { a: a, i: S[a].i, o: S[a].o } }).sort(function (a, b) { return (b.i - a.i) || (b.o - a.o) }) }
  function soaTitle(ymS) { return new Date(ymS + '-15T12:00:00').toLocaleString('en-US', { month: 'long', year: 'numeric' }) }
  function soaCSV(ymS) { var L = ledger(ymS), b = 0, q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"' }, nm = (k.S && k.S.name) || '';
    var r = [[q('Statement of account · ' + soaTitle(ymS) + (nm ? ' · ' + nm : '') + ' · Wealth Path Planner')], [], ['Date', 'Account', 'Description', 'Money in (credit)', 'Money out (debit)', 'Running balance'].map(q)];
    L.E.forEach(function (x) { b += x.i - x.o; r.push([x.d, q(x.a.replace(/^\S+\s/, '')), q(x.n), x.i ? x.i.toFixed(2) : '', x.o ? x.o.toFixed(2) : '', b.toFixed(2)]) });
    var TI = L.E.reduce(function (t, x) { return t + x.i }, 0), TO = L.E.reduce(function (t, x) { return t + x.o }, 0);
    r.push([], ['', q('TOTAL'), '', TI.toFixed(2), TO.toFixed(2), (TI - TO).toFixed(2)], [], [q('Summary by account')], ['', q('Account'), '', q('Money in'), q('Money out')]);
    soaSum(L).forEach(function (s) { r.push(['', q(s.a.replace(/^\S+\s/, '')), '', s.i ? s.i.toFixed(2) : '', s.o ? s.o.toFixed(2) : '']) });
    r.push([], [q('Amounts in ' + (window.PLCUR && PLCUR.get ? PLCUR.get() : 'AED') + '. Regular income, passive income and monthly debt payments are counted as planned unless your bank SMS recorded the real one.')]);
    return '﻿' + r.map(function (x) { return x.join(',') }).join('\r\n') }
  function soaHTML(ymS) { var L = ledger(ymS), b = 0, cur = (window.PLCUR && PLCUR.get ? PLCUR.get() : 'AED'), F2 = function (n) { return n ? (+n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '' }, TI = L.E.reduce(function (t, x) { return t + x.i }, 0), TO = L.E.reduce(function (t, x) { return t + x.o }, 0), nm = (k.S && k.S.name) || '';
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Statement ' + ymS + '</title><style>body{font:12px Arial,sans-serif;color:#111;margin:24px}h1{font-size:18px;margin:0}p{margin:4px 0 12px;color:#555}table{width:100%;border-collapse:collapse;margin:10px 0 18px}th,td{border:1px solid #ccc;padding:5px 6px;text-align:left}th{background:#0b1f3a;color:#fff}td.n{text-align:right;white-space:nowrap}tr.t td{font-weight:700;background:#f3f0e2}tr.b td{font-style:italic;background:#fafafa}</style></head><body>' +
      '<h1>Statement of account · ' + esc(soaTitle(ymS)) + '</h1><p>' + esc(nm) + ' · Wealth Path Planner · amounts in ' + cur + ' · to ' + L.end + '</p>' +
      '<table><tr><th>Date</th><th>Account</th><th>Description</th><th>Money in (credit)</th><th>Money out (debit)</th><th>Balance</th></tr>' + L.E.map(function (x) { b += x.i - x.o; return '<tr' + (x.bal ? ' class="b"' : '') + '><td>' + x.d + '</td><td>' + esc(x.a) + '</td><td>' + esc(x.n) + '</td><td class="n">' + F2(x.i) + '</td><td class="n">' + F2(x.o) + '</td><td class="n">' + F2(b) + '</td></tr>' }).join('') +
      '<tr class="t"><td></td><td>TOTAL</td><td></td><td class="n">' + F2(TI) + '</td><td class="n">' + F2(TO) + '</td><td class="n">' + (Math.abs(TI - TO) < 0.01 ? '0.00 ✓ balanced' : F2(TI - TO)) + '</td></tr></table>' +
      '<b>Summary by account</b><table><tr><th>Account</th><th>Money in</th><th>Money out</th></tr>' + soaSum(L).map(function (s) { return '<tr><td>' + esc(s.a) + '</td><td class="n">' + F2(s.i) + '</td><td class="n">' + F2(s.o) + '</td></tr>' }).join('') + '<tr class="t"><td>TOTAL</td><td class="n">' + F2(TI) + '</td><td class="n">' + F2(TO) + '</td></tr></table>' +
      '<p>Regular income, passive income and monthly debt payments are counted as planned unless your bank SMS recorded the real one. For motivation and planning, not an official bank statement.</p></body></html>' }
  function dl(name, text, type) { try { var bl = new Blob([text], { type: type }), u = URL.createObjectURL(bl), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove() }, 1500) } catch (e) { toast('Could not download on this device') } }
  function soa() {
    var cur0 = td().slice(0, 7), ymS = M.soaM && M.soaM <= cur0 ? M.soaM : cur0;
    sheet('📑 Monthly statement', {
      html: function () { var L = ledger(ymS), b = 0, TI = L.E.reduce(function (t, x) { return t + x.i }, 0), TO = L.E.reduce(function (t, x) { return t + x.o }, 0);
        var ay = ymS.slice(0, 4), arcNote = window.PLARC && PLARC.has(D, ay) && !PLARC.loaded(ay) ? '<div style="margin:8px 0;padding:10px;border-radius:12px;background:rgba(243,196,72,.1)"><b>📦 ' + ay + ' is in your archive</b><p class="sub" style="margin:4px 0 8px;font-size:12.5px">Older years are stored separately to keep the app fast. Load it to see this month in full.</p><button class="btn sm" id="soaarc">📦 Load ' + ay + '</button></div>' : '';
        return arcNote + '<p class="sub">Every dirham in is matched by where it went: spends by topic, debt repayments, what your split sent to savings, property and goals, and what stayed in the bank. <b>Money in = money out.</b></p>' +
          '<div class="row" style="gap:8px;align-items:center"><input class="in" type="month" id="soam" value="' + ymS + '" max="' + cur0 + '" style="margin:0;max-width:200px"><span class="sub">' + (ymS === cur0 ? 'so far this month' : 'full month') + '</span></div>' +
          '<div class="grid2" style="margin-top:10px"><div class="stat"><b style="color:#3ce6d2">' + f(TI) + '</b><small>Money in</small></div><div class="stat"><b style="color:#ff9f43">' + f(TO) + '</b><small>Money out (incl. kept in bank)</small></div></div>' +
          '<p style="text-align:center;margin:6px 0;color:' + (Math.abs(TI - TO) < 0.01 ? '#3ce6d2' : '#ff5d7a') + ';font-weight:800">' + (Math.abs(TI - TO) < 0.01 ? '✅ Balanced: in = out' : '⚠️ Not balanced') + '</p>' +
          '<div class="lbl">By account</div>' + soaSum(L).map(function (s) { return '<div class="pt-row"><span>' + esc(s.a) + '</span><b style="color:' + (s.i ? '#3ce6d2' : '#fff') + '">' + (s.i ? '+ ' + f(s.i) : '− ' + f(s.o)) + '</b></div>' }).join('') +
          '<div class="lbl" style="margin-top:12px">Every line</div>' + (L.E.length ? L.E.map(function (x) { b += x.i - x.o; return '<div class="li" style="font-size:13px"><span class="tx"><b>' + esc(x.a) + '</b><br><small class="sub">' + x.d + (x.n ? ' · ' + esc(x.n) : '') + '</small></span><b style="color:' + (x.i ? '#3ce6d2' : '#ff9f43') + '">' + (x.i ? '+' + kf(x.i) : '−' + kf(x.o)) + '</b></div>' }).join('') : '<p class="sub">Nothing recorded for this month yet.</p>') +
          '<div class="grid2" style="margin-top:12px"><button class="btn" id="soacsv">⬇️ Excel (CSV)</button><button class="btn ghost" id="soapdf">🖨️ PDF / print</button></div><p class="sub" style="font-size:11.5px;margin-top:8px">Regular income, passive income and monthly debt payments are counted as planned unless your bank SMS recorded the real one. Add your own topics in 🗂️ My accounts.</p>' },
      bind: function (o, api) {
        var ab = $(o, '#soaarc'); if (ab) ab.onclick = function () { ab.disabled = true; ab.textContent = 'Loading…'; PLARC.load(ymS.slice(0, 4)).then(function () { api.redraw() }).catch(function () { ab.disabled = false; ab.textContent = 'Could not load. Try again' }) };
        $(o, '#soam').onchange = function () { ymS = this.value && this.value <= cur0 ? this.value : cur0; M.soaM = ymS; api.redraw() };
        $(o, '#soacsv').onclick = function () { dl('Statement-' + ymS + '.csv', soaCSV(ymS), 'text/csv;charset=utf-8') };
        $(o, '#soapdf').onclick = function () { var fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr); var dd = fr.contentWindow.document; dd.open(); dd.write(soaHTML(ymS)); dd.close(); setTimeout(function () { try { fr.contentWindow.focus(); fr.contentWindow.print() } catch (e) { dl('Statement-' + ymS + '.html', soaHTML(ymS), 'text/html') } setTimeout(function () { fr.remove() }, 4000) }, 400) };
      }
    });
  }
  function accts() {
    sheet('🗂️ My accounts (topics)', {
      html: function () { var C = cats(), ym0 = td().slice(0, 7);
        return '<p class="sub">The topics your money goes to. Every spend, bank SMS and statement line lands in one of these. Add your own: e.g. Kids, Car, Charity, Business, Gifts. Savings, property, investments and goals come from your split.</p>' +
          C.map(function (c) { var e = (M.exp || []).filter(function (x) { return x.n === c })[0], s = spent(ym0, c); return '<div class="li" style="align-items:center"><span class="tx"><b>' + esc(c) + '</b><br><small class="sub">' + (e && +e.v ? 'Plan ' + kf(e.v) + ' a month · ' : '') + 'spent ' + kf(s) + ' this month</small></span>' + (c === 'Other' || (!e && ['Food & groceries', 'Transport & fuel', 'Fun & eating out'].indexOf(c) >= 0) ? '' : '<button class="x" data-acx="' + esc(c) + '" aria-label="Remove">✕</button>') + '</div>' }).join('') +
          '<div class="lbl" style="margin-top:12px">Add a topic</div><div class="grid2">' + inp('ac_n', '', 'Name, e.g. Kids', 'text') + inp('ac_v', '', 'Monthly plan (optional)') + '</div><button class="btn full" id="ac_add" style="margin-top:6px">＋ Add topic</button>' },
      bind: function (o, api) {
        $(o, '#ac_add').onclick = function () { var n = $(o, '#ac_n').value.trim().slice(0, 40), v = num($(o, '#ac_v').value); if (!n) return; if (cats().indexOf(n) >= 0) { toast('Already there'); return } M.exp = M.exp || []; M.exp.push({ n: n, v: v || 0, topic: 1 }); k.save(); api.redraw() };
        [].forEach.call(o.querySelectorAll('[data-acx]'), function (b) { b.onclick = function () { var n = b.getAttribute('data-acx'), e = (M.exp || []).filter(function (x) { return x.n === n })[0], used = M.tx.some(function (t) { return t.c === n });
          if (!confirm('Remove “' + n + '”?' + (e && +e.v ? ' Its monthly plan (' + kf(e.v) + ') comes off your expenses too.' : '') + (used ? ' Spends already in it move to Other.' : ''))) return;
          M.exp = (M.exp || []).filter(function (x) { return x.n !== n }); M.tx.forEach(function (t) { if (t.c === n) t.c = 'Other' }); delete M.bud[n]; k.save(); api.redraw() } });
      }
    });
  }

  // ---- tools grid ----
  function toolsCard(keys, title) {
    var ym = td().slice(0, 7), due = M.bills.filter(function (b) { var d = daysTo(nextDue(b)); return d <= 7 }).length, sb = M.subs.reduce(function (s, x) { return s + (+x.v || 0) / (x.y ? 12 : 1) }, 0),
      db = debts().reduce(function (s, d) { return s + d.bal }, 0), cd = debts().filter(function (d) { return /card/i.test(d.n) }), mt = month(), emN = ((M.exp || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) || mt.e) + mt.d, em = emN ? Math.max(0, liquid() - potsTotal()) / emN : 0, gr = gratCalc(M.grat), R = M.rent,
      remY = M.rem.filter(function (x) { return String(x.d).slice(0, 4) === ym.slice(0, 4) }).reduce(function (s, x) { return s + (+x.v || 0) }, 0), newRep = M.repSeen !== lastYm() && reportData(lastYm()).i;
    var nx = null; if (R && R.a && R.n && R.f) for (var i = 0; i < R.n; i++) { var d = mAdd(R.f, i * 12 / R.n); if (d >= td()) { nx = d; break } }
    var T = [
      ['bills', '🗓️', 'Bills', (function () { var fd = 0; try { fd = detectBills().length } catch (e) {} return M.bills.length ? (due ? due + ' due this week' : M.bills.length + ' bills') + (fd ? ' · ' + fd + ' found' : '') : fd ? fd + ' found in your spending' : 'Add due dates' })(), due ? '#ff9f43' : 0],
      ['subs', '🔁', 'Subscriptions', sb ? kf(sb) + '/month' : 'Netflix, gym…'],
      ['debt', '🔓', 'Debt plan', db ? 'Owe ' + kf(db) : 'Debt-free 🎉'],
      ['card', '💳', 'Card checker', cd.length ? (cd.some(function (d) { return d.pay < d.bal }) ? 'Interest building' : 'Paid in full ✓') : 'Check your card', cd.some(function (d) { return d.pay < d.bal }) ? '#ff5d7a' : 0],
      ['remit', '👨‍👩‍👧', 'Sent home', remY ? kf(remY) + ' this year' : 'Track transfers'],
      ['rent', '🏠', 'Rent cheques', nx ? 'Next in ' + daysTo(nx) + 'd' : 'Plan your cheques'],
      ['grat', '🧾', 'Gratuity', gr ? kf(gr.v) + ' earned' : 'End of service'],
      ['multi', '🌍', 'In ' + homeCur(), 'Home currency view'],
      ['pots', '🫙', 'Savings pots', M.pots.length ? M.pots.length + ' pot' + (M.pots.length > 1 ? 's' : '') : 'Flights, Eid, fees'],
      ['emerg', '🛟', 'Rainy-day fund', em ? em.toFixed(1) + ' months' : 'Set my target', em && em < 3 ? '#ff9f43' : 0],
      ['chal', '🔥', '30-day challenge', M.chal ? Object.keys(M.chal.log).length + '/30 days' : 'Save daily'],
      ['flow', '🌊', 'Money flow', 'Where it came from and went'],
      ['house', '👫', 'Household', (M.hh && M.hh.on) ? 'Shared with ' + esc(M.hh.pn || 'partner').slice(0, 14) : 'Share with my partner', (M.hh && M.hh.on) ? '#3ce6d2' : 0],
      ['report', '📊', 'Monthly report', newRep ? 'New report ✨' : 'On the 1st', newRep ? '#ffd23f' : 0],
      ['coach', '🤖', 'SamAI coach', 'Ask about your money'],
      ['auto', '⚡', 'Automatic card spends', 'From your bank SMS, no screenshots'],
      ['import', '📥', 'Import SMS / screenshots', 'No bank login'],
      ['spend', '➕', 'Add a spend', 'Two taps'],
      ['sort', '📥', 'To sort', (function () { var n = (M.tx || []).filter(function (t) { return t.c === 'Other' }).length; return n ? n + ' in Other: pick a category' : 'Everything sorted' })(), (M.tx || []).some(function (t) { return t.c === 'Other' }) ? '#ffd23f' : 0],
      ['budget', '🧮', 'Budgets', 'Limit per category'],
      ['astro', '🪔', 'Shubh Muhurat', 'Good time to buy, sign, move in…'],
      ['soa', '📑', 'Monthly statement', 'Money in = money out · Excel / PDF', '#ffd23f'],
      ['acct', '🗂️', 'My accounts', 'Your own spending topics'],
      ['buy', '🛒', 'Invest or buy?', M.buy && M.buy.n ? esc(M.buy.n).slice(0, 22) : 'Asset or liability?', '#ffd23f']];
    if (keys) T = keys.map(function (x) { return T.filter(function (t) { return t[0] === x })[0] }).filter(Boolean);
    var c = k.card('<div class="h2">' + (title || '🧰 My money managers') + '</div><p class="sub">Each one feeds your dashboard and net worth.</p><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px">' +
      T.map(function (t) { var TIM = { flow: 'goals/cat_money', house: 'goals/give_1', astro: 'muhurat/tile', buy: 'goals/money_3', report: 'goals/money_4', soa: 'goals/money_4', acct: 'goals/money_1', coach: 'goals/learn_1', multi: 'goals/life_4', 'import': 'muhurat/invest', auto: 'goals/money_1', budget: 'goals/money_1', spend: 'muhurat/other', sort: 'goals/money_4', bills: 'goals/prop_4', subs: 'goals/learn_5', debt: 'goals/money_2', card: 'goals/cat_money', remit: 'goals/give_1', rent: 'goals/prop_0', grat: 'goals/work_3', pots: 'goals/prop_1', emerg: 'goals/money_0', chal: 'goals/money_5' }, im = TIM[t[0]] ? '/planner/img/' + TIM[t[0]] + '.jpg' : '';   // the Shubh Muhurat tile carries a real-looking puja photo (Sam, 10 Dec 2026)
        return '<button class="stat" data-t="' + t[0] + '" style="text-align:left;cursor:pointer;padding:' + (im ? '0 0 10px' : '10px 12px') + ';color:inherit;font:inherit;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch">' + (im ? '<img src="' + im + '" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block;margin-bottom:6px;-webkit-mask-image:linear-gradient(180deg,#000 60%,transparent);mask-image:linear-gradient(180deg,#000 60%,transparent)"><div style="padding:0 12px">' : '') + '<div style="font-size:22px">' + t[1] + '</div><b style="font-size:14px;display:block">' + esc(t[2]) + '</b><small style="color:' + (t[4] || '#9fb3d1') + ';font-size:11.5px">' + esc(t[3]) + '</small>' + (im ? '</div>' : '') + '</button>' }).join('') + '</div>');
    var F = { bills: bills, subs: subs, debt: debtPlan, card: cardCheck, remit: remit, rent: rent, buy: buy, astro: function () { if (window.PLGO) PLGO('astro'); else astroDeep() }, grat: gratuity, multi: multi, pots: pots, emerg: emerg, chal: challenge, report: report, flow: flow, house: house, soa: soa, acct: accts, coach: coach, 'import': importer, auto: spendSetup, spend: function () { quickSpend() }, sort: function () { quickSpend('__sort') }, budget: function () { var b = document.getElementById('mb_set'); if (b) b.click() } };
    [].forEach.call(c.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { F[b.getAttribute('data-t')]() } });
    return c;
  }

  // ---- what the Money tab and the dashboard use ----
  // ---- keep Money, Portfolio, net worth and Future in one set of numbers ----
  function debtNow(d) { if (!d.at) return d.bal; if (!/^(car|loan|mort)$/.test(d.cat || '')) return d.base != null ? d.base : d.bal; var a = new Date(d.at), n = new Date(), m = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth() - (n.getDate() < a.getDate() ? 1 : 0), b = d.base != null ? d.base : d.bal;
    for (var i = 0; i < Math.max(0, m) && b > 0; i++) b = b * (1 + (d.rate || 0) / 1200) - (d.pay || 0); return Math.max(0, Math.round(b)) }
  function isAutoExp(x) { return x.auto != null ? !!x.auto : /rent|housing|subscri|travel|school|fees|loan|insurance|bills?\b|phone|internet|dewa/i.test(x.n) }
  // 🔁 Auto expenses are taken off by themselves on the last day of each month (from the month this started), so the 1st shows the full picture
  function autoDeduct() {
    var t = td(), ym = t.slice(0, 7), ch = false; M.adDone = M.adDone || {}; if (!M.autoFrom) { M.autoFrom = ym; ch = true }
    var lastDay = function (k) { var y = +k.slice(0, 4), m = +k.slice(5, 7); return k + '-' + ('0' + new Date(y, m, 0).getDate()).slice(-2) };
    var k = M.autoFrom;
    while (k <= ym) {
      var ld = lastDay(k);
      if (t >= ld && !M.adDone[k]) {
        (M.exp || []).forEach(function (x) { if (!isAutoExp(x) || !(+x.v > 0)) return; var id = 'ad' + k + '|' + x.n; if (M.tx.some(function (y) { return y.id === id })) return; M.tx.push({ id: id, d: ld, c: x.n, v: +x.v, n: '🔁 auto', au: 1 }) });
        M.adDone[k] = 1; ch = true;
      }
      var d = new Date(+k.slice(0, 4), +k.slice(5, 7), 1); k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
    }
    return ch;
  }
  function sync() {
    var ch = autoDeduct(), sum = function (a, key) { return (a || []).reduce(function (t, x) { return t + (+x[key] || 0) }, 0) };
    // subscriptions count as one expense line
    var sb = Math.round(M.subs.reduce(function (s, x) { return s + (+x.v || 0) / (x.y ? 12 : 1) }, 0)), si = -1; (M.exp || []).forEach(function (x, i) { if (x.sub) si = i });
    if (sb && si < 0) { M.exp = M.exp || []; M.exp.push({ n: 'Subscriptions', v: sb, sub: 1 }); ch = true } else if (si >= 0 && +M.exp[si].v !== sb) { if (sb) M.exp[si].v = sb; else M.exp.splice(si, 1); ch = true }
    if (D.port) {
      var P = D.port, S = P.set = P.set || {};
      // debts go down by their monthly payment, the same way Portfolio counts them
      (P.debts || []).forEach(function (x) { if (!x.at) { x.at = td(); x.base = x.bal; ch = true } var nb = debtNow(x); if (nb !== x.bal) { x.bal = nb; ch = true }
        // a debt paid off has no monthly payment any more (it comes back if the balance does, e.g. new card spends): one rule for every screen
        if (!(+x.bal > 0) && +x.pay > 0) { x.pay0 = +x.pay; x.pay = 0; ch = true } else if (+x.bal > 0 && !(+x.pay > 0) && +x.pay0 > 0) { x.pay = +x.pay0; delete x.pay0; ch = true } });
      // Money is where income and living costs are kept: Portfolio, the money meter and Future use the same numbers
      var inc = sum(M.inc, 'v'), exp = sum(M.exp, 'v'), dp = sum(P.debts, 'pay'), left = Math.max(0, Math.round(inc - exp - dp));
      if (inc && (+S.earned !== inc || +S.otherin)) { S.earned = inc; S.otherin = 0; ch = true }
      if (exp && +S.expenses !== exp) { S.expenses = exp; S.exb = {}; ch = true }
      // spending over your plan this month (same rule as the Money month card): counted in this month's out and spare on every screen, not in your long-term lifestyle number
      var ymN = td().slice(0, 7), pl = {}, ac = {}, ov = 0; (M.exp || []).forEach(function (x) { pl[x.n] = (pl[x.n] || 0) + (+x.v || 0) }); (M.tx || []).forEach(function (t) { if (String(t.d || '').slice(0, 7) === ymN && !t.au) { var c = t.c || 'Other'; ac[c] = (ac[c] || 0) + (+t.v || 0) } }); Object.keys(ac).forEach(function (c) { ov += Math.max(0, ac[c] - (pl[c] || 0)) }); ov = Math.round(ov);
      if ((+S.over || 0) !== ov || S.overM !== ymN) { S.over = ov; S.overM = ymN; ch = true }
      // commission received this month (same as the Money month card): counted in this month's money in on every screen
      var cm = 0; ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q) { if (String(q.d || '').slice(0, 7) === ymN) cm += +q.amt || 0 }) }); (Array.isArray(M.bonus) ? M.bonus : []).forEach(function (x) { if (String(x.d || '').slice(0, 7) === ymN) cm += +x.v || 0 }); cm = Math.round(cm);   // + bonus and other one-off income this month
      if ((+S.comIn || 0) !== cm || S.comM !== ymN) { S.comIn = cm; S.comM = ymN; ch = true }
      // "what I can add each month" follows your left-over until you type your own number in Portfolio
      var pyT = left; if (S.fn && S.fn.sp) { var sp = S.fn.sp, pp = ['prop', 'oth', 'sav', 'me'].reduce(function (t, x) { return t + (sp[x] != null ? +sp[x] || 0 : { prop: 40, oth: 10, sav: 10, me: 10 }[x]) }, 0); pyT = Math.round(inc * pp / 100) }   // pay myself first follows your split % once you have one
      if (inc && (S.fn && S.fn.sp || S.monthly == null || S.monthly === '' || +S.monthly === 0 || (S.moAuto != null && +S.monthly === +S.moAuto)) && +S.monthly !== pyT) { S.monthly = pyT; S.moAuto = pyT; ch = true }
      // net worth history (also kept by Portfolio)
      var a = sum(P.assets, 'v'), b = sum(P.debts, 'bal'), sn = P.snaps = P.snaps || [], last = sn[sn.length - 1];
      if (!last || last.d !== td()) { sn.push({ d: td(), a: a, b: b }); ch = true } else if (last.a !== a || last.b !== b) { last.a = a; last.b = b; ch = true }
      if (sn.length > 400) sn.splice(0, sn.length - 400);
    }
    return ch;
  }
  window.MONEY = {
    sync: function (Dd, save) { D = Dd; init(); var rv = revSweep(Dd); if ((sync() || rv) && save) save() },
    // every money amount, for a currency change
    amounts: function (Dd, m) { D = Dd; init(); M.tx.forEach(function (x) { m(x, ['v']) }); M.bills.forEach(function (x) { m(x, ['v']) }); M.subs.forEach(function (x) { m(x, ['v']) });
      M.rem.forEach(function (x) { m(x, ['v']) }); M.pots.forEach(function (x) { m(x, ['t', 's']) }); Object.keys(M.bud).forEach(function (c) { if (+M.bud[c]) M.bud[c] = Math.round(M.bud[c] * m.r * 1e6) / 1e6 });
      if (M.rent) m(M.rent, ['a', 's']); if (M.grat) m(M.grat, ['b']); if (M.chal) m(M.chal, ['a']); m(M, ['dExtra', 'coP']); M.fxc = {} },

    // spending logged this month beyond the plan, per category: the dashboard uses the bigger of plan and real
    actual: function (Dd) { D = Dd; init(); var ym = td().slice(0, 7), by = {}; M.tx.forEach(function (t) { if (ymOf(t.d) === ym) by[t.c] = (by[t.c] || 0) + (+t.v || 0) }); return by },
    render: function (Dd, kk) { D = Dd; k = kk; init(); return [budgetCard()] },
    // tap "Spent AED X" on an expense: see exactly which payments make it up, and move, re-sort or delete each (Sam, 14 Dec 2026)
    // ＋ Spend from an expense row, with that category already picked (Sam, 14 Dec 2026)
    quick: function (Dd, kk, cat, done) { D = Dd; k = kk; init(); quickSpend(cat && cats().indexOf(cat) >= 0 ? cat : null); var iv = setInterval(function () { if (!document.querySelector('.msheet')) { clearInterval(iv); done && done() } }, 400) },
    debtPay: function (Dd, d, opt, done) { D = Dd; init(); debtPay(Dd, d, opt, done) },
    spentList: function (Dd, kk, cat, done) { D = Dd; k = kk; init(); var ym = td().slice(0, 7);
      var o = document.createElement('div'); o.className = 'ob-wel'; o.style.cssText = 'position:fixed;inset:0;z-index:10100;background:rgba(3,8,20,.8);display:flex;align-items:center;justify-content:center;padding:12px';
      var close = function () { o.remove(); done && done() };
      var draw = function () { var L = M.tx.filter(function (t) { return t.c === cat && ymOf(t.d) === ym }), C = cats(), tot = L.reduce(function (a, t) { return a + (+t.v || 0) }, 0);
        o.innerHTML = '<div class="card" style="max-width:460px;width:100%;max-height:90vh;overflow:auto;margin:0;text-align:left"><div class="h2">' + esc(cat) + ': this month</div><p class="sub">Spent <b>' + f(tot) + '</b> from ' + L.length + ' payment' + (L.length === 1 ? '' : 's') + '. If one was a transfer to your own account or a credit card bill, pick that below and it leaves your spending.</p>' +
          (L.length ? L.slice().reverse().map(function (t) { return '<div class="li" style="display:block"><div style="display:flex;justify-content:space-between;gap:8px"><span class="tx" style="overflow-wrap:anywhere">' + esc(t.n || cat) + '<br><small class="sub">' + nice(t.d) + (t.im === 2 ? ' · from bank message' : t.im === 1 ? ' · imported' : '') + '</small></span><b style="color:#fff;white-space:nowrap">' + f(t.v) + '</b></div>' +
            '<div style="display:flex;gap:6px;margin-top:6px"><select class="sel" data-sl="' + t.id + '" style="margin:0;flex:1;font-size:13px"><option value="">Keep in ' + esc(cat) + '</option><option value="__xfer">↔️ Transfer between my accounts</option><option value="__cpay">💳 Credit card payment (not spending)</option>' + (((D.port && D.port.debts) || []).some(function (z) { return z.cat !== 'card' }) ? '<option value="__dpay">💸 Payment on a loan / debt (not spending)</option>' : '') + '' + C.filter(function (c) { return c !== cat }).map(function (c) { return '<option value="c:' + esc(c) + '">Move to ' + esc(c) + '</option>' }).join('') + '</select><button class="x" data-dl="' + t.id + '" title="Delete">🗑️</button></div></div>' }).join('') : '<p class="sub">Nothing spent here this month.</p>') +
          '<button class="btn full" id="slx" style="margin-top:12px">Done</button></div>';
        o.querySelector('#slx').onclick = close;
        [].forEach.call(o.querySelectorAll('[data-dl]'), function (b) { b.onclick = function () { var t = M.tx.filter(function (y) { return y.id === b.getAttribute('data-dl') })[0]; if (!t) return; if ((t.bo || (t.im === 2 && !t.cc && t.bo !== 0)) && t.bi != null) { var B = banks(D), A = B[t.bi]; if (A) A.v = Math.round(((+A.v || 0) + +t.v) * 100) / 100 } M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); k.save(); toast('🗑️ Removed from your spending'); draw() } });
        [].forEach.call(o.querySelectorAll('[data-sl]'), function (sl) { sl.onchange = function () { var t = M.tx.filter(function (y) { return y.id === sl.getAttribute('data-sl') })[0], v = sl.value; if (!t || !v) return;
          if (v === '__xfer' && banks(D).length < 2) { M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); k.save(); toast('↔️ Taken out of your spending: it went to your own account'); draw(); return }
          if (v === '__xfer') { xferSheet(D, t, function (ok) { if (ok) { M = D.money; k.save(); toast('↔️ Moved between your accounts · removed from spending') } draw() }); return }
          if (v === '__dpay') { var DL = ((D.port && D.port.debts) || []).filter(function (z) { return z.cat !== 'card' }), dg = debtOf(D, { n: t.n, k: 'lpay' }) || DL[0];
            debtPay(D, dg, { v: +t.v, t: t, pick: DL }, function (ok) { if (ok) { M = D.money; k.save() } draw() }); return }
          if (v === '__cpay') { cardPaySheet(D, t, function (ok) { if (ok) { M = D.money; k.save() } draw() }); return }
          t.c = v.slice(2); if (t.c === 'Other') t.uo = 1; else delete t.uo; var mv = learn(t.n, t.c); k.save(); toast('✅ Moved to ' + t.c + (mv ? ' · ' + mv + ' more from the same shop sorted' : '') + '. Next time automatic.'); draw() } }) };
      o.onclick = function (e) { if (e.target === o) close() }; draw(); document.body.appendChild(o) },
    // 🔀 "Where did this money go?" (Sam, 1 Jan 2027): a transfer or unclear payment in money out can be sorted as an expense,
    // an investment (crypto, shares, gold…: the holding goes up, it leaves spending) or a transfer to one of my own accounts / a card or loan payment.
    allocOpts: function (Dd) { D = Dd; init(); var A = (Dd.port && Dd.port.assets) || [];
      return { exp: cats(), inv: A.map(function (a, i) { return { i: i, n: a.n, c: a.cat } }).filter(function (a) { return /^(crypto|shares|gold|inv|other)$/.test(a.c || '') && !A[a.i].lent }),
        acc: banks(Dd).map(function (a, i) { return { i: i, n: a.n, v: +a.v || 0 } }), cards: ((Dd.port && Dd.port.debts) || []).map(function (z, i) { return { i: i, n: z.n, c4: z.c4 ? String(z.c4) : '', owe: +(z.base != null ? z.base : z.bal) || 0, st: z.stmt || null, card: z.cat === 'card' || /card/i.test(z.n || '') } }).filter(function (z) { return z.card }),
        loans: ((Dd.port && Dd.port.debts) || []).map(function (z, i) { return { i: i, n: z.n, card: z.cat === 'card' || /card/i.test(z.n || '') } }).filter(function (z) { return !z.card }), card: ((Dd.port && Dd.port.debts) || []).some(function (z) { return z.cat === 'card' || /card/i.test(z.n || '') }),
        loan: ((Dd.port && Dd.port.debts) || []).some(function (z) { return z.cat !== 'card' }) } },
    alloc: function (Dd, save, id, kind, sub, name, done) { D = Dd; init(); var t = M.tx.filter(function (y) { return y.id === id })[0]; if (!t) { done && done(0); return }
      var fin = function (ok) { if (ok) { M = Dd.money; save && save() } done && done(ok) };
      if (kind === 'exp') { t.c = sub; if (t.c === 'Other') t.uo = 1; else delete t.uo; learn(t.n, t.c); return fin(1) }
      if (kind === 'inv' && (sub === '__later' || /^later:/.test(sub))) { M.pend = M.pend || []; M.pend.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d: t.d, v: +t.v, n: (name || '').trim() || t.n || 'Transfer', k: /^later:/.test(sub) ? sub.slice(6) : '' }); M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }
      if (kind === 'inv') { var P = Dd.port = Dd.port || {}, A = P.assets = P.assets || [], a = null;
        if (/^new:/.test(sub)) { var c = sub.slice(4); a = { n: (name || '').trim() || ({ crypto: 'Crypto', shares: 'Shares', gold: 'Gold', inv: 'Investment' }[c] || 'Investment'), cat: c, v: 0, op: 0, at: td() }; A.push(a) } else a = A[+sub];
        if (!a) return fin(0); a.v = Math.round(((+a.v || 0) + +t.v) * 100) / 100; a.op = Math.round(((+a.op || 0) + +t.v) * 100) / 100;
        M.inv = M.inv || []; M.inv.push({ d: t.d, v: +t.v, to: a.n, n: t.n || '' }); if (M.inv.length > 200) M.inv = M.inv.slice(-200);
        M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }
      if (kind === 'lent') { var P2 = Dd.port = Dd.port || {}, A2 = P2.assets = P2.assets || [], who = (name || '').trim() || 'someone', la = A2.filter(function (a) { return a.lent && a.n === 'Lent to ' + who })[0];
        if (!la) { la = { n: 'Lent to ' + who, cat: 'other', v: 0, op: 0, lent: 1, at: td() }; A2.push(la) } la.v = Math.round(((+la.v || 0) + +t.v) * 100) / 100; la.op = la.v;
        M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }
      if (kind === 'back') { M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }
      if (kind === 'sav') { if (/^new:/.test(sub)) { var PB = Dd.port = Dd.port || {}, AB = PB.assets = PB.assets || []; AB.push({ n: (name || '').trim() || 'Savings account', cat: 'bank', v: 0, at: td() }); sub = String(banks(Dd).length - 1) } kind = 'xfer' }
      if (kind === 'xfer' && /^card:/.test(sub) && String(t.d || '') > td()) t.d = td();   // a payment can't be in the future
      if (kind === 'xfer' && /^card:/.test(sub)) { var DLc = (Dd.port && Dd.port.debts) || [], dc = DLc[+sub.slice(5)]; if (!dc) return fin(0);
        if ((dc.log || []).some(function (l) { return l.k === 'cpay' && Math.abs((+l.v || 0) - +t.v) < 0.011 && Math.abs(dd(l.d, String(t.d).slice(0, 10))) <= 3 })) { M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }   // the card's own SMS already lowered it: same money, counted once
        var vv = +t.v, owe = +(dc.base != null ? dc.base : dc.bal) || 0, bb = Math.max(0, Math.round((owe - vv) * 100) / 100); dc.bal = dc.base = bb; dc.at = td(); if (dc.stmt) stmtPay(dc, vv, t.d) (dc.log = dc.log || []).push({ d: t.d, v: vv, k: 'cpay', b: bb, w: 'paid' }); if (dc.log.length > 40) dc.log = dc.log.slice(-40);
        var tk = t.bo || (t.im === 2 && !t.cc && t.bo !== 0), BB = banks(Dd), bi2 = -1; if (!tk && BB.length) { bi2 = t.bi != null && BB[t.bi] ? t.bi : BB.indexOf(BB.slice().sort(function (x, y) { return y.v - x.v })[0]); BB[bi2].v = Math.round(((+BB[bi2].v || 0) - vv) * 100) / 100 }
        M.xfer = M.xfer || []; M.xfer.push({ d: t.d, v: vv, f: tk ? 'Bank (SMS)' : bi2 >= 0 ? BB[bi2].n : 'Cash', t: dc.n, n: 'Credit card payment', cp: 1 }); if (M.xfer.length > 200) M.xfer = M.xfer.slice(-200);
        var CP = M.cpl = M.cpl || []; CP.push({ v: vv, d: t.d, bi: bi2, ex: 1 }); if (CP.length > 60) CP.splice(0, CP.length - 60);
        M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }
      if (kind === 'xfer' && /^loan:/.test(sub)) { var DLl = (Dd.port && Dd.port.debts) || [], dl = DLl[+sub.slice(5)]; if (!dl) return fin(0); return debtPay(Dd, dl, { v: +t.v, t: t, pick: DLl.filter(function (z) { return z.cat !== 'card' }) }, fin) }
      if (kind === 'xfer') { if (sub === 'cpay') return cardPaySheet(Dd, t, fin);
        if (sub === 'dpay') { var DL = ((Dd.port && Dd.port.debts) || []).filter(function (z) { return z.cat !== 'card' }); return debtPay(Dd, debtOf(Dd, { n: t.n, k: 'lpay' }) || DL[0], { v: +t.v, t: t, pick: DL }, fin) }
        var B = banks(Dd), to = +sub; if (!B[to]) return fin(0);
        var took = t.bo || (t.im === 2 && !t.cc && t.bo !== 0), fi = t.bi != null && B[t.bi] ? t.bi : B.indexOf(B.slice().sort(function (x, y) { return y.v - x.v })[0]);
        if (fi === to) fi = B.findIndex(function (x, i) { return i !== to });
        if (took && B[fi]) B[fi].v = Math.round(((+B[fi].v || 0) + +t.v) * 100) / 100;   // undo what the bank message already took off, then move it properly
        if (fi >= 0) xferMove(Dd, +t.v, fi, to, t.d, t.n); else { B[to].v = Math.round(((+B[to].v || 0) + +t.v) * 100) / 100 }
        M.tx = M.tx.filter(function (y) { return y !== t }), tomb(D, t); return fin(1) }
      fin(0) },
    // ⏳ money sent to invest, split later into assets (e.g. AED 5,000 to OKX → ETH + XRP) (Sam, 1 Jan 2027)
    pendSplit: function (Dd, save, pid, parts, done) { D = Dd; init(); var p = (M.pend || []).filter(function (x) { return x.id === pid })[0]; if (!p) { done && done(0); return }
      var P = Dd.port = Dd.port || {}, A = P.assets = P.assets || [], used = 0;
      parts.forEach(function (q) { var v = Math.round(+q.v * 100) / 100; if (!(v > 0)) return; var a = null;
        if (/^new:/.test(q.sub)) { var c = q.sub.slice(4), nm = (q.name || '').trim(); a = A.filter(function (x) { return x.cat === c && nm && x.n.toLowerCase() === nm.toLowerCase() })[0]; if (!a) { a = { n: nm || 'Investment', cat: c, v: 0, op: 0, at: td() }; A.push(a) } } else a = A[+q.sub];
        if (!a) return; a.v = Math.round(((+a.v || 0) + v) * 100) / 100; a.op = Math.round(((+a.op || 0) + v) * 100) / 100; used += v;
        M.inv = M.inv || []; M.inv.push({ d: p.d, v: v, to: a.n, n: p.n }) });
      p.v = Math.round((p.v - used) * 100) / 100; if (p.v <= 0.5) M.pend = M.pend.filter(function (x) { return x !== p });
      save && save(); done && done(1) },
    xferMove: function (Dd, save, v, fi, ti, d, note) { D = Dd; init(); xferMove(Dd, +v, fi, ti, d, note); save && save() },
    // 🗑 remove a bank account (Sam, 1 Jan 2027): its money can move into another account; every payment and transfer that named it follows along
    bankRemove: function (Dd, save, ai, toAi) { D = Dd; init(); var A = Dd.port.assets, a = A[ai], T = toAi != null && toAi >= 0 ? A[toAi] : null; if (!a || a.cat !== 'bank') return 0;
      var B0 = banks(Dd), oi = B0.indexOf(a), tiOld = T ? B0.indexOf(T) : -1;
      if (T) { T.v = Math.round(((+T.v || 0) + (+a.v || 0)) * 100) / 100; T.at = td() }
      var fix = function (o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(fix); return } ['f', 't', 'into', 'acct', 'from', 'to'].forEach(function (k) { if (o[k] === a.n && typeof o[k] === 'string') o[k] = T ? T.n : o[k] }); if (typeof o.bi === 'number') { if (o.bi === oi) { if (tiOld >= 0) o.bi = tiOld > oi ? tiOld - 1 : tiOld; else delete o.bi } else if (o.bi > oi) o.bi-- } Object.keys(o).forEach(function (k) { var v = o[k]; if (v && typeof v === 'object') fix(v) }) };
      fix(Dd.money); if (Array.isArray(Dd.money.xfer)) Dd.money.xfer = Dd.money.xfer.filter(function (x) { return !(x.f && x.f === x.t) }); ((Dd.goals || []).concat(Dd.goal ? [Dd.goal] : [])).forEach(function (g) { if (g && g.fund) fix(g.fund) });
      var PS = Dd.port.set = Dd.port.set || {}; if (PS.commInto === a.n) PS.commInto = T ? T.n : '';
      if (a.gfund) { var gg = a.gfund === 'main' ? Dd.goal : (Dd.goals || []).filter(function (g) { return g && g.id === a.gfund })[0]; if (gg) { delete gg.fund; gg.noAutoFund = 1 } }   // a removed goal account stays removed; the goal itself is kept
      Dd.port.assets = A.filter(function (x) { return x !== a }); save && save(); return 1 },
    balIn: function (Dd, save, c4, v, d) { D = Dd; init(); var m = balIn(Dd, c4, v, d); save && save(); return m },
    pend: function (Dd) { D = Dd; init(); return M.pend || [] },
    // the asset form in Portfolio was filled in for money that arrived for it (Sam, 1 Jan 2027)
    pendDone: function (Dd, save, pid, v, to) { D = Dd; init(); var p = (M.pend || []).filter(function (x) { return x.id === pid })[0]; if (!p) return; var u = Math.min(p.v, +v > 0 ? +v : p.v);
      M.inv = M.inv || []; M.inv.push({ d: p.d, v: u, to: to || '', n: p.n }); p.v = Math.round((p.v - u) * 100) / 100; if (p.v <= 0.5) M.pend = M.pend.filter(function (x) { return x !== p }); save && save() },
    stmtLeft: stmtLeft,
    setBal: function (Dd, save, i, b) { D = Dd; init(); var d = ((Dd.port && Dd.port.debts) || [])[i]; if (!d || !(b >= 0)) return; d.bal = d.base = Math.round(b * 100) / 100; d.at = td(); save && save() },
    cardDues: function (Dd) { D = Dd; init(); return cardDues(Dd) },
    setStmt: function (Dd, save, i, v, min, due) { D = Dd; init(); var d = ((Dd.port && Dd.port.debts) || [])[i]; if (!d) return; if (v > 0) { var old = d.stmt || {}; d.stmt = { v: +v, min: +min || 0, due: due || '', at: old.at || td(), paid: old.due === (due || '') ? +old.paid || 0 : 0, pays: old.due === (due || '') ? old.pays : undefined } } else delete d.stmt; save && save(); stmtRems(Dd) },
    txs: function (Dd) { D = Dd; init(); return M.tx },
    pullSpends: pullSpends, spendSetup: function (Dd, kk) { D = Dd; k = kk; init(); spendSetup() },
    tiles: function (Dd, kk, keys, title) { D = Dd; k = kk; init(); try { if (M.hh && M.hh.on && kk.S && kk.S.t && (!M.hh.sent || Date.now() - M.hh.sent > 18e5)) { M.hh.sent = Date.now(); setTimeout(function () { hhPush() }, 1500) } } catch (e) {} return toolsCard(keys, title) },
    // Apps › Astrology opens the same full reading (Sam, 12 Dec 2026)
    astro: function (Dd, kk, ty) { D = Dd; k = kk; init(); astroDeep(ty) },
    inq: function (Dd, save, done) { D = Dd; init(); inqSheet(Dd, save, done) },
    held: function (Dd, save, done) { D = Dd; init(); heldSheet(Dd, save, done) },
    homeLine: function (Dd, kk, el, vals) { D = Dd; k = kk; init(); if (!M.showHome) return; var hc = homeCur(), b = CUR(); if (hc === b) return;
      rate(b, hc, function (r) { if (!r || !el.isConnected) return; var p = document.createElement('p'); p.className = 'sub'; p.setAttribute('data-aed', '1'); p.style.cssText = 'font-size:12.5px;margin:6px 0 0;text-align:center';
        p.textContent = '≈ ' + hc + ' ' + Math.round(vals.left * r).toLocaleString('en-US') + ' left over · net worth ' + hc + ' ' + Math.round(vals.nw * r).toLocaleString('en-US'); var g = el.querySelector('.grid2'); if (g) g.parentNode.insertBefore(p, g.nextSibling) }) },
    quickSpend: function (Dd, kk) { D = Dd; k = kk; init(); quickSpend() }
  };
})();
