// Celebrations (Sam, 5 Dec 2026): every win is felt, and every number it moved is shown.
// - Deal closed: party poppers behind the page for the whole day + a banner with the numbers it changed.
// - EOI submitted: a motivating corner card for 1 hour.
// - A goal reached (money goal funded, yearly commission target, My number, retirement): a full-screen win and poppers all day.
(function () {
  if (window.CELE) return;
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var day = function (d) { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var EOI_WORDS = ['That\'s a real step toward your next deal. 💪', 'EOIs turn into deals. Follow up in 3 days. 🔁', 'Momentum! One more name on the path to your number. 🚀', 'Great work. Deals are made one EOI at a time. 🏗️'];

  function list(D) { D.cele = D.cele || []; if (D.cele.length > 60) D.cele.splice(0, D.cele.length - 60); return D.cele }
  function add(D, c) { c.at = new Date().toISOString(); list(D).push(c); return c }

  // ---------- background poppers (behind the page, all day) ----------
  var raf = 0, P = [];
  function poppers(on) {
    var cv = document.getElementById('celebg');
    if (!on) { if (cv) cv.remove(); cancelAnimationFrame(raf); raf = 0; return }
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'celebg'; document.body.insertBefore(cv, document.body.firstChild) }
    if (raf) return;
    var g = cv.getContext('2d'), C = ['#ffd23f', '#F3DC97', '#3ce6d2', '#ffffff', '#5aa0ff', '#ff8fb0'], W, H;
    var size = function () { W = cv.width = innerWidth; H = cv.height = innerHeight }; size(); addEventListener('resize', size);
    var burst = function () { var x = Math.random() * W, y = H * (0.25 + Math.random() * 0.5); for (var i = 0; i < 40; i++) { var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: Math.random() * 6, s: (Math.random() - .5) * .3, w: 4 + Math.random() * 6, h: 3 + Math.random() * 4, c: C[i % C.length], life: 1 }) } };
    var last = 0;
    (function fr(t) {
      raf = requestAnimationFrame(fr); if (document.hidden) return;
      if (t - last > 1800) { burst(); last = t }
      if (Math.random() < 0.25) P.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * .6, vy: 1 + Math.random() * 1.4, r: Math.random() * 6, s: (Math.random() - .5) * .1, w: 5 + Math.random() * 5, h: 3 + Math.random() * 3, c: C[(Math.random() * 6) | 0], life: 1 });
      g.clearRect(0, 0, W, H);
      P = P.filter(function (p) { p.vy += 0.04; p.x += p.vx; p.y += p.vy; p.r += p.s; p.life -= 0.003; return p.y < H + 20 && p.life > 0 });
      if (P.length > 500) P.splice(0, P.length - 500);
      P.forEach(function (p) { g.save(); g.globalAlpha = Math.min(0.55, p.life); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore() });
    })(0);
  }

  // ---------- the numbers a win moved ----------
  function impact(D, c) {
    var L = [];
    try {
      var P = window.PLAN && PLAN.deals ? PLAN.deals(D) : null, pl = D.plan || {};
      if (c.t === 'deal') {
        var tgt = +pl.target || 0, before = P ? P.comm - (+c.comm || 0) : 0, after = P ? P.comm : 0;
        if (c.comm) L.push(['💰', 'Commission this year: AED ' + fmt(before) + ' → <b>AED ' + fmt(after) + '</b>' + (tgt ? ' (' + Math.round(after / tgt * 100) + '% of your AED ' + fmt(tgt) + ' goal)' : '')]);
        if (P) L.push(['🤝', 'Deals this year: <b>' + P.st.n + '</b>' + (P.st.vol ? ' · sales value AED ' + fmt(P.st.vol) : '')]);
        if (c.comm) L.push(['⏳', 'Money on its way: +AED ' + fmt(c.comm) + ' in Money. Tap 💰 Received in Goals when it lands, and it joins your net worth.']);
        if (window.PORT && PORT.retireWith && c.comm) {
          var a = PORT.retireWith(D, 0), b = PORT.retireWith(D, +c.comm);
          if (a.m2 > 0 && b.m2 >= 0 && a.m2 > b.m2) L.push(['🏁', 'Your number gets <b>' + (a.m2 - b.m2) + ' month' + (a.m2 - b.m2 > 1 ? 's' : '') + ' closer</b> (' + PORT.ym(a.m2) + ' → ' + PORT.ym(b.m2) + ') once it\'s received']);
          if (a.m > 0 && b.m >= 0 && a.m > b.m) L.push(['🏖️', 'Retirement: ' + PORT.ym(a.m) + ' → <b>' + PORT.ym(b.m) + '</b>']);
          var ph = PORT.phoneLeft ? PORT.phoneLeft(D) : 0; if (ph > 0) L.push(['📱', 'Phone-number goal: AED ' + fmt(ph) + ' to go']);
        }
      } else if (c.t === 'eoi' && P) {
        L.push(['📝', 'EOIs this year: <b>' + P.st.eoi + '</b> · ' + P.st.open + ' open']);
        L.push(['🔁', 'I\'ll ask you in 3 days if it became a deal.']);
      }
    } catch (e) {}
    return L;
  }

  // ---------- milestones: noticed once, celebrated all day ----------
  function milestones(D) {
    var out = [], seen = D.mile = D.mile || {};
    var hit = function (id, msg, sub) { if (seen[id]) return; seen[id] = day(); out.push(add(D, { t: 'goal', msg: msg, sub: sub })) };
    try {
      if (window.PLAN && PLAN.deals && D.plan) { var P = PLAN.deals(D), tg = +D.plan.target || 0; if (tg && P.comm >= tg) hit('comm' + new Date().getFullYear(), 'Yearly goal reached! 🏆', 'AED ' + fmt(P.comm) + ' commission this year') }
      if (window.PORT && PORT.money && D.port) {
        var m = PORT.money(D), S = D.port.set || {}, cash = m.cash + m.pend;
        (S.goals || []).forEach(function (g) { if (+g.amt > 0 && cash >= +g.amt) hit('g:' + g.n + ':' + g.amt, 'Goal funded! 🎯', g.n + ': AED ' + fmt(g.amt)) });
        if (+S.target > 0 && m.nw >= +S.target) hit('num:' + S.target, 'You hit your number! 🏁', 'Net worth AED ' + fmt(m.nw));
        // a celebration that is no longer true (e.g. net worth was inflated by a wrong currency conversion) is taken back (Sam, 9 Dec 2026)
        else if (seen['num:' + S.target]) { delete seen['num:' + S.target]; D.cele = list(D).filter(function (c) { return !(c.t === 'goal' && /^You hit your number/.test(c.msg || '')) }) }
        if (PORT.retireWith) { var r = PORT.retireWith(D, 0); if (r.m === 0) hit('retire', 'Financial freedom! 🏖️', 'Your recurring income covers your expenses and your net worth reached your number') }
      }
    } catch (e) {}
    return out;
  }

  // ---------- show what's active now ----------
  function css() {
    if (document.getElementById('celecss')) return; var st = document.createElement('style'); st.id = 'celecss';
    st.textContent = '#celebg{position:fixed;inset:0;z-index:0;pointer-events:none}body.in #app,body.in .hero{position:relative;z-index:1}' +
      '.cbn{border:1px solid #ffd23f!important;background:linear-gradient(135deg,rgba(255,210,63,.16),rgba(60,230,210,.10)),#0b1830!important;box-shadow:0 0 30px rgba(255,210,63,.25)}.cbn .ct{font:900 22px Montserrat,system-ui,sans-serif;color:#ffd23f}.cbn .cs{color:#fff;font-weight:700;margin:4px 0 8px}.cbn .li b{color:#ffd23f}' +
      '#cetoast{position:fixed;right:12px;bottom:calc(90px + env(safe-area-inset-bottom));z-index:55;max-width:300px;background:linear-gradient(135deg,#13305a,#0b1f3a);border:1px solid #3ce6d2;border-radius:16px;padding:12px 14px;color:#fff;font:600 13px/1.4 Montserrat,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);animation:cetin .4s ease-out}#cetoast b{color:#3ce6d2}#cetoast .x{position:absolute;top:4px;right:8px;background:none;border:0;color:#9FB2CF;font-size:16px;cursor:pointer}@keyframes cetin{from{transform:translateY(20px);opacity:0}}' +
      '@media (min-width:1000px){#cetoast{bottom:20px}}';
    document.head.appendChild(st);
  }
  function run(D, k) {
    if (!D) return; css();
    var today = day(), now = Date.now(), C = list(D);
    var fresh = milestones(D); if (fresh.length) { if (k && k.save) k.save(); if (window.FX) FX.win(fresh[0].msg, fresh[0].sub) }
    var todays = C.filter(function (c) { return day(c.at) === today && (c.t === 'deal' || c.t === 'goal') });
    poppers(todays.length > 0);
    // banner on Home (and Goals) for today's deals and goals
    var app = document.getElementById('app');
    if (app && todays.length && k && (k.tab === 'home' || k.tab === 'plan')) {
      var c = todays[todays.length - 1], L = impact(D, c), sec = document.createElement('section'); sec.className = 'card cbn full';
      sec.innerHTML = '<div class="ct">' + (c.t === 'deal' ? '🎉 Deal closed today!' : '🎉 ' + esc(c.msg)) + '</div><div class="cs">' + esc(c.t === 'deal' ? [c.proj, c.dev, c.beds].filter(Boolean).join(' · ') + (c.comm ? ' · AED ' + fmt(c.comm) + ' commission' : '') : c.sub || '') + '</div>' +
        (L.length ? L.map(function (x) { return '<div class="li"><span style="font-size:20px">' + x[0] + '</span><span class="tx">' + x[1] + '</span></div>' }).join('') : '') +
        '<p class="sub" style="margin-top:8px">' + (c.t === 'deal' ? 'This is a great job. Enjoy today, then follow up the next one. 💪' : 'One milestone down. On to the next one! 🚀') + (todays.length > 1 ? ' · ' + todays.length + ' wins today' : '') + '</p>';
      var anchor = app.querySelector('section.card'); if (anchor) app.insertBefore(sec, anchor); else app.appendChild(sec);
    }
    // EOI: a corner card for one hour
    var e = C.filter(function (c) { return c.t === 'eoi' && now - new Date(c.at) < 36e5 && !c.closed }).pop(), old = document.getElementById('cetoast');
    if (old) old.remove();
    if (e) {
      var L2 = impact(D, e), t = document.createElement('div'); t.id = 'cetoast';
      t.innerHTML = '<button class="x" aria-label="Close">✕</button><b>📝 EOI submitted!</b> ' + esc(e.proj || '') + '<br>' + EOI_WORDS[(new Date(e.at).getMinutes()) % EOI_WORDS.length] + (L2.length ? '<br><small>' + L2.map(function (x) { return x[0] + ' ' + x[1] }).join('<br>') + '</small>' : '');
      t.querySelector('.x').onclick = function () { e.closed = 1; t.remove(); if (k && k.save) k.save() };
      document.body.appendChild(t);
    }
  }

  // ---------- monthly wealth check-in (SamAI reviews the month) ----------
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function ymk(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) }
  function snapMonth(D) {
    if (!window.PORT || !PORT.money || !D.port) return null;
    var k0 = ymk(new Date()), C = D.chk = D.chk || {};
    if (!C[k0]) { var m = PORT.money(D), r = PORT.retireWith ? PORT.retireWith(D, 0) : { m: -1 }, P = window.PLAN && PLAN.deals ? PLAN.deals(D) : null; C[k0] = { nw: m.nw, pas: m.pas, out: m.out, rm: r.m, comm: P ? P.comm : 0, deals: P ? P.st.n : 0, eoi: P ? P.st.eoi : 0, at: day() }; return true }
    return false;
  }
  function checkin(D) {
    if (!window.PORT || !D.chk) return null;
    var now = new Date(), prev = new Date(now.getFullYear(), now.getMonth() - 1, 1), pk = ymk(prev), a = D.chk[pk];
    if (!a) { var sn = ((D.port && D.port.snaps) || []).filter(function (x) { return String(x.d).slice(0, 7) <= pk }).pop(); if (sn) a = { nw: sn.a - sn.b } }   // from the daily history
    if (!a) return null;
    var dl = ((D.plan && D.plan.deals) || []).filter(function (x) { return String(x.date).slice(0, 7) === pk });
    a.deals = 0; a.eoi = 0; a.comm = 0; var mD = dl.filter(function (x) { return x.t === 'deal' }), mE = dl.filter(function (x) { return x.t === 'eoi' });
    var m = PORT.money(D), r = PORT.retireWith(D, 0), P = window.PLAN && PLAN.deals ? PLAN.deals(D) : null, L = [];
    var dnw = m.nw - a.nw; L.push([dnw >= 0 ? '📈' : '📉', 'Net worth ' + (dnw >= 0 ? 'up' : 'down') + ' AED ' + fmt(Math.abs(dnw)) + ' (AED ' + fmt(a.nw) + ' → AED ' + fmt(m.nw) + ')']);
    var dp = m.pas - (a.pas || 0); if (dp) L.push(['💰', 'Recurring income ' + (dp > 0 ? 'up' : 'down') + ' AED ' + fmt(Math.abs(dp)) + ' a month, now AED ' + fmt(m.pas)]);
    if (D.plan) { var dd = mD.length, de = mE.length, cm = mD.reduce(function (t, x) { return t + (+x.comm || 0) }, 0); L.push(['🤝', (dd ? dd + ' deal' + (dd > 1 ? 's' : '') + ' closed' : 'No deals closed') + (de ? ', ' + de + ' EOI' + (de > 1 ? 's' : '') : '') + (cm ? ', AED ' + fmt(cm) + ' commission' : '')]) }
    if (a.rm > 0 && r.m >= 0) { var dm = a.rm - r.m - 1; L.push(['🏖️', dm > 0 ? 'Freedom date ' + dm + ' month' + (dm > 1 ? 's' : '') + ' closer: ' + PORT.ym(r.m) : dm < 0 ? 'Freedom date slipped ' + (-dm) + ' month' + (dm < -1 ? 's' : '') + ': ' + PORT.ym(r.m) : 'Freedom date on track: ' + PORT.ym(r.m)]) }
    // next actions
    var A = [];
    if (r.p1 < 1) A.push('Grow recurring income: every AED 1,000 of rent a month covers ' + Math.round(1000 / Math.max(1, r.out) * 100) + '% more of your family\'s expenses.');
    if (P && D.plan && +D.plan.target) { var left = +D.plan.target - P.comm, ml = 12 - now.getMonth(); if (left > 0) A.push('To hit this year\'s commission goal: about AED ' + fmt(left / Math.max(1, ml)) + ' a month for ' + ml + ' month' + (ml > 1 ? 's' : '') + '.') }
    if (m.pend > 0) A.push('Collect AED ' + fmt(m.pend) + ' on its way, then tap 💰 Received.');
    A.push('Update what you own and owe so next month\'s check-in is exact.');
    return { tag: 'Monthly check-in · ' + MON[prev.getMonth()], h: 'Here is how ' + MON[prev.getMonth()] + ' moved you toward freedom.', L: L, A: A.slice(0, 3) };
  }
  function monthCard(D, k) {
    var fresh = snapMonth(D); if (fresh && k && k.save) k.save();
    var c = checkin(D), app = document.getElementById('app'); if (!c || !app) return;
    var show = k.tab === 'future' || (k.tab === 'home' && new Date().getDate() <= 7); if (!show) return;
    var sec = document.createElement('section'); sec.className = 'card full';
    sec.innerHTML = '<div class="h2">🗓️ SamAI · ' + esc(c.tag) + '</div><p class="sub">' + esc(c.h) + '</p>' + c.L.map(function (x) { return '<div class="li"><span style="font-size:20px">' + x[0] + '</span><span class="tx">' + esc(x[1]) + '</span></div>' }).join('') +
      '<div class="lbl" style="margin-top:10px">Next steps</div>' + c.A.map(function (x, i) { return '<div class="li"><span style="font-size:18px">' + (i + 1) + '️⃣</span><span class="tx">' + esc(x) + '</span></div>' }).join('') +
      '<button class="btn full" style="margin-top:10px" id="mcv">🔊 SamAI, read it to me</button>';
    var ref = app.querySelectorAll('section.card')[k.tab === 'future' ? 1 : 0]; if (ref) app.insertBefore(sec, ref); else app.appendChild(sec);
    sec.querySelector('#mcv').onclick = function () { if (window.SAMSAY) SAMSAY({ tag: c.tag, h: c.h, L: c.L.concat(c.A.map(function (x) { return ['', x] })) }) };
  }
  window.CELE = { add: add, run: run, impact: impact, month: monthCard };
})();
