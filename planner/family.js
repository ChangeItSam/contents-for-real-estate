/* FAM — Life & Family in the Planner (Sam, 11 Dec 2026; Phase 1 of his Lifestyle & Family spec, on the Planner's own stack).
   Questions one at a time (skippable) → family circle and people profiles → important dates with real reminders
   (phone-calendar feed, email reminders, in-app notes) → suggested goals the member approves, edits, postpones or rejects
   → a family dashboard. Data: D.fam (the member's own Planner data; never shown in Admin). Logic: family-engine.js (FENG). */
(function () {
  var E = function () { return window.FENG };
  var IMG = '/planner/img/goals/';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var nice = function (s) { if (!s) return ''; var d = new Date((s.length === 5 ? '2000-' + s : s) + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] + (s.length === 10 ? ' ' + d.getFullYear() : '') };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };

  function F(D) { var x = D.fam = D.fam || {}; x.a = x.a || {}; x.people = x.people || []; x.dates = x.dates || []; x.goals = x.goals || []; x.skip = x.skip || {}; x.sent = x.sent || {}; x.lead = x.lead || [7, 1, 0]; x.feb29 = x.feb29 || 'feb28'; return x }

  var REL = [['spouse', '💍 Wife / husband'], ['partner', '❤️ Partner'], ['child', '🧒 Child'], ['parent', '👵 Parent'], ['grand', '👴 Grandparent'], ['sibling', '👫 Brother / sister'], ['relative', '👪 Relative'], ['friend', '🤝 Close friend'], ['other', '⭐ Someone important'], ['pet', '🐾 Pet']];
  var RI = {}; REL.forEach(function (r) { RI[r[0]] = r[1].split(' ')[0] });
  var relName = function (r) { var x = REL.filter(function (y) { return y[0] === r })[0]; return x ? x[1].replace(/^\S+\s/, '') : 'Someone' };
  var ASP = [['home', '🏡 Dream home'], ['car', '🚗 Dream car'], ['travel', '✈️ Family holidays'], ['fin', '🛡️ Financial security'], ['lux', '✨ Luxury experiences'], ['peace', '🌿 Simple, peaceful living'], ['adv', '🧗 Adventure'], ['dev', '📚 Personal growth'], ['edu', '🎓 Education'], ['retire', '🏖️ Retirement lifestyle'], ['comm', '🤲 Giving back'], ['spirit', '🕊️ Faith and reflection'], ['hobby', '🎨 Hobbies'], ['near', '🏘️ Living closer to family']];

  // ---------- questions: [key, section, question, type, options, extra] ----------
  var Q = [
    ['name', '👋 About you', 'What should we call you?', 'text', null, { ph: 'Your first name or nickname' }],
    ['status', '👋 About you', 'What is your relationship status?', 'one', [['single', 'Single'], ['partner', 'In a relationship'], ['married', 'Married'], ['sep', 'Separated or divorced'], ['wid', 'Widowed'], ['na', 'Prefer not to say']], { why: 'We never assume. This only shapes which ideas we suggest.' }],
    ['kids', '👋 About you', 'Do you have children?', 'one', [['no', 'No'], ['yes', 'Yes'], ['soon', 'Expecting or planning'], ['na', 'Prefer not to say']]],
    ['away', '👋 About you', 'Do you live away from your family (another city or country)?', 'one', [['no', 'No, we live close'], ['yes', 'Yes, away from my family'], ['some', 'Some of them']]],
    ['city', '👋 About you', 'Where do you live?', 'text', null, { ph: 'e.g. Dubai, UAE' }],
    ['sat', '👋 About you', 'How happy are you with your lifestyle today?', 'scale', null, { lo: 'Not happy', hi: 'Very happy' }],
    ['pri', '👋 About you', 'What matters most to you right now? Pick up to 3.', 'multi', [['family', '👪 Family'], ['partner', '❤️ My relationship'], ['kids', '🧒 My children'], ['parents', '👵 My parents'], ['health', '💪 Health'], ['money', '💰 Money'], ['career', '💼 Career'], ['me', '🧘 Time for me'], ['faith', '🕊️ Faith'], ['fun', '🎉 Fun and experiences']], { max: 3 }],
    ['ideal', '✨ My ideal life', 'Describe your ideal life in one or two lines.', 'text', null, { ph: 'e.g. A calm home, time with my family every evening, a trip every year', long: 1 }],
    ['asp', '✨ My ideal life', 'Which dreams are yours? Pick any.', 'cards', ASP],
    ['travel', '✨ My ideal life', 'How often would you like to travel?', 'one', [['none', 'Not a priority'], ['1', 'Once a year'], ['2', 'Twice a year'], ['3', 'Three times or more']]],
    ['dest', '✨ My ideal life', 'Which places would you love to visit?', 'text', null, { ph: 'e.g. Japan, Nepal, Switzerland' }],
    ['y3', '✨ My ideal life', 'What would you like to have achieved in 3 years?', 'text', null, { ph: 'e.g. Own our home, a family trip each year', long: 1 }],
    ['stop', '✨ My ideal life', 'What is stopping you today?', 'multi', [['time', '⏰ Not enough time'], ['money', '💸 Money'], ['work', '💼 Work'], ['dist', '🌍 Distance from family'], ['energy', '🔋 Energy'], ['start', '🤷 Don\'t know where to start']]],
    ['hnow', '👪 My family', 'About how many hours a week do you spend with family now?', 'num', null, { min: 0, max: 100, unit: 'hours a week', ph: 'e.g. 6' }],
    ['hwant', '👪 My family', 'How many hours a week would you like?', 'num', null, { min: 0, max: 100, unit: 'hours a week', ph: 'e.g. 12' }],
    ['sup', '👪 My family', 'How would you like to support your parents?', 'multi', [['calls', '📞 Regular calls'], ['visit', '✈️ Visit them'], ['bring', '🏙️ Bring them to visit me'], ['money', '💰 Money support'], ['none', 'Not needed / not applicable']]],
    ['trad', '👪 My family', 'Is there a family tradition you want to keep or start?', 'text', null, { ph: 'e.g. Friday family dinner, Dashain together' }],
    ['happy', '👪 My family', 'What does a happy family life mean to you?', 'text', null, { ph: 'In your own words', long: 1 }],
    ['bud', '💰 Money and time', 'Monthly budget for lifestyle and family (outings, gifts, fun)?', 'num', null, { min: 0, max: 1e6, unit: 'AED a month', ph: 'e.g. 3000', why: 'Used to check which goals are affordable. We never assume a dream is affordable.' }],
    ['trav', '💰 Money and time', 'Yearly travel budget?', 'num', null, { min: 0, max: 1e7, unit: 'AED a year', ph: 'e.g. 15000' }],
    ['gift', '💰 Money and time', 'Yearly budget for gifts and celebrations?', 'num', null, { min: 0, max: 1e7, unit: 'AED a year', ph: 'e.g. 5000' }],
    ['hfree', '💰 Money and time', 'How many free hours a week can you give to family plans?', 'num', null, { min: 0, max: 100, unit: 'hours a week', ph: 'e.g. 8' }],
    ['days', '💰 Money and time', 'Which days suit family time best?', 'multi', [['Mon', 'Mon'], ['Tue', 'Tue'], ['Wed', 'Wed'], ['Thu', 'Thu'], ['Fri', 'Fri'], ['Sat', 'Sat'], ['Sun', 'Sun']]],
    ['leave', '💰 Money and time', 'How many days of annual leave do you get?', 'num', null, { min: 0, max: 365, unit: 'days a year', ph: 'e.g. 30' }]
  ];

  function css() { if (document.getElementById('fmcss')) return; var s = document.createElement('style'); s.id = 'fmcss';
    s.textContent = '.fmq{position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.92);display:flex;align-items:center;justify-content:center;padding:14px}.fmq>.card{max-width:560px;width:100%;margin:0;max-height:calc(100dvh - 28px);overflow:auto;text-align:left;box-sizing:border-box}' +
      '.fmo{display:block;width:100%;text-align:left;margin:6px 0;padding:12px 14px;border-radius:14px;border:1px solid rgba(243,220,151,.28);background:rgba(255,255,255,.04);color:inherit;font:700 15px Montserrat,system-ui;cursor:pointer}.fmo.on{border-color:#ffd23f;background:rgba(255,210,63,.16)}' +
      '.fmcards{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fmcards .fmo{margin:0;font-size:14px;padding:14px 10px}.fmbar{height:6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin:6px 0 10px}.fmbar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#3ce6d2)}' +
      '.fmsec{font:800 12px Montserrat;letter-spacing:.08em;color:#F3DC97;text-transform:uppercase}.fmscale{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.fmscale button{padding:10px 0;border-radius:10px;border:1px solid rgba(243,220,151,.28);background:rgba(255,255,255,.04);color:inherit;font:800 14px Montserrat;cursor:pointer}.fmscale button.on{background:#ffd23f;color:#111827;border-color:#ffd23f}' +
      '.fmseg{display:flex;gap:6px;flex-wrap:wrap}.fmseg .btn{flex:1 1 auto;padding:8px 10px;font-size:12.5px}.fmhero{position:relative;border-radius:16px;overflow:hidden;margin:-4px -4px 12px}.fmhero img{width:100%;height:130px;object-fit:cover;display:block;filter:brightness(.55)}.fmhero div{position:absolute;left:14px;right:14px;bottom:10px;color:#fff}.fmhero b{display:block;font:900 20px Montserrat}.fmhero small{color:#F3DC97;font-weight:700}' +
      '.fmrow{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}.fmrow:last-child{border-bottom:0}.fmrow .tx{flex:1;min-width:0}.fmrow .tx b{display:block}.fmrow .tx small{display:block;color:#9FB2CF}.fmdays{flex:none;min-width:58px;text-align:center;border-radius:12px;padding:6px 4px;background:rgba(255,210,63,.12);border:1px solid rgba(255,210,63,.35);font:900 18px Montserrat;color:#ffd23f}.fmdays small{display:block;font:700 10px Montserrat;color:#F3DC97}' +
      '.fmcircle{position:relative;width:min(340px,86vw);aspect-ratio:1;margin:6px auto 4px}.fmcircle .ring{position:absolute;inset:12%;border:2px dashed rgba(243,220,151,.35);border-radius:50%}.fmcircle .me,.fmcircle .pp{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:inherit;cursor:pointer;font:700 11px Montserrat;max-width:90px}' +
      '.fmcircle .av{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:linear-gradient(160deg,#1a3b84,#0b1f55);border:2px solid #ffd23f}.fmcircle .me .av{width:74px;height:74px;font-size:30px;background:#ffd23f;color:#111827;border-color:#fff}.fmcircle .pp span:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:90px}' +
      '.fmchip{display:inline-block;margin:3px 4px 3px 0;padding:6px 10px;border-radius:20px;border:1px solid rgba(243,220,151,.35);background:rgba(255,255,255,.04);color:inherit;font:700 12.5px Montserrat;cursor:pointer}.fmchip.on{background:#ffd23f;color:#111827;border-color:#ffd23f}' +
      '.fmg{border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:12px;margin:10px 0;background:rgba(255,255,255,.03)}.fmg h4{margin:0 0 4px;font:800 16px Montserrat}.fmg .why{color:#9FB2CF;font-size:13px;margin:0 0 8px}.fmtag{display:inline-block;font:800 11px Montserrat;padding:3px 8px;border-radius:8px;margin:0 4px 4px 0;background:rgba(255,255,255,.07)}.fmtag.ok{background:rgba(60,230,210,.15);color:#3ce6d2}.fmtag.tight{background:rgba(255,210,63,.15);color:#ffd23f}.fmtag.over{background:rgba(255,93,122,.15);color:#ff7a90}' +
      '.fmg details{margin-top:6px}.fmg summary{cursor:pointer;color:#F3DC97;font-weight:700;font-size:13px}.fmg ul{margin:6px 0;padding-left:18px;font-size:13px;line-height:1.5}.fmacts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.fmacts .btn{flex:1 1 auto}.fmck{flex:none;width:26px;height:26px;border-radius:8px;border:2px solid #ffd23f;background:none;color:#111827;font-weight:900;cursor:pointer}.fmck.on{background:#ffd23f}' +
      '#fmmeter{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:6px;align-items:stretch;padding:8px max(10px,env(safe-area-inset-left));background:rgba(5,11,24,.96);border-top:1px solid rgba(255,210,63,.45);box-shadow:0 -8px 24px rgba(0,0,0,.35);backdrop-filter:blur(8px)}#fmmeter .fmr{flex:none;background:none;border:0;padding:0;cursor:pointer;color:inherit}' +
      '#fmmeter .fmc{flex:1;min-width:0;text-align:left;border:1px solid rgba(243,220,151,.3);border-radius:12px;background:rgba(255,255,255,.04);color:#fff;padding:5px 8px;cursor:pointer;font:700 12px Montserrat,system-ui;line-height:1.25}#fmmeter .fmc b{font-size:14px;color:#ffd23f}#fmmeter .fmc.ok b{color:#3ce6d2}#fmmeter .fmc small{display:block;color:#AFC0D8;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fmmeter .fmc em{display:block;font-style:normal;color:#fff;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '@media (min-width:1000px){#fmmeter{left:50%;right:auto;transform:translateX(-50%);width:min(1100px,96vw);border:1px solid rgba(255,210,63,.45);border-radius:16px 16px 0 0;padding:10px 14px calc(10px + env(safe-area-inset-bottom))}#fmmeter .fmc b{font-size:16px}#fmmeter .fmc em{font-size:12.5px}}' +
      '.fmqa{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.fmqa .btn{padding:10px 4px;font-size:12px}@media (max-width:420px){.fmqa{grid-template-columns:1fr 1fr}}';
    document.head.appendChild(s) }
  var hero = function (img, t, s) { return '<div class="fmhero" data-nolt><img alt="" src="' + IMG + img + '.jpg"><div style="color:#fff"><b style="color:#fff">' + t + '</b>' + (s ? '<small style="color:#F3DC97">' + s + '</small>' : '') + '</div></div>' };   // white text on the photo in every theme

  // ---------- occasions: people's birthdays/anniversaries plus custom dates ----------
  function occasions(x) {
    var L = [];
    x.people.forEach(function (p) {
      if (p.bd) L.push({ id: 'bd_' + p.id, pid: p.id, kind: 'bd', title: p.name + '\'s birthday', date: p.bd, rep: 'y', lead: p.lead || x.lead, icon: '🎂' });
      if (p.ann) L.push({ id: 'an_' + p.id, pid: p.id, kind: 'ann', title: (p.rel === 'spouse' ? 'Wedding anniversary' : 'Anniversary') + ' with ' + p.name, date: p.ann, rep: 'y', lead: p.alead || [30, 14, 7, 3, 1, 0], icon: '💍' });
    });
    x.dates.forEach(function (d) { L.push({ id: 'dt_' + d.id, did: d.id, pid: d.pid, kind: d.kind || 'other', title: d.title, date: d.date, rep: d.rep, lead: d.lead || x.lead, icon: d.icon || '📅' }) });
    return L;
  }
  function upcoming(x, from, n) {
    var fb = x.feb29; return occasions(x).map(function (o) { var nx = E().nextOcc(o, from, fb); return nx ? Object.assign({ next: nx, in: E().days(from, nx), n: E().nth(o, nx) }, o) : null }).filter(Boolean).sort(function (a, b) { return a.next < b.next ? -1 : 1 }).slice(0, n || 99);
  }
  var label = function (o) { return o.title + (o.n ? (o.kind === 'bd' ? ' (turns ' + o.n + ')' : o.kind === 'ann' ? ' (' + E().ord(o.n) + ')' : '') : '') };
  var inTxt = function (n) { return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days' };

  // ---------- reminders: phone-calendar feed (D.cal), email reminders (/api/pl/rems), in-app notes ----------
  function sync(D, k) {
    var x = F(D), td = ld(), fb = x.feb29; D.cal = (D.cal || []).filter(function (e) { return String(e.id || '').indexOf('fm_') !== 0 });
    var mail = [];
    occasions(x).forEach(function (o) {
      E().reminders(o, td, 400, fb).forEach(function (r) {
        var on = r[2], n = r[1], oo = Object.assign({}, o, { n: E().nth(o, on) });
        var t = n === 0 ? o.icon + ' ' + label(oo) : '🔔 ' + label(oo) + ' in ' + n + ' day' + (n > 1 ? 's' : '') + ': ' + E().step(o.kind, n);
        D.cal.push({ id: 'fm_' + o.id + '_' + n + '_' + on.replace(/-/g, ''), date: r[0], time: n === 0 ? '08:00' : '19:00', title: t, done: false, remind: 1, fam: 1 });
        if (r[0] <= E().addD(td, 60)) mail.push({ id: o.id + '_' + n + '_' + on, day: r[0], title: t.slice(0, 140), note: n ? 'Next step: ' + E().step(o.kind, n) + '. Open Family in your Planner.' : 'Have a lovely day. Open Family in your Planner to save the memory.' });
      });
    });
    var days = (x.a.days || []).map(function (d) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(d) }).filter(function (n) { return n >= 0 }), dw = days.length ? days[0] : 6;
    x.goals.filter(function (g) { return g.st === 'active' }).forEach(function (g) {
      (g.acts || []).forEach(function (a, i) {
        if (a[0] === 'w') { var diff = (dw - new Date().getDay() + 7) % 7; D.cal.push({ id: 'fm_g' + g.id + '_' + i, date: E().addD(td, diff), time: '19:00', title: '👪 ' + a[1], done: false, remind: 1, rep: 'w', until: g.by, dl: {}, fam: 1 }) }
        else if (a[0] === 'm') { for (var m = 0; m < 12; m++) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m + (m === 0 && new Date().getDate() > 25 ? 1 : 0)); var dd = new Date(d); dd.setDate(dd.getDate() + ((dw - dd.getDay() + 7) % 7)); var ds = ld(dd); if (ds < td || ds > g.by) continue; D.cal.push({ id: 'fm_g' + g.id + '_' + i + '_' + m, date: ds, time: '19:00', title: '👪 ' + a[1], done: false, remind: 1, fam: 1 }) } }
      });
    });
    if (window.FAM2) FAM2.sync(D, x, td, mail);
    mail.sort(function (a, b) { return a.day < b.day ? -1 : 1 }); mail = mail.slice(0, 60); var sig = JSON.stringify(mail), S3 = (k && k.S) || window.__plS;
    if (sig !== x.mailSig && S3 && S3.t) { x.mailSig = sig; try { fetch('/api/pl/rems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S3.t, em: S3.em || '', kind: 'fam', list: mail }) }).catch(function () { x.mailSig = '' }) } catch (e) {} }
  }
  function tick(D) {   // while the app is open: today's family reminders appear once as a note
    var x = F(D), td = ld(); if (!window.PLNOTE) return;
    (D.cal || []).forEach(function (e) { if (e.fam && e.date === td && !e.rep && !x.sent[e.id]) { x.sent[e.id] = 1; try { PLNOTE('👪 Family', e.title) } catch (er) {} } });
    Object.keys(x.sent).forEach(function (id) { if (!(D.cal || []).some(function (e) { return e.id === id })) delete x.sent[id] });
  }

  // ---------- questions (one per screen; skip any; continue later) ----------
  function ask(D, k, only) {
    css(); var x = F(D), A = x.a, L = only ? Q.filter(function (q) { return only.indexOf(q[0]) >= 0 }) : Q, i = only ? 0 : Math.min(x.qi || 0, L.length - 1);
    var o = document.createElement('div'); o.className = 'fmq'; document.body.appendChild(o);
    var close = function () { o.remove(); document.removeEventListener('keydown', kd); k.save(); k.go('fam') }, kd = function (e) { if (e.key === 'Escape') close() };
    document.addEventListener('keydown', kd);
    var show = function () {
      if (i >= L.length) { if (!only) { x.done = 1; x.qi = 0; regen(D) } close(); if (!only && window.FX && FX.win) FX.win('Your family plan is ready 👪', 'Check the goals we suggest and approve the ones you want'); return }
      var q = L[i], v = A[q[0]], ex = q[5] || {}, body = '';
      if (q[3] === 'one') body = q[4].map(function (p) { return '<button class="fmo' + (v === p[0] ? ' on' : '') + '" data-v="' + p[0] + '">' + esc(p[1]) + '</button>' }).join('');
      else if (q[3] === 'multi' || q[3] === 'cards') body = '<div class="' + (q[3] === 'cards' ? 'fmcards' : '') + '">' + q[4].map(function (p) { return '<button class="fmo' + ((v || []).indexOf(p[0]) >= 0 ? ' on' : '') + '" data-m="' + p[0] + '">' + esc(p[1]) + '</button>' }).join('') + '</div>';
      else if (q[3] === 'scale') body = '<div class="fmscale">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button data-v="' + n + '" class="' + (+v === n ? 'on' : '') + '">' + n + '</button>' }).join('') + '</div><div class="row" style="justify-content:space-between;margin-top:4px"><small class="sub">' + esc(ex.lo) + '</small><small class="sub">' + esc(ex.hi) + '</small></div>';
      else body = (ex.long ? '<textarea class="in" id="fmin" rows="3" placeholder="' + esc(ex.ph || '') + '">' + esc(v || '') + '</textarea>' : '<input class="in" id="fmin" ' + (q[3] === 'num' ? 'type="number" inputmode="numeric"' : '') + ' placeholder="' + esc(ex.ph || '') + '" value="' + esc(v == null ? '' : v) + '">') + (ex.unit ? '<small class="sub">' + esc(ex.unit) + '</small>' : '');
      o.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><span class="fmsec">' + q[1] + '</span><button class="btn ghost sm" id="fmx" style="flex:none">Later (Esc)</button></div><div class="fmbar"><i style="width:' + Math.round(i / L.length * 100) + '%"></i></div>' +
        '<div class="h2" style="margin:4px 0 10px">' + esc(q[2]) + '</div>' + body + (ex.why ? '<p class="sub" style="font-size:12px;margin-top:8px">💡 ' + esc(ex.why) + '</p>' : '') +
        '<div class="row" style="gap:6px;margin-top:12px">' + (i ? '<button class="btn ghost" id="fmb" style="flex:none">‹ Back</button>' : '') + '<button class="btn ghost" id="fmsk" style="flex:1">Skip</button><button class="btn" id="fmnx" style="flex:2">' + (i === L.length - 1 ? 'Finish ✓' : 'Next ›') + '</button></div><p class="sub" style="font-size:11px;text-align:center;margin:8px 0 0">' + (i + 1) + ' of ' + L.length + ' · saved as you go · private to you</p></div>';
      var next = function () { if (!only) x.qi = i + 1; i++; k.save(); show() };
      o.querySelector('#fmx').onclick = close; o.querySelector('#fmsk').onclick = next; var b = o.querySelector('#fmb'); if (b) b.onclick = function () { i--; show() };
      [].forEach.call(o.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { A[q[0]] = q[3] === 'scale' ? +b.getAttribute('data-v') : b.getAttribute('data-v'); next() } });
      [].forEach.call(o.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { var m = A[q[0]] = A[q[0]] || [], z = b.getAttribute('data-m'), j = m.indexOf(z);
        if (j >= 0) m.splice(j, 1); else { if (z === 'none') m.length = 0; else { var nn = m.indexOf('none'); if (nn >= 0) m.splice(nn, 1) } if (ex.max && m.length >= ex.max) return; m.push(z) } b.classList.toggle('on', m.indexOf(z) >= 0); if (z === 'none') [].forEach.call(o.querySelectorAll('[data-m]'), function (y) { y.classList.toggle('on', m.indexOf(y.getAttribute('data-m')) >= 0) }) } });
      o.querySelector('#fmnx').onclick = function () { var inp = o.querySelector('#fmin'); if (inp) { var val = inp.value.trim(); if (q[3] === 'num') { if (val !== '') { var nv = +val; if (isNaN(nv) || nv < (ex.min || 0) || nv > (ex.max || 1e9)) { inp.style.borderColor = '#ff5d7a'; return } A[q[0]] = nv } } else A[q[0]] = val.slice(0, 400) } next() };
      var inp = o.querySelector('#fmin'); if (inp && !('ontouchstart' in window)) inp.focus();
    };
    show();
  }

  // ---------- goals ----------
  function regen(D) {   // new ideas are added; ideas still waiting for approval are refreshed (names, amounts); approved ones are never touched
    var x = F(D), keep = {}; x.goals.forEach(function (g) { if (g.st !== 'sug' || /^(my|nt)/.test(g.id)) keep[g.id] = 1 });
    var s = E().suggest(x.a, x.people, ld(), Object.assign({}, x.skip, keep));
    x.goals = x.goals.filter(function (g) { return keep[g.id] });   // ideas that no longer fit the answers drop out
    s.forEach(function (g) { g.st = 'sug'; g.at = ld(); x.goals.push(g) }) }
  function toPlanner(D, g, on) {   // approved family goals also appear in Goals (category Family); they are not counted on the money dial
    D.goals = (D.goals || []).filter(function (y) { return y.id !== 'fg_' + g.id }); if (!on) return;
    D.goals.push({ id: 'fg_' + g.id, typeSet: 1, type: 'per', cat: 'family', fam: 1, text: g.title, by: String(g.by || '').slice(0, 7), amt: +g.cost > 0 ? +g.cost : undefined, unit: 'AED', at: ld() });
  }
  function gpct(g) { var m = g.ms || [], d = g.msd || []; return m.length ? Math.round(d.filter(Boolean).length / m.length * 100) : 0 }
  function goalCard(D, k, x, g) {
    var fe = E().feasOne(g, x.a), who = (g.people || []).map(function (id) { var p = x.people.filter(function (y) { return y.id === id })[0]; return p ? p.name : '' }).filter(Boolean);
    var tags = '<span class="fmtag">' + ({ high: '⭐ High priority', med: 'Medium priority', low: 'Low priority' }[g.pri] || '') + '</span><span class="fmtag">🗓️ By ' + nice(g.by) + '</span>' + (+g.cost > 0 ? '<span class="fmtag">💰 AED ' + f(g.cost) + (g.month ? ' · ' + f(g.month) + '/month' : '') + '</span>' : '<span class="fmtag">💚 Free</span>') + (g.hpw ? '<span class="fmtag">⏰ ' + g.hpw + ' h/week</span>' : '') + '<span class="fmtag ' + fe.k + '">' + (fe.k === 'ok' ? '✅' : fe.k === 'tight' ? '⚠️' : fe.k === 'over' ? '⛔' : '❔') + ' ' + esc(fe.t.split(' (')[0]) + '</span>';
    var det = '<details><summary>Full plan</summary><ul>' + (who.length ? '<li><b>With:</b> ' + esc(who.join(', ')) + '</li>' : '') + '<li><b>Needs:</b> ' + esc((g.res || []).join(', ')) + '</li><li><b>Success looks like:</b> ' + esc(g.crit) + '</li><li><b>We track:</b> ' + esc(g.measure) + '</li><li><b>Review:</b> ' + esc(g.review) + '</li>' + ((g.deps || []).length ? '<li><b>Depends on:</b> ' + esc(g.deps.join(', ')) + '</li>' : '') + ((g.acts || []).length ? '<li><b>Repeats in your calendar:</b> ' + esc(g.acts.map(function (a) { return (a[0] === 'w' ? 'weekly: ' : 'monthly: ') + a[1] }).join('; ')) + '</li>' : '') + '<li><b>Affordability:</b> ' + esc(fe.t) + '</li></ul></details>';
    var body = '<div class="fmg"><h4>' + esc(g.title) + '</h4><p class="why">💡 ' + esc(g.why) + '</p>' + tags;
    if (g.st === 'active') { var p = gpct(g); body += '<div class="fmbar"><i style="width:' + p + '%"></i></div><small class="sub">' + p + '% of milestones done</small>' + (g.ms || []).map(function (m, i) { var on = (g.msd || [])[i]; return '<div class="fmrow"><button class="fmck' + (on ? ' on' : '') + '" data-ms="' + g.id + '|' + i + '">' + (on ? '✓' : '') + '</button><div class="tx"><b style="font-weight:600">' + esc(m) + '</b></div></div>' }).join('') + det + '<div class="fmacts"><button class="btn ghost sm" data-ge="' + g.id + '">✏️ Edit</button><button class="btn ghost sm" data-gl="' + g.id + '">⏸ Later</button><button class="btn ghost sm" data-gr="' + g.id + '">🗑 Remove</button></div>' }
    else body += det + '<div class="fmacts">' + (g.st === 'sug' || g.st === 'later' ? '<button class="btn sm" data-ga="' + g.id + '">✅ Approve</button><button class="btn ghost sm" data-ge="' + g.id + '">✏️ Edit</button>' + (g.st === 'sug' ? '<button class="btn ghost sm" data-gl="' + g.id + '">⏸ Later</button>' : '') + '<button class="btn ghost sm" data-gx="' + g.id + '">✕ Not for me</button>' : '') + '</div>';
    return body + '</div>';
  }
  function bindGoals(D, k, el) {
    var x = F(D), G = function (id) { return x.goals.filter(function (g) { return g.id === id })[0] }, done = function () { sync(D, k); k.save(); k.go('fam') };
    [].forEach.call(el.querySelectorAll('[data-ga]'), function (b) { b.onclick = function () { var g = G(b.getAttribute('data-ga')); g.st = 'active'; g.msd = g.msd || []; toPlanner(D, g, 1); if (window.FX && FX.win) FX.win('Goal approved 👪', g.title); done() } });
    [].forEach.call(el.querySelectorAll('[data-gl]'), function (b) { b.onclick = function () { var g = G(b.getAttribute('data-gl')); g.st = 'later'; toPlanner(D, g, 0); done() } });
    [].forEach.call(el.querySelectorAll('[data-gx]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-gx'); x.skip[id] = 1; x.goals = x.goals.filter(function (g) { return g.id !== id }); done() } });
    [].forEach.call(el.querySelectorAll('[data-gr]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-gr'), g = G(id); if (!confirm('Remove "' + g.title + '"? Its calendar reminders stop too.')) return; x.skip[id] = 1; toPlanner(D, g, 0); x.goals = x.goals.filter(function (y) { return y.id !== id }); done() } });
    [].forEach.call(el.querySelectorAll('[data-ms]'), function (b) { b.onclick = function () { var p = b.getAttribute('data-ms').split('|'), g = G(p[0]); g.msd = g.msd || []; g.msd[+p[1]] = !g.msd[+p[1]]; if (gpct(g) === 100) { g.st = 'done'; g.doneAt = ld(); toPlanner(D, g, 0); if (window.FX && FX.win) FX.win('Family goal reached 🏆', g.title) } done() } });
    [].forEach.call(el.querySelectorAll('[data-ge]'), function (b) { b.onclick = function () { editGoal(D, k, G(b.getAttribute('data-ge'))) } });
  }
  function editGoal(D, k, g) {
    css(); var x = F(D), nw = !g; g = g || { id: 'my' + uid(), title: '', why: 'Your own goal.', cat: 'life', people: [], pri: 'med', by: E().addD(ld(), 180), cost: 0, month: 0, hpw: 0, res: [], ms: ['First step', 'Halfway', 'Done'], acts: [], crit: '', measure: 'Milestones done', deps: [], review: 'Every month', st: 'sug' };
    var o = document.createElement('div'); o.className = 'fmq'; document.body.appendChild(o);
    o.innerHTML = '<div class="card"><div class="h2">' + (nw ? '➕ My own family goal' : '✏️ Edit goal') + '</div><label class="lbl">Goal</label><input class="in" id="fgt" value="' + esc(g.title) + '" placeholder="e.g. Take Mum to Japan">' +
      '<div class="grid2"><div><label class="lbl">By when</label><input class="in" id="fgb" type="date" value="' + esc(g.by) + '"></div><div><label class="lbl">Total cost (AED, optional)</label><input class="in" id="fgc" type="number" inputmode="numeric" value="' + (+g.cost || '') + '"></div></div>' +
      '<label class="lbl">Already saved for it (AED)</label><input class="in" id="fgs" type="number" inputmode="numeric" value="' + (+g.saved || '') + '"><p class="sub" id="fgm" style="font-size:12.5px"></p>' +
      '<label class="lbl">Who is it with?</label><div>' + x.people.map(function (p) { return '<button type="button" class="fmchip' + ((g.people || []).indexOf(p.id) >= 0 ? ' on' : '') + '" data-gp="' + p.id + '">' + RI[p.rel] + ' ' + esc(p.name) + '</button>' }).join('') + (x.people.length ? '' : '<small class="sub">Add people in My circle first.</small>') + '</div>' +
      '<label class="lbl">Milestones (one per line)</label><textarea class="in" id="fgms" rows="4">' + esc((g.ms || []).join('\n')) + '</textarea>' +
      '<div class="row" style="gap:6px;margin-top:10px"><button class="btn ghost" id="fgx" style="flex:1">Cancel</button><button class="btn" id="fgo" style="flex:2">' + (nw ? 'Add as a suggestion' : 'Save') + '</button></div></div>';
    var pick = (g.people || []).slice(), calc = function () { var c = +o.querySelector('#fgc').value || 0, s = +o.querySelector('#fgs').value || 0, b = o.querySelector('#fgb').value; o.querySelector('#fgm').textContent = c > 0 && b ? '💡 Save about AED ' + f(E().perMonth(c, s, ld(), b)) + ' a month (AED ' + f(Math.max(0, c - s)) + ' left over ' + E().months(ld(), b) + ' months). ' + E().feasOne({ month: E().perMonth(c, s, ld(), b) }, x.a).t : '' };
    ['#fgc', '#fgs', '#fgb'].forEach(function (s) { o.querySelector(s).oninput = calc }); calc();
    [].forEach.call(o.querySelectorAll('[data-gp]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-gp'), j = pick.indexOf(id); if (j >= 0) pick.splice(j, 1); else pick.push(id); b.classList.toggle('on', j < 0) } });
    o.querySelector('#fgx').onclick = function () { o.remove() };
    o.querySelector('#fgo').onclick = function () { var t = o.querySelector('#fgt').value.trim(); if (!t) { o.querySelector('#fgt').style.borderColor = '#ff5d7a'; return }
      g.title = t.slice(0, 120); g.by = o.querySelector('#fgb').value || g.by; g.cost = Math.max(0, +o.querySelector('#fgc').value || 0); g.saved = Math.max(0, +o.querySelector('#fgs').value || 0); g.month = g.cost ? E().perMonth(g.cost, g.saved, ld(), g.by) : 0; g.people = pick; g.ms = o.querySelector('#fgms').value.split('\n').map(function (s) { return s.trim() }).filter(Boolean).slice(0, 12); g.crit = g.crit || 'Done by ' + nice(g.by);
      if (nw) x.goals.push(g); if (g.st === 'active') toPlanner(D, g, 1); o.remove(); sync(D, k); k.save(); k.go('fam') };
  }

  // ---------- people ----------
  function person(D, k, p) {
    css(); var x = F(D), nw = !p; p = p || { id: uid(), rel: 'spouse', notes: [], gifts: [] };
    var o = document.createElement('div'); o.className = 'fmq'; document.body.appendChild(o);
    var fld = function (id, lbl, v, ph, type) { return '<div><label class="lbl" for="' + id + '">' + lbl + '</label><input class="in" id="' + id + '"' + (type ? ' type="' + type + '"' : '') + ' value="' + esc(v || '') + '" placeholder="' + esc(ph || '') + '"></div>' };
    var bd = p.bd || '', bdy = bd.length === 10;
    o.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">' + (nw ? '➕ Add someone' : RI[p.rel] + ' ' + esc(p.name)) + '</div><button class="btn ghost sm" id="fpx" style="flex:none">Close</button></div>' +
      fld('fpn', 'Name', p.name, 'e.g. Shanti') + '<label class="lbl">Who are they to you?</label><select class="sel" id="fpr">' + REL.map(function (r) { return '<option value="' + r[0] + '"' + (p.rel === r[0] ? ' selected' : '') + '>' + r[1] + '</option>' }).join('') + '</select>' +
      '<div class="grid2"><div><label class="lbl" for="fpb">Birthday</label><input class="in" id="fpb" type="date" value="' + (bdy ? bd : bd ? '2000-' + bd : '') + '"></div><div><label class="lbl" for="fpa">Anniversary (optional)</label><input class="in" id="fpa" type="date" value="' + esc(p.ann || '') + '"></div></div>' +
      '<label class="row" style="gap:6px;align-items:center;font-size:12.5px;margin:4px 0"><input type="checkbox" id="fpy"' + (bd && !bdy ? ' checked' : '') + '> I don\'t know the birth year</label>' +
      '<div class="grid2">' + fld('fpc', 'City / country', p.city, 'e.g. Gorkha, Nepal') + '<div><label class="lbl" for="fpf">Keep in touch</label><select class="sel" id="fpf">' + [['', 'No reminder'], ['w', 'Every week'], ['2w', 'Every 2 weeks'], ['m', 'Every month']].map(function (z) { return '<option value="' + z[0] + '"' + ((p.call || '') === z[0] ? ' selected' : '') + '>' + z[1] + '</option>' }).join('') + '</select></div></div>' +
      '<details' + (nw ? '' : ' open') + '><summary class="lbl" style="cursor:pointer;color:#F3DC97">🎁 Likes and gift ideas</summary><div class="grid2">' + fld('fph', 'Hobbies', p.hob, 'e.g. cooking, cricket') + fld('fpco', 'Favourite colours', p.col, 'e.g. blue, gold') + fld('fpfo', 'Favourite food / restaurant', p.food, 'e.g. momo') + fld('fpfl', 'Favourite flowers', p.flw, 'e.g. roses') + fld('fpbr', 'Favourite brands', p.brand, 'e.g. Zara') + fld('fpsz', 'Sizes', p.size, 'e.g. M, shoe 38') + fld('fpgl', 'Gifts they love', p.glike, 'e.g. experiences, jewellery') + fld('fpgd', 'Gifts they don\'t like', p.gdis, 'e.g. perfume') + fld('fpdi', 'Food they avoid', p.diet, 'e.g. vegetarian') + '</div></details>' + '<div class="grid2">' + fld('fppa', 'Passport expiry (optional, for trip reminders)', p.pass, '', 'date') + '<div></div></div>' +
      (p.rel === 'child' ? '<p class="sub" style="font-size:11.5px">🔒 Children\'s details stay private to you. Add only what helps you plan.</p>' : '') +
      (nw ? '' : '<div class="lbl" style="margin-top:10px">📝 Notes ("She liked this handbag", "Dad wants to visit Dubai")</div><div id="fpnl">' + (p.notes || []).map(function (n, i) { return '<div class="fmrow"><div class="tx"><b style="font-weight:600">' + esc(n.t) + '</b><small>' + nice(n.at) + (n.to ? ' · ' + (n.to === 'gift' ? '🎁 gift idea' : '🎯 goal suggested') : '') + '</small></div>' + (n.to ? '' : '<button class="btn ghost sm" data-ng="' + i + '" style="flex:none" title="Save as a gift idea">🎁</button><button class="btn ghost sm" data-no="' + i + '" style="flex:none" title="Suggest as a goal">🎯</button>') + '<button class="btn ghost sm" data-nd="' + i + '" style="flex:none" aria-label="Delete note">✕</button></div>' }).join('') + '</div><div class="row" style="gap:6px"><input class="in" id="fpnt" placeholder="Add a note" style="flex:1;margin:0"><button class="btn sm" id="fpna" style="flex:none">Add</button></div>' +
        ((p.gifts || []).length ? '<div class="lbl" style="margin-top:10px">🎁 Gift ideas</div>' + p.gifts.map(function (gi, i) { return '<div class="fmrow"><button class="fmck' + (gi.got ? ' on' : '') + '" data-gg="' + i + '" title="Bought">' + (gi.got ? '✓' : '') + '</button><div class="tx"><b style="font-weight:600">' + esc(gi.t) + '</b><small>' + (gi.got ? 'Bought ' + nice(gi.got) : 'Idea saved ' + nice(gi.at)) + '</small></div><button class="btn ghost sm" data-gd="' + i + '" style="flex:none" aria-label="Delete gift idea">✕</button></div>' }).join('') : '')) +
      (nw ? '' : '<button class="btn ghost full" id="fpgi" style="margin-top:10px">💡 Gift ideas for ' + esc(p.name) + '</button>') + '<div class="row" style="gap:6px;margin-top:12px">' + (nw ? '' : '<button class="btn ghost" id="fpd" style="flex:1">🗑 Remove</button>') + '<button class="btn" id="fps" style="flex:2">Save</button></div></div>';
    var V = function (id) { var e = o.querySelector('#' + id); return e ? e.value.trim().slice(0, 200) : '' };
    var collect = function () { p.name = V('fpn'); p.rel = V('fpr'); var b = V('fpb'); p.bd = b ? (o.querySelector('#fpy').checked ? b.slice(5) : b) : ''; p.ann = V('fpa'); p.city = V('fpc'); p.call = V('fpf');
      p.hob = V('fph'); p.col = V('fpco'); p.food = V('fpfo'); p.flw = V('fpfl'); p.brand = V('fpbr'); p.size = V('fpsz'); p.glike = V('fpgl'); p.gdis = V('fpgd'); p.diet = V('fpdi'); p.pass = V('fppa') };
    var reopen = function () { o.remove(); k.save(); person(D, k, p) };
    o.querySelector('#fpx').onclick = function () { o.remove(); k.go('fam') };
    o.querySelector('#fps').onclick = function () { collect(); if (!p.name) { o.querySelector('#fpn').style.borderColor = '#ff5d7a'; return } if (nw) x.people.push(p); callGoal(D, p); if (x.done) regen(D); o.remove(); sync(D, k); k.save(); k.go('fam') };
    var dl = o.querySelector('#fpd'); if (dl) dl.onclick = function () { if (!confirm('Remove ' + p.name + ' and their dates, notes and gift ideas?')) return; x.people = x.people.filter(function (y) { return y.id !== p.id }); x.dates = x.dates.filter(function (d) { return d.pid !== p.id }); x.goals = x.goals.filter(function (g) { return g.id !== 'call_' + p.id }); o.remove(); sync(D, k); k.save(); k.go('fam') };
    var gi0 = o.querySelector('#fpgi'); if (gi0) gi0.onclick = function () { collect(); x.gui = x.gui || {}; x.gui.pid = p.id; x.ui = 'gifts'; o.remove(); k.save(); k.go('fam') };
    var na = o.querySelector('#fpna'); if (na) na.onclick = function () { var t = V('fpnt'); if (!t) return; collect(); p.notes = p.notes || []; p.notes.unshift({ t: t, at: ld() }); reopen() };
    [].forEach.call(o.querySelectorAll('[data-nd]'), function (b) { b.onclick = function () { collect(); p.notes.splice(+b.getAttribute('data-nd'), 1); reopen() } });
    [].forEach.call(o.querySelectorAll('[data-ng]'), function (b) { b.onclick = function () { collect(); var n = p.notes[+b.getAttribute('data-ng')]; n.to = 'gift'; p.gifts = p.gifts || []; p.gifts.unshift({ t: n.t, at: ld() }); reopen() } });
    [].forEach.call(o.querySelectorAll('[data-no]'), function (b) { b.onclick = function () { collect(); var n = p.notes[+b.getAttribute('data-no')]; n.to = 'goal'; x.goals.push({ id: 'nt' + uid(), title: n.t.slice(0, 100), why: 'From your note about ' + p.name + '.', cat: 'life', people: [p.id], pri: 'med', by: E().addD(ld(), 180), cost: 0, month: 0, hpw: 0, res: [], ms: ['Decide exactly what to do', 'Plan it', 'Done'], acts: [], crit: 'Done by ' + nice(E().addD(ld(), 180)), measure: 'Milestones done', deps: [], review: 'Every month', st: 'sug', at: ld() }); reopen() } });
    [].forEach.call(o.querySelectorAll('[data-gg]'), function (b) { b.onclick = function () { collect(); var gi = p.gifts[+b.getAttribute('data-gg')]; gi.got = gi.got ? '' : ld(); reopen() } });
    [].forEach.call(o.querySelectorAll('[data-gd]'), function (b) { b.onclick = function () { collect(); p.gifts.splice(+b.getAttribute('data-gd'), 1); reopen() } });
  }
  function callGoal(D, p) {   // "keep in touch" becomes an approved recurring reminder (the member chose it, so no extra approval step)
    var x = F(D), id = 'call_' + p.id; x.goals = x.goals.filter(function (g) { return g.id !== id }); if (!p.call) return;
    var a = p.call === 'm' ? [['m', 'Call ' + p.name]] : [['w', 'Call ' + p.name + (p.call === '2w' ? ' (every 2 weeks)' : '')]];
    x.goals.push({ id: id, title: 'Keep in touch with ' + p.name, why: 'You asked for a reminder.', cat: 'bond', people: [p.id], pri: 'med', by: E().addD(ld(), 365), cost: 0, month: 0, hpw: 0.5, res: ['A short call'], ms: [], acts: a, crit: 'Regular calls', measure: 'Calls', deps: [], review: 'Every 3 months', st: 'active', auto: 1 });
  }
  function dateSheet(D, k, d) {
    css(); var x = F(D), nw = !d; d = d || { id: uid(), rep: 'y', lead: x.lead.slice(), kind: 'other', icon: '📅' };
    var o = document.createElement('div'); o.className = 'fmq'; document.body.appendChild(o);
    var K = [['other', '📅 Important date'], ['grad', '🎓 Graduation'], ['school', '🏫 School event'], ['fest', '🪔 Festival / religious day'], ['reunion', '👪 Family reunion'], ['trip', '✈️ Trip'], ['ach', '🏆 Achievement']];
    o.innerHTML = '<div class="card"><div class="h2">' + (nw ? '➕ Add an important date' : '✏️ Edit date') + '</div><label class="lbl">What is it?</label><input class="in" id="fdt" value="' + esc(d.title || '') + '" placeholder="e.g. Dashain, Aarav\'s graduation">' +
      '<div class="grid2"><div><label class="lbl">Kind</label><select class="sel" id="fdk">' + K.map(function (z) { return '<option value="' + z[0] + '"' + (d.kind === z[0] ? ' selected' : '') + '>' + z[1] + '</option>' }).join('') + '</select></div><div><label class="lbl">Date</label><input class="in" id="fdd" type="date" value="' + esc(d.date && d.date.length === 10 ? d.date : '') + '"></div></div>' +
      '<label class="row" style="gap:6px;align-items:center;margin:6px 0"><input type="checkbox" id="fdr"' + (d.rep === 'y' ? ' checked' : '') + '> Every year on this date</label><p class="sub" style="font-size:11.5px;margin:0 0 6px">Festivals that move each year (Eid, Diwali, Dashain): untick this and add each year\'s date.</p>' +
      '<label class="lbl">Who is it about? (optional)</label><select class="sel" id="fdp"><option value="">Nobody in particular</option>' + x.people.map(function (p) { return '<option value="' + p.id + '"' + (d.pid === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>' }).join('') + '</select>' +
      '<label class="lbl">Remind me</label><div>' + [[30, '30 days before'], [14, '14 days'], [7, '7 days'], [3, '3 days'], [1, '1 day'], [0, 'On the day']].map(function (z) { return '<button type="button" class="fmchip' + ((d.lead || []).indexOf(z[0]) >= 0 ? ' on' : '') + '" data-ld="' + z[0] + '">' + z[1] + '</button>' }).join('') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:12px">' + (nw ? '<button class="btn ghost" id="fdx" style="flex:1">Cancel</button>' : '<button class="btn ghost" id="fdr2" style="flex:1">🗑 Remove</button>') + '<button class="btn" id="fds" style="flex:2">Save</button></div></div>';
    var lead = (d.lead || []).slice();
    [].forEach.call(o.querySelectorAll('[data-ld]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-ld'), j = lead.indexOf(n); if (j >= 0) lead.splice(j, 1); else lead.push(n); b.classList.toggle('on', j < 0) } });
    var x0 = o.querySelector('#fdx'); if (x0) x0.onclick = function () { o.remove() };
    var rm = o.querySelector('#fdr2'); if (rm) rm.onclick = function () { x.dates = x.dates.filter(function (y) { return y.id !== d.id }); o.remove(); sync(D, k); k.save(); k.go('fam') };
    o.querySelector('#fds').onclick = function () { var t = o.querySelector('#fdt').value.trim(), dd = o.querySelector('#fdd').value; if (!t || !dd) { (t ? o.querySelector('#fdd') : o.querySelector('#fdt')).style.borderColor = '#ff5d7a'; return }
      d.title = t.slice(0, 80); d.date = dd; d.rep = o.querySelector('#fdr').checked ? 'y' : ''; d.kind = o.querySelector('#fdk').value; d.icon = (K.filter(function (z) { return z[0] === d.kind })[0] || K[0])[1].split(' ')[0]; d.pid = o.querySelector('#fdp').value; d.lead = lead.sort(function (a, b) { return b - a });
      if (nw) x.dates.push(d); o.remove(); sync(D, k); k.save(); k.go('fam') };
  }
  function note(D, k) {
    var x = F(D); if (!x.people.length) { person(D, k); return }
    css(); var o = document.createElement('div'); o.className = 'fmq'; document.body.appendChild(o);
    o.innerHTML = '<div class="card"><div class="h2">📝 Quick note</div><label class="lbl">About</label><select class="sel" id="fnp">' + x.people.map(function (p) { return '<option value="' + p.id + '">' + RI[p.rel] + ' ' + esc(p.name) + '</option>' }).join('') + '</select><label class="lbl">Note</label><textarea class="in" id="fnt" rows="3" placeholder="e.g. She liked the blue handbag at the mall"></textarea><div class="row" style="gap:6px;margin-top:10px"><button class="btn ghost" id="fnx" style="flex:1">Cancel</button><button class="btn" id="fns" style="flex:2">Save note</button></div></div>';
    o.querySelector('#fnx').onclick = function () { o.remove() };
    o.querySelector('#fns').onclick = function () { var t = o.querySelector('#fnt').value.trim(); if (!t) return; var p = x.people.filter(function (y) { return y.id === o.querySelector('#fnp').value })[0]; p.notes = p.notes || []; p.notes.unshift({ t: t.slice(0, 300), at: ld() }); o.remove(); k.save(); if (window.FX && FX.tick) FX.tick(); person(D, k, p) };
  }

  // ---------- screens ----------
  function render(D, k) {
    if (!E()) { k.card('<p>Loading Family…</p>'); return }
    css(); var x = F(D), td = ld(), T = x.ui || 'home';
    sync(D, k); tick(D);
    var seg = k.card('<div class="fmseg">' + [['home', '🏠 Overview'], ['people', '👪 My circle'], ['dates', '🎂 Dates'], ['goals', '🎯 Goals'], ['gifts', '🎁 Gifts'], ['time', '🕒 Time together'], ['trips', '✈️ Trips'], ['vis', '🌟 Dream board'], ['bal', '🧭 Balance'], ['me', '⚙️ My answers']].map(function (y) { return '<button class="btn sm ' + (T === y[0] ? '' : 'ghost') + '" data-fu="' + y[0] + '">' + y[1] + '</button>' }).join('') + '</div>');
    seg.classList.add('full'); seg.style.padding = '8px';
    [].forEach.call(seg.querySelectorAll('[data-fu]'), function (b) { b.onclick = function () { x.ui = b.getAttribute('data-fu'); k.save(); k.go('fam') } });
    var VW = Object.assign({ home: homeV, people: peopleV, dates: datesV, goals: goalsV, me: meV }, (window.FAM2 && FAM2.views) || {}); (VW[T] || homeV)(D, k, x, td);
    setTimeout(function () { dock(D, k) }, 0);
    if (!x.done && !x.qi && !window.__fmAuto) { window.__fmAuto = 1; setTimeout(function () { if (!document.querySelector('.ob-wel,.fmq')) ask(D, k) }, 400) }   // first visit: the questions start (skippable)
  }
  function homeV(D, k, x, td) {
    var hr = new Date().getHours(), nm = x.a.name || String((k.S && k.S.name) || '').split(' ')[0], up = upcoming(x, td, 5), act = x.goals.filter(function (g) { return g.st === 'active' && !g.auto }), sug = x.goals.filter(function (g) { return g.st === 'sug' });
    var todayEv = (D.cal || []).filter(function (e) { return e.fam && (e.date === td || (e.rep === 'w' && e.date <= td && (!e.until || td <= e.until) && new Date(e.date + 'T12:00:00').getDay() === new Date().getDay())) });
    var nx = !x.done ? ['📝 Answer a few questions (about 4 min)', 'fq'] : !x.people.length ? ['👪 Add the important people in your life', 'fp'] : !x.people.some(function (p) { return p.bd }) ? ['🎂 Add a birthday', 'fp'] : sug.length ? ['🎯 Review ' + sug.length + ' suggested goal' + (sug.length > 1 ? 's' : ''), 'fg'] : up.length && up[0].in <= 14 ? ['🎁 Plan for ' + label(up[0]), 'fd'] : ['➕ Add something you want to do together', 'fn'];
    var c = k.card(hero('cat_family', (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening') + (nm ? ', ' + esc(nm) : '') + ' 👋', 'Life & Family: the people and moments that matter') +
      '<button class="btn full" id="fnx">Next: ' + esc(nx[0]) + ' ›</button>' +
      '<div class="lbl" style="margin-top:12px">➕ Quick add</div><div class="fmqa"><button class="btn ghost" data-qa="p">👤 Person</button><button class="btn ghost" data-qa="d">🎂 Date</button><button class="btn ghost" data-qa="n">📝 Note</button><button class="btn ghost" data-qa="g">🎯 Goal</button></div>');
    c.classList.add('full');
    c.querySelector('#fnx').onclick = function () { ({ fq: function () { ask(D, k) }, fp: function () { person(D, k) }, fg: function () { x.ui = 'goals'; k.save(); k.go('fam') }, fd: function () { x.ui = 'dates'; k.save(); k.go('fam') }, fn: function () { editGoal(D, k) } })[nx[1]]() };
    [].forEach.call(c.querySelectorAll('[data-qa]'), function (b) { b.onclick = function () { ({ p: function () { person(D, k) }, d: function () { dateSheet(D, k) }, n: function () { note(D, k) }, g: function () { editGoal(D, k) } })[b.getAttribute('data-qa')]() } });
    var c2 = k.card('<div class="h2">🎂 Coming up</div>' + (up.length ? up.map(function (o) { return '<div class="fmrow"><div class="fmdays">' + (o.in === 0 ? '🎉' : o.in) + '<small>' + (o.in === 0 ? 'today' : o.in === 1 ? 'day' : 'days') + '</small></div><div class="tx"><b>' + o.icon + ' ' + esc(label(o)) + '</b><small>' + nice(o.next) + ' · ' + esc(E().step(o.kind, o.in)) + '</small></div></div>' }).join('') : '<p class="sub">No dates yet. Add birthdays and anniversaries in My circle, or tap 🎂 Date.</p>'));
    var c3 = k.card('<div class="h2">☀️ Today</div>' + (todayEv.length ? todayEv.map(function (e) { var dn = e.rep ? (e.dl || {})[td] : e.done; return '<div class="fmrow"><button class="fmck' + (dn ? ' on' : '') + '" data-tc="' + e.id + '">' + (dn ? '✓' : '') + '</button><div class="tx"><b style="font-weight:600">' + esc(e.title) + '</b><small>' + esc(e.time || '') + '</small></div></div>' }).join('') : '<p class="sub">Nothing for family today. A short call or message still counts 💛</p>'));
    [].forEach.call(c3.querySelectorAll('[data-tc]'), function (b) { b.onclick = function () { var e = D.cal.filter(function (y) { return y.id === b.getAttribute('data-tc') })[0]; if (!e) return; if (e.rep) { e.dl = e.dl || {}; e.dl[td] = !e.dl[td] } else e.done = !e.done; k.save(); k.go('fam') } });
    if (window.FAM2) FAM2.homeCard(D, k, x, td);
    var fs = E().feas(act, x.a);
    k.card('<div class="h2">🎯 My family goals</div>' + (act.length ? act.map(function (g) { var p = gpct(g); return '<div class="fmrow"><div class="tx"><b>' + esc(g.title) + '</b><div class="fmbar" style="margin:4px 0"><i style="width:' + p + '%"></i></div><small>' + p + '% · by ' + nice(g.by) + (g.month ? ' · AED ' + f(g.month) + '/month' : '') + '</small></div></div>' }).join('') + '<p class="sub" style="font-size:12.5px;margin-top:8px">' + (fs.bud ? '💰 AED ' + f(fs.cost) + ' a month of your AED ' + f(fs.bud) + ' budget' + (fs.money === 'over' ? ' ⛔ over budget: move a date later or pause one' : fs.money === 'tight' ? ' ⚠️ tight' : ' ✅') : '💰 Add your monthly budget in My answers to check affordability') + (fs.hrs ? ' · ⏰ ' + fs.hrs + ' h a week' + (fs.free ? ' of ' + fs.free + ' free' + (fs.time === 'over' ? ' ⛔' : '') : '') : '') + '</p>' : '<p class="sub">' + (sug.length ? 'You have ' + sug.length + ' suggestions waiting in Goals.' : 'No family goals yet.') + '</p>'));
  }
  function circle(x) {
    var P = x.people.slice(0, 12), n = P.length, out = '<div class="fmcircle"><div class="ring"></div><button class="me" data-pme style="left:50%;top:50%"><span class="av">' + esc((x.a.name || 'Me').slice(0, 1).toUpperCase()) + '</span><span>Me</span></button>';
    P.forEach(function (p, i) { var ang = -Math.PI / 2 + i * 2 * Math.PI / Math.max(n, 1), r = 38; out += '<button class="pp" data-pp="' + p.id + '" style="left:' + (50 + r * Math.cos(ang)).toFixed(1) + '%;top:' + (50 + r * Math.sin(ang)).toFixed(1) + '%"><span class="av">' + RI[p.rel] + '</span><span>' + esc(p.name) + '</span></button>' });
    return out + '</div>';
  }
  function peopleV(D, k, x, td) {
    var c = k.card('<div class="h2">👪 My circle</div><p class="sub">The people who matter most. Tap someone to add their birthday, likes, gift ideas and notes.</p>' + circle(x) + '<button class="btn full" id="fpadd">➕ Add someone</button>');
    c.querySelector('#fpadd').onclick = function () { person(D, k) }; var me = c.querySelector('[data-pme]'); if (me) me.onclick = function () { x.ui = 'me'; k.save(); k.go('fam') };
    [].forEach.call(c.querySelectorAll('[data-pp]'), function (b) { b.onclick = function () { person(D, k, x.people.filter(function (p) { return p.id === b.getAttribute('data-pp') })[0]) } });
    if (x.people.length) { var l = k.card('<div class="h2">Everyone</div>' + x.people.map(function (p) { var bn = p.bd ? E().nextOcc({ date: p.bd, rep: 'y' }, td, x.feb29) : ''; return '<div class="fmrow" data-pl="' + p.id + '" style="cursor:pointer"><div class="fmdays" style="font-size:22px">' + RI[p.rel] + '</div><div class="tx"><b>' + esc(p.name) + '</b><small>' + esc(relName(p.rel)) + (p.city ? ' · ' + esc(p.city) : '') + (bn ? ' · 🎂 ' + inTxt(E().days(td, bn)).toLowerCase() : ' · no birthday yet') + ((p.notes || []).length ? ' · 📝 ' + p.notes.length : '') + ((p.gifts || []).filter(function (g) { return !g.got }).length ? ' · 🎁 ' + p.gifts.filter(function (g) { return !g.got }).length : '') + '</small></div><span class="sub">›</span></div>' }).join(''));
      [].forEach.call(l.querySelectorAll('[data-pl]'), function (r) { r.onclick = function () { person(D, k, x.people.filter(function (p) { return p.id === r.getAttribute('data-pl') })[0]) } }) }
  }
  function datesV(D, k, x, td) {
    var up = upcoming(x, td);
    var c = k.card('<div class="h2">🎂 Important dates</div><p class="sub">Reminders go to your phone calendar (if you added the Planner calendar), by email, and here in the app. Each date keeps its own reminder days.</p>' +
      (up.length ? up.map(function (o) { return '<div class="fmrow" ' + (o.did ? 'data-de="' + o.did + '"' : 'data-dp="' + o.pid + '"') + ' style="cursor:pointer"><div class="fmdays">' + (o.in === 0 ? '🎉' : o.in) + '<small>' + (o.in === 0 ? 'today' : 'days') + '</small></div><div class="tx"><b>' + o.icon + ' ' + esc(label(o)) + '</b><small>' + nice(o.next) + (o.rep === 'y' ? ' · every year' : '') + ' · 🔔 ' + (o.lead || []).map(function (n) { return n ? n + 'd' : 'on the day' }).join(', ') + '</small></div><span class="sub">›</span></div>' }).join('') : '<p class="sub">No dates yet.</p>') +
      '<button class="btn full" id="fdadd" style="margin-top:10px">➕ Add an important date</button>');
    c.querySelector('#fdadd').onclick = function () { dateSheet(D, k) };
    [].forEach.call(c.querySelectorAll('[data-de]'), function (r) { r.onclick = function () { dateSheet(D, k, x.dates.filter(function (d) { return d.id === r.getAttribute('data-de') })[0]) } });
    [].forEach.call(c.querySelectorAll('[data-dp]'), function (r) { r.onclick = function () { person(D, k, x.people.filter(function (p) { return p.id === r.getAttribute('data-dp') })[0]) } });
  }
  function goalsV(D, k, x, td) {
    var sug = x.goals.filter(function (g) { return g.st === 'sug' }), act = x.goals.filter(function (g) { return g.st === 'active' && !g.auto }), lat = x.goals.filter(function (g) { return g.st === 'later' }), dn = x.goals.filter(function (g) { return g.st === 'done' }), fs = E().feas(act.concat(sug), x.a);
    var c = k.card('<div class="h2">🎯 Suggested for you</div><p class="sub">Built from your answers and your circle. Nothing starts until you approve it.</p>' +
      (fs.bud && sug.length ? '<p class="sub" style="font-size:12.5px">If you approved everything: AED ' + f(fs.cost) + ' a month of your AED ' + f(fs.bud) + ' budget ' + (fs.money === 'over' ? '⛔ too much: approve the most important first, or move dates later.' : fs.money === 'tight' ? '⚠️ tight.' : '✅') + '</p>' : '') +
      (sug.length ? sug.map(function (g) { return goalCard(D, k, x, g) }).join('') : '<p class="sub">' + (x.done ? 'No new suggestions. Add people or update your answers for more ideas.' : 'Answer the questions first and we will suggest goals.') + '</p>') +
      '<div class="row" style="gap:6px;margin-top:8px"><button class="btn ghost" id="fgre" style="flex:1">🔄 New suggestions</button><button class="btn ghost" id="fgown" style="flex:1">➕ My own goal</button></div>');
    c.classList.add('full'); bindGoals(D, k, c);
    c.querySelector('#fgre').onclick = function () { regen(D); k.save(); k.go('fam') };
    c.querySelector('#fgown').onclick = function () { editGoal(D, k) };
    if (act.length) { var c2 = k.card('<div class="h2">✅ Active</div>' + act.map(function (g) { return goalCard(D, k, x, g) }).join('')); c2.classList.add('full'); bindGoals(D, k, c2) }
    if (lat.length) { var c3 = k.card('<div class="h2">⏸ Later</div>' + lat.map(function (g) { return goalCard(D, k, x, g) }).join('')); bindGoals(D, k, c3) }
    if (dn.length) k.card('<div class="h2">🏆 Done</div>' + dn.map(function (g) { return '<div class="fmrow"><div class="tx"><b>' + esc(g.title) + '</b><small>Done ' + nice(g.doneAt) + '</small></div></div>' }).join(''));
  }
  function meV(D, k, x, td) {
    var A = x.a, done = Q.filter(function (q) { var v = A[q[0]]; return v != null && v !== '' && !(Array.isArray(v) && !v.length) }).length;
    var c = k.card('<div class="h2">📝 My answers</div><p class="sub">' + done + ' of ' + Q.length + ' answered. Change any answer; suggestions update when you tap 🔄 New suggestions.</p>' +
      Q.map(function (q) { var v = A[q[0]], t = Array.isArray(v) ? v.map(function (z) { var o = (q[4] || []).filter(function (p) { return p[0] === z })[0]; return o ? o[1] : z }).join(', ') : q[4] && v != null ? ((q[4].filter(function (p) { return p[0] === v })[0] || [0, v])[1]) : v; return '<div class="fmrow" data-qk="' + q[0] + '" style="cursor:pointer"><div class="tx"><small>' + esc(q[2]) + '</small><b style="font-weight:600">' + (t != null && t !== '' ? esc(t) + (q[5] && q[5].unit && typeof v === 'number' ? ' ' + esc(q[5].unit) : '') : '<span class="sub">Not answered</span>') + '</b></div><span class="sub">✏️</span></div>' }).join('') +
      '<button class="btn full" id="fmall" style="margin-top:10px">' + (x.done ? '🔁 Go through all questions again' : '▶️ ' + (x.qi ? 'Continue' : 'Start') + ' the questions') + '</button>');
    [].forEach.call(c.querySelectorAll('[data-qk]'), function (r) { r.onclick = function () { ask(D, k, [r.getAttribute('data-qk')]) } });
    c.querySelector('#fmall').onclick = function () { if (x.done) x.qi = 0; ask(D, k) };
    var c2 = k.card('<div class="h2">🔔 Reminders</div><label class="lbl">Default reminder days for birthdays and new dates</label><div>' + [[30, '30 days'], [14, '14 days'], [7, '7 days'], [3, '3 days'], [1, '1 day'], [0, 'On the day']].map(function (z) { return '<button type="button" class="fmchip' + (x.lead.indexOf(z[0]) >= 0 ? ' on' : '') + '" data-dl="' + z[0] + '">' + z[1] + '</button>' }).join('') + '</div>' +
      '<label class="lbl" style="margin-top:10px">Birthdays on 29 February, in other years</label><select class="sel" id="ffb"><option value="feb28"' + (x.feb29 === 'feb28' ? ' selected' : '') + '>Celebrate on 28 February</option><option value="mar1"' + (x.feb29 === 'mar1' ? ' selected' : '') + '>Celebrate on 1 March</option></select>' +
      '<p class="sub" style="font-size:12px;margin-top:8px">📲 Phone alerts come through the Planner calendar on your phone (Calendar › Add to my phone calendar). 📧 Email reminders go to your login email. In the app you see them when you open it.</p>');
    [].forEach.call(c2.querySelectorAll('[data-dl]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-dl'), j = x.lead.indexOf(n); if (j >= 0) x.lead.splice(j, 1); else x.lead.push(n); x.lead.sort(function (a, b) { return b - a }); sync(D, k); k.save(); k.go('fam') } });
    c2.querySelector('#ffb').onchange = function () { x.feb29 = this.value; sync(D, k); k.save(); k.go('fam') };
    if (window.FAM2) FAM2.moneyCard(D, k, x);
    var c3 = k.card('<div class="h2">🔒 Privacy</div><p class="sub">Your family details are private to your account. They are not shown in Admin or to your company, and nothing is shared or bought for you. Children\'s details are only for your own planning.</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ghost" id="fexp" style="flex:1">⬇️ Download my family data</button><button class="btn ghost" id="fdel" style="flex:1">🗑 Delete all family data</button></div>');
    c3.querySelector('#fexp').onclick = function () { var b = new Blob([JSON.stringify({ exported: new Date().toISOString(), family: D.fam }, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-family-planner-' + ld() + '.json'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove() }, 500) };
    c3.querySelector('#fdel').onclick = function () { if (!confirm('Delete all your Life & Family data: answers, people, dates, notes and family goals? This cannot be undone.')) return; (x.goals || []).forEach(function (g) { toPlanner(D, g, 0) }); D.fam = { mailSig: x.mailSig }; sync(D, k); window.__fmAuto = 1; k.save(); k.go('fam') };
  }

  // ---------- the family meter at the bottom (like the Health meter): goal progress, next date, today, and the next thing to do ----------
  function ring(p) { var r = 19, c = 2 * Math.PI * r; return '<svg width="50" height="50" viewBox="0 0 50 50" role="img" aria-label="Family goals ' + p + '%"><circle cx="25" cy="25" r="' + r + '" stroke="rgba(255,255,255,.12)" stroke-width="5" fill="none"/><circle cx="25" cy="25" r="' + r + '" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="' + (c * p / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 25 25)"/><text x="25" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">' + p + '%</text></svg>' }
  function nextStep(D, x, td) {   // the one most useful thing to do now
    var up = upcoming(x, td, 1)[0], act = x.goals.filter(function (g) { return g.st === 'active' && !g.auto }), rank = { high: 0, med: 1, low: 2 };
    if (up && up.in <= 14) return { t: E().step(up.kind, up.in), s: 'for ' + label(up), go: 'dates' };
    act.sort(function (a, b) { return rank[a.pri] - rank[b.pri] || (a.by < b.by ? -1 : 1) });
    for (var i = 0; i < act.length; i++) { var g = act[i], j = (g.ms || []).findIndex(function (m, n) { return !(g.msd || [])[n] }); if (j >= 0) return { t: g.ms[j], s: 'for ' + g.title, go: 'goals' } }
    var sug = x.goals.filter(function (g) { return g.st === 'sug' }).length; if (sug) return { t: 'Approve a family goal', s: sug + ' suggestion' + (sug > 1 ? 's' : '') + ' waiting', go: 'goals' };
    if (!x.people.length) return { t: 'Add the people in your life', s: 'My circle', go: 'people' };
    return { t: 'Plan time together', s: 'a date night, a dinner or a call home', go: 'time' };
  }
  function dock(D, k) {
    var el = document.getElementById('fmmeter');
    if (!D || !document.body.classList.contains('tfam') || !document.body.classList.contains('in')) { if (el) el.remove(); return }
    css(); var x = F(D), td = ld(), act = x.goals.filter(function (g) { return g.st === 'active' && !g.auto }), pct = act.length ? Math.round(act.reduce(function (s, g) { return s + gpct(g) }, 0) / act.length) : 0;
    var up = upcoming(x, td, 1)[0], todo = (D.cal || []).filter(function (e) { return e.fam && (e.date === td && !e.done || (e.rep === 'w' && e.date <= td && (!e.until || td <= e.until) && new Date(e.date + 'T12:00:00').getDay() === new Date().getDay() && !(e.dl || {})[td])) }), ns = nextStep(D, x, td);
    if (!el) { el = document.createElement('div'); el.id = 'fmmeter'; document.body.appendChild(el) }
    var chip = function (k2, ic, top, sub, ok, em) { return '<button type="button" data-fmk="' + k2 + '" class="fmc' + (ok ? ' ok' : '') + '"><span>' + ic + ' <b>' + top + '</b></span>' + (em ? '<em>' + esc(em) + '</em>' : '') + '<small>' + esc(sub) + '</small></button>' };
    el.innerHTML = '<button type="button" data-fmk="goals" class="fmr" aria-label="My family goals">' + ring(pct) + '</button>' +
      chip('dates', up ? up.icon : '🎂', up ? (up.in === 0 ? 'Today' : up.in + ' d') : '–', up ? label(up) : 'Add a birthday', up && up.in === 0) +
      chip('home', '☀️', todo.length ? todo.length + ' to do' : 'Done', todo.length ? todo[0].title.replace(/^\S+\s/, '') : 'nothing more today', !todo.length) +
      chip(ns.go, '👉', 'Do next', ns.s, false, ns.t);
    [].forEach.call(el.querySelectorAll('[data-fmk]'), function (b) { b.onclick = function () { x.ui = b.getAttribute('data-fmk'); k.save(); k.go('fam') } });
    if (innerWidth < 1000) { var t2 = document.getElementById('tabs2'), h2 = t2 && !t2.hidden ? t2.offsetHeight : 0; el.style.bottom = h2 + 'px'; document.body.style.paddingBottom = (el.offsetHeight + h2 - 20) + 'px' } else { el.style.bottom = ''; document.body.style.paddingBottom = (el.offsetHeight - 16) + 'px' }   // sits just above the phone's bottom tabs, like the Health meter
  }
  window.FAM = { dock: dock, render: render, sync: sync, ask: ask, Q: Q, upcoming: function (D, n) { return upcoming(F(D), ld(), n) },
    _: { css: css, RI: RI, person: person, label: label, upcoming: upcoming, sync: sync } };
})();
