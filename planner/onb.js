// Getting started (Sam, 6 Dec 2026): sign up with the minimum, then inside the app:
// 1) complete my profile (or upload a CV to prefill it), 2) write my first goal, 3) build my goal ladder,
// one rung at a time with a short lesson: this month → this year → 3 years → 5 years → 10 years.
(function () {
  var CSS = '.ob-st{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid rgba(243,220,151,.22);border-radius:14px;margin-top:8px;background:rgba(255,255,255,.03)}.ob-st.on{border-color:#ffd23f;box-shadow:0 0 0 1px rgba(255,210,63,.3)}.ob-st.ok{opacity:.65}.ob-n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 14px Montserrat,system-ui,sans-serif;background:#14213d;color:#ffd23f;border:1px solid rgba(243,220,151,.4)}.ob-st.ok .ob-n{background:#3ce6d2;color:#0b1222;border-color:#3ce6d2}.ob-st b{display:block;color:#fff;font:800 15px Montserrat,system-ui,sans-serif}.ob-st small{display:block;color:#9FB2CF;font:600 12.5px/1.4 Montserrat,system-ui,sans-serif}' +
    '.ob-bar{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:8px 0 2px}.ob-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#3ce6d2)}' +
    '.ob-cv{display:block;border:1.5px dashed rgba(60,230,210,.6);border-radius:14px;padding:12px;text-align:center;color:#3ce6d2;font:800 14px Montserrat,system-ui,sans-serif;cursor:pointer;margin:10px 0}.ob-cv input{display:none}' +
    '.ob-lad{position:relative;margin-top:8px}.ob-r{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-left:3px solid rgba(243,220,151,.25);margin-left:10px}.ob-r.ok{border-left-color:#3ce6d2}.ob-r.on{border-left-color:#ffd23f;background:rgba(255,210,63,.06);border-radius:0 12px 12px 0}.ob-r i{font-style:normal;font-size:20px;flex:none}.ob-r b{display:block;color:#F3DC97;font:800 12px Montserrat,system-ui,sans-serif;letter-spacing:.05em}.ob-r span{display:block;color:#fff;font:700 14.5px/1.35 Montserrat,system-ui,sans-serif}.ob-r em{display:block;font-style:normal;color:#9FB2CF;font:600 12px/1.4 Montserrat,system-ui,sans-serif}' +
    '.ob-tip{border:1px solid rgba(60,230,210,.35);border-radius:14px;padding:10px 12px;margin:8px 0;background:rgba(60,230,210,.06);color:#d8f7f2;font:600 13px/1.5 Montserrat,system-ui,sans-serif}.ob-tip b{color:#3ce6d2}';
  CSS += '.ob-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.ob-ch button{border:1px solid rgba(243,220,151,.35);background:rgba(255,255,255,.05);color:#fff;font:700 13px Montserrat,system-ui,sans-serif;border-radius:20px;padding:8px 12px;cursor:pointer}.ob-ch button.on{background:#ffd23f;color:#0b1222;border-color:#ffd23f}';
  var RUNGS = [
    ['m', '📅', 'This month', 'One small win you control, by the end of this month.', 'Make it a number and a date. Small is fine: small wins build the habit.', ['Save AED 2,000 this month', 'Make 100 calls and book 5 meetings', 'Clear my smallest credit card']],
    ['y', '🗓️', 'This year', 'What must be true by 31 December?', 'Your monthly goal × 12, plus one stretch. This is the goal your daily steps serve.', ['AED 30,000 saved for a property deposit', 'Close 12 deals, AED 300,000 commission', 'Pay off my car loan']],
    ['3', '🚀', 'In 3 years', 'A big step that changes your life.', 'Pick a milestone you can see: a property, a business, a debt-free life. The Planner turns it into a date.', ['Own my first off-plan apartment', 'AED 250,000 invested and growing', 'Start my own agency or side business']],
    ['5', '🏘️', 'In 5 years', 'Your money starts working for you.', 'Think income, not only savings: rent, dividends, a business that pays you.', ['2 properties, rent pays half my expenses', 'Net worth AED 2 million', 'Kids’ school fees covered by passive income']],
    ['10', '🏁', 'In 10 years', 'Your freedom picture: your number.', 'Recurring income pays all your family’s expenses, and your net worth reaches your number. Put it in 🏁 My number and watch the countdown.', ['Passive income pays all family expenses', 'My number: AED 10 million', 'Retire my parents and travel twice a year']]];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function css() { if (!document.getElementById('obcss')) { var s = document.createElement('style'); s.id = 'obcss'; s.textContent = CSS; document.head.appendChild(s) } }
  function prof(D) { return D.prof = D.prof || {} }
  function lad(D) { return D.ladder = D.ladder || {} }
  function profDone(D) { var p = prof(D); return !!p.role || !!p.skip }
  function goalDone(D) { return !!(D.goal && String(D.goal.text || '').trim().length >= 4) }
  function ladN(D) { var l = lad(D); return RUNGS.filter(function (r) { return String(l[r[0]] || '').trim() }).length }
  function stepNow(D) { return !profDone(D) ? 1 : !goalDone(D) ? 2 : ladN(D) < 5 ? 3 : 4 }

  // ---------- CV reading: in the browser only, nothing is uploaded ----------
  function loadJS(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s) }) }
  function cvText(file) {
    var n = (file.name || '').toLowerCase();
    if (/\.pdf$/.test(n)) return loadJS('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js').then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      return file.arrayBuffer().then(function (b) { return pdfjsLib.getDocument({ data: b }).promise }).then(function (pdf) {
        var all = [], go = function (i) { if (i > Math.min(pdf.numPages, 4)) return all.join('\n'); return pdf.getPage(i).then(function (pg) { return pg.getTextContent() }).then(function (tc) { var line = '', ly = null; tc.items.forEach(function (it) { var y = Math.round(it.transform[5]); if (ly !== null && Math.abs(y - ly) > 2) { all.push(line); line = '' } line += (line && !/\s$/.test(line) ? ' ' : '') + it.str; ly = y }); all.push(line); return go(i + 1) }) };
        return go(1);
      });
    });
    if (/\.docx$/.test(n)) return loadJS('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js').then(function () { return file.arrayBuffer().then(function (b) { return mammoth.extractRawText({ arrayBuffer: b }) }).then(function (r) { return r.value }) });
    return file.text();
  }
  var CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Al Ain', 'Riyadh', 'Jeddah', 'Doha', 'Muscat', 'Kuwait', 'Manama', 'Kathmandu', 'Pokhara', 'Mumbai', 'Delhi', 'Bangalore', 'Karachi', 'Lahore', 'Dhaka', 'Manila', 'London', 'Cairo'];
  var IND = [['Real estate', /real estate|property|broker|brokerage|leasing|realtor/i], ['Sales', /\bsales\b|business development|account manager/i], ['Banking & finance', /bank|finance|accountant|audit|investment/i], ['Hospitality', /hotel|hospitality|restaurant|f&b|chef/i], ['Construction & engineering', /engineer|construction|site|mep|civil/i], ['IT & tech', /software|developer|it support|data|tech/i], ['Healthcare', /nurse|doctor|clinic|hospital|pharma/i], ['Retail', /retail|store|cashier|merchandis/i], ['Aviation & travel', /airline|aviation|cabin crew|travel/i], ['Education', /teacher|school|tutor|lecturer/i], ['Logistics', /logistic|warehouse|driver|supply chain/i]];
  var JOBS = ['Real estate agent / broker', 'Sales executive', 'Business owner', 'Manager', 'Accountant', 'Banker', 'Engineer', 'IT / software', 'Nurse', 'Doctor', 'Teacher', 'Hotel & hospitality', 'Chef / restaurant', 'Cabin crew / airline', 'Driver', 'Security', 'Construction / technician', 'Retail / shop staff', 'Admin / office', 'Marketing', 'HR', 'Government employee', 'Freelancer', 'Student', 'Housewife / homemaker', 'Other'];
  var EXP = [['0', 'Under 1 year'], ['2', '1–3 years'], ['4', '3–5 years'], ['7', '5–10 years'], ['12', '10+ years']];
  function jobOf(role) { if (!role) return ''; var r = role.toLowerCase(), m = { 'Real estate agent / broker': /real estate|property|broker|realtor|leasing/, 'Sales executive': /sales|business development/, 'Accountant': /account|audit/, 'Banker': /bank|relationship manager/, 'Engineer': /engineer/, 'IT / software': /software|developer|it |data/, 'Nurse': /nurse/, 'Doctor': /doctor|physician/, 'Teacher': /teacher|lecturer|tutor/, 'Manager': /manager|director|head/, 'Driver': /driver/, 'Marketing': /marketing/, 'HR': /\bhr\b|human resource|recruit/, 'Admin / office': /admin|assistant|secretary|receptionist/ }; for (var j in m) if (m[j].test(r)) return j; return JOBS.indexOf(role) >= 0 ? role : 'Other' }
  function expBand(n) { if (n == null || n === '') return ''; n = +n; return n < 1 ? '0' : n < 3 ? '2' : n < 5 ? '4' : n < 10 ? '7' : '12' }
  function cvParse(t) {
    var L = String(t || '').split(/\r?\n/).map(function (s) { return s.replace(/\s+/g, ' ').trim() }).filter(Boolean), o = {};
    var em = t.match(/[\w.+-]+@[\w-]+\.[\w.-]+/); if (em) o.email = em[0];
    var ph = t.match(/(\+?\d[\d\s-]{8,15}\d)/); if (ph) o.phone = ph[1].replace(/\s+/g, ' ');
    for (var i = 0; i < Math.min(5, L.length); i++) { if (/^[A-Za-z][A-Za-z .'-]{3,40}$/.test(L[i]) && L[i].split(' ').length <= 4 && !/curriculum|resume|vitae|profile/i.test(L[i])) { o.name = L[i]; break } }
    var ex = -1; L.forEach(function (s, k) { if (ex < 0 && /^(work |professional |employment )?(experience|history)\b/i.test(s)) ex = k });
    var pick = function (s) { var m = s.match(/^(.{2,60}?)\s+(?:at|@|-|–|—|\||,)\s+(.{2,60})$/); return m ? { role: m[1].trim(), work: m[2].replace(/\s*\(?\b(19|20)\d{2}\b.*$/, '').trim() } : null };
    if (ex >= 0) for (var j = ex + 1; j < Math.min(L.length, ex + 8); j++) { var r = pick(L[j]); if (r && !/\d{4}/.test(r.role)) { o.role = r.role; o.work = r.work; break } if (!o.role && /manager|agent|consultant|engineer|officer|executive|specialist|assistant|director|advisor|analyst|developer|nurse|teacher|supervisor|sales/i.test(L[j]) && L[j].length < 60) o.role = L[j] }
    var ys = (t.match(/\b(19[89]\d|20[0-3]\d)\b/g) || []).map(Number).filter(function (y) { return y <= new Date().getFullYear() }); if (ys.length > 1) o.exp = Math.max(0, new Date().getFullYear() - Math.min.apply(null, ys));
    CITIES.some(function (c) { if (new RegExp('\\b' + c + '\\b', 'i').test(t)) { o.city = c; return true } });
    IND.some(function (x) { if (x[1].test(t)) { o.ind = x[0]; return true } });
    return o;
  }

  // ---------- the Getting started card ----------
  function card(D, k) {
    css(); var st = stepNow(D), p = prof(D), l = lad(D), n = ladN(D), pct = Math.round(((profDone(D) ? 1 : 0) + (goalDone(D) ? 1 : 0) + n / 5) / 3 * 100);
    if (st === 4) return ladderCard(D, k, true);
    var first = String((k.S && k.S.name) || '').split(' ')[0];
    var row = function (i, h, sub) { return '<div class="ob-st' + (i < st ? ' ok' : i === st ? ' on' : '') + '"><span class="ob-n">' + (i < st ? '✓' : i) + '</span><div><b>' + h + '</b><small>' + sub + '</small></div></div>' };
    var h = '<div class="h2">🧭 Getting started' + (first ? ', ' + esc(first) : '') + '</div><p class="sub">Three short steps. They take about 5 minutes and make every number in your Planner about you.</p><div class="ob-bar"><i style="width:' + pct + '%"></i></div><div class="sub">' + pct + '% done</div>' +
      row(1, 'Complete my profile', 'Where you work and what you do, so tips and examples fit you.') +
      row(2, 'Write my first goal', 'One sentence: what you want, and by when.') +
      row(3, 'Build my goal ladder', 'This month → this year → 3 years → 5 years → 10 years' + (n ? ' · ' + n + ' of 5' : ''));
    if (st === 1) h += '<div style="margin-top:12px"><label class="ob-cv">📄 Upload my CV to fill this in<br><small style="color:#9FB2CF;font:600 12px Montserrat,system-ui,sans-serif">PDF, Word or text. It is read on your phone only and never uploaded.</small><input type="file" id="obcv" accept=".pdf,.docx,.txt"></label><div class="sub" id="obcvm" style="text-align:center"></div>' +
      '<label class="lbl" for="obw">Where I work (company, optional)</label><input class="in" id="obw" value="' + esc(p.work || '') + '" placeholder="e.g. Emaar, my own business">' +
      '<label class="lbl" for="obj">My profession</label><select class="sel" id="obj"><option value="">Tap to choose…</option>' + JOBS.map(function (x) { return '<option value="' + x + '"' + (jobOf(p.role) === x ? ' selected' : '') + '>' + x + '</option>' }).join('') + '</select>' +
      '<input class="in" id="obr" value="' + esc(p.role && jobOf(p.role) === 'Other' ? p.role : '') + '" placeholder="Type your job title" style="margin-top:6px;' + (jobOf(p.role) === 'Other' ? '' : 'display:none') + '">' +
      '<div class="grid2" style="grid-template-columns:1fr"><div><label class="lbl" for="obi">Industry</label><select class="sel" id="obi"><option value="">Choose…</option>' + IND.map(function (x) { return x[0] }).concat(['Government', 'Self-employed', 'Student', 'Other']).map(function (x) { return '<option value="' + x + '"' + (p.ind === x ? ' selected' : '') + '>' + x + '</option>' }).join('') + '</select></div></div>' +
      '<label class="lbl">Experience</label><div class="ob-ch" id="obx">' + EXP.map(function (x) { return '<button type="button" data-ex="' + x[0] + '"' + (expBand(p.exp) === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>' }).join('') + '</div>' +
      '<div class="grid2"><div><label class="lbl" for="obc">City I live in</label><input class="in" id="obc" value="' + esc(p.city || '') + '" placeholder="e.g. Dubai"></div><div><label class="lbl" for="obh">Home country</label><input class="in" id="obh" value="' + esc(p.home || '') + '" placeholder="e.g. Nepal"></div></div>' +
      '<label class="lbl" for="obp">How I get paid</label><select class="sel" id="obp">' + [['salary', 'Monthly salary'], ['comm', 'Commission (agent, sales)'], ['both', 'Salary + commission'], ['biz', 'My own business'], ['none', 'Not earning right now']].map(function (x) { return '<option value="' + x[0] + '"' + (p.pay === x[0] ? ' selected' : '') + '>' + x[1] + '</option>' }).join('') + '</select>' +
      '<button class="btn full" id="obsv" style="margin-top:12px">Save my profile →</button><div class="sw" style="text-align:center;margin-top:6px"><a href="#" id="obsk" style="color:#9FB2CF">Skip for now</a></div></div>';
    else if (st === 2) h += '<div class="ob-tip">💡 <b>How to write a goal that works:</b> what you want + a number + a date. “Own a 1-bedroom in JVC by 2029” beats “be rich”.</div><label class="lbl" for="obg">My first goal</label><input class="in" id="obg" value="' + esc((D.goal && D.goal.text) || '') + '" placeholder="e.g. Own my first property in Dubai">' +
      '<label class="lbl" for="oby">By (year)</label><input class="in" id="oby" type="number" value="' + esc((D.goal && D.goal.year) || new Date().getFullYear() + 3) + '"><button class="btn full" id="obgs" style="margin-top:12px">Save my goal →</button>';
    var c = k.card(h); c.id = 'honb'; c.className += ' full';
    if (st === 1) {
      var fi = c.querySelector('#obcv'), msg = c.querySelector('#obcvm');
      fi.onchange = function () {
        var f = fi.files[0]; if (!f) return; msg.textContent = 'Reading your CV…';
        cvText(f).then(function (t) {
          var o = cvParse(t), got = [];
          [['obw', 'work'], ['obc', 'city']].forEach(function (x) { if (o[x[1]]) { c.querySelector('#' + x[0]).value = o[x[1]]; got.push(x[1]) } });
          if (o.role) { var jb = jobOf(o.role); c.querySelector('#obj').value = jb; c.querySelector('#obr').value = o.role; c.querySelector('#obr').style.display = jb === 'Other' ? '' : 'none'; got.push('role') }
          if (o.exp != null) { setEx(expBand(o.exp)); got.push('exp') }
          if (o.ind) { c.querySelector('#obi').value = o.ind; got.push('ind') }
          if (/real estate|sales/i.test(o.ind || '')) c.querySelector('#obp').value = 'comm';
          p.cv = { name: f.name, at: new Date().toISOString().slice(0, 10) };
          msg.innerHTML = got.length ? '✅ Filled in from your CV. Check each box and fix anything that\'s wrong.' : 'We couldn\'t read much from this file. Please type your details below.';
        }).catch(function () { msg.textContent = 'This file couldn\'t be read. Please type your details below.' });
      };
      var ex = expBand(p.exp), setEx = function (v) { ex = v; [].forEach.call(c.querySelectorAll('[data-ex]'), function (b) { b.classList.toggle('on', b.getAttribute('data-ex') === v) }) };
      [].forEach.call(c.querySelectorAll('[data-ex]'), function (b) { b.onclick = function () { setEx(b.getAttribute('data-ex')) } });
      var js = c.querySelector('#obj'); js.onchange = function () { var o2 = js.value === 'Other'; c.querySelector('#obr').style.display = o2 ? '' : 'none'; if (o2) c.querySelector('#obr').focus(); var ind = { 'Real estate agent / broker': 'Real estate', 'Sales executive': 'Sales', 'Accountant': 'Banking & finance', 'Banker': 'Banking & finance', 'Engineer': 'Construction & engineering', 'IT / software': 'IT & tech', 'Nurse': 'Healthcare', 'Doctor': 'Healthcare', 'Teacher': 'Education', 'Hotel & hospitality': 'Hospitality', 'Chef / restaurant': 'Hospitality', 'Cabin crew / airline': 'Aviation & travel', 'Driver': 'Logistics', 'Retail / shop staff': 'Retail', 'Construction / technician': 'Construction & engineering', 'Government employee': 'Government', 'Business owner': 'Self-employed', 'Freelancer': 'Self-employed', 'Student': 'Student' }[js.value]; if (ind && !c.querySelector('#obi').value) c.querySelector('#obi').value = ind; if (/Real estate|Sales/.test(js.value)) c.querySelector('#obp').value = 'comm'; else if (js.value === 'Business owner') c.querySelector('#obp').value = 'biz'; else if (/Student|Housewife/.test(js.value)) c.querySelector('#obp').value = 'none' };
      c.querySelector('#obsv').onclick = function () {
        var v = function (id) { return c.querySelector('#' + id).value.trim() };
        var role = v('obj') === 'Other' ? v('obr') : v('obj');
        if (!role) { msg.textContent = 'Pick your profession (or tap Skip for now).'; return }
        p.work = v('obw') || (/Student|Housewife|Freelancer|Business owner/.test(role) ? role : ''); p.role = role; p.ind = v('obi'); p.exp = ex === '' ? null : +ex; p.city = v('obc'); p.home = v('obh'); p.pay = v('obp'); p.at = new Date().toISOString().slice(0, 10);
        if (D.plan && (p.pay === 'salary' || p.pay === 'none') && D.plan.pro === 'realestate' && !(D.plan.deals || []).length) D.plan.pro = 'employee';
        k.save(); if (window.FX && FX.tick) FX.tick(); k.go('home');
      };
      c.querySelector('#obsk').onclick = function (e) { e.preventDefault(); p.skip = 1; k.save(); k.go('home') };
    } else if (st === 2) {
      c.querySelector('#obgs').onclick = function () { var t = c.querySelector('#obg').value.trim(); if (t.length < 4) return; D.goal.text = t; D.goal.year = +c.querySelector('#oby').value || D.goal.year; k.save(); if (window.FX && FX.win) FX.win('Your first goal is written ✍️', t); k.go('home') };
    } else ladderInto(D, k, c);
    return c;
  }
  // ---------- the goal ladder: one rung at a time, each with its lesson ----------
  function ladderHTML(D, edit) {
    var l = lad(D), nx = -1; RUNGS.forEach(function (r, i) { if (nx < 0 && !String(l[r[0]] || '').trim()) nx = i }); if (edit != null) nx = edit;
    var pay = prof(D).pay, ag = pay === 'comm' || pay === 'both';
    var h = '<div class="ob-lad">' + RUNGS.map(function (r, i) {
      var v = String(l[r[0]] || '').trim(), on = i === nx;
      return '<div class="ob-r' + (v && !on ? ' ok' : '') + (on ? ' on' : '') + '"><i>' + r[1] + '</i><div style="flex:1;min-width:0"><b>' + r[2].toUpperCase() + '</b>' + (v && !on ? '<span class="notranslate">' + esc(v) + '</span><a href="#" data-obe="' + i + '" style="color:#3ce6d2;font:700 12px Montserrat,system-ui,sans-serif">✏️ Edit</a>' : on ? '' : '<em>' + r[3] + '</em>') +
        (on ? '<span style="font-size:13.5px">' + r[3] + '</span><div class="ob-tip">🎓 ' + r[4] + '<br><b>Examples:</b> ' + (ag && i < 2 ? [r[5][1], r[5][0]] : r[5]).map(esc).join(' · ') + '</div><input class="in" id="obl" value="' + esc(v) + '" placeholder="' + esc(r[5][0]) + '"><button class="btn full" id="obls" style="margin-top:8px" data-k="' + r[0] + '">' + (i < 4 ? 'Save and go to “' + RUNGS[i + 1][2].toLowerCase() + '” →' : 'Save my ladder 🏁') + '</button>' : '') + '</div></div>';
    }).join('') + '</div>';
    return h;
  }
  function ladderInto(D, k, c, edit) {
    var box = document.createElement('div'); box.innerHTML = ladderHTML(D, edit); c.appendChild(box); wire(D, k, c);
  }
  function wire(D, k, c) {
    var b = c.querySelector('#obls'); if (b) { var inp = c.querySelector('#obl'); inp.onkeydown = function (e) { if (e.key === 'Enter') b.click() }; b.onclick = function () { var v = inp.value.trim(); if (v.length < 3) { inp.focus(); return } var l = lad(D), was = ladN(D); l[b.getAttribute('data-k')] = v; l.at = new Date().toISOString().slice(0, 10); k.save(); if (ladN(D) === 5 && was < 5 && window.FX && FX.win) FX.win('Your goal ladder is ready 🪜', 'Month → year → 3 → 5 → 10 years'); else if (window.FX && FX.tick) FX.tick(); k.go('home') } }
    [].forEach.call(c.querySelectorAll('[data-obe]'), function (a) { a.onclick = function (e) { e.preventDefault(); window.__obe = +a.getAttribute('data-obe'); k.go('home') } });
  }
  function ladderCard(D, k) {
    css(); var e = window.__obe; window.__obe = null;
    var c = k.card('<div class="h2">🪜 My goal ladder</div><p class="sub">Every rung holds up the next one. Check it each month and move it up when you hit it.</p>' + ladderHTML(D, e != null ? e : null) +
      '<div class="ob-tip" style="margin-top:10px">🎓 <b>Next lesson:</b> ' + lesson(D) + '</div>');
    c.id = 'hladder'; wire(D, k, c); return c;
  }
  var LESSONS = ['Break this month’s goal into 4 weekly steps and put them in 📅 Calendar.', 'Add what you earn and spend in 💰 Money: your monthly goal needs a monthly number.', 'Put everything you own and owe in 📈 Portfolio. Your 3-year goal starts from your net worth today.', 'Open 🔮 Future: your wealth funnel shows if your 5- and 10-year goals add up.', 'Do your ☀️ routine and ✍️ journal every day this week. Habits move the ladder, not wishes.', 'On the 1st of each month, read your ladder. Hit a rung? Move it up and celebrate.'];
  function lesson(D) { var i = Math.floor((Date.now() - new Date((lad(D).at || new Date().toISOString().slice(0, 10)) + 'T00:00:00')) / 6048e5); return LESSONS[Math.max(0, Math.min(LESSONS.length - 1, i))] }
  window.ONB = { card: card, step: stepNow, parse: cvParse, rungs: RUNGS };
})();
