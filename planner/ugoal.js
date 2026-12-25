/* UGOAL — the Ultimate Goal wheel (Sam, 12 Dec 2026): how each part of the Planner adds up to one goal, financial freedom and a comfortable retirement.
   The % are guide weights, rounded and based on published research; no study gives an exact split, and the app says so. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var P = [
    { k: 'money', ic: '💰', n: 'Money habits', p: 45, c: '#ffd23f', app: 'Money, Portfolio and Future', tab: 'money',
      why: 'Saving a steady share of income, investing it and clearing expensive debt is the engine of financial freedom. Everything else in the Planner protects or speeds up this engine.',
      fact: '', src: [] },
    { k: 'health', ic: '💪', n: 'Health & fitness', p: 20, c: '#3ce6d2', app: 'Health & Fitness', tab: 'health',
      why: 'Good health lets you keep earning, avoid big medical bills and work on your own terms for longer. The biggest lifetime cost of poor health is lost earnings.',
      fact: 'In a long-running study of American men, the median wealth of the healthy at 65 was 65% higher than that of the unhealthy.',
      src: [['De Nardi, Pashchenko & Porapakkarm, “The Lifetime Costs of Bad Health”', 'https://mpra.ub.uni-muenchen.de/112492/1/MPRA_paper_112492.pdf']] },
    { k: 'family', ic: '👨‍👩‍👧', n: 'Life & family', p: 15, c: '#ff8fb1', app: 'Life & Family', tab: 'fam',
      why: 'Strong relationships share costs and goals, and planned family dates, gifts and trips stop surprise spending from eating your savings.',
      fact: 'An Ohio State study of about 9,000 people found that married people nearly doubled their wealth, while divorce cut it by about 77%.',
      src: [['Ohio State University: Zagorsky, marriage and divorce and wealth (2006)', 'https://news.osu.edu/divorce-drops-a-persons-wealth-by-77-percent-study-finds/']] },
    { k: 'mind', ic: '🧠', n: 'Calm mind & habits', p: 10, c: '#a78bfa', app: 'Routine, Journal and Health (sleep, stress, mood)', tab: 'day',
      why: 'Money worries and stress take up mental bandwidth, which leads to poorer decisions. Sleep, routine and a calm mind keep your choices sharp.',
      fact: 'Worrying about money lowered thinking performance by about the same as 13 IQ points, or a night without sleep. Depression and anxiety cost about 12 billion working days a year worldwide.',
      src: [['Princeton University: Mani, Mullainathan, Shafir & Zhao, Science (2013)', 'https://www.princeton.edu/news/2013/08/29/poor-concentration-poverty-reduces-brainpower-needed-navigating-other-areas-life'], ['WHO and ILO: mental health at work (2022)', 'https://www.who.int/news/item/28-09-2022-who-and-ilo-call-for-new-measures-to-tackle-mental-health-issues-at-work']] },
    { k: 'studio', ic: '🎬', n: 'Your voice & side income', p: 5, c: '#ff9f43', app: 'Studio', tab: 'studio',
      why: 'Sharing what you know builds a name, opportunities and a second income stream, which shortens the road to freedom.',
      fact: '', src: [] },
    { k: 'astro', ic: '🪔', n: 'Planning big moves', p: 5, c: '#60a5fa', app: 'Astrology', tab: 'astro',
      why: 'Planning big decisions ahead (a purchase, a signing, a move) with a calm, set date avoids rushed and costly choices. The planning is the measurable part; the astrology is for those who believe in it.',
      fact: '', src: [] }];
  var BY = {}; P.forEach(function (x) { BY[x.k] = x; BY[x.tab] = x });
  // pie: wedges like slices of a cake; spins slowly until a slice is tapped, then that slice slides out
  function css() { if (document.getElementById('ugcss')) return; var st = document.createElement('style'); st.id = 'ugcss'; st.setAttribute('data-nolt', '');
    st.textContent = '@keyframes ugspin{to{transform:rotate(360deg)}}@keyframes ugback{to{transform:rotate(-360deg)}}.ugpie .ugrot{transform-origin:110px 110px;animation:ugspin 48s linear infinite}.ugpie .ugl{transform-box:fill-box;transform-origin:center;animation:ugback 48s linear infinite}.ugpie.stop .ugrot,.ugpie.stop .ugl{animation-play-state:paused}.ugpie .ugs{transition:transform .35s ease,opacity .3s;cursor:pointer}@media(prefers-reduced-motion:reduce){.ugpie .ugrot,.ugpie .ugl{animation:none}}';
    document.head.appendChild(st) }
  function wedge(cx, cy, r, a0, a1) { var p = function (a) { return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1) }; return 'M' + cx + ' ' + cy + ' L' + p(a0) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + p(a1) + ' Z' }
  function svg(hi, size, spin) {
    css(); size = size || 220; var a = -Math.PI / 2, g = '';
    P.forEach(function (x) { var a1 = a + x.p / 100 * Math.PI * 2, m = (a + a1) / 2, on = !hi || hi === x.k, dx = hi === x.k ? 12 * Math.cos(m) : 0, dy = hi === x.k ? 12 * Math.sin(m) : 0, lr = x.p >= 10 ? 58 : 70;
      g += '<g class="ugs" data-ug="' + x.k + '" style="transform:translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px);opacity:' + (on ? 1 : 0.28) + '"><path d="' + wedge(110, 110, 92, a, a1) + '" fill="' + x.c + '" stroke="#0B1F3A" stroke-width="2"><title>' + esc(x.n + ' ' + x.p + '%') + '</title></path>' +
        '<g class="ugl"><text x="' + (110 + lr * Math.cos(m)).toFixed(1) + '" y="' + (106 + lr * Math.sin(m)).toFixed(1) + '" text-anchor="middle" font-size="' + (x.p >= 10 ? 17 : 13) + '" pointer-events="none">' + x.ic + '</text><text x="' + (110 + lr * Math.cos(m)).toFixed(1) + '" y="' + (122 + lr * Math.sin(m)).toFixed(1) + '" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="' + (x.p >= 10 ? 12 : 10) + '" fill="#0B1F3A" pointer-events="none">' + x.p + '%</text></g></g>';
      a = a1 });
    return '<svg class="ugpie' + (spin && !hi ? '' : ' stop') + '" viewBox="-6 -6 232 232" width="' + size + '" height="' + size + '" role="img" aria-label="Ultimate Goal pie: ' + esc(P.map(function (x) { return x.n + ' ' + x.p + '%' }).join(', ')) + '" data-nolt><g class="ugrot">' + g + '</g></svg>';
  }
  function detail(x) { return '<div style="margin-top:6px"><b style="font-size:15px">' + x.ic + ' ' + esc(x.n) + ' · ' + x.p + '%</b><div class="sub" style="font-size:13px;margin:2px 0 4px">Powered by: ' + esc(x.app) + '</div><p style="margin:4px 0;font-size:14px">' + esc(x.why) + '</p>' + (x.fact ? '<p style="margin:6px 0;font-size:13.5px">🔬 ' + esc(x.fact) + '</p>' : '') +
    (x.src.length ? '<div style="font-size:11.5px;line-height:1.45;color:#9FB2CF">Source: ' + x.src.map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener" style="color:inherit">' + esc(s[0]) + '</a>' }).join(' · ') + '</div>' : '') + '</div>' }
  var NOTE = '<div style="font-size:11.5px;line-height:1.45;color:#9FB2CF;margin:10px 0 0">Guide weights, rounded, based on the research shown. They are not a measured formula, and your own mix may differ. Not financial or medical advice.</div>';
  // ---------- side panels (Sam, 12 Dec 2026): "Today in your apps" (left) and "This week's focus" (right); wide screens only, a tap-to-open line on phones ----------
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n }, ldd = function (d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) };
  var dAgo = function (i) { var d = new Date(); d.setDate(d.getDate() - i); return ldd(d) }, fm = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  function live(D) {
    D = D || {}; var out = {}, td = dAgo(0), ym = td.slice(0, 7), last7 = [0, 1, 2, 3, 4, 5, 6].map(dAgo);
    var S = (D.port && D.port.set) || {}, plan = +S.monthly || 0, sv = ((D.money && D.money.saved) || []).filter(function (x) { return String(x.m || '').slice(0, 7) === ym }).reduce(function (t, x) { return t + (+x.amt || 0) }, 0);
    out.money = plan ? { t: 'AED ' + fm(sv) + ' saved · ' + Math.min(999, Math.round(sv / plan * 100)) + '% of plan', s: Math.min(1, sv / plan), w: 'AED ' + fm(sv) + ' of AED ' + fm(plan) + ' saved this month' } : { t: 'Set your monthly saving to track it', s: 0, w: 'No monthly saving set yet' };
    var hl = (D.health && D.health.log) || {}, act = last7.filter(function (d) { var l = hl[d] || {}; return (+l.steps || 0) >= 5000 || (l.sets && Object.keys(l.sets).length) }).length, stp = +((hl[td] || {}).steps) || 0;
    out.health = D.health && D.health.done ? { t: (stp ? fm(stp) + ' steps today · ' : '') + act + ' of 7 active days', s: act / 7, w: act + ' of 7 active days this week' } : { t: 'Set up Health & Fitness', s: 0, w: 'Health isn\'t set up yet' };
    var up = []; try { if (window.FAM && FAM.upcoming) up = FAM.upcoming(D, 1) || [] } catch (e) {}
    out.family = up[0] ? { t: esc(up[0].title) + ' · ' + (up[0].in === 0 ? 'today' : up[0].in === 1 ? 'tomorrow' : 'in ' + up[0].in + ' days'), s: 1 } : { t: 'Add your family\'s dates', s: 0.3, w: 'No family dates added yet' };
    var jd = {}; (D.journal || []).forEach(function (j) { jd[j.date] = 1 }); var st = 0; for (var i = 0; i < 400; i++) { if (jd[dAgo(i)]) st++; else if (i > 0) break }
    var rl = (D.routine && D.routine.log) || {}, rd = last7.filter(function (d) { return (rl[d] || []).length }).length, j7 = last7.filter(function (d) { return jd[d] }).length;
    out.mind = { t: 'Journal 🔥 ' + st + ' day' + (st === 1 ? '' : 's') + ' · routine ' + rd + ' of 7 days', s: (j7 + rd) / 14, w: 'Journal ' + j7 + ' and routine ' + rd + ' of the last 7 days' };
    out.studio = { t: 'Share one tip this week', s: null }; out.astro = { t: 'See today\'s good time window', s: null };
    return out;
  }
  var FOCUS = { money: ['Move your saving today', 'money'], health: ['Take a 20-minute walk today', 'health'], family: ['Add one family date', 'fam'], mind: ['Write 2 lines in your journal', 'jr'] };
  var SHORT = { money: 'Money', health: 'Health', family: 'Family', mind: 'Calm mind', studio: 'Studio', astro: 'Timing' };
  function sides(D, sel) {
    var L = live(D), weak = ['money', 'health', 'family', 'mind'].sort(function (a, b) { return L[a].s - L[b].s || BY[b].p - BY[a].p })[0], W = BY[weak], sc = null;
    try { if (window.PTH && PTH.score) sc = PTH.score(D).t } catch (e) {}
    var left = '<div class="ugsd"><div class="ugsh">📊 TODAY IN YOUR APPS</div>' + P.map(function (x) { return '<button class="ugln' + (sel === x.k ? ' on' : '') + '" data-ugo="' + x.tab + '" style="--c:' + x.c + '"><i></i><span><b>' + x.ic + ' ' + SHORT[x.k] + '</b><small>' + L[x.k].t + '</small></span><em>›</em></button>' }).join('') + '</div>';
    var f = FOCUS[weak], day = Math.floor(Date.now() / 864e5), tip = W.fact || W.why, src = W.src && W.src.length ? W.src[day % W.src.length] : null;
    var right = '<div class="ugsd"><div class="ugsh">🎯 THIS WEEK\'S FOCUS</div><div class="ugfc" style="--c:' + W.c + '"><b>' + W.ic + ' ' + SHORT[weak] + ' needs you most</b><small>' + (L[weak].w || L[weak].t) + '</small><button class="btn sm" data-ugo="' + f[1] + '" style="margin-top:8px;width:100%">' + f[0] + ' ›</button></div>' +
      '<div class="ugfc"><b style="font-size:13px">💡 Why it matters</b><small>' + esc(tip) + '</small>' + (src ? '<small style="font-size:10.5px;margin-top:4px">Source: <a href="' + src[1] + '" target="_blank" rel="noopener" style="color:inherit">' + esc(src[0]) + '</a></small>' : '') + '</div>' +
      (sc != null ? '<button class="ugfc ugws" data-ugo="path"><svg viewBox="0 0 40 40" width="46" height="46" data-nolt><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="' + (sc >= 70 ? '#3ce6d2' : sc >= 40 ? '#ffd23f' : '#ff5d7a') + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (sc / 100 * 100.5).toFixed(1) + ' 100.5" transform="rotate(-90 20 20)"/><text x="20" y="24.5" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="Montserrat">' + sc + '</text></svg><span><b>Wealth Score</b><small>out of 100 · open Path ›</small></span></button>' : '') + '</div>';
    return [left, right];
  }
  function sideCss() { if (document.getElementById('ugsdcss')) return; var st = document.createElement('style'); st.id = 'ugsdcss';
    st.textContent = '.ugwrap{display:flex;flex-direction:column}.ugwrap>.ugl1{order:2}.ugwrap>.ugr1{order:3}.ugwrap>.ugl1,.ugwrap>.ugr1{display:none}.ugmore{display:inline-flex;margin:8px auto 0}.ugwrap.open>.ugl1,.ugwrap.open>.ugr1{display:block;margin-top:10px}' +
      '@media(min-width:900px){.ugwrap{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:18px;align-items:center}.ugwrap>.ugl1,.ugwrap>.ugr1{display:block!important;margin:0}.ugmore{display:none!important}.ugwrap>.ugl1,.ugwrap>.ugr1{order:0}}' +
      '.ugsh{font:900 11.5px Montserrat,system-ui;letter-spacing:.12em;color:#ffd23f;margin:0 0 6px}.ugln{display:flex;align-items:center;gap:9px;width:100%;text-align:left;background:rgba(255,255,255,.04);border:1px solid rgba(243,220,151,.16);border-radius:12px;padding:7px 10px;margin:0 0 6px;color:inherit;font:inherit;cursor:pointer;transition:border-color .2s,background .2s}' +
      '.ugln i{flex:none;width:9px;height:9px;border-radius:3px;background:var(--c)}.ugln span{flex:1;min-width:0}.ugln b{display:block;font-size:13px}.ugln small{display:block;font-size:11.5px;color:#9FB2CF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ugln em{font-style:normal;color:#9FB2CF}.ugln.on,.ugln:hover{border-color:var(--c);background:rgba(255,255,255,.08)}' +
      '.ugfc{display:block;width:100%;text-align:left;background:rgba(255,255,255,.04);border:1px solid rgba(243,220,151,.16);border-radius:12px;padding:9px 11px;margin:0 0 8px;color:inherit;font:inherit}.ugfc b{display:block;font-size:14px}.ugfc small{display:block;font-size:12px;line-height:1.45;color:#9FB2CF;margin-top:3px}.ugws{display:flex;align-items:center;gap:10px;cursor:pointer}';
    document.head.appendChild(st) }

  // the wheel at the top of the Apps page: spinning pie, tap a slice to pull it out and read why
  function mount(box, go, D) {
    var sel = null, open = false; sideCss();
    // the slice's story opens below the wheel: bring it up above the bottom menu and meters, so it is never hidden (Sam, 25 Dec 2026)
    var show = function () { var d = box.querySelector('.ugdet'); if (!d) return; var r = d.getBoundingClientRect(), vb = innerHeight, vt = 0;
      [].forEach.call(document.querySelectorAll('body *'), function (e) { if (e.offsetHeight < 20 || e.offsetHeight > innerHeight * 0.5) return; var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') return; var q = e.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight || q.width < innerWidth * 0.5) return; if (q.top > innerHeight * 0.5) vb = Math.min(vb, q.top); else if (cs.position === 'fixed') vt = Math.max(vt, q.bottom) });
      var need = r.bottom - (vb - 12); if (need > 0) { var room = r.top - (vt + 12); scrollBy({ top: Math.min(need, Math.max(0, room)), behavior: 'smooth' }) } };
    var draw = function () {
      var x = sel ? BY[sel] : null;
      var sd = D ? sides(D, sel) : ['', ''];
      box.innerHTML = '<div class="ugwrap' + (open ? ' open' : '') + '"><div class="ugl1">' + sd[0] + '</div><div style="text-align:center"><div style="font:900 13px Montserrat;letter-spacing:.12em;color:#ffd23f">🎯 MY ULTIMATE GOAL</div><div style="font-weight:800;font-size:16px;margin:2px 0 2px">Financial freedom & retirement · 100%</div><div class="sub" style="font-size:12.5px;margin:0 0 4px">' + (x ? x.ic + ' ' + esc(x.n) + ' = <b>' + x.p + '%</b> of the goal' : 'Every app adds its slice. Tap a slice.') + '</div>' + svg(sel, 240, true) + (D ? '<br><button class="btn ghost sm ugmore" data-ugm>' + (open ? '▲ Hide' : '📊 Today in your apps · This week\'s focus ▸') + '</button>' : '') + '</div><div class="ugr1">' + sd[1] + '</div></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0">' + P.map(function (y) { return '<button data-ug="' + y.k + '" class="btn ' + (sel === y.k ? '' : 'ghost ') + 'sm" style="flex:none;padding:6px 10px"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:' + y.c + ';margin-right:5px" data-nolt></i>' + y.ic + ' ' + y.p + '%</button>' }).join('') + '</div>' +
        (x ? '<div class="stat ugdet" style="text-align:left;margin-top:8px">' + detail(x) + '<button class="btn sm" data-ugo="' + x.tab + '" style="margin-top:8px">Open ' + esc(x.app.split(',')[0].split(' and ')[0]) + ' ›</button></div>' : '') + NOTE;
      [].forEach.call(box.querySelectorAll('[data-ug]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-ug'); sel = sel === k ? null : k; draw(); if (sel) setTimeout(show, 30) } });
      [].forEach.call(box.querySelectorAll('[data-ugo]'), function (o) { o.onclick = function () { if (window.FX && FX.open) FX.open(); go(o.getAttribute('data-ugo')) } });
      var mo = box.querySelector('[data-ugm]'); if (mo) mo.onclick = function () { open = !open; draw() } };
    draw();
  }
  function card(card, go) { var c = card('<div id="ugw"></div>'); c.classList.add('full'); mount(c.querySelector('#ugw'), go); return c }
  // a small line on top of each app: how much of the goal it powers
  function chip(tab, host) {
    var x = BY[tab]; if (!x || !host) return;
    var b = document.createElement('button'); b.className = 'stat ugchip'; b.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;margin:0 0 10px;text-align:left;cursor:pointer;color:inherit;font:inherit;padding:8px 12px;grid-column:1/-1';
    b.innerHTML = '<span style="flex:none">' + svg(x.k, 92) + '</span><span style="flex:1"><small style="display:block;font:800 11px Montserrat;letter-spacing:.1em;color:#ffd23f">🎯 MY ULTIMATE GOAL</small><b style="display:block;font-size:15px">' + x.ic + ' ' + esc(x.n) + ' powers ' + x.p + '%</b><small style="display:block;color:#9FB2CF;font-size:12.5px">of financial freedom & retirement · tap to see why ›</small></span>';
    host.insertBefore(b, host.children[1] || null);
    b.onclick = function () {
      var m = document.createElement('div'); m.className = 'ob-wel'; m.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(3,8,20,.88);display:flex;align-items:center;justify-content:center;padding:14px';
      m.innerHTML = '<div class="card" style="max-width:460px;width:100%;margin:0;max-height:calc(100dvh - 28px);overflow:auto;text-align:left;background-color:#0c1a36"><div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">🎯 My Ultimate Goal</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div><div style="text-align:center;margin:6px 0">' + svg(x.k, 230) + '</div>' + detail(x) + NOTE + '</div>';
      document.body.appendChild(m); m.onclick = function (e) { if (e.target === m) m.remove() }; m.querySelector('[data-x]').onclick = function () { m.remove() };
    };
  }
  window.UGOAL = { card: card, mount: mount, chip: chip, parts: P };
})();
