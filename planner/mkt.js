/* 📈 Market news (Sam, 30 Dec 2026)
   Apps › Market news: the member picks the gold, indices and big stocks they follow; the Planner shows the latest public
   headlines for each (Google News, through /api/pl/mktnews, cached 20 minutes). News only: no signals, no advice. */
(function () {
  var U = [
    ['Commodities', [['gold', '🥇', 'Gold'], ['silver', '🥈', 'Silver'], ['oil', '🛢️', 'Oil']]],
    ['Indices & rates', [['spx', '🇺🇸', 'S&P 500'], ['ndx', '💻', 'Nasdaq'], ['dji', '🏛️', 'Dow Jones'], ['fed', '🏦', 'Fed & interest rates']]],
    ['Big US stocks', [['nvda', '', 'Nvidia'], ['aapl', '', 'Apple'], ['msft', '', 'Microsoft'], ['amzn', '', 'Amazon'], ['googl', '', 'Alphabet'], ['meta', '', 'Meta'], ['tsla', '', 'Tesla'], ['avgo', '', 'Broadcom'], ['amd', '', 'AMD'], ['nflx', '', 'Netflix'], ['jpm', '', 'JPMorgan'], ['v', '', 'Visa'], ['brk', '', 'Berkshire']]],
    ['UAE', [['dfm', '📊', 'DFM index'], ['emaar', '', 'Emaar'], ['dewa', '', 'DEWA'], ['salik', '', 'Salik'], ['dtc', '', 'Dubai Taxi'], ['adnoc', '', 'ADNOC'], ['fab', '', 'FAB']]],
    ['Crypto', [['btc', '₿', 'Bitcoin'], ['eth', '', 'Ethereum']]]
  ];
  var NAME = {}; U.forEach(function (g) { g[1].forEach(function (x) { NAME[x[0]] = (x[1] ? x[1] + ' ' : '') + x[2] }) });
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function ago(t) { if (!t) return ''; var m = Math.round((Date.now() - t) / 6e4); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago' }
  function nm(id) { return NAME[id] || (id.indexOf('c:') === 0 ? '📌 ' + id.slice(2).toUpperCase() : id) }
  function isTrader(D) { var P = (D && D.prof) || {}; return /\btrad(er|ing|es)\b|forex|\bfx\b|stock|equit|commodit|crypto|day ?trad|gold (trad|deal)/i.test(String(P.role || '') + ' ' + String(P.ind || '') + ' ' + String(P.job || '')) }
  // 🔔 big-news alerts to the phone (Sam, 30 Dec 2026): saved with the account so the server can buzz the phone when a big story breaks
  function subSync(D) { try { var S = window.PLSES ? PLSES() : {}, M = D.mkt || {}, A = M.al || {}; if (!S.t) return; fetch('/api/pl/mktnews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S.t, sel: M.sel || [], push: A.sym || M.sel || [], on: !!A.on }) }).catch(function () {}) } catch (e) {} }
  function phoneOn(cb) { try { var S = window.PLSES ? PLSES() : {}; if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return cb(false);
    Notification.requestPermission().then(function (p) { if (p !== 'granted') return cb(false);
      var u8 = function (b) { b = b.replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; var r = atob(b), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o };
      navigator.serviceWorker.ready.then(function (reg) { return fetch('/api/pl/push').then(function (r) { return r.json() }).then(function (k) { return reg.pushManager.getSubscription().then(function (sb) { return sb || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(k.key) }) }) }) })
        .then(function (sb) { return fetch('/api/pl/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ act: 'sub', t: S.t, sub: sb.toJSON() }) }) }).then(function () { cb(true) }).catch(function () { cb(false) }) }) } catch (e) { cb(false) } }
  function render(D, k) {
    var M = D.mkt = D.mkt || {}; if (!M.sel) M.sel = ['gold', 'spx', 'nvda', 'aapl']; var AL = M.al = M.al || {}; if (!AL.sym) AL.sym = M.sel.slice(); var aOpen = false;
    var c = k.card(''); c.classList.add('full'); c.setAttribute('data-noclamp', ''); c.setAttribute('data-calm', '0'); var open = false, data = null, busy = false;
    function draw() {
      c.innerHTML = '<div class="h2" style="margin-bottom:4px">📈 Market news</div><p class="sub" style="margin-top:0">The latest headlines for the gold, indices and stocks you follow. Pick yours below.</p>' +
        '<div class="row" style="flex-wrap:wrap;gap:6px;margin:8px 0">' + M.sel.map(function (id) { return '<span style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:14px;border:1px solid rgba(243,196,72,.5);font-weight:800;font-size:13px">' + esc(nm(id)) + '<button type="button" data-mkx="' + esc(id) + '" aria-label="Remove ' + esc(nm(id)) + '" style="background:none;border:0;color:#9FB2CF;font-size:15px;cursor:pointer;padding:0">✕</button></span>' }).join('') +
        '<button type="button" class="btn ghost sm" id="mkpick">' + (open ? '− Done' : '＋ Choose what I follow') + '</button></div>' +
        (open ? '<div class="stat" style="text-align:left;margin:6px 0 10px">' + U.map(function (g) { return '<div class="lbl" style="margin:8px 0 4px">' + g[0] + '</div><div class="row" style="flex-wrap:wrap;gap:6px">' + g[1].map(function (x) { var on = M.sel.indexOf(x[0]) >= 0; return '<button type="button" class="btn sm' + (on ? '' : ' ghost') + '" data-mkt="' + x[0] + '">' + (on ? '✓ ' : '') + esc((x[1] ? x[1] + ' ' : '') + x[2]) + '</button>' }).join('') + '</div>' }).join('') +
          '<div class="lbl" style="margin:10px 0 4px">Another stock</div><div class="row" style="gap:6px"><input class="in" id="mkadd" placeholder="Company name or ticker, e.g. Aldar or ORCL" maxlength="40" style="flex:1;min-width:0;margin:0"><button type="button" class="btn sm" id="mkaddb" style="flex:none">Add</button></div></div>' : '') +
        '<div class="stat" style="text-align:left;margin:8px 0 6px;border:1px solid ' + (AL.on ? '#3ce6d2' : 'rgba(255,255,255,.12)') + '"><div class="row" style="align-items:center;gap:8px"><b style="flex:1">🔔 Big-news alerts ' + (AL.on ? '<span style="color:#3ce6d2">on</span>' : '<span style="color:#9FB2CF">off</span>') + '</b><button type="button" class="btn sm' + (AL.on ? ' ghost' : '') + '" id="mkal">' + (AL.on ? 'Turn off' : 'Turn on') + '</button><button type="button" class="btn ghost sm" id="mkals" aria-label="Alert settings">⚙️</button></div><small class="sub" style="display:block;margin-top:4px">Your phone buzzes when a big story breaks (record highs, crashes, rate decisions, earnings surprises, takeovers…) on what you pick. Up to 8 a day.</small>' +
          (aOpen ? '<div class="lbl" style="margin:8px 0 4px">Buzz me for</div><div class="row" style="flex-wrap:wrap;gap:6px">' + M.sel.map(function (id) { var on = AL.sym.indexOf(id) >= 0; return '<button type="button" class="btn sm' + (on ? '' : ' ghost') + '" data-mka="' + esc(id) + '">' + (on ? '🔔 ' : '🔕 ') + esc(nm(id)) + '</button>' }).join('') + '</div>' : '') + '<div class="sub" id="mkam" style="font-size:12px;margin-top:4px"></div></div>' +
        '<div id="mkl">' + list() + '</div>' +
        '<p class="sub" style="font-size:11.5px;margin-top:10px">Headlines from Google News, updated every 20 minutes. News only: not trading signals or financial advice. Check the full story before you act.</p>';
      bind() }
    function list() {
      if (!M.sel.length) return '<p class="sub">Pick at least one to see its news.</p>';
      if (!data) return '<p class="sub">Loading the latest headlines…</p>';
      return M.sel.map(function (id) { var L = (data[id] || []); return '<div style="margin:12px 0 4px;font-weight:800;color:#F3C448">' + esc(nm(id)) + '</div>' + (L.length ? L.map(function (x) { return '<a href="' + esc(x.l) + '" target="_blank" rel="noopener" style="display:block;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08);color:inherit;text-decoration:none"><b style="font-size:14px;line-height:1.35">' + (x.big ? '<span style="color:#ff7a59">🔥 </span>' : '') + esc(x.t) + '</b><small style="display:block;color:#9FB2CF;margin-top:2px">' + esc(x.s || '') + (x.at ? ' · ' + ago(x.at) : '') + '</small></a>' }).join('') : '<p class="sub" style="margin:4px 0">No fresh headlines right now.</p>') }).join('') }
    function load() { if (busy || !M.sel.length) return; busy = true; fetch('/api/pl/mktnews?q=' + encodeURIComponent(M.sel.join(','))).then(function (r) { return r.json() }).then(function (j) { data = (j && j.n) || {}; busy = false; var l = c.querySelector('#mkl'); if (l) l.innerHTML = list() }).catch(function () { busy = false; var l = c.querySelector('#mkl'); if (l) l.innerHTML = '<p class="sub">Couldn\'t load the news. Check your internet and try again.</p>' }) }
    function sv() { try { k.save() } catch (e) {} subSync(D) }
    function bind() {
      var ao = c.querySelector('#mkal'); if (ao) ao.onclick = function () { if (AL.on) { AL.on = 0; sv(); draw(); return } var msg = c.querySelector('#mkam'); if (msg) msg.textContent = 'Allow notifications when your phone asks…'; phoneOn(function (ok) { if (ok) { AL.on = 1; sv(); draw(); try { if (window.toast) toast('🔔 Big-news alerts on') } catch (e) {} } else { var m2 = c.querySelector('#mkam'); if (m2) m2.textContent = 'Notifications are blocked for the Planner. Allow them in your phone or browser settings, then try again.' } }) };
      var as = c.querySelector('#mkals'); if (as) as.onclick = function () { aOpen = !aOpen; draw() };
      [].forEach.call(c.querySelectorAll('[data-mka]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-mka'), i = AL.sym.indexOf(id); if (i >= 0) AL.sym.splice(i, 1); else AL.sym.push(id); sv(); draw() } });
      var pk = c.querySelector('#mkpick'); if (pk) pk.onclick = function () { open = !open; draw(); if (!open) { data = null; draw(); load() } };
      [].forEach.call(c.querySelectorAll('[data-mkx]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-mkx'); M.sel = M.sel.filter(function (x) { return x !== id }); sv(); draw() } });
      [].forEach.call(c.querySelectorAll('[data-mkt]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-mkt'), i = M.sel.indexOf(id); if (i >= 0) M.sel.splice(i, 1); else if (M.sel.length < 12) { M.sel.push(id); if (AL.sym.indexOf(id) < 0) AL.sym.push(id) } sv(); draw() } });
      var ab = c.querySelector('#mkaddb'), ai = c.querySelector('#mkadd'); if (ab && ai) { var add = function () { var v = String(ai.value || '').toLowerCase().replace(/[^a-z0-9 .&-]/g, '').trim().slice(0, 40); if (v.length < 2 || M.sel.length >= 12) return; var id = 'c:' + v; if (M.sel.indexOf(id) < 0) { M.sel.push(id); if (AL.sym.indexOf(id) < 0) AL.sym.push(id) } sv(); draw() }; ab.onclick = add; ai.onkeydown = function (e) { if (e.key === 'Enter') add() } } }
    draw(); load()
  }
  window.MKT = { render: render, isTrader: isTrader };
})();
