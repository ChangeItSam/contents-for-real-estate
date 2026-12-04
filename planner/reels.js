// Reels Studio: keep reel scripts with the goals, read them on a scrolling teleprompter,
// and record straight from the phone's front camera with the script on screen.
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function monday(d) { d = new Date(d || new Date()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d }
  function uid() { return Math.random().toString(36).slice(2, 9) }
  var ST = { idea: ['💡', 'Idea'], draft: ['✍️', 'Script ready'], rec: ['🎥', 'Recorded'], post: ['✅', 'Posted'] };
  var SEED = { id: 'palm2', title: 'Palm Springs Phase 2', st: 'rec', at: '2026-12-04', text:
    'Before you choose a villa…\nunderstand where Dubai is growing.\n\n977 homes sold out in Phase 1.\nSo where does Phase 2 sit?\n\nSo this is Palm Springs…\nNakheel\'s new community, right next to Palm Jebel Ali.\n\n3.8 million square metres…\n15 neighbourhoods…\nplanned for around 50,000 people.\n\nNow, a community this big…\nyour cluster decides everything.\nYour daily walk, your view, your neighbours…\nand, you know, your resale story later.\n\nSo let me show you exactly where Phase 2 sits.\n\nPhase 2 is six clusters.\nAliso Three… Aliso Four… Aliso Five… Aliso Six… and Aliso Seven.\nThese are the Aliso townhouses… three and four bedrooms.\n\nAnd this one… Rancho Three.\nThe four and five bedroom villas.\nAnd look where it sits… right on Canyon Park.\n\nCanyon Park is the heart of the whole community.\nStreams, ponds, waterfalls… even sandy beaches…\nrunning through every neighbourhood.\n\nOn one side, the Thousand Palms Country Club.\nFurther on, the Silver Spur Racquet Club.\nSo wherever you live here…\nI mean, the lifestyle is a short walk away.\n\nAnd location-wise?\nAbout 14 minutes to Palm Jebel Ali… 20 to Bluewaters… 23 to DWC, the new airport.\nThat\'s the corridor Dubai is growing into.\n\nSo here\'s how I see it.\nLook beyond today\'s best-known addresses.\n\nSo tell me…\npark-side villa… or townhouse closer to the clubs?\nDrop your pick below.\nSave this before you choose your plot…\nand send it to whoever you\'re buying with.' };

  function init(D) {
    var p = D.plan = D.plan || {}, r = p.reels = p.reels || {};
    if (!r.list) r.list = [SEED];
    if (!r.goal) r.goal = 7;
    if (!r.set) r.set = { speed: 40, size: 34, mirror: 0 };
    r.log = r.log || {};
    return r;
  }
  function weekCount(r) { var m = monday(), n = 0; Object.keys(r.log).forEach(function (d) { if (new Date(d + 'T12:00') >= m) n += r.log[d] }); return n }

  // ---------- the card at the bottom of Goals ----------
  function render(D, k) {
    var r = init(D), wk = weekCount(r), pc = Math.min(100, Math.round(wk / r.goal * 100));
    var row = function (s, i) {
      var t = ST[s.st] || ST.draft, words = (s.text || '').split(/\s+/).filter(Boolean).length, secs = Math.round(words / 2.6);
      return '<div class="li rs"><span class="tx"><b>' + t[0] + ' ' + esc(s.title || 'Untitled') + '</b><br><small class="sub">' + t[1] + ' · ' + words + ' words · ~' + (secs >= 60 ? Math.floor(secs / 60) + 'm ' : '') + (secs % 60) + 's</small>' +
        '<span class="rsb"><button class="btn sm" data-rp="' + i + '">📜 Teleprompter</button><button class="btn sm" data-rr="' + i + '">🎥 Record</button><button class="btn ghost sm" data-re="' + i + '">✏️ Edit</button></span></span>' +
        '<button class="x" data-rx="' + i + '" aria-label="Delete">✕</button></div>' };
    k.card('<div class="h2">🎬 Reels Studio</div><p class="sub">Keep your reel scripts here, read them on the teleprompter, and record straight from your phone with the words on screen.</p>' +
      '<div style="margin:10px 0 4px;font-weight:800">Reels this week: ' + wk + ' of ' + r.goal + '</div><div class="gmb gmbig"><i style="width:' + pc + '%"></i></div>' +
      '<div style="margin-top:10px">' + (r.list.length ? r.list.map(row).join('') : '<p class="sub">No scripts yet.</p>') + '</div>' +
      '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="rsn">+ New script</button><button class="btn ghost sm" id="rsg">🎯 Weekly goal: ' + r.goal + '</button></div>');
    var save = function () { k.save(); k.go('plan') };
    var all = function (a, f) { [].forEach.call(document.querySelectorAll('[' + a + ']'), function (b) { b.onclick = function () { f(+b.getAttribute(a)) } }) };
    all('data-rp', function (i) { prompter(r, r.list[i], false, save) });
    all('data-rr', function (i) { prompter(r, r.list[i], true, save) });
    all('data-re', function (i) { editor(r.list[i], function (s) { r.list[i] = s; save() }, function () { r.list.splice(i, 1); save() }) });
    all('data-rx', function (i) { if (confirmBox('Delete “' + (r.list[i].title || 'Untitled') + '”?')) { r.list.splice(i, 1); save() } });
    document.getElementById('rsn').onclick = function () { editor({ id: uid(), title: '', text: '', st: 'draft' }, function (s) { r.list.unshift(s); save() }) };
    document.getElementById('rsg').onclick = function () { window.ASK('Weekly reel goal', [{ l: 'Reels to record each week', v: r.goal, t: 'number' }], function (v) { r.goal = Math.max(1, Math.round(+v[0] || 7)); save() }) };
  }
  function confirmBox(m) { return window.confirm(m) }

  // ---------- editor ----------
  function editor(s, ok, del) {
    var o = document.createElement('div'); o.className = 'rso';
    o.innerHTML = '<section class="card" style="max-width:640px;width:100%;margin:0;max-height:92vh;overflow:auto"><div class="h2">' + (s.title ? '✏️ Edit script' : '✍️ New script') + '</div>' +
      '<label class="lbl">Title</label><input class="in" id="rse_t" value="' + esc(s.title) + '" placeholder="e.g. Palm Springs Phase 2">' +
      '<label class="lbl">Status</label><select class="sel" id="rse_s">' + Object.keys(ST).map(function (x) { return '<option value="' + x + '"' + (x === (s.st || 'draft') ? ' selected' : '') + '>' + ST[x][0] + ' ' + ST[x][1] + '</option>' }).join('') + '</select>' +
      '<label class="lbl">Script (one short line per breath, an empty line between parts)</label><textarea class="in" id="rse_x" rows="14" style="min-height:300px;font:500 16px/1.5 Montserrat,system-ui,sans-serif">' + esc(s.text) + '</textarea>' +
      '<div class="grid2" style="margin-top:14px"><button class="btn ghost" data-c>Cancel</button><button class="btn" data-o>Save</button></div>' + (del ? '<button class="btn ghost sm full" data-d style="margin-top:8px;color:#ff8a8a">Delete this script</button>' : '') + '</section>';
    document.body.appendChild(o);
    var close = function () { o.remove() };
    o.querySelector('[data-c]').onclick = close;
    o.querySelector('[data-o]').onclick = function () { s.title = document.getElementById('rse_t').value.trim() || 'Untitled'; s.text = document.getElementById('rse_x').value; s.st = document.getElementById('rse_s').value; close(); ok(s) };
    if (del) o.querySelector('[data-d]').onclick = function () { if (confirmBox('Delete this script?')) { close(); del() } };
    setTimeout(function () { (s.title ? document.getElementById('rse_x') : document.getElementById('rse_t')).focus() }, 50);
  }

  // ---------- teleprompter (+ camera recording) ----------
  function prompter(r, s, cam, save) {
    var set = r.set, o = document.createElement('div'); o.className = 'tp' + (cam ? ' tpc' : '');
    var lines = esc(s.text || '').split('\n').map(function (l) { return l.trim() ? '<p>' + l + '</p>' : '<p class="gap"></p>' }).join('');
    o.innerHTML = (cam ? '<video class="tpv" playsinline muted autoplay></video>' : '') +
      '<div class="tpw"><div class="tpt" style="font-size:' + set.size + 'px">' + lines + '<p class="gap"></p><p class="end">— END —</p></div><div class="tpm"></div></div>' +
      '<div class="tpn" hidden></div><div class="tprec" hidden>● REC <span>0:00</span></div>' +
      '<div class="tpb"><button data-a="x" aria-label="Close">✕</button><button data-a="r" aria-label="Restart">⏮</button><button data-a="p" class="big">' + (cam ? '● Record' : '▶ Start') + '</button>' +
      '<button data-a="s-" aria-label="Slower">🐢</button><span class="tps">' + set.speed + '</span><button data-a="s+" aria-label="Faster">🐇</button>' +
      '<button data-a="f-" aria-label="Smaller text">A−</button><button data-a="f+" aria-label="Bigger text">A+</button>' + (cam ? '' : '<button data-a="m" aria-label="Mirror">⇋</button>') + '</div>';
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    var w = o.querySelector('.tpw'), t = o.querySelector('.tpt'), y = 0, run = 0, last = 0, raf = 0, stream = null, rec = null, chunks = [], t0 = 0;
    var $b = function (a) { return o.querySelector('[data-a="' + a + '"]') };
    var apply = function () { t.style.transform = 'translateY(' + (-y) + 'px)' + (set.mirror && !cam ? ' scaleX(-1)' : ''); };
    var store = function () { r.set = set; try { if (window.PLSAVE) PLSAVE() } catch (e) {} };
    var loop = function (ts) {
      if (!run) return; var dt = last ? (ts - last) / 1000 : 0; last = ts; y += set.speed * dt;
      var max = t.scrollHeight - w.clientHeight * 0.35; if (y >= max) { y = max; if (!cam) pause() }
      apply(); if (rec) o.querySelector('.tprec span').textContent = Math.floor((Date.now() - t0) / 60000) + ':' + pad(Math.floor((Date.now() - t0) / 1000) % 60);
      raf = requestAnimationFrame(loop);
    };
    var countdown = function (cb) { var n = 3, el = o.querySelector('.tpn'); el.hidden = false; el.textContent = n; var iv = setInterval(function () { n--; if (n <= 0) { clearInterval(iv); el.hidden = true; cb() } else el.textContent = n }, 800) };
    var play = function () { run = 1; last = 0; raf = requestAnimationFrame(loop); $b('p').textContent = cam ? '■ Stop' : '⏸ Pause' };
    var pause = function () { run = 0; cancelAnimationFrame(raf); $b('p').textContent = cam ? '● Record' : '▶ Start' };
    var startRec = function () {
      chunks = []; var types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'], mt = '';
      if (window.MediaRecorder) for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break }
      try { rec = new MediaRecorder(stream, mt ? { mimeType: mt, videoBitsPerSecond: 8000000 } : undefined) } catch (e) { rec = null; alert('Recording is not supported in this browser. You can still use the teleprompter.'); return }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data) };
      rec.onstop = function () { var type = (rec && rec.mimeType) || mt || 'video/mp4'; done(new Blob(chunks, { type: type }), type); rec = null };
      rec.start(1000); t0 = Date.now(); o.querySelector('.tprec').hidden = false; play();
    };
    var stopRec = function () { pause(); o.querySelector('.tprec').hidden = true; if (rec && rec.state !== 'inactive') rec.stop() };
    var done = function (blob, type) {
      var ext = /mp4/.test(type) ? 'mp4' : 'webm', name = (s.title || 'reel').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '_' + dkey() + '_' + pad(new Date().getHours()) + pad(new Date().getMinutes()) + '.' + ext;
      var url = URL.createObjectURL(blob), d = document.createElement('div'); d.className = 'rso';
      d.innerHTML = '<section class="card" style="max-width:420px;width:100%;margin:0;text-align:center"><div class="h2">🎬 Take saved</div><video src="' + url + '" controls playsinline style="width:100%;max-height:52vh;border-radius:14px;background:#000"></video>' +
        '<p class="sub" style="margin:8px 0">' + Math.round(blob.size / 1048576 * 10) / 10 + ' MB · ' + ext.toUpperCase() + '</p><div class="grid2"><button class="btn ghost" data-c>Retake</button><button class="btn" data-sv>💾 Save video</button></div><button class="btn ghost sm full" data-k style="margin-top:8px">Done</button></section>';
      document.body.appendChild(d);
      var dk = dkey(); r.log[dk] = (r.log[dk] || 0) + 1; if (s.st === 'idea' || s.st === 'draft') s.st = 'rec'; s.at = dk;
      d.querySelector('[data-c]').onclick = function () { d.remove(); URL.revokeObjectURL(url); y = 0; apply() };
      d.querySelector('[data-sv]').onclick = function () {
        var f = null; try { f = new File([blob], name, { type: type }) } catch (e) {}
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: s.title }).catch(function () {});
        else { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove() }
      };
      d.querySelector('[data-k]').onclick = function () { d.remove(); close() };
    };
    var close = function () { pause(); if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop() } if (stream) stream.getTracks().forEach(function (x) { x.stop() }); o.remove(); document.body.style.overflow = ''; save() };
    o.querySelector('.tpb').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'x') close();
      else if (a === 'r') { y = 0; apply() }
      else if (a === 'p') { if (cam) { if (rec) stopRec(); else if (stream) countdown(startRec) } else { if (run) pause(); else countdown(play) } }
      else if (a === 's-' || a === 's+') { set.speed = Math.max(10, Math.min(160, set.speed + (a === 's+' ? 5 : -5))); o.querySelector('.tps').textContent = set.speed; store() }
      else if (a === 'f-' || a === 'f+') { set.size = Math.max(20, Math.min(64, set.size + (a === 'f+' ? 3 : -3))); t.style.fontSize = set.size + 'px'; store() }
      else if (a === 'm') { set.mirror = set.mirror ? 0 : 1; apply(); store() }
    };
    w.onclick = function () { if (!cam) { if (run) pause(); else play() } };
    if (cam) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { alert('This browser cannot open the camera. Opening the teleprompter only.'); return }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1920 }, frameRate: { ideal: 30 } }, audio: { echoCancellation: true, noiseSuppression: true } })
        .then(function (st) { stream = st; var v = o.querySelector('.tpv'); v.srcObject = st; v.play().catch(function () {}) })
        .catch(function () { alert('Camera or microphone permission was not given. Allow it in your browser settings to record.') });
    }
    apply();
  }

  // ---------- styles ----------
  var css = '.rs .tx{min-width:0}.rsb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.rsb .btn{padding:7px 10px;font-size:13px}' +
    '.rso{position:fixed;inset:0;z-index:420;background:rgba(3,8,20,.8);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.tp{position:fixed;inset:0;z-index:410;background:#000;color:#fff;overflow:hidden;touch-action:none}' +
    '.tpv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}' +
    '.tpw{position:absolute;left:0;right:0;top:0;height:100%;overflow:hidden;padding:0 7vw}' +
    '.tp:not(.tpc) .tpw{-webkit-mask-image:linear-gradient(transparent,#000 10%,#000 76%,transparent 88%);mask-image:linear-gradient(transparent,#000 10%,#000 76%,transparent 88%)}' +
    '.tpc .tpw{height:44%;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.55) 80%,rgba(0,0,0,0));-webkit-mask-image:linear-gradient(#000 82%,transparent)}' +
    '.tpt{padding-top:30vh;font:700 34px/1.35 Montserrat,system-ui,sans-serif;text-align:center;will-change:transform}.tpc .tpt{padding-top:12vh}' +
    '.tpt p{margin:0 0 .25em}.tpt p.gap{height:.8em}.tpt p.end{color:#F3DC97;font-size:.6em;margin-top:1em}' +
    '.tpm{position:absolute;left:0;right:0;top:30vh;height:3px;background:rgba(243,220,151,.35);pointer-events:none}.tpc .tpm{top:12vh}' +
    '.tpn{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 30vw Montserrat,system-ui,sans-serif;color:#F3DC97;text-shadow:0 4px 30px #000;pointer-events:none}' +
    '.tprec{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:14px;background:#e11;color:#fff;font:800 14px Montserrat,system-ui,sans-serif;padding:6px 10px;border-radius:20px}' +
    '.tpb{position:absolute;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:12px 10px calc(env(safe-area-inset-bottom) + 12px);background:linear-gradient(transparent,rgba(0,0,0,.85) 30%)}' +
    '.tpb button{min-width:44px;height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font:800 15px Montserrat,system-ui,sans-serif;padding:0 12px;cursor:pointer}' +
    '.tpb button.big{background:#F3DC97;color:#0B1F3A;min-width:120px}.tpc .tpb button.big{background:#e11;color:#fff}.tps{min-width:30px;text-align:center;font-weight:800}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.REELS = { render: render, init: init };
})();
