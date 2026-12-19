// 📘 Goal-setting guide, made for phones (Sam, 19 Dec 2026): big words, one idea per card, real screens full width.
// The page images of the PDF stay one tap away for computers ("Print version").
(function () {
  var IMG = function (n, cap) { return '<figure class="gdf"><img src="/planner/guide/s-' + (n < 10 ? '0' : '') + n + '.jpg" alt="' + cap + '" loading="lazy"><figcaption>' + cap + '</figcaption></figure>' };
  var STEP = function (n, t, b) { return '<div class="gds"><b class="gdn">' + n + '</b><div><h4>' + t + '</h4><p>' + b + '</p></div></div>' };
  var TIP = function (ic, t, b) { return '<div class="gdt"><b>' + ic + ' ' + t + '</b><p>' + b + '</p></div>' };
  var SEC = function (kick, h, body) { return '<section class="gdc"><div class="gdk">' + kick + '</div><h3>' + h + '</h3>' + body + '</section>' };
  var FLOW = function (L) { return '<div class="gdflow">' + L.map(function (x) { return '<div class="gdfi"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>' }).join('<div class="gdar">▼</div>') + '</div>' };
  function html() {
    return '<section class="gdc gdhero"><div class="gdk">Goal-setting guide</div><h2>Set your goal.<br><em>Reach it.</em></h2><p>Follow this once, and every goal you set is clear, counted in small daily steps, funded from the right accounts, and remembered when you reach it.</p>' +
      '<div class="gdchips"><span>💰 Money goals<small>Save, earn, buy, pay off a debt</small></span><span>🪜 Career &amp; study goals<small>Degree, doctorate, promotion, licence</small></span></div></section>' +
      SEC('The big picture', 'Every goal goes through 5 stages', FLOW([['1 · Write it', 'What, how much, by when'], ['2 · Measure it', 'Money (AED) or levels, plus 5 numbers'], ['3 · Fund it or ladder it', '💰 its own account · 🪜 levels with dates'], ['4 · Do it daily', 'Meters, 3 check-ins a day, a 1-minute Sunday review'], ['5 · Achieve & own it', '🏆 Achieved, and kept in what you own']]) +
        TIP('🎯', 'One at a time', 'Set as many goals as you like. Home shows your priority goal most days; the others take turns. Put them in order with ▲ ▼ on each goal.')) +
      SEC('Stage 1 · Write it', 'Three questions, that\'s it',
        STEP(1, 'Open Goals › ➕ Set a goal', 'Pick <b>Personal</b> or <b>Professional</b>. Tap a ⚡ quick start (commission year, deposit, debt-free, emergency fund, degree) or <b>Write my own goal</b>.') +
        STEP(2, 'What do you want?', 'Start typing: "save", "commission", "doctorate". A 💡 suggestion appears; tap it and the rest fills in. The grey example under the box fits your kind of goal.') +
        STEP(3, 'How much?', 'The amount in AED, or kilograms, books, sessions… Career goals need no number: they get levels.') +
        STEP(4, 'By when?', 'This month, 6 months, 1, 3, 5 or 10 years, or any month. The Planner counts the days and weeks left.') +
        IMG(3, 'A new goal: type it, pick the date') +
        TIP('✍️', 'Write the result, not the activity', '"Make more calls" is a step. "Close 24 deals in 2027" is a goal.')) +
      SEC('Stage 1 · The reality check', 'Is it doable? You see it straight away',
        '<p class="gdp">As you type the amount and date, a box shows what the goal needs a month and what you really have free after costs and the goals above it.</p>' +
        '<div class="gdrc"><span class="ok">✅ Doable</span><span class="tg">⚠️ Tight</span><span class="rd">🔴 Not at this pace</span></div>' +
        '<p class="gdp">When it\'s red, tap <b>📅 a later date</b> or <b>🎯 a smaller amount</b>. One tap and it fits.</p>') +
      SEC('Stage 2 · Measure it', 'Your 5 numbers',
        '<p class="gdp">Every goal gets 5 parameters: the numbers that move it, each with a target per day, week or month. They become the 5 tiles of your goal meter.</p>' +
        STEP(5, 'They fill in for you', 'A broker: calls, messages, meetings, deals, commission. A health goal: workouts, steps, meals, sleep, water. A doctorate: study hours, papers, words, supervisor meetings, fees fund.') +
        STEP(6, 'Make them yours', 'Open <b>⚙️ Fine-tune</b>. Tap <b>↺ Suggest them for my goal</b> for another set, or <b>✍️ Add my own parameter</b>.') +
        IMG(19, 'Your 5 parameters, each with its target') +
        TIP('🪜', 'A first stage', 'Part of the same number, not extra: e.g. AED 600,000 for a handover first, inside AED 700,000. The meter fills to stage 1, then to the whole goal.')) +
      SEC('Stage 3a · Money goals', 'Fund it from the right accounts',
        FLOW([['🎯 Save AED 100,000 by Dec 2030', 'the goal'], ['💰 Its own account', '"Children education fund" · sources add up to 100%'], ['AED 2,083 a month', '50% commission · 30% savings · 20% investments'], ['Money lands → pop-up', '"Put AED 1,050 to Children education?" Move it · skip'], ['🏆 Achieved', 'when the account reaches the target']]) +
        STEP(7, 'Name the goal\'s own account', 'It appears in Portfolio › What I own. Money set aside moves into it, so it isn\'t spent by mistake.') +
        STEP(8, 'Tick where the money comes from', '💼 Commission · 💵 Salary · 🐷 Savings · 📈 Investments, each with a share. Together 100%.') +
        IMG(5, 'How will this goal be funded?') + IMG(45, 'When commission lands, one tap moves the goal\'s share') +
        TIP('🔒', 'Safe', 'Money moves out of one of your accounts into the goal account. Your net worth stays the same; it is just kept apart for this goal.') +
        TIP('💧', 'Where my money goes', 'In My goals, goal 1 is filled first, then the next. Portfolio › Goals › "Fund my goals" shows every account at once.')) +
      SEC('Stage 3b · Career & study goals', 'Build your ladder',
        STEP(9, 'Tell the Planner where you stand', 'Upload your CV (read on your phone, never uploaded) or answer 4 quick questions.') +
        STEP(10, 'Your levels, in order', 'Edit them to match your university\'s or company\'s real steps. Tap the last level you have already reached.') +
        STEP(11, 'Climb', 'Tap ✅ Done as you reach each level. Progress shows as "level 3 of 16", with the next level and its date.') +
        IMG(65, 'Your levels, in order') + IMG(69, 'Your ladder, every level dated')) +
      SEC('Stage 4 · Do it daily', 'Small numbers, every day',
        STEP(12, '👉 Next step on Home', 'One line: what to do today, e.g. "1 more deal this month". Tap ✍️ Log it.') +
        STEP(13, '3 check-ins a day', 'At the times you choose. Log with ＋ and − using one thumb. Walk away and your own promise lines appear for 30 seconds.') +
        STEP(14, '🗓️ Sunday: my week in 1 minute', 'Your 5 numbers for the week, on track or behind, and next week\'s focus.') +
        IMG(7, 'The check-in: log your numbers') +
        TIP('💛', 'Promises', 'Write the promises you made to the people you love. They show up when you\'re about to skip.')) +
      SEC('Stage 5 · Achieve & own it', 'When you reach it',
        STEP(15, 'Tap 🏆 Achieved', 'It moves to the Achieved tab with the date.') +
        STEP(16, 'Tick what it got you', 'Your property, car, gold, shares… It stays in Portfolio marked 🏆 Earned, so you remember what it took.') +
        IMG(91, 'What did this goal get you?')) +
      SEC('On one page', 'Your checklist', '<ul class="gdcl">' + ['Goals › ➕ Set a goal › Personal or Professional', 'What, how much, by when, and check the reality box', 'Check your 5 numbers (⚙️ Fine-tune)', 'Money goal: its own account and its sources (100%)', 'Career goal: your CV, then your ladder', 'Put your goals in order with ▲ ▼', 'Log every day; move money when the pop-up asks', 'Sunday: my week in 1 minute', '🏆 Achieved, then tick what you own'].map(function (x) { return '<li>☐ ' + x + '</li>' }).join('') + '</ul>') +
      '<p class="gdend">Every big goal is just small numbers, done daily.</p>';
  }
  var CSS = '#gdview{position:fixed;inset:0;z-index:2147483000;background:#F7F2E6;display:flex;flex-direction:column;font-family:Montserrat,system-ui,sans-serif;color:#14213D}' +
    '#gdview .gdtop{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 10px) 14px 10px;background:#0E1F3D;color:#F3DC97;font:800 16px Montserrat,system-ui}' +
    '#gdview .gdtop span{flex:1}#gdview .gdtop button{border:1px solid #D4AF37;background:transparent;color:#F3DC97;border-radius:999px;padding:9px 16px;font:800 14px Montserrat,system-ui;cursor:pointer}#gdview .gdtop .gdx{background:#D4AF37;color:#0E1F3D}' +
    '#gdview .gdsc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 14px calc(env(safe-area-inset-bottom) + 28px)}#gdview .gdin{max-width:680px;margin:0 auto}' +
    '#gdview .gdc{background:#fff;border:1px solid #E6D9B5;border-radius:22px;padding:20px 18px;margin:0 0 16px;box-shadow:0 6px 18px rgba(14,31,61,.07)}' +
    '#gdview .gdhero{background:linear-gradient(160deg,#0E1F3D,#1B3463);color:#fff;border:0;text-align:center;padding:28px 20px}#gdview .gdhero h2{font:700 38px/1.1 "Playfair Display",Georgia,serif;margin:8px 0 12px;color:#fff}#gdview .gdhero em{color:#F3C448;font-style:normal}#gdview .gdhero p{font-size:17px;line-height:1.55;color:#E8EDF7;margin:0}' +
    '#gdview .gdchips{display:flex;flex-direction:column;gap:10px;margin-top:18px}#gdview .gdchips span{display:block;border:1px solid #D4AF37;border-radius:16px;padding:12px;font-weight:800;font-size:17px;color:#F3DC97}#gdview .gdchips small{display:block;font-weight:500;font-size:14px;color:#E8EDF7;margin-top:2px}' +
    '#gdview .gdk{font:800 12.5px Montserrat,system-ui;letter-spacing:.12em;text-transform:uppercase;color:#A8801E}#gdview .gdhero .gdk{color:#F3C448}' +
    '#gdview h3{font:700 27px/1.2 "Playfair Display",Georgia,serif;margin:6px 0 14px;color:#0E1F3D}#gdview .gdp,#gdview .gdc>p{font-size:17px;line-height:1.6;margin:0 0 12px}' +
    '#gdview .gds{display:flex;gap:14px;align-items:flex-start;margin:0 0 16px}#gdview .gdn{flex:none;width:38px;height:38px;border-radius:50%;background:#0E1F3D;color:#F3C448;display:flex;align-items:center;justify-content:center;font:900 17px Montserrat,system-ui}' +
    '#gdview .gds h4{margin:4px 0 4px;font:800 18.5px/1.3 Montserrat,system-ui;color:#0E1F3D}#gdview .gds p{margin:0;font-size:17px;line-height:1.55;color:#33415C}' +
    '#gdview .gdt{background:#FFF7E0;border-left:5px solid #D4AF37;border-radius:14px;padding:13px 15px;margin:14px 0 4px}#gdview .gdt b{font-size:17px;color:#0E1F3D}#gdview .gdt p{margin:4px 0 0;font-size:16.5px;line-height:1.55;color:#33415C}' +
    '#gdview .gdf{margin:14px auto;max-width:360px;text-align:center}#gdview .gdf img{width:100%;border-radius:22px;border:6px solid #0E1F3D;box-shadow:0 10px 26px rgba(14,31,61,.22);display:block}#gdview .gdf figcaption{font-size:15px;font-weight:700;color:#6B5A2E;margin-top:8px}' +
    '#gdview .gdflow{display:flex;flex-direction:column;align-items:stretch}#gdview .gdfi{background:#0E1F3D;color:#fff;border-radius:16px;padding:12px 14px;text-align:center}#gdview .gdfi b{display:block;font-size:17.5px;color:#F3C448}#gdview .gdfi span{display:block;font-size:15px;color:#DDE5F3;margin-top:3px;line-height:1.4}#gdview .gdar{text-align:center;color:#D4AF37;font-size:16px;line-height:1.6}' +
    '#gdview .gdrc{display:flex;flex-direction:column;gap:8px;margin:8px 0 12px}#gdview .gdrc span{border-radius:14px;padding:12px;font-weight:800;font-size:17px}#gdview .gdrc .ok{background:#DDF7F1;color:#0D7A6A}#gdview .gdrc .tg{background:#FFF0D6;color:#A35F00}#gdview .gdrc .rd{background:#FFE1E8;color:#B0244A}' +
    '#gdview .gdcl{list-style:none;padding:0;margin:0}#gdview .gdcl li{font-size:17px;line-height:1.5;padding:10px 0;border-bottom:1px solid #EFE6CC}#gdview .gdend{text-align:center;font:700 21px/1.4 "Playfair Display",Georgia,serif;color:#0E1F3D;margin:22px 8px 8px}' +
    '#gdview .gdpg img{display:block;width:100%;max-width:760px;margin:0 auto 10px;border-radius:8px;background:#fff}' +
    '@media(min-width:900px){#gdview .gdin{max-width:760px}#gdview .gdhero h2{font-size:48px}}';
  window.PLGUIDE = function () {
    if (document.getElementById('gdview')) return;
    if (!document.getElementById('gdcss')) { var st = document.createElement('style'); st.id = 'gdcss'; st.setAttribute('data-nolt', ''); st.textContent = CSS; document.head.appendChild(st) }
    var o = document.createElement('div'); o.id = 'gdview'; o.setAttribute('data-nolt', ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Goal-setting guide');
    o.innerHTML = '<div class="gdtop"><span>📘 Goal-setting guide</span><button type="button" class="gdpr">📄 Print version</button><button type="button" class="gdx" aria-label="Close">✕ Close</button></div><div class="gdsc"><div class="gdin">' + html() + '</div></div>';
    document.body.appendChild(o);
    var close = function () { if (o.parentNode) o.remove(); removeEventListener('popstate', pop) }, pop = function () { close() };
    try { history.pushState({ gd: 1 }, '') } catch (e) {} addEventListener('popstate', pop);
    o.querySelector('.gdx').onclick = function () { if (history.state && history.state.gd) history.back(); else close() };
    var pr = o.querySelector('.gdpr'), sc = o.querySelector('.gdin'), printOn = false;
    pr.onclick = function () { printOn = !printOn; pr.textContent = printOn ? '📱 Phone version' : '📄 Print version'; o.querySelector('.gdsc').scrollTop = 0;
      if (!printOn) { sc.innerHTML = html(); return }
      var h = '<div class="gdpg">'; for (var i = 1; i <= 13; i++) h += '<img src="/planner/guide/p-' + (i < 10 ? '0' : '') + i + '.jpg" alt="Guide page ' + i + '" loading="lazy">'; sc.innerHTML = h + '<p class="gdp" style="text-align:center"><a href="/planner/goals-guide.pdf" download style="color:#0E1F3D;font-weight:800">⬇ Download the PDF</a></p></div>' };
  };
})();
