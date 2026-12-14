// Tutorial tab: how-to videos (YouTube links added as they go live) + the PDF manual. Data: /planner/tutorials.json
(function () {
  function yid(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(u || '') ? u : '') }
  function render(k) {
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
