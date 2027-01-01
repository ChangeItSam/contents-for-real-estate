/* 📋 Money in / money out list for this month (Sam, 27 Dec 2026): tap "out" (or "in") on the "<Month> so far" card
   to see every payment, debt instalment and income behind the number, grouped by title, with a CSV download. */
(function () {
  if (window.OUTS) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var pad = function (n) { return ('0' + n).slice(-2) };
  var ymNow = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) };
  function rows(D, ym) {
    var M = D.money || {}, out = [], inn = [];
    (M.tx || []).forEach(function (t) { if (String(t.d || '').slice(0, 7) !== ym) return; out.push({ g: t.c || 'Other', n: t.n || t.c || 'Payment', d: String(t.d || '').slice(0, 10), v: +t.v || 0, k: 'spent', id: t.id, q: /^(transfer|other|money sent home)$/i.test(t.c || 'Other') || !!t.uo || /transfer|trf|sent to|remit/i.test(t.n || '') }) });
    var debts = D.port ? (D.port.debts || []) : (M.debts || []);
    debts.forEach(function (x) { if (+x.pay > 0) out.push({ g: 'Debt payments', n: x.n || 'Debt', d: '', v: +x.pay || 0, k: 'debt' }) });
    var SP = null; try { SP = window.PLM && PLM.split ? PLM.split(D) : null } catch (e) {}
    if (SP && +SP.sal) { (M.inc || []).forEach(function (x) { if (+x.v > 0 && !/rent/i.test(x.n || '')) inn.push({ g: 'Regular income', n: x.n || 'Income', d: '', v: +x.v || 0 }) }) }
    else (M.inc || []).forEach(function (x) { if (+x.v > 0) inn.push({ g: 'Regular income', n: x.n || 'Income', d: '', v: +x.v || 0 }) });
    (Array.isArray(M.bonus) ? M.bonus : []).forEach(function (x) { if (String(x.d || '').slice(0, 7) === ym) inn.push({ g: 'Commission & bonus', n: x.n || 'Bonus', d: String(x.d).slice(0, 10), v: +x.v || 0 }) });
    ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q) { if (String(q.d || '').slice(0, 7) === ym) inn.push({ g: 'Commission & bonus', n: 'Commission: ' + (x.proj || x.dev || 'deal'), d: String(q.d).slice(0, 10), v: +q.amt || 0 }) }) });
    if (SP && +SP.pas) inn.push({ g: 'Rent & passive', n: 'Rent and passive income', d: '', v: +SP.pas || 0 });
    return { out: out, inn: inn };
  }
  function csv(list, title) {
    var L = [['Title', 'Item', 'Date', 'Amount']].concat(list.map(function (r) { return [r.g, r.n, r.d, r.v] }));
    var t = L.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(',') }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = title + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500);
  }
  // 🔀 sort a transfer / unclear payment: Expense, Investment or Transfer to my own account, then its subsection (Sam, 1 Jan 2027)
  var SEL = 'width:100%;box-sizing:border-box;margin-top:6px;padding:10px;border-radius:12px;border:1px solid rgba(243,196,72,.55);background:rgba(0,0,0,.28);color:#fff;font:700 13.5px Montserrat,system-ui';
  function alBox(r) { return '<div data-al="' + esc(r.id) + '" style="margin:0 0 8px;padding:10px;border-radius:14px;background:rgba(243,196,72,.08);border:1px dashed rgba(243,196,72,.5)">' +
    '<div style="font:800 12.5px Montserrat,system-ui;color:#F3DC97">🔀 Where did this money go?</div>' +
    '<select data-ak style="' + SEL + '"><option value="">Choose…</option><option value="exp">🧾 Expense</option><option value="inv">📈 Investment</option><option value="xfer">↔️ Transfer to my account</option></select>' +
    '<select data-as style="' + SEL + ';display:none"></select><input data-an placeholder="Name it (e.g. ETH, Emirates NBD shares)" style="' + SEL + ';display:none">' +
    '<button data-asv style="display:none;width:100%;margin-top:8px;padding:11px;border-radius:12px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:800 13.5px Montserrat,system-ui">✅ Save</button></div>' }
  function alWire(o, D, done) {
    o.querySelectorAll('[data-al]').forEach(function (bx) { var k = bx.querySelector('[data-ak]'), s = bx.querySelector('[data-as]'), n = bx.querySelector('[data-an]'), sv = bx.querySelector('[data-asv]');
      var show = function () { n.style.display = /^new:/.test(s.value) ? '' : 'none'; sv.style.display = k.value && s.value ? '' : 'none' };
      k.onchange = function () { var O = MONEY.allocOpts(D), h = '';
        if (k.value === 'exp') h = O.exp.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>' }).join('');
        else if (k.value === 'inv') h = O.inv.map(function (a) { return '<option value="' + a.i + '">' + esc(a.n) + '</option>' }).join('') + '<option value="new:crypto">➕ New crypto (BTC, ETH…)</option><option value="new:shares">➕ New shares / stocks</option><option value="new:gold">➕ New gold</option><option value="new:other">➕ New other investment</option>';
        else if (k.value === 'xfer') h = O.acc.map(function (a) { return '<option value="' + a.i + '">🏦 ' + esc(a.n) + '</option>' }).join('') + (O.card ? '<option value="cpay">💳 Credit card payment</option>' : '') + (O.loan ? '<option value="dpay">💸 Loan / debt payment</option>' : '') + (O.acc.length ? '' : '<option value="" disabled>Add your accounts in Portfolio › What I own › Bank & cash</option>');
        s.innerHTML = k.value ? '<option value="">Which one?</option>' + h : ''; s.style.display = k.value ? '' : 'none'; show() };
      s.onchange = show;
      sv.onclick = function () { if (/^new:/.test(s.value) && !n.value.trim()) { n.focus(); return } sv.disabled = true; sv.textContent = 'Saving…';
        MONEY.alloc(D, function () { try { PLK.save() } catch (e) {} }, bx.getAttribute('data-al'), k.value, s.value, n.value, function (ok) { done(ok, k.value) }) } });
  }
  function open(D, which, fmt, go) {
    fmt = fmt || function (v) { return 'AED ' + Math.round(v).toLocaleString('en-US') };
    var ym = ymNow(), mn = new Date().toLocaleString('en-US', { month: 'long' }), R = rows(D, ym), tab = which === 'in' ? 'in' : 'out', q = '', sort = 'big';
    var o = document.createElement('div'); o.className = 'msheet outs'; o.setAttribute('data-nolt', '');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(3,8,20,.92);overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 14px) 12px calc(env(safe-area-inset-bottom) + 20px);color:#fff;font-family:Montserrat,system-ui,sans-serif';
    document.body.appendChild(o);
    var draw = function () {
      var L = (tab === 'out' ? R.out : R.inn).filter(function (r) { return !q || (r.n + ' ' + r.g).toLowerCase().indexOf(q) > -1 }), tot = L.reduce(function (t, r) { return t + r.v }, 0), G = {};
      L.forEach(function (r) { (G[r.g] = G[r.g] || []).push(r) });
      var gk = Object.keys(G).sort(function (a, b) { return G[b].reduce(function (t, r) { return t + r.v }, 0) - G[a].reduce(function (t, r) { return t + r.v }, 0) });
      var col = tab === 'out' ? '#ff7a8a' : '#3ce6d2', all = (tab === 'out' ? R.out : R.inn).reduce(function (t, r) { return t + r.v }, 0) || 1;
      var LG = document.documentElement.classList.contains('lagoon'); o.style.background = LG ? 'rgba(6,40,48,.9)' : 'rgba(3,8,20,.92)';
      o.innerHTML = '<div style="max-width:560px;margin:0 auto;background:' + (LG ? 'linear-gradient(160deg,#13707F 0%,#0D4A57 55%,#0A3A45 100%)' : '#0E1F3D') + ';border:1.5px solid rgba(212,175,55,.55);border-radius:22px;padding:16px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">📋 ' + esc(mn) + ' · money ' + tab + '</b><button data-x aria-label="Close" style="width:38px;height:38px;border:1px solid #D4AF37;background:transparent;color:#F3DC97;border-radius:50%;font-weight:900">✕</button></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">' + ['out', 'in'].map(function (k) { var on = k === tab, s = (k === 'out' ? R.out : R.inn).reduce(function (t, r) { return t + r.v }, 0); return '<button data-tab="' + k + '" style="padding:10px;border-radius:14px;border:1.5px solid ' + (on ? '#F3C448' : 'rgba(255,255,255,.2)') + ';background:' + (on ? 'rgba(243,196,72,.15)' : 'transparent') + ';color:#fff;font:800 13px Montserrat,system-ui">' + (k === 'out' ? '🔴 Out' : '🟢 In') + '<br><span style="font-size:16px;color:' + (k === 'out' ? '#ff7a8a' : '#3ce6d2') + '">' + esc(fmt(s)) + '</span></button>' }).join('') + '</div>' +
        '<input id="oq" value="' + esc(q) + '" placeholder="🔎 Search" style="width:100%;box-sizing:border-box;margin-top:10px;padding:11px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font:600 14px Montserrat,system-ui">' +
        (L.length ? gk.map(function (g) { var A = G[g].slice().sort(function (a, b) { return sort === 'big' ? b.v - a.v : String(b.d).localeCompare(String(a.d)) }), s = A.reduce(function (t, r) { return t + r.v }, 0);
          return '<details open style="margin-top:10px;border-radius:16px;background:rgba(255,255,255,.05);padding:10px 12px"><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:8px;font-weight:800"><span>' + esc(g) + ' <small style="opacity:.6">· ' + A.length + '</small></span><span style="color:' + col + '">' + esc(fmt(s)) + '</span></summary>' +
            '<div style="height:5px;border-radius:9px;background:rgba(255,255,255,.1);margin:8px 0 4px;overflow:hidden"><span style="display:block;height:100%;width:' + Math.round(s / all * 100) + '%;background:' + col + '"></span></div>' +
            A.map(function (r) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.07);font-size:14px"><span style="min-width:0">' + esc(r.n) + (r.d ? '<small style="display:block;opacity:.6;font-size:11.5px">' + esc(r.d) + '</small>' : r.k === 'debt' ? '<small style="display:block;opacity:.6;font-size:11.5px">monthly instalment</small>' : '') + '</span><b style="white-space:nowrap">' + esc(fmt(r.v)) + '</b></div>' + (tab === 'out' && r.q && r.id && window.MONEY && MONEY.alloc ? alBox(r) : '') }).join('') + '</details>' }).join('') :
          '<p style="text-align:center;opacity:.7;margin:24px 0">Nothing ' + (q ? 'matches' : 'logged yet this month') + '.</p>') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding:12px;border-radius:14px;background:rgba(255,255,255,.06)"><b>Total</b><b style="font-size:18px;color:' + col + '">' + esc(fmt(tot)) + '</b></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button data-sort style="padding:12px;border-radius:14px;border:1px solid rgba(212,175,55,.6);background:transparent;color:#fff;font:800 13.5px Montserrat,system-ui">' + (sort === 'big' ? '📅 Sort by date' : '💰 Sort by amount') + '</button><button data-csv style="padding:12px;border-radius:14px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:800 13.5px Montserrat,system-ui">📊 Download sheet</button></div>' +
        (tab === 'out' && go ? '<button data-add style="width:100%;margin-top:8px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;font:800 13.5px Montserrat,system-ui">➕ Add or fix a payment in Expenses</button>' : '') +
        '<p style="font-size:11.5px;opacity:.6;text-align:center;margin:10px 0 0">Out = payments logged this month + monthly debt instalments.</p></div>';
      o.querySelector('[data-x]').onclick = function () { o.remove() };
      o.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); draw() } });
      var qi = o.querySelector('#oq'); qi.oninput = function () { q = qi.value.trim().toLowerCase(); var pos = qi.selectionStart; draw(); var n = o.querySelector('#oq'); n.focus(); try { n.setSelectionRange(pos, pos) } catch (e) {} };
      o.querySelector('[data-sort]').onclick = function () { sort = sort === 'big' ? 'date' : 'big'; draw() };
      o.querySelector('[data-csv]').onclick = function () { csv(L, 'Money ' + tab + ' ' + ym) };
      var ad = o.querySelector('[data-add]'); if (ad) ad.onclick = function () { o.remove(); try { go('money') } catch (e) {} };
      alWire(o, D, function (ok, kind) { if (!ok) { draw(); return } R = rows(D, ym); draw(); var tn = document.createElement('div'); tn.textContent = kind === 'inv' ? '📈 Saved as an investment · out of your spending' : kind === 'xfer' ? '↔️ Saved as a transfer · out of your spending' : '✅ Moved to that expense'; tn.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483200;background:#0E1F3D;border:1px solid #F3C448;color:#fff;padding:10px 16px;border-radius:12px;font:700 14px Montserrat,system-ui'; document.body.appendChild(tn); setTimeout(function () { tn.remove() }, 2600) });
    };
    draw();
  }
  window.OUTS = { open: open, rows: rows };
})();
