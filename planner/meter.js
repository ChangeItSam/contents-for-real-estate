/* METER — today's must-do meters on Home, a check-in 3 times a day, and the tough-love reminders (Sam, 14 Dec 2026).
   The meters come from the goal dial (DIAL.calc): whatever units the goal is broken into (calls, meetings, tables served, calls answered…).
   Each meter has its log right under it. The check-in pop-up only closes once something is logged; skipping it costs 30 seconds
   of watching a tortoise cross the screen. Tough-love lines are written from the person's OWN answers, ticked one by one with consent,
   never with bad language, and they soften by themselves after 5 skipped check-ins in a row. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function td() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function f(n) { n = +n || 0; return Math.round(n).toLocaleString('en-US') }
  function cfg(D) { var c = D.mtr = D.mtr || {}; if (!c.times || c.times.join() === '10:00,15:00,20:00') c.times = ['10:00', '13:00', '16:00'];  /* Sam, 14 Dec 2026: morning, midday, 4 pm */ c.seen = c.seen || {}; c.tl = c.tl || {}; if (c.on == null) c.on = 1;
    // the tough-love answers are never lost: a copy stays on this device and comes back if the account copy is missing (Sam, 14 Dec 2026)
    try { var hasA = function (t) { return t && ((t.lines && t.lines.length) || Object.keys(t.a || {}).some(function (q) { return String(t.a[q] || '').trim() }) || (t.pr && t.pr.length)) };
      if (!hasA(c.tl)) { var bk = JSON.parse(localStorage.getItem('pl_tl') || 'null'); if (hasA(bk)) c.tl = bk } } catch (e) {}
    return c }
  function keepTL(D) { try { localStorage.setItem('pl_tl', JSON.stringify(cfg(D).tl)) } catch (e) {} }
  var SLOW = ['🐢', '🐌', '🦥', '🐨'], MOCK = ['😴', '🥱', '💤', '🛋️', '🐢', '🐌', '🦥', '🍿', '📺', '🙈'];
  var BAD = /\b(f+u+c+k\w*|sh[i1]t\w*|b[i1]tch\w*|bastard\w*|asshole\w*|dick\w*|c+u+n+t\w*|wh[o0]re\w*|slut\w*|retard\w*|idiot|stupid|moron|dumb\w*)\b/i;

  function css() { if (document.getElementById('mtrcss')) return; var s = document.createElement('style'); s.id = 'mtrcss';
    s.textContent = '.mtr{border:2px solid rgba(243,196,72,.55)!important;background:linear-gradient(160deg,rgba(14,26,58,.96),rgba(8,15,34,.96))!important}' +
      '.mtr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.mtr-cd{font:900 clamp(22px,6.4vw,30px)/1 Montserrat,system-ui;color:#ffd23f;text-align:right;white-space:nowrap}.mtr-cd small{display:block;font:700 11px Montserrat,system-ui;color:#AFC0D8;letter-spacing:.08em;text-transform:uppercase;margin-top:4px}' +
      '.mtr-m{margin:14px 0 4px;padding:12px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}.mtr-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}' +
      '.mtr-h b{font:800 15px Montserrat,system-ui;color:#e6edf8}.mtr-n{font:900 clamp(30px,9vw,40px)/1 Montserrat,system-ui;white-space:nowrap}.mtr-n small{font-size:.45em;color:#AFC0D8;font-weight:800}' +
      '.mtr-bar{height:16px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin:8px 0 6px;position:relative}.mtr-bar i{display:block;height:100%;border-radius:99px;transition:width .6s}.mtr-bar em{position:absolute;top:0;bottom:0;width:2px;background:#fff;opacity:.7}' +
      '.mtr-s{font:700 13px Montserrat,system-ui;color:#AFC0D8}.mtr-s .bh{color:#ff6b6b}.mtr-s .ok{color:#7CF29C}.mtr-xw+.mtr-top .mtr-cd{margin-right:40px}.mtr-xw{position:sticky;top:0;height:0;z-index:3;display:flex;justify-content:flex-end}.mtr-x{width:40px;height:40px;margin:-6px -6px 0 0;border-radius:50%;border:1px solid rgba(159,178,207,.5);background:rgba(20,30,50,.55);color:#fff;font:800 18px/1 system-ui;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}.mtr-lg{display:flex;gap:6px;margin-top:8px}.mtr-lg .in{flex:1;min-width:0;font-size:17px;font-weight:800;padding:10px 12px}.mtr-lg .btn{flex:none;min-width:84px}.mtr-lg .in{text-align:center}.mtr-st{flex:none;width:48px;min-height:48px;border-radius:12px;border:1px solid rgba(243,196,72,.45);background:rgba(243,196,72,.14);color:inherit;font:800 24px/1 Montserrat,system-ui;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}.mtr-st:active{transform:scale(.94)}' +
      '.mtr-tl{margin:12px 0 4px;padding:12px 14px;border-radius:14px;background:rgba(255,107,107,.1);border:1px solid rgba(255,107,107,.45);color:#ffd9d9;font:700 14.5px/1.45 Montserrat,system-ui}.mtr-mk{font-size:26px;letter-spacing:4px;text-align:center;margin:4px 0}' +
      '.mtr-esc{position:fixed;inset:0;z-index:10300;background:linear-gradient(180deg,#0b1330,#132552);overflow:hidden;color:#fff;font-family:Montserrat,system-ui}.mtr-esc .an{position:absolute;bottom:22%;font-size:72px;left:-90px;animation:mtrCrawl 30s linear forwards}' +
      '.mtr-esc .an i{display:inline-block;font-style:normal;transform:scaleX(-1);animation:mtrWad .9s ease-in-out infinite alternate}.mtr-esc .tx{position:absolute;top:16%;left:6%;right:6%;text-align:center}.mtr-esc .tx b{display:block;font-size:22px;margin-bottom:10px}.mtr-esc .tx p{color:#AFC0D8;font-size:15px;margin:6px 0}.mtr-esc .cd{font:900 44px Montserrat;color:#ffd23f;margin-top:14px}' +
      '.mtr-esc .dk{position:absolute;bottom:40%;left:50%;font-size:60px;animation:mtrAway 3s linear forwards}.mtr-esc .dk i{display:inline-block;font-style:normal;transform:scaleX(-1);animation:mtrWad .3s ease-in-out infinite alternate}' +
      '@keyframes mtrCrawl{to{left:calc(100% + 20px)}}@keyframes mtrAway{to{left:115%;opacity:.3}}@keyframes mtrWad{from{transform:scaleX(-1) rotate(-10deg)}to{transform:scaleX(-1) rotate(10deg) translateY(-5px)}}' +
      '.mtr-q label{font-weight:800;font-size:14px;display:block;margin:12px 0 4px}.mtr-ln{display:flex;gap:8px;align-items:flex-start;padding:9px 0;border-top:1px solid rgba(255,255,255,.08)}.mtr-ln input[type=checkbox]{width:22px;height:22px;flex:none;margin-top:2px}.mtr-ln textarea{flex:1;min-height:56px;font:600 13.5px/1.4 Montserrat,system-ui}';
    document.head.appendChild(s) }

  // the meters: every row of the goal dial except the goal itself (that one is the 🏆 line on top)
  function rows(D) {   // the goal dial's rows (today's first), then the 5 parameters of any goal measured in levels
    var R = null; try { R = window.DIAL && DIAL.calc ? DIAL.calc(D) : null } catch (e) {} if (R && (!R.rows || R.started === false)) R = null;
    var O = { d: 0, w: 1, m: 2 }, M = R ? R.rows.filter(function (r, i) { return i > 0 && r.of > 0 && r.v != null }) : [];   // same order as the goal meter (Sam, 16 Dec 2026)
    var LV = []; try { LV = window.LVL ? LVL.meters(D) : [] } catch (e) {}
    if (R && R.g) { var gidR = R.g === D.goal || !R.g.id ? 'main' : R.g.id, dialU = M.map(function (r) { return unit(R, r) }); LV = LV.filter(function (r) { return !(r.gid === gidR && (R.pmode || R.mode === 'lad' || r.pm && dialU.indexOf(String(r.u || '').toLowerCase()) >= 0)) }) }   // a goal with parameters: the dial already lists every one (Sam, 16 Dec 2026)   // the dial already counts these for its goal
    // ONE goal on Home at a time (Sam, 14 Dec 2026): the priority goal most days; the others take a turn by how far away they are
    // (due within 3 months: every other day · within a year: weekly · within 2 years: every 2 weeks · further: monthly)
    var dialId = R ? (R.g && R.g !== D.goal && R.g.id ? R.g.id : 'main') : null, pk = pick(D, dialId, LV), id = pk.id;
    if (!id) return null;
    var mine = LV.filter(function (r) { return r.gid === id });
    if (id === dialId) { var MM = M.concat(mine), has = function (re) { return MM.some(function (r) { return re.test(String(r.nm || r.u || r.lab || '')) }) }, HT = null; try { HT = window.DIAL && DIAL.hvToday ? DIAL.hvToday(D) : null } catch (e) {}
      if (HT && (R.mode === 'comm' || R.mode === 'flow') && !R.pmode) [['fu', /follow/i, '🔁', 'Follow-ups', 'follow-ups'], ['ref', /referr/i, '🤝', 'Referrals', 'referrals']].forEach(function (x) { if (has(x[1])) return; var tg2 = +(HT.tg || {})[x[0]] || 0; MM.push({ lg: 'hv', opt: !tg2, hk: x[0], k: 'd', ic: x[2], nm: x[3], u: x[4], v: HT[x[0]] || 0, of: tg2 || Math.max(1, (HT[x[0]] || 0) + 1), col: x[0] === 'fu' ? '#9B8CFF' : '#F3C448', lab: x[3] + ' today', show: 'Today: ' + (HT[x[0]] || 0) }) });   // follow-ups & referrals are always in the check-in (Sam, 16 Dec 2026)
      return { R: R, M: uniq(MM), noDial: false, gid: id, why: pk.why, ids: pk.ids, g: pk.g } }
    if (!mine.length) return null; return { R: { rows: [] }, M: uniq(mine), noDial: true, gid: id, why: pk.why, ids: pk.ids, g: pk.g } }
  // one row per number, in this order: deals, meetings / viewings, calls, WhatsApp-SMS-emails, follow-ups, referrals (Sam, 16 Dec 2026)
  // the goal's own parameter wins (deals keep the deal form); a log on it also counts on the rows it replaced
  var CO = ['deal', 'meet', 'call', 'msg', 'fu', 'ref'];
  function catOf(r) { if (r.lg === 'hv') return r.hk; if (r.lg === 'deal') return 'deal'; if (r.lg === 'meet') return 'meet'; if (r.lg === 'q') return 'call'; var n = String((r.nm || '') + ' ' + (r.u || '') + ' ' + (r.lab || '')).toLowerCase();
    return /follow/.test(n) ? 'fu' : /referr/.test(n) ? 'ref' : /\bdeal/.test(n) ? 'deal' : /meet|viewing/.test(n) ? 'meet' : /call/.test(n) ? 'call' : /whats|sms|e-?mail|message|\bwa\b/.test(n) ? 'msg' : '' }
  function rank(r, c) { return r.lg === 'hv' ? 0 : c === 'deal' ? (r.lg === 'deal' ? 3 : 1) : r.lg === 'lv' ? 3 : 2 }
  function uniq(M) { var by = {}, out = [];
    M.forEach(function (r) { var c = catOf(r); if (!c) { out.push(r); return } var b = by[c]; if (!b) { by[c] = r; out.push(r); return }
      if (r.lg === 'lv' && b.lg === 'lv' && r.gid === b.gid && r.pi !== b.pi) { out.push(r); return } /* two different parameters of the same goal both stay */ var w = rank(r, c) > rank(b, c) ? r : b, l = w === r ? b : r; w.also = (w.also || []).concat([l], l.also || []); delete l.also; if (l.lg !== 'hv') w.v = Math.max(+w.v || 0, Math.min(+l.v || 0, +w.of || 0)); if (w.opt && !l.opt) { w.opt = false; w.of = l.of } by[c] = w });
    var win = {}; Object.keys(by).forEach(function (c) { win[c] = by[c] });
    return out.map(function (r) { var c = catOf(r); return c && win[c] && win[c] !== r && !(r.lg === 'lv' && win[c].lg === 'lv' && r.gid === win[c].gid) ? win[c] : r }).filter(function (r, i, a) { return a.indexOf(r) === i }) }   // same order as the goal meter
  function due(g) { var b = String(g.by || g.year || ''), d = /^\d{4}-\d{2}$/.test(b) ? new Date(+b.slice(0, 4), +b.slice(5, 7), 0) : /^\d{4}$/.test(b) ? new Date(+b, 11, 31) : null; return d && !isNaN(d) ? d : null }
  function pick(D, dialId, LV) {
    var has = {}; LV.forEach(function (r) { has[r.gid] = 1 });
    var all = (D.goals || []).map(function (g) { return { id: g.id, g: g } }).concat(D.goal && String(D.goal.text || '').trim() ? [{ id: 'main', g: D.goal }] : []).filter(function (x) { return x.g && !x.g.done && (has[x.id] || x.id === dialId) });
    all.sort(function (a, b) { var da = due(a.g), db = due(b.g); return (da ? +da : 9e15) - (db ? +db : 9e15) });
    var pri = all.filter(function (x) { return x.id === dialId })[0] || all[0]; if (!pri) return {};
    var ids = [pri.id].concat(all.filter(function (x) { return x !== pri }).map(function (x) { return x.id }));
    var sel = window.__mtrSel; if (sel && ids.indexOf(sel) >= 0) { var sx = all.filter(function (x) { return x.id === sel })[0]; return { id: sel, g: sx.g, why: sel === pri.id ? 'priority' : 'picked', ids: ids } }
    if (dialId && pri.id === dialId) return { id: pri.id, g: pri.g, why: 'priority', ids: ids };   // the check-in shows the goal on the dial at the bottom (Sam, 15 Dec 2026); others via ⇄ My next goal
    var day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    for (var i = 0; i < all.length; i++) { var x = all[i]; if (x === pri) continue; var d = due(x.g), mo = d ? (d - new Date()) / (30.4 * 864e5) : 36, per = mo <= 3 ? 2 : mo <= 12 ? 7 : mo <= 24 ? 14 : 30, h = 0;
      String(x.id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 997 }); if ((day + h) % per === 0) return { id: x.id, g: x.g, why: per === 2 ? 'every other day' : per === 7 ? 'weekly' : per === 14 ? 'every 2 weeks' : 'monthly', ids: ids } }
    return { id: pri.id, g: pri.g, why: 'priority', ids: ids };
  }
  function unit(R, r) { if (r.lg === 'lv') return r.u === 'AED' ? 'AED' : String(r.u || '').toLowerCase(); var i = R.rows.indexOf(r), u = (R.units && R.units[i]) || r.nm || (r.lg === 'q' ? 'calls' : r.lg === 'meet' ? 'meetings' : r.lg === 'deal' ? 'deals' : ''); return String(u).replace(/<[^>]*>/g, '').toLowerCase() }
  function per(r) { return r.k === 'm' ? 'this month' : r.k === 'w' ? 'this week' : 'today' }
  function left(r) { return Math.max(0, Math.ceil(r.of - r.v)) }
  function nU(n, u) { return n === 1 ? u.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : u }
  function pending(X) { var L = X.M.filter(function (r) { return left(r) > 0 }); return L.map(function (r) { return left(r) + ' ' + nU(left(r), unit(X.R, r)) + ' ' + per(r) }) }
  function done(X) { return !X.M.some(function (r) { return r.k === 'd' && !r.opt && left(r) > 0 }) }   // today's meter decides the check-in
  function cdText() { var n = new Date(), e = new Date(); e.setHours(23, 59, 59, 999); var m = Math.max(0, Math.round((e - n) / 60000)); return Math.floor(m / 60) + 'h ' + ('0' + m % 60).slice(-2) + 'm' }
  function expect(r) {   // where you should be by now, so the meter shows when you're behind
    var n = new Date(), h = n.getHours() + n.getMinutes() / 60, dayP = Math.max(0, Math.min(1, (h - 8) / 13));
    if (r.k === 'd') return dayP; if (r.k === 'w') { var wd = (n.getDay() + 6) % 7; return Math.min(1, (wd + dayP) / 6) }
    var dim = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(); return Math.min(1, (n.getDate() - 1 + dayP) / dim) }

  function meterHTML(X, r, i) {
    var pc = Math.min(100, Math.round(r.v / r.of * 100)), ex = Math.round(expect(r) * 100), behind = pc < ex - 4 && left(r) > 0, l = left(r);
    var col = l ? (behind ? 'linear-gradient(90deg,#ff6b6b,#ff9f43)' : 'linear-gradient(90deg,' + r.col + ',#ffd23f)') : 'linear-gradient(90deg,#3ce67a,#7CF29C)';
    return '<div class="mtr-m"><div class="mtr-h"><b>' + r.ic + ' ' + esc(r.lg === 'lv' ? r.nm : unit(X.R, r).replace(/^./, function (c) { return c.toUpperCase() })) + ' ' + per(r) + (r.lg === 'lv' ? '<br><small class="notranslate" style="font-weight:700;color:#AFC0D8;font-size:11.5px">' + (r.pm ? '🎯 ' : '🪜 ') + esc(r.gt || '') + '</small>' : '') + '</b><span class="mtr-n" style="color:' + (l ? (behind ? '#ff6b6b' : r.col) : '#7CF29C') + '">' + f(r.v) + '<small> / ' + f(r.of) + '</small></span></div>' +
      '<div class="mtr-bar"><i style="width:' + Math.max(pc, 3) + '%;background:' + col + '"></i>' + (l ? '<em style="left:' + ex + '%" title="Where you should be by now"></em>' : '') + '</div>' +
      '<div class="mtr-s">' + (l ? '<span class="' + (behind ? 'bh' : '') + '">' + (r.u === 'AED' ? 'AED ' + f(l) : l + ' ' + esc(nU(l, unit(X.R, r)))) + ' still to ' + (r.u === 'AED' ? 'set aside' : 'do') + (behind ? ' · behind for this time of day' : '') + '</span>' : '<span class="ok">✅ Done. Well played.</span>') + '</div>' +
      (r.mk === 'win' && window.WINS ? (function () { var C = WINS.cfg(window.PLK && PLK.getD ? PLK.getD() : {}, X.R.g && X.R.g.chain), an = function (w) { return /^[aeiou]/i.test(w) ? 'an' : 'a' }; return '<div class="mtr-lg" style="gap:8px"><button class="btn" data-mtw="win" style="flex:1">🏆 Add ' + an(C.n) + ' ' + esc(C.n.toLowerCase()) + '</button><button class="btn ghost" data-mtw="pre" style="flex:1">📝 Add ' + an(C.pre) + ' ' + esc(C.pre.toLowerCase()) + '</button></div><small class="sub" style="display:block;margin-top:4px;font-size:11px">Opens its form · counts what you log there, not a number</small>' })() : (r.lg === 'deal' || (r.u !== 'AED' && /\bdeal|clos/i.test((r.nm || '') + ' ' + (r.u || '') + ' ' + unit(X.R, r))) ? '<div class="mtr-lg" style="gap:8px"><button class="btn" data-mtd="' + i + '" style="flex:1">🤝 Add a deal closed</button><button class="btn ghost" data-mte="' + i + '" style="flex:1">📝 Add an EOI</button></div><small class="sub" style="display:block;margin-top:4px;font-size:11px">Opens the deal form · counts your real deals, not a number</small>' : r.lg ? '<div class="mtr-lg"><button class="mtr-st" type="button" data-mts="' + i + '" data-d="-1" aria-label="One less">−</button><input class="in" inputmode="numeric" value="0" data-st="' + (r.u === 'AED' ? 100 : 1) + '" data-mtv="' + i + '" aria-label="Log ' + esc(unit(X.R, r)) + '"><button class="mtr-st" type="button" data-mts="' + i + '" data-d="1" aria-label="One more">＋</button><button class="btn" data-mtl="' + i + '">✓ Log</button></div>' : '')) + '</div>';
  }
  // save a number into the same place "Log today's numbers" and 📐 My flow use, so the dial, Goals and the meters all agree
  function heal(D) { try { var P = D.plan = D.plan || {}; P.log = P.log || {}; var S = {};
      (D.goals || []).concat(D.goal ? [D.goal] : []).forEach(function (g) { var B = g && (g.pm || g.lad); if (!B || !B.params || !B.log) return; B.log.forEach(function (e) { var pr = B.params[e.i]; if (!pr) return; var uu = String(pr.u || pr.n || '').toLowerCase(), kk = /call/.test(uu) ? 'q' : /meeting|viewing/.test(uu) ? 'meet' : ''; if (!kk || !e.d || String(e.d) < '2026-12-14') return; var k2 = kk === 'q' && window.PLCALLKEY ? PLCALLKEY(D) : kk; S[e.d] = S[e.d] || {}; S[e.d][k2] = (S[e.d][k2] || 0) + (+e.n || 0) }) });
      Object.keys(S).forEach(function (d) { var L = P.log[d] = P.log[d] || {}; Object.keys(S[d]).forEach(function (k2) { if (L[k2] == null && !(P.draft && P.draft.date === d && P.draft[k2] != null)) L[k2] = S[d][k2] }) }) } catch (e) {} }   // only fills a day that has no number yet: it never pushes a corrected number back up (Sam, 28 Dec 2026)
  function addLog(D, X, r, n) {
    var d = td(), P = D.plan = D.plan || {}; P.log = P.log || {};
    if (r.lg === 'hv') { if (window.DIAL && DIAL.hvAdd) DIAL.hvAdd(D, r.hk, n); var c0 = cfg(D); c0.lastLog = Date.now(); c0.miss = 0; return }
    if (r.lg === 'lv' && window.LVL) LVL.log(D, r, n);
    // (calls, meetings, messages… logged on a goal reach the daily log inside LVL.log: one place, Sam 20 Dec 2026)
    if (r.lg === 'lv') { P.sub = P.sub || {}; P.sub[d] = new Date().toISOString() }
    if (r.lg === 'q' || r.lg === 'meet') { var key = r.lg === 'q' && window.PLCALLKEY ? PLCALLKEY(D) : r.lg, L = P.log[d] = P.log[d] || {}; L[key] = Math.max(+L[key] || 0, P.draft && P.draft.date === d ? +P.draft[key] || 0 : 0) + n; if (P.draft && P.draft.date === d) P.draft[key] = L[key]; P.sub = P.sub || {}; P.sub[d] = new Date().toISOString() }
    else if (r.lg === 'fp' && X.R.g) { var g = X.R.g; g.cl = g.cl || []; g.cl.push({ d: d, i: r.fi != null ? r.fi : X.R.g.chain.L.length - 1, n: n }); if (g.cl.length > 2000) g.cl.splice(0, g.cl.length - 2000) }
    (r.also || []).forEach(function (a) { if (a.lg === 'hv' || a.lg === 'deal' || a.lg === 'lv' && r.lg === 'lv' && a.gid === r.gid && a.pi === r.pi) return; if ((a.lg === 'q' || a.lg === 'meet') && r.lg === 'lv') return;   // already written above
      if (a.lg === 'lv' && (r.lg === 'q' || r.lg === 'meet')) { if (window.LVL) LVL.log(D, a, n); return } addLog(D, X, Object.assign({}, a, { also: null }), n) });
    var c = cfg(D); c.lastLog = Date.now(); c.miss = 0; if (c.tl) c.tl.soft = 0;
  }
  function wire(el, D, k, X, after) {
    var go = function (i) { var r = X.M[i], inp = el.querySelector('[data-mtv="' + i + '"]'), n = +String(inp && inp.value || '').replace(/[^\d.]/g, '') || 0; if (!n) { if (inp) { inp.focus(); inp.style.borderColor = '#ff6b6b' } return } addLog(D, X, r, n); if (k.save) k.save(); if (window.DIAL && DIAL.dock) try { DIAL.dock(D, k) } catch (e) {} after && after(r, n) };
    [].forEach.call(el.querySelectorAll('[data-mts]'), function (b) { b.onclick = function () { var inp = el.querySelector('[data-mtv="' + b.getAttribute('data-mts') + '"]'); if (!inp) return; var st = +inp.getAttribute('data-st') || 1, v = (+String(inp.value).replace(/[^\d.]/g, '') || 0) + (+b.getAttribute('data-d')) * st; inp.value = Math.max(0, v); inp.style.borderColor = ''; try { el.dispatchEvent(new Event('mtrchg')) } catch (e) {} try { navigator.vibrate && navigator.vibrate(8) } catch (e) {} } });   // − / ＋ so it works with one thumb (Sam, 16 Dec 2026)
    [].forEach.call(el.querySelectorAll('[data-mtv]'), function (b) { b.onfocus = function () { if (b.value === '0') b.value = '' }; b.onblur = function () { if (b.value === '') b.value = '0' } });
    [].forEach.call(el.querySelectorAll('[data-mtl]'), function (b) { b.onclick = function () { go(+b.getAttribute('data-mtl')) } });
    [].forEach.call(el.querySelectorAll('[data-mtv]'), function (b) { b.onkeydown = function (e) { if (e.key === 'Enter') go(+b.getAttribute('data-mtv')) } });
    var pf = function (t) { var o = document.getElementById('mtrpop'); if (o) o.remove(); cfg(D).lastLog = Date.now(); var k2 = { save: k.save, go: k.go, cur: '__stay' }; if (t === 'eoi') PLAN.pipe(D, k2, 'eoi', { add: 1 }); else PLAN.pipe(D, k2, 'deal', { pick: 1 }) };   // the same deal / EOI forms as Money and Journal (Sam, 22 Dec 2026)
    [].forEach.call(el.querySelectorAll('[data-mtw]'), function (b) { b.onclick = function () { var o = document.getElementById('mtrpop'); if (o) o.remove(); cfg(D).lastLog = Date.now(); if (window.WINS) WINS.open(D, k, { c: X.R && X.R.g && X.R.g.chain, stage: b.getAttribute('data-mtw') }) } });
    [].forEach.call(el.querySelectorAll('[data-mte]'), function (b) { b.onclick = function () { if (window.PLAN && PLAN.pipe) pf('eoi') } });
    [].forEach.call(el.querySelectorAll('[data-mtd]'), function (b) { b.onclick = function () { if (window.PLAN && PLAN.pipe) { pf('deal'); return } var o = document.getElementById('mtrpop'); if (o) o.remove(); cfg(D).lastLog = Date.now(); k.go('plan'); setTimeout(function () { var x = document.querySelector('[data-gn="deal"]'); if (x) { x.click(); var f2 = document.getElementById('gnf'); if (f2) f2.scrollIntoView({ behavior: 'smooth', block: 'center' }) } }, 350) } });
  }

  // the line shown in a check-in: one of the person's own approved tough-love lines, or a plain nudge
  function fx(t, x) { return String(t).replace(/\{X\}( today)?/g, function (a, td2) { return / today$/.test(x) ? x : x + (td2 || '') }) }   // never "10 calls today today"
  function line(D, X) {
    var c = cfg(D), t = c.tl, P = pending(X), x = P[0] || 'your targets', A = (t.lines || []).filter(function (l) { return l.on && l.t });
    if (t.on && t.ok && !t.soft && A.length) return { tough: 1, t: fx(A[Math.floor(Math.random() * A.length)].t, x) };
    var G = ['⏳ ' + x + ' still to do. Small steps today build the life you want.', 'Your goal won\'t move by itself. ' + x + ' left: log them as you go.', 'Future you is watching. ' + x + ' to go today.'];
    return { t: G[Math.floor(Math.random() * G.length)] };
  }

  // 🏠 Home: the big card in the middle
  function home(D, k) { heal(D);
    // Sam, 14 Dec 2026: no wall on Home. The goal reminder comes as a pop-up: once when Home opens (at most every 2 hours) and at the 3 check-ins
    var old0 = document.getElementById('hmtr'); if (old0) old0.remove();
    /* Sam, 14 Dec 2026: only 3 pop-ups a day, at the person's own check-in times (check() does that) */
    return null;
  }
  function homeWall(D, k) {
    css(); var X = rows(D), c = cfg(D), A = document.getElementById('app'); var old = document.getElementById('hmtr'); if (old) old.remove(); if (!X || !X.M.length || !c.on || !A) return null;
    var el = k.card(''); el.id = 'hmtr'; el.classList.add('mtr'); el.style.gridColumn = '1/-1';
    var draw = function () { X = rows(D); if (!X) return;
      var all = done(X), g0 = X.R.rows[0] || null, LG = X.g && X.g.lad ? [X.g] : [], lvl = LG.map(function (g) { var n = g.lad.levels.filter(function (x) { return !x.done })[0], dn = g.lad.levels.length - g.lad.levels.filter(function (x) { return !x.done }).length; return '<p class="sub notranslate" style="margin:4px 0 0;color:#e6edf8;font-weight:700">🪜 ' + esc(g.text) + ' · level ' + dn + ' of ' + g.lad.levels.length + (n ? '<br><span style="color:#ffd23f">Next: ' + esc(n.n) + (n.by ? ' · by ' + esc(n.by) : '') + '</span>' : '') + '</p>' }).join('');
      el.innerHTML = '<div class="mtr-top"><div><div class="h2" style="margin:0">' + (all ? '✅ Today\'s targets done' : '⏳ Today\'s must-do') + '</div>' + (g0 ? '<p class="sub notranslate" style="margin:4px 0 0;color:#e6edf8;font-weight:700">🏆 ' + esc(String(g0.t || '').replace(/<[^>]*>/g, '')) + ' · ' + (g0.pct || 0) + '%</p>' : !X.g || X.g.lad ? '' : '<p class="sub notranslate" style="margin:4px 0 0;color:#e6edf8;font-weight:700">🎯 ' + esc(X.g.text || '') + '</p>') + lvl + (X.why && X.why !== 'priority' ? '<p class="sub" style="margin:4px 0 0;font-size:12px;color:#ffd23f">🔁 ' + (X.why === 'picked' ? 'You picked this goal for now' : 'Your ' + X.why + ' reminder of this goal: today\'s small numbers move the big one') + '</p>' : '') + '</div><div class="mtr-cd" id="mtrcd">' + cdText() + '<small>left today</small></div></div>' +
        X.M.map(function (r, i) { return meterHTML(X, r, i) }).join('') +
        (X.ids && X.ids.length > 1 ? '<button class="btn ghost sm full" id="mtrnx" style="margin-top:10px">⇄ Show my next goal (' + X.ids.length + ' goals)</button>' : '') + '<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn ghost sm" id="mtrset" style="flex:1">😤 Tough-love reminders: ' + (c.tl.on && c.tl.ok ? (c.tl.soft ? 'soft for now' : 'on') : 'off') + '</button><button class="btn ghost sm" id="mtrtm" style="flex:1">⏰ ' + c.times.join(' · ') + '</button></div>';
      wire(el, D, k, X, function () { draw(); var y = document.getElementById('hmtr'); if (y) y.scrollIntoView({ block: 'nearest' }) });
      el.querySelector('#mtrset').onclick = function () { setup(D, k, draw) };
      var nx = el.querySelector('#mtrnx'); if (nx) nx.onclick = function () { var i = X.ids.indexOf(X.gid); window.__mtrSel = X.ids[(i + 1) % X.ids.length]; draw() };
      el.querySelector('#mtrtm').onclick = function () { times(D, k, draw) };
    };
    draw(); A.insertBefore(el, A.firstChild);
    // first thing under the greeting: Home's goal wheel is added a moment later, so move the meters above it
    // on a phone: right under the greeting, above the path wheel, so it's the first thing seen (Sam, 14 Dec 2026)
    var place = function () { var hz = document.querySelector('.wrap > .hero'); if (innerWidth < 1000 && hz && hz.parentNode && hz.offsetHeight && el.isConnected) { el.style.margin = '0 12px 14px'; hz.parentNode.insertBefore(el, hz) } else { var w = A.querySelector('.ds-goalwrap'); if (w && el.parentNode === A && (w.compareDocumentPosition(el) & 4)) A.insertBefore(el, w) } };
    [0, 300, 1200, 2500].forEach(function (ms) { setTimeout(place, ms) });
    clearInterval(home.t); home.t = setInterval(function () { var e = document.getElementById('mtrcd'); if (!e) { clearInterval(home.t); return } e.firstChild.nodeValue = cdText() }, 30000);
    return el;
  }

  // ⏰ the check-in: 3 times a day; it only closes once something is logged
  function slotNow(D) { var c = cfg(D), n = new Date(), hm = ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2), i = -1; c.times.forEach(function (t, j) { if (t && t <= hm) i = j }); return i }
  function check(D, k) { heal(D);
    try { if (!document.body.classList.contains('in') || document.getElementById('mtrpop') || document.querySelector('.mtr-esc') || document.querySelector('.ob-wel')) return;
      var c = cfg(D); if (!c.on) return; if (window.PLM && PLM.isWork && !PLM.isWork(D)) return;   /* a day off: no check-ins (Sam, 20 Dec 2026) */ var X = rows(D); if (!X || !X.M.length || done(X)) return; var i = slotNow(D); if (i < 0) return;
      var d = td(), S = c.seen[d] = c.seen[d] || {}; if (S[i]) return; Object.keys(c.seen).forEach(function (x) { if (x < d) delete c.seen[x] });
      if (c.lastLog && Date.now() - c.lastLog < 45 * 60000) { S[i] = 'log'; return }   // logged in the last 45 minutes: no need to nag
      pop(D, k, 0, i) } catch (e) {}
  }
  function pop(D, k, fromPush, slot, open) {
    css(); var X = rows(D); if (!X || !X.M.length) return; var c = cfg(D), d = td(), S = c.seen[d] = c.seen[d] || {}; if (slot == null) slot = Math.max(0, slotNow(D));
    var o = document.getElementById('mtrpop'); if (o) o.remove(); o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'mtrpop'; document.body.appendChild(o);
    var L = line(D, X), logged = 0, softNow = c.tl.on && c.tl.ok && c.tl.soft;
    var CO = coach(D, X, slot, false), said = 0, sayIt = function () { if (said || c.voice === 0) return; speak(CO.b, function () { said = 1 }) };   // 🔊 read aloud: straight away if the phone allows it, else at the first tap
    if (!open) { sayIt(); var tapSay = function () { if (!said) sayIt(); if (said) o.removeEventListener('pointerdown', tapSay) }; o.addEventListener('pointerdown', tapSay) }
    var draw = function () { X = rows(D); var all = done(X);
      o.innerHTML = '<div class="mtr" style="text-align:left">' + (logged || all ? '' : '<div class="mtr-xw"><button type="button" class="mtr-x" data-esc="1" aria-label="Walk away from this check-in">✕</button></div>') + '<div class="mtr-top"><div><div class="gq-k" style="font:800 11px Montserrat;letter-spacing:.12em;color:#F3C448">' + (open && slotNow(D) < 0 ? 'TODAY\'S GOAL' : 'CHECK-IN ' + (slot + 1) + ' OF ' + c.times.length + ' · ' + esc(c.times[slot] || '')) + '</div><h2 style="margin:4px 0 0">' + (all ? '✅ Today is done' : '⏳ Where are you at?') + '</h2></div><div class="mtr-cd">' + cdText() + '<small>left today</small></div></div>' +
        (function () { var g0 = X.R.rows[0], G = X.g, lv = G && G.lad, nx = lv ? lv.levels.filter(function (x) { return !x.done })[0] : null, dn = lv ? lv.levels.length - lv.levels.filter(function (x) { return !x.done }).length : 0;
          return '<p class="sub notranslate" style="margin:6px 0 0;font-weight:800;color:#e6edf8">' + (g0 ? '🏆 ' + esc(String(g0.t || '').replace(/<[^>]*>/g, '')) + ' · ' + (g0.pct || 0) + '%' : (lv ? '🪜 ' : '🎯 ') + esc((G && G.text) || '') + (lv ? ' · level ' + dn + ' of ' + lv.levels.length : '')) + '</p>' + (nx ? '<p class="sub" style="margin:2px 0 0;color:#ffd23f;font-weight:700">Next: ' + esc(nx.n) + (nx.by ? ' · by ' + esc(nx.by) : '') + '</p>' : '') + (X.why && X.why !== 'priority' ? '<p class="sub" style="margin:2px 0 0;font-size:12px;color:#ffd23f">🔁 ' + (X.why === 'picked' ? 'You picked this goal' : 'Your ' + X.why + ' reminder of this goal') + '</p>' : '') })() +
        (all ? '' : '<div class="mtr-mk">' + MOCK.slice().sort(function () { return Math.random() - .5 }).slice(0, 5).join('') + '</div><div class="mtr-tl"' + (L.tough ? '' : ' style="background:rgba(243,196,72,.1);border-color:rgba(243,196,72,.45);color:#F3DC97"') + '>' + esc(L.t) + '</div>') +
        '<div class="mtr-tl" style="background:rgba(77,163,255,.1);border-color:rgba(77,163,255,.45);color:inherit;display:flex;gap:8px;align-items:center"><span style="flex:1">🗣 ' + esc(CO.b) + '</span><button type="button" class="btn ghost sm" id="mtrsay" style="flex:none" aria-label="Read it to me">🔊</button></div>' +
        (softNow ? '<p class="sub" style="font-size:12.5px">You skipped 5 check-ins in a row, so I\'ve gone gentle for now. <a href="#" id="mtrsm" style="color:#ffd23f">Make the goal smaller?</a></p>' : '') +
        X.M.map(function (r, i) { return meterHTML(X, r, i) }).join('') +
        '<button class="btn full" id="mtrok" style="margin-top:12px">' + (logged || all ? '✅ Done, back to my day' : open ? 'Close' : '🔒 Log something to close this') + '</button>' +
        (logged || all || open ? '' : '<button type="button" class="btn ghost full" id="mtresc" data-esc="1" style="margin-top:10px">🚶 I\'m walking away from this one</button>') +
        '<div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap">' + (X.ids && X.ids.length > 1 ? '<button class="btn ghost sm" id="mtrnx" style="flex:1 1 100%">⇄ My next goal (' + X.ids.length + ' goals)</button>' : '') + '<button class="btn ghost sm" id="mtrset" style="flex:1">😤 Tough love: ' + (c.tl.on && c.tl.ok ? (c.tl.soft ? 'soft' : 'on') : 'off') + '</button><button class="btn ghost sm" id="mtrtm" style="flex:1">⏰ ' + c.times.join(' · ') + '</button></div></div>';
      wire(o, D, k, X, function () { logged = 1; S[slot] = 'log'; draw() });
      // the big button saves every number typed or set with − / ＋, then closes (Sam, 16 Dec 2026)
      var pend = function () { return [].filter.call(o.querySelectorAll('[data-mtv]'), function (inp) { var r = X.M[+inp.getAttribute('data-mtv')]; return r && r.lg !== 'deal' && (+String(inp.value).replace(/[^\d.]/g, '') || 0) > 0 }) };
      var lab = function () { var n = pend().length, b = o.querySelector('#mtrok'); if (!b) return; b.textContent = n ? '✓ Log ' + (n === 1 ? 'this number' : 'these ' + n + ' numbers') + ' & close' : logged || all ? '✅ Done, back to my day' : open ? 'Close' : '🔒 Log something to close this' };
      o.addEventListener('input', lab); o.addEventListener('mtrchg', lab); lab();
      o.querySelector('#mtrok').onclick = function () { var P = pend();
        if (P.length) { P.forEach(function (inp) { addLog(D, X, X.M[+inp.getAttribute('data-mtv')], +String(inp.value).replace(/[^\d.]/g, '') || 0) }); logged = 1; if (window.DIAL && DIAL.dock) try { DIAL.dock(D, k) } catch (e) {} if (window.FX && FX.tick) try { FX.tick() } catch (e) {} }
        if (!logged && !all && open) { o.remove(); return }
        if (!logged && !all) { var b = this; b.animate && b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 }); b.textContent = '👆 Set a number with ＋ first'; setTimeout(lab, 1600); return }
        S[slot] = S[slot] || 'log'; if (k.save) k.save(); o.remove(); if (k.go && document.body.classList.contains('thome')) k.go('home') };
      [].forEach.call(o.querySelectorAll('[data-esc]'), function (e1) { e1.onclick = function (e) { e.preventDefault(); if (open) { o.remove(); return }   // opened by me (a box or the goal): just close, no walk-off (Sam, 16 Dec 2026)
        S[slot] = 'esc'; c.miss = (+c.miss || 0) + 1; if (c.miss >= 5 && c.tl.on) c.tl.soft = 1; if (k.save) k.save(); o.remove(); escape(X, D) }; });   // ✕ at the top or the button at the bottom (Sam, 16 Dec 2026)
      var e3 = o.querySelector('#mtrsay'); if (e3) e3.onclick = function (e) { e.stopPropagation(); said = 1; speak(CO.b) };
      var e2 = o.querySelector('#mtrsm'); if (e2) e2.onclick = function (e) { e.preventDefault(); o.remove(); k.go('plan') };
      var nx2 = o.querySelector('#mtrnx'); if (nx2) nx2.onclick = function () { var i = X.ids.indexOf(X.gid); window.__mtrSel = X.ids[(i + 1) % X.ids.length]; L = line(D, rows(D) || X); draw() };
      o.querySelector('#mtrset').onclick = function () { setup(D, k, draw) };
      o.querySelector('#mtrtm').onclick = function () { times(D, k, draw) };
    };
    draw();
  }
  // skipping costs 30 seconds: the duck walks off, then a tortoise (or a snail, a sloth…) crawls across the screen
  function escape(X, D) {
    var e = document.createElement('div'), an = SLOW[Math.floor(Math.random() * SLOW.length)], P = pending(X), s = 30, c = D ? cfg(D) : { tl: {} }, x0 = P[0] || 'your targets';
    var MY = c.tl.on && c.tl.ok ? (c.tl.lines || []).filter(function (l) { return l.on && l.t }).map(function (l) { return fx(l.t, x0) }) : [];   // the lines they wrote and agreed to
    e.className = 'mtr-esc'; e.setAttribute('data-nolt', ''); e.style.background = 'linear-gradient(180deg,#0b1330,#132552)'; e.style.color = '#fff'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Skipped check-in, the app opens in a minute');
    e.innerHTML = '<div class="dk"><i>🦆</i></div><div class="tx"><b>' + an + ' Skipped. Going at this speed?</b><p>' + esc(P.slice(0, 2).join(' · ') || 'Your targets') + ' still waiting.</p><p>' + MOCK.slice().sort(function () { return Math.random() - .5 }).slice(0, 6).join(' ') + '</p>' + (MY.length ? '<div id="mtrmy" style="margin:14px auto 0;max-width:520px;padding:14px 16px;border-radius:16px;background:rgba(255,107,107,.14);border:1px solid rgba(255,107,107,.5);color:#ffe1e1;font:800 17px/1.45 Montserrat,system-ui;transition:opacity .4s">' + esc(MY[0]) + '</div>' : '<p style="color:#F3DC97;font-size:13px">💡 Write your own tough-love reminders in the check-in pop-up: 😤 Tough love.</p>') + '<div class="cd" id="mtrcd2">0:30</div><p style="font-size:13px">Your app opens when ' + (an === '🐌' ? 'the snail' : an === '🦥' ? 'the sloth' : an === '🐨' ? 'the koala' : 'the tortoise') + ' gets across.</p></div><div class="an" style="animation-delay:2.6s"><i>' + an + '</i></div>';
    document.body.appendChild(e);
    var mi = 0, t = setInterval(function () { s--; if (MY.length > 1 && s % 8 === 0) { var my = e.querySelector('#mtrmy'); if (my) { my.style.opacity = '0'; setTimeout(function () { mi = (mi + 1) % MY.length; my.textContent = MY[mi]; my.style.opacity = '1' }, 400) } } var c2 = e.querySelector('#mtrcd2'); if (c2) c2.textContent = '0:' + ('0' + Math.max(0, s)).slice(-2); if (s <= 0) { clearInterval(t); e.style.transition = 'opacity .5s'; e.style.opacity = '0'; setTimeout(function () { e.remove() }, 500) } }, 1000);
  }

  // 😤 tough-love setup: their own answers → 10 lines they tick one by one
  var QS = [['home', 'If you keep skipping, where will you be living in 5 years?', 'Still living wherever you are living now'],
    ['friends', 'What will your friends be doing while you stay stuck?', 'Posting holiday photos from Switzerland and LA'],
    ['eat', 'What will you be eating and spending on?', 'The cheapest takeaway, counting every dirham before payday'],
    ['never', 'What will you never get to do?', 'Not even a weekend trip to the next city'],
    ['who', 'Who will you let down?', 'My parents, who believed I would make it'],
    ['feel', 'How will you feel when you look back?', 'Bitter, tired and full of regret']];
  function you(s) { return String(s || '').replace(/\bI'm\b/g, 'you\'re').replace(/\bI am\b/g, 'you are').replace(/\bI\b/g, 'you').replace(/\bmyself\b/gi, 'yourself').replace(/\bmine\b/gi, 'yours').replace(/\bmy\b/gi, 'your').replace(/\bme\b/gi, 'you').replace(/\bours\b/gi, 'yours').replace(/\bour\b/gi, 'your').replace(/\bwe\b/gi, 'you') }
  function lc(s) { s = String(s || '').trim().replace(/[.!]+$/, ''); return s ? s.charAt(0).toLowerCase() + s.slice(1) : '' }
  function uc(s) { s = String(s || '').trim().replace(/[.!]+$/, ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : '' }
  function gen(a0, own, pr) {
    var a = {}; Object.keys(a0 || {}).forEach(function (q) { a[q] = you(a0[q]) });   // their words, turned to speak to them: "my parents" → "your parents"
    var T = [[['home'], function () { return 'Skip today\'s {X} and you already know where this ends: ' + lc(a.home) + '.' }],
      [['friends'], function () { return 'While you rest, your friends are ' + lc(a.friends).replace(/^posting/, 'posting') + '. You\'ll be watching it on your phone.' }],
      [['eat'], function () { return 'No {X} today means ' + lc(a.eat) + '. Is that the life you want?' }],
      [['never'], function () { return uc(a.never) + '. That\'s the price of skipping {X}.' }],
      [['who'], function () { return 'Think of ' + lc(a.who) + '. Skipping {X} today lets them down.' }],
      [['feel'], function () { return 'Five years from now you\'ll feel ' + lc(a.feel) + ', if today is another excuse.' }],
      [['home', 'friends'], function () { return uc(a.home) + ', while your friends are ' + lc(a.friends) + '. One more skipped day makes it real.' }],
      [['eat', 'never'], function () { return uc(a.eat) + '. ' + uc(a.never) + '. Unless you do the {X} today.' }],
      [['friends', 'feel'], function () { return 'Your friends: ' + lc(a.friends) + '. You: ' + lc(a.feel) + '. The difference is the {X} you skip.' }],
      [['who', 'home'], function () { return 'Do you want ' + lc(a.who).replace(/,.*$/, '') + ' to see you ' + lc(a.home).replace(/^still /, 'still ') + '? Get the {X} done.' }],
      [['never', 'feel'], function () { return 'Everyone else is moving. You? ' + uc(a.never) + ', and ' + lc(a.feel) + '. Move now: {X}.' }],
      [['eat', 'who'], function () { return uc(a.eat) + ' while ' + lc(a.who).replace(/,.*$/, '') + ' keep hoping. Do the {X}.' }]];
    var out = T.filter(function (x) { return x[0].every(function (q) { return String(a[q] || '').trim() }) }).map(function (x) { return x[1]() });
    (own || []).forEach(function (o) { if (o.q && o.a) out.unshift(uc(you(o.q)) + ' ' + uc(you(o.a)) + '. Do the {X}.') });
    // 💛 promises and words from the people who matter (Sam, 14 Dec 2026): reminders that pull, not just push
    var PP = [];
    (pr || []).forEach(function (x) { var P = []; PP.push(P); var w = lc(you(x.w)), W = uc(you(x.w)), p = lc(you(x.p)).replace(/^i will /, '').replace(/^to /, ''), q = String(x.s || '').trim().replace(/^["“]|["”]$/g, '').replace(/[.!]+$/, '');
      if (!w) return;
      if (p) P.push('You promised ' + w + ' you would ' + p + '. {X} today is one more step to keeping it.',
        W + ' is still waiting for the day you ' + p + '. Don\'t make them wait another year: {X}.',
        'Picture ' + w + '\'s face the day you ' + p + '. It starts with {X} today.',
        'Every one of the {X} brings ' + w + ' closer to the promise: you will ' + p + '.',
        'A promise to ' + w + ' is not kept by thinking about it. It\'s kept with {X}.');
      if (q) P.push(W + ' told you: \u201c' + q + '.\u201d Make it true today with {X}.',
        'Remember what ' + w + ' said: \u201c' + q + '.\u201d Don\'t let them be wrong about you.',
        '\u201c' + q + '.\u201d ' + W + ' believed it. Do the {X} and prove them right.') });
    var P = [], more = 1; while (more) { more = 0; PP.forEach(function (L) { if (L.length) { P.push(L.shift()); more = 1 } }) }   // take turns between the people, so every promise gets lines
    // mix: promises first, then the hard lines
    var mix = []; while (P.length || out.length) { if (P.length) mix.push(P.shift()); if (out.length) mix.push(out.shift()); }
    return mix.slice(0, (pr || []).length ? 16 : 10);
  }
  function setup(D, k, done2) {
    css(); var c = cfg(D), t = c.tl, a = t.a = t.a || {}, own = t.own = t.own || [], pr = t.pr = t.pr || [];
    var answered = Object.keys(a).some(function (q) { return String(a[q] || '').trim() }) || pr.length;
    if (answered && !(t.lines && t.lines.length)) { var keep0 = {}; t.lines = gen(a, own, pr).map(function (x) { return { t: x, on: 1 } }) }   // answered before but never finished: rebuild the lines from their answers
    var step = t.lines && t.lines.length ? 2 : t.ok ? 1 : 0;   // already answered → straight to their lines; consent already given → straight to the questions
    var o = document.createElement('div'); o.className = 'ob-wel'; document.body.appendChild(o);
    var close = function () { o.remove(); keepTL(D); if (k.save) k.save(); done2 && done2() };
    var draw = function () {
      var h = '';
      if (step === 0) h = '<div style="text-align:center;font-size:50px">😤</div><h2>Tough-love reminders</h2><p class="sub" style="font-size:14px">At each check-in, if your targets aren\'t done, you\'ll get a line written from <b>your own answers</b>: the life skipping leads to, and the promises you made to the people you love. It\'s meant to sting your pride, not to put anyone down.</p>' +
        '<ul class="sub" style="font-size:13.5px;text-align:left;padding-left:18px"><li>You answer a few questions in your own words.</li><li>I turn them into up to 16 lines. You tick only the ones you agree to receive.</li><li>No bad language, and nothing about other people.</li><li>One tap switches back to gentle. After 5 skipped check-ins in a row, it goes gentle by itself.</li></ul>' +
        '<label style="display:flex;gap:10px;align-items:flex-start;text-align:left;margin:12px 0;font-weight:700"><input type="checkbox" id="mtrok1" style="width:22px;height:22px;flex:none"' + (t.ok ? ' checked' : '') + '> I ask for these hard reminders and give my consent. I can switch them off any time.</label>' +
        '<button class="btn full" id="mtrn">Next: my answers →</button>' + (t.on ? '<button class="btn ghost full sm" id="mtroff" style="margin-top:8px">🌿 Switch to gentle reminders</button>' : '');
      else if (step === 1) h = '<h2>Your own words</h2><p class="sub">Answer what hits home. Skip any you like. Examples are greyed in each box.</p><div class="mtr-q" style="text-align:left">' + QS.map(function (q) { return '<label for="mq_' + q[0] + '">' + esc(q[1]) + '</label><input class="in" id="mq_' + q[0] + '" maxlength="120" value="' + esc(a[q[0]] || '') + '" placeholder="' + esc(q[2]) + '">' }).join('') +
        '<div class="h2" style="font-size:17px;margin:18px 0 0">💛 Promises and words that matter</div><p class="sub" style="font-size:12.5px;margin:2px 0 0">Your parents, your partner, your children, a friend: what did you promise them, and what did they tell you?</p>' +
        [0, 1, 2].map(function (i) { var x = pr[i] || {}; return '<div style="margin-top:10px;padding:10px;border-radius:12px;border:1px solid rgba(243,196,72,.3)"><label for="mp_w' + i + '" style="margin-top:0">Who? ' + (i ? '(optional)' : '') + '</label><input class="in" id="mp_w' + i + '" maxlength="60" value="' + esc(x.w || '') + '" placeholder="' + ['My mother', 'My wife', 'My son'][i] + '">' +
          '<label for="mp_p' + i + '">What did you promise them?</label><input class="in" id="mp_p' + i + '" maxlength="120" value="' + esc(x.p || '') + '" placeholder="' + ['Build her a new house in the village', 'Take her to Switzerland for our 10th anniversary', 'Pay for his university abroad'][i] + '">' +
          '<label for="mp_s' + i + '">What did they tell you? (their words)</label><input class="in" id="mp_s' + i + '" maxlength="140" value="' + esc(x.s || '') + '" placeholder="' + ['Son, I know you will make us proud', 'I believe in you more than anyone', 'Dad, you are my hero'][i] + '"></div>' }).join('') +
        '<label for="mq_oq">Your own question (optional)</label><input class="in" id="mq_oq" maxlength="100" value="' + esc((own[0] || {}).q || '') + '" placeholder="e.g. What will my kids think of me?"><input class="in" id="mq_oa" maxlength="120" style="margin-top:6px" value="' + esc((own[0] || {}).a || '') + '" placeholder="Your answer"></div>' +
        '<button class="btn full" id="mtrn" style="margin-top:12px">Make my 10 lines →</button><button class="btn ghost full sm" id="mtrb" style="margin-top:6px">‹ Back</button>';
      else h = '<h2>' + (t.on ? 'Your tough-love lines' : 'Tick the lines you agree to') + '</h2>'+'<p class="sub">{X} becomes what\'s left to do, e.g. "12 calls today". Edit any line, or write your own.</p><div style="text-align:left">' + (t.lines || []).map(function (l, i) { return '<div class="mtr-ln"><input type="checkbox" data-li="' + i + '"' + (l.on ? ' checked' : '') + ' aria-label="Use line ' + (i + 1) + '"><textarea class="in" data-lt="' + i + '" maxlength="220">' + esc(l.t) + '</textarea></div>' }).join('') +
        '<div class="mtr-ln"><span style="width:22px;flex:none">➕</span><textarea class="in" id="mtrown" maxlength="220" placeholder="Write your own line…"></textarea></div></div>' +
        '<button class="btn full" id="mtrn" style="margin-top:12px">' + (t.on ? '✅ Save my lines' : '✅ Turn on tough love') + '</button><button class="btn ghost full sm" id="mtrb" style="margin-top:6px">‹ Change my answers</button>' + (t.on ? '<button class="btn ghost full sm" id="mtroff" style="margin-top:6px">🌿 Switch to gentle reminders</button>' : '');
      o.innerHTML = '<div class="mtr" style="text-align:center">' + h + '<div class="sub" id="mtrm" style="color:#ff9b9b;min-height:16px;margin-top:6px"></div><div><a href="#" id="mtrx" class="sub" style="color:#9FB2CF">Close</a></div></div>';
      var q = function (s) { return o.querySelector(s) }, msg = function (s) { q('#mtrm').textContent = s };
      q('#mtrx').onclick = function (e) { e.preventDefault(); close() };
      if (step === 1) [].forEach.call(o.querySelectorAll('input.in'), function (inp) { inp.addEventListener('input', function () { QS.forEach(function (x) { var e2 = q('#mq_' + x[0]); if (e2) a[x[0]] = e2.value.trim() }); var P2 = [0, 1, 2].map(function (i) { var w = q('#mp_w' + i); return w ? { w: w.value.trim(), p: q('#mp_p' + i).value.trim(), s: q('#mp_s' + i).value.trim() } : null }).filter(function (x) { return x && x.w && (x.p || x.s) }); t.pr = pr = P2; keepTL(D); if (k.save) k.save() }) });   // every answer is kept as they type
      if (q('#mtrb')) q('#mtrb').onclick = function () { step--; draw() };
      if (q('#mtroff')) q('#mtroff').onclick = function () { t.on = 0; close() };
      q('#mtrn').onclick = function () {
        if (step === 0) { if (!q('#mtrok1').checked) return msg('Tick the consent box to go on.'); t.ok = new Date().toISOString().slice(0, 10); step = 1; return draw() }
        if (step === 1) { var bad = 0; QS.forEach(function (x) { var v = q('#mq_' + x[0]).value.trim(); if (BAD.test(v)) bad = 1; a[x[0]] = v }); var oq = q('#mq_oq').value.trim(), oa = q('#mq_oa').value.trim(); if (BAD.test(oq + ' ' + oa)) bad = 1;
          if (bad) return msg('Keep it clean: no bad language, please.'); t.own = own = oq && oa ? [{ q: oq, a: oa }] : [];
          t.pr = pr = [0, 1, 2].map(function (i) { return { w: q('#mp_w' + i).value.trim(), p: q('#mp_p' + i).value.trim(), s: q('#mp_s' + i).value.trim() } }).filter(function (x) { return x.w && (x.p || x.s) });
          if (pr.some(function (x) { return BAD.test(x.w + ' ' + x.p + ' ' + x.s) })) return msg('Keep it clean: no bad language, please.');
          var L = gen(a, own, pr); if (L.length < 1) return msg('Answer at least one question, or add one promise.'); var keep = {}; (t.lines || []).forEach(function (l) { keep[l.t] = l.on }); t.lines = L.map(function (x) { return { t: x, on: keep[x] != null ? keep[x] : 1 } }); step = 2; return draw() }
        var bad2 = 0; [].forEach.call(o.querySelectorAll('[data-lt]'), function (x) { var i = +x.getAttribute('data-lt'); t.lines[i].t = x.value.trim().slice(0, 220); if (BAD.test(t.lines[i].t)) bad2 = 1 }); [].forEach.call(o.querySelectorAll('[data-li]'), function (x) { t.lines[+x.getAttribute('data-li')].on = x.checked ? 1 : 0 });
        var ow = q('#mtrown').value.trim(); if (BAD.test(ow)) bad2 = 1; if (bad2) return msg('Keep it clean: no bad language, please.'); if (ow) t.lines.push({ t: ow, on: 1 });
        if (!t.lines.some(function (l) { return l.on && l.t })) return msg('Tick at least one line.');
        t.on = 1; t.soft = 0; c.miss = 0; close(); if (window.FX && FX.win) FX.win('Tough love is on 😤', 'Check-ins at ' + c.times.join(', '));
      };
    };
    draw();
  }
  function times(D, k, done2) {
    var c = cfg(D), o = document.createElement('div'); o.className = 'ob-wel'; document.body.appendChild(o);
    o.innerHTML = '<div style="text-align:left"><h2 style="text-align:center">⏰ My 3 check-ins</h2><p class="sub" style="text-align:center">A pop-up in the app and a notification on your phone, if your targets aren\'t done yet.</p>' + [0, 1, 2].map(function (i) { return '<label class="lbl" for="mtt' + i + '">Check-in ' + (i + 1) + '</label><input class="in" type="time" id="mtt' + i + '" value="' + esc(c.times[i] || '') + '">' }).join('') +
      '<label style="display:flex;gap:10px;align-items:center;margin-top:12px;font-weight:700"><input type="checkbox" id="mtton" style="width:22px;height:22px"' + (c.on ? ' checked' : '') + '> Show today\'s meters and check-ins</label><button class="btn full" id="mttok" style="margin-top:12px">Save</button><div style="text-align:center;margin-top:8px"><a href="#" id="mttx" class="sub" style="color:#9FB2CF">Cancel</a></div></div>';
    o.querySelector('#mttx').onclick = function (e) { e.preventDefault(); o.remove() };
    o.querySelector('#mttok').onclick = function () { var T = [0, 1, 2].map(function (i) { return o.querySelector('#mtt' + i).value }).filter(Boolean).sort(); c.times = T.length ? T : ['10:00', '13:00', '16:00']; c.on = o.querySelector('#mtton').checked ? 1 : 0; c.seen = {}; if (k.save) k.save(); o.remove(); if (window.PLPUSHPLAN) PLPUSHPLAN(1); done2 && done2() };
  }
  // 🗣 SamAI's short spoken check-in (Sam, 16 Dec 2026): 1st check-in "time to start your calls", the middle ones
  // "25 calls, only 5 done, update me", the last one the day's report; read aloud in the app and sent as the notification
  function coach(D, X, slot, fresh) {
    var c = cfg(D), n = c.times.length, nm = (window.PLFIRST && PLFIRST()) || '', h = new Date().getHours(), at = c.times[slot] || '', hh = +String(at).slice(0, 2); if (!isNaN(hh) && at) h = hh;
    var hi = 'Hi' + (nm ? ' ' + nm : '') + ', good ' + (h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening') + '. ';
    var ct = function (r) { var t = String((r.nm || '') + ' ' + (r.u || '')).toLowerCase(); return r.lg === 'q' || /call/.test(t) ? 'call' : /whats|sms|e-?mail|message/.test(t) ? 'msg' : /follow/.test(t) ? 'fu' : /referr/.test(t) ? 'ref' : /meet|viewing/.test(t) ? 'meet' : r.lg === 'deal' || /deal/.test(t) ? 'deal' : '' };
    var M = X.M.filter(function (r) { return r.v != null && r.of > 0 }), v = function (r) { return fresh && r.k === 'd' ? 0 : +r.v || 0 }, call = M.filter(function (r) { return ct(r) === 'call' && r.k === 'd' })[0], lead = call || M.filter(function (r) { return r.k === 'd' })[0] || M[0];
    var nmu = function (r, q) { return f(q) + ' ' + nU(q, unit(X.R, r)) };
    if (!lead) return { t: '⏰ Check-in time', b: hi + 'Time to log what you have done today.' };
    if (slot <= 0) return { t: (lead === call ? '📞 ' : '⏰ ') + (nm || 'Hey') + ', time to start' + (lead === call ? ' your calls' : ''), b: hi + 'It\'s time to start' + (lead === call ? ' your calls' : '') + '. Today\'s target: ' + nmu(lead, lead.of) + (v(lead) ? ', ' + f(v(lead)) + ' done so far' : '') + '. Let\'s go.' };
    if (slot < n - 1) { var dn = v(lead), lf = Math.max(0, Math.ceil(lead.of - dn));
      return { t: (lead === call ? '📞 ' : '⏰ ') + f(dn) + ' of ' + nmu(lead, lead.of) + ' so far', b: hi + (lf ? 'Your target is ' + nmu(lead, lead.of) + (dn ? ' and only ' + f(dn) + ' ' + (dn === 1 ? 'is' : 'are') + ' done so far' : ' and none are logged yet') + '. Can you update how many you\'ve done till now?' : 'All ' + nmu(lead, lead.of) + ' done. Brilliant. Keep it going.') } }
    var parts = M.filter(function (r) { return r.k === 'd' }).slice(0, 4).map(function (r) { return f(v(r)) + ' of ' + nmu(r, r.of) }), miss = M.filter(function (r) { return r.k === 'd' && v(r) < r.of }).length;
    return { t: '📋 Today\'s report' + (nm ? ', ' + nm : ''), b: hi + 'Here\'s your day: ' + (parts.join(', ') || 'nothing logged yet') + '. ' + (miss ? 'Log anything you\'ve missed before the day ends.' : 'Everything done today. Well done.') };
  }
  function speak(t, onStart) { try { if (!window.speechSynthesis || !t) return false; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); if (onStart) u.onstart = onStart; var V = speechSynthesis.getVoices() || [], pk = V.filter(function (x) { return /en[-_](GB|US|AU|IN)/i.test(x.lang) && /Daniel|Google UK English Male|Samantha|Karen|Google US English/i.test(x.name) })[0] || V.filter(function (x) { return /^en/i.test(x.lang) })[0]; if (pk) u.voice = pk; u.rate = 1; u.pitch = 1; speechSynthesis.speak(u); return true } catch (e) { return false } }
  // the notification reads like the goal strip at the bottom of the app (Sam, 14 Dec 2026):
  // title "🏆 4% · 📅 1/1 ✅ · 🗓️ 0/1 · 📞 2/10", body "24,376 of 600,000 · 1 meeting left · 8 calls left"
  function strip(X, fresh) {
    var R = X.R, g0 = R.rows[0], T = g0 ? ['🏆 ' + (g0.pct || 0) + '%'] : [], B = g0 ? [f(g0.v || 0) + ' of ' + f(g0.of || 0)] : [];
    X.M.forEach(function (r) { if (r.v == null || !(r.of > 0)) return; var v = fresh && r.k === 'd' ? 0 : r.v, l = Math.max(0, Math.ceil(r.of - v)), u = unit(R, r);
      T.push(r.ic + ' ' + f(v) + '/' + f(r.of) + (l ? '' : ' ✅')); B.push(l ? (u === 'AED' ? 'AED ' + f(l) : f(l) + ' ' + nU(l, u)) + ' left' : u.replace(/^./, function (c) { return c.toUpperCase() }) + ' done') });
    return { t: T.slice(0, 5).join(' · '), b: B.join(' · ') };   // title: the strip's first boxes (a notification title only fits ~5)
  }
  // 🔔 phone notifications for the check-ins (today and tomorrow), built when the app goes to the background
  function pushList(D) {
    var c = cfg(D), X = rows(D), out = []; if (!c.on || !X || !X.M.length) return out; var now = Date.now();
    for (var dd = 0; dd < 2; dd++) { var dt = new Date(); dt.setDate(dt.getDate() + dd); var ds = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2);
      if (window.PLM && PLM.isWork && !PLM.isWork(D, dt)) continue;   // no check-in reminders on days off
      c.times.forEach(function (tm, i) { var at = new Date(ds + 'T' + tm + ':00').getTime(); if (at < now + 60000) return; if (dd === 0 && (c.seen[ds] || {})[i]) return;
        var P = dd === 0 ? pending(X) : X.M.map(function (r) { return f(r.of) + ' ' + nU(+r.of, unit(X.R, r)) + ' ' + per(r) }); if (dd === 0 && !P.length) return;
        var cc = coach(D, X, i, dd > 0), st = strip(X, dd > 0); out.push({ id: 'mtr_' + i + '_' + ds, at: at, title: cc.t, body: cc.b + '\n' + st.t, tab: 'home' }) }) }
    return out;
  }
  window.METER = { rows: rows, home: home, check: check, pop: pop, pushList: pushList, setup: setup, strip: function (D) { var X = rows(D); return X ? strip(X) : null } };
})();
