// 💰 One set of money rules for every screen (Sam's audit decisions, 19 Dec 2026)
// - free money a month = regular income (salary + passive, rent counted once) − planned expenses − debt payments; commission is NOT in it
// - months to a goal = whole months from next month to the goal's month (one function everywhere)
(function () {
  var sum = function (a, k) { return (a || []).reduce(function (t, x) { return t + (+x[k] || 0) }, 0) };
  var PASW = /\brent|rental|lease|tenant|airbnb|holiday home|dividend|interest|coupon|passive|royalt/i;
  // an income line that is really the income of something they own (a flat's rent, shares' dividends)
  function pasLine(x, D) {
    if (!x) return false; if (x.k === 'pas' || x.pas) return true; if (x.k === 'sal') return false;
    var n = String(x.n || ''); if (!n) return false; if (PASW.test(n)) return true;
    var A = ((D.port || {}).assets) || []; n = n.toLowerCase();
    return A.some(function (a) { var an = String(a.n || '').toLowerCase().trim(); return an.length > 2 && n.indexOf(an) >= 0 });
  }
  function split(D) {
    var M = D.money || {}, PS = ((D.port || {}).set) || {}, L = M.inc || [];
    var pl = 0, sl = 0; L.forEach(function (x) { if (pasLine(x, D)) pl += +x.v || 0; else sl += +x.v || 0 });
    var sal = L.length ? sl : (+PS.earned || 0) + (+PS.otherin || 0);
    var pp = 0; try { if (window.PORT && PORT.money && D.port) pp = +PORT.money(D).pas || 0 } catch (e) {}
    var pas = Math.max(pl, pp);   // rent written in Income AND on the property counts once
    return { sal: Math.round(sal), pas: Math.round(pas), inc: Math.round(sal + pas), dup: pl > 0 && pp > 0 };
  }
  function free(D) {
    var M = D.money || {}, PS = ((D.port || {}).set) || {}, s = split(D), ym = new Date().toISOString().slice(0, 7);
    var exp = (M.exp || []).length ? sum(M.exp, 'v') : (+PS.expenses || 0);   // x.v is the monthly average, also for bills paid every few months
    var debt = D.port && (D.port.debts || []).length ? sum(D.port.debts, 'pay') : sum(M.debts, 'pay');
    var out = Math.round(exp + debt);
    return { sal: s.sal, pas: s.pas, inc: s.inc, exp: Math.round(exp), debt: Math.round(debt), out: out, free: Math.max(0, s.inc - out), raw: s.inc - out, known: s.inc > 0, ym: ym };
  }
  function goalYM(g) { var b = String((g && (g.by || g.year)) || ''); if (/^\d{4}-\d{2}/.test(b)) return [+b.slice(0, 4), +b.slice(5, 7)]; if (/^\d{4}$/.test(b)) return [+b, 12]; return null }
  function months(g) { var e = goalYM(g), n = new Date(); if (!e) return 12; return Math.max(1, (e[0] - n.getFullYear()) * 12 + (e[1] - 1 - n.getMonth())) }
  // inflation for cash and savings only (Sam, 19 Dec 2026): 3% a year unless the member changes it
  function infl(D) { var S = ((D && D.port) || {}).set || {}; return S.infl != null && S.infl !== '' ? Math.max(0, +S.infl || 0) : 3 }
  function fut(amt, yrs, D) { return Math.round((+amt || 0) * Math.pow(1 + infl(D) / 100, Math.max(0, yrs))) }
  function real(amt, yrs, D) { return Math.round((+amt || 0) / Math.pow(1 + infl(D) / 100, Math.max(0, yrs))) }
  // 🗓️ the days a member works (Sam, 20 Dec 2026): ticked in Settings; work reminders and daily targets follow them. 0 = Sunday … 6 = Saturday
  function workDays(D) { var w = D && D.workDays; if (Array.isArray(w) && w.length) return w.slice().sort(); var n = +((D && D.dial) || {}).wd || 6; return n >= 7 ? [0, 1, 2, 3, 4, 5, 6] : n <= 5 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6] }
  function isWork(D, dt) { return workDays(D).indexOf((dt || new Date()).getDay()) >= 0 }
  function daysHTML(D, id) { var W = workDays(D), N = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], O = [1, 2, 3, 4, 5, 6, 0];
    return '<div id="' + id + '" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:6px 0">' + O.map(function (d) { var on = W.indexOf(d) >= 0; return '<button type="button" data-wkd="' + d + '" aria-pressed="' + on + '" style="padding:10px 0;border-radius:12px;font:800 13px Montserrat,system-ui;border:1px solid ' + (on ? '#D4AF37' : 'rgba(150,150,150,.35)') + ';background:' + (on ? 'linear-gradient(180deg,#F3DC97,#C9A23F)' : 'transparent') + ';color:' + (on ? '#0E1F3D' : 'inherit') + '">' + (on ? '✓<br>' : '<br>') + N[d] + '</button>' }).join('') + '</div>' }
  function daysBind(root, D, onChange) { [].forEach.call(root.querySelectorAll('[data-wkd]'), function (b) { b.onclick = function () { var d = +b.getAttribute('data-wkd'), W = workDays(D), i = W.indexOf(d); if (i >= 0) { if (W.length <= 1) return; W.splice(i, 1) } else W.push(d); D.workDays = W.sort(); D.dial = D.dial || {}; D.dial.wd = W.length; var box = b.parentNode, nb = document.createElement('div'); nb.innerHTML = daysHTML(D, box.id); box.parentNode.replaceChild(nb.firstChild, box); daysBind(root, D, onChange); if (onChange) onChange(W) } }) }
  window.PLM = { split: split, free: free, months: months, pasLine: pasLine, infl: infl, fut: fut, real: real, workDays: workDays, isWork: isWork, daysHTML: daysHTML, daysBind: daysBind };
})();
