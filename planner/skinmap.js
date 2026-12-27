/* 🗺️ Skin Studio face report (Sam, 27 Dec 2026): the deep scan drawn on the front selfie, like a clinic report —
   coloured zones placed with on-phone face points (MediaPipe, /planner/mp), score cards out of 100 with lines to the zones,
   and a profile strip. The photo stays in memory only: nothing is saved unless the person taps "Save image" to keep it on their phone. */
(function () {
  if (window.SKMAP) return;
  var FP = null;
  function lm() { if (FP) return FP; FP = import('/planner/mp/vision_bundle.mjs').then(function (V) { return V.FilesetResolver.forVisionTasks('/planner/mp/wasm').then(function (fs) {
    var go = function (d) { return V.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: '/planner/mp/face_landmarker.task', delegate: d }, runningMode: 'IMAGE', numFaces: 1 }) }; return go('GPU').catch(function () { return go('CPU') }) }) }); FP.catch(function () { FP = null }); return FP }
  function load(src) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im) }; im.onerror = no; im.src = src }) }
  var ZC = { forehead: '#8E9CE8', under_eyes: '#B9E39B', nose: '#7FD3E6', left_cheek: '#F6A38A', right_cheek: '#F6A38A', chin: '#F7C76B', jawline: '#E8A6D9', mouth_area: '#F7C76B', temples: '#8E9CE8', neck: '#B6B6B6' };
  var ZNM = { forehead: 'FOREHEAD', under_eyes: 'UNDER-EYE', nose: 'T-ZONE', left_cheek: 'CHEEK', right_cheek: 'CHEEK', chin: 'CHIN', jawline: 'JAWLINE', mouth_area: 'MOUTH', temples: 'TEMPLES', neck: 'NECK' };
  var OBN = { visible_shine: 'Shine', dry_looking: 'Dry look', flaky_looking: 'Flaky look', visible_texture: 'Texture', uneven_looking_tone: 'Uneven tone', dark_spots_look: 'Dark spots', redness: 'Redness', blemish_like_spots: 'Blemishes', blackhead_like_dots: 'Blackheads', visible_pores: 'Pores', under_eye_shadow: 'Dark circles', puffiness_look: 'Puffiness', fine_lines_look: 'Fine lines', dull_look: 'Dullness', ingrown_hair_like_bumps: 'Razor bumps', lip_dryness: 'Dry lips' };
  var LVW = { slight: 'Mild', some: 'Moderate', noticeable: 'Visible' };
  // [key, label, icon, higherIsBetter, zone it points to]
  var MET = [['moisture_look', 'Moisture look', '💧', 1, 'forehead'], ['pore_visibility', 'Pore size', '🔍', 0, 'nose'], ['redness', 'Redness', '🌹', 0, 'left_cheek'], ['dark_circles', 'Dark circles', '👁️', 0, 'under_eyes'], ['smoothness', 'Skin texture', '🌊', 1, 'chin'],
    ['oiliness_tzone', 'Oiliness (T-zone)', '💦', 0, 'nose'], ['blemishes', 'Blemishes', '🔘', 0, 'right_cheek'], ['pigmentation', 'Pigmentation', '🟤', 0, 'right_cheek'], ['fine_lines', 'Fine lines', '〰️', 0, 'forehead']];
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
    Z.left_cheek = { c: p(205), rx: fw * .14, ry: fw * .17 }; Z.right_cheek = { c: p(425), rx: fw * .14, ry: fw * .17 };
    Z.chin = { c: mid(p(17), chin, .5), rx: fw * .20, ry: d(p(17), chin) * .55 };
    Z.jawline = { c: mid(p(172), chin, .45), rx: fw * .12, ry: fw * .08, c2: mid(p(397), chin, .45) };
    Z.mouth_area = { c: mid(p(0), p(17), .5), rx: fw * .17, ry: fw * .08 };
    return Z;
  }
  function zonesGuess(W, H) { var cx = W / 2, fw = W * .5, cy = H * .5; return { _m: { cx: cx, cy: cy, fw: fw }, forehead: { c: { x: cx, y: cy - fw * .55 }, rx: fw * .3, ry: fw * .14 }, under_eyes: { c: { x: cx - fw * .2, y: cy - fw * .12 }, rx: fw * .12, ry: fw * .06, c2: { x: cx + fw * .2, y: cy - fw * .12 } }, nose: { c: { x: cx, y: cy }, rx: fw * .1, ry: fw * .2 }, left_cheek: { c: { x: cx - fw * .28, y: cy + fw * .12 }, rx: fw * .14, ry: fw * .17 }, right_cheek: { c: { x: cx + fw * .28, y: cy + fw * .12 }, rx: fw * .14, ry: fw * .17 }, chin: { c: { x: cx, y: cy + fw * .6 }, rx: fw * .2, ry: fw * .1 }, mouth_area: { c: { x: cx, y: cy + fw * .38 }, rx: fw * .17, ry: fw * .08 }, jawline: { c: { x: cx - fw * .3, y: cy + fw * .5 }, rx: fw * .12, ry: fw * .08, c2: { x: cx + fw * .3, y: cy + fw * .5 } } } }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
  function draw(img, r, Zimg, prof, at) {
    var W = 1080, H = 1500, PH = 1300, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    g.fillStyle = '#F4F6F8'; g.fillRect(0, 0, W, H);
    // photo: cover the top area, face kept central
    var sc0 = Math.max(W / img.width, PH / img.height); g.drawImage(img, (W - img.width * sc0) / 2, (PH - img.height * sc0) / 2, img.width * sc0, img.height * sc0); g.fillStyle = 'rgba(10,20,35,.55)'; g.fillRect(0, 0, W, PH);   // dimmed backdrop
    var m = Zimg._m, sc = m ? Math.min(560 / m.fw, sc0 * 1.6) : sc0, iw = img.width * sc, ih = img.height * sc, ox = m ? W / 2 - m.cx * sc : (W - iw) / 2, oy = m ? 760 - m.cy * sc : (PH - ih) / 2;
    g.save(); g.beginPath(); g.rect(0, 0, W, PH); g.clip(); g.drawImage(img, ox, oy, iw, ih); g.restore();   // the face about half the width, in the middle, so the cards sit beside it
    var gr = g.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, 'rgba(255,255,255,.92)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 230);
    var T = function (x, y) { return { x: ox + x * sc, y: oy + y * sc } };
    var Z = {}; Object.keys(Zimg).forEach(function (k) { if (k === '_m') return; var z = Zimg[k]; Z[k] = { c: T(z.c.x, z.c.y), rx: z.rx * sc, ry: z.ry * sc, c2: z.c2 ? T(z.c2.x, z.c2.y) : null } });
    var zinfo = {}; (r.zones || []).forEach(function (z) { zinfo[z.zone] = z });
    // zones
    ['forehead', 'nose', 'under_eyes', 'left_cheek', 'right_cheek', 'chin'].forEach(function (k) { var z = Z[k]; if (!z) return; [z.c, z.c2].forEach(function (cc) { if (!cc) return;
      g.save(); g.beginPath(); g.ellipse(cc.x, cc.y, z.rx, z.ry, 0, 0, Math.PI * 2); g.fillStyle = ZC[k] + '73'; g.fill(); g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = ZC[k]; g.stroke(); g.restore() }) });
    // zone labels
    g.textAlign = 'center';
    ['forehead', 'nose', 'left_cheek', 'right_cheek', 'chin', 'under_eyes'].forEach(function (k) { var z = Z[k], info = zinfo[k]; if (!z) return; var cc = k === 'under_eyes' ? { x: z.c.x - z.rx * .45, y: z.c.y - z.ry * .1 } : k === 'nose' ? { x: z.c.x, y: z.c.y + z.ry * .15 } : (k === 'left_cheek' || k === 'right_cheek') ? { x: z.c.x + (k === 'left_cheek' ? -1 : 1) * z.rx * .15, y: z.c.y + z.ry * .55 } : z.c;
      var lines = [ZNM[k]].concat((info && info.findings.length ? info.findings.slice(0, 2).map(function (f) { return '• ' + (OBN[f.observation] || f.observation) + ' ' + (LVW[f.level] || '') }) : ['• Looks fine']));
      var fs = { under_eyes: 14, nose: 16, left_cheek: 17, right_cheek: 17 }[k] || 20; g.font = '800 ' + fs + 'px Montserrat, system-ui, sans-serif';
      var bw = Math.max.apply(null, lines.map(function (l) { return g.measureText(l).width })) + 22, bh = lines.length * (fs + 6) + 12, bx = cc.x - bw / 2, by = cc.y - bh / 2;
      g.fillStyle = 'rgba(255,255,255,.72)'; rr(g, bx, by, bw, bh, 12); g.fill();
      lines.forEach(function (l, i) { g.fillStyle = i ? '#2B3A4A' : '#0E2540'; g.font = (i ? '600 ' : '900 ') + fs + 'px Montserrat, system-ui, sans-serif'; g.fillText(l, cc.x, by + 8 + (i + 1) * (fs + 6) - 6) }) });
    // header
    g.textAlign = 'left'; g.fillStyle = '#0E2540'; g.font = '900 46px Montserrat, system-ui, sans-serif'; g.fillText('SKIN ANALYSIS REPORT', 40, 72);
    g.fillStyle = '#4A5A6A'; g.font = '600 24px Montserrat, system-ui, sans-serif'; g.fillText('AI-assisted cosmetic assessment · ' + at, 40, 108);
    // score cards with dotted lines to their zone
    var M = r.metrics || {}, cw = 250, ch = 118, gap = 14, left = MET.slice(0, 5), right = MET.slice(5);
    var card = function (m, x, y, side) { var v = +M[m[0]] || 0, w = word(v, m[3]), z = Z[m[4]];
      if (z) { var tx = z.c.x, ty = z.c.y; if (m[4] === 'right_cheek' || m[4] === 'left_cheek') { } g.save(); g.setLineDash([4, 6]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(side < 0 ? x + cw : x, y + ch / 2); g.lineTo(tx, ty); g.stroke(); g.beginPath(); g.arc(tx, ty, 6, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.restore() }
      g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 16; g.fillStyle = 'rgba(255,255,255,.95)'; rr(g, x, y, cw, ch, 16); g.fill(); g.restore();
      g.font = '40px system-ui, sans-serif'; g.fillText(m[2], x + 16, y + 70);
      g.fillStyle = '#2B3A4A'; g.font = '700 20px Montserrat, system-ui, sans-serif'; g.fillText(m[1], x + 72, y + 32);
      g.fillStyle = '#0E2540'; g.font = '900 40px Montserrat, system-ui, sans-serif'; g.fillText(String(v), x + 72, y + 76); var vw = g.measureText(String(v)).width;
      g.fillStyle = '#8A97A5'; g.font = '600 20px Montserrat, system-ui, sans-serif'; g.fillText('/100', x + 78 + vw, y + 76);
      g.fillStyle = w[1]; g.font = '800 22px Montserrat, system-ui, sans-serif'; g.fillText(w[0], x + 72, y + 104) };
    left.forEach(function (m, i) { card(m, 24, 160 + i * (ch + gap), -1) }); right.forEach(function (m, i) { card(m, W - cw - 24, 220 + i * (ch + gap), 1) });
    // profile strip
    var y0 = PH + 20; g.fillStyle = '#fff'; rr(g, 24, y0, W - 48, H - y0 - 24, 22); g.fill();
    g.fillStyle = '#1F6F8B'; rr(g, 24, y0, 210, H - y0 - 24, 22); g.fill(); g.fillStyle = '#fff'; g.font = '900 28px Montserrat, system-ui, sans-serif'; g.fillText('SKIN', 70, y0 + 68); g.fillText('PROFILE', 70, y0 + 104);
    var tp = { normal: 'Normal', dry: 'Dry', oily: 'Oily', combination: 'Combination', unsure: 'Not sure' }[prof.type] || '–';
    g.fillStyle = '#4A5A6A'; g.font = '600 22px Montserrat, system-ui, sans-serif'; g.fillText('Skin type (you said)', 262, y0 + 52); g.fillStyle = '#1F6F8B'; g.font = '800 30px Montserrat, system-ui, sans-serif'; g.fillText(tp, 262, y0 + 92);
    g.fillStyle = '#4A5A6A'; g.font = '600 22px Montserrat, system-ui, sans-serif'; g.fillText('Top concerns', 560, y0 + 52);
    var cs = []; MET.forEach(function (m) { var v = +M[m[0]] || 0; cs.push([m[1], m[3] ? 100 - v : v]) }); cs.sort(function (a, b) { return b[1] - a[1] });
    g.fillStyle = '#1F6F8B'; g.font = '700 24px Montserrat, system-ui, sans-serif'; cs.slice(0, 2).forEach(function (x, i) { g.fillText('• ' + x[0], 560, y0 + 88 + i * 32) });
    g.fillStyle = '#8A97A5'; g.font = '500 16px Montserrat, system-ui, sans-serif'; g.fillText('Cosmetic guide, not a medical assessment. Lighting and camera change how skin looks.', 262, H - 42);
    return c;
  }
  function render(front, r, prof, at) {
    return load(front).then(function (img) {
      return lm().then(function (F) { var res = F.detect(img), P = res && res.faceLandmarks && res.faceLandmarks[0]; return P ? zonesFrom(P, img.width, img.height) : zonesGuess(img.width, img.height) }).catch(function () { return zonesGuess(img.width, img.height) })
        .then(function (Z) { return draw(img, r, Z, prof || {}, at) });
    });
  }
  window.SKMAP = { render: render };
})();
