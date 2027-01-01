/* 🔀 Sort my transfers (Sam, 1 Jan 2027)
   Every transfer or unclear payment from the last 45 days can be sorted, whole or split into parts:
   real expense, investment (straight into an asset, or "split later" in Portfolio), savings, my other account / card / loan,
   lent to someone, or "not spending". Money parked as "split later" shows as a pop-up in Portfolio to split into assets (ETH, XRP…). */
(function () {
  if (window.ALLOC) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var f = function (v) { return 'AED ' + (Math.round(v * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) };
  var D = function () { try { return PLK.getD() } catch (e) { return null } };
  var save = function () { try { PLK.save() } catch (e) {} };
  var LG = function () { return document.documentElement.classList.contains('lagoon') };
  var PANEL = function () { return LG() ? 'linear-gradient(160deg,#13707F 0%,#0D4A57 55%,#0A3A45 100%)' : '#0E1F3D' };
  var SEL = 'width:100%;box-sizing:border-box;margin-top:6px;padding:10px;border-radius:12px;border:1px solid rgba(243,196,72,.55);background:rgba(0,0,0,.28);color:#fff;font:700 13.5px Montserrat,system-ui';
  var BTN = 'width:100%;margin-top:8px;padding:11px;border-radius:12px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:800 13.5px Montserrat,system-ui';
  var GH = 'padding:9px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;font:800 12.5px Montserrat,system-ui';
  var KINDS = [['exp', '🧾 Real expense'], ['inv', '📈 Investment'], ['sav', '🏦 Savings'], ['xfer', '💳 Card / loan / my account'], ['lent', '🤝 Lent to someone'], ['back', '🟢 Not spending (refund, duplicate)']];
  function toast(m) { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483600;background:#0E1F3D;border:1px solid #F3C448;color:#fff;padding:10px 16px;border-radius:12px;font:700 14px Montserrat,system-ui;max-width:86vw;text-align:center'; document.body.appendChild(t); setTimeout(function () { t.remove() }, 2800) }
  var ymd = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  function isQ(t) { return /^(transfer|other|money sent home|uncategori[sz]ed)$/i.test(t.c || 'Other') || !!t.uo || /transfer|trf\b|sent to|remit|okx|binance|bybit|kraken|crypto|\bwise\b|aani|\bipp\b/i.test(t.n || '') }
  // the list to sort: last 45 days, across months (yesterday's transfers on 31 Dec show on 1 Jan too)
  function list(Dd) { if (!window.MONEY || !MONEY.txs) return []; var from = ymd(new Date(Date.now() - 45 * 864e5));
    return MONEY.txs(Dd).filter(function (t) { return t.id && !t.srt && String(t.d || '').slice(0, 10) >= from && isQ(t) }).sort(function (a, b) { return String(b.d).localeCompare(String(a.d)) }) }
  function count(Dd) { Dd = Dd || D(); if (!Dd) return 0; return list(Dd).length + (MONEY.pend ? MONEY.pend(Dd).length : 0) }

  function subOpts(Dd, k) { var O = MONEY.allocOpts(Dd), h = '';
    if (k === 'exp') h = O.exp.filter(function (c) { return !/^(transfer|other)$/i.test(c) }).map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>' }).join('') + '<option value="Other">Other expense</option>';
    else if (k === 'inv') h = '<option value="__later">⏳ Investment: I\'ll split it later in Portfolio</option>' + O.inv.map(function (a) { return '<option value="' + a.i + '">' + esc(a.n) + '</option>' }).join('') + '<option value="new:crypto">➕ New crypto (BTC, ETH, XRP…)</option><option value="new:shares">➕ New shares / stocks</option><option value="new:gold">➕ New gold</option><option value="new:inv">➕ New fund / other investment</option>';
    else if (k === 'sav') h = O.acc.map(function (a) { return '<option value="' + a.i + '">🏦 ' + esc(a.n) + '</option>' }).join('') + '<option value="new:bank">➕ New savings account</option>';
    else if (k === 'xfer') h = O.acc.map(function (a) { return '<option value="' + a.i + '">🏦 ' + esc(a.n) + '</option>' }).join('') + O.cards.map(function (c) { return '<option value="card:' + c.i + '">💳 ' + esc(c.n) + (c.c4 ? ' ··' + esc(c.c4) : '') + (c.st && c.st.v ? ' · due ' + f(c.st.v) : ' · owe ' + f(c.owe)) + '</option>' }).join('') + O.loans.map(function (c) { return '<option value="loan:' + c.i + '">💸 ' + esc(c.n) + '</option>' }).join('') + (O.cards.length ? '' : '<option value="" disabled>💳 Add your card in Portfolio › What I owe</option>') + (O.acc.length ? '' : '<option value="" disabled>Add your accounts in Portfolio › What I own › Bank &amp; cash</option>');
    else if (k === 'lent') h = '<option value="new:lent">🤝 Type the name below</option>';
    else if (k === 'back') h = '<option value="x">Take it out of my spending</option>';
    return k ? '<option value="">Which one?</option>' + h : '' }
  var needName = function (k, s) { return /^new:/.test(s) || k === 'lent' };
  var phName = function (k, s) { return k === 'lent' ? 'Who did you lend it to?' : s === 'new:bank' ? 'Account name, e.g. ADCB Savings' : s === 'new:crypto' ? 'Coin, e.g. Ethereum (ETH)' : s === 'new:shares' ? 'e.g. Emaar shares' : 'Name it' };

  // a credit card payment is matched to the card by its last 4 digits (or the only card, when the text says card / total due)
  function guess(Dd, t) { var C = MONEY.allocOpts(Dd).cards, txt = (t.n || '') + ' ' + (t.raw || '') + ' ' + (t.c4 || '') + ' ' + (t.to4 || '');
    var m = C.filter(function (c) { return c.c4 && (String(t.c4) === c.c4 || String(t.to4) === c.c4 || txt.indexOf(c.c4) >= 0) });
    if (m.length === 1) return m[0];
    if (/total due|minimum due|card payment|credit card|cc payment|card bill|statement/i.test(txt) && C.length === 1) return C[0];
    return null }
  // one sorting box: one or more parts; Save when the parts add up
  function box(t) { var g = guess(D(), t); return '<div data-al="' + esc(t.id) + '" data-v="' + (+t.v) + '"' + (g ? ' data-g="card:' + g.i + '"' : '') + ' style="margin:6px 0 10px;padding:10px;border-radius:14px;background:rgba(243,196,72,.08);border:1px dashed rgba(243,196,72,.5)">' +
    '<div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span style="min-width:0;overflow-wrap:anywhere"><b>' + esc(t.n || t.c || 'Transfer') + '</b><small style="display:block;opacity:.65;font-size:11.5px">' + esc(String(t.d || '').slice(0, 10)) + ' · now in ' + esc(t.c || 'Other') + '</small></span><b style="white-space:nowrap">' + f(+t.v) + '</b></div>' +
    (g ? '<div style="margin-top:8px;font:700 12.5px Montserrat,system-ui;color:#3ce6d2">💳 Looks like your ' + esc(g.n) + ' payment' + (g.c4 ? ' (··' + esc(g.c4) + ')' : '') + '. Tap Save, or change it.</div>' : '') + '<div style="font:800 12.5px Montserrat,system-ui;color:#F3DC97;margin-top:8px">🔀 Where did this money go?</div><div data-parts></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px"><button data-split style="' + GH + '">➕ Split into another part</button><small data-left style="opacity:.8;text-align:right"></small></div>' +
    '<button data-asv style="' + BTN + ';display:none">✅ Save</button></div>' }
  function partRow(n) { return '<div data-part style="margin-top:8px;padding-top:' + (n ? '8px;border-top:1px solid rgba(255,255,255,.12)' : '0') + '">' +
    '<select data-ak style="' + SEL + '"><option value="">Choose…</option>' + KINDS.map(function (k) { return '<option value="' + k[0] + '">' + k[1] + '</option>' }).join('') + '</select>' +
    '<select data-as style="' + SEL + ';display:none"></select><input data-an style="' + SEL + ';display:none">' +
    '<div data-amt style="display:none;gap:6px;align-items:center;margin-top:6px"><input data-av type="number" inputmode="decimal" placeholder="Amount (AED)" style="' + SEL + ';margin:0;flex:1"><button data-rm title="Remove this part" style="' + GH + '">✕</button></div></div>' }
  function wire(root, Dd, done) {
    root.querySelectorAll('[data-al]').forEach(function (bx) { var tot = +bx.getAttribute('data-v'), P = bx.querySelector('[data-parts]'), sv = bx.querySelector('[data-asv]'), left = bx.querySelector('[data-left]');
      var rows = function () { return [].slice.call(P.querySelectorAll('[data-part]')) };
      var check = function () { var R = rows(), multi = R.length > 1, sum = 0, ok = true;
        R.forEach(function (r, i) { var k = r.querySelector('[data-ak]').value, s = r.querySelector('[data-as]').value, n = r.querySelector('[data-an]'), a = r.querySelector('[data-amt]'), v = r.querySelector('[data-av]');
          n.style.display = k && needName(k, s) ? '' : 'none'; n.placeholder = phName(k, s); a.style.display = multi ? 'flex' : 'none';
          var val = multi ? +v.value || 0 : tot; sum += val; if (!k || !s || (needName(k, s) && !n.value.trim()) || !(val > 0)) ok = false });
        var rest = Math.round((tot - sum) * 100) / 100; left.textContent = multi ? (Math.abs(rest) < 0.01 ? '✅ All ' + f(tot) + ' sorted' : rest > 0 ? f(rest) + ' left to sort' : f(-rest) + ' too much') : '';
        sv.style.display = ok && Math.abs(rest) < 0.01 ? '' : 'none' };
      var add = function () { P.insertAdjacentHTML('beforeend', partRow(rows().length)); var r = rows().pop(), k = r.querySelector('[data-ak]'), s = r.querySelector('[data-as]');
        k.onchange = function () { s.innerHTML = subOpts(Dd, k.value); s.style.display = k.value ? '' : 'none'; if (k.value === 'lent' || k.value === 'back') s.selectedIndex = 1; check() };
        s.onchange = check; r.querySelector('[data-an]').oninput = check; r.querySelector('[data-av]').oninput = check;
        r.querySelector('[data-rm]').onclick = function () { if (rows().length > 1) { r.remove(); check() } };
        if (rows().length > 1) { var R = rows(), used = R.slice(0, -1).reduce(function (a, x) { return a + (+x.querySelector('[data-av]').value || 0) }, 0);
          if (R.length === 2 && !R[0].querySelector('[data-av]').value) { R[0].querySelector('[data-av]').value = ''; } else r.querySelector('[data-av]').value = Math.max(0, Math.round((tot - used) * 100) / 100) || '' }
        check() };
      add(); bx.querySelector('[data-split]').onclick = add;
      var gg = bx.getAttribute('data-g'); if (gg) { var r0 = rows()[0], k0 = r0.querySelector('[data-ak]'), s0 = r0.querySelector('[data-as]'); k0.value = 'xfer'; s0.innerHTML = subOpts(Dd, 'xfer'); s0.style.display = ''; s0.value = gg; check() }
      sv.onclick = function () { var R = rows(), multi = R.length > 1, parts = R.map(function (r) { return { k: r.querySelector('[data-ak]').value, s: r.querySelector('[data-as]').value, n: r.querySelector('[data-an]').value, v: multi ? +r.querySelector('[data-av]').value : tot } });
        sv.disabled = true; sv.textContent = 'Saving…'; apply(Dd, bx.getAttribute('data-al'), parts, function (ok) { done(ok, parts) }) } });
    root.querySelectorAll('[data-pend]').forEach(function (b) { b.onclick = function () { pendSheet(Dd, b.getAttribute('data-pend'), function () { done(1, []) }) } });
  }
  // whole → straight through; split → one payment per part, each sorted in turn
  function apply(Dd, id, parts, done) { var TX = MONEY.txs(Dd), t = TX.filter(function (y) { return y.id === id })[0]; if (!t) { done(0); return }
    var ids = [id];
    if (parts.length > 1) { var i = TX.indexOf(t); ids = parts.map(function (p, j) { var c = JSON.parse(JSON.stringify(t)); c.id = id + '_' + j; c.v = Math.round(p.v * 100) / 100; c.n = (t.n || 'Transfer') + ' (part ' + (j + 1) + ')'; return c });
      TX.splice.apply(TX, [i, 1].concat(ids)); ids = ids.map(function (c) { return c.id }) }
    var j = 0, all = 1, next = function () { if (j >= parts.length) { save(); done(all); return } var p = parts[j], tid = ids[j]; j++;
      if (p.k === 'exp') { var c = MONEY.txs(Dd).filter(function (y) { return y.id === tid })[0]; if (c) c.srt = 1 }
      MONEY.alloc(Dd, save, tid, p.k, p.s, p.n, function (ok) { if (!ok) all = 0; setTimeout(next, 0) }) };
    next() }

  // ⏳ split money parked for investing into the assets bought
  function pendSheet(Dd, pid, done) { var p = (MONEY.pend(Dd) || []).filter(function (x) { return x.id === pid })[0]; if (!p) { done && done(); return }
    var O = MONEY.allocOpts(Dd), opts = '<option value="">Which asset?</option>' + O.inv.map(function (a) { return '<option value="' + a.i + '">' + esc(a.n) + '</option>' }).join('') + '<option value="new:crypto">➕ New crypto (BTC, ETH, XRP…)</option><option value="new:shares">➕ New shares / stocks</option><option value="new:gold">➕ New gold</option><option value="new:inv">➕ New fund / other investment</option>';
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483300;background:' + (LG() ? 'rgba(6,40,48,.9)' : 'rgba(3,8,20,.9)') + ';overflow:auto;padding:calc(env(safe-area-inset-top) + 16px) 12px 24px;color:#fff;font-family:Montserrat,system-ui,sans-serif';
    var row = function () { return '<div data-r style="margin-top:10px;padding:10px;border-radius:14px;background:rgba(255,255,255,.07)"><select data-s style="' + SEL + ';margin:0">' + opts + '</select><input data-n style="' + SEL + ';display:none"><div style="display:flex;gap:6px;margin-top:6px"><input data-v type="number" inputmode="decimal" placeholder="Amount (AED)" style="' + SEL + ';margin:0;flex:1"><button data-x style="' + GH + '">✕</button></div></div>' };
    o.innerHTML = '<div style="max-width:480px;margin:0 auto;background:' + PANEL() + ';border:1.5px solid rgba(212,175,55,.6);border-radius:22px;padding:16px"><b style="font-size:18px">📈 Split into my investments</b>' +
      '<p style="margin:8px 0 0;font-size:13.5px;opacity:.85">' + esc(p.n) + ' · ' + esc(String(p.d || '').slice(0, 10)) + '<br><b style="color:#F3DC97;font-size:16px">' + f(p.v) + '</b> to split into what you bought.</p><div data-rows>' + row() + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px"><button data-add style="' + GH + '">➕ Add another asset</button><small data-left style="opacity:.85"></small></div>' +
      '<button data-ok style="' + BTN + '">✅ Save</button><button data-no style="' + GH + ';width:100%;margin-top:8px">Later</button>' +
      '<p style="font-size:11.5px;opacity:.65;margin:10px 0 0">Tip: for a coin, open it later in Portfolio › What I own and type how many you hold, to see the live price.</p></div>';
    document.body.appendChild(o);
    var R = function () { return [].slice.call(o.querySelectorAll('[data-r]')) };
    var chk = function () { var s = R().reduce(function (a, r) { return a + (+r.querySelector('[data-v]').value || 0) }, 0), rest = Math.round((p.v - s) * 100) / 100;
      R().forEach(function (r) { var sv = r.querySelector('[data-s]').value, n = r.querySelector('[data-n]'); n.style.display = /^new:/.test(sv) ? '' : 'none'; n.placeholder = sv === 'new:crypto' ? 'Coin, e.g. XRP' : 'Name it' });
      o.querySelector('[data-left]').textContent = Math.abs(rest) < 0.01 ? '✅ All sorted' : rest > 0 ? f(rest) + ' left (stays to split)' : f(-rest) + ' too much';
      o.querySelector('[data-ok]').disabled = rest < -0.01 };
    var hook = function (r) { r.querySelector('[data-s]').onchange = chk; r.querySelector('[data-v]').oninput = chk; r.querySelector('[data-x]').onclick = function () { if (R().length > 1) { r.remove(); chk() } } };
    hook(R()[0]); R()[0].querySelector('[data-v]').value = p.v;
    o.querySelector('[data-add]').onclick = function () { var used = R().reduce(function (a, r) { return a + (+r.querySelector('[data-v]').value || 0) }, 0); o.querySelector('[data-rows]').insertAdjacentHTML('beforeend', row()); var r = R().pop(); hook(r); var rest = Math.round((p.v - used) * 100) / 100; if (rest > 0) r.querySelector('[data-v]').value = rest; chk() };
    o.querySelector('[data-no]').onclick = function () { o.remove(); done && done() };
    o.querySelector('[data-ok]').onclick = function () { var parts = R().map(function (r) { return { sub: r.querySelector('[data-s]').value, name: r.querySelector('[data-n]').value, v: +r.querySelector('[data-v]').value || 0 } }).filter(function (q) { return q.sub && q.v > 0 });
      if (!parts.length) { alert('Pick an asset and type the amount.'); return }
      if (parts.some(function (q) { return /^new:/.test(q.sub) && !q.name.trim() })) { alert('Type a name for the new asset (e.g. Ethereum, XRP).'); return }
      MONEY.pendSplit(Dd, save, pid, parts, function () { o.remove(); toast('📈 Added to your investments'); banner(); done && done() }) };
    chk() }

  // the "to sort" block at the top of money out
  function section(Dd) { var L = list(Dd), PD = MONEY.pend ? MONEY.pend(Dd) : []; if (!L.length && !PD.length) return '';
    return '<div style="margin-top:12px;border-radius:16px;background:rgba(243,196,72,.1);border:1.5px solid rgba(243,196,72,.55);padding:12px"><b style="font-size:15.5px">🔀 To sort · ' + (L.length + PD.length) + '</b><p style="margin:4px 0 0;font-size:12.5px;opacity:.8">Transfers and unclear payments from the last 45 days. Say where each went: whole, or split into parts.</p>' +
      PD.map(function (p) { return '<div style="margin:10px 0 0;padding:10px;border-radius:14px;background:rgba(60,230,210,.1);border:1px solid rgba(60,230,210,.5);display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:13.5px">⏳ <b>' + f(p.v) + '</b> for investing<small style="display:block;opacity:.7">' + esc(p.n) + '</small></span><button data-pend="' + esc(p.id) + '" style="' + BTN + ';width:auto;margin:0;padding:9px 12px">Split now</button></div>' }).join('') +
      L.map(box).join('') + '</div>' }

  // Portfolio: a pop-up + a card above "What I own" while investment money waits to be split
  var shown = 0;
  function banner() { var Dd = D(); if (!Dd || !window.MONEY || !MONEY.pend) return; var PD = MONEY.pend(Dd), h = [].slice.call(document.querySelectorAll('#app .h2')).filter(function (x) { return /What I own/.test(x.textContent) })[0], old = document.getElementById('alban');
    if (!PD.length || !h) { if (old && (!PD.length || !h)) old.remove(); return }
    var tot = PD.reduce(function (a, p) { return a + p.v }, 0), html = '<b style="font-size:15px">⏳ ' + f(tot) + ' waiting to split into your investments</b><p style="margin:4px 0 8px;font-size:12.5px;opacity:.85">From ' + PD.map(function (p) { return esc(p.n) }).join(', ') + '. Split it into what you bought (e.g. ETH and XRP).</p>' + PD.map(function (p) { return '<button data-pend="' + esc(p.id) + '" style="' + BTN + ';margin-top:6px">📈 Split ' + f(p.v) + '</button>' }).join('');
    if (!old) { old = document.createElement('div'); old.id = 'alban'; old.style.cssText = 'margin:0 0 12px;padding:12px;border-radius:16px;background:rgba(243,196,72,.12);border:1.5px solid rgba(243,196,72,.6);color:#fff'; h.parentNode.insertBefore(old, h) }
    if (old.getAttribute('data-h') !== html) { old.innerHTML = html; old.setAttribute('data-h', html); old.querySelectorAll('[data-pend]').forEach(function (b) { b.onclick = function () { pendSheet(Dd, b.getAttribute('data-pend'), banner) } }) }
    if (!shown && !document.querySelector('.msheet,.ob-wel')) { shown = 1; setTimeout(function () { if (MONEY.pend(Dd).length) pendSheet(Dd, MONEY.pend(Dd)[0].id, banner) }, 900) } }
  var tm; try { new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(banner, 250) }).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
  window.ALLOC = { list: list, count: count, section: section, wire: wire, pendSheet: pendSheet, banner: banner };
})();
