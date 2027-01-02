/* 🛟 Dry months and refills (Sam, 19 Dec 2026)
   A dry month (more goes out than comes in) is covered in this order:
     1 cash in the safe · 2 the cushion account · 3 the savings account · 4 credit cards: the most-used card first until it is full, then the next.
   No cushion but a savings account → the savings are split 50/50 into savings + a new cushion account (once, automatically).
   No cushion and no savings → when a big commission lands, a cushion account is made and the member says how much goes in.
   When commission lands, what was taken is put back without asking, in this order: cushion, cards, savings, cash.
   What can't be put back yet waits on the "still to put back" list for the next commission that quarter.
   The rest pays this month's costs, then debt payments; then the goal pop-ups share it out. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var A = function (n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en-US') };
  var ym = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) };
  var LAB = { safe: '💵 Cash in safe', cush: '🛟 Cushion account', sav: '🐷 Savings account', card: '💳 Credit card' };
  function assets(D) { D.port = D.port || {}; return D.port.assets = D.port.assets || [] }
  function kind(a) { if (!a || a.cat !== 'bank' || a.gfund) return ''; if (a.safe) return 'safe'; if (a.cush || /cushion|emergency|shock/i.test(a.n || '')) return 'cush'; if (/saving|fixed deposit|\bfd\b|deposit/i.test(a.n || '')) return 'sav'; return '' }
  function pick(D, k) { return assets(D).filter(function (a) { return kind(a) === k }) }
  function cards(D) {   // most-used first: payments on it in the last 90 days, then the biggest balance
    var M = D.money || {}, from = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10), C = ((D.port || {}).debts || []).filter(function (d) { return d.cat === 'card' });
    var use = function (d) { var n = String(d.n || '').toLowerCase(), c4 = d.c4 || ''; return (M.tx || []).filter(function (t) { if (String(t.d || '') < from) return false; var s = String((t.ac || '') + ' ' + (t.acct || '') + ' ' + (t.card || '') + ' ' + (t.src || '')).toLowerCase(); return (n && s.indexOf(n) >= 0) || (c4 && s.indexOf(c4) >= 0) }).length };
    return C.map(function (d) { return { d: d, u: use(d) } }).sort(function (x, y) { return y.u - x.u || (+y.d.bal || 0) - (+x.d.bal || 0) }).map(function (x) { return x.d });
  }
  function room(d) { return +d.lim > 0 ? Math.max(0, +d.lim - (+d.bal || 0)) : 0 }
  // the plan for covering a shortfall, in Sam's order
  function plan(D, need) {
    var L = [], left = Math.max(0, Math.round(need));
    ['safe', 'cush', 'sav'].forEach(function (k) { pick(D, k).forEach(function (a) { if (left <= 0) return; var t = Math.min(left, Math.max(0, +a.v || 0)); if (t > 0) { L.push({ k: k, a: a, amt: t }); left -= t } }) });
    cards(D).forEach(function (d) { if (left <= 0) return; var t = Math.min(left, room(d)); if (t > 0) { L.push({ k: 'card', a: d, amt: t }); left -= t } });
    return { L: L, short: left };
  }
  function owed(D) { var M = D.money = D.money || {}; return M.putBack = Array.isArray(M.putBack) ? M.putBack : [] }
  function apply(D, P, why) {
    var B = owed(D), m = ym();
    P.L.forEach(function (x) { if (x.k === 'card') x.a.bal = Math.round((+x.a.bal || 0) + x.amt); else x.a.v = Math.round((+x.a.v || 0) - x.amt);
      B.push({ id: 'pb' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), k: x.k, n: x.a.n || LAB[x.k], amt: x.amt, left: x.amt, ym: m, why: why || 'Dry month' }) });
  }
  // what this month is short of (My month: came in − spent − debts), less what was already covered
  function shortNow(D, LG) { var c = LG && LG.cur; if (!c) return 0; var left = (+c.i || 0) + (+c.p || 0) + (+c.c || 0) - (+c.e || 0) - (+c.d || 0), M = D.money || {}, cov = ((M.dry || {})[LG.ym]) || 0; return Math.max(0, Math.round(-left - cov)) }
  function card(D, LG, k) {
    var s = shortNow(D, LG), B = owed(D).filter(function (x) { return x.left > 0 }), tb = B.reduce(function (t, x) { return t + x.left }, 0);
    if (!s && !tb) return '';
    // pictures, few words; the explanations behind (i) (Sam, 2 Jan 2027)
    var pI = function (t) { return window.PLI ? PLI(t).replace('class="pl-i"', 'class="pl-i" style="position:relative;top:auto;right:auto;display:inline-block;vertical-align:middle;margin-left:6px;width:19px;height:19px;line-height:16px;font-size:11px"').replace('class="pl-tip"', 'class="pl-tip" style="right:-10px;left:auto;top:24px"') : '' };
    var sp = function (lab) { var m = String(lab).match(/^(\S+)\s+(.*)$/); return m ? [m[1], m[2]] : ['💠', lab] };
    var tile = function (k0, n, amt, tag, col) { var e = sp(LAB[k0] || k0); return '<div class="stat" style="position:relative;text-align:center;padding:10px 6px;min-width:0">' + (tag ? '<span style="position:absolute;top:5px;left:6px;font:900 10px/17px Montserrat;width:17px;height:17px;border-radius:50%;background:#C49C47;color:#0B1F3A">' + tag + '</span>' : '') + '<div style="font-size:30px;line-height:1.1">' + e[0] + '</div><b style="display:block;margin-top:4px;font:900 14px Montserrat,system-ui;color:' + col + '">' + A(amt) + '</b><small style="display:block;font-weight:800;font-size:11.5px;line-height:1.25">' + esc(e[1]) + '</small>' + (n && n !== e[1] ? '<small style="display:block;font-size:10.5px;opacity:.7;line-height:1.2;margin-top:2px">' + esc(n) + '</small>' : '') + '</div>' };
    var grid = function (x) { return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin-top:8px">' + x + '</div>' };
    var h = '<div style="position:relative;margin-top:10px;padding:12px;border-radius:16px;background:rgba(90,160,255,.08);border:1px solid rgba(90,160,255,.35)">';
    if (s) { var P = plan(D, s);
      h += '<div style="display:flex;align-items:center;gap:10px"><span style="font-size:32px">💧</span><div style="flex:1;min-width:0"><b style="display:block;font:900 15px Montserrat,system-ui">Dry month: ' + A(s) + ' short' + pI('Covered in your order: cash, cushion, savings, then your most-used card. Your next commission puts it all back.') + '</b><small style="font-weight:700;opacity:.8">Covered from:</small></div></div>' +
        (P.L.length ? grid(P.L.map(function (x, i) { return tile(x.k, x.a.n, x.amt, i + 1, '#F3DC97') }).join('')) : '') +
        (P.short ? '<div class="stat" style="margin-top:8px;text-align:center;padding:8px;border-color:rgba(255,93,122,.5)"><b style="color:#ff8fb0">⚠️ Still not covered: ' + A(P.short) + '</b></div>' : '') +
        (P.L.length ? '<button class="btn sm" data-cvr style="width:100%;margin-top:10px">✅ Cover it this way</button>' : '<div style="text-align:center;margin-top:8px;font-weight:800">🏦 Add your accounts and cards in Portfolio' + pI('Add your cash, cushion, savings and credit cards (with their limits) in Portfolio so the Planner can cover dry months.') + '</div>') }
    if (tb) h += '<div style="display:flex;align-items:center;gap:10px;margin-top:' + (s ? 14 : 0) + 'px"><span style="font-size:30px">↩️</span><b style="flex:1;min-width:0;font:900 14.5px Montserrat,system-ui">Still to put back: ' + A(tb) + pI('Your next commission puts it back first: cushion, cards, savings, cash.') + '</b></div>' +
      grid(B.map(function (x) { return tile(x.k, (x.n && String(LAB[x.k] || '').indexOf(x.n) < 0 ? x.n + ' · ' : '') + x.ym, x.left, '', '#3ce6d2') }).join(''));
    return h + '</div>';
  }
  function bind(root, D, LG, k) {
    var b = root && root.querySelector('[data-cvr]'); if (!b) return;
    b.onclick = function () { var s = shortNow(D, LG); if (!s) return; var P = plan(D, s), M = D.money = D.money || {}; apply(D, P, 'Dry month ' + LG.ym);
      M.dry = M.dry || {}; M.dry[LG.ym] = (M.dry[LG.ym] || 0) + P.L.reduce(function (t, x) { return t + x.amt }, 0);
      try { k.save() } catch (e) {} if (window.FX && FX.toast) FX.toast('✅ Covered. It goes on your "still to put back" list'); try { k.go('money') } catch (e) {} };
  }
  // 💼 commission that landed: deals received and commission entries
  function landed(D) {
    var L = [], P = D.plan || {}, M = D.money || {};
    (P.deals || []).forEach(function (x, i) { if (x.t !== 'deal') return; (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).forEach(function (q, j) { if (+q.amt > 0 && q.d) L.push({ key: 'd:' + (x.id || i) + ':' + j + ':' + q.d, v: +q.amt, d: q.d, n: x.proj || 'Commission' }) }) });
    (Array.isArray(M.bonus) ? M.bonus : []).forEach(function (b) { if (/comm|deal|bonus/i.test(b.n || 'commission') && +b.v > 0) L.push({ key: 'b:' + (b.id || (b.d + '|' + b.v)), v: +b.v, d: b.d, n: b.n || 'Commission' }) });
    return L;
  }
  function refill(D, amt) {
    var B = owed(D), left = amt, done = [];
    ['cush', 'card', 'sav', 'safe'].forEach(function (k) { B.forEach(function (x) { if (x.k !== k || !(x.left > 0) || left <= 0) return; var t = Math.min(left, x.left);
      if (k === 'card') { var d = ((D.port || {}).debts || []).filter(function (z) { return z.n === x.n })[0]; if (d) d.bal = Math.max(0, Math.round((+d.bal || 0) - t)) }
      else { var a = assets(D).filter(function (z) { return z.n === x.n })[0]; if (!a && k === 'cush') { a = { n: x.n || 'Cushion account', cat: 'bank', v: 0, r: 0, cush: 1 }; assets(D).push(a) } if (!a && k === 'safe') { a = { n: 'Personal safe (cash)', cat: 'bank', v: 0, r: 0, safe: 1 }; assets(D).push(a) } if (a) a.v = Math.round((+a.v || 0) + t) }
      x.left -= t; left -= t; done.push({ k: k, n: x.n, amt: t }) }) });
    D.money.putBack = B.filter(function (x) { return x.left > 0 });   // the rest waits for the next commission
    return { done: done, rest: left };
  }
  // once: savings but no cushion → split the savings 50/50
  function split(D) {
    var M = D.money = D.money || {}; if (M.cushSplit || pick(D, 'cush').length) return null;
    var S = pick(D, 'sav').sort(function (a, b) { return (+b.v || 0) - (+a.v || 0) })[0]; if (!S || !(+S.v > 0)) return null;
    var h = Math.floor((+S.v) / 2); S.v = Math.round(+S.v - h); var c = { n: 'Cushion account', cat: 'bank', v: h, r: +S.r || 0, cush: 1 }; assets(D).push(c);
    M.cushSplit = { at: new Date().toISOString().slice(0, 10), from: S.n, amt: h }; return { from: S, c: c, amt: h };
  }
  function pop(html) { var o = document.createElement('div'); o.className = 'ob-wel'; o.innerHTML = '<div style="text-align:left">' + html + '</div>'; document.body.appendChild(o); return o }
  function check(D, k) {
    try { if (!D || document.querySelector('.ob-wel')) return; var M = D.money = D.money || {}, SN = M.cuSeen = M.cuSeen || {}, first = !M.cuInit;
      var sp = split(D); if (sp) { try { k.save() } catch (e) {} if (window.FX && FX.toast) FX.toast('🛟 Half of ' + sp.from.n + ' (' + A(sp.amt) + ') is now your cushion account for dry months') }
      var L = landed(D).filter(function (x) { return !SN[x.key] }); if (first) { var wk = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10); L = L.filter(function (x) { if (String(x.d || '') < wk) { SN[x.key] = 1; return false } return true }); M.cuInit = 1; try { k.save() } catch (e) {} }   // start fresh: commission older than a week is history
      if (!L.length) return; var x = L[0]; SN[x.key] = 1;
      var R = refill(D, x.v), exp = 0, dbt = 0;
      try { var F = window.PLM ? PLM.free(D) : null; if (F) { exp = Math.min(R.rest, Math.max(0, F.exp - F.inc)); dbt = Math.min(R.rest - exp, Math.max(0, F.exp + F.debt - F.inc) - exp) } } catch (e) {}   // what regular income can't pay this month
      var big = x.v >= Math.max(10000, ((window.PLM && PLM.free(D).exp) || 0));
      var noCush = !pick(D, 'cush').length && !pick(D, 'sav').length && big;
      try { k.save() } catch (e) {}
      if (!R.done.length && !noCush) return;
      var o = pop('<h2 style="margin:0 0 4px">💼 ' + A(x.v) + ' landed</h2><p class="sub" style="margin:0 0 10px">' + esc(x.n) + '</p>' +
        (R.done.length ? '<div class="lbl">↩️ Put back first</div>' + R.done.map(function (z) { return '<div class="pt-row"><span>' + LAB[z.k] + ' <small class="sub">' + esc(z.n) + '</small></span><b>' + A(z.amt) + '</b></div>' }).join('') : '') +
        (exp ? '<div class="pt-row"><span>🧾 This month\'s costs</span><b>' + A(exp) + '</b></div>' : '') + (dbt ? '<div class="pt-row"><span>🏦 Debt payments</span><b>' + A(dbt) + '</b></div>' : '') +
        '<div class="pt-row"><span>📈 Left for your goals &amp; investments</span><b style="color:#3ce6d2">' + A(R.rest - exp - dbt) + '</b></div>' +
        (owed(D).length ? '<p class="sub" style="font-size:12.5px">Still to put back: ' + A(owed(D).reduce(function (t, z) { return t + z.left }, 0)) + '. Your next commission does it first.</p>' : '') +
        (noCush ? '<div style="margin-top:12px;padding:10px;border-radius:12px;background:rgba(243,196,72,.1)"><b>🛟 Start a cushion account?</b><p class="sub" style="font-size:12.5px;margin:4px 0 6px">It covers dry months so you don\'t touch your cards. How much goes in now?</p><input class="in" id="cuamt" inputmode="decimal" value="' + Math.round(Math.min(R.rest, Math.max(5000, ((window.PLM && PLM.free(D).out) || 0) * 3)) / 100) * 100 + '"></div>' : '') +
        '<button class="btn" data-cuok style="width:100%;margin-top:12px">' + (noCush ? '✅ Make my cushion account' : '👍 Got it') + '</button>' + (noCush ? '<button class="btn ghost sm" data-cuno style="width:100%;margin-top:6px">Not now</button>' : ''));
      o.querySelector('[data-cuok]').onclick = function () { if (noCush) { var v = Math.max(0, +String((o.querySelector('#cuamt') || {}).value || '').replace(/[^\d.]/g, '') || 0); if (v > 0) assets(D).push({ n: 'Cushion account', cat: 'bank', v: Math.round(v), r: 0, cush: 1 }); try { k.save() } catch (e) {} } o.remove(); try { k.go && k.go('money') } catch (e) {} };
      var no = o.querySelector('[data-cuno]'); if (no) no.onclick = function () { o.remove() };
    } catch (e) {}
  }
  window.CUSH = { plan: plan, card: card, bind: bind, check: check, refill: refill, split: split, kind: kind, cards: cards };
})();
