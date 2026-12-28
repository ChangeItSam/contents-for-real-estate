/* 🗺️ Skin Studio face report (Sam, 27 Dec 2026): the deep scan drawn on the front selfie, like a clinic report —
   coloured zones placed with on-phone face points (MediaPipe, /planner/mp), score cards out of 100 with lines to the zones,
   and a profile strip. The photo stays in memory only: nothing is saved unless the person taps "Save image" to keep it on their phone. */
(function () {
  if (window.SKMAP) return;
  var FP = null;
  function lm() { if (FP) return FP; FP = import('/planner/mp/vision_bundle.mjs').then(function (V) { return V.FilesetResolver.forVisionTasks('/planner/mp/wasm').then(function (fs) {
    var go = function (d) { return V.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: '/planner/mp/face_landmarker.task', delegate: d }, runningMode: 'IMAGE', numFaces: 1 }) }; return go('GPU').catch(function () { return go('CPU') }) }) }); FP.catch(function () { FP = null }); return FP }
  // live camera tracker (VIDEO mode) + face checks (Sam, 28 Dec 2026): a photo is taken only when a whole, steady, well-lit face is in the circle
  var FV = null;
  function lmV() { if (FV) return FV; FV = import('/planner/mp/vision_bundle.mjs').then(function (V) { return V.FilesetResolver.forVisionTasks('/planner/mp/wasm').then(function (fs) {
    var go = function (d) { return V.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: '/planner/mp/face_landmarker.task', delegate: d }, runningMode: 'VIDEO', numFaces: 1, outputFacialTransformationMatrixes: true }) }; return go('GPU').catch(function () { return go('CPU') }) }) }); FV.catch(function () { FV = null }); return FV }
  // P = landmarks (0-1 of the W×H frame); sq = judge inside the centred square the person sees in the circle
  function judge(P, W, H, view, ctx) {
    ctx = ctx || {}; if (!P) return { ok: false, msg: view === 'close_up' ? 'Bring the camera close to your forehead' : '🙂 Put your whole face inside the circle' };
    var s = Math.min(W, H), ox = (W - s) / 2, oy = (H - s) / 2, q = function (i) { return { x: (P[i].x * W - ox) / s, y: (P[i].y * H - oy) / s } }, d = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y) };
    var T = q(10), Cn = q(152), L = q(234), R = q(454), N = q(1), out = { yaw: 0, pitch: 0 };
    var xs = [T.x, Cn.x, L.x, R.x], ys = [T.y, Cn.y, L.y, R.y], cx = (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, cy = (T.y + Cn.y) / 2, hh = Cn.y - T.y;
    out.cx = cx; out.cy = cy; out.hh = hh;
    var r = (N.x - L.x) / ((R.x - L.x) || 1e-6); out.yaw = r - .5;
    if (ctx.M) { var m = ctx.M; out.pitch = Math.atan2(m[6], m[10]) * 57.3 }
    if (view === 'close_up') { if (hh > 0 && hh < .55) return Object.assign(out, { ok: false, msg: '🔍 Come much closer: fill the circle with your forehead' }); return Object.assign(out, { ok: true }) }
    var edge = Math.min.apply(0, xs.concat(ys)) < .03 || Math.max.apply(0, xs.concat(ys)) > .97;
    if (edge && hh > .8) return Object.assign(out, { ok: false, msg: '↔️ Move back a little: forehead to chin must fit' });
    if (edge) return Object.assign(out, { ok: false, msg: '🎯 Move your face to the centre of the circle' });
    if (hh < .42) return Object.assign(out, { ok: false, msg: '🔍 Come closer' });
    if (hh > .9) return Object.assign(out, { ok: false, msg: '↔️ Move back a little' });
    if (Math.abs(cx - .5) > .14 || Math.abs(cy - .5) > .14) return Object.assign(out, { ok: false, msg: '🎯 Move your face to the centre of the circle' });
    var eo = function (a, b, c, e) { return d(q(a), q(b)) / (d(q(c), q(e)) || 1e-6) }, eyes = (eo(159, 145, 33, 133) + eo(386, 374, 362, 263)) / 2; out.eyes = eyes;
    if (view === 'front') { if (Math.abs(out.yaw) > .12) return Object.assign(out, { ok: false, msg: '👀 Look straight at the camera' }); if (eyes < .14) return Object.assign(out, { ok: false, msg: '👁️ Open your eyes and look at the camera' }) }
    if (view === 'left' || view === 'right') { if (Math.abs(out.yaw) < .16) return Object.assign(out, { ok: false, msg: view === 'left' ? '👉 Turn your head slowly to the right' : '👈 Turn your head slowly to the left' });
      if (view === 'right' && ctx.leftYaw && (out.yaw > 0) === (ctx.leftYaw > 0)) return Object.assign(out, { ok: false, msg: '👈 Other way: turn your head to the left' }) }
    if (view === 'chin_up') { if (Math.abs(out.yaw) > .15) return Object.assign(out, { ok: false, msg: '👀 Face the camera, then lift your chin' }); if (ctx.M && ctx.p0 != null && Math.abs(out.pitch - ctx.p0) < 10) return Object.assign(out, { ok: false, msg: '⬆️ Lift your chin up a little more' }) }
    return Object.assign(out, { ok: true });
  }
  // for a finished photo (upload / phone camera): is the whole face there?
  function checkImg(src, view) { return load(src).then(function (img) { return lm().then(function (F) { var res = F.detect(img), P = res && res.faceLandmarks && res.faceLandmarks[0];
    if (!P) return { ok: false, msg: view === 'close_up' ? '' : '🙂 No face found in that photo. Use a photo with your whole face, forehead to chin.', soft: view === 'close_up' };
    var W = img.width, H = img.height, xs = [10, 152, 234, 454].map(function (i) { return P[i].x }), ys = [10, 152, 234, 454].map(function (i) { return P[i].y });
    if (view !== 'close_up' && (Math.min.apply(0, xs.concat(ys)) < .01 || Math.max.apply(0, xs.concat(ys)) > .99)) return { ok: false, msg: '✂️ Part of your face is cut off. Forehead to chin must be in the photo.' };
    if (view !== 'close_up' && (P[152].y - P[10].y) * H < Math.min(W, H) * .25) return { ok: false, msg: '🔍 Your face is too small in that photo. Use a closer photo.' };
    var pd = function (a, b) { return Math.hypot((P[a].x - P[b].x) * W, (P[a].y - P[b].y) * H) }, j = { eyes: (pd(159, 145) / (pd(33, 133) || 1e-6) + pd(386, 374) / (pd(362, 263) || 1e-6)) / 2 }; if (view === 'front') { var r = (P[1].x - P[234].x) / ((P[454].x - P[234].x) || 1e-6); if (Math.abs(r - .5) > .15) return { ok: false, msg: '👀 Use a photo where you look straight at the camera.' }; if (j.eyes != null && j.eyes < .12) return { ok: false, msg: '👁️ Your eyes look closed in that photo. Use one with eyes open.' } }
    return { ok: true } }) }).catch(function () { return { ok: true, nocheck: 1 } }) }
  function load(src) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im) }; im.onerror = no; im.src = src }) }
  var ZC = { forehead: '#8E9CE8', under_eyes: '#B9E39B', nose: '#7FD3E6', left_cheek: '#F6A38A', right_cheek: '#F6A38A', chin: '#F7C76B', jawline: '#E8A6D9', mouth_area: '#F7C76B', temples: '#8E9CE8', neck: '#B6B6B6' };
  var ZNM = { forehead: 'FOREHEAD', under_eyes: 'UNDER-EYE', nose: 'T-ZONE', left_cheek: 'CHEEK', right_cheek: 'CHEEK', chin: 'CHIN', jawline: 'JAWLINE', mouth_area: 'MOUTH', temples: 'TEMPLES', neck: 'NECK' };
  var OBN = { visible_shine: 'Shine', dry_looking: 'Dry look', flaky_looking: 'Flaky look', visible_texture: 'Texture', uneven_looking_tone: 'Uneven tone', dark_spots_look: 'Dark spots', redness: 'Redness', blemish_like_spots: 'Blemishes', blackhead_like_dots: 'Blackheads', visible_pores: 'Pores', under_eye_shadow: 'Dark circles', puffiness_look: 'Puffiness', fine_lines_look: 'Fine lines', dull_look: 'Dullness', ingrown_hair_like_bumps: 'Razor bumps', lip_dryness: 'Dry lips' };
  var LVW = { slight: 'Mild', some: 'Moderate', noticeable: 'Visible' };
  // [key, label, icon, higherIsBetter, zone it points to]
  var MET = [['moisture_look', 'Moisture look', '💧', 1, 'forehead'], ['pore_visibility', 'Pore size', '🔍', 0, 'nose'], ['redness', 'Redness', '🌹', 0, 'right_cheek'], ['dark_circles', 'Dark circles', '👁️', 0, 'under_eyes'], ['smoothness', 'Skin texture', '🌊', 1, 'chin'],
    ['oiliness_tzone', 'Oiliness (T-zone)', '💦', 0, 'nose'], ['blemishes', 'Blemishes', '🔘', 0, 'left_cheek'], ['pigmentation', 'Pigmentation', '🟤', 0, 'left_cheek'], ['fine_lines', 'Fine lines', '〰️', 0, 'forehead']];
  function word(v, good) { if (good) return v >= 70 ? ['Good', '#1E9E6A'] : v >= 45 ? ['Moderate', '#C98A12'] : ['Low', '#D9534F']; return v <= 35 ? ['Low', '#1E9E6A'] : v <= 65 ? ['Moderate', '#C98A12'] : ['High', '#D9534F'] }
  // zone ellipses from face points (image pixels); fallback = proportions of a centred face
  function zonesFrom(P, W, H) {
    var p = function (i) { return { x: P[i].x * W, y: P[i].y * H } }, d = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y) }, mid = function (a, b, t) { t = t == null ? .5 : t; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t } };
    var L = p(234), R = p(454), fw = d(L, R), top = p(10), brow = mid(p(105), p(334)), chin = p(152), noseT = p(4);
    var Z = { _m: { cx: (L.x + R.x) / 2, cy: mid(top, chin).y, fw: fw } };
    Z.forehead = { c: mid(top, brow, .55), rx: fw * .30, ry: d(top, brow) * .42 };
    var eL = mid(p(33), p(133)), eR = mid(p(362), p(263)), ew = d(p(33), p(133));
    Z.under_eyes = { c: { x: eL.x, y: eL.y + ew * .55 }, rx: ew * .62, ry: ew * .32, c2: { x: eR.x, y: eR.y + ew * .55 } };
    Z.nose = { c: mid(p(168), noseT, .55), rx: d(p(129), p(358)) * .42, ry: d(p(168), noseT) * .62 };
    Z.left_cheek = { c: p(425), rx: fw * .14, ry: fw * .17 }; Z.right_cheek = { c: p(205), rx: fw * .14, ry: fw * .17 };   // the person's own left cheek is on the right of the photo
    Z.chin = { c: mid(p(17), chin, .5), rx: fw * .20, ry: d(p(17), chin) * .55 };
    Z.jawline = { c: mid(p(172), chin, .45), rx: fw * .12, ry: fw * .08, c2: mid(p(397), chin, .45) };
    Z.mouth_area = { c: mid(p(0), p(17), .5), rx: fw * .17, ry: fw * .08 };
    return Z;
  }
  function zonesGuess(W, H) { var cx = W / 2, fw = W * .5, cy = H * .5; return { _m: { cx: cx, cy: cy, fw: fw }, forehead: { c: { x: cx, y: cy - fw * .55 }, rx: fw * .3, ry: fw * .14 }, under_eyes: { c: { x: cx - fw * .2, y: cy - fw * .12 }, rx: fw * .12, ry: fw * .06, c2: { x: cx + fw * .2, y: cy - fw * .12 } }, nose: { c: { x: cx, y: cy }, rx: fw * .1, ry: fw * .2 }, left_cheek: { c: { x: cx + fw * .28, y: cy + fw * .12 }, rx: fw * .14, ry: fw * .17 }, right_cheek: { c: { x: cx - fw * .28, y: cy + fw * .12 }, rx: fw * .14, ry: fw * .17 }, chin: { c: { x: cx, y: cy + fw * .6 }, rx: fw * .2, ry: fw * .1 }, mouth_area: { c: { x: cx, y: cy + fw * .38 }, rx: fw * .17, ry: fw * .08 }, jawline: { c: { x: cx - fw * .3, y: cy + fw * .5 }, rx: fw * .12, ry: fw * .08, c2: { x: cx + fw * .3, y: cy + fw * .5 } } } }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
  function draw(img, r, Zimg, prof, at) {
    var W = 1080, H = 1880, PH = 1300, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    g.fillStyle = '#F4F6F8'; g.fillRect(0, 0, W, H);
    // photo: cover the top area, face kept central
    var sc0 = Math.max(W / img.width, PH / img.height); g.drawImage(img, (W - img.width * sc0) / 2, (PH - img.height * sc0) / 2, img.width * sc0, img.height * sc0); g.fillStyle = 'rgba(10,20,35,.55)'; g.fillRect(0, 0, W, PH);   // dimmed backdrop
    var m = Zimg._m, sc = m ? Math.min(470 / m.fw, sc0 * 1.6) : sc0, iw = img.width * sc, ih = img.height * sc, ox = m ? W / 2 - m.cx * sc : (W - iw) / 2, oy = m ? 740 - m.cy * sc : (PH - ih) / 2;
    g.save(); g.beginPath(); g.rect(0, 0, W, PH); g.clip(); g.drawImage(img, ox, oy, iw, ih); g.restore();   // the face about half the width, in the middle, so the cards sit beside it
    var gr = g.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, 'rgba(255,255,255,.92)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 230);
    var T = function (x, y) { return { x: ox + x * sc, y: oy + y * sc } };
    var Z = {}; Object.keys(Zimg).forEach(function (k) { if (k === '_m') return; var z = Zimg[k]; Z[k] = { c: T(z.c.x, z.c.y), rx: z.rx * sc, ry: z.ry * sc, c2: z.c2 ? T(z.c2.x, z.c2.y) : null } });
    var zinfo = {}; (r.zones || []).forEach(function (z) { zinfo[z.zone] = z });
    // zones: clear outline, light fill, a numbered badge on each (details are listed under the photo, so nothing covers the skin)
    var ZORD = ['forehead', 'nose', 'under_eyes', 'left_cheek', 'right_cheek', 'chin'], NUM = {};
    ZORD.forEach(function (k, i) { var z = Z[k]; if (!z) return; NUM[k] = i + 1; [z.c, z.c2].forEach(function (cc) { if (!cc) return;
      g.save(); g.beginPath(); g.ellipse(cc.x, cc.y, z.rx, z.ry, 0, 0, Math.PI * 2); g.fillStyle = ZC[k] + '38'; g.fill(); g.lineWidth = 4; g.strokeStyle = ZC[k]; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6; g.stroke(); g.restore() }) });
    ZORD.forEach(function (k) { var z = Z[k]; if (!z) return; var bx = z.c.x + (k === 'right_cheek' ? -z.rx * .7 : k === 'left_cheek' ? z.rx * .7 : 0), by = z.c.y - z.ry - 4;
      if (k === 'nose') { bx = z.c.x; by = z.c.y + z.ry + 2 } if (k === 'left_cheek' || k === 'right_cheek') { bx = z.c.x + (k === 'right_cheek' ? -1 : 1) * z.rx * .55; by = z.c.y + z.ry * .85 } if (k === 'under_eyes') { bx = z.c.x - z.rx - 4; by = z.c.y }
      g.save(); g.beginPath(); g.arc(bx, by, 22, 0, Math.PI * 2); g.fillStyle = ZC[k]; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 8; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.restore();
      g.fillStyle = '#0E2540'; g.font = '900 24px Montserrat, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(String(NUM[k]), bx, by + 8) });
    // header
    g.textAlign = 'left'; g.fillStyle = '#0E2540'; g.font = '900 46px Montserrat, system-ui, sans-serif'; g.fillText('SKIN ANALYSIS REPORT', 40, 72);
    g.fillStyle = '#4A5A6A'; g.font = '600 24px Montserrat, system-ui, sans-serif'; g.fillText('AI-assisted cosmetic assessment · ' + at, 40, 108);
    // score cards with dotted lines to their zone
    var M = r.metrics || {}, cw = 250, ch = 118, gap = 14, left = MET.slice(0, 5), right = MET.slice(5);
    var card = function (m, x, y, side) { var v = +M[m[0]] || 0, w = word(v, m[3]), z = Z[m[4]];
      if (z) { var ax = side < 0 ? x + cw : x, ay = y + ch / 2, an = Math.atan2(ay - z.c.y, ax - z.c.x), tx = z.c.x + Math.cos(an) * z.rx, ty = z.c.y + Math.sin(an) * z.ry; g.save(); g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.5; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 4; g.beginPath(); g.moveTo(side < 0 ? x + cw : x, y + ch / 2); g.lineTo(tx, ty); g.stroke(); g.beginPath(); g.arc(tx, ty, 6, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.restore() }
      g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 16; g.fillStyle = 'rgba(255,255,255,.95)'; rr(g, x, y, cw, ch, 16); g.fill(); g.restore();
      g.font = '40px system-ui, sans-serif'; g.fillText(m[2], x + 16, y + 70);
      g.fillStyle = '#2B3A4A'; g.font = '700 20px Montserrat, system-ui, sans-serif'; g.fillText(m[1], x + 72, y + 32);
      g.fillStyle = '#0E2540'; g.font = '900 40px Montserrat, system-ui, sans-serif'; g.fillText(String(v), x + 72, y + 76); var vw = g.measureText(String(v)).width;
      g.fillStyle = '#8A97A5'; g.font = '600 20px Montserrat, system-ui, sans-serif'; g.fillText('/100', x + 78 + vw, y + 76);
      g.fillStyle = w[1]; g.font = '800 22px Montserrat, system-ui, sans-serif'; g.fillText(w[0], x + 72, y + 104) };
    left.forEach(function (m, i) { card(m, 24, 160 + i * (ch + gap), -1) }); right.forEach(function (m, i) { card(m, W - cw - 24, 220 + i * (ch + gap), 1) });
    // zone details under the photo: number, area, what shows
    var ly = PH + 20, lh = 330; g.fillStyle = '#fff'; rr(g, 24, ly, W - 48, lh, 22); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#0E2540'; g.font = '900 26px Montserrat, system-ui, sans-serif'; g.fillText('AREA BY AREA', 50, ly + 44);
    ZORD.forEach(function (k, i) { var col = i % 2, row = Math.floor(i / 2), x = 50 + col * 500, y = ly + 78 + row * 84, info = zinfo[k] || (k === 'under_eyes' ? null : null);
      g.beginPath(); g.arc(x + 20, y + 14, 20, 0, Math.PI * 2); g.fillStyle = ZC[k]; g.fill(); g.fillStyle = '#0E2540'; g.font = '900 22px Montserrat, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), x + 20, y + 22); g.textAlign = 'left';
      g.fillStyle = '#0E2540'; g.font = '800 22px Montserrat, system-ui, sans-serif'; g.fillText({ forehead: 'Forehead', nose: 'T-zone / nose', under_eyes: 'Under-eyes', left_cheek: 'Left cheek', right_cheek: 'Right cheek', chin: 'Chin' }[k], x + 52, y + 12);
      var t = info && info.findings.length ? info.findings.slice(0, 2).map(function (f) { return (OBN[f.observation] || f.observation) + ' ' + (LVW[f.level] || '').toLowerCase() }).join(' · ') : 'Looks fine';
      g.fillStyle = '#4A5A6A'; g.font = '600 19px Montserrat, system-ui, sans-serif'; while (g.measureText(t).width > 420 && t.length > 4) t = t.slice(0, -2); g.fillText(t, x + 52, y + 40) });
    // profile strip
    var y0 = ly + lh + 16; g.fillStyle = '#fff'; rr(g, 24, y0, W - 48, H - y0 - 24, 22); g.fill();
    g.fillStyle = '#1F6F8B'; rr(g, 24, y0, 200, H - y0 - 24, 22); g.fill(); g.fillStyle = '#fff'; g.font = '900 26px Montserrat, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('SKIN', 56, y0 + 70); g.fillText('PROFILE', 56, y0 + 104);
    // three boxes like the reference: skin type · skin look age · top 2 concerns
    var TN = { normal: 'Normal', dry: 'Dry', oily: 'Oily', combination: 'Combination', unsure: 'Not sure' }, tl = TN[r.skin_type_look] || '', ty = TN[prof.type] || '';
    var col = function (x, ic, lab) { g.beginPath(); g.arc(x + 30, y0 + 70, 28, 0, Math.PI * 2); g.fillStyle = '#EAF3F6'; g.fill(); g.font = '28px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(ic, x + 30, y0 + 80); g.textAlign = 'left'; g.fillStyle = '#4A5A6A'; g.font = '600 20px Montserrat, system-ui, sans-serif'; g.fillText(lab, x + 70, y0 + 48) };
    g.strokeStyle = '#E1E6EA'; g.lineWidth = 2; [512, 790].forEach(function (x) { g.beginPath(); g.moveTo(x, y0 + 28); g.lineTo(x, H - 70); g.stroke() });
    col(246, '🙂', 'Skin type'); g.fillStyle = '#1F6F8B'; g.font = '800 27px Montserrat, system-ui, sans-serif'; g.fillText(tl || ty || '–', 316, y0 + 86); g.fillStyle = '#8A97A5'; g.font = '600 15px Montserrat, system-ui, sans-serif'; g.fillText(tl ? (ty && ty !== tl ? 'looks · you said ' + ty : 'from your photos') : 'you said', 316, y0 + 110);
    col(528, '📅', 'Skin look age'); var ag = r.skin_age_look; g.fillStyle = '#1F6F8B'; g.font = '800 30px Montserrat, system-ui, sans-serif'; g.fillText(ag ? ag.low + ' – ' + ag.high : '–', 598, y0 + 88); g.fillStyle = '#4A5A6A'; g.font = '600 18px Montserrat, system-ui, sans-serif'; g.fillText(ag ? 'years' : '', 598, y0 + 112);
    col(806, '❗', 'Top 2 concerns');
    var cs = []; MET.forEach(function (m) { var v = +M[m[0]] || 0; cs.push([m[1], m[3] ? 100 - v : v]) }); cs.sort(function (a, b) { return b[1] - a[1] });
    g.fillStyle = '#1F6F8B'; g.font = '700 19px Montserrat, system-ui, sans-serif'; cs.slice(0, 2).forEach(function (x, i) { var t = '• ' + x[0]; while (g.measureText(t).width > 200 && t.length > 4) t = t.slice(0, -2); g.fillText(t, 876, y0 + 82 + i * 28) });
    g.fillStyle = '#8A97A5'; g.font = '500 16px Montserrat, system-ui, sans-serif'; g.fillText('Cosmetic guide, not a medical assessment. Lighting and camera change how skin looks.', 246, H - 42);
    return c;
  }
  function render(front, r, prof, at) {
    return load(front).then(function (img) {
      return lm().then(function (F) { var res = F.detect(img), P = res && res.faceLandmarks && res.faceLandmarks[0]; if (!P) throw new Error('noface'); return zonesFrom(P, img.width, img.height) })
        .then(function (Z) { return draw(img, r, Z, prof || {}, at) });
    });
  }
  window.SKMAP = { render: render, lmV: lmV, judge: judge, checkImg: checkImg };
})();
