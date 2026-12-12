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
  function arc(cx, cy, r, a0, a1) { var p = function (a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }, s = p(a0), e = p(a1); return 'M' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) }
  function svg(hi) {
    var a = -Math.PI / 2, g = '';
    P.forEach(function (x) { var a1 = a + x.p / 100 * Math.PI * 2, on = !hi || hi === x.k; g += '<path data-ug="' + x.k + '" d="' + arc(110, 110, 84, a + 0.025, a1 - 0.025) + '" fill="none" stroke="' + x.c + '" stroke-width="' + (hi === x.k ? 30 : 24) + '" stroke-linecap="butt" opacity="' + (on ? 1 : 0.25) + '" style="cursor:pointer"><title>' + esc(x.n + ' ' + x.p + '%') + '</title></path>';
      var m = (a + a1) / 2; if (x.p >= 10) g += '<text x="' + (110 + 84 * Math.cos(m)).toFixed(1) + '" y="' + (114 + 84 * Math.sin(m)).toFixed(1) + '" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="11" fill="#0B1F3A" pointer-events="none">' + x.p + '%</text>'; a = a1 });
    var c = hi ? BY[hi] : null;
    return '<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Ultimate Goal wheel" data-nolt>' + g +
      '<text x="110" y="96" text-anchor="middle" font-size="22">' + (c ? c.ic : '🎯') + '</text><text x="110" y="120" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="' + (c ? 22 : 13) + '" fill="#ffd23f">' + (c ? c.p + '%' : 'ULTIMATE GOAL') + '</text>' +
      '<text x="110" y="138" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="10" fill="#9FB2CF">' + (c ? 'of your Ultimate Goal' : 'Financial freedom') + '</text><text x="110" y="151" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="10" fill="#9FB2CF">' + (c ? '' : '& retirement · 100%') + '</text></svg>';
  }
  function detail(x) { return '<div style="margin-top:6px"><b style="font-size:15px">' + x.ic + ' ' + esc(x.n) + ' · ' + x.p + '%</b><div class="sub" style="font-size:13px;margin:2px 0 4px">Powered by: ' + esc(x.app) + '</div><p style="margin:4px 0;font-size:14px">' + esc(x.why) + '</p>' + (x.fact ? '<p style="margin:6px 0;font-size:13.5px">🔬 ' + esc(x.fact) + '</p>' : '') +
    (x.src.length ? '<div style="font-size:11.5px;line-height:1.45;color:#9FB2CF">Source: ' + x.src.map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener" style="color:inherit">' + esc(s[0]) + '</a>' }).join(' · ') + '</div>' : '') + '</div>' }
  var NOTE = '<p style="font-size:11.5px;line-height:1.45;color:#9FB2CF;margin:10px 0 0">Guide weights, rounded, based on the research shown. They are not a measured formula, and your own mix may differ. Not financial or medical advice.</p>';
  // the wheel card on the Apps page
  function card(card, go) {
    var sel = null, c = card('<div class="h2" style="margin-bottom:4px">🎯 Your Ultimate Goal wheel</div><p class="sub" style="margin-top:0">Every part of your Planner adds to one goal: <b>financial freedom and a comfortable retirement</b>. Tap a part to see why it counts.</p><div id="ugw"></div>');
    c.classList.add('full');
    var draw = function () { var box = c.querySelector('#ugw'); if (!box) return;
      box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center"><div style="flex:none">' + svg(sel) + '</div><div style="flex:1 1 260px;min-width:240px">' +
        P.map(function (x) { return '<button data-ug="' + x.k + '" style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:' + (sel === x.k ? 'rgba(255,210,63,.12)' : 'none') + ';border:0;border-radius:10px;padding:7px 8px;color:inherit;font:inherit;cursor:pointer"><i style="flex:none;width:12px;height:12px;border-radius:4px;background:' + x.c + '" data-nolt></i><span style="flex:1"><b style="font-size:14px">' + x.ic + ' ' + esc(x.n) + '</b><small class="sub" style="display:block;font-size:11.5px">' + esc(x.app) + '</small></span><b style="font-size:16px">' + x.p + '%</b></button>' }).join('') + '</div></div>' +
        (sel ? '<div class="stat" style="text-align:left;margin-top:10px">' + detail(BY[sel]) + (BY[sel].tab !== 'day' || true ? '<button class="btn sm" data-ugo="' + BY[sel].tab + '" style="margin-top:8px">Open ' + esc(BY[sel].app.split(',')[0].split(' and ')[0]) + ' ›</button>' : '') + '</div>' : '') + NOTE;
      [].forEach.call(box.querySelectorAll('[data-ug]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-ug'); sel = sel === k ? null : k; draw() } });
      var o = box.querySelector('[data-ugo]'); if (o) o.onclick = function () { go(o.getAttribute('data-ugo')) } };
    draw(); return c;
  }
  // a small line on top of each app: how much of the goal it powers
  function chip(tab, host) {
    var x = BY[tab]; if (!x || !host) return;
    var b = document.createElement('button'); b.className = 'btn ghost sm'; b.style.cssText = 'width:100%;margin:0 0 8px;text-align:left;justify-content:flex-start;grid-column:1/-1';
    b.innerHTML = '🎯 ' + esc(x.n) + ' powers <b>' + x.p + '%</b> of your Ultimate Goal · why ›'; host.insertBefore(b, host.children[1] || null);
    b.onclick = function () {
      var m = document.createElement('div'); m.className = 'ob-wel'; m.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(3,8,20,.88);display:flex;align-items:center;justify-content:center;padding:14px';
      m.innerHTML = '<div class="card" style="max-width:460px;width:100%;margin:0;max-height:calc(100dvh - 28px);overflow:auto;text-align:left;background-color:#0c1a36"><div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">🎯 Your Ultimate Goal</div><button class="btn ghost sm" data-x style="flex:none">✕</button></div><div style="text-align:center;margin:6px 0">' + svg(x.k) + '</div>' + detail(x) + NOTE + '</div>';
      document.body.appendChild(m); m.onclick = function (e) { if (e.target === m) m.remove() }; m.querySelector('[data-x]').onclick = function () { m.remove() };
    };
  }
  window.UGOAL = { card: card, chip: chip, parts: P };
})();
