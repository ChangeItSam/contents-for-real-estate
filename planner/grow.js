// Grow (Sam, 6 Dec 2026): the Planner as father, teacher and guru. Built one feature at a time, all reading the same data.
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function fmt(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  function td() { return new Date().toISOString().slice(0, 10) }
  function ym(d) { return (d || td()).slice(0, 7) }
  var CSS = '.gw-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0}.gw-parts div{border:1px solid rgba(243,220,151,.25);border-radius:12px;padding:8px;background:rgba(255,255,255,.04)}.gw-parts small{display:block;color:#9FB2CF;font:700 11.5px Montserrat,system-ui,sans-serif}.gw-parts b{display:block;color:#fff;font:900 15px Montserrat,system-ui,sans-serif}.gw-rule{border-left:3px solid #ffd23f;padding:6px 10px;margin:8px 0;color:#F3DC97;font:700 13px/1.45 Montserrat,system-ui,sans-serif;background:rgba(255,210,63,.06)}';
  function css() { if (!document.getElementById('gwcss')) { var s = document.createElement('style'); s.id = 'gwcss'; s.textContent = CSS; document.head.appendChild(s) } }

  // ---------- 1 · Money landed: split it now (commission received or payday) ----------
  var PARTS = [['prop', '🏠', 'Property'], ['oth', '📈', 'Shares, crypto, business'], ['sav', '🏦', 'Savings'], ['me', '🎓', 'Invest in me'], ['fam', '👨‍👩‍👧', 'Family'], ['liv', '🧾', 'Living costs']];
  var START = '2026-12-06';   // only money that lands from launch on asks to be split
  var DEF = { prop: 40, oth: 10, sav: 10, me: 10, fam: 10, liv: 20 };
  function split(D) { var f = D.port && D.port.set && D.port.set.fn && D.port.set.fn.sp; var o = {}; PARTS.forEach(function (p) { o[p[0]] = f && f[p[0]] != null ? +f[p[0]] : DEF[p[0]] }); return o }
  function income(D) { var S = (D.port && D.port.set) || {}, a = (+S.earned || 0) + (+S.otherin || 0); if (a) return a; return ((D.money && D.money.inc) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) }
  function queue(D) {
    var G = D.grow = D.grow || {}, done = G.split || {}, snz = G.snz || {}, q = [], today = td();
    ((D.plan && D.plan.deals) || []).forEach(function (x) { if (x.t === 'deal' && x.rcv && x.rcv >= START && !done['c_' + x.id]) q.push({ id: 'c_' + x.id, src: 'comm', amt: +x.rcvAmt || +x.comm || 0, label: 'Commission received · ' + (x.proj || x.dev || 'deal'), at: x.rcv }) });
    var pd = +G.payday || 0, inc = income(D), k = 'p_' + ym();
    if (pd && inc && +today.slice(8, 10) >= pd && !done[k]) q.push({ id: k, src: 'pay', amt: inc, label: 'Payday · ' + new Date().toLocaleString('en-US', { month: 'long' }), at: today });
    return q.filter(function (x) { return x.amt > 0 && snz[x.id] !== today });
  }
  function splitCard(D, k) {
    var q = queue(D); if (!q.length) return null; css();
    var x = q[0], sp = split(D), G = D.grow;
    var h = '<div class="h2">💸 Money landed: split it now</div><p class="sub">' + esc(x.label) + (q.length > 1 ? ' · +' + (q.length - 1) + ' more waiting' : '') + '</p>' +
      '<label class="lbl" for="gwamt">Amount that landed (AED)</label><input class="in" id="gwamt" type="number" value="' + Math.round(x.amt) + '">' +
      '<div class="gw-parts" id="gwparts"></div>' +
      '<div class="gw-rule">🧓 House rule: never spend money that hasn\'t landed. This one has, so give every dirham a job before you spend any of it.</div>' +
      '<button class="btn full" id="gwok">✅ Done, I\'ve split it</button><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" style="flex:1" id="gwlt">Later today</button><button class="btn ghost sm" style="flex:1" id="gwno">Not this one</button></div>' +
      '<p class="sub" style="font-size:12px;margin-top:6px">Your split is set in 🔮 Future › My wealth funnel. The savings part is added to your savings log in Money.</p>';
    var c = k.card(h); c.id = 'hsplit';
    var amt = c.querySelector('#gwamt'), parts = c.querySelector('#gwparts');
    var draw = function () { var a = Math.max(0, +amt.value || 0); parts.innerHTML = PARTS.map(function (p) { return '<div><small>' + p[1] + ' ' + p[2] + ' · ' + sp[p[0]] + '%</small><b>AED ' + fmt(a * sp[p[0]] / 100) + '</b></div>' }).join('') };
    amt.oninput = draw; draw();
    c.querySelector('#gwok').onclick = function () {
      var a = Math.max(0, +amt.value || 0); if (!a) return; var pr = {}; PARTS.forEach(function (p) { pr[p[0]] = Math.round(a * sp[p[0]] / 100) });
      G.split = G.split || {}; G.split[x.id] = td(); G.log = G.log || []; G.log.push({ id: x.id, src: x.src, amt: a, parts: pr, at: td() }); if (G.log.length > 120) G.log.splice(0, G.log.length - 120);
      if (pr.sav && D.money) { D.money.saved = D.money.saved || []; D.money.saved.push({ m: ym(), amt: pr.sav }) }
      k.save(); if (window.FX && FX.win) FX.win('Every dirham has a job 💸', 'AED ' + fmt(a) + ' split'); k.go('home');
    };
    c.querySelector('#gwlt').onclick = function () { G.snz = G.snz || {}; G.snz[x.id] = td(); k.save(); c.remove() };
    c.querySelector('#gwno').onclick = function () { G.split = G.split || {}; G.split[x.id] = 'skip'; k.save(); k.go('home') };
    return c;
  }
  // payday setting, on Money
  function paydayCard(D, k) {
    css(); var G = D.grow = D.grow || {}, inc = income(D), last = (G.log || []).slice(-3).reverse();
    var c = k.card('<div class="h2">💸 My payday split</div><p class="sub">On payday, Home asks you to split your income the moment it lands. Commissions ask too, as soon as you mark them received.</p>' +
      '<div class="grid2"><div><label class="lbl" for="gwpd">Payday (day of the month)</label><input class="in" id="gwpd" type="number" min="1" max="31" value="' + (G.payday || '') + '" placeholder="e.g. 28"></div><div><label class="lbl">Monthly income</label><div class="stat" style="padding:10px"><b>AED ' + fmt(inc) + '</b><small>from Money / Portfolio</small></div></div></div>' +
      (last.length ? '<div class="lbl" style="margin-top:10px">Last splits</div>' + last.map(function (l) { return '<div class="pt-row"><span>' + esc(l.at) + ' · ' + (l.src === 'comm' ? 'Commission' : 'Payday') + '</span><b>AED ' + fmt(l.amt) + '</b></div>' }).join('') : ''));
    c.id = 'gwpay';
    c.querySelector('#gwpd').onchange = function () { var v = Math.round(+this.value || 0); G.payday = v >= 1 && v <= 31 ? v : 0; k.save() };
    return c;
  }

  // ---------- 2 · Wealth Path School: a lesson, a 3-question quiz, homework and a certificate per level ----------
  var SCH = [
    { l: ['A dream becomes a goal when it has a number, a date and a written reason.', 'Pay yourself first: move your savings the day money lands, before you spend anything.', 'For one month, write down what you earn and spend. Knowing your numbers is the first win.'],
      q: [['What turns a dream into a goal?', ['A number, a date and writing it down', 'Thinking about it often', 'Telling your friends'], 0], ['"Pay yourself first" means…', ['Buy yourself something nice', 'Save before you spend', 'Pay all bills first'], 1], ['The best first step is…', ['Borrow to buy property now', 'Wait for a pay rise', 'Track what you earn and spend'], 2]],
      hw: ['Add your income and expenses', 'money'] },
    { l: ['Build an emergency fund of 3 to 6 months of expenses before you take big risks.', 'Pay off the debt with the highest interest first: it costs you the most.', 'Decide your first property clearly: budget, area and when you want the keys.'],
      q: [['A good emergency fund is…', ['One week of salary', '3 to 6 months of expenses', '5 years of salary'], 1], ['Which debt do you pay first?', ['The one with the highest interest', 'The newest one', 'The smallest bank'], 0], ['Deciding on a first property means…', ['Picking the nicest photo', 'Budget, area and handover date', 'Waiting for prices to fall'], 1]],
      hw: ['Add your debts and savings', 'port'] },
    { l: ['The cash you need is the deposit plus the 4% DLD fee.', 'Off-plan payment plans let you pay in instalments while the building goes up.', 'Make saving automatic: a transfer on payday into an account you don\'t touch.'],
      q: [['Cash needed to book usually means…', ['Deposit + 4% DLD fee', 'Only the deposit', 'The full price'], 0], ['A big plus of off-plan is…', ['No paperwork at all', 'Paying in instalments during construction', 'Guaranteed profit'], 1], ['The surest way to save is…', ['Save what is left at month end', 'An automatic transfer on payday', 'Keep cash at home'], 1]],
      hw: ['See your deposit countdown', 'future'] },
    { l: ['Keep up every instalment; if something goes wrong, talk to the developer early.', 'Rental yield = yearly rent ÷ price. Know it for every property you own.', 'Budget for service charges: a yearly cost per square foot.'],
      q: [['If you may miss an off-plan payment…', ['Ignore it', 'Talk to the developer early', 'Stop answering calls'], 1], ['Rental yield is…', ['Yearly rent ÷ price', 'Price ÷ rent', 'Monthly rent × 2'], 0], ['Service charges are…', ['A one-time fee', 'A yearly cost per square foot', 'Paid by the tenant only'], 1]],
      hw: ['Add your property to Portfolio', 'port'] },
    { l: ['Equity is what your property is worth minus what you still owe. It can fund the next one.', 'Keep a cash buffer before you buy again.', 'Put rent back to work: it is the seed of your next property.'],
      q: [['Equity is…', ['Your monthly rent', 'Value minus what you owe', 'The price you paid'], 1], ['Before a second property, keep…', ['A cash buffer', 'Zero savings', 'A new car loan'], 0], ['Rent is best used to…', ['Upgrade your lifestyle', 'Reinvest toward the next property', 'Pay for holidays'], 1]],
      hw: ['Open your wealth funnel', 'future'] },
    { l: ['Spread your properties across areas and unit types to lower risk.', 'Recycle: sell after strong growth and reinvest into better units.', 'Review every asset every 6 to 12 months: value, rent and plan.'],
      q: [['Diversifying means…', ['All units in one building', 'Different areas and unit types', 'Only villas'], 1], ['Recycling a property means…', ['Painting it', 'Selling after growth and reinvesting', 'Never selling'], 1], ['Review your assets…', ['Every 6 to 12 months', 'Every 10 years', 'Never'], 0]],
      hw: ['Plan each asset in the funnel', 'future'] },
    { l: ['You are free when passive income pays all your expenses.', 'A simple target: yearly expenses × 25.', 'Watch lifestyle creep: when income rises, keep expenses steady and invest the gap.'],
      q: [['Financial freedom means…', ['A big salary', 'Passive income covers your expenses', 'No more budgeting'], 1], ['The 25× rule uses…', ['Yearly expenses × 25', 'Monthly salary × 25', 'Your age × 25'], 0], ['Lifestyle creep is…', ['Spending rising with income', 'A type of loan', 'Saving more each year'], 0]],
      hw: ['See your retirement countdown', 'future'] },
    { l: ['Protect your family with a registered will and a plan for who looks after what.', 'Teach your children money early: give them their own small goal.', 'A legacy is wealth plus values, passed on with care.'],
      q: [['To protect your family in the UAE…', ['Make a registered will', 'Keep it all in cash', 'Tell one friend'], 0], ['A good way to teach kids money…', ['Never talk about it', 'Give them their own savings goal', 'Buy everything they want'], 1], ['A legacy is…', ['Only property', 'Wealth plus values passed on', 'A big house'], 1]],
      hw: ['Add your family in Future', 'future'] }];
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
  function school(D, k) {
    if (!window.WP) return null; css(); if (window.ONB && ONB.css) ONB.css();
    var lv = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0)), L = WP.levels[lv], S = SCH[lv], G = D.grow = D.grow || {}, sc = G.school = G.school || {}, me = sc[lv] || {};
    var qs = QS[lv] = QS[lv] || { i: -1, a: [] };
    var h = '<div class="h2">🎓 Wealth Path School · ' + esc(L.n) + '</div>';
    if (qs.i < 0) {
      h += '<p class="sub">Level ' + (lv + 1) + ' lesson · 1 minute</p>' + S.l.map(function (t, i) { return '<div class="ob-bts"><i>' + (i + 1) + '</i><div><b style="font-weight:700">' + esc(t) + '</b></div></div>' }).join('') +
        '<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sm" style="flex:1" id="gslis">🔊 Listen</button><button class="btn sm" style="flex:1" id="gsq">' + (me.pass ? '↺ Take the quiz again' : '📝 Take the 3-question quiz') + '</button></div>' +
        '<div class="ob-tip" style="margin-top:10px">📚 <b>Homework:</b> ' + esc(S.hw[0]) + ' <a href="#" id="gshw" style="color:#3ce6d2;font-weight:800">Do it now ›</a>' + (me.hw ? ' ✅' : '') + '</div>' +
        (me.pass ? '<div class="pt-row" style="margin-top:8px"><span>🏅 Certificate · passed ' + esc(me.pass) + ' (' + me.score + '/3)</span><b><a href="#" id="gscert" style="color:#ffd23f">Get it ›</a></b></div>' : '');
    } else if (qs.i < 3) {
      var Q = S.q[qs.i]; h += '<div class="ob-qn">Question ' + (qs.i + 1) + ' of 3</div><div class="ob-qq">' + esc(Q[0]) + '</div>' + Q[1].map(function (o, j) { return '<button class="ob-o" data-gq="' + j + '">' + esc(o) + '</button>' }).join('');
    } else {
      var n = qs.a.filter(function (a, i) { return a === S.q[i][2] }).length, ok = n >= 2;
      h += '<div class="ob-res"><div style="font-size:44px">' + (ok ? '🏅' : '📘') + '</div><div class="ob-lv">' + n + ' / 3</div><p class="sub">' + (ok ? 'Passed! Your certificate is ready.' : 'Almost. Read the lesson again and retry.') + '</p>' +
        S.q.map(function (Q, i) { return '<div class="pt-row"><span style="text-align:left">' + (qs.a[i] === Q[2] ? '✅' : '❌') + ' ' + esc(Q[0]) + '</span><b style="font-size:12px;color:#3ce6d2">' + esc(Q[1][Q[2]]) + '</b></div>' }).join('') +
        '<button class="btn full" id="gsdone" style="margin-top:10px">' + (ok ? '🏅 Get my certificate' : '↺ Back to the lesson') + '</button></div>';
    }
    var c = k.card(h); c.id = 'gschool';
    var lis = c.querySelector('#gslis'); if (lis) lis.onclick = function () { speak(S.l.join(' ')) };
    var q0 = c.querySelector('#gsq'); if (q0) q0.onclick = function () { QS[lv] = { i: 0, a: [] }; k.go('path') };
    [].forEach.call(c.querySelectorAll('[data-gq]'), function (b) { b.onclick = function () { qs.a.push(+b.getAttribute('data-gq')); qs.i++; if (qs.i === 3) { var n = qs.a.filter(function (a, i) { return a === S.q[i][2] }).length; if (n >= 2 && !me.pass) { sc[lv] = { pass: td(), score: n, hw: me.hw }; k.save(); if (window.FX && FX.win) FX.win('Lesson passed 🎓', L.n + ' · ' + n + '/3') } else if (n >= 2) { me.score = Math.max(me.score || 0, n); k.save() } } k.go('path') } });
    var hw = c.querySelector('#gshw'); if (hw) hw.onclick = function (e) { e.preventDefault(); sc[lv] = sc[lv] || {}; sc[lv].hw = td(); k.save(); k.go(S.hw[1]) };
    var show = function () { var cv = cert(k.name, L.n, new Date((sc[lv] && sc[lv].pass) || td()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })); cv.toBlob(function (bl) { var f = new File([bl], 'wealth-path-certificate.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'My Wealth Path certificate' }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = f.name; a.click() } }) };
    var dn = c.querySelector('#gsdone'); if (dn) dn.onclick = function () { var passed = sc[lv] && sc[lv].pass; QS[lv] = { i: -1, a: [] }; if (passed && qs.a.filter(function (a, i) { return a === S.q[i][2] }).length >= 2) show(); k.go('path') };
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
      spl: (G.log || []).filter(function (l) { return W.indexOf(l.at) >= 0 }).length, cal: ((D.cal || []).filter(function (e) { return W.indexOf(e.date) >= 0 && e.done }).length),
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

  window.GROW = { review: review, weekStats: weekStats, school: school, splitCard: splitCard, paydayCard: paydayCard, queue: queue };
})();
