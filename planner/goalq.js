/* GOALQ — the goal interview (Sam, 14 Dec 2026).
   When someone sets a professional goal, ask about their work one question at a time: profession, how they get paid,
   what one "win" is worth, how many emails, calls, meetings… make one win, and how long each takes.
   Every 3 questions a short note says why: the answers break the goal into units of effort, each with a money value.
   The result becomes the goal's flow (FLOWP chain), so the app can push daily units and show what each one is worth. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function num(v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 }
  function A(n) { return 'AED ' + Math.round(+n || 0).toLocaleString('en-US') }
  function sing(n) { n = String(n || '').toLowerCase(); if (/sms|email|whatsapp|message|linkedin|outreach/.test(n)) return 'message'; if (/post|ads?\b|offer/.test(n)) return 'post'; if (/referral/.test(n)) return 'referral ask'; n = n.replace(/ \/.*$/, '').replace(/ & .*$/, '').replace(/,.*$/, ''); return n.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') }
  function per(x, u) { x = +x || 0; if (x <= 0) return '0'; if (x >= 0.95) return f1(x < 10 ? Math.round(x * 10) / 10 : x); if (u === 'days') return '—'; var e = Math.round(1 / x); return e <= 1 ? '1' : '1 every ' + e + ' ' + u }
  function f1(n) { n = +n || 0; return n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? String(Math.round(n)) : String(Math.round(n * 10) / 10) }

  // ready-made professions: what one win is, what it's worth, and the chain of effort below it (closest to the win first)
  // s: [name, question, typical number, typical minutes each]; r: [result name, question for its value, typical, minutes for the result itself]
  var P = {
    broker: { t: '🏠 Real estate agent / broker', ind: 'Real estate', pay: 'comm', r: ['Deals', 'Average commission you earn per deal', 25000, 180, 'Closing 1 deal (offer, paperwork, transfer)'],
      s: [['Viewings / meetings', 'How many viewings or meetings lead to 1 deal?', 4, 60], ['Calls', 'How many calls set up 1 viewing or meeting?', 15, 5], ['WhatsApp, SMS & emails', 'How many messages lead to 1 call back?', 4, 2]] },
    acct: { t: '🧮 Accountant / bookkeeper', ind: 'Banking & finance', pay: 'both', r: ['Clients', 'How much does 1 client pay you a year?', 12000, 120, 'Onboarding 1 new client'], dh: 8,
      s: [['Proposals', 'How many proposals do you send to win 1 client?', 3, 90], ['Meetings', 'How many meetings lead to 1 proposal?', 2, 60], ['Calls', 'How many calls get you 1 meeting?', 5, 15], ['Emails, SMS & LinkedIn', 'How many messages get you 1 call?', 10, 3]] },
    sales: { t: '💼 Sales executive', ind: 'Sales', pay: 'both', r: ['Sales', 'Commission or bonus you earn per sale', 1500, 60, 'Closing 1 sale'],
      s: [['Demos / meetings', 'How many demos or meetings lead to 1 sale?', 3, 45], ['Calls', 'How many calls set up 1 demo or meeting?', 10, 8], ['Emails & messages', 'How many emails or messages lead to 1 call?', 5, 3]] },
    ins: { t: '🛡️ Insurance / financial advisor', ind: 'Banking & finance', pay: 'comm', r: ['Policies', 'Commission you earn per policy', 2000, 90, 'Issuing 1 policy'],
      s: [['Meetings', 'How many meetings lead to 1 policy?', 3, 60], ['Calls', 'How many calls set up 1 meeting?', 12, 8], ['Messages & referral asks', 'How many messages or referral asks lead to 1 call?', 4, 3]] },
    car: { t: '🚗 Car sales', ind: 'Sales', pay: 'both', r: ['Cars sold', 'Commission you earn per car', 1200, 90, 'Delivering 1 car'],
      s: [['Test drives', 'How many test drives lead to 1 sale?', 3, 40], ['Enquiries', 'How many showroom visits or enquiries lead to 1 test drive?', 4, 15], ['Follow-up messages', 'How many follow-up messages bring 1 enquiry back?', 3, 2]] },
    hr: { t: '🧑‍💼 Recruiter / HR', ind: 'Services', pay: 'both', r: ['Hires', 'Fee or bonus you earn per hire', 5000, 120, 'Closing 1 hire (offer, onboarding)'],
      s: [['Interviews', 'How many interviews lead to 1 hire?', 4, 45], ['CVs screened', 'How many CVs do you screen for 1 interview?', 3, 10], ['Candidates contacted', 'How many candidates do you contact for 1 CV?', 4, 5]] },
    law: { t: '⚖️ Lawyer / consultant', ind: 'Services', pay: 'biz', r: ['Clients / cases', 'Average fee per client or case', 15000, 60, 'Signing 1 client'], dh: 20,
      s: [['Consultations', 'How many consultations lead to 1 signed client?', 3, 60], ['Enquiries & calls', 'How many enquiries or calls lead to 1 consultation?', 3, 15], ['Posts & referral asks', 'How many posts or referral asks bring 1 enquiry?', 5, 10]] },
    agency: { t: '📣 Marketing / agency', ind: 'Self-employed', pay: 'biz', r: ['Retainer clients', 'How much does 1 client pay you a year?', 36000, 240, 'Onboarding 1 client'], dh: 25,
      s: [['Pitches', 'How many pitches win 1 client?', 3, 180], ['Meetings', 'How many meetings lead to 1 pitch?', 2, 60], ['Outreach messages', 'How many outreach messages get you 1 meeting?', 15, 5]] },
    doc: { t: '🩺 Doctor / clinic / therapist', ind: 'Healthcare', pay: 'biz', r: ['Sessions / patients', 'What you earn per session or patient', 300, 45, 'Seeing 1 patient'],
      s: [['Bookings & enquiries', 'How many enquiries lead to 1 booked session?', 2, 10], ['Posts & referral asks', 'How many posts or referral asks bring 1 enquiry?', 4, 15]] },
    tutor: { t: '📚 Tutor / teacher / trainer', ind: 'Education', pay: 'biz', r: ['Students / clients', 'What 1 student or client pays you a month', 800, 60, 'Starting 1 student'], dh: 8,
      s: [['Trial lessons', 'How many trial lessons lead to 1 student?', 2, 60], ['Enquiries', 'How many enquiries lead to 1 trial?', 3, 10], ['Posts & messages', 'How many posts or messages bring 1 enquiry?', 5, 10]] },
    free: { t: '🧑‍💻 Freelancer / designer / photographer', ind: 'Self-employed', pay: 'biz', r: ['Projects', 'Profit you make per project', 3000, 600, 'Delivering 1 project'],
      s: [['Proposals', 'How many proposals win 1 project?', 3, 60], ['Calls', 'How many calls lead to 1 proposal?', 2, 20], ['Outreach messages', 'How many outreach messages lead to 1 call?', 8, 4]] },
    biz: { t: '🏪 Business / shop owner', ind: 'Retail', pay: 'biz', r: ['Customers', 'Profit you make per customer', 200, 20, 'Serving 1 customer'],
      s: [['Enquiries / visitors', 'How many enquiries or visitors make 1 customer?', 4, 5], ['Posts, ads & offers', 'How many posts, ads or offers bring 1 enquiry?', 5, 20]] },
    drive: { t: '🚕 Driver / delivery', ind: 'Logistics', pay: 'biz', r: ['Trips / orders', 'What you earn per trip or order', 35, 30, 'Doing 1 trip'],
      s: [['Hours online', 'How many hours online does 1 trip take, on average?', 1, 60]] },
    serve: { t: '🍽️ Restaurant / hospitality staff', ind: 'Hospitality', pay: 'both', r: ['Tables served', 'Average tips and bonus you earn per table', 20, 0, 'Serving 1 table'],
      s: [['Hours on the floor', 'How many hours on the floor for each table you serve?', 0.5, 60]] },
    callc: { t: '🎧 Call centre / customer service', ind: 'Services', pay: 'both', r: ['Calls resolved', 'Bonus or pay you earn per call fully resolved', 5, 0, 'Resolving 1 call'],
      s: [['Incoming calls answered', 'How many calls do you answer for each one fully resolved?', 1.2, 6]] },
    shop: { t: '🛍️ Shop / retail staff', ind: 'Retail', pay: 'both', r: ['Sales made', 'Commission or bonus you earn per sale', 10, 0, 'Closing 1 sale'],
      s: [['Customers served', 'How many customers do you serve for each sale?', 4, 5]] },
    job: { t: '🏢 Salaried job (manager, engineer, nurse, office…)', ind: '', pay: 'salary', sal: 1 } };
  var ORDER = ['broker', 'acct', 'sales', 'ins', 'car', 'hr', 'law', 'agency', 'doc', 'tutor', 'free', 'biz', 'serve', 'callc', 'shop', 'drive', 'job'];
  // for "Other": how they're paid decides what one win is, and the activities they pick become the chain
  var PAY = [['comm', '💸 Commission per sale or deal', 'Deals / sales', 'Average commission per deal or sale', 3000],
    ['fee', '🤝 Fees per client', 'Clients', 'What 1 client pays you a year', 10000],
    ['proj', '📦 Per project or order', 'Projects / orders', 'Profit per project or order', 2000],
    ['hour', '⏱️ Per hour or session', 'Sessions / hours', 'What you earn per session or hour', 200],
    ['prod', '🛍️ Selling products', 'Sales', 'Profit per sale', 100],
    ['salary', '💼 Salary only', '', '', 0]];
  var ACT = [['Meetings', 60, 3], ['Proposals / quotes', 60, 3], ['Site visits / viewings', 60, 3], ['Demos / trials', 45, 3], ['Interviews', 45, 4], ['Calls', 10, 8], ['Follow-ups', 5, 3],
    ['Emails, SMS & WhatsApp', 3, 6], ['Social posts / ads', 20, 5], ['Referral asks', 5, 4], ['Applications', 30, 5]];

  function guess(D) {   // pre-pick the profession from the profile
    var r = String(((D.prof || {}).role || '') + ' ' + ((D.prof || {}).ind || '')).toLowerCase();
    var M = [['broker', /real estate|realtor|broker|leasing|propert/], ['acct', /account|bookkeep|audit|tax/], ['ins', /insurance|financial advis|wealth advis/], ['car', /car sales|automotive/], ['sales', /sales/],
      ['hr', /\bhr\b|recruit|talent/], ['law', /lawyer|legal|consult/], ['agency', /marketing|agency|advertis/], ['doc', /doctor|clinic|therap|dentist|physio/], ['tutor', /tutor|teacher|trainer|coach|fitness/],
      ['free', /freelanc|design|photograph|creator|influencer|video/], ['biz', /business owner|shop|founder|ceo|restaurant|salon/], ['serve', /waiter|waitress|server|barista|hospitality|hotel|restaurant staff|chef|bartender/], ['callc', /call cent|customer service|support agent|telesales/], ['shop', /retail|cashier|shop assistant|store staff|sales associate/], ['drive', /driver|delivery|taxi|rider/],
      ['job', /engineer|manager|nurse|it \/|software|office|receptionist|bank|pharmac|technician|admin/]];
    for (var i = 0; i < M.length; i++) if (M[i][1].test(r)) return M[i][0];
    return '';
  }
  var WHY = [['🧩', 'Why I\'m asking', 'Every professional goal is made of small units of effort: messages, calls, meetings, proposals. Your answers let me count exactly how many of each you need, so the goal breaks down into what to do today.'],
    ['💰', 'Each unit gets a money value', 'Next I put a price on your effort. You\'ll see that one call or one message is worth real money to you, so every unit you do counts towards the goal.'],
    ['⏱️', 'Almost there', 'With the time each unit takes, I check the plan fits your week, then push you the right amount each day, no more and no less.'],
    ['📐', 'Last few', 'These answers fine-tune the breakdown into quarter, month, week and day targets for this goal.']];

  function css() { if (document.getElementById('gqcss')) return; var s = document.createElement('style'); s.id = 'gqcss';
    s.textContent = '.gq>div{text-align:left!important}.gq-bar{height:6px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin:2px 0 12px}.gq-bar i{display:block;height:100%;background:linear-gradient(90deg,#F3DC97,#ffd23f);border-radius:9px}' +
      '.gq-k{font:800 11px Montserrat,system-ui;letter-spacing:.12em;color:#F3C448;text-transform:uppercase}.gq h2{margin:4px 0 6px;font-size:21px;line-height:1.25}.gq-ch{display:flex;flex-direction:column;gap:7px;margin:10px 0}' +
      '.gq-ch button{text-align:left;padding:12px 14px;border-radius:14px;border:1px solid rgba(243,220,151,.3);background:rgba(255,255,255,.04);color:#e6edf8;font:700 14.5px Montserrat,system-ui;cursor:pointer}.gq-ch button.on{background:#F3C448;color:#071124;border-color:#F3C448}' +
      '.gq-why{text-align:center!important}.gq-why .e{font-size:54px;line-height:1;margin:8px 0}.gq-n{display:flex;gap:8px;align-items:center}.gq-n .in{flex:1;min-width:0;font-size:18px;font-weight:800}.gq-tm .in{font-size:16px;padding-left:10px;padding-right:6px}.gq-t th{white-space:nowrap}.gq-n span{font-weight:800;color:#AFC0D8}' +
      '.gq-nav{display:flex;gap:8px;margin-top:14px}.gq-nav .btn{flex:1}.gq-t{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0}.gq-t th{color:#F3C448;text-align:right;padding:4px}.gq-t th:first-child,.gq-t td:first-child{text-align:left}.gq-t td{padding:5px 4px;border-top:1px solid rgba(255,255,255,.08);text-align:right}' +
      '.gq-w{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.gq-w div{border:1px solid rgba(243,196,72,.35);border-radius:12px;padding:8px 10px;background:rgba(243,196,72,.07)}.gq-w b{display:block;color:#F3DC97;font-size:16px}.gq-w small{color:#AFC0D8}.gq-tm{display:grid;grid-template-columns:1fr 128px;gap:6px;align-items:center;margin:6px 0}.gq-tm label{font-size:13px;font-weight:700}';
    document.head.appendChild(s) }

  function start(D, g, k, cb) {
    css(); D.prof = D.prof || {}; var old = (g.chain && g.chain.qa) || D.prof.gq || {};
    var A0 = { pk: old.pk || guess(D), prof: old.prof || (D.prof.role || ''), ind: old.ind || (D.prof.ind || ''), pay: old.pay || '', rn: old.rn || '', val: old.val || '', acts: (old.acts || []).slice(), s: {}, mn: {}, hw: old.hw || 8, wd: old.wd || 6, dh: old.dh || '', want: '', raise: old.raise || '', ms: old.ms || 4 };
    var isM = (g.unit || 'AED') === 'AED' && +g.amt > 0, hasN = +g.amt > 0;
    var m = document.createElement('div'); m.className = 'ob-wel gq'; document.body.appendChild(m);
    var hist = [], cur = 0, asked = 0;

    // the questions, worked out from the answers so far
    function pack() { var p = P[A0.pk]; if (p && !p.sal) return { r: p.r, s: p.s, dh: p.dh }; return null }
    function chain() {   // [{n, q, d, mn}] from the result down
      var p = pack();
      if (p) return [{ n: p.r[0], q: p.r[1], d: p.r[2], mn: p.r[3], ml: p.r[4] }].concat(p.s.map(function (x) { return { n: x[0], q: x[1], d: x[2], mn: x[3] } }));
      if (salaried()) return [{ n: 'Milestones', q: 'How many milestones stand between you and the promotion or raise? (a course, a certificate, a big project…)', d: 4, mn: 0 }, { n: 'Deliverables', q: 'How many deliverables complete 1 milestone? (a module passed, a report, a task signed off)', d: 3, mn: 0 }, { n: 'Focus hours', q: 'How many focused hours does 1 deliverable take?', d: 8, mn: 60 }];
      var py = PAY.filter(function (x) { return x[0] === A0.pay })[0] || PAY[0], L = [{ n: A0.rn || py[2], q: py[3], d: py[4], mn: 60, ml: 'Closing 1 ' + String(A0.rn || py[2]).toLowerCase().replace(/s$/, '') }];
      A0.acts.forEach(function (a, i) { var t = ACT.filter(function (x) { return x[0] === a })[0] || [a, 15, 4]; L.push({ n: a, q: 'How many ' + sing(a) + 's lead to 1 ' + String(L[i].n).toLowerCase().replace(/ \/.*$/, '').replace(/s$/, '') + '?', d: t[2], mn: t[1] }) });
      return L;
    }
    function salaried() { return A0.pk === 'job' || (A0.pk === 'other' && A0.pay === 'salary') }
    function Q() {   // the full list of question screens
      var q = [{ id: 'pk' }];
      if (A0.pk === 'other') q.push({ id: 'prof' }, { id: 'ind' }, { id: 'pay' });
      if (salaried()) { q.push({ id: 'raise' }); chain().forEach(function (s, i) { q.push({ id: 's' + i, i: i }) }) }
      else {
        if (A0.pk === 'other') q.push({ id: 'rn' }, { id: 'acts' });
        q.push({ id: 'val' }); chain().forEach(function (s, i) { if (i) q.push({ id: 's' + i, i: i }) });
      }
      if (!hasN && !salaried()) q.push({ id: 'want' });
      if (!salaried()) q.push({ id: 'time' });   // salaried: the focus hours already are the time
      q.push({ id: 'hw' }, { id: 'wd' });
      if (!salaried() && (pack() || {}).dh || (A0.pk === 'other' && (A0.pay === 'fee' || A0.pay === 'hour'))) q.push({ id: 'dh' });
      // a "why" note after every 3 questions
      var out = [], n = 0; q.forEach(function (x, i) { out.push(x); n++; if (n % 3 === 0 && i < q.length - 1) out.push({ id: 'why', w: Math.min(WHY.length - 1, n / 3 - 1) }) });
      out.push({ id: 'res' }); return out;
    }
    function draw() {
      var L = Q(); if (cur >= L.length) cur = L.length - 1; var x = L[cur], qs = L.filter(function (y) { return y.id !== 'why' && y.id !== 'res' }), qn = qs.indexOf(x) + 1, pc = Math.round(cur / (L.length - 1) * 100);
      var C = chain(), unit1 = function (i) { return sing(C[i].n) }, h = '', cta = 'Next →', nav = true;
      var head = '<div class="gq-bar"><i style="width:' + pc + '%"></i></div>' + (qn ? '<div class="gq-k">Question ' + qn + ' of ' + qs.length + '</div>' : '');
      var inp = function (id, v, unit, ph) { return '<div class="gq-n"><input class="in" id="' + id + '" inputmode="decimal" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">' + (unit ? '<span>' + unit + '</span>' : '') + '</div>' };
      if (x.id === 'pk') { h = '<h2>What do you do for work?</h2><p class="sub">I\'ll ask questions that fit your job, to break <b class="notranslate">' + esc(g.text) + '</b> into units of effort.</p><div class="gq-ch">' + ORDER.map(function (o) { return '<button data-ch="' + o + '" class="' + (A0.pk === o ? 'on' : '') + '">' + P[o].t + '</button>' }).join('') + '<button data-ch="other" class="' + (A0.pk === 'other' ? 'on' : '') + '">✍️ Something else (I\'ll type it)</button>' + (window.LVL ? '<button data-ch="lvl">🎓 Studies, a certificate or a career level (measured in levels, not money)</button>' : '') + '</div>'; nav = 'pick' }
      else if (x.id === 'prof') h = '<h2>What is your profession?</h2><p class="sub">In your own words, e.g. "Interior designer", "Mortgage advisor", "Event planner".</p><input class="in" id="gqv" value="' + esc(A0.prof) + '" placeholder="My profession">';
      else if (x.id === 'ind') h = '<h2>Which industry are you in?</h2><p class="sub">e.g. Construction, Hospitality, Banking, Healthcare, Retail, Technology.</p><input class="in" id="gqv" value="' + esc(A0.ind) + '" placeholder="My industry">';
      else if (x.id === 'pay') { h = '<h2>How do you get paid for your work?</h2><p class="sub">This decides what one "win" is for you.</p><div class="gq-ch">' + PAY.map(function (o) { return '<button data-ch="' + o[0] + '" class="' + (A0.pay === o[0] ? 'on' : '') + '">' + o[1] + '</button>' }).join('') + '</div>'; nav = 'pick' }
      else if (x.id === 'rn') { var py = PAY.filter(function (o) { return o[0] === A0.pay })[0] || PAY[0]; h = '<h2>What is one "win" in your work that brings money?</h2><p class="sub">The thing you count: a deal, a client, a project, an order, a booking…</p><input class="in" id="gqv" value="' + esc(A0.rn || py[2]) + '" placeholder="e.g. Signed clients">' }
      else if (x.id === 'acts') { h = '<h2>What do you do that leads to a ' + esc(unit1(0)) + '?</h2><p class="sub">Pick up to 3, <b>starting with the one closest to the win</b>. E.g. Meetings, then Calls, then Emails.</p><div class="gq-ch">' + ACT.map(function (o) { var j = A0.acts.indexOf(o[0]); return '<button data-ac="' + esc(o[0]) + '" class="' + (j >= 0 ? 'on' : '') + '">' + (j >= 0 ? (j + 1) + '. ' : '') + esc(o[0]) + '</button>' }).join('') + '</div>' }
      else if (x.id === 'val') h = '<h2>' + esc(C[0].q.replace(/\?$/, '')) + '?</h2><p class="sub">One ' + esc(unit1(0)) + ' is your unit of result. A typical figure is filled in: change it to yours.</p>' + inp('gqv', A0.val || C[0].d, 'AED');
      else if (x.id === 'raise') h = '<h2>How much more a month would the promotion or raise pay you?</h2><p class="sub">This puts a money value on every hour you invest in getting there.</p>' + inp('gqv', A0.raise || 3000, 'AED / month');
      else if (/^s\d/.test(x.id)) { var i = x.i, d = A0.s[i] != null ? A0.s[i] : C[i].d; h = '<h2>' + esc(C[i].q) + '</h2><p class="sub">' + (salaried() ? 'A rough number is fine; you can change it later.' : 'Not sure? Keep the typical number for now. After a few weeks of logging, use your real numbers.') + '</p>' + inp('gqv', d, esc(String(C[i].n).toLowerCase())) }
      else if (x.id === 'want') h = '<h2>How much money do you want this goal to bring you?</h2><p class="sub">By the goal\'s date. Measuring it in money lets me count the units of effort it takes.</p>' + inp('gqv', A0.want || '', 'AED', 'e.g. 120000');
      else if (x.id === 'time') { h = '<h2>How long does each one take you?</h2><p class="sub">In minutes, on average. Typical times are filled in.</p>' + C.map(function (s, i) { if (i === 0 && salaried()) return ''; var v = A0.mn[i] != null ? A0.mn[i] : s.mn; return '<div class="gq-tm"><label for="gqm' + i + '">' + esc(i === 0 ? (s.ml || ('1 ' + unit1(0))) : '1 ' + sing(s.n)) + '</label>' + inp('gqm' + i, v, 'min') + '</div>' }).join('') }
      else if (x.id === 'hw') h = '<h2>How many hours a week can you give to this goal?</h2><p class="sub">Outside your normal workload, or inside it if this IS your work.</p>' + inp('gqv', A0.hw, 'hours / week');
      else if (x.id === 'wd') { h = '<h2>How many days a week do you work on it?</h2><div class="gq-ch">' + [5, 6, 7].map(function (n) { return '<button data-ch="' + n + '" class="' + (+A0.wd === n ? 'on' : '') + '">' + n + ' days a week</button>' }).join('') + '</div>'; nav = 'pick' }
      else if (x.id === 'dh') h = '<h2>After you win a ' + esc(unit1(0)) + ', how many hours a month does the work take?</h2><p class="sub">So I don\'t push you to take on more than you can deliver.</p>' + inp('gqv', A0.dh || (pack() || {}).dh || 8, 'hours / month');
      else if (x.id === 'why') { var w = WHY[x.w]; h = '<div class="gq-why"><div class="e">' + w[0] + '</div><h2>' + esc(w[1]) + '</h2><p class="sub" style="font-size:14.5px">' + esc(w[2]) + '</p></div>'; cta = 'Continue →' }
      else if (x.id === 'res') { h = result(); cta = '✅ Use this for my goal' }
      m.innerHTML = '<div>' + head + h + '<div class="gq-nav">' + (cur ? '<button class="btn ghost" id="gqb">‹ Back</button>' : '') + (nav === 'pick' && x.id !== 'res' ? '' : '<button class="btn" id="gqn">' + cta + '</button>') + '</div>' +
        (x.id === 'res' ? '<button class="btn ghost full" id="gqe" style="margin-top:8px">✏️ Adjust the numbers myself</button>' : '') + '<div class="sub" id="gqm" style="text-align:center;color:#ff9b9b;min-height:16px;margin-top:6px"></div><div style="text-align:center"><a href="#" id="gqx" class="sub" style="color:#9FB2CF">' + (x.id === 'res' ? 'Not now' : 'Finish later') + '</a></div></div>';
      var q = function (s) { return m.querySelector(s) }, msg = function (t) { q('#gqm').textContent = t };
      m.firstChild.scrollTop = 0;
      [].forEach.call(m.querySelectorAll('[data-ch]'), function (b) { b.onclick = function () { var v = b.getAttribute('data-ch'); if (x.id === 'pk' && v === 'lvl') { m.remove(); LVL.start(D, g, k, cb); return } if (x.id === 'pk') { if (v !== A0.pk) { A0.s = {}; A0.mn = {}; A0.val = '' } A0.pk = v } else if (x.id === 'pay') { if (v !== A0.pay) { A0.s = {}; A0.mn = {}; A0.val = ''; A0.rn = '' } A0.pay = v } else if (x.id === 'wd') A0.wd = +v; go(1) } });
      [].forEach.call(m.querySelectorAll('[data-ac]'), function (b) { b.onclick = function () { var v = b.getAttribute('data-ac'), j = A0.acts.indexOf(v); if (j >= 0) A0.acts.splice(j, 1); else if (A0.acts.length < 3) A0.acts.push(v); else { msg('Up to 3. Tap one to remove it first.'); return } A0.s = {}; A0.mn = {}; draw() } });
      var v1 = q('#gqv'); if (v1 && !('ontouchstart' in window)) v1.focus();
      if (v1) v1.onkeydown = function (e) { if (e.key === 'Enter') q('#gqn').click() };
      if (q('#gqb')) q('#gqb').onclick = function () { cur = Math.max(0, cur - 1); draw() };
      q('#gqx').onclick = function (e) { e.preventDefault(); save(false); m.remove(); if (cb) cb(false) };
      if (q('#gqe')) q('#gqe').onclick = function () { apply(); m.remove(); if (window.FLOWP) FLOWP.edit(D, g, k, cb) };
      if (q('#gqn')) q('#gqn').onclick = function () {
        var v = v1 ? v1.value.trim() : '';
        if (x.id === 'prof') { if (v.length < 2) return msg('Type your profession.'); A0.prof = v.slice(0, 60) }
        else if (x.id === 'ind') { if (v.length < 2) return msg('Type your industry.'); A0.ind = v.slice(0, 60) }
        else if (x.id === 'rn') { if (v.length < 2) return msg('Name your win, e.g. Clients.'); A0.rn = v.slice(0, 30) }
        else if (x.id === 'acts') { if (!A0.acts.length) return msg('Pick at least one.') }
        else if (x.id === 'val') { if (!num(v)) return msg('Put in a number.'); A0.val = num(v) }
        else if (x.id === 'raise') { if (!num(v)) return msg('Put in a number.'); A0.raise = num(v) }
        else if (/^s\d/.test(x.id)) { if (!num(v)) return msg('Put in a number.'); A0.s[x.i] = num(v) }
        else if (x.id === 'want') { if (!num(v)) return msg('Put in an amount.'); A0.want = num(v) }
        else if (x.id === 'time') C.forEach(function (s, i) { var e = q('#gqm' + i); if (e) A0.mn[i] = num(e.value) });
        else if (x.id === 'hw') { if (!num(v)) return msg('Put in the hours.'); A0.hw = num(v) }
        else if (x.id === 'dh') A0.dh = num(v);
        else if (x.id === 'res') { apply(); save(true); m.remove(); if (window.FX && FX.win) FX.win('Your goal is broken into units 📐', 'Daily targets, and what each unit is worth'); if (cb) cb(true); return }
        go(1) };
    }
    function go(n) { cur += n; draw() }

    function build() {   // the goal's flow from the answers
      var C = chain(), sal = salaried(), L = C.map(function (s, i) { var v = i === 0 ? (sal ? (+A0.s[0] || s.d) : (+A0.val || s.d)) : (A0.s[i] != null ? +A0.s[i] : s.d); return { n: s.n, v: v, q: i ? s.q : '', mn: A0.mn[i] != null ? +A0.mn[i] : s.mn } });
      var c = { tpl: sal ? 'promo' : 'q', lab: '🧭 ' + (A0.pk === 'other' ? (A0.prof || 'My work') : P[A0.pk].t.replace(/^\S+\s/, '')), L: L, wd: +A0.wd || 6, hw: +A0.hw || 0, dh: +A0.dh || 0 };
      if (sal) { c.raise = +A0.raise || 0; c.ms = L[0].v; c.nm = 1 }   // counted in milestones; each is worth a share of a year's raise
      c.qa = { pk: A0.pk, prof: A0.prof, ind: A0.ind, pay: A0.pay, rn: A0.rn, val: A0.val, acts: A0.acts, hw: A0.hw, wd: A0.wd, dh: A0.dh, raise: A0.raise };
      return c;
    }
    function apply() { if (A0.want && !+g.amt) { g.amt = A0.want; g.unit = 'AED' } var c = build(); g.chain = c; if (k && k.save) k.save() }
    function save(ok) { D.prof.gq = { pk: A0.pk, prof: A0.prof, ind: A0.ind, pay: A0.pay, rn: A0.rn, acts: A0.acts, hw: A0.hw, wd: A0.wd, dh: A0.dh, raise: A0.raise };
      if (A0.pk === 'other' && A0.prof && !D.prof.role) { D.prof.role = A0.prof; D.prof.ind = A0.ind } if (k && k.save) k.save() }
    function result() {
      var keep = g.chain, ka = g.amt, ku = g.unit; if (A0.want && !+g.amt) { g.amt = A0.want; g.unit = 'AED' }
      var c = build(); g.chain = c; var R = null; try { R = window.FLOWP ? FLOWP.calc(D, g) : null } catch (e) {}
      var W = worth(c, R), out = '<div class="gq-k">Your goal, in units of effort</div><h2 class="notranslate">' + esc(g.text) + '</h2>';
      g.chain = keep; g.amt = ka; g.unit = ku;
      if (!R || !W) return out + '<p class="sub">Save it and I\'ll show the breakdown on your goal card.</p>';
      var rows = R.rows, wks = Math.max(1, R.days / 7);
      out += '<table class="gq-t"><tr><th></th><th>Per 1</th><th>Whole goal</th><th>Week</th><th>Day</th></tr>' + rows.map(function (r, i) { return '<tr><td>' + esc(r.n) + '</td><td>' + (i ? f1(W.cum[i]) : '1') + '</td><td>' + (r.money ? A(r.tot) : f1(Math.ceil(r.tot - 1e-9))) + '</td><td>' + (r.money ? A(r.w) : per(r.w, 'wks')) + '</td><td>' + (r.money ? A(r.d) : per(r.d, 'days')) + '</td></tr>' }).join('') +
        '<tr><td><b>Hours</b></td><td>' + f1(W.hrs1) + '</td><td>' + f1(W.hrs1 * W.n) + '</td><td>' + f1(W.hrs1 * W.n / wks) + '</td><td>' + f1(W.hrs1 * W.n / wks / (c.wd || 6)) + '</td></tr></table><p class="sub" style="font-size:11.5px;margin:0">Per 1 = what one ' + esc(sing(rows[0].n)) + ' takes. Week and day = your targets.</p>';
      if (W.u.length) out += '<div class="lbl" style="margin-top:8px">💎 What each unit of effort is worth to you</div><div class="gq-w">' + W.u.map(function (u) { return '<div><b>' + A(u[1]) + '</b><small>1 ' + esc(u[0]) + '</small></div>' }).join('') + (W.ph ? '<div><b>' + A(W.ph) + '</b><small>1 hour of effort</small></div>' : '') + '</div>';
      var need = W.hrs1 * W.n / wks;
      if (c.hw) out += need > c.hw * 1.05 ? '<div class="ob-tip" style="border-color:rgba(255,120,120,.5);background:rgba(255,120,120,.08);color:#ffd6d6">⚠️ This needs about <b>' + f1(need) + ' hours a week</b>, more than the ' + f1(c.hw) + ' you have. Give it more hours, move the date, or raise what one ' + esc(sing(rows[0].n)) + ' is worth.</div>' : '<div class="ob-tip">✅ Fits your week: about <b>' + f1(need) + ' of your ' + f1(c.hw) + ' hours</b>.</div>';
      if (c.dh && W.n) { var load = c.dh * W.n; if (load > 160) out += '<div class="ob-tip" style="border-color:rgba(255,190,90,.5);background:rgba(255,190,90,.08);color:#ffe7c2">⚠️ ' + f1(W.n) + ' × ' + f1(c.dh) + ' hrs = <b>' + f1(load) + ' hours a month of work</b> once they all start. Consider a higher fee or fewer, bigger clients.</div>' }
      return out + '<p class="sub" style="font-size:12.5px">I\'ll push the daily units, show what you\'ve earned in effort each day, and you can change any number later in 📐 My flow.</p>';
    }
    draw();
  }

  // the money value of each unit: what one result is worth ÷ how many of that unit it takes
  function worth(c, R) {
    if (!c || !c.L || !c.L.length) return null; var L = c.L, cum = [1], sal = c.tpl === 'promo';
    for (var i = 1; i < L.length; i++) cum[i] = cum[i - 1] * Math.max(0, +L[i].v || 0);
    var v0 = sal ? (+c.raise || 0) * 12 / Math.max(1, +c.ms || +L[0].v || 1) : +L[0].v || 0;
    var hrs1 = L.reduce(function (t, s, i) { return t + (+s.mn || 0) * cum[i] / 60 }, 0);
    var n = R && R.rows && R.rows[0] ? (R.rows[0].money ? R.left / Math.max(1, v0) : R.rows[0].tot) : 1;
    var u = v0 ? L.map(function (s, i) { return i && cum[i] ? [sing(s.n), v0 / cum[i]] : null }).filter(Boolean) : [];
    return { cum: cum, hrs1: hrs1, n: Math.max(0, n), u: u, ph: v0 && hrs1 ? v0 / hrs1 : 0 };
  }
  function line(c, R) {   // one line for the goal card
    if (!c || (!c.qa && !c.lab)) return ''; var W = worth(c, R); if (!W || !W.u.length) return '';
    return '<div class="fp-p">💎 ' + W.u.slice(-2).reverse().map(function (u) { return '1 ' + esc(u[0]) + ' = <b>' + A(u[1]) + '</b>' }).join(' · ') + (W.ph ? ' · 1 hour = <b>' + A(W.ph) + '</b>' : '') + '</div>';
  }
  window.GOALQ = { start: start, worth: worth, line: line, P: P, css: css };
})();
