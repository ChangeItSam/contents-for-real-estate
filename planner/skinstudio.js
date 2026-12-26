/* 🧴 Skin Studio, Phase 1 (Sam, 27 Dec 2026), from the Skin Studio blueprint. Visual version: pictures and tiles, few words.
   Studio → Skin Studio, beside Reel Studio: welcome, one-question-per-screen quiz with picture tiles, saved profile (tiles),
   separate photo consent before any selfie is read, delete my data.
   Skin type and sensitivity are what the person says (never guessed from a photo). Avoid-list = hard exclusions for Phase 3.
   The selfie check stays on the phone (skin.js). Cosmetic guide only, not medical. */
(function () {
  if (window.SST) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var CONSENT_V = 1;
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  var DISC = 'This is an AI-assisted cosmetic appearance guide, not a medical assessment. A selfie cannot reliably measure skin hydration or diagnose a skin condition.';
  var G = '#D4AF37', GL = '#F3C448';
  // [key, title, icon, [[value, label, picture]], multi, optional]
  var Q = [
    ['type', 'My skin feels…', '💧', [['normal', 'Normal', '😊'], ['dry', 'Dry', '🏜️'], ['oily', 'Oily', '✨'], ['combination', 'Mixed', '☯️'], ['unsure', 'Not sure', '🤔']]],
    ['sens', 'How sensitive?', '🌿', [['no', 'Not at all', '🟢'], ['some', 'Sometimes', '🟡'], ['often', 'Often', '🔴'], ['unsure', 'Not sure', '🤔']]],
    ['con', 'I want to improve', '🎯', [['dry', 'Dry areas', '🏜️'], ['shine', 'Shine', '✨'], ['tone', 'Even tone', '🌗'], ['pores', 'Pores', '🔍'], ['spots', 'Blemishes', '🔘'], ['texture', 'Texture', '🧱'], ['eyes', 'Under-eyes', '👁️']], 1],
    ['now', 'I use now', '🧴', [['none', 'Nothing', '🚫'], ['cleanser', 'Cleanser', '🫧'], ['moist', 'Moisturiser', '🧴'], ['spf', 'Sunscreen', '☀️'], ['serum', 'Serum', '💧'], ['exfol', 'Exfoliant', '🧽'], ['other', 'Other', '➕']], 1],
    ['irr', 'Irritated right now?', '🩹', [['no', 'No', '👍'], ['yes', 'Yes (stinging, rash)', '⚠️']]],
    ['av', 'Never suggest me', '⛔', null],
    ['mk', 'Make-up on camera', '💄', [['none', 'None', '🙂'], ['some', 'Sometimes', '💄'], ['daily', 'Usually', '💋']], 0, 1],
    ['bud', 'Budget per product', '💰', [['low', 'Low', '💵'], ['mid', 'Medium', '💵💵'], ['high', 'Premium', '💎']]],
    ['mkt', 'I shop in', '🛍️', [['AE', 'UAE', '🇦🇪'], ['IN', 'India', '🇮🇳'], ['NP', 'Nepal', '🇳🇵'], ['GB', 'UK', '🇬🇧'], ['US', 'USA', '🇺🇸'], ['SA', 'Saudi', '🇸🇦'], ['XX', 'Other', '🌍']]]
  ];
  var CUR = { AE: 'AED', IN: 'INR', NP: 'NPR', GB: 'GBP', US: 'USD', SA: 'SAR', XX: '' };
  var AVQ = ['Fragrance', 'Alcohol', 'Essential oils', 'Scrubs', 'Acids'];
  var QK = function (k) { return Q.filter(function (q) { return q[0] === k })[0] };
  var LAB = function (k, v) { var x = (QK(k)[3] || []).filter(function (o) { return o[0] === v })[0]; return x ? [x[2], x[1]] : ['–', '–'] };
  function D() { try { return window.PLK && PLK.getD ? PLK.getD() : null } catch (e) { return null } }
  function save() { try { if (window.PLK && PLK.save) PLK.save() } catch (e) {} }
  function S() { var d = D(); if (!d) return null; d.skin = d.skin || {}; return d.skin }
  var BTN = 'width:100%;padding:14px;border-radius:16px;font:800 16px Montserrat,system-ui;cursor:pointer;';
  var B1 = BTN + 'border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;', B2 = BTN + 'border:1.5px solid rgba(212,175,55,.6);background:transparent;color:#fff;';
  function css() {
    if (document.getElementById('sstcss')) return; var st = document.createElement('style'); st.id = 'sstcss'; st.setAttribute('data-nolt', '');
    st.textContent = 'html body .sst{background:rgba(3,8,20,.95)!important;backdrop-filter:blur(6px)}html body .sst>.sstb{background:radial-gradient(120% 60% at 50% 0%,#1B3766 0%,#0E1F3D 60%)!important}' +
      '.sst .tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:14px}' +
      '.sst .tl button{aspect-ratio:1/1;border-radius:20px;border:2px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05)!important;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:800 13.5px Montserrat,system-ui;padding:6px;transition:transform .15s}' +
      '.sst .tl button i{font-style:normal;font-size:38px;line-height:1}.sst .tl button.on{border-color:#F3C448;background:rgba(243,196,72,.18)!important;transform:scale(1.04);box-shadow:0 0 0 3px rgba(243,196,72,.18)}' +
      '.sst .pf{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.sst .pf div{border-radius:18px;background:rgba(255,255,255,.06)!important;padding:12px;text-align:center}.sst .pf i{font-style:normal;font-size:30px;display:block}.sst .pf small{display:block;font-size:11px;opacity:.7;margin-top:2px}.sst .pf b{display:block;font-size:14px;margin-top:2px}' +
      '.sst .ic4{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.sst .ic4 div{border-radius:18px;background:rgba(255,255,255,.06)!important;padding:14px 8px;text-align:center;font:800 13px Montserrat,system-ui}.sst .ic4 i{font-style:normal;font-size:34px;display:block;margin-bottom:6px}' +
      '.sst .dots{display:flex;gap:5px;justify-content:center;margin-top:12px}.sst .dots span{width:22px;height:5px;border-radius:9px;background:rgba(255,255,255,.18)!important}.sst .dots span.on{background:#F3C448!important}';
    document.head.appendChild(st);
  }
  function sheet(html) {
    css(); var o = document.createElement('div'); o.className = 'sst'; o.setAttribute('data-nolt', '');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483200;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 20px);color:#fff;font-family:Montserrat,system-ui,sans-serif';
    o.innerHTML = '<div class="sstb" style="max-width:520px;margin:0 auto;border:1.5px solid rgba(212,175,55,.55);border-radius:24px;padding:16px;box-shadow:0 10px 40px rgba(0,0,0,.4)">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">🧴 Skin Studio</b><button data-sx aria-label="Close" style="width:38px;height:38px;border:1px solid ' + G + ';background:transparent;color:#F3DC97;border-radius:50%;font-weight:900;font-size:16px">✕</button></div><div class="sstc">' + html + '</div></div>';
    o.querySelector('[data-sx]').onclick = function () { o.remove() };
    document.body.appendChild(o); return o;
  }
  function close() { document.querySelectorAll('.sst').forEach(function (x) { x.remove() }) }
  var FOOT = '<p style="font-size:11px;line-height:1.4;opacity:.6;margin:14px 0 0;text-align:center">ⓘ ' + DISC + '</p>';
  // the hero picture: a face with sparkles, a camera ring and a "LIVE" tag (drawn, no photo of anyone)
  var HERO = '<svg viewBox="0 0 300 190" style="width:100%;max-height:200px;display:block;margin:8px auto 0" aria-hidden="true"><defs><radialGradient id="sg1" cx="50%" cy="40%"><stop offset="0" stop-color="#F3C448" stop-opacity=".45"/><stop offset="1" stop-color="#F3C448" stop-opacity="0"/></radialGradient><linearGradient id="sg2" x1="0" x2="1"><stop offset="0" stop-color="#F3C448"/><stop offset="1" stop-color="#D4AF37"/></linearGradient></defs>' +
    '<circle cx="150" cy="92" r="88" fill="url(#sg1)"/><circle cx="150" cy="92" r="70" fill="none" stroke="url(#sg2)" stroke-width="3" stroke-dasharray="6 7"><animateTransform attributeName="transform" type="rotate" from="0 150 92" to="360 150 92" dur="18s" repeatCount="indefinite"/></circle>' +
    '<ellipse cx="150" cy="96" rx="38" ry="48" fill="#13294F" stroke="url(#sg2)" stroke-width="3"/><path d="M134 96q4-5 8 0M158 96q4-5 8 0" stroke="#F3C448" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M138 118q12 9 24 0" stroke="#F3C448" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M150 100v9" stroke="#F3C448" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' +
    '<g fill="#F3C448"><path d="M216 44l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></path><path d="M84 60l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"><animate attributeName="opacity" values=".3;1;.3" dur="2.4s" repeatCount="indefinite"/></path><path d="M226 128l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z"/></g>' +
    '<rect x="196" y="150" width="62" height="24" rx="12" fill="#E5484D"/><circle cx="210" cy="162" r="4" fill="#fff"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle><text x="220" y="167" font-family="Montserrat,system-ui" font-weight="900" font-size="13" fill="#fff">LIVE</text>' +
    '<rect x="44" y="146" width="66" height="30" rx="9" fill="#0E1F3D" stroke="#F3C448" stroke-width="2"/><circle cx="77" cy="161" r="9" fill="none" stroke="#F3C448" stroke-width="2.5"/><circle cx="77" cy="161" r="3.5" fill="#F3C448"/></svg>';
  // ---------- 1 · welcome ----------
  function intro() {
    var o = sheet(HERO + '<h2 style="text-align:center;margin:6px 0 0;font-size:22px;line-height:1.25">Upgrade your skin<br><span style="color:' + GL + '">before going live</span></h2>' +
      '<div class="ic4"><div><i>👤</i>You tell us your skin</div><div><i>📸</i>Selfie optional</div><div><i>🧴</i>Simple routine</div><div><i>🎬</i>Camera-ready</div></div>' +
      '<div style="margin-top:16px"><button data-go style="' + B1 + '">✨ Start · 9 taps</button></div>' +
      '<p style="font-size:11.5px;opacity:.75;margin:12px 0 0;text-align:center">🩺 Pain, swelling, bleeding or a changing spot? See a dermatologist.</p>' + FOOT);
    o.querySelector('[data-go]').onclick = function () { o.remove(); form() };
  }
  // ---------- 2 · quiz: one question per screen, picture tiles ----------
  function form(startAt) {
    var s = S(); if (!s) return alert('Open the Planner first.');
    var p = JSON.parse(JSON.stringify(s.prof || {})); p.con = p.con || []; p.now = p.now || []; p.av = p.av || []; p.mkt = p.mkt || 'AE';
    var i = startAt || 0, o = sheet(''), C = o.querySelector('.sstc');
    var draw = function () {
      var q = Q[i], k = q[0], multi = q[4], opt = q[5];
      var body;
      if (k === 'av') {
        body = '<div class="tl">' + AVQ.map(function (a) { var on = p.av.some(function (x) { return x.toLowerCase() === a.toLowerCase() }); return '<button data-av="' + a + '" class="' + (on ? 'on' : '') + '"><i>' + { Fragrance: '🌸', Alcohol: '🍸', 'Essential oils': '🌿', Scrubs: '🧽', Acids: '🧪' }[a] + '</i>' + a + '</button>' }).join('') + '</div>' +
          '<input id="sstav" value="' + esc(p.av.filter(function (x) { return AVQ.map(function (y) { return y.toLowerCase() }).indexOf(x.toLowerCase()) < 0 }).join(', ')) + '" placeholder="✍️ Other ingredient or brand" style="width:100%;box-sizing:border-box;margin-top:12px;padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:600 14.5px Montserrat,system-ui">';
      } else body = '<div class="tl">' + q[3].map(function (x) { var on = multi ? p[k].indexOf(x[0]) > -1 : p[k] === x[0]; return '<button data-v="' + x[0] + '" class="' + (on ? 'on' : '') + '"><i>' + x[2] + '</i>' + x[1] + '</button>' }).join('') + '</div>';
      var can = multi || opt || k === 'av' || !!p[k];
      C.innerHTML = '<div class="dots">' + Q.map(function (_, j) { return '<span class="' + (j <= i ? 'on' : '') + '"></span>' }).join('') + '</div>' +
        '<div style="text-align:center;margin-top:14px"><div style="font-size:46px;line-height:1">' + q[2] + '</div><h2 style="margin:6px 0 0;font-size:22px">' + q[1] + '</h2>' + (multi || k === 'av' ? '<small style="opacity:.7">pick any</small>' : opt ? '<small style="opacity:.7">optional</small>' : '') + '</div>' + body +
        (k === 'irr' && p.irr === 'yes' ? '<p style="margin:12px 0 0;padding:10px;border-radius:14px;background:rgba(255,143,176,.16);font-size:13px;text-align:center">⚠️ Keep it gentle: no new products until it settles.</p>' : '') +
        '<div style="display:grid;grid-template-columns:' + (i ? '1fr 2fr' : '1fr') + ';gap:10px;margin-top:16px">' + (i ? '<button data-bk style="' + B2 + '">←</button>' : '') +
        '<button data-nx style="' + B1 + (can ? '' : 'opacity:.45') + '"' + (can ? '' : ' disabled') + '>' + (i === Q.length - 1 ? '💾 Save' : (multi || opt || k === 'av') && !(p[k] && p[k].length) ? 'Skip →' : 'Next →') + '</button></div>';
      C.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v');
        if (multi) { var a = p[k], j = a.indexOf(v); if (v === 'none') p[k] = j > -1 ? [] : ['none']; else { if (j > -1) a.splice(j, 1); else { a.push(v); var n = a.indexOf('none'); if (n > -1) a.splice(n, 1) } } draw() }
        else { p[k] = opt && p[k] === v ? '' : v; draw(); if (p[k] && !(k === 'irr' && v === 'yes')) setTimeout(function () { if (Q[i] && Q[i][0] === k) next() }, 260) } } });
      C.querySelectorAll('[data-av]').forEach(function (b) { b.onclick = function () { keepAv(); var a = b.getAttribute('data-av'), j = p.av.map(function (x) { return x.toLowerCase() }).indexOf(a.toLowerCase()); if (j > -1) p.av.splice(j, 1); else p.av.push(a); draw() } });
      var bk = C.querySelector('[data-bk]'); if (bk) bk.onclick = function () { keepAv(); i--; draw() };
      C.querySelector('[data-nx]').onclick = next;
      o.scrollTop = 0;
    };
    var keepAv = function () { var f = C.querySelector('#sstav'); if (!f) return; var known = AVQ.map(function (y) { return y.toLowerCase() });
      p.av = p.av.filter(function (x) { return known.indexOf(x.toLowerCase()) > -1 }).concat(f.value.split(',').map(function (x) { return x.trim() }).filter(Boolean)).slice(0, 40) };
    var next = function () { keepAv(); var q = Q[i]; if (!q[4] && !q[5] && q[0] !== 'av' && !p[q[0]]) return;
      if (i < Q.length - 1) { i++; draw(); return }
      p.cur = CUR[p.mkt] || ''; p.at = today(); s.prof = p; save(); o.remove(); home(true) };
    draw(); return o;
  }
  // ---------- 3 · home: profile as picture tiles ----------
  function home(justSaved) {
    var s = S(); if (!s) return alert('Open the Planner first.'); if (!s.prof) return intro();
    var p = s.prof, cons = s.cons && s.cons.img && !s.cons.img.off;
    var T = function (pic, small, val, step) { return '<div data-st="' + step + '" style="cursor:pointer"><i>' + pic + '</i><small>' + small + '</small><b>' + val + '</b></div>' };
    var ty = LAB('type', p.type), se = LAB('sens', p.sens), bu = LAB('bud', p.bud), mk = LAB('mkt', p.mkt);
    var icons = function (k, arr) { return arr.length ? arr.map(function (v) { return LAB(k, v)[0] }).join(' ') : '–' };
    var o = sheet((justSaved ? '<div style="text-align:center;margin:10px 0 0;font-size:40px">✅</div><p style="text-align:center;margin:0;font-weight:900;color:' + GL + '">Profile saved</p>' : '') +
      (p.irr === 'yes' ? '<p style="margin:12px 0 0;padding:12px;border-radius:16px;background:rgba(255,143,176,.16);font-size:13.5px;line-height:1.45;text-align:center">⚠️ <b>Irritated now:</b> gentle cleanser + plain moisturiser only, nothing new.<br>🩺 Painful, spreading or not improving? See a doctor.</p>' : '') +
      '<div class="pf">' + T(ty[0], 'Skin', ty[1], 0) + T(se[0], 'Sensitive', se[1], 1) +
      T(icons('con', p.con), 'Improve', p.con.length + ' picked', 2) + T(icons('now', p.now), 'Using', p.now.length && p.now[0] !== 'none' ? p.now.length + ' products' : 'nothing', 3) +
      T('⛔', 'Never suggest', p.av.length ? esc(p.av.slice(0, 3).join(', ')) + (p.av.length > 3 ? ' +' + (p.av.length - 3) : '') : 'none', 5) + T(bu[0] + ' ' + mk[0], 'Budget · shop', bu[1] + ' · ' + mk[1], 7) + '</div>' +
      '<p style="font-size:11px;opacity:.6;text-align:center;margin:6px 0 0">Tap a tile to change it</p>' +
      '<div style="display:grid;gap:10px;margin-top:14px">' + (isAdm() ? '<button data-ai style="' + B1 + '">🤖 AI skin scan</button>' : '') + '<button data-ck style="' + (isAdm() ? B2 : B1) + '">📸 Selfie skin check</button>' +
      '<button data-rs style="' + B2 + '">🎬 Go to Reel Studio</button></div>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:16px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05)"><span style="font-size:26px">🔒</span><span style="flex:1;font-size:12.5px;line-height:1.35">📱 Read on phone · 🚫 Not saved · 🤝 Never shared<br><b>Photo OK: ' + (cons ? '✅ ' + esc(s.cons.img.at || '') : '—') + '</b></span>' +
      (cons ? '<button data-wd style="border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;border-radius:999px;padding:7px 10px;font:700 12px Montserrat,system-ui">Withdraw</button>' : '') + '</div>' +
      '<button data-del style="display:block;margin:12px auto 0;border:0;background:transparent;color:#FF9B9B;font:700 13px Montserrat,system-ui;text-decoration:underline">🗑️ Delete my Skin Studio data</button>' + FOOT);
    o.querySelectorAll('[data-st]').forEach(function (t) { t.onclick = function () { o.remove(); form(+t.getAttribute('data-st')) } });
    o.querySelector('[data-rs]').onclick = function () { close(); try { if (window.PLK && PLK.go) PLK.go('studio') } catch (e) {} };
    o.querySelector('[data-ck]').onclick = function () { o.remove(); cons ? runCheck() : consent() };
    var ai = o.querySelector('[data-ai]'); if (ai) ai.onclick = function () { o.remove(); aiStart() };
    var wd = o.querySelector('[data-wd]'); if (wd) wd.onclick = function () { s.cons.img.off = today(); if (s.cons.ai) s.cons.ai.off = today(); save(); o.remove(); home() };
    o.querySelector('[data-del]').onclick = function () { if (!confirm('Delete your skin profile, answers and consents? This cannot be undone.')) return; var d = D(); delete d.skin; save(); close(); if (window.FX && FX.toast) FX.toast('Skin Studio data deleted') };
  }
  // ---------- 4 · separate consent before any photo is read ----------
  function consent(cb) {
    var s = S(); if (!s) return alert('Open the Planner first.');
    var o = sheet('<div style="text-align:center;margin-top:10px"><div style="font-size:46px">📸</div><h2 style="margin:4px 0 0;font-size:21px">Your selfie, your rules</h2></div>' +
      '<div class="ic4"><div><i>📱</i>Read on this phone</div><div><i>🚫</i>Photo not saved</div><div><i>💄</i>Cosmetic look only</div><div><i>🤝</i>Never shared or used for AI training</div></div>' +
      '<p style="font-size:11.5px;opacity:.75;text-align:center;margin:10px 0 0">No face recognition · no age or mood guessing · withdraw any time</p>' +
      '<label style="display:flex;gap:12px;align-items:center;margin:14px 0 0;padding:12px;border-radius:16px;background:rgba(255,255,255,.06);font-size:14.5px;font-weight:700"><input type="checkbox" id="sstok" style="width:24px;height:24px;flex:none;accent-color:' + G + '"> I agree to this selfie check</label>' +
      '<div style="display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:12px"><button data-n style="' + B2 + '">Not now</button><button data-y style="' + B1 + 'opacity:.45" disabled>📸 Open camera</button></div>' + FOOT);
    var cb2 = o.querySelector('#sstok'), y = o.querySelector('[data-y]');
    cb2.onchange = function () { y.disabled = !cb2.checked; y.style.opacity = cb2.checked ? 1 : .45 };
    y.onclick = function () { if (!cb2.checked) return; s.cons = s.cons || {}; s.cons.img = { v: CONSENT_V, at: today() }; save(); o.remove(); typeof cb === 'function' ? cb() : runCheck() };
    o.querySelector('[data-n]').onclick = function () { o.remove(); if (typeof cb !== 'function') home() };
  }
  function runCheck() {
    var s = S(); if (!(s && s.cons && s.cons.img && !s.cons.img.off)) return consent();   // no photo is read without consent
    var go = function () { SKIN.open() };
    if (window.SKIN) return go(); var sc = document.createElement('script'); sc.src = '/planner/skin.js?v=1'; sc.onload = go; sc.onerror = function () { alert('Could not load the skin check. Check your internet and try again.') }; document.head.appendChild(sc);
  }

  // ---------- 5 · 🤖 AI skin scan (admin only for now; Sam pays, key on the server) ----------
  function isAdm() { try { return !!(window.PLAPI && PLAPI.me && PLAPI.me().admin) } catch (e) { return false } }
  function tok() { try { var u = JSON.parse(localStorage.getItem('pl_s') || '{}'); return u.t || '' } catch (e) { return '' } }
  function aiConsent(cb) {
    var s = S(); if (s.cons && s.cons.ai && !s.cons.ai.off) return cb();
    var o = sheet('<div style="text-align:center;margin-top:10px"><div style="font-size:46px">🤖</div><h2 style="margin:4px 0 0;font-size:21px">AI skin scan</h2></div>' +
      '<div class="ic4"><div><i>☁️</i>Sent once to Claude AI</div><div><i>🗑️</i>Not stored anywhere</div><div><i>💄</i>Cosmetic look only</div><div><i>🚫</i>No AI training, never shared</div></div>' +
      '<p style="font-size:11.5px;opacity:.75;text-align:center;margin:10px 0 0">The photo goes securely to Anthropic\'s Claude to be read, then is discarded. No face recognition, no age or mood guessing.</p>' +
      '<label style="display:flex;gap:12px;align-items:center;margin:14px 0 0;padding:12px;border-radius:16px;background:rgba(255,255,255,.06);font-size:14.5px;font-weight:700"><input type="checkbox" id="sstai" style="width:24px;height:24px;flex:none;accent-color:' + G + '"> I agree to the AI scan</label>' +
      '<div style="display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:12px"><button data-n style="' + B2 + '">Not now</button><button data-y style="' + B1 + 'opacity:.45" disabled>📸 Take selfie</button></div>' + FOOT);
    var c = o.querySelector('#sstai'), y = o.querySelector('[data-y]');
    c.onchange = function () { y.disabled = !c.checked; y.style.opacity = c.checked ? 1 : .45 };
    y.onclick = function () { if (!c.checked) return; s.cons = s.cons || {}; s.cons.ai = { v: 1, at: today() }; save(); o.remove(); cb() };
    o.querySelector('[data-n]').onclick = function () { o.remove(); home() };
  }
  function aiStart() {
    if (!isAdm()) return home();
    aiConsent(function () {
      var o = sheet('<div style="text-align:center;margin-top:14px"><div style="font-size:52px">🤳</div><h2 style="margin:6px 0 0;font-size:21px">Face the window</h2></div>' +
        '<div class="ic4"><div><i>☀️</i>Soft daylight</div><div><i>🚫</i>No filter</div><div><i>🧼</i>Bare skin if you can</div><div><i>📏</i>Arm\'s length</div></div>' +
        '<label style="display:block;margin-top:16px"><input type="file" accept="image/*" capture="user" id="sstpic" style="display:none"><span style="display:block;text-align:center;' + B1 + '">📸 Take selfie</span></label>' +
        '<p id="sstst" style="text-align:center;font-weight:800;margin:12px 0 0;min-height:20px"></p>' + FOOT);
      var inp = o.querySelector('#sstpic'), st = o.querySelector('#sstst');
      inp.onchange = function () {
        var f = inp.files && inp.files[0]; if (!f) return; st.textContent = '🔍 Reading your skin…';
        var im = new Image(), url = URL.createObjectURL(f);
        im.onload = function () { var m = 1024, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); var data = c.toDataURL('image/jpeg', .85); c.width = c.height = 0;
          var s = S(); fetch('/api/pl/skinai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok(), img: data, prof: s.prof || {} }) })
            .then(function (r) { return r.json() }).then(function (j) { data = null; if (!j || !j.ok) { st.textContent = { nokey: '🔑 AI key not set up yet.', auth: '🔒 AI scan is for the owner only.', limit: '⏳ Daily limit reached. Try tomorrow.', img: '🖼️ Photo too big. Try again.' }[j && j.err] || ('⚠️ Could not read' + (j && (j.code || j.msg) ? ' (' + (j.code || '') + ' ' + String(j.msg || j.err || '').slice(0, 120) + ')' : '') + '. Try again.'); return }
              o.remove(); aiShow(j.r) }).catch(function () { st.textContent = '📶 No connection. Try again.' });
        };
        im.onerror = function () { st.textContent = '🖼️ Could not open that photo.' }; im.src = url;
      };
    });
  }
  var RG = { forehead: ['🧠', 'Forehead'], nose: ['👃', 'Nose'], cheeks: ['😊', 'Cheeks'], under_eye: ['👁️', 'Under-eyes'], chin: ['🫦', 'Chin'], jawline: ['🧔', 'Jawline'] };
  var OB = { visible_shine: ['✨', 'Shine'], dry_looking: ['🏜️', 'Dry-looking'], visible_texture: ['🧱', 'Texture'], uneven_looking_tone: ['🌗', 'Uneven tone'], redness: ['🌹', 'Redness'], blemish_like_spots: ['🔘', 'Spots'], visible_pores: ['🔍', 'Pores'], under_eye_shadow: ['🌙', 'Shadows'] };
  var LT = { good: ['💡', 'Good light'], too_dark: ['🌑', 'Too dark'], too_bright: ['🔆', 'Too bright'], uneven: ['🌓', 'Uneven light'], harsh_overhead: ['⬇️', 'Harsh overhead'] };
  var CFC = { high: '#3CE67A', moderate: '#F3C448', low: '#FF8FA3' };
  function aiShow(r) {
    var s = S(); s.ai = { at: today(), r: r }; save();   // only the result is kept (no photo)
    var q = r.image_quality, ok = q.status === 'acceptable';
    var lv = function (l) { return { slight: '●○○', some: '●●○', noticeable: '●●●' }[l] || '●○○' };
    var o = sheet('<div style="display:flex;justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap"><span style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);font:800 12.5px Montserrat,system-ui">🤖 AI scan · ' + esc(r.at || today()) + '</span><span style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);font:800 12.5px Montserrat,system-ui;color:' + CFC[q.confidence] + '">● ' + esc(q.confidence) + ' confidence</span></div>' +
      (!ok ? '<div style="text-align:center;margin-top:16px"><div style="font-size:50px">📸</div><h2 style="margin:4px 0 0;font-size:20px">Let\'s retake it</h2><p style="opacity:.8;font-size:13.5px">' + q.issues.map(function (i) { return { low_light: '🌑 too dark', blur: '🌫️ blurry', filter_detected: '🎭 filter on', face_not_visible: '🙈 face not clear', glare: '🔆 glare', heavy_makeup: '💄 make-up', strong_shadow: '🌓 shadows', compression: '🖼️ low quality' }[i] }).join(' · ') + '</p></div>' :
        (r.summary ? '<p style="text-align:center;font-size:15px;font-weight:700;margin:14px 0 0;line-height:1.4">' + esc(r.summary) + '</p>' : '') +
        '<div class="pf">' + (r.observations.length ? r.observations.map(function (x) { var a = OB[x.observation], g = RG[x.region]; return '<div><i>' + a[0] + '</i><small>' + g[0] + ' ' + g[1] + '</small><b>' + a[1] + '</b><small style="color:' + GL + ';letter-spacing:2px">' + lv(x.level) + '</small></div>' }).join('') : '<div style="grid-column:1/-1"><i>🌟</i><b>Nothing stands out</b></div>') + '</div>') +
      '<div style="display:flex;align-items:center;gap:12px;margin-top:12px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05)"><span style="font-size:30px">' + (LT[r.lighting.verdict] || LT.good)[0] + '</span><span style="flex:1;font-size:13px"><b>' + (LT[r.lighting.verdict] || LT.good)[1] + '</b>' + (r.lighting.tip ? '<br>' + esc(r.lighting.tip) : '') + '</span></div>' +
      (r.routine_tips.length ? '<h3 style="margin:16px 0 6px;color:' + GL + ';font-size:16px">🧴 Try this</h3>' + r.routine_tips.map(function (t) { return '<div style="padding:10px 12px;margin:6px 0;border-radius:14px;background:rgba(255,255,255,.05);font-size:13.5px">✅ ' + esc(t) + '</div>' }).join('') : '') +
      (r.camera_tips.length ? '<h3 style="margin:14px 0 6px;color:' + GL + ';font-size:16px">🎬 On camera</h3>' + r.camera_tips.map(function (t) { return '<div style="padding:10px 12px;margin:6px 0;border-radius:14px;background:rgba(255,255,255,.05);font-size:13.5px">🎥 ' + esc(t) + '</div>' }).join('') : '') +
      (r.professional_care ? '<p style="margin:12px 0 0;padding:12px;border-radius:16px;background:rgba(255,143,176,.16);font-size:13px;text-align:center">🩺 Something in the photo may be worth a dermatologist\'s look, especially if it\'s painful, persistent or changing. I can\'t tell what it is.</p>' : '') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px"><button data-ag style="' + B2 + '">🔄 Scan again</button><button data-bk style="' + B1 + '">👤 My profile</button></div>' +
      '<p style="font-size:11px;opacity:.6;text-align:center;margin:10px 0 0">📷 Photo not kept · ' + r.limitations.map(esc).join(' ') + '</p>' + FOOT);
    o.querySelector('[data-ag]').onclick = function () { o.remove(); aiStart() };
    o.querySelector('[data-bk]').onclick = function () { o.remove(); home() };
  }
  function open() { var s = S(); if (!s) return alert('Open the Planner first.'); s.prof ? home() : intro() }
  window.SST = { open: open, home: home, form: form, consent: consent, hasConsent: function () { var s = S(); return !!(s && s.cons && s.cons.img && !s.cons.img.off) }, DISC: DISC };
})();
