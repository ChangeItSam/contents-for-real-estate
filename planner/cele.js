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
  function add(D, c) { c.at = new Date().toISOString(); list(D).push(c); if (c.t === 'deal' || c.t === 'eoi') setTimeout(function () { surprise(D, c.t, 1) }, 700); return c }

  // ---------- 🎉 surprise celebration (Sam, 18 Dec 2026) ----------
  // a big zoom-in "You did it!" card that zooms out, poppers and a cheer. At the win itself, then 2-3 times through the day while the app is in use.
  // 2+ deals in a day: the staircase to the trophy, with how much closer the goal is.
  var SND = {}, lastAct = Date.now();
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { addEventListener(ev, function () { lastAct = Date.now(); if (ev === 'pointerdown' || ev === 'touchstart' || ev === 'keydown') unlock() }, { passive: true, capture: true }) });
  function unlock() { try { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; SND.c = SND.c || new A(); if (SND.c.state === 'suspended') SND.c.resume() } catch (e) {} }
  function sndOn() { try { return localStorage.getItem('pl_csnd') !== '0' } catch (e) { return true } }
  function cheer(big) {
    if (!sndOn()) return; try { unlock(); var c = SND.c; if (!c) return; var t0 = c.currentTime + 0.05, sr = c.sampleRate, dur = big ? 2.8 : 1.8, n = Math.floor(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
      for (var k = 0, K = big ? 420 : 240; k < K; k++) { var pos = Math.floor(Math.pow(Math.random(), 0.7) * (n - 900)), amp = 0.35 + Math.random() * 0.5; for (var j = 0; j < 700; j++) d[pos + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / 90) }   // applause: many short hand claps
      var src = c.createBufferSource(); src.buffer = buf; var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.6; var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.55, t0 + 0.25); g.gain.setValueAtTime(0.55, t0 + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp); bp.connect(g); g.connect(c.destination); src.start(t0);
      (big ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5]).forEach(function (f, i) {   // a short fanfare on top
        var o = c.createOscillator(), og = c.createGain(), ts = t0 + i * (big ? 0.13 : 0.11); o.type = 'triangle'; o.frequency.value = f;
        og.gain.setValueAtTime(0.0001, ts); og.gain.exponentialRampToValueAtTime(0.22, ts + 0.02); og.gain.exponentialRampToValueAtTime(0.0001, ts + (i === (big ? 6 : 3) ? 0.9 : 0.22)); o.connect(og); og.connect(c.destination); o.start(ts); o.stop(ts + 1) });
    } catch (e) {}
  }
  function burstOnce(n) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;z-index:100060;pointer-events:none'; cv.style.setProperty('background', 'transparent', 'important'); document.body.appendChild(cv);
    var W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext('2d'), C = ['#ffd23f', '#F3DC97', '#ffffff', '#5aa0ff', '#3ce6d2'], P = [];
    [[0.15, 0.95], [0.85, 0.95], [0.5, 0.45]].forEach(function (o, q) { for (var i = 0; i < n; i++) { var a = q === 2 ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (q ? -1 : 1) * (0.15 + Math.random() * 0.5), v = (q === 2 ? 3 : 9) + Math.random() * 7; P.push({ x: W * o[0], y: H * o[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, s: (Math.random() - .5) * .3, w: 5 + Math.random() * 7, h: 3 + Math.random() * 5, c: C[i % C.length], life: 1 }) } });
    var t0 = performance.now(); (function fr(t) { g.clearRect(0, 0, W, H); P = P.filter(function (p) { p.vy += 0.18; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.s; p.life -= 0.006; return p.y < H + 30 && p.life > 0 });
      P.forEach(function (p) { g.save(); g.globalAlpha = Math.min(1, p.life * 1.4); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore() });
      if (P.length && t - t0 < 6000) requestAnimationFrame(fr); else cv.remove() })(t0);
  }
  var WIN1 = [['YOU DID IT! 🏆', 'A deal closed. That\'s you, delivering.'], ['WELL DONE! 🎉', 'Booked and signed. Your hard work paid off.'], ['DEAL! 🤝', 'One more family helped, one more step to your dream.'], ['CHAMPION! 💪', 'This is what consistency looks like.']];
  var WINE = [['EOI IN! 📝', 'A milestone: one step from a deal. Keep the follow-up tight.'], ['NICE MOVE! 🚀', 'EOIs turn into deals. You\'re on the way.']];
  function todayDeals(D) { var t = day(); return list(D).filter(function (c) { return c.t === 'deal' && day(c.at) === t }) }
  function goalLine(D) { try { var P = window.PLAN && PLAN.deals ? PLAN.deals(D) : null, tg = +((D.plan || {}).target) || 0; if (P && tg && P.comm > 0) { var pc = Math.min(100, Math.round(P.comm / tg * 100)); return { pc: pc, txt: 'AED ' + fmt(P.comm) + ' of your AED ' + fmt(tg) + ' goal this year: <b>' + pc + '%</b> of the way up' } }
      if (P && P.st) return { pc: 0, txt: '<b>' + P.st.n + ' deals</b> this year so far' } } catch (e) {} return { pc: 0, txt: '' } }
  function surprise(D, kind, atWin) {
    if (!D || document.getElementById('cesurp')) return; css2();
    var n = todayDeals(D).length, multi = kind === 'deal' && n >= 2, w = kind === 'eoi' ? WINE[(Math.random() * WINE.length) | 0] : multi ? [n + ' DEALS TODAY! 🔥', 'You\'re climbing fast. Look how close the top is now.'] : WIN1[(Math.random() * WIN1.length) | 0];
    var gl = goalLine(D), dur = multi ? 7000 : kind === 'eoi' ? 4200 : 5200, o = document.createElement('div'); o.id = 'cesurp'; o.setAttribute('role', 'alert');
    var stairs = '';
    if (multi) { var lv = Math.max(1, Math.min(5, Math.ceil((gl.pc || n * 15) / 20)));
      stairs = '<svg viewBox="0 0 240 150" width="240" height="150" style="display:block;margin:10px auto 0" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (10 + i * 42) + '" y="' + (128 - (i + 1) * 22) + '" width="42" height="' + ((i + 1) * 22) + '" rx="3" fill="' + (i < lv ? '#ffd23f' : 'rgba(255,255,255,.18)') + '" style="animation:cestep .35s ' + (0.25 + i * 0.3) + 's both"/>' }).join('') +
        '<text x="215" y="18" font-size="30" text-anchor="middle" style="animation:cecup 1s ' + (0.4 + lv * 0.3) + 's both">🏆</text><circle r="9" fill="#3ce6d2" stroke="#fff" stroke-width="2"><animateMotion dur="' + (0.3 * lv + 0.4) + 's" begin="0.3s" fill="freeze" path="M 31 ' + (128 - 0) + ' ' + [0, 1, 2, 3, 4].slice(0, lv).map(function (i) { return 'L ' + (31 + i * 42) + ' ' + (128 - (i + 1) * 22 - 9) }).join(' ') + '"/></circle></svg>' }
    o.innerHTML = '<div class="ces-card' + (multi ? ' big' : '') + '" style="animation-duration:' + dur + 'ms"><div class="ces-t">' + w[0] + '</div><div class="ces-s">' + w[1] + '</div>' + stairs +
      (kind === 'deal' && gl.txt ? '<div class="ces-g">' + (multi ? '🪜 ' : '🎯 ') + gl.txt + '</div>' : '') + (multi ? '<div class="ces-g">This is a big milestone. Every step brings your dream and your promises closer. 🌟</div>' : '') +
      '<button type="button" class="ces-m" aria-label="Sound on or off">' + (sndOn() ? '🔊' : '🔇') + '</button></div>';
    document.body.appendChild(o); burstOnce(multi ? 90 : kind === 'eoi' ? 35 : 60); cheer(multi || (kind === 'deal' && atWin));
    var end = function () { if (o.parentNode) o.remove() }, tm = setTimeout(end, dur + 50);
    o.onclick = function (e) { if (e.target.closest('.ces-m')) { try { localStorage.setItem('pl_csnd', sndOn() ? '0' : '1') } catch (er) {} e.target.textContent = sndOn() ? '🔊' : '🔇'; return } clearTimeout(tm); end() };
    if (kind === 'deal') { var st = popState(); st.n++; st.last = Date.now(); popSave(st) }
  }
  function popState() { var t = day(); try { var s = JSON.parse(localStorage.getItem('pl_cpop') || '{}'); if (s.d === t) return s } catch (e) {} return { d: t, n: 0, last: 0 } }
  function popSave(s) { try { localStorage.setItem('pl_cpop', JSON.stringify(s)) } catch (e) {} }
  var tick = 0;
  function startTick(D) { SND.D = D; if (tick) return; tick = setInterval(function () { var D2 = SND.D; if (!D2 || document.hidden || Date.now() - lastAct > 45000) return; if (!todayDeals(D2).length) return; var st = popState(), cap = todayDeals(D2).length >= 2 ? 4 : 3;
      if (st.n < cap && Date.now() - st.last > 70 * 60000 && !document.getElementById('cesurp')) surprise(D2, 'deal', 0) }, 60000) }
  function css2() { if (document.getElementById('cesurpcss')) return; var st = document.createElement('style'); st.id = 'cesurpcss';
    st.textContent = '#cesurp{position:fixed;inset:0;z-index:100050;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(11,31,58,.55),rgba(3,8,20,.8));animation:cesbg .4s both;padding:18px}' +
      '.ces-card{position:relative;max-width:420px;width:100%;text-align:center;padding:26px 20px 22px;border-radius:26px;background:linear-gradient(160deg,#13305a,#0b1f3a 60%);border:2px solid #ffd23f;box-shadow:0 0 60px rgba(255,210,63,.45),0 20px 60px rgba(0,0,0,.6);color:#fff;font-family:Montserrat,system-ui,sans-serif;animation-name:ceszoom;animation-timing-function:ease;animation-fill-mode:both}' +
      '.ces-t{font:900 clamp(30px,9vw,46px)/1.05 Montserrat,system-ui,sans-serif;color:#ffd23f;text-shadow:0 4px 24px rgba(255,210,63,.55);letter-spacing:.5px}.ces-s{font-weight:700;font-size:16px;margin-top:10px;line-height:1.4}.ces-g{margin-top:10px;font-size:13.5px;line-height:1.45;color:#dfe8ff}.ces-g b{color:#ffd23f}' +
      '.ces-m{position:absolute;top:8px;right:10px;background:none;border:0;font-size:18px;cursor:pointer;opacity:.8}' +
      '@keyframes ceszoom{0%{transform:scale(.15);opacity:0}12%{transform:scale(1.15);opacity:1}20%{transform:scale(.97)}26%{transform:scale(1)}86%{transform:scale(1);opacity:1}100%{transform:scale(2.4);opacity:0}}' +
      '@keyframes cesbg{from{opacity:0}to{opacity:1}}@keyframes cestep{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}@keyframes cecup{0%{opacity:0;transform:scale(.2)}60%{opacity:1;transform:scale(1.4)}100%{transform:scale(1)}}' +
      '@media (prefers-reduced-motion:reduce){.ces-card{animation-name:cesbg}}';
    document.head.appendChild(st) }

  // ---------- background poppers (behind the page, all day) ----------
  var raf = 0, P = [];
  function poppers(on) {
    var cv = document.getElementById('celebg');
    if (!on) { if (cv) cv.remove(); cancelAnimationFrame(raf); raf = 0; return }
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'celebg'; cv.style.setProperty('background', 'transparent', 'important'); document.body.insertBefore(cv, document.body.firstChild) }
    if (raf) return;
    var g = cv.getContext('2d'), C = ['#ffd23f', '#F3DC97', '#ffffff', '#5aa0ff'], W, H;
    var size = function () { W = cv.width = innerWidth; H = cv.height = innerHeight }; size(); addEventListener('resize', size);
    var burst = function () { var x = Math.random() * W, y = H * (0.25 + Math.random() * 0.5); for (var i = 0; i < 40; i++) { var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: Math.random() * 6, s: (Math.random() - .5) * .3, w: 4 + Math.random() * 6, h: 3 + Math.random() * 4, c: C[i % C.length], life: 1 }) } };
    var last = 0;
    (function fr(t) {
      raf = requestAnimationFrame(fr); if (document.hidden) return;
      if (t - last > 4500) { burst(); last = t }
      if (Math.random() < 0.08) P.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * .6, vy: 1 + Math.random() * 1.4, r: Math.random() * 6, s: (Math.random() - .5) * .1, w: 5 + Math.random() * 5, h: 3 + Math.random() * 3, c: C[(Math.random() * 6) | 0], life: 1 });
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
      try { if (window.DIAL && DIAL.calc) { var RS = DIAL.calc(D); if (RS && RS.stg && RS.stg.done) hit('stg:' + RS.gid + ':' + RS.stg.amt, 'Stage 1 done! 🪜', (RS.stg.n ? RS.stg.n + ' · ' : '') + 'AED ' + fmt(RS.stg.amt) + '. Now the last stretch.') } } catch (e) {}
      if (window.PORT && PORT.money && D.port) {
        var m = PORT.money(D), S = D.port.set || {}, cash = m.cash + m.pend;
        // a goal is funded only when its OWN goal account holds the amount (Sam's rule, 14 Dec 2026), never from your total cash (Sam, 2 Jan 2027)
        var GA = (D.port.assets || []), fundOf = function (g) { var gg = g.gid === 'main' ? D.goal : (D.goals || []).filter(function (q) { return q.id === g.gid })[0], fv = GA.filter(function (a) { return g.gid && a.gfund === g.gid }).reduce(function (t, a) { return t + (+a.v || 0) }, 0); return Math.max(fv, gg ? +gg.saved || 0 : 0) };
        (S.goals || []).forEach(function (g) { var id = 'g:' + g.n + ':' + g.amt; if (+g.amt > 0 && fundOf(g) >= +g.amt) hit(id, 'Goal funded! 🎯', g.n + ': AED ' + fmt(g.amt)); else if (seen[id]) { delete seen[id]; D.cele = list(D).filter(function (c) { return !(c.t === 'goal' && /^Goal funded/.test(c.msg || '') && String(c.sub || '').indexOf(g.n) === 0) }) } });
        // take back any earlier "Goal funded" that was only based on total cash
        if (!D.celeGF) { D.celeGF = 1; D.cele = list(D).filter(function (c) { if (!(c.t === 'goal' && /^Goal funded/.test(c.msg || ''))) return true; var g = (S.goals || []).filter(function (x) { return String(c.sub || '').indexOf(x.n) === 0 })[0]; return !!(g && fundOf(g) >= +g.amt) }); Object.keys(seen).forEach(function (k0) { if (/^g:/.test(k0)) { var g = (S.goals || []).filter(function (x) { return k0 === 'g:' + x.n + ':' + x.amt })[0]; if (!g || fundOf(g) < +g.amt) delete seen[k0] } }) }
        if (+S.target > 0 && m.nw >= +S.target) hit('num:' + S.target, 'You hit your number! 🏁', 'Net worth AED ' + fmt(m.nw));
        // a celebration that is no longer true (e.g. net worth was inflated by a wrong currency conversion) is taken back (Sam, 9 Dec 2026)
        else if (seen['num:' + S.target]) { delete seen['num:' + S.target]; D.cele = list(D).filter(function (c) { return !(c.t === 'goal' && /^You hit your number/.test(c.msg || '')) }) }
        if (PORT.retireWith && m.nw > 0 && +(S.expenses || 0) > 0) { var r = PORT.retireWith(D, 0); if (r.m === 0) hit('retire', 'Financial freedom! 🏖️', 'Your recurring income covers your expenses and your net worth reached your number') }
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
    var lifeDay = !!(D.life && D.life.day === day() && k && k.tab === 'notif');   // 🎟️ lifetime code earned today: poppers on the Settings page (Sam, 26 Dec 2026)
    poppers(lifeDay || todays.length > 0 || C.some(function (c) { return c.t === 'eoi' && now - new Date(c.at) < 36e5 })); startTick(D);
    // banner on Home (and Goals) for today's deals and goals
    var app = document.getElementById('app');
    if (app && todays.length && k && (k.tab === 'home' || k.tab === 'plan')) {
      var c = todays[todays.length - 1], L = impact(D, c), sec = document.createElement('section'); sec.className = 'card cbn full';
      sec.innerHTML = '<div class="ct">' + (c.t === 'deal' ? '🎉 Deal closed today!' : '🎉 ' + esc(c.msg)) + '</div><div class="cs">' + esc(c.t === 'deal' ? [c.proj, c.dev, c.beds].filter(Boolean).join(' · ') + (c.comm ? ' · AED ' + fmt(c.comm) + ' commission' : '') : c.sub || '') + '</div>' +
        (L.length ? L.map(function (x) { return '<div class="li"><span style="font-size:20px">' + x[0] + '</span><span class="tx">' + x[1] + '</span></div>' }).join('') : '') +
        '<p class="sub" style="margin-top:8px">' + (c.t === 'deal' ? 'This is a great job. Enjoy today, then follow up the next one. 💪' : 'One milestone down. On to the next one! 🚀') + (todays.length > 1 ? ' · ' + todays.length + ' wins today' : '') + '</p>';
      var anchor = [].filter.call(app.children, function (e) { return e.matches && e.matches('section.card') })[0]; if (anchor) app.insertBefore(sec, anchor); else app.appendChild(sec);   // a direct child only: a nested card made insertBefore throw (25 Dec 2026)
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
    a = JSON.parse(JSON.stringify(a));
    if (!(+a.nw > 0)) { var s1 = ((D.port && D.port.snaps) || []).filter(function (x) { return String(x.d).slice(0, 7) === pk && (x.a - x.b) > 0 })[0]; if (s1) { a.nw = s1.a - s1.b; a.rm = -1 } else a.nw = null }   // a month that began before anything was added has no real starting point (Sam, 2 Jan 2027)
    var dl = ((D.plan && D.plan.deals) || []).filter(function (x) { return String(x.date).slice(0, 7) === pk });
    a.deals = 0; a.eoi = 0; a.comm = 0; var mD = dl.filter(function (x) { return x.t === 'deal' }), mE = dl.filter(function (x) { return x.t === 'eoi' });
    var m = PORT.money(D), r = PORT.retireWith(D, 0), P = window.PLAN && PLAN.deals ? PLAN.deals(D) : null, L = [];
    var T = [], KK = function (v) { v = Math.round(v || 0); var av = Math.abs(v); return (v < 0 ? '−' : '') + (av >= 1e6 ? (av / 1e6).toFixed(2).replace(/0$/, '') + 'M' : av >= 1e4 ? Math.round(av / 1e3) + 'K' : av.toLocaleString('en-US')) };
    var dnw0 = a.nw != null ? m.nw - a.nw : null; T.push({ ic: '📈', v: KK(m.nw), l: 'NET WORTH', c: '#3ce6d2', ar: dnw0 == null || !a.nw || Math.abs(dnw0 / Math.abs(a.nw)) > 1 ? '' : (dnw0 >= 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(dnw0 / Math.abs(a.nw) * 100)) + '%', up: dnw0 == null || dnw0 >= 0, go: 'port' });
    var dp0 = m.pas - (a.pas || 0); T.push({ ic: '💵', v: KK(m.pas), l: 'RECURRING / MONTH', c: '#fff', ar: dp0 ? (dp0 > 0 ? '▲ ' : '▼ ') + KK(Math.abs(dp0)) : '', up: dp0 >= 0, go: 'money' });
    if (D.plan) { var cm0 = mD.reduce(function (t, x) { return t + (+x.comm || 0) }, 0); T.push({ ic: '🤝', v: mD.length + ' deal' + (mD.length === 1 ? '' : 's'), l: cm0 ? 'AED ' + KK(cm0) + ' COMMISSION' : (mE.length ? mE.length + ' EOI' + (mE.length > 1 ? 'S' : '') : 'CLOSED IN ' + MON[prev.getMonth()].toUpperCase()), c: '#ffd23f', ar: '', up: true, go: 'plan' }) }
    if (r.m >= 0) { var dmm = a.rm > 0 ? a.rm - r.m - 1 : 0; T.push({ ic: '🏝️', v: String(PORT.ym(r.m)).replace(/^\D*/, '').slice(-4) || PORT.ym(r.m), l: 'FREEDOM YEAR', c: '#fff', ar: a.rm > 0 && dmm ? (dmm > 0 ? '▲ ' : '▼ ') + Math.abs(dmm) + ' mo' : '', up: dmm >= 0, go: 'future' }) }
    var dnw = m.nw - (a.nw || 0); if (a.nw != null) L.push([dnw >= 0 ? '📈' : '📉', 'Net worth ' + (dnw >= 0 ? 'up' : 'down') + ' AED ' + fmt(Math.abs(dnw)) + ' (AED ' + fmt(a.nw) + ' → AED ' + fmt(m.nw) + ')']);
    var dp = m.pas - (a.pas || 0); if (dp) L.push(['💰', 'Recurring income ' + (dp > 0 ? 'up' : 'down') + ' AED ' + fmt(Math.abs(dp)) + ' a month, now AED ' + fmt(m.pas)]);
    if (D.plan) { var dd = mD.length, de = mE.length, cm = mD.reduce(function (t, x) { return t + (+x.comm || 0) }, 0); L.push(['🤝', (dd ? dd + ' deal' + (dd > 1 ? 's' : '') + ' closed' : 'No deals closed') + (de ? ', ' + de + ' EOI' + (de > 1 ? 's' : '') : '') + (cm ? ', AED ' + fmt(cm) + ' commission' : '')]) }
    if (a.rm > 0 && r.m >= 0) { var dm = a.rm - r.m - 1; L.push(['🏖️', dm > 0 ? 'Freedom date ' + dm + ' month' + (dm > 1 ? 's' : '') + ' closer: ' + PORT.ym(r.m) : dm < 0 ? 'Freedom date slipped ' + (-dm) + ' month' + (dm < -1 ? 's' : '') + ': ' + PORT.ym(r.m) : 'Freedom date on track: ' + PORT.ym(r.m)]) }
    // next actions
    var A = [];
    var AS = [];
    if (r.p1 < 1) AS.push({ ic: '🏠', bg: 'linear-gradient(135deg,#3ce6d2,#137a7f)', t: 'Grow rent income', s: '+AED 1K rent covers ' + Math.round(1000 / Math.max(1, r.out) * 100) + '% more', b: 'Plan ›', go: 'port' });
    if (r.p1 < 1) A.push('Grow recurring income: every AED 1,000 of rent a month covers ' + Math.round(1000 / Math.max(1, r.out) * 100) + '% more of your family\'s expenses.');
    if (P && D.plan && +D.plan.target) { var left = +D.plan.target - P.comm, ml = 12 - now.getMonth(); if (left > 0) { A.push('To hit this year\'s commission goal: about AED ' + fmt(left / Math.max(1, ml)) + ' a month for ' + ml + ' month' + (ml > 1 ? 's' : '') + '.'); AS.push({ ic: '🎯', bg: 'linear-gradient(135deg,#F3C448,#b8860b)', t: 'AED ' + KK(left / Math.max(1, ml)) + ' a month', s: 'to hit this year\'s commission goal', b: 'See ›', go: 'plan' }) } }
    if (m.pend > 0) A.push('Collect AED ' + fmt(m.pend) + ' on its way, then tap 💰 Received.');
    if (m.pend > 0) AS.push({ ic: '💰', bg: 'linear-gradient(135deg,#7cf29c,#1f8a5b)', t: 'Collect AED ' + KK(m.pend), s: 'on its way to you', b: 'Open ›', go: 'money' });
    AS.push({ ic: '✏️', bg: 'linear-gradient(135deg,#5aa0ff,#2a4fa0)', t: 'Update what you own', s: 'so next month is exact', b: 'Update ›', go: 'port' });
    A.push('Update what you own and owe so next month\'s check-in is exact.');
    return { tag: 'Monthly check-in · ' + MON[prev.getMonth()], mon: MON[prev.getMonth()], h: 'Here is how ' + MON[prev.getMonth()] + ' moved you toward freedom.', L: L, A: A.slice(0, 3), T: T, AS: AS.slice(0, 2) };
  }
  function monthCard(D, k) {
    var fresh = snapMonth(D); if (fresh && k && k.save) k.save();
    var c = checkin(D), app = document.getElementById('app'); if (!c || !app) return;
    var vf = (D.ui && D.ui.v_future) || 'proj', show = (k.tab === 'future' && vf === 'proj') || (k.tab === 'home' && new Date().getDate() <= 7); if (!show) return;   // Future: only under My freedom, each section opens with its own box (Sam, 2 Jan 2027)
    var sec = document.createElement('section'); sec.className = 'card full'; sec.setAttribute('data-c5', '1'); sec.setAttribute('data-calm', '1');   /* pictures over text: 4 tiles + 2 step cards (Sam, 2 Jan 2027) */
    var tile = function (t, i) { return '<div data-mgo="' + t.go + '" role="button" style="position:relative;border-radius:16px;padding:12px 10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);cursor:pointer;text-align:left">' + (t.ar ? '<span style="position:absolute;right:8px;top:8px;font:900 11.5px Montserrat,system-ui;padding:3px 7px;border-radius:10px;background:' + (t.up ? 'rgba(60,230,210,.18);color:#3ce6d2' : 'rgba(255,122,138,.18);color:#ff7a8a') + '">' + esc(t.ar) + '</span>' : '') + '<div style="font-size:28px;line-height:1">' + t.ic + '</div><b style="display:block;font:900 20px Montserrat,system-ui;margin-top:6px;color:' + t.c + '">' + esc(t.v) + '</b><small style="display:block;font:800 10.5px Montserrat,system-ui;letter-spacing:.03em;opacity:.85">' + esc(t.l) + '</small></div>' };
    var step = function (a) { return '<div data-mgo="' + a.go + '" role="button" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:rgba(0,0,0,.2);margin-top:8px;cursor:pointer"><div style="width:50px;height:50px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:26px;flex:none;background:' + a.bg + '">' + a.ic + '</div><div style="min-width:0"><b style="display:block;font-size:14px">' + esc(a.t) + '</b><small style="font-size:12px;opacity:.8">' + esc(a.s) + '</small></div><span style="margin-left:auto;font:900 12px Montserrat,system-ui;color:#0E1F3D;background:linear-gradient(135deg,#F3C448,#D4AF37);padding:7px 10px;border-radius:10px;white-space:nowrap">' + esc(a.b) + '</span></div>' };
    sec.innerHTML = '<div class="h2">🤖 ' + esc(c.mon) + ' check-in</div><p class="sub">' + esc(c.h) + '</p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">' + c.T.map(tile).join('') + '</div>' +
      (c.AS.length ? '<div class="lbl" style="margin-top:12px">Next steps</div>' + c.AS.map(step).join('') : '') +
      '<details style="margin-top:10px"><summary style="cursor:pointer;color:#F3DC97;font:800 12.5px Montserrat,system-ui">📝 Read the full check-in</summary>' + c.L.map(function (x) { return '<div class="li"><span style="font-size:18px">' + x[0] + '</span><span class="tx">' + esc(x[1]) + '</span></div>' }).join('') + c.A.map(function (x, i) { return '<div class="li"><span style="font-size:16px">' + (i + 1) + '️⃣</span><span class="tx">' + esc(x) + '</span></div>' }).join('') + '</details>' +
      '<button class="btn ghost full sm" style="margin-top:8px" id="mcv">🔊 SamAI, read it to me</button>';
    [].forEach.call(sec.querySelectorAll('[data-mgo]'), function (b) { b.onclick = function () { try { if (k && k.go) k.go(b.getAttribute('data-mgo')); else PLK.go(b.getAttribute('data-mgo')) } catch (e) {} } });
    if (k.tab === 'future') { var fc = [].filter.call(app.querySelectorAll(':scope>section.card'), function (x) { return /financial freedom/i.test((x.querySelector('.h2') || {}).textContent || '') })[0]; if (fc) app.insertBefore(sec, fc.nextSibling); else app.appendChild(sec) } else { var ref = app.querySelectorAll('section.card')[0]; if (ref) app.insertBefore(sec, ref); else app.appendChild(sec) }
    sec.querySelector('#mcv').onclick = function () { if (window.SAMSAY) SAMSAY({ tag: c.tag, h: c.h, L: c.L.concat(c.A.map(function (x) { return ['', x] })) }) };
  }
  window.CELE = { add: add, run: run, impact: impact, month: monthCard, surprise: surprise, burst: burstOnce, cheer: cheer, css: css2 };
})();
