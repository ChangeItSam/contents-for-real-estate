// Happy New Year 2027 pop-up (Sam, 31 Dec 2026): from 00:00 Dubai time on 1 Jan 2027.
// All of 1 Jan (till 23:59 Dubai): first the pop-up in front (fireworks over a Burj Khalifa skyline, poppers, a cheer);
// once tapped, the fireworks and poppers move behind the page for the rest of the day. Test any time with ?nytest=1.
(function () {
  if (window.__nyLoaded) return; window.__nyLoaded = 1;
  var test = /[?&]nytest=1/.test(location.search);
  var now = Date.now(), start = Date.UTC(2026, 11, 31, 20, 0, 0), stop = Date.UTC(2027, 0, 1, 20, 0, 0);   // 1 Jan 00:00 → 23:59 Dubai (UTC+4)
  function dubaiDay() { var d = new Date(Date.now() + 4 * 3600e3); return d.toISOString().slice(0, 10) }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } }

  function css() {
    if (document.getElementById('nycss')) return; var s = document.createElement('style'); s.id = 'nycss';
    s.textContent = '#nypop{position:fixed;inset:0;z-index:100050;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(2,22,26,.72);animation:nyfade .4s both}' +
      '#nypop .nyc{position:relative;width:100%;max-width:420px;border-radius:24px;overflow:hidden;border:1.5px solid #F3C448;box-shadow:0 18px 60px rgba(0,0,0,.6);background:#04262c;animation:nyzoom .7s cubic-bezier(.2,1.4,.4,1) both}' +
      '#nypop canvas{display:block;width:100%;height:320px}' +
      '#nypop .nyt{position:absolute;left:0;right:0;top:16px;text-align:center;pointer-events:none}' +
      '#nypop .nyt small{display:block;font:700 13px/1 Poppins,system-ui,sans-serif;letter-spacing:6px;color:#F3C448}' +
      '#nypop .nyt b{display:block;font:800 34px/1.05 Georgia,serif;color:#FFE08A;text-shadow:0 3px 12px rgba(0,0,0,.6);margin-top:6px}' +
      '#nypop .nyt i{display:block;font:900 52px/1 Poppins,system-ui,sans-serif;font-style:normal;color:#F3C448;letter-spacing:2px;text-shadow:0 4px 16px rgba(0,0,0,.6);animation:nyglow 2s ease-in-out infinite}' +
      '#nypop .nyb{padding:16px 18px 18px;color:#E8FAF8;text-align:center;background:linear-gradient(180deg,#04262c,#06343b)}' +
      '#nypop .nyb p{margin:0 0 6px;font:500 15px/1.45 Poppins,system-ui,sans-serif}' +
      '#nypop .nyb .nys{color:#9FD9D2;font-size:13px;margin-bottom:14px}' +
      '#nypop .nyb button{width:100%;min-height:46px;border-radius:14px;font:700 15px Poppins,system-ui,sans-serif;cursor:pointer;margin-top:8px}' +
      '#nypop .ny1{background:#F3C448;color:#06222a;border:0}#nypop .ny2{background:transparent;color:#E8FAF8;border:1px solid rgba(255,255,255,.25)}' +
      '@keyframes nyfade{from{opacity:0}}@keyframes nyzoom{from{transform:scale(.6);opacity:0}}@keyframes nyglow{50%{text-shadow:0 0 22px rgba(243,196,72,.9),0 4px 16px rgba(0,0,0,.6)}}' +
      '@media (prefers-reduced-motion:reduce){#nypop,#nypop .nyc,#nypop .nyt i{animation:none}}';
    document.head.appendChild(s);
  }

  // fireworks over the Burj Khalifa skyline, drawn on a canvas inside the card
  function show(cv) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 380, H = 320; cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext('2d'); g.scale(dpr, dpr);
    var C = ['#3ce6d2', '#F3C448', '#ffffff', '#7ff0e4', '#FFE08A'], R = [], P = [], t0 = performance.now(), last = 0, hz = H * 0.86;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var towers = []; for (var x = 0; x < W;) { var w = 10 + Math.random() * 22, h = 18 + Math.random() * 46; if (Math.abs(x + w / 2 - W / 2) < 26) h *= 0.6; towers.push([x, w, h]); x += w + 2 }
    function burj(t) {
      var cx = W / 2, top = H * 0.40, base = hz, tiers = [[0, 13], [0.15, 10.5], [0.3, 8.5], [0.45, 6.5], [0.58, 5], [0.7, 3.4], [0.8, 2.2], [0.88, 1.3], [0.94, 0.6]];
      for (var i = 0; i < tiers.length; i++) { var y0 = base - (base - top) * tiers[i][0], y1 = base - (base - top) * (i + 1 < tiers.length ? tiers[i + 1][0] : 1), w = tiers[i][1];
        var gr = g.createLinearGradient(0, y1, 0, y0), ph = (t / 900 + i * 0.35) % 1;
        gr.addColorStop(0, 'rgba(6,40,46,1)'); gr.addColorStop(Math.max(0, ph - 0.08), 'rgba(6,40,46,1)'); gr.addColorStop(ph, i % 2 ? 'rgba(243,196,72,.95)' : 'rgba(60,230,210,.95)'); gr.addColorStop(Math.min(1, ph + 0.08), 'rgba(6,40,46,1)'); gr.addColorStop(1, 'rgba(6,40,46,1)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); g.lineTo(cx + w * 0.8, y1); g.lineTo(cx - w * 0.8, y1); g.closePath(); g.fill() }
      g.strokeStyle = 'rgba(255,224,138,.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, top - 16); g.stroke();
    }
    function rocket() { R.push({ x: W * (0.12 + Math.random() * 0.76), y: hz, ty: H * (0.08 + Math.random() * 0.34), c: C[(Math.random() * C.length) | 0] }) }
    function boom(x, y, c) { var n = 70 + (Math.random() * 40 | 0); for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 0.6 + Math.random() * 2.6; P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: Math.random() < 0.2 ? '#ffffff' : c }) } }
    (function fr(t) {
      if (!cv.isConnected) return; var el = t - t0;
      var sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#03222a'); sky.addColorStop(0.8, '#0a545c'); sky.addColorStop(1, '#042c32');
      g.globalCompositeOperation = 'source-over'; g.fillStyle = sky; g.fillRect(0, 0, W, H);
      if (!still && t - last > 420 && el < 60000) { rocket(); if (Math.random() < 0.45) rocket(); last = t }
      g.globalCompositeOperation = 'lighter';
      R = R.filter(function (r) { r.y -= 4.2; g.fillStyle = '#fff2c8'; g.fillRect(r.x - 1, r.y, 2, 7); if (r.y <= r.ty) { boom(r.x, r.y, r.c); return false } return true });
      P = P.filter(function (p) { p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.035; p.x += p.vx; p.y += p.vy; p.l -= 0.011; if (p.l <= 0) return false;
        g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 1.6, 0, 6.283); g.fill(); g.globalAlpha = p.l * 0.25; g.beginPath(); g.arc(p.x, p.y, 4.5, 0, 6.283); g.fill(); return true });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#052d34'; towers.forEach(function (o) { g.fillRect(o[0], hz - o[2], o[1], o[2]) });
      g.fillStyle = 'rgba(255,214,140,.55)'; towers.forEach(function (o, i) { for (var y = hz - o[2] + 4; y < hz - 3; y += 6) for (var x = o[0] + 2; x < o[0] + o[1] - 2; x += 5) if ((x * 7 + y * 3 + i) % 5 === 0) g.fillRect(x, y, 1.6, 1.6) });
      burj(t);
      g.fillStyle = '#031f24'; g.fillRect(0, hz, W, H - hz);
      requestAnimationFrame(fr);
    })(t0);
  }

  function pop(D) {
    if (document.getElementById('nypop')) return; css();
    var name = ''; try { var s = JSON.parse(ls('pl_s') || '{}'); name = (s.name || '').split(' ')[0] } catch (e) {}
    var o = document.createElement('div'); o.id = 'nypop'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Happy New Year 2027');
    o.innerHTML = '<div class="nyc"><canvas aria-hidden="true"></canvas><div class="nyt"><small>WISHING YOU A</small><b>Happy New Year</b><i>2027</i></div>' +
      '<div class="nyb"><p>' + (name ? 'Dear ' + name.replace(/[<>&"]/g, '') + ', thank' : 'Thank') + ' you for growing with us in 2026.</p>' +
      '<p class="nys">May 2027 bring you and your family happiness, good health and prosperity. Here\'s to your best year yet. 🥂<br>— Sam Surya Tamang</p>' +
      '<button type="button" class="ny1">🎯 Set my 2027 goal</button><button type="button" class="ny2 ny3">▶️ Watch my New Year message</button><button type="button" class="ny2">Close</button></div></div>';
    document.body.appendChild(o); show(o.querySelector('canvas'));
    try { if (window.CELE) { CELE.burst && CELE.burst(70); setTimeout(function () { CELE.burst && CELE.burst(50) }, 1600); CELE.cheer && CELE.cheer(true) } } catch (e) {}
    var done = function () { ls('pl_ny27', dubaiDay()); o.remove(); bg(true) };
    o.querySelector('.ny2:not(.ny3)').onclick = done;
    o.addEventListener('click', function (e) { if (e.target === o) done() });
    o.querySelector('.ny1').onclick = function () { done(); try { PLK.go('plan') } catch (e) {} };
    o.querySelector('.ny3').onclick = function () { done(); try { PLK.go('learn'); setTimeout(function () { var v = document.querySelector('video[src*="newyear2027"]'); if (v) { v.scrollIntoView({ block: 'center' }); try { v.play() } catch (e) {} } }, 900) } catch (e) {} };
  }

  // behind the page for the rest of the day: soft fireworks + falling poppers in turquoise and gold
  var braf = 0;
  function bg(on) {
    var cv = document.getElementById('nybg');
    if (!on) { if (cv) cv.remove(); cancelAnimationFrame(braf); braf = 0; return }
    if (braf || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    if (!document.getElementById('nybgcss')) { var st = document.createElement('style'); st.id = 'nybgcss'; st.textContent = '#nybg{position:fixed;inset:0;z-index:0;pointer-events:none}body.in #app,body.in .hero{position:relative;z-index:1}'; document.head.appendChild(st) }
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'nybg'; cv.setAttribute('aria-hidden', 'true'); cv.style.setProperty('background', 'transparent', 'important'); document.body.insertBefore(cv, document.body.firstChild) }
    var g = cv.getContext('2d'), C = ['#3ce6d2', '#F3C448', '#ffffff', '#7ff0e4', '#FFE08A'], W, H, S = [], F = [], last = 0;
    var size = function () { W = cv.width = innerWidth; H = cv.height = innerHeight }; size(); addEventListener('resize', size);
    (function fr(t) {
      braf = requestAnimationFrame(fr); if (document.hidden) return;
      if (!test && Date.now() > stop) return bg(false);
      if (t - last > 2600) { last = t; var x = W * (0.1 + Math.random() * 0.8), y = H * (0.12 + Math.random() * 0.35), c = C[(Math.random() * C.length) | 0];
        for (var i = 0; i < 60; i++) { var a = Math.random() * 6.283, v = 0.5 + Math.random() * 2.4; S.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: Math.random() < 0.2 ? '#fff' : c }) } }
      if (Math.random() < 0.07) F.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * .6, vy: 0.8 + Math.random() * 1.2, r: Math.random() * 6, s: (Math.random() - .5) * .1, w: 4 + Math.random() * 5, h: 3 + Math.random() * 3, c: C[(Math.random() * 5) | 0], l: 1 });
      g.clearRect(0, 0, W, H);
      S = S.filter(function (p) { p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.03; p.x += p.vx; p.y += p.vy; p.l -= 0.008; if (p.l <= 0) return false; g.globalAlpha = p.l * 0.55; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 1.8, 0, 6.283); g.fill(); return true });
      F = F.filter(function (p) { p.vy += 0.02; p.x += p.vx; p.y += p.vy; p.r += p.s; p.l -= 0.002; return p.y < H + 20 && p.l > 0 });
      if (F.length > 300) F.splice(0, F.length - 300);
      F.forEach(function (p) { g.save(); g.globalAlpha = Math.min(0.5, p.l); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore() });
      g.globalAlpha = 1;
    })(0);
  }

  function check() {
    if (!test && (Date.now() < start || Date.now() > stop)) return;
    if (!test && ls('pl_ny27') === dubaiDay()) return bg(true);   // already tapped today: fireworks stay behind the page
    pop();
  }
  // runs once the app has drawn; a phone left open over midnight gets it when the app comes back to the screen, or within a minute
  setTimeout(check, 3500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(check, 1200) });
  var iv = setInterval(function () { if (Date.now() > stop) return clearInterval(iv); if (!document.hidden && Date.now() >= start) check() }, 60000);
  window.NY27 = { pop: pop, bg: bg };
})();
