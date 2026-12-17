/* BAE — Lead to Deal engine (Sam, 15 Dec 2026; his LEAD TO DEAL master instruction). Pure functions, no screen code, tested in node.
   Data lives in the member's own Planner: D.crm = { v, clients, opps, tasks, cfg, views }.
   Existing modules stay the authority: EOIs and deals are records in D.plan.deals (plan.js), commission is received through
   PLAN.rcv into the existing "Commission received" account, goals are D.goal / D.goals, reminders are D.cal entries. */
(function (root) {
  var STAGES = [
    ['L1', 'Locate', 'lead', 'Capture the lead: portal, referral, social media, event, walk-in, website or cold call.', 'A name and a way to reach them', 'First contact made'],
    ['E2', 'Engage', 'lead', 'First contact by call or WhatsApp within the response target, in permitted hours.', 'Lead captured', 'Two-way conversation started'],
    ['A3', 'Assess', 'lead', 'Qualify budget, financing, timeline, purpose, location, requirements and who decides.', 'Client responded', 'Score calculated, budget and purpose known'],
    ['D4', 'Discover', 'lead', 'Meetings, consultations and viewings; present suitable properties.', 'Qualified', 'At least one property shortlisted'],
    ['D5', 'Decide', 'deal', 'Proposal: price, payment plan, investment analysis; handle objections and negotiate.', 'A shortlisted property', 'Proposal accepted'],
    ['E6', 'Execute', 'deal', 'EOI or reservation, deposits, documents and the transaction contracts.', 'Proposal accepted (or a direct transaction)', 'Deal confirmed'],
    ['A7', 'Approve', 'deal', 'Registration, commission entitlement, invoice and commission received.', 'Deal confirmed', 'Commission fully received'],
    ['L8', 'Look after', 'deal', 'After-sales care: construction updates, payment reminders, handover, renting, resale, referrals.', 'Deal confirmed', 'Ongoing care']
  ];
  // 🎓 how to handle a lead at each stage: shown when the agent taps or points at a stage (Sam, 17 Dec 2026: "they come back not only to use it but to learn the skills")
  var TIPS = [
    ['Log every lead the moment it arrives, with its source and Lead Ref, so you can see which channel really brings deals.', 'Be first to reply: the first agent who answers usually wins the client. Aim for first contact within your response target.', 'Check it is not a duplicate: the same Lead Ref, mobile or email means you already have this client.', 'Note the one reason they enquired (a project, a budget, a timeline): it is the hook for your first call.'],
    ['Call first, then follow up on WhatsApp with your name, licence (BRN) and what they asked about, within permitted hours.', 'Listen more than you talk: ask what made them enquire now and what they have already seen.', 'Agree the next step before the call ends (a call-back time, a brochure, a meeting) and save it as the next action.', 'No answer? Try 3 times over 3 days at different times, then move them to a slower follow-up.'],
    ['Qualify four things: budget (cash or mortgage, pre-approval), who decides, why they buy (live, invest, Golden Visa) and when.', 'Confirm the down payment and the monthly amount they are comfortable with, not only the total price.', 'Score honestly: a cold lead with a long timeline gets light follow-up, not your best hours.', 'Write down their must-haves and deal-breakers (area, size, handover date, view) so your shortlist fits.'],
    ['Shortlist 2 or 3 properties that match the brief, not 10, and say why each one fits.', 'Book a meeting or viewing (show unit, site visit, or a video call for overseas buyers) and confirm it the day before.', 'Show the numbers: price per sq ft against nearby projects, payment plan, expected rent or yield, service charge.', 'Note how they react to each option: it tells you which one to propose.'],
    ['Send one clear proposal: unit, price, payment plan, registration fee and the return you expect.', 'Handle objections one by one (price, developer, timing, financing) with facts: escrow, registration, track record.', 'Use only real urgency: limited units, launch price, a payment plan or offer that ends on a date.', 'Ask for the decision: "Shall we reserve it?" and agree the booking amount and date.'],
    ['Collect the EOI or booking amount by an approved method, keep the receipt and record it as an EOI here.', 'Prepare the documents (passport, visa or ID, booking form, KYC) and check the names match exactly.', 'Follow the SPA signing and the registration step (Oqood in Dubai, the interim register in other emirates) and every payment deadline.', 'Update the buyer every day until the deal is confirmed: silence creates doubt.'],
    ['Confirm the sale is registered and approved by the developer before you count it.', 'Send your commission invoice with the deal details and the due date.', 'Track commission from earned to invoiced, released and received, and chase politely when it is late.', 'Thank the buyer and set the first after-sales reminder.'],
    ['Send construction updates and a reminder before every instalment so they never miss a payment.', 'Help at handover: snagging, keys, utilities, then renting it out (long-term or holiday let) or reselling.', 'Check in every few months: a happy owner is your best source of referrals and the next purchase.', 'Ask for a referral and a review once they have seen your after-sales care.']
  ];
  var SOURCES = ['Manual entry', 'Call log', 'WhatsApp', 'Meeting log', 'Proposal', 'EOI', 'Property portal', 'Website inquiry', 'Social media', 'Referral', 'Event', 'Walk-in', 'Cold call', 'CSV import'];
  var LIFE = [['active', 'Active'], ['hold', 'On hold'], ['dormant', 'Dormant'], ['won', 'Won'], ['lost', 'Lost'], ['disq', 'Disqualified'], ['dnc', 'Do not contact']];
  var FACT = [['budget', 'Budget confirmed', 25], ['fin', 'Financing readiness', 20], ['time', 'Buying timeline', 20], ['eng', 'Client engagement', 15], ['auth', 'Decision-making authority', 10], ['match', 'Property match', 10]];
  var DEF = { w: { budget: 25, fin: 20, time: 20, eng: 15, auth: 10, match: 10 }, hot: 75, warm: 45, rates: { p2d: 0.4, m2p: 0.5, l2m: 0.2 }, wd: 250, avgNet: 50000,
    fu: { hot: 1, warm: 3, cold: 10, dormant: 30 }, firstH: 1, quiet: [21, 9], reserve: 0, rate: 2, share: 50, prob: [5, 10, 20, 35, 50, 70, 90, 100], target: 0 };

  var pad = function (n) { return String(n).padStart(2, '0') };
  function ld(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function addD(s, n) { var d = new Date(String(s).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return ld(d) }
  function days(a, b) { return Math.round((new Date(String(b).slice(0, 10) + 'T12:00:00') - new Date(String(a).slice(0, 10) + 'T12:00:00')) / 864e5) }
  function uid(p) { return p + Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase() }
  function init(D) {
    var C = D.crm = D.crm && typeof D.crm === 'object' ? D.crm : {}; C.v = 1;
    ['clients', 'opps', 'tasks', 'views', 'log'].forEach(function (k) { if (!Array.isArray(C[k])) C[k] = [] });
    var c = C.cfg = C.cfg || {}; Object.keys(DEF).forEach(function (k) { if (c[k] == null) c[k] = JSON.parse(JSON.stringify(DEF[k])) });
    ['w', 'rates', 'fu'].forEach(function (k) { Object.keys(DEF[k]).forEach(function (q) { if (c[k][q] == null) c[k][q] = DEF[k][q] }) });
    return C;
  }
  // ---- clients and duplicates ----
  function normPh(p) { var d = String(p || '').replace(/[^\d+]/g, ''); if (!d) return ''; if (d.indexOf('+') === 0) d = d.slice(1); else if (d.indexOf('00') === 0) d = d.slice(2); else if (/^05\d{8}$/.test(d)) d = '971' + d.slice(1); else if (/^5\d{8}$/.test(d)) d = '971' + d; return d.replace(/\D/g, '') }
  function normEm(e) { return String(e || '').trim().toLowerCase() }
  function findDup(C, x) { var p = normPh(x.ph), e = normEm(x.em); return C.clients.filter(function (c) { return (p && c.php === p) || (e && c.emn === e) }) }
  function addClient(C, x) { var c = { id: uid('C-'), n: String(x.n || '').trim(), ph: String(x.ph || '').trim(), em: String(x.em || '').trim(), at: ld(), src: x.src || 'Manual entry', ref: x.ref || '', dnc: !!x.dnc, pref: x.pref || '' }; c.php = normPh(c.ph); c.emn = normEm(c.em); C.clients.push(c); return c }
  function addOpp(C, cid, x) { x = x || {}; var o = { id: uid('L-'), cid: cid, stg: 0, life: 'active', src: x.src || 'Manual entry', at: ld(), up: ld(), q: {}, req: x.req || {}, props: [], proposals: [], acts: [], hist: [{ d: new Date().toISOString(), ev: 'LeadCreated', to: 'L1', why: x.src || '' }], goals: [], next: null, exp: '', deal: null, eoi: null }; C.opps.push(o); return o }
  // ---- scoring ----
  var VAL = { yes: 1, partial: 0.5, no: 0 };
  function score(o, cfg) {
    cfg = cfg || DEF; var q = o.q || {}, parts = [], tot = 0, unk = 0;
    FACT.forEach(function (f) { var mx = +(cfg.w && cfg.w[f[0]] != null ? cfg.w[f[0]] : f[2]), st = q[f[0]] || 'unknown', got = st in VAL ? Math.round(mx * VAL[st]) : 0; if (!(st in VAL)) unk++; tot += got; parts.push({ k: f[0], lab: f[1], max: mx, got: got, st: st }) });
    var max = parts.reduce(function (t, p) { return t + p.max }, 0) || 100; tot = Math.round(tot / max * 100);
    var t = o.ovr && o.ovr.t ? o.ovr.t : tot >= cfg.hot ? 'hot' : tot >= cfg.warm ? 'warm' : 'cold';
    var miss = parts.filter(function (p) { return p.st === 'unknown' }).map(function (p) { return p.lab.toLowerCase() });
    var next = t === 'hot' ? 'Book a meeting or viewing today' : miss.length ? 'Find out: ' + miss.slice(0, 2).join(' and ') : t === 'warm' ? 'Send matching options and follow up in 2–3 days' : 'Nurture: market update in 7–14 days';
    return { total: tot, parts: parts, unk: unk, temp: t, auto: tot >= cfg.hot ? 'hot' : tot >= cfg.warm ? 'warm' : 'cold', next: next, why: parts.filter(function (p) { return p.got }).map(function (p) { return p.lab + ' +' + p.got }).join(' · ') || 'Nothing confirmed yet' };
  }
  function fuDays(temp, life, cfg) { cfg = cfg || DEF; if (life === 'dormant') return cfg.fu.dormant; return cfg.fu[temp] || 3 }
  function permitted(dt, cfg) { cfg = cfg || DEF; var q = cfg.quiet || [21, 9], h = dt.getHours(); if (h >= q[0] || h < q[1]) { if (h >= q[0]) dt.setDate(dt.getDate() + 1); dt.setHours(q[1], 0, 0, 0) } return dt }
  // ---- tasks (one open task per opportunity and kind; obsolete ones are cancelled) ----
  function task(C, oid, kind, due, title, time) {
    var t = C.tasks.filter(function (x) { return x.oid === oid && x.kind === kind && x.st === 'open' })[0];
    if (t) { t.due = due; t.time = time || t.time || ''; t.title = title; return t }
    t = { id: uid('T-'), oid: oid, kind: kind, due: due, time: time || '', title: title, st: 'open', at: ld() }; C.tasks.push(t); return t;
  }
  function closeTasks(C, oid, kind, st) { C.tasks.forEach(function (t) { if (t.oid === oid && t.st === 'open' && (!kind || t.kind === kind)) { t.st = st || 'cancel'; t.end = ld(); t.endAt = new Date().toISOString() } }) }
  function taskState(t, td) { td = td || ld(); return t.st !== 'open' ? t.st : t.due < td ? 'overdue' : t.due === td ? 'today' : 'upcoming' }
  // ---- reverse planning ----
  function reverse(x) {
    var tgt = Math.max(0, +x.target || 0), avg = +x.avg || 0, p2d = +x.p2d || 0, m2p = +x.m2p || 0, l2m = +x.l2m || 0, wd = Math.max(1, +x.wd || 250), up = function (v) { return v == null || !isFinite(v) ? null : Math.ceil(v - 1e-9) };
    var deals = avg > 0 ? up(tgt / avg) : null, props = deals != null && p2d > 0 ? up(deals / p2d) : null, meets = props != null && m2p > 0 ? up(props / m2p) : null, leads = meets != null && l2m > 0 ? up(meets / l2m) : null;
    var per = function (n, k) { return n == null ? null : up(n / k) };
    return { deals: deals, props: props, meets: meets, leads: leads, month: { deals: per(deals, 12), props: per(props, 12), meets: per(meets, 12), leads: per(leads, 12) }, week: { deals: per(deals, 52), props: per(props, 52), meets: per(meets, 52), leads: per(leads, 52) }, day: { deals: per(deals, wd), props: per(props, wd), meets: per(meets, wd), leads: per(leads, wd) }, wd: wd };
  }
  // ---- commission maths ----
  function comm(x) {
    var price = +x.price || 0, rate = +x.rate || 0, share = x.share == null ? 100 : +x.share, gross = price * rate / 100, net = Math.max(0, gross * share / 100 - (+x.ded || 0) - (+x.tax || 0)), alloc = +x.alloc || 0, rec = Math.max(0, +x.rec || 0);
    var pot = net * alloc / 100, avail = Math.min(rec, net) * alloc / 100;
    return { gross: gross, net: net, potential: pot, available: avail, received: rec, outstanding: Math.max(0, net - rec) };
  }
  // ---- deal figures for one opportunity ----
  function dealOf(o) { var d = o.deal || {}; return comm({ price: d.price, rate: d.rate, share: d.share, ded: (+d.refAmt || 0) + (+d.exp || 0), tax: d.tax, rec: (d.parts || []).reduce(function (t, p) { return t + (+p.a || 0) }, 0) }) }
  function expNet(o, cfg) { cfg = cfg || DEF; if (o.deal && o.deal.price) return dealOf(o).net; var p = (o.props || []).filter(function (x) { return x.pick })[0] || (o.props || [])[0]; if (p && +p.price) return comm({ price: p.price, rate: p.rate || cfg.rate, share: cfg.share }).net; var b = +((o.req || {}).budget) || 0; return b ? comm({ price: b, rate: cfg.rate, share: cfg.share }).net : 0 }
  function prob(o, cfg) { cfg = cfg || DEF; if (o.life === 'lost' || o.life === 'disq' || o.life === 'dnc') return 0; if (o.deal && o.deal.st === 'confirmed') return 1; return (cfg.prob[o.stg] || 0) / 100 }
  // ---- goal funding: forecast never becomes spendable; actual is capped by what was really received ----
  function goalFund(C, gid, cfg) {
    var F = { forecast: 0, actual: 0, opps: [] };
    C.opps.forEach(function (o) { (o.goals || []).forEach(function (g) { if (g.gid !== gid) return; var pc = Math.max(0, Math.min(100, +g.pct || 0)), net = expNet(o, cfg), rc = o.deal ? dealOf(o).received : 0, cx = o.deal && o.deal.st === 'cancelled';
      var fc = cx ? 0 : net * prob(o, cfg) * pc / 100, ac = cx ? 0 : rc * (1 - (cfg.reserve || 0) / 100) * pc / 100; F.forecast += fc; F.actual += ac; F.opps.push({ o: o, pct: pc, fc: fc, ac: ac, p: prob(o, cfg) }) }) });
    return F;
  }
  function allocOK(o) { return (o.goals || []).reduce(function (t, g) { return t + (+g.pct || 0) }, 0) <= 100 }
  // ---- stage rules (entry checks; a reason lets the agent go on anyway, recorded in history) ----
  function stageCheck(o, to) {
    var props = (o.props || []).length, acc = (o.proposals || []).some(function (p) { return p.st === 'accepted' }), deal = o.deal && o.deal.st === 'confirmed';
    if (to >= 4 && to <= 5 && !props) return 'Shortlist at least one property first';
    if (to === 5 && !acc && !o.direct) return 'Needs an accepted proposal (or mark it a direct transaction)';
    if (to >= 6 && !deal) return 'Confirm the deal first';
    return '';
  }
  function move(o, to, why, cfg) { var fr = o.stg; o.stg = Math.max(0, Math.min(7, to)); o.up = ld(); (o.hist = o.hist || []).push({ d: new Date().toISOString(), ev: 'SalesStageChanged', fr: STAGES[fr][0], to: STAGES[o.stg][0], why: why || '' }); return o }
  // ---- closing: 1 EOI submitted · 2 booked (booking amount paid + booking form signed) · 3 full down payment + SPA signed = deal confirmed, commission eligible (Sam, 15 Dec 2026)
  var CLOSE = [['eoi', '📝 EOI submitted'], ['book', '🔖 Booked'], ['spa', '✅ SPA signed · deal confirmed']];
  function closeStage(o) { var c = o.close || {}; if (o.deal && o.deal.st === 'confirmed') return 3; if (o.deal && o.deal.st === 'cancelled') return 0; if (c.bk && c.bk.paid && c.bk.form) return 2; if ((o.eoi && ['refunded', 'cancelled', 'notalloc', 'transferred'].indexOf(o.eoi.st) < 0) || c.noeoi) return 1; return 0 }
  function stats(C, cfg) {
    cfg = cfg || DEF; var act = C.opps.filter(function (o) { return o.life === 'active' || o.life === 'hold' }), by = STAGES.map(function () { return 0 }), tp = { hot: 0, warm: 0, cold: 0 };
    act.forEach(function (o) { by[o.stg]++; tp[score(o, cfg).temp]++ }); C.opps.forEach(function (o) { if (o.life === 'won') by[o.stg]++ });   // closed deals stay visible in A7 / L8
    var td = ld(), ym = td.slice(0, 7), fc = 0, rcm = 0, rcv = 0, out = 0;
    C.opps.forEach(function (o) { if (o.deal && o.deal.st !== 'cancelled') { var d = dealOf(o); (o.deal.parts || []).forEach(function (p) { if (String(p.d).slice(0, 7) === ym) rcm += +p.a || 0 }); rcv += d.received; out += d.outstanding } if (o.life === 'active' && !(o.deal && o.deal.st === 'confirmed')) fc += expNet(o, cfg) * prob(o, cfg) });
    return { active: act.length, by: by, temp: tp, hot: tp.hot, forecast: fc + out, pipe: fc, out: out, recvMonth: rcm, recv: rcv };
  }
  root.BAE = { STAGES: STAGES, TIPS: TIPS, SOURCES: SOURCES, LIFE: LIFE, FACT: FACT, DEF: DEF, ld: ld, addD: addD, days: days, uid: uid, init: init, normPh: normPh, normEm: normEm, findDup: findDup, addClient: addClient, addOpp: addOpp,
    CLOSE: CLOSE, closeStage: closeStage, score: score, fuDays: fuDays, permitted: permitted, task: task, closeTasks: closeTasks, taskState: taskState, reverse: reverse, comm: comm, dealOf: dealOf, expNet: expNet, prob: prob, goalFund: goalFund, allocOK: allocOK, stageCheck: stageCheck, move: move, stats: stats };
})(typeof window !== 'undefined' ? window : globalThis);
