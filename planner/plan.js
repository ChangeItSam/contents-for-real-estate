// Goal Plan: turns the yearly money goal into yearly, monthly, weekly and daily tasks for the user's work,
// tracks what is done per period, and reports what is pending (for the ticker, Home and reminders).
(function () {
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function monday(d) { d = new Date(d || new Date()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d }
  function keys(d) { d = d || new Date(); return { d: 'd:' + dkey(d), w: 'w:' + dkey(monday(d)), m: 'm:' + d.getFullYear() + '-' + pad(d.getMonth() + 1), y: 'y:' + d.getFullYear() } }
  var PER = { d: ['Daily', 'Today', '☀️'], w: ['Weekly', 'This week', '📆'], m: ['Monthly', 'This month', '🗓️'], y: ['Yearly', 'This year', '🏆'] };

  // ---------- professions ----------
  var PRO = {
    realestate: { label: 'Real estate agent (off-plan)', unit: 'deal', money: 'commission' },
    sales: { label: 'Sales / business owner', unit: 'client', money: 'revenue' },
    employee: { label: 'Salaried: save toward my goal', unit: 'saving', money: 'savings' },
    general: { label: 'Other profession: my own numbers', unit: 'result', money: 'income' }
  };
  // only real estate agents/brokers get Sam's agent setup; everyone else tracks their own numbers (Sam, 6 Dec 2026)
  function isAgent(D) { var r = (D.prof && (D.prof.role + ' ' + (D.prof.ind || ''))) || ''; return /real estate|broker|realtor|property consultant|property agent/i.test(r) }
  var SUG = [[/real estate|broker/i, ['Calls made', 'WhatsApp follow-ups', 'Viewings done']],
    [/beautician|hair|barber|nail|makeup|spa|massage/i, ['Clients served', 'Earned today (AED)', 'Tips earned (AED)', 'New bookings']],
    [/tailor/i, ['Orders finished', 'Earned today (AED)', 'New customers']],
    [/waiter|waitress|barista|housekeeping|hotel|hospitality|cabin|airline/i, ['Tips earned (AED)', 'Extra hours or shifts', 'Hours learning']],
    [/chef|cook|baker|restaurant/i, ['Extra hours or shifts', 'Orders on the side', 'Hours learning a skill']],
    [/blacksmith|welder|electrician|plumber|carpenter|mason|painter|ac technician|mechanic|construction|technician/i, ['Jobs done', 'Earned today (AED)', 'Overtime hours', 'Hours learning a skill']],
    [/taxi|delivery|truck|bus|driver|logistic/i, ['Trips done', 'Earned today (AED)', 'Fuel spent (AED)']],
    [/security|cleaner|gardener|domestic|caregiver|nanny/i, ['Overtime hours', 'Side-job earnings (AED)', 'Hours learning a skill']],
    [/farmer|farming/i, ['Harvest sold (AED)', 'Hours worked', 'Costs paid (AED)']],
    [/shop|retail/i, ['Sales today (AED)', 'New customers', 'Stock ordered (AED)']],
    [/content creator|influencer|photographer/i, ['Posts published', 'Clients or shoots', 'Followers gained']],
    [/fitness|tutor/i, ['Sessions given', 'Earned today (AED)', 'New clients']],
    [/sales/i, ['Calls made', 'Meetings booked', 'Proposals sent', 'Sales closed']], [/business owner|self-employed/i, ['New customers', 'Sales today (AED)', 'Marketing posts', 'Leads received']],
    [/freelanc/i, ['Pitches sent', 'Hours billed', 'Invoices sent']], [/marketing/i, ['Posts published', 'Leads generated', 'Hours learning']], [/student/i, ['Study hours', 'Job or internship applications', 'Pages read']],
    [/looking for work/i, ['Job applications', 'Interviews', 'Hours learning a skill']], [/retired/i, ['AED saved today', 'Walks', 'Pages read']],
    [/\bit\b|software|engineer|lawyer|accountant|banker/i, ['Hours learning a skill', 'Side-project hours', 'Job applications']], [/nurse|doctor|pharmac|lab tech|health/i, ['Extra shifts', 'Hours studying', 'Workouts']],
    [/teacher|education/i, ['Tutoring hours', 'Lessons prepared', 'Pages read']],
    [/homemaker|housewife/i, ['AED saved on shopping', 'Home business orders', 'Hours learning']]];
  function sugFor(D) { var r = (D.prof && (D.prof.role + ' ' + (D.prof.ind || ''))) || '', out = []; SUG.some(function (x) { if (x[0].test(r)) { out = x[1].slice(); return true } }); return out.concat(['AED saved today', 'No-spend day (1 = yes)', 'Side-income hours', 'Pages read']).filter(function (v, i, a) { return a.indexOf(v) === i }).slice(0, 7) }

  function init(D) {
    var p = D.plan = D.plan || {};
    var busy = (p.deals || []).length || Object.keys(p.sub || {}).length || (p.cm || []).length;
    if (!p.pro) p.pro = isAgent(D) ? 'realestate' : 'general';
    else if (p.pro === 'realestate' && !p.proSet && !busy && !isAgent(D)) { p.pro = 'general'; if (p.target === 600000) p.target = 0 }
    else if (p.pro === 'general' && !p.proSet && isAgent(D)) { p.pro = 'realestate'; if (!p.target) p.target = 600000 }
    if (p.target == null) p.target = p.pro === 'realestate' && window.PLADMIN ? 600000 : 0;
    // members start fresh: Sam's own 600K target is never their default (Sam, 6 Dec 2026)
    if (!window.PLADMIN && !p.set && !busy && p.target === 600000) p.target = 0;
    if (p.pro === 'general' && p.target === 600000 && !busy && !p.set) p.target = 0;
    if (p.perDeal == null) p.perDeal = 25000;
    if (!p.r) p.r = { raw: 800, q: 40, m: 4 };
    if (!p.days) p.days = 6;
    p.log = p.log || {}; p.done = p.done || {}; p.extra = p.extra || { d: [], w: [], m: [], y: [] }; p.off = p.off || {}; p.deals = p.deals || [];
    return p;
  }

  // numbers for each period, from the yearly target and the user's own funnel (raw leads → qualified → meetings → 1 deal)
  function nums(p) {
    var N = Math.max(1, Math.ceil(p.target / Math.max(1, p.perDeal))), wk = N / 52, dd = wk / p.days;
    var r = p.r;
    return {
      N: N, y: { deals: N, meet: N * r.m, q: N * r.q, raw: N * r.raw },
      m: { deals: Math.max(1, Math.ceil(N / 12)), meet: Math.ceil(N * r.m / 12), q: Math.ceil(N * r.q / 12), raw: Math.ceil(N * r.raw / 12) },
      w: { deals: Math.ceil(wk * 10) / 10, meet: Math.max(1, Math.ceil(wk * r.m)), q: Math.max(1, Math.ceil(wk * r.q)), raw: Math.max(1, Math.ceil(wk * r.raw)) },
      d: { meet: 0, q: Math.max(1, Math.ceil(dd * r.q)), raw: Math.max(1, Math.ceil(dd * r.raw)) }
    };
  }

  // the user's own daily numbers (e.g. Calls made, Messages sent): {id:'c_…', n:'title', off:1 when removed}
  function myNums(p) { return (p.cm || []).filter(function (c) { return !c.off }) }
  function keysOf(p) { return (p.pro === 'general' ? [] : ['raw', 'q', 'meet']).concat(myNums(p).map(function (c) { return c.id })) }

  // sum of the logged numbers in a period
  function sum(p, per, d) {
    d = d || new Date(); var k = keys(d)[per].slice(2), t = { raw: 0, q: 0, meet: 0, deals: 0, eoi: 0 };
    Object.keys(p.log).forEach(function (day) {
      var x = new Date(day + 'T12:00:00'), kk = keys(x)[per].slice(2); if (kk !== k) return; var L = p.log[day];
      t.raw += +L.raw || 0; t.q += +L.q || 0; t.meet += +L.meet || 0; t.deals += +L.deals || 0; t.eoi += +L.eoi || 0;
      Object.keys(L).forEach(function (x) { if (x.indexOf('c_') === 0) t[x] = (t[x] || 0) + (+L[x] || 0) });
    });
    return t;
  }


  // ---------- EOIs and deals (Sam, 5 Dec 2026): each one recorded with its details, so totals add up everywhere ----------
  var BEDS = ['Studio', '1 bed', '2 bed', '3 bed', '4 bed', '5+ bed', 'Townhouse', 'Villa', 'Plot', 'Office/retail'];
  function yr(d) { return String(d || '').slice(0, 4) }
  function dealStats(p, year) {
    year = year || String(new Date().getFullYear());
    var ds = p.deals.filter(function (x) { return x.t === 'deal' && yr(x.date) === year }).concat((p.pastc || []).filter(function (x) { return yr(x.cd || x.date) === year })), es = p.deals.filter(function (x) { return x.t === 'eoi' && yr(x.date) === year });
    return { n: ds.length, vol: ds.reduce(function (a, x) { return a + (+x.amt || 0) }, 0), comm: ds.reduce(function (a, x) { return a + (+x.comm || 0) }, 0),
      eoi: es.length, open: es.filter(function (x) { return !x.st }).length, won: es.filter(function (x) { return x.st === 'won' }).length, lost: es.filter(function (x) { return x.st === 'lost' }).length };
  }

  // ---------- commission: due when a deal closes, usually paid in 1–6 months (about 3) ----------
  function addMo(d, n) { var x = new Date(d + 'T12:00:00'), day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return dkey(x) }
  function addDy(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return dkey(x) }
  function commDue(x) { return x.due || addMo(x.date, 3) }
  // reminders: monthly for the first 3 months after the deal, then every 15 days until it is received
  function nextRem(x, from) { for (var k = 1; k <= 3; k++) { var m = addMo(x.date, k); if (m > from) return m } return addDy(from, 15) }
  function commOpen(p) { return p.deals.filter(function (x) { return x.t === 'deal' && !x.rcv }) }
  function commAsk(p) { var td = dkey(); return commOpen(p).filter(function (x) { return (x.nr || addMo(x.date, 1)) <= td }) }
  // commission can come in parts: each part is counted and celebrated, reminders go on until it is fully paid (Sam, 6 Dec 2026)
  function parts(x) { return x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0, proof: x.proof }] : []) }
  function paid(x) { return parts(x).reduce(function (t, q) { return t + (+q.amt || 0) }, 0) }
  function left(x) { return Math.max(0, (+x.comm || 0) - paid(x)) }
  function setPending(D, x) { var PS = D.port && D.port.set; if (!PS) return; PS.pending = (PS.pending || []).filter(function (q) { return q.deal !== x.id }); if (!x.rcv && left(x) > 0) PS.pending.push({ n: 'Commission: ' + (x.proj || x.dev || 'deal'), amt: left(x), deal: x.id }) }
  function commAcc(D) { var A = (D.port && D.port.assets) || [], into = D.port && D.port.set && D.port.set.commInto, by = function (n) { return n ? A.filter(function (a) { return a.cat === 'bank' && a.n === n })[0] : null }; return by(into) || by('Commission received') || null }
  window.PLCOMMACC = commAcc;
  function rcvComm(D, x, amt, when, banked) {   // banked: the money is already in the account (bank SMS), so the balance isn't added twice (Sam, 2 Jan 2027)
    amt = Math.max(0, +amt || left(x) || +x.comm || 0); when = when || dkey();
    D.port = D.port || { assets: [], debts: [], snaps: [], set: {} }; D.port.set = D.port.set || {};
    var A = D.port.assets = D.port.assets || [], acc = commAcc(D);   // the account your commission lands in (Sam, 1 Jan 2027: CBD or ENBD, not a separate "account")
    if (!banked) { if (!acc) { acc = { n: 'Commission received', cat: 'bank', v: 0, r: 0 }; A.push(acc) } acc.v = (+acc.v || 0) + amt; acc.at = dkey() }
    x.parts = parts(x).concat([{ d: when, amt: amt, proof: x.proof }]); var pd = paid(x);
    if (!+x.comm || pd >= +x.comm) { x.rcv = when; x.rcvAmt = pd; if (window.FX) FX.win(x.parts.length > 1 ? 'Commission fully paid! 💰🏆' : 'Commission received! 💰', 'AED ' + fmt(amt) + ' · ' + (x.proj || x.dev || 'deal')) }
    else { delete x.rcv; x.rcvAmt = pd; x.nr = addDy(dkey(), 15); if (window.FX) FX.win('Part payment received! 💰', 'AED ' + fmt(amt) + ' in · AED ' + fmt(left(x)) + ' still to come. I\'ll keep reminding you.') }
    setPending(D, x);
  }
  function undoPart(D, x) {
    var P = parts(x); if (!P.length) return; if (window.GROW && GROW.unsplit) GROW.unsplit(D, 'c_' + x.id + (x.parts && P.length > 1 ? '_' + (P.length - 1) : '')); var last = P[P.length - 1], acc = commAcc(D);
    if (acc) acc.v = Math.max(0, (+acc.v || 0) - (+last.amt || 0)); x.parts = P.slice(0, -1); delete x.rcv; x.rcvAmt = paid(x); if (!x.parts.length) { delete x.parts; delete x.rcvAmt; delete x.proof } setPending(D, x);
  }

  // proof first: how it came in, then confirm; only then it counts (and the party poppers)
  function rcvForm(D, x, done) {
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(3,8,20,.78);display:flex;align-items:center;justify-content:center;padding:16px';
    o.innerHTML = '<div class="card" style="max-width:420px;width:100%;max-height:92vh;overflow:auto;margin:0"><div class="h2">💰 Commission received</div><p class="sub"><b>' + esc(x.proj || x.dev || 'Deal') + '</b> · deal ' + x.date + ' · expected AED ' + fmt(x.comm) + '</p>' +
      '<label class="lbl">Amount received (AED)</label><input class="in" id="rpa" type="number" inputmode="numeric" value="' + (x.comm || '') + '">' +
      '<label class="lbl">How did it come in?</label><select class="sel" id="rpm"><option value="">Choose</option><option value="bank">Bank transfer</option><option value="cheque">Cheque</option><option value="cash">Cash</option></select>' +
      '<div id="rpb" style="display:none"><label class="lbl">Which bank?</label><input class="in" id="rpk" placeholder="e.g. Emirates NBD"></div>' +
      '<div id="rpc" style="display:none"><label class="lbl">Cheque number</label><input class="in" id="rpq" inputmode="numeric" placeholder="e.g. 000123"><label class="lbl">Cheque bank</label><input class="in" id="rpqb" placeholder="e.g. FAB"></div>' +
      '<label class="lbl">Date received</label><input class="in" id="rpd" type="date" value="' + dkey() + '" max="' + dkey() + '">' +
      '<label class="lbl">Reference / note (optional)</label><input class="in" id="rpn" placeholder="e.g. transfer ref, invoice no.">' +
      '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:14px"><input type="checkbox" id="rpok" style="width:20px;height:20px;margin-top:1px"> <span>I confirm this money is actually in my account / in my hand.</span></label>' +
      '<p class="sub" id="rpe" style="color:#ff8fa3;font-size:13px;min-height:16px;margin-top:6px"></p>' +
      '<div class="row" style="gap:8px;margin-top:6px"><button class="btn" id="rps" style="flex:1" disabled>✅ Submit</button><button class="btn ghost" id="rpx">Cancel</button></div></div>';
    document.body.appendChild(o);
    var g = function (id) { return document.getElementById(id) }, close = function () { o.remove() };
    var chk = function () { var m = g('rpm').value; g('rpb').style.display = m === 'bank' ? '' : 'none'; g('rpc').style.display = m === 'cheque' ? '' : 'none';
      var err = !(+g('rpa').value > 0) ? 'Add the amount.' : !m ? 'Choose how it came in.' : m === 'bank' && !g('rpk').value.trim() ? 'Which bank did it go into?' : m === 'cheque' && (!g('rpq').value.trim() || !g('rpqb').value.trim()) ? 'Add the cheque number and bank.' : !g('rpd').value ? 'Add the date.' : !g('rpok').checked ? 'Tick the box to confirm.' : '';
      g('rpe').textContent = err; g('rps').disabled = !!err; g('rps').style.opacity = err ? .45 : 1; return !err };
    ['rpa', 'rpm', 'rpk', 'rpq', 'rpqb', 'rpd', 'rpok'].forEach(function (id) { g(id).oninput = g(id).onchange = chk }); chk(); g('rpe').textContent = '';
    o.onclick = function (e) { if (e.target === o) close() }; g('rpx').onclick = close;
    g('rps').onclick = function () { if (!chk()) return; var m = g('rpm').value;
      x.proof = { how: m, bank: m === 'bank' ? g('rpk').value.trim() : m === 'cheque' ? g('rpqb').value.trim() : '', chq: m === 'cheque' ? g('rpq').value.trim() : '', note: g('rpn').value.trim(), at: new Date().toISOString() };
      var amt = g('rpa').value, when = g('rpd').value; close(); rcvComm(D, x, amt, when); done() };
  }
  function proofTxt(x) { var f = x.proof; if (!f) return ''; return f.how === 'cash' ? 'cash' : f.how === 'cheque' ? 'cheque #' + esc(f.chq) + ' · ' + esc(f.bank) : 'bank transfer · ' + esc(f.bank) }
  function commStats(p) {
    var td = dkey(), ym = td.slice(0, 7), nm = addMo(ym + '-01', 1).slice(0, 7), yr0 = td.slice(0, 4), ds = p.deals.filter(function (x) { return x.t === 'deal' });
    var got = function (f) { return ds.reduce(function (a, x) { return a + parts(x).filter(function (q) { return f(q.d) }).reduce(function (t, q) { return t + (+q.amt || 0) }, 0) }, 0) };
    var due = function (f) { return ds.filter(function (x) { return !x.rcv && f(commDue(x)) }).reduce(function (a, x) { return a + left(x) }, 0) };
    var mt = +p.commT || Math.round((+p.target || 0) / 12);
    return { mt: mt, yt: +p.target || mt * 12, month: got(function (d) { return d.slice(0, 7) === ym }), year: got(function (d) { return d.slice(0, 4) === yr0 }),
      thisDue: due(function (d) { return d.slice(0, 7) <= ym }), next: due(function (d) { return d.slice(0, 7) === nm }), pend: due(function () { return true }),
      late: ds.filter(function (x) { return !x.rcv && commDue(x) < td }).length, ym: ym, nm: nm };
  }
  // closed deals grouped by the month they closed, newest first, with the month's totals (Sam, 16 Dec 2026)
  function dMonths(ds) { var by = {}; ds.forEach(function (x) { var m = String(x.date || '').slice(0, 7) || '0000-00'; (by[m] = by[m] || []).push(x) });
    return Object.keys(by).sort().reverse().map(function (m) { var L = by[m].slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) }); return { m: m, L: L, sales: L.reduce(function (t, x) { return t + (+x.amt || 0) }, 0), comm: L.reduce(function (t, x) { return t + (+x.comm || 0) }, 0) } }) }
  // 🤝 this month's deals on Goals: the same records the goal meter and the Commission meter use
  function dealsCard(D, k) { var p = init(D), ym = dkey().slice(0, 7), L = p.deals.filter(function (x) { return x.t === 'deal' && String(x.date).slice(0, 7) === ym }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) }),
      sales = L.reduce(function (t, x) { return t + (+x.amt || 0) }, 0), comm = L.reduce(function (t, x) { return t + (+x.comm || 0) }, 0), noC = L.filter(function (x) { return !(+x.comm > 0) }).length;
    var c = k.card('<div class="h2">🤝 Deals this month · ' + L.length + '</div><p class="sub">' + MON(ym) + ' · sales AED ' + fmt(sales) + ' · commission <b style="color:#ffd23f">AED ' + fmt(comm) + '</b>' + (noC ? ' · <b style="color:#ff9f43">' + noC + ' without commission yet</b>' : '') + '</p>' +
      (L.length ? L.map(function (x) { return '<div class="li"><span style="font-size:20px">' + (x.rcv ? '✅' : '⏳') + '</span><span class="tx"><b>' + esc(x.proj || x.dev || 'Deal') + '</b>' + (x.dev && x.proj ? ' · ' + esc(x.dev) : '') + (x.beds ? ' · ' + esc(x.beds) : '') + '<br><small class="sub">' + x.date + (+x.amt ? ' · AED ' + fmt(x.amt) : '') + ' · commission ' + (+x.comm > 0 ? '<b style="color:#ffd23f">AED ' + fmt(x.comm) + '</b>' : '<b style="color:#ff9f43">not entered</b>') + (x.rcv ? ' · received' : '') + '</small></span></div>' }).join('') : '<p class="sub">No deals closed yet this month.</p>') +
      '<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" id="dcadd" style="flex:1">🤝 Record a closed deal</button><button class="btn ghost sm" id="dcall" style="flex:1">💼 All deals & commission ›</button></div>');
    c.id = 'dealsmo'; c.setAttribute('data-art', 'n=' + L.length + ' pd=' + L.filter(function (x) { return x.rcv }).length + ' ');
    c.querySelector('#dcadd').onclick = function () { pipe(D, k, 'deal', { pick: 1 }) };
    c.querySelector('#dcall').onclick = function () { pipe(D, k, 'deal'); return; k.go('money'); setTimeout(function () { var e = document.getElementById('mydeals') || document.getElementById('commeter'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 450) };
    return c }
  // 🤝 the deal pipeline in one sheet (Sam, 16 Dec 2026): 📝 open EOIs (booking form → booking amount → SPA, then convert),
  // 🤝 deals waiting for commission (commission, release date, received), 🏁 past deals (commission fully received)
  // 🔖 link pipeline EOIs to Lead to Deal (Sam, 18 Dec 2026): Lead Ref by source, stages L1 → E6 ticked, sample notes per stage
  var LRX = [['CL', 'Company lead', 'Company lead'], ['CLR', 'Company lead · repeat-buyer referral', 'Referral'], ['CLB', 'Company lead · repeat buyer', 'Company lead'], ['HL', 'Hot lead (company)', 'Company lead'], ['PR', 'Personal referral', 'Referral'], ['RF', 'Referral', 'Referral'], ['WA', 'WhatsApp', 'WhatsApp'], ['EM', 'Email', 'Email']];
  function lrxNext(C, px) { var mx = 0, re = new RegExp('^' + px + '(\\d{3,})$', 'i'); C.opps.forEach(function (o) { var m = String((o.xref && o.xref.no) || '').match(re); if (m) mx = Math.max(mx, +m[1]) }); return px + String(mx + 1).padStart(4, '0') }
  function lrxLinked(D, x) { var C = D.crm; return !!(x.crm && C && (C.opps || []).some(function (o) { return o.id === x.crm })) }
  function lrxGuess(x, used) { var n = String((x.proj || '') + ' ' + (x.dev || '')).toLowerCase();
    if (/palm\s*spring/.test(n)) return 'CL'; if (/lilac/.test(n)) return 'RF';
    if (/coral/.test(n)) { used.coral = (used.coral || 0) + 1; return used.coral === 1 ? 'WA' : 'PR' } return '' }
  // pipeline ticks → the linked lead's closing stages in Lead to Deal (Sam, 18 Dec 2026)
  function lrxSync(D, x) { if (!lrxLinked(D, x)) return; var o = D.crm.opps.filter(function (q) { return q.id === x.crm })[0], cv = x.cv || {}, c = o.close = o.close || {}, now = new Date().toISOString(), h = o.hist = o.hist || [];
    if (cv.bf && cv.bp) { if (!c.bk) { c.bk = { paid: 1, form: 1, amt: 0, d: cv.bp > cv.bf ? cv.bp : cv.bf, pipe: 1 }; h.push({ d: now, ev: 'Booked', why: 'Booking form signed and booking amount paid (ticked in the deal pipeline)' }) } }
    else if (c.bk && c.bk.pipe) delete c.bk;
    if (cv.spa) { if (!c.spa) { c.spa = { dp: 1, spa: 1, d: cv.spa, pipe: 1 }; h.push({ d: now, ev: 'SPASigned', why: 'Ticked in the deal pipeline' }) } }
    else if (c.spa && c.spa.pipe) delete c.spa;
    o.up = dkey() }
  function lrxMake(D, x, code, opt) { opt = opt || {};
    var B = window.BAE; if (!B) return null; var C = B.init(D), z = LRX.filter(function (r) { return r[0] === code })[0]; if (!z) return null;
    var nm = x.proj || x.dev || 'EOI', ref = lrxNext(C, code), d0 = x.date || dkey(), back = function (n) { var t = new Date(d0 + 'T10:00:00'); t.setDate(t.getDate() - n); return t };
    var c = B.addClient(C, { n: opt.name || ('Client · ' + nm), src: z[2] }), o = B.addOpp(C, c.id, { src: z[2] });
    o.xref = { no: ref, src: z[1] }; o.lrt = code; o.at = opt.sample ? dkey(back(21)) : d0; o.up = dkey(); o.lrx = 1;
    var bud = +x.price || 0, why = { CL: 'company lead', CLR: 'referral from one of my repeat buyers (company lead)', CLB: 'repeat buyer (company lead)', HL: 'hot company lead', PR: 'personal referral', RF: 'referral', WA: 'WhatsApp enquiry', EM: 'email enquiry' }[code];
    o.req = opt.sample ? { budget: bud, purpose: 'Investment', fin: 'Cash / payment plan', time: 'Now (launch)', loc: nm, beds: x.beds || '', dec: 'Client' } : { budget: bud, loc: nm, beds: x.beds || '' };
    o.q = { budget: 'yes', fin: 'yes', time: 'yes', eng: 'yes', auth: 'yes', match: 'yes' };
    o.props = [{ dev: x.dev || '', proj: x.proj || '', type: 'Apartment', price: bud, beds: x.beds || '', avail: true, src: 'Developer sales', ver: dkey(back(10)), unit: x.unit || '', fb: opt.sample ? 'Liked the layout and the payment plan' : '' }];
    o.proposals = [{ id: B.uid('P-'), v: 1, pi: 0, name: nm, price: bud, plan: 'Developer payment plan', st: 'accepted', at: dkey(back(3)), log: [] }];
    var S = B.STAGES, N = [
      [21, 'L1', 'Lead captured: ' + why + ', interested in ' + nm + '.', 'msg'],
      [20, 'E2', 'First call done the same day, then WhatsApp with the ' + nm + ' launch details. Two-way chat started.', 'reached'],
      [16, 'A3', 'Qualified: budget around AED ' + (bud ? Math.round(bud / 1000) + 'K' : 'confirmed') + ', ready with the booking amount, buying for investment, decides on their own.', 'reached'],
      [10, 'D4', 'Meeting held: walked through the brochure, floor plans' + (x.beds ? ' (' + x.beds + ')' : '') + ' and the payment plan. ' + nm + ' shortlisted.', 'meet'],
      [3, 'D5', 'Proposal sent with the price, payment plan and expected rent. Client accepted.', 'reached'],
      [0, 'E6', 'EOI' + (+x.amt ? ' of AED ' + Math.round(x.amt).toLocaleString('en-US') : '') + ' paid. Next: booking form, booking amount and SPA (tracked in the EOI pipeline).', 'reached']];
    o.hist = []; o.acts = [];
    N.forEach(function (r, i) { var t = (opt.sample ? back(r[0]) : back(0)).toISOString(), note = '🧪 Sample note: ' + r[2];
      o.hist.push(i ? { d: t, ev: 'SalesStageChanged', fr: S[i - 1][0], to: r[1], why: opt.sample ? r[2] : 'EOI logged in the deal pipeline' } : { d: t, ev: 'LeadCreated', to: 'L1', why: z[1] });
      if (opt.sample) o.acts.push({ d: t, type: r[3] === 'meet' ? 'meet' : r[3] === 'msg' ? 'wa' : 'call', out: r[3], note: note }) });
    o.hist.push({ d: back(0).toISOString(), ev: 'EOISubmitted', why: nm });
    o.stg = 5; o.eoi = { pid: x.id, st: 'submitted', amt: +x.amt || 0, proj: nm, at: d0 }; x.crm = o.id; lrxSync(D, x);
    var due = dkey(new Date(Date.now() + 2 * 864e5)); o.next = { act: 'EOI: check booking form, booking amount and SPA with ' + (x.dev || 'the developer'), due: due, time: '' }; try { B.task(C, o.id, 'eoi', due, o.next.act, '') } catch (e) {}
    return o }
  // 🎨 the pipeline's look (Sam, 20 Dec 2026): sticky header, segmented tabs, one card per EOI with facts, a 4-step timeline, commission strip
  var fmtK = function (n) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : fmt(n) };
  var PPCSS = 'html body .pp-sheet p.sub.pp-tip{font-size:13px!important;line-height:1.45!important;margin:2px 0 10px!important;opacity:.85}.pp-more{margin:10px 0 0;border-radius:12px;background:rgba(128,128,128,.08);padding:8px 10px}.pp-more summary{cursor:pointer;font:800 12.5px Montserrat,system-ui;list-style:none}.pp-more summary::-webkit-details-marker{display:none}.pp-more summary::after{content:" ▾";opacity:.6}.pp-more[open] summary::after{content:" ▴"}html body .ob-wel.pp-sheet{backdrop-filter:blur(10px) saturate(.9)!important;-webkit-backdrop-filter:blur(10px) saturate(.9)!important;background:rgba(10,18,34,.45)!important}html.lt body .ob-wel.pp-sheet{background:rgba(60,50,40,.28)!important}' + '.pp-sheet .pp-wrap{padding:0 2px 6px}.pp-head{position:sticky;top:0;z-index:3;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 2px 10px;margin:0 -2px;background:var(--card,#101a33);box-shadow:0 10px 14px -12px rgba(0,0,0,.6)}' +
    '.pp-head h2{margin:0;font-size:22px}.pp-k{font:800 10.5px Montserrat,system-ui;letter-spacing:.14em;text-transform:uppercase;color:#D4AF37}.pp-x{width:40px;height:40px;border-radius:50%;border:1px solid rgba(212,175,55,.6);background:transparent;color:inherit;font-size:16px;flex:none}' +
    '.pp-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(128,128,128,.12);margin:4px 0 10px}.pp-tabs button{border:0;border-radius:10px;padding:9px 4px;background:transparent;color:inherit;font:800 13px Montserrat,system-ui;opacity:.75}.pp-tabs button b{margin-left:6px;padding:1px 7px;border-radius:99px;background:rgba(128,128,128,.22);font-size:11.5px}.pp-tabs button.on{background:linear-gradient(180deg,#F3DC97,#C9A23F);color:#0E1F3D;opacity:1;box-shadow:0 2px 8px rgba(201,162,63,.35)}.pp-tabs button.on b{background:rgba(14,31,61,.15)}' +
    '.pp-tip{font-size:12.5px!important;margin:0 0 10px!important}.pp-card{border:1px solid rgba(212,175,55,.35);border-radius:18px;padding:14px;margin:0 0 12px;background:linear-gradient(180deg,rgba(212,175,55,.07),rgba(128,128,128,.04));box-shadow:0 6px 18px -10px rgba(0,0,0,.45)}.pp-card.ready{border-color:#3ce67a;box-shadow:0 0 0 1px rgba(60,230,122,.35) inset}' +
    '.pp-top{display:flex;gap:10px;align-items:flex-start}.pp-ti{flex:1;min-width:0}.pp-ti b{display:block;font:900 19px/1.2 Montserrat,system-ui}.pp-ti>span{display:block;font:600 13px Montserrat,system-ui;opacity:.75;margin-top:2px}.pp-ed{width:36px;height:36px;border-radius:12px;border:1px solid rgba(128,128,128,.35);background:transparent;flex:none;font-size:15px}' +
    '.pp-facts{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.pp-facts span{padding:5px 10px;border-radius:99px;background:rgba(128,128,128,.14);font:700 12px Montserrat,system-ui;white-space:nowrap}.pp-facts span.warn{background:rgba(255,181,71,.2);color:#E8A13A}' +
    '.pp-prog{border-radius:14px;padding:10px;background:rgba(128,128,128,.08)}.pp-pl{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12.5px}.pp-pl b{font:900 13.5px Montserrat,system-ui}.pp-pl span{opacity:.8;text-align:right}.pp-bar{height:6px;border-radius:99px;background:rgba(128,128,128,.22);margin:8px 0 10px;overflow:hidden}.pp-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#C9A23F,#F3DC97)}' +
    '.pp-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.pp-st{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px;border-radius:12px;border:1px dashed rgba(128,128,128,.45);background:transparent;color:inherit;font:700 11px/1.2 Montserrat,system-ui;text-align:center}.pp-st i{font-style:normal;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 13px Montserrat;border:1.5px solid rgba(128,128,128,.55)}.pp-st span small{display:block;font-weight:600;opacity:.7}.pp-st em{font-style:normal;font:800 10.5px Montserrat;opacity:.65}' +
    '.pp-st.dn{border:1px solid rgba(60,230,122,.55);background:rgba(60,230,122,.1)}.pp-st.dn i{background:#3ce67a;border-color:#3ce67a;color:#0E1F3D}.pp-st.dn em{opacity:1;color:#2fbf66}.pp-st.nx{border:1.5px solid #D4AF37;background:rgba(212,175,55,.12)}.pp-st.nx i{border-color:#D4AF37;color:#D4AF37}.pp-st.nx em{opacity:1;color:#D4AF37}' +
    '.pp-com{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:rgba(212,175,55,.12);border:1px solid rgba(212,175,55,.4);font:700 13px/1.45 Montserrat,system-ui;cursor:pointer}.pp-com.unset{background:rgba(255,181,71,.1);border-style:dashed;border-color:rgba(255,181,71,.6)}.pp-com.unset::after{content:"  ✏️ Set it";font-weight:900;color:#E8A13A}' +
    '.pp-act{display:flex;gap:8px;margin-top:10px;align-items:center}.pp-go{flex:1;padding:13px 10px;border-radius:14px;border:1.5px solid rgba(212,175,55,.7);background:transparent;color:inherit;font:800 14.5px Montserrat,system-ui}.pp-go.on{background:linear-gradient(180deg,#F3DC97,#C9A23F);color:#0E1F3D;border-color:#C9A23F;box-shadow:0 4px 12px -4px rgba(201,162,63,.6)}.pp-no{flex:none;padding:10px 8px;border:0;background:transparent;color:inherit;opacity:.6;font:700 12.5px Montserrat,system-ui;text-decoration:underline}';
  function pipe(D, k, tab, opt) {
    // 🤝 the quick side (Sam, 18 Dec 2026): ＋ Add EOI (lead source → Lead Ref, same lead in Lead to Deal) · 📝 EOIs: EOI form signed → EOI amount paid →
    // booking form signed → booking amount paid → convert · 🤝 Deals: booking + down payment logged, commission expected · SPA signed + full down payment paid
    // = deal confirmed → 🏁 Past deals, where only the commission is tracked
    if (!document.getElementById('ppcss')) { var cs = document.createElement('style'); cs.id = 'ppcss'; cs.textContent = PPCSS; document.head.appendChild(cs) }
    var p = init(D), o = document.createElement('div'); o.className = 'ob-wel pp-sheet'; o.setAttribute('data-noclamp', '1'); tab = tab || 'eoi'; opt = opt || {}; if (k && !k.cur) k = Object.assign({}, k, { cur: 'plan' });   // opened from Goals: closing goes back to Goals
    var STG = [['ef', '📝 EOI form signed'], ['ep', '💵 EOI amount paid'], ['bf', '✍️ Booking form signed'], ['bp', '💳 Booking amount paid']];
    var DST = [['spa', '📜 SPA signed'], ['dp', '💰 Full down payment paid']];
    var open = function (x) { return x.t === 'eoi' && (!x.st || x.st === 'submitted') };
    var conf = function (x) { return x.t === 'deal' && (x.cf || (!x.ds && x.rcv)) };
    var adding = !!opt.add, cvx = null, addD = !!opt.addDeal && !opt.pick, pick = !!opt.pick || !!opt.addDeal, noAsk = false, edx = null, addE = null, dsAsk = null, scanU = null, eoiSc = 0; try { if (autoLink(D, p)) setTimeout(function () { try { k.save() } catch (e) {} }, 0) } catch (e) {}
    var lref = function (x) { return lrxLinked(D, x) ? ((D.crm.opps.filter(function (q) { return q.id === x.crm })[0] || {}).xref || {}).no || '' : '' };
    var chip = function (x) { var r = lref(x); return r ? ' <span style="font-size:11px;padding:2px 7px;border-radius:9px;background:rgba(255,210,63,.18);white-space:nowrap">🔖 ' + esc(r) + '</span>' : '' };
    var lbl = function (t, inner) { return '<label style="flex:1;min-width:0;display:block"><small class="sub">' + t + '</small>' + inner + '</label>' };
    var edForm = function (x) { var dl = x.t === 'deal', df = p.cdef || {}, v = function (f, d) { return x[f] != null && x[f] !== '' ? x[f] : d };
      return '<div style="width:100%;display:flex;flex-direction:column;gap:6px;border:1px solid rgba(243,220,151,.55);border-radius:12px;padding:10px"><b>✏️ Edit details & commission</b>' +
        '<div class="row" style="gap:6px">' + lbl('Developer', '<input class="in" id="ed_dv" value="' + esc(x.dev || '') + '">') + lbl('Project', '<input class="in" id="ed_pj" value="' + esc(x.proj || '') + '">') + '</div>' +
        '<div class="row" style="gap:6px">' + lbl('Unit type', '<select class="sel" id="ed_bd"><option value="">Choose</option>' + BEDS.map(function (b) { return '<option' + (x.beds === b ? ' selected' : '') + '>' + b + '</option>' }).join('') + '</select>') + lbl('Unit no.', '<input class="in" id="ed_un" value="' + esc(x.unit || '') + '">') + '</div>' +
        '<div class="row" style="gap:6px">' + lbl('Client name', '<input class="in" id="ed_cn" value="' + esc(x.cn || '') + '">') + lbl(dl ? 'Booked on' : 'EOI date', '<input class="in" type="date" id="ed_dt" value="' + esc(x.date || '') + '">') + '</div>' +
        '<div class="row" style="gap:6px">' + lbl('Unit price (AED)', '<input class="in" id="ed_pr" inputmode="numeric" value="' + ((dl ? +x.amt : +x.price) || '') + '">') + (dl ? lbl('Booking amount (AED)', '<input class="in" id="ed_bk" inputmode="numeric" value="' + (+x.bk || '') + '">') : lbl('EOI amount (AED)', '<input class="in" id="ed_am" inputmode="numeric" value="' + (+x.amt || '') + '">')) + '</div>' +
        (dl ? '<div class="row" style="gap:6px">' + lbl('Booking %', '<input class="in" id="ed_bp" inputmode="decimal" value="' + (+(x.bk) && +(x.amt) ? Math.round(+(x.bk) / +(x.amt) * 10000) / 100 : '') + '" placeholder="e.g. 10">') + lbl('Down payment %', '<input class="in" id="ed_dp" inputmode="decimal" value="' + (+x.dpp || '') + '">') + '</div>' : '') +
        '<div class="lbl" style="margin-top:4px">💰 Commission</div>' +
        '<div class="row" style="gap:6px">' + lbl('Developer pays company %', '<input class="in" id="ed_cdp" inputmode="decimal" value="' + v('cdp', df.cdp || '') + '" placeholder="e.g. 4">') + lbl('Third party / referral (AED or %)', '<input class="in" id="ed_c3" value="' + (x.c3p != null && x.c3p !== '' ? x.c3p + '%' : v('c3', '')) + '" placeholder="0, 15000 or 20%">') + '</div>' +
        '<div class="row" style="gap:6px">' + lbl('My share from company %', '<input class="in" id="ed_csh" inputmode="decimal" value="' + v('csh', df.csh != null ? df.csh : 100) + '">') + lbl('My commission (AED)', '<input class="in" id="ed_cm" inputmode="numeric" value="' + (+x.comm || '') + '">') + '</div>' +
        '<div class="row" style="gap:6px">' + lbl('Commission expected by', '<input class="in" type="date" id="ed_du" value="' + esc(x.due || '') + '">') + '<span style="flex:1"></span></div>' +
        '<small class="sub" id="ed_sum"></small><div class="row" style="gap:6px"><button type="button" class="btn sm" id="ed_go" style="flex:2">Save</button><button type="button" class="btn ghost sm" id="ed_x" style="flex:1">Cancel</button></div><button type="button" class="btn ghost sm" id="ed_del" style="color:#c0392b;font-size:12.5px">🗑 Delete this ' + (dl ? 'deal' : 'EOI') + ' (duplicate or a mistake)</button></div>' };
    var draw = function () {
      var E = p.deals.filter(open).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) }),
        A = p.deals.filter(function (x) { return x.t === 'deal' && !conf(x) }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) }),
        P = p.deals.filter(conf).sort(function (a, b) { return (left(b) > 0) - (left(a) > 0) || String(b.cf || b.date).localeCompare(String(a.cf || a.date)) });
      var dd = function (v) { var d = new Date(v); return isNaN(d) ? esc(v) : d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + String(d.getFullYear()).slice(2) : '') };
      var nm = function (x) { return '<b>' + esc(x.proj || x.dev || (x.t === 'eoi' ? 'EOI' : 'Deal')) + '</b>' + (x.dev && x.proj ? ' · ' + esc(x.dev) : '') + (x.beds ? ' · ' + esc(x.beds) : '') + (x.cn ? ' · ' + esc(x.cn) : '') };
      var T = function (id, lab, n) { return '<button type="button" class="btn ' + (tab === id ? '' : 'ghost ') + 'sm" data-pt="' + id + '" style="flex:1;padding:8px 4px">' + lab + ' <b>' + n + '</b></button>' };
      var h = '<div class="pp-wrap" style="text-align:left;max-height:calc(100dvh - 40px);overflow:auto;overscroll-behavior:contain"><div class="pp-head"><div><div class="pp-k">Pipeline</div><h2>🤝 My deal pipeline</h2></div><button type="button" class="pp-x" data-px aria-label="Close">✕</button></div>' +
        '<div class="pp-tabs">' + [['eoi', '📝 EOIs', E.length], ['deal', '🤝 Deals', A.length], ['past', '🏁 Past', P.length + ((p.pastc || []).length)]].map(function (x) { return '<button type="button" data-pt="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '<b>' + x[2] + '</b></button>' }).join('') + '</div>';
      if (tab === 'eoi') {
        h += adding ? '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><b>＋ Add an EOI</b><small class="sub">Pick the lead if it is already in Lead to Deal. If not, pick where it came from: it gets a Lead Ref and the same lead appears in Lead to Deal.</small><button type="button" class="btn ghost sm" data-pscan>📄 Scan the EOI document instead of typing</button><div id="pa_scm" class="sub" style="font-size:12.5px"></div>' +
          (function () { var LL = ((D.crm && D.crm.opps) || []).filter(function (q) { return (q.life === 'active' || q.life === 'hold') && !q.deal && !q.eoi }); if (!LL.length) return ''; return lbl('Existing lead (optional)', '<select class="sel" id="pa_ld"><option value="">New lead</option>' + LL.slice(0, 60).map(function (q) { var c = (D.crm.clients || []).filter(function (z) { return z.id === q.cid })[0]; return '<option value="' + q.id + '">' + esc((c && c.n) || 'Lead') + ' · 🔖 ' + esc((q.xref && q.xref.no) || q.id) + '</option>' }).join('') + '</select>') })() +
          '<div class="row" style="gap:6px">' + lbl('Lead type', '<select class="sel" id="pa_lr"><option value="">Choose the lead type…</option>' + LRX.map(function (r) { return '<option value="' + r[0] + '">' + r[0] + ' · ' + r[1] + '</option>' }).join('') + '</select>') + lbl('Client name (optional)', '<input class="in" id="pa_cn" placeholder="e.g. Mr Ahmed">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Developer', '<input class="in" id="pa_dv" placeholder="e.g. Mira">') + lbl('Project', '<input class="in" id="pa_pj" placeholder="e.g. Coral Bay">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Unit type', '<select class="sel" id="pa_bd"><option value="">Choose</option>' + BEDS.map(function (b) { return '<option>' + b + '</option>' }).join('') + '</select>') + lbl('Unit no. (optional)', '<input class="in" id="pa_un" placeholder="e.g. B-1204">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Starting price (AED)', '<input class="in" id="pa_sp" inputmode="numeric" placeholder="e.g. 550000">') + lbl('Likely unit price (AED)', '<input class="in" id="pa_pr" inputmode="numeric" placeholder="e.g. 600000">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('EOI paid (AED)', '<input class="in" id="pa_am" inputmode="numeric" placeholder="e.g. 50000">') + lbl('Refundable?', '<select class="sel" id="pa_rf"><option value="">Choose</option><option>Yes</option><option>No</option></select>') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Joint buyer (optional)', '<input class="in" id="pa_jb" placeholder="e.g. Mrs Ahmed">') + lbl('Nationality (optional)', '<input class="in" id="pa_nt" placeholder="e.g. British">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Client mobile (optional)', '<input class="in" id="pa_ph" inputmode="tel" placeholder="e.g. 0501234567">') + lbl('Client email (optional)', '<input class="in" id="pa_em" inputmode="email" placeholder="name@email.com">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('EOI date', '<input class="in" id="pa_dt" type="date" value="' + dkey() + '">') + '<span style="flex:1"></span></div>' +
          '<div class="row" style="gap:6px"><button type="button" class="btn sm" id="pa_go" style="flex:2">Save EOI</button><button type="button" class="btn ghost sm" id="pa_x" style="flex:1">Cancel</button></div></div>'
          : '<div class="row" style="gap:6px"><button type="button" class="btn sm" data-padd style="flex:1">＋ Add an EOI</button><button type="button" class="btn ghost sm" data-pscan style="flex:1">📄 Scan EOI document</button></div>';
        h += '<p class="sub pp-tip" style="font-size:12.5px;line-height:1.45;margin:2px 0 10px">Tap each step as it happens. Once the booking form is signed and the booking amount is paid, convert it to a deal.</p>' + (E.length ? E.map(function (x) { var cv = x.cv || {}, n = STG.filter(function (s2) { return cv[s2[0]] }).length, ok = cv.bf && cv.bp;
          var nx = STG.filter(function (s2) { return !cv[s2[0]] })[0], ag = Math.max(0, ageDays(x.date)), dd = function (v) { var d = new Date(v); return isNaN(d) ? esc(v) : d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + String(d.getFullYear()).slice(2) : '') };
          return '<div class="pp-card' + (ok ? ' ready' : '') + '"><div class="pp-top"><div class="pp-ti"><b>' + esc(x.proj || x.dev || 'EOI') + '</b><span>' + [x.proj && x.dev ? esc(x.dev) : '', x.beds ? esc(x.beds) : '', x.cn ? esc(x.cn) : ''].filter(Boolean).join(' · ') + chip(x) + '</span></div><button type="button" class="pp-ed" data-ped="' + x.id + '" aria-label="Edit">✏️</button></div>' +
            '<div class="pp-facts"><span>🗓️ EOI ' + dd(x.date) + '</span><span class="' + (ag > 60 ? 'warn' : '') + '">⏳ ' + ag + ' day' + (ag === 1 ? '' : 's') + '</span>' + (+x.price ? '<span>🏷️ AED ' + fmtK(x.price) + '</span>' : '') + (+x.amt ? '<span>💵 EOI AED ' + fmtK(x.amt) + '</span>' : '') + (+x.sp && x.sp !== x.price ? '<span>🔻 From AED ' + fmtK(x.sp) + '</span>' : '') + (x.rf ? '<span>' + (x.rf === 'Yes' ? '↩️ Refundable' : '⛔ Non-refundable') + '</span>' : '') + '</div>' +
            '<div class="pp-prog"><div class="pp-pl"><b>' + n + ' of 4 steps</b><span>' + (nx ? 'Next: ' + nx[1].replace(/^\S+ /, '') : '✅ Ready to convert') + '</span></div><div class="pp-bar"><i style="width:' + (n / 4 * 100) + '%"></i></div>' +
            '<div class="pp-steps">' + STG.map(function (s2, si) { var dn = cv[s2[0]]; return '<button type="button" class="pp-st' + (dn ? ' dn' : nx && nx[0] === s2[0] ? ' nx' : '') + '" data-pcv="' + x.id + '|' + s2[0] + '"><i>' + (dn ? '✓' : si + 1) + '</i><span>' + s2[1].replace(/^\S+ /, '').replace(' signed', '').replace(' paid', '') + '<small>' + (/signed/.test(s2[1]) ? 'signed' : 'paid') + '</small></span><em>' + (dn ? dd(dn) : 'tap') + '</em></button>' }).join('') + '</div></div>' +
            (function () { var M = p.deals.filter(function (d) { return d.t === 'deal' && !d.eoi && !d.noEoi && eoiFor(p, d).indexOf(x) >= 0 }); return M.length ? '<div style="width:100%;border:1px dashed #ffd23f;border-radius:12px;padding:8px;font-size:13px">🔗 You already recorded a deal for ' + esc(x.proj) + '. Is it this EOI?' + M.map(function (d) { return '<button type="button" class="btn sm full" data-plk="' + x.id + '|' + d.id + '" style="margin-top:6px">✅ Yes: deal of ' + esc(d.date) + (+d.amt ? ' · AED ' + fmt(d.amt) : '') + (d.beds ? ' · ' + esc(d.beds) : '') + '</button>' }).join('') + '</div>' : '' })() +
            (edx === x.id ? edForm(x) : '<div class="pp-com' + (/not set/i.test(comLine(x)) ? ' unset' : '') + '" data-ped="' + x.id + '">' + comLine(x) + '</div>') +
            (cvx === x.id ? '<div style="width:100%;display:flex;flex-direction:column;gap:6px;border:1px solid rgba(243,220,151,.45);border-radius:12px;padding:10px"><b>🤝 Convert to a deal</b>' +
              '<div class="row" style="gap:6px">' + lbl('Booking %', '<input class="in" id="cv_bp" inputmode="decimal" value="' + (+(x.bk) && +(x.price || x.amt) ? Math.round(+(x.bk) / +(x.price || x.amt) * 10000) / 100 : '') + '" placeholder="e.g. 10">') + lbl('Booking amount (AED)', '<input class="in" id="cv_bk" inputmode="numeric" value="' + (+x.bk || '') + '" placeholder="e.g. 37000">') + lbl('Down payment %', '<input class="in" id="cv_dp" inputmode="decimal" value="' + (+x.dpp || 10) + '">') + '</div>' +
              '<div class="row" style="gap:6px">' + lbl('Property price (AED)', '<input class="in" id="cv_pr" inputmode="numeric" value="' + (+x.price || '') + '">') + lbl('Commission %', '<input class="in" id="cv_cr" inputmode="decimal" value="2">') + '</div>' +
              '<div class="row" style="gap:6px">' + lbl('My commission (AED)', '<input class="in" id="cv_cm" inputmode="numeric">') + lbl('Expected by', '<input class="in" id="cv_du" type="date" value="' + (function () { var d = new Date(); d.setDate(d.getDate() + 90); return dkey(d) })() + '">') + '</div>' +
              '<small class="sub" id="cv_sum"></small><div class="row" style="gap:6px"><button type="button" class="btn sm" id="cv_go" style="flex:2">✅ Save as a deal</button><button type="button" class="btn ghost sm" id="cv_x" style="flex:1">Cancel</button></div></div>'
            : '<div class="pp-act"><button type="button" class="pp-go' + (ok ? ' on' : '') + '" data-pcd="' + x.id + '">🤝 Convert to deal</button><button type="button" class="pp-no" data-pcl="' + x.id + '">Didn\'t go ahead</button></div>') + '</div>' }).join('') : '<p class="sub">No open EOIs.</p>') +
        (function () { var U = E.filter(function (x) { return !lrxLinked(D, x) }), used = {}; if (!U.length || !window.BAE) return '';
          return '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px;margin-top:8px"><b>🔖 Link ' + U.length + ' EOI' + (U.length > 1 ? 's' : '') + ' to Lead to Deal</b><small class="sub">Pick where each lead came from. Each gets a Lead Ref (e.g. CLB0001), stages L1 Locate → E6 Execute ticked, and a sample note for each stage that you can edit.</small>' +
            U.map(function (x) { var g = lrxGuess(x, used); return '<label style="display:flex;gap:6px;align-items:center"><span style="flex:1;min-width:0;font-size:13px">' + nm(x) + '</span><select class="sel" data-plx="' + x.id + '" style="flex:0 0 52%;min-width:0;font-size:12.5px"><option value="">Lead from…</option>' + LRX.map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === g ? ' selected' : '') + '>' + r[0] + ' · ' + r[1] + '</option>' }).join('') + '</select></label>' }).join('') +
            '<button type="button" class="btn sm full" data-plxgo>🔖 Create Lead Refs & tick the stages</button></div>' })() +
        '<button type="button" class="btn ghost sm full" data-pcen style="margin-top:8px">📝 Open Lead to Deal: EOIs, deals & logs ›</button>' }
      if (tab === 'deal') { var tc = A.reduce(function (t, x) { return t + left(x) }, 0);
        var OLD = A.filter(function (x) { return x.date && (Date.now() - new Date(x.date + 'T12:00:00').getTime()) / 864e5 > 60 }); if (OLD.length) h += '<button type="button" class="btn sm full" data-pmvall style="margin:0 0 8px">📁 Move ' + OLD.length + ' old deal' + (OLD.length === 1 ? '' : 's') + ' (booked over 2 months ago) to 🏁 Past deals</button>';
        var nmz = function (v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() }, inPast = function (q) { var c = ((D.crm && D.crm.clients) || []).filter(function (z) { return z.id === q.cid })[0], cn = nmz(c && c.n), pr = (q.props || [])[0] || {};   // a lead already in 🏁 Past deals is not offered again (Sam, 24 Dec 2026)
          return (p.pastc || []).some(function (z) { var u = z.ud || {}; return z.crm === q.id || (cn && nmz(z.cn) === cn) || (pr.proj && +pr.price && nmz(z.proj || u.proj).indexOf(nmz(pr.proj).split(' ').pop()) >= 0 && +(u.price || z.amt) === +pr.price) }) };
        if (pick && !addD) { var LL = ((D.crm && D.crm.opps) || []).filter(function (q) { return (q.life === 'active' || q.life === 'hold') && !q.deal && !(q.eoi && q.eoi.st !== 'cancelled' && q.eoi.st !== 'refunded') && !p.deals.some(function (z) { return z.crm === q.id }) && !inPast(q) }), cln = function (q) { var c = (D.crm.clients || []).filter(function (z) { return z.id === q.cid })[0]; return (c && c.n) || 'Lead' };
          h += '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px;border:1px solid #ffd23f;border-radius:14px;padding:10px"><b>🤝 Which one became a deal?</b>' +
            (E.length ? '<div class="lbl">📝 From an open EOI</div>' + E.map(function (x) { return '<button type="button" class="btn ghost sm full" data-pk="e|' + x.id + '" style="text-align:left">' + nm(x) + chip(x) + '<br><small class="sub">EOI ' + esc(x.date) + (+x.price ? ' · AED ' + fmt(x.price) : '') + '</small></button>' }).join('') : '') +
            (LL.length ? '<div class="lbl" style="margin-top:6px">👥 From a lead in Lead to Deal (no EOI)</div>' + LL.slice(0, 30).map(function (q) { var pr = (q.props || [])[0] || {}; return '<button type="button" class="btn ghost sm full" data-pk="l|' + q.id + '" style="text-align:left"><b>' + esc(cln(q)) + '</b> 🔖 ' + esc((q.xref && q.xref.no) || q.id) + (pr.proj ? '<br><small class="sub">' + esc(pr.proj) + (pr.price ? ' · AED ' + fmt(pr.price) : '') + '</small>' : '') + '</button>' }).join('') : '') +
            '<button type="button" class="btn sm full" data-pk="n|" style="margin-top:6px">＋ New deal (no EOI, no lead yet)</button>' + (window.UNIT && UNIT.pick ? '<button type="button" class="btn sm full" data-potp style="margin-top:6px">📄 Scan offer to purchase document to record a deal</button>' : '') + '<button type="button" class="btn ghost sm full" data-pk="x|">Cancel</button></div>' }
        h += addD ? '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><b>＋ Add a deal without an EOI</b><small class="sub">Booked directly (booking form signed, booking amount paid). It gets a Lead Ref and appears in Lead to Deal too.</small>' +
          '<div class="row" style="gap:6px">' + lbl('Lead from', '<select class="sel" id="ad_lr">' + LRX.map(function (r) { return '<option value="' + r[0] + '">' + r[0] + ' · ' + r[1] + '</option>' }).join('') + '</select>') + lbl('Client name (optional)', '<input class="in" id="ad_cn">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Developer', '<input class="in" id="ad_dv">') + lbl('Project', '<input class="in" id="ad_pj">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Unit type', '<select class="sel" id="ad_bd"><option value="">Choose</option>' + BEDS.map(function (b) { return '<option>' + b + '</option>' }).join('') + '</select>') + lbl('Property price (AED)', '<input class="in" id="ad_pr" inputmode="numeric">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Booking %', '<input class="in" id="ad_bp" inputmode="decimal" placeholder="e.g. 10">') + lbl('Booking amount (AED)', '<input class="in" id="ad_bk" inputmode="numeric">') + lbl('Down payment %', '<input class="in" id="ad_dp" inputmode="decimal" value="10">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Commission %', '<input class="in" id="ad_cr" inputmode="decimal" value="2">') + lbl('My commission (AED)', '<input class="in" id="ad_cm" inputmode="numeric">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Booked on', '<input class="in" id="ad_dt" type="date" value="' + dkey() + '">') + lbl('Commission expected by', '<input class="in" id="ad_du" type="date" value="' + (function () { var d = new Date(); d.setDate(d.getDate() + 90); return dkey(d) })() + '">') + '</div>' +
          '<div class="row" style="gap:6px"><button type="button" class="btn sm" id="ad_go" style="flex:2">Save deal</button><button type="button" class="btn ghost sm" id="ad_x" style="flex:1">Cancel</button></div></div>'
          : pick ? '' : '<div class="row" style="gap:6px"><button type="button" class="btn ghost sm" data-paddd style="flex:1">＋ Record a deal</button>' + (window.UNIT && UNIT.pick ? '<button type="button" class="btn sm" data-potp style="flex:1.2">📄 Scan offer to purchase</button>' : '') + '</div>';
        h += '<p class="sub pp-tip">Booked deals. Log the booking amount, down payment and commission. When the SPA is signed and the full down payment is paid, the deal is confirmed and moves to 🏁 Past.' + (tc ? ' <b style="color:#ffd23f">AED ' + fmt(tc) + ' commission expected.</b>' : '') + '</p>' + (A.length ? A.map(function (x, xi) { var ds = x.ds || {}, dpa = +x.amt && +x.dpp ? Math.round(x.amt * x.dpp / 100) : 0;
          /* 🤝 deal card in the same style as the EOI cards (Sam, 25 Dec 2026) */
          var D4 = [['bf', 'Booking form', 'signed', 'pbx', 1], ['bp', 'Booking amount', 'paid', 'pbx', 1], ['spa', 'SPA', 'signed', 'pds', ds.spa], ['dp', 'Down payment', 'paid', 'pds', ds.dp]], nd = 2 + (ds.spa ? 1 : 0) + (ds.dp ? 1 : 0), nxk = !ds.spa ? 'spa' : !ds.dp ? 'dp' : '';
          return '<div class="pp-card"><div class="pp-top"><div class="pp-ti"><small class="pp-k" style="display:block;margin-bottom:2px">Deal ' + (xi + 1) + ' of ' + A.length + '</small><b>' + esc(x.proj || x.dev || 'Deal') + '</b><span>' + [x.proj && x.dev ? esc(x.dev) : '', x.beds ? esc(x.beds) : '', x.cn ? esc(x.cn) : ''].filter(Boolean).join(' · ') + chip(x) + '</span></div><button type="button" class="pp-ed" data-ped="' + x.id + '" aria-label="Edit">✏️</button></div>' +
            '<div class="pp-facts"><span>🗓️ Booked ' + dd(x.date) + '</span>' + (+x.amt ? '<span>🏷️ AED ' + fmtK(x.amt) + '</span>' : '') + (+x.bk ? '<span>💳 Booking AED ' + fmtK(x.bk) + '</span>' : '') + (dpa ? '<span>💰 DP ' + x.dpp + '% · AED ' + fmtK(dpa) + '</span>' : '') + '</div>' +
            '<div class="pp-prog"><div class="pp-pl"><b>' + nd + ' of 4 steps</b><span>' + (nxk ? 'Next: ' + (nxk === 'spa' ? 'SPA signed' : 'full down payment') : '✅ Complete') + '</span></div><div class="pp-bar"><i style="width:' + (nd / 4 * 100) + '%"></i></div>' +
            '<div class="pp-steps">' + D4.map(function (s2, si) { var dn = s2[4], dt = s2[3] === 'pds' ? ds[s2[0]] : (ds[s2[0] === 'bp' ? 'ba' : 'bf'] || ''); return '<button type="button" class="pp-st' + (dn ? ' dn' : nxk === s2[0] ? ' nx' : '') + '" data-' + s2[3] + '="' + x.id + '|' + s2[0] + '"' + (s2[3] === 'pbx' ? ' title="Untick to move it back to EOIs"' : '') + '><i>' + (dn ? '✓' : si + 1) + '</i><span>' + s2[1] + '<small>' + s2[2] + '</small></span><em>' + (dn ? (typeof dt === 'string' && dt ? dd(dt) : 'done') : 'tap') + '</em></button>' }).join('') + '</div></div>' +
            (dsAsk && dsAsk.id === x.id ? (function () { var lab = dsAsk.k === 'spa' ? '📜 SPA signed on' : '💰 Full down payment paid on', had = ds[dsAsk.k]; return '<div style="width:100%;display:flex;flex-direction:column;gap:6px;border:1px dashed #ffd23f;border-radius:12px;padding:10px"><b>' + lab + '</b><input class="in" type="date" id="pds_dt" max="' + dkey() + '" value="' + esc(had || dkey()) + '"><small class="sub">' + ((dsAsk.k === 'spa' ? ds.dp : ds.spa) ? 'This is the last step: saving it completes the deal and moves it to 🏁 Past deals.' : 'When both the SPA and the full down payment are saved, the deal is completed and moves to 🏁 Past deals.') + '</small><div class="row" style="gap:6px"><button type="button" class="btn sm" id="pds_go" style="flex:2">💾 Save</button>' + (had ? '<button type="button" class="btn ghost sm" id="pds_un" style="flex:1">Untick</button>' : '') + '<button type="button" class="btn ghost sm" id="pds_x" style="flex:1">Cancel</button></div></div>' })() : '') +
            '<details class="pp-more"><summary>💳 Booking & down payment</summary><div class="row" style="gap:6px;width:100%;margin-top:6px">' + lbl('Booking %', '<input class="in" inputmode="decimal" data-pbp="' + x.id + '" value="' + (+(x.bk) && +(x.amt) ? Math.round(+(x.bk) / +(x.amt) * 10000) / 100 : '') + '" placeholder="10">') + lbl('Booking (AED)', '<input class="in" inputmode="numeric" data-pbk="' + x.id + '" value="' + (+x.bk || '') + '" placeholder="e.g. 37000">') + lbl('Down payment %', '<input class="in" inputmode="decimal" data-pdp="' + x.id + '" value="' + (+x.dpp || '') + '" placeholder="10">') + '</div></details>' +
            (edx === x.id ? edForm(x) : '<div class="pp-com' + (/not set/i.test(comLine(x)) ? ' unset' : '') + '" data-ped="' + x.id + '">' + comLine(x) + (x.due ? ' · expected by ' + dd(x.due) : '') + '</div>') + udBtn(x) +
            '<div class="pp-act"><span style="flex:1"></span><button type="button" class="pp-no" data-pmv="' + x.id + '">📁 Old, finished? Move to Past</button></div></div>' }).join('') : '<p class="sub">No booked deals waiting for the SPA.</p>') }
      if (tab === 'past') h += '<!--PCBOX--><p class="sub pp-tip">Confirmed deals (SPA signed, full down payment paid). Track the commission here: part payments are fine.</p>' + (P.length ? P.map(function (x) { var lf = left(x), pd = paid(x);
          /* 🏁 past deal card, same style as EOIs and Deals: commission received shown as a bar (Sam, 25 Dec 2026) */
          var cm = +x.comm || 0, rp = cm ? Math.min(1, (pd || (lf <= 0 ? cm : 0)) / cm) : 0;
          return '<div class="pp-card' + (cm && lf <= 0 ? ' ready' : '') + '"><div class="pp-top"><div class="pp-ti"><b>' + esc(x.proj || x.dev || 'Deal') + '</b><span>' + [x.proj && x.dev ? esc(x.dev) : '', x.beds ? esc(x.beds) : '', x.cn ? esc(x.cn) : ''].filter(Boolean).join(' · ') + chip(x) + '</span></div><span style="font-size:26px;flex:none">🏁</span></div>' +
            '<div class="pp-facts"><span>✅ Confirmed ' + dd(x.cf || x.date) + '</span>' + (+x.amt ? '<span>🏷️ AED ' + fmtK(x.amt) + '</span>' : '') + (x.due && lf > 0 ? '<span>⏳ Expected ' + dd(x.due) + '</span>' : '') + '</div>' +
            (cm ? '<div class="pp-prog"><div class="pp-pl"><b>💰 Commission AED ' + fmt(cm) + '</b><span>' + (lf <= 0 ? '✅ All received' : pd ? 'AED ' + fmt(pd) + ' received' : 'Not received yet') + '</span></div><div class="pp-bar" style="margin-bottom:' + (lf > 0 ? '10px' : '2px') + '"><i style="width:' + Math.round(rp * 100) + '%;' + (lf <= 0 ? 'background:linear-gradient(90deg,#2fbf66,#3ce67a)' : '') + '"></i></div>' : '<div class="pp-prog">') +
            (lf > 0 || !+x.comm ? '<div class="row" style="gap:6px;width:100%">' + (+x.comm ? '' : lbl('Commission (AED)', '<input class="in" inputmode="numeric" data-pcc="' + x.id + '" placeholder="e.g. 25000">')) + '<input class="in" inputmode="numeric" data-pra="' + x.id + '" value="' + (lf || '') + '" placeholder="Amount received" style="flex:1;min-width:0"><button type="button" class="btn sm" data-prc="' + x.id + '" style="flex:none">💰 Received</button></div>' + (x.ds ? '<button type="button" class="btn ghost sm" data-pun="' + x.id + '" style="font-size:12px">↩ Not confirmed yet</button>' : '')
              : '<small class="sub">Received' + (x.rcv ? ' on ' + dd(x.rcv) : '') + '</small>') + '</div>' + udBtn(x) + '</div>' }).join('') : '<p class="sub">None yet.</p>');
      if (tab === 'deal' || tab === 'past') { var dsy = dealStats(p); h += '<button type="button" class="btn ghost sm full" data-pchk style="margin:0 0 8px">🔎 ' + dsy.n + ' deal' + (dsy.n === 1 ? '' : 's') + ' counted this year · check them</button>' }   // see / fix what the count is made of (Sam, 21 Dec 2026)
      if (tab === 'past') { var df0 = p.cdef || {};   // 📅 deals closed earlier (any date up to today): they COUNT in their own day/month (Sam, 21 Dec 2026)
        h += addE ? '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px;border:1px solid #ffd23f;border-radius:14px;padding:10px"><b>📅 Add a deal I closed earlier</b><small class="sub">It counts on its own date: that day, month and year (goal meter, reports, commission). No celebration, no new lead.</small>' +
          '<div class="row" style="gap:6px">' + lbl('Booked on', '<input class="in" id="ae_dt" type="date" max="' + dkey() + '" value="' + esc(addE.dt || '') + '">') + lbl('Client (optional)', '<input class="in" id="ae_cn">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Developer', '<input class="in" id="ae_dv" value="' + esc(addE.dv || '') + '">') + lbl('Project', '<input class="in" id="ae_pj" autocomplete="off" placeholder="Start typing…">') + '</div><div id="ae_pl"></div><div id="ae_inf"></div>' +
          '<div class="row" style="gap:6px">' + lbl('Unit no.', '<input class="in" id="ae_un">') + lbl('Unit price (AED)', '<input class="in" id="ae_pr" inputmode="numeric">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Dev. pays %', '<input class="in" id="ae_cd" inputmode="decimal" value="' + esc(df0.cdp || '') + '" placeholder="e.g. 4">') + lbl('My share %', '<input class="in" id="ae_sh" inputmode="decimal" value="' + esc(df0.csh != null ? df0.csh : 100) + '">') + lbl('My comm. AED', '<input class="in" id="ae_cm" inputmode="numeric">') + '</div>' +
          '<div class="row" style="gap:6px">' + lbl('Commission', '<select class="sel" id="ae_st"><option value="">Not received yet</option><option value="r">Received</option></select>') + lbl('Received on', '<input class="in" id="ae_rd" type="date" max="' + dkey() + '">') + '</div>' +
          '<div class="row" style="gap:6px"><button type="button" class="btn sm" id="ae_go" style="flex:2">Save deal</button><button type="button" class="btn ghost sm" id="ae_go2" style="flex:2">Save & add another</button><button type="button" class="btn ghost sm" id="ae_x" style="flex:1">Close</button></div>' + (addE.msg ? '<small style="color:#3ce6d2;font-weight:800">' + addE.msg + '</small>' : '') + '</div>'
          : '<button type="button" class="btn sm full" data-paddE style="margin-bottom:8px">📅 Add a deal I closed earlier (counts on its date)</button>' }
      if (tab === 'past' && window.UNIT) h += '<div id="udap"></div>';
      if (tab === 'past' && window.UNIT) { var PC = (p.pastc = (p.pastc || []).filter(function (z) { var u1 = z.ud || {}; return z.cn || z.mob || z.proj || z.unit || +z.amt || u1.proj || +u1.price || u1.unit || (u1.sh && u1.sh.code) || z.claimed }));   // blank ones left by closing an empty form are dropped   // 📁 past clients (2024, 2025…): only to share the unit into the client's portfolio; never counted (Sam, 21 Dec 2026)
        h += '<!--PCS--><div class="stat" style="text-align:left;margin:4px 0 12px;padding:12px"><b style="font-size:15px">📁 Past deals for my clients\' portfolio</b><small class="sub" style="display:block;margin:2px 0 8px">Deals you closed before, any date up to today. Fill the unit and payment plan once and send your client a one-time code: their Planner adds the property for them. Each one counts as a deal on its own date (in that month and year).</small><button type="button" class="btn sm full" data-ppfind style="margin:0 0 8px">🔄 A deal is missing? Bring back deals I sent to clients</button>' +
          PC.slice().sort(function (a2, b2) { return String(b2.cd || b2.yr || '').localeCompare(String(a2.cd || a2.yr || '')) }).map(function (x) { var u = x.ud || {}, cl = x.claimed; return '<div class="li" style="flex-wrap:wrap;gap:6px"><span class="tx"' + (cl ? ' style="opacity:.5;filter:grayscale(.6)"' : '') + '>' + esc(x.proj || u.proj || 'Past deal') + (x.unit ? ' · ' + esc(x.unit) : '') + '<br><small class="sub">' + (x.cd ? new Date(x.cd + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : (x.yr || '')) + (x.cn ? ' · ' + esc(x.cn) : '') + (cl ? ' · <b style="color:#3ce6d2">✅ Client added the property ' + esc(new Date(cl).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + '</b>' : u.sh && u.sh.code ? ' · 🔖 ' + esc(u.sh.code) + ' · waiting for client' : ' · not shared yet') + '</small></span>' + (cl ? '<span style="flex:none;font-size:12px;font-weight:800;color:#9FB2CF;align-self:center">🔒 Locked</span>' : '<button type="button" class="btn ghost sm" data-ppc="' + x.id + '" style="flex:none">' + (u.sh && u.sh.code ? '✏️ Edit' : '🏠 Fill & share') + '</button><button type="button" class="btn ghost sm" data-ppx="' + x.id + '" style="flex:none" title="Remove">✕</button>') + (u.sh && u.sh.code ? '<div style="flex-basis:100%;opacity:1;filter:none">' + (x.oqSent ? '<small style="color:#3ce6d2;font-weight:800">📑 Oqood ' + esc(x.oqn || '') + ' · client notified ' + esc(String(x.oqSent).slice(0, 10)) + '</small> <a href="#" data-poqe="' + x.id + '" style="color:#9FB2CF;font-size:12px">Change</a>' : x.oqPend ? '<small style="color:#ffd23f;font-weight:800">📑 Oqood ' + esc(x.oqn || '') + ' saved · ' + (x.oqPend === 2 ? 'goes to your client (notification + email) the next time they open their Planner' : 'sent the moment your client opens their link') + '</small> <a href="#" data-poqe="' + x.id + '" style="color:#9FB2CF;font-size:12px">Change</a>' : '<div class="row" style="gap:6px"><input class="in" data-poqn="' + x.id + '" placeholder="Oqood / DLD registration no." value="' + esc(x.oqn || '') + '" style="flex:1;min-width:0;margin:0"><button type="button" class="btn sm" data-poq="' + x.id + '" style="flex:none">📑 Save &amp; send</button></div>') + '</div>' : '') + '</div>' }).join('') +   /* Oqood box on every deal whose link was shared, opened or not (Sam, 29 Dec 2026) */
          '<div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn ghost sm" data-ppadd style="flex:1">＋ Add a past deal</button>' + (UNIT.pick ? '<button type="button" class="btn sm" data-ppotp style="flex:1.2">📄 Scan offer to purchase</button>' : '') + '</div></div><!--PCE-->' }
      if (tab === 'past') { var s1 = h.indexOf('<!--PCS-->'), e1 = h.indexOf('<!--PCE-->'); if (s1 > 0 && e1 > s1 && h.indexOf('<!--PCBOX-->') >= 0) { var bx = h.slice(s1, e1 + 10); h = h.slice(0, s1) + h.slice(e1 + 10); h = h.replace('<!--PCBOX-->', bx) } }   // 📁 client-portfolio past deals (Oqood, bring back) first on the Past tab (Sam, 29 Dec 2026)
      h += '<button type="button" class="btn ghost full" data-px style="margin-top:10px">Close</button></div>';
      o.innerHTML = h; bind() };
    var sv = function () { try { k.save() } catch (e) {} }, by = function (id) { return p.deals.filter(function (x) { return x.id === id })[0] }, Q = function (sel, f) { [].forEach.call(o.querySelectorAll(sel), f) };
    var num = function (v) { return Math.max(0, +String(v || '').replace(/[^\d.]/g, '') || 0) };
    var tst = function (t) { try { var tt = document.createElement('div'); tt.textContent = t; tt.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#111;color:#ffd23f;padding:10px 14px;border-radius:12px;z-index:100000;font-size:13px;max-width:90vw'; document.body.appendChild(tt); setTimeout(function () { tt.remove() }, 3500) } catch (e) {} };
    var close = function () { o.remove(); if (k.cur === '__stay') { try { k.save() } catch (e) {} return } try { k.go(k.cur || 'money') } catch (e) {} };
    var bind = function () {
      Q('[data-px]', function (b) { b.onclick = close }); Q('[data-pt]', function (b) { b.onclick = function () { tab = b.getAttribute('data-pt'); cvx = null; draw() } });
      Q('[data-padd]', function (b) { b.onclick = function () { adding = true; draw() } });
      Q('[data-pscan]', function (b) { b.onclick = function () { if (!window.EOISCAN) { var sc = document.createElement('script'); sc.src = '/planner/eoiscan.js?v=1'; sc.onload = function () { b.click() }; document.head.appendChild(sc); return }   // 📄 read the EOI form instead of typing (Sam, 26 Dec 2026)
        EOISCAN.pick(function (file) { adding = true; draw(); var m0 = o.querySelector('#pa_scm'); if (m0) m0.textContent = '📄 Reading the document on this phone… (a few seconds)';
          EOISCAN.read(file, function (F, err) { var m1 = o.querySelector('#pa_scm'); if (!F) { if (m1) m1.textContent = err === 'load' ? 'Could not load the reader. Check your internet and try again.' : 'Could not read this document. Try a clearer photo or type the details.'; return }
            eoiSc = 1; var put = function (id, v) { var e = o.querySelector('#' + id); if (e && v != null && v !== '') { if (e.tagName === 'SELECT') { var op = [].filter.call(e.options, function (x) { return x.value === String(v) || x.text === String(v) })[0]; if (op) e.value = op.value } else e.value = v; e.style.boxShadow = '0 0 0 2px rgba(60,230,122,.6)' } };
            put('pa_cn', F.cn); put('pa_dv', F.dev); put('pa_pj', F.proj); put('pa_bd', F.beds); put('pa_un', F.unit); put('pa_sp', F.sp); put('pa_pr', F.pr || F.sp); put('pa_am', F.dep); put('pa_rf', F.rf); put('pa_jb', F.jb); put('pa_nt', F.nat); put('pa_ph', F.ph); put('pa_em', F.em); put('pa_dt', F.off);
            var got = ['cn', 'proj', 'dev', 'dep', 'sp', 'pr', 'ph', 'em'].filter(function (k2) { return F[k2] }).length; if (m1) m1.innerHTML = '✅ Filled ' + got + ' details from the document (green). <b>Check them, choose the lead type</b>, then Save. Passport and bank details are not kept.';
            var lrS = o.querySelector('#pa_lr'); if (lrS && !lrS.value) { lrS.style.boxShadow = '0 0 0 2px #F3C448'; lrS.scrollIntoView({ block: 'center' }) } }) }) } });
      Q('[data-ped]', function (b) { b.onclick = function () { edx = b.getAttribute('data-ped'); cvx = null; draw(); var f = o.querySelector('#ed_go'); if (f) f.scrollIntoView({ block: 'center' }) } });
      if (o.querySelector('#ed_go')) { var x0 = by(edx), q = function (id) { return o.querySelector('#' + id) }, man = !!(+x0.comm && !(+x0.cdp > 0)), tmp = function () { var t3 = String(q('ed_c3').value || '').trim(), r = { t: x0.t, amt: num(q('ed_pr').value), price: num(q('ed_pr').value), cdp: num(q('ed_cdp').value), csh: q('ed_csh').value === '' ? 100 : num(q('ed_csh').value) }; if (/%$/.test(t3)) r.c3p = num(t3); else r.c3 = num(t3); return r };
        var calc = function () { var r = tmp(), c = comCalc(r); if (!man && c.set) q('ed_cm').value = c.mine || ''; q('ed_sum').innerHTML = c.set ? 'Company gets AED ' + fmt(c.g) + (c.t3 ? ' − third party AED ' + fmt(c.t3) + ' = AED ' + fmt(c.net) : '') + ' → my ' + (r.csh) + '% = <b>AED ' + fmt(c.mine) + '</b>' : 'Add the developer % to work out your commission, or type it yourself.' };
        ['ed_pr', 'ed_cdp', 'ed_c3', 'ed_csh'].forEach(function (id) { q(id).oninput = calc }); q('ed_cm').oninput = function () { man = true }; calc();
        q('ed_x').onclick = function () { edx = null; draw() };
        q('ed_del').onclick = function () { var x = x0; if (!confirm('Delete this ' + (x.t === 'deal' ? 'deal' : 'EOI') + ' for good? Use this only for a duplicate or a mistake.')) return;
          if (x.t === 'deal') { var PS = D.port && D.port.set; if (PS && PS.pending) PS.pending = PS.pending.filter(function (z) { return z.deal !== x.id }); var L = p.log && p.log[x.lg || x.date]; if (L && L.deals) L.deals = Math.max(0, L.deals - 1); var ex = x.eoi ? by(x.eoi) : null; if (ex) { delete ex.st; delete ex.won; if (ex.cv) { delete ex.cv.bf; delete ex.cv.bp } } }
          else { if (p.deals.some(function (z) { return z.t === 'deal' && z.eoi === x.id })) { alert('This EOI already became a deal. Delete or untick the deal first.'); return } var L2 = p.log && p.log[x.date]; if (L2 && L2.eoi && !x.fromDeal) L2.eoi = Math.max(0, L2.eoi - 1) }
          p.deals.splice(p.deals.indexOf(x), 1); edx = null; sv(); draw(); tst('🗑 Deleted') };
        q('ed_go').onclick = function () { var x = x0, r = tmp(), gv = function (id) { return String(q(id).value || '').trim() }; if (!gv('ed_pj') && !gv('ed_dv')) { alert('Add the developer or project, please.'); return }
          x.dev = gv('ed_dv'); x.proj = gv('ed_pj'); x.beds = gv('ed_bd'); x.unit = gv('ed_un'); x.cn = gv('ed_cn'); if (gv('ed_dt')) x.date = gv('ed_dt'); x.due = gv('ed_du') || x.due;
          if (x.t === 'deal') { x.amt = r.amt; x.bk = num(gv('ed_bk')); x.dpp = num(gv('ed_dp')) } else { x.price = r.price; x.amt = num(gv('ed_am')) }
          x.cdp = r.cdp; x.csh = r.csh; delete x.c3; delete x.c3p; if (r.c3p != null) x.c3p = r.c3p; else x.c3 = r.c3; x.comm = num(gv('ed_cm')); if (+r.cdp > 0) p.cdef = { cdp: r.cdp, csh: r.csh };   // remembered for the next one
          if (x.t === 'deal') { if (x.rcv && paid(x) < x.comm) { delete x.rcv; x.rcvAmt = paid(x) } setPending(D, x) }
          var lk = x.t === 'deal' && x.eoi ? by(x.eoi) : p.deals.filter(function (z) { return z.t === 'deal' && z.eoi === x.id })[0];   // the EOI and its deal stay the same
          if (lk) ['dev', 'proj', 'beds', 'unit', 'cn', 'cdp', 'csh', 'c3', 'c3p'].forEach(function (f) { if (x[f] != null) lk[f] = x[f]; else delete lk[f] });
          var lo = x.crm && D.crm ? (D.crm.opps || []).filter(function (z) { return z.id === x.crm })[0] : null; if (lo) { var pr0 = (lo.props || [])[0]; if (pr0) { pr0.dev = x.dev; pr0.proj = x.proj; pr0.beds = x.beds; pr0.unit = x.unit; pr0.price = x.t === 'deal' ? x.amt : x.price } var cl = (D.crm.clients || []).filter(function (c) { return c.id === lo.cid })[0]; if (cl && x.cn) cl.n = x.cn; if (lo.deal && lo.deal.pipe) { lo.deal.price = +x.amt || lo.deal.price; lo.deal.due = x.due || lo.deal.due } }
          edx = null; sv(); draw(); tst('✅ Saved') } }
      if (o.querySelector('#udap') && window.UNIT && UNIT.approvals) UNIT.approvals(o.querySelector('#udap'));
      Q('[data-paddE]', function (b) { b.onclick = function () { addE = {}; draw() } });
      if (o.querySelector('#ae_go')) { var ae = function (id) { var e = o.querySelector('#' + id); return e ? e.value.trim() : '' }, aeCalc = function () { var pr = num(ae('ae_pr')), cd = num(ae('ae_cd')), sh = ae('ae_sh') === '' ? 100 : num(ae('ae_sh')), c = o.querySelector('#ae_cm'); if (pr && cd && !c.__man) c.value = Math.round(pr * cd / 100 * sh / 100) };
        ['ae_pr', 'ae_cd', 'ae_sh'].forEach(function (id) { o.querySelector('#' + id).oninput = aeCalc }); o.querySelector('#ae_cm').oninput = function () { this.__man = true };
        o.querySelector('#ae_x').onclick = function () { addE = null; draw() };
        (function () { var pj = o.querySelector('#ae_pj'), tm = 0; if (!pj || !UNIT.projFind) return; addE.pk = null;   // 🔎 DLD / UAE project list as you type; picking one fills the developer and shows the project's details (Sam, 28 Dec 2026)
          pj.oninput = function () { var v = this.value; addE.pk = null; o.querySelector('#ae_inf').innerHTML = ''; clearTimeout(tm); tm = setTimeout(function () { UNIT.projFind(v, o.querySelector('#ae_pl'), function (u, info) { addE.pk = u; pj.value = u.proj; if (u.dev) o.querySelector('#ae_dv').value = u.dev; o.querySelector('#ae_inf').innerHTML = (u.area ? '<div class="sub" style="margin:2px 0 4px;font-weight:700">📍 ' + esc(u.area) + (u.dev ? ' · 🏢 ' + esc(u.dev) : '') + '</div>' : '') + info; pj.blur() }) }, 220) } })();
        var aeSave = function (more) { var d = ae('ae_dt'); if (!d || d > dkey()) { alert('Please pick the date the deal was booked (today or earlier).'); return } if (!ae('ae_pj') && !ae('ae_dv')) { alert('Please add the project or developer.'); return }
          var pr = num(ae('ae_pr')), rec = { id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), t: 'deal', date: d, lg: d, cf: d, early: 1, dev: ae('ae_dv'), proj: ae('ae_pj'), unit: ae('ae_un'), cn: ae('ae_cn'), amt: pr, price: pr, comm: num(ae('ae_cm')), ds: { spa: 1, dp: 1 } };
          if (addE.pk && addE.pk.proj === rec.proj) { var pk = addE.pk; rec.pj = pk.pj || ''; rec.area = pk.area || ''; rec.ud = { proj: pk.proj, dev: rec.dev || pk.dev || '', area: pk.area || '', pj: pk.pj || '', ho: pk.ho || '', info: pk.info || null, pre: pk.pre || '', ptype: pk.ptype || '', unit: rec.unit, price: pr, bk: d, rows: [], fees: [], x: {} } }   // the picked project's details go with the deal (unit form, client link)
          if (ae('ae_cd')) { rec.cdp = num(ae('ae_cd')); rec.csh = ae('ae_sh') === '' ? 100 : num(ae('ae_sh')); p.cdef = { cdp: rec.cdp, csh: rec.csh } }
          if (ae('ae_st') === 'r') { rec.rcv = ae('ae_rd') || d; rec.rcvAmt = rec.comm } else setPending(D, rec);
          p.deals.push(rec); p.log = p.log || {}; var DL = p.log[d] = p.log[d] || {}; DL.deals = (DL.deals || 0) + 1; sv();
          addE = more ? { dt: d, dv: rec.dev, msg: '✅ Saved: ' + (rec.proj || rec.dev) + ' · ' + d + '. Add the next one.' } : null; draw(); if (!more) tst('✅ Saved · counts on ' + d) };
        o.querySelector('#ae_go').onclick = function () { aeSave(false) }; o.querySelector('#ae_go2').onclick = function () { aeSave(true) } }
      Q('[data-pchk]', function (b) { b.onclick = function () { var y = String(new Date().getFullYear()), L = p.deals.filter(function (x) { return x.t === 'deal' && yr(x.date) === y }).sort(function (a2, b2) { return String(a2.date).localeCompare(String(b2.date)) }),
        lg = function (d) { return +((p.log || {})[d] || {}).deals || 0 }, td0 = dkey(), m = document.createElement('div'); m.className = 'ob-wel'; m.style.zIndex = '10040'; document.body.appendChild(m);
        var dupOf = function (x) { return L.filter(function (z) { return z !== x && z.date === x.date && normP(z.proj) === normP(x.proj) && normP(z.proj) }).length };
        var paint = function () { L = p.deals.filter(function (x) { return x.t === 'deal' && yr(x.date) === y }).sort(function (a2, b2) { return String(a2.date).localeCompare(String(b2.date)) });
          var tdN = L.filter(function (x) { return (x.lg || x.date) === td0 }).length;
          m.innerHTML = '<div style="max-width:480px;margin:0 auto;text-align:left"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🔎 Deals counted in ' + y + ' (' + L.length + ')</h2><button type="button" class="btn ghost sm" id="pcx">✕</button></div><p class="sub">Every deal record behind your count. A test or a duplicate? Remove it here and every count (goal meter, tiles, reports) follows.</p>' +
            (lg(td0) !== tdN ? '<div class="stat" style="text-align:left;padding:10px;border:1px solid #ff9f43;font-size:13px">⚠️ Today\'s log says <span style="font-weight:900">' + lg(td0) + '</span> deal' + (lg(td0) === 1 ? '' : 's') + ' but ' + tdN + ' deal record' + (tdN === 1 ? '' : 's') + ' ' + (tdN === 1 ? 'is' : 'are') + ' dated today. <button type="button" class="btn sm" id="pcfx" style="margin-top:6px">Fix today\'s count to ' + tdN + '</button></div>' : '') +
            L.map(function (x) { var dp = dupOf(x); return '<div class="li" style="flex-wrap:wrap;gap:6px"><span class="tx"><b>' + esc(x.proj || x.dev || 'Deal') + '</b>' + (x.unit ? ' · ' + esc(x.unit) : '') + (x.cn ? ' · ' + esc(x.cn) : '') + '<br><small class="sub">' + esc(x.date) + (+x.amt ? ' · AED ' + fmt(x.amt) : '') + (x.eoi ? ' · from an EOI' : x.crm ? ' · from Lead to Deal' : ' · recorded by hand') + (x.cf ? ' · ✅ confirmed' : '') + '</small>' + (dp ? '<br><small style="color:#ff9f43;font-weight:800">⚠️ Looks like a duplicate (same project, same day)</small>' : '') + '</span>' +
              '<div class="row" style="gap:6px;width:100%">' + (x.eoi ? '<button type="button" class="btn ghost sm" data-pcb="' + x.id + '" style="flex:1">↩ Back to EOI</button>' : '') + '<button type="button" class="btn ghost sm" data-pcd2="' + x.id + '" style="flex:1">🗑️ Remove (test / duplicate)</button></div></div>' }).join('') + '</div>';
          m.querySelector('#pcx').onclick = function () { m.remove(); draw() };
          if (m.querySelector('#pcfx')) m.querySelector('#pcfx').onclick = function () { p.log = p.log || {}; var Lg = p.log[td0] = p.log[td0] || {}; Lg.deals = tdN; sv(); paint() };
          [].forEach.call(m.querySelectorAll('[data-pcb]'), function (b2) { b2.onclick = function () { var x = by(b2.getAttribute('data-pcb')); if (!x || !confirm('Move ' + (x.proj || 'this deal') + ' back to EOIs? It stops counting as a deal.')) return; unDeal(D, p, x, 'bp'); sv(); paint() } });
          [].forEach.call(m.querySelectorAll('[data-pcd2]'), function (b2) { b2.onclick = function () { var x = by(b2.getAttribute('data-pcd2')); if (!x || !confirm('Remove this deal for good?\n\n' + (x.proj || 'Deal') + ' · ' + x.date + (+x.amt ? ' · AED ' + fmt(x.amt) : '') + '\n\nUse this only for a test or a duplicate. It also comes off that day\'s deal count.')) return;
            var d0 = x.lg || x.date, Lg = p.log && p.log[d0]; if (Lg && Lg.deals) Lg.deals = Math.max(0, Lg.deals - 1); var PS = D.port && D.port.set; if (PS && PS.pending) PS.pending = PS.pending.filter(function (q) { return q.deal !== x.id });
            if (x.eoi) { var e = by(x.eoi); if (e && e.st === 'won') { delete e.st; delete e.won } } if (x.crm && D.crm) { var lo = (D.crm.opps || []).filter(function (q) { return q.id === x.crm })[0]; if (lo && lo.dpid === x.id) { delete lo.dpid; if (lo.close) { delete lo.close.logged; delete lo.close.bk } } }
            p.deals.splice(p.deals.indexOf(x), 1); sv(); paint() } }) };
        paint() } });
      Q('[data-ppadd]', function (b) { b.onclick = function () { var PC = (p.pastc = p.pastc || []), y = new Date().getFullYear(), n = PC.filter(function (z) { return z.yr === y }).length + 1, x = { id: 'pc' + Date.now().toString(36), t: 'pastc', yr: y, ref: 'P' + String(y).slice(2) + ('00' + n).slice(-3), date: '', ds: { bf: '', ba: '', spa: '', dp: '' }, ud: { proj: '', rows: [], fees: [], x: {}, bk: '' } }; PC.push(x);   // 🆕 every new past deal starts blank: no ticks, no dates, nothing from the last one (Sam, 28 Dec 2026)
        UNIT.open(D, k, x, { past: 1, fresh0: 1, done: function () { var u0 = x.ud || {}; if (!x.cn && !x.mob && !u0.proj && !x.proj && !+u0.price && !u0.unit && !(u0.sh && u0.sh.code)) { var ix = PC.indexOf(x); if (ix >= 0) PC.splice(ix, 1) } else { if (!x.date) x.date = x.cd || u0.bk || dkey(); x.yr = +String(x.date).slice(0, 4) || y; x.ref = 'P' + String(x.yr).slice(2) + x.ref.slice(3) } sv(); draw() } }) } });
      // 📁 an old deal recorded as current → a past client deal: shown in 🏁 Past, not counted in this month's numbers (Sam, 24 Dec 2026)
      var toPast = function (x) { var PC = (p.pastc = p.pastc || []), d0 = x.date || dkey(), y = +d0.slice(0, 4), n = PC.filter(function (z) { return z.yr === y }).length + 1;
        var z = { id: 'pc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'pastc', yr: y, ref: 'P' + String(y).slice(2) + ('00' + n).slice(-3), date: d0, cd: d0, cn: x.cn || '', mob: x.mob || '', proj: x.proj || x.dev || '', dev: x.dev || '', unit: x.unit || '', beds: x.beds || '', amt: +x.amt || +x.price || 0, comm: +x.comm || 0, ud: x.ud || null, ds: { bf: d0, ba: d0, spa: (x.ds && x.ds.spa) || d0, dp: (x.ds && x.ds.dp) || d0 }, crm: x.crm || '', fromDeal: 1 };
        PC.push(z); p.deals = p.deals.filter(function (q) { return q !== x }); var L2 = p.log && p.log[d0]; if (L2 && L2.deals > 0) L2.deals--; return z };
      Q('[data-pmvall]', function (b) { b.onclick = function () { var OLD = p.deals.filter(function (x) { return x.t === 'deal' && !x.cf && x.date && (Date.now() - new Date(x.date + 'T12:00:00').getTime()) / 864e5 > 60 }); if (!OLD.length) return;
        if (!confirm('Move these ' + OLD.length + ' deals to 🏁 Past deals?\n\n' + OLD.map(function (x) { return '• ' + (x.proj || x.dev || 'Deal') + (x.unit ? ' ' + x.unit : '') + ' · ' + x.date }).join('\n') + '\n\nThey leave your current deals and count as deals on their own booking dates.')) return;
        OLD.forEach(toPast); sv(); tab = 'past'; draw(); tst('📁 ' + OLD.length + ' moved to 🏁 Past deals') } });
      Q('[data-pmv]', function (b) { b.onclick = function () { var x = by(b.getAttribute('data-pmv')); if (!x) return; if (!confirm('Move ' + (x.proj || x.dev || 'this deal') + ' (booked ' + (x.date || '') + ') to 🏁 Past deals?\n\nIt leaves your current deals and counts as a deal on its own booking date. Its unit details and client code stay.')) return;
        toPast(x); sv(); tab = 'past'; draw(); tst('📁 Moved to 🏁 Past deals') } });
      Q('[data-ppotp]', function (b) { b.onclick = function () { UNIT.pick(function (r) { var PC = (p.pastc = p.pastc || []), y = r.bk ? +r.bk.slice(0, 4) : new Date().getFullYear(), n = PC.filter(function (z) { return z.yr === y }).length + 1;
          var x = { id: 'pc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'pastc', yr: y, ref: 'P' + String(y).slice(2) + ('00' + n).slice(-3), date: r.bk || dkey(), cd: r.bk || '', cn: r.cn || '', proj: r.proj || '', unit: r.unit || '', ud: UNIT.merge({ rows: [], fees: [], x: {} }, r) }; PC.push(x); sv();
          UNIT.open(D, k, x, { past: 1, scanned: 1, done: function () { sv(); draw() } }) }) } });
      if (tab === 'past' && Date.now() - (pipe.__ckAt || 0) > 60000) { var CK = (p.pastc || []).filter(function (z) { return !z.claimed && z.ud && z.ud.sh && z.ud.sh.code }).map(function (z) { return z.ud.sh.code });   // 🔔 did the client use the code? then it's locked (Sam, 28 Dec 2026)
        if (CK.length && window.PLAPI) { pipe.__ckAt = Date.now(); PLAPI.post({ a: 'pl_unit_st', codes: CK.join(',') }).then(function (j) { if (!j || !j.ok || !j.st) return; var ch = 0; (p.pastc || []).forEach(function (z) { var c = z.ud && z.ud.sh && z.ud.sh.code, r = c && j.st[c]; if (r && r.used && !z.claimed) { z.claimed = r.uat ? new Date(+r.uat).toISOString() : new Date().toISOString(); ch++ } if (r && r.used && z.oqPend === 1 && !z.oqSent) { z.oqSent = new Date().toISOString(); delete z.oqPend; ch++ } });   /* the server sent the saved Oqood when they opened the link */ if (ch) { sv(); if (tab === 'past') draw(); tst('🏠 ' + ch + ' client' + (ch === 1 ? '' : 's') + ' added the property to their Planner') } }).catch(function () {}) } }
      Q('[data-poq]', function (b) { b.onclick = function () { var x = (p.pastc || []).filter(function (z) { return z.id === b.getAttribute('data-poq') })[0], inp = o.querySelector('[data-poqn="' + b.getAttribute('data-poq') + '"]'), n = inp ? inp.value.trim() : ''; if (!x) return; if (!n) { alert('Type the Oqood number first.'); return }
        if (!confirm(x.claimed ? 'Send the Oqood (' + n + ') to your client now? They get a notification and an email, and their property shows "Oqood registered".' : 'Your client hasn\'t opened their property link yet. Save the Oqood (' + n + ') now? It is sent to them automatically the moment they open the link.')) return; b.disabled = true; b.textContent = '⏳';
        PLAPI.post({ a: 'pl_unit_oq', code: x.ud.sh.code, oq: n }).then(function (j) { if (j && j.ok && !j.pend) { x.oqn = n; x.oqSent = new Date().toISOString(); delete x.oqPend; sv(); draw(); tst('📑 Oqood sent to your client') } else if (j && (j.pend || j.err === 'notused')) { x.oqn = n; x.oqPend = j.pend === 2 ? 2 : 1; sv(); draw(); tst(x.oqPend === 2 ? '📑 Saved. Your client gets the notification and email the next time they open their Planner' : '📑 Saved. It goes to your client the moment they open their link') } else { b.disabled = false; b.textContent = '📑 Save & send'; alert(j && j.err === 'notused' ? 'Your client has not added the property yet.' : j && j.err === 'nouem' ? 'This client added the property before 28 Dec, so the app can\'t reach their account. Send them the Oqood number on WhatsApp; they can tap "✅ My Oqood is registered" on their property.' : 'Could not send. Please try again.') } }).catch(function () { b.disabled = false; b.textContent = '📑 Save & send'; alert('No connection. Try again.') }) } });
      Q('[data-poqe]', function (b) { b.onclick = function (ev) { ev.preventDefault(); var x = (p.pastc || []).filter(function (z) { return z.id === b.getAttribute('data-poqe') })[0]; if (x) { delete x.oqSent; delete x.oqPend; sv(); draw() } } });   // fix a wrong number: type it again and send
      Q('[data-ppc]', function (b) { b.onclick = function () { var x = (p.pastc || []).filter(function (z) { return z.id === b.getAttribute('data-ppc') })[0]; if (x) UNIT.open(D, k, x, { past: 1, done: function () { sv(); draw() } }) } });
      Q('[data-ppfind]', function (b) { b.onclick = function () { if (!window.PLAPI) return; b.disabled = true; b.textContent = '⏳ Looking for your sent deals…';   // 🔄 rebuild past deals from the codes Sam sent (Sam, 29 Dec 2026)
        PLAPI.post({ a: 'pl_unit_mine' }).then(function (j) { var PC = (p.pastc = p.pastc || []), have = {}, add = 0; PC.concat(p.deals || []).forEach(function (z) { var c = z.ud && z.ud.sh && z.ud.sh.code; if (c) have[c] = 1 });   /* skip one that is still in current deals */
          ((j && j.L) || []).forEach(function (r) { if (have[r.code] || !r.d) return; var d = r.d, d0 = String(d.bk || '').slice(0, 10) || dkey(), y = +d0.slice(0, 4) || new Date().getFullYear(), ud = window.UNIT && UNIT.merge ? UNIT.merge({ rows: [], fees: [], x: {} }, d) : JSON.parse(JSON.stringify(d));
            ud.sh = { code: r.code, exp: r.exp, at: r.uat || Date.now() };
            var z = { id: 'pc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'pastc', yr: y, ref: r.code.split('-')[0], date: d0, cd: d0, cn: d.cn || '', proj: d.proj || '', dev: d.dev || '', unit: d.unit || '', amt: +d.price || 0, ud: ud, back: 1 };
            if (r.used) z.claimed = r.uat ? new Date(+r.uat).toISOString() : new Date().toISOString(); if (r.oq) { z.oqn = r.oq; if (r.oqat) z.oqSent = new Date(+r.oqat).toISOString(); else z.oqPend = r.used ? 2 : 1 }
            PC.push(z); have[r.code] = 1; add++ });
          if (add) { sv(); draw(); tst('🔄 ' + add + ' deal' + (add === 1 ? '' : 's') + ' brought back') } else { b.disabled = false; b.textContent = '🔄 A deal is missing? Bring back deals I sent to clients'; alert(j && j.ok ? 'All the deals you sent to clients are already here. (Codes are kept for 30 days after you send them.)' : 'Could not check. Please try again.') } })
          .catch(function () { b.disabled = false; b.textContent = '🔄 A deal is missing? Bring back deals I sent to clients'; alert('No connection. Try again.') }) } });
      Q('[data-ppx]', function (b) { b.onclick = function () { var i = (p.pastc || []).map(function (z) { return z.id }).indexOf(b.getAttribute('data-ppx')); if (i < 0 || !confirm('Remove this past deal from the list? A code you already sent keeps working until it is used or expires.')) return; p.pastc.splice(i, 1); sv(); draw() } });
      Q('[data-pud]', function (b) { b.onclick = function () { var x = by(b.getAttribute('data-pud')); if (x && window.UNIT) UNIT.open(D, k, x, { done: function () { draw() } }) } });   // 🏠 unit & plan + share (Sam, 21 Dec 2026)
      if (window.__PUD && window.UNIT) { var xu = by(window.__PUD); window.__PUD = null; if (xu) setTimeout(function () { UNIT.open(D, k, xu, { fresh: 1, done: function () { draw() } }) }, 350) }
      Q('[data-pbx]', function (b) { b.onclick = function () { var a = b.getAttribute('data-pbx').split('|'), r = by(a[0]); if (!r || !confirm('Booking ' + (a[1] === 'bf' ? 'form not signed' : 'amount not paid') + '? This moves it back to 📝 EOIs.')) return; unDeal(D, p, r, a[1]); tab = 'eoi'; sv(); draw(); tst('↩ Moved back to 📝 EOIs') } });
      Q('[data-plk]', function (b) { b.onclick = function () { var a = b.getAttribute('data-plk').split('|'), x = by(a[0]), d = by(a[1]); if (!x || !d) return; linkDeal(D, p, d, x); sv(); draw(); tst('🔗 Linked: ' + (x.proj || 'EOI') + ' is now a deal') } });
      Q('[data-paddd]', function (b) { b.onclick = function () { pick = true; draw() } });
      // 📄 scan the developer's offer to purchase → the deal form fills in (Sam, 24 Dec 2026)
      Q('[data-potp]', function (b) { b.onclick = function () { UNIT.pick(function (r) { scanU = r; addD = true; pick = false; draw(); setTimeout(function () { var sv2 = function (id, v) { var e = o.querySelector(id); if (e && v != null && v !== '') { e.value = v; try { e.dispatchEvent(new Event('input', { bubbles: true })) } catch (er) {} } };
            sv2('#ad_dv', r.dev); sv2('#ad_pj', r.proj); sv2('#ad_cn', r.cn); sv2('#ad_dt', r.bk); sv2('#ad_pr', r.price || '');
            var bd = o.querySelector('#ad_bd'); if (bd && r.type) { var opt0 = [].filter.call(bd.options, function (op) { return op.text.toLowerCase().replace(/\s/g, '') === String(r.type).toLowerCase().replace(/\s/g, '') || (r.br != null && new RegExp('^' + (r.br ? r.br + '\\s*(br|bed)' : 'studio'), 'i').test(op.text)) })[0]; if (opt0) bd.value = opt0.value }
            var f1 = (r.rows || [])[0]; if (f1) { sv2('#ad_bp', f1.pct); sv2('#ad_bk', Math.round((+r.price || 0) * f1.pct / 100)); sv2('#ad_dp', f1.pct) }
            tst('📄 Filled from the offer to purchase. Check it and tap Save deal.') }, 60) }) } });
      Q('[data-pk]', function (b) { b.onclick = function () { var a = b.getAttribute('data-pk').split('|'); pick = false;
        if (a[0] === 'n') { addD = true; draw(); return } if (a[0] === 'x') { draw(); return }
        if (a[0] === 'e') { var x = by(a[1]); if (!x) return; x.cv = x.cv || {}; var r = mkDeal(D, p, x, {}); edx = r.id; tab = 'deal'; sv(); draw(); tst('🤝 ' + (x.proj || 'EOI') + ' is now a deal · add the commission'); var f = o.querySelector('#ed_go'); if (f) f.scrollIntoView({ block: 'center' }); return }
        if (a[0] === 'l') { var lo = ((D.crm && D.crm.opps) || []).filter(function (q) { return q.id === a[1] })[0]; if (!lo) return; var pr = (lo.props || [])[0] || {}, cl = (D.crm.clients || []).filter(function (z) { return z.id === lo.cid })[0], d = dkey(), dd = new Date(); dd.setDate(dd.getDate() + 90);
          var rec = { id: 'x' + Date.now().toString(36), t: 'deal', date: d, dev: pr.dev || '', proj: pr.proj || '', beds: pr.beds || '', unit: pr.unit || '', cn: (cl && cl.n) || '', amt: +pr.price || 0, price: +pr.price || 0, comm: 0, bk: 0, dpp: 10, due: dkey(dd), ds: {}, crm: lo.id, celeD: 1 };
          var c = lo.close = lo.close || {}, dup = !!c.logged; p.deals.push(rec); window.__PUD = rec.id; p.log = p.log || {}; if (!dup) { var DL = p.log[d] = p.log[d] || {}; DL.deals = (DL.deals || 0) + 1; rec.lg = d; c.lgp = 1 } c.logged = c.logged || d; c.noeoi = 1; c.bk = { paid: 1, form: 1, amt: 0, d: d, pipe: 1 }; if (lo.stg < 5) lo.stg = 5; lo.dpid = rec.id; (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'Booked', why: 'Deal recorded (deal pipeline)' }); setPending(D, rec);
          if (window.CELE) try { CELE.add(D, { t: 'deal', proj: rec.proj, dev: rec.dev, beds: rec.beds, comm: 0, amt: rec.amt }) } catch (e) {}
          edx = rec.id; tab = 'deal'; sv(); draw(); tst('🤝 Deal recorded for 🔖 ' + ((lo.xref && lo.xref.no) || '') + ' · add the details and commission'); var f2 = o.querySelector('#ed_go'); if (f2) f2.scrollIntoView({ block: 'center' }) } } });
      if (o.querySelector('#ad_x')) o.querySelector('#ad_x').onclick = function () { addD = false; scanU = null; draw() };
      if (o.querySelector('#ad_go')) { var adm = false, adc = function () { if (!adm) o.querySelector('#ad_cm').value = Math.round(num(o.querySelector('#ad_pr').value) * num(o.querySelector('#ad_cr').value) / 100) || '' };
        ['#ad_pr', '#ad_cr'].forEach(function (q) { o.querySelector(q).oninput = adc }); o.querySelector('#ad_cm').oninput = function () { adm = true };
        o.querySelector('#ad_go').onclick = function () { var gg = function (q) { return String(o.querySelector(q).value || '').trim() }; if (!gg('#ad_pj') && !gg('#ad_dv')) { alert('Add the developer or project, please.'); return }
          var d = gg('#ad_dt') || dkey(), rec = { id: 'x' + Date.now().toString(36), t: 'deal', date: d, dev: gg('#ad_dv'), proj: gg('#ad_pj'), beds: gg('#ad_bd'), cn: gg('#ad_cn'), amt: num(gg('#ad_pr')), price: num(gg('#ad_pr')), comm: num(gg('#ad_cm')), bk: num(gg('#ad_bk')), dpp: num(gg('#ad_dp')), due: gg('#ad_du'), ds: {}, celeD: 1 };
          if (scanU && window.UNIT) { rec.unit = scanU.unit || ''; rec.ud = UNIT.merge({ rows: [], fees: [], x: {} }, scanU); scanU = null; window.__PUD = rec.id }
          if ((Date.now() - new Date(d + 'T12:00:00').getTime()) / 864e5 > 60 && confirm('This deal was booked on ' + d + ', more than 2 months ago.\n\nIs it an old, finished deal?\nOK = put it in 🏁 Past deals (counted on its own date)\nCancel = keep it as a current deal')) {
            p.deals.push(rec); var zp = toPast(rec); addD = false; sv(); tab = 'past'; draw(); tst('📁 Saved in 🏁 Past deals'); if (zp.ud && window.UNIT) setTimeout(function () { UNIT.open(D, k, zp, { past: 1, done: function () { sv(); draw() } }) }, 300); return }
          p.deals.push(rec); p.log = p.log || {}; var DL = p.log[d] = p.log[d] || {}; DL.deals = (DL.deals || 0) + 1; setPending(D, rec);
          var lo = lrxMake(D, rec, gg('#ad_lr'), { name: rec.cn }); if (lo) { lo.eoi = null; var c = lo.close = lo.close || {}; c.noeoi = 1; c.bk = { paid: 1, form: 1, amt: rec.bk, d: d, pipe: 1 }; c.logged = d; delete rec.cv; (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'Booked', why: 'Direct booking (deal pipeline)' }) }
          if (window.CELE) try { CELE.add(D, { t: 'deal', proj: rec.proj, dev: rec.dev, beds: rec.beds, comm: rec.comm, amt: rec.amt }) } catch (e) {}
          addD = false; sv(); draw(); tst('🤝 Deal saved' + (lo ? ' · 🔖 ' + lo.xref.no : '') + ' · tick SPA and full down payment to confirm it') } }
      var g = function (id) { var e = o.querySelector('#' + id); return e ? String(e.value || '').trim() : '' };
      if (o.querySelector('#pa_x')) o.querySelector('#pa_x').onclick = function () { adding = false; draw() };
      if (o.querySelector('#pa_go')) o.querySelector('#pa_go').onclick = function () {
        if (!g('pa_pj') && !g('pa_dv')) { alert('Add the developer or project, please.'); return }
        if (!g('pa_ld') && !g('pa_lr')) { var lrS = o.querySelector('#pa_lr'); alert('What lead type is this? Pick it before saving.'); if (lrS) { lrS.focus(); lrS.scrollIntoView({ block: 'center' }) } return }
        var d = g('pa_dt') || dkey(), rec = { id: 'x' + Date.now().toString(36), t: 'eoi', date: d, dev: g('pa_dv'), proj: g('pa_pj'), beds: g('pa_bd'), unit: g('pa_un'), amt: num(g('pa_am')), price: num(g('pa_pr')), sp: num(g('pa_sp')), rf: g('pa_rf'), jb: g('pa_jb'), nat: g('pa_nt'), cn: g('pa_cn'), cv: {} }; if (eoiSc) rec.scan = 1; eoiSc = 0;   /* 📄 starting price, refundable, joint buyer… for the deal later (Sam, 26 Dec 2026) */
        p.deals.push(rec); p.log = p.log || {}; var DL = p.log[d] = p.log[d] || {}; DL.eoi = (DL.eoi || 0) + 1;
        var lid = g('pa_ld'), lo = lid ? (D.crm.opps || []).filter(function (q) { return q.id === lid })[0] : null;
        if (lo) { rec.crm = lo.id; lo.eoi = { pid: rec.id, st: 'submitted', amt: rec.amt, proj: rec.proj || rec.dev, at: d }; if (lo.stg < 5) lo.stg = 5; lo.up = d; (lo.props = lo.props || []).unshift({ dev: rec.dev, proj: rec.proj, beds: rec.beds, unit: rec.unit, price: rec.price }); (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'EOISubmitted', why: (rec.proj || rec.dev) + ' (deal pipeline)' }); if (!rec.cn) { var c0 = (D.crm.clients || []).filter(function (z) { return z.id === lo.cid })[0]; if (c0) rec.cn = c0.n } }
        else lo = lrxMake(D, rec, g('pa_lr'), { name: rec.cn });
        try { var cl0 = lo && D.crm && (D.crm.clients || []).filter(function (z) { return z.id === lo.cid })[0]; if (cl0) { if (g('pa_ph') && !cl0.ph) cl0.ph = g('pa_ph'); if (g('pa_em') && !cl0.em) cl0.em = g('pa_em') } } catch (e) {} if (window.CELE) try { CELE.add(D, { t: 'eoi', proj: rec.proj, dev: rec.dev, beds: rec.beds, comm: 0, amt: rec.amt }) } catch (e) {}
        adding = false; sv(); draw(); tst('📝 EOI saved' + (lo ? ' · 🔖 ' + lo.xref.no + ' in Lead to Deal' : '')) };
      Q('[data-pcv]', function (b) { b.onclick = function () { var a = b.getAttribute('data-pcv').split('|'), x = by(a[0]); if (!x) return; x.cv = x.cv || {}; if (x.cv[a[1]]) delete x.cv[a[1]]; else x.cv[a[1]] = dkey(); lrxSync(D, x); if ((a[1] === 'bf' || a[1] === 'bp') && x.cv[a[1]] && x.cv.bf && x.cv.bp && open(x)) { mkDeal(D, p, x, {}); tab = 'deal'; sv(); draw(); tst('🤝 Booking form signed + booking amount paid = a deal. Moved to 🤝 Deals.'); return } sv(); draw() } });
      Q('[data-pcl]', function (b) { b.onclick = function () { var x = by(b.getAttribute('data-pcl')); if (!x || !confirm('Mark this EOI as not going ahead?')) return; x.st = 'lost'; x.lost = dkey(); var lo = lrxLinked(D, x) ? D.crm.opps.filter(function (q) { return q.id === x.crm })[0] : null; if (lo && lo.eoi) { lo.eoi.st = 'cancelled'; (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'EOIStatus', why: 'Did not go ahead (deal pipeline)' }) } sv(); draw() } });
      Q('[data-pcd]', function (b) { b.onclick = function () { var x = by(b.getAttribute('data-pcd')), cv = (x && x.cv) || {}; if (!x) return; if (!(cv.bf && cv.bp) && !noAsk && !confirm('The booking form and booking amount are not ticked yet. Convert to a deal anyway?')) return; cvx = x.id; draw();
        var cm = o.querySelector('#cv_cm'), cr = o.querySelector('#cv_cr'), pr = o.querySelector('#cv_pr'), bk = o.querySelector('#cv_bk'), dp = o.querySelector('#cv_dp'), sum = o.querySelector('#cv_sum'), man = false;
        var calc = function () { if (!man) cm.value = Math.round(num(pr.value) * num(cr.value) / 100) || ''; var dpa = Math.round(num(pr.value) * num(dp.value) / 100); sum.textContent = (dpa ? 'Down payment ' + num(dp.value) + '% = AED ' + fmt(dpa) + (num(bk.value) ? ' (AED ' + fmt(Math.max(0, dpa - num(bk.value))) + ' still to pay after the booking)' : '') : '') };
        [pr, cr, bk, dp].forEach(function (e) { e.oninput = calc }); cm.oninput = function () { man = true }; calc(); cm.scrollIntoView({ block: 'center' });
        o.querySelector('#cv_x').onclick = function () { cvx = null; draw() };
        o.querySelector('#cv_go').onclick = function () { mkDeal(D, p, x, { amt: num(pr.value), comm: num(cm.value), bk: num(bk.value), dpp: num(dp.value), due: g('cv_du') }); cvx = null; tab = 'deal'; sv(); draw(); tst('🤝 Moved to Deals · tick SPA and full down payment to confirm it') } } });
      Q('[data-pds]', function (b) { b.onclick = function () { var a = b.getAttribute('data-pds').split('|'); dsAsk = dsAsk && dsAsk.id === a[0] && dsAsk.k === a[1] ? null : { id: a[0], k: a[1] }; draw();
        var pn = o.querySelector('#pds_dt'); if (pn) try { pn.scrollIntoView({ block: 'center', behavior: 'smooth' }) } catch (e) {} } });   // SPA / full down payment: pick the date, then Save (Sam, 23 Dec 2026)
      (function () { var g = o.querySelector('#pds_go'), u = o.querySelector('#pds_un'), c = o.querySelector('#pds_x'); if (!dsAsk) return; var x = by(dsAsk.id); if (!x) return; var ds = x.ds = x.ds || {};
        if (c) c.onclick = function () { dsAsk = null; draw() };
        if (u) u.onclick = function () { delete ds[dsAsk.k]; dsAsk = null; sv(); draw() };
        if (g) g.onclick = function () { var d = (o.querySelector('#pds_dt') || {}).value || dkey(); if (d > dkey()) d = dkey(); ds[dsAsk.k] = d; var k0 = dsAsk.k; dsAsk = null;
          if (ds.spa && ds.dp) { x.cf = ds.spa > ds.dp ? ds.spa : ds.dp; dealConfirmSync(D, x); sv(); tab = 'past'; draw(); tst('🏁 Deal completed (' + (x.proj || x.dev || 'deal') + ') · moved to Past deals. Track the commission there.'); return }
          sv(); draw(); tst('💾 Saved: ' + (k0 === 'spa' ? 'SPA signed' : 'full down payment paid') + ' on ' + d) } })();
      Q('[data-pun]', function (b) { b.onclick = function () { var x = by(b.getAttribute('data-pun')); if (!x) return; delete x.cf; if (x.ds) delete x.ds.dp; dealConfirmSync(D, x, true); sv(); tab = 'deal'; draw() } });
      Q('[data-plxgo]', function (b) { b.onclick = function () { var sel = [].slice.call(o.querySelectorAll('[data-plx]')), made = [], miss = 0;
        sel.forEach(function (e) { var x = by(e.getAttribute('data-plx')); if (!x) return; if (!e.value) { miss++; return } var lo = lrxMake(D, x, e.value, { sample: 1 }); if (lo) made.push(lo.xref.no) });
        if (!made.length) { alert('Pick where each lead came from first.'); return } sv(); draw(); tst('🔖 ' + made.join(', ') + ' created in Lead to Deal' + (miss ? ' · ' + miss + ' still to pick' : '')) } });
      Q('[data-pcen]', function (b) { b.onclick = function () { o.remove(); if (window.BAH && BAH.open) { BAH.open(D, k, 'deals'); return }   // the main log centre (Sam, 18 Dec 2026)
        k.go('plan') } });
      Q('[data-pcc]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-pcc')); if (!x) return; x.comm = num(e.value); if (x.rcv && paid(x) < x.comm) { delete x.rcv; x.rcvAmt = paid(x) } setPending(D, x); sv(); draw() } });
      // 🧮 booking % ⇄ booking amount from the unit price (Sam, 21 Dec 2026)
      [['ed_pr', 'ed_bk', 'ed_bp'], ['cv_pr', 'cv_bk', 'cv_bp'], ['ad_pr', 'ad_bk', 'ad_bp']].forEach(function (z) { var P = o.querySelector('#' + z[0]), B = o.querySelector('#' + z[1]), C = o.querySelector('#' + z[2]); if (!P || !B || !C) return; var last = C.value ? 'p' : 'a';
        var fromP = function () { var pr = num(P.value), pc = num(C.value); if (pr && pc) { B.value = Math.round(pr * pc / 100); B.dispatchEvent(new Event('input')) } }, fromA = function () { var pr = num(P.value), a = num(B.value); C.value = pr && a ? Math.round(a / pr * 10000) / 100 : '' };
        C.addEventListener('input', function () { last = 'p'; fromP() }); B.addEventListener('input', function (ev) { if (ev.isTrusted !== false && ev.isTrusted) { last = 'a'; fromA() } }); P.addEventListener('input', function () { if (last === 'p') fromP(); else fromA() }) });
      Q('[data-pbp]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-pbp')); if (!x) return; var pr = +x.amt || +x.price || 0, pc = num(e.value); if (!pr) { alert('Add the unit price first (✏️ Edit).'); return } x.bk = Math.round(pr * pc / 100); sv(); setTimeout(draw, 0) } });
      Q('[data-pbk]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-pbk')); if (!x) return; x.bk = num(e.value); sv(); setTimeout(draw, 0) } });
      Q('[data-pdp]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-pdp')); if (!x) return; x.dpp = num(e.value); sv(); draw() } });
      Q('[data-pdu]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-pdu')); if (!x) return; if (e.value) x.due = e.value; else delete x.due; sv() } });
      Q('[data-prc]', function (b) { b.onclick = function () { var x = by(b.getAttribute('data-prc')); if (!x) return; var inp = o.querySelector('[data-pra="' + x.id + '"]'), amt = num(inp && inp.value); if (!amt) { if (inp) { inp.focus(); inp.style.borderColor = '#ff5d7a' } return } rcvComm(D, x, amt); sv(); draw() } });
    };
    draw(); document.body.appendChild(o); o.onclick = function (e) { if (e.target === o) close() };
    if (opt.cv) { var cb = o.querySelector('[data-pcd="' + opt.cv + '"]'); if (cb) { noAsk = true; cb.click(); noAsk = false } }
    var esck = function (e) { if (e.key === 'Escape' && document.body.contains(o)) { close(); removeEventListener('keydown', esck) } }; addEventListener('keydown', esck);
  }
  // 💰 commission split (Sam, 18 Dec 2026): developer pays the company X% of the price → minus any third-party / referral share → I get Y% of the rest
  function comCalc(r) { var pr = +(r.t === 'deal' ? (r.amt || r.price) : (r.price || r.amt)) || 0, g = pr * (+r.cdp || 0) / 100, t3 = r.c3p != null && r.c3p !== '' ? g * (+r.c3p) / 100 : (+r.c3 || 0), net = Math.max(0, g - t3), mine = net * (r.csh == null || r.csh === '' ? 100 : +r.csh) / 100;
    return { pr: pr, g: Math.round(g), t3: Math.round(t3), net: Math.round(net), mine: Math.round(mine), set: +r.cdp > 0 } }
  function comLine(r) { var c = comCalc(r); if (!c.set) return +r.comm ? 'My commission AED ' + fmt(r.comm) : '⚠️ Commission not set yet'; return 'Developer ' + r.cdp + '% → company AED ' + fmt(c.g) + (c.t3 ? ' · third party −AED ' + fmt(c.t3) : '') + ' · my ' + (r.csh == null || r.csh === '' ? 100 : r.csh) + '% = <b style="color:#ffd23f">AED ' + fmt(+r.comm || c.mine) + '</b>' }
  // 🤝 deal or no deal (Sam, 18 Dec 2026): booking form signed + booking amount paid makes the EOI a deal; untick either and it goes back to EOIs
  function udBtn(x) { if (!window.UNIT) return ''; var u = x.ud || {}; return '<button type="button" class="btn ' + (u.sh && u.sh.code ? 'ghost ' : '') + 'sm full" data-pud="' + x.id + '" style="margin-top:2px">' + (u.sh && u.sh.code ? '🔖 Shared with client · ' + u.sh.code : u.rows && u.rows.length ? '🏠 Unit & plan ✓ · 🔗 Share with client' : '🏠 Add unit & payment plan for the client') + '</button>' }
  function mkDeal(D, p, x, v) { var d = dkey(), dd = new Date(); dd.setDate(dd.getDate() + 90);
    var rec = { id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), t: 'deal', date: d, dev: x.dev, proj: x.proj, beds: x.beds, unit: x.unit, cn: x.cn, amt: v.amt != null ? v.amt : (+x.price || 0), comm: v.comm || 0, bk: v.bk || 0, dpp: v.dpp != null ? v.dpp : 10, due: v.due || x.due || dkey(dd), eoi: x.id, ds: {} }; ['cdp', 'c3', 'c3p', 'csh'].forEach(function (f) { if (x[f] != null && x[f] !== '') rec[f] = x[f] }); if (!rec.comm && +rec.cdp > 0) rec.comm = comCalc(rec).mine; else if (!rec.comm && +x.comm) rec.comm = +x.comm;
    if (x.crm) rec.crm = x.crm; x.st = 'won'; x.won = d; x.cv = x.cv || {}; x.cv.bf = x.cv.bf || d; x.cv.bp = x.cv.bp || d;
    var lo = lrxLinked(D, x) ? D.crm.opps.filter(function (q) { return q.id === x.crm })[0] : null, dup = lo && lo.close && lo.close.logged;
    p.deals.push(rec); p.log = p.log || {}; if (!dup) { var DL = p.log[d] = p.log[d] || {}; DL.deals = (DL.deals || 0) + 1; rec.lg = d } setPending(D, rec); window.__PUD = rec.id;   // the unit form opens next
    if (lo) { var c = lo.close = lo.close || {}; c.bk = { paid: 1, form: 1, amt: rec.bk, d: x.cv.bp, pipe: 1 }; if (!c.logged) { c.logged = d; c.lgp = 1 } if (lo.eoi) lo.eoi.st = 'allocated'; lo.dpid = rec.id; (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'Booked', why: 'Booking form signed + booking amount paid (deal pipeline)' }) }
    if (window.CELE && !x.celeD) try { x.celeD = 1; CELE.add(D, { t: 'deal', proj: rec.proj, dev: rec.dev, beds: rec.beds, comm: rec.comm, amt: rec.amt }) } catch (e) {}
    return rec }
  function unDeal(D, p, rec, key) {
    var PS = D.port && D.port.set; if (PS && PS.pending) PS.pending = PS.pending.filter(function (q) { return q.deal !== rec.id });
    var lgd = rec.lg || rec.date, L = p.log && p.log[lgd]; if (L && L.deals) L.deals = Math.max(0, L.deals - 1);
    if (!rec.eoi) { var mt = eoiFor(p, rec); if (mt.length === 1) rec.eoi = mt[0].id }   // its EOI is already there: reopen that one, don't make a second
    var x = rec.eoi ? p.deals.filter(function (z) { return z.id === rec.eoi })[0] : null, lo = rec.crm && D.crm ? (D.crm.opps || []).filter(function (q) { return q.id === rec.crm })[0] : null;
    if (x) { delete x.st; delete x.won; delete x.celeD; x.cv = x.cv || {}; delete x.cv[key]; if (!x.crm && rec.crm) x.crm = rec.crm; p.deals.splice(p.deals.indexOf(rec), 1) }
    else { rec.t = 'eoi'; rec.fromDeal = 1; rec.cv = { bf: rec.date, bp: rec.date }; delete rec.cv[key]; ['ds', 'cf', 'lg', 'comm', 'bk', 'dpp', 'due', 'rcv', 'rcvAmt', 'parts'].forEach(function (f) { delete rec[f] }); if (!+rec.price) rec.price = rec.amt; rec.amt = 0; x = rec }
    if (lo) { var c = lo.close || {}; delete c.bk; delete c.spa; if (c.lgp || c.logged) { delete c.logged; delete c.lgp } if (lo.deal && lo.deal.pipe) lo.deal = null; lo.life = 'active'; if (lo.stg > 5) lo.stg = 5; if (lo.eoi) lo.eoi.st = 'submitted'; (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'EOIStatus', why: 'Back to EOI: booking un-ticked (deal pipeline)' }) }
    return x }
  // a deal recorded without its EOI (old Goals form) → matched to the open EOI, so EOIs and deals add up (Sam, 18 Dec 2026)
  var normP = function (t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '') };
  function eoiFor(p, dl) { var op = p.deals.filter(function (x) { return x.t === 'eoi' && (!x.st || x.st === 'submitted') }); if (dl.crm) { var bc = op.filter(function (x) { return x.crm === dl.crm }); if (bc.length) return bc } var dv = function (a, b) { a = normP(a); b = normP(b); return !a || !b || a.indexOf(b) === 0 || b.indexOf(a) === 0 }; return op.filter(function (x) { return normP(x.proj) && normP(x.proj) === normP(dl.proj) && (!dl.beds || !x.beds || dl.beds === x.beds) && dv(dl.dev, x.dev) && (!dl.crm || !x.crm || dl.crm === x.crm) }) }
  function linkDeal(D, p, dl, x) { dl.eoi = x.id; x.st = 'won'; x.won = dl.date; if (!+dl.amt && +x.price) dl.amt = x.price; if (dl.ds == null) dl.ds = {}; x.cv = x.cv || {}; x.cv.bf = x.cv.bf || dl.date; x.cv.bp = x.cv.bp || dl.date; x.celeD = 1;
    if (x.crm) { dl.crm = x.crm; var lo = (D.crm && D.crm.opps || []).filter(function (q) { return q.id === x.crm })[0]; if (lo) { var c = lo.close = lo.close || {}; if (!c.bk) c.bk = { paid: 1, form: 1, amt: +dl.bk || 0, d: dl.date, pipe: 1 }; c.logged = c.logged || dl.date; if (lo.eoi) lo.eoi.st = 'allocated'; (lo.hist = lo.hist || []).push({ d: new Date().toISOString(), ev: 'Booked', why: 'Deal recorded (linked in the deal pipeline)' }) } } }
  function dedupe(D, p) { var n = 0, op = p.deals.filter(function (x) { return x.t === 'eoi' && (!x.st || x.st === 'submitted') }), by = {};
    op.forEach(function (x) { var key = x.crm ? 'c' + x.crm : null; if (!key) return; (by[key] = by[key] || []).push(x) });
    Object.keys(by).forEach(function (k2) { var L = by[k2]; if (L.length < 2) return; L.sort(function (a, b) { return (a.fromDeal ? 1 : 0) - (b.fromDeal ? 1 : 0) || String(a.date).localeCompare(String(b.date)) }); var keep = L[0];
      L.slice(1).forEach(function (d) { ['ef', 'ep'].forEach(function (f) { if (d.cv && d.cv[f]) { keep.cv = keep.cv || {}; keep.cv[f] = keep.cv[f] || d.cv[f] } }); ['dev', 'proj', 'beds', 'unit', 'cn', 'cdp', 'csh', 'c3', 'c3p', 'comm', 'due'].forEach(function (f) { if ((keep[f] == null || keep[f] === '') && d[f] != null && d[f] !== '') keep[f] = d[f] }); if (!+keep.price && +d.price) keep.price = d.price;
        p.deals.splice(p.deals.indexOf(d), 1); n++ }) });
    return n }
  // every quick-side deal books its lead in Lead to Deal; an EOI moved back un-books it, so both sides show the same EOIs and deals (Sam, 18 Dec 2026)
  // a deal with no lead gets one: its Lead Ref, the lead, booked (Sam, 18 Dec 2026)
  function linkOne(D, p, r, code) { var x0 = r.eoi ? p.deals.filter(function (z) { return z.id === r.eoi })[0] : null, o;
    if (!code) { var lc = LRX.map(function (z) { return z[0] }), c0 = (x0 && (x0.lrt || x0.src)) || r.lrt || r.src; code = lc.indexOf(c0) >= 0 ? c0 : (lrxGuess(r, {}) || 'CL') }
    if (x0 && !lrxLinked(D, x0)) o = lrxMake(D, x0, code, { name: r.cn || x0.cn }); else o = lrxMake(D, { id: r.id, proj: r.proj, dev: r.dev, beds: r.beds, unit: r.unit, price: +r.amt || 0, amt: 0, date: r.date }, code, { name: r.cn });
    if (o) { r.crm = o.id; if (x0 && !x0.crm) x0.crm = o.id; (o.hist = o.hist || []).push({ d: new Date().toISOString(), ev: 'Note', why: 'Lead added automatically for a deal recorded in Income · source ' + code + ' (change it if needed)' }) } return o }
  function crmSync(D, p) { if (!window.BAE) return; try { BAE.init(D) } catch (e) { return } if (!D.crm || !D.crm.opps) return;
    p.deals.forEach(function (r) { if (r.t !== 'deal' || r.st === 'lost') return; if (!r.crm && r.eoi) { var x = p.deals.filter(function (z) { return z.id === r.eoi })[0]; if (x && x.crm && D.crm.opps.some(function (o) { return o.id === x.crm })) r.crm = x.crm } if (!(r.crm && D.crm.opps.some(function (o) { return o.id === r.crm }))) try { linkOne(D, p, r) } catch (e) {} }); var by = {}, bkd = {}, now = new Date().toISOString(); D.crm.opps.forEach(function (o) { by[o.id] = o });
    p.deals.forEach(function (d) { if (d.t === 'deal' && !d.crm && d.eoi) { var x = p.deals.filter(function (z) { return z.id === d.eoi })[0]; if (x && x.crm) d.crm = x.crm } if (d.t === 'deal' && d.crm && by[d.crm] && d.st !== 'lost') bkd[d.crm] = d });
    Object.keys(bkd).forEach(function (id) { var o = by[id], d = bkd[id], c = o.close = o.close || {}; if (!c.bk) { c.bk = { paid: 1, form: 1, amt: +d.bk || 0, d: d.date, pipe: 1 }; (o.hist = o.hist || []).push({ d: now, ev: 'Booked', why: 'Booking form signed + booking amount paid (deal pipeline)' }) } if (o.eoi && o.eoi.st !== 'allocated') o.eoi.st = 'allocated'; if (!o.dpid) o.dpid = d.id; if (d.cf && !o.deal) dealConfirmSync(D, d) });
    D.crm.opps.forEach(function (o) { var c = o.close; if (c && c.bk && c.bk.pipe && !bkd[o.id]) { delete c.bk; if (c.spa && c.spa.pipe) delete c.spa; if (o.deal && o.deal.pipe) { o.deal = null; o.life = 'active' } if (o.stg > 5) o.stg = 5; if (o.eoi && o.eoi.st === 'allocated') o.eoi.st = 'submitted' } }) }
  function autoLink(D, p) { var n = dedupe(D, p); p.deals.filter(function (d) { return d.t === 'deal' && !d.eoi && !d.cf && !d.noEoi }).forEach(function (d) { var c = eoiFor(p, d); if (c.length === 1 && p.deals.filter(function (z) { return z.t === 'deal' && !z.eoi && z !== d && eoiFor(p, z).indexOf(c[0]) >= 0 }).length === 0) { linkDeal(D, p, d, c[0]); n++ } }); return n }
  // a deal confirmed (or un-confirmed) on the quick side → the same lead in Lead to Deal (Sam, 18 Dec 2026)
  function dealConfirmSync(D, x, undo) { var lo = x.crm && D.crm ? (D.crm.opps || []).filter(function (q) { return q.id === x.crm })[0] : null; if (!lo) return; var c = lo.close = lo.close || {}, now = new Date().toISOString();
    if (undo) { if (lo.deal && lo.deal.pipe) { lo.deal = null; lo.life = 'active'; if (lo.stg > 5) lo.stg = 5 } if (c.spa && c.spa.pipe) delete c.spa; return }
    c.spa = { dp: 1, spa: 1, d: x.cf, pipe: 1 }; if (!c.bk) c.bk = { paid: 1, form: 1, amt: +x.bk || 0, d: x.date, pipe: 1 };
    lo.deal = { st: 'confirmed', d: x.cf, price: +x.amt || 0, rate: +x.amt ? +x.comm / x.amt * 100 : 0, share: 100, ref: x.id, refAmt: 0, exp: 0, tax: 0, due: x.due || '', pid: x.id, parts: [], pipe: 1 }; lo.life = 'won'; if (lo.stg < 6) lo.stg = 6; lo.up = x.cf;
    (lo.hist = lo.hist || []).push({ d: now, ev: 'DealConfirmed', why: 'SPA signed and full down payment paid (deal pipeline)' });
    (D.crm.tasks || []).forEach(function (t) { if (t.oid === lo.id && t.st === 'open' && t.kind !== 'comm') { t.st = 'done'; t.end = x.cf } }) }

  var MON = function (k) { return new Date(k + '-01T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) };
  // the Commission meter card on Money
  function commCard(D, k) {
    var p = init(D), cs = commStats(p), td = dkey(), ds = p.deals.filter(function (x) { return x.t === 'deal' }).sort(function (a, b) { return (a.rcv ? 1 : 0) - (b.rcv ? 1 : 0) || commDue(a).localeCompare(commDue(b)) });
    var pc = cs.mt ? Math.min(100, Math.round(cs.month / cs.mt * 100)) : 0, py = cs.yt ? Math.min(100, Math.round(cs.year / cs.yt * 100)) : 0;
    var tile = function (lab, v, col) { return '<div class="tile"><small class="sub">' + lab + '</small><div style="font-size:19px;font-weight:900' + (col ? ';color:' + col : '') + '">AED ' + fmt(v) + '</div></div>' };
    var ask = commAsk(p).map(function (x) { return x.id });
    var c = k.card('<div class="h2">💼 Commission meter</div><p class="sub">Commission is due when a deal closes and usually lands in 1 to 6 months. I\'ll check with you monthly, then every 15 days after 3 months, until it\'s in.</p>' +
      '<div style="display:flex;justify-content:space-between;font-weight:800;margin-top:6px"><span>' + MON(cs.ym) + ': AED ' + fmt(cs.month) + '</span><span class="sub">target AED ' + fmt(cs.mt) + '</span></div>' +
      '<div class="pbar"><i style="width:' + pc + '%"></i></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:12.5px;margin-top:8px"><span>' + yr(td) + ' received: AED ' + fmt(cs.year) + '</span><span class="sub">' + py + '% of AED ' + fmt(cs.yt) + '</span></div><div class="pbar" style="height:6px"><i style="width:' + py + '%"></i></div>' +
      '<div class="grid2" style="margin-top:10px">' + tile('Received in ' + MON(cs.ym), cs.month, '#3ce6a0') + tile('Expected ' + MON(cs.ym) + (cs.late ? ' (incl. late)' : ''), cs.thisDue, '#ffd23f') + tile('Expected ' + MON(cs.nm), cs.next) + tile('Total still to come', cs.pend) + '</div>' +
      '<div class="row" style="gap:6px;margin-top:8px;align-items:center"><span class="sub" style="font-size:12.5px">My monthly commission target</span><input class="in" id="cmt" type="number" inputmode="numeric" style="flex:1;min-width:0" value="' + (cs.mt || '') + '"></div>' +
      '<div class="h2" style="font-size:15px;margin-top:14px" id="mydeals">🤝 My deals, month by month</div>' +
      (ds.length ? dMonths(ds).map(function (G) { return '<div style="margin:12px 0 4px;padding:6px 10px;border-radius:10px;background:rgba(243,196,72,.12);font-size:13px"><b>' + MON(G.m) + '</b> · ' + G.L.length + ' deal' + (G.L.length > 1 ? 's' : '') + ' · sales AED ' + fmt(G.sales) + ' · commission <b style="color:#ffd23f">AED ' + fmt(G.comm) + '</b></div>' + G.L.map(function (x) {
        var due = commDue(x), late = !x.rcv && due < td, hot = ask.indexOf(x.id) >= 0;
        return '<div class="li" style="flex-wrap:wrap' + (hot ? ';background:rgba(255,210,63,.08);border-radius:10px' : '') + '"><span style="font-size:20px">' + (x.rcv ? '✅' : late ? '⏰' : '⏳') + '</span><span class="tx"><b>' + esc(x.proj || x.dev || 'Deal') + '</b>' + (x.dev && x.proj ? ' · ' + esc(x.dev) : '') + (x.beds ? ' · ' + esc(x.beds) : '') +
          '<br><small class="sub">Deal ' + x.date + ' · commission <b style="color:#ffd23f">AED ' + fmt(x.comm) + '</b> · ' + (x.rcv ? 'fully received ' + x.rcv + (parts(x).length > 1 ? ' in ' + parts(x).length + ' parts' : '') + (x.proof ? ' · ' + proofTxt(x) : '') : (paid(x) ? '<b style="color:#3ce6a0">AED ' + fmt(paid(x)) + ' in</b> · <b style="color:#ffd23f">AED ' + fmt(left(x)) + ' to come</b> · ' : '') + (late ? '<b style="color:#ff8fa3">late, expected ' + due + '</b>' : 'expected ' + due)) + (parts(x).length ? '<br>' + parts(x).map(function (q) { return '💰 ' + q.d + ': AED ' + fmt(q.amt) }).join(' · ') : '') + '</small></span>' +
          (x.rcv ? '<button class="btn ghost sm" style="flex:none;padding:6px 10px" data-cun="' + x.id + '" title="Mark as not received" aria-label="Mark as not received">↩️ Not received</button>' :
          '<div class="row" style="gap:6px;width:100%;margin-top:6px;flex-wrap:wrap"><input class="in" type="number" inputmode="numeric" data-cam="' + x.id + '" placeholder="Commission AED" value="' + (x.comm || '') + '" style="flex:1;min-width:110px"><input class="in" type="date" data-cdu="' + x.id + '" value="' + due + '" style="flex:1;min-width:130px" title="When I expect it"></div>' +
          '<div class="row" style="gap:6px;width:100%;margin-top:6px"><button class="btn sm" data-crv="' + x.id + '">💰 ' + (paid(x) ? 'Next part received' : 'Received') + '</button>' + (paid(x) ? '<button class="btn ghost sm" data-cun="' + x.id + '">↺ Undo last part</button>' : '') + (hot ? '<button class="btn ghost sm" data-cwt="' + x.id + '">⏳ Not yet, remind me</button>' : '') + '</div>') + '</div>' }).join('') }).join('') :
        '<p class="sub">No deals yet. Record each closed deal (this year\'s too) and its commission here.</p>') +
      '<button class="btn ghost full" id="cadd">🤝 Record a closed deal</button>');
    c.id = 'commeter';
    var sv = function () { k.save(); k.go('money') }, by = function (id) { return p.deals.filter(function (x) { return x.id === id })[0] }, q = function (sel, f) { [].forEach.call(c.querySelectorAll(sel), f) };
    document.getElementById('cmt').onchange = function () { p.commT = Math.max(0, Math.round(+this.value || 0)); sv() };
    q('[data-cam]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-cam')); if (!x) return; x.comm = Math.max(0, Math.round(+e.value || 0)); var PS = D.port && D.port.set; if (PS) { PS.pending = (PS.pending || []).filter(function (z) { return z.deal !== x.id }); if (x.comm) PS.pending.push({ n: 'Commission: ' + (x.proj || x.dev), amt: x.comm, deal: x.id }) } sv() } });
    q('[data-cdu]', function (e) { e.onchange = function () { var x = by(e.getAttribute('data-cdu')); if (x && e.value) { x.due = e.value; sv() } } });
    q('[data-crv]', function (e) { e.onclick = function () { var x = by(e.getAttribute('data-crv')); if (x) rcvForm(D, x, sv) } });
    q('[data-cwt]', function (e) { e.onclick = function () { var x = by(e.getAttribute('data-cwt')); if (x) { x.nr = nextRem(x, dkey()); sv() } } });
    q('[data-cun]', function (e) { e.onclick = function () { var x = by(e.getAttribute('data-cun')); if (!x || !confirm(parts(x).length > 1 ? 'Undo the last payment of this commission (AED ' + fmt(parts(x)[parts(x).length - 1].amt) + ')? It comes off your goal, money meter and savings split too.' : 'Mark this commission as NOT received? AED ' + fmt(paid(x)) + ' comes off your goal, money meter, Portfolio and savings split.')) return; undoPart(D, x); x.nr = addDy(dkey(), 15); sv(); if (window.FX && FX.toast) FX.toast('↩️ Marked not received · everything updated') } });
    document.getElementById('cadd').onclick = function () { pipe(D, k, 'deal', { pick: 1 }) };
    return c;
  }
  function ageDays(d) { return Math.floor((Date.now() - new Date(d + 'T12:00:00').getTime()) / 864e5) }
  function followUps(p) { var t = dkey(); return p.deals.filter(function (x) { return x.t === 'eoi' && !x.st && ageDays(x.date) >= 3 && (!x.snz || x.snz <= t) }) }
  function commYear(p, sy) { var st = dealStats(p); return st.comm + Math.max(0, (sy.deals || 0) - st.n) * p.perDeal }

  // ---------- the task lists ----------
  // a task is [id, text, kpiKey?]; kpi tasks are "done" when the logged number reaches the target
  function tasks(D, p) {
    var n = nums(p), S = (D.port && D.port.set) || {}, goals = (S.goals || []).filter(function (g) { return +g.amt > 0 });
    var pay = (D.port && D.port.debts || []).reduce(function (t, d) { return t + (+d.pay || 0) }, 0);
    var perMo = p.save || 0;
    var T = { d: [], w: [], m: [], y: [] };
    if (p.pro === 'realestate') {
      var me = !!window.PLADMIN;
      T.d = [
        ['k_raw', 'Bring in ' + n.d.raw + ' new raw leads (reels, ads, referrals, portals, networking)', 'raw'],
        ['k_q', 'Qualify ' + n.d.q + ' leads: budget, timeline, cash or mortgage, decision maker', 'q'],
        ['d_call', 'Call every new lead within 1 hour'],
        ['d_fu', 'Follow up 10 warm leads on WhatsApp (hot, warm, nurture)'],
        [me ? 'd_post' : 'd_post2', me ? 'Post today\'s reels (9:00 and 18:00) and answer comments and DMs' : 'Post today\'s content (reel, story or status) and answer comments and DMs'],
        ['d_send', 'Send a project video or deck to each new qualified lead'],
        ['d_crm', 'Update the lead sheet before you close the day']
      ];
      T.w = [
        ['k_meet', 'Book ' + n.w.meet + ' meetings, each with a written agenda', 'meet'],
        ['k_wq', 'Reach ' + n.w.q + ' qualified leads (' + fmt(n.w.raw) + ' raw leads)', 'q'],
        ['w_pick', 'Pick the 3 projects you pitch this week: brochure, payment plan, floor plans ready'],
        ['w_site', 'Visit 1 developer or site for fresh inventory and launch offers'],
        ['w_ref', 'Ask 2 past clients for a referral'],
        [me ? 'w_long' : 'w_long2', me ? 'Friday: long YouTube video and reel out' : 'Post one longer video or market update this week'],
        ['w_rev', 'Sunday review: pipeline hot / warm / nurture, plan next week']
      ];
      T.m = [
        ['k_deal', 'Close ' + n.m.deals + ' deal' + (n.m.deals > 1 ? 's' : '') + ' (AED ' + fmt(p.target / 12) + ' commission)', 'deals'],
        ['m_inv', 'Raise and chase every commission invoice'],
        ['m_launch', 'Attend 1 launch or event, meet 5 agents or developers'],
        ['m_port', 'Update Portfolio values (property, land, shares, crypto)'],
        ['m_truth', 'Check Moment of Truth: money in vs out']
      ];
      T.y = [
        ['k_yd', 'Close ' + n.N + ' deals: AED ' + fmt(p.target) + ' commission', 'deals'],
        ['y_q1', 'Q1 review (end of March): on pace? adjust the plan'],
        ['y_q2', 'Q2 review (end of June)'],
        ['y_q3', 'Q3 review (end of September)'],
        ['y_lic', me ? 'Renew broker card, trade licence and media permit on time' : 'Renew your broker card and licences on time'],
        ['y_next', 'December: set next year\'s target']
      ];
    } else if (p.pro === 'sales') {
      T.d = [['k_raw', 'Find ' + n.d.raw + ' new leads', 'raw'], ['k_q', 'Have ' + n.d.q + ' real conversations', 'q'], ['d_fu', 'Follow up yesterday\'s conversations'], ['d_crm', 'Update your pipeline']];
      T.w = [['k_meet', 'Send ' + n.w.meet + ' proposals', 'meet'], ['w_ref', 'Ask 2 happy clients for a referral'], ['w_rev', 'Weekly review: pipeline and next week']];
      T.m = [['k_deal', 'Win ' + n.m.deals + ' client' + (n.m.deals > 1 ? 's' : '') + ' (AED ' + fmt(p.target / 12) + ')', 'deals'], ['m_inv', 'Invoice and collect every payment'], ['m_truth', 'Check Moment of Truth: money in vs out']];
      T.y = [['k_yd', 'Win ' + n.N + ' clients: AED ' + fmt(p.target), 'deals'], ['y_q1', 'Q1 review'], ['y_q2', 'Q2 review'], ['y_q3', 'Q3 review'], ['y_next', 'December: set next year\'s target']];
    } else if (p.pro === 'general') {
      var cm = myNums(p);
      T.d = cm.length ? [['d_eod', 'Log today\'s numbers and submit your end-of-day report']] : [['d_num', 'Add the numbers you want to track (Log today\'s numbers)']];
      T.d.push(['d_one', 'Do one thing today that moves you toward your goal']);
      T.w = [['w_rev', 'Weekly review: what moved me closer to my goal?'], ['w_learn', 'Learn one new money or career skill this week']];
      T.m = [['m_ladder', 'Read my goal ladder: hit a rung? Move it up'], ['m_truth', 'Check Moment of Truth: money in vs out'], ['m_port', 'Update Portfolio values']];
      T.y = [['y_q1', 'Q1 review'], ['y_q2', 'Q2 review'], ['y_q3', 'Q3 review'], ['y_next', 'December: set next year\'s target']];
    } else {
      T.d = [['d_log', 'Log today\'s spending'], ['d_no', 'One no-spend choice today']];
      T.w = [['w_cook', 'Cook at home 5 days'], ['w_rev', 'Weekly money check']];
      T.m = [['m_pay', 'Payday: move savings first'], ['m_subs', 'Cancel one unused subscription'], ['m_truth', 'Check Moment of Truth: money in vs out']];
      T.y = [['y_q1', 'Q1 review'], ['y_q2', 'Q2 review'], ['y_q3', 'Q3 review'], ['y_next', 'December: set next year\'s target']];
    }
    if ((p.pro === 'realestate' || p.pro === 'sales') && !p.target) ['d', 'w', 'm', 'y'].forEach(function (per) { T[per] = T[per].filter(function (t) { return !t[2] }) }), T.d.unshift(['d_set', 'Set my yearly ' + (p.pro === 'sales' ? 'sales' : 'commission') + ' target in ⚙️ My numbers']);
    // money tasks for everyone
    if (perMo) { T.w.push(['w_save', 'Move AED ' + fmt(perMo * 12 / 52) + ' to your goal savings']); T.m.push(['m_save', 'Save AED ' + fmt(perMo) + ' toward your money goals']) }
    if (pay) T.m.push(['m_debt', 'Pay AED ' + fmt(pay) + ' toward debts on time']);
    goals.forEach(function (g, i) { T.y.push(['y_g' + i, esc(g.n) + ': AED ' + fmt(g.amt) + (g.by ? ' by ' + g.by : '')]) });
    // the user's own tasks, minus hidden ones
    Object.keys(T).forEach(function (per) {
      (p.extra[per] || []).forEach(function (x, i) { T[per].push(['x' + per + i, esc(x), null, i]) });
      T[per] = T[per].filter(function (t) { return !p.off[t[0]] });
    });
    return T;
  }

  function isDone(p, per, t, n, K, sm) {
    if (t[2]) { var goal = per === 'd' ? n.d[t[2]] : per === 'w' ? n.w[t[2]] : per === 'm' ? n.m[t[2]] : n.y[t[2]]; return (sm[per][t[2]] || 0) >= (goal || 0) }
    return ((p.done[K[per]] || {})[t[0]]) === 1;
  }

  // what is still open in each period
  function pend(D) {
    if (!D) return null; var p = init(D), n = nums(p), K = keys(), T = tasks(D, p), sm = { d: sum(p, 'd'), w: sum(p, 'w'), m: sum(p, 'm'), y: sum(p, 'y') }, o = {};
    Object.keys(T).forEach(function (per) { var open = T[per].filter(function (t) { return !isDone(p, per, t, n, K, sm) }); o[per] = { n: open.length, of: T[per].length, list: open.map(function (t) { return t[1] }) } });
    var fu = followUps(p).map(function (x) { return 'Follow up: EOI ' + esc(x.proj || x.dev || '') + ' (' + x.date + '). Did it become a deal?' });
    if (fu.length) { o.d.list = fu.concat(o.d.list); o.d.n += fu.length; o.d.of += fu.length }
    return o;
  }

  // ---------- the Goal Plan tab ----------
  function render(D, k) { try { autoLink(D, init(D)) } catch (e) {}
    var p = init(D), n = nums(p), K = keys(), T = tasks(D, p), sm = { d: sum(p, 'd'), w: sum(p, 'w'), m: sum(p, 'm'), y: sum(p, 'y') }, today = dkey(), L = p.log[today] = p.log[today] || {};
    var pd = pend(D), PR = PRO[p.pro];
    var meter = function (per) { var x = pd[per], pc = x.of ? Math.round((x.of - x.n) / x.of * 100) : 0; return '<button class="gm" data-gs="' + per + '"><b>' + PER[per][2] + ' ' + PER[per][0] + '</b><span class="gmb"><i style="width:' + pc + '%"></i></span><small>' + (x.n ? x.n + ' pending' : '✅ all done') + ' · ' + (x.of - x.n) + '/' + x.of + '</small></button>' };
    var cy = commYear(p, sm.y), cpc = p.target ? Math.min(100, Math.round(cy / p.target * 100)) : 0;
    if (window.PLFLOW) { var fc = k.card('<div class="h2">🗺️ My goal flowchart</div><p class="sub">Map the steps from where you are to your goal, box by box, and see the whole path at once.</p><button class="btn full" id="gpfl">Open my goal flowchart ›</button>'); fc.querySelector('#gpfl').onclick = function () { window.PLFLOW() }; }
    k.card('<div class="h2">🎯 Goal Meter</div><p class="sub">' + (p.pro === 'realestate' && !p.target ? 'Set your yearly commission target in ⚙️ My numbers below: the Planner works out how many deals, meetings and leads it takes.' : p.pro === 'realestate' ? 'Your year: AED ' + fmt(p.target) + ' commission = <b>' + n.N + ' deals</b>. Your funnel: ' + p.r.raw + ' raw leads → ' + p.r.q + ' qualified → ' + p.r.m + ' meetings → 1 deal.' : (p.target ? 'Your year target: AED ' + fmt(p.target) + '.' : 'Set your yearly income goal in ⚙️ My numbers below.')) + '</p>' +
      '<div style="margin:10px 0 4px;font-weight:800">' + (p.pro === 'realestate' ? 'Commission this year' : 'Earned this year') + ': AED ' + fmt(cy) + ' of ' + fmt(p.target) + ' (' + cpc + '%)</div><div class="gmb gmbig"><i style="width:' + cpc + '%"></i></div>' +
      '<div class="gmg">' + ['d', 'w', 'm', 'y'].map(meter).join('') + '</div>');
    // today's numbers
    if (p.pro !== 'employee') {
      // today's draft: +/− change only the draft; Submit writes it over today's numbers (the last submit before midnight counts). A new day starts at 0.
      var DR = p.draft; if (!DR || DR.date !== today) DR = p.draft = { date: today, raw: +L.raw || 0, q: +L.q || 0, meet: +L.meet || 0 }; myNums(p).forEach(function (c) { if (DR[c.id] == null) DR[c.id] = +L[c.id] || 0 });
      var dirty = keysOf(p).some(function (x) { return (+DR[x] || 0) !== (+L[x] || 0) }), subAt = p.sub && p.sub[today];
      var ctr = function (key, lab, goal, wk, del) { return '<div class="gc" id="gc_' + key + '"><span>' + lab + (del ? ' <button class="x" style="font-size:12px;padding:0 4px" data-gcx="' + key + '" aria-label="Remove this number">✕</button>' : '') + '<small>submitted today ' + (L[key] || 0) + (goal ? ' / ' + goal : '') + ' · week ' + (sm.w[key] || 0) + (wk ? ' / ' + wk : '') + '</small></span><button class="btn ghost sm" data-gc="' + key + '" data-v="-1">−</button><input class="in" data-gi="' + key + '" type="number" inputmode="numeric" value="' + (DR[key] || 0) + '"><button class="btn sm" data-gc="' + key + '" data-v="1">+</button></div>' };
      var st = dealStats(p), fus = followUps(p);
      if (fus.length && p.pro !== 'general') {
        var fc2 = k.card('<div class="h2">⏳ Did these EOIs become deals?</div><p class="sub">Tell me what happened so your totals stay right.</p>' + fus.map(function (x) { return '<div class="li" style="flex-wrap:wrap"><span class="tx"><b>' + esc(x.proj || 'EOI') + '</b>' + (x.dev ? ' · ' + esc(x.dev) : '') + (x.beds ? ' · ' + esc(x.beds) : '') + '<br><small class="sub">EOI submitted ' + x.date + ' (' + ageDays(x.date) + ' days ago)' + (x.amt ? ' · AED ' + fmt(x.amt) : '') + '</small></span><div class="row" style="gap:6px;width:100%;margin-top:6px"><button class="btn sm" data-fw="' + x.id + '">✅ Became a deal</button><button class="btn ghost sm" data-fl="' + x.id + '">❌ Didn\'t go ahead</button><button class="btn ghost sm" data-fs="' + x.id + '">⏰ Ask in 7 days</button></div></div>' }).join(''));
        fc2.className += ' full';
      }
      if (p.pro === 'general') k.card('<div class="h2">✏️ Log today\'s numbers</div><p class="sub">Track the numbers that move <b>you</b> toward your goal. Add a title, tap + as you go, and submit before bed: your weekly, monthly and yearly totals add up from here.</p>' +
        myNums(p).map(function (c) { return ctr(c.id, esc(c.n), 0, 0, 1) }).join('') + (myNums(p).length ? '' : '<p class="sub" style="color:#ffd23f">No numbers yet. Pick a suggestion or type your own.</p>') +
        '<div class="lbl" style="margin-top:8px">Suggested for ' + esc((D.prof && D.prof.role) || 'you') + '</div><div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + sugFor(D).filter(function (t) { return !myNums(p).some(function (c) { return c.n.toLowerCase() === t.toLowerCase() }) }).map(function (t) { return '<button class="btn ghost sm" data-gsug="' + esc(t) + '" style="padding:6px 10px;font-size:12.5px">+ ' + esc(t) + '</button>' }).join('') + '</div>' +
        '<div class="row" style="gap:6px;margin:8px 0 4px"><input class="in" id="gcmn" placeholder="My own number, e.g. Calls made" style="flex:1;min-width:0"><button class="btn ghost sm" id="gcma">+ Add</button></div>' +
        (myNums(p).length ? '<button class="btn full" id="gsub" style="margin-top:12px">✅ Submit my end-of-day report</button><p class="sub" id="gss" style="font-size:12px;margin-top:6px">' + (dirty ? '⚠️ Changes not submitted yet. Submit to count them.' : subAt ? '✅ Submitted at ' + new Date(subAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '. Submit again any time before midnight: the last one counts.' : 'Not submitted today yet.') + '</p><div class="msg s" id="gsm"></div>' : '')).id = 'gp-log';
      else k.card('<div class="h2">✏️ Log today\'s numbers</div><p class="sub">Tap + as you go. Before bed, submit your end-of-day report: your weekly, monthly and yearly totals add up from here.</p>' +
        ctr('raw', 'Leads received', n.d.raw, n.w.raw) + ctr('q', 'Conversations had', n.d.q, n.w.q) + ctr('meet', 'Meetings / proposals', 0, n.w.meet) + myNums(p).map(function (c) { return ctr(c.id, esc(c.n), 0, 0, 1) }).join('') +
        '<div class="row" style="gap:6px;margin:8px 0 4px"><input class="in" id="gcmn" placeholder="Add my own number, e.g. Calls made" style="flex:1;min-width:0"><button class="btn ghost sm" id="gcma">+ Add</button></div>' +
        '<div class="gc" id="gc_deals"><span>Clients won<small>today ' + (L.deals || 0) + ' deal' + ((L.deals || 0) === 1 ? '' : 's') + (L.eoi ? ' · ' + L.eoi + ' EOI' : '') + ' · year ' + sm.y.deals + ' deal' + (sm.y.deals === 1 ? '' : 's') + ' · ' + st.open + ' EOI open</small></span></div>' +
        '<div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" style="flex:1" data-gn="eoi">📝 EOI submitted</button><button class="btn sm" style="flex:1" data-gn="deal">🤝 Deal closed</button></div>' +
        '<div id="gnf"></div>' +
        '<button class="btn full" id="gsub" style="margin-top:12px">✅ Submit my end-of-day report</button><p class="sub" id="gss" style="font-size:12px;margin-top:6px">' + (dirty ? '⚠️ Changes not submitted yet. Submit to count them.' : subAt ? '✅ Submitted at ' + new Date(subAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '. Submit again any time before midnight: the last one counts.' : 'Not submitted today yet.') + '</p><div class="msg s" id="gsm"></div>');
      // 📋 day-by-day activity statement + 📊 monthly results report, right under the end-of-day report (Sam, 20 Dec 2026)
      if (window.ACTS) { try { var asc = k.card(ACTS.card(D)); asc.id = 'gp-acts'; ACTS.bind(asc, D) } catch (e) {} }
      if (window.BULK) { try { var bkc = k.card(BULK.card()); bkc.id = 'gp-bulk'; BULK.bind(bkc, D, k) } catch (e) {} }   // 📣 bulk SMS / WhatsApp next to the logs (Sam, 21 Dec 2026)
      if (window.MREP) { try { var mrc = k.card(MREP.card(D)); mrc.id = 'gp-mrep'; var mb = mrc.querySelector('[data-mrep]'); if (mb) mb.onclick = function () { MREP.open(D) } } catch (e) {} }
      // 🤝 the leads behind my goals: follow-ups and closing stages from Lead to Deal, logged here and on the lead (Sam, 15 Dec 2026)
      if (window.BAH && BAH.goalCard) { try { var glc = BAH.goalCard(D, k); if (glc) glc.bind(k.card(glc.html)) } catch (e) {} }
      if (D.plan && (D.plan.pro === 'realestate' || D.plan.pro === 'sales' || (D.plan.deals || []).some(function (x) { return x.t === 'deal' }))) try { dealsCard(D, k) } catch (e) {}
      if (window.BAH && BAH.report) { try { D.ui = D.ui || {}; var rpc = k.card('<div id="bahrp">' + BAH.report(D, D.ui.rp || 'm') + '</div>'), rpb = function () { [].forEach.call(rpc.querySelectorAll('[data-rpp]'), function (b) { b.onclick = function () { D.ui.rp = b.getAttribute('data-rpp'); k.save(); rpc.querySelector('#bahrp').innerHTML = BAH.report(D, D.ui.rp); rpb() } }) }; rpb() } catch (e) {} }   // 📈 activity → deals report (Sam, 16 Dec 2026)
      if (p.pro !== 'general') {
      var dc = k.card('<div class="h2">🏆 My EOIs & deals · ' + new Date().getFullYear() + '</div>' +
        '<div class="grid2"><div class="tile"><small class="sub">Deals closed</small><div style="font-size:24px;font-weight:900">' + st.n + '</div></div><div class="tile"><small class="sub">My commission</small><div style="font-size:22px;font-weight:900;color:#ffd23f">AED ' + fmt(st.comm) + '</div></div>' +
        '<div class="tile"><small class="sub">Sales value</small><div style="font-size:18px;font-weight:800">AED ' + fmt(st.vol) + '</div></div><div class="tile"><small class="sub">EOIs</small><div style="font-size:18px;font-weight:800">' + st.eoi + ' <small class="sub">(' + st.won + ' won · ' + st.open + ' open · ' + st.lost + ' lost)</small></div></div></div>' +
        (p.deals.length ? p.deals.slice().sort(function (a, b) { return b.date.localeCompare(a.date) }).slice(0, 12).map(function (x) {
          return '<div class="li"><span style="font-size:20px">' + (x.t === 'deal' ? '🤝' : x.st === 'won' ? '✅' : x.st === 'lost' ? '❌' : '📝') + '</span><span class="tx"><b>' + esc(x.proj || '') + '</b>' + (x.dev ? ' · ' + esc(x.dev) : '') + (x.beds ? ' · ' + esc(x.beds) : '') + '<br><small class="sub">' + (x.t === 'deal' ? 'Deal' : 'EOI') + ' · ' + x.date + (x.amt ? ' · AED ' + fmt(x.amt) : '') + (x.comm ? ' · commission AED ' + fmt(x.comm) + (x.rcv ? ' · ✅ received' + (x.proof ? ' (' + proofTxt(x) + ')' : '') : '') : '') + '</small>' + (x.t === 'deal' && x.comm && !x.rcv ? '<br><button class="btn sm" style="margin-top:6px" data-grv="' + x.id + '">💰 Commission received</button>' : '') + '</span><button class="x" data-gde="' + x.id + '" aria-label="Edit" title="Edit" style="margin-right:4px">✏️</button><button class="x" data-gd="' + x.id + '" aria-label="Remove">✕</button></div>' }).join('') : '<p class="sub">No EOIs or deals yet. Tap 📝 or 🤝 above when you get one.</p>'));
      dc.id = 'gp-deals'; dc.setAttribute('data-art', 'deals=' + (st.n || 0) + ' won=' + (st.won || 0) + ' open=' + (st.open || 0) + ' lost=' + (st.lost || 0) + ' ');
      // my results: every number side by side, so later I can see what activity leads to a deal
      var yr1 = String(new Date().getFullYear()), dsub = Object.keys(p.sub || {}).filter(function (d) { return d.indexOf(yr1) === 0 }).length || 0;
      var rows = [['raw', 'Leads received'], ['q', 'Conversations'], ['meet', 'Meetings / proposals'], ['eoi', 'EOIs'], ['deals', 'Deals']].concat(myNums(p).map(function (c) { return [c.id, esc(c.n)] }));
      var cell = function (v) { return '<td style="text-align:right;padding:6px 4px">' + v + '</td>' };
      var rc = k.card('<div class="h2">📊 My results</div><p class="sub">What your submitted reports add up to. Per deal = how much of each it took this year to close one deal, so you can see what really works.</p>' +
        '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="color:#9fb0c8;font-size:11.5px"><td></td>' + ['Today', 'Week', 'Month', 'Year', 'Per day', 'Per deal'].map(function (h) { return '<td style="text-align:right;padding:4px">' + h + '</td>' }).join('') + '</tr>' +
        rows.map(function (r) { var yv = sm.y[r[0]] || 0; return '<tr style="border-top:1px solid rgba(255,255,255,.08)"><td style="padding:6px 4px;font-weight:700">' + r[1] + '</td>' + cell(+L[r[0]] || 0) + cell(sm.w[r[0]] || 0) + cell(sm.m[r[0]] || 0) + cell('<b>' + yv + '</b>') + cell(dsub ? Math.round(yv / dsub * 10) / 10 : '–') + cell(r[0] !== 'deals' && sm.y.deals ? Math.round(yv / sm.y.deals * 10) / 10 : '–') + '</tr>' }).join('') +
        '</table></div><p class="sub" style="font-size:12px;margin-top:6px">' + dsub + ' report' + (dsub === 1 ? '' : 's') + ' submitted in ' + yr1 + '. Add your own numbers (calls, messages, viewings…) in Log today\'s numbers.</p>');
      rc.id = 'gp-res'; rc.setAttribute('data-art', ['raw', 'q', 'meet', 'eoi', 'deals'].map(function (k2) { return 'r' + k2 + '=' + (+sm.y[k2] || 0) }).join(' ') + ' ');
      }
    }
    // the four lists
    ['d', 'w', 'm', 'y'].forEach(function (per) {
      var dn = p.done[K[per]] = p.done[K[per]] || {}, x = pd[per];
      var row = function (t) { var ok = isDone(p, per, t, n, K, sm), kp = !!t[2], g = kp ? (per === 'd' ? n.d : per === 'w' ? n.w : per === 'm' ? n.m : n.y)[t[2]] : 0;
        return '<div class="li"><button class="ck' + (ok ? ' on' : '') + '" ' + (kp ? 'disabled title="Ticks itself when your logged numbers reach the target"' : 'data-gt="' + per + '|' + t[0] + '"') + '>' + (ok ? '✓' : '') + '</button><span class="tx"' + (ok ? ' style="opacity:.6;text-decoration:line-through"' : '') + '>' + t[1] + (kp ? '<br><small class="sub">' + fmt(sm[per][t[2]]) + ' / ' + fmt(g) + ' logged</small>' : '') + '</span>' + (kp && !ok && p.pro !== 'employee' ? '<button class="btn sm" data-glog="' + t[2] + '" style="flex:none;margin-right:4px">➕ Log</button>' : '') + '<button class="x" data-gx="' + per + '|' + t[0] + '|' + (t[3] == null ? '' : t[3]) + '" aria-label="Remove">✕</button></div>' };
      var c = k.card('<div class="h2">' + PER[per][2] + ' ' + PER[per][0] + ' <small class="sub" style="font-size:13px">' + (x.n ? x.n + ' pending' : '✅ done') + '</small></div>' + T[per].map(row).join('') +
        '<div class="row" style="gap:8px;margin-top:8px"><input class="in" id="ga_' + per + '" placeholder="Add my own ' + PER[per][0].toLowerCase() + ' task"><button class="btn sm" data-ga="' + per + '">+ Add</button></div>');
      c.id = 'gp-' + per;
    });
    // ➕ Log on a number task takes you to its counter in "Log today's numbers" (Sam, 6 Dec 2026)
    [].forEach.call(document.querySelectorAll('[data-glog]'), function (b) { b.onclick = function () { var e = document.getElementById('gc_' + b.getAttribute('data-glog')) || document.getElementById('gsub'); if (!e) return; e.scrollIntoView({ behavior: 'smooth', block: 'center' }); e.style.transition = 'box-shadow .3s'; e.style.boxShadow = '0 0 0 2px #ffd23f,0 0 24px rgba(255,210,63,.5)'; e.style.borderRadius = '12px'; setTimeout(function () { e.style.boxShadow = '' }, 2200) } });
    // settings
    var hidden = Object.keys(p.off).length;
    k.card('<details' + (p.set ? '' : ' open') + ' id="gpd"><summary class="h2" style="cursor:pointer">⚙️ My numbers</summary>' +
      '<label class="lbl" for="gpp">My work</label><select class="sel" id="gpp">' + Object.keys(PRO).map(function (x) { return '<option value="' + x + '"' + (x === p.pro ? ' selected' : '') + '>' + PRO[x].label + '</option>' }).join('') + '</select>' +
      '<div class="grid2"><div><label class="lbl" for="gpt">Yearly ' + PR.money + ' target (AED)</label><input class="in" id="gpt" type="number" value="' + p.target + '"></div><div><label class="lbl" for="gpc">' + (p.pro === 'realestate' ? 'My commission per deal (AED)' : 'Value per ' + PR.unit + ' (AED)') + '</label><input class="in" id="gpc" type="number" value="' + p.perDeal + '"></div></div>' +
      '<button class="btn ghost sm full" id="gpsug" style="margin-top:8px">💡 Work out my target from my money goals</button><p class="sub" id="gpsx" style="margin-top:6px"></p>' +
      (p.pro === 'realestate' || p.pro === 'sales' ? '<div class="lbl" style="margin-top:12px">My funnel: what it takes to get 1 ' + PR.unit + '</div><div class="grid2"><div><label class="lbl" for="gpr">' + (p.pro === 'realestate' ? 'Raw leads' : 'Leads') + '</label><input class="in" id="gpr" type="number" value="' + p.r.raw + '"></div><div><label class="lbl" for="gpq">' + (p.pro === 'realestate' ? 'Qualified leads' : 'Conversations') + '</label><input class="in" id="gpq" type="number" value="' + p.r.q + '"></div></div><div class="grid2"><div><label class="lbl" for="gpm">' + (p.pro === 'realestate' ? 'Meetings' : 'Proposals') + '</label><input class="in" id="gpm" type="number" value="' + p.r.m + '"></div><div><label class="lbl" for="gpw">Working days a week</label><input class="in" id="gpw" type="number" min="1" max="7" value="' + p.days + '"></div></div>' : '') +
      '<div class="grid2" style="margin-top:6px"><div><label class="lbl" for="gps">Save toward goals each month (AED)</label><input class="in" id="gps" type="number" value="' + (p.save || '') + '" placeholder="from your money meter"></div><div style="display:flex;align-items:flex-end"><button class="btn full" id="gpok">Save my numbers</button></div></div>' +
      (hidden ? '<p class="sub" style="margin-top:10px">' + hidden + ' task' + (hidden > 1 ? 's' : '') + ' hidden. <a href="#" id="gpun" style="color:#3ce6d2">Show them again</a></p>' : '') + '</details>');

    // ---- wiring ----
    var save = function () { k.save(); k.go('plan') };
    [].forEach.call(document.querySelectorAll('[data-gs]'), function (b) { b.onclick = function () { var e = document.getElementById('gp-' + b.getAttribute('data-gs')); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) } });
    var autoSub = function (key) { L[key] = +p.draft[key] || 0; p.sub = p.sub || {}; p.sub[today] = new Date().toISOString() };   // every tap is part of today's report straight away (Sam, 7 Dec 2026)
    [].forEach.call(document.querySelectorAll('[data-gc]'), function (b) { b.onclick = function () { var key = b.getAttribute('data-gc'); p.draft[key] = Math.max(0, (+p.draft[key] || 0) + +b.getAttribute('data-v')); autoSub(key); save() } });
    [].forEach.call(document.querySelectorAll('[data-gi]'), function (b) { b.onchange = function () { var key = b.getAttribute('data-gi'); p.draft[key] = Math.max(0, Math.round(+b.value || 0)); autoSub(key); save() } });
    if (window.SUBC) try { SUBC.enhance(D, [].map.call(document.querySelectorAll('[data-gi]'), function (b) { var key = b.getAttribute('data-gi'); return { key: key, el: document.getElementById('gc_' + key) || b.parentNode, get: function () { return +b.value || 0 }, set: function (v) { b.value = v; if (b.onchange) b.onchange() } } }), save) } catch (e) {}   // ▸ Split: cold / warm / hot calls… (Sam, 20 Dec 2026)
    [].forEach.call(document.querySelectorAll('[data-gt]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-gt').split('|'), dn = p.done[K[a[0]]] = p.done[K[a[0]]] || {}; if (dn[a[1]]) delete dn[a[1]]; else dn[a[1]] = 1; if (window.FX && dn[a[1]] && FX.tick) FX.tick(); save() } });
    [].forEach.call(document.querySelectorAll('[data-gx]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-gx').split('|'); if (a[2] !== '') p.extra[a[0]].splice(+a[2], 1); else p.off[a[1]] = 1; save() } });
    [].forEach.call(document.querySelectorAll('[data-ga]'), function (b) { var per = b.getAttribute('data-ga'), inp = document.getElementById('ga_' + per); var add = function () { var v = inp.value.trim(); if (!v) return; (p.extra[per] = p.extra[per] || []).push(v); save() }; b.onclick = add; inp.onkeydown = function (e) { if (e.key === 'Enter') add() } });

    var form = function (type, from, ed) {
      var f = from || {}, box = document.getElementById('gnf'); if (!box) return; if (ed) { f = Object.assign({}, ed, type === 'deal' ? { price: ed.amt } : {}); from = null }
      box.innerHTML = '<div style="border:1px solid rgba(243,220,151,.4);border-radius:14px;padding:12px;margin-top:10px"><b>' + (ed ? '✏️ Edit ' : '') + (type === 'deal' ? '🤝 Deal closed' : '📝 EOI submitted') + '</b>' + (function () { var L = ((D.crm && D.crm.opps) || []).filter(function (o) { return o.life === 'active' || o.life === 'hold' }); if (ed || !L.length) return ''; var cn = function (o) { var c = (D.crm.clients || []).filter(function (z) { return z.id === o.cid })[0]; return (c && c.n) || '?' }; return '<label class="lbl" for="gfl">Which lead? (optional, updates the lead too)</label><select class="sel" id="gfl"><option value="">Not linked to a lead</option>' + L.map(function (o) { return '<option value="' + o.id + '"' + (f.crm === o.id ? ' selected' : '') + '>' + esc(cn(o)) + ' · 🔖 ' + esc((o.xref && o.xref.no) || o.id) + '</option>' }).join('') + '</select>' })() +
        '<div class="grid2"><div><label class="lbl">Date</label><input class="in" id="gfd" type="date" value="' + (ed ? ed.date : type === 'deal' && from ? dkey() : (f.date || dkey())) + '"></div><div><label class="lbl">Bedrooms / type</label><select class="sel" id="gfb"><option value="">Choose</option>' + BEDS.map(function (b) { return '<option' + (f.beds === b ? ' selected' : '') + '>' + b + '</option>' }).join('') + '</select></div></div>' +
        '<div class="grid2"><div><label class="lbl">Developer</label><input class="in" id="gfv" value="' + esc(f.dev || '') + '" placeholder="e.g. Emaar"></div><div><label class="lbl">Project</label><input class="in" id="gfp" value="' + esc(f.proj || '') + '" placeholder="e.g. Golf Trails"></div></div>' +
        '<div class="grid2"><div><label class="lbl">' + (type === 'deal' ? 'Property price (AED)' : 'EOI amount (AED)') + '</label><input class="in" id="gfa" type="number" inputmode="numeric" value="' + (type === 'deal' ? (f.price || '') : (f.amt || '')) + '"></div>' +
        (type === 'deal' ? '<div><label class="lbl">My commission (AED)</label><input class="in" id="gfc" type="number" inputmode="numeric" value="' + (f.comm || '') + '"></div></div><div class="grid2"><div><label class="lbl">Commission expected by</label><input class="in" id="gfe" type="date" placeholder="about 3 months"></div><div><label class="lbl">Already received?</label><select class="sel" id="gfr"><option value="">Not yet</option><option value="1">Yes, received</option></select></div>' : '<div><label class="lbl">Unit price, if known (AED)</label><input class="in" id="gfu" type="number" inputmode="numeric" value="' + (f.price || '') + '"></div>') + '</div>' +
        '<div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="gfs" style="flex:1">Save</button><button class="btn ghost" id="gfx">Cancel</button></div></div>';
      document.getElementById('gfx').onclick = function () { box.innerHTML = '' };
      document.getElementById('gfs').onclick = function () {
        var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : '' }, d = v('gfd') || dkey();
        var rec = { id: 'x' + Date.now().toString(36), t: type, date: d, dev: v('gfv'), proj: v('gfp'), beds: v('gfb'), amt: Math.max(0, +v('gfa') || 0) };
        if (type === 'deal') { rec.comm = Math.max(0, +v('gfc') || 0); if (v('gfe')) rec.due = v('gfe'); if (from && from.id) { rec.eoi = from.id; from.st = 'won'; from.won = d } }
        else rec.price = Math.max(0, +v('gfu') || 0);
        if (!rec.proj && !rec.dev) { alert('Add the developer or project, please.'); return }
        if (ed) {   // edit in place: date, price, commission, project… everything (Sam, 7 Dec 2026)
          var kk = type === 'deal' ? 'deals' : 'eoi';
          if (rec.date !== ed.date) { var O = p.log[ed.date]; if (O && O[kk]) O[kk] = Math.max(0, O[kk] - 1); var N2 = p.log[rec.date] = p.log[rec.date] || {}; N2[kk] = (N2[kk] || 0) + 1 }
          ['date', 'dev', 'proj', 'beds', 'amt'].forEach(function (x) { ed[x] = rec[x] });
          if (type === 'deal') { ed.comm = rec.comm; if (rec.due) ed.due = rec.due; else delete ed.due; if (ed.rcv && paid(ed) < +ed.comm) { delete ed.rcv; ed.rcvAmt = paid(ed) } setPending(D, ed); if (v('gfr') && left(ed) > 0) rcvComm(D, ed, left(ed), rec.date) }
          else ed.price = rec.price;
          if (window.FX && FX.tick) FX.tick(); save(); return;
        }
        p.deals.push(rec); var DL = p.log[d] = p.log[d] || {}; DL[type === 'deal' ? 'deals' : 'eoi'] = (DL[type === 'deal' ? 'deals' : 'eoi'] || 0) + 1;
        // commission joins Money as money on its way, then the net worth when received
        if (type === 'deal' && rec.comm) { D.port = D.port || { assets: [], debts: [], snaps: [], set: { monthly: (D.goal && D.goal.mo) || 0, target: 0, expenses: 10000, age: 0, extra: 0, price: 1000000, dep: 20 } }; var PS = D.port.set; PS.pending = PS.pending || []; PS.pending.push({ n: 'Commission: ' + (rec.proj || rec.dev), amt: rec.comm, deal: rec.id }) }
        if (type === 'deal' && v('gfr')) rcvComm(D, rec, rec.comm, d);
        var lid = v('gfl'), LO = lid && D.crm ? (D.crm.opps || []).filter(function (z) { return z.id === lid })[0] : null;   // logged in Goals → the lead moves on too
        if (LO) { rec.crm = LO.id; var hs = function (e2, w) { (LO.hist = LO.hist || []).push({ d: new Date().toISOString(), ev: e2, why: w + ' (logged in Goals)' }) }; LO.up = d;
          if (type === 'eoi') { LO.eoi = { pid: rec.id, st: 'submitted', amt: rec.amt, proj: rec.proj || rec.dev, at: d }; if (LO.stg < 5) LO.stg = 5; hs('EOISubmitted', rec.proj || rec.dev) }
          else { LO.deal = { st: 'confirmed', d: d, price: rec.amt, rate: rec.amt ? rec.comm / rec.amt * 100 : 0, share: 100, ref: rec.id, refAmt: 0, exp: 0, tax: 0, due: rec.due || '', pid: rec.id, parts: v('gfr') ? [{ d: d, a: rec.comm, ref: 'Goals' }] : [] }; LO.life = 'won'; if (LO.stg < 6) LO.stg = 6; LO.close = LO.close || {}; if (LO.close.logged) { var DLx = p.log[d]; if (DLx && DLx.deals) DLx.deals = Math.max(0, DLx.deals - 1) } LO.close.logged = LO.close.logged || d; hs('DealConfirmed', 'AED ' + fmt(rec.amt)); (D.crm.tasks || []).forEach(function (t) { if (t.oid === LO.id && t.st === 'open') { t.st = 'done'; t.end = d } }) } }
        if (window.CELE) CELE.add(D, { t: type, proj: rec.proj, dev: rec.dev, beds: rec.beds, comm: rec.comm || 0, amt: rec.amt });
        if (window.FX && FX.tick) FX.tick(); save();
      };
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    [].forEach.call(document.querySelectorAll('[data-gn]'), function (b) { b.onclick = function () { var t = b.getAttribute('data-gn'); if (t === 'eoi') { pipe(D, k, 'eoi', { add: 1 }); return } if (t === 'deal') { pipe(D, k, 'deal', { pick: 1 }); return }   // one EOI form: lead source + Lead Ref (Sam, 18 Dec 2026)
      form(t) } });
    var byId = function (id) { return p.deals.filter(function (x) { return x.id === id })[0] };
    [].forEach.call(document.querySelectorAll('[data-gde]'), function (b) { b.onclick = function () { var x = byId(b.getAttribute('data-gde')); if (x) form(x.t === 'deal' ? 'deal' : 'eoi', null, x) } });
    [].forEach.call(document.querySelectorAll('[data-fw]'), function (b) { b.onclick = function () { pipe(D, k, 'eoi', { cv: b.getAttribute('data-fw') }) } });   // one place for EOIs, deals and commission (Sam, 18 Dec 2026)
    if (window.__eoi2deal) { var x2 = byId(window.__eoi2deal); window.__eoi2deal = null; if (x2) setTimeout(function () { form('deal', x2); var f2 = document.getElementById('gnf'); if (f2) f2.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, 200) }   // from the deal pipeline (Sam, 16 Dec 2026)
    [].forEach.call(document.querySelectorAll('[data-fl]'), function (b) { b.onclick = function () { var x = byId(b.getAttribute('data-fl')); if (x) { x.st = 'lost'; save() } } });
    [].forEach.call(document.querySelectorAll('[data-fs]'), function (b) { b.onclick = function () { var x = byId(b.getAttribute('data-fs')), d = new Date(); d.setDate(d.getDate() + 7); if (x) { x.snz = dkey(d); save() } } });
    [].forEach.call(document.querySelectorAll('[data-grv]'), function (b) { b.onclick = function () { var x = byId(b.getAttribute('data-grv')); if (x) rcvForm(D, x, save) } });
    [].forEach.call(document.querySelectorAll('[data-gd]'), function (b) { b.onclick = function () { var x = byId(b.getAttribute('data-gd')); if (!x || !confirm('Remove this ' + (x.t === 'deal' ? 'deal' : 'EOI') + '?')) return;
      var DL = p.log[x.date]; if (DL) { var kk = x.t === 'deal' ? 'deals' : 'eoi'; DL[kk] = Math.max(0, (DL[kk] || 0) - 1) }
      if (x.eoi) { var e = byId(x.eoi); if (e) { delete e.st; delete e.won } }
      p.deals = p.deals.filter(function (y) { return y !== x }); save() } });
    var ga = document.getElementById('gcma'), gn = document.getElementById('gcmn');
    if (ga) { var addN = function () { var t = (gn.value || '').trim().slice(0, 40); if (!t) { gn.focus(); return } p.cm = p.cm || []; var old = p.cm.filter(function (c) { return c.n.toLowerCase() === t.toLowerCase() })[0]; if (old) delete old.off; else p.cm.push({ id: 'c_' + Date.now().toString(36), n: t }); save() }; ga.onclick = addN; gn.onkeydown = function (e) { if (e.key === 'Enter') addN() } }
    [].forEach.call(document.querySelectorAll('[data-gcx]'), function (b) { b.onclick = function () { var c = (p.cm || []).filter(function (x) { return x.id === b.getAttribute('data-gcx') })[0]; if (c && confirm('Stop tracking "' + c.n + '"? Numbers you already submitted stay in your history.')) { c.off = 1; save() } } });
    [].forEach.call(document.querySelectorAll('[data-gsug]'), function (b) { b.onclick = function () { var gi = document.getElementById('gcmn'), ga2 = document.getElementById('gcma'); if (gi && ga2) { gi.value = b.getAttribute('data-gsug'); ga2.click() } } });
    var sb = document.getElementById('gsub');
    if (sb) sb.onclick = function () {
      [].forEach.call(document.querySelectorAll('[data-gi]'), function (b) { p.draft[b.getAttribute('data-gi')] = Math.max(0, Math.round(+b.value || 0)) });
      keysOf(p).forEach(function (x) { L[x] = +p.draft[x] || 0 });   // overwrite today's numbers with this report
      L.deals = p.deals.filter(function (x) { return x.t === 'deal' && x.date === today }).length; L.eoi = p.deals.filter(function (x) { return x.t === 'eoi' && x.date === today }).length;
      p.sub = p.sub || {}; p.sub[today] = new Date().toISOString(); k.save();
      var ss = document.getElementById('gss'); if (ss) ss.textContent = '✅ Submitted at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '. Submit again any time before midnight: the last one counts.';
      [].forEach.call(document.querySelectorAll('.gc small'), function (e, i) { var key = keysOf(p)[i]; if (key) e.textContent = e.textContent.replace(/submitted today \d+/, 'submitted today ' + L[key]) });
      var w = sum(p, 'w'), m = sum(p, 'm'), y = sum(p, 'y'), line = function (x) { if (p.pro === 'general') return myNums(p).map(function (c) { return (x[c.id] || 0) + ' ' + esc(c.n).toLowerCase() }).join(' · '); return x.raw + ' leads · ' + x.q + ' conversations · ' + x.meet + ' meetings · ' + x.deals + ' deal' + (x.deals === 1 ? '' : 's') + (x.eoi ? ' · ' + x.eoi + ' EOI' : '') + myNums(p).map(function (c) { return ' · ' + (x[c.id] || 0) + ' ' + esc(c.n).toLowerCase() }).join('') };
      document.getElementById('gsm').innerHTML = 'Report saved ✓ Added to your totals. Good night 🌙<br><b>Week:</b> ' + line(w) + '<br><b>Month:</b> ' + line(m) + '<br><b>Year:</b> ' + line(y) + (p.pro === 'general' ? '' : ' · AED ' + fmt(commYear(p, y)) + ' commission');
      if (window.FX && FX.tick) FX.tick();
    };
    var $ = function (id) { return document.getElementById(id) };
    $('gpp').onchange = function () { p.pro = $('gpp').value; p.proSet = 1; if (p.pro === 'realestate' && !p.target) p.target = 600000; save() };
    $('gpok').onclick = function () {
      p.target = Math.max(1, +$('gpt').value || p.target); p.perDeal = Math.max(1, +$('gpc').value || p.perDeal); p.save = Math.max(0, +$('gps').value || 0);
      if ($('gpr')) { p.r = { raw: Math.max(1, +$('gpr').value || 1), q: Math.max(1, +$('gpq').value || 1), m: Math.max(1, +$('gpm').value || 1) }; p.days = Math.min(7, Math.max(1, +$('gpw').value || 6)) }
      p.set = 1; save();
    };
    if ($('gpun')) $('gpun').onclick = function (e) { e.preventDefault(); p.off = {}; save() };
    $('gpsug').onclick = function () {
      var go = function () {
        var m = window.PORT.money(D), S = D.port.set || {}, other = (+S.otherin || 0) + (m.pas || 0);
        var need = Math.max(0, (m.out + m.perMo - other) * 12), t = Math.ceil(need / 10000) * 10000;
        $('gpt').value = t; $('gps').value = m.perMo || '';
        $('gpsx').innerHTML = 'Out each month AED ' + fmt(m.out) + ' + save for goals AED ' + fmt(m.perMo) + ' − salary & passive AED ' + fmt(other) + ' = <b>AED ' + fmt(need / 12) + ' a month</b>, so about <b>AED ' + fmt(t) + ' a year</b>. Tap “Save my numbers” to use it.';
      };
      if (window.PORT && PORT.money) go(); else { var sc = document.createElement('script'); sc.src = '/planner/port.js?v=' + (window.PORTV || 36); sc.onload = go; document.head.appendChild(sc) }
    };
    // the Reels Studio has its own tab; a shortcut here
    if (window.REELS) { var rc = k.card('<div class="h2">🎬 Reels Studio</div><p class="sub">Turn an idea into a reel script, then record it with the teleprompter and camera.</p><button class="btn full" id="gpst">Open the Studio ›</button>'); rc.querySelector('#gpst').onclick = function () { k.go('studio') } }
  }

  // ---------- Home card + ticker text ----------
  function home(D) {
    var o = pend(D); if (!o) return ''; var pp = init(D), st = dealStats(pp);
    return '<div class="h2">🎯 Goal Meter</div>' + (pp.pro !== 'employee' && (st.n || st.eoi) ? '<p class="sub" style="margin:4px 0 8px">🏆 This year: <b>' + st.n + ' deal' + (st.n === 1 ? '' : 's') + '</b> · AED ' + fmt(commYear(pp, sum(pp, 'y'))) + ' commission · ' + st.open + ' EOI open</p>' : '') + ['d', 'w', 'm', 'y'].map(function (per) { var x = o[per];
      return '<button class="ov" data-gh="' + per + '"><i>' + PER[per][2] + '</i><span>' + PER[per][0] + (x.n ? ' · <b style="color:#ff9f43">' + x.n + ' pending</b>' : ' · <b style="color:#3ce6d2">all done</b>') + '<small>' + (x.n ? x.list.slice(0, 2).map(function (s) { return '• ' + s.replace(/<[^>]+>/g, '') }).join('<br>') : 'Great work') + '</small></span><em>›</em></button>' }).join('');
  }
  function ticker(D) {
    var o = pend(D); if (!o) return '';
    return ['d', 'w', 'm', 'y'].map(function (per) { var x = o[per]; return PER[per][2] + ' ' + PER[per][1] + ': ' + (x.n ? x.n + ' pending' + (x.list[0] ? ' (' + x.list[0].replace(/<[^>]+>/g, '') + ')' : '') : 'all done ✅') }).join('   •   ');
  }

  // ---------- My online income (Sam, 6 Dec 2026): subscription sites as passive income, projected month by month ----------
  var OLSEED = [{ n: 'Wealth Path Planner', price: 20, launch: '', s6: 100, g: 10, cap: 1000, cost: 300 }, { n: 'DealPro Agent', price: 49, launch: '', s6: 20, g: 8, cap: 200, cost: 200 }];
  var OLIDEAS = [
    ['🏢', 'Landlord Desk', 'Small landlords: rent cheques, Ejari and service-charge reminders, tenant documents, yearly yield report', 'AED 19/mo'],
    ['🏗️', 'Off-Plan Tracker', 'Buyers: every instalment date, escrow receipts, construction updates, handover and snagging checklist', 'AED 15/mo'],
    ['🪪', 'Family Docs Vault', 'Expiry alerts for Emirates ID, visa, passport, car, trade licence and Golden Visa for the whole family', 'AED 10/mo'],
    ['🏖️', 'Holiday Home Host', 'Short-let owners: permit renewals, nightly-price helper, cleaning schedule, monthly profit report', 'AED 49/mo'],
    ['🎬', 'Agent Content Kit', 'Agents: ready daily posts, reel scripts, hooks and market updates in their own branding', 'AED 99/mo'],
    ['🧭', 'Move to Dubai', 'Newcomers: cost-of-living planner, area matcher, school and commute finder, first-90-days checklist', 'AED 29/mo'],
    ['🏡', 'Home Back Home', 'Expats: FX alerts, savings plan and checklist to buy land or a house back in Nepal, India or Pakistan', 'AED 15/mo'],
    ['💳', 'Mortgage Ready', 'Buyers: debt-burden and eligibility check, documents list, credit-score tips, bank-ready file', 'AED 19/mo']];
  // more ideas, incl. for families and children (Sam, 13 Dec 2026): added once to the list for Sam
  var OLIDEAS2 = [
    ['👨‍👩‍👧', 'Family & Kids Mode', 'The Planner on a child\'s phone with parental consent: savings jar, chores, missions; portfolio locked until 18', 'AED 15/mo per family'],
    ['📱', 'Screen-Time Guard', 'Parents set screen and game limits on the child\'s phone; games lock at the limit; extra time earned with missions', 'AED 12/mo'],
    ['🐷', 'Pocket Money Bank', 'Virtual allowance, savings goals and parent top-ups that teach children to save before they spend', 'AED 9/mo'],
    ['🧑‍🎓', 'Teen Earn & Learn', 'Safe, parent-approved small jobs and skills for 13 to 18-year-olds: tutoring, design, video editing', 'AED 10/mo'],
    ['🎓', 'University Fund Planner', 'How much to put aside each month for each child\'s university, with progress and reminders', 'AED 10/mo'],
    ['🐣', 'New Baby Budget', 'Costs for the first 3 years, hospital and visa papers checklist, and a savings plan for the baby', 'AED 9/mo'],
    ['💍', 'Big Day Saver', 'Wedding or big-event budget, vendor payments and a savings plan to pay for it without debt', 'AED 9/mo'],
    ['🧓', 'Retire Ready', 'Expats: end-of-service gratuity, pension and investments in one plan for the day work becomes optional', 'AED 15/mo'],
    ['🌱', 'Life Path AI', 'One plan from birth to legacy: what to learn, save, protect and own at each stage, with reviews and forecasts', 'AED 29/mo'],
    ['🧾', 'Service Charge Watch', 'Owners: service-charge history by building, due dates and alerts when charges jump', 'AED 9/mo'],
    ['🤲', 'Zakat & Giving Tracker', 'Works out zakat on savings, gold and property income, and tracks giving through the year', 'AED 5/mo']];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  var OLCSS = '.ol-r{border:1px solid rgba(243,220,151,.22);border-radius:14px;padding:10px;margin-top:10px;background:rgba(255,255,255,.03)}.ol-h{display:flex;align-items:center;gap:8px}.ol-h b{flex:1;min-width:0;font:900 15px Montserrat,system-ui,sans-serif;color:#fff}.ol-h span{color:#ffd23f;font:800 12px Montserrat,system-ui,sans-serif;white-space:nowrap}.ol-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.ol-t{grid-template-columns:repeat(4,minmax(0,1fr))}.ol-g div{background:rgba(255,255,255,.05);border-radius:10px;padding:6px;text-align:center;min-width:0}.ol-g small{display:block;color:#9FB2CF;font:700 10.5px/1.25 Montserrat,system-ui,sans-serif}.ol-g b{display:block;font:900 13.5px Montserrat,system-ui,sans-serif;color:#3ce6d2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ol-e{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.ol-e label{display:flex;flex-direction:column;justify-content:space-between;min-width:0;color:#9FB2CF;font:700 10.5px/1.25 Montserrat,system-ui,sans-serif}.ol-e input{display:block;width:100%;min-width:0;max-width:100%;-webkit-appearance:none;appearance:none;box-sizing:border-box;margin-top:2px;background:#0b1222;border:1px solid rgba(243,220,151,.3);border-radius:8px;color:#fff;padding:6px;font:700 13px Montserrat,system-ui,sans-serif}.ol-e input[type=month]{padding:6px 4px!important;font-size:13px!important;text-align:left;min-height:35px!important}.ol-e input::-webkit-date-and-time-value{text-align:left}@media(max-width:560px){.ol-e{grid-template-columns:repeat(2,minmax(0,1fr))}}.ol-i{margin-top:12px}.ol-i summary{cursor:pointer;font:800 14px Montserrat,system-ui,sans-serif;color:#F3DC97;padding:6px 0}';
  function olInit(D, admin) {
    if (!document.getElementById('olcss')) { var st = document.createElement('style'); st.id = 'olcss'; st.textContent = OLCSS; document.head.appendChild(st) }
    var o = D.online = D.online || {}; if (!o.st) { o.st = admin ? JSON.parse(JSON.stringify(OLSEED)) : []; o.st.forEach(function (x) { x.launch = x.launch || nextMo() }) }
    if (o.fee == null) o.fee = 5; if (!o.ideas) o.ideas = admin ? OLIDEAS.map(function (x) { return { ic: x[0], n: x[1], d: x[2], pr: x[3] } }) : [];
    if (admin && (+o.ideasV || 0) < 2) { var hv = o.ideas.map(function (x) { return x.n }); OLIDEAS2.forEach(function (x) { if (hv.indexOf(x[1]) < 0) o.ideas.push({ ic: x[0], n: x[1], d: x[2], pr: x[3] }) }); o.ideasV = 2 }
    return o;
  }
  function nextMo() { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1); return d.toISOString().slice(0, 7) }
  function moDiff(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) }
  // subscribers in a given month: straight line to the 6-month number, then growth % a month up to the cap
  function olSubs(x, ym) { var m = moDiff(x.launch || nextMo(), ym) + 1; if (m <= 0) return 0; var s6 = +x.s6 || 0, cap = +x.cap || 1e9; if (m <= 6) return Math.min(cap, s6 * m / 6); return Math.min(cap, s6 * Math.pow(1 + (+x.g || 0) / 100, m - 6)) }
  function olNet(o, x, ym) { var sb = olSubs(x, ym); return sb ? sb * (+x.price || 0) * (1 - (o.fee || 0) / 100) - (+x.cost || 0) : 0 }
  function olMonth(D, ym) { var o = D.online; if (!o || !o.st) return 0; return o.st.reduce(function (a, x) { return a + olNet(o, x, ym) }, 0) }
  function olYear(D, y) { var t = 0; for (var m = 1; m <= 12; m++) t += olMonth(D, y + '-' + (m < 10 ? '0' : '') + m); return t }
  function addYM(ym, n) { var d = new Date(ym + '-15'); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7) }
  function olCard(D, k) {
    var o = olInit(D, k.admin), f = function (n) { return Math.round(n || 0).toLocaleString('en-US') }, ym0 = new Date().toISOString().slice(0, 7);
    var ex = ((D.port && D.port.set && +D.port.set.expenses) || 0) || (D.money && D.money.exp || []).reduce(function (a, b) { return a + (+b.v || 0) }, 0);
    var pts = [0, 6, 12, 24, 36].map(function (n) { var y = addYM(ym0, n); return { n: n, ym: y, v: olMonth(D, y) } });
    var rows = o.st.map(function (x, i) {
      var s12 = olSubs(x, addYM(ym0, 12)), capAt = -1; for (var n = 0; n < 120; n++) if (olSubs(x, addYM(ym0, n)) >= (+x.cap || 1e9) - 0.5) { capAt = n; break }
      return '<div class="ol-r"><div class="ol-h"><b>' + esc(x.n) + '</b><span>AED ' + f(x.price) + '/mo · from ' + (x.launch || '') + '</span><button class="x" data-olx="' + i + '" aria-label="Remove">✕</button></div>' +
        '<div class="ol-g"><div><small>Subscribers in 12 months</small><b>' + f(s12) + '</b></div><div><small>Earns a month then</small><b>AED ' + f(olNet(o, x, addYM(ym0, 12))) + '</b></div><div><small>Reaches ' + f(x.cap) + '</small><b>' + (capAt < 0 ? 'later' : capAt === 0 ? 'now' : addYM(ym0, capAt)) + '</b></div></div>' +
        '<div class="ol-e"><label>Price<input data-ol="' + i + '|price" type="number" value="' + x.price + '"></label><label>Start (month)<input data-ol="' + i + '|launch" type="month" value="' + (x.launch || '') + '"></label><label>Subscribers at 6 months<input data-ol="' + i + '|s6" type="number" value="' + x.s6 + '"></label><label>Then grow % a month<input data-ol="' + i + '|g" type="number" value="' + x.g + '"></label><label>Up to (max)<input data-ol="' + i + '|cap" type="number" value="' + x.cap + '"></label><label>Running costs a month<input data-ol="' + i + '|cost" type="number" value="' + (x.cost || 0) + '"></label></div></div>';
    }).join('');
    var top = pts[4].v, cov = ex ? Math.round(top / ex * 100) : 0;
    var h = '<div class="h2">🚀 My online income</div><p class="sub">Small monthly subscriptions that keep paying you. Each site starts slowly, then grows a set % a month up to its limit. What it earns joins your wealth funnel and gets the same split.</p>' +
      (o.st.length ? '<div class="ol-g ol-t">' + pts.slice(1).map(function (p) { return '<div><small>' + (p.n < 12 ? 'In ' + p.n + ' months' : 'In ' + p.n / 12 + ' year' + (p.n > 12 ? 's' : '')) + '</small><b>AED ' + (p.v >= 1e4 ? (p.v / 1e3).toFixed(p.v >= 1e5 ? 0 : 1) + 'K' : f(p.v)) + '</b><small>a month</small></div>' }).join('') + '</div>' +
        (ex ? '<div class="gmb" style="height:10px;margin:8px 0 2px"><i style="width:' + Math.min(100, cov) + '%;background:#3ce6d2"></i></div><div class="sub">In 3 years this pays <b>' + cov + '%</b> of your monthly expenses (AED ' + f(ex) + ')</div>' : '') : '<p class="sub">Add a site, app or online service you run, or plan to run.</p>') +
      rows +
      '<div class="grid2" style="margin-top:10px"><input class="in" id="oln" placeholder="Site or app name"><input class="in" id="olp" type="number" placeholder="Price a month (AED)"></div><button class="btn ghost full" id="ola">+ Add an income stream</button>' +
      '<label class="lbl" for="olf">Payment and app-store fees %</label><input class="in" id="olf" type="number" step="0.5" value="' + o.fee + '">' +
      '<details class="ol-i"><summary>💡 Future income ideas (' + o.ideas.length + ')</summary>' + o.ideas.map(function (x, i) { return '<div class="ol-r"><div class="ol-h"><b>' + esc(x.ic || '💡') + ' ' + esc(x.n) + '</b><span>' + esc(x.pr || '') + '</span><button class="x" data-oix="' + i + '" aria-label="Remove">✕</button></div><div class="sub">' + esc(x.d || '') + '</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn ghost" data-oit="' + i + '" style="padding:6px 10px;font-size:12px">▶ Start it: add as a stream</button>' + (k.admin ? '<a class="btn" target="_blank" rel="noopener" style="padding:6px 10px;font-size:12px" href="https://claude.ai/new?q=' + encodeURIComponent('I want to build and launch this income idea as a small subscription app, connected to my Wealth Path Planner (planner.samsuryarealty.com, repo ChangeItSam/contents-for-real-estate): ' + x.n + (x.d ? ' — ' + x.d : '') + (x.pr ? ' (price ' + x.pr + ')' : '') + '. Give me the plan, then build the first version. Ask me before anything that costs money.') + '">🚀 Execute this idea ›</a>' : '') + '</div></div>' }).join('') +
      '<div class="grid2" style="margin-top:8px"><input class="in" id="oin" placeholder="New idea"><button class="btn" id="oia">+ Save idea</button></div></details>' +
      '<p class="sub" style="font-size:12px;margin-top:8px">Estimates for planning only. Subscribers and growth are never guaranteed, and some people cancel every month.</p>';
    var c = k.card(h), q = function (s) { return c.querySelectorAll(s) }, done = function () { k.save(); k.go('money') };
    [].forEach.call(q('[data-ol]'), function (e) { e.onchange = function () { var a = e.getAttribute('data-ol').split('|'), x = o.st[+a[0]]; x[a[1]] = a[1] === 'launch' ? e.value : Math.max(0, +e.value || 0); done() } });
    [].forEach.call(q('[data-olx]'), function (b) { b.onclick = function () { o.st.splice(+b.getAttribute('data-olx'), 1); done() } });
    [].forEach.call(q('[data-oix]'), function (b) { b.onclick = function () { o.ideas.splice(+b.getAttribute('data-oix'), 1); done() } });
    [].forEach.call(q('[data-oit]'), function (b) { b.onclick = function () { var x = o.ideas[+b.getAttribute('data-oit')]; o.st.push({ n: x.n, price: parseFloat(String(x.pr).replace(/[^\d.]/g, '')) || 19, launch: addYM(ym0, 6), s6: 50, g: 8, cap: 500, cost: 200 }); done() } });
    c.querySelector('#ola').onclick = function () { var n = c.querySelector('#oln').value.trim(), p = +c.querySelector('#olp').value; if (!n || !p) return; o.st.push({ n: n, price: p, launch: nextMo(), s6: 50, g: 8, cap: 500, cost: 0 }); done() };
    c.querySelector('#olf').onchange = function () { o.fee = Math.max(0, Math.min(50, +this.value || 0)); done() };
    c.querySelector('#oia').onclick = function () { var n = c.querySelector('#oin').value.trim(); if (!n) return; o.ideas.push({ ic: '💡', n: n, d: '', pr: '' }); done() };
    var dt = c.querySelector('details'); dt.open = !!window.__olopen; dt.ontoggle = function () { window.__olopen = dt.open ? 1 : 0 };
  }
  window.PLAN = { pipe: function (D, k, t, o) { pipe(D, k, t, o) }, lrxLink: function (D, id, code) { var p = init(D), r = p.deals.filter(function (z) { return z.id === id })[0], o = r ? linkOne(D, p, r, code) : null; if (o) try { crmSync(D, p) } catch (e) {} return o }, sync: function (D) { var p; try { p = init(D); autoLink(D, p) } catch (e) {} try { if (p) crmSync(D, p) } catch (e) {} }, render: render, pend: pend, home: home, ticker: ticker, init: init, deals: function (D) { var p = init(D); return { st: dealStats(p), comm: commYear(p, sum(p, 'y')), follow: followUps(p) } },
    rcv: function (D, x, amt, when, banked) { init(D); rcvComm(D, x, amt, when, banked) }, undoPart: function (D, x) { init(D); undoPart(D, x) }, setPending: function (D, x) { setPending(D, x) },   // used by Lead to Deal (Sam, 15 Dec 2026)
    commCard: commCard, dealsCard: dealsCard, pipe: pipe, dealMonths: function (D) { return dMonths(init(D).deals.filter(function (x) { return x.t === 'deal' })) }, olCard: olCard, olYear: olYear, olMonth: olMonth, comm: function (D) { var p = init(D); return { s: commStats(p), ask: commAsk(p), due: commDue, open: commOpen(p).map(function (x) { return { proj: x.proj, dev: x.dev, unit: x.unit, cn: x.cn, left: left(x), due: commDue(x), date: x.date } }).filter(function (x) { return x.left > 0 }).sort(function (a, b) { return b.left - a.left }) } } };
})();
