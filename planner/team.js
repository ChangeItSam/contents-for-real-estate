/* TEAM — 🧭 Manager Command Centre (Sam, 17 Dec 2026; his unified blueprint, Part III).
   One shared record per client/opportunity stays in each agent's own Lead to Deal (D.crm). An agent joins a manager's team with
   the team code, sees exactly what is shared and taps Accept. Their phone then sends a LIMITED summary: client name and stage
   (never phone or email), next action, EOI, deal and commission status. Personal goals, spending and wealth are never sent.
   Managers see exceptions, act (request update, assign follow-up, coach, escalate, finance task) and every action is kept.
   Managers can't mark money paid: commission states come from the agent's own records.
   Sample data: any manager can load sample agents with 2–3 dummy leads each to see every chart, then remove it in one tap. */
(function () {
  var B = function () { return window.BAE };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var K = function (n) { n = +n || 0; var a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : a >= 1e4 ? Math.round(n / 1e3) + 'K' : f(n) };
  var A = function (n) { return 'AED ' + K(n) };
  var pad = function (n) { return String(n).padStart(2, '0') };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var addD = function (s, n) { var d = new Date(String(s).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return ld(d) };
  var days = function (a, b) { return Math.round((new Date(String(b).slice(0, 10) + 'T12:00:00') - new Date(String(a).slice(0, 10) + 'T12:00:00')) / 864e5) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var nice = function (s) { if (!s) return ''; var d = new Date(String(s).slice(0, 10) + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] };
  var STG = [['L1', 'Locate'], ['E2', 'Engage'], ['A3', 'Assess'], ['D4', 'Discover'], ['D5', 'Decide'], ['E6', 'Execute'], ['A7', 'Approve'], ['L8', 'Look after']];
  var ini = function (n) { return String(n || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || '' }).join('').toUpperCase() };
  function api(t, body, cb) {
    body.t = t;
    fetch('/api/pl/team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json() }).then(function (j) { cb(j || { ok: false }) }).catch(function () { cb({ ok: false, err: 'net' }) });
  }

  // ================= the agent's summary (made on their own phone) =================
  function snap(D) {
    var C = D.crm; if (!C || !B()) return null; var cfg = C.cfg || B().DEF, td = ld();
    var L = (C.opps || []).filter(function (o) { var closed = o.life === 'lost' || o.life === 'disq' || o.life === 'dnc'; return !closed || days(o.up || o.at, td) <= 120 })
      .sort(function (a, b) { return String(b.up || '').localeCompare(String(a.up || '')) }).slice(0, 300);
    var opps = L.map(function (o) {
      var s = B().score(o, cfg), p = (o.props || []).filter(function (x) { return x.pick })[0] || (o.props || [])[0], proj = (o.eoi && o.eoi.proj) || (p ? [p.proj || p.dev || p.n || '', p.unit || ''].join(' ').trim() : '');
      var lh = (o.hist || []).filter(function (h) { return /lost|disq/i.test(String(h.to || '') + ' ' + String(h.ev || '')) }).pop();
      var x = { id: o.id, lr: String((o.xref && o.xref.no) || o.id).slice(0, 40), stg: o.stg || 0, t: s.temp, sc: s.total, life: o.life, src: o.src || '', ch: (o.ch === 'broker' || (o.attr && (o.attr.broker || o.attr.bid))) ? 'b' : 'd', at: o.at, up: o.up || o.at, proj: proj.slice(0, 60),
        nx: o.next && o.next.due ? { a: String(o.next.act || '').slice(0, 80), d: o.next.due } : null, w: o.wait && o.wait.rev ? { r: o.wait.rev } : null,
        exp: Math.round(B().expNet(o, cfg)), pr: B().prob(o, cfg), cs: B().closeStage(o),
        md: (o.acts || []).filter(function (a) { return a.type === 'meet' }).map(function (a) { return String(a.d).slice(0, 10) }).slice(-12),
        pd: (o.proposals || []).map(function (q) { return String(q.at || q.d || q.sent || '').slice(0, 10) }).filter(Boolean).slice(-8),
        lw: lh ? String(lh.why || '').slice(0, 80) : '' };
      if (o.eoi) x.eoi = { st: o.eoi.st, amt: +o.eoi.amt || 0, at: o.eoi.at || '' };
      if (o.deal) { var d = B().dealOf(o); x.dl = { st: o.deal.st, d: o.deal.d || '', price: +o.deal.price || 0, net: Math.round(d.net), rec: Math.round(d.received), due: o.deal.due || '' } }
      return x;
    });
    var tk = (C.tasks || []).filter(function (t) { return t.st === 'open' }), od = tk.filter(function (t) { return t.due < td }).length, done = (C.tasks || []).filter(function (t) { return t.st === 'done' && t.end && days(t.end, td) <= 31 }).length;
    var out = { v: 1, at: new Date().toISOString(), opps: opps, tk: { open: tk.length, od: od, done: done } };
    if (D.team && D.team.shareAct && window.MREP) try { out.act = MREP.shareOf(D) } catch (e) {}   // 📊 daily activity counts for the monthly report, only when the agent ticks it (Sam, 20 Dec 2026)
    return out;
  }
  function sync(D, k, force) {
    if (!k || !k.t || !D || !D.crm || !D.team || !D.team.mid) return;
    var last = +D.team.sent || 0; if (!force && Date.now() - last < 10 * 60 * 1000) return;
    var s = snap(D); if (!s) return; D.team.sent = Date.now();
    api(k.t, { act: 'snap', snap: s }, function (j) { if (j && j.err === 'nf') { delete D.team.mid; if (k.save) k.save() } });
  }

  // ================= sample data: realistic agents with 2–3 dummy leads each =================
  var FN = ['Priya', 'David', 'Lina', 'Omar', 'Ahmed', 'Sara', 'Rohan', 'Fatima', 'James', 'Aisha', 'Karan', 'Elena', 'Yusuf', 'Meera', 'Daniel', 'Noura', 'Vikram', 'Hana', 'Marco', 'Zainab', 'Arjun', 'Layla', 'Tom', 'Mariam', 'Ravi', 'Sofia', 'Imran', 'Chloe', 'Bilal', 'Anya'];
  var LN = ['N.', 'M.', 'S.', 'K.', 'R.', 'A.', 'P.', 'H.', 'T.', 'B.'];
  var CL = ['Mr. Rahman', 'Ms. Chen', 'Mr. Okafor', 'Mrs. Iyer', 'Mr. Haddad', 'Ms. Al Mansoori', 'Mr. Petrov', 'Mrs. Kapoor', 'Mr. Schmidt', 'Ms. Haddad', 'Mr. Nasser', 'Mrs. Wong', 'Mr. Ali', 'Ms. Fernandes', 'Mr. Ivanov', 'Mrs. Shah', 'Mr. Dubois', 'Ms. Kim', 'Mr. Mensah', 'Mrs. Rossi'];
  var PJ = ['Golf Trails · Emaar South', 'Lilac · DAMAC', 'Greenz · Danube', 'Tilal · Binghatti', 'The Arts District · Meraas', 'Sobha One', 'Creek Waters · Emaar', 'Azizi Venice', 'Ellington Views', 'Riviera · Azizi'];
  var SRC = ['Property portal', 'Referral', 'Social media', 'Website inquiry', 'Walk-in', 'Event', 'Cold call'];
  var NX = ['Call back about payment plan', 'Send floor plans', 'Book a site visit', 'Follow up on proposal', 'Confirm meeting time', 'Share price list', 'Check financing pre-approval'];
  // 📊 dummy daily activity for sample agents, so a manager can see the monthly report with no real data (Sam, 20 Dec 2026)
  function fakeAct(name) { var h = 0; String(name || 'x').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 233280 }); var r = (function (s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280 } })(h || 11), sk = 0.25 + r() * 0.75, days = {}, d = new Date(), end = ld();
    d = new Date(d.getFullYear(), d.getMonth() - 1, 1); for (; ld(d) <= end; d.setDate(d.getDate() + 1)) { if (d.getDay() === 0 || r() < 0.18 - sk * 0.12) continue; var c = Math.round((20 + r() * 50) * sk), mt = r() < sk * 0.45 ? 1 + (r() < 0.2 ? 1 : 0) : 0;
      days[ld(d)] = { call: c, msg: Math.round(c * (0.2 + r() * 0.5)), meet: mt, fu: Math.round(c * 0.1 * r() + mt), ref: r() < 0.06 ? 1 : 0, eoi: mt && r() < sk * 0.3 ? 1 : 0, deal: mt && r() < sk * 0.12 ? 1 : 0, lead: r() < 0.5 ? 1 + Math.floor(r() * 3) : 0 } }
    return { v: 1, sample: 1, days: days, wd: [1, 2, 3, 4, 5, 6], tg: { call: { n: 60, k: 'd' }, meet: { n: 4, k: 'w' }, deal: { n: 1, k: 'm' } }, cpm: 60, mpd: 4, avg: 0, crm: { active: 3, noNext: Math.floor(r() * 2), overdue: Math.floor(r() * 3), cold7: Math.floor(r() * 2), slowFirst: r() < 0.4 ? 1 : 0, st: {}, src: { 'Property portal': 4, Referral: 1, 'Social media': 2 }, lost: {} } } }
  function gen(n, seed) {
    var LRC = {}, r = (function (s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280 } })(seed || 7), pick = function (L) { return L[Math.floor(r() * L.length)] }, td = ld(), out = [];
    for (var i = 0; i < n; i++) {
      var role = r() < 0.25 ? 'dev' : 'broker', skill = r(), lag = r() < 0.12 ? 3 + Math.floor(r() * 6) : 0, nl = 2 + (r() < 0.5 ? 1 : 0), opps = [];
      for (var j = 0; j < nl; j++) {
        var stg = Math.min(7, Math.floor(Math.pow(r(), 1.3 - skill * 0.6) * 8)), age = 3 + Math.floor(r() * 80), at = addD(td, -age), up = addD(td, -Math.floor(r() * Math.min(age, 25))), price = (8 + Math.floor(r() * 40)) * 100000;
        var t = stg >= 4 ? (r() < 0.6 ? 'hot' : 'warm') : (r() < 0.3 ? 'hot' : r() < 0.6 ? 'warm' : 'cold'), life = r() < 0.08 ? 'lost' : stg >= 6 ? 'won' : 'active';
        var lt = pick(['WA', 'WA', 'WA', 'EM', 'PR', 'PR', 'CL', 'CL', 'MN']), cnt = (LRC[lt] = (LRC[lt] || 0) + 1), o = { id: 'S' + i + '-' + j, lr: lt === 'MN' ? pick(['JVC-', 'DXB-', 'MY-']) + (100 + cnt) : lt + String(cnt).padStart(4, '0'), stg: stg, t: t, sc: t === 'hot' ? 75 + Math.floor(r() * 25) : t === 'warm' ? 45 + Math.floor(r() * 30) : Math.floor(r() * 45), life: life, src: { WA: 'WhatsApp', EM: 'Email', PR: 'Referral', CL: 'Company lead', MN: 'Manual entry' }[lt], ch: role === 'dev' && r() < 0.6 ? 'b' : 'd', at: at, up: up, proj: pick(PJ),
          nx: r() < 0.85 ? { a: t === 'hot' && stg <= 3 && r() < 0.5 ? 'Book a viewing' : pick(NX), d: addD(td, Math.floor(r() * 10) - 2 - (skill < 0.25 ? 4 : 0)) } : null, exp: Math.round(price * 0.02 * 0.5), pr: [5, 10, 20, 35, 50, 70, 90, 100][stg] / 100, cs: 0,
          md: [], pd: [], lw: life === 'lost' && r() < 0.5 ? 'Bought elsewhere' : '' };
        for (var m = 0; m < Math.floor(r() * (stg + 1)); m++) o.md.push(addD(td, -Math.floor(r() * 60)));
        if (stg >= 4) o.pd.push(addD(td, -Math.floor(r() * 40)));
        if (stg >= 5) { var es = r(); o.eoi = { st: es < 0.35 ? 'submitted' : es < 0.5 ? 'waiting' : es < 0.92 ? 'allocated' : 'refunded', amt: Math.round(price * 0.05), at: addD(td, -Math.floor(r() * 30)) }; o.cs = o.eoi.st === 'allocated' ? 2 : 1 }
        if (stg >= 6) { var dd = addD(td, -Math.floor(r() * 75)), net = Math.round(price * 0.02 * 0.5), rec = r() < 0.4 ? net : r() < 0.5 ? Math.round(net / 2) : 0; o.dl = { st: r() < 0.05 ? 'cancelled' : 'confirmed', d: dd, price: price, net: net, rec: rec, due: addD(dd, 30 + Math.floor(r() * 30)) }; o.cs = 3; o.life = 'won'; o.exp = net }
        if (life === 'lost') { o.nx = null } if (o.life === 'won') o.nx = { a: pick(['After-sales check-in', 'Send construction update', 'Payment reminder', 'Ask for a referral']), d: addD(td, 2 + Math.floor(r() * 20)) }
        opps.push(o);
      }
      var od = opps.filter(function (o) { return o.nx && o.nx.d < td }).length;
      out.push({ name: FN[i % FN.length] + ' ' + LN[(i * 7 + 3) % LN.length] + (i >= FN.length ? ' ' + (Math.floor(i / FN.length) + 1) : ''), role: role,
        at: new Date(Date.now() - lag * 864e5 - Math.floor(r() * 5) * 3600e3).toISOString(),
        snap: { v: 1, sample: 1, at: new Date(Date.now() - lag * 864e5).toISOString(), opps: opps, tk: { open: opps.length, od: od, done: Math.floor(r() * 25) } } });
    }
    return out;
  }

  // ================= numbers for the manager =================
  function pStart(per, td) { var d = new Date(td + 'T12:00:00'); if (per === 'w') return addD(td, -6); if (per === 'q') return d.getFullYear() + '-' + pad(Math.floor(d.getMonth() / 3) * 3 + 1) + '-01'; if (per === 'y') return d.getFullYear() + '-01-01'; return td.slice(0, 8) + '01' }
  function build(B0, per) {
    var td = ld(), ps = pStart(per, td), live = function (o) { return o.life === 'active' || o.life === 'hold' || o.life === 'dormant' }, inP = function (d) { return d && d >= ps && d <= td };
    var acts = B0.acts || [], dis = {}, req = {}; acts.forEach(function (a) { if (a.kind === 'dismiss') dis[a.ref] = 1; else if (a.ref && (a.st === 'open' || a.st === 'ack')) req[a.ref] = a });
    var M = (B0.members || []).map(function (m) {
      var s = m.snap || { opps: [], tk: {} }, O = (s.opps || []).map(function (o) { o.ref = o.lr || 'Lead'; return o }), act = O.filter(live), c = { leads: 0, meet: 0, prop: 0, eoi: 0, deal: 0, sales: 0 };
      O.forEach(function (o) { if (inP(o.at)) c.leads++; (o.md || []).forEach(function (d) { if (inP(d)) c.meet++ }); (o.pd || []).forEach(function (d) { if (inP(d)) c.prop++ }); if (o.eoi && inP(o.eoi.at)) c.eoi++; if (o.dl && o.dl.st === 'confirmed' && inP(o.dl.d)) { c.deal++; c.sales += o.dl.price } });
      var won = O.filter(function (o) { return o.dl && o.dl.st === 'confirmed' }).length, met = O.filter(function (o) { return (o.md || []).length }).length, conv = O.length ? won / O.length : 0;
      var od = act.filter(function (o) { return o.nx && o.nx.d < td }).length, nonx = act.filter(function (o) { return !o.nx && !o.w }).length, hotNo = act.filter(function (o) { return o.t === 'hot' && o.stg <= 3 && !(o.nx && /meet|view|visit/i.test(o.nx.a) && o.nx.d >= td) }).length;
      var stale = s.at ? days(String(s.at).slice(0, 10), td) : 99, risk = (od >= 2 || hotNo >= 2 || stale >= 4) ? 'risk' : (od || hotNo || nonx) ? 'watch' : 'ok';
      return { m: m, s: s, O: O, act: act, c: c, won: won, met: met, conv: conv, od: od, nonx: nonx, hotNo: hotNo, stale: stale, risk: risk };
    });
    var all = []; M.forEach(function (x) { x.O.forEach(function (o) { all.push({ o: o, a: x }) }) });
    var T = { active: 0, hot: 0, warm: 0, cold: 0, od: 0, nonx: 0, by: [0, 0, 0, 0, 0, 0, 0, 0], c: { leads: 0, meet: 0, prop: 0, eoi: 0, deal: 0, sales: 0 }, src: {}, ch: { d: 0, b: 0 },
      money: { fc: 0, earned: 0, rec: 0, out: 0, late: 0, recP: 0 }, eoi: { submitted: 0, waiting: 0, allocated: 0, notalloc: 0, refunded: 0, cancelled: 0, transferred: 0 }, fu: { done: 0, open: 0, od: 0 } };
    M.forEach(function (x) { ['leads', 'meet', 'prop', 'eoi', 'deal', 'sales'].forEach(function (k) { T.c[k] += x.c[k] }); T.fu.done += +(x.s.tk || {}).done || 0; T.fu.open += +(x.s.tk || {}).open || 0; T.fu.od += +(x.s.tk || {}).od || 0 });
    all.forEach(function (r) { var o = r.o; if (live(o)) { T.active++; T[o.t] = (T[o.t] || 0) + 1; T.by[o.stg]++; if (o.nx && o.nx.d < td) T.od++; if (!o.nx && !o.w) T.nonx++; if (!(o.dl && o.dl.st === 'confirmed')) T.money.fc += (o.exp || 0) * (o.pr || 0) } else if (o.life === 'won') T.by[o.stg]++;
      T.src[o.src || 'Other'] = (T.src[o.src || 'Other'] || 0) + 1; T.ch[o.ch === 'b' ? 'b' : 'd']++;
      if (o.eoi && T.eoi[o.eoi.st] != null) T.eoi[o.eoi.st]++;
      if (o.dl && o.dl.st === 'confirmed') { T.money.earned += o.dl.net || 0; T.money.rec += o.dl.rec || 0; var ou = Math.max(0, (o.dl.net || 0) - (o.dl.rec || 0)); T.money.out += ou; if (ou && o.dl.due && o.dl.due < td) T.money.late += ou } });
    // exceptions: each one names its evidence, its record and a next action (blueprint §5, §6)
    var AL = [], add = function (x, o, type, pri, title, why, act, kind) { var ref = x.m.mid + '|' + (o ? o.id : '-') + '|' + type; if (dis[ref]) return; AL.push({ ref: ref, x: x, o: o, type: type, pri: pri, title: title, why: why, act: act, kind: kind || 'upd', req: req[ref] }) };
    M.forEach(function (x) {
      if (x.stale >= 3) add(x, null, 'stale', x.stale >= 7 ? 1 : 2, x.m.name + ' hasn\'t updated in ' + x.stale + ' days', 'Their Lead to Deal summary was last sent ' + nice(String(x.s.at || '').slice(0, 10)) + '. Numbers for them may be out of date.', 'Ask ' + x.m.name.split(' ')[0] + ' to open the app', 'upd');
      x.O.forEach(function (o) { var cf = o.dl && o.dl.st === 'confirmed'; if (cf && o.dl.due && o.dl.due < td && (o.dl.net - o.dl.rec) > 0) add(x, o, 'late', 2, 'Commission ' + days(o.dl.due, td) + ' days late: ' + o.ref, (o.proj || 'Deal') + ' · AED ' + f(o.dl.net - o.dl.rec) + ' still to come. Due ' + nice(o.dl.due) + '.', 'Raise a finance task', 'fin');
        if (!live(o) || cf) { if (o.life === 'lost' && !o.lw) add(x, o, 'nolw', 3, 'Lost lead without a reason: ' + o.ref, 'Closed as lost with no reason recorded.', 'Ask for the reason', 'upd'); return }
        if (o.stg === 0 && days(o.at, td) >= 1 && !(o.md || []).length && !o.nx) add(x, o, 'new', 0, 'New lead not contacted: ' + o.ref, 'Came in ' + nice(o.at) + ' from ' + (o.src || 'a source') + '. No first contact recorded.', 'Ask for first contact today', 'task');
        else if (o.t === 'hot' && o.stg <= 3 && !(o.nx && /meet|view|visit/i.test(o.nx.a) && o.nx.d >= td)) add(x, o, 'hotno', 0, 'Hot lead, no meeting: ' + o.ref, 'Scored ' + o.sc + '/100 at ' + STG[o.stg][0] + ' ' + STG[o.stg][1] + '. No meeting or viewing booked.', 'Ask for a meeting plan', 'upd');
        if (o.nx && o.nx.d < td) add(x, o, 'od', days(o.nx.d, td) > 3 ? 1 : 2, 'Follow-up ' + days(o.nx.d, td) + ' day' + (days(o.nx.d, td) === 1 ? '' : 's') + ' overdue: ' + o.ref, '"' + o.nx.a + '" was due ' + nice(o.nx.d) + '.', 'Assign the follow-up', 'task');
        else if (!o.nx && !o.w) add(x, o, 'nonx', 2, 'No next action: ' + o.ref, 'Active at ' + STG[o.stg][0] + ' ' + STG[o.stg][1] + ' with no next step or waiting reason.', 'Ask for the next step', 'upd');
        if (o.up && days(o.up, td) >= 14 && !(o.nx && o.nx.d >= td)) add(x, o, 'idle', 3, 'No activity for ' + days(o.up, td) + ' days: ' + o.ref, 'Last update ' + nice(o.up) + '.', 'Ask for an update', 'upd');
        if (o.eoi && (o.eoi.st === 'submitted' || o.eoi.st === 'waiting') && o.eoi.at && days(o.eoi.at, td) >= 7) add(x, o, 'eoi', 1, 'EOI waiting ' + days(o.eoi.at, td) + ' days: ' + o.ref, (o.proj || 'Project') + ' · AED ' + f(o.eoi.amt) + ' · not allocated yet.', 'Escalate the EOI', 'esc');
      });
    });
    AL.sort(function (a, b) { return a.pri - b.pri });
    return { M: M, all: all, T: T, AL: AL, td: td, ps: ps, acts: acts };
  }

  // ================= the manager's app =================
  function css() {
    return [':host{--g:#ffd23f;--bg:#050B18;--bg2:#08132a;--cd:#0e1b36;--ln:rgba(243,220,151,.22);--tx:#F5F3EE;--mu:#9FB2CF;--pos:#3ce6d2;--neg:#ff5d7a;--bl:#5aa0ff;--gr:#719B7E;--btn:linear-gradient(135deg,#d4af37,#ffd23f);--btx:#0B1F3A}',
      '.bx{position:fixed;inset:0;background:var(--bg);color:var(--tx);font:15px/1.45 Montserrat,system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden}.bx *{box-sizing:border-box}.bx button,.bx input,.bx select,.bx textarea{font:inherit;color:inherit}.bx button{cursor:pointer}.bx :focus-visible{outline:2px solid var(--g);outline-offset:2px}',
      '.top{display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 14px 8px;border-bottom:1px solid var(--ln);background:var(--bg2)}.top h1{flex:1;min-width:0;margin:0;font:800 14px Montserrat;letter-spacing:.03em;color:var(--g);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tmn{margin-left:auto;white-space:nowrap}@media(max-width:560px){.tmn{display:none}}.ib{flex:none;min-width:38px;height:38px;border-radius:12px;border:1px solid var(--ln);background:var(--cd);display:grid;place-items:center;font-size:16px;padding:0 8px}',
      '.bar{display:flex;gap:6px;align-items:center;padding:8px 14px;background:var(--bg2);border-bottom:1px solid var(--ln);overflow-x:auto}.ch{flex:none;border:1px solid var(--ln);background:transparent;border-radius:16px;padding:5px 11px;font-size:12px;color:var(--mu);white-space:nowrap}.ch.on{background:var(--g);color:var(--btx);font-weight:800;border-color:var(--g)}',
      'main{flex:1;min-height:0;overflow:auto;padding:14px 14px 110px;-webkit-overflow-scrolling:touch}.scr{max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:12px}',
      'nav.bot{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(6,1fr);background:var(--bg2);border-top:1px solid var(--ln);padding:6px 2px max(8px,env(safe-area-inset-bottom));z-index:3}nav button{background:none;border:0;padding:5px 1px;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:10.5px;color:var(--mu);font-weight:600;position:relative}nav button i{font-style:normal;font-size:18px}nav button.on{color:var(--g)}nav b.n{position:absolute;top:0;right:12%;background:var(--neg);color:#fff;border-radius:9px;font-size:10px;padding:0 5px;line-height:16px}',
      '.cd{background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:14px}.cd h2{margin:0 0 8px;font:800 15px Montserrat}.sub{color:var(--mu);font-size:12.5px;margin:0}.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
      '.kp{background:var(--cd);border:1px solid var(--ln);border-radius:14px;padding:11px;text-align:left;width:100%}.kp small{display:block;color:var(--mu);font-size:11.5px}.kp b{display:block;font-size:21px;line-height:1.25}.kp em{font-style:normal;font-size:11px;color:var(--mu)}',
      '.hb{display:flex;align-items:center;gap:8px;font-size:12px;margin:5px 0;width:100%;background:none;border:0;padding:0;text-align:left}.hb span.l{width:96px;flex:none;color:#d8d3c6}.hb .tr{flex:1;height:10px;background:rgba(255,255,255,.07);border-radius:5px;overflow:hidden}.hb .tr i{display:block;height:100%;border-radius:5px}.hb b{min-width:30px;text-align:right}',
      '.al{background:var(--cd);border:1px solid var(--ln);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px}.pri{font-size:10.5px;font-weight:800;border-radius:8px;padding:2px 8px;align-self:flex-start}.p0{background:#C65C46;color:#fff}.p1{background:var(--g);color:var(--btx)}.p2{background:#2b3a5c;color:#dbe6ff}.p3{background:#23304a;color:var(--mu)}',
      '.b1{background:var(--btn);color:var(--btx);border:0;border-radius:12px;padding:10px 14px;font-weight:800;min-height:40px}.b2{background:transparent;border:1px solid var(--ln);border-radius:12px;padding:9px 12px;min-height:40px}.full{width:100%}.row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
      '.ag{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:var(--cd);border:1px solid var(--ln);border-radius:14px;padding:10px}.av{width:40px;height:40px;border-radius:20px;background:#1c2a4a;color:var(--g);display:grid;place-items:center;font-weight:800;flex:none;font-size:13px}.tag{font-size:10.5px;font-weight:800;border-radius:8px;padding:2px 8px;white-space:nowrap}.ok{background:#14342a;color:var(--pos)}.watch{background:#3a3214;color:var(--g)}.risk{background:#3a1a20;color:var(--neg)}',
      '.seg{display:flex;gap:3px;margin:4px 0}.seg i{flex:1;height:6px;border-radius:3px;background:#22304d}.seg i.d{background:var(--gr)}.seg i.c{background:var(--g)}.smp{background:#3a3214;color:var(--g);border:1px dashed var(--g);border-radius:12px;padding:8px 10px;font-size:12px}',
      '.sheet{position:absolute;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;z-index:9}.sheet>div{background:var(--bg2);border:1px solid var(--ln);border-radius:18px 18px 0 0;padding:16px;width:100%;max-width:560px;max-height:88vh;overflow:auto}.sheet label{display:block;font-size:12px;color:var(--mu);margin:8px 0 3px}.sheet input,.sheet select,.sheet textarea{width:100%;background:var(--cd);border:1px solid var(--ln);border-radius:10px;padding:10px}',
      '.toast{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);background:#111a2e;border:1px solid var(--g);border-radius:14px;padding:10px 16px;font-weight:700;z-index:10;max-width:90%;text-align:center}',
      'table{width:100%;border-collapse:collapse;font-size:12px}td,th{padding:6px 4px;border-bottom:1px solid var(--ln);text-align:left}th{color:var(--mu);font-weight:600}td.r,th.r{text-align:right}',
      '@media(min-width:900px){nav.bot{position:static;border-top:0;border-bottom:1px solid var(--ln);grid-template-columns:repeat(6,minmax(0,140px));justify-content:center}main{padding-bottom:40px}.g4{grid-template-columns:repeat(4,minmax(0,1fr))!important}}'].join('');
  }
  var COL = ['#5aa0ff', '#5aa0ff', '#5aa0ff', '#5aa0ff', '#719B7E', '#719B7E', '#719B7E', '#719B7E'];
  function hb(label, n, max, col, extra, attr) { var w = max ? Math.max(n ? 3 : 0, Math.round(n / max * 100)) : 0; return '<button type="button" class="hb" ' + (attr || '') + '><span class="l">' + label + '</span><span class="tr"><i style="width:' + w + '%;background:' + col + '"></i></span><b>' + (extra != null ? extra : n) + '</b></button>' }
  function donut(parts, label) {   // parts [[label, n, colour]]
    var tot = parts.reduce(function (t, p) { return t + p[1] }, 0) || 1, a = 0, R = 42, C = 2 * Math.PI * R;
    var arcs = parts.map(function (p) { var l = p[1] / tot * C, s = '<circle r="' + R + '" cx="60" cy="60" fill="none" stroke="' + p[2] + '" stroke-width="18" stroke-dasharray="' + l + ' ' + (C - l) + '" stroke-dashoffset="' + (-a) + '" transform="rotate(-90 60 60)"></circle>'; a += l; return s }).join('');
    return '<div class="row" style="gap:14px;flex-wrap:nowrap"><svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="' + esc(label) + '">' + arcs + '<text x="60" y="65" text-anchor="middle" fill="#F5F3EE" font-size="18" font-weight="800">' + (tot === 1 && !parts.some(function (p) { return p[1] }) ? 0 : tot) + '</text></svg><div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px">' +
      parts.map(function (p) { return '<span><i style="display:inline-block;width:10px;height:10px;border-radius:5px;background:' + p[2] + ';margin-right:6px"></i>' + esc(p[0]) + ' <b>' + p[1] + '</b> <span class="sub" style="display:inline">' + Math.round(p[1] / tot * 100) + '%</span></span>' }).join('') + '</div></div>';
  }

  function open(D, k, tid) {
    k = k || {}; var host = document.createElement('div'); host.setAttribute('data-nolt', ''); host.style.cssText = 'position:fixed;inset:0;z-index:9997';
    var R = host.attachShadow({ mode: 'open' }); R.innerHTML = '<style>' + css() + '</style><div class="bx" role="dialog" aria-modal="true" aria-label="Manager Command Centre"></div>'; var x = R.querySelector('.bx'); document.body.appendChild(host);
    var NAV = [['home', '◈', 'Home'], ['alerts', '🚨', 'Alerts'], ['eoi', '📝', 'EOIs'], ['deals', '✅', 'Deals'], ['money', '💰', 'Money'], ['team', '👥', 'Team']];
    var S = { t: 'home', per: 'm', af: 'all', ds: 'all', mid: null, ef: 'all' }, B0 = null, V = null;
    x.innerHTML = '<div class="top"><button class="ib" data-close aria-label="Close">←</button><h1>🧭 COMMAND CENTRE</h1><button class="ib" data-set aria-label="Team settings">⚙️</button></div><div class="bar" id="pb"></div><nav class="bot">' + NAV.map(function (n) { return '<button type="button" data-nv="' + n[0] + '"><i>' + n[1] + '</i>' + n[2] + '</button>' }).join('') + '</nav><main><div class="scr" id="m"><p class="sub">Loading your team…</p></div></main>';
    var Mn = x.querySelector('#m'), main = x.querySelector('main');
    var toast = function (t) { var e = document.createElement('div'); e.className = 'toast'; e.textContent = t; x.appendChild(e); setTimeout(function () { e.remove() }, 2600) };
    var sheet = function (html, bind) { var s = document.createElement('div'); s.className = 'sheet'; s.innerHTML = '<div role="dialog" aria-modal="true">' + html + '<button type="button" class="b2 full" data-x style="margin-top:12px">Close</button></div>'; x.appendChild(s); s.onclick = function (e) { if (e.target === s) s.remove() }; [].forEach.call(s.querySelectorAll('[data-x]'), function (b) { b.onclick = function () { s.remove() } }); if (bind) bind(s); return s };
    var close = function () { host.remove(); if (k.go) k.go(window.PLTAB || 'port') };
    x.querySelector('[data-close]').onclick = close;
    x.querySelector('[data-set]').onclick = function () { settings() };
    [].forEach.call(x.querySelectorAll('[data-nv]'), function (b) { b.onclick = function () { S.t = b.getAttribute('data-nv'); S.mid = null; draw(); main.scrollTop = 0 } });
    function load(cb) { api(k.t, { act: 'board', team: tid }, function (j) { if (!j.ok) { Mn.innerHTML = '<div class="cd"><h2>Couldn\'t load your team</h2><p class="sub">' + (j.err === 'net' ? 'No connection. Try again in a moment.' : 'This team isn\'t yours or no longer exists.') + '</p></div>'; return } B0 = j; draw(); if (cb) cb() }) }
    function sampleCount() { return (B0.members || []).filter(function (m) { return m.test }).length }
    function draw() {
      if (!B0) return; V = build(B0, S.per);
      x.querySelector('#pb').innerHTML = [['w', 'Week'], ['m', 'Month'], ['q', 'Quarter'], ['y', 'Year']].map(function (p) { return '<button class="ch' + (S.per === p[0] ? ' on' : '') + '" data-per="' + p[0] + '">' + p[1] + '</button>' }).join('') + '<span class="sub tmn">' + esc(B0.team.name) + ' · ' + V.M.length + ' agent' + (V.M.length === 1 ? '' : 's') + '</span>';
      [].forEach.call(x.querySelectorAll('[data-per]'), function (b) { b.onclick = function () { S.per = b.getAttribute('data-per'); draw() } });
      [].forEach.call(x.querySelectorAll('[data-nv]'), function (b) { var on = b.getAttribute('data-nv') === S.t; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); var n = b.querySelector('b.n'); if (n) n.remove(); if (b.getAttribute('data-nv') === 'alerts' && V.AL.length) b.insertAdjacentHTML('beforeend', '<b class="n">' + V.AL.length + '</b>') });
      var smp = sampleCount() ? '<div class="smp">🧪 <b>Sample data</b>: ' + sampleCount() + ' sample agents with dummy leads, so you can see how everything works. <button type="button" class="b2" data-clr style="min-height:30px;padding:4px 10px;margin-left:6px">Remove sample data</button></div>' : '';
      var h = S.mid ? agentView() : ({ home: home, alerts: alerts, eoi: eois, deals: deals, money: money, team: team })[S.t]();
      Mn.innerHTML = '<p class="sub" style="font-size:10.5px;line-height:1.4;text-align:center;margin:2px 6px 8px;opacity:.85">ℹ️ Only qualified testers can use this full service live. For others it may be chargeable soon.</p>' + smp + h; bind();   // Sam, 19 Dec 2026
    }
    var PL = { w: 'this week', m: 'this month', q: 'this quarter', y: 'this year' };
    function home() {
      var T = V.T, tg = (B0.team.cfg || {}).tg || {}, mul = { w: 7 / 30, m: 1, q: 3, y: 12 }[S.per];
      if (!V.M.length) return '<div class="cd"><h2>👋 Your team is empty</h2><p class="sub">Share your team code <b style="color:var(--g)">' + esc(B0.team.code) + '</b> with your agents. They enter it in Lead to Deal or the Developer Sales Hub (Portfolio › Properties), see what is shared and tap Accept.</p><div class="row" style="margin-top:10px"><button class="b1" data-inv>📤 Invite agents</button><button class="b2" data-smp>🧪 Show me with sample data</button></div></div>';
      var max = Math.max.apply(null, T.by.concat([1])), k4 = [['Active leads', f(T.active), T.hot + ' hot · ' + T.warm + ' warm · ' + T.cold + ' cold', '', 'team'], ['Overdue follow-ups', f(T.od), T.nonx + ' with no next action', T.od ? 'var(--neg)' : 'var(--pos)', 'alerts'], ['Confirmed sales', A(T.c.sales), T.c.deal + ' deal' + (T.c.deal === 1 ? '' : 's') + ' ' + PL[S.per], 'var(--pos)', 'deals'], ['Commission received', A(T.money.rec), 'of ' + A(T.money.earned) + ' earned (all time)', 'var(--g)', 'money']];
      var cmax = Math.max(T.c.leads, T.c.meet, T.c.prop, T.c.eoi, T.c.deal, 1), tgt = [['New leads', 'leads'], ['Meetings', 'meet'], ['Proposals', 'prop'], ['EOIs', 'eoi'], ['Deals', 'deal']].map(function (r) { var a = T.c[r[1]], t2 = tg[r[1]] ? Math.ceil(tg[r[1]] * mul) : 0, ra = t2 ? a / t2 : 0, col = !t2 ? 'var(--bl)' : ra >= 0.8 ? 'var(--pos)' : ra >= 0.6 ? 'var(--g)' : 'var(--neg)'; return hb(r[0], a, t2 || cmax, col, t2 ? a + ' / ' + t2 + (a < t2 ? ' · short ' + (t2 - a) : ' ✓') : a) }).join('');
      var fn = [['Leads', T.c.leads], ['Meetings', T.c.meet], ['Proposals', T.c.prop], ['EOIs', T.c.eoi], ['Deals', T.c.deal]], fmax = Math.max.apply(null, fn.map(function (z) { return z[1] }).concat([1]));
      var top = V.M.slice().sort(function (a, b) { return b.c.deal - a.c.deal || b.conv - a.conv }), atr = V.M.filter(function (m) { return m.risk === 'risk' });
      return '<div class="g2 g4">' + k4.map(function (q) { return '<button type="button" class="kp" data-nv2="' + q[4] + '"><small>' + q[0] + '</small><b style="color:' + (q[3] || 'var(--tx)') + '">' + q[1] + '</b><em>' + q[2] + '</em></button>' }).join('') + '</div>' +
        '<div class="cd"><h2>' + (V.AL.length ? '🚨 ' + V.AL.length + ' thing' + (V.AL.length === 1 ? '' : 's') + ' need you' : '✅ Nothing needs you right now') + '</h2>' + (V.AL.length ? '<p class="sub">' + V.AL.slice(0, 3).map(function (a) { return esc(a.title) }).join(' · ') + '</p><button class="b1" data-nv2="alerts" style="margin-top:8px">Open Interventions →</button>' : '<p class="sub">Every active lead has a next step and nothing is late.</p>') + '</div>' +
        '<div class="cd"><h2>Team pipeline · L1–L8</h2>' + T.by.map(function (n, i) { return hb(STG[i][0] + ' ' + STG[i][1], n, max, COL[i], null, 'data-stg="' + i + '"') }).join('') + '<p class="sub" style="margin-top:6px">Blue = LEAD (win the client) · Green = DEAL (close &amp; keep). Open leads now; won deals stay in A7 / L8.</p></div>' +
        '<div class="g2"><div class="cd"><h2>Hot · warm · cold</h2>' + donut([['Hot', T.hot, '#ff5d7a'], ['Warm', T.warm, '#ffd23f'], ['Cold', T.cold, '#5aa0ff']], 'Lead temperature') + '</div><div class="cd"><h2>Direct vs broker leads</h2>' + donut([['Direct', T.ch.d, '#5f86c4'], ['Broker', T.ch.b, '#DFC18A']], 'Lead channel') + '</div></div>' +
        '<div class="cd"><h2>Target vs actual · ' + PL[S.per] + '</h2>' + tgt + (Object.keys(tg).length ? '' : '<p class="sub" style="margin-top:6px">No targets yet. <button class="b2" data-set2 style="min-height:30px;padding:4px 10px">Set team targets</button></p>') + '</div>' +
        '<div class="cd"><h2>Conversion funnel · ' + PL[S.per] + '</h2>' + fn.map(function (z, i) { var pr = i ? fn[i - 1][1] : 0; return hb(z[0], z[1], fmax, ['#5aa0ff', '#6f8fd0', '#8fa6c9', '#DFC18A', '#3ce6d2'][i], z[1] + (i && pr && z[1] <= pr ? ' · ' + Math.round(z[1] / pr * 100) + '%' : '')) }).join('') + '<p class="sub" style="margin-top:6px">Counts of what happened in the period (not one group of leads followed through).</p></div>' +
        '<div class="g2"><div class="cd"><h2>🏆 Top</h2>' + top.slice(0, 3).map(function (m) { return '<button type="button" class="hb" data-ag="' + m.m.mid + '"><span class="l" style="width:auto;flex:1">' + esc(m.m.name) + '</span><b>' + m.c.deal + ' deal' + (m.c.deal === 1 ? '' : 's') + '</b></button>' }).join('') + '</div><div class="cd"><h2>⚠️ At risk</h2>' + (atr.length ? atr.slice(0, 3).map(function (m) { return '<button type="button" class="hb" data-ag="' + m.m.mid + '"><span class="l" style="width:auto;flex:1">' + esc(m.m.name) + '</span><b style="color:var(--neg)">' + (m.od ? m.od + ' late' : m.hotNo ? m.hotNo + ' hot' : m.stale + 'd') + '</b></button>' }).join('') : '<p class="sub">Nobody at risk.</p>') + '</div></div>' +
        '<div class="cd"><h2>🤖 SamAI morning briefing</h2><p class="sub" style="font-size:13px;color:#d8d3c6;line-height:1.55">' + brief() + '</p><p class="sub" style="font-size:11px;margin-top:6px">From your team\'s recorded data. Nothing is sent to anyone without your OK.</p></div>';
    }
    function brief() {
      var T = V.T, tg = (B0.team.cfg || {}).tg || {}, L = [], hot = V.AL.filter(function (a) { return a.type === 'hotno' }), late = V.AL.filter(function (a) { return a.type === 'late' }), eo = V.AL.filter(function (a) { return a.type === 'eoi' });
      if (tg.deal) { var d0 = new Date(), dim = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate(); L.push('Deals ' + PL.m + ': ' + T.c.deal + ' of ' + tg.deal + ' with ' + (dim - d0.getDate()) + ' days left.') } else L.push(T.c.deal + ' deal' + (T.c.deal === 1 ? '' : 's') + ' and ' + T.c.meet + ' meetings ' + PL[S.per] + '.');
      if (hot.length) { var w = {}; hot.forEach(function (a) { w[a.x.m.name] = (w[a.x.m.name] || 0) + 1 }); var top = Object.keys(w).sort(function (a, b) { return w[b] - w[a] })[0]; L.push(hot.length + ' hot lead' + (hot.length === 1 ? ' has' : 's have') + ' no meeting booked' + (w[top] > 1 ? ', ' + w[top] + ' of them with ' + top + ': a short coaching call could help' : '') + '.') }
      if (T.od) L.push(T.od + ' follow-up' + (T.od === 1 ? ' is' : 's are') + ' overdue.');
      if (eo.length) L.push(eo.length + ' EOI' + (eo.length === 1 ? '' : 's') + ' waited over a week for allocation.');
      if (late.length) L.push(late.length + ' commission payment' + (late.length === 1 ? ' is' : 's are') + ' late (AED ' + K(T.money.late) + ').');
      return esc(L.join(' '));
    }
    function alerts() {
      var F = [['all', 'All'], ['lead', 'Leads'], ['eoi', 'EOIs'], ['money', 'Money'], ['agent', 'Agents'], ['req', 'Sent requests']];
      var grp = function (a) { return a.type === 'eoi' ? 'eoi' : a.type === 'late' ? 'money' : a.type === 'stale' ? 'agent' : 'lead' };
      var h = '<div class="row">' + F.map(function (q) { var n = q[0] === 'all' ? V.AL.length : q[0] === 'req' ? V.acts.filter(function (a) { return a.kind !== 'dismiss' && (a.st === 'open' || a.st === 'ack') }).length : V.AL.filter(function (a) { return grp(a) === q[0] }).length; return '<button class="ch' + (S.af === q[0] ? ' on' : '') + '" data-af="' + q[0] + '">' + q[1] + ' ' + n + '</button>' }).join('') + '</div>';
      if (S.af === 'req') return h + reqList();
      var L = V.AL.filter(function (a) { return S.af === 'all' || grp(a) === S.af });
      var PN = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];
      return h + (L.length ? L.slice(0, 120).map(function (a, i) { return '<div class="al"><div class="row" style="justify-content:space-between"><span class="pri p' + a.pri + '">' + PN[a.pri] + '</span><span class="sub">' + esc(a.x.m.name) + (a.x.m.test ? ' · sample' : '') + '</span></div><b style="font-size:14px">' + esc(a.title) + '</b><span class="sub" style="color:#d8d3c6">' + esc(a.why) + '</span>' +
        (a.req ? '<span class="sub" style="color:var(--g)">📨 Requested ' + nice(a.req.at) + (a.req.st === 'ack' ? ' · seen by the agent' : ' · waiting') + '</span>' : '') +
        '<div class="row"><button class="b1" data-do="' + i + '">' + esc(a.act) + '</button>' + (a.o ? '<button class="b2" data-ag="' + a.x.m.mid + '">Open agent</button>' : '') + '<button class="b2" data-dis="' + i + '">Dismiss</button></div></div>' }).join('') + (L.length > 120 ? '<p class="sub">Showing the first 120.</p>' : '') : '<div class="cd"><p class="sub">Nothing here. 🎉</p></div>');
    }
    function reqList() {
      var L = V.acts.filter(function (a) { return a.kind !== 'dismiss' }), nm = {}; V.M.forEach(function (m) { nm[m.m.mid] = m.m.name });
      var KN = { upd: '📝 Update', task: '⏰ Follow-up', coach: '🎯 Coaching', esc: '🚨 Escalation', fin: '💳 Finance task' }, STN = { open: 'Waiting', ack: 'Seen', done: 'Done', dismissed: 'Closed', closed: 'Closed' };
      return L.length ? '<div class="cd"><table><thead><tr><th>Request</th><th>Agent</th><th>Status</th></tr></thead><tbody>' + L.slice(0, 150).map(function (a) { return '<tr><td>' + KN[a.kind] + '<br><span class="sub">' + esc(a.text) + (a.note ? '<br>↩️ ' + esc(a.note) : '') + '</span></td><td>' + esc(nm[a.mid] || (a.mid ? 'Left the team' : 'Finance')) + '<br><span class="sub">' + nice(a.at) + (a.due ? ' · due ' + nice(a.due) : '') + '</span></td><td>' + (STN[a.st] || a.st) + ((a.st === 'open' || a.st === 'ack') ? '<br><button class="b2" data-rdone="' + a.id + '" style="min-height:30px;padding:3px 8px;margin-top:4px">Resolve</button>' : '') + '</td></tr>' }).join('') + '</tbody></table></div>' : '<div class="cd"><p class="sub">No requests sent yet.</p></div>';
    }
    function eois() {
      var E = V.T.eoi, L = V.all.filter(function (r) { return r.o.eoi }).sort(function (a, b) { return String(a.o.eoi.at).localeCompare(String(b.o.eoi.at)) }), tot = L.reduce(function (t, r) { return t + (r.o.eoi.amt || 0) }, 0);
      var F = [['all', 'All'], ['submitted', 'Submitted'], ['waiting', 'Waiting'], ['allocated', 'Allocated'], ['refunded', 'Refunded']], cnt = [['Submitted', E.submitted, '#ffd23f'], ['Waiting', E.waiting, '#ff9f43'], ['Allocated', E.allocated, '#3ce6d2'], ['Not allocated', E.notalloc, '#ff5d7a'], ['Refunded', E.refunded + E.cancelled + E.transferred, '#9FB2CF']];
      var LL = L.filter(function (r) { return S.ef === 'all' || r.o.eoi.st === S.ef });
      return '<div class="cd"><h2>📝 EOI & Booking Control</h2>' + donut(cnt, 'EOI status') + '<p class="sub" style="margin-top:8px">' + L.length + ' EOIs · AED ' + f(tot) + ' paid in. An EOI is not a deal; statuses come from each agent\'s EOI records.</p></div>' +
        '<div class="row">' + F.map(function (q) { return '<button class="ch' + (S.ef === q[0] ? ' on' : '') + '" data-ef="' + q[0] + '">' + q[1] + '</button>' }).join('') + '</div>' +
        (LL.length ? LL.slice(0, 150).map(function (r) { var o = r.o, ag = o.eoi.at ? days(o.eoi.at, V.td) : 0, wait = (o.eoi.st === 'submitted' || o.eoi.st === 'waiting'); return '<div class="al"><div class="row" style="justify-content:space-between"><b>' + esc(o.ref) + '</b><span class="tag ' + (o.eoi.st === 'allocated' ? 'ok' : wait ? 'watch' : 'risk') + '">' + esc(o.eoi.st) + '</span></div><span class="sub" style="color:#d8d3c6">' + esc(o.proj || 'Project') + ' · AED ' + f(o.eoi.amt) + ' paid</span><span class="sub">Agent: ' + esc(r.a.m.name) + ' · submitted ' + nice(o.eoi.at) + (wait ? ' · <b style="color:' + (ag >= 7 ? 'var(--neg)' : 'var(--g)') + '">' + ag + ' days waiting</b>' : '') + ' · ' + ['Not booked', 'EOI', 'Booked', 'SPA signed'][o.cs || 0] + '</span>' + (wait ? '<div class="row"><button class="b2" data-req="' + r.a.m.mid + '|' + o.id + '|esc|' + esc(o.ref) + '">Escalate</button><button class="b2" data-req="' + r.a.m.mid + '|' + o.id + '|upd|' + esc(o.ref) + '">Request update</button></div>' : '') + '</div>' }).join('') : '<div class="cd"><p class="sub">No EOIs here yet.</p></div>');
    }
    function deals() {
      var DST = [['all', 'All'], ['eoi', 'EOI'], ['booked', 'Booked'], ['conf', 'Confirmed'], ['after', 'After-sales'], ['cx', 'Cancelled']];
      var stOf = function (o) { if (o.dl && o.dl.st === 'cancelled') return 'cx'; if (o.dl && o.dl.st === 'confirmed') return o.stg >= 7 ? 'after' : 'conf'; if (o.cs === 2) return 'booked'; if (o.cs === 1 || o.eoi) return 'eoi'; return '' };
      var L = V.all.filter(function (r) { return stOf(r.o) }), conf = L.filter(function (r) { var s = stOf(r.o); return s === 'conf' || s === 'after' }), prog = L.filter(function (r) { var s = stOf(r.o); return s === 'eoi' || s === 'booked' });
      var cv = conf.reduce(function (t, r) { return t + (r.o.dl.price || 0) }, 0), pv = prog.reduce(function (t, r) { return t + (r.o.exp ? r.o.exp / 0.01 : 0) }, 0), blk = V.AL.filter(function (a) { return a.type === 'eoi' || a.type === 'late' }).length;
      var LL = L.filter(function (r) { return S.ds === 'all' || stOf(r.o) === S.ds }).sort(function (a, b) { return String((b.o.dl && b.o.dl.d) || b.o.up).localeCompare(String((a.o.dl && a.o.dl.d) || a.o.up)) });
      var lab = { eoi: 'EOI', booked: 'Booked', conf: 'Confirmed', after: 'After-sales', cx: 'Cancelled' };
      return '<div class="g3"><div class="kp"><small>Confirmed</small><b style="color:var(--pos);font-size:17px">' + A(cv) + '</b><em>' + conf.length + ' deals · all time</em></div><div class="kp"><small>In progress</small><b style="color:var(--g);font-size:17px">' + prog.length + '</b><em>EOI or booked</em></div><div class="kp"><small>Blocked / late</small><b style="color:var(--neg);font-size:17px">' + blk + '</b><em>see Alerts</em></div></div>' +
        '<p class="sub">Forecast and confirmed are never added together. A deal counts as confirmed when the agent records SPA signed (their rule in Lead to Deal).</p>' +
        '<div class="row">' + DST.map(function (q) { var n = q[0] === 'all' ? L.length : L.filter(function (r) { return stOf(r.o) === q[0] }).length; return '<button class="ch' + (S.ds === q[0] ? ' on' : '') + '" data-ds="' + q[0] + '">' + q[1] + ' ' + n + '</button>' }).join('') + '</div>' +
        (LL.length ? LL.slice(0, 150).map(function (r) { var o = r.o, s = stOf(o), segs = [0, 1, 2, 3].map(function (i) { var cur = s === 'cx' ? -1 : s === 'after' ? 4 : s === 'conf' ? 3 : o.cs; return '<i class="' + (i < cur ? 'd' : i === cur ? 'c' : '') + '"></i>' }).join(''), late = o.dl && o.dl.st === 'confirmed' && o.dl.due && o.dl.due < V.td && o.dl.net > o.dl.rec;
          return '<div class="al"><div class="row" style="justify-content:space-between"><b>' + esc(o.ref) + '</b><span class="tag ' + (s === 'cx' ? 'risk' : s === 'conf' || s === 'after' ? 'ok' : 'watch') + '">' + lab[s] + '</span></div><span class="sub" style="color:#d8d3c6">' + esc(o.proj || 'Project') + (o.dl ? ' · <b style="color:var(--tx)">AED ' + f(o.dl.price) + '</b>' : '') + '</span><span class="sub">' + esc(r.a.m.name) + ' · ' + (o.ch === 'b' ? 'Broker lead' : 'Direct') + (o.dl ? ' · confirmed ' + nice(o.dl.d) : '') + '</span><div class="seg" aria-label="EOI, booked, SPA, after-sales">' + segs + '</div><span class="sub">EOI → Booked → SPA signed → After-sales</span>' +
            (o.dl && o.dl.st === 'confirmed' ? '<span class="sub" style="color:' + (late ? 'var(--neg)' : o.dl.rec >= o.dl.net ? 'var(--pos)' : 'var(--g)') + '">Commission AED ' + f(o.dl.rec) + ' of ' + f(o.dl.net) + ' received' + (late ? ' · ' + days(o.dl.due, V.td) + ' days late' : o.dl.due && o.dl.rec < o.dl.net ? ' · due ' + nice(o.dl.due) : '') + '</span>' : '') +
            '<div class="row">' + (late ? '<button class="b1" data-req="' + r.a.m.mid + '|' + o.id + '|fin|' + esc(o.ref) + '">Raise finance task</button>' : '') + '<button class="b2" data-req="' + r.a.m.mid + '|' + o.id + '|upd|' + esc(o.ref) + '">Request update</button><button class="b2" data-ag="' + r.a.m.mid + '">Open agent</button></div></div>' }).join('') : '<div class="cd"><p class="sub">No deals at this stage.</p></div>');
    }
    function money() {
      var T = V.T.money, rows = [['Forecast (open pipeline, weighted)', T.fc, '#5f86c4'], ['Earned (confirmed deals)', T.earned, '#9FB2CF'], ['Received', T.rec, '#3ce6d2'], ['Still to come', T.out, '#ffd23f'], ['Late', T.late, '#ff5d7a']], mx = Math.max.apply(null, rows.map(function (r) { return r[1] }).concat([1]));
      var mo = {}; V.all.forEach(function (r) { var o = r.o; if (o.dl && o.dl.st === 'confirmed') { var a = String(o.dl.d).slice(0, 7), b = String(o.dl.due || o.dl.d).slice(0, 7); mo[a] = mo[a] || { e: 0, r: 0, d: 0 }; mo[a].e += o.dl.net; mo[b] = mo[b] || { e: 0, r: 0, d: 0 }; mo[b].d += o.dl.net; mo[b].r += o.dl.rec } });
      var ks = Object.keys(mo).sort().slice(-6), mm = Math.max.apply(null, ks.map(function (k) { return Math.max(mo[k].e, mo[k].d) }).concat([1]));
      var bars = '<svg viewBox="0 0 320 150" width="100%" role="img" aria-label="Commission by month: earned, due and received">' + ks.map(function (k, i) { var x0 = 16 + i * 50, h1 = mo[k].e / mm * 110, h2 = mo[k].d / mm * 110, h3 = mo[k].r / mm * 110; return '<rect x="' + x0 + '" y="' + (120 - h1) + '" width="12" height="' + h1 + '" fill="#9FB2CF" rx="2"></rect><rect x="' + (x0 + 14) + '" y="' + (120 - h2) + '" width="12" height="' + h2 + '" fill="#ffd23f" rx="2"></rect><rect x="' + (x0 + 28) + '" y="' + (120 - h3) + '" width="12" height="' + h3 + '" fill="#3ce6d2" rx="2"></rect><text x="' + (x0 + 20) + '" y="138" text-anchor="middle" fill="#9FB2CF" font-size="10">' + MON[+k.slice(5) - 1] + '</text>' }).join('') + '</svg><p class="sub"><span style="color:#9FB2CF">■</span> earned · <span style="color:#ffd23f">■</span> due · <span style="color:#3ce6d2">■</span> received</p>';
      var due = V.all.filter(function (r) { return r.o.dl && r.o.dl.st === 'confirmed' && r.o.dl.net > r.o.dl.rec }).sort(function (a, b) { return String(a.o.dl.due).localeCompare(String(b.o.dl.due)) });
      return '<div class="cd"><h2>💰 Team commission · kept apart</h2>' + rows.map(function (r) { return hb(r[0].split(' (')[0], r[1], mx, r[2], 'AED ' + K(r[1])) }).join('') + '<p class="sub" style="margin-top:6px">Released is not received. Only the agent\'s own records (or finance) mark money received; you can raise a finance task. Developer agents\' broker payouts are a separate ledger and are not in these totals.</p></div>' +
        '<div class="cd"><h2>Commission by month</h2>' + (ks.length ? bars : '<p class="sub">No confirmed deals yet.</p>') + '</div>' +
        '<div class="cd"><h2>Payment timeline</h2>' + (due.length ? '<table><tbody>' + due.slice(0, 40).map(function (r) { var o = r.o, late = o.dl.due && o.dl.due < V.td; return '<tr><td>' + esc(o.ref) + '<br><span class="sub">' + esc(r.a.m.name) + ' · ' + esc(o.proj || '') + '</span></td><td class="r">AED ' + f(o.dl.net - o.dl.rec) + '<br><span class="sub" style="color:' + (late ? 'var(--neg)' : 'var(--g)') + '">' + (late ? days(o.dl.due, V.td) + ' days late' : 'due ' + nice(o.dl.due)) + '</span></td></tr>' }).join('') + '</tbody></table>' : '<p class="sub">Nothing outstanding. 🎉</p>') + '</div>';
    }
    function team() {
      var L = V.M.slice().sort(function (a, b) { return b.c.deal - a.c.deal || b.conv - a.conv || b.c.meet - a.c.meet }), TN = { ok: 'On track', watch: 'Watch', risk: 'At risk' };
      return '<p class="sub">Ranked by deals ' + PL[S.per] + ', then lead-to-deal conversion, not by number of leads. Tap an agent.</p>' +
        (L.length ? L.map(function (m) { return '<button type="button" class="ag" data-ag="' + m.m.mid + '"><span class="av">' + esc(ini(m.m.name)) + '</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px">' + esc(m.m.name) + ' <span class="sub" style="display:inline">· ' + (m.m.role === 'dev' ? 'Developer agent' : 'Broker') + (m.m.test ? ' · sample' : '') + '</span></b><span class="sub">' + m.c.deal + ' deal' + (m.c.deal === 1 ? '' : 's') + ' · ' + m.act.length + ' active · ' + Math.round(m.conv * 100) + '% lead→deal' + (m.od ? ' · ' + m.od + ' overdue' : '') + (m.stale >= 3 ? ' · last update ' + m.stale + 'd ago' : '') + '</span></span><span class="tag ' + m.risk + '">' + TN[m.risk] + '</span></button>' }).join('') : '') +
        '<div class="cd" style="border-style:dashed"><h2>📤 Invite an agent</h2><p class="sub">Team code <b style="color:var(--g);letter-spacing:.08em;font-size:15px">' + esc(B0.team.code) + '</b>. The agent enters it in Portfolio › Properties › Broker / Agent (or Developer agent), sees exactly what is shared, taps Accept and can leave any time.</p><div class="row" style="margin-top:8px"><button class="b1" data-inv>📤 Share invite</button><button class="b2" data-cp>📋 Copy code</button></div></div>' +
        '<div class="cd"><h2>📜 Team activity</h2>' + ((B0.log || []).slice(0, 12).map(function (g) { return '<p class="sub" style="margin:3px 0">' + nice(g.at) + ' · ' + esc(g.who) + ': ' + esc(g.what) + '</p>' }).join('') || '<p class="sub">Nothing yet.</p>') + '</div>';
    }
    function agentView() {
      var m = V.M.filter(function (z) { return z.m.mid === S.mid })[0]; if (!m) { S.mid = null; return team() }
      var st = [[m.act.length, 'Active'], [m.c.meet, 'Meetings'], [m.c.deal, 'Deals'], [m.O.filter(function (o) { return o.eoi }).length, 'EOIs'], [m.od, 'Overdue'], ['AED ' + K(m.O.reduce(function (t, o) { return t + (o.dl ? o.dl.rec : 0) }, 0)), 'Received']];
      var TC = { hot: 'risk', warm: 'watch', cold: 'ok' };
      var ord = m.O.slice().sort(function (a, b) { var la = a.life === 'active' ? 0 : 1, lb = b.life === 'active' ? 0 : 1; return la - lb || b.stg - a.stg });
      return '<button class="b2" data-back style="align-self:flex-start">← Team</button><div class="row" style="flex-wrap:nowrap"><span class="av" style="width:52px;height:52px;border-radius:26px;font-size:16px">' + esc(ini(m.m.name)) + '</span><div><b style="font-size:18px">' + esc(m.m.name) + '</b><p class="sub">' + (m.m.role === 'dev' ? 'Developer agent' : 'Broker / agent') + ' · joined ' + nice(m.m.at) + ' · last update ' + (m.s.at ? nice(String(m.s.at).slice(0, 10)) : 'never') + '</p></div></div>' +
        '<div class="g3">' + st.map(function (s) { return '<div class="kp" style="text-align:center"><b style="font-size:18px">' + s[0] + '</b><small>' + s[1] + '</small></div>' }).join('') + '</div>' +
        ((m.s && m.s.act || m.m.test) && window.MREP ? '<button class="b1" data-mrep="' + m.m.mid + '" style="width:100%;margin:6px 0">📊 Monthly results report</button>' : '<p class="sub">📊 The monthly results report appears here when ' + esc(m.m.name) + ' ticks "Share my monthly results report" in their Planner.</p>') + '<div class="row"><button class="b1" data-req="' + m.m.mid + '|-|upd|">📝 Request update</button><button class="b2" data-req="' + m.m.mid + '|-|coach|">🎯 Book 1-to-1 coaching</button><button class="b2" data-req="' + m.m.mid + '|-|task|">⏰ Assign follow-up</button></div>' +
        '<div class="cd"><h2>Leads · Lead Ref and stage only</h2>' + (ord.length ? ord.map(function (o) { var segs = STG.map(function (z, i) { return '<i class="' + (i < o.stg ? 'd' : i === o.stg ? 'c' : '') + '"></i>' }).join(''); return '<div style="padding:8px 0;border-bottom:1px solid var(--ln)"><div class="row" style="justify-content:space-between"><b style="font-size:13.5px">' + esc(o.ref) + '</b><span class="tag ' + (o.life === 'active' ? TC[o.t] : o.life === 'won' ? 'ok' : 'risk') + '">' + (o.life === 'active' ? o.t + ' · ' + o.sc : o.life) + '</span></div><div class="seg">' + segs + '</div><span class="sub">' + STG[o.stg][0] + ' ' + STG[o.stg][1] + (o.proj ? ' · ' + esc(o.proj) : '') + ' · ' + (o.nx ? 'Next: ' + esc(o.nx.a) + ' · <span style="color:' + (o.nx.d < V.td ? 'var(--neg)' : 'var(--mu)') + '">' + nice(o.nx.d) + '</span>' : o.life === 'active' ? '<span style="color:var(--neg)">no next action</span>' : '') + '</span></div>' }).join('') : '<p class="sub">No leads shared yet.</p>') + '</div>' +
        '<p class="sub">Client names, phone numbers and emails, and the agent\'s personal goals and spending, stay private to the agent.</p>' + (m.m.test ? '' : '<button class="b2" data-rm="' + m.m.mid + '" style="color:var(--neg)">Remove from team</button>');
    }
    function req(mid, oid, kind, cn) {
      var KN = { upd: 'Request an update', task: 'Assign a follow-up', coach: 'Book 1-to-1 coaching', esc: 'Escalate', fin: 'Raise a finance task' }, m = V.M.filter(function (z) { return z.m.mid === mid })[0], nm = m ? m.m.name : '';
      var def = { upd: 'Please update me on ' + (cn || 'your pipeline') + ': where it stands and the next step.', task: 'Please follow up with ' + (cn || 'your overdue leads') + ' and record the outcome.', coach: 'Let\'s do a short 1-to-1 this week to go over your hot leads.', esc: 'Escalating ' + (cn || 'this case') + ': let\'s get the developer\'s answer.', fin: 'Finance: please chase the commission for ' + (cn || 'this deal') + '.' }[kind];
      sheet('<h2 style="margin:0 0 4px">' + KN[kind] + '</h2><p class="sub">To ' + esc(nm) + (m && m.m.test ? ' (sample agent: nothing is sent)' : kind === 'fin' ? ' · kept as a finance task for you' : ' · they get a notification and see it in their app') + '</p><label for="rq_t">Message</label><textarea id="rq_t" rows="3" maxlength="600">' + esc(def) + '</textarea>' + (kind === 'task' || kind === 'coach' || kind === 'upd' ? '<label for="rq_d">By</label><input id="rq_d" type="date" value="' + addD(V.td, kind === 'coach' ? 3 : 1) + '">' : '') + '<button class="b1 full" data-go style="margin-top:12px">Send</button>', function (s) {
        s.querySelector('[data-go]').onclick = function () { var b = this; b.disabled = true; var d = s.querySelector('#rq_d');
          api(k.t, { act: 'act', team: tid, mid: mid, kind: kind, text: s.querySelector('#rq_t').value, ref: oid ? mid + '|' + oid + '|' + (cur || kind) : mid + '|-|' + kind, due: d ? d.value : '' }, function (j) { b.disabled = false; if (!j.ok) { toast('Couldn\'t send. Try again.'); return } s.remove(); toast('✅ Sent'); load() }) };
      });
      var cur = null; return function (c) { cur = c };
    }
    function settings() {
      var c = B0 && B0.team.cfg || {}, tg = c.tg || {};
      sheet('<h2 style="margin:0 0 6px">⚙️ Team settings</h2><label for="ts_n">Team name</label><input id="ts_n" maxlength="60" value="' + esc(B0 ? B0.team.name : '') + '"><div class="lbl" style="margin-top:12px;font-weight:800">Monthly team targets</div><p class="sub">Week, quarter and year targets are worked out from these.</p><div class="g2">' + [['leads', 'New leads'], ['meet', 'Meetings'], ['prop', 'Proposals'], ['eoi', 'EOIs'], ['deal', 'Deals']].map(function (r) { return '<div><label for="tg_' + r[0] + '">' + r[1] + '</label><input id="tg_' + r[0] + '" type="number" min="0" inputmode="numeric" value="' + (tg[r[0]] || '') + '"></div>' }).join('') + '</div><button class="b1 full" data-sv style="margin-top:12px">Save</button>' +
        '<div class="lbl" style="margin-top:16px;font-weight:800">Team code: <span style="color:var(--g)">' + esc(B0 ? B0.team.code : '') + '</span></div><button class="b2 full" data-nc style="margin-top:6px">Make a new code (the old one stops working)</button>' +
        '<div class="lbl" style="margin-top:16px;font-weight:800">🧪 Sample data</div><p class="sub">Sample agents with 2–3 dummy leads each, EOIs, deals and commission, so you can see every chart. Remove them before adding real agents.</p><div class="row" style="margin-top:6px"><button class="b2" data-smp>Add 30 sample agents</button><button class="b2" data-clr>Remove sample data</button></div>', function (s) {
        s.querySelector('[data-sv]').onclick = function () { var T2 = {}; ['leads', 'meet', 'prop', 'eoi', 'deal'].forEach(function (q) { var v = +s.querySelector('#tg_' + q).value; if (v > 0) T2[q] = Math.round(v) }); var nc = Object.assign({}, c, { tg: T2 }), nm = s.querySelector('#ts_n').value;
          api(k.t, { act: 'cfg', team: tid, cfg: nc, name: nm }, function (j) { if (!j.ok) { toast('Couldn\'t save'); return } B0.team.cfg = nc; B0.team.name = nm || B0.team.name; s.remove(); toast('✅ Saved'); draw() }) };
        s.querySelector('[data-nc]').onclick = function () { api(k.t, { act: 'newcode', team: tid }, function (j) { if (j.ok) { B0.team.code = j.code; s.remove(); toast('New code: ' + j.code); draw() } }) };
        s.querySelector('[data-smp]').onclick = function () { s.remove(); addSample(30) };
        s.querySelector('[data-clr]').onclick = function () { s.remove(); clearSample() };
      });
    }
    function addSample(n) { toast('Adding sample agents…'); api(k.t, { act: 'testadd', team: tid, agents: gen(n, (Date.now() % 9973) + 1) }, function (j) { if (!j.ok) { toast(j.err === 'auth' ? 'Only the team\'s manager can do this' : 'Couldn\'t add sample data'); return } toast('🧪 Added ' + j.n + ' sample agents'); load() }) }
    function clearSample() { api(k.t, { act: 'testclear', team: tid }, function (j) { if (j.ok) { toast('🧹 Sample data removed'); load() } }) }
    function invite() { var msg = 'Hi! Join my sales team "' + B0.team.name + '" in Wealth Path Planner: open Portfolio › Properties › Broker / Agent (or Developer agent), tap "Join a team" and enter code ' + B0.team.code + '. You\'ll see exactly what is shared before you accept. Only Lead Refs are shared: client names, phone numbers and emails, and your personal goals and spending, stay private.';
      sheet('<h2 style="margin:0 0 6px">📤 Invite agents</h2><p class="sub">Review the message, then send it yourself.</p><textarea id="iv" rows="6" style="margin-top:8px">' + esc(msg) + '</textarea><div class="row" style="margin-top:10px"><a class="b1" style="text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" id="ivw" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">WhatsApp</a><button class="b2" data-cpm>📋 Copy</button></div>', function (s) {
        var t = s.querySelector('#iv'); t.oninput = function () { s.querySelector('#ivw').href = 'https://wa.me/?text=' + encodeURIComponent(t.value) };
        s.querySelector('[data-cpm]').onclick = function () { try { navigator.clipboard.writeText(t.value); toast('📋 Copied') } catch (e) {} } }) }
    function bind() {
      var q = function (sel, fn) { [].forEach.call(Mn.querySelectorAll(sel), fn) };
      q('[data-nv2]', function (b) { b.onclick = function () { S.t = b.getAttribute('data-nv2'); draw(); main.scrollTop = 0 } });
      q('[data-ag]', function (b) { b.onclick = function () { S.mid = b.getAttribute('data-ag'); draw(); main.scrollTop = 0 } });
      q('[data-back]', function (b) { b.onclick = function () { S.mid = null; S.t = 'team'; draw() } });
      q('[data-mrep]', function (b) { b.onclick = function () { var m = V.M.filter(function (z) { return z.m.mid === b.getAttribute('data-mrep') })[0]; if (m && window.MREP) { var ac = m.s && m.s.act ? m.s.act : m.m.test ? fakeAct(m.m.name) : null; if (ac) MREP.show(ac, { name: m.m.name + (m.m.test ? ' (sample)' : ''), mgr: 1 }) } } });
      q('[data-af]', function (b) { b.onclick = function () { S.af = b.getAttribute('data-af'); draw() } });
      q('[data-ef]', function (b) { b.onclick = function () { S.ef = b.getAttribute('data-ef'); draw() } });
      q('[data-ds]', function (b) { b.onclick = function () { S.ds = b.getAttribute('data-ds'); draw() } });
      q('[data-stg]', function (b) { b.onclick = function () { S.t = 'team'; draw(); toast('Tap an agent to see their leads by stage') } });
      q('[data-smp]', function (b) { b.onclick = function () { addSample(30) } });
      q('[data-clr]', function (b) { b.onclick = function () { clearSample() } });
      q('[data-set2]', function (b) { b.onclick = function () { settings() } });
      q('[data-inv]', function (b) { b.onclick = function () { invite() } });
      q('[data-cp]', function (b) { b.onclick = function () { try { navigator.clipboard.writeText(B0.team.code); toast('📋 Code copied') } catch (e) {} } });
      q('[data-do]', function (b) { b.onclick = function () { var a = V.AL.filter(function (z) { return S.af === 'all' || true })[0]; var L = V.AL.filter(function (z) { var g = z.type === 'eoi' ? 'eoi' : z.type === 'late' ? 'money' : z.type === 'stale' ? 'agent' : 'lead'; return S.af === 'all' || g === S.af }); a = L[+b.getAttribute('data-do')]; if (!a) return; var set = req(a.x.m.mid, a.o ? a.o.id : '', a.kind, a.o ? a.o.ref : ''); set(a.type) } });
      q('[data-dis]', function (b) { b.onclick = function () { var L = V.AL.filter(function (z) { var g = z.type === 'eoi' ? 'eoi' : z.type === 'late' ? 'money' : z.type === 'stale' ? 'agent' : 'lead'; return S.af === 'all' || g === S.af }), a = L[+b.getAttribute('data-dis')]; if (!a) return;
        api(k.t, { act: 'act', team: tid, kind: 'dismiss', ref: a.ref, text: a.title }, function (j) { if (j.ok) { B0.acts.unshift({ id: j.id, kind: 'dismiss', ref: a.ref, st: 'dismissed', at: new Date().toISOString() }); toast('Dismissed'); draw() } }) } });
      q('[data-req]', function (b) { b.onclick = function () { var p = b.getAttribute('data-req').split('|'); var set = req(p[0], p[1] === '-' ? '' : p[1], p[2], p.slice(3).join('|')); set(p[2] === 'esc' ? 'eoi' : p[2] === 'fin' ? 'late' : p[2]) } });
      q('[data-rdone]', function (b) { b.onclick = function () { api(k.t, { act: 'actset', id: +b.getAttribute('data-rdone'), st: 'done', note: '' }, function (j) { if (j.ok) { toast('✅ Resolved'); load() } }) } });
      q('[data-rm]', function (b) { b.onclick = function () { var mid = b.getAttribute('data-rm'); sheet('<h2 style="margin:0 0 6px">Remove this agent?</h2><p class="sub">Their shared summary is deleted from your team. Their own app and data are not touched.</p><label for="rmw">Reason (kept in the team history)</label><input id="rmw" maxlength="120"><button class="b1 full" data-ok style="margin-top:12px;background:#C65C46;color:#fff">Remove</button>', function (s) { s.querySelector('[data-ok]').onclick = function () { api(k.t, { act: 'remove', team: tid, mid: mid, why: s.querySelector('#rmw').value }, function (j) { if (j.ok) { s.remove(); S.mid = null; toast('Removed'); load() } }) } }) } });
    }
    load();
  }

  // ================= cards in Portfolio › Properties =================
  function mgrCard(D, k) {   // the Manager choice: create a team or open one
    var c = document.createElement('section'); c.className = 'card';
    c.innerHTML = '<div class="h2">🧭 Manager Command Centre</div><p class="sub">For managers and team leaders: your team\'s leads by L1–L8 stage, overdue follow-ups, EOIs, deals and commission, and who needs help today.</p><div id="tmc"><p class="sub">Loading…</p></div><p class="sub" style="font-size:12px;margin-top:10px">🔒 Agents join with your team code and tap Accept. You see each lead\'s Lead Ref and stage only, never the client\'s name, phone or email, and never an agent\'s personal goals or spending.</p>';
    var box = c.querySelector('#tmc');
    var paint = function () {
      if (!k.t) { box.innerHTML = '<p class="sub">Sign in to make a team.</p>'; return }
      api(k.t, { act: 'mine' }, function (j) {
        if (!j.ok) { box.innerHTML = '<p class="sub">No connection right now. Try again in a moment.</p>'; return }
        var T = j.teams || [];
        box.innerHTML = (T.length ? T.map(function (t) { return '<button class="btn full" data-tm="' + esc(t.id) + '" style="margin-top:8px">🧭 Open ' + esc(t.name) + ' · ' + t.n + ' agent' + (t.n === 1 ? '' : 's') + '</button>' }).join('') : '<p class="sub" style="margin-top:8px">You don\'t have a team yet. Make one, then load sample data to see how it works, or invite your agents.</p>') +
          (T.length < 5 ? '<div class="row" style="gap:6px;margin-top:10px"><input id="tmn" placeholder="Team name, e.g. Sales Team A" maxlength="60" style="flex:1;min-width:0"><button class="btn ' + (T.length ? 'ghost ' : '') + 'sm" id="tmk">＋ Make a team</button></div>' : '');
        [].forEach.call(box.querySelectorAll('[data-tm]'), function (b) { b.onclick = function () { open(D, k, b.getAttribute('data-tm')) } });
        var mk = box.querySelector('#tmk'); if (mk) mk.onclick = function () { mk.disabled = true; api(k.t, { act: 'create', name: box.querySelector('#tmn').value }, function (r) { mk.disabled = false; if (!r.ok) { alertT(r.err === 'max' ? 'You can have up to 5 teams.' : 'Couldn\'t make the team. Try again.'); return } open(D, k, r.team.id); paint() }) };
      });
    };
    var alertT = function (t) { box.insertAdjacentHTML('beforeend', '<p class="sub" style="color:#ff5d7a">' + esc(t) + '</p>') };
    paint(); return c;
  }
  function agentCard(D, k, role) {   // Broker / Developer agent: join a manager's team, see their requests, leave
    var c = document.createElement('section'); c.className = 'card'; c.id = 'tmagent';
    c.innerHTML = '<div class="h2">👥 My manager\'s team</div><div id="tma"><p class="sub">Loading…</p></div>'; var box = c.querySelector('#tma');
    var paint = function () {
      if (!k.t) { box.innerHTML = '<p class="sub">Sign in to join a team.</p>'; return }
      api(k.t, { act: 'mine' }, function (j) {
        if (!j.ok) { box.innerHTML = '<p class="sub">No connection right now.</p>'; return }
        var M = (j.member || [])[0];
        if (!M) { if (D.team && D.team.mid) { delete D.team.mid; if (k.save) k.save() }
          box.innerHTML = '<p class="sub">If your manager uses the Manager Command Centre, enter their team code. You\'ll see exactly what is shared before you accept.</p><div class="row" style="gap:6px;margin-top:8px"><input id="tjc" placeholder="Team code" maxlength="12" autocapitalize="characters" style="flex:1;min-width:0;text-transform:uppercase"><button class="btn sm" id="tjg">Join a team</button></div>';
          box.querySelector('#tjg').onclick = function () { var code = box.querySelector('#tjc').value.trim().toUpperCase(); if (!code) return; api(k.t, { act: 'peek', code: code }, function (p) { if (!p.ok) { box.insertAdjacentHTML('beforeend', '<p class="sub" style="color:#ff5d7a">That code wasn\'t found. Check it with your manager.</p>'); return } consent(code, p) }) };
          return }
        D.team = D.team || {}; if (D.team.mid !== M.mid) { D.team.mid = M.mid; D.team.sent = 0; if (k.save) k.save() } sync(D, k);
        box.innerHTML = '<p class="sub">You\'re in <b>' + esc(M.name) + '</b> (manager: ' + esc(M.oname || '') + '). Sharing your Lead to Deal summary: Lead Refs and stages, next actions, EOIs, deals and commission status. Last sent ' + (M.snap_at ? nice(M.snap_at.slice(0, 10)) : 'not yet') + '.</p><label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:14px;line-height:1.4"><input type="checkbox" id="tmact"' + (D.team && D.team.shareAct ? ' checked' : '') + ' style="width:22px;height:22px;flex:none;margin-top:1px"><span><b>📊 Share my monthly results report</b><br><span class="sub">Daily counts only: calls, messages, meetings, follow-ups, referrals, EOIs and deals, for this month and last. No client details, no money.</span></span></label><div id="tmi"></div><div class="row" style="gap:6px;margin-top:8px"><button class="btn ghost sm" id="tms">🔄 Send update now</button><button class="btn ghost sm" id="tml">Leave team</button></div>';
        box.querySelector('#tms').onclick = function () { sync(D, k, true); this.textContent = '✅ Sent' };
        box.querySelector('#tmact').onchange = function () { D.team = D.team || {}; D.team.shareAct = this.checked ? 1 : 0; if (k.save) k.save(); sync(D, k, true) };
        box.querySelector('#tml').onclick = function () { if (!confirm('Leave this team? Your shared summary will be deleted from your manager\'s view. Your own data stays.')) return; api(k.t, { act: 'leave' }, function () { if (D.team) delete D.team.mid; if (k.save) k.save(); paint() }) };
        inbox(D, k, box.querySelector('#tmi'));
      });
    };
    function consent(code, p) {
      box.innerHTML = '<div style="border:1px solid rgba(255,210,63,.5);border-radius:14px;padding:12px;margin-top:6px"><b>Join "' + esc(p.name) + '"?</b><p class="sub">Manager: ' + esc(p.oname || '') + '</p><p class="sub" style="margin-top:8px"><b>Shared with your manager:</b> each lead\'s Lead Ref (not the client\'s name, phone or email), its stage, hot/warm/cold score, next action and date, project, EOI and deal status, commission earned and received, and how many follow-ups are open or late.</p><p class="sub" style="margin-top:6px"><b>Never shared:</b> client names, phone numbers and emails, your personal goals, income, spending, savings, family and health.</p><p class="sub" style="margin-top:6px">Your manager can send you requests (update, follow-up, coaching). You can leave any time and your shared summary is deleted.</p><div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" id="tja">✅ Accept and join</button><button class="btn ghost sm" id="tjn">Cancel</button></div></div>';
      box.querySelector('#tjn').onclick = paint;
      box.querySelector('#tja').onclick = function () { api(k.t, { act: 'join', code: code, role: role }, function (r) { if (!r.ok) { box.insertAdjacentHTML('beforeend', '<p class="sub" style="color:#ff5d7a">' + (r.err === 'already' ? 'You\'re already in another team. Leave it first.' : r.err === 'self' ? 'That\'s your own team.' : 'Couldn\'t join. Try again.') + '</p>'); return } D.team = D.team || {}; D.team.mid = r.mid; D.team.sent = 0; if (k.save) k.save(); sync(D, k, true); paint() }) };
    }
    paint(); return c;
  }
  function inbox(D, k, el) {   // the manager's open requests, for the agent
    if (!el || !k.t) return;
    api(k.t, { act: 'inbox' }, function (j) {
      if (!j.ok || !(j.items || []).length) { el.innerHTML = ''; return }
      var KN = { upd: '📝 Update requested', task: '⏰ Follow-up', coach: '🎯 Coaching', esc: '🚨 Escalation' };
      el.innerHTML = '<div style="margin-top:10px"><b>From your manager</b>' + j.items.map(function (a) { return '<div style="border:1px solid rgba(255,210,63,.4);border-radius:12px;padding:10px;margin-top:6px"><b>' + (KN[a.kind] || 'Request') + '</b>' + (a.due ? ' <span class="sub">· by ' + nice(a.due) + '</span>' : '') + '<p class="sub" style="margin:4px 0">' + esc(a.text) + '</p><input data-nt="' + a.id + '" placeholder="Reply (optional)" maxlength="300" style="width:100%"><div class="row" style="gap:6px;margin-top:6px">' + (a.st === 'open' ? '<button class="btn ghost sm" data-ia="' + a.id + '|ack">👀 Seen</button>' : '') + '<button class="btn sm" data-ia="' + a.id + '|done">✅ Done</button></div></div>' }).join('') + '</div>';
      [].forEach.call(el.querySelectorAll('[data-ia]'), function (b) { b.onclick = function () { var p = b.getAttribute('data-ia').split('|'), nt = el.querySelector('[data-nt="' + p[0] + '"]'); api(k.t, { act: 'actset', id: +p[0], st: p[1], note: nt ? nt.value : '' }, function () { if (p[1] === 'done') sync(D, k, true); inbox(D, k, el) }) } });
    });
  }
  function home(D, k) {   // on Home: the manager's open requests (agents only) and a quiet summary sync
    if (!D || !D.team || !D.team.mid || !k.t) return; sync(D, k);
    var old = document.getElementById('tmhome'); if (old) old.remove();
    api(k.t, { act: 'inbox' }, function (j) {
      if (!j.ok || !(j.items || []).length || window.PLTAB !== 'home') return;
      var c = k.card('<div class="h2">👥 ' + j.items.length + ' request' + (j.items.length === 1 ? '' : 's') + ' from your manager</div><div id="tmhi"></div>'); c.id = 'tmhome'; inbox(D, k, c.querySelector('#tmhi'));
    });
  }
  window.TEAM = { snap: snap, sync: sync, gen: gen, build: build, open: open, mgrCard: mgrCard, agentCard: agentCard, home: home };
})();
