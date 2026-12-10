// Company packages (Sam, 10 Dec 2026): a real-estate company buys a number of buyer logins.
// Buyers who join with the company's link see the company's name, logo and WhatsApp, and their requests go to the company.
// Company managers get a dashboard: seats, invite link, their buyers (contact + activity only) and requests.
(function () {
  var API = '/api/pl/co', esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var ld = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { return null } }, sv = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  var post = function (o) { return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }).then(function (r) { return r.json() }) };
  var SAMWA = window.PLWA, SAMLEAD = null;
  // 1) the invite link: /planner/?c=<company id> — remembered until the buyer has an account
  try { var q = new URLSearchParams(location.search).get('c'); if (q && /^[a-z0-9-]{2,40}$/i.test(q)) { localStorage.setItem('pl_co_join', q.toLowerCase()); var u = new URL(location.href); u.searchParams.delete('c'); history.replaceState(null, '', u.toString()) } } catch (e) {}
  var pend = function () { try { return localStorage.getItem('pl_co_join') || '' } catch (e) { return '' } };
  var pendBrand = null; if (pend()) fetch(API + '?c=' + encodeURIComponent(pend())).then(function (r) { return r.json() }).then(function (j) { if (j && j.ok) { pendBrand = j.co; banner() } }).catch(function () {});
  function logoTag(c, px) { return c.logo ? '<img src="' + esc(c.logo) + '" alt="" style="width:' + px + 'px;height:' + px + 'px;object-fit:contain;border-radius:10px;background:#fff;flex:none">' : '<span style="width:' + px + 'px;height:' + px + 'px;border-radius:10px;background:#ffd23f;color:#0B1F3A;display:inline-flex;align-items:center;justify-content:center;font:900 ' + Math.round(px / 2.2) + 'px Montserrat,system-ui;flex:none">' + esc((c.short || c.name || '?').slice(0, 1)) + '</span>' }
  // sign-up / login screen: "Invited by …"
  function banner() {
    var c = pendBrand, au = document.getElementById('auth'); if (!c || !au || au.hidden || document.getElementById('cobn')) return;
    var d = document.createElement('div'); d.id = 'cobn'; d.className = 'card';
    d.style.cssText = 'display:flex;gap:12px;align-items:center;margin-bottom:10px;border:1px solid #ffd23f';
    d.innerHTML = logoTag(c, 46) + '<div><div style="font-weight:800;font-size:16px">Invited by ' + esc(c.name) + '</div><div class="sub" style="margin:0">' + (c.full || !c.open ? 'This invitation is no longer active. You can still create your free Planner.' : 'Create your free Planner. ' + esc(c.short) + ' will be your property advisor inside the app.') + '</div></div>';
    au.insertBefore(d, au.firstChild);
  }
  setInterval(banner, 1500);
  // 2) after login: join the company (if invited), then brand the app
  function apply(c) {
    window.PLCO = c || null;
    if (!c) { if (SAMLEAD) window.PLLEAD = SAMLEAD; return }
    if (c.wa) window.PLWA = c.wa;
    if (!SAMLEAD) SAMLEAD = window.PLLEAD;
    window.PLLEAD = function (interest, msg, ready, ph) { var S = window.PLSES ? PLSES() : {}; return post({ act: 'lead', t: S.t, interest: interest, msg: (ready ? 'Ready: ' + ready + '\n' : '') + msg, ph: ph || S.ph || '' }) };
    var f = document.querySelector('.ss-id');
    if (f && !f.getAttribute('data-co')) { f.setAttribute('data-co', '1'); f.innerHTML = '<div style="display:inline-flex;gap:10px;align-items:center;text-align:left">' + logoTag(c, 38) + '<div><b style="color:#0B1F3A">' + esc(c.name) + '</b> · your property advisor' + (c.wa ? ' · <a href="https://wa.me/' + esc(c.wa) + '" rel="noopener" style="color:#1E4FA3">WhatsApp ' + esc(c.short) + '</a>' : '') + '<br><span style="font-size:12px">Powered by Wealth Path Planner</span></div></div>' }
    var top = document.getElementById('cotop');
    if (!top) { top = document.createElement('div'); top.id = 'cotop'; var tm = document.getElementById('topm'); if (tm && tm.parentNode) tm.parentNode.insertBefore(top, tm.nextSibling); else document.body.insertBefore(top, document.body.firstChild) }
    var pv = document.getElementById('privl'); if (pv) pv.textContent = 'For motivation and goal setting only, not financial advice. Your money, properties and papers are private to you. ' + c.name + ' sees your name, contact details and activity, and the requests you send them.';
    top.style.cssText = 'max-width:760px;margin:8px auto 0;padding:0 12px';
    top.innerHTML = '<div style="display:flex;gap:10px;align-items:center;background:rgba(255,210,63,.08);border:1px solid rgba(255,210,63,.35);border-radius:14px;padding:8px 12px">' + logoTag(c, 30) + '<div style="flex:1;font-size:13px;line-height:1.35"><span style="font-weight:800">' + esc(c.name) + '</span><br><span style="opacity:.75">Your property advisor</span></div>' + (c.wa ? '<a class="btn sm" href="https://wa.me/' + esc(c.wa) + '" target="_blank" rel="noopener" style="flex:none">💬 WhatsApp</a>' : '') + '</div>';
  }
  var cached = ld('pl_co'); if (cached) setTimeout(function () { apply(cached) }, 300);
  function sync() {
    var S = window.PLSES ? PLSES() : {}; if (!S || !S.t) return;
    var j0 = pend(), go = j0 ? post({ act: 'join', t: S.t, c: j0 }).then(function (j) { if (j && (j.ok || j.err === 'already' || j.err === 'nf' || j.err === 'closed' || j.err === 'full')) { try { localStorage.removeItem('pl_co_join') } catch (e) {} if (j.err === 'full' && window.FX && FX.toast) FX.toast('This company invite is full, so your Planner is a free personal one.') } }).catch(function () {}) : Promise.resolve();
    go.then(function () { return post({ act: 'me', t: S.t }) }).then(function (j) { if (!j || !j.ok) return; sv('pl_co', j.co || null); apply(j.co); window.PLCOMGR = j.mgr || []; }).catch(function () {});
  }
  var tries = 0, iv = setInterval(function () { var S = window.PLSES ? PLSES() : {}; if (S && S.t) { clearInterval(iv); setTimeout(sync, 1500) } else if (++tries > 600) clearInterval(iv) }, 1000);
  function modal(inner) { var m = document.createElement('div'); m.className = 'ob-wel'; m.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.88);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px'; m.innerHTML = '<div class="card" style="max-width:min(820px,100%);width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left">' + inner + '</div>'; document.body.appendChild(m); return m }
  var nice = function (d) { return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '' };
  // 3) the company manager's dashboard
  function dash(id) {
    var S = window.PLSES ? PLSES() : {}; id = id || ((window.PLCOMGR || [])[0] || {}).id; if (!id) return;
    var m = modal('<p class="sub">Loading…</p>'), box = m.firstChild;
    post({ act: 'dash', t: S.t, c: id }).then(function (j) {
      if (!j || !j.ok) { box.innerHTML = '<p class="sub">Could not open the dashboard.</p><button class="btn ghost" data-x>Close</button>'; box.querySelector('[data-x]').onclick = function () { m.remove() }; return }
      var c = j.co, link = 'https://planner.samsuryarealty.com/?c=' + c.id, left = Math.max(0, c.seats - j.used), open = j.leads.filter(function (l) { return !l.done });
      var share = 'I use this free app to track my property, payments and goals. Join with my link: ' + link;
      box.innerHTML = '<div class="row" style="gap:10px;align-items:center">' + logoTag(c, 42) + '<div class="h2" style="flex:1;margin:0">' + esc(c.name) + '</div><button class="btn ghost sm" data-x style="flex:none">✕ Close</button></div>' +
        '<div class="grid2" style="margin-top:12px"><div class="stat"><small>Buyers joined</small><b>' + j.used + ' / ' + c.seats + '</b></div><div class="stat"><small>Open requests</small><b style="color:' + (open.length ? '#ff9f43' : '#3ce6d2') + '">' + open.length + '</b></div></div>' +
        '<p class="sub" style="margin-top:6px">' + left + ' login' + (left === 1 ? '' : 's') + ' left · package active until ' + nice(c.until) + '</p>' +
        '<div class="lbl" style="margin-top:12px">🔗 Your invite link</div><div class="row" style="gap:6px"><input class="in" readonly value="' + esc(link) + '" style="flex:1"><button class="btn sm" id="cocp" style="flex:none">Copy</button></div>' +
        '<a class="btn full" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '">💬 Send the link on WhatsApp</a>' +
        '<p class="sub" style="font-size:12px">Buyers who join with this link see ' + esc(c.short) + ' as their advisor, and their requests come to you here.</p>' +
        '<div class="lbl" style="margin-top:14px">📩 Requests from your buyers</div>' + (j.leads.length ? j.leads.map(function (l) { return '<div class="stat" style="text-align:left;margin:6px 0;opacity:' + (l.done ? .55 : 1) + '"><div class="row" style="gap:8px"><span style="flex:1;font-weight:800">' + esc(l.interest || 'Request') + '</span><small>' + nice(l.at) + '</small></div><div style="font-size:13px">' + esc(l.name) + ' · ' + esc(l.em) + (l.ph ? ' · ' + esc(l.ph) : '') + '</div>' + (l.msg ? '<div class="sub" style="white-space:pre-wrap;font-size:12.5px;margin-top:4px">' + esc(String(l.msg).slice(0, 600)) + '</div>' : '') + '<div class="row" style="gap:6px;margin-top:6px">' + (l.ph ? '<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(l.ph).replace(/\D/g, '')) + '">💬 WhatsApp</a>' : '') + '<button class="btn ghost sm" data-ld="' + l.id + '" data-v="' + (l.done ? 0 : 1) + '">' + (l.done ? '↩️ Reopen' : '✅ Done') + '</button></div></div>' }).join('') : '<p class="sub">No requests yet.</p>') +
        '<div class="lbl" style="margin-top:14px">👥 Your buyers</div>' + (j.members.length ? '<div style="overflow:auto"><table class="qt" style="width:100%;font-size:12.5px;border-collapse:collapse"><tr style="color:#9FB2CF"><td>Name</td><td>Contact</td><td>Level</td><td>Last active</td></tr>' + j.members.map(function (x) { return '<tr style="border-top:1px solid rgba(255,255,255,.08)"><td style="padding:6px 4px">' + esc(x.name || '') + '<br><small style="color:#9FB2CF">joined ' + nice(x.joined) + '</small></td><td>' + esc(x.em || '') + (x.ph ? '<br>' + esc(x.ph) : '') + '</td><td>' + esc(x.lvl || '') + '</td><td>' + (x.upd ? nice(x.upd) : '–') + '</td></tr>' }).join('') + '</table></div><p class="sub" style="font-size:11.5px">You see contact details and activity only. Each buyer\'s money, properties and papers stay private to them.</p>' : '<p class="sub">No buyers yet. Send your invite link.</p>') +
        '<div class="lbl" style="margin-top:14px">🎨 What your buyers see</div><label class="lbl">Company name</label><input class="in" id="con" value="' + esc(c.name) + '"><label class="lbl">Short name (used in "… can help you")</label><input class="in" id="cos" value="' + esc(c.short) + '"><label class="lbl">WhatsApp number for buyers (with country code)</label><input class="in" id="cow" value="' + esc(c.wa) + '" inputmode="tel"><label class="lbl">Logo</label><div class="row" style="gap:8px;align-items:center">' + logoTag(c, 46) + '<label class="btn ghost sm">📷 Change logo<input type="file" id="col" accept="image/*" hidden></label></div>' +
        '<button class="btn full" id="cosv" style="margin-top:10px">Save</button><p class="sub" id="cosm" style="text-align:center"></p>' +
        '<p class="sub" style="font-size:11.5px">Managers: ' + esc(j.mgrs.join(', ')) + '. To add seats or another manager, contact Sam.</p>';
      var logo = null;
      box.querySelector('[data-x]').onclick = function () { m.remove() };
      box.querySelector('#cocp').onclick = function () { try { navigator.clipboard.writeText(link) } catch (e) {} this.textContent = 'Copied ✓' };
      [].forEach.call(box.querySelectorAll('[data-ld]'), function (b) { b.onclick = function () { post({ act: 'leaddone', t: S.t, c: id, id: +b.getAttribute('data-ld'), done: +b.getAttribute('data-v') }).then(function () { m.remove(); dash(id) }) } });
      box.querySelector('#col').onchange = function () { var f = this.files && this.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var W = 256, cv = document.createElement('canvas'), r = Math.min(W / im.width, W / im.height, 1); cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); logo = cv.toDataURL('image/png'); box.querySelector('#cosm').textContent = 'Logo ready. Tap Save.' }; im.src = rd.result }; rd.readAsDataURL(f) };
      box.querySelector('#cosv').onclick = function () { var o = { act: 'set', t: S.t, c: id, name: box.querySelector('#con').value.trim(), short: box.querySelector('#cos').value.trim(), wa: box.querySelector('#cow').value }; if (logo) o.logo = logo;
        box.querySelector('#cosm').textContent = 'Saving…'; post(o).then(function (r) { box.querySelector('#cosm').textContent = r && r.ok ? '✅ Saved' : 'Could not save.' }) };
    }).catch(function () { box.innerHTML = '<p class="sub">No connection.</p>' });
  }
  // 4) Sam's Admin: packages and companies
  function admin(k) {
    var S = window.PLSES ? PLSES() : {}, c = k.card('<div class="h2">🏢 Company packages</div><p class="sub">Sell buyer logins to real-estate companies. Their buyers join with the company link and see the company as their advisor.</p><div id="coad"><p class="sub">Loading…</p></div>');
    var box = c.querySelector('#coad');
    var load = function () { post({ act: 'list', t: S.t }).then(function (j) {
      if (!j || !j.ok) { box.innerHTML = '<p class="sub">Could not load.</p>'; return }
      var P = j.pkgs || [];
      box.innerHTML = '<div class="lbl">Packages</div>' + P.map(function (p, i) { return '<div class="row" style="gap:6px;margin:4px 0"><input class="in" data-pn="' + i + '" value="' + esc(p.name) + '" style="flex:2"><input class="in" data-ps="' + i + '" type="number" value="' + p.seats + '" title="Logins" style="flex:1"><input class="in" data-pm="' + i + '" type="number" value="' + p.months + '" title="Months" style="flex:1"><input class="in" data-pp="' + i + '" value="' + esc(p.price) + '" placeholder="Price" style="flex:1.4"></div>' }).join('') +
        '<small class="sub">Name · logins · months · price (shown to you only)</small><button class="btn ghost sm full" id="copk" style="margin-top:6px">Save packages</button>' +
        '<div class="lbl" style="margin-top:14px">➕ New company</div><input class="in" id="cnn" placeholder="Company name"><div class="row" style="gap:6px;margin-top:6px"><select class="in" id="cnp" style="flex:1">' + P.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' · ' + p.seats + ' logins · ' + p.months + ' mo' + (p.price ? ' · ' + esc(p.price) : '') + '</option>' }).join('') + '</select></div>' +
        '<input class="in" id="cnw" placeholder="Their WhatsApp for buyers (optional)" inputmode="tel" style="margin-top:6px"><input class="in" id="cnm" placeholder="Manager email(s), comma-separated" style="margin-top:6px"><button class="btn full" id="cnc" style="margin-top:8px">Create company</button><p class="sub" id="cnmsg" style="text-align:center"></p>' +
        '<div class="lbl" style="margin-top:14px">Companies</div>' + (j.list.length ? j.list.map(function (x) { var exp = x.until && x.until < new Date().toISOString().slice(0, 10); return '<div class="stat" style="text-align:left;margin:6px 0"><div class="row" style="gap:8px"><span style="flex:1;font-weight:800">' + esc(x.name) + '</span><small style="color:' + (!x.active || exp ? '#ff6b6b' : '#3ce6d2') + '">' + (!x.active ? 'Off' : exp ? 'Expired' : 'Active') + '</small></div><div style="font-size:13px;line-height:1.6">' + x.used + ' / ' + x.seats + ' logins · until ' + esc(x.until) + ' · ' + x.leads + ' requests<br><small style="color:#9FB2CF">Link: planner.samsuryarealty.com/?c=' + esc(x.id) + '<br>Managers: ' + esc(x.mgrs || 'none yet') + '</small></div>' +
          '<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn ghost sm" data-cd="' + esc(x.id) + '">Open dashboard</button><button class="btn ghost sm" data-cx="' + esc(x.id) + '">+12 months</button><button class="btn ghost sm" data-cs="' + esc(x.id) + '" data-n="' + x.seats + '">Seats</button><button class="btn ghost sm" data-cm="' + esc(x.id) + '">+ Manager</button><button class="btn ghost sm" data-ca="' + esc(x.id) + '" data-v="' + (x.active ? 0 : 1) + '">' + (x.active ? 'Turn off' : 'Turn on') + '</button></div></div>' }).join('') : '<p class="sub">No companies yet.</p>');
      box.querySelector('#copk').onclick = function () { var pk = P.map(function (p, i) { return { id: p.id, name: box.querySelector('[data-pn="' + i + '"]').value, seats: +box.querySelector('[data-ps="' + i + '"]').value, months: +box.querySelector('[data-pm="' + i + '"]').value, price: box.querySelector('[data-pp="' + i + '"]').value } }); post({ act: 'pkgs', t: S.t, pkgs: pk }).then(load) };
      box.querySelector('#cnc').onclick = function () { var n = box.querySelector('#cnn').value.trim(); if (n.length < 2) { box.querySelector('#cnmsg').textContent = 'Add the company name.'; return }
        post({ act: 'create', t: S.t, name: n, pkg: box.querySelector('#cnp').value, wa: box.querySelector('#cnw').value, mgr: box.querySelector('#cnm').value }).then(function (r) { if (r && r.ok) load(); else box.querySelector('#cnmsg').textContent = 'Could not create.' }) };
      var upd = function (o) { o.act = 'update'; o.t = S.t; return post(o).then(load) };
      [].forEach.call(box.querySelectorAll('[data-cd]'), function (b) { b.onclick = function () { dash(b.getAttribute('data-cd')) } });
      [].forEach.call(box.querySelectorAll('[data-cx]'), function (b) { b.onclick = function () { var x = j.list.filter(function (y) { return y.id === b.getAttribute('data-cx') })[0], d = new Date(Math.max(Date.now(), new Date(x.until || Date.now()).getTime())); d.setMonth(d.getMonth() + 12); upd({ c: x.id, until: d.toISOString().slice(0, 10) }) } });
      [].forEach.call(box.querySelectorAll('[data-cs]'), function (b) { b.onclick = function () { var v = prompt('Number of buyer logins for this company', b.getAttribute('data-n')); if (v && +v > 0) upd({ c: b.getAttribute('data-cs'), seats: +v }) } });
      [].forEach.call(box.querySelectorAll('[data-cm]'), function (b) { b.onclick = function () { var v = prompt('Manager email (they need a Planner account with this email)'); if (v) upd({ c: b.getAttribute('data-cm'), mgr: v }) } });
      [].forEach.call(box.querySelectorAll('[data-ca]'), function (b) { b.onclick = function () { upd({ c: b.getAttribute('data-ca'), active: +b.getAttribute('data-v') }) } });
    }).catch(function () { box.innerHTML = '<p class="sub">No connection.</p>' }) };
    load();
  }
  window.CO = { dash: dash, admin: admin, sync: sync };
})();
