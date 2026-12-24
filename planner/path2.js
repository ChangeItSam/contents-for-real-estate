/* Wealth Path Planner · the new Path (Sam, 12 Dec 2026): a game board built on your real money.
   1 journey map · 2 today's mission · 3 level challenges (checked from your numbers) · 4 "what if" playground
   5 Educate yourself: short money lessons for each level · 6 streaks and a weekly Wealth Score (0-100).
   The old reading + quiz stays below as "Test yourself (optional)". Every number comes from Portfolio, Money and Goals. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var A = function (n) { return 'AED ' + fmt(n) };
  function ld(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function td(o) { var d = new Date(); if (o) d.setDate(d.getDate() + o); return ld(d) }
  function wk() { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ld(d) }
  var LV = [['💭', 'Dreamer'], ['🎯', 'Decider'], ['💰', 'Saver'], ['🏠', 'Owner'], ['🏗️', 'Builder'], ['📈', 'Multiplier'], ['🌴', 'Free Earner'], ['👑', 'Legacy']];

  // ---------- 5 · Educate yourself: 3 short lessons per level (the 3rd is a real-life story) ----------
  var LES = [
    [['Your goal needs a number and a date', 'A wish becomes a goal the day it has an amount and a deadline. "A home in Dubai" is a wish; "AED 300,000 deposit by December 2028" is a goal. Your brain plans for what is written and dated, and your Planner can split it into months, weeks and days.', 'Write your Ultimate Goal number in Future › My target.', 'Amount + date = a goal you can plan.'],
     ['Know where your money goes', 'Most people guess their spending and miss by 20–30%. One honest month of tracking shows the leaks: delivery apps, subscriptions, small daily coffees. You cannot fix what you cannot see.', 'Add every spend for 7 days: bank SMS does most of it for you.', 'What gets measured gets managed.'],
     ['Story: the dream on the fridge', 'Ravi, a driver in Dubai, wrote "My own flat by 2028: AED 120,000 deposit" on a note on his fridge. Every payday he moved money first, before rent and shopping. Three years later he signed for a one-bedroom off-plan. Same salary, one difference: the number was written and seen every day.', 'Put your goal where you see it every morning.', 'Seeing the goal daily keeps the habit alive.']],
    [['Needs, wants and your future', 'Split your money three ways: needs (rent, food, school), wants (eating out, shopping) and your future (saving and investing). The future part is the one most people leave for "whatever is left", and there is usually nothing left.', 'Check your split % in Money › My payday split.', 'Pay your future first, not last.'],
     ['Bad debt vs good debt', 'Credit cards cost about 30–40% a year in the UAE when you carry a balance: that is debt working against you. A home that rises in value and pays rent can be debt working for you. Clear the expensive debt first, before anything else.', 'Look at What I owe: which debt has the highest rate?', 'Kill the most expensive debt first.'],
     ['Story: the 10-second decision', 'Fatima noticed she spent AED 1,800 a month on food delivery. She made one rule: cook 5 days a week, order 2. The AED 1,000 she kept each month went into a separate account. In one year: AED 12,000, her first rainy-day fund.', 'Pick one expense to cut this week and move the saving.', 'One small rule, repeated, beats a big plan you never start.']],
    [['Pay yourself first', 'On payday, move your saving before you spend anything. People who save "what is left" save little; people who save first save every month. Your split does this for you the moment money lands.', 'Set your "I pay myself first" % in Portfolio.', 'Saving first makes saving automatic.'],
     ['Your rainy-day fund', 'Keep 3–6 months of costs in cash you can reach in a day. It turns a job loss or a medical bill from a crisis into an inconvenience, and it stops you breaking your investments at the worst time.', 'Set your target in Money › Rainy-day fund.', 'A safety net comes before investing.'],
     ['Story: the month the salary was late', 'When Anil\'s company paid salaries 6 weeks late, half his colleagues used credit cards to pay rent. Anil had 4 months in his rainy-day fund. He paid rent, slept well, and his investments stayed untouched.', 'Move one amount into your rainy-day fund today.', 'Calm in a crisis is bought before the crisis.']],
    [['Buying your first property', 'For off-plan in Dubai, the cash you need is usually the first payment plus the 4% DLD fee, then instalments during construction. Check the developer\'s track record, the payment plan, and what the area rents for before you sign.', 'Take the free Off-Plan Stress Test on a project you like.', 'Check the developer, the plan and the rent before the price.'],
     ['Rent, yield and service charges', 'Gross yield = yearly rent ÷ price. Net yield takes off service charges, maintenance and empty months. A 7% gross yield can be 5% net. Always plan with net.', 'Add your property in Portfolio with its rent and costs.', 'Plan with net yield, not gross.'],
     ['Story: from tenant to owner', 'Priya paid AED 75,000 rent a year for 5 years: AED 375,000 gone. In year 6 she used her savings for a 20% first payment on an off-plan two-bed with a post-handover plan. Her instalment now is close to her old rent, and the flat is hers.', 'Compare your yearly rent with a payment plan near you.', 'Rent pays someone else\'s plan; instalments pay yours.']],
    [['Equity: the money inside your home', 'Equity = what your property is worth − what you still owe on it. It grows as you pay down and as prices rise. Used wisely, it can help fund your next property.', 'Check your net worth trend in Portfolio.', 'Equity grows twice: paying down and prices rising.'],
     ['Put rent back to work', 'Rent that disappears into lifestyle builds nothing. Rent that goes to the next deposit builds a portfolio. One property paying toward the next is how wealth starts to build itself.', 'Send your rent % to the Property bucket in your split.', 'Reinvested rent compounds.'],
     ['Story: the second key', 'Omar kept a cash buffer of 6 months of instalments and service charges, then used his rent and savings for a second off-plan studio. When one tenant left for 2 months, the buffer paid everything. No stress, no selling.', 'Check you have 6 months of instalments in cash before buying again.', 'Grow with a buffer, never without.']],
    [['Many streams, one goal', 'Salary, rent, dividends, a side business: each stream is one more leg under your table. When one stops, the others hold you up. The rich rarely depend on one income.', 'Add your dividends and rents in Portfolio so they count.', 'More streams, more safety.'],
     ['Dividends and compounding', 'A share paying 4% a year, with dividends reinvested, doubles in about 18 years even if the price never moves. Add price growth and it is faster. Time is the ingredient you cannot buy later.', 'Use the "What if" playground: add a lump sum and see the date move.', 'Start early; time does the heavy lifting.'],
     ['Story: AED 500 a month', 'Grace invested AED 500 every month in a dividend fund from age 28. She never missed a month and reinvested every payout. At 48 the fund paid her more each month than she had been putting in.', 'Set one automatic monthly investment, even a small one.', 'Consistency beats size.']],
    [['Out of the rat race', 'You are out of the rat race when passive income (rent, dividends, interest) pays all your monthly costs. Work becomes optional: you can still work, but by choice.', 'Watch your "Passive income" line grow on Home.', 'Passive income ≥ costs = freedom.'],
     ['The 4% rule', 'A common rule: if you take out no more than about 4% of your investments a year, they are likely to last 30 years or more. That is why your freedom number is about 25 × your yearly costs.', 'Check your Ultimate Goal number in Future.', 'Freedom number ≈ 25 × yearly costs.'],
     ['Story: the Friday that never ended', 'Khalid\'s rents and dividends passed his monthly costs at 52. He did not stop working; he stopped working for money. He now mentors young agents two days a week and spends the rest with his family.', 'Write what you will do when work is optional.', 'Freedom is for something, not from something.']],
    [['Protect what you built', 'A will, the right insurance and clear records protect your family if something happens to you. In the UAE, non-Muslim expats can register a will with the DIFC or the Abu Dhabi courts.', 'List your assets and who should receive them.', 'Protection is part of wealth.'],
     ['Teach the next generation', 'Wealth that is not understood is often lost in one generation. Teach your children to save, invest and give: start with pocket money and a savings jar.', 'Add a family money goal in Life & Family.', 'Pass on the habits, not only the money.'],
     ['Story: the family table', 'Every Sunday, the Menon family reviews the month together: what came in, what went out, what was given. The children each choose one charity a year. Three generations later, the habit is still there.', 'Have one money conversation with your family this week.', 'Legacy is a habit your family keeps.']]];

  // ---------- the numbers (all from Portfolio, Money and Goals) ----------
  function N(D) {
    var o = { nw: 0, pas: 0, inc: 0, out: 0, exp: 0, dpay: 0, card: null, props: 0, payers: 0, T: 0, mo: 0, over: 0, rain: 0, rate: 0 };
    try { if (window.PORT && PORT.money) { var m = PORT.money(D), c = PORT.dreamCur(D); o.nw = m.nw; o.pas = m.pas; o.inc = m.inc; o.out = m.out; o.exp = c.exp; o.dpay = c.debtPay; o.mo = c.mo; o.earned = c.earned } } catch (e) {}
    var P = D.port || {}, S = P.set || {}, M = D.money || {};
    o.T = +S.target || 0; o.over = +S.over || 0;
    (P.debts || []).forEach(function (d) { if (d.cat === 'card' && +d.bal > 0 && (!o.card || d.bal > o.card.bal)) o.card = d });
    o.props = (P.assets || []).filter(function (a) { return a.cat === 'prop' || a.cat === 'offplan' }).length;
    o.payers = (P.assets || []).filter(function (a) { return window.PORT && PORT.cin ? PORT.cin(a) > 0 : +a.cin > 0 }).length;
    var bank = (P.assets || []).filter(function (a) { return a.cat === 'bank' }).reduce(function (t, a) { return t + (+a.v || 0) }, 0),
      sv = (M.saved || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0), pots = (M.pots || []).reduce(function (t, x) { return t + (+x.s || 0) }, 0);
    o.cash = Math.max(0, Math.max(bank, sv) - pots);
    var need = (o.exp || 0) + (o.dpay || 0); o.need = need; o.rain = need ? o.cash / need : 0;
    var earned = (+S.earned || 0) + (+S.otherin || 0); o.rate = earned ? (+S.monthly || 0) / earned : 0;
    o.cover = o.exp ? o.pas / o.exp : 0;
    var t30 = td(-30), days = {}; (M.tx || []).forEach(function (x) { if (x.d >= t30 && !x.au) days[String(x.d).slice(0, 10)] = 1 }); o.trackDays = Object.keys(days).length;
    o.split = ((D.grow || {}).log || []).length;
    var sn = P.snaps || [], old = sn.filter(function (x) { return x.d <= td(-90) }).slice(-1)[0]; o.grow = old ? (o.nw > (old.a - old.b)) : false;
    return o;
  }

  // ---------- 3 · level challenges, checked from your numbers ----------
  function CH(D, n) {
    var S = (D.port && D.port.set) || {}, M = D.money || {}, P = D.pth || {}, les = P.les || {};
    var L = [
      [['Write your goal', !!(D.goal && String(D.goal.text || '').trim()), 'Home › My goal'], ['Set your Ultimate Goal number', n.T > 0, 'Future › My target'], ['List at least 3 monthly costs', (M.exp || []).length >= 3, 'Money › Expenses']],
      [['Answer Let\'s get real', !!S.dream, 'Future › Let\'s get real'], ['Set a monthly saving (pay myself first)', +S.monthly > 0, 'Portfolio › In vs out'], ['Track spending on 7 days', n.trackDays >= 7, n.trackDays + ' of 7 days']],
      [['Rainy-day fund: 1 month of bills', n.rain >= 1, Math.round(Math.min(1, n.rain) * 100) + '%'], ['Save at least 10% of your income', n.rate >= 0.1, Math.round(n.rate * 100) + '% now'], ['Split money the day it lands, once', n.split > 0, 'Money › My payday split']],
      [['Own your first property', n.props >= 1, 'Portfolio › Add an asset'], ['Rainy-day fund: 3 months', n.rain >= 3, n.rain.toFixed(1) + ' months'], ['Debt repayments under 40% of income', n.inc ? n.dpay / n.inc <= 0.4 : false, n.inc ? Math.round(n.dpay / n.inc * 100) + '% now' : 'add income']],
      [['Passive income covers 25% of costs', n.cover >= 0.25, Math.round(n.cover * 100) + '% now'], ['Two things that pay you', n.payers >= 2, n.payers + ' of 2'], ['Net worth higher than 3 months ago', n.grow, 'keeps checking']],
      [['Passive income covers 50% of costs', n.cover >= 0.5, Math.round(n.cover * 100) + '% now'], ['Two or more properties', n.props >= 2, n.props + ' of 2'], ['No credit card balance carried', !n.card, n.card ? A(n.card.bal) + ' on ' + esc(n.card.n) : 'clear']],
      [['Passive income pays all your costs', n.cover >= 1, Math.round(n.cover * 100) + '% now'], ['Rainy-day fund: 6 months', n.rain >= 6, n.rain.toFixed(1) + ' months'], ['Net worth at half your Ultimate Goal', n.T ? n.nw >= n.T / 2 : false, n.T ? Math.round(n.nw / n.T * 100) + '% now' : 'set your number']],
      [['Reach your Ultimate Goal number', n.T ? n.nw >= n.T : false, n.T ? Math.round(n.nw / n.T * 100) + '% now' : 'set your number'], ['Passive income 1.5× your costs', n.cover >= 1.5, Math.round(n.cover * 100) + '% now'], ['A family or giving goal', (D.goals || []).some(function (g) { return /family|child|parent|give|charity|legacy|will/i.test(g.text || '') }), 'Goals › add one']]];
    var lv = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0)), r = (L[lv] || []).slice(), done = (LES[lv] || []).filter(function (x, i) { return les[lv + '.' + i] }).length;
    r.push(['📚 Educate yourself: 3 short lessons', done >= 3, done + ' of 3 read']);
    return r;
  }

  // ---------- 6 · Wealth Score (0-100) ----------
  function score(n) {
    var a = Math.min(25, Math.round(n.rate / 0.2 * 25)), b = n.card ? 5 : (n.inc ? Math.round(Math.max(0, 1 - Math.max(0, n.dpay / n.inc - 0.1) / 0.4) * 25) : 15),
      c = Math.min(25, Math.round(n.rain / 6 * 25)), d = Math.min(25, Math.round(n.cover * 25));
    return { t: a + b + c + d, parts: [['💸 Saving rate', a, Math.round(n.rate * 100) + '% of income'], ['🔓 Debt health', b, n.card ? 'card balance ' + A(n.card.bal) : 'repayments ' + (n.inc ? Math.round(n.dpay / n.inc * 100) : 0) + '% of income'], ['🛟 Rainy-day fund', c, n.rain.toFixed(1) + ' months'], ['📘 Passive income', d, Math.round(n.cover * 100) + '% of costs']] };
  }

  // ---------- 2 · today's mission, chosen from your weakest number ----------
  function missions(D, n) {
    var M = D.money || {}, out = [], q = window.GROW && GROW.queue ? GROW.queue(D) : [];
    if (q.length) out.push({ id: 'split', t: 'Split the money that landed', w: esc(q[0].label) + ': give every dirham a job before you spend it.', go: 'home' });
    if (n.card) { var x = Math.min(500, Math.round(n.card.bal)); out.push({ id: 'card', t: 'Pay ' + A(x) + ' extra on your ' + esc(n.card.n), w: 'It costs about ' + (+n.card.rate || 36) + '% a year. Every extra dirham saves interest.', amt: x, kind: 'card' }) }
    if (n.over > 0) out.push({ id: 'over', t: 'No extra spending today', w: 'You are ' + A(n.over) + ' over your plan this month. A zero-spend day pulls it back.' });
    if (n.rain < 1 && n.need) { var y = Math.max(50, Math.round(n.need / 20 / 50) * 50); out.push({ id: 'rain', t: 'Move ' + A(y) + ' into your rainy-day fund', w: 'You have ' + n.rain.toFixed(1) + ' months of bills saved. One month is the first safety line.', amt: y, kind: 'save' }) }
    try { if (window.GPLAN) (D.goals || []).forEach(function (g) { var p = GPLAN.pace(g, D); if (p && !p.ok && !p.fresh && out.length < 9) out.push({ id: 'g' + g.id, t: 'One step for "' + esc(String(g.text).slice(0, 40)) + '"', w: 'It is ' + A(p.gap) + ' behind where it should be by today.', go: 'plan' }) }) } catch (e) {}
    if (!(M.tx || []).some(function (x) { return String(x.d).slice(0, 10) === td() })) out.push({ id: 'log', t: 'Log today\'s spends', w: 'Two taps, or let your bank SMS do it. You cannot fix what you cannot see.', go: 'money' });
    if (!(D.journal || []).some(function (j) { return j.date === td() })) out.push({ id: 'jr', t: 'Write 2 lines in your journal', w: 'One win, one lesson. A clear head makes better money choices.', go: 'jr' });
    out.push({ id: 'les', t: 'Read one short lesson', w: '2 minutes in "Educate yourself" below. Knowledge is part of the level.', les: 1 });
    return out;
  }

  // ---------- 4 · what if ----------
  function whatIf(D, n, x) {
    var S = (D.port && D.port.set) || {}, loans = ((D.port && D.port.debts) || []).filter(function (d) { return +d.bal > 0 }).reduce(function (t, d) { return t + (+d.pay || 0) }, 0);
    var extraMo = (+x.mo || 0) + (x.loans ? loans : 0) + n.pas * (+x.rent || 0) / 100 + (+x.lump || 0) * (+x.ly || 0) / 1200;
    var r = 6, T = n.T || (n.exp ? n.exp * 12 * 25 : 0); if (!T) return null;
    var until = function (v, c) { var m = r / 1200; for (var i = 0; i < 1200; i++) { if (v >= T) return i; v = v * (1 + m) + c } return -1 };
    return { T: T, a: until(n.nw, +S.monthly || 0), b: until(n.nw + (+x.lump || 0), (+S.monthly || 0) + extraMo), loans: loans };
  }
  function mAhead(m) { if (m < 0) return 'not reached in 100 years'; var d = new Date(); d.setMonth(d.getMonth() + m); return d.toLocaleString('en-US', { month: 'short', year: 'numeric' }) }
  function gap(a, b) { var d = a - b; if (a < 0 || b < 0 || !d) return ''; var s = Math.abs(d), y = Math.floor(s / 12), mo = s % 12; return (y ? y + ' yr ' : '') + (mo ? mo + ' mo ' : '') + (d > 0 ? 'sooner' : 'later') }

  var CSS = '.p2 .rd{width:100%;height:auto;display:block}.p2 .chk{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid rgba(255,255,255,.08);font-size:14px}.p2 .chk:first-child{border-top:0}.p2 .bar{height:8px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:5px}.p2 .bar i{display:block;height:100%;background:#ffd23f}.p2 .ls{border:1px solid rgba(243,220,151,.25);border-radius:12px;padding:10px 12px;margin:8px 0}.p2 .ls.on{border-color:rgba(60,230,210,.55)}.p2 input[type=range]{width:100%}';
  function css() { if (document.getElementById('p2css')) return; var s = document.createElement('style'); s.id = 'p2css'; s.textContent = CSS; document.head.appendChild(s) }


  // money missions need proof: a screenshot of the payment or transfer, read on this phone (never uploaded)
  function proof(m, n, P, done) {
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:95;background:rgba(3,8,20,.85);display:flex;align-items:center;justify-content:center;padding:12px';
    var what = m.kind === 'card' ? 'the payment to your ' + esc(n.card.n) : 'the transfer into your savings';
    o.innerHTML = '<div class="card" style="max-width:460px;width:100%;margin:0"><div class="h2">📸 Show me the proof</div><p class="sub">Upload a screenshot of ' + what + ' from your banking app. It must show the amount and ' + (m.date && m.date !== td() ? 'the date ' + m.date : 'today\'s date') + '. The picture is read on your phone and never leaves it.</p>' +
      '<label class="lbl">Amount you ' + (m.kind === 'card' ? 'paid' : 'moved') + ' (AED)</label><input class="in" type="number" id="pfa" value="' + m.amt + '">' +
      '<input type="file" accept="image/*" id="pff" style="display:none"><button class="btn full" id="pfu" style="margin-top:10px">📎 Upload screenshot</button><p class="sub" id="pfm" style="min-height:20px;margin:8px 0"></p><button class="btn ghost full sm" id="pfx">Cancel</button></div>';
    document.body.appendChild(o);
    var q = function (s) { return o.querySelector(s) }, msg = function (t, c) { q('#pfm').innerHTML = t; q('#pfm').style.color = c || '' };
    q('#pfx').onclick = function () { o.remove() };
    q('#pfu').onclick = function () { q('#pff').click() };
    q('#pff').onchange = function () {
      var f = this.files && this.files[0], amt = Math.round(+q('#pfa').value || 0); if (!f) return;
      if (amt <= 0) return msg('Type the amount first.', '#ff5d7a');
      P.proofs = P.proofs || []; var key = f.size + '|' + f.name, run = function () {
      if (P.proofs.indexOf(key) >= 0) return msg('This screenshot was already used for a mission. Please upload the new one.', '#ff5d7a');
      if (f.lastModified && (m.date ? f.lastModified < new Date(m.date + 'T00:00:00').getTime() - 864e5 : Date.now() - f.lastModified > 2 * 864e5)) return msg(m.date ? 'This screenshot was taken before ' + m.date + '. Please use the one of this transfer.' : 'This screenshot is older than 2 days. Please take a new one of today\'s payment.', '#ff5d7a');
      if (!window.PORT || !PORT.ocr) return msg('Can\'t read screenshots right now. Please try again.', '#ff5d7a');
      msg('Reading your screenshot…');
      PORT.ocr([f], function (t, err) {
        if (err || !t) return msg('I couldn\'t read that picture. Try a clearer screenshot.', '#ff5d7a');
        var T = String(t).replace(/(\d),(?=\d{3})/g, '$1'), re = new RegExp('(^|[^\\d])' + amt + '(\\.0{1,2})?(?![\\d])');
        if (!re.test(T)) return msg('I can\'t see AED ' + fmt(amt) + ' in this screenshot. Check the amount and try again.', '#ff5d7a');
        var d = m.date ? new Date(m.date + 'T12:00:00') : new Date(), dd = d.getDate(), mm = d.getMonth() + 1, mon = d.toLocaleString('en-US', { month: 'short' }), yy = String(d.getFullYear());
        var dateOk = new RegExp('(^|[^\\d])0?' + dd + '[\\s/.\\-]*(0?' + mm + '|' + mon + ')', 'i').test(T) || new RegExp(mon + '[a-z]*\\.?\\s*0?' + dd + '(?![\\d])', 'i').test(T) || /\btoday\b|just now|minutes? ago/i.test(T) || T.indexOf(yy + '-' + ('0' + mm).slice(-2) + '-' + ('0' + dd).slice(-2)) >= 0;
        if (!dateOk) return msg('I can see the amount but not the date ' + (m.date ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'of today') + '. Use a screenshot that shows the date.', '#ff5d7a');
        if (m.kind === 'card' && n.card.c4 && T.indexOf(String(n.card.c4)) < 0 && !new RegExp(String(n.card.n).split(/\s+/)[0], 'i').test(T)) return msg('I can\'t see your card (••' + esc(n.card.c4) + ') or bank name in this screenshot.', '#ff5d7a');
        P.proofs.push(key); if (P.proofs.length > 60) P.proofs = P.proofs.slice(-60);
        msg('✅ Proof checked: AED ' + fmt(amt) + ' today.', '#3ce6d2'); setTimeout(function () { o.remove(); done(amt) }, 700);
      }, function (t) { msg(t) }) };
      try { f.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf) }).then(function (h) { key = Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2) }).join('').slice(0, 24); run() }, run) } catch (e) { run() }
    };
  }

  function render(D, k) {
    css(); var P = D.pth = D.pth || {}; P.xp = +P.xp || 0; P.days = P.days || {}; P.les = P.les || {};
    var n = N(D), lv = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0)), C = CH(D, n), done = C.filter(function (c) { return c[1] }).length, frac = done / C.length;
    // streak: days in a row with a mission done
    var st = 0; for (var i = 0; i < 400; i++) { var d = td(-i); if (P.days[d]) st++; else if (i > 0) break }
    var sc = score(n); P.ws = P.ws || {}; P.ws[wk()] = sc.t; var wks = Object.keys(P.ws).sort(), prev = wks.length > 1 ? P.ws[wks[wks.length - 2]] : null;

    // 1 · journey map
    var X = [18, 62, 108, 156, 204, 252, 298, 334], Y = [112, 84, 52, 34, 58, 92, 74, 36], pos = lv + frac, i0 = Math.min(7, Math.floor(pos)), f0 = pos - i0, i1 = Math.min(7, i0 + 1);
    var ax = X[i0] + (X[i1] - X[i0]) * f0, ay = Y[i0] + (Y[i1] - Y[i0]) * f0, road = 'M' + X.map(function (x, i) { return x + ' ' + Y[i] }).join(' L');
    var svg = '<svg class="rd" viewBox="0 0 352 150" role="img" aria-label="Your Wealth Path map"><path d="' + road + '" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/>' +
      '<path d="M' + X.slice(0, i0 + 1).map(function (x, i) { return x + ' ' + Y[i] }).join(' L') + ' L' + ax + ' ' + ay + '" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' +
      X.map(function (x, i) { var on = i <= lv; return '<circle cx="' + x + '" cy="' + Y[i] + '" r="' + (i === lv ? 9 : 7) + '" fill="' + (i < lv ? '#3ce6d2' : i === lv ? '#ffd23f' : 'rgba(255,255,255,.14)') + '"/><text x="' + (i === 0 ? x - 8 : i === 7 ? x + 8 : x) + '" y="' + (Y[i] + (Y[i] > 70 ? 24 : -14)) + '" text-anchor="' + (i === 0 ? 'start' : i === 7 ? 'end' : 'middle') + '" font-size="12" font-weight="800" fill="' + (on ? '#fff' : '#9FB2CF') + '">' + LV[i][1] + '</text>' }).join('') +
      '<circle cx="' + ax + '" cy="' + ay + '" r="15" fill="#0b1f3a" stroke="#ffd23f" stroke-width="3"/><text x="' + ax + '" y="' + (ay + 5) + '" text-anchor="middle" font-size="14">🧍</text></svg>';
    var nx = LV[lv + 1], left = C.filter(function (c) { return !c[1] });
    var c1 = k.card('<div class="p2"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><div class="h2" style="margin:0">🧭 My Wealth Path</div><span class="stat" style="padding:4px 10px;margin:0"><b style="font-size:13px;color:#ffd23f;white-space:nowrap">Level ' + (lv + 1) + ' · ' + LV[lv][1] + '</b></span></div>' + svg +
      '<p class="sub p2nx" style="margin:2px 0 0;display:block!important;text-align:left!important">' + (nx ? 'Next flag: <b style="color:#fff">' + LV[lv + 1][0] + ' ' + nx[1] + '</b> · ' + done + ' of ' + C.length + ' challenges done' + (left[0] ? ' · next: ' + esc(left[0][0]) : '') : '👑 You are at the top: Legacy.') + '</p><div class="bar"><i style="width:' + Math.round(frac * 100) + '%"></i></div>' +
      '<div class="grid2" style="margin-top:10px"><div class="stat"><b style="color:#ffd23f">' + fmt(P.xp) + ' XP</b><small>from missions and lessons</small></div><div class="stat"><b style="color:' + (st ? '#3ce6d2' : '#9FB2CF') + '">🔥 ' + st + ' day' + (st === 1 ? '' : 's') + '</b><small>mission streak</small></div></div>' +
      (n.T ? '<p class="sub" style="font-size:12.5px;margin:8px 0 0">🏁 Ultimate Goal: ' + A(n.nw) + ' of ' + A(n.T) + ' (' + Math.max(0, Math.round(n.nw / n.T * 100)) + '%)</p>' : '') + '</div>');
    c1.classList.add('full');

    // 2 · today's mission
    var Ms = missions(D, n), dn = P.days[td()] || [], pick = Ms.filter(function (m) { return dn.indexOf(m.id) < 0 }), ix = (+P.mix || 0) % Math.max(1, pick.length), m = pick[ix];
    var c2 = k.card('<div class="p2"><div class="h2">🎯 Today\'s mission</div>' + (m ? '<p style="font:800 16px/1.4 Montserrat,system-ui,sans-serif;color:#fff;margin:4px 0">' + m.t + '</p><p class="sub" style="margin:0 0 10px">' + m.w + ' · <b style="color:#ffd23f">+20 XP</b></p><div class="grid2"><button class="btn" id="p2ok">' + (m.kind ? '📸 Done · show proof' : '✅ Done') + '</button><button class="btn ghost" id="p2nx">🔄 Another one</button></div>' : '<p class="sub">🏆 Every mission for today is done. See you tomorrow.</p>') +
      (dn.length ? '<p class="sub" style="font-size:12px;margin:8px 0 0">Done today: ' + dn.length + ' · keeps your 🔥 streak</p>' : '') + '</div>');
    if (m) {
      c2.querySelector('#p2nx').onclick = function () { P.mix = (+P.mix || 0) + 1; k.save(); k.go('path') };
      var finish = function (amt) {
        if (m.kind === 'card') { n.card.bal = n.card.base = Math.max(0, Math.round(n.card.bal - amt)); n.card.at = td(); var bk = (D.port.assets || []).filter(function (a) { return a.cat === 'bank' }).sort(function (a, b) { return b.v - a.v })[0]; if (bk) bk.v = Math.max(0, Math.round(bk.v - amt)) }
        else if (m.kind === 'save') { D.money.saved = D.money.saved || []; D.money.saved.push({ m: td().slice(0, 7), amt: amt, n: 'Mission (proof checked)' }) }
        P.days[td()] = dn.concat([m.id]); P.xp += 20; k.save(); if (window.FX && FX.win) FX.win('Mission done! +20 XP', m.t.replace(/<[^>]*>/g, ''));
        if (m.go) k.go(m.go); else if (m.les) { k.go('path'); setTimeout(function () { var e = document.getElementById('p2les'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 300) } else k.go('path') };
      c2.querySelector('#p2ok').onclick = function () {
        if (m.kind === 'card' || m.kind === 'save') return proof(m, n, P, finish);
        if (m.id === 'over' && (D.money.tx || []).some(function (x) { return String(x.d).slice(0, 10) === td() && !x.au })) { alert('You logged a spend today, so this one can\'t be ticked. Try again tomorrow, or pick another mission.'); return }
        if (m.id === 'over' && new Date().getHours() < 20) { alert('A zero-spend day can only be ticked after 8 pm, once the day is nearly over.'); return }
        finish(0) };
    }

    // 3 · level challenges
    var all = done === C.length && lv < 7;
    var c3 = k.card('<div class="p2"><div class="h2">🏆 ' + LV[lv][0] + ' ' + LV[lv][1] + ' challenges · ' + done + ' of ' + C.length + '</div><p class="sub" style="margin-top:0">Checked automatically from your numbers. Finish them all to level up.</p>' +
      C.map(function (c) { return '<div class="chk"><span>' + (c[1] ? '✅ ' : '⬜ ') + esc(c[0]) + '</span><small style="color:' + (c[1] ? '#3ce6d2' : '#9FB2CF') + ';text-align:right">' + (c[1] ? 'Done' : esc(c[2])) + '</small></div>' }).join('') +
      (all ? '<button class="btn full" id="p2up" style="margin-top:10px">🎉 Level up to ' + LV[lv + 1][0] + ' ' + LV[lv + 1][1] + '</button>' : '') + '</div>');
    var up = c3.querySelector('#p2up'); if (up) up.onclick = function () { D.goal.lv = lv + 1; P.xp += 100; P.ups = P.ups || {}; P.ups[lv + 1] = td(); k.save(); if (window.FX && FX.win) FX.win('Level up! ' + LV[lv + 1][0] + ' ' + LV[lv + 1][1], '+100 XP · new challenges unlocked'); k.go('path') };

    // 6 · Wealth Score
    var c6 = k.card('<div class="p2"><div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">📊 My Wealth Score</div><b style="font:900 28px Montserrat,system-ui;color:' + (sc.t >= 70 ? '#3ce6d2' : sc.t >= 40 ? '#ffd23f' : '#ff5d7a') + '">' + sc.t + '<small style="font-size:13px;color:#9FB2CF">/100</small></b></div>' +
      (prev != null ? '<p class="sub" style="margin:2px 0 6px">' + (sc.t > prev ? '📈 Up ' + (sc.t - prev) + ' from last week' : sc.t < prev ? '📉 Down ' + (prev - sc.t) + ' from last week' : 'Same as last week') + '</p>' : '<p class="sub" style="margin:2px 0 6px">Updated every week from your numbers.</p>') +
      sc.parts.map(function (p) { return '<div style="margin:6px 0"><div class="row" style="justify-content:space-between;font-size:13.5px"><span>' + p[0] + '</span><b style="color:' + (p[1] >= 18 ? '#3ce6d2' : p[1] >= 10 ? '#ffd23f' : '#ff5d7a') + '">' + p[1] + '/25</b></div><div class="bar"><i style="width:' + p[1] * 4 + '%;background:' + (p[1] >= 18 ? '#3ce6d2' : p[1] >= 10 ? '#ffd23f' : '#ff5d7a') + '"></i></div><small class="sub">' + p[2] + '</small></div>' }).join('') + '</div>');

    // 4 · what if
    var x = P.wi = P.wi || { mo: 0, lump: 0, ly: 6, rent: 0, loans: 0 };
    var c4 = k.card('<div class="p2"><div class="h2">🧮 What if…?</div><p class="sub" style="margin-top:0">Move the sliders and watch your Ultimate Goal date move. Nothing is saved to your numbers.</p><div id="p2wr"></div>' +
      '<label class="lbl">Save more each month: <b id="p2v1"></b></label><input type="range" id="p2s1" min="0" max="10000" step="250" value="' + x.mo + '">' +
      '<label class="lbl">Invest a lump sum: <b id="p2v2"></b></label><input type="range" id="p2s2" min="0" max="500000" step="5000" value="' + x.lump + '">' +
      '<label class="lbl">…that pays a year: <b id="p2v3"></b></label><input type="range" id="p2s3" min="0" max="15" step="0.5" value="' + x.ly + '">' +
      '<label class="lbl">Rent and dividends go up: <b id="p2v4"></b></label><input type="range" id="p2s4" min="0" max="30" step="1" value="' + x.rent + '">' +
      '<label class="row" style="gap:8px;margin-top:8px;font-size:14px"><input type="checkbox" id="p2s5"' + (x.loans ? ' checked' : '') + '> My loans are paid off (their payments go to savings)</label></div>');
    var wiDraw = function () { var r = whatIf(D, n, x), o = c4.querySelector('#p2wr');
      c4.querySelector('#p2v1').textContent = A(x.mo); c4.querySelector('#p2v2').textContent = A(x.lump); c4.querySelector('#p2v3').textContent = x.ly + '%'; c4.querySelector('#p2v4').textContent = x.rent + '%';
      o.innerHTML = !r ? '<p class="sub">Set your Ultimate Goal number first (Future › My target).</p>' : '<div class="grid2"><div class="stat"><b>' + mAhead(r.a) + '</b><small>today\'s path to ' + A(r.T) + '</small></div><div class="stat"><b style="color:' + (r.b < r.a && r.b >= 0 ? '#3ce6d2' : '#ffd23f') + '">' + mAhead(r.b) + '</b><small>with your what-ifs</small></div></div>' + (gap(r.a, r.b) ? '<p style="text-align:center;font-weight:800;color:#3ce6d2;margin:6px 0">' + gap(r.a, r.b) + '</p>' : '') };
    [['p2s1', 'mo'], ['p2s2', 'lump'], ['p2s3', 'ly'], ['p2s4', 'rent']].forEach(function (s) { c4.querySelector('#' + s[0]).oninput = function () { x[s[1]] = +this.value; wiDraw() }; c4.querySelector('#' + s[0]).onchange = function () { k.save() } });
    c4.querySelector('#p2s5').onchange = function () { x.loans = this.checked ? 1 : 0; wiDraw(); k.save() }; wiDraw();

    // 5 · Educate yourself
    var LS = LES[lv], rd = LS.filter(function (z, i) { return P.les[lv + '.' + i] }).length;
    var c5 = k.card('<div class="p2" id="p2les"><div class="h2">📚 Educate yourself · ' + LV[lv][1] + '</div><p class="sub" style="margin-top:0">3 short lessons for this level, 2 minutes each. Reading all 3 is one of your level challenges and helps you reach your goals faster. ' + rd + ' of 3 read.</p>' +
      LS.map(function (l, i) { var on = !!P.les[lv + '.' + i]; return '<div class="ls' + (on ? ' on' : '') + '"><b>' + (on ? '✅ ' : (i === 2 ? '📖 ' : '💡 ')) + esc(l[0]) + '</b><p class="sub" style="margin:6px 0">' + esc(l[1]) + '</p><p style="margin:4px 0;font-size:13.5px">👉 <b>Do this:</b> ' + esc(l[2]) + '</p><p style="margin:4px 0;font-size:13px;color:#ffd23f">🔑 ' + esc(l[3]) + '</p>' + (on ? '' : '<button class="btn sm" data-les="' + i + '" style="margin-top:6px">✅ I read it · +10 XP</button>') + '<button class="btn ghost sm" data-say="' + i + '" style="margin:6px 0 0 6px">🔊 Listen</button></div>' }).join('') + '</div>');
    [].forEach.call(c5.querySelectorAll('[data-les]'), function (b) { b.onclick = function () { P.les[lv + '.' + b.getAttribute('data-les')] = td(); P.xp += 10; k.save(); k.go('path') } });
    [].forEach.call(c5.querySelectorAll('[data-say]'), function (b) { b.onclick = function () { try { var l = LS[+b.getAttribute('data-say')], u = new SpeechSynthesisUtterance(l[0] + '. ' + l[1] + ' Do this: ' + l[2]); var L2 = window.PLLANG && PLLANG.speech ? PLLANG.speech() : 'en-US'; if (L2) u.lang = L2; speechSynthesis.cancel(); speechSynthesis.speak(u) } catch (e) {} } });
    k.save();
  }
  window.PTH = { saveProof: function (D, amt, done, date) { proof({ kind: 'save', amt: amt, date: date }, null, D.pth = D.pth || {}, done) }, render: render, lessons: LES, score: function (D) { return score(N(D)) } };
})();
