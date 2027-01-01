/* 🛠 Page control panel (Sam, 2 Jan 2027)
   A layer on top of the app: per page title/body sizes and colours, card and button colours, text changes, and small CSS/JS add-ons.
   Members get the published layer. Sam edits a draft that only he sees until he taps Publish. The app's own files are never changed.
   Pages are keyed tab / section / sub-section (e.g. "port", "port/prop", "port/prop/land"); deeper keys win.
   Safety: open the app with ?noskin=1 to switch the whole layer off on that device. */
(function () {
  if (window.SKIN) return;
  var OFF = /[?&]noskin=1/.test(location.search); try { if (OFF) sessionStorage.setItem('pl_noskin', '1'); else if (sessionStorage.getItem('pl_noskin') === '1') OFF = true } catch (e) {}
  var PUB = { pages: {} }, DRAFT = null, PREV = false, lastKeys = '', errs = {};
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var tok = function () { try { return (JSON.parse(localStorage.getItem('pl_s') || 'null') || {}).t || '' } catch (e) { return '' } };
  var isAdm = function () { return !!window.PLADMIN };
  var preview = function () { try { return isAdm() && localStorage.getItem('pl_skinprev') !== '0' } catch (e) { return isAdm() } };
  var layer = function () { return preview() && DRAFT ? DRAFT : PUB };
  var L2 = '#app [data-vt], #app [data-mt], #app [data-gv]', L3 = '#app [data-ps]';
  var uniq = function (sel) { var seen = {}, out = []; [].forEach.call(document.querySelectorAll(sel), function (b) { var a = b.getAttribute('data-vt') || b.getAttribute('data-mt') || b.getAttribute('data-gv') || b.getAttribute('data-ps'); if (!a || seen[a] || !b.offsetParent || b.classList.contains('ds-tile') || b.hasAttribute('data-pm')) return; seen[a] = 1; out.push({ v: a, n: (b.innerText || b.textContent || a).replace(/\s+/g, ' ').trim().slice(0, 40), on: !b.classList.contains('ghost'), b: b }) }); return out };
  function state() { var t = document.body.getAttribute('data-tab') || 'home', s2 = uniq(L2), s3 = uniq(L3), a2 = s2.filter(function (x) { return x.on })[0], a3 = s3.filter(function (x) { return x.on })[0];
    var k = [t]; if (a2) { k.push(t + '/' + a2.v); if (a3) k.push(t + '/' + a2.v + '/' + a3.v) } return { tab: t, s2: s2, s3: s3, a2: a2, a3: a3, keys: k } }

  // ---------- apply the layer ----------
  function css(L) { var P = (L && L.pages) || {}, ks = Object.keys(P).sort(function (a, b) { return a.split('/').length - b.split('/').length }), out = '';
    ks.forEach(function (k) { var x = P[k], s = 'body[data-pk~="' + k + '"]', T = [s + ' #app .h2', s + ' #app h1', s + ' #app h2', s + ' #app h3'].join(','), B = [s + ' #app p', s + ' #app .sub', s + ' #app .lbl', s + ' #app li'].join(',');
      if (x.ts) out += T + '{font-size:' + x.ts + 'px!important}'; if (x.tc) out += T + '{color:' + x.tc + '!important;-webkit-text-fill-color:' + x.tc + '!important}';
      if (x.bs) out += B + '{font-size:' + x.bs + 'px!important}'; if (x.bc) out += B + '{color:' + x.bc + '!important;-webkit-text-fill-color:' + x.bc + '!important}';
      if (x.cb) out += s + ' #app section.card{background:' + x.cb + '!important}';
      if (x.ac) out += s + ' #app .btn:not(.ghost){background:' + x.ac + '!important}';
      if (x.css) out += s + '{' + x.css + '}' }); return out }
  var lastCss = null;
  function apply() { if (OFF) return; var st = state(), L = layer(), P = L.pages || {}, kstr = st.keys.join(' '); document.body.setAttribute('data-pk', kstr);
    var c = css(L); if (c !== lastCss) { var el = document.getElementById('skinst'); if (!el) { el = document.createElement('style'); el.id = 'skinst'; document.head.appendChild(el) } el.textContent = c; lastCss = c }
    var app = document.getElementById('app'); if (!app) return;
    var R = []; st.keys.forEach(function (k) { ((P[k] && P[k].txt) || []).forEach(function (r) { if (r[0] && r[1] && r[0] !== r[1]) R.push(r) }) });
    if (R.length) { var w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null), n; while ((n = w.nextNode())) { if (n.__sk === n.nodeValue) continue; var v = n.nodeValue, v0 = v; R.forEach(function (r) { if (v.indexOf(r[0]) >= 0 && (r[1].indexOf(r[0]) < 0 || v.indexOf(r[1]) < 0)) v = v.split(r[0]).join(r[1]) }); if (v !== v0) n.nodeValue = v; n.__sk = n.nodeValue } }
    var fresh = app.firstElementChild && !app.firstElementChild.__skr; if (fresh || kstr !== lastKeys) { if (app.firstElementChild) app.firstElementChild.__skr = 1; lastKeys = kstr; runJs(st.keys, P) }
    if (PANEL) PANEL.sync(st) }
  function runJs(keys, P) { keys.forEach(function (k) { var j = P[k] && P[k].js; if (!j) return; try { new Function('app', 'D', j)(document.getElementById('app'), window.PLK && PLK.getD && PLK.getD()); delete errs[k] } catch (e) { errs[k] = String(e && e.message || e); try { console.warn('[page layer ' + k + ']', e) } catch (x) {} } }) }
  var tm; function later() { clearTimeout(tm); tm = setTimeout(apply, 120) }
  if (!OFF) { try { new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
    fetch('/api/pl/skin').then(function (r) { return r.json() }).then(function (j) { if (j && j.pub) { PUB = j.pub; lastCss = null; apply() } }).catch(function () {}) }
  var api = function (act, extra, cb) { var b = { t: tok(), act: act }; for (var k in extra) b[k] = extra[k]; fetch('/api/pl/skin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) { return r.json() }).then(function (j) { cb && cb(j) }).catch(function () { cb && cb(null) }) };

  // ---------- the floating control panel (admin only) ----------
  var PANEL = null;
  var FILES = { home: 'index.html', plan: 'gplan.js', cal: 'index.html', path: 'index.html', apps: 'index.html', fam: 'index.html', astro: 'money.js', studio: 'index.html', day: 'index.html', jr: 'index.html', health: 'index.html', money: 'money.js', port: 'port.js', future: 'port.js', learn: 'learn.js' };
  function open() { if (!isAdm()) { alert('Only admins can use the control panel.'); return } if (PANEL) { PANEL.show(); return }
    var TABS = window.PLTABS || [['home', '🏠', 'Home']], cur = null, depth = null, dirty = 0, saveT = 0, picking = 0, min = 0;
    var p = document.createElement('div'); p.id = 'skinp';
    p.style.cssText = 'position:fixed;z-index:2147483000;right:12px;bottom:12px;width:min(400px,calc(100vw - 24px));max-height:50vh;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:18px;border:1.5px solid #D4AF37;background:linear-gradient(160deg,#13707F,#0A3A45);color:#fff;font:14px Montserrat,system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.55);padding:12px';
    document.body.appendChild(p);
    var I = 'width:100%;padding:9px;border-radius:10px;border:1px solid rgba(243,220,151,.45);background:#0b1830;color:#fff;font-size:16px;margin-top:4px;box-sizing:border-box';
    var B = 'padding:9px 12px;border-radius:12px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:800 13px Montserrat,system-ui;cursor:pointer';
    var G = 'padding:9px 12px;border-radius:12px;background:transparent;border:1.5px solid #D4AF37;color:#F3DC97;font:800 13px Montserrat,system-ui;cursor:pointer';
    var lvl = function (st) { var n = st.keys.length - 1; return depth == null ? n : Math.min(depth, n) }, key = function (st) { return st.keys[lvl(st)] };
    var D0 = function () { DRAFT = DRAFT || { pages: {} }; DRAFT.pages = DRAFT.pages || {}; return DRAFT };
    var pg = function (k) { var d = D0(); return d.pages[k] = d.pages[k] || {} };
    var tidy = function (k) { var d = D0(), x = d.pages[k]; if (!x) return; Object.keys(x).forEach(function (f) { if (x[f] === '' || x[f] == null || (Array.isArray(x[f]) && !x[f].length)) delete x[f] }); if (!Object.keys(x).length) delete d.pages[k] };
    var changed = function () { dirty = 1; lastCss = null; lastKeys = ''; apply(); msg('✏️ Changed: saving the draft…'); clearTimeout(saveT); saveT = setTimeout(saveDraft, 1200) };
    var msg = function (t) { var m = p.querySelector('#skm'); if (m) m.textContent = t };
    function saveDraft(cb) { api('save', { layer: D0() }, function (j) { if (j && j.ok) { dirty = 0; DRAFT = j.draft; msg('💾 Draft saved · only you see it. Tap Publish when happy.') } else msg(j && j.err === 'auth' ? 'Only admins can save.' : '⚠️ Could not save. Check your connection.'); cb && cb(j) }) }
    function head() { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">🛠 Page control</b><span style="display:flex;gap:6px"><button data-min style="' + G + ';padding:6px 10px">' + (min ? '▢' : '—') + '</button><button data-cls style="' + G + ';padding:6px 10px">✕</button></span></div>' }
    function draw(st) { st = st || state(); cur = st;
      if (min) { p.style.maxHeight = ''; p.innerHTML = head() + '<div style="font-size:12px;opacity:.8;margin-top:4px">' + esc(st.keys[st.keys.length - 1]) + '</div>'; wire(); return }
      p.style.maxHeight = innerWidth < 700 ? '50vh' : 'min(80vh,760px)';
      var k = key(st), x = (D0().pages[k]) || {}, tabN = (TABS.filter(function (t) { return t[0] === st.tab })[0] || [st.tab, '📄', st.tab]);
      var row = function (lab, id, type, val, extra) { return '<label style="display:block;margin-top:10px;font-size:12.5px;font-weight:800;color:#F3DC97">' + lab + '</label>' + (type === 'color' ? '<div style="display:flex;gap:6px;align-items:center;margin-top:4px"><input type="color" id="' + id + '" value="' + (val || '#ffffff') + '" style="width:54px;height:40px;border:0;background:none;padding:0"><span style="font-size:12.5px;opacity:.8">' + (val ? esc(val) : 'not changed') + '</span>' + (val ? '<button data-clr="' + id + '" style="' + G + ';padding:6px 10px;margin-left:auto">Reset</button>' : '') + '</div>' : '<div style="display:flex;gap:8px;align-items:center"><input type="range" id="' + id + '" min="' + extra[0] + '" max="' + extra[1] + '" value="' + (val || extra[2]) + '" style="flex:1"><b style="width:54px;text-align:right">' + (val ? val + 'px' : 'auto') + '</b>' + (val ? '<button data-clr="' + id + '" style="' + G + ';padding:6px 10px">Reset</button>' : '') + '</div>') };
      p.innerHTML = head() +
        '<div style="margin-top:6px;font-size:12px;padding:6px 8px;border-radius:10px;background:rgba(243,196,72,.15)">' + (preview() ? '👁 You see your <b>draft</b>. Members still see the published version.' : '👁 You see the <b>published</b> version.') + ' <a href="#" data-pv style="color:#ffd23f">' + (preview() ? 'Show published' : 'Show my draft') + '</a></div>' +
        '<label style="display:block;margin-top:10px;font-size:12.5px;font-weight:800;color:#F3DC97">1 · Page</label><select id="sk1" style="' + I + '">' + TABS.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === st.tab ? ' selected' : '') + '>' + t[1] + ' ' + esc(t[2]) + '</option>' }).join('') + '</select>' +
        (st.s2.length ? '<label style="display:block;margin-top:8px;font-size:12.5px;font-weight:800;color:#F3DC97">2 · Section of ' + esc(tabN[2]) + '</label><select id="sk2" style="' + I + '"><option value="">— the whole ' + esc(tabN[2]) + ' page —</option>' + st.s2.map(function (s) { return '<option value="' + esc(s.v) + '"' + (s.on && lvl(st) >= 1 ? ' selected' : '') + '>' + esc(s.n) + '</option>' }).join('') + '</select>' : '') +
        (st.s3.length && st.a2 ? '<label style="display:block;margin-top:8px;font-size:12.5px;font-weight:800;color:#F3DC97">3 · Inside ' + esc(st.a2.n) + '</label><select id="sk3" style="' + I + '"><option value="">— all of ' + esc(st.a2.n) + ' —</option>' + st.s3.map(function (s) { return '<option value="' + esc(s.v) + '"' + (s.on && lvl(st) >= 2 ? ' selected' : '') + '>' + esc(s.n) + '</option>' }).join('') + '</select>' : '') +
        '<div style="margin-top:10px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.2);font-size:12.5px">Editing <b>' + esc([tabN[2]].concat(lvl(st) >= 1 && st.a2 ? [st.a2.n] : [], lvl(st) >= 2 && st.a3 ? [st.a3.n] : []).join(' › ')) + '</b>' + (lvl(st) > 0 ? '<br><span style="opacity:.75">Changes here win over the ones set for ' + esc(st.keys.slice(0, lvl(st)).join(' and ')) + '.</span>' : '<br><span style="opacity:.75">Applies to every section of this page.</span>') + '</div>' +
        '<details open style="margin-top:8px"><summary style="font-weight:800;cursor:pointer">🎨 Sizes and colours</summary>' +
          row('Title size', 'sk_ts', 'range', x.ts, [10, 48, 22]) + row('Title colour', 'sk_tc', 'color', x.tc) + row('Body text size', 'sk_bs', 'range', x.bs, [10, 30, 14]) + row('Body text colour', 'sk_bc', 'color', x.bc) + row('Card background', 'sk_cb', 'color', x.cb) + row('Main button colour', 'sk_ac', 'color', x.ac) + '<p style="font-size:11.5px;opacity:.7;margin:8px 0 0">If a text colour is too hard to read on its background, the app shifts it a little lighter or darker so it stays readable.</p></details>' +
        '<details style="margin-top:8px"' + ((x.txt || []).length ? ' open' : '') + '><summary style="font-weight:800;cursor:pointer">✏️ Text on this page (' + (x.txt || []).length + ')</summary><p style="font-size:12px;opacity:.8;margin:6px 0">Change any words on this page. Tap <b>Pick from the page</b>, then tap the words you want to change.</p>' +
          (x.txt || []).map(function (r, i) { return '<div style="margin-top:8px;padding:8px;border-radius:12px;background:rgba(0,0,0,.2)"><input data-tf="' + i + '" value="' + esc(r[0]) + '" placeholder="Words on the page" style="' + I + '"><input data-tt="' + i + '" value="' + esc(r[1]) + '" placeholder="Change to" style="' + I + '"><button data-tx="' + i + '" style="' + G + ';margin-top:6px;padding:6px 10px">Remove</button></div>' }).join('') +
          '<div style="display:flex;gap:6px;margin-top:8px"><button data-pick style="' + B + ';flex:1">' + (picking ? '👆 Tap the words now… (cancel)' : '👆 Pick from the page') + '</button><button data-tadd style="' + G + '">➕ Add</button></div></details>' +
        '<details style="margin-top:8px"' + (x.css || x.js ? ' open' : '') + '><summary style="font-weight:800;cursor:pointer">🧩 Code for this page</summary>' +
          '<label style="display:block;margin-top:8px;font-size:12.5px;font-weight:800;color:#F3DC97">CSS (looks) · e.g. <code>.h2{letter-spacing:1px}</code></label><textarea id="sk_css" spellcheck="false" style="' + I + ';min-height:90px;font:13px ui-monospace,Menlo,monospace">' + esc(x.css || '') + '</textarea>' +
          '<label style="display:block;margin-top:8px;font-size:12.5px;font-weight:800;color:#F3DC97">JavaScript (runs each time this page opens) · <code>app</code> = the page, <code>D</code> = the member’s data</label><textarea id="sk_js" spellcheck="false" style="' + I + ';min-height:90px;font:13px ui-monospace,Menlo,monospace">' + esc(x.js || '') + '</textarea>' +
          (errs[k] ? '<p style="color:#ffb3bd;font-size:12.5px;margin:6px 0">⚠️ Your JavaScript stopped with: ' + esc(errs[k]) + '</p>' : '') +
          '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button data-code style="' + B + '">▶️ Apply code</button><button data-src style="' + G + '">📄 See this page’s real code</button></div></details>' +
        '<div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap"><button data-pub style="' + B + ';flex:1">🚀 Publish to everyone</button><button data-rst style="' + G + '">Reset this page</button></div>' +
        '<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button data-undo style="' + G + ';flex:1">↩️ Undo last publish</button><button data-dis style="' + G + ';flex:1">🗑 Drop my draft</button></div>' +
        '<p id="skm" style="font-size:12px;opacity:.85;margin:8px 0 0">' + (dirty ? '✏️ Saving…' : 'Changes save as a draft by themselves.') + '</p><p style="font-size:11px;opacity:.6;margin:4px 0 0">If a code change ever breaks the app, open it with <b>?noskin=1</b> at the end of the address to switch all of this off on that device.</p>';
      wire() }
    function wire() { var q = function (s) { return p.querySelector(s) };
      q('[data-cls]').onclick = function () { if (dirty) saveDraft(); p.style.display = 'none'; picking = 0 };
      q('[data-min]').onclick = function () { min = !min; draw() };
      if (min) return;
      q('[data-pv]').onclick = function (e) { e.preventDefault(); try { localStorage.setItem('pl_skinprev', preview() ? '0' : '1') } catch (x) {} lastCss = null; lastKeys = ''; apply(); draw() };
      q('#sk1').onchange = function () { depth = null; try { PLK.go(this.value) } catch (e) {} };
      var s2 = q('#sk2'); if (s2) s2.onchange = function () { var v = this.value, t = cur.s2.filter(function (x) { return x.v === v })[0]; if (t) { depth = null; if (t.on) draw(); else t.b.click() } else { depth = 0; draw() } };
      var s3 = q('#sk3'); if (s3) s3.onchange = function () { var v = this.value, t = cur.s3.filter(function (x) { return x.v === v })[0]; if (t) { depth = null; if (t.on) draw(); else t.b.click() } else { depth = 1; draw() } };
      var K = function () { return key(cur) };
      ['ts', 'bs'].forEach(function (f) { var r = q('#sk_' + f); r.oninput = function () { pg(K())[f] = +r.value; r.nextElementSibling.textContent = r.value + 'px'; lastCss = null; apply() }; r.onchange = function () { changed(); draw() } });
      ['tc', 'bc', 'cb', 'ac'].forEach(function (f) { var c = q('#sk_' + f); c.oninput = function () { pg(K())[f] = c.value; lastCss = null; apply() }; c.onchange = function () { changed(); draw() } });
      [].forEach.call(p.querySelectorAll('[data-clr]'), function (b) { b.onclick = function () { var f = b.getAttribute('data-clr').slice(3), k = K(); delete pg(k)[f]; tidy(k); changed(); draw() } });
      var txt = function () { var k = K(), x = pg(k); x.txt = x.txt || []; return x.txt };
      [].forEach.call(p.querySelectorAll('[data-tf],[data-tt]'), function (inp) { inp.onchange = function () { var i = +(inp.getAttribute('data-tf') || inp.getAttribute('data-tt')), T = txt(); T[i] = T[i] || ['', '']; T[i][inp.hasAttribute('data-tf') ? 0 : 1] = inp.value; changed() } });
      [].forEach.call(p.querySelectorAll('[data-tx]'), function (b) { b.onclick = function () { var k = K(), T = txt(); T.splice(+b.getAttribute('data-tx'), 1); tidy(k); changed(); draw() } });
      q('[data-tadd]').onclick = function () { txt().push(['', '']); draw(); var l = p.querySelectorAll('[data-tf]'); if (l.length) l[l.length - 1].focus() };
      q('[data-pick]').onclick = function () { picking = !picking; draw() };
      q('[data-code]').onclick = function () { var k = K(), x = pg(k); x.css = q('#sk_css').value; x.js = q('#sk_js').value; tidy(k); changed(); draw() };
      q('[data-src]').onclick = function () { source(cur.tab) };
      q('[data-rst]').onclick = function () { var k = K(); if (!confirm('Reset every change on "' + k + '" in your draft?')) return; delete D0().pages[k]; changed(); draw() };
      q('[data-pub]').onclick = function () { if (!confirm('Publish your draft? Every member will see your changes.')) return; msg('🚀 Publishing…'); clearTimeout(saveT); saveDraft(function (j) { if (!j || !j.ok) return; api('publish', {}, function (r) { if (r && r.ok) { PUB = r.pub; PREV = true; lastCss = null; lastKeys = ''; apply(); msg('✅ Published. Members get it the next time they open the app.') } else msg('⚠️ Could not publish.') }) }) };
      q('[data-undo]').onclick = function () { if (!confirm('Go back to the version published before the last one? Your draft becomes that version too.')) return; api('undo', {}, function (r) { if (r && r.ok) { PUB = r.pub; DRAFT = JSON.parse(JSON.stringify(r.pub)); lastCss = null; lastKeys = ''; apply(); draw(); msg('↩️ Back to the previous published version.') } else msg(r && r.err === 'none' ? 'There is no earlier published version.' : '⚠️ Could not undo.') }) };
      q('[data-dis]').onclick = function () { if (!confirm('Drop your draft and go back to what members see now?')) return; api('discard', {}, function (r) { if (r && r.ok) { DRAFT = r.draft; dirty = 0; lastCss = null; lastKeys = ''; apply(); draw(); msg('🗑 Draft dropped.') } }) } }
    // pick words on the page
    document.addEventListener('click', function (e) { if (!picking || p.contains(e.target)) return; var app = document.getElementById('app'); if (!app || !app.contains(e.target)) return; e.preventDefault(); e.stopPropagation();
      var el = e.target, t = ''; [].forEach.call(el.childNodes, function (n) { if (n.nodeType === 3) t += n.nodeValue }); t = t.replace(/\s+/g, ' ').trim() || (el.innerText || '').replace(/\s+/g, ' ').trim(); t = t.slice(0, 300);
      picking = 0; if (!t) { draw(); return } var k = key(cur), x = pg(k); x.txt = x.txt || []; x.txt.push([t, t]); draw(); var l = p.querySelectorAll('[data-tt]'); if (l.length) { l[l.length - 1].focus(); l[l.length - 1].select() } }, true);
    function source(tab) { var f = FILES[tab] || 'index.html', o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483500;background:rgba(3,8,20,.94);display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 10px) 10px 10px;color:#fff;font-family:Montserrat,system-ui,sans-serif';
      o.innerHTML = '<div style="display:flex;gap:8px;align-items:center"><b style="flex:1">📄 ' + esc(f) + ' · read-only</b><button data-x style="' + G + '">✕</button></div><p style="font-size:12px;opacity:.75;margin:6px 0">This is the real code behind the page. To change something, copy the part you need into this page’s CSS or JavaScript box, or ask Claude to change the file itself.</p><div style="display:flex;gap:6px"><input id="sfq" placeholder="Find in the code…" style="' + I + ';margin:0;flex:1"><button id="sfn" style="' + B + '">Next</button></div><textarea id="sft" readonly spellcheck="false" style="flex:1;margin-top:8px;width:100%;box-sizing:border-box;background:#0b1222;color:#cfe3ff;border:1px solid rgba(243,220,151,.35);border-radius:12px;padding:10px;font:12px/1.45 ui-monospace,Menlo,monospace;white-space:pre">Loading…</textarea>';
      document.body.appendChild(o); o.querySelector('[data-x]').onclick = function () { o.remove() };
      var ta = o.querySelector('#sft'), pos = 0; fetch('/planner/' + f + '?src=' + Date.now()).then(function (r) { return r.text() }).then(function (s) { ta.value = s }).catch(function () { ta.value = 'Could not load the file.' });
      var find = function () { var q = o.querySelector('#sfq').value; if (!q) return; var i = ta.value.toLowerCase().indexOf(q.toLowerCase(), pos); if (i < 0) i = ta.value.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return; pos = i + q.length; ta.focus(); ta.setSelectionRange(i, i + q.length); var line = ta.value.slice(0, i).split('\n').length; ta.scrollTop = Math.max(0, (line - 5) * 17) };
      o.querySelector('#sfn').onclick = find; o.querySelector('#sfq').onkeydown = function (e) { if (e.key === 'Enter') find() } }
    var sig = '';
    PANEL = { show: function () { p.style.display = ''; draw() }, sync: function (st) { if (p.style.display === 'none') return; var a = document.activeElement; if (a && p.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) return; var s = st.keys.join(' ') + '|' + st.s2.map(function (x) { return x.v }).join(',') + '|' + st.s3.map(function (x) { return x.v }).join(','); if (s !== sig) { sig = s; draw(st) } } };
    api('get', {}, function (j) { if (j && j.ok) { DRAFT = j.draft || { pages: {} }; PUB = j.pub || PUB; PREV = !!j.prev; lastCss = null; lastKeys = ''; apply() } else if (j && j.err === 'auth') msg('Only admins can use this.'); draw() });
    draw() }
  window.SKIN = { open: open, apply: apply };
})();
