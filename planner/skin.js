/* ✨ Skin check in the Reels Studio (Sam, 19 Dec 2026)
   Free phone version: one selfie in daylight, read on this phone only (nothing is uploaded).
   It reads tone depth, undertone, shine, redness, even tone, under-eye darkness and the light, then suggests
   general product types and sets the Studio's beauty filter. General beauty tips, not medical advice.
   The detailed analysis is coming: members can join the waiting list. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  // face points (MediaPipe face mesh) for each patch of skin
  var R = { fh: [151, 9, 108, 337], nose: [4, 5, 195], lc: [50, 101, 118, 205], rc: [280, 330, 347, 425], chin: [199, 175, 200], le: [230, 231, 229], re: [450, 451, 449] };
  function lab(r, g, b) {
    var f = function (c) { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92 }; r = f(r); g = f(g); b = f(b);
    var x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    var h = function (t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116 }; x = h(x); y = h(y); z = h(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function patch(ctx, W, H, P, ids, rad) {   // average colour and shine of a small patch around these points
    var n = 0, L = 0, a = 0, b = 0, hi = 0, Ls = [];
    ids.forEach(function (i) { var p = P[i]; if (!p) return; var cx = Math.round(p.x * W), cy = Math.round(p.y * H), r = Math.max(2, Math.round(rad));
      var x0 = Math.max(0, cx - r), y0 = Math.max(0, cy - r), w = Math.min(W - x0, 2 * r), h = Math.min(H - y0, 2 * r); if (w < 2 || h < 2) return;
      var d = ctx.getImageData(x0, y0, w, h).data;
      for (var k = 0; k < d.length; k += 8) { var c = lab(d[k], d[k + 1], d[k + 2]); L += c[0]; a += c[1]; b += c[2]; n++; Ls.push(c[0]); if (c[0] > 80 && Math.sqrt(c[1] * c[1] + c[2] * c[2]) < 14) hi++ } });
    if (!n) return null; L /= n; a /= n; b /= n; var v = Ls.reduce(function (t, x) { return t + (x - L) * (x - L) }, 0) / n;
    return { L: L, a: a, b: b, hi: hi / n, sd: Math.sqrt(v) };
  }
  function read(video, P) {
    var W = video.videoWidth, H = video.videoHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(video, 0, 0, W, H);
    var fw = Math.abs(P[454].x - P[234].x) * W, rad = fw * 0.035, S = {};
    Object.keys(R).forEach(function (k) { S[k] = patch(ctx, W, H, P, R[k], k === 'le' || k === 're' ? rad * 0.6 : rad) });
    return S;
  }
  function judge(S) {
    if (!S.lc || !S.rc || !S.fh) return null;
    var ck = { L: (S.lc.L + S.rc.L) / 2, a: (S.lc.a + S.rc.a) / 2, b: (S.lc.b + S.rc.b) / 2 };
    var ita = Math.atan2(ck.L - 50, Math.max(0.5, ck.b)) * 180 / Math.PI;   // individual typology angle: skin tone depth from colour
    var tone = ita > 55 ? 'very light' : ita > 41 ? 'light' : ita > 28 ? 'medium' : ita > 10 ? 'tan' : ita > -30 ? 'brown' : 'deep';
    var hue = Math.atan2(ck.b, ck.a) * 180 / Math.PI, under = hue > 60 ? 'warm' : hue < 50 ? 'cool' : 'neutral';
    var tz = ((S.fh.hi || 0) + (S.nose ? S.nose.hi : 0)) / (S.nose ? 2 : 1), chk = (S.lc.hi + S.rc.hi) / 2;
    var type = tz > 0.06 && chk > 0.04 ? 'oily' : tz > 0.05 ? 'combination' : 'normal';
    var red = ck.a - (S.fh.a || ck.a), redL = ck.a > 21 || red > 6 ? 2 : ck.a > 17 || red > 3.5 ? 1 : 0;
    var zs = [S.fh, S.lc, S.rc, S.chin].filter(Boolean).map(function (z) { return z.L }), mu = zs.reduce(function (t, x) { return t + x }, 0) / zs.length;
    var even = Math.sqrt(zs.reduce(function (t, x) { return t + (x - mu) * (x - mu) }, 0) / zs.length), uneven = even > 7 ? 2 : even > 4.5 ? 1 : 0;
    var eye = S.le && S.re ? ck.L - (S.le.L + S.re.L) / 2 : 0, circ = eye > 14 ? 2 : eye > 8 ? 1 : 0;
    var side = Math.abs(S.lc.L - S.rc.L), light = mu < 38 ? 'dark' : side > 12 ? 'side' : mu > 85 ? 'bright' : 'ok';
    return { tone: tone, under: under, type: type, redL: redL, uneven: uneven, circ: circ, light: light, ita: Math.round(ita) };
  }
  function advice(J) {
    var prep = [], mk = [], reel = [];
    prep.push(J.type === 'oily' ? 'A gentle foaming cleanser and a light, oil-free gel moisturiser' : J.type === 'combination' ? 'A gentle cleanser, a light moisturiser all over, and a little more on the cheeks if they feel tight' : 'A mild cream cleanser and a hydrating moisturiser (hyaluronic acid or ceramides)');
    prep.push('Sunscreen SPF 30+ every morning, even indoors near windows');
    if (J.uneven) prep.push('For uneven tone: a vitamin C or niacinamide serum in the morning (results take weeks)');
    if (J.redL) prep.push('For redness: fragrance-free, soothing products (centella, aloe, niacinamide); skip harsh scrubs');
    mk.push(J.type === 'oily' || J.type === 'combination' ? 'A mattifying primer on the forehead and nose' : 'A hydrating primer for a fresh, dewy finish');
    mk.push('Foundation or skin tint in a <b>' + J.tone + '</b> shade with a <b>' + J.under + '</b> undertone' + (J.under === 'warm' ? ' (look for "W", golden or yellow)' : J.under === 'cool' ? ' (look for "C", pink or rosy)' : ' (look for "N", or test between warm and cool)') + '. Test it on the jaw in daylight.');
    if (J.redL) mk.push('A green-tinted colour corrector on red areas, thinly, before foundation');
    if (J.circ) mk.push(/deep|brown|tan/.test(J.tone) ? 'An orange or peach corrector under the eyes, then concealer' : 'A peach or salmon corrector under the eyes, then concealer one shade lighter');
    mk.push(J.under === 'warm' ? 'Blush and lips in peach, coral or warm nude' : J.under === 'cool' ? 'Blush and lips in rose, berry or cool pink' : 'Blush and lips in soft rose or dusty nude');
    if (J.type !== 'normal') mk.push('Blotting papers or a light powder on the T-zone just before recording');
    reel.push(J.light === 'dark' ? 'Too dark: face a window or switch on the ring light' : J.light === 'side' ? 'The light comes from one side: turn to face the window, or use the ring light' : J.light === 'bright' ? 'Very bright: step back from the window a little to stop shine' : 'Your light is good');
    reel.push('Keep the camera at eye level, about an arm\'s length away');
    if (J.type !== 'normal') reel.push('The "Studio" beauty filter calms the shine: tap Apply below');
    return { prep: prep, mk: mk, reel: reel };
  }
  function best(J) { var fx = J.light === 'dark' ? 'bright' : J.type === 'normal' ? (J.uneven ? 'natural' : 'glow') : 'studio'; var st = 45 + (J.uneven ? 15 : 0) + (J.redL ? 10 : 0) + (J.type === 'oily' ? 10 : 0); return { fx: fx, fxs: Math.min(85, st) } }
  function sheet(html) { var o = document.createElement('div'); o.className = 'tpsk'; o.setAttribute('data-nolt', '');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(3,8,20,.9);overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 20px);color:#fff;font-family:Montserrat,system-ui,sans-serif';
    o.innerHTML = '<div style="max-width:520px;margin:0 auto;background:#0E1F3D;border:1px solid rgba(212,175,55,.45);border-radius:22px;padding:18px 16px">' + html + '</div>'; document.body.appendChild(o); return o }
  var LI = function (L) { return '<ul style="margin:6px 0 0;padding-left:18px;font-size:15px;line-height:1.55">' + L.map(function (x) { return '<li style="margin:4px 0">' + x + '</li>' }).join('') + '</ul>' };
  var CHIP = function (ic, t, v) { return '<div style="flex:1 1 45%;min-width:0;padding:10px;border-radius:14px;background:rgba(255,255,255,.06)"><small style="display:block;color:#F3DC97;font-size:12px">' + ic + ' ' + t + '</small><b style="font-size:16px">' + v + '</b></div>' };
  var LV = ['low', 'some', 'noticeable'];
  function show(J, k) {
    var A = advice(J), B = best(J), u = (function () { try { return JSON.parse(localStorage.getItem('pl_s') || '{}') } catch (e) { return {} } })();
    var o = sheet('<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:22px">✨ My skin check</h2><button data-x style="border:1px solid #D4AF37;background:transparent;color:#F3DC97;border-radius:999px;padding:8px 14px;font-weight:800">✕ Close</button></div>' +
      '<p style="font-size:15.5px;line-height:1.5;margin:10px 0">Your skin looks <b style="color:#F3C448">' + (J.type === 'normal' ? 'balanced (normal)' : J.type) + '</b>, with a <b style="color:#F3C448">' + J.tone + '</b> tone and a <b style="color:#F3C448">' + J.under + '</b> undertone.</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' + CHIP('💧', 'Skin type (looks)', J.type === 'normal' ? 'Normal' : J.type.charAt(0).toUpperCase() + J.type.slice(1)) + CHIP('🎨', 'Tone · undertone', J.tone + ' · ' + J.under) + CHIP('🌹', 'Redness', LV[J.redL]) + CHIP('🌗', 'Even tone', ['even', 'a little uneven', 'uneven'][J.uneven]) + CHIP('👁️', 'Under-eyes', ['bright', 'light shadows', 'darker'][J.circ]) + CHIP('💡', 'Your light', { ok: 'good', dark: 'too dark', side: 'from one side', bright: 'very bright' }[J.light]) + '</div>' +
      '<h3 style="margin:16px 0 0;color:#F3C448;font-size:18px">🧴 Skin prep</h3>' + LI(A.prep) +
      '<h3 style="margin:14px 0 0;color:#F3C448;font-size:18px">💄 Make-up that suits you</h3>' + LI(A.mk) +
      '<h3 style="margin:14px 0 0;color:#F3C448;font-size:18px">🎬 For your reel</h3>' + LI(A.reel) +
      (J.redL === 2 || J.uneven === 2 ? '<p style="margin:12px 0 0;padding:10px;border-radius:12px;background:rgba(255,143,176,.12);font-size:14px">If redness, spots or dark patches bother you or don\'t settle, a dermatologist can check them properly.</p>' : '') +
      '<button data-ap style="width:100%;margin-top:16px;padding:14px;border:0;border-radius:14px;background:#D4AF37;color:#0E1F3D;font:900 16px Montserrat,system-ui">✨ Apply my best filter (' + B.fx.charAt(0).toUpperCase() + B.fx.slice(1) + ', ' + B.fxs + '%)</button>' +
      '<div style="margin-top:16px;padding:14px;border-radius:16px;border:1px dashed rgba(243,196,72,.6);background:rgba(243,196,72,.06)"><b style="font-size:16px">🔬 Detailed skin analysis: coming soon</b><p style="font-size:14px;line-height:1.5;margin:6px 0 10px;color:#DDE5F3">A deeper, AI-powered report of your skin with a full routine. Stay tuned: send your details and you\'ll be notified as soon as it\'s ready.</p>' +
        '<input data-ph inputmode="tel" placeholder="WhatsApp number (optional)" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font-size:15px"><button data-nt style="width:100%;margin-top:8px;padding:12px;border-radius:14px;border:1px solid #D4AF37;background:transparent;color:#F3DC97;font:800 15px Montserrat,system-ui">🔔 Notify me when it\'s ready</button><small data-nm style="display:block;margin-top:6px;color:#9FB2CF"></small></div>' +
      (window.PLADMIN ? '<button data-wl style="width:100%;margin-top:10px;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font-weight:800">👑 Waiting list</button><div data-wll style="font-size:13px"></div>' : '') +
      '<p style="font-size:12px;color:#9FB2CF;margin:14px 0 0;line-height:1.45">General beauty tips from one photo on this phone, not medical advice. Lighting and the camera change how skin looks. Your photo is not saved or uploaded.</p>');
    var close = function () { o.remove() }; o.querySelector('[data-x]').onclick = close;
    o.querySelector('[data-ap]').onclick = function () { if (k && k.apply) k.apply(B); close() };
    o.querySelector('[data-nt]').onclick = function () { var m = o.querySelector('[data-nm]'); if (!u.t) { m.textContent = 'Please log in first.'; return } m.textContent = 'Sending…';
      fetch('/api/pl/skinwait', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: u.t, em: u.em, name: u.name || '', ph: o.querySelector('[data-ph]').value.trim(), skin: J.type + ', ' + J.tone + ', ' + J.under }) })
        .then(function (r) { return r.json() }).then(function (j) { m.textContent = j && j.ok ? '✅ You\'re on the list. We\'ll let you know when it\'s ready.' : 'Could not send. Try again.' }).catch(function () { m.textContent = 'No connection. Try again.' }) };
    var wl = o.querySelector('[data-wl]'); if (wl) wl.onclick = function () { var box = o.querySelector('[data-wll]'); box.textContent = 'Loading…';
      fetch('/api/pl/skinwait', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: u.t, list: 1 }) }).then(function (r) { return r.json() }).then(function (j) {
        box.innerHTML = j && j.ok ? '<p><b>' + j.L.length + '</b> waiting</p>' + j.L.map(function (x) { return '<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)">' + esc(x.name || x.em) + ' · ' + esc(x.em) + (x.ph ? ' · ' + esc(x.ph) : '') + '<br><small style="color:#9FB2CF">' + esc(x.skin) + ' · ' + esc(String(x.at).slice(0, 10)) + '</small></div>' }).join('') : 'Could not load.' }).catch(function () { box.textContent = 'No connection.' }) };
    return o;
  }
  // run: k = { video, face (a promise of the face landmarker), apply(best), tip(msg) }
  function run(k) {
    var v = k.video; if (!v || !v.videoWidth) { k.tip && k.tip('Open the camera first.'); return }
    k.tip && k.tip('🔍 Hold still, face the light…');
    Promise.resolve(k.face()).then(function (F) {
      var res = F.detectForVideo(v, performance.now()), P = res && res.faceLandmarks && res.faceLandmarks[0];
      if (!P) { k.tip && k.tip('No face found. Look straight at the camera in good light and try again.'); return }
      var J = judge(read(v, P)); if (!J) { k.tip && k.tip('Could not read your skin. Try again facing a window.'); return }
      try { localStorage.setItem('pl_skin', JSON.stringify({ at: Date.now(), J: J })) } catch (e) {}
      show(J, k);
    }).catch(function () { k.tip && k.tip('Could not load the skin check. Check your internet and try again.') });
  }
  // standalone: its own front camera (Health section), same check; the filter button opens the Reels Studio tip instead
  var FP = null;
  function face() { if (FP) return FP; FP = import('/planner/mp/vision_bundle.mjs').then(function (V) { return V.FilesetResolver.forVisionTasks('/planner/mp/wasm').then(function (fs) {
    var go = function (d) { return V.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: '/planner/mp/face_landmarker.task', delegate: d }, runningMode: 'VIDEO', numFaces: 1 }) }; return go('GPU').catch(function () { return go('CPU') }) }) }); FP.catch(function () { FP = null }); return FP }
  function open() {
    var o = document.createElement('div'); o.setAttribute('data-nolt', ''); o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;font-family:Montserrat,system-ui,sans-serif';
    o.innerHTML = '<video playsinline muted autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)"></video>' +
      '<div style="position:absolute;left:50%;top:44%;width:62vmin;height:80vmin;transform:translate(-50%,-50%);border:3px dashed rgba(243,196,72,.8);border-radius:50%"></div>' +
      '<div style="position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:12px;right:12px;display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px;text-shadow:0 1px 4px #000">✨ Skin check</b><button data-x style="border:1px solid #D4AF37;background:rgba(0,0,0,.4);color:#F3DC97;border-radius:999px;padding:9px 16px;font-weight:800">✕ Close</button></div>' +
      '<div data-tip style="position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 96px);text-align:center;font-size:15px;text-shadow:0 1px 4px #000">Face a window, no filters, fit your face in the oval</div>' +
      '<button data-go style="position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 24px);transform:translateX(-50%);padding:16px 28px;border:0;border-radius:999px;background:#D4AF37;color:#0E1F3D;font:900 17px Montserrat,system-ui">📸 Check my skin</button>';
    document.body.appendChild(o);
    var v = o.querySelector('video'), st = null, tip = function (m) { o.querySelector('[data-tip]').textContent = m };
    var stop = function () { if (st) st.getTracks().forEach(function (t) { t.stop() }); o.remove() };
    o.querySelector('[data-x]').onclick = stop;
    navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }).then(function (s) { st = s; v.srcObject = s; face() }).catch(function () { tip('Camera blocked. Allow the camera for this app and try again.') }) : tip('This browser has no camera access.');
    o.querySelector('[data-go]').onclick = function () { run({ video: v, face: face, tip: tip, apply: function () { if (window.FX && FX.toast) FX.toast('🎬 Your best filter is set when you run the skin check inside the Reels Studio') } }) };
  }
  window.SKIN = { run: run, judge: judge, advice: advice, best: best, show: show, open: open };
})();
