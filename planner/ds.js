/* Wealth Path Planner design system, "Ivory Gold" (Sam, 13 Dec 2026): adds the page headers and the Home goal card
   that the approved references show. Styling lives in ds-ivory.css; this file only adds markup, always from real data. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var H = {
    money: ['', 'Money', 'Track · Control · Grow', '/planner/img/goals/cat_money.jpg'],
    port: ['', 'My Portfolio', 'All my assets in one place', '/planner/img/goals/cat_prop.jpg'],
    future: ['', 'My Financial Freedom', 'A clear timeline to freedom', '/planner/bg/palm.jpg'],
    plan: ['', 'My Goals', 'Every goal, broken into steps', '/planner/img/goals/cat_money.jpg'],
    cal: ['', 'My Calendar', 'Plans, payments and family dates', '/planner/bg/marina.jpg'],
    path: ['', 'My Wealth Path', 'Level up, one mission at a time', '/planner/bg/burjarab.jpg'],
    apps: ['', 'Apps', 'Everything that feeds your Ultimate Goal', '/planner/bg/skyline.jpg'],
    fam: ['', 'Life & Family', 'The reason behind every goal', '/planner/img/goals/cat_family.jpg'],
    astro: ['', 'Astrology', 'Good dates for big moves', '/planner/img/muhurat/griha.jpg'],
    studio: ['', 'Studio', 'Your voice, your second income', '/planner/img/goals/cat_work.jpg'],
    day: ['', 'My Routine', 'Small habits, big results', '/planner/img/goals/cat_life.jpg'],
    jr: ['', 'My Journal', 'A clear head makes better decisions', '/planner/img/goals/cat_learn.jpg'],
    health: ['', 'Health & Fitness', 'The energy to reach your goal', '/planner/img/goals/cat_health.jpg'],
    ren: ['', 'My Renewals', 'Never miss an expiry date', '/planner/img/goals/life_2.jpg'],
    kff: ['', 'Kids\' Future Fund', 'Plan their education · Know the gap · Put family assets to work', '/planner/img/goals/family_0.jpg'],
    learn: ['', 'Tutorial', 'Learn every feature, step by step', '/planner/img/goals/cat_learn.jpg']
  };
  function hello() { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
  function head(t) {
    var D = window.PLD || {}, S = {}; try { S = JSON.parse(localStorage.getItem('pl_s') || '{}') } catch (e) {}
    if (t === 'home') { var g = D.goal || {}, first = String(S.name || '').split(' ')[0];
      return ['Wealth Path Planner', hello() + (first ? ', ' + first : ''), g.text ? 'Next goal: ' + g.text + (g.year ? ' · ' + g.year : '') : 'Your goals, money and life in one plan', '/planner/bg/burj.jpg'] }
    return H[t];
  }
  function phHTML(h) { return (h[3] ? '<img src="' + h[3] + '" alt="" aria-hidden="true" loading="eager" decoding="sync" fetchpriority="high">' : '') + '<div>' + (h[0] ? '<small>' + esc(h[0]) + '</small>' : '') + '<h1>' + esc(h[1]) + '</h1>' + (h[2] ? '<p>' + esc(h[2]) + '</p>' : '') + '</div>' }
  function goalCard(D) {
    var S = (D.port && D.port.set) || {}, T = +S.target || 0, nw = 0;
    try { if (window.PORT && PORT.money) nw = PORT.money(D).nw } catch (e) {}
    var pc = T ? Math.max(0, Math.min(100, Math.round(nw / T * 100))) : 0;
    return '<div class="h2" style="margin:0;font-size:16px">My Ultimate Goal</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:6px;min-width:0"><div class="ds-big" style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis">AED ' + fmt(T ? T : nw) + '</div>' +
      (T ? '<div style="text-align:right;flex:none"><small class="ug-lbl" style="display:block;font-weight:700;font-size:12px">Progress</small><b style="font:800 26px Inter,sans-serif">' + pc + '%</b></div>' : '') + '</div>' +
      (T ? '<div class="ug-bar" style="height:8px;border-radius:99px;margin-top:10px;overflow:hidden"><i style="display:block;height:100%;width:' + pc + '%"></i></div><p class="sub" style="margin:8px 0 0;font-size:12.5px">Net worth today AED ' + fmt(nw) + '</p>' : '<p class="sub" style="margin:8px 0 0">Net worth today. Set your Ultimate Goal number in Future.</p>') +
      '';
  }
  function tilesHTML() { var t = [].slice.call(document.querySelectorAll('#gdial .gd-mb')).slice(0, 4).map(function (b, i0) {
      var sm = b.querySelector('small'), gs = sm && sm.querySelector('.gd-s'), l = (gs || sm || {}).textContent || '', v = (b.querySelector('strong') || {}).textContent || '';   // the short emoji label only, never the long words twice (Sam, 14 Dec 2026)
      l = l.trim(); if (l === '🏆' || /^🏆\s*Goal$/.test(l)) l = '🏆 Goal';
      return '<div data-dsi="' + i0 + '" style="cursor:pointer"><small>' + esc(l) + '</small><b>' + esc(v.trim()) + '</b></div>' }).join(''); return t ? '<div class="ds-tiles">' + t + '</div>' : '' }
  document.addEventListener('click', function (e) { var d = e.target && e.target.closest && e.target.closest('[data-dsi]'); if (!d) return; var b = document.querySelectorAll('#gdial .gd-mb')[+d.getAttribute('data-dsi')]; if (b) { e.preventDefault(); b.click() } });   // the copy of the goal tiles at the top opens the same box as the goal meter's own tile (Sam, 28 Dec 2026)
  var busy = 0, PHC = {};
  function apply() {
    if (busy) return; busy = 1;
    try {
      var t = window.PLTAB, app = document.getElementById('app'); if (!app || !t) return;
      // page header
      var h = head(t), old = document.querySelector('.ds-ph');
      if (old && (old.getAttribute('data-t') !== t || (innerWidth >= 1000 && t !== 'home') !== (old.parentNode === app))) { old.remove(); old = null }
      if (h && !old) {
        var hk = JSON.stringify(h), ph = PHC[t]; if (!ph || ph.__h !== hk) { ph = document.createElement('header'); ph.className = 'ds-ph'; ph.setAttribute('data-t', t); ph.innerHTML = phHTML(h); ph.__h = hk; PHC[t] = ph } ph.style.gridColumn = '';   // the same header (and its already-decoded picture) is reused, so the banner never blinks when you come back (Sam, 15 Dec 2026)
        var hero = document.querySelector('.wrap>.hero');
        var wrap = app.parentNode, at = (hero && getComputedStyle(hero).display !== 'none') ? hero : app;
        if (innerWidth >= 1000 && t !== 'home') { ph.style.gridColumn = '1/-1'; app.insertBefore(ph, app.firstChild) } else wrap.insertBefore(ph, at);
      }
      // keep the header clear of the bars fixed at the top (Money on a wide screen tucks its page under them)
      var cur = document.querySelector('.ds-ph'), gt = document.getElementById('gtick'), sc = document.scrollingElement || document.body;
      if (cur && gt && (document.body.scrollTop || 0) === 0 && (sc.scrollTop || 0) === 0) { var need = gt.getBoundingClientRect().bottom + 8 - cur.getBoundingClientRect().top + (parseFloat(cur.style.marginTop) || 0); cur.style.marginTop = need > 0 && t !== 'home' ? need + 'px' : '' }
      // Portfolio: only the headline numbers sit on the emerald card; the rest moves to a white card under it
      var em = document.querySelector('.ds-emerald:not([data-ds-split])');
      if (em) { em.setAttribute('data-ds-split', '1'); var kids = [].slice.call(em.children), keep = 0, rest = document.createElement('section'); rest.className = em.className.replace('ds-emerald', '').replace('nw-gold', '').trim(); rest.style.display = em.style.display;   // hidden with its card when another Portfolio view is open (Sam, 13 Dec 2026)
        var tile = em.querySelector('.pt-tile');
        kids.forEach(function (c, i) { if (c.classList.contains('h2') || c.classList.contains('pt-big') || (c.classList.contains('pt-chg') && !keep++)) return; if (c !== tile) rest.appendChild(c) });
        if (tile) em.appendChild(tile);
        if (rest.children.length) em.parentNode.insertBefore(rest, em.nextSibling) }
      // Home: the dark goal card, the four counters and the AI button
      if (t === 'home' && !app.querySelector('.ds-goal')) {
        var D = window.PLD; if (D) {
          var w = document.createElement('div'); w.className = 'ds-goalwrap'; w.style.gridColumn = '1/-1';
          w.innerHTML = '<section class="card ds-navy ds-goal nw-gold" data-nolt>' + goalCard(D) + '</section>' + tilesHTML() + (document.getElementById('bsai') ? '<button class="btn full ds-ai" type="button" style="margin-top:12px;min-height:50px;font-size:16px">✨ Let AI plan my next steps →</button>' : '');
          var first = app.querySelector(':scope>.card,:scope>section') ; app.insertBefore(w, first || null);
          var ai = w.querySelector('.ds-ai'); if (ai) ai.onclick = function () { if (window.PLAIPLAN) return PLAIPLAN(); var b = document.getElementById('bsai'); if (b) b.click() };
        }
      }
    } catch (e) { console.error(e) } finally { setTimeout(function () { busy = 0 }, 0) }
  }
  var q = 0; function sched() { clearTimeout(q); q = setTimeout(apply, 80) }
  window.DSAPPLY = function () { clearTimeout(q); try { apply() } catch (e) {} };   // the Planner calls this right after drawing a page, so the header is there before the first paint (no pop-in / jump, Sam 15 Dec 2026)
  // warm up every page's banner picture once, so even the first visit to a tab shows it straight away (Sam, 15 Dec 2026)
  var warm = []; function preload() { ['home', 'plan', 'money', 'port', 'future', 'path', 'cal', 'day', 'jr', 'learn', 'apps', 'health', 'fam'].forEach(function (t) { try { var h = head(t); if (h && h[3]) { var im = new Image(); im.src = h[3]; warm.push(im); if (im.decode) im.decode().catch(function () {}) } } catch (e) {} }) }
  function start() { var app = document.getElementById('app'); if (!app) return setTimeout(start, 300); new MutationObserver(sched).observe(app, { childList: true }); sched(); setInterval(apply, 1500); setTimeout(preload, 2500) }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
