/* 🎓 Kids' Future Fund (Sam, 24 Dec 2026; blueprint "Kids' Future Fund 2.0"). A module inside the Planner, not a separate app:
   same login, same member record (D.kff), properties read from Portfolio (D.port.assets), never copied or changed here.
   Every number comes from kff-calc.js (KFC). Labels show where a number comes from: actual, you entered, benchmark, forecast, explained. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var K, D, k, F, NOW = new Date().getFullYear();
  var uid = function () { return Math.random().toString(36).slice(2, 9) };
  var short = function (n) { n = +n || 0; var a = Math.abs(n), s = n < 0 ? '−' : ''; return s + (a >= 1e6 ? (a / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'K' : fmt(a)) };
  var TAG = { act: ['ACTUAL', 't-act'], you: ['YOU ENTERED', 't-you'], bm: ['BENCHMARK', 't-bm'], fc: ['FORECAST', 't-fc'], ex: ['EXPLAINED', 't-ex'] };
  var tag = function (t) { var x = TAG[t]; return x ? '<span class="kf-tag ' + x[1] + '">' + x[0] + '</span>' : '' };
  var SECS = [['dash', '🏠', 'Dashboard'], ['kids', '👧', 'Children'], ['road', '🗺️', 'Roadmaps'], ['cost', '🧾', 'Costs'], ['save', '💰', 'Savings'], ['prop', '🏢', 'Property'], ['scen', '⚖️', 'Scenarios'], ['cal', '📅', 'Calendar'], ['rev', '🔁', 'Review']];
  var SCOL = { nursery: '#F9A8D4', kg: '#A78BFA', primary: '#3CE6D2', secondary: '#60A5FA', uni: '#FFD166', post: '#F59E0B', custom: '#9FB2CF' };
  var SN = {}; var CN = {};

  function css() {
    if (document.getElementById('kfcss')) return; var s = document.createElement('style'); s.id = 'kfcss';
    s.textContent = '.kf-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}@media(min-width:900px){.kf-g.k4{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
      '.kf-k{border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:10px;text-align:center;background:rgba(255,255,255,.04)}.kf-k b{display:block;font:900 20px Montserrat,system-ui,sans-serif}.kf-k small{display:block;font:800 10.5px Montserrat,system-ui;letter-spacing:.06em;opacity:.75;margin-top:2px;text-transform:uppercase}' +
      '.kf-tag{display:inline-block;padding:1px 6px;border-radius:7px;font:800 9.5px Montserrat,system-ui;letter-spacing:.04em;margin-left:4px;vertical-align:middle;font-style:normal}.t-act{background:rgba(60,230,210,.18);color:#3CE6D2}.t-you{background:rgba(255,255,255,.12)}.t-bm{background:rgba(96,165,250,.2);color:#93C5FD}.t-fc{background:rgba(245,184,65,.2);color:#FFD166}.t-ex{background:rgba(167,139,250,.22);color:#C4B5FD}' +
      '.kf-row{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;margin-top:7px}.kf-row b{white-space:nowrap}.kf-mut{opacity:.72;font-size:12.5px}.kf-pos{color:#3CE6D2!important}.kf-neg{color:#FF8FA3!important}.kf-gold{color:#FFD166!important}html.lt .kf-pos{color:#0F8A7E!important}html.lt .kf-neg{color:#C2334F!important}html.lt .kf-gold{color:#A16207!important}' +
      '.kf-kid{display:flex;align-items:center;gap:10px}.kf-kid .em{font-size:32px}.kf-st{display:flex;gap:3px;margin:10px 0 4px}.kf-st i{height:8px;border-radius:4px;display:block}' +
      '.kf-box{border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:10px 12px;margin-top:8px;background:rgba(255,255,255,.03)}.kf-box.on{border:2px solid #E2B652;background:rgba(255,209,102,.07)}' +
      '.kf-ex{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(167,139,250,.12);border:1px solid rgba(167,139,250,.4);font-size:13.5px;line-height:1.5}.kf-ex p{margin:4px 0}' +
      '.kf-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.kf-foot{font-size:11.5px!important;opacity:.75;line-height:1.45!important;margin-top:8px}.kf-sec{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 10px}.kf-sec::-webkit-scrollbar{display:none}' +
      '.kfq{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,20,.8)}.kfq>div{width:100%;max-width:520px;max-height:88vh;overflow:auto;padding:18px;border-radius:18px;background:#0D1F3D;border:1.5px solid rgba(226,182,82,.55)}' +
      '.kfq label{display:block;font:800 12px Montserrat,system-ui;margin:10px 0 4px;opacity:.85}.kfq .in,.kfq select{width:100%;box-sizing:border-box}.kfq .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.kf-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px}.kf-tbl th,.kf-tbl td{padding:5px 4px;text-align:right;border-bottom:1px solid rgba(255,255,255,.08)}.kf-tbl th:first-child,.kf-tbl td:first-child{text-align:left}.kf-tbl th{font-size:10.5px;letter-spacing:.05em;opacity:.75}';
    document.head.appendChild(s);
  }
  function init(d) {
    d.kff = d.kff || {}; F = d.kff; F.v = 1; F.cur = F.cur || 'AED'; if (F.inf == null) F.inf = 0.05; F.fx = F.fx || {}; F.kids = F.kids || []; F.fund = F.fund || { bal: 0, mo: 0, esc: 0, ret: 0, lumps: [] }; F.fund.lumps = F.fund.lumps || [];
    F.props = F.props || []; F.paid = F.paid || {}; F.rev = F.rev || []; F.sec = F.sec || 'dash'; F.log = F.log || [];
    K.STAGES.forEach(function (s) { SN[s[0]] = s }); K.CATS.forEach(function (c) { CN[c[0]] = c[1] });
  }
  function log(a, t) { F.log.unshift({ at: new Date().toISOString(), a: a, t: String(t || '').slice(0, 80) }); F.log = F.log.slice(0, 200) }   // audit trail (blueprint §5)
  function save(a, t) { if (a) log(a, t); k.save() }
  function kidName(kd, i) { return kd.name || ('Child ' + (i + 1)) }
  function age(kd) { return kd.by ? NOW - +kd.by : +kd.age || 0 }
  function assets() { var m = {}; ((D.port && D.port.assets) || []).forEach(function (a) { if (a && a.cat === 'prop') m[key(a)] = a }); return m }
  function key(a) { return a.uid || ('n:' + String(a.n || '').slice(0, 40)) }

  var cache = null;
  function calc() {
    if (cache) return cache; var A = assets(), o = { assets: A };
    var base = K.run(F, Object.assign({ scen: 'base' }, o)), car = K.run(F, Object.assign({ scen: 'careful', noSolve: 1 }, o)), hop = K.run(F, Object.assign({ scen: 'hopeful', noSolve: 1 }, o));
    car.need = K.need(F, { scen: 'careful', assets: A }); hop.need = K.need(F, { scen: 'hopeful', assets: A });
    var kids = {}; F.kids.forEach(function (kd) { var r = K.run(F, { kid: kd.id, assets: A }); kids[kd.id] = r });
    cache = { base: base, careful: car, hopeful: hop, kids: kids, ex: K.explain(F, base, car, hop) }; return cache;
  }

  function render(d, kit) {
    K = window.KFC; D = d; k = { save: kit.save, go: kit.go, esc: kit.esc, card: function (h) { var c = kit.card(h); c.setAttribute('data-noclamp', ''); return c } }; init(d);   /* no 'Show more' folding: every line of the plan stays visible */ css(); cache = null;
    var nav = document.createElement('div'); nav.className = 'mtabs kf-sec'; nav.style.gridColumn = '1/-1';
    nav.innerHTML = SECS.map(function (s) { return '<button class="btn sm ' + (s[0] === F.sec ? '' : 'ghost') + '" data-mt="kf_' + s[0] + '" style="flex:0 0 auto;white-space:nowrap">' + s[1] + ' ' + s[2] + '</button>' }).join('');
    var A = document.getElementById('app'); A.appendChild(nav); if (window.HSCROLL) try { HSCROLL(nav); if (nav.parentNode) nav.parentNode.style.gridColumn = '1/-1' } catch (e) {}
    [].forEach.call(nav.querySelectorAll('[data-mt]'), function (b) { b.onclick = function () { F.sec = b.getAttribute('data-mt').slice(3); k.save(); window.__navTop = 1; k.go('kff') } });
    if (!F.ok) intro();
    ({ dash: dash, kids: kidsSec, road: road, cost: costs, save: savings, prop: prop, scen: scen, cal: cal, rev: rev }[F.sec] || dash)();
    var ft = k.card('<p class="kf-foot" style="margin:0">' + tag('act') + tag('you') + tag('bm') + tag('fc') + tag('ex') + '<br>Estimates for planning only. Not financial, legal or tax advice, and not a guarantee. Fees, rent, costs and exchange rates change: confirm fees with each school. Buying property is not right for every family.</p>');
    ft.classList.add('full');
  }
  function intro() {
    var c = k.card('<div class="h2">🎓 Plan their education</div><p class="sub">Add each child, the schools and university you have in mind and what they cost. The plan shows the cost year by year, what to save each month, and how savings and rent from a property you already own can help.</p><p class="kf-foot">Only a first name or nickname is needed. No passports, medical or school records.</p><div class="kf-act"><button class="btn" id="kfgo">＋ Add my first child</button><button class="btn ghost sm" id="kfno">Just looking</button></div>');
    c.classList.add('full'); c.querySelector('#kfgo').onclick = function () { F.ok = 1; kidForm() }; c.querySelector('#kfno').onclick = function () { F.ok = 1; k.save(); k.go('kff') };
  }

  // ---------- Dashboard ----------
  function dash() {
    var R = calc(), b = R.base, c = F.cur, yrs = b.rows.length || 1;
    var top = k.card('<div class="h2">🎓 Family education plan</div><div class="kf-g k4"><div class="kf-k"><b>' + short(b.totalA) + '</b><small>Education target</small></div><div class="kf-k"><b class="kf-pos">' + short(F.fund.bal) + '</b><small>Fund today</small></div><div class="kf-k"><b class="kf-gold">' + (b.need == null ? '—' : fmt(b.need)) + '</b><small>Save each month</small></div><div class="kf-k"><b class="' + (b.gap ? 'kf-neg' : 'kf-pos') + '">' + (b.gap ? short(b.gap) : '✓ 0') + '</b><small>Gap · base</small></div></div>' +
      (F.props.length ? '<div class="kf-row"><span>🏢 From property cash ' + tag('fc') + '</span><b class="kf-pos">' + c + ' ' + fmt(b.prop / yrs) + '/yr avg</b></div>' : '') + '<div class="kf-foot">All amounts in ' + esc(c) + ', with fee growth. The monthly amount keeps the fund above zero every year.</div>');
    top.classList.add('full');
    if (!F.kids.length) { var e = k.card('<div class="h2">👧 No children added yet</div><p class="sub">Start with one child. You can add more any time.</p><button class="btn" id="kfa">＋ Add a child</button>'); e.querySelector('#kfa').onclick = function () { kidForm() }; return }
    F.kids.forEach(function (kd, i) { kidCard(kd, i, R.kids[kd.id]) });
    chartCard(b);
    var cl = K.calendar(F, null, 6).filter(function (x) { return !x.paid }).slice(0, 4), shortY = {}; b.short.forEach(function (y) { shortY[y] = 1 });
    var pc = k.card('<div class="h2">📅 Next payments</div>' + (cl.length ? cl.map(function (x) { var kd = F.kids.filter(function (q) { return q.id === x.kid })[0] || {}, ay = +x.ym.slice(5) >= 8 ? +x.ym.slice(0, 4) : +x.ym.slice(0, 4) - 1; return '<div class="kf-row"><span>' + esc(kidName(kd, F.kids.indexOf(kd))) + ' · ' + esc(CN[x.cat] || 'Cost') + '<br><span class="kf-mut">' + mon(x.ym) + '</span></span><b' + (shortY[ay] ? ' class="kf-neg"' : '') + '>' + fmt(x.v) + (shortY[ay] ? ' <span class="kf-tag" style="background:rgba(255,143,163,.2);color:#FF8FA3">MAY BE SHORT</span>' : '') + '</b></div>' }).join('') : '<p class="sub">No payments in the next 6 months.</p>') + '<div class="kf-act"><button class="btn ghost sm" data-go="cal">See the calendar</button></div>');
    exCard(R);
    var ac = k.card('<div class="h2">⚡ Next steps</div><div class="kf-act"><button class="btn sm" id="kfa2">＋ Add child</button><button class="btn ghost sm" data-go="road">🗺️ Build roadmap</button><button class="btn ghost sm" data-go="prop">🏢 Link property</button><button class="btn ghost sm" data-go="scen">⚖️ Scenarios</button><button class="btn ghost sm" data-go="rev">📄 Report</button></div>');
    ac.querySelector('#kfa2').onclick = function () { kidForm() }; wire();
  }
  function mon(ym) { var d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1); return d.toLocaleString('en-US', { month: 'short' }) + ' ' + ym.slice(0, 4) }
  function stageBar(kd) {
    var P = K.plan(kd), S = ((P && P.stages) || []).filter(function (s) { return +s.y0 && +s.y1 }).sort(function (a, b) { return a.y0 - b.y0 });
    if (!S.length) return '<p class="kf-mut" style="margin:8px 0 0">No roadmap yet.</p>';
    return '<div class="kf-st">' + S.map(function (s) { return '<i style="flex:' + (s.y1 - s.y0 + 1) + ';background:' + (SCOL[s.type] || '#9FB2CF') + '"></i>' }).join('') + '</div><div style="display:flex;justify-content:space-between" class="kf-mut">' + S.map(function (s) { return '<span>' + esc((SN[s.type] || [0, 0, 'Stage'])[2]) + '</span>' }).join('') + '</div>';
  }
  function ring(p, col) { var L = 145, v = Math.max(0, Math.min(1, p)); return '<svg width="58" height="58" viewBox="0 0 58 58" aria-label="' + Math.round(v * 100) + '% covered"><circle cx="29" cy="29" r="23" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="7"/><circle cx="29" cy="29" r="23" fill="none" stroke="' + col + '" stroke-width="7" stroke-dasharray="' + (v * L).toFixed(1) + ' ' + L + '" transform="rotate(-90 29 29)" stroke-linecap="round"/><text x="29" y="33" text-anchor="middle" font-weight="900" font-size="12" fill="currentColor">' + Math.round(v * 100) + '%</text></svg>' }
  function kidCard(kd, i, r) {
    var P = K.plan(kd), S = ((P && P.stages) || []).slice().sort(function (a, b) { return a.y0 - b.y0 }), last = S[S.length - 1], nx = S.filter(function (s) { return +s.y0 > NOW })[0];
    var cov = r && r.totalA ? 1 - r.gap / r.totalA : 0;
    var c = k.card('<div class="kf-kid"><div class="em">' + esc(kd.em || '🧒') + '</div><div style="flex:1;min-width:0"><div class="h2" style="margin:0">' + esc(kidName(kd, i)) + ' · age ' + age(kd) + '</div><div class="kf-mut">' + (last ? esc((SN[last.type] || [])[2] || '') + (last.country ? ' · ' + esc(last.country) : '') + ' ' + last.y0 : 'Add the schools you have in mind') + (P && kd.plans.length > 1 ? ' · ' + esc(P.name) : '') + '</div></div>' + ring(cov, cov >= 1 ? '#3CE6D2' : '#FFD166') + '</div>' + stageBar(kd) +
      '<div class="kf-row"><span class="kf-mut">' + (nx ? 'Next: ' + esc(SN[nx.type][2]) + ' starts ' + nx.y0 : r && r.totalA ? 'Total ' + F.cur + ' ' + short(r.totalA) : '') + '</span><b class="kf-gold">' + (r && r.need != null ? F.cur + ' ' + fmt(r.need) + '/mo' : '') + '</b></div><div class="kf-act"><button class="btn ghost sm" data-kid="' + kd.id + '">🗺️ Roadmap</button></div>');
    c.querySelector('[data-kid]').onclick = function () { F.sec = 'road'; F.kid = kd.id; k.save(); window.__navTop = 1; k.go('kff') };
  }
  function chartCard(b) {
    var R = b.rows; if (!R.length) return;
    var W = 560, H = 190, hi = Math.max(1, Math.max.apply(null, R.map(function (r) { return Math.max(r.out, r.close) }))), lo = Math.min(0, Math.min.apply(null, R.map(function (r) { return r.close }))), sc = (H - 44) / (hi - lo), y0 = 14 + hi * sc;
    var step = (W - 20) / R.length, bw = Math.max(4, Math.min(24, step - 4)), x = function (i) { return 10 + i * step }, Y = function (v) { return (y0 - v * sc).toFixed(1) };
    var bars = R.map(function (r, i) { var h = r.out * sc; return '<rect x="' + x(i).toFixed(1) + '" y="' + (y0 - h).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="#60A5FA"/>' }).join('');
    var ln = R.map(function (r, i) { return (i ? 'L' : 'M') + (x(i) + bw / 2).toFixed(1) + ' ' + Y(r.close) }).join(' ');
    var dots = R.map(function (r, i) { return r.close < 0 ? '<circle cx="' + (x(i) + bw / 2).toFixed(1) + '" cy="' + Y(r.close) + '" r="3" fill="#FF8FA3"/>' : '' }).join('');
    k.card('<div class="h2">📊 Cost vs fund, year by year ' + tag('fc') + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Yearly education cost and fund balance from ' + R[0].y + ' to ' + R[R.length - 1].y + (b.gap ? ', lowest point ' + Math.round(b.low) + ' in ' + b.lowY : '') + '">' + (lo < 0 ? '<rect x="0" y="' + y0.toFixed(1) + '" width="' + W + '" height="' + (H - 18 - y0).toFixed(1) + '" fill="rgba(255,143,163,.08)"/>' : '') + '<line x1="0" y1="' + y0.toFixed(1) + '" x2="' + W + '" y2="' + y0.toFixed(1) + '" stroke="rgba(255,255,255,.35)"/>' + bars + '<path d="' + ln + '" fill="none" stroke="#3CE6D2" stroke-width="3"/>' + dots +
      '<text x="10" y="' + (H - 4) + '" font-size="11" fill="currentColor" opacity=".7">' + R[0].y + '</text><text x="' + (W - 10) + '" y="' + (H - 4) + '" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">' + R[R.length - 1].y + '</text>' + (lo < 0 ? '<text x="' + (W - 10) + '" y="' + (y0 + 14).toFixed(1) + '" font-size="10.5" text-anchor="end" fill="#FF8FA3">short</text>' : '') + '</svg><div class="kf-mut"><b style="color:#60A5FA">■</b> Cost that year &nbsp; <b class="kf-pos">━</b> Fund balance at year end</div>');
  }
  function exCard(R) { k.card('<div class="h2">✨ Why ahead or behind ' + tag('ex') + '</div><div class="kf-ex">' + R.ex.map(function (t) { return '<p>' + esc(t) + '</p>' }).join('') + '</div><p class="kf-foot">Built only from your numbers and the plan\'s calculations. It suggests, it never changes your plan.</p>') }
  function wire() { [].forEach.call(document.querySelectorAll('#app [data-go]'), function (b) { b.onclick = function () { F.sec = b.getAttribute('data-go'); k.save(); window.__navTop = 1; k.go('kff') } }) }

  // ---------- forms ----------
  function form(title, body, onSave, del) {
    var o = document.createElement('div'); o.className = 'kfq ob-wel'; o.setAttribute('data-noclamp', ''); o.innerHTML = '<div><div class="h2" style="margin-top:0">' + title + '</div>' + body + '<div class="kf-act"><button class="btn" data-k="ok">Save</button><button class="btn ghost sm" data-k="x">Cancel</button>' + (del ? '<button class="btn ghost sm" data-k="del" style="margin-left:auto">🗑️ Delete</button>' : '') + '</div></div>';
    document.body.appendChild(o); var close = function () { o.remove() };
    o.querySelector('[data-k=x]').onclick = close; o.onclick = function (e) { if (e.target === o) close() };
    o.querySelector('[data-k=ok]').onclick = function () { var g = function (s) { var e = o.querySelector(s); return e ? e.value.trim() : '' }; if (onSave(g, o) !== false) { close(); k.go('kff') } };
    if (del) o.querySelector('[data-k=del]').onclick = function () { if (confirm('Delete this? It cannot be undone.')) { del(); close(); k.go('kff') } };
    var f = o.querySelector('input,select'); if (f) setTimeout(function () { f.focus() }, 50);
    return o;
  }
  var inp = function (id, v, ph, type) { return '<input class="in" id="' + id + '" value="' + esc(v == null ? '' : v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + (type ? ' type="' + type + '" inputmode="decimal"' : '') + '>' };
  var sel = function (id, L, v) { return '<select class="in sel" id="' + id + '">' + L.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + esc(x[1]) + '</option>' }).join('') + '</select>' };
  var num = function (v) { var n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0 };

  function kidForm(kd) {
    var isNew = !kd; kd = kd || { id: uid(), em: '🧒', plans: [] };
    form(isNew ? '👧 Add a child' : '✏️ ' + esc(kd.name || 'Child'), '<label>First name or nickname (optional)</label>' + inp('kn', kd.name, 'e.g. Child 1') + '<div class="two"><div><label>Age now</label>' + inp('ka', kd.by ? NOW - kd.by : kd.age, 'e.g. 8', 'number') + '</div><div><label>Picture</label>' + sel('ke', [['🧒', '🧒'], ['👦', '👦'], ['👧', '👧'], ['👶', '👶']], kd.em) + '</div></div>' +
      (isNew ? '<label>Start the roadmap</label>' + sel('kq', [['auto', 'Suggest stages from the age (edit later)'], ['none', 'I\'ll add stages myself']], 'auto') + '<label>Country for school</label>' + inp('kc', 'UAE') : ''),
      function (g) {
        var a = num(g('#ka')); if (!(a >= 0 && a <= 30)) { alert('Please enter an age between 0 and 30.'); return false }
        kd.name = g('#kn').slice(0, 30); kd.age = a; kd.by = NOW - a; kd.em = g('#ke') || '🧒';
        if (isNew) { var P = { id: uid(), name: 'Plan A', stages: [] }; kd.plans = [P]; kd.act = P.id; if (g('#kq') === 'auto') P.stages = suggest(a, g('#kc') || 'UAE'); F.kids.push(kd); F.kid = kd.id }
        cache = null; save(isNew ? 'child+' : 'child~', kd.id);
      }, isNew ? null : function () { F.kids = F.kids.filter(function (x) { return x !== kd }); F.props.forEach(function (p) { if (p.kids) delete p.kids[kd.id] }); save('child-', kd.id) });
  }
  // stage years from age (academic years; UAE ages: KG 3–5, primary 5–11, secondary 11–18, university 18–21). Only a starting point.
  function suggest(a, cty) {
    var L = [['kg', 3, 5], ['primary', 5, 11], ['secondary', 11, 18], ['uni', 18, 21]], out = [];
    L.forEach(function (s) { if (a >= s[2]) return; var y0 = NOW + Math.max(0, s[1] - a), y1 = NOW + (s[2] - a) - 1; out.push({ id: uid(), type: s[0], country: s[0] === 'uni' ? '' : cty, y0: y0, y1: y1, costs: [] }) });
    return out;
  }

  // ---------- Children ----------
  function kidsSec() {
    var c = k.card('<div class="h2">👧 Children <button class="btn sm" id="kfa" style="float:right">＋ Add</button></div>' + (F.kids.length ? '' : '<p class="sub">No children added yet.</p>'));
    c.querySelector('#kfa').onclick = function () { kidForm() };
    F.kids.forEach(function (kd, i) {
      var x = k.card('<div class="kf-kid"><div class="em">' + esc(kd.em || '🧒') + '</div><div style="flex:1"><div class="h2" style="margin:0">' + esc(kidName(kd, i)) + '</div><div class="kf-mut">Age ' + age(kd) + ' · ' + kd.plans.length + ' plan' + (kd.plans.length > 1 ? 's' : '') + '</div></div></div>' + stageBar(kd) + '<div class="kf-act"><button class="btn ghost sm" data-e>✏️ Edit</button><button class="btn ghost sm" data-r>🗺️ Roadmap</button></div>');
      x.querySelector('[data-e]').onclick = function () { kidForm(kd) }; x.querySelector('[data-r]').onclick = function () { F.sec = 'road'; F.kid = kd.id; k.save(); k.go('kff') };
    });
  }

  // ---------- Roadmaps (pathways, stages and their costs) ----------
  function road() {
    if (!F.kids.length) return kidsSec();
    var kd = F.kids.filter(function (x) { return x.id === F.kid })[0] || F.kids[0], P = K.plan(kd);
    var pick = k.card('<div class="h2">🗺️ Roadmap</div><div class="kf-act">' + F.kids.map(function (x, i) { return '<button class="btn sm ' + (x === kd ? '' : 'ghost') + '" data-k="' + x.id + '">' + esc(x.em || '🧒') + ' ' + esc(kidName(x, i)) + '</button>' }).join('') + '</div><div class="kf-act">' + kd.plans.map(function (p) { return '<button class="btn sm ' + (p === P ? '' : 'ghost') + '" data-p="' + p.id + '">' + esc(p.name) + (p === P ? ' ✓ in use' : '') + '</button>' }).join('') + '<button class="btn ghost sm" id="kfb">⧉ Copy as another plan</button></div><p class="kf-foot">Plans let you compare, for example, university in the UK (Plan A) or Canada (Plan B). The plan marked "in use" counts in the totals.</p>');
    pick.classList.add('full'); [].forEach.call(pick.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { F.kid = b.getAttribute('data-k'); k.save(); k.go('kff') } });
    [].forEach.call(pick.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { kd.act = b.getAttribute('data-p'); cache = null; save('plan*', kd.act); k.go('kff') } });
    pick.querySelector('#kfb').onclick = function () { var n = JSON.parse(JSON.stringify(P)); n.id = uid(); n.name = 'Plan ' + String.fromCharCode(65 + kd.plans.length); n.stages.forEach(function (s) { s.id = uid(); s.costs.forEach(function (c) { c.id = uid() }) }); kd.plans.push(n); kd.act = n.id; cache = null; save('plan+', n.id); k.go('kff') };
    var S = (P.stages || []).slice().sort(function (a, b) { return a.y0 - b.y0 });
    S.forEach(function (s) {
      var tot = 0, miss = 0; (s.costs || []).forEach(function (c) { if (c.freq === 'once') return; var r = !c.cur || c.cur === F.cur ? 1 : F.fx[c.cur] && +F.fx[c.cur].r; if (!r) { miss = 1; return } tot += num(c.amt) * (K.PER[c.freq] || 1) * r });
      var c = k.card('<div class="kf-row" style="margin:0"><div class="h2" style="margin:0"><b style="color:' + (SCOL[s.type] || '#fff') + '">●</b> ' + esc(SN[s.type] ? SN[s.type][2] : 'Stage') + '</div><button class="btn ghost sm" data-se>✏️</button></div><div class="kf-mut">' + [s.country, s.city, s.curr, s.inst].filter(Boolean).map(esc).join(' · ') + (s.y0 ? ' · ' + s.y0 + '–' + s.y1 + ' (' + (s.y1 - s.y0 + 1) + ' yrs)' : '') + '</div>' +
        (s.costs || []).map(function (x, j) { return '<div class="kf-row"><span>' + esc(CN[x.cat] || 'Cost') + ' · ' + esc(x.freq === 'term' ? 'per term' : x.freq === 'month' ? 'monthly' : x.freq === 'once' ? 'one-off' : 'yearly') + (x.src ? tag('bm') : tag('you')) + '</span><b data-ce="' + j + '" style="cursor:pointer">' + esc(x.cur || F.cur) + ' ' + fmt(x.amt) + ' ✏️</b></div>' }).join('') +
        (s.costs && s.costs.length ? '<div class="kf-row"><span class="kf-mut">Per year today' + (miss ? ' · <span class="kf-neg">exchange rate missing (Costs)</span>' : '') + '</span><b>' + esc(F.cur) + ' ' + fmt(tot) + '</b></div>' : '<p class="kf-mut">No costs yet. Tuition is the main one; add transport, books and the rest too.</p>') + '<div class="kf-act"><button class="btn sm" data-ca>＋ Add cost</button></div>');
      c.querySelector('[data-se]').onclick = function () { stageForm(kd, P, s) }; c.querySelector('[data-ca]').onclick = function () { costForm(s) };
      [].forEach.call(c.querySelectorAll('[data-ce]'), function (b) { b.onclick = function () { costForm(s, s.costs[+b.getAttribute('data-ce')]) } });
    });
    var ad = k.card('<div class="kf-act" style="margin:0"><button class="btn" id="kfs">＋ Add a stage</button>' + (kd.plans.length > 1 ? '<button class="btn ghost sm" id="kfpd">🗑️ Delete ' + esc(P.name) + '</button>' : '') + '</div>');
    ad.querySelector('#kfs').onclick = function () { stageForm(kd, P) };
    var pd = ad.querySelector('#kfpd'); if (pd) pd.onclick = function () { if (!confirm('Delete ' + P.name + ' and its costs?')) return; kd.plans = kd.plans.filter(function (p) { return p !== P }); kd.act = kd.plans[0].id; cache = null; save('plan-', P.id); k.go('kff') };
  }
  function stageForm(kd, P, s) {
    var isNew = !s; s = s || { id: uid(), type: 'primary', y0: NOW, y1: NOW + 5, costs: [] };
    form(isNew ? '＋ Add a stage' : '✏️ Edit stage', '<label>Stage</label>' + sel('st', K.STAGES.map(function (x) { return [x[0], x[1] + ' ' + x[2]] }), s.type) + '<div class="two"><div><label>Country</label>' + inp('sc', s.country, 'e.g. UAE, UK') + '</div><div><label>City / region</label>' + inp('sy', s.city, 'optional') + '</div></div><div class="two"><div><label>Curriculum</label>' + inp('su', s.curr, 'e.g. British, IB') + '</div><div><label>School type</label>' + sel('si', [['', '—'], ['Private', 'Private'], ['Public', 'Public'], ['Boarding', 'Boarding'], ['University', 'University']], s.inst) + '</div></div><div class="two"><div><label>First school year starts</label>' + inp('s0', s.y0, '', 'number') + '</div><div><label>Last school year starts</label>' + inp('s1', s.y1, '', 'number') + '</div></div><p class="kf-foot">Years are school years: 2027 means Sep 2027 – Jun 2028.</p>',
      function (g) { var y0 = Math.round(num(g('#s0'))), y1 = Math.round(num(g('#s1'))); if (!(y0 >= 2000 && y1 >= y0 && y1 <= 2100)) { alert('Please check the years: the last year can\'t be before the first.'); return false }
        s.type = g('#st'); s.country = g('#sc').slice(0, 30); s.city = g('#sy').slice(0, 30); s.curr = g('#su').slice(0, 30); s.inst = g('#si'); s.y0 = y0; s.y1 = y1; if (isNew) P.stages.push(s); cache = null; save(isNew ? 'stage+' : 'stage~', s.id) },
      isNew ? null : function () { P.stages = P.stages.filter(function (x) { return x !== s }); cache = null; save('stage-', s.id) });
  }
  var CURS = ['AED', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR', 'NPR', 'SGD', 'CHF'];
  function costForm(s, c) {
    var isNew = !c; c = c || { id: uid(), cat: 'tuition', freq: 'year', cur: F.cur, base: NOW, inf: F.inf };
    form(isNew ? '🧾 Add a cost' : '✏️ Edit cost', '<label>What for</label>' + sel('cc', K.CATS, c.cat) + '<div class="two"><div><label>Amount</label>' + inp('ca', c.amt, 'e.g. 17400', 'number') + '</div><div><label>Currency</label>' + sel('cu', CURS.map(function (x) { return [x, x] }), c.cur || F.cur) + '</div></div><div class="two"><div><label>How often</label>' + sel('cf', [['year', 'Each year'], ['term', 'Each term (×3)'], ['month', 'Each month (×12)'], ['once', 'One-off (first year)']], c.freq) + '</div><div><label>Price is for year</label>' + inp('cb', c.base || NOW, '', 'number') + '</div></div>' +
      '<label>Yearly increase %</label>' + inp('ci', Math.round(((c.inf == null ? F.inf : c.inf) * 1000)) / 10, '', 'number') + '<label>Where the figure is from (optional)</label>' + inp('cs', c.src, 'e.g. school fee list 2026/27, KHDA') + '<p class="kf-foot">With a source it shows as a benchmark; without, as your own figure. Benchmarks are estimates: confirm the real fee with the school.</p>',
      function (g) { var a = num(g('#ca')); if (!(a > 0)) { alert('Please enter the amount.'); return false }
        c.cat = g('#cc'); c.amt = a; c.cur = g('#cu'); c.freq = g('#cf'); c.base = Math.round(num(g('#cb'))) || NOW; c.inf = Math.max(-0.05, Math.min(0.3, num(g('#ci')) / 100)); c.src = g('#cs').slice(0, 80); c.srcAt = c.src ? new Date().toISOString().slice(0, 10) : '';
        if (isNew) s.costs.push(c); cache = null; save(isNew ? 'cost+' : 'cost~', c.id) },
      isNew ? null : function () { s.costs = s.costs.filter(function (x) { return x !== c }); cache = null; save('cost-', c.id) });
  }

  // ---------- Costs (year by year, inflation, exchange rates) ----------
  function costs() {
    var R = calc(), b = R.base, need = {}; F.kids.forEach(function (kd) { ((K.plan(kd) || {}).stages || []).forEach(function (s) { (s.costs || []).forEach(function (c) { if (c.cur && c.cur !== F.cur) need[c.cur] = 1 }) }) });
    var today = 0; F.kids.forEach(function (kd) { (R.base.byKid[kd.id] || { items: [] }).items.forEach(function (it) { today += it.today }) });
    k.card('<div class="h2">🧾 Costs</div><div class="kf-row"><span>Today\'s prices, all years</span><b>' + F.cur + ' ' + fmt(today / 100) + '</b></div><div class="kf-row"><span>With yearly increases ' + tag('fc') + '</span><b class="kf-gold">' + F.cur + ' ' + fmt(b.totalA) + '</b></div><div class="kf-row"><span>Default yearly increase</span><b><button class="btn ghost sm" id="kfi">' + (Math.round(F.inf * 1000) / 10) + '% ✏️</button></b></div><p class="kf-foot">Each cost can have its own increase (fees often grow faster than living costs). Increases are counted from the year the price is for.</p>').querySelector('#kfi').onclick = function () {
      form('📈 Default yearly increase', '<label>% a year, used for new costs</label>' + inp('fi', Math.round(F.inf * 1000) / 10, '', 'number'), function (g) { F.inf = Math.max(0, Math.min(0.3, num(g('#fi')) / 100)); cache = null; save('inf', F.inf) }) };
    var fx = k.card('<div class="h2">💱 Exchange rates</div><p class="sub" style="font-size:13px">1 unit = how many ' + esc(F.cur) + '. Enter the rate and its date; the plan never guesses a missing rate.</p>' + Object.keys(Object.assign({}, need, F.fx)).map(function (c) { var r = F.fx[c]; return '<div class="kf-row"><span>' + esc(c) + (r ? ' <span class="kf-mut">· ' + esc(r.d || '') + (r.src ? ' · ' + esc(r.src) : '') + '</span>' : ' <span class="kf-neg">· rate missing</span>') + '</span><button class="btn ghost sm" data-fx="' + esc(c) + '">' + (r ? r.r + ' ✏️' : 'Add rate') + '</button></div>' }).join('') + '<div class="kf-act"><button class="btn ghost sm" data-fx="">＋ Another currency</button></div>');
    [].forEach.call(fx.querySelectorAll('[data-fx]'), function (b) { b.onclick = function () { var c = b.getAttribute('data-fx'), r = F.fx[c] || {};
      form('💱 Exchange rate', (c ? '<label>Currency</label><b>' + esc(c) + '</b>' : '<label>Currency</label>' + sel('xc', CURS.filter(function (x) { return x !== F.cur }).map(function (x) { return [x, x] }), '')) + '<label>1 unit = ' + esc(F.cur) + '</label>' + inp('xr', r.r, 'e.g. 4.66', 'number') + '<div class="two"><div><label>Rate date</label>' + inp('xd', r.d || new Date().toISOString().slice(0, 10), '', 'date') + '</div><div><label>Source</label>' + inp('xs', r.src, 'e.g. bank, CBUAE') + '</div></div>',
        function (g) { var cc = c || g('#xc'), v = num(g('#xr')); if (!(v > 0)) { alert('Please enter the rate.'); return false } F.fx[cc] = { r: v, d: g('#xd'), src: g('#xs').slice(0, 40), man: 1 }; cache = null; save('fx', cc) }, c && F.fx[c] ? function () { delete F.fx[c]; cache = null; save('fx-', c) } : null) } });
    var rows = b.rows.filter(function (r) { return r.out });
    if (rows.length) k.card('<div class="h2">📅 Year by year ' + tag('fc') + '</div><table class="kf-tbl"><tr><th>School year</th>' + F.kids.map(function (kd, i) { return '<th>' + esc(kidName(kd, i)) + '</th>' }).join('') + '<th>Total</th></tr>' + rows.map(function (r) { return '<tr><td>' + r.y + '/' + String(r.y + 1).slice(2) + '</td>' + F.kids.map(function (kd) { var v = ((b.byKid[kd.id] || {}).years || {})[r.y] || 0; return '<td>' + (v ? fmt(v / 100) : '–') + '</td>' }).join('') + '<td><b>' + fmt(r.out) + '</b></td></tr>' }).join('') + '</table>').classList.add('full');
  }

  // ---------- Savings ----------
  function savings() {
    var f = F.fund, R = calc(), b = R.base;
    var c = k.card('<div class="h2">💰 Savings for education</div><div class="kf-row"><span>Saved for education today ' + tag('act') + '</span><b>' + F.cur + ' ' + fmt(f.bal) + '</b></div><div class="kf-row"><span>I put aside each month ' + tag('you') + '</span><b>' + F.cur + ' ' + fmt(f.mo) + '</b></div><div class="kf-row"><span>Increase each year</span><b>' + (+f.esc || 0) + '%</b></div><div class="kf-row"><span>Growth I assume ' + tag('you') + '</span><b>' + (+f.ret || 0) + '% a year</b></div><p class="kf-foot">Growth is your assumption, not a promise. Use 0% if the money sits in a current account.</p><div class="kf-act"><button class="btn sm" id="kfe">✏️ Edit</button></div>' +
      '<div class="kf-box"><div class="kf-row" style="margin:0"><span>To cover every year, save</span><b class="kf-gold">' + (b.need == null ? '—' : F.cur + ' ' + fmt(b.need) + '/mo') + '</b></div>' + F.kids.map(function (kd, i) { var r = R.kids[kd.id]; return '<div class="kf-row"><span class="kf-mut">' + esc(kidName(kd, i)) + '</span><b>' + (r && r.need != null ? fmt(r.need) + '/mo' : '—') + '</b></div>' }).join('') + '</div>');
    c.querySelector('#kfe').onclick = function () { form('💰 Savings', '<label>Saved for education today (' + esc(F.cur) + ')</label>' + inp('fb', f.bal, '', 'number') + '<label>Each month (' + esc(F.cur) + ')</label>' + inp('fm', f.mo, '', 'number') + '<div class="two"><div><label>Increase each year %</label>' + inp('fe', f.esc, '0', 'number') + '</div><div><label>Growth I assume %</label>' + inp('fr', f.ret, '0', 'number') + '</div></div>',
      function (g) { f.bal = Math.max(0, num(g('#fb'))); f.mo = Math.max(0, num(g('#fm'))); f.esc = Math.max(0, Math.min(30, num(g('#fe')))); f.ret = Math.max(0, Math.min(20, num(g('#fr')))); cache = null; save('fund~') }) };
    var l = k.card('<div class="h2">🎁 Lump sums and gifts</div>' + (f.lumps.length ? f.lumps.map(function (x, i) { var kd = F.kids.filter(function (q) { return q.id === x.kid })[0]; return '<div class="kf-row"><span>' + esc(x.n || 'Lump sum') + '<br><span class="kf-mut">' + esc(x.d) + (kd ? ' · ' + esc(kidName(kd, F.kids.indexOf(kd))) : ' · all children') + '</span></span><b data-l="' + i + '" style="cursor:pointer">' + fmt(x.amt) + ' ✏️</b></div>' }).join('') : '<p class="sub" style="font-size:13px">Bonuses, Eid money, a maturing deposit… planned or already received.</p>') + '<div class="kf-act"><button class="btn sm" id="kfl">＋ Add</button></div>');
    var lf = function (x) { var isNew = !x; x = x || { d: new Date().toISOString().slice(0, 10) }; form('🎁 Lump sum', '<label>What</label>' + inp('ln', x.n, 'e.g. year-end bonus') + '<div class="two"><div><label>Amount (' + esc(F.cur) + ')</label>' + inp('la', x.amt, '', 'number') + '</div><div><label>Date</label>' + inp('ld', x.d, '', 'date') + '</div></div><label>For</label>' + sel('lk', [['', 'All children']].concat(F.kids.map(function (q, i) { return [q.id, kidName(q, i)] })), x.kid),
      function (g) { var a = num(g('#la')); if (!(a > 0) || !g('#ld')) { alert('Please enter the amount and date.'); return false } x.n = g('#ln').slice(0, 40); x.amt = a; x.d = g('#ld'); x.kid = g('#lk'); if (isNew) f.lumps.push(x); cache = null; save('lump') }, isNew ? null : function () { f.lumps.splice(f.lumps.indexOf(x), 1); cache = null; save('lump-') }) };
    l.querySelector('#kfl').onclick = function () { lf() }; [].forEach.call(l.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { lf(f.lumps[+b.getAttribute('data-l')]) } });
  }

  // ---------- Property funding (linked, never copied) ----------
  function prop() {
    var A = assets(), keys = Object.keys(A);
    if (!keys.length) { var e = k.card('<div class="h2">🏢 Property funding</div><p class="sub">You have no property in your Portfolio yet. Add it there once; it can then help this plan without being entered twice.</p><p class="kf-foot">Rent can help pay for education, but buying property is not right for every family.</p><button class="btn ghost sm" id="kfp">📈 Open Portfolio</button>'); e.querySelector('#kfp').onclick = function () { k.go('port') }; return }
    var c = k.card('<div class="h2">🏢 Link a property</div><p class="sub" style="font-size:13px">From your Portfolio. Nothing is copied or changed there.</p>' + keys.map(function (kk) { var a = A[kk], L = F.props.filter(function (p) { return p.id === kk })[0], st = window.LHE ? LHE.stageOf(a) : a.kind;
      return '<div class="kf-box' + (L ? ' on' : '') + '"><div class="kf-row" style="margin:0"><span><b>' + esc(a.n || a.unit || 'Property') + '</b><br><span class="kf-mut">' + esc(st === 'leased' ? 'Rented' : st === 'off' ? 'Off-plan' : st || '') + (a.rent && +a.rent.a ? ' · rent ' + fmt(a.rent.a) + '/yr' : '') + '</span></span><button class="btn ' + (L ? 'ghost ' : '') + 'sm" data-p="' + esc(kk) + '">' + (L ? '✏️ Edit' : '🔗 Link') + '</button></div>' + (L ? bridge(L, a) : '') + '</div>' }).join(''));
    [].forEach.call(c.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { var kk = b.getAttribute('data-p'); propForm(kk, A[kk], F.props.filter(function (p) { return p.id === kk })[0]) } });
    k.card('<div class="h2">📏 The rules</div><p class="kf-foot" style="font-size:12.5px">Only cash left after empty months, running costs and mortgage counts, never gross rent. Rent counts only from the month it starts (handover or lease). A property can\'t give more than 100% of its cash across your goals. Rent and costs can change and are not guaranteed. A sale is never counted unless you plan one.</p>');
  }
  function bridge(p, a) {
    var y = Math.max(NOW, +String(p.start || '').slice(0, 4) || NOW), py = K.propYear(p, a, y, K.SCEN.base, NOW), al = K.allocOf(p, py) / 100, f = function (v) { return fmt(v / 100) };
    var kids = F.kids.map(function (kd, i) { var s = p.kids && p.kids[kd.id] != null ? +p.kids[kd.id] : (F.kids.length ? 100 / F.kids.length : 0); return '<div class="kf-row"><span class="kf-mut">' + esc(kidName(kd, i)) + ' · ' + Math.round(s) + '%</span><b>' + fmt(al * s / 100) + '</b></div>' }).join('');
    return '<div class="kf-mut" style="margin-top:6px">Year ' + y + ' · your share ' + (p.share == null ? 100 : p.share) + '% ' + tag(a && a.rent && +a.rent.a && +p.rent === +a.rent.a ? 'act' : 'fc') + '</div><div class="kf-row"><span>Gross rent</span><b>' + f(py.gross) + '</b></div><div class="kf-row"><span>− Empty months ' + (+p.vac || 0) + '%</span><b class="kf-neg">' + f(py.vac) + '</b></div><div class="kf-row"><span>− Running costs</span><b class="kf-neg">' + f(py.opex) + '</b></div><div class="kf-row"><span>Net income</span><b class="kf-pos">' + f(py.noi) + '</b></div><div class="kf-row"><span>− Mortgage / finance</span><b class="kf-neg">' + f(py.fin) + '</b></div><div class="kf-row"><span>Cash available</span><b class="' + (py.cash < 0 ? 'kf-neg' : 'kf-pos') + '">' + f(py.cash) + '</b></div>' +
      '<div class="kf-row"><span>For education (' + (p.mode === 'fix' ? 'fixed' : (+p.pct || 0) + '%') + ')</span><b class="kf-gold">' + fmt(al) + '/yr</b></div>' + kids + (K.overCap(p) ? '<p class="kf-foot kf-neg">Your goals together use more than 100% of this cash (' + ((+p.pct || 0) + (+p.other || 0)) + '%). Lower one of them.</p>' : '') + (py.cash < 0 ? '<p class="kf-foot kf-neg">This property costs more than it brings in, so it gives nothing to education.</p>' : '');
  }
  function propForm(kk, a, p) {
    var isNew = !p; p = p || { id: kk, share: 100, rent: a.rent && +a.rent.a ? +a.rent.a : '', vac: 5, opex: '', fin: 0, growth: 0, mode: 'pct', pct: 50, other: 0, start: a.rent && +a.rent.a ? new Date().toISOString().slice(0, 7) : '', kids: {} };
    var kidsH = F.kids.map(function (kd, i) { return '<div><label>' + esc(kidName(kd, i)) + ' %</label>' + inp('pk_' + kd.id, p.kids && p.kids[kd.id] != null ? p.kids[kd.id] : Math.round(100 / F.kids.length), '', 'number') + '</div>' }).join('');
    form('🏢 ' + esc(a.n || 'Property'), '<div class="two"><div><label>Your ownership share %</label>' + inp('ps', p.share, '', 'number') + '</div><div><label>Rent starts (month)</label>' + inp('pt', p.start, '', 'month') + '</div></div><p class="kf-foot">Amounts below are for the whole property; your share is applied once. For off-plan, rent starts after handover.</p>' +
      '<div class="two"><div><label>Rent a year</label>' + inp('pr', p.rent, '', 'number') + '</div><div><label>Empty months %</label>' + inp('pv', p.vac, '', 'number') + '</div></div><div class="two"><div><label>Running costs a year</label>' + inp('po', p.opex, 'service, mgmt, upkeep', 'number') + '</div><div><label>Mortgage a year</label>' + inp('pf', p.fin, '0', 'number') + '</div></div><label>Rent change each year %</label>' + inp('pg', Math.round((+p.growth || 0) * 1000) / 10, '0', 'number') +
      '<label>Give to education</label>' + sel('pm', [['pct', '% of the cash available'], ['fix', 'A fixed amount a year (up to the cash available)']], p.mode) + '<div class="two"><div><label>% or fixed amount</label>' + inp('pp', p.mode === 'fix' ? p.fix : p.pct, '', 'number') + '</div><div><label>% already used by other goals</label>' + inp('po2', p.other, '0', 'number') + '</div></div>' + (F.kids.length > 1 ? '<label>Split between children (should add up to 100)</label><div class="two">' + kidsH + '</div>' : ''),
      function (g) {
        var sh = num(g('#ps')), r = num(g('#pr')); if (!(sh > 0 && sh <= 100)) { alert('Ownership share must be between 1 and 100%.'); return false } if (!(r >= 0)) return false;
        var mode = g('#pm'), v = num(g('#pp')), oth = Math.max(0, num(g('#po2')));
        if (mode === 'pct' && v + oth > 100 && !confirm('Your goals would use ' + (v + oth) + '% of this cash, more than 100%. Save anyway?')) return false;
        p.share = sh; p.start = g('#pt'); p.rent = r; p.vac = Math.max(0, Math.min(100, num(g('#pv')))); p.opex = Math.max(0, num(g('#po'))); p.fin = Math.max(0, num(g('#pf'))); p.growth = num(g('#pg')) / 100; p.mode = mode; if (mode === 'fix') { p.fix = Math.max(0, v); p.pct = 0 } else { p.pct = Math.max(0, Math.min(100, v)); p.fix = 0 } p.other = oth; p.asOf = new Date().toISOString().slice(0, 10);
        if (F.kids.length > 1) { var t = 0; p.kids = {}; F.kids.forEach(function (kd) { var x = Math.max(0, num(g('#pk_' + kd.id))); p.kids[kd.id] = x; t += x }); if (Math.round(t) !== 100) { alert('The split between children adds up to ' + Math.round(t) + '%. Please make it 100%.'); return false } }
        if (isNew) F.props.push(p); cache = null; save(isNew ? 'prop+' : 'prop~', kk);
      }, isNew ? null : function () { F.props = F.props.filter(function (x) { return x !== p }); cache = null; save('prop-', kk) });
  }

  // ---------- Scenarios ----------
  function scen() {
    var R = calc(), S = F.scen || 'base', t = function (id) { var r = R[id]; return '<button class="kf-k" data-s="' + id + '" style="cursor:pointer;color:inherit;font:inherit' + (id === S ? ';border:2px solid #E2B652' : '') + '"><small>' + K.SCEN[id].n + '</small><b class="' + (r.gap ? 'kf-neg' : 'kf-pos') + '" style="font-size:17px;margin-top:4px">' + (r.gap ? '−' + short(r.gap) : '✓ covered') + '</b><small>' + (r.need == null ? '—' : fmt(r.need) + '/mo') + '</small></button>' };
    var c = k.card('<div class="h2">⚖️ Scenarios</div><div class="kf-g" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + t('careful') + t('base') + t('hopeful') + '</div><p class="kf-foot"><b>Careful:</b> fees +2 points a year, savings earn 0%, contributions 10% lower, 10 points more empty months, running costs +15%, no rent increase, foreign currencies 3% dearer. <b>Hopeful:</b> fees −1 point, growth +1 point, fewer empty months, rent +1 point a year. Illustrative only.</p>');
    [].forEach.call(c.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { F.scen = b.getAttribute('data-s'); k.save(); k.go('kff') } });
    exCard(R);
    var r = R[S]; if (r.rows.length) k.card('<div class="h2">📒 ' + K.SCEN[S].n + ': the fund year by year</div><table class="kf-tbl"><tr><th>Year</th><th>Start</th><th>Fees out</th><th>Saved in</th><th>Property</th><th>Growth</th><th>End</th></tr>' + r.rows.map(function (x) { return '<tr><td>' + x.y + '</td><td>' + short(x.open) + '</td><td class="kf-neg">' + short(x.out) + '</td><td>' + short(x.contrib) + '</td><td>' + short(x.prop) + '</td><td>' + short(x.growth) + '</td><td class="' + (x.close < 0 ? 'kf-neg' : '') + '"><b>' + short(x.close) + '</b></td></tr>' }).join('') + '</table><p class="kf-foot">Fees are paid at the start of each school year; savings go in at each month end. A negative end means that year is short. Calculation ' + esc(K.VERSION) + '.</p>').classList.add('full');
  }

  // ---------- Payment calendar ----------
  function cal() {
    var L = K.calendar(F, null, 12), b = calc().base, shortY = {}; b.short.forEach(function (y) { shortY[y] = 1 });
    var c = k.card('<div class="h2">📅 Education payments · next 12 months</div>' + (L.length ? L.map(function (x) { var kd = F.kids.filter(function (q) { return q.id === x.kid })[0] || {}, ay = +x.ym.slice(5) >= 8 ? +x.ym.slice(0, 4) : +x.ym.slice(0, 4) - 1;
      return '<div class="kf-row"><span>' + esc(kd.em || '') + ' ' + esc(kidName(kd, F.kids.indexOf(kd))) + ' · ' + esc(CN[x.cat] || 'Cost') + '<br><span class="kf-mut">' + mon(x.ym) + (x.paid ? ' · paid ' + fmt(x.paid.v) + ' on ' + esc(x.paid.d) : shortY[ay] ? ' · <span class="kf-neg">fund may be short</span>' : '') + '</span></span><span style="text-align:right"><b>' + fmt(x.v) + '</b> ' + tag(x.paid ? 'act' : 'fc') + '<br><button class="btn ghost sm" data-pay="' + esc(x.key) + '" data-v="' + x.v + '" style="margin-top:4px">' + (x.paid ? '↺ Undo' : '✓ Paid') + '</button></span></div>' }).join('') : '<p class="sub">No payments in the next 12 months. Add costs in Roadmaps.</p>') + '<p class="kf-foot">Terms are expected in Sep, Jan and Apr; yearly fees in Sep. Mark each one when paid to keep the actual amount and date.</p>');
    [].forEach.call(c.querySelectorAll('[data-pay]'), function (b) { b.onclick = function () { var kk = b.getAttribute('data-pay'); if (F.paid[kk]) { delete F.paid[kk]; save('unpaid', kk); k.go('kff'); return }
      form('✓ Paid', '<div class="two"><div><label>Amount paid (' + esc(F.cur) + ')</label>' + inp('ya', b.getAttribute('data-v'), '', 'number') + '</div><div><label>Date</label>' + inp('yd', new Date().toISOString().slice(0, 10), '', 'date') + '</div></div>', function (g) { F.paid[kk] = { v: num(g('#ya')), d: g('#yd') }; save('paid', kk) }) } });
  }

  // ---------- Annual review, versions and export ----------
  function snap() { var R = calc(), b = R.base; return { at: new Date().toISOString().slice(0, 10), v: K.VERSION, total: b.totalA, gap: b.gap, need: b.need, prop: b.prop, fund: +F.fund.bal || 0, mo: +F.fund.mo || 0, kids: F.kids.length } }
  function rev() {
    var cur = snap(), last = F.rev[0], d = function (a, b, lbl, good) { var x = (a || 0) - (b || 0); return '<div class="kf-row"><span>' + lbl + '</span><b>' + fmt(a) + (last ? ' <span class="' + (x === 0 ? '' : (x > 0) === good ? 'kf-pos' : 'kf-neg') + '" style="font-size:12px">' + (x > 0 ? '+' : x < 0 ? '−' : '±') + fmt(Math.abs(x)) + '</span>' : '') + '</b></div>' };
    var c = k.card('<div class="h2">🔁 Annual review</div><p class="sub" style="font-size:13px">' + (last ? 'Compared with your saved version of ' + esc(last.at) + '.' : 'Save a version now; next year you\'ll see exactly what changed.') + '</p>' + d(cur.total, last && last.total, 'Education target', false) + d(cur.gap, last && last.gap, 'Gap (base)', false) + d(cur.need, last && last.need, 'Save each month', false) + d(cur.fund, last && last.fund, 'Fund today', true) + d(cur.prop, last && last.prop, 'Property cash over the plan', true) +
      '<div class="kf-act"><button class="btn sm" id="kfv">💾 Save this version</button><button class="btn ghost sm" id="kfc">⬇️ Download year-by-year (CSV)</button></div>' + (F.rev.length ? '<div class="kf-foot">Saved versions: ' + F.rev.map(function (x) { return esc(x.at) }).join(' · ') + '</div>' : '') + '<p class="kf-foot">Saved versions never change, even when you edit the plan. A printable family report comes next.</p>');
    c.querySelector('#kfv').onclick = function () { F.rev.unshift(snap()); F.rev = F.rev.slice(0, 20); save('version'); k.go('kff') };
    c.querySelector('#kfc').onclick = function () { var b = calc().base, q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"' }, L = [['Kids\' Future Fund', 'Base scenario', b.version, 'Currency ' + b.cur], ['Year', 'Start', 'Fees out', 'Saved in', 'Property', 'Growth', 'End']].concat(b.rows.map(function (r) { return [r.y, r.open, r.out, r.contrib, r.prop, r.growth, r.close] }));
      var bl = new Blob([L.map(function (r) { return r.map(q).join(',') }).join('\n')], { type: 'text/csv' }), u = URL.createObjectURL(bl), a = document.createElement('a'); a.href = u; a.download = 'kids-future-fund.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove() }, 500) };
    if (F.log.length) k.card('<div class="h2">🧾 Change history</div>' + F.log.slice(0, 12).map(function (x) { return '<div class="kf-row"><span class="kf-mut">' + esc(x.at.slice(0, 16).replace('T', ' ')) + '</span><span>' + esc(x.a) + '</span></div>' }).join(''));
  }

  window.KFF = { render: render, calc: function () { return calc() } };
})();
