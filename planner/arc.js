/* 📦 Yearly archive (Sam, 19 Dec 2026; audit "storage limit")
   A heavy user's money history keeps growing. Once the saved data passes about 150 KB, the transactions,
   extra income, bank-SMS log and savings entries from two or more years ago move to an encrypted yearly archive
   on the server. This year and last year always stay in the app. Statements for an archived month load it back. */
(function () {
  var KEYS = [['money', 'tx'], ['money', 'bonus'], ['money', 'inlog'], ['money', 'saved']];
  var LIMIT = 150000;
  window.__arc = window.__arc || {};
  function arr(D, k) { var o = D[k[0]]; return o && Array.isArray(o[k[1]]) ? o[k[1]] : null }
  function yrOf(x) { var d = String((x && (x.d || x.m)) || ''); return /^\d{4}/.test(d) ? d.slice(0, 4) : '' }
  function api(d) { return window.PLAPI ? PLAPI.post(d) : Promise.reject(new Error('no api')) }
  function size(D) { try { return JSON.stringify(D).length } catch (e) { return 0 } }
  // once a month, only when the data is big: move whole old years out
  function run(D, k) {
    try {
      if (!D || !window.PLAPI || !PLAPI.me().t || window.PLDEMO) return; var ym = new Date().toISOString().slice(0, 7);
      if (D.arcChk === ym || size(D) < LIMIT) return; D.arcChk = ym;
      var cut = String(new Date().getFullYear() - 1), Y = {};   // keep this year and last year
      KEYS.forEach(function (key) { (arr(D, key) || []).forEach(function (x) { var y = yrOf(x); if (y && y < cut) { Y[y] = Y[y] || {}; (Y[y][key[1]] = Y[y][key[1]] || []).push(x) } }) });
      var years = Object.keys(Y).sort(); if (!years.length) { if (k && k.save) k.save(); return }
      var next = function (i) {
        if (i >= years.length) { if (k && k.save) k.save(); return } var y = years[i];
        api({ a: 'pl_arc_get', yr: y }).then(function (g) {
          if (!g || !g.ok) throw new Error('get');
          var old = g.d || {}, add = Y[y], out = {};
          KEYS.forEach(function (key) { var n = key[1], seen = {}, L = []; (old[n] || []).concat(add[n] || []).forEach(function (x) { var s = JSON.stringify(x); if (!seen[s]) { seen[s] = 1; L.push(x) } }); if (L.length) out[n] = L });
          return api({ a: 'pl_arc_put', yr: y, d: JSON.stringify(out) }).then(function (p) {
            if (!p || !p.ok) throw new Error('put');
            KEYS.forEach(function (key) { var a = arr(D, key); if (!a) return; var keep = a.filter(function (x) { return yrOf(x) !== y }); a.length = 0; Array.prototype.push.apply(a, keep) });
            D.arc = D.arc || {}; D.arc[y] = { n: KEYS.reduce(function (t, key) { return t + ((out[key[1]] || []).length) }, 0), at: new Date().toISOString().slice(0, 10) };
            window.__arc[y] = out; next(i + 1);
          });
        }).catch(function () { delete D.arcChk; if (k && k.save) k.save() });   // try again next time; nothing is removed unless the archive saved
      };
      next(0);
    } catch (e) {}
  }
  function has(D, y) { return !!(D && D.arc && D.arc[y]) }
  function loaded(y) { return !!window.__arc[y] }
  function load(y) { if (window.__arc[y]) return Promise.resolve(window.__arc[y]); return api({ a: 'pl_arc_get', yr: y }).then(function (g) { if (g && g.ok) { window.__arc[y] = g.d || {}; return window.__arc[y] } throw new Error('get') }) }
  function list(y, n) { var a = window.__arc[y]; return a && Array.isArray(a[n]) ? a[n] : [] }   // archived entries of a year, once loaded (read-only)
  window.PLARC = { run: run, has: has, loaded: loaded, load: load, list: list, size: size };
})();
