/* SamSurya Realty: sci-fi property theme for the buyer pages (dark, neon gold/cyan, floating property icons, gentle animations).
   Turns any light page dark by reading each element's real colours, so it works on every page without per-page CSS. */
(function () {
  if (window.__ssTheme) return; window.__ssTheme = 1;
  var P = location.pathname;
  if (/^\/(checklist|agent|dpa-legal|app)\b/.test(P)) return;          // pages with their own look / agent portal
  var css = [
    'html,body{background:#050B18!important;color:#E8EEF8}',
    'body:before{content:"";position:fixed;inset:0;z-index:-2;pointer-events:none;background:radial-gradient(circle at 12% 8%,rgba(212,175,55,.16),transparent 40%),radial-gradient(circle at 88% 35%,rgba(60,230,210,.10),transparent 45%),linear-gradient(rgba(60,230,210,.045) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,rgba(60,230,210,.045) 1px,transparent 1px) 0 0/40px 40px,#050B18}',
    '.ssfl{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}.ssfl i{position:absolute;bottom:-70px;opacity:.13;animation:ssup linear infinite}.ssfl svg{width:100%;height:100%}',
    '@keyframes ssup{to{transform:translateY(-120vh) rotate(20deg)}}',
    '.ss-glass{background:rgba(12,22,44,.82)!important;border-color:rgba(60,230,210,.28)!important;box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 24px rgba(60,230,210,.06) inset!important;backdrop-filter:blur(4px)}',
    '.ss-field{background:rgba(255,255,255,.07)!important;color:#fff!important;border-color:rgba(60,230,210,.45)!important}',
    '.ss-field::placeholder{color:#7f90ad!important}select.ss-field option{background:#0b1222;color:#fff}',
    '.ss-rv{opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .6s ease}.ss-rv.ss-in{opacity:1;transform:none}',
    '.ss-glass{transition:box-shadow .3s,border-color .3s}.ss-glass:hover{border-color:rgba(243,220,151,.55)!important;box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 22px rgba(243,220,151,.18)!important}',
    'h1,h2{text-shadow:0 0 24px rgba(60,230,210,.18)}',
    'button.on,a.on,[role=tab][aria-selected=true],[aria-pressed=true],button.active,a.active{background:linear-gradient(135deg,#d4af37,#F3DC97)!important;color:#0B1F3A!important;border-color:#F3DC97!important;box-shadow:0 0 18px rgba(243,220,151,.5)!important;transform:translateY(-1px)}',
    'button.on *,a.on *,[aria-pressed=true] *{color:#0B1F3A!important}',
    'button,a,[role=tab]{transition:background .25s,color .25s,box-shadow .25s,transform .15s}',
    'table.ss-glass td,table.ss-glass th{border-color:rgba(255,255,255,.08)!important}',
    '@media (prefers-reduced-motion:reduce){.ssfl{display:none}.ss-rv{opacity:1;transform:none;transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'sstheme'; st.textContent = css; document.head.appendChild(st);

  function rgb(c) { var m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(',').map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
  function lum(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }
  function sat(c) { var mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return mx ? (mx - mn) / mx : 0; }
  var ACT = 'button.on,a.on,[role=tab][aria-selected=true],[aria-pressed=true],button.active,a.active';
  var SKIP = /^(SCRIPT|STYLE|SVG|PATH|IMG|VIDEO|CANVAS|IFRAME|BR|HR|PICTURE|SOURCE|NOSCRIPT|IFRAME)$/;
  function grad(img) { var m = String(img).match(/rgba?\([^)]+\)/g); if (!m) return null; var cs = m.map(rgb).filter(function (c) { return c && c.a > 0.4; }); if (!cs.length) return null; var r = 0, g = 0, b = 0; cs.forEach(function (c) { r += c.r; g += c.g; b += c.b; }); return { r: r / cs.length, g: g / cs.length, b: b / cs.length, a: 1 }; }
  function bgOf(el) { while (el && el !== document.documentElement) { var cs = getComputedStyle(el), c = rgb(cs.backgroundColor), img = cs.backgroundImage;
      if (img && img !== 'none' && !(el.classList && el.classList.contains('ss-glass'))) { if (/url\(/.test(img)) return null; var gc = grad(img); if (gc) return gc; }
      if (c && c.a > 0.5) return c; el = el.parentElement; } return { r: 5, g: 11, b: 24, a: 1 }; }
  function fix(root) {
    var all = (root || document.body).querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i]; if (SKIP.test(el.tagName.toUpperCase()) || el.closest('svg') || el.closest('#ssbye .x')) continue;
      if (el.dataset.ssd) continue; el.dataset.ssd = '1'; if (el.matches(ACT) || el.closest(ACT)) continue;
      var cs = getComputedStyle(el), bg = rgb(cs.backgroundColor), img = cs.backgroundImage;
      var field = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/checkbox|radio|range|color|file/.test(el.type || '');
      if (field) { el.classList.add('ss-field'); continue; }
      // light, unsaturated panels (white / cream / pale grey) become dark glass; coloured buttons and badges keep their colour
      if (bg && bg.a > 0.5 && lum(bg) > 0.82 && sat(bg) < 0.25) { el.classList.add('ss-glass'); el.style.setProperty('background-color', 'rgba(12,22,44,.82)', 'important'); }
      else if (img && /gradient/.test(img) && /rgb\((2[3-5]\d), (2[3-5]\d), (2[2-5]\d)\)/.test(img) && !/rgb\(2[0-5]\d, 1[0-9]\d,/.test(img)) { el.style.setProperty('background-image', 'none', 'important'); el.classList.add('ss-glass'); el.style.setProperty('background-color', 'rgba(12,22,44,.82)', 'important'); }
    }
    for (var j = 0; j < all.length; j++) {
      var e2 = all[j]; if (SKIP.test(e2.tagName.toUpperCase()) || e2.closest('svg') || e2.closest(ACT)) continue;
      var c2 = rgb(getComputedStyle(e2).color); if (!c2) continue;
      var under = bgOf(e2); var dark = !under || lum(under) < 0.45;
      if (under && lum(under) > 0.6 && lum(c2) > 0.6 && sat(under) > 0.25 && under.r > 180 && under.b < 160) { e2.style.setProperty('color', '#0B1F3A', 'important'); continue; }
      if (dark && lum(c2) < 0.45) { var isA = e2.tagName === 'A' && !e2.className; e2.style.setProperty('color', isA ? '#8FE9DE' : (/^H[1-4]$/.test(e2.tagName) ? '#ffffff' : '#DCE6F5'), 'important'); }
      var bc = rgb(getComputedStyle(e2).borderTopColor); if (bc && dark && lum(bc) > 0.8 && getComputedStyle(e2).borderTopWidth !== '0px') e2.style.setProperty('border-color', 'rgba(60,230,210,.28)', 'important');
    }
  }
  function icons() { if (document.querySelector('.wflt,.pgfl')) return;
    var G = '#F3DC97', C = '#3ce6d2', Y = '#ffd23f';
    function s(p, c) { return '<svg viewBox="0 0 48 48" fill="none" stroke="' + (c || G) + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
    var I = [s('<path d="M14 42V8h20v34"/><path d="M19 14h3M26 14h3M19 21h3M26 21h3M19 28h3M26 28h3"/><path d="M21 42v-6h6v6M8 42h32"/>'),
      s('<path d="M6 24L24 10l18 14"/><path d="M10 21v21h28V21"/><path d="M20 42V32h8v10"/>', C),
      s('<circle cx="15" cy="24" r="8"/><path d="M23 24h19M36 24v6M41 24v5"/>', Y),
      s('<ellipse cx="24" cy="12" rx="13" ry="5"/><path d="M11 12v8c0 2.8 5.8 5 13 5s13-2.2 13-5v-8"/><path d="M11 20v8c0 2.8 5.8 5 13 5s13-2.2 13-5v-8"/>', Y),
      s('<path d="M12 5h17l8 8v30H12z"/><path d="M29 5v8h8"/><path d="M17 21h14M17 27h14M17 33h9"/>'),
      s('<path d="M24 5l15 6v11c0 10-7 17-15 21C16 39 9 32 9 22V11z"/><path d="M17 24l5 5 9-10"/>', C),
      s('<path d="M6 42V24l10-8 10 8v18"/><path d="M26 24l8-6 8 6v18"/><path d="M4 42h40"/>'),
      s('<path d="M6 40h36"/><path d="M10 34l9-9 7 6 14-16"/><path d="M32 15h8v8"/>', C)];
    var fl = document.createElement('div'); fl.className = 'ssfl';
    for (var k = 0; k < 14; k++) { var e = document.createElement('i'); e.innerHTML = I[k % I.length]; var z = 26 + Math.random() * 34; e.style.width = e.style.height = z + 'px'; e.style.left = (Math.random() * 94) + '%'; e.style.animationDuration = (18 + Math.random() * 16) + 's'; e.style.animationDelay = (-Math.random() * 30) + 's'; fl.appendChild(e); }
    document.body.insertBefore(fl, document.body.firstChild);
  }
  function reveal() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ss-in'); io.unobserve(e.target); } }); }, { threshold: 0.08 });
    Array.prototype.forEach.call(document.querySelectorAll('.ss-glass'), function (el) { if (el.getBoundingClientRect().top > window.innerHeight && !el.closest('.ss-glass .ss-glass')) { el.classList.add('ss-rv'); io.observe(el); } });
  }
  function reset(el) { [el].concat(Array.prototype.slice.call(el.querySelectorAll('*'))).forEach(function (x) { if (!x.style) return; ['background-color', 'background-image', 'color', 'border-color'].forEach(function (p) { if (x.style.getPropertyPriority(p) === 'important') x.style.removeProperty(p); }); x.classList.remove('ss-glass'); delete x.dataset.ssd; }); }
  function go() { fix(); icons(); reveal(); var t = null, dirty = [];
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'attributes' && m.target.nodeType === 1) { var cn = typeof m.target.className === 'string' ? m.target.className : ''; if (m.attributeName === 'class' && (m.oldValue || '').replace(/(^|\s)ss-\S+/g, '').trim() === cn.replace(/(^|\s)ss-\S+/g, '').trim()) return; dirty.push(m.target); } });
      clearTimeout(t); t = setTimeout(function () { dirty.forEach(reset); dirty = []; fix(); }, 120); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-pressed'], attributeOldValue: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
