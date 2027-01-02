/* DREAM — "My dream life" test (Sam, 10–11 Dec 2026)
   1. Where I am today: income, spending, what I own and owe (pre-filled from the Planner).
   2. What I want: tick everything (multi-choice); each tick opens its own follow-up questions.
   3. My future plan: deeper questions that depend on today's answers (income gap, properties, debt).
   Answers become a monthly dream-life cost, a dream-life number and goal bars. Progress is saved after every
   answer, so a member who leaves halfway comes back to the same question. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(n || 0).toLocaleString('en-US') };
  var K = function (v) { v = Math.round(v || 0); return v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(v) };
  var Y0 = new Date().getFullYear();
  var has = function (A, k, v) { var x = A[k]; return Array.isArray(x) && x.indexOf(v) >= 0 };
  var owes = function (A) { return Array.isArray(A.oweNow) && A.oweNow.length && !has(A, 'oweNow', 'none') };
  var IMG = '/planner/img/goals/';
  var SEC = {
    '📍 Where I am today': ['money_4', 'Let\'s get real. Honest numbers today make a plan that works.'],
    '🌴 My dream life': ['life_3', 'Imagine a beach every six months, your family looked after, and work optional.'],
    '🏠 Home': ['prop_0', 'Imagine turning the key to a home that is fully yours.'],
    '✈️ Holidays': ['life_3', 'Imagine a holiday every six months, with no leave to ask for.'],
    '🎓 Children': ['family_0', 'Imagine their graduation day, with the fees already paid.'],
    '❤️ Family & giving': ['family_1', 'Imagine your parents never having to ask, because you already sent it.'],
    '🛒 Everyday life': ['family_4', 'Imagine dinner by the water, ordering without looking at the prices.'],
    '✨ Big dreams': ['prop_5', 'Imagine buying the thing you always wanted, in cash.'],
    '🧭 My plan': ['money_3', 'Now, how you will get there. Small steps, every month.'],
    '🏖️ Freedom & retirement': ['prop_5', 'Imagine waking up when you want, every day, for the rest of your life.'],
    '🏁 My Ultimate Goal': ['money_3', 'One number for your whole life: financially free by your retirement age.']
  };
  var OPT = { homeType: { villa: 'life_1', apt: 'prop_3', th: 'prop_5' }, tripc: { 8000: 'life_4', 20000: 'life_3', 40000: 'life_0', 80000: 'life_0' }, car: { 8000: 'life_1', 20000: 'life_1' }, after: { stop: 'life_3', part: 'learn_3', biz: 'work_1' } };
  var WANT = [['trips', '✈️ Holidays every 6 months (or more)', 'life_3'], ['home', '🏠 My own home', 'prop_0'], ['villa', '🏡 A villa', 'life_1'], ['school', '🎓 Good schools for my children', 'family_0'], ['uni', '🎓 A university fund', 'family_0'],
    ['parents', '❤️ Look after my parents / family', 'family_1'], ['cars', '🚗 Nice cars', 'life_1'], ['help', '🧹 Help at home', 'family_4'], ['second', '🏝️ A second home abroad', 'prop_5'], ['biz', '💼 My own business', 'work_1'],
    ['give', '🤲 Give to charity', 'give_2'], ['legacy', '🏛️ Leave money to my family', 'money_5'], ['early', '⏰ Stop working early', 'life_3'], ['passion', '🎨 Work only on my passion', 'learn_3']];
  var nowLeft = function (A) { return (+A.incomeNow || 0) - (+A.spendNow || 0) - (+A.debtPay || 0) };
  // [id, section, question, help, type, options | placeholder, when(A), prefill(cur), help(A)]
  var Q = [
    ['age', '📍 Where I am today', 'How old are you?', '', 'num', '35', 0, function (c) { return c.age || '' }],
    ['fam', '📍 Where I am today', 'Who is in your family plan?', 'Everyone your money looks after at home.', 'opt', [['Just me', 1], ['Me and my partner', 2], ['Partner + 1–2 children', 3], ['Partner + 3 or more children', 4]]],
    ['incomeNow', '📍 Where I am today', 'What comes in each month now, from everything? (AED)', 'Salary, commission, business, rent: your best honest number.', 'num', '20000', 0, function (c) { return (c.earned || 0) + (c.pas || 0) || '' }],
    ['incSrc', '📍 Where I am today', 'Where does your income come from? Tick all that apply.', '', 'multi', [['Salary', 'sal'], ['Commission', 'com'], ['My business', 'biz'], ['Rent from property', 'rent'], ['Dividends / interest', 'div'], ['Other', 'oth']]],
    ['spendNow', '📍 Where I am today', 'What do you spend each month now? (AED)', 'Rent, bills, food, school: everything except loan repayments.', 'num', '10000', 0, function (c) { return c.exp || '' }],
    ['ownNow', '📍 Where I am today', 'What do you own today? Tick all that apply.', '', 'multi', [['Cash and savings', 'cash'], ['The home I live in', 'myhome'], ['Investment property (ready)', 'invprop'], ['Off-plan property', 'offplan'], ['Land / plots', 'land'], ['Shares, funds or crypto', 'shares'], ['Gold', 'gold'], ['A business', 'bizown'], ['Nothing yet', 'none']]],
    ['cashNow', '📍 Where I am today', 'About how much in cash and savings? (AED)', '', 'num', '50000', function (A) { return has(A, 'ownNow', 'cash') }, function (c) { return c.liq || '' }],
    ['propNow', '📍 Where I am today', 'What are all your properties and land worth today? (AED)', 'Roughly, all of them together.', 'num', '1500000', function (A) { return ['myhome', 'invprop', 'offplan', 'land'].some(function (x) { return has(A, 'ownNow', x) }) }, function (c) { return c.propV || '' }],
    ['rentNow', '📍 Where I am today', 'How much rent comes in each month? (AED)', '', 'num', '7000', function (A) { return has(A, 'ownNow', 'invprop') || has(A, 'incSrc', 'rent') }, function (c) { return c.pas || '' }],
    ['otherNow', '📍 Where I am today', 'Shares, gold, crypto and business together are worth about? (AED)', '', 'num', '100000', function (A) { return ['shares', 'gold', 'bizown'].some(function (x) { return has(A, 'ownNow', x) }) }],
    ['oweNow', '📍 Where I am today', 'What do you owe today? Tick all that apply.', '', 'multi', [['Nothing', 'none'], ['Home mortgage', 'mort'], ['Car loan', 'car'], ['Credit cards', 'card'], ['Personal loan', 'loan'], ['Off-plan instalments', 'plan']]],
    ['debtAmt', '📍 Where I am today', 'How much do you owe in total? (AED)', '', 'num', '150000', owes, function (c) { return c.debt || '' }],
    ['debtPay', '📍 Where I am today', 'How much do you repay each month? (AED)', '', 'num', '5000', owes, function (c) { return c.debtPay || '' }],
    ['inv', '📍 Where I am today', 'How much can you invest every month now? (AED)', '', 'num', '5000', 0, function (c) { return c.mo || '' }],
    ['happy', '📍 Where I am today', 'How happy are you with your life today?', '', 'opt', [['1–3 · not happy', 2], ['4–6 · OK', 5], ['7–8 · good', 7.5], ['9–10 · very happy', 9.5]]],
    ['want', '🌴 My dream life', 'Tick everything you want in your dream life.', 'Tick as many as you like. I will ask a little about each one.', 'multi', WANT.map(function (w) { return [w[1], w[0]] })],
    ['why', '🌴 My dream life', 'Why do you want it? Tick all that matter.', '', 'multi', [['🕰️ Time with family', 'family'], ['✈️ Travel', 'travel'], ['💪 Health and peace', 'health'], ['🛡️ Security for my family', 'secure'], ['🏛️ A legacy', 'legacy'], ['🗽 Freedom to choose', 'free']]],
    ['live', '🌴 My dream life', 'Where do you want to live when you are free?', '', 'opt', [['Dubai / UAE', 'uae'], ['My home country', 'home'], ['Both, part of the year each', 'both'], ['Somewhere new', 'new']]],
    ['homeType', '🏠 Home', 'Which home do you want to own?', '', 'opt', [['An apartment', 'apt'], ['A townhouse', 'th'], ['A villa', 'villa'], ['I already own it', 'own']], function (A) { return has(A, 'want', 'home') || has(A, 'want', 'villa') }],
    ['hval', '🏠 Home', 'About what price?', '', 'opt', [['AED 1M', 1e6], ['AED 2M', 2e6], ['AED 3.5M', 3.5e6], ['AED 6M+', 6e6]], function (A) { return (has(A, 'want', 'home') || has(A, 'want', 'villa')) && A.homeType !== 'own' }],
    ['rentc', '🏠 Home', 'Your home rent each month when you are free:', '', 'opt', [['AED 4,000', 4000], ['AED 7,000', 7000], ['AED 12,000', 12000], ['AED 20,000+', 20000]], function (A) { return !has(A, 'want', 'home') && !has(A, 'want', 'villa') && !has(A, 'ownNow', 'myhome') }],
    ['trips', '✈️ Holidays', 'How many holidays a year?', '', 'opt', [['1 a year', 1], ['Every 6 months (2)', 2], ['Every 3 months (4)', 4], ['Every month', 12]], function (A) { return has(A, 'want', 'trips') }],
    ['tripc', '✈️ Holidays', 'What does one family holiday cost?', 'Flights, hotel, food and fun.', 'opt', [['Budget · AED 8,000', 8000], ['Comfort · AED 20,000', 20000], ['Premium · AED 40,000', 40000], ['Luxury · AED 80,000', 80000]], function (A) { return has(A, 'want', 'trips') }],
    ['tripWhere', '✈️ Holidays', 'Where do you dream of going? Tick all.', '', 'multi', [['🏝️ Maldives & islands', 'isl'], ['🗼 Europe', 'eu'], ['🗻 Asia', 'asia'], ['🗽 America', 'am'], ['🏔️ My home country', 'home'], ['🚢 Cruises', 'cruise']], function (A) { return has(A, 'want', 'trips') }],
    ['school', '🎓 Children', 'School fees each month, all children:', '', 'opt', [['AED 2,500', 2500], ['AED 6,000', 6000], ['AED 12,000', 12000], ['AED 20,000', 20000]], function (A) { return has(A, 'want', 'school') }],
    ['uni', '🎓 Children', 'University fund you want ready:', '', 'opt', [['AED 250K', 250000], ['AED 500K', 500000], ['AED 1M', 1e6], ['AED 2M', 2e6]], function (A) { return has(A, 'want', 'uni') }],
    ['parents', '❤️ Family & giving', 'Money for parents or family each month:', '', 'opt', [['AED 1,500', 1500], ['AED 3,500', 3500], ['AED 7,000', 7000], ['AED 12,000', 12000]], function (A) { return has(A, 'want', 'parents') }],
    ['give', '❤️ Family & giving', 'Giving and charity each month:', '', 'opt', [['AED 500', 500], ['AED 1,500', 1500], ['AED 4,000', 4000], ['AED 10,000', 10000]], function (A) { return has(A, 'want', 'give') }],
    ['car', '🛒 Everyday life', 'Which cars?', 'Running costs and replacing them over time.', 'opt', [['1 good car', 2500], ['2 cars', 4500], ['Luxury cars', 8000], ['Supercar collection', 20000]], function (A) { return has(A, 'want', 'cars') }],
    ['help', '🛒 Everyday life', 'Help at home:', '', 'opt', [['Part-time', 1500], ['1 full-time', 3000], ['2 or more', 6000]], function (A) { return has(A, 'want', 'help') }],
    ['base', '🛒 Everyday life', 'Food, bills and groceries each month in your dream life:', '', 'opt', [['Simple · AED 3,000', 3000], ['Comfortable · AED 6,000', 6000], ['Generous · AED 10,000', 10000], ['Luxury · AED 18,000', 18000]]],
    ['dine', '🛒 Everyday life', 'Eating out, shopping and fun each month:', '', 'opt', [['AED 1,000', 1000], ['AED 3,000', 3000], ['AED 6,000', 6000], ['AED 12,000', 12000]]],
    ['health', '🛒 Everyday life', 'Health insurance and care for the family:', '', 'opt', [['Basic · AED 800', 800], ['Good · AED 2,000', 2000], ['Premium · AED 4,500', 4500]]],
    ['hobby', '🛒 Everyday life', 'Hobbies, sport and learning each month:', '', 'opt', [['AED 300', 300], ['AED 1,000', 1000], ['AED 2,500', 2500], ['AED 5,000', 5000]]],
    ['second', '✨ Big dreams', 'Second home abroad, about what price?', '', 'opt', [['AED 500K', 500000], ['AED 1M', 1e6], ['AED 2M', 2e6], ['AED 4M', 4e6]], function (A) { return has(A, 'want', 'second') }],
    ['bizCap', '✨ Big dreams', 'Money to start or grow your business:', '', 'opt', [['AED 100K', 100000], ['AED 300K', 300000], ['AED 1M', 1e6], ['AED 3M', 3e6]], function (A) { return has(A, 'want', 'biz') }],
    ['legacy', '✨ Big dreams', 'Money to leave to your family:', '', 'opt', [['AED 1M', 1e6], ['AED 3M', 3e6], ['AED 5M', 5e6], ['AED 10M', 1e7]], function (A) { return has(A, 'want', 'legacy') }],
    ['grow', '🧭 My plan', 'How will you grow your income? Tick all.', '', 'multi', [['📈 Promotion or a better job', 'promo'], ['🤝 More commission / sales', 'com'], ['💼 A side business', 'side'], ['🏠 Rent from property', 'rent'], ['📊 Investing returns', 'inv'], ['👫 My partner\'s income', 'partner']], 0, 0, function (A) { var g = nowLeft(A); return g > 0 ? 'Today about AED ' + fmt(g) + ' is left each month after spending and repayments.' : 'Today you spend about all you earn, so growing income is the first step.' }],
    ['propPlan', '🧭 My plan', 'Your plan for the property you own? Tick all.', '', 'multi', [['Keep it and rent it out', 'rent'], ['Sell at handover / for profit', 'sell'], ['Refinance to buy another', 'refi'], ['Buy more property', 'more'], ['Live in it', 'live']], function (A) { return ['invprop', 'offplan', 'land'].some(function (x) { return has(A, 'ownNow', x) }) }],
    ['props', '🧭 My plan', 'How many properties paying you rent do you want?', 'Rent is the most common passive income in Dubai.', 'opt', [['1', 1], ['2–3', 3], ['4–5', 5], ['6 or more', 8]]],
    ['debt', '🧭 My plan', 'Be free of card, car and personal loans within:', '', 'opt', [['1 year', 1], ['3 years', 3], ['5 years', 5]], owes],
    ['cush', '🧭 My plan', 'Savings for a rainy day:', 'Months of life costs you keep in cash.', 'opt', [['3 months', 3], ['6 months', 6], ['12 months', 12]]],
    ['risk', '🧭 My plan', 'How do you like to invest?', '', 'opt', [['Safe · about 5% a year', 5], ['Balanced · about 7%', 7], ['Growth · about 9%', 9]]],
    ['ratrace', '🏖️ Freedom & retirement', 'By when should passive income pay your bills?', 'Out of the rat race.', 'opt', [['In 3 years', 3], ['In 5 years', 5], ['In 10 years', 10], ['In 15 years', 15]]],
    ['ret', '🏖️ Freedom & retirement', 'At what age should work be optional?', '', 'opt', [['45', 45], ['50', 50], ['55', 55], ['60', 60], ['65', 65]]],
    ['after', '🏖️ Freedom & retirement', 'After you are free, what will you do?', '', 'opt', [['Stop working completely', 'stop'], ['Part-time, for passion', 'part'], ['Keep my business running', 'biz']]],
    // the Ultimate Goal number: total wealth that keeps you financially free until (and through) retirement; the main number of the Planner (Sam, 12 Dec 2026)
    ['ugKnow', '🏁 My Ultimate Goal', 'Your Ultimate Goal number is the total wealth that makes you financially free by your retirement age. Do you already know yours?', 'It becomes your main number: every app in the Planner works towards it.', 'opt', [['Work it out for me from my dream life', 'calc'], ['I know my number', 'own']]],
    ['ugCur', '🏁 My Ultimate Goal', 'In which currency is your number?', 'I convert it at today\'s exchange rate.', 'opt', [['AED', 'AED'], ['NPR (Nepal)', 'NPR'], ['INR (India)', 'INR'], ['USD', 'USD'], ['GBP', 'GBP'], ['EUR', 'EUR'], ['SAR', 'SAR']], function (A) { return A.ugKnow === 'own' }],
    ['ugNum', '🏁 My Ultimate Goal', 'My Ultimate Goal number (the whole amount)', 'For example 13000000 or 528728248. No commas needed.', 'num', '5000000', function (A) { return A.ugKnow === 'own' }]
  ];
  var live = function (A) { return Q.filter(function (q) { return !q[6] || q[6](A) }) };
  function pic(q, v) { var m = OPT[q[0]], w; if (q[0] === 'want' && Array.isArray(v) && v.length) { w = WANT.filter(function (x) { return x[0] === v[v.length - 1] })[0]; if (w) return IMG + w[2] + '.jpg' } return IMG + ((m && v != null && m[v]) || SEC[q[1]][0]) + '.jpg' }
  function css() { if (document.getElementById('drcss')) return; var st = document.createElement('style'); st.id = 'drcss';
    st.textContent = '.dr-st{position:relative;margin:6px 0 10px}.dr-ch{display:flex;flex-wrap:wrap;gap:6px;padding-right:30px}.dr-ch span{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;background:rgba(11,31,58,.55);border:1px solid rgba(196,156,71,.55);font:800 12.5px Montserrat,system-ui,sans-serif;color:#fff}.dr-ch b{font-size:17px}.dr-i{position:absolute;top:6px;right:6px;z-index:3;width:22px;height:22px;border-radius:50%;border:1.5px solid #C49C47;color:#C49C47;font:italic 800 13px/19px Georgia,serif;text-align:center;cursor:pointer;-webkit-text-fill-color:#C49C47}.dr-st>.dr-i{top:2px;right:0}.dr-tip{display:none;position:absolute;right:0;top:28px;width:min(280px,72vw);padding:10px 12px;border-radius:12px;background:#0B1F3A;border:1px solid #C49C47;color:#F5F3EE;-webkit-text-fill-color:#F5F3EE;font:600 12.5px/1.5 Montserrat,system-ui,sans-serif;font-style:normal;text-align:left;box-shadow:0 10px 30px rgba(0,0,0,.45);z-index:20}.dr-i.on .dr-tip{display:block}@media (hover:hover){.dr-i:hover .dr-tip{display:block}}.dr-tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px;margin:8px 0}.dr-t{position:relative;text-align:center;padding:14px 8px 12px;border-radius:16px;background:rgba(11,31,58,.45);border:1px solid rgba(196,156,71,.35)}.dr-ring{position:relative;width:72px;height:72px;margin:0 auto}.dr-ring span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30px}.dr-pc{display:block;font:900 18px Montserrat,system-ui,sans-serif;margin-top:6px}.dr-t small{display:block;font:800 12.5px/1.3 Montserrat,system-ui,sans-serif;color:#fff;margin-top:2px}@keyframes drkb{0%{transform:scale(1.04) translate(0,0)}100%{transform:scale(1.16) translate(-2%,-2%)}}.dr-pic{position:relative;height:160px;border-radius:16px;overflow:hidden;margin:10px 0 4px;background:#081428}.dr-pic img{width:100%;height:100%;object-fit:cover;animation:drkb 9s ease-in-out infinite alternate;transition:opacity .35s}.dr-pic .dr-im{position:absolute;left:0;right:0;bottom:0;padding:26px 14px 10px;background:linear-gradient(transparent,rgba(3,8,20,.92));color:#fff;font:700 14px/1.45 Montserrat,system-ui,sans-serif}.dr-pic .dr-im b{color:#ffd23f}.dr-col{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;border-radius:14px;overflow:hidden;margin:10px 0}.dr-col img{width:100%;height:92px;object-fit:cover;animation:drkb 10s ease-in-out infinite alternate}.dr-ck{display:flex!important;align-items:center;gap:10px}.dr-ck i{width:22px;height:22px;border-radius:6px;border:2px solid #ffd23f;flex:none;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:14px;color:#08142a}.dr-ck.on i{background:#ffd23f}@media (min-width:700px){.dr-pic{height:220px}.dr-col img{height:130px}}';
    document.head.appendChild(st) }
  // exchange rates (per USD), same source and cache as the currency layer (i18n.js); fallback used only until the live rate loads
  var FXF = { AED: 3.6725, NPR: 148.1, INR: 88.9, USD: 1, GBP: 0.75, EUR: 0.86, SAR: 3.75 };
  function fxR() { try { var t = JSON.parse(localStorage.getItem('pl_rates') || 'null'); if (t && t.R) return t.R } catch (e) {} return null }
  function fxLoad() { var t = null; try { t = JSON.parse(localStorage.getItem('pl_rates') || 'null') } catch (e) {} if (t && t.d === new Date().toISOString().slice(0, 10)) return;
    try { fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json() }).then(function (j) { if (j && j.rates) try { localStorage.setItem('pl_rates', JSON.stringify({ d: new Date().toISOString().slice(0, 10), R: j.rates })) } catch (e) {} }).catch(function () {}) } catch (e) {} }
  function toMain(n, c) { var m = (window.PLCUR && PLCUR.get && PLCUR.get()) || 'AED'; c = c || m; if (c === m) return n; var R = fxR() || {}, a = R[c] || FXF[c], b = R[m] || FXF[m]; return a && b ? n * b / a : n }
  function calc(A, cur, Tset) {
    var a = function (k) { return A[k] == null ? 0 : A[k] }, W = function (k) { return has(A, 'want', k) };
    var AS = [], dv = function (k, def, lab) { var v = +a(k); if (v) return v; AS.push(lab + ' ' + fmt(def)); return def };   // answers we had to assume (audit M9)
    var ownHome = W('home') || W('villa') || has(A, 'ownNow', 'myhome'), ht = a('homeType') || (W('villa') ? 'villa' : 'apt');
    var house = ownHome ? (ht === 'villa' ? 2500 : ht === 'th' ? 1800 : 1200) : dv('rentc', 7000, 'home rent');
    var mo = { '🏠 Home': house, '🛒 Living': dv('base', 6000, 'living'), '🍽️ Fun & dining': dv('dine', 2000, 'dining & fun'), '🚗 Cars': W('cars') ? +a('car') || 2500 : 0, '🧹 Help at home': W('help') ? +a('help') || 1500 : 0, '🩺 Health': dv('health', 800, 'health'),
      '🎓 School': W('school') ? +a('school') || 2500 : 0, '❤️ Family & giving': (W('parents') ? +a('parents') || 1500 : 0) + (W('give') ? +a('give') || 500 : 0), '✈️ Holidays': W('trips') ? Math.round((+a('trips') || 2) * (+a('tripc') || 20000) / 12) : 0, '🎨 Hobbies': dv('hobby', 300, 'hobbies') };
    var L = 0; for (var k in mo) L += mo[k];
    var homeBuy = (W('home') || W('villa')) && a('homeType') !== 'own' ? +a('hval') || 2e6 : 0;
    var oneoff = homeBuy + (W('uni') ? +a('uni') : 0) + (W('second') ? +a('second') : 0) + (W('biz') ? +a('bizCap') : 0) + (W('legacy') ? +a('legacy') : 0);
    var FI = L * 12 * 25 + oneoff, age = +a('age') || cur.age || 35, ret = +a('ret') || (W('early') ? 50 : 60), yrs = Math.max(1, ret - age), r = (+a('risk') || 7) / 100 / 12, n = yrs * 12;
    var ugOwn = A.ugKnow === 'own' && +A.ugNum > 0, FIc = FI; if (ugOwn) FI = Math.round(toMain(+A.ugNum, A.ugCur));
    // the main number you set or changed later (Future, Goals) wins everywhere, so this card never shows a different Ultimate Goal (Sam's number audit, 12 Dec 2026)
    var tOwn = !ugOwn && +Tset > 0 && Math.abs(+Tset - FI) > FI * 0.01; if (tOwn) FI = Math.round(+Tset); else if (ugOwn && +Tset > 0) FI = Math.round(+Tset);
    var fv0 = (cur.nw || 0) * Math.pow(1 + r, n), need = Math.max(0, FI - fv0), pmt = need > 0 ? need * r / (Math.pow(1 + r, n) - 1) : 0;
    return { mo: mo, L: L, oneoff: oneoff, homeBuy: homeBuy, FI: FI, FIc: FIc, ugOwn: ugOwn || tOwn, ugTxt: ugOwn ? (A.ugCur || 'AED') + ' ' + fmt(+A.ugNum) : tOwn ? 'AED ' + fmt(FI) : '', age: age, ret: ret, yrs: yrs, pmt: pmt, trip: W('trips') ? +a('tripc') || 20000 : 0, trips: W('trips') ? +a('trips') || 2 : 0, assumed: AS };
  }
  function bars(A, R, cur, Dd) {
    var a = function (k) { return A[k] == null ? 0 : A[k] }, W = function (k) { return has(A, 'want', k) }, B = [];
    var P = function (x, y) { return y > 0 ? Math.max(0, Math.min(1, x / y)) : 1 };
    if (R.trip) B.push(['✈️', 'Next holiday fund', 'AED ' + fmt(R.trip) + ' for the next trip (' + R.trips + ' a year)', P(cur.liq, R.trip), '#3ce6d2']);
    var MM = (Dd && Dd.money) || {}, efM = +MM.efGoal || +a('cush') || 6, efN = (+cur.exp || 0) + (+cur.debtPay || 0) || R.L, efT = +MM.efAmt || efM * efN;   // same target as Money › Rainy-day fund
    B.push(['🛟', 'Rainy-day savings', +MM.efAmt ? 'My target AED ' + fmt(efT) : efM + ' months × AED ' + fmt(efN) + ' = AED ' + fmt(efT), P(Math.max(0, Math.max(+cur.liq || 0, (MM.saved || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0)) - (MM.pots || []).reduce(function (t, x) { return t + (+x.s || 0) }, 0)), efT), '#b48cff']);
    if (cur.debt > 0) B.push(['🔓', 'Debt-free by ' + (Y0 + (+a('debt') || 3)), 'AED ' + fmt(cur.debt) + ' still owed', cur.a > 0 ? Math.max(0, 1 - cur.debt / cur.a) : 0, '#5aa0ff']);
    B.push(['💸', 'Out of the rat race by ' + (Y0 + (+a('ratrace') || 10)), 'Passive income AED ' + fmt(cur.pas) + ' of AED ' + fmt(R.L) + ' a month', P(cur.pas, R.L), '#7cf29c']);
    B.push(['🏠', 'Properties paying rent', cur.rented + ' of ' + (+a('props') || 3), P(cur.rented, +a('props') || 3), '#ff9f43']);
    if (R.homeBuy) B.push(['🏡', 'My own home', 'AED ' + K(R.homeBuy) + ' home · 25% deposit AED ' + K(R.homeBuy * 0.25), P(cur.liq, R.homeBuy * 0.25), '#ffd23f']);
    if (W('uni')) B.push(['🎓', 'University fund', 'AED ' + fmt(+a('uni')), 0, '#ff8fb0']);
    if (W('biz')) B.push(['💼', 'Business fund', 'AED ' + fmt(+a('bizCap')), 0, '#3ce6d2']);
    B.push(['🏁', R.ugOwn ? 'My Ultimate Goal number' : 'My dream-life number', 'Net worth AED ' + K(cur.nw) + ' of AED ' + K(R.FI), P(cur.nw, R.FI), '#ffd23f']);
    B.push(['🏖️', 'Work optional at ' + R.ret + ' (' + (Y0 + R.yrs) + ')', 'Invest AED ' + fmt(R.pmt) + ' a month · you invest AED ' + fmt(cur.mo), R.pmt > 0 ? P(cur.mo, R.pmt) : 1, '#5aa0ff']);
    return B;
  }
  function story(A, R) {
    var W = function (k) { return has(A, 'want', k) }, L = ['It is ' + (Y0 + R.yrs) + '. You are ' + R.ret + ', and work is optional.'];
    if (R.trips) L.push('You take ' + (R.trips >= 12 ? 'a trip every month' : R.trips === 1 ? 'a holiday every year' : R.trips + ' holidays a year') + '.');
    if (W('villa') || A.homeType === 'villa') L.push('You live in your own villa.'); else if (W('home') || has(A, 'ownNow', 'myhome')) L.push('You live in a home that is fully yours.');
    if (W('second')) L.push('A second home abroad waits for you.');
    if (W('parents')) L.push('Your parents are looked after every month.');
    if (W('school') || W('uni')) L.push('The children\'s education is paid for.');
    if (W('biz')) L.push('Your business runs without you.');
    if (W('legacy')) L.push('Your family\'s future is secured.');
    return L.join(' ');
  }
  function collage(A) { var p = []; (A.want || []).forEach(function (k) { var w = WANT.filter(function (x) { return x[0] === k })[0]; if (w && p.indexOf(IMG + w[2] + '.jpg') < 0) p.push(IMG + w[2] + '.jpg') }); ['life_3', 'prop_5', 'money_3'].forEach(function (x) { if (p.length < 3 && p.indexOf(IMG + x + '.jpg') < 0) p.push(IMG + x + '.jpg') }); return p.slice(0, 3) }
  var OPEN = 0;
  // fewer words, bigger pictures (Sam, 2 Jan 2027): the story as picture chips, the full text behind (i)
  function info(t) { return '<span class="dr-i" role="button" tabindex="0" aria-label="More info">i<span class="dr-tip">' + esc(t) + '</span></span>' }
  function chips(A, R) {
    var W = function (k) { return has(A, 'want', k) }, C = [['🗓️', (Y0 + R.yrs) + ''], ['🎂', 'Age ' + R.ret], ['🌴', 'Work optional']];
    if (R.trips) C.push(['✈️', R.trips >= 12 ? 'Trip a month' : R.trips + ' trip' + (R.trips > 1 ? 's' : '') + '/yr']);
    if (W('villa') || A.homeType === 'villa') C.push(['🏡', 'My villa']); else if (W('home') || has(A, 'ownNow', 'myhome')) C.push(['🏠', 'My home']);
    if (W('second')) C.push(['🏝️', 'Home abroad']); if (W('parents')) C.push(['👵', 'Parents cared for']); if (W('school') || W('uni')) C.push(['🎓', 'Education paid']);
    if (W('biz')) C.push(['💼', 'Business runs itself']); if (W('legacy')) C.push(['🛡️', 'Family secured']);
    return '<div class="dr-st">' + info(story(A, R)) + '<div class="dr-ch">' + C.map(function (x) { return '<span><b>' + x[0] + '</b>' + esc(x[1]) + '</span>' }).join('') + '</div></div>';
  }
  function tile(x) {
    var pc = Math.round(x[3] * 100), r = 30, c = 2 * Math.PI * r;
    return '<div class="dr-t">' + (x[2] ? info(x[2]) : '') + '<div class="dr-ring"><svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><circle cx="36" cy="36" r="' + r + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle cx="36" cy="36" r="' + r + '" fill="none" stroke="' + x[4] + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (c * pc / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 36 36)"/></svg><span>' + x[0] + '</span></div><b class="dr-pc" style="color:' + x[4] + '">' + pc + '%</b><small>' + esc(x[1]) + '</small></div>';
  }
  function card(D, k, cur, card0) {
    var S = D.port.set, A = S.dream || null, R = A ? calc(A, cur, S.target) : null, Dr = S.dreamDraft;
    if (Dr && Dr.A && !Dr.applied) { try { applyNow(D, Dr.A); if (+Dr.A.incomeNow && +Dr.A.spendNow && !S.dream) place(D, Dr.A, cur); Dr.applied = 1; k.save() } catch (e) {} }
    var h = '<div class="h2">🌴 My dream life plan</div>'; css();
    if (!A) {
      h += '<div class="dr-pic"><img alt="" loading="lazy" src="' + IMG + 'life_3.jpg"><div class="dr-im">✨ Imagine a beach every six months, your family looked after, and <b>work optional</b>.</div></div>' +
        '<p class="sub"><b style="color:#fff">Let\'s get real.</b> Your real numbers today, the life you want, and the plan to get there. Your answers place you on your wheel and set your goals.</p>' +
        '<button class="btn full" id="drgo">' + (Dr && Dr.at ? '▶️ Continue where I left off' : '📍 Let\'s get real: start') + '</button>';
    } else {
      var B = bars(A, R, cur, D), all = Math.round(B.reduce(function (t, x) { return t + x[3] }, 0) / B.length * 100);
      h += '<div class="dr-col">' + collage(A).map(function (u) { return '<img alt="" loading="lazy" src="' + u + '">' }).join('') + '</div>' + chips(A, R) +
        '<!--UG-->' + (R.ugOwn ? '<p class="sub">🏁 Your Ultimate Goal number: <b style="color:#ffd23f">' + esc(R.ugTxt) + '</b>' + (R.ugTxt.indexOf('AED ') === 0 ? '' : ' ≈ <b style="color:#ffd23f">AED ' + fmt(R.FI) + '</b> at today\'s rate') + ', financially free by age ' + R.ret + '. Your dream life alone costs AED ' + fmt(R.L) + ' a month, which by the 25× rule needs AED ' + fmt(R.FIc) + '.</p>' : '<p class="sub">Your dream life costs <b style="color:#ffd23f">AED ' + fmt(R.L) + ' a month</b> (AED ' + fmt(R.L * 12) + ' a year). × 25' + (R.oneoff ? ' + AED ' + K(R.oneoff) + ' for one-off dreams' : '') + ' = <b style="color:#ffd23f">AED ' + fmt(R.FI) + '</b> to make work optional.</p>') + '<!--/UG-->' +
        '<div class="ff-h" style="margin:8px 0"><b>🎯 My dream life goals</b><span style="font:900 22px Montserrat,system-ui;color:#3ce6d2">' + all + '%</span></div>' +
        '<div class="dr-tg">' + B.map(tile).join('') + '</div>' +
        ((R.assumed || []).length ? '<div style="position:relative;display:inline-block;margin:4px 0 0;padding:6px 36px 6px 12px;border-radius:999px;border:1px dashed rgba(196,156,71,.6);font:700 12px Montserrat,system-ui,sans-serif;color:#C9D6EA">🧮 Some costs are our estimate' + info('You skipped some questions, so we assumed: ' + R.assumed.join(', ') + ' a month. Change them with Update my answers.').replace('class="dr-i"', 'class="dr-i" style="top:4px;right:6px"') + '</div>' : '') +
        '<details style="margin-top:8px"><summary style="cursor:pointer;color:#ffd23f;font-weight:800">🧾 Where AED ' + fmt(R.L) + ' a month goes</summary>' + Object.keys(R.mo).filter(function (q) { return R.mo[q] > 0 }).map(function (q) { return '<div class="pt-row"><span>' + q + '</span><b>AED ' + fmt(R.mo[q]) + '</b></div>' }).join('') + '</details>' +
        '<div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" id="drgl" style="flex:1">➕ Add these to my goals</button><button class="btn ghost sm" id="drgo" style="flex:1">🔄 Update my answers</button></div>';
    }
    // short by default (Sam, 18 Dec 2026): pictures, the story, the score and the top 3 goals; the rest one tap away
    if (A) { var ug = (h.match(/<!--UG-->([\s\S]*?)<!--\/UG-->/) || [, ''])[1]; h = h.replace(/<!--UG-->[\s\S]*?<!--\/UG-->/, '');
      var cut = h.indexOf('<!--MORE-->'); if (cut < 0) cut = h.indexOf('<details style="margin-top:8px">');
      var nMore = 0;
      if (cut > 0) h = h.slice(0, cut) + '<button class="btn ghost sm full dr-mb" style="margin-top:6px">' + (OPEN ? 'Show less ▴' : (nMore ? 'Show ' + nMore + ' more ▾' : 'Show my numbers ▾')) + '</button><div class="dr-more"' + (OPEN ? '' : ' hidden') + '>' + ug + h.slice(cut).replace('<!--MORE-->', '') + '</div>' }
    var c = card0(h); c.setAttribute('data-noclamp', ''); [].forEach.call(c.querySelectorAll('.dr-i'), function (b) { b.onclick = function (e) { e.stopPropagation(); var on = !b.classList.contains('on'); [].forEach.call(c.querySelectorAll('.dr-i.on'), function (x) { x.classList.remove('on') }); if (on) b.classList.add('on') } });
    var mb = c.querySelector('.dr-mb'); if (mb) mb.onclick = function () { OPEN = !OPEN; var m = c.querySelector('.dr-more'); m.hidden = !OPEN; mb.textContent = OPEN ? 'Show less ▴' : (nMore ? 'Show ' + nMore + ' more ▾' : 'Show my numbers ▾') };
    c.querySelector('#drgo').onclick = function () { test(D, k, cur) };
    var gl = c.querySelector('#drgl'); if (gl) gl.onclick = function () {
      S.goals = S.goals || []; var have = S.goals.map(function (g) { return g.n }), by = function (y) { return (Y0 + y) + '-12' }, add = [];
      if (R.trip) add.push(['✈️ Next holiday', R.trip, by(0)]); add.push(['🛟 Rainy-day savings', (+A.cush || 6) * R.L, by(1)]);
      if (R.homeBuy) add.push(['🏡 My own home (deposit 25%)', Math.round(R.homeBuy * 0.25), by(3)]);
      if (has(A, 'want', 'uni')) add.push(['🎓 University fund', +A.uni, by(10)]); if (has(A, 'want', 'second')) add.push(['🏝️ Second home', +A.second, by(8)]); if (has(A, 'want', 'biz')) add.push(['💼 Business fund', +A.bizCap, by(4)]);
      add.push([R.ugOwn ? '🏁 My Ultimate Goal number' : '🏁 Dream-life number', R.FI, by(R.yrs)]);
      var n = 0; add.forEach(function (x) { if (have.indexOf(x[0]) < 0 && x[1] > 0) { S.goals.push({ n: x[0], amt: Math.round(x[1]), by: x[2] }); n++ } });
      k.save(); if (window.FX && FX.toast) FX.toast(n ? '🎯 ' + n + ' goals added to Portfolio › Goals' : 'These goals are already in your list'); k.go(k.future ? 'future' : 'port') };
    return c;
  }
  // write today's answers into the Planner, without overwriting what the member already keeps there
  function applyNow(D, A) {
    var p = D.port, S = p.set, A0 = p.assets || (p.assets = []), Db = p.debts || (p.debts = []), td = new Date().toISOString().slice(0, 10);
    if (+A.age) S.age = +A.age; if (+A.inv) S.monthly = +A.inv; if (+A.spendNow) S.expenses = +A.spendNow;
    if (+A.incomeNow) S.earned = Math.max(0, +A.incomeNow - (+A.rentNow || 0));
    if (!A0.filter(function (a) { return !a.dream }).length) {
      var put = function (n, cat, v, ex) { v = +v || 0; var a = A0.filter(function (x) { return x.dream === n })[0]; if (!v) { if (a) A0.splice(A0.indexOf(a), 1); return } if (!a) { a = { n: n, cat: cat, dream: n }; A0.push(a) } a.v = v; a.r = cat === 'bank' ? 2 : 5; for (var q in ex) a[q] = ex[q] };
      put('Cash and savings', 'bank', has(A, 'ownNow', 'cash') ? A.cashNow : 0); put('My properties', 'prop', A.propNow, +A.rentNow ? { cin: +A.rentNow } : {}); put('Shares, gold and business', 'inv', A.otherNow);
    }
    // Money: income and living costs from these answers, only while the member hasn't entered their own (Sam, 13 Dec 2026)
    var M = D.money = D.money || {}; M.inc = M.inc || []; M.exp = M.exp || [];
    var mput = function (L, n, v) { v = Math.round(+v || 0); var x = L.filter(function (y) { return y.dream })[0]; if (L.filter(function (y) { return !y.dream }).length) return; if (!v) { if (x) L.splice(L.indexOf(x), 1); return } if (!x) { x = { n: n, dream: 1 }; L.push(x) } x.v = v };
    if (+A.incomeNow) mput(M.inc, 'Salary', Math.max(0, +A.incomeNow - (+A.rentNow || 0)));
    if (+A.spendNow) mput(M.exp, 'Living costs', +A.spendNow);
    // Ultimate Goal number as soon as it is answered
    if (+A.ugNum) { var mn = toMain(+A.ugNum, A.ugCur || 'AED'); if (mn > 0) { S.target = Math.round(mn); S.ugoal = { n: +A.ugNum, cur: A.ugCur || 'AED', main: Math.round(mn), at: td } } }
    if (!Db.filter(function (d) { return !d.dream }).length) { var d = Db.filter(function (x) { return x.dream })[0];
      if (owes(A) && +A.debtAmt) { if (!d) { d = { n: 'What I owe', dream: 1 }; Db.push(d) } d.bal = d.base = +A.debtAmt; d.pay = +A.debtPay || 0; d.at = td } else if (d) Db.splice(Db.indexOf(d), 1) }
  }
  // where today's answers put them on the 8-level wheel (Dreamer → Legacy Maker), and the stage inside that level
  function level(A, c) {
    var exp = (+A.spendNow || c.exp || 0) + (+A.debtPay || 0), pas = +A.rentNow || c.pas || 0, cash = has(A, 'ownNow', 'cash') ? +A.cashNow || 0 : 0;
    var props = ['myhome', 'invprop', 'offplan', 'land'].filter(function (x) { return has(A, 'ownNow', x) }), inv = ['invprop', 'offplan', 'land', 'shares', 'bizown'].filter(function (x) { return has(A, 'ownNow', x) });
    var nw = c.nw || 0, fi = Math.max(1, (+A.spendNow || c.exp || 1) * 300), cl = function (x) { return Math.max(0, Math.min(0.999, x || 0)) }, lv, pr;
    if (exp > 0 && pas >= exp && nw >= fi) { lv = 7; pr = cl((nw - fi) / fi) }
    else if (exp > 0 && pas >= exp) { lv = 6; pr = cl(nw / fi) }
    else if (inv.length >= 2 && pas > 0 && pas >= exp * 0.3) { lv = 5; pr = cl(pas / Math.max(1, exp)) }
    else if (has(A, 'ownNow', 'invprop') || has(A, 'ownNow', 'offplan') || pas > 0) { lv = 4; pr = cl(pas / Math.max(1, exp * 0.3)) }
    else if (props.length) { lv = 3; pr = cl(cash / Math.max(1, exp * 6)) }
    else if (cash >= exp * 3 && exp > 0 || (+A.inv || 0) > 0) { lv = 2; pr = cl(cash / 250000) }
    else { lv = 1; pr = cl(cash / Math.max(1, exp * 3)) }
    return { lv: lv, stage: 1 + Math.floor(pr * 5) };
  }
  function place(D, A, c) {
    var L2 = level(A, c), W = window.WP && WP.levels && WP.levels[L2.lv], key = W ? W.k : null;
    D.goal = D.goal || {}; var prev = D.wt ? { lv: D.wt.lv, stage: D.wt.stage, at: D.wt.at } : null; D.goal.lv = L2.lv;
    D.path = D.path || {}; if (key) { var pp = D.path[key] = D.path[key] || { stage: 1, ans: {}, done: {} }; pp.stage = Math.max(pp.stage || 1, L2.stage) }
    D.wt = { lv: L2.lv, stage: L2.stage, goal: D.goal.text || '', at: new Date().toISOString().slice(0, 10), src: 'dream' }; if (prev) D.wtHist = (D.wtHist || []).concat([prev]).slice(-20);
    try { localStorage.setItem('wt_res', JSON.stringify({ lv: L2.lv, stage: L2.stage })) } catch (e) {}
    if (window.WW && WW.set) WW.set(L2.lv);
    return { lv: L2.lv, stage: L2.stage, n: W ? W.n : 'Level ' + (L2.lv + 1) };
  }
  function test(D, k, cur) {
    fxLoad();
    css(); var S = D.port.set, Dr = S.dreamDraft || {}, A = JSON.parse(JSON.stringify(Dr.A || S.dream || {}));
    var L = live(A), i = Math.max(0, L.map(function (q) { return q[0] }).indexOf(Dr.at || ''));
    var o = document.createElement('div'); o.className = 'ob-wel'; o.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.9);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
    document.body.appendChild(o);
    var keep = function (at) { S.dreamDraft = { A: A, at: at, t: Date.now(), applied: 1 }; try { applyNow(D, A); if (+A.incomeNow && +A.spendNow && !S.dream) place(D, A, window.PORT && PORT.dreamCur ? PORT.dreamCur(D) : cur) } catch (e) {} try { k.save() } catch (e) {} };   // answers count straight away, not only at the end (Sam, 13 Dec 2026)
    var draw = function () {
      L = live(A); if (i >= L.length) return done(); var q = L[i], v = A[q[0]], pct = Math.round(i / L.length * 100);
      if (v == null && q[7]) { var pf = q[7](cur); if (pf !== '' && pf != null) v = Math.round(pf) }
      var sub = q[8] ? q[8](A) : q[3], multi = q[4] === 'multi';
      o.innerHTML = '<div class="card" style="max-width:560px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="align-items:center;gap:8px"><div style="flex:1;font:800 12px Montserrat,system-ui;color:#3ce6d2;letter-spacing:.06em">' + esc(q[1].toUpperCase()) + ' · ' + (i + 1) + ' OF ' + L.length + '</div><button class="btn ghost sm" data-x style="flex:none;min-width:40px" aria-label="Close">✕</button></div>' +
        (i === 0 ? '<div class="notranslate" translate="no" style="margin-top:6px"><button type="button" class="btn ghost sm" data-plang>🌐 ' + (window.PLLANG ? (PLLANG.list.filter(function (x) { return x[0] === PLLANG.get() })[0] || ['', 'English'])[1] : 'English') + ' ▾</button> <small style="color:#9FB2CF">Easier in your language? Choose it here.</small></div>' : '') + '<div style="height:8px;border-radius:5px;background:rgba(255,255,255,.08);margin:8px 0 6px;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)"></i></div>' +
        '<div class="dr-pic"><img id="drimg" alt="" src="' + pic(q, v) + '"><div class="dr-im">✨ ' + esc(SEC[q[1]][1]) + '</div></div>' +
        '<div style="font:900 20px/1.3 Montserrat,system-ui,sans-serif;color:#fff;margin-top:6px">' + esc(q[2]) + '</div>' + (sub ? '<p class="sub" style="margin:6px 0 0">' + esc(sub) + '</p>' : '') +
        (q[4] === 'num' ? '<input class="in" id="drn" type="number" inputmode="numeric" style="margin-top:12px;font-size:20px" value="' + (v != null && v !== '' ? v : '') + '" placeholder="' + q[5] + '">'
          : '<div style="display:grid;gap:8px;margin-top:12px">' + q[5].map(function (x, j) { var on = multi ? Array.isArray(v) && v.indexOf(x[1]) >= 0 : String(v) === String(x[1]); return '<button class="btn ' + (on ? '' : 'ghost ') + 'full' + (multi ? ' dr-ck' + (on ? ' on' : '') : '') + '" data-dro="' + j + '" style="text-align:left;justify-content:flex-start;padding:13px 14px;font-size:15.5px">' + (multi ? '<i>' + (on ? '✓' : '') + '</i>' : '') + esc(x[0]) + '</button>' }).join('') + '</div>') +
        ((q[4] === 'num' || multi) ? '<button class="btn full" id="drnx" style="margin-top:12px">Next ›</button>' : '') +
        '<div class="row" style="gap:8px;margin-top:12px">' + (i ? '<button class="btn ghost sm" id="drb" style="flex:none">‹ Back</button>' : '') + '<span style="flex:1;text-align:center;font-size:12px;color:#9FB2CF">💾 Saved as you go</span><button class="btn ghost sm" id="drs" style="flex:none">Skip ›</button></div></div>';
      var nx = function () { i++; L = live(A); keep(L[i] ? L[i][0] : 'done'); draw() };
      o.querySelector('[data-x]').onclick = function () { keep(q[0]); o.remove(); if (window.FX && FX.toast) FX.toast('💾 Saved. You will continue from here next time.'); k.go(k.future ? 'future' : 'home') };
      [].forEach.call(o.querySelectorAll('[data-dro]'), function (b) { b.onclick = function () {
        var val = q[5][+b.getAttribute('data-dro')][1], im = o.querySelector('#drimg');
        if (multi) { var arr = Array.isArray(A[q[0]]) ? A[q[0]].slice() : []; var ix = arr.indexOf(val); if (ix >= 0) arr.splice(ix, 1); else { if (val === 'none') arr = []; else arr = arr.filter(function (z) { return z !== 'none' }); arr.push(val) } A[q[0]] = arr;
          [].forEach.call(o.querySelectorAll('[data-dro]'), function (x, j) { var on = arr.indexOf(q[5][j][1]) >= 0; x.classList.toggle('ghost', !on); x.classList.toggle('on', on); x.querySelector('i').textContent = on ? '✓' : '' });
          var np = pic(q, arr); if (im && im.getAttribute('src') !== np) { im.style.opacity = 0; setTimeout(function () { im.src = np; im.style.opacity = 1 }, 200) } keep(q[0]); return }
        A[q[0]] = val; [].forEach.call(o.querySelectorAll('[data-dro]'), function (x) { x.classList.toggle('ghost', x !== b) });
        var np2 = pic(q, val); if (im && im.getAttribute('src') !== np2) { im.style.opacity = 0; setTimeout(function () { im.src = np2; im.style.opacity = 1 }, 200); setTimeout(nx, 650) } else setTimeout(nx, 260) } });
      var nb = o.querySelector('#drnx'); if (nb) nb.onclick = function () { var inp = o.querySelector('#drn'); if (inp) { if (inp.value !== '') A[q[0]] = Math.max(0, Math.round(+inp.value)); else if (v != null && v !== '') A[q[0]] = v } nx() };
      var ip = o.querySelector('#drn'); if (ip) ip.onkeydown = function (e) { if (e.key === 'Enter') nb.click() };
      var bb = o.querySelector('#drb'); if (bb) bb.onclick = function () { i = Math.max(0, i - 1); keep(L[i][0]); draw() };
      o.querySelector('#drs').onclick = nx;
    };
    var done = function () {
      applyNow(D, A); S.dream = A; delete S.dreamDraft;
      var c2 = window.PORT && PORT.dreamCur ? PORT.dreamCur(D) : cur, R = calc(A, c2), LV = place(D, A, c2);
      S.ff = S.ff || {}; S.ff.life = R.L; S.ff.cush = +A.cush || 6; if (D.money && !+D.money.efGoal && +A.cush) D.money.efGoal = +A.cush; S.ff.ret = R.ret; S.target = R.FI; if (R.ugOwn) S.ugoal = { n: +A.ugNum, cur: A.ugCur || 'AED', main: R.FI, at: new Date().toISOString().slice(0, 10) }; else delete S.ugoal;
      try { k.save() } catch (e) {}
      var gap = R.pmt - (+A.inv || 0);
      o.innerHTML = '<div class="card" style="max-width:560px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:center"><div class="dr-col">' + collage(A).map(function (u) { return '<img alt="" src="' + u + '">' }).join('') + '</div><div class="h2" style="margin:6px 0">🌴 Your dream life</div><p style="font:700 15px/1.6 Montserrat,system-ui,sans-serif;color:#fff;margin:0 0 10px">' + esc(story(A, R)) + '</p>' +
        '<div style="margin:8px auto;padding:10px 12px;border-radius:14px;border:1px solid #ffd23f;background:rgba(255,210,63,.08);max-width:420px"><div style="font:800 12px Montserrat,system-ui;color:#ffd23f;letter-spacing:.06em">📍 YOU ARE HERE ON YOUR WHEEL</div><div style="font:900 20px Montserrat,system-ui;color:#fff;margin-top:2px">' + esc(LV.n) + '</div><div class="sub" style="margin:0">Level ' + (LV.lv + 1) + ' of 8 · Stage ' + LV.stage + ' of 5, from what you have today</div></div>' + '<div class="lbl" style="margin-top:6px">Today</div><p class="sub" style="margin:0 0 8px">AED ' + fmt(+A.incomeNow) + ' comes in and AED ' + fmt((+A.spendNow || 0) + (+A.debtPay || 0)) + ' goes out each month. You own about AED ' + K(c2.a) + ' and owe AED ' + K(c2.debt) + '.</p>' +
        '<div class="lbl">Your dream</div><p class="sub" style="margin:0">It costs <b style="color:#ffd23f">AED ' + fmt(R.L) + '</b> a month' + ((R.assumed || []).length ? ' (assumed: ' + esc(R.assumed.join(', ')) + ')' : '') + '.<br>' + (R.ugOwn ? '🏁 Ultimate Goal number: <b style="color:#ffd23f">' + esc(R.ugTxt) + '</b>' + (R.ugTxt.indexOf('AED ') === 0 ? '' : ' ≈ <b style="color:#ffd23f">AED ' + fmt(R.FI) + '</b>') : 'AED ' + fmt(R.L) + ' × 12 × 25' + (R.oneoff ? ' + AED ' + K(R.oneoff) + ' one-off dreams' : '') + ' = <b style="color:#ffd23f">AED ' + fmt(R.FI) + '</b>') + '.<br>To make work optional at ' + R.ret + ', invest about <b style="color:#3ce6d2">AED ' + fmt(R.pmt) + '</b> a month' + (gap > 100 && +A.inv ? ' (AED ' + fmt(gap) + ' more than today: your income plan closes that gap)' : '') + '.</p>' +
        '<p class="sub" style="font-size:12px!important;margin-top:8px">People who write their goals down and review them are much more likely to reach them (Dr Gail Matthews, Dominican University of California). Your Planner keeps them in front of you every day.</p><button class="btn full" id="drok" style="margin-top:10px">See me on my wheel ›</button></div>';
      o.querySelector('#drok').onclick = function () { o.remove(); k.go('home') };
    };
    draw();
  }
  // answers from an unfinished Let's get real count as soon as the app opens (Sam, 13 Dec 2026)
  function applyDraft(D) { try { var S = D.port && D.port.set, Dr = S && S.dreamDraft;
    // answers finished before 13 Dec 2026 never reached Money › Income: fill income and living costs once, only where the member has none yet
    if (S && S.dream && !S.dreamMoney) { S.dreamMoney = 1; var A0 = S.dream, M = D.money = D.money || {}; M.inc = M.inc || []; M.exp = M.exp || []; var ch = false;
      if (+A0.incomeNow && !M.inc.some(function (x) { return +x.v > 0 })) { M.inc.push({ n: 'Salary', v: Math.max(0, Math.round(+A0.incomeNow - (+A0.rentNow || 0))), dream: 1 }); ch = true }
      if (+A0.spendNow && !M.exp.some(function (x) { return +x.v > 0 })) { M.exp.push({ n: 'Living costs', v: Math.round(+A0.spendNow), dream: 1 }); ch = true }
      if (!Dr || !Dr.A || Dr.applied) return true }
    if (!Dr || !Dr.A || Dr.applied) return false; applyNow(D, Dr.A); if (+Dr.A.incomeNow && +Dr.A.spendNow && !S.dream) place(D, Dr.A, window.PORT && PORT.dreamCur ? PORT.dreamCur(D) : {}); Dr.applied = 1; return true } catch (e) { return false } }
  window.DREAM = { card: card, test: test, Q: Q, live: live, applyDraft: applyDraft };
})();
