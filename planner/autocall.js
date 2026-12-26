/* ⚡ Auto call counter (Sam, 26 Dec 2026)
   Android (Samsung): the free MacroDroid app pings the member's private link each time a call ends.
   The Planner adds the day's count to the daily log by itself, all under 🌤️ Warm leads for now.
   Next morning after 10:00 a small pop-up offers to sort yesterday's calls (cold / warm / hot / referral); it's optional.
   Only counts travel: no phone numbers, no names. */
(function () {
  var API = '/api/pl/calls', busy = 0, last = 0;
  function tok() { try { return JSON.parse(localStorage.getItem('pl_s') || '{}').t || '' } catch (e) { return '' } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function ld(o) { var d = o || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
  function yday() { var d = new Date(); d.setDate(d.getDate() - 1); return ld(d) }
  function call(body, cb) { var t = tok(); if (!t) return cb && cb(null); body.t = t; body.tz = -new Date().getTimezoneOffset();
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json() }).then(function (j) { cb && cb(j) }).catch(function () { cb && cb(null) }) }
  function D() { return window.PLK && PLK.getD ? PLK.getD() : null }
  function cfg(D) { var P = D.plan = D.plan || {}; return (P.acl = P.acl || { on: 0, inc: 1, got: {} }) }

  // pull the counts and put any new calls into the daily log (🌤️ Warm leads)
  function sync(force) {
    var d = D(); if (!d || !window.SUBC || busy) return; var C = cfg(d); if (!C.on) return;
    if (!force && Date.now() - last < 60e3) return; busy = 1; last = Date.now();
    call({}, function (j) { busy = 0; if (!j || !j.ok) return; d = D(); if (!d) return; C = cfg(d); if (!j.on) { C.on = 0; save(); return }
      var P = d.plan, td = ld(), key = SUBC.keyOf(d, 'call'), ch = 0, since = (function () { var x = new Date(); x.setDate(x.getDate() - 7); return ld(x) })();
      (j.days || []).forEach(function (r) { var day = r[0]; if (day < since || (C.from && day < C.from)) return; var n = (+r[1] || 0) + (C.inc ? +r[2] || 0 : 0), had = +C.got[day] || 0, dl = n - had; if (dl <= 0) return;
        if (day === td) SUBC.logToday(d, 'call', dl, { warm: dl });
        else { var L = ((P.log = P.log || {})[day] = P.log[day] || {}); L[key] = (+L[key] || 0) + dl; SUBC.add(d, day, 'call', { warm: dl }) }
        C.got[day] = n; ch = 1 });
      Object.keys(C.got).forEach(function (k) { if (k < since) delete C.got[k] });
      if (ch) { save(); if (window.DIAL && DIAL.dock) try { DIAL.dock(d, PLK) } catch (e) {} }
      morning() });
  }
  function save() { try { PLK.save() } catch (e) {} }

  // ☀️ after 10:00: yesterday's calls, optional sorting
  function morning() {
    var d = D(); if (!d) return; var C = cfg(d), y = yday(), n = +C.got[y] || 0; if (!n || C.ask === y || new Date().getHours() < 10 || document.getElementById('aclm') || document.querySelector('.ob-wel')) return;
    C.ask = y; save();
    var m = document.createElement('div'); m.className = 'ob-wel'; m.id = 'aclm'; m.setAttribute('data-noclamp', '1');
    m.innerHTML = '<div style="max-width:420px;margin:0 auto;text-align:center"><div style="font-size:40px">📞</div><h2>' + n + ' call' + (n === 1 ? '' : 's') + ' yesterday</h2><p class="sub">Your phone counted them by itself and they are in your daily log under 🌤️ Warm leads. Want to sort them now? You can also leave them as they are.</p>' +
      '<button class="btn full" id="aclk">👍 Keep them in Warm</button><button class="btn ghost full" id="acls" style="margin-top:6px">🗂️ Sort them (cold / warm / hot / referral)</button></div>';
    document.body.appendChild(m);
    m.querySelector('#aclk').onclick = function () { m.remove() };
    m.querySelector('#acls').onclick = function () { m.remove(); sortDay(y, n) };
    m.onclick = function (e) { if (e.target === m) m.remove() };
  }
  function sortDay(day, n) {
    var d = D(), parts = SUBC.CATS.call.parts, o = {}; parts.forEach(function (p) { o[p[0]] = p[0] === 'warm' ? n : 0 });
    var m = document.createElement('div'); m.className = 'ob-wel'; m.setAttribute('data-noclamp', '1');
    var draw = function () { var tot = parts.reduce(function (t, p) { return t + o[p[0]] }, 0);
      m.innerHTML = '<div style="max-width:420px;margin:0 auto"><h2 style="text-align:center">🗂️ Sort ' + n + ' calls</h2><p class="sub" style="text-align:center">' + esc(day) + ' · move them between the groups. The total stays ' + n + '.</p>' +
        parts.map(function (p) { return '<div style="display:grid;grid-template-columns:1fr 44px 44px 44px;gap:6px;align-items:center;padding:8px 0;border-top:1px solid rgba(128,128,128,.18);text-align:left"><span style="font-weight:700">' + p[1] + ' ' + esc(p[2]) + (p[0] === 'warm' ? '<small style="display:block;font-size:11px;opacity:.7;font-weight:600">whatever is left</small></span><span></span><b style="text-align:center;font-size:18px">' + o.warm + '</b><span></span></div>' : '</span><button type="button" class="btn ghost sm" data-as="' + p[0] + '" data-v="-1">−</button><b style="text-align:center;font-size:18px">' + o[p[0]] + '</b><button type="button" class="btn sm" data-as="' + p[0] + '" data-v="1">+</button></div>') }).join('') +
        '<p class="sub" style="text-align:center;font-weight:800;margin-top:8px;color:' + (tot === n ? '#3ce67a' : '#F3C448') + '">' + tot + ' of ' + n + (tot === n ? ' ✓' : '') + '</p><button class="btn full" id="asok"' + (tot === n ? '' : ' disabled') + '>✅ Save</button><button class="btn ghost full" id="asx" style="margin-top:6px">Cancel</button></div>';
      [].forEach.call(m.querySelectorAll('[data-as]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-as'), v = +b.getAttribute('data-v'); if (k === 'warm') return; if (v > 0) { if (o.warm <= 0) return; o.warm--; o[k]++ } else { if (o[k] <= 0) return; o[k]--; o.warm++ } draw() } });   // warm is what's left

      m.querySelector('#asx').onclick = function () { m.remove() };
      m.querySelector('#asok').onclick = function () { var mv = {}; parts.forEach(function (p) { mv[p[0]] = p[0] === 'warm' ? o.warm - n : o[p[0]] }); SUBC.add(d, day, 'call', mv); save(); m.remove() } };
    draw(); document.body.appendChild(m);
  }

  // ⚙️ setup pop-up (opened from the Calls sheet or Settings)
  function setup() {
    var d = D(); if (!d) return; var C = cfg(d), link = '', m = document.createElement('div'); m.className = 'ob-wel'; m.setAttribute('data-noclamp', '1');
    var and = /android/i.test(navigator.userAgent), ios = /iphone|ipad/i.test(navigator.userAgent);
    var draw = function () {
      m.innerHTML = '<div style="max-width:460px;margin:0 auto"><h2 style="text-align:center">⚡ Count my calls automatically</h2>' +
        (ios ? '<p class="sub">⚠️ iPhone does not let any app see your calls, so this works on Android phones (Samsung and others) only. On iPhone use 📸 Count from a screenshot.</p>' : '') +
        '<p class="sub">Every call you make goes into today\'s calls by itself, under 🌤️ Warm leads. Next morning you can sort them if you want. Only the number of calls is sent: never phone numbers or names.</p>' +
        (C.on ? '<p class="sub" style="color:#3ce67a;font-weight:800">✅ On. Calls are being counted.</p><label class="row" style="gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="acinc"' + (C.inc ? ' checked' : '') + '> <span class="sub" style="margin:0">Also count incoming calls I answer</span></label>' : '') +
        (link ? '<div class="lbl">1. Your private link (copy it)</div><div class="row" style="gap:6px"><input class="in" id="acl" readonly value="' + esc(link) + '" style="flex:1;margin:0;font-size:12px"><button class="btn sm" id="acc" style="flex:none">📋 Copy</button></div><p class="sub" style="font-size:11.5px">Keep it private: anyone with it could add calls to your count.</p>' +
          '<div class="lbl" style="margin-top:10px">2. On your Samsung / Android phone: the free MacroDroid app</div><ol class="sub" style="font-size:13px;line-height:1.55;padding-left:18px;margin:4px 0">' +
          '<li>Install <b>MacroDroid</b> from Google Play (free) and open it. Tap <b>Add Macro</b>.</li>' +
          '<li><b>Triggers ＋</b> › <b>Call/SMS</b> › <b>Call Ended</b> › tick <b>Outgoing</b> › <b>Any Number</b>. Allow the phone permission when asked.</li>' +
          '<li><b>Actions ＋</b> › <b>Connectivity</b> › <b>HTTP Request</b>. Method <b>GET</b>. URL: paste your link and add <b>&amp;dir=out</b> at the end. Save with ✓.</li>' +
          '<li>Name it "Planner calls" and save.</li>' +
          '<li>Optional, for incoming calls you answer: add a second macro the same way with <b>Call Ended</b> › <b>Incoming</b>, and <b>&amp;dir=in_answered</b> at the end of the link.</li>' +
          '<li>Phone <b>Settings › Apps › MacroDroid › Battery</b>: choose <b>Unrestricted</b>, so it keeps working in the background.</li></ol>' +
          '<p class="sub" style="font-size:12.5px">💡 Test it: make one short call, then open the Planner. 📞 Calls today goes up by 1.</p>' : '') +
        (!link ? '<button class="btn full" id="acmk" style="margin-top:8px">' + (C.on ? '🔁 Show the set-up steps again (new link)' : '⚡ Turn it on and get my link') + '</button>' : '') +
        (C.on ? '<button class="btn ghost full sm" id="acoff" style="margin-top:6px">Turn it off</button>' : '') +
        '<button class="btn ghost full" id="acx" style="margin-top:6px">Close</button><p class="sub" style="font-size:11.5px;margin-top:8px">Calls counted from your phone are added on top of anything you type in yourself, so stop typing calls in once this is on.</p></div>';
      var q = function (id) { return m.querySelector(id) };
      if (q('#acmk')) q('#acmk').onclick = function () { q('#acmk').disabled = true; q('#acmk').textContent = '…'; call({ act: 'key' }, function (j) { if (!j || !j.k) { alert('Could not make the link. Check your internet and try again.'); draw(); return } link = location.origin + API + '?k=' + j.k; if (!C.on) C.from = ld(); C.on = 1; save(); draw() }) };
      if (q('#acc')) q('#acc').onclick = function () { var i = q('#acl'); i.select(); try { navigator.clipboard.writeText(i.value) } catch (e) { document.execCommand('copy') } q('#acc').textContent = '✓ Copied' };
      if (q('#acinc')) q('#acinc').onchange = function () { C.inc = q('#acinc').checked ? 1 : 0; save(); sync(1) };
      if (q('#acoff')) q('#acoff').onclick = function () { if (!confirm('Stop counting calls automatically?')) return; call({ act: 'del' }, function () { C.on = 0; C.got = {}; link = ''; save(); draw() }) };
      q('#acx').onclick = function () { m.remove(); sync(1) };
    };
    draw(); document.body.appendChild(m); if (!and && !ios) {}
  }

  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') sync() });
  setInterval(function () { if (document.visibilityState === 'visible') sync() }, 5 * 60e3);
  setTimeout(function () { sync(1) }, 4000);
  window.AUTOCALL = { setup: setup, sync: sync, on: function () { var d = D(); return !!(d && d.plan && d.plan.acl && d.plan.acl.on) }, morning: morning };
})();
