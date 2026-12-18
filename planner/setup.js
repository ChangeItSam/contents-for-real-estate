/* SETUP — the first-time setup questionnaire (Sam, 17 Dec 2026).
   One guided session, chatty and pre-filled, that walks a member through everything once:
   ⚡ Quick (about 5 min): 4 goals (1/3/5/10 years) · Ultimate goal (financial freedom) · a health goal.
   🧭 Full (about 20 min): first "Where I am today & my dream life" (money, what I own and owe, back home, children,
   retirement: the DREAM test, which also fills Money and Portfolio), then the same goals, Ultimate goal and health.
   Every step can be paused; the place is kept. Until it's finished: a card on Home and a pop-up each time the app opens. */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var fm = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var num = function (v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 };
  var nm = function () { return (window.PLFIRST && PLFIRST()) || '' };
  var td = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  var ST = function (D) { return D.setup = D.setup || { done: {} } };
  var PS = function (D) { D.port = D.port || {}; return D.port.set = D.port.set || {} };
  var STEPS = { dream: ['📍', 'Where I am today & my dream life', 'Your money, what you own and owe, family and the life you want. I\'ll fill your Money and Portfolio for you.', '12 min'],
    goals: ['🎯', 'My 4 goals', '1, 3, 5 and 10 years, with 5 numbers each.', '3 min'],
    ult: ['🏁', 'My Ultimate Goal', 'Financial freedom: when work becomes optional, and the number that gets you there.', '2 min'],
    health: ['💪', 'My health goal', 'The energy to make it all happen.', '1 min'] };
  function order(D) { return ST(D).mode === 'full' ? ['dream', 'goals', 'ult', 'health'] : ['goals', 'ult', 'health'] }
  // what's already there counts as done, so existing members only fill the gaps
  function auto(D) { var s = ST(D), S = PS(D), G = [].concat(D.goal && String(D.goal.text || '').trim() ? [D.goal] : [], D.goals || []);
    if (!s.done.goals && (D.starter || G.length >= 3)) s.done.goals = 1;
    if (!s.done.ult && (+S.target > 0 || S.ugoal)) s.done.ult = 1;
    if (!s.done.health && G.some(function (g) { return g.cat === 'health' || /health|fit|weight|steps|workout|gym/i.test(g.text || '') })) s.done.health = 1;
    if (!s.done.dream && S.dream) s.done.dream = 1; return s }
  function left(D) { var s = auto(D); return order(D).filter(function (k) { return !s.done[k] }) }
  function finished(D) { var s = ST(D); return !!s.fin || (!!s.mode && !left(D).length) }
  // ---------- the guide ----------
  function run(D, k, from) {
    var s = auto(D), o = document.getElementById('setupw'); if (o) o.remove(); o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'setupw';
    var close = function () { o.remove() }, sv = function () { try { k.save() } catch (e) {} };
    var next = function () { var L = left(D); if (!L.length) { s.fin = td(); sv(); draw('end'); return } o.remove(); step(L[0]) };
    var step = function (id) {
      var back = function () { auto(D); sv(); run(D, k, 'step') };
      if (id === 'goals') { if (!window.STARTER) { s.done.goals = 1; return back() } STARTER.run(D, k, (D.prof && D.prof.role) || '', function () { if (D.starter) s.done.goals = 1; back() }) }
      else if (id === 'dream') { if (!window.PLDREAMGO) { s.done.dream = 1; return back() } PLDREAMGO(); var seen = 0, w = setInterval(function () { if (document.querySelector('.ob-wel')) { seen = 1; return } if (!seen) return; clearInterval(w); auto(D); back() }, 700) }   // the Future tab's dream test: it also fills Money and Portfolio
      else if (id === 'ult') ult(D, k, back);
      else if (id === 'health') health(D, k, back) };
    var draw = function (scr) {
      var L = order(D), dn = L.filter(function (x) { return s.done[x] }).length, n = nm();
      var h = '<div style="text-align:left;max-height:calc(100dvh - 40px);overflow:auto;overscroll-behavior:contain"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">🧭 Let\'s set up your plan</h2><button type="button" class="btn ghost sm" data-wx style="flex:none">✕</button></div>';
      if (scr === 'end') h += '<div style="font-size:46px;text-align:center;margin:10px 0">🎉</div><p style="text-align:center"><b>All set' + (n ? ', ' + esc(n) : '') + '!</b> Your goals, Ultimate Goal and health goal are ready, and you\'ll see them in Goals and on your goal meter.</p><p class="sub" style="text-align:center">Everything is an example to start from. As you log your days, change the numbers to what you really do.</p><button class="btn full" data-wgo="plan">🎯 See my goals</button>';
      else if (!s.mode) h += '<p>Hi' + (n ? ' ' + esc(n) : '') + ' 👋 I\'m your Wealth Path coach. Let\'s set up your plan together, so I can help with your goals, your money, your future and your portfolio.</p><p class="sub" style="font-size:13px">I\'ve pre-filled example answers everywhere, so you can mostly just tap Next. You can stop any time and I\'ll keep your place.</p>' +
        '<button class="btn ghost full" data-wm="quick" style="margin-top:6px;text-align:left;padding:12px 14px">⚡ I\'m in a hurry: just the essentials<br><small style="font-weight:600">About 5 minutes · your goals, Ultimate Goal and health. That\'s enough to get started, and you can fill in your money and portfolio later.</small></button>' +
        '<button class="btn full" data-wm="full" style="margin-top:8px;text-align:left;padding:12px 14px">🧭 I have time now: set up everything ⭐<br><small style="font-weight:600">About 20 minutes · also your income, spending, what you own and owe, back home, children and retirement. I\'ll fill your Money and Portfolio for you.</small></button>' +
        '<p class="sub" style="font-size:12.5px;margin-top:10px">💡 If you have the time now, answer all of it. The more I understand about you, the better the whole system works for you, and the more it can help you achieve, whatever your goal is: more sales, a bigger bonus, more commission or more savings.</p>' +
        '<p class="sub" style="font-size:12.5px">💾 Every answer saves the moment you type it. Something came up? Just close it, and you\'ll continue from the same question next time.</p>';
      else h += '<p>' + (dn ? 'Nice progress' + (n ? ', ' + esc(n) : '') + '! ' : '') + 'Here\'s your setup. <b>' + dn + ' of ' + L.length + ' done.</b></p><div style="height:8px;border-radius:6px;background:rgba(150,130,90,.2);overflow:hidden;margin:6px 0 12px"><div style="height:100%;width:' + Math.round(dn / L.length * 100) + '%;background:#F3C448"></div></div>' +
        L.map(function (x) { var S2 = STEPS[x], ok = s.done[x]; return '<button type="button" class="li" data-ws="' + x + '" style="width:100%;text-align:left;border:0;background:none;cursor:pointer;gap:10px;opacity:' + (ok ? .65 : 1) + '"><span style="font-size:24px">' + (ok ? '✅' : S2[0]) + '</span><span class="tx" style="flex:1"><b>' + S2[1] + '</b><br><small class="sub">' + S2[2] + '</small></span><small class="sub" style="flex:none">' + (ok ? 'done' : S2[3]) + '</small></button>' }).join('') +
        '<button class="btn full" data-wn style="margin-top:10px">' + (dn ? 'Continue ›' : 'Start ›') + '</button>' +
        (s.mode === 'quick' ? '<button class="btn ghost sm full" data-wm="full" style="margin-top:6px">🧭 Add money & portfolio too (Full setup)</button>' : '') +
        '<p class="sub" style="font-size:12px;margin-top:8px">⏸️ In a hurry? Close this, and I\'ll remind you on Home. Money and Portfolio can be filled any time in their tabs.</p>';
      h += '</div>'; o.innerHTML = h;
      [].forEach.call(o.querySelectorAll('[data-wx]'), function (b) { b.onclick = close });
      [].forEach.call(o.querySelectorAll('[data-wm]'), function (b) { b.onclick = function () { s.mode = b.getAttribute('data-wm'); s.at = s.at || td(); sv(); draw() } });
      [].forEach.call(o.querySelectorAll('[data-ws]'), function (b) { b.onclick = function () { o.remove(); step(b.getAttribute('data-ws')) } });
      var wn = o.querySelector('[data-wn]'); if (wn) wn.onclick = next;
      var wg = o.querySelector('[data-wgo]'); if (wg) wg.onclick = function () { o.remove(); k.go('plan') };
    };
    draw(); document.body.appendChild(o);
  }
  // ---------- 🏁 Ultimate Goal (quick): 4 questions → the freedom number ----------
  function ult(D, k, back) {
    var S = PS(D), A = (S.dream || (S.dreamDraft && S.dreamDraft.A) || {}), M = D.money || {}, spend = (M.exp || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) || +A.spendNow || 15000;
    var v = ST(D).ud || { age: +A.age || 35, ret: +A.ret || (S.ff && +S.ff.ret) || 55, now: spend, free: Math.round(Math.max(spend * 1.5, 20000) / 1000) * 1000 }, o = document.createElement('div'); o.className = 'ob-wel';
    var keep = function () { ST(D).ud = v; try { k.save() } catch (e) {} };   // 💾 saved as they type
    var draw = function () { var yrs = Math.max(1, v.ret - v.age), FI = v.free * 12 * 25, by = new Date().getFullYear() + yrs;
      o.innerHTML = '<div style="text-align:left;max-height:calc(100dvh - 40px);overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🏁 My Ultimate Goal</h2><button type="button" class="btn ghost sm" data-ux>✕</button></div>' +
        '<p>Your Ultimate Goal is <b>financial freedom</b>: the day your investments and passive income pay your bills, and work becomes a choice. 4 quick questions 👇</p>' +
        [['age', 'How old are you?', 'e.g. 35'], ['ret', 'At what age should work become optional?', 'e.g. 55'], ['now', 'What do you spend in a month now? (AED)', 'e.g. 15,000'], ['free', 'In freedom, how much would you like coming in every month without working? (AED)', 'e.g. 30,000 (travel, family, a comfortable life)']].map(function (q) { return '<label class="lbl">' + q[1] + '</label><input class="in" inputmode="numeric" data-uq="' + q[0] + '" placeholder="' + q[2] + '" value="' + fm(v[q[0]]) + '">' }).join('') +
        '<div class="li" style="flex-direction:column;align-items:stretch;margin-top:10px;background:rgba(243,196,72,.1);border-radius:12px;padding:10px"><small class="sub">Your Ultimate Goal number</small><b style="font-size:24px;color:#B8860B">AED ' + fm(FI) + '</b><small class="sub">AED ' + fm(v.free) + ' a month × 12 × 25, by ' + by + ' (age ' + v.ret + '). The "× 25" is the common 4% rule: wealth that can pay you about 4% a year.</small></div>' +
        '<p class="sub" style="font-size:12px">ℹ️ A rough guide to start from, not financial advice. You can change it any time in Future.</p><button class="btn full" data-uok style="margin-top:8px">✅ Set my Ultimate Goal</button></div>';
      [].forEach.call(o.querySelectorAll('[data-uq]'), function (e) { e.oninput = function () { v[e.getAttribute('data-uq')] = num(e.value); keep() }; e.onchange = function () { v[e.getAttribute('data-uq')] = num(e.value); keep(); draw() } });
      o.querySelector('[data-ux]').onclick = function () { o.remove(); back() };
      o.querySelector('[data-uok]').onclick = function () { [].forEach.call(o.querySelectorAll('[data-uq]'), function (e) { v[e.getAttribute('data-uq')] = num(e.value) || v[e.getAttribute('data-uq')] });
        var yrs = Math.max(1, v.ret - v.age), FI = v.free * 12 * 25, y = new Date().getFullYear() + yrs;
        S.target = FI; S.ff = S.ff || {}; S.ff.ret = v.ret; S.ff.life = v.free; S.ugoal = { n: FI, cur: 'AED', main: FI, at: td() };
        var dd = S.dreamDraft = S.dreamDraft || { A: {}, at: 'age', t: Date.now() }; dd.A = dd.A || {}; ['age', 'ret'].forEach(function (x) { if (!dd.A[x]) dd.A[x] = v[x] }); if (!dd.A.spendNow) dd.A.spendNow = v.now;
        var G = (window.ONB && ONB.gclean ? ONB.gclean(D) : (D.goals = D.goals || [])); if (!G.some(function (g) { return g.ult })) G.push({ id: 'gult' + Date.now().toString(36), ult: 1, typeSet: 1, type: 'per', text: 'Ultimate Goal: financially free by ' + y + ' (age ' + v.ret + ')', by: y + '-12', year: y, amt: FI, unit: 'AED', at: td(),
          pm: { params: [{ ic: '💰', n: 'Saved & invested', of: Math.max(1000, Math.round(FI / Math.max(1, yrs) / 12 / 1000) * 1000), per: 'm', u: 'AED' }, { ic: '🏠', n: 'Passive income (rent, dividends)', of: Math.round(v.free / Math.max(1, yrs) / 100) * 100 || 500, per: 'm', u: 'AED' }, { ic: '📚', n: 'Learning about investing', of: 2, per: 'w', u: 'hours' }, { ic: '🧾', n: 'Days I logged my spending', of: 7, per: 'w', u: 'days' }, { ic: '🔍', n: 'Investment ideas reviewed', of: 1, per: 'w', u: 'ideas' }], log: [] } });
        ST(D).done.ult = 1; try { k.save() } catch (e) {} if (window.FX && FX.win) FX.win('Your Ultimate Goal is set 🏁', 'AED ' + fm(FI) + ' by ' + y); o.remove(); back() } };
    draw(); document.body.appendChild(o);
  }
  // ---------- 💪 health goal: one tap → a goal with 5 numbers ----------
  var HG = [['fit', '💪 Get fit & strong', [['🏋️', 'Workouts', 3, 'w', 'workouts'], ['👟', 'Steps', 8000, 'd', 'steps'], ['💧', 'Glasses of water', 8, 'd', 'glasses'], ['😴', 'Hours of sleep', 7, 'd', 'hours'], ['🥗', 'Healthy meals', 2, 'd', 'meals']]],
    ['lose', '⚖️ Lose weight', [['🏃', 'Workouts', 4, 'w', 'workouts'], ['👟', 'Steps', 10000, 'd', 'steps'], ['🥗', 'Healthy meals', 3, 'd', 'meals'], ['🚫', 'Days without sugar & junk', 5, 'w', 'days'], ['💧', 'Glasses of water', 8, 'd', 'glasses']]],
    ['energy', '⚡ More energy & better sleep', [['😴', 'Hours of sleep', 8, 'd', 'hours'], ['🧘', 'Minutes of calm (breathing, prayer, meditation)', 10, 'd', 'minutes'], ['👟', 'Steps', 7000, 'd', 'steps'], ['📵', 'Screen-free evenings', 4, 'w', 'evenings'], ['💧', 'Glasses of water', 8, 'd', 'glasses']]],
    ['well', '🌿 Stay healthy', [['👟', 'Steps', 7000, 'd', 'steps'], ['🏋️', 'Workouts', 2, 'w', 'workouts'], ['🥗', 'Healthy meals', 2, 'd', 'meals'], ['😴', 'Hours of sleep', 7, 'd', 'hours'], ['🩺', 'Health check-ups', 1, 'm', 'check-ups']]]];
  function health(D, k, back) {
    var o = document.createElement('div'); o.className = 'ob-wel';
    o.innerHTML = '<div style="text-align:left;max-height:calc(100dvh - 40px);overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">💪 My health goal</h2><button type="button" class="btn ghost sm" data-hx>✕</button></div><p>Last one 🙌 Your health is the energy behind every other goal. What matters most to you right now?</p>' +
      HG.map(function (g) { return '<button class="btn ghost full" data-hg="' + g[0] + '" style="margin-top:8px;text-align:left">' + g[1] + '<br><small style="font-weight:600">' + g[2].slice(0, 3).map(function (p) { return p[0] + ' ' + fm(p[2]) + ' ' + p[4] + ' a ' + (p[3] === 'd' ? 'day' : p[3] === 'w' ? 'week' : 'month') }).join(' · ') + '</small></button>' }).join('') +
      '<p class="sub" style="font-size:12px;margin-top:10px">ℹ️ General wellbeing habits, not medical advice. Change the numbers any time in Goals.</p></div>';
    o.querySelector('[data-hx]').onclick = function () { o.remove(); back() };
    [].forEach.call(o.querySelectorAll('[data-hg]'), function (b) { b.onclick = function () { var g = HG.filter(function (x) { return x[0] === b.getAttribute('data-hg') })[0], d = new Date(); d.setMonth(d.getMonth() + 3);
      (window.ONB && ONB.gclean ? ONB.gclean(D) : (D.goals = D.goals || [])).push({ id: 'ghl' + Date.now().toString(36), typeSet: 1, type: 'per', cat: 'health', text: g[1].replace(/^\S+\s/, '') + ' in the next 3 months', by: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2), year: d.getFullYear(), unit: 'times', at: td(), pm: { params: g[2].map(function (p) { return { ic: p[0], n: p[1], of: p[2], per: p[3], u: p[4] } }), log: [] } });
      ST(D).done.health = 1; try { k.save() } catch (e) {} if (window.FX && FX.win) FX.win('Health goal set 💪', g[1]); o.remove(); back() } });
    document.body.appendChild(o);
  }
  // ---------- reminders: a card on Home, and a pop-up each time the app opens ----------
  var shownThisOpen = false;
  function home(D, k) {
    [].forEach.call(document.querySelectorAll('#setupc'), function (x) { x.remove() }); if (finished(D)) return;
    var s = auto(D), L = s.mode ? order(D) : null, dn = L ? L.filter(function (x) { return s.done[x] }).length : 0;
    var c = k.card('<div style="display:flex;gap:12px;align-items:center"><div style="font-size:38px">🧭</div><div style="flex:1"><div class="h2" style="margin:0">Finish your setup' + (nm() ? ', ' + esc(nm()) : '') + '</div><p class="sub" style="margin:4px 0 0">' + (L ? dn + ' of ' + L.length + ' done. ' : '') + 'Answer a few questions so I can set your goals, your money, your future and your portfolio.</p></div></div>' +
      (L ? '<div style="height:7px;border-radius:6px;background:rgba(150,130,90,.2);overflow:hidden;margin:10px 0 0"><div style="height:100%;width:' + Math.round(dn / L.length * 100) + '%;background:#F3C448"></div></div>' : '') +
      '<button class="btn full" id="setupgo" style="margin-top:10px">' + (dn ? 'Continue my setup ›' : 'Start my setup ›') + '</button>');
    c.id = 'setupc'; var ph = document.querySelector('.ds-ph'), fc = document.getElementById('festc'), at = fc || ph;
    var put = function () { if (!c.isConnected) return; [].forEach.call(document.querySelectorAll('#setupc'), function (x) { if (x !== c) x.remove() }); var a2 = document.getElementById('festc') || document.querySelector('.ds-ph'); if (a2 && a2.parentNode && a2.nextSibling !== c) { a2.parentNode.insertBefore(c, a2.nextSibling); c.style.margin = '12px auto'; c.style.maxWidth = (a2.getBoundingClientRect().width || 9999) + 'px' } };
    put(); setTimeout(put, 350); setTimeout(put, 1300);
    c.querySelector('#setupgo').onclick = function () { run(D, k, 'home') };
    if (!shownThisOpen) { shownThisOpen = true; var tries = 0, tw = setInterval(function () { if (finished(D) || ++tries > 60) { clearInterval(tw); return } if (document.querySelector('.ob-wel')) return; clearInterval(tw); nudge(D, k) }, 2000) }   // waits until no other pop-up (e.g. the check-in) is open
  }
  function nudge(D, k) {
    if (window.PLDEMO) return;   // not in the try-it-first sample data
    var o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'setupn'; var n = nm();
    o.innerHTML = '<div style="text-align:center"><div style="font-size:44px">🧭</div><h2 style="margin:6px 0">' + (n ? esc(n) + ', l' : 'L') + 'et\'s finish your setup</h2><p>A few quick questions and I\'ll set your goals, your money, your future and your portfolio for you.</p><button class="btn full" data-nn>✅ Let\'s do it</button><button class="btn ghost full" data-nl style="margin-top:8px">Later</button></div>';
    o.querySelector('[data-nn]').onclick = function () { o.remove(); run(D, k, 'nudge') };
    o.querySelector('[data-nl]').onclick = function () { o.remove() };
    document.body.appendChild(o);
  }
  window.SETUP = { run: run, home: home, finished: finished, left: left, ult: ult };
})();
