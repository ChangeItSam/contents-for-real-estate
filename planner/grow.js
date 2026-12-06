// Grow (Sam, 6 Dec 2026): the Planner as father, teacher and guru. Built one feature at a time, all reading the same data.
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function fmt(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  function td() { return new Date().toISOString().slice(0, 10) }
  function ym(d) { return (d || td()).slice(0, 7) }
  var CSS = '.gw-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0}.gw-parts div{border:1px solid rgba(243,220,151,.25);border-radius:12px;padding:8px;background:rgba(255,255,255,.04)}.gw-parts small{display:block;color:#9FB2CF;font:700 11.5px Montserrat,system-ui,sans-serif}.gw-parts b{display:block;color:#fff;font:900 15px Montserrat,system-ui,sans-serif}.gw-rule{border-left:3px solid #ffd23f;padding:6px 10px;margin:8px 0;color:#F3DC97;font:700 13px/1.45 Montserrat,system-ui,sans-serif;background:rgba(255,210,63,.06)}';
  function css() { if (!document.getElementById('gwcss')) { var s = document.createElement('style'); s.id = 'gwcss'; s.textContent = CSS; document.head.appendChild(s) } }

  // ---------- 1 · Money landed: split it now (commission received or payday) ----------
  var PARTS = [['prop', '🏠', 'Property'], ['oth', '📈', 'Shares, crypto, business'], ['sav', '🏦', 'Savings'], ['me', '🎓', 'Invest in me'], ['fam', '👨‍👩‍👧', 'Family'], ['liv', '🧾', 'Living costs']];
  var START = '2026-12-06';   // only money that lands from launch on asks to be split
  var DEF = { prop: 40, oth: 10, sav: 10, me: 10, fam: 10, liv: 20 };
  function split(D) { var f = D.port && D.port.set && D.port.set.fn && D.port.set.fn.sp; var o = {}; PARTS.forEach(function (p) { o[p[0]] = f && f[p[0]] != null ? +f[p[0]] : DEF[p[0]] }); return o }
  function income(D) { var S = (D.port && D.port.set) || {}, a = (+S.earned || 0) + (+S.otherin || 0); if (a) return a; return ((D.money && D.money.inc) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) }
  function queue(D) {
    var G = D.grow = D.grow || {}, done = G.split || {}, snz = G.snz || {}, q = [], today = td();
    ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t === 'deal' && x.rcv && x.rcv >= START && !done['c_' + x.id]) q.push({ id: 'c_' + x.id, src: 'comm', amt: +x.rcvAmt || +x.comm || 0, label: 'Commission received · ' + (x.proj || x.dev || 'deal'), at: x.rcv }) });
    var pd = +G.payday || 0, inc = income(D), k = 'p_' + ym();
    if (pd && inc && +today.slice(8, 10) >= pd && !done[k]) q.push({ id: k, src: 'pay', amt: inc, label: 'Payday · ' + new Date().toLocaleString('en-US', { month: 'long' }), at: today });
    return q.filter(function (x) { return x.amt > 0 && snz[x.id] !== today });
  }
  function splitCard(D, k) {
    var q = queue(D); if (!q.length) return null; css();
    var x = q[0], sp = split(D), G = D.grow;
    var h = '<div class="h2">💸 Money landed: split it now</div><p class="sub">' + esc(x.label) + (q.length > 1 ? ' · +' + (q.length - 1) + ' more waiting' : '') + '</p>' +
      '<label class="lbl" for="gwamt">Amount that landed (AED)</label><input class="in" id="gwamt" type="number" value="' + Math.round(x.amt) + '">' +
      '<div class="gw-parts" id="gwparts"></div>' +
      '<div class="gw-rule">🧓 House rule: never spend money that hasn\'t landed. This one has, so give every dirham a job before you spend any of it.</div>' +
      '<button class="btn full" id="gwok">✅ Done, I\'ve split it</button><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" style="flex:1" id="gwlt">Later today</button><button class="btn ghost sm" style="flex:1" id="gwno">Not this one</button></div>' +
      '<p class="sub" style="font-size:12px;margin-top:6px">Your split is set in 🔮 Future › My wealth funnel. The savings part is added to your savings log in Money.</p>';
    var c = k.card(h); c.id = 'hsplit';
    var amt = c.querySelector('#gwamt'), parts = c.querySelector('#gwparts');
    var draw = function () { var a = Math.max(0, +amt.value || 0); parts.innerHTML = PARTS.map(function (p) { return '<div><small>' + p[1] + ' ' + p[2] + ' · ' + sp[p[0]] + '%</small><b>AED ' + fmt(a * sp[p[0]] / 100) + '</b></div>' }).join('') };
    amt.oninput = draw; draw();
    c.querySelector('#gwok').onclick = function () {
      var a = Math.max(0, +amt.value || 0); if (!a) return; var pr = {}; PARTS.forEach(function (p) { pr[p[0]] = Math.round(a * sp[p[0]] / 100) });
      G.split = G.split || {}; G.split[x.id] = td(); G.log = G.log || []; G.log.push({ id: x.id, src: x.src, amt: a, parts: pr, at: td() }); if (G.log.length > 120) G.log.splice(0, G.log.length - 120);
      if (pr.sav && D.money) { D.money.saved = D.money.saved || []; D.money.saved.push({ m: ym(), amt: pr.sav }) }
      k.save(); if (window.FX && FX.win) FX.win('Every dirham has a job 💸', 'AED ' + fmt(a) + ' split'); k.go('home');
    };
    c.querySelector('#gwlt').onclick = function () { G.snz = G.snz || {}; G.snz[x.id] = td(); k.save(); c.remove() };
    c.querySelector('#gwno').onclick = function () { G.split = G.split || {}; G.split[x.id] = 'skip'; k.save(); k.go('home') };
    return c;
  }
  // payday setting, on Money
  function paydayCard(D, k) {
    css(); var G = D.grow = D.grow || {}, inc = income(D), last = (G.log || []).slice(-3).reverse();
    var c = k.card('<div class="h2">💸 My payday split</div><p class="sub">On payday, Home asks you to split your income the moment it lands. Commissions ask too, as soon as you mark them received.</p>' +
      '<div class="grid2"><div><label class="lbl" for="gwpd">Payday (day of the month)</label><input class="in" id="gwpd" type="number" min="1" max="31" value="' + (G.payday || '') + '" placeholder="e.g. 28"></div><div><label class="lbl">Monthly income</label><div class="stat" style="padding:10px"><b>AED ' + fmt(inc) + '</b><small>from Money / Portfolio</small></div></div></div>' +
      (last.length ? '<div class="lbl" style="margin-top:10px">Last splits</div>' + last.map(function (l) { return '<div class="pt-row"><span>' + esc(l.at) + ' · ' + (l.src === 'comm' ? 'Commission' : 'Payday') + '</span><b>AED ' + fmt(l.amt) + '</b></div>' }).join('') : ''));
    c.id = 'gwpay';
    c.querySelector('#gwpd').onchange = function () { var v = Math.round(+this.value || 0); G.payday = v >= 1 && v <= 31 ? v : 0; k.save() };
    return c;
  }

  window.GROW = { splitCard: splitCard, paydayCard: paydayCard, queue: queue };
})();
