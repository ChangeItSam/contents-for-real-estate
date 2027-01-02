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
  var PT = [['gold', '💍 Gold & jewellery'], ['crypto', '🪙 Crypto'], ['shares', '📊 Shares'], ['prop', '🏠 Property'], ['land', '🏞️ Land'], ['watch', '⌚ Watch'], ['car', '🚗 Vehicle'], ['biz', '💼 Business'], ['inv', '📈 Fund / other investment'], ['other', '📦 Other asset']], PTN = {}; PT.forEach(function (x) { PTN[x[0]] = x[1] });
  var KINDS = [['exp', '🧾 Real expense'], ['inv', '📈 Investment'], ['sav', '🏦 Savings'], ['xfer', '💳 Card / loan / my account'], ['lent', '🤝 Lent to someone'], ['back', '🟢 Not spending (refund, duplicate)']];
  function toast(m) { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483600;background:#0E1F3D;border:1px solid #F3C448;color:#fff;padding:10px 16px;border-radius:12px;font:700 14px Montserrat,system-ui;max-width:86vw;text-align:center'; document.body.appendChild(t); setTimeout(function () { t.remove() }, 2800) }
  var ymd = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  function isQ(t) { return /^(transfer|other|money sent home|uncategori[sz]ed)$/i.test(t.c || 'Other') || !!t.uo || /transfer|trf\b|sent to|remit|okx|binance|bybit|kraken|crypto|\bwise\b|aani|\bipp\b/i.test(t.n || '') }
  // the list to sort: last 45 days, across months (yesterday's transfers on 31 Dec show on 1 Jan too)
  function list(Dd) { if (!window.MONEY || !MONEY.txs) return []; var from = ymd(new Date(Date.now() - 45 * 864e5));
    return MONEY.txs(Dd).filter(function (t) { return t.id && !t.srt && String(t.d || '').slice(0, 10) >= from && isQ(t) }).sort(function (a, b) { return String(b.d).localeCompare(String(a.d)) }) }
  function count(Dd) { Dd = Dd || D(); if (!Dd) return 0; return list(Dd).length }

  function subOpts(Dd, k) { var O = MONEY.allocOpts(Dd), h = '';
    if (k === 'exp') h = O.exp.filter(function (c) { return !/^(transfer|other)$/i.test(c) }).map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>' }).join('') + '<option value="Other">Other expense</option>';
    else if (k === 'inv') h = '<optgroup label="Add the details later in Portfolio">' + PT.map(function (x) { return '<option value="later:' + x[0] + '">⏳ ' + x[1] + '</option>' }).join('') + '<option value="__later">⏳ Several investments: split later</option></optgroup><optgroup label="Straight into">' + O.inv.map(function (a) { return '<option value="' + a.i + '">' + esc(a.n) + '</option>' }).join('') + '<option value="new:crypto">➕ New crypto (BTC, ETH, XRP…)</option><option value="new:shares">➕ New shares / stocks</option><option value="new:gold">➕ New gold</option><option value="new:inv">➕ New fund / other investment</option></optgroup>';
    else if (k === 'sav') h = O.acc.map(function (a) { return '<option value="' + a.i + '">🏦 ' + esc(a.n) + '</option>' }).join('') + '<option value="new:bank">➕ New savings account</option>';
    else if (k === 'xfer') h = O.acc.map(function (a) { return '<option value="' + a.i + '">🏦 ' + esc(a.n) + '</option>' }).join('') + O.cards.map(function (c) { return '<option value="card:' + c.i + '">💳 ' + esc(c.n) + (c.c4 ? ' ··' + esc(c.c4) : '') + (c.st && MONEY.stmtLeft(c.st) > 0.5 ? ' · statement left ' + f(MONEY.stmtLeft(c.st)) : ' · owe ' + f(c.owe)) + '</option>' }).join('') + O.loans.map(function (c) { return '<option value="loan:' + c.i + '">💸 ' + esc(c.n) + '</option>' }).join('') + (O.cards.length ? '' : '<option value="" disabled>💳 Add your card in Portfolio › What I owe</option>') + (O.acc.length ? '' : '<option value="" disabled>Add your accounts in Portfolio › What I own › Bank &amp; cash</option>');
    else if (k === 'lent') h = '<option value="new:lent">🤝 Type the name below</option>';
    else if (k === 'back') h = '<option value="x">Take it out of my spending</option>';
    return k ? '<option value="">Which one?</option>' + h : '' }
  var needName = function (k, s) { return /^new:/.test(s) || k === 'lent' };
  var phName = function (k, s) { return k === 'lent' ? 'Who did you lend it to?' : s === 'new:bank' ? 'Account name, e.g. ADCB Savings' : s === 'new:crypto' ? 'Coin, e.g. Ethereum (ETH)' : s === 'new:shares' ? 'e.g. Emaar shares' : 'Name it' };

  // a credit card payment is matched to the card by its last 4 digits (or the only card, when the text says card / total due)
  function guess(Dd, t) { var C = MONEY.allocOpts(Dd).cards, txt = (t.n || '') + ' ' + (t.raw || '') + ' ' + (t.c4 || '') + ' ' + (t.to4 || '');
    if (t.cc || !(t.tr || /transfer|payment|total due|paid|card bill|\btrf\b|deducted|repay/i.test(t.n || ''))) return null;   // a purchase made on the card is not a payment to it
    var m = C.filter(function (c) { return c.c4 && (String(t.to4) === c.c4 || (t.n || '').indexOf(c.c4) >= 0) });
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
    if (p.k) { fillForm(Dd, p); done && done(); return }
    var O = MONEY.allocOpts(Dd), opts = '<option value="">Which asset?</option>' + O.inv.map(function (a) { return '<option value="' + a.i + '">' + esc(a.n) + '</option>' }).join('') + '<option value="new:crypto">➕ New crypto (BTC, ETH, XRP…)</option><option value="new:shares">➕ New shares / stocks</option><option value="new:gold">➕ New gold (coin, bar, jewellery)</option><option value="new:inv">➕ New fund / other investment</option>';
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483300;background:' + (LG() ? 'rgba(6,40,48,.9)' : 'rgba(3,8,20,.9)') + ';overflow:auto;padding:calc(env(safe-area-inset-top) + 16px) 12px 24px;color:#fff;font-family:Montserrat,system-ui,sans-serif';
    var row = function () { return '<div data-r style="margin-top:10px;padding:10px;border-radius:14px;background:rgba(255,255,255,.07)"><select data-s style="' + SEL + ';margin:0">' + opts + '</select><input data-n style="' + SEL + ';display:none"><div style="display:flex;gap:6px;margin-top:6px"><input data-v type="number" inputmode="decimal" placeholder="Amount (AED)" style="' + SEL + ';margin:0;flex:1"><button data-x style="' + GH + '">✕</button></div></div>' };
    o.innerHTML = '<div style="max-width:480px;margin:0 auto;background:' + PANEL() + ';border:1.5px solid rgba(212,175,55,.6);border-radius:22px;padding:16px"><b style="font-size:18px">📈 Add to my assets</b>' +
      '<p style="margin:8px 0 0;font-size:13.5px;opacity:.85">' + esc(p.n) + ' · ' + esc(String(p.d || '').slice(0, 10)) + '<br><b style="color:#F3DC97;font-size:16px">' + f(p.v) + '</b> arrived: put it into what you bought (gold, coins, shares…). Split it if you bought more than one thing.</p><div data-rows>' + row() + '</div>' +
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


  // 💰 money arrived for an asset: open that asset's own form in Portfolio › What I own, with the type and the amount already in,
  // then you add the name, grams / units and the price you paid, or scan the bill (read on this phone, the photo is not kept) (Sam, 1 Jan 2027)
  var FILL = null;
  function fillForm(Dd, p) { var pac = document.getElementById('pac'), tog = document.getElementById('ptog'), pf = document.getElementById('pform');
    if (!pac || !pf) { try { PLGOPORT('own') } catch (e) { try { PLK.go('port') } catch (e2) {} } setTimeout(function () { if (document.getElementById('pac')) fillForm(Dd, p) }, 1400); return }
    var hc = pf.closest('.hcol'); if (hc && !hc.classList.contains('hopen')) { var mb = hc.querySelector('.hmore'); if (mb) { mb.click(); setTimeout(function () { fillForm(Dd, p) }, 450); return } }   // unfold the folded "What I own" card first
    if (pf.style.display === 'none' && tog) tog.click();
    pac = document.getElementById('pac'); pf = document.getElementById('pform'); if (!pac) return;
    if ([].some.call(pac.options, function (o) { return o.value === p.k })) { pac.value = p.k; pac.dispatchEvent(new Event('change', { bubbles: true })) }
    setTimeout(function () { ['pao', 'pav'].forEach(function (id) { var e = document.getElementById(id); if (e) { e.value = Math.round(p.v); e.dispatchEvent(new Event('input', { bubbles: true })) } });
      var h = document.getElementById('alhint'); if (!h) { h = document.createElement('div'); h.id = 'alhint'; pf.insertBefore(h, pf.firstChild) }
      h.style.cssText = 'margin:10px 0 4px;padding:12px;border-radius:14px;background:rgba(243,196,72,.14);border:1.5px solid rgba(243,196,72,.6);color:#fff';
      h.innerHTML = '<b>💰 ' + f(p.v) + ' arrived for ' + esc(PTN[p.k] || 'this asset') + '</b><div style="font-size:12.5px;opacity:.85;margin-top:3px">' + esc(p.n) + ' · ' + esc(String(p.d || '').slice(0, 10)) + '. Fill in the name' + (p.k === 'gold' ? ', grams and purity' : p.k === 'crypto' ? ' (coin) and how many you got' : p.k === 'shares' ? ' and how many shares' : '') + ', check the price you paid, then tap + Add asset.</div>' +
        '<button type="button" id="albill" style="' + BTN + '">📸 Scan the bill</button><input type="file" id="albf" accept="image/*,application/pdf" style="display:none"><small id="albm" style="display:block;margin-top:6px;opacity:.8"></small>';
      document.getElementById('albill').onclick = function () { document.getElementById('albf').click() };
      document.getElementById('albf').onchange = function (e) { var fl = e.target.files && e.target.files[0]; if (fl) scanBill(fl, p) };
      FILL = { pid: p.id, n0: ((Dd.port && Dd.port.assets) || []).length, v: p.v };
      try { h.scrollIntoView({ block: 'center', behavior: 'smooth' }) } catch (e) {} var nm = document.getElementById('pan'); if (nm && !nm.value) setTimeout(function () { try { nm.focus() } catch (e) {} }, 500) }, 350) }
  document.addEventListener('click', function (e) { if (!FILL || !e.target || e.target.id !== 'paa') return; var F = FILL, Dd = D();
    setTimeout(function () { var A = (Dd.port && Dd.port.assets) || []; if (A.length <= F.n0) return; var a = A[A.length - 1]; FILL = null;
      MONEY.pendDone(Dd, save, F.pid, +a.op || +a.v || F.v, a.n); toast('💰 ' + (a.n || 'Asset') + ' added · the money that arrived for it is sorted'); banner() }, 700) }, true);
  function scanBill(fl, p) { var m = document.getElementById('albm'); m.textContent = '📷 Reading the bill on this phone…';
    var done = function (txt) { if (!txt) { m.textContent = 'Couldn’t read it. Type the details instead.'; return } var R = billRead(txt), set = function (id, v) { var e = document.getElementById(id); if (e && v != null && v !== '') { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })) } };
      if (R.shop) set('pan', (p.k === 'gold' ? 'Gold jewellery · ' : '') + R.shop); if (R.g) set('pgg', R.g); if (R.k) set('pgk', String(R.k)); if (R.tot) { set('pao', Math.round(R.tot)); set('pav', Math.round(R.tot)) }
      m.textContent = '✅ Read: ' + [R.shop, R.g ? R.g + ' g' : '', R.k ? R.k + 'K' : '', R.rate ? 'AED ' + R.rate + '/g' : '', R.tot ? f(R.tot) : ''].filter(Boolean).join(' · ') + '. Check it, then + Add asset.' };
    var go = function (src) { var B = location.origin + '/planner/ocr/'; var run = function () { Tesseract.createWorker('eng', 1, { workerPath: B + 'worker.min.js', corePath: B, langPath: location.origin + '/planner/ocr' }).then(function (w) { return w.recognize(src).then(function (r) { w.terminate(); done(r.data.text || '') }) }).catch(function () { done('') }) };
      if (window.Tesseract) run(); else { var s = document.createElement('script'); s.src = '/planner/ocr/tesseract.min.js'; s.onload = run; s.onerror = function () { done('') }; document.head.appendChild(s) } };
    if (/pdf/i.test(fl.type)) { var pj = function () { try { pdfjsLib.GlobalWorkerOptions.workerSrc = '/planner/pdfjs/pdf.worker.min.js' } catch (e) {} var rd = new FileReader(); rd.onload = function () { pdfjsLib.getDocument({ data: new Uint8Array(rd.result) }).promise.then(function (pdf) { return pdf.getPage(1) }).then(function (pg) { var vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { go(c) }) }).catch(function () { done('') }) }; rd.readAsArrayBuffer(fl) };
      if (window.pdfjsLib) pj(); else { var s2 = document.createElement('script'); s2.src = '/planner/pdfjs/pdf.min.js'; s2.onload = pj; s2.onerror = function () { done('') }; document.head.appendChild(s2) } }
    else go(fl) }
  function billRead(t) { var L = String(t).split(/\n/).map(function (x) { return x.trim() }).filter(Boolean), num = function (x) { return +String(x).replace(/,/g, '') };
    var shop = (L.filter(function (x) { return /[A-Za-z]{3,}/.test(x) && !/invoice|tax|trn|date|tel|phone|bill|receipt|www|@/i.test(x) })[0] || '').replace(/[^A-Za-z0-9&'. -]/g, '').trim().slice(0, 40);
    var gm = [], re = /(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:g|gm|gms|grm|grams?)\b/gi, m; while ((m = re.exec(t))) gm.push(num(m[1].replace(',', '.')));
    var nw = t.match(/net\s*(?:wt|weight)[^\d]{0,12}(\d{1,4}(?:\.\d{1,3})?)/i); var g = nw ? num(nw[1]) : gm.length ? Math.max.apply(null, gm) : 0;
    var km = t.match(/\b(24|22|21|18)\s*(?:k|kt|karat|carat)\b/i); var rt = t.match(/rate[^\d]{0,15}(\d{2,4}(?:\.\d{1,2})?)/i);
    var tm = t.match(/(?:grand\s*total|net\s*amount|total\s*amount|amount\s*payable|total)[^\d]{0,20}([\d,]+(?:\.\d{1,2})?)/i); var tot = tm ? num(tm[1]) : 0;
    if (!tot) { var all = (t.match(/[\d,]{3,}\.\d{2}/g) || []).map(num); if (all.length) tot = Math.max.apply(null, all) }
    return { shop: shop, g: g || '', k: km ? +km[1] : '', rate: rt ? num(rt[1]) : '', tot: tot || '' } }

  // 💳 my card payments (Sam, 1 Jan 2027): what is still due on each card (full balance, minimum, due date) and what was paid, when and to which card
  function cardSheet(Dd) { Dd = Dd || D(); if (!Dd) return; var P = Dd.port || {}, DB = P.debts || [], isC = function (x) { return x.cat === 'card' || /card/i.test(x.n || '') };
    var now = new Date(), ym = ymd(now).slice(0, 7), pm = new Date(now.getFullYear(), now.getMonth() - 1, 15), ymP = ymd(pm).slice(0, 7), td0 = ymd(now);
    var X = ((Dd.money && Dd.money.xfer) || []).filter(function (x) { return x.cp }), mn = function (ym2) { return new Date(ym2 + '-15T12:00:00').toLocaleString('en-US', { month: 'long' }) };
    var nice = function (s) { var d = new Date(String(s).slice(0, 10) + 'T12:00:00'); return isNaN(d) ? esc(s) : d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] };
    var days = function (s) { return Math.round((new Date(s + 'T12:00:00') - new Date(td0 + 'T12:00:00')) / 864e5) };
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:' + (LG() ? 'rgba(6,40,48,.92)' : 'rgba(3,8,20,.92)') + ';overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 14px) 12px 24px;color:#fff;font-family:Montserrat,system-ui,sans-serif'; document.body.appendChild(o);
    var draw = function () { var C = DB.map(function (d, i) { return { d: d, i: i } }).filter(function (x) { return isC(x.d) });
      var paidM = X.filter(function (x) { return String(x.d || '').slice(0, 7) === ym }), paidP = X.filter(function (x) { return String(x.d || '').slice(0, 7) === ymP });
      var L3 = function (d) { return MONEY.stmtLeft(d.stmt) };
      var due = C.filter(function (x) { var s = x.d.stmt, bal = +(x.d.base != null ? x.d.base : x.d.bal) || 0; return s ? L3(x.d) > 0.5 : bal > 0.5 }).sort(function (a, b) { var A = a.d.stmt && a.d.stmt.due || '9', B = b.d.stmt && b.d.stmt.due || '9'; return A < B ? -1 : 1 });
      var done = C.filter(function (x) { return due.indexOf(x) < 0 });
      var tile = function (lbl, v, sub, col) { return '<div style="padding:8px 6px;border-radius:12px;background:rgba(0,0,0,.18);text-align:center"><small style="display:block;opacity:.75;font-size:10.5px;text-transform:uppercase;letter-spacing:.03em">' + lbl + '</small><b style="color:' + col + ';font-size:14.5px">' + v + '</b>' + (sub ? '<small style="display:block;font-size:10.5px;opacity:.85;margin-top:1px">' + sub + '</small>' : '') + '</div>' };
      var row = function (x) { var d = x.d, s = d.stmt, bal = +(d.base != null ? d.base : d.bal) || 0, paid = s ? +s.paid || 0 : 0, left = s ? L3(d) : bal, minL = s ? Math.max(0, (+s.min || 0) - paid) : 0, dd = s && s.due ? days(s.due) : null, ok = s && left <= 0.5;
        var st = !s ? ['🔴', 'No statement yet', '#ff9f43'] : ok ? ['✅', 'Statement paid in full' + (paid > s.v + 0.5 ? ' (+' + f(paid - s.v) + ' extra)' : ''), '#3ce6d2'] : dd != null && dd < 0 && minL > 0 ? ['⚠️', 'OVERDUE: minimum not paid (was due ' + nice(s.due) + ')', '#ff5d7a'] : dd != null && dd < 0 ? ['⚠️', 'Due date passed: ' + f(left) + ' left, interest applies', '#ff5d7a'] : minL <= 0 && s.min ? ['🟡', 'Minimum paid ✅ · ' + f(left) + ' left to avoid interest' + (dd != null ? ' · due ' + (dd === 0 ? 'today' : 'in ' + dd + ' day' + (dd === 1 ? '' : 's')) : ''), '#ffd23f'] : ['🔴', 'Not paid yet' + (dd != null ? ' · due ' + (dd === 0 ? 'today' : nice(s.due) + ', in ' + dd + ' day' + (dd === 1 ? '' : 's')) : ''), dd != null && dd <= 5 ? '#ff9f43' : '#ff7a8a'];
        return '<div style="margin-top:8px;padding:12px;border-radius:14px;background:' + (ok ? 'rgba(60,230,210,.08)' : 'rgba(255,93,122,.08)') + ';border:1px solid ' + (ok ? 'rgba(60,230,210,.45)' : 'rgba(255,93,122,.45)') + '"><div style="display:flex;justify-content:space-between;gap:8px"><b>💳 ' + esc(d.n) + (d.c4 ? ' ··' + esc(d.c4) : '') + '</b>' + (s && s.due ? '<small style="opacity:.8;white-space:nowrap">due ' + nice(s.due) + '</small>' : '') + '</div>' +
          '<div style="font-size:12.5px;margin-top:4px;color:' + st[2] + ';font-weight:800">' + st[0] + ' ' + st[1] + '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px">' +
            tile('Minimum', s ? (s.min ? (minL <= 0 ? '✅ paid' : f(minL)) : '—') : '—', s && s.min ? 'of ' + f(s.min) : '', minL <= 0 && s && s.min ? '#3ce6d2' : '#ffd23f') +
            tile('Statement', s ? (ok ? '✅ paid' : f(left)) : '—', s ? (paid ? 'paid ' + f(paid) + ' of ' + f(s.v) : 'of ' + f(s.v)) : 'add it ↓', ok ? '#3ce6d2' : '#ff7a8a') +
            tile('Card balance', f(bal), 'all you owe today', '#fff') + '</div>' +
          (s && s.pays && s.pays.length ? '<div style="font-size:12px;margin-top:6px;opacity:.85">Paid: ' + s.pays.map(function (p) { return f(p[1]) + ' on ' + nice(p[0]) }).join(' · ') + '</div>' : '') +
          '<button data-st="' + x.i + '" style="' + GH + ';margin-top:8px;font-size:12px">✏️ ' + (s ? 'Change the 3 balances' : 'Add statement: minimum, statement, due date') + '</button></div>' };
      var prow = function (x) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.08);font-size:14px"><span>✅ <b>' + esc(x.t || 'Card') + '</b>' + ((DB.filter(function (d) { return d.n === x.t })[0] || {}).c4 ? ' ··' + esc(DB.filter(function (d) { return d.n === x.t })[0].c4) : '') + '<small style="display:block;opacity:.65;font-size:11.5px">' + nice(x.d) + ' · from ' + esc(x.f || 'bank') + '</small></span><b style="color:#3ce6d2;white-space:nowrap">' + f(+x.v) + '</b></div>' };
      var tM = paidM.reduce(function (t, x) { return t + (+x.v || 0) }, 0), tD = due.reduce(function (t, x) { return t + (x.d.stmt ? MONEY.stmtLeft(x.d.stmt) : +(x.d.base != null ? x.d.base : x.d.bal) || 0) }, 0), tMin = due.reduce(function (t, x) { return t + (x.d.stmt ? Math.max(0, (+x.d.stmt.min || 0) - (+x.d.stmt.paid || 0)) : 0) }, 0);
      o.innerHTML = '<div style="max-width:560px;margin:0 auto;background:' + PANEL() + ';border:1.5px solid rgba(212,175,55,.55);border-radius:22px;padding:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">💳 My card payments</b><button data-x style="width:38px;height:38px;border:1px solid #D4AF37;background:transparent;color:#F3DC97;border-radius:50%;font-weight:900">✕</button></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><div style="padding:10px;border-radius:14px;background:rgba(255,93,122,.12);text-align:center"><b style="color:#ff7a8a;font-size:17px">' + f(tD) + '</b><small style="display:block;opacity:.85">🔴 still to pay (' + due.length + ')' + (tMin ? '<br>minimum still due ' + f(tMin) : '') + '</small></div><div style="padding:10px;border-radius:14px;background:rgba(60,230,210,.12);text-align:center"><b style="color:#3ce6d2;font-size:17px">' + f(tM) + '</b><small style="display:block;opacity:.85">✅ paid in ' + mn(ym) + ' (' + paidM.length + ')</small></div></div>' +
        '<div style="margin-top:14px;font-weight:800">🔴 Still to pay</div>' + (due.length ? due.map(row).join('') : '<p style="opacity:.8;margin:6px 0">Nothing due. All your cards are paid 🎉</p>') +
        '<div style="margin-top:16px;font-weight:800">🧾 Payments in ' + mn(ym) + '</div>' + (paidM.length ? paidM.slice().sort(function (a, b) { return String(b.d).localeCompare(String(a.d)) }).map(prow).join('') : '<p style="opacity:.8;margin:6px 0">No card payments yet this month.</p>') +
        (done.length ? '<div style="margin-top:16px;font-weight:800">✅ Statement paid</div>' + done.map(row).join('') : '') +
        (paidP.length ? '<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:800">Paid in ' + mn(ymP) + ' (' + paidP.length + ') · ' + f(paidP.reduce(function (t, x) { return t + (+x.v || 0) }, 0)) + '</summary>' + paidP.map(prow).join('') + '</details>' : '') +
        '<p style="font-size:11.5px;opacity:.65;margin:12px 0 0">Statements and payments come in from your bank SMS by themselves: a statement puts the card in 🔴, the payment SMS moves it to ✅.</p></div>';
      o.querySelector('[data-x]').onclick = function () { o.remove() };
      o.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-st'), d = DB[i], s = d.stmt || {};
        ASK('💳 ' + d.n + (d.c4 ? ' ··' + d.c4 : ''), [{ l: 'Minimum due (AED)', v: s.min || '', t: 'number' }, { l: 'Statement balance (AED): pay this by the due date to avoid interest', v: s.v || '', t: 'number' }, { l: 'Due date (YYYY-MM-DD)', v: s.due || '' }, { l: 'Full card balance today (AED): everything you owe on this card', v: +(d.base != null ? d.base : d.bal) || '', t: 'number' }], function (v) { var nb = function (x) { return parseFloat(String(x).replace(/,/g, '')) }, mv = nb(v[0]), fv = nb(v[1]), du = /^\d{4}-\d{2}-\d{2}$/.test(String(v[2]).trim()) ? String(v[2]).trim() : '', cb = nb(v[3]);
          MONEY.setStmt(Dd, save, i, fv > 0 ? fv : 0, mv > 0 ? mv : 0, du); if (cb >= 0) MONEY.setBal(Dd, save, i, cb); draw() }) } }) };
    draw() }

  // 📋 where a summary number comes from: a statement you can read line by line (Sam, 1 Jan 2027)
  function stSheet(title, sub, secs, foot) { var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:' + (LG() ? 'rgba(6,40,48,.92)' : 'rgba(3,8,20,.92)') + ';overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 14px) 12px 24px;color:#fff;font-family:Montserrat,system-ui,sans-serif';
    var line = function (r) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.08);font-size:14px"><span style="min-width:0;overflow-wrap:anywhere">' + r.a + (r.b ? '<small style="display:block;opacity:.65;font-size:11.5px">' + r.b + '</small>' : '') + '</span><b style="white-space:nowrap;color:' + (r.c || '#fff') + '">' + r.v + '</b></div>' };
    o.innerHTML = '<div style="max-width:560px;margin:0 auto;background:' + PANEL() + ';border:1.5px solid rgba(212,175,55,.55);border-radius:22px;padding:16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:18px">' + title + '</b><button data-x style="width:38px;height:38px;flex:none;border:1px solid #D4AF37;background:transparent;color:#F3DC97;border-radius:50%;font-weight:900">✕</button></div>' + (sub ? '<div style="margin-top:6px;font-size:13px;opacity:.85">' + sub + '</div>' : '') +
      secs.map(function (s) { return '<div style="margin-top:16px;display:flex;justify-content:space-between;font-weight:800"><span>' + s.h + '</span>' + (s.t != null ? '<span>' + s.t + '</span>' : '') + '</div>' + (s.rows.length ? s.rows.map(line).join('') : '<p style="opacity:.75;margin:6px 0;font-size:13px">' + (s.none || 'Nothing yet.') + '</p>') + (s.btn || '') }).join('') +
      (foot ? '<p style="font-size:11.5px;opacity:.65;margin:14px 0 0">' + foot + '</p>' : '') + '</div>';
    document.body.appendChild(o); o.querySelector('[data-x]').onclick = function () { o.remove() }; o.addEventListener('click', function (e) { if (e.target === o) o.remove() }); return o }
  var niceD = function (s) { var d = new Date(String(s || '').slice(0, 10) + 'T12:00:00'); return isNaN(d) ? esc(s || '') : d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear() };
  var SRCN = { comm: '💼 Commission & extra income', sal: '💵 Salary', save: '🐷 From a savings account', inv: '📈 From an investment account', start: '🏁 Starting amount', man: '✋ Added by you' };
  function goalList(Dd) { return (Dd.goals || []).concat(Dd.goal && String(Dd.goal.text || '').trim() ? [Dd.goal] : []).filter(function (g) { return g && g.fund }) }
  // set aside for goals: each goal account and every amount that went in (when, from where)
  function goalSources(Dd) { Dd = Dd || D(); var A = (Dd.port && Dd.port.assets) || [], G = goalList(Dd), gname = function (id) { var g = id === 'main' ? Dd.goal : G.filter(function (x) { return x.id === id })[0]; return g ? String(g.text || g.n || 'Goal').slice(0, 50) : 'Goal' };
    var acc = A.filter(function (x) { return x.gfund }), tot = acc.reduce(function (t, x) { return t + (+x.v || 0) }, 0), L = [];
    G.forEach(function (g) { ((g.fund && g.fund.log) || []).forEach(function (l) { L.push({ d: l.d, v: +l.v || 0, k: l.k, f: l.f, g: String(g.text || 'Goal').slice(0, 50) }) }) });
    L.sort(function (x, y) { return String(y.d).localeCompare(String(x.d)) }); var lt = L.reduce(function (t, x) { return t + x.v }, 0);
    stSheet('🎯 Set aside for goals', 'The money in your goal accounts, and every amount that went into them.', [
      { h: 'Where it sits now', t: f(tot), rows: acc.map(function (x) { return { a: '🏦 ' + esc(x.n), b: 'for: ' + esc(gname(x.gfund)), v: f(+x.v || 0), c: '#ffd23f' } }), none: 'No goal accounts yet. Give a money goal its own fund in Goals.' },
      { h: 'How it got there', t: f(lt), rows: L.map(function (x) { return { a: esc(SRCN[x.k] || '➕ ' + (x.k || 'Added')) + (x.f ? ' · from ' + esc(x.f) : ''), b: niceD(x.d) + ' → ' + esc(x.g), v: '+' + f(x.v), c: '#3ce6d2' } }), none: 'No amounts recorded yet.' }
    ], Math.abs(lt - tot) > 1 ? 'The accounts show ' + f(tot) + '; the list adds up to ' + f(lt) + '. The difference is growth, interest or a change you typed into an account.' : '') }
  // bank and cash: each account, and what moved in and out of them
  function bankSources(Dd) { Dd = Dd || D(); var A = (Dd.port && Dd.port.assets) || [], B = A.filter(function (x) { return x.cat === 'bank' && !x.gfund }), BN = {}; B.forEach(function (b) { BN[b.n] = 1 });
    var tot = B.reduce(function (t, x) { return t + (+x.v || 0) }, 0), from = ymd(new Date(Date.now() - 62 * 864e5)), Mx = Dd.money || {}, R = [];
    (Mx.xfer || []).forEach(function (x) { if (String(x.d) < from) return; if (BN[x.t]) R.push({ d: x.d, a: '↘️ In from ' + esc(x.f || '—'), b: niceD(x.d) + ' · into ' + esc(x.t) + (x.n ? ' · ' + esc(x.n) : ''), v: +x.v, s: 1 }); if (BN[x.f] || x.f === 'Bank (SMS)') R.push({ d: x.d, a: (x.cp ? '💳 Paid ' : '↗️ Out to ') + esc(x.t || '—'), b: niceD(x.d) + ' · from ' + esc(x.f) + (x.n && !x.cp ? ' · ' + esc(x.n) : ''), v: +x.v, s: -1 }) });
    goalList(Dd).forEach(function (g) { ((g.fund && g.fund.log) || []).forEach(function (l) { if (String(l.d) >= from && l.f && BN[l.f]) R.push({ d: l.d, a: '🎯 To goal: ' + esc(String(g.text || '').slice(0, 40)), b: niceD(l.d) + ' · from ' + esc(l.f), v: +l.v, s: -1 }) }) });
    (Mx.tx || []).forEach(function (t) { if (String(t.d) < from || t.bi == null || !B[t.bi] && !A[t.bi]) return; var ac = A.filter(function (x) { return x.cat === 'bank' })[t.bi]; if (!ac || !t.bo) return; R.push({ d: t.d, a: '🧾 ' + esc(t.n || t.c || 'Payment'), b: niceD(t.d) + ' · ' + esc(t.c || '') + ' · from ' + esc(ac.n), v: +t.v, s: -1 }) });
    (Mx.inv || []).forEach(function (x) { if (String(x.d) >= from) R.push({ d: x.d, a: '📈 Invested: ' + esc(x.to || 'asset'), b: niceD(x.d) + (x.n ? ' · ' + esc(x.n) : ''), v: +x.v, s: -1 }) });
    R.sort(function (x, y) { return String(y.d).localeCompare(String(x.d)) }); var ins = R.filter(function (r) { return r.s > 0 }).reduce(function (t, r) { return t + r.v }, 0), outs = R.filter(function (r) { return r.s < 0 }).reduce(function (t, r) { return t + r.v }, 0);
    stSheet('🏦 My bank & cash', 'Each account with its balance, and what moved in and out over the last 2 months.', [
      { h: 'Accounts', t: f(tot), rows: B.map(function (x) { return { a: '🏦 ' + esc(x.n) + (x.l4 ? ' ··' + esc(x.l4) : ''), b: esc(x.bt || 'Bank & cash') + (x.at ? ' · updated ' + niceD(x.at) : ''), v: f(+x.v || 0), c: '#3ce6d2' } }), none: 'Add your accounts in Portfolio › I own › Bank & cash.' },
      { h: 'Money in and out', t: '<span style="color:#3ce6d2">+' + f(ins) + '</span> · <span style="color:#ff7a8a">−' + f(outs) + '</span>', rows: R.map(function (r) { return { a: r.a, b: r.b, v: (r.s > 0 ? '+' : '−') + f(r.v), c: r.s > 0 ? '#3ce6d2' : '#ff7a8a' } }), none: 'No movements recorded in the last 2 months.' }
    ], 'Movements come from your bank SMS, transfers between your accounts, card payments, money you sorted, and money put into goals. Salary and commission show under Money in.') }
  // the "to sort" block at the top of money out
  function section(Dd) { var L = list(Dd), PD = []; if (!L.length) return '';   // money sent to an asset waits in Portfolio, not here (Sam, 1 Jan 2027)
    return '<div style="margin-top:12px;border-radius:16px;background:rgba(243,196,72,.1);border:1.5px solid rgba(243,196,72,.55);padding:12px"><b style="font-size:15.5px">🔀 To sort · ' + (L.length + PD.length) + '</b><p style="margin:4px 0 0;font-size:12.5px;opacity:.8">Transfers and unclear payments from the last 45 days. Say where each went: whole, or split into parts.</p>' +
      PD.map(function (p) { return '<div style="margin:10px 0 0;padding:10px;border-radius:14px;background:rgba(60,230,210,.1);border:1px solid rgba(60,230,210,.5);display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:13.5px">⏳ <b>' + f(p.v) + '</b> for investing<small style="display:block;opacity:.7">' + esc(p.n) + '</small></span><button data-pend="' + esc(p.id) + '" style="' + BTN + ';width:auto;margin:0;padding:9px 12px">Split now</button></div>' }).join('') +
      L.map(box).join('') + '</div>' }

  // 💵 Cash (Sam, 1 Jan 2027): what makes the Cash number, each account's real balance, and the balances the bank sent by SMS, linked by the last 4 digits
  var CCH = 0;
  function cashSheet() { var Dd = D(); if (!Dd) return; var P = Dd.port = Dd.port || {}, A = P.assets = P.assets || [], Mx = Dd.money = Dd.money || {}, BL = Mx.bals || {};
    var sh = function (a) { var s = +(a && a.own); return s > 0 && s < 100 ? s / 100 : 1 }, B = A.filter(function (a) { return a.cat === 'bank' }), tot = B.reduce(function (t, a) { return t + (+a.v || 0) * sh(a) }, 0);
    var L4 = {}; B.forEach(function (a) { if (a.l4) L4[String(a.l4)] = 1 }); var U = Object.keys(BL).filter(function (k) { return !L4[k] });
    var o = stSheet('💵 My cash · ' + f(tot), 'Cash is every account in Bank & cash added together' + (B.some(function (a) { return a.gfund }) ? ', including the accounts holding your goal money' : '') + '. Check each one against your banking app and tap ✏️ to fix it.', [
      { h: 'Accounts counted in Cash', t: f(tot), rows: [], none: '' } ], 'When a bank SMS shows your available balance, the account with the same last 4 digits is set to it by itself. Give every account its last 4 digits so this works.');
    var box = o.querySelector('div'), secs = box.querySelectorAll(':scope > div'), anchor = secs[secs.length - 1], p0 = box.querySelector('p[style*="opacity:.75"]'); if (p0) p0.remove();
    var row = function (a, i) { var sm = BL[String(a.l4 || '')], src = a.bs === 'sms' ? '🏦 from your bank SMS' : a.bs === 'man' ? '✋ typed by you' : 'set when added';
      return '<div style="margin-top:8px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(243,220,151,.25)"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><span style="min-width:0"><b style="font-size:14px">' + (a.gfund ? '🎯 ' : '🏦 ') + esc(a.n) + '</b>' +
        '<small style="display:block;opacity:.8;margin-top:2px">' + (a.l4 ? '··' + esc(a.l4) : '<span style="color:#ffb86b">⚠️ no last 4 digits: SMS balances can’t reach it</span>') + (a.bt ? ' · ' + esc(a.bt) : '') + (a.gfund ? ' · goal account' : '') + (sh(a) < 1 ? ' · your share ' + Math.round(sh(a) * 100) + '%' : '') + '</small>' +
        '<small style="display:block;opacity:.65">' + (a.at ? 'updated ' + niceD(a.at) + ' · ' : '') + src + (sm && Math.abs(sm.v - (+a.v || 0)) > 0.5 ? ' · <span style="color:#ffd23f">bank said ' + f(sm.v) + ' on ' + niceD(sm.d) + '</span>' : '') + '</small></span>' +
        '<b style="white-space:nowrap;color:#3ce6d2">' + f((+a.v || 0) * sh(a)) + '</b></div><div style="display:flex;gap:6px;margin-top:8px"><button data-cu="' + i + '" style="' + BTN + ';margin-top:0;padding:9px;flex:1">✏️ Update balance / last 4 digits</button><button data-crm="' + i + '" style="' + BTN + ';margin-top:0;padding:9px;width:auto;flex:none;background:transparent;border:1.5px solid rgba(255,122,138,.7);color:#ffb3bd">🗑 Remove</button></div></div>' };
    var PS = P.set = P.set || {}, ci = (window.PLCOMMACC && PLCOMMACC(Dd)) || null;
    var h = (B.length > 1 ? '<button data-cmv style="' + BTN + ';margin-top:10px">↔️ Move money between my accounts</button>' : '') +
      '<div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(243,196,72,.1);border:1px solid rgba(243,196,72,.45);display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:13px">💼 Commission lands in: <b>' + esc(ci ? ci.n : 'not set') + '</b><small style="display:block;opacity:.7">When a deal pays you, the money is added to this account.</small></span><button data-cci style="' + BTN + ';width:auto;margin:0;padding:8px 12px">Change</button></div>' +
      (B.map(function (a) { return row(a, A.indexOf(a)) }).join('') || '<p style="opacity:.75;font-size:13px">No bank accounts yet.</p>');
    if (U.length) h += '<div style="margin-top:16px;font-weight:800">📩 Balances your bank sent, not linked yet</div><p style="margin:4px 0 0;font-size:12.5px;opacity:.8">Pick which account each one is. It then gets these last 4 digits and this balance, and future SMS update it by themselves.</p>' +
      U.map(function (k) { var x = BL[k]; return '<div style="margin-top:8px;padding:10px 12px;border-radius:14px;background:rgba(243,196,72,.12);border:1px solid rgba(243,196,72,.5)"><div style="display:flex;justify-content:space-between"><b>Account ··' + esc(k) + '</b><b>' + f(x.v) + '</b></div><small style="opacity:.7">' + niceD(x.d) + '</small>' +
        '<select data-ls="' + esc(k) + '" style="width:100%;margin-top:8px;padding:9px;border-radius:10px;background:#0b1830;color:#fff;border:1px solid rgba(243,220,151,.4)"><option value="">Which account is this?</option>' + B.map(function (a) { return '<option value="' + A.indexOf(a) + '">' + esc(a.n) + (a.l4 ? ' (now ··' + esc(a.l4) + ')' : '') + '</option>' }).join('') + '<option value="__new">➕ A new account</option></select><button data-lk="' + esc(k) + '" style="' + BTN + ';padding:9px">🔗 Link and use this balance</button></div>' }).join('');
    h += '<div style="display:flex;gap:6px;margin-top:14px"><button data-cmany style="' + BTN + ';margin-top:0;flex:1">➕ Add several at once</button><button data-cadd style="' + BTN + ';margin-top:0;flex:1;background:transparent;border:1.5px solid #D4AF37;color:#F3DC97">➕ Add one</button></div>';
    var w = document.createElement('div'); w.innerHTML = h; anchor.parentNode.insertBefore(w, anchor.nextSibling);
    var redo = function () { CCH = 1; o.remove(); cashSheet() };
    o.addEventListener('click', function (e) { if (CCH && (e.target === o || (e.target.hasAttribute && e.target.hasAttribute('data-x')))) { CCH = 0; var y = scrollY; setTimeout(function () { try { PLK.go('port') } catch (x) {} setTimeout(function () { scrollTo(0, y) }, 150) }, 30) } });
    w.querySelectorAll('[data-cu]').forEach(function (b) { b.onclick = function () { var a = A[+b.getAttribute('data-cu')]; if (!a) return;
      ASK('🏦 ' + (a.n || 'Account'), [{ l: 'Balance today in your banking app (AED)', v: +a.v || '', t: 'number' }, { l: 'Last 4 digits of the account number', v: a.l4 || '' }, { l: 'Account name', v: a.n || '' }], function (v) {
        var nb = parseFloat(String(v[0]).replace(/,/g, '')), l4 = String(v[1] || '').replace(/\D/g, '').slice(-4), nm = String(v[2] || '').trim();
        if (isFinite(nb)) { a.v = Math.round(nb * 100) / 100; a.at = ymd(new Date()); a.bs = 'man' } if (l4.length === 4) a.l4 = l4; else if (!String(v[1] || '').trim()) delete a.l4; if (nm) a.n = nm; save(); redo() }) } });
    w.querySelectorAll('[data-lk]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-lk'), sv = w.querySelector('[data-ls="' + k + '"]').value, x = BL[k]; if (!sv) return;
      var a = sv === '__new' ? null : A[+sv]; if (!a) { a = { n: 'Account ··' + k, cat: 'bank', v: 0, at: ymd(new Date()) }; A.push(a) } a.l4 = k; a.v = x.v; a.at = x.d; a.bs = 'sms'; save(); redo() } });
    var NM = B.map(function (a) { return a.n + (a.l4 ? ' ··' + a.l4 : '') });
    w.querySelectorAll('[data-crm]').forEach(function (b) { b.onclick = function () { var ai = +b.getAttribute('data-crm'), a = A[ai]; if (!a) return;
      var OT = B.filter(function (x) { return x !== a && !x.gfund }), opts = OT.map(function (x) { return 'Move its ' + f(+a.v || 0) + ' into ' + x.n + (x.l4 ? ' ··' + x.l4 : '') }).concat(['Just remove it: this money isn’t real']);
      var isC = ci === a || /commission/i.test(a.n || ''), fl = [{ l: (a.gfund ? 'This account holds goal money. The goal stays, without this account. ' : '') + 'What happens to the ' + f(+a.v || 0) + ' in it?', o: opts, v: +a.v > 0 ? opts[0] : opts[opts.length - 1] }];
      if (isC && OT.length) fl.push({ l: 'From now on, commission lands in', o: OT.map(function (x) { return x.n }), v: OT[0].n });
      ASK('🗑 Remove “' + a.n + '”', fl, function (v) { var k = opts.indexOf(v[0]), to = k >= 0 && k < OT.length ? A.indexOf(OT[k]) : -1;
        MONEY.bankRemove(Dd, save, ai, to); if (isC && v[1]) { P = Dd.port; P.set = P.set || {}; P.set.commInto = v[1]; save() } redo() }) } });
    var mv = w.querySelector('[data-cmv]'); if (mv) mv.onclick = function () { var t0 = ymd(new Date());
      ASK('↔️ Move money between my accounts', [{ l: 'From', o: NM, v: NM[0] }, { l: 'To', o: NM, v: NM[1] }, { l: 'Amount (AED)', t: 'number' }, { l: 'Date (YYYY-MM-DD)', v: t0 }], function (v) {
        var fi = NM.indexOf(v[0]), ti = NM.indexOf(v[1]), am = parseFloat(String(v[2]).replace(/,/g, '')), dt = /^\d{4}-\d{2}-\d{2}$/.test(String(v[3]).trim()) ? String(v[3]).trim() : t0;
        if (fi < 0 || ti < 0 || fi === ti || !(am > 0)) { alert('Pick two different accounts and an amount.'); return }
        MONEY.xferMove(Dd, save, am, fi, ti, dt, 'Moved by you'); redo() }) };
    var cc = w.querySelector('[data-cci]'); if (cc) cc.onclick = function () { var ON = B.filter(function (x) { return !x.gfund }).map(function (x) { return x.n }); if (!ON.length) return;
      ASK('💼 Where does your commission land?', [{ l: 'The bank account your commission is paid into', o: ON, v: ci ? ci.n : ON[0] }], function (v) { P.set = P.set || {}; P.set.commInto = v[0]; save(); redo() }) };
    var mn = w.querySelector('[data-cmany]'); if (mn) mn.onclick = function () { manyAccts(Dd, function () { redo() }) };
    var ad = w.querySelector('[data-cadd]'); if (ad) ad.onclick = function () { o.remove(); if (window.PLADDASSET) PLADDASSET('bank') } }
  // ➕ several accounts at once (Sam, 2 Jan 2027): tick the ones you have, add your own names, then fix each balance with ✏️
  function manyAccts(Dd, done) { var A = Dd.port.assets = Dd.port.assets || [], have = A.filter(function (a) { return a.cat === 'bank' }).map(function (a) { return String(a.n).toLowerCase() });
    var PRE = [['🏦', 'ADCB Savings', 'Savings account'], ['🏦', 'Emirates NBD Savings', 'Savings account'], ['🏦', 'FAB Savings', 'Savings account'], ['🏦', 'Mashreq Savings', 'Savings account'], ['🏦', 'CBD Savings', 'Savings account'], ['🏦', 'RAKBANK Savings', 'Savings account'], ['🔐', 'Cash in my safe', 'Cash in hand'], ['💵', 'Cash in hand', 'Cash in hand'], ['🇳🇵', 'Bank account in Nepal', 'Savings account'], ['🔐', 'Cash in a safe in Nepal', 'Cash in hand']].filter(function (x) { return have.indexOf(x[1].toLowerCase()) < 0 });
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483300;background:rgba(3,10,24,.9);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:calc(env(safe-area-inset-top) + 18px) 14px 24px;font-family:Montserrat,system-ui,sans-serif;color:#fff';
    o.innerHTML = '<div style="max-width:480px;width:100%;background:linear-gradient(160deg,#13707F,#0A3A45);border:1.5px solid #D4AF37;border-radius:20px;padding:16px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">➕ Add my accounts</b><button data-x style="background:transparent;border:0;color:#F3DC97;font-size:22px;cursor:pointer">✕</button></div><p style="font-size:12.5px;opacity:.85;margin:6px 0 10px">Tick every place you keep money. They start at AED 0: then tap ✏️ on each one to type its balance and last 4 digits.</p>' +
      PRE.map(function (x, i) { return '<label style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:rgba(0,0,0,.18);margin-top:6px;cursor:pointer"><input type="checkbox" data-pi="' + i + '" style="width:20px;height:20px"><span style="font-size:20px">' + x[0] + '</span><b style="font-size:14px">' + esc(x[1]) + '</b></label>' }).join('') +
      '<input data-own placeholder="Another one: type its name (e.g. HSBC Savings)" style="width:100%;box-sizing:border-box;margin-top:10px;padding:11px;border-radius:12px;border:1.5px solid rgba(243,220,151,.5);background:#0b1830;color:#fff;font-size:16px">' +
      '<button data-ok style="' + BTN + ';margin-top:12px">Add the ticked accounts</button></div>';
    document.body.appendChild(o); o.querySelector('[data-x]').onclick = function () { o.remove() };
    o.querySelector('[data-ok]').onclick = function () { var n = 0, t = ymd(new Date()); [].forEach.call(o.querySelectorAll('[data-pi]:checked'), function (c) { var x = PRE[+c.getAttribute('data-pi')]; A.push({ n: x[1], cat: 'bank', v: 0, bt: x[2], at: t, bs: 'man' }); n++ });
      var own = String(o.querySelector('[data-own]').value || '').trim(); if (own && have.indexOf(own.toLowerCase()) < 0) { A.push({ n: own.slice(0, 40), cat: 'bank', v: 0, bt: /cash|safe/i.test(own) ? 'Cash in hand' : 'Savings account', at: t, bs: 'man' }); n++ }
      if (!n) { o.querySelector('[data-ok]').textContent = 'Tick at least one'; return } save(); o.remove(); done && done() } }
  function cashWire() { [].forEach.call(document.querySelectorAll('.pt-tile .stat'), function (st) { if (st.getAttribute('data-cw')) return; var sm = st.querySelector('small'); if (!sm || sm.textContent.trim() !== 'Cash') return; st.setAttribute('data-cw', 1); st.style.cursor = 'pointer'; sm.innerHTML = 'Cash <span style="opacity:.75">· see ›</span>'; st.addEventListener('click', function (e) { e.stopPropagation(); cashSheet() }) }) }
  // Portfolio: a pop-up + a card above "What I own" while investment money waits to be split
  var shown = 0;
  function banner() { var Dd = D(); if (!Dd || !window.MONEY || !MONEY.pend) return; var PD = MONEY.pend(Dd), pf0 = document.getElementById('pform'), h = pf0 ? (pf0.closest('.hcol') || pf0.closest('.card')) : null, old = document.getElementById('alban');
    if (!PD.length || !h) { if (old && (!PD.length || !h)) old.remove(); return }
    var tot = PD.reduce(function (a, p) { return a + p.v }, 0), html = '<b style="font-size:15px">💰 ' + f(tot) + ' arrived for your assets: add the details</b><p style="margin:4px 0 8px;font-size:12.5px;opacity:.85">From ' + PD.map(function (p) { return esc(p.n) }).join(', ') + '. Tap it, fill in what you bought (name, grams, units, price) or scan the bill.</p>' + PD.map(function (p) { return '<button data-pend="' + esc(p.id) + '" style="' + BTN + ';margin-top:6px">' + (p.k ? (PTN[p.k] || '📈 Asset') + ': add the details · ' + f(p.v) : '📈 Add to my assets · ' + f(p.v)) + '</button>' }).join('');
    if (!old) { old = document.createElement('div'); old.id = 'alban'; old.style.cssText = 'grid-column:1/-1;margin:0 0 12px;padding:14px;border-radius:18px;background:linear-gradient(160deg,rgba(243,196,72,.22),rgba(243,196,72,.08));border:1.5px solid rgba(243,196,72,.7);color:#fff;font-family:Montserrat,system-ui,sans-serif'; h.parentNode.insertBefore(old, h) }
    if (old.getAttribute('data-h') !== html) { old.innerHTML = html; old.setAttribute('data-h', html); old.querySelectorAll('[data-pend]').forEach(function (b) { b.onclick = function () { pendSheet(Dd, b.getAttribute('data-pend'), banner) } }) }
    if (!shown && scrollY < 150 && !document.querySelector('.msheet,.ob-wel,#alhint')) { shown = 1; setTimeout(function () { if (MONEY.pend(Dd).length) pendSheet(Dd, MONEY.pend(Dd)[0].id, banner) }, 900) } }
  var tm; try { new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { banner(); try { cashWire() } catch (e) {} }, 250) }).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}

  // 5 boxes only on every summary card (Sam, 1 Jan 2027): the big number + the first 4 tiles stay; every other tile, including any added later, goes under "See more"
  function cap5(card) { if (card.getAttribute('data-c5')) return; var big = card.querySelector(':scope > .stat'), g = card.querySelector(':scope > .grid2'); if (!big || !g) return;
    var T = []; [].forEach.call(g.children, function (c) { if (c.classList.contains('stat')) T.push(c); else if (c.style && c.style.display === 'contents') [].forEach.call(c.children, function (x) { T.push(x.parentNode === c && c.children.length === 1 ? c : x) }) });
    T = T.filter(function (x, i) { return T.indexOf(x) === i }); card.setAttribute('data-c5', '1'); if (T.length <= 4) return;
    var ex = T.slice(4), dt = document.createElement('details'); dt.className = 'rm rm5'; dt.style.marginTop = '10px';
    dt.innerHTML = '<summary><span>➕ <b>See more</b> · ' + ex.length + ' more</span><span class="rmx">More ▾</span></summary><div class="grid2" style="margin-top:8px"></div>';
    var gg = dt.querySelector('.grid2'); ex.forEach(function (x) { gg.appendChild(x) }); g.parentNode.insertBefore(dt, g.nextSibling);
    var other = [].filter.call(card.querySelectorAll(':scope > details.rm'), function (d) { return d !== dt })[0];   // one "See more" only: the snapshots fold in here too
    if (other) { other.style.marginTop = '8px'; dt.appendChild(other); var n = ex.length + other.querySelectorAll('.stat').length; dt.querySelector('summary span').innerHTML = '➕ <b>See more</b> · ' + n + ' more' } }
  var c5t; function c5all() { [].forEach.call(document.querySelectorAll('#app section.card, #app .card'), function (c) { try { cap5(c) } catch (e) {} }) }
  try { new MutationObserver(function () { c5all(); clearTimeout(c5t); c5t = setTimeout(c5all, 120) }).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
  window.ALLOC = { stSheet: stSheet, goalSources: goalSources, bankSources: bankSources, cardSheet: cardSheet, list: list, count: count, section: section, wire: wire, pendSheet: pendSheet, banner: banner, cashSheet: cashSheet };
})();
