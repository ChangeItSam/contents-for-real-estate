/* LHE — Landlord Hub logic (Sam, 12 Dec 2026; Phase 1 of his Landlord Hub spec). Pure functions, no screen code, tested in node.
   Works on the Planner's existing property records (D.port assets with cat 'prop'): no second copy of a property.
   Definitions follow the spec: NOI = operating income − operating expenses (no debt service, capex or tax);
   gross yield = annual rent / value basis; net yield = NOI / value basis; three bases shown separately (purchase, all-in, current value).
   Money is kept in whole fils (integer) while adding up, to avoid floating-point drift. */
(function (root) {
  var VERSION = 'LH-1.0 (2026-12-12)';
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var D0 = function (s) { return new Date(s + 'T12:00:00') };
  var days = function (a, b) { return Math.round((D0(b) - D0(a)) / 864e5) };
  var addD = function (s, n) { var d = D0(s); d.setDate(d.getDate() + n); return ld(d) };
  var addM = function (s, m) { var d = D0(s); d.setMonth(d.getMonth() + m); return ld(d) };
  var EMXr = function () { return root.EMX || (typeof window !== 'undefined' && window.EMX) || null };
  var fils = function (v) { return Math.round((+v || 0) * 100) }, aed = function (f) { return f / 100 };

  // ---------- lifecycle (spec §2): each stage has a status, dates and an audit history; never completed from an estimate ----------
  var STAGES = [
    ['off', '🏗️', 'Off-plan, under construction'], ['notice', '📨', 'Handover notice received'], ['final', '💳', 'Final payment'],
    ['snag', '🔍', 'Inspection and snagging'], ['fix', '🛠️', 'Developer fixing defects'], ['keys', '🔑', 'Keys, title deed and utilities'],
    ['ready', '✨', 'Getting it ready to rent'], ['decide', '🤔', 'Choose: rent, live in, holiday home or sell'],
    ['listed', '📣', 'Listed for rent'], ['leased', '👤', 'Tenanted'], ['str', '🏖️', 'Holiday let (short-term)'], ['live', '🏠', 'I live in it'], ['vacant', '🚪', 'Empty'],
    ['moveout', '📦', 'Tenant moving out'], ['sale', '🏷️', 'For sale'], ['sold', '✅', 'Sold']];
  var SI = {}; STAGES.forEach(function (s, i) { SI[s[0]] = i });
  // the stage the existing record already implies (used until the owner sets one)
  function stageOf(a) {
    if (a.lc && a.lc.st && SI[a.lc.st] != null) return a.lc.st;
    if (a.str && a.str.on && (a.kind || 'off') !== 'off') return 'str';   // holiday let (Sam, 17 Dec 2026)
    var k = a.kind || 'off';
    if (k === 'off') return a.ho ? 'keys' : 'off';
    if (k === 'rent') return a.rent && +a.rent.a && a.rent.end && a.rent.end >= ld() ? 'leased' : 'vacant';
    if (k === 'live') return 'live'; if (k === 'empty') return 'vacant'; return 'decide';
  }
  // move to a stage: keeps who/when/note; going back is allowed (with history), never silently
  function setStage(a, st, note, by) {
    if (SI[st] == null) return false; var cur = stageOf(a); a.lc = a.lc || {}; a.lc.hist = a.lc.hist || [];
    if (cur === st && a.lc.st === st) return false;
    a.lc.hist.push({ from: cur, to: st, at: new Date().toISOString(), by: by || 'owner', note: String(note || '').slice(0, 200) }); a.lc.st = st; a.lc.at = ld();
    return true;
  }

  // ---------- handover checklist (spec §3) ----------
  var HO = [
    ['stmt', '🧾', 'Final statement from the developer received and checked'], ['pay', '💳', 'Final payment made (keep the receipt)'],
    ['appt', '📅', 'Handover appointment booked'], ['insp', '🔍', 'Inspection done (yourself or a snagging company)'],
    ['list', '📋', 'Snagging list sent to the developer'], ['rect', '🛠️', 'Developer fixed the snags'], ['reinsp', '🔁', 'Re-inspection done'],
    ['keys', '🔑', 'Keys, access cards and parking received'], ['deed', '📜', 'Title deed issued (DLD)'],
    ['dewa', '💡', 'DEWA electricity and water connected'], ['cool', '❄️', 'Cooling (district cooling) account, if applicable'], ['gas', '🔥', 'Gas connection, if applicable'],
    ['sc', '🏢', 'Service charges set up with the owners association'], ['ins', '🛡️', 'Home insurance'], ['clean', '🧽', 'Deep cleaning'],
    ['furn', '🛋️', 'Furnishing (if needed)'], ['photo', '📸', 'Photos for listing']];
  function hoProgress(a) { var t = (a.hov && a.hov.t) || {}, n = HO.filter(function (x) { return t[x[0]] && t[x[0]].done }).length; return { done: n, total: HO.length, pct: Math.round(n / HO.length * 100) } }

  // ---------- defects (snagging): severity, responsible party, deadline, evidence, resolution, reopen ----------
  var SEV = [['minor', 'Minor'], ['major', 'Major'], ['critical', 'Critical (safety, water, power)']], RESP = [['dev', 'Developer'], ['owner', 'Me (owner)'], ['contr', 'My contractor'], ['tenant', 'Tenant']];
  var DST = [['open', 'Open'], ['sent', 'Sent to responsible party'], ['fixed', 'Fixed (to check)'], ['ok', 'Checked and closed'], ['reopen', 'Reopened']];
  function defectMove(d, st, note) { if (!DST.some(function (x) { return x[0] === st })) return false; d.hist = d.hist || []; d.hist.push({ from: d.st || 'open', to: st, at: new Date().toISOString(), note: String(note || '').slice(0, 200) }); d.st = st; if (st === 'ok') d.closed = ld(); if (st === 'reopen') d.closed = ''; return true }
  function defectsOpen(a) { return ((a.hov && a.hov.d) || []).filter(function (d) { return d.st !== 'ok' }) }
  function defectsLate(a, today) { today = today || ld(); return defectsOpen(a).filter(function (d) { return d.due && d.due < today }) }

  // ---------- rent schedule (mirrors own.js: equal cheques spread over the lease) ----------
  function rentDates(R) { if (!R || !R.end || !(+R.a > 0)) return []; var n = Math.max(1, +R.ch || 1), st = R.st || addM(R.end, -12), mo = Math.max(1, (+R.end.slice(0, 4) - +st.slice(0, 4)) * 12 + (+R.end.slice(5, 7) - +st.slice(5, 7)) || 12), got = R.got || {}, L = [];
    for (var i = 0; i < n; i++) L.push({ d: addM(st, Math.round(mo / n * i)), v: Math.round(R.a / n), i: i, got: got[i] || '' }); return L }

  // ---------- money: income, operating costs, NOI, yields (spec §9) ----------
  var OPEX = { fix: 1, sc: 1, ins: 1, fee: 1, oth: 1 }, CAPEX = { capex: 1, furn: 1 };
  function finance(a, yr, opts) {
    yr = String(yr || ld().slice(0, 4)); opts = opts || {};
    var R = a.rent, lease = R && +R.a ? R : null, got = 0, due = 0;
    rentDates(lease).forEach(function (x) { if (x.got && x.got.slice(0, 4) === yr) got += fils(x.v); if (x.d.slice(0, 4) === yr) due += fils(x.v) });
    var annualRent = lease && a.kind === 'rent' ? fils(lease.a) : 0, strY = null;
    if (a.str && a.str.on && EMXr()) { strY = EMXr().strYear(a, yr); if (!annualRent) annualRent = fils(strY.payout) }   // holiday let: bookings after platform/operator fees count as rent; its running costs as costs
    var op = 0, cap = 0, scPaid = 0; (a.mx || []).forEach(function (m) { if (m.by === 'ten' || String(m.d).slice(0, 4) !== yr) return; if (CAPEX[m.c]) cap += fils(m.v); else { op += fils(m.v); if (m.c === 'sc') scPaid += fils(m.v) } });
    if (strY && annualRent === fils(strY.payout)) op += fils(strY.costs);
    var scEst = !scPaid && opts.sc ? fils(opts.sc) : 0;   // service charge estimate when none was recorded
    var noi = annualRent - op - scEst, price = fils(a.op), allIn = price ? price + Math.round(price * ((EMXr() ? EMXr().feePct(a) : 4) / 100)) + fils(a.fees || 0) : 0, val = fils(a.v);
    var y = function (num, base) { return base && annualRent ? Math.round(num / base * 10000) / 100 : null };   // no lease → no yield (not a negative one)
    return { yr: yr, rentAnnual: aed(annualRent), collected: aed(got), dueThisYear: aed(due), collectRate: due ? Math.round(got / due * 100) : null, opex: aed(op + scEst), opexEstimated: !!scEst, capex: aed(cap), noi: aed(noi),
      gross: { purchase: y(annualRent, price), allIn: y(annualRent, allIn), value: y(annualRent, val) }, net: { purchase: y(noi, price), allIn: y(noi, allIn), value: y(noi, val) },
      gain: price && val ? aed(val - price) : null };
  }
  // occupancy by rentable days this year: days a lease covered / days the unit could be rented (after handover)
  function occupancy(a, today) {
    today = today || ld(); if ((a.kind || 'off') === 'off') return null; var y0 = today.slice(0, 4) + '-01-01', h0 = a.ho || a.hoAt, from = h0 && h0 > y0 ? h0 : y0, span = days(from, today) + 1; if (span <= 0) return null;
    var leases = []; if (a.rent && +a.rent.a && a.rent.end) leases.push([a.rent.st || addM(a.rent.end, -12), a.rent.end]); ((a.rent && a.rent.hist) || []).forEach(function (h) { if (h.end) leases.push([h.st || addM(h.end, -12), h.out && h.out < h.end ? h.out : h.end]) });
    var occ = {}; leases.forEach(function (L) { var s = L[0] > from ? L[0] : from, e = L[1] < today ? L[1] : today; for (var d = s, g = 0; d <= e && g < 400; d = addD(d, 1), g++) occ[d] = 1 });
    var n = Object.keys(occ).length; return { days: n, of: span, pct: Math.round(n / span * 100) };
  }

  // ---------- what needs the owner now (spec §11 Overview "urgent actions") ----------
  function urgent(L, today, helpers) {
    today = today || ld(); helpers = helpers || {}; var out = [];
    L.forEach(function (a, i) {
      var od = helpers.overdue ? helpers.overdue(a) : []; if (od.length) out.push({ i: i, lvl: 3, ic: '⚠️', t: a.n + ': developer payment overdue (AED ' + Math.round(od.reduce(function (t, x) { return t + x.v }, 0)).toLocaleString('en-US') + ')', tab: 'pay' });
      var rl = rentDates(a.rent).filter(function (x) { return !x.got && x.d < today }); if (rl.length && a.kind === 'rent') out.push({ i: i, lvl: 3, ic: '💵', t: a.n + ': rent not received (AED ' + rl.reduce(function (t, x) { return t + x.v }, 0).toLocaleString('en-US') + ')', tab: 'ten' });
      var dl = defectsLate(a, today); if (dl.length) out.push({ i: i, lvl: 2, ic: '🛠️', t: a.n + ': ' + dl.length + ' defect' + (dl.length > 1 ? 's' : '') + ' past the fix deadline', tab: 'ho' });
      var crit = defectsOpen(a).filter(function (d) { return d.sev === 'critical' }); if (crit.length) out.push({ i: i, lvl: 3, ic: '🚨', t: a.n + ': ' + crit.length + ' critical defect' + (crit.length > 1 ? 's' : '') + ' open', tab: 'ho' });
      if (a.kind === 'rent' && a.rent && a.rent.end) { var dd = days(today, a.rent.end); if (dd >= 0 && dd <= 90) out.push({ i: i, lvl: dd <= 30 ? 3 : 2, ic: '📅', t: a.n + ': lease ends in ' + dd + ' days (renewal or notice)', tab: 'ten' }) }
      ((a.hov && a.hov.w) || []).forEach(function (w) { if (w.to) { var wd = days(today, w.to); if (wd >= 0 && wd <= 30) out.push({ i: i, lvl: 1, ic: '🧾', t: a.n + ': ' + w.what + ' warranty ends in ' + wd + ' days', tab: 'ho' }) } });
      var st = stageOf(a); if ((st === 'notice' || st === 'final' || st === 'snag' || st === 'fix' || st === 'keys') && hoProgress(a).pct < 100) out.push({ i: i, lvl: 1, ic: '🔑', t: a.n + ': handover ' + hoProgress(a).pct + '% done', tab: 'ho' });
    });
    return out.sort(function (x, y) { return y.lvl - x.lvl });
  }
  // payments in and out in the next N days (developer instalments to pay, rent to receive)
  function upcoming(L, today, n, helpers) {
    today = today || ld(); n = n || 30; var end = addD(today, n), out = [];
    L.forEach(function (a) {
      (helpers && helpers.rowsOf ? helpers.rowsOf(a) : []).forEach(function (r) { if (!r.paid && r.d >= today && r.d <= end) out.push({ d: r.d, v: -r.v, t: a.n + ' · ' + r.n }) });
      if (a.kind === 'rent') rentDates(a.rent).forEach(function (x) { if (!x.got && x.d >= today && x.d <= end) out.push({ d: x.d, v: x.v, t: a.n + ' · rent cheque ' + (x.i + 1) }) });
    });
    return out.sort(function (x, y) { return x.d < y.d ? -1 : 1 });
  }

  var api = { VERSION: VERSION, STAGES: STAGES, stageOf: stageOf, setStage: setStage, HO: HO, hoProgress: hoProgress, SEV: SEV, RESP: RESP, DST: DST, defectMove: defectMove, defectsOpen: defectsOpen, defectsLate: defectsLate,
    rentDates: rentDates, finance: finance, occupancy: occupancy, urgent: urgent, upcoming: upcoming, ld: ld, addD: addD, addM: addM, days: days };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LHE = api;
})(this);
