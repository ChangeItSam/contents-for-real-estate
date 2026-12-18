/* TOUR — "Show me how it works" for each section (Sam, 18 Dec 2026).
   The first time a member opens Money, Goals, Portfolio or Future, they're offered a guided tour on SAMPLE data
   (a sample member, Ali). Nothing in the tour is saved: their own data is put aside and comes back untouched.
   Step by step, each part of the section is highlighted with a short explanation and Next. At the end:
   "Make it mine" → how long it takes and what they'll get → "Yes, let me start" → that section's own questions. */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var td = function (o) { var d = new Date(); d.setDate(d.getDate() + (o || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  var ym = function (k) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (k || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) };
  var K = function () { return window.PLK };
  var REAL = null, CUR = null;

  // ---------- the sample member ----------
  function sample(kd) {
    var D = K().demoData(); D.me = { name: 'Ali (sample)' }; D.prof = { role: kd === 'broker' ? 'Real estate agent' : kd === 'sales' ? 'Sales executive' : kd === 'manager' ? 'IT manager' : 'Accountant' };
    D.money = D.money || {};
    Object.assign(D.money, {
      inc: [{ n: 'Salary', v: 25000, basic: 25000 }],
      bonus: [{ n: 'Year-end bonus', v: 15000, d: ym(0) + '-05', how: 'bank', acct: 'Savings account' }],
      exp: [{ n: 'Home rent', v: 7000, auto: true }, { n: 'Food & groceries', v: 2500 }, { n: 'School fees', v: 3000, auto: true }, { n: 'Car & fuel', v: 1500 }, { n: 'Phone & internet', v: 450, auto: true }, { n: 'Fun & eating out', v: 1200 }],
      bud: { 'Food & groceries': 2500, 'Fun & eating out': 1000 },
      tx: [{ id: 's1', d: ym(0) + '-03', c: 'Food & groceries', v: 640, n: 'Carrefour' }, { id: 's2', d: ym(0) + '-06', c: 'Fun & eating out', v: 320, n: 'Talabat' }, { id: 's3', d: ym(0) + '-08', c: 'Car & fuel', v: 260, n: 'ENOC' },
        { id: 's4', d: ym(0) + '-11', c: 'Food & groceries', v: 710, n: 'Lulu' }, { id: 's5', d: ym(0) + '-14', c: 'Fun & eating out', v: 480, n: 'Dinner out' }, { id: 's6', d: ym(1) + '-05', c: 'Bills & phone', v: 450, n: 'DEWA' }, { id: 's7', d: ym(0) + '-05', c: 'Bills & phone', v: 470, n: 'DEWA' }],
      bills: [{ id: 'b1', n: 'DEWA', v: 470, rep: 'm', day: 5 }, { id: 'b2', n: 'School fees', v: 9000, rep: 'q', day: 10, start: td(20), date: td(20) }],
      subs: [{ n: 'Netflix', v: 56 }, { n: 'Gym', v: 300 }], saved: [{ m: ym(2), amt: 6000 }, { m: ym(1), amt: 6500 }, { m: ym(0), amt: 6000 }], rem: [{ d: ym(0) + '-02', v: 2000 }], auto: {}, pots: []
    });
    D.port = { assets: [{ n: 'Savings account', cat: 'bank', v: 85000, r: 2 },
      { n: 'Marina 1BR · rented', cat: 'prop', ptype: 'Apartment', v: 1150000, op: 950000, r: 6, cin: 6000, kind: 'rent', rent: { tn: 'Tenant', st: td(-120), end: td(245), a: 72000, ch: 4 } },
      { n: 'JVC 1BR · rented', cat: 'prop', ptype: 'Apartment', v: 850000, op: 700000, r: 6, cin: 4333, kind: 'rent', rent: { tn: 'Tenant', st: td(-60), end: td(305), a: 52000, ch: 4 } },
      { n: 'Gold 50 g', cat: 'gold', v: 24000, r: 5 }],
      debts: [{ n: 'Credit card', cat: 'card', bal: 4000, pay: 1000, rate: 36, lim: 30000 }],
      snaps: [], set: { earned: 25000, otherin: 0, expenses: 15650, target: 8000000, age: 38, monthly: 6000, dream: { age: 38 }, yld: 6 } };
    if (window.STARTER && STARTER.sample) try { STARTER.sample(D, kd || 'manager') } catch (e) {}
    D.tours = { money: 1, plan: 1, port: 1, future: 1 }; D.setup = { done: { goals: 1, ult: 1, health: 1, dream: 1 }, fin: td(), mode: 'quick' };
    return D;
  }

  // ---------- what each tour shows ----------
  var SEC = {
    money: { tab: 'money', ic: '💰', name: 'Money', time: 'about 5 minutes', what: 'your income, your monthly costs and what you owe',
      get: 'Then you\'ll see your own charts: where every dirham goes, what\'s left each month, and your money meter. It helps you take control of your money.',
      steps: [['This month\'s budget', '🧮 This month\'s budget', 'Ali sets a limit for each kind of spending. Every spend he adds counts against it, so he always sees what\'s left. One tap: ＋ Spend.'],
        ['My month, worked out', '📊 Worked out for him', 'Salary AED 25,000 and rent from his 2 flats come in; costs and debts go out. The Planner works out what\'s left each month by itself.'],
        ['Expenses', '🧾 Expenses', 'His regular costs: home rent, food, school fees… The ones marked automatic (rent, school, phone) come off by themselves each month.'],
        ['#gwpay', '💸 Pay yourself first', 'When salary lands, a set share goes to savings and investments first. What\'s left is what he can spend.'],
        ['My investments', '📈 Passive income', 'Rent from his 2 flats shows up here: about AED 10,300 a month that comes in whether he works or not.'],
        ['My money ', '🧰 Money managers', 'Bills with reminders, the Money flow chart, sharing with a partner, subscriptions, savings pots and more. Each one feeds the same numbers.'],
        ['#gdpanel', '⌚ Goal dial', 'His goal dial fills up by itself from what he records, so he always knows how close he is.']] },
    plan: { tab: 'plan', ic: '🎯', name: 'Goals', time: 'about 3 minutes', what: 'your profession and a money goal for the next 12 months', prof: 1,
      get: 'Then you\'ll get your 1, 3, 5 and 10-year goals, each with the 5 numbers to do every day, week and month, and a meter that fills up as you go.',
      steps: [['#gpgoals', '🎯 4 goals', 'Ali has 4 goals: 1, 3, 5 and 10 years. Each is a money number with a date, built for his job.'],
        ['Goal Meter', '🎯 Goal meter', 'Every goal comes with 5 numbers: what to do each day, week and month. The meter shows today\'s progress at a glance.'],
        ['#gp-log', '✏️ Log today', 'At the end of the day he taps ＋ and − to log what he did. One thumb, a few seconds.'],
        ['#gp-d', '☀️ Today\'s to-dos', 'The steps for today, made from his goal. Ticking them moves the meter.'],
        ['My goal flowchart', '🗺️ The big picture', 'How today\'s small steps add up to the 10-year goal.'],
        ['#gdpanel', '⌚ Goal dial', 'The dial shows his main goal: how far he is and what\'s left this month, week and day.']] },
    port: { tab: 'port', ic: '🏠', name: 'Portfolio', time: 'about 6 minutes', what: 'what you own (bank, property, gold, shares) and what you owe',
      get: 'Then you\'ll see your real net worth, your passive income and the return on each property, updated every month.',
      steps: [['My properties', '🏠 2 rented flats', 'Ali owns 2 flats worth AED 2,000,000 in total. Their value follows real sales in each building.'],
        ['#sec-own', '✅ What he owns', 'Bank, property, gold and shares in one list: about AED 2.1 million.'],
        ['#sec-owe', '⚠️ What he owes', 'One credit card. The Planner shows what it costs him and how to clear it.'],
        ['#sec-rich', '📘 Return on his flats', 'AED 124,000 rent a year on AED 2,000,000: about a 6.2% return, or AED 10,300 passive income a month.'],
        ['#sec-worth', '📈 Net worth', 'What he owns minus what he owes, tracked month by month.'],
        ['Asset Allocation', '🥧 How it\'s spread', 'How his money is split, so he can see if too much sits in one place.']] },
    future: { tab: 'future', ic: '🔮', name: 'Future', time: 'about 4 minutes', what: 'your age, when you want work to be optional, and the life you want',
      get: 'Then you\'ll see your freedom date, your Ultimate Goal number and a 20-year forecast of your wealth.',
      steps: [['My wealth funnel', '🌪️ Wealth funnel', 'Year by year: income flows into savings, then property and investments, and his net worth grows.'],
        ['My financial freedom timeline', '🏆 Freedom date', 'He\'s free when passive income covers his costs. Rent of AED 10,300 against costs of AED 15,650: about two-thirds of the way.'],
        ['Projections', '🔮 20-year forecast', 'Where his net worth and passive income are heading if he keeps going.'],
        ['My dream life plan', '🌴 Dream life', 'The life he wants and what it costs: that becomes his Ultimate Goal number.']] }
  };

  // ---------- pop-ups and the step bubble ----------
  var CSS = 'body.trON #setupc,body.trON #setupn,body.trON .setupn{display:none!important}.tr-pop{position:fixed;inset:0;z-index:10080;background:rgba(3,8,20,.72);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.tr-card{background:#0E1F3D;color:#fff;border:1px solid #D4AF37;border-radius:20px;max-width:420px;width:100%;padding:20px 18px;font:15px/1.5 Inter,Montserrat,system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.45)}' +
    '.tr-card h3{margin:0 0 8px;font:800 20px Montserrat,system-ui,sans-serif;color:#F3DC97}.tr-card p{margin:0 0 10px;color:#E6ECF5}.tr-card small{color:#AFC0D8}' +
    '.tr-b{display:block;width:100%;border:0;border-radius:12px;padding:12px;margin-top:8px;font:800 15px Montserrat,system-ui,sans-serif;cursor:pointer;background:linear-gradient(135deg,#F3D27A,#C9A227);color:#0E1F3D}' +
    '.tr-g{background:transparent;color:#F3DC97;border:1px solid rgba(243,220,151,.5)}.tr-o{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px}.tr-o button{flex:1 1 45%;border:1px solid rgba(243,220,151,.45);background:rgba(255,255,255,.06);color:#fff;border-radius:12px;padding:10px 8px;font:700 13.5px Montserrat,system-ui,sans-serif;cursor:pointer}' +
    '.tr-bub{position:fixed;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));z-index:10070;width:min(440px,calc(100% - 20px));background:#0E1F3D;color:#fff;border:1px solid #D4AF37;border-radius:18px;padding:14px 14px 12px;font:14.5px/1.45 Inter,Montserrat,system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.45)}' +
    '.tr-bub b.t{display:block;font:800 16px Montserrat,system-ui,sans-serif;color:#F3DC97;margin-bottom:4px}.tr-row{display:flex;gap:8px;align-items:center;margin-top:10px}.tr-row .tr-b{margin:0;padding:10px}.tr-row .tr-g{flex:0 0 auto;width:auto;padding:10px 12px}.tr-n{color:#AFC0D8;font-size:12px;flex:1}' +
    '.tr-hl{outline:3px solid #F3C448!important;outline-offset:3px;box-shadow:0 0 0 9999px rgba(3,8,20,.35),0 0 24px rgba(243,196,72,.65)!important;position:relative;z-index:2;border-radius:18px}' +
    '.tr-bar{position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10070;background:#0E1F3D;color:#fff;border:1px solid #D4AF37;border-radius:14px;padding:6px 8px 6px 12px;font:700 12.5px Montserrat,system-ui,sans-serif;display:flex;gap:8px;align-items:center;width:max-content;max-width:calc(100% - 16px)}.tr-bar button{border:0;border-radius:10px;padding:6px 10px;background:rgba(255,255,255,.12);color:#fff;font:700 12px Montserrat,system-ui,sans-serif;cursor:pointer}';
  function css() { if (document.getElementById('trcss')) return; var s = document.createElement('style'); s.id = 'trcss'; s.setAttribute('data-nolt', ''); s.textContent = CSS; document.head.appendChild(s) }
  function pop(html, bind) { css(); var o = document.createElement('div'); o.className = 'tr-pop'; o.setAttribute('data-nolt', ''); o.innerHTML = '<div class="tr-card" data-nolt>' + html + '</div>'; document.body.appendChild(o); bind(o); return o }
  function find(spec) { if (spec.charAt(0) === '#') return document.getElementById(spec.slice(1)); var A = document.getElementById('app'); if (!A) return null;
    return [].filter.call(A.querySelectorAll('.card'), function (c) { var h = c.querySelector('.h2,h2'); return h && h.textContent.indexOf(spec) >= 0 })[0] || null }
  function clear() { [].forEach.call(document.querySelectorAll('.tr-hl'), function (x) { x.classList.remove('tr-hl') }); var b = document.querySelector('.tr-bub'); if (b) b.remove() }

  // ---------- run a tour ----------
  function intro(sec, auto) {
    var S = SEC[sec]; if (!S || window.PLTOURON) return;
    pop('<div style="font-size:40px;text-align:center">' + S.ic + '</div><h3 style="text-align:center">See how ' + S.name + ' works</h3><p>I\'ll fill it with <b>sample data</b> (a sample member, Ali) and walk you through each part, one step at a time. Nothing is saved, and your own data stays as it is.</p>' +
      '<button class="tr-b" data-go>👀 Show me how it works</button><button class="tr-b tr-g" data-no>' + (auto ? 'Skip, I\'ll fill in mine' : 'Not now') + '</button>', function (o) {
      o.querySelector('[data-go]').onclick = function () { o.remove(); if (S.prof) profession(sec); else start(sec) };
      o.querySelector('[data-no]').onclick = function () { o.remove(); mark(sec, 'skip') } });
  }
  function profession(sec) {
    var P = [['manager', '💼 Manager / team leader'], ['broker', '🏠 Real estate agent'], ['sales', '🤝 Sales'], ['other', '🧾 Accountant / office job'], ['other', '🩺 Nurse / doctor'], ['other', '🎓 Teacher'], ['other', '🛠️ Technician / trade'], ['other', '✂️ Own small business']];
    pop('<h3>Which job should the example have?</h3><p>I\'ll fill in typical goals for that job, so you see how it works for someone like you.</p><div class="tr-o">' + P.map(function (x, i) { return '<button data-p="' + i + '">' + x[1] + '</button>' }).join('') + '</div><button class="tr-b tr-g" data-no>Cancel</button>', function (o) {
      [].forEach.call(o.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { o.remove(); start(sec, P[+b.getAttribute('data-p')][0], P[+b.getAttribute('data-p')][1]) } });
      o.querySelector('[data-no]').onclick = function () { o.remove() } });
  }
  function start(sec, kd, label) {
    var S = SEC[sec], k = K(); if (!S || !k) return;
    REAL = k.getD(); CUR = sec; window.PLTOURON = 1; document.body.classList.add('trON'); k.setD(sample(kd));
    var bar = document.createElement('div'); bar.className = 'tr-bar'; bar.setAttribute('data-nolt', ''); bar.innerHTML = '<span>👀 Sample data' + (label ? ' · ' + esc(label.replace(/^\S+\s/, '')) : '') + '</span><button data-x>✕ Exit</button>'; css(); document.body.appendChild(bar);
    bar.querySelector('[data-x]').onclick = function () { finish(false) };
    k.go(S.tab);
    var steps = S.steps.slice(), i = 0;
    var show = function () {
      clear(); [].forEach.call(document.querySelectorAll('.ob-wel'), function (x) { x.remove() });
      while (i < steps.length && !find(steps[i][0])) i++;
      if (i >= steps.length) { clear(); end(sec); return }
      var st = steps[i], el = find(st[0]); el.classList.add('tr-hl'); if (el.classList.contains('hcol')) el.classList.add('hopen');
      var dt = el.querySelector('[data-gddet]'); if (dt) dt.hidden = false;
      try { scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 140), behavior: 'smooth' }) } catch (e) { el.scrollIntoView() }
      var shown = steps.filter(function (s2) { return !!find(s2[0]) }).length, at = steps.slice(0, i + 1).filter(function (s2) { return !!find(s2[0]) }).length;
      var b = document.createElement('div'); b.className = 'tr-bub'; b.setAttribute('data-nolt', '');
      b.innerHTML = '<b class="t">' + esc(st[1]) + '</b>' + esc(st[2]) + '<div class="tr-row"><span class="tr-n">' + at + ' of ' + shown + '</span>' + (at > 1 ? '<button class="tr-b tr-g" data-pv>‹</button>' : '') + '<button class="tr-b" data-nx style="flex:0 0 auto;width:auto;padding:10px 18px">' + (at === shown ? 'Finish ›' : 'Next ›') + '</button></div>';
      document.body.appendChild(b);
      b.querySelector('[data-nx]').onclick = function () { i++; show() };
      var pv = b.querySelector('[data-pv]'); if (pv) pv.onclick = function () { i--; while (i > 0 && !find(steps[i][0])) i--; show() };
    };
    setTimeout(show, 900);
  }
  function end(sec) {
    var S = SEC[sec];
    pop('<div style="font-size:40px;text-align:center">🎉</div><h3 style="text-align:center">That\'s how ' + S.name + ' works</h3><p>Now picture it with <b>your</b> numbers.</p>' +
      '<button class="tr-b" data-mine>✨ Make it mine</button><button class="tr-b tr-g" data-later>Later</button>', function (o) {
      o.querySelector('[data-mine]').onclick = function () { o.remove(); howLong(sec) };
      o.querySelector('[data-later]').onclick = function () { o.remove(); finish(false) } });
  }
  function howLong(sec) {
    var S = SEC[sec];
    pop('<div style="font-size:40px;text-align:center">⏱️</div><h3 style="text-align:center">' + esc(S.time.charAt(0).toUpperCase() + S.time.slice(1)) + '</h3><p>A few questions about ' + esc(S.what) + '.</p><p>' + esc(S.get) + '</p><p><small>💾 Every answer saves as you go. You can stop and carry on later.</small></p>' +
      '<button class="tr-b" data-yes>✅ Yes, let me start</button><button class="tr-b tr-g" data-no>Not now</button>', function (o) {
      o.querySelector('[data-yes]').onclick = function () { o.remove(); finish(true) };
      o.querySelector('[data-no]').onclick = function () { o.remove(); finish(false) } });
  }
  // put the member's own data back, then (if they said yes) open this section's questions
  function finish(setup) {
    var k = K(), sec = CUR; clear(); var bar = document.querySelector('.tr-bar'); if (bar) bar.remove(); [].forEach.call(document.querySelectorAll('.tr-pop'), function (x) { x.remove() });
    if (REAL) k.setD(REAL); REAL = null; window.PLTOURON = 0; document.body.classList.remove('trON'); mark(sec, setup ? 'mine' : 'seen');
    if (setup) setTimeout(function () { questions(sec) }, 900);
    try { k.go(SEC[sec] ? SEC[sec].tab : 'home') } catch (e) {}
  }
  function questions(sec) {
    var k = K(), D = k.getD(), kk = { save: k.save, go: k.go, card: k.card };
    [].forEach.call(document.querySelectorAll('.ob-wel'), function (x) { x.remove() });   // reminders step aside: the member just asked for these questions
    try {
      if (sec === 'money') k.moneyQuiz();
      else if (sec === 'plan' && window.STARTER) STARTER.run(D, kk, (D.prof && D.prof.role) || '', function () { k.go('plan') });
      else if (sec === 'port') k.dreamGo();
      else if (sec === 'future' && window.SETUP && SETUP.ult) SETUP.ult(D, kk, function () { k.go('future') });
    } catch (e) {}
  }
  function mark(sec, v) { var k = K(); if (!k || !sec) return; var D = k.getD(); if (!D) return; D.tours = D.tours || {}; if (!D.tours[sec]) { D.tours[sec] = v; try { k.save() } catch (e) {} } else if (v === 'mine') { D.tours[sec] = v; try { k.save() } catch (e) {} } }

  // ---------- the first time a section is opened ----------
  var asked = {};
  function maybe(tab) {
    var sec = SEC[tab] ? tab : null; if (!sec || window.PLTOURON || window.PLDEMO || asked[sec]) return; var k = K(); if (!k) return; var D = k.getD(); if (!D || (D.tours && D.tours[sec])) return;
    asked[sec] = 1; var n = 0, t = setInterval(function () { if (++n > 20) { clearInterval(t); return } if (document.querySelector('.ob-wel,.tr-pop,.msheet') || window.PLTOURON) return; clearInterval(t); if ((window.PLTAB || tab) === tab) intro(sec, true) }, 700);
  }
  // a small "How it works" button at the top of each section, any time
  function chip(tab) {
    if (!SEC[tab] || window.PLTOURON) return; var A = document.getElementById('app'); if (!A || A.querySelector('.tr-chip')) return; css();
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tr-chip'; b.setAttribute('data-nolt', ''); b.textContent = '🎓 How ' + SEC[tab].name + ' works';
    // at the bottom of the section, quiet and still: added at the top it pushed the whole page down after it had drawn, so the screen jumped (Sam, 19 Dec 2026)
    b.style.cssText = 'display:block;margin:18px auto 8px;border:1px solid rgba(212,175,55,.6);background:transparent;color:inherit;opacity:.85;border-radius:999px;padding:6px 14px;font:700 12.5px Montserrat,system-ui,sans-serif;cursor:pointer;grid-column:1/-1;animation:none;transition:none';
    b.onclick = function () { intro(tab, false) }; A.appendChild(b);
  }
  window.TOUR = { maybe: maybe, chip: chip, intro: intro, start: start, sample: sample, SEC: SEC };
})();
