/* 📄 Scan an EOI document instead of typing (Sam, 26 Dec 2026)
   PDF (typed or filled form) or a photo of the paper. It is read on this device only, nothing is uploaded.
   Picks the deal fields: client, joint buyer, nationality, mobile, email, developer, project, unit, beds,
   EOI date, EOI deposit, starting price, likely unit price, refundable. Passport and bank details are never kept. */
(function () {
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', PDFW = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', TES = 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js';
  function js(src, ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s) }
  // labels on EOI / expression-of-interest / reservation forms (several developers word them differently)
  var LB = [
    ['off', /(offer|eoi|reservation|booking)\s*date|date\s*of\s*(offer|eoi)|^\s*date\b/i],
    ['dev', /developer(\s*\/\s*seller)?|\bseller\b|\bvendor\b/i],
    ['unit', /unit\s*(no\.?|number|#)/i],
    ['beds', /no\.?\s*of\s*(beds|bedrooms)|bedrooms?\b|unit\s*type/i],
    ['proj', /project(\s*name)?|\bbuilding\b|development\s*name/i],
    ['dep', /(eoi\s*)?deposit(\s*amount)?|eoi\s*amount|amount\s*paid|booking\s*amount/i],
    ['pr', /price\s*range|(unit|selling|purchase|starting)\s*price|\bprice\b/i],
    ['jb', /(joint|co-?|secondary)\s*(buyer|purchaser|applicant)('?s)?\s*name|joint\s*buyer/i],
    ['cn', /(primary\s*)?(buyer|purchaser|applicant|client|customer)('?s)?\s*name|full\s*name/i],
    ['nat', /nationality/i],
    ['ph', /m+o+b+i+l+e+\s*n+o+|mobile|phone|contact\s*no/i],
    ['em', /e-?mail(\s*address)?/i],
    ['pp', /passport|emirates\s*id|trade\s*licen[cs]e|iban|account\s*no|swift/i],   // read so they stop the next value, never kept
    ['stop', /agency\s*details|assisted\s*by|agent\s*name|signatures?/i]
  ];
  function lines(items) {   // [{s, x, y, p}] → one text line per row (labels and their filled-in values sit on the same row)
    var L = []; items.sort(function (a, b) { return a.p - b.p || a.y - b.y || a.x - b.x }).forEach(function (it) { var s = String(it.s || '').replace(/\s+/g, ' '); if (!s.trim()) return; var l = L.filter(function (r) { return r.p === it.p && Math.abs(r.y - it.y) <= 5 })[0]; if (!l) { l = { p: it.p, y: it.y, w: [] }; L.push(l) } l.w.push(it) });
    return L.map(function (l) { return l.w.sort(function (a, b) { return a.x - b.x }).map(function (w) { return w.s }).join('  ').replace(/\s{3,}/g, '  ').trim() }) }
  function num(s) { var m = String(s || '').replace(/[,\s](?=\d{3}\b)/g, '').match(/\d+(?:\.\d+)?/g); return (m || []).map(Number).filter(function (n) { return n >= 1000 }) }
  function parse(LN) {
    var f = {}, txt = LN.join('\n'), agency = false;
    LN.forEach(function (ln) {
      if (/agency\s*details|to be filled (out )?by agent/i.test(ln)) agency = true;
      var hits = []; LB.forEach(function (lb) { var re = new RegExp(lb[1].source, 'ig'), m; while ((m = re.exec(ln))) { hits.push({ k: lb[0], a: m.index, b: m.index + m[0].length }); if (!m[0].length) re.lastIndex++ } });
      hits.sort(function (a, b) { return a.a - b.a || (b.b - b.a) - (a.b - a.a) }); var H = []; hits.forEach(function (h) { if (!H.length || h.a >= H[H.length - 1].b) H.push(h) });
      H.forEach(function (h, i) { var v = ln.slice(h.b, i + 1 < H.length ? H[i + 1].a : ln.length).replace(/^[\s:.\-–]+|[\s:]+$/g, '').replace(/^\(?dd-mm-yyyy\)?:?\s*/i, '').replace(/^(from:?\s*)?(aed|dhs?)\b:?\s*/i, '').trim(); if (!v || h.k === 'pp' || h.k === 'stop') return;
        if (agency && /^(ph|em|cn)$/.test(h.k)) return;   // the agent's own number and email are not the client's
        if (h.k === 'pr') { var ns = num(ln.slice(h.b)); if (ns.length) { f.sp = f.sp || Math.min.apply(null, ns); f.pr = f.pr || Math.max.apply(null, ns) } return }
        if (h.k === 'dep') { var nd = num(v); if (nd.length && !f.dep) f.dep = nd[0]; return }
        if (h.k === 'em') { var em = (v.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [])[0]; if (em && !f.em) f.em = em; return }
        if (h.k === 'ph') { var ph = (v.replace(/[^\d+]/g, ' ').match(/\+?\d[\d ]{7,}/) || [])[0]; if (ph && !f.ph) f.ph = ph.replace(/\s/g, ''); return }
        if (h.k === 'off') { var dm = v.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/); if (dm && !f.off) { var y = +dm[3] < 100 ? 2000 + +dm[3] : +dm[3]; f.off = y + '-' + String(dm[2]).padStart(2, '0') + '-' + String(dm[1]).padStart(2, '0') } return }
        if (h.k === 'beds') { var bm = v.match(/studio|\d+\s*(br|bed|b\/r|bedroom)?/i); if (bm && !f.beds) f.beds = /studio/i.test(bm[0]) ? 'Studio' : parseInt(bm[0], 10) + 'BR'; return }
        if (h.k === 'unit' && !/^no\.?\s*of/i.test(v)) { if (!f.unit && v.length < 20) f.unit = v.split('  ')[0]; return }
        if (/^\d+$/.test(v) && h.k !== 'unit') return; if (/^(yes|no|for individuals)/i.test(v)) return;
        var one = v.split('  ')[0].trim(); if (!f[h.k] && one.length > 1 && one.length < 80) f[h.k] = one });
    });
    // a second "From / To AED …" on its own row is the top of the price range
    LN.forEach(function (ln) { if (/^\s*(from|to)\s*:?\s*(aed|dhs?)?\s*[\d,]{4,}/i.test(ln)) { var ns = num(ln); if (ns.length) { f.pr = Math.max(f.pr || 0, ns[0]); f.sp = f.sp ? Math.min(f.sp, ns[0]) : ns[0] } } });
    if (!f.off) { var d0 = txt.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2})\b/); if (d0) f.off = d0[3] + '-' + String(d0[2]).padStart(2, '0') + '-' + String(d0[1]).padStart(2, '0') }
    if (!f.em) { var e0 = txt.match(/[\w.+-]+@[\w-]+\.[\w.]+/g); if (e0) f.em = e0.filter(function (e) { return !/bricksfield|agency|broker/i.test(e) })[0] }
    if (/non[\s-]*refundable/i.test(txt)) f.rf = 'No'; else if (/refund(ed|able)/i.test(txt)) f.rf = 'Yes';
    if (f.dev) f.dev = f.dev.replace(/\s+(llc|l\.l\.c\.?|fze|pjsc|ltd\.?|limited)\.?$/i, '').trim();
    if (f.proj && f.dev && f.proj.toLowerCase().indexOf(f.dev.toLowerCase().split(' ')[0]) < 0) {}
    return f;
  }
  function pdf(file, cb) {
    var go = function () { try { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFW } catch (e) {} file.arrayBuffer().then(function (buf) { return pdfjsLib.getDocument({ data: buf }).promise }).then(function (doc) { var n = Math.min(doc.numPages, 4), items = [], i = 0;
        var next = function () { if (++i > n) { var LN = lines(items), f0 = parse(LN); if (f0.proj || f0.dev) return cb(f0);
            // the form's printed labels aren't readable text (common with filled PDFs): read page 1 as a picture
            doc.getPage(1).then(function (pg) { var vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { var go2 = function () { Tesseract.recognize(c, 'eng').then(function (r) { var D2 = (r && r.data) || {}, L2 = (D2.lines || []).map(function (l) { return String(l.text).replace(/\s{2,}/g, '  ') }); if (!L2.length && D2.text) L2 = String(D2.text).split('\n'); var f1 = parse(L2.concat(LN)); Object.keys(f0).forEach(function (k2) { if (f1[k2] == null) f1[k2] = f0[k2] }); cb(f1) }).catch(function () { cb(f0) }) }; if (window.Tesseract) go2(); else js(TES, go2, function () { cb(f0) }) }) }).catch(function () { cb(f0) }); return } doc.getPage(i).then(function (pg) { return pg.getTextContent() }).then(function (tc) { tc.items.forEach(function (it) { items.push({ s: it.str, x: it.transform[4], y: -it.transform[5], p: i }) }); next() }).catch(function () { next() }) }; next() }).catch(function () { cb(null, 'read') }) };
    if (window.pdfjsLib) go(); else js(PDFJS, go, function () { cb(null, 'load') }) }
  function img(file, cb) {
    var go = function () { Tesseract.recognize(file, 'eng').then(function (r) { var D = (r && r.data) || {}, LN = (D.lines || []).map(function (l) { return l.text }); if (!LN.length && D.text) LN = String(D.text).split('\n'); cb(parse(LN.map(function (s) { return String(s).replace(/\s{2,}/g, '  ') }))) }).catch(function () { cb(null, 'read') }) };
    if (window.Tesseract) go(); else js(TES, go, function () { cb(null, 'load') }) }
  function read(file, cb) { if (!file) return cb(null, 'none'); if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name || '')) pdf(file, function (f, err) { cb(f, err) }); else img(file, cb) }
  function pick(cb) { var i = document.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,image/*'; i.style.display = 'none'; document.body.appendChild(i); i.onchange = function () { var f = i.files && i.files[0]; i.remove(); if (f) cb(f) }; i.click() }
  window.EOISCAN = { read: read, pick: pick, parse: parse, lines: lines };
})();
