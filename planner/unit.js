/* UNIT — 🏠 unit details of a deal + 🔖 share with the buyer (Sam, 21 Dec 2026).
   Agent: when an EOI becomes a deal, a standard form asks for project, unit no., unit type, size, price, booking date and the
   payment plan. Known projects (Palm Springs – Aliso 8) fill the unit types and the plan in one tap; others are typed.
   "🔗 Share with client" saves ONLY the unit details on the server (encrypted) under the lead reference + a random PIN.
   Buyer: logged in to their own Planner, opens the link or types the code in "Add my property" → the form fills → they check and
   save it themselves → it is an off-plan asset with the payment plan and reminders. One use, 30 days. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var num = function (v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 };
  var td = function () { return new Date().toLocaleDateString('en-CA') };
  var nice = function (d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) } catch (e) { return d } };
  var api = function (d) { return window.PLAPI ? PLAPI.post(d) : Promise.reject(new Error('no api')) };
  // ---------- known projects: unit types + the developer's payment plan ----------
  // Aliso 8 schedule from the SPA Sam shared (21 Dec 2026); sizes and "from" prices from public listings, edited per unit.
  var PRE = [{ id: 'aliso8', re: /aliso\s*-?\s*(8|eight)\b/i, hint: /palm\s*springs?|aliso/i, proj: 'Palm Springs – Aliso 8', dev: 'Nakheel', area: 'Palm Springs, Jebel Ali', ho: '2030-11-15', ptype: 'Townhouse',
    types: [{ k: '3', n: '3BR townhouse · G+1 (mid)', br: 3, sz: 2328, fr: 3800000 }, { k: '4a', n: '4BR townhouse Type 1 · G+1 (corner)', br: 4, sz: 2672, fr: 4600000 }, { k: '4b', n: '4BR townhouse Type 2 · G+2 (corner)', br: 4, sz: 3115, fr: 5200000 }],
    plan: { n: 'Aliso 8 · 60/40', rows: [['', 10, 'Booking / down payment'], ['2027-05-15', 10, 'Instalment 2'], ['2027-10-15', 10, 'Instalment 3'], ['2028-03-15', 10, 'Instalment 4'], ['2028-08-15', 10, 'Instalment 5'], ['2029-01-15', 5, 'Instalment 6'], ['2029-06-15', 5, 'Instalment 7'], ['2030-11-15', 40, 'On handover (100% construction)']] } }];
  function preOf(s, loose) { s = String(s || ''); return PRE.filter(function (p) { return p.re.test(s) || (loose && p.hint.test(s)) })[0] || null }
  function css() { if (document.getElementById('udcss')) return; var s = document.createElement('style'); s.id = 'udcss';
    s.textContent = '.ud-ch{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ud-ch button{border:1px solid rgba(212,175,55,.55);background:rgba(212,175,55,.08);color:inherit;border-radius:12px;padding:8px 10px;font:700 13px/1.3 Montserrat,system-ui;text-align:left}.ud-ch button.on{background:linear-gradient(180deg,#F3DC97,#C9A23F);color:#0E1F3D;border-color:#C9A23F}.ud-ch small{display:block;font-weight:600;opacity:.75}' +
      '.ud-pl{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}.ud-pl td{padding:5px 4px;border-bottom:1px solid rgba(128,128,128,.18)}.ud-pl td:last-child{text-align:right;font-weight:800}.ud-pl input{width:100%;min-width:0;padding:6px;border-radius:8px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;font:inherit}' +
      '.ud-ok{padding:10px 12px;border-radius:12px;background:rgba(60,230,122,.12);border:1px solid rgba(60,230,122,.5);font:700 13px/1.45 Montserrat,system-ui;margin:8px 0}.ud-code{font:900 22px/1.2 Montserrat,system-ui;letter-spacing:2px;color:#D4AF37;text-align:center;margin:6px 0}';
    document.head.appendChild(s) }
  function modal(id) { css(); var o = document.getElementById(id); if (o) o.remove(); o = document.createElement('div'); o.className = 'ob-wel'; o.id = id; o.setAttribute('data-noclamp', '1'); o.style.zIndex = '10050'; document.body.appendChild(o); return o }
  function rowsFor(u) { var P = +u.price || 0, b = u.bk || td(); return (u.rows || []).map(function (r) { var d = r.d || b; return { d: d, pct: +r.pct || 0, v: Math.round(P * (+r.pct || 0) / 100), n: r.n || '' } }) }
  function planHTML(u, edit) { var R = rowsFor(u), tot = R.reduce(function (t, r) { return t + r.pct }, 0);
    return '<table class="ud-pl"><tbody>' + R.map(function (r, i) { return '<tr><td>' + (edit ? '<input type="date" data-udd="' + i + '" value="' + esc((u.rows[i] || {}).d || '') + '" placeholder="booking">' : esc(r.d === (u.bk || td()) && !(u.rows[i] || {}).d ? 'On booking · ' + nice(r.d) : nice(r.d))) + '<br><small class="sub">' + esc(r.n) + '</small></td><td style="width:70px">' + (edit ? '<input inputmode="decimal" data-udp="' + i + '" value="' + r.pct + '">' : r.pct + '%') + '</td><td>' + (r.v ? 'AED ' + fmt(r.v) : '') + (edit ? ' <button type="button" class="btn ghost sm" data-udx="' + i + '" style="padding:2px 8px">✕</button>' : '') + '</td></tr>' }).join('') +
      '<tr><td><b>Total</b></td><td><b' + (Math.abs(tot - 100) > 0.01 ? ' style="color:#ff9f43"' : '') + '>' + Math.round(tot * 100) / 100 + '%</b></td><td>' + (+u.price ? 'AED ' + fmt(u.price) : '') + '</td></tr>' + (+u.price ? '<tr><td colspan="2"><small class="sub">+ 4% DLD at booking</small></td><td>AED ' + fmt(u.price * 0.04) + '</td></tr>' : '') + '</tbody></table>' }
  // ---------- agent: the deal's unit form ----------
  function open(D, k, x, opt) { opt = opt || {}; var p = (D.plan = D.plan || {}), o = modal('udov');
    var u = x.ud = x.ud || {}; if (!u.proj) { var pr0 = preOf(x.proj); u.proj = pr0 ? pr0.proj : (x.proj || ''); u.dev = (pr0 && pr0.dev) || x.dev || ''; u.unit = x.unit || ''; u.price = +x.amt || +x.price || 0; u.bk = x.date || td(); if (pr0) { u.pre = pr0.id; u.area = pr0.area; u.ho = pr0.ho; u.ptype = pr0.ptype } }
    u.rows = u.rows || []; var st = { msg: '' };
    var lref = function () { var lo = x.crm && D.crm ? (D.crm.opps || []).filter(function (q) { return q.id === x.crm })[0] : null; return (lo && lo.xref && lo.xref.no) || '' };
    var draw = function () { var P = u.pre ? PRE.filter(function (z) { return z.id === u.pre })[0] : preOf(u.proj, true), exact = P && (u.pre === P.id || P.re.test(u.proj));
      var h = '<div style="max-width:500px;margin:0 auto;text-align:left"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🏠 Unit & payment plan</h2><button type="button" class="btn ghost sm" id="udx">✕</button></div>' +
        '<p class="sub" style="margin:4px 0 10px">' + (opt.fresh ? '🤝 Deal recorded. ' : '') + 'Fill the unit once. Then 🔗 share it with your client: their Planner fills it in for them.</p>' +
        '<label class="lbl">Project</label><input class="in" id="udpj" value="' + esc(u.proj) + '" placeholder="e.g. Palm Springs – Aliso 8">' +
        (P && !exact ? '<div class="ud-ch"><button type="button" id="udpre"><b>✨ ' + esc(P.proj) + ' (' + esc(P.dev) + ')?</b><small>Tap to use its unit types and payment plan</small></button></div>' : '') +
        '<div class="grid2"><div><label class="lbl">Developer</label><input class="in" id="uddv" value="' + esc(u.dev || '') + '"></div><div><label class="lbl">Unit number</label><input class="in" id="udun" value="' + esc(u.unit || '') + '" placeholder="e.g. ALS8-114"></div></div>';
      if (P && exact) h += '<label class="lbl">Unit type</label><div class="ud-ch">' + P.types.map(function (t) { return '<button type="button" data-udt="' + t.k + '" class="' + (u.tk === t.k ? 'on' : '') + '"><b>' + esc(t.n) + '</b><small>≈ ' + fmt(t.sz) + ' sq ft · from AED ' + fmt(t.fr) + '</small></button>' }).join('') + '</div>';
      else h += '<div class="grid2"><div><label class="lbl">Unit type</label><input class="in" id="udty" value="' + esc(u.type || '') + '" placeholder="e.g. 2BR apartment"></div><div><label class="lbl">Bedrooms</label><select class="sel" id="udbr">' + [0, 1, 2, 3, 4, 5].map(function (b) { return '<option value="' + b + '"' + ((+u.br || 0) === b ? ' selected' : '') + '>' + (b ? b + (b === 5 ? '+' : '') + ' BR' : 'Studio') + '</option>' }).join('') + '</select></div></div>';
      h += '<div class="grid2"><div><label class="lbl">Size (sq ft)</label><input class="in" inputmode="decimal" id="udsz" value="' + (+u.sz || '') + '"></div><div><label class="lbl">Unit price (AED)</label><input class="in" inputmode="numeric" id="udpr" value="' + (+u.price || '') + '"></div></div>' +
        '<div class="grid2"><div><label class="lbl">Booking date</label><input class="in" type="date" id="udbk" value="' + esc(u.bk || td()) + '"></div><div><label class="lbl">Handover</label><input class="in" type="date" id="udho" value="' + esc(u.ho || '') + '"></div></div>' +
        '<label class="lbl" style="margin-top:10px">Payment plan</label>' + (P && exact ? '<div class="ud-ch"><button type="button" id="udpp" class="' + (u.plan === P.id ? 'on' : '') + '"><b>📅 ' + esc(P.plan.n) + '</b><small>' + P.plan.rows.map(function (r) { return r[1] + '%' }).join(' · ') + '</small></button></div>' : '') +
        (u.rows.length ? planHTML(u, !(P && exact && u.plan === P.id)) : '<p class="sub" style="font-size:12.5px">' + (P && exact ? 'Tap the plan above, or ' : '') + 'add the instalments below (date + %).</p>') +
        (P && exact && u.plan === P.id ? '' : '<button type="button" class="btn ghost sm" id="udadd">＋ Add an instalment</button>') +
        '<div class="row" style="gap:6px;margin-top:12px"><button type="button" class="btn" id="udsv" style="flex:1">💾 Save</button><button type="button" class="btn" id="udsh" style="flex:1.4">🔗 Share with client</button></div>' +
        (u.sh && u.sh.code ? shareHTML(u) : '') + (st.msg ? '<div class="ud-ok">' + st.msg + '</div>' : '') +
        '<p class="sub" style="font-size:11.5px;margin-top:10px">🔒 Sharing sends only the unit details above (no client name, phone or commission). The code works once and expires in 30 days.</p></div>';
      o.innerHTML = h; bind(P, exact) };
    var keep = function () { var g = function (id) { var e = o.querySelector('#' + id); return e ? e.value : null };
      if (g('udpj') != null) u.proj = g('udpj').trim(); if (g('uddv') != null) u.dev = g('uddv').trim(); if (g('udun') != null) u.unit = g('udun').trim(); if (g('udty') != null) u.type = g('udty').trim(); if (g('udbr') != null) u.br = +g('udbr');
      if (g('udsz') != null) u.sz = num(g('udsz')); if (g('udpr') != null) u.price = num(g('udpr')); if (g('udbk') != null) u.bk = g('udbk') || td(); if (g('udho') != null) u.ho = g('udho');
      [].forEach.call(o.querySelectorAll('[data-udd]'), function (e) { var r = u.rows[+e.getAttribute('data-udd')]; if (r) r.d = e.value });
      [].forEach.call(o.querySelectorAll('[data-udp]'), function (e) { var r = u.rows[+e.getAttribute('data-udp')]; if (r) r.pct = num(e.value) }) };
    var save = function () { keep(); x.ud = u; if (u.unit) x.unit = u.unit; if (u.proj && !x.proj) x.proj = u.proj; if (u.dev && !x.dev) x.dev = u.dev; if (+u.price && !+x.amt) x.amt = u.price; if (u.br != null && !x.beds) x.beds = u.br ? u.br + 'BR' : 'Studio'; try { k.save() } catch (e) {} };
    function bind(P, exact) { var q = function (s) { return o.querySelector(s) };
      q('#udx').onclick = function () { keep(); save(); o.remove(); if (opt.done) opt.done() };
      if (q('#udpre')) q('#udpre').onclick = function () { keep(); u.pre = P.id; u.proj = P.proj; u.dev = P.dev; u.area = P.area; u.ho = u.ho || P.ho; u.ptype = P.ptype; draw() };
      if (q('#udpj')) q('#udpj').onchange = function () { keep(); var z = preOf(u.proj); u.pre = z ? z.id : ''; if (z) { u.dev = u.dev || z.dev; u.ho = u.ho || z.ho; u.area = z.area; u.ptype = z.ptype } draw() };
      [].forEach.call(o.querySelectorAll('[data-udt]'), function (b) { b.onclick = function () { keep(); var t = P.types.filter(function (z) { return z.k === b.getAttribute('data-udt') })[0]; u.tk = t.k; u.type = t.n; u.br = t.br; u.sz = t.sz; if (!+u.price) u.price = t.fr; draw() } });
      if (q('#udpp')) q('#udpp').onclick = function () { keep(); u.plan = P.id; u.rows = P.plan.rows.map(function (r) { return { d: r[0], pct: r[1], n: r[2] } }); if (!u.ho) u.ho = P.ho; draw() };
      if (q('#udadd')) q('#udadd').onclick = function () { keep(); u.plan = ''; var left = 100 - u.rows.reduce(function (t, r) { return t + (+r.pct || 0) }, 0); u.rows.push({ d: u.rows.length ? '' : '', pct: Math.max(0, Math.round(left * 100) / 100), n: u.rows.length ? 'Instalment ' + (u.rows.length + 1) : 'Booking / down payment' }); draw() };
      [].forEach.call(o.querySelectorAll('[data-udx]'), function (b) { b.onclick = function () { keep(); u.rows.splice(+b.getAttribute('data-udx'), 1); u.plan = ''; draw() } });
      ['udpr', 'udbk'].forEach(function (id) { var e = q('#' + id); if (e) e.onchange = function () { keep(); draw() } });
      q('#udsv').onclick = function () { save(); st.msg = '✅ Saved on this deal.'; draw() };
      q('#udsh').onclick = function () { save(); var miss = []; if (!u.proj) miss.push('project'); if (!+u.price) miss.push('unit price'); if (!u.rows.length) miss.push('payment plan'); var tot = u.rows.reduce(function (t, r) { return t + (+r.pct || 0) }, 0);
        if (miss.length) { alert('Please add the ' + miss.join(', ') + ' first.'); return } if (Math.abs(tot - 100) > 0.5 && !confirm('The payment plan adds up to ' + tot + '%, not 100%. Share anyway?')) return;
        var dat = { v: 1, proj: u.proj, dev: u.dev || '', area: u.area || '', unit: u.unit || '', type: u.type || '', ptype: u.ptype || '', br: u.br, sz: +u.sz || 0, price: +u.price, bk: u.bk || td(), ho: u.ho || '', plan: u.plan ? (PRE.filter(function (z) { return z.id === u.plan })[0] || {}).plan.n : '', rows: rowsFor(u).map(function (r) { return { d: r.d, pct: r.pct, n: r.n } }), from: (window.PLAPI && PLAPI.me && (PLAPI.me() || {}).name) || '' };
        var b = this; b.disabled = true; b.textContent = '⏳ Creating…';
        api({ a: 'pl_unit_put', ref: lref() || 'U', old: (u.sh && u.sh.code) || '', d: JSON.stringify(dat) }).then(function (j) { if (j && j.ok) { u.sh = { code: j.code, exp: j.exp, at: Date.now() }; save(); st.msg = '' } else alert(j && j.err === 'enc' ? 'Secure storage is not switched on yet. Please tell Sam.' : 'Could not create the code. Please try again.'); draw() }).catch(function () { alert('No connection. Try again.'); draw() }) };
      if (q('#udcp')) q('#udcp').onclick = function () { var t = msgOf(u); try { navigator.clipboard.writeText(t); st.msg = '📋 Copied. Paste it in WhatsApp to your client.' } catch (e) { prompt('Copy this:', t) } draw() };
      if (q('#udwa')) q('#udwa').onclick = function () { try { window.open('https://wa.me/?text=' + encodeURIComponent(msgOf(u)), '_blank', 'noopener') } catch (e) {} };
      if (q('#udcx')) q('#udcx').onclick = function () { if (!confirm('Cancel this code? Your client will not be able to use it.')) return; api({ a: 'pl_unit_del', code: u.sh.code }).then(function () { delete u.sh; save(); draw() }) } }
    draw() }
  function link(code) { return location.origin + '/planner/?unit=' + encodeURIComponent(code) }
  function msgOf(u) { return 'Hi! Your new property is ready to add to your Wealth Path Planner 🏠\n\n' + u.proj + (u.unit ? ' · Unit ' + u.unit : '') + '\n\nTap this link (log in first if asked):\n' + link(u.sh.code) + '\n\nOr in the Planner: Portfolio › My properties › 🔖 I have a code from my agent, and type: ' + u.sh.code + '\n\nIt fills in your unit, price and payment plan with reminders. Check it and tap Save. The code works once.' }
  function shareHTML(u) { var used = u.sh.used; return '<div class="ud-ok" style="text-align:center">🔖 Your client\'s code<div class="ud-code">' + esc(u.sh.code) + '</div><small>Valid until ' + nice(new Date(u.sh.exp).toLocaleDateString('en-CA')) + '</small></div>' +
      '<div class="row" style="gap:6px"><button type="button" class="btn ghost sm" id="udwa" style="flex:1">💬 Send on WhatsApp</button><button type="button" class="btn ghost sm" id="udcp" style="flex:1">📋 Copy message</button><button type="button" class="btn ghost sm" id="udcx" style="flex:none">Cancel code</button></div>' }
  // ---------- buyer: claim the code into "Add my property" ----------
  var ERR = { nf: 'This code was not found or has expired. Please check it with your agent.', used: 'This code was already used. Your property should already be in your portfolio.', code: 'Please type the code like EM014-7K2Q.', slow: 'Too many tries. Please wait an hour or ask your agent for a new code.', auth: 'Please log in first.', expired: 'Please log in again.' };
  function claim(D, k, code0) { var o = modal('ucov'), st = { code: code0 || '', d: null, msg: '' };
    var draw = function () { var d = st.d, h = '<div style="max-width:460px;margin:0 auto;text-align:left"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🔖 Add my property from my agent</h2><button type="button" class="btn ghost sm" id="ucx">✕</button></div>';
      if (!d) h += '<p class="sub">Type the code your agent sent you. It fills in your unit, price and payment plan.</p><input class="in" id="ucc" value="' + esc(st.code) + '" placeholder="e.g. EM014-7K2Q" autocapitalize="characters" style="text-transform:uppercase;font-size:18px;letter-spacing:1px"><button type="button" class="btn full" id="ucgo" style="margin-top:8px">Fill my property ›</button>' + (st.msg ? '<div class="bk-rule" style="padding:8px 10px;border-radius:10px;background:rgba(255,181,71,.1);border:1px dashed rgba(255,181,71,.55);margin:8px 0">' + st.msg + '</div>' : '');
      else h += '<p class="sub">Please check it. Nothing is added until you tap Add.</p><div class="stat" style="text-align:left;padding:12px"><b style="font-size:16px">🏗️ ' + esc(d.proj) + (d.unit ? ' · Unit ' + esc(d.unit) : '') + '</b><div style="font-size:13.5px;line-height:1.7;margin-top:6px">' +
        [d.dev ? '🏢 ' + esc(d.dev) + (d.area ? ' · ' + esc(d.area) : '') : '', d.type ? '🏠 ' + esc(d.type) : '', +d.sz ? '📐 ' + fmt(d.sz) + ' sq ft' : '', '💰 AED ' + fmt(d.price), '📅 Booked ' + nice(d.bk) + (d.ho ? ' · handover ' + nice(d.ho) : '')].filter(Boolean).join('<br>') + '</div></div>' +
        '<label class="lbl" style="margin-top:10px">📅 Payment plan' + (d.plan ? ' · ' + esc(d.plan) : '') + '</label>' + planHTML({ price: d.price, bk: d.bk, rows: d.rows }, false) +
        '<label class="bk-ck" style="display:flex;gap:8px;align-items:flex-start;margin:8px 0;font:600 13px/1.4 Montserrat,system-ui"><input type="checkbox" id="ucpd" checked style="width:20px;height:20px;flex:none"><span>Mark payments dated today or earlier as paid</span></label>' +
        '<label class="bk-ck" style="display:flex;gap:8px;align-items:flex-start;margin:8px 0;font:600 13px/1.4 Montserrat,system-ui"><input type="checkbox" id="ucrm" checked style="width:20px;height:20px;flex:none"><span>Remind me 2 weeks before each payment (Calendar)</span></label>' +
        '<button type="button" class="btn full" id="ucadd">✅ Add to my portfolio</button><button type="button" class="btn ghost full sm" id="ucbk" style="margin-top:6px">‹ Use another code</button>';
      o.innerHTML = h + '</div>'; var q = function (s) { return o.querySelector(s) };
      q('#ucx').onclick = function () { o.remove() };
      if (q('#ucgo')) q('#ucgo').onclick = function () { st.code = q('#ucc').value.trim().toUpperCase(); if (!/^[A-Z0-9]{1,12}-[A-Z0-9]{4}$/.test(st.code)) { st.msg = ERR.code; draw(); return } this.disabled = true; this.textContent = '⏳ Checking…';
        api({ a: 'pl_unit_get', code: st.code }).then(function (j) { if (j && j.ok && j.d) { st.d = j.d; st.msg = '' } else st.msg = ERR[j && j.err] || 'Could not check the code. Please try again.'; draw() }).catch(function () { st.msg = 'No connection. Try again.'; draw() }) };
      if (q('#ucbk')) q('#ucbk').onclick = function () { st.d = null; draw() };
      if (q('#ucadd')) q('#ucadd').onclick = function () { var b = this; b.disabled = true; var rm = q('#ucrm').checked, a = add(D, k, d, q('#ucpd').checked, rm);
        api({ a: 'pl_unit_used', code: st.code }).catch(function () {}); try { sessionStorage.removeItem('pl_unit') } catch (e) {}
        o.innerHTML = '<div style="max-width:420px;margin:0 auto;text-align:center"><h2>🎉 Added!</h2><p class="sub">' + esc(a.n) + ' is in your portfolio with its payment plan' + (rm ? ' and reminders' : '') + '.</p><button type="button" class="btn full" id="ucok">See my properties</button></div>';
        o.querySelector('#ucok').onclick = function () { o.remove(); try { k.go('port') } catch (e) {} } } };
    draw(); if (code0) { var g = o.querySelector('#ucgo'); if (g) g.click() } }
  function add(D, k, d, paidPast, rem) { var p = D.port = D.port || {}; p.assets = p.assets || []; var t = td();
    var a = { n: d.proj + (d.unit ? ' · ' + d.unit : ''), cat: 'prop', op: +d.price, v: +d.price, kind: 'off', ptype: d.ptype || (/town ?house/i.test(d.type) ? 'Townhouse' : /villa/i.test(d.type) ? 'Villa' : 'Apartment'), unit: d.unit || '', dev: d.dev || '', bought: d.bk || t, auto: 0, r: 5, hoD: d.ho || undefined, fromAgent: 1,
      uid: Math.random().toString(36).slice(2, 8), est: { sz: +d.sz || 0, src: 'Agent', at: t, q: { br: d.br, sz: +d.sz || 0, st: 'off' } } };
    a.pp = { price: +d.price, rows: (d.rows || []).map(function (r) { return { d: r.d, pct: +r.pct, v: Math.round(+d.price * (+r.pct) / 100), n: r.n, paid: paidPast && r.d <= t ? 1 : 0 } }) };
    p.assets.push(a); if (rem) { a.pp.cal = 1; var go = function () { try { OWN.remind(D, a, true); k.save() } catch (e) {} }; if (window.OWN && OWN.remind) go(); else { var sc = document.createElement('script'); sc.src = '/planner/own.js?v=31'; sc.onload = go; document.head.appendChild(sc) } }
    try { k.save() } catch (e) {} return a }
  // link: /planner/?unit=CODE → kept until the member is logged in, then the claim opens
  function boot() { try { var m = location.search.match(/[?&]unit=([A-Za-z0-9-]{6,24})/); if (m) { sessionStorage.setItem('pl_unit', m[1].toUpperCase()); history.replaceState(null, '', location.pathname + location.hash) } } catch (e) {}
    var tries = 0, t = setInterval(function () { var c = ''; try { c = sessionStorage.getItem('pl_unit') || '' } catch (e) {} if (!c || ++tries > 600) { clearInterval(t); return }
      var me = window.PLAPI && PLAPI.me ? PLAPI.me() : null; if (!me || !me.t || !window.PLK || !PLK.getD || document.querySelector('.ob-wel')) return; clearInterval(t); claim(PLK.getD(), PLK, c) }, 1000) }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.UNIT = { open: open, claim: claim, PRE: PRE, preOf: preOf };
})();
