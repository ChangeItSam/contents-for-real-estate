/* 🪜 Goal full circle (Sam, 26 Dec 2026)
   1 · every goal shows "What gets me there?": its focus steps (the old "parameters") in plain words, with ✏️ / ✕ / ＋ and "create my own".
       These are the boxes in the goal meter strip; the extras (📞 calls today, 🌅 1st half, 🌇 2nd half) can be switched on or off too.
   2 · logging meetings / viewings asks "what happened?" (how it went, next step, client, note) and keeps a record.
   3 · the nudge: after about as many meetings as usually make one deal, "Where is the deal?" (never counted by itself).
   4 · the monthly goal report: each focus step, done against target, what didn't happen, and next month's focus. */
(function () { if (window.__fcLoaded) return; window.__fcLoaded = 1;   // never run twice (duplicate taps → several sheets)
  var MAX = 6;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function ld(o) { var d = o || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
  function P() { return window.PLK && PLK.getD ? PLK.getD() : null }
  function save() { try { PLK.save() } catch (e) {} }
  function redraw() { var D = P(); try { if (window.DIAL && DIAL.dock) DIAL.dock(D, PLK) } catch (e) {} }
  function goals(D) { return (D.goal && D.goal.text ? [Object.assign({ id: 'main', main: 1 }, D.goal)] : []).concat((D.goals || []).filter(function (g) { return !g.done })) }
  function real(D, id) { return id === 'main' ? D.goal : (D.goals || []).filter(function (g) { return g.id === id })[0] }
  function box(g) { var B = g.lad || g.pm; if (!B) { B = g.pm = { params: [], log: [] } } B.params = B.params || []; return B }
  function mx(g) { return (g.mx = g.mx || { calls: 1, h1: 1, h2: 1 }) }
  var PER = { m: 'a month', w: 'a week', d: 'a day', q: 'a quarter' };
  var ICONS = ['🤝', '✍️', '👥', '📞', '💬', '🔁', '⭐', '📄', '🏠', '📣', '🎯', '💡', '📚', '🏃', '💰', '✅'];
  function fmt(n) { return (+n || 0).toLocaleString('en-US') }
  function stepTxt(p) { return (p.u === 'AED' ? 'AED ' + fmt(p.of) : fmt(p.of)) + ' ' + (PER[p.per] || '') }

  // 1 · the box on each goal card (Goals tab)
  function html(D, x) {
    var g = x.main ? D.goal : x; if (!g || x.done) return ''; var B = g.lad || g.pm, L = ((B && B.params) || []).slice(0, 3), S = slotsOf(D, g), T = topics(g);
    var sl = ['d', 'h1', 'h2'].filter(function (k) { return S[k] && S[k].t && S[k].t.length }).map(function (k) { return SLOT[k][0] + ' ' + SLOT[k][1] + ': ' + S[k].t.map(function (t) { return (T[t] || ['', t])[1] }).join(', ') });
    return '<div class="fc-box" data-fcb="' + esc(x.id) + '"><div class="fc-h"><b>⚙️ What gets me there?</b><button type="button" class="btn ghost sm" data-fce="' + esc(x.id) + '">✏️ Edit</button></div>' +
      (L.length ? '<div class="fc-l">' + L.map(function (p, i) { return '<span class="fc-s"><i>' + (i + 1) + '</i>' + esc(p.ic || '•') + ' ' + esc(p.n) + ' <small>' + stepTxt(p) + '</small></span>' }).join('') + '</div>'
        : '<p class="sub" style="margin:4px 0 0">Add the 3 steps closest to this goal: they become the boxes at the bottom of your screen.</p><button type="button" class="btn sm full" data-fce="' + esc(x.id) + '" style="margin-top:6px">＋ Add my steps</button>') +
      (sl.length ? '<small class="sub" style="display:block;margin-top:6px;line-height:1.45">' + sl.map(esc).join('<br>') + '</small>' : '') +
      '<button type="button" class="btn ghost sm full" data-fcr="' + esc(x.id) + '" style="margin-top:6px">📊 This month\'s goal report</button></div>';
  }
  function css() { if (document.getElementById('fccss')) return; var s = document.createElement('style'); s.id = 'fccss';
    s.textContent = '.fc-box{margin:10px 0 4px;padding:10px 12px;border-radius:14px;border:1px solid rgba(243,196,72,.45);background:rgba(243,196,72,.06)}.fc-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.fc-h b{font:800 14.5px Montserrat,system-ui}.fc-l{display:flex;flex-direction:column;gap:5px;margin-top:8px}.fc-s{display:flex;align-items:center;gap:7px;font:700 13px Montserrat,system-ui;line-height:1.3}.fc-s i{flex:none;width:20px;height:20px;border-radius:50%;background:#F3C448;color:#0B1A33;font:900 11px Montserrat;font-style:normal;display:grid;place-items:center}.fc-s small{opacity:.75;font-weight:600}' +
      '.fc-row{display:grid;grid-template-columns:22px 34px 1fr auto;gap:6px;align-items:center;padding:8px 0;border-top:1px solid rgba(128,140,160,.2)}.fc-row .in{margin:0}.fc-n{font:800 13.5px Montserrat,system-ui;line-height:1.25}.fc-t{display:flex;gap:4px;margin-top:4px}.fc-t input{width:84px;padding:6px 8px;font-size:14px}.fc-t select{width:auto;padding:6px;font-size:13px}.fc-ar{display:flex;flex-direction:column;gap:2px}.fc-ar button{padding:0 6px;line-height:1.1;font-size:12px}' +
      '.fc-x{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid rgba(128,140,160,.2);font:700 13.5px Montserrat,system-ui}.fc-sw{width:46px;height:26px;border-radius:99px;background:rgba(128,140,160,.35);position:relative;border:0;flex:none;cursor:pointer}.fc-sw:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}.fc-sw.on{background:#2ECC71}.fc-sw.on:after{left:23px}' +
      '.fc-ch{display:inline-block;margin:4px 4px 0 0;padding:7px 11px;border-radius:99px;border:1px solid rgba(128,140,160,.4);font:700 12.5px Montserrat,system-ui;background:transparent;color:inherit;cursor:pointer}.fc-ch.on{background:rgba(46,204,113,.22);border-color:#2ECC71}.fc-q{font:800 12px Montserrat,system-ui;color:#F3C448;letter-spacing:.05em;margin:12px 0 2px;text-transform:uppercase}' +
      '.fc-r{margin-top:10px}.fc-r .t{display:flex;justify-content:space-between;font:800 13px Montserrat,system-ui}.fc-bar{height:9px;border-radius:99px;background:rgba(128,140,160,.25);overflow:hidden;margin-top:4px}.fc-bar i{display:block;height:100%;border-radius:99px}';
    document.head.appendChild(s) }
  function sheet(inner) { css(); var m = document.createElement('div'); m.className = 'ob-wel'; m.setAttribute('data-noclamp', '1'); m.innerHTML = '<div style="max-width:480px;margin:0 auto;text-align:left">' + inner + '</div>'; document.body.appendChild(m); m.addEventListener('click', function (e) { if (e.target === m) m.remove() }); return m }

  // ---------- the 3 day boxes: ☀️ Day · 🌅 1st half · 🌇 2nd half, each counting the topics the person picks (Sam, 26 Dec 2026)
  var TOP = { call: ['📞', 'Calls'], wa: ['💬', 'WhatsApp'], sms: ['📱', 'SMS'], email: ['✉️', 'Email'], meet: ['👥', 'Meetings / viewings'], fu: ['🔁', 'Follow-ups'], ref: ['🤝', 'Referrals'], consult: ['🗣️', 'Consultations'] };
  var SLOT = { d: ['☀️', 'Day', 'The whole day'], h1: ['🌅', '1st half', 'Morning'], h2: ['🌇', '2nd half', 'Afternoon'] };
  function topics(g) { var o = {}; Object.keys(TOP).forEach(function (k) { o[k] = TOP[k] }); (g.tp || []).forEach(function (t) { o[t.id] = [t.ic || '✅', t.n] }); return o }
  function fuKey(D, make) { var Pp = D.plan = D.plan || {}, cm = Pp.cm = Pp.cm || [], c = cm.filter(function (x) { return !x.off && /follow/i.test(x.n || '') })[0]; if (!c && make) { c = { id: 'c_fu' + Date.now().toString(36), n: 'Follow-ups' }; cm.push(c) } return c ? c.id : '' }
  function cmEnsure(D, id, n) { var Pp = D.plan = D.plan || {}, cm = Pp.cm = Pp.cm || [], c = cm.filter(function (x) { return x.id === id })[0]; if (!c) cm.push({ id: id, n: n }); else if (c.off) delete c.off; return id }   // 📒 own topics live in the one daily log (Sam, 26 Dec 2026)
  function conKey(D, make) { var Pp = D.plan = D.plan || {}, cm = Pp.cm = Pp.cm || [], c = cm.filter(function (x) { return !x.off && /consult/i.test(x.n || '') })[0]; if (!c && make) { c = { id: 'c_con' + Date.now().toString(36), n: 'Consultations' }; cm.push(c) } return c ? c.id : '' }
  function tval(D, t, day) { var L = ((D.plan || {}).log || {})[day] || {}, sk = function (k) { try { return SUBC.keyOf(D, k) } catch (e) { return k } };
    if (t === 'call' || t === 'meet') return +L[sk(t)] || 0;
    if (t === 'wa' || t === 'sms' || t === 'email') return +(((L.sb || {}).msg || {})[t]) || 0;
    var crm = function (kind) { var C = D.crm || {}, n = 0; if (kind === 'fu') (C.tasks || []).forEach(function (x) { if (x.st === 'done' && x.kind !== 'first' && String(x.end || x.endAt || '').slice(0, 10) === day) n++ }); else (C.opps || []).forEach(function (o) { if (/referr/i.test(o.src || '') && String(o.at || '').slice(0, 10) === day) n++ }); return n };   // follow-ups done and referral leads added in Lead to Deal count too, the same way the report counts them (Sam, 28 Dec 2026)
    if (t === 'fu') { var k = fuKey(D); return Math.max(k ? +L[k] || 0 : 0, crm('fu')) }
    if (t === 'ref') return Math.max(+L[sk('ref')] || 0, crm('ref'));
    if (t === 'consult') { var kc = conKey(D); return (kc ? +L[kc] || 0 : 0) + (+((L.fx || {}).consult) || 0) }
    return (+L[t] || 0) + (+((L.fx || {})[t]) || 0) }
  function tadd(D, t, n) { if (!n) return; var Pp = D.plan = D.plan || {}, d = ld(), L = ((Pp.log = Pp.log || {})[d] = Pp.log[d] || {});
    if ((t === 'call' || t === 'meet' || t === 'ref') && window.SUBC) return SUBC.logToday(D, t, n, {});
    if ((t === 'wa' || t === 'sms' || t === 'email') && window.SUBC) { var o = {}; o[t] = n; return SUBC.logToday(D, 'msg', n, o) }
    if (t === 'fu') { var k = fuKey(D, 1); L[k] = Math.max(0, (+L[k] || 0) + n); if (Pp.draft && Pp.draft.date === d) Pp.draft[k] = L[k]; return }
    var key = t === 'consult' ? conKey(D, 1) : t; if (t !== 'consult') { var tp0 = null; goals(D).forEach(function (x) { var r = x.main ? D.goal : real(D, x.id); (r && r.tp || []).forEach(function (y) { if (y.id === t) tp0 = y }) }); cmEnsure(D, t, tp0 ? tp0.n : t) }
    L[key] = Math.max(0, (+L[key] || 0) + n); if (Pp.draft && Pp.draft.date === d) Pp.draft[key] = L[key] }
  function slotsOf(D, g) {   // the person's own choice, or the starting choice for their work
    if (g.sl) return g.sl; var B = g.lad || g.pm || {}, P0 = (B.params || []), txt = P0.map(function (p) { return p.n + ' ' + p.u }).join(' ') + ' ' + (g.text || '') + ' ' + String(((D.plan || {}).pro) || '');
    var sales = /deal|commission|lead|client|sale|broker|agent|realestate|property/i.test(txt);
    var inMain = function (re) { return P0.slice(0, 3).some(function (p) { return re.test(String(p.n || '') + ' ' + String(p.u || '')) }) }, dT = !inMain(/\bcall/i) ? 'call' : !inMain(/meet|viewing/i) ? 'meet' : 'consult';   // not twice: what is already one of the main 3 isn't the Day box too
    return sales ? { d: { t: [dT], of: 0 }, h1: { t: ['wa', 'sms', 'email'], of: 0 }, h2: { t: ['fu', 'ref'], of: 0 } } : { d: { t: [], of: 0 }, h1: { t: [], of: 0 }, h2: { t: [], of: 0 } } }
  // 🌅 a box that counts WhatsApp + SMS + Email shows the same number as the messages total in the daily log, so the two always match (Sam, 28 Dec 2026)
  function slotVal(D, z, day) { var t = (z.t || []).slice().sort().join(','); if (t === 'email,sms,wa' && window.SUBC) { try { var L = ((D.plan || {}).log || {})[day] || {}, k = SUBC.keyOf(D, 'msg'), dr = D.plan.draft && D.plan.draft.date === day && D.plan.draft[k] != null ? +D.plan.draft[k] : null; return Math.max(+L[k] || 0, dr || 0) } catch (e) {} } return z.t.reduce(function (a, t) { return a + tval(D, t, day) }, 0) }
  function slotTiles(D, g, fmtN) { var S = slotsOf(D, g), T = topics(g), day = ld(), fm = fmtN || fmt;
    return ['d', 'h1', 'h2'].map(function (k) { var z = S[k] || { t: [] }; if (!z.t || !z.t.length) return ''; var v = slotVal(D, z, day), of = +z.of || 0, ic = z.t.map(function (t) { return (T[t] || ['•'])[0] }).join('');
      return '<div class="gd-mb gd-hv" data-gdslot="' + k + '" data-gid="' + esc(g.__id || '') + '" style="cursor:pointer;box-shadow:inset 0 -2px 0 ' + (k === 'd' ? '#3ce6d2' : k === 'h1' ? '#FFB547' : '#9B8CFF') + '" title="Tap to log"><small>' + SLOT[k][0] + ' ' + SLOT[k][1] + '</small><strong style="color:' + (of && v >= of ? '#3ce67a' : k === 'd' ? '#3ce6d2' : k === 'h1' ? '#4DA3FF' : '#B98CFF') + '">' + fm(v) + (of ? ' / ' + fm(of) : '') + '</strong><em>' + ic + '</em></div>' }).join('') }
  function slotRows(D, g) { var S = slotsOf(D, g), T = topics(g), day = ld(); return ['d', 'h1', 'h2'].map(function (k) { var z = S[k] || { t: [] }; if (!z.t || !z.t.length) return null; var parts = z.t.map(function (t) { return { t: t, ic: (T[t] || ['•'])[0], n: (T[t] || ['', t])[1], v: tval(D, t, day) } }), v = slotVal(D, z, day);
    return { k: k, ic: SLOT[k][0], lab: SLOT[k][1] + ' · ' + parts.map(function (x) { return x.n }).join(', '), v: v, of: +z.of || 0, col: k === 'd' ? '#3CE6D2' : k === 'h1' ? '#FFB547' : '#B98CFF', sub: parts.map(function (x) { return x.ic + ' ' + x.v }).join(' · ') } }).filter(Boolean) }
  function slotLog(gid, k) { var D = P(), g = real(D, gid); if (!g) return; var S = slotsOf(D, g), z = S[k] || { t: [] }, T = topics(g), day = ld(), add = {};
    if (!z.t.length) return edit(gid);
    var m = sheet(''), b = m.firstChild, draw = function () { var tot = z.t.reduce(function (a, t) { return a + tval(D, t, day) + (add[t] || 0) }, 0);
      b.innerHTML = '<h2 style="text-align:center;margin:0">' + SLOT[k][0] + ' ' + SLOT[k][1] + '</h2><p class="sub" style="text-align:center">' + SLOT[k][2] + ' · today: <b>' + fmt(tot) + (z.of ? ' of ' + fmt(z.of) : '') + '</b>. Add what you did; it all goes to today\'s log and your report.</p>' +
        z.t.map(function (t) { var c = tval(D, t, day) + (add[t] || 0); return '<div class="fc-x"><span>' + esc((T[t] || ['•', t])[0] + ' ' + (T[t] || ['•', t])[1]) + '<br><small class="sub" style="font-weight:600">today: ' + fmt(c) + '</small></span><span style="display:flex;gap:6px;align-items:center"><button type="button" class="btn ghost sm" data-sm="' + t + '">−</button><b style="min-width:28px;text-align:center;font-size:17px">' + (add[t] ? (add[t] > 0 ? '+' : '') + add[t] : '0') + '</b><button type="button" class="btn sm" data-sp="' + t + '">＋</button></span></div>' }).join('') +
        '<button class="btn full" id="slok" style="margin-top:12px">✓ Log</button>' + (window.ACTS && ACTS.fix ? '<button class="btn ghost full sm" id="slfix" style="margin-top:6px">✏️ Today\'s total is wrong? Fix it</button>' : '') + '<button class="btn ghost full sm" id="sled" style="margin-top:6px">⚙️ Change what this box counts</button><button class="btn ghost full" id="slx" style="margin-top:6px">Close</button>';
      [].forEach.call(b.querySelectorAll('[data-sp]'), function (e) { e.onclick = function () { var t = e.getAttribute('data-sp'); add[t] = (add[t] || 0) + 1; draw() } });
      [].forEach.call(b.querySelectorAll('[data-sm]'), function (e) { e.onclick = function () { var t = e.getAttribute('data-sm'); if (tval(D, t, day) + (add[t] || 0) <= 0) return; add[t] = (add[t] || 0) - 1; draw() } });
      b.querySelector('#slx').onclick = function () { m.remove() }; var sfx = b.querySelector('#slfix'); if (sfx) sfx.onclick = function () { m.remove(); ACTS.fix() }; b.querySelector('#sled').onclick = function () { m.remove(); edit(gid) };
      b.querySelector('#slok').onclick = function () { var any = 0; Object.keys(add).forEach(function (t) { if (add[t]) { tadd(D, t, add[t]); any = 1 } }); m.remove(); if (!any) return; save(); redraw(); if (window.FX && FX.toast) FX.toast('✅ Logged'); if (add.meet > 0) setTimeout(function () { feedback(add.meet) }, 400) } };
    draw() }

  // the editor: ⭐ main 3 (closest to the goal) + ☀️ Day · 🌅 1st half · 🌇 2nd half (what each counts, own topics too) + meetings for one deal
  function edit(gid) {
    if (document.getElementById('fcedit') || (window.__fcEditAt && Date.now() - window.__fcEditAt < 600)) return; window.__fcEditAt = Date.now();   // one sheet only, even if a tap reaches it twice (Sam, 30 Dec 2026)
    var D = P(); if (!D) return; var g = real(D, gid); if (!g) return; var B = box(g), ALL = B.params.map(function (p) { return Object.assign({}, p) }), L = ALL.slice(0, 3), S = JSON.parse(JSON.stringify(slotsOf(D, g))), TP = (g.tp || []).slice(), mpd = +g.mpd || +((D.dial || {}).mpd) || 0, mode = '';
    if (!g.sl) ALL.slice(3).forEach(function (p) { var n = String(p.n || '') + ' ' + String(p.u || ''), t = /\bcall/i.test(n) ? 'call' : /whats|message|sms|e-?mail/i.test(n) ? 'wa' : /follow/i.test(n) ? 'fu' : /referr/i.test(n) ? 'ref' : /meet|viewing/i.test(n) ? 'meet' : '', k = t === 'wa' ? 'h1' : t === 'fu' || t === 'ref' ? 'h2' : 'd';   // steps past the first 3 move into the day boxes
      if (!t) { t = 'c_t' + Math.random().toString(36).slice(2, 8); TP.push({ id: t, ic: p.ic || '✅', n: p.n }) } if (S[k].t.indexOf(t) < 0) S[k].t.push(t); if (k === 'd' && p.per === 'd' && !S[k].of) S[k].of = +p.of || 0 });
    var tps = function () { var o = topics({ tp: TP }); return o };
    var sugg = function () { var ks = null; try { ks = window.GSUG && (GSUG.keysOf(g.prof || '') || GSUG.keysOf(GSUG.guess(D, g.text || ''))) } catch (e) {} if (!ks && window.GSUG) ks = Object.keys(GSUG.PD); var have = L.map(function (p) { return p.n }); return (ks || []).map(function (k) { var d = GSUG.PD[k]; return d ? { id: k, ic: d[0], n: d[1], of: d[2], per: d[3], u: d[4] } : null }).filter(function (p) { return p && have.indexOf(p.n) < 0 }).slice(0, 24) };
    var broker = L.some(function (p) { return /meet|viewing/i.test(p.n) }) || ['d', 'h1', 'h2'].some(function (k) { return S[k].t.indexOf('meet') >= 0 });
    var m = sheet(''), box2 = m.firstChild, icn = ICONS[0]; m.id = 'fcedit';
    var draw = function () {
      var T = tps();
      box2.innerHTML = '<h2 style="text-align:center;margin:0">⚙️ What gets me there?</h2><p class="sub" style="text-align:center;margin:4px 0 0">' + esc(g.text || 'My goal') + '</p>' +
        '<div class="fc-q">⭐ My main 3 · closest to the goal</div><p class="sub" style="font-size:12.5px;margin:0">The first 3 boxes at the bottom of your screen. Change them, or write your own.</p>' +
        L.map(function (p, i) { return '<div class="fc-row"><div class="fc-ar"><button type="button" class="btn ghost sm" data-fu="' + i + '"' + (i ? '' : ' disabled') + '>▲</button><button type="button" class="btn ghost sm" data-fd="' + i + '"' + (i < L.length - 1 ? '' : ' disabled') + '>▼</button></div><div style="font-size:22px;text-align:center">' + esc(p.ic || '•') + '</div><div><div class="fc-n">' + esc(p.n) + '</div><div class="fc-t"><input class="in" inputmode="numeric" data-fo="' + i + '" value="' + esc(p.of) + '"><select class="in" data-fp="' + i + '">' + ['d', 'w', 'm'].map(function (k) { return '<option value="' + k + '"' + (p.per === k ? ' selected' : '') + '>' + PER[k] + '</option>' }).join('') + '</select></div></div><button type="button" class="x" data-fx="' + i + '" aria-label="Remove" style="font-size:18px">✕</button></div>' }).join('') +
        (mode === 'add' ? '<div class="fc-q">Pick one</div>' + sugg().map(function (p, i) { return '<button type="button" class="fc-ch" data-fa="' + i + '">' + esc(p.ic) + ' ' + esc(p.n) + '</button>' }).join('') + '<div style="margin-top:8px"><button type="button" class="btn ghost sm" id="fcown">✍️ Write my own</button> <button type="button" class="btn ghost sm" id="fccx">Close list</button></div>'
          : mode === 'own' ? '<div class="fc-q">✍️ My own</div><div style="display:flex;flex-wrap:wrap;gap:2px">' + ICONS.map(function (c, i) { return '<button type="button" class="fc-ch' + (c === icn ? ' on' : '') + '" data-fi="' + c + '" style="padding:5px 8px;font-size:17px">' + c + '</button>' }).join('') + '</div><input class="in" id="fcon" placeholder="What is it? e.g. Contracts signed, Site visits" style="margin-top:8px"><div class="fc-t"><input class="in" id="fcoo" inputmode="numeric" placeholder="How many"><select class="in" id="fcop"><option value="d">a day</option><option value="w" selected>a week</option><option value="m">a month</option></select></div><div style="margin-top:8px;display:flex;gap:6px"><button type="button" class="btn sm" id="fcoa">＋ Add it</button><button type="button" class="btn ghost sm" id="fccx">Cancel</button></div>'
          : (L.length >= 3 ? '' : '<button type="button" class="btn ghost full" id="fcadd" style="margin-top:8px">＋ Add (' + (3 - L.length) + ' left)</button>')) +
        '<div class="fc-q" style="margin-top:16px">🕐 My day · the last 3 boxes</div><p class="sub" style="font-size:12.5px;margin:0">Pick what each box counts. Tap one on the meter to log each part; it all goes into your daily log and the monthly report.</p>' +
        ['d', 'h1', 'h2'].map(function (k) { var z = S[k]; return '<div style="margin-top:10px;padding:10px;border-radius:12px;border:1px solid rgba(128,140,160,.3)"><b>' + SLOT[k][0] + ' ' + SLOT[k][1] + '</b> <small class="sub">' + SLOT[k][2] + '</small><div>' + Object.keys(T).map(function (t) { return '<button type="button" class="fc-ch' + (z.t.indexOf(t) >= 0 ? ' on' : '') + '" data-st="' + k + '|' + t + '">' + (z.t.indexOf(t) >= 0 ? '✓ ' : '') + esc(T[t][0] + ' ' + T[t][1]) + '</button>' }).join('') + '<button type="button" class="fc-ch" data-snew="' + k + '">＋ My own</button></div>' +
          '<div class="fc-t" style="align-items:center;margin-top:6px"><span class="sub" style="margin:0;font-size:12.5px">Daily target (total)</span><input class="in" inputmode="numeric" data-sof="' + k + '" value="' + (z.of || '') + '" placeholder="optional"></div></div>' }).join('') +
        (broker ? '<div class="fc-q">Meetings for one deal</div><p class="sub" style="font-size:12.5px;margin:2px 0 4px">How many meetings or viewings usually make one deal for you? I\'ll ask "where is the deal?" when you reach it.</p><input class="in" id="fcmpd" inputmode="numeric" value="' + (mpd || 10) + '" style="max-width:120px">' : '') +
        '<button class="btn full" id="fcok" style="margin-top:12px">✅ Save</button><button class="btn ghost full" id="fcno" style="margin-top:6px">Cancel</button>';
      var q = function (s2) { return box2.querySelector(s2) }, all = function (s2, f) { [].forEach.call(box2.querySelectorAll(s2), f) };
      all('[data-fo]', function (e) { e.oninput = function () { L[+e.getAttribute('data-fo')].of = Math.max(0, +String(e.value).replace(/[^\d.]/g, '') || 0) } });
      all('[data-fp]', function (e) { e.onchange = function () { L[+e.getAttribute('data-fp')].per = e.value } });
      all('[data-fx]', function (e) { e.onclick = function () { L.splice(+e.getAttribute('data-fx'), 1); draw() } });
      all('[data-fu]', function (e) { e.onclick = function () { var i = +e.getAttribute('data-fu'); L.splice(i - 1, 0, L.splice(i, 1)[0]); draw() } });
      all('[data-fd]', function (e) { e.onclick = function () { var i = +e.getAttribute('data-fd'); L.splice(i + 1, 0, L.splice(i, 1)[0]); draw() } });
      all('[data-sof]', function (e) { e.oninput = function () { S[e.getAttribute('data-sof')].of = Math.max(0, +String(e.value).replace(/[^\d.]/g, '') || 0) } });
      all('[data-st]', function (e) { e.onclick = function () { var a = e.getAttribute('data-st').split('|'), z = S[a[0]], j = z.t.indexOf(a[1]); if (j >= 0) z.t.splice(j, 1); else z.t.push(a[1]); draw() } });
      all('[data-snew]', function (e) { e.onclick = function () { var k = e.getAttribute('data-snew'), n = prompt('What do you want to count in ' + SLOT[k][1] + '? e.g. Site visits, Proposals sent'); n = String(n || '').trim().slice(0, 30); if (!n) return; var id = 'c_t' + Date.now().toString(36); TP.push({ id: id, ic: '✅', n: n }); S[k].t.push(id); draw() } });
      var Sg = mode === 'add' ? sugg() : null; all('[data-fa]', function (e) { e.onclick = function () { if (L.length >= 3) return; var p = Sg[+e.getAttribute('data-fa')]; L.push({ id: p.id, ic: p.ic, n: p.n, of: p.of, per: p.per, u: p.u }); mode = ''; draw() } });
      all('[data-fi]', function (e) { e.onclick = function () { icn = e.getAttribute('data-fi'); all('[data-fi]', function (x) { x.classList.toggle('on', x === e) }) } });
      if (q('#fcadd')) q('#fcadd').onclick = function () { mode = 'add'; draw() };
      if (q('#fcown')) q('#fcown').onclick = function () { mode = 'own'; draw(); setTimeout(function () { var i = q('#fcon'); if (i) i.focus() }, 50) };
      if (q('#fccx')) q('#fccx').onclick = function () { mode = ''; draw() };
      if (q('#fcoa')) q('#fcoa').onclick = function () { var n = String(q('#fcon').value || '').trim(), of = +String(q('#fcoo').value || '').replace(/[^\d.]/g, '') || 0; if (!n) { q('#fcon').focus(); return } if (!of) { q('#fcoo').focus(); return } L.push({ id: '__o', ic: icn, n: n.slice(0, 40), of: of, per: q('#fcop').value, u: n.toLowerCase().split(' ')[0] }); mode = ''; draw() };
      q('#fcno').onclick = function () { m.remove() };
      q('#fcok').onclick = function () {
        var old = B.params, map = L.map(function (p) { return old.indexOf(old.filter(function (o) { return o.n === p.n })[0]) }), log2 = [];
        (B.log || []).forEach(function (e) { var ni = map.indexOf(e.i); if (ni >= 0) log2.push(Object.assign({}, e, { i: ni })) });
        B.params = L.map(function (p) { var o = { ic: p.ic, n: p.n, of: +p.of || 1, per: p.per || 'w', u: p.u || '' }; if (p.id) o.id = p.id; if (p.cm) o.cm = p.cm; return o }); B.log = log2;
        B.params.forEach(function (p) { var nn = String(p.n || '') + ' ' + String(p.u || ''); if (p.u === 'AED' || /\beoi|booking|reserv|\bdeal|clos|\bsale|referr|follow|whats|message|\bsms|e-?mail|meet|viewing|appointment|\bcall/i.test(nn)) return; if (!p.cm) p.cm = 'c_g' + Math.random().toString(36).slice(2, 9); cmEnsure(D, p.cm, p.n) });   // 📒 a new kind of step gets its own place in the log book straight away
        g.sl = S; g.tp = TP.filter(function (t) { return ['d', 'h1', 'h2'].some(function (k) { return S[k].t.indexOf(t.id) >= 0 }) }); g.tp.forEach(function (t) { if (/^c_/.test(t.id)) cmEnsure(D, t.id, t.n) }); if (['d', 'h1', 'h2'].some(function (k) { return S[k].t.indexOf('consult') >= 0 })) conKey(D, 1); if (['d', 'h1', 'h2'].some(function (k) { return S[k].t.indexOf('fu') >= 0 })) fuKey(D, 1);
        var mi = q('#fcmpd'); if (mi) { g.mpd = Math.max(1, Math.round(+mi.value || 10)); if (gid === 'main' || (D.dial && D.dial.gid === gid)) { D.dial = D.dial || {}; D.dial.mpd = g.mpd } }
        if (g.chain && !g.chain.auto && B.params.length) g.chain.auto = 1;
        save(); m.remove(); redraw(); try { PLK.go(window.TAB || 'plan') } catch (e) {} if (window.FX && FX.toast) FX.toast('✅ Goal meter updated') };
    };
    draw();
  }

  // 2 · "what happened?" after logging meetings / viewings
  function feedback(n) {
    var D = P(); if (!D || !(n > 0)) return; var OUT = [['hot', '🔥 Very interested'], ['warm', '🙂 Interested'], ['think', '🤔 Thinking'], ['no', '❌ Not now']], NX = [['view', '🏠 Viewing'], ['eoi', '✍️ EOI'], ['call', '📞 Call back'], ['offer', '📄 Send offer'], ['none', '— No next step']];
    var o = '', nx = '', m = sheet('<h2 style="text-align:center;margin:0">👥 ' + n + ' meeting' + (n > 1 ? 's' : '') + ' logged</h2><p class="sub" style="text-align:center">What happened? Two taps, so you can turn it into a deal later.' + (n > 1 ? ' For several meetings, answer for the main one or skip.' : '') + '</p>' +
      '<div class="fc-q">How did it go?</div>' + OUT.map(function (x) { return '<button type="button" class="fc-ch" data-fo2="' + x[0] + '">' + x[1] + '</button>' }).join('') +
      '<div class="fc-q">Next step</div>' + NX.map(function (x) { return '<button type="button" class="fc-ch" data-fn2="' + x[0] + '">' + x[1] + '</button>' }).join('') +
      '<div class="fc-q">Client / project (optional)</div><input class="in" id="fbw" placeholder="e.g. Mr A · Lilac 2BR" maxlength="60"><div class="fc-q">Note (optional)</div><textarea class="in" id="fbn" rows="2" maxlength="300" placeholder="e.g. Budget 1.8M, wants handover 2028"></textarea>' +
      '<button class="btn full" id="fbok" style="margin-top:10px">Save</button><button class="btn ghost full" id="fbsk" style="margin-top:6px">Skip for now</button>'), b = m.firstChild;
    var pick = function (a, set) { [].forEach.call(b.querySelectorAll('[' + a + ']'), function (e) { e.onclick = function () { [].forEach.call(b.querySelectorAll('[' + a + ']'), function (x) { x.classList.toggle('on', x === e) }); set(e.getAttribute(a)) } }) };
    pick('data-fo2', function (v) { o = v }); pick('data-fn2', function (v) { nx = v });
    var rec = function (sk) { var Pp = D.plan = D.plan || {}, R = Pp.mfb = Pp.mfb || []; R.push({ d: ld(), n: n, o: sk ? '' : o, x: sk ? '' : nx, w: sk ? '' : String(b.querySelector('#fbw').value || '').trim(), t: sk ? '' : String(b.querySelector('#fbn').value || '').trim() }); if (R.length > 1500) R.splice(0, R.length - 1500); save() };
    b.querySelector('#fbok').onclick = function () { rec(0); m.remove(); if (window.FX && FX.toast) FX.toast('📝 Saved with your meeting'); setTimeout(nudge, 600) };
    b.querySelector('#fbsk').onclick = function () { rec(1); m.remove(); setTimeout(nudge, 600) };
  }

  // 3 · the nudge: meetings since the last deal against the person's rate
  function meetKey(D) { try { return window.SUBC ? SUBC.keyOf(D, 'meet') : 'meet' } catch (e) { return 'meet' } }
  function meetsSince(D, from) { var L = (D.plan || {}).log || {}, k = meetKey(D); return Object.keys(L).filter(function (d) { return d > from }).reduce(function (t, d) { return t + (+L[d][k] || 0) }, 0) }
  function lastDeal(D) { var ds = (((D.plan || {}).deals) || []).filter(function (x) { return x.t === 'deal' && x.date }).map(function (x) { return x.date }).sort(); return ds[ds.length - 1] || '' }
  function rate(D, g) { var since = ld(new Date(Date.now() - 180 * 864e5)), n = (((D.plan || {}).deals) || []).filter(function (x) { return x.t === 'deal' && x.date >= since }).length; if (n >= 3) { var mt = meetsSince(D, since); if (mt > 0) return Math.max(2, Math.round(mt / n)) } return +g.mpd || +((D.dial || {}).mpd) || 10 }
  function nudge() {
    var D = P(); if (!D || document.querySelector('.ob-wel')) return; var g = goals(D).map(function (x) { return x.main ? D.goal : real(D, x.id) }).filter(function (g) { var B = g && (g.lad || g.pm); return B && (B.params || []).some(function (p) { return /meet|viewing/i.test(p.n) }) && (B.params || []).some(function (p) { return /\bdeal|clos/i.test(p.n) }) })[0]; if (!g) return;
    var Pp = D.plan = D.plan || {}, ldl = lastDeal(D), from = ldl || ld(new Date(Date.now() - 60 * 864e5)), m0 = meetsSince(D, from), R = rate(D, g), N = Pp.ndg || {};
    if (N.from !== from) N = { from: from, at: R }; if (m0 < (N.at || R)) { Pp.ndg = N; return }
    var m = sheet('<h2 style="text-align:center;margin:0">🤔 ' + m0 + ' meetings since your last deal</h2><p class="sub" style="text-align:center">Your rate is about 1 deal for every ' + R + ' meetings, so by now one of them could be a deal. Where is it?</p>' +
      '<button class="btn full" id="ngd">🤝 Yes, log the deal</button><button class="btn ghost full" id="nge" style="margin-top:6px">✍️ It\'s at EOI / booking</button><button class="btn ghost full" id="ngl" style="margin-top:6px">🗣️ Still talking: show me the meetings</button><button class="btn ghost full" id="ngn" style="margin-top:6px">Not yet</button>'), b = m.firstChild;
    var later = function () { N.at = m0 + Math.max(2, Math.ceil(R / 2)); Pp.ndg = N; save() };
    var pipe = function (k, o) { if (window.PLAN && PLAN.pipe) PLAN.pipe(D, { save: save, go: PLK.go, cur: '__stay' }, k, o) };
    b.querySelector('#ngd').onclick = function () { m.remove(); later(); pipe('deal', { addDeal: 1 }) };
    b.querySelector('#nge').onclick = function () { m.remove(); later(); pipe('eoi', { add: 1 }) };
    b.querySelector('#ngn').onclick = function () { m.remove(); later() };
    b.querySelector('#ngl').onclick = function () { m.remove(); later(); list(from) };
  }
  var OL = { hot: '🔥 Very interested', warm: '🙂 Interested', think: '🤔 Thinking', no: '❌ Not now' }, XL = { view: '🏠 Viewing', eoi: '✍️ EOI', call: '📞 Call back', offer: '📄 Send offer', none: '— No next step' };
  function list(from) { var D = P(), R = (((D.plan || {}).mfb) || []).filter(function (r) { return r.d > from }).slice().reverse();
    var m = sheet('<h2 style="text-align:center;margin:0">👥 My meetings since ' + esc(from) + '</h2><p class="sub" style="text-align:center">Who to chase: the ones that went well, or have a next step waiting.</p>' +
      (R.length ? R.map(function (r) { return '<div class="fc-x" style="align-items:flex-start"><span>' + esc(r.d) + (r.n > 1 ? ' · ' + r.n + ' meetings' : '') + (r.w ? ' · <b>' + esc(r.w) + '</b>' : '') + '<br><small class="sub" style="font-weight:600">' + (r.o ? OL[r.o] : 'No answer') + (r.x ? ' · next: ' + XL[r.x] : '') + (r.t ? '<br>' + esc(r.t) : '') + '</small></span></div>' }).join('') : '<p class="sub">No meeting notes yet. From now on, each meeting you log asks "what happened?".</p>') +
      '<button class="btn ghost full" id="lsx" style="margin-top:10px">Close</button>'); m.firstChild.querySelector('#lsx').onclick = function () { m.remove() } }

  // 4 · this month's goal report
  function done(D, g, B, i, p, from, to) {
    var n = String(p.n || '') + ' ' + String(p.u || ''), L = (D.plan || {}).log || {}, days = Object.keys(L).filter(function (d) { return d >= from && d <= to }), sumK = function (k) { return days.reduce(function (t, d) { return t + (+L[d][k] || 0) }, 0) };
    if (p.u !== 'AED' && /\bdeal|clos/i.test(n)) return (((D.plan || {}).deals) || []).filter(function (x) { return x.t === 'deal' && x.date >= from && x.date <= to }).length;
    if (p.u !== 'AED' && /\beoi|booking|reserv/i.test(n)) return (((D.plan || {}).deals) || []).filter(function (x) { return x.t === 'eoi' && (x.date || '') >= from && (x.date || '') <= to }).length + (B.log || []).filter(function (l) { return l.i === i && l.d >= from && l.d <= to }).reduce(function (t, l) { return t + (+l.n || 0) }, 0);
    var kind = window.SUBC && p.u !== 'AED' ? (/meet|viewing|appoint/i.test(n) ? 'meet' : /\bcall/i.test(n) ? 'call' : '') : '';
    if (kind) return sumK(SUBC.keyOf(D, kind));
    var bl = (B.log || []).filter(function (l) { return l.i === i && l.d >= from && l.d <= to }).reduce(function (t, l) { return t + (+l.n || 0) }, 0); return p.cm ? Math.max(bl, sumK(p.cm)) : bl;
  }
  function report(gid, ym) {
    var D = P(), g = real(D, gid); if (!g) return; var B = box(g), now = new Date(), y = ym ? +ym.slice(0, 4) : now.getFullYear(), mo = ym ? +ym.slice(5, 7) - 1 : now.getMonth(), first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0), from = ld(first), to = ld(last), isNow = y === now.getFullYear() && mo === now.getMonth(), dim = last.getDate(), work = Math.round(dim * 26 / 30.4);
    var rows = B.params.map(function (p, i) { var tgt = p.per === 'm' ? +p.of : p.per === 'w' ? Math.round(+p.of * dim / 7) : Math.round(+p.of * work), v = done(D, g, B, i, p, from, to); return { p: p, v: v, t: Math.max(1, tgt), pc: Math.min(100, Math.round(v / Math.max(1, tgt) * 100)) } });
    rows = rows.slice(0, 3); var S = slotsOf(D, g), T = topics(g), dd = []; for (var dx = new Date(first); dx <= last; dx.setDate(dx.getDate() + 1)) dd.push(ld(dx));
    ['d', 'h1', 'h2'].forEach(function (k) { var z = S[k]; if (!z || !z.t || !z.t.length) return; var v = 0; z.t.forEach(function (t) { dd.forEach(function (d) { v += tval(D, t, d) }) }); var tg = (+z.of || 0) * work; rows.push({ p: { ic: SLOT[k][0], n: SLOT[k][1] + ' · ' + z.t.map(function (t) { return (T[t] || ['', t])[1] }).join(', ') }, v: v, t: tg || Math.max(1, v), pc: tg ? Math.min(100, Math.round(v / tg * 100)) : 100, free: !tg }) });   // the 3 day boxes, with each part counted
    var col = ['#F3C448', '#A78BFA', '#2ECC71', '#60A5FA', '#3CE6D2', '#F472B6'], R = (((D.plan || {}).mfb) || []).filter(function (r) { return r.d >= from && r.d <= to }), think = R.filter(function (r) { return (r.o === 'think' || r.o === 'warm' || r.o === 'hot') && (!r.x || r.x === 'none') }).reduce(function (t, r) { return t + (+r.n || 1) }, 0);
    var short = rows.filter(function (r) { return !r.free && r.v < r.t }).sort(function (a, b) { return a.pc - b.pc }), mn = first.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    var m = sheet('<h2 style="text-align:center;margin:0">📊 ' + mn + ': my goal report</h2><p class="sub" style="text-align:center">' + esc(g.text || '') + (isNow ? ' · so far this month' : '') + '</p>' +
      (rows.length ? rows.map(function (r, i) { return '<div class="fc-r"><div class="t"><span>' + esc(r.p.ic || '•') + ' ' + esc(r.p.n) + '</span><span>' + fmt(r.v) + ' / ' + fmt(r.t) + '</span></div><div class="fc-bar"><i style="width:' + r.pc + '%;background:' + (r.v >= r.t ? '#2ECC71' : col[i % col.length]) + '"></i></div></div>' }).join('') : '<p class="sub">This goal has no focus steps yet.</p>') +
      (rows.length ? '<div style="margin-top:12px;padding:10px;border-radius:12px;border:1px solid rgba(255,150,100,.5);background:rgba(255,120,80,.1);font-size:13px;line-height:1.5">' + (short.length ? '📉 <b>What didn\'t happen:</b> ' + short.slice(0, 3).map(function (r) { return fmt(r.t - r.v) + ' ' + esc(String(r.p.n).toLowerCase()) + ' short' }).join(', ') + '.' : '🏆 <b>Every focus step reached its target.</b>') + (think ? '<br>🗣️ ' + think + ' meeting' + (think > 1 ? 's' : '') + ' went well but have no next step yet.' : '') + (short.length ? '<br>🎯 <b>Focus for ' + (isNow ? 'the rest of the month' : 'next month') + ':</b> ' + esc(short[0].p.n) + (think ? ', and chase the ' + think + ' open meetings' : '') + '.' : '') + '</div>' : '') +
      '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn ghost sm" id="rpp" style="flex:1">‹ Month before</button>' + (isNow ? '' : '<button class="btn ghost sm" id="rpn" style="flex:1">Next month ›</button>') + '</div><button class="btn ghost full" id="rpx" style="margin-top:6px">Close</button>'), b = m.firstChild;
    b.querySelector('#rpx').onclick = function () { m.remove() };
    b.querySelector('#rpp').onclick = function () { m.remove(); report(gid, ld(new Date(y, mo - 1, 1)).slice(0, 7)) };
    if (b.querySelector('#rpn')) b.querySelector('#rpn').onclick = function () { m.remove(); report(gid, ld(new Date(y, mo + 1, 1)).slice(0, 7)) };
  }
  // on the 1st–3rd of a month: last month's report, once
  function monthly() { var D = P(); if (!D || document.querySelector('.ob-wel')) return; var now = new Date(); if (now.getDate() > 3) return; var pm = ld(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7), Pp = D.plan = D.plan || {}; if (Pp.frep === pm) return;
    var g = goals(D).filter(function (x) { var r = x.main ? D.goal : real(D, x.id), B = r && (r.lad || r.pm); return B && (B.params || []).length })[0]; if (!g) return; Pp.frep = pm; save(); report(g.id, pm) }

  document.addEventListener('click', function (e) { var sl = e.target.closest && e.target.closest('[data-gdslot]'); if (sl) { e.preventDefault(); e.stopPropagation(); var D0 = P(), gid0 = (D0 && D0.dial && D0.dial.gid) || 'main'; slotLog(gid0, sl.getAttribute('data-gdslot')); return } var t = e.target.closest && e.target.closest('[data-fce],[data-fcr]'); if (!t) return; e.preventDefault(); e.stopPropagation(); if (t.hasAttribute('data-fce')) edit(t.getAttribute('data-fce')); else report(t.getAttribute('data-fcr')) }, true);
  // meetings / viewings logged from the meter: ask what happened
  function hookSubc() { if (!window.SUBC || SUBC.__fc) return; var s0 = SUBC.sheet; SUBC.sheet = function (D, kind, opt, done0) { if (kind !== 'meet') return s0.apply(this, arguments); return s0.call(this, D, kind, opt, function (n, parts) { var r = done0 && done0.apply(this, arguments); setTimeout(function () { feedback(n) }, 400); return r }) }; SUBC.__fc = 1 }
  var tries = 0; (function wait() { hookSubc(); if ((!window.SUBC || !SUBC.__fc) && ++tries < 40) setTimeout(wait, 500) })();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(function () { nudge(); monthly() }, 2500) });
  setTimeout(function () { monthly(); nudge() }, 6000);
  css();
  window.FOCUS = { slotRows: slotRows, slotTiles: slotTiles, slotLog: slotLog, slotsOf: slotsOf, tval: tval, topics: topics, html: html, edit: edit, feedback: feedback, nudge: nudge, report: report, list: list, mx: function (g) { return Object.assign({ calls: 1, h1: 1, h2: 1 }, (g && g.mx) || {}) } };
  try { if (window.PLDOCK) setTimeout(function () { try { PLDOCK() } catch (e) {} }, 50) } catch (e) {}   // the goal meter may have been drawn before this file loaded: draw it again with Day / 1st half / 2nd half (Sam, 28 Dec 2026)
})();
