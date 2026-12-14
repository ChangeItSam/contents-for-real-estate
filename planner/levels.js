/* LVL — career and study goals measured in LEVELS, not AED (Sam, 14 Dec 2026).
   e.g. "Achieve Dr. in Real Estate": a ladder of levels (accepted → enrolled → modules → proposal approved → research → thesis → viva → Dr.),
   plus 5 major parameters to push every day or week (study hours, papers read, words written, supervisor meetings, fees fund in AED).
   Asked as an interview with a "why I'm asking" note every 3 questions. Progress = levels done; the 5 parameters become meters on Home. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function td() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function num(v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 }
  function f(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  // kinds: [title, example goal, levels, 5 parameters [icon, name, target, per d|w|m, unit]]
  var K = {
    doc: ['🎓 Doctorate (DBA / PhD)', 'Achieve Dr. in Real Estate (DBA)',
      ['Accepted into the programme', 'Enrolled and first fees paid', 'Induction and research-methods module passed', 'Taught modules / semester 1 passed', 'Taught modules / semester 2 passed', 'Research topic and question agreed with supervisor', 'Research proposal approved', 'Ethics approval received', 'Literature review written', 'Survey / interviews done (data collected)', 'Analysis and findings written', 'Full thesis draft to supervisor', 'Thesis submitted', 'Viva / defence passed', 'Corrections approved', 'Graduated: Dr. 🎓'],
      [['⏱️', 'Study hours', 10, 'w', 'hours'], ['📚', 'Papers and articles read', 5, 'w', 'papers'], ['✍️', 'Words written', 2000, 'w', 'words'], ['🧑‍🏫', 'Supervisor meetings', 1, 'm', 'meetings'], ['💰', 'Fees fund', 2500, 'm', 'AED']]],
    deg: ['🎓 Master\'s / Bachelor\'s degree', 'Complete my MBA',
      ['Application sent', 'Admission / offer received', 'Enrolled and fees paid', 'Semester 1 passed', 'Semester 2 passed', 'Semester 3 passed', 'Semester 4 passed', 'Dissertation / capstone approved', 'Dissertation submitted', 'Graduated 🎓'],
      [['⏱️', 'Study hours', 8, 'w', 'hours'], ['🏫', 'Lectures attended', 3, 'w', 'lectures'], ['📝', 'Assignments submitted', 2, 'm', 'assignments'], ['🔁', 'Revision sessions', 3, 'w', 'sessions'], ['💰', 'Fees fund', 2000, 'm', 'AED']]],
    cert: ['📜 Professional certificate / licence', 'Pass my RERA / ACCA / CFA exam',
      ['Registered', 'Study plan made', 'Module 1 done', 'Module 2 done', 'Module 3 done', 'First mock exam passed', 'Exam booked', 'Exam passed', 'Certificate received 📜'],
      [['⏱️', 'Study hours', 6, 'w', 'hours'], ['❓', 'Practice questions', 30, 'd', 'questions'], ['📖', 'Chapters finished', 2, 'w', 'chapters'], ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['💰', 'Exam fees fund', 500, 'm', 'AED']]],
    promo: ['🚀 Promotion / new role', 'Become Sales Manager by 2027',
      ['Told my manager what I want', 'Skills gap list agreed', 'Course or certificate done', 'Big project delivered', 'Results shown in review', 'Acting in the role', 'Promoted 🚀'],
      [['⏱️', 'Skill-building hours', 4, 'w', 'hours'], ['🏅', 'Wins written down', 2, 'w', 'wins'], ['🧭', 'Mentor / manager talks', 2, 'm', 'talks'], ['🤝', 'Networking chats', 2, 'w', 'chats'], ['📚', 'Course modules', 1, 'w', 'modules']]],
    biz: ['🏢 Start a business', 'Launch my own agency',
      ['Idea written down', '20 customer conversations', 'Business plan done', 'Licence issued', 'First paying customer', '10 customers', 'Break-even month', 'Profitable 🏢'],
      [['🗣️', 'Customer conversations', 5, 'w', 'talks'], ['⏱️', 'Hours on the business', 10, 'w', 'hours'], ['📣', 'Content posts', 3, 'w', 'posts'], ['✉️', 'Outreach messages', 10, 'd', 'messages'], ['💰', 'Start-up fund', 3000, 'm', 'AED']]],
    book: ['✍️ Write a book', 'Publish my autobiography',
      ['Outline done', 'Chapter 1 written', 'Half the chapters written', 'Full first draft', 'Edited second draft', 'Cover and layout', 'Published ✍️', 'Launch done'],
      [['✍️', 'Words written', 500, 'd', 'words'], ['🪑', 'Writing sessions', 5, 'w', 'sessions'], ['🔍', 'Pages edited', 20, 'w', 'pages'], ['👂', 'Reader feedback', 2, 'm', 'readers'], ['💰', 'Publishing fund', 500, 'm', 'AED']]],
    own: ['🧩 Something else (my own levels)', 'My own career goal', ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Done 🏆'],
      [['⏱️', 'Hours of work on it', 5, 'w', 'hours'], ['✅', 'Tasks finished', 5, 'w', 'tasks'], ['🗣️', 'Talks with people who can help', 2, 'm', 'talks'], ['📚', 'Learning sessions', 2, 'w', 'sessions'], ['💰', 'Fund', 500, 'm', 'AED']]] };
  var ORDER = ['doc', 'deg', 'cert', 'promo', 'biz', 'book', 'own'];
  // every parameter anyone can pick from the drop-down (Sam, 14 Dec 2026): [icon, name, typical target, d|w|m, unit]
  var PRE = [['⏱️', 'Study hours', 10, 'w', 'hours'], ['📚', 'Papers and articles read', 5, 'w', 'papers'], ['✍️', 'Words written', 2000, 'w', 'words'], ['🧑‍🏫', 'Supervisor meetings', 1, 'm', 'meetings'],
    ['📋', 'Survey responses collected', 20, 'w', 'responses'], ['🎙️', 'Research interviews done', 2, 'w', 'interviews'], ['🔎', 'Research topics explored', 2, 'w', 'topics'], ['📝', 'Assignments submitted', 2, 'm', 'assignments'],
    ['🏫', 'Lectures attended', 3, 'w', 'lectures'], ['🔁', 'Revision sessions', 3, 'w', 'sessions'], ['📖', 'Chapters finished', 2, 'w', 'chapters'], ['❓', 'Practice questions', 30, 'd', 'questions'],
    ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['📄', 'Pages edited', 20, 'w', 'pages'], ['🎤', 'Conference talks / papers', 1, 'm', 'talks'], ['🧭', 'Mentor / manager talks', 2, 'm', 'talks'],
    ['🤝', 'Networking chats', 2, 'w', 'chats'], ['🏅', 'Wins written down', 2, 'w', 'wins'], ['🗣️', 'Customer conversations', 5, 'w', 'talks'], ['✉️', 'Outreach messages', 10, 'd', 'messages'],
    ['📣', 'Content posts', 3, 'w', 'posts'], ['✅', 'Tasks finished', 5, 'w', 'tasks'], ['🪑', 'Writing sessions', 5, 'w', 'sessions'], ['👂', 'Reader feedback', 2, 'm', 'readers'],
    ['💰', 'Fees fund', 2500, 'm', 'AED'], ['💰', 'Exam fees fund', 500, 'm', 'AED'], ['💰', 'Start-up fund', 3000, 'm', 'AED']];
  var PER = { d: 'a day', w: 'a week', m: 'a month' };
  var WHY = [['🪜', 'Why I\'m asking', 'A career goal is a ladder of levels. Knowing where you stand lets me date every level, so you always know the next step and when it\'s due.'],
    ['📏', 'Next: your 5 parameters', 'Levels are reached by effort you can count: hours, papers, words, meetings, money set aside. These 5 numbers become your meters on Home, with reminders.'],
    ['💰', 'Last: the money side', 'Fees are one parameter, not the goal. I\'ll set aside a little each month so money never stops a level.']];
  function guess(t) { t = String(t || '').toLowerCase(); return /doctor|dba|phd|dr\.?\b|doctoral/.test(t) ? 'doc' : /master|mba|bachelor|degree|diploma|semester|universit|college/.test(t) ? 'deg' : /certif|exam|licen|rera|acca|cfa|cpa|pmp|cips|course/.test(t) ? 'cert' : /promot|manager|director|head of|senior|new role|new job/.test(t) ? 'promo' : /business|company|start.?up|agency|shop/.test(t) ? 'biz' : /book|novel|autobiograph|memoir|publish/.test(t) ? 'book' : '' }
  function css() { if (window.GOALQ && GOALQ.css) GOALQ.css(); if (document.getElementById('lvcss')) return; var s = document.createElement('style'); s.id = 'lvcss';
    s.textContent = '.lv-l{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid rgba(255,255,255,.07)}.lv-l .d{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 12px Montserrat;border:2px solid rgba(243,196,72,.5);color:#F3DC97}' +
      '.lv-l.ok .d{background:#3ce67a;border-color:#3ce67a;color:#062}.lv-l.nx .d{background:#F3C448;border-color:#F3C448;color:#071124}.lv-l .t{flex:1;font:700 13.5px/1.35 Montserrat,system-ui}.lv-l small{color:#AFC0D8;font-weight:700}.lv-p{display:grid;grid-template-columns:44px 1fr 1fr;gap:6px;align-items:center;margin:10px 0;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08)}.lv-p [data-pn],.lv-p [data-ps]{grid-column:2/4}.lv-p [data-pt]{grid-column:2}.lv-p [data-pp]{grid-column:3}.lv-p [data-pi]{grid-row:1/3;text-align:center;font-size:20px}.lv-p .in,.lv-p .sel{margin:0;padding:8px;font-size:13.5px}';
    document.head.appendChild(s) }

  function spread(L, from, to) {   // date the levels evenly between now and the finish date
    var a = new Date(from + 'T00:00:00').getTime(), b = new Date((to || '') + '-28T00:00:00').getTime(); if (!(b > a)) b = a + 365 * 864e5 * 3;
    var open = L.filter(function (x) { return !x.done }), n = open.length; open.forEach(function (x, i) { var t = new Date(a + (b - a) * (i + 1) / n); x.by = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) });
  }
  function start(D, g, k, cb) {
    css(); var old = g.lad || {}, A = { k: old.kind || g.lk || guess(g.text) || '', prog: old.prog || '', lv: (old.levels || []).map(function (x) { return x.n }), at: -1, by: g.by || '', hw: old.hw || '', P: (old.params || []).map(function (p) { return [p.ic, p.n, p.of, p.per, p.u] }), cost: old.cost || '', saved: old.saved || '' };
    if (old.levels) A.at = old.levels.filter(function (x) { return x.done }).length - 1;
    if (!A.P.length && g.pm && g.pm.params && g.pm.params.length) A.P = g.pm.params.map(function (p) { return [p.ic, p.n, p.of, p.per, p.u] });   // the 5 parameters picked in the goal form
    var m = document.createElement('div'); m.className = 'ob-wel gq'; document.body.appendChild(m); var cur = 0;
    function kind() { return K[A.k] || K.own }
    function Q() { var q = ['k', 'prog', 'at', 'why0', 'by', 'lv', 'hw', 'why1', 'P', 'cost', 'res']; return q }
    function draw() {
      var L = Q(), x = L[cur], qs = L.filter(function (y) { return !/^why|res/.test(y) }), qn = qs.indexOf(x) + 1, h = '', nav = 1, cta = 'Next →', kk = kind();
      if (!A.lv.length && A.k) A.lv = kk[2].slice(); if (!A.P.length && A.k) A.P = kk[3].map(function (p) { return p.slice() });
      var head = '<div class="gq-bar"><i style="width:' + Math.round(cur / (L.length - 1) * 100) + '%"></i></div>' + (qn ? '<div class="gq-k">Question ' + qn + ' of ' + qs.length + '</div>' : '');
      if (x === 'k') { h = '<h2>What kind of career goal is it?</h2><p class="sub">Measured in levels, not money. Pick the closest; you can edit every level after.</p><div class="gq-ch">' + ORDER.map(function (o) { return '<button data-ch="' + o + '" class="' + (A.k === o ? 'on' : '') + '">' + K[o][0] + '<br><small style="font-weight:600;opacity:.75">e.g. ' + esc(K[o][1]) + '</small></button>' }).join('') + '</div>'; nav = 0 }
      else if (x === 'prog') h = '<h2>Which programme, course or role exactly?</h2><p class="sub">Name it, and where, e.g. "DBA in Real Estate at …". Being specific makes it real.</p><input class="in" id="gqv" maxlength="90" value="' + esc(A.prog) + '" placeholder="' + esc(kk[1]) + '">';
      else if (x === 'at') { h = '<h2>Where are you right now?</h2><p class="sub">Tap the last level you have already reached. Everything up to it is marked done.</p><div class="gq-ch">' + '<button data-at="-1" class="' + (A.at === -1 ? 'on' : '') + '">Not started yet</button>' + A.lv.map(function (n, i) { return '<button data-at="' + i + '" class="' + (A.at === i ? 'on' : '') + '">' + (i <= A.at ? '✅ ' : (i + 1) + '. ') + esc(n) + '</button>' }).join('') + '</div>'; nav = 0 }
      else if (/^why/.test(x)) { var w = WHY[+x.slice(3)]; h = '<div class="gq-why"><div class="e">' + w[0] + '</div><h2>' + esc(w[1]) + '</h2><p class="sub" style="font-size:14.5px">' + esc(w[2]) + '</p></div>'; cta = 'Continue →' }
      else if (x === 'by') h = '<h2>When do you want to reach the last level?</h2><p class="sub">Doctorates usually take 3 to 4 years part-time; a certificate 3 to 12 months. I\'ll date each level from today to then.</p><input class="in" type="month" id="gqv" value="' + esc(A.by) + '">';
      else if (x === 'lv') h = '<h2>Your levels, in order</h2><p class="sub">One per line. Rename, add or remove anything: your institution\'s real steps beat my guess.</p><textarea class="in" id="gqv" style="min-height:260px;font:600 13.5px/1.6 Montserrat,system-ui">' + esc(A.lv.join('\n')) + '</textarea>';
      else if (x === 'hw') h = '<h2>How many hours a week can you give it?</h2><p class="sub">Honest is better than heroic. Part-time study is often 10 to 15 hours a week.</p><div class="gq-n"><input class="in" id="gqv" inputmode="decimal" value="' + esc(A.hw || (A.P[0] && A.P[0][4] === 'hours' && A.P[0][3] === 'w' ? A.P[0][2] : '')) + '"><span>hours / week</span></div>';
      else if (x === 'P') h = '<h2>Your 5 major parameters</h2><p class="sub">The numbers that move you up the ladder. These become your meters on Home and your reminders. Pick each from the list, then set the target and how often.</p>' + A.P.map(function (p, i) { var known = PRE.some(function (z) { return z[1] === p[1] }); return '<div class="lv-p"><span class="in" data-pi="' + i + '" style="display:grid;place-items:center" aria-hidden="true">' + esc(p[0]) + '</span><select class="sel" data-ps="' + i + '" aria-label="Parameter ' + (i + 1) + '">' + PRE.map(function (z, j) { return '<option value="' + j + '"' + (z[1] === p[1] ? ' selected' : '') + '>' + z[0] + ' ' + esc(z[1]) + '</option>' }).join('') + '<option value="own"' + (known ? '' : ' selected') + '>✍️ My own…</option></select><input class="in" data-pn="' + i + '" value="' + esc(p[1]) + '" maxlength="40" aria-label="My own parameter" placeholder="Name it, e.g. Site visits" style="' + (known ? 'display:none;' : '') + 'grid-column:2/4"><input class="in" data-pt="' + i + '" inputmode="decimal" value="' + esc(p[2]) + '" aria-label="Target"><select class="sel" data-pp="' + i + '">' + ['d', 'w', 'm'].map(function (z) { return '<option value="' + z + '"' + (p[3] === z ? ' selected' : '') + '>' + PER[z] + '</option>' }).join('') + '</select></div>' }).join('') + '<p class="sub" style="font-size:12px">Ideas: survey responses collected, assignments submitted, lectures attended, research topics explored, conference papers.</p>';
      else if (x === 'cost') h = '<h2>What will it cost in total?</h2><p class="sub">Fees, books, travel, exam fees. Optional. I\'ll work out what to set aside each month so money never blocks a level.</p><div class="gq-n"><input class="in" id="gqv" inputmode="decimal" value="' + esc(A.cost) + '" placeholder="e.g. 120000"><span>AED total</span></div><div class="gq-n" style="margin-top:8px"><input class="in" id="gqs" inputmode="decimal" value="' + esc(A.saved) + '" placeholder="e.g. 20000"><span>AED already set aside</span></div>';
      else if (x === 'res') { h = result(); cta = '✅ Use this for my goal' }
      m.innerHTML = '<div style="text-align:left">' + head + h + '<div class="gq-nav">' + (cur ? '<button class="btn ghost" id="gqb">‹ Back</button>' : '') + (nav ? '<button class="btn" id="gqn">' + cta + '</button>' : '') + '</div><div class="sub" id="gqm" style="text-align:center;color:#ff9b9b;min-height:16px;margin-top:6px"></div><div style="text-align:center"><a href="#" id="gqx" class="sub" style="color:#9FB2CF">' + (x === 'res' ? 'Not now' : 'Finish later') + '</a></div></div>';
      var q = function (s) { return m.querySelector(s) }, msg = function (t) { q('#gqm').textContent = t }; m.firstChild.scrollTop = 0;
      [].forEach.call(m.querySelectorAll('[data-ch]'), function (b) { b.onclick = function () { var v = b.getAttribute('data-ch'); if (v !== A.k) { A.k = v; A.lv = []; if (!(g.pm && g.pm.params && g.pm.params.length)) A.P = []; A.at = -1 } cur++; draw() } });
      [].forEach.call(m.querySelectorAll('[data-ps]'), function (sl) { sl.onchange = function () { var i = +sl.getAttribute('data-ps'), own = sl.value === 'own', nm = m.querySelector('[data-pn="' + i + '"]'); nm.style.display = own ? '' : 'none'; if (own) { nm.value = ''; nm.focus(); m.querySelector('[data-pi="' + i + '"]').textContent = '📌'; return } var z = PRE[+sl.value]; m.querySelector('[data-pi="' + i + '"]').textContent = z[0]; m.querySelector('[data-pt="' + i + '"]').value = z[2]; m.querySelector('[data-pp="' + i + '"]').value = z[3] } });
      [].forEach.call(m.querySelectorAll('[data-at]'), function (b) { b.onclick = function () { A.at = +b.getAttribute('data-at'); cur++; draw() } });
      if (q('#gqb')) q('#gqb').onclick = function () { cur--; draw() };
      q('#gqx').onclick = function (e) { e.preventDefault(); m.remove(); cb && cb(false) };
      if (q('#gqn')) q('#gqn').onclick = function () { var v = q('#gqv') ? q('#gqv').value.trim() : '';
        if (x === 'prog') A.prog = v.slice(0, 90);
        else if (x === 'by') { if (!/^\d{4}-\d{2}$/.test(v)) return msg('Pick a month.'); A.by = v }
        else if (x === 'lv') { var L2 = v.split('\n').map(function (s) { return s.trim() }).filter(Boolean).slice(0, 40); if (L2.length < 2) return msg('Put at least 2 levels, one per line.'); A.lv = L2; if (A.at >= L2.length) A.at = L2.length - 1 }
        else if (x === 'hw') { A.hw = num(v); var hp = A.P.filter(function (p) { return p[4] === 'hours' })[0]; if (hp && A.hw) { hp[2] = A.hw; hp[3] = 'w' } }
        else if (x === 'P') { A.P.forEach(function (p, i) { var sv = q('[data-ps="' + i + '"]').value; if (sv === 'own') { p[0] = '📌'; p[1] = q('[data-pn="' + i + '"]').value.trim() || p[1]; p[4] = 'times' } else { var z = PRE[+sv]; p[0] = z[0]; p[1] = z[1]; p[4] = z[4] } p[2] = num(q('[data-pt="' + i + '"]').value) || p[2]; p[3] = q('[data-pp="' + i + '"]').value }) }
        else if (x === 'cost') { A.cost = num(v); A.saved = num(q('#gqs').value); var fp = A.P.filter(function (p) { return p[4] === 'AED' })[0], mo = A.by ? Math.max(1, (+A.by.slice(0, 4) - new Date().getFullYear()) * 12 + (+A.by.slice(5, 7) - new Date().getMonth() - 1)) : 24; if (A.cost && fp) { fp[2] = Math.max(1, Math.round(Math.max(0, A.cost - A.saved) / mo / 50) * 50); fp[3] = 'm' } }
        else if (x === 'res') { apply(); m.remove(); if (window.FX && FX.win) FX.win('Your ladder is set 🪜', 'Next level and your 5 meters are on Home'); cb && cb(true); return }
        cur++; draw() };
    }
    function build() {
      var lv = A.lv.map(function (n, i) { var o = ((old.levels || [])[i] || {}); return { n: n, done: i <= A.at ? (o.n === n && o.done) || td() : null, by: o.n === n ? o.by : '' } });
      spread(lv, td(), A.by);
      return { kind: A.k, prog: A.prog, levels: lv, params: A.P.map(function (p) { return { ic: p[0], n: p[1], of: +p[2] || 1, per: p[3], u: p[4] || '' } }), log: old.log || [], hw: A.hw, cost: A.cost, saved: A.saved, fund: Math.max(+old.fund || 0, +A.saved || 0) };
    }
    function result() {
      var lv = build(), nx = lv.levels.filter(function (x) { return !x.done })[0], dn = lv.levels.length - lv.levels.filter(function (x) { return !x.done }).length;
      return '<div class="gq-k">Your ladder</div><h2 class="notranslate">' + esc(g.text) + '</h2>' + (A.prog ? '<p class="sub notranslate">' + esc(A.prog) + '</p>' : '') + '<p class="sub"><b>Level ' + dn + ' of ' + lv.levels.length + '</b>' + (nx ? ' · next: <b style="color:#ffd23f">' + esc(nx.n) + '</b> by ' + esc(nx.by) : '') + '</p>' +
        '<div style="max-height:260px;overflow:auto">' + lv.levels.map(function (x, i) { return '<div class="lv-l ' + (x.done ? 'ok' : x === nx ? 'nx' : '') + '"><span class="d">' + (x.done ? '✓' : i + 1) + '</span><span class="t">' + esc(x.n) + '<br><small>' + (x.done ? 'done' : 'by ' + esc(x.by)) + '</small></span></div>' }).join('') + '</div>' +
        '<div class="lbl" style="margin-top:10px">📏 Your 5 meters</div>' + lv.params.map(function (p) { return '<div class="sub" style="font-weight:700;margin:3px 0">' + esc(p.ic) + ' ' + esc(p.n) + ': <b style="color:#F3DC97">' + (p.u === 'AED' ? 'AED ' + f(p.of) : f(p.of) + ' ' + esc(p.u)) + '</b> ' + PER[p.per] + '</div>' }).join('');
    }
    function apply() { var lv = build(); g.lad = lv; if (g.pm) { lv.log = (lv.log || []).concat(g.pm.log || []); delete g.pm } delete g.lk; g.src = 'lvl'; g.amt = lv.levels.length; g.unit = 'levels'; g.got = lv.levels.filter(function (x) { return x.done }).length; if (A.by) g.by = A.by; if (g.type !== 'pro') g.type = 'pro'; if (k && k.save) k.save() }
    draw();
  }
  // goal card: the ladder with the next level and "✅ Done" to climb
  function html(D, g) {
    var L = g && g.lad; if (!L || !L.levels) return ''; css(); var nx = L.levels.filter(function (x) { return !x.done })[0], dn = L.levels.filter(function (x) { return x.done }).length;
    return '<div class="fp-box" style="margin-top:8px"><div class="fp-h">🪜 My levels <small>' + dn + ' of ' + L.levels.length + (L.prog ? ' · ' + esc(L.prog) : '') + '</small></div>' +
      L.levels.map(function (x, i) { var isN = x === nx; if (!x.done && !isN && i > L.levels.indexOf(nx) + 2) return ''; return '<div class="lv-l ' + (x.done ? 'ok' : isN ? 'nx' : '') + '"><span class="d">' + (x.done ? '✓' : i + 1) + '</span><span class="t">' + esc(x.n) + '<br><small>' + (x.done ? 'done ' + esc(x.done) : 'by ' + esc(x.by || '')) + '</small></span>' + (isN ? '<button class="btn sm" data-lvd="' + esc(g.id || 'main') + '" style="flex:none">✅ Done</button>' : '') + '</div>' }).join('') +
      (L.levels.length > dn + 3 ? '<div class="sub" style="font-size:12px;margin-top:4px">+ ' + (L.levels.length - dn - 3) + ' more levels to the top</div>' : '') +
      '<div class="sub" style="font-size:12.5px;margin-top:6px">📏 ' + L.params.map(function (p) { return esc(p.ic) + ' ' + (p.u === 'AED' ? 'AED ' + f(p.of) : f(p.of) + ' ' + esc(+p.of === 1 ? String(p.u).replace(/s$/, '') : p.u)) + ' ' + PER[p.per] }).join(' · ') + '</div>' +
      '<button class="btn ghost sm full" data-lve="' + esc(g.id || 'main') + '" style="margin-top:6px">✏️ Edit my levels and parameters</button></div>';
  }
  function bind(el, D, k, find) {
    [].forEach.call(el.querySelectorAll('[data-lvd]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var g = find(b.getAttribute('data-lvd')); if (!g || !g.lad) return; var nx = g.lad.levels.filter(function (x) { return !x.done })[0]; if (!nx) return; nx.done = td(); g.got = g.lad.levels.filter(function (x) { return x.done }).length; if (k.save) k.save(); if (window.FX && FX.win) FX.win('Level up! 🪜', nx.n); k.go('plan') } });
    [].forEach.call(el.querySelectorAll('[data-lve]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var g = find(b.getAttribute('data-lve')); if (g) start(D, g, k, function () { k.go('plan') }) } });
  }
  // the 5 parameters as meters for Home: this period's total from the log
  function meters(D) {
    var out = [], G = (D.goals || []).concat(D.goal ? [Object.assign({ id: 'main' }, D.goal)] : []).filter(function (g) { var B = g && (g.lad || g.pm); return B && B.params && B.params.length && !g.done });   // goals in levels, and any goal with 5 parameters (Sam, 14 Dec 2026)
    var now = new Date(), ds = td(), wk = new Date(now); wk.setDate(now.getDate() - ((now.getDay() + 6) % 7)); var ws = wk.getFullYear() + '-' + ('0' + (wk.getMonth() + 1)).slice(-2) + '-' + ('0' + wk.getDate()).slice(-2), ms = ds.slice(0, 7);
    G.forEach(function (g) { var src = g.id === 'main' ? D.goal : g, B = src.lad || src.pm; B.params.forEach(function (p, i) { var from = p.per === 'd' ? ds : p.per === 'w' ? ws : ms + '-01', v = (B.log || []).filter(function (l) { return l.i === i && l.d >= from }).reduce(function (t, l) { return t + (+l.n || 0) }, 0);
      out.push({ k: p.per, ic: p.ic, v: v, of: +p.of || 1, col: ['#4DA3FF', '#3CE6D2', '#F3C448', '#B98CFF', '#7CF29C'][i % 5], lg: 'lv', nm: p.n, u: p.u, gid: g.id, pi: i, gt: src.text, pm: !src.lad }) }) });
    return out;
  }
  function log(D, r, n) { var g = r.gid === 'main' ? D.goal : (D.goals || []).filter(function (x) { return x.id === r.gid })[0], B = g && (g.lad || g.pm); if (!B) return; (B.log = B.log || []).push({ d: td(), i: r.pi, n: n }); if (B.log.length > 3000) B.log.splice(0, B.log.length - 3000); if (r.u === 'AED') B.fund = (+B.fund || 0) + n }
  function isLevel(g) { return !!(g && (g.lad || guess(g.text) || (g.unit && g.unit !== 'AED' && /level|semester|stage|module|exam|course/i.test(g.unit)))) }
  window.LVL = { start: start, html: html, bind: bind, meters: meters, log: log, guess: guess, isLevel: isLevel, K: K };
})();
