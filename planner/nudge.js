/* 🧩 Nudges on every page (Sam, 2 Jan 2027): a progress meter with what is still missing, "+ Add" on empty money tiles,
   a "Bills I still have to pay" card when none are added, and a gold + button with quick adds.
   Reads what the member already filled in and opens the Planner's existing add forms. Stores nothing new except
   "I have none" ticks and "hide for today". Each nudge disappears once that thing is filled in. */
(function () {
  if (window.NUDGE) return;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  var D = function () { try { return PLK.getD() } catch (e) { return null } };
  var save = function () { try { PLK.save() } catch (e) {} };
  var today = function () { return new Date().toISOString().slice(0, 10) };   // the same day key the journal, routine and calendar use
  var tabNow = function () { return document.body.getAttribute('data-tab') || 'home' };
  var ui = function (d) { d.ui = d.ui || {}; return d.ui };
  var none = function (d, k) { return !!((ui(d).ngNone || {})[k]) };
  // ---- open an existing add form: go to the page/section, then press its own button ----
  function press(rx, tries) { tries = tries || 0; var b = [].filter.call(document.querySelectorAll('#app button, #app a.btn, #app [role=button]'), function (x) { return x.offsetParent && rx.test((x.innerText || x.textContent || '').replace(/\s+/g, ' ').trim()) && !x.closest('[data-ng]') })[0];
    if (!b) { if (tries < 12) setTimeout(function () { press(rx, tries + 1) }, 250); return }
    b.scrollIntoView({ block: 'center', behavior: 'smooth' }); b.style.transition = 'box-shadow .3s'; b.style.boxShadow = '0 0 0 4px #ffd23f'; setTimeout(function () { b.style.boxShadow = '' }, 1600); setTimeout(function () { b.click() }, 350) }
  function goTo(tab, set, rx, fn) { var d = D(); if (!d) return; var u = ui(d); for (var k in set) u[k] = set[k]; save(); window.__subJump = null; try { PLK.go(tab) } catch (e) {} setTimeout(function () { if (fn) fn(); else if (rx) press(rx) }, 700) }
  function focusTa(sel) { var t = document.querySelector(sel); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { t.focus() }, 300) } }
  var asset = function (cat) { return function () { goTo('port', { v_port: 'own' }, null, function () { if (window.PLADDASSET) PLADDASSET(cat); else press(/^\+ Add an asset/) }) } };

  // ---- what each page checks ----
  function items(tab, d) {
    var M = d.money || {}, P = d.port || {}, A = P.assets || [], DB = P.debts || [], S = P.set || {}, td = today(), has = function (f) { return A.some(f) };
    var G = (d.goals || []).concat(d.goal && String(d.goal.text || '').trim() ? [d.goal] : []);
    if (tab === 'money') return { t: '🧩 Your money picture', first: function (u) { return !u.mtab || u.mtab === 'sum' }, L: [
      { k: 'inc', n: 'Income', ic: '💵', ok: (M.inc || []).length > 0 || +S.earned > 0 || (M.rcvd || []).length > 0, go: function () { goTo('money', { mtab: 'inc' }, /Add income|Add an income stream/) } },
      { k: 'exp', n: 'Expenses', ic: '🧾', ok: (M.tx || []).length > 0 || (M.exp || []).length > 0, go: function () { goTo('money', { mtab: 'exp' }, /^(＋ Spend|➕ Add a spend)/) } },
      { k: 'bill', n: 'Bills to pay', ic: '🗓️', ok: (M.bills || []).length > 0 || none(d, 'bill'), nb: 1, go: function () { goTo('money', { mtab: 'exp' }, /^🗓️\s*Bills/) } },
      { k: 'bank', n: 'Bank balance', ic: '🏦', ok: has(function (a) { return a.cat === 'bank' && +a.v > 0 }), go: function () { if (window.ALLOC && ALLOC.cashSheet && has(function (a) { return a.cat === 'bank' })) ALLOC.cashSheet(); else asset('bank')() } }] };
    if (tab === 'port') return { t: '🧩 Your net worth', first: function (u) { return !u.v_port || u.v_port === 'sum' }, tip: 'Anything missing makes your net worth look smaller, or bigger, than it really is.', L: [
      { k: 'prop', n: 'Property', ic: '🏠', ok: has(function (a) { return a.cat === 'prop' || a.cat === 'land' }) || none(d, 'prop'), nb: 1, go: function () { goTo('port', { v_port: 'prop', v_prop: 'land' }, /Add my property/) } },
      { k: 'bank', n: 'Bank', ic: '🏦', ok: has(function (a) { return a.cat === 'bank' }), go: asset('bank') },
      { k: 'inv', n: 'Gold, crypto, shares', ic: '🪙', ok: has(function (a) { return /^(gold|crypto|shares|inv)$/.test(a.cat || '') }) || none(d, 'inv'), nb: 1, go: asset('gold') },
      { k: 'owe', n: 'Cards & loans', ic: '💳', ok: DB.length > 0 || none(d, 'owe'), nb: 1, go: function () { goTo('port', { v_port: 'owe' }, /^\+ Add debt/) } },
      { k: 'car', n: 'Car, watch, other', ic: '🚗', ok: has(function (a) { return /^(car|watch|other|biz|ret)$/.test(a.cat || '') }) || none(d, 'car'), nb: 1, go: asset('car') }] };
    if (tab === 'future') { var ageOk = +S.age > 0, spOk = !(+S.expenses === 10000 && !(M.exp || []).length && !(M.tx || []).length), setN = function () { goTo('future', { v_future: 'proj' }, /Set my numbers/) };
      return { t: ageOk && spOk ? '🧩 Your future plan' : '⚠️ Your forecast is guessing', warn: !(ageOk && spOk), tip: ageOk && spOk ? 'The more you add, the closer the forecast gets to your real life.' : 'It uses average numbers where yours are missing. Add them and your freedom date becomes yours.', first: function (u) { return !u.v_future || u.v_future === 'proj' }, L: [
        { k: 'age', n: ageOk ? 'Your age' : 'Your age · now guessed', ic: '🎂', ok: ageOk, go: setN },
        { k: 'sp', n: spOk ? 'Monthly spend' : 'Monthly spend · now guessed', ic: '🧾', ok: spOk, go: setN },
        { k: 'dream', n: 'My dream life', ic: '🌴', ok: window.QUICK ? QUICK.dreamLeft(d) === 0 : !!(S.dream && (S.dream.ok || S.dream.cost || S.dream.t)), go: function () { if (window.QUICK) QUICK.dream(); else goTo('future', { v_future: 'proj' }, /dream/i) } },
        { k: 'fam', n: 'My family', ic: '👨‍👩‍👧', ok: (S.family || []).length > 0 || none(d, 'fam'), nb: 1, go: function () { goTo('future', { v_future: 'fam' }, null, function () { focusTa('#fmn') }) } }] }; }
    if (tab === 'plan') { var wk = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), prog = G.some(function (g) { return ((g.fund && g.fund.log) || []).some(function (l) { return String(l.d) >= wk }) }) || Object.keys((d.plan && d.plan.sub) || {}).some(function (k) { return k >= wk });
      return { t: '🎯 Your goals', first: function (u) { return !u.v_plan || u.v_plan === 'mine' }, L: [
        { k: 'g1', n: 'Set a goal', ic: '🎯', ok: G.length > 0, go: function () { goTo('plan', {}, /Set a goal/) } },
        { k: 'fund', n: 'Give a goal its own account', ic: '🏦', ok: A.some(function (a) { return a.gfund }) || none(d, 'fund'), nb: 1, go: function () { if (window.GFUND && GFUND.hub) GFUND.hub(d, { save: save, go: function (t) { PLK.go(t) }, card: PLK.card }); else goTo('plan', {}, /fund/i) } },
        { k: 'prog', n: 'Progress this week', ic: '🔥', ok: prog, go: function () { goTo('plan', {}, /I saved|Log|progress/i) } }] }; }
    if (tab === 'cal') { var C = d.cal || [], wk2 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
      return { t: '📅 Your week', L: [
        { k: 'ev', n: 'Something planned this week', ic: '🗓️', ok: C.some(function (e) { return e.rep || (e.date >= td && e.date <= wk2) }), go: function () { press(/^\+ Add$/) } },
        { k: 'rep', n: 'A repeating reminder (rent, gym, bills)', ic: '🔁', ok: C.some(function (e) { return e.rep }) || none(d, 'rep'), nb: 1, go: function () { press(/^\+ Add$/) } }] }; }
    if (tab === 'day') { var R = d.routine || {}, IT = R.items || [], lg = (R.log || {})[td] || [];
      return { t: '☀️ Your routine today', L: [
        { k: 'items', n: '3 or more habits', ic: '📋', ok: IT.length >= 3, go: function () { press(/^(\+|➕ Add)$/) } },
        { k: 'tick', n: 'Tick what you did today', ic: '✅', ok: lg.length > 0, go: function () { var x = document.querySelector('#app [data-k]'); if (x) { x.scrollIntoView({ block: 'center', behavior: 'smooth' }); x.style.boxShadow = '0 0 0 4px #ffd23f'; setTimeout(function () { x.style.boxShadow = '' }, 1600) } } }] }; }
    if (tab === 'jr') { var e = (d.journal || []).filter(function (x) { return x.date === td })[0] || {}, wrote = function (f) { return String(e[f] || '').trim().length > 0 };
      return { t: '✍️ Today’s journal', tip: 'Two minutes. A win, a thank-you and a lesson keep you pointed at your goal.', L: [
        { k: 'win', n: 'My win today', ic: '🏆', ok: wrote('win'), go: function () { focusTa('#app textarea[data-f=win]') } },
        { k: 'grat', n: 'I’m grateful for', ic: '🙏', ok: wrote('grat'), go: function () { focusTa('#app textarea[data-f=grat]') } },
        { k: 'les', n: 'Lesson / tomorrow', ic: '💡', ok: wrote('lesson'), go: function () { focusTa('#app textarea[data-f=lesson]') } }] }; }
    if (tab === 'path') { var nx = [].filter.call(document.querySelectorAll('#app button'), function (b) { return b.offsetParent && /I read it|Mark done|Start this step|Do it now/i.test(b.innerText) })[0];
      if (!nx) return null; return { t: '🧭 Your next step', tip: 'One step at a time. Each one you finish moves you up your Wealth Path.', L: [
        { k: 'step', n: 'Finish today’s step', ic: '🪜', ok: false, go: function () { nx.scrollIntoView({ block: 'center', behavior: 'smooth' }); nx.style.boxShadow = '0 0 0 4px #ffd23f'; setTimeout(function () { nx.style.boxShadow = '' }, 1800) } }] }; }
    return null }

  // ---- the meter card ----
  var CSS = '#ngm{background:linear-gradient(135deg,rgba(243,196,72,.22),rgba(243,196,72,.08))!important;border:1.5px solid rgba(243,196,72,.85)!important;border-radius:18px!important;padding:12px 14px!important;margin-bottom:12px;color:#fff;grid-column:1/-1}' +
    '#ngm.warn{border-color:#ff9f43!important;background:linear-gradient(135deg,rgba(255,159,67,.22),rgba(255,159,67,.07))!important}' +
    '#ngm .ngb{height:10px;border-radius:6px;background:rgba(255,255,255,.15);margin:8px 0;overflow:hidden}#ngm .ngb i{display:block;height:100%;background:linear-gradient(90deg,#3ce6d2,#ffd23f);border-radius:6px}' +
    '#ngm .ngc{display:inline-flex;align-items:center;gap:4px;margin:0 6px 6px 0;font:800 12px Montserrat,system-ui;padding:6px 10px;border-radius:20px;border:1px dashed rgba(243,220,151,.75);color:#F3DC97;background:transparent;cursor:pointer}' +
    '#ngm .ngc.ok{border:1px solid #3ce6d2;color:#3ce6d2;cursor:default}#ngm .ngbig{display:block;width:100%;margin-top:8px;padding:12px;border:0;border-radius:14px;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:900 14px Montserrat,system-ui;box-shadow:0 6px 18px rgba(243,196,72,.35);cursor:pointer}' +
    '#ngm .ngx{float:right;background:transparent;border:0;color:#F3DC97;font:700 12px Montserrat;opacity:.75;cursor:pointer}#ngm .ngn{background:transparent;border:0;color:#9fd8ff;font:700 11.5px Montserrat;text-decoration:underline;cursor:pointer;padding:0;margin-left:2px}' +
    '.ngadd{border:1.5px dashed #ffd23f!important;background:rgba(255,210,63,.08)!important}.ngadd b{color:#ffd23f!important}' +
    '#ngfab{position:fixed;right:14px;bottom:calc(env(safe-area-inset-bottom) + 212px);z-index:9000;width:56px;height:56px;border-radius:50%;border:0;background:linear-gradient(135deg,#F3C448,#D4AF37);color:#0E1F3D;font:900 30px/1 Montserrat,system-ui;box-shadow:0 8px 22px rgba(243,196,72,.55);cursor:pointer}' +
    '@media (min-width:900px){#ngfab{bottom:28px;right:28px}}' +
    '#ngmenu{position:fixed;right:14px;bottom:calc(env(safe-area-inset-bottom) + 278px);z-index:9001;width:240px;background:#0b1830;border:1.5px solid #D4AF37;border-radius:16px;padding:6px;box-shadow:0 14px 40px rgba(0,0,0,.5)}@media (min-width:900px){#ngmenu{bottom:94px;right:28px}}' +
    '@media (hover:none){#app,#tabs,#tabs2,#side,.mtabs{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#app input,#app textarea,#app select,#app [contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}}' +
    '#ngmenu button{display:block;width:100%;text-align:left;background:transparent;border:0;color:#fff;font:700 13.5px Montserrat,system-ui;padding:11px 10px;border-radius:10px;cursor:pointer}#ngmenu button+button{border-top:1px solid rgba(255,255,255,.08)}#ngmenu .ok{opacity:.55}';
  function css() { if (document.getElementById('ngcss')) return; var s = document.createElement('style'); s.id = 'ngcss'; s.textContent = CSS; document.head.appendChild(s) }
  var CTA = { inc: 'Add my income', exp: 'Add a spend', bill: 'Add a bill to pay', bank: 'Add my bank balance', prop: 'Add my property', bank2: '', inv: 'Add gold, crypto or shares', owe: 'Add a card or loan I owe', car: 'Add my car, watch or other', age: 'Add my age', sp: 'Add my monthly spend', dream: 'Describe my dream life', fam: 'Add my family', g1: 'Set a goal', fund: 'Give a goal its own account', prog: 'Add this week’s progress', ev: 'Plan something this week', rep: 'Add a repeating reminder', items: 'Add my habits', tick: 'Tick today’s habits', win: 'Write my win', grat: 'Write what I’m grateful for', les: 'Write my lesson', step: 'Do today’s step' };
  var hidKey = function (t) { return 'pl_ng_' + t };
  function meter(tab, d, cfg) {
    var app = document.getElementById('app'); if (!app) return; var old = document.getElementById('ngm');
    var L = cfg.L, done = L.filter(function (x) { return x.ok }).length, hid = false; try { hid = localStorage.getItem(hidKey(tab)) === today() } catch (e) {}
    if (done === L.length || hid || (cfg.first && !cfg.first(ui(d)))) { if (old) old.remove(); return }
    var miss = L.filter(function (x) { return !x.ok }), f = miss[0];
    var html = '<button class="ngx" data-ngx>✕ later</button><b style="font-size:15px">' + esc(cfg.t) + ': ' + done + ' of ' + L.length + ' done</b><div class="ngb"><i style="width:' + Math.max(4, Math.round(done / L.length * 100)) + '%"></i></div>' +
      L.map(function (x, i) { return x.ok ? '<span class="ngc ok">✓ ' + esc(x.n.replace(/ · now guessed/, '')) + '</span>' : '<button class="ngc" data-ngi="' + i + '">＋ ' + esc(x.ic + ' ' + x.n) + '</button>' + (x.nb ? '<button class="ngn" data-ngnone="' + x.k + '">I have none</button>' : '') }).join('') +
      '<p style="font-size:12px;color:#ffd23f;margin:4px 0 0">' + esc(cfg.tip || ('Add the ' + (miss.length === 1 ? 'missing piece' : miss.length + ' missing pieces') + ' and this page comes alive with your own numbers.')) + '</p>' +
      '<button class="ngbig" data-ngi="' + L.indexOf(f) + '">＋ ' + esc(f.ic + ' ' + (CTA[f.k] || 'Add ' + f.n.replace(/ · now guessed/, '').toLowerCase())) + '</button>';
    var sig = tab + '|' + html; if (old && old.getAttribute('data-sig') === sig) return;
    var c = old || document.createElement('section'); c.id = 'ngm'; c.className = 'card full' + (cfg.warn ? ' warn' : ''); c.setAttribute('data-ng', '1'); c.setAttribute('data-calm', '1'); c.setAttribute('data-c5', '1'); c.setAttribute('data-sig', sig); c.innerHTML = html;
    if (!old) { var first = [].filter.call(app.children, function (x) { return x.tagName === 'SECTION' && x.offsetParent !== null && !x.hasAttribute('data-ng') })[0]; if (first) app.insertBefore(c, first); else app.appendChild(c) }
    [].forEach.call(c.querySelectorAll('[data-ngi]'), function (b) { b.onclick = function () { var x = L[+b.getAttribute('data-ngi')]; if (x && x.go) x.go() } });
    [].forEach.call(c.querySelectorAll('[data-ngnone]'), function (b) { b.onclick = function () { var u = ui(d); u.ngNone = u.ngNone || {}; u.ngNone[b.getAttribute('data-ngnone')] = 1; save(); run() } });
    c.querySelector('[data-ngx]').onclick = function () { try { localStorage.setItem(hidKey(tab), today()) } catch (e) {} c.remove() } }

  // ---- Money extras: "+ Add" on empty tiles, and the bills card ----
  function moneyExtras(d, cfg) {
    var P = window.__mper; if (P && (P.md !== 'm' || P.off)) { [].forEach.call(document.querySelectorAll('#mper .ngadd'), function (t) { t.classList.remove('ngadd') }); }
    else [].forEach.call(document.querySelectorAll('#mper .ds-tile'), function (t) { var b = t.querySelector('b'), l = (t.querySelector('small') || {}).textContent || '', k = /INCOME/.test(l) ? 0 : /SPENT/.test(l) ? 1 : -1; if (k < 0 || !b) return;
      if (b.textContent.trim() === '0' && !cfg.L[k].ok) { t.classList.add('ngadd'); b.textContent = '＋ Add'; t.onclick = function (e) { e.stopPropagation(); cfg.L[k].go() } } });
    var M = d.money || {}, u = ui(d), app = document.getElementById('app'), ex = document.getElementById('ngbill');
    if ((M.bills || []).length || none(d, 'bill') || (u.mtab && u.mtab !== 'sum')) { if (ex) ex.remove(); return }
    if (ex || !app) return; var mp = document.getElementById('mper'), host = mp && mp.closest('section'); if (!host) return;
    var c = document.createElement('section'); c.id = 'ngbill'; c.className = 'card full'; c.setAttribute('data-ng', '1'); c.setAttribute('data-calm', '1'); c.setAttribute('data-c5', '1');
    c.innerHTML = '<div class="h2">🗓️ Bills I still have to pay</div><p class="sub">Not a loan: things you owe soon, like a rent cheque, school fees, DEWA, a card bill or money for a person.</p><div style="text-align:center;padding:8px 0"><div style="font-size:40px">🗓️</div><b style="display:block;font-size:15px">Nothing added yet</b><p class="sub" style="margin:4px 0 0">Add what you have to pay. You get a reminder before each one, and “Left over” becomes real.</p></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">' + ['🏠 Rent cheque', '🎓 School fees', '⚡ DEWA', '💳 Card bill', '👤 A person'].map(function (x) { return '<button class="btn ghost sm" data-ngb style="border-radius:12px">' + x + '</button>' }).join('') + '</div>' +
      '<button class="btn full" data-ngb style="margin-top:10px">＋ Add a bill to pay</button><button data-ngbn style="display:block;margin:8px auto 0;background:transparent;border:0;color:#9fd8ff;font:700 12px Montserrat;text-decoration:underline;cursor:pointer">I have no bills to add</button>';
    host.parentNode.insertBefore(c, host.nextSibling);
    [].forEach.call(c.querySelectorAll('[data-ngb]'), function (b) { b.onclick = function () { cfg.L[2].go() } });
    c.querySelector('[data-ngbn]').onclick = function () { u.ngNone = u.ngNone || {}; u.ngNone.bill = 1; save(); c.remove(); run() } }

  // ---- the gold + button ----
  var fabTab = '';
  function fab(tab, cfg) { var f = document.getElementById('ngfab'), m = document.getElementById('ngmenu');
    if (!cfg || !cfg.L.length) { if (f) f.remove(); if (m) m.remove(); fabTab = ''; return }
    var fresh = !f; if (!f) { f = document.createElement('button'); f.id = 'ngfab'; f.setAttribute('aria-label', 'Add something'); f.textContent = '＋'; f.style.visibility = 'hidden'; document.body.appendChild(f) }
    f.onclick = function () { var m2 = document.getElementById('ngmenu'); if (m2) { m2.remove(); return } m2 = document.createElement('div'); m2.id = 'ngmenu';
      m2.innerHTML = cfg.L.map(function (x, i) { return '<button data-nfi="' + i + '"' + (x.ok ? ' class="ok"' : '') + '>' + esc(x.ic + ' ' + x.n.replace(/ · now guessed/, '')) + (x.ok ? ' ✓' : '') + '</button>' }).join('');
      if (f.__bt) m2.style.bottom = (f.__bt + 66) + 'px'; document.body.appendChild(m2); [].forEach.call(m2.querySelectorAll('[data-nfi]'), function (b) { b.onclick = function () { m2.remove(); var x = cfg.L[+b.getAttribute('data-nfi')]; if (x && x.go) x.go() } });
      setTimeout(function () { document.addEventListener('click', function cl(e) { if (!m2.contains(e.target) && e.target !== f) { m2.remove(); document.removeEventListener('click', cl, true) } }, true) }, 0) };
    try { var x = innerWidth - 42, y = innerHeight - 8, fx = function (e) { for (; e && e !== document.body; e = e.parentElement) { if (e.id === 'ngfab' || e.id === 'ngmenu') return false; var p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true } return false };
      while (y > innerHeight * 0.45) { var el = document.elementFromPoint(x, y); if (!el || !fx(el)) break; y -= 8 }
      var bt = Math.round(innerHeight - y + 10); if (!f.__bt || Math.abs(f.__bt - bt) > 6) f.style.bottom = bt + 'px'; else bt = f.__bt; var mm = document.getElementById('ngmenu'); if (mm) mm.style.bottom = (bt + 66) + 'px'; f.__bt = bt } catch (e) {}
    if (fabTab !== tab || fresh) { f.style.transition = 'opacity .25s'; f.style.opacity = '0'; f.style.visibility = ''; clearTimeout(f.__ft); f.__ft = setTimeout(function () { try { fab(tabNow(), cfg) } catch (e) {} f.style.opacity = '1' }, 450) } else f.style.visibility = '';   // settles first, then fades in: no hop
    if (fabTab !== tab && m) m.remove(); fabTab = tab }

  function run() { var d = D(); if (!d || !document.getElementById('app')) return; css(); var tab = tabNow(), cfg = null; try { cfg = items(tab, d) } catch (e) { cfg = null; window.__ngErr = String(e && e.stack || e) }
    if (!cfg) { var o = document.getElementById('ngm'); if (o) o.remove(); fab(tab, null); return }
    try { meter(tab, d, cfg) } catch (e) { window.__ngErr = String(e && e.stack || e) } try { if (tab === 'money') moneyExtras(d, cfg) } catch (e) {} fab(tab, tab === 'path' || !cfg.L.some(function (x) { return !x.ok }) ? null : cfg) }   // the + shows only while something is still missing on this page (Sam, 2 Jan 2027)
  var tm, lastR = 0; try { new MutationObserver(function (ms) { if (ms.every(function (m) { return m.target && m.target.closest && m.target.closest('[data-ng],#ngfab,#ngmenu') })) return; var n = Date.now(); if (n - lastR > 80) { lastR = n; run() } clearTimeout(tm); tm = setTimeout(run, 300) }).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
  document.addEventListener('input', function (e) { if (e.target && e.target.matches && e.target.matches('#app textarea[data-f]')) { clearTimeout(tm); tm = setTimeout(run, 900) } }, true);
  setInterval(function () { if (!document.hidden) run() }, 2000);   // some pages finish drawing late: check again
  window.NUDGE = { run: run, items: items };
})();
