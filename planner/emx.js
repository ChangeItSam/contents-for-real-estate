/* EMX — properties in every UAE emirate + holiday-let (short-term) tracking (Sam, 17 Dec 2026).
   Dubai keeps its DLD open-data screens. Other emirates (Ras Al Khaimah first, also Abu Dhabi, Sharjah, Ajman, Umm Al Quwain,
   Fujairah) use published market reports from /checklist/data/uae_markets.json: tentative valuation from the community's price
   growth, gross yield, nearby communities, registration and holiday-home rules, plus construction updates the owner records.
   Holiday let: the owner picks who runs it (self on Airbnb/Booking, a holiday-home operator, or the developer's rental programme),
   records each month (nights, bookings, fees, costs) and the NET income lands in one place: the property's monthly income. */
(function () {
  var DATA = null, Q = null;
  function load(cb) { if (DATA) return cb(DATA); if (Q) return Q.push(cb); Q = [cb]; fetch('/checklist/data/uae_markets.json').then(function (r) { return r.json() }).catch(function () { return null }).then(function (j) { DATA = j && j.em ? j : { em: {}, projects: [] }; var q = Q; Q = null; q.forEach(function (f) { f(DATA) }) }) }
  var ORD = ['dxb', 'auh', 'shj', 'ajm', 'uaq', 'rak', 'fuj'];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var td = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var mlab = function (ym) { return MON[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4) };
  var dim = function (ym) { return new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate() };
  function emOf(a) { return (a && a.em) || 'dxb' }
  function nonDxb(a) { return !!(a && a.em && a.em !== 'dxb') }
  function E(a) { return DATA && DATA.em[emOf(a)] }
  function C(a) { var e = E(a); return e && e.com && a.com ? e.com[a.com] : null }
  // guess the emirate from the name once (e.g. "Richmond Residences, Mira Coral Bay 1204" → Ras Al Khaimah · Al Mairid)
  var GUESS = [[/coral bay|mairid|richmond res/i, 'rak', 'al-mairid'], [/marjan/i, 'rak', 'al-marjan'], [/al hamra/i, 'rak', 'al-hamra'], [/mina al arab|hayat island/i, 'rak', 'mina-al-arab'], [/ras al khaimah|\brak\b/i, 'rak', ''],
    [/saadiyat/i, 'auh', 'saadiyat'], [/\byas\b/i, 'auh', 'yas'], [/reem/i, 'auh', 'al-reem'], [/al raha/i, 'auh', 'al-raha-beach'], [/abu dhabi/i, 'auh', ''], [/aljada/i, 'shj', 'aljada'], [/tilal/i, 'shj', 'tilal-city'], [/maryam island/i, 'shj', 'maryam-island'], [/sharjah/i, 'shj', ''], [/al zorah/i, 'ajm', 'al-zorah'], [/ajman/i, 'ajm', ''], [/umm al quwain|\buaq\b/i, 'uaq', ''], [/fujairah/i, 'fuj', '']];
  function guess(a) { if (!a || a.em || a.emG) return false; a.emG = 1; var s = String(a.n || '') + ' ' + String(a.loc || ''); for (var i = 0; i < GUESS.length; i++) if (GUESS[i][0].test(s)) { a.em = GUESS[i][1]; if (GUESS[i][2]) a.com = GUESS[i][2]; return true } return false }
  function feePct(a) { var e = E(a); return e && e.fee != null ? +e.fee : 4 }
  function growth(a) {
    var c = C(a), e = E(a);
    if (a.emg != null && a.emg !== '') return { g: +a.emg, src: 'your own growth figure', own: 1 };
    if (c && c.yoy != null) return { g: +c.yoy, src: c.n + ': ' + (c.yoyNote || '') };
    if (e && e.yoy != null) return { g: +e.yoy, src: e.n + ' average: ' + (e.yoyNote || '') };
    return { g: 5, src: (e ? e.yoyNote + '. ' : '') + '5% a year assumed: set your own below', own: 1 };
  }
  function yld(a) { var c = C(a), e = E(a); if (c && c.yld != null) return { y: +c.yld, src: c.n + ': ' + (c.yldNote || '') }; if (e && e.yld != null) return { y: +e.yld, src: e.n + ': ' + (e.yldNote || '') }; return null }
  // tentative value: purchase price grown at the community's published yearly rate since purchase (range: half to full rate)
  function value(a) {
    var p = +a.op || 0; if (!p) return null; var d0 = a.bought || a.at || td(), yrs = Math.max(0, (new Date(td() + 'T12:00:00') - new Date(String(d0).slice(0, 10) + 'T12:00:00')) / (365.25 * 864e5)), G = growth(a), g = Math.max(-20, Math.min(40, G.g)) / 100;
    var cap = Math.min(yrs, 10), mid = p * Math.pow(1 + g * 0.75, cap), lo = p * Math.pow(1 + g * 0.5, cap), hi = p * Math.pow(1 + g, cap);
    var r = function (x) { return Math.round(x / 1000) * 1000 };
    return { p: p, yrs: yrs, lo: r(Math.min(lo, hi)), mid: r(mid), hi: r(Math.max(lo, hi)), G: G };
  }
  function projOf(a) { if (!DATA) return null; var n = String(a.n || '').toLowerCase(); return (DATA.projects || []).filter(function (p) { return p.em === emOf(a) && n.indexOf(p.n.split(',')[0].toLowerCase()) >= 0 })[0] || null }

  // ---------- the emirate / community bar at the top of the Journey ----------
  function bar(a) {
    if (!DATA) return '<p class="sub" style="font-size:12px">📍 Loading emirates…</p>';
    var e = E(a), coms = e && e.com ? Object.keys(e.com) : [];
    return '<div class="grid2" style="margin:2px 0 8px;gap:8px"><div><label for="emx_e" class="sub" style="display:block;margin:0 0 2px;font-size:12px">📍 Emirate</label><select class="in" id="emx_e" style="width:100%">' + ORD.map(function (k) { return '<option value="' + k + '"' + (emOf(a) === k ? ' selected' : '') + '>' + esc(DATA.em[k] ? DATA.em[k].n : k) + '</option>' }).join('') + '</select></div>' +
      (nonDxb(a) ? '<div><label for="emx_c" class="sub" style="display:block;margin:0 0 2px;font-size:12px">🏘️ Community</label><select class="in" id="emx_c" style="width:100%"><option value="">Choose…</option>' + coms.map(function (k) { return '<option value="' + k + '"' + (a.com === k ? ' selected' : '') + '>' + esc(e.com[k].n) + '</option>' }).join('') + '<option value="_other"' + (a.com === '_other' ? ' selected' : '') + '>Other</option></select></div>' : '<div class="sub" style="font-size:11.5px;align-self:end">Dubai: construction and value from DLD data.</div>') + '</div>';
  }
  function bindBar(body, a, save, draw) {
    var se = body.querySelector('#emx_e'), sc = body.querySelector('#emx_c');
    if (se) se.onchange = function () { a.em = se.value === 'dxb' ? '' : se.value; if (!a.em) delete a.em; delete a.com; save(); draw() };
    if (sc) sc.onchange = function () { a.com = sc.value; save(); draw() };
  }

  // ---------- construction (non-Dubai): registration + updates the owner records from the developer or a site visit ----------
  function buildHTML(a) {
    var e = E(a), pj = projOf(a), U = (a.cu || []).slice().sort(function (x, y) { return x.d < y.d ? 1 : -1 }), last = U[0];
    return '<div class="stat" style="text-align:left"><b>📑 Registration in ' + esc(e ? e.n : '') + '</b><p class="sub" style="margin:4px 0 0">' + esc(e ? e.reg : '') + '</p><p class="sub" style="margin:4px 0 0">💳 ' + esc(e ? e.feeNote : '') + '</p></div>' +
      (pj ? '<div class="stat" style="text-align:left;margin-top:10px"><b>🏢 ' + esc(pj.n) + '</b><p class="sub" style="margin:4px 0 0">' + esc(pj.dev) + (pj.master ? ' · master developer ' + esc(pj.master) : '') + (pj.units ? ' · ' + pj.units + ' homes' : '') + (pj.ho ? ' · handover ' + esc(pj.ho) + ' (developer\'s target)' : '') + (pj.pay ? ' · payment plan ' + esc(pj.pay) : '') + '</p>' + (pj.note ? '<p class="sub" style="margin:4px 0 0">' + esc(pj.note) + '</p>' : '') + '</div>' : '') +
      '<div class="stat" style="text-align:left;margin-top:10px"><b>🏗️ Construction progress</b>' + (last ? '<div style="display:flex;justify-content:space-between;margin-top:6px"><span>' + (+last.p || 0) + '% built</span><span class="sub">as of ' + esc(last.d) + '</span></div><div class="bar" style="margin-top:4px"><i style="width:' + Math.min(100, +last.p || 0) + '%"></i></div>' : '<p class="sub" style="margin:4px 0 0">' + esc(e ? e.n : 'This emirate') + ' has no public construction-progress feed like Dubai\'s. Record each update from the developer, the escrow inspection or your site visit, and the app keeps the history.</p>') +
      '<div class="grid2" style="margin-top:8px"><div><label class="sub" for="cu_d">Date</label><input class="in" id="cu_d" type="date" value="' + td() + '"></div><div><label class="sub" for="cu_p">% built</label><input class="in" id="cu_p" type="number" min="0" max="100" inputmode="numeric" placeholder="e.g. 35"></div></div><label class="sub" for="cu_n">What changed (optional)</label><input class="in" id="cu_n" maxlength="140" placeholder="e.g. structure up to level 6 (developer update)"><button class="btn full sm" id="cu_add" style="margin-top:8px">＋ Add update</button>' +
      (U.length ? '<table class="qt" style="margin-top:10px"><tbody>' + U.map(function (u, i) { return '<tr><td>' + esc(u.d) + '</td><td>' + esc(u.n || '') + '</td><td>' + (+u.p || 0) + '% <button class="btn ghost sm" data-cud="' + i + '" aria-label="Remove update" style="padding:2px 8px">✕</button></td></tr>' }).join('') + '</tbody></table>' : '') + '</div>';
  }
  function bindBuild(body, a, save, draw) {
    var b = body.querySelector('#cu_add'); if (!b) return;
    b.onclick = function () { var p = +body.querySelector('#cu_p').value; if (!(p >= 0 && p <= 100) || body.querySelector('#cu_p').value === '') { alert('Type the % built (0 to 100).'); return } (a.cu = a.cu || []).push({ d: body.querySelector('#cu_d').value || td(), p: Math.round(p), n: body.querySelector('#cu_n').value.trim().slice(0, 140) }); save(); draw() };
    var U = (a.cu || []).slice().sort(function (x, y) { return x.d < y.d ? 1 : -1 });
    [].forEach.call(body.querySelectorAll('[data-cud]'), function (x) { x.onclick = function () { var u = U[+x.getAttribute('data-cud')]; a.cu = (a.cu || []).filter(function (z) { return z !== u }); save(); draw() } });
  }

  // ---------- market (non-Dubai): tentative value, growth, yield, nearby communities ----------
  function mktHTML(a) {
    var e = E(a), c = C(a), v = value(a), G = growth(a), Y = yld(a);
    if (!e) return '<p class="sub">Choose the emirate above.</p>';
    var h = '';
    if (!a.com) h += '<p class="sub" style="color:#ffd23f">Choose the community above for local figures. Until then the ' + esc(e.n) + ' average is used.</p>';
    h += '<div class="stat" style="text-align:left"><b>💰 Tentative value today</b>' + (v ? '<div style="font:800 22px Montserrat;margin-top:4px">AED ' + f(v.mid) + '</div><p class="sub" style="margin:2px 0 0">Range AED ' + f(v.lo) + ' – ' + f(v.hi) + ' · bought for AED ' + f(v.p) + (v.yrs >= 0.08 ? ' ' + (v.yrs >= 1 ? v.yrs.toFixed(1) + ' years ago' : Math.round(v.yrs * 12) + ' months ago') : '') + '</p><p class="sub" style="margin:4px 0 0">Growth used: ' + G.g + '% a year · ' + esc(G.src) + '</p>' + (Math.abs(v.mid - (+a.v || 0)) >= 1000 ? '<button class="btn sm" id="emx_use" style="margin-top:8px">Use AED ' + f(v.mid) + ' as my value</button>' : '<p class="sub" style="margin:6px 0 0;color:#3ce6d2">✓ This is your value now.</p>') : '<p class="sub" style="margin:4px 0 0">Add the price you paid (Edit › purchase price) to see a tentative value.</p>') +
      '<div class="row" style="gap:6px;align-items:center;margin-top:8px"><label class="sub" for="emx_g" style="margin:0;font-size:12px">My own growth % a year (optional)</label><input class="in" id="emx_g" type="number" step="0.1" inputmode="decimal" value="' + (a.emg != null ? esc(a.emg) : '') + '" placeholder="' + G.g + '" style="width:90px;flex:none"></div>' +
      '<p class="sub" style="font-size:11px;margin:6px 0 0">A rough guide from published price indices, not a valuation. ' + esc(e.n) + ' has no open sales-record feed like Dubai\'s DLD.</p></div>';
    var rent = Y && (+a.v || (v && v.mid)) ? Math.round((+a.v || v.mid) * Y.y / 100 / 1000) * 1000 : 0;
    h += '<div class="grid2" style="margin-top:10px"><div class="stat"><small class="sub">Price growth</small><b style="display:block;font-size:20px">' + (c && c.yoy != null ? c.yoy + '%' : e.yoy != null ? e.yoy + '%' : 'n/a') + '</b><small class="sub">a year · ' + esc(c && c.yoy != null ? c.n : e.n) + '</small></div><div class="stat"><small class="sub">Gross rental yield</small><b style="display:block;font-size:20px">' + (Y ? Y.y + '%' : 'n/a') + '</b><small class="sub">' + (rent ? '≈ AED ' + f(rent) + ' a year long-term' : 'not published') + '</small></div></div>';
    if (c && c.note) h += '<p class="sub" style="margin-top:8px">ℹ️ ' + esc(c.note) + '</p>';
    var near = (c && c.near ? c.near : Object.keys(e.com || {}).slice(0, 5)).filter(function (k) { return e.com[k] && k !== a.com });
    if (near.length) h += '<div class="stat" style="text-align:left;margin-top:10px"><b>🧭 Nearby communities</b><table class="qt" style="margin-top:6px"><thead><tr><td class="sub">Community</td><td class="sub">Growth</td><td class="sub">Yield</td></tr></thead><tbody>' + (c ? '<tr><td><b>' + esc(c.n) + ' (yours)</b></td><td>' + (c.yoy != null ? c.yoy + '%' : '–') + '</td><td>' + (c.yld != null ? c.yld + '%' : '–') + '</td></tr>' : '') + near.map(function (k) { var z = e.com[k]; return '<tr><td>' + esc(z.n) + '</td><td>' + (z.yoy != null ? z.yoy + '%' : '–') + '</td><td>' + (z.yld != null ? z.yld + '%' : '–') + '</td></tr>' }).join('') + '<tr><td class="sub">' + esc(e.n) + ' average</td><td class="sub">' + (e.yoy != null ? e.yoy + '%' : '–') + '</td><td class="sub">' + (e.yld != null ? e.yld + '%' : '–') + '</td></tr></tbody></table><p class="sub" style="font-size:11px;margin:4px 0 0">– = not published for that community.</p></div>';
    if (e.more) h += '<p class="sub" style="margin-top:8px">📈 ' + esc(e.more) + '</p>';
    h += '<p class="sub" style="font-size:11px;margin-top:8px">Sources: ' + esc((e.src || []).join(' · ')) + '. Updated ' + esc(DATA.updated || '') + '.</p>';
    return h;
  }
  function bindMkt(body, a, save, draw) {
    var u = body.querySelector('#emx_use'); if (u) u.onclick = function () { var v = value(a); if (!v) return; a.v = v.mid; a.vEst = 'emx'; save(); draw() };
    var g = body.querySelector('#emx_g'); if (g) g.onchange = function () { var x = g.value.trim(); if (x === '') delete a.emg; else a.emg = Math.max(-20, Math.min(40, +x)); save(); draw() };
  }

  // ---------- holiday let (short-term) ----------
  var MODES = [['self', '🙋 I host it myself', 'Airbnb, Booking.com and others'], ['op', '🏢 Holiday-home operator', 'a company runs it for a % of bookings'], ['dev', '🏨 Developer\'s rental programme', 'e.g. Mira Coral Bay\'s own operator']];
  function sOf(a) { return a.str || {} }
  function monthNet(m) { var g = +m.g || 0, p = +m.p || 0, o = +m.o || 0, c = +m.c || 0; return { g: g, payout: g - p - o, costs: c, net: g - p - o - c, n: +m.n || 0 } }
  function strYear(a, yr) { var S = sOf(a), r = { g: 0, payout: 0, costs: 0, net: 0, n: 0, months: 0 }; Object.keys(S.m || {}).forEach(function (ym) { if (ym.slice(0, 4) !== String(yr) || S.m[ym].sm) return; var x = monthNet(S.m[ym]); r.g += x.g; r.payout += x.payout; r.costs += x.costs; r.net += x.net; r.n += x.n; r.months++ }); return r }
  function last12(a) { var S = sOf(a), ks = Object.keys(S.m || {}).sort().slice(-12), r = { g: 0, net: 0, n: 0, days: 0, months: ks.length }; ks.forEach(function (ym) { var x = monthNet(S.m[ym]); r.g += x.g; r.net += x.net; r.n += x.n; r.days += dim(ym) }); r.occ = r.days ? Math.round(r.n / r.days * 100) : null; r.adr = r.n ? Math.round(r.g / r.n) : null; r.revpar = r.days ? Math.round(r.g / r.days) : null; return r }
  // what it pays you each month: the average NET of the last 3 months recorded (what lands in your pocket)
  function strMonthly(a) { var S = sOf(a); if (!S.on) return 0; var ks = Object.keys(S.m || {}).filter(function (k) { return !S.m[k].sm }).sort().slice(-3); if (!ks.length) return 0; return Math.round(ks.reduce(function (t, ym) { return t + monthNet(S.m[ym]).net }, 0) / ks.length) }
  function syncIncome(a) { var S = sOf(a); if (!S.on) { if (a.cinStr) { delete a.cin; delete a.cinStr } return } if (a.cin == null || a.cinStr) { var m = strMonthly(a); if (m || a.cinStr) { a.cin = Math.max(0, m); a.cinStr = 1 } } }
  function estimate(a) {   // long-term vs short-term, from the area figures (a guide)
    var e = E(a), c = C(a), Y = yld(a), v = +a.v || (value(a) || {}).mid || 0, st = (c && c.str) || {}, es = (e && e.str) || {};
    var lt = Y && v ? Math.round(v * Y.y / 100) : 0, own = +(sOf(a).rate || 0), aadr = +(st.adr || es.adr || 0), adr = own, occ = +(st.occ || es.occ || 0);   // area nightly rate mixes villas and flats: only the owner's own rate drives the estimate
    var gross = adr && occ ? Math.round(adr * occ / 100 * 365) : 0, S = sOf(a), feeP = S.mode === 'self' || !S.mode ? (S.plat != null && S.plat !== '' ? +S.plat : 20) : (S.opPct != null && S.opPct !== '' ? +S.opPct : 20) + 3;
    var net = gross ? Math.round(gross * (1 - feeP / 100) - Math.max(6000, gross * 0.12)) : 0;
    return { lt: lt, gross: gross, net: net, adr: adr, aadr: aadr, occ: occ, note: st.note || es.note || '', yNote: Y ? Y.src : '' };
  }
  var SEAS = [0.72, 0.70, 0.66, 0.58, 0.42, 0.30, 0.28, 0.30, 0.40, 0.55, 0.66, 0.78], RSEA = [1.15, 1.1, 1.05, 1.0, 0.85, 0.75, 0.75, 0.75, 0.85, 1.0, 1.1, 1.3];
  function addSample(a) {   // 🧪 12 sample months so the owner sees how the charts read; marked and removable (Sam, 17 Dec 2026)
    var S = a.str = a.str || {}; if (!S.on) { S.on = 1; S.onBySm = 1 } if (!S.mode) S.mode = 'self'; S.sample = 1; S.m = S.m || {};
    var rate = +S.rate || 450, d = new Date(), mo = (S.mode || 'self') !== 'self', pl = S.plat != null && S.plat !== '' ? +S.plat : 20, op = S.opPct != null && S.opPct !== '' ? +S.opPct : 20;
    for (var k = 12; k >= 1; k--) { var dt = new Date(d.getFullYear(), d.getMonth() - k, 1), ym = dt.getFullYear() + '-' + pad(dt.getMonth() + 1); if (S.m[ym] && !S.m[ym].sm) continue;
      var mi = dt.getMonth(), n = Math.round(dim(ym) * SEAS[mi] * (0.92 + ((k * 37) % 17) / 100)), g = Math.round(n * rate * RSEA[mi] / 10) * 10;
      S.m[ym] = { n: n, g: g, p: Math.round(g * (mo ? 0.03 : pl / 100)), o: mo ? Math.round(g * op / 100) : 0, c: Math.round(450 + n * 55), by: S.mode, sm: 1 } }
  }
  function clearSample(a) { var S = a.str || {}; Object.keys(S.m || {}).forEach(function (k) { if (S.m[k].sm) delete S.m[k] }); delete S.sample; if (S.onBySm && !Object.keys(S.m || {}).length) { S.on = 0 } delete S.onBySm }
  function chart(a) {   // last 12 months: net income bars + nights-booked line, and where the money went
    var S = sOf(a), ks = Object.keys(S.m || {}).sort().slice(-12); if (ks.length < 2) return '';
    var R = ks.map(function (ym) { var x = monthNet(S.m[ym]); x.ym = ym; x.occ = Math.round(x.n / dim(ym) * 100); return x }), mx = Math.max.apply(null, R.map(function (r) { return Math.max(r.g, 1) })), W = 330, H = 150, bw = W / R.length;
    var bars = R.map(function (r, i) { var hg = r.g / mx * 110, hn = Math.max(0, r.net) / mx * 110, x0 = i * bw + 4; return '<rect x="' + x0 + '" y="' + (120 - hg) + '" width="' + (bw - 8) + '" height="' + hg + '" fill="rgba(255,210,63,.25)" rx="2"></rect><rect x="' + x0 + '" y="' + (120 - hn) + '" width="' + (bw - 8) + '" height="' + hn + '" fill="#ffd23f" rx="2"' + (S.m[r.ym].sm ? ' opacity=".75"' : '') + '></rect><text x="' + (x0 + (bw - 8) / 2) + '" y="136" text-anchor="middle" font-size="9" fill="#9FB2CF">' + MON[+r.ym.slice(5, 7) - 1].charAt(0) + '</text>' }).join('');
    var line = R.map(function (r, i) { return (i ? 'L' : 'M') + (i * bw + bw / 2) + ' ' + (120 - r.occ * 1.1) }).join(' ');
    var T = R.reduce(function (t, r) { t.g += r.g; t.p += +S.m[r.ym].p || 0; t.o += +S.m[r.ym].o || 0; t.c += r.costs; t.net += r.net; return t }, { g: 0, p: 0, o: 0, c: 0, net: 0 }), pc = function (v) { return T.g ? Math.max(0, v / T.g * 100) : 0 };
    return '<div class="stat" style="text-align:left;margin-top:10px"><b>📊 Last ' + R.length + ' months</b><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Bookings, net income and share of nights booked each month">' + bars + '<path d="' + line + '" fill="none" stroke="#3ce6d2" stroke-width="2.5"></path>' + R.map(function (r, i) { return '<circle cx="' + (i * bw + bw / 2) + '" cy="' + (120 - r.occ * 1.1) + '" r="2.6" fill="#3ce6d2"></circle>' }).join('') + '</svg>' +
      '<p class="sub" style="font-size:11.5px;margin:2px 0 0"><span style="color:rgba(255,210,63,.6)">■</span> bookings · <span style="color:#ffd23f">■</span> net to you · <span style="color:#3ce6d2">●</span> % of nights booked</p>' +
      '<div style="margin-top:10px;font-size:12.5px"><b>Where every AED 100 of bookings went</b><div style="display:flex;height:16px;border-radius:8px;overflow:hidden;margin-top:6px"><i style="width:' + pc(T.p) + '%;background:#ff5d7a"></i><i style="width:' + pc(T.o) + '%;background:#ff9f43"></i><i style="width:' + pc(T.c) + '%;background:#9FB2CF"></i><i style="width:' + pc(T.net) + '%;background:#3ce6d2"></i></div><p class="sub" style="font-size:11.5px;margin:4px 0 0"><span style="color:#ff5d7a">■</span> platform ' + Math.round(pc(T.p)) + ' · <span style="color:#ff9f43">■</span> operator ' + Math.round(pc(T.o)) + ' · <span style="color:#9FB2CF">■</span> running costs ' + Math.round(pc(T.c)) + ' · <span style="color:#3ce6d2">■</span> yours ' + Math.round(pc(T.net)) + '</p></div></div>';
  }
  function strHTML(a) {
    var e = E(a) || {}, S = sOf(a), es = estimate(a), L = last12(a), yr = td().slice(0, 4), Yr = strYear(a, yr);
    var h = '<div class="stat" style="text-align:left"><b>🏠 Long-term or 🏖️ short-term?</b>' +
      '<table class="qt" style="margin-top:6px"><tbody><tr><td style="text-align:left">🔑 Long-term tenant (a year)</td><td>' + (es.lt ? 'AED ' + f(es.lt) : '–') + '</td></tr>' + (es.gross ? '<tr><td style="text-align:left">🏖️ Holiday let: bookings (a year)</td><td>AED ' + f(es.gross) + '</td></tr><tr><td style="text-align:left">🏖️ Holiday let: after fees and costs</td><td><b>AED ' + f(es.net) + '</b></td></tr>' : '') + '</tbody></table>' +
      (es.gross ? '<p class="sub" style="font-size:11px;margin:4px 0 0">Your rate AED ' + f(es.adr) + ' a night × ' + es.occ + '% of nights booked (area figure). ' : '<div class="row" style="gap:6px;align-items:center;margin-top:8px"><label class="sub" for="st_rq" style="margin:0;font-size:12px">Expected nightly rate for this home (AED)</label><input class="in" id="st_rq" type="number" inputmode="numeric" style="width:110px;flex:none"><button class="btn sm" id="st_rqb" style="flex:none">Compare</button></div><p class="sub" style="font-size:11px;margin:4px 0 0">') +
      (es.aadr || es.occ ? 'Area reference: ' + (es.aadr ? 'AED ' + f(es.aadr) + ' a night on average' : '') + (es.occ ? (es.aadr ? ', ' : '') + es.occ + '% of nights booked' : '') + (es.note ? ' (' + esc(es.note) + ': all home sizes, villas included)' : '') + '. ' : '') + (es.yNote ? 'Long-term from ' + esc(es.yNote) + '. ' : '') + 'Estimates before service charges; your own monthly numbers below replace them.</p>' +
      '<div class="grid2" style="margin-top:8px"><button class="btn ' + (S.on ? 'ghost ' : '') + 'sm" data-rm="lt">🔑 Long-term tenant</button><button class="btn ' + (S.on ? '' : 'ghost ') + 'sm" data-rm="st">🏖️ Holiday let</button></div>' + (!S.on ? '<p class="sub" style="margin:6px 0 0">For a long-term tenant, use the 🔑 Landlord tab: lease, cheques and renewal.</p>' : '') + '</div>';
    var smp = Object.keys(S.m || {}).some(function (k) { return S.m[k].sm });
    h += smp ? '<div class="stat" style="text-align:left;margin-top:10px;border:1px dashed #ffd23f"><b>🧪 Sample data</b><p class="sub" style="margin:4px 0 6px">12 sample months so you can see how the charts read. They are not added to your income. Remove them before entering your real months.</p><button class="btn ghost sm" id="st_smx">Remove sample data</button></div>' : (!Object.keys(S.m || {}).length ? '<div class="stat" style="text-align:left;margin-top:10px;border:1px dashed rgba(255,210,63,.6)"><b>🧪 See how it works first</b><p class="sub" style="margin:4px 0 6px">Fill 12 sample months (busy winter, quiet summer) to see the charts, then remove them and add your own.</p><button class="btn sm" id="st_sm">🧪 Show me with sample data</button></div>' : '');
    if (!S.on) return h;
    h += '<div class="stat" style="text-align:left;margin-top:10px"><b>Who runs it?</b>' + MODES.map(function (m) { return '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;cursor:pointer"><input type="radio" name="strm" value="' + m[0] + '"' + ((S.mode || 'self') === m[0] ? ' checked' : '') + ' style="width:auto;margin-top:3px"><span><b>' + m[1] + '</b><br><small class="sub">' + m[2] + '</small></span></label>' }).join('') +
      ((S.mode || 'self') === 'self' ? '<div class="grid2" style="margin-top:8px"><div><label class="sub" for="st_pl">Platform fee %</label><input class="in" id="st_pl" type="number" step="0.5" inputmode="decimal" value="' + esc(S.plat != null && S.plat !== '' ? S.plat : 20) + '"></div><div><label class="sub" for="st_rt">My usual nightly rate (AED)</label><input class="in" id="st_rt" type="number" inputmode="numeric" value="' + esc(S.rate || '') + '" placeholder="' + (es.adr || '') + '"></div></div><p class="sub" style="font-size:11px;margin:4px 0 0">Platform and service fees average about 20% (Airbnb and others); use what your payouts show.</p>'
        : '<div class="grid2" style="margin-top:8px"><div><label class="sub" for="st_on">' + ((S.mode === 'dev') ? 'Programme / operator' : 'Operator name') + '</label><input class="in" id="st_on" maxlength="60" value="' + esc(S.opn || '') + '" placeholder="' + (S.mode === 'dev' ? 'e.g. Mira Coral Bay operator' : 'company name') + '"></div><div><label class="sub" for="st_op">Their fee % of bookings</label><input class="in" id="st_op" type="number" step="0.5" inputmode="decimal" value="' + esc(S.opPct != null && S.opPct !== '' ? S.opPct : 20) + '"></div></div><p class="sub" style="font-size:11px;margin:4px 0 0">Operators usually charge 15–20% of bookings; 20% is used unless you change it.</p><label class="sub" for="st_rt">Usual nightly rate (AED, optional)</label><input class="in" id="st_rt" type="number" inputmode="numeric" value="' + esc(S.rate || '') + '" placeholder="' + (es.adr || '') + '">') +
      '<div class="grid2" style="margin-top:8px"><div><label class="sub" for="st_ln">Holiday-home licence no.</label><input class="in" id="st_ln" maxlength="40" value="' + esc(S.lic || '') + '"></div><div><label class="sub" for="st_le">Licence expires</label><input class="in" id="st_le" type="date" value="' + esc(S.licE || '') + '"></div></div><p class="sub" style="font-size:11px;margin:4px 0 0">📜 ' + esc(e.hh || '') + '</p>' + (S.licE && S.licE < td() ? '<p class="sub" style="color:#ff6b6b;font-weight:800;margin:4px 0 0">⚠️ Licence expired ' + esc(S.licE) + ': renew before taking bookings.</p>' : '') +
      '<button class="btn sm full" id="st_sv" style="margin-top:8px">Save</button></div>';
    var mo = (S.mode || 'self') !== 'self';
    h += '<div class="grid2" style="margin-top:10px"><div class="stat"><small class="sub">Net income, last 12 months</small><b style="display:block;font-size:20px;color:' + (L.net >= 0 ? '#3ce6d2' : '#ff6b6b') + '">AED ' + f(L.net) + '</b><small class="sub">' + L.months + ' month' + (L.months === 1 ? '' : 's') + ' recorded</small></div><div class="stat"><small class="sub">Nights booked</small><b style="display:block;font-size:20px">' + (L.occ != null ? L.occ + '%' : '–') + '</b><small class="sub">' + L.n + ' nights' + (es.occ ? ' · area ' + es.occ + '%' : '') + '</small></div><div class="stat"><small class="sub">Average nightly rate</small><b style="display:block;font-size:20px">' + (L.adr ? 'AED ' + f(L.adr) : '–') + '</b><small class="sub">' + (es.adr ? 'area AED ' + f(es.adr) : 'bookings ÷ nights') + '</small></div><div class="stat"><small class="sub">Into your monthly income</small><b style="display:block;font-size:20px;color:#ffd23f">AED ' + f(strMonthly(a)) + '</b><small class="sub">average of the last 3 months</small></div></div>' +
      chart(a) + '<p class="sub" style="font-size:11.5px;margin-top:6px">' + (smp ? '🧪 Charts include the sample months; the income figure above uses your real months only. ' : '') + '💡 What lands in your pocket each month (after platform, operator and running costs) becomes this property\'s income across the app: Portfolio, money plan and the Landlord Hub.</p>';
    var ks = Object.keys(S.m || {}).sort().reverse();
    h += '<div class="stat" style="text-align:left;margin-top:10px"><b>' + (mo ? '📄 Monthly statements' : '📅 Monthly bookings') + '</b><p class="sub" style="margin:4px 0 0">' + (mo ? 'Copy the totals from the operator\'s monthly statement.' : 'Copy the totals from your Airbnb / Booking.com payouts for the month.') + '</p>' +
      '<div class="grid2" style="margin-top:8px"><div><label class="sub" for="sm_m">Month</label><input class="in" id="sm_m" type="month" value="' + td().slice(0, 7) + '"></div><div><label class="sub" for="sm_n">Nights booked</label><input class="in" id="sm_n" type="number" min="0" max="31" inputmode="numeric"></div><div><label class="sub" for="sm_g">Total bookings (AED)</label><input class="in" id="sm_g" type="number" inputmode="numeric" placeholder="what guests paid"></div><div><label class="sub" for="sm_p">' + (mo ? 'Platform fees (AED)' : 'Platform fee (AED)') + '</label><input class="in" id="sm_p" type="number" inputmode="numeric" placeholder="auto"></div>' +
      (mo ? '<div><label class="sub" for="sm_o">Operator fee (AED)</label><input class="in" id="sm_o" type="number" inputmode="numeric" placeholder="auto"></div>' : '') + '<div><label class="sub" for="sm_c">Running costs (AED)</label><input class="in" id="sm_c" type="number" inputmode="numeric" placeholder="cleaning, utilities, internet, fees"></div></div>' +
      '<p class="sub" id="sm_hint" style="font-size:11.5px;margin:4px 0 0"></p><button class="btn full sm" id="sm_add" style="margin-top:8px">💾 Save month</button>' +
      (ks.length ? '<table class="qt" style="margin-top:10px"><thead><tr><td class="sub">Month</td><td class="sub">Nights</td><td class="sub">Bookings</td><td class="sub">Net</td></tr></thead><tbody>' + ks.map(function (ym) { var x = monthNet(S.m[ym]); return '<tr data-smo="' + ym + '" style="cursor:pointer"><td>' + mlab(ym) + '</td><td>' + x.n + ' / ' + dim(ym) + '</td><td>' + f(x.g) + '</td><td style="color:' + (x.net >= 0 ? '#3ce6d2' : '#ff6b6b') + '">' + f(x.net) + '</td></tr>' }).join('') + '</tbody></table><p class="sub" style="font-size:11px;margin:4px 0 0">Tap a month to change it. This year so far: bookings AED ' + f(Yr.g) + ' · net AED ' + f(Yr.net) + '.</p>' : '') + '</div>';
    return h;
  }
  function bindStr(body, a, save, draw) {
    var S = a.str = a.str || {};
    var sm = body.querySelector('#st_sm'); if (sm) sm.onclick = function () { addSample(a); save(); draw() };
    var smx = body.querySelector('#st_smx'); if (smx) smx.onclick = function () { clearSample(a); syncIncome(a); save(); draw() };
    [].forEach.call(body.querySelectorAll('[data-rm]'), function (b) { b.onclick = function () { var st = b.getAttribute('data-rm') === 'st'; if (st && a.kind === 'off' && !confirm('This property is still being built. Set up the holiday let now anyway (to plan ahead)?')) return; S.on = st ? 1 : 0; if (st && !S.mode) S.mode = 'self'; syncIncome(a); save(); draw() } });
    var rq = body.querySelector('#st_rqb'); if (rq) rq.onclick = function () { var x = +body.querySelector('#st_rq').value; if (!(x > 0)) return; S.rate = x; save(); draw() };
    [].forEach.call(body.querySelectorAll('[name="strm"]'), function (r) { r.onchange = function () { S.mode = r.value; if (S.mode === 'dev' && !S.opn && /coral bay|mira/i.test(a.n || '')) S.opn = 'Mira Coral Bay operator'; save(); draw() } });
    var v = function (id) { var x = body.querySelector(id); return x ? x.value.trim() : null };
    var sv = body.querySelector('#st_sv'); if (sv) sv.onclick = function () { if (v('#st_pl') != null) S.plat = +v('#st_pl') || 0; if (v('#st_op') != null) S.opPct = +v('#st_op') || 0; if (v('#st_on') != null) S.opn = v('#st_on'); S.rate = +v('#st_rt') || ''; S.lic = v('#st_ln') || ''; S.licE = v('#st_le') || ''; save(); sv.textContent = '✅ Saved'; setTimeout(draw, 500) };
    var mo = (S.mode || 'self') !== 'self';
    var hint = function () { var g = +v('#sm_g') || 0, n = +v('#sm_n') || 0, p = v('#sm_p') !== '' ? +v('#sm_p') : Math.round(g * (mo ? 0.03 : (S.plat != null && S.plat !== '' ? +S.plat : 20) / 100)), o = mo ? (v('#sm_o') !== '' ? +v('#sm_o') : Math.round(g * (S.opPct != null && S.opPct !== '' ? +S.opPct : 20) / 100)) : 0, c = +v('#sm_c') || 0, h = body.querySelector('#sm_hint'); if (h) h.textContent = g ? 'Net to you: AED ' + f(g - p - o - c) + (n ? ' · AED ' + f(g / n) + ' a night on average' : '') + (v('#sm_p') === '' ? ' (platform fee estimated)' : '') + (mo && v('#sm_o') === '' ? ' (operator fee estimated at ' + (+S.opPct || 20) + '%)' : '') : '' };
    ['#sm_g', '#sm_n', '#sm_p', '#sm_o', '#sm_c'].forEach(function (id) { var x = body.querySelector(id); if (x) x.oninput = hint });
    var mm = body.querySelector('#sm_m'), fill = function () { var m = (S.m || {})[mm.value]; ['n', 'g', 'p', 'o', 'c'].forEach(function (k) { var x = body.querySelector('#sm_' + k); if (x) x.value = m && m[k] != null ? m[k] : '' }); hint() };
    if (mm) { mm.onchange = fill; fill() }
    var add = body.querySelector('#sm_add'); if (add) add.onclick = function () {
      var ym = mm.value, n = +v('#sm_n') || 0, g = +v('#sm_g') || 0; if (!/^\d{4}-\d{2}$/.test(ym)) { alert('Pick the month.'); return } if (n > dim(ym)) { alert(mlab(ym) + ' has ' + dim(ym) + ' nights.'); return } if (!g && !n && !(+v('#sm_c'))) { alert('Type the nights booked and the total bookings.'); return }
      var p = v('#sm_p') !== '' ? +v('#sm_p') : Math.round(g * (mo ? 0.03 : (S.plat != null && S.plat !== '' ? +S.plat : 20) / 100)), o = mo ? (v('#sm_o') !== '' ? +v('#sm_o') : Math.round(g * (S.opPct != null && S.opPct !== '' ? +S.opPct : 20) / 100)) : 0;
      (S.m = S.m || {})[ym] = { n: n, g: g, p: p, o: o, c: +v('#sm_c') || 0, by: S.mode || 'self' }; syncIncome(a); save(); draw() };
    [].forEach.call(body.querySelectorAll('[data-smo]'), function (r) { r.onclick = function () { mm.value = r.getAttribute('data-smo'); fill(); mm.scrollIntoView({ block: 'center' }) } });
  }
  load(function () {});
  window.EMX = { load: load, ready: function () { return !!DATA }, emOf: emOf, nonDxb: nonDxb, guess: guess, feePct: feePct, name: function (a) { var e = E(a), c = C(a); return (e ? e.n : '') + (c ? ' · ' + c.n : '') }, value: value, growth: growth, yld: yld,
    bar: bar, bindBar: bindBar, buildHTML: buildHTML, bindBuild: bindBuild, mktHTML: mktHTML, bindMkt: bindMkt, strHTML: strHTML, bindStr: bindStr, strYear: strYear, strMonthly: strMonthly, syncIncome: syncIncome, last12: last12, estimate: estimate };
})();
