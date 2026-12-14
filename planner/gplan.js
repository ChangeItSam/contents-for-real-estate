// Goal breakdown engine (Sam, 6 Dec 2026): every goal, personal or professional, is cut into smaller pieces.
// A month goal → weekly, daily and hourly. A year goal → quarterly, monthly, weekly, daily and hourly.
// A goal further out → per year first, then the same. Numbers split by the time left; tasks go on the calendar.
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function ld(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }   // local date, not UTC (Dubai is 4 hours ahead)
  function td(o) { var d = new Date(); if (o) d.setDate(d.getDate() + o); return ld(d) }
  function wkKey(d) { d = d ? new Date(d + 'T00:00:00') : new Date(); var x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ld(x) }
  function fmtN(n) { n = +n || 0; return n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? (Math.round(n * 10) / 10).toLocaleString('en-US') : (Math.round(n * 100) / 100).toLocaleString('en-US') }
  var PN = { y: 'years', q: 'quarters', m: 'months', w: 'weeks', d: 'working days', h: 'power hours' };
  function share(g, l, n) { if ((g.unit || 'AED') === 'AED' || n >= 1 || !n) return num(g, n); return '1 ' + esc(String(g.unit).replace(/s$/, '')) + ' every ' + fmtN(1 / n) + ' ' + PN[l] }
  function num(g, n) { var u = g.unit || 'AED'; return u === 'AED' ? 'AED ' + fmtN(n) : fmtN(n) + ' ' + esc(u) }
  // deadline from "YYYY-MM" (end of that month) or "YYYY" (31 Dec)
  function due(g) { var b = String(g.by || g.year || ''); if (/^\d{4}-\d{2}$/.test(b)) { var y = +b.slice(0, 4), m = +b.slice(5, 7); return new Date(y, m, 0) } if (/^\d{4}$/.test(b)) return new Date(+b, 11, 31); var d = new Date(); d.setFullYear(d.getFullYear() + 1); return d }
  function horizon(g) { var dd = (due(g) - new Date()) / 864e5; return dd <= 40 ? 'm' : due(g).getFullYear() === new Date().getFullYear() ? 'y' : 'multi' }
  var LV = { y: ['🏁', 'Per year', 'this year'], q: ['📊', 'Per quarter', 'this quarter'], m: ['📅', 'Per month', 'this month'], w: ['🗓️', 'Per week', 'this week'], d: ['☀️', 'Per day', 'today'], h: ['⏱', 'Per hour', 'in my power hour'] };
  function levels(g) { var h = horizon(g); return h === 'm' ? ['w', 'd', 'h'] : h === 'y' ? ['q', 'm', 'w', 'd', 'h'] : ['y', 'q', 'm', 'w', 'd', 'h'] }
  var EX = {
    per: { y: 'Save AED 40,000 this year', q: 'Open a savings account, save AED 10,000', m: 'Cut 2 expenses, save AED 3,500', w: 'Track every dirham I spend', d: 'No eating out, log my spending', h: 'Plan my budget, read about property' },
    pro: { y: 'Close 12 deals', q: 'Close 3 deals, build a list of 300 leads', m: 'Book 20 meetings, close 1 deal', w: 'Make 100 calls, book 5 meetings', d: 'Call 20 leads, follow up 10', h: '1 focused hour of calls' } };
  // how much of the number is left for each piece of time
  var gD = null;   // the Planner data, kept so splits use real progress
  function split(g) {
    var P = g.plan || {}, t = +g.amt || 0, left = Math.max(0, t - (gD ? track(gD, g).got : (+g.got || 0))), d = due(g), now = new Date(), days = Math.max(1, Math.ceil((d - now) / 864e5) + 1);
    var wd = +P.wd || 6, hpd = +P.hpd || 1, wdays = Math.max(1, Math.round(days * wd / 7));
    var months = Math.max(1, (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth() + 1), years = Math.max(1, d.getFullYear() - now.getFullYear() + 1), qs = Math.max(1, Math.ceil(months / 3));
    var o = { y: left / years, q: left / qs, m: left / months, w: left / Math.max(1, days / 7), d: left / wdays, h: left / (wdays * hpd) };
    return { left: left, per: o, days: days, wdays: wdays, hours: wdays * hpd };
  }

  // ---------- auto progress: every goal counts what really happened in the Planner (adds and subtracts by itself) ----------
  function parseTarget(t) {
    var x = String(t || '').toLowerCase().replace(/,/g, ''), cnt = x.match(/(\d+)\s*(propert|deal|client|meeting|lead|call|book|course|kg)/), best = 0;
    (x.match(/(\d+(?:\.\d+)?)\s*(k|m|million|thousand)?\b/g) || []).forEach(function (q) { var n = parseFloat(q), u = (q.match(/(k|m|million|thousand)$/) || [])[1]; if (/^\s*20\d\d\s*$/.test(q)) return; if (u === 'k' || u === 'thousand') n *= 1e3; if (u === 'm' || u === 'million') n *= 1e6; if (n > best) best = n });
    if (best >= 100) return { amt: best, unit: 'AED' };
    if (cnt) { var un = { propert: 'properties', deal: 'deals', client: 'clients', meeting: 'meetings', lead: 'leads', call: 'calls', book: 'books', course: 'courses', kg: 'kg' }[cnt[2]]; return { amt: +cnt[1], unit: un } }
    return { amt: 0, unit: 'AED' };
  }
  function startOf(g) { var a = String(g.from || g.at || ''); return /^\d{4}-\d{2}-\d{2}/.test(a) ? a.slice(0, 10) : td().slice(0, 4) + '-01-01' }   // the goal's time frame starts the day it was set (Sam, 7 Dec 2026)
  function src(g) {
    if (g.src) return g.src === 'man' ? null : g.src;   // the member chose where progress comes from
    var t = String(g.text || '').toLowerCase(), u = String(g.unit || 'AED').toLowerCase();
    if (/^\s*(aed\s*)?[\d,.\s]+(k|m|million)?\s*(aed)?\s*$/.test(t)) return g.type === 'pro' ? 'comm' : 'in';   // a bare number: the money that comes in (salary, commission, bonus, rent) within its time frame (Sam, 10 Dec 2026): net worth on the personal ladder, commission on the professional one
    if (/commission|commision/.test(t) && u === 'aed') return 'comm';
    if (u === 'deals' || u === 'clients') return 'deals';
    if (u === 'leads') return 'leads'; if (u === 'meetings') return 'meet'; if (u === 'calls') return 'calls';
    if (u === 'properties') return 'propN';
    if (/propert|apartment|villa|flat|home|house/.test(t) && u === 'aed' && !/save|deposit/.test(t)) return 'propV';
    if (/passive|rent pays|rental income|rent covers/.test(t)) return 'pas';
    if (/save|saving|deposit|saved/.test(t) && u === 'aed') return 'save';
    if (/net worth|my number|worth|million/.test(t) && u === 'aed') return 'nw';
    if (/sales|earn|income|revenue/.test(t) && u === 'aed' && g.type === 'pro') return 'comm';
    if (u === 'aed' && /\b(car|vehicle|watch|rolex|bike|trip|travel|holiday|vacation|wedding|marriage|gift|phone|iphone|laptop|bag|jewel|gold|ring|furniture|tv|camera|buy|purchase)\b/.test(t)) return 'alloc';   // things to buy: only money you give the goal counts
    if (u === 'aed' && +g.amt > 0) return 'in';   // any other money goal: all money coming in within its time frame
    return null;
  }
  var SRCN = { fund: 'the money in this goal\'s own account', lvl: 'levels you mark ✅ Done', sp_prop: 'my split: 🏠 Property bucket', sp_oth: 'my split: 📈 Shares, crypto, business bucket', sp_sav: 'my split: 🏦 Savings bucket', sp_me: 'my split: 🎓 Invest in me bucket', sp_fam: 'my split: 👨‍👩‍👧 Family bucket', sp_liv: 'my split: 🧾 Living costs bucket', sp_fun: 'my split: 🎁 Personal / treats bucket', debt: 'a loan / debt', in: 'all money coming in (commission received + other income)', man: 'I log it myself', comm: 'your deals (commission)', deals: 'your deals', leads: 'leads you logged', meet: 'meetings you logged', calls: 'conversations you logged', propN: 'properties in your Portfolio', propV: 'property value in your Portfolio', pas: 'passive income in your Portfolio', save: 'savings you logged', nw: 'your net worth', alloc: 'money you give this goal when income lands', nwg: 'growth in your net worth since you set this goal' };
  // money goals from Portfolio join My goals: cash in the bank plus money coming in is shared out by deadline, earliest first
  function portGoals(D) {
    var S = (D.port && D.port.set) || {}, G = S.goals || [];
    G.forEach(function (g, i) { if (!g.id) g.id = 'pg' + Date.now().toString(36) + i; g.text = g.n; g.unit = 'AED'; g.type = g.type || 'per'; g.port = 1; if (!g.at) g.at = td() });
    return G;
  }
  function ready(D) {
    var A = (D.port && D.port.assets) || [], S = (D.port && D.port.set) || {}, cash = A.filter(function (a) { return a.cat === 'bank' }).reduce(function (t, a) { return t + (+a.v || 0) }, 0), pend = (S.pending || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
    return { cash: cash, pend: pend, all: cash + pend };
  }
  function alloc(D) { var r = ready(D).all, o = {}; portGoals(D).filter(function (g) { return +g.amt > 0 }).slice().sort(function (a, b) { return String(a.by || '9999').localeCompare(String(b.by || '9999')) }).forEach(function (g) { var x = Math.min(+g.amt, r); o[g.id] = x; r -= x }); return o }
  // all money coming in between two dates: commission actually received (every part payment, by its date) + other monthly income and rent for each month passed
  function moneyIn(D, st, en) {
    var P = D.plan || {}, S = (D.port && D.port.set) || {}, today = td(), to = en < today ? en : today, rec = 0;
    (P.deals || []).forEach(function (x) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q) { var d = String(q.d || '').slice(0, 10); if (d >= st && d <= to) rec += +q.amt || 0 }) });
    var agent = P.pro === 'realestate' || P.pro === 'sales' || (D.prof || {}).pay === 'comm' || /real ?estate|realtor|broker|propert/i.test(String((D.prof || {}).role || '')), pas = 0;
    try { if (window.PORT && PORT.money) pas = +PORT.money(D).pas || 0 } catch (e) {}
    var mo = (agent ? 0 : +S.earned || 0) + (+S.otherin || 0); if (!mo && !agent) mo = ((D.money && D.money.inc) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0); mo += pas;
    var a = new Date(st + 'T00:00:00'), b = new Date(to + 'T00:00:00'), months = Math.max(0, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0));
    ((D.money && D.money.bonus) || []).forEach(function (x) { var d = String(x.d || '').slice(0, 10); if (d >= st && d <= to) rec += +x.v || 0 });   // 🎁 bonus, lottery, one-off income
    return Math.round(rec + mo * months);
  }
  function track(D, g) {
    if (g.port) { var al = alloc(D); return { got: al[g.id] || 0, auto: true, src: 'ready', from: 'cash in the bank + money coming in' } }
    var s = src(g), st = startOf(g), en = ld(due(g)), inR = function (d) { d = String(d || '').slice(0, 10); return d >= st && d <= en }, got = null, P = (D.plan || {}), A = ((D.port && D.port.assets) || []);
    if (s === 'comm' || s === 'deals') { var ds = (P.deals || []).filter(function (x) { return x.t === 'deal' && inR(x.date) }); got = s === 'comm' ? ds.reduce(function (t, x) { return t + (+x.comm || 0) }, 0) : ds.length }
    else if (s === 'leads' || s === 'meet' || s === 'calls') { var key = { leads: 'raw', meet: 'meet', calls: 'q' }[s]; got = Object.keys(P.log || {}).filter(inR).reduce(function (t, d) { return t + (+(P.log[d] || {})[key] || 0) }, 0) }
    else if (s === 'in') got = moneyIn(D, st, en);
    else if (/^sp_/.test(s)) { var bk = s.slice(3); got = (((D.grow || {}).log) || []).filter(function (l) { return inR(l.at) }).reduce(function (t, l) { return t + (+((l.parts || {})[bk]) || 0) }, 0) }
    else if (s === 'debt') got = g.loanTaken ? (+g.loan || +g.amt || 0) : 0;
    else if (s === 'propN') got = A.filter(function (a) { return a.cat === 'prop' || a.cat === 'offplan' }).length;
    else if (s === 'propV') got = A.filter(function (a) { return a.cat === 'prop' || a.cat === 'offplan' }).reduce(function (t, a) { return t + (+a.v || 0) }, 0);
    else if (s === 'save') got = ((D.money && D.money.saved) || []).filter(function (x) { return String(x.m || '') + '-01' >= st && String(x.m || '') <= new Date().toISOString().slice(0, 7) }).reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
    else if (s === 'nw' || s === 'pas') { try { if (window.PORT && PORT.money) { var M = PORT.money(D); got = s === 'nw' ? M.nw : M.pas } } catch (e) {} if (got == null && s === 'nw') got = A.reduce(function (t, a) { return t + (+a.v || 0) }, 0) - ((D.port && D.port.debts) || []).reduce(function (t, d) { return t + (+d.bal || 0) }, 0) }
    else if (s === 'fund') { var gfa = A.filter(function (a) { return a.gfund === (g === D.goal ? 'main' : g.id) })[0]; got = gfa ? +gfa.v || 0 : 0 }   // the goal's own account (Sam, 14 Dec 2026)
    else if (s === 'lvl') got = ((g.lad && g.lad.levels) || []).filter(function (x) { return x.done }).length;   // career/study goals: levels reached (Sam, 14 Dec 2026)
    else if (s === 'alloc') got = (g.alloc || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
    else if (s === 'nwg') {   // only what you add from the day the goal is set counts, so money you already had never 'achieves' it (Sam, 10 Dec 2026)
      var nw = null; try { if (window.PORT && PORT.money) nw = PORT.money(D).nw } catch (e) {} if (nw == null) nw = A.reduce(function (t, a) { return t + (+a.v || 0) }, 0) - ((D.port && D.port.debts) || []).reduce(function (t, d) { return t + (+d.bal || 0) }, 0);
      if (g.nw0 == null) g.nw0 = nw; got = Math.max(0, nw - (+g.nw0 || 0)) }
    if (got == null) return { got: +g.got || 0, auto: false, src: null };
    return { got: Math.max(0, got + (+g.adj || 0)), auto: true, src: s, from: SRCN[s] };
  }
  function pace(g, D) {
    var t = +g.amt || 0; if (!t) return null; var tr = D ? track(D, g) : { got: +g.got || 0 }, a = new Date((tr.auto ? startOf(g) : (g.at || td())) + 'T00:00:00'), d = due(g), now = new Date(), f = Math.min(1, Math.max(0, (now - a) / Math.max(864e5, d - a))), exp = t * f, got = tr.got;
    return { got: got, auto: tr.auto, from: tr.from, pct: Math.min(100, Math.round(got / t * 100)), exp: exp, ok: got >= exp * 0.95, gap: Math.max(0, exp - got), fresh: (now - a) < 7 * 864e5 };
  }
  // the next 7 days from today (planning on a Sunday covers the coming week)
  function weekDays() { var o = [], d = new Date(); for (var i = 0; i < 7; i++) { var x = new Date(d); x.setDate(d.getDate() + i); o.push(ld(x)) } return o }
  function planWk() { var d = new Date(); return d.getDay() === 0 ? wkKey(td(1)) : wkKey() }
  // the plan goes on the calendar: this week's daily power hour, plus the week and month task today
  function toCal(D, g) {
    var P = g.plan, L = P.L || {}, gid = g.id || 'main', short = String(g.text || '').slice(0, 40), today = td();
    D.cal = (D.cal || []).filter(function (e) { return !(e.gid === gid && !e.done && e.date >= today) });
    var add = function (date, time, title) { D.cal.push({ id: 'gp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: date, time: time || '', title: title, done: false, gid: gid }) };
    if (L.m) add(today, '', '📅 This month (' + short + '): ' + L.m);
    if (L.w) add(today, '', '🗓️ This week (' + short + '): ' + L.w);
    var wd = +P.wd || 6;
    weekDays().forEach(function (d) { var dow = new Date(d + 'T00:00:00').getDay(); if (wd <= 6 && dow === 0) return; if (wd === 5 && dow === 6) return;
      add(d, P.hr || '', '⏱ ' + (L.h || L.d || short) + (L.d && L.h ? ' · today: ' + L.d : '') + ' (' + short + ')') });
  }
  // ---------- the breakdown box ----------
  function wizard(D, g, k, done) { gD = D;
    var P = g.plan = g.plan || {}, L = P.L = P.L || {}, lv = levels(g), sp = split(g), tp = g.type === 'pro' ? 'pro' : 'per', has = +g.amt > 0;
    var m = document.createElement('div'); m.className = 'ob-wel';
    var row = function (l) { return '<div style="margin-top:10px"><div class="row" style="justify-content:space-between;gap:8px"><b style="color:#fff">' + LV[l][0] + ' ' + LV[l][1] + '</b>' + (has ? '<b style="color:#ffd23f">' + share(g, l, sp.per[l]) + '</b>' : '') + '</div><input class="in" data-gl="' + l + '" autocomplete="off" value="' + esc(L[l] || '') + '" placeholder="What I will do ' + LV[l][2] + ', e.g. ' + esc(EX[tp][l]) + '"></div>' };
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">🧩 Break it down</h2><p class="sub" style="text-align:center"><b class="notranslate">' + esc(g.text) + '</b><br>' + (horizon(g) === 'm' ? 'A month goal: cut into weeks, days and hours.' : horizon(g) === 'y' ? 'A year goal: cut into quarters, months, weeks, days and hours.' : 'A big goal: cut into years, quarters, months, weeks, days and hours.') + '</p>' +
      (has ? '<div class="ob-tip">📐 ' + num(g, sp.left) + ' to go · ' + sp.days + ' days left · ' + sp.wdays + ' working days · ' + Math.round(sp.hours) + ' power hours</div>' : '<div class="ob-tip">💡 Add a number to your goal (✏️ Edit) and I\'ll split it for you too.</div>') +
      '<div class="grid2" style="grid-template-columns:1fr 1fr 1fr"><div><label class="lbl">Hours a day</label><select class="sel" id="gpzh">' + [0.5, 1, 2, 3, 4].map(function (h) { return '<option value="' + h + '"' + ((+P.hpd || 1) === h ? ' selected' : '') + '>' + h + '</option>' }).join('') + '</select></div><div><label class="lbl">Days a week</label><select class="sel" id="gpzw">' + [5, 6, 7].map(function (w) { return '<option value="' + w + '"' + ((+P.wd || 6) === w ? ' selected' : '') + '>' + w + '</option>' }).join('') + '</select></div><div><label class="lbl">Power hour at</label><input class="in" type="time" id="gpzt" value="' + esc(P.hr || '07:00') + '"></div></div>' +
      lv.map(row).join('') +
      '<button class="btn full" id="gpzs" style="margin-top:14px">Save and put it on my calendar →</button><div style="text-align:center;margin-top:8px"><a href="#" id="gpzc" class="sub" style="color:#9FB2CF">Later</a></div></div>';
    document.body.appendChild(m);
    var re = function () { P.hpd = +m.querySelector('#gpzh').value; P.wd = +m.querySelector('#gpzw').value; var s2 = split(g); [].forEach.call(m.querySelectorAll('[data-gl]'), function (i) { var b = i.parentNode.querySelector('.row b:last-child'); if (has && b) b.textContent = share(g, i.getAttribute('data-gl'), s2.per[i.getAttribute('data-gl')]).replace(/&amp;/g, '&') }) };
    m.querySelector('#gpzh').onchange = re; m.querySelector('#gpzw').onchange = re;
    m.querySelector('#gpzc').onclick = function (e) { e.preventDefault(); m.remove(); if (done) done(false) };
    m.querySelector('#gpzs').onclick = function () {
      var AT = autoText(g); [].forEach.call(m.querySelectorAll('[data-gl]'), function (i) { var l = i.getAttribute('data-gl'); L[l] = i.value.trim().slice(0, 120) || AT[l] || '' });   // an empty box gets the Planner's own step
      P.hpd = +m.querySelector('#gpzh').value; P.wd = +m.querySelector('#gpzw').value; P.hr = m.querySelector('#gpzt').value || ''; P.wk = planWk(); P.at = P.at || td(); P.upd = td();
      P.auto = 0; autoCal(D, g); k.save(); m.remove(); if (window.FX && FX.win) FX.win('Your goal is broken down 🧩', 'This week\'s steps are on your calendar'); if (done) done(true);
    };
  }
  // ---------- on each goal in My goals ----------
  function summary(g, D) {
    var P = g.plan, h = '', pc = pace(g, D);
    if (pc) h += '<div class="gmb" style="margin-top:6px"><i style="width:' + pc.pct + '%"></i></div><small class="sub">' + num(g, pc.got) + ' of ' + num(g, +g.amt) + ' · ' + pc.pct + '% · ' + (pc.got >= +g.amt ? '<span style="color:#3ce6d2">🏆 target reached</span>' : pc.fresh && !pc.ok ? '<span style="color:#9FB2CF">🌱 just started</span>' : pc.ok ? '<span style="color:#3ce6d2">✅ on track</span>' : '<span style="color:#ff8fb0">behind by ' + num(g, pc.gap) + '</span>') + '</small>' + '<div class="sub" style="font-size:11.5px">💰 Source of funds: <b style="color:#F3DC97">' + (pc.auto ? pc.from : 'I log it myself (➕ Log progress)') + '</b>' + (src(g) === 'debt' ? ' · ' + (g.loanTaken ? '✅ loan taken' : '⏳ loan of ' + num(g, +g.loan || +g.amt) + ' not taken yet') + (+g.emi ? ' · repay ' + num(g, +g.emi) + ' a month' : '') : '') + '</div>';
    if (P && P.L) { var L = P.L, lv = levels(g).filter(function (l) { return L[l] }); if (lv.length) h += '<div style="margin-top:6px;font:600 12.5px/1.45 Montserrat,system-ui,sans-serif;color:#C9D3E3">' + lv.slice(-3).map(function (l) { return LV[l][0] + ' <b style="color:#fff">' + LV[l][2].replace('in my ', '') + ':</b> <span class="notranslate">' + esc(L[l]) + '</span>' }).join('<br>') + '</div>' }
    h += coachHTML(g);
    if (!P) h += '<div class="sub" style="color:#ffd23f;margin-top:6px">🧩 Not broken down yet</div>'; else if (P.wk !== wkKey() && P.wk !== planWk()) h += '<div class="sub" style="color:#ffd23f;margin-top:6px">🗓️ Plan this week\'s steps</div>';
    return h;
  }
  function logProgress(D, g, k) {
    var v = prompt('How much did you add to "' + g.text + '"? (' + (g.unit || 'AED') + ')'); if (v == null) return; v = +String(v).replace(/[^\d.\-]/g, ''); if (!v) return;
    if (src(g) === 'alloc') (g.alloc = g.alloc || []).push({ at: td(), amt: v, from: 'me' }); else { g.got = (+g.got || 0) + v; (g.log = g.log || []).push({ d: td(), v: v }) }   // a goal funded by shares: what I put in myself counts as a share k.save(); if (+g.amt && (src(g) === 'alloc' ? track(D, g).got : g.got) >= +g.amt && window.FX && FX.win) FX.win('Target reached 🏆', g.text); else if (window.FX && FX.tick) FX.tick();
  }
  // ---------- Home: the system asks you to break goals down, and to plan each new week ----------
  function open(D) { var L = (D.goals || []).filter(function (x) { return !x.done }).concat(portGoals(D).filter(function (x) { return x.plan })); if (D.goal && String(D.goal.text || '').trim() && !D.goal.done) L.unshift(D.goal); return L }
  // every month the Planner re-plans by itself: numbers follow your progress, the next months go on the calendar
  function refresh(D, k) { var n = 0; open(D).forEach(function (g) { var P = g.plan; if (P && P.upd && (new Date() - new Date(P.upd + 'T00:00:00')) > 28 * 864e5) { autoPlan(D, g); n++ } }); if (n && k) k.save(); return n }
  function nudge(D, k) {
    var need = open(D).filter(function (g) { return !g.plan }); if (!need.length) return null;
    var g = need[0];
    var c = k.card('<div class="h2">✨ Let the Planner plan your goal</div><p class="sub"><b class="notranslate" style="color:#fff">' + esc(g.text) + '</b>' + (need.length > 1 ? ' · +' + (need.length - 1) + ' more' : '') + '</p><p class="sub">One tap: I break it into ' + (horizon(g) === 'm' ? 'weeks, days and hours' : 'quarters, months, weeks, days and hours') + ', put the steps and reminders on your calendar and check in with you.</p><button class="btn full" id="gpzn">✨ Plan it for me</button>');
    c.id = 'hgplan'; c.querySelector('#gpzn').onclick = function () { var n = autoPlan(D, g, k); if (window.FX && FX.win) FX.win('Your goal is planned ✨', n + ' steps on your calendar, no pop-up alerts'); k.go('home') };
    return c;
  }


  // ---------- Goal coach: asks the questions that fit the goal, works out the formula, sets the stages ----------
  function kind(g) {
    var t = String(g.text || '').toLowerCase();
    if (/employee of the|of the year|award|top performer|top agent|best agent|recogni|bonus/.test(t)) return 'award';
    if (/head of|promot|manager|director|team lead|leader|supervisor|\bvp\b|chief|partner in/.test(t)) return 'lead';
    if (/business|agency|company|start my|launch|own shop|brand|side hustle/.test(t)) return 'biz';
    if (/close|deal|sales|sell|commission|earn|income|revenue|client|target/.test(t) && g.type === 'pro') return 'sales';
    if (/save|saving|deposit|property|propert|apartment|home|house|villa|flat|buy|invest|debt|loan|pay off/.test(t)) return 'money';
    return g.type === 'pro' ? 'sales' : 'gen';
  }
  var KQ = {
    lead: { t: 'Leadership goal', q: [['role', 'The role I want', 'text', 'e.g. Head of Sales'], ['team', 'My team\'s sales target', 'num', 'e.g. 2000000'], ['per', 'That target is per', 'per', ''], ['own', 'My own sales target (same period)', 'num', 'e.g. 500000'], ['size', 'People in the team now', 'num', 'e.g. 6'], ['avg', 'Average deal value (AED)', 'num', 'e.g. 50000'], ['close', 'Meetings that become deals (%)', 'num', '25'], ['lpm', 'Leads needed for 1 meeting', 'num', '4']],
      st: function (a) { return ['Hit my own target 3 months in a row', 'Mentor 2 juniors to their first deal', 'Run the team\'s weekly sales meeting', 'Team hits AED ' + fmtN(mo(a, 'team')) + ' a month for 3 months', 'Present my growth plan to my manager', 'Promoted to ' + (a.role || 'the new role')] } },
    award: { t: 'Award & bonus goal', q: [['how', 'How the winner is chosen', 'text', 'e.g. highest sales, KPIs, manager vote'], ['last', 'Last winner\'s yearly number (AED sales or commission)', 'num', 'e.g. 1200000'], ['mine', 'My number this year so far (AED)', 'num', 'e.g. 50000'], ['bonus', 'Bonus that comes with it (AED)', 'num', 'e.g. 100000'], ['avg', 'Average deal value or commission per deal (AED)', 'num', 'e.g. 50000'], ['close', 'Meetings that become deals (%)', 'num', '25'], ['lpm', 'Leads needed for 1 meeting', 'num', '4']],
      st: function (a) { return ['Get the award criteria from my manager in writing (January)', 'My number: beat last winner by 20%' + (+a.last ? ' = AED ' + fmtN(a.last * 1.2) : ''), 'Top 3 on the monthly leaderboard by March', 'Mentor 2 new agents and share one win a month in the team meeting', '10 client reviews and testimonials', 'Mid-year review with my manager: on pace', 'Q4 push: number 1 from October to December', 'Employee of the Year' + (+a.bonus ? ' + AED ' + fmtN(a.bonus) + ' bonus' : '')] } },
    sales: { t: 'Sales goal', q: [['target', 'My sales target (AED)', 'num', 'e.g. 300000'], ['per', 'That target is per', 'per', ''], ['avg', 'Average deal value or commission per deal (AED)', 'num', 'e.g. 25000'], ['close', 'Meetings that become deals (%)', 'num', '25'], ['lpm', 'Leads needed for 1 meeting', 'num', '4']],
      st: function () { return ['Build my lead list', 'Qualify every lead within 24 hours', 'Book meetings with an agenda', 'Send proposals the same day', 'Close and ask for a referral'] } },
    biz: { t: 'Business goal', q: [['target', 'Revenue I want (AED)', 'num', 'e.g. 50000'], ['per', 'That revenue is per', 'per', ''], ['price', 'What one client pays me (AED)', 'num', 'e.g. 2500'], ['conv', 'Leads that become clients (%)', 'num', '10']],
      st: function () { return ['Plan, name and licence', 'First 3 paying clients', '10 regular clients', 'Hire my first person', 'The business runs without me'] } },
    money: { t: 'Money goal', q: [['price', 'The amount I need, or the property price (AED)', 'num', 'e.g. 1000000'], ['dep', 'Deposit I must pay (%). 100 if it\'s a saving goal', 'num', '24'], ['saved', 'Saved for it already (AED)', 'num', '0'], ['save', 'I can save each month (AED)', 'num', 'e.g. 5000']],
      st: function () { return ['Write a budget and cut 2 expenses', 'Open a separate account for this goal', 'Reach 25%', 'Reach 50%', 'Reach 100% and make it happen'] } },
    gen: { t: 'Goal', q: [['target', 'The number I want to reach', 'num', 'e.g. 12'], ['unit', 'Counted in', 'text', 'e.g. books, kg, courses'], ['now', 'Where I am today', 'num', '0']],
      st: function () { return ['Decide and write it down', 'First small win', 'Halfway', 'Final push', 'Done and celebrated'] } } };
  function mo(a, k) { return (+a[k] || 0) / (a.per === 'year' ? 12 : 1) }
  function monthsLeft(g) { var d = due(g), n = new Date(); return Math.max(1, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth() + 1) }
  function calc(g, kd, a) {
    var L = [], set = null, fun = null, M = monthsLeft(g), w = 4.33, d = 26;
    var funnel = function (aedMo, avg, close, lpm, who) {
      var deals = avg ? aedMo / avg : 0, meet = deals / Math.max(0.01, (+close || 25) / 100), leads = meet * (+lpm || 4);
      L.push('🎯 ' + who + ': AED ' + fmtN(aedMo) + ' a month ÷ AED ' + fmtN(avg) + ' a deal = <b>' + fmtN(deals) + ' deals a month</b>');
      L.push('🤝 ' + fmtN(deals) + ' deals ÷ ' + (+close || 25) + '% = <b>' + fmtN(meet) + ' meetings a month</b> (' + fmtN(meet / w) + ' a week)');
      L.push('📥 ' + fmtN(meet) + ' meetings × ' + (+lpm || 4) + ' = <b>' + fmtN(leads) + ' leads a month</b> (' + fmtN(leads / w) + ' a week, ' + fmtN(leads / d) + ' a day)');
      fun = { avg: avg, perDeal: { leads: (+lpm || 4) * 100 / (+close || 25), meet: 100 / (+close || 25) }, aedMo: aedMo };
    };
    if (kd === 'lead') {
      var tm = mo(a, 'team'), own = mo(a, 'own'), sz = Math.max(1, +a.size || 1);
      if (tm) { L.push('👥 Team target: AED ' + fmtN(tm) + ' a month · AED ' + fmtN(tm / sz) + ' per person (' + sz + ' people)'); funnel(tm, +a.avg, a.close, a.lpm, 'Whole team') }
      if (own && +a.avg) { L.push('🙋 Your part: AED ' + fmtN(own) + ' a month = ' + fmtN(own / +a.avg) + ' deals, ' + fmtN(own / +a.avg / ((+a.close || 25) / 100)) + ' meetings, ' + fmtN(own / +a.avg / ((+a.close || 25) / 100) * (+a.lpm || 4)) + ' leads') }
      if (tm) set = { amt: Math.round(tm * M), unit: 'AED', why: 'team sales until your deadline' };
      L.push('📈 Proof for the promotion: you hit your own number 3 months in a row and the team gets near AED ' + fmtN(tm) + ' a month with you leading.');
    } else if (kd === 'award') {
      var goalY = (+a.last || 0) * 1.2;
      if (goalY) { L.push('🏆 To win clearly: beat last winner (AED ' + fmtN(a.last) + ') by 20% = <b>AED ' + fmtN(goalY) + ' for the year</b>'); if (+a.avg) funnel(goalY / 12, +a.avg, a.close, a.lpm, 'You, every month'); set = { amt: Math.round(goalY), unit: 'AED', why: 'the winning number for the year' } }
      if (+a.bonus) L.push('💰 The prize: AED ' + fmtN(a.bonus) + ' bonus' + (goalY ? ' on top of the commission from AED ' + fmtN(goalY) + ' in sales' : ''));
      L.push('📌 The number wins half of it. The other half is being seen: mentoring, reviews, team spirit. That\'s why they\'re in your stages.');
    } else if (kd === 'sales') { var am = mo(a, 'target'); if (am && +a.avg) { funnel(am, +a.avg, a.close, a.lpm, 'You'); set = { amt: Math.round(am * M), unit: 'AED', why: 'sales until your deadline' } } }
    else if (kd === 'biz') { var bm = mo(a, 'target'), pr = +a.price || 0, cv = (+a.conv || 10) / 100; if (bm && pr) { var cl = bm / pr; L.push('🎯 AED ' + fmtN(bm) + ' a month ÷ AED ' + fmtN(pr) + ' = <b>' + fmtN(cl) + ' paying clients a month</b>'); L.push('📥 ' + fmtN(cl) + ' clients ÷ ' + Math.round(cv * 100) + '% = <b>' + fmtN(cl / cv) + ' leads a month</b> (' + fmtN(cl / cv / w) + ' a week)'); fun = { avg: pr, perDeal: { leads: 1 / cv, meet: Math.max(1, 0.5 / cv) }, aedMo: bm }; set = { amt: Math.round(bm * M), unit: 'AED', why: 'revenue until your deadline' } } }
    else if (kd === 'money') { var need = Math.max(0, (+a.price || 0) * Math.min(100, +a.dep || 100) / 100 - (+a.saved || 0)), sv = +a.save || 0;
      if (need) { L.push('💰 You need <b>AED ' + fmtN(need) + '</b> more'); var req = need / M; L.push('📅 To make your deadline: <b>AED ' + fmtN(req) + ' a month</b> (' + fmtN(req / w) + ' a week, ' + fmtN(req / 30) + ' a day)'); if (sv) L.push(sv >= req ? '✅ Saving AED ' + fmtN(sv) + ' a month you get there in ' + Math.ceil(need / sv) + ' months: on time' : '⚠️ At AED ' + fmtN(sv) + ' a month it takes ' + Math.ceil(need / sv) + ' months. Close the gap: AED ' + fmtN(req - sv) + ' more a month, or a later date'); set = { amt: Math.round((+a.price || 0) * Math.min(100, +a.dep || 100) / 100), unit: 'AED', got: +a.saved || 0, why: 'the amount you need' } } }
    else { var tg = +a.target || 0, nw = +a.now || 0; if (tg) { var lf = Math.max(0, tg - nw); L.push('🎯 ' + fmtN(lf) + ' ' + esc(a.unit || '') + ' to go: <b>' + fmtN(lf / M) + ' a month</b>, ' + fmtN(lf / M / w) + ' a week'); set = { amt: tg, unit: a.unit || 'units', got: nw, why: 'your number' } } }
    return { lines: L, set: set, fun: fun };
  }
  function coach(D, g, k, done) {
    var kd = (g.coach && g.coach.kind) || kind(g), K = KQ[kd], a = (g.coach && g.coach.ans) || {}, stg = (g.coach && g.coach.stages) || null;
    var m = document.createElement('div'); m.className = 'ob-wel';
    var inp = function (q) { var v = a[q[0]] != null ? a[q[0]] : (q[2] === 'num' && /^\d+$/.test(q[3]) ? q[3] : ''); return '<label class="lbl" for="gc_' + q[0] + '">' + q[1] + '</label>' + (q[2] === 'per' ? '<select class="sel" id="gc_' + q[0] + '"><option value="month"' + (a.per !== 'year' ? ' selected' : '') + '>month</option><option value="year"' + (a.per === 'year' ? ' selected' : '') + '>year</option></select>' : '<input class="in" id="gc_' + q[0] + '" autocomplete="off" ' + (q[2] === 'num' ? 'inputmode="decimal" ' : '') + 'value="' + esc(v) + '" placeholder="' + esc(q[3]) + '">') };
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">🧠 Goal coach</h2><p class="sub" style="text-align:center"><b class="notranslate">' + esc(g.text) + '</b><br>' + K.t + ': a few questions, then I work out the numbers and the stages.</p>' +
      '<div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + [['award', '🏆 Award / bonus'], ['lead', '👔 Promotion / lead a team'], ['sales', '💼 Sales target'], ['biz', '🚀 Business'], ['money', '💰 Money / property'], ['gen', '🎯 Other']].map(function (x) { return '<button type="button" data-gk="' + x[0] + '" class="' + (x[0] === kd ? 'on' : '') + '">' + x[1] + '</button>' }).join('') + '</div>' +
      K.q.map(inp).join('') + '<button class="btn ghost full" id="gcx" style="margin-top:12px">📐 Work it out</button><div id="gco"></div>' +
      '<div class="lbl" style="margin-top:12px">Stages to get there (change any)</div>' + (stg ? stg.map(function (x) { return x.t }) : K.st(a)).map(function (t, i) { return '<div class="row" style="gap:6px;margin-top:6px"><b style="color:#ffd23f;width:20px">' + (i + 1) + '</b><input class="in" data-gs="' + i + '" autocomplete="off" value="' + esc(t) + '" style="flex:1"></div>' }).join('') +
      '<button class="btn full" id="gcs" style="margin-top:14px">Save my plan →</button><div style="text-align:center;margin-top:8px"><a href="#" id="gcc" class="sub" style="color:#9FB2CF">Later</a></div></div>';
    document.body.appendChild(m);
    var read = function () { var o = {}; K.q.forEach(function (q) { var e = m.querySelector('#gc_' + q[0]); o[q[0]] = q[2] === 'num' ? (+String(e.value).replace(/[^\d.]/g, '') || 0) : e.value.trim() }); return o };
    var lastDef = (stg ? null : K.st(a));
    var restage = function () { if (!lastDef) return; var nd = K.st(read()); [].forEach.call(m.querySelectorAll('[data-gs]'), function (e, i) { if (e.value === lastDef[i] && nd[i]) e.value = nd[i] }); lastDef = nd };
    var show = function () { restage(); var r = calc(g, kd, read()); m.querySelector('#gco').innerHTML = r.lines.length ? '<div class="ob-tip" style="margin-top:10px;line-height:1.7">' + r.lines.join('<br>') + '</div>' : '<p class="sub">Fill in the numbers above.</p>'; return r };
    m.querySelector('#gcx').onclick = show;
    [].forEach.call(m.querySelectorAll('[data-gk]'), function (b) { b.onclick = function () { g.coach = { kind: b.getAttribute('data-gk'), ans: read() }; m.remove(); coach(D, g, k, done) } });
    m.querySelector('#gcc').onclick = function (e) { e.preventDefault(); m.remove(); if (done) done(false) };
    m.querySelector('#gcs').onclick = function () {
      restage(); var ans = read(), r = calc(g, kd, ans), old = (g.coach && g.coach.stages) || [];
      var st = [].map.call(m.querySelectorAll('[data-gs]'), function (e, i) { return { t: e.value.trim().slice(0, 90), done: (old[i] && old[i].t === e.value.trim()) ? old[i].done : 0 } }).filter(function (x) { return x.t });
      g.coach = { kind: kd, ans: ans, lines: r.lines, stages: st, fun: r.fun, at: td() };
      if (r.set && (!+g.amt || confirm('Use ' + (r.set.unit === 'AED' ? 'AED ' + fmtN(r.set.amt) : fmtN(r.set.amt) + ' ' + r.set.unit) + ' (' + r.set.why + ') as this goal\'s number to track?'))) { g.amt = r.set.amt; g.unit = r.set.unit; if (r.set.got != null && !+g.got) g.got = r.set.got }
      if (g.plan && g.plan.auto !== 0) { g.plan.L = autoText(g); autoCal(D, g) }
      k.save(); m.remove(); if (window.FX && FX.win) FX.win('Your goal has a formula 📐', st.length + ' stages to get there'); if (done) done(true);
    };
    if (Object.keys(a).length) show();
  }
  // the coach's funnel becomes a board in the Goal flowchart (stages × weeks)
  function toFlow(D, g, k) {
    var go = function () {
      var c = g.coach || {}, f = c.fun, dd = Math.max(7, Math.min(90, Math.round((due(g) - new Date()) / 864e5)));   // the board shows the next 12 weeks at most
      var ng = { name: String(g.text).slice(0, 70), pro: 'custom', amt: Math.max(1000, f ? Math.round(f.aedMo * dd / 30) : (+g.amt || 1000)), days: dd, value: f ? Math.max(1, Math.round(f.avg)) : Math.max(1, Math.round((+g.amt || 1000) / Math.max(1, (c.stages || []).length))) };
      FLOW.plan(ng);
      if (f) ng.cols = [{ l: 'Leads', m: 'ratio', per: Math.max(1, Math.round(f.perDeal.leads)), sh: 'box', u: 'leads', t: ['Get {n} leads this week, about {d} a day'] }, { l: 'Meetings', m: 'ratio', per: Math.max(1, Math.round(f.perDeal.meet)), sh: 'dia', u: 'meetings', t: ['Book {n} meetings with an agenda'] }, { l: c.kind === 'biz' ? 'Clients won' : 'Deals', m: 'result', sh: 'box', t: (c.stages || []).map(function (s) { return s.t }).slice(0, 5) }];
      else ng.cols = [{ l: 'Weekly steps', m: 'ratio', per: 5, sh: 'box', u: 'steps', t: ['Do {n} steps this week, about {d} a day'] }, { l: 'Milestones', m: 'result', sh: 'dia', t: (c.stages || []).map(function (s) { return s.t }).slice(0, 6) }];
      D.flow = D.flow || { goals: [], cur: 0 }; D.flow.goals = D.flow.goals || []; D.flow.goals.push(ng); D.flow.cur = D.flow.goals.length - 1; g.flow = 1; k.save();
      if (window.PLFLOW) PLFLOW();
    };
    if (window.FLOW) go(); else { var sc = document.createElement('script'); sc.src = '/planner/flow.js?v=5'; sc.onload = go; document.head.appendChild(sc) }
  }
  function coachHTML(g) {
    var c = g.coach; if (!c || !c.stages) return '';
    var n = c.stages.filter(function (s) { return s.done }).length;
    return '<div style="margin-top:8px"><small class="sub">🪜 Stages · ' + n + '/' + c.stages.length + '</small>' + c.stages.map(function (s, i) { return '<div style="font:600 13px/1.5 Montserrat,system-ui,sans-serif;color:' + (s.done ? '#3ce6d2' : '#C9D3E3') + '"><a href="#" data-gst="' + i + '" style="text-decoration:none;color:inherit">' + (s.done ? '✅' : '⬜') + ' <span class="notranslate">' + esc(s.t) + '</span></a></div>' }).join('') +
      (c.lines && c.lines.length ? '<details style="margin-top:4px"><summary class="sub" style="cursor:pointer">📐 My formula</summary><div class="sub" style="line-height:1.7">' + c.lines.join('<br>') + '</div></details>' : '') + '</div>';
  }

  // ---------- auto plan: the Planner writes the steps itself from the goal, its number and its date ----------
  var PRE = {
    award: { y: ['Hit {n} and stay in the top 3', 'Stay in the top 3 all year'], q: ['{n} this quarter + one visible win (mentoring, a review)', 'One visible win this quarter: mentoring or a client review'], m: ['{n} this month · top 3 on the leaderboard', 'Top 3 on the leaderboard this month'], w: ['{n} this week: follow up every warm lead', 'Follow up every warm lead this week'], d: ['Move one deal forward today', 'Move one deal forward today'], h: ['Calls to warm leads', 'Calls to warm leads'] },
    lead: { y: ['Team at {n}, with you leading', 'Lead the team to its target'], q: ['Mentor 2 people · run the weekly meeting', 'Mentor 2 people · run the weekly meeting'], m: ['My own number: {n} · coach 1 junior', 'Hit my own number · coach 1 junior'], w: ['Lead the weekly sales meeting', 'Lead the weekly sales meeting'], d: ['Help one teammate move a deal', 'Help one teammate move a deal'], h: ['My own calls first', 'My own calls first'] },
    sales: { y: ['Close {n}', 'Hit my yearly target'], q: ['Close {n} this quarter', 'Hit this quarter\'s target'], m: ['Close {n} this month', 'Hit this month\'s target'], w: ['{n} this week: leads, meetings, proposals', 'Leads, meetings and proposals every day'], d: ['{n} today: call new leads first', 'Call new leads first'], h: ['Prospecting calls', 'Prospecting calls'] },
    biz: { y: ['Revenue {n}', 'Grow the business'], q: ['Revenue {n} this quarter', 'One big step this quarter'], m: ['Revenue {n} this month', 'Win new clients this month'], w: ['Talk to 10 possible clients', 'Talk to 10 possible clients'], d: ['One sales action, one build action', 'One sales action, one build action'], h: ['Build the business', 'Build the business'] },
    money: { y: ['Save {n}', 'Save every month'], q: ['Save {n} this quarter', 'Save every month this quarter'], m: ['Save {n} on payday, first', 'Save on payday, first'], w: ['Track every dirham · {n} this week', 'Track every dirham this week'], d: ['Put {n} aside, no impulse buys', 'No impulse buys today'], h: ['Budget, compare, learn', 'Budget, compare, learn'] },
    gen: { y: ['{n} this year', 'Big progress this year'], q: ['{n} this quarter', 'Steady progress this quarter'], m: ['{n} this month', 'Steady progress this month'], w: ['{n} this week', 'Three steps this week'], d: ['{n} today', 'One step today'], h: ['Focus time on this goal', 'Focus time on this goal'] } };
  var MOT = ['Small steps every day beat big plans once a year.', 'You don\'t rise to your goals, you fall to your habits. Do the hour.', 'Discipline is choosing what you want most over what you want now.', 'Done today is better than perfect someday.', 'Winners are ordinary people with extraordinary consistency.', 'One more call. One more step. That\'s how it\'s won.', 'The goal is written. Now the work writes the result.'];
  var STY = { steady: { n: '🙂 Steady', s: 'a daily power hour, weekly and monthly check-ins', h: [] }, coach: { n: '🔥 Coach', s: '+ 3 check-ins a day', h: ['09:30', '13:30', '17:30'] }, beast: { n: '🚀 Beast mode', s: '+ a check-in every hour, 9 am to 6 pm', h: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'] } };
  function autoText(g) {
    var kd = (g.coach && g.coach.kind) || kind(g), P = PRE[kd] || PRE.gen, sp = split(g), has = +g.amt > 0 && !(kd === 'lead' && !(g.coach && g.coach.ans && +g.coach.ans.team)), L = {};
    levels(g).forEach(function (l) { var t = P[l] || PRE.gen[l], v = sp.per[l]; L[l] = has && v ? t[0].replace('{n}', share(g, l, v).replace(/&amp;/g, '&')) : t[1] });
    return L;
  }
  function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ld(x) }
  function autoCal(D, g) {
    var P = g.plan, L = P.L || {}, gid = g.id || 'main', short = String(g.text || '').slice(0, 38), today = td(), end = ld(due(g)), st = STY[P.style] || STY.steady, n = 0;
    D.cal = (D.cal || []).filter(function (e) { return !(e.gid === gid && (e.rep || (!e.done && e.date >= today))) });
    var add = function (date, time, title, rep) { if (date > end) return; n++; var e = { id: 'gp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: date, time: time || '', title: title, done: false, gid: gid }; if (rep) { e.rep = rep; e.until = end; e.dl = {} } D.cal.push(e) };
    add(today, P.hr || '07:00', '⏱ Power hour · ' + short + ': ' + (L.h || L.d || ''), 'd');
    st.h.forEach(function (h, i) { add(today, h, '💪 ' + short + ': ' + (L.d || 'one step now') + ' · ' + MOT[i % MOT.length], 'd') });
    var mon = new Date(); mon.setDate(mon.getDate() + ((8 - mon.getDay()) % 7 || 7)); add(ld(mon), '08:00', '🗓️ Week plan · ' + short + ': ' + (L.w || ''), 'w');
    var d0 = new Date(), first = function (y, m) { y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + (m < 9 ? '0' : '') + (m + 1) + '-01' };   // the next 3 months and 2 quarters; the plan refreshes itself every month
    for (var i = 1; i <= 3 && L.m; i++) add(first(d0.getFullYear(), d0.getMonth() + i), '08:30', '📅 Month check · ' + short + ': ' + L.m);
    if (L.q) for (var j = 1; j <= 2; j++) add(first(d0.getFullYear(), Math.floor(d0.getMonth() / 3) * 3 + j * 3), '09:00', '📊 Quarter review · ' + short + ': ' + L.q);
    var S = (g.coach && g.coach.stages) || [], span = Math.max(7, Math.round((due(g) - new Date()) / 864e5));
    S.forEach(function (x, i) { if (!x.done) add(addDays(today, Math.round(span * (i + 1) / (S.length + 1))), '10:00', '🪜 Stage ' + (i + 1) + ' · ' + short + ': ' + x.t) });
    add(end, '09:00', '🏁 Deadline · ' + g.text);
    return n;
  }
  function autoPlan(D, g, k, style, hr) { gD = D; if (g && g.auto) delete g.auto;
    var kd = kind(g); if (!g.coach) { var K = KQ[kd]; g.coach = { kind: kd, ans: {}, lines: [], stages: K.st({}).map(function (t) { return { t: t, done: 0 } }), at: td(), auto: 1 } }
    var P = g.plan = g.plan || {}; P.style = style || P.style || (horizon(g) === 'm' ? 'coach' : 'steady'); P.hr = hr || P.hr || '07:00'; P.hpd = P.hpd || 1; P.wd = P.wd || 6;
    if (!P.L || P.auto !== 0) { P.L = autoText(g); P.auto = 1 }
    P.wk = planWk(); P.at = P.at || td(); P.upd = td();
    var n = autoCal(D, g); tidyCal(D); if (k) k.save(); return n;
  }
  // Sam (9 Dec 2026): no pile-up of calendar steps. Drops the future/repeating steps of goals that no longer exist
  // (deleted, finished or merged copies) and keeps one of any step that appears twice (same day or repeat, time and title).
  function tidyCal(D) {
    if (!D || !D.cal || !D.cal.length) return 0;
    var ids = { main: 1 }, t = td(), seen = {}, n0 = D.cal.length;
    (D.goals || []).forEach(function (g) { if (g && g.id && !g.done) ids[g.id] = 1 });
    try { portGoals(D).forEach(function (g) { if (g && g.id) ids[g.id] = 1 }) } catch (e) {}
    if (D.goal && D.goal.id) ids[D.goal.id] = 1;
    D.cal = D.cal.filter(function (e) {
      if (!e) return false;
      if (e.gid && !ids[e.gid] && (e.rep || (!e.done && e.date >= t))) return false;
      if (e.done) return true;
      var k = (e.rep ? 'r' + e.rep : e.date) + '|' + (e.time || '') + '|' + String(e.title || '').trim().toLowerCase();
      if (seen[k]) return false; seen[k] = 1; return true;
    });
    return n0 - D.cal.length;
  }
  function clearCal(D, g) { var gid = g.id || 'main', t = td(); D.cal = (D.cal || []).filter(function (e) { return !(e.gid === gid && (e.rep || (!e.done && e.date >= t))) }) }
  // Home: today's action for each goal, days left, a line of motivation
  function today(D, k) {
    var G = open(D).filter(function (g) { return g.plan && g.plan.L }); if (!G.length) return null;
    var q = MOT[new Date().getDate() % MOT.length];
    var c = k.card('<div class="h2">🎯 Today for my goals</div>' + G.slice(0, 4).map(function (g) { var L = g.plan.L, dl = Math.max(0, Math.ceil((due(g) - new Date()) / 864e5)), pc = pace(g, D);
      return '<div class="pt-row"><span><b style="color:#fff" class="notranslate">' + esc(g.text) + '</b><br><small class="sub">☀️ ' + esc(L.d || '') + (g.plan.hr ? ' · ⏱ ' + esc(g.plan.hr) : '') + '</small></span><small style="flex:none;text-align:right;color:' + (pc && !pc.ok && !pc.fresh ? '#ff8fb0' : '#3ce6d2') + '">' + dl + ' days left' + (pc ? '<br>' + pc.pct + '%' : '') + '</small></div>' }).join('') + '<div class="ob-tip" style="margin-top:8px">💬 ' + q + '</div>');
    c.id = 'hgtoday'; return c;
  }
  function briefLines(D) { return open(D).filter(function (g) { return g.plan && g.plan.L }).slice(0, 3).map(function (g) { var dl = Math.max(0, Math.ceil((due(g) - new Date()) / 864e5)); return ['🎯', g.text + ': today, ' + (g.plan.L.d || 'one step') + '. ' + dl + ' days left.'] }) }
  window.GPLAN = { portGoals: portGoals, ready: ready, track: track, parseTarget: parseTarget, pace: pace, src: src, refresh: refresh, autoPlan: autoPlan, clearCal: clearCal, tidyCal: tidyCal, today: today, briefLines: briefLines, STY: STY, coach: coach, coachHTML: coachHTML, toFlow: toFlow, kind: kind, wizard: wizard, summary: summary, logProgress: logProgress, nudge: nudge, levels: levels, split: split, horizon: horizon, wkKey: wkKey };
})();
