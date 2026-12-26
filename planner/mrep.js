/* MREP — 📊 Monthly results report (Sam, 20 Dec 2026).
   Built from the agent's own daily logs (calls, messages, meetings, follow-ups, referrals, EOIs, deals) and Lead to Deal.
   Shows what happened, where the month leaked (the weak spot), what the same month could have produced, the plan for next month
   and, when there is no production or the calls aren't turning into meetings, a proper call and lead-to-deal training.
   Opens full-screen on the phone and downloads as a PDF (A4) that can be sent to a manager.
   A manager sees it for an agent only when the agent ticks "share my monthly activity" (counts only, never clients or money). */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var K = function (n) { n = +n || 0; var a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : a >= 1e4 ? Math.round(n / 1e3) + 'K' : f(n) };
  var pad = function (n) { return ('0' + n).slice(-2) };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var CAT = ['call', 'msg', 'meet', 'fu', 'ref', 'eoi', 'deal'];
  var LAB = { call: ['📞', 'Calls'], msg: ['💬', 'WhatsApp / SMS / email'], meet: ['👥', 'Meetings / viewings'], fu: ['🔁', 'Follow-ups'], ref: ['🤝', 'Referrals'], eoi: ['📝', 'EOIs'], deal: ['✅', 'Deals'], lead: ['🧲', 'New leads'] };
  var COL = { call: '#4DA3FF', msg: '#3CE6D2', meet: '#7CF29C', fu: '#9B8CFF', ref: '#F3C448', eoi: '#FFB547', deal: '#D4AF37' };
  var RE = { call: /\bcall/i, msg: /whats|sms|message|e-?mail|\btext/i, meet: /meet|viewing|appointment/i, fu: /follow/i, ref: /referr/i };
  var catN = function (n) { n = String(n || ''); return /\beoi|booking|reserv/i.test(n) ? 'eoi' : /\bdeals?\b|closed?\b/i.test(n) ? 'deal' : RE.fu.test(n) ? 'fu' : RE.ref.test(n) ? 'ref' : RE.msg.test(n) ? 'msg' : RE.call.test(n) ? 'call' : RE.meet.test(n) ? 'meet' : '' };

  // ---------- 1. the numbers: one record per day, from every place the work can be logged ----------
  function wdays(D) { try { return window.PLM && PLM.workDays ? PLM.workDays(D) : [1, 2, 3, 4, 5, 6] } catch (e) { return [1, 2, 3, 4, 5, 6] } }
  function source(D, from, noGoal) {   // noGoal: leave out goal-parameter logs (the goal tiles add their own)   // the agent's activity per day since `from` (YYYY-MM-DD), plus the plan it is measured against
    var P = D.plan || {}, LG = P.log || {}, cm = P.cm || [], ck = window.PLCALLKEY ? PLCALLKEY(D) : 'c_calls', days = {};
    var day = function (d) { return days[d] = days[d] || { call: 0, msg: 0, meet: 0, fu: 0, ref: 0, eoi: 0, deal: 0, lead: 0, comm: 0 } };
    var up = function (d, k, v) { if (!d || d < from || !(+v > 0)) return; var x = day(d); x[k] = Math.max(x[k], +v) };
    Object.keys(LG).forEach(function (d) { if (d < from) return; var L = LG[d] || {}, x = day(d), s = { msg: 0, fu: 0, ref: 0, meet: 0 };
      x.call = Math.max(+L[ck] || 0, ck !== 'q' ? +L.q || 0 : 0); x.meet = +L.meet || 0; x.eoi = +L.eoi || 0; x.deal = +L.deals || 0; x.lead = +L.raw || 0;
      cm.forEach(function (c) { if (c.id === ck || c.off) return; var k2 = catN(c.n); if (k2 && k2 !== 'call') s[k2] += +L[c.id] || 0 }); Object.keys(s).forEach(function (k2) { x[k2] = Math.max(x[k2], s[k2]) }) });
    // goal parameters logged on a goal (same work, counted once: the bigger number of the day wins)
    var tileX = {};   // EOIs / deals tapped on a goal tile are not written anywhere else, so they add on top (Sam, 20 Dec 2026)
    if (!noGoal) (D.goals || []).concat(D.goal ? [D.goal] : []).forEach(function (g) { var B2 = g && (g.lad || g.pm); if (!B2 || !B2.params) return; var per = {};
      (B2.log || []).forEach(function (l) { var p = B2.params[l.i]; if (!p || p.u === 'AED' || !l.d) return; var k2 = catN((p.n || '') + ' ' + (p.u || '')); if (!k2) return; per[l.d] = per[l.d] || {}; per[l.d][k2] = (per[l.d][k2] || 0) + (+l.n || 0) });
      Object.keys(per).forEach(function (d) { Object.keys(per[d]).forEach(function (k2) { if (k2 === 'eoi' || k2 === 'deal') { tileX[d] = tileX[d] || {}; tileX[d][k2] = (tileX[d][k2] || 0) + per[d][k2] } else up(d, k2, per[d][k2]) }) }) });
    // Lead to Deal: activities on clients, follow-ups done, new leads, EOIs, deals
    var C = D.crm; if (C) { var cnt = {}, add = function (d, k2) { d = String(d || '').slice(0, 10); if (!d || d < from) return; cnt[d] = cnt[d] || {}; cnt[d][k2] = (cnt[d][k2] || 0) + 1 };
      (C.opps || []).forEach(function (o) { add(o.at, 'lead'); if (/referr/i.test(o.src || '')) add(o.at, 'ref'); (o.acts || []).forEach(function (a) { add(a.d, a.type === 'meet' ? 'meet' : a.type === 'wa' ? 'msg' : a.type === 'call' ? 'call' : '') }); if (o.eoi) add(o.eoi.at, 'eoi'); if (o.deal && o.deal.st === 'confirmed') add(o.deal.d, 'deal') });
      (C.tasks || []).forEach(function (t) { if (t.st === 'done' && t.kind !== 'first') add(t.end, 'fu') });
      Object.keys(cnt).forEach(function (d) { Object.keys(cnt[d]).forEach(function (k2) { if (k2) up(d, k2, cnt[d][k2]) }) }) }
    // EOI and deal records (Goals › EOIs and deals) and the commission they carry
    var eids = {}; (P.deals || []).forEach(function (r) { if (r && r.t === 'eoi') eids[r.id] = r }); var hasE = function (r) { return (r.eoi && eids[r.eoi]) || (r.crm && (P.deals || []).some(function (e) { return e.t === 'eoi' && e.crm === r.crm })) };
    var rec = {}; (P.deals || []).concat((P.pastc || []).map(function (z) { return { t: 'deal', date: z.cd || z.date, comm: +z.comm || 0 } })).forEach(function (r) { if (!r || !r.date || r.date < from) return; var k2 = r.t === 'eoi' ? 'eoi' : r.t === 'deal' ? 'deal' : ''; if (!k2) return; rec[r.date] = rec[r.date] || { eoi: 0, deal: 0, comm: 0 }; rec[r.date][k2]++; if (k2 === 'deal') rec[r.date].comm += +r.comm || 0 });
    Object.keys(rec).forEach(function (d) { up(d, 'eoi', rec[d].eoi); up(d, 'deal', rec[d].deal); if (rec[d].comm) day(d).comm = rec[d].comm });
    Object.keys(tileX).forEach(function (d) { if (d < from) return; var x = day(d); Object.keys(tileX[d]).forEach(function (k2) { x[k2] += tileX[d][k2] }) });
    // (Sam, 23 Dec 2026) when real EOI / deal records exist, they ARE the count: one record = one EOI or deal. Daily logs, goal-tile taps and
    // Lead to Deal can hold the same deal again, so they no longer add up to more deals than were really closed.
    var hasRec = { eoi: 0, deal: 0 }; Object.keys(rec).forEach(function (d) { if (rec[d].eoi) hasRec.eoi = 1; if (rec[d].deal) hasRec.deal = 1 });
    ['eoi', 'deal'].forEach(function (k2) { if (!hasRec[k2]) return; Object.keys(days).forEach(function (d) { days[d][k2] = rec[d] ? rec[d][k2] : 0 }); Object.keys(rec).forEach(function (d) { day(d)[k2] = rec[d][k2] }) });
    Object.keys(days).forEach(function (d) { var x = days[d]; if (!Object.keys(x).some(function (k2) { return x[k2] })) delete days[d] });
    var dl = D.dial || {}, avg = +dl.avg || 0; if (!avg) { var dd = (P.deals || []).filter(function (r) { return r.t === 'deal' && +r.comm > 0 }); avg = dd.length ? dd.reduce(function (t, r) { return t + (+r.comm) }, 0) / dd.length : 0 }
    return { __D: D, v: 1, days: days, wd: wdays(D), tg: targets(D), cpm: +dl.cpm || 60, mpd: +dl.mpd || 4, avg: Math.round(avg), crm: crmCheck(D) };
  }
  // today's plan from the goal dial, as a number per day / week / month for each kind of work
  function targets(D) {
    var R = null, T = {}; try { R = window.DIAL && DIAL.calc ? DIAL.calc(D) : null } catch (e) {} if (!R || !R.rows) return T;
    R.rows.forEach(function (r, i) { if (!i || !(r.of > 0) || !/^[dwm]$/.test(r.k || '')) return; var k2 = r.lg === 'q' ? 'call' : r.lg === 'meet' ? 'meet' : r.lg === 'deal' ? 'deal' : r.lg === 'hv' ? r.hk : catN((r.nm || '') + ' ' + (r.u || '') + ' ' + (r.lab || '')); if (!/\bdeal/i.test((r.nm || '') + ' ' + (r.lab || '')) || k2) {} else k2 = 'deal';
      if (k2 && !T[k2]) T[k2] = { n: +r.of, k: r.k } });
    return T;
  }
  // the Lead to Deal system check: where leads are stuck (counts only)
  function crmCheck(D) {
    var C = D.crm; if (!C || !C.opps) return null; var td = ymd(new Date()), age = function (d) { return d ? Math.round((new Date(td) - new Date(String(d).slice(0, 10))) / 864e5) : 999 };
    var act = C.opps.filter(function (o) { return !o.life || o.life === 'active' }), st = {}, src = {}, lost = {};
    act.forEach(function (o) { st[o.stg || 0] = (st[o.stg || 0] || 0) + 1 });
    C.opps.forEach(function (o) { if (age(o.at) <= 31) { var s = o.src || 'Not set'; src[s] = (src[s] || 0) + 1 } if ((o.life === 'lost' || o.life === 'disq') && age(o.up || o.at) <= 31) { var h = (o.hist || []).filter(function (x) { return /lost|disq/i.test(String(x.to || '') + ' ' + String(x.ev || '')) }).pop(), w = String((h && h.why) || 'No reason given').slice(0, 40); lost[w] = (lost[w] || 0) + 1 } });
    return { active: act.length, noNext: act.filter(function (o) { return !o.next || !o.next.due }).length, overdue: act.filter(function (o) { return o.next && o.next.due && o.next.due < td }).length,
      cold7: act.filter(function (o) { return age(o.up || o.at) > 7 }).length, slowFirst: act.filter(function (o) { return (o.stg || 0) <= 1 && age(o.at) > 1 && !(o.acts || []).length }).length, st: st, src: src, lost: lost };
  }

  // ---------- 2. the analysis ----------
  function analyse(S, y, m) {
    var first = new Date(y, m, 1), last = new Date(y, m + 1, 0), now = new Date(), end = last < now ? last : now, isCur = last >= now, W = S.wd || [1, 2, 3, 4, 5, 6];
    var L = [], tot = { call: 0, msg: 0, meet: 0, fu: 0, ref: 0, eoi: 0, deal: 0, lead: 0, comm: 0 };
    for (var d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) { var k = ymd(d), x = S.days[k] || {}, rec = { d: k, n: d.getDate(), dow: d.getDay(), work: W.indexOf(d.getDay()) >= 0, past: d <= end };
      Object.keys(tot).forEach(function (c) { rec[c] = +x[c] || 0; if (rec.past) tot[c] += rec[c] }); rec.any = CAT.some(function (c) { return rec[c] > 0 }); L.push(rec) }
    var wdAll = L.filter(function (r) { return r.work }).length, wdPast = L.filter(function (r) { return r.work && r.past }).length, active = L.filter(function (r) { return r.past && r.any }).length, missed = L.filter(function (r) { return r.work && r.past && !r.any }).length;
    var perWk = W.length || 6, tgM = {};   // the month's target for each kind of work, from the plan's day / week / month numbers
    Object.keys(S.tg || {}).forEach(function (c) { var t = S.tg[c]; tgM[c] = Math.round(t.k === 'd' ? t.n * wdAll : t.k === 'w' ? t.n * wdAll / perWk : t.n) });
    if (!tgM.meet && tgM.deal) tgM.meet = tgM.deal * S.mpd; if (!tgM.call && tgM.meet) tgM.call = tgM.meet * S.cpm;
    var tgSoFar = {}; Object.keys(tgM).forEach(function (c) { tgSoFar[c] = Math.round(tgM[c] * (isCur ? wdPast / Math.max(1, wdAll) : 1)) });
    // weeks (Monday to Sunday) inside the month
    var wk = [], cur = null; L.forEach(function (r) { if (!cur || r.dow === 1) { cur = { from: r.n, to: r.n, call: 0, msg: 0, meet: 0, fu: 0, eoi: 0, deal: 0, act: 0, wd: 0, past: 0 }; wk.push(cur) } cur.to = r.n; if (r.work) cur.wd++; if (!r.past) return; cur.past = 1; ['call', 'msg', 'meet', 'fu', 'eoi', 'deal'].forEach(function (c) { cur[c] += r[c] }); if (r.any) cur.act++ });
    var wkP = wk.filter(function (w) { return w.past && w.wd }), score1 = function (w) { return w.call + w.msg * 0.3 + w.meet * 15 + w.eoi * 40 + w.deal * 80 };
    var best = wkP.slice().sort(function (a, b) { return score1(b) - score1(a) })[0], weak = wkP.filter(function (w) { return w.wd >= 3 }).sort(function (a, b) { return score1(a) - score1(b) })[0];
    var dowAvg = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var R = L.filter(function (r) { return r.past && r.dow === i && r.work }); return R.length ? R.reduce(function (t, r) { return t + r.call }, 0) / R.length : null });
    var bestDay = L.filter(function (r) { return r.past }).sort(function (a, b) { return (b.call + b.meet * 15 + b.deal * 80) - (a.call + a.meet * 15 + a.deal * 80) })[0];
    var half = Math.ceil(L.length / 2), h1 = L.slice(0, half).filter(function (r) { return r.past }).reduce(function (t, r) { return t + r.call }, 0), h2 = L.slice(half).filter(function (r) { return r.past }).reduce(function (t, r) { return t + r.call }, 0);
    // conversion: how much of one thing it took to get the next
    var cpm = tot.meet ? tot.call / tot.meet : null, mpd = tot.deal ? tot.meet / tot.deal : null, m2e = tot.meet ? (tot.eoi + (tot.eoi ? 0 : tot.deal)) / tot.meet : null, e2d = tot.eoi ? Math.min(1, tot.deal / tot.eoi) : null;
    var avgActive = active ? tot.call / active : 0;
    // ---- weak spots: each one scored by how much it costs; the biggest one is THE weak spot ----
    var WS = [], pc = function (a, b) { return b ? a / b : 1 };
    if (tgSoFar.call && tot.call < tgSoFar.call * 0.85) WS.push({ k: 'volume', sev: 1 - pc(tot.call, tgSoFar.call), t: 'Not enough calls', b: 'You made ' + f(tot.call) + ' calls against a plan of ' + f(tgSoFar.call) + ' (' + Math.round(pc(tot.call, tgSoFar.call) * 100) + '%). Fewer calls means fewer meetings, every time: the pipeline starts here.' });
    else if (!tgSoFar.call && wdPast >= 5 && avgActive < 20 && tot.call < wdPast * 20) WS.push({ k: 'volume', sev: 0.5, t: 'Low call volume', b: 'About ' + Math.round(tot.call / Math.max(1, wdPast)) + ' calls a working day. Most agents who close every month make 40 to 80 a day.' });
    if (tot.call >= 30 && (!tot.meet || cpm > S.cpm * 1.25)) WS.push({ k: 'calls', sev: tot.meet ? Math.min(1, (cpm - S.cpm) / cpm) : 0.9, t: 'Calls are not turning into meetings', b: tot.meet ? 'It took ' + Math.round(cpm) + ' calls to get one meeting; your plan is 1 in ' + S.cpm + '. The calls are happening but they are not effective enough: the opening, the questions or the ask for the meeting needs work.' : f(tot.call) + ' calls and no meeting booked. The calls are not effective yet: the opening, the questions or the ask for the meeting needs work.' });
    if (tot.meet >= 3 && !tot.eoi && !tot.deal) WS.push({ k: 'close', sev: 0.85, t: 'Meetings are not closing', b: f(tot.meet) + ' meetings and no EOI or deal. The meetings happen, but the proposal, the numbers or the next-step ask isn\'t landing.' });
    else if (tot.meet >= 3 && tot.deal && mpd > S.mpd * 1.5) WS.push({ k: 'close', sev: Math.min(0.8, (mpd - S.mpd) / mpd), t: 'Too many meetings per deal', b: 'It took ' + Math.round(mpd) + ' meetings per deal; your plan is ' + S.mpd + '. Qualify harder before the meeting and close at the meeting.' });
    if (tot.eoi >= 2 && !tot.deal) WS.push({ k: 'eoi', sev: 0.6, t: 'EOIs are not becoming bookings', b: f(tot.eoi) + ' EOIs and no booking yet. Chase allocation daily with the developer and prepare the booking amount and documents before allocation.' });
    if (wdPast >= 5 && missed / wdPast >= 0.2) WS.push({ k: 'days', sev: Math.min(1, missed / wdPast * 1.5), t: 'Missed working days', b: missed + ' of ' + wdPast + ' working days had nothing logged. Consistency beats bursts: a day with zero calls is a day the pipeline shrinks.' });
    if (tot.meet + tot.call / 20 >= 3 && tot.fu < Math.max(tot.meet * 2, tot.call * 0.05)) WS.push({ k: 'fu', sev: 0.45, t: 'Follow-up is too thin', b: f(tot.fu) + ' follow-ups for ' + f(tot.meet) + ' meetings and ' + f(tot.call) + ' calls. Most buyers decide on the 3rd to 7th touch, not the first.' });
    if (tot.call >= 30 && tot.msg < tot.call * 0.3) WS.push({ k: 'msg', sev: 0.35, t: 'Calls without a WhatsApp after', b: f(tot.msg) + ' messages for ' + f(tot.call) + ' calls. Send a short WhatsApp (your name, BRN, what they asked about) within 5 minutes of every good call.' });
    if (h1 >= 40 && h2 < h1 * 0.7 && !isCur) WS.push({ k: 'fade', sev: 0.4, t: 'Strong start, weak finish', b: 'Calls dropped from ' + f(h1) + ' in the first half of the month to ' + f(h2) + ' in the second.' });
    if (wdPast >= 5 && !tot.call && !tot.meet && !tot.msg) WS.push({ k: 'nolog', sev: 1, t: 'Nothing was logged', b: 'No calls, messages or meetings were logged this month, so the report can\'t show where the month leaked. Log your numbers every evening (it takes 30 seconds).' });
    WS.sort(function (a, b) { return b.sev - a.sev });
    // ---- what the same month could have produced ----
    var myCpm = cpm && tot.meet >= 2 ? cpm : S.cpm, myMpd = mpd && tot.deal >= 1 ? mpd : S.mpd, avgC = S.avg || 0, WI = [];
    var outc = function (calls, cpmX, mpdX) { var mt = calls / cpmX, dl = mt / mpdX; return { mt: mt, dl: dl, c: dl * avgC } };
    if (tgSoFar.call && tot.call < tgSoFar.call) { var o1 = outc(tgSoFar.call, myCpm, myMpd); WI.push({ t: 'If you had made all ' + f(tgSoFar.call) + ' planned calls', b: 'at your own rate (1 meeting per ' + Math.round(myCpm) + ' calls): about <b>' + Math.round(o1.mt) + ' meetings</b> and <b>' + o1.dl.toFixed(1) + ' deals</b>' + (avgC ? ', around <b>AED ' + K(o1.c) + '</b> in commission' : '') + '.' }) }
    if (missed >= 2 && avgActive) { var cx = tot.call + missed * avgActive, o2 = outc(cx, myCpm, myMpd); WI.push({ t: 'If you had worked the ' + missed + ' missed days', b: 'at your normal ' + Math.round(avgActive) + ' calls a day: <b>' + f(cx) + ' calls</b>, about <b>' + Math.round(o2.mt) + ' meetings</b> and <b>' + o2.dl.toFixed(1) + ' deals</b>.' }) }
    if (tot.call >= 30 && cpm && cpm > S.cpm) { var o3 = outc(tot.call, S.cpm, myMpd); WI.push({ t: 'If your calls had converted like your plan (1 in ' + S.cpm + ')', b: 'the same ' + f(tot.call) + ' calls would have booked <b>' + Math.round(o3.mt) + ' meetings</b> instead of ' + tot.meet + ', about <b>' + o3.dl.toFixed(1) + ' deals</b>. Same effort, better calls.' }) }
    if (tot.meet >= 2 && (!tot.deal || mpd > S.mpd)) { var dx = tot.meet / S.mpd; WI.push({ t: 'If 1 in ' + S.mpd + ' meetings had closed', b: 'your ' + tot.meet + ' meetings would have made <b>' + dx.toFixed(1) + ' deals</b>' + (avgC ? ', around <b>AED ' + K(dx * avgC) + '</b>' : '') + '.' }) }
    // ---- score out of 100 ----
    var aPct = tgSoFar.call ? Math.min(1, tot.call / tgSoFar.call) : Math.min(1, tot.call / Math.max(1, wdPast * 40)), mPct = tgSoFar.meet ? Math.min(1, tot.meet / tgSoFar.meet) : Math.min(1, tot.meet / Math.max(1, wdPast / 3));
    var cons = wdPast ? 1 - missed / wdPast : 0, conv = tot.call ? Math.min(1, (tot.meet ? S.cpm / Math.max(cpm, 1) : 0)) : 0, res = tgSoFar.deal ? Math.min(1, (tot.deal + tot.eoi * 0.5) / tgSoFar.deal) : Math.min(1, tot.deal + tot.eoi * 0.4);
    var score = Math.round(aPct * 20 + mPct * 15 + cons * 15 + conv * 20 + res * 30), grade = score >= 85 ? ['Excellent month', '#3ce67a'] : score >= 70 ? ['Strong month', '#7CF29C'] : score >= 55 ? ['Good, with gaps', '#F3C448'] : score >= 40 ? ['Below plan', '#FFB547'] : ['Needs a reset', '#ff6b6b'];
    // ---- next month ----
    var nf = new Date(y, m + 1, 1), nl = new Date(y, m + 2, 0), nWd = 0; for (var e = new Date(nf); e <= nl; e.setDate(e.getDate() + 1)) if (W.indexOf(e.getDay()) >= 0) nWd++;
    var dT = function (c) { var t = (S.tg || {})[c]; if (!t) return null; return t.k === 'd' ? t.n : t.k === 'w' ? t.n / perWk : t.n / Math.max(1, nWd) };
    var tCpm = Math.min(myCpm, S.cpm), nCalls = Math.max(dT('call') || 0, avgActive ? Math.ceil(avgActive * (WS.some(function (w) { return w.k === 'volume' || w.k === 'days' }) ? 1.15 : 1)) : 40, 20), nMeetW = Math.max(dT('meet') ? dT('meet') * perWk : 0, Math.ceil(nCalls * perWk / tCpm), 1);   // never less than they already do; meetings at the plan's conversion
    var NX = { wd: nWd, mon: MON[nf.getMonth()] + ' ' + nf.getFullYear(), calls: Math.ceil(nCalls), msgs: Math.ceil(nCalls * 0.5), fu: Math.max(5, Math.ceil((dT('fu') || nCalls * 0.15))), meetW: Math.ceil(nMeetW), dealsM: Math.max(1, Math.round(dT('deal') ? dT('deal') * nWd : 0), Math.round(nCalls * nWd / tCpm / Math.min(myMpd, S.mpd))), tCpm: tCpm };
    var focus = WS.slice(0, 3).map(function (w) { return FIX[w.k] }).filter(Boolean); if (!focus.length) focus = [FIX.keep];
    var needTrain = !tot.deal || WS.some(function (w) { return w.k === 'calls' || w.k === 'close' || w.k === 'nolog' });
    return { D: S.__D, y: y, m: m, title: MON[m] + ' ' + y, isCur: isCur, L: L, tot: tot, tgM: tgM, tgSoFar: tgSoFar, wdAll: wdAll, wdPast: wdPast, active: active, missed: missed, wk: wk, best: best, weak: weak, dowAvg: dowAvg, bestDay: bestDay, h1: h1, h2: h2,
      cpm: cpm, mpd: mpd, m2e: m2e, e2d: e2d, WS: WS, WI: WI, score: score, grade: grade, NX: NX, focus: focus, needTrain: needTrain, S: S, myCpm: myCpm, myMpd: myMpd };
  }
  var FIX = {
    volume: ['📞 Protect a calling block', 'Book 2 hours of calls every working morning (10:00 to 12:00) before anything else. No email, no social media in that block.'],
    calls: ['🎯 Fix the call itself', 'Use the 4-step call below for every call, practise the opening out loud for 10 minutes a day and end every call with a time for the meeting, not "I\'ll send you details".'],
    close: ['🤝 Close at the meeting', 'Qualify budget, down payment and timeline before the meeting, show 2 or 3 matching units with the numbers, and ask for the EOI or the next step before you leave.'],
    eoi: ['📝 Turn EOIs into bookings', 'Check allocation with the developer every day, prepare the booking amount and KYC documents in advance and agree the booking date when the EOI is paid.'],
    days: ['🗓️ No zero days', 'Even on a hard day, do a minimum of 20 calls and log them. A zero day breaks the pipeline two weeks later.'],
    fu: ['🔁 A follow-up rhythm', 'Follow every warm lead on day 1, 3, 7, 14 and 30, each time with something new (a unit, a price, a payment plan, a market update).'],
    msg: ['💬 WhatsApp within 5 minutes', 'After every good call send your name, BRN and what they asked about. It keeps you in their chat when they compare agents.'],
    fade: ['📈 Finish the month strong', 'Set a weekly target, not only a monthly one, and review it every Friday. The last 10 days decide the month.'],
    nolog: ['📝 Log every evening', 'Log calls, messages and meetings in the Planner before you close the day. 30 seconds, and next month\'s report can show you exactly what to fix.'],
    keep: ['🚀 Raise the bar', 'Your month had no big leak. Add 10% more calls a day and one extra meeting a week, and ask every happy client for one referral.']
  };

  // ---------- 3. the training (when there is no production, or the calls/meetings aren't working) ----------
  function training(A) {
    var c = A.S.crm, sys = [];
    if (c) {
      if (c.slowFirst) sys.push(['⚡ ' + c.slowFirst + ' new lead' + (c.slowFirst === 1 ? '' : 's') + ' never contacted', 'The first agent to reply usually wins. Call every new lead within 5 minutes, during permitted hours.']);
      if (c.noNext) sys.push(['🧭 ' + c.noNext + ' active lead' + (c.noNext === 1 ? '' : 's') + ' without a next step', 'Every lead needs a date and an action (call back, send units, meeting). No next step = a lost lead.']);
      if (c.overdue) sys.push(['⏰ ' + c.overdue + ' overdue next step' + (c.overdue === 1 ? '' : 's'), 'Clear the overdue list first thing every morning, before new calls.']);
      if (c.cold7) sys.push(['🧊 ' + c.cold7 + ' lead' + (c.cold7 === 1 ? '' : 's') + ' untouched for 7+ days', 'Re-engage with something new (a launch, a price, a payment plan), or close them as lost with a reason so the pipeline stays honest.']);
      var ls = Object.keys(c.lost || {}).sort(function (a, b) { return c.lost[b] - c.lost[a] })[0]; if (ls) sys.push(['❌ Most common reason lost: ' + ls, 'Prepare a better answer for this one before next month (see the objections below).']);
      if (!c.active) sys.push(['📭 No active leads in Lead to Deal', 'Add every lead you call to Lead to Deal, with its source, so the report can show which channel really brings deals.']);
    } else sys.push(['📭 Lead to Deal isn\'t set up yet', 'Add your leads in Portfolio › Properties › Broker / Agent (Lead to Deal). Then the report can show where leads get stuck.']);
    return {
      call: [['1. Open (10 seconds)', '"Hi [name], it\'s [you] from [company], RERA-registered agent. You enquired about [project]: is now a good time for 2 minutes?" Smile, slow down, use their name.'],
        ['2. Ask, don\'t pitch (60 seconds)', 'Is it to live in or to invest? What budget and down payment feel comfortable? Cash or mortgage? When would you like to decide? Who else decides with you?'],
        ['3. Give one reason to meet', 'Match their answer to 1 or 2 options: "Based on what you said, there are two units that fit, one with a 1% monthly plan. Easier to show you the numbers side by side."'],
        ['4. Ask for the meeting with two times', '"Are you free tomorrow at 11 or Thursday at 5?" Never end with "I\'ll send you details". Then WhatsApp the confirmation within 5 minutes.']],
      obj: [['"Send me details on WhatsApp"', '"Sure, I\'ll send them now. So I send the right ones: is it for living or investment, and what monthly amount is comfortable?" Then book a 15-minute call to go through them.'],
        ['"The price is too high"', 'Show price per sq ft against nearby projects, the payment plan and the expected rent. Ask: "If the numbers make sense, is there anything else stopping you?"'],
        ['"I\'m not ready / just looking"', '"No rush. What would need to happen for you to be ready?" Agree a follow-up date and send one useful market update before it.'],
        ['"I\'m working with another agent"', '"That\'s fine. If I find something they haven\'t shown you, would you like to see it?" Offer a second opinion on the numbers.'],
        ['"Is the developer safe?"', 'Explain escrow, Oqood / DLD registration and the developer\'s delivered projects, from official sources.']],
      rhythm: [['Day 0', 'Call + WhatsApp summary'], ['Day 1', 'Send 2 or 3 matching units'], ['Day 3', 'Call: questions on the units?'], ['Day 7', 'New option or price update'], ['Day 14', 'Market news + meeting ask'], ['Day 30', 'Check-in, then monthly']],
      drill: ['Every morning, 10 minutes: say the opening and the meeting ask out loud 5 times.', 'Record 2 of your real calls a week (with the client\'s consent) and listen back: who talked more?', 'Role-play the 5 objections with a colleague or your manager once a week.', 'Track one number daily: calls to book 1 meeting. Aim to bring it down every week.'],
      sys: sys };
  }

  // ---------- 4. drawing ----------
  var CSS = '.mr{--bg:#0B1630;--cd:rgba(255,255,255,.05);--ln:rgba(255,255,255,.1);--tx:#E9EEF8;--sb:#A9B8D2;--gd:#F3C448;--gd2:#D4AF37;--ok:#3ce67a;--bad:#ff6b6b;--bar:rgba(255,255,255,.1);color:var(--tx);font-family:Montserrat,system-ui,sans-serif}' +
      '.mr.lite{--bg:#fff;--cd:#F6F8FC;--ln:#E2E8F2;--tx:#0E1F3D;--sb:#5B6B86;--gd:#B8860B;--gd2:#B8860B;--ok:#18A957;--bad:#D63B3B;--bar:#E7ECF4;background:#fff}' +
      '.mr-ov{position:fixed;inset:0;z-index:10200;background:#0B1630;overflow:auto;-webkit-overflow-scrolling:touch}.mr-in{max-width:720px;margin:0 auto;padding:0 14px 40px}' +
      '.mr-top{position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 0 10px;background:linear-gradient(180deg,#0B1630 80%,rgba(11,22,48,0))}' +
      '.mr-top select{flex:1;min-width:0;padding:10px;border-radius:12px;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(243,196,72,.5);font:800 15px Montserrat,system-ui}.mr-top select option{color:#000}' +
      '.mr-b{width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font-size:18px;flex:none}' +
      '.mr-hero{border-radius:22px;padding:18px;background:linear-gradient(150deg,#13285A,#0A1430 60%,#1d1606);border:1px solid rgba(243,196,72,.45);margin-bottom:12px}.mr.lite .mr-hero{background:linear-gradient(150deg,#0E1F3D,#18306a);color:#fff;--sb:#C9D4E8;--tx:#fff}' +
      '.mr-k{font:800 11px Montserrat,system-ui;letter-spacing:.12em;text-transform:uppercase;color:var(--gd)}.mr h1{font:900 26px/1.15 Montserrat,system-ui;margin:4px 0 2px}.mr h2{font:900 18px/1.2 Montserrat,system-ui;margin:0 0 8px}.mr p{margin:4px 0;color:var(--sb);font-size:14px;line-height:1.5}.mr b{color:var(--tx)}' +
      '.mr-sc{display:flex;align-items:center;gap:14px;margin-top:12px}.mr-sc svg{flex:none}.mr-g{font:900 20px Montserrat,system-ui}' +
      '.mr-cd{background:var(--cd);border:1px solid var(--ln);border-radius:18px;padding:14px;margin-bottom:12px;break-inside:avoid}' +
      '.mr-kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.mr-kp div{background:var(--cd);border:1px solid var(--ln);border-radius:14px;padding:10px 6px;text-align:center}.mr-kp i{font-style:normal;font-size:18px;display:block}.mr-kp b{display:block;font:900 22px Montserrat,system-ui}.mr-kp small{display:block;font:700 10.5px Montserrat,system-ui;color:var(--sb)}.mr-kp em{display:block;font:800 10.5px Montserrat,system-ui;font-style:normal;margin-top:2px}' +
      '.mr-row{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13.5px}.mr-row span:first-child{width:150px;flex:none;font-weight:700}.mr-bar{flex:1;height:14px;border-radius:99px;background:var(--bar);position:relative;overflow:hidden}.mr-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}.mr-row b{width:84px;text-align:right;flex:none;font-size:13px}' +
      '.mr-ws{border-left:0;padding:12px;border-radius:14px;margin:8px 0;background:rgba(255,107,107,.09);border:1px solid rgba(255,107,107,.4)}.mr-ws.main{background:rgba(255,107,107,.16)}.mr-ws b{display:block;font-size:15px;margin-bottom:2px}' +
      '.mr-wi{padding:12px;border-radius:14px;margin:8px 0;background:rgba(60,230,122,.08);border:1px solid rgba(60,230,122,.35)}.mr-wi b.t{display:block;font-size:14.5px;margin-bottom:2px}' +
      '.mr-st{display:grid;grid-template-columns:34px 1fr;gap:8px;margin:10px 0}.mr-st i{font-style:normal;width:34px;height:34px;border-radius:50%;background:var(--gd);color:#0E1F3D;display:flex;align-items:center;justify-content:center;font:900 15px Montserrat,system-ui}' +
      '.mr-tbl{width:100%;border-collapse:collapse;font-size:13px}.mr-tbl td{padding:7px 4px;border-top:1px solid var(--ln)}.mr-tbl td:not(:first-child){text-align:right}.mr-tbl tr:first-child td{border-top:0;color:var(--sb);font-size:11px;font-weight:800}' +
      '.mr-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.mr-act button{padding:14px 8px;border-radius:14px;font:800 14px Montserrat,system-ui;border:1px solid rgba(243,196,72,.6);background:linear-gradient(180deg,#F3DC97,#C9A23F);color:#0E1F3D}.mr-act button.gh{background:rgba(255,255,255,.06);color:#fff}' +
      '.mr-pill{display:inline-block;padding:3px 9px;border-radius:99px;font:800 11px Montserrat,system-ui;margin:2px}.mr-foot{font-size:11px!important;opacity:.8}' +
      '.mr-pg{width:794px;min-height:1123px;padding:34px 38px;box-sizing:border-box;position:relative;background:#fff}.mr-pg .mr-pf{position:absolute;left:38px;right:38px;bottom:16px;display:flex;justify-content:space-between;font:700 10px Montserrat,system-ui;color:#8A97AD}' +
      '@media (max-width:420px){.mr-kp{grid-template-columns:repeat(2,minmax(0,1fr))}.mr-row span:first-child{width:112px;font-size:12.5px}}';
  function css() { if (document.getElementById('mrcss')) return; var s = document.createElement('style'); s.id = 'mrcss'; s.textContent = CSS; document.head.appendChild(s) }
  function ring(p, col, sz) { sz = sz || 92; var r = sz / 2 - 8, c = 2 * Math.PI * r; return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 ' + sz + ' ' + sz + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="9"/><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * p / 100) + ' ' + c + '" transform="rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="Montserrat,system-ui" font-weight="900" font-size="' + Math.round(sz * .3) + '">' + p + '</text></svg>' }
  function daily(A, lite) {   // daily calls (bars) with meetings and deals marked, the plan as a dotted line
    var W = 680, H = 170, L = A.L, n = L.length, bw = W / n, mx = Math.max(1, Math.max.apply(null, L.map(function (r) { return r.call })), A.S.tg.call ? (A.S.tg.call.k === 'd' ? A.S.tg.call.n : 0) : 0), sc = (H - 34) / mx, tx = lite ? '#5B6B86' : '#A9B8D2';
    var t = A.S.tg.call && A.S.tg.call.k === 'd' ? A.S.tg.call.n : 0, out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block">';
    L.forEach(function (r, i) { var h = r.call * sc, x = i * bw + 1.5, col = !r.past ? (lite ? '#EEF1F6' : 'rgba(255,255,255,.04)') : !r.work ? (lite ? '#D9DEE7' : 'rgba(255,255,255,.12)') : r.any ? '#4DA3FF' : '#ff6b6b';
      out += '<rect x="' + x + '" y="' + (H - 22 - Math.max(h, r.past && r.work && !r.any ? 3 : 0)) + '" width="' + (bw - 3) + '" height="' + Math.max(h, r.past && r.work && !r.any ? 3 : 0) + '" rx="2" fill="' + col + '"/>';
      if (r.meet) out += '<circle cx="' + (x + bw / 2 - 1.5) + '" cy="' + (H - 28 - h) + '" r="3.5" fill="#7CF29C"/>'; if (r.deal || r.eoi) out += '<text x="' + (x + bw / 2 - 1.5) + '" y="' + (H - 34 - h) + '" text-anchor="middle" font-size="11">' + (r.deal ? '⭐' : '📝') + '</text>';
      if (r.n === 1 || r.n % 5 === 0) out += '<text x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" fill="' + tx + '" font-size="10" font-family="Montserrat" font-weight="700">' + r.n + '</text>' });
    if (t) out += '<line x1="0" x2="' + W + '" y1="' + (H - 22 - t * sc) + '" y2="' + (H - 22 - t * sc) + '" stroke="#F3C448" stroke-width="1.5" stroke-dasharray="5 4"/><text x="' + (W - 4) + '" y="' + (H - 26 - t * sc) + '" text-anchor="end" fill="#F3C448" font-size="10" font-family="Montserrat" font-weight="800">plan ' + t + '/day</text>';
    return out + '</svg><p class="mr-foot">🟦 calls · 🟢 meeting · 📝 EOI · ⭐ deal · 🟥 working day with nothing logged · grey = day off</p>' }
  function bar(lab, v, of, col) { var p = of ? Math.min(100, v / of * 100) : 0, ok = of && v >= of; return '<div class="mr-row"><span>' + lab + '</span><div class="mr-bar"><i style="width:' + (of ? p : v ? 100 : 0) + '%;background:' + (of ? (ok ? '#3ce67a' : p >= 70 ? '#F3C448' : '#ff6b6b') : col) + '"></i></div><b>' + f(v) + (of ? ' / ' + f(of) : '') + '</b></div>' }
  // 🔎 (Sam, 23 Dec 2026) which EOIs and deals the numbers come from, and what else was logged for the same month (not added on top)
  function recon(A) {
    var D = A.D || {}, P = D.plan || {}, mo = A.y + '-' + ('0' + (A.m + 1)).slice(-2), inM = function (d) { return String(d || '').slice(0, 7) === mo };
    var R = (P.deals || []).concat((P.pastc || []).map(function (z) { return { t: 'deal', date: z.cd || z.date, proj: (z.proj || '') + ' (past deal)', beds: z.beds, cf: 1, eoi: 1 } })).filter(function (r) { return r && (r.t === 'eoi' || r.t === 'deal') && inM(r.date) }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) });
    var won = {}; (P.deals || []).forEach(function (r) { if (r && r.t === 'deal' && r.eoi) won[r.eoi] = r });
    var st = function (r) { if (r.t === 'deal') return r.cf ? '✅ confirmed' : '🤝 in progress'; return r.st === 'won' || won[r.id] ? '→ became a deal' : r.st === 'lost' ? '✖ lost' : '⏳ open' };
    var eids = {}; (P.deals || []).forEach(function (r) { if (r && r.t === 'eoi') eids[r.id] = 1 });
    var noE = R.filter(function (r) { return r.t === 'deal' && !(r.eoi && eids[r.eoi]) && !(r.crm && (P.deals || []).some(function (e) { return e.t === 'eoi' && e.crm === r.crm })) }).length;
    var lg = { eoi: 0, deal: 0 }; Object.keys(P.log || {}).forEach(function (d) { if (!inM(d)) return; lg.eoi += +P.log[d].eoi || 0; lg.deal += +P.log[d].deals || 0 });
    var tl = { eoi: 0, deal: 0 }; (D.goals || []).concat(D.goal ? [D.goal] : []).forEach(function (g) { var B2 = g && (g.lad || g.pm); if (!B2 || !B2.params) return; (B2.log || []).forEach(function (l) { var p = B2.params[l.i]; if (!p || !inM(l.d)) return; var k2 = catN((p.n || '') + ' ' + (p.u || '')); if (k2 === 'eoi' || k2 === 'deal') tl[k2] += +l.n || 0 }) });
    var nE = R.filter(function (r) { return r.t === 'eoi' }).length, nD = R.filter(function (r) { return r.t === 'deal' }).length;
    return '<details class="mr-cd"><summary style="cursor:pointer;font:800 16px Montserrat,system-ui,sans-serif">🔎 Check: where the ' + nE + ' EOIs and ' + nD + ' deals come from ▾</summary>' +
      '<p class="mr-foot" style="margin-top:8px">Counted from your records in Goals › EOIs and deals (dated ' + A.title + '). One record = one EOI or one deal.</p>' +
      (R.length ? R.map(function (r) { return '<div class="mr-row" style="grid-template-columns:1fr auto"><span>' + (r.t === 'deal' ? '⭐ Deal' : '📝 EOI') + ' · ' + esc(String(r.date).slice(8, 10) + ' ' + MON[A.m].slice(0, 3)) + ' · ' + esc(r.proj || r.dev || '(no project)') + (r.beds ? ' · ' + esc(r.beds) : '') + '</span><b style="font-size:12px">' + st(r) + '</b></div>' }).join('') : '<p>No EOI or deal records dated this month.</p>') +
       +
      '<p class="mr-foot">Why Goals › EOIs and deals can show a different number: its 📝 EOIs tab lists only EOIs still open, from any month (now ' + (P.deals || []).filter(function (r) { return r && r.t === 'eoi' && (!r.st || r.st === 'submitted') && !won[r.id] }).length + '). An EOI that became a deal moves to 🤝 Deals or 🏁 Past, but this report still counts it as an EOI in the month it was made.</p>' +
      '<p class="mr-foot">Also logged this month, <b>not added on top</b> (same work counted once): daily reports ' + lg.eoi + ' EOIs, ' + lg.deal + ' deals · goal tile taps ' + tl.eoi + ' EOIs, ' + tl.deal + ' deals.</p></details>';
  }
  // 📝 EOI outcomes for the month (Sam, 23 Dec 2026): converted to deals, cancelled, still pending; deals done direct without an EOI shown apart
  function eoiOut(A) {
    var P = (A.D || {}).plan || {}, mo = A.y + '-' + ('0' + (A.m + 1)).slice(-2), inM = function (d) { return String(d || '').slice(0, 7) === mo }, all = P.deals || [];
    var won = {}, eids = {}; all.forEach(function (r) { if (r && r.t === 'deal' && r.eoi) won[r.eoi] = 1; if (r && r.t === 'eoi') eids[r.id] = r });
    var E = all.filter(function (r) { return r && r.t === 'eoi' && inM(r.date) }), D2 = all.filter(function (r) { return r && r.t === 'deal' && inM(r.date) });
    var cv = E.filter(function (r) { return r.st === 'won' || r.st === 'allocated' || won[r.id] }).length, cn = E.filter(function (r) { return !(r.st === 'won' || r.st === 'allocated' || won[r.id]) && (r.st === 'lost' || r.st === 'cancelled') }).length, pd = E.length - cv - cn;
    var viaE = D2.filter(function (r) { return (r.eoi && eids[r.eoi]) || (r.crm && all.some(function (e) { return e.t === 'eoi' && e.crm === r.crm })) }).length, dir = D2.length - viaE;
    if (!E.length && !D2.length) return '';
    var box = function (ic, n, l, c) { return '<div><i>' + ic + '</i><b style="color:' + c + '">' + n + '</b><small>' + l + '</small></div>' };
    return '<div class="mr-cd"><h2>📝 EOIs this month: ' + E.length + '</h2><div class="mr-kp">' + box('🤝', cv, 'converted to deals', '#3ce67a') + box('✖', cn, 'cancelled', '#ff6b6b') + box('⏳', pd, 'still pending', '#F3C448') + '</div>' +
      '<p class="mr-foot" style="margin-top:8px">⭐ Deals this month: ' + D2.length + (D2.length ? ' · ' + viaE + ' from an EOI · ' + dir + ' direct (no EOI)' : '') + (E.length ? ' · EOI conversion ' + Math.round(cv / E.length * 100) + '%' : '') + '</p></div>';
  }
  function blocks(A, lite, mgr) {
    var T = A.tot, B = [], per = function (a, b) { return b ? (a / b).toFixed(a / b >= 10 ? 0 : 1) : '–' }, tg = A.tgSoFar;
    B.push('<div class="mr-hero"><div class="mr-k">📊 Monthly results report' + (mgr ? ' · ' + esc(mgr) : '') + '</div><h1>' + A.title + (A.isCur ? ' <span style="font-size:14px;color:var(--gd)">(so far)</span>' : '') + '</h1><p>' + A.wdPast + ' of ' + A.wdAll + ' working days · ' + A.active + ' days with work logged</p>' +
      '<div class="mr-sc">' + ring(A.score, A.grade[1]) + '<div><div class="mr-g" style="color:' + A.grade[1] + '">' + A.grade[0] + '</div><p>Score out of 100: activity, consistency, conversion and results.' + (A.WS[0] ? ' Main weak spot: <b style="color:#ffb3b3">' + esc(A.WS[0].t) + '</b>.' : '') + '</p></div></div></div>');
    B.push('<div class="mr-kp">' + ['call', 'msg', 'meet', 'fu', 'ref', 'eoi', 'deal', 'lead'].map(function (c) { var t = tg[c]; return '<div><i>' + LAB[c][0] + '</i><b>' + f(T[c]) + '</b><small>' + LAB[c][1].replace(' / SMS / email', '') + '</small>' + (t ? '<em style="color:' + (T[c] >= t ? 'var(--ok)' : 'var(--bad)') + '">plan ' + f(t) + '</em>' : '') + '</div>' }).join('') + '</div>' + (T.comm ? '<p style="text-align:center;margin-top:8px">💰 Commission on deals this month: <b>AED ' + f(T.comm) + '</b></p>' : ''));
    try { var eo = eoiOut(A); if (eo) B.push(eo) } catch (e) {}
    try { B.push(recon(A)) } catch (e) {}
    if (Object.keys(tg).length) B.push('<div class="mr-cd"><h2>🎯 Plan vs done' + (A.isCur ? ' (plan so far)' : '') + '</h2>' + CAT.filter(function (c) { return tg[c] }).map(function (c) { return bar(LAB[c][0] + ' ' + LAB[c][1].replace(' / SMS / email', ''), T[c], tg[c]) }).join('') + '</div>');
    B.push('<div class="mr-cd"><h2>🔻 Lead to deal funnel</h2>' + [['call', T.call], ['meet', T.meet], ['eoi', T.eoi], ['deal', T.deal]].map(function (x, i, a) { var mx = Math.max(1, a[0][1]); return '<div class="mr-row"><span>' + LAB[x[0]][0] + ' ' + LAB[x[0]][1].split(' /')[0] + '</span><div class="mr-bar" style="height:22px"><i style="width:' + Math.max(x[1] ? 4 : 0, Math.min(100, Math.sqrt(x[1] / mx) * 100)) + '%;background:' + COL[x[0]] + '"></i></div><b>' + f(x[1]) + '</b></div>' }).join('') +
      '<table class="mr-tbl" style="margin-top:8px"><tr><td>It took…</td><td>You</td><td>Your plan</td></tr><tr><td>Calls for 1 meeting</td><td><b>' + (A.cpm ? Math.round(A.cpm) : '–') + '</b></td><td>' + A.S.cpm + '</td></tr><tr><td>Meetings for 1 deal</td><td><b>' + (A.mpd ? A.mpd.toFixed(1) : '–') + '</b></td><td>' + A.S.mpd + '</td></tr><tr><td>Messages per call</td><td><b>' + per(T.msg, T.call) + '</b></td><td>0.5</td></tr><tr><td>Follow-ups per meeting</td><td><b>' + per(T.fu, T.meet) + '</b></td><td>2+</td></tr></table></div>');
    if (window.SUBC && A.D) { var Ls = A.L.filter(function (r) { return r.past }), SB = SUBC.totals(A.D, Ls.length ? Ls[0].d : '9', Ls.length ? Ls[Ls.length - 1].d : '0'), any = ['call', 'msg', 'ref'].some(function (k) { return SUBC.sum(SB[k]) });
      if (any) B.push('<div class="mr-cd"><h2>🧩 Your work mix</h2>' + [['call', T.call], ['msg', T.msg], ['ref', T.ref], ['meet', T.meet || {}]].map(function (x) { var o = SB[x[0]], C = SUBC.CATS[x[0]], sp = SUBC.sum(o) - SUBC.sum(o.campN || {}) , rest = Math.max(0, x[1] - sp); if (!sp) return ''; var L2 = SUBC.partsOf(o, x[0]).map(function (p) { return [p[1] + ' ' + p[2], p[3]] }); Object.keys(o.campN || {}).forEach(function (n) { L2.push(['📣 ' + n, o.campN[n]]) }); if (rest) L2.push(['· not split', rest]);
        var mx = Math.max.apply(null, L2.map(function (y) { return y[1] }).concat([1])); return '<div style="margin:8px 0"><b>' + C.t + '</b>' + L2.map(function (y) { return '<div class="mr-row"><span>' + esc(y[0]) + '</span><div class="mr-bar"><i style="width:' + (y[1] / mx * 100) + '%;background:' + (COL[x[0]] || '#4DA3FF') + '"></i></div><b>' + f(y[1]) + ' · ' + Math.round(y[1] / Math.max(1, x[1]) * 100) + '%</b></div>' }).join('') + '</div>' }).join('') +
        (SB.call.hot || SB.call.ref ? '<p>🔥 Hot and 🤝 referral calls were ' + Math.round(((SB.call.hot || 0) + (SB.call.ref || 0)) / Math.max(1, T.call) * 100) + '% of your calls. These are the calls most likely to turn into meetings: protect time for them first.</p>' : '') + '</div>') }
    // 🧩 each person's own numbers (site visits, consultations, contracts signed, patients seen…), whatever their work (Sam, 27 Dec 2026)
    try { if (A.D && A.L && A.L.length) { var P3 = A.D.plan || {}, LG3 = P3.log || {}, ck3 = window.PLCALLKEY ? PLCALLKEY(A.D) : 'c_calls', d0 = A.L[0].d, d1 = A.L[A.L.length - 1].d, OWN = (P3.cm || []).filter(function (c) { return !c.off && c.id !== ck3 && !catN(c.n) }).map(function (c) { return [c.n, Object.keys(LG3).filter(function (d) { return d >= d0 && d <= d1 }).reduce(function (t, d) { return t + (+(LG3[d] || {})[c.id] || 0) }, 0)] }).filter(function (x) { return x[1] > 0 });
      if (OWN.length) { var mx3 = Math.max.apply(null, OWN.map(function (x) { return x[1] }).concat([1])); B.push('<div class="mr-cd"><h2>🧩 My own numbers</h2>' + OWN.map(function (x) { return '<div class="mr-row"><span>' + esc(x[0]) + '</span><div class="mr-bar"><i style="width:' + (x[1] / mx3 * 100) + '%;background:#F3C448"></i></div><b>' + f(x[1]) + '</b></div>' }).join('') + '</div>') } } } catch (eO) {}
    B.push('<div class="mr-cd"><h2>📅 Day by day</h2>' + daily(A, lite) + '</div>');
    var wkm = Math.max(1, Math.max.apply(null, A.wk.map(function (w) { return w.call })));
    B.push('<div class="mr-cd"><h2>🗓️ Week by week</h2><table class="mr-tbl"><tr><td>Week</td><td>📞</td><td>💬</td><td>👥</td><td>🔁</td><td>📝</td><td>✅</td><td>Days</td></tr>' + A.wk.filter(function (w) { return w.wd }).map(function (w) { var tag = w === A.best ? ' <span class="mr-pill" style="background:rgba(60,230,122,.18);color:var(--ok)">best</span>' : w === A.weak && A.best !== A.weak ? ' <span class="mr-pill" style="background:rgba(255,107,107,.18);color:var(--bad)">weakest</span>' : '';
      return '<tr style="' + (w.past ? '' : 'opacity:.4') + '"><td>' + w.from + '–' + w.to + tag + '</td><td><b>' + f(w.call) + '</b></td><td>' + f(w.msg) + '</td><td>' + f(w.meet) + '</td><td>' + f(w.fu) + '</td><td>' + f(w.eoi) + '</td><td>' + f(w.deal) + '</td><td>' + w.act + '/' + w.wd + '</td></tr>' }).join('') + '</table>' +
      '<div style="display:flex;gap:6px;margin-top:12px">' + [1, 2, 3, 4, 5, 6, 0].map(function (i) { var v = A.dowAvg[i], mx = Math.max(1, Math.max.apply(null, A.dowAvg.filter(function (z) { return z != null }))); return '<div style="flex:1;text-align:center"><div style="height:46px;display:flex;align-items:flex-end;justify-content:center"><div style="width:70%;border-radius:6px 6px 2px 2px;height:' + (v == null ? 2 : Math.max(3, v / mx * 46)) + 'px;background:' + (v == null ? 'var(--bar)' : v === mx ? '#3ce67a' : '#4DA3FF') + '"></div></div><small style="font:800 10.5px Montserrat;color:var(--sb)">' + DN[i] + '<br>' + (v == null ? 'off' : Math.round(v)) + '</small></div>' }).join('') + '</div><p class="mr-foot" style="text-align:center">Average calls by weekday</p>' +
      (A.bestDay && A.bestDay.any ? '<p>🏅 Best day: <b>' + DN[A.bestDay.dow] + ' ' + A.bestDay.n + '</b> (' + f(A.bestDay.call) + ' calls' + (A.bestDay.meet ? ', ' + A.bestDay.meet + ' meeting' + (A.bestDay.meet === 1 ? '' : 's') : '') + (A.bestDay.deal ? ', a deal' : '') + '). That is what your best looks like: make it normal.</p>' : '') + '</div>');
    B.push('<div class="mr-cd"><h2>🔍 What held the month back</h2>' + (A.WS.length ? A.WS.slice(0, 4).map(function (w, i) { return '<div class="mr-ws' + (i ? '' : ' main') + '"><b>' + (i ? '⚠️ ' : '🎯 Main weak spot: ') + esc(w.t) + '</b><p style="margin:0">' + esc(w.b) + '</p></div>' }).join('') : '<p>No big leak this month: activity, consistency and conversion were all on plan. 👏</p>') + '</div>');
    if (A.WI.length) B.push('<div class="mr-cd"><h2>💡 What this month could have been</h2>' + A.WI.map(function (w) { return '<div class="mr-wi"><b class="t">' + esc(w.t) + '…</b><p style="margin:0">' + w.b + '</p></div>' }).join('') + '<p class="mr-foot">Estimates from your own numbers' + (A.S.avg ? ' and an average commission of AED ' + K(A.S.avg) + ' per deal' : '') + '. Not a promise: a picture of what the gap costs.</p></div>');
    var N = A.NX; B.push('<div class="mr-cd" style="border-color:rgba(243,196,72,.5)"><h2>🚀 Plan for ' + N.mon + '</h2><p>' + N.wd + ' working days. If you do this, next month will be better:</p><div class="mr-kp" style="margin:10px 0">' + [['📞', N.calls, 'calls a day'], ['💬', N.msgs, 'messages a day'], ['🔁', N.fu, 'follow-ups a day'], ['👥', N.meetW, 'meetings a week']].map(function (x) { return '<div><i>' + x[0] + '</i><b>' + x[1] + '</b><small>' + x[2] + '</small></div>' }).join('') + '</div><p>Aim: <b>' + N.dealsM + ' deal' + (N.dealsM === 1 ? '' : 's') + '</b>, with calls converting 1 meeting per ' + Math.round(N.tCpm) + ' calls and 1 deal per ' + Math.min(A.myMpd, A.S.mpd).toFixed(1).replace(/\.0$/, '') + ' meetings' + (N.tCpm < A.myCpm - 1 ? ' (that is the step up: better calls, not only more calls)' : '') + '.</p>' +
      A.focus.map(function (x, i) { return '<div class="mr-st"><i>' + (i + 1) + '</i><div><b>' + x[0] + '</b><p style="margin:2px 0 0">' + x[1] + '</p></div></div>' }).join('') + '</div>');
    if (A.needTrain) { var TR = training(A);
      B.push('<div class="mr-cd"><div class="mr-k">🎓 Training for next month</div><h2>📞 How to make a call that books a meeting</h2><p>' + (A.tot.deal ? 'Your calls and meetings can convert better.' : 'No deal this month, so we start from the call itself: most months are lost on the phone, not in the meeting.') + '</p>' + TR.call.map(function (x, i) { return '<div class="mr-st"><i>' + (i + 1) + '</i><div><b>' + esc(x[0]) + '</b><p style="margin:2px 0 0">' + esc(x[1]) + '</p></div></div>' }).join('') + '<p class="mr-foot">Call within permitted hours, introduce yourself with your BRN and respect anyone who asks not to be contacted.</p></div>');
      B.push('<div class="mr-cd"><h2>🗣️ The 5 objections you will hear</h2>' + TR.obj.map(function (x) { return '<div style="padding:8px 0;border-top:1px solid var(--ln)"><b>' + esc(x[0]) + '</b><p style="margin:2px 0 0">' + esc(x[1]) + '</p></div>' }).join('') + '</div>');
      B.push('<div class="mr-cd"><h2>🔁 Follow-up rhythm</h2><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">' + TR.rhythm.map(function (x) { return '<div style="background:var(--cd);border:1px solid var(--ln);border-radius:12px;padding:8px"><b style="color:var(--gd)">' + x[0] + '</b><p style="margin:2px 0 0;font-size:12.5px">' + x[1] + '</p></div>' }).join('') + '</div><h2 style="margin-top:14px">🏋️ Daily drill</h2>' + TR.drill.map(function (x) { return '<p>• ' + esc(x) + '</p>' }).join('') + '</div>');
      B.push('<div class="mr-cd"><h2>🧭 Lead to Deal system check</h2>' + TR.sys.map(function (x) { return '<div style="padding:8px 0;border-top:1px solid var(--ln)"><b>' + esc(x[0]) + '</b><p style="margin:2px 0 0">' + esc(x[1]) + '</p></div>' }).join('') +
        (A.S.crm && Object.keys(A.S.crm.src || {}).length ? '<p style="margin-top:8px">New leads by source (last 31 days): ' + Object.keys(A.S.crm.src).sort(function (a, b) { return A.S.crm.src[b] - A.S.crm.src[a] }).map(function (s) { return '<span class="mr-pill" style="background:var(--bar)">' + esc(s) + ' ' + A.S.crm.src[s] + '</span>' }).join('') + '</p>' : '') + '</div>') }
    return B;
  }

  // ---------- 5. the screen ----------
  var LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
  function load(u) { return new Promise(function (ok, no) { if (document.querySelector('script[src="' + u + '"]')) return ok(); var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s) }) }
  function pdf(A, name, share, btn) {
    var old = btn.textContent; btn.textContent = '⏳ Making PDF…'; btn.disabled = true;
    Promise.all(LIBS.map(load)).then(function () {
      // drawn in its own frame, so the app's theme can't recolour the white A4 pages
      var ifr = document.createElement('iframe'); ifr.setAttribute('aria-hidden', 'true'); ifr.style.cssText = 'position:fixed;left:-10000px;top:0;width:820px;height:1200px;border:0'; document.body.appendChild(ifr);
      var dd = ifr.contentDocument, fl = [].map.call(document.querySelectorAll('link[href*="fonts.googleapis"]'), function (l) { return l.outerHTML }).join('');
      dd.open(); dd.write('<!doctype html><html><head><meta charset="utf-8">' + fl + '<style>*{box-sizing:border-box}body{margin:0;background:#fff}' + CSS + '</style></head><body><div class="mr lite" id="h" style="width:794px"></div></body></html>'); dd.close();
      var host = dd.getElementById('h');
      var B = blocks(A, true, name), pages = [], pg = null, H = 1123 - 34 - 46, used = 0, nw = function () { pg = dd.createElement('div'); pg.className = 'mr-pg'; host.appendChild(pg); pages.push(pg); used = 0 };
      var go2 = function () { nw(); B.forEach(function (h) { var w = dd.createElement('div'); w.innerHTML = h; var el = w.firstChild; pg.appendChild(el); var hh = el.offsetHeight + 12; if (used + hh > H && used > 0) { pg.removeChild(el); nw(); pg.appendChild(el) } used += hh });
      pages.forEach(function (p, i) { var ft = dd.createElement('div'); ft.className = 'mr-pf'; ft.innerHTML = '<span>Wealth Path Planner · Monthly results · ' + A.title + (name ? ' · ' + esc(name) : '') + '</span><span>' + (i + 1) + ' / ' + pages.length + '</span>'; p.appendChild(ft) });
      var doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' }), i = 0;
      var next = function () { if (i >= pages.length) return done(); window.html2canvas(pages[i], { scale: 2, backgroundColor: '#ffffff', useCORS: true }).then(function (cv) { if (i) doc.addPage(); doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 595.28, 841.89); i++; next() }) };
      var done = function () { ifr.remove(); var fn = 'Monthly-report-' + A.title.replace(' ', '-') + (name ? '-' + String(name).replace(/[^\w]+/g, '-') : '') + '.pdf', blob = doc.output('blob'), file = null; try { file = new File([blob], fn, { type: 'application/pdf' }) } catch (e) {}
        btn.textContent = old; btn.disabled = false;
        if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Monthly results · ' + A.title, text: 'My monthly results report for ' + A.title + '.' }).catch(function () {}); return }
        doc.save(fn) };
      next() };
      var fr = dd.fonts && dd.fonts.ready ? dd.fonts.ready : Promise.resolve(); Promise.race([fr, new Promise(function (r) { setTimeout(r, 2500) })]).then(function () { setTimeout(go2, 150) });
    }).catch(function () { btn.textContent = old; btn.disabled = false; alert('The PDF maker couldn\'t load. Check the internet connection and try again.') });
  }
  function months(S) { var ks = Object.keys(S.days).sort(), now = new Date(), out = [], d = new Date(now.getFullYear(), now.getMonth(), 1), first = ks[0] ? ks[0].slice(0, 7) : ''; for (var i = 0; i < 13; i++) { var key = d.getFullYear() + '-' + pad(d.getMonth() + 1); if (i && first && key < first) break; out.push([d.getFullYear(), d.getMonth()]); d.setMonth(d.getMonth() - 1) } return out }
  function show(S, opt) {
    opt = opt || {}; css(); var o = document.getElementById('mrov'); if (o) o.remove(); o = document.createElement('div'); o.id = 'mrov'; o.className = 'mr mr-ov'; document.body.appendChild(o);
    var now = new Date(), M = months(S), sel = opt.ym || (now.getDate() <= 5 && M[1] ? M[1] : M[0]);
    var draw = function () { var A = analyse(S, sel[0], sel[1]);
      o.innerHTML = '<div class="mr-in"><div class="mr-top"><button class="mr-b" id="mrx" aria-label="Close">✕</button><select id="mrm">' + M.map(function (x) { return '<option value="' + x[0] + '-' + x[1] + '"' + (x[0] === sel[0] && x[1] === sel[1] ? ' selected' : '') + '>' + MON[x[1]] + ' ' + x[0] + (x[0] === now.getFullYear() && x[1] === now.getMonth() ? ' (this month)' : '') + '</option>' }).join('') + '</select></div>' +
        blocks(A, false, opt.name).join('') + '<div class="mr-act"><button id="mrpd">⬇️ Download PDF</button><button class="gh" id="mrsh">📤 ' + (opt.name ? 'Share PDF' : 'Send to my manager') + '</button></div>' +
        (opt.mgr ? '' : '<p class="mr-foot" style="text-align:center">Made from your own daily logs and Lead to Deal. The more you log, the sharper it gets.</p>') + '</div>';
      o.querySelector('#mrx').onclick = function () { o.remove() };
      o.querySelector('#mrm').onchange = function () { var v = this.value.split('-'); sel = [+v[0], +v[1]]; draw(); o.scrollTop = 0 };
      o.querySelector('#mrpd').onclick = function () { pdf(A, opt.name, false, this) };
      o.querySelector('#mrsh').onclick = function () { pdf(A, opt.name, true, this) } };
    draw(); try { history.pushState({ mr: 1 }, '') ; var bk = function () { var x = document.getElementById('mrov'); if (x) x.remove(); removeEventListener('popstate', bk) }; addEventListener('popstate', bk) } catch (e) {}
  }
  function open(D) { var d = new Date(); d.setMonth(d.getMonth() - 13); show(source(D, ymd(new Date(d.getFullYear(), d.getMonth(), 1)))) }
  // the card in Goals: this month so far, with the button to the full report
  function card(D) { try { var A = analyse(source(D, ymd(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1))), new Date().getFullYear(), new Date().getMonth()), T = A.tot;
      return '<div class="h2">📊 Monthly results report</div><p class="sub">Your month in one report: plan vs done, your funnel, the weak spot, what the month could have been, next month\'s plan and training. Phone view and PDF.</p>' +
        '<div style="display:flex;gap:10px;align-items:center;margin:10px 0"><div style="font:900 30px Montserrat;color:' + A.grade[1] + '">' + A.score + '<small style="font-size:12px;color:#9FB2CF">/100</small></div><div class="sub" style="margin:0">' + A.title + ' so far: ' + f(T.call) + ' calls · ' + f(T.meet) + ' meetings · ' + f(T.eoi) + ' EOIs · ' + f(T.deal) + ' deals' + (A.WS[0] ? '<br>Weak spot: <b style="color:#ffb3b3">' + esc(A.WS[0].t) + '</b>' : '') + '</div></div><button class="btn full" data-mrep>📊 Open my monthly report</button>' } catch (e) { return '' } }
  // the activity an agent shares with their manager when they say so: daily counts for this month and last, and the plan (no clients, no money)
  function shareOf(D) { var d = new Date(); var S = source(D, ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1))); Object.keys(S.days).forEach(function (k) { delete S.days[k].comm }); S.avg = 0; delete S.__D; S.crm = S.crm ? { active: S.crm.active, noNext: S.crm.noNext, overdue: S.crm.overdue, cold7: S.crm.cold7, slowFirst: S.crm.slowFirst, st: S.crm.st, src: S.crm.src, lost: {} } : null; return S }
  window.MREP = { source: source, analyse: analyse, open: open, show: show, card: card, shareOf: shareOf };
})();
