/* AFF — 🧮 Check my affordability (Sam, 20 Dec 2026).
   Money › Invest › "Check my affordability". One small question at a time: what you are buying (real estate: off-plan or ready,
   apartment / townhouse / villa, size, location, developer, project from the DLD project list and Sam's picks, or a new launch /
   EOI), the price and the payment plan; then the member's own money: income, commission, outgoings, debts, cash, the cushion
   they keep and money they expect. Anything missing is asked once and saved in the Money section for good.
   The result: a month-by-month cash run of the whole payment plan (safe and likely cases), how many units like this they could
   carry, the money sitting idle, what would make it work, a good-time check (Shubh Muhurat) for those who follow it, the
   Off-Plan Stress Test for the project, and an enquiry to Sam. An estimate, not financial advice. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') }, A = function (n) { return 'AED ' + f(n) };
  var K = function (n) { n = +n || 0; var a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'K' : f(a)) };
  var num = function (v) { v = +String(v == null ? '' : v).replace(/[^\d.\-]/g, ''); return isFinite(v) ? v : 0 };
  var pad = function (n) { return ('0' + n).slice(-2) }, ym = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) };
  var addM = function (s, n) { var d = new Date(+s.slice(0, 4), +s.slice(5, 7) - 1 + n, 1); return ym(d) };
  var mDiff = function (a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], nice = function (s) { return s ? MON[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4) : '' };
  var uid = function () { return 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36) };
  var WA = function () { return (window.PLCO && PLCO.wa) || '971528728248' };

  // ---------- data: DLD projects, community prices, Sam's picks (same files the Stress Test uses) ----------
  var DATA = null, WAIT = null;
  function load(cb) {
    if (DATA) return cb(DATA); if (WAIT) return WAIT.push(cb); WAIT = [cb];
    var J = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null }).catch(function () { return null }) };
    Promise.all([J('/checklist/data/dd_projects.json'), J('/checklist/data/psf.json'), J('/picks/picks.json')]).then(function (R) {
      var dd = R[0] || { f: [], p: [] }, fi = {}; (dd.f || []).forEach(function (k, i) { fi[k] = i });
      var P = (dd.p || []).map(function (r) { return { pn: r[fi.pn], n: r[fi.name], cm: r[fi.community] || r[fi.area] || '', ar: r[fi.area] || '', st: r[fi.status], pct: r[fi.pct], end: r[fi.end], dev: r[fi.dev] || '', psf: r[fi.psf12] || 0 } })
        .filter(function (p) { return p.n && !/cancel/i.test(p.st || '') });
      var picks = ((R[2] || {}).p || []).filter(function (p) { return p.available !== false }).map(function (p) { return { n: p.name, dev: p.dev, cm: p.area, pick: 1, eoi: !!p.eoi, price: p.price, plan: p.plan, bed: p.bed, cat: p.cat, dld: p.dld } });
      var cm = {}; P.forEach(function (p) { if (p.cm) cm[p.cm] = 1 }); var ps = R[1] || {}; Object.keys(ps.c || {}).forEach(function (c) { cm[c] = 1 });
      var dv = {}; P.forEach(function (p) { if (p.dev && !/finished/i.test(p.st || '')) dv[p.dev] = (dv[p.dev] || 0) + 1 }); picks.forEach(function (p) { if (p.dev) dv[p.dev] = (dv[p.dev] || 0) + 50 });
      DATA = { P: P, picks: picks, cms: Object.keys(cm).sort(), devs: Object.keys(dv).sort(function (a, b) { return dv[b] - dv[a] }), psfC: ps.c || {}, psfA: ps.a || {} };
      var q = WAIT; WAIT = null; q.forEach(function (c) { c(DATA) });
    });
  }
  var clean = function (s) { return String(s || '').replace(/\s*\(?\b(l\.?\s?l\.?\s?c|llc|p\.?j\.?s\.?c|fze|fzco|l\.?t\.?d)\b\.?\)?/gi, '').replace(/\s+(real estate )?(development|developers|properties)\s*$/i, '').replace(/\s+/g, ' ').trim() };
  var match = function (s, q) { s = String(s || '').toLowerCase(); return String(q || '').toLowerCase().split(/\s+/).filter(Boolean).every(function (w) { return s.indexOf(w) >= 0 }) };

  // ---------- the member's money, from the Money section ----------
  function money(D) {
    var fr = window.PLM && PLM.free ? PLM.free(D) : { sal: 0, pas: 0, exp: 0, debt: 0 }, M = D.money || {}, P = D.port || {}, S = P.set || {};
    var bank = (P.assets || []).filter(function (a) { return a.cat === 'bank' }), cush = bank.filter(function (a) { return a.cush || /cushion|emergency/i.test(a.n || '') }), gf = bank.filter(function (a) { return a.gfund });
    var y1 = new Date(); y1.setFullYear(y1.getFullYear() - 1); var y1s = y1.toISOString().slice(0, 10);
    var com = ((D.plan || {}).deals || []).filter(function (r) { return r.t === 'deal' && r.date >= y1s }).reduce(function (t, r) { return t + (+r.comm || 0) }, 0);
    var pend = (S.pending || []).filter(function (x) { return +x.amt > 0 });
    return { sal: fr.sal, pas: fr.pas, exp: fr.exp, debt: fr.debt, inc: M.inc || [], expL: M.exp || [], debts: P.debts || [], bank: bank,
      cash: bank.reduce(function (t, a) { return t + (+a.v || 0) }, 0), cush: cush.reduce(function (t, a) { return t + (+a.v || 0) }, 0), gfund: gf.reduce(function (t, a) { return t + (+a.v || 0) }, 0),
      comY: com, comM: Math.round(com / 12), pend: pend, other: (P.assets || []).filter(function (a) { return a.cat !== 'bank' && +a.v > 0 }).reduce(function (t, a) { return t + (+a.v || 0) }, 0) };
  }

  // ---------- the plan: every payment, month by month ----------
  var SIZES = { apt: [['st', 'Studio', 420], ['1', '1 bedroom', 780], ['2', '2 bedrooms', 1200], ['3', '3 bedrooms', 1700], ['4', '4 bedrooms', 2600]],
    th: [['2', '2 bedrooms', 1600], ['3', '3 bedrooms', 2100], ['4', '4 bedrooms', 2700], ['5', '5 bedrooms', 3400]],
    villa: [['3', '3 bedrooms', 2800], ['4', '4 bedrooms', 3600], ['5', '5 bedrooms', 4800], ['6', '6 bedrooms', 6000], ['7', '7+ bedrooms', 7500]] };
  var PRESET = [['60/40', 10, 50, 40, 0, 0], ['70/30', 10, 60, 30, 0, 0], ['80/20', 20, 60, 20, 0, 0], ['50/50', 20, 30, 50, 0, 0], ['20/40/40', 20, 40, 40, 0, 0], ['Post-handover', 10, 30, 10, 50, 36]];
  function plan(c) {   // one unit: [{m: 'YYYY-MM', v, w: what}]
    var now = ym(new Date()), L = [], pr = +c.price || 0; if (!pr) return L;
    var add = function (m, v, w) { if (v > 0) L.push({ m: m, v: Math.round(v), w: w }) };
    var dld = c.dldOff ? 0 : pr * 0.04, fees = c.kind === 're' ? 4500 : 0;
    if (c.kind !== 're') {   // anything else: cash, instalments or a loan
      if (c.pay === 'inst') { var n = Math.max(1, +c.instM || 12); for (var i = 0; i < n; i++) add(addM(now, i), pr / n, 'Instalment') }
      else if (c.pay === 'loan') { var dp = pr * (+c.dpp || 20) / 100; add(now, dp, 'Down payment'); var lo = pr - dp, e = emi(lo, +c.rate || 6, +c.yrs || 5); for (var j = 1; j <= (+c.yrs || 5) * 12; j++) add(addM(now, j), e, 'Loan') }
      else add(now, pr, 'Paid in full');
      return L }
    if (c.stage === 'ready') {
      var lt = c.mort ? ltv(c) : 0, down = pr * (1 - lt / 100); add(now, down + dld + fees + (lt ? pr * lt / 100 * 0.0125 : 0), 'Down payment + 4% DLD + fees');
      if (lt) { var e2 = emi(pr * lt / 100, +c.rate || 4.5, +c.yrs || 25); for (var k = 1; k <= (+c.yrs || 25) * 12 && k <= 360; k++) add(addM(now, k), e2, 'Mortgage') }
      return L }
    var ho = c.ho && /^\d{4}-\d{2}$/.test(c.ho) ? c.ho : addM(now, 36), span = Math.max(1, mDiff(now, ho)), b = +c.book || 0, cn = +c.con || 0, h = +c.hand || 0, ps = +c.post || 0, pm = Math.max(1, +c.postM || 24);
    var eoi = c.eoi ? Math.min(+c.eoiAmt || 0, pr * b / 100) : 0;
    if (eoi) add(now, eoi, 'EOI');
    add(c.eoi ? addM(now, 1) : now, pr * b / 100 - eoi + dld + fees, 'Booking ' + b + '% + 4% DLD + fees');
    var every = +c.every || 1, slots = []; for (var m = every; m < span; m += every) slots.push(m); if (!slots.length) slots = [Math.max(1, span - 1)];
    slots.forEach(function (m) { add(addM(now, m), pr * cn / 100 / slots.length, 'Construction') });
    if (h) { if (c.mort) { var lo2 = Math.min(pr * h / 100, pr * ltv(c) / 100), e3 = emi(lo2, +c.rate || 4.5, +c.yrs || 25); add(ho, pr * h / 100 - lo2 + lo2 * 0.0125, 'Handover (rest by mortgage)'); for (var q = 1; q <= (+c.yrs || 25) * 12 && q <= 360; q++) add(addM(ho, q), e3, 'Mortgage') } else add(ho, pr * h / 100, 'Handover') }
    for (var r = 1; r <= pm && ps; r++) add(addM(ho, r), pr * ps / 100 / pm, 'Post-handover');
    return L;
  }
  function emi(P, r, y) { var i = (r || 0) / 1200, n = Math.max(1, y * 12); return i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n }
  function ltv(c) { var pr = +c.price || 0; if (c.who === 'nr') return 50; if (c.use === 'inv' || c.second) return 60; return pr > 5e6 ? 70 : 80 }   // UAE Central Bank maximums (banks may lend less)
  function hoOf(c) { return c.stage === 'ready' || c.kind !== 're' ? ym(new Date()) : (c.ho || addM(ym(new Date()), 36)) }
  function sqft(c) { if (+c.sqft) return +c.sqft; var S = (SIZES[c.type] || []).filter(function (x) { return x[0] === c.size })[0]; return S ? S[2] : 0 }

  // ---------- the cash run ----------
  function run(D, c, n, mode) {   // mode 'safe' | 'likely'; returns month-by-month balance above the money kept aside
    var Mo = money(D), now = ym(new Date()), L = plan(c), ho = hoOf(c), sf = sqft(c), isRE = c.kind === 're';
    var end = L.length ? L[L.length - 1].m : now; end = mDiff(now, end) > 60 ? addM(now, 60) : end; if (mDiff(now, end) < 24) end = addM(now, 24);
    var resv = Math.max(Mo.cush, (Mo.exp + Mo.debt) * (+c.resv || 6)), start = Mo.cash - Mo.gfund - resv + (+c.extraCash || 0);
    var com = mode === 'likely' ? Mo.comM * (c.comShare == null ? 0.5 : +c.comShare) : 0, base = Mo.sal + Mo.pas + com - Mo.exp - Mo.debt;
    var sc = isRE ? sf * (c.type === 'apt' ? 16 : 6) / 12 : 0, rent = isRE && c.use === 'inv' && mode === 'likely' ? (+c.price || 0) * 0.06 / 12 : 0;
    var pay = {}; L.forEach(function (x) { pay[x.m] = (pay[x.m] || 0) + x.v * n });
    var exp = {}; Mo.pend.forEach(function (x) { var w = x.sure === 'hope' ? 0 : x.sure === 'likely' ? (mode === 'likely' ? 1 : 0) : 1; if (!w) return; var m = x.by && /^\d{4}-\d{2}/.test(x.by) ? x.by.slice(0, 7) : addM(now, 3); if (m < now) m = now; exp[m] = (exp[m] || 0) + (+x.amt) * w });
    var bal = start, out = [], min = start, minM = now, first = null;
    for (var i = 0, m = now; m <= end; i++, m = addM(now, i)) {
      var after = isRE && m > ho, flow = base + (exp[m] || 0) + (after ? (rent - sc) * n : 0) - (pay[m] || 0);
      bal += flow; out.push({ m: m, b: bal, p: pay[m] || 0, e: exp[m] || 0 }); if (bal < min) { min = bal; minM = m } if (bal < 0 && !first) first = m;
    }
    return { R: out, min: min, minM: minM, first: first, start: start, resv: resv, base: base, com: com, sc: sc, rent: rent, Mo: Mo, L: L, ho: ho, end: end };
  }
  function units(D, c, mode) { var n = 0; for (var i = 1; i <= 10; i++) { if (run(D, c, i, mode).min >= 0) n = i; else break } return n }
  function maxPrice(D, c, mode) { var lo = 0, hi = Math.max(+c.price || 1e6, 1e6) * 3; for (var i = 0; i < 26; i++) { var mid = (lo + hi) / 2, x = Object.assign({}, c, { price: mid }); if (run(D, x, 1, mode).min >= 0) lo = mid; else hi = mid } return Math.floor(lo / 5000) * 5000 }

  // ---------- the questions ----------
  function steps(c) {
    var S = [['what']];
    if (c.kind === 're') S.push(['stage'], ['use'], ['type'], ['size'], ['loc'], ['dev'], ['proj'], ['price'], ['plan']);
    else if (c.kind) S.push(['other']);
    S.push(['inc'], ['com'], ['out'], ['cash'], ['expect'], ['result']);
    return S.map(function (x) { return x[0] });
  }
  var KINDS = [['re', '🏠', 'Real estate', 'Apartment, townhouse, villa'], ['land', '🏞️', 'Land', 'A plot'], ['shares', '📊', 'Shares or funds', ''], ['gold', '🪙', 'Gold', ''], ['crypto', '₿', 'Crypto', ''], ['biz', '💼', 'A business', ''], ['car', '🚗', 'Car or big purchase', '']];
  function chips(key, L, cur, cols) { return '<div class="af-ch" style="grid-template-columns:repeat(' + (cols || 2) + ',minmax(0,1fr))">' + L.map(function (x) { return '<button type="button" data-ck="' + key + '" data-cv="' + esc(x[0]) + '" class="' + (String(cur) === String(x[0]) ? 'on' : '') + '">' + (x[1] ? '<i>' + x[1] + '</i>' : '') + '<b>' + esc(x[2]) + '</b>' + (x[3] ? '<small>' + esc(x[3]) + '</small>' : '') + '</button>' }).join('') + '</div>' }
  function inp(id, v, ph, t) { return '<input class="in" id="' + id + '" ' + (t === 'month' ? 'type="month"' : 'inputmode="decimal"') + ' value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(ph || '') + '" autocomplete="off">' }
  var SAVED = '<p class="sub af-sv">💾 Saved in your Money section, so you never type it again. It keeps working for every future check, your budget and your portfolio.</p>';
  function Q(D, c, id) {
    var Mo = money(D);
    switch (id) {
      case 'what': return { t: 'What are you investing in?', s: 'Pick one. A few small questions follow, then your result.', h: chips('kind', KINDS.map(function (x) { return [x[0], x[1], x[2], x[3]] }), c.kind) + '<p class="sub" style="text-align:center;margin-top:12px">Prefer to go through it with Sam? <a href="#" data-wa="start" style="color:#F3C448;font-weight:800">💬 WhatsApp Sam</a></p>', auto: 1 };
      case 'stage': return { t: 'Off-plan or ready?', h: chips('stage', [['off', '🏗️', 'Off-plan', 'New launch, EOI or under construction'], ['ready', '🔑', 'Ready', 'Built, move in or rent now']], c.stage), auto: 1 };
      case 'use': return { t: 'To live in or to invest?', s: 'It changes how much a bank lends and whether rent counts.', h: chips('use', [['live', '🏡', 'To live in', 'My own home'], ['inv', '📈', 'To invest', 'Rent it out or sell later']], c.use), auto: 1 };
      case 'type': return { t: 'What type?', h: chips('type', [['apt', '🏢', 'Apartment', 'Studio to 4 bedrooms'], ['th', '🏘️', 'Townhouse', '2 to 5 bedrooms'], ['villa', '🏡', 'Villa', '3 bedrooms and more']], c.type, 3), auto: 1 };
      case 'size': return { t: 'What size?', h: chips('size', (SIZES[c.type] || SIZES.apt).map(function (x) { return [x[0], '', x[1], 'about ' + f(x[2]) + ' sq ft'] }), c.size), auto: 1 };
      case 'loc': return { t: 'Which location?', s: 'Type the community, e.g. JVC, Dubai South, Business Bay.', h: '<input class="in" id="af_q" autocomplete="off" placeholder="Search a community" value="' + esc(c.loc || '') + '"><div id="af_r" class="af-r"></div><button type="button" class="btn ghost full" data-skip="loc" style="margin-top:8px">Not decided yet</button>', search: 'loc' };
      case 'dev': return { t: 'Which developer?', h: '<input class="in" id="af_q" autocomplete="off" placeholder="Search a developer, e.g. Emaar, Danube" value="' + esc(c.dev || '') + '"><div id="af_r" class="af-r"></div><button type="button" class="btn ghost full" data-skip="dev" style="margin-top:8px">Not sure yet</button>', search: 'dev' };
      case 'proj': return { t: 'Which project?', s: 'From the Dubai Land Department project list and Sam\'s picks (⭐).', h: '<input class="in" id="af_q" autocomplete="off" placeholder="Search the project" value="' + esc(c.proj || '') + '"><div id="af_r" class="af-r"></div>' +
        '<button type="button" class="btn ghost full" data-new="1" style="margin-top:8px">🆕 Not on the list: new launch or EOI</button>' + (c.pj ? pjCard(c) : ''), search: 'proj' };
      case 'price': var est = estPrice(c);
        return { t: 'Price and size', h: '<label class="lbl" for="af_p">Price (AED)</label>' + inp('af_p', c.price || '', est ? 'about ' + f(est) : 'e.g. 1,200,000') + (est && !c.price ? '<p class="sub">Estimate: <b>' + A(est) + '</b> from the area\'s recent price per sq ft. Use the real price if you have it.</p>' : '') + (c.pj && c.pj.price ? '<p class="sub">⭐ Sam\'s published price: <b>' + esc(c.pj.price) + '</b>' + (c.pj.bed ? ' (' + esc(c.pj.bed) + ')' : '') + '</p>' : '') +
          '<label class="lbl" for="af_sq">Size (sq ft, optional)</label>' + inp('af_sq', c.sqft || '', 'about ' + f(sqft(c))) +
          (c.eoi ? '<label class="lbl" for="af_eo">EOI amount (AED)</label>' + inp('af_eo', c.eoiAmt || '', 'e.g. 50,000') + '<p class="sub">An EOI holds your place before the official launch. It usually counts towards the booking, and it\'s refunded if no unit is allocated.</p>' : '') +
          '<label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:700"><input type="checkbox" id="af_dw"' + (c.dldOff ? ' checked' : '') + ' style="width:20px;height:20px"> The developer pays the 4% DLD fee (launch offer)</label>' };
      case 'plan':
        if (c.stage === 'ready') return { t: 'How will you pay?', h: chips('mort', [['0', '💵', 'Cash', 'No mortgage'], ['1', '🏦', 'Mortgage', 'Up to ' + ltv(c) + '% from a bank']], c.mort ? '1' : '0') + mortHTML(c) };
        var tot = (+c.book || 0) + (+c.con || 0) + (+c.hand || 0) + (+c.post || 0);
        return { t: 'The payment plan', s: c.pj && c.pj.plan ? 'Published plan: ' + esc(c.pj.plan) : 'Pick the plan or type it in. It\'s in the brochure.', h: '<div class="af-pp">' + PRESET.map(function (p) { return '<button type="button" data-pre="' + p[0] + '" class="' + (c.pre === p[0] ? 'on' : '') + '">' + p[0] + '</button>' }).join('') + '</div>' +
          '<div class="grid2"><div><label class="lbl">Booking %</label>' + inp('af_b', c.book) + '</div><div><label class="lbl">During build %</label>' + inp('af_c', c.con) + '</div><div><label class="lbl">On handover %</label>' + inp('af_h', c.hand) + '</div><div><label class="lbl">Post-handover %</label>' + inp('af_po', c.post) + '</div></div>' +
          '<div class="grid2"><div><label class="lbl">Construction paid</label><select class="sel" id="af_ev">' + [[1, 'Every month'], [3, 'Every 3 months'], [6, 'Every 6 months']].map(function (x) { return '<option value="' + x[0] + '"' + (+c.every === x[0] ? ' selected' : '') + '>' + x[1] + '</option>' }).join('') + '</select></div><div><label class="lbl">Handover</label>' + inp('af_ho', c.ho || hoOf(c), '', 'month') + '</div></div>' +
          (+c.post ? '<label class="lbl">After-handover months</label>' + inp('af_pm', c.postM || 36) : '') + '<p class="sub" id="af_tot" style="font-weight:800;color:' + (tot === 100 ? '#3ce67a' : '#FFB547') + '">Adds up to ' + tot + '%' + (tot === 100 ? ' ✅' : ' (should be 100%)') + '</p>' +
          '<label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-weight:700"><input type="checkbox" id="af_mh"' + (c.mort ? ' checked' : '') + ' style="width:20px;height:20px"> Pay the handover amount with a mortgage</label>' + (c.mort ? mortHTML(c) : '') };
      case 'other': return { t: 'Price and how you\'ll pay', h: '<label class="lbl" for="af_p">Price (AED)</label>' + inp('af_p', c.price || '', 'e.g. 150,000') + chips('pay', [['cash', '💵', 'All at once', ''], ['inst', '🗓️', 'Instalments', ''], ['loan', '🏦', 'A loan', '']], c.pay || 'cash', 3) +
        (c.pay === 'inst' ? '<label class="lbl">Over how many months?</label>' + inp('af_im', c.instM || 12) : c.pay === 'loan' ? '<div class="grid2"><div><label class="lbl">Down payment %</label>' + inp('af_dp', c.dpp || 20) + '</div><div><label class="lbl">Years</label>' + inp('af_y', c.yrs || 5) + '</div><div><label class="lbl">Interest % a year</label>' + inp('af_r', c.rate || 6) + '</div></div>' : '') };
      case 'inc': return { t: 'Money coming in every month', s: 'Salary and other regular income, plus rent or dividends from what you own. Commission comes next.', h: lines('inc', Mo.inc.filter(function (x) { return !(window.PLM && PLM.pasLine && PLM.pasLine(x, D)) }), 'Monthly income', Mo.sal) + (Mo.pas ? '<p class="sub">➕ Passive income from what you own: <b>' + A(Mo.pas) + '</b> a month.</p>' : '') + SAVED };
      case 'com': return { t: 'Commission, bonus and other irregular money', s: Mo.comY ? 'Your deals in the last 12 months brought ' + A(Mo.comY) + ', about ' + A(Mo.comM) + ' a month.' : 'If you earn commission or bonuses, roughly how much a month on average?',
        h: (Mo.comY ? '' : '<label class="lbl">Average a month (AED)</label>' + inp('af_cm', c.comIn || '', 'e.g. 15,000')) + '<label class="lbl">How much of it should the check count on?</label>' + chips('comShare', [['0', '', 'None', 'Safest'], ['0.5', '', 'Half', 'Recommended'], ['1', '', 'All of it', 'Optimistic']], c.comShare == null ? '0.5' : c.comShare, 3) + '<p class="sub">The "safe" result never counts commission; the "likely" result counts this share.</p>' };
      case 'out': return { t: 'Money going out every month', s: 'Rent, bills, school, family, transport… plus loan and card payments.', h: lines('exp', Mo.expL, 'Monthly living costs', Mo.exp) + '<label class="lbl" style="margin-top:12px">Loans and cards (monthly payment · balance)</label>' + debts(Mo.debts) + SAVED };
      case 'cash': return { t: 'Cash you have now', s: 'Bank accounts and cash. Money set aside for other goals stays aside.', h: banks(Mo.bank) +
        '<label class="lbl" style="margin-top:12px">Keep untouched for emergencies</label>' + chips('resv', [['3', '', '3 months', ''], ['6', '', '6 months', 'Recommended'], ['12', '', '12 months', '']], c.resv || '6', 3) + '<p class="sub">' + A(Mo.exp + Mo.debt) + ' a month × these months' + (Mo.cush ? ' (or your cushion account, ' + A(Mo.cush) + ', if bigger)' : '') + ' is never used for the payments.</p>' + SAVED };
      case 'expect': return { t: 'Money you expect', s: 'Commission on its way, a bonus, gratuity, a sale, a loan repaid to you. Chunks that can pay a booking or the handover.', h: pend(Mo.pend) + SAVED };
    }
    return { t: '', h: '' };
  }
  function pjCard(c) { var p = c.pj; return '<div class="af-pj"><b>' + (p.pick ? '⭐ ' : '') + esc(p.n) + '</b><small>' + esc(clean(p.dev)) + (p.cm ? ' · ' + esc(p.cm) : '') + '</small><div>' + (p.eoi ? '<span class="af-tg" style="background:#FFB547">EOI phase</span>' : '') + (p.st ? '<span class="af-tg">' + esc(p.st) + (p.pct != null && p.pct !== '' ? ' · ' + Math.round(+p.pct) + '% built' : '') + '</span>' : '') + (p.end ? '<span class="af-tg">Handover ' + nice(String(p.end).slice(0, 7)) + '</span>' : '') + (p.psf ? '<span class="af-tg">AED ' + f(p.psf) + '/sq ft recently</span>' : '') + (p.price ? '<span class="af-tg">' + esc(p.price) + '</span>' : '') + '</div></div>' }
  function estPrice(c) { var s = sqft(c), p = c.pj && c.pj.psf ? c.pj.psf : DATA && c.loc ? (DATA.psfC[c.loc] || DATA.psfA[c.loc] || 0) : 0; return s && p ? Math.round(s * p / 10000) * 10000 : 0 }
  function mortHTML(c) { return '<div class="grid2"><div><label class="lbl">You are</label><select class="sel" id="af_who">' + [['res', 'A UAE resident'], ['nat', 'A UAE national'], ['nr', 'Not a UAE resident']].map(function (x) { return '<option value="' + x[0] + '"' + ((c.who || 'res') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>' }).join('') + '</select></div><div><label class="lbl">Rate % a year</label>' + inp('af_r', c.rate || 4.5) + '</div><div><label class="lbl">Years</label>' + inp('af_y', c.yrs || 25) + '</div><div><label class="lbl">&nbsp;</label><label style="display:flex;gap:6px;align-items:center;font-weight:700;padding-top:8px"><input type="checkbox" id="af_2nd"' + (c.second ? ' checked' : '') + '> Not my first property</label></div></div><p class="sub">Banks lend up to about <b>' + ltv(c) + '%</b> here (UAE Central Bank limit; the bank decides), and total loan payments can\'t pass 50% of your income.</p>' }
  function lines(k, L, def, tot) { return '<div data-lines="' + k + '">' + (L.length ? L.map(function (x, i) { return '<div class="af-ln"><input class="in" data-ln="' + i + '" data-f="n" value="' + esc(x.n || '') + '"><input class="in" data-ln="' + i + '" data-f="v" inputmode="decimal" value="' + (+x.v || '') + '" style="max-width:120px"></div>' }).join('') : '<div class="af-ln"><input class="in" data-ln="new0" data-f="n" value="' + def + '"><input class="in" data-ln="new0" data-f="v" inputmode="decimal" placeholder="AED a month" value="' + (tot || '') + '" style="max-width:120px"></div>') + '</div><button type="button" class="btn ghost sm" data-addln="' + k + '">＋ Add a line</button>' }
  function debts(L) { return '<div data-debts>' + L.map(function (x, i) { return '<div class="af-ln"><input class="in" data-db="' + i + '" data-f="n" value="' + esc(x.n || '') + '"><input class="in" data-db="' + i + '" data-f="pay" inputmode="decimal" value="' + (+x.pay || '') + '" placeholder="a month" style="max-width:92px"><input class="in" data-db="' + i + '" data-f="bal" inputmode="decimal" value="' + (+x.bal || '') + '" placeholder="balance" style="max-width:100px"></div>' }).join('') + '</div><button type="button" class="btn ghost sm" data-adddb="1">＋ Add a loan or card</button>' + (L.length ? '' : '<p class="sub">No loans or cards? Leave it empty.</p>') }
  function banks(L) { return '<div data-banks>' + (L.length ? L.map(function (x, i) { return '<div class="af-ln"><input class="in" data-bk="' + i + '" data-f="n" value="' + esc(x.n || '') + '"' + (x.gfund ? ' title="Set aside for a goal"' : '') + '><input class="in" data-bk="' + i + '" data-f="v" inputmode="decimal" value="' + (+x.v || '') + '" style="max-width:130px"></div>' + (x.gfund ? '<p class="sub" style="margin:-4px 0 6px">🎯 set aside for a goal: not used here</p>' : x.cush || /cushion|emergency/i.test(x.n || '') ? '<p class="sub" style="margin:-4px 0 6px">🛟 your cushion: kept as safety</p>' : '') }).join('') : '<div class="af-ln"><input class="in" data-bk="new0" data-f="n" value="My bank account"><input class="in" data-bk="new0" data-f="v" inputmode="decimal" placeholder="AED" style="max-width:130px"></div>') + '</div><button type="button" class="btn ghost sm" data-addbk="1">＋ Add an account</button>' }
  function pend(L) { return '<div data-pend>' + L.map(function (x, i) { return pendRow(x, i) }).join('') + '</div><button type="button" class="btn ghost sm" data-addpd="1">＋ Add money I expect</button>' + (L.length ? '' : '<p class="sub">Nothing expected? Leave it empty.</p>') }
  function pendRow(x, i) { return '<div class="af-pd"><input class="in" data-pd="' + i + '" data-f="n" value="' + esc(x.n || '') + '" placeholder="What, e.g. Commission from Golf Trails"><div class="af-ln"><input class="in" data-pd="' + i + '" data-f="amt" inputmode="decimal" value="' + (+x.amt || '') + '" placeholder="AED"><input class="in" type="month" data-pd="' + i + '" data-f="by" value="' + esc(String(x.by || '').slice(0, 7)) + '" title="Expected month"></div><select class="sel" style="width:100%" data-pd="' + i + '" data-f="sure">' + [['sure', '✅ Certain'], ['likely', '🤞 Likely'], ['hope', '🙏 Hoping']].map(function (o) { return '<option value="' + o[0] + '"' + ((x.sure || 'sure') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>' }).join('') + '</select></div>' }

  // ---------- saving the answers into the Money section ----------
  function store(D, el, id, c) {
    var g = function (s) { return [].slice.call(el.querySelectorAll(s)) }, M = D.money = D.money || {}, P = D.port = D.port || { assets: [], debts: [], snaps: [], set: {} }; P.assets = P.assets || []; P.debts = P.debts || []; P.set = P.set || {};
    var rows = function (attr, list, mk) { var by = {}; g('[' + attr + ']').forEach(function (i) { var k2 = i.getAttribute(attr); (by[k2] = by[k2] || {})[i.getAttribute('data-f')] = i.value }); Object.keys(by).forEach(function (k2) { var r = by[k2], x = /^new/.test(k2) ? null : list[+k2]; mk(r, x) }) };
    if (id === 'inc' || id === 'out') { var key = id === 'inc' ? 'inc' : 'exp', L = M[key] = M[key] || [], own = id === 'inc' ? L.filter(function (x) { return !(window.PLM && PLM.pasLine && PLM.pasLine(x, D)) }) : L;
      rows('data-ln', own, function (r, x) { var v = num(r.v), n = String(r.n || '').trim().slice(0, 50); if (x) { if (n) x.n = n; x.v = v } else if (v > 0) L.push(id === 'inc' ? { n: n || 'Monthly income', v: v, k: 'sal' } : { n: n || 'Monthly living costs', v: v }) }) }
    if (id === 'out') rows('data-db', P.debts, function (r, x) { var pay = num(r.pay), bal = num(r.bal), n = String(r.n || '').trim().slice(0, 50); if (x) { if (n) x.n = n; x.pay = pay; if (bal !== +x.bal) { x.bal = bal; x.base = bal; x.at = new Date().toISOString().slice(0, 10) } } else if (pay > 0 || bal > 0) P.debts.push({ n: n || 'Loan', cat: /card/i.test(n) ? 'card' : 'loan', bal: bal, base: bal, pay: pay, at: new Date().toISOString().slice(0, 10) }) });
    if (id === 'cash') rows('data-bk', P.assets.filter(function (a) { return a.cat === 'bank' }), function (r, x) { var v = num(r.v), n = String(r.n || '').trim().slice(0, 40); if (x) { if (n) x.n = n; x.v = v } else if (v > 0) P.assets.push({ n: n || 'My bank account', cat: 'bank', v: v, r: 2 }) });
    if (id === 'expect') { var S = P.set.pending = P.set.pending || []; rows('data-pd', S, function (r, x) { var a = num(r.amt), n = String(r.n || '').trim().slice(0, 60); if (x) { if (n) x.n = n; x.amt = a; x.by = r.by || ''; x.sure = r.sure || 'sure' } else if (a > 0) S.push({ n: n || 'Money expected', amt: a, by: r.by || '', sure: r.sure || 'sure' }) }); P.set.pending = S.filter(function (x) { return +x.amt > 0 }) }
    if (id === 'com' && el.querySelector('#af_cm')) c.comIn = num(el.querySelector('#af_cm').value);
  }

  // ---------- the screen ----------
  function css() { if (document.getElementById('afcss')) return; var s = document.createElement('style'); s.id = 'afcss';
    s.textContent = '.af-ov{position:fixed;inset:0;z-index:10150;background:#0B1630;overflow:auto;-webkit-overflow-scrolling:touch;color:#E9EEF8;font-family:Montserrat,system-ui,sans-serif}.af-in{max-width:560px;margin:0 auto;padding:0 14px 120px}' +
      '.af-top{position:sticky;top:0;z-index:3;display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 0 8px;background:#0B1630}.af-top .af-pg{flex:1;height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.af-top .af-pg i{display:block;height:100%;background:linear-gradient(90deg,#D4AF37,#F3C448);border-radius:99px;transition:width .4s}' +
      '.af-b{width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;font-size:17px;flex:none}' +
      '.af-h{font:900 24px/1.2 Montserrat,system-ui;margin:16px 0 4px}.af-k{font:800 11px Montserrat;letter-spacing:.12em;text-transform:uppercase;color:#F3C448}' +
      '.af-ch{display:grid;gap:8px;margin:12px 0}.af-ch button{text-align:left;padding:14px 12px;border-radius:16px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:inherit;font-family:inherit;min-height:64px}.af-ch button.on{border-color:#F3C448;background:rgba(243,196,72,.16);box-shadow:0 0 0 2px rgba(243,196,72,.35) inset}' +
      '.af-ch i{font-style:normal;font-size:24px;display:block;margin-bottom:4px}.af-ch b{display:block;font:800 15px Montserrat}.af-ch small{display:block;font:600 11.5px Montserrat;opacity:.75;margin-top:2px}' +
      '.af-r{margin-top:6px}.af-r button{display:block;width:100%;text-align:left;padding:11px 12px;margin:4px 0;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:700 14px Montserrat}.af-r button small{display:block;font:600 11.5px Montserrat;opacity:.7}' +
      '.af-pj{margin-top:10px;padding:12px;border-radius:14px;border:1px solid rgba(243,196,72,.5);background:rgba(243,196,72,.08)}.af-pj b{display:block;font-size:16px}.af-pj small{display:block;opacity:.75;margin:2px 0 6px}.af-tg{display:inline-block;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.12);font:800 11px Montserrat;margin:2px 4px 2px 0;color:inherit}' +
      '.af-pp{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.af-pp button{padding:9px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit;font:800 13px Montserrat}.af-pp button.on{background:#F3C448;color:#0E1F3D;border-color:#F3C448}' +
      '.af-ln{display:flex;gap:6px;margin:6px 0}.af-ln .in{min-width:0;flex:1}.af-pd{padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.12);margin:6px 0}.af-sv{font-size:12px!important;margin-top:12px!important;opacity:.85}' +
      '.af-nx{position:fixed;left:0;right:0;bottom:0;z-index:4;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(0deg,#0B1630 70%,rgba(11,22,48,0))}.af-nx .btn{max-width:560px;margin:0 auto;display:block;width:100%}' +
      '.af-v{border-radius:20px;padding:16px;margin:12px 0;border:2px solid}.af-v b.t{display:block;font:900 22px Montserrat;margin-bottom:4px}.af-kp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.af-kp div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px}.af-kp b{display:block;font:900 19px Montserrat}.af-kp small{display:block;font:700 11px Montserrat;opacity:.75}' +
      '.af-cd{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:14px;margin:12px 0}.af-cd h3{font:900 17px Montserrat;margin:0 0 8px}.af-row{display:flex;align-items:center;gap:8px;margin:7px 0;font-size:13.5px}.af-row span{width:120px;flex:none;font-weight:700}.af-row .bar{flex:1;height:14px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}.af-row .bar i{display:block;height:100%;border-radius:99px}.af-row b{width:90px;text-align:right;flex:none}' +
      '.af-u{font-size:30px;letter-spacing:4px;margin:6px 0}.af-u i{font-style:normal;opacity:.22}.af-tbl{width:100%;border-collapse:collapse;font-size:13px}.af-tbl td{padding:6px 4px;border-top:1px solid rgba(255,255,255,.1)}.af-tbl td:last-child{text-align:right;font-weight:800}';
    document.head.appendChild(s) }
  function open(D, k, pre, toEnd) {
    css(); D.aff = D.aff || { h: [] }; var c = D.aff.c && !pre ? D.aff.c : (D.aff.c = Object.assign({ resv: '6', comShare: '0.5' }, pre || {})), i = toEnd ? 99 : 0;
    var o = document.getElementById('afov'); if (o) o.remove(); o = document.createElement('div'); o.id = 'afov'; o.className = 'af-ov'; document.body.appendChild(o);
    var save = function () { try { k.save() } catch (e) {} };
    var draw = function () {
      var S = steps(c); if (i >= S.length) i = S.length - 1; var id = S[i];
      if (/^(loc|dev|proj|price)$/.test(id) && !DATA) { o.innerHTML = '<div class="af-in"><p class="af-h" style="text-align:center;margin-top:30vh">⏳ Loading the project list…</p></div>'; load(draw); return }
      if (id === 'result') return result();
      var q = Q(D, c, id), pct = Math.round(i / (S.length - 1) * 100);
      o.innerHTML = '<div class="af-in"><div class="af-top"><button class="af-b" id="afbk" aria-label="Back"' + (i ? '' : ' style="visibility:hidden"') + '>←</button><div class="af-pg"><i style="width:' + pct + '%"></i></div><button class="af-b" id="afx" aria-label="Close">✕</button></div>' +
        '<div class="af-k">🧮 Check my affordability' + (c.kind ? ' · ' + (i + 1) + ' of ' + (S.length - 1) : '') + '</div><div class="af-h">' + q.t + '</div>' + (q.s ? '<p class="sub">' + q.s + '</p>' : '') + '<div id="afq">' + q.h + '</div></div>' +
        (q.auto ? '' : '<div class="af-nx"><button class="btn" id="afnx">Continue →</button></div>');
      var el = o.querySelector('#afq');
      o.querySelector('#afx').onclick = function () { o.remove() };
      o.querySelector('#afbk').onclick = function () { if (!i) { o.remove(); return } i--; draw(); o.scrollTop = 0 };
      var nx = function () { i++; save(); draw(); o.scrollTop = 0 };
      [].forEach.call(el.querySelectorAll('[data-ck]'), function (b) { b.onclick = function () { var key = b.getAttribute('data-ck'), v = b.getAttribute('data-cv');
        if (key === 'kind' && c.kind !== v) { var keep = { resv: c.resv, comShare: c.comShare, comIn: c.comIn }; Object.keys(c).forEach(function (x) { delete c[x] }); Object.assign(c, keep) }
        if (key === 'mort') { c.mort = v === '1'; draw(); return } if (key === 'pay') { c.pay = v; draw(); return }
        if (key === 'type' && c.type !== v) delete c.size; c[key] = v;
        if (q.auto) nx(); else draw() } });
      var wa = el.querySelector('[data-wa]'); if (wa) wa.onclick = function (e) { e.preventDefault(); openWA('Hi Sam, I\'d like help checking what property I can afford.') };
      [].forEach.call(el.querySelectorAll('[data-skip]'), function (b) { b.onclick = function () { delete c[b.getAttribute('data-skip')]; if (b.getAttribute('data-skip') === 'dev') { delete c.pj } nx() } });
      if (q.search) search(el, q.search, nx);
      var nb = el.querySelector('[data-new]'); if (nb) nb.onclick = function () { var nm = (el.querySelector('#af_q').value || '').trim(); c.proj = nm || 'New launch'; c.eoi = true; c.pj = { n: c.proj, dev: c.dev || '', cm: c.loc || '', eoi: 1 }; draw(); setTimeout(function () { var t = o.querySelector('.af-pj'); if (t) t.insertAdjacentHTML('afterend', '<p class="sub">🧪 New launches aren\'t on the DLD list yet. Before paying an EOI, run the project through Sam\'s <a href="/checklist/?project=' + encodeURIComponent(c.proj) + '" target="_blank" rel="noopener" style="color:#F3C448;font-weight:800">Off-Plan Stress Test</a> (20 checks).</p>') }, 0) };
      [].forEach.call(el.querySelectorAll('[data-pre]'), function (b) { b.onclick = function () { var p = PRESET.filter(function (x) { return x[0] === b.getAttribute('data-pre') })[0]; c.pre = p[0]; c.book = p[1]; c.con = p[2]; c.hand = p[3]; c.post = p[4]; if (p[5]) c.postM = p[5]; draw() } });
      var tw = function (id2, key, isNum) { var e2 = el.querySelector(id2); if (e2) e2.oninput = e2.onchange = function () { c[key] = isNum ? num(e2.value) : e2.value; if (/^(book|con|hand|post)$/.test(key)) { delete c.pre; var t = (+c.book || 0) + (+c.con || 0) + (+c.hand || 0) + (+c.post || 0), te = el.querySelector('#af_tot'); if (te) { te.textContent = 'Adds up to ' + t + '%' + (t === 100 ? ' ✅' : ' (should be 100%)'); te.style.color = t === 100 ? '#3ce67a' : '#FFB547' } } } };
      tw('#af_p', 'price', 1); tw('#af_sq', 'sqft', 1); tw('#af_eo', 'eoiAmt', 1); tw('#af_b', 'book', 1); tw('#af_c', 'con', 1); tw('#af_h', 'hand', 1); tw('#af_po', 'post', 1); tw('#af_ev', 'every', 1); tw('#af_ho', 'ho'); tw('#af_pm', 'postM', 1); tw('#af_r', 'rate', 1); tw('#af_y', 'yrs', 1); tw('#af_who', 'who'); tw('#af_im', 'instM', 1); tw('#af_dp', 'dpp', 1);
      var cb = function (id2, key, redraw) { var e2 = el.querySelector(id2); if (e2) e2.onchange = function () { c[key] = e2.checked; if (redraw) draw() } }; cb('#af_dw', 'dldOff'); cb('#af_mh', 'mort', 1); cb('#af_2nd', 'second', 1);
      var who = el.querySelector('#af_who'); if (who) who.onchange = function () { c.who = who.value; draw() };
      var al = el.querySelector('[data-addln]'); if (al) al.onclick = function () { var box = el.querySelector('[data-lines]'), n = box.querySelectorAll('.af-ln').length; box.insertAdjacentHTML('beforeend', '<div class="af-ln"><input class="in" data-ln="new' + n + '" data-f="n" placeholder="What"><input class="in" data-ln="new' + n + '" data-f="v" inputmode="decimal" placeholder="AED a month" style="max-width:120px"></div>') };
      var ad = el.querySelector('[data-adddb]'); if (ad) ad.onclick = function () { var box = el.querySelector('[data-debts]'), n = box.children.length; box.insertAdjacentHTML('beforeend', '<div class="af-ln"><input class="in" data-db="new' + n + '" data-f="n" placeholder="e.g. Car loan"><input class="in" data-db="new' + n + '" data-f="pay" inputmode="decimal" placeholder="a month" style="max-width:92px"><input class="in" data-db="new' + n + '" data-f="bal" inputmode="decimal" placeholder="balance" style="max-width:100px"></div>') };
      var ab = el.querySelector('[data-addbk]'); if (ab) ab.onclick = function () { var box = el.querySelector('[data-banks]'), n = box.querySelectorAll('.af-ln').length; box.insertAdjacentHTML('beforeend', '<div class="af-ln"><input class="in" data-bk="new' + n + '" data-f="n" placeholder="Account name"><input class="in" data-bk="new' + n + '" data-f="v" inputmode="decimal" placeholder="AED" style="max-width:130px"></div>') };
      var ap = el.querySelector('[data-addpd]'); if (ap) ap.onclick = function () { var box = el.querySelector('[data-pend]'); box.insertAdjacentHTML('beforeend', pendRow({}, 'new' + box.children.length)) };
      var nxb = o.querySelector('#afnx'); if (nxb) nxb.onclick = function () {
        if ((id === 'price' || id === 'other') && !(+c.price > 0)) { var pe = el.querySelector('#af_p'); if (pe) { pe.focus(); pe.style.borderColor = '#ff6b6b' } return }
        if (id === 'plan' && c.stage !== 'ready') { var t = (+c.book || 0) + (+c.con || 0) + (+c.hand || 0) + (+c.post || 0); if (t !== 100) { var te = el.querySelector('#af_tot'); if (te) te.style.transform = 'scale(1.05)'; return } if (!c.ho) c.ho = c.pj && c.pj.end && String(c.pj.end).slice(0, 7) > ym(new Date()) ? String(c.pj.end).slice(0, 7) : addM(ym(new Date()), 36) }
        store(D, el, id, c); nx() };
      if (id === 'plan' && c.stage !== 'ready' && c.book == null) { var pp = PRESET[0]; c.book = pp[1]; c.con = pp[2]; c.hand = pp[3]; c.post = pp[4]; c.pre = pp[0];
        var pub = String((c.pj && c.pj.plan) || ''), g1 = function (re) { var m2 = pub.match(re); return m2 ? +m2[1] : null }, dc = g1(/(\d+)\s*%\s*during/i), oh = g1(/(\d+)\s*%\s*on\s*handover/i), ph = g1(/(\d+)\s*%\s*post/i), bk = g1(/(\d+)\s*%\s*(?:booking|down)/i);
        if (dc != null || oh != null) { c.book = bk != null ? bk : 10; c.con = Math.max(0, (dc || 0) - (bk != null ? 0 : c.book)); c.hand = oh || 0; c.post = ph || 0; if (c.book + c.con + c.hand + c.post !== 100) c.con = Math.max(0, 100 - c.book - c.hand - c.post); delete c.pre } if (!c.ho && c.pj && c.pj.end && String(c.pj.end).slice(0, 7) > ym(new Date())) c.ho = String(c.pj.end).slice(0, 7); draw() }
    };
    function search(el, kind, nx) {
      var inp2 = el.querySelector('#af_q'), box = el.querySelector('#af_r');
      var paint = function () { var q = inp2.value.trim(), out = [];
        if (kind === 'loc') out = DATA.cms.filter(function (x) { return match(x, q) }).slice(0, 8).map(function (x) { var p = DATA.psfC[x] || DATA.psfA[x]; return [x, x, p ? 'about AED ' + f(p) + ' per sq ft recently' : ''] });
        if (kind === 'dev') out = DATA.devs.filter(function (x) { return match(x, q) }).slice(0, 8).map(function (x) { return [x, clean(x), ''] });
        if (kind === 'proj') { var dvq = c.dev ? clean(c.dev).toLowerCase().split(' ')[0] : '', inLoc = function (p) { return !c.loc || match(p.cm + ' ' + p.ar, c.loc) }, byDev = function (p) { return !dvq || String(p.dev).toLowerCase().indexOf(dvq) >= 0 };
          var pk = DATA.picks.filter(function (p) { return match(p.n + ' ' + p.dev + ' ' + p.cm, q) && (q || byDev(p)) }).map(function (p) { return { p: p, s: '⭐ ' } });
          var L2 = DATA.P.filter(function (p) { return !/finished/i.test(p.st) || c.stage === 'ready' }).filter(function (p) { return q ? match(p.n + ' ' + p.dev + ' ' + p.cm, q) : byDev(p) && inLoc(p) }).slice(0, 40).sort(function (a, b) { return byDev(b) - byDev(a) || inLoc(b) - inLoc(a) }).map(function (p) { return { p: p, s: '' } });
          out = pk.concat(L2).slice(0, 10).map(function (x, j) { return ['#' + j, x.s + x.p.n, clean(x.p.dev) + (x.p.cm ? ' · ' + x.p.cm : '') + (x.p.eoi ? ' · EOI' : x.p.st ? ' · ' + x.p.st : ''), x.p] }) }
        box.innerHTML = out.length ? out.map(function (x, j) { return '<button type="button" data-pk="' + j + '">' + esc(x[1]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</button>' }).join('') : (q ? '<p class="sub">Nothing found. Check the spelling' + (kind === 'proj' ? ', or tap "new launch or EOI".' : '.') + '</p>' : '');
        [].forEach.call(box.querySelectorAll('[data-pk]'), function (b) { b.onclick = function () { var x = out[+b.getAttribute('data-pk')];
          if (kind === 'loc') { c.loc = x[0]; nx() } else if (kind === 'dev') { c.dev = x[0]; nx() }
          else { var p = x[3]; c.proj = p.n; c.pj = { n: p.n, dev: p.dev, cm: p.cm, st: p.st, pct: p.pct, end: p.end, psf: p.psf, pick: p.pick, eoi: p.eoi, price: p.price, plan: p.plan, bed: p.bed, pn: p.pn }; c.eoi = !!p.eoi; if (!c.dev) c.dev = p.dev; if (!c.loc && p.cm) c.loc = p.cm; draw() } } }) };
      inp2.oninput = paint; paint(); if (!c.pj) setTimeout(function () { try { inp2.focus() } catch (e) {} }, 60);
    }
    function result() {
      var s = run(D, c, 1, 'safe'), l = run(D, c, 1, 'likely'), nS = units(D, c, 'safe'), nL = units(D, c, 'likely'), Mo = s.Mo, isRE = c.kind === 're';
      var V = s.min >= 0 ? ['✅ You can afford it', 'Even without commission or uncertain money, the plan stays covered every month and your emergency money stays untouched.', '#3ce67a']
        : l.min >= 0 ? ['🟡 Affordable if the likely money comes', 'It works with ' + (l.com ? 'part of your commission' : '') + (l.com && Mo.pend.length ? ' and ' : '') + (Mo.pend.length ? 'the money you expect' : '') + '. Without it you\'d be short ' + A(-s.min) + ' around ' + nice(s.minM) + '.', '#F3C448']
          : ['🔴 Not yet: you\'d be short ' + A(-l.min), 'The lowest point is ' + nice(l.minM) + '. See below what would make it work.', '#ff6b6b'];
      var L = s.L, now = ym(new Date()), up = L.filter(function (x) { return x.m <= addM(now, c.eoi ? 1 : 0) }).reduce(function (t, x) { return t + x.v }, 0), con = L.filter(function (x) { return x.w === 'Construction' }), conAvg = con.length ? con.reduce(function (t, x) { return t + x.v }, 0) / Math.max(1, mDiff(now, s.ho)) : 0;
      var hand = L.filter(function (x) { return /^Handover/.test(x.w) }).reduce(function (t, x) { return t + x.v }, 0), after = L.filter(function (x) { return x.w === 'Mortgage' || x.w === 'Post-handover' || x.w === 'Loan' })[0];
      var inc = Mo.sal + Mo.pas, dbr = after && after.w === 'Mortgage' && inc ? (after.v + Mo.debt) / inc : null, idle = Math.max(0, Math.round(Math.min(s.min, l.min) / 5000) * 5000);
      var fix = []; if (l.min < 0) { var mp = maxPrice(D, c, 'likely'); if (mp > 50000) fix.push(['💰 A lower price fits', 'With this plan, a price up to <b>' + A(mp) + '</b> works' + (sqft(c) && c.price ? ' (about ' + f(sqft(c) * mp / c.price) + ' sq ft at this price per sq ft)' : '') + '.']);
        var mo = s.base > 0 ? Math.ceil(-l.min / (s.base + l.com)) : 0; if (mo && mo <= 36) fix.push(['⏳ Save first', 'At ' + A(s.base + l.com) + ' a month left over, about <b>' + mo + ' month' + (mo === 1 ? '' : 's') + '</b> of saving closes the gap. Then book.']); else if (mo) fix.push(['⏳ The gap is too big to save for', 'It would take more than 3 years of saving at your current pace. A lower price or a post-handover plan is the faster way.']);
        if (isRE && c.stage !== 'ready' && !(+c.post)) { var pc = Object.assign({}, c, { book: 10, con: 30, hand: 10, post: 50, postM: 36 }); if (run(D, pc, 1, 'likely').min >= 0) fix.push(['🗓️ A post-handover plan', 'A 10 / 30 / 10 / 50% plan (50% over 3 years after handover) <b>would work</b> with your money. Ask Sam for projects with this kind of plan.']) }
        if (isRE && !c.mort && (c.stage === 'ready' || +c.hand >= 20)) { var mc = Object.assign({}, c, { mort: true }); if (run(D, mc, 1, 'likely').min >= 0) fix.push(['🏦 A mortgage ' + (c.stage === 'ready' ? '' : 'at handover'), 'Paying ' + (c.stage === 'ready' ? 'with' : 'the handover with') + ' a bank loan <b>would work</b>, if a bank approves it.']) } }
      var chart = cashChart(s, l), N = Math.max(nS, nL);
      o.innerHTML = '<div class="af-in"><div class="af-top"><button class="af-b" id="afbk" aria-label="Back">←</button><div class="af-pg"><i style="width:100%"></i></div><button class="af-b" id="afx" aria-label="Close">✕</button></div>' +
        '<div class="af-k">🧮 Your affordability check</div><div class="af-h">' + esc(title(c)) + '</div><p class="sub">' + A(c.price) + (isRE ? ' · ' + (c.stage === 'ready' ? 'ready' : 'off-plan') + (c.eoi ? ' · EOI phase' : '') + (c.stage !== 'ready' && isRE ? ' · handover ' + nice(s.ho) : '') : '') + '</p>' +
        '<div class="af-v" style="border-color:' + V[2] + ';background:' + V[2] + '1f"><b class="t" style="color:' + V[2] + '">' + V[0] + '</b><p style="margin:0">' + V[1] + '</p></div>' +
        '<div class="af-kp"><div><small>Needed now' + (c.eoi ? ' (EOI + booking)' : '') + '</small><b>' + A(up) + '</b></div>' + (con.length ? '<div><small>During construction</small><b>' + A(conAvg) + '</b><small>a month on average</small></div>' : '') + (hand ? '<div><small>At handover ' + nice(s.ho) + '</small><b>' + A(hand) + '</b></div>' : '') + (after ? '<div><small>' + (after.w === 'Mortgage' ? 'Mortgage' : after.w) + '</small><b>' + A(after.v) + '</b><small>a month</small></div>' : '') + '<div><small>Cash you can use now</small><b>' + A(Math.max(0, s.start)) + '</b><small>after keeping ' + A(s.resv) + ' safe</small></div><div><small>Left over every month</small><b style="color:' + (s.base >= 0 ? '#3ce67a' : '#ff6b6b') + '">' + A(s.base) + '</b><small>before commission</small></div></div>' +
        '<div class="af-cd"><h3>💸 Your month: in and out</h3>' + flowBars(Mo, l, conAvg) + '</div>' +
        '<div class="af-cd"><h3>📈 Your cash, month by month</h3>' + chart + '<p class="sub" style="font-size:12px">Money you can use, above what you keep safe. Below the line = you\'d have to dip into your emergency money. Gold = likely case, blue = safe case.</p></div>' +
        '<div class="af-cd"><h3>🏠 How many like this could you carry?</h3><div class="af-u">' + [1, 2, 3, 4, 5].map(function (u) { return u <= N ? '🏠' : '<i>🏠</i>' }).join('') + '</div><p style="margin:0">' + (nS ? '<b>' + nS + '</b> on your safe numbers' : 'None on your safe numbers') + (nL > nS ? ', <b>' + nL + '</b> if the likely money comes' : '') + '.' + (N >= 2 ? ' You could spread across ' + N + ' units of this size instead of one bigger one.' : '') + '</p></div>' +
        (dbr != null ? '<div class="af-cd"><h3>🏦 The bank\'s test</h3><p style="margin:0">Loan payments would be <b style="color:' + (dbr <= 0.5 ? '#3ce67a' : '#ff6b6b') + '">' + Math.round(dbr * 100) + '%</b> of your regular income. UAE banks allow up to 50%. ' + (dbr <= 0.5 ? 'You pass.' : 'A bank would likely say no at this amount.') + '</p></div>' : '') +
        (fix.length ? '<div class="af-cd" style="border-color:rgba(60,230,122,.45)"><h3>🛠️ What would make it work</h3>' + fix.map(function (x) { return '<p><b>' + x[0] + '</b><br>' + x[1] + '</p>' }).join('') + '</div>' : '') +
        (idle >= 20000 ? '<div class="af-cd" style="border-color:rgba(243,196,72,.6)"><h3>💡 Money sitting idle: ' + A(idle) + '</h3><p>Even at the tightest month of this plan, ' + A(idle) + ' of your cash is never needed. Idle cash loses about 3% a year to inflation. It could pay the booking of a second unit or go into something that pays you every month.</p><button class="btn full" id="afidle">💬 Ask Sam how to put it to work</button></div>' : '') +
        '<div class="af-cd"><h3>🗓️ Your payment schedule</h3><table class="af-tbl">' + sched(L, s.ho) + '</table></div>' +
        (isRE ? '<div class="af-cd"><h3>✅ Before you pay</h3>' + (c.stage !== 'ready' ? '<p>🧪 <b>Is the project sound?</b> Run it through Sam\'s 20-check Off-Plan Stress Test: developer, escrow, location, price, rent, exit.</p><a class="btn ghost full" href="/checklist/?project=' + encodeURIComponent(c.proj || '') + '" target="_blank" rel="noopener">🧪 Open the Off-Plan Stress Test</a>' : '') +
          '<p style="margin-top:12px">🪔 <b>Is it a good time?</b> For those who follow Shubh Muhurat: the good days and hours to pay the booking or sign.</p><button class="btn ghost full" id="afmu">🪔 Good time to book</button></div>' : '') +
        '<div class="grid2" style="margin-top:12px"><button class="btn" id="afsam">📩 Send my enquiry to Sam</button><button class="btn ghost" id="afnew">🔁 Check another</button></div>' +
        '<p class="sub" style="font-size:11.5px;margin-top:14px">An estimate from the numbers in your Planner, not financial advice. DLD 4% and about AED 4,500 in registration fees are included' + (sqft(c) && isRE ? '; service charges are estimated at AED ' + (c.type === 'apt' ? 16 : 6) + ' per sq ft a year after handover' : '') + (c.use === 'inv' ? '; rent (likely case only) at 6% a year before costs' : '') + '. Banks decide mortgages. Payment dates follow the developer\'s plan.</p></div>';
      o.querySelector('#afx').onclick = function () { o.remove() };
      o.querySelector('#afbk').onclick = function () { i--; draw(); o.scrollTop = 0 };
      o.querySelector('#afnew').onclick = function () { D.aff.c = { resv: c.resv, comShare: c.comShare }; open(D, k) };
      var msg = function (extra) { return 'Hi Sam, I checked my affordability in the Wealth Path Planner.\n' + title(c) + (c.proj ? ' · ' + c.proj : '') + '\nPrice: ' + A(c.price) + (isRE && c.stage !== 'ready' ? '\nPlan: ' + c.book + '/' + c.con + '/' + c.hand + (+c.post ? '/' + c.post : '') : '') + '\nResult: ' + V[0].replace(/^[^\w]+/, '') + (extra ? '\n' + extra : '') + '\nCan you check availability and the latest price?' };
      o.querySelector('#afsam').onclick = function () { openWA(msg()) };
      var ib = o.querySelector('#afidle'); if (ib) ib.onclick = function () { openWA(msg('I also have about ' + A(idle) + ' sitting idle. What could I put it into for passive income?')) };
      var mu = o.querySelector('#afmu'); if (mu) mu.onclick = function () { if (window.MONEY && MONEY.astro) MONEY.astro(D, k, c.eoi || c.stage !== 'ready' ? 'book' : 'prop'); else if (window.PLGO) PLGO('astro') };
      var h = D.aff.h = D.aff.h || [], rec = { at: new Date().toISOString().slice(0, 10), t: title(c), p: c.proj || '', price: +c.price || 0, v: V[0], n: N, c: JSON.parse(JSON.stringify(c)) };
      if (!h[0] || h[0].t !== rec.t || h[0].price !== rec.price || h[0].at !== rec.at) h.unshift(rec); else h[0] = rec; if (h.length > 12) h.length = 12; D.aff.idle = idle; save();
      if (!D.aff.askAt || Date.now() - D.aff.askAt > 864e5) setTimeout(function () { if (!document.getElementById('afov')) return; D.aff.askAt = Date.now(); save(); pop(D, c, msg, idle) }, 4500);
    }
    draw();
  }
  function title(c) { if (c.kind !== 're') { var k2 = KINDS.filter(function (x) { return x[0] === c.kind })[0]; return k2 ? k2[1] + ' ' + k2[2] : 'Purchase' } var sz = (SIZES[c.type] || []).filter(function (x) { return x[0] === c.size })[0]; return (sz ? (sz[0] === 'st' ? 'Studio' : sz[1].replace(' bedrooms', 'BR').replace(' bedroom', 'BR').replace('7+BR', '7BR+')) + ' ' : '') + ({ apt: 'apartment', th: 'townhouse', villa: 'villa' }[c.type] || 'property') + (c.loc ? ' in ' + c.loc : '') }
  function sched(L, ho) { var g = {}, ord = []; L.forEach(function (x) { var key = /Construction|Mortgage|Post-handover|Loan|Instalment/.test(x.w) ? x.w : x.m + x.w; if (!g[key]) { g[key] = { w: x.w, m1: x.m, m2: x.m, v: 0, n: 0, each: x.v }; ord.push(key) } g[key].m2 = x.m; g[key].v += x.v; g[key].n++ });
    return ord.map(function (k2) { var x = g[k2]; return '<tr><td>' + esc(x.w) + '<br><small style="opacity:.7">' + (x.n > 1 ? x.n + ' × ' + A(x.each) + ' · ' + nice(x.m1) + ' – ' + nice(x.m2) : nice(x.m1)) + '</small></td><td>' + A(x.v) + '</td></tr>' }).join('') }
  function flowBars(Mo, l, conAvg) { var R = [['💼 Salary & income', Mo.sal, '#4DA3FF'], ['🏠 Passive income', Mo.pas, '#3CE6D2'], ['🤝 Commission counted', l.com, '#7CF29C'], ['🧾 Living costs', -Mo.exp, '#FF9F5A'], ['💳 Loans & cards', -Mo.debt, '#ff6b6b'], ['🏗️ This plan (avg)', -conAvg, '#F3C448']].filter(function (x) { return x[1] }), mx = Math.max.apply(null, R.map(function (x) { return Math.abs(x[1]) }).concat([1]));
    var net = Mo.sal + Mo.pas + l.com - Mo.exp - Mo.debt - conAvg;
    return R.map(function (x) { return '<div class="af-row"><span>' + x[0] + '</span><div class="bar"><i style="width:' + Math.abs(x[1]) / mx * 100 + '%;background:' + x[2] + '"></i></div><b style="color:' + (x[1] < 0 ? '#ffb3b3' : '#b9f5cc') + '">' + (x[1] < 0 ? '−' : '+') + K(Math.abs(x[1])) + '</b></div>' }).join('') + '<p style="margin:8px 0 0;font-weight:800">Left each month during construction: <span style="color:' + (net >= 0 ? '#3ce67a' : '#ff6b6b') + '">' + (net < 0 ? '−' : '') + A(Math.abs(net)) + '</span></p>' }
  function cashChart(s, l) {
    var W = 600, H = 200, R1 = s.R, R2 = l.R, n = R1.length, all = R1.concat(R2).map(function (x) { return x.b }), mx = Math.max.apply(null, all.concat([1])), mn = Math.min.apply(null, all.concat([0])), sc = (H - 30) / Math.max(1, mx - mn), y = function (v) { return 10 + (mx - v) * sc }, x = function (i) { return i / Math.max(1, n - 1) * W };
    var path = function (R) { return R.map(function (r, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r.b).toFixed(1) }).join(' ') }, hi = R1.findIndex ? R1.findIndex(function (r) { return r.m === s.ho }) : -1;
    var lab = R1.filter(function (r, i) { return i % 6 === 0 }).map(function (r) { var i = R1.indexOf(r); return '<text x="' + Math.min(W - 20, x(i) + 2) + '" y="' + (H - 4) + '" font-size="10" fill="#8A97AD" font-family="Montserrat">' + nice(r.m).replace(' 20', " '") + '</text>' }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block"><rect x="0" y="' + y(0) + '" width="' + W + '" height="' + Math.max(0, H - 20 - y(0)) + '" fill="rgba(255,107,107,.12)"/><line x1="0" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#ff6b6b" stroke-dasharray="4 4"/>' +
      (hi > 0 ? '<line x1="' + x(hi) + '" x2="' + x(hi) + '" y1="6" y2="' + (H - 18) + '" stroke="#3CE6D2" stroke-dasharray="3 3"/><text x="' + (x(hi) + 4) + '" y="16" font-size="10" fill="#3CE6D2" font-family="Montserrat" font-weight="800">🔑 handover</text>' : '') +
      '<path d="' + path(R1) + '" fill="none" stroke="#4DA3FF" stroke-width="2.5"/><path d="' + path(R2) + '" fill="none" stroke="#F3C448" stroke-width="3"/>' + lab + '<text x="4" y="' + (y(mx) + 12) + '" font-size="10" fill="#A9B8D2" font-family="Montserrat">AED ' + K(mx) + '</text>' + (mn < 0 ? '<text x="4" y="' + (y(mn) - 4) + '" font-size="10" fill="#ff9b9b" font-family="Montserrat">AED ' + K(mn) + '</text>' : '') + '</svg>' }
  function openWA(t) { var u = 'https://wa.me/' + WA() + '?text=' + encodeURIComponent(t); try { window.open(u, '_blank') } catch (e) { location.href = u } }
  function pop(D, c, msg, idle) {   // after the result: one gentle offer to send the enquiry to Sam (at most once a day)
    var m = document.createElement('div'); m.className = 'ob-wel'; m.style.cssText = 'position:fixed;inset:0;z-index:10160;background:rgba(3,8,20,.7);display:flex;align-items:flex-end;justify-content:center;padding:12px';
    m.innerHTML = '<div class="card" style="max-width:440px;width:100%;margin:0 0 10px"><div class="h2">📩 Want Sam to check this one?</div><p class="sub">He can confirm availability, the latest price and payment plan' + (c.proj ? ' for ' + esc(c.proj) : '') + (idle >= 20000 ? ', and what your idle money could do' : '') + '. Nothing is sent until you press send in WhatsApp.</p><button class="btn full" id="afps">💬 Send on WhatsApp</button><button class="btn ghost full" id="afpn" style="margin-top:6px">Not now</button></div>';
    document.body.appendChild(m); m.querySelector('#afpn').onclick = function () { m.remove() }; m.onclick = function (e) { if (e.target === m) m.remove() };
    m.querySelector('#afps').onclick = function () { m.remove(); openWA(msg(idle >= 20000 ? 'I also have about ' + A(idle) + ' sitting idle.' : '')) };
  }
  // the card in Money › Invest
  function card(D) { var h = ((D.aff || {}).h) || [], Mo = money(D), resv = Math.max(Mo.cush, (Mo.exp + Mo.debt) * 6), idle = Math.max(0, Mo.cash - Mo.gfund - resv);
    return '<div class="h2">🧮 Check my affordability</div><p class="sub">Thinking of buying a property, land, gold or a business? Answer a few small questions and see if your money carries the whole payment plan, month by month, and how many units you could carry.</p>' +
      (idle >= 50000 && Mo.exp ? '<div class="stat" style="margin:8px 0;text-align:left"><b style="color:#F3C448">💡 ' + A(Math.floor(idle / 1000) * 1000) + ' extra</b><small>cash above 6 months of safety money. It could work for you: a booking, or something that pays you every month.</small></div>' : '') +
      '<button class="btn full" data-aff="new">🧮 Check my affordability</button>' + (h.length ? '<div class="lbl" style="margin-top:12px">My checks</div>' + h.slice(0, 4).map(function (x, j) { return '<div class="li" data-aff="' + j + '" style="cursor:pointer"><span class="tx">' + esc(x.t) + (x.p ? ' · ' + esc(x.p) : '') + '<br><small class="sub">' + A(x.price) + ' · ' + x.at + '</small></span><b style="white-space:nowrap">' + esc(String(x.v).split(':')[0].replace(/ if the likely money comes/, '')) + '</b></div>' }).join('') : '') }
  function bind(el, D, k) { [].forEach.call(el.querySelectorAll('[data-aff]'), function (b) { b.onclick = function () { var v = b.getAttribute('data-aff'); if (v === 'new') { D.aff = D.aff || { h: [] }; D.aff.c = null; open(D, k) } else { var r = D.aff.h[+v]; D.aff.c = JSON.parse(JSON.stringify(r.c)); open(D, k, null, true) } } }) }
  window.AFF = { open: open, card: card, bind: bind, run: run, plan: plan, units: units, money: money, maxPrice: maxPrice };
})();
