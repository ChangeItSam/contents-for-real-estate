// Grow (Sam, 6 Dec 2026): the Planner as father, teacher and guru. Built one feature at a time, all reading the same data.
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function fmt(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  function td() { return new Date().toISOString().slice(0, 10) }
  function ym(d) { return (d || td()).slice(0, 7) }
  var CSS = '.gw-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0}.gw-parts div{border:1px solid rgba(243,220,151,.25);border-radius:12px;padding:8px;background:rgba(255,255,255,.04)}.gw-parts small{display:block;color:#9FB2CF;font:700 11.5px Montserrat,system-ui,sans-serif}.gw-parts b{display:block;color:#fff;font:900 15px Montserrat,system-ui,sans-serif}.gw-rule{border-left:3px solid #ffd23f;padding:6px 10px;margin:8px 0;color:#F3DC97;font:700 13px/1.45 Montserrat,system-ui,sans-serif;background:rgba(255,210,63,.06)}';
  function css() { if (!document.getElementById('gwcss')) { var s = document.createElement('style'); s.id = 'gwcss'; s.textContent = CSS; document.head.appendChild(s) } }

  // ---------- 1 · Money landed: split it now (commission received or payday) ----------
  var PARTS = [['prop', '🏠', 'Property'], ['oth', '📈', 'Shares, crypto, business'], ['sav', '🏦', 'Savings (rainy-day fund)'], ['me', '🎓', 'Invest in me'], ['fam', '👨‍👩‍👧', 'Family'], ['liv', '🧾', 'Living costs'], ['fun', '🎁', 'Personal / treats']];
  var START = '2026-12-06';   // only money that lands from launch on asks to be split
  var DEF = { prop: 40, oth: 10, sav: 10, me: 10, fam: 10, liv: 20, fun: 0 };
  function split(D) { var f = D.port && D.port.set && D.port.set.fn && D.port.set.fn.sp; var o = {}; PARTS.forEach(function (p) { o[p[0]] = f && f[p[0]] != null ? +f[p[0]] : DEF[p[0]] }); return o }
  function income(D) { var S = (D.port && D.port.set) || {}, a = (+S.earned || 0) + (+S.otherin || 0); if (a) return a; return ((D.money && D.money.inc) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) }
  function queue(D) {
    var G = D.grow = D.grow || {}, done = G.split || {}, snz = G.snz || {}, q = [], today = td();
    ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t !== 'deal') return; var P = x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : []); P.forEach(function (pt, i) { var id = 'c_' + x.id + (x.parts && i ? '_' + i : ''); if (pt.d >= START && !done[id]) q.push({ id: id, src: 'comm', amt: +pt.amt || 0, label: (x.rcv && i === P.length - 1 && P.length > 1 ? 'Last part of commission · ' : P.length > 1 || !x.rcv ? 'Part of commission · ' : 'Commission received · ') + (x.proj || x.dev || 'deal'), at: pt.d }) }) });
    ((D.money && D.money.bonus) || []).forEach(function (x) { var d = String(x.d || '').slice(0, 10), id = 'b_' + x.id; if (d >= START && d <= today && !done[id]) q.push({ id: id, src: 'bonus', amt: +x.v || 0, label: '🎁 ' + (x.n || 'Extra income'), at: d }) });
    // 💸 money in from a bank message: each credit asks to be split on its own (Sam, 29 Dec 2026)
    ((D.money && D.money.inlog) || []).forEach(function (l, n) { var d = String(l.d || '').slice(0, 10); if (d < START || d > today || /revers|refund/i.test(l.w || '') || !(+l.v > 0)) return; var id = 'i_' + d + '_' + Math.round(+l.v * 100) + '_' + String(l.n || '').slice(0, 12); if (done[id]) return; q.push({ id: id, src: 'in', amt: +l.v, label: '🏦 Received' + (l.n ? ' from ' + l.n : '') + ' · ' + d + ' (bank message)', at: d }) });
    // a fixed salary counts by itself on payday only when the member switches that on (Sam, 29 Dec 2026)
    var pd = +G.payday || 0, inc = income(D), k = 'p_' + ym();
    if (G.payAuto && pd && inc && +today.slice(8, 10) >= pd && !done[k]) q.push({ id: k, src: 'pay', amt: inc, label: 'Payday · ' + new Date().toLocaleString('en-US', { month: 'long' }) + ' · fixed salary', at: today });
    return q.filter(function (x) { return x.amt > 0 && snz[x.id] !== today });
  }
  // goals that take a share when money lands (Sam, 10 Dec 2026): things to buy and any goal set to 'money I give it'
  function fundGoals(D) {
    var L = (D.goal && String(D.goal.text || '').trim() && !D.goal.done ? [Object.assign({ __main: 1 }, { ref: D.goal, id: 'main' })] : []).concat((D.goals || []).filter(function (g) { return !g.done && String(g.text || '').trim() }).map(function (g) { return { ref: g, id: g.id } }));
    return L.filter(function (x) { var g = x.ref; try { return window.GPLAN && GPLAN.src(g) === 'alloc' && +g.amt > 0 } catch (e) { return false } }).map(function (x) {
      var g = x.ref, have = (g.alloc || []).reduce(function (t, a) { return t + (+a.amt || 0) }, 0), left = Math.max(0, +g.amt - have), b = String(g.by || g.year || ''), d = b.length === 4 ? new Date(+b, 11, 31) : new Date(b + '-28'), n = new Date();
      var mo = isNaN(d) ? 12 : Math.max(1, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth() + 1);
      return { id: x.id, g: g, left: left, need: left / mo } }).filter(function (x) { return x.left > 0 });
  }
  function splitCard(D, k) {
    var q = queue(D); if (!q.length) return null; css();
    var x = q[0], sp = split(D), G = D.grow, first = !G.spSaved && !(G.log || []).length;
    // bills first (Sam, 12 Dec 2026): this month's living costs and debt repayments are covered before anything goes to savings, investments or goals
    var ymN = ym(), commit = expenses(D) + ((D.port && D.port.debts) || []).reduce(function (t, d) { return t + (+d.pay || 0) }, 0),
      covered = (G.log || []).filter(function (l) { return String(l.at || '').slice(0, 7) === ymN }).reduce(function (t, l) { return t + (+l.bills || 0) }, 0), needLeft = Math.max(0, Math.round(commit - covered));
    // the benefits, the first 3 times a member meets this; from the 3rd time a "Don't show again" (Sam, 10 Dec 2026)
    G.tipSeen = G.tipSeen || []; if (!G.tipOff && G.tipSeen.indexOf(x.id) < 0) G.tipSeen.push(x.id);
    var tipN = G.tipSeen.length, tip = !G.tipOff;
    var h = '<div class="h2">💸 Money landed: ' + (first ? 'where should it go?' : 'split it now') + '</div><p class="sub">' + esc(x.label) + (q.length > 1 ? ' · +' + (q.length - 1) + ' more waiting' : '') + '</p>' +
      (tip ? '<div class="gw-rule" id="gwtip" style="border-color:rgba(60,230,210,.4)"><b style="color:#3ce6d2">Why split it the moment it lands?</b><br>✅ Your bills and debt repayments are covered first, then your goals and property deposit fill before the month eats the money.<br>✅ You decide once, in %, and every payday or commission follows the same plan.<br>✅ You see exactly where every dirham went, so saving stops being luck.' +
        (tipN >= 3 ? '<br><button class="btn ghost sm" id="gwtipx" style="margin-top:6px">Don\'t show again</button>' : '') + '</div>' : '') +
      '<label class="lbl" for="gwamt">Amount that landed (AED)</label><input class="in" id="gwamt" type="number" value="' + Math.round(x.amt) + '">' +
      '<div id="gwbill" class="gw-rule" style="margin-top:8px"></div><div id="gwgoals"></div>' +
      '<div class="lbl" style="margin-top:10px">' + (G.spSaved ? '📌 Your saved split (change any % for this time)' : '📊 How much of the rest goes where? (in %)') + '</div>' +
      '<div class="gw-parts" id="gwparts"></div><p class="sub" id="gwtot" style="font-size:12px;margin:-4px 0 6px"></p>' +
      '<label class="row" style="gap:8px;font-size:13px;margin:4px 0 8px"><input type="checkbox" id="gwkeep"' + (first || !G.spSaved ? ' checked' : '') + '> 💾 Use these % for all my future income' + (G.spSaved ? ' (update my saved split)' : '') + '</label>' +
      '<div class="gw-rule">🧓 House rule: never spend money that hasn\'t landed. This one has, so give every dirham a job before you spend any of it.</div>' +
      '<button class="btn full" id="gwok">✅ Done, I\'ve split it</button><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" style="flex:1" id="gwlt">Later today</button><button class="btn ghost sm" style="flex:1" id="gwno">Not this one</button></div>' +
      '<p class="sub" style="font-size:12px;margin-top:6px">Your split is set in 🔮 Future › My wealth funnel. The savings part is added to your savings log in Money.</p>';
    var c = k.card(h); c.id = 'hsplit';
    var amt = c.querySelector('#gwamt'), parts = c.querySelector('#gwparts');
    var FG = fundGoals(D), gbox = c.querySelector('#gwgoals'), GA = {};
    var gsum = function () { return FG.reduce(function (t, x) { return t + (+GA[x.id] || 0) }, 0) };
    var after = function () { return Math.max(0, (+amt.value || 0) - Math.min(Math.max(0, +amt.value || 0), needLeft)) };
    var autoG = function () { var a = after(), need = FG.reduce(function (t, x) { return t + x.need }, 0), pot = Math.min(a * 0.3, need); FG.forEach(function (x) { GA[x.id] = Math.round(Math.min(x.left, need ? pot * x.need / need : 0)) }) };
    var savedG = function () { var a = after(), P = G.gpct || {}; FG.forEach(function (x) { GA[x.id] = P[x.id] != null ? Math.round(Math.min(x.left, a * P[x.id] / 100)) : 0 }) };
    var drawG = function () { if (!FG.length) { gbox.innerHTML = ''; return }
      gbox.innerHTML = '<div class="lbl" style="margin-top:10px">🎯 Give some to my goals?</div><p class="sub" style="font-size:12px">Only money you give a goal here counts toward it. Auto-split shares up to 30% by what each goal still needs each month.</p>' +
        FG.map(function (x) { return '<div class="row" style="gap:8px;align-items:center;margin-top:6px"><span style="flex:1;font-size:13px"><b>' + esc(x.g.text) + '</b><br><small style="color:#9FB2CF">AED ' + fmt(x.left) + ' still to go · ~AED ' + fmt(x.need) + '/month</small></span><input class="in" type="number" data-gg="' + esc(x.id) + '" value="' + (GA[x.id] || '') + '" placeholder="0" style="width:110px;flex:none"></div>' }).join('') +
        '<div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" style="flex:1" id="gwauto">✨ Auto-split</button><button class="btn ghost sm" style="flex:1" id="gwzero">None this time</button></div>';
      [].forEach.call(gbox.querySelectorAll('[data-gg]'), function (i) { i.oninput = function () { GA[i.getAttribute('data-gg')] = Math.max(0, +i.value || 0); draw() } });
      gbox.querySelector('#gwauto').onclick = function () { autoG(); drawG(); draw() }; gbox.querySelector('#gwzero').onclick = function () { GA = {}; drawG(); draw() } };
    var tot = function () { return PARTS.reduce(function (t, p) { return t + (+sp[p[0]] || 0) }, 0) };
    var draw = function () { var a0 = Math.max(0, +amt.value || 0), bl = Math.min(a0, needLeft), af = a0 - bl, a = Math.max(0, af - Math.min(af, gsum())), bb = c.querySelector('#gwbill');
      if (bb) { bb.style.borderColor = a0 < needLeft ? 'rgba(255,93,122,.6)' : 'rgba(60,230,210,.4)'; bb.innerHTML = needLeft > 0 ? '🧾 <b>Bills & commitments first: AED ' + fmt(bl) + '</b><br><small>This month you still need AED ' + fmt(needLeft) + ' for living costs and debt repayments (AED ' + fmt(commit) + ' a month' + (covered ? ', AED ' + fmt(covered) + ' already covered' : '') + ').</small>' + (a0 < needLeft ? '<br><b style="color:#ff5d7a">⚠️ − AED ' + fmt(needLeft - a0) + ' short. This money all goes to your bills: nothing to savings, investments or goals from it.</b>' : '<br><b style="color:#3ce6d2">✅ Bills covered. AED ' + fmt(af) + ' left to split below.</b>') : '✅ <b>This month\'s bills are already covered.</b> All of it can be split below.' }
      if (!parts.querySelector('[data-sp]')) { parts.innerHTML = (FG.length ? '<div style="grid-column:1/-1" id="gwgs"></div>' : '') + PARTS.map(function (p) { return '<div><small>' + p[1] + ' ' + p[2] + '</small><div class="row" style="gap:4px;align-items:center"><input class="in" type="number" min="0" max="100" data-sp="' + p[0] + '" value="' + sp[p[0]] + '" style="width:64px;flex:none;margin:0;padding:6px 8px">%</div><b data-sa="' + p[0] + '"></b></div>' }).join('');
        [].forEach.call(parts.querySelectorAll('[data-sp]'), function (i) { i.oninput = function () { sp[i.getAttribute('data-sp')] = Math.max(0, Math.min(100, +i.value || 0)); draw() } }) }
      var gs = parts.querySelector('#gwgs'); if (gs) gs.innerHTML = gsum() ? '<small>🎯 To my goals</small><b>AED ' + fmt(gsum()) + '</b>' : '';
      PARTS.forEach(function (p) { var e = parts.querySelector('[data-sa="' + p[0] + '"]'); if (e) { e.textContent = 'AED ' + fmt(a * (+sp[p[0]] || 0) / 100); e.style.color = a > 0 ? '' : '#ff5d7a' } }); [].forEach.call(parts.querySelectorAll('[data-sp]'), function (i) { i.disabled = !(a > 0) }); var okb = c.querySelector('#gwok'); if (okb) okb.textContent = a0 && a0 <= needLeft ? '✅ Done: all of it to my bills' : '✅ Done, I\'ve split it';
      var T = tot(), tt = c.querySelector('#gwtot'); tt.textContent = T === 100 ? '✅ Adds up to 100%' : '⚠️ Adds up to ' + T + '%. Make it 100%.'; tt.style.color = T === 100 ? '#3ce6d2' : '#ff9f43' };
    amt.oninput = function () { if (G.gpct) savedG(); draw() }; if (G.gpct) savedG(); else autoG(); drawG(); draw();
    var tx = c.querySelector('#gwtipx'); if (tx) tx.onclick = function () { G.tipOff = 1; k.save(); var b = c.querySelector('#gwtip'); if (b) b.remove() };
    c.querySelector('#gwok').onclick = function () {
      var a0 = Math.max(0, +amt.value || 0); if (!a0) return; var bl = Math.min(a0, needLeft); if (a0 > bl && tot() !== 100) { c.querySelector('#gwtot').scrollIntoView({ block: 'center' }); return }
      if (c.querySelector('#gwkeep').checked) {   // remember the % for next time: Future › My wealth funnel uses the same split
        D.port = D.port || {}; D.port.set = D.port.set || {}; D.port.set.fn = D.port.set.fn || {}; D.port.set.fn.sp = D.port.set.fn.sp || {}; PARTS.forEach(function (p) { D.port.set.fn.sp[p[0]] = +sp[p[0]] || 0 });
        G.gpct = {}; FG.forEach(function (fg) { G.gpct[fg.id] = Math.round((+GA[fg.id] || 0) / a0 * 1000) / 10 }); G.spSaved = td() }
      var af = a0 - bl, gs = Math.min(af, gsum()), a = af - gs, pr = {}, gp = {}; PARTS.forEach(function (p) { pr[p[0]] = Math.round(a * sp[p[0]] / 100) });
      var gLeft = gs; FG.forEach(function (fg) { var v = Math.min(+GA[fg.id] || 0, fg.left, gLeft); if (!v) return; gLeft -= v; gp[fg.id] = v; fg.g.alloc = fg.g.alloc || []; fg.g.alloc.push({ at: td(), amt: v, from: x.id }) });
      G.split = G.split || {}; G.split[x.id] = td(); G.log = G.log || []; G.log.push({ id: x.id, src: x.src, amt: a0, bills: bl, parts: pr, goals: gp, at: td() }); if (G.log.length > 120) G.log.splice(0, G.log.length - 120);
      if (pr.sav && D.money) { D.money.saved = D.money.saved || []; D.money.saved.push({ m: ym(), amt: pr.sav, src: x.id }) }
      k.save(); if (window.FX && FX.win) FX.win('Every dirham has a job 💸', 'AED ' + fmt(a) + ' split'); k.go('home');
    };
    c.querySelector('#gwlt').onclick = function () { G.snz = G.snz || {}; G.snz[x.id] = td(); k.save(); c.remove() };
    c.querySelector('#gwno').onclick = function () { G.split = G.split || {}; G.split[x.id] = 'skip'; k.save(); k.go('home') };
    return c;
  }
  // undo a split when the money turns out not to have landed (commission marked not received): the split, its log line and the savings it added all go (Sam, 8 Dec 2026)
  function unsplit(D, id) {
    var G = D.grow = D.grow || {}; if (G.split) delete G.split[id]; if (G.snz) delete G.snz[id];
    var logs = (G.log || []).filter(function (l) { return l.id === id }); G.log = (G.log || []).filter(function (l) { return l.id !== id });
    var GL = [D.goal].concat(D.goals || []).filter(Boolean); GL.forEach(function (g) { if (g.alloc) g.alloc = g.alloc.filter(function (a) { return a.from !== id }) });
    var S = (D.money && D.money.saved) || [];
    logs.forEach(function (l) { var sav = +((l.parts || {}).sav) || 0; if (!sav) return; var i = -1;
      S.forEach(function (e, j) { if (i < 0 && e.src === id) i = j }); if (i < 0) S.forEach(function (e, j) { if (i < 0 && !e.src && +e.amt === sav && e.m === String(l.at || '').slice(0, 7)) i = j });
      if (i >= 0) S.splice(i, 1) });
    return logs.length;
  }
  // payday setting, on Money
  function paydayCard(D, k) {
    css(); var G = D.grow = D.grow || {}, inc = income(D), last = (G.log || []).filter(function (l) { return !l.spend }).slice(-3).reverse();
    var c = k.card('<div class="h2">💸 My payday split</div><p class="sub">On payday, Home asks you to split your income the moment it lands. Commissions ask too, as soon as you mark them received.</p>' +
      '<div class="grid2"><div><label class="lbl" for="gwpd">Payday (day of the month)</label><input class="in" id="gwpd" type="number" min="1" max="31" value="' + (G.payday || '') + '" placeholder="e.g. 28"></div><div><label class="lbl">Monthly income</label><div class="stat" style="padding:10px"><b>AED ' + fmt(inc) + '</b><small>from Money / Portfolio</small></div></div></div>' +
      '<label class="li" style="gap:10px;align-items:center;cursor:pointer"><input type="checkbox" id="gwpa"' + (G.payAuto ? ' checked' : '') + ' style="width:22px;height:22px"><span class="tx">I get a fixed salary: count it as landed on payday by itself<small style="display:block;opacity:.75">Off: only money from your bank messages, or what you type below, asks to be split.</small></span></label>' +
      '<div class="lbl" style="margin-top:12px">💸 Money just landed? Split it now</div><p class="sub" style="font-size:12px">A bulk commission, a bonus or any lump sum that isn\'t in your deals yet. It counts as income this month and opens the split on Home.</p><div class="grid2"><input class="in" id="gwla" type="number" placeholder="Amount (AED)"><input class="in" id="gwln" placeholder="What is it? e.g. Bulk commission"></div><button class="btn full sm" id="gwlg" style="margin-top:6px">💸 Split it now</button>' +
      (last.length ? '<div class="lbl" style="margin-top:10px">Last splits</div>' + last.map(function (l) { return '<div class="pt-row"><span>' + esc(l.at) + ' · ' + (l.src === 'comm' ? 'Commission' : l.src === 'in' ? 'Bank message' : l.src === 'bonus' ? 'Money landed' : 'Payday') + '</span><b>AED ' + fmt(l.amt) + '</b></div>' }).join('') : ''));
    c.id = 'gwpay';
    c.querySelector('#gwlg').onclick = function () { var a = Math.round(+c.querySelector('#gwla').value || 0); if (!(a > 0)) return; D.money = D.money || {}; D.money.bonus = Array.isArray(D.money.bonus) ? D.money.bonus : []; D.money.bonus.push({ id: 'lm' + Date.now().toString(36), d: td(), v: a, n: (c.querySelector('#gwln').value || 'Money landed').trim().slice(0, 60) }); if (window.PLBANK) PLBANK(D, a); k.save(); k.go('home') };
    c.querySelector('#gwpa').onchange = function () { G.payAuto = this.checked ? 1 : 0; k.save() };
    c.querySelector('#gwpd').onchange = function () { var v = Math.round(+this.value || 0); G.payday = v >= 1 && v <= 31 ? v : 0; k.save() };
    return c;
  }

  // ---------- 2 · Wealth Path School: a lesson, a 3-question quiz, homework and a certificate per level ----------
  function speak(t) { try { var sy = window.speechSynthesis; if (!sy) return; sy.cancel(); var u = new SpeechSynthesisUtterance(t); var L = window.PLLANG && PLLANG.speech ? PLLANG.speech() : 'en-US'; if (L) u.lang = L; sy.speak(u) } catch (e) {} }
  function cert(name, lvN, at) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0b1f3a'); g.addColorStop(1, '#050a16'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = '#ffd23f'; x.lineWidth = 10; x.strokeRect(40, 40, 1000, 1270); x.lineWidth = 2; x.strokeRect(62, 62, 956, 1226);
    x.textAlign = 'center'; x.fillStyle = '#F3DC97'; x.font = '800 40px Montserrat, sans-serif'; x.fillText('WEALTH PATH SCHOOL', 540, 200);
    x.font = '120px serif'; x.fillText('🏅', 540, 380); x.fillStyle = '#fff'; x.font = '800 44px Montserrat, sans-serif'; x.fillText('Certificate of learning', 540, 500);
    x.fillStyle = '#9FB2CF'; x.font = '600 32px Montserrat, sans-serif'; x.fillText('This is to certify that', 540, 590);
    x.fillStyle = '#ffd23f'; x.font = '900 72px Montserrat, sans-serif'; x.fillText(String(name || 'Member').slice(0, 26), 540, 690);
    x.fillStyle = '#9FB2CF'; x.font = '600 32px Montserrat, sans-serif'; x.fillText('has completed the lesson and quiz of', 540, 780);
    x.fillStyle = '#3ce6d2'; x.font = '900 60px Montserrat, sans-serif'; x.fillText(lvN, 540, 870);
    x.fillStyle = '#fff'; x.font = '600 30px Montserrat, sans-serif'; x.fillText(at, 540, 960);
    x.fillStyle = '#F3DC97'; x.font = '700 30px Montserrat, sans-serif'; x.fillText('Wealth Path Planner · Sam Surya', 540, 1180); x.fillStyle = '#9FB2CF'; x.font = '600 24px Montserrat, sans-serif'; x.fillText('planner.samsuryarealty.com', 540, 1225);
    return c;
  }
  var QS = {};   // quiz state while answering
  var NQ = 5, PASS = 4;   // each quiz: 5 questions drawn at random from the level's bank; 4 right to pass
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  function newQuiz(B, last) {   // avoid repeating the last quiz's questions where the bank allows
    var all = B.q.map(function (_, i) { return i }), fresh = shuf(all.filter(function (i) { return (last || []).indexOf(i) < 0 })), old = shuf(all.filter(function (i) { return (last || []).indexOf(i) >= 0 }));
    var pick = fresh.concat(old).slice(0, NQ);
    return { i: 0, a: [], pick: pick, ord: pick.map(function () { return shuf([1, 2, 3]) }), seen: false };
  }
  function school(D, k) {
    if (!window.WP || !window.SCHB) return null; css(); if (window.ONB && ONB.css) ONB.css();
    var lv = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0)), L = WP.levels[lv], B = SCHB[lv], G = D.grow = D.grow || {}, sc = G.school = G.school || {}, me = sc[lv] || {};
    var qs = QS[lv] = QS[lv] || { i: -1, a: [] };
    var right = function (x) { return x.a.filter(function (a) { return a === 1 }).length };
    var h = '<div class="h2">🎓 Wealth Path School · ' + esc(L.n) + '</div>';
    if (qs.i < 0) {
      h += '<p class="sub">Level ' + (lv + 1) + ' · <b style="color:#fff">' + esc(B.t) + '</b> · read first, ' + B.mins + ' minutes</p>' +
        B.p.map(function (t) { return '<p class="gsp" style="margin:8px 0;line-height:1.55">' + esc(t) + '</p>' }).join('') +
        '<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sm" style="flex:1" id="gslis">🔊 Listen</button><button class="btn sm" style="flex:1" id="gsq">' + (me.pass ? '↺ New quiz (new questions)' : '📝 Take the ' + NQ + '-question quiz') + '</button></div>' +
        '<p class="sub" style="font-size:12px;margin-top:6px">' + B.q.length + ' questions in this level\'s bank. Every quiz picks ' + NQ + ' at random and mixes the answers, so each try teaches something new.</p>' +
        '<div class="ob-tip" style="margin-top:10px">📚 <b>Homework:</b> ' + esc(B.hw[0]) + ' <a href="#" id="gshw" style="color:#3ce6d2;font-weight:800">Do it now ›</a>' + (me.hw ? ' ✅' : '') + '</div>' +
        (me.pass ? '<div class="pt-row" style="margin-top:8px"><span>🏅 Certificate · passed ' + esc(me.pass) + ' (' + me.score + '/' + (me.of || 3) + ')' + (me.tries ? ' · ' + me.tries + ' quizzes taken' : '') + '</span><b><a href="#" id="gscert" style="color:#ffd23f">Get it ›</a></b></div>' : '');
    } else if (qs.i < NQ) {
      var Q = B.q[qs.pick[qs.i]], o = qs.ord[qs.i], ans = qs.seen ? qs.a[qs.i] : null;
      h += '<div class="ob-qn">Question ' + (qs.i + 1) + ' of ' + NQ + ' · ' + right(qs) + ' right so far</div><div class="ob-qq">' + esc(Q[0]) + '</div>' +
        o.map(function (oi) { var st = ''; if (qs.seen) st = oi === 1 ? 'border-color:#3ce6d2;background:rgba(60,230,210,.15)' : oi === ans ? 'border-color:#ff8a80;background:rgba(255,138,128,.12)' : 'opacity:.55'; return '<button class="ob-o" data-gq="' + oi + '" style="' + st + '"' + (qs.seen ? ' disabled' : '') + '>' + (qs.seen && oi === 1 ? '✅ ' : qs.seen && oi === ans ? '❌ ' : '') + esc(Q[oi]) + '</button>' }).join('') +
        (qs.seen ? '<div class="ob-tip" style="margin-top:10px">' + (ans === 1 ? '🎉 <b>Right.</b> ' : '💡 <b>The answer is: ' + esc(Q[1]) + '.</b> ') + esc(Q[4]) + '</div><button class="btn full" id="gsnext" style="margin-top:10px">' + (qs.i + 1 < NQ ? 'Next question ›' : 'See my result ›') + '</button>' : '');
    } else {
      var n = right(qs), ok = n >= PASS;
      h += '<div class="ob-res"><div style="font-size:44px">' + (ok ? '🏅' : '📘') + '</div><div class="ob-lv">' + n + ' / ' + NQ + '</div><p class="sub">' + (ok ? 'Passed! Your certificate is ready.' : 'Almost. Read the lesson again and try a new quiz (' + PASS + ' right to pass).') + '</p>' +
        qs.pick.map(function (qi, i) { var Q = B.q[qi]; return '<div class="pt-row"><span style="text-align:left">' + (qs.a[i] === 1 ? '✅' : '❌') + ' ' + esc(Q[0]) + '</span><b style="font-size:12px;color:#3ce6d2">' + esc(Q[1]) + '</b></div>' }).join('') +
        '<button class="btn full" id="gsdone" style="margin-top:10px">' + (ok ? '🏅 Get my certificate' : '↺ Back to the lesson') + '</button></div>';
    }
    var c = k.card(h); c.id = 'gschool';
    var lis = c.querySelector('#gslis'); if (lis) lis.onclick = function () { speak([].map.call(c.querySelectorAll('.gsp'), function (e) { return e.textContent }).join(' ')) };   // reads the lesson as shown, so it is in the member's language
    var q0 = c.querySelector('#gsq'); if (q0) q0.onclick = function () { QS[lv] = newQuiz(B, me.last); k.go('path') };
    [].forEach.call(c.querySelectorAll('[data-gq]'), function (b) { b.onclick = function () { if (qs.seen) return; qs.a[qs.i] = +b.getAttribute('data-gq'); qs.seen = true; k.go('path') } });
    var nx = c.querySelector('#gsnext'); if (nx) nx.onclick = function () {
      qs.i++; qs.seen = false;
      if (qs.i === NQ) { var n = right(qs), cur = sc[lv] = sc[lv] || {}; cur.tries = (cur.tries || 0) + 1; cur.last = qs.pick;
        if (n >= PASS && !cur.pass) { cur.pass = td(); cur.score = n; cur.of = NQ; if (window.FX && FX.win) FX.win('Lesson passed 🎓', L.n + ' · ' + n + '/' + NQ) }
        else if (n >= PASS && (cur.of !== NQ || n > (cur.score || 0))) { cur.score = n; cur.of = NQ }
        k.save() }
      k.go('path') };
    var hw = c.querySelector('#gshw'); if (hw) hw.onclick = function (e) { e.preventDefault(); sc[lv] = sc[lv] || {}; sc[lv].hw = td(); k.save(); k.go(B.hw[1]) };
    var show = function () { var cv = cert(k.name, L.n, new Date((sc[lv] && sc[lv].pass) || td()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })); cv.toBlob(function (bl) { var f = new File([bl], 'wealth-path-certificate.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'My Wealth Path certificate' }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = f.name; a.click() } }) };
    var dn = c.querySelector('#gsdone'); if (dn) dn.onclick = function () { var passed = sc[lv] && sc[lv].pass, won = right(qs) >= PASS; QS[lv] = { i: -1, a: [] }; if (passed && won) show(); k.go('path') };
    var ce = c.querySelector('#gscert'); if (ce) ce.onclick = function (e) { e.preventDefault(); show() };
    return c;
  }

  // ---------- 3 · Sunday review: 5 minutes, the real week, then next week's 3 steps into Calendar ----------
  function days7() { var o = []; for (var i = 0; i < 7; i++) { var d = new Date(); d.setDate(d.getDate() - i); o.push(d.toISOString().slice(0, 10)) } return o }
  function weekKey() { var d = new Date(); d.setDate(d.getDate() - d.getDay()); return d.toISOString().slice(0, 10) }   // this week's Sunday
  function weekStats(D) {
    var W = days7(), rl = (D.routine && D.routine.log) || {}, jr = D.journal || [], sub = (D.plan && D.plan.sub) || {}, G = D.grow || {};
    return { rt: W.filter(function (d) { return (rl[d] || []).length }).length, jr: jr.filter(function (j) { return W.indexOf(j.date) >= 0 && (j.win || j.grat || j.lesson) }).length,
      eod: W.filter(function (d) { return sub[d] }).length, sav: ((D.money && D.money.saved) || []).filter(function (x) { return x.m === ym() }).reduce(function (t, x) { return t + (+x.amt || 0) }, 0),
      spl: (G.log || []).filter(function (l) { return !l.spend && W.indexOf(l.at) >= 0 }).length, cal: ((D.cal || []).filter(function (e) { return W.indexOf(e.date) >= 0 && e.done }).length),
      wins: jr.filter(function (j) { return W.indexOf(j.date) >= 0 && j.win }).map(function (j) { return j.win }) };
  }
  var RV = { i: 0, v: {} };
  function reviewDue(D) { var dw = new Date().getDay(), G = D.grow || {}; return (dw === 0 || dw === 1 || window.__gwrev) && !((G.rev || {})[weekKey()]) }
  function review(D, k) {
    if (!reviewDue(D)) return null; css(); if (window.ONB && ONB.css) ONB.css();
    var st = weekStats(D), G = D.grow = D.grow || {}, v = RV.v, i = RV.i;
    var h = '<div class="h2">🗓️ Sunday review · 5 minutes</div><div class="ob-bar"><i style="width:' + (i / 4 * 100) + '%"></i></div><div class="ob-qn" style="margin-top:6px">Step ' + (i + 1) + ' of 4</div>';
    if (i === 0) h += '<div class="ob-qq">Your week in numbers</div><div class="gw-parts">' + [['☀️', 'Routine days', st.rt + ' / 7'], ['✍️', 'Journal days', st.jr + ' / 7'], ['📝', 'End-of-day reports', st.eod + ' / 7'], ['📅', 'Calendar steps done', st.cal], ['🏦', 'Saved this month', 'AED ' + fmt(st.sav)], ['💸', 'Money split this week', st.spl]].map(function (x) { return '<div><small>' + x[0] + ' ' + x[1] + '</small><b>' + x[2] + '</b></div>' }).join('') + '</div>' +
      '<p class="sub">' + (st.rt + st.jr + st.eod >= 10 ? '🔥 Strong week. Keep the streak.' : st.rt + st.jr + st.eod >= 4 ? '👍 A start. Next week, one more day of each.' : '🌱 A quiet week. That\'s fine: the next 7 days are a fresh page.') + '</p>';
    else if (i === 1) h += '<div class="ob-qq">🏆 Your biggest win this week</div>' + (st.wins.length ? '<p class="sub">From your journal: ' + st.wins.slice(0, 3).map(esc).join(' · ') + '</p>' : '') + '<input class="in" id="gwr" value="' + esc(v.win || st.wins[0] || '') + '" placeholder="Even a small one counts">';
    else if (i === 2) h += '<div class="ob-qq">🧱 What got in the way?</div><p class="sub">Name it, and next week you can plan around it.</p><input class="in" id="gwr" value="' + esc(v.block || '') + '" placeholder="e.g. Too tired after work, spent on eating out">';
    else h += '<div class="ob-qq">🎯 Next week\'s 3 steps</div><p class="sub">Small and specific. They go into your Calendar for Monday, Tuesday and Wednesday.</p>' + [0, 1, 2].map(function (n) { return '<input class="in" data-gwn="' + n + '" style="margin-top:6px" value="' + esc((v.next || [])[n] || '') + '" placeholder="Step ' + (n + 1) + '">' }).join('');
    h += '<div class="row" style="gap:8px;margin-top:12px">' + (i ? '<button class="btn ghost sm" style="flex:1" id="gwrb">‹ Back</button>' : '') + '<button class="btn" style="flex:2" id="gwrn">' + (i < 3 ? 'Next ›' : '✅ Save my week') + '</button></div><div class="sw" style="text-align:center;margin-top:6px"><a href="#" id="gwrs" style="color:#9FB2CF">Skip this week</a></div>';
    var c = k.card(h); c.id = 'hreview';
    var keep = function () { var e = c.querySelector('#gwr'); if (e) { if (i === 1) v.win = e.value.trim(); if (i === 2) v.block = e.value.trim() } var ns = c.querySelectorAll('[data-gwn]'); if (ns.length) v.next = [].map.call(ns, function (x) { return x.value.trim() }) };
    var b = c.querySelector('#gwrb'); if (b) b.onclick = function () { keep(); RV.i--; k.go('home') };
    c.querySelector('#gwrn').onclick = function () {
      keep(); if (i < 3) { RV.i++; k.go('home'); return }
      var nx = (v.next || []).filter(Boolean); G.rev = G.rev || {}; G.rev[weekKey()] = { at: td(), win: v.win || '', block: v.block || '', next: nx, st: { rt: st.rt, jr: st.jr, eod: st.eod } };
      var mon = new Date(); mon.setDate(mon.getDate() + ((8 - mon.getDay()) % 7 || 7));
      D.cal = D.cal || []; nx.forEach(function (t, n) { var d = new Date(mon); d.setDate(d.getDate() + n); D.cal.push({ id: 'rv' + Date.now().toString(36) + n, date: d.toISOString().slice(0, 10), time: '', title: t, done: false }) });
      if (v.win) { D.journal = D.journal || []; var j = D.journal.filter(function (x) { return x.date === td() })[0]; if (!j) { j = { date: td(), win: '', grat: '', lesson: '' }; D.journal.push(j) } if (!j.win) j.win = v.win }
      RV = { i: 0, v: {} }; k.save(); if (window.FX && FX.win) FX.win('Week reviewed 🗓️', nx.length + ' steps planned for next week'); k.go('home');
    };
    c.querySelector('#gwrs').onclick = function (e) { e.preventDefault(); G.rev = G.rev || {}; G.rev[weekKey()] = { at: td(), skip: 1 }; k.save(); c.remove() };
    return c;
  }

  // ---------- 4 · Like a father: welcome back, house rules, family goals, safety net ----------
  function dayN(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5) }
  function lastSeen(D) { var t = td(), ks = Object.keys(D.useDays || {}).filter(function (d) { return d < t }).sort(); return ks.length ? ks[ks.length - 1] : '' }
  function welcomeBack(D, k) {
    var G = D.grow = D.grow || {}, ls = G.prevSeen != null ? G.prevSeen : lastSeen(D), gap = ls ? dayN(ls, td()) : 0;
    if (gap < 3 || G.wb === td()) return null; css();
    var first = String(k.name || '').split(' ')[0], rl = ((D.routine && D.routine.log) || {})[td()] || [];
    var c = k.card('<div class="h2">🧓 Welcome back' + (first ? ', ' + esc(first) : '') + '</div><p class="sub">It\'s been ' + gap + ' days. No guilt: life happens. What matters is the next small step, and you can take it today.</p>' +
      '<div class="gw-rule">' + (rl.length ? 'You\'ve already started today. Keep going.' : 'One small step: tick one item in your ☀️ routine.') + '</div>' +
      '<div class="row" style="gap:8px"><button class="btn" style="flex:1" id="gwb1">☀️ Open my routine</button><button class="btn ghost" style="flex:1" id="gwb2">I\'m back ✓</button></div>');
    c.id = 'hwb';
    var ok = function () { G.wb = td(); k.save() };
    c.querySelector('#gwb1').onclick = function () { ok(); k.go('day') };
    c.querySelector('#gwb2').onclick = function () { ok(); c.remove(); if (window.FX && FX.tick) FX.tick() };
    return c;
  }
  var RULES = ['Never spend money that hasn\'t landed. A deal agreed is not money; money in the account is.', 'Pay yourself first: move savings the day money lands, before you spend anything.',
    'Build your emergency fund before you take big risks: 3 to 6 months of expenses.', 'Give every dirham a job: property, investments, savings, yourself, family, living.',
    'Don\'t buy things that lose value on credit. Borrow only for assets that grow or pay you.', 'Check your numbers every month. What gets measured gets better.', 'Keep three accounts: savings, expenses and investment. Money for living never leaks into money for investing.'];
  function rule() { var d = Math.floor(Date.now() / 864e5); return RULES[d % RULES.length] }
  function expenses(D) { var S = (D.port && D.port.set) || {}; return +S.expenses || ((D.money && D.money.exp) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) }
  function safety(D, k) {
    css(); var G = D.grow = D.grow || {}, ex = expenses(D) + ((D.port && D.port.debts) || []).reduce(function (t, d) { return t + (+d.pay || 0) }, 0), cash = Math.max(((D.port && D.port.assets) || []).filter(function (a) { return a.cat === 'bank' }).reduce(function (t, a) { return t + (+a.v || 0) }, 0), ((D.money && D.money.saved) || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0)) - ((D.money && D.money.pots) || []).reduce(function (t, x) { return t + (+x.s || 0) }, 0);
    var mo = ex ? cash / ex : 0, efT = (D.money && +D.money.efAmt) || ex * ((D.money && +D.money.efGoal) || 6), pc = efT ? Math.min(100, Math.round(cash / efT * 100)) : 0, docs = G.docs = G.docs || [];
    var h = '<div class="h2">🛡️ My safety net</div><div class="gw-rule">🧓 ' + esc(rule()) + '</div>' +
      '<div class="lbl" style="margin-top:8px">Emergency fund</div>' + (ex ? '<div class="gmb" style="height:12px;margin:6px 0 2px"><i style="width:' + pc + '%;background:' + (mo >= 3 ? '#3ce6d2' : '#ffd23f') + '"></i></div><div class="sub">AED ' + fmt(cash) + ' in bank and cash = <b>' + mo.toFixed(1) + ' months</b> of costs and debt repayments (AED ' + fmt(ex) + ' a month). ' + (cash >= efT ? '✅ Your rainy-day target (AED ' + fmt(efT) + ') is reached.' : 'Rainy-day target AED ' + fmt(efT) + ': AED ' + fmt(Math.max(0, efT - cash)) + ' to go. Set it in Money › Rainy-day fund.') + '</div>' : '<p class="sub">Add your monthly expenses above to see how many months your cash covers.</p>') +
      '<div class="lbl" style="margin-top:14px">Documents that expire</div><p class="sub" style="font-size:12px">Home reminds you before each one expires: passports 12, 9, 8 and 6 months ahead (most countries need 6 months left to let you travel), everything else 30 days before.</p>' +
      docs.slice().sort(function (a, b) { return a.exp.localeCompare(b.exp) }).map(function (d) { var n = dayN(td(), d.exp); return '<div class="li"><span class="tx">' + esc(d.n) + '<br><small class="sub" style="color:' + (n < 0 ? '#ff8fb0' : n <= 30 ? '#ffd23f' : '#9FB2CF') + '">' + (n < 0 ? 'Expired ' + (-n) + ' days ago' : n === 0 ? 'Expires today' : 'Expires in ' + n + ' days') + ' · ' + esc(d.exp) + '</small></span><button class="x" data-gdx="' + docs.indexOf(d) + '" aria-label="Remove">✕</button></div>' }).join('') +
      '<div class="grid2" style="margin-top:6px"><input class="in" id="gdn" placeholder="e.g. My visa" list="gdl"><input class="in" id="gde" type="date"></div><datalist id="gdl"><option>My visa</option><option>Emirates ID</option><option>Passport</option><option>Health insurance</option><option>Car registration</option><option>Trade licence</option><option>Tenancy contract</option></datalist><button class="btn ghost full" id="gda">+ Add a document</button><button class="btn sm full" id="gdren" style="margin-top:6px">🗓️ Open My Renewals: reminders, renewed dates, phone calendar</button>';
    var c = k.card(h); c.id = 'gwsafe';
    c.querySelector('#gdren').onclick = function () { window.__navTop = 1; k.go('ren') };
    c.querySelector('#gda').onclick = function () { var n = c.querySelector('#gdn').value.trim(), e = c.querySelector('#gde').value; if (!n || !e) return; docs.push({ n: n.slice(0, 40), exp: e }); k.save(); k.go('money') };
    [].forEach.call(c.querySelectorAll('[data-gdx]'), function (b) { b.onclick = function () { docs.splice(+b.getAttribute('data-gdx'), 1); k.save(); k.go('money') } });
    return c;
  }
  function docAlert(D, k) {
    var isPP = function (d) { return d.t === 'passport' || /passport/i.test(d.n || '') }, docs = ((D.grow || {}).docs || []).filter(function (d) { return d.exp && dayN(td(), d.exp) <= (isPP(d) ? 365 : 30) }); if (!docs.length) return null; css();   // passports show from 12 months out (Sam, 2 Jan 2027)
    var c = k.card('<div class="h2">🪪 Renew soon</div>' + docs.map(function (d) { var n = dayN(td(), d.exp); return '<div class="pt-row"><span>' + (isPP(d) ? '🛂 ' : '') + esc(d.n) + (d.who && d.who !== 'Me' ? ' · ' + esc(d.who) : '') + '</span><b style="color:' + (n < 0 ? '#ff8fb0' : '#ffd23f') + '">' + (n < 0 ? 'expired' : n === 0 ? 'today' : n > 60 ? 'in ' + Math.round(n / 30.4) + ' months' : 'in ' + n + ' days') + '</b></div>' }).join('') + (docs.some(function (d) { return isPP(d) && dayN(td(), d.exp) > 30 }) ? '<p class="sub" style="font-size:12px;margin:6px 0 0">✈️ Most countries need 6+ months left on a passport to let you travel. Renew it now, before any trip is affected.</p>' : '') + '<button class="btn ghost full sm" id="gdo" style="margin-top:8px">Open My Renewals ›</button>');
    c.id = 'hdocs'; c.querySelector('#gdo').onclick = function () { window.__navTop = 1; k.go('ren') };
    return c;
  }
  function familyGoals(D, k) {
    css(); var G = D.grow = D.grow || {}, fg = G.fam = G.fam || [], F = ((D.port && D.port.set && D.port.set.family) || []).map(function (f) { return f.n }), who = ['Me'].concat(F.filter(function (n) { return n }));
    var h = '<div class="h2">👨‍👩‍👧 Family goals</div><p class="sub">Small goals for the people you do it for: a child\'s savings jar, a gift for your parents, money sent home every month.</p>' +
      fg.map(function (g, i) { var pc = g.amt ? Math.min(100, Math.round(g.saved / g.amt * 100)) : 0; return '<div class="ol-r" style="border:1px solid rgba(243,220,151,.22);border-radius:14px;padding:10px;margin-top:8px"><div class="row" style="justify-content:space-between;gap:6px"><b style="color:#fff">' + esc(g.who) + ' · ' + esc(g.t) + '</b><button class="x" data-gfx="' + i + '" aria-label="Remove">✕</button></div><div class="gmb" style="height:10px;margin:6px 0 2px"><i style="width:' + pc + '%;background:#3ce6d2"></i></div><div class="sub">AED ' + fmt(g.saved) + ' of ' + fmt(g.amt) + ' · ' + pc + '%' + (pc >= 100 ? ' 🎉' : '') + '</div><div class="row" style="gap:6px;margin-top:6px"><input class="in" type="number" data-gfa="' + i + '" placeholder="Add saved (AED)" style="flex:1;margin:0"><button class="btn sm" data-gfb="' + i + '">+ Add</button></div></div>' }).join('') +
      '<div class="grid2" style="margin-top:10px"><select class="sel" id="gfw">' + who.map(function (n) { return '<option>' + esc(n) + '</option>' }).join('') + '</select><input class="in" id="gfa" type="number" placeholder="Amount (AED)"></div><input class="in" id="gft" placeholder="Goal, e.g. School fees fund, Mum\'s birthday gift">' + (F.length ? '' : '<p class="sub" style="font-size:12px">Add your family in 🔮 Future › My family\'s freedom to pick them here.</p>') + '<button class="btn ghost full" id="gfadd">+ Add a family goal</button>';
    var c = k.card(h); c.id = 'gwfam';
    c.querySelector('#gfadd').onclick = function () { var t = c.querySelector('#gft').value.trim(), a = +c.querySelector('#gfa').value; if (!t || !(a > 0)) return; fg.push({ who: c.querySelector('#gfw').value, t: t.slice(0, 60), amt: a, saved: 0 }); k.save(); k.go('money') };
    [].forEach.call(c.querySelectorAll('[data-gfb]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-gfb'), v = +c.querySelector('[data-gfa="' + i + '"]').value; if (!(v > 0)) return; var g = fg[i], was = g.saved < g.amt; g.saved += v; k.save(); if (was && g.saved >= g.amt && window.FX && FX.win) FX.win('Family goal reached 🎉', g.who + ' · ' + g.t); k.go('money') } });
    [].forEach.call(c.querySelectorAll('[data-gfx]'), function (b) { b.onclick = function () { fg.splice(+b.getAttribute('data-gfx'), 1); k.save(); k.go('money') } });
    return c;
  }

  // ---------- 5 · Like a guru: daily boost, monthly challenge, buddy, wins ----------
  var BOOST = ['Small steps every day beat big plans you never start.', 'Your goal doesn\'t care how you feel today. Do one thing anyway.', 'Money follows focus. Where is your focus today?',
    'The best time to start was yesterday. The next best is right now.', 'You don\'t need more time. You need one clear next step.', 'Every dirham you save today is a worker for your future.',
    'Discipline is choosing what you want most over what you want now.', 'Write it, date it, do it. Then do it again tomorrow.', 'Rich habits are boring. That\'s why they work.',
    'Your income is what you earn. Your wealth is what you keep and grow.', 'One call, one saving, one page. Momentum starts small.', 'Comfort is expensive. Growth pays you back.',
    'The people who win are not the luckiest. They are the ones who kept going.', 'Track it and it improves. Ignore it and it leaks.', 'A goal without a date is just a wish. Check your countdown.',
    'Spend less than you earn and invest the difference. Repeat for years.', 'Your future self is watching what you do today.', 'Don\'t wait for motivation. Action creates it.',
    'Say no to one small want today. Say yes to your big goal.', 'Every property, every business, every fortune started with one decision.', 'Be patient with results, impatient with action.',
    'You are one good habit away from a different life.', 'Learn something today that makes you worth more tomorrow.', 'Protect your family first, then grow without fear.',
    'Celebrate small wins. They are proof you can do big ones.', 'If it\'s important, put it in your calendar.', 'Hard work plus a plan beats hard work alone.',
    'Your network is your net worth: call one person today.', 'Focus on what you control: your actions today.', 'The climb is worth it. Keep going.'];
  function boost(D, k) {
    var G = D.grow = D.grow || {}; if (G.bst === td()) return null; css();
    var d = Math.floor(Date.now() / 864e5), q = BOOST[d % BOOST.length], g = D.goal && D.goal.text;
    var c = k.card('<div class="h2">🔥 Today\'s boost</div><div style="font:800 18px/1.4 Montserrat,system-ui,sans-serif;color:#fff;margin:6px 0">"' + esc(q) + '"</div>' + (g ? '<p class="sub">Your goal: <b>' + esc(g) + '</b>. One step toward it today.</p>' : '') +
      '<div class="row" style="gap:8px"><button class="btn ghost sm" style="flex:1" id="gbl">🔊 Listen</button><button class="btn sm" style="flex:1" id="gbo">💪 Got it</button></div>');
    c.id = 'hboost';
    c.querySelector('#gbl').onclick = function () { speak(q + (g ? ' Your goal: ' + g + '. One step toward it today.' : '')) };
    c.querySelector('#gbo').onclick = function () { G.bst = td(); k.save(); c.remove() };
    return c;
  }
  var CHAL = [['nospend', '🛑', 'No-spend week', 'No spending on wants for 7 days: only needs.', 7], ['save10', '🏦', 'Save 10% more', 'Save 10% more than usual every day this month.', 20],
    ['routine', '☀️', '21-day routine streak', 'Do your morning routine 21 days in a row.', 21], ['read', '📚', 'Read 20 pages a day', 'Read 20 pages of a money or skills book every day.', 20],
    ['calls', '📞', '5 extra calls a day', 'Five extra calls or messages a day to grow your income.', 20], ['learn', '🎓', 'Learn one skill', '20 minutes a day learning a skill that pays.', 20]];
  function chalOf() { var d = new Date(); return CHAL[(d.getFullYear() * 12 + d.getMonth()) % CHAL.length] }
  function guru(D, k) {
    css(); var G = D.grow = D.grow || {}, C = chalOf(), m = ym(), ch = (G.ch = G.ch || {})[m], st = weekStats(D);
    var done = ch ? Object.keys(ch.days || {}).length : 0, pc = Math.min(100, Math.round(done / C[4] * 100)), url = 'https://planner.samsuryarealty.com/';
    var h = '<div class="h2">🔥 This month\'s challenge</div><div class="row" style="gap:10px;align-items:center;margin-top:6px"><span style="font-size:34px">' + C[1] + '</span><div><b style="color:#fff;font:900 17px Montserrat,system-ui,sans-serif">' + C[2] + '</b><div class="sub">' + C[3] + '</div></div></div>';
    if (!ch) h += '<button class="btn full" id="gcj" style="margin-top:10px">🙋 I\'m in</button>';
    else h += '<div class="gmb" style="height:12px;margin:10px 0 2px"><i style="width:' + pc + '%;background:#ffd23f"></i></div><div class="sub">' + done + ' of ' + C[4] + ' days' + (pc >= 100 ? ' · 🏆 Challenge complete!' : '') + '</div>' + (ch.days && ch.days[td()] ? '<p class="sub" style="color:#3ce6d2">✅ Done today. See you tomorrow.</p>' : '<button class="btn full" id="gcd" style="margin-top:8px">✅ I did it today</button>');
    h += '<a class="btn ghost full sm" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Join me in the "' + C[2] + '" challenge this month on the Wealth Path Planner: ' + url) + '">📣 Invite a friend to join</a>';
    var c = k.card(h); c.id = 'gwchal';
    var j = c.querySelector('#gcj'); if (j) j.onclick = function () { G.ch[m] = { id: C[0], at: td(), days: {} }; k.save(); if (window.FX && FX.tick) FX.tick(); k.go('plan') };
    var dd = c.querySelector('#gcd'); if (dd) dd.onclick = function () { ch.days = ch.days || {}; ch.days[td()] = 1; k.save(); var n = Object.keys(ch.days).length; if (n === C[4] && window.FX && FX.win) FX.win('Challenge complete 🏆', C[2]); else if (window.FX && FX.tick) FX.tick(); k.go('plan') };
    // buddy + wins
    var B = G.buddy = G.buddy || {}, lastWin = ((D.journal || []).filter(function (x) { return x.win }).slice(-1)[0] || {}).win || '';
    var wk = '☀️ ' + st.rt + '/7 routine days · ✍️ ' + st.jr + '/7 journal days · 📝 ' + st.eod + '/7 reports' + (ch ? ' · ' + C[1] + ' ' + done + '/' + C[4] + ' challenge days' : '');
    var h2 = '<div class="h2">🤝 My accountability buddy</div><p class="sub">Someone who checks on you, and you on them. Share your streaks every week, never your money.</p>' +
      '<div class="grid2"><input class="in" id="gbn" value="' + esc(B.n || '') + '" placeholder="Buddy\'s name"><input class="in" id="gbp" type="tel" value="' + esc(B.p || '') + '" placeholder="WhatsApp, e.g. 9715…"></div><button class="btn ghost full sm" id="gbs">Save my buddy</button>' +
      (B.p ? '<a class="btn full" style="margin-top:8px" target="_blank" rel="noopener" id="gbw" href="https://wa.me/' + esc(String(B.p).replace(/\D/g, '')) + '?text=' + encodeURIComponent('Hi ' + (B.n || '') + ', my week on the Wealth Path Planner: ' + wk + '. Your turn! 💪') + '">📤 Send my week to ' + esc(B.n || 'my buddy') + '</a>' : '') +
      '<div class="lbl" style="margin-top:14px">🏆 Share a win with Sam</div><p class="sub" style="font-size:12px">Wins inspire others. Sam may share it (first name only) if you say yes.</p><input class="in" id="gwin" value="' + esc(lastWin) + '" placeholder="My win this week"><a class="btn ghost full sm" style="margin-top:6px" target="_blank" rel="noopener" id="gws" href="#">📣 Send my win to Sam</a>';
    var c2 = k.card(h2); c2.id = 'gwbuddy';
    c2.querySelector('#gbs').onclick = function () { B.n = c2.querySelector('#gbn').value.trim().slice(0, 30); B.p = c2.querySelector('#gbp').value.replace(/[^\d+]/g, '').slice(0, 16); k.save(); k.go('plan') };
    var ws = c2.querySelector('#gws'); ws.onclick = function () { var w = c2.querySelector('#gwin').value.trim(); if (!w) { ws.removeAttribute('href'); return false } ws.href = 'https://wa.me/' + (window.PLWA || '971528728248') + '?text=' + encodeURIComponent('Hi Sam, my win this week from the Wealth Path Planner: ' + w + '. You can share it with my first name: yes / no'); return true };
    community(D, k, c, c2, C, m);
    return [c, c2];
  }

  // ---------- shared server (Cloudflare D1): live challenge count, wins wall, buddy finder ----------
  var PLS = '/api/pl/';
  function uid(D) { var G = D.grow = D.grow || {}; if (!G.uid) { var a = '', ch = 'abcdefghijkmnpqrstuvwxyz23456789'; for (var i = 0; i < 16; i++) a += ch[Math.floor(Math.random() * ch.length)]; G.uid = a } return G.uid }
  function me() { return (window.PLAPI && PLAPI.me()) || {} }
  function jget(u, t) { return fetch(PLS + u, t ? { cache: 'no-store', headers: { 'x-pl-t': t } } : { cache: 'no-store' }).then(function (r) { return r.json() }).catch(function () { return null }) }
  function jpost(u, o) { try { if (o && !o.t) { var ss = JSON.parse(localStorage.getItem('pl_s') || 'null'); if (ss && ss.t) o.t = ss.t } } catch (e) {} return fetch(PLS + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }).then(function (r) { return r.json() }).catch(function () { return null }) }
  function chSync(D, m, today) { var ch = ((D.grow || {}).ch || {})[m]; if (!ch) return; jpost('ch', { uid: uid(D), ym: m, cid: ch.id, days: Object.keys(ch.days || {}).length, today: today ? 1 : 0, last: Object.keys(ch.days || {}).sort().pop() || '', name: String(me().name || '').split(' ')[0] }) }
  function community(D, k, c, c2, C, m) {
    var G = D.grow, first = String(me().name || '').split(' ')[0];
    // live count on the challenge card
    var lc = document.createElement('div'); lc.className = 'sub'; lc.style.cssText = 'margin-top:8px;color:#3ce6d2;font-weight:700'; c.appendChild(lc);
    var show = function (j) { if (j && j.ok && j.joined) lc.textContent = '👥 ' + j.joined + ' member' + (j.joined > 1 ? 's' : '') + ' in this challenge · ' + (j.today || 0) + ' ticked today' + (j.done ? ' · ' + j.done + ' at 20+ days' : '') };
    if (G.ch && G.ch[m] && G.chS !== m + ':' + Object.keys(G.ch[m].days || {}).length) { G.chS = m + ':' + Object.keys(G.ch[m].days || {}).length; var tdy = !!(G.ch[m].days || {})[td()]; jpost('ch', { uid: uid(D), ym: m, cid: G.ch[m].id, days: Object.keys(G.ch[m].days || {}).length, today: tdy ? 1 : 0, name: first }).then(show); k.save() }
    else jget('ch?ym=' + m).then(show);
    // post a win to the wall
    var wr = document.createElement('div'); wr.innerHTML = '<button class="btn ghost full sm" id="gwwall" style="margin-top:6px">🏆 Post my win on the wins wall</button><div class="sub" id="gwwm" style="text-align:center"></div>';
    var ws = c2.querySelector('#gws'); ws.parentNode.insertBefore(wr, ws.nextSibling);
    c2.querySelector('#gwwall').onclick = function () { var w = c2.querySelector('#gwin').value.trim(), mm = c2.querySelector('#gwwm'); if (w.length < 3) { mm.textContent = 'Write your win first.'; return } mm.textContent = 'Sending…';
      jpost('wins', { uid: uid(D), name: first, text: w }).then(function (j) { mm.textContent = j && j.ok ? '✅ Sent. It goes on the wall once Sam approves it (first name only).' : j && j.err === 'limit' ? 'You already shared 3 wins today. Try tomorrow.' : 'Couldn\'t send right now. Try again later.'; k.save() }) };
    // buddy finder
    var on = !!G.bListed, p = D.prof || {}, lvN = window.WP && WP.levels ? WP.levels : [];
    var bf = document.createElement('div'); bf.innerHTML = '<div class="lbl" style="margin-top:14px">🔎 Find a buddy in the Planner</div><p class="sub" style="font-size:12px">Members who want a buddy. Only first name, level and goal are shown. Sam introduces you on WhatsApp.</p>' +
      '<button class="btn ' + (on ? 'ghost' : '') + ' full sm" id="gblist">' + (on ? '✅ I\'m listed · tap to remove me' : '🙋 List me: I want a buddy') + '</button><div id="gbfl" style="margin-top:6px"></div>';
    var bs = c2.querySelector('#gbs'); bs.parentNode.insertBefore(bf, (c2.querySelector('#gbw') || bs).nextSibling);
    var lvl = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0));
    c2.querySelector('#gblist').onclick = function () { G.bListed = !on; k.save(); jpost('buddy', G.bListed ? { uid: uid(D), name: first, lv: lvl, goal: (D.goal && D.goal.text) || '', job: p.role || '', em: me().em || '' } : { uid: uid(D), off: 1 }).then(function () { k.go('plan') }) };
    jget('buddy').then(function (j) {
      var L = ((j && j.buddies) || []).filter(function (b) { return b.uid !== G.uid }).slice(0, 12), box = c2.querySelector('#gbfl'); if (!box) return;
      if (!L.length) { box.innerHTML = '<p class="sub" style="font-size:12px">No one listed yet. List yourself and Sam will match you.</p>'; return }
      box.innerHTML = L.map(function (b) { var lv = lvN[b.lv] || {}; return '<div class="pt-row"><span><b style="color:#fff">' + esc(b.name || 'Member') + '</b> · ' + (lv.ic || '') + ' ' + esc(lv.n || '') + (b.job ? ' · ' + esc(b.job) : '') + (b.goal ? '<br><small class="sub">🎯 ' + esc(b.goal) + '</small>' : '') + '</span><a class="btn ghost sm" target="_blank" rel="noopener" style="flex:none;align-self:center" href="https://wa.me/' + (window.PLWA || '971528728248') + '?text=' + encodeURIComponent('Hi Sam, please connect me with ' + (b.name || 'a member') + ' (Planner id ' + b.uid + ') as my accountability buddy. I\'m ' + (me().name || '') + ' (' + (me().em || '') + ').') + '">🤝 Ask Sam</a> <a href="#" data-rep="' + esc(b.uid) + '" data-rt="' + esc((b.name || '') + ': ' + (b.goal || '') + ' ' + (b.job || '')) + '" title="Report" style="color:#ff8a80;font-size:12px;margin-left:6px;text-decoration:none">🚩</a></div>' }).join('');
      [].forEach.call(box.querySelectorAll('[data-rep]'), function (r) { r.onclick = function (e) { e.preventDefault(); if (window.PLREPORT) PLREPORT('buddy', r.getAttribute('data-rep'), r.getAttribute('data-rt')) } });
    });
    // wins wall
    jget('wins').then(function (j) {
      var W = (j && j.wins) || []; if (!W.length) return;
      var c3 = k.card('<div class="h2">🏆 Wins wall</div><p class="sub">Real wins from Planner members. Yours can be next.</p>' + W.slice(0, 10).map(function (w) { return '<div class="pt-row"><span>🎉 <b style="color:#fff">' + esc(w.name || 'A member') + '</b>: ' + esc(w.text) + '</span><small class="sub" style="flex:none">' + esc(String(w.at || '').slice(5, 10)) + ' <a href="#" data-wr="' + w.id + '" data-wt="' + esc((w.name || '') + ': ' + w.text) + '" title="Report" style="color:#ff8a80;text-decoration:none">🚩</a></small></div>' }).join(''));
      c3.id = 'gwwall2';
      [].forEach.call(c3.querySelectorAll('[data-wr]'), function (r) { r.onclick = function (e) { e.preventDefault(); if (window.PLREPORT) PLREPORT('win', r.getAttribute('data-wr'), r.getAttribute('data-wt')) } });
    });
  }
  // admin: community overview, approve wins, buddy requests
  function adminCommunity(k) {
    var t = me().t; if (!t) return; css();
    var c = k.card('<div class="h2">🌐 Community (shared server)</div><p class="sub">Loading…</p>');
    Promise.all([jget('admin', t), jget('wins?all=1', t), jget('buddy?all=1', t)]).then(function (r) {
      var a = r[0], w = (r[1] && r[1].wins) || [], b = (r[2] && r[2].buddies) || [];
      if (!a || !a.ok) { c.innerHTML = '<div class="h2">🌐 Community</div><p class="sub">' + (a && a.err === 'no-db' ? 'The shared database isn\'t connected yet.' : 'Couldn\'t load. Try again in a minute.') + '</p>'; return }
      var lvN = window.WP && WP.levels ? WP.levels : [];
      c.innerHTML = '<div class="h2">🌐 Community (shared server)</div>' +
        '<div class="gmg"><div class="gm">🔥 ' + (a.ch.joined || 0) + '<small>in this month\'s challenge · ' + (a.ch.today || 0) + ' ticked today</small></div><div class="gm">🏆 ' + (a.wins.live || 0) + '<small>wins on the wall · ' + (a.wins.pending || 0) + ' waiting</small></div><div class="gm">🤝 ' + (a.buddies.n || 0) + '<small>members want a buddy</small></div></div>' +
        (a.top && a.top.length ? '<div class="lbl" style="margin-top:12px">Challenge leaders</div>' + a.top.map(function (x) { return '<div class="pt-row"><span>' + esc(x.name || 'Member') + '</span><b>' + x.days + ' days</b></div>' }).join('') : '') +
        '<div class="lbl" style="margin-top:12px">Wins to approve</div>' + (w.filter(function (x) { return !x.ok }).map(function (x) { return '<div class="pt-row"><span><b style="color:#fff">' + esc(x.name) + '</b>: ' + esc(x.text) + '</span><span style="flex:none"><button class="btn sm" data-wa="' + x.id + '">✓</button> <button class="btn ghost sm" data-wd="' + x.id + '">✕</button></span></div>' }).join('') || '<p class="sub">Nothing waiting.</p>') +
        '<div class="lbl" style="margin-top:12px">Want a buddy</div>' + (b.map(function (x) { var lv = lvN[x.lv] || {}; return '<div class="pt-row"><span><b style="color:#fff">' + esc(x.name) + '</b> · ' + (lv.ic || '') + ' ' + esc(lv.n || '') + (x.job ? ' · ' + esc(x.job) : '') + '<br><small class="sub">' + esc(x.em || '') + ' · id ' + esc(x.uid) + (x.goal ? ' · 🎯 ' + esc(x.goal) : '') + '</small></span></div>' }).join('') || '<p class="sub">No one listed yet.</p>');
      [].forEach.call(c.querySelectorAll('[data-wa],[data-wd]'), function (bt) { bt.onclick = function () { var ap = bt.hasAttribute('data-wa'); jpost('wins', { act: ap ? 'approve' : 'delete', id: +(bt.getAttribute('data-wa') || bt.getAttribute('data-wd')), t: t }).then(function () { k.go('admin') }) } });
    });
    return c;
  }

  // admin: who uses the Planner, how long, how often (for store testing, support and the later donation ask)
  function adminUsage(k) {
    var t = me().t; if (!t) return; css();
    var c = k.card('<div class="h2">📊 App usage</div><p class="sub">Loading…</p>');
    // 🐞 problem reports: Sam approves each one before anything is changed (Sam, 14 Dec 2026)
    var BST = { open: '<b style="color:#ffd23f">⏳ Waiting for your review</b>', approved: '<b style="color:#3ce6d2">✅ Approved: fixed tonight (00:00–02:00)</b>', declined: '<b style="color:#ff8a80">✖ Declined</b>', 'need-info': '<b style="color:#ffd23f">❓ Asked for more details</b>', idea: '<b style="color:#b98cff">💡 Saved as an idea</b>', fixed: '<b style="color:#3ce6d2">✅ Fixed</b>', 'not-a-bug': 'ℹ️ Works as designed' };
    var bugBox = function (B) { if (!B.length) return ''; var W = B.filter(function (x) { return !x.st || x.st === 'open' }), O = B.filter(function (x) { return x.st && x.st !== 'open' });
      var row = function (x) { return '<div class="pt-row" data-bid="' + x.id + '" style="display:block' + (x.st && x.st !== 'open' ? ';opacity:.75' : '') + '"><small class="sub">#' + x.id + ' · ' + esc(String(x.at).slice(0, 16).replace('T', ' ')) + ' UTC · screen: ' + esc(x.tab || '') + '</small><div style="color:#fff;font-weight:700;margin:4px 0;white-space:pre-wrap">' + esc(String(x.txt || '').slice(0, 600)) + '</div>' + (x.errs ? '<small class="sub" style="display:block;word-break:break-word">App errors: ' + esc(String(x.errs).slice(0, 200)) + '</small>' : '') +
        '<div class="bgst" style="margin:4px 0">' + (BST[x.st || 'open'] || esc(x.st)) + (x.note ? ' <small class="sub">· ' + esc(x.note) + '</small>' : '') + '</div><input class="in" placeholder="Note for the member (optional)" maxlength="300" value="' + esc(x.note || '') + '" style="margin:4px 0">' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-bst="approved">✅ Approve fix</button><button class="btn ghost sm" data-bst="need-info">❓ Need info</button><button class="btn ghost sm" data-bst="idea">💡 Idea</button><button class="btn ghost sm" data-bst="declined">✖ Decline</button>' + (x.st && x.st !== 'open' ? '<button class="btn ghost sm" data-bst="open">↺ Undo</button>' : '') + '</div></div>' };
      return '<div class="lbl" id="adbugs" style="margin-top:12px;color:' + (W.length ? '#ff8a80' : 'inherit') + '">🐞 Problem reports' + (W.length ? ': ' + W.length + ' waiting for your approval' : '') + '</div><p class="sub" style="font-size:12px">Nothing is changed in the app until you approve it. Approved reports are fixed that night between 00:00 and 02:00 Dubai, checked for Google Play and privacy rules first. Declined ones are left as they are; the member sees the status and your note.</p>' +
        W.map(row).join('') + (O.length ? '<details style="margin-top:6px"><summary class="sub">Already reviewed (' + O.length + ')</summary>' + O.map(row).join('') + '</details>' : '') };
    // 📈 investor numbers: the figures a buyer or investor asks for (Sam, 18 Dec 2026). Counts and percentages only.
    try { (function () {
      var mc = k.card('<div class="h2">📈 Investor numbers</div><p class="sub">Loading…</p>');
      jget('metrics', t).then(function (m) {
        if (!m || !m.ok) { mc.innerHTML = '<div class="h2">📈 Investor numbers</div><p class="sub">Couldn\'t load. Try again in a minute.</p>'; return }
        var pc = function (x) { return x && x.pct != null ? x.pct + '%' : '—' }, sub = function (x) { return x && x.base ? x.back + ' of ' + x.base : 'not enough members yet' };
        var S = m.signups || [], smx = Math.max.apply(null, S.map(function (x) { return x.n }).concat([1])), sTot = S.reduce(function (a2, x) { return a2 + x.n }, 0);
        var FN = { home: 'Home', goals: 'Goals', money: 'Money', port: 'Portfolio', cal: 'Calendar', apps: 'Apps', path: 'Path', future: 'Future', health: 'Health', family: 'Family', studio: 'Studio', school: 'School', set: 'Settings', ba: 'Lead to Deal', astro: 'Astrology', tut: 'Tutorial' }, fnm = function (x) { return FN[x] || (x.charAt(0).toUpperCase() + x.slice(1)) };
        var F = Object.keys(m.feat || {}).sort(function (x, y) { return m.feat[y] - m.feat[x] }).slice(0, 10);
        var P = Object.keys(m.plat || {}).sort(function (x, y) { return m.plat[y] - m.plat[x] });
        var Dd = m.daily || [], dmx = Math.max.apply(null, Dd.map(function (x) { return x.n }).concat([1]));
        var bars = function (L, val, mx, lab) { return '<div style="display:flex;align-items:flex-end;gap:3px;height:90px;margin:6px 0 2px">' + L.map(function (x) { var v = val(x); return '<div title="' + esc(lab(x) + ': ' + v) + '" style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><small style="font-size:9px;color:#9fb3d1">' + (v || '') + '</small><i style="display:block;width:100%;height:' + Math.max(2, v / mx * 70) + 'px;border-radius:3px 3px 0 0;background:#ffd23f"></i></div>' }).join('') + '</div>' };
        var nice2 = function (d) { var x = new Date(d + 'T12:00:00'); return x.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getMonth()] };
        mc.innerHTML = '<div class="h2">📈 Investor numbers</div><p class="sub">The numbers a buyer or investor asks for. Counts only: no names, money or personal details.</p>' +
          '<div class="gmg"><div class="gm">👥 ' + m.total + '<small>members so far</small></div><div class="gm">🟢 ' + m.dau + '<small>used it today</small></div><div class="gm">📅 ' + m.wau + '<small>weekly users</small></div><div class="gm">🗓️ ' + m.mau + '<small>monthly users</small></div></div>' +
          '<div class="gmg"><div class="gm">🔁 ' + (m.stick != null ? m.stick + '%' : '—') + '<small>of monthly users came this week</small></div><div class="gm">⏱️ ' + m.minsPerWau + ' min<small>a week per weekly user</small></div></div>' +
          '<div class="lbl" style="margin-top:12px">Come back rate</div>' +
          '<div class="pt-row"><span>After 1 day<br><small class="sub">' + sub(m.ret.d1) + '</small></span><b style="color:#ffd23f">' + pc(m.ret.d1) + '</b></div>' +
          '<div class="pt-row"><span>After 7 days<br><small class="sub">' + sub(m.ret.d7) + '</small></span><b style="color:#ffd23f">' + pc(m.ret.d7) + '</b></div>' +
          '<div class="pt-row"><span>After 30 days<br><small class="sub">' + sub(m.ret.d30) + ' · finance apps average about 4–5%</small></span><b style="color:#ffd23f">' + pc(m.ret.d30) + '</b></div>' +
          '<div class="lbl" style="margin-top:12px">New members a week · ' + sTot + ' in 12 weeks</div>' + bars(S, function (x) { return x.n }, smx, function (x) { return 'Week of ' + nice2(x.w) }) +
          '<div class="row" style="justify-content:space-between;font-size:10.5px;color:#9fb3d1"><span>' + (S[0] ? nice2(S[0].w) : '') + '</span><span>this week</span></div>' +
          '<div class="lbl" style="margin-top:12px">People using it each day · last 30 days</div>' + bars(Dd, function (x) { return x.n }, dmx, function (x) { return nice2(x.d) }) +
          '<div class="lbl" style="margin-top:12px">What monthly users open</div>' + (F.length ? F.map(function (f2) { return '<div style="margin:5px 0"><div class="row" style="justify-content:space-between;font-size:13px"><span>' + esc(f2) + '</span><b>' + m.feat[f2] + '%</b></div><div style="height:7px;border-radius:5px;background:rgba(255,255,255,.07);overflow:hidden"><i style="display:block;height:100%;width:' + Math.min(100, m.feat[f2]) + '%;background:#4d9fff"></i></div></div>' }).join('') : '<p class="sub">Not enough use yet.</p>') +
          '<div class="lbl" style="margin-top:12px">Devices</div><p class="sub">' + P.map(function (x) { return esc(x) + ': ' + m.plat[x] }).join(' · ') + '</p>' +
          '<button class="btn full" id="mcp" style="margin-top:10px">📋 Copy for my pitch</button><p class="sub" id="mcpm" style="font-size:12px"></p>';
        var txt = 'Wealth Path Planner, ' + nice2(m.at.slice(0, 10)) + ' ' + m.at.slice(0, 4) + ':\n• ' + m.total + ' members, ' + sTot + ' joined in the last 12 weeks\n• ' + m.mau + ' monthly users, ' + m.wau + ' weekly users, ' + m.dau + ' today\n• ' + (m.stick != null ? m.stick + '% of monthly users come back each week\n• ' : '') + m.minsPerWau + ' minutes a week per weekly user\n• Come back after 7 days: ' + pc(m.ret.d7) + '; after 30 days: ' + pc(m.ret.d30) + ' (finance apps average about 4–5%)\n• Most used: ' + F.slice(0, 5).map(function (f2) { return fnm(f2) + ' ' + m.feat[f2] + '%' }).join(', ');
        mc.querySelector('#mcp').onclick = function () { try { navigator.clipboard.writeText(txt); mc.querySelector('#mcpm').textContent = '✅ Copied. Paste it into your slides or WhatsApp.' } catch (e) { mc.querySelector('#mcpm').textContent = txt } };
      });
    })() } catch (e) {}
    jget('usage', t).then(function (a) {
      if (!a || !a.ok) { c.innerHTML = '<div class="h2">📊 App usage</div><p class="sub">Couldn\'t load. Try again in a minute.</p>'; return }
      // 🏆 most engaged members and the donation ask (Sam, 8 Dec 2026)
      try {
        var R = a.rank || [], dd = a.donDays || 180, rc = k.card('<div class="h2">🏆 Most engaged members</div><p class="sub">Ranked by days active, time spent and how many parts of the Planner they use (Goals, Money, Portfolio, Calendar, Studio, School…). Score = days × 2 + minutes ÷ 10 (max 300) + features used × 10.</p>' +
          (R.length ? R.slice(0, 30).map(function (x) { return '<div class="pt-row"><span><b style="color:#fff">#' + x.rank + ' ' + esc(x.name || String(x.em).split('@')[0]) + '</b>' + (x.top ? ' <span class="chip">top</span>' : '') + '<br><small class="sub">' + x.days + ' days · ' + x.mins + ' min · ' + x.feats + ' features · member ' + x.since + ' days' + (x.since >= dd ? (x.top || (x.days >= 45 && x.feats >= 6) ? ' · 💛 donation ask on' : '') : ' · ask from day ' + dd) + '</small></span><b style="color:#ffd23f">' + x.score + '</b></div>' }).join('') : '<p class="sub">No members yet.</p>') +
          '<div class="lbl" style="margin-top:14px">💛 Donation link</div><p class="sub" style="font-size:12px">Top members (top quarter, or 45+ active days and 6+ features) see a friendly donation message once a month after ' + dd + ' days as members. It stays off until you add a link (Ziina, PayPal, Stripe, Buy Me a Coffee…). Not shown inside the Google Play app, where Google requires its own billing.</p>' +
          '<input class="in" id="donl" placeholder="https://…" value="' + esc(a.don || '') + '"><button class="btn full sm" id="dons" style="margin-top:8px">Save donation link</button><p class="sub" id="donm"></p>');
        rc.querySelector('#dons').onclick = function () { var v = rc.querySelector('#donl').value.trim(); rc.querySelector('#donm').textContent = 'Saving…';
          fetch('/api/pl/donlink', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: t, v: v }) }).then(function (r) { return r.json() }).catch(function () { return null }).then(function (j) { rc.querySelector('#donm').textContent = j && j.ok ? (v ? '✅ Saved. Eligible members will see the message.' : '✅ Removed. The donation message is off.') : 'Could not save: use a full https:// link.' }) };
      } catch (e) {}
      var U = a.users || [], T = a.tot || {}, mn = function (s) { s = Math.round((+s || 0) / 60); return s < 60 ? s + ' min' : Math.floor(s / 60) + ' h ' + (s % 60) + ' min' };
      var ago = function (iso) { var d = Math.floor((Date.now() - new Date(iso)) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago' };
      var reg = U.filter(function (u) { return u.days >= 10 && u.secs >= 7200 }).length;
      var D30 = a.daily || [], mx = Math.max.apply(null, D30.map(function (d) { return d.users }).concat([1]));
      c.innerHTML = '<div class="h2">📊 App usage</div><p class="sub">Counted while the Planner is open and being used (idle time is not counted).</p>' +
        '<div class="gmg"><div class="gm">👥 ' + (T.users || 0) + '<small>people have used it</small></div><div class="gm">🟢 ' + (T.a7 || 0) + '<small>used it in the last 7 days</small></div><div class="gm">📅 ' + (T.a30 || 0) + '<small>in the last 30 days</small></div><div class="gm">⭐ ' + reg + '<small>regulars (10+ days, 2+ h)</small></div></div>' +
        (D30.length ? '<div class="lbl" style="margin-top:12px">People per day (30 days)</div><div style="display:flex;align-items:flex-end;gap:2px;height:60px">' + D30.map(function (d) { return '<div title="' + d.day + ': ' + d.users + '" style="flex:1;background:#f5b800;border-radius:2px;height:' + Math.max(4, Math.round(d.users / mx * 60)) + 'px"></div>' }).join('') + '</div>' : '') +
        ((a.dels || []).length ? '<div class="lbl" style="margin-top:12px;color:#ff8a80">🗑️ Account deletions to finish (' + a.dels.length + ')</div><p class="sub" style="font-size:12px">Their Planner data is already wiped. Remove their row from the members sheet, then tick done. Finish within 30 days.</p>' + a.dels.map(function (d) { return '<div class="pt-row"><span><b style="color:#fff">' + esc(d.name || '') + '</b> <small>' + esc(d.em) + ' · asked ' + ago(d.at) + '</small></span><button class="btn sm" data-dd="' + esc(d.em) + '">✓ Done</button></div>' }).join('') : '') +
        ((a.reports || []).length ? '<div class="lbl" style="margin-top:12px;color:#ff8a80">🚩 Reports to review (' + a.reports.length + ')</div><p class="sub" style="font-size:12px">Review within 48 hours. Remove the listing if it breaks the rules, then tick done.</p>' + a.reports.map(function (r) { return '<div class="pt-row"><span><b style="color:#fff">' + esc(r.kind) + '</b> <small>' + ago(r.at) + ' · ' + esc(r.why || '') + '</small><br><small>' + esc((r.text || '').slice(0, 160)) + '</small></span><span style="display:flex;gap:6px;flex-direction:column">' + (r.kind === 'buddy' ? '<button class="btn ghost sm" data-rx="' + r.id + '" data-ru="' + esc(r.ref) + '">Remove</button>' : '') + '<button class="btn sm" data-rd="' + r.id + '">✓ Done</button></span></div>' }).join('') : '') +
        bugBox(a.bugs || []) +
        '<div class="lbl" style="margin-top:12px">Members (most recent first)</div>' +
        (U.length ? U.slice(0, 100).map(function (u) { return '<div class="pt-row"><span><b style="color:#fff">' + esc(u.name || u.em.split('@')[0]) + '</b> <small>' + esc(u.em) + (u.plat ? ' · ' + esc(u.plat) : '') + (u.mail ? '' : ' · 📭 unsubscribed') + '</small><br><small>' + u.days + ' days · ' + mn(u.secs) + ' in total · last 7 days: ' + u.d7 + ' days, ' + mn(u.s7) + '</small></span><b style="white-space:nowrap">' + ago(u.last) + '</b></div>' }).join('') : '<p class="sub">No one yet. Numbers start from today.</p>') +
        '<details style="margin-top:12px"><summary class="sub">🔑 Email script key</summary><p class="sub" style="word-break:break-all">' + esc(a.key || '') + '</p><p class="sub" style="font-size:12px">Paste this into the Planner email script (MAIL_KEY). Keep it private.</p></details>';
      [].forEach.call(c.querySelectorAll('[data-rd],[data-rx]'), function (bt) { bt.onclick = function () { bt.disabled = true; var o = { t: t, id: +(bt.getAttribute('data-rd') || bt.getAttribute('data-rx')) }; if (bt.hasAttribute('data-rx')) o.removeBuddy = bt.getAttribute('data-ru'); jpost('repdone', o).then(function (j) { if (j && j.ok) bt.closest('.pt-row').remove(); else bt.disabled = false }) } });
      fetch('/planner/bugs.json?t=' + Date.now()).then(function (r) { return r.json() }).catch(function () { return {} }).then(function (F) { [].forEach.call(c.querySelectorAll('[data-bid]'), function (row) { var f = (F || {})[row.getAttribute('data-bid')]; if (f && f.st && BST[f.st]) { var e = row.querySelector('.bgst'); if (e) e.innerHTML = BST[f.st] + (f.note ? ' <small class="sub">· ' + esc(f.note) + '</small>' : '') } }) });
      if (location.hash === '#adbugs') setTimeout(function () { var e = document.getElementById('adbugs'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 300);
      [].forEach.call(c.querySelectorAll('[data-bst]'), function (bt) { bt.onclick = function () { var row = bt.closest('[data-bid]'), id = +row.getAttribute('data-bid'), st = bt.getAttribute('data-bst'), nt = (row.querySelector('input') || {}).value || '';
        [].forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = true });
        jpost('bugset', { t: t, id: id, st: st, note: nt }).then(function (j) { [].forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = false }); if (j && j.ok) { row.querySelector('.bgst').innerHTML = BST[st] || st; row.style.opacity = st === 'open' ? '1' : '.75'; try { window.PLBUGN && PLBUGN() } catch (e) {} } }) } });
      [].forEach.call(c.querySelectorAll('[data-dd]'), function (bt) { bt.onclick = function () { bt.disabled = true; jpost('deldone', { t: t, em: bt.getAttribute('data-dd') }).then(function (j) { if (j && j.ok) bt.closest('.pt-row').remove(); else bt.disabled = false }) } });
    });
    return c;
  }

  // ---------- 6 · Like a teacher: monthly report card, and SamAI answers from your own numbers ----------
  function grade(p) { return p >= 90 ? 'A+' : p >= 75 ? 'A' : p >= 60 ? 'B' : p >= 40 ? 'C' : p >= 20 ? 'D' : 'E' }
  function monthDays(m) { var y = +m.slice(0, 4), mo = +m.slice(5, 7), n = new Date(y, mo, 0).getDate(), o = [], lim = m === ym() ? +td().slice(8, 10) : n; for (var i = 1; i <= lim; i++) o.push(m + '-' + (i < 10 ? '0' : '') + i); return o }
  function report(D, m) {
    var ds = monthDays(m), n = ds.length || 1, rl = (D.routine && D.routine.log) || {}, jr = D.journal || [], ud = D.useDays || {}, G = D.grow || {};
    var inc = income(D), tgt = +(D.goal && D.goal.mo) || Math.round(inc * 0.1), sv = ((D.money && D.money.saved) || []).filter(function (x) { return x.m === m }).reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
    var occ = function (e, d) { if (e.date === d) return true; if (!e.rep || d < e.date || (e.until && d > e.until)) return false; if (e.rep === 'd') return true; if (e.rep === 'w') return new Date(d + 'T12:00:00').getDay() === new Date(e.date + 'T12:00:00').getDay(); return false };
    var cal = [], cd = 0; (D.cal || []).forEach(function (e) { if (!e.date) return; ds.forEach(function (d) { if (occ(e, d)) { cal.push(e); if (e.rep ? (e.dl || {})[d] : e.done) cd++ } }) });   // repeating steps count once per day they are due
    var ch = (G.ch || {})[m], chd = ch ? Object.keys(ch.days || {}).length : 0, sch = Object.keys(G.school || {}).filter(function (k) { return (G.school[k].pass || '').slice(0, 7) === m }).length;
    var R = [['🏦', 'Saving', tgt ? Math.min(100, sv / tgt * 100) : (sv ? 100 : 0), 'AED ' + fmt(sv) + (tgt ? ' of AED ' + fmt(tgt) : ''), 'Save on payday first: split it the moment it lands.'],
      ['☀️', 'Habits', ds.filter(function (d) { return (rl[d] || []).length }).length / n * 100, ds.filter(function (d) { return (rl[d] || []).length }).length + ' of ' + n + ' routine days', 'Tick one routine item every morning, even on busy days.'],
      ['✍️', 'Reflection', jr.filter(function (j) { return ds.indexOf(j.date) >= 0 && (j.win || j.grat || j.lesson) }).length / n * 100, jr.filter(function (j) { return ds.indexOf(j.date) >= 0 && (j.win || j.grat || j.lesson) }).length + ' journal days', 'Two minutes before bed: one win, one thank-you, one lesson.'],
      ['🎯', 'Goal steps', cal.length ? cd / cal.length * 100 : 0, cd + ' of ' + cal.length + ' calendar steps done', 'Plan 3 steps every Sunday and do them Monday to Wednesday.'],
      ['📅', 'Consistency', ds.filter(function (d) { return ud[d] }).length / n * 100, ds.filter(function (d) { return ud[d] }).length + ' of ' + n + ' days in the Planner', 'Open your Planner once a day: 2 minutes is enough.'],
      ['🎓', 'Learning', Math.min(100, sch * 50 + chd / 20 * 50), (sch ? sch + ' lesson passed · ' : '') + chd + ' challenge days', 'Take this level\'s 3-question quiz on Path.']];
    var avg = R.reduce(function (t, r) { return t + r[2] }, 0) / R.length, low = R.slice().sort(function (a, b) { return a[2] - b[2] })[0];
    return { R: R, avg: avg, low: low, m: m };
  }
  function reportHTML(rp, title) {
    return '<div class="h2">📊 ' + title + '</div><div class="row" style="gap:12px;align-items:center;margin:8px 0"><div style="font:900 44px Montserrat,system-ui,sans-serif;color:#ffd23f">' + grade(rp.avg) + '</div><div class="sub">Overall ' + Math.round(rp.avg) + '%</div></div>' +
      rp.R.map(function (r) { return '<div class="pt-row"><span>' + r[0] + ' ' + r[1] + '<br><small class="sub">' + esc(r[3]) + '</small></span><b style="font-size:18px;color:' + (r[2] >= 60 ? '#3ce6d2' : r[2] >= 40 ? '#ffd23f' : '#ff8fb0') + '">' + grade(r[2]) + '</b></div>' }).join('') +
      '<div class="ob-tip" style="margin-top:10px">🎓 <b>' + (rp.m === ym() ? 'This month' : 'Next month') + ', improve ' + rp.low[1].toLowerCase() + ':</b> ' + esc(rp.low[4]) + '</div>';
  }
  function reportCard(D, k) { css(); if (window.ONB && ONB.css) ONB.css(); var c = k.card(reportHTML(report(D, ym()), 'My report card · ' + new Date().toLocaleString('en-US', { month: 'long' }) + ' so far')); c.id = 'gwrep'; return c }
  function reportHome(D, k) {
    var d = +td().slice(8, 10), G = D.grow = D.grow || {}, pm = new Date(); pm.setDate(1); pm.setMonth(pm.getMonth() - 1); var m = pm.toISOString().slice(0, 7);
    if (d > 5 || (G.repSeen || '') === m || !(D.created && D.created < m + '-28')) return null; css(); if (window.ONB && ONB.css) ONB.css();
    var c = k.card(reportHTML(report(D, m), 'Your report card · ' + pm.toLocaleString('en-US', { month: 'long', year: 'numeric' })) + '<button class="btn full" id="grpok" style="margin-top:10px">👍 Got it, new month, new start</button>');
    c.id = 'hrep'; c.querySelector('#grpok').onclick = function () { G.repSeen = m; k.save(); c.remove() }; return c;
  }
  // SamAI answers common questions from the member's own numbers (no guessing: says what is missing)
  function answers(D) {
    var inc = income(D), ex = expenses(D), cash = ((D.port && D.port.assets) || []).filter(function (a) { return a.cat === 'bank' }).reduce(function (t, a) { return t + (+a.v || 0) }, 0), S = (D.port && D.port.set) || {}, rp = report(D, ym());
    var pin = null; if (window.PORT && PORT.pin) ['', 'fun', 'mile', 'phone'].some(function (v) { var x = PORT.pin(D, v || undefined); if (x && x.when) { pin = x; return true } }); var ld = D.ladder || {}, nextR = ['m', 'y', '3', '5', '10'].filter(function (k) { return !ld[k] })[0];
    var top = ((D.money && D.money.exp) || []).slice().sort(function (a, b) { return (+b.v || 0) - (+a.v || 0) }).slice(0, 3);
    var price = +S.price || 1000000, need = price * ((+S.dep || 20) / 100) + price * 0.04;
    return [
      ['⏳ When will I reach my number?', pin && pin.when ? 'At your current pace, around ' + pin.when.toLocaleString('en-US', { month: 'long', year: 'numeric' }) + ' (' + Math.round(pin.pct * 100) + '% there today). Open 🔮 Future to see the funnel.' : 'I need your target and monthly saving first. Set them in 🔮 Future › My number.'],
      ['🏦 How much should I save each month?', inc ? 'Aim for at least 10% (AED ' + fmt(inc * 0.1) + '). Your full split sends 60% to savings and investing: AED ' + fmt(inc * 0.6) + ' a month.' : 'Add your monthly income in 💰 Money first.'],
      ['🏠 Can I afford a property?', 'For an AED ' + fmt(price) + ' property you need about AED ' + fmt(need) + ' in cash (deposit + 4% DLD). You have AED ' + fmt(cash) + (cash >= need ? '. ✅ You have it. Talk to Sam about which projects fit.' : ': AED ' + fmt(need - cash) + ' to go. Many off-plan plans need less to book.')],
      ['🛡️ Am I safe if my income stops?', ex ? 'Your cash covers ' + (cash / ex).toFixed(1) + ' months of expenses. ' + (cash / ex >= 6 ? '✅ Well protected.' : 'Aim for 6 months: AED ' + fmt(Math.max(0, ex * 6 - cash)) + ' to go.') : 'Add your monthly expenses in 💰 Money first.'],
      ['💸 Where does my money go?', top.length ? 'Your biggest costs: ' + top.map(function (x) { return x.n + ' AED ' + fmt(x.v) }).join(', ') + '. Pick one you can cut by 10% and invest the difference.' : 'List your expenses in 💰 Money and I\'ll show the biggest.'],
      ['🎯 What should I do next?', (nextR ? 'Write the next rung of your goal ladder on Home. ' : '') + 'Your weakest area this month is ' + rp.low[1].toLowerCase() + ': ' + rp.low[4]]];
  }
  function ask(D, k) {
    css(); var A = answers(D), c = k.card('<div class="h2">💬 Ask SamAI</div><p class="sub">Answers from your own numbers. Tap a question.</p>' + A.map(function (a, i) { return '<button class="ob-o" data-ga="' + i + '" style="font-size:14px">' + esc(a[0]) + '</button><div class="ob-tip" id="gaa' + i + '" style="display:none"></div>' }).join(''));
    c.id = 'hask'; if (window.ONB && ONB.css) ONB.css();
    [].forEach.call(c.querySelectorAll('[data-ga]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-ga'), box = c.querySelector('#gaa' + i), open = box.style.display !== 'none'; [].forEach.call(c.querySelectorAll('[id^=gaa]'), function (x) { x.style.display = 'none' }); if (!open) { box.textContent = A[i][1]; box.style.display = ''; speak(A[i][1].replace(/[^\w\s.,%:()'-]/g, ' ')) } } });
    return c;
  }

  // ---------- 7 · Connections: the evening journal also closes today's steps and the challenge day ----------
  function jrLink(D, k) {
    css(); var t = td(), cal = (D.cal || []).filter(function (e) { return e.date && e.date <= t && !e.done && !e.rep }).slice(0, 6), G = D.grow = D.grow || {}, C = chalOf(), ch = (G.ch || {})[ym()];
    if (!cal.length && !(ch && !(ch.days || {})[t])) return null;
    var c = k.card('<div class="h2">✅ Also done today?</div><p class="sub">Tick what you finished. It counts in Calendar, your Sunday review and your report card.</p>' +
      cal.map(function (e) { return '<label class="li" style="cursor:pointer"><input type="checkbox" data-gjc="' + esc(e.id) + '" style="width:20px;height:20px;margin-right:8px"><span class="tx">' + esc(e.title) + (e.date < t ? '<br><small class="sub" style="color:#ffd23f">from ' + esc(e.date) + '</small>' : '') + '</span></label>' }).join('') +
      (ch && !(ch.days || {})[t] ? '<label class="li" style="cursor:pointer"><input type="checkbox" data-gjh="1" style="width:20px;height:20px;margin-right:8px"><span class="tx">' + C[1] + ' Challenge: ' + esc(C[2]) + '</span></label>' : ''));
    c.id = 'gwjl';
    [].forEach.call(c.querySelectorAll('[data-gjc]'), function (b) { b.onchange = function () { var e = (D.cal || []).filter(function (x) { return x.id === b.getAttribute('data-gjc') })[0]; if (e) { e.done = b.checked; k.save(); if (b.checked && window.FX && FX.tick) FX.tick() } } });
    var h = c.querySelector('[data-gjh]'); if (h) h.onchange = function () { ch.days = ch.days || {}; if (h.checked) ch.days[t] = 1; else delete ch.days[t]; k.save(); if (h.checked && window.FX && FX.tick) FX.tick() };
    return c;
  }

  window.GROW = { unsplit: unsplit, adminCommunity: adminCommunity, adminUsage: adminUsage, jrLink: jrLink, reportCard: reportCard, reportHome: reportHome, ask: ask, report: report, boost: boost, guru: guru, welcomeBack: welcomeBack, safety: safety, docAlert: docAlert, familyGoals: familyGoals, rule: rule, review: review, weekStats: weekStats, school: school, splitCard: splitCard, paydayCard: paydayCard, queue: queue };
})();
