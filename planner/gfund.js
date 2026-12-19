/* GFUND — the money behind a goal (Sam, 14 Dec 2026).
   Each money goal gets its OWN account (e.g. "Kids education fund") and the sources that fill it, each with a share:
   💼 commission & extra income, 💵 salary, 🐷 a savings account, 📈 an investment account.
   · Money lands from a source (commission/extra income entry, salary SMS) → pop-up: "Put AED 4,200 to Kids education?" (you confirm).
   · Savings / investment sources → a monthly transfer pop-up on the day you pick.
   The suggested amount keeps the goal on track: amount left ÷ months left × that source's share. Moving money takes it
   out of the account it sits in and adds it to the goal's account, so net worth stays the same and the goal's progress is its account. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function td() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function A(n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en-US') }
  function num(v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 }
  var SRC = { comm: ['💼', 'Commission & extra income'], sal: ['💵', 'Salary'], save: ['🐷', 'A savings account'], inv: ['📈', 'An investment account'] };
  function assets(D) { D.port = D.port || {}; return D.port.assets = D.port.assets || [] }
  function banks(D) { return assets(D).filter(function (a) { return a.cat === 'bank' && !a.gfund }) }
  function invs(D) { return assets(D).filter(function (a) { return /^(inv|shares|crypto|gold|bank)$/.test(a.cat || '') && !a.gfund }) }
  function gid(D, g) { return g === D.goal ? 'main' : g.id }
  function acct(D, g) { var id = gid(D, g); return assets(D).filter(function (a) { return a.gfund === id })[0] || null }
  function goals(D) { return (D.goals || []).concat(D.goal && String(D.goal.text || '').trim() ? [D.goal] : []).filter(function (g) { return g && g.fund && !g.done }) }
  function monthsLeft(g) { return window.PLM ? PLM.months(g) : 12 }   // one count everywhere (audit M3)
  function left(D, g) { var a = acct(D, g); return Math.max(0, (+g.amt || 0) - (a ? +a.v || 0 : 0)) }
  function monthly(D, g) { return left(D, g) / monthsLeft(g) }
  function thisMonth(g, k) { var ms = td().slice(0, 7); return ((g.fund.log || []).filter(function (l) { return l.k === k && String(l.d).slice(0, 7) === ms })).reduce(function (t, l) { return t + (+l.v || 0) }, 0) }
  function suggest(D, g, s, income) { var want = monthly(D, g) * (+s.share || 0) / 100 - thisMonth(g, s.k); if (income) want = Math.min(want, income * 0.5); return Math.max(0, Math.round(Math.min(want, left(D, g)) / 50) * 50) }
  function due(g) { var b = String(g.by || ''); return /^\d{4}-\d{2}$/.test(b) ? new Date(+b.slice(0, 4), +b.slice(5, 7) - 1, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' }) : b }
  function sheet(html) { var o = document.createElement('div'); o.className = 'ob-wel'; o.innerHTML = '<div style="text-align:left">' + html + '</div>'; document.body.appendChild(o); return o }

  // 💰 set up (or change) how a goal is funded
  function setup(D, k, g, cb) {
    var F = g.fund || {}, a0 = acct(D, g), pm = ((g.pm && g.pm.params) || []).map(function (p) { return p.n });
    var on = { comm: F.src ? F.src.some(function (s) { return s.k === 'comm' }) : pm.some(function (n) { return /commission|extra income/i.test(n) }) || g.type === 'pro',
      sal: F.src ? F.src.some(function (s) { return s.k === 'sal' }) : false,
      save: F.src ? F.src.some(function (s) { return s.k === 'save' }) : pm.some(function (n) { return /saved|save/i.test(n) }) || g.type !== 'pro',
      inv: F.src ? F.src.some(function (s) { return s.k === 'inv' }) : pm.some(function (n) { return /invest/i.test(n) }) };
    var got = function (key, f) { var s = (F.src || []).filter(function (x) { return x.k === key })[0]; return s ? s[f] : '' };
    var nm0 = (a0 && a0.n) || (String(g.text || 'My goal').replace(/^(save|saving|earn|reach|buy|get)\s+(aed\s*[\d,]+\s*)?(for\s+)?(my\s+)?/i, '').replace(/\s+by\s+.*$/i, '').slice(0, 28).trim().replace(/^./, function (c) { return c.toUpperCase() }) + ' fund');
    var bopt = function (sel, list) { return list.map(function (a) { return '<option value="' + esc(a.n) + '"' + (a.n === sel ? ' selected' : '') + '>' + esc(a.n) + ' · ' + A(a.v) + '</option>' }).join('') + '<option value="__new">➕ Create a new account…</option>' };
    var o = sheet('<h2 style="text-align:center">💰 How will this goal be funded?</h2><p class="sub notranslate" style="text-align:center">🎯 ' + esc(g.text) + (g.amt ? ' · ' + A(g.amt) : '') + (g.by ? ' · by ' + esc(due(g)) : '') + '</p>' +
      '<label class="lbl" for="gfa">The goal\'s own account</label><input class="in" id="gfa" maxlength="40" value="' + esc(nm0) + '"><p class="sub" style="font-size:12px;margin:2px 0 0">' + (a0 ? 'Already ' + A(a0.v) + ' in it.' : 'I\'ll open it in Portfolio › What I own with AED 0. Money you set aside moves into it, so it isn\'t spent by mistake.') + '</p>' +
      '<label class="lbl" for="gfs0" style="margin-top:12px">Already set aside for it (optional)</label><div class="gq-n" style="display:flex;gap:8px;align-items:center"><input class="in" id="gfs0" inputmode="decimal" placeholder="0" style="flex:1"><select class="sel" id="gfsf" style="flex:1"><option value="">from…</option>' + banks(D).map(function (a) { return '<option value="' + esc(a.n) + '">' + esc(a.n) + '</option>' }).join('') + '</select></div>' +
      '<div class="lbl" style="margin-top:14px">Where the money comes from</div><p class="sub" style="font-size:12px;margin:0">Tick each source and give it a share. The shares add up to 100%.</p>' +
      Object.keys(SRC).map(function (key) { return '<div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)"><label style="display:flex;gap:10px;align-items:center;font-weight:800"><input type="checkbox" data-gk="' + key + '"' + (on[key] ? ' checked' : '') + ' style="width:22px;height:22px">' + SRC[key][0] + ' ' + SRC[key][1] + '<span style="flex:1"></span><input class="in" data-gp="' + key + '" inputmode="numeric" value="' + esc(got(key, 'share') || '') + '" style="width:74px;margin:0;text-align:right" aria-label="Share"><b>%</b></label>' +
        (key === 'save' || key === 'inv' ? '<div data-gx="' + key + '" style="display:grid;grid-template-columns:1fr 110px;gap:6px;margin-top:6px"><select class="sel" data-ga="' + key + '" style="margin:0">' + bopt(got(key, 'a'), key === 'save' ? banks(D) : invs(D)) + '</select><select class="sel" data-gd="' + key + '" style="margin:0" aria-label="Transfer day">' + [1, 5, 10, 15, 20, 25, 28].map(function (d) { return '<option value="' + d + '"' + (+(got(key, 'day') || 1) === d ? ' selected' : '') + '>📅 ' + d + (d === 1 ? 'st' : 'th') + '</option>' }).join('') + '</select><input class="in" data-gn="' + key + '" placeholder="Name the new account" style="display:none;grid-column:1/3;margin:0"></div>' : key === 'sal' ? '<div data-gx="sal" style="margin-top:6px"><select class="sel" data-gd="sal" style="margin:0" aria-label="Salary day">' + [1, 5, 10, 15, 20, 25, 28].map(function (d) { return '<option value="' + d + '"' + (+(got('sal', 'day') || 28) === d ? ' selected' : '') + '>Salary usually lands on the ' + d + (d === 1 ? 'st' : 'th') + '</option>' }).join('') + '</select></div>' : '') + '</div>' }).join('') +
      '<div id="gfsum" class="ob-tip" style="margin-top:12px"></div><button class="btn full" id="gfok" style="margin-top:12px">✅ Save how it\'s funded</button><div style="text-align:center;margin-top:8px"><a href="#" id="gfx" class="sub" style="color:#9FB2CF">Later</a></div><div class="sub" id="gfm" style="color:#ff9b9b;text-align:center"></div>');
    var q = function (s) { return o.querySelector(s) };
    var shares = function () { var ks = Object.keys(SRC).filter(function (key) { return q('[data-gk="' + key + '"]').checked }), set = ks.filter(function (key) { return num(q('[data-gp="' + key + '"]').value) }), sum = set.reduce(function (t, key) { return t + num(q('[data-gp="' + key + '"]').value) }, 0), out = {};
      ks.forEach(function (key) { out[key] = num(q('[data-gp="' + key + '"]').value) }); var rest = ks.filter(function (key) { return !out[key] }); if (rest.length) rest.forEach(function (key) { out[key] = Math.max(0, Math.round((100 - sum) / rest.length)) }); return out };
    var sum = function () { var S = shares(), ks = Object.keys(S), tot = ks.reduce(function (t, key) { return t + S[key] }, 0), pre = num(q('#gfs0').value), lf = Math.max(0, (+g.amt || 0) - ((a0 && +a0.v) || 0) - pre), mo = monthsLeft(g), m = lf / mo;
      q('#gfsum').innerHTML = (g.amt ? '📐 ' + A(lf) + ' still to set aside over ' + mo + ' months = <b>' + A(m) + ' a month</b>' : 'Set a target amount on the goal to see the monthly figure.') + (ks.length ? '<br>' + ks.map(function (key) { return SRC[key][0] + ' ' + S[key] + '%' + (g.amt ? ' = ' + A(m * S[key] / 100) + '/mo' : '') }).join(' · ') : '') + (ks.length && tot !== 100 ? '<br><span style="color:#ff9b9b">Shares add up to ' + tot + '%, not 100%.</span>' : '');
      Object.keys(SRC).forEach(function (key) { var x = q('[data-gx="' + key + '"]'); if (x) x.style.display = q('[data-gk="' + key + '"]').checked ? 'grid' : 'none' }) };
    o.addEventListener('input', sum); o.addEventListener('change', function (e) { var t = e.target; if (t.hasAttribute('data-ga')) { var kk = t.getAttribute('data-ga'); q('[data-gn="' + kk + '"]').style.display = t.value === '__new' ? '' : 'none' } sum() }); sum();
    q('#gfx').onclick = function (e) { e.preventDefault(); o.remove(); cb && cb() };
    q('#gfok').onclick = function () { var S = shares(), ks = Object.keys(S), tot = ks.reduce(function (t, key) { return t + S[key] }, 0); if (!ks.length) { q('#gfm').textContent = 'Tick at least one source.'; return } if (tot !== 100) { q('#gfm').textContent = 'Make the shares add up to 100%.'; return }
      var nm = q('#gfa').value.trim() || nm0, a = acct(D, g); if (!a) { a = { n: nm, cat: 'bank', v: 0, gfund: gid(D, g), at: td() }; assets(D).push(a) } else a.n = nm;
      var src = ks.map(function (key) { var s = { k: key, share: S[key] }, sa = q('[data-ga="' + key + '"]'), sd = q('[data-gd="' + key + '"]');
        if (sa) { if (sa.value === '__new') { var nn = (q('[data-gn="' + key + '"]').value || '').trim() || (key === 'save' ? 'Savings account' : 'Investment account'); assets(D).push({ n: nn, cat: key === 'save' ? 'bank' : 'inv', v: 0, at: td() }); s.a = nn } else s.a = sa.value }
        if (sd) s.day = +sd.value; return s });
      var pre = num(q('#gfs0').value), from = q('#gfsf').value; g.fund = { src: src, at: F.at || td(), log: F.log || [] };
      if (pre) { var B = banks(D).filter(function (x) { return x.n === from })[0]; if (B) B.v = Math.round(((+B.v || 0) - pre) * 100) / 100; a.v = Math.round(((+a.v || 0) + pre) * 100) / 100; g.fund.log.push({ d: td(), v: pre, k: 'start', f: from || '' }) }
      if ((g.unit || 'AED') === 'AED') g.src = 'fund';   // progress = the goal's own account
      if (k.save) k.save(); o.remove(); if (window.FX && FX.win) FX.win('Funding set 💰', ks.map(function (key) { return SRC[key][0] + ' ' + S[key] + '%' }).join(' · ')); cb && cb() };
  }
  // the goal card line: which sources fund it, and what's in its account
  function line(D, g) { if (!g.fund || !g.fund.src) return (g.unit || 'AED') === 'AED' && +g.amt > 0 && !g.port ? '<button class="btn ghost sm full" data-gfe="' + esc(gid(D, g)) + '" style="margin-top:8px">💰 Set how this goal is funded (its own account + sources)</button>' : ''; var a = acct(D, g);
    return '<div class="fp-box" style="margin-top:8px"><div class="fp-h">💰 Funded by <small>' + (a ? esc(a.n) + ': ' + A(a.v) + (g.amt ? ' of ' + A(g.amt) : '') : '') + '</small></div><div class="sub" style="font-size:12.5px;line-height:1.6">' + g.fund.src.map(function (s) { return SRC[s.k][0] + ' ' + esc(s.a || SRC[s.k][1]) + ' · ' + s.share + '%' + (s.day ? ' · on the ' + s.day + (s.day === 1 ? 'st' : 'th') : '') }).join('<br>') + (g.amt ? '<br>📐 ' + A(monthly(D, g)) + ' a month keeps it on track' : '') + '</div><button class="btn ghost sm full" data-gfe="' + esc(gid(D, g)) + '" style="margin-top:6px">✏️ Change how it\'s funded</button></div>' }

  // the pop-up: move money into a goal's account
  function ask(D, k, items, done) {
    var it = items.shift(); if (!it) { done && done(); return } var g = it.g, s = it.s, fa = acct(D, g); if (!fa) return ask(D, k, items, done);
    var from = it.from || (s.a ? assets(D).filter(function (a) { return a.n === s.a })[0] : null) || banks(D).slice().sort(function (a, b) { return (+b.v || 0) - (+a.v || 0) })[0];
    var avail = from ? +from.v || 0 : Infinity, low = from && avail < it.v; if (low) it.v = Math.max(0, Math.floor(avail / 50) * 50);
    if (low && it.v <= 0 && it.title.indexOf('Monthly') === 0) { setTimeout(function () { ask(D, k, items, done) }, 0); if (window.toast) try { toast('🐷 ' + from.n + ' is empty, so nothing moved to ' + fa.n + ' this month. Top it up first.') } catch (e) {} return }
    var o = sheet('<div style="text-align:center;font-size:44px">' + SRC[s.k][0] + '</div><h2 style="text-align:center">' + esc(it.title) + '</h2>' +
      '<p class="sub" style="text-align:center">Put some towards <b class="notranslate">🎯 ' + esc(g.text) + '</b>' + (g.by ? ', due ' + esc(due(g)) : '') + '? You chose ' + esc(SRC[s.k][1].toLowerCase()) + ' to fund ' + s.share + '% of it.</p>' +
      '<label class="lbl" for="gfv">Amount to move</label><input class="in" id="gfv" inputmode="decimal" value="' + it.v + '" style="font-size:20px;font-weight:800"><p class="sub" style="font-size:12.5px;margin:4px 0 0">From <b>' + esc(from ? from.n : 'cash') + '</b> to <b>' + esc(fa.n) + '</b> (' + A(fa.v) + (g.amt ? ' of ' + A(g.amt) : '') + ')</p>' +
      (low ? '<p class="sub" style="font-size:12px;color:#ff9b9b">' + esc(from.n) + ' only has ' + A(avail) + ', so I suggested less.</p>' : '') + '<button class="btn full" id="gfy" style="margin-top:12px">✅ Move it</button><button class="btn ghost full sm" id="gfn" style="margin-top:6px">Skip this time</button>');
    var fin = function (v) { if (v > 0) { if (from) from.v = Math.round(((+from.v || 0) - v) * 100) / 100; fa.v = Math.round(((+fa.v || 0) + v) * 100) / 100; (g.fund.log = g.fund.log || []).push({ d: td(), v: v, k: s.k, f: from ? from.n : '' }); if (g.fund.log.length > 500) g.fund.log.splice(0, g.fund.log.length - 500) } if (k.save) k.save(); o.remove(); if (v > 0 && window.FX && FX.win) FX.win(A(v) + ' set aside 💰', fa.n + ': ' + A(fa.v) + (g.amt ? ' of ' + A(g.amt) : '')); setTimeout(function () { ask(D, k, items, done) }, 500) };
    o.querySelector('#gfy').onclick = function () { fin(num(o.querySelector('#gfv').value)) };
    o.querySelector('#gfn').onclick = function () { fin(0) };
  }
  // what's due now: new money in from a source, or a monthly transfer day that has come
  function check(D, k) {
    try { if (document.querySelector('.ob-wel') || document.querySelector('.mtr-esc')) return; var G = goals(D); if (!G.length) return;
      var SN = D.gfseen = D.gfseen || {}, items = [], M = D.money || {}, today = td(), ms = today.slice(0, 7), dnum = +today.slice(8, 10);
      // 💼 commission & extra income entries, 💵 salary from bank SMS
      var ins = (Array.isArray(M.bonus) ? M.bonus : []).map(function (b) { return { key: 'b:' + (b.id || (b.d + '|' + b.v + '|' + b.n)), k: 'comm', v: +b.v || 0, d: b.d, n: b.n || 'Commission / extra income' } })
        .concat((M.inlog || []).filter(function (l) { return l.w === 'salary' }).map(function (l) { return { key: 's:' + l.d + '|' + l.v, k: 'sal', v: +l.v || 0, d: l.d, n: 'Salary' } }));
      ins.forEach(function (x) { if (SN[x.key]) return; G.forEach(function (g) { if (String(x.d || '') < String(g.fund.at || '')) return; var s = g.fund.src.filter(function (y) { return y.k === x.k })[0]; if (!s) return; var v = suggest(D, g, s, x.v); if (v > 0) items.push({ g: g, s: s, v: v, title: A(x.v) + ' landed' + (x.n ? ': ' + x.n : '') }) }); SN[x.key] = 1 });
      // 🐷 savings / 📈 investments / 💵 salary without an SMS: the monthly transfer day
      G.forEach(function (g) { g.fund.src.forEach(function (s) { if (!(s.k === 'save' || s.k === 'inv' || s.k === 'sal') || !s.day) return; var key = 'm:' + gid(D, g) + ':' + s.k + ':' + ms; if (SN[key] || dnum < s.day) return; if (thisMonth(g, s.k) > 0) { SN[key] = 1; return }
        var v = suggest(D, g, s, 0); SN[key] = 1; if (v > 0) items.push({ g: g, s: s, v: v, title: 'Monthly transfer for your goal' }) }) });
      var keys = Object.keys(SN); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(function (x) { delete SN[x] });
      if (items.length) { if (k.save) k.save(); ask(D, k, items) } } catch (e) {}
  }
  // 🏦 one place: my savings accounts and each money goal's own account, to move money into goals (Sam, 19 Dec 2026)
  function hub(D, k) {
    var G = (D.goal && String(D.goal.text || '').trim() && !D.goal.done ? [D.goal] : []).concat((D.goals || []).filter(function (g) { return !g.done && !g.health && !g.fam })).filter(function (g) { return (g.unit || 'AED') === 'AED' && +g.amt > 0 && !(window.GQ && GQ.kind && GQ.kind(g) === 'earn' && !g.fund) });   // commission goals are earned, not set aside
    var B = banks(D), tb = B.reduce(function (t, a) { return t + (+a.v || 0) }, 0), tg = assets(D).filter(function (a) { return a.gfund }).reduce(function (t, a) { return t + (+a.v || 0) }, 0);
    var o = sheet('<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🏦 Money for my goals</h2><button class="btn ghost sm" data-hx>✕</button></div>' +
      '<div class="grid2" style="margin:10px 0"><div class="stat" style="text-align:center;padding:10px"><b style="color:#3ce6d2;font-size:18px">' + A(tb) + '</b><small style="display:block;font-size:11px">in my savings accounts</small></div><div class="stat" style="text-align:center;padding:10px"><b style="color:#ffd23f;font-size:18px">' + A(tg) + '</b><small style="display:block;font-size:11px">set aside for goals</small></div></div>' +
      (tb > 0 && window.PLM ? '<p class="sub" style="font-size:12px;margin:0 0 8px">📉 Cash loses about ' + PLM.infl(D) + '% a year to rising prices: in 5 years your ' + A(tb) + ' buys what ' + A(PLM.real(tb, 5, D)) + ' buys today.</p>' : '') + '<div class="lbl">🐷 My savings accounts</div>' + (B.length ? B.map(function (a) { return '<div class="pt-row"><span>' + esc(a.n) + '</span><b>' + A(a.v) + '</b></div>' }).join('') : '<p class="sub" style="font-size:12.5px">No bank or savings account yet. Add one in Portfolio › I own.</p>') +
      '<div class="lbl" style="margin-top:12px">🎯 My goals and their accounts</div>' + (G.length ? G.map(function (g, i) { var ac = acct(D, g), v = ac ? +ac.v || 0 : 0, pc = Math.min(100, Math.round(v / g.amt * 100));
        return '<div style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08)"><div style="display:flex;justify-content:space-between;gap:8px"><b class="notranslate" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(g.text) + '</b><b style="color:#ffd23f;white-space:nowrap">' + pc + '%</b></div><small class="sub">' + (ac ? '🏦 ' + esc(ac.n) + ': ' + A(v) + ' of ' + A(g.amt) : 'No account yet · target ' + A(g.amt)) + (g.fund ? ' · ' + A(monthly(D, g)) + ' a month' : '') + '</small><div style="height:6px;border-radius:4px;background:rgba(255,255,255,.08);margin:5px 0"><i style="display:block;height:100%;width:' + pc + '%;background:#ffd23f;border-radius:4px"></i></div><button class="btn ' + (ac ? 'ghost ' : '') + 'sm full" data-hg="' + i + '">' + (ac ? '💰 Move money / change sources' : '💰 Open its account and fund it') + '</button></div>' }).join('') : '<p class="sub" style="font-size:12.5px">No money goals yet.</p>') +
      '<p class="sub" style="font-size:11.5px;margin-top:8px">Moving money takes it out of a savings account and into the goal\'s account, so your net worth stays the same.</p>');
    o.querySelector('[data-hx]').onclick = function () { o.remove() };
    [].forEach.call(o.querySelectorAll('[data-hg]'), function (b) { b.onclick = function () { var g = G[+b.getAttribute('data-hg')]; o.remove(); setup(D, k, g, function () { try { k.save() } catch (e) {} hub(D, k) }) } });
    return o }
  window.GFUND = { hub: hub, setup: setup, line: line, check: check, acct: acct, monthly: monthly };
})();
