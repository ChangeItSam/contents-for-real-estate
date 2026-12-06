/* UAE Media Permit (Sam Surya). Pages include <script src="/assets/permit.js" defer></script>.
   No badge or QR: it only adds a small "Verify Media Permit" link right after each "Verify on DLD" (broker BRN) link. */
(function () {
  var URL = 'https://eservices.nma.gov.ae/#/page/verify?flag=1&id=haLCT91-3Ic';
  function add() {
    var old = document.getElementById('mpb'); if (old) old.remove();
    [].forEach.call(document.querySelectorAll('a'), function (a) {
      if (!/verify on dld/i.test(a.textContent) || a.getAttribute('data-mp') || a.parentNode.querySelector('a[href*="nma.gov.ae"]')) return;
      a.setAttribute('data-mp', '1');
      var l = document.createElement('a');
      l.href = URL; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Verify Media Permit';
      l.style.cssText = a.getAttribute('style') || ''; l.className = a.className;
      a.parentNode.insertBefore(l, a.nextSibling);
      a.parentNode.insertBefore(document.createTextNode(' · '), l);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
