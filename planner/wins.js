/* WINS — the win form for every profession that isn't a broker (Sam, 22 Dec 2026).
   A doctor logs an operation, a tutor a new student, a freelancer a project: a short form, not a number.
   Two stages, like EOI → Deal: the stage before the win (consultation, trial lesson, proposal…) and the win itself.
   Kept in D.plan.wins: { id, st: 'pre' | 'win', d, n (what), ref, v (AED), paid, note }. The goal meter counts the wins on their dates.
   No names of patients or clients: a reference or initials only. */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function num(v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 }
  function ld(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function td() { return ld(new Date()) }
  function nice(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) } catch (e) { return d } }
  function fmt(n) { return Math.round(+n || 0).toLocaleString('en-US') }
  function low(s) { return String(s || '').toLowerCase() }
  function an(w) { return /^[aeiou]/i.test(w) ? 'an' : 'a' }
  var HEALTH = /doc|clinic|patient|operat|procedur|surg|therap|dent|physio|consult/i;

  // the words for this person: from the goal flow the goal-meter builder made, else defaults
  function cfgOf(D, c) { c = c || null; if (!c) { var G = (D.goals || []).concat(D.goal ? [D.goal] : []); for (var i = 0; i < G.length; i++) if (G[i] && G[i].chain && G[i].chain.win) { c = G[i].chain; break } }
    var w = (c && c.win) || {}; return { n: w.n || 'Win', pl: w.pl || 'Wins', pre: w.pre || 'Enquiry', pk: w.pk || '', hp: HEALTH.test((w.pk || '') + ' ' + (w.n || '') + ' ' + (w.pre || '')) } }

  function open(D, k, opt) {
    opt = opt || {}; var P = D.plan = D.plan || {}, W = P.wins = P.wins || [], C = cfgOf(D, opt.c), st = { tab: opt.stage === 'pre' ? 'pre' : 'win', ed: null, msg: '' };
    var old = document.getElementById('winov'); if (old) old.remove();
    var o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'winov'; o.setAttribute('data-noclamp', '1'); document.body.appendChild(o);
    var save = function () { try { k && k.save && k.save() } catch (e) {} try { window.DIAL && DIAL.dock && DIAL.dock(D, k) } catch (e) {} };
    function draw() {
      var isW = st.tab === 'win', lab = isW ? C.n : C.pre, e = st.ed ? W.filter(function (x) { return x.id === st.ed })[0] : null, f = e || { d: td(), n: '', ref: '', v: '', paid: 0, note: '' };
      var list = W.filter(function (x) { return x.st === st.tab }).sort(function (a, b) { return a.d < b.d ? 1 : -1 }).slice(0, 30);
      var ym = td().slice(0, 7), mN = W.filter(function (x) { return x.st === 'win' && String(x.d).slice(0, 7) === ym }).length;
      o.innerHTML = '<div style="text-align:left;max-width:440px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">' + (isW ? '🏆 ' : '📝 ') + esc(e ? 'Edit ' + low(lab) : 'Add ' + an(lab) + ' ' + low(lab)) + '</h2><button type="button" class="btn ghost sm" id="wnx">✕ Close</button></div>' +
        '<div class="row" style="gap:6px;margin:10px 0"><button type="button" class="btn sm' + (isW ? '' : ' ghost') + '" data-wt="win" style="flex:1">🏆 ' + esc(C.pl) + '</button><button type="button" class="btn sm' + (isW ? ' ghost' : '') + '" data-wt="pre" style="flex:1">📝 ' + esc(C.pre) + (C.pre.slice(-1) === 's' ? '' : 's') + '</button></div>' +
        '<p class="sub" style="font-size:12.5px;margin:0 0 6px">' + (isW ? 'Counts on its date on your goal meter. This month: <b>' + mN + '</b>.' : 'The stage before ' + an(C.n) + ' ' + low(C.n) + '. When it becomes one, tap ✅ below: it counts on that day.') + '</p>' +
        '<label class="lbl" for="wnd">Date</label><input class="in" type="date" id="wnd" value="' + esc(f.d) + '">' +
        '<label class="lbl" for="wnn">What</label><input class="in" id="wnn" value="' + esc(f.n) + '" placeholder="' + esc(C.hp ? 'e.g. Knee arthroscopy, Root canal' : 'e.g. ' + C.n + ' type or service') + '">' +
        '<label class="lbl" for="wnr">Reference</label><input class="in" id="wnr" value="' + esc(f.ref) + '" placeholder="' + (C.hp ? 'File number or initials only' : 'Ref, company or initials') + '">' +
        '<small class="sub" style="display:block;font-size:11px;margin-top:2px">🔒 ' + (C.hp ? 'Never type patient names or health details here: a file number or initials is enough.' : 'No full names or phone numbers needed: a reference is enough.') + '</small>' +
        '<label class="lbl" for="wnv">' + (isW ? 'What you earn from it (AED)' : 'Expected value (AED, optional)') + '</label><input class="in" id="wnv" inputmode="decimal" value="' + (f.v ? fmt(f.v) : '') + '" placeholder="0">' +
        (isW ? '<label class="lbl">Payment</label><div class="row" style="gap:6px"><button type="button" class="btn sm' + (f.paid ? '' : ' ghost') + '" data-wp="1" style="flex:1">✅ Received</button><button type="button" class="btn sm' + (f.paid ? ' ghost' : '') + '" data-wp="0" style="flex:1">⏳ Pending</button></div>' : '') +
        '<label class="lbl" for="wno">Note</label><input class="in" id="wno" value="' + esc(f.note) + '" placeholder="Optional">' +
        '<div class="row" style="gap:6px;margin-top:12px"><button type="button" class="btn" id="wns" style="flex:1">💾 ' + (e ? 'Save changes' : 'Add ' + low(lab)) + '</button>' + (e ? '<button type="button" class="btn ghost" id="wnc">Cancel</button>' : '') + '</div>' +
        (st.msg ? '<div class="ud-ok" style="margin-top:8px">' + st.msg + '</div>' : '') +
        (list.length ? '<div class="lbl" style="margin-top:14px">' + (isW ? 'Recent ' + low(C.pl) : 'Open ' + low(C.pre) + (C.pre.slice(-1) === 's' ? '' : 's')) + '</div>' + list.map(function (x) {
          return '<div style="display:flex;gap:6px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.2)"><div style="flex:1;min-width:0"><b>' + esc(x.n || lab) + '</b>' + (x.ref ? ' <small class="sub">· ' + esc(x.ref) + '</small>' : '') + '<br><small class="sub">' + nice(x.d) + (x.v ? ' · AED ' + fmt(x.v) : '') + (isW && x.v ? (x.paid ? ' · ✅ received' : ' · ⏳ pending') : '') + '</small></div>' +
            (isW ? '' : '<button type="button" class="btn sm" data-wcv="' + x.id + '">✅ ' + esc(C.n) + '</button>') + '<button type="button" class="btn ghost sm" data-wed="' + x.id + '">✏️</button><button type="button" class="btn ghost sm" data-wdl="' + x.id + '">✕</button></div>' }).join('') : '') + '</div>';
      var q = function (s) { return o.querySelector(s) };
      q('#wnx').onclick = function () { o.remove() };
      [].forEach.call(o.querySelectorAll('[data-wt]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-wt'); st.ed = null; st.msg = ''; draw() } });
      var paid = f.paid ? 1 : 0; [].forEach.call(o.querySelectorAll('[data-wp]'), function (b) { b.onclick = function () { paid = +b.getAttribute('data-wp'); [].forEach.call(o.querySelectorAll('[data-wp]'), function (z) { z.classList.toggle('ghost', z !== b) }) } });
      if (q('#wnc')) q('#wnc').onclick = function () { st.ed = null; draw() };
      q('#wns').onclick = function () { var r = e || { id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), st: st.tab };
        r.d = q('#wnd').value || td(); r.n = q('#wnn').value.trim().slice(0, 60); r.ref = q('#wnr').value.trim().slice(0, 30); r.v = num(q('#wnv').value); r.note = q('#wno').value.trim().slice(0, 140); if (st.tab === 'win') r.paid = paid;
        if (!e) W.push(r); save(); st.ed = null; st.msg = e ? '✅ Saved.' : (st.tab === 'win' ? '🏆 ' + esc(C.n) + ' added on ' + nice(r.d) + '. Your goal meter counts it.' : '📝 ' + esc(C.pre) + ' added.'); draw() };
      [].forEach.call(o.querySelectorAll('[data-wed]'), function (b) { b.onclick = function () { st.ed = b.getAttribute('data-wed'); st.msg = ''; draw(); o.firstChild.scrollTop = 0 } });
      [].forEach.call(o.querySelectorAll('[data-wdl]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-wdl'), i = -1; W.forEach(function (x, j) { if (x.id === id) i = j }); if (i < 0) return; var x = W[i];
        if (!confirm('Delete this ' + low(x.st === 'win' ? C.n : C.pre) + '?\n\n' + (x.n || '') + ' · ' + nice(x.d) + (x.v ? ' · AED ' + fmt(x.v) : ''))) return; W.splice(i, 1); save(); st.msg = '🗑️ Deleted. <button type="button" class="btn ghost sm" id="wnu">↩ Undo</button>'; st.und = { i: i, x: x }; draw();
        var u = q('#wnu'); if (u) u.onclick = function () { W.splice(st.und.i, 0, st.und.x); st.und = null; st.msg = ''; save(); draw() } } });
      [].forEach.call(o.querySelectorAll('[data-wcv]'), function (b) { b.onclick = function () { var x = W.filter(function (z) { return z.id === b.getAttribute('data-wcv') })[0]; if (!x) return;
        var d = prompt('It became ' + an(C.n) + ' ' + low(C.n) + ' on which date? (YYYY-MM-DD)', td()); if (d == null) return; if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) d = td();
        x.st = 'win'; x.pd = x.d; x.d = d; x.paid = 0; save(); st.tab = 'win'; st.ed = x.id; st.msg = '🏆 Now ' + an(C.n) + ' ' + low(C.n) + ' on ' + nice(d) + '. Add what you earn and save.'; draw() } });
    }
    draw();
  }
  window.WINS = { open: open, cfg: cfgOf };
})();
