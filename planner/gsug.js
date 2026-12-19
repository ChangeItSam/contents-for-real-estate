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
    plan: ['🗺️', 'Trip planning sessions', 1, 'w', 'sessions'], volh: ['🙋', 'Volunteer hours', 4, 'm', 'hours'],
    run: ['🏃', 'Kilometres run', 20, 'w', 'km'], water: ['💧', 'Glasses of water', 8, 'd', 'glasses'], pages: ['📖', 'Pages read', 20, 'd', 'pages'], rsess: ['🪑', 'Reading sessions', 5, 'w', 'sessions'], notes: ['📝', 'Book notes written', 1, 'w', 'notes'],
    fam: ['👨‍👩‍👧', 'Family time', 6, 'w', 'hours'], home: ['📞', 'Calls home to parents', 3, 'w', 'calls'], date: ['❤️', 'Date nights', 2, 'm', 'dates'], kids: ['🧸', 'One-to-one time with the kids', 3, 'w', 'sessions'], trip: ['✈️', 'Holiday fund', 1500, 'm', 'AED'],
    lessons: ['🗣️', 'Language lessons', 3, 'w', 'lessons'], vocab: ['🔤', 'New words learned', 10, 'd', 'words'], reels: ['🎬', 'Reels / videos posted', 4, 'w', 'videos'], replies: ['💬', 'Comments and DMs answered', 20, 'd', 'replies'], collab: ['🤝', 'Collabs pitched', 2, 'm', 'pitches'],
    rec: ['🎤', 'Videos of me talking recorded', 3, 'w', 'videos'], med: ['🧘', 'Minutes of meditation', 10, 'd', 'minutes'], jour: ['✍️', 'Journal entries', 5, 'w', 'entries'], give: ['🎁', 'Given to people in need', 500, 'm', 'AED'] };
  // suggestions while typing: [pattern, goal text, unit, type, parameter ids, levels kind]
  var S = [
    [/doctorate|\bdba\b|\bphd\b|\bdr\b|doctoral|doctor in/i, 'Achieve Dr. in Real Estate (DBA)', 'levels', 'pro', ['study', 'papers', 'words', 'sup', 'fees'], 'doc'],
    [/master|\bmba\b|\bmsc\b|\bma\b|semester|postgrad/i, 'Complete my MBA', 'levels', 'pro', ['study', 'lect', 'assign', 'revise', 'fees'], 'deg'],
    [/bachelor|\bbba\b|\bbsc\b|\bba\b|undergrad|degree|universit/i, 'Complete my Bachelor\'s degree in Business', 'levels', 'pro', ['study', 'lect', 'assign', 'revise', 'fees'], 'bach'],
    [/physician|medical|doctor\b|\bmbbs\b|surgeon|dentist|\bmd\b/i, 'Become a licensed physician', 'levels', 'pro', ['study', 'practice', 'revise', 'mock', 'fees'], 'med'],
    [/lawyer|advocate|solicitor|barrister|attorney|\blaw\b|legal/i, 'Become a licensed lawyer', 'levels', 'pro', ['study', 'papers', 'words', 'mock', 'fees'], 'law'],
    [/engineer/i, 'Become a chartered engineer', 'levels', 'pro', ['study', 'tasks', 'papers', 'mentor', 'fees'], 'eng'],
    [/nurse|nursing/i, 'Become a registered nurse', 'levels', 'pro', ['study', 'lect', 'practice', 'revise', 'fees'], 'nurse'],
    [/pilot|aviation|\bfly\b|flying/i, 'Become an airline pilot', 'levels', 'pro', ['study', 'practice', 'mock', 'revise', 'fees'], 'pilot'],
    [/acca|\bcpa\b|\bcma\b|chartered|accountant|accounting/i, 'Become a chartered accountant (ACCA)', 'levels', 'pro', ['study', 'practice', 'chapters', 'mock', 'fees'], 'cpa'],
    [/certif|\brera\b|\bcfa\b|\bpmp\b|exam|licen[cs]e|course/i, 'Pass my RERA certification exam', 'levels', 'pro', ['study', 'practice', 'chapters', 'mock', 'fees'], 'cert'],
    [/team lead|team leader|supervisor/i, 'Become a Team Leader', 'levels', 'pro', ['deals', 'mentor', 'skill', 'wins', 'net'], 'promo'],
    [/sales manager|manager/i, 'Get promoted to Sales Manager', 'levels', 'pro', ['deals', 'comm', 'skill', 'mentor', 'wins'], 'promo'],
    [/head of|\bhead\b/i, 'Become Head of Sales', 'levels', 'pro', ['deals', 'comm', 'mentor', 'net', 'wins'], 'promo'],
    [/director|\bvp\b|vice president/i, 'Become Sales Director', 'levels', 'pro', ['comm', 'net', 'mentor', 'skill', 'wins'], 'promo'],
    [/general manager|\bgm\b|branch|country manager/i, 'Become General Manager of a branch', 'levels', 'pro', ['comm', 'net', 'mentor', 'skill', 'wins'], 'promo'],
    [/\bceo\b|chief|managing director|founder/i, 'Become CEO of my own company', 'levels', 'pro', ['talks', 'bizh', 'net', 'startf', 'wins'], 'promo'],
    [/partner|equity|shareholder/i, 'Become a partner in the company', 'levels', 'pro', ['comm', 'clients', 'net', 'mentor', 'wins'], 'promo'],
    [/senior|top agent|top broker|top performer/i, 'Become a Senior Property Consultant', 'levels', 'pro', ['deals', 'comm', 'calls', 'meet', 'wins'], 'promo'],
    [/promot|new role|new job|career/i, 'Get promoted to Sales Manager', 'levels', 'pro', ['skill', 'wins', 'mentor', 'net', 'deals'], 'promo'],
    [/employee of|award|recogni/i, 'Become Employee of the Year 2027', 'levels', 'pro', ['deals', 'comm', 'meet', 'calls', 'wins'], 'promo'],
    [/start.*(business|company|agency)|own (business|company|agency)|launch|start.?up|entrepreneur/i, 'Launch my own real estate agency', 'levels', 'pro', ['talks', 'bizh', 'posts', 'msgs', 'startf'], 'biz'],
    [/book|autobiograph|memoir|publish|novel/i, 'Publish my autobiography', 'levels', 'pro', ['words', 'rsess', 'chapters', 'net', 'fees'], 'book'],
    [/become (?:a|an) /i, 'Become a {role}', 'levels', 'pro', ['study', 'rsess', 'net', 'tasks', 'fees'], 'prof'],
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
  function match(t, tp) { t = String(t || '').trim(); if (t.length < 2) return []; var out = [], role = ((t.match(/become (?:a|an) ([a-z][a-z &\-]{2,40})/i) || [])[1] || '').trim();
    S.forEach(function (x) { if (x[0].test(t) && (!tp || tp === x[3] || x[5])) out.push(x) }); if (!out.length) S.forEach(function (x) { if (x[0].test(t)) out.push(x) });
    out = out.map(function (x) { return x[1].indexOf('{role}') >= 0 ? (role ? [x[0], x[1].replace('{role}', role.replace(/\b\w/g, function (c) { return c.toUpperCase() })), x[2], x[3], x[4], x[5]] : null) : x }).filter(Boolean);
    var seen = {}; return out.filter(function (x) { if (seen[x[1]]) return false; seen[x[1]] = 1; return true }).slice(0, 3) }
  // suggestions for an empty box, from the person's own profession (Sam, 14 Dec 2026)
  var BYP = [[/real estate|broker|realtor|property|leasing/i, 'real estate', ['Earn AED 600,000 commission by December 2027', 'Close 24 deals this year', 'Become Head of Sales', 'Achieve Dr. in Real Estate (DBA)']],
    [/account|audit|finance|bookkeep/i, 'finance', ['Become a chartered accountant (ACCA)', 'Win 10 new clients this year', 'Get promoted to Sales Manager', 'Complete my MBA']],
    [/sales|business develop|account manager/i, 'sales', ['Earn AED 600,000 commission by December 2027', 'Get promoted to Sales Manager', 'Become Sales Director', 'Complete my MBA']],
    [/engineer|developer|software|\bit\b|tech/i, 'tech', ['Become a chartered engineer', 'Get promoted to Sales Manager', 'Complete my MBA', 'Launch my own real estate agency']],
    [/nurse|doctor|clinic|health|pharma/i, 'healthcare', ['Become a registered nurse', 'Become a licensed physician', 'Complete my MBA', 'Save AED 30,000 as my emergency fund']],
    [/teacher|tutor|professor|lecturer|education/i, 'education', ['Achieve Dr. in Real Estate (DBA)', 'Complete my MBA', 'Become Head of Sales', 'Publish my autobiography']],
    [/manager|director|head|lead/i, 'management', ['Become Sales Director', 'Become General Manager of a branch', 'Complete my MBA', 'Become CEO of my own company']]];
  // when nothing typed matches a known goal, suggest by the kind of goal (Sam, 19 Dec 2026)
  var CATP = { health: ['gym', 'steps', 'meals', 'sleep', 'water'], money: ['save', 'invest', 'debt', 'xinc', 'nospend'], prop: ['save', 'research', 'view', 'invest', 'xinc'], family: ['fam', 'home', 'kids', 'date', 'save'], learn: ['pages', 'rsess', 'notes', 'study', 'chapters'], life: ['trip', 'plan', 'save', 'nospend', 'xinc'], give: ['give', 'volh', 'save', 'xinc', 'wins'],
    work_agent: ['calls', 'msgs', 'meet', 'deals', 'comm'], work_mgr: ['mentor', 'tasks', 'talks', 'net', 'skill'], work_biz: ['talks', 'clients', 'posts', 'bizh', 'xinc'], work: ['skill', 'tasks', 'mentor', 'net', 'wins'] };
  function forCat(cat, D) { var role = String(((D || window.PLD || {}).prof || {}).role || '').toLowerCase(), k = cat;
    if (cat === 'work') k = /broker|agent|realtor|real ?estate|propert|sales/.test(role) ? 'work_agent' : /manager|head|lead|director/.test(role) ? 'work_mgr' : /business|owner|shop|salon|restaurant|founder/.test(role) ? 'work_biz' : 'work';
    return CATP[k] ? P(CATP[k], D) : null }
  function byT(t) { return S.filter(function (x) { return x[1] === t })[0] }
  function forProf(D) { var r = String(((D && D.prof) || {}).role || '') + ' ' + String(((D && D.prof) || {}).ind || ''); for (var i = 0; i < BYP.length; i++) if (BYP[i][0].test(r)) return { who: BYP[i][1], L: BYP[i][2].map(byT).filter(Boolean) }; return { who: '', L: ['Complete my MBA', 'Get promoted to Sales Manager', 'Save AED 30,000 as my emergency fund', 'Lose 8 kg in 6 months'].map(byT).filter(Boolean) } }

  // targets from their own last 30 days where the Planner has the numbers (calls, meetings, deals, commission), else the typical figure
  function past(D) { var o = {}; if (!D || !D.plan) return o; var P0 = D.plan, now = Date.now(), fr = new Date(now - 30 * 864e5).toISOString().slice(0, 10), days = 0, c = 0, mt = 0;
    Object.keys(P0.log || {}).forEach(function (d) { if (d >= fr) { var L = P0.log[d] || {}; c += (+L.q || 0); mt += (+L.meet || 0); if (+L.q || +L.meet) days++ } });
    var f90 = new Date(now - 90 * 864e5).toISOString().slice(0, 10), dl = (P0.deals || []).filter(function (x) { return x.t === 'deal' && String(x.date || '') >= f90 });
    if (days >= 5) { o.calls = Math.ceil(c / days * 1.1); o.meet = Math.max(1, Math.ceil(mt / 30 * 7 * 1.1)) } if (dl.length) { o.deals = Math.max(1, Math.ceil(dl.length / 3 * 1.1)); var cm = dl.reduce(function (t, x) { return t + (+x.comm || 0) }, 0); if (cm) o.comm = Math.round(cm / 3 * 1.1 / 1000) * 1000 } return o }
  function P(ids, D) { var ps = past(D || window.PLD); return ids.map(function (i) { var p = PD[i]; if (!p) return null; var mine = ps[i]; return { id: i, ic: p[0], n: p[1], of: mine || p[2], per: p[3], u: p[4], note: mine ? '📊 from your own last 30 days, +10%' : '📚 typical figure, change it to yours' } }).filter(Boolean) }

  function byT(t) { return S.filter(function (x) { return x[1] === t })[0] }
  function defaults(tp, unit) { if (unit === 'levels') return P(byT('Achieve Dr. in Real Estate (DBA)')[4]); if (tp === 'pro') return P(unit === 'AED' ? byT('Earn AED 600,000 commission by December 2027')[4] : byT('Close 24 deals this year')[4]); return P(unit === 'kg' ? byT('Lose 8 kg in 6 months')[4] : byT('Save AED 5,000 every month this year')[4]) }
  var PER = { d: 'a day', w: 'a week', m: 'a month' };
  var KEYS = Object.keys(PD), ONLY = null;   // the dropdowns show only this goal's kind of parameters (Sam, 19 Dec 2026)
  function rows(L) {
    return L.map(function (p, i) { var known = KEYS.indexOf(p.id) >= 0;
      return '<div class="gs-p"><span class="gs-i" data-gsi="' + i + '">' + esc(p.ic) + '</span><select class="sel" data-gss="' + i + '" aria-label="Parameter ' + (i + 1) + '"><option value="__o"' + (known ? '' : ' selected') + '>✍️ My own…</option>' + (ONLY ? KEYS.filter(function (k) { return ONLY.indexOf(k) >= 0 || k === p.id }) : KEYS).map(function (k) { return '<option value="' + k + '"' + (k === p.id ? ' selected' : '') + '>' + PD[k][0] + ' ' + esc(PD[k][1]) + '</option>' }).join('') + '</select>' +
        '<input class="in" data-gsn="' + i + '" maxlength="40" value="' + esc(p.n) + '" placeholder="Name it, e.g. Site visits" style="' + (known ? 'display:none;' : '') + 'grid-column:2/4">' + (p.note ? '<small class="sub" style="grid-column:2/4;font-size:11px;margin:-2px 0 0">' + esc(p.note) + '</small>' : '') + '<input class="in" data-gst="' + i + '" inputmode="decimal" value="' + esc(p.of) + '" aria-label="Target"><select class="sel" data-gsp="' + i + '">' + ['d', 'w', 'm'].map(function (z) { return '<option value="' + z + '"' + (p.per === z ? ' selected' : '') + '>' + PER[z] + '</option>' }).join('') + '</select></div>' }).join('');
  }
  function css() { if (document.getElementById('gscss')) return; var s = document.createElement('style'); s.id = 'gscss';
    s.textContent = '.gs-sug{display:flex;flex-direction:column;gap:6px;margin:6px 0}.gs-sug button{text-align:left;padding:10px 12px;border-radius:12px;border:1px dashed rgba(243,196,72,.6);background:rgba(243,196,72,.08);color:inherit;font:700 13.5px Montserrat,system-ui;cursor:pointer}.gs-sug button small{display:block;font-weight:600;opacity:.75;margin-top:2px}' +
      '.gs-p{display:grid;grid-template-columns:40px 1fr 1fr;gap:6px;align-items:center;margin:8px 0;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.08)}.gs-p .sel,.gs-p .in{margin:0;padding:8px;font-size:13.5px}.gs-p [data-gss],.gs-p [data-gsn]{grid-column:2/4}.gs-p [data-gst]{grid-column:2}.gs-p [data-gsp]{grid-column:3}.gs-i{grid-row:1/3;font-size:22px;text-align:center}';
    document.head.appendChild(s) }
  // wire the 5-parameter block inside a form; get() reads them back
  function block(el, L) {
    css(); ONLY = null; var cur = L.slice();
    var draw = function () { el.innerHTML = rows(cur); bind() };
    var bind = function () { [].forEach.call(el.querySelectorAll('[data-gss]'), function (sl) { sl.onchange = function () { var i = +sl.getAttribute('data-gss'), own = sl.value === '__o', nm = el.querySelector('[data-gsn="' + i + '"]'); nm.style.display = own ? '' : 'none'; if (own) { cur[i] = { id: '__o', ic: '📌', n: '', of: cur[i].of, per: cur[i].per, u: 'times' }; nm.value = ''; nm.focus(); el.querySelector('[data-gsi="' + i + '"]').textContent = '📌'; return } var p = PD[sl.value]; cur[i] = { id: sl.value, ic: p[0], n: p[1], of: p[2], per: p[3], u: p[4] }; el.querySelector('[data-gsi="' + i + '"]').textContent = p[0]; el.querySelector('[data-gst="' + i + '"]').value = p[2]; el.querySelector('[data-gsp="' + i + '"]').value = p[3] } }) };
    draw();
    return { own: function (i) { if (i == null) i = cur.length - 1; var sl = el.querySelector('[data-gss="' + i + '"]'); if (!sl) return; sl.value = '__o'; sl.onchange(); sl.scrollIntoView({ block: 'center' }) }, set: function (L2) { cur = L2.slice(); draw() }, get: function () { return cur.map(function (p, i) { var n = el.querySelector('[data-gsn="' + i + '"]'), t = el.querySelector('[data-gst="' + i + '"]'), pp = el.querySelector('[data-gsp="' + i + '"]'); return { id: p.id, ic: p.ic, n: p.id === '__o' ? (n.value.trim() || 'My parameter') : p.n, of: +String(t.value).replace(/[^\d.]/g, '') || p.of, per: pp.value, u: p.u } }) } };
  }
  // 🧭 guided parameters (Sam, 19 Dec 2026): what is this goal about → what moves it each month → each week → each day.
  // Only parameters of that kind are offered; numbers are filled in from the goal (a broker's deals from the amount ÷ average commission).
  // professions and life areas, each with only its own parameters (Sam, 19 Dec 2026): choose the profession first, then month / week / day
  var PX = {
    pat: ['🧑‍⚕️', 'Patients seen', 15, 'd', 'patients'], cases: ['📋', 'Cases reviewed', 10, 'w', 'cases'], cme: ['🎓', 'CME / training hours', 4, 'm', 'hours'], proc: ['🩺', 'Procedures done', 10, 'w', 'procedures'], notesM: ['📝', 'Patient notes completed', 15, 'd', 'notes'], refsD: ['🔁', 'Referrals received', 5, 'm', 'referrals'], clinic: ['🏥', 'Clinic hours', 40, 'w', 'hours'], research2: ['🔬', 'Research hours', 4, 'w', 'hours'],
    shifts: ['🕒', 'Shifts worked', 5, 'w', 'shifts'], care: ['💉', 'Patients cared for', 8, 'd', 'patients'], charts: ['📑', 'Charts updated on time', 8, 'd', 'charts'], ceu: ['🎓', 'CPD / training hours', 3, 'm', 'hours'], meds: ['💊', 'Medication rounds without error', 6, 'd', 'rounds'], ot: ['⏱️', 'Extra / overtime shifts', 2, 'm', 'shifts'],
    appts: ['📅', 'Appointments booked', 25, 'w', 'appointments'], svc: ['💅', 'Services done', 6, 'd', 'services'], rebook: ['🔁', 'Clients rebooked', 15, 'w', 'clients'], prod: ['🧴', 'Products sold', 10, 'w', 'products'], revD: ['⭐', 'Reviews collected', 5, 'w', 'reviews'], newc: ['🙋', 'New clients', 10, 'm', 'clients'], tips: ['💵', 'Earnings', 8000, 'm', 'AED'], looks: ['📸', 'Before/after photos posted', 3, 'w', 'posts'],
    lessonsT: ['📚', 'Lessons taught', 20, 'w', 'lessons'], plans: ['🗂️', 'Lesson plans prepared', 5, 'w', 'plans'], marked: ['✅', 'Papers marked', 30, 'w', 'papers'], parents: ['👪', 'Parent meetings', 4, 'm', 'meetings'], tutor: ['🧑‍🏫', 'Private tutoring hours', 6, 'w', 'hours'],
    tickets: ['🎫', 'Tasks / tickets closed', 15, 'w', 'tickets'], code: ['💻', 'Focused coding hours', 20, 'w', 'hours'], ship: ['🚀', 'Features shipped', 2, 'm', 'features'], learnT: ['📘', 'Learning hours', 3, 'w', 'hours'], proj: ['🏗️', 'Project milestones hit', 2, 'm', 'milestones'], site: ['👷', 'Site visits', 3, 'w', 'visits'], draw: ['📐', 'Drawings / designs done', 5, 'w', 'drawings'],
    books: ['📒', 'Client books closed', 10, 'm', 'clients'], recon: ['🧾', 'Reconciliations done', 20, 'w', 'reconciliations'], filings: ['🗃️', 'Filings submitted', 5, 'm', 'filings'], hearings: ['⚖️', 'Hearings / meetings', 4, 'w', 'hearings'], billable: ['⏱️', 'Billable hours', 30, 'w', 'hours'], briefs: ['📄', 'Briefs / drafts written', 3, 'w', 'drafts'],
    trips2: ['🚗', 'Trips / deliveries done', 20, 'd', 'trips'], hours2: ['⏱️', 'Hours on the road', 10, 'd', 'hours'], rating: ['⭐', 'Days at 4.9+ rating', 25, 'm', 'days'], fuel: ['⛽', 'Fuel kept under budget (days)', 25, 'm', 'days'],
    covers: ['🍽️', 'Covers / orders served', 80, 'd', 'orders'], sales2: ['💰', 'Sales', 3000, 'd', 'AED'], waste: ['🗑️', 'Days with low food waste', 25, 'm', 'days'], menu: ['📖', 'New dishes tested', 2, 'm', 'dishes'], upsell: ['🥤', 'Upsells', 20, 'd', 'upsells'],
    sessT: ['🏋️', 'Client sessions', 25, 'w', 'sessions'], newcT: ['🙋', 'New clients', 4, 'm', 'clients'], progr: ['📈', 'Client progress check-ins', 10, 'w', 'check-ins'],
    team1: ['👥', 'One-to-ones with my team', 5, 'w', 'meetings'], kpi: ['📊', 'Team targets hit', 3, 'm', 'targets'], hire: ['🧑‍💼', 'People hired / trained', 1, 'm', 'people'], rev: ['📋', 'Reviews / reports done', 2, 'w', 'reports'],
    listings: ['📸', 'New listings', 4, 'm', 'listings'], viewings: ['🔑', 'Viewings done', 3, 'w', 'viewings'], eoi: ['📝', 'EOIs / bookings taken', 2, 'm', 'EOIs'] };
  Object.keys(PX).forEach(function (k) { PD[k] = PX[k] }); KEYS = Object.keys(PD);
  var GRPS = [
    { k: 'broker', ic: '🏢', n: 'Real estate broker / agent', re: /broker|agent|realtor|real ?estate|propert|leasing/i, m: ['deals', 'comm', 'clients', 'eoi', 'listings'], w: ['meet', 'viewings', 'leads', 'props', 'refs', 'posts'], d: ['calls', 'msgs', 'follow', 'replies'] },
    { k: 'sales', ic: '💼', n: 'Sales executive', re: /sales|account manager|business develop/i, m: ['deals', 'comm', 'clients'], w: ['leads', 'meet', 'props', 'refs', 'talks'], d: ['calls', 'msgs', 'follow'] },
    { k: 'biz', ic: '🏪', n: 'Business owner / shop', re: /owner|founder|shop|store|retail|business/i, m: ['clients', 'startf', 'xinc', 'save'], w: ['talks', 'posts', 'leads', 'bizh', 'net'], d: ['msgs', 'replies', 'sales2'] },
    { k: 'doctor', ic: '👨‍⚕️', n: 'Doctor / dentist', re: /doctor|physician|surgeon|dentist|\bmd\b/i, m: ['cme', 'refsD'], w: ['cases', 'proc', 'clinic', 'research2'], d: ['pat', 'notesM'] },
    { k: 'nurse', ic: '👩‍⚕️', n: 'Nurse / healthcare', re: /nurse|nursing|healthcare|pharmac|therap/i, m: ['ceu', 'ot'], w: ['shifts'], d: ['care', 'charts', 'meds'] },
    { k: 'beauty', ic: '💅', n: 'Beautician / salon / spa', re: /beaut|salon|spa|hair|nail|makeup|barber|aesthetic/i, m: ['newc', 'tips'], w: ['appts', 'rebook', 'prod', 'revD', 'looks'], d: ['svc', 'replies'] },
    { k: 'teacher', ic: '🧑‍🏫', n: 'Teacher / tutor', re: /teach|tutor|lecturer|professor|school|education/i, m: ['parents'], w: ['lessonsT', 'plans', 'marked', 'tutor'], d: ['pages'] },
    { k: 'tech', ic: '💻', n: 'Engineer / IT / developer', re: /engineer|developer|software|\bit\b|tech|programm/i, m: ['ship', 'proj'], w: ['tickets', 'code', 'learnT', 'site', 'draw'], d: ['pages'] },
    { k: 'finance', ic: '🧮', n: 'Accountant / finance / banking', re: /account|audit|finance|bank|bookkeep/i, m: ['books', 'filings', 'clients'], w: ['recon', 'talks', 'learnT'], d: ['calls', 'msgs'] },
    { k: 'law', ic: '⚖️', n: 'Lawyer / legal', re: /lawyer|legal|advocate|attorney|solicitor/i, m: ['clients'], w: ['hearings', 'billable', 'briefs'], d: ['calls', 'msgs'] },
    { k: 'driver', ic: '🚗', n: 'Driver / delivery', re: /driver|delivery|taxi|rider|courier|chauffeur/i, m: ['rating', 'fuel', 'save'], w: [], d: ['trips2', 'hours2'] },
    { k: 'food', ic: '🍽️', n: 'Chef / restaurant / hospitality', re: /chef|cook|restaurant|cafe|hotel|hospitality|waiter|barista/i, m: ['menu', 'waste'], w: ['revD'], d: ['covers', 'sales2', 'upsell'] },
    { k: 'trainer', ic: '🏋️', n: 'Fitness trainer / coach', re: /trainer|coach|fitness|yoga|gym/i, m: ['newcT', 'tips'], w: ['sessT', 'progr', 'posts'], d: ['msgs'] },
    { k: 'mgr', ic: '👔', n: 'Manager / team leader', re: /manager|head|lead|director|supervisor/i, m: ['kpi', 'hire', 'deals'], w: ['team1', 'rev', 'mentor', 'net'], d: ['msgs'] },
    { k: 'creator', ic: '🎬', n: 'Content creator', re: /creator|influencer|youtube|content|media/i, m: ['collab'], w: ['reels', 'posts', 'rec'], d: ['replies'] },
    { k: 'student', ic: '🎓', n: 'Student / exams / degree', re: /student|study/i, m: ['assign', 'mock', 'sup', 'fees'], w: ['study', 'lect', 'revise', 'chapters', 'papers', 'words'], d: ['practice', 'pages'] },
    { k: 'money', ic: '💰', n: 'Personal: savings, property, debt', m: ['save', 'invest', 'debt', 'xinc', 'nospend', 'track', 'view'], w: ['research'], d: [] },
    { k: 'health', ic: '💪', n: 'Personal: health and fitness', m: [], w: ['gym', 'run', 'meals', 'weigh'], d: ['steps', 'sleep', 'water', 'med'] },
    { k: 'family', ic: '👨‍👩‍👧', n: 'Personal: family and life', m: ['date', 'trip', 'give', 'volh'], w: ['fam', 'home', 'kids', 'jour'], d: ['med'] },
    { k: 'career', ic: '🪜', n: 'Career step / promotion', m: ['deals', 'comm', 'mentor'], w: ['skill', 'wins', 'net', 'tasks'], d: ['calls'] }];
  function avgC(D) { var ds = (((D || {}).plan || {}).deals || []).filter(function (x) { return x.t === 'deal' && +x.comm > 0 }); return ds.length ? Math.round(ds.reduce(function (t, x) { return t + +x.comm }, 0) / ds.length) : 50000 }
  function guess(D, text) { var t = String(text || ''), role = String(((D || {}).prof || {}).role || '') + ' ' + String(((D || {}).plan || {}).pro || '');
    if (/save|saving|down ?payment|deposit|debt|loan|invest|emergency/i.test(t) && !/commission|deal|earn/i.test(t) && !/broker|real ?estate|agent/i.test(role)) return 'money';
    if (/gym|weight|run|fit|health|sleep/i.test(t)) return 'health'; if (/degree|exam|study|mba|dba|doctor|course|certif/i.test(t)) return 'study'; if (/family|kids|wife|parents|trip/i.test(t)) return 'family';
    for (var i = 0; i < GRPS.length; i++) if (GRPS[i].re && GRPS[i].re.test(role)) return GRPS[i].k; return 'money' }
  // what the numbers should be: ctx = { amt, months }
  function fill(id, D, ctx) { var p = PD[id], of = p[2], mo = Math.max(1, +ctx.months || 12), amt = +ctx.amt || 0, dM = amt ? Math.max(1, Math.ceil(amt / avgC(D) / mo * 10) / 10) : 0;
    if (id === 'deals' && dM) of = Math.max(1, Math.ceil(dM)); if (id === 'comm' && amt) of = Math.ceil(amt / mo / 1000) * 1000; if ((id === 'save' || id === 'invest') && amt) of = Math.ceil(amt / mo / 500) * 500;
    if (id === 'meet' && dM) of = Math.max(1, Math.ceil(dM * 4 * 12 / 52)); if (id === 'calls' && dM) of = Math.max(5, Math.ceil(dM * 4 * 60 / 24)); if (id === 'msgs' && dM) of = Math.max(10, Math.ceil(dM * 4 * 60 / 24 * 1.5)); if (id === 'follow' && dM) of = Math.max(5, Math.ceil(dM * 4 * 3 / 4));
    if (id === 'leads' && dM) of = Math.max(2, Math.ceil(dM * 10 * 12 / 52));
    return { id: id, ic: p[0], n: p[1], of: of, per: p[3], u: p[4] } }
  function wizard(el, D, ctxF, done) {
    css(); var st = { g: null, m: [], w: [], d: [] }, ctx = ctxF() || {}, step = 0;
    var chip = function (k, lab, on, attr) { return '<button type="button" ' + attr + '="' + k + '" class="' + (on ? 'on' : '') + '" style="text-align:left;padding:10px 12px;border-radius:12px;border:1px solid ' + (on ? '#D4AF37' : 'rgba(255,255,255,.18)') + ';background:' + (on ? 'rgba(212,175,55,.18)' : 'transparent') + ';color:inherit;font:700 14px Montserrat,system-ui;width:100%">' + lab + '</button>' };
    var G = function () { return GRPS.filter(function (x) { return x.k === st.g })[0] };
    var draw = function () { ctx = ctxF() || ctx; var h = '<div style="padding:12px;border-radius:16px;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.06);margin:8px 0">';
      if (step === 0) { h += '<b style="font-size:15px">1 · What is this goal about?</b><div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">' + GRPS.map(function (g) { return chip(g.k, g.ic + ' ' + esc(g.n), st.g === g.k, 'data-wzg') }).join('') + '</div>' }
      else { var g = G(), per = ['m', 'w', 'd'][step - 1], L = (g[per] || []).concat(extra(g.k, per)), nm = { m: '📅 2 · Each MONTH, what moves this goal?', w: '🗓️ 3 · Each WEEK, what do you need to do?', d: '☀️ 4 · Each DAY, what do you need to do?' }[per];
        if (!L.length) { step++; if (step > 3) return finish(); return draw() }
        h += (ctx && ctx.prof ? '' : '<small class="sub" style="display:block;margin-bottom:4px">' + g.ic + ' ' + esc(g.n) + ' · <a href="#" data-wzb style="color:#F3C448">change</a></small>') + '<b style="font-size:15px">' + nm + '</b><p class="sub" style="font-size:12px;margin:2px 0 6px">Pick 1 or 2. The number is worked out from your goal; change it if you like.</p><div style="display:flex;flex-direction:column;gap:6px">' +
          L.map(function (id) { var f = fill(id, D, ctx), on = st[per].indexOf(id) >= 0; return chip(id, PD[id][0] + ' ' + esc(PD[id][1]) + ' <small style="font-weight:600;opacity:.8">· ' + (PD[id][4] === 'AED' ? 'AED ' + f.of.toLocaleString('en-US') : f.of.toLocaleString('en-US') + ' ' + PD[id][4]) + ' a ' + ({ m: 'month', w: 'week', d: 'day' })[per] + '</small>', on, 'data-wzp') }).join('') + '</div>' +
          (id0 = (per === 'm' && g.k === 'broker' && +ctx.amt ? '<p class="sub" style="font-size:12px;margin:8px 0 0">🤝 ' + (+ctx.amt).toLocaleString('en-US') + ' ÷ your average commission of AED ' + avgC(D).toLocaleString('en-US') + ' = about ' + Math.ceil(+ctx.amt / avgC(D)) + ' deals over ' + (ctx.months || 12) + ' months.</p>' : '')) +
          '<button type="button" class="btn sm full" data-wzn style="margin-top:10px"' + (st[per].length ? '' : ' disabled') + '>' + (step < 3 ? 'Next ›' : '✅ Set my parameters') + '</button>' }
      el.innerHTML = h + '</div>'; bind() };
    var id0 = '';
    var finish = function () { var L = [].concat(st.m, st.w, st.d).slice(0, 5).map(function (id) { return fill(id, D, ctx) }); var g = G(); ONLY = g ? [].concat(g.m, g.w, g.d, g.mv || []) : null; el.innerHTML = ''; done(L, g) };
    var bind = function () {
      [].forEach.call(el.querySelectorAll('[data-wzg]'), function (b) { b.onclick = function () { st.g = b.getAttribute('data-wzg'); st.m = []; st.w = []; st.d = []; step = 1; draw() } });
      [].forEach.call(el.querySelectorAll('[data-wzp]'), function (b) { b.onclick = function () { var per = ['m', 'w', 'd'][step - 1], id = b.getAttribute('data-wzp'), a = st[per], i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else { if (a.length >= 2) a.shift(); a.push(id) } draw() } });
      var n = el.querySelector('[data-wzn]'); if (n) n.onclick = function () { step++; if (step > 3) return finish(); draw() };
      var bk = el.querySelector('[data-wzb]'); if (bk) bk.onclick = function (e) { e.preventDefault(); step = 0; draw() } };
    st.g = (ctx && ctx.prof) || guess(D, (ctx && ctx.text) || ''); if (ctx && ctx.prof) step = 1; draw(); window.__wzRedraw = function () { if (document.body.contains(el) && step > 0 && step < 4) draw() };
    return { redraw: draw } }
  // 🧩 parameters other members of this profession added (Sam, 19 Dec 2026): offered to everyone, only 5 are kept per goal
  var EXTRA = {}, LOADED = {};
  function extra(k, per) { return (EXTRA[k] || []).filter(function (id) { return !per || PD[id][3] === per }) }
  function loadShared(k, cb) { if (!k || LOADED[k]) { if (cb) cb(); return } LOADED[k] = 1;
    fetch('/api/pl/params?prof=' + encodeURIComponent(k)).then(function (r) { return r.json() }).then(function (j) { (j && j.L || []).forEach(function (x) { var id = 'x_' + x.k; if (!PD[id]) { PD[id] = [x.ic || '✍️', x.n, +x.of || 1, x.per || 'w', x.u || 'times']; KEYS.push(id) } EXTRA[k] = EXTRA[k] || []; if (EXTRA[k].indexOf(id) < 0) EXTRA[k].push(id) }); if (cb) cb(); if (window.__wzRedraw) try { window.__wzRedraw() } catch (e) {} }).catch(function () { LOADED[k] = 0; if (cb) cb() }) }
  function share(k, L) { var t = ''; try { t = JSON.parse(localStorage.getItem('pl_s') || '{}').t || '' } catch (e) {} if (!t || !k) return;
    (L || []).filter(function (p) { return p.id === '__o' && String(p.n || '').trim().length >= 3 && p.n !== 'My parameter' }).forEach(function (p) {
      fetch('/api/pl/params', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: t, prof: k, n: p.n, ic: p.ic, per: p.per, u: p.u, of: p.of }) }).then(function () { LOADED[k] = 0 }).catch(function () {}) }) }
  function keysOf(k) { var g = GRPS.filter(function (x) { return x.k === k })[0]; return g ? [].concat(g.m, g.w, g.d, extra(k)) : null }
  function starter(k, D, ctx) { var g = GRPS.filter(function (x) { return x.k === k })[0]; if (!g) return null; var L = [].concat(g.m.slice(0, 2), g.w.slice(0, 2), g.d.slice(0, 1)); if (L.length < 5) L = [].concat(g.m, g.w, g.d).slice(0, 5); return L.map(function (id) { return fill(id, D, ctx || {}) }) }
  window.GSUG = { wizard: wizard, groups: GRPS, guess: guess, keysOf: keysOf, loadShared: loadShared, share: share, starter: starter, only: function (L) { ONLY = L }, forCat: forCat, match: match, P: P, defaults: defaults, block: block, css: css, PD: PD, esc: esc, forProf: forProf };
})();
