/* FEST — festival and New Year greetings on Home, plus phone notifications (Sam, 17 Dec 2026).
   Every festival has several ways of wishing; one is picked each time Home opens. Around New Year the card
   (and two notifications) push everyone to set a New Year resolution, which opens "Set a goal".
   Moon-based dates (Ramadan, Eids) are the expected dates published for 2027 and may move by a day. */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var pad = function (n) { return ('0' + n).slice(-2) };
  var td = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var nm = function () { return (window.PLFIRST && PLFIRST()) || '' };
  // y: year-specific (moon calendar); md: every year (MM-DD). from/to are inclusive.
  var F = [
    { id: 'xmas', md: ['12-24', '12-26'], ic: '🎄', title: 'Merry Christmas', bg: 'linear-gradient(135deg,#7a1020,#0f5132)', L: [
      'Merry Christmas, {n}! Wishing you a warm day with the people you love.',
      'Merry Christmas, {n}! 🎁 The best gift you can give yourself this year: a clear plan for the next one.',
      'Season\'s greetings, {n}! Rest, recharge, and come back ready for a big year.',
      'Merry Christmas! 🎄 Every small step you logged this year counts. Enjoy the day, {n}.'] },
    { id: 'nye', md: ['12-27', '12-31'], ic: '🎯', title: 'Your new year starts soon', res: 1, bg: 'linear-gradient(135deg,#1b2a4a,#8a6a12)', L: [
      '{n}, the new year is almost here. What is the one thing you want to finally get done? Set it as your New Year resolution now.',
      'Don\'t wait for January 1st, {n}. People who write their resolution down are far more likely to keep it. Write yours tonight.',
      'A new year, a clean page. {n}, set your New Year resolution and let Wealth Path Planner break it into daily steps.',
      'Before the fireworks: pick one goal for next year, {n}. Just one. We\'ll help you hit it, month by month.'] },
    { id: 'ny', md: ['01-01', '01-03'], ic: '🎆', title: 'Happy New Year', res: 1, bg: 'linear-gradient(135deg,#2a1b4a,#b8860b)', L: [
      'Happy New Year, {n}! 🎆 Make this the year your plan becomes real. Set your New Year resolution now.',
      'Happy New Year! New year, new numbers. {n}, what\'s your one big goal for this year?',
      'Wishing you a healthy, wealthy year ahead, {n}! Start it right: set your resolution and your first 3 steps.',
      'Happy New Year, {n}! 🥂 The people who win the year decide on day one. Decide yours now.'] },
    { id: 'res', md: ['01-04', '01-10'], ic: '🎯', title: 'Your New Year resolution', res: 1, onlyNoGoal: 1, bg: 'linear-gradient(135deg,#1b2a4a,#0f5132)', L: [
      '{n}, it\'s not too late. Most resolutions fail because they\'re never written down. Write yours now and give it daily steps.',
      'The year is still fresh, {n}. Set your resolution today, and we\'ll turn it into a daily plan.'] },
    { id: 'ramadan', y: { 2027: ['2027-02-08', '2027-02-10'], 2028: ['2028-01-28', '2028-01-30'] }, ic: '🌙', title: 'Ramadan Kareem', bg: 'linear-gradient(135deg,#0b3a2e,#1b2a4a)', L: [
      'Ramadan Kareem, {n}! Wishing you a blessed and peaceful month.',
      'Ramadan Kareem! 🌙 A month for reflection, patience and giving. May it bring you peace, {n}.',
      'Ramadan Mubarak, {n}! A great month to plan calmly and give generously.'] },
    { id: 'fitr', y: { 2027: ['2027-03-09', '2027-03-11'], 2028: ['2028-02-26', '2028-02-28'] }, ic: '🌙', title: 'Eid Mubarak', bg: 'linear-gradient(135deg,#0b3a2e,#b8860b)', L: [
      'Eid Mubarak, {n}! Wishing you and your family joy, peace and plenty.',
      'Eid Mubarak! 🌙 May this Eid bring happiness to your home and success to your plans, {n}.',
      'Eid Al Fitr Mubarak, {n}! Enjoy the celebrations with your loved ones.'] },
    { id: 'adha', y: { 2027: ['2027-05-15', '2027-05-18'], 2028: ['2028-05-04', '2028-05-06'] }, ic: '🕌', title: 'Eid Al Adha Mubarak', bg: 'linear-gradient(135deg,#0b3a2e,#b8860b)', L: [
      'Eid Al Adha Mubarak, {n}! Wishing you blessings, peace and togetherness.',
      'Eid Mubarak, {n}! 🕌 May your sacrifices be rewarded and your home be full of joy.'] },
    { id: 'cny', y: { 2027: ['2027-02-06', '2027-02-07'], 2028: ['2028-01-26', '2028-01-27'] }, ic: '🧧', title: 'Happy Lunar New Year', bg: 'linear-gradient(135deg,#8a1010,#b8860b)', L: [
      'Happy Lunar New Year, {n}! 🧧 Wishing you luck, health and prosperity.',
      'Gong Xi Fa Cai, {n}! May the new year bring wealth to your plans.'] },
    { id: 'dashain', y: { 2027: ['2027-10-08', '2027-10-10'], 2026: ['2026-10-20', '2026-10-22'] }, ic: '🪁', title: 'Happy Dashain', bg: 'linear-gradient(135deg,#8a1010,#0f5132)', L: [
      'Happy Dashain, {n}! 🪁 May the tika and jamara bring you blessings, success and prosperity.',
      'Bijaya Dashami ko hardik shubhakamana, {n}! Wishing you and your family a joyful Dashain.'] },
    { id: 'diwali', y: { 2027: ['2027-10-29', '2027-10-31'], 2026: ['2026-11-08', '2026-11-10'] }, ic: '🪔', title: 'Happy Diwali & Tihar', bg: 'linear-gradient(135deg,#5a2a0a,#b8860b)', L: [
      'Happy Diwali and Tihar, {n}! 🪔 May the lights bring wealth and happiness to your home.',
      'Shubh Deepawali, {n}! Wishing you light, prosperity and a lucky year ahead.'] },
    { id: 'uae', md: ['12-02', '12-03'], ic: '🇦🇪', title: 'Happy Eid Al Etihad', bg: 'linear-gradient(135deg,#0f5132,#7a1020)', L: [
      'Happy Eid Al Etihad, {n}! 🇦🇪 Celebrating the UAE and everyone who builds their future here.',
      'Happy UAE National Day, {n}! Proud to grow with this country.'] }
  ];
  // 💌 ready greetings members copy and send to their own contacts (Sam, 17 Dec 2026)
  var SEND = {
    xmas: ['Merry Christmas! 🎄 Wishing you and your family a warm, joyful Christmas and a wonderful year ahead. {me}',
      'Merry Christmas and Happy New Year! Thank you for being part of my year. Wishing you health, happiness and success in the new year. Warm regards, {me}',
      'Season\'s greetings! ✨ Wishing you a peaceful holiday and a happy, healthy new year. Best wishes, {me}'],
    nye: ['Happy New Year in advance! 🎆 Thank you for your support this year. Wishing you a healthy and successful year ahead. {me}',
      'As this year ends, thank you for being part of it. Wishing you and your family a bright new year! {me}'],
    ny: ['Happy New Year! 🎆 Wishing you health, happiness and success in every plan this year. {me}',
      'Happy New Year to you and your family! May this year bring you peace, growth and lots of good news. Warm wishes, {me}',
      'New year, new chapter! 🥂 Thank you for your support. Wishing you a fantastic year ahead. {me}'],
    ramadan: ['Ramadan Kareem! 🌙 Wishing you and your family a blessed and peaceful month. {me}',
      'Ramadan Mubarak! May this holy month bring you peace, health and happiness. Warm regards, {me}'],
    fitr: ['Eid Mubarak! 🌙 Wishing you and your family joy, peace and blessings. {me}',
      'Eid Al Fitr Mubarak! May this Eid bring happiness to your home and success in everything you do. Warm wishes, {me}'],
    adha: ['Eid Al Adha Mubarak! 🕌 Wishing you and your loved ones peace, joy and blessings. {me}',
      'Eid Mubarak! May your home be full of happiness and your prayers be answered. Warm regards, {me}'],
    cny: ['Happy Lunar New Year! 🧧 Wishing you luck, health and prosperity in the year ahead. {me}',
      'Gong Xi Fa Cai! May the new year bring you wealth, happiness and good fortune. {me}'],
    dashain: ['Happy Dashain! 🪁 Wishing you and your family blessings, success and prosperity. {me}',
      'Bijaya Dashami ko hardik shubhakamana! 🙏 May this Dashain bring happiness and good health to your family. {me}'],
    diwali: ['Happy Diwali! 🪔 May the festival of lights bring wealth, health and happiness to your home. {me}',
      'Happy Tihar and Diwali! Wishing you and your family a bright and prosperous year ahead. {me}'],
    uae: ['Happy Eid Al Etihad! 🇦🇪 Wishing you a proud and joyful UAE National Day. {me}',
      'Happy UAE National Day! Celebrating this amazing country and everyone who calls it home. {me}']
  };
  function msgs(f) { var n = nm(); return (SEND[f.id] || []).map(function (t) { return t.replace(/\s*\{me\}\s*$/, n ? '\n' + n : '').replace(/\{me\}/g, n) }) }
  function range(f, y) { if (f.md) return [y + '-' + f.md[0], y + '-' + f.md[1]]; return f.y && f.y[y] }
  function today(D, d) { var t = td(d), y = +t.slice(0, 4), hit = null; F.forEach(function (f) { var r = range(f, y); if (!hit && r && t >= r[0] && t <= r[1]) hit = f }); if (hit && hit.onlyNoGoal && newGoal(D)) return null; return hit }
  // a goal set since Christmas counts as this year's resolution
  function newGoal(D) { var y = new Date().getFullYear(), since = (new Date().getMonth() === 0 ? y - 1 : y) + '-12-24', G = [].concat(D.goal ? [D.goal] : [], D.goals || []); return G.some(function (g) { return String(g.created || g.at || g.d || '').slice(0, 10) >= since }) }
  function line(f) { var L = f.L, s = L[(+td().slice(8, 10) || 0) % L.length], n = nm(); return s.replace(/,? ?\{n\}/g, function (m) { return n ? m.replace('{n}', n) : '' }).replace(/^\s*,\s*/, '').replace(/\s+([!.,?])/g, '$1') }
  function home(D, k) {
    [].forEach.call(document.querySelectorAll('#festc'), function (o) { o.__gone = 1; o.remove() }); var f = today(D); if (!f) return;   // only one card: an older one is never put back (Sam, 24 Dec 2026)
    var dk = 'pl_fest_x2_' + td();   // new key 24 Dec 2026: a card closed while it showed twice comes back once
    try { if (localStorage.getItem(dk)) return } catch (e) {}
    var c = k.card('<div style="position:relative;margin:-4px;padding:16px 16px 14px;border-radius:16px;background:' + f.bg + ';color:#fff;overflow:hidden">' +
      '<button type="button" id="festx" aria-label="Hide for today" style="position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);color:#fff;font:800 15px system-ui;cursor:pointer">✕</button>' +
      '<div style="font-size:40px;line-height:1">' + f.ic + '</div><div style="font:800 21px/1.2 Montserrat,system-ui;margin:8px 40px 6px 0;color:#FFE08A">' + esc(f.title) + (nm() ? ', ' + esc(nm()) : '') + '!</div>' +
      '<p style="margin:0;font-size:15px;line-height:1.45;color:#fff">' + esc(line(f)) + '</p>' +
      (f.res ? '<button type="button" class="btn full" id="festgo" style="margin-top:12px">🎯 Set my New Year resolution</button>' : '') + '</div>' +
      (msgs(f).length ? '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:800;padding:8px 2px">💌 Wish your family, friends &amp; clients: ' + msgs(f).length + ' ready messages</summary><p class="sub" style="font-size:12.5px;margin:4px 0 8px">Copy one, or open WhatsApp and pick who to send it to.</p>' +
        msgs(f).map(function (t, i) { return '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><span class="tx" style="white-space:pre-wrap;font-size:14px">' + esc(t) + '</span><div class="row" style="gap:6px"><button type="button" class="btn ghost sm" data-fcp="' + i + '" style="flex:1">📋 Copy</button><a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(t) + '" style="flex:1;text-align:center">WhatsApp</a></div></div>' }).join('') + '</details>' : ''));
    c.id = 'festc'; var br = document.getElementById('brief'), app = document.getElementById('app'), first = app && app.querySelector('.card:not(#festc)');   // right under the "Good morning" banner
    var put = function () { if (c.__gone) return; if (window.PLTAB && window.PLTAB !== 'home') { c.__gone = 1; c.remove(); return }   // the wish card lives on Home only (Sam, 24 Dec 2026)
      [].forEach.call(document.querySelectorAll('#festc'), function (o) { if (o !== c) { o.__gone = 1; o.remove() } }); if ((window.innerWidth >= 1000 || document.documentElement.clientWidth >= 1000) && (app = document.getElementById('app'))) { if (app.firstChild !== c) app.insertBefore(c, app.firstChild); c.style.margin = '0 0 12px'; c.style.maxWidth = 'none'; c.style.gridColumn = '1 / -1'; return }   // wide screens: the card sits on top of the right column, the wheel stays up on the left (Sam, 24 Dec 2026)
      var ph = document.querySelector('.ds-ph'), hero = ph && [].filter.call(ph.children, function (e) { return /Good (morning|afternoon|evening)|Wealth Path Planner/.test(e.innerText || '') })[0];
      var mm = document.getElementById('mymeter'), an = mm && mm.parentNode === (ph && ph.parentNode) ? mm : ph;   // under the New Year Resolution meter: both wanted the spot right under the greeting and kept swapping places, so Home flickered (Sam, 27 Dec 2026)
      if (ph) { if (an.nextSibling !== c) an.parentNode.insertBefore(c, an.nextSibling); c.style.margin = '12px auto'; c.style.maxWidth = (ph.getBoundingClientRect().width || 9999) + 'px' } else if (first && first.parentNode && c.parentNode !== first.parentNode) first.parentNode.insertBefore(c, first) };
    c.style.display = 'none'; var put0 = put; put = function () { put0(); if (!c.__gone && document.querySelector('.ds-ph')) c.style.display = '' };   // hidden until it reaches its place under the meter, so it never shows somewhere else first and jumps (Sam, 27 Dec 2026)
    window.__festPut = put;   // the Planner calls this right after it puts the Resolution meter in, before the screen is painted
    setTimeout(put, 0); setTimeout(put, 300); setTimeout(put, 1200);
    c.querySelector('#festx').onclick = function () { try { localStorage.setItem(dk, '1') } catch (e) {} c.__gone = 1; c.remove() };
    var M2 = msgs(f); [].forEach.call(c.querySelectorAll('[data-fcp]'), function (b) { b.onclick = function () { var t = M2[+b.getAttribute('data-fcp')], ok = function () { b.textContent = '✅ Copied'; setTimeout(function () { b.textContent = '📋 Copy' }, 1600) };
      try { navigator.clipboard.writeText(t).then(ok, function () { fb(t); ok() }) } catch (e) { fb(t); ok() } } });
    function fb(t) { var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy') } catch (e) {} ta.remove() }
    if (location.hash === '#fest-send') { var dt = c.querySelector('details'); if (dt) { dt.open = true; setTimeout(function () { dt.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, 500) } }
    var g = c.querySelector('#festgo'); if (g) g.onclick = function () { window.__navTop = 1; k.go('year') };   // opens My New Year Resolution (Sam, 27 Dec 2026)
  }
  // 🔔 phone notifications: a greeting on each festival's first day at 09:30, and New Year resolution nudges on 31 Dec 18:00, 1 Jan 11:00 and 5 Jan 19:00
  function pushList(D) {
    var out = [], now = Date.now(), n = nm(), y = new Date().getFullYear(), hiN = n ? ', ' + n : '';
    var add = function (id, ds, tm, title, body) { var at = new Date(ds + 'T' + tm + ':00').getTime(); if (at > now + 60000 && at < now + 3 * 864e5) out.push({ id: 'fest_' + id + '_' + ds, at: at, title: title, body: body, tab: 'home' }) };
    [y, y + 1].forEach(function (yy) { F.forEach(function (f) { var r = range(f, yy); if (!r || f.onlyNoGoal) return; add(f.id, r[0], '09:30', f.ic + ' ' + f.title + hiN + '!', line(f));
      var day = f.id === 'xmas' ? yy + '-12-25' : f.id === 'nye' ? yy + '-12-31' : r[0];   // 💌 remind them to wish their people, messages ready to copy
      if (SEND[f.id]) add(f.id + '_send', day, '11:30', '💌 Send your ' + f.title.replace(/^Merry /, '').replace(/^Your new year starts soon$/, 'New Year') + ' wishes', 'Wish your family, friends and clients. Ready messages inside: copy one or send it on WhatsApp in a tap.') }) });
    if (!newGoal(D)) { var ny = new Date().getMonth() === 0 ? y : y + 1;   // the coming (or current) January
      add('res1', (ny - 1) + '-12-31', '18:00', '🎯 One goal for ' + ny + '?', 'Before the fireworks' + hiN + ': set your New Year resolution. Tap to set it in 1 minute.');
      add('res2', ny + '-01-01', '11:00', '🎯 Your first goal of ' + ny, 'Start the year right' + hiN + ': set your New Year resolution and your first 3 steps.');
      add('res3', ny + '-01-05', '19:00', '🎯 Your New Year resolution', 'It\'s not too late' + hiN + '. Write it down today and we\'ll turn it into daily steps.') }
    return out;
  }
  window.FEST = { home: home, pushList: pushList, today: today };
})();
