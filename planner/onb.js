// Getting started (Sam, 6 Dec 2026): sign up with the minimum, then inside the app:
// 1) complete my profile (or upload a CV to prefill it), 2) write my first goal, 3) build my goal ladder,
// one rung at a time with a short lesson: this month → this year → 3 years → 5 years → 10 years.
(function () {
  function ADV() { return (window.PLCO && PLCO.short) || 'Sam' }   // the buyer's advisor: Sam, or the company that invited them
  var CSS = '.ob-st{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid rgba(243,220,151,.22);border-radius:14px;margin-top:8px;background:rgba(255,255,255,.03)}.ob-st.on{border-color:#ffd23f;box-shadow:0 0 0 1px rgba(255,210,63,.3)}.ob-st.ok{opacity:.65}.ob-n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 14px Montserrat,system-ui,sans-serif;background:#14213d;color:#ffd23f;border:1px solid rgba(243,220,151,.4)}.ob-st.ok .ob-n{background:#3ce6d2;color:#0b1222;border-color:#3ce6d2}.ob-st b{display:block;color:#fff;font:800 15px Montserrat,system-ui,sans-serif}.ob-st small{display:block;color:#9FB2CF;font:600 12.5px/1.4 Montserrat,system-ui,sans-serif}' +
    '.ob-bar{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0 2px}.ob-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#3ce6d2)}' +
    '.ob-cv{display:block;border:1.5px dashed rgba(60,230,210,.6);border-radius:14px;padding:12px;text-align:center;color:#3ce6d2;font:800 14px Montserrat,system-ui,sans-serif;cursor:pointer;margin:10px 0}.ob-cv input{display:none}' +
    '.ob-lad{position:relative;margin-top:8px}.ob-r{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-left:3px solid rgba(243,220,151,.25);margin-left:10px}.ob-r.ok{border-left-color:#3ce6d2}.ob-r.on{border-left-color:#ffd23f;background:rgba(255,210,63,.06);border-radius:0 12px 12px 0}.ob-r i{font-style:normal;font-size:20px;flex:none}.ob-r b{display:block;color:#F3DC97;font:800 12px Montserrat,system-ui,sans-serif;letter-spacing:.05em}.ob-r span{display:block;color:#fff;font:700 14.5px/1.35 Montserrat,system-ui,sans-serif}.ob-r em{display:block;font-style:normal;color:#9FB2CF;font:600 12px/1.4 Montserrat,system-ui,sans-serif}' +
    '.ob-tip{border:1px solid rgba(60,230,210,.35);border-radius:14px;padding:10px 12px;margin:8px 0;background:rgba(60,230,210,.06);color:#d8f7f2;font:600 13px/1.5 Montserrat,system-ui,sans-serif}.ob-tip b{color:#3ce6d2}';
  CSS += '.ob-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.ob-ch button{border:1px solid rgba(243,220,151,.35);background:rgba(255,255,255,.05);color:#fff;font:700 13px Montserrat,system-ui,sans-serif;border-radius:20px;padding:8px 12px;cursor:pointer}.ob-ch button.on{background:#ffd23f;color:#0b1222;border-color:#ffd23f}';
  CSS += '.ob-q,.ob-res{margin-top:12px}.ob-qn{color:#F3DC97;font:800 12px Montserrat,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}.ob-qq{color:#fff;font:900 20px/1.3 Montserrat,system-ui,sans-serif;margin:10px 0}.ob-o{display:block;width:100%;text-align:left;margin-top:8px;padding:13px 14px;border-radius:14px;border:1px solid rgba(243,220,151,.3);background:rgba(255,255,255,.05);color:#fff;font:700 15px Montserrat,system-ui,sans-serif;cursor:pointer;transition:transform .15s}.ob-o:hover,.ob-o.on{border-color:#ffd23f;background:rgba(255,210,63,.12);transform:translateX(3px)}.ob-res{text-align:center}.ob-lv{font:900 28px Montserrat,system-ui,sans-serif;color:#ffd23f;text-shadow:0 0 18px rgba(255,210,63,.5);margin:4px 0}' +
    '.ob-wel{position:fixed;inset:0;z-index:90;background:rgba(5,10,22,.78);display:flex;align-items:center;justify-content:center;padding:18px}.ob-wel>div{max-width:440px;width:100%;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:#0d1a31;border:1px solid rgba(243,220,151,.5);border-radius:22px;padding:22px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5)}.ob-wel h2{color:#fff;font:900 22px Montserrat,system-ui,sans-serif;margin:8px 0}.ob-wel ol{text-align:left;color:#cfe0f5;font:700 14px/1.9 Montserrat,system-ui,sans-serif;margin:10px 0 14px 20px;padding:0}';
  // Brian Tracy's 7-step goal formula, in our own words, each step tied to where the Planner does it (Sam, 6 Dec 2026)
  var BT = [['🎯', 'Decide exactly what you want', 'One clear goal, with a number.'], ['✍️', 'Write it down', 'A written goal becomes a plan. Your goal ladder is where you write it.'], ['⏰', 'Set a deadline', 'And smaller deadlines on the way: this month, this year, 3, 5 and 10 years.'],
    ['📋', 'List everything you need to do', 'Every task, skill and person it takes.'], ['🗂️', 'Organise the list into a plan', 'What comes first, what matters most. Put it in 📅 Calendar and 🗺️ your goal flowchart.'],
    ['🚀', 'Take action right away', 'Do the first step today, even a small one.'], ['🔁', 'Do something every day', 'Your ☀️ routine, daily tasks and end-of-day report keep you moving.']];
  var BTV = 'https://youtube.com/shorts/BSXfUdhIxLU';
  // the video plays inside the Planner, in a pop-up with ✕ (Sam, 6 Dec 2026)
  var BTE = 'https://www.youtube-nocookie.com/embed/BSXfUdhIxLU?autoplay=1&playsinline=1&rel=0';
  function playVid() {
    css(); var w = document.createElement('div'); w.className = 'ob-vid';
    w.innerHTML = '<div><button class="ob-vx" aria-label="Close video">✕</button><iframe src="' + BTE + '" title="Brian Tracy: 7 steps to achieve any goal" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    var close = function () { w.remove(); document.removeEventListener('keydown', key) }, key = function (e) { if (e.key === 'Escape') close() };
    w.querySelector('.ob-vx').onclick = close; w.onclick = function (e) { if (e.target === w) close() }; document.addEventListener('keydown', key);
    document.body.appendChild(w);
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-btv]'); if (!a) return; e.preventDefault(); playVid() });
  CSS += '.ob-vid{position:fixed;inset:0;z-index:100;background:rgba(3,7,16,.9);display:flex;align-items:center;justify-content:center;padding:16px}.ob-vid>div{position:relative;height:min(82vh,720px);aspect-ratio:9/16;max-width:92vw;background:#000;border-radius:16px;overflow:visible;box-shadow:0 20px 60px rgba(0,0,0,.6)}.ob-vid iframe{width:100%;height:100%;border:0;border-radius:16px}.ob-vx{position:absolute;top:-14px;right:-14px;width:38px;height:38px;border-radius:50%;border:2px solid #ffd23f;background:#0b1222;color:#ffd23f;font:900 18px/1 system-ui;cursor:pointer;z-index:2}';
  function btHTML(open) { return '<details class="ob-bt"' + (open ? ' open' : '') + '><summary>🏆 Brian Tracy\'s 7-step goal formula</summary><p class="sub" style="margin:6px 0">The goal-setting method from the success coach Brian Tracy. Your Planner is built around it:</p>' + BT.map(function (x, i) { return '<div class="ob-bts"><i>' + x[0] + '</i><div><b>' + (i + 1) + '. ' + x[1] + '</b><small>' + x[2] + '</small></div></div>' }).join('') + '<a class="btn ghost full" data-btv="1" href="' + BTV + '" style="margin-top:8px">▶ Watch Brian Tracy explain it</a></details>' }
  function whyHTML() { return '<details class="ob-bt"><summary>💛 Why I built this app · a note from Sam</summary><div class="sub" style="margin-top:8px;line-height:1.6">Years ago a great man told me: <i>make sure the cash in your account equals the mobile number you own.</i> I wrote it down, put a date on it, and started to plan.<br><br>I have helped 200+ clients buy property in Dubai, and I see the same thing every day: people work hard, earn well, and still have no plan for their money. No goal, no number, no date.<br><br>So I built the tool I use myself every night: write your goal, split every payment the moment it lands, log what you do each day, and watch your countdown get closer. It\'s free, and it\'s yours.<br><br>— Sam Surya Tamang</div></details>' }
  CSS += '.ob-bt{margin-top:10px;border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:8px 12px;background:rgba(255,255,255,.03)}.ob-bt summary{cursor:pointer;color:#F3DC97;font:800 14px Montserrat,system-ui,sans-serif;padding:4px 0}.ob-bts{display:flex;gap:10px;align-items:flex-start;margin-top:8px}.ob-bts i{font-style:normal;font-size:20px;flex:none}.ob-bts b{display:block;color:#fff;font:800 13.5px Montserrat,system-ui,sans-serif}.ob-bts small{display:block;color:#9FB2CF;font:600 12px/1.4 Montserrat,system-ui,sans-serif}';
  var RUNGS = [
    ['m', '📅', 'This month', 'One small win you control, by the end of this month.', 'Make it a number and a date. Small is fine: small wins build the habit.', ['Save AED 2,000 this month', 'Make 100 calls and book 5 meetings', 'Clear my smallest credit card']],
    ['y', '🗓️', 'This year', 'What must be true by 31 December?', 'Your monthly goal × 12, plus one stretch. This is the goal your daily steps serve.', ['AED 30,000 saved for a property deposit', 'Close 12 deals, AED 300,000 commission', 'Pay off my car loan']],
    ['3', '🚀', 'In 3 years', 'A big step that changes your life.', 'Pick a milestone you can see: a property, a business, a debt-free life. The Planner turns it into a date.', ['Own my first off-plan apartment', 'AED 250,000 invested and growing', 'Start my own agency or side business']],
    ['5', '🏘️', 'In 5 years', 'Your money starts working for you.', 'Think income, not only savings: rent, dividends, a business that pays you.', ['2 properties, rent pays half my expenses', 'Net worth AED 2 million', 'Kids’ school fees covered by passive income']],
    ['10', '🏁', 'In 10 years', 'Your freedom picture: your number.', 'Recurring income pays all your family’s expenses, and your net worth reaches your number. Put it in 🏁 My number and watch the countdown.', ['Passive income pays all family expenses', 'My number: AED 10 million', 'Retire my parents and travel twice a year']]];
  var WQ = [
    { k: 'lv', q: 'Where are you today?', o: [[0, '💭 I have a dream, but no plan or savings yet'], [1, '🎯 I save a little, but I haven\'t really decided'], [2, '💰 I\'m saving seriously for my first property'], [3, '🏠 I own 1 property (or I\'m paying for it)'], [4, '🏗️ I own 2 properties'], [5, '📈 I own 3 to 5 properties'], [6, '🌴 My rent covers a big part of my living costs'], [7, '👑 I\'m financially free and thinking of my family\'s future']] },
    { k: 'goal', q: 'What\'s your goal?', o: [['Own my first home', '🏡 Own my first home'], ['Own my first investment property', '🔑 Own my first investment property'], ['Build a portfolio of several properties', '🏢 Build a portfolio of several properties'], ['Rent that covers my living costs', '🌴 Rent that covers my living costs'], ['Secure my family\'s future', '👑 Secure my family\'s future']] },
    { k: 'yrs', q: 'By when do you want to reach it?', o: [[1, 'Within 1 year'], [3, 'In 3 years'], [5, 'In 5 years'], [10, 'In 10 years or more']] },
    { k: 'mo', q: 'How much can you put towards it each month?', o: [[1500, 'Under AED 3,000'], [5000, 'AED 3,000 to 7,000'], [11000, 'AED 7,000 to 15,000'], [22000, 'AED 15,000 to 30,000'], [40000, 'More than AED 30,000']] },
    { k: 'pg', q: 'How far along are you on your next step?', o: [[1, 'Just starting'], [2, 'Some progress'], [3, 'About halfway'], [4, 'Nearly there'], [5, 'Done, ready for the next level']] }];
  var TA = null, TI = 0, RT = false, EP = false;
  function testDone(D) { if (D.wt) return true; try { if (localStorage.getItem('wt_res')) return true } catch (e) {} if (D.goal && +D.goal.lv > 0) return true; var P = D.path || {}; return Object.keys(P).some(function (k) { return (P[k].stage || 1) > 1 || Object.keys(P[k].ans || {}).length || P[k].complete }) }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function css() { if (!document.getElementById('obcss')) { var s = document.createElement('style'); s.id = 'obcss'; s.textContent = CSS; document.head.appendChild(s);
      // light themes: the GOAL 1, 2, 3 badge on the goal pictures as a solid navy pill with gold letters, kept out of the light-theme colour flip (Sam, 13 Dec 2026)
      var s2 = document.createElement('style'); s2.setAttribute('data-nolt', ''); s2.textContent = 'html.lt .gbox .gbn{white-space:nowrap!important;background:#0B1F3A!important;color:#F3DC97!important;-webkit-text-fill-color:#F3DC97!important;border:1.5px solid #C49C47!important;text-shadow:none!important;box-shadow:0 2px 8px rgba(11,31,58,.35)}html.lt .gcard .gnum{background:#0B1F3A!important;color:#F3DC97!important}'; document.head.appendChild(s2) } }
  function prof(D) { return D.prof = D.prof || {} }
  // two goal ladders: personal and professional. D.ladder is the first one (its type in D.ladT), D.ladder2 the other.
  var LT = null;
  function ltype(D) { if (!D.ladT) { var py = prof(D).pay; D.ladT = (D.goal && D.goal.type) || (/manager|director|ceo|founder|head of|executive|owner|lawyer|doctor|engineer|accountant|banker|consultant|real estate|broker|realtor|marketing|hr\b|it \/ software/i.test(prof(D).role || '') || py === 'comm' || py === 'both' || py === 'biz' ? 'pro' : 'per') } return D.ladT }
  function ltab(D) { return LT || ltype(D) }
  // Each ladder is stored under its own name, Personal or Professional (Sam, 8 Dec 2026): before, the two were stored as "first" and "other",
  // so a change of main goal or profession could flip which one showed as Personal. D.ladder / D.ladder2 stay as copies for older readers.
  function LS(D) {
    if (!D.lads || typeof D.lads !== 'object') { var t = ltype(D), a = D.ladder || {}, b = D.ladder2 || {}; D.lads = { per: t === 'per' ? a : b, pro: t === 'per' ? b : a } }
    D.lads.per = D.lads.per || {}; D.lads.pro = D.lads.pro || {}; var mt = ltype(D); D.ladder = D.lads[mt]; D.ladder2 = D.lads[mt === 'per' ? 'pro' : 'per']; return D.lads
  }
  function lad(D) { return LS(D)[ltab(D)] }
  var LEX = { per: [['Save AED 1,000 this month', 'Walk 30 minutes, 5 days a week', 'Read one book'], ['AED 30,000 saved for a deposit', 'Pay off my car loan', 'A family trip home'], ['Own my first apartment', 'Debt-free', 'Kids in a good school'], ['2 properties, rent pays half my expenses', 'Net worth AED 2 million', 'Buy a home for my parents'], ['Passive income pays all family expenses', 'My number: AED 10 million', 'Retire my parents']],
    pro: [['Make 100 calls and book 5 meetings', 'Close 1 deal', 'Finish one course'], ['Close 12 deals, AED 300,000 commission', 'Get promoted to team leader', 'Earn AED 20,000 a month'], ['Start my own agency or business', 'Become head of sales', 'Top 10 in my company'], ['A team of 10 working with me', 'My business earns AED 1 million a year', 'Known as the expert in my field'], ['My business runs without me', 'A company worth AED 10 million', 'Mentor 100 people']] };
  function profDone(D) { var p = prof(D); return !!p.role || !!p.skip }
  function goalDone(D) { return !!(D.goal && String(D.goal.text || '').trim().length >= 4) }
  function ladN(D) { LS(D); var cnt = function (l) { var tp = l === D.lads.pro ? 'pro' : 'per'; return RUNGS.filter(function (r) { return rungFilled(D, tp, r[0]) }).length }; var n = Math.max(cnt(D.ladder), cnt(D.ladder2)); if (n >= 5) D.ladDone = 1; return n }
  function DRD(D) { return !!(D.port && D.port.set && D.port.set.dream) }
  function stepNow(D) { return !testDone(D) ? 0 : !profDone(D) ? 1 : !goalDone(D) ? 2 : ladN(D) < 5 && !D.ladDone ? 3 : 4 }

  // ---------- CV reading: in the browser only, nothing is uploaded ----------
  function loadJS(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s) }) }
  function cvText(file) {
    var n = (file.name || '').toLowerCase();
    if (/\.pdf$/.test(n)) return loadJS('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js').then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      return file.arrayBuffer().then(function (b) { return pdfjsLib.getDocument({ data: b }).promise }).then(function (pdf) {
        var all = [], go = function (i) { if (i > Math.min(pdf.numPages, 4)) return all.join('\n'); return pdf.getPage(i).then(function (pg) { return pg.getTextContent() }).then(function (tc) { var line = '', ly = null; tc.items.forEach(function (it) { var y = Math.round(it.transform[5]); if (ly !== null && Math.abs(y - ly) > 2) { all.push(line); line = '' } line += (line && !/\s$/.test(line) ? ' ' : '') + it.str; ly = y }); all.push(line); return go(i + 1) }) };
        return go(1);
      });
    });
    if (/\.docx$/.test(n)) return loadJS('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js').then(function () { return file.arrayBuffer().then(function (b) { return mammoth.extractRawText({ arrayBuffer: b }) }).then(function (r) { return r.value }) });
    return file.text();
  }
  var CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Al Ain', 'Riyadh', 'Jeddah', 'Doha', 'Muscat', 'Kuwait', 'Manama', 'Kathmandu', 'Pokhara', 'Mumbai', 'Delhi', 'Bangalore', 'Karachi', 'Lahore', 'Dhaka', 'Manila', 'London', 'Cairo'];
  var IND = [['Real estate', /real estate|property|broker|brokerage|leasing|realtor/i], ['Sales', /\bsales\b|business development|account manager/i], ['Banking & finance', /bank|finance|accountant|audit|investment/i], ['Hospitality', /hotel|hospitality|restaurant|f&b|chef/i], ['Construction & engineering', /engineer|construction|site|mep|civil/i], ['IT & tech', /software|developer|it support|data|tech/i], ['Healthcare', /nurse|doctor|clinic|hospital|pharma/i], ['Retail', /retail|store|cashier|merchandis/i], ['Aviation & travel', /airline|aviation|cabin crew|travel/i], ['Education', /teacher|school|tutor|lecturer/i], ['Logistics', /logistic|warehouse|driver|supply chain/i]];
  var JOBG = [
    ['Sales & business', ['Real estate agent / broker', 'CEO / founder', 'Head of Sales', 'Sales Manager', 'Sales executive', 'Business owner', 'Shop owner / shopkeeper', 'Freelancer', 'Content creator / influencer']],
    ['Office & professional', ['Manager', 'Accountant', 'Banker', 'Admin / office', 'Receptionist', 'HR', 'Marketing', 'IT / software', 'Engineer', 'Lawyer', 'Government employee']],
    ['Health & care', ['Doctor', 'Nurse', 'Pharmacist', 'Lab technician', 'Caregiver / nanny', 'Fitness trainer']],
    ['Hotel, food & hospitality', ['Waiter / waitress', 'Chef / cook', 'Barista', 'Baker', 'Hotel & hospitality', 'Housekeeping', 'Cabin crew / airline']],
    ['Skilled trades', ['Blacksmith / welder', 'Electrician', 'Plumber', 'Carpenter', 'Mason', 'Painter', 'AC technician', 'Mechanic', 'Construction / technician', 'Construction worker']],
    ['Transport & delivery', ['Driver', 'Taxi driver', 'Delivery rider', 'Truck / bus driver']],
    ['Services', ['Security', 'Cleaner', 'Gardener', 'Domestic worker', 'Retail / shop staff', 'Photographer', 'Teacher', 'Tutor']],
    ['Farming', ['Farmer']],
    ['Other', ['Student', 'Housewife / homemaker', 'Retired', 'Looking for work', 'Other']]];
  var JOBS = [].concat.apply([], JOBG.map(function (g) { return g[1] }));
  // other words people type for a job → the profession in the list
  var JSYN = { ceo: 'CEO / founder', founder: 'CEO / founder', 'co-founder': 'CEO / founder', director: 'CEO / founder', 'managing director': 'CEO / founder', chairman: 'CEO / founder', 'head of sales': 'Head of Sales', 'sales head': 'Head of Sales', 'sales director': 'Head of Sales', 'sales manager': 'Sales Manager', 'team leader': 'Sales Manager', 'manager': 'Manager', welder: 'Blacksmith / welder', welding: 'Blacksmith / welder', fabricator: 'Blacksmith / welder', smith: 'Blacksmith / welder',
    maid: 'Domestic worker', housemaid: 'Domestic worker', helper: 'Domestic worker', nanny: 'Caregiver / nanny', babysitter: 'Caregiver / nanny', guard: 'Security', watchman: 'Security', cook: 'Chef / cook', kitchen: 'Chef / cook', server: 'Waiter / waitress', steward: 'Waiter / waitress',
    labour: 'Construction worker', labor: 'Construction worker', labourer: 'Construction worker', helper2: '', mistri: 'Mason', builder: 'Mason', tiles: 'Mason', fitter: 'Mechanic', 'ac ': 'AC technician', hvac: 'AC technician', rider: 'Delivery rider', talabat: 'Delivery rider', careem: 'Taxi driver', uber: 'Taxi driver',
    cashier: 'Retail / shop staff', salesman: 'Sales executive', salesgirl: 'Retail / shop staff', 'office boy': 'Admin / office', 'tea boy': 'Admin / office', secretary: 'Admin / office', coder: 'IT / software', programmer: 'IT / software', gym: 'Fitness trainer', trainer: 'Fitness trainer',
    agent: 'Real estate agent / broker', realtor: 'Real estate agent / broker', property: 'Real estate agent / broker', youtuber: 'Content creator / influencer', tiktok: 'Content creator / influencer', housewife: 'Housewife / homemaker', jobless: 'Looking for work', unemployed: 'Looking for work' };
  function jobFind(q) {
    q = String(q || '').toLowerCase().trim(); if (!q) return []; var L = (window.PLLANG && PLLANG.get()) || 'en', DX = (window.PL_DICT && PL_DICT[L]) || {}, out = [];
    JOBS.forEach(function (j) { var t = (j + ' ' + (DX[j] || '')).toLowerCase(); if (t.indexOf(q) >= 0) out.push(j) });
    Object.keys(JSYN).forEach(function (k) { if (JSYN[k] && (k.indexOf(q) === 0 || q.indexOf(k.trim()) >= 0) && out.indexOf(JSYN[k]) < 0) out.push(JSYN[k]) });
    return out.filter(function (j) { return j !== 'Other' }).slice(0, 6);
  }
  var EXP = [['0', 'Under 1 year'], ['2', '1–3 years'], ['4', '3–5 years'], ['7', '5–10 years'], ['12', '10+ years']];
  function jobOf(role) { if (!role) return ''; if (JOBS.indexOf(role) >= 0) return role; var r = role.toLowerCase(), m = { 'Real estate agent / broker': /real estate|property|broker|realtor|leasing/, 'Sales executive': /sales|business development/, 'Accountant': /account|audit/, 'Banker': /bank|relationship manager/, 'Engineer': /engineer/, 'IT / software': /software|developer|\\bit\\b|data/, 'Nurse': /nurse/, 'Doctor': /doctor|physician/, 'Teacher': /teacher|lecturer|tutor/, 'Manager': /manager|director|head/, 'Driver': /driver/, 'Marketing': /marketing/, 'HR': /\bhr\b|human resource|recruit/, 'Admin / office': /admin|assistant|secretary|receptionist/ }; for (var j in m) if (m[j].test(r)) return j; return JOBS.indexOf(role) >= 0 ? role : 'Other' }
  function expBand(n) { if (n == null || n === '') return ''; n = +n; return n < 1 ? '0' : n < 3 ? '2' : n < 5 ? '4' : n < 10 ? '7' : '12' }
  function cvParse(t) {
    var L = String(t || '').split(/\r?\n/).map(function (s) { return s.replace(/\s+/g, ' ').trim() }).filter(Boolean), o = {};
    var em = t.match(/[\w.+-]+@[\w-]+\.[\w.-]+/); if (em) o.email = em[0];
    var ph = t.match(/(\+?\d[\d\s-]{8,15}\d)/); if (ph) o.phone = ph[1].replace(/\s+/g, ' ');
    for (var i = 0; i < Math.min(5, L.length); i++) { if (/^[A-Za-z][A-Za-z .'-]{3,40}$/.test(L[i]) && L[i].split(' ').length <= 4 && !/curriculum|resume|vitae|profile/i.test(L[i])) { o.name = L[i]; break } }
    var ex = -1; L.forEach(function (s, k) { if (ex < 0 && /^(work |professional |employment )?(experience|history)\b/i.test(s)) ex = k });
    var pick = function (s) { var m = s.match(/^(.{2,60}?)\s+(?:at|@|-|–|—|\||,)\s+(.{2,60})$/); return m ? { role: m[1].trim(), work: m[2].replace(/\s*\(?\b(19|20)\d{2}\b.*$/, '').trim() } : null };
    if (ex >= 0) for (var j = ex + 1; j < Math.min(L.length, ex + 8); j++) { var r = pick(L[j]); if (r && !/\d{4}/.test(r.role)) { o.role = r.role; o.work = r.work; break } if (!o.role && /manager|agent|consultant|engineer|officer|executive|specialist|assistant|director|advisor|analyst|developer|nurse|teacher|supervisor|sales/i.test(L[j]) && L[j].length < 60) o.role = L[j] }
    var ys = (t.match(/\b(19[89]\d|20[0-3]\d)\b/g) || []).map(Number).filter(function (y) { return y <= new Date().getFullYear() }); if (ys.length > 1) o.exp = Math.max(0, new Date().getFullYear() - Math.min.apply(null, ys));
    CITIES.some(function (c) { if (new RegExp('\\b' + c + '\\b', 'i').test(t)) { o.city = c; return true } });
    IND.some(function (x) { if (x[1].test(t)) { o.ind = x[0]; return true } });
    return o;
  }

  // ---------- the Getting started card ----------
  function card(D, k) {
    css(); var st = RT ? 0 : EP ? 1 : stepNow(D), p = prof(D), l = lad(D), n = ladN(D), pct = Math.round(((testDone(D) ? 1 : 0) + (profDone(D) ? 1 : 0) + (goalDone(D) ? 1 : 0) + n / 5) / 4 * 100);
    if (st === 4 && !RT && !EP) return ladderCard(D, k, true);
    var first = String((k.S && k.S.name) || '').split(' ')[0];
    var dn = [testDone(D), profDone(D), goalDone(D), false], row = function (i, h, sub) { var ok = i !== st && (i < st || dn[i]); return '<div class="ob-st' + (ok ? ' ok' : i === st ? ' on' : '') + '"><span class="ob-n">' + (ok ? '✓' : i) + '</span><div><b>' + h + '</b><small>' + sub + '</small></div></div>' };
    var h = '<div class="h2">🧭 Getting started' + (first ? ', ' + esc(first) : '') + '</div><p class="sub">Four short steps, about 5 minutes. They put you on your wheel and make every number in your Planner about you.</p><div class="ob-bar"><i style="width:' + pct + '%"></i></div><div class="sub">' + pct + '% done</div>' +
      (DRD(D) || !window.PLDREAMGO ? row(0, 'Find where I stand', '5 quick taps: your level on the Wealth Path wheel and your stage.') : row(0, 'Let\'s get real', 'Your real numbers and the life you want: it places you on your wheel and sets your goals.')).replace('<span class="ob-n">0</span>', '<span class="ob-n">★</span>') +
      row(1, 'Complete my profile', 'Where you work and what you do, so tips and examples fit you.') +
      row(2, 'Write my first goal', 'One sentence: what you want, and by when.') +
      row(3, 'Build my goal ladder', 'This month → this year → 3 years → 5 years → 10 years' + (n ? ' · ' + n + ' of 5' : ''));
    if (RT) { var Lv0 = window.WP ? WP.levels : null, SN0 = window.WP ? WP.stages : [], ol = Math.max(0, Math.min(7, +(D.goal && D.goal.lv) || 0)), ok = Lv0 && Lv0[ol] ? Lv0[ol].k : null, os = ok && D.path && D.path[ok] ? (D.path[ok].complete ? 5 : D.path[ok].stage || 1) : 1;
      h = '<div class="h2">🔄 ReTest: see where you stand now</div><p class="sub">Things change once you start working the system. Answer the 5 questions again with where you are today, and your level and stage will be updated. Your steps, notes and numbers stay as they are.</p>' + (Lv0 && Lv0[ol] ? '<div class="sub" style="margin-top:6px">Last result: <b>' + Lv0[ol].ic + ' ' + esc(Lv0[ol].n) + '</b> · Level ' + (ol + 1) + ' of 8 · Stage ' + os + ' of 5' + (SN0[os - 1] ? ' · ' + esc(SN0[os - 1]) : '') + (D.wt && D.wt.at ? ' (' + esc(D.wt.at) + ')' : '') + '</div>' : '') }
    if (st === 0 && !RT && !DRD(D) && window.PLDREAMGO) {   // one way in: Let's get real, not a second quiz (Sam, 11 Dec 2026)
      var dft = D.port && D.port.set && D.port.set.dreamDraft;
      h += '<div class="ob-q" style="text-align:center"><p class="sub" style="margin:4px 0 10px">Easy questions, saved as you go. About 5 minutes.</p><button class="btn full" id="obdr">' + (dft ? '▶️ Continue Let\'s get real' : '📍 Start Let\'s get real') + '</button></div>';
      var c0 = k.card(h); c0.id = 'honb'; c0.className += ' full'; var b0 = c0.querySelector('#obdr'); if (b0) b0.onclick = function () { window.PLDREAMGO() }; return c0;
    }
    if (st === 0) {
      var A = TA = TA || {}, done = TI >= WQ.length, Lv = window.WP ? WP.levels : null, SN = window.WP ? WP.stages : [];
      if (!done) { var x = WQ[TI]; h += '<div class="ob-q"><div class="ob-qn">Question ' + (TI + 1) + ' of ' + WQ.length + '</div><div class="ob-bar"><i style="width:' + (TI / WQ.length * 100) + '%"></i></div><div class="ob-qq">' + x.q + '</div>' + x.o.map(function (o) { return '<button class="ob-o' + (A[x.k] === o[0] ? ' on' : '') + '" data-wq="' + esc(o[0]) + '">' + esc(o[1]) + '</button>' }).join('') + (TI ? '<a href="#" id="obqb" class="sub" style="display:inline-block;margin-top:8px">← Back</a>' : '') + '</div>' }
      else { var lv = Lv && Lv[A.lv], s0 = Math.min(5, Math.max(1, A.pg || 1)); h += '<div class="ob-res"><div style="font-size:44px">' + (lv ? lv.ic : '🧭') + '</div><div class="ob-qn">You are here</div><div class="ob-lv">' + esc(lv ? lv.n : '') + '</div><div class="ob-qn" style="color:#3ce6d2">Level ' + (A.lv + 1) + ' of 8 · Stage ' + s0 + ' of 5' + (SN[s0 - 1] ? ' · ' + esc(SN[s0 - 1]) : '') + '</div>' + (lv && lv.goal ? '<p class="sub" style="margin-top:8px"><b>Your level goal:</b> ' + esc(lv.goal) + '</p>' : '') + '<p class="sub">Your goal: <b>' + esc(A.goal) + '</b> by ' + (new Date().getFullYear() + (+A.yrs || 3)) + '</p><button class="btn full" id="obts">' + (RT ? 'Update my level and stage →' : 'Put me on my wheel →') + '</button><a href="#" id="obtr" class="sub" style="display:inline-block;margin-top:8px">↺ Answer again</a></div>' }
      if (RT) h += '<div style="text-align:center;margin-top:10px"><a href="#" id="obrx" class="sub" style="color:#9FB2CF">✕ Cancel ReTest, keep my current level</a></div>';
    }
    else     if (st === 1) h += '<div style="margin-top:12px"><label class="ob-cv">📄 Upload my CV to fill this in (optional)<br><small style="color:#9FB2CF;font:600 12px Montserrat,system-ui,sans-serif">It only helps fill in the boxes below. PDF, Word or text, read on your phone and never uploaded.</small><input type="file" id="obcv" accept=".pdf,.docx,.txt"></label><div class="sub" id="obcvm" style="text-align:center"></div><p class="sub" style="margin:4px 0 0">No CV? Just fill in the details yourself. They help your Planner guide you to your 🏁 ultimate goal.</p>' +
      '<label class="lbl" for="obw">Where I work (company, optional)</label><input class="in" id="obw" autocomplete="off" name="pl-work-x" value="' + esc(p.work || '') + '" placeholder="e.g. Emaar, my own business">' +
      '<label class="lbl" for="objs">My profession</label><input class="in" id="objs" autocomplete="off" placeholder="Type your job, e.g. realtor, CEO, head of sales, manager" value="' + esc(p.role || '') + '"><div class="ob-ch" id="objl" style="margin:6px 0"></div><div class="sub" style="font-size:12px;margin:2px 0 4px">or pick from the full list:</div><select class="sel" id="obj"><option value="">Tap to choose…</option>' + JOBG.map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (x) { return '<option value="' + x + '"' + (jobOf(p.role) === x ? ' selected' : '') + '>' + x + '</option>' }).join('') + '</optgroup>' }).join('') + '</select>' +
      '<input class="in" id="obr" autocomplete="off" value="' + esc(p.role && jobOf(p.role) === 'Other' ? p.role : '') + '" placeholder="Type your job title" style="margin-top:6px;' + (jobOf(p.role) === 'Other' ? '' : 'display:none') + '">' +
      '<div class="grid2" style="grid-template-columns:1fr"><div><label class="lbl" for="obi">Industry</label><select class="sel" id="obi"><option value="">Choose…</option>' + IND.map(function (x) { return x[0] }).concat(['Skilled trades', 'Services', 'Farming', 'Government', 'Self-employed', 'Student', 'Other']).map(function (x) { return '<option value="' + x + '"' + (p.ind === x ? ' selected' : '') + '>' + x + '</option>' }).join('') + '</select></div></div>' +
      '<label class="lbl">Experience</label><div class="ob-ch" id="obx">' + EXP.map(function (x) { return '<button type="button" data-ex="' + x[0] + '"' + (expBand(p.exp) === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>' }).join('') + '</div>' +
      '<div class="grid2"><div><label class="lbl" for="obc">City I live in</label><input class="in" id="obc" autocomplete="off" value="' + esc(p.city || '') + '" placeholder="e.g. Dubai"></div><div><label class="lbl" for="obh">Home country</label><input class="in" id="obh" autocomplete="off" value="' + esc(p.home || '') + '" placeholder="e.g. Nepal"></div></div>' +
      '<label class="lbl" for="obp">How I get paid</label><select class="sel" id="obp">' + [['salary', 'Monthly salary'], ['comm', 'Commission (agent, sales)'], ['both', 'Salary + commission'], ['biz', 'My own business'], ['none', 'Not earning right now']].map(function (x) { return '<option value="' + x[0] + '"' + (p.pay === x[0] ? ' selected' : '') + '>' + x[1] + '</option>' }).join('') + '</select>' +
      '<button class="btn full" id="obsv" style="margin-top:12px">Save my profile →</button><div class="sw" style="text-align:center;margin-top:6px"><a href="#" id="obsk" style="color:#9FB2CF">Skip for now</a></div></div>';
    else if (st === 2) h += btHTML(true) + '<div class="ob-tip">💡 <b>How to write a goal that works:</b> what you want + a number + a date. “Own a 1-bedroom in JVC by 2029” beats “be rich”.</div><label class="lbl">My first goal is</label><div class="ob-ch" style="display:flex;gap:6px;margin:6px 0">' + [['per', '🏠 Personal'], ['pro', '💼 Professional']].map(function (x) { return '<button type="button" data-gt="' + x[0] + '" class="' + (ltype(D) === x[0] ? 'on' : '') + '" style="flex:1">' + x[1] + '</button>' }).join('') + '</div><label class="lbl" for="obg">My first goal</label><input class="in" id="obg" value="' + esc((D.goal && D.goal.text) || '') + '" placeholder="e.g. Own my first property in Dubai">' +
      '<label class="lbl" for="oby">By (year)</label><input class="in" id="oby" type="number" value="' + esc((D.goal && D.goal.year) || new Date().getFullYear() + 3) + '"><button class="btn full" id="obgs" style="margin-top:12px">Save my goal →</button>';
    if (EP) { var SS = k.S || (window.PLSES && PLSES()) || {}, me = D.me || {};
      var meH = '<div style="margin-top:10px;padding:12px;border:1px solid rgba(243,220,151,.3);border-radius:16px"><div class="lbl" style="font-weight:800;margin-top:0">👤 My details</div>' +
        '<label class="lbl" for="obnm">Full name</label><input class="in" id="obnm" autocomplete="name" value="' + esc(me.name || SS.name || '') + '" placeholder="e.g. Sam Surya Tamang">' +
        '<label class="lbl" for="obph">Phone / WhatsApp</label><input class="in" id="obph" type="tel" autocomplete="tel" value="' + esc(me.ph || SS.ph || '') + '" placeholder="e.g. +971 50 123 4567">' +
        '<label class="lbl">Login email (your username, can\'t be changed)</label><input class="in" value="' + esc(SS.em || '') + '" disabled style="opacity:.7">' +
        '<label class="lbl" for="obem2">Email for communication (optional)</label><input class="in" id="obem2" type="email" autocomplete="email" value="' + esc(me.em2 || '') + '" placeholder="e.g. your work email">' +
        '<div class="sub" style="font-size:12px;margin-top:4px">For sharing and contact with others. Emails from the app still go to your login email.</div></div>';
      h = h.replace(/^[\s\S]*?(<div style="margin-top:12px"><label class="ob-cv">)/, '<div class="h2">✏️ Edit my profile</div><p class="sub">Change anything and save. Your tips and examples follow your profile.</p>' + meH + '$1') }
    var c = k.card(h); c.id = 'honb'; c.className += ' full'; if (EP) { c.setAttribute('data-noclamp', ''); c.setAttribute('data-calm', '0') }   // Edit my profile opens as the full form, not a Home tile (Sam, 30 Dec 2026)
    if (EP) { var sk0 = c.querySelector('#obsk'); if (sk0) sk0.textContent = '✕ Cancel'; var sv0 = c.querySelector('#obsv'); if (sv0) sv0.textContent = 'Save my profile ✓' }
    if (st === 0) {
      [].forEach.call(c.querySelectorAll('[data-wq]'), function (b) { b.onclick = function () { var x = WQ[TI], v = b.getAttribute('data-wq'); TA[x.k] = isNaN(+v) ? v : +v; if (x.k === 'lv' && window.WW && WW.set) WW.set(TA.lv); TI++; if (window.FX && FX.tick) FX.tick(); k.go('home'); setTimeout(function () { var e = document.getElementById('honb'); if (e && e.getBoundingClientRect().top < 60) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 60) } });
      var bk = c.querySelector('#obqb'); if (bk) bk.onclick = function (e) { e.preventDefault(); TI = Math.max(0, TI - 1); k.go('home') };
      var rx = c.querySelector('#obrx'); if (rx) rx.onclick = function (e) { e.preventDefault(); RT = false; TA = null; TI = 0; if (window.WW && WW.set) WW.set(+(D.goal && D.goal.lv) || 0); k.go('home') };
      var tr = c.querySelector('#obtr'); if (tr) tr.onclick = function (e) { e.preventDefault(); TA = {}; TI = 0; k.go('home') };
      var ts = c.querySelector('#obts'); if (ts) ts.onclick = function () {
        var A = TA, lv = Math.max(0, Math.min(7, +A.lv || 0)), s0 = Math.min(5, Math.max(1, A.pg || 1)), key = window.WP && WP.levels[lv] ? WP.levels[lv].k : null;
        var was = RT, og = D.wt && D.wt.goal; D.goal.lv = lv; if (!String(D.goal.text || '').trim() || (was && A.goal && D.goal.text === og)) D.goal.text = A.goal || ''; D.goal.year = new Date().getFullYear() + (+A.yrs || 3); if (!D.goal.mo || was) D.goal.mo = +A.mo || D.goal.mo || 0;
        D.path = D.path || {}; if (key) { var pp = D.path[key] = D.path[key] || { stage: 1, ans: {}, done: {} }; if (was) { pp.stage = s0; pp.complete = false } else pp.stage = Math.max(pp.stage || 1, s0) }
        var prev = D.wt ? { lv: D.wt.lv, stage: D.wt.stage, at: D.wt.at } : null; D.wt = { lv: lv, stage: s0, goal: A.goal, yrs: A.yrs, mo: A.mo, at: new Date().toISOString().slice(0, 10), src: was ? 'retest' : 'planner' }; if (was) { D.wtHist = (D.wtHist || []).concat(prev ? [prev] : []).slice(-20) }
        try { localStorage.setItem('wt_res', JSON.stringify({ lv: lv, stage: s0, goal: A.goal, year: D.goal.year, mo: A.mo })) } catch (e) {}
        TA = null; TI = 0; RT = false; k.save(); if (window.WW && WW.set) WW.set(lv); if (window.FX && FX.win) FX.win(was ? 'Updated: this is where you stand now 🧭' : 'You are on your wheel 🧭', (window.WP ? WP.levels[lv].n : '') + ' · Stage ' + s0); k.go('home');
      };
    }
    if (st === 1) {
      var fi = c.querySelector('#obcv'), msg = c.querySelector('#obcvm');
      fi.onchange = function () {
        var f = fi.files[0]; if (!f) return; msg.textContent = 'Reading your CV…';
        cvText(f).then(function (t) {
          var o = cvParse(t), got = [];
          [['obw', 'work'], ['obc', 'city']].forEach(function (x) { if (o[x[1]]) { c.querySelector('#' + x[0]).value = o[x[1]]; got.push(x[1]) } });
          if (o.role) { var jb = jobOf(o.role); c.querySelector('#obj').value = jb; c.querySelector('#obr').value = o.role; c.querySelector('#obr').style.display = jb === 'Other' ? '' : 'none'; got.push('role') }
          if (o.exp != null) { setEx(expBand(o.exp)); got.push('exp') }
          if (o.ind) { c.querySelector('#obi').value = o.ind; got.push('ind') }
          if (/real estate|sales/i.test(o.ind || '')) c.querySelector('#obp').value = 'comm';
          p.cv = { name: f.name, at: new Date().toISOString().slice(0, 10) };
          msg.innerHTML = got.length ? '✅ Filled in from your CV. Check each box and fix anything that\'s wrong.' : 'We couldn\'t read much from this file. Please type your details below.';
        }).catch(function () { msg.textContent = 'This file couldn\'t be read. Please type your details below.' });
      };
      var ex = expBand(p.exp), setEx = function (v) { ex = v; [].forEach.call(c.querySelectorAll('[data-ex]'), function (b) { b.classList.toggle('on', b.getAttribute('data-ex') === v) }) };
      [].forEach.call(c.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { setEx(b.getAttribute('data-ex')) } });
      var js = c.querySelector('#obj'), jq = c.querySelector('#objs'), jl = c.querySelector('#objl');
      var pickJob = function (j, typed) { js.value = j; js.onchange(); if (j === 'Other') { c.querySelector('#obr').value = typed; c.querySelector('#obr').style.display = '' } jq.value = j === 'Other' ? typed : j; jl.innerHTML = '' };
      jq.oninput = function () { var q = jq.value.trim(), m = jobFind(q); js.value = ''; c.querySelector('#obr').style.display = 'none'; jl.innerHTML = m.map(function (j) { return '<button type="button" data-jp="' + esc(j) + '">' + esc(j) + '</button>' }).join('') + (q.length > 1 && m.indexOf(q) < 0 ? '<button type="button" data-jo="1">✍️ ' + esc(q) + ' (use as typed)</button>' : '');
        [].forEach.call(jl.querySelectorAll('[data-jp]'), function (b) { b.onclick = function () { pickJob(b.getAttribute('data-jp')) } });
        var jo = jl.querySelector('[data-jo]'); if (jo) jo.onclick = function () { pickJob('Other', q) } };
      js.onchange = function () { var o2 = js.value === 'Other'; if (!o2 && js.value) jq.value = js.value; c.querySelector('#obr').style.display = o2 ? '' : 'none'; if (o2) c.querySelector('#obr').focus(); var ind = { 'Real estate agent / broker': 'Real estate', 'Head of Sales': 'Sales', 'Sales Manager': 'Sales', 'CEO / founder': 'Self-employed', 'Sales executive': 'Sales', 'Accountant': 'Banking & finance', 'Banker': 'Banking & finance', 'Engineer': 'Construction & engineering', 'IT / software': 'IT & tech', 'Nurse': 'Healthcare', 'Doctor': 'Healthcare', 'Teacher': 'Education', 'Hotel & hospitality': 'Hospitality', 'Chef / restaurant': 'Hospitality', 'Cabin crew / airline': 'Aviation & travel', 'Driver': 'Logistics', 'Retail / shop staff': 'Retail', 'Construction / technician': 'Construction & engineering', 'Government employee': 'Government', 'Business owner': 'Self-employed', 'Freelancer': 'Self-employed', 'Student': 'Student',
        'Shop owner / shopkeeper': 'Retail', 'Content creator / influencer': 'Self-employed', 'Receptionist': 'Other', 'Lawyer': 'Other', 'Pharmacist': 'Healthcare', 'Lab technician': 'Healthcare', 'Caregiver / nanny': 'Services', 'Fitness trainer': 'Self-employed',
        'Waiter / waitress': 'Hospitality', 'Barista': 'Hospitality', 'Baker': 'Hospitality', 'Housekeeping': 'Hospitality',
        'Blacksmith / welder': 'Skilled trades', 'Electrician': 'Skilled trades', 'Plumber': 'Skilled trades', 'Carpenter': 'Skilled trades', 'Mason': 'Skilled trades', 'Painter': 'Skilled trades', 'AC technician': 'Skilled trades', 'Mechanic': 'Skilled trades', 'Construction worker': 'Construction & engineering',
        'Taxi driver': 'Logistics', 'Delivery rider': 'Logistics', 'Truck / bus driver': 'Logistics', 'Security': 'Services', 'Cleaner': 'Services', 'Gardener': 'Services', 'Domestic worker': 'Services', 'Photographer': 'Self-employed', 'Tutor': 'Education', 'Farmer': 'Farming' }[js.value]; if (ind && !c.querySelector('#obi').value) c.querySelector('#obi').value = ind; if (/Real estate|Sales/.test(js.value)) c.querySelector('#obp').value = 'comm'; else if (/Business owner|Shop owner|Freelancer|Content creator|Photographer|Farmer|Tailor|Makeup|Fitness/.test(js.value)) c.querySelector('#obp').value = 'biz'; else if (/Student|Housewife|Retired|Looking for work/.test(js.value)) c.querySelector('#obp').value = 'none' };
      c.querySelector('#obsv').onclick = function () {
        var v = function (id) { return c.querySelector('#' + id).value.trim() };
        var role = v('obj') === 'Other' ? v('obr') : v('obj'); if (!role || (role === 'Other' && !v('obr'))) { var tq = v('objs'), tm = jobFind(tq); role = tq ? (tm.length && tm[0].toLowerCase() === tq.toLowerCase() ? tm[0] : tq) : '' }
        if (!role) { msg.textContent = 'Type or pick your profession (or tap Skip for now).'; return }
        var nmE = c.querySelector('#obnm');
        if (nmE) { var SS2 = k.S || (window.PLSES && PLSES()) || {}, nm = nmE.value.trim().replace(/\s+/g, ' '), ph = c.querySelector('#obph').value.trim(), e2 = c.querySelector('#obem2').value.trim().toLowerCase();
          if (!nm) { msg.textContent = 'Please write your name.'; nmE.focus(); return }
          if (ph && !/^\+?[\d\s\-()]{6,20}$/.test(ph)) { msg.textContent = 'Please check the phone number (digits, spaces and + only).'; c.querySelector('#obph').focus(); return }
          if (e2 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e2)) { msg.textContent = 'Please check the communication email.'; c.querySelector('#obem2').focus(); return }
          if (e2 && e2 === String(SS2.em || '').toLowerCase()) e2 = '';
          D.me = { name: nm.slice(0, 80), ph: ph.slice(0, 24), em2: e2.slice(0, 120), at: new Date().toISOString().slice(0, 10) };
          SS2.name = D.me.name; SS2.ph = D.me.ph; SS2.em2 = D.me.em2; try { localStorage.setItem('pl_s', JSON.stringify(SS2)) } catch (e) {} }
        p.work = v('obw') || (/Student|Housewife|Freelancer|Business owner|Retired|Looking for work|Farmer/.test(role) ? role : ''); p.role = role; p.ind = v('obi'); p.exp = ex === '' ? null : +ex; p.city = v('obc'); p.home = v('obh'); p.pay = v('obp'); p.at = new Date().toISOString().slice(0, 10);
        if (D.plan && !D.plan.proSet) delete D.plan.pro;   // Goals re-decides: agents get the agent setup, everyone else their own numbers
        var ep0 = EP; EP = false; k.save(); if (window.FX && FX.tick) FX.tick(); if (ep0 && window.FX && FX.win) FX.win('Profile saved ✅', role); k.go('home');
        if (window.SETUP && !SETUP.finished(D)) setTimeout(function () { var ow = document.getElementById('setupn'); if (ow) ow.remove(); SETUP.run(D, k, 'profile') }, 400);   // 🧭 straight into the setup questionnaire after the profile (Sam, 17 Dec 2026)
      };
      c.querySelector('#obsk').onclick = function (e) { e.preventDefault(); if (EP) { EP = false; k.go('home'); return } p.skip = 1; k.save(); k.go('home') };
    } else if (st === 2) {
      [].forEach.call(c.querySelectorAll('[data-gt]'), function (b) { b.onclick = function () { var t = b.getAttribute('data-gt'); if (!String(D.ladder && D.ladder.m || '').trim()) D.ladT = t; D.goal.type = t; [].forEach.call(c.querySelectorAll('[data-gt]'), function (x) { x.classList.toggle('on', x === b) }) } });
      c.querySelector('#obgs').onclick = function () { var t = c.querySelector('#obg').value.trim(); if (t.length < 4) return; D.goal.text = t; D.goal.year = +c.querySelector('#oby').value || D.goal.year; k.save(); if (window.FX && FX.win) FX.win('Your first goal is written ✍️', t); k.go('home') };
    } else if (st === 3) ladderInto(D, k, c);
    return c;
  }
  // ---------- the goal ladder: one rung at a time, each with its lesson ----------
  var MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function rungBy(r, t) {
    var x = String(t || '').toLowerCase(), now = new Date(), y = (x.match(/\b(20\d\d)\b/) || [])[1], mm = x.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/), pad = function (n) { return (n < 9 ? '0' : '') + (n + 1) };
    if (y) return y + '-' + pad(mm ? MON[mm[1]] : 11);
    var add = { m: 0, y: 0, '3': 36, '5': 60, '10': 120 }[r] || 12, d = new Date(now.getFullYear(), now.getMonth() + add, 1);
    if (r === 'y') return now.getFullYear() + (now.getMonth() === 11 ? 1 : 0) + '-12';
    return d.getFullYear() + '-' + pad(d.getMonth());
  }
  function rungNum(t) {
    var x = String(t || '').toLowerCase().replace(/,/g, ''), m = x.match(/(\d+(?:\.\d+)?)\s*(k|m|million|thousand)?\b/g) || [], best = 0;
    m.forEach(function (q) { var n = parseFloat(q), u = (q.match(/(k|m|million|thousand)$/) || [])[1]; if (u === 'k' || u === 'thousand') n *= 1e3; if (u === 'm' || u === 'million') n *= 1e6; if (/^20\d\d$/.test(q.trim())) return; if (n > best) best = n });
    return best >= 100 ? best : 0;
  }
  function rungTrack(D, r, v, g) {
    if (!window.GPLAN) return ''; var pt = GPLAN.parseTarget(v), x = g || { text: v, by: rungBy(r, v), amt: pt.amt, unit: pt.unit, type: ltab(D), at: new Date().toISOString().slice(0, 10) }; if (!+x.amt) return '';
    var tr = GPLAN.track(D, x); if (!tr.auto && !g) return '';
    var u = x.unit || 'AED', f = function (n) { return u === 'AED' ? 'AED ' + Math.round(n).toLocaleString('en-US') : Math.round(n).toLocaleString('en-US') + ' ' + u }, pc = Math.min(100, Math.round(tr.got / x.amt * 100));
    return '<span style="display:block;margin-top:6px"><span class="gmb" style="display:block;height:7px"><i style="width:' + pc + '%;' + (pc >= 100 ? 'background:#3ce6d2' : '') + '"></i></span><small style="font:700 12px Montserrat,system-ui,sans-serif;color:' + (pc >= 100 ? '#3ce6d2' : '#F3DC97') + '">' + (pc >= 100 ? '🏆 ' : '📈 ') + f(tr.got) + ' of ' + f(x.amt) + ' · ' + pc + '%' + (tr.from ? ' · from ' + tr.from : '') + '</small></span>';
  }
  // My goals and the goal ladders are one set (Sam, 8 Dec 2026): every goal in My goals shows on its ladder (Personal or Professional) at the rung
  // its deadline falls on, and every rung written on the ladder is a goal in My goals.
  function rungOf(by) {
    var b = String(by || ''), e = /^\d{4}-\d{2}$/.test(b) ? new Date(+b.slice(0, 4), +b.slice(5, 7) - 1, 1) : /^\d{4}$/.test(b) ? new Date(+b, 11, 1) : null; if (!e) return 'y';
    var n = new Date(), mo = (e.getFullYear() - n.getFullYear()) * 12 + e.getMonth() - n.getMonth();
    return mo <= 0 ? 'm' : mo <= 18 ? 'y' : mo <= 42 ? '3' : mo <= 84 ? '5' : '10';
  }
  function allGoals(D) {
    var L = goalsList(D).filter(function (g) { return !g.done && String(g.text || '').trim() }).map(function (g) { return { id: g.id, g: g, type: g.type === 'pro' ? 'pro' : 'per', by: g.by || g.year } });
    if (D.goal && String(D.goal.text || '').trim() && !D.goal.done) L.unshift({ id: 'main', g: D.goal, type: D.goal.type === 'pro' ? 'pro' : 'per', by: D.goal.by || D.goal.year });
    return L;
  }
  function rungGoals(D, tp, r) { var ls = LS(D), used = {}; ['per', 'pro'].forEach(function (t) { var G = ls[t]._g || {}; Object.keys(G).forEach(function (q) { if (String(ls[t][q] || '').trim()) used[G[q]] = 1 }) }); return allGoals(D).filter(function (x) { return x.type === tp && !used[x.id] && rungOf(x.by) === r }) }   // goals already written on a rung show there, not twice
  function rungFilled(D, tp, r) { return !!String((LS(D)[tp] || {})[r] || '').trim() || rungGoals(D, tp, r).length > 0 }
  function linkRung(D, tp, r, plan) {
    var L = LS(D)[tp], t = String(L[r] || '').trim(); if (!t) return null; L._g = L._g || {};
    var cur = L._g[r] && allGoals(D).filter(function (x) { return x.id === L._g[r] })[0];
    if (cur) { if (cur.id !== 'main' && cur.g.text !== t.slice(0, 120)) { cur.g.text = t.slice(0, 120) } return cur.g }
    var same = allGoals(D).filter(function (x) { return String(x.g.text || '').trim().toLowerCase() === t.toLowerCase() })[0];
    if (same) { L._g[r] = same.id; return same.g }
    var g = { id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), typeSet: 1, type: tp, text: t.slice(0, 120), by: rungBy(r, t), amt: (window.GPLAN ? GPLAN.parseTarget(t).amt : rungNum(t)) || undefined, unit: window.GPLAN ? GPLAN.parseTarget(t).unit : 'AED', at: new Date().toISOString().slice(0, 10), rung: r };
    if (!plan) g.auto = 1; goalsList(D).push(g); L._g[r] = g.id; if (plan && window.GPLAN) try { GPLAN.autoPlan(D, g, null) } catch (e) {}
    return g;
  }
  function syncRungs(D) { var ch = 0; ['per', 'pro'].forEach(function (tp) { RUNGS.forEach(function (r) { var L = LS(D)[tp]; if (String(L[r[0]] || '').trim() && !((L._g || {})[r[0]] && allGoals(D).some(function (x) { return x.id === L._g[r[0]] }))) { linkRung(D, tp, r[0], false); ch++ } }) }); return ch }
  function rungGoal(D, r) { var id = ((lad(D)._g) || {})[r]; return id ? goalsList(D).filter(function (g) { return g.id === id })[0] : null }
  function ladderHTML(D, edit) {
    var l = lad(D), nx = -1; RUNGS.forEach(function (r, i) { if (nx < 0 && !rungFilled(D, ltab(D), r[0])) nx = i }); if (edit != null) nx = edit;
    var tp = ltab(D), EX = LEX[tp];
    var h = '<div class="ob-lad">' + RUNGS.map(function (r, i) {
      var v = String(l[r[0]] || '').trim(), on = i === nx, rg = rungGoals(D, tp, r[0]);
      var gl = rg.map(function (x) { return '<span style="display:block;margin-top:4px;font:700 13px Montserrat,system-ui,sans-serif;color:#fff" class="notranslate">🎯 ' + esc(x.g.text) + ' <small style="color:#9FB2CF;font-weight:600">· in My goals' + (x.by ? ' · by ' + esc(/^\d{4}-\d{2}$/.test(String(x.by)) ? new Date(+String(x.by).slice(0, 4), +String(x.by).slice(5, 7) - 1, 15).toLocaleString('en-US', { month: 'short', year: 'numeric' }) : String(x.by)) : '') + '</small> <a href="#" data-obg="1" style="color:#3ce6d2;font-size:12px">Open ›</a></span>' }).join('');
      return '<div class="ob-r' + ((v || rg.length) && !on ? ' ok' : '') + (on ? ' on' : '') + '"><i>' + r[1] + '</i><div style="flex:1;min-width:0"><b>' + r[2].toUpperCase() + '</b>' + (on ? '' : gl) + (v && !on ? '<span class="notranslate">' + esc(v) + '</span><span style="display:flex;gap:12px;flex-wrap:wrap"><a href="#" data-obe="' + i + '" style="color:#3ce6d2;font:700 12px Montserrat,system-ui,sans-serif">✏️ Edit</a><a href="#" data-obm="' + i + '" style="color:#F3DC97;font:700 12px Montserrat,system-ui,sans-serif">↔ Move to ' + (ltab(D) === 'pro' ? '🏠 Personal' : '💼 Professional') + '</a><a href="#" data-obd="' + i + '" style="color:#ff8fb0;font:700 12px Montserrat,system-ui,sans-serif">🗑 Delete</a></span>' + (function () { var g = rungGoal(D, r[0]); if (g) return rungTrack(D, r[0], v, g) + '<span style="display:block;margin-top:2px;font:700 12px Montserrat,system-ui,sans-serif;color:#3ce6d2">✅ Planned in My goals · <a href="#" data-obg="1" style="color:#3ce6d2">Open ›</a></span>'; return rungTrack(D, r[0], v) + '<a href="#" data-obp="' + i + '" style="display:inline-block;margin-top:4px;color:#ffd23f;font:800 12px Montserrat,system-ui,sans-serif">✨ Make it a goal with a plan</a>' })() : on || rg.length ? '' : '<em>' + r[3] + '</em>') +
        (on ? '<span style="font-size:13.5px">' + r[3] + '</span><div class="ob-tip">🎓 ' + r[4] + '<br><b>Examples:</b> ' + EX[i].map(esc).join(' · ') + '</div><input class="in" id="obl" value="' + esc(v) + '" placeholder="' + esc(EX[i][0]) + '"><button class="btn full" id="obls" style="margin-top:8px" data-k="' + r[0] + '">' + (i < 4 ? 'Save and go to “' + RUNGS[i + 1][2].toLowerCase() + '” →' : 'Save my ladder 🏁') + '</button>' : '') + '</div></div>';
    }).join('') + '</div>';
    return h;
  }
  function ladderInto(D, k, c, edit) {
    var box = document.createElement('div'); box.innerHTML = ladderHTML(D, edit); c.appendChild(box); wire(D, k, c);
  }
  function wire(D, k, c) {
    var b = c.querySelector('#obls'); if (b) { var inp = c.querySelector('#obl'); inp.onkeydown = function (e) { if (e.key === 'Enter') b.click() }; b.onclick = function () { var v = inp.value.trim(); if (v.length < 3) { inp.focus(); return } var l = lad(D), was = ladN(D); l[b.getAttribute('data-k')] = v; l.at = new Date().toISOString().slice(0, 10); linkRung(D, ltab(D), b.getAttribute('data-k'), true); k.save(); if (ladN(D) === 5 && was < 5 && window.FX && FX.win) FX.win('Your goal ladder is ready 🪜', 'Month → year → 3 → 5 → 10 years'); else if (window.FX && FX.tick) FX.tick(); k.go('home') } }
    [].forEach.call(c.querySelectorAll('[data-obe]'), function (a) { a.onclick = function (e) { e.preventDefault(); window.__obe = +a.getAttribute('data-obe'); k.go('home') } });
    var other = function () { return LS(D)[ltab(D) === 'pro' ? 'per' : 'pro'] };
    var back = function () { k.go('home'); setTimeout(function () { var x = document.getElementById('hladder'); if (x) x.scrollIntoView({ block: 'start' }) }, 60) };
    [].forEach.call(c.querySelectorAll('[data-obd]'), function (a) { a.onclick = function (e) { e.preventDefault(); var r = RUNGS[+a.getAttribute('data-obd')][0], tp = ltab(D), lg = ((lad(D)._g) || {})[r];
      // the goals showing on this rung: the one made from it and any from My goals dated in it
      var ids = rungGoals(D, tp, r).map(function (x) { return x.id }); if (lg && ids.indexOf(lg) < 0) ids.push(lg);
      var gs = goalsList(D).filter(function (g) { return ids.indexOf(g.id) >= 0 && g.id !== 'main' });
      if (!confirm(gs.length ? 'Delete this rung and its goal' + (gs.length > 1 ? 's' : '') + ' (' + gs.map(function (g) { return g.text }).join(', ') + ') from My goals too?' : 'Delete this rung?')) return;
      delete lad(D)[r]; if (lad(D)._g) delete lad(D)._g[r];
      gs.forEach(function (g) { if (window.GPLAN) GPLAN.clearCal(D, { id: g.id }); if (D.dial && D.dial.gid === g.id) delete D.dial.gid });
      if (gs.length) D.goals = (D.goals || []).filter(function (g) { return !gs.some(function (x) { return x.id === g.id }) });
      if (ids.indexOf('main') >= 0 && D.goal && rungOf(D.goal.by || D.goal.year) === r && (D.goal.type === 'pro' ? 'pro' : 'per') === tp) alert('Your main goal is on this rung too. To remove it, delete it in 🎯 My goals.');
      k.save(); back() } });
    [].forEach.call(c.querySelectorAll('[data-obm]'), function (a) { a.onclick = function (e) { e.preventDefault(); var r = RUNGS[+a.getAttribute('data-obm')][0], L = lad(D), O = other(), v = L[r];
      if (String(O[r] || '').trim() && !confirm('The other ladder already has “' + O[r] + '” here. Swap the two?')) return;
      var t = O[r]; O[r] = v; if (String(t || '').trim()) L[r] = t; else delete L[r];
      var gl = (L._g || {})[r], go2 = (O._g || {})[r]; O._g = O._g || {}; L._g = L._g || {}; if (gl) O._g[r] = gl; else delete O._g[r]; if (go2) L._g[r] = go2; else delete L._g[r];
      goalsList(D).forEach(function (g) { if (g.id === gl) g.type = ltab(D) === 'pro' ? 'per' : 'pro'; if (g.id === go2) g.type = ltab(D) }); k.save(); back() } });
    [].forEach.call(c.querySelectorAll('[data-obg]'), function (a) { a.onclick = function (e) { e.preventDefault(); k.go('plan'); setTimeout(function () { var x = document.getElementById('gpgoals'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 120) } });
    [].forEach.call(c.querySelectorAll('[data-obp]'), function (a) { a.onclick = function (e) { e.preventDefault(); var r = RUNGS[+a.getAttribute('data-obp')][0], L = lad(D), t = String(L[r] || '').trim(); if (!t) return;
      var g = { id: 'g' + Date.now().toString(36), typeSet: 1, type: ltab(D), text: t.slice(0, 120), by: rungBy(r, t), amt: (window.GPLAN ? GPLAN.parseTarget(t).amt : rungNum(t)) || undefined, unit: window.GPLAN ? GPLAN.parseTarget(t).unit : 'AED', at: new Date().toISOString().slice(0, 10), rung: r };
      goalsList(D).push(g); (L._g = L._g || {})[r] = g.id; var n = window.GPLAN ? GPLAN.autoPlan(D, g, null) : 0; k.save();
      if (window.FX && FX.win) FX.win('Rung planned ✨', n + ' steps on your calendar, no pop-up alerts'); back() } });
    var sw = c.querySelector('[data-obsw]'); if (sw) sw.onclick = function (e) { e.preventDefault(); if (!confirm('Swap everything between your Personal and Professional ladders?')) return; var L = LS(D), a1 = L.per; L.per = L.pro; L.pro = a1; LS(D); goalsList(D).forEach(function (g) { if (g.rung && (L.per._g || {})[g.rung] === g.id) g.type = 'per'; if (g.rung && (L.pro._g || {})[g.rung] === g.id) g.type = 'pro' }); k.save(); back() };
  }
  function ladderCard(D, k) {
    css(); var e = window.__obe; window.__obe = null; if (syncRungs(D)) k.save();
    var tp = ltab(D), tn = function (t) { return RUNGS.filter(function (r) { return rungFilled(D, t, r[0]) }).length };
    var c = k.card('<div class="h2">🪜 My goal ladders</div><p class="sub">Two ladders: your life and your work. Every rung holds up the next one. Check them each month and move them up when you hit them.</p>' +
      '<div class="ob-ch" style="display:flex;gap:6px;margin:10px 0">' + [['per', '🏠 Personal'], ['pro', '💼 Professional']].map(function (x) { return '<button type="button" data-lt="' + x[0] + '" class="' + (tp === x[0] ? 'on' : '') + '" style="flex:1">' + x[1] + ' · ' + tn(x[0]) + '/5</button>' }).join('') + '</div>' +
      '<div style="text-align:right;margin:-4px 0 6px"><a href="#" data-obsw="1" style="color:#9FB2CF;font:700 12px Montserrat,system-ui,sans-serif">⇄ Swap the two ladders</a></div>' + ladderHTML(D, e != null ? e : null) +
      '<div class="ob-tip" style="margin-top:10px">🎓 <b>Next lesson:</b> ' + lesson(D) + '</div>');
    c.id = 'hladder'; wire(D, k, c);
    [].forEach.call(c.querySelectorAll('[data-lt]'), function (b) { b.onclick = function () { LT = b.getAttribute('data-lt'); k.go('home'); setTimeout(function () { var x = document.getElementById('hladder'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 80) } });
    return c;
  }
  var LESSONS = ['Break this month’s goal into 4 weekly steps and put them in 📅 Calendar.', 'Add what you earn and spend in 💰 Money: your monthly goal needs a monthly number.', 'Put everything you own and owe in 📈 Portfolio. Your 3-year goal starts from your net worth today.', 'Open 🔮 Future: your wealth funnel shows if your 5- and 10-year goals add up.', 'Do your ☀️ routine and ✍️ journal every day this week. Habits move the ladder, not wishes.', 'On the 1st of each month, read your ladder. Hit a rung? Move it up and celebrate.'];
  function lesson(D) { var i = Math.floor((Date.now() - new Date((lad(D).at || new Date().toISOString().slice(0, 10)) + 'T00:00:00')) / 6048e5); return LESSONS[Math.max(0, Math.min(LESSONS.length - 1, i))] }
  // first landing: a welcome sheet until the Planner is set up (once a day, 'Later' closes it)
  function welcome(D, k) {
    css(); var st = stepNow(D), td = new Date().toISOString().slice(0, 10); if (!DRD(D) && window.PLDREAMGO) return;   // the Let's get real pop-up is the welcome until it is done (Sam, 11 Dec 2026)
    try { if (st >= 4 || localStorage.getItem('pl_welc') === td) return } catch (e) { return }
    var first = String((k.S && k.S.name) || '').split(' ')[0], w = document.createElement('div'); w.className = 'ob-wel';
    w.innerHTML = '<div><div style="font-size:46px">🧭</div><h2>Welcome' + (first ? ', ' + esc(first) : '') + ' 👋</h2><p class="sub">Let\'s set up your Wealth Path Planner. It takes about 5 minutes:</p><ol>' + ['Find where you stand (5 taps)', 'Tell us about you (or upload your CV)', 'Write your first goal', 'Build your goal ladder: month → 10 years'].map(function (t, i) { return '<li' + (i < st ? ' style="opacity:.5;text-decoration:line-through"' : '') + '>' + t + '</li>' }).join('') + '</ol><p class="sub" style="font-size:12.5px;margin:0 0 12px">Built on <b>Brian Tracy\'s 7-step goal formula</b> · <a data-btv="1" href="' + BTV + '" style="color:#3ce6d2">▶ watch</a></p><button class="btn full" id="obw1">' + (st ? 'Continue where I left off →' : 'Let\'s start →') + '</button><a href="#" id="obw2" class="sub" style="display:inline-block;margin-top:10px">Later</a></div>';
    document.body.appendChild(w);
    var close = function () { try { localStorage.setItem('pl_welc', td) } catch (e) {} w.remove() };
    w.querySelector('#obw1').onclick = function () { close(); var e = document.getElementById('honb'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) };
    w.querySelector('#obw2').onclick = function (e) { e.preventDefault(); close() };
  }
  // its own Home card: the formula and Sam's note, always there (Sam, 6 Dec 2026)
  // comes back every 7 days until the goals are written and the member is on the way (a week of logged days), then once a month
  function onWay(D) { var r = Object.keys((D.routine && D.routine.log) || {}).length, e = Object.keys((D.plan && D.plan.sub) || {}).length, j = (D.journal || []).length; return stepNow(D) >= 4 && (r + e + j) >= 7 }
  function whyDue(D) { if (!D.whyAt) return true; var days = (Date.now() - new Date(D.whyAt + 'T00:00:00')) / 864e5; return days >= (onWay(D) ? 30 : 7) }
  function why(D, k) {
    if (!whyDue(D)) return null; css(); var every = onWay(D) ? 'next month' : 'next week';
    var c = k.card('<div class="h2">🏆 How to reach any goal</div><p class="sub">The method your Planner is built on, and why Sam made it. Worth a look again: it comes back ' + every + '.</p>' + btHTML(false).replace('<details class="ob-bt">', '<details class="ob-bt" open>') + whyHTML() + '<button class="btn ghost full" id="whyok" style="margin-top:10px">✓ Got it, remind me ' + every + '</button>'); c.id = 'hwhy';
    var seen = function () { D.whyAt = new Date().toISOString().slice(0, 10); if (k.save) k.save() };
    var a = c.querySelector('a[data-btv]'); if (a) a.addEventListener('click', function () { seen() });
    c.querySelector('#whyok').onclick = function () { seen(); c.remove() };
    return c;
  }
  // the 7 steps as a scrolling strip under the top buttons on Home; each opens a box that teaches it (Sam, 6 Dec 2026)
  var BTX = [
    ['Be exact. Not "be rich" but what, how much and by when. A clear goal pulls you; a vague wish never does.', 'Example: "Own a 1-bedroom in JVC worth AED 900,000 by December 2029."', 'Write my goal', 'goal'],
    ['Write it on paper or in your Planner. A written goal becomes real: you see it every day and your mind starts working on it. Write it in the present tense, as if it is already true.', 'Example: "I own my first property in Dubai."', 'Open my goal ladder', 'ladder'],
    ['Give it a date. A deadline creates urgency. Big goal? Set smaller deadlines on the way: this month, this year, 3, 5 and 10 years. Missed one? Set a new date and keep going.', 'Your Future tab turns your goal into a live countdown.', 'See my countdown', 'future'],
    ['List everything you will need to do: tasks, skills to learn, people to meet, money to save, obstacles to clear. Keep adding to the list as you think of more.', 'Add each one as your own task in Goals.', 'Add my tasks', 'plan'],
    ['Organise the list into a plan: what comes first (order) and what matters most (priority). A list becomes a plan when you know the next step.', 'Map it box by box in your goal flowchart, and put dates in Calendar.', 'Plan it in Calendar', 'cal'],
    ['Take action right away. Do the first step today, even a small one. Waiting for the perfect moment is how goals die.', 'One call, one saving, one page: start now.', 'Add today\'s step', 'cal'],
    ['Do something every day, 365 days a year, that moves you toward your goal. Small daily steps add up to big results.', 'Your routine, daily tasks and end-of-day report keep the streak going.', 'Open my routine', 'day']];
  function stepBox(i, k) {
    css(); var old = document.querySelector('.ob-sbx'); if (old) old.remove();
    var x = BT[i], t = BTX[i], w = document.createElement('div'); w.className = 'ob-wel ob-sbx';
    w.innerHTML = '<div style="text-align:left"><button class="ob-vx" style="position:static;float:right" aria-label="Close">✕</button><div class="ob-qn">Brian Tracy Goal Formula · step ' + (i + 1) + ' of 7</div><h2 style="text-align:left">' + x[0] + ' ' + x[1] + '</h2><p class="sub" style="line-height:1.6">' + t[0] + '</p><div class="ob-tip">' + t[1] + '</div>' +
      '<button class="btn full" id="sbgo">' + t[2] + ' →</button><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sm" style="flex:1" id="sbpv"' + (i ? '' : ' disabled') + '>‹ Back</button><a class="btn ghost sm" data-btv="1" href="' + BTV + '" style="flex:1;text-align:center">▶ Watch</a><button class="btn ghost sm" style="flex:1" id="sbnx">' + (i < 6 ? 'Next ›' : 'Done ✓') + '</button></div></div>';
    document.body.appendChild(w);
    var close = function () { w.remove() };
    w.querySelector('.ob-vx').onclick = close; w.onclick = function (e) { if (e.target === w) close() };
    w.querySelector('#sbpv').onclick = function () { if (i) stepBox(i - 1, k) };
    w.querySelector('#sbnx').onclick = function () { if (i < 6) stepBox(i + 1, k); else close() };
    w.querySelector('#sbgo').onclick = function () { close(); var to = t[3];
      if (to === 'goal') { k.go('plan'); setTimeout(function () { var e = document.getElementById('gpgoals'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); var b = document.getElementById('gna'); if (b) b.click() }, 250) }
      else if (to === 'ladder') { k.go('home'); setTimeout(function () { var e = document.getElementById('honb') || document.getElementById('hladder') || document.getElementById('hgoal'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 300) }
      else k.go(to) };
  }
  // ---------- goal categories (Sam, 9 Dec 2026): life areas like the best goal apps, each with ready-made goal ideas ----------
  var GIMG = '/planner/img/goals/';   // pictures for each category and goal idea (generated for the Planner, 9 Dec 2026)
  try { setTimeout(function () { ['money', 'prop', 'work', 'health', 'family', 'learn', 'life', 'give'].forEach(function (c) { (new Image()).src = GIMG + 'cat_' + c + '.jpg' }) }, 1500) } catch (e) {}   // fetch the category pictures early so the Goals page shows them at once
  var GCATS = [
    ['money', '💰', 'Money & wealth', /sav|invest|debt|loan|income|earn|money|wealth|net worth|emergency|fund|salary|stock|crypto|gold/i, [
      ['🛟', 'Emergency fund', 'Save AED 30,000 as my emergency fund', 'AED', 'per', 'Aim for 3 to 6 months of your expenses.'],
      ['🐷', 'Save every month', 'Save AED 5,000 every month this year', 'AED', 'per', ''],
      ['💳', 'Be debt-free', 'Pay off my credit card and loans', 'AED', 'per', 'Put the total you owe as the target.'],
      ['📈', 'Start investing', 'Invest AED 50,000 by the end of the year', 'AED', 'per', ''],
      ['💵', 'Grow my income', 'Earn AED 30,000 a month', 'AED', 'pro', ''],
      ['🏆', 'My net worth number', 'Reach a net worth of AED 1,000,000', 'AED', 'per', '']]],
    ['prop', '🏠', 'Property', /propert|apartment|villa|home|house|flat|deposit|handover|\brent|off.?plan|plot|land|mortgage|studio/i, [
      ['🔑', 'My first home', 'Own my first Dubai apartment', 'AED', 'per', 'Put the deposit you need as the target.'],
      ['💰', 'Down payment', 'Save AED 200,000 for my down payment', 'AED', 'per', 'Off-plan: booking + 4% DLD.'],
      ['🏗️', 'Handover payment', 'Ready for my handover payment', 'AED', 'per', ''],
      ['🏢', 'Investment property', 'Buy my first investment property', 'AED', 'per', ''],
      ['📬', 'Rental income', 'Earn AED 8,000 a month in rent', 'AED', 'per', ''],
      ['🏡', 'Property back home', 'Buy land or a house back home', 'AED', 'per', '']]],
    ['work', '💼', 'Career & business', /career|job|promot|commission|deal|client|sales|business|company|licen|head of|manager|employee of|award|lead/i, [
      ['🎯', 'Commission target', 'Earn AED 500,000 commission this year', 'AED', 'pro', ''],
      ['🤝', 'Close more deals', 'Close 24 deals this year', 'deals', 'pro', ''],
      ['📈', 'Get promoted', 'Get promoted to team leader', '', 'pro', ''],
      ['🏅', 'Win an award', 'Become Employee of the Year', '', 'pro', ''],
      ['🚀', 'Start a business', 'Start my own business', '', 'pro', ''],
      ['📜', 'New skill or licence', 'Finish my certification', 'levels', 'pro', 'Measured in levels: register, modules, mock exams, pass.'],
      ['🎓', 'Doctorate (Dr.)', 'Achieve Dr. in Real Estate (DBA)', 'levels', 'pro', 'Measured in levels, not money.', 'learn_1']]],
    ['health', '❤️', 'Health & fitness', /health|fit|gym|weight|kg|run|walk|steps|sleep|diet|eat|marathon|yoga|swim/i, [
      ['⚖️', 'Reach my weight', 'Lose 8 kg', 'kg', 'per', ''],
      ['🏋️', 'Train every week', 'Go to the gym 4 times a week', 'sessions', 'per', ''],
      ['🚶', 'Walk more', 'Walk 10,000 steps a day', 'steps', 'per', ''],
      ['🏃', 'Run a race', 'Run my first half marathon', 'km', 'per', ''],
      ['😴', 'Sleep better', 'Sleep 7 hours every night', 'nights', 'per', ''],
      ['🥗', 'Eat well', 'Cook at home 5 days a week', 'days', 'per', '']]],
    ['family', '👨‍👩‍👧', 'Family & relationships', /family|wife|husband|kid|child|son|daughter|parent|mother|father|mom|dad|wedding|marri|friend|love|date night/i, [
      ['🎓', "Kids' education fund", "Save AED 100,000 for my children's education", 'AED', 'per', ''],
      ['🙏', 'Support my parents', 'Send my parents AED 2,000 every month', 'AED', 'per', ''],
      ['🍽️', 'Family time', 'One family day every week', 'days', 'per', ''],
      ['💍', 'Wedding', 'Save AED 60,000 for our wedding', 'AED', 'per', ''],
      ['❤️', 'Date nights', 'Two date nights a month', 'dates', 'per', ''],
      ['🎁', 'A special gift', 'Buy a special gift for my partner', 'AED', 'per', '']]],
    ['learn', '📚', 'Learning & growth', /read|book|course|learn|study|language|skill|habit|meditat|journal|degree|class|exam/i, [
      ['📖', 'Read books', 'Read 12 books this year', 'books', 'per', ''],
      ['🎓', 'Take a course', 'Finish an online course', 'courses', 'per', ''],
      ['🗣️', 'New language', 'Speak basic Arabic', 'lessons', 'per', ''],
      ['🧘', 'Daily habit', 'Meditate 10 minutes a day', 'days', 'per', ''],
      ['✍️', 'Journal daily', 'Write my journal every day', 'days', 'per', ''],
      ['🎤', 'Speak with confidence', 'Record 50 videos of myself talking', 'videos', 'pro', ''],
      ['🎓', 'Doctorate (Dr.)', 'Achieve Dr. in Real Estate (DBA)', 'levels', 'pro', 'Measured in levels: admission, modules, proposal, research, thesis, viva.', 'learn_1'],
      ['🎓', 'Degree or semesters', 'Complete my Master\'s degree', 'levels', 'pro', 'Measured in semesters and levels, not money.', 'learn_1']]],
    ['life', '✈️', 'Lifestyle & travel', /travel|trip|holiday|vacation|\bcar\b|watch|phone|laptop|visit|tour|cruise|bike/i, [
      ['✈️', 'Dream trip', 'Save AED 15,000 for a trip to Japan', 'AED', 'per', ''],
      ['🚗', 'New car', 'Buy my car in cash', 'AED', 'per', ''],
      ['⌚', 'A reward for me', 'Buy the watch I want', 'AED', 'per', ''],
      ['🏖️', 'Holiday with family', 'Take my family on holiday', 'AED', 'per', ''],
      ['🌍', 'New countries', 'Visit 3 new countries', 'countries', 'per', '']]],
    ['give', '🌱', 'Giving & legacy', /charit|give|donat|zakat|temple|church|mosque|volunteer|legacy|\bwill\b|village|communit/i, [
      ['🤲', 'Give to charity', 'Give AED 10,000 to charity this year', 'AED', 'per', ''],
      ['🏫', 'Build for my village', 'Help build a school back home', 'AED', 'per', ''],
      ['🤝', 'Volunteer', 'Volunteer 20 hours this year', 'hours', 'per', ''],
      ['📜', 'Make my will', 'Make my will and protect my family', '', 'per', ''],
      ['👨‍🏫', 'Mentor someone', 'Mentor 3 people this year', 'people', 'pro', '']]]];
  // example answers for each kind of goal; work examples follow the member's job (Sam, 19 Dec 2026)
  function goalEx(cat, D, tp) {
    var role = String(((D && D.prof) || {}).role || '').toLowerCase(), job = /broker|agent|realtor|real ?estate|propert/.test(role) ? 'agent' : /manager|head|lead|director/.test(role) ? 'mgr' : /nurse|doctor|medic|health|care/.test(role) ? 'nurse' : /teach|tutor|lectur|school/.test(role) ? 'teach' : /business|owner|shop|salon|restaurant|trade|founder/.test(role) ? 'biz' : /sales|account exec|business develop/.test(role) ? 'sales' : 'gen';
    var W = {
      agent: ['Commission', 'Earn AED 600,000 commission by Dec 2027', '600000', 'Close 2 off-plan deals a month', '24 deals · AED 600,000 commission', '20 calls a day, 2 meetings a week', 'my handover payment and my family', 'Track calls, meetings and deals every day'],
      mgr: ['Team', 'My team hits AED 2M in sales by December', '2000000', 'Lead my team to AED 2M in sales', 'AED 2M sales · 3 new hires trained', 'weekly 1-to-1s and a Monday pipeline review', 'promotion to head of department', 'Measure the team number, not just your own'],
      nurse: ['Career', 'Become a charge nurse by next year', '', 'Get promoted to charge nurse', 'promotion letter · 2 certificates done', '3 study hours a week, on my days off', 'more responsibility and a better salary', 'Certificates and shifts are your 5 parameters'],
      teach: ['Career', 'Finish my teaching licence by June', '', 'Get my full teaching licence', 'licence issued · all modules passed', '2 evenings a week for the course', 'a better school and pay grade', 'Break it into modules and exam dates'],
      biz: ['Business', 'Grow my shop to AED 80,000 a month in sales', '80000', 'Reach AED 80,000 monthly sales', 'AED 80,000 sales a month · 300 regular customers', '1 promotion a week and Instagram posts daily', 'to open a second branch', 'Track customers, average spend and repeat visits'],
      sales: ['Sales', 'Hit AED 1M in sales this year', '1000000', 'Close AED 1M in sales this year', 'AED 1M closed · 40 new clients', '30 calls a day, 5 demos a week', 'my bonus and the next promotion', 'Count calls, meetings and closes'],
      gen: ['Career', 'Get promoted to senior by next year', '', 'Get promoted to a senior role', 'new title · 1 certificate · a pay rise', '1 course a quarter and 1 big project', 'a better salary for my family', 'Promotions work best as levels: skills, projects, review']
    }[job];
    var E = {
      health: ['Health', 'Lose 6 kg by June', '6', 'Lose 6 kg in a healthy way', 'weight on my scale · waist size', '4 workouts a week and 8,000 steps a day', 'more energy for my family and work', 'Good parameters: workouts, steps, water, sleep, meals cooked at home'],
      money: ['Money', 'Save AED 30,000 emergency fund by December', '30000', 'Build an emergency fund', 'AED 30,000 in a separate account', 'AED 2,500 a month on payday', 'peace of mind if income drops', 'Put it in its own account so it isn\'t spent'],
      prop: ['Property', 'Save AED 200,000 deposit by 2028', '200000', 'Buy my first investment property', 'deposit + 4% DLD saved', 'AED 6,000 a month + part of every bonus', 'rent paying me, not me paying rent', 'Off-plan needs only the booking amount first'],
      family: ['Family', '1 family day every week this year', '52', 'Spend real time with my family', '52 family days · 2 trips', 'Fridays with no phone', 'my kids remember time, not gifts', 'Count days, calls home and trips'],
      learn: ['Learning', 'Read 12 books this year', '12', 'Read one book a month', '12 books finished', '20 pages every night before bed', 'to think and earn better', 'Small daily habit, one number to count'],
      life: ['Lifestyle', 'Holiday in Japan by April', '15000', 'Take my family to Japan', 'AED 15,000 saved · tickets booked', 'AED 1,500 a month into a trip pot', 'a reward for a hard year', 'Save first, book when the pot is full'],
      give: ['Giving', 'Give AED 10,000 to my village school', '10000', 'Help my village school', 'AED 10,000 given · 1 visit', 'AED 800 a month', 'to give back where I started', 'Pick one cause and a yearly amount']
    }[cat] || (tp === 'pro' || cat === 'work' ? W : null);
    return E ? { n: E[0], g: E[1], a: E[2] || 'leave empty for a level goal', s: E[3], m: E[4], av: E[5], r: E[6], tip: E[7] } : null }
  function gcatOf(g) { if (g.cat) return g.cat; var t = String(g.text || ''), O = ['prop', 'work', 'health', 'family', 'learn', 'life', 'give', 'money']; for (var i = 0; i < O.length; i++) { var c = GCATS.filter(function (x) { return x[0] === O[i] })[0]; if (c[3].test(t)) return c[0] } return g.type === 'pro' ? 'work' : (g.unit && g.unit !== 'AED' ? 'learn' : 'money') }
  function cats(D, k) {
    css(); var all = [];
    if (D.goal && String(D.goal.text || '').trim() && !D.goal.done) all.push(D.goal);
    goalsList(D).forEach(function (g) { if (!g.done) all.push(g) });
    var n = {}; all.forEach(function (g) { var c = gcatOf(g); n[c] = (n[c] || 0) + 1 });
    var d = document.createElement('div'); d.className = 'ob-strip';
    // small boxes, 2 per row, each with a short line of what is inside (Sam, 9 Dec 2026)
    d.innerHTML = '<div class="ob-sl">🧭 Goal categories · tap one for ideas</div><div class="gcgrid">' + GCATS.map(function (c) { return '<button class="gcb" data-gcat="' + c[0] + '"><img class="gcim" alt="" decoding="async" src="' + GIMG + 'cat_' + c[0] + '.jpg"><span class="gch"><span class="gce">' + c[1] + '</span><b>' + c[2] + '</b>' + (n[c[0]] ? '<i>' + n[c[0]] + '</i>' : '') + '</span><small>' + c[4].slice(0, 3).map(function (x) { return x[1] }).join(' · ') + '</small></button>' }).join('') + '</div>';
    [].forEach.call(d.querySelectorAll('[data-gcat]'), function (b) { b.onclick = function () { catBox(D, k, b.getAttribute('data-gcat'), all) } });
    return d;
  }
  // a goal typed as just a number ("3000000") reads as a real goal (Sam, 11 Dec 2026)
  function gByTxt(g) { var b = String(g.by || g.year || ''); if (!b) return ''; var x = new Date(b.length === 4 ? b + '-12-01' : b + '-01'); return isNaN(x) ? b : x.toLocaleString('en-US', { month: 'short', year: 'numeric' }) }
  function gTitle(g) { var t = String(g.text || '').trim(), raw = t.replace(/aed|dhs?|dirhams?|[,\s]/gi, ''); if (!/^\d+(\.\d+)?[kmb]?$/i.test(raw)) return t;
    var n = parseFloat(raw), u = raw.slice(-1).toLowerCase(); n *= u === 'k' ? 1e3 : u === 'm' ? 1e6 : u === 'b' ? 1e9 : 1; if (+g.amt > 0 && !/[kmb]$/i.test(raw)) n = +g.amt || n;
    var un = g.unit && g.unit !== 'AED' ? ' ' + g.unit : '', amt = un ? Math.round(n).toLocaleString('en-US') + un : 'AED ' + Math.round(n).toLocaleString('en-US'), by = gByTxt(g);
    return (un ? 'Reach ' : (gcatOf(g) === 'prop' ? 'Own property worth ' : 'Grow my wealth to ')) + amt + (by ? ' by ' + by : '') }
  function catBox(D, k, id, all) {
    var c = GCATS.filter(function (x) { return x[0] === id })[0]; if (!c) return; css();
    var mine = all.filter(function (g) { return gcatOf(g) === id });
    var m = document.createElement('div'); m.className = 'ob-wel';
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">' + c[1] + ' ' + esc(c[2]) + '</h2>' +
      (mine.length ? '<div class="lbl">My goals here · ' + mine.length + '</div>' + mine.map(function (g) { var p = -1, tr = {}; if (+g.amt > 0 && window.GPLAN) { try { tr = GPLAN.track(D, g) || {} } catch (e) {} p = Math.max(0, Math.min(100, Math.round((+tr.got || 0) / +g.amt * 100))) }
        var b = gByTxt(g), info = [g.type === 'pro' ? '💼 Work' : '🏠 Personal'];
        if (+g.amt > 0 && (!g.unit || g.unit === 'AED')) info.push('Target AED ' + Math.round(+g.amt).toLocaleString('en-US')); else if (+g.amt > 0) info.push('Target ' + Math.round(+g.amt).toLocaleString('en-US') + ' ' + g.unit);
        if (b) info.push('By ' + b); if (p >= 0) info.push(p + '% done');
        if (p >= 0 && p < 100 && (!g.unit || g.unit === 'AED')) { var bb = String(g.by || g.year || ''), d = bb.length === 4 ? new Date(+bb, 11, 31) : new Date(bb + '-28'); if (!isNaN(d)) { var n = new Date(), mo = Math.max(1, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth() + 1); info.push('Need AED ' + Math.round(+g.amt * (1 - p / 100) / mo).toLocaleString('en-US') + '/month') } }
        return '<div class="li" style="display:block"><b class="notranslate">' + esc(gTitle(g)) + '</b><br><small class="sub">' + esc(info.join(' · ')) + '</small></div>' }).join('') : '<p class="sub" style="text-align:center">No goals here yet. Pick an idea to start one.</p>') +
      '<div class="lbl" style="margin-top:12px">💡 Goal ideas · tap one</div><div class="gidea">' + c[4].map(function (x, i) { return '<button data-gi="' + i + '"><img class="gii" loading="lazy" alt="" src="' + GIMG + (x[6] || id + '_' + i) + '.jpg"><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></button>' }).join('') + '</div>' +
      '<button class="btn ghost full" data-gown style="margin-top:10px">✍️ Write my own goal here</button>' +
      '<div style="text-align:center;margin-top:10px"><a href="#" data-gcx class="sub" style="color:#9FB2CF">Close</a></div></div>';
    document.body.appendChild(m);
    m.querySelector('[data-gcx]').onclick = function (e) { e.preventDefault(); m.remove() };
    m.onclick = function (e) { if (e.target === m) m.remove() };
    [].forEach.call(m.querySelectorAll('[data-gi]'), function (b) { b.onclick = function () { var gi = +b.getAttribute('data-gi'), x = c[4][gi]; m.remove();
      var next = function () { addGoal(D, k, null, { type: x[4], text: x[2], unit: x[3] || 'AED', amt: +((x[2].match(/(\d[\d,]*)/) || [])[1] || '').replace(/,/g, '') || '', cat: id, tip: x[5] || 'Change the words and the number to make it yours.' }) };
      if (id === 'learn' && gi === 0) books(next); else if (id === 'prop' && [0, 1, 3, 4].indexOf(gi) >= 0) propNeeds(D, x[1], next); else next() } });
    m.querySelector('[data-gown]').onclick = function () { m.remove(); addGoal(D, k, null, { type: id === 'work' ? 'pro' : 'per', text: '', cat: id }) };
  }
  // one long "Set a goal" button under the guide: pick Personal or Professional, then any category and sub-category from one list (Sam, 26 Dec 2026)
  function setBox(D, k) {
    css(); var tp = null, m = document.createElement('div'); m.className = 'ob-wel';
    var opts = '<option value="">Choose a category and goal…</option>' + GCATS.map(function (c) { return '<optgroup label="' + c[1] + ' ' + esc(c[2]) + '">' + c[4].map(function (x, i) { return '<option value="' + c[0] + ':' + i + '">' + x[0] + ' ' + esc(x[1]) + '</option>' }).join('') + '<option value="' + c[0] + ':own">✍️ My own ' + esc(c[2].toLowerCase()) + ' goal</option></optgroup>' }).join('');
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">➕ Set a goal</h2><p class="sub" style="text-align:center">1. Is it about your life or your work?</p>' +
      '<div class="ob-ch" style="display:flex;gap:8px;margin:10px 0"><button type="button" data-st="per" style="flex:1;padding:14px 8px">🏠 Personal<br><small style="font-weight:600;opacity:.8">home, family, health, savings</small></button><button type="button" data-st="pro" style="flex:1;padding:14px 8px">💼 Professional<br><small style="font-weight:600;opacity:.8">career, sales, team, business</small></button></div>' +
      '<label class="lbl" for="sgsel">2. Pick a category and goal</label><select class="sel" id="sgsel" style="width:100%">' + opts + '</select>' +
      '<button class="btn full" data-sgo style="margin-top:14px">Next ›</button>' +
      '<div style="text-align:center;margin-top:10px"><a href="#" data-sgx class="sub" style="color:#9FB2CF">Close</a></div></div>';
    document.body.appendChild(m);
    var close = function () { m.remove() };
    m.querySelector('[data-sgx]').onclick = function (e) { e.preventDefault(); close() };
    m.onclick = function (e) { if (e.target === m) close() };
    [].forEach.call(m.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { tp = b.getAttribute('data-st'); [].forEach.call(m.querySelectorAll('[data-st]'), function (x) { x.classList.toggle('on', x === b) }) } });
    m.querySelector('[data-sgo]').onclick = function () {
      var v = m.querySelector('#sgsel').value;
      if (!tp) { alert('Choose Personal or Professional first.'); return }
      if (!v) { alert('Pick a category and goal from the list.'); return }
      var id = v.split(':')[0], gi = v.split(':')[1], c = GCATS.filter(function (x) { return x[0] === id })[0]; close();
      if (gi === 'own') { addGoal(D, k, null, { type: tp, text: '', cat: id }); return }
      gi = +gi; var x = c[4][gi];
      var next = function () { addGoal(D, k, null, { type: tp, text: x[2], unit: x[3] || 'AED', amt: +((x[2].match(/(\d[\d,]*)/) || [])[1] || '').replace(/,/g, '') || '', cat: id, tip: x[5] || 'Change the words and the number to make it yours.' }) };
      if (id === 'learn' && gi === 0) books(next); else if (id === 'prop' && [0, 1, 3, 4].indexOf(gi) >= 0) propNeeds(D, x[1], next); else next() };
  }
  function btEnd(app, k) {   // the Brian Tracy formula as a full card at the very end of both Goals tabs, just above the footer (Sam, 10 Dec 2026)
    var bt = k.card('<div class="h2">🏆 Brian Tracy Goal Formula</div><p class="sub">7 steps to reach any goal. Tap a step to learn it.</p>'); bt.classList.add('gbtz', 'full');
    var row = strip(k).querySelector('.ob-sr'); bt.appendChild(row);
    var last = function () { if (bt.parentNode === app && app.lastElementChild !== bt) app.appendChild(bt) }; setTimeout(last, 0); setTimeout(last, 500); setTimeout(function () { if (window.HSCROLL && innerWidth >= 1000) HSCROLL(row) }, 60);
    // phone: the 7 steps go down the card, one line each (Sam, 10 Dec 2026)
    if (!document.getElementById('btzcss')) { var st = document.createElement('style'); st.id = 'btzcss'; st.textContent = '@media (max-width:999px){.gbtz .ob-sr{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;overflow:visible!important;gap:8px!important;padding:4px 0!important}.gbtz .ob-sr button{width:100%!important;max-width:none!important;flex:none!important;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;text-align:left!important;justify-content:flex-start!important;font-size:clamp(11.5px,3.2vw,14.5px)!important;padding:10px 12px!important;letter-spacing:-.01em}}'; document.head.appendChild(st) } }
  function strip(k) {
    css(); var d = document.createElement('div'); d.className = 'ob-strip';
    d.innerHTML = '<div class="ob-sl">🏆 Brian Tracy Goal Formula</div><div class="ob-sr">' + BT.map(function (x, i) { return '<button data-bts="' + i + '"><b>' + (i + 1) + '</b> ' + x[0] + ' ' + x[1] + '</button>' }).join('') + '</div>';
    [].forEach.call(d.querySelectorAll('[data-bts]'), function (b) { b.onclick = function () { stepBox(+b.getAttribute('data-bts'), k) } });
    return d;
  }
  CSS += '.gcard{background:linear-gradient(160deg,rgba(24,40,72,.9),rgba(12,22,42,.9));border:1px solid rgba(243,220,151,.22);border-radius:18px;padding:14px 14px 12px;margin:12px 0;box-shadow:0 6px 18px rgba(0,0,0,.25)}.gcard.gmain{border-color:#ffd23f;box-shadow:0 0 0 1px rgba(255,210,63,.35),0 8px 22px rgba(255,210,63,.12)}.gcard.gdone{opacity:.85}' +
    '.gtop{display:flex;gap:8px;align-items:center;margin-bottom:6px}.gnum{background:#ffd23f;color:#08142a;font:900 12px Montserrat,system-ui;letter-spacing:.08em;padding:4px 10px;border-radius:999px}.gstar{color:#ffd23f;font:800 12px Montserrat,system-ui}' +
    '.gtitle{display:block;color:#fff;font:800 19px/1.3 Montserrat,system-ui,sans-serif}.gstrike{text-decoration:line-through}.gmeta{display:block;margin-top:4px;font-size:13.5px}' +
    '.gbar{height:10px;border-radius:8px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:10px}.gbar i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#3ce6d2,#ffd23f)}.gbarl{display:flex;justify-content:space-between;margin-top:5px;font-size:13px;color:#AFC0D8}.gbarl b{color:#ffd23f;font-size:15px}' +
    '.gquick{gap:8px;margin-top:10px}.gquick .btn{flex:1}.gmore{margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,.12);font-size:16px;line-height:1.5}.gmore .sub,.gmore small{font-size:14.5px}.gmore table{font-size:13px;width:100%;border-collapse:collapse}.gmore td,.gmore th{padding:3px 4px;vertical-align:top}';
  CSS += '.gcim{border-bottom:0!important;margin-bottom:-18px!important}.gbim,.gcim{-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}.gbimw:after{display:none}.gbox .gbh{margin-top:-30px!important}.gcgrid .gch{position:relative;z-index:1}'+'.gbim,.gcim{background:linear-gradient(135deg,#1b2b4f,#0c1426 60%,#3a2f12)}'+'.gseg.full{max-width:560px}@media (min-width:1000px){.gboxes{gap:16px}.gboxes .gbim{aspect-ratio:16/7}.gbin>b{font-size:18px!important}.gbox .gbn{font-size:13px}.gbox .gbc,.gby{font-size:13px!important}.gpm{font-size:13.5px!important}.gring{width:56px;height:56px}}'+'.gbin>b{font:800 15px/1.3 Montserrat,system-ui;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;flex:1}.gtag{white-space:nowrap}.gboxes .gbox{padding:0;overflow:hidden;gap:0}.gbimw{display:block;position:relative}.gbim{width:100%;aspect-ratio:16/8;object-fit:cover;display:block}.gbimw:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(12,20,38,.9))}.gbin{display:flex;flex-direction:column;gap:6px;padding:8px 12px 12px;flex:1}.gbox .gbh{margin-top:-26px;position:relative;z-index:1}.gpm{font:800 11.5px Montserrat,system-ui;color:#ffd23f;border-top:1px dashed rgba(255,255,255,.14);padding-top:6px}'+'.gcgrid>button.gcb{padding:0 0 12px;overflow:hidden}.gcgrid .gch,.gcgrid small{padding:0 12px}.gcim{width:100%;aspect-ratio:16/8;object-fit:cover;display:block;margin-bottom:2px;border-bottom:1px solid rgba(243,220,151,.25)}.gidea button .gii{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;margin-bottom:4px}.gbox{background-size:cover;background-position:center}.gbf{display:flex;align-items:center;gap:8px;margin-top:auto}.gring{width:46px;height:46px;flex:none}.gring text{fill:#fff;font:900 11px Montserrat,system-ui}.gbm2{display:flex;flex-direction:column;gap:3px;min-width:0}.gtag{font:800 11px Montserrat,system-ui;border-radius:999px;padding:2px 8px;align-self:flex-start}.gtag.ok{background:rgba(60,230,210,.16);color:#3ce6d2}.gtag.bh{background:rgba(255,143,176,.16);color:#ff8fb0}.gtag.new{background:rgba(159,178,207,.16);color:#c9d3e6}.gby{font:600 11px Montserrat,system-ui;color:#b9c3d6}.gpm{font:700 11px Montserrat,system-ui;color:#ffd23f}'+'.gseg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 12px 4px;padding:5px;border-radius:999px;background:#0c1426;border:1px solid rgba(243,220,151,.3)}.gseg button{border:0;border-radius:999px;padding:12px 8px;background:transparent;color:#c9d3e6;font:800 15px Montserrat,system-ui;cursor:pointer}.gseg button.on{background:linear-gradient(135deg,#F3DC97,#ffd23f);color:#08142a}.gseg i{font-style:normal;background:#08142a;color:#ffd23f;border-radius:999px;padding:0 7px;font:900 11px/18px Montserrat,system-ui;margin-left:4px}.gseg button:not(.on) i{background:#ffd23f;color:#08142a}'+'.gboxes{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gbox{display:flex;flex-direction:column;align-items:stretch;gap:6px;text-align:left;padding:12px;border-radius:16px;border:1px solid rgba(243,220,151,.3);background:linear-gradient(160deg,#18284a,#0c1426);color:#fff;cursor:pointer;min-height:132px}.gbox[hidden]{display:none}.gbox.gbmain{border-color:#ffd23f;box-shadow:0 0 0 1px #ffd23f,0 6px 22px rgba(255,210,63,.18)}.gbh{display:flex;justify-content:space-between}.gbn{font:900 11px Montserrat,system-ui;letter-spacing:.08em;color:#ffd23f}.gbc{font:600 11.5px Montserrat,system-ui;color:#9fb2cf}.gbox>b{font:800 14.5px/1.3 Montserrat,system-ui;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;flex:1}.gbox .gbar{height:6px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden;display:block}.gbox .gbar i{display:block;height:100%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)}.gbp{display:flex;justify-content:space-between;font:600 11.5px Montserrat,system-ui;color:#b9c3d6}.gbp b{color:#3ce6d2}.gsheet>div{max-height:88vh;overflow:auto}@media (min-width:1000px){.gsheet>div{max-width:min(1100px,94vw)!important;width:94vw!important}.gsheet .fp-t{font-size:14px}.gsheet .fp-t th,.gsheet .fp-t td{white-space:nowrap;padding:6px 10px}}.fp-t th,.fp-t td{white-space:nowrap}.gbtz{margin-top:18px}'+'.gcgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.gcgrid button{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:12px;border-radius:16px;border:1px solid rgba(243,220,151,.35);background:linear-gradient(160deg,#16213a,#0c1426);color:#fff;cursor:pointer;min-height:92px}.gcgrid button:active{transform:scale(.98)}.gcgrid .gch{display:flex;align-items:center;gap:7px;width:100%}.gcgrid .gce{font-size:22px}.gcgrid b{font:800 14px/1.2 Montserrat,system-ui;flex:1}.gcgrid i{font-style:normal;background:#ffd23f;color:#08142a;border-radius:999px;padding:0 7px;font:900 11px/18px Montserrat,system-ui}.gcgrid small{font:500 12px/1.35 Montserrat,system-ui;color:#b9c3d6}'+'.gcats button{display:inline-flex;align-items:center;gap:6px}.gcats .gce{font-size:18px}.gcats i{font-style:normal;background:#ffd23f;color:#08142a;border-radius:999px;padding:0 7px;font:900 11px/18px Montserrat,system-ui}.gidea{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gidea button{background:#0f1d36;border:1px solid rgba(243,220,151,.3);border-radius:14px;color:#fff;padding:10px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;font-family:Montserrat,system-ui,sans-serif}.gidea button span{font-size:22px}.gidea button b{font-size:14px}.gidea button small{font-size:11.5px;color:#AFC0D8;line-height:1.3}';
  // Bigger, easier-to-read GOAL 1 / GOAL 2 labels on the goal boxes (Sam, 10 Dec 2026)
  CSS += '.gbox .gbh{margin-top:-36px!important;align-items:center}.gbox .gbn{font:900 clamp(12px,3.6vw,16px)/1 Montserrat,system-ui!important;letter-spacing:.04em;white-space:nowrap;flex:none;color:#ffd23f;background:rgba(8,16,32,.78);border:1px solid rgba(255,210,63,.45);border-radius:999px;padding:6px 12px;text-shadow:0 1px 3px rgba(0,0,0,.6)}.gbox .gbs{font-size:20px}@media (min-width:1000px){.gbox .gbn{font-size:19px!important;padding:7px 14px}}';
  CSS += '.gbtns .btn{width:100%;min-height:52px;white-space:normal;line-height:1.2;padding:8px 6px!important;display:flex;align-items:center;justify-content:center;text-align:center}';
  CSS += '.ob-strip{margin:8px 16px 0;grid-column:1/-1;min-width:0}.ob-sl{color:#F3DC97;font:800 12px Montserrat,system-ui,sans-serif;letter-spacing:.06em;margin:0 2px 6px}.ob-sr{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 6px}.ob-sr::-webkit-scrollbar{display:none}.ob-sr button{flex:0 0 auto;border:1px solid rgba(243,220,151,.4);background:rgba(255,210,63,.08);color:#fff;font:700 13px Montserrat,system-ui,sans-serif;border-radius:20px;padding:8px 12px;cursor:pointer;white-space:nowrap}.ob-sr button b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#ffd23f;color:#0b1222;font-size:11px;margin-right:4px}.ob-sr button:hover{border-color:#ffd23f}.ob-sbx>div{max-width:460px}';
  function retest(k) { RT = true; TA = {}; TI = 0; k.go('home'); setTimeout(function () { var e = document.getElementById('honb'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 80) }
  function editProfile(k) { EP = true; RT = false; k.go('home'); setTimeout(function () { var e = document.getElementById('honb'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 80) }
  // ---------- My goals: any number of goals, each Personal or Professional ----------
  // deleted goals stay deleted, even if an older copy comes back from another device or the server (Sam, 10 Dec 2026)
  function gdel(D) { var L = D.gdel = D.gdel || []; try { (JSON.parse(localStorage.getItem('pl_gdel') || '[]')).forEach(function (x) { if (L.indexOf(x) < 0) L.push(x) }) } catch (e) {} return L }
  function goalsList(D) { var X = gdel(D); D.goals = D.goals || []; if (X.length && D.goals.some(function (g) { return X.indexOf(g.id) >= 0 })) D.goals = D.goals.filter(function (g) { return X.indexOf(g.id) < 0 }); return D.goals }
  function stgOf(g) { var t = g && g.stg; return t && +t.amt > 0 && +g.amt > +t.amt ? { amt: +t.amt, n: t.n || '' } : null }
  // 🪜 one goal, two stages: the smaller goal becomes stage 1 of the bigger one (also from the goal meter, Sam 21 Dec 2026)
  function combine(D, k, bigId, smId) { var ids = [bigId, smId], real = function (id) { return id === 'main' ? D.goal : goalsList(D).filter(function (x) { return x.id === id })[0] }, big = real(ids[0]), sm = real(ids[1]); if (!big || !sm) return;
    if (D.gq && D.gq.sep) D.gq.sep = D.gq.sep.filter(function (p) { return p !== bigId + '|' + smId });
      if (!confirm('Combine into one goal?\n\n' + String(big.text || '').slice(0, 80) + '\n🪜 Stage 1: ' + String(sm.text || '').slice(0, 80) + ' (AED ' + Math.round(+sm.amt).toLocaleString('en-US') + ')\n\nThe AED ' + Math.round(+sm.amt).toLocaleString('en-US') + ' counts inside the AED ' + Math.round(+big.amt).toLocaleString('en-US') + ', not on top of it. After stage 1, only AED ' + Math.round(+big.amt - +sm.amt).toLocaleString('en-US') + ' more is needed.')) return;
      var stg = { amt: Math.round(+sm.amt), n: (String(sm.text || '').replace(/(AED|USD|\$)\s*[\d,.]+\s*[kKmM]?\s*/g, '').replace(/^\s*(of\s+)?/, '').trim() || String(sm.text || '')).slice(0, 80) };
      if (ids[1] === 'main') {   // the main goal keeps its place, its calendar and its dial: it becomes the bigger goal with stage 1 inside
        ['text', 'by', 'amt', 'unit'].forEach(function (f) { if (big[f] !== undefined) D.goal[f] = big[f] }); D.goal.year = +String(big.by || '').slice(0, 4) || D.goal.year; D.goal.stg = stg;
        if (window.GPLAN && GPLAN.clearCal) try { GPLAN.clearCal(D, big) } catch (e) {} dropGoal(D, big.id, big.text); D.goals = goalsList(D).filter(function (x) { return x !== big });
      } else { big.stg = stg; if (window.GPLAN && GPLAN.clearCal) try { GPLAN.clearCal(D, sm) } catch (e) {} dropGoal(D, sm.id, sm.text); D.goals = goalsList(D).filter(function (x) { return x !== sm }) }
      var keep = ids[1] === 'main' ? D.goal : big; if (window.GPLAN && keep.plan) try { GPLAN.autoPlan(D, ids[1] === 'main' ? Object.assign(D.goal, {}) : big) } catch (e) {}
      k.save(); if (window.FX && FX.win) FX.win('One goal, two stages 🪜', 'Stage 1: AED ' + Math.round(stg.amt).toLocaleString('en-US') + ' · then AED ' + Math.round(+keep.amt - stg.amt).toLocaleString('en-US') + ' more'); k.go('plan') }
  function dropGoal(D, id, text) {
    if (id !== 'main') { var X = gdel(D); if (X.indexOf(id) < 0) X.push(id); if (X.length > 300) X.splice(0, X.length - 300); try { localStorage.setItem('pl_gdel', JSON.stringify(X)) } catch (e) {} }
    var nm = String(text || '').trim().toLowerCase().slice(0, 70);
    if (D.flow && D.flow.goals) { D.flow.goals = D.flow.goals.filter(function (b) { return b.gid !== id && !(nm && String(b.name || '').trim().toLowerCase() === nm) }); if (D.flow.cur >= D.flow.goals.length) D.flow.cur = Math.max(0, D.flow.goals.length - 1) }
    if (D.dial && D.dial.gid === id) delete D.dial.gid;
    D.cal = (D.cal || []).filter(function (e) { return e.gid !== id || e.done });
  }
  // goals that came from the flowchart were filed by profession: property and money goals belong in Personal (Sam, 6 Dec 2026); also drop copies of the same goal
  function fixTypes(D) {
    var L = goalsList(D), seen = {}, ch = 0, mt = D.goal && String(D.goal.text || '').trim().toLowerCase();
    if (D.goal && D.goal.type === 'pro' && !D.goal.typeSet && window.GPLAN && GPLAN.kind({ text: D.goal.text, type: 'per' }) === 'money') { D.goal.type = 'per'; ch++ }
    D.goals = L.filter(function (g) { var t = String(g.text || '').trim().toLowerCase(); if (g.flow && (t === mt || seen[t])) { ch++; if (window.GPLAN) GPLAN.clearCal(D, g); return false } seen[t] = 1; return true });
    D.goals.forEach(function (g) { if (g.type === 'pro' && !g.typeSet && window.GPLAN && GPLAN.kind({ text: g.text, type: 'per' }) === 'money') { g.type = 'per'; ch++ } });
    return ch;
  }
  // goal achieved: what was bought goes into Portfolio as an asset, and the money comes out of where it was paid from (Sam, 7 Dec 2026)
  function port0(D) { D.port = D.port || { assets: [], debts: [], snaps: [], set: {} }; D.port.assets = D.port.assets || []; D.port.debts = D.port.debts || []; return D.port }
  var BKN = { prop: '🏠 Property', oth: '📈 Shares, crypto, business', sav: '🏦 Savings', me: '🎓 Invest in me', fam: '👨‍👩‍👧 Family', liv: '🧾 Living costs', fun: '🎁 Personal / treats' };
  function ldt() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function settle(D, g, fin) {
    var P = port0(D), t = String(g.text || ''), lt = t.toLowerCase(), s = window.GPLAN && GPLAN.src ? GPLAN.src(g) : null, T = Math.round(+g.amt || 0);
    var earned = s === 'comm' || s === 'deals' || /commission|bonus|earn|income|salary|award|employee of/.test(lt) || (s === 'nw' || s === 'nwg' || s === 'pas' || s === 'propN' || s === 'propV');
    var cat = /rolex|watch|patek|omega|cartier|audemars|ap /.test(lt) ? 'watch' : /car|vehicle|tesla|bmw|mercedes|porsche|range rover|land cruiser/.test(lt) ? 'car' : /gold|jewel/.test(lt) ? 'gold' : /land|plot/.test(lt) ? 'land' : /propert|apartment|villa|flat|house|home|studio|townhouse/.test(lt) ? 'prop' : /share|stock|crypto|bitcoin/.test(lt) ? 'shares' : /business|shop|company/.test(lt) ? 'biz' : 'other';
    var CATN = { prop: '🏠 Real estate', land: '🏞️ Land plot', watch: '⌚ Watch', car: '🚗 Vehicle', gold: '🪙 Gold / jewellery', shares: '📊 Shares / crypto', biz: '💼 Business', other: '📦 Other' };
    var banks = P.assets.map(function (a, i) { return { a: a, i: i } }).filter(function (x) { return x.a.cat === 'bank' }).sort(function (x, y) { return (+y.a.v || 0) - (+x.a.v || 0) });
    var opts = banks.map(function (x) { return ['b' + x.i, '🏦 ' + x.a.n + ' (AED ' + Math.round(+x.a.v || 0).toLocaleString('en-US') + ')'] });
    opts.push(['save', '🐷 My savings']); Object.keys(BKN).forEach(function (b) { opts.push(['sp_' + b, '🧩 My split: ' + BKN[b] + ' bucket']) }); opts.push(['debt', '💳 A loan (adds a debt in Portfolio)']); opts.push(['none', '— Nothing to pay (earned, not bought)']);
    var def = earned ? 'none' : s === 'debt' ? 'debt' : s === 'save' ? 'save' : /^sp_/.test(s || '') ? s : banks.length ? 'b' + banks[0].i : 'save';
    var m = document.createElement('div'); m.className = 'ob-wel';
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">🏆 Goal achieved</h2><p class="sub notranslate" style="text-align:center;color:#fff;font-weight:800">' + esc(t) + '</p>' +
      '<label class="sub" style="display:flex;gap:8px;align-items:center;margin-top:8px;color:#fff;font-weight:700"><input type="checkbox" id="stA"' + (earned ? '' : ' checked') + '> Add what I bought to my Portfolio as an asset</label>' +
      '<div id="stAw"><div class="grid2"><div><label class="lbl" for="stN">Asset name</label><input class="in" id="stN" value="' + esc(t.replace(/\b(buy|to buy|in \d+ months?|by \w+ \d{4})\b/gi, '').replace(/\s+/g, ' ').trim().slice(0, 60) || t) + '"></div><div><label class="lbl" for="stC">Type</label><select class="sel" id="stC">' + Object.keys(CATN).map(function (c) { return '<option value="' + c + '"' + (c === cat ? ' selected' : '') + '>' + CATN[c] + '</option>' }).join('') + '</select></div></div>' +
      '<label class="lbl" for="stV">Value (AED)</label><input class="in" id="stV" inputmode="numeric" value="' + T + '"></div>' +
      '<label class="lbl" for="stF" style="margin-top:8px">💰 Paid from</label><select class="sel" id="stF">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === def ? ' selected' : '') + '>' + esc(o[1]) + '</option>' }).join('') + '</select>' +
      '<div id="stPw"><label class="lbl" for="stP">Amount paid (AED)</label><input class="in" id="stP" inputmode="numeric" value="' + (s === 'debt' ? Math.round(+g.loan || T) : T) + '"></div>' +
      '<div id="stLw"><label class="lbl" for="stE">Repay a month (AED)</label><input class="in" id="stE" inputmode="numeric" value="' + (+g.emi || '') + '"></div>' +
      '<div class="ob-tip" id="stPv" style="margin-top:10px"></div><button class="btn full" id="stOk" style="margin-top:10px">🏆 Mark achieved</button><div style="text-align:center;margin-top:8px"><a href="#" id="stX" class="sub" style="color:#9FB2CF">Cancel</a></div></div>';
    document.body.appendChild(m);
    var q = function (x) { return m.querySelector(x) }, n = function (x) { return Math.round(+String(q(x).value).replace(/[^\d.]/g, '') || 0) };
    var pv = function () { var f = q('#stF').value, a = q('#stA').checked, L = [];
      q('#stAw').style.display = a ? 'block' : 'none'; q('#stPw').style.display = f === 'none' ? 'none' : 'block'; q('#stLw').style.display = f === 'debt' ? 'block' : 'none';
      if (a) L.push('➕ <b>' + esc(q('#stN').value || t) + '</b> added to Portfolio · AED ' + n('#stV').toLocaleString('en-US'));
      if (f !== 'none') L.push((f === 'debt' ? '💳 New debt in Portfolio: ' : '➖ Taken out of ' + esc(q('#stF').selectedOptions[0].text.replace(/ \(AED.*$/, '')) + ': ') + 'AED ' + n('#stP').toLocaleString('en-US'));
      if (/^b\d+$/.test(f)) { var ba = P.assets[+f.slice(1)]; if (ba && n('#stP') > (+ba.v || 0)) L.push('<span style="color:#ff9f5a">⚠️ More than this account holds (AED ' + Math.round(+ba.v || 0).toLocaleString('en-US') + ')</span>') }
      q('#stPv').innerHTML = L.join('<br>') || 'Only marks the goal achieved.' };
    [].forEach.call(m.querySelectorAll('input,select'), function (e) { e.oninput = pv; e.onchange = pv }); pv();
    q('#stX').onclick = function (e) { e.preventDefault(); m.remove() };
    q('#stOk').onclick = function () {
      var f = q('#stF').value, amt = n('#stP'), st = { at: ldt(), from: f, amt: f === 'none' ? 0 : amt };
      if (q('#stA').checked) { var as = { n: (q('#stN').value || t).trim().slice(0, 60), cat: q('#stC').value, v: n('#stV'), r: 0, at: ldt(), goal: g.id || 'main' }; P.assets.push(as); st.asset = 1 }
      if (/^b\d+$/.test(f)) { var ba = P.assets[+f.slice(1)]; if (ba) { ba.v = (+ba.v || 0) - amt; st.acc = ba.n } }
      else if (f === 'save') { D.money = D.money || {}; D.money.saved = D.money.saved || []; D.money.saved.push({ m: ldt().slice(0, 7), amt: -amt, goal: g.id || 'main', n: t }) }
      else if (/^sp_/.test(f)) { D.grow = D.grow || {}; D.grow.log = D.grow.log || []; var pr = {}; pr[f.slice(3)] = -amt; D.grow.log.push({ id: 'goal-' + (g.id || 'main'), amt: -amt, parts: pr, at: ldt(), spend: 1, goal: g.id || 'main' }) }
      else if (f === 'debt') { P.debts.push({ n: 'Loan: ' + t.slice(0, 50), cat: 'loan', bal: amt, base: amt, rate: 0, pay: n('#stE'), at: ldt(), goal: g.id || 'main' }); if (g.src === 'debt') g.loanTaken = 1 }
      g.settled = st; m.remove(); fin();
    };
  }
  function unsettle(D, g) {   // "Not yet": put everything back
    var st = g.settled; if (!st) return; var P = port0(D), gid = g.id || 'main';
    if (st.asset) { for (var i = P.assets.length - 1; i >= 0; i--) if (P.assets[i].goal === gid) { P.assets.splice(i, 1); break } }
    if (st.acc) { var ba = P.assets.filter(function (a) { return a.n === st.acc && a.cat === 'bank' })[0]; if (ba) ba.v = (+ba.v || 0) + (+st.amt || 0) }
    if (st.from === 'save' && D.money && D.money.saved) D.money.saved = D.money.saved.filter(function (x) { return x.goal !== gid });
    if (/^sp_/.test(st.from || '') && D.grow && D.grow.log) D.grow.log = D.grow.log.filter(function (x) { return !(x.spend && x.goal === gid) });
    if (st.from === 'debt') P.debts = P.debts.filter(function (x) { return x.goal !== gid });
    delete g.settled;
  }
  function goals(D, k) {
    if (D.goal && String(D.goal.text || '').trim() && !+D.goal.amt && window.GPLAN) { var pt0 = GPLAN.parseTarget(D.goal.text); if (pt0.amt) { D.goal.amt = pt0.amt; D.goal.unit = pt0.unit; k.save() } }
    if (fixTypes(D)) k.save();
    css(); var L = goalsList(D), main = D.goal && String(D.goal.text || '').trim() ? { id: 'main', type: D.goal.type || (window.GPLAN && GPLAN.kind({ text: D.goal.text, type: 'per' }) === 'money' ? 'per' : ltype(D)), text: D.goal.text, by: String(D.goal.by || D.goal.year || ''), src: D.goal.src, loan: D.goal.loan, emi: D.goal.emi, loanTaken: D.goal.loanTaken, amt: D.goal.amt, unit: D.goal.unit, src: D.goal.src, done: D.goal.done, main: 1 } : null;
    var all = (main ? [main] : []).concat(L);
    // Sam (9 Dec 2026): each goal is a clean numbered card: title, target, one progress bar and the next step; the details open with "Read more"
    var gOpen = window.__gOpen = window.__gOpen || {}, gNo = function (x) { return all.filter(function (y) { return !y.done }).indexOf(x) + 1 || '' };
    var gBar = function (x) { var g = x.main ? D.goal : x; if (x.done || !(+g.amt > 0) || !window.GPLAN) return ''; var tr = {}; try { tr = GPLAN.track(D, g) || {} } catch (e) {}
      var got = +tr.got || 0, pc = Math.max(0, Math.min(100, Math.round(got / +g.amt * 100))), u = g.unit || 'AED', fm = function (n) { return u === 'AED' ? 'AED ' + Math.round(n).toLocaleString('en-US') : Math.round(n).toLocaleString('en-US') + ' ' + esc(u) };
      var sg = stgOf(g), sp = sg ? Math.round(sg.amt / +g.amt * 100) : 0;
      return '<div class="gbar" style="position:relative"><i style="width:' + pc + '%"></i>' + (sg ? '<b title="Stage 1" style="position:absolute;top:-3px;bottom:-3px;left:' + sp + '%;width:3px;background:#fff;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.35)"></b>' : '') + '</div><div class="gbarl"><b>' + pc + '%</b><span>' + fm(got) + ' of ' + fm(+g.amt) + '</span></div>' +
        (sg ? '<small class="sub" style="display:block;margin-top:2px">' + (got >= sg.amt ? '✅ Stage 1 done' : '🪜 Stage 1') + (sg.n ? ' · ' + esc(sg.n) : '') + ': ' + fm(sg.amt) + (got >= sg.amt ? ' · now ' + fm(+g.amt - got) + ' to go' : ', then ' + fm(+g.amt - sg.amt) + ' more') + '</small>' : '') + comboOffer(x, g) };
    // two money goals ending the same year, one inside the other (600K inside 700K): one goal with a first stage, never added together (Sam, 19 Dec 2026)
    var realOf = function (x) { return x.main ? D.goal : x }, endY = function (g) { return String(g.by || g.year || '').slice(0, 4) };
    var comboOffer = function (x, g) { if (x.done || stgOf(g) || (g.unit || 'AED') !== 'AED' || !(+g.amt > 0)) return '';
      var o = all.filter(function (y) { var h = realOf(y); return y !== x && !y.done && ((D.gq && D.gq.sep) || []).indexOf(x.id + '|' + y.id) < 0 && !stgOf(h) && (h.unit || 'AED') === 'AED' && +h.amt > 0 && +h.amt < +g.amt && endY(h) === endY(g) && (y.type === x.type || (window.GQ && GQ.kind && GQ.kind(h) === 'earn' && GQ.kind(g) === 'earn')) })[0];
      return o ? '<button class="btn ghost sm full" style="margin-top:6px" data-gcb="' + x.id + '|' + o.id + '">🔗 Make “' + esc(String(o.text || '').slice(0, 40)) + '” stage 1 of this goal</button>' : '' };
    var row = function (x) {
      return '<div data-grow="' + x.id + '" class="gcard' + (x.main ? ' gmain' : '') + (x.done ? ' gdone' : '') + '"><div class="gtop"><span class="gnum">' + (x.done ? '🏆' : 'GOAL ' + gNo(x)) + '</span>' + (x.main ? '<span class="gstar">⭐ Main goal</span>' : '') + '</div><div style="' + (x.done ? 'opacity:.75' : '') + '"><b class="gtitle notranslate' + (x.done ? ' gstrike' : '') + '">' + esc(x.text) + '</b><small class="sub gmeta">' + (x.type === 'pro' ? '💼 Professional' : '🏠 Personal') + (x.by ? ' · By ' + esc(/^\d{4}-\d{2}$/.test(String(x.by)) ? new Date(+String(x.by).slice(0, 4), +String(x.by).slice(5, 7) - 1, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' }) : String(x.by)) : '') + (x.amt ? ' · Target ' + ((x.unit || 'AED') === 'AED' ? 'AED ' + Number(x.amt).toLocaleString('en-US') : Number(x.amt).toLocaleString('en-US') + ' ' + esc(x.unit)) : '') + (x.done ? ' · 🏆 Achieved ' + esc(String(x.done)) : '') + '</small>' + gBar(x) + '</div>' + (x.done ? '' : '<div class="row gquick"><button class="btn sm" data-mgb="' + x.id + '">🧩 ' + ((x.main ? D.goal : x).plan ? 'My steps' : 'Break it down') + '</button><button class="btn ghost sm gmorebtn" data-gmore="' + x.id + '">' + (gOpen[x.id] ? 'Show less ▴' : 'Read more ▾') + '</button></div>') +
        (window.FOCUS ? FOCUS.html(D, x) : '') + '<div class="gmore"' + (gOpen[x.id] || x.done ? '' : ' hidden') + '>' + (!x.done && window.GPLAN && !(x.main ? D.goal : x).lad ? GPLAN.summary(x.main ? D.goal : x, D) : '') + (!x.done && window.GFUND ? GFUND.line(D, x.main ? D.goal : x) : '') + (!x.done && window.LVL && (x.main ? D.goal : x).lad ? LVL.html(D, x.main ? D.goal : x) : !x.done && window.FLOWP && !(x.main ? D.goal : x).port ? FLOWP.html(D, x.main ? D.goal : x) : '') +
        (x.done || !window.GPLAN ? '' : '<div class="gbtns" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px"><button class="btn ghost sm" style="flex:1" data-mgc="' + x.id + '">🧠 ' + ((x.main ? D.goal : x).coach ? 'Formula & stages' : 'Goal coach') + '</button>' + (window.FLOWP ? '<button class="btn ghost sm" style="flex:1" data-mfp="' + x.id + '">📐 My flow</button><button class="btn ghost sm" style="flex:1" data-mfl="' + x.id + '">➕ My numbers</button>' : '') + (+(x.main ? D.goal : x).amt && GPLAN.src(x.main ? D.goal : x) === 'alloc' ? '<button class="btn ghost sm" style="flex:1" data-mgl="' + x.id + '">💰 Put money in</button>' : +(x.main ? D.goal : x).amt && !GPLAN.track(D, x.main ? D.goal : x).auto ? '<button class="btn ghost sm" style="flex:1" data-mgl="' + x.id + '">➕ Log progress</button>' : '') + ((x.main ? D.goal : x).coach ? '<button class="btn ghost sm" style="flex:1" data-mgf="' + x.id + '">🗺️ Flowchart</button>' : '') + '</div>') +
        '<div class="row" style="gap:6px;margin-top:8px">' + (x.done ? '<button class="btn ghost sm" style="flex:1" data-mgd="' + x.id + '">↺ Not yet</button>' : (x.main ? '' : '<button class="btn ghost sm" data-mup="' + x.id + '" title="Move up" aria-label="Move up">▲</button><button class="btn ghost sm" data-mdn="' + x.id + '" title="Move down" aria-label="Move down">▼</button>') + '<button class="btn sm" style="flex:1" data-mgd="' + x.id + '">🏆 Achieved</button><button class="btn ghost sm" style="flex:1" data-mge="' + x.id + '">✏️ Edit</button>') + '<button class="btn ghost sm" style="flex:1" data-mgx="' + x.id + '">🗑 Delete</button></div></div></div>' };
    // goals already set elsewhere in the Planner show here too, each opens where it lives
    var LK = { per: [], pro: [] }, ymF = function (b) { var x = new Date(String(b) + '-01'); return isNaN(x) ? String(b || '') : x.toLocaleString('en-US', { month: 'short', year: 'numeric' }) }, A = function (n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en-US') };
    var PG = window.GPLAN ? GPLAN.portGoals(D) : [];
    ((D.grow && D.grow.fam) || []).forEach(function (g) { LK.per.push(['👨‍👩‍👧', g.t, (g.who && g.who !== 'Me' ? g.who + ' · ' : '') + A(g.saved) + ' of ' + A(g.amt) + ' · family goal', 'money']) });
    try { if (window.PORT && PORT.pin) { var pi = PORT.pin(D); if (pi && pi.name && pi.when) LK.per.push(['🏁', pi.name, 'My number · ' + (PORT.ym ? PORT.ym(pi.m) : ''), 'future']) } } catch (e) {}
    if (false) LK.pro.push(['🎯', (D.plan.pro === 'general' ? 'Earn ' : 'Close ') + A(D.plan.target) + (D.plan.pro === 'realestate' ? ' commission' : '') + ' in ' + new Date().getFullYear(), 'Yearly target · Goal Meter', 'plan']);
    var lrow = function (x, i, t) { return '<div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)" class="row"><span style="flex:1;min-width:0"><b style="color:#fff" class="notranslate">' + x[0] + ' ' + esc(x[1]) + '</b><br><small class="sub">' + esc(x[2]) + '</small></span><button class="btn ghost sm" style="flex:none" data-mgo="' + x[3] + '">Open ›</button></div>' };
    var prow = function (g) {   // a money goal from Portfolio: progress from cash + money coming in, plan it like any goal
      return '<div data-pgr="' + g.id + '" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)"><b style="color:#fff" class="notranslate">💰 ' + esc(g.n) + '</b><br><small class="sub">🏠 Personal · money goal in Portfolio' + (g.by ? ' · By ' + ymF(g.by) : '') + ' · Target ' + A(g.amt) + '</small>' + (window.GPLAN ? GPLAN.summary(g, D) : '') +
        '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn ' + (g.plan ? 'ghost ' : '') + 'sm" style="flex:1" data-pgp="' + g.id + '">' + (g.plan ? '🧩 My steps' : '✨ Plan it for me') + '</button><button class="btn ghost sm" style="flex:1" data-mgo="port">✏️ Edit in Portfolio ›</button></div></div>' };
    // each group shows its first 3 goals; the rest open with "More goals"; a drop-down at the top jumps to any goal (Sam, 8 Dec 2026)
    var MGO = [], mgi = 0;
    var sec = function (t, lab) { var g = all.filter(function (x) { return x.type === t && !x.done }), pg = t === 'per' ? PG : [];
      var it = g.map(function (x, i) { return [row(x, i), x.text] }).concat(pg.map(function (x) { return [prow(x), x.n] })).concat(LK[t].map(function (x, i) { return [lrow(x, i, t), x[1]] })), n = it.length;
      var html = it.map(function (q, i) { var id = 'mgi' + (mgi++); MGO.push([id, (t === 'per' ? '🏠 ' : '💼 ') + String(q[1] || '').slice(0, 70), t]); return (i === 3 ? '<div class="mg-more" data-mgm="' + t + '" style="display:none">' : '') + '<div id="' + id + '">' + q[0] + '</div>' }).join('') + (n > 3 ? '</div><button type="button" class="btn ghost sm" data-mgt="' + t + '" style="margin-top:8px">More goals (' + (n - 3) + ') ›</button>' : '');
      return '<div class="lbl" style="margin-top:12px">' + lab + ' · ' + n + '</div>' + (n ? html : '<p class="sub" style="font-size:12.5px">None yet.</p>') };
    var dn = all.filter(function (x) { return x.done });
    var c = k.card('<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">🎯 My goals</div><button class="btn sm" id="gna">➕ Add a new goal</button></div><p class="sub">Your personal and professional goals in one place. Each one: what you want, a number and a date.</p>' + (window.STARTER ? '<button class="btn ghost sm full" id="gstart" style="margin:0 0 10px">✨ Starter goals for my profession (1, 3, 5 & 10 years)</button>' : '') + (function () { var a = sec('per', '🏠 Personal'), b = sec('pro', '💼 Professional'); return (MGO.length > 1 ? '<select class="sel" id="mgsel" style="margin:8px 0 2px"><option value="">🔎 Go to one of my goals (' + MGO.length + ')…</option>' + MGO.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>' }).join('') + '</select>' : '') + a + b })() +
      '<div class="lbl" style="margin-top:14px">🏆 Achieved goals · ' + dn.length + '</div>' + (dn.length ? dn.map(row).join('') : '<p class="sub" style="font-size:12.5px">Goals you mark 🏆 Achieved move here.</p>'));
    c.id = 'gpgoals';
    var find = function (id) { return id === 'main' ? main : L.filter(function (x) { return x.id === id })[0] };
    c.querySelector('#gna').onclick = function () { addGoal(D, k) };
    var gst = c.querySelector('#gstart'); if (gst) gst.onclick = function () { STARTER.run(D, k, (D.prof && D.prof.role) || '', function () { k.go('plan') }) };
    var moreOpen = function (t, on) { var m = c.querySelector('[data-mgm="' + t + '"]'), b = c.querySelector('[data-mgt="' + t + '"]'); if (!m) return; m.style.display = on ? '' : 'none'; if (b) b.textContent = on ? 'Show fewer ‹' : 'More goals (' + m.children.length + ') ›' };
    [].forEach.call(c.querySelectorAll('[data-mgt]'), function (b) { b.onclick = function () { var t = b.getAttribute('data-mgt'), m = c.querySelector('[data-mgm="' + t + '"]'); moreOpen(t, m && m.style.display === 'none') } });
    var sel = c.querySelector('#mgsel'); if (sel) sel.onchange = function () { var id = sel.value; if (!id) return; var e = document.getElementById(id); if (!e) return; var m = e.closest('.mg-more'); if (m) moreOpen(m.getAttribute('data-mgm'), true);
      e.scrollIntoView({ behavior: 'smooth', block: 'center' }); e.style.transition = 'box-shadow .4s'; e.style.borderRadius = '12px'; e.style.boxShadow = '0 0 0 3px #F3C448, 0 0 24px rgba(243,196,72,.55)'; setTimeout(function () { e.style.boxShadow = '' }, 2600); sel.value = '' };
    [].forEach.call(c.querySelectorAll('[data-pgp]'), function (b) { b.onclick = function () { var g = PG.filter(function (x) { return x.id === b.getAttribute('data-pgp') })[0]; if (!g) return; if (g.plan) GPLAN.wizard(D, g, k, function () { k.go('plan') }); else { var n = GPLAN.autoPlan(D, g, null); k.save(); if (window.FX && FX.win) FX.win('Planned ✨', n + ' steps on your calendar, no pop-up alerts'); k.go('plan') } } });
    [].forEach.call(c.querySelectorAll('[data-mgo]'), function (b) { b.onclick = function () { var t = b.getAttribute('data-mgo'); if (t === 'plan') { var e = document.querySelector('[data-gs]') || document.querySelector('.gm'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }) } else k.go(t) } });
    var real = function (id) { return id === 'main' ? D.goal : L.filter(function (x) { return x.id === id })[0] };
    [].forEach.call(c.querySelectorAll('[data-gmore]'), function (b) { b.onclick = function () { setTimeout(function () { fpArrows(b.closest('.gcard')) }, 60); var id = b.getAttribute('data-gmore'), box = b.closest('.gcard').querySelector('.gmore'), op = box.hidden; box.hidden = !op; gOpen[id] = op; b.textContent = op ? 'Show less ▴' : 'Read more ▾'; if (op) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } });
    [].forEach.call(c.querySelectorAll('[data-mgb]'), function (b) { b.onclick = function () { var g = real(b.getAttribute('data-mgb')); if (g) GPLAN.wizard(D, g, k, function (ok) { if (ok) k.go('plan') }) } });
    [].forEach.call(c.querySelectorAll('[data-mfp]'), function (b) { b.onclick = function () { var g = real(b.getAttribute('data-mfp')); if (!g) return; if (g.lad && window.LVL) LVL.start(D, g, k, function () { k.go('plan') }); else FLOWP.edit(D, g, k, function () { k.go('plan') }) } });
      if (window.LVL) LVL.bind(c, D, k, function (id) { return real(id) });
      [].forEach.call(c.querySelectorAll('[data-gfe]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var g = real(b.getAttribute('data-gfe')); if (g && window.GFUND) GFUND.setup(D, k, g, function () { k.go('plan') }) } });
    [].forEach.call(c.querySelectorAll('[data-mfl]'), function (b) { b.onclick = function () { var g = real(b.getAttribute('data-mfl')); if (g) FLOWP.log(D, g, k, function () { k.go('plan') }) } });
    [].forEach.call(c.querySelectorAll('[data-mgc]'), function (b) { b.onclick = function () { var g = real(b.getAttribute('data-mgc')); if (g) GPLAN.coach(D, g, k, function (ok) { if (ok && !g.plan) GPLAN.wizard(D, g, k, function () { k.go('plan') }); else k.go('plan') }) } });
    [].forEach.call(c.querySelectorAll('[data-mgf]'), function (b) { b.onclick = function () { var g = real(b.getAttribute('data-mgf')); if (g) GPLAN.toFlow(D, g, k) } });
    [].forEach.call(c.querySelectorAll('[data-grow]'), function (w) { [].forEach.call(w.querySelectorAll('[data-gst]'), function (a) { a.onclick = function (e) { e.preventDefault(); var g = real(w.getAttribute('data-grow')); if (!g || !g.coach) return; var st = g.coach.stages[+a.getAttribute('data-gst')]; st.done = st.done ? 0 : new Date().toISOString().slice(0, 10); k.save(); if (st.done && window.FX && FX.tick) FX.tick(); k.go('plan') } }) });
    [].forEach.call(c.querySelectorAll('[data-mgl]'), function (b) { b.onclick = function () { var g = real(b.getAttribute('data-mgl')); if (g) { GPLAN.logProgress(D, g, k); k.go('plan') } } });
    [].forEach.call(c.querySelectorAll('[data-mup],[data-mdn]'), function (b) { b.onclick = function () { var up = b.hasAttribute('data-mup'), id = b.getAttribute(up ? 'data-mup' : 'data-mdn'), Ls = goalsList(D), i = Ls.findIndex(function (x) { return x.id === id }), j = i + (up ? -1 : 1);
      while (j >= 0 && j < Ls.length && Ls[j].done) j += up ? -1 : 1;   // skip achieved goals
      if (i < 0 || j < 0 || j >= Ls.length) { if (window.FX && FX.toast) FX.toast(up ? 'Already at the top (the ⭐ main goal stays first)' : 'Already at the bottom'); return }
      var t = Ls[i]; Ls[i] = Ls[j]; Ls[j] = t; k.save(); k.go('plan'); setTimeout(function () { var e = document.querySelector('[data-grow="' + id + '"]'); if (e) e.scrollIntoView({ block: 'center' }) }, 150) } });
    [].forEach.call(c.querySelectorAll('[data-gcb]'), function (b) { b.onclick = function () { var ids = b.getAttribute('data-gcb').split('|'); combine(D, k, ids[0], ids[1]) } });
    [].forEach.call(c.querySelectorAll('[data-mge]'), function (b) { b.onclick = function () { addGoal(D, k, find(b.getAttribute('data-mge'))) } });
    [].forEach.call(c.querySelectorAll('[data-mgd]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-mgd'), g = id === 'main' ? D.goal : find(id); if (!g) return;
      var fin = function () { g.done = g.done ? 0 : (function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) })(new Date()); if (window.GPLAN) { if (g.done) GPLAN.clearCal(D, id === 'main' ? { id: 'main' } : g); else if (g.plan) GPLAN.autoPlan(D, g) } k.save(); if (g.done && window.FX && FX.win) FX.win('Goal achieved 🏆', g.text); k.go('plan') };
      if (g.done) { unsettle(D, g); fin(); return }
      if (+g.amt > 0 && (g.unit || 'AED') === 'AED') settle(D, g, fin); else fin() } });
    [].forEach.call(c.querySelectorAll('[data-mgx]'), function (b) { b.onclick = function () {
      var id = b.getAttribute('data-mgx'), gq = id === 'main' ? D.goal : find(id), nx0 = id === 'main' ? L.filter(function (x) { return !x.done })[0] : null, al = gq && (gq.alloc || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
      if (!confirm('Delete “' + String((gq && gq.text) || 'this goal').slice(0, 80) + '”?\n\nThis will also remove:\n• its steps and reminders in your Calendar\n• its flowchart board and its place on the goal dial\n• its progress and history' + (al ? '\n• the AED ' + Math.round(al).toLocaleString('en-US') + ' you gave it (it stays in your savings and accounts; only the link to this goal goes)' : '') + (id === 'main' ? (nx0 ? '\n\n“' + String(nx0.text).slice(0, 60) + '” becomes your main goal.' : '\n\nYou will have no main goal until you set a new one.') : '') + '\n\nYour assets, money and other goals are not changed. This can\'t be undone.')) return; if (window.GPLAN) GPLAN.clearCal(D, id === 'main' ? { id: 'main' } : { id: id }); var g0 = id === 'main' ? D.goal : find(id); dropGoal(D, id, g0 && g0.text);
      if (id === 'main') { var nx = L.filter(function (x) { return !x.done })[0] || L[0];
        if (nx) { var lv0 = D.goal.lv; ['text', 'by', 'type', 'typeSet', 'amt', 'unit', 'done', 'plan', 'coach', 'at', 'flow'].forEach(function (f) { if (nx[f] === undefined) delete D.goal[f]; else D.goal[f] = nx[f] }); D.goal.year = +String(nx.by || '').slice(0, 4) || D.goal.year; D.goal.lv = lv0;
          (D.cal || []).forEach(function (e) { if (e.gid === nx.id) e.gid = 'main' }); if (D.dial && D.dial.gid === nx.id) D.dial.gid = 'main'; if (D.flow && D.flow.goals) D.flow.goals.forEach(function (bd) { if (bd.gid === nx.id) bd.gid = 'main' }); D.goals = L.filter(function (x) { return x !== nx }) }
        else { D.goal.text = ''; D.goal.done = 0; D.goal.amt = undefined } }
      else D.goals = L.filter(function (x) { return x.id !== id });
      k.save(); k.go('plan') } });
    return c;
  }
  // ---------- extra help behind some goal ideas (Sam, 10 Dec 2026) ----------
  function fpArrows(root) {   // phone: gold ‹ › arrows on wide goal tables; computer: the sheet is wide enough to show it all (Sam, 10 Dec 2026)
    if (!root || !window.HSCROLL) return; [].forEach.call(root.querySelectorAll('.fp-t'), function (t) { var w = t.parentNode; if (w && w.scrollWidth > w.clientWidth + 4) HSCROLL(w) });
  }
  function pop(html) { css(); var m = document.createElement('div'); m.className = 'ob-wel gsheet'; m.innerHTML = '<div style="text-align:left"><div style="text-align:right"><button class="btn ghost sm" data-px>✕ Close</button></div>' + html + '</div>'; document.body.appendChild(m); m.querySelector('[data-px]').onclick = function () { m.remove() }; m.onclick = function (e) { if (e.target === m) m.remove() }; return m }
  var BOOKS = [['💰 Money & wealth', [['Rich Dad Poor Dad', 'Robert Kiyosaki'], ['The Psychology of Money', 'Morgan Housel'], ['The Richest Man in Babylon', 'George S. Clason'], ['The Millionaire Next Door', 'Thomas J. Stanley'], ['I Will Teach You to Be Rich', 'Ramit Sethi']]],
    ['🏠 Property investing', [['The Millionaire Real Estate Investor', 'Gary Keller'], ['The Book on Rental Property Investing', 'Brandon Turner'], ['The ABCs of Real Estate Investing', 'Ken McElroy'], ['Set for Life', 'Scott Trench'], ['What Every Real Estate Investor Needs to Know About Cash Flow', 'Frank Gallinelli']]],
    ['🧠 Mindset & success', [['Think and Grow Rich', 'Napoleon Hill'], ['Atomic Habits', 'James Clear'], ['The 7 Habits of Highly Effective People', 'Stephen R. Covey'], ['Mindset', 'Carol S. Dweck'], ['The Power of Your Subconscious Mind', 'Joseph Murphy']]],
    ['🎯 Goals & focus', [['Goals!', 'Brian Tracy'], ['Eat That Frog!', 'Brian Tracy'], ['The ONE Thing', 'Gary Keller'], ['The 12 Week Year', 'Brian P. Moran'], ['Deep Work', 'Cal Newport']]],
    ['💼 Sales & business', [['How to Win Friends and Influence People', 'Dale Carnegie'], ['The Psychology of Selling', 'Brian Tracy'], ['Never Split the Difference', 'Chris Voss'], ['The E-Myth Revisited', 'Michael E. Gerber'], ['Zero to One', 'Peter Thiel']]],
    ['🕉️ Life & spirit', [['The Bhagavad Gita', 'translated by Eknath Easwaran'], ['The Alchemist', 'Paulo Coelho'], ['Ikigai', 'Héctor García & Francesc Miralles'], ['The Monk Who Sold His Ferrari', 'Robin Sharma'], ["Man's Search for Meaning", 'Viktor E. Frankl']]]];
  function books(next) {
    var m = pop('<div class="h2" style="margin:4px 0">📚 What to read</div><p class="sub">Pick a shelf. These are 5 of the most-read books on each topic. Tap a title to find it.</p>' +
      '<div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">' + BOOKS.map(function (b, i) { return '<button class="btn ' + (i ? 'ghost ' : '') + 'sm" data-bk="' + i + '">' + b[0] + '</button>' }).join('') + '</div><div id="bkl"></div>' +
      '<button class="btn full" id="bkgo" style="margin-top:12px">📚 Set my reading goal</button>');
    var show = function (i) { m.querySelector('#bkl').innerHTML = BOOKS[i][1].map(function (x, j) { return '<a class="stat" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=bks&q=' + encodeURIComponent(x[0] + ' ' + x[1]) + '" style="display:flex;gap:10px;align-items:center;text-align:left;margin-top:6px;text-decoration:none;color:#fff"><b style="font:900 20px Montserrat;color:#ffd23f;width:22px;flex:none">' + (j + 1) + '</b><span style="flex:1"><b style="display:block;font-size:14.5px">' + esc(x[0]) + '</b><small style="color:#9FB2CF">' + esc(x[1]) + '</small></span><span style="flex:none;color:#ffd23f">›</span></a>' }).join('');
      [].forEach.call(m.querySelectorAll('[data-bk]'), function (b) { b.className = 'btn ' + (+b.getAttribute('data-bk') === i ? '' : 'ghost ') + 'sm' }) };
    [].forEach.call(m.querySelectorAll('[data-bk]'), function (b) { b.onclick = function () { show(+b.getAttribute('data-bk')) } }); show(0);
    m.querySelector('#bkgo').onclick = function () { m.remove(); next() };
  }
  // property goals: a few questions, then Sam gets the request and calls back (no project names invented here)
  function propNeeds(D, what, next) {
    var P = (D.ui = D.ui || {}).propq = D.ui.propq || {}, Q = [['why', 'What is it for?', ['🏡 A home to live in', '📈 Investment for rent', '🔁 Both']], ['bud', 'Budget (AED)', ['Under 800K', '800K – 1.5M', '1.5M – 3M', '3M – 5M', '5M+']], ['bed', 'Size', ['Studio', '1 bedroom', '2 bedrooms', '3+ bedrooms', 'Villa / townhouse']], ['rdy', 'Ready or off-plan?', ['🔑 Ready now', '🏗️ Off-plan (pay over time)', 'Either']], ['when', 'When do you want to buy?', ['This month', 'In 3–6 months', 'This year', 'Just exploring']]];
    var m = pop('<div class="h2" style="margin:4px 0">🏠 ' + esc(what) + '</div><p class="sub">Answer 5 quick questions. ' + ADV() + ' will match projects to them and contact you for the rest: shortlist, viewings, payment plan, booking and paperwork.</p>' +
      Q.map(function (q) { return '<div class="lbl" style="margin-top:10px">' + q[1] + '</div><div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px">' + q[2].map(function (o) { return '<button type="button" class="btn ' + (P[q[0]] === o ? '' : 'ghost ') + 'sm" data-pq="' + q[0] + '" data-pv="' + esc(o) + '">' + esc(o) + '</button>' }).join('') + '</div>' }).join('') +
      '<div class="lbl" style="margin-top:10px">Areas you like (optional)</div><input class="in" id="pqa" placeholder="e.g. Dubai Hills, JVC, Business Bay, near metro" value="' + esc(P.area || '') + '">' +
      '<div class="lbl" style="margin-top:10px">Cash ready for the down payment or booking (optional, AED)</div><input class="in" id="pqc" type="number" placeholder="e.g. 150000" value="' + esc(P.cash || '') + '">' +
      '<div class="lbl" style="margin-top:10px">Best number to reach you</div><input class="in" id="pqp" type="tel" placeholder="+971…" value="' + esc(P.ph || (window.PLSES && PLSES().ph) || '') + '">' +
      '<button class="btn full" id="pqgo" style="margin-top:12px">📩 Send to ' + ADV() + '</button><button class="btn ghost full sm" id="pqsk" style="margin-top:6px">Skip, just set my goal</button><p class="sub" id="pqm" style="text-align:center"></p>');
    [].forEach.call(m.querySelectorAll('[data-pq]'), function (b) { b.onclick = function () { var q = b.getAttribute('data-pq'); P[q] = b.getAttribute('data-pv'); [].forEach.call(m.querySelectorAll('[data-pq="' + q + '"]'), function (x) { x.className = 'btn ' + (x === b ? '' : 'ghost ') + 'sm' }) } });
    m.querySelector('#pqsk').onclick = function () { m.remove(); next() };
    m.querySelector('#pqgo').onclick = function () {
      P.area = m.querySelector('#pqa').value.trim(); P.cash = m.querySelector('#pqc').value; P.ph = m.querySelector('#pqp').value.trim(); var msg = m.querySelector('#pqm');
      if (!P.why || !P.bud) { msg.textContent = 'Pick what it is for and your budget.'; return } if (!P.ph) { msg.textContent = 'Add a number so ' + ADV() + ' can reach you.'; return }
      var txt = 'Goal: ' + what + ' · For: ' + P.why + ' · Budget: ' + P.bud + ' · Size: ' + (P.bed || '-') + ' · ' + (P.rdy || '-') + ' · When: ' + (P.when || '-') + (P.area ? ' · Areas: ' + P.area : '') + (P.cash ? ' · Cash ready: AED ' + (+P.cash).toLocaleString('en-US') : '') + ' · Phone: ' + P.ph;
      msg.textContent = 'Sending…'; P.sent = new Date().toISOString().slice(0, 10);
      var done = function () { m.querySelector('div').innerHTML = '<div style="text-align:center;padding:14px 4px"><div style="font-size:46px">🤝</div><div class="h2" style="margin:6px 0">Thank you!</div><p class="sub">' + ADV() + ' has your requirements and will look at projects that fit, then contact you on <b>' + esc(P.ph) + '</b> to take you through the rest.</p><button class="btn full" id="pqok" style="margin-top:12px">🎯 Now set my goal</button></div>'; m.querySelector('#pqok').onclick = function () { m.remove(); next() } };
      var fail = function () { msg.innerHTML = 'Could not send. <a href="https://wa.me/971528728248?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener" style="color:#ffd23f">Send it on WhatsApp instead</a>' };
      (window.PLLEAD ? PLLEAD('Planner · Property: ' + what, txt, P.when || '', P.ph) : Promise.reject()).then(function (r) { if (r && r.ok) done(); else fail() }, fail);
    };
  }

  // 🏆 achieved goal → what I own (Sam, 14 Dec 2026): tick the properties (or car, watch…) this goal bought; the goal greys out as achieved and owned
  function hardWork(g) { var a = String(g.at || '').slice(0, 10), b = String(g.done || '').slice(0, 10); if (!a || !b) return ''; var m = Math.max(0, (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7))), y = Math.floor(m / 12), mo = m % 12;
    return y || mo ? (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && mo ? ' ' : '') + (mo ? mo + (mo === 1 ? ' month' : ' months') : '') : 'a few weeks' }
  function ownLine(g) { if (!g.own || !g.own.length) return ''; var hw = hardWork(g);
    return '<div class="sub" style="margin-top:6px;font-size:12.5px;color:#7CF29C;font-weight:700">✅ Achieved and now in your assets: <span class="notranslate">' + esc(g.own.join(', ')) + '</span></div><div class="sub" style="font-size:12px;margin-top:2px">🏆 You own ' + (g.own.length > 1 ? 'these' : 'this') + ' because of ' + (hw ? hw + ' of ' : 'your ') + 'hard work. Keep enjoying it.</div>' }
  function ownPick(D, k, g, cb) {
    var A = ((D.port && D.port.assets) || []), ic = { prop: '🏠', land: '🏞️', car: '🚗', watch: '⌚', gold: '🪙', biz: '💼', shares: '📊', inv: '📈', crypto: '🪙', bank: '🏦', ret: '🧓', other: '📦' };
    var L = A.map(function (a, i) { return { a: a, i: i } }).filter(function (x) { return x.a.cat !== 'bank' && x.a.cat !== 'ret' }).sort(function (x, y) { var p = function (c) { return c === 'prop' ? 0 : c === 'land' ? 1 : 2 }; return p(x.a.cat) - p(y.a.cat) });
    var m = document.createElement('div'); m.className = 'ob-wel'; document.body.appendChild(m);
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">🏠 What did this goal get you?</h2><p class="sub notranslate" style="text-align:center">🏆 ' + esc(gTitle(g)) + '</p><p class="sub" style="text-align:center">Tick what you own because of this goal. They stay in Portfolio as your assets, and this goal greys out as achieved.</p>' +
      (L.length ? L.map(function (x) { var on = x.a.gid === (g.id || 'main') || (g.own || []).indexOf(x.a.n) >= 0; return '<label style="display:flex;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid rgba(255,255,255,.08);cursor:pointer"><input type="checkbox" data-oi="' + x.i + '"' + (on ? ' checked' : '') + ' style="width:22px;height:22px;flex:none"><span style="font-size:22px">' + (ic[x.a.cat] || '📦') + '</span><span style="flex:1"><b class="notranslate">' + esc(x.a.n) + '</b>' + (+x.a.v ? '<br><small class="sub">AED ' + Math.round(+x.a.v).toLocaleString('en-US') + '</small>' : '') + '</span></label>' }).join('') : '<p class="sub" style="text-align:center">You have no properties or other assets yet. Add them in Portfolio › What I own, then come back.</p>') +
      '<button class="btn full" id="owok" style="margin-top:12px">✅ Save</button><div style="text-align:center;margin-top:8px"><a href="#" id="owx" class="sub" style="color:#9FB2CF">Cancel</a></div></div>';
    m.querySelector('#owx').onclick = function (e) { e.preventDefault(); m.remove() };
    m.querySelector('#owok').onclick = function () { var gid = g.id || 'main', own = [];
      [].forEach.call(m.querySelectorAll('[data-oi]'), function (c) { var a = A[+c.getAttribute('data-oi')]; if (c.checked) { a.gid = gid; a.gt = g.text; own.push(a.n) } else if (a.gid === gid) { delete a.gid; delete a.gt } });
      g.own = own; if (own.length) g.ownAt = new Date().toISOString().slice(0, 10); else delete g.ownAt; k.save(); m.remove();
      if (own.length && window.FX && FX.win) FX.win('In your assets now 🏆', hardWork(g) ? hardWork(g) + ' of hard work. Keep enjoying.' : 'Keep enjoying.'); cb && cb() };
  }
  function addGoal(D, k, ed, pre) {
    css(); var tp = ed ? ed.type : pre ? pre.type : null, yr = new Date().getFullYear(), m = document.createElement('div'); m.className = 'ob-wel';
    var yrs = [0, 1, 2, 3, 5, 10].map(function (d) { return yr + d }); if (ed && +ed.by && yrs.indexOf(+ed.by) < 0) yrs.push(+ed.by); yrs.sort();
    var gp0 = ed ? (ed.main ? D.goal.plan : (goalsList(D).filter(function (x) { return x.id === ed.id })[0] || {}).plan) : null, sty = (gp0 && gp0.style) || 'steady', phr = (gp0 && gp0.hr) || '07:00';
    var UNITS = [['AED', '💰 Money (AED)'], ['levels', '🪜 Levels / stages (degree, certificate, promotion)'], ['deals', '🤝 Deals'], ['clients', '👥 Clients'], ['meetings', '🗓️ Meetings'], ['calls', '📞 Calls'], ['hours', '⏱️ Hours'], ['sessions', '🏋️ Sessions'], ['kg', '⚖️ Kilograms'], ['books', '📚 Books'], ['days', '📅 Days in a row']],
      unit0 = (ed && ed.unit) || (pre && pre.unit) || (window.LVL && LVL.guess((ed && ed.text) || (pre && pre.text) || '') ? 'levels' : 'AED');
    var ymNow = new Date().toISOString().slice(0, 7), selB = ed && ed.by ? String(ed.by) : (yr + 1) + '-' + ymNow.slice(5, 7);
    m.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">' + (ed ? '✏️ Edit my goal' : '➕ A new goal') + '</h2><p class="sub" style="text-align:center">' + (ed ? 'Change anything and save.' : 'First: is it about your life or your work?') + '</p>' +
      '<div class="ob-ch" style="display:flex;gap:8px;margin:10px 0"><button type="button" data-nt="per" class="' + (tp === 'per' ? 'on' : '') + '" style="flex:1;padding:14px 8px">🏠 Personal<br><small style="font-weight:600;opacity:.8">home, family, health, savings</small></button><button type="button" data-nt="pro" class="' + (tp === 'pro' ? 'on' : '') + '" style="flex:1;padding:14px 8px">💼 Professional<br><small style="font-weight:600;opacity:.8">career, sales, team, business</small></button></div>' +
      '<div id="ngf" style="' + (tp ? '' : 'display:none') + '"><label class="lbl" for="ngt">My goal</label><input class="in" id="ngt" autocomplete="off" value="' + esc(ed ? ed.text : pre ? pre.text : '') + '">' + '<div class="gs-sug" id="ngsug"></div>' + (pre && pre.tip ? '<div class="sub" style="margin-top:4px;color:#E8CF8E">💡 ' + esc(pre.tip) + '</div>' : '') +
      '<button type="button" class="btn ghost sm full" id="ngsm" style="margin-top:6px">✨ Help me write it the SMART way</button><div id="ngsmb" style="display:none;margin-top:8px;padding:10px 12px;border-radius:14px;border:1px solid rgba(243,196,72,.4);background:rgba(243,196,72,.06)">' +
        '<div class="sub" style="font-size:12.5px;margin-bottom:4px">A goal you\'ll actually reach is <b>S</b>pecific, <b>M</b>easurable, <b>A</b>chievable, <b>R</b>elevant and <b>T</b>ime-bound. Answer these and I\'ll write it for you.</div>' +
        '<label class="lbl" for="sm_s">S · What exactly do you want?</label><input class="in" id="sm_s" maxlength="90" placeholder="e.g. Achieve Dr. in Real Estate (DBA)">' +
        '<label class="lbl" for="sm_m">M · How will you know you got there?</label><input class="in" id="sm_m" maxlength="60" placeholder="e.g. graduate · 24 deals · AED 100,000 saved">' +
        '<label class="lbl" for="sm_a">A · What makes it doable for you?</label><input class="in" id="sm_a" maxlength="80" placeholder="e.g. 10 hours a week, evenings and Saturdays">' +
        '<label class="lbl" for="sm_r">R · Why does it matter to you?</label><input class="in" id="sm_r" maxlength="100" placeholder="e.g. to teach real estate with credible research">' +
        '<div class="sub" style="margin-top:6px">T · By when: use the date below.</div><button type="button" class="btn sm full" id="sm_ok" style="margin-top:8px">✍️ Write my goal</button></div>' +
      '<label class="lbl" for="ngy">By when (month and year)</label><input class="in" type="month" id="ngy" min="' + ymNow + '" value="' + esc(/^\d{4}$/.test(selB) ? selB + '-12' : selB) + '">' +
      '<div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + [['0', 'This month'], ['6', '6 months'], ['12', '1 year'], ['36', '3 years'], ['60', '5 years'], ['120', '10 years']].map(function (x) { return '<button type="button" data-nqm="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div><div class="sub" id="ngdl" style="color:#3ce6d2;font-weight:700"></div>' +
      (window.GSUG && GSUG.groups ? '<label class="lbl" for="ngprof">🧑‍💼 My profession or area</label><select class="sel" id="ngprof">' + GSUG.groups.map(function (g) { return '<option value="' + g.k + '">' + g.ic + ' ' + g.n + '</option>' }).join('') + '</select><p class="sub" style="font-size:12px;margin:2px 0 0">Only the parameters for this are offered below.</p>' : '') +
      '<label class="lbl" for="ngu">How is it measured?</label><select class="sel" id="ngu">' + UNITS.map(function (u) { return '<option value="' + u[0] + '"' + (u[0] === unit0 ? ' selected' : '') + '>' + u[1] + '</option>' }).join('') + (UNITS.some(function (u) { return u[0] === unit0 }) ? '' : '<option value="' + esc(unit0) + '" selected>' + esc(unit0) + '</option>') + '<option value="__o">✍️ Something else…</option></select><input class="in" id="nguo" maxlength="16" placeholder="Name the unit, e.g. site visits" style="display:none;margin-top:6px">' +
      '<div id="nglv" class="ob-tip" style="display:none;margin-top:8px">🪜 <b>Measured in levels.</b> No number needed here. After you save, I ask a few questions to build your ladder (e.g. admission, modules, proposal, research, thesis, graduation) and your 5 parameters to push every week. Money for fees is one of those parameters.</div>' +
      '<div id="ngmon"><label class="lbl" for="nga" id="ngal">Target number (optional)</label><input class="in" id="nga" inputmode="decimal" autocomplete="off" placeholder="e.g. 50000 or 12" value="' + (ed && ed.amt ? ed.amt : pre && pre.amt ? pre.amt : '') + '">' +
        (function () { var eg = ed ? (ed.main ? D.goal : goalsList(D).filter(function (x) { return x.id === ed.id })[0]) : null, sg = eg && eg.stg || {};
          return '<details id="ngstg"' + (sg.amt ? ' open' : '') + ' style="margin-top:6px"><summary style="cursor:pointer;color:#ffd23f;font-weight:800;font-size:13px">🪜 Add a first stage (optional)</summary><p class="sub" style="font-size:12.5px;margin:4px 0">Part of this same number, not extra. E.g. AED 600,000 for a handover first, inside AED 700,000.</p><div class="grid2"><div><label class="lbl" for="ngsa">Stage 1 amount</label><input class="in" id="ngsa" inputmode="decimal" value="' + (sg.amt || '') + '"></div><div><label class="lbl" for="ngsn">Stage 1 is for</label><input class="in" id="ngsn" maxlength="80" placeholder="e.g. Handover payment" value="' + esc(sg.n || '') + '"></div></div></details>' })() +
      '<label class="lbl" for="ngsrc">💰 Source of funds for this goal</label><select class="sel" id="ngsrc">' + [['', '✨ Automatic (income for money goals, my share for things to buy)'], ['in', '💵 All money coming in (commission received + other income)'], ['comm', '💼 Commission from my deals only'], ['deals', '🤝 Number of deals I close'], ['save', '🐷 Savings: money I set aside'], ['sp_fun', '🎁 My split: Personal / treats bucket'], ['sp_sav', '🏦 My split: Savings bucket'], ['sp_me', '🎓 My split: Invest in me bucket'], ['sp_fam', '👨‍👩‍👧 My split: Family bucket'], ['sp_prop', '🏠 My split: Property bucket'], ['sp_oth', '📈 My split: Shares, crypto, business bucket'], ['sp_liv', '🧾 My split: Living costs bucket'], ['debt', '💳 A loan / debt'], ['alloc', '🎯 Money I give this goal when income lands'], ['nwg', '📈 What I add to my net worth from today'], ['nw', '📈 My whole net worth (Portfolio)'], ['propV', '🏢 Property value in my Portfolio'], ['propN', '🏠 Number of properties in my Portfolio'], ['pas', '💸 Passive income (Portfolio)'], ['man', '✍️ I log it myself']].map(function (o) { return '<option value="' + o[0] + '"' + (((ed && ed.src) || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>' }).join('') + '</select><p class="sub" style="font-size:12px;margin:4px 0 0">Every money goal counts all the money coming in from the day you set it to its deadline. If this goal has its own fund, pick it here: savings, a bucket of your split, or a loan.</p>' +
        '<div id="ngdebt" style="display:' + ((ed && ed.src) === 'debt' ? 'block' : 'none') + '"><div class="grid2"><div><label class="lbl" for="ngln">Loan amount (AED)</label><input class="in" id="ngln" inputmode="numeric" value="' + ((ed && ed.loan) || '') + '"></div><div><label class="lbl" for="ngemi">Repay a month (AED)</label><input class="in" id="ngemi" inputmode="numeric" value="' + ((ed && ed.emi) || '') + '"></div></div><label class="sub" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="nglt"' + (ed && ed.loanTaken ? ' checked' : '') + '> Loan already taken</label></div>' +
        '</div>' +
      (window.GSUG ? '<label class="lbl" style="margin-top:14px">🪜 What gets me there? My focus steps</label><p class="sub" style="margin:2px 0 0;font-size:12.5px">The steps that lead to this goal, from the result down to the small daily actions (e.g. deals, EOIs, meetings, calls). They become the boxes at the bottom of your screen. Pick from the list or write your own, then set the number. After saving, change them any time on the goal.</p><div id="ngwz"></div><button type="button" class="btn ghost sm full" id="ngwzb" style="margin:6px 0">🧭 Choose them step by step</button><div id="ngpmw"><div id="ngpm"></div><button type="button" class="btn ghost sm full" id="ngpmr">↺ Suggest them for my goal</button></div>' : '') +
      '<label class="lbl">How should I push you?</label><div class="ob-ch" style="display:flex;flex-direction:column;gap:6px;margin:6px 0">' + (window.GPLAN ? Object.keys(GPLAN.STY).map(function (k2) { var st = GPLAN.STY[k2]; return '<button type="button" data-nsy="' + k2 + '" class="' + (k2 === sty ? 'on' : '') + '" style="text-align:left">' + st.n + ' <small style="font-weight:600;opacity:.8">· ' + st.s + '</small></button>' }).join('') : '') + '</div>' +
      '<label class="lbl" for="nghr">My power hour starts at</label><input class="in" type="time" id="nghr" value="' + esc(phr) + '">' +
      '<div id="ngsum" style="margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(243,196,72,.6);background:rgba(243,196,72,.1);font-weight:700;line-height:1.45;display:none"></div>' + '<div class="ob-tip" style="margin-top:8px">✨ Save it and I do the rest: I break it into ' + 'quarters, months, weeks, days and hours, put the steps on your calendar and check in with you.</div><button class="btn full" id="ngs" style="margin-top:10px">Save my goal →</button><div class="sub" id="ngm" style="text-align:center"></div></div>' +
      '<div style="text-align:center;margin-top:10px"><a href="#" id="ngc" class="sub" style="color:#9FB2CF">Cancel</a></div></div>';
    document.body.appendChild(m);
    // 3 questions up front: what, how much, by when; everything else under "Fine-tune" (Sam, 19 Dec 2026)
    (function () { var F = m.querySelector('#ngf'), qa = document.createElement('div'); qa.id = 'ngqa'; qa.appendChild(m.querySelector('#ngal')); qa.appendChild(m.querySelector('#nga'));
      var after = m.querySelector('#ngsug'); if (after.nextElementSibling && /💡/.test(after.nextElementSibling.textContent || '') && after.nextElementSibling.className === 'sub') after = after.nextElementSibling; after.parentNode.insertBefore(qa, after.nextSibling);
      var rc = document.createElement('div'); rc.id = 'ngrc'; m.querySelector('#ngdl').parentNode.insertBefore(rc, m.querySelector('#ngdl').nextSibling);
      var ft = document.createElement('details'); ft.id = 'ngft'; ft.style.marginTop = '12px'; ft.innerHTML = '<summary style="cursor:pointer;color:#ffd23f;font-weight:800">⚙️ Fine-tune (optional)</summary><p class="sub" style="font-size:12.5px;margin:4px 0">I fill all of this in for you. Change it only if you want to.</p>';
      var keep = function (e) { return e === qa || e === rc || e.id === 'ngt' || e.id === 'ngsug' || e.id === 'ngy' || e.id === 'ngdl' || e.id === 'ngs' || e.id === 'ngm' || (e.tagName === 'LABEL' && /^ng[ty]$/.test(e.htmlFor)) || !!(e.querySelector && e.querySelector('[data-nqm]')) || (e.className === 'sub' && /💡/.test(e.textContent || '') && e.previousElementSibling && e.previousElementSibling.id === 'ngsug') };
      [].slice.call(F.children).forEach(function (e) { if (!keep(e)) ft.appendChild(e) }); F.insertBefore(ft, m.querySelector('#ngs'));
      var tip = ft.querySelector('.ob-tip:last-child'); if (tip) F.insertBefore(tip, m.querySelector('#ngs'));
      // one-tap templates, filled from their own numbers (Sam, 19 Dec 2026)
      if (!ed && window.GQ) { var TP = GQ.templates(D), tw = document.createElement('div'); tw.id = 'ngtpl'; tw.innerHTML = '<div class="sub" style="font-size:12.5px;margin:2px 0 4px">⚡ Quick start: tap one, or write your own below</div><div class="ob-ch" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px">' + TP.map(function (t, i) { return '<button type="button" data-ntp="' + i + '">' + t.ic + ' ' + t.n + '</button>' }).join('') + '</div>';
        F.parentNode.insertBefore(tw, F);
        [].forEach.call(tw.querySelectorAll('[data-ntp]'), function (b) { b.onclick = function () { var t = TP[+b.getAttribute('data-ntp')], nb = m.querySelector('[data-nt="' + t.tp + '"]'); if (nb) nb.click();
          var T = m.querySelector('#ngt'), U = m.querySelector('#ngu'); T.value = t.text; U.value = t.u; U.dispatchEvent(new Event('change')); m.querySelector('#nga').value = t.amt || ''; m.querySelector('#ngy').value = t.by; m.querySelector('#ngy').dispatchEvent(new Event('change'));
          T.dispatchEvent(new Event('input')); var sg = m.querySelector('#ngsug'); if (sg) setTimeout(function () { sg.innerHTML = '' }, 450);
          [].forEach.call(tw.querySelectorAll('[data-ntp]'), function (x) { x.classList.toggle('on', x === b) }); if (!t.amt && t.u === 'AED') m.querySelector('#nga').focus() } }) }
      if (ed && ((ed.unit && ed.unit !== 'AED') || ed.src)) ft.open = true; ft.addEventListener('toggle', function () { if (ft.open) m.__ft = 1 }); if (ft.open) m.__ft = 1 })();
    var ng = null, EXN = { per: 'e.g. Save AED 50,000 for a deposit', pro: 'e.g. Become head of sales' };
    if (tp) m.querySelector('#ngt').placeholder = EXN[tp];
    [].forEach.call(m.querySelectorAll('[data-nt]'), function (b) { b.onclick = function () { tp = b.getAttribute('data-nt'); [].forEach.call(m.querySelectorAll('[data-nt]'), function (x) { x.classList.toggle('on', x === b) }); m.querySelector('#ngf').style.display = ''; var t = m.querySelector('#ngt'); t.placeholder = EXN[tp]; t.focus() } });
    m.querySelector('#ngc').onclick = function (e) { e.preventDefault(); m.remove() };
    var dl = function () { var v = m.querySelector('#ngy').value, e = /^\d{4}-\d{2}$/.test(v) ? new Date(+v.slice(0, 4), +v.slice(5, 7), 0) : null, o = m.querySelector('#ngdl'); if (!e) { o.textContent = ''; return } var dd = Math.max(1, Math.ceil((e - new Date()) / 864e5)); o.textContent = '= ' + dd.toLocaleString('en-US') + ' days · about ' + Math.round(dd / 7) + ' weeks · ' + Math.max(1, Math.round(dd / 30.4)) + ' months · ' + Math.round(dd * 6 / 7).toLocaleString('en-US') + ' working days' };
    m.querySelector('#ngsrc').onchange = function () { m.querySelector('#ngdebt').style.display = this.value === 'debt' ? 'block' : 'none' };
    m.querySelector('#ngy').oninput = dl; m.querySelector('#ngy').onchange = dl; dl();
    // measured in levels: hide the money fields, explain what comes next (Sam, 14 Dec 2026)
    var uTouched = !!(ed && ed.unit), syncU = function () { var v = m.querySelector('#ngu').value, lv = v === 'levels'; m.querySelector('#nguo').style.display = v === '__o' ? '' : 'none'; m.querySelector('#nglv').style.display = lv ? '' : 'none'; m.querySelector('#ngmon').style.display = lv ? 'none' : ''; var qa = m.querySelector('#ngqa'); if (qa) qa.style.display = lv ? 'none' : ''; m.querySelector('#ngal').textContent = v === 'AED' ? 'How much? (AED)' : 'How many? (' + (v === '__o' ? 'your unit' : v) + ')'; m.querySelector('#nga').placeholder = v === 'AED' ? 'e.g. 50000' : 'e.g. 12' };
    m.querySelector('#ngu').onchange = function () { uTouched = true; syncU() }; syncU();
    var rcRun = function () { var box = m.querySelector('#ngrc'); if (!box || !window.GQ) return; var amt = +String(m.querySelector('#nga').value).replace(/[^\d.]/g, '') || 0, u = m.querySelector('#ngu').value, y = m.querySelector('#ngy').value;
      if (!(amt > 0) || u !== 'AED' || !/^\d{4}-\d{2}$/.test(y)) { box.innerHTML = ''; return }
      var sa = +String((m.querySelector('#ngsa') || {}).value || '').replace(/[^\d.]/g, '') || 0, R = GQ.check(D, { text: m.querySelector('#ngt').value, amt: amt, by: y, type: tp, unit: 'AED', src: m.querySelector('#ngsrc').value || undefined, stg: sa ? { amt: sa } : undefined }, ed ? (ed.main ? 'main' : ed.id) : null);
      box.innerHTML = GQ.checkHTML(R);
      [].forEach.call(box.querySelectorAll('[data-rcd]'), function (b) { b.onclick = function () { m.querySelector('#ngy').value = b.getAttribute('data-rcd'); dl(); rcRun() } });
      [].forEach.call(box.querySelectorAll('[data-rca]'), function (b) { b.onclick = function () { m.querySelector('#nga').value = b.getAttribute('data-rca'); rcRun() } }) };
    ['#nga', '#ngy', '#ngt', '#ngu', '#ngsrc'].forEach(function (q) { var e = m.querySelector(q); if (e) { e.addEventListener('input', function () { setTimeout(rcRun, 0) }); e.addEventListener('change', function () { setTimeout(rcRun, 0) }) } });
    m.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-nqm],[data-nt],[data-gsg]')) setTimeout(rcRun, 60) }); setTimeout(rcRun, 80);
    // examples that fit the goal being written: health goals get health answers, a nurse or a manager gets their own (Sam, 19 Dec 2026)
    var exBox = document.createElement('div'); exBox.id = 'ngex'; exBox.className = 'sub'; exBox.style.cssText = 'font-size:12.5px;margin-top:4px;color:#E8CF8E'; var sgB = m.querySelector('#ngsug'); sgB.parentNode.insertBefore(exBox, sgB.nextSibling);
    var exRun = function () { var t = m.querySelector('#ngt').value, cat = t.trim() ? gcatOf({ text: t, type: tp }) : (pre && pre.cat) || (tp === 'pro' ? 'work' : ''), X = goalEx(cat, D, tp); if (!X) { exBox.textContent = ''; return }
      if (!t.trim()) m.querySelector('#ngt').placeholder = 'e.g. ' + X.g; m.querySelector('#nga').placeholder = 'e.g. ' + X.a;
      [['#sm_s', X.s], ['#sm_m', X.m], ['#sm_a', X.av], ['#sm_r', X.r]].forEach(function (q) { var e = m.querySelector(q[0]); if (e) e.placeholder = 'e.g. ' + q[1] });
      exBox.innerHTML = '💡 <b>' + esc(X.n) + ' example:</b> ' + esc(X.g) + ' · <i>' + esc(X.tip) + '</i>';
      if (!uTouched && t.trim() && cat === 'health' && !m.querySelector('#nga').value) { var u2 = /\bkg\b|weight|lose|fat|kilo/i.test(t) ? 'kg' : /gym|workout|run|swim|yoga|exercise|session|train|walk/i.test(t) ? 'sessions' : /no sugar|smok|alcohol|in a row|streak|every day|daily/i.test(t) ? 'days' : ''; var U = m.querySelector('#ngu'); if (u2 && U.value !== u2) { U.value = u2; syncU() } } m.querySelector('#nga').placeholder = 'e.g. ' + X.a };
    // ✅ the goal read back in one plain sentence: what, how much, by when (Sam, 26 Dec 2026)
    var sumRun = function () { var el = m.querySelector('#ngsum'); if (!el) return; var t = String((m.querySelector('#ngt') || {}).value || '').trim(), a = +String((m.querySelector('#nga') || {}).value || '').replace(/[^\d.]/g, '') || 0, u = (m.querySelector('#ngu') || {}).value || 'AED', y = (m.querySelector('#ngy') || {}).value || ''; if (!t) { el.style.display = 'none'; return }
      var yl = /^\d{4}-\d{2}$/.test(y) ? new Date(+y.slice(0, 4), +y.slice(5, 7) - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }) : y, mo = window.PLM && y ? PLM.months({ by: y }) : 0, amtT = a ? (u === 'AED' ? 'AED ' + a.toLocaleString('en-US') : a.toLocaleString('en-US') + ' ' + (u === 'levels' ? 'levels' : u)) : '';
      el.innerHTML = '✅ <b>My goal:</b> ' + GSUG_e(t) + (amtT ? ' · <b>' + GSUG_e(amtT) + '</b>' : '') + (yl ? ' · by <b>' + GSUG_e(yl) + '</b>' : '') + (a && u === 'AED' && mo > 1 ? '<br><span style="font-weight:600;opacity:.85">That\'s about AED ' + Math.round(a / mo).toLocaleString('en-US') + ' a month for ' + mo + ' months.</span>' : ''); el.style.display = '' };
    var GSUG_e = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
    m.addEventListener('input', function (e) { if (e.target && /^(ngt|nga|ngu|ngy)$/.test(e.target.id)) sumRun() }); m.addEventListener('change', function (e) { if (e.target && /^(ngt|nga|ngu|ngy)$/.test(e.target.id)) sumRun() }); setTimeout(sumRun, 80);
    var exT = 0; m.querySelector('#ngt').addEventListener('input', function () { clearTimeout(exT); exT = setTimeout(exRun, 250) });
    m.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-nt],[data-gsg],[data-ntp]')) setTimeout(exRun, 120) }); setTimeout(exRun, 60);
    m.querySelector('#ngt').addEventListener('input', function () { if (uTouched || !window.LVL) return; var lv = !!LVL.guess(this.value), u = m.querySelector('#ngu'); if (lv && u.value !== 'levels') { u.value = 'levels'; syncU() } else if (!lv && u.value === 'levels') { u.value = 'AED'; syncU() } });
    // 💡 suggestions while typing + 📏 5 parameters for every goal (Sam, 14 Dec 2026)
    var PB = null, pmTouched = false;
    if (window.GSUG) { GSUG.css();
      var gEd = ed ? (ed.main ? D.goal : goalsList(D).filter(function (x) { return x.id === ed.id })[0]) : null, B0 = gEd && (gEd.pm || gEd.lad), firstP = B0 && B0.params && B0.params.length ? B0.params.map(function (p) { var id = Object.keys(GSUG.PD).filter(function (kk) { return GSUG.PD[kk][1] === p.n })[0] || '__o'; return { id: id, ic: p.ic, n: p.n, of: p.of, per: p.per, u: p.u } }) : null;
      if (firstP) pmTouched = true; else { var mt0 = GSUG.match((ed && ed.text) || (pre && pre.text) || '', tp)[0]; firstP = mt0 ? GSUG.P(mt0[4]) : GSUG.defaults(tp || 'per', m.querySelector('#ngu').value) }
      PB = GSUG.block(m.querySelector('#ngpm'), firstP);
      // 🧭 step by step: what is it about → month → week → day; only that kind of parameter is offered (Sam, 19 Dec 2026)
      if (GSUG.wizard) { var wzEl = m.querySelector('#ngwz'), wzB = m.querySelector('#ngwzb'), pmW = m.querySelector('#ngpmw'), pmFoot = function (on) { pmW.style.display = on ? '' : 'none'; [].forEach.call(m.querySelectorAll('#ngpmw ~ button, #ngpmw ~ p.sub'), function (x) { if (x.id !== 'nghr') x.style.display = on ? '' : 'none' }) };
        var wzCtx = function () { var a0 = +String((m.querySelector('#nga') || {}).value || '').replace(/[^\d.]/g, '') || 0, y0 = (m.querySelector('#ngy') || {}).value || ''; return { amt: (m.querySelector('#ngu') || {}).value === 'AED' ? a0 : 0, months: window.PLM ? PLM.months({ by: y0 }) : 12, text: (m.querySelector('#ngt') || {}).value || '', prof: (m.querySelector('#ngprof') || {}).value || '' } };
        var wzRun = function () { wzB.style.display = 'none'; pmW.style.display = 'none'; GSUG.wizard(wzEl, D, wzCtx, function (L, g) { PB.set(L); pmTouched = true; pmW.style.display = ''; wzB.style.display = ''; wzB.textContent = '🧭 Choose again step by step'; if (window.FX && FX.toast) FX.toast('✅ ' + L.length + ' focus steps set: ' + L.map(function (p) { return p.ic }).join(' ')); pmW.scrollIntoView({ behavior: 'smooth', block: 'center' }) }) };
        // the step-by-step sits in the open, above ⚙️ Fine-tune, so it is the easy way in (Sam, 19 Dec 2026)
        try { var dtl = wzEl.closest('details'); if (dtl) { var hold = document.createElement('div'); hold.id = 'ngwzh'; hold.innerHTML = '<label class="lbl" style="margin-top:12px">📏 How will you measure it?</label>'; dtl.parentNode.insertBefore(hold, dtl);
            var pf0 = m.querySelector('#ngprof'); if (pf0) { var pl = m.querySelector('label[for="ngprof"]'), pn = pf0.nextElementSibling; if (pl) hold.appendChild(pl); hold.appendChild(pf0); if (pn && pn.tagName === 'P') hold.appendChild(pn) }   // the profession first, out in the open (Sam, 19 Dec 2026)
            hold.appendChild(wzEl); hold.appendChild(wzB) } } catch (e) {}
        var wzSum = function (L) { var dtl2 = pmW.closest('details'); wzEl.innerHTML = '<div style="padding:12px;border-radius:16px;border:1px solid rgba(60,230,122,.45);background:rgba(60,230,122,.06);margin:8px 0"><b>✅ Your parameters</b>' + L.map(function (p) { return '<div style="margin-top:4px">' + p.ic + ' ' + GSUG.esc(p.n) + ': <b>' + (p.u === 'AED' ? 'AED ' : '') + (+p.of).toLocaleString('en-US') + (p.u === 'AED' ? '' : ' ' + GSUG.esc(p.u)) + '</b> a ' + ({ m: 'month', w: 'week', d: 'day' })[p.per] + '</div>' }).join('') + (dtl2 ? '<button type="button" class="btn ghost sm full" id="ngwzadj" style="margin-top:8px">✏️ Adjust the numbers</button>' : '') + '</div>';
          var adj = wzEl.querySelector('#ngwzadj'); if (adj) adj.onclick = function () { dtl2.open = true; pmW.scrollIntoView({ behavior: 'smooth', block: 'center' }) } };
        var wzDone0 = wzRun; wzRun = function () { wzB.style.display = 'none'; pmW.style.display = 'none'; GSUG.wizard(wzEl, D, wzCtx, function (L) { PB.set(L); pmTouched = true; pmW.style.display = ''; wzB.style.display = ''; wzB.textContent = '🧭 Choose again step by step'; wzSum(L); if (window.FX && FX.toast) FX.toast('✅ ' + L.length + ' focus steps set: ' + L.map(function (p) { return p.ic }).join(' ')) }) };
        // 🧑‍💼 the profession first: only its parameters from here on (Sam, 19 Dec 2026)
        var pfS = m.querySelector('#ngprof'); if (pfS) { pfS.value = (gEd && gEd.prof) || GSUG.guess(D, (ed && ed.text) || (pre && pre.text) || '');
          // whatever fills the 5 rows (typing, suggestions, the measure) keeps to this profession's parameters
          var pbSet0 = PB.set; PB.set = function (L) { var ks = GSUG.keysOf(pfS.value); if (ks) { GSUG.only(ks); var seen = {}, keep = (L || []).filter(function (p) { var ok = (ks.indexOf(p.id) >= 0 || p.id === '__o') && !seen[p.id]; seen[p.id] = 1; return ok }), add = (GSUG.starter(pfS.value, D, wzCtx()) || []).filter(function (p) { return !seen[p.id] }); L = keep.concat(add).slice(0, 5) } pbSet0(L) };
          GSUG.only(GSUG.keysOf(pfS.value)); var shr = function () { if (GSUG.loadShared) GSUG.loadShared(pfS.value, function () { GSUG.only(GSUG.keysOf(pfS.value)); try { PB.set(PB.get()) } catch (e) {} }) }; shr();
          if (!B0) { var st0 = GSUG.starter(pfS.value, D, wzCtx()); if (st0) PB.set(st0) } else PB.set(PB.get());
          pfS.onchange = function () { shr(); GSUG.only(GSUG.keysOf(pfS.value)); var st1 = GSUG.starter(pfS.value, D, wzCtx()); if (st1) PB.set(st1); pmTouched = true; wzRun() } }
        wzB.onclick = wzRun; if (!B0) wzRun(); else wzSum(PB.get()) }
      m.querySelector('#ngpm').addEventListener('change', function () { pmTouched = true });
      m.querySelector('#ngpmr').onclick = function () { var t0 = m.querySelector('#ngt').value, mt = GSUG.match(t0, tp)[0], cat = t0.trim() ? gcatOf({ text: t0, type: tp }) : (pre && pre.cat) || (tp === 'pro' ? 'work' : 'money'), MS = GSUG.match(t0, tp), C0 = [].concat(MS.slice(0, 3).map(function (x) { return GSUG.P(x[4]) }), [(GSUG.forCat && GSUG.forCat(cat, D)) || null, GSUG.defaults(tp || 'per', m.querySelector('#ngu').value)]).filter(function (x) { return x && x.length }),
          curIds = PB.get().map(function (p) { return p.id }).join(','), key = function (L) { return L.map(function (p) { return p.id }).join(',') }, at = C0.map(key).indexOf(curIds), L0 = C0.filter(function (L) { return key(L) !== curIds })[at >= 0 ? at % Math.max(1, C0.length - 1) : 0] || C0[0];   // tap again: the next set
        PB.set(L0); pmTouched = false; var bx = m.querySelector('#ngpm'); bx.style.transition = 'box-shadow .4s'; bx.style.boxShadow = '0 0 0 2px #F3C448'; setTimeout(function () { bx.style.boxShadow = '' }, 1200);
        if (window.FX && FX.toast) FX.toast('✨ 5 parameters for a ' + (({ health: 'health', money: 'money', prop: 'property', family: 'family', learn: 'learning', life: 'lifestyle', give: 'giving', work: 'work' })[cat] || 'your') + ' goal: ' + L0.map(function (p) { return p.ic }).join(' ')) };   // it always changes something and says what (Sam, 19 Dec 2026)
      var own = document.createElement('button'); own.type = 'button'; own.className = 'btn ghost sm full'; own.style.marginTop = '6px'; own.textContent = '✍️ Add my own parameter'; m.querySelector('#ngpmr').parentNode.insertBefore(own, m.querySelector('#ngpmr').nextSibling);
      var ownN = document.createElement('p'); ownN.className = 'sub'; ownN.style.cssText = 'font-size:11.5px;margin:4px 0 0'; ownN.textContent = 'Each goal keeps 5 numbers for your goal meter. Your own takes the place of the last suggested one; any row can also be “✍️ My own…” at the top of its list.'; own.parentNode.insertBefore(ownN, own.nextSibling);
      own.onclick = function () { var L1 = PB.get(), i = -1; for (var j = L1.length - 1; j >= 0; j--) if (L1[j].id !== '__o') { i = j; break } if (i < 0) i = L1.length - 1; PB.own(i); pmTouched = true };
      var sug = m.querySelector('#ngsug'), showSug = function () { var v = m.querySelector('#ngt').value, fp = v.trim() ? null : GSUG.forProf(D), L = fp ? fp.L : GSUG.match(v, tp).filter(function (x) { return x[1].toLowerCase() !== v.trim().toLowerCase() });
        sug.innerHTML = (fp && L.length ? '<div class="sub" style="font-size:12px;margin:2px 0 -2px">💡 Popular' + (fp.who ? ' in ' + GSUG.esc(fp.who) : '') + ', tap one or type your own:</div>' : '') + (L.length && (fp || v.trim().length >= 2) ? L.map(function (x, i) { return '<button type="button" data-gsg="' + i + '">💡 ' + GSUG.esc(x[1]) + '<small>Tap to use it · fills your 5 parameters: ' + GSUG.P(x[4]).map(function (p) { return p.ic }).join(' ') + '</small></button>' }).join('') : '');
        [].forEach.call(sug.querySelectorAll('[data-gsg]'), function (b) { b.onclick = function () { var x = L[+b.getAttribute('data-gsg')], u = m.querySelector('#ngu');
          m.querySelector('#ngt').value = x[1]; if (![].some.call(u.options, function (o) { return o.value === x[2] })) { var op = document.createElement('option'); op.value = x[2]; op.textContent = x[2]; u.insertBefore(op, u.lastChild) } u.value = x[2]; uTouched = true; syncU();
          if (!tp) { var tb = m.querySelector('[data-nt="' + x[3] + '"]'); if (tb) tb.click() } PB.set(GSUG.P(x[4])); pmTouched = false; m.__lk = x[5] || ''; sug.innerHTML = '';
          var a1 = m.querySelector('#nga'); if (x[2] !== 'levels' && !a1.value) { var n0 = (x[1].match(/(\d[\d,]*)/) || [])[1]; if (n0) a1.value = n0.replace(/,/g, '') } m.querySelector('#ngpm').scrollIntoView({ behavior: 'smooth', block: 'center' }) } }) };
      m.querySelector('#ngt').addEventListener('input', showSug);
      var rmT = 0; m.querySelector('#ngt').addEventListener('input', function () { if (pmTouched) return; clearTimeout(rmT); rmT = setTimeout(function () { var mt = GSUG.match(m.querySelector('#ngt').value, tp)[0]; if (mt) PB.set(GSUG.P(mt[4])) }, 400) });   // the 5 parameters follow what they write until they change one
      m.querySelector('#ngt').addEventListener('focus', function () { if (!this.value.trim()) showSug() }); if (!ed && !(pre && pre.text)) setTimeout(function () { if (tp) showSug() }, 50);
      [].forEach.call(m.querySelectorAll('[data-nt]'), function (b) { b.addEventListener('click', function () { if (!m.querySelector('#ngt').value.trim()) setTimeout(showSug, 30) }) });
      m.querySelector('#ngu').addEventListener('change', function () { if (!pmTouched) { var mt = GSUG.match(m.querySelector('#ngt').value, tp)[0]; PB.set(mt && mt[2] === m.querySelector('#ngu').value ? GSUG.P(mt[4]) : GSUG.defaults(tp || 'per', m.querySelector('#ngu').value)) } });
      [].forEach.call(m.querySelectorAll('[data-nt]'), function (b) { b.addEventListener('click', function () { if (!pmTouched) { var mt = GSUG.match(m.querySelector('#ngt').value, tp)[0]; PB.set(mt ? GSUG.P(mt[4]) : GSUG.defaults(tp, m.querySelector('#ngu').value)) } }) });
    }
    // ✨ SMART helper: opens by itself when a topic idea was picked
    var smb = m.querySelector('#ngsmb'); m.querySelector('#ngsm').onclick = function () { smb.style.display = smb.style.display === 'none' ? '' : 'none'; if (smb.style.display === '') m.querySelector('#sm_s').focus() };
    if (pre && !ed) { smb.style.display = ''; m.querySelector('#sm_s').value = pre.text || '' }
    m.querySelector('#sm_ok').onclick = function () { var S = m.querySelector('#sm_s').value.trim(), M = m.querySelector('#sm_m').value.trim(), R = m.querySelector('#sm_r').value.trim(), y = m.querySelector('#ngy').value;
      if (S.length < 4) { m.querySelector('#sm_s').focus(); return } var mo = /^\d{4}-\d{2}$/.test(y) ? new Date(+y.slice(0, 4), +y.slice(5, 7) - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }) : '';
      var num = (M.match(/[\d,.]+/) || [''])[0].replace(/,/g, ''), money = /aed|dirham|\$|money|save|earn|commission/i.test(M), out = S.replace(/[.!]+$/, '') + (mo && !/\bby\b/i.test(S) ? ' by ' + mo : '');
      m.querySelector('#ngt').value = out.slice(0, 120); m.querySelector('#ngt').dispatchEvent(new Event('input'));
      if (num && +num > 0 && m.querySelector('#ngu').value !== 'levels') { m.querySelector('#nga').value = num; if (money) { m.querySelector('#ngu').value = 'AED'; syncU() } }
      m.__smart = { s: S, m: M, a: m.querySelector('#sm_a').value.trim(), r: R }; smb.style.display = 'none';
      m.querySelector('#ngsm').textContent = '✅ Written the SMART way · tap to change'; m.querySelector('#ngt').focus() };
    [].forEach.call(m.querySelectorAll('[data-nqm]'), function (b) { b.onclick = function () { var d = new Date(), n = +b.getAttribute('data-nqm'); d.setDate(1); d.setMonth(d.getMonth() + n); m.querySelector('#ngy').value = d.toISOString().slice(0, 7); dl() } });
    [].forEach.call(m.querySelectorAll('[data-nsy]'), function (b) { b.onclick = function () { sty = b.getAttribute('data-nsy'); [].forEach.call(m.querySelectorAll('[data-nsy]'), function (x) { x.classList.toggle('on', x === b) }) } });
    m.querySelector('#ngs').onclick = function () {
      var t = m.querySelector('#ngt').value.trim().slice(0, 120), a = +String(m.querySelector('#nga').value).replace(/[^\d.]/g, '') || 0, y = m.querySelector('#ngy').value; var un = m.querySelector('#ngu').value === '__o' ? m.querySelector('#nguo').value.trim().slice(0, 16) || 'times' : (m.querySelector('#ngu').value || 'AED'); if (un === 'levels') a = 0; if (!/^\d{4}-\d{2}$/.test(y)) { m.querySelector('#ngm').textContent = 'Pick the month and year you want it done by.'; return }
      if (t.length < 4) { m.querySelector('#ngm').textContent = 'Write your goal first.'; return }
      var srcV = un === 'levels' ? '' : m.querySelector('#ngsrc').value; if (ed && ed.main) { D.goal.typeSet = 1; D.goal.src = srcV || undefined; D.goal.text = t; D.goal.year = +String(y).slice(0, 4); D.goal.by = y; D.goal.type = tp; D.goal.amt = a || undefined; D.goal.unit = un }
      else if (ed) { var g = goalsList(D).filter(function (x) { return x.id === ed.id })[0]; if (g) { g.typeSet = 1; g.src = srcV || undefined; g.text = t; g.by = y; g.type = tp; g.amt = a || undefined; g.unit = un } }
      else { var ng = { id: 'g' + Date.now().toString(36), typeSet: 1, src: srcV || undefined, type: tp, text: t, by: y, amt: a || undefined, unit: un, cat: pre && pre.cat || undefined, at: (function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) })(new Date()) }; goalsList(D).push(ng) }
      var tg = ng || (ed && ed.main ? D.goal : ed ? goalsList(D).filter(function (x) { return x.id === ed.id })[0] : null);
      if (tg && m.querySelector('#ngsa')) { var sa = +String(m.querySelector('#ngsa').value).replace(/[^\d.]/g, '') || 0; if (sa > 0 && a > sa && un !== 'levels') tg.stg = { amt: sa, n: m.querySelector('#ngsn').value.trim().slice(0, 80) }; else delete tg.stg }
      if (tg && m.__smart) tg.smart = m.__smart;
      if (PB && !pmTouched && window.GSUG) { var mt9 = GSUG.match(t, tp)[0]; if (mt9) PB.set(GSUG.P(mt9[4])) }
      if (tg && PB) { var PL = PB.get().map(function (p) { return { ic: p.ic, n: p.n, of: p.of, per: p.per, u: p.u } }); if (tg.lad) tg.lad.params = PL; else tg.pm = { params: PL, log: (tg.pm && tg.pm.log) || [] } } if (tg && m.querySelector('#ngprof')) { tg.prof = m.querySelector('#ngprof').value; try { if (GSUG.share) GSUG.share(tg.prof, PL) } catch (e) {} } if (tg && m.__lk) tg.lk = m.__lk;   // their S-M-A-R-T answers, used for coaching and reminders
      if (tg) { if (srcV === 'debt') { tg.loan = +String(m.querySelector('#ngln').value).replace(/[^\d.]/g, '') || undefined; tg.emi = +String(m.querySelector('#ngemi').value).replace(/[^\d.]/g, '') || undefined; tg.loanTaken = m.querySelector('#nglt').checked ? 1 : 0 } else { delete tg.loan; delete tg.emi; delete tg.loanTaken } }
      var hrv = m.querySelector('#nghr').value || '07:00', nrem = 0;
      var isLv = !!(tg && window.LVL && (tg.lad || LVL.isLevel(tg)));   // career/study goals get their own ladder instead of sales-style steps (Sam, 14 Dec 2026)
      if (tg && window.GPLAN && !isLv) { if (tg.plan) { tg.plan.style = sty; tg.plan.hr = hrv } nrem = GPLAN.autoPlan(D, tg, null, sty, hrv) }
      k.save(); m.remove(); if (window.FX && FX.win && !(isLv && ng)) FX.win(ng ? 'Goal set. I\'ve planned it ✨' : 'Goal updated ✨', nrem + ' steps on your calendar, no pop-up alerts'); k.go('plan');
      if (ng && (window.GOALQ || window.FLOWP) && (m.__ft || (window.LVL && LVL.isLevel(ng)))) setTimeout(function () { var bk = function () { if (window.GFUND && (ng.unit || 'AED') === 'AED' && +ng.amt > 0) GFUND.setup(D, k, ng, function () { k.go('plan') }); else k.go('plan') }; /* money goals: then how it's funded */ if (window.LVL && LVL.isLevel(ng)) LVL.start(D, ng, k, bk); else if (ng.type === 'pro' && window.GOALQ) GOALQ.start(D, ng, k, bk); else FLOWP.edit(D, ng, k, bk) }, 600);   // professional goals: the work interview (Sam, 14 Dec 2026)
      setTimeout(function () { var x = document.getElementById('gpgoals'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 80);
    };
  }
  function fromFlow(D, ng, k) {
    var e = new Date(); e.setDate(e.getDate() + (+ng.days || 45)); var by = e.toISOString().slice(0, 7), nm = String(ng.name || '').trim(), same = function (t) { return String(t || '').trim().toLowerCase() === nm.toLowerCase() };
    var g = D.goal && same(D.goal.text) ? D.goal : goalsList(D).filter(function (x) { return x.flow || same(x.text) }).filter(function (x) { return same(x.text) })[0];
    if (!g) { g = { id: 'g' + Date.now().toString(36), type: window.GPLAN && /^(award|lead|sales|biz)$/.test(GPLAN.kind({ text: nm, type: 'per' })) ? 'pro' : 'per', text: nm, at: new Date().toISOString().slice(0, 10) }; goalsList(D).push(g) }
    g.amt = +ng.amt || g.amt; g.unit = 'AED'; g.flow = 1; if (g === D.goal) { D.goal.by = by; D.goal.year = +by.slice(0, 4) } else g.by = by;
    if (window.GPLAN) GPLAN.autoPlan(D, g, null); k.save();
  }
  // Goals page with two tabs (Sam, 9 Dec 2026): "My goals" = up to 6 goal boxes (More goals for the rest, tap a box for its details);
  // "Set a goal" = the category boxes with ideas, then the Brian Tracy formula at the bottom. Returns the tab shown.
  function page(D, k, app) {
    css(); var L = goalsList(D), hasMain = D.goal && String(D.goal.text || '').trim();
    var act = (hasMain && !D.goal.done ? [{ id: 'main', g: D.goal, main: 1 }] : []).concat(L.filter(function (g) { return !g.done && String(g.text || '').trim() }).map(function (g) { return { id: g.id, g: g } }));
    var view = window.__gview || (act.length ? 'mine' : 'set');
    var seg = document.createElement('div'); seg.className = 'gseg full';
    // third tab: goals marked 🏆 Achieved move to their own list (Sam, 14 Dec 2026)
    var done = (hasMain && D.goal.done ? [{ id: 'main', g: D.goal, main: 1 }] : []).concat(L.filter(function (g) { return g.done && String(g.text || '').trim() }).map(function (g) { return { id: g.id, g: g } }));
    seg.style.gridTemplateColumns = '1fr 1fr 1fr'; seg.style.gap = '3px';
    seg.innerHTML = '<button data-gv="mine" class="' + (view === 'mine' ? 'on' : '') + '">🎯 My goals' + (act.length ? ' <i>' + act.length + '</i>' : '') + '</button><button data-gv="set" class="' + (view === 'set' ? 'on' : '') + '">➕ Set a goal</button><button data-gv="done" class="' + (view === 'done' ? 'on' : '') + '">🏆 Achieved' + (done.length ? ' <i>' + done.length + '</i>' : '') + '</button>';
    [].forEach.call(seg.querySelectorAll('button'), function (b) { b.style.fontSize = 'clamp(11px,3.1vw,15px)'; b.style.padding = '11px 2px'; b.style.whiteSpace = 'nowrap'; b.style.minWidth = '0'; b.style.overflow = 'hidden' });
    app.appendChild(seg);
    [].forEach.call(seg.querySelectorAll('[data-gv]'), function (b) { b.onclick = function () { window.__gview = b.getAttribute('data-gv'); k.go('plan') } });
    if (view === 'set') {
      var ct = cats(D, k); app.appendChild(ct);
      var own = document.createElement('button'); own.className = 'btn ghost full'; own.style.margin = '10px 0 4px'; own.textContent = '✍️ Write my own goal'; own.onclick = function () { addGoal(D, k) }; app.appendChild(own); var gg = document.createElement('a'); gg.className = 'btn ghost full sm'; gg.href = '/planner/goals-guide.pdf?v=20261214'; gg.target = '_blank'; gg.rel = 'noopener'; gg.style.cssText = 'display:block;text-align:center;margin:4px 0 6px'; gg.textContent = '📘 How to set a goal: open the step-by-step guide'; app.appendChild(gg); gg.textContent = '📘 Learn to set up goals with an example · tap here'; gg.style.margin = '8px 0 10px'; app.insertBefore(gg, ct); var sgb = document.createElement('button'); sgb.className = 'full'; sgb.textContent = '➕ Set a goal'; sgb.style.cssText = 'display:block;width:calc(100% - 24px);margin:0 12px 14px;padding:16px 10px;border:0;border-radius:999px;background:linear-gradient(135deg,rgba(243,220,151,.85),rgba(255,210,63,.85));color:#08142a;font:900 18px Montserrat,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(255,210,63,.25)'; sgb.onclick = function () { setBox(D, k) }; app.insertBefore(sgb, ct);   // the guide sits just under Set a goal (Sam, 19 Dec 2026)
      btEnd(app, k); return view;
    }
    if (view === 'done') {
      var fd = function (d) { var x = new Date(String(d)); return isNaN(x) ? String(d || '') : x.toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) };
      var hid = goals(D, k); hid.style.display = 'none';   // reuse its Not yet / Delete buttons
      var dc = k.card('<div class="h2" style="margin:0 0 4px">🏆 Achieved goals</div><p class="sub" style="margin:0 0 10px">Every goal you mark 🏆 Achieved is kept here, newest first.</p>' + (done.length ? done.slice().sort(function (a, b) { return String(b.g.done).localeCompare(String(a.g.done)) }).map(function (x) { var g = x.g, c = GCATS.filter(function (y) { return y[0] === gcatOf(g) })[0];
        return '<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)' + (g.own && g.own.length ? ';opacity:.72;filter:grayscale(.35)' : '') + '"><img alt="" src="' + GIMG + 'cat_' + gcatOf(g) + '.jpg" style="width:64px;height:64px;border-radius:12px;object-fit:cover;flex:none"><span style="flex:1;min-width:0"><small class="sub">' + (c ? c[1] + ' ' + esc(c[2]) : '🎯 Goal') + '</small><br><b class="notranslate" style="color:#fff">' + esc(gTitle(g)) + '</b><br><small style="color:#ffd23f;font-weight:800">🏆 Achieved ' + esc(fd(g.done)) + '</small>' + (+g.amt > 0 ? '<small class="sub"> · Target ' + (g.unit && g.unit !== 'AED' ? Math.round(+g.amt).toLocaleString('en-US') + ' ' + esc(g.unit) : 'AED ' + Math.round(+g.amt).toLocaleString('en-US')) + '</small>' : '') +
          ownLine(g) +
          '<span class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn sm" style="flex:1 1 100%" data-dno="' + esc(x.id) + '">' + (g.own && g.own.length ? '✏️ Change what I own from this goal' : '🏠 Move to my assets: tick what I own') + '</button><button class="btn ghost sm" style="flex:1" data-dnd="' + esc(x.id) + '">↺ Not yet</button><button class="btn ghost sm" style="flex:1" data-dnx="' + esc(x.id) + '">🗑 Delete</button></span></span></div>' }).join('') : '<p class="sub">No achieved goals yet. When you reach one, open it in My goals and tap 🏆 Achieved: it moves here with the date.</p>'));
      dc.classList.add('full');
      [].forEach.call(dc.querySelectorAll('[data-dno]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-dno'), x = done.filter(function (y) { return String(y.id) === id })[0]; if (x) ownPick(D, k, x.g, function () { window.__gview = 'done'; k.go('plan') }) } });
      [].forEach.call(dc.querySelectorAll('[data-dnd],[data-dnx]'), function (b) { b.onclick = function () { var d = b.hasAttribute('data-dnd'), id = b.getAttribute(d ? 'data-dnd' : 'data-dnx'), t = hid.querySelector('[data-' + (d ? 'mgd' : 'mgx') + '="' + id + '"]'); if (d) window.__gview = 'mine'; if (t) t.click() } });
      btEnd(app, k); return view;
    }
    if (!act.length) {
      k.card('<img alt="" src="' + GIMG + 'cat_prop.jpg" style="width:100%;border-radius:14px;aspect-ratio:16/9;object-fit:cover;margin-bottom:10px"><div class="h2">🎯 No goals yet</div><p class="sub">Pick a category and tap an idea, or write your own. It takes 2 minutes.</p><button class="btn full" id="gtoset">➕ Set my first goal</button>').querySelector('#gtoset').onclick = function () { window.__gview = 'set'; k.go('plan') };
      btEnd(app, k); return view;
    }
    var pct = function (g) { if (!(+g.amt > 0) || !window.GPLAN) return -1; var tr = {}; try { tr = GPLAN.track(D, g) || {} } catch (e) {} return Math.max(0, Math.min(100, Math.round((+tr.got || 0) / +g.amt * 100))) };
    var ce = function (g) { var id = gcatOf(g), c = GCATS.filter(function (x) { return x[0] === id })[0]; return c ? [c[1], c[2]] : ['🎯', 'Goal'] };
    var by = function (g) { var b = String(g.by || g.year || ''); if (!b) return ''; var x = new Date(b.length === 4 ? b + '-12-01' : b + '-01'); return isNaN(x) ? b : 'By ' + x.toLocaleString('en-US', { month: 'short', year: 'numeric' }) };
    var ring = function (p) { var r = 17, C = 2 * Math.PI * r; return '<svg class="gring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="' + r + '" stroke="rgba(255,255,255,.14)" stroke-width="5" fill="none"/><circle cx="22" cy="22" r="' + r + '" stroke="url(#gRg)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="' + (C * p / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 22 22)"/><text x="22" y="26" text-anchor="middle">' + p + '%</text></svg>' };
    var tag = function (g) { var pc = null; try { pc = window.GPLAN && GPLAN.pace ? GPLAN.pace(g, D) : null } catch (e) {} if (!pc) return '';
      if (pc.got >= +g.amt) return '<span class="gtag ok">🏆 Reached</span>'; if (pc.fresh && !pc.ok) return '<span class="gtag new">🌱 Just started</span>'; return pc.ok ? '<span class="gtag ok">✅ On track</span>' : '<span class="gtag bh">⚠️ Behind</span>' };
    var perMo = function (g, p) { if (!(g.unit === 'AED' || (!g.unit && /\bAED\b|dirham/i.test(g.text || ''))) || !(+g.amt > 0) || p >= 100) return ''; var b = String(g.by || g.year || ''), d = b.length === 4 ? new Date(+b, 11, 31) : new Date(b + '-28'); if (isNaN(d)) return ''; var n = new Date(), mo = Math.max(1, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth() + 1), left = +g.amt * (1 - Math.max(0, p) / 100);
      return '<span class="gpm">Need AED ' + Math.round(left / mo).toLocaleString('en-US') + ' / month</span>' };
    var box = function (x, i) { var g = x.g, p = pct(g), c = ce(g), cid = gcatOf(g);
      return '<button class="gbox' + (x.main ? ' gbmain' : '') + '" data-gbx="' + esc(x.id) + '"' + (i >= 6 ? ' data-gbm hidden' : '') + '><span class="gbimw"><img class="gbim" alt="" decoding="async" src="' + GIMG + 'cat_' + cid + '.jpg"></span><span class="gbin"><span class="gbh"><span class="gbn">GOAL ' + (i + 1) + '</span>' + (x.main ? '<span class="gbs">⭐</span>' : '') + '</span>' +
        '<span class="gbc">' + c[0] + ' ' + esc(c[1]) + '</span><b class="notranslate">' + esc(gTitle(g)) + '</b>' +
        '<span class="gbf">' + (p >= 0 ? ring(p) : '') + '<span class="gbm2">' + tag(g) + '<span class="gby">' + esc(by(g)) + '</span></span></span>' + perMo(g, p) + '</span></button>' };
    // goals that overlap get one tap to combine; goals kept in other sections show here too (Sam, 19 Dec 2026)
    // (Sam, 20 Dec 2026) a suggestion shows only if it can really be combined (one stage 1 per goal), can be dismissed for good, and every tap answers
    var full = goals(D, k); full.style.display = 'none';
    var SEP = (D.gq = D.gq || {}).sep = D.gq.sep || [], OV = (window.GQ ? GQ.overlaps(D) : []).filter(function (o) { return SEP.indexOf(o.big.id + '|' + o.s.id) < 0 && full.querySelector('[data-gcb="' + o.big.id + '|' + o.s.id + '"]') });
    var say = function (t) { if (window.FX && FX.toast) return FX.toast(t); var n = document.createElement('div'); n.textContent = t; n.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:10300;max-width:88vw;padding:12px 16px;border-radius:14px;background:#0E1F3D;color:#fff;font:700 14px Montserrat,system-ui;box-shadow:0 8px 24px rgba(0,0,0,.4);text-align:center'; document.body.appendChild(n); setTimeout(function () { n.remove() }, 2800) };
    var gOver = function () { return OV.slice(0, 2).map(function (o, i) { return '<div style="margin:8px 0;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,179,71,.6);background:rgba(255,179,71,.08)"><b style="color:#ffb347">🔗 These look like one goal</b><div class="sub" style="font-size:12.5px;margin:3px 0 6px">“' + esc(String(o.s.text).slice(0, 50)) + '” (' + 'AED ' + Math.round(+o.s.amt).toLocaleString('en-US') + ') fits inside “' + esc(String(o.big.text).slice(0, 50)) + '”. Combined, it counts once, as stage 1.</div><div class="row" style="gap:6px"><button class="btn sm" data-gov="' + i + '" style="flex:2">🔗 Combine them</button><button class="btn ghost sm" data-gsep="' + i + '" style="flex:1">Keep them separate</button></div></div>' }).join('') };
        var gc = k.card('<div class="h2" style="margin:0 0 4px">🎯 My goals</div><p class="sub" style="margin:0 0 6px">Tap a goal to see its plan and update it.</p>' + (window.GQ ? GQ.flowHTML(D) : '') + gOver() + '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gRg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3ce6d2"/><stop offset="1" stop-color="#ffd23f"/></linearGradient></defs></svg><div class="gboxes">' + act.map(box).join('') + '</div>' +
      (act.length > 6 ? '<button class="btn ghost full" id="gbmore" style="margin-top:10px">More goals (' + (act.length - 6) + ') ›</button>' : '') +
      '<button class="btn sm" id="gbadd" style="margin-top:10px;width:100%">➕ Add a new goal</button>');
    gc.classList.add('full');   // full width on tablets and computers, 2 goal boxes per row (Sam, 9 Dec 2026)
    [].forEach.call(gc.querySelectorAll('[data-gov]'), function (b) { b.onclick = function () { var o = OV[+b.getAttribute('data-gov')], bt = full.querySelector('[data-gcb="' + o.big.id + '|' + o.s.id + '"]'); if (bt) bt.click(); else say('“' + String(o.big.text).slice(0, 40) + '” already has a stage 1. Only one goal can sit inside it.') } });
    [].forEach.call(gc.querySelectorAll('[data-gsep]'), function (b) { b.onclick = function () { var o = OV[+b.getAttribute('data-gsep')]; SEP.push(o.big.id + '|' + o.s.id); k.save(); say('👍 Kept as two separate goals. I won\'t suggest this again.'); k.go('plan') } });
    try { var EL = []; ((D.grow && D.grow.fam) || []).forEach(function (g) { if (!g.done) EL.push(['👨‍👩‍👧', g.t, 'Family', 'fam']) }); (window.GPLAN && GPLAN.portGoals ? GPLAN.portGoals(D) : []).forEach(function (g) { EL.push(['💰', g.n, 'Portfolio', 'port']) });
      if (EL.length) { var ed2 = document.createElement('div'); ed2.style.marginTop = '12px'; ed2.innerHTML = '<div class="lbl">📂 Also in my Planner · ' + EL.length + '</div>' + EL.map(function (x) { return '<button type="button" class="btn ghost sm full" style="margin-top:6px;text-align:left" data-gel="' + x[3] + '">' + x[0] + ' ' + esc(String(x[1] || '').slice(0, 60)) + ' <small style="opacity:.75">· ' + x[2] + ' ›</small></button>' }).join('');
        gc.insertBefore(ed2, gc.querySelector('#gbadd')); [].forEach.call(ed2.querySelectorAll('[data-gel]'), function (b) { b.onclick = function () { k.go(b.getAttribute('data-gel')) } }) } } catch (e) {}   // the detailed cards stay ready; a tapped box shows its card in a sheet
    var mb = gc.querySelector('#gbmore'); if (mb) mb.onclick = function () { var hid = gc.querySelector('[data-gbm][hidden]'); [].forEach.call(gc.querySelectorAll('[data-gbm]'), function (e) { e.hidden = !hid }); mb.textContent = hid ? 'Show fewer ‹' : 'More goals (' + (act.length - 6) + ') ›' };
    gc.querySelector('#gbadd').onclick = function () { window.__gview = 'set'; k.go('plan') };
    [].forEach.call(gc.querySelectorAll('[data-gbx]'), function (b) { b.onclick = function () {
      var el = full.querySelector('[data-grow="' + b.getAttribute('data-gbx') + '"]'); if (!el) return; var home = el.parentNode, nx = el.nextSibling;
      var m = document.createElement('div'); m.className = 'ob-wel gsheet'; m.innerHTML = '<div style="text-align:left"><div style="text-align:right"><button class="btn ghost sm" data-gsx>✕ Close</button></div></div>';
      var inner = m.firstChild; inner.appendChild(el); var mo = el.querySelector('.gmore'), rb = el.querySelector('[data-gmore]'); if (mo && mo.hidden && rb) rb.click();
      var close = function () { if (el.parentNode === inner) home.insertBefore(el, nx); m.remove() };
      m.querySelector('[data-gsx]').onclick = close; m.onclick = function (e) { if (e.target === m) close() };
      document.body.appendChild(m); setTimeout(function () { fpArrows(m) }, 60) } });
    btEnd(app, k); var dn = act.length; return view;
  }
  // first thing after login: a pop-up to set up the profile, then Let's get real (Sam, 11 Dec 2026)
  function profPop(D, k) {
    css(); var first = String((k.S && k.S.name) || '').split(' ')[0];
    var o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'obpp'; o.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.9);display:flex;align-items:center;justify-content:center;padding:14px';
    var box = document.createElement('div'); box.style.cssText = 'max-width:560px;width:100%;max-height:calc(100dvh - 28px);overflow:auto'; o.appendChild(box); document.body.appendChild(o);
    var done = function () { if (o.parentNode) o.remove(); EP = false; k.go('home') };
    var k2 = { S: k.S, save: k.save, go: function () { done() }, card: function (h) { var sc = document.createElement('section'); sc.className = 'card'; sc.style.margin = '0'; sc.innerHTML = h; box.innerHTML = ''; box.appendChild(sc); return sc } };
    EP = true; var c = card(D, k2);
    var h2 = c.querySelector('.h2'); if (h2) h2.innerHTML = '👋 Welcome' + (first ? ', ' + esc(first) : '') + '! First, tell us about you';
    var sb = h2 && h2.nextElementSibling; if (sb && sb.classList.contains('sub')) sb.textContent = 'Where you work and what you do, so every tip and example fits you. Then we get real about your numbers.';
    [].forEach.call(c.querySelectorAll('.ob-st,.ob-bar'), function (x) { x.style.display = 'none' });
    [].forEach.call(c.querySelectorAll('.ob-bar + .sub'), function (x) { x.style.display = 'none' });
    var later = function () { if (o.parentNode) o.remove(); EP = false; document.removeEventListener('keydown', esc1) }, esc1 = function (e) { if (e.key === 'Escape') later() };
    document.addEventListener('keydown', esc1);
    var sk = c.querySelector('#obsk'); if (sk) { sk.textContent = '⏭️ I\'ll do it later: let me look around first (Esc)'; sk.style.cssText = 'display:block;text-align:center;margin-top:10px;color:#9FB2CF;font:700 13px Montserrat,system-ui'; sk.onclick = function (e) { e.preventDefault(); later() } }   // not a permanent skip: it comes back as they move around (Sam, 11 Dec 2026)
    return o;
  }
  window.ONB = { dropGoal: dropGoal, combine: combine, gTitle: gTitle, profPop: profPop, profDone: profDone, gclean: goalsList, propNeeds: propNeeds, page: page, fromFlow: fromFlow, goals: goals, addGoal: addGoal, editProfile: editProfile, retest: retest, css: css, strip: strip, cats: cats, formula: stepBox, why: why, welcome: welcome, card: card, step: stepNow, parse: cvParse, rungs: RUNGS };
})();
