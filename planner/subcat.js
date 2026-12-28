/* SUBC — the split behind calls, messages and referrals (Sam, 20 Dec 2026).
   📞 Calls: cold / warm / hot / referral calls · 💬 Messages: WhatsApp / SMS / email / other campaign (with its name)
   🤝 Referrals: existing client / company lead or client / friend / friend of a friend (mutual).
   Tapping that tile on the goal meter opens only its own split; in the daily log (Goals end-of-day report and Journal) the row
   expands into its split. Totals stay in the one daily log (plan.log[day][key]); the split is kept beside it in plan.log[day].sb,
   so the statement and the monthly report can show which kind of work brought the results. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var pad = function (n) { return ('0' + n).slice(-2) }, td = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var CATS = {
    call: { t: '📞 Calls', parts: [['cold', '🧊', 'Cold leads'], ['warm', '🌤️', 'Warm leads'], ['hot', '🔥', 'Hot leads'], ['ref', '🤝', 'Referral calls']] },
    msg: { t: '💬 Messages', parts: [['wa', '💬', 'WhatsApp'], ['sms', '📱', 'SMS'], ['email', '✉️', 'Email'], ['camp', '📣', 'Other campaign']] },
    meet: { t: '👥 Viewings & meetings', parts: [['view', '🏠', 'Property viewings'], ['office', '🏢', 'Office meetings'], ['video', '💻', 'Video / Zoom meetings'], ['site', '🏗️', 'Site / sales-gallery visits'], ['prop', '📄', 'Proposals sent']] },   // 👥 the meetings tile gets its own log too (Sam, 26 Dec 2026)
    ref: { t: '🤝 Referrals', parts: [['client', '👤', 'From an existing client'], ['company', '🏢', 'From a company lead / client'], ['friend', '🧑‍🤝‍🧑', 'From a friend'], ['mutual', '🔗', 'From a friend of a friend']] }
  };
  function kindOfName(n) { n = String(n || ''); return /referr/i.test(n) ? 'ref' : /whats|message|\bsms|e-?mail|campaign/i.test(n) ? 'msg' : /\bcall/i.test(n) ? 'call' : /viewing|meeting|proposal/i.test(n) ? 'meet' : '' }
  function kindOfKey(D, key) { var P = D.plan || {}, ck = window.PLCALLKEY ? PLCALLKEY(D) : 'q'; if (key === 'q' || key === ck) return 'call'; if (key === 'meet') return 'meet'; var c = (P.cm || []).filter(function (x) { return x.id === key })[0]; return c ? kindOfName(c.n) : '' }
  function keyOf(D, kind) { var P = D.plan = D.plan || {}; if (kind === 'call') return window.PLCALLKEY ? PLCALLKEY(D) : 'q'; if (kind === 'meet' && P.pro !== 'general') return 'meet'; var cm = P.cm = P.cm || [], c = cm.filter(function (x) { return !x.off && kindOfName(x.n) === kind })[0]; if (!c) { c = { id: 'c_' + kind + Date.now().toString(36), n: kind === 'msg' ? 'Messages' : kind === 'meet' ? 'Meetings' : 'Referrals' }; cm.push(c) } return c.id }
  function get(D, day, kind) { var L = ((D.plan || {}).log || {})[day] || {}; return ((L.sb || {})[kind]) || {} }
  function sum(o) { return Object.keys(o || {}).reduce(function (t, k) { var v = o[k]; return t + (typeof v === 'object' ? sum(v) : +v || 0) }, 0) }
  // add a split to a day; parts = {cold: 3, …}; campaigns = {name: n}
  function add(D, day, kind, parts) { var P = D.plan = D.plan || {}, L = ((P.log = P.log || {})[day] = P.log[day] || {}), sb = L.sb = L.sb || {}, o = sb[kind] = sb[kind] || {};
    Object.keys(parts || {}).forEach(function (k) { if (k === 'campN') { var c = o.campN = o.campN || {}; Object.keys(parts.campN).forEach(function (nm) { c[nm] = Math.max(0, (+c[nm] || 0) + (+parts.campN[nm] || 0)); if (!c[nm]) delete c[nm] }) } else { o[k] = Math.max(0, (+o[k] || 0) + (+parts[k] || 0)); if (!o[k]) delete o[k] } }) }
  function partsOf(o, kind) { var C = CATS[kind], cn = sum(o.campN || {}); return C.parts.map(function (p) { return [p[0], p[1], p[2], p[0] === 'camp' ? Math.max(0, (+o.camp || 0) - cn) : +o[p[0]] || 0] }).filter(function (p) { return p[3] }) }
  function line(D, day, kind) { var o = get(D, day, kind), C = CATS[kind]; if (!C) return ''; var t = partsOf(o, kind).map(function (p) { return p[1] + ' ' + p[2] + ' ' + p[3] }); var cn = o.campN || {}; Object.keys(cn).forEach(function (n) { t.push('📣 ' + n + ' ' + cn[n]) }); return t.join(' · ') }
  function css() { if (document.getElementById('sbcss')) return; var s = document.createElement('style'); s.id = 'sbcss';
    s.textContent = '.sb-r{display:grid;grid-template-columns:1fr auto auto auto;gap:6px;align-items:center;padding:6px 0;border-top:1px solid rgba(128,128,128,.18)}.sb-r span{font-weight:700;font-size:14px}.sb-r b{min-width:34px;text-align:center;font-size:18px}.sb-n{width:64px;text-align:center;font-size:18px;font-weight:800;padding:6px 4px;border-radius:10px;border:1px solid rgba(200,170,90,.55);background:transparent;color:inherit;-moz-appearance:textfield}.sb-n::-webkit-inner-spin-button,.sb-n::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.sb-r .btn{min-width:40px}' +
      '.sb-tl{margin:-2px 0 8px 4px;font:700 12.5px Montserrat,system-ui;opacity:.95}.sb-tl a{color:#D4AF37;font-weight:800;text-decoration:none}.sb-tl button{border:1px dashed rgba(212,175,55,.7);background:rgba(212,175,55,.1);color:#D4AF37;border-radius:99px;padding:5px 12px;font:800 12.5px Montserrat,system-ui}' +
      '.sb-box{margin:4px 0 10px 8px;padding:6px 10px;border-left:3px solid #F3C448;border-radius:8px;background:rgba(243,196,72,.06)}.sb-tg{font:800 12px Montserrat,system-ui;padding:4px 10px;border-radius:99px;border:1px solid rgba(243,196,72,.6);background:transparent;color:#F3C448;margin-left:6px}';
    document.head.appendChild(s) }
  function rowsHTML(kind, o, pre, T) { return CATS[kind].parts.map(function (p) { var so = T ? (p[0] === 'camp' ? (+T.camp || 0) + sum(T.campN) : +T[p[0]] || 0) : null; return '<div class="sb-r"><span>' + p[1] + ' ' + esc(p[2]) + (so != null ? '<small style="display:block;font-size:11.5px;opacity:.7;font-weight:600">Today so far: ' + so + '</small>' : '') + '</span><button type="button" class="btn ghost sm" data-' + pre + '="' + p[0] + '" data-v="-1">−</button><input class="sb-n" type="number" inputmode="numeric" min="0" step="1" aria-label="' + esc(p[2]) + '" data-' + pre + 'v="' + p[0] + '" value="' + (+o[p[0]] || 0) + '"><button type="button" class="btn sm" data-' + pre + '="' + p[0] + '" data-v="1">+</button></div>' + (p[0] === 'camp' ? '<input class="in" data-' + pre + 'cn="1" placeholder="Campaign name, e.g. Golf Trails launch blast" style="margin:2px 0 6px">' : '') + (kind === 'msg' ? tools(p[0]) : '') }).join('') }
  // 📣 under WhatsApp / SMS / Email: the bulk-sending tools (Sam, 21 Dec 2026)
  var MAIL = [['Mailchimp', 'https://mailchimp.com/'], ['Brevo', 'https://www.brevo.com/'], ['Zoho Campaigns', 'https://www.zoho.com/campaigns/']];
  function tools(p) { if (p === 'wa' || p === 'sms') return '<div class="sb-tl"><button type="button" data-sbbulk="' + p + '">📣 Send bulk ' + (p === 'wa' ? 'WhatsApp' : 'SMS') + ' (API) ›</button></div>';
    if (p === 'email') return '<div class="sb-tl">✉️ Email campaign: ' + MAIL.map(function (x) { return '<a href="' + x[1] + '" data-sbmail="1" target="_blank" rel="noopener">' + x[0] + ' ↗</a>' }).join(' · ') + '</div>'; return '' }
  function bindTools(el) { [].forEach.call(el.querySelectorAll('[data-sbbulk]'), function (b) { b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (!window.BULK || !window.PLK) return; var m = document.getElementById('sbq'); if (m) m.remove(); BULK.open(PLK.getD(), PLK, null, b.getAttribute('data-sbbulk')) } });
    [].forEach.call(el.querySelectorAll('[data-sbmail]'), function (a) { a.onclick = function (e) { if (!window.BULK || !BULK.disc) return; e.preventDefault(); e.stopPropagation(); var u = a.href; BULK.disc(function () { try { window.open(u, '_blank', 'noopener') } catch (x) {} }) } }) }
  // the sheet a goal-meter tile opens: only that category's split. done(total, parts)
  function sheet(D, kind, opt, done) {
    css(); opt = opt || {}; var old = document.getElementById('sbq'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'ob-wel'; m.id = 'sbq'; m.setAttribute('data-noclamp', '1'); var o = {}, C = CATS[kind];
    m.innerHTML = '<div style="max-width:420px;margin:0 auto"><h2 style="text-align:center">' + C.t + '</h2><p class="sub" style="text-align:center">' + esc(opt.sub || 'How many of each? It all goes to today\'s daily log.') + '</p>' + (kind === 'call' && window.AUTOCALL ? '<button type="button" class="btn ghost full sm" id="sqauto" style="margin:2px 0 6px">' + (AUTOCALL.on() ? '⚡ Auto-count is on: calls add themselves' : '⚡ Count my calls automatically (Android / Samsung)') + '</button>' : '') + (kind === 'call' && window.CALLSHOT ? '<button type="button" class="btn ghost full sm" id="sqshot" style="margin:2px 0 8px">📸 Count today\'s calls from a screenshot</button>' : '') + rowsHTML(kind, o, 'sq', get(D, td(), kind)) + '<p class="sub" style="font-size:11.5px;text-align:center;margin:4px 0 0">Tap + for the ones you are adding now. They are added to today\'s totals.</p>' +
      '<p class="sub" id="sqt" style="text-align:center;font-weight:800;margin-top:8px">Adding 0</p><button class="btn full" id="sqok">✅ Add to today</button><button class="btn ghost full" id="sqx" style="margin-top:6px">Cancel</button></div>';
    var tot = function () { return CATS[kind].parts.reduce(function (t, p) { return t + (+o[p[0]] || 0) }, 0) };
    [].forEach.call(m.querySelectorAll('[data-sq]'), function (b) { b.onclick = function () { var k2 = b.getAttribute('data-sq'); o[k2] = Math.max(0, (+o[k2] || 0) + (+b.getAttribute('data-v'))); m.querySelector('[data-sqv="' + k2 + '"]').value = o[k2]; m.querySelector('#sqt').textContent = 'Adding ' + tot() } });
    [].forEach.call(m.querySelectorAll('[data-sqv]'), function (e) { e.onfocus = function () { try { e.select() } catch (x) {} }; e.oninput = function () { var k2 = e.getAttribute('data-sqv'); o[k2] = Math.max(0, Math.floor(+e.value || 0)); m.querySelector('#sqt').textContent = 'Adding ' + tot() } });   // typed numbers (Sam, 23 Dec 2026)
    var au = m.querySelector('#sqauto'); if (au) au.onclick = function () { m.remove(); if (opt.close) opt.close(); AUTOCALL.setup() };
    var shotOk = null, sh = m.querySelector('#sqshot'); if (sh) sh.onclick = function () { CALLSHOT.open(D, CATS[kind].parts, function (c, commit) { shotOk = commit; Object.keys(c).forEach(function (k2) { o[k2] = (+o[k2] || 0) + c[k2]; var e = m.querySelector('[data-sqv="' + k2 + '"]'); if (e) e.value = o[k2] }); m.querySelector('#sqt').textContent = 'Adding ' + tot() }) };   // 📸 call log screenshot (Sam, 26 Dec 2026)
    m.querySelector('#sqx').onclick = function () { m.remove(); if (opt.close) opt.close() };
    m.querySelector('#sqok').onclick = function () { var n = tot(); if (!n) { m.remove(); if (opt.close) opt.close(); return } var parts = {}; CATS[kind].parts.forEach(function (p) { if (o[p[0]]) parts[p[0]] = o[p[0]] }); var cn = m.querySelector('[data-sqcn]'); if (parts.camp && cn && cn.value.trim()) { parts.campN = {}; parts.campN[cn.value.trim().slice(0, 40)] = parts.camp } m.remove(); if (shotOk) shotOk(); done(n, parts); if (opt.close) opt.close() };
    m.onclick = function (e) { if (e.target === m) { m.remove(); if (opt.close) opt.close() } };
    bindTools(m); document.body.appendChild(m);
  }
  // goal meter: log a split straight into today's daily log (calls / messages / referrals)
  function logToday(D, kind, n, parts) { var P = D.plan = D.plan || {}, d = td(), key = keyOf(D, kind), L = ((P.log = P.log || {})[d] = P.log[d] || {});
    L[key] = Math.max(+L[key] || 0, P.draft && P.draft.date === d ? +P.draft[key] || 0 : 0) + n; if (P.draft && P.draft.date === d) P.draft[key] = L[key]; add(D, d, kind, parts) }
  // daily-log forms (Goals end-of-day report, Journal): a row expands into its split; each + / − moves the row's total by the same amount
  // rows: [{key, el (row element to put the box after), get(), set(v)}]
  function enhance(D, rows, save) {
    css(); var d = td();
    rows.forEach(function (r) { var kind = kindOfKey(D, r.key); if (!kind || !r.el || r.el.__sb) return; r.el.__sb = 1;
      var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'sb-tg'; tg.textContent = '▸ Split'; var lab = r.el.querySelector('span, .tx') || r.el; lab.appendChild(tg);
      var box = document.createElement('div'); box.className = 'sb-box'; box.setAttribute('data-noclamp', '1'); box.hidden = kind !== 'msg';   /* messages always show WhatsApp / SMS / Email cells with the bulk links (Sam, 21 Dec 2026) */ r.el.parentNode.insertBefore(box, r.el.nextSibling);
      var paint = function () { var o = get(D, d, kind); box.innerHTML = rowsHTML(kind, o, 'sd') + '<p class="sub" style="font-size:11.5px;margin:4px 0 0">Each + / − here also moves the ' + CATS[kind].t.replace(/^\S+\s/, '').toLowerCase() + ' total above.</p>'; bindTools(box);
        [].forEach.call(box.querySelectorAll('[data-sd]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var k2 = b.getAttribute('data-sd'), v = +b.getAttribute('data-v'), cur = +get(D, d, kind)[k2] || 0; if (cur + v < 0) return; var p = {}; p[k2] = v;
          if (k2 === 'camp') { var cn = box.querySelector('[data-sdcn]'); if (cn && cn.value.trim()) { p.campN = {}; p.campN[cn.value.trim().slice(0, 40)] = v } }
          add(D, d, kind, p); r.set(Math.max(0, (+r.get() || 0) + v)); if (save) save(); var keep = box.querySelector('[data-sdcn]') ? box.querySelector('[data-sdcn]').value : ''; paint(); var cn2 = box.querySelector('[data-sdcn]'); if (cn2) cn2.value = keep } });
        [].forEach.call(box.querySelectorAll('[data-sdv]'), function (e) { e.onclick = function (ev) { ev.stopPropagation() }; e.onfocus = function () { try { e.select() } catch (x) {} }; e.onchange = function () { var k2 = e.getAttribute('data-sdv'), cur = +get(D, d, kind)[k2] || 0, nv = Math.max(0, Math.floor(+e.value || 0)), v = nv - cur; if (!v) return; var p = {}; p[k2] = v;   // a typed number: the difference goes into the log
          if (k2 === 'camp') { var cn = box.querySelector('[data-sdcn]'); if (cn && cn.value.trim()) { p.campN = {}; p.campN[cn.value.trim().slice(0, 40)] = v } }
          add(D, d, kind, p); r.set(Math.max(0, (+r.get() || 0) + v)); if (save) save(); var keep = box.querySelector('[data-sdcn]') ? box.querySelector('[data-sdcn]').value : ''; paint(); var cn2 = box.querySelector('[data-sdcn]'); if (cn2) cn2.value = keep } }); };
      tg.onclick = function (e) { e.stopPropagation(); box.hidden = !box.hidden; tg.textContent = box.hidden ? '▸ Split' : '▾ Split'; if (!box.hidden) paint() }; if (!box.hidden) { tg.textContent = '▾ Split'; paint() } });
  }
  // totals of the split over a period (for the statement and the monthly report)
  function totals(D, from, to) { var out = { call: {}, msg: {}, ref: {}, meet: {} }, LG = (D.plan || {}).log || {};
    Object.keys(LG).forEach(function (d) { if (d < from || d > to) return; var sb = (LG[d] || {}).sb || {}; Object.keys(out).forEach(function (k) { var o = sb[k] || {}; Object.keys(o).forEach(function (p) { if (p === 'campN') { var c = out[k].campN = out[k].campN || {}; Object.keys(o.campN).forEach(function (n) { c[n] = (c[n] || 0) + (+o.campN[n] || 0) }) } else out[k][p] = (out[k][p] || 0) + (+o[p] || 0) }) }) });
    return out }
  window.SUBC = { partsOf: partsOf, CATS: CATS, kindOfName: kindOfName, kindOfKey: kindOfKey, keyOf: keyOf, get: get, add: add, line: line, sheet: sheet, logToday: logToday, enhance: enhance, totals: totals, sum: sum };
})();
