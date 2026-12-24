/* 🗓️ My Renewals (Sam, 25 Dec 2026): every UAE expiry date in one list, with reminders before anything runs out.
   Uses the same list as Money › My safety net › Documents that expire (D.grow.docs), so nothing is entered twice.
   Only the name, type, whose it is, the expiry date and the reminder days are kept: never document numbers or photos. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var D, k, L;
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var td = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var days = function (a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5) };
  var addY = function (s, y) { var d = new Date((s || td()) + 'T12:00:00'); d.setFullYear(d.getFullYear() + y); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var nice = function (s) { var d = new Date(s + 'T12:00:00'); return isNaN(d) ? esc(s) : d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear() };
  var uid = function () { return 'r' + Math.random().toString(36).slice(2, 9) };
  // type, icon, name, group, typical years (only a suggestion for the "Renewed" button), where people usually renew
  var T = [['visa', '🛂', 'Residence visa', 'people', 2, 'ICP or GDRFA, or your company PRO'], ['eid', '🪪', 'Emirates ID', 'people', 2, 'ICP app or a typing centre'], ['passport', '📘', 'Passport', 'people', 10, 'Your embassy or consulate'],
    ['golden', '🌟', 'Golden Visa', 'people', 10, 'ICP or GDRFA'], ['dl', '🚘', 'Driving licence', 'people', 1, 'RTA or your emirate\'s police app'], ['health', '🏥', 'Health insurance', 'people', 1, 'Your insurer or employer'],
    ['mulkiya', '🚙', 'Car registration', 'car', 1, 'RTA app, after the car test'], ['carins', '🛡️', 'Car insurance', 'car', 1, 'Your insurer (needed before registration)'],
    ['tenancy', '🏠', 'Tenancy contract / Ejari', 'home', 1, 'Your landlord or agent, then Ejari'], ['homeins', '🏡', 'Home insurance', 'home', 1, 'Your insurer'],
    ['trade', '🏢', 'Trade licence', 'work', 1, 'Your licensing authority or free zone'], ['other', '📄', 'Something else', 'other', 1, '']];
  var TI = {}; T.forEach(function (t) { TI[t[0]] = t });
  var G = { people: ['👨‍👩‍👧', 'Family & ID'], car: ['🚙', 'Car'], home: ['🏠', 'Home'], work: ['🏢', 'Business'], other: ['📄', 'Other'] };
  var RM = [90, 60, 30, 14, 7, 1];
  // guess a type for entries saved before this app (name only)
  function guess(n) { n = String(n || '').toLowerCase(); return /emirates|eid\b|\bid\b/.test(n) ? 'eid' : /golden/.test(n) ? 'golden' : /visa|residen/.test(n) ? 'visa' : /passport/.test(n) ? 'passport' : /driv|licen[cs]e.*driv/.test(n) ? 'dl' : /health|medical/.test(n) ? 'health' : /mulkiya|car reg|registration/.test(n) ? 'mulkiya' : /car.*insur|motor/.test(n) ? 'carins' : /tenan|ejari|lease|rent/.test(n) ? 'tenancy' : /home.*insur|property insur/.test(n) ? 'homeins' : /trade|licen/.test(n) ? 'trade' : 'other' }
  function list() { var g = D.grow = D.grow || {}; L = g.docs = g.docs || []; L.forEach(function (x) { if (!x.id) x.id = uid(); if (!x.t) x.t = guess(x.n); if (!x.rm) x.rm = [60, 30, 7] }); return L }
  function left(x) { return days(td(), x.exp) }
  function st(n) { return n < 0 ? 'exp' : n <= 30 ? 'soon' : n <= 90 ? 'next' : 'ok' }
  var SC = { exp: '#FF8FA3', soon: '#FFD166', next: '#93C5FD', ok: '#3CE6D2' };
  function css() {
    if (document.getElementById('rncss')) return; var s = document.createElement('style'); s.id = 'rncss';
    s.textContent = '.rn-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px}.rn-k{border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:10px 4px;text-align:center;background:rgba(255,255,255,.04)}.rn-k b{display:block;font:900 22px Montserrat,system-ui}.rn-k small{display:block;font:800 10px Montserrat,system-ui;letter-spacing:.05em;opacity:.75;text-transform:uppercase;margin-top:2px}' +
      '.rn-it{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid rgba(128,128,128,.18)}.rn-it:first-of-type{border-top:0}.rn-ic{flex:none;width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;background:rgba(255,255,255,.06);border:1px solid rgba(243,220,151,.3)}.rn-tx{flex:1;min-width:0}.rn-tx b{display:block;font:800 15px Montserrat,system-ui}.rn-tx small{display:block;font-size:12.5px;opacity:.75;margin-top:2px}' +
      '.rn-dl{flex:none;text-align:center;min-width:64px;padding:6px 8px;border-radius:12px;font:900 15px Montserrat,system-ui;line-height:1.1}.rn-dl small{display:block;font:700 10px Montserrat,system-ui;opacity:.85}.rn-act{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 0 58px}.rn-act button{font-size:12px!important;padding:6px 10px!important}' +
      '.rn-tp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}@media(min-width:900px){.rn-tp{grid-template-columns:repeat(4,minmax(0,1fr))}}.rn-tp button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:14px;border:1px dashed rgba(243,220,151,.45);background:transparent;color:inherit;font:700 12px/1.2 Montserrat,system-ui;cursor:pointer}.rn-tp button span{font-size:22px}' +
      '.rnq{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,20,.7);backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important}.rnq>div{width:100%;max-width:480px;max-height:88vh;overflow:auto;padding:18px;border-radius:18px;background:#0D1F3D;border:1.5px solid rgba(226,182,82,.55)}.rnq label{display:block;font:800 12px Montserrat,system-ui;margin:10px 0 4px;opacity:.85}.rnq .in,.rnq select{width:100%;box-sizing:border-box}.rnq .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rn-ch{display:flex;flex-wrap:wrap;gap:6px}.rn-ch label{display:flex;align-items:center;gap:4px;margin:0;padding:6px 10px;border-radius:99px;border:1px solid rgba(243,220,151,.4);font:700 12px Montserrat,system-ui;opacity:1}.rn-foot{font-size:11.5px!important;opacity:.75;line-height:1.45!important;margin-top:8px}';
    document.head.appendChild(s);
  }
  function card(h) { var c = k.card(h); c.setAttribute('data-noclamp', ''); return c }
  function people() { var F = ((D.port && D.port.set && D.port.set.family) || []).map(function (f) { return f.n }).filter(Boolean), kids = ((D.kff && D.kff.kids) || []).map(function (x) { return x.name }).filter(Boolean), o = ['Me']; F.concat(kids).forEach(function (n) { if (o.indexOf(n) < 0 && !/^me$/i.test(n)) o.push(n) }); return o }

  function render(d, kit) {
    D = d; k = kit; css(); list();
    var S = { exp: 0, soon: 0, next: 0 }; L.forEach(function (x) { var s = st(left(x)); if (S[s] != null) S[s]++ });
    var nx = L.filter(function (x) { return left(x) >= 0 }).sort(function (a, b) { return a.exp < b.exp ? -1 : 1 })[0];
    var top = card('<div class="h2">🗓️ My renewals</div><div class="rn-g"><div class="rn-k"><b style="color:' + SC.exp + '">' + S.exp + '</b><small>Expired</small></div><div class="rn-k"><b style="color:' + SC.soon + '">' + S.soon + '</b><small>30 days</small></div><div class="rn-k"><b style="color:' + SC.next + '">' + S.next + '</b><small>90 days</small></div><div class="rn-k"><b>' + L.length + '</b><small>All</small></div></div>' +
      (nx ? '<div class="kf-row" style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:14px"><span>Next: ' + esc((TI[nx.t] || T[11])[1]) + ' ' + esc(nx.n) + (nx.who && nx.who !== 'Me' ? ' · ' + esc(nx.who) : '') + '</span><b>' + (left(nx) === 0 ? 'today' : 'in ' + left(nx) + ' days') + '</b></div>' : '<p class="sub" style="margin:10px 0 0">Add your first expiry date below. It takes 10 seconds.</p>'));
    top.classList.add('full');
    // the list, most urgent first
    var B = [['exp', '⛔ Expired'], ['soon', '⏰ Due in the next 30 days'], ['next', '📌 In 31 to 90 days'], ['ok', '✅ Later']];
    var grp = function (keys) { B.filter(function (bk) { return keys.indexOf(bk[0]) >= 0 }).forEach(function (bk) {
      var I = L.filter(function (x) { return st(left(x)) === bk[0] }).sort(function (a, b) { return a.exp < b.exp ? -1 : 1 }); if (!I.length) return;
      var c = card('<div class="h2" style="color:' + (bk[0] === 'ok' ? 'inherit' : SC[bk[0]]) + '">' + bk[1] + ' <span class="sub" style="font-size:13px">(' + I.length + ')</span></div>' + I.map(function (x) { var t = TI[x.t] || T[11], n = left(x), col = SC[st(n)];
        return '<div><div class="rn-it"><div class="rn-ic">' + t[1] + '</div><div class="rn-tx"><b>' + esc(x.n) + '</b><small>' + (x.who ? esc(x.who) + ' · ' : '') + (n < 0 ? 'expired ' : 'expires ') + nice(x.exp) + (t[5] ? ' · ' + esc(t[5]) : '') + '</small></div><div class="rn-dl" style="background:' + col + '22;color:' + col + '">' + (n < 0 ? -n : n) + '<small>' + (n < 0 ? 'days late' : n === 1 ? 'day left' : 'days left') + '</small></div></div>' +
          '<div class="rn-act"><button type="button" class="btn sm" data-rd="' + x.id + '">✅ Renewed</button><button type="button" class="btn ghost sm" data-ics="' + x.id + '">📅 Add to phone calendar</button><button type="button" class="btn ghost sm" data-re="' + x.id + '">✏️</button></div></div>' }).join(''));
      if (bk[0] === 'exp' || bk[0] === 'soon') c.classList.add('full');
    }) };
    grp(['exp', 'soon']);
    // add from a ready list
    var ad = card('<div class="h2">＋ Add a renewal</div><p class="sub" style="margin:0">Tap one. Only the name, whose it is and the expiry date are needed, never the document number or a photo.</p><div class="rn-tp">' + T.map(function (t) { return '<button type="button" data-ty="' + t[0] + '"><span>' + t[1] + '</span>' + esc(t[2]) + '</button>' }).join('') + '</div>');
    [].forEach.call(ad.querySelectorAll('[data-ty]'), function (b) { b.onclick = function () { form(null, b.getAttribute('data-ty')) } });
    grp(['next', 'ok']);
    [].forEach.call(document.querySelectorAll('#app [data-rd]'), function (b) { b.onclick = function () { renewed(by(b.getAttribute('data-rd'))) } });
    [].forEach.call(document.querySelectorAll('#app [data-re]'), function (b) { b.onclick = function () { var x = by(b.getAttribute('data-re')); form(x, x.t) } });
    [].forEach.call(document.querySelectorAll('#app [data-ics]'), function (b) { b.onclick = function () { ics(by(b.getAttribute('data-ics'))) } });
    card('<p class="rn-foot" style="margin:0">🔔 Reminders come on your chosen days at 9:00 in the morning, on Home and as a phone notification if you allowed notifications. They show only the name you gave, never document details. These dates are your own reminders; always check the rules and fees with the authority that issues the document.</p>').classList.add('full');
  }
  function by(id) { return L.filter(function (x) { return x.id === id })[0] }
  function modal(title, body, onSave, del) {
    var o = document.createElement('div'); o.className = 'rnq ob-wel'; o.setAttribute('data-noclamp', '');
    o.innerHTML = '<div><div class="h2" style="margin-top:0">' + title + '</div>' + body + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-k="ok">Save</button><button class="btn ghost sm" data-k="x">Cancel</button>' + (del ? '<button class="btn ghost sm" data-k="del" style="margin-left:auto">🗑️ Delete</button>' : '') + '</div></div>';
    document.body.appendChild(o); var close = function () { o.remove() };
    o.querySelector('[data-k=x]').onclick = close; o.onclick = function (e) { if (e.target === o) close() };
    o.querySelector('[data-k=ok]').onclick = function () { if (onSave(o) !== false) { close(); k.save(); k.go('ren') } };
    if (del) o.querySelector('[data-k=del]').onclick = function () { if (confirm('Delete this reminder? It cannot be undone.')) { del(); close(); k.save(); k.go('ren') } };
    return o;
  }
  function form(x, ty) {
    var isNew = !x, t = TI[ty] || T[11]; x = x || { id: uid(), t: t[0], n: t[0] === 'other' ? '' : t[2], who: 'Me', exp: '', rm: [60, 30, 7] };
    var P = people(); if (x.who && P.indexOf(x.who) < 0) P.push(x.who);
    modal((isNew ? '＋ ' : '✏️ ') + t[1] + ' ' + esc(t[2]),
      '<label>Name</label><input class="in" id="rn_n" value="' + esc(x.n) + '" placeholder="e.g. Home insurance, Gym membership" maxlength="40">' +
      '<div class="two"><div><label>Whose</label><select class="in sel" id="rn_w">' + P.map(function (p) { return '<option' + (p === x.who ? ' selected' : '') + '>' + esc(p) + '</option>' }).join('') + '<option value="__new">Someone else…</option></select><input class="in" id="rn_w2" placeholder="Name" style="display:none;margin-top:6px" maxlength="30"></div><div><label>Expiry date</label><input class="in" id="rn_e" type="date" value="' + esc(x.exp) + '"></div></div>' +
      '<label>Remind me before</label><div class="rn-ch">' + RM.map(function (r) { return '<label><input type="checkbox" value="' + r + '"' + (x.rm.indexOf(r) >= 0 ? ' checked' : '') + '> ' + (r === 1 ? '1 day' : r + ' days') + '</label>' }).join('') + '</div>' +
      '<p class="rn-foot">No document numbers or photos needed: the date is enough for the reminder.</p>',
      function (o) { var n = o.querySelector('#rn_n').value.trim(), e = o.querySelector('#rn_e').value, w = o.querySelector('#rn_w').value; if (w === '__new') w = o.querySelector('#rn_w2').value.trim() || 'Someone';
        if (!n || !e) { alert('Please add a name and the expiry date.'); return false }
        x.n = n.slice(0, 40); x.exp = e; x.who = w.slice(0, 30); x.rm = [].map.call(o.querySelectorAll('.rn-ch input:checked'), function (c) { return +c.value }); if (isNew) L.push(x) },
      isNew ? null : function () { L.splice(L.indexOf(x), 1) });
    var o = document.querySelector('.rnq'); o.querySelector('#rn_w').onchange = function () { o.querySelector('#rn_w2').style.display = this.value === '__new' ? 'block' : 'none' };
  }
  function renewed(x) {
    var t = TI[x.t] || T[11], base = x.exp && left(x) > -60 ? x.exp : td(), Y = [1, 2, 3, 5, 10];
    modal('✅ ' + esc(x.n) + ' renewed', '<p class="sub" style="margin:0">Great. What is the new expiry date?</p><div class="rn-ch" style="margin-top:10px">' + Y.map(function (y) { return '<label style="cursor:pointer"><input type="radio" name="rn_y" value="' + y + '"' + (y === t[4] ? ' checked' : '') + '> +' + y + ' year' + (y > 1 ? 's' : '') + '</label>' }).join('') + '</div><label>New expiry date</label><input class="in" id="rn_ne" type="date" value="' + addY(base, t[4]) + '"><p class="rn-foot">Check the date on the renewed document; the buttons only fill in a suggestion.</p>',
      function (o) { var e = o.querySelector('#rn_ne').value; if (!e) return false; (x.hist = x.hist || []).push({ exp: x.exp, at: td() }); x.hist = x.hist.slice(-10); x.exp = e });
    var o = document.querySelector('.rnq'); [].forEach.call(o.querySelectorAll('[name=rn_y]'), function (r) { r.onchange = function () { o.querySelector('#rn_ne').value = addY(base, +r.value) } });
  }
  // a calendar file for the phone's own calendar app: an all-day event on the expiry day with alarms on the chosen days
  function ics(x) {
    var d = x.exp.replace(/-/g, ''), d2 = (function () { var z = new Date(x.exp + 'T12:00:00'); z.setDate(z.getDate() + 1); return z.getFullYear() + pad(z.getMonth() + 1) + pad(z.getDate()) })();
    var al = (x.rm || [30]).map(function (r) { return 'BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:' + x.n + ' expires in ' + r + ' days\r\nTRIGGER:-P' + r + 'DT0H\r\nEND:VALARM' }).join('\r\n');
    var s = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Wealth Path Planner//Renewals//EN\r\nBEGIN:VEVENT\r\nUID:' + x.id + '@planner\r\nDTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z\r\nDTSTART;VALUE=DATE:' + d + '\r\nDTEND;VALUE=DATE:' + d2 + '\r\nSUMMARY:' + String(x.n).replace(/[,;\\]/g, ' ') + ' expires\r\n' + al + '\r\nEND:VEVENT\r\nEND:VCALENDAR';
    var u = URL.createObjectURL(new Blob([s], { type: 'text/calendar' })), a = document.createElement('a'); a.href = u; a.download = 'renewal-' + String(x.n).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.ics'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove() }, 800);
  }
  window.RENEW = { render: render };
})();
