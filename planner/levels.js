/* LVL — career and study goals measured in LEVELS, not AED (Sam, 14 Dec 2026).
   e.g. "Achieve Dr. in Real Estate": a ladder of levels (accepted → enrolled → modules → proposal approved → research → thesis → viva → Dr.),
   plus 5 major parameters to push every day or week (study hours, papers read, words written, supervisor meetings, fees fund in AED).
   Asked as an interview with a "why I'm asking" note every 3 questions. Progress = levels done; the 5 parameters become meters on Home. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function td() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function num(v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 }
  function f(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  // kinds: [title, example goal, levels, 5 parameters [icon, name, target, per d|w|m, unit]]
  var K = {
    doc: ['🎓 Doctorate (DBA / PhD)', 'Achieve Dr. in Real Estate (DBA)',
      ['Accepted into the programme', 'Enrolled and first fees paid', 'Induction and research-methods module passed', 'Taught modules / semester 1 passed', 'Taught modules / semester 2 passed', 'Research topic and question agreed with supervisor', 'Research proposal approved', 'Ethics approval received', 'Literature review written', 'Survey / interviews done (data collected)', 'Analysis and findings written', 'Full thesis draft to supervisor', 'Thesis submitted', 'Viva / defence passed', 'Corrections approved', 'Graduated: Dr. 🎓'],
      [['⏱️', 'Study hours', 10, 'w', 'hours'], ['📚', 'Papers and articles read', 5, 'w', 'papers'], ['✍️', 'Words written', 2000, 'w', 'words'], ['🧑‍🏫', 'Supervisor meetings', 1, 'm', 'meetings'], ['💰', 'Fees fund', 2500, 'm', 'AED']]],
    deg: ['🎓 Master\'s / MBA', 'Complete my MBA',
      ['Application sent', 'Admission / offer received', 'Enrolled and fees paid', 'Semester 1 passed', 'Semester 2 passed', 'Semester 3 passed', 'Semester 4 passed', 'Dissertation / capstone approved', 'Dissertation submitted', 'Graduated 🎓'],
      [['⏱️', 'Study hours', 8, 'w', 'hours'], ['🏫', 'Lectures attended', 3, 'w', 'lectures'], ['📝', 'Assignments submitted', 2, 'm', 'assignments'], ['🔁', 'Revision sessions', 3, 'w', 'sessions'], ['💰', 'Fees fund', 2000, 'm', 'AED']]],
    cert: ['📜 Professional certificate / licence', 'Pass my RERA / ACCA / CFA exam',
      ['Registered', 'Study plan made', 'Module 1 done', 'Module 2 done', 'Module 3 done', 'First mock exam passed', 'Exam booked', 'Exam passed', 'Certificate received 📜'],
      [['⏱️', 'Study hours', 6, 'w', 'hours'], ['❓', 'Practice questions', 30, 'd', 'questions'], ['📖', 'Chapters finished', 2, 'w', 'chapters'], ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['💰', 'Exam fees fund', 500, 'm', 'AED']]],
    promo: ['🚀 Promotion / new role', 'Become Sales Manager by 2027',
      ['Told my manager what I want', 'Skills gap list agreed', 'Course or certificate done', 'Big project delivered', 'Results shown in review', 'Acting in the role', 'Promoted 🚀'],
      [['⏱️', 'Skill-building hours', 4, 'w', 'hours'], ['🏅', 'Wins written down', 2, 'w', 'wins'], ['🧭', 'Mentor / manager talks', 2, 'm', 'talks'], ['🤝', 'Networking chats', 2, 'w', 'chats'], ['📚', 'Course modules', 1, 'w', 'modules']]],
    biz: ['🏢 Start a business', 'Launch my own agency',
      ['Idea written down', '20 customer conversations', 'Business plan done', 'Licence issued', 'First paying customer', '10 customers', 'Break-even month', 'Profitable 🏢'],
      [['🗣️', 'Customer conversations', 5, 'w', 'talks'], ['⏱️', 'Hours on the business', 10, 'w', 'hours'], ['📣', 'Content posts', 3, 'w', 'posts'], ['✉️', 'Outreach messages', 10, 'd', 'messages'], ['💰', 'Start-up fund', 3000, 'm', 'AED']]],
    book: ['✍️ Write a book', 'Publish my autobiography',
      ['Outline done', 'Chapter 1 written', 'Half the chapters written', 'Full first draft', 'Edited second draft', 'Cover and layout', 'Published ✍️', 'Launch done'],
      [['✍️', 'Words written', 500, 'd', 'words'], ['🪑', 'Writing sessions', 5, 'w', 'sessions'], ['🔍', 'Pages edited', 20, 'w', 'pages'], ['👂', 'Reader feedback', 2, 'm', 'readers'], ['💰', 'Publishing fund', 500, 'm', 'AED']]],
    bach: ['🎓 Bachelor\'s degree', 'Complete my Bachelor\'s degree in Business',
      ['Course and university chosen', 'Application sent', 'Offer received', 'Enrolled and fees paid', 'Year 1 passed', 'Year 2 passed', 'Year 3 passed', 'Final project / dissertation done', 'Graduated 🎓'],
      [['⏱️', 'Study hours', 12, 'w', 'hours'], ['🏫', 'Lectures attended', 4, 'w', 'lectures'], ['📝', 'Assignments submitted', 3, 'm', 'assignments'], ['🔁', 'Revision sessions', 3, 'w', 'sessions'], ['💰', 'Fees fund', 1500, 'm', 'AED']]],
    med: ['🩺 Become a doctor (physician)', 'Become a licensed physician',
      ['Entry requirements checked (science subjects)', 'Entrance exam passed (e.g. UCAT / MCAT / NEET)', 'Accepted into medical school', 'Pre-clinical years passed', 'Clinical years passed', 'Medical degree (MBBS / MD) awarded', 'Internship / house job done', 'Licensing exam passed (e.g. DHA, USMLE)', 'Residency in my specialty', 'Licensed physician 🩺'],
      [['⏱️', 'Study hours', 25, 'w', 'hours'], ['❓', 'Practice questions', 50, 'd', 'questions'], ['🔁', 'Revision sessions', 5, 'w', 'sessions'], ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['💰', 'Fees fund', 3000, 'm', 'AED']]],
    law: ['⚖️ Become a lawyer', 'Become a licensed lawyer',
      ['Law degree (LLB) chosen', 'Enrolled in law school', 'Law degree passed', 'Bar course / legal practice course done', 'Bar exam passed', 'Training contract / pupillage done', 'Licensed to practise ⚖️'],
      [['⏱️', 'Study hours', 15, 'w', 'hours'], ['📚', 'Cases and articles read', 10, 'w', 'cases'], ['✍️', 'Words written', 2000, 'w', 'words'], ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['💰', 'Fees fund', 2000, 'm', 'AED']]],
    eng: ['🛠️ Become an engineer', 'Become a chartered engineer',
      ['Engineering degree chosen', 'Enrolled', 'Engineering degree passed', 'First engineering job', 'Professional experience logged (e.g. 4 years)', 'Professional review / licence exam passed', 'Chartered / licensed engineer 🛠️'],
      [['⏱️', 'Study hours', 12, 'w', 'hours'], ['🧩', 'Projects / problem sets done', 3, 'w', 'projects'], ['📚', 'Technical articles read', 3, 'w', 'articles'], ['🧭', 'Mentor talks', 2, 'm', 'talks'], ['💰', 'Fees fund', 1500, 'm', 'AED']]],
    pilot: ['✈️ Become a pilot', 'Become an airline pilot',
      ['Class 1 medical passed', 'Flight school chosen', 'Ground school theory exams passed', 'Private pilot licence (PPL)', 'Instrument and multi-engine ratings', 'Commercial licence (CPL / ATPL frozen)', 'Type rating done', 'Hired by an airline ✈️'],
      [['⏱️', 'Theory study hours', 15, 'w', 'hours'], ['🛩️', 'Flight hours logged', 4, 'w', 'hours'], ['❓', 'Question-bank questions', 50, 'd', 'questions'], ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['💰', 'Flight training fund', 5000, 'm', 'AED']]],
    nurse: ['🩹 Become a nurse', 'Become a registered nurse',
      ['Entry requirements checked', 'Accepted into a nursing degree', 'Year 1 passed', 'Year 2 passed', 'Clinical placements done', 'Nursing degree awarded', 'Licensing exam passed (e.g. DHA / NCLEX)', 'Registered nurse 🩹'],
      [['⏱️', 'Study hours', 15, 'w', 'hours'], ['🏫', 'Lectures attended', 4, 'w', 'lectures'], ['🏥', 'Clinical hours', 10, 'w', 'hours'], ['❓', 'Practice questions', 30, 'd', 'questions'], ['💰', 'Fees fund', 1500, 'm', 'AED']]],
    cpa: ['🧮 Chartered accountant (ACCA / CPA / CMA)', 'Become a chartered accountant (ACCA)',
      ['Registered with the body', 'Exemptions applied for', 'Knowledge papers passed', 'Skills papers passed', 'Professional papers passed', 'Practical experience logged', 'Ethics module done', 'Chartered member 🧮'],
      [['⏱️', 'Study hours', 10, 'w', 'hours'], ['❓', 'Practice questions', 40, 'd', 'questions'], ['📖', 'Chapters finished', 2, 'w', 'chapters'], ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['💰', 'Exam fees fund', 800, 'm', 'AED']]],
    prof: ['🧭 Become a … (another profession)', 'Become a {role}',
      ['Path and requirements researched', 'Required qualification chosen', 'Enrolled / started training', 'Qualification completed', 'Licence or registration exam passed', 'First job or internship as a {role}', 'Fully qualified {role} 🏆'],
      [['⏱️', 'Study / training hours', 10, 'w', 'hours'], ['📚', 'Learning sessions', 3, 'w', 'sessions'], ['🧭', 'Talks with people in the field', 2, 'm', 'talks'], ['🧩', 'Practice tasks done', 3, 'w', 'tasks'], ['💰', 'Training fund', 1000, 'm', 'AED']]],
    own: ['🧩 Something else (my own levels)', 'My own career goal', ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Done 🏆'],
      [['⏱️', 'Hours of work on it', 5, 'w', 'hours'], ['✅', 'Tasks finished', 5, 'w', 'tasks'], ['🗣️', 'Talks with people who can help', 2, 'm', 'talks'], ['📚', 'Learning sessions', 2, 'w', 'sessions'], ['💰', 'Fund', 500, 'm', 'AED']]] };
  var ORDER = ['bach', 'deg', 'doc', 'promo', 'cert', 'cpa', 'med', 'law', 'eng', 'nurse', 'pilot', 'prof', 'biz', 'book', 'own'];
  // goals that need to know your education first: ask for an updated CV, or a few questions (Sam, 14 Dec 2026)
  var EDU = { bach: 0, deg: 2, doc: 3, med: 0, law: 0, eng: 0, nurse: 0, cpa: 0, pilot: 0, prof: 0 };
  var FQ = { bach: 'Which bachelor\'s degree, in which subject?', deg: 'Which Master\'s or MBA, and in which field?', doc: 'Which field do you want your doctorate in?', med: 'Which branch of medicine do you want to practise?', law: 'Which area of law?', eng: 'Which kind of engineering?', nurse: 'Which area of nursing?', cpa: 'Which body: ACCA, CPA, CMA or CA?', pilot: 'Airline, cargo or private flying?', prof: 'Which profession exactly?' };
  // every parameter anyone can pick from the drop-down (Sam, 14 Dec 2026): [icon, name, typical target, d|w|m, unit]
  var PRE = [['⏱️', 'Study hours', 10, 'w', 'hours'], ['📚', 'Papers and articles read', 5, 'w', 'papers'], ['✍️', 'Words written', 2000, 'w', 'words'], ['🧑‍🏫', 'Supervisor meetings', 1, 'm', 'meetings'],
    ['📋', 'Survey responses collected', 20, 'w', 'responses'], ['🎙️', 'Research interviews done', 2, 'w', 'interviews'], ['🔎', 'Research topics explored', 2, 'w', 'topics'], ['📝', 'Assignments submitted', 2, 'm', 'assignments'],
    ['🏫', 'Lectures attended', 3, 'w', 'lectures'], ['🔁', 'Revision sessions', 3, 'w', 'sessions'], ['📖', 'Chapters finished', 2, 'w', 'chapters'], ['❓', 'Practice questions', 30, 'd', 'questions'],
    ['🧪', 'Mock exams', 2, 'm', 'mocks'], ['📄', 'Pages edited', 20, 'w', 'pages'], ['🎤', 'Conference talks / papers', 1, 'm', 'talks'], ['🧭', 'Mentor / manager talks', 2, 'm', 'talks'],
    ['🤝', 'Networking chats', 2, 'w', 'chats'], ['🏅', 'Wins written down', 2, 'w', 'wins'], ['🗣️', 'Customer conversations', 5, 'w', 'talks'], ['✉️', 'Outreach messages', 10, 'd', 'messages'],
    ['📣', 'Content posts', 3, 'w', 'posts'], ['✅', 'Tasks finished', 5, 'w', 'tasks'], ['🪑', 'Writing sessions', 5, 'w', 'sessions'], ['👂', 'Reader feedback', 2, 'm', 'readers'],
    ['💰', 'Fees fund', 2500, 'm', 'AED'], ['💰', 'Exam fees fund', 500, 'm', 'AED'], ['💰', 'Start-up fund', 3000, 'm', 'AED']];
  var PER = { d: 'a day', w: 'a week', m: 'a month' };
  function PREL() { return window.GSUG && GSUG.PD ? Object.keys(GSUG.PD).map(function (k) { return GSUG.PD[k] }) : PRE }   // one shared list of parameters
  var WHY = [['🪜', 'Why I\'m asking', 'A career goal is a ladder of levels. Knowing where you stand lets me date every level, so you always know the next step and when it\'s due.'],
    ['📏', 'Next: your 5 parameters', 'Levels are reached by effort you can count: hours, papers, words, meetings, money set aside. These 5 numbers become your meters on Home, with reminders.'],
    ['💰', 'Last: the money side', 'Fees are one parameter, not the goal. I\'ll set aside a little each month so money never stops a level.']];
  function guess(t) { t = String(t || '').toLowerCase(); return /physician|medical doctor|become a doctor|\bmbbs\b|surgeon|dentist|\bmd\b/.test(t) ? 'med' : /doctorate|\bdba\b|\bphd\b|\bdr\.?\s|doctoral|\bdoctor in\b/.test(t) ? 'doc' : /bachelor|\bbba\b|\bbsc\b|\bba\b|undergrad/.test(t) ? 'bach' : /master|\bmba\b|\bmsc\b|semester/.test(t) ? 'deg' : /lawyer|advocate|solicitor|barrister|attorney/.test(t) ? 'law' : /\bpilot\b|aviation/.test(t) ? 'pilot' : /\bnurse|nursing/.test(t) ? 'nurse' : /acca|\bcpa\b|\bcma\b|chartered accountant/.test(t) ? 'cpa' : /engineer/.test(t) && /become|chartered|licensed/.test(t) ? 'eng' : /become (a|an) /.test(t) && !/manager|director|head|lead|ceo|partner|senior|employee/.test(t) ? 'prof' : /certif|exam|licen|rera|cfa|pmp|cips|course/.test(t) ? 'cert' : /promot|manager|director|head of|senior|new role|new job|team lead|\bceo\b|partner|chief/.test(t) ? 'promo' : /business|company|start.?up|agency|shop/.test(t) ? 'biz' : /book|novel|autobiograph|memoir|publish/.test(t) ? 'book' : '' }
  function css() { if (window.GOALQ && GOALQ.css) GOALQ.css(); if (document.getElementById('lvcss')) return; var s = document.createElement('style'); s.id = 'lvcss';
    s.textContent = '.lv-l{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid rgba(255,255,255,.07)}.lv-l .d{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 12px Montserrat;border:2px solid rgba(243,196,72,.5);color:#F3DC97}' +
      '.lv-l.ok .d{background:#3ce67a;border-color:#3ce67a;color:#062}.lv-l.nx .d{background:#F3C448;border-color:#F3C448;color:#071124}.lv-l .t{flex:1;font:700 13.5px/1.35 Montserrat,system-ui}.lv-l small{color:#AFC0D8;font-weight:700}.lv-p{display:grid;grid-template-columns:44px 1fr 1fr;gap:6px;align-items:center;margin:10px 0;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08)}.lv-p [data-pn],.lv-p [data-ps]{grid-column:2/4}.lv-p [data-pt]{grid-column:2}.lv-p [data-pp]{grid-column:3}.lv-p [data-pi]{grid-row:1/3;text-align:center;font-size:20px}.lv-p .in,.lv-p .sel{margin:0;padding:8px;font-size:13.5px}';
    document.head.appendChild(s) }

  function spread(L, from, to) {   // date the levels evenly between now and the finish date
    var a = new Date(from + 'T00:00:00').getTime(), b = new Date((to || '') + '-28T00:00:00').getTime(); if (!(b > a)) b = a + 365 * 864e5 * 3;
    var open = L.filter(function (x) { return !x.done }), n = open.length; open.forEach(function (x, i) { var t = new Date(a + (b - a) * (i + 1) / n); x.by = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) });
  }
  function start(D, g, k, cb) {
    css(); var old = g.lad || {}, A = { k: old.kind || g.lk || guess(g.text) || '', prog: old.prog || '', lv: (old.levels || []).map(function (x) { return x.n }), at: -1, by: g.by || '', hw: old.hw || '', P: (old.params || []).map(function (p) { return [p.ic, p.n, p.of, p.per, p.u] }), cost: old.cost || '', saved: old.saved || '' };
    if (old.levels) A.at = old.levels.filter(function (x) { return x.done }).length - 1;
    if (!A.P.length && g.pm && g.pm.params && g.pm.params.length) A.P = g.pm.params.map(function (p) { return [p.ic, p.n, p.of, p.per, p.u] });   // the 5 parameters picked in the goal form
    var m = document.createElement('div'); m.className = 'ob-wel gq'; document.body.appendChild(m); var cur = 0;
    function kind() { return K[A.k] || K.own }
    function Q() { var q = ['k']; if (EDU[A.k] != null) q.push('cv', 'about'); return q.concat(['prog', 'at', 'why0', 'by', 'lv', 'hw', 'why1', 'P', 'cost', 'res']) }
    // the role in their words: "Become a Physiotherapist", "Get promoted to Head of Sales"
    var role = ((String(g.text || '').match(/(?:become|becoming|promoted to|as)\s+(?:a |an |the )?([A-Za-z][A-Za-z &\-]{2,40}?)(?:\s+(?:by|in|before|within)\b|[.,]|$)/i) || [])[1] || '').trim();
    function base() { var kk = kind(), L = kk[2].map(function (n) { return n.replace(/\{role\}/g, role || 'professional') }); if (A.k === 'promo' && role) L[L.length - 1] = 'Promoted to ' + role + ' 🚀';
      var need = EDU[A.k] || 0, q = A.edu ? +A.edu.q : 9, pre = []; if (need >= 2 && q < 2) pre.push('Bachelor\'s degree completed'); if (need >= 3 && q < 3) pre.push('Master\'s degree completed (most doctorates ask for one)'); return pre.concat(L) }
    D.prof = D.prof || {}; A.edu = D.prof.edu ? Object.assign({}, D.prof.edu) : null; var lvEdited = !!(old.levels);
    function draw() {
      var L = Q(), x = L[cur], qs = L.filter(function (y) { return !/^why|res/.test(y) }), qn = qs.indexOf(x) + 1, h = '', nav = 1, cta = 'Next →', kk = kind();
      if (!A.lv.length && A.k) A.lv = base(); if (!A.P.length && A.k) A.P = kk[3].map(function (p) { return p.slice() });
      var head = '<div class="gq-bar"><i style="width:' + Math.round(cur / (L.length - 1) * 100) + '%"></i></div>' + (qn ? '<div class="gq-k">Question ' + qn + ' of ' + qs.length + '</div>' : '');
      if (x === 'k') { h = '<h2>What kind of career goal is it?</h2><p class="sub">Measured in levels, not money. Pick the closest; you can edit every level after.</p><div class="gq-ch">' + ORDER.map(function (o) { return '<button data-ch="' + o + '" class="' + (A.k === o ? 'on' : '') + '">' + K[o][0] + '<br><small style="font-weight:600;opacity:.75">e.g. ' + esc(K[o][1]) + '</small></button>' }).join('') + '</div>'; nav = 0 }
      else if (x === 'cv') { h = '<div style="text-align:center;font-size:46px">📄</div><h2>Upload your updated CV first</h2><p class="sub" style="font-size:14px">To plan <b class="notranslate">' + esc(g.text) + '</b> properly I need to know where you stand today: your highest qualification, your subject and your experience. Your CV answers that in one go.</p>' +
          '<p class="sub" style="font-size:12.5px">🔒 It\'s read here on your phone and never uploaded. Only the 3 or 4 facts you confirm are saved with your goal.</p>' +
          '<label class="btn full" for="lvcv" style="display:block;text-align:center;cursor:pointer">📄 Upload my CV (PDF, Word or text)</label><input type="file" id="lvcv" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" style="display:none">' +
          '<button class="btn ghost full" id="lvq" style="margin-top:8px">✍️ I\'ll answer a few questions instead</button><button class="btn ghost full sm" id="lvskip" style="margin-top:8px">⚡ Skip: give me a standard plan for now</button>'; nav = 0 }
      else if (x === 'about') { var E = A.edu || {}; h = '<h2>Where you stand today</h2><p class="sub">' + (A.cvRead ? '📄 From your CV. Check and correct anything I got wrong.' : 'A few quick answers. Uploading your CV fills these in for you.') + '</p>' +
          '<label class="lbl" for="lvqq">Highest qualification so far</label><select class="sel" id="lvqq">' + (window.CVREAD ? CVREAD.QN : ['No degree yet', 'Diploma', 'Bachelor\'s degree', 'Master\'s / MBA', 'Doctorate (PhD / DBA)']).map(function (n, i) { return '<option value="' + i + '"' + (+E.q === i ? ' selected' : '') + '>' + esc(n) + '</option>' }).join('') + '</select>' +
          '<label class="lbl" for="lvqf">In which subject?</label><input class="in" id="lvqf" maxlength="60" value="' + esc(E.fld || '') + '" placeholder="e.g. Marketing and Innovation">' +
          '<label class="lbl" for="lvqe">Years of work experience</label><input class="in" id="lvqe" inputmode="numeric" value="' + esc(E.exp || '') + '" placeholder="e.g. 12">' +
          '<label class="lbl" for="lvqt">Current job title</label><input class="in" id="lvqt" maxlength="60" value="' + esc(E.title || (D.prof.role || '')) + '" placeholder="e.g. Principal Property Advisor">' +
          (A.cvRead ? '' : '<div class="ob-tip" style="margin-top:10px">💡 Tip: an updated CV gives a better plan. <label for="lvcv2" style="color:#ffd23f;text-decoration:underline;cursor:pointer">Upload it now</label><input type="file" id="lvcv2" accept=".pdf,.docx,.txt" style="display:none"></div>') }
      else if (x === 'prog') h = '<h2>' + esc(FQ[A.k] || 'Which programme, course or role exactly?') + '</h2><p class="sub">Name it, and where if you know it, e.g. "DBA in Real Estate at …". Being specific makes it real.</p><input class="in" id="gqv" maxlength="90" value="' + esc(A.prog) + '" placeholder="' + esc(String(kk[1]).replace(/\{role\}/g, role || '…')) + '">';
      else if (x === 'at') { h = '<h2>Where are you right now?</h2><p class="sub">Tap the last level you have already reached. Everything up to it is marked done.</p><div class="gq-ch">' + '<button data-at="-1" class="' + (A.at === -1 ? 'on' : '') + '">Not started yet</button>' + A.lv.map(function (n, i) { return '<button data-at="' + i + '" class="' + (A.at === i ? 'on' : '') + '">' + (i <= A.at ? '✅ ' : (i + 1) + '. ') + esc(n) + '</button>' }).join('') + '</div>'; nav = 0 }
      else if (/^why/.test(x)) { var w = WHY[+x.slice(3)]; h = '<div class="gq-why"><div class="e">' + w[0] + '</div><h2>' + esc(w[1]) + '</h2><p class="sub" style="font-size:14.5px">' + esc(w[2]) + '</p></div>'; cta = 'Continue →' }
      else if (x === 'by') h = '<h2>When do you want to reach the last level?</h2><p class="sub">Doctorates usually take 3 to 4 years part-time; a certificate 3 to 12 months. I\'ll date each level from today to then.</p><input class="in" type="month" id="gqv" value="' + esc(A.by) + '">';
      else if (x === 'lv') h = '<h2>Your levels, in order</h2><p class="sub">One per line. Rename, add or remove anything: your institution\'s real steps beat my guess.</p><textarea class="in" id="gqv" style="min-height:260px;font:600 13.5px/1.6 Montserrat,system-ui">' + esc(A.lv.join('\n')) + '</textarea>';
      else if (x === 'hw') h = '<h2>How many hours a week can you give it?</h2><p class="sub">Honest is better than heroic. Part-time study is often 10 to 15 hours a week.</p><div class="gq-n"><input class="in" id="gqv" inputmode="decimal" value="' + esc(A.hw || (A.P[0] && A.P[0][4] === 'hours' && A.P[0][3] === 'w' ? A.P[0][2] : '')) + '"><span>hours / week</span></div>';
      else if (x === 'P') h = '<h2>Your 5 major parameters</h2><p class="sub">The numbers that move you up the ladder. These become your meters on Home and your reminders. Pick each from the list, then set the target and how often.</p>' + A.P.map(function (p, i) { var known = PREL().some(function (z) { return z[1] === p[1] }); return '<div class="lv-p"><span class="in" data-pi="' + i + '" style="display:grid;place-items:center" aria-hidden="true">' + esc(p[0]) + '</span><select class="sel" data-ps="' + i + '" aria-label="Parameter ' + (i + 1) + '">' + PREL().map(function (z, j) { return '<option value="' + j + '"' + (z[1] === p[1] ? ' selected' : '') + '>' + z[0] + ' ' + esc(z[1]) + '</option>' }).join('') + '<option value="own"' + (known ? '' : ' selected') + '>✍️ My own…</option></select><input class="in" data-pn="' + i + '" value="' + esc(p[1]) + '" maxlength="40" aria-label="My own parameter" placeholder="Name it, e.g. Site visits" style="' + (known ? 'display:none;' : '') + 'grid-column:2/4"><input class="in" data-pt="' + i + '" inputmode="decimal" value="' + esc(p[2]) + '" aria-label="Target"><select class="sel" data-pp="' + i + '">' + ['d', 'w', 'm'].map(function (z) { return '<option value="' + z + '"' + (p[3] === z ? ' selected' : '') + '>' + PER[z] + '</option>' }).join('') + '</select></div>' }).join('') + '<p class="sub" style="font-size:12px">Ideas: survey responses collected, assignments submitted, lectures attended, research topics explored, conference papers.</p>';
      else if (x === 'cost') h = '<h2>What will it cost in total?</h2><p class="sub">Fees, books, travel, exam fees. Optional. I\'ll work out what to set aside each month so money never blocks a level.</p><div class="gq-n"><input class="in" id="gqv" inputmode="decimal" value="' + esc(A.cost) + '" placeholder="e.g. 120000"><span>AED total</span></div><div class="gq-n" style="margin-top:8px"><input class="in" id="gqs" inputmode="decimal" value="' + esc(A.saved) + '" placeholder="e.g. 20000"><span>AED already set aside</span></div>';
      else if (x === 'res') { h = result(); cta = '✅ Use this for my goal' }
      m.innerHTML = '<div style="text-align:left">' + head + h + '<div class="gq-nav">' + (cur ? '<button class="btn ghost" id="gqb">‹ Back</button>' : '') + (nav ? '<button class="btn" id="gqn">' + cta + '</button>' : '') + '</div><div class="sub" id="gqm" style="text-align:center;color:#ff9b9b;min-height:16px;margin-top:6px"></div><div style="text-align:center"><a href="#" id="gqx" class="sub" style="color:#9FB2CF">' + (x === 'res' ? 'Not now' : 'Finish later') + '</a></div></div>';
      var q = function (s) { return m.querySelector(s) }, msg = function (t) { q('#gqm').textContent = t }; m.firstChild.scrollTop = 0;
      [].forEach.call(m.querySelectorAll('[data-ch]'), function (b) { b.onclick = function () { var v = b.getAttribute('data-ch'); if (v !== A.k) { A.k = v; A.lv = []; if (!(g.pm && g.pm.params && g.pm.params.length)) A.P = []; A.at = -1 } cur++; draw() } });
      [].forEach.call(m.querySelectorAll('[data-ps]'), function (sl) { sl.onchange = function () { var i = +sl.getAttribute('data-ps'), own = sl.value === 'own', nm = m.querySelector('[data-pn="' + i + '"]'); nm.style.display = own ? '' : 'none'; if (own) { nm.value = ''; nm.focus(); m.querySelector('[data-pi="' + i + '"]').textContent = '📌'; return } var z = PREL()[+sl.value]; m.querySelector('[data-pi="' + i + '"]').textContent = z[0]; m.querySelector('[data-pt="' + i + '"]').value = z[2]; m.querySelector('[data-pp="' + i + '"]').value = z[3] } });
      [].forEach.call(m.querySelectorAll('[data-at]'), function (b) { b.onclick = function () { A.at = +b.getAttribute('data-at'); cur++; draw() } });
      var cvIn = function (inp) { if (!inp) return; inp.onchange = function () { var f0 = inp.files && inp.files[0]; if (!f0 || !window.CVREAD) return; msg('Reading your CV…');
          CVREAD.read(f0).then(function (t) { var r = CVREAD.parse(t); if (!r.ok) throw new Error('empty'); A.edu = { q: r.q, fld: r.fld, exp: r.exp, title: r.title }; A.cvRead = 1; if (!lvEdited) A.lv = base(); if (x === 'cv') cur++; draw() })
            .catch(function () { msg('I couldn\'t read that file (a scanned photo or an unusual PDF). Answer the questions instead, it takes a minute.'); if (x === 'cv') { cur++; draw() } }) } };
      cvIn(q('#lvcv')); cvIn(q('#lvcv2'));
      if (q('#lvq')) q('#lvq').onclick = function () { cur++; draw() };
      if (q('#lvskip')) q('#lvskip').onclick = function () { cur += 2; if (!lvEdited) A.lv = base(); draw() };
      if (q('#gqb')) q('#gqb').onclick = function () { cur--; draw() };
      q('#gqx').onclick = function (e) { e.preventDefault(); m.remove(); cb && cb(false) };
      if (q('#gqn')) q('#gqn').onclick = function () { var v = q('#gqv') ? q('#gqv').value.trim() : '';
        if (x === 'about') { A.edu = { q: +q('#lvqq').value, fld: q('#lvqf').value.trim().slice(0, 60), exp: +q('#lvqe').value.replace(/[^\d]/g, '') || 0, title: q('#lvqt').value.trim().slice(0, 60) }; D.prof.edu = A.edu; if (!lvEdited) A.lv = base(); if (A.edu.title && !D.prof.role) D.prof.role = A.edu.title }
        else         if (x === 'prog') A.prog = v.slice(0, 90);
        else if (x === 'by') { if (!/^\d{4}-\d{2}$/.test(v)) return msg('Pick a month.'); A.by = v }
        else if (x === 'lv') { lvEdited = true; var L2 = v.split('\n').map(function (s) { return s.trim() }).filter(Boolean).slice(0, 40); if (L2.length < 2) return msg('Put at least 2 levels, one per line.'); A.lv = L2; if (A.at >= L2.length) A.at = L2.length - 1 }
        else if (x === 'hw') { A.hw = num(v); var hp = A.P.filter(function (p) { return p[4] === 'hours' })[0]; if (hp && A.hw) { hp[2] = A.hw; hp[3] = 'w' } }
        else if (x === 'P') { A.P.forEach(function (p, i) { var sv = q('[data-ps="' + i + '"]').value; if (sv === 'own') { p[0] = p[0] && p[0] !== '•' ? p[0] : '📌'; p[1] = q('[data-pn="' + i + '"]').value.trim() || p[1]; p[4] = 'times' } else { var z = PREL()[+sv]; p[0] = z[0]; p[1] = z[1]; p[4] = z[4] } p[2] = num(q('[data-pt="' + i + '"]').value) || p[2]; p[3] = q('[data-pp="' + i + '"]').value }) }
        else if (x === 'cost') { A.cost = num(v); A.saved = num(q('#gqs').value); var fp = A.P.filter(function (p) { return p[4] === 'AED' })[0], mo = A.by ? Math.max(1, (+A.by.slice(0, 4) - new Date().getFullYear()) * 12 + (+A.by.slice(5, 7) - new Date().getMonth() - 1)) : 24; if (A.cost && fp) { fp[2] = Math.max(1, Math.round(Math.max(0, A.cost - A.saved) / mo / 50) * 50); fp[3] = 'm' } }
        else if (x === 'res') { apply(); m.remove(); if (window.FX && FX.win) FX.win('Your ladder is set 🪜', 'Next level and your 5 meters are on Home'); cb && cb(true); return }
        cur++; draw() };
    }
    function build() {
      var lv = A.lv.map(function (n, i) { var o = ((old.levels || [])[i] || {}); return { n: n, done: i <= A.at ? (o.n === n && o.done) || td() : null, by: o.n === n ? o.by : '' } });
      spread(lv, td(), A.by);
      return { kind: A.k, prog: A.prog, levels: lv, params: A.P.map(function (p) { return { ic: p[0], n: p[1], of: +p[2] || 1, per: p[3], u: p[4] || '' } }), log: old.log || [], hw: A.hw, cost: A.cost, saved: A.saved, fund: Math.max(+old.fund || 0, +A.saved || 0) };
    }
    function result() {
      var lv = build(), nx = lv.levels.filter(function (x) { return !x.done })[0], dn = lv.levels.length - lv.levels.filter(function (x) { return !x.done }).length;
      return '<div class="gq-k">Your ladder</div><h2 class="notranslate">' + esc(g.text) + '</h2>' + (A.prog ? '<p class="sub notranslate">' + esc(A.prog) + '</p>' : '') + '<p class="sub"><b>Level ' + dn + ' of ' + lv.levels.length + '</b>' + (nx ? ' · next: <b style="color:#ffd23f">' + esc(nx.n) + '</b> by ' + esc(nx.by) : '') + '</p>' +
        '<div style="max-height:260px;overflow:auto">' + lv.levels.map(function (x, i) { return '<div class="lv-l ' + (x.done ? 'ok' : x === nx ? 'nx' : '') + '"><span class="d">' + (x.done ? '✓' : i + 1) + '</span><span class="t">' + esc(x.n) + '<br><small>' + (x.done ? 'done' : 'by ' + esc(x.by)) + '</small></span></div>' }).join('') + '</div>' +
        '<div class="lbl" style="margin-top:10px">📏 Your 5 meters</div>' + lv.params.map(function (p) { return '<div class="sub" style="font-weight:700;margin:3px 0">' + esc(p.ic) + ' ' + esc(p.n) + ': <b style="color:#F3DC97">' + (p.u === 'AED' ? 'AED ' + f(p.of) : f(p.of) + ' ' + esc(p.u)) + '</b> ' + PER[p.per] + '</div>' }).join('');
    }
    function apply() { var lv = build(); if (A.edu) lv.edu = A.edu; g.lad = lv; if (g.pm) { lv.log = (lv.log || []).concat(g.pm.log || []); delete g.pm } delete g.lk; g.src = 'lvl'; g.amt = lv.levels.length; g.unit = 'levels'; g.got = lv.levels.filter(function (x) { return x.done }).length; if (A.by) g.by = A.by; if (g.type !== 'pro') g.type = 'pro'; if (k && k.save) k.save() }
    draw();
  }
  // goal card: the ladder with the next level and "✅ Done" to climb
  function html(D, g) {
    var L = g && g.lad; if (!L || !L.levels) return ''; css(); var nx = L.levels.filter(function (x) { return !x.done })[0], dn = L.levels.filter(function (x) { return x.done }).length;
    return '<div class="fp-box" style="margin-top:8px"><div class="fp-h">🪜 My levels <small>' + dn + ' of ' + L.levels.length + (L.prog ? ' · ' + esc(L.prog) : '') + '</small></div>' +
      L.levels.map(function (x, i) { var isN = x === nx; if (!x.done && !isN && i > L.levels.indexOf(nx) + 2) return ''; return '<div class="lv-l ' + (x.done ? 'ok' : isN ? 'nx' : '') + '"><span class="d">' + (x.done ? '✓' : i + 1) + '</span><span class="t">' + esc(x.n) + '<br><small>' + (x.done ? 'done ' + esc(x.done) : 'by ' + esc(x.by || '')) + '</small></span>' + (isN ? '<button class="btn sm" data-lvd="' + esc(g.id || 'main') + '" style="flex:none">✅ Done</button>' : '') + '</div>' }).join('') +
      (L.levels.length > dn + 3 ? '<div class="sub" style="font-size:12px;margin-top:4px">+ ' + (L.levels.length - dn - 3) + ' more levels to the top</div>' : '') +
      '<div class="sub" style="font-size:12.5px;margin-top:6px">📏 ' + L.params.map(function (p) { return esc(p.ic) + ' ' + (p.u === 'AED' ? 'AED ' + f(p.of) : f(p.of) + ' ' + esc(+p.of === 1 ? String(p.u).replace(/s$/, '') : p.u)) + ' ' + PER[p.per] }).join(' · ') + '</div>' +
      '<button class="btn ghost sm full" data-lve="' + esc(g.id || 'main') + '" style="margin-top:6px">✏️ Edit my levels and parameters</button></div>';
  }
  function bind(el, D, k, find) {
    [].forEach.call(el.querySelectorAll('[data-lvd]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var g = find(b.getAttribute('data-lvd')); if (!g || !g.lad) return; var nx = g.lad.levels.filter(function (x) { return !x.done })[0]; if (!nx) return; nx.done = td(); g.got = g.lad.levels.filter(function (x) { return x.done }).length; if (k.save) k.save(); if (window.FX && FX.win) FX.win('Level up! 🪜', nx.n); k.go('plan') } });
    [].forEach.call(el.querySelectorAll('[data-lve]'), function (b) { b.onclick = function (e) { e.stopPropagation(); var g = find(b.getAttribute('data-lve')); if (g) start(D, g, k, function () { k.go('plan') }) } });
  }
  // the 5 parameters as meters for Home: this period's total from the log
  // EOIs, deals, meetings, calls… logged in Lead to Deal, the EOIs & deals form or the daily log count on the goal's own tiles too
  function workCat(p) { if (!p || p.u === 'AED') return ''; var n = String(p.n || '') + ' ' + String(p.u || ''); return /\beoi|booking|reserv/i.test(n) ? 'eoi' : /\bdeal|clos|\bsale/i.test(n) ? 'deal' : /referr/i.test(n) ? 'ref' : /follow/i.test(n) ? 'fu' : /whats|message|\bsms|e-?mail/i.test(n) ? 'msg' : /meet|viewing|appointment/i.test(n) ? 'meet' : /\bcall/i.test(n) ? 'call' : '' }
  var WC = null;
  var WBUSY = 0;
  function work(D, from) { if (!window.MREP || !MREP.source) return null; var now = Date.now(); if (WC && WC.D === D && WC.from === from && now - WC.t < 300) return WC.S; if (WBUSY) return null; var S = null; WBUSY = 1; try { S = MREP.source(D, from) } catch (e) {} WBUSY = 0; WC = { D: D, from: from, t: now, S: S }; return S }   // no loop: the report's targets read the goal meters, which read the report (23 Dec 2026)
  // 📒 every goal step has its own line in the daily log: that line IS the count the goal meter shows, so logging in Journal or on the meter is the same thing (Sam, 29 Dec 2026)
  function rowKey(D, p) { var P = D.plan = D.plan || {}, cm = P.cm = P.cm || [], kc = workCat(p), re = (P.pro || 'realestate') === 'realestate';
    if (kc === 'deal' || kc === 'eoi') return '';
    if (p.cm && (p.cm === 'meet' || p.cm === 'raw' || p.cm === 'q' || cm.some(function (x) { return x.id === p.cm }))) { var c0 = cm.filter(function (x) { return x.id === p.cm })[0]; if (c0 && c0.off) delete c0.off; return p.cm }
    if (re && kc === 'call') return window.PLCALLKEY ? PLCALLKEY(D) : '';
    if (re && kc === 'meet') return 'meet';
    if (re && (kc === 'msg' || kc === 'fu' || kc === 'ref')) { var rx = kc === 'msg' ? /whats|message|sms|e-?mail/i : kc === 'fu' ? /follow/i : /referr/i, c1 = cm.filter(function (x) { return !x.off && rx.test(x.n || '') })[0]; if (c1) return c1.id }
    var nm = String(p.n || '').trim() + (p.u === 'AED' && !/aed/i.test(p.n || '') ? ' (AED)' : ''), lo = nm.toLowerCase(), c2 = cm.filter(function (x) { return String(x.n || '').trim().toLowerCase() === lo })[0];
    if (!c2 && nm) { c2 = { id: 'c_g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: nm }; cm.push(c2) } if (!c2) return ''; if (c2.off) delete c2.off; return c2.id }
  // 🎯 the goal the meter is showing right now (Sam, 29 Dec 2026: the daily log shows only that goal's lines; switch the goal to log another)
  var fgBusy = 0;
  function focusGoal(D) { if (fgBusy) return D.goal || null; fgBusy = 1; try { var R = window.DIAL && DIAL.calc ? DIAL.calc(D) : null, g = R && R.g, id = (g && g.id) || (R && R.gid) || (D.dial && D.dial.gid); if (!id || id === 'main') return D.goal || null; return (D.goals || []).filter(function (x) { return x.id === id })[0] || D.goal || null } catch (e) { return D.goal || null } finally { fgBusy = 0 } }
  function focus(D) { var g = focusGoal(D); if (!g) return null; var B = g.lad || g.pm; if (!B || !B.params) return null; link(D); var keys = []; B.params.forEach(function (p) { if (p && p.cm) keys.push(p.cm) }); return { name: String(g.text || g.name || 'my goal').slice(0, 60), keys: keys, deal: B.params.some(function (p) { return p && workCat(p) === 'deal' }) } }
  function link(D) { try {
      // only the main goal, plus another goal that has really been logged on, gets lines in the daily log; others stay out of it (Sam, 29 Dec 2026)
      var FG = focusGoal(D), G = (D.goal ? [D.goal] : []).concat((D.goals || []).filter(function (g) { var B = g && (g.lad || g.pm); return B && ((B.log || []).length || g === FG) && !g.done }));
      var keep = {}; G.forEach(function (g) { var B = g.lad || g.pm; (B.params || []).forEach(function (p) { if (p && p.cm) keep[p.cm] = 1 }) });
      (D.goals || []).forEach(function (g) { if (G.indexOf(g) >= 0) return; var B = g && (g.lad || g.pm); if (B && B.params) B.params.forEach(function (p) { if (p && p.cm && /^c_g/.test(p.cm) && !keep[p.cm]) delete p.cm }) });
      var P0 = D.plan = D.plan || {}, LG0 = P0.log || {}; P0.cm = (P0.cm || []).filter(function (c) { if (!/^c_g/.test(c.id) || keep[c.id]) return true; var used = Object.keys(LG0).some(function (d) { return +((LG0[d] || {})[c.id]) > 0 }); return used });   // tidy lines made for goals that aren't being worked on
      G.forEach(function (g) { var B = g && (g.lad || g.pm); if (!B || !B.params || g.done) return; B.params.forEach(function (p, i) { if (!p) return; var k = rowKey(D, p); if (!k) return; p.cm = k;
      if (!p.mig29) { p.mig29 = 1; var P = D.plan = D.plan || {}, LG = P.log = P.log || {}, by = {}; (B.log || []).forEach(function (l) { if (l.i === i) by[l.d] = (by[l.d] || 0) + (+l.n || 0) }); Object.keys(by).forEach(function (d) { var L = LG[d] = LG[d] || {}; if ((+L[k] || 0) < by[d]) L[k] = by[d] }) } }) }) } catch (e) {} }   // one time: what was logged only on the goal is copied into its daily line
  function meters(D) {
    link(D);
    var out = [], G = (D.goals || []).concat(D.goal ? [Object.assign({ id: 'main' }, D.goal)] : []).filter(function (g) { var B = g && (g.lad || g.pm); return B && B.params && B.params.length && !g.done });   // goals in levels, and any goal with 5 parameters (Sam, 14 Dec 2026)
    var now = new Date(), ds = td(), wk = new Date(now); wk.setDate(now.getDate() - ((now.getDay() + 6) % 7)); var ws = wk.getFullYear() + '-' + ('0' + (wk.getMonth() + 1)).slice(-2) + '-' + ('0' + wk.getDate()).slice(-2), ms = ds.slice(0, 7);
    G.forEach(function (g) { var src = g.id === 'main' ? D.goal : g, B = src.lad || src.pm; B.params.forEach(function (p, i) { var from = p.per === 'd' ? ds : p.per === 'w' ? ws : ms + '-01', v = (B.log || []).filter(function (l) { return l.i === i && l.d >= from }).reduce(function (t, l) { return t + (+l.n || 0) }, 0);
      var kc = workCat(p), kcv = 0; if (kc === 'deal' || kc === 'eoi') {} if (kc) { var W = work(D, ws < ms + '-01' ? ws : ms + '-01'); if (W) v = Object.keys(W.days).filter(function (d) { return d >= from }).reduce(function (t, d) { return t + (+W.days[d][kc] || 0) }, 0); kcv = v }   // one count for the day's work, wherever it was logged (Sam, 20 Dec 2026)   // the same work recorded anywhere else counts too (Sam, 20 Dec 2026)
      if (p.cm) { var LG = (D.plan || {}).log || {}, dv = Object.keys(LG).filter(function (d) { return d >= from && d <= ds }).reduce(function (t, d) { var x = +LG[d][p.cm] || 0, dr = (D.plan.draft && D.plan.draft.date === d) ? +D.plan.draft[p.cm] || 0 : 0; return t + Math.max(x, dr) }, 0); v = kc && (D.plan.pro || 'realestate') === 'realestate' ? Math.max(dv, kcv) : dv }   // the daily log line is the count (Sam, 29 Dec 2026)
      if (String(p.u || '') !== 'AED' && /\bdeal|clos/i.test(String(p.n || '') + ' ' + String(p.u || ''))) v = (((D.plan || {}).deals) || []).filter(function (d2) { return d2.t === 'deal' && d2.date >= from && d2.date <= ds }).length;   // deals = the real deals in the Deals list (Sam, 22 Dec 2026)
      out.push({ k: p.per, ic: p.ic, v: v, of: +p.of || 1, col: ['#4DA3FF', '#3CE6D2', '#F3C448', '#B98CFF', '#7CF29C'][i % 5], lg: 'lv', nm: p.n, u: p.u, gid: g.id, pi: i, gt: src.text, pm: !src.lad }) }) });
    return out;
  }
  // money parameters (fees fund…) are real money: moved from one of the person's accounts into the goal's own fund account (Sam, 14 Dec 2026)
  function gacc(D, g, id, make) { D.port = D.port || {}; var A = D.port.assets = D.port.assets || [], a = A.filter(function (x) { return x.gfund === id })[0]; if (!a && make) { var t = String(g.text || 'My goal').replace(/\s+by\s+\w+\s+\d{4}.*$/i, '').slice(0, 34); a = { n: t + ' fund', cat: 'bank', v: 0, r: 0, gfund: id }; A.push(a) } return a }
  function banks(D) { return ((D.port || {}).assets || []).filter(function (a) { return a.cat === 'bank' && !a.gfund }) }
  function log(D, r, n) { var g = r.gid === 'main' ? D.goal : (D.goals || []).filter(function (x) { return x.id === r.gid })[0], B = g && (g.lad || g.pm); if (!B) return; var e = { d: td(), i: r.pi, n: n, h: new Date().getHours() < 13 ? 1 : 2 };   // which half of the day it was logged in (Sam, 16 Dec 2026)
    if (r.u === 'AED') { var fa = gacc(D, g, r.gid, 1), fn = r.from != null ? r.from : B.from, fr = fn ? banks(D).filter(function (a) { return a.n === fn })[0] : null; if (fr) { fr.v = Math.round(((+fr.v || 0) - n) * 100) / 100; e.f = fr.n; B.from = fr.n } fa.v = Math.round(((+fa.v || 0) + n) * 100) / 100; B.fund = (+B.fund || 0) + n }
    (B.log = B.log || []).push(e); if (B.log.length > 3000) B.log.splice(0, B.log.length - 3000);
    var p = (B.params || [])[r.pi], kc = workCat(p || { n: r.nm, u: r.u }); if (p) { link(D); } var re0 = ((D.plan || {}).pro || 'realestate') === 'realestate';
    if (kc && kc !== 'eoi' && kc !== 'deal' && re0 && (!p || !p.cm || /^(meet)$/.test(p.cm) || p.cm === (window.PLCALLKEY ? PLCALLKEY(D) : '') || (D.plan.cm || []).some(function (x) { return x.id === p.cm && (kc === 'msg' ? /whats|message|sms|e-?mail/i : kc === 'fu' ? /follow/i : kc === 'ref' ? /referr/i : /\bcall/i).test(x.n || '') }))) toDaily(D, kc, n);
    else if (p && p.cm && kc !== 'eoi' && kc !== 'deal') { var P3 = D.plan, d3 = td(), L3 = (P3.log = P3.log || {})[d3] = P3.log[d3] || {}; L3[p.cm] = Math.max(+L3[p.cm] || 0, P3.draft && P3.draft.date === d3 ? +P3.draft[p.cm] || 0 : 0) + n; if (P3.draft && P3.draft.date === d3) P3.draft[p.cm] = L3[p.cm] }
    else if (!kc && p && p.u !== 'AED' && !p.cm) { var P2 = D.plan = D.plan || {}, cm2 = P2.cm = P2.cm || [], id2 = p.cm || (p.cm = 'c_g' + Date.now().toString(36)), c2 = cm2.filter(function (x) { return x.id === id2 })[0]; if (!c2) cm2.push({ id: id2, n: p.n }); else if (c2.off) delete c2.off; var d2 = td(), L2 = (P2.log = P2.log || {})[d2] = P2.log[d2] || {}; L2[id2] = (+L2[id2] || 0) + n; if (P2.draft && P2.draft.date === d2) P2.draft[id2] = L2[id2] }   // 📒 the goal's own steps (e.g. Contracts signed) are in the daily log too (Sam, 26 Dec 2026)
    WC = null }
  // the daily log is the one place the day's work lives: calls, meetings, messages, follow-ups and referrals logged on a goal also land there
  function toDaily(D, kc, n) { var P = D.plan = D.plan || {}, d = td(), L = (P.log = P.log || {})[d] = (P.log || {})[d] || {}, key;
    if (kc === 'call') key = window.PLCALLKEY ? PLCALLKEY(D) : 'c_calls'; else if (kc === 'meet') key = 'meet';
    else { var cm = P.cm = P.cm || [], re = kc === 'msg' ? /whats|message|sms|e-?mail/i : kc === 'fu' ? /follow/i : /referr/i, c = cm.filter(function (x) { return !x.off && re.test(x.n || '') })[0]; if (!c) { c = { id: 'c_' + kc + Date.now().toString(36), n: kc === 'msg' ? 'Messages' : kc === 'fu' ? 'Follow-ups' : 'Referrals' }; cm.push(c) } key = c.id }
    L[key] = Math.max(+L[key] || 0, P.draft && P.draft.date === d ? +P.draft[key] || 0 : 0) + n; if (P.draft && P.draft.date === d) P.draft[key] = L[key]; try { var DP = { msg: 'wa', call: 'warm', meet: 'office', ref: 'client' }; if (window.SUBC && DP[kc] && n > 0) { var pt = {}; pt[DP[kc]] = n; SUBC.add(D, d, kc, pt) } } catch (e) {} }   // the split stays equal to the total (Sam, 28 Dec 2026)
  function isLevel(g) { return !!(g && (g.lad || guess(g.text) || (g.unit && g.unit !== 'AED' && /level|semester|stage|module|exam|course/i.test(g.unit)))) }
  window.LVL = { link: link, focus: focus, start: start, html: html, bind: bind, meters: meters, log: log, gacc: gacc, banks: banks, guess: guess, isLevel: isLevel, K: K };
})();
