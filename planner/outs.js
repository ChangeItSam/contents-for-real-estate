/* 📋 Money in / money out list for this month (Sam, 27 Dec 2026): tap "out" (or "in") on the "<Month> so far" card
   to see every payment, debt instalment and income behind the number, grouped by title, with a CSV download. */
(function () {
  if (window.OUTS) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var pad = function (n) { return ('0' + n).slice(-2) };
  var ymNow = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) };
  function rows(D, ym) {
    var M = D.money || {}, out = [], inn = [];
    (M.tx || []).forEach(function (t) { if (String(t.d || '').slice(0, 7) !== ym) return; out.push({ g: t.c || 'Other', n: t.n || t.c || 'Payment', d: String(t.d || '').slice(0, 10), v: +t.v || 0, k: 'spent' }) });
    var debts = D.port ? (D.port.debts || []) : (M.debts || []);
    debts.forEach(function (x) { if (+x.pay > 0) out.push({ g: 'Debt payments', n: x.n || 'Debt', d: '', v: +x.pay || 0, k: 'debt' }) });
    // 🟢 money in = only money that really arrived this month (Sam, 1 Jan 2027): salary or income you marked received or that a bank SMS showed,
    // extra income, commission paid on a deal, rent cheques received. Income you expect but haven't received waits under ⏳ and is not counted.
    var SP = null; try { SP = window.PLM && PLM.split ? PLM.split(D) : null } catch (e) {}
    var rc = (M.rcvd || []).filter(function (x) { return String(x.d || '').slice(0, 7) === ym && +x.v > 0 });
    rc.forEach(function (x) { inn.push({ g: x.k === 'rent' || x.k === 'pas' ? 'Rent & passive' : 'Regular income', n: x.n || 'Income', d: String(x.d).slice(0, 10), v: +x.v }) });
    (Array.isArray(M.bonus) ? M.bonus : []).forEach(function (x) { if (String(x.d || '').slice(0, 7) === ym && +x.v > 0) inn.push({ g: 'Commission & bonus', n: x.n || 'Bonus', d: String(x.d).slice(0, 10), v: +x.v || 0 }) });
    ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q) { if (String(q.d || '').slice(0, 7) === ym && +q.amt > 0) inn.push({ g: 'Commission & bonus', n: 'Commission: ' + (x.proj || x.dev || 'deal'), d: String(q.d).slice(0, 10), v: +q.amt || 0 }) }) });
    ((D.port && D.port.assets) || []).forEach(function (a) { var R = a.rent; if (!R || !R.got || !(+R.a > 0)) return; var per = Math.round(+R.a / Math.max(1, +R.ch || 1)); Object.keys(R.got).forEach(function (k) { var gd = String(R.got[k] || ''); if (gd.slice(0, 7) === ym) inn.push({ g: 'Rent & passive', n: 'Rent cheque ' + (+k + 1) + ' · ' + (a.n || 'property'), d: gd.slice(0, 10), v: per }) }) });
    var got = {}; rc.forEach(function (x) { if (x.src) got[x.src] = 1 });
    var exp = []; (M.inc || []).forEach(function (x, i) { if (!(+x.v > 0)) return; if (SP && +SP.sal && /rent/i.test(x.n || '')) return; if (!got['inc:' + i] && !got['inc:' + (x.n || '')]) exp.push({ n: x.n || 'Income', v: +x.v, src: 'inc:' + i, k: 'inc' }) });
    if (SP && +SP.pas) exp.push({ n: 'Rent and passive income (planned)', v: +SP.pas, src: 'pas', k: 'pas', plan: 1 });
    return { out: out, inn: inn, exp: exp };
  }
  function csv(list, title) {
    var L = [['Title', 'Item', 'Date', 'Amount']].concat(list.map(function (r) { return [r.g, r.n, r.d, r.v] }));
    var t = L.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(',') }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = title + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500);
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
        (tab === 'out' && window.ALLOC ? ALLOC.section(D) : '') + (tab === 'in' && R.exp && R.exp.length ? '<div style="margin-top:12px;border-radius:16px;background:rgba(243,196,72,.08);border:1px dashed rgba(243,196,72,.5);padding:12px"><b>⏳ Expected this month · not received yet</b><p style="margin:4px 0 6px;font-size:12.5px;opacity:.8">Not counted in money in until it lands. Tap ✅ when it arrives (a salary bank SMS marks it by itself).</p>' + R.exp.map(function (e, i) { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid rgba(255,255,255,.08);font-size:14px"><span style="opacity:.85">' + esc(e.n) + '<small style="display:block;opacity:.7">' + esc(fmt(e.v)) + (e.plan ? ' a month' : '') + '</small></span><button data-rc="' + i + '" style="padding:8px 12px;border-radius:12px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:800 12.5px Montserrat,system-ui">✅ Received</button></div>' }).join('') + '</div>' : '') + '<input id="oq" value="' + esc(q) + '" placeholder="🔎 Search" style="width:100%;box-sizing:border-box;margin-top:10px;padding:11px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font:600 14px Montserrat,system-ui">' +
        (L.length ? gk.map(function (g) { var A = G[g].slice().sort(function (a, b) { return sort === 'big' ? b.v - a.v : String(b.d).localeCompare(String(a.d)) }), s = A.reduce(function (t, r) { return t + r.v }, 0);
          return '<details open style="margin-top:10px;border-radius:16px;background:rgba(255,255,255,.05);padding:10px 12px"><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:8px;font-weight:800"><span>' + esc(g) + ' <small style="opacity:.6">· ' + A.length + '</small></span><span style="color:' + col + '">' + esc(fmt(s)) + '</span></summary>' +
            '<div style="height:5px;border-radius:9px;background:rgba(255,255,255,.1);margin:8px 0 4px;overflow:hidden"><span style="display:block;height:100%;width:' + Math.round(s / all * 100) + '%;background:' + col + '"></span></div>' +
            A.map(function (r) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.07);font-size:14px"><span style="min-width:0">' + esc(r.n) + (r.d ? '<small style="display:block;opacity:.6;font-size:11.5px">' + esc(r.d) + '</small>' : r.k === 'debt' ? '<small style="display:block;opacity:.6;font-size:11.5px">monthly instalment</small>' : '') + '</span><b style="white-space:nowrap">' + esc(fmt(r.v)) + '</b></div>' }).join('') + '</details>' }).join('') :
          '<p style="text-align:center;opacity:.7;margin:24px 0">Nothing ' + (q ? 'matches' : 'logged yet this month') + '.</p>') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding:12px;border-radius:14px;background:rgba(255,255,255,.06)"><b>Total</b><b style="font-size:18px;color:' + col + '">' + esc(fmt(tot)) + '</b></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button data-sort style="padding:12px;border-radius:14px;border:1px solid rgba(212,175,55,.6);background:transparent;color:#fff;font:800 13.5px Montserrat,system-ui">' + (sort === 'big' ? '📅 Sort by date' : '💰 Sort by amount') + '</button><button data-csv style="padding:12px;border-radius:14px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:800 13.5px Montserrat,system-ui">📊 Download sheet</button></div>' +
        (tab === 'out' && go ? '<button data-add style="width:100%;margin-top:8px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;font:800 13.5px Montserrat,system-ui">' + (window.ALLOC && ALLOC.count(D) ? '🔀 Sort or fix my payments (' + ALLOC.count(D) + ')' : '➕ Add or fix a payment in Expenses') + '</button>' : '') +
        '<p style="font-size:11.5px;opacity:.6;text-align:center;margin:10px 0 0">Out = payments logged this month + monthly debt instalments.</p></div>';
      o.querySelector('[data-x]').onclick = function () { o.remove() };
      o.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); draw() } });
      var qi = o.querySelector('#oq'); qi.oninput = function () { q = qi.value.trim().toLowerCase(); var pos = qi.selectionStart; draw(); var n = o.querySelector('#oq'); n.focus(); try { n.setSelectionRange(pos, pos) } catch (e) {} };
      o.querySelector('[data-sort]').onclick = function () { sort = sort === 'big' ? 'date' : 'big'; draw() };
      o.querySelector('[data-csv]').onclick = function () { csv(L, 'Money ' + tab + ' ' + ym) };
      o.querySelectorAll('[data-rc]').forEach(function (b) { b.onclick = function () { var e = R.exp[+b.getAttribute('data-rc')], B = ((D.port && D.port.assets) || []).filter(function (a) { return a.cat === 'bank' && !a.gfund }), td0 = new Date().toISOString().slice(0, 10);
        var go2 = function (v) { var amt = parseFloat(String(v[0]).replace(/,/g, '')), dt = /^\d{4}-\d{2}-\d{2}$/.test(String(v[1]).trim()) ? String(v[1]).trim() : td0, into = B.filter(function (a) { return a.n === v[2] })[0] || null; if (!(amt > 0)) return;
          var M2 = D.money; M2.rcvd = M2.rcvd || []; M2.rcvd.push({ d: dt, v: amt, n: e.n, k: e.k, src: e.src, into: into ? into.n : '' }); if (into) into.v = Math.round(((+into.v || 0) + amt) * 100) / 100; try { PLK.save() } catch (er) {} R = rows(D, ym); draw() };
        if (window.ASK) ASK('✅ ' + e.n + ' received', [{ l: 'Amount that arrived (AED)', v: Math.round(e.v), t: 'number' }, { l: 'Date (YYYY-MM-DD)', v: td0 }, { l: 'Into which account', v: B[0] ? B[0].n : '', o: B.map(function (a) { return a.n }).concat(['Not into a bank account']) }], go2); else go2([e.v, td0, B[0] ? B[0].n : '']) } });
      var ad = o.querySelector('[data-add]'); if (ad) ad.onclick = function () { var ts = o.querySelector('[data-al]');   // back up to the payments still to sort, right here (Sam, 1 Jan 2027)
        if (ts) { var box = ts.parentNode; try { box.scrollIntoView({ block: 'start', behavior: 'smooth' }) } catch (e) { o.scrollTop = 0 } box.style.transition = 'box-shadow .4s'; box.style.boxShadow = '0 0 0 3px #F3C448'; setTimeout(function () { box.style.boxShadow = '' }, 1600); return }
        o.remove(); try { go('money') } catch (e) {} };
      if (window.ALLOC) ALLOC.wire(o, D, function (ok, parts) { var kind = parts && parts.length === 1 ? parts[0].k : 'split'; if (!ok) { draw(); return } R = rows(D, ym); var busy = [].some.call(o.querySelectorAll('[data-al]'), function (bx) { return !bx.querySelector('[data-asv]').disabled && [].some.call(bx.querySelectorAll('[data-ak]'), function (k) { return k.value }) }); if (busy) { [].forEach.call(o.querySelectorAll('[data-al]'), function (bx) { if (bx.querySelector('[data-asv]').disabled) bx.remove() }) } else { var sy = o.scrollTop; draw(); o.scrollTop = sy } var tn = document.createElement('div'); tn.textContent = kind === 'split' ? '🔀 Split and saved' : kind === 'exp' ? '✅ Moved to that expense' : kind === 'inv' ? '📈 Saved as an investment · out of your spending' : '✅ Saved · out of your spending'; tn.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483200;background:#0E1F3D;border:1px solid #F3C448;color:#fff;padding:10px 16px;border-radius:12px;font:700 14px Montserrat,system-ui'; document.body.appendChild(tn); setTimeout(function () { tn.remove() }, 2600) });
    };
    draw();
  }
  window.OUTS = { open: open, rows: rows };
})();
