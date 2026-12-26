/* 🎆 My Year, My Wealth, My Future (Sam, 26 Dec 2026): annual plan + New Year resolutions, per the Annual Life Planner Blueprint.
   Phase 1 here: a plan per year (theme + main objective), 8 life categories with ideas, resolutions with 8 measurement types,
   milestones, check-ins kept as history, statuses (draft → active → completed / paused / cancelled / archived, "at risk" worked out),
   the progress engine with safeguards and a weighted annual score with category scores.
   Everything is saved in the member's own Planner data (D.year); nothing is copied from Money or Portfolio, so nothing is counted twice.
   Later phases: habits & calendar, links to Portfolio / payment plans / rent / Kids' Future Fund, AI coach, vision board, reviews & reports. */
(function () {
  var D, Y, k;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var td = function () { return ymd(new Date()) };
  var dt = function (s) { return new Date(String(s) + 'T12:00:00') };
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var nice = function (s) { if (!s) return ''; var d = dt(s); return isNaN(d) ? esc(s) : d.getDate() + ' ' + MO[d.getMonth()] + ' ' + d.getFullYear() };
  var uid = function () { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
  var num = function (v) { var n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isNaN(n) ? null : n };
  var fmt = function (n) { if (n == null || isNaN(n)) return '–'; return (Math.round(n * 100) / 100).toLocaleString('en-US') };

  var CATS = [
    ['wealth', '💰', 'Wealth & Financial Growth', [['Save every month', 'fin', 'AED', 60000], ['Build my emergency fund', 'fin', 'AED', 30000], ['Grow my net worth', 'inc', 'AED', 0], ['Pay down my debt', 'dec', 'AED', 0], ['Buy an investment property', 'ms', '', 0], ['Earn passive income each month', 'inc', 'AED', 5000]]],
    ['health', '💪', 'Health & Fitness', [['Reach my target weight', 'dec', 'kg', 0], ['Exercise 4 times a week', 'rep', 'sessions', 208], ['Walk 10,000 steps a day', 'rep', 'days', 300], ['Sleep by 11 pm', 'rep', 'nights', 300], ['Yearly health check-up', 'bin', '', 0]]],
    ['family', '👨‍👩‍👧', 'Family & Relationships', [['Family holiday', 'bin', '', 0], ['A weekly family day', 'rep', 'days', 50], ['Save for my children\'s education', 'fin', 'AED', 24000], ['Call my parents every week', 'rep', 'calls', 52]]],
    ['career', '🚀', 'Career & Business', [['Close deals this year', 'rep', 'deals', 48], ['Grow my yearly income', 'inc', 'AED', 0], ['Build my personal brand', 'ms', '', 0], ['Win Employee of the Year', 'bin', '', 0]]],
    ['learn', '🎓', 'Education & Personal Growth', [['Read books', 'rep', 'books', 24], ['Finish a certification', 'ms', '', 0], ['Learn a new skill', 'dur', 'hours', 100], ['Complete my degree stage', 'pct', '%', 100]]],
    ['life', '🌴', 'Lifestyle & Experiences', [['Travel to a new country', 'bin', '', 0], ['Start a hobby', 'dur', 'hours', 50], ['Reward myself', 'bin', '', 0]]],
    ['mind', '🧘', 'Mental Wellbeing & Discipline', [['Morning routine', 'rep', 'days', 300], ['Less screen time', 'dec', 'hours a day', 2], ['Journal every evening', 'rep', 'days', 300], ['Gratitude practice', 'rep', 'days', 300]]],
    ['legacy', '🤝', 'Contribution & Legacy', [['Give to charity', 'fin', 'AED', 5000], ['Mentor someone', 'rep', 'sessions', 12], ['Help my family back home', 'fin', 'AED', 0]]]
  ];
  var CI = {}; CATS.forEach(function (c) { CI[c[0]] = c });
  var MT = [['inc', '📈', 'Grow a number', 'e.g. savings from 20,000 to 50,000', 'set'], ['dec', '📉', 'Bring a number down', 'e.g. debt from 100,000 to 40,000', 'set'],
    ['fin', '💵', 'Money to save or give', 'add what you put aside each time', 'add'], ['rep', '🔁', 'Times done', 'e.g. 4 gym sessions a week = 208 a year', 'add'],
    ['dur', '⏱️', 'Time spent', 'e.g. 100 hours learning', 'add'], ['pct', '％', 'Percentage done', 'e.g. 80% of a research project', 'set'],
    ['bin', '✅', 'Done or not done', 'e.g. buy a property, take a holiday', 'none'], ['ms', '🪜', 'Milestones', 'progress = steps completed', 'none']];
  var MTI = {}; MT.forEach(function (m) { MTI[m[0]] = m });
  var PRI = { h: ['High', 3], m: ['Medium', 2], l: ['Low', 1] };
  // 🔗 auto-tracked resolutions (Sam, 26 Dec 2026): progress comes straight from the Goal Meter's deals, commission and money coming in
  var SRC = { deals: ['🤝', 'Deals closed (Goal Meter)', 'rep', 'deals'], comm: ['💼', 'Commission earned: received + on the way', 'fin', 'AED'], 'in': ['📥', 'My income: money coming in', 'fin', 'AED'],
    eoi: ['✍️', 'EOIs / bookings (deal pipeline)', 'rep', 'EOIs'], meet: ['👥', 'Meetings / viewings (daily log)', 'rep', 'meetings'], calls: ['📞', 'Calls (daily log)', 'rep', 'calls'], msgs: ['💬', 'WhatsApp, SMS & email (daily log)', 'rep', 'messages'] };   // the goal meter's numbers fill resolutions too (Sam, 26 Dec 2026)
  function GL() { var o = []; try { if (D.goal && String(D.goal.text || '').trim()) o.push(['main', D.goal]); (D.goals || []).forEach(function (g) { if (!g.done && g.id) o.push([g.id, g]) }) } catch (e) {} return o }
  function S_(k) { if (SRC[k]) return SRC[k]; if (/^g:/.test(String(k || ''))) { var id = String(k).slice(2), g = GL().filter(function (x) { return x[0] === id })[0]; return g ? ['🎯', 'Goal: ' + String(g[1].text || 'my goal').slice(0, 50), 'pct', '%'] : null } return null }
  function SK() { return Object.keys(SRC).concat(GL().map(function (x) { return 'g:' + x[0] })) }
  function rng(r) { var a = r.sd || (Y.sel + '-01-01'), b = r.td || (Y.sel + '-12-31'); return [a, b] }
  function moneyIn(st, en) {   // same rule as Goals: commission actually received (each part, by date) + monthly income and rent per month passed + one-off income
    var P = D.plan || {}, S = (D.port && D.port.set) || {}, today = td(), to = en < today ? en : today, rec = 0; if (to < st) return 0;
    (P.deals || []).forEach(function (x) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q) { var d = String(q.d || '').slice(0, 10); if (d >= st && d <= to) rec += +q.amt || 0 }) });
    var agent = P.pro === 'realestate' || P.pro === 'sales' || (D.prof || {}).pay === 'comm' || /real ?estate|realtor|broker|propert/i.test(String((D.prof || {}).role || '')), pas = 0;
    try { if (window.PORT && PORT.money) pas = +PORT.money(D).pas || 0 } catch (e) {}
    var mo = (agent ? 0 : +S.earned || 0) + (+S.otherin || 0); if (!mo && !agent) mo = ((D.money && D.money.inc) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0); mo += pas;
    var a = new Date(st + 'T00:00:00'), b = new Date(to + 'T00:00:00'), months = Math.max(0, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0));
    ((D.money && D.money.bonus) || []).forEach(function (x) { var d = String(x.d || '').slice(0, 10); if (d >= st && d <= to) rec += +x.v || 0 });
    return Math.round(rec + mo * months);
  }
  function auto(r) {
    if (!r.src || !S_(r.src)) return null; var R = rng(r), inR = function (d) { d = String(d || '').slice(0, 10); return d >= R[0] && d <= R[1] };
    var LGx = (D.plan && D.plan.log) || {}, sumL = function (key) { return key ? Object.keys(LGx).filter(inR).reduce(function (t, d) { return t + (+(LGx[d] || {})[key] || 0) }, 0) : 0 }, kOf = function (k) { try { return window.SUBC ? SUBC.keyOf(D, k) : k } catch (e) { return k } };
    if (r.src === 'eoi') return ((D.plan && D.plan.deals) || []).filter(function (x) { return x.t === 'eoi' && inR(x.date) }).length + ((D.plan && D.plan.deals) || []).filter(function (x) { return x.t === 'deal' && x.from === 'eoi' && inR(x.date) }).length;
    if (r.src === 'meet') return sumL(kOf('meet'));
    if (r.src === 'calls') return sumL(kOf('call'));
    if (r.src === 'msgs') return Object.keys(LGx).filter(inR).reduce(function (t, d) { var m = ((LGx[d] || {}).sb || {}).msg || {}; return t + (+m.wa || 0) + (+m.sms || 0) + (+m.email || 0) + (+m.camp || 0) }, 0) || sumL(kOf('msg'));
    if (/^g:/.test(r.src)) { var gid = r.src.slice(2), g = GL().filter(function (x) { return x[0] === gid })[0]; if (!g) return 0; g = g[1];   // a goal's progress, in %
      if (+g.amt > 0 && window.GPLAN && GPLAN.track) { var tk = GPLAN.track(D, g) || {}; return Math.min(100, Math.round((+tk.got || 0) / +g.amt * 100)) }
      try { var MS = window.LVL ? LVL.meters(D).filter(function (m) { return m.gid === gid }) : []; if (MS.length) return Math.round(MS.reduce(function (t, m) { return t + Math.min(1, m.v / (m.of || 1)) }, 0) / MS.length * 100) } catch (e) {} return 0 }
    try { if (window.PLAN && PLAN.sync) PLAN.sync(D) } catch (e) {}
    var ds = ((D.plan && D.plan.deals) || []).filter(function (x) { return x.t === 'deal' && inR(x.date) });
    if (r.src === 'deals') return ds.length + ((D.plan && D.plan.pastc) || []).filter(function (x) { return inR(x.cd || x.date) }).length;
    if (r.src === 'comm') return Math.round(ds.reduce(function (t, x) { return t + (+x.comm || 0) }, 0));
    return moneyIn(R[0], R[1]);
  }
  function linkGuess(r) {   // resolutions written before the link existed: deals / commission / income titles link themselves once
    if (r.src !== undefined) return; r.src = '';
    if (r.mt === 'bin' || r.mt === 'ms' || r.mt === 'dec' || r.mt === 'pct' || r.mt === 'dur') return; if (r.mt === 'inc' && +num(r.start) > 0) return;
    var t = String(r.title || '') + ' ' + String(r.unit || '');
    if (/\beoi|booking/i.test(t)) r.src = 'eoi'; else if (/deal/i.test(t)) r.src = 'deals'; else if (/commission/i.test(t)) r.src = 'comm'; else if (/income|earn|money (coming )?in/i.test(t)) r.src = 'in'; else if (/meeting|viewing/i.test(t)) r.src = 'meet'; else if (/\bcalls?\b/i.test(t)) r.src = 'calls';
    if (r.src) { r.mt = S_(r.src)[2]; if (!r.unit) r.unit = S_(r.src)[3] }
  }
  var STT = { draft: '📝 Draft', active: '▶️ Active', paused: '⏸️ Paused', done: '🏆 Completed', cancel: '✖️ Cancelled', arch: '🗄️ Archived' };

  function defYear() { var d = new Date(); return String(d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()) }
  function init(d) {
    Y = d.year = d.year || {}; Y.plans = Y.plans || {}; Y.sel = Y.sel || defYear(); Y.f = Y.f || { cat: '', st: 'live', q: '' };
    if (!Y.plans[Y.sel]) Y.plans[Y.sel] = { theme: '', obj: '', res: [], at: td() };
    Y.plans[Y.sel].res.forEach(linkGuess);
    return Y.plans[Y.sel];
  }
  function plan() { return Y.plans[Y.sel] }
  function save() { k.save() }
  function go() { save(); k.go('year') }

  // ---------- progress engine (blueprint §8) ----------
  function prog(r) {
    var s = num(r.start), t = num(r.target), c = num(r.cur), p = 0, av = auto(r); if (av != null) { c = av; if (r.mt === 'inc') s = 0 } if (/^g:/.test(String(r.src || '')) && !t) t = 100;   // a goal's % fills a resolution to 100%
    if (r.st === 'done') return { p: 100, over: 0 };
    if (r.mt === 'bin') p = 0;
    else if (r.mt === 'ms') { var M = r.ms || [], tw = M.reduce(function (a, m) { return a + (+m.w || 1) }, 0), dw = M.filter(function (m) { return m.done }).reduce(function (a, m) { return a + (+m.w || 1) }, 0); p = tw ? dw / tw * 100 : 0 }
    else if (r.mt === 'inc') { if (t == null) p = 0; else { s = s || 0; c = c == null ? s : c; p = t === s ? (c >= t ? 100 : 0) : t > s ? (c - s) / (t - s) * 100 : 0 } }
    else if (r.mt === 'dec') { if (t == null || s == null) p = 0; else { c = c == null ? s : c; p = s === t ? (c <= t ? 100 : 0) : s > t ? (s - c) / (s - t) * 100 : 0 } }
    else { if (!t || t <= 0) p = 0; else p = (c || 0) / t * 100 }   // pct, fin, rep, dur
    if (!isFinite(p) || isNaN(p)) p = 0;
    var over = p > 100 ? p - 100 : 0;
    return { p: Math.max(0, Math.min(100, p)), over: over };
  }
  var LIVE = { active: 1, done: 1 };
  function risk(r) {
    if (r.st !== 'active' || !r.td) return false;
    var a = dt(r.sd || plan().at || (Y.sel + '-01-01')), b = dt(r.td), n = new Date(), tot = b - a; if (!(tot > 0)) return false;
    var el = Math.max(0, Math.min(1, (n - a) / tot)); if (el < 0.25) return false;
    return prog(r).p + 25 < el * 100;
  }
  function wt(r) { return +r.w > 0 ? +r.w : (PRI[r.pri] || PRI.m)[1] }
  function score(L) {
    var inc = L.filter(function (r) { return LIVE[r.st] }), sw = inc.reduce(function (a, r) { return a + wt(r) }, 0);
    return sw ? inc.reduce(function (a, r) { return a + prog(r).p * wt(r) }, 0) / sw : 0;
  }

  // ---------- styles ----------
  function css() {
    if (document.getElementById('mycss')) return; var s = document.createElement('style'); s.id = 'mycss';
    s.textContent = '.my-k{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.my-k>div{background:rgba(255,255,255,.05);border:1px solid rgba(212,175,55,.25);border-radius:12px;padding:8px 4px;text-align:center}.my-k b{display:block;font-size:20px;color:#ffd23f}.my-k small{font-size:11px;opacity:.85}' +
      '.my-bar{height:10px;border-radius:10px;background:rgba(255,255,255,.12);overflow:hidden}.my-bar i{display:block;height:100%;background:linear-gradient(90deg,#3ce6d2,#ffd23f);border-radius:10px}' +
      '.my-r{padding:12px 0;border-top:1px dashed rgba(212,175,55,.25)}.my-rt{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.my-rt b{font-size:15.5px}.my-tag{display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:10px;margin:4px 4px 0 0;background:rgba(255,255,255,.08)}.my-risk{background:rgba(232,131,107,.2);color:#ffb3a0}.my-ok{background:rgba(47,196,168,.18);color:#5BE3C8}' +
      '.my-cats{display:grid;grid-template-columns:1fr 1fr;gap:8px}.my-cats button{display:flex;gap:8px;align-items:center;text-align:left;padding:10px;border-radius:14px;border:1px solid rgba(212,175,55,.35);background:rgba(255,255,255,.04);color:inherit;font:700 13px Montserrat,system-ui,sans-serif;cursor:pointer}.my-cats button.on{border-color:#ffd23f;box-shadow:0 0 0 1px #ffd23f}.my-cats span{font-size:20px}' +
      '.my-chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.my-chips button{border:1px solid rgba(212,175,55,.4);background:rgba(255,255,255,.05);color:inherit;border-radius:999px;padding:6px 12px;font:700 12.5px Montserrat,system-ui,sans-serif;cursor:pointer}.my-chips button.on{background:linear-gradient(135deg,#F3DC97,#ffd23f);color:#08142a}' +
      '.my-ms{display:flex;gap:8px;align-items:center;padding:5px 0;font-size:13.5px}.my-ms input{width:18px;height:18px}.my-ov{position:fixed;inset:0;z-index:9999;background:rgba(5,10,25,.6);display:flex;align-items:flex-start;justify-content:center;padding:18px;overflow:auto}.my-ov>.card{max-width:520px;width:100%;margin:auto 0}' +
      '.my-ov .row>div{min-width:0}.my-ov input[type=date]{width:100%;min-width:0;box-sizing:border-box}.mymeter{grid-column:1/-1;margin:0 0 12px}@media (max-width:999px){.wrap>.mymeter{margin:0 0 12px;padding:14px 16px!important}html body .wrap>.mymeter .h2.mm-t{font-size:18px!important;line-height:1.25!important;white-space:normal!important}html body .wrap>.mymeter .my-bar{height:12px!important}}.my-cb{display:flex;justify-content:space-between;font-size:12.5px;margin:6px 0 3px}';
    document.head.appendChild(s);
  }

  // ---------- home card (Home, next to My goal dial) ----------
  function homeCard(d, kit) {
    k = kit; D = d; var P = init(d), L = P.res.filter(function (r) { return r.st !== 'arch' }), live = L.filter(function (r) { return LIVE[r.st] }), sc = Math.round(score(P.res));
    var c = kit.card('<div class="h2">🎆 My Year ' + esc(Y.sel) + '</div><p class="sub">' + (P.theme ? '✨ ' + esc(P.theme) + ' · ' : '') + (L.length ? live.length + ' resolution' + (live.length === 1 ? '' : 's') + ' on the go · ' + sc + '% of the year\'s plan done' : 'Your New Year resolutions: pick a theme, set your goals and track them all year.') + '</p>' +
      '<div class="my-bar" style="margin:8px 0"><i style="width:' + sc + '%"></i></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-myadd>➕ Add resolution</button><button class="btn ghost sm" data-myopen>Open my year ›</button></div>');
    c.id = 'myyearc'; c.setAttribute('data-art', 'year ' + sc);
    c.querySelector('[data-myadd]').onclick = function () { wizard(null) };
    c.querySelector('[data-myopen]').onclick = function () { window.__navTop = 1; k.go('year') };
    return c;
  }

  // ---------- the page ----------
  function render(d, kit) {
    D = d; k = kit; css(); var P = init(d), L = P.res;
    // 1. dashboard
    var yrs = Object.keys(Y.plans).concat([String(+defYear() - 1), defYear(), String(+defYear() + 1)]).filter(function (v, i, a) { return a.indexOf(v) === i }).sort();
    var live = L.filter(function (r) { return LIVE[r.st] }), sc = Math.round(score(L)), cnt = function (st) { return L.filter(function (r) { return r.st === st }).length };
    var atRisk = L.filter(risk);
    var dash = kit.card('<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div class="h2" style="margin:0">🎆 My Year, My Wealth, My Future</div><select class="sel" id="myyr" style="width:auto">' + yrs.map(function (y) { return '<option' + (y === Y.sel ? ' selected' : '') + '>' + y + '</option>' }).join('') + '</select></div>' +
      '<p class="sub">Dream with purpose. Plan with clarity. Do the work. Measure your progress.</p>' +
      '<label class="lbl" for="mythm">My theme for ' + esc(Y.sel) + '</label><input class="in" id="mythm" maxlength="60" value="' + esc(P.theme) + '" placeholder="e.g. The year I build my freedom">' +
      '<label class="lbl" for="myobj">My main objective</label><input class="in" id="myobj" maxlength="100" value="' + esc(P.obj) + '" placeholder="e.g. Buy my third property">' +
      '<div class="my-k"><div><b>' + live.length + '</b><small>on the go</small></div><div><b>' + cnt('done') + '</b><small>completed</small></div><div><b>' + (cnt('paused') + cnt('draft')) + '</b><small>paused / draft</small></div><div><b>' + atRisk.length + '</b><small>at risk</small></div></div>' +
      '<div class="my-cb"><b>Year plan done (weighted)</b><b>' + sc + '%</b></div><div class="my-bar"><i style="width:' + sc + '%"></i></div>' +
      '<p class="sub" style="font-size:11.5px;margin-top:6px">Each active or completed resolution counts by its weight (High 3, Medium 2, Low 1). Paused, draft, cancelled and archived ones are left out. This is a planning number, not a measure of you.</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="myadd">➕ Add resolution</button></div>');
    dash.querySelector('#myyr').onchange = function () { Y.sel = this.value; init(D); go() };
    dash.querySelector('#mythm').onchange = function () { P.theme = this.value.trim().slice(0, 60); save() };
    dash.querySelector('#myobj').onchange = function () { P.obj = this.value.trim().slice(0, 100); save() };
    dash.querySelector('#myadd').onclick = function () { wizard(null) };

    // 2. priority goals + upcoming milestones
    if (live.length) {
      var pri = live.filter(function (r) { return r.st === 'active' }).sort(function (a, b) { return wt(b) - wt(a) || prog(a).p - prog(b).p }).slice(0, 5);
      var up = []; L.forEach(function (r) { if (r.st !== 'active') return; (r.ms || []).forEach(function (m) { if (!m.done && m.due) up.push([m.due, m.t, r.title]) }); if (r.td) up.push([r.td, 'Deadline', r.title]) });
      up.sort(function (a, b) { return a[0] < b[0] ? -1 : 1 }); up = up.filter(function (x) { return x[0] >= td() }).slice(0, 5);
      kit.card('<div class="h2">⭐ Priority goals</div>' + (pri.length ? pri.map(function (r) { var p = prog(r).p; return '<div class="my-cb"><span>' + CI[r.cat][1] + ' ' + esc(r.title) + '</span><b>' + Math.round(p) + '%</b></div><div class="my-bar"><i style="width:' + p + '%"></i></div>' }).join('') : '<p class="sub">Activate a resolution to see it here.</p>') +
        '<div class="lbl" style="margin-top:12px">📅 Coming up</div>' + (up.length ? up.map(function (x) { return '<div class="li"><span class="tx"><b>' + nice(x[0]) + '</b> · ' + esc(x[1]) + ' <small class="sub">(' + esc(x[2]) + ')</small></span></div>' }).join('') : '<p class="sub">No dates yet. Add milestones with due dates to your resolutions.</p>'));
      // 3. category scores
      kit.card('<div class="h2">🧭 My 8 life areas</div>' + CATS.map(function (c) { var cl = L.filter(function (r) { return r.cat === c[0] }); if (!cl.length) return ''; var s = Math.round(score(cl)); return '<div class="my-cb"><span>' + c[1] + ' ' + c[2] + ' <small class="sub">(' + cl.length + ')</small></span><b>' + s + '%</b></div><div class="my-bar"><i style="width:' + s + '%"></i></div>' }).join('') +
        '<p class="sub" style="font-size:12px;margin-top:8px">Areas with no resolution yet are hidden. A good year usually touches 3 to 5 of them.</p>');
    }

    // 4. my resolutions
    var f = Y.f, LL = L.filter(function (r) { if (f.cat && r.cat !== f.cat) return false; if (f.st === 'live' && !(r.st === 'active' || r.st === 'draft' || r.st === 'paused')) return false; if (f.st === 'done' && r.st !== 'done') return false; if (f.st === 'old' && !(r.st === 'cancel' || r.st === 'arch')) return false; if (f.q && (r.title + ' ' + (r.why || '')).toLowerCase().indexOf(f.q.toLowerCase()) < 0) return false; return true });
    var rc = kit.card('<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">🎯 My resolutions</div><button class="btn sm" data-myadd2>➕ Add</button></div>' +
      '<div class="my-chips">' + [['live', 'Active'], ['done', 'Completed'], ['old', 'Cancelled / archived'], ['all', 'All']].map(function (x) { return '<button data-myst="' + x[0] + '" class="' + (f.st === x[0] ? 'on' : '') + '">' + x[1] + '</button>' }).join('') + '</div>' +
      '<div class="row" style="gap:6px"><select class="sel" id="myfc" style="flex:1"><option value="">All 8 areas</option>' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + (f.cat === c[0] ? ' selected' : '') + '>' + c[1] + ' ' + c[2] + '</option>' }).join('') + '</select><input class="in" id="myq" placeholder="🔎 Search" value="' + esc(f.q) + '" style="flex:1"></div>' +
      (LL.length ? LL.map(resHTML).join('') : '<p class="sub" style="margin-top:10px">' + (L.length ? 'Nothing here with these filters.' : 'No resolutions yet for ' + esc(Y.sel) + '. Tap ➕ Add and start with the one that matters most.') + '</p>'));
    rc.querySelector('[data-myadd2]').onclick = function () { wizard(null) };
    [].forEach.call(rc.querySelectorAll('[data-myst]'), function (b) { b.onclick = function () { f.st = b.getAttribute('data-myst'); go() } });
    rc.querySelector('#myfc').onchange = function () { f.cat = this.value; go() };
    rc.querySelector('#myq').onchange = function () { f.q = this.value.trim(); go() };
    wireRes(rc);
  }

  function resHTML(r) {
    var p = prog(r), m = MTI[r.mt] || MT[0], c = CI[r.cat] || CATS[0], nx = (r.ms || []).filter(function (x) { return !x.done })[0];
    var av = auto(r); if (av != null) return resHTMLa(r, p, av, c);
    var pos = r.mt === 'bin' || r.mt === 'ms' ? '' : '<small class="sub" style="display:block">' + (r.mt === 'inc' || r.mt === 'dec' ? 'Start ' + fmt(num(r.start)) + ' → now ' + fmt(num(r.cur) == null ? num(r.start) : num(r.cur)) + ' → target ' + fmt(num(r.target)) : 'Done so far ' + fmt(num(r.cur) || 0) + ' of ' + fmt(num(r.target))) + (r.unit ? ' ' + esc(r.unit) : '') + (p.over ? ' · 🎉 ' + Math.round(p.over) + '% over target' : '') + '</small>';
    return '<div class="my-r" data-rid="' + r.id + '"><div class="my-rt"><b>' + c[1] + ' ' + esc(r.title) + '</b><b style="color:#ffd23f">' + Math.round(p.p) + '%</b></div>' +
      '<div class="my-bar" style="margin:6px 0"><i style="width:' + p.p + '%"></i></div>' + pos +
      '<span class="my-tag">' + STT[r.st] + '</span><span class="my-tag">' + (PRI[r.pri] || PRI.m)[0] + ' priority</span>' + (r.td ? '<span class="my-tag">🗓️ ' + nice(r.td) + '</span>' : '') + (risk(r) ? '<span class="my-tag my-risk">⚠️ At risk</span>' : '') + (nx ? '<span class="my-tag">Next: ' + esc(nx.t) + '</span>' : '') +
      (r.why ? '<p class="sub" style="font-size:12.5px;margin:6px 0 0">💛 ' + esc(r.why) + '</p>' : '') +
      ((r.ms || []).length ? '<div style="margin-top:6px">' + r.ms.map(function (x, i) { return '<label class="my-ms"><input type="checkbox" data-msd="' + r.id + '|' + i + '"' + (x.done ? ' checked' : '') + (r.st === 'active' || r.st === 'draft' ? '' : ' disabled') + '><span style="flex:1' + (x.done ? ';text-decoration:line-through;opacity:.7' : '') + '">' + esc(x.t) + (x.due ? ' <small class="sub">· ' + nice(x.due) + '</small>' : '') + '</span></label>' }).join('') + '</div>' : '') +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">' + actBtns(r) + '</div></div>';
  }
  function resHTMLa(r, p, av, c) {
    var S0 = S_(r.src);
    return '<div class="my-r" data-rid="' + r.id + '"><div class="my-rt"><b>' + c[1] + ' ' + esc(r.title) + '</b><b style="color:#ffd23f">' + Math.round(p.p) + '%</b></div>' +
      '<div class="my-bar" style="margin:6px 0"><i style="width:' + p.p + '%"></i></div><small class="sub" style="display:block">' + S0[0] + ' ' + fmt(av) + (r.unit ? ' ' + esc(r.unit) : '') + ' of ' + fmt(num(r.target)) + (p.over ? ' · 🎉 ' + Math.round(p.over) + '% over target' : '') + '</small>' +
      '<span class="my-tag my-ok">🔗 Auto: ' + esc(S0[1]) + '</span><span class="my-tag">' + STT[r.st] + '</span><span class="my-tag">' + (PRI[r.pri] || PRI.m)[0] + ' priority</span>' + (r.td ? '<span class="my-tag">🗓️ ' + nice(r.td) + '</span>' : '') + (risk(r) ? '<span class="my-tag my-risk">⚠️ At risk</span>' : '') +
      (r.why ? '<p class="sub" style="font-size:12.5px;margin:6px 0 0">💛 ' + esc(r.why) + '</p>' : '') +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">' + actBtns(r).replace(/<button[^>]*data-ra="ck\|[^"]*"[^>]*>[^<]*<\/button>/, '') + '</div></div>';
  }
  function actBtns(r) {
    var B = [];
    if (r.st === 'draft') B.push(['act', '▶️ Activate']);
    if (r.st === 'active') { if (r.mt === 'bin') B.push(['fin', '🏆 Mark done']); else if (r.mt !== 'ms') B.push(['ck', (MTI[r.mt][4] === 'add' ? '➕ Log progress' : '✏️ Update number')]); B.push(['ms', '🪜 Add milestone']); B.push(['pause', '⏸️ Pause']) }
    if (r.st === 'paused') B.push(['act', '▶️ Resume']);
    if (r.st === 'active' && r.mt !== 'bin') B.push(['fin', '🏆 Completed']);
    B.push(['ed', '✏️ Edit']);
    if (r.st === 'done' || r.st === 'cancel') B.push(['arch', '🗄️ Archive']);
    if (r.st === 'active' || r.st === 'paused' || r.st === 'draft') B.push(['cancel', '✖️ Stop']);
    if (r.st === 'arch') B.push(['act', '↩️ Bring back']);
    if ((r.ck || []).length) B.push(['hist', '🕘 History']);
    return B.map(function (b) { return '<button class="btn ' + (b[0] === 'ck' || b[0] === 'act' || b[0] === 'fin' ? '' : 'ghost ') + 'sm" data-ra="' + b[0] + '|' + r.id + '">' + b[1] + '</button>' }).join('');
  }
  function find(id) { return plan().res.filter(function (r) { return r.id === id })[0] }
  function wireRes(c) {
    [].forEach.call(c.querySelectorAll('[data-msd]'), function (x) { x.onchange = function () { var a = x.getAttribute('data-msd').split('|'), r = find(a[0]); if (!r) return; var m = r.ms[+a[1]]; m.done = x.checked ? td() : 0; if (r.st === 'draft') r.st = 'active'; go() } });
    [].forEach.call(c.querySelectorAll('[data-ra]'), function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-ra').split('|'), r = find(a[1]); if (!r) return;
        if (a[0] === 'act') { r.st = 'active'; go() }
        else if (a[0] === 'pause') { var w = prompt('Pause "' + r.title + '". Reason (optional):', ''); if (w == null) return; r.st = 'paused'; r.pz = { at: td(), why: String(w).slice(0, 80) }; go() }
        else if (a[0] === 'cancel') { if (!confirm('Stop working on "' + r.title + '"? It stays in your history.')) return; r.st = 'cancel'; go() }
        else if (a[0] === 'arch') { r.st = 'arch'; go() }
        else if (a[0] === 'fin') { if (!confirm('Mark "' + r.title + '" as completed? 🏆')) return; r.st = 'done'; r.doneAt = td(); go(); try { if (window.FX && FX.win) FX.win('Resolution completed! 🏆', r.title) } catch (e) {} }
        else if (a[0] === 'ed') wizard(r);
        else if (a[0] === 'ms') msAdd(r);
        else if (a[0] === 'ck') checkin(r);
        else if (a[0] === 'hist') hist(r);
      };
    });
  }

  // ---------- pop-ups ----------
  function modal(html) {
    var m = document.createElement('div'); m.className = 'my-ov'; m.innerHTML = '<div class="card" style="text-align:left">' + html + '</div>'; document.body.appendChild(m);
    m.onclick = function (e) { if (e.target === m) m.remove() };
    var x = m.querySelector('[data-myx]'); if (x) x.onclick = function () { m.remove() };
    return m;
  }
  function checkin(r) {
    var add = MTI[r.mt][4] === 'add';
    var m = modal('<div class="h2">' + (add ? '➕ Log progress' : '✏️ Update my number') + '</div><p class="sub">' + esc(r.title) + '</p>' +
      '<label class="lbl" for="myv">' + (add ? 'How much did you add?' : 'Where are you now?') + (r.unit ? ' (' + esc(r.unit) + ')' : '') + '</label><input class="in" id="myv" inputmode="decimal" placeholder="' + (add ? 'e.g. 1' : fmt(num(r.cur) == null ? num(r.start) : num(r.cur))) + '">' +
      '<label class="lbl" for="myn">Note (optional)</label><input class="in" id="myn" maxlength="120">' +
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="myok" style="flex:1">Save</button><button class="btn ghost" data-myx style="flex:1">Cancel</button></div>');
    m.querySelector('#myok').onclick = function () {
      var v = num(m.querySelector('#myv').value); if (v == null) { alert('Type a number.'); return }
      if (r.mt === 'pct' && (v < 0 || v > 1000)) { alert('Type a percentage.'); return }
      r.ck = r.ck || []; r.ck.push({ v: v, add: add ? 1 : 0, n: m.querySelector('#myn').value.trim().slice(0, 120), at: new Date().toISOString() });
      r.cur = add ? (num(r.cur) || 0) + v : v; m.remove(); go();
    };
  }
  function hist(r) {
    var m = modal('<div class="h2">🕘 History</div><p class="sub">' + esc(r.title) + '</p>' + (r.ck || []).slice().reverse().map(function (x) { return '<div class="li"><span class="tx"><b>' + (x.add ? '+' : '= ') + fmt(x.v) + (r.unit ? ' ' + esc(r.unit) : '') + '</b> · ' + nice(String(x.at).slice(0, 10)) + (x.n ? '<br><small class="sub">' + esc(x.n) + '</small>' : '') + '</span></div>' }).join('') +
      '<button class="btn ghost full" data-myx style="margin-top:10px">Close</button>');
  }
  function msAdd(r) {
    var m = modal('<div class="h2">🪜 Add a milestone</div><p class="sub">' + esc(r.title) + '</p><label class="lbl" for="mymt">Milestone</label><input class="in" id="mymt" maxlength="80" placeholder="e.g. Shortlist 3 projects">' +
      '<div class="row" style="gap:6px"><div style="flex:1"><label class="lbl" for="mymd">Due date</label><input class="in" id="mymd" type="date"></div><div style="flex:1"><label class="lbl" for="mymw">Weight</label><select class="sel" id="mymw"><option value="1">Normal</option><option value="2">Big step ×2</option><option value="3">Major ×3</option></select></div></div>' +
      '<div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="myok" style="flex:1">Add</button><button class="btn ghost" data-myx style="flex:1">Cancel</button></div>');
    m.querySelector('#myok').onclick = function () { var t = m.querySelector('#mymt').value.trim(); if (!t) { alert('Name the milestone.'); return } r.ms = r.ms || []; r.ms.push({ t: t.slice(0, 80), due: m.querySelector('#mymd').value || '', w: +m.querySelector('#mymw').value || 1, done: 0 }); r.ms.sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1 }); m.remove(); go() };
  }

  // ---------- goal creation wizard (blueprint §4.2) ----------
  function wizard(ed) {
    css(); init(D);
    var r = ed ? JSON.parse(JSON.stringify(ed)) : { id: uid(), src: '', cat: '', title: '', why: '', mt: 'inc', start: '', target: '', cur: '', unit: '', sd: td() > Y.sel + '-01-01' ? td() : Y.sel + '-01-01', td: Y.sel + '-12-31', pri: 'm', w: '', st: 'active', ms: [], ck: [] };
    var step = ed ? 2 : 1, m = document.createElement('div'); m.className = 'my-ov'; document.body.appendChild(m);
    m.onclick = function (e) { if (e.target === m) m.remove() };
    var draw = function () {
      var h = '<div class="card" style="text-align:left"><div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">' + (ed ? '✏️ Edit resolution' : '🎆 New resolution · ' + esc(Y.sel)) + '</div><button class="btn ghost sm" data-wx>✕</button></div><p class="sub">Step ' + step + ' of 4</p>';
      if (step === 1) {
        h += '<div class="lbl">1. Pick a life area</div><div class="my-cats">' + CATS.map(function (c) { return '<button data-wc="' + c[0] + '" class="' + (r.cat === c[0] ? 'on' : '') + '"><span>' + c[1] + '</span>' + c[2] + '</button>' }).join('') + '</div>';
      } else if (step === 2) {
        var c = CI[r.cat] || CATS[0];
        h += '<div class="lbl">2. ' + c[1] + ' ' + c[2] + ': your resolution</div>' + (ed ? '' : '<div class="my-chips">' + c[3].map(function (x, i) { return '<button data-wi="' + i + '">' + esc(x[0]) + '</button>' }).join('') + '</div><p class="sub" style="font-size:12px">Tap an idea or write your own.</p>') +
          '<label class="lbl" for="wt">Title</label><input class="in" id="wt" maxlength="80" value="' + esc(r.title) + '" placeholder="What do you want this year?">' +
          '<label class="lbl" for="ww">Why it matters to me</label><input class="in" id="ww" maxlength="140" value="' + esc(r.why) + '" placeholder="e.g. So my family feels safe">';
      } else if (step === 3) {
        h += '<div class="lbl">3. How will you measure it?</div><label class="lbl" for="wsrc">🔗 Track it automatically</label><select class="sel" id="wsrc"><option value="">No, I log it myself</option>' + SK().map(function (x) { return '<option value="' + x + '"' + (r.src === x ? ' selected' : '') + '>' + S_(x)[0] + ' ' + esc(S_(x)[1]) + '</option>' }).join('') + '</select>' + (r.src ? '<p class="sub" style="font-size:12px;margin:4px 0 0">Progress fills by itself from your Goal Meter and Money between the start and target dates. Just set the target.</p>' : '') + '<label class="lbl" for="wm">Measured as</label><select class="sel" id="wm"' + (r.src ? ' disabled' : '') + '>' + MT.map(function (x) { return '<option value="' + x[0] + '"' + (r.mt === x[0] ? ' selected' : '') + '>' + x[1] + ' ' + x[2] + '</option>' }).join('') + '</select><p class="sub" id="wmh" style="font-size:12px;margin:4px 0 0">' + esc(MTI[r.mt][3]) + '</p>' +
          '<div id="wnum"' + (r.mt === 'bin' || r.mt === 'ms' ? ' style="display:none"' : '') + '><div class="row" style="gap:6px"><div id="wsc" style="flex:1' + (r.mt === 'inc' || r.mt === 'dec' ? '' : ';display:none') + '"><label class="lbl" for="ws">Starting value</label><input class="in" id="ws" inputmode="decimal" value="' + esc(r.start) + '"></div><div style="flex:1"><label class="lbl" for="wg">Target</label><input class="in" id="wg" inputmode="decimal" value="' + esc(r.target) + '"></div></div>' +
          '<label class="lbl" for="wu">Unit</label><input class="in" id="wu" maxlength="20" value="' + esc(r.unit) + '" placeholder="AED, kg, books, sessions…"></div>' +
          '<div class="row" style="gap:6px"><div style="flex:1"><label class="lbl" for="wsd">Start</label><input class="in" id="wsd" type="date" value="' + esc(r.sd) + '"></div><div style="flex:1"><label class="lbl" for="wtd">Target date</label><input class="in" id="wtd" type="date" value="' + esc(r.td) + '"></div></div>';
      } else {
        h += '<div class="lbl">4. Priority and review</div><div class="my-chips">' + Object.keys(PRI).map(function (p) { return '<button data-wp="' + p + '" class="' + (r.pri === p ? 'on' : '') + '">' + PRI[p][0] + '</button>' }).join('') + '</div>' +
          '<div class="li" style="flex-direction:column;align-items:stretch;gap:4px;margin-top:8px"><b>' + (CI[r.cat] || CATS[0])[1] + ' ' + esc(r.title) + '</b><small class="sub">' + MTI[r.mt][1] + ' ' + MTI[r.mt][2] + (r.mt === 'bin' || r.mt === 'ms' ? '' : ' · ' + (r.mt === 'inc' || r.mt === 'dec' ? fmt(num(r.start)) + ' → ' : '') + fmt(num(r.target)) + ' ' + esc(r.unit)) + ' · by ' + nice(r.td) + '</small>' + (r.why ? '<small class="sub">💛 ' + esc(r.why) + '</small>' : '') + '</div>' +
          (r.mt === 'ms' ? '<p class="sub" style="font-size:12px">Add your milestones from the resolution after saving.</p>' : '') +
          '<div class="row" style="gap:8px;margin-top:12px">' + (ed ? '<button class="btn" data-ws="keep" style="flex:1">💾 Save</button>' : '<button class="btn" data-ws="active" style="flex:1">▶️ Save & start</button><button class="btn ghost" data-ws="draft" style="flex:1">📝 Save as draft</button>') + '</div>';
      }
      h += '<div class="row" style="gap:8px;margin-top:12px">' + (step > 1 && !(ed && step === 2) ? '<button class="btn ghost" data-wb style="flex:1">‹ Back</button>' : '') + (step < 4 && step > 1 ? '<button class="btn" data-wn style="flex:1">Next ›</button>' : '') + '</div></div>';
      m.innerHTML = h;
      m.querySelector('[data-wx]').onclick = function () { m.remove() };
      var bk = m.querySelector('[data-wb]'); if (bk) bk.onclick = function () { keep(); step--; draw() };
      var nx = m.querySelector('[data-wn]'); if (nx) nx.onclick = function () { keep(); var e = check(); if (e) { alert(e); return } step++; draw() };
      [].forEach.call(m.querySelectorAll('[data-wc]'), function (b) { b.onclick = function () { r.cat = b.getAttribute('data-wc'); step = 2; draw() } });
      [].forEach.call(m.querySelectorAll('[data-wi]'), function (b) { b.onclick = function () { var x = CI[r.cat][3][+b.getAttribute('data-wi')]; r.title = x[0]; r.mt = x[1]; r.unit = x[2]; if (x[3]) r.target = x[3]; r.src = /deal/i.test(x[0]) ? 'deals' : /income/i.test(x[0]) && x[1] !== 'dec' ? 'in' : ''; if (r.src) { r.mt = S_(r.src)[2]; r.unit = S_(r.src)[3] } draw() } });
      [].forEach.call(m.querySelectorAll('[data-wp]'), function (b) { b.onclick = function () { r.pri = b.getAttribute('data-wp'); draw() } });
      var wm = m.querySelector('#wm'); if (wm) wm.onchange = function () { keep(); r.mt = wm.value; draw() };
      var wsr = m.querySelector('#wsrc'); if (wsr) wsr.onchange = function () { keep(); r.src = wsr.value; if (r.src) { r.mt = S_(r.src)[2]; r.unit = S_(r.src)[3]; r.start = '' } draw() };
      [].forEach.call(m.querySelectorAll('[data-ws]'), function (b) {
        b.onclick = function () {
          var how = b.getAttribute('data-ws'), P = plan();
          if (how !== 'keep') r.st = how;
          if (r.mt === 'inc' || r.mt === 'dec') { if (r.cur === '' || r.cur == null) r.cur = r.start }
          if (ed) { var i = P.res.indexOf(ed); if (i >= 0) P.res[i] = r } else P.res.push(r);
          m.remove(); go();
        };
      });
    };
    var keep = function () { var g = function (id) { var e = m.querySelector('#' + id); return e ? e.value : null }; if (g('wt') != null) { r.title = g('wt').trim().slice(0, 80); r.why = g('ww').trim().slice(0, 140) } if (g('wm') != null) { r.mt = g('wm'); r.start = g('ws'); r.target = g('wg'); r.unit = (g('wu') || '').trim().slice(0, 20); r.sd = g('wsd') || ''; r.td = g('wtd') || '' } };
    var check = function () {
      if (step === 2 && !r.title) return 'Give your resolution a title.';
      if (step === 3) {
        if (r.sd && r.td && r.td < r.sd) return 'The target date is before the start.';
        if (r.mt === 'bin' || r.mt === 'ms') return '';
        var s = num(r.start), t = num(r.target);
        if (t == null) return 'Type the target number.';
        if (!r.src && r.mt === 'inc' && s != null && t <= s) return 'For "Grow a number" the target must be bigger than the start.';
        if (r.mt === 'dec' && (s == null || t >= s)) return 'For "Bring a number down" type a start that is bigger than the target.';
        if (r.mt !== 'inc' && r.mt !== 'dec' && t <= 0) return 'The target must be more than 0.';
      }
      return '';
    };
    draw();
  }

  // 🎆 the full-width meter under the greeting on Home (Sam, 26 Dec 2026)
  function meter(d, kit) {
    D = d; k = kit; css(); var P = init(d), L = P.res, live = L.filter(function (r) { return LIVE[r.st] }), sc = Math.round(score(L)), au = live.filter(function (r) { return auto(r) != null });
    var el = document.createElement('section'); el.className = 'card mymeter'; el.id = 'mymeter';
    var bits = au.slice(0, 3).map(function (r) { return S_(r.src)[0] + ' ' + fmt(auto(r)) + (r.unit ? ' ' + esc(r.unit) : '') + ' of ' + fmt(num(r.target)) });
    el.innerHTML = '<div class="row" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:nowrap"><div class="h2 mm-t" style="margin:0;flex:1;min-width:0">🎆 My New Year Resolution ' + esc(Y.sel) + ' Progress Meter</div><b style="font-size:26px;color:#ffd23f">' + sc + '%</b></div>' +
      '<div class="my-bar" style="height:16px;margin:10px 0 6px"><i style="width:' + sc + '%"></i></div>' +
      '<p class="sub" style="margin:0;font-size:13px">' + (live.length ? live.length + ' resolution' + (live.length === 1 ? '' : 's') + ' on the go' + (bits.length ? ' · ' + bits.join(' · ') : '') : 'No resolutions yet. Tap here to set your ' + esc(Y.sel) + ' resolutions.') + '</p>';
    el.style.cursor = 'pointer'; el.onclick = function () { window.__navTop = 1; k.go('year') };
    return el;
  }
  window.MYYEAR = { meter: meter, render: render, homeCard: homeCard, add: function (d, kit) { D = d; k = kit; wizard(null) } };
})();
