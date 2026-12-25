/* 🧑‍💼 HR Desk (Sam, 25 Dec 2026): hiring, joiners, staff time clock + monthly time card PDF, leave & absence notes,
   people calendar, end-of-service, interview kit, team renewals and a monthly HR report.
   Open to members who picked HR / HR Manager / Recruiter; anyone else unlocks it with a code Sam makes for their email.
   Hiring moves are logged into Goals (plan.log): CVs screened, candidates contacted, interviews, offers, follow-ups and hires.
   Staff are kept by the name the HR person types; no passport, Emirates ID or visa numbers are ever asked for. */
(function () {
  var D, H, k;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var td = function () { return ymd(new Date()) };
  var dt = function (s) { return new Date(s + 'T12:00:00') };
  var days = function (a, b) { return Math.round((dt(b) - dt(a)) / 864e5) };
  var addD = function (s, n) { var d = dt(s); d.setDate(d.getDate() + n); return ymd(d) };
  var addM = function (s, n) { var d = dt(s); d.setMonth(d.getMonth() + n); return ymd(d) };
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var nice = function (s) { if (!s) return ''; var d = dt(s); return isNaN(d) ? esc(s) : d.getDate() + ' ' + MO[d.getMonth()] + ' ' + d.getFullYear() };
  var shortD = function (s) { var d = dt(s); return isNaN(d) ? '' : d.getDate() + ' ' + MO[d.getMonth()] };
  var uid = function () { return 'h' + Math.random().toString(36).slice(2, 9) };
  var ini = function (n) { var w = String(n || '?').trim().split(/\s+/); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase() };
  var mins = function (t) { var m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null };
  var hm = function (m) { if (m == null || isNaN(m)) return '–'; m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ':' + pad(m % 60) };
  var now = function () { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()) };
  var money = function (n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en-US') };
  var SECS = [['hire', '📋', 'Hiring'], ['join', '🧳', 'Joiners'], ['time', '⏱️', 'Time clock'], ['card', '🗂️', 'Time cards'], ['leave', '🏖️', 'Leave & absence'], ['cal', '📅', 'Calendar'], ['ren', '🪪', 'Renewals'], ['eos', '🧮', 'End of service'], ['intv', '🎤', 'Interviews'], ['rep', '📊', 'Report'], ['more', '➕', 'More']];
  var STG = [['cv', 'CVs'], ['sl', 'Shortlist'], ['iv', 'Interview'], ['of', 'Offer'], ['jn', 'Joined']];
  var STEPS = ['Offer letter signed', 'MOHRE offer & labour contract', 'Entry permit / visa change', 'Medical fitness test', 'Emirates ID biometrics', 'Health insurance added', 'Residence visa issued', 'Salary account (WPS)', 'Laptop, email & access', 'Day-1 induction', 'Check-ins: day 30 · 60 · 90'];
  var LT = [['annual', '🌴', 'Annual'], ['sick', '🤒', 'Sick'], ['emerg', '🚨', 'Emergency'], ['half', '½', 'Half day'], ['late', '⏰', 'Late / left early'], ['absent', '❌', 'Absent, no notice'], ['unpaid', '💸', 'Unpaid'], ['mat', '👶', 'Maternity'], ['hajj', '🕋', 'Hajj'], ['other', '📝', 'Other']];
  var LTI = {}; LT.forEach(function (x) { LTI[x[0]] = x });
  var LCOL = { annual: '#2FC4A8', sick: '#F2A08C', emerg: '#C8B5F5', half: '#F3DC97', late: '#F3DC97', absent: '#e8836b', unpaid: '#9FB0C8', mat: '#F7A8C8', hajj: '#8FD3FF', other: '#9FB0C8' };

  // ---------- who may open it ----------
  function isHR(d) { var p = d.prof || {}, gq = p.gq || {}; return gq.pk === 'hr' || /\bhr\b|human res|recruit|talent/i.test(String(p.role || '') + ' ' + String(gq.prof || '') + ' ' + String(gq.job || '')) }
  function allowed(d) { var h = d.hr || {}; return isHR(d) || !!h.ok }

  function init(d) {
    H = d.hr = d.hr || {}; H.sec = H.sec || 'hire'; H.roles = H.roles || []; H.goal = H.goal || { n: 0, by: '' }; H.joiners = H.joiners || []; H.staff = H.staff || []; H.pun = H.pun || {};
    H.leave = H.leave || []; H.co = H.co || { name: '', we: [0, 6], grace: 5 }; H.hol = H.hol || []; H.iv = H.iv || {}; H.exit = H.exit || []; H.eos = H.eos || {};
    if (!H.co.we) H.co.we = [0, 6];
  }
  function save() { k.save() }
  function go(sec) { if (sec) H.sec = sec; save(); window.__navTop = 1; k.go('hr') }

  // ---------- Goals log: every hiring move counts as today's activity ----------
  function cmKey(name, re) { var P = D.plan = D.plan || {}, cm = P.cm = P.cm || [], c = cm.filter(function (x) { return !x.off && re.test(x.n || '') })[0]; if (!c) { c = { id: 'c_' + name.toLowerCase().replace(/[^a-z]+/g, '').slice(0, 10) + Date.now().toString(36), n: name }; cm.push(c) } return c.id }
  function glog(kind, n) {
    var P = D.plan = D.plan || {}; P.log = P.log || {}; var L = P.log[td()] = P.log[td()] || {}, key;
    if (kind === 'iv') key = 'meet'; else if (kind === 'of') key = 'eoi'; else if (kind === 'jn') key = 'deals';
    else if (kind === 'cv') key = cmKey('CVs screened', /cv|screen/i); else if (kind === 'ct') key = cmKey('Candidates contacted', /candidate|contact/i); else if (kind === 'fu') key = cmKey('Follow-ups', /follow/i); else return;
    L[key] = Math.max(0, (+L[key] || 0) + n);
  }

  // ---------- small UI helpers ----------
  function css() {
    if (document.getElementById('hrcss')) return; var s = document.createElement('style'); s.id = 'hrcss';
    s.textContent = '.hr-k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.hr-k>div{background:rgba(255,255,255,.05);border:1px solid rgba(212,175,55,.22);border-radius:12px;padding:8px 4px;text-align:center}.hr-k b{display:block;font-size:19px;color:#F3DC97}.hr-k small{font-size:10.5px;opacity:.8}' +
      '.hr-role{padding:10px 0;border-top:1px dashed rgba(212,175,55,.22)}.hr-rt{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.hr-rt b{font-size:15px}.hr-rt small{font-size:11.5px;opacity:.8;white-space:nowrap}' +
      '.hr-stg{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:8px}.hr-stg>div{text-align:center;font-size:10px;font-weight:800;opacity:.9}.hr-stg i{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.12);margin-bottom:4px}.hr-stg .d i{background:linear-gradient(90deg,#2FC4A8,#16A085)}.hr-stg .c i{background:linear-gradient(90deg,#F5D77A,#C9952C)}.hr-stg .c{color:#F3DC97}' +
      '.hr-pm{display:flex;justify-content:center;gap:4px;margin-top:4px}.hr-pm button{width:26px;height:24px;border-radius:8px;border:1px solid rgba(212,175,55,.4);background:rgba(255,255,255,.05);color:inherit;font-weight:900;cursor:pointer;padding:0}.hr-pm button.p{background:linear-gradient(135deg,#F5D77A,#C9952C);color:#1a1405;border:0}' +
      '.hr-tag{display:inline-block;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:10px;margin-left:4px}.hr-g{background:rgba(47,196,168,.18);color:#5BE3C8}.hr-y{background:rgba(243,220,151,.18);color:#F3DC97}.hr-r{background:rgba(232,131,107,.2);color:#F2A08C}.hr-v{background:rgba(124,92,196,.25);color:#C8B5F5}' +
      '.hr-li{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.07)}.hr-li:first-child{border-top:0}.hr-li .tx{flex:1;min-width:0}.hr-li small{display:block;font-size:11.5px;opacity:.75}' +
      '.hr-av{width:38px;height:38px;flex:0 0 38px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:13px;background:linear-gradient(135deg,#2a5ea8,#163a6e);border:2px solid rgba(212,175,55,.5);color:#fff;position:relative}.hr-av.in:after{content:"";position:absolute;right:-1px;top:-1px;width:11px;height:11px;border-radius:50%;background:#2FC4A8;border:2px solid #0b1a33}' +
      '.hr-ck{width:24px;height:24px;flex:0 0 24px;border-radius:7px;border:2px solid rgba(212,175,55,.6);display:grid;place-items:center;font-weight:900;cursor:pointer;background:transparent;color:#fff;padding:0}.hr-ck.on{background:#22b18f;border-color:#22b18f}' +
      '.hr-bar{height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;margin:8px 0}.hr-bar i{display:block;height:100%;background:linear-gradient(90deg,#2FC4A8,#F5D77A)}' +
      '.hr-who{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0}.hr-who button{background:none;border:0;color:inherit;font:700 11px Montserrat,system-ui;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:0}' +
      '.hr-clk{font:900 46px Montserrat,system-ui;color:#F3DC97;text-align:center;margin:2px 0}' +
      '.hr-m{position:fixed;inset:0;z-index:10070;background:rgba(3,8,20,.82);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}.hr-m>div{width:100%;max-width:460px;background:#0e2142;border:1px solid rgba(212,175,55,.45);border-radius:20px;padding:16px;color:#F5F3EE;box-shadow:0 20px 60px rgba(0,0,0,.6)}' +
      '.hr-m label{display:block;font:800 11px Montserrat,system-ui;color:#F3DC97;letter-spacing:.04em;text-transform:uppercase;margin:10px 0 4px}.hr-m input,.hr-m select,.hr-m textarea{width:100%;box-sizing:border-box}' +
      '.hr-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hr-seg button{padding:9px 4px;border-radius:12px;font:800 11.5px Montserrat,system-ui;border:1px solid rgba(212,175,55,.35);background:rgba(255,255,255,.04);color:inherit;cursor:pointer}.hr-seg button.on{background:linear-gradient(135deg,#F5D77A,#C9952C);color:#1a1405;border-color:transparent}' +
      '.hr-pin{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.hr-pin button{padding:14px 0;border-radius:14px;font:900 20px Montserrat,system-ui;border:1px solid rgba(212,175,55,.35);background:rgba(255,255,255,.06);color:inherit;cursor:pointer}' +
      '.hr-io{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.hr-io button{padding:16px 6px;border-radius:16px;font:900 16px Montserrat,system-ui;border:0;cursor:pointer}.hr-in{background:linear-gradient(135deg,#2FC4A8,#16A085);color:#fff}.hr-out{background:linear-gradient(135deg,#F5D77A,#C9952C);color:#1a1405}' +
      '.hr-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:11px;margin:8px 0}.hr-cal b{font-size:9.5px;opacity:.7}.hr-cal span{padding:7px 0;border-radius:8px;background:rgba(255,255,255,.04)}.hr-cal .h{background:rgba(232,131,107,.25);color:#F2A08C;font-weight:800}.hr-cal .l{background:rgba(47,196,168,.22);color:#5BE3C8;font-weight:800}.hr-cal .p{background:rgba(243,220,151,.22);color:#F3DC97;font-weight:800}.hr-cal .t{outline:2px solid #F3DC97}' +
      '.hr-note{display:flex;gap:10px;padding:10px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(212,175,55,.18);margin:8px 0}.hr-note .bd{width:4px;border-radius:2px;flex:0 0 4px}.hr-note q{display:block;font-size:12.5px;font-style:italic;margin-top:4px;quotes:none;opacity:.9}.hr-note .mt{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}' +
      '.hr-note button.hr-tag{border:0;cursor:pointer;font-family:inherit}.hr-tc{width:100%;border-collapse:collapse;font-size:12px}.hr-tc td,.hr-tc th{padding:5px 3px;border-top:1px solid rgba(255,255,255,.07);text-align:left}.hr-tc th{font-size:10.5px;opacity:.75}.hr-tc tr.we td{opacity:.5}.hr-tc tr.lv td{color:#5BE3C8}.hr-tc td.late{color:#F2A08C;font-weight:800}' +
      '.hr-foot{font-size:11.5px;opacity:.7;margin-top:8px}.hr-off{display:flex;gap:12px;overflow-x:auto;padding:4px 0 8px;scrollbar-width:none}.hr-off>div{flex:0 0 66px;text-align:center;font-size:10.5px;font-weight:700}.hr-off .hr-av{margin:0 auto 4px;width:46px;height:46px}';
    document.head.appendChild(s);
  }
  function card(h, id) { var c = k.card(h); c.setAttribute('data-noclamp', ''); if (id) c.id = id; return c }
  function modal(html, onOpen) { var m = document.createElement('div'); m.className = 'hr-m'; m.innerHTML = '<div>' + html + '</div>'; document.body.appendChild(m); m.addEventListener('click', function (e) { if (e.target === m || (e.target.closest && e.target.closest('[data-x]'))) m.remove() }); if (onOpen) onOpen(m); return m }
  function q(el, s) { return el.querySelector(s) }
  function on(el, s, fn) { [].forEach.call(el.querySelectorAll(s), function (b) { b.onclick = function (e) { fn(b, e) } }) }
  function staffBy(id) { return H.staff.filter(function (s) { return s.id === id })[0] }
  function active() { return H.staff.filter(function (s) { return !s.left }) }

  // ---------- render ----------
  function render(d, kit) {
    D = d; k = kit; init(d); css();
    if (!allowed(d)) return gate();
    var nav = document.createElement('div'); nav.className = 'mtabs hr-sec'; nav.style.cssText = 'grid-column:1/-1;display:flex;gap:6px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none'; nav.style.setProperty('flex-wrap', 'nowrap', 'important');
    nav.innerHTML = SECS.map(function (s) { return '<button class="btn sm ' + (s[0] === H.sec ? '' : 'ghost') + '" data-mt="hr_' + s[0] + '" style="flex:0 0 auto;white-space:nowrap">' + s[1] + ' ' + s[2] + '</button>' }).join('');
    var A = document.getElementById('app'); A.appendChild(nav); if (window.HSCROLL) try { HSCROLL(nav); if (nav.parentNode) nav.parentNode.style.gridColumn = '1/-1' } catch (e) {}
    [].forEach.call(nav.querySelectorAll('[data-mt]'), function (b) { b.onclick = function () { go(b.getAttribute('data-mt').slice(3)) } });
    ({ hire: hire, join: join, time: time, card: tcard, leave: leave, cal: cal, ren: ren, eos: eos, intv: intv, rep: rep, more: more }[H.sec] || hire)();
  }

  function gate() {
    var c = card('<div class="h2">🧑‍💼 HR Desk</div><p class="sub">Hiring, new joiners, staff time clock and monthly time cards, leave & absence notes, end-of-service and a monthly HR report.</p>' +
      '<p class="sub">It opens for members whose profession is <b>HR, HR Manager or Recruiter</b>. Managing a team in another field, such as a real estate team? Ask Sam for an access code made for your email.</p>' +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="hrcode" placeholder="Code, e.g. AB12-CD34" style="flex:1;text-transform:uppercase"><button class="btn sm" id="hrok">Unlock</button></div><p class="sub" id="hrmsg" style="margin-top:6px"></p>' +
      '<a class="btn ghost full" style="margin-top:6px" target="_blank" href="https://wa.me/971528728248?text=' + encodeURIComponent('Hi Sam, please send me an HR Desk access code for my Wealth Path Planner. My Planner email is: ') + '">💬 Ask Sam for a code</a>');
    c.classList.add('full');
    q(c, '#hrok').onclick = function () {
      var v = q(c, '#hrcode').value.trim(), m = q(c, '#hrmsg'); if (v.replace(/[^0-9a-f]/gi, '').length < 8) { m.textContent = 'The code has 8 letters and numbers.'; return }
      if (!k.post || !k.S || !k.S.t) { m.textContent = 'Log in first.'; return } m.textContent = 'Checking…';
      k.post({ a: 'pl_appcode_ok', t: k.S.t, code: v, app: 'hr' }).then(function (j) { if (j && j.ok) { H.ok = 1; go('hire') } else m.textContent = 'That code doesn\'t match your email. Check it, or ask Sam for a new one.' }).catch(function () { m.textContent = 'No connection. Try again.' });
    };
  }

  // ---------- 📋 Hiring ----------
  function rStats() {
    var filled = 0, offers = 0, hires = 0, tth = [];
    H.roles.forEach(function (r) { var s = r.s || {}; filled += Math.min(+s.jn || 0, +r.n || 1); hires += +s.jn || 0; offers += +s.of || 0; (r.hd || []).forEach(function (d) { if (r.open) tth.push(Math.max(0, days(r.open, d))) }) });
    return { filled: filled, need: H.goal.n || H.roles.reduce(function (t, r) { return t + (+r.n || 1) }, 0), acc: offers ? Math.round(hires / offers * 100) : null, tth: tth.length ? Math.round(tth.reduce(function (a, b) { return a + b }, 0) / tth.length) : null, open: H.roles.filter(function (r) { return !r.closed && (+(r.s || {}).jn || 0) < (+r.n || 1) }).length };
  }
  function hire() {
    var S = rStats(), rec = !!H.rec;
    var c = card('<div class="h2">📋 Hiring board</div><p class="sub">' + (H.goal.n ? 'Goal: fill ' + H.goal.n + ' role' + (H.goal.n > 1 ? 's' : '') + (H.goal.by ? ' by ' + nice(H.goal.by) : '') : 'Set a hiring goal so the meter knows what to aim for.') + ' <a href="#" id="hrgl" style="color:#F3DC97">Change</a></p>' +
      '<div class="hr-k"><div><b>' + S.filled + '/' + (S.need || 0) + '</b><small>filled</small></div><div><b>' + (S.tth == null ? '–' : S.tth + ' d') + '</b><small>avg time to hire</small></div><div><b>' + (S.acc == null ? '–' : S.acc + '%') + '</b><small>offers accepted</small></div></div>' +
      H.roles.filter(function (r) { return !r.closed }).map(roleHTML).join('') +
      (H.roles.filter(function (r) { return !r.closed }).length ? '' : '<p class="sub">No open roles yet. Add the first one.</p>') +
      '<button class="btn full" id="hrnr" style="margin-top:8px">＋ Open a new role</button>' +
      '<div class="grid2" style="margin-top:6px"><button class="btn ghost sm" data-gl="ct">💬 Candidate contacted +1</button><button class="btn ghost sm" data-gl="fu">🔁 Follow-up +1</button></div>' +
      '<p class="hr-foot">Every move here goes into Goals › Log today\'s numbers: CVs screened, candidates contacted, interviews, offers, follow-ups and hires. A hire moves your Goal Meter.' + (rec ? ' Recruiter mode: the fee of each hire goes to your deals and commission.' : '') + '</p>', 'hrhire');
    c.classList.add('full');
    q(c, '#hrgl').onclick = function (e) { e.preventDefault(); goalForm() };
    q(c, '#hrnr').onclick = function () { roleForm() };
    on(c, '[data-gl]', function (b) { glog(b.getAttribute('data-gl'), 1); save(); b.textContent = '✅ Logged'; setTimeout(function () { b.textContent = b.getAttribute('data-gl') === 'ct' ? '💬 Candidate contacted +1' : '🔁 Follow-up +1' }, 1200) });
    on(c, '[data-st]', function (b) { var a = b.getAttribute('data-st').split('|'), r = H.roles.filter(function (x) { return x.id === a[0] })[0]; if (r) step(r, a[1], +a[2]) });
    on(c, '[data-re]', function (b) { var r = H.roles.filter(function (x) { return x.id === b.getAttribute('data-re') })[0]; if (r) roleForm(r) });
    var closed = H.roles.filter(function (r) { return r.closed });
    if (closed.length) { var cc = card('<div class="h2" style="font-size:18px">✅ Filled & closed roles</div>' + closed.slice(-10).reverse().map(function (r) { return '<div class="hr-li"><div class="tx"><b>' + esc(r.t) + '</b><small>' + (+(r.s || {}).jn || 0) + ' hired · opened ' + shortD(r.open) + '</small></div><button class="btn ghost sm" data-ro="' + r.id + '">Reopen</button></div>' }).join('')); on(cc, '[data-ro]', function (b) { var r = H.roles.filter(function (x) { return x.id === b.getAttribute('data-ro') })[0]; if (r) { r.closed = 0; go() } }) }
  }
  function roleHTML(r) {
    var s = r.s || {}, op = r.open ? days(r.open, td()) : 0, full = (+s.jn || 0) >= (+r.n || 1), cur = 0;
    STG.forEach(function (g, i) { if (+s[g[0]] > 0) cur = i });
    return '<div class="hr-role"><div class="hr-rt"><b>' + esc(r.t) + ((+r.n || 1) > 1 ? ' ×' + r.n : '') + (r.cl ? ' <small style="opacity:.7">· ' + esc(r.cl) + '</small>' : '') + '</b><small>' + (full ? '<span class="hr-tag hr-g">filled</span>' : 'open ' + op + ' day' + (op === 1 ? '' : 's') + (op > 30 ? '<span class="hr-tag hr-r">slow</span>' : '')) + ' <a href="#" data-re="' + r.id + '" style="color:#F3DC97">✎</a></small></div>' +
      '<div class="hr-stg">' + STG.map(function (g, i) { var v = +s[g[0]] || 0; return '<div class="' + (i < cur ? 'd' : i === cur && v ? 'c' : '') + '"><i></i>' + g[1] + ' ' + (v || '') + '<div class="hr-pm"><button data-st="' + r.id + '|' + g[0] + '|-1" aria-label="Less">−</button><button class="p" data-st="' + r.id + '|' + g[0] + '|1" aria-label="More">+</button></div></div>' }).join('') + '</div></div>';
  }
  function step(r, st, n) {
    r.s = r.s || {}; var v = +r.s[st] || 0; if (n < 0 && v <= 0) return; r.s[st] = v + n;
    if (st === 'cv' || st === 'iv' || st === 'of') glog(st, n);
    if (st === 'jn') {
      glog('jn', n); r.hd = r.hd || [];
      if (n > 0) { r.hd.push(td()); if (H.rec && +r.fee > 0) { var P = D.plan = D.plan || {}; P.deals = P.deals || []; P.deals.push({ id: 'd' + Date.now(), t: 'deal', date: td(), proj: r.t, dev: r.cl || '', comm: +r.fee, amt: 0, src: 'hr', role: r.id }) } save(); joinAsk(r); return }
      else { r.hd.pop(); if (H.rec) { var P2 = D.plan || {}, i = (P2.deals || []).map(function (x) { return x.role === r.id && x.src === 'hr' }).lastIndexOf(true); if (i >= 0) P2.deals.splice(i, 1) } }
    }
    go();
  }
  function goalForm() {
    modal('<div class="h2">🎯 Hiring goal</div><label>How many roles to fill</label><input id="g1" type="number" min="0" value="' + (H.goal.n || '') + '"><label>By when</label><input id="g2" type="date" value="' + (H.goal.by || '') + '">' +
      '<label>I am…</label><div class="hr-seg" style="grid-template-columns:1fr 1fr"><button data-rc="0" class="' + (H.rec ? '' : 'on') + '">🏢 In-house HR</button><button data-rc="1" class="' + (H.rec ? 'on' : '') + '">🤝 Recruiter (fee per hire)</button></div>' +
      '<button class="btn full" id="gs" style="margin-top:12px">Save</button><button class="btn ghost full" data-x style="margin-top:6px">Cancel</button>', function (m) {
        var rc = H.rec ? 1 : 0; on(m, '[data-rc]', function (b) { rc = +b.getAttribute('data-rc'); [].forEach.call(m.querySelectorAll('[data-rc]'), function (x) { x.classList.toggle('on', x === b) }) });
        q(m, '#gs').onclick = function () { H.goal = { n: Math.max(0, +q(m, '#g1').value || 0), by: q(m, '#g2').value || '' }; H.rec = rc; m.remove(); go() } });
  }
  function roleForm(r) {
    var e = r || {}; modal('<div class="h2">' + (r ? '✎ Edit role' : '＋ New role') + '</div><label>Job title</label><input id="r1" value="' + esc(e.t || '') + '" placeholder="e.g. Sales Executive"><label>How many people</label><input id="r2" type="number" min="1" value="' + (e.n || 1) + '"><label>Opened on</label><input id="r3" type="date" value="' + (e.open || td()) + '">' +
      (H.rec ? '<label>Client company</label><input id="r4" value="' + esc(e.cl || '') + '" placeholder="Who you are hiring for"><label>Your fee per hire (AED)</label><input id="r5" type="number" min="0" value="' + (e.fee || '') + '">' : '') +
      '<button class="btn full" id="rs" style="margin-top:12px">Save</button>' + (r ? '<button class="btn ghost full" id="rc" style="margin-top:6px">✅ Close this role</button><button class="btn ghost full" id="rd" style="margin-top:6px;color:#F2A08C">Delete</button>' : '') + '<button class="btn ghost full" data-x style="margin-top:6px">Cancel</button>', function (m) {
        q(m, '#rs').onclick = function () { var t = q(m, '#r1').value.trim(); if (!t) { q(m, '#r1').focus(); return } var o = r || { id: uid(), s: {}, hd: [] }; o.t = t.slice(0, 60); o.n = Math.max(1, +q(m, '#r2').value || 1); o.open = q(m, '#r3').value || td(); if (H.rec) { o.cl = (q(m, '#r4').value || '').slice(0, 60); o.fee = Math.max(0, +q(m, '#r5').value || 0) } if (!r) H.roles.push(o); m.remove(); go() };
        if (r) { q(m, '#rc').onclick = function () { r.closed = 1; m.remove(); go() }; q(m, '#rd').onclick = function () { if (!confirm('Delete this role and its numbers? Today\'s logged numbers stay in Goals.')) return; H.roles = H.roles.filter(function (x) { return x !== r }); m.remove(); go() } } });
  }
  function joinAsk(r) {
    modal('<div class="h2">🎉 New hire for ' + esc(r.t) + '</div><p class="sub">Counted in Goals. Add them to New joiners now? The UAE onboarding checklist and the day 30 · 60 · 90 check-ins are set up for you.</p><label>Name</label><input id="j1" placeholder="First name and last initial is enough"><label>Joining date</label><input id="j2" type="date" value="' + addD(td(), 14) + '">' +
      '<button class="btn full" id="js" style="margin-top:12px">Add to New joiners</button><button class="btn ghost full" id="jn" style="margin-top:6px">Not now</button>', function (m) {
        q(m, '#js').onclick = function () { var n = q(m, '#j1').value.trim(); if (!n) { q(m, '#j1').focus(); return } H.joiners.push({ id: uid(), nm: n.slice(0, 40), role: r.t, join: q(m, '#j2').value || td(), prob: 6, st: {} }); m.remove(); go() };
        q(m, '#jn').onclick = function () { m.remove(); go() } });
  }

  // ---------- 🧳 Joiners ----------
  function join() {
    var L = H.joiners.filter(function (j) { return !j.done }).sort(function (a, b) { return a.join < b.join ? -1 : 1 });
    if (!L.length) card('<div class="h2">🧳 New joiners</div><p class="sub">No one joining right now. A hire on the Hiring board asks to add them here, or add someone by hand.</p>').classList.add('full');
    L.forEach(function (j) {
      var dn = STEPS.filter(function (s, i) { return j.st[i] }).length, pe = addM(j.join, +j.prob || 6), next = STEPS.map(function (s, i) { return i }).filter(function (i) { return !j.st[i] })[0];
      var ck = [30, 60, 90].map(function (n) { return addD(j.join, n) });
      var c = card('<div class="row" style="gap:10px;align-items:center"><div class="hr-av">' + esc(ini(j.nm)) + '</div><div style="flex:1;min-width:0"><div class="h2" style="font-size:19px;margin:0">' + esc(j.role || 'New joiner') + ' · ' + esc(j.nm) + '</div><p class="sub" style="margin:0">Joins ' + nice(j.join) + ' · probation ends ' + nice(pe) + '</p></div></div>' +
        '<div class="hr-bar"><i style="width:' + Math.round(dn / STEPS.length * 100) + '%"></i></div><p class="sub" style="margin:0 0 4px">' + dn + ' of ' + STEPS.length + ' steps done' + (next != null ? ' · next: ' + esc(STEPS[next]) : ' · all done 🎉') + '</p>' +
        STEPS.map(function (s, i) { return '<div class="hr-li"><button class="hr-ck ' + (j.st[i] ? 'on' : '') + '" data-js="' + j.id + '|' + i + '" aria-label="Done">' + (j.st[i] ? '✓' : '') + '</button><div class="tx">' + esc(s) + (i === 10 ? '<small>' + ck.map(shortD).join(' · ') + '</small>' : '') + '</div></div>' }).join('') +
        '<div class="grid2" style="margin-top:8px"><button class="btn ghost sm" data-jd="' + j.id + '">✅ Fully onboarded</button><button class="btn ghost sm" data-jf="' + j.id + '">👤 Add to staff list</button></div>');
      on(c, '[data-js]', function (b) { var a = b.getAttribute('data-js').split('|'), x = H.joiners.filter(function (z) { return z.id === a[0] })[0]; if (!x) return; x.st[a[1]] = !x.st[a[1]]; save(); b.classList.toggle('on', !!x.st[a[1]]); b.textContent = x.st[a[1]] ? '✓' : '' });
      on(c, '[data-jd]', function () { j.done = td(); go() });
      on(c, '[data-jf]', function () { staffForm({ nm: j.nm, role: j.role, join: j.join }) });
    });
    var a = card('<button class="btn full" id="hrja">＋ Add a joiner by hand</button>' + (H.joiners.some(function (j) { return j.done }) ? '<p class="hr-foot">' + H.joiners.filter(function (j) { return j.done }).length + ' fully onboarded so far.</p>' : ''));
    q(a, '#hrja').onclick = function () { joinAsk({ t: '' }) };
  }

  // ---------- 👥 staff ----------
  function staffForm(e0) {
    var e = e0 || {}, ed = !!e.id; modal('<div class="h2">' + (ed ? '✎ ' + esc(e.nm) : '👤 Add a staff member') + '</div><label>Name (as it should show on the time card)</label><input id="s1" value="' + esc(e.nm || '') + '"><label>Job title / team</label><input id="s2" value="' + esc(e.role || '') + '" placeholder="e.g. Agent, Sales team B">' +
      '<label>Staff no. (optional)</label><input id="s7" value="' + esc(e.no || '') + '"><label>Joined on</label><input id="s3" type="date" value="' + (e.join || '') + '">' +
      '<div class="row" style="gap:8px"><div style="flex:1"><label>Shift starts</label><input id="s4" type="time" value="' + (e.si || '09:00') + '"></div><div style="flex:1"><label>Shift ends</label><input id="s5" type="time" value="' + (e.so || '18:00') + '"></div></div>' +
      '<div class="row" style="gap:8px"><div style="flex:1"><label>Break (minutes)</label><input id="s6" type="number" min="0" value="' + (e.brk == null ? 60 : e.brk) + '"></div><div style="flex:1"><label>4-digit PIN</label><input id="s8" inputmode="numeric" maxlength="4" value="' + esc(e.pin || String(Math.floor(1000 + Math.random() * 9000))) + '"></div></div>' +
      '<label>Annual leave days a year</label><input id="s9" type="number" min="0" value="' + (e.al == null ? 30 : e.al) + '">' +
      '<button class="btn full" id="ss" style="margin-top:12px">Save</button>' + (ed ? '<button class="btn ghost full" id="sl" style="margin-top:6px">🚪 Mark as left</button>' : '') + '<button class="btn ghost full" data-x style="margin-top:6px">Cancel</button>', function (m) {
        q(m, '#ss').onclick = function () { var n = q(m, '#s1').value.trim(), pin = q(m, '#s8').value.replace(/\D/g, ''); if (!n) { q(m, '#s1').focus(); return } if (pin.length !== 4) { q(m, '#s8').focus(); return }
          if (H.staff.some(function (s) { return s.pin === pin && s.id !== e.id && !s.left })) { alert('Another staff member has this PIN. Pick a different one.'); return }
          var o = ed ? staffBy(e.id) : { id: uid() }; o.nm = n.slice(0, 40); o.role = q(m, '#s2').value.trim().slice(0, 50); o.no = q(m, '#s7').value.trim().slice(0, 12); o.join = q(m, '#s3').value || ''; o.si = q(m, '#s4').value || '09:00'; o.so = q(m, '#s5').value || '18:00'; o.brk = Math.max(0, +q(m, '#s6').value || 0); o.pin = pin; o.al = Math.max(0, +q(m, '#s9').value || 0);
          if (!ed) H.staff.push(o); m.remove(); go() };
        if (ed) q(m, '#sl').onclick = function () { var d = prompt('Last working day (YYYY-MM-DD)', td()); if (!d) return; staffBy(e.id).left = d; H.exit.push({ id: uid(), sid: e.id, nm: e.nm, d: d, why: '' }); m.remove(); go() } });
  }

  // ---------- ⏱️ Time clock ----------
  function pl(dd, sid) { var P = H.pun[dd] = H.pun[dd] || {}; return P[sid] = P[sid] || [] }
  function inNow(sid) { var L = (H.pun[td()] || {})[sid] || []; return L.length && !L[L.length - 1].o }
  function leaveOn(sid, dd) { return H.leave.filter(function (l) { return l.sid === sid && l.st !== 'no' && l.from <= dd && (l.to || l.from) >= dd })[0] }
  function time() {
    var S = active(), t = td(), c = card('<div class="h2">⏱️ Staff time clock</div><p class="sub">Put this phone or a tablet at the entrance. Staff tap their name, enter their 4-digit PIN, then In or Out. Open the full-screen clock so staff only see the clock.</p>' +
      '<div class="hr-clk" id="hrck">' + now() + '</div><p class="sub" style="text-align:center;margin-top:-4px">' + DW[new Date().getDay()] + ' ' + nice(t) + (H.co.name ? ' · ' + esc(H.co.name) : '') + '</p>' +
      '<div class="hr-who">' + S.map(function (s) { return '<button data-pu="' + s.id + '"><span class="hr-av' + (inNow(s.id) ? ' in' : '') + '">' + esc(ini(s.nm)) + '</span>' + esc(s.nm.split(' ')[0]) + '</button>' }).join('') + '<button id="hrsa"><span class="hr-av" style="background:rgba(255,255,255,.08)">＋</span>Add staff</button></div>' +
      '<button class="btn full" id="hrks">🖥️ Open the full-screen clock</button>', 'hrtime');
    c.classList.add('full'); var ti = setInterval(function () { var e = document.getElementById('hrck'); if (!e) return clearInterval(ti); e.textContent = now() }, 15000);
    on(c, '[data-pu]', function (b) { punch(staffBy(b.getAttribute('data-pu'))) }); q(c, '#hrsa').onclick = function () { staffForm() }; q(c, '#hrks').onclick = kiosk;
    var rows = S.map(function (s) { var L = (H.pun[t] || {})[s.id] || [], lv = leaveOn(s.id, t), f = L[0], late = f && mins(f.i) > mins(s.si) + (+H.co.grace || 0);
      return '<div class="hr-li"><div class="tx"><b>' + esc(s.nm) + '</b><small>' + (lv ? (LTI[lv.ty] || LT[9])[2] + ' leave' : f ? 'In ' + f.i + (L[L.length - 1].o ? ' · out ' + L[L.length - 1].o : '') : 'Not in yet · shift ' + s.si) + '</small></div>' + (lv ? '<span class="hr-tag hr-y">leave</span>' : f ? (late ? '<span class="hr-tag hr-r">' + (mins(f.i) - mins(s.si)) + ' min late</span>' : '<span class="hr-tag hr-g">on time</span>') : '') + '<button class="btn ghost sm" data-se="' + s.id + '" aria-label="Edit">✎</button></div>' }).join('');
    var inn = S.filter(function (s) { return inNow(s.id) }).length;
    var c2 = card('<div class="h2" style="font-size:18px">🟢 In now: ' + inn + ' of ' + S.length + '</div>' + (rows || '<p class="sub">Add your staff first: name, shift, break and a 4-digit PIN.</p>') + '<p class="hr-foot">Forgot to punch? Fix any day in Time cards. Grace before "late": <a href="#" id="hrgr" style="color:#F3DC97">' + (+H.co.grace || 0) + ' min</a> · Company name on the time card: <a href="#" id="hrcn" style="color:#F3DC97">' + (H.co.name ? esc(H.co.name) : 'add') + '</a></p>');
    on(c2, '[data-se]', function (b) { staffForm(staffBy(b.getAttribute('data-se'))) });
    q(c2, '#hrgr').onclick = function (e) { e.preventDefault(); var v = prompt('Minutes of grace before someone counts as late', H.co.grace || 5); if (v == null) return; H.co.grace = Math.max(0, Math.min(60, +v || 0)); go() };
    q(c2, '#hrcn').onclick = function (e) { e.preventDefault(); var v = prompt('Company name for the time card', H.co.name || ''); if (v == null) return; H.co.name = v.trim().slice(0, 60); go() };
  }
  function punch(s, kio) {
    if (!s) return; var pin = '';
    var m = modal('<div style="text-align:center"><div class="hr-av" style="margin:0 auto;width:56px;height:56px;font-size:17px">' + esc(ini(s.nm)) + '</div><div class="h2" style="margin:8px 0 2px">' + esc(s.nm) + '</div><p class="sub" id="pp">Enter your 4-digit PIN</p><div style="font:900 30px Montserrat;letter-spacing:12px;min-height:38px" id="pd"></div></div>' +
      '<div class="hr-pin">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✕'].map(function (x) { return '<button data-k="' + x + '">' + x + '</button>' }).join('') + '</div><div class="hr-io" id="pio" style="display:none"><button class="hr-in" id="pin1">▶ IN</button><button class="hr-out" id="pout">■ OUT</button></div>', function (m) {
        on(m, '[data-k]', function (b) { var x = b.getAttribute('data-k'); if (x === '✕') return m.remove(); if (x === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += x; q(m, '#pd').textContent = pin.replace(/./g, '•');
          if (pin.length === 4) { if (pin === s.pin) { q(m, '#pp').textContent = inNow(s.id) ? 'You are in since ' + pl(td(), s.id).slice(-1)[0].i + '. Going out?' : 'Good ' + (new Date().getHours() < 12 ? 'morning' : 'day') + '! Coming in?'; q(m, '#pio').style.display = ''; q(m, '.hr-pin').style.display = 'none' } else { q(m, '#pp').textContent = 'Wrong PIN. Try again.'; pin = ''; setTimeout(function () { q(m, '#pd').textContent = '' }, 300) } } });
        var done = function (msg) { q(m, '#pio').innerHTML = '<div style="grid-column:1/-1;text-align:center;font:800 16px Montserrat;padding:14px;color:#5BE3C8">' + msg + '</div>'; save(); setTimeout(function () { m.remove(); if (!kio) go(); else kio() }, 1400) };
        q(m, '#pin1').onclick = function () { var L = pl(td(), s.id); if (L.length && !L[L.length - 1].o) return done('Already in since ' + L[L.length - 1].i); L.push({ i: now() }); done('✅ In at ' + now()) };
        q(m, '#pout').onclick = function () { var L = pl(td(), s.id); if (!L.length || L[L.length - 1].o) return done('You haven\'t punched in today.'); L[L.length - 1].o = now(); done('👋 Out at ' + now()) } });
    return m;
  }
  function kiosk() {
    var o = document.createElement('div'); o.className = 'hr-m'; o.style.cssText += ';align-items:center;background:radial-gradient(120% 70% at 50% 0%,#14365e,#071226)';
    var draw = function () { o.innerHTML = '<div style="max-width:640px;background:transparent;border:0;box-shadow:none;text-align:center"><div class="hr-clk" style="font-size:72px">' + now() + '</div><p class="sub">' + DW[new Date().getDay()] + ' ' + nice(td()) + (H.co.name ? ' · ' + esc(H.co.name) : '') + '</p><p style="font:800 16px Montserrat;margin:14px 0">Tap your name</p>' +
      '<div class="hr-who" style="grid-template-columns:repeat(auto-fill,minmax(90px,1fr))">' + active().map(function (s) { return '<button data-pu="' + s.id + '"><span class="hr-av' + (inNow(s.id) ? ' in' : '') + '" style="width:64px;height:64px;font-size:19px">' + esc(ini(s.nm)) + '</span>' + esc(s.nm) + '</button>' }).join('') + '</div><button class="btn ghost sm" id="kx" style="margin-top:24px">Close the clock (HR only)</button></div>';
      on(o, '[data-pu]', function (b) { punch(staffBy(b.getAttribute('data-pu')), draw) }); q(o, '#kx').onclick = function () { if (window.PLLOCK && window.PLLOCK.ask) PLLOCK.ask(function () { o.remove(); go() }); else if (confirm('Close the staff clock?')) { o.remove(); go() } } };
    draw(); document.body.appendChild(o); var ti = setInterval(function () { if (!o.isConnected) return clearInterval(ti); var e = o.querySelector('.hr-clk'); if (e) e.textContent = now() }, 15000);
  }

  // ---------- 🗂️ Time cards ----------
  function monthDays(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7), n = new Date(y, m, 0).getDate(), a = []; for (var i = 1; i <= n; i++) a.push(ym + '-' + pad(i)); return a }
  function holOn(dd) { return H.hol.filter(function (h) { return h.d === dd })[0] }
  function cardData(s, ym) {
    var R = [], T = { wd: 0, min: 0, ot: 0, late: 0, sick: 0, annual: 0, absent: 0, hol: 0, other: 0 }, shift = (mins(s.so) - mins(s.si)) - (+s.brk || 0);
    monthDays(ym).forEach(function (dd) {
      var w = dt(dd).getDay(), we = (H.co.we || [0, 6]).indexOf(w) >= 0, L = (H.pun[dd] || {})[s.id] || [], lv = leaveOn(s.id, dd), hol = holOn(dd), r = { d: dd, w: DW[w] };
      if (L.length) { var span = 0; L.forEach(function (p) { if (p.i && p.o) span += Math.max(0, mins(p.o) - mins(p.i)) }); var br = span > (+s.brk || 0) + 240 ? (+s.brk || 0) : 0, wk = Math.max(0, span - br);
        r.i = L[0].i; r.o = L[L.length - 1].o || ''; r.br = br; r.min = wk; r.ot = r.o ? Math.max(0, wk - shift) : 0; r.late = mins(r.i) > mins(s.si) + (+H.co.grace || 0); T.wd++; T.min += wk; T.ot += r.ot; if (r.late) T.late++ }
      else if (lv) { r.lv = (LTI[lv.ty] || LT[9])[2] + (lv.ty === 'absent' ? '' : ' leave') + (lv.img ? ' (certificate)' : ''); if (lv.ty === 'sick') T.sick++; else if (lv.ty === 'annual') T.annual++; else if (lv.ty === 'absent') T.absent++; else T.other++ }
      else if (hol) { r.lv = 'Public holiday · ' + hol.n; r.we = 1; T.hol++ }
      else if (we) { r.lv = 'Weekend'; r.we = 1 }
      else if (dd < td() && (!s.join || dd >= s.join) && (!s.left || dd <= s.left)) { r.lv = 'No punch'; r.miss = 1; T.absent++ }
      else { r.lv = dd > td() ? ' ' : '–'; r.we = 1 }
      R.push(r) });
    return { R: R, T: T };
  }
  function tcard() {
    var S = active(); if (!S.length) { card('<div class="h2">🗂️ Time cards</div><p class="sub">Add your staff in Time clock first. Each person\'s punches become their monthly time card.</p>').classList.add('full'); return }
    H.tc = H.tc || {}; var sid = staffBy(H.tc.s) && !staffBy(H.tc.s).left ? H.tc.s : S[0].id, ym = H.tc.m || td().slice(0, 7), s = staffBy(sid), X = cardData(s, ym), T = X.T;
    var mOpts = []; for (var i = 0; i < 12; i++) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); var v = d.getFullYear() + '-' + pad(d.getMonth() + 1); mOpts.push('<option value="' + v + '"' + (v === ym ? ' selected' : '') + '>' + MO[d.getMonth()] + ' ' + d.getFullYear() + '</option>') }
    var c = card('<div class="h2">🗂️ Monthly time card</div><div class="row" style="gap:6px;margin:6px 0"><select id="tcs" style="flex:1">' + S.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sid ? ' selected' : '') + '>' + esc(x.nm) + '</option>' }).join('') + '</select><select id="tcm" style="flex:1">' + mOpts.join('') + '</select></div>' +
      '<div class="hr-k" style="grid-template-columns:repeat(4,1fr)"><div><b>' + T.wd + '</b><small>days worked</small></div><div><b>' + hm(T.min) + '</b><small>hours</small></div><div><b>' + hm(T.ot) + '</b><small>overtime</small></div><div><b>' + T.late + '</b><small>late</small></div></div>' +
      '<div style="overflow-x:auto"><table class="hr-tc"><tr><th>Date</th><th>Day</th><th>In</th><th>Out</th><th>Break</th><th>Hours</th><th>OT</th><th></th></tr>' + X.R.map(function (r) {
        if (r.lv) return '<tr class="' + (r.we ? 'we' : r.miss ? '' : 'lv') + '"><td>' + r.d.slice(8) + '</td><td>' + r.w + '</td><td colspan="5"' + (r.miss ? ' style="color:#F2A08C"' : '') + '>' + esc(r.lv) + '</td><td><a href="#" data-ed="' + r.d + '" style="color:#F3DC97">✎</a></td></tr>';
        return '<tr><td>' + r.d.slice(8) + '</td><td>' + r.w + '</td><td class="' + (r.late ? 'late' : '') + '">' + r.i + '</td><td>' + (r.o || '–') + '</td><td>' + hm(r.br) + '</td><td>' + hm(r.min) + '</td><td>' + (r.ot ? hm(r.ot) : '–') + '</td><td><a href="#" data-ed="' + r.d + '" style="color:#F3DC97">✎</a></td></tr>' }).join('') + '</table></div>' +
      '<div class="grid2" style="margin-top:10px"><button class="btn" id="tcp">📄 Download PDF</button><button class="btn ghost" id="tca">📚 All staff in one PDF</button></div><button class="btn ghost full sm" id="tcx" style="margin-top:6px">📊 Excel / CSV for payroll</button>' +
      '<p class="hr-foot">Hours = time in minus the break (taken when the day is longer than the break + 4 h). Overtime = hours above the shift. Weekend days: <a href="#" id="tcw" style="color:#F3DC97">' + (H.co.we || []).map(function (w) { return DW[w] }).join(' & ') + '</a> · Public holidays: <a href="#" id="tch" style="color:#F3DC97">' + H.hol.length + ' added</a></p>', 'hrcard');
    c.classList.add('full');
    q(c, '#tcs').onchange = function () { H.tc.s = this.value; go() }; q(c, '#tcm').onchange = function () { H.tc.m = this.value; go() };
    on(c, '[data-ed]', function (b, e) { e.preventDefault(); editDay(s, b.getAttribute('data-ed')) });
    q(c, '#tcp').onclick = function () { pdf([cardPage(s, ym)], 'Time-card-' + s.nm.replace(/\W+/g, '-') + '-' + ym, this) };
    q(c, '#tca').onclick = function () { pdf(S.map(function (x) { return cardPage(x, ym) }), 'Time-cards-all-staff-' + ym, this) };
    q(c, '#tcx').onclick = function () { csv(S, ym) };
    q(c, '#tcw').onclick = function (e) { e.preventDefault(); var v = prompt('Weekend days, as numbers (0 = Sun … 6 = Sat), e.g. 6,0 for Sat & Sun, or 5 for Fri only', (H.co.we || [0, 6]).join(',')); if (v == null) return; H.co.we = v.split(/[^0-6]+/).filter(Boolean).map(Number).slice(0, 3); go() };
    q(c, '#tch').onclick = function (e) { e.preventDefault(); holForm() };
  }
  function editDay(s, dd) {
    var L = (H.pun[dd] || {})[s.id] || [], f = L[0] || {}, l = L[L.length - 1] || {};
    modal('<div class="h2">✎ ' + esc(s.nm) + ' · ' + nice(dd) + '</div><p class="sub">Fix a missed punch. The change is noted on the time card as "edited by HR".</p><div class="row" style="gap:8px"><div style="flex:1"><label>In</label><input id="e1" type="time" value="' + (f.i || '') + '"></div><div style="flex:1"><label>Out</label><input id="e2" type="time" value="' + (l.o || '') + '"></div></div>' +
      '<button class="btn full" id="es" style="margin-top:12px">Save</button><button class="btn ghost full" id="ec" style="margin-top:6px">Clear this day</button><button class="btn ghost full" data-x style="margin-top:6px">Cancel</button>', function (m) {
        q(m, '#es').onclick = function () { var a = q(m, '#e1').value, b = q(m, '#e2').value; if (!a) { q(m, '#e1').focus(); return } var P = H.pun[dd] = H.pun[dd] || {}; P[s.id] = [{ i: a, o: b || '', hr: 1 }]; m.remove(); go() };
        q(m, '#ec').onclick = function () { if (H.pun[dd]) delete H.pun[dd][s.id]; m.remove(); go() } });
  }
  function holForm() {
    modal('<div class="h2">🎌 Public holidays</div><p class="sub">Add the holidays your company gives. They show on time cards and in the calendar.</p>' + H.hol.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1 }).map(function (h, i) { return '<div class="hr-li"><div class="tx">' + esc(h.n) + '<small>' + nice(h.d) + '</small></div><button class="btn ghost sm" data-hd="' + h.d + '">✕</button></div>' }).join('') +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="h1" type="date" style="flex:1"><input id="h2" placeholder="Name" style="flex:1.3"></div><button class="btn full" id="ha" style="margin-top:8px">＋ Add</button><button class="btn ghost full" data-x style="margin-top:6px">Done</button>', function (m) {
        on(m, '[data-hd]', function (b) { H.hol = H.hol.filter(function (h) { return h.d !== b.getAttribute('data-hd') }); save(); b.closest('.hr-li').remove() });
        q(m, '#ha').onclick = function () { var d = q(m, '#h1').value, n = q(m, '#h2').value.trim(); if (!d || !n) return; H.hol.push({ d: d, n: n.slice(0, 40) }); m.remove(); save(); holForm() };
        m.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-x]')) go() }) });
  }
  function csv(S, ym) {
    var L = [['Name', 'Staff no', 'Date', 'Day', 'In', 'Out', 'Break', 'Hours', 'Overtime', 'Note']];
    S.forEach(function (s) { cardData(s, ym).R.forEach(function (r) { L.push([s.nm, s.no || '', r.d, r.w, r.i || '', r.o || '', r.i ? hm(r.br) : '', r.i ? hm(r.min) : '', r.ot ? hm(r.ot) : '', r.lv || '']) }) });
    var t = L.map(function (r) { return r.map(function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v }).join(',') }).join('\n'), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = 'Time-cards-' + ym + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove() }, 500);
  }
  var PCSS = '.pg{width:794px;min-height:1123px;padding:40px 44px;font-family:Montserrat,Arial,sans-serif;color:#1B2433;background:#fff;position:relative}.pg h1{font-size:22px;margin:0;color:#0B1F3A}.pg .s{font-size:11px;color:#5B6678}.pg table{width:100%;border-collapse:collapse;font-size:10.5px;margin-top:12px}.pg th{background:#0B1F3A;color:#F3DC97;padding:6px 5px;text-align:left}.pg td{padding:5px;border-bottom:1px solid #E6E1D6}.pg tr.we td{color:#9AA3B2;background:#F6F4EE}.pg tr.lv td{color:#16A085}.pg td.late{color:#C0392B;font-weight:800}.pg .t{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}.pg .t div{border:1px solid #E6E1D6;border-radius:8px;padding:7px;text-align:center;font-size:10px}.pg .t b{display:block;font-size:16px;color:#0B1F3A}.pg .sg{display:flex;justify-content:space-between;margin-top:34px;font-size:10px;color:#5B6678}.pg .sg span{border-top:1px solid #9AA3B2;padding-top:4px;width:44%}.pg .ft{position:absolute;bottom:22px;left:44px;right:44px;font-size:9px;color:#9AA3B2;display:flex;justify-content:space-between}.pg .k{display:inline-block;font-size:10px;font-weight:800;color:#C9952C;letter-spacing:.08em;text-transform:uppercase}';
  function cardPage(s, ym) {
    var X = cardData(s, ym), T = X.T, mn = MO[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4);
    return '<div class="pg"><div style="display:flex;justify-content:space-between"><div><span class="k">Monthly time card</span><h1>' + esc(s.nm) + '</h1><div class="s">' + esc(s.role || '') + (s.no ? ' · Staff no. ' + esc(s.no) : '') + ' · Shift ' + s.si + '–' + s.so + ' · Break ' + (+s.brk || 0) + ' min</div></div><div style="text-align:right"><b style="font-size:14px">' + esc(H.co.name || '') + '</b><div class="s">' + mn + '</div></div></div>' +
      '<table><tr><th>Date</th><th>Day</th><th>In</th><th>Out</th><th>Break</th><th>Hours</th><th>Overtime</th></tr>' + X.R.map(function (r) {
        if (r.lv) return '<tr class="' + (r.we ? 'we' : r.miss ? '' : 'lv') + '"><td>' + r.d.slice(8) + '</td><td>' + r.w + '</td><td colspan="5"' + (r.miss ? ' style="color:#C0392B"' : '') + '>' + esc(r.lv) + '</td></tr>';
        var e = ((H.pun[r.d] || {})[s.id] || [])[0] || {}; return '<tr><td>' + r.d.slice(8) + '</td><td>' + r.w + '</td><td class="' + (r.late ? 'late' : '') + '">' + r.i + (e.hr ? '*' : '') + '</td><td>' + (r.o || '–') + '</td><td>' + hm(r.br) + '</td><td>' + hm(r.min) + '</td><td>' + (r.ot ? hm(r.ot) : '–') + '</td></tr>' }).join('') + '</table>' +
      '<div class="t"><div><b>' + T.wd + '</b>days worked</div><div><b>' + hm(T.min) + '</b>hours</div><div><b>' + hm(T.ot) + '</b>overtime</div><div><b>' + T.late + '</b>late arrivals</div></div><div class="t"><div><b>' + T.sick + '</b>sick leave</div><div><b>' + T.annual + '</b>annual leave</div><div><b>' + T.absent + '</b>absent / no punch</div><div><b>' + T.hol + '</b>public holidays</div></div>' +
      '<div class="sg"><span>Employee signature</span><span>Manager approval</span></div><div class="ft"><span>* edited by HR · Made with Wealth Path Planner · HR Desk</span><span>' + nice(td()) + '</span></div></div>';
  }
  var LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
  function load(u) { return new Promise(function (ok, no) { if (document.querySelector('script[src="' + u + '"]')) return ok(); var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s) }) }
  function pdf(pages, name, btn, share) {
    var old = btn && btn.textContent; if (btn) { btn.textContent = '⏳ Making PDF…'; btn.disabled = true }
    var undo = function () { if (btn) { btn.textContent = old; btn.disabled = false } };
    Promise.all(LIBS.map(load)).then(function () {
      var ifr = document.createElement('iframe'); ifr.setAttribute('aria-hidden', 'true'); ifr.style.cssText = 'position:fixed;left:-10000px;top:0;width:820px;height:1200px;border:0'; document.body.appendChild(ifr);
      var dd = ifr.contentDocument; dd.open(); dd.write('<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#fff}' + PCSS + '</style></head><body>' + pages.join('') + '</body></html>'); dd.close();
      setTimeout(function () {
        var P = dd.querySelectorAll('.pg'), doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' }), i = 0;
        var next = function () { if (i >= P.length) return fin(); window.html2canvas(P[i], { scale: 2, backgroundColor: '#ffffff', windowWidth: 820 }).then(function (cv) { if (i) doc.addPage(); var h = Math.min(841.89, cv.height * 595.28 / cv.width); doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 595.28, h); i++; next() }).catch(function () { ifr.remove(); undo(); alert('Could not make the PDF. Try again.') }) };
        var fin = function () { ifr.remove(); undo(); var fn = name + '.pdf', blob = doc.output('blob'), file = null; try { file = new File([blob], fn, { type: 'application/pdf' }) } catch (e) {}
          if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name.replace(/-/g, ' ') }).catch(function () {}); return } doc.save(fn) };
        next() }, 400);
    }).catch(function () { undo(); alert('The PDF maker couldn\'t load. Check the internet connection and try again.') });
  }

  // ---------- 🏖️ Leave & absence ----------
  function wdays(a, b) { var n = 0, d = a; while (d <= b) { var w = dt(d).getDay(); if ((H.co.we || [0, 6]).indexOf(w) < 0 && !holOn(d)) n++; d = addD(d, 1) } return n }
  function lDays(l) { return l.ty === 'half' ? 0.5 : wdays(l.from, l.to || l.from) }
  function used(sid, ty, yr) { return H.leave.filter(function (l) { return l.sid === sid && l.ty === ty && l.st !== 'no' && String(l.from).slice(0, 4) === yr }).reduce(function (t, l) { return t + lDays(l) }, 0) }
  function ring(p, col, val, lab) { var r = 24, c = 2 * Math.PI * r; return '<div style="text-align:center;font-size:10.5px;opacity:.9"><svg width="62" height="62" viewBox="0 0 62 62" style="display:block;margin:0 auto 2px"><circle cx="31" cy="31" r="24" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/><circle cx="31" cy="31" r="24" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (c * Math.max(0, Math.min(1, p))).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 31 31)"/><text x="31" y="35" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="12" fill="currentColor">' + val + '</text></svg>' + lab + '</div>' }
  function leave() {
    var t = td(), S = active(), off = S.map(function (s) { return [s, leaveOn(s.id, t)] }).filter(function (x) { return x[1] });
    var workday = (H.co.we || [0, 6]).indexOf(new Date().getDay()) < 0 && !holOn(t), nowM = mins(now());
    var noNote = workday ? S.filter(function (s) { return !leaveOn(s.id, t) && !((H.pun[t] || {})[s.id] || []).length && nowM > mins(s.si) + 60 }) : [];
    var waiting = H.leave.filter(function (l) { return !l.st });
    var c = card('<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">🏖️ Off today</div><span class="hr-tag hr-y">' + DW[new Date().getDay()] + ' ' + shortD(t) + '</span></div>' +
      (off.length ? '<div class="hr-off">' + off.map(function (x) { var l = x[1], ty = LTI[l.ty] || LT[9]; return '<div><div class="hr-av" style="background:' + LCOL[l.ty] + ';color:#0b1a33">' + esc(ini(x[0].nm)) + '</div>' + esc(x[0].nm.split(' ')[0]) + '<span class="hr-tag" style="display:block;margin:2px 0 0;background:rgba(255,255,255,.08);color:' + LCOL[l.ty] + '">' + ty[2] + '</span></div>' }).join('') + '</div>' : '<p class="sub">Nobody is on leave today.</p>') +
      '<div class="hr-k"><div><b>' + S.filter(function (s) { return ((H.pun[t] || {})[s.id] || []).length }).length + '</b><small>in today</small></div><div><b style="color:#F2A08C">' + noNote.length + '</b><small>absent, no note</small></div><div><b>' + waiting.length + '</b><small>to approve</small></div></div>' +
      (noNote.length ? '<p class="sub" style="margin:4px 0 0">Not in and no note: ' + noNote.map(function (s) { return '<a href="#" data-nn="' + s.id + '" style="color:#F2A08C">' + esc(s.nm) + '</a>' }).join(', ') + '. Tap a name to record it.</p>' : '') +
      '<button class="btn full" id="lvn" style="margin-top:10px">＋ Record leave or absence</button>', 'hrleave');
    c.classList.add('full'); q(c, '#lvn').onclick = function () { leaveForm() }; on(c, '[data-nn]', function (b, e) { e.preventDefault(); leaveForm({ sid: b.getAttribute('data-nn'), ty: 'absent', from: t }) });
    if (S.length) { H.lb = staffBy(H.lb) ? H.lb : S[0].id; var s = staffBy(H.lb), yr = t.slice(0, 4), au = used(s.id, 'annual', yr), al = +s.al || 30;
      var b = card('<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0;font-size:18px">👤 Balances</div><select id="lbs" style="max-width:55%">' + S.map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.id ? ' selected' : '') + '>' + esc(x.nm) + '</option>' }).join('') + '</select></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px">' + ring((al - au) / al, '#2FC4A8', (al - au) + '/' + al, 'Annual left') + ring(Math.min(1, used(s.id, 'sick', yr) / 15), '#F2A08C', used(s.id, 'sick', yr) + ' used', 'Sick days ' + yr) + ring(Math.min(1, used(s.id, 'unpaid', yr) / 10), '#C8B5F5', String(used(s.id, 'unpaid', yr)), 'Unpaid') + '</div>' +
        '<p class="hr-foot">Annual days a year are set on each staff member (default 30). Counts working days only, without weekends and public holidays.</p>');
      q(b, '#lbs').onchange = function () { H.lb = this.value; go() } }
    var L = H.leave.slice().sort(function (a, b) { return (b.from + b.at) < (a.from + a.at) ? -1 : 1 }).slice(0, 25);
    var n = card('<div class="h2" style="font-size:18px">📝 Absence notes</div>' + (L.length ? L.map(noteHTML).join('') : '<p class="sub">No leave or absence recorded yet.</p>') +
      '<div class="grid2" style="margin-top:8px"><select id="lrm">' + [0, 1, 2].map(function (i) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return '<option value="' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '">' + MO[d.getMonth()] + ' ' + d.getFullYear() + '</option>' }).join('') + '</select><button class="btn ghost sm" id="lrp">📄 Leave report PDF</button></div>');
    on(n, '[data-la]', function (b) { var a = b.getAttribute('data-la').split('|'), l = H.leave.filter(function (z) { return z.id === a[0] })[0]; if (!l) return; if (a[1] === 'e') return leaveForm(l); if (a[1] === 'img') return viewImg(l); l.st = a[1] === 'ok' ? 'ok' : 'no'; go() });
    q(n, '#lrp').onclick = function () { var ym = q(n, '#lrm').value; pdf([leavePage(ym)], 'Leave-report-' + ym, this) };
  }
  function noteHTML(l) {
    var s = staffBy(l.sid) || { nm: l.nm || '?' }, ty = LTI[l.ty] || LT[9], n = lDays(l), rep = l.ty === 'absent' ? H.leave.filter(function (z) { return z.sid === l.sid && z.ty === 'absent' && String(z.from).slice(0, 7) === String(l.from).slice(0, 7) && z.from <= l.from }).length : 0;
    return '<div class="hr-note"><span class="bd" style="background:' + LCOL[l.ty] + '"></span><div style="flex:1;min-width:0"><b>' + esc(s.nm) + ' · ' + ty[1] + ' ' + ty[2] + '</b><small style="display:block;font-size:11.5px;opacity:.75">' + nice(l.from) + (l.to && l.to !== l.from ? ' – ' + nice(l.to) : '') + ' · ' + n + ' day' + (n === 1 ? '' : 's') + (s.role ? ' · ' + esc(s.role) : '') + '</small>' + (l.note ? '<q>“' + esc(l.note) + '”</q>' : '') +
      '<div class="mt">' + (l.st === 'ok' ? '<span class="hr-tag hr-g">✓ approved</span>' : l.st === 'no' ? '<span class="hr-tag hr-r">declined</span>' : '<span class="hr-tag hr-y">⏳ waiting</span><button class="hr-tag hr-g" data-la="' + l.id + '|ok">Approve</button><button class="hr-tag hr-r" data-la="' + l.id + '|no">Decline</button>') +
      (rep > 1 ? '<span class="hr-tag hr-r">⚠ ' + (rep === 2 ? '2nd' : rep === 3 ? '3rd' : rep + 'th') + ' this month</span>' : '') + (l.img ? '<button class="hr-tag hr-y" data-la="' + l.id + '|img">📎 certificate</button>' : '') + (l.ho ? '<span class="hr-tag hr-v">🔁 ' + esc(l.ho) + '</span>' : '') + '<button class="hr-tag hr-y" data-la="' + l.id + '|e">✎</button></div></div></div>';
  }
  function viewImg(l) { modal('<img src="' + l.img + '" alt="Certificate" style="width:100%;border-radius:12px"><button class="btn ghost full" data-x style="margin-top:8px">Close</button>') }
  function shrink(file, cb) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 720 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.6)) }; im.onerror = function () { cb('') }; im.src = r.result }; r.readAsDataURL(file) }
  function leaveForm(e0) {
    var S = active(); if (!S.length) { alert('Add your staff in Time clock first.'); return }
    var e = e0 || {}, ed = !!e.id, ty = e.ty || 'annual', img = e.img || '';
    var m = modal('<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">📝 ' + (ed ? 'Edit absence note' : 'New absence note') + '</div><button class="btn ghost sm" data-x>✕</button></div>' +
      '<label>Who</label><select id="l1">' + S.map(function (s) { return '<option value="' + s.id + '"' + (s.id === e.sid ? ' selected' : '') + '>' + esc(s.nm) + (s.role ? ' · ' + esc(s.role) : '') + '</option>' }).join('') + '</select>' +
      '<label>Type</label><div class="hr-seg" id="l2">' + LT.map(function (x) { return '<button data-ty="' + x[0] + '" class="' + (x[0] === ty ? 'on' : '') + '">' + x[1] + ' ' + x[2] + '</button>' }).join('') + '</div>' +
      '<div class="row" style="gap:8px"><div style="flex:1"><label>From</label><input id="l3" type="date" value="' + (e.from || td()) + '"></div><div style="flex:1"><label>To</label><input id="l4" type="date" value="' + (e.to || e.from || td()) + '"></div></div><p class="sub" id="l5" style="margin:4px 0 0"></p>' +
      '<label>Note</label><textarea id="l6" rows="3" placeholder="e.g. Fever, doctor visit. Back on Monday. His viewings moved to Sara.">' + esc(e.note || '') + '</textarea>' +
      '<label>Certificate or proof (photo, optional)</label><div class="row" style="gap:8px;align-items:center"><img id="l7i" alt="" style="width:48px;height:48px;border-radius:8px;object-fit:cover;' + (img ? '' : 'display:none') + '" src="' + (img || '') + '"><input id="l7" type="file" accept="image/*" style="flex:1"></div>' +
      '<label>Hand over leads, viewings or work to</label><input id="l8" value="' + esc(e.ho || '') + '" placeholder="Name (optional)">' +
      '<div class="hr-li" style="margin-top:8px"><div class="tx">Approved by me</div><input id="l9" type="checkbox" style="width:auto"' + (e.st === 'ok' || !ed ? ' checked' : '') + '></div>' +
      '<div class="hr-li"><div class="tx">Email the team leader<small>Opens an email draft for you to send</small></div><input id="l10" type="checkbox" style="width:auto"></div>' +
      '<button class="btn full" id="ls" style="margin-top:12px">Save absence note</button>' + (ed ? '<button class="btn ghost full" id="ld" style="margin-top:6px;color:#F2A08C">Delete</button>' : ''), function (m) {
        var upd = function () { var a = q(m, '#l3').value, b = q(m, '#l4').value || a; if (b < a) { b = a; q(m, '#l4').value = a } var n = ty === 'half' ? 0.5 : wdays(a, b), s = staffBy(q(m, '#l1').value), yr = a.slice(0, 4), u = s ? used(s.id, ty, yr) - (ed && e.ty === ty ? lDays(e) : 0) : 0;
          q(m, '#l5').textContent = n + ' working day' + (n === 1 ? '' : 's') + (ty === 'annual' && s ? ' · ' + Math.max(0, (+s.al || 30) - u - n) + ' annual days left after this' : ty === 'sick' ? ' · ' + (u + n) + ' sick days this year' : '') };
        on(m, '[data-ty]', function (b) { ty = b.getAttribute('data-ty'); [].forEach.call(m.querySelectorAll('[data-ty]'), function (x) { x.classList.toggle('on', x === b) }); if (ty === 'half' || ty === 'late' || ty === 'absent') q(m, '#l4').value = q(m, '#l3').value; upd() });
        q(m, '#l3').onchange = upd; q(m, '#l4').onchange = upd; q(m, '#l1').onchange = upd; upd();
        q(m, '#l7').onchange = function () { var f = this.files && this.files[0]; if (!f) return; shrink(f, function (u) { img = u; var i = q(m, '#l7i'); i.src = u; i.style.display = u ? '' : 'none' }) };
        q(m, '#ls').onclick = function () { var o = ed ? e : { id: uid(), at: Date.now() }; o.sid = q(m, '#l1').value; o.ty = ty; o.from = q(m, '#l3').value || td(); o.to = q(m, '#l4').value || o.from; o.note = q(m, '#l6').value.trim().slice(0, 400); o.img = img; o.ho = q(m, '#l8').value.trim().slice(0, 40); o.st = q(m, '#l9').checked ? 'ok' : (o.st === 'no' ? 'no' : '');
          if (!ed) H.leave.push(o); var mail = q(m, '#l10').checked, s = staffBy(o.sid); m.remove(); save();
          if (mail && s) location.href = 'mailto:?subject=' + encodeURIComponent((LTI[o.ty] || LT[9])[2] + ': ' + s.nm + ' · ' + nice(o.from) + (o.to !== o.from ? ' – ' + nice(o.to) : '')) + '&body=' + encodeURIComponent('Hi,\n\n' + s.nm + (s.role ? ' (' + s.role + ')' : '') + ' is on ' + (LTI[o.ty] || LT[9])[2].toLowerCase() + (o.ty === 'absent' ? '' : ' leave') + ' from ' + nice(o.from) + ' to ' + nice(o.to) + '.' + (o.note ? '\nNote: ' + o.note : '') + (o.ho ? '\nWork handed over to: ' + o.ho : '') + '\n\nThanks');
          go('leave') };
        if (ed) q(m, '#ld').onclick = function () { if (!confirm('Delete this absence note?')) return; H.leave = H.leave.filter(function (z) { return z.id !== e.id }); m.remove(); go('leave') } });
    return m;
  }
  function leavePage(ym) {
    var L = H.leave.filter(function (l) { return l.st !== 'no' && (String(l.from).slice(0, 7) === ym || String(l.to || l.from).slice(0, 7) === ym) }).sort(function (a, b) { return a.from < b.from ? -1 : 1 }), mn = MO[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4), by = {};
    L.forEach(function (l) { by[l.ty] = (by[l.ty] || 0) + lDays(l) });
    return '<div class="pg"><span class="k">Leave & absence report</span><h1>' + esc(H.co.name || 'Team') + ' · ' + mn + '</h1><div class="s">' + L.length + ' record' + (L.length === 1 ? '' : 's') + ' · ' + active().length + ' staff</div>' +
      '<div class="t">' + LT.filter(function (x) { return by[x[0]] }).slice(0, 8).map(function (x) { return '<div><b>' + by[x[0]] + '</b>' + x[2] + ' days</div>' }).join('') + '</div>' +
      '<table><tr><th>Name</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th><th>Note</th></tr>' + L.map(function (l) { var s = staffBy(l.sid) || { nm: '?' }; return '<tr><td>' + esc(s.nm) + '</td><td>' + (LTI[l.ty] || LT[9])[2] + '</td><td>' + shortD(l.from) + '</td><td>' + shortD(l.to || l.from) + '</td><td>' + lDays(l) + '</td><td>' + (l.st === 'ok' ? 'Approved' : 'Waiting') + '</td><td>' + esc(l.note || '') + (l.img ? ' (certificate on file)' : '') + '</td></tr>' }).join('') + '</table>' +
      '<div class="sg"><span>Prepared by HR</span><span>Manager approval</span></div><div class="ft"><span>Made with Wealth Path Planner · HR Desk</span><span>' + nice(td()) + '</span></div></div>';
  }

  // ---------- 📅 Calendar ----------
  function events(from, to) {
    var E = [];
    H.joiners.filter(function (j) { return !j.done }).forEach(function (j) { var pe = addM(j.join, +j.prob || 6); E.push({ d: j.join, ic: '🧳', t: j.nm + ' joins', c: 'p' }); E.push({ d: pe, ic: '⚖️', t: j.nm + ' · probation ends: confirm or extend', c: 'p' }); [30, 60, 90].forEach(function (n) { E.push({ d: addD(j.join, n), ic: '💬', t: j.nm + ' · day ' + n + ' check-in', c: 'p' }) }) });
    active().forEach(function (s) { if (!s.join) return; var y = +from.slice(0, 4); [y, y + 1].forEach(function (yy) { var d = yy + s.join.slice(4), n = yy - +s.join.slice(0, 4); if (n > 0) E.push({ d: d, ic: '🎉', t: s.nm + ' · ' + n + ' year' + (n > 1 ? 's' : '') + ' with us', c: 'p' }) }) });
    H.hol.forEach(function (h) { E.push({ d: h.d, ic: '🎌', t: h.n, c: 'h' }) });
    H.leave.filter(function (l) { return l.st !== 'no' }).forEach(function (l) { var s = staffBy(l.sid); E.push({ d: l.from, ic: (LTI[l.ty] || LT[9])[1], t: (s ? s.nm : '?') + ' · ' + (LTI[l.ty] || LT[9])[2] + (l.to && l.to !== l.from ? ' until ' + shortD(l.to) : ''), c: 'l', to: l.to || l.from }) });
    return E.filter(function (e) { return (e.to || e.d) >= from && e.d <= to }).sort(function (a, b) { return a.d < b.d ? -1 : 1 });
  }
  function cal() {
    H.cm = H.cm || td().slice(0, 7); var ym = H.cm, ds = monthDays(ym), E = events(ym + '-01', ds[ds.length - 1]), first = (dt(ds[0]).getDay() + 6) % 7, mark = {};
    E.forEach(function (e) { var d = e.d; do { if (d.slice(0, 7) === ym) mark[d] = mark[d] === 'h' ? 'h' : e.c; d = addD(d, 1) } while (e.to && d <= e.to) });
    var grid = '<div class="hr-cal">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<b>' + x + '</b>' }).join('') + new Array(first + 1).join('<span style="background:none"></span>') + ds.map(function (d) { return '<span class="' + (mark[d] || '') + (d === td() ? ' t' : '') + '">' + +d.slice(8) + '</span>' }).join('') + '</div>';
    var c = card('<div class="row" style="justify-content:space-between;align-items:center"><button class="btn ghost sm" data-cm="-1">‹</button><div class="h2" style="margin:0">📅 ' + MO[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4) + '</div><button class="btn ghost sm" data-cm="1">›</button></div>' + grid +
      '<p class="hr-foot" style="margin-top:0">🟥 public holiday · 🟩 leave · 🟨 joiners, check-ins, probation ends, anniversaries</p>' +
      (E.length ? E.map(function (e) { return '<div class="hr-li"><span style="font-size:20px">' + e.ic + '</span><div class="tx">' + esc(e.t) + '<small>' + nice(e.d) + '</small></div></div>' }).join('') : '<p class="sub">Nothing this month yet.</p>') +
      '<button class="btn ghost full sm" id="chol" style="margin-top:8px">🎌 Public holidays</button>');
    c.classList.add('full'); on(c, '[data-cm]', function (b) { H.cm = addM(H.cm + '-01', +b.getAttribute('data-cm')).slice(0, 7); go() }); q(c, '#chol').onclick = holForm;
  }

  // ---------- 🪪 Renewals (uses My Renewals) ----------
  function ren() {
    var L = ((D.grow || {}).docs || []).filter(function (x) { return x.exp }), t = td(), team = L.filter(function (x) { return x.who && x.who !== 'Me' }), ex = team.filter(function (x) { return x.exp < t }), soon = team.filter(function (x) { return x.exp >= t && days(t, x.exp) <= 30 });
    var c = card('<div class="h2">🪪 Team renewals</div><p class="sub">Visas, Emirates IDs, labour cards, insurance and the trade licence, with push, email and calendar reminders. Uses My Renewals: set "Whose" to the staff member\'s name or initials. Never type ID numbers.</p>' +
      '<div class="hr-k"><div><b style="color:#F2A08C">' + ex.length + '</b><small>expired</small></div><div><b>' + soon.length + '</b><small>in 30 days</small></div><div><b style="color:#5BE3C8">' + (team.length - ex.length - soon.length) + '</b><small>all good</small></div></div>' +
      team.slice().sort(function (a, b) { return a.exp < b.exp ? -1 : 1 }).slice(0, 12).map(function (x) { var n = days(t, x.exp); return '<div class="hr-li"><div class="hr-av" style="width:32px;height:32px;flex-basis:32px;font-size:11px">' + esc(ini(x.who)) + '</div><div class="tx">' + esc(x.n || 'Document') + ' · ' + esc(x.who) + '<small style="color:' + (n < 0 ? '#F2A08C' : n <= 30 ? '#F3DC97' : '') + '">' + (n < 0 ? 'Expired ' + (-n) + ' days ago' : 'in ' + n + ' days · ' + shortD(x.exp)) + '</small></div><span class="hr-tag ' + (n < 0 ? 'hr-r' : n <= 30 ? 'hr-y' : 'hr-g') + '">' + (n < 0 ? 'Renew' : n <= 30 ? 'Soon' : 'OK') + '</span></div>' }).join('') +
      '<button class="btn full" id="rgo" style="margin-top:10px">🗓️ Open My Renewals (scan or add)</button>');
    c.classList.add('full'); q(c, '#rgo').onclick = function () { k.go('ren') };
  }

  // ---------- 🧮 End of service ----------
  function eosCalc(e) {
    var b = +e.b || 0, a = e.j, z = e.l || td(); if (!a || !b || z <= a) return null;
    var dd = days(a, z) - (+e.u || 0), yrs = dd / 365, f = Math.min(yrs, 5), r = Math.max(0, yrs - 5), daily = b / 30;
    var gr = yrs < 1 ? 0 : Math.min(daily * (21 * f + 30 * r), b * 24), lv = daily * (+e.al || 0);
    return { yrs: yrs, gr: gr, lv: lv, tot: gr + lv + (+e.o || 0), cap: yrs >= 1 && daily * (21 * f + 30 * r) > b * 24 };
  }
  function eos() {
    var e = H.eos, R = eosCalc(e), S = active();
    var c = card('<div class="h2">🧮 End-of-service</div><p class="sub">Gratuity and final settlement under the UAE Labour Law (Federal Decree-Law 33 of 2021) for full-time private-sector employees.</p>' +
      (S.length ? '<label class="sub">Fill from staff</label><select id="ef"><option value="">Pick someone…</option>' + H.staff.map(function (s) { return '<option value="' + s.id + '">' + esc(s.nm) + '</option>' }).join('') + '</select>' : '') +
      '<div class="grid2" style="margin-top:8px"><label class="sub">Basic monthly salary (AED)<input id="e1" type="number" min="0" value="' + (e.b || '') + '"></label><label class="sub">Unused leave days<input id="e4" type="number" min="0" value="' + (e.al || '') + '"></label><label class="sub">Joined<input id="e2" type="date" value="' + (e.j || '') + '"></label><label class="sub">Last working day<input id="e3" type="date" value="' + (e.l || td()) + '"></label><label class="sub">Unpaid leave days to leave out<input id="e5" type="number" min="0" value="' + (e.u || '') + '"></label><label class="sub">Other amounts owed (AED)<input id="e6" type="number" value="' + (e.o || '') + '"></label></div>' +
      (R ? '<div style="margin-top:10px;padding:12px;border-radius:14px;border:1px solid rgba(212,175,55,.5);background:linear-gradient(135deg,rgba(245,215,122,.13),rgba(201,149,44,.06))">' +
        '<div class="hr-li"><div class="tx">Service</div><b>' + Math.floor(R.yrs) + ' y ' + Math.floor((R.yrs % 1) * 12) + ' m</b></div><div class="hr-li"><div class="tx">Gratuity' + (R.yrs < 1 ? '<small>Less than 1 year of service: no gratuity</small>' : R.cap ? '<small>Capped at 2 years of basic salary</small>' : '<small>21 days of basic salary a year for the first 5 years, 30 days a year after</small>') + '</div><b style="color:#F3DC97">' + money(R.gr) + '</b></div>' +
        '<div class="hr-li"><div class="tx">Leave encashment<small>Unused days × basic salary ÷ 30</small></div><b>' + money(R.lv) + '</b></div>' + (+e.o ? '<div class="hr-li"><div class="tx">Other amounts</div><b>' + money(e.o) + '</b></div>' : '') +
        '<div class="hr-li"><div class="tx"><b>Final settlement</b></div><b style="font-size:20px;color:#F3DC97">' + money(R.tot) + '</b></div></div>' : '<p class="sub" style="margin-top:8px">Type the basic salary and both dates to see the settlement.</p>') +
      '<button class="btn full" id="ep" style="margin-top:10px"' + (R ? '' : ' disabled') + '>📄 Settlement sheet PDF</button>' +
      '<p class="hr-foot">Estimate only, not legal advice. The daily rate is basic salary ÷ 30; partial years count pro rata; total gratuity can\'t exceed 2 years of basic salary; at least 1 year of continuous service is needed. UAE nationals are covered by the pension law instead. Settlements are due within 14 days of the contract ending. Rules: <a href="https://u.ae/en/information-and-services/jobs/end-of-service-benefits-for-employees-in-the-private-sector" target="_blank" style="color:#F3DC97">u.ae (official)</a></p>');
    c.classList.add('full');
    var rd = function () { H.eos = { b: +q(c, '#e1').value || 0, j: q(c, '#e2').value, l: q(c, '#e3').value, al: +q(c, '#e4').value || 0, u: +q(c, '#e5').value || 0, o: +q(c, '#e6').value || 0, nm: H.eos.nm || '' }; go() };
    ['#e1', '#e2', '#e3', '#e4', '#e5', '#e6'].forEach(function (s) { q(c, s).onchange = rd });
    if (q(c, '#ef')) q(c, '#ef').onchange = function () { var s = staffBy(this.value); if (!s) return; H.eos.nm = s.nm; H.eos.j = s.join || H.eos.j; H.eos.l = s.left || H.eos.l || td(); var yr = td().slice(0, 4); H.eos.al = Math.max(0, (+s.al || 30) - used(s.id, 'annual', yr)); go() };
    q(c, '#ep').onclick = function () { if (!R) return; pdf(['<div class="pg"><span class="k">End-of-service settlement (estimate)</span><h1>' + esc(e.nm || 'Employee') + '</h1><div class="s">' + esc(H.co.name || '') + ' · prepared ' + nice(td()) + '</div><table><tr><th>Item</th><th>Detail</th><th style="text-align:right">Amount</th></tr>' +
      '<tr><td>Basic monthly salary</td><td></td><td style="text-align:right">' + money(e.b) + '</td></tr><tr><td>Service</td><td>' + nice(e.j) + ' – ' + nice(e.l || td()) + (e.u ? ' (minus ' + e.u + ' unpaid days)' : '') + '</td><td style="text-align:right">' + Math.floor(R.yrs) + ' y ' + Math.floor((R.yrs % 1) * 12) + ' m</td></tr>' +
      '<tr><td>Gratuity</td><td>21 days a year for the first 5 years, 30 days a year after; max 2 years of basic</td><td style="text-align:right">' + money(R.gr) + '</td></tr><tr><td>Leave encashment</td><td>' + (+e.al || 0) + ' days × basic ÷ 30</td><td style="text-align:right">' + money(R.lv) + '</td></tr>' + (+e.o ? '<tr><td>Other amounts</td><td></td><td style="text-align:right">' + money(e.o) + '</td></tr>' : '') +
      '<tr><td><b>Final settlement</b></td><td></td><td style="text-align:right"><b>' + money(R.tot) + '</b></td></tr></table><p class="s" style="margin-top:14px">Estimate under UAE Federal Decree-Law 33 of 2021 (Article 51), for full-time private-sector employees. Not legal advice; check the final figures with MOHRE or a legal adviser. Settlements are due within 14 days of the contract ending.</p><div class="sg"><span>Employee signature</span><span>HR / Manager</span></div><div class="ft"><span>Made with Wealth Path Planner · HR Desk</span><span>' + nice(td()) + '</span></div></div>'], 'End-of-service-' + String(e.nm || 'employee').replace(/\W+/g, '-'), this) };
  }

  // ---------- 🎤 Interview kit ----------
  var QB = { sales: ['Tell me about a deal you closed that almost fell through.', 'How do you find new clients when leads are slow?', 'How do you handle a client who says "it\'s too expensive"?', 'What numbers do you track every week, and why?'],
    acc: ['Walk me through a month-end close you ran.', 'How do you handle VAT returns in the UAE?', 'Tell me about a mistake you caught late, and what you changed.', 'How do you keep records ready for an audit?'],
    front: ['How do you handle three people asking for help at once?', 'Tell me about a difficult visitor and how you calmed them.', 'How do you keep the diary and meeting rooms in order?', 'What does great first impression mean to you?'],
    gen: ['Tell me about your proudest result at work.', 'Describe a time you disagreed with your manager. What happened?', 'How do you plan a busy week?', 'Why this role, and why now?'] };
  function qbFor(t) { return /sale|agent|broker|leasing|business dev/i.test(t) ? QB.sales : /account|finance|audit|book/i.test(t) ? QB.acc : /recept|front|admin|secret|office/i.test(t) ? QB.front : QB.gen }
  function intv() {
    var R = H.roles.filter(function (r) { return !r.closed }); if (!R.length) { card('<div class="h2">🎤 Interview kit</div><p class="sub">Open a role on the Hiring board first. Each role gets its own questions and candidate scores.</p>').classList.add('full'); return }
    H.ivr = R.some(function (r) { return r.id === H.ivr }) ? H.ivr : R[0].id; var r = R.filter(function (x) { return x.id === H.ivr })[0], K = H.iv[r.id] = H.iv[r.id] || { q: qbFor(r.t).slice(), c: [] };
    var avg = function (c) { var v = (c.sc || []).filter(function (x) { return x > 0 }); return v.length ? v.reduce(function (a, b) { return a + b }, 0) / v.length : 0 };
    var c = card('<div class="row" style="justify-content:space-between;align-items:center;gap:8px"><div class="h2" style="margin:0">🎤 Interview kit</div><select id="ivr" style="max-width:55%">' + R.map(function (x) { return '<option value="' + x.id + '"' + (x.id === r.id ? ' selected' : '') + '>' + esc(x.t) + '</option>' }).join('') + '</select></div><p class="sub">Ask every candidate the same questions and score each 1–5, so the choice is fair.</p>' +
      K.q.map(function (t, i) { return '<div class="hr-li"><div class="tx">' + (i + 1) + '. ' + esc(t) + '</div><button class="btn ghost sm" data-qd="' + i + '" aria-label="Remove">✕</button></div>' }).join('') +
      '<div class="row" style="gap:6px;margin-top:6px"><input id="ivq" placeholder="Add your own question" style="flex:1"><button class="btn sm" id="ivqa">＋</button></div><button class="btn ghost full sm" id="ivs" style="margin-top:6px">💡 Suggest questions for this role</button>');
    c.classList.add('full');
    q(c, '#ivr').onchange = function () { H.ivr = this.value; go() };
    on(c, '[data-qd]', function (b) { K.q.splice(+b.getAttribute('data-qd'), 1); go() });
    q(c, '#ivqa').onclick = function () { var v = q(c, '#ivq').value.trim(); if (v) { K.q.push(v.slice(0, 160)); go() } };
    q(c, '#ivs').onclick = function () { var add = qbFor(r.t).concat(QB.gen).filter(function (x) { return K.q.indexOf(x) < 0 }).slice(0, 3); if (!add.length) { this.textContent = 'All suggestions already added'; return } K.q = K.q.concat(add); go() };
    var C = K.c.slice().sort(function (a, b) { return avg(b) - avg(a) });
    var c2 = card('<div class="h2" style="font-size:18px">🏆 Candidates compared</div>' + (C.length ? C.map(function (x, n) { var a = avg(x); return '<div class="hr-li"><div class="tx"><b>' + esc(x.nm) + '</b><small>' + K.q.map(function (t, i) { return 'Q' + (i + 1) + ' <select data-sc="' + x.id + '|' + i + '" style="width:auto;padding:2px 4px">' + [0, 1, 2, 3, 4, 5].map(function (v) { return '<option value="' + v + '"' + ((x.sc || [])[i] === v ? ' selected' : '') + '>' + (v || '–') + '</option>' }).join('') + '</select>' }).join(' ') + '</small></div><b style="font-size:18px;color:' + (n === 0 && a ? '#F3DC97' : 'inherit') + '">' + (a ? a.toFixed(1) : '–') + '</b></div>' }).join('') : '<p class="sub">Add the people you interview for this role.</p>') +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="ivc" placeholder="Candidate first name" style="flex:1"><button class="btn sm" id="ivca">＋ Add</button></div>' + (C.length && avg(C[0]) ? '<button class="btn full" id="ivo" style="margin-top:8px">Move ' + esc(C[0].nm) + ' to Offer ›</button>' : ''));
    on(c2, '[data-sc]', function () {}); [].forEach.call(c2.querySelectorAll('[data-sc]'), function (s) { s.onchange = function () { var a = s.getAttribute('data-sc').split('|'), x = K.c.filter(function (z) { return z.id === a[0] })[0]; if (!x) return; x.sc = x.sc || []; x.sc[+a[1]] = +s.value; go() } });
    q(c2, '#ivca').onclick = function () { var v = q(c2, '#ivc').value.trim(); if (!v) return; K.c.push({ id: uid(), nm: v.slice(0, 30), sc: [] }); r.s = r.s || {}; r.s.iv = (+r.s.iv || 0) + 1; glog('iv', 1); go() };
    if (q(c2, '#ivo')) q(c2, '#ivo').onclick = function () { r.s = r.s || {}; r.s.of = (+r.s.of || 0) + 1; glog('of', 1); C[0].off = td(); H.sec = 'hire'; go() };
  }

  // ---------- 📊 Report ----------
  function rep() {
    H.rm = H.rm || td().slice(0, 7); var ym = H.rm, S = rStats(), all = H.staff, yr = ym.slice(0, 4);
    var head = all.filter(function (s) { return (!s.join || s.join.slice(0, 7) <= ym) && (!s.left || s.left.slice(0, 7) >= ym) }).length;
    var joined = H.joiners.filter(function (j) { return String(j.join).slice(0, 7) === ym }).length + all.filter(function (s) { return String(s.join || '').slice(0, 7) === ym && !H.joiners.some(function (j) { return j.nm === s.nm }) }).length;
    var left = all.filter(function (s) { return String(s.left || '').slice(0, 7) === ym }).length, leftY = all.filter(function (s) { return String(s.left || '').slice(0, 4) === yr }).length;
    var lt = 0, lv = 0; active().forEach(function (s) { var X = cardData(s, ym).T; lt += X.late; lv += X.sick + X.annual + X.other });
    var hist = []; for (var i = 5; i >= 0; i--) { var m = addM(ym + '-01', -i).slice(0, 7); hist.push([m, all.filter(function (s) { return (!s.join || s.join.slice(0, 7) <= m) && (!s.left || s.left.slice(0, 7) >= m) }).length]) }
    var mx = Math.max.apply(null, hist.map(function (h) { return h[1] }).concat([1]));
    var rows = [['Turnover this year', head ? (leftY / head * 100).toFixed(1) + '%' : '–'], ['Roles still open', S.open], ['Average time to hire', S.tth == null ? '–' : S.tth + ' days'], ['Offers accepted', S.acc == null ? '–' : S.acc + '%'], ['Late arrivals this month', lt], ['Leave days this month', lv], ['Joiners fully onboarded', H.joiners.filter(function (j) { return j.done && String(j.done).slice(0, 7) === ym }).length + ' of ' + H.joiners.filter(function (j) { return String(j.join).slice(0, 7) <= ym && (!j.done || String(j.done).slice(0, 7) >= ym) }).length]];
    var c = card('<div class="row" style="justify-content:space-between;align-items:center"><button class="btn ghost sm" data-rm="-1">‹</button><div class="h2" style="margin:0">📊 ' + MO[+ym.slice(5) - 1] + ' ' + yr + '</div><button class="btn ghost sm" data-rm="1">›</button></div><p class="sub">One page for your manager, filled in from your desk.</p>' +
      '<div class="hr-k"><div><b>' + head + '</b><small>headcount</small></div><div><b style="color:#5BE3C8">+' + joined + '</b><small>joined</small></div><div><b style="color:#F2A08C">−' + left + '</b><small>left</small></div></div>' +
      '<div style="display:flex;align-items:flex-end;gap:6px;height:70px;margin:8px 0 2px">' + hist.map(function (h, i) { return '<i style="flex:1;border-radius:4px 4px 0 0;height:' + Math.max(6, h[1] / mx * 100) + '%;background:' + (i === 5 ? 'linear-gradient(180deg,#5BE3C8,#16A085)' : 'linear-gradient(180deg,#F5D77A,#C9952C)') + '"></i>' }).join('') + '</div><div style="display:flex;justify-content:space-between;font-size:10px;opacity:.7;margin-bottom:8px">' + hist.map(function (h) { return '<span>' + MO[+h[0].slice(5) - 1] + '</span>' }).join('') + '</div>' +
      rows.map(function (r) { return '<div class="hr-li"><div class="tx">' + r[0] + '</div><b>' + r[1] + '</b></div>' }).join('') +
      '<div class="grid2" style="margin-top:10px"><button class="btn" id="rpd">📄 Download PDF</button><button class="btn ghost" id="rps">📤 Share with my manager</button></div>');
    c.classList.add('full'); on(c, '[data-rm]', function (b) { H.rm = addM(H.rm + '-01', +b.getAttribute('data-rm')).slice(0, 7); go() });
    var page = function () { return '<div class="pg"><span class="k">Monthly HR report</span><h1>' + esc(H.co.name || 'Team') + ' · ' + MO[+ym.slice(5) - 1] + ' ' + yr + '</h1><div class="s">Prepared ' + nice(td()) + '</div><div class="t"><div><b>' + head + '</b>headcount</div><div><b>+' + joined + '</b>joined</div><div><b>−' + left + '</b>left</div><div><b>' + S.open + '</b>roles open</div></div><table><tr><th>Measure</th><th style="text-align:right">Value</th></tr>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td style="text-align:right">' + r[1] + '</td></tr>' }).join('') + '</table>' +
      '<table><tr><th>Open role</th><th>CVs</th><th>Shortlist</th><th>Interview</th><th>Offer</th><th>Joined</th><th>Days open</th></tr>' + H.roles.filter(function (r) { return !r.closed }).map(function (r) { var s = r.s || {}; return '<tr><td>' + esc(r.t) + ((+r.n || 1) > 1 ? ' ×' + r.n : '') + '</td><td>' + (s.cv || 0) + '</td><td>' + (s.sl || 0) + '</td><td>' + (s.iv || 0) + '</td><td>' + (s.of || 0) + '</td><td>' + (s.jn || 0) + '</td><td>' + (r.open ? days(r.open, td()) : '') + '</td></tr>' }).join('') + '</table><div class="ft"><span>Made with Wealth Path Planner · HR Desk</span><span>' + nice(td()) + '</span></div></div>' };
    q(c, '#rpd').onclick = function () { pdf([page()], 'HR-report-' + ym, this) }; q(c, '#rps').onclick = function () { pdf([page()], 'HR-report-' + ym, this, true) };
  }

  // ---------- ➕ More ----------
  var TPL = { jd: ['📝 Job description', 'Job title: [Title]\nTeam: [Team] · Reports to: [Manager]\nLocation: [City], UAE\n\nAbout the role\n[Two lines on why this role matters]\n\nWhat you will do\n• [Main duty 1]\n• [Main duty 2]\n• [Main duty 3]\n\nWhat you bring\n• [Experience]\n• [Skills / licences]\n• [Languages]\n\nWhat we offer\n• [Salary range / commission]\n• [Visa, medical insurance, annual leave]\n\nTo apply, send your CV to [email].'],
    offer: ['📨 Offer letter (draft)', 'Dear [Name],\n\nWe are pleased to offer you the position of [Title] at [Company], starting on [Date].\n\nBasic salary: AED [amount] a month\nAllowances: [housing / transport]\nProbation: [6] months\nWorking hours: [hours], [days]\nAnnual leave: [30] days a year\nBenefits: residence visa, medical insurance\n\nThis offer depends on a successful medical test and visa approval. Please sign and return a copy by [date].\n\nKind regards,\n[Your name]\n[Title]'],
    rej: ['🙏 Rejection email', 'Dear [Name],\n\nThank you for your time and interest in the [Title] role. After careful thought, we have decided to move forward with another candidate whose experience fits this role more closely.\n\nWe were glad to meet you and will keep your CV for future roles that match your profile.\n\nWishing you every success,\n[Your name]'],
    warn: ['⚠️ Absence warning (draft)', 'Dear [Name],\n\nOn [date(s)] you were absent from work without notice or an approved reason. This is the [first/second] time this month.\n\nPlease speak to me on your next working day. Repeated absence without notice can lead to further steps under your contract and the company policy.\n\nRegards,\n[Your name], HR']};
  function more() {
    var c = card('<div class="h2">➕ More HR tools</div>' +
      Object.keys(TPL).map(function (x) { return '<div class="hr-li"><span style="font-size:22px">' + TPL[x][0].split(' ')[0] + '</span><div class="tx"><b>' + TPL[x][0].split(' ').slice(1).join(' ') + '</b><small>Copy, fill the [brackets] and send it yourself</small></div><button class="btn ghost sm" data-tp="' + x + '">Open</button></div>' }).join('') +
      '<div class="hr-li"><span style="font-size:22px">⚖️</span><div class="tx"><b>UAE labour law (official)</b><small>Leave, notice, working hours, end of service</small></div><a class="btn ghost sm" target="_blank" href="https://u.ae/en/information-and-services/jobs/employment-in-the-private-sector">Open</a></div>' +
      '<div class="hr-li"><span style="font-size:22px">🏛️</span><div class="tx"><b>MOHRE services</b><small>Contracts, work permits, complaints</small></div><a class="btn ghost sm" target="_blank" href="https://www.mohre.gov.ae/en/home.aspx">Open</a></div>' +
      '<div class="hr-li"><span style="font-size:22px">🇦🇪</span><div class="tx"><b>Emiratisation (Nafis)</b><small>Targets and support for hiring UAE nationals, where it applies</small></div><a class="btn ghost sm" target="_blank" href="https://nafis.gov.ae/">Open</a></div>' +
      '<div class="hr-li"><span style="font-size:22px">🎓</span><div class="tx"><b>Training & certificates</b><small>First aid, safety, licences: add them in My Renewals for reminders</small></div><button class="btn ghost sm" id="mtr">Open</button></div>' +
      '<div class="hr-li"><span style="font-size:22px">🚀</span><div class="tx"><b>My HR career</b><small>Set a CIPD / SHRM or salary goal in Goals</small></div><button class="btn ghost sm" id="mcg">Open</button></div>');
    c.classList.add('full'); on(c, '[data-tp]', function (b) { var t = TPL[b.getAttribute('data-tp')]; modal('<div class="h2">' + t[0] + '</div><textarea id="tt" rows="16">' + esc(t[1]) + '</textarea><button class="btn full" id="tc" style="margin-top:8px">📋 Copy</button><button class="btn ghost full" data-x style="margin-top:6px">Close</button>', function (m) { q(m, '#tc').onclick = function () { var v = q(m, '#tt').value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { q(m, '#tc').textContent = '✅ Copied' }).catch(function () { q(m, '#tt').select(); document.execCommand('copy'); q(m, '#tc').textContent = '✅ Copied' }) } }) });
    q(c, '#mtr').onclick = function () { k.go('ren') }; q(c, '#mcg').onclick = function () { k.go('plan') };
    var ex = H.exit.slice().reverse();
    var e = card('<div class="h2" style="font-size:18px">🚪 Exit & retention</div><p class="sub">Why people leave. Staff marked "left" in Time clock appear here; add the reason from the exit chat.</p>' + (ex.length ? ex.map(function (x) { return '<div class="hr-li"><div class="tx"><b>' + esc(x.nm) + '</b><small>Left ' + nice(x.d) + (x.why ? ' · ' + esc(x.why) : '') + '</small></div><button class="btn ghost sm" data-ew="' + x.id + '">' + (x.why ? '✎' : 'Add reason') + '</button></div>' }).join('') : '<p class="sub">No one has left yet.</p>'));
    on(e, '[data-ew]', function (b) { var x = H.exit.filter(function (z) { return z.id === b.getAttribute('data-ew') })[0]; if (!x) return; var v = prompt('Main reason they left (e.g. salary, manager, growth, relocation)', x.why || ''); if (v == null) return; x.why = v.trim().slice(0, 80); go() });
  }

  window.HRD = { render: render, allowed: allowed, isHR: isHR };
})();
