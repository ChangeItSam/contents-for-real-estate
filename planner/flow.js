/* Goal Flowchart: turns a goal into a week-by-week funnel board (like Sam's 45-day sheet), by profession.
   FLOW.mount(el, store, opts) draws it full-size in el. store.get() returns {goals:[],cur:0}; store.set(data) saves it.
   opts: {close: fn, name: 'default goal text'}. Everything the person types is shown as text, never as markup. */
(function () {
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US') };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var aed = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : n >= 1e4 ? fmt(n / 1000) + 'K' : fmt(n) };
  // ---------- professions: stage columns, ratios and starter tasks ({n} = this week's number, {d} = per day, {r} = results, {v} = AED) ----------
  var SRC = 'Fresh leads, filtered leads, marketing, referrals, social media, networking, repeat inquiries';
  var T = {
    realestate: { label: 'Real estate agent', result: 'deal', money: 'commission', cols: [
      { l: 'Lead source', m: 'ratio', per: 800, sh: 'box', u: 'raw leads', t: ['Get {n} raw leads this week, about {d} a day', 'Sources: ' + SRC, 'Log every lead in one sheet or CRM'] },
      { l: 'Qualified leads', m: 'ratio', per: 40, sh: 'dia', u: 'qualified', t: ['Call every new lead within 1 hour', 'Check budget, timeline, cash or mortgage, decision maker', 'Tag each lead hot, warm or nurture', 'Move the No\'s to nurture'] },
      { l: 'Present projects', m: 'list', sh: 'box', u: 'projects to pitch', t: ['Pick 3 high-level projects to pitch (any developer), e.g. {notes}', 'Prepare brochure, payment plan and floor plans for each', 'Send a short video or deck to each qualified lead', 'Upgrade or downgrade each lead to the right project'] },
      { l: 'Meetings with agenda', m: 'ratio', per: 4, sh: 'dia', u: 'meetings', t: ['Book {n} meetings, each with a written agenda', 'Agenda: goal, cash plan, unit shortlist, next step'] },
      { l: 'Deals', m: 'result', sh: 'box', t: ['Hold the unit with the developer', 'Passport copy and booking form', 'Booking amount collected', 'SPA signed and registered', 'Commission invoice raised'] }],
      rows: [['Mansion deal', 20e6, 1, 'Palm Jebel Ali (Nakheel), Oasis Mansions (Emaar), La Mer (Meraas)'], ['Mansion deal', 8e6, 1, 'Acres (Meraas), Farm Gardens (Emaar), Damac Islands, The Wilds (Aldar)'], ['Villa deal', 3e6, 1, 'The Valley (Emaar), Emaar South, Damac Islands, Cherrywood'], ['Big-ticket apartment', 5e6, 1, 'Emaar Beachfront, Creek Harbour, Damac Islands'], ['Medium apartment', 3e6, 1, 'CityWalk (Meraas), Dubai Hills (Emaar), Riverside'], ['Small apartment', 1e6, 3, 'Town Square (Nshama), Binghatti, Tiger, Deca']] },
    sales: { label: 'Sales / business owner', result: 'client', money: 'revenue', value: 10000, cols: [
      { l: 'Leads', m: 'ratio', per: 30, sh: 'box', u: 'leads', t: ['Find {n} new leads this week, about {d} a day', 'Sources: ads, referrals, LinkedIn, events, partners'] },
      { l: 'Conversations', m: 'ratio', per: 10, sh: 'dia', u: 'calls', t: ['Have {n} real conversations', 'Ask about their problem, budget and timing'] },
      { l: 'Proposals', m: 'ratio', per: 3, sh: 'box', u: 'proposals', t: ['Send {n} proposals within 24 hours of the call', 'Price, scope and start date in each'] },
      { l: 'Follow-ups', m: 'ratio', per: 2, sh: 'dia', u: 'follow-ups', t: ['Follow up {n} times', 'Answer objections, offer a call'] },
      { l: 'Clients won', m: 'result', sh: 'box', t: ['Contract signed', 'Payment received', 'Ask for a referral'] }] },
    freelance: { label: 'Freelancer / consultant', result: 'project', money: 'earnings', value: 5000, cols: [
      { l: 'Outreach', m: 'ratio', per: 40, sh: 'box', u: 'messages', t: ['Send {n} personal messages, about {d} a day', 'Post 3 pieces of work on social media'] },
      { l: 'Replies', m: 'ratio', per: 8, sh: 'dia', u: 'replies', t: ['Reply to every answer the same day'] },
      { l: 'Discovery calls', m: 'ratio', per: 3, sh: 'box', u: 'calls', t: ['Book {n} calls', 'Prepare 3 questions about their goal'] },
      { l: 'Proposals', m: 'ratio', per: 2, sh: 'dia', u: 'proposals', t: ['Send {n} proposals with a clear price'] },
      { l: 'Projects won', m: 'result', sh: 'box', t: ['Deposit received', 'Kick-off date set', 'Deliver and ask for a review'] }] },
    employee: { label: 'Salaried employee (save money)', result: 'week saved', money: 'savings', cols: [
      { l: 'Track spending', m: 'fixed', per: 7, sh: 'box', u: 'days logged', t: ['Log every expense for 7 days', 'Find the 3 biggest leaks'] },
      { l: 'Cut costs', m: 'share', per: .4, sh: 'dia', u: 'AED cut', t: ['Cut AED {n} this week', 'Cancel unused subscriptions', 'Cook at home 5 days'] },
      { l: 'Extra income', m: 'share', per: .3, sh: 'box', u: 'AED extra', t: ['Earn AED {n} extra', 'Overtime, side job, sell unused items'] },
      { l: 'From salary', m: 'share', per: .3, sh: 'dia', u: 'AED saved', t: ['Move AED {n} to savings on payday, first'] },
      { l: 'Saved this week', m: 'result', sh: 'box', t: ['Transfer to the savings account', 'Update the Money tab'] }] },
    buyer: { label: 'Saving for my own property', result: 'week saved', money: 'deposit', cols: [
      { l: 'Budget', m: 'fixed', per: 1, sh: 'box', u: 'budget review', t: ['Review income and fixed costs', 'Set the weekly saving amount'] },
      { l: 'Cut costs', m: 'share', per: .4, sh: 'dia', u: 'AED cut', t: ['Cut AED {n} this week'] },
      { l: 'Extra income', m: 'share', per: .3, sh: 'box', u: 'AED extra', t: ['Earn AED {n} extra'] },
      { l: 'Property homework', m: 'fixed', per: 2, sh: 'dia', u: 'projects studied', t: ['Study {n} projects in your budget', 'Take the free Off-Plan Stress Test on one', 'Book a call with Sam when ready'] },
      { l: 'Deposit saved', m: 'result', sh: 'box', t: ['Transfer to the deposit account', 'Update the Money tab'] }] },
    custom: { label: 'Other / my own', result: 'result', money: 'value', value: 1000, cols: [
      { l: 'Daily actions', m: 'ratio', per: 20, sh: 'box', u: 'actions', t: ['Do {n} actions this week, about {d} a day'] },
      { l: 'Outputs', m: 'ratio', per: 5, sh: 'dia', u: 'outputs', t: ['Finish {n} outputs'] },
      { l: 'Reviews', m: 'ratio', per: 2, sh: 'box', u: 'reviews', t: ['Get feedback on {n} outputs'] },
      { l: 'Improvements', m: 'ratio', per: 1, sh: 'dia', u: 'fixes', t: ['Make {n} improvements'] },
      { l: 'Results', m: 'result', sh: 'box', t: ['Result achieved and recorded'] }] }
  };
  // the board's rows: weeks for goals up to ~3 months, months up to 3 years, quarters beyond (Sam, 6 Dec 2026)
  function PU(g) { var d = +g.days || 45; return d <= 91 ? { n: 'Week', l: 'week', d: 7, max: 13 } : d <= 1100 ? { n: 'Month', l: 'month', d: 30.4, max: 36 } : { n: 'Quarter', l: 'quarter', d: 91.3, max: 40 } }
  function rowsN(g) { var u = PU(g); return Math.max(1, Math.min(u.max, Math.round(g.days / u.d) || 1)) }
  function per(g, s) { var u = PU(g); return u.l === 'week' ? s : String(s).replace(/this week/g, 'this ' + u.l).replace(/ a week/g, ' a ' + u.l).replace(/per week/g, 'per ' + u.l).replace(/\bWeek\b/g, u.n).replace(/\bweeks\b/g, u.l + 's') }
  var SHARE = function (g) { return g.cols.some(function (c) { return c.m === 'share' }) };
  function val(g, r) { return g.pro === 'realestate' ? r.price * r.n * g.cp / 100 * g.sh / 100 : r.value * r.n }
  function tot(g) { return g.rows.reduce(function (s, r) { return s + val(g, r) }, 0) }
  function plan(g) {
    var t = T[g.pro] || T.custom, W = rowsN(g);
    g.cols = JSON.parse(JSON.stringify(t.cols)); g.rows = []; g.done = {}; g.extra = {};
    if (g.pro === 'realestate') {
      for (var i = 0; i < W; i++) { var x = t.rows[i % t.rows.length]; g.rows.push({ label: x[0], price: x[1], n: x[2], notes: x[3] }) }
      var k = g.amt / tot(g); g.rows.forEach(function (r) { r.n = Math.max(1, Math.round(r.n * k)) });
      var ord = g.rows.slice().sort(function (a, b) { return a.price - b.price }), ci = 0, guard = 0;
      while (tot(g) < g.amt && guard++ < 500) { ord[ci++ % ord.length].n++ }
    } else if (SHARE(g)) {
      var per = Math.ceil(g.amt / W / 100) * 100;
      for (var j = 0; j < W; j++) g.rows.push({ label: t.result, value: per, n: 1, notes: '' });
    } else {
      var v = g.value || t.value, R = Math.ceil(g.amt / v);
      for (var q = 0; q < W; q++) g.rows.push({ label: t.result, value: v, n: Math.floor(R / W) + (q >= W - R % W ? 1 : 0), notes: '' });
    }
    g.secSize = W > 6 ? 3 : Math.max(1, Math.ceil(W / 2)); g.secNames = [];
    return g;
  }
  // Members fill in their own numbers: sample stages and tasks, every number left blank until they type it.
  function blank(g) {
    var t = T[g.pro] || T.custom, W = rowsN(g);
    g.own = 1; g.done = {}; g.extra = {};
    g.cols = t.cols.map(function (c) { return c.m === 'result' ? { l: c.l, m: 'result', sh: c.sh, t: c.t.slice() } : { l: c.l, m: 'wk', sh: c.sh, u: c.u, t: c.t.slice() } });
    g.rows = []; for (var i = 0; i < W; i++) g.rows.push({ label: t.result, n: null, value: null, c: g.cols.map(function () { return null }) });
    g.secSize = W > 6 ? 3 : Math.max(1, Math.ceil(W / 2)); g.secNames = []; return g;
  }
  function missing(g) {
    var m = 0; g.rows.forEach(function (r) { if (r.n == null || r.n === '') m++; if (r.value == null || r.value === '') m++; g.cols.forEach(function (c, ci) { if (c.m === 'wk' && (r.c[ci] == null || r.c[ci] === '')) m++ }) }); return m;
  }
  function cnt(g, c, r, ci) {
    if (c.m === 'wk') return +((r.c || [])[ci]) || 0;
    if (c.m === 'ratio') return r.n * c.per; if (c.m === 'fixed') return c.per;
    if (c.m === 'share') return Math.round(val(g, r) * c.per); if (c.m === 'list') return g.pro === 'realestate' ? 3 : (r.notes || '').split(',').filter(function (s) { return s.trim() }).length;
    return r.n;
  }
  function tasks(g, ci, r) {
    var c = g.cols[ci], n = cnt(g, c, r, ci);
    return (c.t || []).map(function (s) { return per(g, s).replace(/\{n\}/g, fmt(n)).replace(/\{d\}/g, fmt(Math.ceil(n / Math.round(PU(g).d)))).replace(/\{r\}/g, r.n).replace(/\{v\}/g, fmt(val(g, r))).replace(/\{notes\}/g, r.notes || '') });
  }
  var CSS = '.fl{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(ellipse at 70% 0%,#123264,#07142A 60%);color:#EAF0FA;font:14px/1.45 Inter,Montserrat,system-ui,sans-serif;overflow:hidden;text-align:left}' +
    '.fl *{box-sizing:border-box}.fl button,.fl input,.fl select,.fl textarea{font:inherit;color:inherit}' +
    '.fl .tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 12px;background:rgba(5,11,24,.9);border-bottom:1px solid rgba(243,220,151,.25)}' +
    '.fl .tb h3{margin:0 8px 0 0;font:800 16px Montserrat,sans-serif;color:#F3DC97;flex:1 1 200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.fl .b{height:38px;padding:0 14px;border-radius:10px;border:1px solid #2C4A78;background:#0B1B36;cursor:pointer;font-weight:700;white-space:nowrap}.fl .b.y{background:linear-gradient(135deg,#C9A24A,#F3DC97);color:#0B1F3A;border:0}' +
    '.fl .st{flex:1;position:relative;overflow:hidden}.fl .bd{position:absolute;left:0;top:0;transform-origin:0 0}' +
    '.fl .hd{position:absolute;font:700 13px Montserrat,sans-serif;color:#F3DC97;text-align:center}.fl .wk{position:absolute;font:800 15px Montserrat,sans-serif;color:#9FB2CF;text-align:center}' +
    '.fl .n{position:absolute;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#13305A;border:1px solid #2C4A78;border-radius:14px;padding:8px 10px;font-size:13px;line-height:1.3;cursor:pointer;transition:opacity .2s}' +
    '.fl .n b{font:800 15px Montserrat,sans-serif;color:#fff}.fl .n small{color:#9FB2CF;font-size:12px}' +
    '.fl .n.dm{background:none;border:0}.fl .n.dm i{position:absolute;inset:8px;transform:rotate(45deg) scale(.72);background:#13305A;border:1px solid #2C4A78;border-radius:10px;z-index:-1}' +
    '.fl .n.sec{background:#0B1F3A;border:2px solid #C9A24A}.fl .n.sec b{font-size:26px;color:#F3DC97}' +
    '.fl .n.res{border-radius:50%;background:radial-gradient(circle at 40% 30%,#1C4A86,#0B1F3A);border:3px solid #F3DC97}.fl .n.res b{font-size:30px;color:#F3DC97}' +
    '.fl .n.tot{background:#0B1B36;border-style:dashed}.fl .n .ck{position:absolute;top:6px;right:10px;color:#2DE0D0;font-size:12px}.fl .n.ok{border-color:#2DE0D0}.fl .n.dm.ok i{border-color:#2DE0D0}' +
    '.fl .ar{position:absolute;height:2px;background:#2C4A78}.fl .ar:after{content:"";position:absolute;right:-1px;top:-5px;border:6px solid transparent;border-left:8px solid #2C4A78;border-right:0}' +
    '.fl .vb{position:absolute;width:10px;background:linear-gradient(#C9A24A,#8C6E2A);border-radius:5px;opacity:.7}' +
    '.fl .dim .n:not(.hi){opacity:.25}.fl .n.hi{box-shadow:0 0 0 3px #2DE0D0,0 0 28px rgba(45,224,208,.45)}.fl .n.dm.hi{box-shadow:none}.fl .n.dm.hi i{box-shadow:0 0 0 3px #2DE0D0,0 0 28px rgba(45,224,208,.45)}' +
    '.fl .dr{position:absolute;right:0;top:0;bottom:0;width:min(440px,100%);background:#0B1B36;border-left:1px solid #2C4A78;padding:16px;overflow:auto;transform:translateX(105%);transition:transform .25s;z-index:5}.fl .dr.on{transform:none}' +
    '.fl .dr h2{font:800 19px Montserrat,sans-serif;margin:0 0 4px;color:#F3DC97;padding-right:44px}.fl .dr .x{position:absolute;right:12px;top:12px;width:40px;height:40px}' +
    '.fl .dr p.m{color:#9FB2CF;margin:0 0 12px}.fl .tk{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid rgba(44,74,120,.5)}' +
    '.fl .tk input{width:22px;height:22px;flex:none;accent-color:#2DE0D0}.fl .tk.ok span{color:#9FB2CF;text-decoration:line-through}.fl .tk .del{margin-left:auto;background:none;border:0;color:#9FB2CF;cursor:pointer;font-size:16px}' +
    '.fl .fg{display:flex;flex-direction:column;gap:3px;margin:8px 0}.fl .fg label{font-size:12px;color:#9FB2CF}.fl .fg input,.fl .fg select,.fl .fg textarea{width:100%;min-height:40px;background:#07142A;border:1px solid #2C4A78;border-radius:10px;padding:8px 10px;font-size:16px}' +
    '.fl .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.fl .bx{border:1px solid #2C4A78;border-radius:12px;padding:10px 12px;margin:12px 0}.fl .bx h4{margin:0 0 4px;color:#F3DC97;font:700 14px Montserrat,sans-serif}' +
    '.fl .pg{height:8px;border-radius:4px;background:#13305A;overflow:hidden;margin:6px 0 10px}.fl .pg i{display:block;height:100%;background:linear-gradient(90deg,#2DE0D0,#F3DC97)}.fl .nt{font-size:12px;color:#9FB2CF;margin-top:10px}' +
    '.fl .row2{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}';
  function mount(el, store, opts) {
    opts = opts || {};
    if (!document.getElementById('flcss')) { var s = document.createElement('style'); s.id = 'flcss'; s.textContent = CSS; document.head.appendChild(s) }
    var data = store.get() || {}; data.goals = data.goals || []; data.cur = data.cur || 0;
    var sel = null, ro = null;
    el.innerHTML = '<div class="fl"><div class="tb"><h3 id="flt"></h3><select class="b" id="flg" aria-label="Goal"></select><button class="b y" id="fln">+ New goal</button><button class="b" id="fle">✏️ Edit goal &amp; stages</button>' + (opts.close ? '<button class="b" id="flc">✕ Close</button>' : '') + '</div><div class="st" id="fls"><div class="bd" id="flb"></div><aside class="dr" id="fld"><button class="b x" id="flx" aria-label="Close panel">✕</button><div id="flk"></div></aside></div></div>';
    var q = function (id) { return el.querySelector('#' + id) };
    var G = function () { return data.goals[data.cur] };
    var put = function () { store.set(data) };
    function bar() {
      q('flg').innerHTML = data.goals.map(function (g, i) { return '<option value="' + i + '"' + (i === data.cur ? ' selected' : '') + '>' + esc(g.name) + '</option>' }).join('');
      q('flg').style.display = data.goals.length > 1 ? '' : 'none';
      q('flt').textContent = G() ? '🗺️ ' + G().name : '🗺️ Goal flowchart';
    }
    function setup(isNew) {
      var g = isNew ? null : G(), pro = g ? g.pro : (opts.pro || 'custom');
      var h = '<h2>' + (isNew ? 'Your goal' : 'Edit goal') + '</h2><p class="m">Pick your profession and your goal: the board breaks it into weeks, stages and small tasks. You can change every part after.</p>' +
        '<div class="fg"><label for="fpn">Goal</label><input id="fpn" maxlength="70" value="' + esc(g ? g.name : (opts.name || 'My goal')) + '"></div>' +
        '<div class="fg"><label for="fpp">Profession</label><select id="fpp">' + Object.keys(T).filter(function (k) { return opts.admin || k !== 'realestate' }).map(function (k) { return '<option value="' + k + '"' + (k === pro ? ' selected' : '') + '>' + T[k].label + '</option>' }).join('') + '</select></div>' +
        '<div class="g2"><div class="fg"><label for="fpa">Target (AED)</label><input id="fpa" type="number" min="1000" value="' + (g ? g.amt : (opts.amt || 1000000)) + '"></div><div class="fg"><label for="fpd">Days</label><input id="fpd" type="number" min="7" max="3650" value="' + (g ? g.days : (opts.days || 45)) + '"></div></div>' +
        '<div class="g2" id="fpre"><div class="fg"><label for="fpc">Commission %</label><input id="fpc" type="number" step="0.5" value="' + (g ? g.cp || 4 : 4) + '"></div><div class="fg"><label for="fps">Your share %</label><input id="fps" type="number" step="5" value="' + (g ? g.sh || 60 : 60) + '"></div></div>' +
        '<div class="fg" id="fpvw"><label for="fpv">Average value of one <span id="fpu"></span> (AED)</label><input id="fpv" type="number" min="1" value="' + (g && g.value ? g.value : '') + '"></div>' +
        '<button class="b y" id="fpgo" style="width:100%;margin-top:8px">' + (opts.admin ? 'Break it down →' : 'Next: my numbers →') + '</button>' + (g ? '<p class="nt">This starts the goal again: weeks, stages and ticks are reset.</p>' : (opts.admin ? '' : '<p class="nt">Next you’ll see sample stages and tasks for your profession. Change them to fit you, and type your own numbers.</p>'));
      if (g && !g.own) h += stageEditor(g);
      drawer(h);
      function sync() { var p = q('fpp').value, t = T[p]; q('fpre').style.display = p === 'realestate' ? '' : 'none'; q('fpvw').style.display = !opts.admin || p === 'realestate' || SHARE({ cols: t.cols }) ? 'none' : ''; q('fpu').textContent = t.result; if (!q('fpv').value || !g || g.pro !== p) q('fpv').value = t.value || '' }
      q('fpp').onchange = sync; sync();
      q('fpgo').onclick = function () {
        var ng = { name: q('fpn').value.trim() || 'My goal', pro: q('fpp').value, amt: Math.max(1000, +q('fpa').value || 1e6), days: Math.max(7, Math.min(3650, +q('fpd').value || 45)), cp: +q('fpc').value || 4, sh: +q('fps').value || 60, value: +q('fpv').value || 0 };
        if (opts.admin) plan(ng); else blank(ng);
        if (isNew || !g) { data.goals.push(ng); data.cur = data.goals.length - 1 } else data.goals[data.cur] = ng;
        put(); sel = null; closeDr(); bar(); draw(); if (ng.own) nums(ng); if (opts.onGoal) try { opts.onGoal(ng) } catch (e) {}
      };
      if (g) wireStages(g);
    }
    function nums(g) {
      var t = T[g.pro] || T.custom, r0 = g.rows[0] || {}, same = function (ci) { var v = g.rows.map(function (r) { return ci < 0 ? r.n : r.c[ci] }); return v.every(function (x) { return x === v[0] }) ? (v[0] == null ? '' : v[0]) : '' };
      var sameV = (function () { var v = g.rows.map(function (r) { return r.value }); return v.every(function (x) { return x === v[0] }) ? (v[0] == null ? '' : v[0]) : '' })();
      var h = '<h2>My numbers</h2><p class="m">' + esc(g.name) + ' · AED ' + fmt(g.amt) + ' in ' + g.days + ' days (' + g.rows.length + ' weeks). The stages and tasks are samples: rename them, rewrite the tasks and type your own weekly numbers. Your chart appears when every number is filled in.</p>';
      g.cols.forEach(function (c, i) {
        if (c.m === 'result') return;
        h += '<div class="bx"><div class="g2"><div class="fg"><label for="fc' + i + '">Stage ' + (i + 1) + '</label><input id="fc' + i + '" value="' + esc(c.l) + '"></div><div class="fg"><label for="fu' + i + '">Counted in</label><input id="fu' + i + '" value="' + esc(c.u || '') + '" placeholder="e.g. calls"></div></div>' +
          '<div class="fg"><label for="fr' + i + '">How many each week?</label><input id="fr' + i + '" type="number" min="0" inputmode="numeric" value="' + same(i) + '" placeholder="Your number"></div>' +
          '<div class="fg"><label for="ft' + i + '">Tasks (samples: edit, one per line; {n} = your weekly number)</label><textarea id="ft' + i + '" rows="3">' + esc((c.t || []).join('\n')) + '</textarea></div></div>';
      });
      var ri = g.cols.length - 1, rc = g.cols[ri];
      h += '<div class="bx"><h4>Final result</h4><div class="g2"><div class="fg"><label for="fc' + ri + '">Stage name</label><input id="fc' + ri + '" value="' + esc(rc.l) + '"></div><div class="fg"><label for="fwl">One result is a…</label><input id="fwl" value="' + esc(r0.label || t.result) + '"></div></div>' +
        '<div class="g2"><div class="fg"><label for="fwn">How many each week?</label><input id="fwn" type="number" min="0" value="' + same(-1) + '" placeholder="Your number"></div><div class="fg"><label for="fwv">AED value of each</label><input id="fwv" type="number" min="0" value="' + sameV + '" placeholder="Your number"></div></div>' +
        '<div class="fg"><label for="ft' + ri + '">Tasks (samples)</label><textarea id="ft' + ri + '" rows="3">' + esc((rc.t || []).join('\n')) + '</textarea></div></div>';
      h += '<div class="bx"><h4>Goal &amp; sections</h4><div class="fg"><label for="fpn">Goal</label><input id="fpn" maxlength="70" value="' + esc(g.name) + '"></div><div class="g2"><div class="fg"><label for="fpa">Target (AED)</label><input id="fpa" type="number" value="' + g.amt + '"></div><div class="fg"><label for="fss">Weeks per section</label><input id="fss" type="number" min="1" max="12" value="' + g.secSize + '"></div></div>';
      for (var sI = 0; sI < Math.ceil(g.rows.length / g.secSize); sI++) h += '<div class="fg"><label for="fsn' + sI + '">Section ' + String.fromCharCode(65 + sI) + ' name</label><input id="fsn' + sI + '" maxlength="30" value="' + esc((g.secNames || [])[sI] || '') + '" placeholder="e.g. Month 1"></div>';
      h += '</div><p class="nt" id="fmiss"></p><button class="b y" id="fsv" style="width:100%">Show my goal chart →</button><p class="nt">Leave a number empty to keep different numbers per week (set them by tapping a week on the chart).</p>';
      drawer(h);
      q('fsv').onclick = function () {
        g.cols.forEach(function (c, i) { c.l = q('fc' + i).value.trim() || c.l; c.t = q('ft' + i).value.split('\n').map(function (x) { return x.trim() }).filter(Boolean); if (c.m === 'wk') { c.u = q('fu' + i).value.trim(); var v = q('fr' + i).value; if (v !== '') g.rows.forEach(function (r) { r.c[i] = Math.max(0, +v) }) } });
        var lb = q('fwl').value.trim(), n = q('fwn').value, v = q('fwv').value;
        g.rows.forEach(function (r) { if (lb) r.label = lb; if (n !== '') r.n = Math.max(0, Math.round(+n)); if (v !== '') r.value = Math.max(0, +v) });
        g.name = q('fpn').value.trim() || g.name; g.amt = Math.max(1, +q('fpa').value || g.amt);
        g.secSize = Math.max(1, Math.min(12, Math.round(+q('fss').value || g.secSize))); g.secNames = []; for (var k = 0; q('fsn' + k); k++) g.secNames[k] = q('fsn' + k).value.trim();
        put(); bar(); var m = missing(g);
        if (m) { q('fmiss').textContent = m + ' number' + (m > 1 ? 's are' : ' is') + ' still empty: fill in every “How many” and “AED value”.'; q('fmiss').style.color = '#ff8fb0'; draw(); return }
        closeDr();
      };
    }
    function stageEditor(g) {
      var h = '<div class="bx"><h4>Stages (columns)</h4><p class="nt" style="margin:0 0 6px">Rename a stage, change how many it needs per ' + esc((T[g.pro] || T.custom).result) + ', and edit its tasks, one per line. {n} is the week’s number, {d} per day.</p>';
      g.cols.forEach(function (c, i) {
        h += '<div class="bx"><div class="g2"><div class="fg"><label for="fc' + i + '">Stage ' + (i + 1) + '</label><input id="fc' + i + '" value="' + esc(c.l) + '"></div>' +
          (c.m === 'ratio' || c.m === 'fixed' || c.m === 'share' ? '<div class="fg"><label for="fr' + i + '">' + (c.m === 'ratio' ? 'Per 1 ' + esc((T[g.pro] || T.custom).result) : c.m === 'share' ? 'Share of the week (0–1)' : 'Each week') + '</label><input id="fr' + i + '" type="number" step="any" value="' + c.per + '"></div>' : '<div></div>') +
          '</div><div class="fg"><label for="ft' + i + '">Tasks</label><textarea id="ft' + i + '" rows="3">' + esc((c.t || []).join('\n')) + '</textarea></div></div>';
      });
      h += '</div><div class="bx"><h4>Sections</h4><div class="fg"><label for="fss">Weeks per section</label><input id="fss" type="number" min="1" max="12" value="' + g.secSize + '"></div>';
      for (var s = 0; s < Math.ceil(g.rows.length / g.secSize); s++) h += '<div class="fg"><label for="fsn' + s + '">Section ' + String.fromCharCode(65 + s) + ' name</label><input id="fsn' + s + '" maxlength="30" value="' + esc((g.secNames || [])[s] || '') + '" placeholder="Section ' + String.fromCharCode(65 + s) + '"></div>';
      return h + '<button class="b y" id="fsv" style="width:100%">Save stages &amp; sections</button></div>';
    }
    function wireStages(g) {
      q('fsv').onclick = function () {
        g.cols.forEach(function (c, i) { c.l = q('fc' + i).value.trim() || c.l; var r = q('fr' + i); if (r && r.value !== '') c.per = Math.max(0, +r.value); c.t = q('ft' + i).value.split('\n').map(function (s) { return s.trim() }).filter(Boolean) });
        g.secSize = Math.max(1, Math.min(12, Math.round(+q('fss').value || g.secSize)));
        g.secNames = []; for (var s = 0; q('fsn' + s); s++) g.secNames[s] = q('fsn' + s).value.trim();
        put(); closeDr(); draw();
      };
    }
    function drawer(h) { q('flk').innerHTML = h; q('fld').classList.add('on'); q('fld').scrollTop = 0 }
    function closeDr() { sel = null; q('fld').classList.remove('on'); draw() }
    function keyRel(k) {
      if (!sel) return false; if (k === sel) return true; var a = sel.split(':'), b = k.split(':'), g = G();
      if (a[0] === 'res' || a[0] === 'tot') return b[0] === a[0];
      if (a[0] === 'sec') return (b[0] === 'sec' && b[1] === a[1]) || (b[0] === 'c' && Math.floor(+b[2] / g.secSize) === +a[1]);
      return b[0] === 'c' && b[2] === a[2];
    }
    function nodeTasks(k) {
      var g = G(), p = k.split(':'), l = [], t = '', m = '';
      if (p[0] === 'c') { var c = g.cols[+p[1]], r = g.rows[+p[2]]; t = PU(g).n + ' ' + (+p[2] + 1) + ' · ' + c.l; var n = cnt(g, c, r, +p[1]);
        m = c.m === 'result' ? r.n + ' × ' + r.label + ' = AED ' + fmt(val(g, r)) + (g.pro === 'realestate' ? ' (AED ' + aed(r.price) + '+ at ' + g.cp + '%, your ' + g.sh + '%)' : '') : c.m === 'list' ? (r.notes || 'Add the projects in the week settings below.') : fmt(n) + ' ' + (c.u || '') + ' this week.';
        if (c.sh === 'dia' && +p[1] > 0) { var pv = g.cols[+p[1] - 1], nx = g.cols[+p[1] + 1], re2 = g.pro === 'realestate' && +p[1] === 1;
          m += ' Decision: Yes, ' + fmt(n) + ' ' + (c.u || '') + ' reached → go on to ' + (nx ? nx.l : 'the next step') + '. No → go back to ' + pv.l + (re2 ? ' and bring in 800 more raw leads (100 raw ≈ 5 qualified), until you have ' + fmt(n) + ' qualified.' : ' and repeat until you reach ' + fmt(n) + '.') }
        l = tasks(g, +p[1], r) }
      else if (p[0] === 'sec') { var a = +p[1] * g.secSize, rs = g.rows.slice(a, a + g.secSize); t = (g.secNames || [])[+p[1]] || 'Section ' + String.fromCharCode(65 + +p[1]); m = 'AED ' + fmt(rs.reduce(function (s, r) { return s + val(g, r) }, 0)) + ' from ' + PU(g).l + 's ' + (a + 1) + '–' + (a + rs.length) + '.'; l = rs.map(function (r, j) { return PU(g).n + ' ' + (a + j + 1) + ': ' + r.n + ' × ' + r.label + ' = AED ' + fmt(val(g, r)) }) }
      else if (p[0] === 'res') { t = g.name; m = 'Plan total AED ' + fmt(tot(g)) + ' against a target of AED ' + fmt(g.amt) + '.'; l = g.rows.map(function (r, j) { return PU(g).n + ' ' + (j + 1) + ' done' }) }
      else { t = 'Totals'; m = g.cols.map(function (c, ci) { return fmt(g.rows.reduce(function (s, r) { return s + cnt(g, c, r, ci) }, 0)) + ' ' + (c.m === 'result' ? (T[g.pro] || T.custom).result + 's' : c.u || '') }).join(' · '); l = ['Review this board every Sunday evening', 'Move unfinished tasks to next week'] }
      return { t: t, m: m, l: l.concat((g.extra || {})[k] || []) };
    }
    function open(k) {
      sel = k; var g = G(), d = (g.done || {})[k] || [], o = nodeTasks(k), c = o.l.filter(function (_, j) { return d[j] }).length, base = o.l.length - ((g.extra || {})[k] || []).length;
      var h = '<h2>' + esc(o.t) + '</h2><p class="m">' + esc(o.m) + '</p><div class="pg"><i style="width:' + (o.l.length ? c / o.l.length * 100 : 0) + '%"></i></div>' +
        o.l.map(function (x, j) { return '<label class="tk' + (d[j] ? ' ok' : '') + '"><input type="checkbox" data-j="' + j + '"' + (d[j] ? ' checked' : '') + '><span>' + esc(x) + '</span>' + (j >= base ? '<button class="del" data-x="' + (j - base) + '" aria-label="Remove task">✕</button>' : '') + '</label>' }).join('') +
        '<div class="row2"><input id="fat" class="b" style="flex:1;min-width:0;font-weight:400" placeholder="Add your own task" maxlength="120"><button class="b y" id="faa">Add</button></div>';
      var p = k.split(':');
      if (p[0] === 'c') { var r = g.rows[+p[2]], re = g.pro === 'realestate';
        h += '<div class="bx"><h4>Week ' + (+p[2] + 1) + ' settings</h4><div class="fg"><label for="fwl">Result type</label><input id="fwl" value="' + esc(r.label) + '"></div><div class="g2"><div class="fg"><label for="fwv">' + (re ? 'Min price (AED)' : 'Value each (AED)') + '</label><input id="fwv" type="number" value="' + (re ? r.price : r.value) + '"></div><div class="fg"><label for="fwn">How many</label><input id="fwn" type="number" min="0" value="' + r.n + '"></div></div>' +
          (g.own ? '<div class="g2">' + g.cols.map(function (c, ci) { return c.m === 'wk' ? '<div class="fg"><label for="fwc' + ci + '">' + esc(c.l) + '</label><input id="fwc' + ci + '" type="number" min="0" value="' + (r.c[ci] == null ? '' : r.c[ci]) + '"></div>' : '' }).join('') + '</div>' : '') + '<div class="fg"><label for="fwo">' + (re ? 'Projects (comma separated)' : 'Notes') + '</label><input id="fwo" value="' + esc(r.notes || '') + '"></div><div class="row2"><button class="b y" id="fws">Update week</button><button class="b" id="fwa">+ Add a week</button>' + (g.rows.length > 1 ? '<button class="b" id="fwd">Remove week</button>' : '') + '</div></div>';
      }
      drawer(h); draw();
      el.querySelectorAll('#flk input[type=checkbox]').forEach(function (cb) { cb.onchange = function () { g.done = g.done || {}; (g.done[k] = g.done[k] || [])[+cb.dataset.j] = cb.checked; put(); var o2 = nodeTasks(k), d2 = g.done[k]; if (cb.checked && window.FX && o2.l.every(function (_, j) { return d2[j] })) FX.win(k === 'res:0' ? 'Goal achieved! 🏆' : 'All done: ' + o2.t + ' 🎉', k === 'res:0' ? g.name : 'One step closer to ' + g.name); open(k) } });
      el.querySelectorAll('#flk .del').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); g.extra[k].splice(+b.dataset.x, 1); if (g.done[k]) g.done[k].splice(base + +b.dataset.x, 1); put(); open(k) } });
      q('faa').onclick = function () { var v = q('fat').value.trim(); if (!v) return; g.extra = g.extra || {}; (g.extra[k] = g.extra[k] || []).push(v); put(); open(k) };
      q('fat').onkeydown = function (e) { if (e.key === 'Enter') q('faa').click() };
      if (q('fws')) {
        var i = +p[2];
        q('fws').onclick = function () { var r = g.rows[i]; r.label = q('fwl').value.trim() || r.label; var v = Math.max(0, +q('fwv').value || 0); if (g.pro === 'realestate') r.price = v; else r.value = v; r.n = Math.max(0, Math.round(+q('fwn').value || 0)); r.notes = q('fwo').value.trim(); if (g.own) g.cols.forEach(function (c, ci) { var e = q('fwc' + ci); if (e) r.c[ci] = e.value === '' ? null : Math.max(0, +e.value) }); put(); open(k) };
        q('fwa').onclick = function () { if (g.rows.length >= 16) return; g.rows.splice(i + 1, 0, JSON.parse(JSON.stringify(g.rows[i]))); put(); open('c:0:' + (i + 1)) };
        if (q('fwd')) q('fwd').onclick = function () { g.rows.splice(i, 1); g.done = {}; put(); closeDr() };
      }
    }
    function draw() {
      var g = G(), b = q('flb'); if (!g) { b.innerHTML = ''; return }
      if (g.own && missing(g)) { b.style.width = '900px'; b.style.height = '420px'; b.classList.remove('dim'); b.innerHTML = '<div class="n res" data-k="nums" tabindex="0" style="left:300px;top:40px;width:300px;height:300px"><small style="color:#EAF0FA;font-size:14px">' + esc(g.name) + '</small><b style="font-size:24px">Add your numbers</b><small>' + missing(g) + ' still empty</small><small style="margin-top:8px;color:#F3DC97">Tap to fill them in</small></div>'; fit(); return }
      var C = g.cols, W = g.rows.length, RH = 160, TOP = 70, X0 = 120, CW = 190, GAP = 50, x = function (i) { return X0 + i * (CW + GAP) };
      var xs = x(C.length) + 10, xr = xs + 230, BW = xr + 290, h = '';
      C.forEach(function (c, i) { h += '<div class="hd" style="left:' + (x(i) - 15) + 'px;top:12px;width:' + (CW + 30) + 'px">' + esc(c.l) + '</div>' });
      h += '<div class="hd" style="left:' + xs + 'px;top:12px;width:180px">Sections</div>';
      var pc = function (k) { var o = nodeTasks(k), d = (g.done || {})[k] || [], c = o.l.filter(function (_, j) { return d[j] }).length; return [c, o.l.length] };
      var node = function (k, cls, X, Y, w, hh, inner) { var p = pc(k); return '<div class="n ' + cls + (p[1] && p[0] === p[1] ? ' ok' : '') + (keyRel(k) ? ' hi' : '') + '" tabindex="0" data-k="' + k + '" style="left:' + X + 'px;top:' + Y + 'px;width:' + w + 'px;height:' + hh + 'px">' + (cls === 'dm' ? '<i></i>' : '') + inner + (p[0] ? '<span class="ck">' + p[0] + '/' + p[1] + '</span>' : '') + '</div>' };
      g.rows.forEach(function (r, ri) {
        var y = TOP + ri * RH + 10;
        h += '<div class="wk" style="left:0;top:' + (y + 30) + 'px;width:' + (X0 - 20) + 'px">' + PU(g).n + ' ' + (ri + 1) + '</div>';
        C.forEach(function (c, ci) {
          var n = cnt(g, c, r, ci), dm = c.sh === 'dia', inner;
          if (c.m === 'result') inner = '<b>' + r.n + ' × ' + esc(r.label) + '</b><small><span style="color:#F3DC97">AED ' + fmt(val(g, r)) + '</span></small>';
          else if (c.m === 'list') inner = '<b>' + n + ' ' + esc(c.u || '') + '</b><small>' + esc((r.notes || '').slice(0, 48)) + ((r.notes || '').length > 48 ? '…' : '') + '</small>';
          else inner = '<b>' + (c.m === 'share' ? 'AED ' : '') + fmt(n) + '</b><small>' + esc(c.u || '') + '</small>';
          if (ci === 0 && g.pro === 'realestate' && c.m === 'ratio') inner += '<small style="color:#F3DC97">100 raw ≈ 5 qualified</small>';
          if (dm && c.m !== 'result') inner = '<b>' + (c.m === 'share' ? 'AED ' : '') + fmt(n) + '</b><small>' + esc(c.u || '') + '?</small>';
          h += node('c:' + ci + ':' + ri, dm ? 'dm' : '', dm ? x(ci) + 30 : x(ci), dm ? y - 6 : y, dm ? 130 : CW, dm ? 100 : 88, inner);
          if (dm && ci > 0) {   // decision: No loops back to the step before, Yes carries on
            var bx = x(ci - 1) + CW / 2, dx = x(ci) + 95;
            h += '<div style="position:absolute;left:' + bx + 'px;top:' + (y - 34) + 'px;width:' + (dx - bx) + 'px;height:30px;border-top:2px dashed #ff8fb0;border-left:2px dashed #ff8fb0;border-right:2px dashed #ff8fb0;border-radius:8px 8px 0 0;pointer-events:none"></div>' +
              '<div style="position:absolute;left:' + (bx - 6) + 'px;top:' + (y - 10) + 'px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #ff8fb0;pointer-events:none"></div>' +
              '<div style="position:absolute;left:' + (dx - 22) + 'px;top:' + (y - 46) + 'px;padding:1px 9px;border-radius:8px;background:#ff8fb0;color:#0B1F3A;font:800 12px Montserrat,system-ui,sans-serif;pointer-events:none">No</div>' +
              '<div style="position:absolute;left:' + (x(ci) + 158) + 'px;top:' + (y + 22) + 'px;padding:1px 8px;border-radius:8px;background:#3ce6d2;color:#0B1F3A;font:800 12px Montserrat,system-ui,sans-serif;pointer-events:none">Yes</div>';
          }
          if (ci < C.length - 1) { var a = dm ? x(ci) + 155 : x(ci) + CW, bb = C[ci + 1].sh === 'dia' ? x(ci + 1) + 45 : x(ci + 1); h += '<div class="ar" style="left:' + (a + 4) + 'px;top:' + (y + 44) + 'px;width:' + Math.max(8, bb - a - 14) + 'px"></div>' }
        });
      });
      var ns = Math.ceil(W / g.secSize);
      for (var s = 0; s < ns; s++) {
        var a = s * g.secSize, e = Math.min(W, a + g.secSize) - 1, y1 = TOP + a * RH + 40, y2 = TOP + e * RH + 60, mid = (y1 + y2) / 2, amt = g.rows.slice(a, e + 1).reduce(function (t, r) { return t + val(g, r) }, 0);
        h += '<div class="vb" style="left:' + (xs - 30) + 'px;top:' + y1 + 'px;height:' + Math.max(20, y2 - y1) + 'px"></div><div class="ar" style="left:' + (xs - 18) + 'px;top:' + mid + 'px;width:12px"></div>';
        h += node('sec:' + s, 'sec', xs, mid - 55, 180, 110, '<small style="color:#F3DC97">' + esc((g.secNames || [])[s] || 'Section ' + String.fromCharCode(65 + s)) + '</small><b>' + aed(amt) + '</b><small>AED</small>');
      }
      var T0 = tot(g), bh = TOP + W * RH, ry = Math.max(TOP, bh / 2 - 130);
      h += '<div class="vb" style="left:' + (xs + 195) + 'px;top:' + (TOP + 40) + 'px;height:' + Math.max(40, bh - TOP - 80) + 'px"></div><div class="ar" style="left:' + (xs + 207) + 'px;top:' + (ry + 130) + 'px;width:' + (xr - xs - 217) + 'px"></div>';
      h += node('res:0', 'res', xr, ry, 260, 260, '<small style="color:#EAF0FA;font-size:14px">' + (T0 >= g.amt ? 'Goal reached on paper' : 'AED ' + aed(g.amt - T0) + ' still to plan') + '</small><b>AED ' + aed(T0) + '</b><small>in ' + g.days + ' days</small><small style="margin-top:6px;color:#F3DC97">' + esc(g.name) + '</small>');
      var ty = bh + 8; h += '<div class="wk" style="left:0;top:' + (ty + 20) + 'px;width:' + (X0 - 20) + 'px">Total</div>';
      C.forEach(function (c, ci) { var sm = g.rows.reduce(function (t, r) { return t + (c.m === 'result' ? r.n : cnt(g, c, r, ci)) }, 0); h += node('tot:0', 'tot', x(ci), ty, CW, 60, '<b>' + (c.m === 'share' ? 'AED ' : '') + fmt(sm) + ' ' + esc(c.m === 'result' ? (T[g.pro] || T.custom).result + 's' : c.m === 'share' ? '' : c.u || '') + '</b>') });
      b.style.width = BW + 'px'; b.style.height = (ty + 80) + 'px'; b.innerHTML = h; b.classList.toggle('dim', !!sel); fit();
    }
    function fit() { var st = q('fls'), b = q('flb'); if (!st || !b.style.width) return; var s = Math.min(st.clientWidth / parseFloat(b.style.width), st.clientHeight / parseFloat(b.style.height)); b.style.transform = 'scale(' + s + ')'; b.style.left = Math.max(0, (st.clientWidth - parseFloat(b.style.width) * s) / 2) + 'px' }
    if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(q('fls')) } else window.addEventListener('resize', fit);
    q('flb').addEventListener('click', function (e) { var n = e.target.closest('.n'); if (n) { if (n.dataset.k === 'nums') nums(G()); else open(n.dataset.k) } });
    q('flb').addEventListener('keydown', function (e) { var n = e.target.closest('.n'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(n.dataset.k) } });
    q('fls').addEventListener('click', function (e) { if (e.target === q('fls') || e.target === q('flb')) closeDr() });
    q('flx').onclick = closeDr; q('fln').onclick = function () { setup(true) }; q('fle').onclick = function () { var g = G(); if (!g) setup(true); else if (g.own) nums(g); else setup(false) };
    q('flg').onchange = function () { data.cur = +q('flg').value; put(); sel = null; q('fld').classList.remove('on'); bar(); draw() };
    if (opts.close) q('flc').onclick = function () { if (ro) ro.disconnect(); opts.close() };
    bar(); draw(); if (!G()) setup(true);
  }
  window.FLOW = { mount: mount, plan: plan, T: T };
})();
