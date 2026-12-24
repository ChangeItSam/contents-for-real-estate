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
  var REAL = null, CUR = null, SAMP = null, WD = null;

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

  // (Sam, 23 Dec 2026) tab by tab: [tab, title, what it is, what changes, the change made on the sample, a note after]
  var asset = function (D, n) { return ((D.port || {}).assets || []).filter(function (x) { return x.n === n })[0] || {} };
  SEC.money.tabs = [
    ['sum', '📊 Summary', 'Ali\'s whole month on one screen: what came in, what went out and what\'s left.', 'Ali spends AED 300 at Carrefour', function (D) { D.money.tx.push({ id: 'tz1', d: td(), c: 'Food & groceries', v: 300, n: 'Carrefour' }) }, 'One spend, and every total updates by itself.'],
    ['inc', '💵 Income', 'His salary, rent and any commission or bonus, all in one place.', 'a AED 10,000 commission lands', function (D) { D.money.bonus.push({ n: 'Commission', v: 10000, d: td(), how: 'bank', acct: 'Savings account' }) }, 'Income this month goes up straight away.'],
    ['exp', '🧾 Expenses', 'Every spend counts against his monthly budget, so he always sees what\'s left to spend.', 'Ali adds a AED 250 dinner out', function (D) { D.money.tx.push({ id: 'tz2', d: td(), c: 'Fun & eating out', v: 250, n: 'Dinner out' }) }, 'Spent goes up, left to spend goes down.'],
    ['man', '🧮 Manage', 'Budgets, bills with reminders and subscriptions: the tools that keep the month under control.', 'he cancels his AED 300 gym', function (D) { D.money.subs = (D.money.subs || []).filter(function (x) { return x.n !== 'Gym' }) }, 'Less going out each month means more left over.'],
    ['sav', '🏦 Savings', 'What sits in his bank and how much he saves each month.', 'he moves AED 5,000 into savings', function (D) { var a = asset(D, 'Savings account'); a.v = (+a.v || 0) + 5000 }, 'His savings grow, and so does his net worth.'],
    ['inv', '📈 Invest', 'Money that works for him: rent from his 2 flats and his investments.', 'he invests AED 20,000 in a fund', function (D) { D.port.assets.push({ n: 'Index fund', cat: 'shares', v: 20000, r: 8 }) }, 'Investments grow while he sleeps.']];
  SEC.port.tabs = [
    ['sum', '📈 Summary', 'His net worth: everything he owns minus everything he owes.', 'his Marina flat goes up AED 100,000 in value', function (D) { var a = asset(D, 'Marina 1BR · rented'); a.v = (+a.v || 0) + 100000 }, 'Property values follow real sales in each building.'],
    ['prop', '🏠 Properties', 'His 2 flats: value, rent coming in and the return on each.', 'the JVC rent goes up to AED 56,000 a year', function (D) { var a = asset(D, 'JVC 1BR · rented'); if (a.rent) a.rent.a = 56000; a.cin = 4667 }, 'More rent means more passive income every month.'],
    ['own', '✅ I own', 'Bank, property, gold and shares in one list.', 'he buys AED 12,000 more gold', function (D) { var a = asset(D, 'Gold 50 g'); a.v = (+a.v || 0) + 12000 }, ''],
    ['owe', '⚠️ I owe', 'His debts, what they cost him and how to clear them.', 'he pays AED 3,000 off his credit card', function (D) { var d = (D.port.debts || [])[0]; if (d) d.bal = Math.max(0, (+d.bal || 0) - 3000) }, 'Less debt, higher net worth.'],
    ['goals', '🎯 Goals', 'His money goals, each with a date and how far he is.', '', null, ''],
    ['truth', '⚖️ In vs out', 'The moment of truth: does more come in than goes out?', '', null, ''],
    ['rich', '📘 Rich Dad', 'Assets put money in his pocket; liabilities take it out.', '', null, '']];
  SEC.future.tabs = [
    ['proj', '🏆 My freedom', 'When work becomes optional: passive income covers his costs.', 'he saves AED 9,000 a month instead of 6,000', function (D) { D.port.set.monthly = 9000 }, 'Saving more brings his freedom date closer.'],
    ['fun', '🌪️ Wealth funnel', 'Year by year: income flows into savings, then property and investments.', 'his salary goes up to AED 30,000', function (D) { D.port.set.earned = 30000; if (D.money.inc[0]) { D.money.inc[0].v = 30000; D.money.inc[0].basic = 30000 } }, 'More income, a wider funnel.'],
    ['fam', '👨‍👩‍👧 Family freedom', 'What his family needs to be free too.', '', null, ''],
    ['sci', '🧠 Why it works', 'Why seeing your future keeps you going.', '', null, '']];
  SEC.plan.tabs = [
    ['mine', '🎯 My goals', 'His 4 goals (1, 3, 5 and 10 years), each with the numbers to do every day, week and month.', 'Ali logs today\'s work', function (D) { var G = (D.goals || []).concat(D.goal ? [D.goal] : []); for (var j = 0; j < G.length; j++) { var B = G[j] && (G[j].lad || G[j].pm); if (B && B.params && B.params.length) { B.log = B.log || []; B.params.forEach(function (p2, ix) { if (p2.u !== 'AED') B.log.push({ i: ix, d: td(), n: Math.max(1, Math.round((+p2.of || 5) / 2)) }) }); break } } }, 'His goal meter fills up as he logs.'],
    ['set', '➕ Set a goal', 'A new goal in a few taps: what, how much and by when.', '', null, ''],
    ['done', '🏆 Achieved', 'Goals he has reached, kept as proof of progress.', '', null, '']];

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
  CSS += 'body.trON #festc{display:none!important}.tr-bub.tr-at{bottom:auto}.tr-ar{position:absolute;top:-9px;width:16px;height:16px;background:#0E1F3D;border-left:1px solid #D4AF37;border-top:1px solid #D4AF37;transform:rotate(45deg)}.tr-ch{margin-top:8px;padding:8px 10px;border-radius:12px;background:rgba(243,196,72,.1);border:1px dashed rgba(243,196,72,.55);font-size:13.5px}.tr-ch s{opacity:.7}.tr-d{margin-top:3px}.tr-w{animation:trb 1s infinite}@keyframes trb{50%{opacity:.45}}' +
    '.tr-tab{box-shadow:0 0 0 3px #F3C448,0 0 22px rgba(243,196,72,.8)!important;outline:0!important;z-index:3}@keyframes trp{0%,100%{box-shadow:0 0 0 0 rgba(243,196,72,0)}40%{box-shadow:0 0 0 6px rgba(243,196,72,.75);background:rgba(243,196,72,.28)}}.tr-pulse{animation:trp 1.1s ease 3;border-radius:6px}';
  // (Sam, 24 Dec 2026) the tour bubble is golden and 5% see-through, so it stands out from the app behind it
  CSS += '.tr-bub.tr-at{transition:top .35s ease,left .35s ease}.tr-bub>*{transition:opacity .22s ease}.tr-bub.tr-swap>*{opacity:0;transition:none}.tr-bub .tr-ar{transition:left .35s ease}' +
    '.tr-bub{background:linear-gradient(160deg,rgba(255,233,168,.95),rgba(246,196,92,.95) 55%,rgba(226,164,56,.95))!important;color:#13233F!important;border:1.5px solid #FFF0BF!important;box-shadow:0 0 26px rgba(245,184,65,.6),0 16px 40px rgba(0,0,0,.45)!important}' +
    '.tr-bub b.t{color:#0B1A33!important}.tr-bub .tr-ar{background:#FFE6A3!important;border-color:#FFF0BF!important}.tr-bub .tr-n{color:#5A4512!important}' +
    '.tr-bub .tr-ch{background:rgba(11,26,51,.1)!important;border-color:rgba(11,26,51,.45)!important;color:#13233F!important}.tr-bub .tr-ch b{color:#0B1A33!important}' +
    '.tr-bub .tr-b:not(.tr-g){background:linear-gradient(160deg,#183462,#0B1A33)!important;color:#FFD166!important;border:1px solid #0B1A33!important;box-shadow:0 4px 12px rgba(11,26,51,.35)!important}' +
    '.tr-bub .tr-g{background:transparent!important;color:#0B1A33!important;border:1.5px solid rgba(11,26,51,.55)!important}';
  function css() { if (document.getElementById('trcss')) return; var s = document.createElement('style'); s.id = 'trcss'; s.setAttribute('data-nolt', ''); s.textContent = CSS; document.head.appendChild(s) }
  function pop(html, bind) { css(); var o = document.createElement('div'); o.className = 'tr-pop'; o.setAttribute('data-nolt', ''); o.innerHTML = '<div class="tr-card" data-nolt>' + html + '</div>'; document.body.appendChild(o); bind(o); return o }
  function find(spec) { if (spec.charAt(0) === '#') return document.getElementById(spec.slice(1)); var A = document.getElementById('app'); if (!A) return null;
    return [].filter.call(A.querySelectorAll('.card'), function (c) { var h = c.querySelector('.h2,h2'); return h && h.textContent.indexOf(spec) >= 0 })[0] || null }
  function unhl() { [].forEach.call(document.querySelectorAll('.tr-hl,.tr-pulse'), function (x) { x.classList.remove('tr-hl', 'tr-tab', 'tr-pulse') }) }
  function clear() { [].forEach.call(document.querySelectorAll('.tr-hl,.tr-pulse'), function (x) { x.classList.remove('tr-hl', 'tr-tab', 'tr-pulse') }); var b = document.querySelector('.tr-bub'); if (b) b.remove() }

  // ---------- run a tour ----------
  // (Sam, 23 Dec 2026) the tour goes tab by tab: the pop-up sits on the tab it explains, the sample changes in front of you
  // (before → after), Next moves to the next tab, and at the end the sample is gone and the section is back to normal.
  var VIEW = { money: function (D, v) { D.ui = D.ui || {}; D.ui.mtab = v }, port: function (D, v) { D.ui = D.ui || {}; D.ui.v_port = v }, future: function (D, v) { D.ui = D.ui || {}; D.ui.v_future = v }, plan: function (D, v) { window.__gview = v } };
  var TABSEL = { money: '.mtabs [data-mt="{v}"]', port: '[data-vt="{v}"]', future: '[data-vt="{v}"]', plan: '[data-gv="{v}"]' };
  function intro(sec, auto) {
    var S = SEC[sec]; if (!S || window.PLTOURON) return;
    pop('<div style="font-size:40px;text-align:center">' + S.ic + '</div><h3 style="text-align:center">See how ' + S.name + ' works</h3><p>I\'ll fill it with <b>sample data</b> (a sample member, Ali) and go through each tab, one at a time, showing what changes. Nothing is saved, and at the end your own data comes back exactly as it was.</p>' +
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
  // the numbers on screen, so a change can be shown as before → after
  function nums() { var A = document.getElementById('app'), out = []; if (!A) return out;
    [].forEach.call(A.querySelectorAll('b,strong,.big'), function (e) { if (!e.offsetParent || e.querySelector('b,strong')) return; var t = e.textContent.replace(/\s+/g, ' ').trim(); if (!/\d/.test(t) || t.length > 22) return;
      var c = e.closest('section,.card,.stat') || A, h = c.querySelector('.h2,h2,small'), lab = ''; var st = e.closest('.stat'); if (st) { var sm = st.querySelector('small'); lab = sm ? sm.textContent.trim() : '' } if (!lab) { var nx = e.nextElementSibling; lab = nx && nx.tagName === 'SMALL' ? nx.textContent.trim() : '' } if (!lab && h) lab = h.textContent.trim();
      out.push({ e: e, t: t, lab: lab.replace(/\s+/g, ' ').slice(0, 40), k: (h ? h.textContent.trim().slice(0, 30) : '') + '|' + lab }) }); return out }
  function diff(A0, A1) { var by = {}, ch = []; A0.forEach(function (x) { (by[x.k] = by[x.k] || []).push(x.t) }); var seen = {};
    A1.forEach(function (x) { var L = by[x.k], i = seen[x.k] = (seen[x.k] || 0); seen[x.k]++; if (L && L[i] != null && L[i] !== x.t) ch.push({ e: x.e, from: L[i], to: x.t, lab: x.lab }) }); return ch }
  function place(b, el) {   // the bubble sits right under the tab, with an arrow pointing at it
    var r = el.getBoundingClientRect(), W = Math.min(440, innerWidth - 20), L = Math.max(10, Math.min(innerWidth - W - 10, r.left + r.width / 2 - W / 2));
    b.style.left = L + 'px'; b.style.transform = 'none'; b.style.bottom = 'auto'; b.style.top = Math.min(innerHeight - b.offsetHeight - 10, r.bottom + 14) + 'px';
    var ar = b.querySelector('.tr-ar'); if (ar) ar.style.left = Math.max(16, Math.min(W - 30, r.left + r.width / 2 - L - 9)) + 'px' }
  function start(sec, kd, label) {
    var S = SEC[sec], k = K(); if (!S || !k) return;
    REAL = k.getD(); CUR = sec; window.PLTOURON = 1; document.body.classList.add('trON'); SAMP = sample(kd); k.setD(SAMP);
    var bar = document.createElement('div'); bar.className = 'tr-bar'; bar.setAttribute('data-nolt', ''); bar.innerHTML = '<span>👀 Sample data' + (label ? ' · ' + esc(label.replace(/^\S+\s/, '')) : '') + '</span><button data-x>✕ Exit</button>'; css(); document.body.appendChild(bar);
    bar.querySelector('[data-x]').onclick = function () { finish(false) };
    var steps = S.tabs.slice(), i = 0, tok = 0, busy = 0;
    // (Sam, 24 Dec 2026) the tour holds the screen: if anything swaps the sample for the saved data, the sample and the step come straight back
    clearInterval(WD); WD = setInterval(function () { if (!window.PLTOURON) { clearInterval(WD); return } if (SAMP && k.getD() !== SAMP) { k.setD(SAMP); show() } else if (!document.querySelector('.tr-bub') && !document.querySelector('.tr-pop') && !busy) show(); if (!document.body.contains(bar)) document.body.appendChild(bar) }, 700);
    var tabEl = function (st) { return document.querySelector(TABSEL[sec].replace('{v}', st[0])) };
    var render = function (st) { if (SAMP && k.getD() !== SAMP) k.setD(SAMP); VIEW[sec](k.getD(), st[0]); window.__navTop = 0; k.go(S.tab); var e = tabEl(st); if (e) jump(e) };   // (Sam, 24 Dec 2026) no flicker: the page is redrawn and put back at the tab in the same frame
    var jump = function (el) { try { var row = el.parentElement; row.scrollLeft = Math.max(0, el.offsetLeft - row.offsetLeft - 40) } catch (e) {} try { scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 92), behavior: 'instant' }) } catch (e) { scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - 92)) } };
    var show = function (back) {
      var my = ++tok; busy = 1; unhl(); [].forEach.call(document.querySelectorAll('.ob-wel,.msheet'), function (x) { x.remove() });
      if (i >= steps.length) { busy = 0; clear(); done(sec); return }
      render(steps[i]);
      (function () {
        var el = tabEl(steps[i]); if (!el) { if (back) { i--; if (i < 0) i = 0 } else i++; setTimeout(function () { show(back) }, 0); return }
        var st = steps[i], n = steps.length, at = i + 1;
        el.classList.add('tr-hl', 'tr-tab');
        var b = document.querySelector('.tr-bub'); if (!b) { b = document.createElement('div'); b.className = 'tr-bub tr-at'; b.setAttribute('data-nolt', ''); document.body.appendChild(b) }
        b.classList.add('tr-swap');
        b.innerHTML = '<i class="tr-ar"></i><b class="t">' + esc(st[1]) + '</b><div>' + esc(st[2]) + '</div><div class="tr-ch" hidden></div><div class="tr-row"><span class="tr-n">Tab ' + at + ' of ' + n + '</span>' + (at > 1 ? '<button class="tr-b tr-g" data-pv>‹</button>' : '') + (st[3] ? '<button class="tr-b tr-g" data-rp hidden>↻</button>' : '') + '<button class="tr-b" data-nx style="flex:0 0 auto;width:auto;padding:10px 18px">' + (at === n ? 'Finish ✓' : 'Next tab ›') + '</button></div>';
        place(b, el); busy = 0; requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.remove('tr-swap') }) });
        b.querySelector('[data-nx]').onclick = function () { i++; show() };
        var pv = b.querySelector('[data-pv]'); if (pv) pv.onclick = function () { i--; show(true) };
        if (st[3]) { var play = function () { var ch = b.querySelector('.tr-ch'); ch.hidden = false; ch.innerHTML = '<span class="tr-w">▶ Watch: ' + esc(st[3]) + '…</span>'; place(b, el);
            setTimeout(function () { if (my !== tok) return; var A0 = nums(); try { st[4](k.getD()) } catch (e) {} render(st);
              (function () { if (my !== tok) return; var e2 = tabEl(st); if (e2) e2.classList.add('tr-hl', 'tr-tab'); var C = diff(A0, nums());
                C.slice(0, 6).forEach(function (c) { c.e.classList.add('tr-pulse') });
                ch.innerHTML = '<b style="color:#F3DC97">✔ ' + esc(st[3]) + '</b>' + (C.length ? C.slice(0, 3).map(function (c) { return '<div class="tr-d">' + (c.lab ? esc(c.lab) + ': ' : '') + '<s>' + esc(c.from) + '</s> → <b>' + esc(c.to) + '</b></div>' }).join('') : '') + (st[5] ? '<div class="tr-d">' + esc(st[5]) + '</div>' : '');
                var rp = b.querySelector('[data-rp]'); if (rp) rp.hidden = true; if (e2) place(b, e2) })() }, 1400) };
          setTimeout(function () { if (my === tok) play() }, 900) }
      })();
    };
    setTimeout(show, 700);
  }
  // the end: the sample is gone and the section is back to normal, with the member's own data
  function done(sec) { var S = SEC[sec]; finish(false);
    setTimeout(function () { pop('<div style="font-size:40px;text-align:center">🎉</div><h3 style="text-align:center">That\'s how ' + S.name + ' works</h3><p>The sample is gone: this is your own ' + S.name + ' again, exactly as it was. Want it to work like that with <b>your</b> numbers?</p>' +
      '<button class="tr-b" data-mine>✨ Make it mine</button><button class="tr-b tr-g" data-later>Close</button>', function (o) {
      o.querySelector('[data-mine]').onclick = function () { o.remove(); howLong(sec) };
      o.querySelector('[data-later]').onclick = function () { o.remove() } }) }, 900) }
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
      o.querySelector('[data-yes]').onclick = function () { o.remove(); if (window.PLTOURON) finish(true); else { mark(sec, 'mine'); setTimeout(function () { questions(sec) }, 300) } };
      o.querySelector('[data-no]').onclick = function () { o.remove(); if (window.PLTOURON) finish(false) } });
  }
  // put the member's own data back, then (if they said yes) open this section's questions
  function finish(setup) {
    var k = K(), sec = CUR; clearInterval(WD); SAMP = null; clear(); var bar = document.querySelector('.tr-bar'); if (bar) bar.remove(); [].forEach.call(document.querySelectorAll('.tr-pop'), function (x) { x.remove() });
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
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tr-chip'; b.setAttribute('data-nolt', ''); b.textContent = '👀 Show me how ' + SEC[tab].name + ' works · with sample data';
    // at the bottom of the section, quiet and still: added at the top it pushed the whole page down after it had drawn, so the screen jumped (Sam, 19 Dec 2026)
    b.style.cssText = 'display:block;margin:18px auto 8px;border:1px solid rgba(212,175,55,.6);background:transparent;color:inherit;opacity:.85;border-radius:999px;padding:6px 14px;font:700 12.5px Montserrat,system-ui,sans-serif;cursor:pointer;grid-column:1/-1;animation:none;transition:none';
    b.onclick = function () { intro(tab, false) }; A.appendChild(b);
  }
  window.TOUR = { maybe: maybe, chip: chip, intro: intro, start: start, sample: sample, SEC: SEC };
})();
