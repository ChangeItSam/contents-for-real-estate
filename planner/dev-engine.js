/* DVE — Developer Sales Agent engine for Lead to Deal (Sam, 15 Dec 2026; his Developer Agent master instruction).
   Pure functions, tested in node. It extends the SAME CRM as the broker version (D.crm, ba-engine.js): no second CRM,
   no second ledger, no second reminder list. New lists inside D.crm:
     agencies, brokers          the broker / agency directory (one agency → many brokers → many opportunities)
     upd                        broker update requests (requested → received / overdue → acknowledged → resolved)
     sup                        broker support requests (availability, payment plan, brochure, offer, meeting, booking)
     inv                        project inventory (manual entries are labelled unverified)
     bpay                       broker commission PAYABLES (developer / agency money, never the agent's income)
     conf                       attribution conflicts (flagged for review, never transferred automatically)
     ev                         logical events with idempotency keys (audit)
   An opportunity gets: ch ('direct' | 'broker'), attr {…attribution…, hist}, and deal.inc (the agent's personal incentive state).
   The personal incentive itself is received through the existing deal payments → PLAN.rcv → "Commission received" account. */
(function (root) {
  var B = function () { return root.BAE };
  var DSRC = ['Developer assigned', 'Developer campaign', 'Website', 'Walk-in', 'Self-generated', 'Personal referral', 'Repeat client'];
  var BSRC = ['External broker', 'Agency referral', 'Broker event'];
  var BLIFE = [['onb', 'Onboarding'], ['act', 'Activation'], ['active', 'Active'], ['dormant', 'Dormant'], ['react', 'Reactivation']];
  var UST = [['requested', 'Requested'], ['received', 'Received'], ['overdue', 'Overdue'], ['ack', 'Acknowledged'], ['resolved', 'Resolved']];
  var CST = [['est', 'Estimated'], ['elig', 'Eligibility pending'], ['earned', 'Earned / approved'], ['invreq', 'Invoice required'], ['invrec', 'Invoice received'], ['proc', 'Processing'], ['released', 'Released'], ['paid', 'Paid / received'], ['partial', 'Partially paid'], ['disputed', 'Disputed'], ['reversed', 'Reversed']];
  var SUPK = [['avail', 'Availability'], ['plan', 'Payment plan'], ['brochure', 'Brochure'], ['offer', 'Special offer'], ['meet', 'Meeting'], ['book', 'Booking assistance']];
  var CONS = [['unknown', 'Not recorded'], ['broker', 'Contact through the broker only'], ['direct', 'Client agreed to direct contact'], ['none', 'No consent']];
  var DDEF = { cad: { hot: 1, warm: 3, cold: 10 }, sla: { avail: 24, plan: 24, brochure: 4, offer: 24, meet: 48, book: 24 }, rules: [], tgt: { direct: 0, broker: 0 }, inc: { direct: 0, broker: 0 }, l2d: { direct: 0, broker: 0 }, lpb: 0, stale: 14, dormant: 60, mgr: '' };

  function init(D) {
    var C = B().init(D);
    ['agencies', 'brokers', 'upd', 'sup', 'inv', 'bpay', 'conf', 'ev'].forEach(function (k) { if (!Array.isArray(C[k])) C[k] = [] });
    var c = C.dcfg = C.dcfg && typeof C.dcfg === 'object' ? C.dcfg : {};
    Object.keys(DDEF).forEach(function (k) { if (c[k] == null) c[k] = JSON.parse(JSON.stringify(DDEF[k])); else if (typeof DDEF[k] === 'object' && !Array.isArray(DDEF[k])) Object.keys(DDEF[k]).forEach(function (q) { if (c[k][q] == null) c[k][q] = DDEF[k][q] }) });
    return C;
  }
  var ld = function (d) { return B().ld(d) }, now = function () { return new Date().toISOString() };
  function chOf(o) { return o && o.ch === 'broker' ? 'broker' : 'direct' }
  // ---- events: one record per idempotency key, so a retry never writes twice ----
  function event(C, type, key, data) { key = type + ':' + key; if (C.ev.some(function (e) { return e.key === key })) return false; C.ev.push({ type: type, key: key, at: now(), data: data || {} }); if (C.ev.length > 1500) C.ev.splice(0, C.ev.length - 1500); return true }
  // ---- attribution (kept separately from the client record; every change keeps history) ----
  var AF = ['orig', 'owner', 'brk', 'ag', 'payee', 'reg', 'regAt', 'regExp', 'comOwner', 'consent', 'ver'];
  function attr(o) { var a = o.attr = o.attr || {}; if (!a.orig) a.orig = o.src || ''; if (!a.ver) a.ver = 'pending'; if (!a.consent) a.consent = 'unknown'; if (!a.comOwner) a.comOwner = chOf(o) === 'broker' ? 'broker' : 'agent'; a.hist = a.hist || []; return a }
  function setAttr(C, o, patch, why, by) {
    var a = attr(o), ch = {};
    AF.forEach(function (k) { if (k in patch && String(patch[k] == null ? '' : patch[k]) !== String(a[k] == null ? '' : a[k])) { ch[k] = [a[k] == null ? '' : a[k], patch[k]]; a[k] = patch[k] } });
    if ('ch' in patch && patch.ch !== chOf(o)) { ch.ch = [chOf(o), patch.ch]; o.ch = patch.ch }
    if (Object.keys(ch).length) { a.hist.push({ d: now(), ch: ch, why: why || '', by: by || 'me' }); if (a.hist.length > 100) a.hist.splice(0, a.hist.length - 100) }
    if (ch.brk && patch.brk) event(C, 'BrokerRegistered', o.id + ':' + patch.brk, { o: o.id, b: patch.brk });
    if (ch.ag && patch.ag) event(C, 'AgencyLinked', o.id + ':' + patch.ag, { o: o.id, a: patch.ag });
    if (ch.ver && patch.ver === 'verified') event(C, 'ClientRegistrationVerified', o.id + ':' + (a.reg || ''), { o: o.id });
    return ch;
  }
  // registration protection comes ONLY from rules set per developer / project (no universal period is assumed)
  function rule(C, dev, proj) { var R = C.dcfg.rules || [], lo = function (s) { return String(s || '').trim().toLowerCase() };
    return R.filter(function (r) { return r.proj && lo(r.proj) === lo(proj) && (!r.dev || lo(r.dev) === lo(dev)) })[0] || R.filter(function (r) { return !r.proj && r.dev && lo(r.dev) === lo(dev) })[0] || null }
  function regExpiry(C, o) { var a = attr(o); if (a.regExp) return a.regExp; var p = (o.props || [])[0] || {}, r = rule(C, p.dev || a.dev, p.proj || a.proj); return r && +r.days > 0 && a.regAt ? B().addD(a.regAt, +r.days) : '' }
  function regState(C, o, td) { td = td || ld(); var e = regExpiry(C, o); if (!attr(o).reg) return 'none'; if (!e) return 'norule'; var d = B().days(td, e); return d < 0 ? 'expired' : d <= 7 ? 'soon' : 'ok' }
  // ---- duplicates across brokers: flagged privately for review; attribution is never moved automatically ----
  function checkConflict(C, o) {
    var me = C.clients.filter(function (c) { return c.id === o.cid })[0] || {}, same = function (cid) { if (cid === o.cid) return true; var c = C.clients.filter(function (z) { return z.id === cid })[0]; return !!c && ((me.php && c.php === me.php) || (me.emn && c.emn === me.emn)) };   // the same person even if saved twice
    var others = C.opps.filter(function (x) { return x !== o && same(x.cid) && ['lost', 'disq'].indexOf(x.life) < 0 });
    var mine = attr(o).brk || '', hit = others.filter(function (x) { var b = (x.attr || {}).brk || ''; return b !== mine || chOf(x) !== chOf(o) });
    var out = [];
    hit.forEach(function (x) { var key = [o.id, x.id].sort().join('|'); if (C.conf.some(function (c) { return c.key === key && c.st === 'open' })) return;
      var c = { id: B().uid('AC-'), key: key, a: o.id, b: x.id, st: 'open', at: now(), note: '' }; C.conf.push(c); out.push(c);
      attr(o).ver = 'conflict'; event(C, 'AttributionConflictRaised', key, { a: o.id, b: x.id }) });
    return out;
  }
  function resolveConflict(C, id, keep, note) { var c = C.conf.filter(function (z) { return z.id === id })[0]; if (!c || c.st !== 'open') return null; c.st = 'resolved'; c.keep = keep || ''; c.note = note || ''; c.end = now();
    [c.a, c.b].forEach(function (oid) { var o = C.opps.filter(function (z) { return z.id === oid })[0]; if (!o) return; var still = C.conf.some(function (z) { return z.st === 'open' && (z.a === oid || z.b === oid) }); if (!still) setAttr(C, o, { ver: keep === oid ? 'verified' : keep ? 'rejected' : 'pending' }, 'Conflict ' + c.id + ' reviewed: ' + (note || '')) });
    return c }
  // ---- broker directory ----
  function addAgency(C, x) { var a = { id: B().uid('AG-'), n: String(x.n || '').trim(), ph: x.ph || '', em: x.em || '', orn: x.orn || '', agr: x.agr || '', at: ld(), note: x.note || '' }; C.agencies.push(a); return a }
  function addBroker(C, x) { var b = { id: B().uid('BR-'), n: String(x.n || '').trim(), ph: x.ph || '', em: x.em || '', ag: x.ag || '', brn: x.brn || '', auth: !!x.auth, pref: x.pref || '', life: x.life || 'onb', lifeH: [{ d: ld(), to: x.life || 'onb' }], last: '', next: null, train: [], at: ld() }; b.php = B().normPh(b.ph); C.brokers.push(b); return b }
  function findBroker(C, x) { var p = B().normPh(x.ph), e = B().normEm(x.em); return C.brokers.filter(function (b) { return (p && b.php === p) || (e && B().normEm(b.em) === e) }) }
  function setLife(b, to) { if (b.life === to) return; b.life = to; (b.lifeH = b.lifeH || []).push({ d: ld(), to: to }) }
  function lifeHint(C, b, td) { td = td || ld(); if (b.life === 'active' && b.last && B().days(b.last, td) > C.dcfg.dormant) return 'dormant'; return '' }
  function agrState(a, td) { td = td || ld(); if (!a || !a.agr) return 'none'; var d = B().days(td, a.agr); return d < 0 ? 'expired' : d <= 30 ? 'soon' : 'ok' }
  function brokerOpps(C, bid) { return C.opps.filter(function (o) { return chOf(o) === 'broker' && (o.attr || {}).brk === bid }) }
  function brokerStats(C, bid) {
    var L = brokerOpps(C, bid), act = L.filter(function (o) { return ['active', 'hold'].indexOf(o.life) >= 0 }), meets = 0, deals = 0, val = 0;
    L.forEach(function (o) { meets += (o.acts || []).filter(function (a) { return a.type === 'meet' && a.out !== 'noshow' }).length; if (o.deal && o.deal.st === 'confirmed') { deals++; val += +o.deal.price || 0 } });
    var P = C.bpay.filter(function (p) { return p.bid === bid }), pend = 0, rel = 0, paid = 0;
    P.forEach(function (p) { var s = bpState(p); if (s.st === 'reversed') return; paid += s.paid; if (s.st === 'released' || s.st === 'paid' || s.st === 'partial') rel += s.amt; else pend += s.amt });
    var sup = C.sup.filter(function (s) { return s.bid === bid && s.st !== 'resolved' }).length, od = C.upd.filter(function (u) { return u.bid === bid && updState(u) === 'overdue' }).length;
    return { opps: L.length, active: act.length, meets: meets, deals: deals, value: val, conv: L.length ? deals / L.length : null, pend: pend, rel: rel, paid: paid, sup: sup, overdue: od };
  }
  function agencyStats(C, aid) { var bs = C.brokers.filter(function (b) { return b.ag === aid }), t = { brokers: bs.length, active: 0, opps: 0, deals: 0, value: 0, pend: 0, rel: 0 }; bs.forEach(function (b) { var s = brokerStats(C, b.id); if (b.life === 'active') t.active++; t.opps += s.opps; t.deals += s.deals; t.value += s.value; t.pend += s.pend; t.rel += s.rel }); return t }
  // ---- broker update requests (one open request per opportunity; consolidated per broker) ----
  function cadence(C, temp) { return +(C.dcfg.cad[temp] || 3) }
  function updState(u, td) { td = td || ld(); return u.st === 'requested' && u.due && u.due < td ? 'overdue' : u.st }
  function updReq(C, o, due, by) { var bid = (o.attr || {}).brk || ''; var u = C.upd.filter(function (z) { return z.oid === o.id && (z.st === 'requested') })[0];
    if (u) { u.due = due || u.due; u.n = (u.n || 1) + 1; return u }
    u = { id: B().uid('UR-'), oid: o.id, bid: bid, st: 'requested', at: ld(), due: due || B().addD(ld(), 2), by: by || 'me' }; C.upd.push(u); event(C, 'BrokerUpdateRequested', u.id, { o: o.id }); return u }
  var UF = ['status', 'last', 'interest', 'obj', 'short', 'dec', 'support', 'next', 'resp', 'nextUpd'];
  function updRecv(C, u, F, src) { if (!u || u.st === 'resolved') return null; u.st = 'received'; u.rcv = now(); u.src = src || 'manual'; u.f = {}; UF.forEach(function (k) { if (F && F[k] != null) u.f[k] = String(F[k]).slice(0, 400) }); event(C, 'BrokerUpdateReceived', u.id + ':' + (u.rcv || ''), { o: u.oid }); return u }
  function updMark(C, td) { td = td || ld(); var n = 0; C.upd.forEach(function (u) { if (updState(u, td) === 'overdue' && event(C, 'BrokerUpdateOverdue', u.id + ':' + u.due, { o: u.oid })) n++ }); return n }
  // ---- support requests ----
  function supAdd(C, x) { var h = +(C.dcfg.sla[x.kind] || 24), due = new Date(Date.now() + h * 36e5); var s = { id: B().uid('SR-'), bid: x.bid || '', oid: x.oid || '', kind: x.kind || 'avail', note: String(x.note || '').slice(0, 400), owner: x.owner || 'me', at: now(), due: due.toISOString(), st: 'open', res: '' }; C.sup.push(s); event(C, 'SupportRequested', s.id, { k: s.kind }); return s }
  function supDone(C, s, res) { if (!s || s.st === 'resolved') return s; s.st = 'resolved'; s.res = String(res || '').slice(0, 400); s.end = now(); event(C, 'SupportResolved', s.id, {}); return s }
  function supLate(s, t) { return s.st !== 'resolved' && new Date(s.due).getTime() < (t || Date.now()) }
  // ---- inventory: never claim a unit reserved without authoritative confirmation ----
  function invAdd(C, x) { var u = { id: B().uid('U-'), dev: x.dev || '', proj: x.proj || '', unit: x.unit || '', type: x.type || '', size: +x.size || 0, price: +x.price || 0, plan: x.plan || '', phase: x.phase || '', hand: x.hand || '', src: x.src || 'Manual', at: x.at || ld(), alloc: x.alloc || 'available', hold: x.hold || '', offer: x.offer || '', offerExp: x.offerExp || '', comPol: x.comPol || '', ver: !!x.ver }; C.inv.push(u); return u }
  function invLabel(u, td) { td = td || ld(); if (u.alloc === 'reserved' && !u.ver) return 'Reserved? not confirmed'; if (u.alloc === 'hold' && u.hold && u.hold < td) return 'Hold expired'; return { available: 'Available', hold: 'On hold', reserved: 'Reserved', sold: 'Sold' }[u.alloc] || u.alloc }
  // ---- broker commission payable: separate ledger, partial payments, reversals, no duplicates ----
  function bpAdd(C, x) { var key = x.oid + '|' + x.bid; var p = C.bpay.filter(function (z) { return z.key === key })[0]; if (p) return p;
    p = { id: B().uid('BP-'), key: key, oid: x.oid, bid: x.bid || '', ag: x.ag || '', payee: x.payee || '', amt: Math.max(0, +x.amt || 0), cur: x.cur || 'AED', st: 'est', due: x.due || '', rel: '', ref: '', src: '', evid: '', parts: [], log: [{ d: now(), st: 'est' }], notif: [] }; C.bpay.push(p); return p }
  function bpState(p) { var paid = (p.parts || []).reduce(function (t, q) { return t + (+q.a || 0) }, 0), st = p.st; if (st !== 'reversed' && st !== 'disputed') { if (paid > 0 && paid + 0.005 < p.amt) st = 'partial'; else if (paid > 0 && paid + 0.005 >= p.amt) st = 'paid' } return { st: st, paid: Math.round(paid * 100) / 100, amt: +p.amt || 0, out: Math.max(0, (+p.amt || 0) - paid) } }
  // set a status; 'released' needs authoritative confirmation (source) and raises one notification task only
  function bpSet(C, p, st, info) { info = info || {}; var was = p.st; if (st === 'released' && !info.src && !p.src) return { err: 'Record where the release was confirmed (finance email, statement, portal…).' };
    ['due', 'ref', 'src', 'evid', 'payee', 'rel'].forEach(function (k) { if (info[k] != null && info[k] !== '') p[k] = String(info[k]).slice(0, 200) }); if (info.amt != null && +info.amt >= 0) p.amt = +info.amt;
    p.st = st; if (st === 'released' && !p.rel) p.rel = ld(); p.log.push({ d: now(), st: st, from: was, note: info.note || '' });
    var r = { ok: true };
    if (st === 'released' && event(C, 'BrokerCommissionReleased', p.id + ':' + p.amt, { p: p.id })) r.notify = true;   // new or materially changed release → notify once
    if (st === 'paid') event(C, 'BrokerCommissionPaid', p.id + ':' + p.amt, { p: p.id });
    return r }
  function bpPart(C, p, a, d, ref) { a = +a || 0; if (!a) return { err: 'amount' }; if (ref && (p.parts || []).some(function (q) { return q.ref === ref && Math.sign(q.a) === Math.sign(a) })) return { err: 'dup' };
    var s0 = bpState(p); if (a > 0 && a > s0.out + 0.005) return { err: 'over' }; p.parts.push({ a: a, d: d || ld(), ref: ref || '' }); var s = bpState(p); if (a < 0) { p.log.push({ d: now(), st: 'adjust', note: 'Reversal ' + a }) } else p.log.push({ d: now(), st: s.st, note: 'Payment ' + a }); if (s.st === 'paid') event(C, 'BrokerCommissionPaid', p.id + ':' + p.amt, { p: p.id }); return { ok: true, s: s } }
  function bpNotify(C, p, ch, st) { var key = p.id + ':' + p.amt + ':' + (p.rel || ''); var n = (p.notif = p.notif || []).filter(function (z) { return z.key === key })[0]; if (!n) { n = { key: key, at: now(), ch: ch || '', st: st || 'sent' }; p.notif.push(n); event(C, 'BrokerNotificationSent', key, { p: p.id }) } else { n.st = st || n.st; n.ch = ch || n.ch; n.up = now() } return n }
  function bpNeedsNotice(p) { var key = p.id + ':' + p.amt + ':' + (p.rel || ''); return (p.st === 'released' || bpState(p).st === 'paid' || bpState(p).st === 'partial') && !(p.notif || []).some(function (z) { return z.key === key && (z.st === 'sent' || z.st === 'ack') }) }
  // ---- personal incentive state (the money itself is received through the existing deal payments) ----
  function inc(o) { var d = o.deal; if (!d) return null; var I = d.inc = d.inc || { st: 'est', log: [] }; return I }
  function incState(o) { var I = inc(o); if (!I) return null; var r = B().dealOf(o); var st = I.st; if (st !== 'reversed' && st !== 'disputed') { if (r.received > 0 && r.received + 0.005 < r.net) st = 'partial'; else if (r.received > 0 && r.net > 0 && r.received + 0.005 >= r.net) st = 'paid' } if (o.deal.st === 'cancelled') st = 'reversed'; return { st: st, net: r.net, rcv: r.received, out: r.outstanding, rel: I.rel || '' } }
  function incSet(C, o, st, note) { var I = inc(o); if (!I) return null; I.st = st; if (st === 'released' && !I.rel) I.rel = ld(); I.log.push({ d: now(), st: st, note: note || '' }); var r = {}; if (st === 'released' && event(C, 'PersonalIncentiveReleased', o.id + ':' + (o.deal.price || 0), { o: o.id })) r.notify = 'released'; return r }
  function incReceived(C, o) { var s = incState(o); return s && s.rcv > 0 && event(C, 'PersonalIncentiveReceived', o.id + ':' + s.rcv, { o: o.id }) }
  // ---- reverse planning per channel ----
  function chReverse(x) { var up = function (v) { return v == null || !isFinite(v) ? null : Math.ceil(v - 1e-9) };
    var t = Math.max(0, +x.target || 0), a = +x.avgInc || 0, r = +x.l2d || 0, lpb = +x.lpb || 0;
    var deals = a > 0 ? up(t / a) : null, leads = deals != null && r > 0 ? up(deals / r) : null, brokers = x.broker && leads != null && lpb > 0 ? up(leads / lpb) : null;
    return { deals: deals, leads: leads, brokers: brokers, why: a > 0 ? r > 0 ? (x.broker && !(lpb > 0) ? 'Add leads per active broker to work out how many brokers you need.' : '') : 'Add a lead-to-deal rate (or log deals so it can be measured).' : 'Add the average net personal incentive per deal.' } }
  // observed rates from the agent's own records (null when there is too little data)
  function observed(C, ch, months) { var since = B().addD(ld(), -30 * (months || 12)), L = C.opps.filter(function (o) { return chOf(o) === ch && o.at >= since }), d = L.filter(function (o) { return o.deal && o.deal.st === 'confirmed' });
    var inc = d.map(function (o) { return B().dealOf(o).net }).filter(function (v) { return v > 0 }), avg = inc.length ? inc.reduce(function (t, v) { return t + v }, 0) / inc.length : null;
    var delay = d.map(function (o) { var p = (o.deal.parts || [])[0]; return p && o.deal.d ? B().days(o.deal.d, p.d) : null }).filter(function (v) { return v != null && v >= 0 });
    return { leads: L.length, deals: d.length, l2d: L.length >= 10 ? d.length / L.length : null, avg: avg, delay: delay.length ? Math.round(delay.reduce(function (t, v) { return t + v }, 0) / delay.length) : null } }
  function lpbObserved(C, months) { var since = B().addD(ld(), -30 * (months || 3)), act = C.brokers.filter(function (b) { return b.life === 'active' }).length, L = C.opps.filter(function (o) { return chOf(o) === 'broker' && o.at >= since }).length; return act ? Math.round(L / act / (months || 3) * 10) / 10 : null }
  // ---- stale opportunities: escalated to the manager as an internal flag; ownership never changes ----
  function staleList(C, td) { td = td || ld(); return C.opps.filter(function (o) { return ['active', 'hold'].indexOf(o.life) >= 0 && B().days(o.up || o.at, td) > C.dcfg.stale }) }
  function escalate(C, o, why) { if (o.esc && o.esc.open) return o.esc; o.esc = { open: 1, at: now(), to: C.dcfg.mgr || 'Manager', why: why || 'No activity for ' + C.dcfg.stale + '+ days' }; (o.hist = o.hist || []).push({ d: now(), ev: 'Escalated', why: o.esc.why }); return o.esc }
  // ---- numbers for the hub and charts ----
  function dstats(C, td) { td = td || ld(); var cfg = C.cfg, S = { direct: 0, broker: 0, src: {}, fun: { direct: [0, 0, 0, 0], broker: [0, 0, 0, 0] }, bl: {}, bpPend: 0, bpRel: 0, bpPaid: 0, incExp: 0, incRcv: 0, odUpd: 0, conf: 0, supOpen: 0, supLate: 0, activeBrokers: 0 };
    C.opps.forEach(function (o) { var ch = chOf(o), f = S.fun[ch]; if (['active', 'hold', 'won'].indexOf(o.life) >= 0) S[ch]++; var k = (o.attr && o.attr.orig) || o.src || 'Other'; S.src[k] = S.src[k] || { direct: 0, broker: 0, deals: 0, value: 0 }; S.src[k][ch]++;
      f[0]++; if ((o.acts || []).some(function (a) { return a.type === 'meet' }) || o.stg >= 3) f[1]++; if ((o.proposals || []).length || o.stg >= 4) f[2]++; if (o.deal && o.deal.st === 'confirmed') { f[3]++; S.src[k].deals++; S.src[k].value += +o.deal.price || 0 }
      var s = o.deal && o.deal.st !== 'cancelled' ? incState(o) : null; if (s) { S.incRcv += s.rcv; S.incExp += s.out } else if (o.life === 'active') S.incExp += B().expNet(o, cfg) * B().prob(o, cfg) });
    BLIFE.forEach(function (l) { S.bl[l[0]] = 0 }); C.brokers.forEach(function (b) { S.bl[b.life] = (S.bl[b.life] || 0) + 1 }); S.activeBrokers = S.bl.active || 0;
    C.bpay.forEach(function (p) { var s = bpState(p); if (s.st === 'reversed') return; S.bpPaid += s.paid; if (['released', 'paid', 'partial'].indexOf(s.st) >= 0) S.bpRel += s.amt - s.paid; else S.bpPend += s.amt });
    S.odUpd = C.upd.filter(function (u) { return updState(u, td) === 'overdue' }).length; S.conf = C.conf.filter(function (c) { return c.st === 'open' }).length; S.supOpen = C.sup.filter(function (s) { return s.st !== 'resolved' }).length; S.supLate = C.sup.filter(function (s) { return supLate(s) }).length;
    return S }
  function rank(C) { return C.brokers.map(function (b) { var s = brokerStats(C, b.id); return { b: b, s: s, score: s.value / 1e5 + s.deals * 10 + s.meets * 2 + s.active } }).sort(function (a, b) { return b.score - a.score }) }

  root.DVE = { DSRC: DSRC, BSRC: BSRC, BLIFE: BLIFE, UST: UST, CST: CST, SUPK: SUPK, CONS: CONS, DDEF: DDEF, UF: UF, init: init, chOf: chOf, event: event, attr: attr, setAttr: setAttr, rule: rule, regExpiry: regExpiry, regState: regState,
    checkConflict: checkConflict, resolveConflict: resolveConflict, addAgency: addAgency, addBroker: addBroker, findBroker: findBroker, setLife: setLife, lifeHint: lifeHint, agrState: agrState, brokerOpps: brokerOpps, brokerStats: brokerStats, agencyStats: agencyStats,
    cadence: cadence, updState: updState, updReq: updReq, updRecv: updRecv, updMark: updMark, supAdd: supAdd, supDone: supDone, supLate: supLate, invAdd: invAdd, invLabel: invLabel,
    bpAdd: bpAdd, bpState: bpState, bpSet: bpSet, bpPart: bpPart, bpNotify: bpNotify, bpNeedsNotice: bpNeedsNotice, inc: inc, incState: incState, incSet: incSet, incReceived: incReceived,
    chReverse: chReverse, observed: observed, lpbObserved: lpbObserved, staleList: staleList, escalate: escalate, dstats: dstats, rank: rank };
})(typeof window !== 'undefined' ? window : globalThis);
