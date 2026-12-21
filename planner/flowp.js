/* FLOWP — "My goal flow": any goal, any profession, broken into the person's own chain of numbers
   (what one result is worth → how many of the step below make one of the step above → down to what to do each day),
   then into quarter, month, week and day targets with done and pending. Sam, 7 Dec 2026. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function ld(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function td() { return ld(new Date()) }
  function f(n) { n = +n || 0; return n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? String(Math.round(n * 10) / 10) : String(Math.round(n * 100) / 100) }
  function cnt(n) { n = +n || 0; return n <= 0 ? '0' : n < 1 ? f(n) : String(Math.ceil(n - 1e-9)) }   // whole actions, rounded up
  function A(n) { return (window.PLCUR&&PLCUR.lab?PLCUR.lab():'AED') + ' ' + Math.round((window.PLCUR&&PLCUR.cv?PLCUR.cv(n):(+n || 0))).toLocaleString('en-US') }
  function due(g) {
    var b = String(g.by || g.year || ''), m = b.match(/^(\d{4})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2], 0, 23, 59); if (/^\d{4}$/.test(b)) return new Date(+b, 11, 31, 23, 59);
    var d = new Date(); d.setFullYear(d.getFullYear() + 1); return d;
  }
  function role(D) { var p = D.prof || {}; return String(p.role || '') + ' ' + String(p.ind || '') }
  function money(g) { return (g.unit || 'AED') === 'AED' && +g.amt > 0 }

  // ready-made flows: the app already knows how most professions reach a goal; the person only puts in their own numbers
  // top step: v = what one is worth (AED) for money goals; every step below: v = how many of it make one of the step above
  var T = {
    deals: { t: '💼 Commission sales', who: 'Real estate agents, sales executives, car and insurance sales', wd: 6, ex: '1 deal = AED 25,000 commission · 4 meetings = 1 deal · 60 calls = 1 meeting',
      L: [{ n: 'Deals', v: 25000, q: 'Average commission per deal (AED)', m: 'deals' }, { n: 'Meetings', v: 4, q: 'Meetings that make 1 deal', m: 'meet' }, { n: 'Calls', v: 60, q: 'Calls that make 1 meeting', m: 'q' }] },
    team: { t: '👥 Lead a sales team', who: 'Sales managers, heads of sales, team leaders', wd: 6, ex: '1 team deal = AED 8,000 override for me · 4 agents\' meetings = 1 deal · 15 agents\' calls a day each…',
      L: [{ n: 'Team deals', v: 8000, q: 'What one team deal earns me (override / bonus, AED)' }, { n: 'Team meetings', v: 4, q: 'Team meetings that make 1 deal' }, { n: 'Team calls', v: 60, q: 'Team calls that make 1 meeting' }] },
    hire: { t: '🧑‍💼 Hiring (HR / recruiting)', who: 'HR, recruiters, managers growing a team', wd: 5, ex: '1 hire = AED 2,500 bonus · 3 interviews = 1 hire · 4 CVs screened = 1 interview',
      L: [{ n: 'People hired', v: 2500, q: 'Bonus or value of 1 hire (AED)' }, { n: 'Interviews', v: 3, q: 'Interviews that make 1 hire' }, { n: 'CVs screened', v: 4, q: 'CVs screened that make 1 interview' }, { n: 'Candidates contacted', v: 3, q: 'Contacts that make 1 CV' }] },
    save: { t: '💰 Saving from my salary', who: 'Managers, office staff, nurses, drivers, anyone paid a salary', wd: 5, ex: 'Salary AED 20,000 · fixed bills AED 9,000 · the rest is your saving and your spending limit',
      L: [{ n: 'Saved', v: 1, q: '' }], sal: 1 },
    side: { t: '🧑‍💻 Side business / freelance', who: 'Freelancers, photographers, creators, anyone with side income', wd: 5, ex: '1 project = AED 2,000 profit · 3 proposals = 1 project · 5 messages = 1 proposal',
      L: [{ n: 'Projects / orders', v: 2000, q: 'Profit from 1 project or order (AED)' }, { n: 'Proposals', v: 3, q: 'Proposals that win 1 project' }, { n: 'Messages / outreach', v: 5, q: 'Messages that lead to 1 proposal' }] },
    biz: { t: '🏪 Business / shop', who: 'Business owners, shop owners, founders', wd: 6, ex: '1 customer = AED 300 profit · 5 enquiries = 1 customer · 3 posts or ads = 1 enquiry',
      L: [{ n: 'Customers', v: 300, q: 'Profit from 1 customer (AED)' }, { n: 'Enquiries / visitors', v: 5, q: 'Enquiries that make 1 customer' }, { n: 'Posts, ads or outreach', v: 3, q: 'Posts or outreach that bring 1 enquiry' }] },
    svc: { t: '🩺 Clients & sessions', who: 'Doctors, tutors, teachers, trainers, therapists', wd: 6, ex: '1 session = AED 250 · 2 enquiries = 1 booking · 4 referral asks or posts = 1 enquiry',
      L: [{ n: 'Sessions / clients', v: 250, q: 'What I earn from 1 session or client (AED)' }, { n: 'Enquiries', v: 2, q: 'Enquiries that make 1 booking' }, { n: 'Referral asks / posts', v: 4, q: 'Asks or posts that bring 1 enquiry' }] },
    promo: { t: '📈 Promotion / career step', who: 'Anyone aiming for a new role or title', wd: 5, ex: '4 milestones to the promotion · 3 deliverables = 1 milestone · 8 focus hours = 1 deliverable', unitTop: 'milestones',
      L: [{ n: 'Milestones', v: 4, q: 'Milestones to reach this goal' }, { n: 'Deliverables', v: 3, q: 'Deliverables that complete 1 milestone' }, { n: 'Focus hours', v: 8, q: 'Focus hours for 1 deliverable' }] },
    habit: { t: '🎯 Habit / health / learning', who: 'Fitness, reading, courses, languages', wd: 6, ex: '48 workouts · 1 workout = 45 minutes',
      L: [{ n: 'Sessions', v: 1, q: '' }] } };
  var ORDER = ['deals', 'team', 'hire', 'save', 'side', 'biz', 'svc', 'promo', 'habit'];

  function pick(D, g) {
    var r = role(D).toLowerCase(), t = String(g.text || '').toLowerCase(), pay = (D.prof || {}).pay;
    if (!money(g)) return /promot|manager|director|head of|senior|lead|title|role/.test(t) ? 'promo' : /\bhir(e|es|ing)\b|recruit|\bagents\b|\bstaff\b/.test(t) ? 'hire' : 'habit';
    if (!+g.amt && /promot|senior|head of|director|title|role/.test(t)) return 'promo';
    if (/\bhir(e|es|ing)\b|recruit/.test(t) || /\bhr\b|recruit/.test(r)) return 'hire';
    if (/head of sales|sales manager|team lead|director of sales/.test(r)) return 'team';
    if (/real estate|realtor|broker|propert|leasing|sales executive|insurance|car sales/.test(r) || pay === 'comm') return 'deals';
    if (/business owner|shop|ceo|founder/.test(r)) return 'biz';
    if (/freelanc|photograph|content creator|influencer/.test(r)) return 'side';
    if (/doctor|tutor|teacher|fitness|trainer|therap|clinic/.test(r)) return 'svc';
    if (/side|freelance|business/.test(t)) return 'side';
    return 'save';
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)) }
  function chainOf(D, g) {   // the goal's own flow, or the ready-made one for this person
    if (g.chain && g.chain.L && g.chain.L.length) return g.chain;
    var k = pick(D, g), t = T[k], c = { tpl: k, L: clone(t.L), wd: t.wd, auto: 1 };
    if (k === 'deals' && D.dial) { if (+D.dial.avg) c.L[0].v = +D.dial.avg; if (+D.dial.mpd) c.L[1].v = +D.dial.mpd; if (+D.dial.cpm) c.L[2].v = +D.dial.cpm; if (+D.dial.wd) c.wd = +D.dial.wd }
    if (t.sal) { var S = (D.port && D.port.set) || {}; c.sal = +S.earned || 0; c.bills = 0 }
    return c;
  }

  // what is already done for a step between two dates (logged in this flow, or from the Planner's own logs for agents)
  function lkey(D, k) { return k === 'q' && window.PLCALLKEY ? PLCALLKEY(D) : k }
  function logV(D, d, k) { k = lkey(D, k); var P = D.plan || {}, l = (P.log && P.log[d]) || {}, dr = P.draft && P.draft.date === d ? +P.draft[k] || 0 : 0; return Math.max(+l[k] || 0, dr) }
  // a step without a link still counts what it is named after: deals from the deals list, meetings and calls from the daily log (Sam, 22 Dec 2026)
  var MK = [['', '🔤 By its name'], ['deals', '🤝 Deals closed'], ['win', '🏆 My wins (logged with their form)'], ['meet', '👥 Meetings'], ['q', '📞 Calls'], ['msg', '💬 WhatsApp, SMS & emails'], ['fu', '🔁 Follow-ups done'], ['ref', '🤝 Referrals'], ['own', '✍️ I\'ll type it myself']];
  function mOf(s, i) { if (!s) return ''; if (s.m === 'own') return ''; if (s.m) return s.m; var n = String(s.n || '').toLowerCase(); return /deal|clos|sale/.test(n) ? 'deals' : /meet|viewing|appoint/.test(n) ? 'meet' : /\bcall/.test(n) ? 'q' : /follow/.test(n) ? 'fu' : /referr/.test(n) ? 'ref' : /whats|sms|e-?mail|message|outreach|\bdm\b/.test(n) ? 'msg' : '' }
  function catV(D, d, kind) { var P = D.plan || {}, L = (P.log && P.log[d]) || {}, n = 0;   // messages / referrals: the counters the daily log keeps for them
    (P.cm || []).forEach(function (c) { if (!c.off && window.SUBC && SUBC.kindOfName(c.n) === kind) n += +L[c.id] || 0 }); return n }
  function done(D, g, c, i, a, b) {
    var s = Object.assign({}, c.L[i]), n = 0; s.m = mOf(s, i);
    if (s.m !== 'deals') (g.cl || []).forEach(function (x) { if (x.i === i && x.d >= a && x.d <= b) n += +x.n || 0 });   // deals: only the real ones in the Deals list
    if (s.m === 'deals') n += ((D.plan && D.plan.deals) || []).filter(function (x) { return x.t === 'deal' && x.date >= a && x.date <= b }).length;
    else if (s.m === 'win') n += (((D.plan || {}).wins) || []).filter(function (w) { return w.st === 'win' && w.d >= a && w.d <= b }).length;   // operations, projects, clients… logged with their own form (Sam, 22 Dec 2026)
    else if (s.m === 'fu') n += (((D.crm || {}).tasks) || []).filter(function (t) { var e = String(t.endAt || '').slice(0, 10); return t.st === 'done' && e >= a && e <= b }).length;
    else if (s.m === 'msg' || s.m === 'ref') { var e0 = new Date(a + 'T12:00:00'), e1 = new Date(b + 'T12:00:00'); for (var e = e0; e <= e1; e.setDate(e.getDate() + 1)) n += catV(D, ld(e), s.m) }
    else if (s.m) { var d0 = new Date(a + 'T12:00:00'), d1 = new Date(b + 'T12:00:00'); for (var d = d0; d <= d1; d.setDate(d.getDate() + 1)) n += logV(D, ld(d), s.m) }
    return n;
  }
  function weekStart(d) { var x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x }

  function calc(D, g) {
    var c = chainOf(D, g), now = new Date(), end = due(g), s0 = end.getFullYear() === now.getFullYear() + 1 && (end - now) > 300 * 864e5 ? new Date(end.getFullYear(), 0, 1) : now, days = Math.max(1, Math.round((end - s0) / 864e5)), M = Math.max(Math.round(days / 30.44 * 10) / 10, 1 / 30), Q = M / 3, W = days / 7, WD = Math.max(1, W * (+c.wd || 6));
    var isM = money(g) && !c.nm, got = 0;   // c.nm: a salaried career flow counts milestones even for a money goal
    if (isM && window.GPLAN && GPLAN.track) { try { got = +GPLAN.track(D, g).got || 0 } catch (e) {} }
    else if (!isM) got = +g.got || 0;
    var target = isM ? +g.amt || 0 : c.nm ? +c.L[0].v || 1 : (+g.amt || (c.L[0] && +c.L[0].v) || 0), left = Math.max(0, target - got);
    var rows = [], N = 0, sal = T[c.tpl] && T[c.tpl].sal, wd = +c.wd || 6, up = function (v) { return v >= 1 ? Math.ceil(v - 1e-9) : v }, mo = null, wk = null;
    c.L.forEach(function (s, i) {
      if (i === 0) N = isM ? (sal || c.L.length === 1 ? left : left / Math.max(1, +s.v || 1)) : (c.tpl === 'promo' && !+g.amt ? Math.max(1, +s.v || 1) - got : left);
      else N = N * Math.max(0, +s.v || 0);
      var money1 = isM && (sal || c.L.length === 1) && i === 0;
      // rounded the way people count: whole deals a month drive the meetings; whole meetings a week drive the calls; calls a day = calls a week ÷ working days
      mo = i === 0 ? N / M : up(mo) * Math.max(0, +s.v || 0);
      wk = i === 0 || wk < 1 ? (money1 ? N / W : up(mo) * 12 / 52) : up(wk) * Math.max(0, +s.v || 0);
      var mR = money1 ? mo : up(mo), wR = money1 ? wk : up(wk);
      rows.push({ i: i, n: s.n, tot: N, q: Q >= 1 ? (money1 ? mo * 3 : up(mR * 3)) : null, mo: mR, w: wR, d: money1 ? N / WD : (wR >= 1 ? Math.ceil(wR / wd - 1e-9) : wR / wd), money: money1 });
    });
    // longer goals also get yearly milestones (Sam, 7 Dec 2026): ≤3 yrs → 1 year + whole goal; ≤5 → 1, 2, half-way, whole; longer → 1, 3, 5, whole
    var Y = M / 12, Yr = Math.round(Y * 2) / 2, ms = Y <= 1.25 ? [] : Yr <= 3 ? [1] : Yr <= 5 ? [1, 2].concat(Yr / 2 > 2 ? [Yr / 2] : []) : [1, 3, 5];
    ms = ms.filter(function (n) { return n < Yr - 0.25 }); var LG = ms.map(function (n) { return { k: 'y' + n, n: n, l: n === 1 ? '1 year' : n + ' years' } });
    if (Y > 1.25) LG.push({ k: 'all', n: Y, l: 'Whole goal (' + Yr + ' yrs)' });
    rows.forEach(function (r) { LG.forEach(function (x) { var v = x.k === 'all' ? r.tot : r.tot * x.n / Y; r[x.k] = r.money || x.k === 'all' ? v : Math.ceil(v - 1e-9) /* a share of the whole goal, so milestones always add up to it */ }) });
    var R = { s0: s0, c: c, rows: rows, target: target, got: got, left: left, end: end, days: days, M: M, isM: isM, LG: LG.reverse() };
    if (sal && +c.sal) { var need = left / M, spend = +c.sal - (+c.bills || 0) - need; R.save = { need: need, spend: spend, week: spend / 4.33, day: spend / 30.44, rate: need / Math.max(1, +c.sal - (+c.bills || 0)) } }
    // this period: done and pending for each step at its natural period (top: month, middle: week, last: day)
    var t = td(), ms = t.slice(0, 8) + '01', ws = ld(weekStart(now)), qs = t.slice(0, 5) + ('0' + (Math.floor((+t.slice(5, 7) - 1) / 3) * 3 + 1)).slice(-2) + '-01';
    rows.forEach(function (r, i) {
      var per = rows.length === 1 ? 'mo' : i === 0 ? 'mo' : i === rows.length - 1 ? 'd' : 'w', a = per === 'mo' ? ms : per === 'w' ? ws : t;
      if (c.meter && per === 'w' && r.d >= 2) per = 'd';   // goal meter: anything done 2+ times a day is counted daily
      if (per === 'd' && r.d < 1) per = 'w'; if (per === 'w' && r.w < 1) per = 'mo'; if (per === 'mo' && r.mo < 0.5 && r.q != null) per = 'q'; a = per === 'q' ? qs : per === 'mo' ? ms : per === 'w' ? ws : t; r.per = per; r.need = per === 'q' ? r.q : per === 'mo' ? r.mo : per === 'w' ? r.w : r.d;
      r.done = r.money ? null : done(D, g, c, i, a, t);
    });
    return R;
  }
  function val(r, k) { var v = r[k]; if (v == null) return '—'; if (r.money) return A(v); if (v > 0 && v < 1) { var e = Math.round(1 / v), u = { q: 'quarters', mo: 'months', w: 'weeks', d: 'days' }[k]; return e <= 1 ? '1' : '1 every ' + e + ' ' + u } return cnt(v) }
  var PN = { q: 'this quarter', mo: 'this month', w: 'this week', d: 'today' };

  function html(D, g) {   // shown on the goal card
    var R = calc(D, g), c = R.c, u = function (r) { return esc(String(r.n).toLowerCase()) };
    var h = '<div class="fp-box"><div class="fp-h">📐 My goal flow <small>' + esc(c.lab || (T[c.tpl] || {}).t || 'My own flow') + '</small></div>';
    if (c.auto && !R.isM && !(+g.amt > 0) && !c.nm) return h + '<div class="fp-l" style="margin-top:4px">🧩 Add your numbers to break this down. Tap <b>📐 My flow</b> and say how many of each step it takes: I\'ll turn it into quarter, month, week and day targets.</div></div>';   // no numbers yet: don't show made-up rates
    if (R.isM && R.left) h += '<div class="fp-l">' + A(R.left) + ' to go · ' + A(R.left / R.M) + ' a month</div>';
    var LG = R.LG || [];
    h += '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table class="fp-t"><tr><th></th>' + LG.map(function (x) { return '<th>' + esc(x.l) + '</th>' }).join('') + '<th>Quarter</th><th>Month</th><th>Week</th><th>Day</th></tr>' + R.rows.map(function (r) { return '<tr><td>' + esc(r.n) + '</td>' + LG.map(function (x) { return '<td>' + (r.money ? A(r[x.k]) : cnt(r[x.k])) + '</td>' }).join('') + '<td>' + val(r, 'q') + '</td><td>' + val(r, 'mo') + '</td><td>' + val(r, 'w') + '</td><td>' + val(r, 'd') + '</td></tr>' }).join('') + '</table></div>';
    h += R.rows.filter(function (r) { return !r.money && r.need >= 0.5 }).map(function (r) { var need = Math.max(1, Math.ceil(r.need - 1e-9)), lf = Math.max(0, need - r.done); return '<div class="fp-p">' + (r.per === 'q' ? '🗂️' : r.per === 'mo' ? '📅' : r.per === 'w' ? '🗓️' : '☀️') + ' ' + esc(r.n) + ' ' + PN[r.per] + ': <b>' + f(r.done) + ' of ' + need + '</b> · ' + (lf ? '<b class="fp-pend">' + lf + ' pending</b>' : '✅ done') + '</div>' }).join('');
    if (window.GOALQ && c.qa) { try { h += GOALQ.line(c, R) } catch (e) {} }
    if (R.save) h += '<div class="fp-p">🧾 Spending limit after bills and saving: <b>' + A(R.save.week) + ' a week · ' + A(R.save.day) + ' a day</b>' + (R.save.rate > .5 ? '<br><span class="fp-pend">⚠️ This saving is ' + Math.round(R.save.rate * 100) + '% of what is left after bills. Cut costs, add side income or move the date.</span>' : '') + '</div>';
    h += '</div>';
    return h;
  }
  function css() { if (document.getElementById('fpcss')) return; var s = document.createElement('style'); s.id = 'fpcss';
    s.textContent = '.fp-box{margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(243,196,72,.06);border:1px solid rgba(243,196,72,.25)}.fp-h{font-weight:900;color:#F3DC97}.fp-h small{font-weight:700;color:#AFC0D8;margin-left:6px}.fp-l{font-size:12.5px;color:#AFC0D8;margin-top:2px}.fp-t{width:100%;border-collapse:collapse;margin:6px 0;font-size:12.5px}.fp-t th{color:#AFC0D8;font-weight:700;text-align:right;padding:3px 4px}.fp-t th:first-child{text-align:left}.fp-t td{padding:4px;text-align:right;color:#fff;font-weight:800;border-top:1px solid rgba(255,255,255,.07)}.fp-t td:first-child{text-align:left;color:#F3DC97}.fp-p{font-size:12.5px;margin-top:3px;color:#D6E0F0}.fp-pend{color:#FF9F5A}.fp-row{display:grid;grid-template-columns:1fr 110px 30px;gap:6px;align-items:end;margin-top:6px}.fp-row .lbl{margin:0}.fp-tp{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.fp-tp button{padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:transparent;color:#D6E0F0;font:700 12px Montserrat,system-ui;cursor:pointer}.fp-tp button.on{background:#F3C448;color:#071124;border-color:#F3C448}';
    document.head.appendChild(s) }

  // ask for the parameters: pick a ready-made flow, then put in your own numbers (or write your own steps)
  function edit(D, g, k, cb) {
    css(); var c = clone(chainOf(D, g)), m = document.createElement('div'); m.className = 'ob-wel';
    var draw = function () {
      var t = T[c.tpl] || {}, isM = money(g), scs = [], el0 = m; while (el0) { scs.push([el0, el0.scrollTop]); el0 = el0.parentElement }   // keep the place on screen when a choice redraws the form (Sam, 10 Dec 2026)
      var wy = window.scrollY, fst = m.firstElementChild ? m.firstElementChild.scrollTop : 0, ae = document.activeElement; if (ae && ae.blur && m.contains(ae)) ae.blur();
      m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">📐 My goal flow</h2><p class="sub" style="text-align:center"><b class="notranslate">' + esc(g.text) + '</b><br>Set your own numbers: what one result is worth, and how many of each step make the next one. I break it into quarter, month, week and day.</p>' +
        (window.GOALQ ? '<button type="button" class="btn full" id="fpgq" style="margin:4px 0 10px">🧭 Answer a few questions about my work instead</button>' : '') + (window.LVL ? '<button type="button" class="btn ghost full" id="fplv" style="margin:0 0 10px">🪜 Measure it in levels instead (degree, certificate, promotion)</button>' : '') + '<div class="lbl">Pick the flow closest to how you work</div><div class="fp-tp">' + ORDER.map(function (x) { return '<button type="button" data-fpt="' + x + '" class="' + (x === c.tpl ? 'on' : '') + '">' + T[x].t + '</button>' }).join('') + '</div>' +
        (t.who ? '<p class="sub" style="font-size:12px;margin:0">For: ' + esc(t.who) + '</p>' : '') +
        '<div class="ob-tip" style="margin-top:6px;font-size:12.5px">💡 Example: ' + esc(t.ex || '1 deal = AED 25,000 · 4 meetings = 1 deal · 60 calls = 1 meeting') + '</div>' +
        (t.sal ? '<div class="grid2" style="margin-top:8px"><div><label class="lbl" for="fpsal">My monthly salary (AED)</label><input class="in" id="fpsal" inputmode="numeric" value="' + (+c.sal || '') + '"></div><div><label class="lbl" for="fpbil">Fixed bills a month (rent, loans, school…)</label><input class="in" id="fpbil" inputmode="numeric" value="' + (+c.bills || '') + '"></div></div>' :
        '<div class="lbl" style="margin-top:10px">My steps, from the result down to what I do each day</div>' + c.L.map(function (s, i) {
          return '<div class="fp-row"><div><label class="lbl" for="fpn' + i + '">' + (i === 0 ? 'Result' : 'Step ' + (i + 1)) + '</label><input class="in" id="fpn' + i + '" value="' + esc(s.n) + '"></div><div><label class="lbl" for="fpv' + i + '" style="font-size:10.5px">' + (i === 0 ? (isM ? '1 = AED' : (c.tpl === 'promo' && !+g.amt ? 'How many' : '—')) : 'per 1 above') + '</label><input class="in" id="fpv' + i + '" inputmode="decimal" value="' + (s.v != null ? s.v : '') + '"' + (i === 0 && !isM && !(c.tpl === 'promo' && !+g.amt) ? ' disabled' : '') + '></div>' + (i ? '<button type="button" class="btn ghost sm" data-fpx="' + i + '" title="Remove step">✕</button>' : '<span></span>') + (i || !isM ? '<div style="grid-column:1/-1;margin:-2px 0 6px"><label class="lbl" for="fpm' + i + '" style="font-size:10.5px">What does this step count?</label><select class="sel" id="fpm' + i + '" style="font-size:13px">' + MK.map(function (o) { var g2 = o[0] === '' ? mOf({ n: s.n }) : '', lab = o[0] === '' ? (g2 ? '🔤 By its name: ' + MK.filter(function (z) { return z[0] === g2 })[0][1].replace(/^\S+ /, '') : '❓ Not linked yet: pick one') : o[1]; return '<option value="' + o[0] + '"' + ((s.m || '') === o[0] ? ' selected' : '') + '>' + esc(lab) + '</option>' }).join('') + '</select></div>' : '') + '</div>' + (s.q ? '<div class="sub" style="font-size:11px;margin-top:1px">' + esc(s.q) + '</div>' : '') }).join('') +
          (c.L.length < 5 ? '<button type="button" class="btn ghost sm" id="fpadd" style="margin-top:8px">＋ Add a step</button>' : '')) +
        '<label class="lbl" for="fpwd" style="margin-top:8px">Working days a week</label><select class="sel" id="fpwd">' + [5, 6, 7].map(function (n) { return '<option' + (+c.wd === n ? ' selected' : '') + '>' + n + '</option>' }).join('') + '</select>' +
        '<div id="fppv" style="margin-top:10px"></div><button class="btn full" id="fpok" style="margin-top:12px">Save my flow →</button><div style="text-align:center;margin-top:8px"><a href="#" id="fpc" class="sub" style="color:#9FB2CF">Later</a></div></div>';
      var q = function (s) { return m.querySelector(s) };
      var back = function () { var f1 = m.firstElementChild; if (f1 && fst) f1.scrollTop = fst; scs.forEach(function (x) { if (x[0].scrollTop !== x[1]) x[0].scrollTop = x[1] }); if (window.scrollY !== wy) window.scrollTo(0, wy) }; back(); requestAnimationFrame(back);
      [].forEach.call(m.querySelectorAll('[data-fpt]'), function (b) { b.onclick = function () { read(); var k2 = b.getAttribute('data-fpt'), n = T[k2]; c = { tpl: k2, L: clone(n.L), wd: n.wd, sal: c.sal, bills: c.bills }; if (n.sal && !c.sal) { var S = (D.port && D.port.set) || {}; c.sal = +S.earned || 0 } draw() } });
      [].forEach.call(m.querySelectorAll('[data-fpx]'), function (b) { b.onclick = function () { read(); c.L.splice(+b.getAttribute('data-fpx'), 1); draw() } });
      if (q('#fpadd')) q('#fpadd').onclick = function () { read(); c.L.push({ n: 'Next step', v: 2, q: 'How many of these make 1 of the step above' }); draw() };
      [].forEach.call(m.querySelectorAll('input,select'), function (e) { e.oninput = pv; e.onchange = pv });
      if (q('#fpgq')) q('#fpgq').onclick = function () { m.remove(); GOALQ.start(D, g, k, cb) };
      if (q('#fplv')) q('#fplv').onclick = function () { m.remove(); LVL.start(D, g, k, cb) };
      q('#fpc').onclick = function (e) { e.preventDefault(); m.remove(); if (cb) cb(false) };
      q('#fpok').onclick = function () { read(); delete c.auto; g.chain = c; if (k && k.save) k.save(); m.remove(); if (window.FX && FX.win) FX.win('Your goal flow is set 📐', 'Quarter, month, week and day targets are ready'); if (cb) cb(true) };
      pv();
    };
    var read = function () {
      var q = function (s) { return m.querySelector(s) };
      if (q('#fpsal')) { c.sal = +String(q('#fpsal').value).replace(/[^\d.]/g, '') || 0; c.bills = +String(q('#fpbil').value).replace(/[^\d.]/g, '') || 0 }
      c.L.forEach(function (s, i) { var n = q('#fpn' + i), v = q('#fpv' + i); if (n) s.n = n.value.trim().slice(0, 40) || s.n; if (v && !v.disabled) s.v = +String(v.value).replace(/[^\d.]/g, '') || 0; var mm = q('#fpm' + i); if (mm) { if (mm.value) s.m = mm.value; else delete s.m } });
      if (q('#fpwd')) c.wd = +q('#fpwd').value || 6;
    };
    var pv = function () { read(); var keep = g.chain; g.chain = c; var h = html(D, g); g.chain = keep; m.querySelector('#fppv').innerHTML = h };
    document.body.appendChild(m); draw();
  }

  function log(D, g, k, cb) {   // put in today's numbers (or any day's) for each step
    css(); var c = chainOf(D, g), R = calc(D, g), m = document.createElement('div'); m.className = 'ob-wel';
    var rows = R.rows.filter(function (r) { return !r.money });
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">➕ My numbers</h2><p class="sub" style="text-align:center"><b class="notranslate">' + esc(g.text) + '</b></p><label class="lbl" for="fld">Day</label><input class="in" type="date" id="fld" value="' + td() + '">' +
      rows.map(function (r) { var s = c.L[r.i], sm = mOf(s, r.i); return '<label class="lbl" for="flv' + r.i + '">' + esc(r.n) + (sm ? ' <small class="sub">(' + (sm === 'deals' ? 'opens the Deal closed form' : sm === 'win' ? 'opens its form' : sm === 'fu' ? 'also counts follow-ups you mark done' : 'adds to the day\'s ' + ({ meet: 'meetings', q: 'calls', msg: 'WhatsApp, SMS & emails', ref: 'referrals' }[sm]) + ' in the daily log') + ')</small>' : '') + '</label><input class="in" id="flv' + r.i + '" inputmode="numeric" placeholder="0">' }).join('') +
      '<button class="btn full" id="flok" style="margin-top:12px">Save</button><div style="text-align:center;margin-top:8px"><a href="#" id="flc" class="sub" style="color:#9FB2CF">Cancel</a></div></div>';
    document.body.appendChild(m);
    m.querySelector('#flc').onclick = function (e) { e.preventDefault(); m.remove() };
    m.querySelector('#flok').onclick = function () {
      var d = m.querySelector('#fld').value || td(); g.cl = g.cl || [];
      var P = D.plan = D.plan || {}; P.log = P.log || {}; var openDeal = 0, openWin = 0;
      rows.forEach(function (r) { var n = +String(m.querySelector('#flv' + r.i).value).replace(/[^\d.]/g, '') || 0, mp = mOf(c.L[r.i], r.i); if (!n) return;
        if (mp === 'meet' || mp === 'q') { var key = lkey(D, mp), L = P.log[d] = P.log[d] || {}; L[key] = Math.max(+L[key] || 0, P.draft && P.draft.date === d ? +P.draft[key] || 0 : 0) + n; if (P.draft && P.draft.date === d) P.draft[key] = L[key]; P.sub = P.sub || {}; P.sub[d] = new Date().toISOString() }
        else if ((mp === 'msg' || mp === 'ref') && window.SUBC) { var k3 = SUBC.keyOf(D, mp), L3 = P.log[d] = P.log[d] || {}; L3[k3] = (+L3[k3] || 0) + n; P.sub = P.sub || {}; P.sub[d] = new Date().toISOString() }
        else if (mp === 'win') openWin = 1;
        else if (mp === 'deals') openDeal = 1; else g.cl.push({ d: d, i: r.i, n: n }) });
      if (openWin && window.WINS) { if (k && k.save) k.save(); m.remove(); WINS.open(D, k, { c: c }); return }
      if (openDeal && k && k.go) { if (k.save) k.save(); m.remove(); k.go('plan'); setTimeout(function () { var b = document.querySelector('[data-gn="deal"]'); if (b) { b.click(); var f = document.getElementById('gnf'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }) } }, 350); return }
      if (g.cl.length > 2000) g.cl.splice(0, g.cl.length - 2000);
      if (k && k.save) k.save(); m.remove(); if (cb) cb();
    };
  }


  // every open goal in My goals gets its own board in the Goal flowchart, built from its goal flow (Sam, 7 Dec 2026)
  function board(D, g) {
    if (!window.FLOW || !FLOW.plan) return null;
    var c = chainOf(D, g), R = calc(D, g), dd = Math.max(7, Math.min(90, Math.round((R.end - new Date()) / 864e5))), L = c.L, isM = R.isM, stg = ((g.coach && g.coach.stages) || []).map(function (s) { return s.t }).slice(0, 6);
    var top = R.rows[0], perDay = top ? top.mo / 30.44 : 0;
    var ng = { name: String(g.text).slice(0, 70), pro: 'custom', gid: g.id || 'main', days: dd };
    if (L.length > 1) {
      ng.value = isM ? Math.max(1, Math.round(+L[0].v || 1)) : 1; ng.amt = Math.max(ng.value, Math.round(ng.value * Math.max(1, Math.ceil(perDay * dd))));
      FLOW.plan(ng); var per = 1, cols = [];
      for (var i = 1; i < L.length; i++) { per *= Math.max(1, +L[i].v || 1); cols.push({ l: L[i].n, m: 'ratio', per: Math.round(per), sh: i === 1 ? 'dia' : 'box', u: String(L[i].n).toLowerCase(), t: ['Do {n} ' + String(L[i].n).toLowerCase() + ' this week, about {d} a day'] }) }
      ng.cols = cols.reverse().concat([{ l: L[0].n, m: 'result', sh: 'box', t: stg.length ? stg : [L[0].n] }]);
      var Rn = Math.max(1, Math.round(ng.amt / ng.value)), W = ng.rows.length;   // spread the results evenly over the weeks, named after the result
      ng.rows.forEach(function (r, q) { r.label = String(L[0].n).replace(/s$/i, ''); r.n = Math.floor((q + 1) * Rn / W) - Math.floor(q * Rn / W) });
    } else {
      ng.value = Math.max(1, Math.round(isM ? top.mo : 1)); ng.amt = Math.max(ng.value, Math.round(isM ? top.mo * dd / 30.44 : (top ? top.tot : 1)));
      FLOW.plan(ng); ng.cols = [{ l: isM ? 'Save every week' : 'Weekly steps', m: 'ratio', per: isM ? 4 : 5, sh: 'box', u: isM ? 'savings' : 'steps', t: [isM ? 'Put aside AED ' + Math.round(top.w).toLocaleString('en-US') + ' this week' : 'Do {n} steps this week, about {d} a day'] }, { l: 'Milestones', m: 'result', sh: 'dia', t: stg.length ? stg : ['25%', '50%', '75%', '100%'] }];
    }
    return ng;
  }
  function syncBoards(D, goals) {   // goals: the open goals of My goals; returns how many boards were added
    if (!window.FLOW) return 0; D.flow = D.flow || { goals: [], cur: 0 }; var B = D.flow.goals = D.flow.goals || [], n = 0;
    goals.forEach(function (g) {
      var gid = g.id || 'main', nm = String(g.text || '').trim().toLowerCase(); if (!nm || g.done) return;
      if (B.some(function (b) { return b.gid === gid || String(b.name || '').trim().toLowerCase() === nm.slice(0, 70) })) return;
      try { var ng = board(D, g); if (ng) { B.push(ng); g.flow = 1; n++ } } catch (e) {}
    });
    return n;
  }
  window.FLOWP = { board: board, syncBoards: syncBoards, T: T, pick: pick, chain: chainOf, calc: calc, html: html, edit: edit, log: log, css: css, cnt: cnt, mOf: mOf };
})();
