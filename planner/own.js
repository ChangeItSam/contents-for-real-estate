// My property journey (Sam, 10 Dec 2026): after a property is bought, follow it from booking to handover.
// Payment plan with reminders (Calendar + email 2 weeks before), DLD construction progress, and a market snapshot of the
// building and its community (quarterly price per sq ft, rents and yield) from Dubai Land Department open data (CC BY 4.0).
// Opened from Portfolio: each real-estate asset has "🏗️ Journey & payments". window.OWN.open(D, asset, k)
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function fmt(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  function td() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function nice(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) } catch (e) { return d } }
  function addM(d, m) { var x = new Date(d + 'T12:00:00'); x.setMonth(x.getMonth() + m); return x.toISOString().slice(0, 10) }
  function days(d) { return Math.round((new Date(d + 'T12:00:00') - new Date(td() + 'T12:00:00')) / 864e5) }
  var DATA = null, WAIT = null;
  function J(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null }).catch(function () { return null }) }
  function data(cb) {
    if (DATA) return cb(DATA); if (WAIT) return WAIT.push(cb); WAIT = [cb];
    Promise.all([J('/checklist/data/dd_projects.json'), J('/checklist/data/market_stats.json'), J('/checklist/data/insights.json'), J('/checklist/data/rent_hist.json')]).then(function (j) {
      DATA = { pj: (j[0] && j[0].p) || [], thru: (j[0] && j[0].through) || '', cm: (j[1] && j[1].cm) || {}, mthru: (j[1] && j[1].data_through) || '', rent: (j[2] && j[2].r) || {}, yoy: (j[2] && j[2].y) || {}, g3: (j[2] && j[2].g) || {}, rh: (j[3] && j[3].q) || {} };
      var q = WAIT; WAIT = null; q.forEach(function (f) { f(DATA) });
    });
  }
  function norm(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() }
  var STOP = { the: 1, by: 1, at: 1, of: 1, and: 1, in: 1, dubai: 1, apartment: 1, apartments: 1, villa: 1, villas: 1, tower: 0, residence: 0, residences: 0, br: 1, bed: 1, bedroom: 1, studio: 1, unit: 1 };
  function search(D0, q) {   // DLD projects whose name matches the words typed (projects with sales first)
    var w = norm(q).split(' ').filter(function (x) { return x.length > 1 && !STOP[x] && !/^\d+$/.test(x) }); if (!w.length) return [];
    return D0.pj.map(function (r) { var n = norm(r[1]), hit = w.filter(function (x) { return n.indexOf(x) >= 0 }).length; return { r: r, s: hit / w.length + (hit && n === norm(q) ? 1 : 0) + Math.min(0.2, (r[9] || 0) / 2000) } })
      .filter(function (x) { return x.s >= 0.5 }).sort(function (a, b) { return b.s - a.s }).slice(0, 6).map(function (x) { return x.r });
  }
  function proj(D0, pn) { for (var i = 0; i < D0.pj.length; i++) if (String(D0.pj[i][0]) === String(pn)) return D0.pj[i]; return null }
  // quarterly price per sq ft of a community from monthly DLD sales [month, psf, median price, sales]
  function quarters(rows) {
    var Q = {}; (rows || []).forEach(function (r) { if (!r[1] || !r[3]) return; var y = r[0].slice(0, 4), q = y + ' Q' + (Math.floor((+r[0].slice(5, 7) - 1) / 3) + 1); Q[q] = Q[q] || { s: 0, n: 0 }; Q[q].s += r[1] * r[3]; Q[q].n += r[3] });
    return Object.keys(Q).sort().map(function (q) { return { q: q, psf: Q[q].s / Q[q].n, n: Q[q].n } });
  }
  var BEDK = ['Studio', '1 B/R', '2 B/R', '3 B/R', '4 B/R', '5 B/R'];

  // ---------- payment plan ----------
  function rowsOf(a) { return ((a.pp && a.pp.rows) || []).slice().sort(function (x, y) { return x.d < y.d ? -1 : 1 }) }
  function build(o) {   // booking %, then X% every N months until handover, handover %, then post-handover monthly
    var P = +o.price || 0, R = [], d = o.start || td(), left = 100;
    var add = function (dt, pct, n) { if (pct <= 0) return; R.push({ d: dt, pct: Math.round(pct * 100) / 100, v: Math.round(P * pct / 100), n: n, paid: dt < td() ? 1 : 0 }); left -= pct };
    add(d, +o.book || 0, 'Booking / down payment');
    var dur = Math.max(0, +o.dur || 0), ev = Math.max(1, +o.every || 1), each = +o.each || 0, i = 1;
    if (each > 0) for (var m = ev; m < dur && left - (+o.ho || 0) - (+o.post || 0) > 0.01; m += ev) { add(addM(d, m), Math.min(each, left - (+o.ho || 0) - (+o.post || 0)), 'Instalment ' + (i++)) }
    if (dur) add(addM(d, dur), +o.ho || 0, 'On handover');
    var pm = Math.max(0, +o.pm || 0), post = +o.post || 0; if (pm && post) for (var j = 1; j <= pm; j++) add(addM(d, dur + j), post / pm, 'Post-handover ' + j + '/' + pm);
    if (left > 0.5 && R.length) { var last = R[R.length - 1]; last.pct = Math.round((last.pct + left) * 100) / 100; last.v = Math.round(P * last.pct / 100) }
    return R;
  }
  function calAdd(D, id, date, title) { D.cal = D.cal || []; if (D.cal.some(function (e) { return e.id === id })) return 0; D.cal.push({ id: id, date: date, time: '10:00', title: title, done: false, remind: 1 }); return 1 }
  function aid(a) { if (!a.uid) a.uid = Math.random().toString(36).slice(2, 8); return a.uid }
  function remind(D, a) {   // calendar on the due date + 2 weeks before, and the email list for the server
    var id = aid(a), n = 0, nm = a.n;
    D.cal = (D.cal || []).filter(function (e) { return !((e.id || '').indexOf('pp' + id) === 0 || (e.id || '').indexOf('rmd_pp' + id) === 0) || e.done || e.date < td() });
    rowsOf(a).forEach(function (r, i) { if (r.paid || r.d < td()) return;
      n += calAdd(D, 'pp' + id + '_' + i, r.d, '🏗️ ' + nm + ' · ' + r.n + ' · AED ' + fmt(r.v));
      var w = addM(r.d, 0); w = new Date(r.d + 'T12:00:00'); w.setDate(w.getDate() - 14); w = w.toISOString().slice(0, 10); if (w >= td()) calAdd(D, 'rmd_pp' + id + '_' + i, w, '⏰ In 2 weeks: ' + nm + ' · ' + r.n + ' · AED ' + fmt(r.v)) });
    try { var me = window.PLAPI ? PLAPI.me() : {}; if (me && me.t && a.pp && a.pp.em !== 0) {
      var L = rowsOf(a).filter(function (r) { return !r.paid && r.d >= td() }).map(function (r) { var w = new Date(r.d + 'T12:00:00'); w.setDate(w.getDate() - 14); var day = w.toISOString().slice(0, 10);
        return { id: r.d, day: day < td() ? td() : day, title: nm + ': ' + r.n + ' of AED ' + fmt(r.v) + ' due ' + nice(r.d), note: 'Your ' + r.n.toLowerCase() + ' for ' + nm + ' (AED ' + fmt(r.v) + ', ' + r.pct + '%) is due on ' + nice(r.d) + '. Keep the money ready and pay the developer before the date to avoid late fees.' } });
      fetch('/api/pl/rems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: me.t, em: me.em || '', kind: 'pp' + id, list: L }) }).catch(function () {});
    } } catch (e) {}
    return n;
  }

  // ---------- the sheet ----------
  function open(D, a, k) {
    var css = document.getElementById('owncss'); if (!css) { css = document.createElement('style'); css.id = 'owncss';
      css.textContent = '.own .bar{height:10px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}.own .bar i{display:block;height:100%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)}.own .qt{width:100%;border-collapse:collapse;font-size:13px}.own .qt td{padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.07)}.own .qt td:last-child{text-align:right}.own .pp{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)}.own .pp.paid{opacity:.55}.own .tabs3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0 10px}.own .tabs3 button{padding:9px 4px}.own .ppimg{width:100%;max-height:240px;object-fit:contain;border-radius:12px;background:#000;cursor:zoom-in}.own .ppimg.big{max-height:none}';
      document.head.appendChild(css) }
    var m = document.createElement('div'); m.className = 'ob-wel own'; m.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.85);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
    m.innerHTML = '<div class="card" style="max-width:min(760px,100%);width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">🏗️ ' + esc(a.n) + '</div><button class="btn ghost sm" data-ox style="flex:none">✕ Close</button></div><div id="ob"></div></div>';
    document.body.appendChild(m); m.querySelector('[data-ox]').onclick = function () { m.remove(); if (k && k.go) k.go(window.PLTAB || 'port') };
    var body = m.querySelector('#ob'), T = a.jt || 'pay', save = function () { if (k && k.save) k.save() };
    var draw = function () {
      var h = '<div class="tabs3">' + [['pay', '💳 Payments'], ['build', '🏗️ Construction'], ['mkt', '📈 Market']].map(function (x) { return '<button class="btn ' + (T === x[0] ? '' : 'ghost ') + 'sm" data-ot="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>';
      h += T === 'pay' ? payHTML() : T === 'build' ? buildHTML() : mktHTML();
      h += '<div class="stat" style="text-align:left;margin-top:14px;border:1px solid #ffd23f"><b style="color:#ffd23f;font-size:15px;display:block">🤝 Thinking of the next one?</b><div class="sub" style="margin:4px 0 8px">Sam can help you better than this app: shortlist, numbers, booking and paperwork. Put your requirement and he will call you to discuss.</div><button class="btn full" id="onext">🏠 Put my requirement</button></div>';
      h += '<p class="sub" style="font-size:11px;margin-top:10px;opacity:.85">Construction and market figures: Dubai Land Department open data via Dubai Data (CC BY 4.0), updated daily' + (DATA && DATA.thru ? ', through ' + esc(DATA.thru) : '') + '. A guide, not a valuation.</p>';
      body.innerHTML = h; bind();
    };
    // payments
    var pp = a.pp = a.pp || { rows: [] };
    function payHTML() {
      var R = rowsOf(a), price = +pp.price || +a.op || +a.v || 0, img = ''; try { img = localStorage.getItem('pl_ppimg_' + aid(a)) || '' } catch (e) {}
      var h = '';
      if (R.length) {
        var paid = R.filter(function (r) { return r.paid }).reduce(function (t, r) { return t + r.v }, 0), tot = R.reduce(function (t, r) { return t + r.v }, 0), nx = R.filter(function (r) { return !r.paid })[0];
        h += '<div class="stat" style="text-align:center;border:2px solid ' + (nx && days(nx.d) <= 14 ? '#ff9f43' : '#3ce6d2') + '"><small>Next payment</small><b style="display:block;font-size:22px;color:#ffd23f">' + (nx ? 'AED ' + fmt(nx.v) + ' · ' + nice(nx.d) : 'All paid 🎉') + '</b>' + (nx ? '<small>' + esc(nx.n) + ' · ' + (days(nx.d) >= 0 ? 'in ' + days(nx.d) + ' days' : Math.abs(days(nx.d)) + ' days ago, mark it paid') + '</small>' : '') + '</div>' +
          '<div style="margin:10px 0 4px" class="row"><small style="flex:1">Paid AED ' + fmt(paid) + ' of ' + fmt(tot) + '</small><small><b>' + Math.round(tot ? paid / tot * 100 : 0) + '%</b></small></div><div class="bar"><i style="width:' + (tot ? paid / tot * 100 : 0) + '%"></i></div>' +
          '<div class="lbl" style="margin-top:12px">📋 My payment plan · tick when paid</div>' + R.map(function (r, i) { return '<div class="pp' + (r.paid ? ' paid' : '') + '"><input type="checkbox" data-pd="' + r.d + '|' + i + '"' + (r.paid ? ' checked' : '') + ' style="width:20px;height:20px"><span><b>' + esc(r.n) + '</b><br><small style="color:#9FB2CF">' + nice(r.d) + ' · ' + r.pct + '%</small></span><b>AED ' + fmt(r.v) + '</b></div>' }).join('') +
          '<label class="row" style="gap:8px;font-size:13px;margin-top:10px"><input type="checkbox" id="ppem"' + (pp.em === 0 ? '' : ' checked') + '> 📧 Also email me 2 weeks before each payment</label>' +
          '<button class="btn full" id="ppcal" style="margin-top:8px">📅 Put the payment dates in my Calendar</button><button class="btn ghost full sm" id="ppredo" style="margin-top:6px">✏️ Change the plan</button>';
      }
      if (!R.length || pp.edit) {
        h += '<p class="sub">Add your payment plan once. The app reminds you 2 weeks before every payment, in your Calendar and by email.</p>' +
          (img ? '<img class="ppimg" id="ppimg" src="' + img + '" alt="My payment plan"><div class="row" style="gap:6px;margin:6px 0"><label class="btn ghost sm" style="flex:1;text-align:center">🔄 New photo<input type="file" id="ppf" accept="image/*" hidden></label><button class="btn ghost sm" id="ppfx" style="flex:none">🗑️</button></div>'
            : '<label class="btn ghost full" style="text-align:center;margin:4px 0">📷 Add a photo or screenshot of the payment plan<input type="file" id="ppf" accept="image/*" hidden></label>') +
          '<p class="sub" style="font-size:11.5px">The photo stays on this phone. Copy the numbers from it below.</p>' +
          '<div class="grid2"><div><label class="lbl">Price (AED)</label><input class="in" id="b_p" type="number" value="' + (price || '') + '"></div><div><label class="lbl">Booking date</label><input class="in" id="b_s" type="date" value="' + esc(pp.b && pp.b.start || td()) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">Booking / down payment %</label><input class="in" id="b_b" type="number" value="' + (pp.b ? pp.b.book : 20) + '"></div><div><label class="lbl">Months until handover</label><input class="in" id="b_d" type="number" value="' + (pp.b ? pp.b.dur : 36) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">During construction: % each time</label><input class="in" id="b_e" type="number" value="' + (pp.b ? pp.b.each : 10) + '"></div><div><label class="lbl">Every how many months</label><input class="in" id="b_v" type="number" value="' + (pp.b ? pp.b.every : 6) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">On handover %</label><input class="in" id="b_h" type="number" value="' + (pp.b ? pp.b.ho : 30) + '"></div><div><label class="lbl">After handover % (0 if none)</label><input class="in" id="b_o" type="number" value="' + (pp.b ? pp.b.post : 0) + '"></div></div>' +
          '<div><label class="lbl">…paid monthly over how many months after handover</label><input class="in" id="b_m" type="number" value="' + (pp.b ? pp.b.pm : 0) + '"></div>' +
          '<button class="btn full" id="ppmake" style="margin-top:10px">✨ Make my payment schedule</button><p class="sub" id="ppmsg" style="text-align:center"></p><p class="sub" style="font-size:11.5px">You can change any date or amount after: tick the ones already paid.</p>';
      }
      return h;
    }
    function buildHTML() {
      if (!DATA) return '<p class="sub">Loading DLD data…</p>';
      var r = a.pj ? proj(DATA, a.pj) : null, h = '';
      if (!r) {
        var L = search(DATA, a.jq || a.n);
        h += '<p class="sub">Which DLD project is it? Pick it once and the app follows its construction for you.</p><div class="row" style="gap:6px"><input class="in" id="pjq" value="' + esc(a.jq || a.n) + '" style="flex:1"><button class="btn sm" id="pjs" style="flex:none">🔎</button></div>' +
          (L.length ? L.map(function (x) { return '<button class="btn ghost full sm" data-pk="' + x[0] + '" style="margin-top:6px;text-align:left;justify-content:flex-start">🏢 ' + esc(x[1]) + '<br><small style="color:#9FB2CF">' + esc(x[3] || x[13] || '') + ' · ' + esc(x[7] || '') + ' · ' + esc(x[4]) + '</small></button>' }).join('') : '<p class="sub">No match yet. Try the building name only, e.g. "Binghatti Amberhall".</p>');
        return h;
      }
      var pct = +r[5] || 0, st = r[4], end = r[6], late = end && end < td() && st !== 'Finished';
      h += '<div class="stat" style="text-align:left"><b style="font-size:16px;display:block">' + esc(r[1]) + '</b><small style="color:#9FB2CF">' + esc(r[7] || '') + ' · ' + esc(r[3] || r[13] || '') + '</small>' +
        '<div class="row" style="margin:12px 0 4px"><small style="flex:1">Construction completed</small><b style="color:#ffd23f;font-size:20px">' + pct + '%</b></div><div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div style="margin-top:10px;font-size:13.5px;line-height:1.7">Status: <span style="font-weight:800">' + esc(st) + '</span><br>Handover (DLD date): <span style="font-weight:800;color:' + (late ? '#ff9f43' : '#3ce6d2') + '">' + (end ? nice(end) : 'not set') + '</span>' + (r[12] ? '<br>' + fmt(r[12]) + ' units in the project' : '') + '</div>' +
        (late ? '<p class="sub" style="color:#ff9f43">⚠️ The DLD completion date has passed. Ask the developer for the new handover date; Sam can help you check.</p>' : end && st !== 'Finished' ? '<p class="sub">⏳ About ' + Math.max(0, Math.round(days(end) / 30)) + ' months to the DLD completion date.</p>' : '') + '</div>';
      var stages = [[0, '📝 Booked & registered'], [10, '🧱 Foundations'], [40, '🏢 Structure going up'], [75, '🪟 Facade & finishing'], [95, '🔑 Snagging & handover'], [100, '🎉 Completed']];
      h += '<div class="lbl" style="margin-top:12px">🗺️ From entry to handover</div>' + stages.map(function (s, i) { var done = pct >= s[0] && (i < stages.length - 1 ? true : pct >= 100), cur = pct >= s[0] && (i === stages.length - 1 || pct < stages[i + 1][0]); return '<div class="row" style="gap:8px;padding:5px 0;opacity:' + (done ? 1 : .5) + '"><span style="width:22px">' + (cur ? '👉' : done ? '✅' : '⬜') + '</span><span style="flex:1">' + s[1] + '</span></div>' }).join('') +
        '<button class="btn ghost full sm" id="pjx" style="margin-top:8px">Not this project? Change it</button>';
      return h;
    }
    function mktHTML() {
      if (!DATA) return '<p class="sub">Loading DLD data…</p>';
      var r = a.pj ? proj(DATA, a.pj) : null;
      if (!r) return '<p class="sub">First pick the project in 🏗️ Construction, then the market snapshot appears here.</p>';
      var com = r[3] || '', Q = quarters(DATA.cm[com]).slice(-8), q = (a.est && a.est.q) || {}, br = q.br != null ? +q.br : null, sz = +(q.sz || (a.est && a.est.sz) || 0), buyPsf = sz && a.op ? a.op / sz : 0, h = '';
      h += '<div class="stat" style="text-align:left"><b style="font-size:15px;display:block">🏢 ' + esc(r[1]) + '</b>' + (r[8] ? '<div class="row" style="margin-top:6px"><small style="flex:1">Building, last 12 months</small><b>AED ' + fmt(r[8]) + '/sq ft</b></div><small style="color:#9FB2CF">' + fmt(r[9]) + ' sales registered with DLD</small>' : '<small style="color:#9FB2CF">Not enough recent sales in the building yet.</small>') +
        (buyPsf ? '<div class="row" style="margin-top:6px"><small style="flex:1">What you paid</small><b>AED ' + fmt(buyPsf) + '/sq ft</b></div>' + (r[8] ? '<div class="row"><small style="flex:1">Difference</small><b style="color:' + (r[8] >= buyPsf ? '#3ce6d2' : '#ff9f43') + '">' + (r[8] >= buyPsf ? '▲ +' : '▼ ') + ((r[8] - buyPsf) / buyPsf * 100).toFixed(1) + '%</b></div>' : '') : '') + '</div>';
      if (Q.length) {
        h += '<div class="lbl" style="margin-top:12px">📈 ' + esc(com) + ' · price per sq ft by quarter</div><table class="qt">' + Q.slice().reverse().map(function (x, i, arr) { var prev = arr[i + 1], ch = prev ? (x.psf - prev.psf) / prev.psf * 100 : null; return '<tr><td>' + x.q + (i === 0 && x.q === (td().slice(0, 4) + ' Q' + (Math.floor((+td().slice(5, 7) - 1) / 3) + 1)) ? ' <small style="color:#9FB2CF">so far</small>' : '') + '</td><td>AED ' + fmt(x.psf) + '</td><td style="color:' + (ch == null ? '#9FB2CF' : ch >= 0 ? '#3ce6d2' : '#ff9f43') + '">' + (ch == null ? '' : (ch >= 0 ? '▲ +' : '▼ ') + ch.toFixed(1) + '%') + '</td><td><small style="color:#9FB2CF">' + fmt(x.n) + ' sales</small></td></tr>' }).join('') + '</table>';
        var y = DATA.yoy[com], g = DATA.g3[com];
        h += '<div class="grid2" style="margin-top:8px">' + (y ? '<div class="stat"><small>Last 12 months</small><b style="color:' + (y[1] >= 0 ? '#3ce6d2' : '#ff9f43') + '">' + (y[1] >= 0 ? '+' : '') + y[1] + '%</b></div>' : '') + (g ? '<div class="stat"><small>Last 3 years</small><b style="color:' + (g[0] >= 0 ? '#3ce6d2' : '#ff9f43') + '">' + (g[0] >= 0 ? '+' : '') + g[0] + '%</b></div>' : '') + '</div>';
      }
      var R = DATA.rent[com];
      if (R) {
        var row = br != null && R[BEDK[Math.min(5, br)]] || R.all;
        h += '<div class="lbl" style="margin-top:12px">🔑 Rents in ' + esc(com) + ' (Ejari, yearly)</div><div class="grid2"><div class="stat"><small>' + (br != null && R[BEDK[Math.min(5, br)]] ? BEDK[Math.min(5, br)] : 'All units') + ' median rent</small><b>AED ' + fmt(row[0]) + '</b></div><div class="stat"><small>Gross yield</small><b style="color:#3ce6d2">' + (row[2] != null ? row[2] + '%' : '–') + '</b></div></div>';
        var hist = Object.keys(DATA.rh).sort().map(function (k2) { var x = DATA.rh[k2][com]; return x ? [k2, x[0]] : null }).filter(Boolean).slice(-8);
        h += hist.length >= 2 ? '<div class="lbl" style="margin-top:10px">Rent by quarter</div><table class="qt">' + hist.slice().reverse().map(function (x, i, arr) { var p2 = arr[i + 1], ch = p2 ? (x[1] - p2[1]) / p2[1] * 100 : null; return '<tr><td>' + x[0] + '</td><td>AED ' + fmt(x[1]) + '</td><td style="color:' + (ch == null ? '#9FB2CF' : ch >= 0 ? '#3ce6d2' : '#ff9f43') + '">' + (ch == null ? '' : (ch >= 0 ? '▲ +' : '▼ ') + ch.toFixed(1) + '%') + '</td></tr>' }).join('') + '</table>'
          : '<p class="sub" style="font-size:12px">📊 Rent by quarter: the app started recording Ejari rents for every area in Q4 2026, so the rent trend fills in quarter by quarter from here.</p>';
      }
      return h;
    }
    function bind() {
      [].forEach.call(body.querySelectorAll('[data-ot]'), function (b) { b.onclick = function () { T = a.jt = b.getAttribute('data-ot'); save(); draw() } });
      var nx = body.querySelector('#onext'); if (nx) nx.onclick = function () { m.remove(); if (window.ONB && ONB.propNeeds) ONB.propNeeds(D, 'My next property with Sam', function () {}) };
      // payments
      var f = body.querySelector('#ppf'); if (f) f.onchange = function () { var fl = f.files && f.files[0]; if (!fl) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var W = Math.min(1100, im.width), c = document.createElement('canvas'); c.width = W; c.height = Math.round(im.height * W / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); try { localStorage.setItem('pl_ppimg_' + aid(a), c.toDataURL('image/jpeg', .72)) } catch (e) { alert('That photo is too big to keep on this phone.') } save(); draw() }; im.src = rd.result }; rd.readAsDataURL(fl) };
      var fx = body.querySelector('#ppfx'); if (fx) fx.onclick = function () { try { localStorage.removeItem('pl_ppimg_' + aid(a)) } catch (e) {} draw() };
      var pim = body.querySelector('#ppimg'); if (pim) pim.onclick = function () { pim.classList.toggle('big') };
      var mk = body.querySelector('#ppmake'); if (mk) mk.onclick = function () {
        var v = function (id) { return body.querySelector(id).value }, o = { price: +v('#b_p'), start: v('#b_s') || td(), book: +v('#b_b'), dur: +v('#b_d'), each: +v('#b_e'), every: +v('#b_v'), ho: +v('#b_h'), post: +v('#b_o'), pm: +v('#b_m') };
        if (!o.price) { body.querySelector('#ppmsg').textContent = 'Add the price.'; return }
        var sum = o.book + o.ho + o.post; if (sum > 100) { body.querySelector('#ppmsg').textContent = 'Booking + handover + after handover is more than 100%.'; return }
        pp.price = o.price; pp.b = o; pp.rows = build(o); delete pp.edit; remind(D, a); save(); if (window.FX && FX.toast) FX.toast('📅 Payment dates in your Calendar'); draw() };
      var rd2 = body.querySelector('#ppredo'); if (rd2) rd2.onclick = function () { pp.edit = 1; draw() };
      [].forEach.call(body.querySelectorAll('[data-pd]'), function (c) { c.onchange = function () { var d = c.getAttribute('data-pd').split('|')[0]; rowsOf(a).forEach(function (r) { if (r.d === d) r.paid = c.checked ? 1 : 0 }); remind(D, a); save(); draw() } });
      var em = body.querySelector('#ppem'); if (em) em.onchange = function () { pp.em = em.checked ? 1 : 0; remind(D, a); save() };
      var pc = body.querySelector('#ppcal'); if (pc) pc.onclick = function () { var n = remind(D, a); save(); if (window.FX && FX.toast) FX.toast('📅 ' + n + ' payment date' + (n === 1 ? '' : 's') + ' added · reminder 2 weeks before each') };
      // construction
      var s = body.querySelector('#pjs'); if (s) s.onclick = function () { a.jq = body.querySelector('#pjq').value.trim(); draw() };
      [].forEach.call(body.querySelectorAll('[data-pk]'), function (b) { b.onclick = function () { a.pj = b.getAttribute('data-pk'); delete a.pjNo; delete a.pjAuto; save(); draw() } });
      var px = body.querySelector('#pjx'); if (px) px.onclick = function () { delete a.pj; a.pjNo = 1; save(); draw() };
    }
    draw(); data(function () { draw() });
  }
  // a line on the Portfolio row: construction % and handover, matched to the DLD project automatically when the name is clear
  function badge(D, a, el, k) {
    data(function (D0) {
      var r = a.pj ? proj(D0, a.pj) : null;
      if (!r && !a.pjNo) { var L = search(D0, a.n); if (L[0] && norm(L[0][1]) && search(D0, a.n).length && norm(a.n).indexOf(norm(L[0][1])) >= 0) { r = L[0]; a.pj = String(r[0]); a.pjAuto = 1; if (k && k.save) k.save() } }
      if (!r) { el.innerHTML = '<span style="color:#9FB2CF">🏗️ Link the DLD project for construction updates</span>'; return }
      var pct = +r[5] || 0, done = r[4] === 'Finished' || pct >= 100, late = r[6] && r[6] < td() && !done;
      el.innerHTML = done ? '<span style="color:#3ce6d2">✅ Completed (DLD)</span>' : '<span style="color:#ffd23f">🏗️ ' + pct + '% built</span>' + (r[6] ? ' · <span style="color:' + (late ? '#ff9f43' : '#9FB2CF') + '">handover ' + (late ? 'was due ' : '') + new Date(r[6] + 'T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) + '</span>' : '');
      var nx = rowsOf(a).filter(function (x) { return !x.paid })[0]; if (nx) el.innerHTML += ' · <span style="color:' + (days(nx.d) <= 14 ? '#ff9f43' : '#9FB2CF') + '">next payment ' + nice(nx.d) + '</span>';
    });
  }
  window.OWN = { open: open, badge: badge };
})();
