/* BULK — 📣 Bulk SMS & WhatsApp for agents (Sam, 21 Dec 2026).
   Sits where the day's logs are updated (Goals end-of-day report and the Journal daily log).
   1. Pick a provider: 3 recommended (Unifonic, Twilio, Wati) or "use my own" API; sign up on their site.
   2. Connect: paste the API details once. They are stored encrypted on the Planner server and never shown again in full.
   3. Send: pick contacts from Lead to Deal or paste numbers, write the message (SMS) or pick the approved template (WhatsApp),
      confirm consent, send. UAE rules are built in (consent, 07:00–21:00 for promotional, opt-out line, AD- sender for promotional SMS).
   Every send lands in today's daily log: messages total + the SMS / WhatsApp / campaign split. */
(function () {
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var PROV = [
    { id: 'unifonic', n: 'Unifonic', ic: '🟣', tag: 'SMS + WhatsApp · UAE & GCC', why: 'Strong in the UAE and GCC: registers your AD- sender name with Etisalat and du, Arabic support, local team.', url: 'https://www.unifonic.com/', ch: ['sms'], f: [['key', 'App SID', 'From Unifonic console › Messaging › Applications'], ['sender', 'Sender name', 'Your approved sender, e.g. AD-SAMSURYA']] },
    { id: 'twilio', n: 'Twilio', ic: '🔴', tag: 'SMS + WhatsApp · global', why: 'The best-known messaging API, clear pricing and documentation. Needs a UAE sender ID registration for SMS.', url: 'https://www.twilio.com/try-twilio', ch: ['sms', 'wa'], f: [['sid', 'Account SID', 'Starts with AC… (Twilio console home)'], ['key', 'Auth token', 'Twilio console home › Auth token'], ['sender', 'Sender name / Messaging Service SID', 'e.g. AD-SAMSURYA or MG…'], ['wanum', 'WhatsApp number (optional)', 'e.g. +9715XXXXXXXX'], ['tpl', 'WhatsApp template Content SID (optional)', 'HX… approved template']] },
    { id: 'wati', n: 'Wati', ic: '🟢', tag: 'WhatsApp broadcasts · real estate favourite', why: 'Official WhatsApp Business API with broadcasts, team inbox and approved templates; widely used by Dubai agencies.', url: 'https://www.wati.io/', ch: ['wa'], f: [['url', 'API endpoint', 'Wati › API Docs, e.g. https://live-mt-server.wati.io/123456'], ['key', 'Access token', 'Wati › API Docs › Access token'], ['tpl', 'Approved template name', 'e.g. new_launch_update']] },
    { id: 'custom', n: 'Use my own provider', ic: '⚙️', tag: 'Any SMS / WhatsApp API', why: 'Already have a provider? Connect any HTTPS API that accepts a JSON POST.', url: '', ch: ['sms', 'wa'], f: [['url', 'API URL (https)', 'The provider\'s send endpoint'], ['hdr', 'Auth header name', 'Usually Authorization'], ['key', 'Auth header value', 'e.g. Bearer xxxxx'], ['sender', 'Sender name (optional)', ''], ['body', 'JSON body', '{"to":"{to}","text":"{text}","from":"{sender}"}']] }
  ];
  var api = function (d) { return window.PLAPI ? PLAPI.post(d) : Promise.reject(new Error('no api')) };
  var ERR = { auth: 'Please log in again.', expired: 'Please log in again.', prov: 'Pick a provider.', key: 'The API key / token is missing.', url: 'The API URL must start with https://', nocfg: 'Connect a provider first.', consent: 'Please confirm that everyone on the list agreed to hear from you.', hours: 'Promotional messages can only go out between 7:00 and 21:00 UAE time. Try again then, or untick "promotional" for service updates to existing clients.', to: 'Add at least one number.', enc: 'Secure storage is not switched on yet, so the keys were not saved. Please tell Sam.', max: 'At most 300 numbers per send. Split the list.' };
  function css() { if (document.getElementById('bkcss')) return; var s = document.createElement('style'); s.id = 'bkcss';
    s.textContent = '.bk-pv{display:grid;gap:8px;margin:10px 0}.bk-pv button{text-align:left;padding:12px;border-radius:14px;border:1px solid rgba(128,128,128,.3);background:rgba(128,128,128,.06);color:inherit;font-family:inherit}.bk-pv button.on{border:2px solid #D4AF37;background:rgba(212,175,55,.12)}.bk-pv b{display:block;font:900 16px Montserrat,system-ui}.bk-pv small{display:block;font:700 11.5px Montserrat,system-ui;color:#D4AF37;margin:2px 0}.bk-pv span{display:block;font:600 12.5px/1.4 Montserrat,system-ui;opacity:.8}' +
      '.bk-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(128,128,128,.12);margin:6px 0 12px}.bk-tabs button{border:0;border-radius:10px;padding:9px 4px;background:transparent;color:inherit;font:800 13px Montserrat,system-ui;opacity:.75}.bk-tabs button.on{background:linear-gradient(180deg,#F3DC97,#C9A23F);color:#0E1F3D;opacity:1}' +
      '.bk-ok{padding:10px 12px;border-radius:12px;background:rgba(60,230,122,.12);border:1px solid rgba(60,230,122,.5);font:700 13px Montserrat,system-ui;margin:8px 0}.bk-rule{font-size:12px!important;line-height:1.45;padding:8px 10px;border-radius:10px;background:rgba(255,181,71,.1);border:1px dashed rgba(255,181,71,.55);margin:8px 0}.bk-ck{display:flex;gap:8px;align-items:flex-start;margin:8px 0;font:600 13px/1.4 Montserrat,system-ui}.bk-ck input{width:20px;height:20px;flex:none;margin-top:1px}' +
      '.bk-ls{max-height:220px;overflow:auto;border:1px solid rgba(128,128,128,.25);border-radius:12px;padding:4px 8px;margin:6px 0}.bk-ls label{display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(128,128,128,.12);font-size:13.5px}.bk-ls label:last-child{border:0}.bk-ls small{opacity:.65;margin-left:auto;font-size:11.5px}';
    document.head.appendChild(s) }
  // ⚠️ disclaimer before any bulk WhatsApp / SMS / email tool opens (Sam, 21 Dec 2026): shown once per app session, must be accepted
  var DTX = 'These providers are suggestions only. Wealth Path Planner and Sam Surya do not own, run or control them, and are not responsible for their services, prices, security, privacy policies or how they store and use your contacts\' data. You sign up with and use the provider at your own risk, under their terms and privacy policy, so read those first. You are responsible for following UAE law when you message people: their consent, data protection and the rules for advertising messages.';
  function disc(cb) { css(); var ok = 0; try { ok = sessionStorage.getItem('pl_bkdisc') === '1' } catch (e) {} if (ok) { cb(); return }
    var m = document.createElement('div'); m.className = 'ob-wel'; m.id = 'bkdisc'; m.style.zIndex = '10060';
    m.innerHTML = '<div style="max-width:440px;margin:0 auto;text-align:left"><h2 style="margin:0 0 8px">⚠️ Before you continue</h2><p class="sub" style="font-size:14px;line-height:1.5">' + esc(DTX) + '</p><label class="bk-ck"><input type="checkbox" id="bkdok"><span>I have read this and accept it.</span></label><button type="button" class="btn full" id="bkdgo" disabled>Continue</button><button type="button" class="btn ghost full" id="bkdno" style="margin-top:6px">Cancel</button></div>';
    document.body.appendChild(m); var g = m.querySelector('#bkdgo');
    m.querySelector('#bkdok').onchange = function () { g.disabled = !this.checked };
    m.querySelector('#bkdno').onclick = function () { m.remove() };
    g.onclick = function () { try { sessionStorage.setItem('pl_bkdisc', '1') } catch (e) {} m.remove(); cb() } }
  var CFG = null;
  function get() { return api({ a: 'pl_bulk_get' }).then(function (j) { CFG = j && j.ok ? j.cfg : null; return CFG }).catch(function () { return CFG }) }
  // the contacts with a phone number in Lead to Deal
  function contacts(D) { var C = D.crm || {}, out = [], seen = {};
    (C.clients || []).forEach(function (c) { var ph = String(c.ph || '').replace(/[^\d+]/g, ''); if (ph.length < 8 || seen[ph]) return; seen[ph] = 1;
      var op = (C.opps || []).filter(function (o) { return o.cid === c.id }), act = op.filter(function (o) { return !o.life || o.life === 'active' }).length, src = (op[0] || {}).src || '';
      out.push({ id: c.id, name: c.n || '', to: ph, act: act, src: src, lost: op.length && !act }) });
    return out }
  function open(D, k, tab, ch0) { disc(function () { open2(D, k, tab, ch0) }) }
  function open2(D, k, tab, ch0) {
    css(); var o = document.getElementById('bkov'); if (o) o.remove(); o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'bkov'; o.setAttribute('data-noclamp', '1'); document.body.appendChild(o);
    var st = { tab: tab || 'send', pick: null, ch: ch0 === 'wa' ? 'wa' : 'sms', sel: {}, filt: 'act', busy: 0, msg: '' };
    var draw = function () {
      var cfg = CFG, P = cfg ? PROV.filter(function (x) { return x.id === cfg.prov })[0] : null, h = '<div style="max-width:480px;margin:0 auto;text-align:left"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">📣 Bulk SMS & WhatsApp</h2><button type="button" class="btn ghost sm" id="bkx">✕</button></div>' +
        '<div class="bk-tabs">' + [['send', '📤 Send'], ['conn', '🔌 Connect'], ['pick', '⭐ Providers']].map(function (x) { return '<button type="button" data-bkt="' + x[0] + '" class="' + (st.tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>' }).join('') + '</div>';
      if (st.tab === 'pick') {
        h += '<p class="sub">Three providers that work well for agents in the UAE. Sign up on their site, then come back to 🔌 Connect.</p><div class="bk-pv">' + PROV.map(function (x) { return '<button type="button" data-bkp="' + x.id + '"><b>' + x.ic + ' ' + esc(x.n) + '</b><small>' + esc(x.tag) + '</small><span>' + esc(x.why) + '</span>' + (x.url ? '<span style="margin-top:6px;color:#D4AF37;font-weight:800">Sign up ↗</span>' : '<span style="margin-top:6px;font-weight:800">Connect ›</span>') + '</button>' }).join('') + '</div>' +
          '<p class="sub" style="font-size:11.5px">Not paid recommendations. Prices change: check each site. WhatsApp bulk needs the official WhatsApp Business API with approved templates; the normal WhatsApp app is not for bulk sending.</p>';
      } else if (st.tab === 'conn') {
        var pid = st.pick || (cfg && cfg.prov) || 'unifonic', X = PROV.filter(function (x) { return x.id === pid })[0];
        h += (cfg ? '<div class="bk-ok">✅ Connected: ' + esc(P ? P.n : cfg.prov) + (cfg.sender ? ' · ' + esc(cfg.sender) : '') + (cfg.key ? ' · key ' + esc(cfg.key) : '') + '<br><small>Saved encrypted on the Planner server; the full key is never shown again.</small></div>' : '') +
          '<label class="lbl">Provider</label><select class="sel" id="bkpv">' + PROV.map(function (x) { return '<option value="' + x.id + '"' + (x.id === pid ? ' selected' : '') + '>' + x.ic + ' ' + esc(x.n) + '</option>' }).join('') + '</select>' +
          X.f.map(function (f) { var v = cfg && cfg.prov === pid ? (cfg[f[0]] || '') : ''; return '<label class="lbl">' + esc(f[1]) + '</label>' + (f[0] === 'body' ? '<textarea class="in" id="bkf_' + f[0] + '" rows="3" placeholder="' + esc(f[2]) + '">' + esc(v) + '</textarea>' : '<input class="in" id="bkf_' + f[0] + '" autocomplete="off" placeholder="' + esc(f[2]) + '" value="' + esc(v) + '">') + (f[2] && f[0] !== 'body' ? '' : '') }).join('') +
          (pid === 'custom' ? '<p class="sub" style="font-size:12px">In the JSON body, {to} is the number with +, {to_plain} without +, {text} your message, {name} the contact\'s name, {sender} your sender.</p>' : '') +
          '<div class="row" style="gap:6px;margin-top:10px"><button type="button" class="btn" id="bksave" style="flex:2">🔌 Save & connect</button>' + (cfg ? '<button type="button" class="btn ghost" id="bkdel" style="flex:1">Disconnect</button>' : '') + '</div>' +
          (X.url ? '<p class="sub" style="font-size:12px;margin-top:8px">No account yet? <a href="' + X.url + '" target="_blank" rel="noopener" style="color:#D4AF37;font-weight:800">Sign up with ' + esc(X.n) + ' ↗</a></p>' : '');
      } else {
        if (!cfg) { h += '<p class="sub">Connect a provider first: ⭐ pick one, sign up, then 🔌 paste the API details once.</p><button type="button" class="btn full" data-bkt="pick">⭐ See the 3 recommended providers</button>' }
        else {
          var chs = P ? P.ch : ['sms', 'wa']; if (chs.indexOf(st.ch) < 0) st.ch = chs[0];
          var L = contacts(D).filter(function (c) { return st.filt === 'all' ? true : st.filt === 'act' ? c.act : c.lost }), n = Object.keys(st.sel).filter(function (x) { return st.sel[x] }).length;
          h += '<div class="bk-ok" style="margin-top:0">' + (P ? P.ic + ' ' + esc(P.n) : esc(cfg.prov)) + (cfg.sender ? ' · ' + esc(cfg.sender) : '') + '</div>' +
            (chs.length > 1 ? '<div class="bk-tabs" style="grid-template-columns:1fr 1fr">' + chs.map(function (c) { return '<button type="button" data-bkc="' + c + '" class="' + (st.ch === c ? 'on' : '') + '">' + (c === 'sms' ? '📱 SMS' : '💬 WhatsApp') + '</button>' }).join('') + '</div>' : '') +
            '<label class="lbl">Campaign name</label><input class="in" id="bkcamp" placeholder="e.g. Golf Trails launch" value="' + esc(st.camp || '') + '">' +
            (st.ch === 'wa' && (cfg.tpl || cfg.prov === 'wati') ? '<p class="sub" style="margin:8px 0">💬 WhatsApp sends your approved template <b>' + esc(cfg.tpl || '(set it in 🔌 Connect)') + '</b>, with each contact\'s first name filled in. Change the template in 🔌 Connect.</p>' :
              '<label class="lbl">Message</label><textarea class="in" id="bktx" rows="4" placeholder="Hi {name}, …">' + esc(st.tx || '') + '</textarea><small class="sub" id="bklen">' + (st.tx || '').length + ' characters · {name} = first name</small>') +
            '<label class="lbl" style="margin-top:10px">Who gets it</label><div class="bk-tabs">' + [['act', 'Active leads'], ['lost', 'Past / lost'], ['all', 'Everyone']].map(function (x) { return '<button type="button" data-bkf="' + x[0] + '" class="' + (st.filt === x[0] ? 'on' : '') + '">' + x[1] + '</button>' }).join('') + '</div>' +
            (L.length ? '<div class="row" style="gap:6px"><button type="button" class="btn ghost sm" id="bkall">Select all ' + L.length + '</button><button type="button" class="btn ghost sm" id="bknone">Clear</button></div><div class="bk-ls">' + L.map(function (c) { return '<label><input type="checkbox" data-bks="' + esc(c.to) + '" data-nm="' + esc(c.name) + '"' + (st.sel[c.to] ? ' checked' : '') + '>' + esc(c.name || c.to) + '<small>' + esc(c.to) + (c.src ? ' · ' + esc(c.src) : '') + '</small></label>' }).join('') + '</div>' : '<p class="sub">No contacts with a phone number in Lead to Deal for this filter.</p>') +
            '<label class="lbl">…or paste numbers (one per line, "number, name" works too)</label><textarea class="in" id="bkpaste" rows="3" placeholder="0501234567, Ahmed">' + esc(st.paste || '') + '</textarea>' +
            '<label class="bk-ck"><input type="checkbox" id="bkpromo"' + (st.promo === false ? '' : ' checked') + '><span>This is a <b>promotional</b> message (launches, offers). Untick for service updates to existing clients.</span></label>' +
            '<label class="bk-ck"><input type="checkbox" id="bkcons"' + (st.cons ? ' checked' : '') + '><span>Everyone on this list enquired with me or agreed to receive my messages, and I will remove anyone who opts out.</span></label>' +
            '<div class="bk-rule">🇦🇪 UAE rules: promotional SMS must come from an <b>AD-</b> sender name, go out only <b>07:00–21:00</b>, and include an opt-out (added automatically). WhatsApp needs an approved template and opt-in. Fines are high: send only to people who said yes.</div>' +
            '<button type="button" class="btn full" id="bkgo"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? '⏳ Sending…' : '📤 Send to <span id="bkn">' + (n + pasted().length) + '</span>') + '</button>' + (st.msg ? '<div class="' + (/^✅/.test(st.msg) ? 'bk-ok' : 'bk-rule') + '">' + st.msg + '</div>' : '');
        }
      }
      o.innerHTML = h + '<p class="sub" style="font-size:11px;line-height:1.45;margin-top:14px;opacity:.75">⚠️ ' + esc(DTX) + '</p></div>';
      var q = function (s2) { return o.querySelector(s2) };
      q('#bkx').onclick = function () { o.remove() };
      [].forEach.call(o.querySelectorAll('[data-bkt]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-bkt'); draw() } });
      [].forEach.call(o.querySelectorAll('[data-bkp]'), function (b) { b.onclick = function () { var x = PROV.filter(function (y) { return y.id === b.getAttribute('data-bkp') })[0]; if (x.url) try { window.open(x.url, '_blank', 'noopener') } catch (e) {} st.pick = x.id; st.tab = 'conn'; draw() } });
      if (q('#bkpv')) q('#bkpv').onchange = function () { st.pick = this.value; draw() };
      if (q('#bksave')) q('#bksave').onclick = function () { var pid = q('#bkpv').value, X = PROV.filter(function (x) { return x.id === pid })[0], c = { prov: pid }; X.f.forEach(function (f) { var e = q('#bkf_' + f[0]); if (e) c[f[0]] = e.value.trim() }); this.disabled = true; this.textContent = '⏳ Connecting…';
        api({ a: 'pl_bulk_cfg', c: JSON.stringify(c) }).then(function (j) { if (j && j.ok) { CFG = j.cfg; st.tab = 'send'; st.msg = '✅ Connected. Send yourself a test first: paste your own number below.' } else alert(ERR[j && j.err] || 'Could not save. Please check the details.'); draw() }).catch(function () { alert('No connection. Try again.'); draw() }) };
      if (q('#bkdel')) q('#bkdel').onclick = function () { if (!confirm('Disconnect this provider? The saved keys are deleted from the Planner server.')) return; api({ a: 'pl_bulk_del' }).then(function () { CFG = null; draw() }) };
      [].forEach.call(o.querySelectorAll('[data-bkc]'), function (b) { b.onclick = function () { keep(); st.ch = b.getAttribute('data-bkc'); draw() } });
      [].forEach.call(o.querySelectorAll('[data-bkf]'), function (b) { b.onclick = function () { keep(); st.filt = b.getAttribute('data-bkf'); draw() } });
      [].forEach.call(o.querySelectorAll('[data-bks]'), function (b) { b.onchange = function () { st.sel[b.getAttribute('data-bks')] = b.checked ? b.getAttribute('data-nm') || '' : 0; cnt() } });
      if (q('#bkall')) q('#bkall').onclick = function () { keep(); [].forEach.call(o.querySelectorAll('[data-bks]'), function (b) { st.sel[b.getAttribute('data-bks')] = b.getAttribute('data-nm') || '' }); draw() };
      if (q('#bknone')) q('#bknone').onclick = function () { keep(); st.sel = {}; draw() };
      if (q('#bktx')) q('#bktx').oninput = function () { st.tx = this.value; q('#bklen').textContent = this.value.length + ' characters · ' + Math.max(1, Math.ceil(this.value.length / (/[^\x00-\x7F]/.test(this.value) ? 70 : 160))) + ' SMS each · {name} = first name' };
      if (q('#bkpaste')) q('#bkpaste').oninput = function () { st.paste = this.value; cnt() };
      if (q('#bkgo')) q('#bkgo').onclick = function () { keep(); var list = Object.keys(st.sel).filter(function (x) { return st.sel[x] !== 0 && st.sel[x] != null && st.sel[x] !== false }).map(function (x) { return { to: x, name: st.sel[x] || '' } }).concat(pasted());
        if (!list.length) { alert('Pick contacts or paste numbers.'); return } if (!st.cons) { alert(ERR.consent); return } if (st.ch === 'sms' && !(st.tx || '').trim()) { alert('Write the message.'); return }
        if (!confirm('Send ' + (st.ch === 'sms' ? 'SMS' : 'WhatsApp') + ' to ' + list.length + ' number' + (list.length > 1 ? 's' : '') + ' through ' + (P ? P.n : cfg.prov) + '?\nCampaign: ' + (st.camp || 'Campaign') + '\n\nYour provider charges for each message.')) return;
        st.busy = 1; draw();
        api({ a: 'pl_bulk_send', ch: st.ch, text: st.tx || '', camp: st.camp || 'Campaign', promo: st.promo === false ? '0' : '1', consent: '1', to: JSON.stringify(list.slice(0, 300)) }).then(function (j) { st.busy = 0;
          if (j && j.ok) { st.msg = '✅ Sent ' + j.sent + (j.failed ? ' · ' + j.failed + ' failed' : '') + '. Added to today\'s daily log' + (j.errs && j.errs.length ? '<br><small>' + j.errs.map(esc).join('<br>') + '</small>' : ''); if (j.sent) logIt(D, k, st.ch, j.sent, st.camp) }
          else st.msg = '⚠️ ' + (ERR[j && j.err] || 'Not sent: ' + esc((j && j.err) || 'error')); draw() }).catch(function () { st.busy = 0; st.msg = '⚠️ No connection. Nothing was sent.'; draw() }) };
      function keep() { var a = q('#bkcamp'); if (a) st.camp = a.value; var b2 = q('#bktx'); if (b2) st.tx = b2.value; var c2 = q('#bkpaste'); if (c2) st.paste = c2.value; var d2 = q('#bkpromo'); if (d2) st.promo = d2.checked; var e2 = q('#bkcons'); if (e2) st.cons = e2.checked }
      function cnt() { var e = q('#bkn'); if (e) e.textContent = Object.keys(st.sel).filter(function (x) { return st.sel[x] !== 0 && st.sel[x] !== false }).length + pasted().length }
    };
    function pasted() { return String(st.paste || '').split(/\n+/).map(function (l) { var p = l.split(','), to = String(p[0] || '').replace(/[^\d+]/g, ''); return to.length >= 8 ? { to: to, name: String(p[1] || '').trim() } : null }).filter(Boolean) }
    o.innerHTML = '<p style="text-align:center">⏳</p>'; get().then(function () { if (!CFG && !tab) st.tab = 'pick'; draw() });
  }
  // every send counts in today's daily log: messages total + SMS / WhatsApp / campaign split
  function logIt(D, k, ch, n, camp) { try { if (window.SUBC) { var parts = {}; parts[ch === 'wa' ? 'wa' : 'sms'] = n; SUBC.logToday(D, 'msg', n, parts); if (camp) { var cp = { campN: {} }; cp.campN[String(camp).slice(0, 40)] = n; cp.camp = 0; SUBC.add(D, new Date().toISOString().slice(0, 10), 'msg', cp) } } if (k && k.save) k.save() } catch (e) {} }
  function card() { return '<div class="h2">📣 Bulk SMS & WhatsApp</div><p class="sub">Send a launch or an update to your leads in one go, through your own SMS / WhatsApp provider. Every send goes into today\'s log.</p><div class="grid2"><button class="btn" data-bk="send">📤 Send a campaign</button><button class="btn ghost" data-bk="pick">⭐ Providers</button></div>' }
  function bind(el, D, k) { [].forEach.call(el.querySelectorAll('[data-bk]'), function (b) { b.onclick = function () { open(D, k, b.getAttribute('data-bk') === 'pick' ? 'pick' : null) } }) }
  window.BULK = { open: open, card: card, bind: bind, disc: disc };
})();
