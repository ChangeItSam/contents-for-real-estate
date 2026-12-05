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
    employee: { label: 'Salaried: save toward my goal', unit: 'saving', money: 'savings' }
  };

  function init(D) {
    var p = D.plan = D.plan || {};
    if (!p.pro) p.pro = 'realestate';
    if (p.target == null) p.target = 600000;
    if (p.perDeal == null) p.perDeal = 25000;
    if (!p.r) p.r = { raw: 800, q: 40, m: 4 };
    if (!p.days) p.days = 6;
    p.log = p.log || {}; p.done = p.done || {}; p.extra = p.extra || { d: [], w: [], m: [], y: [] }; p.off = p.off || {};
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

  // sum of the logged numbers in a period
  function sum(p, per, d) {
    d = d || new Date(); var k = keys(d)[per].slice(2), t = { raw: 0, q: 0, meet: 0, deals: 0 };
    Object.keys(p.log).forEach(function (day) {
      var x = new Date(day + 'T12:00:00'), kk = keys(x)[per].slice(2); if (kk !== k) return; var L = p.log[day];
      t.raw += +L.raw || 0; t.q += +L.q || 0; t.meet += +L.meet || 0; t.deals += +L.deals || 0;
    });
    return t;
  }

  // ---------- the task lists ----------
  // a task is [id, text, kpiKey?]; kpi tasks are "done" when the logged number reaches the target
  function tasks(D, p) {
    var n = nums(p), S = (D.port && D.port.set) || {}, goals = (S.goals || []).filter(function (g) { return +g.amt > 0 });
    var pay = (D.port && D.port.debts || []).reduce(function (t, d) { return t + (+d.pay || 0) }, 0);
    var perMo = p.save || 0;
    var T = { d: [], w: [], m: [], y: [] };
    if (p.pro === 'realestate') {
      T.d = [
        ['k_raw', 'Bring in ' + n.d.raw + ' new raw leads (reels, ads, referrals, portals, networking)', 'raw'],
        ['k_q', 'Qualify ' + n.d.q + ' leads: budget, timeline, cash or mortgage, decision maker', 'q'],
        ['d_call', 'Call every new lead within 1 hour'],
        ['d_fu', 'Follow up 10 warm leads on WhatsApp (hot, warm, nurture)'],
        ['d_post', 'Post today\'s reels (9:00 and 18:00) and answer comments and DMs'],
        ['d_send', 'Send a project video or deck to each new qualified lead'],
        ['d_crm', 'Update the lead sheet before you close the day']
      ];
      T.w = [
        ['k_meet', 'Book ' + n.w.meet + ' meetings, each with a written agenda', 'meet'],
        ['k_wq', 'Reach ' + n.w.q + ' qualified leads (' + fmt(n.w.raw) + ' raw leads)', 'q'],
        ['w_pick', 'Pick the 3 projects you pitch this week: brochure, payment plan, floor plans ready'],
        ['w_site', 'Visit 1 developer or site for fresh inventory and launch offers'],
        ['w_ref', 'Ask 2 past clients for a referral'],
        ['w_long', 'Friday: long YouTube video and reel out'],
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
        ['y_lic', 'Renew broker card, trade licence and media permit on time'],
        ['y_next', 'December: set next year\'s target']
      ];
    } else if (p.pro === 'sales') {
      T.d = [['k_raw', 'Find ' + n.d.raw + ' new leads', 'raw'], ['k_q', 'Have ' + n.d.q + ' real conversations', 'q'], ['d_fu', 'Follow up yesterday\'s conversations'], ['d_crm', 'Update your pipeline']];
      T.w = [['k_meet', 'Send ' + n.w.meet + ' proposals', 'meet'], ['w_ref', 'Ask 2 happy clients for a referral'], ['w_rev', 'Weekly review: pipeline and next week']];
      T.m = [['k_deal', 'Win ' + n.m.deals + ' client' + (n.m.deals > 1 ? 's' : '') + ' (AED ' + fmt(p.target / 12) + ')', 'deals'], ['m_inv', 'Invoice and collect every payment'], ['m_truth', 'Check Moment of Truth: money in vs out']];
      T.y = [['k_yd', 'Win ' + n.N + ' clients: AED ' + fmt(p.target), 'deals'], ['y_q1', 'Q1 review'], ['y_q2', 'Q2 review'], ['y_q3', 'Q3 review'], ['y_next', 'December: set next year\'s target']];
    } else {
      T.d = [['d_log', 'Log today\'s spending'], ['d_no', 'One no-spend choice today']];
      T.w = [['w_cook', 'Cook at home 5 days'], ['w_rev', 'Weekly money check']];
      T.m = [['m_pay', 'Payday: move savings first'], ['m_subs', 'Cancel one unused subscription'], ['m_truth', 'Check Moment of Truth: money in vs out']];
      T.y = [['y_q1', 'Q1 review'], ['y_q2', 'Q2 review'], ['y_q3', 'Q3 review'], ['y_next', 'December: set next year\'s target']];
    }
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
    return o;
  }

  // ---------- the Goal Plan tab ----------
  function render(D, k) {
    var p = init(D), n = nums(p), K = keys(), T = tasks(D, p), sm = { d: sum(p, 'd'), w: sum(p, 'w'), m: sum(p, 'm'), y: sum(p, 'y') }, today = dkey(), L = p.log[today] = p.log[today] || {};
    var pd = pend(D), PR = PRO[p.pro];
    var meter = function (per) { var x = pd[per], pc = x.of ? Math.round((x.of - x.n) / x.of * 100) : 0; return '<button class="gm" data-gs="' + per + '"><b>' + PER[per][2] + ' ' + PER[per][0] + '</b><span class="gmb"><i style="width:' + pc + '%"></i></span><small>' + (x.n ? x.n + ' pending' : '✅ all done') + ' · ' + (x.of - x.n) + '/' + x.of + '</small></button>' };
    var cy = sm.y.deals * p.perDeal, cpc = Math.min(100, Math.round(cy / p.target * 100));
    if (window.PLFLOW) { var fc = k.card('<div class="h2">🗺️ My goal flowchart</div><p class="sub">Map the steps from where you are to your goal, box by box, and see the whole path at once.</p><button class="btn full" id="gpfl">Open my goal flowchart ›</button>'); fc.querySelector('#gpfl').onclick = function () { window.PLFLOW() }; }
    k.card('<div class="h2">🎯 Goal Meter</div><p class="sub">' + (p.pro === 'realestate' ? 'Your year: AED ' + fmt(p.target) + ' commission = <b>' + n.N + ' deals</b>. Your funnel: ' + p.r.raw + ' raw leads → ' + p.r.q + ' qualified → ' + p.r.m + ' meetings → 1 deal.' : 'Your year target: AED ' + fmt(p.target) + '.') + '</p>' +
      '<div style="margin:10px 0 4px;font-weight:800">' + (p.pro === 'realestate' ? 'Commission this year' : 'Earned this year') + ': AED ' + fmt(cy) + ' of ' + fmt(p.target) + ' (' + cpc + '%)</div><div class="gmb gmbig"><i style="width:' + cpc + '%"></i></div>' +
      '<div class="gmg">' + ['d', 'w', 'm', 'y'].map(meter).join('') + '</div>');
    // today's numbers
    if (p.pro !== 'employee') {
      var ctr = function (key, lab, goal, wk) { return '<div class="gc"><span>' + lab + '<small>today ' + (L[key] || 0) + (goal ? ' / ' + goal : '') + ' · week ' + sm.w[key] + (wk ? ' / ' + wk : '') + '</small></span><button class="btn ghost sm" data-gc="' + key + '" data-v="-1">−</button><input class="in" data-gi="' + key + '" type="number" inputmode="numeric" value="' + (L[key] || 0) + '"><button class="btn sm" data-gc="' + key + '" data-v="1">+</button></div>' };
      k.card('<div class="h2">✏️ Log today\'s numbers</div><p class="sub">Tap + as you go. Weekly, monthly and yearly totals add up from here.</p>' +
        ctr('raw', p.pro === 'realestate' ? 'Raw leads' : 'Leads', n.d.raw, n.w.raw) + ctr('q', p.pro === 'realestate' ? 'Qualified leads' : 'Conversations', n.d.q, n.w.q) + ctr('meet', p.pro === 'realestate' ? 'Meetings booked' : 'Proposals', 0, n.w.meet) + ctr('deals', p.pro === 'realestate' ? 'Deals closed' : 'Clients won', 0, 0));
    }
    // the four lists
    ['d', 'w', 'm', 'y'].forEach(function (per) {
      var dn = p.done[K[per]] = p.done[K[per]] || {}, x = pd[per];
      var row = function (t) { var ok = isDone(p, per, t, n, K, sm), kp = !!t[2], g = kp ? (per === 'd' ? n.d : per === 'w' ? n.w : per === 'm' ? n.m : n.y)[t[2]] : 0;
        return '<div class="li"><button class="ck' + (ok ? ' on' : '') + '" ' + (kp ? 'disabled title="Ticks itself when your logged numbers reach the target"' : 'data-gt="' + per + '|' + t[0] + '"') + '>' + (ok ? '✓' : '') + '</button><span class="tx"' + (ok ? ' style="opacity:.6;text-decoration:line-through"' : '') + '>' + t[1] + (kp ? '<br><small class="sub">' + fmt(sm[per][t[2]]) + ' / ' + fmt(g) + ' logged</small>' : '') + '</span><button class="x" data-gx="' + per + '|' + t[0] + '|' + (t[3] == null ? '' : t[3]) + '" aria-label="Remove">✕</button></div>' };
      var c = k.card('<div class="h2">' + PER[per][2] + ' ' + PER[per][0] + ' <small class="sub" style="font-size:13px">' + (x.n ? x.n + ' pending' : '✅ done') + '</small></div>' + T[per].map(row).join('') +
        '<div class="row" style="gap:8px;margin-top:8px"><input class="in" id="ga_' + per + '" placeholder="Add my own ' + PER[per][0].toLowerCase() + ' task"><button class="btn sm" data-ga="' + per + '">+ Add</button></div>');
      c.id = 'gp-' + per;
    });
    // settings
    var hidden = Object.keys(p.off).length;
    k.card('<details' + (p.set ? '' : ' open') + ' id="gpd"><summary class="h2" style="cursor:pointer">⚙️ My numbers</summary>' +
      '<label class="lbl" for="gpp">My work</label><select class="sel" id="gpp">' + Object.keys(PRO).map(function (x) { return '<option value="' + x + '"' + (x === p.pro ? ' selected' : '') + '>' + PRO[x].label + '</option>' }).join('') + '</select>' +
      '<div class="grid2"><div><label class="lbl" for="gpt">Yearly ' + PR.money + ' target (AED)</label><input class="in" id="gpt" type="number" value="' + p.target + '"></div><div><label class="lbl" for="gpc">' + (p.pro === 'realestate' ? 'My commission per deal (AED)' : 'Value per ' + PR.unit + ' (AED)') + '</label><input class="in" id="gpc" type="number" value="' + p.perDeal + '"></div></div>' +
      '<button class="btn ghost sm full" id="gpsug" style="margin-top:8px">💡 Work out my target from my money goals</button><p class="sub" id="gpsx" style="margin-top:6px"></p>' +
      (p.pro !== 'employee' ? '<div class="lbl" style="margin-top:12px">My funnel: what it takes to get 1 ' + PR.unit + '</div><div class="grid2"><div><label class="lbl" for="gpr">' + (p.pro === 'realestate' ? 'Raw leads' : 'Leads') + '</label><input class="in" id="gpr" type="number" value="' + p.r.raw + '"></div><div><label class="lbl" for="gpq">' + (p.pro === 'realestate' ? 'Qualified leads' : 'Conversations') + '</label><input class="in" id="gpq" type="number" value="' + p.r.q + '"></div></div><div class="grid2"><div><label class="lbl" for="gpm">' + (p.pro === 'realestate' ? 'Meetings' : 'Proposals') + '</label><input class="in" id="gpm" type="number" value="' + p.r.m + '"></div><div><label class="lbl" for="gpw">Working days a week</label><input class="in" id="gpw" type="number" min="1" max="7" value="' + p.days + '"></div></div>' : '') +
      '<div class="grid2" style="margin-top:6px"><div><label class="lbl" for="gps">Save toward goals each month (AED)</label><input class="in" id="gps" type="number" value="' + (p.save || '') + '" placeholder="from your money meter"></div><div style="display:flex;align-items:flex-end"><button class="btn full" id="gpok">Save my numbers</button></div></div>' +
      (hidden ? '<p class="sub" style="margin-top:10px">' + hidden + ' task' + (hidden > 1 ? 's' : '') + ' hidden. <a href="#" id="gpun" style="color:#3ce6d2">Show them again</a></p>' : '') + '</details>');

    // ---- wiring ----
    var save = function () { k.save(); k.go('plan') };
    [].forEach.call(document.querySelectorAll('[data-gs]'), function (b) { b.onclick = function () { var e = document.getElementById('gp-' + b.getAttribute('data-gs')); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) } });
    [].forEach.call(document.querySelectorAll('[data-gc]'), function (b) { b.onclick = function () { var key = b.getAttribute('data-gc'); L[key] = Math.max(0, (L[key] || 0) + +b.getAttribute('data-v')); save() } });
    [].forEach.call(document.querySelectorAll('[data-gi]'), function (b) { b.onchange = function () { L[b.getAttribute('data-gi')] = Math.max(0, Math.round(+b.value || 0)); save() } });
    [].forEach.call(document.querySelectorAll('[data-gt]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-gt').split('|'), dn = p.done[K[a[0]]] = p.done[K[a[0]]] || {}; if (dn[a[1]]) delete dn[a[1]]; else dn[a[1]] = 1; if (window.FX && dn[a[1]] && FX.tick) FX.tick(); save() } });
    [].forEach.call(document.querySelectorAll('[data-gx]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-gx').split('|'); if (a[2] !== '') p.extra[a[0]].splice(+a[2], 1); else p.off[a[1]] = 1; save() } });
    [].forEach.call(document.querySelectorAll('[data-ga]'), function (b) { var per = b.getAttribute('data-ga'), inp = document.getElementById('ga_' + per); var add = function () { var v = inp.value.trim(); if (!v) return; (p.extra[per] = p.extra[per] || []).push(v); save() }; b.onclick = add; inp.onkeydown = function (e) { if (e.key === 'Enter') add() } });
    var $ = function (id) { return document.getElementById(id) };
    $('gpp').onchange = function () { p.pro = $('gpp').value; save() };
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
    var o = pend(D); if (!o) return '';
    return '<div class="h2">🎯 Goal Meter</div>' + ['d', 'w', 'm', 'y'].map(function (per) { var x = o[per];
      return '<button class="ov" data-gh="' + per + '"><i>' + PER[per][2] + '</i><span>' + PER[per][0] + (x.n ? ' · <b style="color:#ff9f43">' + x.n + ' pending</b>' : ' · <b style="color:#3ce6d2">all done</b>') + '<small>' + (x.n ? x.list.slice(0, 2).map(function (s) { return '• ' + s.replace(/<[^>]+>/g, '') }).join('<br>') : 'Great work') + '</small></span><em>›</em></button>' }).join('');
  }
  function ticker(D) {
    var o = pend(D); if (!o) return '';
    return ['d', 'w', 'm', 'y'].map(function (per) { var x = o[per]; return PER[per][2] + ' ' + PER[per][1] + ': ' + (x.n ? x.n + ' pending' + (x.list[0] ? ' (' + x.list[0].replace(/<[^>]+>/g, '') + ')' : '') : 'all done ✅') }).join('   •   ');
  }

  window.PLAN = { render: render, pend: pend, home: home, ticker: ticker, init: init };
})();
