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
        '<span class="rsb"><button class="btn sm" data-rr="' + i + '">🎬 Teleprompter + Camera</button><button class="btn ghost sm" data-re="' + i + '">✏️ Edit</button></span></span>' +
        '<button class="x" data-rx="' + i + '" aria-label="Delete">✕</button></div>' };
    k.card('<div class="h2">🎬 Reels Studio</div><p class="sub">Keep your reel scripts here, read them on the teleprompter, and record straight from your phone with the words on screen.</p>' +
      '<div style="margin:10px 0 4px;font-weight:800">Reels this week: ' + wk + ' of ' + r.goal + '</div><div class="gmb gmbig"><i style="width:' + pc + '%"></i></div>' +
      '<div style="margin-top:10px">' + (r.list.length ? r.list.map(row).join('') : '<p class="sub">No scripts yet.</p>') + '</div>' +
      '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="rsn">+ New script</button><button class="btn ghost sm" id="rsg">🎯 Weekly goal: ' + r.goal + '</button></div>');
    var save = function () { k.save(); k.go('plan') };
    var all = function (a, f) { [].forEach.call(document.querySelectorAll('[' + a + ']'), function (b) { b.onclick = function () { f(+b.getAttribute(a)) } }) };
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

  // ---------- teleprompter on the front camera: follows your voice, records the take ----------
  var norm = function (w) { return String(w).toLowerCase().replace(/[^a-z0-9]/g, '') };
  function prompter(r, s, cam, save) {
    var set = r.set; if (!set.wps) set.wps = 2.6; if (!set.v2) { set.v2 = 1; if (set.size < 44) set.size = 44 } if (!set.mode) set.mode = (window.SpeechRecognition || window.webkitSpeechRecognition) ? 'words' : 'voice';
    var o = document.createElement('div'); o.className = 'tp tpc';
    var n = 0, toks = [];
    var html = (s.text || '').split('\n').map(function (l) {
      if (!l.trim()) return '<p class="gap"></p>';
      return '<p>' + l.trim().split(/\s+/).map(function (w) { toks.push(norm(w)); return '<span data-i="' + (n++) + '">' + esc(w) + '</span>' }).join(' ') + '</p>';
    }).join('');
    var MODES = { words: '🗣 Follows words', voice: '🎙 Moves when I talk', auto: '⏱ Fixed speed' };
    o.innerHTML = '<video class="tpv" playsinline muted autoplay></video><div class="tpcam">📷 Opening camera…</div>' +
      '<div class="tpw"><div class="tpt" style="font-size:' + set.size + 'px">' + html + '<p class="gap"></p><p class="end">— END —</p></div><div class="tpm"></div></div>' +
      '<div class="tpring" hidden></div><div class="tpfx" hidden><b>✨ Beauty</b><span><button data-fx="off">Off</button><button data-fx="natural">Natural</button><button data-fx="glow">Glow</button><button data-fx="studio">Studio</button><button data-fx="bright">Bright</button></span><label>Strength <input class="tpfxs" type="range" min="10" max="100" value="' + (set.fxs == null ? 70 : set.fxs) + '"></label></div><div class="tptip" hidden></div><div class="tpn" hidden></div><div class="tprec" hidden>● REC <span>0:00</span></div><div class="tpvu"><i></i></div>' +
      '<div class="tpb"><div class="tpz"><button data-z="0.5">.5×</button><button data-z="1" class="on">1×</button><button data-z="2">2×</button><span class="tpzv">1×</span><button data-z="flip" aria-label="Switch camera">🔄</button><button data-a="fx" aria-label="Beauty filter">✨</button><button data-a="ring" aria-label="Ring light">💡</button></div><button data-a="x" aria-label="Close">✕</button><button data-a="r" aria-label="Back to start">⏮</button><button data-a="go" aria-label="Practice">▶ Practice</button><button data-a="rec" class="big">● Record</button>' +
      '<button data-a="mode" class="wide">' + MODES[set.mode] + '</button><button data-a="s-" aria-label="Slower">🐢</button><span class="tps"></span><button data-a="s+" aria-label="Faster">🐇</button>' +
      '<button data-a="f-" aria-label="Smaller text">A−</button><button data-a="f+" aria-label="Bigger text">A+</button></div>';
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    var w = o.querySelector('.tpw'), t = o.querySelector('.tpt'), sp = t.querySelectorAll('span[data-i]'), v = o.querySelector('.tpv');
    var $b = function (a) { return o.querySelector('[data-a="' + a + '"]') };
    var y = 0, cur = 0, curF = 0, run = 0, last = 0, raf = 0, stream = null, rec = null, chunks = [], t0 = 0;
    var actx = null, an = null, buf = null, floor = 0.01, talking = 0, lastVoice = 0, sr = null, srOn = 0, lastSR = 0, shown = -1;
    var spd = function () { o.querySelector('.tps').textContent = set.mode === 'auto' ? set.speed : set.wps.toFixed(1) };
    spd();
    var lineY = function () { return w.clientHeight * 0.30 };
    var mark = function () {
      if (cur === shown) return; shown = cur;
      for (var i = 0; i < sp.length; i++) sp[i].className = i < cur - 1 ? 'rd' : (i === cur - 1 ? 'now' : '');
    };
    // --- microphone level: is he talking right now?
    var level = function () {
      if (!an) return 0; an.getFloatTimeDomainData(buf); var s2 = 0; for (var i = 0; i < buf.length; i++) s2 += buf[i] * buf[i];
      var rms = Math.sqrt(s2 / buf.length); floor = rms < floor ? floor * 0.9 + rms * 0.1 : floor * 0.999 + rms * 0.001;
      var on = rms > Math.max(floor * 2.2, 0.005); if (on) lastVoice = performance.now(); talking = performance.now() - lastVoice < 380;
      o.querySelector('.tpvu i').style.width = Math.min(100, rms * 900) + '%'; o.querySelector('.tpvu').className = 'tpvu' + (talking ? ' on' : '');
      return talking;
    };
    // --- speech recognition: jump to the words he is saying
    var heard = function (txt) {
      if (!run) return;
      var ws = txt.split(/\s+/).map(norm).filter(Boolean); if (!ws.length) return;
      for (var k = Math.min(4, ws.length); k >= 1; k--) {
        var tail = ws.slice(-k), best = -1;
        for (var j = Math.max(k - 1, cur - 4); j < Math.min(toks.length, cur + (k >= 2 ? 40 : 6)); j++) {
          var ok = true; for (var q = 0; q < k; q++) { var a = toks[j - k + 1 + q] || '', b = tail[q]; if (!(a === b || (a.length > 3 && b.length > 3 && a.slice(0, 4) === b.slice(0, 4)))) { ok = false; break } }
          if (ok) { best = j; break }
        }
        if (best >= 0 && (k >= 2 || best >= cur - 1)) { cur = Math.max(cur, best + 1); curF = cur; lastSR = performance.now(); return }
      }
    };
    var startSR = function () {
      var R = window.SpeechRecognition || window.webkitSpeechRecognition; if (set.mode !== 'words') return; if (!R) { tip('Word tracking is not available in this browser. Using “Moves when I talk”.'); return }
      try { sr = new R() } catch (e) { sr = null; return }
      sr.lang = 'en-US'; sr.continuous = true; sr.interimResults = true; sr.maxAlternatives = 1;
      sr.onresult = function (e) { var x = ''; for (var i = e.resultIndex; i < e.results.length; i++) x += ' ' + e.results[i][0].transcript; heard(x) };
      sr.onend = function () { if (srOn && run) try { sr.start() } catch (e) {} };
      sr.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { srOn = 0; set.mode = 'voice'; $b('mode').textContent = MODES.voice; spd(); tip('Word tracking is not allowed on this phone (turn on Dictation in Settings › General › Keyboard). Using “Moves when I talk” instead.') } };
      srOn = 1; try { sr.start() } catch (e) { srOn = 0 }
    };
    var stopSR = function () { srOn = 0; if (sr) try { sr.stop() } catch (e) {} sr = null };
    var loop = function (ts) {
      if (!run) return; var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      var tk = level();
      if (set.mode === 'auto') { y += set.speed * dt }
      else {
        // words mode: recognition sets the position; between results (or with no recognition) keep pace with his voice
        if (set.mode === 'voice' || (set.mode === 'words' && !srOn)) { if (tk) { curF += set.wps * dt; cur = Math.max(cur, Math.floor(curF)) } }
        if (curF < cur) curF = cur;
        cur = Math.min(cur, sp.length);
        var el = sp[Math.max(0, Math.min(cur - 1, sp.length - 1))], ty = el ? el.offsetTop - lineY() + el.offsetHeight / 2 : y;
        y += (ty - y) * Math.min(1, dt * 5);
      }
      if (y < 0) y = 0; t.style.transform = 'translateY(' + (-y) + 'px)'; mark();
      if (rec) o.querySelector('.tprec span').textContent = Math.floor((Date.now() - t0) / 60000) + ':' + pad(Math.floor((Date.now() - t0) / 1000) % 60);
      raf = requestAnimationFrame(loop);
    };
    var ears = 0;
    var listen = function () {
      if (!stream) return;
      try { if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; actx = new AC(); var src = actx.createMediaStreamSource(stream); an = actx.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(an.fftSize); src.connect(an) } if (actx.resume) actx.resume() } catch (e) { an = null }
      if (!ears) { ears = 1; startSR() }
    };
    var tip = function (m) { var e = o.querySelector('.tptip'); e.textContent = m; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(function () { e.hidden = true }, 6000) };
    var countdown = function (cb) { var k = 3, el = o.querySelector('.tpn'); el.hidden = false; el.textContent = k; var iv = setInterval(function () { k--; if (k <= 0) { clearInterval(iv); el.hidden = true; cb() } else el.textContent = k }, 800) };
    var play = function () { run = 1; last = 0; raf = requestAnimationFrame(loop); $b('go').textContent = '⏸ Pause' };
    var pause = function () { run = 0; cancelAnimationFrame(raf); stopSR(); ears = 0; $b('go').textContent = '▶ Practice' };
    var startRec = function () {
      if (!stream) { alert('The camera is not on yet. Allow camera and microphone, then try again.'); return }
      chunks = []; var types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'], mt = '';
      if (window.MediaRecorder) for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break }
      var rs = digital();
      try { rec = new MediaRecorder(rs, mt ? { mimeType: mt, videoBitsPerSecond: 8000000 } : undefined) } catch (e) { rec = null; alert('Recording is not supported in this browser. The teleprompter still works.'); return }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data) };
      rec.onstop = function () { dstop(); var type = (rec && rec.mimeType) || mt || 'video/mp4'; done(new Blob(chunks, { type: type }), type); rec = null };
      rec.start(1000); t0 = Date.now(); o.querySelector('.tprec').hidden = false; $b('rec').textContent = '■ Stop'; if (!run) play();
    };
    var stopRec = function () { pause(); o.querySelector('.tprec').hidden = true; $b('rec').textContent = '● Record'; if (rec && rec.state !== 'inactive') rec.stop() };
    var done = function (blob, type) {
      var ext = /mp4/.test(type) ? 'mp4' : 'webm', name = (s.title || 'reel').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '_' + dkey() + '_' + pad(new Date().getHours()) + pad(new Date().getMinutes()) + '.' + ext;
      var url = URL.createObjectURL(blob), d = document.createElement('div'); d.className = 'rso';
      d.innerHTML = '<section class="card" style="max-width:420px;width:100%;margin:0;text-align:center"><div class="h2">🎬 Take saved</div><video src="' + url + '" controls playsinline style="width:100%;max-height:52vh;border-radius:14px;background:#000"></video>' +
        '<p class="sub" style="margin:8px 0">' + Math.round(blob.size / 1048576 * 10) / 10 + ' MB · ' + ext.toUpperCase() + '</p><div class="grid2"><button class="btn ghost" data-c>Retake</button><button class="btn" data-sv>📲 Save to Photos</button></div><p class="sub tpsave" style="margin-top:8px">Tap <b>Save to Photos</b>, then choose <b>Save Video</b>.</p><button class="btn ghost sm full" data-k style="margin-top:8px">Done</button></section>';
      document.body.appendChild(d);
      var dk = dkey(); r.log[dk] = (r.log[dk] || 0) + 1; if (s.st === 'idea' || s.st === 'draft') s.st = 'rec'; s.at = dk;
      d.querySelector('[data-c]').onclick = function () { d.remove(); URL.revokeObjectURL(url); y = 0; cur = 0; curF = 0; shown = -1; t.style.transform = ''; mark() };
      d.querySelector('[data-sv]').onclick = function () {
        var ft = type.split(';')[0] || 'video/mp4', f = null, msg = d.querySelector('.tpsave');
        try { f = new File([blob], name, { type: ft }) } catch (e) {}
        var dl = function () { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          msg.innerHTML = '📁 Saved to <b>Files › Downloads</b>. To put it in Photos: open it there, tap <b>Share</b> › <b>Save Video</b>.' };
        if (f && navigator.share && (!navigator.canShare || navigator.canShare({ files: [f] }))) {
          msg.innerHTML = '👉 In the menu that opens, tap <b>Save Video</b> to put it in your Photos.';
          navigator.share({ files: [f] }).then(function () { msg.innerHTML = '✅ Done. If you tapped <b>Save Video</b>, it is in your Photos.' })
            .catch(function (e) { if (e && e.name === 'AbortError') msg.innerHTML = 'Closed. Tap <b>📲 Save to Photos</b> again and choose <b>Save Video</b>.'; else dl() });
        } else dl();
      };
      d.querySelector('[data-k]').onclick = function () { d.remove(); close() };
    };
    var close = function () { pause(); dstop(); piped = 0; cancelAnimationFrame(draf); if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop() } if (stream) stream.getTracks().forEach(function (x) { x.stop() }); if (actx) try { actx.close() } catch (e) {} o.remove(); document.body.style.overflow = ''; save() };
    o.querySelector('.tpb').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'go' || a === 'rec') listen();
      if (a === 'fx') { var pnl = o.querySelector('.tpfx'); pnl.hidden = !pnl.hidden; return }
      if (a === 'ring') { set.ring = set.ring ? 0 : 1; fxl(); return }
      if (a === 'x') close();
      else if (a === 'r') { y = 0; cur = 0; curF = 0; shown = -1; t.style.transform = ''; mark() }
      else if (a === 'go') { if (run) pause(); else countdown(play) }
      else if (a === 'rec') { if (rec) stopRec(); else countdown(startRec) }
      else if (a === 'mode') { var ks = Object.keys(MODES), nx = ks[(ks.indexOf(set.mode) + 1) % ks.length]; if (nx === 'words' && !(window.SpeechRecognition || window.webkitSpeechRecognition)) nx = 'auto'; set.mode = nx; b.textContent = MODES[nx]; spd(); if (run) { stopSR(); ears = 0; listen() } }
      else if (a === 's-' || a === 's+') { var up = a === 's+'; if (set.mode === 'auto') set.speed = Math.max(10, Math.min(160, set.speed + (up ? 5 : -5))); else set.wps = Math.max(1, Math.min(5, Math.round((set.wps + (up ? 0.2 : -0.2)) * 10) / 10)); spd() }
      else if (a === 'f-' || a === 'f+') { set.size = Math.max(20, Math.min(64, set.size + (a === 'f+' ? 3 : -3))); t.style.fontSize = set.size + 'px' }
    };
    w.onclick = function () { if (run) pause(); else { listen(); countdown(play) } };
    mark();
    // --- zoom: the camera's own zoom when the phone allows it, otherwise a digital zoom that is also recorded
    var zoom = 1, hw = null, facing = 'user', draf = 0, dstream = null;
    var zl = function () { o.querySelector('.tpzv').textContent = (Math.round(zoom * 10) / 10) + '×'; [].forEach.call(o.querySelectorAll('[data-z]'), function (b) { var z = +b.getAttribute('data-z'); b.className = z && Math.abs(z - zoom) < 0.05 ? 'on' : '' }) };
    // --- beauty filter: skin-only smoothing, brightness, warmth and glow, drawn with the phone's graphics chip
    var FX = { off: [0, 0, 0, 0], natural: [0.5, 0.02, 0.25, 0.06], glow: [0.75, 0.04, 0.55, 0.22], studio: [0.6, 0.03, 0, 0.1], bright: [0.55, 0.07, 0.3, 0.15] };
    if (!set.fx) set.fx = 'off'; if (set.fxs == null) set.fxs = 70;
    var gcv = document.createElement('canvas'); gcv.className = 'tpv tpg'; gcv.hidden = true; v.after(gcv);
    var gl = null, prog = null, tex = null, U = {};
    var glInit = function () {
      if (gl) return true;
      try { gl = gcv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true }) || gcv.getContext('experimental-webgl') } catch (e) { gl = null }
      if (!gl) return false;
      var vs = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
      var fs = 'precision mediump float;uniform sampler2D t;uniform vec2 px;uniform float zm,sm,br,wm,gw;varying vec2 uv;' +
        'float skin(vec3 c){float y=dot(c,vec3(.299,.587,.114));float cb=-.169*c.r-.331*c.g+.5*c.b;float cr=.5*c.r-.419*c.g-.081*c.b;' +
        'return smoothstep(.015,.05,cr)*(1.-smoothstep(.17,.24,cr))*smoothstep(-.22,-.13,cb)*(1.-smoothstep(.03,.09,cb))*smoothstep(.12,.22,y);}' +
        'void main(){vec2 u=(uv-.5)/zm+.5;vec3 c=texture2D(t,u).rgb;vec3 a=c;float w=1.;' +
        'for(int i=-3;i<=3;i++){for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j))*px*2.;vec3 s=texture2D(t,u+o).rgb;float d=distance(s,c);' +
        'float k=exp(-d*d*45.)*exp(-float(i*i+j*j)/9.);a+=s*k;w+=k;}}' +
        'vec3 b=a/w;float m=skin(c)*sm;vec3 r=mix(c,b,m);r+=br*(.6+.4*skin(c));r=mix(r,r*vec3(1.045,1.0,.95),wm);' +
        'r=mix(r,1.-(1.-r)*(1.-r*.35),gw);gl_FragColor=vec4(clamp(r,0.,1.),1.);}';
      var sh = function (ty, src) { var x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); return x };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false }
      gl.useProgram(prog);
      var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var lp = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE) });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      ['px', 'zm', 'sm', 'br', 'wm', 'gw'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k) });
      return true;
    };
    var piped = 0;
    var needPipe = function () { return set.fx !== 'off' || (!hw && zoom > 1.01) };
    var draw = function () {
      if (!piped) return;
      var vw = v.videoWidth, vh = v.videoHeight;
      if (vw && vh && v.readyState >= 2) {
        if (gcv.width !== vw || gcv.height !== vh) { gcv.width = vw; gcv.height = vh; gl.viewport(0, 0, vw, vh) }
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v) } catch (e) {}
        var f = FX[set.fx] || FX.off, k = set.fxs / 100;
        gl.uniform2f(U.px, 1 / vw, 1 / vh); gl.uniform1f(U.zm, hw ? 1 : zoom); gl.uniform1f(U.sm, f[0] * k); gl.uniform1f(U.br, f[1] * k); gl.uniform1f(U.wm, f[2] * k); gl.uniform1f(U.gw, f[3] * k);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      draf = requestAnimationFrame(draw);
    };
    var pipe = function () {
      var want = needPipe() && glInit();
      if (want && !piped) { piped = 1; gcv.hidden = false; v.style.opacity = 0; draw() }
      else if (!want && piped) { piped = 0; cancelAnimationFrame(draf); gcv.hidden = true; v.style.opacity = 1 }
      var m = facing === 'user' ? 'scaleX(-1)' : '';
      gcv.style.transform = m; v.style.transform = m + (!piped && !hw && zoom > 1.01 ? ' scale(' + zoom + ')' : '');
    };
    var applyZoom = function (z) {
      var tr = stream && stream.getVideoTracks()[0];
      if (hw) { zoom = Math.max(hw.min, Math.min(hw.max, z)); try { tr.applyConstraints({ advanced: [{ zoom: zoom }] }) } catch (e) {} }
      else { if (z < 1 && zoom <= 1) tip('This camera can\'t go wider than 1× here. Try 🔄 to switch to the back camera.'); zoom = Math.max(1, Math.min(5, z)) }
      set.zoom = zoom; zl(); pipe();
    };
    var digital = function () {
      if (!piped) return stream;
      dstream = gcv.captureStream ? gcv.captureStream(30) : null; if (!dstream) return stream;
      return new MediaStream(dstream.getVideoTracks().concat(stream.getAudioTracks()));
    };
    var dstop = function () { if (dstream) dstream.getTracks().forEach(function (x) { x.stop() }); dstream = null };
    // beauty + ring light panel
    var fxl = function () { [].forEach.call(o.querySelectorAll('[data-fx]'), function (b) { b.className = b.getAttribute('data-fx') === set.fx ? 'on' : '' }); o.querySelector('[data-a="fx"]').className = set.fx !== 'off' ? 'on' : ''; o.querySelector('.tpring').hidden = !set.ring; o.querySelector('[data-a="ring"]').className = set.ring ? 'on' : '' };
    o.querySelector('.tpfx').onclick = function (e) { var b = e.target.closest('[data-fx]'); if (!b) return; if (rec) return tip('Stop recording before changing the filter.'); set.fx = b.getAttribute('data-fx'); fxl(); pipe(); if (piped === 0 && set.fx !== 'off') tip('Beauty filter is not supported on this browser.') };
    o.querySelector('.tpfxs').oninput = function (e) { set.fxs = +e.target.value };
    o.querySelector('.tpz').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var z = b.getAttribute('data-z'); if (z == null) return;
      if (z === 'flip') { if (rec) return tip('Stop recording before switching camera.'); facing = facing === 'user' ? 'environment' : 'user'; openCam(); return }
      applyZoom(+z);
    };
    // pinch with two fingers anywhere on the camera to zoom in or out
    var pd = 0, pz = 1;
    var dist = function (e) { var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
    o.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { pd = dist(e); pz = zoom } }, { passive: true });
    o.addEventListener('touchmove', function (e) { if (e.touches.length === 2 && pd) { applyZoom(pz * dist(e) / pd); e.preventDefault() } }, { passive: false });
    o.addEventListener('touchend', function (e) { if (e.touches.length < 2) pd = 0 });

    // --- camera and microphone, on as soon as the screen opens
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { o.querySelector('.tpcam').textContent = '📷 This browser cannot open the camera. Open the planner in Safari or Chrome.'; return }
    v.muted = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    var AU = { echoCancellation: true, noiseSuppression: false, autoGainControl: true };
    var got = function (st) {
      if (stream) stream.getTracks().forEach(function (x) { x.stop() });
      stream = st; v.srcObject = st; var c = o.querySelector('.tpcam'); if (c) c.remove();
      if (actx) { try { actx.close() } catch (e) {} actx = null; an = null; if (run) listen() }
      var tr = st.getVideoTracks()[0], cp = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      hw = cp && cp.zoom && cp.zoom.max > cp.zoom.min ? { min: cp.zoom.min, max: Math.min(cp.zoom.max, 10) } : null;
      zoom = 1; applyZoom(set.zoom || 1); fxl(); pipe();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      setTimeout(function () { if (v.paused && !o.querySelector('.tpstart')) { var b = document.createElement('button'); b.className = 'tpstart'; b.textContent = '📷 Tap to start the camera'; b.onclick = function () { v.play(); b.remove() }; o.appendChild(b) } }, 1200);
    };
    var openCam = function () {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: AU }).then(got)
        .catch(function () { return navigator.mediaDevices.getUserMedia({ video: facing === 'user' ? true : { facingMode: facing }, audio: true }).then(got) })
        .catch(function () { var c = o.querySelector('.tpcam'); if (c) c.innerHTML = '📷 Camera or microphone is blocked.<br><small>iPhone: Settings › Safari › Camera and Microphone › Allow, then reopen the planner.</small>' });
    };
    openCam();
  }

  // ---------- styles ----------
  var css = '.rs .tx{min-width:0}.rsb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.rsb .btn{padding:7px 10px;font-size:13px}' +
    '.rso{position:fixed;inset:0;z-index:420;background:rgba(3,8,20,.8);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.tp{position:fixed;inset:0;z-index:410;background:#000;color:#fff;overflow:hidden;touch-action:none}' +
    '.tpv{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;transform:scaleX(-1)}' +
    '.tpw{position:absolute;left:0;right:0;top:0;height:100%;overflow:hidden;padding:0 7vw}' +
    '.tp:not(.tpc) .tpw{-webkit-mask-image:linear-gradient(transparent,#000 10%,#000 76%,transparent 88%);mask-image:linear-gradient(transparent,#000 10%,#000 76%,transparent 88%)}' +
    '.tpc .tpw{height:44%;background:linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.55) 80%,rgba(0,0,0,0));-webkit-mask-image:linear-gradient(#000 82%,transparent)}' +
    '.tpt{padding-top:30vh;font:800 44px/1.3 Montserrat,system-ui,sans-serif;text-align:center;will-change:transform}.tpc .tpt{padding-top:12vh}' +
    '.tpt p{margin:0 0 .25em}.tpt p.gap{height:.8em}.tpt p.end{color:#F3DC97;font-size:.6em;margin-top:1em}' +
    '.tpm{position:absolute;left:0;right:0;top:30vh;height:3px;background:rgba(243,220,151,.35);pointer-events:none}.tpc .tpm{top:12vh}' +
    '.tpn{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 30vw Montserrat,system-ui,sans-serif;color:#F3DC97;text-shadow:0 4px 30px #000;pointer-events:none}' +
    '.tptip{position:absolute;left:14px;right:14px;top:calc(44% + 20px);background:rgba(0,0,0,.75);color:#fff;font:700 14px Montserrat,system-ui,sans-serif;padding:10px 12px;border-radius:12px;text-align:center}.tpstart{position:absolute;left:50%;top:62%;transform:translateX(-50%);background:#F3DC97;color:#0B1F3A;border:0;border-radius:24px;padding:12px 20px;font:800 16px Montserrat,system-ui,sans-serif}' +
    '.tpz{flex-basis:100%;display:flex;justify-content:center;gap:6px;align-items:center}.tpb .tpz button{min-width:40px;height:34px;border-radius:17px;border:0;padding:0 10px;background:rgba(255,255,255,.14);color:#fff;font:800 13px Montserrat,system-ui,sans-serif}.tpb .tpz button.on{background:#F3DC97;color:#0B1F3A}.tpzv{color:#fff;font:700 12px Montserrat,system-ui,sans-serif;min-width:34px;text-align:center}' +
    '.tpring{position:absolute;inset:0;pointer-events:none;border:26px solid #fff6ea;box-shadow:inset 0 0 60px 30px rgba(255,246,234,.9);border-radius:28px}' +
    '.tpfx{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 190px);background:rgba(8,20,42,.92);border:1px solid rgba(243,220,151,.4);border-radius:18px;padding:10px 12px;color:#fff;font:700 13px Montserrat,system-ui,sans-serif;display:flex;flex-direction:column;gap:8px}.tpfx span{display:flex;flex-wrap:wrap;gap:6px}.tpfx button{height:34px;border-radius:17px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#fff;font:800 13px Montserrat,system-ui,sans-serif;padding:0 12px}.tpfx button.on{background:#F3DC97;color:#0B1F3A}.tpfx label{display:flex;gap:10px;align-items:center}.tpfx input{flex:1}.tpb .tpz button.on{background:#F3DC97;color:#0B1F3A}' +
    '.tprec{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:14px;background:#e11;color:#fff;font:800 14px Montserrat,system-ui,sans-serif;padding:6px 10px;border-radius:20px}' +
    '.tpb{position:absolute;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:12px 10px calc(env(safe-area-inset-bottom) + 12px);background:linear-gradient(transparent,rgba(0,0,0,.85) 30%)}' +
    '.tpb button{min-width:44px;height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font:800 15px Montserrat,system-ui,sans-serif;padding:0 12px;cursor:pointer}' +
    '.tpt span{transition:color .2s}.tpt span.rd{color:rgba(255,255,255,.4)}.tpt span.now{color:#F3DC97;text-shadow:0 0 18px rgba(243,220,151,.6)}' +
    '.tpcam{position:absolute;left:0;right:0;top:55%;text-align:center;font:700 16px Montserrat,system-ui,sans-serif;color:#fff;padding:0 20px}' +
    '.tpvu{position:absolute;left:14px;right:14px;top:calc(44% + 6px);height:5px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden}.tpvu i{display:block;height:100%;width:0;background:#888;transition:width .08s}.tpvu.on i{background:#3ce6d2}' +
    '.tpb button.wide{font-size:13px}' +
    '.tpb button.big{background:#F3DC97;color:#0B1F3A;min-width:110px}.tpc .tpb button.big{background:#e11;color:#fff}.tps{min-width:30px;text-align:center;font-weight:800}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.REELS = { render: render, init: init };
})();
