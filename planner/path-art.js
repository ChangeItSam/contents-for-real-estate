// 🎨 Drawn banners for the Path page (Sam, 24 Dec 2026): 3D-style SVG pictures that match each card's title,
// so Path looks like Home without loading any photos. The rings, gauge and counts use the numbers on the card.
(function () {
  var M = Math, R = function (d) { return d * M.PI / 180 }, f = function (n) { return (M.round(n * 10) / 10) };
  var DEFS = '<defs><linearGradient id="pa-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".5" stop-color="#E2B652"/><stop offset="1" stop-color="#A8741F"/></linearGradient>' +
    '<linearGradient id="pa-goldh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A8741F"/><stop offset=".5" stop-color="#F6DE8D"/><stop offset="1" stop-color="#C8942F"/></linearGradient>' +
    '<linearGradient id="pa-teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EF0DD"/><stop offset="1" stop-color="#1E9E8A"/></linearGradient>' +
    '<linearGradient id="pa-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA8FF"/><stop offset="1" stop-color="#1F4E9E"/></linearGradient>' +
    '<radialGradient id="pa-glow"><stop offset="0" stop-color="#FFD166" stop-opacity=".5"/><stop offset="1" stop-color="#FFD166" stop-opacity="0"/></radialGradient>' +
    '<filter id="pa-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".45"/></filter></defs>';
  function ring(cx, cy, r, w, col, p, bg) { var c = 2 * M.PI * r; return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + (bg || 'rgba(255,255,255,.14)') + '" stroke-width="' + w + '"/>' + (p > 0 ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + f(c * M.min(1, p)) + ' ' + f(c) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>' : '') }
  function txt(x, y, s, size, col) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-weight="900" font-size="' + size + '" fill="' + col + '">' + s + '</text>' }
  var GL = '<circle cx="290" cy="78" r="80" fill="url(#pa-glow)"/>';
  var A = {
    path: function (n) { var lv = M.max(1, M.min(8, n.level || 1)), P = [[200, 140], [222, 122], [244, 104], [262, 92], [282, 78], [300, 62], [318, 46], [334, 30]], d = 'M190 146 C 240 140, 250 100, 280 82 S 320 44, 340 24';
      return GL + '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="20" transform="translate(0,7)"/><path d="' + d + '" fill="none" stroke="url(#pa-goldh)" stroke-width="16" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="7 9"/>' +
        P.map(function (p, i) { var me = i + 1 === lv; return '<g filter="url(#pa-sh)"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (me ? 11 : 6) + '" fill="' + (i + 1 < lv ? 'url(#pa-teal)' : me ? 'url(#pa-gold)' : 'rgba(255,255,255,.3)') + '" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></g>' + (me ? txt(p[0], p[1] + 4, lv, 11, '#0B1A33') : '') }).join('') + '<path d="M344 6 v20 M344 6 l14 5 l-14 5" stroke="url(#pa-gold)" stroke-width="3" fill="url(#pa-gold)"/>' },
    mission: function () { return GL + '<g filter="url(#pa-sh)"><circle cx="290" cy="82" r="58" fill="url(#pa-blue)"/><circle cx="290" cy="82" r="44" fill="#F5F3EE"/><circle cx="290" cy="82" r="30" fill="url(#pa-blue)"/><circle cx="290" cy="82" r="16" fill="url(#pa-gold)"/></g><path d="M206 22 L284 78" stroke="url(#pa-goldh)" stroke-width="5" stroke-linecap="round"/><path d="M200 16 l14 2 l-4 12 z" fill="#E2B652"/><circle cx="288" cy="80" r="4" fill="#0B1A33"/>' },
    chal: function (n) { var k = M.max(0, M.min(4, n.done || 0)), s = '';
      for (var i = 0; i < 4; i++) { var a0 = R(-90 + i * 90 + 5), a1 = R(-90 + (i + 1) * 90 - 5); s += '<path d="M' + f(290 + 46 * M.cos(a0)) + ' ' + f(78 + 46 * M.sin(a0)) + ' A46 46 0 0 1 ' + f(290 + 46 * M.cos(a1)) + ' ' + f(78 + 46 * M.sin(a1)) + '" stroke="' + (i < k ? 'url(#pa-teal)' : 'rgba(255,255,255,.18)') + '" stroke-width="12" fill="none" stroke-linecap="round"/>' }
      return GL + s + '<g filter="url(#pa-sh)"><path d="M272 52 h36 v14 a18 18 0 0 1 -36 0 z" fill="url(#pa-gold)"/><path d="M272 56 h-8 a8 8 0 0 0 8 12 M308 56 h8 a8 8 0 0 1 -8 12" stroke="#E2B652" stroke-width="3" fill="none"/><rect x="286" y="84" width="8" height="10" fill="#C8942F"/><rect x="276" y="94" width="28" height="8" rx="2" fill="url(#pa-gold)"/></g>' + txt(290, 142, k + ' of 4', 13, '#7EF0DD') },
    score: function (n) { var v = M.max(0, M.min(100, n.score == null ? 50 : n.score)), arc = function (a0, a1, col) { return '<path d="M' + f(200 + 70 * M.cos(R(a0))) + ' ' + f(120 + 70 * M.sin(R(a0))) + ' A70 70 0 0 1 ' + f(200 + 70 * M.cos(R(a1))) + ' ' + f(120 + 70 * M.sin(R(a1))) + '" stroke="' + col + '" stroke-width="16" fill="none"/>' }, an = R(180 + v * 1.8);
      return '<circle cx="290" cy="110" r="90" fill="url(#pa-glow)"/><g transform="translate(90,0)" filter="url(#pa-sh)">' + arc(180, 240, '#ff5d7a') + arc(242, 300, '#ffd23f') + arc(302, 360, 'url(#pa-teal)') + '<line x1="200" y1="120" x2="' + f(200 + 58 * M.cos(an)) + '" y2="' + f(120 + 58 * M.sin(an)) + '" stroke="#F5F3EE" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="120" r="9" fill="url(#pa-gold)"/></g>' + (n.score == null ? '' : txt(290, 148, v + ' / 100', 15, '#F5F3EE')) },
    whatif: function () { var s = '<g filter="url(#pa-sh)">', a = [30, 38, 46, 56, 66], b = [34, 50, 68, 90, 116];
      for (var i = 0; i < 5; i++) s += '<rect x="' + (200 + i * 22) + '" y="' + (140 - a[i]) + '" width="12" height="' + a[i] + '" rx="3" fill="url(#pa-blue)"/><rect x="' + (210 + i * 22) + '" y="' + (140 - b[i]) + '" width="12" height="' + b[i] + '" rx="3" fill="url(#pa-gold)"/>';
      return s + '</g><path d="M196 104 C 250 92, 290 60, 318 24" stroke="#7EF0DD" stroke-width="3" fill="none" stroke-dasharray="5 5"/>' + txt(334, 26, '?', 22, '#FFE08A') + '<rect x="200" y="150" width="120" height="5" rx="3" fill="rgba(255,255,255,.2)"/><circle cx="270" cy="152" r="8" fill="url(#pa-gold)" stroke="#fff" stroke-width="2"/>' },
    learn: function () { var c = [[0, 'url(#pa-blue)'], [6, 'url(#pa-teal)'], [2, 'url(#pa-gold)'], [10, '#7C5CC4']], s = GL + '<g filter="url(#pa-sh)">';
      c.forEach(function (x, i) { s += '<rect x="' + (240 + x[0]) + '" y="' + (120 - i * 18) + '" width="' + (110 - x[0] * 2) + '" height="16" rx="3" fill="' + x[1] + '"/><rect x="' + (240 + x[0]) + '" y="' + (120 - i * 18) + '" width="8" height="16" fill="rgba(0,0,0,.2)"/>' });
      return s + '</g><path d="M270 46 l26 -12 l26 12 l-26 12 z" fill="#0B1A33" stroke="url(#pa-gold)" stroke-width="2"/><path d="M318 48 v14" stroke="#E2B652" stroke-width="2"/>' },
    steps: function (n) { var tot = n.tot || 5, dn = M.min(tot, n.done || 0), k = M.round(5 * dn / tot), s = GL + '<g filter="url(#pa-sh)">';
      for (var i = 0; i < 5; i++) s += '<path d="M' + (200 + i * 26) + ' ' + (150 - i * 22) + ' h26 v' + (i * 22 + 10) + ' h-26 z" fill="' + (i < k ? 'url(#pa-teal)' : 'url(#pa-gold)') + '" opacity="' + (0.6 + i * 0.08) + '"/><path d="M' + (200 + i * 26) + ' ' + (150 - i * 22) + ' l8 -8 h26 l-8 8 z" fill="#FFF1C2" opacity=".85"/>';
      return s + '</g><circle cx="334" cy="32" r="10" fill="url(#pa-teal)" stroke="#fff" stroke-width="2"/><path d="M329 32 l4 4 l7 -8" stroke="#fff" stroke-width="2.5" fill="none"/>' + (n.tot ? txt(250, 30, dn + ' / ' + tot, 13, '#FFE08A') : '') },
    stage: function (n) { var lv = M.max(1, M.min(8, n.level || 1)); return GL + ring(285, 78, 50, 10, 'url(#pa-gold)', lv / 8) + '<g filter="url(#pa-sh)"><path d="M262 90 a16 16 0 0 1 4 -31 a20 20 0 0 1 36 -2 a15 15 0 0 1 6 29 z" fill="#F5F3EE"/></g><circle cx="256" cy="102" r="5" fill="#F5F3EE"/><circle cx="248" cy="112" r="3" fill="#F5F3EE"/>' + txt(285, 148, 'Level ' + lv + ' of 8', 12, '#FFE08A') },
    dial: function (n) { var p = n.pct == null ? 0 : n.pct / 100; return GL + ring(290, 80, 54, 11, 'url(#pa-blue)', p) + ring(290, 80, 38, 10, 'url(#pa-teal)', p * 0.8) + txt(290, 86, M.round(p * 100) + '%', 18, '#F5F3EE') },
    pills: function (n) { var tot = n.tot || 10, dn = M.min(tot, n.done || 0), k = M.max(0, M.min(5, M.round(5 * dn / tot))), s = GL + '<g filter="url(#pa-sh)">';
      for (var i = 0; i < 5; i++) s += '<rect x="' + (178 + i * 34) + '" y="74" width="28" height="18" rx="9" fill="' + (i < k ? 'url(#pa-teal)' : i === k ? 'url(#pa-gold)' : 'rgba(255,255,255,.18)') + '"/>';
      return s + '</g>' + txt(250, 64, 'STAGE', 11, '#FFE08A') + txt(250, 116, dn + ' / ' + tot + ' steps', 12, '#9FB2CF') },
    any: function () { return GL + ring(290, 80, 46, 12, 'url(#pa-gold)', 0.62) + ring(290, 80, 30, 9, 'url(#pa-teal)', 0.4) }
  };
  var KEY = [[/wealth path/i, 'path'], [/mission/i, 'mission'], [/challenge/i, 'chal'], [/wealth score|score/i, 'score'], [/what if/i, 'whatif'], [/educat|learn|lesson/i, 'learn'], [/step-by-step|steps? plan|my plan/i, 'steps'], [/^\s*stage\s*\d|starting|moving|halfway|almost there/i, 'pills'], [/dreamer|decider|saver|owner|builder|multiplier|free earner|legacy|stage|level/i, 'stage'], [/dial|meter|goal/i, 'dial']];
  function nums(t) { var n = {}, m;
    if ((m = t.match(/level\s*(\d)\s*of\s*8/i)) || (m = t.match(/(\d)\s*of\s*8/i))) n.level = +m[1];
    if ((m = t.match(/(\d)\s*of\s*4/i))) n.done = +m[1];
    if ((m = t.match(/(\d{1,3})\s*\/\s*100\b/))) n.score = +m[1];
    if ((m = t.match(/(\d+)\s*\/\s*(\d+)\s*steps/i)) || (m = t.match(/(\d+)\s*of\s*(\d+)\s*steps/i))) { n.done = +m[1]; n.tot = +m[2] }
    if ((m = t.match(/(\d{1,3})\s*%/))) n.pct = +m[1];
    return n }
  window.PATHART = function (title, text) { var k = 'any'; KEY.some(function (x) { if (x[0].test(title)) { k = x[1]; return true } }); var n = nums(String(text || ''));
    if (k === 'chal') { var m = String(title).match(/(\d)\s*of\s*4/); if (m) n.done = +m[1] }
    return '<svg viewBox="0 0 360 160" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' + DEFS + A[k](n) + '</svg>' };
})();
