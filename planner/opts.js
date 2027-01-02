/* ➕ Add your own choice to any category dropdown (Sam, 2 Jan 2027)
   Every dropdown whose choices are plain words (categories, types, kinds) gets a last option "➕ Add a new one…".
   The new choice is kept per dropdown and shows up every time that dropdown appears. Dropdowns holding codes,
   numbers, dates, currencies or accounts are left alone (they already have their own add buttons where needed). */
(function () {
  if (window.PLOPTS) return;
  var ADD = '__plopt_add';
  var SKIP_ID = /^(sk[123]|fncur|qkn)$/;
  var D = function () { try { return PLK.getD() } catch (e) { return null } };
  var keyOf = function (s) { if (s.id) return '#' + s.id; for (var i = 0; i < s.attributes.length; i++) { var a = s.attributes[i].name; if (/^data-/.test(a)) return '[' + a + ']' } if (s.name) return 'n:' + s.name; var l = s.previousElementSibling; return l && /LABEL|B|SMALL|DIV/.test(l.tagName) ? 't:' + String(l.textContent || '').trim().slice(0, 40) : '' };
  var plain = function (o) { var v = o.value, t = String(o.textContent || '').trim(); return v === t || v === o.text };
  function fits(s) { if (s.multiple || s.hasAttribute('data-noadd') || s.closest('#skinp,.qk-o') || SKIP_ID.test(s.id || '')) return false;
    var O = [].filter.call(s.options, function (o) { return o.value !== '' && !/^__/.test(o.value) });
    if (O.length < 3 || [].some.call(s.options, function (o) { return /^__(new|add)|__plopt/.test(o.value) })) return false;
    if (!O.every(plain)) return false;
    if (O.every(function (o) { return /^[A-Z]{3}$/.test(o.value) })) return false;   // currencies
    if (O.some(function (o) { return /^[-+]?[\d.,%\s]+$/.test(o.value) || /^\d{4}(-\d{2})?/.test(o.value) })) return false;   // numbers, years, dates
    if (O.some(function (o) { return /(AED|USD|INR|NPR)\s?[\d,]|··\d{4}/.test(o.value) })) return false;   // amounts, accounts
    return true }
  function store(k) { var d = D(); if (!d) return []; d.ui = d.ui || {}; d.ui.opts = d.ui.opts || {}; return d.ui.opts[k] = d.ui.opts[k] || [] }
  function enhance(s) { if (s.__plo === true || s.__plo === s.options.length) return; if (!fits(s)) { s.__plo = s.options.length; return } s.__plo = true; var k = keyOf(s); if (!k) return;
    var have = [].map.call(s.options, function (o) { return o.value });
    var dd = D(); (((dd && dd.ui && dd.ui.opts) || {})[k] || []).forEach(function (v) { if (have.indexOf(v) < 0) { var o = document.createElement('option'); o.textContent = v; s.appendChild(o) } });
    var a = document.createElement('option'); a.value = ADD; a.textContent = '➕ Add a new one…'; s.appendChild(a);
    var prev = s.value; s.addEventListener('focus', function () { if (s.value !== ADD) prev = s.value });
    s.addEventListener('change', function (e) { if (s.value !== ADD) { prev = s.value; return } e.stopImmediatePropagation(); s.value = prev;
      var ask = function (cb) { if (window.ASK) ASK('➕ Add a new choice', [{ l: 'Name', v: '' }], function (v) { cb(String(v[0] || '').trim()) }); else cb(String(prompt('Name of the new choice') || '').trim()) };
      ask(function (n) { if (!n) return; n = n.slice(0, 40); var L = store(k); if (L.indexOf(n) < 0) L.push(n); try { PLK.save() } catch (x) {}
        var ex = [].filter.call(s.options, function (o) { return o.value === n })[0]; if (!ex) { ex = document.createElement('option'); ex.textContent = n; s.insertBefore(ex, a) } s.value = n; prev = n; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true })) }) }, true) }
  function scan() { [].forEach.call(document.querySelectorAll('select'), function (s) { try { enhance(s) } catch (e) {} }) }
  try { new MutationObserver(function () { scan() }).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
  scan();
  window.PLOPTS = { scan: scan };
})();
