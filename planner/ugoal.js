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
  // the wheel at the top of the Apps page: spinning pie, tap a slice to pull it out and read why
  function mount(box, go) {
    var sel = null;
    var draw = function () {
      var x = sel ? BY[sel] : null;
      box.innerHTML = '<div style="text-align:center"><div style="font:900 13px Montserrat;letter-spacing:.12em;color:#ffd23f">🎯 MY ULTIMATE GOAL</div><div style="font-weight:800;font-size:16px;margin:2px 0 2px">Financial freedom & retirement · 100%</div><div class="sub" style="font-size:12.5px;margin:0 0 4px">' + (x ? x.ic + ' ' + esc(x.n) + ' = <b>' + x.p + '%</b> of the goal' : 'Every app adds its slice. Tap a slice.') + '</div>' + svg(sel, 240, true) + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0">' + P.map(function (y) { return '<button data-ug="' + y.k + '" class="btn ' + (sel === y.k ? '' : 'ghost ') + 'sm" style="flex:none;padding:6px 10px"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:' + y.c + ';margin-right:5px" data-nolt></i>' + y.ic + ' ' + y.p + '%</button>' }).join('') + '</div>' +
        (x ? '<div class="stat" style="text-align:left;margin-top:8px">' + detail(x) + '<button class="btn sm" data-ugo="' + x.tab + '" style="margin-top:8px">Open ' + esc(x.app.split(',')[0].split(' and ')[0]) + ' ›</button></div>' : '') + NOTE;
      [].forEach.call(box.querySelectorAll('[data-ug]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-ug'); sel = sel === k ? null : k; draw() } });
      var o = box.querySelector('[data-ugo]'); if (o) o.onclick = function () { go(o.getAttribute('data-ugo')) } };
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
