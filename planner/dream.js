/* DREAM — "My dream life" test (Sam, 10 Dec 2026)
   About 30 easy questions on the life someone wants (holidays every 6 months, family, home, school, parents,
   when to stop working), turned into a monthly lifestyle cost, an FI number and goal bars measured against
   what is already in their Planner. Saves the answers in D.port.set.dream and feeds the freedom meter. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(n || 0).toLocaleString('en-US') };
  var K = function (v) { v = Math.round(v || 0); return v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(v) };
  var Y0 = new Date().getFullYear();
  // [id, section, question, help, type, options [label, value] | number placeholder]
  var Q = [
    ['age', '🙋 About me', 'How old are you?', '', 'num', '35'],
    ['fam', '🙋 About me', 'Who is in your family plan?', 'Everyone your money looks after at home.', 'opt', [['Just me', 1], ['Me and my partner', 2], ['Partner + 1–2 children', 3], ['Partner + 3 or more children', 4]]],
    ['live', '🙋 About me', 'Where do you want to live when you are free?', '', 'opt', [['Dubai / UAE', 'uae'], ['My home country', 'home'], ['Both, part of the year each', 'both'], ['Somewhere new', 'new']]],
    ['why', '🙋 About me', 'Why do you want financial freedom most?', 'Your reason keeps you going.', 'opt', [['🕰️ Time with family', 'family'], ['✈️ Travel the world', 'travel'], ['💪 Health and peace', 'health'], ['🏛️ Leave a legacy', 'legacy']]],
    ['happy', '🙋 About me', 'How happy are you with your life today?', '1 = not at all, 10 = very happy.', 'opt', [['1–3', 2], ['4–6', 5], ['7–8', 7.5], ['9–10', 9.5]]],
    ['home', '🏠 Home', 'Your home when you are free:', '', 'opt', [['Rent a home', 'rent'], ['Own an apartment', 'apt'], ['Own a villa / townhouse', 'villa'], ['I already own my home', 'own']]],
    ['rentc', '🏠 Home', 'If you rent, about how much a month?', 'Skip if you will own.', 'opt', [['AED 4,000', 4000], ['AED 7,000', 7000], ['AED 12,000', 12000], ['AED 20,000+', 20000], ['I will own', 0]]],
    ['hval', '🏠 Home', 'If you want to buy a home, about what price?', '', 'opt', [['AED 1M', 1e6], ['AED 2M', 2e6], ['AED 3.5M', 3.5e6], ['AED 6M+', 6e6], ['Not buying', 0]]],
    ['base', '🛒 Monthly life', 'Food, bills, phone and groceries each month:', 'For the whole family.', 'opt', [['Simple · AED 3,000', 3000], ['Comfortable · AED 6,000', 6000], ['Generous · AED 10,000', 10000], ['Luxury · AED 18,000', 18000]]],
    ['dine', '🛒 Monthly life', 'Eating out, shopping and fun each month:', '', 'opt', [['AED 1,000', 1000], ['AED 3,000', 3000], ['AED 6,000', 6000], ['AED 12,000', 12000]]],
    ['car', '🛒 Monthly life', 'Cars:', 'Running costs, insurance and replacing them over time.', 'opt', [['No car', 0], ['1 car', 2000], ['2 cars', 4000], ['Luxury cars', 8000]]],
    ['help', '🛒 Monthly life', 'Help at home (maid, driver, nanny):', '', 'opt', [['None', 0], ['Part-time', 1500], ['1 full-time', 3000], ['2 or more', 6000]]],
    ['health', '🛒 Monthly life', 'Health insurance and care for the family:', '', 'opt', [['Basic · AED 800', 800], ['Good · AED 2,000', 2000], ['Premium · AED 4,500', 4500]]],
    ['school', '🎓 Children', 'School fees each month (all children):', 'Choose None if no children at school.', 'opt', [['None', 0], ['AED 2,500', 2500], ['AED 6,000', 6000], ['AED 12,000', 12000]]],
    ['uni', '🎓 Children', 'A university fund for your children:', 'Saved once, before they start.', 'opt', [['Not needed', 0], ['AED 250K', 250000], ['AED 500K', 500000], ['AED 1M', 1e6]]],
    ['parents', '❤️ Family', 'Money you send to parents or family each month:', '', 'opt', [['None', 0], ['AED 1,500', 1500], ['AED 3,500', 3500], ['AED 7,000', 7000]]],
    ['give', '❤️ Family', 'Giving and charity each month:', '', 'opt', [['None', 0], ['AED 500', 500], ['AED 1,500', 1500], ['AED 4,000', 4000]]],
    ['trips', '✈️ Holidays', 'How many holidays a year?', 'Every 6 months = 2 a year.', 'opt', [['1 a year', 1], ['Every 6 months (2)', 2], ['Every 3 months (4)', 4], ['Every month', 12]]],
    ['tripc', '✈️ Holidays', 'What does one family holiday cost?', 'Flights, hotel, food and fun.', 'opt', [['Budget · AED 8,000', 8000], ['Comfort · AED 20,000', 20000], ['Premium · AED 40,000', 40000], ['Luxury · AED 80,000', 80000]]],
    ['hobby', '✈️ Holidays', 'Hobbies, sport and learning each month:', '', 'opt', [['AED 300', 300], ['AED 1,000', 1000], ['AED 2,500', 2500], ['AED 5,000', 5000]]],
    ['dream', '✨ Dreams', 'One big dream to buy:', 'A second home, a boat, a business…', 'opt', [['Nothing big', 0], ['AED 250K', 250000], ['AED 1M', 1e6], ['AED 3M', 3e6]]],
    ['legacy', '✨ Dreams', 'Money you want to leave to your family:', 'On top of your freedom number.', 'opt', [['Nothing set aside', 0], ['AED 1M', 1e6], ['AED 3M', 3e6], ['AED 10M', 1e7]]],
    ['ratrace', '🐀 Out of the rat race', 'By when should your passive income pay your bills?', 'Rent, dividends and business income, without you working.', 'opt', [['In 3 years', 3], ['In 5 years', 5], ['In 10 years', 10], ['In 15 years', 15]]],
    ['props', '🐀 Out of the rat race', 'How many properties paying you rent do you want?', '', 'opt', [['1', 1], ['2–3', 3], ['4–5', 5], ['6 or more', 8]]],
    ['debt', '🐀 Out of the rat race', 'Be debt-free (cards, car, loans) within:', '', 'opt', [['1 year', 1], ['3 years', 3], ['5 years', 5], ['I have no debt', 0]]],
    ['cush', '🛟 Safety', 'Savings for a rainy day:', 'How many months of life costs you keep in cash.', 'opt', [['3 months', 3], ['6 months', 6], ['12 months', 12]]],
    ['ret', '🏖️ Retirement', 'At what age do you want work to be optional?', '', 'opt', [['45', 45], ['50', 50], ['55', 55], ['60', 60], ['65', 65]]],
    ['after', '🏖️ Retirement', 'After you are free, will you still work?', '', 'opt', [['Stop completely', 'stop'], ['Part-time, for passion', 'part'], ['Keep my business running', 'biz']]],
    ['inv', '📈 Today', 'How much can you invest every month now? (AED)', 'Your best honest number.', 'num', '5000'],
    ['risk', '📈 Today', 'How do you like to invest?', '', 'opt', [['Safe · about 5% a year', 5], ['Balanced · about 7%', 7], ['Growth · about 9%', 9]]]
  ];
  var IMG = '/planner/img/goals/';
  var SEC = {
    '🙋 About me': ['family_2', 'Imagine a slow Sunday with the people you love, and no alarm for Monday.'],
    '🏠 Home': ['prop_0', 'Imagine turning the key to a home that is fully yours.'],
    '🛒 Monthly life': ['family_4', 'Imagine dinner by the water, ordering without looking at the prices.'],
    '🎓 Children': ['family_0', 'Imagine their graduation day, with the fees already paid.'],
    '❤️ Family': ['family_1', 'Imagine your parents never having to ask, because you already sent it.'],
    '✈️ Holidays': ['life_3', 'Imagine a beach every six months, with no leave to ask for.'],
    '✨ Dreams': ['life_2', 'Imagine buying the thing you always wanted, in cash.'],
    '🐀 Out of the rat race': ['money_2', 'Imagine your phone buzzing: rent has landed, and you did not go to work today.'],
    '🛟 Safety': ['money_0', 'Imagine bad news arriving and you staying calm, because you are covered.'],
    '🏖️ Retirement': ['prop_5', 'Imagine waking up when you want, every day, for the rest of your life.'],
    '📈 Today': ['money_3', 'Every big life starts with a small amount, invested every month.']
  };
  // some answers change the picture
  var OPT = { why: { family: 'family_2', travel: 'life_3', health: 'health_3', legacy: 'money_5' }, home: { rent: 'prop_3', apt: 'prop_3', villa: 'life_1', own: 'prop_0' }, tripc: { 8000: 'life_4', 20000: 'life_3', 40000: 'life_0', 80000: 'life_0' }, car: { 8000: 'life_1' }, dream: { 3e6: 'prop_5', 1e6: 'life_1' }, legacy: { 1e6: 'money_5', 3e6: 'money_5', 1e7: 'money_5' }, after: { stop: 'life_3', part: 'learn_3', biz: 'work_1' } };
  function pic(q, v) { var m = OPT[q[0]]; return IMG + ((m && v != null && m[v]) || SEC[q[1]][0]) + '.jpg' }
  function css() { if (document.getElementById('drcss')) return; var st = document.createElement('style'); st.id = 'drcss';
    st.textContent = '@keyframes drkb{0%{transform:scale(1.04) translate(0,0)}100%{transform:scale(1.16) translate(-2%,-2%)}}.dr-pic{position:relative;height:170px;border-radius:16px;overflow:hidden;margin:10px 0 4px;background:#081428}.dr-pic img{width:100%;height:100%;object-fit:cover;animation:drkb 9s ease-in-out infinite alternate;transition:opacity .35s}.dr-pic .dr-im{position:absolute;left:0;right:0;bottom:0;padding:26px 14px 10px;background:linear-gradient(transparent,rgba(3,8,20,.92));color:#fff;font:700 14px/1.45 Montserrat,system-ui,sans-serif}.dr-pic .dr-im b{color:#ffd23f}.dr-col{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;border-radius:14px;overflow:hidden;margin:10px 0}.dr-col img{width:100%;height:92px;object-fit:cover;animation:drkb 10s ease-in-out infinite alternate}@media (min-width:700px){.dr-pic{height:230px}.dr-col img{height:130px}}';
    document.head.appendChild(st) }
  // a picture of the life they described, in their own answers
  function story(A, R) {
    var y = new Date().getFullYear() + R.yrs, L = [];
    L.push('It is ' + y + '. You are ' + R.ret + ', and work is optional.');
    if (R.trips) L.push('You take ' + (R.trips >= 12 ? 'a trip every month' : R.trips === 1 ? 'a holiday every year' : R.trips + ' holidays a year') + '.');
    if (A.home === 'villa') L.push('You live in your own villa.'); else if (A.home === 'apt' || A.home === 'own') L.push('You live in a home that is fully yours.');
    if (+A.parents) L.push('Your parents are looked after every month.');
    if (+A.uni) L.push('The university fund is ready.');
    if (+A.dream) L.push('And the big dream is bought.');
    return L.join(' ');
  }
  function calc(A, cur) {
    var a = function (k) { return A[k] == null ? 0 : A[k] }, own = /apt|villa|own/.test(a('home'));
    var house = own ? (a('home') === 'villa' ? 2500 : 1200) : (+a('rentc') || 7000);
    var mo = { '🏠 Home': house, '🛒 Living': +a('base') || 6000, '🍽️ Fun & dining': +a('dine'), '🚗 Cars': +a('car'), '🧹 Help at home': +a('help'), '🩺 Health': +a('health') || 800, '🎓 School': +a('school'), '❤️ Family & giving': (+a('parents')) + (+a('give')), '✈️ Holidays': Math.round((+a('trips') || 2) * (+a('tripc') || 20000) / 12), '🎨 Hobbies': +a('hobby') };
    var L = 0; for (var k in mo) L += mo[k];
    var oneoff = (a('home') === 'apt' || a('home') === 'villa' ? +a('hval') : 0) + (+a('uni')) + (+a('dream')) + (+a('legacy'));
    var FI = L * 12 * 25 + oneoff, age = +a('age') || cur.age || 35, ret = +a('ret') || 60, yrs = Math.max(1, ret - age), r = (+a('risk') || 7) / 100 / 12, n = yrs * 12;
    var fv0 = cur.nw * Math.pow(1 + r, n), need = Math.max(0, FI - fv0), pmt = need > 0 ? need * r / (Math.pow(1 + r, n) - 1) : 0;
    return { mo: mo, L: L, oneoff: oneoff, FI: FI, age: age, ret: ret, yrs: yrs, pmt: pmt, trip: +a('tripc') || 20000, trips: +a('trips') || 2 };
  }
  function bars(A, R, cur) {
    var a = function (k) { return A[k] == null ? 0 : A[k] }, B = [];
    var P = function (x, y) { return y > 0 ? Math.max(0, Math.min(1, x / y)) : 1 };
    B.push(['✈️', 'Next holiday fund', 'AED ' + fmt(R.trip) + ' saved for the next trip (' + R.trips + ' a year)', P(cur.liq, R.trip), '#3ce6d2']);
    B.push(['🛟', 'Rainy-day savings', (+a('cush') || 6) + ' months × AED ' + fmt(R.L) + ' = AED ' + fmt((+a('cush') || 6) * R.L), P(cur.liq, (+a('cush') || 6) * R.L), '#b48cff']);
    if (cur.debt > 0 || +a('debt')) B.push(['🔓', 'Debt-free by ' + (Y0 + (+a('debt') || 1)), cur.debt > 0 ? 'AED ' + fmt(cur.debt) + ' still owed' : 'No debt ✓', cur.debt > 0 ? (cur.a > 0 ? Math.max(0, 1 - cur.debt / cur.a) : 0) : 1, '#5aa0ff']);
    B.push(['💸', 'Out of the rat race by ' + (Y0 + (+a('ratrace') || 10)), 'Passive income AED ' + fmt(cur.pas) + ' of AED ' + fmt(R.L) + ' a month', P(cur.pas, R.L), '#7cf29c']);
    B.push(['🏠', 'Properties paying rent', cur.rented + ' of ' + (+a('props') || 3), P(cur.rented, +a('props') || 3), '#ff9f43']);
    if (a('home') === 'apt' || a('home') === 'villa') B.push(['🏡', 'My own home', 'AED ' + fmt(+a('hval')) + ' home', 0, '#ffd23f']);
    if (+a('uni')) B.push(['🎓', 'University fund', 'AED ' + fmt(+a('uni')), 0, '#ff8fb0']);
    B.push(['🏁', 'My dream-life number', 'Net worth AED ' + K(cur.nw) + ' of AED ' + K(R.FI), P(cur.nw, R.FI), '#ffd23f']);
    B.push(['🏖️', 'Work optional at ' + R.ret + ' (' + (Y0 + R.yrs) + ')', 'Invest AED ' + fmt(R.pmt) + ' a month · you invest AED ' + fmt(cur.mo), R.pmt > 0 ? P(cur.mo, R.pmt) : 1, '#5aa0ff']);
    return B;
  }
  function card(D, k, cur, card0) {
    var S = D.port.set, A = S.dream || null, R = A ? calc(A, cur) : null;
    var h = '<div class="h2">🌴 My dream life plan</div>';
    if (!A) { css(); h += '<div class="dr-pic"><img alt="" loading="lazy" src="' + IMG + 'life_3.jpg"><div class="dr-im">✨ Imagine a beach every six months, your family looked after, and <b>work optional</b>.</div></div>' }
    if (!A) h += '<p class="sub">Holidays every 6 months, family looked after, everything paid off, and work optional when you choose. Answer 30 easy questions (about 3 minutes) and I turn your answers into your goals.</p><button class="btn full" id="drgo">🌴 Take my dream life test</button>';
    else {
      var B = bars(A, R, cur), all = Math.round(B.reduce(function (t, x) { return t + x[3] }, 0) / B.length * 100);
      css(); var cp = [pic(Q[3], A.why), pic(Q[5], A.home), pic(Q[18], A.tripc)].filter(function (x, i, a) { return a.indexOf(x) === i }); while (cp.length < 3) cp.push(IMG + (cp.length === 1 ? 'prop_5' : 'money_3') + '.jpg');
      h += '<div class="dr-col">' + cp.slice(0, 3).map(function (u) { return '<img alt="" loading="lazy" src="' + u + '">' }).join('') + '</div><p style="font:700 14px/1.55 Montserrat,system-ui,sans-serif;color:#fff;margin:4px 0 8px">✨ ' + esc(story(A, R)) + '</p>';
      h += '<p class="sub">Your dream life costs <b style="color:#ffd23f">AED ' + fmt(R.L) + ' a month</b> (AED ' + fmt(R.L * 12) + ' a year). × 25' + (R.oneoff ? ' + AED ' + K(R.oneoff) + ' for one-off dreams' : '') + ' = <b style="color:#ffd23f">AED ' + fmt(R.FI) + '</b> to make work optional.</p>' +
        '<div class="ff-h" style="margin:8px 0"><b>🎯 My dream life goals</b><span style="font:900 22px Montserrat,system-ui;color:#3ce6d2">' + all + '%</span></div>' +
        B.map(function (x) { var pc = Math.round(x[3] * 100); return '<div style="margin:9px 0"><div style="display:flex;justify-content:space-between;gap:8px;font:800 13.5px Montserrat,system-ui,sans-serif;color:#fff"><span>' + x[0] + ' ' + esc(x[1]) + '</span><span style="color:' + x[4] + '">' + pc + '%</span></div><div style="height:12px;border-radius:7px;background:rgba(255,255,255,.08);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.max(pc ? 3 : 0, pc) + '%;background:linear-gradient(90deg,' + x[4] + '66,' + x[4] + ');border-radius:7px"></i></div><small style="color:#9FB2CF;font-size:12px">' + esc(x[2]) + '</small></div>' }).join('') +
        '<details style="margin-top:8px"><summary style="cursor:pointer;color:#ffd23f;font-weight:800">🧾 Where AED ' + fmt(R.L) + ' a month goes</summary>' + Object.keys(R.mo).filter(function (q) { return R.mo[q] > 0 }).map(function (q) { return '<div class="pt-row"><span>' + q + '</span><b>AED ' + fmt(R.mo[q]) + '</b></div>' }).join('') + '</details>' +
        '<div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" id="drgl" style="flex:1">➕ Add these to my goals</button><button class="btn ghost sm" id="drgo" style="flex:1">🔄 Retake the test</button></div>';
    }
    var c = card0(h);
    c.querySelector('#drgo').onclick = function () { test(D, k, cur) };
    var gl = c.querySelector('#drgl'); if (gl) gl.onclick = function () {
      S.goals = S.goals || []; var have = S.goals.map(function (g) { return g.n }), by = function (y) { return (Y0 + y) + '-12' };
      var add = [['✈️ Next holiday', R.trip, by(0)], ['🛟 Rainy-day savings', (+A.cush || 6) * R.L, by(1)]];
      if (A.home === 'apt' || A.home === 'villa') add.push(['🏡 My own home (deposit 25%)', Math.round(+A.hval * 0.25), by(3)]);
      if (+A.uni) add.push(['🎓 University fund', +A.uni, by(10)]); if (+A.dream) add.push(['✨ My big dream', +A.dream, by(8)]);
      add.push(['🏁 Dream-life number', R.FI, by(R.yrs)]);
      var n = 0; add.forEach(function (x) { if (have.indexOf(x[0]) < 0 && x[1] > 0) { S.goals.push({ n: x[0], amt: Math.round(x[1]), by: x[2] }); n++ } });
      k.save(); if (window.FX && FX.toast) FX.toast(n ? '🎯 ' + n + ' goals added to Portfolio › Goals' : 'These goals are already in your list'); k.go(k.future ? 'future' : 'port') };
    return c;
  }
  function test(D, k, cur) {
    css();
    var S = D.port.set, A = JSON.parse(JSON.stringify(S.dream || {})), i = 0;
    if (A.age == null && cur.age) A.age = cur.age; if (A.inv == null && cur.mo) A.inv = Math.round(cur.mo);
    var o = document.createElement('div'); o.className = 'ob-wel'; o.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.9);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
    document.body.appendChild(o);
    var draw = function () {
      var q = Q[i], v = A[q[0]], pct = Math.round(i / Q.length * 100);
      o.innerHTML = '<div class="card" style="max-width:560px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="align-items:center;gap:8px"><div style="flex:1;font:800 12px Montserrat,system-ui;color:#3ce6d2;letter-spacing:.06em">' + esc(q[1].toUpperCase()) + ' · ' + (i + 1) + ' OF ' + Q.length + '</div><button class="btn ghost sm" data-x style="flex:none;min-width:40px" aria-label="Close">✕</button></div>' +
        '<div style="height:8px;border-radius:5px;background:rgba(255,255,255,.08);margin:8px 0 14px;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)"></i></div>' +
        '<div class="dr-pic"><img id="drimg" alt="" src="' + pic(q, v) + '"><div class="dr-im">✨ ' + esc(SEC[q[1]][1]) + '</div></div>' +
        '<div style="font:900 21px/1.3 Montserrat,system-ui,sans-serif;color:#fff">' + esc(q[2]) + '</div>' + (q[3] ? '<p class="sub" style="margin:6px 0 0">' + esc(q[3]) + '</p>' : '') +
        (q[4] === 'num' ? '<input class="in" id="drn" type="number" inputmode="numeric" style="margin-top:14px;font-size:20px" value="' + (v != null ? v : '') + '" placeholder="' + q[5] + '"><button class="btn full" id="drnx" style="margin-top:12px">Next ›</button>'
          : '<div style="display:grid;gap:8px;margin-top:14px">' + q[5].map(function (x, j) { return '<button class="btn ' + (String(v) === String(x[1]) ? '' : 'ghost ') + 'full" data-dro="' + j + '" style="text-align:left;justify-content:flex-start;padding:14px 16px;font-size:16px">' + esc(x[0]) + '</button>' }).join('') + '</div>') +
        '<div class="row" style="gap:8px;margin-top:14px">' + (i ? '<button class="btn ghost sm" id="drb" style="flex:none">‹ Back</button>' : '') + '<span style="flex:1"></span><button class="btn ghost sm" id="drs" style="flex:none">Skip ›</button></div></div>';
      var nx = function () { if (i < Q.length - 1) { i++; draw() } else done() };
      o.querySelector('[data-x]').onclick = function () { if (confirm('Stop the test? Your answers so far are kept.')) { S.dream = Object.keys(A).length > 3 ? A : S.dream; o.remove(); k.save(); k.go(k.future ? 'future' : 'port') } };
      [].forEach.call(o.querySelectorAll('[data-dro]'), function (b) { b.onclick = function () { var val = q[5][+b.getAttribute('data-dro')][1]; A[q[0]] = val; [].forEach.call(o.querySelectorAll('[data-dro]'), function (x) { x.classList.toggle('ghost', x !== b) }); var im = o.querySelector('#drimg'), np = pic(q, val); if (im && im.getAttribute('src') !== np) { im.style.opacity = 0; setTimeout(function () { im.src = np; im.style.opacity = 1 }, 200); setTimeout(nx, 650) } else setTimeout(nx, 260) } });
      var nb = o.querySelector('#drnx'); if (nb) { var inp = o.querySelector('#drn'); nb.onclick = function () { if (inp.value !== '') A[q[0]] = Math.max(0, Math.round(+inp.value)); nx() }; inp.onkeydown = function (e) { if (e.key === 'Enter') nb.click() } }
      var bb = o.querySelector('#drb'); if (bb) bb.onclick = function () { i--; draw() };
      o.querySelector('#drs').onclick = nx;
    };
    var done = function () {
      S.dream = A; var R = calc(A, cur);
      S.ff = S.ff || {}; S.ff.life = R.L; S.ff.cush = +A.cush || 6; S.ff.ret = R.ret; S.target = R.FI; if (+A.age) S.age = +A.age; if (+A.inv) S.monthly = +A.inv;
      var pics = [pic(Q[3], A.why), pic(Q[5], A.home), pic(Q[18], A.tripc)].filter(function (x, i, a) { return a.indexOf(x) === i }); if (pics.length < 3) pics.push(IMG + 'prop_5.jpg'); if (pics.length < 3) pics.push(IMG + 'money_3.jpg');
      o.innerHTML = '<div class="card" style="max-width:560px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:center"><div class="dr-col">' + pics.slice(0, 3).map(function (u) { return '<img alt="" src="' + u + '">' }).join('') + '</div><div class="h2" style="margin:6px 0">🌴 Your dream life</div><p style="font:700 15px/1.6 Montserrat,system-ui,sans-serif;color:#fff;margin:0 0 10px">' + esc(story(A, R)) + '</p><div class="lbl" style="margin-top:6px">In numbers</div>' +
        '<p class="sub">It costs <b style="color:#ffd23f">AED ' + fmt(R.L) + '</b> a month.<br>AED ' + fmt(R.L) + ' × 12 × 25' + (R.oneoff ? ' + AED ' + K(R.oneoff) + ' one-off dreams' : '') + ' = <b style="color:#ffd23f">AED ' + fmt(R.FI) + '</b>.<br>To make work optional at ' + R.ret + ', invest about <b style="color:#3ce6d2">AED ' + fmt(R.pmt) + '</b> a month.</p>' +
        '<p class="sub" style="font-size:12px!important;margin-top:8px">People who write their goals down and review them are much more likely to reach them (Dr Gail Matthews, Dominican University of California). Your Planner keeps them in front of you every day.</p><button class="btn full" id="drok" style="margin-top:10px">See my goals ›</button></div>';
      o.querySelector('#drok').onclick = function () { o.remove(); k.save(); k.go(k.future ? 'future' : 'port') };
    };
    draw();
  }
  window.DREAM = { card: card, test: test, Q: Q };
})();
