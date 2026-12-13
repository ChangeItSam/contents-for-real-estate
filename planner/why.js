// 🧭 Why every section matters (Sam, 13 Dec 2026): one interactive wheel that shows how much each part of the Planner
// moves a member towards their Ultimate Goal. Tap a slice (or a row) to open that section.
// Guide weights from how financial freedom is built (earn more, keep more, make money work, keep doing it), not measured data.
// Later: replace with real numbers from members' usage vs goal progress once there are enough active members.
(function () {
  var W = [
    { k: 'deals', t: 'money', mt: 'inc', ic: '💼', n: 'Deals & income', p: 22, c: '#2F6FD6',
      s: 'Earn more', w: 'Your income is the engine. Every deal, commission and raise adds straight to your number.',
      d: 'Log every deal, commission and bonus in Money › Income, and watch the commission meter. Growing what comes in is the fastest way to reach your Ultimate Goal, because every extra dirham can be saved and invested.' },
    { k: 'money', t: 'money', mt: 'exp', ic: '💰', n: 'Money control', p: 18, c: '#E8732E',
      s: 'Keep more', w: 'Your savings rate decides how fast you get there. Track what goes out, budget it, pay yourself first.',
      d: 'Expenses, budget, savings and pay-yourself-first live in Money. The share of income you keep is the single biggest lever on how many years it takes to be financially free.' },
    { k: 'port', t: 'port', ic: '📈', n: 'Portfolio', p: 16, c: '#14A37F',
      s: 'Make money work', w: 'Property, shares, gold and cash grow while you sleep. Less bad debt, more assets.',
      d: 'Portfolio shows your net worth live: what you own, what you owe, your properties and what each one pays you. Assets that grow and pay rent are how money starts working for you.' },
    { k: 'plan', t: 'plan', ic: '🎯', n: 'Goals', p: 12, c: '#D9A300',
      s: 'Know the target', w: 'Turns the big dream into small goals with a monthly number you can hit.',
      d: 'Goals breaks your Ultimate Goal into smaller goals with dates, and tells you what to save each month for each. A clear number beats a vague wish.' },
    { k: 'path', t: 'path', ic: '🧭', n: 'Path & missions', p: 10, c: '#E26A9A',
      s: 'Build the habits', w: '8 levels from Dreamer to Legacy. A small mission every day builds the right money habits.',
      d: 'Your Wealth Path shows where you are on the 8 levels and gives you one mission a day with short lessons. Small steps, done daily, change how you handle money for good.' },
    { k: 'day', t: 'day', ic: '☀️', n: 'Routine, calendar & reminders', p: 9, c: '#1E8A3C',
      s: 'Never miss a step', w: 'Your day, your payments and your goal steps on time, with reminders so nothing slips.',
      d: 'Routine, Calendar and reminders keep the plan moving: instalments, rent, goal steps and daily habits arrive on time, so nothing important is forgotten.' },
    { k: 'future', t: 'future', ic: '🔮', n: 'Future', p: 5, c: '#6A4CD2',
      s: 'See the finish line', w: 'The date you leave the rat race and retire, so every choice today has a reason.',
      d: 'Future shows your freedom timeline and wealth funnel: when you leave the rat race, when you are financially free, and what moves the date closer.' },
    { k: 'jr', t: 'jr', ic: '✍️', n: 'Journal & reviews', p: 4, c: '#D94545',
      s: 'Learn and adjust', w: 'A few lines a day and a review every few months keep you honest and on course.',
      d: 'Your Journal and the 6 and 12 month reviews show what worked, what didn\'t and what to change, so you keep improving instead of repeating mistakes.' },
    { k: 'apps', t: 'apps', ic: '🧩', n: 'Apps', p: 4, c: '#8A8F98',
      s: 'Support your life', w: 'Health gives the energy, family the reason, good timing the confidence, Studio the voice.',
      d: 'Health, Family, Astrology, Studio and Ideas support the person behind the plan. They don\'t move the money directly, but they keep you strong and focused.' }
  ];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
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
      '<circle cx="150" cy="150" r="70" fill="#0B1F3A"></circle><text x="150" y="140" text-anchor="middle" font-size="22">🏆</text><text x="150" y="162" text-anchor="middle" font-size="11.5" font-weight="800" fill="#F3DC97" letter-spacing=".5">MY ULTIMATE</text><text x="150" y="177" text-anchor="middle" font-size="11.5" font-weight="800" fill="#F3DC97" letter-spacing=".5">GOAL</text></svg>';
  }
  var CSS = '.wy .wy-s{cursor:pointer;transition:transform .18s ease,opacity .18s;transform-origin:150px 150px}.wy .wy-s:hover,.wy .wy-s:focus{transform:scale(1.04);outline:none}.wy svg:hover .wy-s:not(:hover){opacity:.82}' +
    '.wy .wy-l{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-top:1px solid rgba(128,128,128,.18);padding:10px 2px;color:inherit;font:inherit;cursor:pointer}.wy .wy-l:first-child{border-top:0}' +
    '.wy .wy-dot{width:12px;height:12px;border-radius:3px;flex:none}.wy .wy-p{font:800 15px Montserrat,system-ui,sans-serif;flex:none;min-width:42px;text-align:right}.wy .wy-g{display:grid;grid-template-columns:minmax(0,1fr);gap:4px 18px;align-items:center}' +
    '@media (min-width:760px){.wy .wy-g{grid-template-columns:minmax(0,320px) minmax(0,1fr)}}.wy .wy-bar{height:6px;border-radius:9px;background:rgba(128,128,128,.18);overflow:hidden;margin-top:6px}.wy .wy-bar i{display:block;height:100%}' +
    '.wy .wy-c{border:1px solid rgba(128,128,128,.22);border-radius:16px;padding:14px;margin-top:10px}.wy .wy-open{font-weight:800;font-size:13px;margin-top:8px;display:inline-block}';
  function css() { if (document.getElementById('wycss')) return; var s = document.createElement('style'); s.id = 'wycss'; s.setAttribute('data-nolt', ''); s.textContent = CSS; document.head.appendChild(s) }
  function open(i, k) {
    var x = W[i]; if (!x || !k || !k.go) return; var D = window.PLD; if (D) { D.ui = D.ui || {}; if (x.mt) D.ui.mtab = x.mt; if (x.t === 'port') D.ui.v_port = ''; if (x.t === 'future') D.ui.v_future = '' }
    window.__navTop = 1; k.go(x.t);
  }
  function bind(el, k) {
    [].forEach.call(el.querySelectorAll('[data-wy]'), function (b) { var f = function () { open(+b.getAttribute('data-wy'), k) }; b.onclick = f; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } } });
    var sc = el.querySelector('[data-wsci]'); if (sc) sc.onclick = function () { var D = window.PLD; if (D) { D.ui = D.ui || {}; D.ui.v_future = 'sci' } window.__navTop = 1; k.go('future') };
    var t = el.querySelector('[data-wyt]'); if (t) t.onclick = function (e) { e.preventDefault(); window.__navTop = 1; k.go('learn') };
  }
  // Home: the wheel and a short legend, with a link to the full explanation in Tutorial
  function home(el, k) {
    css(); el.classList.add('wy');
    el.innerHTML = '<div class="h2">🧭 How each part moves you to your Ultimate Goal</div><p class="sub" style="margin:4px 0 12px">Every section of your Planner does one job. Tap a slice to open it.</p>' +
      '<div class="wy-g"><div data-nolt>' + wheel(320) + '</div><div>' + W.map(function (x, i) { return '<button class="wy-l" data-wy="' + i + '" type="button"><span class="wy-dot" data-nolt style="background:' + x.c + '"></span><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">' + x.ic + ' ' + esc(x.n) + '</b><small class="sub" style="font-size:12.5px">' + esc(x.s) + '</small></span><span class="wy-p">' + x.p + '%</span></button>' }).join('') + '</div></div>' +
      '<a href="#" data-wyt class="btn full" style="margin-top:14px">🎓 Why each section matters · open the Tutorial ›</a>' +
      '<p class="sub" style="font-size:11.5px;margin:8px 0 0;text-align:center">Guide weights based on how financial freedom is built: earn more, keep more, make money work, keep doing it.</p>';
    bind(el, k);
  }
  // Tutorial: the wheel, then one card per section with why it matters, what to do there, and a button to open it
  function tutorial(el, k) {
    css(); el.classList.add('wy');
    el.innerHTML = '<div class="h2">🧭 Why every section matters</div><p class="sub" style="margin:4px 0 12px">Your Planner is one system. Money in, money kept, money working, and the habits that keep it going. Here is what each part does for your Ultimate Goal and how much it counts. Tap any slice or card to go there.</p>' +
      '<div data-nolt>' + wheel(380) + '</div>' +
      '<div class="grid2" style="margin-top:14px"><div class="stat"><b>56%</b><small>Money engine: earn, keep, grow</small></div><div class="stat"><b>17%</b><small>Direction: goals and the finish line</small></div><div class="stat"><b>23%</b><small>Daily habits: path, routine, journal</small></div><div class="stat"><b>4%</b><small>Life support: health, family, studio</small></div></div>' +
      W.map(function (x, i) { return '<div class="wy-c"><div class="row" style="gap:10px;align-items:center"><span class="wy-dot" data-nolt style="background:' + x.c + ';width:14px;height:14px"></span><b style="flex:1;min-width:0;font-size:16px">' + x.ic + ' ' + esc(x.n) + '</b><span class="wy-p" style="font-size:18px">' + x.p + '%</span></div>' +
        '<div class="wy-bar" data-nolt><i style="width:' + Math.round(x.p / 22 * 100) + '%;background:' + x.c + '"></i></div>' +
        '<p style="margin:10px 0 0;font-weight:700">' + esc(x.w) + '</p><p class="sub" style="margin:6px 0 0">' + esc(x.d) + '</p>' +
        '<button class="btn ghost sm" data-wy="' + i + '" type="button" style="margin-top:10px">Open ' + esc(x.n) + ' ›</button>' + (x.t === 'future' ? ' <button class="btn ghost sm" data-wsci type="button" style="margin-top:10px">🧠 The research ›</button>' : '') + '</div>' }).join('') +
      '<p class="sub" style="font-size:11.5px;margin:12px 0 0">These are guide weights based on how financial freedom is built, not measured results. As more members use the Planner, they will be updated with real numbers from members\' progress.</p>';
    bind(el, k);
  }
  window.PLWHY = { home: home, tutorial: tutorial, W: W };
})();
