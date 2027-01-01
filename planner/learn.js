// Tutorial tab: how-to videos (YouTube links added as they go live) + the PDF manual. Data: /planner/tutorials.json
(function () {
  function yid(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(u || '') ? u : '') }
  function render(k) {
    // 🎆 Sam's New Year 2027 message to his buyers (Sam, 1 Jan 2027)
    var nyc = k.card('<div class="h2">🎆 A New Year message from Sam</div><p class="sub">Happy New Year 2027! A thank-you to every buyer, and my gift to you: this Planner, free for life.</p>' +
      '<video controls playsinline preload="none" poster="/planner/assets/video/newyear2027.jpg" src="/planner/assets/video/newyear2027.mp4" style="display:block;margin:8px auto 0;width:100%;max-width:360px;aspect-ratio:9/16;border-radius:14px;background:#000;border:1px solid #F3C448"></video>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px"><a class="btn ghost sm" href="https://www.instagram.com/reel/DhoCdMyT6RP/" target="_blank" rel="noopener">📸 Instagram</a><a class="btn ghost sm" href="https://www.youtube.com/shorts/SMqAzrlWayo" target="_blank" rel="noopener">▶️ YouTube</a></div>');
    nyc.id = 'lny'; var top = function () { var A = nyc.parentNode; if (A && A.firstChild !== nyc) A.insertBefore(nyc, A.firstChild) }; [200, 800, 1600, 3000].forEach(function (ms) { setTimeout(top, ms) }); try { var mo = new MutationObserver(top); setTimeout(function () { if (nyc.parentNode) mo.observe(nyc.parentNode, { childList: true }) }, 50); setTimeout(function () { mo.disconnect() }, 15000) } catch (e) {}   // first card in Tutorial, above "why" (Sam, 1 Jan 2027)
    var c = k.card('<div class="h2">🎓 How to use the Planner</div><p class="sub">Short videos, step by step. Start with the full walkthrough, then one short video a day.</p><div id="lrn" class="sub">Loading…</div>');
    var c2 = k.card('<div class="h2">📘 User manual (PDF)</div><p class="sub">Every section explained with a real estate broker example, a 10-minute quick start and a full step-by-step guide to setting goals.</p><a class="btn full" href="/planner/manual.pdf?v=20261211" target="_blank" rel="noopener">📥 Open the manual</a>');
    k.card('<div class="h2">🎯 Goal-setting guide (PDF)</div><p class="sub">Only about goals: write it SMART, measure it, fund it from the right accounts or build your ladder of levels, do it daily, then own it. Flow charts and screenshots, step by step.</p><a class="btn full" href="/planner/goals-guide.pdf?v=20261214" target="_blank" rel="noopener">📥 Open the goal-setting guide</a>');
    fetch('/planner/tutorials.json?v=' + Date.now()).then(function (r) { return r.json() }).then(function (j) {
      var adm = false; try { adm = !!(window.PLAPI && PLAPI.me().admin) } catch (e) {}
      var h = j.items.map(function (x, i) {
        var id = yid(x.yt);
        return '<div style="padding:12px 0;border-top:1px solid rgba(255,255,255,.1)"><b style="color:#fff">' + (i ? '▶ ' : '⭐ ') + k.esc(x.title) + '</b>' +
          (id ? '<div class="lv" data-y="' + id + '" style="margin-top:8px;position:relative;cursor:pointer;border-radius:14px;overflow:hidden;aspect-ratio:16/9;background:#000 url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg) center/cover"><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:46px">▶️</span></div>'
            : x.mp4 ? '<video controls playsinline preload="none" poster="' + k.esc(x.poster || '') + '" src="' + k.esc(x.mp4) + '" style="display:block;margin-top:8px;width:100%;max-width:' + (x.wide ? '720px' : '360px') + ';aspect-ratio:' + (x.wide ? '16/9' : '9/16') + ';border-radius:14px;background:#000"></video>'
            : '<div class="sub" style="margin-top:4px">🎬 Coming soon</div>') + (x.ig ? '<a class="btn ghost sm" href="' + k.esc(x.ig) + '" target="_blank" rel="noopener" style="margin-top:8px;display:inline-flex">📸 Watch on Instagram</a>' : '') + (adm && !id && !x.mp4 ? '<button class="btn sm" data-rec="' + x.id + '" style="margin-top:6px">🎬 Record this now</button>' : '') + '</div>';
      }).join('');
      var box = c.querySelector('#lrn'); box.className = ''; box.innerHTML = h;
      box.onclick = function (e) { var rb = e.target.closest('[data-rec]'); if (rb) { try { sessionStorage.setItem('rec_open', rb.getAttribute('data-rec')) } catch (er) {} window.PLGO && PLGO('studio'); return } var v = e.target.closest('[data-y]'); if (!v) return; v.outerHTML = '<iframe style="width:100%;aspect-ratio:16/9;border:0;border-radius:14px;margin-top:8px" src="https://www.youtube-nocookie.com/embed/' + v.getAttribute('data-y') + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>' };
    }).catch(function () { c.querySelector('#lrn').textContent = 'Could not load the videos. Check your connection.' });
  }
  window.LEARN = { render: render };
})();
