/* 🤝 Broker / Agent · the LEAD → DEAL cycle (Sam, 15 Dec 2026).
   L-E-A-D then D-E-A-L: eight steps from a new name to a closed deal and a happy client who refers the next one.
   Leads live in D.leads = [{ id, n, ph, stg (0–7), st ('meeting'|'nurturing'|'deal'|'lost'), last, g (goal id), at, up, h: [{ d, stg, st, t }] }] */
(function () {
  var STEPS = [
    ['L', 'Locate', 'Find the lead: portal, referral, social media, event, walk-in or cold call.', '#5aa0ff'],
    ['E', 'Engage', 'First contact fast (within the hour): call, WhatsApp, introduce yourself.', '#3ce6d2'],
    ['A', 'Assess', 'Qualify: budget, cash or mortgage, timeline, purpose (live or invest), decision maker.', '#9fe3c8'],
    ['D', 'Discover', 'Meeting or viewing: show matching projects and units, learn what they really want.', '#ffd23f'],
    ['D', 'Decide', 'Proposal and offer: unit, price, payment plan, ROI; handle objections.', '#ff9f43'],
    ['E', 'Execute', 'Book it: EOI or reservation, deposit, documents, sign the SPA.', '#ff7a8a'],
    ['A', 'Approve', 'Registration: Oqood / DLD, commission invoice raised and paid.', '#c58bff'],
    ['L', 'Look after', 'After-sale care: payment reminders, handover, renting or resale, ask for referrals.', '#d4af37']
  ];
  var ST = [['meeting', '🤝 Meeting', '#ffd23f'], ['nurturing', '🌱 Nurturing', '#3ce6d2'], ['deal', '✅ Deal', '#2ecc71'], ['lost', '✖ Lost', '#ff7a8a']];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var td = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  var nice = function (d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) } catch (e) { return d } };
  function goals(D) {   // numbered like the goal cards: GOAL 1 is the main goal, then the others still open
    var L = [], add = function (id, g) { if (g && !g.done && String(g.text || '').trim()) L.push({ id: id, g: g }) };
    add('main', D.goal); var G = window.ONB && ONB.gclean ? ONB.gclean(D) : (D.goals || []); (G || []).forEach(function (g) { add(g.id, g) });
    return L.map(function (x, i) { return { id: x.id, no: i + 1, t: String(x.g.text || '') } });
  }
  function newId(D) { var d = new Date(), base = 'L' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + '-', n = (D.leads || []).length + 1, id;
    do { id = base + String(n).padStart(4, '0'); n++ } while ((D.leads || []).some(function (x) { return x.id === id })); return id }
  function pie(L) {   // donut: active leads (not lost) by step; with no leads, the eight steps in equal parts
    var act = L.filter(function (x) { return x.st !== 'lost' }), cnt = STEPS.map(function (s, i) { return act.filter(function (x) { return (+x.stg || 0) === i }).length }), tot = cnt.reduce(function (a, b) { return a + b }, 0), demo = !tot;
    var vals = demo ? STEPS.map(function () { return 1 }) : cnt, sum = vals.reduce(function (a, b) { return a + b }, 0), a0 = -Math.PI / 2, R = 92, r = 56, cx = 110, cy = 110, out = '';
    vals.forEach(function (v, i) { if (!v) return; var a1 = a0 + v / sum * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, p = function (rr, a) { return (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2) };
      if (v === sum) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((R + r) / 2) + '" fill="none" stroke="' + STEPS[i][3] + '" stroke-width="' + (R - r) + '"/>';
      else out += '<path d="M ' + p(R, a0) + ' A ' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p(R, a1) + ' L ' + p(r, a1) + ' A ' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p(r, a0) + ' Z" fill="' + STEPS[i][3] + '" stroke="#0b1530" stroke-width="1.5"/>';
      var am = (a0 + a1) / 2; out += '<text x="' + (cx + (R + r) / 2 * Math.cos(am)).toFixed(1) + '" y="' + (cy + (R + r) / 2 * Math.sin(am) + 5).toFixed(1) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0b1530">' + STEPS[i][0] + '</text>'; a0 = a1 });
    out += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="' + (demo ? 15 : 26) + '" font-weight="900" fill="currentColor">' + (demo ? 'LEAD →' : tot) + '</text><text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="' + (demo ? 15 : 11) + '" font-weight="800" fill="currentColor">' + (demo ? 'DEAL' : 'active leads') + '</text>';
    return { svg: '<svg viewBox="0 0 220 220" style="width:100%;max-width:240px;display:block;margin:0 auto">' + out + '</svg>', cnt: cnt, demo: demo };
  }
  // ⏰ follow-ups (Sam, 15 Dec 2026): every open lead tied to a goal is followed up every 2–3 days
  var dd = function (a) { var t = new Date(td() + 'T12:00:00'), x = new Date(String(a) + 'T12:00:00'); return Math.round((t - x) / 864e5) };
  function due(D, gid) { return (Array.isArray(D.leads) ? D.leads : []).filter(function (x) { return x.g && (!gid || x.g === gid) && (x.st === 'meeting' || x.st === 'nurturing') && dd(x.fu || x.up || x.at || td()) >= 2 }).sort(function (a, b) { return dd(b.fu || b.up || b.at) - dd(a.fu || a.up || a.at) }) }
  function setSt(D, x, st, note) { x.st = st; if (st === 'deal' && +x.stg < 5) x.stg = 5; x.up = x.fu = td(); x.h = x.h || []; x.h.push({ d: td(), stg: +x.stg || 0, st: st, t: note || 'Followed up' }); if (x.h.length > 60) x.h.splice(0, x.h.length - 60) }
  function fuHTML(D, list, small) { return list.map(function (x) { var n = dd(x.fu || x.up || x.at), s = STEPS[+x.stg || 0];
      return '<div class="li" style="display:block" data-fu="' + esc(x.id) + '"><div style="display:flex;gap:8px;align-items:center"><span style="flex:none;width:28px;height:28px;border-radius:8px;background:' + s[3] + ';color:#0b1530;font:900 14px Montserrat,system-ui;display:grid;place-items:center">' + s[0] + '</span><span style="flex:1;min-width:0"><b style="color:#fff">' + esc(x.n) + '</b> <small class="sub">' + esc(x.id) + '</small><br><small style="color:' + (n >= 3 ? '#ff8a80' : '#ffd23f') + ';font-weight:800">⏰ ' + n + ' days since the last follow-up</small>' + (x.last ? '<br><small class="sub">💬 ' + esc(x.last) + '</small>' : '') + '</span>' + (x.ph ? '<a class="btn ghost sm" href="https://wa.me/' + esc(String(x.ph).replace(/[^\d]/g, '')) + '" target="_blank" rel="noopener" style="flex:none;padding:5px 8px;min-height:0">💬</a>' : '') + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">' + [['done', '✓ Followed up']].concat(ST.map(function (t) { return [t[0], t[1]] })).map(function (b) { return '<button class="btn ' + (b[0] === 'done' ? '' : 'ghost ') + 'sm" data-fs="' + b[0] + '" style="flex:1 1 auto;padding:5px 8px;min-height:0;font-size:11.5px;white-space:nowrap">' + b[1] + '</button>' }).join('') + '</div></div>' }).join('') }
  function wireFu(el, D, k, after) { [].forEach.call(el.querySelectorAll('[data-fu]'), function (row) { var x = (D.leads || []).filter(function (y) { return y.id === row.getAttribute('data-fu') })[0]; if (!x) return;
      [].forEach.call(row.querySelectorAll('[data-fs]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); var v = b.getAttribute('data-fs'); setSt(D, x, v === 'done' ? x.st : v); k.save(); if (window.FX && FX.win) FX.win('✅ ' + x.n, v === 'done' ? 'Next follow-up in 2–3 days' : 'Status: ' + ST.filter(function (t) { return t[0] === v })[0][1]); after && after() } }) }) }
  function render(D, k) {
    var L = D.leads = Array.isArray(D.leads) ? D.leads : [], G = goals(D), gno = function (id) { var x = G.filter(function (y) { return y.id === id })[0]; return x ? x.no : '' };
    var mk = function (html) { var c = document.createElement('section'); c.className = 'card'; c.innerHTML = html; return c };
    var P = pie(L), sc = ST.map(function (s) { return L.filter(function (x) { return x.st === s[0] }).length }), conv = L.length ? Math.round(sc[2] / L.length * 100) : 0;
    // 1 · the cycle with its pie chart
    var c1 = mk('<div class="h2">🔄 LEAD → DEAL · my sale cycle</div><p class="sub">Every name goes through 8 steps. The chart shows where your leads are right now' + (P.demo ? ' (empty until you add your first lead).' : '.') + '</p>' + P.svg +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0">' + ST.map(function (s, i) { return '<div class="stat" style="text-align:center;padding:8px 4px"><b style="color:' + s[2] + ';font-size:18px">' + sc[i] + '</b><small style="display:block;font-size:10.5px">' + s[1] + '</small></div>' }).join('') + '</div>' +
      '<p class="sub" style="text-align:center;font-size:12.5px">' + L.length + ' lead' + (L.length === 1 ? '' : 's') + ' · <b style="color:#3ce6d2">' + conv + '%</b> became deals</p>' +
      '<div class="lbl" style="margin-top:10px">L-E-A-D · win the client</div>' + STEPS.slice(0, 4).map(row).join('') + '<div class="lbl" style="margin-top:10px">D-E-A-L · close and keep the client</div>' + STEPS.slice(4).map(row).join(''));
    function row(s, i0) { var i = STEPS.indexOf(s), n = P.demo ? '' : '<b style="color:#fff;margin-left:auto;padding-left:8px">' + P.cnt[i] + '</b>'; return '<div class="pt-row" style="align-items:flex-start;gap:10px"><span style="flex:none;width:30px;height:30px;border-radius:9px;background:' + s[3] + ';color:#0b1530;font:900 15px Montserrat,system-ui;display:grid;place-items:center">' + s[0] + '</span><span style="flex:1;min-width:0"><b style="color:#fff">' + (i + 1) + '. ' + s[1] + '</b><br><small class="sub">' + s[2] + '</small></span>' + n + '</div>' }
    // 2 · the form
    var ed = window.__leadEd ? L.filter(function (x) { return x.id === window.__leadEd })[0] : null, cur = ed || { id: newId(D), stg: 0, st: 'nurturing', g: (G[0] || {}).id || '' };
    var c2 = mk('<div class="h2" id="ldform">' + (ed ? '✏️ Update lead' : '➕ New lead') + '</div>' +
      '<label class="lbl" for="ld_n">Name</label><input class="in" id="ld_n" maxlength="80" placeholder="Client name" value="' + esc(cur.n || '') + '">' +
      '<label class="lbl" for="ld_id">Lead ID</label><input class="in" id="ld_id" value="' + esc(cur.id) + '" readonly style="opacity:.85;font-weight:800;letter-spacing:.05em">' +
      '<label class="lbl" for="ld_p">Phone or WhatsApp (optional)</label><input class="in" id="ld_p" inputmode="tel" maxlength="30" placeholder="+971…" value="' + esc(cur.ph || '') + '">' +
      '<label class="lbl" for="ld_l">What\'s the last status?</label><input class="in" id="ld_l" maxlength="200" placeholder="e.g. Sent payment plan, calling back Thursday" value="' + esc(cur.last || '') + '">' +
      '<label class="lbl" for="ld_s">Step in the cycle</label><select class="sel" id="ld_s">' + STEPS.map(function (s, i) { return '<option value="' + i + '"' + (+cur.stg === i ? ' selected' : '') + '>' + s[0] + ' · ' + (i + 1) + '. ' + s[1] + '</option>' }).join('') + '</select>' +
      '<label class="lbl">Status</label><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px" id="ld_st">' + ST.map(function (s) { return '<button class="btn ' + (cur.st === s[0] ? '' : 'ghost ') + 'sm" data-ls="' + s[0] + '" style="padding:8px 2px;font-size:12px;white-space:normal">' + s[1] + '</button>' }).join('') + '</div>' +
      '<label class="lbl" for="ld_g">Goal No.</label><select class="sel" id="ld_g"><option value="">No goal</option>' + G.map(function (g) { return '<option value="' + esc(g.id) + '"' + (cur.g === g.id ? ' selected' : '') + '>Goal ' + g.no + ' · ' + esc(g.t.slice(0, 46)) + '</option>' }).join('') + '</select>' +
      '<div class="grid2" style="margin-top:12px"><button class="btn" id="ld_sv">' + (ed ? '💾 Save changes' : '➕ Add lead') + '</button>' + (ed ? '<button class="btn ghost" id="ld_cx">Cancel</button>' : '<span></span>') + '</div>' + (ed ? '<button class="btn ghost sm full" id="ld_dl" style="margin-top:8px;color:#ff8a80">🗑️ Delete this lead</button>' : '') + '<p class="sub" id="ld_m" style="min-height:16px;font-size:12px"></p>');
    var st0 = cur.st; [].forEach.call(c2.querySelectorAll('[data-ls]'), function (b) { b.onclick = function () { st0 = b.getAttribute('data-ls'); [].forEach.call(c2.querySelectorAll('[data-ls]'), function (x) { x.classList.toggle('ghost', x !== b) }) } });
    c2.querySelector('#ld_sv').onclick = function () {
      var q = function (s) { return c2.querySelector(s).value.trim() }, n = q('#ld_n'); if (!n) { c2.querySelector('#ld_m').textContent = 'Type the client\'s name first.'; return }
      var stg = +q('#ld_s') || 0, x = ed || { id: cur.id, at: td(), h: [] }, chg = !ed || +x.stg !== stg || x.st !== st0 || (x.last || '') !== q('#ld_l');
      x.n = n; x.ph = q('#ld_p'); x.last = q('#ld_l'); x.g = q('#ld_g'); if (st0 === 'deal' && stg < 5) stg = 5; x.stg = stg; x.st = st0; x.up = td(); if (chg) x.fu = td();
      if (chg) { x.h = x.h || []; x.h.push({ d: td(), stg: stg, st: st0, t: x.last }); if (x.h.length > 60) x.h.splice(0, x.h.length - 60) }
      if (!ed) L.unshift(x); window.__leadEd = null; k.save(); if (window.FX && FX.win) FX.win(ed ? '💾 Lead updated' : '➕ Lead ' + x.id + ' added', STEPS[stg][1] + ' · ' + ST.filter(function (s) { return s[0] === st0 })[0][1]); k.go('port')
    };
    if (ed) c2.querySelector('#ld_cx').onclick = function () { window.__leadEd = null; k.go('port') };
    if (ed) c2.querySelector('#ld_dl').onclick = function () { if (!confirm('Delete ' + ed.n + ' (' + ed.id + ')? This can\'t be undone.')) return; D.leads = L.filter(function (x) { return x !== ed }); window.__leadEd = null; k.save(); k.go('port') };
    // 3 · the list
    var F = window.__leadF || 'all', LL = L.filter(function (x) { return F === 'all' || x.st === F });
    var c3 = mk('<div class="h2">📋 My leads</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">' + [['all', 'All ' + L.length]].concat(ST.map(function (s, i) { return [s[0], s[1] + ' ' + sc[i]] })).map(function (f) { return '<button class="btn ' + (F === f[0] ? '' : 'ghost ') + 'sm" data-lf="' + f[0] + '" style="padding:5px 10px;min-height:0;font-size:12px">' + f[1] + '</button>' }).join('') + '</div>' +
      (LL.length ? LL.map(function (x) { var s = STEPS[+x.stg || 0], t = ST.filter(function (y) { return y[0] === x.st })[0] || ST[1], no = gno(x.g);
        return '<div class="li" style="display:block;cursor:pointer" data-le="' + esc(x.id) + '"><div style="display:flex;gap:10px;align-items:center"><span style="flex:none;width:34px;height:34px;border-radius:10px;background:' + s[3] + ';color:#0b1530;font:900 16px Montserrat,system-ui;display:grid;place-items:center">' + s[0] + '</span><span style="flex:1;min-width:0"><b style="color:#fff">' + esc(x.n) + '</b> <small class="sub">' + esc(x.id) + '</small><br><small class="sub">' + (+x.stg + 1) + '. ' + s[1] + (no ? ' · Goal ' + no : '') + ' · ' + nice(x.up || x.at) + '</small></span><span style="flex:none;font-size:11.5px;font-weight:800;color:' + t[2] + '">' + t[1] + '</span></div>' + (x.last ? '<small class="sub" style="display:block;margin:4px 0 0 44px">💬 ' + esc(x.last) + '</small>' : '') + '</div>' }).join('') : '<p class="sub">' + (L.length ? 'No leads with this status.' : 'No leads yet. Add your first one above.') + '</p>') +
      (L.length ? '<p class="sub" style="font-size:12px;margin-top:6px">Tap a lead to update its step, status or last status.</p>' : ''));
    [].forEach.call(c3.querySelectorAll('[data-lf]'), function (b) { b.onclick = function () { window.__leadF = b.getAttribute('data-lf'); k.go('port') } });
    [].forEach.call(c3.querySelectorAll('[data-le]'), function (b) { b.onclick = function () { window.__leadEd = b.getAttribute('data-le'); k.go('port'); setTimeout(function () { var f = document.getElementById('ldform'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 250) } });
    var DU = due(D), c0 = null;
    if (DU.length) { c0 = mk('<div class="h2">⏰ Follow up today · ' + DU.length + '</div><p class="sub">Leads linked to a goal are followed up every 2–3 days. Tap what happened.</p>' + fuHTML(D, DU)); wireFu(c0, D, k, function () { k.go('port') }) }
    return (c0 ? [c0] : []).concat([c1, c2, c3]);
  }
  window.LEADS = { render: render, steps: STEPS, due: due, fuHTML: fuHTML, wireFu: wireFu };
})();
