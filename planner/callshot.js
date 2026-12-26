/* 📸 Count today's calls from a screenshot of the phone's call log (Sam, 26 Dec 2026)
   Phones don't let a web app read the call history, so the person uploads screenshots of
   Recents (iPhone), the Phone app's call history (Android) or WhatsApp → Calls.
   The pictures are read ON THE PHONE (tesseract.js) and never uploaded or saved.
   Only short fingerprints of the calls already added (name+time, hashed) are kept for today,
   so the same call is not counted twice when a screenshot is added again. */
(function () {
  var TES = 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function td() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) }
  function load(cb) { if (window.Tesseract) return cb(); var sc = document.createElement('script'); sc.src = TES; sc.onload = function () { cb() }; sc.onerror = function () { cb(1) }; document.head.appendChild(sc) }

  var OLD = /\b(yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun|earlier|older|last week)\b|\b\d{1,2}[\/.-]\d{1,2}([\/.-]\d{2,4})?\b|\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}\b/i;
  var TIME = /\b([01]?\d|2[0-3])[:.]([0-5]\d)\s*([ap]\.?\s?m\.?)?(?![\d])/i;
  var LABEL = /^(mobile|home|work|iphone|main|other|whatsapp|facetime|audio|video|voice|call|calls|outgoing|incoming|missed|received|dialled|dialed|cancelled|declined|no answer|unknown|today|phone|sim ?\d?|via|and|\d+\s*(min|mins|sec|secs|s|m)\b)$/i;

  // turn the OCR lines of one screenshot into today's call rows
  function parse(lines, h, now) {
    var out = [], prev = '', stop = false;
    lines.forEach(function (L, idx) {
      if (stop) return;
      var t = String(L.text || '').replace(/[|«»©®™•·]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!t) return;
      var top = L.bbox ? L.bbox.y0 : idx * 30;
      var tm = t.match(TIME), old = OLD.test(t) && !/^today\b/i.test(t);
      if (old && !tm) { if (/^(yesterday|earlier|older|last week)\b/i.test(t) || out.length) stop = true; else { prev = ''; } return }
      if (old && tm) { stop = true; return }   // a row dated another day: everything below is older
      if (!tm) { if (!/^(recents?|all|missed|calls?|edit|keypad|contacts|favourites|favorites|voicemail|today|search|phone|history)$/i.test(t)) prev = t; return }
      if (h && top < h * 0.07) return;          // the clock in the status bar
      var hh = +tm[1], mm = +tm[2], ap = (tm[3] || '').toLowerCase().replace(/[^apm]/g, '');
      if (ap === 'pm' && hh < 12) hh += 12; if (ap === 'am' && hh === 12) hh = 0;
      if (now && hh * 60 + mm > now.getHours() * 60 + now.getMinutes() + 5) return;   // can't be today yet
      var rest = t.replace(tm[0], ' ').replace(/[^\p{L}\p{N}()+ '.-]/gu, ' ').replace(/\s+/g, ' ').trim();
      var words = rest.split(' ').filter(function (w) { return w && !LABEL.test(w.replace(/[().]/g, '')) });
      var name = words.join(' ').trim();
      if (name.length < 2) name = prev; if (!name) name = 'Unknown';
      var n = 1, mx = (name + ' ' + rest).match(/\((\d{1,2})\)/); if (mx) { n = Math.max(1, Math.min(20, +mx[1])); name = name.replace(/\(\d{1,2}\)/, '').trim() }
      var all = (prev + ' ' + t).toLowerCase(), dir = /↙/.test(all) ? 'in' : /↗/.test(all) ? 'out' : /missed|no answer|cancel|declin/.test(all) ? 'missed' : /incoming|received/.test(all) ? 'in' : /outgoing|dialled|dialed/.test(all) ? 'out' : '';
      if (L.red) dir = 'missed';
      var tt = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
      out.push({ name: name.slice(0, 40), time: tt, n: n, dir: dir });
      prev = '';
    });
    return out;
  }
  // red text (iPhone shows missed calls in red): sample the line's pixels
  function redLines(img, lines) {
    try { var c = document.createElement('canvas'), W = img.naturalWidth, H = img.naturalHeight; c.width = W; c.height = H; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
      lines.forEach(function (L) { var b = L.bbox; if (!b) return; var w = Math.max(1, b.x1 - b.x0), h = Math.max(1, b.y1 - b.y0); var d = x.getImageData(b.x0, b.y0, w, h).data, red = 0, ink = 0;
        var R0 = d[0], G0 = d[1], B0 = d[2];   /* the row's background colour (light or dark mode) */
        for (var i = 0; i < d.length; i += 8) { var r = d[i], g = d[i + 1], bl = d[i + 2]; if (Math.abs(r - R0) + Math.abs(g - G0) + Math.abs(bl - B0) > 120) { ink++; if (r > 150 && g < 120 && bl < 120 && r - g > 70) red++ } }
        L.red = ink > 20 && red / ink > 0.35 }) } catch (e) {}
  }
  function readOne(f, cb) {
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      Tesseract.recognize(f, 'eng').then(function (r) { var D = (r && r.data) || {}, lines = (D.lines || []).map(function (l) { return { text: l.text, bbox: l.bbox } });
        if (!lines.length && D.text) lines = String(D.text).split('\n').map(function (t) { return { text: t } });
        redLines(img, lines); URL.revokeObjectURL(url); cb(parse(lines, img.naturalHeight, new Date())) }).catch(function () { URL.revokeObjectURL(url); cb([]) }) };
    img.onerror = function () { URL.revokeObjectURL(url); cb([]) }; img.src = url;
  }

  /* open(D, parts, cb): parts = [[key, icon, label], …] of the Calls split; cb({key: count}) */
  function open(D, parts, cb) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.style.display = 'none'; document.body.appendChild(inp);
    inp.onchange = function () { var fs = [].slice.call(inp.files || []); inp.remove(); if (!fs.length) return; run(D, fs, parts, cb) };
    inp.click();
  }
  function run(D, fs, parts, cb) {
    var o = document.createElement('div'); o.id = 'cshot'; o.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(3,8,20,.82);display:flex;align-items:center;justify-content:center;padding:12px';
    o.innerHTML = '<div class="card" style="max-width:520px;width:100%;margin:0;text-align:center"><div class="h2">📸 Reading your call log…</div><p class="sub" id="csm">Getting the reader ready…</p></div>';
    document.body.appendChild(o);
    var msg = function (t) { var m = o.querySelector('#csm'); if (m) m.textContent = t };
    load(function (err) {
      if (err) { msg('Could not load the screenshot reader. Check your internet and try again.'); setTimeout(function () { o.remove() }, 3500); return }
      var rows = [], i = 0, next = function () {
        if (i >= fs.length) return review(D, o, rows, parts, cb);
        msg('Reading screenshot ' + (i + 1) + ' of ' + fs.length + '…'); readOne(fs[i++], function (r) { rows = rows.concat(r); next() }) };
      next();
    });
  }
  function review(D, o, rows, parts, cb) {
    var P = D.plan = D.plan || {}, day = td(), seen = (P.cshot && P.cshot.d === day) ? P.cshot.k : [], uniq = {}, list = [];
    rows.forEach(function (r) { var k = hash(r.name.toLowerCase().replace(/\s+/g, '') + '|' + r.time); if (uniq[k]) return; uniq[k] = 1; r.k = k; r.done = seen.indexOf(k) >= 0; r.on = !r.done && r.dir !== 'missed' && r.dir !== 'in'; r.b = parts[0][0]; list.push(r) });
    list.sort(function (a, b) { return a.time < b.time ? 1 : -1 });
    var draw = function () {
      var tot = list.reduce(function (t, r) { return t + (r.on ? r.n : 0) }, 0);
      var opt = function (sel) { return parts.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === sel ? ' selected' : '') + '>' + p[1] + ' ' + esc(String(p[2]).split(' ')[0]) + '</option>' }).join('') };
      o.innerHTML = '<div class="card" style="max-width:560px;width:100%;max-height:calc(100dvh - 24px);overflow:auto;margin:0"><div class="h2">📞 Today\'s calls from your screenshot</div>' +
        (list.length ? '<p class="sub">I found ' + list.length + ' call' + (list.length === 1 ? '' : 's') + ' from today. Untick incoming or missed calls if you only count the calls you made, and pick the type of lead for each.</p>' +
          '<div class="row" style="gap:8px;align-items:center;margin:6px 0"><span class="sub" style="margin:0">All calls are:</span><select class="in" id="csall" style="margin:0;width:auto;flex:1">' + opt('') + '</select></div>' +
          list.map(function (r, i) { return '<div style="display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid rgba(128,128,128,.2);' + (r.done ? 'opacity:.5' : '') + '"><input type="checkbox" data-cso="' + i + '"' + (r.on ? ' checked' : '') + (r.done ? ' disabled' : '') + ' style="width:20px;height:20px"><div style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.name) + (r.n > 1 ? ' (' + r.n + ')' : '') + '</b><small class="sub">' + r.time + (r.dir === 'missed' ? ' · ❌ missed' : r.dir === 'in' ? ' · ↙️ incoming' : r.dir === 'out' ? ' · ↗️ outgoing' : '') + (r.done ? ' · already added' : '') + '</small></div>' +
            (r.done ? '<span></span>' : '<select class="in" data-csb="' + i + '" style="margin:0;width:auto;max-width:130px;font-size:14px;padding:6px 8px">' + opt(r.b) + '</select>') + '</div>' }).join('') +
          '<p class="sub" style="text-align:center;font-weight:800;margin-top:10px">' + tot + ' call' + (tot === 1 ? '' : 's') + ' to add</p><button class="btn full" id="csok"' + (tot ? '' : ' disabled') + '>✅ Put them in my calls</button>'
          : '<p class="sub">I couldn\'t find any calls from today in that picture. Take the screenshot on the Recents (iPhone) or call history (Android) screen, with today\'s calls showing, and try again.</p>') +
        '<button class="btn ghost full sm" id="csno" style="margin-top:6px">' + (list.length ? 'Cancel' : 'Close') + '</button><p class="sub" style="font-size:11.5px;margin-top:8px">The screenshot is read on your device. It is not uploaded, and no names or numbers are saved. Check the list: a blurry picture can be misread.</p></div>';
      [].forEach.call(o.querySelectorAll('[data-cso]'), function (e) { e.onchange = function () { list[+e.getAttribute('data-cso')].on = e.checked; draw() } });
      [].forEach.call(o.querySelectorAll('[data-csb]'), function (e) { e.onchange = function () { list[+e.getAttribute('data-csb')].b = e.value } });
      var all = o.querySelector('#csall'); if (all) { all.selectedIndex = -1; all.onchange = function () { list.forEach(function (r) { if (!r.done) r.b = all.value }); draw() } }
      o.querySelector('#csno').onclick = function () { o.remove() };
      var ok = o.querySelector('#csok'); if (ok) ok.onclick = function () { var c = {}, ks = seen.slice(); list.forEach(function (r) { if (r.on && !r.done) { c[r.b] = (c[r.b] || 0) + r.n; ks.push(r.k) } });
        o.remove(); cb(c, function () { P.cshot = { d: day, k: ks.slice(-400) } }) };
    };
    draw();
  }
  window.CALLSHOT = { open: open, parse: parse, review: review };
})();
