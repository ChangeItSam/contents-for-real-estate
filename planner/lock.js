/* 🔒 App lock (Sam, 15 Dec 2026): Face / fingerprint unlock with the phone's own screen lock (WebAuthn passkey),
   plus a 4–6 digit app PIN as a backup. Everything stays on this device: the face or fingerprint is checked by
   the phone itself and never reaches the Planner; the PIN is stored only as a salted hash on this device. */
(function () {
  var K = 'pl_lock', AWAY = 120000;
  var get = function () { try { return JSON.parse(localStorage.getItem(K) || 'null') } catch (e) { return null } };
  var put = function (v) { try { if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K) } catch (e) {} };
  var b64 = function (buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
  var unb64 = function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer };
  var rnd = function (n) { return crypto.getRandomValues(new Uint8Array(n)) };
  var hash = function (pin, salt) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin)).then(b64) };
  var bioOk = function () { try { return window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false }) : Promise.resolve(false) } catch (e) { return Promise.resolve(false) } };
  var CSS = 'position:fixed;inset:0;z-index:2147483000;background:#050b18;display:flex;align-items:center;justify-content:center;padding:18px;font-family:Montserrat,system-ui,sans-serif;color:#fff';
  // drawn in its own shadow root so the app's colour themes can't make it see-through
  var box = function (html) { var h = document.createElement('div'); h.className = 'pl-lock'; h.setAttribute('style', 'position:fixed!important;inset:0!important;z-index:2147483000!important;display:block!important'); var R = h.attachShadow({ mode: 'open' });
    R.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}b{font-weight:800}</style><div style="' + CSS + '"><div style="max-width:360px;width:100%;text-align:center;background:#0b1530;border:1px solid rgba(212,175,55,.45);border-radius:22px;padding:22px 18px">' + html + '</div></div>';
    document.body.appendChild(h); return { querySelector: function (q) { return R.querySelector(q) }, remove: function () { h.remove() } } };
  var btn = function (id, t, ghost) { return '<button id="' + id + '" style="display:block;width:100%;margin-top:10px;padding:13px;border-radius:14px;font:800 15px Montserrat,system-ui;cursor:pointer;' + (ghost ? 'background:transparent;color:#ffd23f;border:1px solid rgba(255,210,63,.5)' : 'background:linear-gradient(180deg,#f3c448,#c99a2e);color:#1a1200;border:0') + '">' + t + '</button>' };
  var pinIn = function (id, ph) { return '<input id="' + id + '" type="password" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="' + ph + '" style="display:block;width:100%;box-sizing:border-box;margin-top:10px;padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font:800 22px Montserrat,system-ui;letter-spacing:.4em;text-align:center">' };

  function bio(L) {
    return navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(L.cid) }], userVerification: 'required', timeout: 60000 } }).then(function (c) { return !!c });
  }
  var open = false, hidAt = 0;
  // the lock screen
  function gate(force) {
    var L = get(); if (!L || !L.on || open) return; if (!force && sessionStorage.getItem('pl_unl')) return;
    open = true; var tries = 0;
    var o = box('<div style="font-size:40px">🔒</div><div style="font:800 19px Montserrat,system-ui;margin:6px 0">Wealth Path Planner</div><div style="color:#9fb3d1;font-size:13px">Locked to keep your money private.</div>' +
      (L.cid ? btn('lkb', '🙂 Unlock with face or fingerprint') : '') + pinIn('lkp', 'App PIN') + btn('lkg', 'Unlock with PIN', !!L.cid) +
      '<div id="lkm" style="min-height:18px;color:#ff8a80;font-size:12.5px;margin-top:8px"></div><a href="#" id="lkf" style="color:#9fb3d1;font-size:12px">Forgot my PIN</a>');
    var done = function () { try { sessionStorage.setItem('pl_unl', '1') } catch (e) {} open = false; o.remove() };
    var msg = function (t) { o.querySelector('#lkm').textContent = t };
    var tryBio = function () { bio(L).then(function (ok) { if (ok) done() }).catch(function () { msg('Face or fingerprint didn\'t work. Use your PIN.') }) };
    if (L.cid) { o.querySelector('#lkb').onclick = tryBio; setTimeout(tryBio, 350) }
    var tryPin = function () { var v = o.querySelector('#lkp').value.replace(/\D/g, ''); if (v.length < 4) { msg('Type your 4–6 digit PIN.'); return }
      hash(v, L.s).then(function (h) { if (h === L.h) done(); else { tries++; o.querySelector('#lkp').value = ''; msg(tries >= 5 ? 'Too many tries. Tap "Forgot my PIN".' : 'Wrong PIN. Try again.') } }) };
    o.querySelector('#lkg').onclick = tryPin; o.querySelector('#lkp').onkeydown = function (e) { if (e.key === 'Enter') tryPin() };
    o.querySelector('#lkf').onclick = function (e) { e.preventDefault(); if (!confirm('Log out and log in again with your email and password? Your Planner is saved on your account, so nothing is lost. The app lock is turned off until you set it again.')) return;
      put(null); try { localStorage.removeItem('pl_s'); sessionStorage.clear() } catch (x) {} location.reload() };
  }
  // set up / turn off (from Settings)
  function setup(S, onDone) {
    var L = get();
    if (L && L.on) {
      var o0 = box('<div style="font-size:36px">🔒</div><div style="font:800 18px Montserrat,system-ui;margin:6px 0">App lock is on</div><div style="color:#9fb3d1;font-size:13px">' + (L.cid ? 'Face or fingerprint, with your PIN as backup.' : 'Your app PIN.') + ' It asks when you open the app, and after 2 minutes away.</div>' + btn('lko', 'Turn app lock off', true) + btn('lkc', 'Close'));
      o0.querySelector('#lkc').onclick = function () { o0.remove() };
      o0.querySelector('#lko').onclick = function () { o0.remove(); var u = function () { put(null); try { sessionStorage.removeItem('pl_unl') } catch (e) {} onDone && onDone(false) };
        if (L.cid) bio(L).then(function (ok) { if (ok) u() }).catch(function () { var p = prompt('Type your app PIN to turn the lock off'); if (p) hash(p.replace(/\D/g, ''), L.s).then(function (h) { if (h === L.h) u(); else alert('Wrong PIN') }) });
        else { var p = prompt('Type your app PIN to turn the lock off'); if (p) hash(p.replace(/\D/g, ''), L.s).then(function (h) { if (h === L.h) u(); else alert('Wrong PIN') }) } };
      return;
    }
    bioOk().then(function (can) {
      var o = box('<div style="font-size:36px">🔒</div><div style="font:800 18px Montserrat,system-ui;margin:6px 0">Lock my Planner</div><div style="color:#9fb3d1;font-size:13px;line-height:1.5">' +
        (can ? 'Open the app with your <b style="color:#fff">face or fingerprint</b>, the same way you unlock your phone. Your phone checks it; the Planner never sees or keeps your face or fingerprint.' : 'This phone or browser can\'t do face or fingerprint unlock here, so the app will ask for your PIN.') +
        '<br><br>First choose a 4–6 digit <b style="color:#fff">app PIN</b>, used if face or fingerprint doesn\'t work.</div>' +
        pinIn('lk1', 'New PIN') + pinIn('lk2', 'Same PIN again') + btn('lks', can ? 'Next: set up face or fingerprint' : 'Turn app lock on') + btn('lkx', 'Cancel', true) + '<div id="lkm" style="min-height:18px;color:#ff8a80;font-size:12.5px;margin-top:8px"></div>');
      var msg = function (t) { o.querySelector('#lkm').textContent = t };
      o.querySelector('#lkx').onclick = function () { o.remove() };
      o.querySelector('#lks').onclick = function () {
        var a = o.querySelector('#lk1').value.replace(/\D/g, ''), b = o.querySelector('#lk2').value.replace(/\D/g, '');
        if (a.length < 4 || a.length > 6) { msg('The PIN needs 4 to 6 digits.'); return } if (a !== b) { msg('The two PINs are not the same.'); return }
        if (/^(\d)\1+$/.test(a) || '0123456789'.indexOf(a) >= 0 || '9876543210'.indexOf(a) >= 0) { msg('Pick a PIN that is harder to guess.'); return }
        var s = b64(rnd(16));
        hash(a, s).then(function (h) {
          var L2 = { on: 1, h: h, s: s, at: Date.now() };
          var fin = function (cid) { if (cid) L2.cid = cid; put(L2); try { sessionStorage.setItem('pl_unl', '1') } catch (e) {} o.remove(); onDone && onDone(true, !!cid) };
          if (!can) { fin(null); return }
          navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'Wealth Path Planner', id: location.hostname }, user: { id: rnd(16), name: (S && S.em) || 'member', displayName: (S && S.name) || 'Planner member' },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } })
            .then(function (c) { fin(c && c.rawId ? b64(c.rawId) : null) })
            .catch(function () { msg('Face or fingerprint wasn\'t set up. You can still use the PIN.'); setTimeout(function () { if (confirm('Turn the app lock on with just your PIN?')) fin(null) }, 200) });
        });
      };
    });
  }
  window.PLLOCK = { gate: gate, setup: setup, on: function () { var L = get(); return !!(L && L.on) }, clear: function () { put(null) } };
  // lock on opening (only when logged in), and again after 2 minutes away
  var start = function () { try { if (localStorage.getItem('pl_s')) gate() } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) hidAt = Date.now();
    else if (hidAt && Date.now() - hidAt > AWAY && get()) { try { sessionStorage.removeItem('pl_unl') } catch (e) {} gate(true) }
  });
})();
