/* Less text everywhere (Sam, 2 Jan 2027): long explanations in cards show only their first short sentence,
   with a small "more" tap that opens the rest. Nothing is removed; layout and theme stay the same.
   Skips forms, links, buttons, data lists, the control panel and anything marked data-nocalm. */
(function () {
  if (window.CALM) return;
  var MIN = 22, CUT = 14;
  var OK_TAGS = { B: 1, I: 1, STRONG: 1, EM: 1, BR: 1, SPAN: 1, SMALL: 1 };
  function words(t) { return (String(t).match(/[A-Za-z\u00C0-\u024F']{2,}/g) || []).length }
  function plain(el) {
    var all = el.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (!OK_TAGS[e.tagName]) return false;
      for (var j = 0; j < e.attributes.length; j++) { var n = e.attributes[j].name; if (n !== 'style' && n !== 'class') return false }
    }
    return true;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function shortOf(t) {
    t = t.replace(/\s+/g, ' ').trim();
    var m = t.match(/^(.+?[.!?])(\s|$)/), s = m ? m[1] : t;
    var w = s.split(' ');
    if (words(s) > CUT + 4) { s = w.slice(0, CUT).join(' ').replace(/[,;:\u2013\u2014-]+$/, '') + '…' }
    return s;
  }
  function css() {
    if (document.getElementById('calmcss')) return;
    var st = document.createElement('style'); st.id = 'calmcss';
    st.textContent = '#app section.card:has(.pl-i){position:relative}.pl-i{position:absolute;top:12px;right:12px;z-index:5;width:22px;height:22px;border-radius:50%;border:1.5px solid #C49C47;color:#C49C47;-webkit-text-fill-color:#C49C47;font:italic 800 13px/19px Georgia,serif;text-align:center;cursor:pointer}.pl-tip{display:none;position:absolute;right:0;top:28px;width:min(280px,72vw);padding:10px 12px;border-radius:12px;background:#0B1F3A;border:1px solid #C49C47;color:#F5F3EE;-webkit-text-fill-color:#F5F3EE;font:600 12.5px/1.5 Montserrat,system-ui,sans-serif;font-style:normal;text-align:left;box-shadow:0 10px 30px rgba(0,0,0,.45)}.pl-i.on .pl-tip{display:block}@media (hover:hover){.pl-i:hover .pl-tip{display:block}}.clm-m{display:inline-block;margin-left:6px;padding:1px 9px;border-radius:999px;border:1px solid rgba(196,156,71,.75);color:#C49C47;font:800 11px Montserrat,system-ui,sans-serif;cursor:pointer;vertical-align:1px;-webkit-text-fill-color:#C49C47;white-space:nowrap}.clm-m:hover{background:rgba(196,156,71,.15)}';
    document.head.appendChild(st);
  }
  var SEL = '#app section.card p, #app section.card small, #app section.card .sub, #app section.card div, #app section.card li';
  function scan() {
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.__calm || el.dataset.calm) continue;
      el.__calm = 1;
      if (el.closest('[data-nocalm],details,#skinp,label,a,button,form,table,.h2,h2,.ob-wel,[contenteditable]')) continue;
      if (el.querySelector('div,p,ul,ol,table,input,select,textarea,button,svg,canvas,img,a,details')) continue;
      var t = el.textContent || ''; if (words(t) < MIN) continue;
      if ((t.match(/\d/g) || []).length > t.length * 0.12) continue; /* number-heavy lines are data, leave them */
      if (!plain(el)) continue;
      var s = shortOf(t); if (words(t) - words(s) < 6) continue;
      el.__full = el.innerHTML; el.__short = esc(s);
      el.dataset.calm = '1';
      fold(el);
    }
  }
  function fold(el) {
    el.innerHTML = el.__short + ' <span class="clm-m" role="button" tabindex="0">more</span>';
    var b = el.lastChild; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(el) };
  }
  function open(el) {
    el.innerHTML = el.__full + ' <span class="clm-m" role="button" tabindex="0">less</span>';
    var b = el.lastChild; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); fold(el) };
  }
  var last = 0, tmr;
  function run() { try { scan() } catch (e) {} } /* runs before paint, so nothing jumps */
  function start() {
    if (/[?&]nocalm=1/.test(location.search)) return;
    css(); run();
    var app = document.getElementById('app') || document.body;
    new MutationObserver(run).observe(app, { childList: true, subtree: true });
  }
  // (i) in a corner: tap or point to read the full text (Sam, 2 Jan 2027)
  window.PLI = function (t) { return '<span class="pl-i" role="button" tabindex="0" aria-label="More info">i<span class="pl-tip">' + esc(t) + '</span></span>' };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.pl-i'); [].forEach.call(document.querySelectorAll('.pl-i.on'), function (x) { if (x !== b) x.classList.remove('on') }); if (b) { e.preventDefault(); e.stopPropagation(); b.classList.toggle('on') } }, true);
  window.CALM = { scan: scan };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
