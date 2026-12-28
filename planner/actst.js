/* ACTS — 📋 My activity statement (Sam, 20 Dec 2026).
   A day-by-day statement of the work: calls, messages, meetings / viewings, follow-ups, referrals, new leads, EOIs and deals,
   from every place they are logged (end-of-day report, goal tiles, Lead to Deal, EOIs & deals), each counted once (via MREP.source).
   Today / this week / this month / any month, totals against plan, tap a day to see what was logged and where, plus that day's journal.
   Downloads as a PDF (A4) or shares to a manager. Lives in Goals (under the end-of-day report) and in Journal. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') }, pad = function (n) { return ('0' + n).slice(-2) };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var COLS = [['call', '📞', 'Calls'], ['msg', '💬', 'Messages'], ['meet', '👥', 'Meetings'], ['fu', '🔁', 'Follow-ups'], ['ref', '🤝', 'Referrals'], ['lead', '🧲', 'New leads'], ['eoi', '📝', 'EOIs'], ['deal', '✅', 'Deals']];
  var TY = { call: '📞 Call', wa: '💬 WhatsApp', meet: '👥 Meeting', email: '✉️ Email', note: '📝 Note', visit: '🏠 Viewing' };
  function period(k, ym) { var n = new Date(), a, b, t;
    if (k === 'd') { a = b = ymd(n); t = 'Today · ' + n.getDate() + ' ' + MON[n.getMonth()].slice(0, 3) }
    else if (k === 'w') { var s = new Date(n); s.setDate(n.getDate() - ((n.getDay() + 6) % 7)); a = ymd(s); b = ymd(n); t = 'This week · from ' + DN[s.getDay()] + ' ' + s.getDate() + ' ' + MON[s.getMonth()].slice(0, 3) }
    else { var y = ym ? +ym.slice(0, 4) : n.getFullYear(), m = ym ? +ym.slice(5, 7) - 1 : n.getMonth(), e = new Date(y, m + 1, 0); a = ymd(new Date(y, m, 1)); b = ymd(e > n ? n : e); t = MON[m] + ' ' + y + (e > n ? ' (so far)' : '') }
    return { a: a, b: b, t: t } }
  // what was logged on one day, and where
  function detail(D, d) {
    var P = D.plan || {}, L = (P.log || {})[d] || {}, out = [], ck = window.PLCALLKEY ? PLCALLKEY(D) : 'c_calls', cm = P.cm || [];
    var lg = []; if (+L[ck] || +L.q) lg.push(f(Math.max(+L[ck] || 0, +L.q || 0)) + ' calls'); var pl = function (n, w) { return f(n) + ' ' + w + (+n === 1 ? '' : 's') }; if (+L.meet) lg.push(pl(L.meet, 'meeting')); if (+L.raw) lg.push(pl(L.raw, 'lead')); if (+L.eoi) lg.push(pl(L.eoi, 'EOI')); if (+L.deals) lg.push(pl(L.deals, 'deal'));
    cm.forEach(function (c) { if (c.id !== ck && +L[c.id]) lg.push(f(L[c.id]) + ' ' + (+L[c.id] === 1 ? String(c.n || '').toLowerCase().replace(/s$/, '') : String(c.n || '').toLowerCase())) }); if (lg.length) out.push(['🗓️ End-of-day report', lg.join(' · ')]);
    (D.goals || []).concat(D.goal ? [D.goal] : []).forEach(function (g) { var B = g && (g.lad || g.pm); if (!B || !B.params) return; var s = {}; (B.log || []).forEach(function (l) { if (l.d === d) s[l.i] = (s[l.i] || 0) + (+l.n || 0) });
      var t = Object.keys(s).map(function (i) { var p = B.params[i] || {}; return (p.u === 'AED' ? 'AED ' : '') + f(s[i]) + ' ' + String(p.n || '').toLowerCase() }); if (t.length) out.push(['🎯 Goal: ' + String(g.text || '').slice(0, 40), t.join(' · ')]) });
    var C = D.crm || {}, nm = function (o) { var cl = (C.clients || []).filter(function (c) { return c.id === o.cid })[0]; return (cl && (cl.n || cl.name)) || o.n || o.name || o.title || 'a lead' };
    (C.opps || []).forEach(function (o) { (o.acts || []).forEach(function (a) { if (String(a.d || '').slice(0, 10) === d) out.push([(TY[a.type] || '• ' + a.type) + ' · ' + nm(o), (a.out ? a.out : '') + (a.note ? (a.out ? ' · ' : '') + String(a.note).slice(0, 80) : '')]) });
      if (String(o.at || '').slice(0, 10) === d) out.push(['🧲 New lead · ' + nm(o), o.src || '']); if (o.eoi && String(o.eoi.at || '').slice(0, 10) === d) out.push(['📝 EOI · ' + nm(o), o.eoi.proj || '']); if (o.deal && o.deal.st === 'confirmed' && String(o.deal.d || '').slice(0, 10) === d) out.push(['✅ Deal · ' + nm(o), o.deal.proj || '']) });
    (C.tasks || []).forEach(function (t) { if (t.st === 'done' && t.kind !== 'first' && String(t.end || '').slice(0, 10) === d) out.push(['🔁 Follow-up done', t.t || t.n || '']) });
    (P.deals || []).forEach(function (r) { if (r.date === d && (r.t === 'eoi' || r.t === 'deal')) out.push([(r.t === 'eoi' ? '📝 EOI submitted' : '✅ Deal closed') + (r.proj ? ' · ' + r.proj : ''), [r.dev, r.beds, r.unit].filter(Boolean).join(' · ')]) });
    if (window.SUBC) [['call', '📞 Calls split'], ['msg', '💬 Messages split'], ['ref', '🤝 Referrals from']].forEach(function (x) { var t = SUBC.line(D, d, x[0]); if (t) out.push([x[1], t]) });
    var j = (D.journal || []).filter(function (x) { return x.date === d })[0]; if (j && (j.win || j.lesson)) out.push(['✍️ Journal', (j.win ? '🏆 ' + j.win : '') + (j.lesson ? (j.win ? ' · ' : '') + '💡 ' + j.lesson : '')]);
    return out;
  }
  function data(D, pr) {
    var S = window.MREP && MREP.source ? MREP.source(D, pr.a) : { days: {}, tg: {}, wd: [1, 2, 3, 4, 5, 6] }, R = [], tot = {};
    COLS.forEach(function (c) { tot[c[0]] = 0 });
    for (var d = new Date(pr.b); ymd(d) >= pr.a; d.setDate(d.getDate() - 1)) { var k = ymd(d), x = S.days[k] || {}, r = { d: k, dow: d.getDay(), n: d.getDate(), work: (S.wd || []).indexOf(d.getDay()) >= 0 }; COLS.forEach(function (c) { r[c[0]] = +x[c[0]] || 0; tot[c[0]] += r[c[0]] }); r.any = COLS.some(function (c) { return r[c[0]] }); R.push(r) }
    var wd = R.filter(function (r) { return r.work }).length, plan = {}; Object.keys(S.tg || {}).forEach(function (c) { var t = S.tg[c]; plan[c] = Math.round(t.k === 'd' ? t.n * wd : t.k === 'w' ? t.n * wd / Math.max(1, (S.wd || []).length || 6) : t.n * Math.min(1, R.length / 30)) });
    return { R: R, tot: tot, plan: plan, wd: wd, active: R.filter(function (r) { return r.any }).length };
  }
  var CSS = '.at-ov{position:fixed;inset:0;z-index:10200;background:#0B1630;overflow:auto;-webkit-overflow-scrolling:touch;color:#E9EEF8;font-family:Montserrat,system-ui,sans-serif}.at-in{max-width:760px;margin:0 auto;padding:0 12px 40px}' +
      '.at-top{position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 0 8px;background:#0B1630}.at-b{width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;font-size:17px;flex:none}' +
      '.at-ps{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.at-ps button,.at-ps select{padding:9px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit;font:800 13px Montserrat}.at-ps button.on{background:#F3C448;color:#0E1F3D;border-color:#F3C448}.at-ps select option{color:#000}' +
      '.at-h{font:900 22px/1.2 Montserrat;margin:8px 0 2px}.at-tt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0}.at-tt div{border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:8px 4px;text-align:center;background:rgba(255,255,255,.04)}.at-tt i{font-style:normal;font-size:18px;display:block}.at-tt b{display:block;font:900 20px Montserrat}.at-tt small{display:block;font:700 10px Montserrat;opacity:.75}.at-tt em{display:block;font:800 10px Montserrat;font-style:normal;margin-top:2px}' +
      '.at-tb{width:100%;border-collapse:collapse;font-size:12.5px}.at-tb th{font:800 10.5px Montserrat;text-align:center;padding:6px 2px;opacity:.8;position:sticky;top:62px;background:#0B1630}.at-tb td{padding:8px 2px;text-align:center;border-top:1px solid rgba(255,255,255,.08)}.at-tb td:first-child{text-align:left;white-space:nowrap;font-weight:800}.at-tb tr.off td{opacity:.45}.at-tb tr.zero td:first-child{color:#ff8a8a}.at-tb tr.tap{cursor:pointer}.at-tb tr.tot td{font-weight:900;border-top:2px solid rgba(243,196,72,.6)}' +
      '.at-dt td{background:rgba(255,255,255,.04);text-align:left!important;font-weight:600!important;padding:8px 10px!important}.at-dt div{margin:3px 0;font-size:12.5px}.at-dt b{font-weight:800}' +
      '.at-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}.at-act button{padding:14px 8px;border-radius:14px;font:800 14px Montserrat;border:1px solid rgba(243,196,72,.6);background:linear-gradient(180deg,#F3DC97,#C9A23F);color:#0E1F3D}.at-act button.gh{background:rgba(255,255,255,.06);color:inherit}' +
      '.at-pg{width:794px;min-height:1123px;padding:34px 38px;box-sizing:border-box;position:relative;background:#fff;color:#0E1F3D;font-family:Montserrat,Arial,sans-serif}.at-pg h1{font:900 22px Montserrat;margin:0}.at-pg .k{font:800 10px Montserrat;letter-spacing:.12em;text-transform:uppercase;color:#B8860B}.at-pg table{width:100%;border-collapse:collapse;font-size:11px;margin-top:10px}.at-pg th{background:#0E1F3D;color:#fff;padding:6px 3px;font-size:10px}.at-pg td{padding:5px 3px;border-bottom:1px solid #E2E8F2;text-align:center}.at-pg td:first-child{text-align:left;font-weight:700}.at-pg tr.off td{color:#9AA6BA}.at-pg tr.tot td{font-weight:900;background:#F6F1DF;border-top:2px solid #B8860B}.at-pg .dl{font-size:10px;color:#5B6B86;text-align:left;padding:2px 6px 6px 18px}.at-pg .pf{position:absolute;left:38px;right:38px;bottom:16px;display:flex;justify-content:space-between;font:700 9.5px Montserrat;color:#8A97AD}';
  function css() { if (document.getElementById('atcss')) return; var s = document.createElement('style'); s.id = 'atcss'; s.textContent = CSS; document.head.appendChild(s) }
  var nice = function (d) { var x = new Date(d); return DN[x.getDay()] + ' ' + x.getDate() + ' ' + MON[x.getMonth()].slice(0, 3) };
  function open(D, opt) {
    opt = opt || {}; css(); var o = document.getElementById('atov'); if (o) o.remove(); o = document.createElement('div'); o.id = 'atov'; o.className = 'at-ov'; document.body.appendChild(o);
    var st = { k: opt.k || 'm', ym: opt.ym || '', open: {} };
    var months = function () { var out = [], d = new Date(); for (var i = 0; i < 13; i++) { out.push(d.getFullYear() + '-' + pad(d.getMonth() + 1)); d.setMonth(d.getMonth() - 1) } return out };
    var draw = function () {
      var pr = period(st.k, st.ym), X = data(D, pr);
      o.innerHTML = '<div class="at-in"><div class="at-top"><button class="at-b" id="atx" aria-label="Close">✕</button><div style="flex:1;font:800 12px Montserrat;letter-spacing:.1em;color:#F3C448">📋 MY ACTIVITY STATEMENT</div></div>' +
        '<div class="at-ps">' + [['d', 'Today'], ['w', 'This week'], ['m', 'This month']].map(function (x) { return '<button data-pk="' + x[0] + '" class="' + (st.k === x[0] && !st.ym ? 'on' : '') + '">' + x[1] + '</button>' }).join('') + '<select id="atm"><option value="">Pick a month…</option>' + months().map(function (m) { return '<option value="' + m + '"' + (st.ym === m ? ' selected' : '') + '>' + MON[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4) + '</option>' }).join('') + '</select></div>' +
        '<div class="at-h">' + esc(pr.t) + '</div><p class="sub">' + X.active + ' of ' + X.R.length + ' day' + (X.R.length === 1 ? '' : 's') + ' with work logged · ' + X.wd + ' working day' + (X.wd === 1 ? '' : 's') + '</p>' +
        '<div class="at-tt">' + COLS.map(function (c) { var p = X.plan[c[0]]; return '<div><i>' + c[1] + '</i><b>' + f(X.tot[c[0]]) + '</b><small>' + c[2] + '</small>' + (p ? '<em style="color:' + (X.tot[c[0]] >= p ? '#3ce67a' : '#ff9b9b') + '">plan ' + f(p) + '</em>' : '') + '</div>' }).join('') + '</div>' +
        '<table class="at-tb"><tr><th>Day</th>' + COLS.map(function (c) { return '<th title="' + c[2] + '">' + c[1] + '</th>' }).join('') + '</tr>' +
        X.R.map(function (r) { var h = '<tr class="tap' + (!r.work ? ' off' : r.any ? '' : ' zero') + '" data-d="' + r.d + '"><td>' + (st.open[r.d] ? '▾ ' : '▸ ') + DN[r.dow] + ' ' + r.n + '</td>' + COLS.map(function (c) { return '<td>' + (r[c[0]] ? f(r[c[0]]) : '·') + '</td>' }).join('') + '</tr>';
          if (st.open[r.d]) { var L = detail(D, r.d); h += '<tr class="at-dt"><td colspan="' + (COLS.length + 1) + '">' + (L.length ? L.map(function (x) { return '<div><b>' + esc(x[0]) + '</b>' + (x[1] ? ' · ' + esc(x[1]) : '') + '</div>' }).join('') : '<div>Nothing logged' + (r.work ? ' on this working day.' : ' (day off).') + '</div>') + '</td></tr>' } return h }).join('') +
        '<tr class="tot"><td>Total</td>' + COLS.map(function (c) { return '<td>' + f(X.tot[c[0]]) + '</td>' }).join('') + '</tr></table>' +
        '<p class="sub" style="font-size:11.5px;margin-top:8px">Tap a day to see what was logged and where. Red = working day with nothing logged; grey = day off. From your end-of-day reports, goal tiles, Lead to Deal and EOIs & deals, each counted once.</p>' +
        '<div class="at-act"><button id="atpd">⬇️ Download PDF</button><button class="gh" id="atsh">📤 Send to my manager</button></div>' +
        (window.MREP ? '<button class="btn ghost full" id="atmr">📊 Monthly results report (analysis + plan)</button>' : '') + '</div>';
      o.querySelector('#atx').onclick = function () { o.remove() };
      [].forEach.call(o.querySelectorAll('[data-pk]'), function (b) { b.onclick = function () { st.k = b.getAttribute('data-pk'); st.ym = ''; st.open = {}; draw() } });
      o.querySelector('#atm').onchange = function () { if (!this.value) return; st.k = 'm'; st.ym = this.value; st.open = {}; draw() };
      [].forEach.call(o.querySelectorAll('tr.tap'), function (tr) { tr.onclick = function () { var d = tr.getAttribute('data-d'); st.open[d] = !st.open[d]; draw() } });
      o.querySelector('#atpd').onclick = function () { pdf(D, pr, X, false, this) }; o.querySelector('#atsh').onclick = function () { pdf(D, pr, X, true, this) };
      var mr = o.querySelector('#atmr'); if (mr) mr.onclick = function () { o.remove(); MREP.open(D) };
    };
    draw();
  }
  // ---------- PDF ----------
  var LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
  function load(u) { return new Promise(function (ok, no) { if (document.querySelector('script[src="' + u + '"]')) return ok(); var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s) }) }
  function pdf(D, pr, X, share, btn) {
    var old = btn.textContent; btn.textContent = '⏳ Making PDF…'; btn.disabled = true;
    Promise.all(LIBS.map(load)).then(function () {
      var ifr = document.createElement('iframe'); ifr.setAttribute('aria-hidden', 'true'); ifr.style.cssText = 'position:fixed;left:-10000px;top:0;width:820px;height:1200px;border:0'; document.body.appendChild(ifr);
      var dd = ifr.contentDocument, fl = [].map.call(document.querySelectorAll('link[href*="fonts.googleapis"]'), function (l) { return l.outerHTML }).join('');
      dd.open(); dd.write('<!doctype html><html><head><meta charset="utf-8">' + fl + '<style>*{box-sizing:border-box}body{margin:0;background:#fff}' + CSS + '</style></head><body><div id="h" style="width:794px"></div></body></html>'); dd.close();
      var host = dd.getElementById('h'), name = ((D.prof || {}).name || (D.me || {}).name || '').toString().slice(0, 40);
      var head = '<div class="k">Wealth Path Planner · Activity statement</div><h1>' + esc(pr.t) + '</h1><div style="font-size:11px;color:#5B6B86;margin-top:2px">' + (name ? esc(name) + ' · ' : '') + X.active + ' of ' + X.R.length + ' days with work logged · ' + X.wd + ' working days</div>' +
        '<table><tr><th></th>' + COLS.map(function (c) { return '<th>' + c[1] + ' ' + c[2] + '</th>' }).join('') + '</tr><tr class="tot"><td>Total</td>' + COLS.map(function (c) { return '<td>' + f(X.tot[c[0]]) + '</td>' }).join('') + '</tr>' + (Object.keys(X.plan).length ? '<tr><td>Plan</td>' + COLS.map(function (c) { return '<td>' + (X.plan[c[0]] ? f(X.plan[c[0]]) : '–') + '</td>' }).join('') + '</tr>' : '') + '</table>';
      var th = '<tr><th>Day</th>' + COLS.map(function (c) { return '<th>' + c[1] + '</th>' }).join('') + '</tr>';
      var rows = X.R.slice().reverse().map(function (r) { var L = detail(D, r.d).filter(function (x) { return !/^✍️/.test(x[0]) }); return '<tr class="' + (r.work ? '' : 'off') + '"><td>' + nice(r.d) + '</td>' + COLS.map(function (c) { return '<td>' + (r[c[0]] ? f(r[c[0]]) : '·') + '</td>' }).join('') + '</tr>' + (L.length ? '<tr><td colspan="' + (COLS.length + 1) + '" class="dl">' + L.slice(0, 6).map(function (x) { return esc(x[0]) + (x[1] ? ': ' + esc(String(x[1]).slice(0, 70)) : '') }).join(' · ') + (L.length > 6 ? ' · +' + (L.length - 6) + ' more' : '') + '</td></tr>' : '') });
      var pages = [], pg, tb, H = 1123 - 46, nw = function (first) { pg = dd.createElement('div'); pg.className = 'at-pg'; pg.innerHTML = (first ? head : '<div class="k">' + esc(pr.t) + ' · continued</div>') + '<table>' + th + '</table>'; host.appendChild(pg); tb = pg.querySelectorAll('table'); tb = tb[tb.length - 1]; pages.push(pg) };
      var go2 = function () { nw(1); rows.forEach(function (h) { var t = dd.createElement('tbody'); t.innerHTML = h; tb.appendChild(t); if (tb.getBoundingClientRect().bottom - pg.getBoundingClientRect().top > H - 30 && tb.querySelectorAll('tbody').length > 1) { tb.removeChild(t); nw(0); tb.appendChild(t) } });
        pages.forEach(function (p, i) { var ft = dd.createElement('div'); ft.className = 'pf'; ft.innerHTML = '<span>Wealth Path Planner · My activity statement · ' + esc(pr.t) + '</span><span>' + (i + 1) + ' / ' + pages.length + '</span>'; p.appendChild(ft) });
        var doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' }), i = 0;
        var next = function () { if (i >= pages.length) return done(); window.html2canvas(pages[i], { scale: 2, backgroundColor: '#ffffff' }).then(function (cv) { if (i) doc.addPage(); doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 595.28, 841.89); i++; next() }) };
        var done = function () { ifr.remove(); btn.textContent = old; btn.disabled = false; var fn = 'Activity-statement-' + pr.t.replace(/[^\w]+/g, '-').replace(/-+$/, '') + '.pdf', blob = doc.output('blob'), file = null; try { file = new File([blob], fn, { type: 'application/pdf' }) } catch (e) {}
          if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Activity statement · ' + pr.t, text: 'My activity statement: ' + pr.t + '.' }).catch(function () {}); return } doc.save(fn) };
        next() };
      var fr = dd.fonts && dd.fonts.ready ? dd.fonts.ready : Promise.resolve(); Promise.race([fr, new Promise(function (r) { setTimeout(r, 2500) })]).then(function () { setTimeout(go2, 150) });
    }).catch(function () { btn.textContent = old; btn.disabled = false; alert('The PDF maker couldn\'t load. Check the internet connection and try again.') });
  }
  // the card (Goals and Journal)
  function card(D) { var pr = period('d'), X = data(D, pr), W = data(D, period('w')), t = X.tot, w = W.tot;
    return '<div class="h2">📋 My activity statement</div><p class="sub">Every day\'s calls, messages, meetings, follow-ups, EOIs and deals in one statement. Download it as a PDF or send it to your manager.</p>' +
      '<div class="stat" style="margin:8px 0;text-align:left"><small>Today</small><b style="font-size:15px">📞 ' + f(t.call) + ' · 💬 ' + f(t.msg) + ' · 👥 ' + f(t.meet) + ' · 📝 ' + f(t.eoi) + ' · ✅ ' + f(t.deal) + '</b><small>This week: 📞 ' + f(w.call) + ' · 👥 ' + f(w.meet) + ' · 📝 ' + f(w.eoi) + ' · ✅ ' + f(w.deal) + '</small></div>' +
      '<div class="grid2"><button class="btn" data-acts="m">📋 Open my statement</button><button class="btn ghost" data-acts="pdf">⬇️ Download PDF</button></div>' }
  function bind(el, D) { [].forEach.call(el.querySelectorAll('[data-acts]'), function (b) { b.onclick = function () { open(D, { k: 'm' }); if (b.getAttribute('data-acts') === 'pdf') setTimeout(function () { var p = document.getElementById('atpd'); if (p) p.click() }, 50) } }) }
  // 📝 the daily log, also in Journal (Sam, 20 Dec 2026): the very same end-of-day report as in Goals. It writes to the same daily log
  // (plan.log + the report draft), so Goals, Journal, the goal meter pop-ups, the statement and the monthly report all show one set of numbers.
  function dlogHTML(D) {
    var P = D.plan || {}, t = ymd(new Date()), L = (P.log || {})[t] || {}, DR = P.draft && P.draft.date === t ? P.draft : null, cm = (P.cm || []).filter(function (c) { return !c.off }), gen = P.pro === 'general';
    var val = function (k) { return Math.max(+L[k] || 0, DR ? +DR[k] || 0 : 0) };
    var rows = (gen ? [] : [['raw', '🧲 Leads received'], ['q', '📞 Conversations / calls'], ['meet', '👥 Meetings / viewings']]).concat(cm.map(function (c) { return [c.id, '• ' + c.n] }));
    var X = data(D, period('d')).tot, sub = P.sub && P.sub[t];
    return '<div class="h2">📝 Today\'s daily log</div><p class="sub">The same end-of-day report as in Goals: whatever you log here, in Goals or in the goal meter goes to one daily log, your statement and your monthly report.</p>' + '<button class="btn ghost sm" data-dlall="1" style="margin:2px 0 8px">✏️ A number is wrong? Fix it</button>' +
      rows.map(function (r) { return '<div class="li" style="align-items:center"><span class="tx">' + esc(r[1]) + '</span><button class="btn ghost sm" data-dl="' + r[0] + '" data-v="-1" aria-label="Less">−</button><input class="sb-n" type="number" inputmode="numeric" min="0" step="1" aria-label="' + esc(r[1]) + '" data-dlv="' + r[0] + '" value="' + val(r[0]) + '" style="width:64px;text-align:center;font-size:18px;font-weight:800"><button class="btn sm" data-dl="' + r[0] + '" data-v="1" aria-label="More">+</button></div>' }).join('') +
      (gen && !cm.length ? '<p class="sub">Add your own numbers in Goals first (e.g. Calls made).</p>' : '') +
      '<p class="sub" style="margin:8px 0">Today in total, from everywhere: 📞 ' + f(X.call) + ' · 💬 ' + f(X.msg) + ' · 👥 ' + f(X.meet) + ' · 🔁 ' + f(X.fu) + ' · 📝 ' + f(X.eoi) + ' EOI · ✅ ' + f(X.deal) + ' deal' + (X.deal === 1 ? '' : 's') + '</p>' +
      (gen ? '' : '<div class="grid2"><button class="btn ghost sm" data-dlg="eoi">📝 EOI submitted</button><button class="btn ghost sm" data-dlg="deal">🤝 Deal closed</button></div>') +
      '<button class="btn full" data-dls="1" style="margin-top:10px">✅ Submit my end-of-day report</button><p class="sub" data-dlm="1" style="font-size:12px;margin-top:6px">' + (sub ? '✅ Submitted at ' + new Date(sub).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '. Submit again any time before midnight.' : 'Not submitted today yet.') + '</p>' }
  // 🛠️ every number saved for today, including ones no row shows, each one can be typed over (Sam, 28 Dec 2026)
  function fixAll(k) { var D = window.PLK && PLK.getD ? PLK.getD() : null; if (!D) return; var P = D.plan = D.plan || {}, t = ymd(new Date()), L = (P.log = P.log || {})[t] = (P.log || {})[t] || {}, DR = P.draft && P.draft.date === t ? P.draft : null, ck = window.PLCALLKEY ? PLCALLKEY(D) : '';
    var nm = function (key) { var B = { raw: '🧲 Leads received', q: '📞 Conversations / calls', meet: '👥 Meetings / viewings', deals: '🤝 Deals', eoi: '📝 EOIs' }; if (B[key]) return B[key]; var c = (P.cm || []).filter(function (x) { return x.id === key })[0]; return c ? '• ' + c.n + (c.off ? ' (hidden)' : '') : key };
    var keys = {}; Object.keys(L).forEach(function (x) { if (typeof L[x] !== 'object') keys[x] = 1 }); if (DR) Object.keys(DR).forEach(function (x) { if (x !== 'date' && typeof DR[x] !== 'object') keys[x] = 1 }); if (ck) keys[ck] = 1;
    var list = Object.keys(keys), m = document.createElement('div'); m.className = 'ov'; m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px';
    m.innerHTML = '<div class="card" style="max-width:440px;width:100%;margin:0;max-height:85vh;overflow:auto"><div class="h2">🛠️ Today\'s numbers</div><p class="sub">Every number saved for today. Type the right number over a wrong one and tap Save. ⭐ = the calls number the goal meter shows.</p>' +
      list.map(function (x) { var v = Math.max(+L[x] || 0, DR ? +DR[x] || 0 : 0); return '<div class="li" style="align-items:center"><span class="tx">' + esc(nm(x)) + (x === ck ? ' ⭐' : '') + '</span><input class="in" type="number" inputmode="numeric" min="0" data-fx="' + esc(x) + '" value="' + v + '" style="width:90px;text-align:center;font-weight:800"></div>' }).join('') +
      '<button class="btn full" data-fxok="1" style="margin-top:10px">Save</button><button class="btn ghost full" data-fxx="1" style="margin-top:6px">Close</button></div>';
    document.body.appendChild(m); m.querySelector('[data-fxx]').onclick = function () { m.remove() };
    m.querySelector('[data-fxok]').onclick = function () { var D2 = PLK.getD(), P2 = D2.plan = D2.plan || {}, L2 = (P2.log = P2.log || {})[t] = P2.log[t] || {}; if (!P2.draft || P2.draft.date !== t) P2.draft = { date: t };
      [].forEach.call(m.querySelectorAll('[data-fx]'), function (e) { var x = e.getAttribute('data-fx'), v = Math.max(0, Math.floor(+e.value || 0)); L2[x] = v; P2.draft[x] = v });
      m.remove(); if (k && k.save) k.save(); else if (PLK.save) PLK.save(); if (window.PLDOCK) try { PLDOCK() } catch (e) {} try { PLK.go('jr') } catch (e) {} if (window.FX && FX.toast) FX.toast('✅ Fixed') } }
  function dlogBind(el, D, k) {
    var P = D.plan = D.plan || {}, t = ymd(new Date());
    var setV = function (key, v) { try { var D2 = window.PLK && PLK.getD && PLK.getD(); if (D2 && D2 !== D) { D = D2; P = D.plan = D.plan || {} } } catch (x) {} P.log = P.log || {};   /* always write into the app's current data: a sync from another device can swap it while this card is open (Sam, 28 Dec 2026) */ var L = P.log[t] = P.log[t] || {}; if (!P.draft || P.draft.date !== t) P.draft = { date: t, raw: +L.raw || 0, q: +L.q || 0, meet: +L.meet || 0 }; L[key] = v; P.draft[key] = v; if (k && k.save) k.save() };
    [].forEach.call(el.querySelectorAll('[data-dl]'), function (b) { b.onclick = function () { var key = b.getAttribute('data-dl'), cur = +(el.querySelector('[data-dlv="' + key + '"]').value) || 0, v = Math.max(0, cur + (+b.getAttribute('data-v'))); setV(key, v); el.querySelector('[data-dlv="' + key + '"]').value = v } });
    [].forEach.call(el.querySelectorAll('[data-dlv]'), function (iv) { iv.onfocus = function () { try { iv.select() } catch (x) {} }; iv.onchange = function () { var v = Math.max(0, Math.floor(+iv.value || 0)); iv.value = v; setV(iv.getAttribute('data-dlv'), v); if (window.PLDOCK) try { PLDOCK() } catch (x) {} }; iv.oninput = function () { if (iv.value === '') return; setV(iv.getAttribute('data-dlv'), Math.max(0, Math.floor(+iv.value || 0))) } });   // ✍️ type the number straight in (Sam, 28 Dec 2026)
    if (window.SUBC) try { SUBC.enhance(D, [].map.call(el.querySelectorAll('[data-dlv]'), function (bv) { var key = bv.getAttribute('data-dlv'); return { key: key, el: bv.closest('.li'), get: function () { return +bv.value || 0 }, set: function (v) { setV(key, v); bv.value = v } } }), k && k.save) } catch (e) {}
    var fa = el.querySelector('[data-dlall]'); if (fa) fa.onclick = function () { fixAll(k) };
    var sb = el.querySelector('[data-dls]'); if (sb) sb.onclick = function () { P.sub = P.sub || {}; P.sub[t] = new Date().toISOString(); if (k && k.save) k.save(); var m = el.querySelector('[data-dlm]'); if (m) m.textContent = '✅ Submitted at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '. Your Goals, goal meter and statement show the same numbers.'; if (window.FX && FX.pop) try { FX.pop() } catch (e) {} };
    [].forEach.call(el.querySelectorAll('[data-dlg]'), function (b) { b.onclick = function () { var w = b.getAttribute('data-dlg'); if (window.PLAN && PLAN.pipe && window.PLK && PLK.getD) { var D2 = PLK.getD(), k2 = { save: PLK.save, go: PLK.go, cur: '__stay' }; if (w === 'eoi') PLAN.pipe(D2, k2, 'eoi', { add: 1 }); else PLAN.pipe(D2, k2, 'deal', { pick: 1 }); return }   // the same deal / EOI forms as Money › Income (Sam, 24 Dec 2026)
      if (window.PLGO) PLGO('plan'); else if (window.PLK && PLK.go) PLK.go('plan'); setTimeout(function () { var x = document.querySelector('[data-gn="' + w + '"]'); if (x) { x.scrollIntoView({ behavior: 'smooth', block: 'center' }); x.click() } }, 600) } });
  }
  window.ACTS = { fix: function () { fixAll(window.PLK ? { save: PLK.save } : null) }, open: open, card: card, bind: bind, detail: detail, data: data, dlogHTML: dlogHTML, dlogBind: dlogBind };
})();
