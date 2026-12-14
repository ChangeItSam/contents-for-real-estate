/* CVREAD — read an updated CV on the phone itself (PDF, Word .docx or .txt) and pick out what a career goal needs:
   highest qualification, subject, years of experience and current title (Sam, 14 Dec 2026).
   The file never leaves the device: only the few facts the person confirms are saved with the goal. */
(function () {
  // a small inflate (RFC 1951), so trailing bytes and odd streams never break reading
  function inflateRaw(src) {
    var out = [], pos = 0, bit = 0, bits = 0;
    function getbit() { if (!bits) { if (pos >= src.length) throw 0; bit = src[pos++]; bits = 8 } var b = bit & 1; bit >>= 1; bits--; return b }
    function getn(n) { var v = 0; for (var i = 0; i < n; i++) v |= getbit() << i; return v }
    function build(lens) { var cnt = new Uint16Array(16), off = new Uint16Array(16), sym = new Uint16Array(lens.length); for (var i = 0; i < lens.length; i++) cnt[lens[i]]++; cnt[0] = 0; for (i = 1; i < 16; i++) off[i] = off[i - 1] + cnt[i - 1]; for (i = 0; i < lens.length; i++) if (lens[i]) sym[off[lens[i]]++] = i; return { c: cnt, s: sym } }
    function dec(t) { var code = 0, first = 0, idx = 0; for (var l = 1; l < 16; l++) { code |= getbit(); var c = t.c[l]; if (code - c < first) return t.s[idx + code - first]; idx += c; first += c; first <<= 1; code <<= 1 } throw 0 }
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0],
      DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    var fl = new Uint8Array(288), fd = new Uint8Array(30), i; for (i = 0; i < 144; i++) fl[i] = 8; for (; i < 256; i++) fl[i] = 9; for (; i < 280; i++) fl[i] = 7; for (; i < 288; i++) fl[i] = 8; fd.fill(5); var FL = build(fl), FD = build(fd);
    try {
      var last; do { last = getbit(); var type = getn(2);
        if (type === 0) { bits = 0; var len = src[pos] | (src[pos + 1] << 8); pos += 4; for (i = 0; i < len; i++) out.push(src[pos++]) }
        else { var L = FL, Dt = FD;
          if (type === 2) { var hl = getn(5) + 257, hd = getn(5) + 1, hc = getn(4) + 4, ord = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], cl = new Uint8Array(19); for (i = 0; i < hc; i++) cl[ord[i]] = getn(3); var CT = build(cl), ll = new Uint8Array(hl + hd);
            for (i = 0; i < hl + hd;) { var sy = dec(CT); if (sy < 16) ll[i++] = sy; else if (sy === 16) { var pv = ll[i - 1], r = getn(2) + 3; while (r--) ll[i++] = pv } else if (sy === 17) { r = getn(3) + 3; while (r--) ll[i++] = 0 } else { r = getn(7) + 11; while (r--) ll[i++] = 0 } }
            L = build(ll.subarray(0, hl)); Dt = build(ll.subarray(hl)) }
          for (;;) { var s = dec(L); if (s < 256) out.push(s); else if (s === 256) break; else { s -= 257; var ln = LB[s] + getn(LE[s]), ds = dec(Dt), dist = DB[ds] + getn(DE[ds]), st = out.length - dist; for (i = 0; i < ln; i++) out.push(out[st + i]) } } }
      } while (!last);
    } catch (e) {}
    return new Uint8Array(out);
  }
  function inflate(u8) { return inflateRaw((u8[0] & 0x0f) === 8 && ((u8[0] << 8) | u8[1]) % 31 === 0 ? u8.subarray(2) : u8) }
  function latin(u8) { var s = ''; for (var i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return s }
  function utf8(u8) { try { return new TextDecoder('utf-8').decode(u8) } catch (e) { return latin(u8) } }
  // .docx: a zip; read word/document.xml through the central directory
  function docx(u8) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), e = -1; for (var i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break }
    if (e < 0) throw new Error('zip'); var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true);
    for (var k = 0; k < n; k++) { if (dv.getUint32(p, true) !== 0x02014b50) break; var meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true), name = latin(u8.subarray(p + 46, p + 46 + nl));
      if (name === 'word/document.xml') { var ln = dv.getUint16(off + 26, true), le = dv.getUint16(off + 28, true), st = off + 30 + ln + le, data = u8.subarray(st, st + csz), x = meth === 8 ? inflateRaw(data) : data;
        return utf8(x).replace(/<\/w:p>/g, '\n').replace(/<w:tab\/>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&quot;/g, '"') }
      p += 46 + nl + el + cl }
    throw new Error('docx');
  }
  // .pdf: objects → fonts' ToUnicode maps → page text (handles Word, Google Docs, Canva and browser-made PDFs)
  function pdf(u8) {
    var S = latin(u8), O = {}, re = /(\d+)\s+0\s+obj\b/g, m;
    while ((m = re.exec(S))) { var st = m.index + m[0].length, en = S.indexOf('endobj', st); if (en < 0) break; var body = S.slice(st, en), si = body.search(/stream\r?\n/), o = { d: si >= 0 ? body.slice(0, si) : body };
      if (si >= 0) { var ds = st + si + body.slice(si).match(/stream\r?\n/)[0].length, de = S.indexOf('endstream', ds), raw = u8.subarray(ds, de); o.s = /FlateDecode/.test(o.d) ? inflate(raw) : raw }
      O[m[1]] = o; re.lastIndex = en }
    Object.keys(O).forEach(function (k) { var o = O[k]; if (o.s && /\/Type\s*\/ObjStm/.test(o.d)) { var t = latin(o.s), N = +((o.d.match(/\/N\s+(\d+)/) || [])[1] || 0), F = +((o.d.match(/\/First\s+(\d+)/) || [])[1] || 0), h = t.slice(0, F).trim().split(/\s+/).map(Number);
        for (var i = 0; i < N; i++) { var num = h[2 * i], a = F + h[2 * i + 1], b = i + 1 < N ? F + h[2 * i + 3] : t.length; if (!O[num]) O[num] = { d: t.slice(a, b) } } } });
    var ref = function (d, key) { var r = d.match(new RegExp('/' + key + '\\s+(\\d+)\\s+0\\s+R')); return r ? O[r[1]] : null };
    var cmaps = {}, fontOf = {};
    function cmap(t) { var M = { n: 1 }; var cs = t.match(/begincodespacerange\s*<([0-9a-fA-F]+)>/); if (cs) M.n = cs[1].length / 2;
      t.replace(/beginbfchar([\s\S]*?)endbfchar/g, function (a, b) { b.replace(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g, function (x, c, u) { M[parseInt(c, 16)] = hexU(u); return '' }); return '' });
      t.replace(/beginbfrange([\s\S]*?)endbfrange/g, function (a, b) { b.replace(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g, function (x, lo, hi, y, u, arr) { lo = parseInt(lo, 16); hi = parseInt(hi, 16);
        if (u) { var base = parseInt(u, 16); for (var c = lo; c <= hi && c - lo < 5000; c++) M[c] = String.fromCodePoint(base + c - lo) } else (arr.match(/<([0-9a-fA-F]+)>/g) || []).forEach(function (h, j) { M[lo + j] = hexU(h.slice(1, -1)) }); return '' }); return '' });
      return M }
    function hexU(h) { var s = ''; for (var i = 0; i + 3 < h.length + 1; i += 4) s += String.fromCharCode(parseInt(h.substr(i, 4), 16)); return s }
    Object.keys(O).forEach(function (k) { var d = O[k].d, fm = d.match(/\/Font\s*<<([\s\S]*?)>>/); if (fm) fm[1].replace(/\/([\w.+-]+)\s+(\d+)\s+0\s+R/g, function (a, nm, num) { fontOf[nm] = num; return '' }) });
    Object.keys(fontOf).forEach(function (nm) { var f = O[fontOf[nm]]; if (!f) return; var tu = ref(f.d, 'ToUnicode'); if (tu && tu.s) cmaps[nm] = cmap(latin(tu.s)) });
    var out = [];
    Object.keys(O).forEach(function (k) { var o = O[k]; if (!o.s || /\/(Type\s*\/(XObject|ObjStm|XRef|Metadata)|Subtype\s*\/Image|Length1)/.test(o.d)) return; var t = latin(o.s); if (!/\bBT\b/.test(t) || /begincmap/.test(t)) return;
      var cur = null, tok = /\/([\w.+-]+)\s+[\d.]+\s+Tf|\[((?:\\.|[^\]\\])*)\]\s*TJ|\(((?:\\.|[^)\\])*)\)\s*(?:Tj|'|")|<([0-9a-fA-F\s]*)>\s*Tj|(T\*|Td|TD|ET)/g, mm;
      var str = function (lit, hex) { var M = cur && cmaps[cur], codes = []; if (hex != null) { hex = hex.replace(/\s/g, ''); var w = M ? M.n * 2 : 2; for (var i = 0; i < hex.length; i += w) codes.push(parseInt(hex.substr(i, w), 16)) } else { var b = lit.replace(/\\(\d{1,3})/g, function (a, o) { return String.fromCharCode(parseInt(o, 8)) }).replace(/\\n/g, '\n').replace(/\\r/g, '').replace(/\\(.)/g, '$1'); if (M && M.n === 2) { for (var j = 0; j + 1 < b.length; j += 2) codes.push((b.charCodeAt(j) << 8) | b.charCodeAt(j + 1)) } else for (j = 0; j < b.length; j++) codes.push(b.charCodeAt(j)) }
        return codes.map(function (c) { return M && M[c] != null ? M[c] : String.fromCharCode(c) }).join('') };
      while ((mm = tok.exec(t))) { if (mm[1]) cur = mm[1]; else if (mm[2] != null) { var seg = ''; mm[2].replace(/\(((?:\\.|[^)\\])*)\)|<([0-9a-fA-F\s]*)>|(-?\d+\.?\d*)/g, function (a, l, h, n) { if (n != null) { if (+n < -180) seg += ' ' } else seg += str(l, h); return '' }); out.push(seg) } else if (mm[3] != null) out.push(str(mm[3], null)); else if (mm[4] != null) out.push(str(null, mm[4])); else out.push('\n') } });
    return out.join('').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n');
  }
  function read(file) {
    return file.arrayBuffer().then(function (b) { var u8 = new Uint8Array(b), nm = (file.name || '').toLowerCase();
      if (/\.pdf$/.test(nm) || latin(u8.subarray(0, 5)) === '%PDF-') return pdf(u8);
      if (/\.docx$/.test(nm) || (u8[0] === 0x50 && u8[1] === 0x4b)) return docx(u8);
      if (/\.(txt|md|rtf)$/.test(nm) || /^text\//.test(file.type)) return utf8(u8).replace(/\\[a-z]+\d* ?|[{}]/g, ' ');
      throw new Error('type') });
  }
  var QN = ['No degree yet', 'Diploma', 'Bachelor\'s degree', 'Master\'s / MBA', 'Doctorate (PhD / DBA)'];
  function parse(t) {
    t = String(t || ''); var low = t.toLowerCase(), q = 0;
    if (/\bph\.?\s?d\b|doctorate|\bd\.?b\.?a\b|doctor of/.test(low)) q = 4; else if (/\bmaster|\bmba\b|\bm\.?\s?sc\b|\bm\.?\s?com\b|\bma in\b/.test(low)) q = 3; else if (/bachelor|\bb\.?\s?sc\b|\bbba\b|\bb\.?\s?com\b|\bb\.?\s?a\.?\s+(in|of)\b|\bb\.?\s?tech\b|\bb\.?\s?e\.?\s+(in|of)\b|\bbs in\b/.test(low)) q = 2; else if (/diploma|associate degree/.test(low)) q = 1;
    var f = (t.replace(/\s*\n\s*/g, ' ').match(/(?:master(?:'s)?|bachelor(?:'s)?|mba|m\.?sc|b\.?sc|bba|b\.?com|m\.?com|degree|diploma)(?: of [A-Za-z]+)?[^\n]{0,8}?\b(?:of|in)\s+([A-Za-z][A-Za-z &]{2,45})/i) || [])[1] || '';
    f = f.replace(/\s+(from|at|with|and|university|college)\b.*$/i, '').replace(/[ ,&]+$/, '').trim();
    var yrs = 0, mm = low.match(/(\d{1,2})\+?\s*(?:years|yrs)\s+(?:of\s+)?(?:experience|exp)/); if (mm) yrs = +mm[1]; else { var nowY = new Date().getFullYear(), Y = (low.match(/\b(19[89]\d|20[0-3]\d)\b/g) || []).map(Number).filter(function (y) { return y >= nowY - 45 && y <= nowY }); var ed = Y.length ? Math.min.apply(null, Y) : 0; if (ed) yrs = Math.max(0, nowY - ed - (q >= 2 ? 0 : 0)) }
    var title = ((t.split(/\n/).map(function (l) { return l.trim() }).filter(function (l) { return /manager|agent|broker|consultant|advis[oe]r|director|executive|engineer|officer|\blead\b|head of|specialist|analyst|accountant|teacher|nurse|developer|designer/i.test(l) && l.length < 70 && !/university|college|school/i.test(l) })[0]) || '').replace(/[,|–-]\s*.*\b(19|20)\d\d.*$/, '').replace(/,\s*[^,]*$/, function (x) { return /\b(19|20)\d\d\b/.test(x) ? '' : x }).trim();
    return { q: q, qn: QN[q], fld: f, exp: Math.min(45, yrs), title: title, ok: t.replace(/\s/g, '').length > 60 };
  }
  window.CVREAD = { read: read, parse: parse, QN: QN, _inflate: inflate };
})();
