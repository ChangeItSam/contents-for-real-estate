/* ⚡ Short questionnaires (Sam, 2 Jan 2027)
   The long first-time questionnaire is replaced by: a 2-tap welcome, a quiet "To finish" desk on Home (never a pop-up),
   and short question sets opened from the desk or from the nudges: My dream life (6), My money basics (4), My property (1), My first goal.
   Answers fill the same places the long version did (D.port.set.dream, Money income/expenses, bank, monthly investing), then
   spread to Future, Goals and Money. Anything already answered is never asked again. */
(function () {
  if (window.QUICK) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var K = function (v) { v = Math.round(v || 0); return v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(v) };
  var D = function () { try { return PLK.getD() } catch (e) { return null } };
  var save = function () { try { PLK.save() } catch (e) {} };
  var go = function (t) { try { PLK.go(t) } catch (e) {} };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
  var Y0 = new Date().getFullYear();
  var SS = function (d) { d.port = d.port || { assets: [], debts: [], snaps: [], set: {} }; d.port.set = d.port.set || {}; d.port.assets = d.port.assets || []; return d.port.set };
  var toast = function (t) { try { if (window.FX && FX.toast) FX.toast(t) } catch (e) {} };

  // ---------- the question sets ----------
  var DQ = [
    ['live', 'Where do you want to live when you’re free?', [['🇦🇪', 'Dubai / UAE', 'uae'], ['🏡', 'My home country', 'home'], ['✈️', 'Both, part of the year', 'both'], ['🌍', 'Somewhere new', 'new']]],
    ['homeType', 'Which home do you want to own?', [['🏢', 'Apartment', 'apt'], ['🏘️', 'Townhouse', 'th'], ['🏡', 'Villa', 'villa'], ['🔑', 'I already own it', 'own']]],
    ['trips', 'How many holidays a year?', [['🏖️', '1 a year', 1], ['✈️', 'Every 6 months', 2], ['🌴', 'Every 3 months', 4], ['🏠', 'Not important', 0]]],
    ['props', 'How many properties paying you rent?', [['🏠', '1', 1], ['🏘️', '2–3', 3], ['🏙️', '4–5', 5], ['🌆', '6 or more', 8]]],
    ['ret', 'At what age should work be optional?', [['⚡', '45', 45], ['🌅', '50', 50], ['⛵', '55', 55], ['🏖️', '60', 60], ['🌿', '65', 65]]],
    ['after', 'After you’re free, what will you do?', [['🌴', 'Stop working completely', 'stop'], ['🎨', 'Part-time, for passion', 'part'], ['💼', 'Keep my business running', 'biz']]]];
  var dreamA = function (d) { var S = SS(d); return S.dream || (S.dreamDraft && S.dreamDraft.A) || {} };
  var dqLeft = function (d) { var A = dreamA(d), Dq = SS(d).qd || {}; return DQ.filter(function (q) { return A[q[0]] == null && Dq[q[0]] == null }) };
  var MQ = [
    ['inc', 'What comes in each month, from everything? (AED)', 'Salary, commission, business, rent: your best honest number.', '20000'],
    ['exp', 'What do you spend each month? (AED)', 'Rent, bills, food, school: everything except loan repayments.', '10000'],
    ['bank', 'About how much is in your bank accounts today? (AED)', 'All accounts together. You can fix each account later.', '30000'],
    ['mo', 'How much can you save or invest each month? (AED)', 'Even a small amount counts.', '3000']];
  var mqHave = function (d, k) { var M = d.money || {}, S = SS(d), A = S.assets || d.port.assets || [];
    if (k === 'inc') return (M.inc || []).some(function (x) { return +x.v > 0 }) || +S.earned > 0;
    if (k === 'exp') return (M.exp || []).some(function (x) { return +x.v > 0 }) || (M.tx || []).length > 0;
    if (k === 'bank') return (d.port.assets || []).some(function (a) { return a.cat === 'bank' && +a.v > 0 });
    if (k === 'mo') return +S.monthly > 0 || (d.goal && +d.goal.mo > 0) };
  var mqLeft = function (d) { return MQ.filter(function (q) { return !mqHave(d, q[0]) }) };
  var propDone = function (d) { var u = d.ui || {}; return (d.port.assets || []).some(function (a) { return a.cat === 'prop' || a.cat === 'land' }) || !!((u.ngNone || {}).prop) };
  var goalDone = function (d) { return (d.goals || []).length > 0 || !!(d.goal && String(d.goal.text || '').trim().length >= 4) };

  // ---------- the sheet (full screen, opened only when the member taps) ----------
  var CSS = '.qk-o{position:fixed;inset:0;z-index:2147482000;background:rgba(3,10,24,.93);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:calc(env(safe-area-inset-top) + 18px) 14px 24px;font-family:Montserrat,system-ui,sans-serif;color:#fff}' +
    '.qk-c{max-width:520px;width:100%;background:linear-gradient(160deg,#13707F,#0D4A57 55%,#0A3A45);border:1.5px solid #D4AF37;border-radius:22px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
    '.qk-top{display:flex;justify-content:space-between;align-items:center;font:800 12.5px Montserrat;color:#F3DC97}.qk-bar{height:8px;border-radius:6px;background:rgba(255,255,255,.15);margin:8px 0 12px;overflow:hidden}.qk-bar i{display:block;height:100%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)}' +
    '.qk-q{font:800 22px/1.25 "Playfair Display",Georgia,serif;margin:4px 0 6px}.qk-h{font-size:13px;opacity:.85;margin:0 0 8px}.qk-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}' +
    '.qk-o button.qk-a{border:1.5px solid rgba(243,220,151,.45);background:rgba(0,0,0,.18);color:#fff;border-radius:14px;padding:14px 8px;font:800 13.5px Montserrat;cursor:pointer;text-align:center}.qk-o button.qk-a i{display:block;font-style:normal;font-size:28px;margin-bottom:4px}.qk-o button.qk-a.on{background:rgba(243,196,72,.25);border-color:#F3C448;color:#ffd23f}' +
    '.qk-in{width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1.5px solid rgba(243,220,151,.5);background:#0b1830;color:#fff;font:800 20px Montserrat;margin-top:8px}' +
    '.qk-big{display:block;width:100%;margin-top:12px;padding:13px;border:0;border-radius:14px;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:900 15px Montserrat;cursor:pointer}' +
    '.qk-gh{display:block;width:100%;margin-top:8px;padding:11px;border-radius:12px;background:transparent;border:1.5px solid #D4AF37;color:#F3DC97;font:800 13px Montserrat;cursor:pointer}.qk-lk{display:block;margin:10px auto 0;background:transparent;border:0;color:#9fd8ff;font:700 12.5px Montserrat;text-decoration:underline;cursor:pointer}' +
    '.qk-ok{display:flex;gap:8px;padding:7px 0;font-size:13px;line-height:1.45}.qk-ok b{color:#3ce6d2}.qk-st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.qk-st div{background:rgba(255,255,255,.08);border-radius:12px;padding:10px;text-align:center}.qk-st b{display:block;font:900 17px Montserrat;color:#ffd23f}.qk-st small{font-size:11px;opacity:.85}' +
    '#qkdesk .qk-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.1)}#qkdesk .qk-row:first-of-type{border-top:0}#qkdesk .qk-row b{display:block;font-size:14px}#qkdesk .qk-row small{opacity:.75;font-size:12px}' +
    '#qkdesk .qk-go{margin-left:auto;padding:8px 13px;border-radius:10px;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:900 12.5px Montserrat;white-space:nowrap;cursor:pointer}#qkdesk .qk-go.g{background:transparent;border:1px solid #D4AF37;color:#F3DC97}';
  function css() { if (document.getElementById('qkcss')) return; var s = document.createElement('style'); s.id = 'qkcss'; s.textContent = CSS; document.head.appendChild(s) }
  function sheet() { css(); var o = document.createElement('div'); o.className = 'qk-o'; o.innerHTML = '<div class="qk-c"></div>'; document.body.appendChild(o); return { o: o, c: o.firstChild, close: function () { o.remove() } } }

  // ---------- 🌴 My dream life: 6 questions ----------
  function dream(done0) { var d = D(); if (!d) return; var S = SS(d); S.qd = S.qd || {}; var L = dqLeft(d); if (!L.length) L = DQ.slice();   // all answered: let them change the answers
    var A = JSON.parse(JSON.stringify(dreamA(d))), i = 0, sh = sheet(), tot = L.length;
    var keep = function () { for (var k in S.qd) if (S.qd[k] == null) delete S.qd[k]; save() };
    var draw = function () { var q = L[i], v = S.qd[q[0]] != null ? S.qd[q[0]] : A[q[0]];
      sh.c.innerHTML = '<div class="qk-top"><span>🌴 My dream life</span><span>Question ' + (i + 1) + ' of ' + tot + ' · ~' + Math.max(1, Math.ceil((tot - i) / 2)) + ' min</span></div><div class="qk-bar"><i style="width:' + Math.round(i / tot * 100) + '%"></i></div>' +
        '<div class="qk-q">' + esc(q[1]) + '</div><div class="qk-g">' + q[2].map(function (x, j) { return '<button class="qk-a' + (String(v) === String(x[2]) ? ' on' : '') + '" data-j="' + j + '"><i>' + x[0] + '</i>' + esc(x[1]) + '</button>' }).join('') + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px">' + (i ? '<button class="qk-gh" data-b style="flex:1;margin:0">‹ Back</button>' : '') + '<button class="qk-big" data-s style="flex:2;margin:0;background:transparent;border:1.5px solid #D4AF37;color:#F3DC97">Skip ›</button></div>' +
        '<button class="qk-lk" data-l>Finish later: keep my answers</button>';
      [].forEach.call(sh.c.querySelectorAll('[data-j]'), function (b) { b.onclick = function () { S.qd[q[0]] = q[2][+b.getAttribute('data-j')][2]; keep(); [].forEach.call(sh.c.querySelectorAll('[data-j]'), function (x) { x.classList.toggle('on', x === b) }); setTimeout(next, 220) } });
      var bb = sh.c.querySelector('[data-b]'); if (bb) bb.onclick = function () { i--; draw() };
      sh.c.querySelector('[data-s]').onclick = next;
      sh.c.querySelector('[data-l]').onclick = function () { keep(); sh.close(); toast('💾 Saved. It waits on your Home desk.'); go(document.body.getAttribute('data-tab') || 'home') } };
    var next = function () { i++; if (i < L.length) draw(); else finish() };
    var finish = function () { var prev = { dream: S.dream ? JSON.parse(JSON.stringify(S.dream)) : null, target: S.target, ff: S.ff ? JSON.parse(JSON.stringify(S.ff)) : null, goals: null };
      for (var k in S.qd) A[k] = S.qd[k]; S.qd = {};
      var W = Array.isArray(A.want) ? A.want.slice() : []; var addW = function (x) { if (W.indexOf(x) < 0) W.push(x) }, rmW = function (x) { var p = W.indexOf(x); if (p >= 0) W.splice(p, 1) };
      if (+A.trips > 0) addW('trips'); else if (A.trips != null) rmW('trips');
      if (A.homeType === 'villa') addW('villa'); else if (A.homeType === 'apt' || A.homeType === 'th') addW('home');
      if (+A.ret && +A.ret <= 50) addW('early'); if (A.after === 'biz') addW('biz'); if (A.after === 'part') addW('passion'); A.want = W;
      if (!A.age && +S.age > 0) A.age = +S.age;
      S.dream = A; S.dreamQuick = 1; delete S.dreamDraft;
      var cur = {}; try { cur = window.PORT && PORT.dreamCur ? PORT.dreamCur(d) : {} } catch (e) {}
      var R = calc(A, cur);
      S.ff = S.ff || {}; S.ff.life = R.L; S.ff.ret = R.ret; if (!S.ugoal) S.target = R.FI;
      S.goals = S.goals || []; var have = S.goals.map(function (g) { return g.n }), added = [], by = function (y) { return (Y0 + y) + '-12' };
      var put = function (n, amt, y) { if (have.indexOf(n) < 0 && amt > 0) { S.goals.push({ n: n, amt: Math.round(amt), by: by(y), quick: 1 }); added.push(n) } };
      if (R.homeBuy) put((A.homeType === 'villa' ? '🏡 Buy my villa' : '🏠 Buy my home') + ' (25% deposit)', R.homeBuy * 0.25, Math.min(8, Math.max(3, Math.round(R.yrs / 2))));
      if (+A.props) put('🏘️ Own ' + A.props + ' rental propert' + (+A.props === 1 ? 'y' : 'ies') + ' (deposits)', +A.props * 1e6 * 0.24, Math.max(3, R.yrs - 2));
      put('🏁 My dream-life number', R.FI, R.yrs);
      prev.goals = added; S.qdUndo = prev; save(); result(sh, A, R, added, done0) };
    draw() }
  // same maths as the full dream test (dream.js calc), kept small: monthly dream life, freedom number, years, monthly investing needed
  function calc(A, cur) { var W = function (k) { return Array.isArray(A.want) && A.want.indexOf(k) >= 0 };
    var ownHome = W('home') || W('villa') || A.homeType === 'own', ht = A.homeType || 'apt', house = ownHome ? (ht === 'villa' ? 2500 : ht === 'th' ? 1800 : 1200) : (+A.rentc || 7000);
    var L = house + (+A.base || 6000) + (+A.dine || 2000) + (W('cars') ? +A.car || 2500 : 0) + (+A.health || 800) + (+A.hobby || 300) + (W('school') ? +A.school || 2500 : 0) + (W('parents') ? +A.parents || 1500 : 0) + (W('trips') ? Math.round((+A.trips || 2) * (+A.tripc || 20000) / 12) : 0);
    var homeBuy = (W('home') || W('villa')) && A.homeType !== 'own' ? +A.hval || (ht === 'villa' ? 3.5e6 : ht === 'th' ? 2e6 : 1.2e6) : 0;
    var FI = L * 12 * 25 + homeBuy, age = +A.age || +cur.age || 35, ret = +A.ret || 60, yrs = Math.max(1, ret - age), r = 0.07 / 12, n = yrs * 12, fv0 = (+cur.nw || 0) * Math.pow(1 + r, n), need = Math.max(0, FI - fv0), pmt = need > 0 ? need * r / (Math.pow(1 + r, n) - 1) : 0;
    return { L: L, FI: FI, homeBuy: homeBuy, ret: ret, yrs: yrs, pmt: pmt, age: age } }
  function result(sh, A, R, added, done0) {
    var home = { villa: '🏡 Villa', th: '🏘️ Townhouse', apt: '🏢 Apartment', own: '🔑 My home' }[A.homeType] || '🏠 Home', where = { uae: 'in the UAE', home: 'in my home country', both: 'UAE + home', 'new': 'somewhere new' }[A.live] || '';
    sh.c.innerHTML = '<div style="text-align:center"><div style="font-size:42px">✨</div><div class="qk-q">Your dream is in</div></div><div class="qk-st"><div><b>Age ' + R.ret + '</b><small>work optional · ' + (Y0 + R.yrs) + '</small></div><div><b>AED ' + K(R.L) + '</b><small>a month to live it</small></div><div><b>' + home + '</b><small>' + esc(where) + '</small></div><div><b>' + (+A.props || 0) + ' rental' + (+A.props === 1 ? '' : 's') + '</b><small>paying you</small></div></div>' +
      '<div style="margin-top:12px;font:800 14px Montserrat">We updated your Planner</div>' +
      '<div class="qk-ok"><b>✓</b><span><b style="color:#fff">Future:</b> your dream-life number is AED ' + K(R.FI) + ', free at ' + R.ret + ' (' + (Y0 + R.yrs) + ')</span></div>' +
      (added.length ? '<div class="qk-ok"><b>✓</b><span><b style="color:#fff">Goals:</b> added ' + added.map(function (n) { return '“' + esc(n) + '”' }).join(', ') + '</span></div>' : '') +
      '<div class="qk-ok"><b>✓</b><span><b style="color:#fff">Money:</b> to get there, invest about AED ' + fmt(R.pmt) + ' a month</span></div>' +
      (+A.props ? '<div class="qk-ok"><b>✓</b><span><b style="color:#fff">Portfolio:</b> your target of ' + A.props + ' rent-paying propert' + (+A.props === 1 ? 'y' : 'ies') + ' shows on your dream bars</span></div>' : '') +
      '<p class="qk-h" style="margin-top:6px">Holiday cost, school, cars and the rest use sensible averages. Change any of it later in Future › My dream life.</p>' +
      '<button class="qk-big" data-go>See my freedom timeline ›</button><button class="qk-lk" data-u>Undo these changes</button>';
    sh.c.querySelector('[data-go]').onclick = function () { sh.close(); var d = D(); if (d) { d.ui = d.ui || {}; d.ui.v_future = 'proj'; save() } go('future'); if (done0) done0() };
    sh.c.querySelector('[data-u]').onclick = function () { var d = D(); if (!d) return; var S = SS(d), P = S.qdUndo; if (!P) return; if (P.dream) S.dream = P.dream; else delete S.dream; if (P.target != null) S.target = P.target; if (P.ff) S.ff = P.ff;
      S.goals = (S.goals || []).filter(function (g) { return (P.goals || []).indexOf(g.n) < 0 }); delete S.qdUndo; delete S.dreamQuick; save(); sh.close(); toast('↩️ Changes undone'); go(document.body.getAttribute('data-tab') || 'home') } }

  // ---------- 💰 My money basics: 4 questions (only the ones still missing) ----------
  function money() { var d = D(); if (!d) return; var L = mqLeft(d); if (!L.length) { toast('✅ Your money basics are all in'); return } var i = 0, sh = sheet(), tot = L.length, S = SS(d);
    var draw = function () { var q = L[i];
      sh.c.innerHTML = '<div class="qk-top"><span>💰 My money basics</span><span>Question ' + (i + 1) + ' of ' + tot + '</span></div><div class="qk-bar"><i style="width:' + Math.round(i / tot * 100) + '%"></i></div><div class="qk-q">' + esc(q[1]) + '</div><p class="qk-h">' + esc(q[2]) + '</p>' +
        '<input class="qk-in" type="number" inputmode="numeric" placeholder="e.g. ' + q[3] + '" id="qkn"><button class="qk-big" data-n>Next ›</button><button class="qk-gh" data-s>Skip this one</button><button class="qk-lk" data-l>Finish later</button>';
      var inp = sh.c.querySelector('#qkn'); setTimeout(function () { try { inp.focus() } catch (e) {} }, 80); inp.onkeydown = function (e) { if (e.key === 'Enter') sh.c.querySelector('[data-n]').click() };
      sh.c.querySelector('[data-n]').onclick = function () { var v = Math.round(+String(inp.value).replace(/,/g, '')); if (v > 0) apply(q[0], v); next() };
      sh.c.querySelector('[data-s]').onclick = next; sh.c.querySelector('[data-l]').onclick = function () { sh.close(); go(document.body.getAttribute('data-tab') || 'home') } };
    var apply = function (k, v) { var M = d.money = d.money || {};
      if (k === 'inc') { M.inc = M.inc || []; M.inc.push({ n: 'Monthly income', v: v }) }
      if (k === 'exp') { M.exp = M.exp || []; M.exp.push({ n: 'Living costs', v: v }); S.expenses = v }
      if (k === 'bank') { var B = d.port.assets.filter(function (a) { return a.cat === 'bank' && !a.gfund }); if (B.length === 1) { B[0].v = v; B[0].at = today(); B[0].bs = 'man' } else if (!B.length) d.port.assets.push({ n: 'My bank account', cat: 'bank', v: v, at: today(), bs: 'man' }) }
      if (k === 'mo') S.monthly = v;
      save() };
    var next = function () { i++; if (i < L.length) draw(); else { sh.close(); toast('✅ Money basics saved: your screens now use your numbers'); go(document.body.getAttribute('data-tab') || 'home') } };
    draw() }

  // ---------- 🏠 My property: 1 question ----------
  function property() { var d = D(); if (!d) return; var sh = sheet();
    sh.c.innerHTML = '<div class="qk-top"><span>🏠 My property</span><span>1 question</span></div><div class="qk-bar"><i style="width:0%"></i></div><div class="qk-q">Do you own any property or land?</div><p class="qk-h">Ready, off-plan, or a plot back home.</p>' +
      '<div class="qk-g"><button class="qk-a" data-y><i>🏠</i>Yes, add it</button><button class="qk-a" data-n><i>🌱</i>Not yet</button></div><button class="qk-lk" data-l>Finish later</button>';
    sh.c.querySelector('[data-y]').onclick = function () { sh.close(); d.ui = d.ui || {}; d.ui.v_port = 'prop'; d.ui.v_prop = 'land'; save(); go('port'); var t = 0, iv = setInterval(function () { var b = document.getElementById('opadd'); if (b || ++t > 20) { clearInterval(iv); if (b) { b.scrollIntoView({ block: 'center' }); b.click() } } }, 250) };
    sh.c.querySelector('[data-n]').onclick = function () { d.ui = d.ui || {}; d.ui.ngNone = d.ui.ngNone || {}; d.ui.ngNone.prop = 1; save(); sh.close(); toast('👍 Noted. Your dream plan shows how to get your first one.'); go(document.body.getAttribute('data-tab') || 'home') };
    sh.c.querySelector('[data-l]').onclick = sh.close }
  function goal() { var d = D(); if (!d) return; go('plan'); var t = 0, iv = setInterval(function () { var b = [].filter.call(document.querySelectorAll('#app button'), function (x) { return x.offsetParent && /Set a goal/.test(x.innerText) })[0]; if (b || ++t > 20) { clearInterval(iv); if (b) { b.scrollIntoView({ block: 'center' }); b.click() } } }, 250) }

  // ---------- 👋 2-tap welcome, once ----------
  function welcome() { var d = D(); if (!d || window.PLDEMO || window.PLTOURON || document.querySelector('.qk-o,.ob-wel')) return; var p = d.prof = d.prof || {}; if (p.role || p.skip || p.qw) return;
    try { if (sessionStorage.getItem('pl_qkw')) return; sessionStorage.setItem('pl_qkw', '1') } catch (e) {}
    var nm = ''; try { nm = String((JSON.parse(localStorage.getItem('pl_s') || 'null') || {}).name || '').split(' ')[0] } catch (e) {}
    var R = [['💼', 'I have a job', 'job'], ['🏠', 'Property agent', 'agent'], ['🏢', 'Own business', 'biz'], ['🧑‍🎓', 'Student', 'stu']], F = [['💰', 'Save more', 'save'], ['🏠', 'Buy property', 'prop'], ['🤝', 'Close more deals', 'deals'], ['🌴', 'Retire early', 'early']], pick = { r: '', f: '' }, sh = sheet();
    var draw = function () { sh.c.innerHTML = '<div style="text-align:center"><div style="font-size:44px">👋</div><div class="qk-q">Welcome' + (nm ? ', ' + esc(nm) : '') + '</div><p class="qk-h">No long forms. You add things when you’re ready, one small step at a time.</p></div>' +
      '<div style="font:800 14px Montserrat;margin-top:8px">What do you do?</div><div class="qk-g">' + R.map(function (x) { return '<button class="qk-a' + (pick.r === x[2] ? ' on' : '') + '" data-r="' + x[2] + '"><i>' + x[0] + '</i>' + x[1] + '</button>' }).join('') + '</div>' +
      '<div style="font:800 14px Montserrat;margin-top:12px">What matters most right now?</div><div class="qk-g">' + F.map(function (x) { return '<button class="qk-a' + (pick.f === x[2] ? ' on' : '') + '" data-f="' + x[2] + '"><i>' + x[0] + '</i>' + x[1] + '</button>' }).join('') + '</div>' +
      '<button class="qk-big" data-go>Start using my Planner ›</button><p class="qk-h" style="text-align:center;margin-top:6px">That’s it. Takes 10 seconds.</p>';
      [].forEach.call(sh.c.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { pick.r = b.getAttribute('data-r'); draw() } });
      [].forEach.call(sh.c.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { pick.f = b.getAttribute('data-f'); draw() } });
      sh.c.querySelector('[data-go]').onclick = function () { var rn = { job: 'Employee', agent: 'Property agent', biz: 'Business owner', stu: 'Student' }[pick.r]; if (rn) { p.role = rn; if (pick.r === 'biz' || pick.r === 'stu') p.work = rn } p.focus = pick.f || ''; p.qw = 1; if (!rn) p.skip = 1;
        if (pick.r === 'agent') { d.plan = d.plan || {}; if (!d.plan.pro) d.plan.pro = 'realestate' } save(); sh.close(); go('home') } };
    draw() }

  // ---------- 📋 the "To finish" desk on Home ----------
  function desk() { var d = D(), app = document.getElementById('app'); if (!d || !app || (document.body.getAttribute('data-tab') || 'home') !== 'home' || window.PLDEMO) { var o = document.getElementById('qkdesk'); if (o && (document.body.getAttribute('data-tab') || 'home') !== 'home') o.remove(); return }
    css(); var hid = false; try { hid = localStorage.getItem('pl_qkdesk') === today() } catch (e) {}
    var dl = dqLeft(d).length, ml = mqLeft(d).length, pd = propDone(d), gd = goalDone(d);
    var rows = [], tot = 0, done = 0;
    tot += 6; done += 6 - dl; if (dl) rows.push(['🌴', 'My dream life', dl + ' question' + (dl > 1 ? 's' : '') + ' · about ' + Math.max(1, Math.ceil(dl / 2)) + ' min' + (dl < 6 ? ' · ' + (6 - dl) + ' done' : ''), dl < 6 ? 'Continue' : 'Start', dream]);
    tot += 4; done += 4 - ml; if (ml) rows.push(['💰', 'My money basics', ml + ' question' + (ml > 1 ? 's' : '') + ' · ' + Math.max(1, Math.ceil(ml / 2)) + ' min' + (ml < 4 ? ' · ' + (4 - ml) + ' done' : ''), ml < 4 ? 'Continue' : 'Start', money]);
    tot += 1; if (pd) done++; else rows.push(['🏠', 'My property', '1 question · 30 sec', 'Start', property]);
    tot += 1; if (gd) done++; else rows.push(['🎯', 'My first goal', 'about 1 min', 'Start', goal]);
    var old = document.getElementById('qkdesk'); if (!rows.length || hid) { if (old) old.remove(); return }
    var html = '<div class="h2">📋 To finish, when you have time</div><p class="sub">Each one makes a part of your Planner use your real numbers. Nothing pops up: it waits here.</p>' +
      rows.map(function (r, i) { return '<div class="qk-row"><span style="font-size:26px">' + r[0] + '</span><span><b>' + r[1] + '</b><small>' + esc(r[2]) + '</small></span><button class="qk-go' + (r[3] === 'Continue' ? ' g' : '') + '" data-qk="' + i + '">' + r[3] + '</button></div>' }).join('') +
      '<div style="height:8px;border-radius:6px;background:rgba(255,255,255,.15);margin:10px 0 6px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.max(4, Math.round(done / tot * 100)) + '%;background:linear-gradient(90deg,#3ce6d2,#ffd23f)"></i></div><div style="display:flex;justify-content:space-between;font:700 12px Montserrat;color:#F3DC97"><span>' + done + ' of ' + tot + ' answered</span><button data-qkh style="background:transparent;border:0;color:#F3DC97;font:700 12px Montserrat;text-decoration:underline;cursor:pointer">Hide for today</button></div>';
    if (old && old.getAttribute('data-h') === html && old.isConnected) return;
    var c = old || document.createElement('section'); c.id = 'qkdesk'; c.className = 'card full'; c.setAttribute('data-calm', '1'); c.setAttribute('data-c5', '1'); c.setAttribute('data-ng', '1'); c.setAttribute('data-h', html); c.innerHTML = html;
    if (!old) { var at = document.getElementById('festc') || document.querySelector('#app .ds-ph'); if (at && at.parentNode === app) app.insertBefore(c, at.nextSibling); else { var f = [].filter.call(app.children, function (x) { return x.tagName === 'SECTION' && x.offsetParent !== null })[0]; if (f) app.insertBefore(c, f); else app.appendChild(c) } }
    [].forEach.call(c.querySelectorAll('[data-qk]'), function (b) { b.onclick = function () { rows[+b.getAttribute('data-qk')][4]() } });
    c.querySelector('[data-qkh]').onclick = function () { try { localStorage.setItem('pl_qkdesk', today()) } catch (e) {} c.remove() } }

  var tm, lastD = 0; try { new MutationObserver(function (ms) { if (ms.every(function (m) { return m.target && m.target.closest && m.target.closest('#qkdesk,.qk-o') })) return; var n = Date.now(); if (n - lastD > 80) { lastD = n; desk() } clearTimeout(tm); tm = setTimeout(desk, 350) }).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
  setInterval(function () { if (!document.hidden) { desk(); if (document.body.classList.contains('in')) welcome() } }, 2500);
  window.QUICK = { dream: dream, money: money, property: property, goal: goal, welcome: welcome, desk: desk, dreamLeft: function (d) { return dqLeft(d || D()).length }, moneyLeft: function (d) { return mqLeft(d || D()).length } };
})();
