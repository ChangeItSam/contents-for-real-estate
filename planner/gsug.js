/* GSUG — goal suggestions while typing, and 5 parameters for EVERY goal (Sam, 14 Dec 2026).
   Type "master" → "Complete my Master's degree…" with its 5 parameters filled in; type "commission" → calls, messages,
   meetings, deals, commission. Each parameter is a number to push per day, week or month; tap to change any of them.
   The parameters become meters on Home (with the goal's own log) and go into the check-in reminders. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  // every parameter: [icon, name, typical target, d|w|m, unit]
  var PD = {
    study: ['⏱️', 'Study hours', 10, 'w', 'hours'], papers: ['📚', 'Papers and articles read', 5, 'w', 'papers'], words: ['✍️', 'Words written', 2000, 'w', 'words'], sup: ['🧑‍🏫', 'Supervisor meetings', 1, 'm', 'meetings'],
    fees: ['💰', 'Fees fund', 2500, 'm', 'AED'], survey: ['📋', 'Survey responses collected', 20, 'w', 'responses'], lect: ['🏫', 'Lectures attended', 3, 'w', 'lectures'], assign: ['📝', 'Assignments submitted', 2, 'm', 'assignments'],
    revise: ['🔁', 'Revision sessions', 3, 'w', 'sessions'], practice: ['❓', 'Practice questions', 30, 'd', 'questions'], mock: ['🧪', 'Mock exams', 2, 'm', 'mocks'], chapters: ['📖', 'Chapters finished', 2, 'w', 'chapters'],
    deals: ['🤝', 'Deals closed', 2, 'm', 'deals'], meet: ['🗓️', 'Meetings / viewings', 2, 'w', 'meetings'], calls: ['📞', 'Calls', 20, 'd', 'calls'], msgs: ['💬', 'WhatsApp, SMS & emails', 30, 'd', 'messages'],
    leads: ['🎯', 'New leads', 10, 'w', 'leads'], posts: ['📣', 'Content posts', 5, 'w', 'posts'], comm: ['💼', 'Commission earned', 50000, 'm', 'AED'], clients: ['👥', 'New clients', 2, 'm', 'clients'],
    props: ['📄', 'Proposals sent', 3, 'w', 'proposals'], follow: ['🔁', 'Follow-ups', 10, 'd', 'follow-ups'], refs: ['🙏', 'Referral asks', 3, 'w', 'asks'], wins: ['🏅', 'Wins written down', 2, 'w', 'wins'],
    mentor: ['🧭', 'Mentor / manager talks', 2, 'm', 'talks'], net: ['🤝', 'Networking chats', 2, 'w', 'chats'], skill: ['🎓', 'Skill-building hours', 4, 'w', 'hours'], tasks: ['✅', 'Tasks finished', 5, 'w', 'tasks'],
    talks: ['🗣️', 'Customer conversations', 5, 'w', 'talks'], bizh: ['⏱️', 'Hours on the business', 10, 'w', 'hours'], startf: ['💰', 'Start-up fund', 3000, 'm', 'AED'],
    save: ['🐷', 'Money saved', 5000, 'm', 'AED'], invest: ['📈', 'Money invested', 3000, 'm', 'AED'], debt: ['💳', 'Debt paid off', 3000, 'm', 'AED'], xinc: ['💵', 'Extra income earned', 2000, 'm', 'AED'],
    nospend: ['🚫', 'No-spend days', 10, 'm', 'days'], track: ['🧾', 'Days I log my spending', 25, 'm', 'days'], research: ['🔎', 'Market research hours', 2, 'w', 'hours'], view: ['🏠', 'Projects / properties viewed', 2, 'm', 'viewings'],
    gym: ['🏋️', 'Workouts', 4, 'w', 'sessions'], steps: ['🚶', 'Steps', 8000, 'd', 'steps'], meals: ['🥗', 'Home-cooked healthy meals', 10, 'w', 'meals'], sleep: ['😴', 'Hours of sleep', 7, 'd', 'hours'], weigh: ['⚖️', 'Weigh-ins', 1, 'w', 'weigh-ins'],
    run: ['🏃', 'Kilometres run', 20, 'w', 'km'], water: ['💧', 'Glasses of water', 8, 'd', 'glasses'], pages: ['📖', 'Pages read', 20, 'd', 'pages'], rsess: ['🪑', 'Reading sessions', 5, 'w', 'sessions'], notes: ['📝', 'Book notes written', 1, 'w', 'notes'],
    fam: ['👨‍👩‍👧', 'Family time', 6, 'w', 'hours'], home: ['📞', 'Calls home to parents', 3, 'w', 'calls'], date: ['❤️', 'Date nights', 2, 'm', 'dates'], kids: ['🧸', 'One-to-one time with the kids', 3, 'w', 'sessions'], trip: ['✈️', 'Holiday fund', 1500, 'm', 'AED'],
    lessons: ['🗣️', 'Language lessons', 3, 'w', 'lessons'], vocab: ['🔤', 'New words learned', 10, 'd', 'words'], reels: ['🎬', 'Reels / videos posted', 4, 'w', 'videos'], replies: ['💬', 'Comments and DMs answered', 20, 'd', 'replies'], collab: ['🤝', 'Collabs pitched', 2, 'm', 'pitches'],
    rec: ['🎤', 'Videos of me talking recorded', 3, 'w', 'videos'], med: ['🧘', 'Minutes of meditation', 10, 'd', 'minutes'], jour: ['✍️', 'Journal entries', 5, 'w', 'entries'], give: ['🎁', 'Given to people in need', 500, 'm', 'AED'] };
  // suggestions while typing: [pattern, goal text, unit, type, parameter ids, levels kind]
  var S = [
    [/doctor|\bdba\b|\bphd\b|\bdr\b|doctoral/i, 'Achieve Dr. in Real Estate (DBA)', 'levels', 'pro', ['study', 'papers', 'words', 'sup', 'fees'], 'doc'],
    [/master|\bmba\b|bachelor|degree|semester|universit|college|diploma/i, 'Complete my Master\'s degree (MBA)', 'levels', 'pro', ['study', 'lect', 'assign', 'revise', 'fees'], 'deg'],
    [/certif|\brera\b|acca|\bcfa\b|\bcpa\b|\bpmp\b|exam|licen[cs]e|course/i, 'Pass my RERA certification exam', 'levels', 'pro', ['study', 'practice', 'chapters', 'mock', 'fees'], 'cert'],
    [/promot|manager|team lead|head of|director|senior|new role|new job/i, 'Get promoted to Sales Manager', 'levels', 'pro', ['skill', 'wins', 'mentor', 'net', 'deals'], 'promo'],
    [/employee of|award|top performer|best agent/i, 'Become Employee of the Year 2027', 'levels', 'pro', ['deals', 'comm', 'meet', 'calls', 'wins'], 'promo'],
    [/start.*(business|company|agency)|own (business|company|agency)|launch|start.?up/i, 'Launch my own real estate agency', 'levels', 'pro', ['talks', 'bizh', 'posts', 'msgs', 'startf'], 'biz'],
    [/book|autobiograph|memoir|publish|novel/i, 'Publish my autobiography', 'levels', 'pro', ['words', 'rsess', 'chapters', 'net', 'fees'], 'book'],
    [/commission|earn|income|salary|revenue/i, 'Earn AED 600,000 commission by December 2027', 'AED', 'pro', ['calls', 'msgs', 'meet', 'deals', 'comm']],
    [/\bdeals?\b|close|sell|sales/i, 'Close 24 deals this year', 'deals', 'pro', ['leads', 'calls', 'msgs', 'meet', 'deals']],
    [/client|customer/i, 'Win 10 new clients this year', 'clients', 'pro', ['msgs', 'calls', 'meet', 'props', 'clients']],
    [/lead|prospect/i, 'Get 50 new leads a month', 'leads', 'pro', ['posts', 'msgs', 'calls', 'refs', 'leads']],
    [/follower|instagram|youtube|tiktok|content|reel|brand/i, 'Grow my Instagram to 50,000 followers', 'followers', 'pro', ['reels', 'posts', 'replies', 'collab', 'rec']],
    [/emergency|rainy day|safety net/i, 'Save AED 30,000 as my emergency fund', 'AED', 'per', ['save', 'nospend', 'track', 'xinc', 'debt']],
    [/debt|loan|credit card|owe/i, 'Be debt-free by December 2027', 'AED', 'per', ['debt', 'nospend', 'track', 'xinc', 'save']],
    [/down ?payment|deposit|third property|apartment|property|villa|home|house|off.?plan|handover|plot|land/i, 'Save AED 300,000 down payment for my next property', 'AED', 'per', ['save', 'invest', 'xinc', 'research', 'view']],
    [/net worth|million|wealth|retire|freedom|rich/i, 'Reach a net worth of AED 5,000,000', 'AED', 'per', ['save', 'invest', 'xinc', 'debt', 'comm']],
    [/save|saving/i, 'Save AED 5,000 every month this year', 'AED', 'per', ['save', 'nospend', 'track', 'xinc', 'invest']],
    [/invest|shares|stock|crypto|gold/i, 'Invest AED 50,000 by the end of the year', 'AED', 'per', ['invest', 'save', 'research', 'xinc', 'track']],
    [/weight|\bkg\b|lose|fat|slim/i, 'Lose 8 kg in 6 months', 'kg', 'per', ['gym', 'steps', 'meals', 'sleep', 'weigh']],
    [/gym|fit|muscle|strong|health/i, 'Go to the gym 4 times a week', 'sessions', 'per', ['gym', 'steps', 'meals', 'sleep', 'water']],
    [/run|marathon|race/i, 'Run my first half marathon', 'km', 'per', ['run', 'gym', 'sleep', 'meals', 'water']],
    [/read|books/i, 'Read 24 books this year', 'books', 'per', ['pages', 'rsess', 'notes', 'study', 'jour']],
    [/language|arabic|english|french|speak/i, 'Speak basic Arabic by next year', 'levels', 'per', ['lessons', 'vocab', 'practice', 'rec', 'study'], 'own'],
    [/family|wife|husband|kids|child|parents|mother|father|marri/i, 'More time with my family every week', 'hours', 'per', ['fam', 'home', 'date', 'kids', 'trip']],
    [/travel|holiday|trip|switzerland|vacation|tour/i, 'Take my family to Switzerland', 'AED', 'per', ['trip', 'save', 'nospend', 'xinc', 'research']],
    [/car\b|watch|phone|laptop|buy/i, 'Buy my dream car with cash', 'AED', 'per', ['save', 'nospend', 'xinc', 'track', 'invest']],
    [/meditat|calm|stress|mind/i, 'Meditate 10 minutes every day', 'days', 'per', ['med', 'sleep', 'jour', 'steps', 'fam']],
    [/give|charity|donat|scholarship|school/i, 'Fund a scholarship in my father\'s name', 'AED', 'per', ['give', 'save', 'xinc', 'net', 'invest']]];
  function match(t, tp) { t = String(t || '').trim(); if (t.length < 2) return []; var out = []; S.forEach(function (x) { if (x[0].test(t) && (!tp || tp === x[3] || x[5])) out.push(x) }); if (!out.length) S.forEach(function (x) { if (x[0].test(t)) out.push(x) }); return out.slice(0, 3) }
  function P(ids) { return ids.map(function (i) { var p = PD[i]; return p ? { id: i, ic: p[0], n: p[1], of: p[2], per: p[3], u: p[4] } : null }).filter(Boolean) }
  function defaults(tp, unit) { if (unit === 'levels') return P(S[0][4]); if (tp === 'pro') return P(unit === 'AED' ? S[7][4] : S[8][4]); return P(unit === 'kg' ? S[18][4] : S[16][4]) }
  var PER = { d: 'a day', w: 'a week', m: 'a month' }, KEYS = Object.keys(PD);
  function rows(L) {
    return L.map(function (p, i) { var known = KEYS.indexOf(p.id) >= 0;
      return '<div class="gs-p"><span class="gs-i" data-gsi="' + i + '">' + esc(p.ic) + '</span><select class="sel" data-gss="' + i + '" aria-label="Parameter ' + (i + 1) + '">' + KEYS.map(function (k) { return '<option value="' + k + '"' + (k === p.id ? ' selected' : '') + '>' + PD[k][0] + ' ' + esc(PD[k][1]) + '</option>' }).join('') + '<option value="__o"' + (known ? '' : ' selected') + '>✍️ My own…</option></select>' +
        '<input class="in" data-gsn="' + i + '" maxlength="40" value="' + esc(p.n) + '" placeholder="Name it, e.g. Site visits" style="' + (known ? 'display:none;' : '') + 'grid-column:2/4"><input class="in" data-gst="' + i + '" inputmode="decimal" value="' + esc(p.of) + '" aria-label="Target"><select class="sel" data-gsp="' + i + '">' + ['d', 'w', 'm'].map(function (z) { return '<option value="' + z + '"' + (p.per === z ? ' selected' : '') + '>' + PER[z] + '</option>' }).join('') + '</select></div>' }).join('');
  }
  function css() { if (document.getElementById('gscss')) return; var s = document.createElement('style'); s.id = 'gscss';
    s.textContent = '.gs-sug{display:flex;flex-direction:column;gap:6px;margin:6px 0}.gs-sug button{text-align:left;padding:10px 12px;border-radius:12px;border:1px dashed rgba(243,196,72,.6);background:rgba(243,196,72,.08);color:inherit;font:700 13.5px Montserrat,system-ui;cursor:pointer}.gs-sug button small{display:block;font-weight:600;opacity:.75;margin-top:2px}' +
      '.gs-p{display:grid;grid-template-columns:40px 1fr 1fr;gap:6px;align-items:center;margin:8px 0;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.08)}.gs-p .sel,.gs-p .in{margin:0;padding:8px;font-size:13.5px}.gs-p [data-gss],.gs-p [data-gsn]{grid-column:2/4}.gs-p [data-gst]{grid-column:2}.gs-p [data-gsp]{grid-column:3}.gs-i{grid-row:1/3;font-size:22px;text-align:center}';
    document.head.appendChild(s) }
  // wire the 5-parameter block inside a form; get() reads them back
  function block(el, L) {
    css(); var cur = L.slice();
    var draw = function () { el.innerHTML = rows(cur); bind() };
    var bind = function () { [].forEach.call(el.querySelectorAll('[data-gss]'), function (sl) { sl.onchange = function () { var i = +sl.getAttribute('data-gss'), own = sl.value === '__o', nm = el.querySelector('[data-gsn="' + i + '"]'); nm.style.display = own ? '' : 'none'; if (own) { cur[i] = { id: '__o', ic: '📌', n: '', of: cur[i].of, per: cur[i].per, u: 'times' }; nm.value = ''; nm.focus(); el.querySelector('[data-gsi="' + i + '"]').textContent = '📌'; return } var p = PD[sl.value]; cur[i] = { id: sl.value, ic: p[0], n: p[1], of: p[2], per: p[3], u: p[4] }; el.querySelector('[data-gsi="' + i + '"]').textContent = p[0]; el.querySelector('[data-gst="' + i + '"]').value = p[2]; el.querySelector('[data-gsp="' + i + '"]').value = p[3] } }) };
    draw();
    return { set: function (L2) { cur = L2.slice(); draw() }, get: function () { return cur.map(function (p, i) { var n = el.querySelector('[data-gsn="' + i + '"]'), t = el.querySelector('[data-gst="' + i + '"]'), pp = el.querySelector('[data-gsp="' + i + '"]'); return { id: p.id, ic: p.ic, n: p.id === '__o' ? (n.value.trim() || 'My parameter') : p.n, of: +String(t.value).replace(/[^\d.]/g, '') || p.of, per: pp.value, u: p.u } }) } };
  }
  window.GSUG = { match: match, P: P, defaults: defaults, block: block, css: css, PD: PD, esc: esc };
})();
