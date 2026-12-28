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
      '<div style="display:flex;justify-content:space-between;align-items:center"><span><b style="font-size:18px">🧴 Skin Studio</b><small style="display:block;font:italic 600 11.5px Montserrat,system-ui;color:#F3C448;opacity:.9;margin-top:1px">✨ Inspired by Sandy</small></span><button data-sx aria-label="Close" style="width:38px;height:38px;border:1px solid ' + G + ';background:transparent;color:#F3DC97;border-radius:50%;font-weight:900;font-size:16px">✕</button></div><div class="sstc">' + html + '</div></div>';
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
    if (s.ai && s.ai.r && s.ai.r.deep && !(s.hist || []).length) { s.hist = [{ id: 'a' + Date.now().toString(36), at: s.ai.at, r: s.ai.r }]; save() }   // a deep scan made before history existed is kept as the first entry
    var T = function (pic, small, val, step) { return '<div data-st="' + step + '" style="cursor:pointer"><i>' + pic + '</i><small>' + small + '</small><b>' + val + '</b></div>' };
    var ty = LAB('type', p.type), se = LAB('sens', p.sens), bu = LAB('bud', p.bud), mk = LAB('mkt', p.mkt);
    var icons = function (k, arr) { return arr.length ? arr.map(function (v) { return LAB(k, v)[0] }).join(' ') : '–' };
    var o = sheet((justSaved ? '<div style="text-align:center;margin:10px 0 0;font-size:40px">✅</div><p style="text-align:center;margin:0;font-weight:900;color:' + GL + '">Profile saved</p>' : '') +
      (p.irr === 'yes' ? '<p style="margin:12px 0 0;padding:12px;border-radius:16px;background:rgba(255,143,176,.16);font-size:13.5px;line-height:1.45;text-align:center">⚠️ <b>Irritated now:</b> gentle cleanser + plain moisturiser only, nothing new.<br>🩺 Painful, spreading or not improving? See a doctor.</p>' : '') +
      '<div class="pf">' + T(ty[0], 'Skin', ty[1], 0) + T(se[0], 'Sensitive', se[1], 1) +
      T(icons('con', p.con), 'Improve', p.con.length + ' picked', 2) + T(icons('now', p.now), 'Using', p.now.length && p.now[0] !== 'none' ? p.now.length + ' products' : 'nothing', 3) +
      T('⛔', 'Never suggest', p.av.length ? esc(p.av.slice(0, 3).join(', ')) + (p.av.length > 3 ? ' +' + (p.av.length - 3) : '') : 'none', 5) + T(bu[0] + ' ' + mk[0], 'Budget · shop', bu[1] + ' · ' + mk[1], 7) + '</div>' +
      '<p style="font-size:11px;opacity:.6;text-align:center;margin:6px 0 0">Tap a tile to change it</p>' +
      '<div style="display:grid;gap:10px;margin-top:14px">' + (true ? '<button data-ai style="' + B1 + '">🔬 Deep AI skin scan · 5 photos<small id="sstbal" style="display:block;font-size:12px;font-weight:700;opacity:.85;margin-top:2px">checking your scans…</small></button>' + (isAdm() ? '<button data-mk style="' + B2 + '">🎟️ Codes &amp; 👑 Owner access</button>' : '') + '<button data-tu style="' + B2 + 'font-size:14px">➕ Top up scan credits</button>' + (s.ai && s.ai.r && s.ai.r.deep ? '<button data-al style="' + B2 + '">📋 My last scan · ' + esc(s.ai.at) + '</button>' : '') + ((s.hist || []).length ? '<button data-hi style="' + B2 + '">📚 My scan history · ' + s.hist.length + '</button>' : '') : '') + '<button data-ck style="' + B2 + '">📸 Quick skin check (free, on this phone)</button>' +
      '<button data-rs style="' + B2 + '">🎬 Go to Reel Studio</button></div>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:16px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05)"><span style="font-size:26px">🔒</span><span style="flex:1;font-size:12.5px;line-height:1.35">📱 Read on phone · 🚫 Not saved · 🤝 Never shared<br><b>Photo OK: ' + (cons ? '✅ ' + esc(s.cons.img.at || '') : '—') + '</b></span>' +
      (cons ? '<button data-wd style="border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;border-radius:999px;padding:7px 10px;font:700 12px Montserrat,system-ui">Withdraw</button>' : '') + '</div>' +
      '<button data-del style="display:block;margin:12px auto 0;border:0;background:transparent;color:#FF9B9B;font:700 13px Montserrat,system-ui;text-decoration:underline">🗑️ Delete my Skin Studio data</button>' + FOOT);
    o.querySelectorAll('[data-st]').forEach(function (t) { t.onclick = function () { o.remove(); form(+t.getAttribute('data-st')) } });
    o.querySelector('[data-rs]').onclick = function () { close(); try { if (window.PLK && PLK.go) PLK.go('studio') } catch (e) {} };
    o.querySelector('[data-ck]').onclick = function () { o.remove(); cons ? runCheck() : consent() };
    var ai = o.querySelector('[data-ai]'); if (ai) ai.onclick = function () { o.remove(); aiStart() }; var mk = o.querySelector('[data-mk]'); if (mk) mk.onclick = function () { o.remove(); makeCodes() }; var tu = o.querySelector('[data-tu]'); if (tu) tu.onclick = function () { o.remove(); topup() }; bal(function (B) { var e = o.querySelector('#sstbal'); if (e) e.textContent = balTxt(B); if (B && (B.admin || (B.vip && !B.until))) { var c = o.querySelector('.sstc'); if (c && !c.querySelector('.sstcrown')) c.insertAdjacentHTML('afterbegin', '<div class="sstcrown" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 0 0;padding:10px;border-radius:16px;background:linear-gradient(135deg,rgba(243,196,72,.25),rgba(212,175,55,.1));border:1px solid rgba(243,196,72,.6);font:900 15px Montserrat,system-ui;color:#F3C448"><span style="font-size:26px">👑</span>Owner · unlimited scans</div>') } }); var al = o.querySelector('[data-al]'); if (al) al.onclick = function () { o.remove(); aiLast() }; var hi = o.querySelector('[data-hi]'); if (hi) hi.onclick = function () { o.remove(); history() };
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
  // 5 guided photos: front, left, right, chin up, close-up (optional). Read together, zone by zone.
  var VW = [['front', 'Look straight ahead', '🙂', 'Face the window, phone at eye level'], ['left', 'Turn your head to the right', '👉', 'Show your LEFT cheek and jaw'], ['right', 'Turn your head to the left', '👈', 'Show your RIGHT cheek and jaw'], ['chin_up', 'Tilt your chin up', '⬆️', 'Show under the jaw and neck'], ['close_up', 'Close-up of your forehead', '🔍', 'Or any area you worry about (optional)', 1]];
  function shrink(file, cb) { var im = new Image(), url = URL.createObjectURL(file); im.onload = function () { var m = 1568, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); var d = c.toDataURL('image/jpeg', .9); c.width = c.height = 0; cb(d) }; im.onerror = function () { cb(null) }; im.src = url }
  function guide(v) {   // little head drawing turned the right way for each photo
    var rot = { front: 0, left: 1, right: -1, chin_up: 0, close_up: 0 }[v], up = v === 'chin_up';
    return '<svg viewBox="0 0 120 120" style="width:110px;height:110px;display:block;margin:6px auto 0"><circle cx="60" cy="60" r="54" fill="none" stroke="#F3C448" stroke-width="2" stroke-dasharray="5 6"/>' +
      (v === 'close_up' ? '<circle cx="52" cy="52" r="22" fill="none" stroke="#F3C448" stroke-width="4"/><path d="M68 68l20 20" stroke="#F3C448" stroke-width="6" stroke-linecap="round"/>' :
      '<g transform="translate(60 ' + (up ? 64 : 60) + ') ' + (up ? 'scale(1 .86)' : '') + '"><ellipse cx="' + (rot * 8) + '" cy="0" rx="' + (rot ? 26 : 30) + '" ry="38" fill="#13294F" stroke="#F3C448" stroke-width="3"/>' +
      (rot ? '<circle cx="' + (rot * 20) + '" cy="-6" r="3" fill="#F3C448"/><path d="M' + (rot * 30) + ' 2l' + (rot * 6) + ' 6l' + (-rot * 6) + ' 3" stroke="#F3C448" stroke-width="2.5" fill="none"/>' :
      '<circle cx="-11" cy="-6" r="3" fill="#F3C448"/><circle cx="11" cy="-6" r="3" fill="#F3C448"/><path d="M-9 16q9 7 18 0" stroke="#F3C448" stroke-width="3" fill="none" stroke-linecap="round"/>') + '</g>' +
      (rot ? '<path d="M' + (60 + rot * 44) + ' 100q' + (rot * 6) + ' -10 0 -20" stroke="#F3C448" stroke-width="3" fill="none"/>' : '') + (up ? '<path d="M60 22v-10M54 18l6-6 6 6" stroke="#F3C448" stroke-width="3" fill="none"/>' : '')) + '</svg>' }
  // 🔊 small sounds made in the browser (no files): rising ticks while the ring fills, a shutter click, a done chime
  var AC = null; function snd(f, d, type, vol) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(vol || .08, AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d || .08)); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (d || .08)) } catch (e) {} }
  function tick(p) { snd(420 + p * 6, .05, 'sine', .06) }
  function shutter() { snd(1800, .03, 'square', .05); setTimeout(function () { snd(900, .06, 'square', .04) }, 40); try { navigator.vibrate && navigator.vibrate(30) } catch (e) {} }
  function chime() { [660, 880, 1320].forEach(function (f, i) { setTimeout(function () { snd(f, .18, 'sine', .07) }, i * 120) }) }
  function ring(p, inner) {   // Face ID style ring: the gold arc fills to p %
    var R = 118, C2 = 2 * Math.PI * R;
    return '<div style="position:relative;width:260px;height:260px;margin:10px auto 0">' + inner +
      '<svg viewBox="0 0 260 260" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)"><circle cx="130" cy="130" r="' + R + '" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="10"/><circle id="sstarc" cx="130" cy="130" r="' + R + '" fill="none" stroke="#F3C448" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + C2 + '" stroke-dashoffset="' + (C2 * (1 - p / 100)) + '" style="transition:stroke-dashoffset .12s linear"/></svg>' +
      '<div id="sstpct" style="position:absolute;left:0;right:0;bottom:-6px;text-align:center;font:900 22px Montserrat,system-ui;color:#F3C448;text-shadow:0 2px 8px rgba(0,0,0,.6)">' + Math.round(p) + '%</div></div>' }
  function setRing(o, p) { var a = o.querySelector('#sstarc'), t = o.querySelector('#sstpct'), C2 = 2 * Math.PI * 118; if (a) a.setAttribute('stroke-dashoffset', C2 * (1 - p / 100)); if (t) t.textContent = Math.round(p) + '%' }
  // 🎟️ scan credits: 3 free deep scans, then a code from Sam (WhatsApp). Sam himself is free.
  var BAL = null;
  function bal(cb) { fetch('/api/pl/skincred', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok() }) }).then(function (r) { return r.json() }).then(function (j) { if (j && j.ok) { BAL = j; cb && cb(j) } else cb && cb(null) }).catch(function () { cb && cb(null) }) }
  function dmy(t) { var d = new Date(t); return isNaN(d) ? '' : d.getDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getMonth()] + ' ' + d.getFullYear() }
  function kind(n, days) { n = +n; days = +days || 0; return days >= 365 ? '📅 Yearly pass' : days > 0 ? '🗓️ Monthly pass' : n === -1 ? '♾️ Lifetime' : n + ' scans' }
  function balTxt(B) { if (!B) return 'tap to start'; if (B.vip && B.until) return (B.pass === 'year' ? '📅 Yearly' : '🗓️ Monthly') + ' pass: unlimited until ' + dmy(B.until); if (B.admin || B.vip) return '👑 Owner: unlimited'; if (B.free > 0) return '🎁 ' + B.free + ' free scan' + (B.free === 1 ? '' : 's') + ' left' + (B.cr ? ' + ' + B.cr + ' credits' : ''); if (B.cr > 0) return '🎟️ ' + B.cr + ' credit' + (B.cr === 1 ? '' : 's') + ' left'; return '🔒 No scans left: top up' }
  function canScan(B) { return !B || B.admin || B.vip || B.free > 0 || B.cr > 0 }
  function waLink(t) { return (window.__plwa || 'https://wa.me/971528728248?text=') + encodeURIComponent(t) }
  function topup(msg) {
    var me = {}; try { me = (window.PLAPI && PLAPI.me && PLAPI.me()) || {} } catch (e) {}
    var o = sheet('<div style="text-align:center;margin-top:12px"><div style="font-size:48px">🎟️</div><h2 style="margin:4px 0 0;font-size:21px">Top up your scans</h2><p style="opacity:.8;font-size:13.5px;margin:4px 0 0">' + (msg || 'Your 3 free deep scans are used.') + '</p></div>' +
      '<div class="ic4"><div><i>1️⃣</i>WhatsApp Sam for a credit code</div><div><i>2️⃣</i>Type the code here</div></div>' +
      '<a target="_blank" rel="noopener" href="' + waLink('Hi Sam, I would like a Skin Studio credit code for more deep AI skin scans. My Planner email: ' + (me.em || '')) + '" style="display:block;text-align:center;text-decoration:none;margin-top:14px;' + B1 + 'background:#25D366;color:#fff">💬 WhatsApp Sam for a code</a>' +
      '<input id="sstcode" placeholder="SKIN-XXXX-XXXX" autocapitalize="characters" style="width:100%;box-sizing:border-box;margin-top:14px;padding:14px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#fff;font:800 17px Montserrat,system-ui;text-align:center;letter-spacing:1px">' +
      '<button data-rd style="' + B1 + 'margin-top:10px">✅ Add credits</button><p id="sstst" style="text-align:center;font-weight:800;margin:10px 0 0;min-height:20px"></p>' +
      '<button data-bk style="' + B2 + 'margin-top:6px;font-size:14px">← Back</button>' + FOOT);
    o.querySelector('[data-bk]').onclick = function () { o.remove(); home() };
    o.querySelector('[data-rd]').onclick = function () { var st = o.querySelector('#sstst'), c = o.querySelector('#sstcode').value.trim(); if (!c) { st.textContent = 'Type your code first.'; return } st.textContent = '⏳ …';
      fetch('/api/pl/skincred', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok(), act: 'redeem', code: c }) }).then(function (r) { return r.json() }).then(function (j) {
        if (j && j.ok) { BAL = j; chime(); st.textContent = j.vip ? (j.until ? '🎉 Pass active! Unlimited scans until ' + dmy(j.until) : '👑 Lifetime access: unlimited scans!') : '🎉 Added! ' + balTxt(j); setTimeout(function () { o.remove(); home() }, 1400) } else st.textContent = { bad: '❌ That code is not right. Check it and try again.', used: '⚠️ That code was already used.', wait: '⏳ Too many tries. Wait 15 minutes.' }[j && j.err] || '⚠️ Could not add. Try again.' }).catch(function () { st.textContent = '📶 No connection.' }) };
  }
  function makeCodes(fromAdmin) {
    var o = sheet('<h2 style="text-align:center;margin:12px 0 4px;font-size:20px">🎟️ Codes &amp; Owner access</h2><p style="text-align:center;opacity:.8;font-size:13px;margin:0">Each code works once. Pick what it gives.</p>' +
      '<h3 style="margin:14px 0 6px;color:' + GL + ';font-size:15px">🎟️ Scan credits</h3><div class="tl">' + [5, 10, 15].map(function (n) { return '<button data-n="' + n + '"><i>' + n + '</i>scans</button>' }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:8px"><input id="sstown" type="number" inputmode="numeric" min="5" max="500" placeholder="Your own number (5 or more)" style="flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:600 14px Montserrat,system-ui"><button data-own style="padding:0 16px;border-radius:12px;border:0;background:#F3C448;color:#0E1F3D;font:900 14px Montserrat,system-ui">Make</button></div>' +
      '<h3 style="margin:16px 0 6px;color:' + GL + ';font-size:15px">♾️ Unlimited scans</h3><div class="tl"><button data-n="-1" data-days="30"><i>🗓️</i>Monthly<small style="display:block;font-size:10.5px;opacity:.75">30 days</small></button><button data-n="-1" data-days="365"><i>📅</i>Yearly<small style="display:block;font-size:10.5px;opacity:.75">365 days</small></button><button data-n="-1" style="border-color:#F3C448!important"><i>👑</i>Lifetime<small style="display:block;font-size:10.5px;opacity:.75">Owner</small></button></div>' +
      '<input id="sstnote" placeholder="Who is it for? (optional)" style="width:100%;box-sizing:border-box;margin-top:12px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:600 14px Montserrat,system-ui">' +
      '<div id="sstnew"></div><h3 style="margin:18px 0 6px;color:' + GL + ';font-size:15px">👑 Give Owner access by email</h3><div style="display:flex;gap:8px"><input id="sstvem" type="email" placeholder="their Planner email" style="flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:600 14px Montserrat,system-ui"><button data-va style="padding:0 16px;border-radius:12px;border:0;background:#F3C448;color:#0E1F3D;font:900 14px Montserrat,system-ui">👑 Add</button></div><div id="sstvl" style="font-size:13px;margin-top:6px"></div><h3 style="margin:16px 0 6px;color:' + GL + ';font-size:15px">Recent codes</h3><div id="sstcl" style="font-size:13px;opacity:.85">Loading…</div><button data-bk style="' + B2 + 'margin-top:12px">← Back</button>');
    var list = function () { fetch('/api/pl/skincred', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok(), act: 'codes' }) }).then(function (r) { return r.json() }).then(function (j) { var el = o.querySelector('#sstcl'); if (!el) return; el.innerHTML = j && j.ok && j.L.length ? j.L.map(function (c) { return '<div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid rgba(255,255,255,.08)"><span><b>' + esc(c.code) + '</b> · ' + kind(c.n, c.days) + (c.note ? '<br><small style="opacity:.7">' + esc(c.note) + '</small>' : '') + '</span><span style="text-align:right">' + (c.em ? '✅ used<br><small style="opacity:.7">' + esc(String(c.used || '').slice(0, 10)) + '</small>' : '🟡 not used') + '</span></div>' }).join('') : 'No codes yet.' }).catch(function () {}) };
    list();
    var vip = function (act, em) { fetch('/api/pl/skincred', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok(), act: act, vem: em || '' }) }).then(function (r) { return r.json() }).then(function (j) { var el = o.querySelector('#sstvl'); if (!el) return; if (!j || !j.ok) { el.textContent = j && j.err === 'email' ? '⚠️ Type a full email.' : '⚠️ Could not update.'; return }
      el.innerHTML = j.L.length ? j.L.map(function (v) { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid rgba(255,255,255,.08)"><span>👑 ' + esc(v.em) + '<small style="display:block;opacity:.65">' + (v.until ? (v.how === 'year' ? 'yearly pass' : 'monthly pass') + ' · until ' + dmy(v.until) + (v.until < new Date().toISOString() ? ' (ended)' : '') : (v.how === 'code' ? 'lifetime · by code' : 'lifetime · by email')) + ' · ' + esc(String(v.at || '').slice(0, 10)) + '</small></span><button data-vd="' + esc(v.em) + '" style="border:1px solid rgba(255,107,107,.5);background:transparent;color:#FF9B9B;border-radius:999px;padding:6px 10px;font:700 12px Montserrat,system-ui">Remove</button></div>' }).join('') : '<span style="opacity:.7">No one yet.</span>';
      el.querySelectorAll('[data-vd]').forEach(function (b) { b.onclick = function () { if (confirm('Remove Owner access for ' + b.getAttribute('data-vd') + '?')) vip('vip_del', b.getAttribute('data-vd')) } }); var f = o.querySelector('#sstvem'); if (act === 'vip_add' && f) f.value = '' }).catch(function () {}) };
    vip('vip_list');
    o.querySelector('[data-va]').onclick = function () { var e = o.querySelector('#sstvem').value.trim(); if (e) vip('vip_add', e) };
    var make = function (n, days) { var box = o.querySelector('#sstnew'); box.innerHTML = '<p style="text-align:center">⏳ …</p>';
      fetch('/api/pl/skincred', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok(), act: 'make', n: n, days: days || 0, note: o.querySelector('#sstnote').value.trim() }) }).then(function (r) { return r.json() }).then(function (j) {
        if (!j || !j.ok) { box.innerHTML = '<p style="text-align:center">⚠️ Could not make a code.</p>'; return }
        var msg = (+j.days >= 365 ? 'Here is your Skin Studio 📅 Yearly pass (unlimited deep AI skin scans for 1 year): ' : +j.days > 0 ? 'Here is your Skin Studio 🗓️ Monthly pass (unlimited deep AI skin scans for 30 days): ' : +j.n === -1 ? 'Here is your Skin Studio 👑 Lifetime code (unlimited deep AI skin scans): ' : 'Here is your Skin Studio credit code for ' + j.n + ' deep AI skin scans: ') + j.code + '\nOpen Wealth Path Planner → Studio → Skin check → Top up, and type the code.';
        box.innerHTML = '<div style="margin-top:12px;padding:14px;border-radius:16px;background:rgba(243,196,72,.14);text-align:center"><div style="font:900 22px Montserrat,system-ui;letter-spacing:1px;color:' + GL + '">' + esc(j.code) + '</div><small>' + kind(j.n, j.days) + (+j.days > 0 ? ' · starts when they enter it' : '') + ' · works once</small>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button data-cc style="' + B2 + 'font-size:14px">📋 Copy</button><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '" style="text-decoration:none;text-align:center;' + B1 + 'font-size:14px;background:#25D366;color:#fff">💬 WhatsApp</a></div></div>';
        box.querySelector('[data-cc]').onclick = function () { var t = j.code; if (navigator.clipboard) navigator.clipboard.writeText(t); else fb(t); this.textContent = '✅ Copied' }; list() }).catch(function () { box.innerHTML = '<p style="text-align:center">📶 No connection.</p>' }) };
    o.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { make(+b.getAttribute('data-n'), +b.getAttribute('data-days') || 0) } });
    o.querySelector('[data-own]').onclick = function () { var f = o.querySelector('#sstown'), v = Math.round(+f.value || 0); if (v < 5) { f.style.borderColor = '#FF8FA3'; f.value = ''; f.placeholder = 'At least 5 scans'; return } if (v > 500) v = 500; f.style.borderColor = ''; make(v, 0) };
    o.querySelector('[data-bk]').onclick = function () { o.remove(); if (!fromAdmin) home() };
  }
  function needMap(cb) { if (window.SKMAP && SKMAP.judge) return cb(1); var sc = document.createElement('script'); sc.src = '/planner/skinmap.js?v=3'; sc.onload = function () { cb(1) }; sc.onerror = function () { cb(0) }; document.head.appendChild(sc) }
  function aiStart() {
    if (BAL && !canScan(BAL)) return topup();
    aiConsent(function () {
      var shots = [], i = 0, o = sheet(''), C = o.querySelector('.sstc'), stream = null, vid = null, timer = 0;
      var stop = function () { clearInterval(timer); timer = 0; if (stream) { stream.getTracks().forEach(function (t) { t.stop() }); stream = null } };
      var xb = o.querySelector('[data-sx]'); if (xb) { var oc = xb.onclick; xb.onclick = function () { stop(); oc && oc() } }
      var grab = function () { if (!vid || !vid.videoWidth) return null; var W0 = vid.videoWidth, H0 = vid.videoHeight, sq = Math.min(W0, H0), k = Math.min(1, 1568 / sq), c = document.createElement('canvas'); c.width = c.height = Math.round(sq * k); c.getContext('2d').drawImage(vid, (W0 - sq) / 2, (H0 - sq) / 2, sq, sq, 0, 0, c.width, c.height); var d = c.toDataURL('image/jpeg', .88); c.width = c.height = 0; return d };
      var ctx = { leftYaw: 0, p0: null }, pose = null; var next = function (d) { if (pose) { if (VW[i][0] === 'left') ctx.leftYaw = pose.yaw; if (VW[i][0] === 'front') ctx.p0 = pose.pitch } pose = null; shots.push({ v: VW[i][0], img: d }); shutter(); if (i < VW.length - 2) { i++; draw() } else { i++; draw() } };
      var draw = function () {
        clearInterval(timer); timer = 0;
        if (i >= VW.length) return send();
        var v = VW[i], live = !!stream;
        C.innerHTML = '<div class="dots">' + VW.map(function (_, j) { return '<span class="' + (j <= i ? 'on' : '') + '" style="' + (j < i ? 'opacity:.55' : '') + '"></span>' }).join('') + '</div>' +
          '<p style="text-align:center;margin:10px 0 0;font:800 13px Montserrat,system-ui;color:' + GL + '">📸 ' + (i + 1) + ' of ' + VW.length + (v[4] ? ' · optional' : '') + '</p>' +
          '<h2 style="text-align:center;margin:4px 0 0;font-size:20px">' + v[2] + ' ' + v[1] + '</h2><p style="text-align:center;margin:2px 0 0;opacity:.8;font-size:13px">' + v[3] + '</p>' +
          (live ? ring(0, '<div style="position:absolute;inset:14px;border-radius:50%;overflow:hidden;background:#000"><video id="sstv" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover;transform:scaleX(-1)"></video></div>') : ring(0, '<div style="position:absolute;inset:14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.05)">' + guide(v[0]) + '</div>')) +
          '<p id="sstst" style="text-align:center;font-weight:800;margin:14px 0 0;min-height:20px">' + (live ? 'Hold still…' : '') + '</p>' +
          (shots.length ? '<div style="display:flex;gap:6px;justify-content:center;margin-top:8px">' + shots.map(function (s) { return '<img src="' + s.img + '" style="width:40px;height:40px;object-fit:cover;border-radius:10px;border:2px solid ' + G + '">' }).join('') + '</div>' : '') +
          (live ? '' : '<button data-cam style="' + B1 + 'margin-top:12px">🎥 Start face scan</button><label style="display:block;margin-top:8px"><input type="file" accept="image/*" capture="user" id="sstpic" style="display:none"><span style="display:block;text-align:center;' + B2 + 'font-size:14px">📷 Use the phone camera instead</span></label>' + (i === 0 ? '<label style="display:block;margin-top:8px"><input type="file" accept="image/*" id="sstgal" style="display:none"><span style="display:block;text-align:center;' + B2 + 'font-size:14px;border-color:#F3C448">🖼️ Upload my main photo (HD)<small style="display:block;font-size:11.5px;opacity:.8;font-weight:600">this photo is used for your face report · the other 4 are quick camera shots</small></span></label>' : '')) +
          (v[4] || i >= 1 ? '<button data-skip style="' + B2 + 'margin-top:8px;font-size:14px">' + (v[4] ? 'Skip · analyse now' : 'Analyse with ' + shots.length + ' photo' + (shots.length === 1 ? '' : 's')) + '</button>' : '') + FOOT;
        var st = C.querySelector('#sstst');
        var cam = C.querySelector('[data-cam]'); if (cam) cam.onclick = function () { snd(600, .05); if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { st.textContent = '📷 Live camera not available here: use the phone camera.'; return }
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }).then(function (s2) { stream = s2; draw() }).catch(function () { st.textContent = '🔒 Camera blocked. Allow it in Settings, or use the phone camera.' }) };
        var vet = function (d) { st.textContent = '🔎 Checking your photo…'; needMap(function (ok) { if (!ok || !window.SKMAP) return next(d); SKMAP.checkImg(d, v[0]).then(function (c) { if (c.ok || c.soft) return next(d); st.innerHTML = '<span style="color:#FF8FA3">' + c.msg + '</span>'; snd(220, .12) }) }) };
        var inp = C.querySelector('#sstpic'); if (inp) inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; st.textContent = '⏳ …'; shrink(f, function (d) { if (!d) { st.textContent = '🖼️ Could not open that photo.'; return } inp.value = ''; vet(d) }) };
        var sk = C.querySelector('[data-skip]'); if (sk) sk.onclick = function () { if (shots.length) { stop(); send() } };
        var gal = C.querySelector('#sstgal'); if (gal) gal.onchange = function () { var f = gal.files && gal.files[0]; if (!f) return; st.textContent = '⏳ …'; shrink(f, function (d) { if (!d) { st.textContent = '🖼️ Could not open that photo.'; return } gal.value = ''; vet(d) }) };
        var mul = C.querySelector('#sstmul'); if (mul) mul.onchange = function () { var fs = [].slice.call(mul.files || [], 0, 5); if (!fs.length) return; st.textContent = '⏳ Preparing ' + fs.length + ' photo' + (fs.length === 1 ? '' : 's') + '…'; var out = [], k2 = 0;
          fs.forEach(function (f, j) { shrink(f, function (d) { out[j] = d; if (++k2 === fs.length) { out.forEach(function (d2, j2) { if (d2) shots.push({ v: VW[j2][0], img: d2 }) }); if (!shots.length) { st.textContent = '🖼️ Could not open those photos.'; return } stop(); send() } }) }) };
        if (live) { vid = C.querySelector('#sstv'); vid.srcObject = stream; try { vid.play() } catch (e) {}
          // 📐 the ring fills only while a whole, centred, steady, well-lit face matches this angle; any problem drains it and says what to fix
          var p = 0, last = -1, prev = null, okN = 0, lum = document.createElement('canvas'), lg = lum.getContext('2d', { willReadFrequently: true }), det = null, t0 = Date.now(), busy = 0, said = '';
          lum.width = lum.height = 32;
          var say = function (t, bad) { if (t === said) return; said = t; st.innerHTML = bad ? '<span style="color:#FFB4A0">' + t + '</span>' : t };
          st.textContent = '⏳ Starting face tracking…';
          needMap(function (ok) { if (ok && window.SKMAP) SKMAP.lmV().then(function (F) { det = F }).catch(function () {}) });
          timer = setInterval(function () {
            if (!vid.videoWidth || busy) return;
            if (!det) { if (Date.now() - t0 > 12000 && !C.querySelector('[data-man]')) { say('Face tracking could not start on this phone. Use “📷 phone camera” below, or tap to take the photo yourself.', 1); var mb = document.createElement('button'); mb.setAttribute('data-man', ''); mb.style.cssText = B1 + 'margin-top:10px'; mb.textContent = '📸 Take photo'; mb.onclick = function () { var d = grab(); if (d) { clearInterval(timer); timer = 0; next(d) } }; st.after(mb) } return }
            busy = 1; var res = null; try { res = det.detectForVideo(vid, performance.now()) } catch (e) {} busy = 0;
            var W0 = vid.videoWidth, H0 = vid.videoHeight, sq = Math.min(W0, H0), P = res && res.faceLandmarks && res.faceLandmarks[0], M = res && res.facialTransformationMatrixes && res.facialTransformationMatrixes[0] && res.facialTransformationMatrixes[0].data;
            var J2 = SKMAP.judge(P, W0, H0, v[0], { M: M, leftYaw: ctx.leftYaw, p0: ctx.p0 });
            // light: average brightness of what is in the circle
            var Y = 128; try { lg.drawImage(vid, (W0 - sq) / 2, (H0 - sq) / 2, sq, sq, 0, 0, 32, 32); var px = lg.getImageData(8, 6, 16, 20).data, t = 0; for (var q2 = 0; q2 < px.length; q2 += 4) t += px[q2] * .299 + px[q2 + 1] * .587 + px[q2 + 2] * .114; Y = t / (px.length / 4) } catch (e) {}
            if (J2.ok && Y < 55) J2 = { ok: false, msg: '🌑 Too dark: face a window or a light' };
            if (J2.ok && Y > 232) J2 = { ok: false, msg: '🔆 Too bright: step out of direct light' };
            // steady: the face must not jump between frames
            if (J2.ok && prev && J2.cx != null && Math.hypot(J2.cx - prev.cx, J2.cy - prev.cy) > .03) J2 = { ok: false, msg: '✋ Hold still', cx: J2.cx, cy: J2.cy };
            if (J2.cx != null) prev = { cx: J2.cx, cy: J2.cy };
            if (J2.ok) { okN++; p = Math.min(100, p + 4); say(p < 50 ? '✅ Face found · hold still' : p < 90 ? 'Reading your skin…' : 'Almost there…') }
            else { okN = 0; if (p) p = Math.max(0, p - 12); say(J2.msg, 1) }
            setRing(o, p); var b10 = Math.floor(p / 10); if (b10 !== last) { if (b10 > last) tick(p); last = b10 }
            if (p >= 100 && okN >= 25) { clearInterval(timer); timer = 0; pose = { yaw: J2.yaw || 0, pitch: J2.pitch || 0 }; var d = grab(); if (!d) { say('Try again', 1); return } say('✅ Got it'); setTimeout(function () { next(d) }, 250) }
          }, 100) }
        o.scrollTop = 0;
      };
      var send = function () {
        stop();
        C.innerHTML = '<h2 style="text-align:center;margin:16px 0 0;font-size:20px">🔬 Studying your skin</h2><p style="text-align:center;opacity:.8;font-size:13px;margin:4px 0 0">Zone by zone across ' + shots.length + ' photo' + (shots.length === 1 ? '' : 's') + '</p>' +
          ring(0, '<div style="position:absolute;inset:14px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.05);font-size:70px">🧑‍🔬</div>') +
          '<p id="sststage" style="text-align:center;font-weight:800;margin:18px 0 0;min-height:20px;color:' + GL + '">Checking light and photo quality…</p><p id="sstst" style="text-align:center;font-weight:800;margin:8px 0 0;min-height:20px"></p>';
        var STG = ['Checking light and photo quality…', 'Forehead and temples…', 'Under-eyes…', 'Nose and pores…', 'Left and right cheeks…', 'Mouth, chin and jawline…', 'Neck…', 'Building your routine…', 'Picking ingredients for you…', 'Final checks…'];
        var p = 0, last = -1, t0 = Date.now(), pt = setInterval(function () { var sec = (Date.now() - t0) / 1000; p = Math.min(95, 95 * (1 - Math.exp(-sec / 14))); setRing(o, p); var b = Math.floor(p / 10); if (b !== last) { last = b; tick(p); var sg = o.querySelector('#sststage'); if (sg) sg.textContent = STG[Math.min(STG.length - 1, b)] } }, 120);
        var s = S(), prev = s.ai && s.ai.r && s.ai.r.deep ? { at: s.ai.at, scores: s.ai.r.scores, top_priorities: s.ai.r.top_priorities } : null;
        fetch('/api/pl/skinai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok(), imgs: shots, prof: s.prof || {}, prev: prev }) })
          .then(function (r) { return r.json() }).then(function (j) { var front = (shots.filter(function (x) { return x.v === 'front' })[0] || shots[0] || {}).img; shots = null; clearInterval(pt); var st = C.querySelector('#sstst');
            if (j && j.err === 'credits') { o.remove(); topup(); return }
            if (j && j.err === 'retake') { var IS = { low_light: 'too dark', blur: 'blurry or shaken', filter_detected: 'a filter is on', face_not_visible: 'your whole face is not in the photo', glare: 'too much glare', heavy_makeup: 'heavy makeup', strong_shadow: 'strong shadows', compression: 'low quality', angle_missing: 'an angle is missing' }; st.innerHTML = '📸 <b>The photos weren’t clear enough to read your skin.</b><br>' + ((j.issues || []).map(function (x) { return IS[x] }).filter(Boolean).join(' · ') || 'Retake with your face inside the circle, in good light.') + '<br><small style="opacity:.8">No scan was used.</small><br><button data-rt style="' + B2 + 'margin-top:10px">🔄 Take photos again</button>'; var rt0 = C.querySelector('[data-rt]'); if (rt0) rt0.onclick = function () { o.remove(); aiStart() }; return } if (j && j.left) BAL = Object.assign(BAL || {}, j.left); if (!j || !j.ok) { st.innerHTML = ({ nokey: '🔑 AI key not set up yet.', auth: '🔒 AI scan is for the owner only.', limit: '⏳ Daily limit reached. Try tomorrow.', img: '🖼️ Photos too big. Try again.' }[j && j.err] || ('⚠️ Could not read' + (j && (j.code || j.msg) ? ' (' + (j.code || '') + ' ' + esc(String(j.msg || j.err || '').slice(0, 120)) + ')' : '') + '.')) + '<br><button data-rt style="' + B2 + 'margin-top:10px">🔄 Start again</button>'; var rt = C.querySelector('[data-rt]'); if (rt) rt.onclick = function () { o.remove(); aiStart() }; return }
            setRing(o, 100); chime(); var sg = o.querySelector('#sststage'); if (sg) sg.textContent = '✅ Done'; setTimeout(function () { o.remove(); aiShow(j.r, 0, null, front); front = null }, 700) })
          .catch(function () { clearInterval(pt); var st = C.querySelector('#sstst'); if (st) st.textContent = '📶 No connection. Try again.' });
      };
      draw();
    });
  }
  var ZN = { forehead: ['Forehead', 60, 44], temples: ['Temples', 22, 62], under_eyes: ['Under-eyes', 60, 84], nose: ['Nose', 60, 100], left_cheek: ['Left cheek', 30, 110], right_cheek: ['Right cheek', 90, 110], mouth_area: ['Mouth area', 60, 128], chin: ['Chin', 60, 148], jawline: ['Jawline', 86, 138], neck: ['Neck', 60, 176] };
  var OB = { visible_shine: ['✨', 'Shine'], dry_looking: ['🏜️', 'Dry-looking'], flaky_looking: ['❄️', 'Flaky-looking'], visible_texture: ['🧱', 'Texture'], uneven_looking_tone: ['🌗', 'Uneven tone'], dark_spots_look: ['🟤', 'Dark spots'], redness: ['🌹', 'Redness'], blemish_like_spots: ['🔘', 'Blemishes'], blackhead_like_dots: ['⚫', 'Blackheads'], visible_pores: ['🔍', 'Pores'], under_eye_shadow: ['🌙', 'Shadows'], puffiness_look: ['🫧', 'Puffiness'], fine_lines_look: ['〰️', 'Fine lines'], dull_look: ['🌫️', 'Dullness'], ingrown_hair_like_bumps: ['🪒', 'Razor bumps'], lip_dryness: ['👄', 'Dry lips'] };
  var LT = { good: ['💡', 'Good light'], too_dark: ['🌑', 'Too dark'], too_bright: ['🔆', 'Too bright'], uneven: ['🌓', 'Uneven light'], harsh_overhead: ['⬇️', 'Harsh overhead'] };
  var CFC = { high: '#3CE67A', moderate: '#F3C448', low: '#FF8FA3' }, LVC = { slight: '#3CE67A', some: '#F3C448', noticeable: '#FF8B5C' }, LVN = { slight: 1, some: 2, noticeable: 3 };
  function zLevel(z) { return z.findings.reduce(function (m, x) { return Math.max(m, LVN[x.level] || 0) }, 0) }
  function faceMap(r) {   // a face drawing with each zone coloured by how much shows there; tap a dot to jump to it
    var col = function (n) { return ['#3CE67A', '#3CE67A', '#F3C448', '#FF8B5C'][n] };
    return '<svg viewBox="0 0 120 196" style="width:100%;max-width:230px;display:block;margin:10px auto 0"><path d="M60 8C34 8 20 30 20 62c0 34 10 62 22 76 8 9 12 12 18 12s10-3 18-12c12-14 22-42 22-76C100 30 86 8 60 8z" fill="#13294F" stroke="#F3C448" stroke-width="2"/><path d="M44 150v30M76 150v30" stroke="#F3C448" stroke-width="2"/>' +
      '<path d="M42 78q8-5 14 0M64 78q8-5 14 0" stroke="#F3C448" stroke-width="1.6" fill="none" opacity=".6"/><path d="M60 82v18" stroke="#F3C448" stroke-width="1.4" opacity=".5"/><path d="M50 128q10 6 20 0" stroke="#F3C448" stroke-width="1.6" fill="none" opacity=".6"/>' +
      r.zones.map(function (z) { var p = ZN[z.zone]; if (!p) return ''; var n = zLevel(z); return '<g data-zj="' + z.zone + '" style="cursor:pointer"><circle cx="' + p[1] + '" cy="' + p[2] + '" r="' + (7 + n * 2) + '" fill="' + col(n) + '" opacity=".28"/><circle cx="' + p[1] + '" cy="' + p[2] + '" r="4.5" fill="' + col(n) + '"/></g>' }).join('') + '</svg>' +
      '<div style="display:flex;justify-content:center;gap:12px;font-size:11px;opacity:.8;margin-top:4px"><span style="color:#3CE67A">● fine</span><span style="color:#F3C448">● some</span><span style="color:#FF8B5C">● noticeable</span></div>' }
  function aiShow(r, old, when, front) {
    var s = S(); if (!old) { s.ai = { at: today(), r: r }; s.aiLog = (s.aiLog || []).concat([{ at: today(), sc: r.scores }]).slice(-24); if (r.deep) { s.hist = (s.hist || []).concat([{ id: Date.now().toString(36), at: today(), r: r }]).slice(-20) } save() }   // 📚 scan history: the last 20 full reports (text only, no photos), saved with the Planner   // only the result is kept (no photo)
    if (!r.deep) return aiShowBasic(r);
    var q = r.image_quality, ok = q.status === 'acceptable', H = function (t) { return '<h3 style="margin:18px 0 8px;color:' + GL + ';font-size:17px">' + t + '</h3>' };
    var box = function (inner, ex) { return '<div style="padding:12px;margin:8px 0;border-radius:16px;background:rgba(255,255,255,.06);font-size:13.5px;line-height:1.45' + (ex || '') + '">' + inner + '</div>' };
    var SCN = [['evenness', '🌗', 'Even tone'], ['smoothness', '🧱', 'Smooth'], ['oil_balance', '✨', 'Oil balance'], ['radiance', '🌟', 'Glow'], ['under_eye', '👁️', 'Under-eyes']];
    var bar = function (v) { return '<span style="display:block;height:8px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:8px;padding:0"><span style="display:block;height:100%;width:' + v * 10 + '%;background:' + (v >= 7 ? '#3CE67A' : v >= 4 ? '#F3C448' : '#FF8B5C') + '"></span></span>' };
    var step = function (x) { return box('<b>' + esc(x.step) + ':</b> ' + esc(x.what) + '<div style="opacity:.75;font-size:12.5px;margin-top:3px">💡 ' + esc(x.why) + '</div>') };
    var zs = r.zones.slice().sort(function (a, b) { return zLevel(b) - zLevel(a) });
    var o = sheet('<div style="display:flex;justify-content:center;gap:8px;margin-top:12px;flex-wrap:wrap"><span style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);font:800 12.5px Montserrat,system-ui">🔬 Deep scan · ' + (r.views || []).length + ' photos' + (when ? ' · ' + esc(when) : '') + '</span><span style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);font:800 12.5px Montserrat,system-ui;color:' + CFC[q.confidence] + '">● ' + esc(q.confidence) + ' confidence</span></div>' +
      (!ok ? '<div style="text-align:center;margin-top:16px"><div style="font-size:50px">📸</div><h2 style="margin:4px 0 0;font-size:20px">Let\'s retake it</h2><p style="opacity:.8;font-size:13.5px">' + q.issues.join(' · ').replace(/_/g, ' ') + '</p></div>' :
      (front && r.metrics ? '<div id="sstmap" style="margin-top:12px;border-radius:16px;overflow:hidden;background:rgba(255,255,255,.06);min-height:120px;display:flex;align-items:center;justify-content:center;font-weight:800">🗺️ Drawing your face report…</div><button data-sv style="' + B2 + 'margin-top:8px;font-size:14px;display:none">💾 Save report image to my phone</button><p style="font-size:11px;opacity:.6;text-align:center;margin:6px 0 0">Your photo is shown here only and is not saved. Tap the image to zoom.</p>' : '') + (r.summary ? '<p style="text-align:center;font-size:15.5px;font-weight:700;margin:14px 0 0;line-height:1.45">' + esc(r.summary) + '</p>' : '') +
      (r.change_since_last ? box('📈 <b>Since last scan:</b> ' + esc(r.change_since_last), ';border:1px solid rgba(60,230,122,.4)') : '') +
      (r.top_priorities.length ? H('🎯 Your top 3') + r.top_priorities.map(function (t, i) { return box('<b style="color:' + GL + '">' + (i + 1) + '.</b> ' + esc(t)) }).join('') : '') +
      H('📊 Skin scores') + '<div class="pf">' + SCN.map(function (x) { var v = r.scores[x[0]]; return '<div><i>' + x[1] + '</i><small>' + x[2] + '</small><b>' + v + '/10</b>' + bar(v) + '</div>' }).join('') + '</div>' +
      H('🗺️ Face map') + faceMap(r) +
      H('🔎 Zone by zone') + zs.map(function (z) { var p = ZN[z.zone] || [z.zone]; var n = zLevel(z);
        return '<details id="sz_' + z.zone + '" style="margin:8px 0;border-radius:16px;background:rgba(255,255,255,.06);padding:12px"' + (n >= 2 ? ' open' : '') + '><summary style="cursor:pointer;font-weight:800;font-size:15px;list-style:none;display:flex;justify-content:space-between;align-items:center"><span>' + esc(p[0]) + ' ' + (z.findings.map(function (x) { return (OB[x.observation] || ['•'])[0] }).join(' ') || '🌟') + '</span><span style="width:12px;height:12px;border-radius:50%;background:' + ['#3CE67A', '#3CE67A', '#F3C448', '#FF8B5C'][n] + '"></span></summary>' +
          (z.findings.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + z.findings.map(function (x) { var a = OB[x.observation] || ['•', x.observation]; return '<span style="padding:5px 10px;border-radius:999px;border:1px solid ' + LVC[x.level] + ';font-size:12.5px;font-weight:700">' + a[0] + ' ' + a[1] + ' · ' + x.level + '</span>' }).join('') + '</div>' : '') +
          (z.note ? '<p style="margin:8px 0 0;font-size:13.5px;line-height:1.45">' + esc(z.note) + '</p>' : '') +
          (z.likely_factors.length ? '<p style="margin:6px 0 0;font-size:12.5px;opacity:.8">🧩 Likely from: ' + z.likely_factors.map(esc).join(' · ') + '</p>' : '') +
          (z.fix ? '<p style="margin:8px 0 0;padding:9px 11px;border-radius:12px;background:rgba(60,230,122,.12);font-size:13.5px">✅ <b>Fix:</b> ' + esc(z.fix) + '</p>' : '') + '</details>' }).join('') +
      H('☀️ Morning routine') + r.routine.am.map(step).join('') +
      H('🌙 Night routine') + r.routine.pm.map(step).join('') +
      (r.routine.weekly.length ? H('📅 Once or twice a week') + r.routine.weekly.map(step).join('') : '') +
      (r.key_ingredients.length ? H('🧪 Ingredients to look for') + '<div class="pf">' + r.key_ingredients.map(function (k) { return '<div style="text-align:left"><b style="color:' + GL + '">' + esc(k.name) + '</b><small style="font-size:12px;opacity:.85;margin-top:4px">🎯 ' + esc(k.for) + '</small><small style="font-size:12px;opacity:.85;margin-top:4px">🕒 ' + esc(k.how) + '</small></div>' }).join('') + '</div>' : '') +
      (r.avoid.length ? H('🚫 Avoid for now') + r.avoid.map(function (t) { return box('⛔ ' + esc(t)) }).join('') : '') +
      (r.habits.length ? H('🌱 Daily habits') + r.habits.map(function (t) { return box('💧 ' + esc(t)) }).join('') : '') +
      (r.timeline ? box('⏳ <b>When you\'ll see change:</b> ' + esc(r.timeline), ';margin-top:14px') : '')) +
      '<div style="display:flex;align-items:center;gap:12px;margin-top:12px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05)"><span style="font-size:30px">' + (LT[r.lighting.verdict] || LT.good)[0] + '</span><span style="flex:1;font-size:13px"><b>' + (LT[r.lighting.verdict] || LT.good)[1] + '</b>' + (r.lighting.tip ? '<br>' + esc(r.lighting.tip) : '') + '</span></div>' +
      (r.camera_tips.length ? H('🎬 On camera') + r.camera_tips.map(function (t) { return box('🎥 ' + esc(t)) }).join('') : '') +
      (r.see_dermatologist.flag ? '<p style="margin:14px 0 0;padding:12px;border-radius:16px;background:rgba(255,143,176,.16);font-size:13.5px;text-align:center">🩺 <b>Worth a dermatologist\'s look:</b> ' + esc(r.see_dermatologist.reason || 'something in the photos may need a professional check.') + '</p>' : '') +
      '<p style="font-size:11.5px;opacity:.65;text-align:center;margin:12px 0 0">🧴 Patch-test anything new on a small area for 2–3 days, and start actives slowly.</p>' +
      '<button data-cp style="' + B1 + 'margin-top:14px">📋 Copy my skin report</button>' + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><button data-ag style="' + B2 + '">🔄 New scan</button><button data-bk style="' + B1 + '">👤 My profile</button></div>' +
      '<p style="font-size:11px;opacity:.6;text-align:center;margin:10px 0 0">📷 Photos not kept · ' + r.limitations.map(esc).join(' ') + '</p>' + FOOT);
    if (front && r.metrics) { var mp = o.querySelector('#sstmap'), sv = o.querySelector('[data-sv]'), run = function () { SKMAP.render(front, r, S().prof || {}, when || today()).then(function (cv) { var url = cv.toDataURL('image/jpeg', .9); cv.width = cv.height = 0; mp.innerHTML = '<img src="' + url + '" alt="Skin analysis report" style="width:100%;display:block;cursor:zoom-in">'; front = null;
        mp.querySelector('img').onclick = function () { var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:2147483300;background:#000;overflow:auto;-webkit-overflow-scrolling:touch'; z.innerHTML = '<img src="' + url + '" style="width:250%;max-width:none;display:block"><button style="position:fixed;top:calc(env(safe-area-inset-top) + 12px);right:12px;width:42px;height:42px;border-radius:50%;border:1px solid #D4AF37;background:rgba(0,0,0,.6);color:#fff;font-weight:900">✕</button>'; z.querySelector('button').onclick = function () { z.remove() }; document.body.appendChild(z); setTimeout(function () { z.scrollLeft = (z.scrollWidth - z.clientWidth) / 2 }, 50) };
        sv.style.display = 'block'; sv.onclick = function () {   // iPhone: the share sheet has "Save Image" (a plain download link does nothing in the app); else hold-to-save view
          var nm = 'skin-report-' + (when || today()) + '.jpg', hold = function () { var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:2147483300;background:#000;overflow:auto;-webkit-overflow-scrolling:touch;text-align:center'; z.innerHTML = '<p style="color:#F3C448;font:800 15px Montserrat,system-ui;margin:calc(env(safe-area-inset-top) + 60px) 16px 10px">👆 Press and hold the picture, then tap “Save to Photos”</p><img src="' + url + '" style="width:100%;display:block;-webkit-touch-callout:default"><button style="position:fixed;top:calc(env(safe-area-inset-top) + 12px);right:12px;width:42px;height:42px;border-radius:50%;border:1px solid #D4AF37;background:rgba(0,0,0,.6);color:#fff;font-weight:900">✕</button>'; z.querySelector('button').onclick = function () { z.remove() }; document.body.appendChild(z) };
          fetch(url).then(function (r) { return r.blob() }).then(function (bl) { var f = new File([bl], nm, { type: 'image/jpeg' });
            if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: 'My skin report' }).catch(function (e) { if (e && e.name !== 'AbortError') hold() });
            if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return hold();
            var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 800) }).catch(hold) } }).catch(function (e) { mp.innerHTML = '<div style="padding:18px;text-align:center;line-height:1.5">' + (e && e.message === 'noface' ? '🙂 <b>No full face found in the main photo</b>, so the face map is not drawn (we never guess where your forehead or cheeks are).<br>Do a new scan with your whole face inside the circle.' : 'Could not draw the face report.') + '</div>' }) };
      if (window.SKMAP && SKMAP.judge) run(); else { var sc = document.createElement('script'); sc.src = '/planner/skinmap.js?v=3'; sc.onload = run; sc.onerror = function () { mp.textContent = 'Could not load the face report.' }; document.head.appendChild(sc) } }
    o.querySelectorAll('[data-zj]').forEach(function (g) { g.onclick = function () { var d = o.querySelector('#sz_' + g.getAttribute('data-zj')); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }) } } });
    o.querySelector('[data-ag]').onclick = function () { o.remove(); aiStart() };
    o.querySelector('[data-bk]').onclick = function () { o.remove(); home() };
    var cp = o.querySelector('[data-cp]'); if (cp) cp.onclick = function () { var t = reportText(r, when || (S().ai || {}).at || today()), done = function () { cp.textContent = '✅ Copied'; setTimeout(function () { cp.textContent = '📋 Copy my skin report' }, 1800) };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fb(t); done() }); else { fb(t); done() } };
  }
  function fb(t) { var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy') } catch (e) {} ta.remove() }
  function reportText(r, at) {   // the whole study as plain text, to paste into notes, WhatsApp or a doctor's message
    var L = ['🔬 My skin report · ' + at, '(AI-assisted cosmetic guide, not a medical assessment)', ''];
    if (r.summary) L.push(r.summary, '');
    if (r.change_since_last) L.push('Since last scan: ' + r.change_since_last, '');
    if ((r.top_priorities || []).length) { L.push('🎯 Top priorities'); r.top_priorities.forEach(function (t, i) { L.push((i + 1) + '. ' + t) }); L.push('') }
    if (r.scores) L.push('📊 Scores (out of 10): even tone ' + r.scores.evenness + ', smooth ' + r.scores.smoothness + ', oil balance ' + r.scores.oil_balance + ', glow ' + r.scores.radiance + ', under-eyes ' + r.scores.under_eye, '');
    if ((r.zones || []).length) { L.push('🔎 Zone by zone'); r.zones.forEach(function (z) { L.push('• ' + ((ZN[z.zone] || [z.zone])[0]) + ': ' + (z.findings.map(function (x) { return (OB[x.observation] || ['', x.observation])[1] + ' (' + x.level + ')' }).join(', ') || 'looks fine') + (z.note ? ' – ' + z.note : '') + (z.likely_factors.length ? ' | likely from: ' + z.likely_factors.join(', ') : '') + (z.fix ? ' | fix: ' + z.fix : '')) }); L.push('') }
    var rt = function (n, a) { if (!(a || []).length) return; L.push(n); a.forEach(function (x) { L.push('• ' + x.step + ': ' + x.what + ' – ' + x.why) }); L.push('') };
    if (r.routine) { rt('☀️ Morning', r.routine.am); rt('🌙 Night', r.routine.pm); rt('📅 Weekly', r.routine.weekly) }
    if ((r.key_ingredients || []).length) { L.push('🧪 Ingredients'); r.key_ingredients.forEach(function (k) { L.push('• ' + k.name + ' – for ' + k.for + ' – ' + k.how) }); L.push('') }
    if ((r.avoid || []).length) { L.push('🚫 Avoid'); r.avoid.forEach(function (t) { L.push('• ' + t) }); L.push('') }
    if ((r.habits || []).length) { L.push('🌱 Habits'); r.habits.forEach(function (t) { L.push('• ' + t) }); L.push('') }
    if (r.timeline) L.push('⏳ ' + r.timeline, '');
    if (r.see_dermatologist && r.see_dermatologist.flag) L.push('🩺 Worth a dermatologist\'s look: ' + r.see_dermatologist.reason, '');
    L.push('Patch-test anything new for 2–3 days and start actives slowly.');
    return L.join('\n');
  }
  function aiShowBasic(r) {
    var q = r.image_quality || {};
    var o = sheet('<p style="text-align:center;margin:14px 0 0;font-weight:700">' + esc(r.summary || '') + '</p>' + (r.routine_tips || []).map(function (t) { return '<div style="padding:10px 12px;margin:6px 0;border-radius:14px;background:rgba(255,255,255,.05);font-size:13.5px">✅ ' + esc(t) + '</div>' }).join('') +
      '<button data-ag style="' + B1 + 'margin-top:14px">🔬 Try the new deep scan</button>' + FOOT);
    o.querySelector('[data-ag]').onclick = function () { o.remove(); aiStart() };
  }
  function history() {
    var s = S(), H = (s.hist || []).slice().reverse(), K = [['evenness', '🌗'], ['smoothness', '🧱'], ['oil_balance', '✨'], ['radiance', '🌟'], ['under_eye', '👁️']];
    var line = function (k) { var P = (s.hist || []).map(function (h) { return +(h.r.scores || {})[k] || 0 }); if (P.length < 2) return ''; var w = 260, hgt = 40, step = w / (P.length - 1);
      return '<svg viewBox="0 0 ' + w + ' ' + hgt + '" style="width:100%;height:32px;display:block;margin-top:4px"><polyline fill="none" stroke="#F3C448" stroke-width="2.5" stroke-linejoin="round" points="' + P.map(function (v, i) { return Math.round(i * step) + ',' + Math.round(hgt - 4 - v / 10 * (hgt - 8)) }).join(' ') + '"/></svg>' };
    var o = sheet('<h2 style="text-align:center;margin:12px 0 4px;font-size:20px">📚 My scan history</h2><p style="text-align:center;opacity:.75;font-size:12.5px;margin:0">' + H.length + ' scan' + (H.length === 1 ? '' : 's') + ' saved · reports only, no photos</p>' +
      ((s.hist || []).length > 1 ? '<div class="pf">' + K.map(function (k) { var a = s.hist[0].r.scores[k[0]], b = s.hist[s.hist.length - 1].r.scores[k[0]], d = b - a; return '<div style="text-align:left"><small style="font-size:12px">' + k[1] + ' ' + { evenness: 'Even tone', smoothness: 'Smooth', oil_balance: 'Oil balance', radiance: 'Glow', under_eye: 'Under-eyes' }[k[0]] + '<br>now ' + b + '/10 <span style="font-weight:900;color:' + (d > 0 ? '#3CE67A' : d < 0 ? '#FF8B5C' : '#fff') + '">' + (d > 0 ? '▲ +' + d : d < 0 ? '▼ ' + d : '· same') + '</span></small>' + line(k[0]) + '</div>' }).join('') + '</div>' : '') +
      H.map(function (h) { var sc = h.r.scores || {}; return '<div style="display:flex;align-items:center;gap:10px;margin:8px 0;padding:12px;border-radius:16px;background:rgba(255,255,255,.06)"><button data-op="' + h.id + '" style="flex:1;text-align:left;border:0;background:transparent;color:#fff;font:800 14.5px Montserrat,system-ui;cursor:pointer">🔬 ' + esc(h.at) + '<small style="display:block;font-weight:600;opacity:.75;font-size:12px;margin-top:3px">' + K.map(function (k) { return k[1] + ' ' + (sc[k[0]] != null ? sc[k[0]] : '–') }).join('  ') + '</small></button><button data-dl="' + h.id + '" aria-label="Delete" style="width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,107,107,.5);background:transparent;color:#FF9B9B">🗑️</button></div>' }).join('') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button data-ns style="' + B1 + '">🔬 New scan</button><button data-bk style="' + B2 + '">👤 Profile</button></div>' + FOOT);
    o.querySelectorAll('[data-op]').forEach(function (b) { b.onclick = function () { var h = (s.hist || []).filter(function (x) { return x.id === b.getAttribute('data-op') })[0]; if (h) { o.remove(); aiShow(h.r, 1, h.at) } } });
    o.querySelectorAll('[data-dl]').forEach(function (b) { b.onclick = function () { if (!confirm('Delete this scan from your history?')) return; s.hist = (s.hist || []).filter(function (x) { return x.id !== b.getAttribute('data-dl') }); save(); o.remove(); (s.hist || []).length ? history() : home() } });
    o.querySelector('[data-ns]').onclick = function () { o.remove(); aiStart() };
    o.querySelector('[data-bk]').onclick = function () { o.remove(); home() };
  }
  function aiLast() { var s = S(); if (s && s.ai && s.ai.r) aiShow(s.ai.r, 1) }
  function open() { var s = S(); if (!s) return alert('Open the Planner first.'); s.prof ? home() : intro() }
  // home tiles (Sam, 27 Dec 2026): Quick check and Deep AI scan open straight from the Studio card
  function quick() { var s = S(); if (!s) return alert('Open the Planner first.'); if (!s.prof) return intro(); (s.cons && s.cons.img && !s.cons.img.off) ? runCheck() : consent() }
  function deep() { var s = S(); if (!s) return alert('Open the Planner first.'); if (!s.prof) return intro(); var go = 0; var f = function () { if (go++) return; aiStart() }; try { bal(f); setTimeout(f, 2500) } catch (e) { f() } }
  window.SST = { codes: function () { makeCodes(1) }, quick: quick, deep: deep, open: open, home: home, form: form, consent: consent, hasConsent: function () { var s = S(); return !!(s && s.cons && s.cons.img && !s.cons.img.off) }, DISC: DISC };
})();
