/* Little rewards: a coin "ka-ching" on taps, a longer cash-register chime when a big section opens,
   and a confetti popper with a fanfare when a goal or stage is achieved. Sounds are made in the browser (no files).
   FX.coin(), FX.open(), FX.win(message), FX.on() / FX.toggle(). Muted state is remembered on this device. */
(function () {
  if (window.FX) return;
  var ctx = null, off = false;
  try { off = localStorage.getItem('fx_off') === '1' } catch (e) {}
  function ac() { if (off) return null; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume() } catch (e) { return null } return ctx }
  function tone(c, f, t, d, type, vol, to) {
    var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(c, t, d, vol, hp) {
    var b = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp || 3000; g.gain.value = vol || 0.05;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  // quick coin: two bright bell blips
  function coin() { var c = ac(); if (!c) return; var t = c.currentTime; tone(c, 1568, t, 0.09, 'square', 0.05); tone(c, 2093, t + 0.07, 0.22, 'square', 0.05); tone(c, 2093, t + 0.07, 0.3, 'sine', 0.08) }
  // bigger: drawer slide + register bell + rising sparkle (~0.8 s)
  function open() {
    var c = ac(); if (!c) return; var t = c.currentTime; noise(c, t, 0.18, 0.06, 1500);
    tone(c, 220, t, 0.12, 'triangle', 0.08, 140);
    [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(c, f, t + 0.12 + i * 0.08, 0.35, 'sine', 0.09) });
    tone(c, 2637, t + 0.45, 0.5, 'sine', 0.07); tone(c, 3136, t + 0.5, 0.45, 'sine', 0.05);
  }
  // fanfare for a win (~1.8 s)
  function fanfare() {
    var c = ac(); if (!c) return; var t = c.currentTime;
    noise(c, t, 0.12, 0.12, 800);
    [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]].forEach(function (n) { tone(c, n[0], t + n[1], 0.25, 'triangle', 0.12); tone(c, n[0] * 2, t + n[1], 0.2, 'sine', 0.04) });
    [1047, 1319, 1568].forEach(function (f) { tone(c, f, t + 0.55, 1.2, 'triangle', 0.08); tone(c, f / 2, t + 0.55, 1.2, 'sine', 0.05) });
    for (var i = 0; i < 8; i++) tone(c, 2000 + Math.random() * 2500, t + 0.6 + i * 0.09, 0.15, 'sine', 0.03);
  }
  var css = '#fxc{position:fixed;inset:0;pointer-events:none;z-index:9999}#fxm{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.6);opacity:0;z-index:10000;pointer-events:none;background:linear-gradient(135deg,#0b1f3a,#13305a);border:2px solid #ffd23f;border-radius:22px;padding:18px 26px;color:#fff;font:800 22px Montserrat,system-ui,sans-serif;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5),0 0 40px rgba(255,210,63,.35);transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .3s;max-width:86vw}#fxm.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#fxm small{display:block;font:600 14px Inter,system-ui,sans-serif;color:#F3DC97;margin-top:6px}';
  function win(msg, sub) {
    fanfare();
    if (!document.getElementById('fxcss')) { var st = document.createElement('style'); st.id = 'fxcss'; st.textContent = css; document.head.appendChild(st) }
    var m = document.getElementById('fxm') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fxm' }));
    m.innerHTML = ''; m.appendChild(document.createTextNode(msg || 'Goal achieved! 🎉')); if (sub) { var sm = document.createElement('small'); sm.textContent = sub; m.appendChild(sm) }
    requestAnimationFrame(function () { m.classList.add('on') }); clearTimeout(m._t); m._t = setTimeout(function () { m.classList.remove('on') }, 2600);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.getElementById('fxc') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'fxc' }));
    var W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext('2d'), P = [], C = ['#ffd23f', '#F3DC97', '#3ce6d2', '#ffffff', '#5aa0ff', '#ff8fb0'];
    [[0, H * 0.75, 1], [W, H * 0.75, -1]].forEach(function (s) { for (var i = 0; i < 90; i++) { var a = (-60 - Math.random() * 25) * Math.PI / 180, v = 9 + Math.random() * 9; P.push({ x: s[0], y: s[1], vx: Math.cos(a) * v * s[2], vy: Math.sin(a) * v, r: Math.random() * 6, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: C[i % C.length], s: Math.random() * 0.3 - 0.15 }) } });
    var t0 = performance.now();
    (function fr(n) { var dt = n - t0; g.clearRect(0, 0, W, H); P.forEach(function (p) { p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - dt / 3200); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore() }); if (dt < 3200) requestAnimationFrame(fr); else g.clearRect(0, 0, W, H) })(t0);
  }
  window.FX = { coin: coin, open: open, win: win, on: function () { return !off }, toggle: function () { off = !off; try { localStorage.setItem('fx_off', off ? '1' : '0') } catch (e) {} if (!off) coin(); return !off } };
})();
