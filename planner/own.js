// My property journey (Sam, 10 Dec 2026): after a property is bought, follow it from booking to handover.
// Payment plan with reminders (Calendar + email 2 weeks before), DLD construction progress, and a market snapshot of the
// building and its community (quarterly price per sq ft, rents and yield) from Dubai Land Department open data (CC BY 4.0).
// Opened from Portfolio: each real-estate asset has "🏗️ Journey & payments". window.OWN.open(D, asset, k)
(function () {
  // 📑 Oqood: the DLD pre-registration of an off-plan sale, done after the SPA (Sam, 11 Dec 2026)
  function oqHTML(a) {
    if (a.kind !== 'off') return '';
    var d = a.bought ? Math.max(0, Math.round((Date.now() - new Date(a.bought)) / 864e5)) : null, wa = (window.PLCO && PLCO.wa) || '971528728248';
    if (a.oq) return '<div class="stat" style="text-align:left;border:1px solid #3ce6d2"><b>📑 Oqood registered ✅</b><small style="color:#9FB2CF">' + (a.oqn ? 'Oqood / DLD no. <b style="color:#F3C448">' + esc(a.oqn) + '</b> · sent by ' + esc(ADV()) + ' on ' + a.oq : 'Marked on ' + a.oq) + '. Keep the Oqood certificate in 📁 Papers.</small><small style="display:block;color:#D5DDEA;margin-top:4px">Get it in the official <b>Dubai REST</b> app (log in with UAE PASS): <a href="https://apps.apple.com/ae/app/dubai-rest/id1437805105" target="_blank" rel="noopener" style="color:#3ce6d2">iPhone</a> · <a href="https://play.google.com/store/apps/details?id=ae.gov.dubailand.selfregistration" target="_blank" rel="noopener" style="color:#3ce6d2">Android</a>. Not there? The developer will send you a copy.</small> <a href="#" data-oqu="1" style="color:#9FB2CF;font-size:12px">Undo</a></div>';
    return '<div class="stat" style="text-align:left;border:1px solid #ffd23f"><b style="font-size:16px">📑 Oqood registration</b><small style="color:#D5DDEA">After the SPA, your sale is registered with Dubai Land Department in Oqood (the off-plan pre-title in your name). ' + (d != null ? 'Your SPA date was <span style="font-weight:800;color:#ffd23f">' + d + ' days ago</span>. ' : '') + 'Check with the developer that it is done and that you have the Oqood certificate.</small>' +
      '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-oqy="1">✅ My Oqood is registered</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('Hi ' + ADV() + ', can you help me with the Oqood registration for ' + (a.n || 'my property') + (a.unit ? ' unit ' + a.unit : '') + '?') + '">💬 Ask ' + esc(ADV()) + ' to help</a></div></div>';
  }
  function ADV() { return (window.PLCO && PLCO.short) || 'Sam' }   // the buyer's advisor: Sam, or the company that invited them
  // live value, construction %, rents and the landlord tools are for the advisor's buyers: unlocked with a code from Sam (Sam, 11 Dec 2026)
  function PP() { return !!window.PLPP }
  // Landlord Hub (Sam, 12 Dec 2026): loaded only when a property screen needs it
  var LHQ = null; function lh(cb) { if (window.LH && window.LHE && window.LHA) return cb(); if (LHQ) return LHQ.push(cb); LHQ = [cb]; var n = 0, ld = function (src) { var s = document.createElement('script'); s.src = src; s.onload = function () { if (++n === 3) { var q = LHQ; LHQ = null; q.forEach(function (f) { try { f() } catch (e) { console.error(e) } }) } }; document.head.appendChild(s) }; ld('/planner/landlord-engine.js?v=4'); ld('/planner/landlord.js?v=9'); ld('/planner/landlord-app.js?v=11') }
  function lockHTML(what) {
    var wa = (window.PLCO && PLCO.wa) || window.PLWA || '971528728248';
    return '<div class="stat" style="text-align:left;padding:16px;margin-top:10px;border:1px solid #ffd23f"><b style="font-size:16px;display:block">🔒 ' + esc(what || 'For ' + ADV() + "'s buyers") + '</b>' +
      '<p class="sub" style="margin:6px 0 8px">When you buy through ' + ADV() + ', your app unlocks: the live value of your unit from Dubai Land Department sales, construction % and handover updates, rents and yield in your building, and the landlord tools (tenant, cheques, renewal).</p>' +
      '<label class="lbl" for="ppcode">Bought with ' + ADV() + '? Enter your code</label><input class="in" id="ppcode" placeholder="e.g. SAM-7K2Q-94XD" autocomplete="off" style="text-transform:uppercase">' +
      '<button class="btn full" id="ppgo" style="margin-top:8px">🔓 Unlock</button><p class="sub" id="ppmsg" style="text-align:center"></p>' +
      '<a class="btn ghost full sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('Hi ' + ADV() + ', I bought through you. Please send my code to unlock My properties in the Planner.') + '">💬 Ask ' + ADV() + ' for my code</a>' +
      '<a class="btn ghost full sm" style="margin-top:6px" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('Hi ' + ADV() + ', I am looking to buy in Dubai. Can we talk?') + '">🏠 I want to buy with ' + ADV() + '</a></div>';
  }
  function lockBind(box, done) {
    var b = box.querySelector('#ppgo'); if (!b) return;
    b.onclick = function () {
      var c = String(box.querySelector('#ppcode').value || '').trim().toUpperCase(), msg = box.querySelector('#ppmsg'); if (c.length < 6) { msg.textContent = 'Type the code ' + ADV() + ' sent you.'; return }
      var me = window.PLAPI ? PLAPI.me() : {}; if (!me || !me.t) { msg.textContent = 'Please sign in first.'; return }
      msg.textContent = 'Checking…'; b.disabled = true;
      fetch('/api/pl/pp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: me.t, em: me.em || '', act: 'redeem', code: c }) }).then(function (r) { return r.json() }).catch(function () { return null }).then(function (j) {
        b.disabled = false;
        if (j && j.ok && j.on) { window.PLPP = true; try { localStorage.setItem('pl_pp', '1') } catch (e) {} if (window.FX && FX.win) FX.win('Unlocked 🔓', 'Welcome, buyer. Everything is on.'); done && done() }
        else msg.textContent = j && j.err === 'used' ? 'This code was already used by another account.' : j && j.err === 'code' ? 'That code is not right. Check it, or ask ' + ADV() + '.' : 'No connection. Try again.';
      });
    };
  }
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
    Promise.all([J('/checklist/data/dd_projects.json'), J('/checklist/data/market_stats.json'), J('/checklist/data/insights.json'), J('/checklist/data/rent_hist.json'), J('/checklist/data/service_charges.json')]).then(function (j) {
      DATA = { pj: (j[0] && j[0].p) || [], thru: (j[0] && j[0].through) || '', cm: (j[1] && j[1].cm) || {}, mthru: (j[1] && j[1].data_through) || '', rent: (j[2] && j[2].r) || {}, yoy: (j[2] && j[2].y) || {}, g3: (j[2] && j[2].g) || {}, rh: (j[3] && j[3].q) || {}, sc: j[4] || { villa: 5, apt: { _default: 15 } } };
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
  function comOf(a) { var r = DATA && a.pj ? proj(DATA, a.pj) : null; return r ? (r[3] || '') : '' }
  function szOf(a) { return +((a.est && (a.est.sz || (a.est.q && a.est.q.sz))) || 0) }
  // yearly service charge: the owner's own figure, else an estimate from RERA Mollak index ranges (AED per sq ft)
  function scOf(a) { if (+a.sc) return { v: +a.sc, est: 0 }; var sz = szOf(a); if (!sz || !DATA) return null; var S = DATA.sc, rate = /villa|townhouse/i.test(a.ptype || '') ? +S.villa : +((S.apt || {})[comOf(a)] || (S.apt || {})._default || 15); return { v: Math.round(rate * sz), est: 1, rate: rate } }
  // RERA rent increase cap at renewal (Decree 43 of 2013): how far the rent is below the area's average decides the most it can rise
  function rentCap(a) {
    if (!a.rent || !(+a.rent.a) || !DATA) return null; var R = DATA.rent[comOf(a)]; if (!R) return null; var br = a.est && a.est.q && a.est.q.br != null ? +a.est.q.br : null, row = br != null && R[BEDK[Math.min(5, br)]] || R.all; if (!row || !row[0]) return null;
    var mk = row[0], below = (mk - a.rent.a) / mk * 100, pct = below <= 10 ? 0 : below <= 20 ? 5 : below <= 30 ? 10 : below <= 40 ? 15 : 20;
    return { mk: mk, below: below, pct: pct, max: Math.round(a.rent.a * pct / 100) } }
  // a photo or PDF of the property papers, kept on this phone only (IndexedDB)
  var DB = null;
  function idb(cb) { if (DB) return cb(DB); try { var rq = indexedDB.open('pl_docs', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('d', { keyPath: 'id' }) }; rq.onsuccess = function () { DB = rq.result; cb(DB) }; rq.onerror = function () { cb(null) } } catch (e) { cb(null) } }
  function docs(uid, cb) { idb(function (db) { if (!db) return cb([]); var o = [], tx = db.transaction('d').objectStore('d').openCursor(); tx.onsuccess = function (e) { var c = e.target.result; if (c) { if (c.value.a === uid) o.push(c.value); c.continue() } else cb(o.sort(function (x, y) { return x.at < y.at ? 1 : -1 })) } }) }
  var DOCT = ['📄 SPA (sale agreement)', '📑 Oqood / pre-title', '🏷️ Title deed', '🧾 Payment receipts', '🔑 Handover & snagging', '📝 Ejari / tenancy', '🏦 Mortgage papers', '📎 Other'];

  // ---------- read a payment-plan photo on the phone (Tesseract, free, nothing uploaded) ----------
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function yr(y) { y = +String(y).replace(/'/, ''); return y < 100 ? 2000 + y : y }
  var US = 0;   // set per photo: 12/18/2025 style (month first) when any date has a day over 12 in second place
  function pdate(s) {   // a date in a line: 15/06/2027, 12/18/2025, 2027-06-15, Jun 2027, Q2 2029
    var m = s.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/); if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    m = s.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2})\b/); if (m) { var a1 = +m[1], b1 = +m[2], us = a1 > 12 ? 0 : b1 > 12 ? 1 : US, dd = us ? b1 : a1, mm = us ? a1 : b1; if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) return m[3] + '-' + ('0' + mm).slice(-2) + '-' + ('0' + dd).slice(-2) }
    m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s,\-\/]*('?\d{2}|20\d{2})\b/i); if (m && yr(m[2]) > 2015 && yr(m[2]) < 2045) return yr(m[2]) + '-' + ('0' + MON[m[1].toLowerCase()]).slice(-2) + '-15';
    m = s.match(/\bq\s*([1-4])[\s,\-\/]*('?\d{2}|20\d{2})\b/i); if (m && yr(m[2]) > 2015 && yr(m[2]) < 2045) return yr(m[2]) + '-' + ('0' + m[1] * 3).slice(-2) + '-28';
    return '' }
  function mdiff(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) }
  function addD(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10) }
  function readPlan(txt, start) {
    US = /\b(0?[1-9]|1[0-2])[\/.\-](1[3-9]|2\d|3[01])[\/.\-]20\d{2}\b/.test(txt) ? 1 : 0;
    txt.split(/\n/).some(function (l) { var s0 = l.toLowerCase(), d0 = pdate(l); if (d0 && (/within\s*0\s*days?|on booking|booking|down ?pay|reserv|on sign/.test(s0))) { start = d0; return true } });   // the purchase date printed on the plan
    var PRC = {}, L = txt.split(/\n/).map(function (x) { return x.replace(/\s+/g, ' ').trim() }).filter(Boolean), o = { start: start, book: 0, ho: 0, post: 0, pm: 0, each: 0, every: 0, dur: 0, price: 0 }, cons = [], rows = [], hoD = '', total = 0;
    var pm = txt.match(/(?:purchase|selling|sale|total|unit|property)\s*(?:price|value|amount)[^\d\n]{0,20}(\d{1,3}(?:[,.\s]\d{3}){1,3})/i) || txt.match(/(?:aed|price|value)[^\d\n]{0,20}(\d{1,3}(?:[,.\s]\d{3}){1,3})/i); if (pm) o.price = +pm[1].replace(/[,.\s]/g, '');
    if (!o.price) (txt.match(/\d{1,3}(?:,\d{3}){2,3}/g) || []).forEach(function (n) { n = +n.replace(/,/g, ''); if (n > o.price && n >= 150000) o.price = n });
    L.forEach(function (l) {
      l = l.replace(/(\b\d{1,2}):(\d{1,2}\b)(?!\s*(?:am|pm))/gi, '$1.$2').replace(/\b[IlS1-9]?\d?(?:st|nd|rd|th)\b/g, function (w) { return /^[IlS]/.test(w) ? ' ' : w });   // OCR: "5:5" → 5.5; "Ist"/"Sth" ordinals
      var P = []; l.replace(/(\d{1,3}(?:\.\d{1,2})?)\s*%/g, function (_, p) { P.push(+p) });
      if (!P.length) { var lx = l.replace(/\b\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/g, ' '); lx.replace(/(^|[^\d,.])(\d{1,3}\.\d{1,2})(?![\d,])/g, function (_, a0, p) { if (+p <= 100) P.push(+p) }) }   // "20.00" in a % column
      if (!P.length && /deposit|instal+ment|payment|completion|handover|booking/i.test(l) && /aed|\d{1,3}(?:,\d{3})+/i.test(l)) { var lz = l.replace(/\b\d+(?:st|nd|rd|th)\b/gi, ' ').replace(/\b\d{1,3}\s*month\(?s?\)?/gi, ' ').replace(/(?:aed\s*)?\d{1,3}(?:,\d{3})+(?:\.\d+)?/gi, ' ').replace(/\b\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/g, ' '); var mz = lz.match(/(?:^|\s)(\d{1,3}(?:\.\d{1,2})?)(?=\s|$)/); if (mz && +mz[1] > 0 && +mz[1] <= 100) P.push(+mz[1]) }   // Damac-style: a % column without the % sign (Sam, 22 Dec 2026)
      if (!P.length || P[0] > 100 || !P[0]) return;
      var amt0 = (l.match(/\d{1,3}(?:,\d{3})+(?:\.\d{2})?/g) || []).pop(); if (amt0) { var pr0 = Math.round(+amt0.replace(/\.\d{2}$/, '').replace(/,/g, '') * 100 / P[0] / 100) * 100; if (pr0 > 100000) PRC[pr0] = (PRC[pr0] || 0) + +amt0.replace(/\.\d{2}$/, '').replace(/,/g, '') }   /* weighted by amount: big rows round less */
      var s = l.toLowerCase(), p = P[0], dn = (s.match(/within\s*(\d{1,4})\s*days?/) || s.match(/(\d{1,4})\s*days?\s*(?:from|after)/) || [])[1], mn = (s.match(/(?:within|after)\s*(\d{1,3})\s*month/) || [])[1], d = pdate(l) || (dn != null && start ? addD(start, +dn) : mn != null && start ? addM(start, +mn) : /\bimmediate/.test(s) && start ? start : ''), mo = (s.match(/(\d{1,3})\s*(?:months?|mths?|mos?)\b/) || [])[1];
      var ev = /\bmonthly|every month|per month|each month/.test(s) ? 1 : /quarter/.test(s) ? 3 : /half[- ]?year|bi[- ]?annual|semi[- ]?annual|6[- ]?monthly/.test(s) ? 6 : /every\s*(\d+)\s*month/.test(s) ? +s.match(/every\s*(\d+)\s*month/)[1] : 0;
      var kind = /post[- ]?(hand|compl)|after (hand|compl)|post[- ]?possession/.test(s) ? 'post' : (/book|down ?pay|reserv|deposit|on sign|signing|registration|1st payment|first payment|\bdp\b|\bimmediate/.test(s) || dn === '0' || /(sale|purchase|spa) date/.test(s) && dn == null && mn == null) && !/construction/.test(s) ? 'book' : /hand ?over|complet|possession|\bkeys?\b|ready/.test(s) ? 'ho' : 'cons';
      total += p;
      if (kind === 'book') { o.book += p; rows.push({ k: kind, n: 'Booking / down payment', pct: p, d: d || start }) }
      else if (kind === 'ho') { o.ho += p; hoD = d || hoD; rows.push({ k: kind, n: 'On handover', pct: p, d: d }) }
      else if (kind === 'post') { o.post += p; o.pm = +(mo || 0) || (ev === 1 ? 0 : o.pm); rows.push({ k: kind, n: 'Post-handover', pct: p, d: d }) }
      else { cons.push({ p: p, d: d, ev: ev, sub: P[1], mo: +mo || 0, l: l }); rows.push({ k: kind, n: 'Instalment', pct: p, d: d }) } });
    if (cons.length === 1 && cons[0].sub && cons[0].sub < cons[0].p) { o.each = cons[0].sub; o.every = cons[0].ev || 1 }   // "50% during construction, 1% monthly"
    else if (cons.length) {
      var cnt = {}; cons.forEach(function (c) { cnt[c.p] = (cnt[c.p] || 0) + 1 }); o.each = +Object.keys(cnt).sort(function (x, y) { return cnt[y] - cnt[x] })[0];
      var ds = cons.map(function (c) { return c.d }).filter(Boolean), gaps = []; for (var i = 1; i < ds.length; i++) gaps.push(mdiff(ds[i - 1], ds[i]));
      o.every = cons[0].ev || (gaps.length ? gaps.sort(function (x, y) { return x - y })[gaps.length >> 1] : 0) || (cons.length === 1 && cons[0].mo) || 6 }
    o.hoD = hoD; if (hoD) o.dur = Math.max(1, mdiff(start, hoD));
    else if (cons.length && o.every) o.dur = (cons.length === 1 && cons[0].sub ? Math.round(cons[0].p / cons[0].sub) : cons.length) * o.every + o.every;
    if (o.post && !o.pm) { var pr = rows.filter(function (r) { return r.k === 'post' }).length; o.pm = pr > 1 ? pr : 12 }
    // every line had its own date and it adds up: keep the exact rows too
    if (Math.abs(total - 104) < 0.6 && rows[0] && rows[0].k === 'book' && rows[0].pct > 4) { rows[0].pct = Math.round((rows[0].pct - 4) * 100) / 100; rows[0].n = 'Booking / deposit (+ 4% DLD paid with it)'; o.book = Math.max(0, o.book - 4); total -= 4; o.dldIn = 1 }   // Damac-style: the 4% DLD fee is inside the deposit line
    rows.forEach(function (r, i) { if (!r.d && r.k === 'ho') { var lastD = rows.slice(0, i).map(function (z) { return z.d }).filter(Boolean).pop(); r.d = hoD || (lastD ? addM(lastD, 12) : ''); r.est = !hoD } });   // "On completion" with no date: a year after the last payment until the real date is known
    var exact = rows.length >= 2 && Math.abs(total - 100) < 0.6 && rows.every(function (r) { return r.d }) ? rows.map(function (r, i) { return { d: r.d, pct: r.pct, n: r.k === 'cons' ? 'Instalment ' + rows.slice(0, i + 1).filter(function (x) { return x.k === 'cons' }).length : r.n + (r.est ? ' (date estimated: update it)' : '') } }) : null;
    // the price from the plan's own rows (amount ÷ %): more reliable than the biggest number on the page (Sam, 21 Dec 2026)
    var pc = {}; String(txt).split(/\n/).forEach(function (l) { var m = l.match(/(\d{1,3}(?:\.\d{1,2})?)\s*%/), n = l.match(/\d{1,3}(?:[,.]\d{3}){1,3}(?:\.\d{2})?/g); if (!m || !n || !+m[1]) return; var v = +n[n.length - 1].replace(/\.\d{2}$/, '').replace(/[,.]/g, ''), pr = Math.round(v * 100 / +m[1] / 100) * 100; if (pr > 100000) pc[pr] = (pc[pr] || 0) + 1 });
    if (Object.keys(PRC).length) pc = PRC;
    var best = Object.keys(pc).sort(function (a2, b2) { return pc[b2] - pc[a2] })[0]; if (best && (pc === PRC || pc[best] >= 2)) o.price = +best;
    return { o: o, exact: exact, total: Math.round(total * 100) / 100, found: rows.length }
  }
  function ocr(src, msg, cb, psm) {   // src: a data URL or canvas
    var go = function () {
      var B = location.origin + '/planner/ocr/';
      Tesseract.createWorker('eng', 1, { workerPath: B + 'worker.min.js', corePath: B, langPath: location.origin + '/planner/ocr', logger: function (m) { if (m && m.status) msg(m.status === 'recognizing text' ? '🔎 Reading your photo… ' + Math.round((m.progress || 0) * 100) + '%' : '⏳ Getting the reader ready (first time only)…') } })
        .then(function (w) { return (psm ? w.setParameters({ tessedit_pageseg_mode: psm }) : Promise.resolve()).then(function () { return w.recognize(src) }).then(function (r) { w.terminate(); cb(r.data.text || '') }) }).catch(function (e) { cb(null, e) }) };
    if (window.Tesseract) return go(); var s = document.createElement('script'); s.src = '/planner/ocr/tesseract.min.js'; s.onload = go; s.onerror = function () { cb(null, 'load') }; document.head.appendChild(s);
  }

  // ---------- payment plan ----------
  function rowsOf(a) { return ((a.pp && a.pp.rows) || []).slice().sort(function (x, y) { return x.d < y.d ? -1 : 1 }) }
  function build(o) {   // booking %, then X% every N months until handover, handover %, then post-handover monthly
    var P = +o.price || 0, R = [], d = o.start || td(), left = 100;
    var add = function (dt, pct, n) { if (pct <= 0) return; R.push({ d: dt, pct: Math.round(pct * 100) / 100, v: Math.round(P * pct / 100), n: n, paid: dt < td() && !R.length ? 1 : 0 }); left -= pct };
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
  function overdue(a) { return rowsOf(a).filter(function (r) { return !r.paid && r.d < td() }) }
  function remind(D, a, quiet) {   // calendar 2 weeks before + on the day; once late: the day after and every week until it is ticked paid (Sam, 10 Dec 2026)
    var id = aid(a), n = 0, nm = a.n, pre = ['pp' + id, 'rmd_pp' + id, 'od' + id];
    var before = (D.cal || []).length;
    D.cal = (D.cal || []).filter(function (e) { var x = e.id || ''; return !pre.some(function (p) { return x.indexOf(p) === 0 }) || e.done || e.date < td() });
    var removed = before - D.cal.length;
    rowsOf(a).forEach(function (r, i) { if (r.paid) return;
      if (r.d >= td()) {
        n += calAdd(D, 'pp' + id + '_' + i, r.d, '🏗️ ' + nm + ' · ' + r.n + ' · AED ' + fmt(r.v));
        var w = new Date(r.d + 'T12:00:00'); w.setDate(w.getDate() - 14); w = w.toISOString().slice(0, 10); if (w >= td()) n += calAdd(D, 'rmd_pp' + id + '_' + i, w, '⏰ In 2 weeks: ' + nm + ' · ' + r.n + ' · AED ' + fmt(r.v));
      } else {   // late: next 4 weekly nudges from the day after the due date
        if (!r.odAt) { var o1 = new Date(r.d + 'T12:00:00'); o1.setDate(o1.getDate() + 1); o1 = o1.toISOString().slice(0, 10); r.odAt = o1 < td() ? td() : o1 }   // first nudge: the day after it was due, or today if we only notice now
        var k = 0; for (var j = 0; k < 4 && j < 200; j++) { var od = new Date(r.odAt + 'T12:00:00'); od.setDate(od.getDate() + 7 * j); od = od.toISOString().slice(0, 10); if (od < td()) continue; k++;
          n += calAdd(D, 'od' + id + '_' + i + '_' + j, od, '⚠️ Overdue · ' + nm + ' · ' + r.n + ' · AED ' + fmt(r.v) + ' was due ' + nice(r.d) + '. Pay the developer, then tick it as paid') } } });
    if (quiet && n <= removed) return n;
    try { var me = window.PLAPI ? PLAPI.me() : {}; if (me && me.t && a.pp && a.pp.em !== 0) {
      var L = [];
      rowsOf(a).forEach(function (r) { if (r.paid) return;
        if (r.d >= td()) { var w = new Date(r.d + 'T12:00:00'); w.setDate(w.getDate() - 14); var day = w.toISOString().slice(0, 10);
          L.push({ id: r.d, day: day < td() ? td() : day, title: nm + ': ' + r.n + ' of AED ' + fmt(r.v) + ' due ' + nice(r.d), note: 'Your ' + r.n.toLowerCase() + ' for ' + nm + ' (AED ' + fmt(r.v) + ', ' + r.pct + '%) is due on ' + nice(r.d) + '. Keep the money ready and pay the developer before the date to avoid late fees.' }) }
        else for (var j = 0, k = 0; k < 4 && j < 200; j++) { var od = new Date((r.odAt || td()) + 'T12:00:00'); od.setDate(od.getDate() + 7 * j); od = od.toISOString().slice(0, 10); if (od < td()) continue; k++;
          L.push({ id: r.d + '_od' + j, day: od, title: 'Overdue: ' + nm + ' · ' + r.n + ' of AED ' + fmt(r.v) + ' was due ' + nice(r.d), note: 'Your ' + r.n.toLowerCase() + ' for ' + nm + ' (AED ' + fmt(r.v) + ') was due on ' + nice(r.d) + ' and is not marked as paid yet. Developers can charge late fees, so pay as soon as you can. Already paid? Open Wealth Path Planner › Portfolio › Properties and tick it as paid to stop these reminders.' }) } });
      fetch('/api/pl/rems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: me.t, em: me.em || '', kind: 'pp' + id, list: L }) }).catch(function () {});
    } } catch (e) {}
    return n;
  }

  // ---------- the sheet ----------
  function open(D, a, k) {
    var css = document.getElementById('owncss'); if (!css) { css = document.createElement('style'); css.id = 'owncss';
      css.textContent = '.own .bar{height:10px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}.own .bar i{display:block;height:100%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)}.own .qt{width:100%;border-collapse:collapse;font-size:13px}.own .qt td{padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.07)}.own .qt td:last-child{text-align:right}.own .pp{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)}.own .pp.paid{opacity:.55}.own .tabs3{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:8px 0 10px}@media(max-width:700px){.own .tabs3{grid-template-columns:repeat(4,1fr)}}.own .tabs3 button{padding:9px 4px}.own .ppimg{width:100%;max-height:240px;object-fit:contain;border-radius:12px;background:#000;cursor:zoom-in}.own .ppimg.big{max-height:none}';
      document.head.appendChild(css) }
    var m = document.createElement('div'); m.className = 'ob-wel own'; m.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.85);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
    m.innerHTML = '<div class="card" style="max-width:min(760px,100%);width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">🏗️ ' + esc(a.n) + '</div><button class="btn ghost sm" data-ox style="flex:none">✕ Close</button></div><div id="ob"></div></div>';
    document.body.appendChild(m); m.querySelector('[data-ox]').onclick = function () { m.remove(); if (k && k.go) k.go(window.PLTAB || 'port') };
    var body = m.querySelector('#ob'), T = a.jt || 'pay', save = function () { if (k && k.save) k.save() };
    var EX = window.EMX; if (EX && EX.guess(a)) save(); if (EX && !EX.ready()) EX.load(function () { if (document.body.contains(m)) draw() });   // 📍 every UAE emirate + 🏖️ holiday let (Sam, 17 Dec 2026)
    var draw = function () {
      var ND = EX && EX.nonDxb(a);
      var h = (EX ? EX.bar(a) : '') + '<div class="tabs3">' + [['pay', '💳 Pay'], ['build', '🏗️ Build'], ['ho', '✅ Handover'], ['ten', '🔑 Landlord'], ['str', '🏖️ Holiday let'], ['mkt', ND ? '📊 Value & area' : '📊 My building'], ['doc', '📁 Papers']].filter(function (x) { return x[0] !== 'str' || EX }).map(function (x) { return '<button class="btn ' + (T === x[0] ? '' : 'ghost ') + 'sm" data-ot="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div>' + (a.oq && T !== 'build' ? '<div style="margin:8px 0 4px;font-weight:800;color:#3ce6d2">📑 Oqood registered ✅' + (a.oqn ? ' <span style="color:#F3C448">' + esc(a.oqn) + '</span>' : '') + (a.oq && /^\d{4}-/.test(a.oq) ? ' <small style="color:#9FB2CF;font-weight:600">· ' + esc(a.oq) + '</small>' : '') + '</div>' : '');   // Oqood tick on every tab (Sam, 29 Dec 2026)
      var LK = !PP() && /^(pay|build|ho|ten|mkt|str)$/.test(T);
      h += LK ? lockHTML(T === 'pay' ? 'Payment plan and reminders: for ' + ADV() + "'s buyers" : T === 'build' ? 'Construction updates: for ' + ADV() + "'s buyers" : T === 'ten' || T === 'ho' ? 'Landlord tools: for ' + ADV() + "'s buyers" : (T === 'str' ? 'Holiday let tracking: for ' + ADV() + "'s buyers" : 'My building data: for ' + ADV() + "'s buyers")) : T === 'pay' ? payHTML() : T === 'build' ? (ND ? EX.buildHTML(a) : buildHTML()) : T === 'str' && EX ? EX.strHTML(a) : T === 'mkt' && ND ? EX.mktHTML(a) : T === 'ten' ? tenHTML() + '<div id="lhfin"></div>' : T === 'ho' ? '<div id="lhbox"><p class="sub">Loading…</p></div>' : T === 'doc' ? '<div id="dbox"><p class="sub">Loading…</p></div>' : mktHTML();
      h += '<div class="stat" style="text-align:left;margin-top:14px;border:1px solid #ffd23f"><b style="color:#ffd23f;font-size:15px;display:block">🤝 Thinking of the next one?</b><div class="sub" style="margin:4px 0 8px">' + ADV() + ' can help you better than this app: shortlist, numbers, booking and paperwork. Put your requirement and you will get a call to discuss.</div><button class="btn full" id="onext">🏠 Put my requirement</button></div>';
      h += ND ? '<p class="sub" style="font-size:11px;margin-top:10px;opacity:.85">Market figures for ' + esc(EX.name(a)) + ': published market reports (indices and yields), not sale records. A guide, not a valuation.</p>' : '<p class="sub" style="font-size:11px;margin-top:10px;opacity:.85">Construction and market figures: Dubai Land Department open data via Dubai Data (CC BY 4.0), updated daily' + (DATA && DATA.thru ? ', through ' + esc(DATA.thru) : '') + '. A guide, not a valuation.</p>';
      body.innerHTML = h; if (EX) EX.bindBar(body, a, save, draw); if (LK) { bind(); lockBind(body, function () { draw() }); return } if (EX && T === 'str') EX.bindStr(body, a, save, draw); if (ND && T === 'build') EX.bindBuild(body, a, save, draw); if (ND && T === 'mkt') EX.bindMkt(body, a, save, draw); if (!(ND && (T === 'build' || T === 'mkt')) && T !== 'str') bind(); else bindTabsOnly(); if (T === 'ten') { bindTen(); lh(function () { var fb = body.querySelector('#lhfin'); if (fb) fb.innerHTML = LH.finHTML(a, { scOf: scOf }) }) } if (T === 'ho') lh(function () { var bx = body.querySelector('#lhbox'); if (!bx) return; bx.innerHTML = LH.hoHTML(a, D); LH.hoBind(bx, a, D, save, draw, calAdd) }); if (T === 'doc') docUI(body.querySelector('#dbox'));
    };
    // payments
    var pp = a.pp = a.pp || { rows: [] }, OCRX = null, AUTO = null;
    function readNow(src) {
      var box = body.querySelector('#ppocr'), say = function (t) { if (box) box.innerHTML = '<div class="stat" style="text-align:left;font-size:13.5px;margin:6px 0">' + t + '</div>' }, btn = body.querySelector('#ppread'); if (btn) btn.disabled = true;
      say('⏳ Getting the reader ready (first time only)…');
      ocr2(src, say, function (txt, err) { if (btn) btn.disabled = false;
        if (txt == null) return say('😕 The reader could not start on this phone' + (err === 'load' ? ' (no internet?)' : '') + '. Please type the numbers below.');
        var st = (body.querySelector('#b_s') || {}).value || td(), R = readPlan(txt, st), o = R.o, set = function (id, v) { var e = body.querySelector(id); if (e && v) e.value = v };
        if (R.found < 2) return say('😕 I could not find the percentages in this photo. Try a sharper, straight photo of just the payment table, or type the numbers below.');
        if (!o.hoD && a.pj && DATA) o.dur = hoM2(o.start); set('#b_s', o.start); set('#b_p', o.price); set('#b_b', o.book); set('#b_e', o.each); set('#b_v', o.every); set('#b_h', o.ho); set('#b_d', o.dur); var bo = body.querySelector('#b_o'), bm = body.querySelector('#b_m'); if (bo) bo.value = o.post || 0; if (bm) bm.value = o.post ? o.pm : 0;
        OCRX = R.exact; var ew = body.querySelector('#ppexw'); if (ew) { ew.style.display = OCRX ? '' : 'none'; if (OCRX) body.querySelector('#ppext').textContent = 'Use the exact ' + OCRX.length + ' payments and dates from the photo' }
        var exl = body.querySelector('#ppexl'); if (exl) exl.innerHTML = OCRX ? '<details open style="margin-top:6px"><summary style="cursor:pointer;font-weight:800;font-size:13px">📋 The ' + OCRX.length + ' payments read from your photo</summary><table style="width:100%;font-size:12.5px;border-collapse:collapse;margin-top:4px">' + OCRX.map(function (r, i) { var P = +((body.querySelector('#b_p') || {}).value) || +o.price || 0; return '<tr style="border-bottom:1px solid rgba(255,255,255,.08)"><td style="padding:3px 4px">' + (i + 1) + '</td><td>' + nice(r.d) + '</td><td>' + esc(r.n || '') + '</td><td style="text-align:right;font-weight:800">' + r.pct + '%</td><td style="text-align:right">' + (P ? 'AED ' + fmt(P * r.pct / 100) : '') + '</td></tr>' }).join('') + '</table><small class="sub">If a row is wrong, untick the box above and use the summary boxes, or fix the dates after making the schedule.</small></details>' : '';
        var parts = []; if (o.book) parts.push(o.book + '% booking'); if (o.each) parts.push(o.each + '% every ' + (o.every === 1 ? 'month' : o.every + ' months')); if (o.ho) parts.push(o.ho + '% on handover'); if (o.post) parts.push(o.post + '% after handover over ' + o.pm + ' months');
        say('✅ <span style="font-weight:800">Read from your photo:</span> ' + esc(parts.join(' · ')) + (o.price ? ' · price AED ' + fmt(o.price) : '') + (o.start ? ' · booked ' + nice(o.start) : '') + (o.hoD ? ' · handover ' + nice(o.hoD) : '') + '<br><small style="color:' + (Math.abs(R.total - 100) < 0.6 ? '#3ce6d2' : '#ff9f43') + '">' + (Math.abs(R.total - 100) < 0.6 ? 'The percentages add up to 100%.' : 'The percentages I found add up to ' + R.total + '%, so something may be missing.') + '</small><br><small style="color:#9FB2CF">Photos can be misread: check each box below, then tap ✨ Make my payment schedule.</small>');
      }) }
    function calOn() { return pp.cal || (D.cal || []).some(function (e) { return (e.id || '').indexOf('pp' + aid(a) + '_') === 0 }) }
    function hoM2(st) { var r = a.pj && DATA ? proj(DATA, a.pj) : null; return r && r[6] ? Math.max(1, (+r[6].slice(0, 4) - +st.slice(0, 4)) * 12 + (+r[6].slice(5, 7) - +st.slice(5, 7))) : 36 }
    function hoM() { var r = a.pj && DATA ? proj(DATA, a.pj) : null, st = a.bought || td(); return r && r[6] ? Math.max(1, (+r[6].slice(0, 4) - +st.slice(0, 4)) * 12 + (+r[6].slice(5, 7) - +st.slice(5, 7))) : 36 }
    // ---- 🔑 Landlord: after handover — tenant, rent cheques (received / late / remind), move in and out, repairs and costs (Sam, 10 Dec 2026) ----
    function tenHTML() {
      var R = a.rent, h = '', who = esc((window.PLCO && PLCO.short) || 'Sam');
      if ((a.kind || 'off') === 'off') return '<div class="stat" style="text-align:left"><b style="font-size:15px;display:block">🔑 After handover</b><div class="sub" style="margin:4px 0 8px">When you get the keys, tell the app what you do with it. Rent it out and it manages it for you: the tenant, every cheque, reminders, late rent, repairs and costs.</div><div class="grid2"><button class="btn" data-hk="rent">💵 Rent it out</button><button class="btn ghost" data-hk="live">🏠 I live in it</button></div><button class="btn ghost full sm" data-hk="empty" style="margin-top:6px">🚪 Handed over, empty for now</button></div>';
      if ((R && R.edit) || (a.kind === 'rent' && (!R || !+R.a))) {
        var x = R || {};
        h += '<div class="lbl">' + (x.edit === 2 || !x.a ? '👤 New tenant' : '✏️ Edit the tenancy') + '</div>' +
          '<div class="grid2"><div><label class="lbl">Tenant name</label><input class="in" id="tn_n" value="' + esc(x.edit === 2 ? '' : x.tn || '') + '"></div><div><label class="lbl">Tenant WhatsApp</label><input class="in" id="tn_p" inputmode="tel" value="' + esc(x.edit === 2 ? '' : x.tph || '') + '" placeholder="+971…"></div></div>' +
          '<div class="grid2"><div><label class="lbl">Tenant email</label><input class="in" id="tn_em" type="email" inputmode="email" value="' + esc(x.edit === 2 ? '' : x.tem || '') + '" placeholder="tenant@email.com"></div><div><label class="lbl">Where is the property?</label><select class="in" id="tn_lw">' + LAWS.map(function (l) { return '<option value="' + l[0] + '"' + ((x.law || 'dxb') === l[0] ? ' selected' : '') + '>' + l[1] + '</option>' }).join('') + '</select></div></div>' +
          '<label class="row" style="gap:8px;font-size:13px;margin-top:6px"><input type="checkbox" id="tn_au"' + (x.auto === 0 ? '' : ' checked') + '> 🔔 Remind me to send rent reminders to my tenant (2 weeks, 1 week and 2 days before, on the day, then 3, 7 and 15 days late). Each one goes from my own email or WhatsApp in one tap.</label>' +
          '<div class="grid2"><div><label class="lbl">Lease starts</label><input class="in" id="tn_s" type="date" value="' + esc(x.edit === 2 ? td() : x.st || td()) + '"></div><div><label class="lbl">Lease ends</label><input class="in" id="tn_e" type="date" value="' + esc(x.edit === 2 ? addM(td(), 12) : x.end || addM(td(), 12)) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">Yearly rent (AED)</label><input class="in" id="tn_a" type="number" value="' + esc(x.a || '') + '"></div><div><label class="lbl">Number of cheques</label><input class="in" id="tn_c" type="number" value="' + esc(x.ch || 4) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">Security deposit (AED)</label><input class="in" id="tn_d" type="number" value="' + esc(x.edit === 2 ? '' : x.dep || '') + '"></div><div><label class="lbl">Ejari number (optional)</label><input class="in" id="tn_j" value="' + esc(x.edit === 2 ? '' : x.ej || '') + '"></div></div>' +
          '<button class="btn full" id="tn_go" style="margin-top:10px">✅ Save the tenancy</button>' + (x.edit ? '<button class="btn ghost full sm" id="tn_cx" style="margin-top:6px">Cancel</button>' : '') + '<p class="sub" id="tn_m" style="text-align:center"></p>' +
          '<button class="btn ghost full sm" data-svc2="tenant" style="margin-top:4px">🤝 Need a tenant? ' + who + ' can find and check one</button>';
      } else if (a.kind !== 'rent' || !R || !+R.a) {
        h += '<div class="stat" style="text-align:left"><b style="display:block">' + (a.kind === 'live' ? '🏠 You live in it' : '🚪 Empty right now') + '</b><div class="sub" style="margin:4px 0 8px">Rent it out any time: add the tenant and the app tracks every cheque for you.</div><div class="grid2"><button class="btn sm" id="tn_new">💵 Add a tenant</button><button class="btn ghost sm" data-svc2="tenant">🤝 ' + who + ' finds one</button></div></div>';
      } else {
        var L = rentDates(R), late = L.filter(function (x) { return !x.got && x.d < td() }), got = L.filter(function (x) { return x.got }).reduce(function (t, x) { return t + x.v }, 0), dl = days(R.end), wa = String(R.tph || '').replace(/\D/g, '');
        h += '<div class="stat" style="text-align:left"><div class="row" style="gap:8px"><span style="flex:1;font-size:16px;font-weight:800">👤 ' + esc(R.tn || 'Tenant') + '</span>' + (wa ? '<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '" style="flex:none">💬 WhatsApp</a>' : '') + '</div>' +
          '<div style="font-size:13px;line-height:1.7;margin-top:4px">' + nice(R.st || addM(R.end, -12)) + ' → ' + nice(R.end) + (dl >= 0 ? ' · <span style="color:' + (dl <= 60 ? '#ff9f43' : '#9FB2CF') + '">' + dl + ' days left</span>' : ' · <span style="color:#ff6b6b">lease ended</span>') + '<br>AED ' + fmt(R.a) + '/yr · ' + L.length + ' cheque' + (L.length === 1 ? '' : 's') + (R.dep ? ' · deposit AED ' + fmt(R.dep) : '') + (R.ej ? ' · Ejari ' + esc(R.ej) : '') + '</div>' +
          '<div class="row" style="margin:10px 0 4px"><small style="flex:1">Received AED ' + fmt(got) + ' of ' + fmt(R.a) + '</small><small>' + Math.round(got / R.a * 100) + '%</small></div><div class="bar"><i style="width:' + Math.min(100, got / R.a * 100) + '%"></i></div></div>';
        if (late.length) h += '<div class="stat" style="text-align:left;border:2px solid #ff6b6b;margin-top:8px"><span style="color:#ff6b6b;font-weight:800">⚠️ Rent not received: AED ' + fmt(late.reduce(function (t, x) { return t + x.v }, 0)) + '</span><div class="sub" style="font-size:12.5px">Send your tenant a reminder below. The app reminds you every week until you mark it received.</div></div>';
        var nx = L.filter(function (x) { return !x.got })[0];
        h += '<div class="stat" style="text-align:left;margin-top:8px"><b style="display:block">📬 Tenant reminders</b><div class="sub" style="font-size:12.5px;margin:4px 0 0">' +
          (R.auto !== 0 ? 'On each date below the app reminds you, and you send the ready message to your tenant from <span style="font-weight:800">your own email or WhatsApp</span> in one tap, so replies come straight to you. They stop as soon as you tap ✅ Received.' : 'Reminders are off. Tap ✏️ Edit tenancy to switch them on.') + '</div>' +
          (function () { if (R.auto === 0) return ''; var g = null; L.filter(function (y) { return !y.got }).forEach(function (y) { STG.forEach(function (g2) { var dd = dPlus(y.d, g2[0]); if (dd <= td() && dd >= dPlus(td(), -6)) { g = g2; nx = y } }) }); if (!g) return ''; var key = nx.i + '_' + g[1], snt = (R.snt || {})[key], m = tMsg(D, a, R, nx, g);
            return '<div style="margin-top:8px;padding:10px;border-radius:12px;border:1px solid ' + (snt ? 'rgba(60,230,210,.4)' : '#ffd23f') + '"><span style="font-size:13.5px;font-weight:800">' + (snt ? '✅ Sent ' + nice(snt) + ': ' : '📲 Send now: ') + esc(g[2]) + ' reminder</span><div class="grid2" style="margin-top:6px">' +
              (R.tem ? '<a class="btn sm" data-tsend="' + key + '" href="mailto:' + encodeURIComponent(R.tem) + '?subject=' + encodeURIComponent(m.subj) + '&body=' + encodeURIComponent(m.body) + '">📧 From my email</a>' : '<span class="sub" style="font-size:12px">Add the tenant email to send by email</span>') +
              (wa ? '<a class="btn ghost sm" data-tsend="' + key + '" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(m.body) + '">💬 WhatsApp</a>' : '<span class="sub" style="font-size:12px">Add the tenant WhatsApp</span>') + '</div></div>' })() +
          (nx ? '<div style="font-size:13px;line-height:1.8;margin-top:6px">' + STG.map(function (g) { var dd = dPlus(nx.d, g[0]), past = dd < td(); return '<span style="display:inline-block;margin-right:10px;color:' + (past ? '#9FB2CF' : g[0] > 0 ? '#ff9f43' : 'inherit') + '">' + (past ? '✓ ' : '') + g[2] + ' · ' + nice(dd).replace(/ \d{4}$/, '') + '</span>' }).join('') + '<br><span style="color:#ff6b6b">⚖️ Legal notice · from ' + nice(dPlus(nx.d, 16)).replace(/ \d{4}$/, '') + ' (you check and send it yourself)</span></div>' : '') + '</div>';
        late.filter(function (x) { return days(x.d) <= -15 }).forEach(function (x) { var nt = (R.nt || {})[x.i];
          h += '<div class="stat" style="text-align:left;border:2px solid #ff6b6b;margin-top:8px"><b style="display:block;color:#ff6b6b">⚖️ Cheque ' + (x.i + 1) + ' is ' + Math.abs(days(x.d)) + ' days late</b>' +
            (nt ? '<div class="sub" style="font-size:12.5px">Notice served ' + nice(nt.d) + ' (' + esc(nt.how) + '). ' + (dPlus(nt.d, 30) <= td() ? '<b style="color:#ff9f43">30 days have passed: you can now file the case.</b>' : 'The tenant has until ' + nice(dPlus(nt.d, 30)) + ' to pay.') + '</div>' : '<div class="sub" style="font-size:12.5px">The friendly reminders are done. The next step is a formal notice to pay.</div>') +
            '<button class="btn sm" data-lnt="' + x.i + '" style="margin-top:8px">' + (nt ? '⚖️ Open the notice and next steps' : '⚖️ Prepare the legal notice') + '</button></div>' });
        h += '<div class="lbl" style="margin-top:12px">🧾 Rent cheques</div>' + L.map(function (x) { var st = x.got ? '<span style="color:#3ce6d2">✅ Received ' + nice(x.got) + '</span>' : x.d < td() ? '<span style="color:#ff6b6b">Late · ' + Math.abs(days(x.d)) + ' days</span>' : '<span style="color:' + (days(x.d) <= 7 ? '#ff9f43' : '#9FB2CF') + '">Due in ' + days(x.d) + ' days</span>';
          var msg = 'Hi ' + (R.tn || '') + ', a friendly reminder that the rent of AED ' + fmt(x.v) + ' for ' + a.n + ' is ' + (x.d < td() ? 'overdue since ' : 'due on ') + nice(x.d) + '. Thank you!';
          return '<div class="pp' + (x.got ? ' paid' : '') + '"><span style="font-size:20px">' + (x.got ? '✅' : '💵') + '</span><span><span style="font-weight:800">Cheque ' + (x.i + 1) + ' · AED ' + fmt(x.v) + '</span><br><small>' + nice(x.d) + ' · ' + st + '</small></span><span style="display:flex;flex-direction:column;gap:4px">' +
            (x.got ? '<button class="btn ghost sm" data-rg="' + x.i + '" data-v="0">Undo</button>' : '<button class="btn sm" data-rg="' + x.i + '" data-v="1">✅ Received</button>' + (wa ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(msg) + '">📲 Remind</a>' : '')) + '</span></div>' }).join('') +
          '<div class="grid2" style="margin-top:10px"><button class="btn ghost sm" id="tn_ed">✏️ Edit tenancy</button><button class="btn ghost sm" id="tn_rn">🔁 Renew lease</button></div><button class="btn ghost full sm" id="tn_out" style="margin-top:6px">🚪 Tenant moved out</button>';
      }
      // repairs and costs: what was fixed, what it cost, who paid; net rent after costs this year
      var MX = a.mx || [], yr = td().slice(0, 4), mine = MX.filter(function (m) { return m.by !== 'ten' && String(m.d).slice(0, 4) === yr }).reduce(function (t, m) { return t + (+m.v || 0) }, 0);
      var rin = R && R.got ? rentDates(R).filter(function (x) { return x.got && x.got.slice(0, 4) === yr }).reduce(function (t, x) { return t + x.v }, 0) : 0;
      h += '<div class="lbl" style="margin-top:16px">🔧 Repairs & costs</div>' +
        '<div class="grid2"><div class="stat"><small>Costs ' + yr + ' (you paid)</small><span style="display:block;font-weight:800;font-size:18px;color:#ff9f43">AED ' + fmt(mine) + '</span></div><div class="stat"><small>Net rent ' + yr + '</small><span style="display:block;font-weight:800;font-size:18px;color:' + (rin - mine >= 0 ? '#3ce6d2' : '#ff6b6b') + '">AED ' + fmt(rin - mine) + '</span></div></div>' +
        (MX.length ? MX.slice().reverse().slice(0, 30).map(function (m) { var c = MXC.filter(function (z) { return z[0] === m.c })[0] || MXC[4]; return '<div class="pp"><span style="font-size:18px">' + c[1].split(' ')[0] + '</span><span><span style="font-weight:800">' + esc(m.w || c[1].replace(/^\S+\s/, '')) + '</span><br><small>' + nice(m.d) + ' · ' + (m.by === 'ten' ? 'paid by tenant' : m.by === 'dep' ? 'from the deposit' : 'paid by me') + (m.st === 'open' ? ' · <span style="color:#ff9f43">to fix</span>' : '') + '</small></span><span style="text-align:right"><span style="font-weight:800">AED ' + fmt(m.v) + '</span><br>' + (m.st === 'open' ? '<button class="btn sm" data-mxd="' + m.id + '" style="margin-top:4px">✅ Fixed</button>' : '') + '<button class="btn ghost sm" data-mxx="' + m.id + '" style="margin-top:4px">🗑</button></span></div>' }).join('') : '<p class="sub" style="font-size:12.5px">No repairs or costs yet.</p>') +
        '<details style="margin-top:8px"><summary class="btn ghost full sm" style="list-style:none">➕ Add a repair or cost</summary><div style="margin-top:8px"><label class="lbl">What</label><input class="in" id="mx_w" placeholder="e.g. AC not cooling, kitchen tap leak"><div class="grid2"><div><label class="lbl">Type</label><select class="in" id="mx_c">' + MXC.map(function (z) { return '<option value="' + z[0] + '">' + z[1] + '</option>' }).join('') + '</select></div><div><label class="lbl">Cost (AED)</label><input class="in" id="mx_v" type="number" placeholder="0 if not known yet"></div></div>' +
        '<div class="grid2"><div><label class="lbl">Date</label><input class="in" id="mx_d" type="date" value="' + td() + '"></div><div><label class="lbl">Paid by</label><select class="in" id="mx_b"><option value="me">Me</option><option value="ten">Tenant</option><option value="dep">From the deposit</option></select></div></div>' +
        '<label class="row" style="gap:8px;font-size:13px;margin-top:6px"><input type="checkbox" id="mx_o"> Still to fix (remind me in 3 days)</label><button class="btn full sm" id="mx_go" style="margin-top:8px">Save</button><button class="btn ghost full sm" data-svc2="snag" style="margin-top:6px">🤝 ' + who + ' can arrange the repair</button></div></details>';
      if (a.ho) h += '<button class="btn ghost full sm" id="tn_unho" style="margin-top:14px">↩️ Not handed over yet (marked by mistake)</button>';
      var H = (R && R.hist) || []; if (H.length) h += '<div class="lbl" style="margin-top:14px">📜 Past tenants</div>' + H.slice().reverse().map(function (x) { return '<div style="font-size:13px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)">👤 ' + esc(x.tn || 'Tenant') + ' · ' + nice(x.st || x.end) + ' → ' + nice(x.out || x.end) + ' · AED ' + fmt(x.a) + '/yr</div>' }).join('');
      return h;
    }
    function bindTen() {
      var R = a.rent, done = function () { a.cin = a.rent && +a.rent.a && a.kind === 'rent' ? Math.round(a.rent.a / 12) : 0; rentRemind(D, a); save(); draw() };
      [].forEach.call(body.querySelectorAll('[data-hk]'), function (b) { b.onclick = function () { var k2 = b.getAttribute('data-hk'); if (!confirm('Mark ' + a.n + ' as handed over' + (k2 === 'rent' ? ' and rented out' : k2 === 'live' ? ', you live in it' : ', empty for now') + '?\n\nThis changes how it shows in your Portfolio, its value and its reminders.')) return; a.kind = k2; a.ho = td(); if (a.est && a.est.q) a.est.q.st = 'ready'; save(); draw() } });
      var uh = body.querySelector('#tn_unho'); if (uh) uh.onclick = function () { if (!confirm('Mark ' + a.n + ' as NOT handed over?\n\nIt goes back to off-plan. Tenant and repairs you added stay saved.')) return; a.kind = 'off'; delete a.ho; if (a.est && a.est.q) a.est.q.st = 'off'; save(); draw() };
      [].forEach.call(body.querySelectorAll('[data-svc2]'), function (b) { b.onclick = function (e) { e.preventDefault(); var t = b.getAttribute('data-svc2'); svc(D, a, t === 'snag' ? '🔧 Arrange a repair' : '🔑 Find a tenant', t === 'snag' ? 'Tell us what needs fixing; a trusted maintenance company can check it and quote.' : 'Find and check a tenant, set the right rent, and handle Ejari and cheques.') } });
      var nw = body.querySelector('#tn_new'); if (nw) nw.onclick = function () { a.rent = a.rent || {}; a.rent.edit = a.rent.a ? 2 : 1; draw() };
      var go = body.querySelector('#tn_go'); if (go) go.onclick = function () { var v = function (id) { return body.querySelector(id).value }, ra = +v('#tn_a'), st = v('#tn_s'), en = v('#tn_e');
        if (!ra) { body.querySelector('#tn_m').textContent = 'Add the yearly rent.'; return } if (!st || !en || en <= st) { body.querySelector('#tn_m').textContent = 'Check the lease dates.'; return }
        var old = a.rent || {}, keepGot = old.edit === 1 && old.st === st && +old.ch === (+v('#tn_c') || 1);
        if (!confirm('Save this tenancy?\n\nThis sets the rent income in your Portfolio and adds reminders before each cheque.')) return;
        var tem = v('#tn_em').trim(); if (tem && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(tem)) { body.querySelector('#tn_m').textContent = 'Check the tenant email.'; return }
        a.rent = { tem: tem, law: v('#tn_lw'), auto: body.querySelector('#tn_au').checked ? 1 : 0, nt: old.nt || {}, tn: v('#tn_n').trim(), tph: v('#tn_p').trim(), st: st, end: en, a: ra, ch: Math.max(1, Math.min(12, +v('#tn_c') || 1)), dep: +v('#tn_d') || 0, ej: v('#tn_j').trim(), got: keepGot ? (old.got || {}) : {}, hist: old.hist || [] };
        a.kind = 'rent'; done() };
      var cx = body.querySelector('#tn_cx'); if (cx) cx.onclick = function () { delete a.rent.edit; if (!a.rent.a) delete a.rent; draw() };
      [].forEach.call(body.querySelectorAll('[data-tsend]'), function (b) { b.addEventListener('click', function () { R.snt = R.snt || {}; R.snt[b.getAttribute('data-tsend')] = td(); save(); setTimeout(draw, 800) }) });
      [].forEach.call(body.querySelectorAll('[data-lnt]'), function (b) { b.onclick = function () { notice(D, a, +b.getAttribute('data-lnt'), function () { rentRemind(D, a); save(); draw() }) } });
      [].forEach.call(body.querySelectorAll('[data-rg]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-rg'); R.got = R.got || {}; if (+b.getAttribute('data-v')) { R.got[i] = td(); if (window.FX && FX.toast) FX.toast('✅ Rent received') } else delete R.got[i]; done() } });
      var ed = body.querySelector('#tn_ed'); if (ed) ed.onclick = function () { R.edit = 1; draw() };
      var rn = body.querySelector('#tn_rn'); if (rn) rn.onclick = function () { var cap = null; try { cap = rentCap(a) } catch (e) {}
        var nr = prompt('Renew ' + (R.tn || 'the tenant') + ' for another year. New yearly rent (AED)?' + (cap ? '\n\nRERA cap: up to ' + cap.pct + '% increase (max AED ' + fmt(R.a + cap.max) + ').' : ''), String(R.a)); if (!nr) return;
        var H = R.hist || []; H.push({ tn: R.tn, st: R.st, end: R.end, a: R.a, out: '' });
        a.rent = { tn: R.tn, tph: R.tph, st: R.end, end: addM(R.end, 12), a: +nr || R.a, ch: R.ch, dep: R.dep, ej: '', got: {}, hist: H }; done() };
      var out = body.querySelector('#tn_out'); if (out) out.onclick = function () { if (!confirm((R.tn || 'The tenant') + ' moved out?\n\nThe tenancy moves to Past tenants and the rent reminders stop. Your rent income in Portfolio goes to 0 until the next tenant.')) return;
        var H = R.hist || []; H.push({ tn: R.tn, st: R.st, end: R.end, a: R.a, out: td() }); a.rent = { hist: H }; a.kind = 'empty'; done() };
      var mg = body.querySelector('#mx_go'); if (mg) mg.onclick = function () { var v = function (id) { return body.querySelector(id).value }, w = v('#mx_w').trim(); if (!w && !+v('#mx_v')) return;
        a.mx = a.mx || []; var m = { id: Math.random().toString(36).slice(2, 8), w: w, c: v('#mx_c'), v: +v('#mx_v') || 0, d: v('#mx_d') || td(), by: v('#mx_b'), st: body.querySelector('#mx_o').checked ? 'open' : 'done' }; a.mx.push(m);
        if (m.st === 'open') { var w3 = new Date(td() + 'T12:00:00'); w3.setDate(w3.getDate() + 3); calAdd(D, 'mx' + aid(a) + '_' + m.id, w3.toISOString().slice(0, 10), '🔧 Still to fix at ' + a.n + ': ' + (w || 'repair')) }
        save(); draw() };
      [].forEach.call(body.querySelectorAll('[data-mxd]'), function (b) { b.onclick = function () { var m = (a.mx || []).filter(function (x) { return x.id === b.getAttribute('data-mxd') })[0]; if (!m) return; var c = prompt('Fixed 👍 What did it cost in the end (AED)?', String(m.v || 0)); if (c === null) return; m.v = +c || 0; m.st = 'done'; m.fixed = td(); D.cal = (D.cal || []).filter(function (e) { return e.id !== 'mx' + aid(a) + '_' + m.id }); save(); draw() } });
      [].forEach.call(body.querySelectorAll('[data-mxx]'), function (b) { b.onclick = function () { if (!confirm('Delete this cost?')) return; a.mx = (a.mx || []).filter(function (x) { return x.id !== b.getAttribute('data-mxx') }); save(); draw() } });
    }
    function payHTML() {
      var R = rowsOf(a), price = +pp.price || +a.op || +a.v || 0, img = ''; try { img = localStorage.getItem('pl_ppimg_' + aid(a)) || '' } catch (e) {}
      var h = '';
      if (R.length) {
        var paid = R.filter(function (r) { return r.paid }).reduce(function (t, r) { return t + r.v }, 0), tot = R.reduce(function (t, r) { return t + r.v }, 0), nx = R.filter(function (r) { return !r.paid })[0];
        var odP = overdue(a); if (odP.length) h += '<div class="stat" style="text-align:left;border:2px solid #ff6b6b;margin-bottom:8px"><div style="font-weight:800;color:#ff6b6b;font-size:15px">⚠️ ' + (odP.length === 1 ? 'Payment overdue' : odP.length + ' payments overdue') + ': AED ' + fmt(odP.reduce(function (t, x) { return t + x.v }, 0)) + '</div><div style="font-size:13px;line-height:1.6;margin-top:4px">' + odP.map(function (x) { return esc(x.n) + ' · AED ' + fmt(x.v) + ' was due ' + nice(x.d) + ' (' + Math.abs(days(x.d)) + ' days ago)' }).join('<br>') + '</div><small style="color:#9FB2CF">Pay the developer as soon as you can to avoid late fees. You will be reminded every week until you tick it as paid below.</small>' + (odP.length > 1 ? '<button class="btn ghost full sm" id="ppallpd" style="margin-top:8px">✅ I have paid all of these</button>' : '') + '</div>';
        h += '<div class="stat" style="text-align:center;border:2px solid ' + (nx && days(nx.d) <= 14 ? '#ff9f43' : '#3ce6d2') + '"><small>Next payment</small><b style="display:block;font-size:22px;color:#ffd23f">' + (nx ? 'AED ' + fmt(nx.v) + ' · ' + nice(nx.d) : 'All paid 🎉') + '</b>' + (nx ? '<small>' + esc(nx.n) + ' · ' + (days(nx.d) >= 0 ? 'in ' + days(nx.d) + ' days' : Math.abs(days(nx.d)) + ' days ago, mark it paid') + '</small>' : '') + '</div>' +
          '<div style="margin:10px 0 4px" class="row"><small style="flex:1">Paid AED ' + fmt(paid) + ' of ' + fmt(tot) + '</small><small><b>' + Math.round(tot ? paid / tot * 100 : 0) + '%</b></small></div><div class="bar"><i style="width:' + (tot ? paid / tot * 100 : 0) + '%"></i></div>' +
          '<div class="lbl" style="margin-top:12px">📋 My payment plan · tick when paid</div>' + R.map(function (r, i) { return '<div class="pp' + (r.paid ? ' paid' : '') + '"><input type="checkbox" data-pd="' + r.d + '|' + i + '"' + (r.paid ? ' checked' : '') + ' style="width:20px;height:20px"><span><b>' + esc(r.n) + '</b><br><small style="color:#9FB2CF">' + nice(r.d) + ' · ' + r.pct + '%</small></span><b>AED ' + fmt(r.v) + '</b></div>' }).join('') +
          '<label class="row" style="gap:8px;font-size:13px;margin-top:10px"><input type="checkbox" id="ppem"' + (pp.em === 0 ? '' : ' checked') + '> 📧 Also email me 2 weeks before each payment</label>' +
          '<button class="btn full" id="ppcal" style="margin-top:8px">📅 Put the payment dates in my Calendar</button><div id="ppcfm"></div><button class="btn ghost full sm" id="ppredo" style="margin-top:6px">✏️ Change the plan</button>';
      }
      if (!R.length || pp.edit) {
        h += '<p class="sub">Add your payment plan once. The app reminds you 2 weeks before every payment, in your Calendar and by email.</p>' +
          (img ? '<img class="ppimg" id="ppimg" src="' + img + '" alt="My payment plan"><div class="row" style="gap:6px;margin:6px 0"><label class="btn ghost sm" style="flex:1;text-align:center">🔄 New photo<input type="file" id="ppf" accept="image/*" hidden></label><button class="btn ghost sm" id="ppfx" style="flex:none">🗑️</button></div>'
            : '<label class="btn ghost full" style="text-align:center;margin:4px 0">📷 Add a photo or screenshot of the payment plan<input type="file" id="ppf" accept="image/*" hidden></label>') +
          (img ? '<button class="btn full sm" id="ppread" style="margin:4px 0">✨ Fill the numbers from this photo</button>' : '') + '<div id="ppocr"></div>' +
          '<p class="sub" style="font-size:11.5px">The photo stays on this phone and is read on the phone too. Always check the numbers below.</p>' +
          '<div class="grid2"><div><label class="lbl">Price (AED)</label><input class="in" id="b_p" type="number" value="' + (price || '') + '"></div><div><label class="lbl">Booking date</label><input class="in" id="b_s" type="date" value="' + esc(pp.b && pp.b.start || a.bought || td()) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">Booking / down payment %</label><input class="in" id="b_b" type="number" value="' + (pp.b ? pp.b.book : 20) + '"></div><div><label class="lbl">Months until handover</label><input class="in" id="b_d" type="number" value="' + (pp.b ? pp.b.dur : hoM()) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">During construction: % each time</label><input class="in" id="b_e" type="number" value="' + (pp.b ? pp.b.each : 10) + '"></div><div><label class="lbl">Every how many months</label><input class="in" id="b_v" type="number" value="' + (pp.b ? pp.b.every : 6) + '"></div></div>' +
          '<div class="grid2"><div><label class="lbl">On handover %</label><input class="in" id="b_h" type="number" value="' + (pp.b ? pp.b.ho : 30) + '"></div><div><label class="lbl">After handover % (0 if none)</label><input class="in" id="b_o" type="number" value="' + (pp.b ? pp.b.post : 0) + '"></div></div>' +
          '<div><label class="lbl">…paid monthly over how many months after handover</label><input class="in" id="b_m" type="number" value="' + (pp.b ? pp.b.pm : 0) + '"></div>' +
          '<label class="row" id="ppexw" style="gap:8px;font-size:13px;margin-top:10px;display:none"><input type="checkbox" id="ppex" checked> <span id="ppext">Use the exact dates from the photo</span></label>' +
          '<div id="ppexl"></div>' +
          '<button class="btn full" id="ppmake" style="margin-top:10px">✨ Make my payment schedule</button><p class="sub" id="ppmsg" style="text-align:center"></p><p class="sub" style="font-size:11.5px">You can change any date or amount after: tick the ones already paid.</p>';
      }
      return h;
    }
    function buildHTML() {
      if (!DATA) return oqHTML(a) + '<p class="sub">Loading DLD data…</p>';
      var r = a.pj ? proj(DATA, a.pj) : null, h = oqHTML(a) + (oqHTML(a) ? '<div style="height:10px"></div>' : '');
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
        (late ? '<p class="sub" style="color:#ff9f43">⚠️ The DLD completion date has passed. Ask the developer for the new handover date; ' + ADV() + ' can help you check.</p>' : end && st !== 'Finished' ? '<p class="sub">⏳ About ' + Math.max(0, Math.round(days(end) / 30)) + ' months to the DLD completion date.</p>' : '') + '</div>';
      var stages = [[0, '📝 Booked & registered'], [10, '🧱 Foundations'], [40, '🏢 Structure going up'], [75, '🪟 Facade & finishing'], [95, '🔑 Snagging & handover'], [100, '🎉 Completed']];
      h += '<div class="lbl" style="margin-top:12px">🗺️ From entry to handover</div>' + stages.map(function (s, i) { var done = pct >= s[0] && (i < stages.length - 1 ? true : pct >= 100), cur = pct >= s[0] && (i === stages.length - 1 || pct < stages[i + 1][0]); return '<div class="row" style="gap:8px;padding:5px 0;opacity:' + (done ? 1 : .5) + '"><span style="width:22px">' + (cur ? '👉' : done ? '✅' : '⬜') + '</span><span style="flex:1">' + s[1] + '</span></div>' }).join('') +
        '<button class="btn ghost full sm" id="pjx" style="margin-top:8px">Not this project? Change it</button>';
      return h;
    }
    function mktHTML() {
      if (!DATA) return '<p class="sub">Loading DLD data…</p>';
      var r = a.pj ? proj(DATA, a.pj) : null;
      if (!r) return '<p class="sub">First pick the project in 🏗️ Construction, then the market snapshot appears here.</p>';
      var com = r[3] || '', Q = quarters(DATA.cm[com]).slice(-8), q = (a.est && a.est.q) || {}, br = q.br != null ? +q.br : null, sz = +(q.sz || (a.est && a.est.sz) || 0), buyPsf = sz && a.op ? a.op / sz : 0, h = '<p class="sub" style="margin-top:0">Everything about your building and area in one place, from Dubai Land Department data. No need to check other websites.</p>';
      h += '<div class="stat" style="text-align:left"><b style="font-size:15px;display:block">🏢 ' + esc(r[1]) + '</b>' + (r[8] ? '<div class="row" style="margin-top:6px"><small style="flex:1">Building, last 12 months</small><b>AED ' + fmt(r[8]) + '/sq ft</b></div><small style="color:#9FB2CF">' + fmt(r[9]) + ' sales registered with DLD</small>' : '<small style="color:#9FB2CF">Not enough recent sales in the building yet.</small>') + (r[8] && sz ? '<div class="row" style="margin-top:6px"><small style="flex:1">Your ' + fmt(sz) + ' sq ft at today\'s building price</small><b style="color:#ffd23f">≈ AED ' + fmt(Math.round(r[8] * sz / 1000) * 1000) + '</b></div>' : '') +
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
    function bindTabsOnly() {   // tabs + 'next property' button only (EMX screens bind their own controls)
      [].forEach.call(body.querySelectorAll('[data-ot]'), function (b) { b.onclick = function () { T = a.jt = b.getAttribute('data-ot'); save(); draw() } });
      var nx = body.querySelector('#onext'); if (nx) nx.onclick = function () { m.remove(); if (window.ONB && ONB.propNeeds) ONB.propNeeds(D, 'My next property with ' + ADV() + '', function () {}) };
    }
    function bind() {
      [].forEach.call(body.querySelectorAll('[data-ot]'), function (b) { b.onclick = function () { T = a.jt = b.getAttribute('data-ot'); save(); draw() } });
      var nx = body.querySelector('#onext'); if (nx) nx.onclick = function () { m.remove(); if (window.ONB && ONB.propNeeds) ONB.propNeeds(D, 'My next property with ' + ADV() + '', function () {}) };
      // payments
      var f = body.querySelector('#ppf'); if (f) f.onchange = function () { var fl = f.files && f.files[0]; if (!fl) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var W = Math.min(1100, im.width), c = document.createElement('canvas'); c.width = W; c.height = Math.round(im.height * W / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); AUTO = c.toDataURL('image/jpeg', .9); try { localStorage.setItem('pl_ppimg_' + aid(a), c.toDataURL('image/jpeg', .72)) } catch (e) { alert('That photo is too big to keep on this phone.') } save(); draw() }; im.src = rd.result }; rd.readAsDataURL(fl) };
      var rb = body.querySelector('#ppread'); if (rb) rb.onclick = function () { var im = body.querySelector('#ppimg'); if (im) readNow(im.src) };
      if (AUTO) { var au = AUTO; AUTO = null; readNow(au) }
      var fx = body.querySelector('#ppfx'); if (fx) fx.onclick = function () { try { localStorage.removeItem('pl_ppimg_' + aid(a)) } catch (e) {} draw() };
      var pim = body.querySelector('#ppimg'); if (pim) pim.onclick = function () { pim.classList.toggle('big') };
      var mk = body.querySelector('#ppmake'); if (mk) mk.onclick = function () {
        var v = function (id) { return body.querySelector(id).value }, o = { price: +v('#b_p'), start: v('#b_s') || td(), book: +v('#b_b'), dur: +v('#b_d'), each: +v('#b_e'), every: +v('#b_v'), ho: +v('#b_h'), post: +v('#b_o'), pm: +v('#b_m') };
        if (!o.price) { body.querySelector('#ppmsg').textContent = 'Add the price.'; return }
        var sum = o.book + o.ho + o.post; if (sum > 100) { body.querySelector('#ppmsg').textContent = 'Booking + handover + after handover is more than 100%.'; return }
        pp.price = o.price; pp.b = o; var ex = body.querySelector('#ppex'); pp.rows = OCRX && ex && ex.checked && body.querySelector('#ppexw').style.display !== 'none' ? OCRX.map(function (r) { return { d: r.d, pct: r.pct, v: Math.round(o.price * r.pct / 100), n: r.n, paid: r.d < td() && /^Booking/.test(r.n) ? 1 : 0 } }) : build(o); OCRX = null; delete pp.edit; if (calOn()) remind(D, a); save(); draw(); if (!calOn()) { var c2 = body.querySelector('#ppcal'); if (c2) { c2.click(); c2.scrollIntoView({ block: 'center' }) } } };
      var rd2 = body.querySelector('#ppredo'); if (rd2) rd2.onclick = function () { pp.edit = 1; draw() };
      [].forEach.call(body.querySelectorAll('[data-pd]'), function (c) { c.onchange = function () { var d = c.getAttribute('data-pd').split('|')[0]; rowsOf(a).forEach(function (r) { if (r.d === d) r.paid = c.checked ? 1 : 0 }); if (calOn()) remind(D, a); save(); draw() } });
      var apd = body.querySelector('#ppallpd'); if (apd) apd.onclick = function () { overdue(a).forEach(function (r) { r.paid = 1 }); if (calOn()) remind(D, a); save(); draw() };
      var em = body.querySelector('#ppem'); if (em) em.onchange = function () { pp.em = em.checked ? 1 : 0; if (calOn()) remind(D, a); save() };
      var pc = body.querySelector('#ppcal'); if (pc) pc.onclick = function () {   // ask first (Sam, 10 Dec 2026)
        var up = rowsOf(a).filter(function (r) { return !r.paid && r.d >= td() }), cb = body.querySelector('#ppcfm');
        if (!up.length) { cb.innerHTML = '<div class="stat" style="text-align:left;margin-top:8px;font-size:13.5px">🎉 No payments left to remind you about: everything is ticked as paid or already past.</div>'; return }
        pc.style.display = 'none';
        cb.innerHTML = '<div class="stat" style="text-align:left;margin-top:8px;border:2px solid #ffd23f"><div style="font-weight:800;font-size:15px;color:#ffd23f">📅 Add ' + up.length + ' payment' + (up.length === 1 ? '' : 's') + ' to your Calendar?</div><div style="font-size:13.5px;line-height:1.6;margin:6px 0">You will get a reminder <span style="font-weight:800">2 weeks before</span> and <span style="font-weight:800">on the day</span> of each payment' + ((body.querySelector('#ppem') || {}).checked ? ', plus an email 2 weeks before' : '') + ':</div>' +
          up.map(function (r) { var w = new Date(r.d + 'T12:00:00'); w.setDate(w.getDate() - 14); w = w.toISOString().slice(0, 10); return '<div style="font-size:13px;padding:3px 0">• ' + esc(r.n) + ' · AED ' + fmt(r.v) + ' due <span style="font-weight:800">' + nice(r.d) + '</span><br><small style="color:#9FB2CF">⏰ reminder ' + nice(w < td() ? td() : w) + '</small></div>' }).join('') +
          '<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost" id="ppcno" style="flex:none">Cancel</button><button class="btn" id="ppcyes" style="flex:1">✅ Yes, remind me</button></div></div>';
        cb.querySelector('#ppcno').onclick = function () { cb.innerHTML = ''; pc.style.display = '' };
        cb.querySelector('#ppcyes').onclick = function () { pp.cal = 1; var n = remind(D, a); save(); if (window.FX && FX.toast) FX.toast('📅 ' + n + ' payment date' + (n === 1 ? '' : 's') + ' added · reminder 2 weeks before each'); cb.innerHTML = '<div class="stat" style="text-align:center;margin-top:8px;font-size:13.5px;color:#3ce6d2">✅ Done: ' + up.length + ' payment' + (up.length === 1 ? '' : 's') + ' in your Calendar with reminders.</div>'; pc.style.display = '' } };
      // construction
      var s = body.querySelector('#pjs'); if (s) s.onclick = function () { a.jq = body.querySelector('#pjq').value.trim(); draw() };
      [].forEach.call(body.querySelectorAll('[data-pk]'), function (b) { b.onclick = function () { a.pj = b.getAttribute('data-pk'); delete a.pjNo; delete a.pjAuto; save(); draw() } });
      var px = body.querySelector('#pjx'); if (px) px.onclick = function () { delete a.pj; a.pjNo = 1; save(); draw() };
      var oqy = body.querySelector('[data-oqy]'); if (oqy) oqy.onclick = function () { a.oq = td(); save(); draw() };
      var oqu = body.querySelector('[data-oqu]'); if (oqu) oqu.onclick = function (e) { e.preventDefault(); delete a.oq; save(); draw() };
    }
    function docUI(box) {
      var uid = aid(a);
      docs(uid, function (L) {
        box.innerHTML = '<p class="sub">Keep the important papers of this property in one place: tap a type to add a photo or PDF. They stay on this phone only, so also keep the originals safe.</p>' +
          '<div class="grid2">' + DOCT.map(function (t, i) { var n = L.filter(function (d) { return d.t === i }).length; return '<label class="stat" style="text-align:left;cursor:pointer;padding:10px 12px"><span style="font-weight:800;font-size:13.5px">' + t + '</span><small style="display:block;color:' + (n ? '#3ce6d2' : '#9FB2CF') + '">' + (n ? n + ' saved ✓' : 'Add ＋') + '</small><input type="file" accept="image/*,application/pdf" data-dt="' + i + '" hidden></label>' }).join('') + '</div>' +
          (L.length ? '<div class="lbl" style="margin-top:12px">Saved papers</div>' + L.map(function (d) { return '<div class="pp"><span style="font-size:20px">' + (d.mime === 'application/pdf' ? '📕' : '🖼️') + '</span><span><span style="font-weight:800">' + esc(DOCT[d.t] || 'Paper') + '</span><br><small style="color:#9FB2CF">' + esc(d.name) + ' · ' + nice(d.at) + '</small></span><span style="white-space:nowrap"><button class="btn ghost sm" data-dv="' + d.id + '">Open</button> <button class="btn ghost sm" data-dx="' + d.id + '">🗑️</button></span></div>' }).join('') : '');
        [].forEach.call(box.querySelectorAll('[data-dt]'), function (inp) { inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; if (f.size > 12e6) { alert('That file is over 12 MB. Try a smaller photo or PDF.'); return }
          var put = function (blob, mime) { idb(function (db) { if (!db) { alert('This phone does not allow saving files here.'); return } db.transaction('d', 'readwrite').objectStore('d').put({ id: uid + '_' + Date.now(), a: uid, t: +inp.getAttribute('data-dt'), name: f.name, mime: mime, blob: blob, at: td() }).onsuccess = function () { docUI(box) } }) };
          if (/^image\//.test(f.type)) { var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var W = Math.min(1600, im.width), c = document.createElement('canvas'); c.width = W; c.height = Math.round(im.height * W / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { put(b, 'image/jpeg') }, 'image/jpeg', .8) }; im.src = rd.result }; rd.readAsDataURL(f) } else put(f, f.type || 'application/pdf') } });
        [].forEach.call(box.querySelectorAll('[data-dv]'), function (b) { b.onclick = function () { var d = L.filter(function (x) { return x.id === b.getAttribute('data-dv') })[0]; if (d) window.open(URL.createObjectURL(d.blob), '_blank') } });
        [].forEach.call(box.querySelectorAll('[data-dx]'), function (b) { b.onclick = function () { if (!confirm('Delete this paper from this phone?')) return; idb(function (db) { db.transaction('d', 'readwrite').objectStore('d').delete(b.getAttribute('data-dx')).onsuccess = function () { docUI(box) } }) } });
      });
    }
    draw(); data(function () { draw() });
  }
  // a line on the Portfolio row: construction % and handover, matched to the DLD project automatically when the name is clear
  function badge(D, a, el, k) {
    if (window.EMX) { if (EMX.guess(a) && k && k.save) k.save(); if (EMX.nonDxb(a)) { EMX.load(function () { var cu = (a.cu || []).slice().sort(function (x, y) { return x.d < y.d ? 1 : -1 })[0], nx = rowsOf(a).filter(function (x) { return !x.paid })[0];
      el.innerHTML = '<span style="color:#9FB2CF">📍 ' + esc(EMX.name(a)) + '</span>' + (cu ? ' · <span style="color:#ffd23f">🏗️ ' + cu.p + '% built</span>' : '') + (nx ? ' · <span style="color:' + (days(nx.d) <= 14 ? '#ff9f43' : '#9FB2CF') + '">next payment ' + nice(nx.d) + '</span>' : '') }); return } }   // other emirates: no DLD project (Sam, 17 Dec 2026)
    data(function (D0) {
      var r = a.pj ? proj(D0, a.pj) : null;
      if (!r && !a.pjNo) { var L = search(D0, a.n); if (L[0] && norm(L[0][1]) && search(D0, a.n).length && norm(a.n).indexOf(norm(L[0][1])) >= 0) { r = L[0]; a.pj = String(r[0]); a.pjAuto = 1; if (k && k.save) k.save() } }
      if (!r) { el.innerHTML = '<span style="color:#9FB2CF">🏗️ Link the DLD project for construction updates</span>'; return }
      var pct = +r[5] || 0, done = r[4] === 'Finished' || pct >= 100, late = r[6] && r[6] < td() && !done;
      el.innerHTML = done ? '<span style="color:#3ce6d2">✅ Completed (DLD)</span>' : '<span style="color:#ffd23f">🏗️ ' + pct + '% built</span>' + (r[6] ? ' · <span style="color:' + (late ? '#ff9f43' : '#9FB2CF') + '">handover ' + (late ? 'was due ' : '') + new Date(r[6] + 'T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) + '</span>' : '');
      var nx = rowsOf(a).filter(function (x) { return !x.paid })[0]; if (nx) el.innerHTML += ' · <span style="color:' + (days(nx.d) <= 14 ? '#ff9f43' : '#9FB2CF') + '">next payment ' + nice(nx.d) + '</span>';
    });
  }

  // ================= 🏠 My properties (Sam, 10 Dec 2026): the owner's home base in Portfolio =================
  var KIND = { off: ['🏗️', 'Off-plan', 'Waiting for handover'], live: ['🔑', 'Ready · I live in it', 'Home I use'], rent: ['💵', 'Ready · rented out', 'Earning rent'], empty: ['🚪', 'Ready · empty', 'Not rented yet'] };
  var PTYPE = ['Apartment', 'Villa', 'Townhouse', 'Penthouse', 'Hotel apartment', 'Plot / land', 'Retail shop', 'Office', 'Commercial unit', 'Whole building', 'Warehouse'];
  var NORES = function (t) { return /plot|land|retail|shop|office|commercial|building|warehouse/i.test(t || '') };   // no bedrooms for these (Sam, 10 Dec 2026)
  var BEDS = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms', '5+ bedrooms'];
  function modal(html) { var m = document.createElement('div'); m.className = 'ob-wel own'; m.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.85);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
    m.innerHTML = '<div class="card" style="max-width:min(760px,100%);width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left">' + html + '</div>'; document.body.appendChild(m); return m }
  function valueNow(a) { var r = DATA && a.pj ? proj(DATA, a.pj) : null, sz = +((a.est && (a.est.sz || (a.est.q && a.est.q.sz))) || 0); return r && r[8] && sz ? Math.round(r[8] * sz / 1000) * 1000 : 0 }
  function rentDates(R) { if (!R || !R.end || !(+R.a > 0)) return []; var n = Math.max(1, +R.ch || 1), st = R.st || addM(R.end, -12), mo = Math.max(1, (+R.end.slice(0, 4) - +st.slice(0, 4)) * 12 + (+R.end.slice(5, 7) - +st.slice(5, 7)) || 12), got = R.got || {}, L = [];
    for (var i = 0; i < n; i++) L.push({ d: addM(st, Math.round(mo / n * i)), v: Math.round(R.a / n), i: i, got: got[i] || '' }); return L }
  function rentLate(R) { return rentDates(R).filter(function (x) { return !x.got && x.d < td() }) }
  var MXC = [['fix', '🔧 Repair / maintenance'], ['sc', '🧾 Service charge'], ['ins', '🛡️ Insurance'], ['fee', '📝 Agency / Ejari / DEWA fees'], ['oth', '📦 Other']];
  // ---- 📬 tenant rent reminders and ⚖️ legal notice (Sam, 13 Dec 2026) ----
  var STG = [[-14, 'w2', '2 weeks before'], [-7, 'w1', '1 week before'], [-2, 'd2', '2 days before'], [0, 'd0', 'On the day'], [3, 'l3', '3 days late'], [7, 'l7', '7 days late'], [15, 'l15', '15 days late']];
  var LAWS = [['dxb', 'Dubai'], ['auh', 'Abu Dhabi'], ['oth', 'Other emirate or country']];
  function dPlus(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10) }
  function ownerName(D) { var me = window.PLAPI ? PLAPI.me() : {}; return (D.me && D.me.name) || (me && me.name) || 'Your landlord' }
  function tMsg(D, a, R, x, g) {
    var nm = (R.tn || '').split(' ')[0] || 'there', amt = 'AED ' + fmt(x.v), pr = a.n + (a.unit ? ', unit ' + a.unit : ''), due = nice(x.d), o = ownerName(D), late = g[0] > 0;
    var lines = {
      w2: ['Rent reminder: ' + amt + ' due on ' + due, 'This is a friendly reminder that your rent of ' + amt + ' for ' + pr + ' (payment ' + (x.i + 1) + ') is due on ' + due + ', in 2 weeks. Please make sure the cheque will clear or plan your transfer.'],
      w1: ['Rent due in 1 week: ' + amt, 'Your rent of ' + amt + ' for ' + pr + ' is due in one week, on ' + due + '. Thank you for keeping the funds ready.'],
      d2: ['Rent due in 2 days: ' + amt, 'Just a reminder that your rent of ' + amt + ' for ' + pr + ' is due in 2 days, on ' + due + '.'],
      d0: ['Rent due today: ' + amt, 'Your rent of ' + amt + ' for ' + pr + ' is due today, ' + due + '. If you have already paid, thank you, and please ignore this message.'],
      l3: ['Rent overdue (3 days): ' + amt, 'We have not yet received your rent of ' + amt + ' for ' + pr + ', which was due on ' + due + '. Please pay today, or reply to let me know when it will be paid. If you have already paid, please reply with the receipt.'],
      l7: ['Rent overdue (7 days): ' + amt, 'Your rent of ' + amt + ' for ' + pr + ' is now 7 days overdue (due ' + due + '). Please settle it within the next 3 days, or contact me today to agree a date.'],
      l15: ['Final reminder: rent 15 days overdue', 'Your rent of ' + amt + ' for ' + pr + ' is now 15 days overdue (due ' + due + '). This is a final friendly reminder. If it is not paid soon, I will have to serve a formal notice to pay under the tenancy law' + (R.law === 'dxb' ? ' of Dubai' : R.law === 'auh' ? ' of Abu Dhabi' : '') + ', which can lead to a rental dispute case. Please pay or contact me as soon as possible.']}[g[1]];
    return { subj: lines[0] + ' · ' + a.n, body: 'Dear ' + nm + ',\n\n' + lines[1] + '\n\nKind regards,\n' + o + (late ? '' : '') };
  }
  function tSync(D, a) {   // the email script sends each due message to the tenant, with the owner as reply-to
    try { var me = window.PLAPI ? PLAPI.me() : {}, R = a.rent, id = aid(a); if (!me || !me.t) return;
      var L = []; if (false && R && R.tem && R.auto !== 0 && a.kind === 'rent') rentDates(R).forEach(function (x) { if (x.got) return; STG.forEach(function (g) { var day = dPlus(x.d, g[0]); if (day < td()) return; var m = tMsg(D, a, R, x, g); L.push({ id: x.i + '_' + g[1] + '_' + x.d, day: day, to: R.tem, tname: R.tn || '', subj: m.subj, body: m.body }) }) });
      var sig = JSON.stringify(L); if (sig === R.__ts) return; if (R) R.__ts = sig;
      fetch('/api/pl/trems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: me.t, em: me.em || '', kind: 'tn' + id, owner: ownerName(D), list: L.slice(0, 60) }) }).catch(function () {}) } catch (e) {}
  }
  function noticeText(D, a, R, x, law) {
    var o = ownerName(D), pr = a.n + (a.unit ? ', unit ' + a.unit : ''), d = nice(td());
    var basis = law === 'dxb' ? 'In accordance with Article 25(1)(a) of Law No. (26) of 2007 regulating the relationship between landlords and tenants in the Emirate of Dubai, as amended by Law No. (33) of 2008, you are hereby notified to pay the outstanding amount within thirty (30) days from the date you receive this notice.'
      : law === 'auh' ? 'In accordance with the Abu Dhabi tenancy law (Law No. (20) of 2006, as amended), you are hereby notified to pay the outstanding amount within thirty (30) days from the date you receive this notice.'
      : 'In accordance with the tenancy contract and the tenancy law that applies to this property, you are hereby notified to pay the outstanding amount within thirty (30) days from the date you receive this notice.';
    var then = law === 'dxb' ? 'the Rental Disputes Center (RDC) in Dubai' : law === 'auh' ? 'the competent rental disputes committee in Abu Dhabi' : 'the competent court or rental authority';
    return 'NOTICE TO PAY RENT\n\nDate: ' + d + '\n\nTo: ' + (R.tn || '[tenant name]') + ', tenant of ' + pr + '\nFrom: ' + o + ', landlord' + (R.ej ? '\nEjari / tenancy registration no.: ' + R.ej : '') + '\n\n' +
      'Under the tenancy contract for the period ' + nice(R.st || addM(R.end, -12)) + ' to ' + nice(R.end) + ', the rent payment no. ' + (x.i + 1) + ' of AED ' + fmt(x.v) + ' was due on ' + nice(x.d) + ' and has not been paid as of today.\n\n' +
      basis + '\n\nAmount due: AED ' + fmt(x.v) + '\nPay to: [bank account or payment method]\n\n' +
      'If the full amount is not paid within this period, the landlord may file a case before ' + then + ' to claim the rent due, the costs of the case and the eviction of the tenant from the property, without further notice.\n\n' +
      'Signed: ________________________\n' + o + ', landlord';
  }
  function notice(D, a, i, after) {
    var R = a.rent, x = rentDates(R).filter(function (y) { return y.i === i })[0]; if (!x) return; R.nt = R.nt || {}; var nt = R.nt[i], law = R.law || 'dxb';
    var how = law === 'dxb' ? ['<b>Serve it through a Notary Public or by registered mail.</b> The Dubai law requires one of these two; an email or WhatsApp alone does not count. A notary can be done online through Dubai Courts or at a private notary; registered mail goes through Emirates Post. Keep the proof.', 'If the tenant has not paid 30 days after receiving it, you can file at the <b>Rental Disputes Center</b> (rdc.gov.ae) with the tenancy contract, Ejari, this notice and the proof it was served. A bounced cheque can also be part of the case.']
      : law === 'auh' ? ['<b>Serve it through a Notary Public or by registered mail</b> and keep the proof. An email or WhatsApp alone may not be enough.', 'If the tenant has not paid 30 days after receiving it, you can file a rental dispute in Abu Dhabi. Check the current steps with the Abu Dhabi Judicial Department (ADJD).']
      : ['<b>Check how a formal notice must be served where the property is</b> (often a notary, registered mail or a court bailiff), and the notice period the local law requires. Edit the text below to match.', 'If the tenant still does not pay, a local lawyer or the rental authority can tell you the next step.'];
    var m = modal('<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">⚖️ Legal notice · ' + esc(a.n) + '</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div>' +
      '<p class="sub">Payment ' + (x.i + 1) + ' of AED ' + fmt(x.v) + ' was due on ' + nice(x.d) + ' (' + Math.abs(days(x.d)) + ' days ago). Nothing is sent until you choose to. Check every line before you send it.</p>' +
      '<label class="lbl" for="ln_l">Law that applies</label><select class="in" id="ln_l">' + LAWS.map(function (l) { return '<option value="' + l[0] + '"' + (law === l[0] ? ' selected' : '') + '>' + l[1] + '</option>' }).join('') + '</select>' +
      '<label class="lbl" for="ln_t">The notice (you can edit it)</label><textarea class="in" id="ln_t" rows="16" style="font-size:13px;line-height:1.5">' + esc((nt && nt.txt) || noticeText(D, a, R, x, law)) + '</textarea>' +
      '<div class="lbl" style="margin-top:10px">How to send it</div><ol style="font-size:13.5px;line-height:1.6;margin:4px 0 0;padding-left:18px"><li>Check the names, amounts, dates and payment details.</li><li>' + how[0] + '</li><li>You can also email a copy to the tenant (button below) so they see it straight away.</li><li>' + how[1] + '</li></ol>' +
      '<div class="grid2" style="margin-top:10px"><button class="btn ghost sm" id="ln_cp">📋 Copy the text</button><button class="btn ghost sm" id="ln_pr">🖨️ Print / save as PDF</button></div>' +
      (R.tem ? '<a class="btn ghost full sm" id="ln_em" style="margin-top:6px;text-align:center" href="#">📧 Email a copy to ' + esc(R.tem) + ' from my email</a>' : '') +
      '<div class="lbl" style="margin-top:12px">When you have served it</div><div class="grid2"><input class="in" id="ln_d" type="date" value="' + esc((nt && nt.d) || td()) + '"><select class="in" id="ln_h"><option>Notary Public</option><option>Registered mail</option><option>Email only</option><option>By hand, signed copy</option></select></div>' +
      '<button class="btn full" id="ln_ok" style="margin-top:8px">✅ I served the notice</button>' + (nt ? '<button class="btn ghost full sm" id="ln_un" style="margin-top:6px">Undo: not served yet</button>' : '') +
      '<p class="sub" style="font-size:11.5px;margin-top:10px">A guide to help you, not legal advice. For a large amount or a difficult case, speak to a lawyer.</p>');
    var q = function (s2) { return m.querySelector(s2) }, txt = function () { return q('#ln_t').value };
    if (nt && nt.how) q('#ln_h').value = nt.how;
    q('[data-x]').onclick = function () { m.remove() };
    q('#ln_l').onchange = function () { law = R.law = this.value; q('#ln_t').value = noticeText(D, a, R, x, law); save() };
    q('#ln_cp').onclick = function () { try { navigator.clipboard.writeText(txt()); this.textContent = '✅ Copied' } catch (e) { q('#ln_t').select() } };
    q('#ln_pr').onclick = function () { var w = window.open('', '_blank'); if (!w) return; w.document.write('<!doctype html><title>Notice to pay rent</title><body style="font:15px/1.6 Georgia,serif;max-width:700px;margin:40px auto;white-space:pre-wrap;color:#111">' + esc(txt()) + '</body>'); w.document.close(); setTimeout(function () { w.print() }, 300) };
    var em = q('#ln_em'); if (em) em.onclick = function (e) { e.preventDefault(); if (!confirm('Open your email app with this notice addressed to ' + R.tem + '?\n\nYou press Send yourself.')) return; location.href = 'mailto:' + encodeURIComponent(R.tem) + '?subject=' + encodeURIComponent('Notice to pay rent · ' + a.n) + '&body=' + encodeURIComponent(txt()) };
    q('#ln_ok').onclick = function () { var d = q('#ln_d').value || td(), hw = q('#ln_h').value; if (hw === 'Email only' && law !== 'oth' && !confirm('For ' + (law === 'dxb' ? 'Dubai' : 'Abu Dhabi') + ', the law asks for a Notary Public or registered mail. An email alone may not count if you go to the rental dispute centre.\n\nSave it as served by email anyway?')) return;
      R.nt[i] = { d: d, how: hw, txt: txt() }; m.remove(); if (window.FX && FX.toast) FX.toast('⚖️ Notice saved. I\'ll remind you when the 30 days are up.'); after() };
    var un = q('#ln_un'); if (un) un.onclick = function () { delete R.nt[i]; m.remove(); after() };
  }
  function rentRemind(D, a) {
    var id = aid(a), R = a.rent; D.cal = (D.cal || []).filter(function (e) { return !(/^(rc|rnw)/.test(e.id || '') && (e.id || '').indexOf(id) > 0 && !e.done && e.date >= td()) });
    if (!R) return 0; var n = 0;
    var tn = R.tn ? ' (' + R.tn + ')' : '';
    D.cal = D.cal.filter(function (e) { return !(/^(rcb|rco)/.test(e.id || '') && (e.id || '').indexOf(id) > 0 && !e.done && e.date >= td()) });
    var late = [];
    rentDates(R).forEach(function (x) { if (x.got) return;
      if (x.d >= td()) { n += calAdd(D, 'rc' + id + '_' + x.i, x.d, '💵 Rent due today' + tn + ' · ' + a.n + ' · AED ' + fmt(x.v) + '. Mark it received in My properties');
        var w = new Date(x.d + 'T12:00:00'); w.setDate(w.getDate() - 5); var b5 = w.toISOString().slice(0, 10); if (b5 >= td()) n += calAdd(D, 'rcb' + id + '_' + x.i, b5, '📲 Remind your tenant' + tn + ': rent AED ' + fmt(x.v) + ' due ' + nice(x.d) + ' · ' + a.n) }
      else late.push(x) });
    if (late.length) { if (!R.lateAt0) R.lateAt0 = td(); var lt = late.reduce(function (t, x) { return t + x.v }, 0);   // one weekly nudge for all late rent, until marked received
      for (var j = 0, k = 0; k < 4 && j < 200; j++) { var od = new Date(R.lateAt0 + 'T12:00:00'); od.setDate(od.getDate() + 7 * j); od = od.toISOString().slice(0, 10); if (od < td()) continue; k++; n += calAdd(D, 'rco' + id + '_' + j, od, '⚠️ Rent not received' + tn + ' · ' + a.n + ' · AED ' + fmt(lt) + ' (' + late.length + ' cheque' + (late.length === 1 ? '' : 's') + ', since ' + nice(late[0].d) + ')') } }
    else delete R.lateAt0;
    D.cal = D.cal.filter(function (e) { return !(/^rln/.test(e.id || '') && (e.id || '').indexOf(id) > 0 && !e.done && e.date >= td()) });
    rentDates(R).forEach(function (x) { if (x.got) return; var nt = (R.nt || {})[x.i];
      if (!nt) { var ld = dPlus(x.d, 16); if (ld < td()) ld = td(); if (days(x.d) <= 0 || ld === dPlus(x.d, 16)) n += calAdd(D, 'rln' + id + '_' + x.i, ld, '⚖️ Rent 15+ days late' + tn + ' · ' + a.n + ': your legal notice is ready. Check it and send it yourself (My properties)') }
      else { var fd = dPlus(nt.d, 31); if (fd >= td()) n += calAdd(D, 'rlf' + id + '_' + x.i, fd, '⚖️ 30 days since the notice' + tn + ' · ' + a.n + ': if still unpaid, you can file the rental dispute case') } });
    D.cal = D.cal.filter(function (e) { return !(/^rts/.test(e.id || '') && (e.id || '').indexOf(id) > 0 && !e.done && e.date >= td()) });
    if (R.auto !== 0) rentDates(R).forEach(function (x) { if (x.got) return; STG.forEach(function (g) { var dd = dPlus(x.d, g[0]); if (dd >= td()) n += calAdd(D, 'rts' + id + '_' + x.i + '_' + g[1], dd, '📲 Send your tenant' + tn + ' the rent reminder (' + g[2].toLowerCase() + ', AED ' + fmt(x.v) + ') · ' + a.n + ': one tap in My properties › Landlord') }) });
    tSync(D, a);
    var rn = addM(R.end, -2); if (rn >= td()) n += calAdd(D, 'rnw' + id, rn, '📝 Lease ends in 2 months · ' + a.n + ': renew, raise the rent within the RERA cap (see My properties) or re-let');
    return n;
  }
  function svc(D, a, what, ask) {   // a request to Sam about one property: resell, tenant, snagging, mortgage, golden visa
    var P = (D.ui = D.ui || {}).propq = D.ui.propq || {}, me = window.PLAPI ? PLAPI.me() : {};
    var m = modal('<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">' + what + '</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div><p class="sub">' + ask + '</p>' +
      '<div class="stat" style="text-align:left;margin:8px 0"><b style="font-size:14px;display:block">' + esc(a.n) + '</b><small style="color:#9FB2CF">' + esc([a.unit ? 'Unit ' + a.unit : '', a.est && a.est.q && a.est.q.br != null ? BEDS[Math.min(5, a.est.q.br)] : '', (KIND[a.kind] || [])[1] || ''].filter(Boolean).join(' · ')) + '</small></div>' +
      '<label class="lbl">Anything ' + ADV() + ' should know? (optional)</label><textarea class="in" id="sv_t" rows="3" placeholder="e.g. Want to sell after handover, expected price…"></textarea>' +
      '<label class="lbl">Best number to reach you</label><input class="in" id="sv_p" type="tel" value="' + esc(P.ph || me.ph || '') + '" placeholder="+971…">' +
      '<button class="btn full" id="sv_go" style="margin-top:10px">📩 Send to ' + ADV() + '</button><p class="sub" id="sv_m" style="text-align:center"></p>');
    m.querySelector('[data-x]').onclick = function () { m.remove() };
    m.querySelector('#sv_go').onclick = function () {
      var ph = m.querySelector('#sv_p').value.trim(), msg = m.querySelector('#sv_m'); if (!ph) { msg.textContent = 'Add a number so ' + ADV() + ' can reach you.'; return } P.ph = ph;
      var r = DATA && a.pj ? proj(DATA, a.pj) : null;
      var txt = what.replace(/^\S+\s/, '') + ' · ' + a.n + (a.unit ? ' unit ' + a.unit : '') + (r ? ' · ' + r[3] + ' · ' + r[5] + '% built' : '') + ' · ' + ((KIND[a.kind] || [])[1] || '') + ' · bought AED ' + fmt(a.op) + (a.bought ? ' on ' + a.bought : '') + ' · value now ~AED ' + fmt(a.v) + ' · Note: ' + (m.querySelector('#sv_t').value.trim() || '-') + ' · Phone: ' + ph;
      msg.textContent = 'Sending…';
      var fail = function () { msg.innerHTML = 'Could not send. <a href="https://wa.me/971528728248?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener" style="color:#ffd23f">Send it on WhatsApp instead</a>' };
      (window.PLLEAD ? PLLEAD('Planner · ' + what.replace(/^\S+\s/, '') + ': ' + a.n, txt, '', ph) : Promise.reject()).then(function (j) { if (!j || !j.ok) return fail();
        m.firstChild.innerHTML = '<div style="text-align:center;padding:14px 4px"><div style="font-size:46px">🤝</div><div class="h2" style="margin:6px 0">Sent to ' + ADV() + '</div><p class="sub">They have the details of ' + esc(a.n) + ' and will call you on <b>' + esc(ph) + '</b> to discuss.</p><button class="btn full" id="sv_ok" style="margin-top:12px">Done</button></div>'; m.querySelector('#sv_ok').onclick = function () { m.remove() } }, fail);
    };
  }
  var SVC = [['sell', '💰 Resell my property', 'Thinking of selling, now or at handover? ' + ADV() + ' checks what it can sell for today and handles buyers, NOC and transfer.'],
    ['tenant', '🔑 Rent it out', '' + ADV() + ' finds and checks a tenant, sets the right rent, and handles Ejari and cheques.'],
    ['snag', '🔍 Handover & snagging', 'Handover coming? ' + ADV() + ' helps with the handover steps, snagging inspection, DEWA and keys.'],
    ['mort', '🏦 Mortgage at handover', 'Need a mortgage for the handover payment? ' + ADV() + ' connects you with the right bank and broker.'],
    ['gv', '🛂 Golden Visa', 'Property worth AED 2M+ (alone or together) can qualify you for a 10-year Golden Visa. ' + ADV() + ' checks and guides you.'],
    ['buy', '🏠 Buy another one', 'Ready for the next one? Put your requirement and ' + ADV() + ' will call you.']];
  function section(D, k, el, p) {
    var L = p.assets.filter(function (a) { return a.cat === 'prop' || a.cat === 'land' });   // every property I own: Dubai units and land plots, the same items as Real estate and Land plots in What I own (Sam, 13 Dec 2026)
    data(function () {
      var ch = false, said = false; L.forEach(function (a) { if (a.auto && PP()) { var v = valueNow(a); if (v && v !== a.v) { a.v = v; ch = true } }
        var gp = a.op ? (a.v - a.op) / a.op * 100 : 0, T = [10, 20, 30, 50, 75, 100].filter(function (t) { return gp >= t }).pop();   // value alert: once per step up
        if (T && T > (+a.va || 0)) { var first = a.va == null; a.va = T; ch = true; if (!first && !said && window.PLNOTE) { said = true; PLNOTE('📈 ' + a.n + ' is up ' + T + '%', 'Worth about AED ' + fmt(a.v) + ' now, AED ' + fmt(a.v - a.op) + ' more than you paid. Thinking of selling or using the gain? Tap 🤝 ' + ADV() + ' can help.', { tab: 'port' }) } } });
      L.forEach(function (a) { if (a.pp && (a.pp.rows || []).length && (a.pp.cal || (D.cal || []).some(function (e) { return /^(rmd_)?pp|^od/.test(e.id || '') && (e.id || '').indexOf(aid(a)) > 0 }))) { if (remind(D, a, true)) ch = true } });   // keeps late-payment nudges coming
      L.forEach(function (a) { if (a.kind === 'rent' && a.rent && +a.rent.a && rentLate(a.rent).length && !(D.cal || []).some(function (e) { return (e.id || '').indexOf('rco' + aid(a) + '_') === 0 && e.date >= td() })) { rentRemind(D, a); ch = true } });   // late rent: keep the weekly nudge going
      if (ch && k.save) k.save();
      var h = '<div class="h2">🏠 My properties</div>';
      if (!L.length) h += '<p class="sub">Own a property already? Add it here once. The app then tracks your next payment, construction and handover, your rent, and how much it has gone up, all from Dubai Land Department data.</p>';
      else h += '<p class="sub">' + L.length + ' propert' + (L.length === 1 ? 'y' : 'ies') + ' · worth about AED ' + fmt(L.reduce(function (t, a) { var s = +a.own; return t + (+a.v || 0) * (s > 0 && s < 100 ? s / 100 : 1) }, 0)) + ' today' + (L.some(function (a) { var s = +a.own; return s > 0 && s < 100 }) ? ' (your share)' : '') + '</p>';
      if (L.some(function (x) { return x.cat === 'prop' }) && PP()) h += '<div id="lhhub"></div>';
      function card(a, i, lines, r, gain, gp, kd) { return '<div class="stat" data-pai="' + p.assets.indexOf(a) + '" style="text-align:left;margin-top:10px;padding:14px">' +
          '<div class="row" style="gap:8px;align-items:flex-start"><div style="flex:1;min-width:0"><b style="font-size:16px;display:block">' + (kd === 'land' ? '🏞️' : (KIND[kd] || ['🏠'])[0]) + ' ' + esc(a.n) + '</b>' + (a.gt ? '<small style="color:#ffd23f;font-weight:800;display:block">🏆 Earned: ' + esc(a.gt) + '</small>' : '') + '<small style="color:#9FB2CF">' + esc([a.unit ? 'Unit ' + a.unit : '', a.ptype || '', a.est && a.est.q && a.est.q.br != null ? BEDS[Math.min(5, a.est.q.br)] : '', r ? (r[3] || r[13]) : ''].filter(Boolean).join(' · ')) + '</small></div>' +
          '<div style="text-align:right;flex:none"><b style="font-size:17px;display:block">AED ' + fmt(a.v) + '</b>' + (gp != null ? '<small style="color:' + (gain >= 0 ? '#3ce6d2' : '#ff9f43') + ';font-weight:800">' + (gain >= 0 ? '▲ +' : '▼ ') + fmt(Math.abs(gain)) + ' (' + gp.toFixed(1) + '%)</small>' : '') + '</div></div>' +
          '<div style="font-size:13px;line-height:1.75;margin-top:8px">' + lines.join('<br>') + '</div>' +
          (a.v >= 2000000 ? '<div style="margin-top:6px"><span style="font:800 11.5px Montserrat;background:rgba(60,230,210,.15);color:#3ce6d2;border-radius:999px;padding:3px 9px">🛂 Golden Visa value (AED 2M+)</span></div>' : '') +
          (kd === 'land' ? '<div class="grid2" style="margin-top:10px"><button class="btn ghost sm" data-os="' + i + '" style="grid-column:1/-1">🤝 ' + ADV() + ' can help</button></div>' : '<div class="grid2" style="margin-top:10px"><button class="btn sm" data-oa="' + i + '">🏗️ Journey & payments</button><button class="btn ghost sm" data-os="' + i + '">🤝 ' + ADV() + ' can help</button></div>') +
          '<div class="grid2" style="margin-top:8px"><button class="btn ghost sm" data-oed="' + i + '">✏️ Edit</button><button class="btn ghost sm" data-orm="' + i + '" style="color:#ff8fb0">🗑️ Remove</button></div>' +
          (a.auto && PP() && !(window.EMX && EMX.nonDxb && EMX.nonDxb(a)) ? '<p class="sub" style="font-size:11px;margin:6px 0 0">Value follows DLD sales in the building' + (DATA && DATA.thru ? ' (through ' + esc(DATA.thru) + ')' : '') + '. A guide, not a valuation.</p>' : '') + '</div>'; }
      h += L.map(function (a, i) {
        var r = a.pj ? proj(DATA, a.pj) : null, gain = a.op ? a.v - a.op : null, gp = a.op ? gain / a.op * 100 : null, kd = a.kind || (a.est && a.est.q && a.est.q.st === 'off' ? 'off' : r && r[4] !== 'Finished' && (+r[5] || 0) < 100 ? 'off' : null);
        var nx = rowsOf(a).filter(function (x) { return !x.paid })[0], rc = rentDates(a.rent).filter(function (x) { return x.d >= td() && !x.got })[0], pct = r ? +r[5] || 0 : null;
        var lines = [], sh0 = +a.own;
        if (sh0 > 0 && sh0 < 100) lines.push('👥 You own <span style="font-weight:800;color:#F3C448">' + (+sh0.toFixed(2)) + '%</span> · your share <span style="font-weight:800">AED ' + fmt((+a.v || 0) * sh0 / 100) + '</span> of AED ' + fmt(a.v) + (a.owners && a.owners.length > 1 ? '<br><small style="color:#9FB2CF">' + a.owners.map(function (o) { return esc(o.n) + ' ' + (+(+o.p).toFixed(2)) + '%' }).join(' · ') + '</small>' : ''));
        if (a.cat === 'land') { var LD = a.land || {}; lines.push('🏞️ Land plot' + (LD.loc || a.loc ? ' · ' + esc(LD.loc || a.loc) : '') + (LD.area ? ' · ' + esc(String(LD.area)) + (LD.unit ? ' ' + esc(LD.unit) : '') : '') + ' · value follows its yearly growth'); return card(a, i, lines, null, gain, gp, 'land') }
        if (kd === 'off' && r && PP()) lines.push('🏗️ <span style="font-weight:800;color:#ffd23f">' + pct + '% built</span>' + (r[6] ? ' · handover ' + (r[6] < td() ? '<span style="color:#ff9f43">was due ' + nice(r[6]) + '</span>' : nice(r[6])) : ''));
        var odL = overdue(a); if (odL.length) { var odT = odL.reduce(function (t, x) { return t + x.v }, 0); lines.push('<span style="color:#ff6b6b;font-weight:800">⚠️ Overdue: AED ' + fmt(odT) + '</span> <span style="color:#ff9f43">· ' + (odL.length === 1 ? esc(odL[0].n) + ' was due ' + nice(odL[0].d) + ' (' + Math.abs(days(odL[0].d)) + ' days ago)' : odL.length + ' payments, since ' + nice(odL[0].d)) + '</span>'); nx = rowsOf(a).filter(function (x) { return !x.paid && x.d >= td() })[0] }
        if (nx) lines.push('💳 Next payment <span style="font-weight:800">AED ' + fmt(nx.v) + '</span> · <span style="color:' + (days(nx.d) <= 14 ? '#ff9f43' : '#9FB2CF') + '">' + nice(nx.d) + '</span>');
        else if (kd === 'off') lines.push('<a href="#" data-oa="' + i + '" data-ot2="pay" style="color:#3ce6d2">➕ Add the payment plan for reminders</a>');
        if (kd === 'off' && r && (+r[5] >= 100 || r[4] === 'Finished')) lines.push('<a href="#" data-oa="' + i + '" data-ot2="ten" style="color:#3ce6d2">🔑 Handed over? Set it up: rent it out or live in it ›</a>');
        var rl = a.rent && +a.rent.a ? rentLate(a.rent) : []; if (rl.length) lines.push('<a href="#" data-oa="' + i + '" data-ot2="ten" style="color:#ff6b6b;font-weight:800">⚠️ Rent not received: AED ' + fmt(rl.reduce(function (t, x) { return t + x.v }, 0)) + ' ›</a>');
        if (a.rent && +a.rent.a) lines.push('💵 Rent <span style="font-weight:800">AED ' + fmt(a.rent.a) + '/yr</span>' + (a.rent.tn ? ' · ' + esc(a.rent.tn) : '') + ' · ' + (a.v ? (a.rent.a / a.v * 100).toFixed(1) + '% yield' : '') + (rc ? ' · next cheque ' + nice(rc.d) : '') + (a.rent.end ? ' · lease ends ' + nice(a.rent.end) : ''));
        var scv = kd !== 'off' ? scOf(a) : null; if (scv) lines.push('🧾 Service charge ' + (scv.est ? '~' : '') + '<span style="font-weight:800">AED ' + fmt(scv.v) + '/yr</span>' + (scv.est ? ' <small style="color:#9FB2CF">(estimate)</small>' : ''));
        var cap = PP() ? rentCap(a) : null; if (cap) lines.push('📈 Renewal: ' + (cap.pct ? 'you can raise the rent up to <span style="font-weight:800;color:#3ce6d2">' + cap.pct + '% (+AED ' + fmt(cap.max) + ')</span>' : 'rent is close to the area average, <span style="font-weight:800">no increase allowed</span>') + ' <small style="color:#9FB2CF">· area avg AED ' + fmt(cap.mk) + '</small>');
        var NDx = window.EMX && (EMX.guess(a), EMX.nonDxb(a)), cuL = (a.cu || []).slice().sort(function (x, y) { return x.d < y.d ? 1 : -1 })[0];
        if (NDx) { if (kd === 'off' && cuL) lines.push('🏗️ <span style="font-weight:800;color:#ffd23f">' + cuL.p + '% built</span> · update ' + nice(cuL.d)); lines.push('<a href="#" data-oa="' + i + '" data-ot2="mkt" style="color:#3ce6d2">📍 ' + esc(EMX.name(a) || 'Choose the emirate') + ' · 📊 value & area</a>'); if (a.str && a.str.on) lines.push('<a href="#" data-oa="' + i + '" data-ot2="str" style="color:#ffd23f">🏖️ Holiday let · AED ' + fmt(EMX.strMonthly(a)) + ' a month net</a>') }
        else if (!r) lines.push('<a href="#" data-oa="' + i + '" data-ot2="build" style="color:#3ce6d2">🔗 Link the DLD project for construction and market data</a>');
        if (!NDx && a.str && a.str.on && window.EMX) lines.push('<a href="#" data-oa="' + i + '" data-ot2="str" style="color:#ffd23f">🏖️ Holiday let · AED ' + fmt(EMX.strMonthly(a)) + ' a month net</a>');
        if (kd === 'off' && !a.oq && !NDx) lines.push('<a href="#" data-oa="' + i + '" data-ot2="build" style="color:#ffd23f">📑 Oqood: is your registration done? Tap to check</a>');
        if (r && PP()) lines.push('<a href="#" data-oa="' + i + '" data-ot2="mkt" style="color:#3ce6d2">📊 My building: sales, value and rents</a>');
        if (!PP()) lines.push('<a href="#" data-unl="1" style="color:#ffd23f;font-weight:800">🔒 Live value, construction % and rents: for ' + ADV() + '\'s buyers · unlock ›</a>');
        return card(a, i, lines, r, gain, gp, kd);
      }).join('');
      h += '<button class="btn full" id="opadd" style="margin-top:12px">➕ ' + (L.length ? 'Add another property' : 'Add my property') + '</button>' + (window.UNIT ? '<button class="btn ghost full" id="opcode" style="margin-top:6px">🔖 I have a code from my agent</button>' + (UNIT.mine ? '<button class="btn ghost full" id="opotp" style="margin-top:6px">📄 Scan my offer to purchase</button>' : '') : '');   // agent-shared unit (Sam, 21 Dec 2026)
      if (L.length) h += '<div class="lbl" style="margin-top:14px">🤝 ' + ADV() + ' can help you with</div><div class="grid2">' + SVC.map(function (x) { return '<button class="stat" data-sv="' + x[0] + '" style="text-align:left;cursor:pointer;color:inherit;font:inherit;padding:10px 12px"><b style="font-size:13.5px;display:block">' + x[1] + '</b></button>' }).join('') + '</div>';
      var RQ = p.req || []; if (RQ.length) h += '<div class="stat" style="text-align:left;margin-top:10px;padding:12px"><b>⏳ Waiting for your agent</b>' + RQ.map(function (x) { return '<div class="sub" style="font-size:13px;margin-top:4px">🏠 ' + esc(x.n) + ' · sent ' + nice(x.at) + '</div>' }).join('') + '<small class="sub" style="display:block;margin-top:4px">It shows in your portfolio once your agent confirms it.</small></div>';
      if (!PP()) h += freeHTML();
      el.innerHTML = h; reqSync(D, k, p, function () { section(D, k, el, p) });
      if (L.length && PP()) lh(function () { var hb = el.querySelector('#lhhub') || document.getElementById('lhhub'); if (!hb) return; var HH = { overdue: overdue, rowsOf: rowsOf, scOf: scOf, comOf: comOf, aid: aid, rentRemind: rentRemind }; hb.setAttribute('data-nolt', ''); var hs = hb.shadowRoot || hb.attachShadow({ mode: 'open' }); if (window.LHA && LHA.brand) LHA.brand(hb); var LU = L.filter(function (x) { return x.cat === 'prop' }); hs.innerHTML = LH.hub(D, LU, HH); hb = hs;   // shadow root: the Planner's theme styles can't recolour the card
        var best = LU.slice().sort(function (a, b) { return (+b.v || 0) - (+a.v || 0) })[0], ci = hb.querySelector('[data-lhcov]'); if (ci && best) { ci.src = LHA.stock(best, comOf(best)); LHA.cover(ci, best, HH) }
        LH.hubBind(hb, LU, function (a) { open(D, a, k) }, function () { LHA.app(D, { save: function () { if (k.save) k.save() }, go: function () { section(D, k, el, p) } }, LU, HH) }) });
      [].forEach.call(el.querySelectorAll('[data-oa]'), function (b) { b.onclick = function (ev) { ev.preventDefault(); var a = L[+b.getAttribute('data-oa')]; if (b.getAttribute('data-ot2')) a.jt = b.getAttribute('data-ot2'); open(D, a, k) } });
      var pick = function (fn) { if (L.length === 1) return fn(L[0]); var m = modal('<div class="h2">Which property?</div>' + L.map(function (a, i) { return '<button class="btn ghost full" data-pp="' + i + '" style="margin-top:6px;text-align:left;justify-content:flex-start">🏠 ' + esc(a.n) + '</button>' }).join('') + '<button class="btn ghost full sm" data-x style="margin-top:8px">Cancel</button>'); m.querySelector('[data-x]').onclick = function () { m.remove() }; [].forEach.call(m.querySelectorAll('[data-pp]'), function (b) { b.onclick = function () { m.remove(); fn(L[+b.getAttribute('data-pp')]) } }) };
      var menu = function (a) { var m = modal('<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">🤝 ' + ADV() + ' can help · ' + esc(a.n) + '</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div>' + SVC.map(function (x) { return '<button class="stat" data-sv="' + x[0] + '" style="display:block;width:100%;text-align:left;cursor:pointer;color:inherit;font:inherit;margin-top:8px;padding:12px"><b style="font-size:14.5px;display:block">' + x[1] + '</b><small style="color:#9FB2CF">' + x[2] + '</small></button>' }).join(''));
        m.querySelector('[data-x]').onclick = function () { m.remove() }; [].forEach.call(m.querySelectorAll('[data-sv]'), function (b) { b.onclick = function () { m.remove(); go(b.getAttribute('data-sv'), a) } }) };
      var go = function (id, a) { var x = SVC.filter(function (y) { return y[0] === id })[0]; if (id === 'buy') { if (window.ONB && ONB.propNeeds) ONB.propNeeds(D, 'My next property with ' + ADV() + '', function () {}); return } svc(D, a, x[1], x[2]) };
      [].forEach.call(el.querySelectorAll('[data-os]'), function (b) { b.onclick = function () { menu(L[+b.getAttribute('data-os')]) } });
      [].forEach.call(el.querySelectorAll('[data-sv]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-sv'); if (id === 'buy') return go('buy'); pick(function (a) { go(id, a) }) } });
      el.querySelector('#opadd').onclick = function () { wizard(D, k, p) }; if (el.querySelector('#opcode')) el.querySelector('#opcode').onclick = function () { UNIT.claim(D, k) }; if (el.querySelector('#opotp')) el.querySelector('#opotp').onclick = function () { UNIT.mine(D, k) };
      // ✏️ edit / 🗑️ remove a property right here (Sam, 13 Dec 2026)
      [].forEach.call(el.querySelectorAll('[data-oed]'), function (b) { b.onclick = function () { var a = L[+b.getAttribute('data-oed')];
        if (a.cat === 'land') { var ix0 = p.assets.indexOf(a); D.ui = D.ui || {}; D.ui.v_port = 'own'; if (k.save) k.save(); if (k.go) k.go('port'); setTimeout(function () { var eb = document.querySelector('[data-aed="' + ix0 + '"]'); if (eb) { eb.scrollIntoView({ block: 'center' }); eb.click() } }, 500); return }
        var m = modal('<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">✏️ Edit property</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div>' +
          '<label class="lbl" for="oe_n">Name (project or building)</label><input class="in" id="oe_n" value="' + esc(a.n || '') + '">' +
          '<label class="lbl" for="oe_t">Property type</label><select class="sel" id="oe_t">' + PTYPE.map(function (x) { return '<option' + ((a.ptype || 'Apartment') === x ? ' selected' : '') + '>' + x + '</option>' }).join('') + '</select>' +
          '<label class="lbl" for="oe_u">Unit number (optional)</label><input class="in" id="oe_u" value="' + esc(a.unit || '') + '">' +
          '<div class="grid2"><div><label class="lbl" for="oe_op">What I paid (AED)</label><input class="in" id="oe_op" type="number" inputmode="numeric" value="' + (Math.round(+a.op || 0) || '') + '"></div><div><label class="lbl" for="oe_v">Worth today (AED)</label><input class="in" id="oe_v" type="number" inputmode="numeric" value="' + Math.round(+a.v || 0) + '"></div></div>' +
          '<label class="lbl" for="oe_sh">👥 My share of this property (%)</label><input class="in" id="oe_sh" type="number" inputmode="decimal" min="1" max="100" step="any" value="' + (+a.own > 0 && +a.own < 100 ? +a.own : 100) + '"><small class="sub" style="display:block;margin-top:4px">Bought with someone (e.g. husband and wife 50% each)? Enter your %. Prices stay the full amount; your net worth counts your share.</small>' +
          '<label class="lbl" for="oe_k">Status</label><select class="sel" id="oe_k">' + [['off', 'Off-plan (under construction)'], ['live', 'Ready, I live in it'], ['rent', 'Ready, rented out'], ['empty', 'Ready, empty']].map(function (x) { return '<option value="' + x[0] + '"' + ((a.kind || 'empty') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>' }).join('') + '</select>' +
          '<button class="btn full" id="oe_ok" style="margin-top:12px">Save</button>');
        m.querySelector('[data-x]').onclick = function () { m.remove() };
        m.querySelector('#oe_ok').onclick = function () { var n = m.querySelector('#oe_n').value.trim(), v = Math.max(0, Math.round(+m.querySelector('#oe_v').value || 0)), op = Math.max(0, Math.round(+m.querySelector('#oe_op').value || 0));
          if (!n) { alert('Please give the property a name.'); return } if (!v) { alert('Please enter what it is worth today.'); return }
          a.n = n; a.ptype = m.querySelector('#oe_t').value; a.unit = m.querySelector('#oe_u').value.trim() || undefined; if (v !== +a.v) { a.v = v; a.auto = false } if (op) a.op = op; a.kind = m.querySelector('#oe_k').value; delete a.dream; var shv = +m.querySelector('#oe_sh').value; if (shv > 0 && shv < 100) a.own = Math.round(shv * 100) / 100; else delete a.own;
          if (k.save) k.save(); m.remove(); if (window.FX && FX.toast) FX.toast('✅ Saved'); if (k.go) k.go('port') } } });
      [].forEach.call(el.querySelectorAll('[data-orm]'), function (b) { b.onclick = function () { var a = L[+b.getAttribute('data-orm')]; if (!confirm('Remove “' + a.n + '” (AED ' + fmt(a.v) + ') from your properties?')) return;
        var ix = p.assets.indexOf(a); if (ix < 0) return; (D.dupBak = D.dupBak || []).push({ w: 'own', i: ix, x: a, at: td() }); p.assets.splice(ix, 1);
        D.cal = (D.cal || []).filter(function (e) { return (e.id || '').indexOf(aid(a)) < 0 }); if (k.save) k.save(); if (window.FX && FX.toast) FX.toast('🗑️ Removed'); if (k.go) k.go('port') } });
      [].forEach.call(el.querySelectorAll('[data-unl]'), function (b) { b.onclick = function (ev) { ev.preventDefault(); var m = modal('<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">🔓 Unlock for buyers</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div>' + lockHTML()); m.querySelector('[data-x]').onclick = function () { m.remove() }; lockBind(m, function () { m.remove(); if (k.go) k.go('port') }) } });
      // separate boxes: Landlord Hub, my properties, from my agent, Sam can help (Sam, 2 Jan 2027)
      try { (el.__xs || []).forEach(function (x) { x.remove() }); el.__xs = [];
        var box = function (html, before) { var c = el.cloneNode(false); c.removeAttribute('id'); c.innerHTML = html; if (before) el.before(c); else (el.__xs.length && !el.__xs[el.__xs.length - 1].__pre ? el.__xs[el.__xs.length - 1] : el).after(c); if (before) c.__pre = 1; el.__xs.push(c); return c };
        var hb0 = el.querySelector('#lhhub'); if (hb0) { var hc = box('', true); hc.appendChild(hb0); hc.style.padding = hc.style.padding || ''; }
        var cb = el.querySelector('#opcode'), ob = el.querySelector('#opotp'); if (cb) { var ac = box('<div class="h2">🔖 Add my property: code or scan</div>'); ac.setAttribute('data-calm', '1'); ac.appendChild(cb); if (ob) ac.appendChild(ob); cb.style.marginTop = '10px' }
        var lb = [].filter.call(el.querySelectorAll('.lbl'), function (x) { return /can help you with/.test(x.textContent) })[0]; if (lb) { var g = lb.nextElementSibling, sc = box('<div class="h2">🤝 ' + lb.textContent.replace(/^🤝\s*/, '').replace(/ you with$/, '') + ' you with</div>'); lb.remove(); if (g) { g.style.marginTop = '10px'; sc.appendChild(g) } }
      } catch (eS) {}
    });
  }
  // the add-a-property wizard: kind → project → numbers → saved, with reminders set up
  var BK = ['Studio', '1 B/R', '2 B/R', '3 B/R', '4 B/R', '5 B/R'];
  function btype(r, br) { return r && (r[10] || []).filter(function (b) { return b[0] === BK[Math.min(5, br)] })[0] }   // [type, psf, sales, typical sq ft]
  function mon(d) { return d ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '' }
  function wizard(D, k, p) {
    var W = { step: 0, kind: '', ptype: 'Apartment', br: 1 }, m = modal('<div id="wz"></div>'), box = m.querySelector('#wz');
    var draw = function () {
      var h = '<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">🏠 Add my property</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div><div class="sub" style="margin:2px 0 10px">Step ' + (W.step + 1) + ' of 3</div>';
      if (W.step === 0) {
        h += '<div class="lbl">What kind of property is it?</div><div class="grid2">' + Object.keys(KIND).map(function (x) { return '<button class="stat" data-k="' + x + '" style="text-align:left;cursor:pointer;color:inherit;font:inherit;padding:12px;border:' + (W.kind === x ? '2px solid #ffd23f' : '1px solid rgba(243,220,151,.25)') + '"><div style="font-size:26px">' + KIND[x][0] + '</div><b style="font-size:14px;display:block">' + KIND[x][1] + '</b><small style="color:#9FB2CF">' + KIND[x][2] + '</small></button>' }).join('') + '</div>' +
          '<div class="lbl" style="margin-top:12px">Type</div><div style="display:flex;flex-wrap:wrap;gap:6px">' + PTYPE.map(function (x) { return '<button class="btn ' + (W.ptype === x ? '' : 'ghost ') + 'sm" data-ty="' + x + '">' + x + '</button>' }).join('') + '</div>' +
          '<button class="btn full" id="wn" style="margin-top:14px"' + (W.kind ? '' : ' disabled') + '>Next ›</button>';
      } else if (W.step === 1) {
        var PR = W.pj && DATA ? proj(DATA, W.pj) : null, Lp = PR ? [] : W.q ? search(DATA || { pj: [] }, W.q) : [];
        h += '<div class="lbl">Project or building name</div><input class="in" id="wq" value="' + esc(W.q || '') + '" placeholder="e.g. Binghatti Amberhall, Golf Trails" autocomplete="off">' +
          (PR ? '<div class="stat" style="text-align:left;margin-top:8px;border:1px solid #3ce6d2"><div class="row" style="gap:8px"><span style="flex:1;font-weight:800;font-size:15px">✅ ' + esc(PR[1]) + '</span><a href="#" id="wpc" style="color:#ffd23f;font-size:12.5px">Change</a></div>' +
            '<div style="font-size:13px;line-height:1.75;margin-top:4px">🏢 ' + esc(PR[7] || 'Developer not listed') + '<br>📍 ' + esc(PR[3] || PR[13] || '') + '<br>🏗️ ' + esc(PR[4]) + (PR[5] != null ? ' · <span style="font-weight:800">' + PR[5] + '% built</span>' : '') + '<br>🔑 Handover (DLD): <span style="font-weight:800">' + (PR[6] ? mon(PR[6]) : 'not set') + '</span>' + (PR[12] ? '<br>🏘️ ' + fmt(PR[12]) + ' units' : '') + (PR[8] ? '<br>📈 Sold at about AED ' + fmt(PR[8]) + '/sq ft in the last 12 months' : '') +
            ((PR[10] || []).length ? '<br>🛏️ ' + PR[10].map(function (b) { return b[0] + (b[3] ? ' ~' + fmt(b[3]) + ' sq ft' : '') }).join(' · ') : '') + '</div><small style="color:#9FB2CF">Filled from Dubai Land Department data. Change anything that is different for your unit.</small></div>' +
            (W.kind === 'off' && PR[4] === 'Finished' ? '<div class="stat" style="text-align:left;margin-top:8px;border:1px solid #ff9f43;font-size:13px">DLD says this project is completed. Did you get the keys? <button class="btn sm" id="wfk" style="margin-top:6px">Yes, it is ready</button></div>' : '') : '') +
          '<div id="wl">' + wlHTML(Lp, PR) + '</div>' +
          '<div class="grid2" style="margin-top:10px"><div><label class="lbl">' + (/plot|land/i.test(W.ptype || '') ? 'Plot number (optional)' : /building/i.test(W.ptype || '') ? 'Building / plot no. (optional)' : 'Unit number (optional)') + '</label><input class="in" id="wu" value="' + esc(W.unit || '') + '" placeholder="e.g. 1204"></div><div><label class="lbl">' + (/plot|land/i.test(W.ptype || '') ? 'Plot size (sq ft)' : 'Size (sq ft)') + '</label><input class="in" id="wz2" type="number" value="' + esc(W.sz || '') + '" placeholder="e.g. 760"></div></div>' +
          (NORES(W.ptype) ? '' : '<div class="lbl" style="margin-top:10px">Bedrooms</div><div style="display:flex;flex-wrap:wrap;gap:6px">' + BEDS.map(function (x, i) { var has = !PR || !(PR[10] || []).length || btype(PR, i); return '<button class="btn ' + (W.br === i ? '' : 'ghost ') + 'sm" data-br="' + i + '"' + (has ? '' : ' style="opacity:.4"') + '>' + x + '</button>' }).join('') + '</div>') +
          '<div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost" id="wb" style="flex:none">‹ Back</button><button class="btn" id="wn" style="flex:1">Next ›</button></div><p class="sub" id="wm" style="text-align:center"></p>';
      } else {
        var off = W.kind === 'off', R3 = W.pj && DATA ? proj(DATA, W.pj) : null, bt3 = R3 && btype(R3, W.br), psf3 = (bt3 && bt3[1]) || (R3 && R3[8]) || 0;
        if (R3) h += '<div class="stat" style="text-align:left;font-size:13px;margin-bottom:8px">🏢 <span style="font-weight:800">' + esc(R3[1]) + '</span>' + (W.unit ? ' · Unit ' + esc(W.unit) : '') + (W.sz ? ' · ' + fmt(+W.sz) + ' sq ft' : '') + '<br>' + (off ? '🔑 Handover (DLD): <span style="font-weight:800">' + (R3[6] ? mon(R3[6]) : 'not set') + '</span> · ' + (R3[5] || 0) + '% built' : '✅ ' + esc(R3[4])) + (psf3 && +W.sz ? '<br>📈 Units like this sold for about <span style="font-weight:800">AED ' + fmt(Math.round(psf3 * W.sz / 1000) * 1000) + '</span> (DLD, last 12 months)' : '') + '</div>';
        h += '<div class="grid2"><div><label class="lbl">Price I paid (AED)</label><input class="in" id="wp" type="number" value="' + esc(W.op || '') + '" placeholder="e.g. 900000"></div><div><label class="lbl">' + (off ? 'Booking date' : 'Bought on') + '</label><input class="in" id="wd" type="date" value="' + esc(W.bought || td()) + '"></div></div>' +
          (off && PP() ? '<div class="lbl" style="margin-top:10px">💳 Payment plan</div><div class="grid2"><div><label class="lbl">Booking %</label><input class="in" id="w_b" type="number" value="20"></div><div><label class="lbl">Months to handover</label><input class="in" id="w_dur" type="number" value="' + (W.dur || 36) + '"></div></div><div class="grid2"><div><label class="lbl">During construction % each time</label><input class="in" id="w_e" type="number" value="10"></div><div><label class="lbl">Every how many months</label><input class="in" id="w_v" type="number" value="6"></div></div><div class="grid2"><div><label class="lbl">On handover %</label><input class="in" id="w_h" type="number" value="30"></div><div><label class="lbl">After handover % (0 if none)</label><input class="in" id="w_o" type="number" value="0"></div></div><label class="row" style="gap:8px;font-size:13px;margin-top:6px"><input type="checkbox" id="w_np"> I\'ll add the payment plan later</label><label class="row" style="gap:8px;font-size:13px;margin-top:6px"><input type="checkbox" id="w_cal" checked> 📅 Yes, remind me in my Calendar 2 weeks before and on the day of each payment</label>' : '') +
          (W.kind === 'rent' && PP() ? '<div class="lbl" style="margin-top:10px">💵 Tenancy</div><div class="grid2"><div><label class="lbl">Yearly rent (AED)</label><input class="in" id="w_ra" type="number" placeholder="e.g. 70000"></div><div><label class="lbl">Number of cheques</label><input class="in" id="w_rc" type="number" value="4"></div></div><label class="lbl">Lease ends on</label><input class="in" id="w_re" type="date">' : '') +
          (!off ? '<div class="grid2" style="margin-top:6px"><div><label class="lbl">Service charge a year (optional)</label><input class="in" id="w_sc" type="number" placeholder="AED"></div><div><label class="lbl">Mortgage left (optional)</label><input class="in" id="w_ml" type="number" placeholder="AED"></div></div><div id="w_mp_row"><label class="lbl">Mortgage monthly payment (optional)</label><input class="in" id="w_mp" type="number" placeholder="AED"></div>' : '') +
          (PP() ? (ADMQ() ? '' : '<div class="lbl" style="margin-top:12px">📄 Proof of purchase</div><p class="sub" style="font-size:12.5px;margin:2px 0 6px">Add a photo of your Oqood or booking form. It is read on your phone and kept as proof on this property.</p><label class="btn ghost full sm" style="text-align:center">📷 ' + (W.pf ? '✅ Document added · change' : 'Add Oqood / booking form') + '<input type="file" id="wpf" accept="image/*" hidden></label>')
            : '<label class="lbl" style="margin-top:10px">What it is worth today (AED)</label><input class="in" id="wv" type="number" placeholder="Your own estimate">' + freeHTML()) +
          '<div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost" id="wb" style="flex:none">‹ Back</button><button class="btn" id="wsave" style="flex:1">✅ Add my property</button></div><p class="sub" id="wm" style="text-align:center"></p>';
      }
      box.innerHTML = h; bindW();
    };
    // the DLD project list under the name box: redrawn on its own while typing, so the keyboard stays open (Sam, 10 Dec 2026)
    var wlHTML = function (Lp, PR) { if (!DATA && W.q && !PR) return '<p class="sub">⏳ Loading Dubai Land Department projects…</p>'; return Lp.map(function (x) { return '<button class="btn ' + (W.pj === String(x[0]) ? '' : 'ghost ') + 'full sm" data-pk="' + x[0] + '" style="margin-top:6px;text-align:left;justify-content:flex-start">🏢 ' + esc(x[1]) + '<br><small style="color:inherit;opacity:.75">' + esc(x[3] || x[13] || '') + ' · ' + esc(x[7] || '') + ' · ' + esc(x[4]) + (x[5] != null ? ' · ' + x[5] + '% built' : '') + '</small></button>' }).join('') + (W.q && !Lp.length && !PR ? '<p class="sub">Not found in the DLD list. You can still add it with this name.</p>' : '') };
    var bindPk = function () { [].forEach.call(box.querySelectorAll('[data-pk]'), function (b) { b.onclick = function () { keep1(); W.pj = b.getAttribute('data-pk'); var r = proj(DATA, W.pj); if (r) fillFrom(r); draw() } }) };
    var wlUpd = function () { var wl = box.querySelector('#wl'); if (!wl || W.step !== 1 || W.pj) return false; wl.innerHTML = wlHTML(W.q && DATA ? search(DATA, W.q) : [], null); bindPk(); return true };
    var bindW = function () {
      box.querySelector('[data-x]').onclick = function () { m.remove() };
      [].forEach.call(box.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { W.kind = b.getAttribute('data-k'); draw() } });
      [].forEach.call(box.querySelectorAll('[data-ty]'), function (b) { b.onclick = function () { W.ptype = b.getAttribute('data-ty'); draw() } });
      [].forEach.call(box.querySelectorAll('[data-br]'), function (b) { b.onclick = function () { keep1(); W.br = +b.getAttribute('data-br'); var bt = W.pj && btype(proj(DATA, W.pj), W.br); if (bt && bt[3] && (!W.sz || W.szA)) { W.sz = String(bt[3]); W.szA = 1 } draw() } });
      bindPk();
      var pc = box.querySelector('#wpc'); if (pc) pc.onclick = function (e) { e.preventDefault(); keep1(); W.pj = null; draw() };
      var fk = box.querySelector('#wfk'); if (fk) fk.onclick = function () { keep1(); W.kind = 'live'; draw() };
      var wd = box.querySelector('#wd'), wdur = box.querySelector('#w_dur'); if (wd && wdur && W.end) wd.onchange = function () { wdur.value = Math.max(1, mons(wd.value, W.end)) };
      var q = box.querySelector('#wq'); if (q) { var t = 0; q.oninput = function () { clearTimeout(t); t = setTimeout(function () { keep1(); if (W.pj) { W.pj = null; draw(); var q2 = box.querySelector('#wq'); q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length) } else wlUpd() }, 200) } }
      var nb = box.querySelector('#wn'); if (nb) nb.onclick = function () { if (W.step === 1) { keep1(); if (!W.q) { box.querySelector('#wm').textContent = 'Type the project or building name.'; return } } W.step++; draw() };
      var bb = box.querySelector('#wb'); if (bb) bb.onclick = function () { if (W.step === 1) keep1(); W.step--; draw() };
      var sv = box.querySelector('#wsave'); if (sv) sv.onclick = save2;
      [].forEach.call(box.querySelectorAll('[data-unl]'), function (b) { b.onclick = function (ev) { ev.preventDefault(); var m2 = modal('<div class="row" style="gap:8px;align-items:center"><div class="h2" style="flex:1;margin:0">🔓 Unlock for buyers</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div>' + lockHTML()); m2.querySelector('[data-x]').onclick = function () { m2.remove() }; lockBind(m2, function () { m2.remove(); draw() }) } });
      var pf = box.querySelector('#wpf'); if (pf) pf.onchange = function () { var fl = pf.files && pf.files[0]; if (!fl) return; keep1(); var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var Wd = Math.min(1600, Math.max(im.width, 1200)), c = document.createElement('canvas'); c.width = Wd; c.height = Math.round(im.height * Wd / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); W.pf = c.toDataURL('image/jpeg', .9); W.proofOk = null; var g2 = function (id) { var e = box.querySelector(id); return e ? e.value : '' }; W.op = g2('#wp') || W.op; W.bought = g2('#wd') || W.bought; draw() }; im.src = rd.result }; rd.readAsDataURL(fl) };
    };
    var mons = function (a1, b1) { return a1 && b1 ? (+b1.slice(0, 4) - +a1.slice(0, 4)) * 12 + (+b1.slice(5, 7) - +a1.slice(5, 7)) : 0 };
    var fillFrom = function (r) {   // everything DLD knows about the project goes straight into the form
      W.name = r[1]; W.q = r[1]; W.end = r[6] || ''; W.dur = W.end ? Math.max(1, mons(td(), W.end)) : W.dur;
      if (/villa/i.test(r[1])) W.ptype = 'Villa'; else if (/town ?house/i.test(r[1])) W.ptype = 'Townhouse';
      var T = r[10] || []; if (T.length && !btype(r, W.br)) W.br = Math.max(0, BK.indexOf(T[0][0]));
      var bt = btype(r, W.br); if (bt && bt[3] && (!W.sz || W.szA)) { W.sz = String(bt[3]); W.szA = 1 } };
    var keep1 = function () { var g = function (id) { var e = box.querySelector(id); return e ? e.value.trim() : '' }; if (box.querySelector('#wq')) { W.q = g('#wq'); W.unit = g('#wu'); var z = g('#wz2'); if (z !== W.sz) W.szA = 0; W.sz = z } };
    // 📄 proof: the Oqood / booking form is read quietly (not shown back, can't be edited): purchase date, amount, developer, Oqood date
    var proof = function (a) { var wm = box.querySelector('#wm'), say = function (t) { if (wm) wm.innerHTML = t }; if (!W.pf) { say('📄 Please add a photo of your Oqood or booking form.'); return }
      var sv = box.querySelector('#wsave'); if (sv) sv.disabled = true;
      ocr(W.pf, function (t) { say(String(t).replace(/your photo/, 'your document')) }, function (txt) { if (sv) sv.disabled = false;
        var P = txt ? readProof(txt) : null; if (!P || !P.d) { say('😕 Could not read a purchase date. Please add a sharper, straight photo of the whole document.'); return }
        var lk = linkAt(); if (lk && P.d < lk) { W.proofOk = P; save2(); return }
        // bought after becoming Sam's buyer (or no link date): ask Sam / the company to approve
        var dat = { proj: a.n, unit: a.unit || '', type: a.ptype || '', br: (a.est && a.est.q && a.est.q.br), sz: (a.est && a.est.sz) || 0, price: a.op, bk: a.bought, kind: a.kind, pj: a.pj || '', proof: P };
        window.PLAPI.post({ a: 'pl_prop_req', d: JSON.stringify(dat) }).then(function (j) { if (!j || !j.ok) { say(j && j.err === 'many' ? 'You already have 10 properties waiting. Please wait for your agent.' : 'Could not send. Try again.'); return }
          var pq = (p.req = p.req || []); pq.push({ id: j.id, n: a.n, at: td() }); if (k.save) k.save(); m.remove(); if (window.FX && FX.win) FX.win('Sent for approval ⏳', a.n + ': your agent will confirm it, then it shows in your portfolio.'); if (k.go) k.go('port') }).catch(function () { say('No connection. Try again.') }) }) };
    var save2 = function () {
      var g = function (id) { var e = box.querySelector(id); return e ? e.value : '' }, op = +g('#wp'); if (!op) { box.querySelector('#wm').textContent = 'Add the price you paid.'; return }
      var r = W.pj ? proj(DATA, W.pj) : null, sz = +W.sz || 0, a = { n: (r ? r[1] : W.q) || 'My property', cat: 'prop', op: op, v: op, kind: W.kind, ptype: W.ptype, unit: W.unit || '', bought: g('#wd') || td(), auto: 1, r: 5,
        est: { sz: sz, src: 'DLD', at: td(), q: { br: NORES(W.ptype) ? null : W.br, sz: sz, st: W.kind === 'off' ? 'off' : 'ready' } } };
      aid(a); if (r) a.pj = String(r[0]); var v = PP() ? valueNow(a) : 0; if (v) a.v = v;
      if (W.kind === 'off' && PP() && box.querySelector('#w_np') && !box.querySelector('#w_np').checked) { var o = { price: op, start: a.bought, book: +g('#w_b'), dur: +g('#w_dur'), each: +g('#w_e'), every: +g('#w_v'), ho: +g('#w_h'), post: +g('#w_o'), pm: +g('#w_o') ? 24 : 0 }; a.pp = { price: op, b: o, rows: build(o) } }
      if (!PP() && +g('#wv')) a.v = +g('#wv');
      if (PP() && !ADMQ() && !W.proofOk) return proof(a);   // 🔔 bought before you became Sam's buyer → proof; after → his approval (Sam, 21 Dec 2026)
      if (W.proofOk) a.proof = W.proofOk;
      if (W.kind === 'rent' && +g('#w_ra')) { a.rent = { a: +g('#w_ra'), ch: +g('#w_rc') || 1, end: g('#w_re') || addM(td(), 12) }; a.cin = Math.round(a.rent.a / 12) }
      if (+g('#w_sc')) a.sc = +g('#w_sc'); if (!PP()) a.lite = 1;
      p.assets.push(a);
      if (+g('#w_ml')) p.debts.push({ n: 'Mortgage · ' + a.n, cat: 'mort', bal: +g('#w_ml'), rate: 0, pay: +g('#w_mp') || 0, base: +g('#w_ml'), at: td() });
      if (a.pp && box.querySelector('#w_cal') && box.querySelector('#w_cal').checked) { a.pp.cal = 1; remind(D, a) } if (a.rent) rentRemind(D, a); if (W.kind !== 'off' && PP()) { var y = new Date().getFullYear() + (new Date().getMonth() > 0 ? 1 : 0); calAdd(D, 'scy' + aid(a), y + '-01-15', '🧾 Service charge time · ' + a.n + ': check the Mollak invoice and pay on time') }
      if (k.save) k.save(); m.remove(); if (window.FX && FX.win) FX.win('Property added 🏠', a.n); if (k.go) k.go('port');
    };
    data(function () { var a = document.activeElement; if (a && a.id === 'wq' && wlUpd()) return; draw() }); draw();
  }
    // 📷 payment-plan scanner for other screens (the deal unit form, Sam 21 Dec 2026): photo → rows of date + %
  // ⏳ approvals: once Sam / the company approves, the property is added here (once per app start)
  var RQS = 0; function reqSync(D, k, p, redo) { if (RQS || !(p.req || []).length || !window.PLAPI) return; RQS = 1;
    PLAPI.post({ a: 'pl_prop_mine' }).then(function (j) { if (!j || !j.ok) return; var ch = false, ids = (j.L || []).map(function (x) { return x.id });
      (j.L || []).forEach(function (x) { var i = p.req.map(function (r) { return r.id }).indexOf(x.id); if (i < 0) return;
        if (x.st === 'ok' && x.d) { var d = x.d, t = td(), a = { n: d.proj + (d.unit && String(d.proj).indexOf(d.unit) < 0 ? ' · ' + d.unit : ''), cat: 'prop', op: +d.price || 0, v: +d.price || 0, kind: d.kind || 'off', ptype: d.type || 'Apartment', unit: d.unit || '', bought: d.bk || t, auto: 1, r: 5, uid: Math.random().toString(36).slice(2, 8), proof: d.proof || undefined, okBy: 'agent', est: { sz: +d.sz || 0, src: 'Agent', at: t, q: { br: d.br, sz: +d.sz || 0, st: d.kind === 'off' ? 'off' : 'ready' } } }; if (d.pj) a.pj = String(d.pj);
          if (d.rows && d.rows.length) { a.pp = { price: a.op, rows: d.rows.map(function (r) { return { d: r.d, pct: +r.pct, v: Math.round(a.op * r.pct / 100), n: r.n, paid: r.d <= t ? 1 : 0 } }) }; a.pp.cal = 1; try { remind(D, a, true) } catch (e) {} }
          p.assets.push(a); p.req.splice(i, 1); ch = true; if (window.FX && FX.win) FX.win('Approved ✅', a.n + ' is now in your portfolio.'); PLAPI.post({ a: 'pl_prop_done', id: x.id }) }
        else if (x.st === 'no') { var n0 = p.req[i].n; p.req.splice(i, 1); ch = true; PLAPI.post({ a: 'pl_prop_done', id: x.id }); if (window.PLNOTE) PLNOTE('🏠 ' + n0 + ' was not approved', x.nt || 'Your agent could not confirm this purchase. Please talk to them.', { tab: 'port' }) } });
      p.req = p.req.filter(function (r) { return ids.indexOf(r.id) >= 0 || (r.at || '') >= td() }); if (ch) { if (k.save) k.save(); redo() } }).catch(function () {}) }
  // tables read best as columns (psm 4): try that first; a plain-text plan falls back to the normal reading (Sam, 21 Dec 2026)
  function ocr2(src0, msg, cb) { var im = new Image(); im.onload = function () { var W = Math.max(1400, Math.min(2000, im.width)), c = document.createElement('canvas'); c.width = W; c.height = Math.round(im.height * W / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); go(c.toDataURL('image/jpeg', .92)) }; im.onerror = function () { go(src0) }; im.src = src0;
   function go(src) { ocr(src, msg, function (t4, err) { if (t4 == null) return cb(null, err); var R4 = readPlan(t4, td()); if (R4.exact || R4.found >= 4) return cb(t4);
    ocr(src, msg, function (t3) { if (t3 == null) return cb(t4); var R3 = readPlan(t3, td()); cb(R3.exact && !R4.exact || R3.found > R4.found ? t3 : t4) }) }, '4') } }
  function ADMQ() { var me = window.PLAPI && PLAPI.me ? PLAPI.me() : {}; return !!(me && me.admin) }
  function linkAt() { var v = String(window.PLPPAT || ''); if (!v) return ''; var d = /^\d+$/.test(v) ? new Date(+v) : new Date(v); return isNaN(d) ? '' : d.toISOString().slice(0, 10) }
  function readProof(txt) {   // dates, amount and developer printed on an Oqood / booking form / SPA
    US = /\b(0?[1-9]|1[0-2])[\/.\-](1[3-9]|2\d|3[01])[\/.\-]20\d{2}\b/.test(txt) ? 1 : 0;
    var L = String(txt).split(/\n/), ds = [], oq = '', amt = 0, dev = '';
    L.forEach(function (l) { var d = pdate(l); if (d && d >= '2000-01-01' && d <= td()) { ds.push(d); if (/oqood|registration|regist|issue/i.test(l) && !oq) oq = d }
      (l.match(/\d{1,3}(?:,\d{3}){1,3}(?:\.\d{2})?/g) || []).forEach(function (n) { n = +n.replace(/\.\d{2}$/, '').replace(/,/g, ''); if (n >= 100000 && n > amt) amt = n });
      if (!dev) { var m = l.match(/(?:developer|seller|master developer)\s*[:\-]?\s*([A-Za-z][A-Za-z0-9 &.,()\-]{2,60})/i) || l.match(/\b([A-Z][A-Za-z0-9 &.\-]{2,50}(?:L\.?L\.?C|Properties|Developments?|Real Estate))\b/); if (m) dev = m[1].trim() } });
    ds.sort(); return { d: ds[0] || '', oq: oq, amt: amt, dev: dev, at: td() } }
  function freeHTML() { return '<div class="stat" style="text-align:left;margin-top:10px;padding:12px;border:1px solid #ffd23f"><b style="font-size:14px">🔒 Free version: the value you enter</b><div class="sub" style="font-size:12.5px;line-height:1.6;margin-top:4px">' + ADV() + '\'s buyers get the full version:<br>📈 live value from Dubai Land Department sales<br>🏗️ construction % and handover updates<br>💳 payment plan with reminders before every payment<br>🔑 landlord tools: tenant, cheques, renewal, rent increase<br>📊 rents, yield and sales in their building</div><a href="#" data-unl="1" style="color:#ffd23f;font-weight:800;font-size:13px">Unlock with my code ›</a></div>' }
  function scan(src, start, msg, cb) {   // tables read best as columns (psm 4); a plain text plan falls back to the normal reading
    var fin = function (txt) { var R = readPlan(txt, start || td()); R.txt = txt; R.rows = R.exact || (R.found ? build({ price: 0, start: R.o.start || start || td(), book: R.o.book, dur: R.o.dur, each: R.o.each, every: R.o.every, ho: R.o.ho, post: R.o.post, pm: R.o.pm }).map(function (r) { return { d: r.d, pct: r.pct, n: r.n } }) : []); return R };
    ocr(src, msg, function (txt, err) { if (txt == null) return cb(null, err); var R = fin(txt); if (R.exact || R.found >= 3) return cb(R);
      ocr(src, msg, function (t2) { var R2 = t2 == null ? null : fin(t2); cb(R2 && (R2.exact || R2.found > R.found) ? R2 : R) }) }, '4') }
  window.OWN = { ocr: ocr2, readProof: readProof, open: open, badge: badge, section: section, wizard: wizard, remind: remind, scan: scan, data: data, search: function (q) { return DATA ? search(DATA, q) : [] } };
})();
