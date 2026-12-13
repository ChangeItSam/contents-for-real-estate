// 🧭 Why every section matters (Sam, 13 Dec 2026): one interactive wheel that shows how much each part of the Planner
// moves a member towards their Ultimate Goal. Tap a slice (or a row) to open that section.
// Guide weights from how financial freedom is built (earn more, keep more, make money work, keep doing it), not measured data.
// Later: replace with real numbers from members' usage vs goal progress once there are enough active members.
(function () {
  var W = [
    { t: 'money', mt: 'sum', ic: '💰', n: 'Money', p: 17, c: '#2F6FD6', s: 'Earn more, keep more',
      w: 'Income, commission, expenses, budget and savings: the engine of your Ultimate Goal.',
      d: 'Log what comes in and what goes out, set a budget and pay yourself first. How much you earn and how much you keep decide how many years it takes to be financially free. Bank SMS can fill it in for you.' },
    { t: 'plan', ic: '🎯', n: 'Goals', p: 14, c: '#D9A300', s: 'Know the target',
      w: 'Breaks the Ultimate Goal into small goals with dates and a monthly number.',
      d: 'Set your small goals (a deposit, an emergency fund, deals this month) and see exactly what each one needs every month. A clear number beats a vague wish, and every small goal you hit moves the big one.' },
    { t: 'port', ic: '📈', n: 'Portfolio', p: 13, c: '#14A37F', s: 'Make money work',
      w: 'Your net worth live: property, shares, gold, cash and debts.',
      d: 'Add everything you own and owe. Assets that grow and pay rent are how money starts working for you, and seeing your net worth rise keeps you going. Your properties, payments and tenants are managed here too.' },
    { t: 'path', ic: '🧭', n: 'Path', p: 10, c: '#E26A9A', s: 'Build the habits',
      w: '8 levels from Dreamer to Legacy, one mission a day.',
      d: 'Path shows where you are on the 8 levels of the Wealth Path and gives you a daily mission and short lessons. Small steps done every day change how you handle money for good.' },
    { t: 'future', ic: '🔮', n: 'Future', p: 10, c: '#6A4CD2', s: 'See the finish line',
      w: 'The year you leave the rat race and retire.',
      d: 'Future shows your freedom timeline and wealth funnel: when you leave the rat race, when you are financially free, and which changes bring the date closer.' },
    { t: 'cal', ic: '📅', n: 'Calendar', p: 8, c: '#E8732E', s: 'Never miss a step',
      w: 'Payments, rent, goal steps and reminders, all on time.',
      d: 'Every instalment, rent cheque, bill and goal step lands in your Calendar with a reminder on your phone. Missed payments cost money; a plan on the calendar actually gets done.' },
    { t: 'day', ic: '☀️', n: 'Routine', p: 8, c: '#1E8A3C', s: 'Win the day',
      w: 'Your daily habits and calls, ticked off every day.',
      d: 'Your morning and evening routine, calls and daily actions. Consistency is what turns a plan into results, and your streak shows you are doing the work.' },
    { t: 'home', ic: '🏠', n: 'Home', p: 5, c: '#0B1F3A', s: 'Your daily snapshot',
      w: 'One look at everything: goal progress, today\'s plan and what needs you.',
      d: 'Home is the summary of every section: your Ultimate Goal progress, today\'s plan, your counters and the next thing to do. Open it every day to stay on track.' },
    { t: 'jr', ic: '✍️', n: 'Journal', p: 5, c: '#D94545', s: 'Learn and adjust',
      w: 'A few lines a day: wins, lessons and gratitude.',
      d: 'Writing down what worked and what didn\'t keeps you honest and helps you change course early. Your 6 and 12 month reviews build on it.' },
    { t: 'apps', ic: '🧩', n: 'Apps', p: 4, c: '#8A5A2B', s: 'Support your life',
      w: 'Health, Family, Astrology, Studio and Ideas.',
      d: 'Health gives you the energy, Family the reason, good timing the confidence and Studio the voice. They support the person behind the plan.' },
    { t: 'settings', ic: '⚙️', n: 'Settings', p: 3, c: '#5E6B7A', s: 'Set it up once',
      w: 'Reminders, phone notifications, currency, language and theme.',
      d: 'Switch on reminders and phone notifications, set your currency and language, and add the Planner calendar to your phone. Set up once, it works for you every day.' },
    { t: 'learn', ic: '🎓', n: 'Tutorial', p: 3, c: '#B8862E', s: 'Know how it works',
      w: 'How every part of the Planner helps you.',
      d: 'Short guides and this page: what each section does and how to use it, so you get the most from your Planner.' }
  ];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function goalAmt() { try { var D = window.PLD, T = +(D && D.port && D.port.set && D.port.set.target) || 0; if (!T) return ''; return 'AED ' + (T >= 1e6 ? (Math.round(T / 1e5) / 10) + 'M' : Math.round(T / 1e3) + 'K') } catch (e) { return '' } }
  function pt(cx, cy, r, a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }
  // the wheel: one slice per section, an icon and % on each, the Ultimate Goal in the middle
  function wheel(size) {
    var cx = 150, cy = 150, R = 138, r = 74, a0 = -Math.PI / 2, tot = 100, g = '';
    W.forEach(function (x, i) {
      var a1 = a0 + x.p / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, p1 = pt(cx, cy, R, a0), p2 = pt(cx, cy, R, a1), p3 = pt(cx, cy, r, a1), p4 = pt(cx, cy, r, a0);
      var d = 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + 'A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + 'L' + p3[0].toFixed(1) + ' ' + p3[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p4[0].toFixed(1) + ' ' + p4[1].toFixed(1) + 'Z';
      var m = (a0 + a1) / 2, lp = pt(cx, cy, (R + r) / 2, m);
      g += '<g class="wy-s" data-wy="' + i + '" role="button" tabindex="0" aria-label="' + esc(x.n) + ', ' + x.p + ' percent. Open"><path d="' + d + '" fill="' + x.c + '" stroke="#ffffff" stroke-width="2"></path>' +
        (x.p >= 5 ? '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] - 4).toFixed(1) + '" text-anchor="middle" font-size="' + (x.p >= 9 ? 17 : 14) + '">' + x.ic + '</text><text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 13).toFixed(1) + '" text-anchor="middle" font-size="' + (x.p >= 9 ? 12.5 : 10.5) + '" font-weight="800" fill="#ffffff">' + x.p + '%</text>' : '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">' + x.p + '%</text>') + '</g>';
      a0 = a1;
    });
    return '<svg viewBox="0 0 300 300" style="width:100%;max-width:' + size + 'px;display:block;margin:0 auto;overflow:visible" role="img" aria-label="How each section adds to your Ultimate Goal">' + g +
      '<circle cx="150" cy="150" r="70" fill="#0B1F3A"></circle><text x="150" y="122" text-anchor="middle" font-size="20">🏆</text><text x="150" y="141" text-anchor="middle" font-size="9.5" font-weight="800" fill="#F3DC97" letter-spacing=".6">MY ULTIMATE GOAL</text><text x="150" y="157" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">Financial freedom</text><text x="150" y="171" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">&amp; retirement</text>' + (goalAmt() ? '<text x="150" y="189" text-anchor="middle" font-size="11" font-weight="800" fill="#F3DC97">' + goalAmt() + '</text>' : '') + '</svg>';
  }
  var CSS = '.wy .wy-s{cursor:pointer;transition:transform .18s ease,opacity .18s;transform-origin:150px 150px}.wy .wy-s:hover,.wy .wy-s:focus{transform:scale(1.04);outline:none}.wy svg:hover .wy-s:not(:hover){opacity:.82}' +
    '.wy .wy-l{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-top:1px solid rgba(128,128,128,.18);padding:10px 2px;color:inherit;font:inherit;cursor:pointer}.wy .wy-l:first-child{border-top:0}' +
    '.wy .wy-dot{width:12px;height:12px;border-radius:3px;flex:none}.wy .wy-p{font:800 15px Montserrat,system-ui,sans-serif;flex:none;min-width:42px;text-align:right}.wy .wy-g{display:grid;grid-template-columns:minmax(0,1fr);gap:4px 18px;align-items:center}' +
    '@media (min-width:760px){.wy .wy-g{grid-template-columns:minmax(0,320px) minmax(0,1fr)}}.wy .wy-bar{height:6px;border-radius:9px;background:rgba(128,128,128,.18);overflow:hidden;margin-top:6px}.wy .wy-bar i{display:block;height:100%}' +
    '.wy .wy-c{border:1px solid rgba(128,128,128,.22);border-radius:16px;padding:14px;margin-top:10px}.wy .wy-open{font-weight:800;font-size:13px;margin-top:8px;display:inline-block}';
  function css() { if (document.getElementById('wycss')) return; var s = document.createElement('style'); s.id = 'wycss'; s.setAttribute('data-nolt', ''); s.textContent = CSS; document.head.appendChild(s) }
  function open(i, k) {
    var x = W[i]; if (!x || !k || !k.go) return; if (x.t === 'settings') { var sb = document.querySelector('#tabs .tbme,#tabs2 .tbme'); if (sb) sb.click(); return } var D = window.PLD; if (D) { D.ui = D.ui || {}; if (x.mt) D.ui.mtab = x.mt; if (x.t === 'port') D.ui.v_port = ''; if (x.t === 'future') D.ui.v_future = '' }
    window.__navTop = 1; k.go(x.t);
  }
  // live numbers for the summary pop-up (Tutorial): what this section shows for this member today
  function snap(t) {
    var D = window.PLD || {}, f = function (n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en') }, L = [];
    try {
      var m = window.PORT && PORT.money ? PORT.money(D) : null, T = +(D.port && D.port.set && D.port.set.target) || 0;
      if (t === 'money' && m) L = [['In a month', f(m.inc)], ['Out a month', f(m.out)], ['Left to save', f(m.spare)]];
      if (t === 'port' && m) L = [['Net worth', f(m.nw)], ['I own', f(m.A)], ['I owe', f(m.D)]];
      if ((t === 'home' || t === 'future') && m && T) L = [['Ultimate Goal', f(T)], ['Net worth today', f(m.nw)], ['Progress', Math.max(0, Math.min(100, Math.round(m.nw / T * 100))) + '%']];
      if (t === 'plan') { var G = D.goals || []; L = [['My goals', String(G.length)], ['Main goal', (G.filter(function (g) { return g.main })[0] || G[0] || {}).text || 'Not set yet']] }
      if (t === 'path' && window.WP && WP.levels) { var lv = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0)); L = [['My level', (lv + 1) + ' of 8 · ' + WP.levels[lv].n]] }
      if (t === 'cal') { var td = new Date(), ds = function (d) { return d.toISOString().slice(0, 10) }, a = ds(td), b = ds(new Date(td.getTime() + 7 * 864e5)), C = (D.cal || []).filter(function (e) { return !e.done && !e.rep && e.date >= a && e.date <= b }); L = [['Next 7 days', C.length + ' item' + (C.length === 1 ? '' : 's')]].concat(C.slice(0, 2).map(function (e) { return [e.date.slice(5), String(e.title || '').slice(0, 40)] })) }
      if (t === 'jr') { var J = D.jr || D.journal || []; L = [['Journal entries', String(Array.isArray(J) ? J.length : Object.keys(J || {}).length)]] }
    } catch (e) {}
    return L;
  }
  function peek(i, k) {
    var x = W[i]; if (!x) return; var old = document.getElementById('wypop'); if (old) old.remove();
    var L = snap(x.t), m = document.createElement('div'); m.id = 'wypop'; m.className = 'ob-wel'; m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(3,8,20,.6);display:flex;align-items:flex-end;justify-content:center;padding:12px';
    m.innerHTML = '<div class="card wy" style="max-width:520px;width:100%;margin:0 0 max(10px,env(safe-area-inset-bottom));max-height:80dvh;overflow:auto;text-align:left">' +
      '<div class="row" style="gap:10px;align-items:center"><span data-nolt style="flex:none;width:44px;height:44px;border-radius:12px;background:' + x.c + ';display:flex;align-items:center;justify-content:center;font-size:22px">' + x.ic + '</span><div style="flex:1;min-width:0"><b style="font-size:18px;display:block">' + esc(x.n) + '</b><small class="sub">' + esc(x.s) + ' · ' + x.p + '% of your Ultimate Goal</small></div><button class="btn ghost sm" data-wyx aria-label="Close" style="flex:none">✕</button></div>' +
      '<div class="wy-bar" data-nolt style="margin-top:12px"><i style="width:' + Math.round(x.p / 17 * 100) + '%;background:' + x.c + '"></i></div>' +
      '<p style="margin:12px 0 0;font-weight:700">' + esc(x.w) + '</p><p class="sub" style="margin:6px 0 0">' + esc(x.d) + '</p>' +
      (L.length ? '<div class="lbl" style="margin-top:12px">Your ' + esc(x.n) + ' right now</div><div class="grid2">' + L.map(function (r) { return '<div class="stat" style="text-align:left"><small>' + esc(r[0]) + '</small><b style="display:block;font-size:15px;overflow-wrap:anywhere">' + esc(r[1]) + '</b></div>' }).join('') + '</div>' : '') +
      '<div class="grid2" style="margin-top:14px"><button class="btn ghost" data-wyx type="button">‹ Back to the wheel</button><button class="btn" data-wygo type="button">Learn more: open ' + esc(x.n) + ' ›</button></div></div>';
    document.body.appendChild(m);
    [].forEach.call(m.querySelectorAll('[data-wyx]'), function (b) { b.onclick = function () { m.remove() } });
    m.onclick = function (e) { if (e.target === m) m.remove() };
    m.querySelector('[data-wygo]').onclick = function () { m.remove(); open(i, k) };
  }
  function bind(el, k, pop) {
    [].forEach.call(el.querySelectorAll('[data-wy]'), function (b) { var f = function () { var i = +b.getAttribute('data-wy'); if (pop && b.classList.contains('wy-s')) peek(i, k); else open(i, k) }; b.onclick = f; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } } });
    var sc = el.querySelector('[data-wsci]'); if (sc) sc.onclick = function () { var D = window.PLD; if (D) { D.ui = D.ui || {}; D.ui.v_future = 'sci' } window.__navTop = 1; k.go('future') };
    var t = el.querySelector('[data-wyt]'); if (t) t.onclick = function (e) { e.preventDefault(); window.__navTop = 1; k.go('learn') };
  }
  // Home: the wheel and a short legend, with a link to the full explanation in Tutorial
  function home(el, k) {
    css(); el.classList.add('wy');
    el.innerHTML = '<div class="h2">🧭 How each part moves you to your Ultimate Goal</div><p class="sub" style="margin:4px 0 12px">Every section plays its part in your Ultimate Goal. Tap a slice to open it, and use them all.</p>' +
      '<div class="wy-g"><div data-nolt>' + wheel(320) + '</div><div>' + W.map(function (x, i) { return '<button class="wy-l" data-wy="' + i + '" type="button"><span class="wy-dot" data-nolt style="background:' + x.c + '"></span><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">' + x.ic + ' ' + esc(x.n) + '</b><small class="sub" style="font-size:12.5px">' + esc(x.s) + '</small></span><span class="wy-p">' + x.p + '%</span></button>' }).join('') + '</div></div>' +
      '<a href="#" data-wyt class="btn full" style="margin-top:14px">🎓 Why each section matters · open the Tutorial ›</a>' +
      '<p class="sub" style="font-size:11.5px;margin:8px 0 0;text-align:center">Guide weights: how much each section helps, based on how financial freedom is built.</p>';
    bind(el, k);
  }
  // Tutorial: the wheel, then one card per section with why it matters, what to do there, and a button to open it
  function tutorial(el, k) {
    css(); el.classList.add('wy');
    el.innerHTML = '<div class="h2">🧭 Why every section matters</div><p class="sub" style="margin:4px 0 12px">Your Planner is one system. Money in, money kept, money working, and the habits that keep it going. Here is what each part does for your Ultimate Goal and how much it counts. Tap a slice for a quick summary, or a card button to go there.</p>' +
      '<div data-nolt>' + wheel(380) + '</div>' +
      '<div class="grid2" style="margin-top:14px"><div class="stat"><b>44%</b><small>Money engine: Money, Goals, Portfolio</small></div><div class="stat"><b>31%</b><small>Daily action: Path, Calendar, Routine, Home</small></div><div class="stat"><b>15%</b><small>Vision and lessons: Future, Journal</small></div><div class="stat"><b>10%</b><small>Support: Apps, Settings, Tutorial</small></div></div>' +
      W.map(function (x, i) { return '<div class="wy-c"><div class="row" style="gap:10px;align-items:center"><span class="wy-dot" data-nolt style="background:' + x.c + ';width:14px;height:14px"></span><b style="flex:1;min-width:0;font-size:16px">' + x.ic + ' ' + esc(x.n) + '</b><span class="wy-p" style="font-size:18px">' + x.p + '%</span></div>' +
        '<div class="wy-bar" data-nolt><i style="width:' + Math.round(x.p / 17 * 100) + '%;background:' + x.c + '"></i></div>' +
        '<p style="margin:10px 0 0;font-weight:700">' + esc(x.w) + '</p><p class="sub" style="margin:6px 0 0">' + esc(x.d) + '</p>' +
        '<button class="btn ghost sm" data-wy="' + i + '" type="button" style="margin-top:10px">Open ' + esc(x.n) + ' ›</button>' + (x.t === 'future' ? ' <button class="btn ghost sm" data-wsci type="button" style="margin-top:10px">🧠 The research ›</button>' : '') + '</div>' }).join('') +
      '<p class="sub" style="font-size:11.5px;margin:12px 0 0">These are guide weights based on how financial freedom is built, not measured results. As more members use the Planner, they will be updated with real numbers from members\' progress.</p>';
    bind(el, k, true);
  }
  window.PLWHY = { home: home, tutorial: tutorial, W: W };
})();
