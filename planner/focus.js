/* 🪜 Goal full circle (Sam, 26 Dec 2026)
   1 · every goal shows "What gets me there?": its focus steps (the old "parameters") in plain words, with ✏️ / ✕ / ＋ and "create my own".
       These are the boxes in the goal meter strip; the extras (📞 calls today, 🌅 1st half, 🌇 2nd half) can be switched on or off too.
   2 · logging meetings / viewings asks "what happened?" (how it went, next step, client, note) and keeps a record.
   3 · the nudge: after about as many meetings as usually make one deal, "Where is the deal?" (never counted by itself).
   4 · the monthly goal report: each focus step, done against target, what didn't happen, and next month's focus. */
(function () {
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
    var g = x.main ? D.goal : x; if (!g || x.done) return ''; var B = g.lad || g.pm, L = (B && B.params) || [], M = mx(g), ex = [M.calls ? '📞 Calls today' : '', M.h1 ? '🌅 1st half' : '', M.h2 ? '🌇 2nd half' : ''].filter(Boolean);
    return '<div class="fc-box" data-fcb="' + esc(x.id) + '"><div class="fc-h"><b>🪜 What gets me there?</b><button type="button" class="btn ghost sm" data-fce="' + esc(x.id) + '">✏️ Change</button></div>' +
      (L.length ? '<div class="fc-l">' + L.map(function (p, i) { return '<span class="fc-s"><i>' + (i + 1) + '</i>' + esc(p.ic || '•') + ' ' + esc(p.n) + ' <small>' + stepTxt(p) + '</small></span>' }).join('') + '</div>'
        : '<p class="sub" style="margin:4px 0 0">No focus steps yet. Add the steps that lead to this goal: they become the boxes at the bottom of your screen.</p><button type="button" class="btn sm full" data-fce="' + esc(x.id) + '" style="margin-top:6px">＋ Add my focus steps</button>') +
      (ex.length ? '<small class="sub" style="display:block;margin-top:4px">Also on the meter: ' + ex.join(' · ') + '</small>' : '') +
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

  // the editor: steps (edit, reorder, remove, add from the list or create my own) + extras + the meetings-per-deal number
  function edit(gid) {
    var D = P(); if (!D) return; var g = real(D, gid); if (!g) return; var B = box(g), L = B.params.map(function (p) { return Object.assign({}, p) }), M = Object.assign({ calls: 1, h1: 1, h2: 1 }, g.mx || {}), mpd = +g.mpd || +((D.dial || {}).mpd) || 0, mode = '';
    var sugg = function () { var ks = null; try { ks = window.GSUG && (GSUG.keysOf(g.prof || '') || GSUG.keysOf(GSUG.guess(D, g.text || ''))) } catch (e) {} if (!ks && window.GSUG) ks = Object.keys(GSUG.PD); var have = L.map(function (p) { return p.n }); return (ks || []).map(function (k) { var d = GSUG.PD[k]; return d ? { id: k, ic: d[0], n: d[1], of: d[2], per: d[3], u: d[4] } : null }).filter(function (p) { return p && have.indexOf(p.n) < 0 }).slice(0, 24) };
    var broker = L.some(function (p) { return /meet|viewing/i.test(p.n) }) && L.some(function (p) { return /\bdeal|clos/i.test(p.n) });
    var m = sheet(''), box2 = m.firstChild;
    var draw = function () {
      var full = L.length >= MAX;
      box2.innerHTML = '<h2 style="text-align:center;margin:0">🪜 What gets me there?</h2><p class="sub" style="text-align:center;margin:4px 0 0">' + esc(g.text || 'My goal') + '</p>' +
        '<p class="sub" style="font-size:12.5px">Your focus steps, from the result down to the small daily actions. Each one is a box at the bottom of your screen: tap it to add what you did. Up to ' + MAX + '.</p>' +
        L.map(function (p, i) { return '<div class="fc-row"><div class="fc-ar"><button type="button" class="btn ghost sm" data-fu="' + i + '"' + (i ? '' : ' disabled') + '>▲</button><button type="button" class="btn ghost sm" data-fd="' + i + '"' + (i < L.length - 1 ? '' : ' disabled') + '>▼</button></div><div style="font-size:22px;text-align:center">' + esc(p.ic || '•') + '</div><div><div class="fc-n">' + esc(p.n) + '</div><div class="fc-t"><input class="in" inputmode="numeric" data-fo="' + i + '" value="' + esc(p.of) + '"><select class="in" data-fp="' + i + '">' + ['d', 'w', 'm'].map(function (k) { return '<option value="' + k + '"' + (p.per === k ? ' selected' : '') + '>' + PER[k] + '</option>' }).join('') + '</select></div></div><button type="button" class="x" data-fx="' + i + '" aria-label="Remove" style="font-size:18px">✕</button></div>' }).join('') +
        (mode === 'add' ? '<div class="fc-q">Pick a step</div>' + sugg().map(function (p, i) { return '<button type="button" class="fc-ch" data-fa="' + i + '">' + esc(p.ic) + ' ' + esc(p.n) + '</button>' }).join('') + '<div style="margin-top:8px"><button type="button" class="btn ghost sm" id="fcown">✍️ Create my own</button> <button type="button" class="btn ghost sm" id="fccx">Close list</button></div>'
          : mode === 'own' ? '<div class="fc-q">✍️ My own step</div><div style="display:flex;flex-wrap:wrap;gap:2px" id="fcic">' + ICONS.map(function (c, i) { return '<button type="button" class="fc-ch' + (i === 0 ? ' on' : '') + '" data-fi="' + c + '" style="padding:5px 8px;font-size:17px">' + c + '</button>' }).join('') + '</div><input class="in" id="fcon" placeholder="What is it? e.g. Contracts signed, Site visits, Reviews" style="margin-top:8px"><div class="fc-t"><input class="in" id="fcoo" inputmode="numeric" placeholder="How many"><select class="in" id="fcop"><option value="d">a day</option><option value="w" selected>a week</option><option value="m">a month</option></select></div><div style="margin-top:8px;display:flex;gap:6px"><button type="button" class="btn sm" id="fcoa">＋ Add it</button><button type="button" class="btn ghost sm" id="fccx">Cancel</button></div>'
          : (full ? '<p class="sub" style="text-align:center">That\'s ' + MAX + ' steps, the most that fit. Remove one to add another.</p>' : '<button type="button" class="btn ghost full" id="fcadd" style="margin-top:8px">＋ Add a step</button>')) +
        '<div class="fc-q">Also on my goal meter</div>' +
        [['calls', '📞 Calls today', 'Counted from your phone or typed in'], ['h1', '🌅 1st half', 'Morning messages: WhatsApp, SMS, email'], ['h2', '🌇 2nd half', 'Afternoon follow-ups and referrals']].map(function (x) { return '<div class="fc-x"><span>' + x[1] + '<br><small class="sub" style="font-weight:600">' + x[2] + '</small></span><button type="button" class="fc-sw' + (M[x[0]] ? ' on' : '') + '" data-fs="' + x[0] + '" aria-label="' + x[1] + '"></button></div>' }).join('') +
        (broker ? '<div class="fc-q">Meetings for one deal</div><p class="sub" style="font-size:12.5px;margin:2px 0 4px">How many meetings or viewings usually make one deal for you? I\'ll ask "where is the deal?" when you reach it. Once you have a few deals, your real rate is used.</p><input class="in" id="fcmpd" inputmode="numeric" value="' + (mpd || 10) + '" style="max-width:120px">' : '') +
        '<button class="btn full" id="fcok" style="margin-top:12px">✅ Save</button><button class="btn ghost full" id="fcno" style="margin-top:6px">Cancel</button>';
      var q = function (s) { return box2.querySelector(s) }, all = function (s, f) { [].forEach.call(box2.querySelectorAll(s), f) };
      all('[data-fo]', function (e) { e.oninput = function () { L[+e.getAttribute('data-fo')].of = Math.max(0, +String(e.value).replace(/[^\d.]/g, '') || 0) } });
      all('[data-fp]', function (e) { e.onchange = function () { L[+e.getAttribute('data-fp')].per = e.value } });
      all('[data-fx]', function (e) { e.onclick = function () { L.splice(+e.getAttribute('data-fx'), 1); draw() } });
      all('[data-fu]', function (e) { e.onclick = function () { var i = +e.getAttribute('data-fu'); L.splice(i - 1, 0, L.splice(i, 1)[0]); draw() } });
      all('[data-fd]', function (e) { e.onclick = function () { var i = +e.getAttribute('data-fd'); L.splice(i + 1, 0, L.splice(i, 1)[0]); draw() } });
      all('[data-fs]', function (e) { e.onclick = function () { var k = e.getAttribute('data-fs'); M[k] = M[k] ? 0 : 1; e.classList.toggle('on', !!M[k]) } });
      var S = mode === 'add' ? sugg() : null; all('[data-fa]', function (e) { e.onclick = function () { if (L.length >= MAX) return; var p = S[+e.getAttribute('data-fa')]; L.push({ id: p.id, ic: p.ic, n: p.n, of: p.of, per: p.per, u: p.u }); mode = L.length >= MAX ? '' : 'add'; draw() } });
      var icn = ICONS[0]; all('[data-fi]', function (e) { e.onclick = function () { icn = e.getAttribute('data-fi'); all('[data-fi]', function (x) { x.classList.toggle('on', x === e) }) } });
      if (q('#fcadd')) q('#fcadd').onclick = function () { mode = 'add'; draw() };
      if (q('#fcown')) q('#fcown').onclick = function () { mode = 'own'; draw(); setTimeout(function () { var i = q('#fcon'); if (i) i.focus() }, 50) };
      if (q('#fccx')) q('#fccx').onclick = function () { mode = ''; draw() };
      if (q('#fcoa')) q('#fcoa').onclick = function () { var n = String(q('#fcon').value || '').trim(), of = +String(q('#fcoo').value || '').replace(/[^\d.]/g, '') || 0; if (!n) { q('#fcon').focus(); return } if (!of) { q('#fcoo').focus(); return } L.push({ id: '__o', ic: icn, n: n.slice(0, 40), of: of, per: q('#fcop').value, u: n.toLowerCase().split(' ')[0] }); mode = ''; draw() };
      q('#fcno').onclick = function () { m.remove() };
      q('#fcok').onclick = function () {
        // keep the logs lined up with their steps when steps move or go (logs point at a step by its place)
        var old = B.params, map = L.map(function (p) { var j = old.indexOf(old.filter(function (o) { return o.n === p.n })[0]); return j }), log2 = [];
        (B.log || []).forEach(function (e) { var ni = map.indexOf(e.i); if (ni >= 0) log2.push(Object.assign({}, e, { i: ni })) });
        B.params = L.map(function (p) { var o = { ic: p.ic, n: p.n, of: +p.of || 1, per: p.per || 'w', u: p.u || '' }; if (p.id) o.id = p.id; return o }); B.log = log2;
        g.mx = M; var mi = q('#fcmpd'); if (mi) { g.mpd = Math.max(1, Math.round(+mi.value || 10)); if (gid === 'main' || (D.dial && D.dial.gid === gid)) { D.dial = D.dial || {}; D.dial.mpd = g.mpd } }
        if (g.chain && !g.chain.auto && B.params.length) g.chain.auto = 1;   // the strip follows these steps now (the flow is kept)
        save(); m.remove(); redraw(); try { if (PLK.go) PLK.go((window.TAB || 'plan')) } catch (e) {} if (window.FX && FX.toast) FX.toast('✅ Goal meter updated') };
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
    return (B.log || []).filter(function (l) { return l.i === i && l.d >= from && l.d <= to }).reduce(function (t, l) { return t + (+l.n || 0) }, 0);
  }
  function report(gid, ym) {
    var D = P(), g = real(D, gid); if (!g) return; var B = box(g), now = new Date(), y = ym ? +ym.slice(0, 4) : now.getFullYear(), mo = ym ? +ym.slice(5, 7) - 1 : now.getMonth(), first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0), from = ld(first), to = ld(last), isNow = y === now.getFullYear() && mo === now.getMonth(), dim = last.getDate(), work = Math.round(dim * 26 / 30.4);
    var rows = B.params.map(function (p, i) { var tgt = p.per === 'm' ? +p.of : p.per === 'w' ? Math.round(+p.of * dim / 7) : Math.round(+p.of * work), v = done(D, g, B, i, p, from, to); return { p: p, v: v, t: Math.max(1, tgt), pc: Math.min(100, Math.round(v / Math.max(1, tgt) * 100)) } });
    var col = ['#F3C448', '#A78BFA', '#2ECC71', '#60A5FA', '#3CE6D2', '#F472B6'], R = (((D.plan || {}).mfb) || []).filter(function (r) { return r.d >= from && r.d <= to }), think = R.filter(function (r) { return (r.o === 'think' || r.o === 'warm' || r.o === 'hot') && (!r.x || r.x === 'none') }).reduce(function (t, r) { return t + (+r.n || 1) }, 0);
    var short = rows.filter(function (r) { return r.v < r.t }).sort(function (a, b) { return a.pc - b.pc }), mn = first.toLocaleString('en-US', { month: 'long', year: 'numeric' });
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

  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-fce],[data-fcr]'); if (!t) return; e.preventDefault(); e.stopPropagation(); if (t.hasAttribute('data-fce')) edit(t.getAttribute('data-fce')); else report(t.getAttribute('data-fcr')) }, true);
  // meetings / viewings logged from the meter: ask what happened
  function hookSubc() { if (!window.SUBC || SUBC.__fc) return; var s0 = SUBC.sheet; SUBC.sheet = function (D, kind, opt, done0) { if (kind !== 'meet') return s0.apply(this, arguments); return s0.call(this, D, kind, opt, function (n, parts) { var r = done0 && done0.apply(this, arguments); setTimeout(function () { feedback(n) }, 400); return r }) }; SUBC.__fc = 1 }
  var tries = 0; (function wait() { hookSubc(); if ((!window.SUBC || !SUBC.__fc) && ++tries < 40) setTimeout(wait, 500) })();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(function () { nudge(); monthly() }, 2500) });
  setTimeout(function () { monthly(); nudge() }, 6000);
  css();
  window.FOCUS = { html: html, edit: edit, feedback: feedback, nudge: nudge, report: report, list: list, mx: function (g) { return Object.assign({ calls: 1, h1: 1, h2: 1 }, (g && g.mx) || {}) } };
})();
