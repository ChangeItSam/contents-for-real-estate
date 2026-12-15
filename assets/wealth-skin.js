/* Wealth Path skin for the Wealth Test and the /path/ pages:
   - rising "wealth" emojis in the background (richer as they go up),
   - the 8-level Wealth Wheel in the hero: YOU in the middle, the 8 levels around it, the current level glowing.
   Pages call WW.set(levelIndex) (0-7) to highlight a level; -1 = none (all levels shimmer in turn). */
(function () {
  if (window.WW) return;
  var LV = [['💭', 'Dreamer'], ['🎯', 'Decider'], ['💰', 'Saver'], ['🏠', 'Owner'], ['🏗️', 'Builder'], ['📈', 'Multiplier'], ['🌴', 'Free Earner'], ['👑', 'Legacy']];
  var RICH = ['🪙', '💵', '💰', '💎', '⌚', '🏙️', '🏎️', '🛥️', '✈️', '🏰', '🥂', '🕶️', '🏝️', '👑', '💳', '🏡', '🗝️', '📈'];
  var css =
    'html,body{background:#050B18!important;color:#E8EEF8}.top{background:#0B1F3A!important}.wrap{position:relative;z-index:1}.hero{background:radial-gradient(circle at 50% 22%,rgba(27,58,102,.75),rgba(11,31,58,.45) 55%,rgba(5,11,24,.2) 85%)!important;color:#fff}.hero h1{color:#fff!important}.hero h1 .k{color:#3ce6d2!important}.hero p{color:#D5DDEA!important}.card{background:rgba(12,22,44,.86)!important;border:1px solid rgba(60,230,210,.28)!important;color:#E8EEF8;box-shadow:0 10px 40px rgba(0,0,0,.45),0 0 30px rgba(60,230,210,.08) inset!important}.card .q,.res h2{color:#fff!important}.card p{color:#C9D3E3}.card b{color:#fff}.card a{color:#8FE9DE}.opt{background:rgba(255,255,255,.04)!important;border:1.5px solid rgba(60,230,210,.3)!important;color:#fff!important}.opt:hover,.opt:focus{background:rgba(212,175,55,.12)!important;border-color:#F3DC97!important}.step{color:#8FE9DE!important}.bar{background:rgba(255,255,255,.08)!important}.fine{color:#9FB2CF!important}.stg{background:rgba(12,22,44,.86)!important;border-color:rgba(60,230,210,.28)!important}.stg>h3{color:#fff!important}.it .t{color:#E8EEF8!important}.it{border-color:rgba(255,255,255,.08)!important}.it textarea,.who input{background:rgba(255,255,255,.07)!important;color:#fff!important;border-color:rgba(60,230,210,.45)!important}.who{background:rgba(255,255,255,.05)!important}.who b{color:#F3DC97!important}.tips div{background:rgba(255,255,255,.05)!important;color:#E8EEF8!important;border-left-color:#F3DC97!important}.box{background:linear-gradient(160deg,#0f2550,#081633)!important;border:1px solid rgba(243,220,151,.4)}.yn .no{background:rgba(255,255,255,.08)!important;color:#fff!important}.sec a,.sec button{background:transparent!important;color:#F3DC97!important;border-color:rgba(243,220,151,.6)!important}footer,.ss-id{color:#9FB2CF!important;border-top-color:rgba(255,255,255,.1)!important}footer a,.ss-id b{color:#fff!important}.ss-id a{color:#8FE9DE!important}.wflt{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}' +
    '.wflt i{position:absolute;bottom:-70px;font-style:normal;opacity:.3;animation:wup linear infinite;filter:drop-shadow(0 0 8px rgba(243,220,151,.9))}' +
    '@keyframes wup{0%{transform:translateY(0) scale(.8) rotate(0);opacity:0}10%{opacity:.25}70%{opacity:.35}100%{transform:translateY(-118vh) scale(1.25) rotate(25deg);opacity:0}}' +
    '.wsp{position:fixed;inset:0;z-index:0;pointer-events:none}.wsp b{position:absolute;width:3px;height:3px;border-radius:50%;background:#F3DC97;box-shadow:0 0 8px 2px rgba(243,220,151,.8);animation:wtw ease-in-out infinite}' +
    '@keyframes wtw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.4)}}' +
    '.ww{position:relative;width:290px;height:290px;margin:12px auto 44px}' +
    '.ww .rg{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(60,230,210,.35);box-shadow:0 0 30px rgba(60,230,210,.15) inset}' +
    '.ww .rg.r2{inset:26px;border:1.5px dashed rgba(212,175,55,.6);animation:wspin 36s linear infinite}' +
    '.ww .rg.r3{inset:58px;border:2px solid rgba(212,175,55,.28);box-shadow:0 0 44px rgba(212,175,55,.28)}' +
    '.ww .arc{position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(from 0deg,rgba(243,220,151,0),rgba(243,220,151,.55) 8%,rgba(243,220,151,0) 16%);animation:wspin 6s linear infinite;-webkit-mask:radial-gradient(circle,transparent 66%,#000 67%,#000 70%,transparent 71%);mask:radial-gradient(circle,transparent 66%,#000 67%,#000 70%,transparent 71%)}' +
    '@keyframes wspin{to{transform:rotate(360deg)}}' +
    '.ww .core{position:absolute;inset:96px;border-radius:50%;background:radial-gradient(circle,#2e2a10,#0b1222 72%);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 50px rgba(243,220,151,.4)}' +
    '.ww .core span{font-size:40px;line-height:1;filter:drop-shadow(0 0 10px #F3DC97)}.ww .core b{font:800 10px/1 Montserrat,system-ui,sans-serif;letter-spacing:.2em;color:#F3DC97;margin-top:4px}' +
    '.ww .orb{position:absolute;width:48px;height:48px;margin:-24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:rgba(8,16,36,.88);border:1.5px solid rgba(243,220,151,.55);animation:wbob 3.4s ease-in-out infinite}' +
    '@keyframes wbob{50%{transform:translateY(-5px)}}' +
    '.ww .orb small{position:absolute;top:50px;left:50%;transform:translateX(-50%);white-space:nowrap;font:700 9.5px/1.2 Montserrat,system-ui,sans-serif;color:#F3DC97;background:rgba(5,11,24,.85);padding:1px 5px;border-radius:6px}' +
    '.ww .orb i{position:absolute;top:-6px;right:-6px;font:800 9px/16px Montserrat,system-ui,sans-serif;width:16px;height:16px;border-radius:50%;text-align:center;font-style:normal;color:#0B1F3A;background:#F3DC97}' +
    '.ww .orb.g1{box-shadow:0 0 10px rgba(243,220,151,.25)}.ww .orb.g2{box-shadow:0 0 16px rgba(243,220,151,.4)}.ww .orb.g3{box-shadow:0 0 22px rgba(243,220,151,.55);border-color:#F3DC97}.ww .orb.g4{box-shadow:0 0 30px rgba(255,214,0,.7),0 0 4px #fff inset;border-color:#ffd23f}' +
    '.ww .orb.dn{border-color:#3ce6d2;box-shadow:0 0 16px rgba(60,230,210,.45)}' +
    '.ww .orb.dim{opacity:.35;filter:grayscale(.5)}' +
    '.ww .orb.me{z-index:3;width:60px;height:60px;margin:-30px;font-size:30px;border:2.5px solid #ffd23f;animation:wme 1.5s ease-in-out infinite}.ww .orb.me small{top:62px;background:#ffd23f;color:#0B1F3A}' +
    '@keyframes wme{50%{box-shadow:0 0 40px 6px rgba(255,214,0,.75)}}' +
    '.ww .orb.sh{animation:wsh 1.2s ease-in-out}@keyframes wsh{50%{box-shadow:0 0 36px 6px rgba(255,214,0,.8);transform:scale(1.18)}}' +
    '.ww .you{position:absolute;left:50%;bottom:-40px;transform:translateX(-50%);font:800 11px/1.3 Montserrat,system-ui,sans-serif;letter-spacing:.12em;color:#F3DC97;white-space:nowrap}' +
    '.ww .core{cursor:pointer}.ww .core img{width:74%;height:74%;border-radius:50%;object-fit:cover;border:2px solid #F3DC97;box-shadow:0 0 18px rgba(243,220,151,.6)}.ww .core em{position:absolute;bottom:-2px;right:-2px;font-style:normal;font-size:13px;width:24px;height:24px;line-height:24px;text-align:center;border-radius:50%;background:#F3DC97}.ww.mini .core img{width:72%;height:72%}' +
    '.ww.mini{width:230px;height:230px;margin:14px auto 46px}.ww.mini .core{inset:76px}.ww.mini .core span{font-size:30px}';
  css += '@media (min-width:1000px){'+'.wrap{max-width:1240px!important;display:grid!important;grid-template-columns:minmax(380px,450px) minmax(0,1fr);column-gap:36px;align-items:start;padding:0 28px!important}'+'.wrap>*{grid-column:2;min-width:0;align-self:start}.wrap>.top{grid-column:1/-1}'+'.wrap>.hero{grid-column:1;grid-row:2/span 40;position:sticky;top:24px;padding-top:30px!important;border-radius:28px}'+'.wrap>.card,.wrap .stg,.wrap>section{margin-left:0!important;margin-right:0!important}'+'.hero h1{font-size:34px!important;line-height:1.15}.hero .ww{transform:scale(1.12);margin-top:26px;margin-bottom:56px}'+'.card{padding:26px 28px!important}.opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}.opts .opt{margin:0!important}'+'body.in #app{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;align-items:start;grid-auto-rows:4px;grid-auto-flow:row dense}body.in #app>*{min-width:0;margin-left:0!important;margin-right:0!important}body.in #app>.row,body.in #app>.full{grid-column:1/-1}'+'body.in{padding-bottom:0!important;padding-top:58px}body.in .tabs{top:0;bottom:auto;justify-content:center;gap:4px;border-top:0;border-bottom:1px solid rgba(243,220,151,.3);padding:6px 10px}'+'body.in .tabs button{flex:0 0 auto;flex-direction:row;gap:8px;font-size:14px;padding:8px 16px;border-radius:12px}body.in .tabs button.on{background:rgba(255,214,0,.14)}body.in .tabs button span{font-size:18px}'+'body.in .hero .ww{transform:scale(.95);margin:48px auto 54px}.hero .ww{margin-top:40px}'+'}';
  // two-column desktop layout without holes: each card takes exactly the height it needs (masonry), so the next card moves up under it
  (function () {
    var wide = window.matchMedia('(min-width:1000px)'), q = 0, ro = window.ResizeObserver ? new ResizeObserver(function () { go() }) : null, seen = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
    function lay() {
      q = 0; var a = document.getElementById('app'); if (!a) return;
      var on = wide.matches && document.body.classList.contains('in');
      [].forEach.call(a.children, function (el) {
        if (ro && seen && !seen.has(el)) { seen.add(el); ro.observe(el) }
        if (!on) { el.style.gridRowEnd = ''; return }
        var cs = getComputedStyle(el); if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return;
        var h = el.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
        el.style.gridRowEnd = 'span ' + Math.max(1, Math.ceil(h / 4));
      });
    }
    function go() { if (!q) q = requestAnimationFrame(lay) }
    window.PLLAY = function () { if (q) { cancelAnimationFrame(q); q = 0 } lay() };   // the Planner lays the cards out right after drawing, before the first paint (no flicker on desktop, Sam 15 Dec 2026)
    function start() { var a = document.getElementById('app'); if (!a) return setTimeout(start, 300); new MutationObserver(go).observe(a, { childList: true }); go() }
    if (wide.addEventListener) wide.addEventListener('change', go); window.addEventListener('resize', go);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    window.WWLAY = go;
  })();
  var st = document.createElement('style'); st.id = 'wwskin'; st.textContent = css; document.head.appendChild(st);

  function bg() {
    if (document.querySelector('.wflt')) return;
    var fl = document.createElement('div'); fl.className = 'wflt';
    for (var i = 0; i < 16; i++) {
      var e = document.createElement('i'); e.textContent = RICH[i % RICH.length];
      e.style.left = (Math.random() * 94) + '%'; e.style.fontSize = (20 + Math.random() * 22) + 'px';
      e.style.animationDuration = (16 + Math.random() * 16) + 's'; e.style.animationDelay = (-Math.random() * 30) + 's';
      fl.appendChild(e);
    }
    var sp = document.createElement('div'); sp.className = 'wsp';
    for (var j = 0; j < 22; j++) {
      var b = document.createElement('b'); b.style.left = (Math.random() * 100) + '%'; b.style.top = (Math.random() * 100) + '%';
      b.style.animationDuration = (2 + Math.random() * 4) + 's'; b.style.animationDelay = (-Math.random() * 5) + 's'; sp.appendChild(b);
    }
    document.body.insertBefore(sp, document.body.firstChild); document.body.insertBefore(fl, document.body.firstChild);
  }
  var cur = -1, timer = 0;
  // the member's own photo in the middle of the wheel (kept on this device; the Planner also syncs it with the account)
  function photo() { try { return localStorage.getItem('ww_photo') || '' } catch (e) { return '' } }
  function face() { var p = photo(); return p && /^data:image\//.test(p) ? '<img alt="You" src="' + p + '">' : '<span>🧍</span>' }
  function store(d) {
    try { localStorage.setItem('ww_photo', d) } catch (e) {}
    window.dispatchEvent(new CustomEvent('ww-photo', { detail: d }));
    document.querySelectorAll('.ww .core').forEach(function (k) { var o = k.querySelector('img,span'); if (o) o.outerHTML = face() });
  }
  // crop editor: starts on the detected face (or the top-centre of a portrait); drag and zoom to adjust
  function editor(img) {
    var V = 260, ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(3,8,18,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:700 14px Montserrat,system-ui,sans-serif;color:#F3DC97;touch-action:none';
    ov.innerHTML = '<div>Move and zoom so your face fills the circle</div><canvas width="' + V * 2 + '" height="' + V * 2 + '" style="width:' + V + 'px;height:' + V + 'px;border-radius:50%;border:3px solid #F3DC97;box-shadow:0 0 30px rgba(243,220,151,.5);cursor:grab;touch-action:none"></canvas>' +
      '<input type="range" min="1" max="6" step="0.01" style="width:240px;accent-color:#F3DC97"><div style="display:flex;gap:10px"><button data-x="c" style="padding:10px 18px;border-radius:12px;border:1.5px solid #F3DC97;background:none;color:#F3DC97;font:inherit">Cancel</button><button data-x="s" style="padding:10px 22px;border-radius:12px;border:0;background:#F3DC97;color:#0B1F3A;font:inherit">Save photo</button></div>';
    document.body.appendChild(ov);
    var cv = ov.querySelector('canvas'), cx = cv.getContext('2d'), zr = ov.querySelector('input');
    var base = Math.min(img.width, img.height), st = { z: 1, x: img.width / 2, y: img.height / 2 };
    function head(fx, fy, fs) { st.z = Math.max(1, Math.min(6, base / fs)); st.x = fx; st.y = fy; zr.value = st.z; draw() }
    // default guess for a portrait: the head sits in the top-centre
    head(img.width / 2, img.height * 0.2, Math.min(img.width * 0.42, img.height * 0.3));
    if ('FaceDetector' in window) { try { new FaceDetector({ fastMode: true }).detect(img).then(function (f) { if (f && f[0]) { var b = f[0].boundingBox; head(b.x + b.width / 2, b.y + b.height * 0.42, Math.max(b.width, b.height) * 1.7) } }).catch(function () {}) } catch (e) {} }
    function draw() {
      var s = base / st.z; st.x = Math.min(Math.max(st.x, s / 2), img.width - s / 2); st.y = Math.min(Math.max(st.y, s / 2), img.height - s / 2);
      cx.clearRect(0, 0, V * 2, V * 2); cx.drawImage(img, st.x - s / 2, st.y - s / 2, s, s, 0, 0, V * 2, V * 2);
    }
    zr.oninput = function () { st.z = +zr.value; draw() };
    var drag = null;
    cv.onpointerdown = function (e) { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId) };
    cv.onpointermove = function (e) { if (!drag) return; var k = (base / st.z) / V; st.x -= (e.clientX - drag.x) * k; st.y -= (e.clientY - drag.y) * k; drag = { x: e.clientX, y: e.clientY }; draw() };
    cv.onpointerup = cv.onpointercancel = function () { drag = null };
    cv.onwheel = function (e) { e.preventDefault(); st.z = Math.min(6, Math.max(1, st.z * (e.deltaY < 0 ? 1.08 : 0.93))); zr.value = st.z; draw() };
    ov.onclick = function (e) {
      var x = e.target.getAttribute && e.target.getAttribute('data-x'); if (!x) return;
      if (x === 's') { var o = document.createElement('canvas'); o.width = o.height = 240; var s = base / st.z; o.getContext('2d').drawImage(img, st.x - s / 2, st.y - s / 2, s, s, 0, 0, 240, 240); store(o.toDataURL('image/jpeg', 0.85)) }
      ov.remove();
    };
  }
  function pick() {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
    f.onchange = function () {
      var file = f.files && f.files[0]; if (!file) return;
      var img = new Image(); img.onload = function () { editor(img) }; img.src = URL.createObjectURL(file);
    };
    f.click();
  }
  document.addEventListener('click', function (e) { var k = e.target.closest && e.target.closest('.ww .core'); if (k) { e.preventDefault(); pick() } });
  function build(lvl, mini) {
    var S = mini ? 230 : 290, R = mini ? 92 : 118, c = S / 2;
    var h = '<div class="arc"></div><div class="rg"></div><div class="rg r2"></div><div class="rg r3"></div><div class="core" title="Tap to add your photo">' + face() + '<b>YOU</b><em>📷</em></div>';
    LV.forEach(function (L, j) {
      var a = (-90 + j * 45) * Math.PI / 180, x = c + Math.cos(a) * R, y = c + Math.sin(a) * R;
      var g = 'g' + (1 + Math.floor(j / 2));
      var cls = 'orb ' + g + (lvl >= 0 ? (j < lvl ? ' dn' : j === lvl ? ' me' : ' dim') : '');
      h += '<div class="' + cls + '" data-j="' + j + '" style="left:' + x + 'px;top:' + y + 'px;animation-delay:' + (j * .35) + 's">' + L[0] + '<i>' + (j + 1) + '</i><small>' + L[1] + '</small></div>';
    });
    h += '<div class="you">' + (lvl >= 0 ? '📍 YOU ARE HERE · LEVEL ' + (lvl + 1) + ' OF 8' : '8 LEVELS · WHERE ARE YOU?') + '</div>';
    var d = document.createElement('div'); d.className = 'ww' + (mini ? ' mini' : ''); d.innerHTML = h; return d;
  }
  function shimmer(w) {   // no level yet: the levels light up one after another, poorest to richest
    clearInterval(timer); var k = 0;
    timer = setInterval(function () {
      var o = w.querySelectorAll('.orb'); if (!o.length || cur >= 0) return clearInterval(timer);
      var e = o[k % 8]; e.classList.remove('sh'); void e.offsetWidth; e.classList.add('sh'); k++;
    }, 650);
  }
  function place(lvl) {
    var h = document.querySelector('.hero'); if (!h) return;
    var old = h.querySelector('.ww'); var w = build(lvl, false);
    if (old) old.replaceWith(w); else h.insertBefore(w, h.querySelector('h1'));
    if (lvl < 0) shimmer(w);
  }
  window.WW = {
    set: function (lvl) { cur = (typeof lvl === 'number') ? lvl : -1; place(cur); },
    build: build, levels: LV, photo: function (d) { try { if (d) localStorage.setItem('ww_photo', d) } catch (e) {} document.querySelectorAll('.ww .core').forEach(function (k) { var o = k.querySelector('img,span'); if (o) o.outerHTML = face() }) }
  };
  function go() { bg(); if (!document.querySelector('.hero .ww')) place(cur); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
