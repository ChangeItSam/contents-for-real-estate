/* FAM2 — Life & Family Phase 2 (Sam, 11 Dec 2026): gift ideas, dream board, time together, trips, life balance, Money link.
   Plugs into family.js (window.FAM._ shares its helpers). Data stays in D.fam. Nothing is bought, booked or sent for the member. */
(function () {
  var _ = function () { return window.FAM && window.FAM._ };
  var E = function () { return window.FENG };
  var IMG = '/planner/img/goals/';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var nice = function (s) { if (!s) return ''; var d = new Date(s + 'T12:00:00'); return DW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
  var sheet = function (html) { _().css(); var o = document.createElement('div'); o.className = 'fmq'; o.innerHTML = '<div class="card">' + html + '</div>'; document.body.appendChild(o); return o };
  var chips = function (L, on, attr) { return L.map(function (z) { return '<button type="button" class="fmchip' + (on.indexOf(z[0]) >= 0 ? ' on' : '') + '" ' + attr + '="' + z[0] + '">' + esc(z[1]) + '</button>' }).join('') };
  var bindChips = function (o, attr, arr, single) { [].forEach.call(o.querySelectorAll('[' + attr + ']'), function (b) { b.onclick = function () { var v = b.getAttribute(attr), j = arr.indexOf(v); if (single) { arr.length = 0; arr.push(v); [].forEach.call(o.querySelectorAll('[' + attr + ']'), function (y) { y.classList.toggle('on', y === b) }); return } if (j >= 0) arr.splice(j, 1); else arr.push(v); b.classList.toggle('on', j < 0) } }) };
  var peopleChips = function (x, on) { return x.people.filter(function (p) { return p.rel !== 'pet' }).map(function (p) { return [p.id, p.name] }) };
  var go = function (k, x, t) { x.ui = t; k.save(); k.go('fam') };
  function css2() { if (document.getElementById('fmcss2')) return; var s = document.createElement('style'); s.id = 'fmcss2';
    s.textContent = '.fmvis{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.fmvc{border-radius:16px;overflow:hidden;border:1px solid rgba(243,220,151,.28);background:rgba(255,255,255,.03);text-align:left;cursor:pointer;color:inherit;padding:0;font:inherit}.fmvc img{width:100%;height:110px;object-fit:cover;display:block}.fmvc div{padding:10px}.fmvc b{display:block;font:800 15px Montserrat}.fmvc small{display:block;color:#9FB2CF;font-size:12px;margin-top:2px}' +
      '.fmidea{border:1px solid rgba(243,220,151,.25);border-radius:14px;padding:12px;margin:8px 0;background:rgba(255,255,255,.03)}.fmidea b{font:800 15px Montserrat}.fmidea .msg{font-style:italic;color:#F3DC97;font-size:13px;margin:6px 0}.fmwheel{display:block;margin:6px auto;width:min(320px,80vw);height:auto}.fmsel{display:grid;grid-template-columns:1fr 76px 160px;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)}.fmsel select{width:100%;margin:0}@media (max-width:480px){.fmsel{grid-template-columns:76px 1fr}.fmsel>span:first-child{grid-column:1/-1}}';
    document.head.appendChild(s) }

  // ============ GIFTS ============
  var BUD = [[0, 'Free'], [200, 'Up to AED 200'], [500, 'Up to AED 500'], [1500, 'Up to AED 1,500'], [5000, 'Up to AED 5,000']];
  function giftsV(D, k, x, td) {
    css2(); var P = x.people.filter(function (p) { return p.rel !== 'pet' || true }), g = x.gui = x.gui || {};
    if (!P.length) { var c0 = k.card('<div class="h2">🎁 Gift ideas</div><p class="sub">Add the people in your life first, with what they like. Then ideas here fit each person.</p><button class="btn full" id="fgp">👤 Add someone</button>'); c0.querySelector('#fgp').onclick = function () { _().person(D, k) }; return }
    var p = P.filter(function (y) { return y.id === g.pid })[0] || P[0], up = _().upcoming(x, td).filter(function (o) { return o.pid === p.id })[0], occ = up ? up.kind : '', bud = g.bud != null ? +g.bud : 500;
    var ideas = E().gifts(p, occ, bud, 8), buyBy = up ? E().addD(up.next, -7) : '';
    var c = k.card('<div class="h2">🎁 Gift ideas</div><p class="sub">Ideas from what you saved about each person. Prices are estimates; nothing is bought for you.</p>' +
      '<label class="lbl">For</label><div>' + P.map(function (y) { return '<button type="button" class="fmchip' + (y.id === p.id ? ' on' : '') + '" data-gpp="' + y.id + '">' + _().RI[y.rel] + ' ' + esc(y.name) + '</button>' }).join('') + '</div>' +
      '<label class="lbl">Budget</label><div>' + BUD.map(function (z) { return '<button type="button" class="fmchip' + (z[0] === bud ? ' on' : '') + '" data-gb="' + z[0] + '">' + z[1] + '</button>' }).join('') + '</div>' +
      (up ? '<p class="sub" style="margin-top:8px">🗓️ Next: ' + up.icon + ' ' + esc(_().label(up)) + ' on ' + nice(up.next) + (buyBy >= td ? ' · buy by <b>' + nice(buyBy) + '</b>' : ' · that\'s soon: think experiences or a gift you can get today') + '</p>' : '<p class="sub" style="margin-top:8px">No date saved for ' + esc(p.name) + '. Add their birthday in My circle.</p>') +
      (!(p.hob || p.glike || p.col || p.brand || (p.notes || []).length) ? '<p class="sub" style="font-size:12.5px">💡 Tell us what ' + esc(p.name) + ' likes (My circle › ' + esc(p.name) + ') and the ideas get much better.</p>' : '') +
      (ideas.length ? ideas.map(function (it, i) { var alts = ideas.filter(function (y, j) { return j !== i && y.cat === it.cat }).slice(0, 2); return '<div class="fmidea"><b>' + esc(it.t) + '</b><br><small class="sub">' + esc(it.why) + ' · ' + (it.hi ? 'about AED ' + f(it.lo) + (it.hi > it.lo ? '–' + f(it.hi) : '') : 'free') + ' · ' + esc(it.cat) + '</small>' +
        (i === 0 && up ? '<div class="msg">"' + esc(E().giftMsg(p, up.kind, up.n)) + '"</div>' : '') + (alts.length ? '<small class="sub">Or: ' + esc(alts.map(function (a) { return a.t }).join(' · ')) + '</small>' : '') +
        '<div class="fmacts"><button class="btn sm" data-gs="' + i + '">⭐ Save idea</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.google.com/search?q=' + encodeURIComponent(it.t.replace(/\(.*?\)/g, '') + ' ' + (p.brand || '') + ' ' + (x.a.city || 'Dubai')) + '">🔎 Look online</a></div></div>' }).join('') : '<p class="sub">No ideas in this budget. Try a higher budget or Free.</p>'));
    c.classList.add('full');
    [].forEach.call(c.querySelectorAll('[data-gpp]'), function (b) { b.onclick = function () { g.pid = b.getAttribute('data-gpp'); k.save(); k.go('fam') } });
    [].forEach.call(c.querySelectorAll('[data-gb]'), function (b) { b.onclick = function () { g.bud = +b.getAttribute('data-gb'); k.save(); k.go('fam') } });
    [].forEach.call(c.querySelectorAll('[data-gs]'), function (b) { b.onclick = function () { var it = ideas[+b.getAttribute('data-gs')]; p.gifts = p.gifts || []; if (!p.gifts.some(function (y) { return y.k === it.k && !y.got })) p.gifts.unshift({ t: it.t, k: it.k, at: td, occ: up ? up.id : '', by: buyBy, price: it.hi || it.lo, st: 'short' }); if (window.FX && FX.tick) FX.tick(); k.save(); k.go('fam') } });
    var all = []; x.people.forEach(function (y) { (y.gifts || []).forEach(function (gi, i) { all.push([y, gi, i]) }) });
    var open = all.filter(function (z) { return !z[1].got }), hist = all.filter(function (z) { return z[1].got }).sort(function (a, b) { return a[1].got < b[1].got ? 1 : -1 });
    var c2 = k.card('<div class="h2">⭐ My gift list</div>' + (open.length ? open.map(function (z) { var gi = z[1]; return '<div class="fmrow"><div class="tx"><b>' + esc(gi.t) + '</b><small>For ' + esc(z[0].name) + (gi.price ? ' · ~AED ' + f(gi.price) : '') + (gi.by ? ' · buy by ' + nice(gi.by) : '') + '</small></div><button class="btn sm" data-gbt="' + z[0].id + '|' + z[2] + '" style="flex:none">✅ Bought</button><button class="btn ghost sm" data-gdl="' + z[0].id + '|' + z[2] + '" style="flex:none" aria-label="Remove">✕</button></div>' }).join('') : '<p class="sub">Save ideas with ⭐ and they appear here, with a buy-by date reminder.</p>') +
      (hist.length ? '<div class="lbl" style="margin-top:10px">🎁 Gift history (so you don\'t repeat)</div>' + hist.slice(0, 12).map(function (z) { var gi = z[1]; return '<div class="fmrow"><div class="tx"><b style="font-weight:600">' + esc(gi.t) + '</b><small>' + esc(z[0].name) + ' · ' + nice(gi.got) + (gi.dl ? ' · delivered' : '') + '</small></div>' + (gi.dl ? '' : '<button class="btn ghost sm" data-gdv="' + z[0].id + '|' + z[2] + '" style="flex:none">📦 Delivered</button>') + '</div>' }).join('') : '') +
      '<label class="row" style="gap:6px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" id="fsur"' + (x.surprise ? ' checked' : '') + '> 🤫 Surprise mode: hide gift names on the Overview and in reminders</label>');
    var P2 = function (s) { var a = s.split('|'), y = x.people.filter(function (q) { return q.id === a[0] })[0]; return [y, y && y.gifts[+a[1]]] };
    [].forEach.call(c2.querySelectorAll('[data-gbt]'), function (b) { b.onclick = function () { var z = P2(b.getAttribute('data-gbt')); if (z[1]) { z[1].got = td; z[1].st = 'bought' } _().sync(D, k); k.save(); k.go('fam') } });
    [].forEach.call(c2.querySelectorAll('[data-gdv]'), function (b) { b.onclick = function () { var z = P2(b.getAttribute('data-gdv')); if (z[1]) z[1].dl = td; k.save(); k.go('fam') } });
    [].forEach.call(c2.querySelectorAll('[data-gdl]'), function (b) { b.onclick = function () { var a = b.getAttribute('data-gdl').split('|'), y = x.people.filter(function (q) { return q.id === a[0] })[0]; y.gifts.splice(+a[1], 1); _().sync(D, k); k.save(); k.go('fam') } });
    c2.querySelector('#fsur').onchange = function () { x.surprise = this.checked ? 1 : 0; _().sync(D, k); k.save() };
  }

  // ============ DREAM BOARD ============
  var VC = [['home', '🏡 Dream home', 'prop_0'], ['car', '🚗 Dream car', 'life_1'], ['travel', '✈️ Dream holiday', 'life_2'], ['routine', '☀️ Ideal daily routine', 'life_0'], ['family', '👪 Future family life', 'family_2'], ['well', '💪 Wellness and looks', 'health_2'], ['edu', '🎓 Education', 'learn_1'], ['retire', '🏖️ Retirement', 'life_3'], ['hobby', '🎨 Hobbies', 'life_4'], ['adv', '🧗 Adventure', 'life_2'], ['give', '🤲 Giving back', 'give_1'], ['other', '✨ Something else', 'cat_life']];
  var LV = [['ess', 'Essential'], ['imp', 'Important'], ['nice', 'Nice to have'], ['life', 'Lifetime dream']];
  function visV(D, k, x, td) {
    css2(); var V = x.vis = x.vis || [], A = x.a, ASPMAP = { home: 'home', car: 'car', travel: 'travel', edu: 'edu', retire: 'retire', hobby: 'hobby', adv: 'adv', comm: 'give' };
    var miss = (A.asp || []).map(function (a) { return ASPMAP[a] }).filter(function (c) { return c && !V.some(function (v) { return v.cat === c }) });
    var c = k.card('<div class="h2">🌟 My dream board</div><p class="sub">The life you are working towards. Give each dream a date and a budget, then turn it into a goal when you are ready.</p>' +
      (miss.length ? '<div class="lbl">From your answers · tap to add</div><div>' + miss.map(function (m) { var v = VC.filter(function (z) { return z[0] === m })[0]; return '<button class="fmchip" data-vq="' + m + '">+ ' + esc(v[1]) + '</button>' }).join('') + '</div>' : '') +
      LV.map(function (l) { var L = V.filter(function (v) { return v.lv === l[0] }); return L.length ? '<div class="lbl" style="margin-top:12px">' + l[1] + '</div><div class="fmvis">' + L.map(function (v) { var ci = VC.filter(function (z) { return z[0] === v.cat })[0] || VC[11], pr = +v.cost > 0 ? Math.min(100, Math.round((+v.saved || 0) / v.cost * 100)) : 0; return '<button class="fmvc" data-ve="' + v.id + '"><img alt="" loading="lazy" src="' + IMG + ci[2] + '.jpg"><div><b>' + esc(v.title) + '</b><small>' + (v.by ? '🗓️ ' + nice(v.by) : 'No date yet') + (+v.cost > 0 ? ' · AED ' + f(v.cost) : '') + '</small>' + (+v.cost > 0 ? '<div class="fmbar" style="margin:6px 0 0"><i style="width:' + pr + '%"></i></div><small>' + pr + '% saved' + (v.by && pr < 100 ? ' · AED ' + f(E().perMonth(v.cost, v.saved, td, v.by)) + '/month' : '') + '</small>' : '') + (v.gid ? '<small>🎯 Is a goal</small>' : '') + '</div></button>' }).join('') + '</div>' : '' }).join('') +
      (V.length ? '' : '<p class="sub">Your board is empty.</p>') + '<button class="btn full" id="fvadd" style="margin-top:10px">➕ Add a dream</button>');
    c.classList.add('full');
    c.querySelector('#fvadd').onclick = function () { visSheet(D, k, x) };
    [].forEach.call(c.querySelectorAll('[data-vq]'), function (b) { b.onclick = function () { var m = b.getAttribute('data-vq'); visSheet(D, k, x, { id: uid(), cat: m, title: VC.filter(function (z) { return z[0] === m })[0][1].replace(/^\S+\s/, ''), lv: 'imp' }, 1) } });
    [].forEach.call(c.querySelectorAll('[data-ve]'), function (b) { b.onclick = function () { visSheet(D, k, x, V.filter(function (v) { return v.id === b.getAttribute('data-ve') })[0]) } });
  }
  function visSheet(D, k, x, v, fresh) {
    var nw = !v || fresh; v = v || { id: uid(), cat: 'other', lv: 'imp' }; var cat = [v.cat], lv = [v.lv];
    var o = sheet('<div class="h2">' + (nw ? '🌟 Add a dream' : '🌟 ' + esc(v.title)) + '</div><label class="lbl">Kind</label><div>' + chips(VC.map(function (z) { return [z[0], z[1]] }), cat, 'data-vc') + '</div>' +
      '<label class="lbl">My dream</label><input class="in" id="fvt" value="' + esc(v.title || '') + '" placeholder="e.g. A 3-bedroom villa with a garden"><label class="lbl">Why it matters / what it looks like</label><textarea class="in" id="fvd" rows="2">' + esc(v.desc || '') + '</textarea>' +
      '<div class="grid2"><div><label class="lbl">Target date</label><input class="in" id="fvb" type="date" value="' + esc(v.by || '') + '"></div><div><label class="lbl">Budget (AED)</label><input class="in" id="fvc" type="number" inputmode="numeric" value="' + (+v.cost || '') + '"></div></div>' +
      '<label class="lbl">Saved so far (AED)</label><input class="in" id="fvs" type="number" inputmode="numeric" value="' + (+v.saved || '') + '"><label class="lbl">How important</label><div>' + chips(LV, lv, 'data-vl') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap">' + (nw ? '<button class="btn ghost" id="fvx" style="flex:1">Cancel</button>' : '<button class="btn ghost" id="fvr" style="flex:1">🗑 Remove</button>') + (v.gid ? '' : '<button class="btn ghost" id="fvg" style="flex:1">🎯 Make it a goal</button>') + '<button class="btn" id="fvo" style="flex:1">Save</button></div>');
    bindChips(o, 'data-vc', cat, 1); bindChips(o, 'data-vl', lv, 1);
    var V = function (id) { return o.querySelector(id).value.trim() };
    var put = function () { var t = V('#fvt'); if (!t) { o.querySelector('#fvt').style.borderColor = '#ff5d7a'; return false } v.title = t.slice(0, 100); v.desc = V('#fvd').slice(0, 400); v.by = V('#fvb'); v.cost = Math.max(0, +V('#fvc') || 0); v.saved = Math.max(0, +V('#fvs') || 0); v.cat = cat[0]; v.lv = lv[0]; x.vis = x.vis || []; if (!x.vis.some(function (y) { return y.id === v.id })) x.vis.push(v); return true };
    var cx = o.querySelector('#fvx'); if (cx) cx.onclick = function () { o.remove() };
    var rr = o.querySelector('#fvr'); if (rr) rr.onclick = function () { x.vis = x.vis.filter(function (y) { return y.id !== v.id }); o.remove(); k.save(); k.go('fam') };
    o.querySelector('#fvo').onclick = function () { if (put()) { o.remove(); k.save(); k.go('fam') } };
    var gg = o.querySelector('#fvg'); if (gg) gg.onclick = function () { if (!put()) return; var by = v.by || E().addD(ld(), 365), id = 'vb' + v.id; v.gid = id;
      x.goals.push({ id: id, title: v.title, why: 'From your dream board' + (v.desc ? ': ' + v.desc.slice(0, 80) : '.'), cat: 'life', people: [], pri: v.lv === 'ess' ? 'high' : 'med', by: by, cost: v.cost, saved: v.saved, month: v.cost ? E().perMonth(v.cost, v.saved, ld(), by) : 0, hpw: 0, res: v.cost ? ['AED ' + f(v.cost)] : [], ms: ['Decide the exact choice and price', '25% saved', '50% saved', '75% saved', 'Done'], acts: v.cost ? [['m', 'Put money aside for: ' + v.title]] : [], crit: 'Done by ' + by, measure: 'Amount saved', deps: v.cost ? ['Money section'] : [], review: 'Every 3 months', st: 'sug', at: ld() });
      o.remove(); x.ui = 'goals'; k.save(); k.go('fam') };
  }

  // ============ TIME TOGETHER ============
  var FQ = [['w', 'Every week'], ['2w', 'Every 2 weeks'], ['m', 'Every month'], ['q', 'Every 3 months']];
  function timeV(D, k, x, td) {
    css2(); var L = x.acts = x.acts || [], yr = td.slice(0, 4);
    var c = k.card('<div class="h2">🕒 Time together</div><p class="sub">Plan regular time with the people who matter. We remind you; we never score how much you care.</p>' +
      (L.length ? L.map(function (a) { var t = E().ACT[a.type] || ['Time together'], due = E().actDue(a, td), n = (a.log || []).filter(function (d) { return d.slice(0, 4) === yr }).length, who = (a.who || []).map(function (id) { var p = x.people.filter(function (y) { return y.id === id })[0]; return p ? p.name : '' }).filter(Boolean).join(', ');
        var ideas = (E().ACT[a.type] || [0, 0, []])[2].filter(function (z) { return z[1] <= (a.lvl == null ? 3 : a.lvl) }); var idea = ideas.length ? ideas[(a.log || []).length % ideas.length][0] : '';
        return '<div class="fmg"><h4>' + esc(a.title || t[0]) + (who ? ' · ' + esc(who) : '') + '</h4><span class="fmtag">' + esc((FQ.filter(function (z) { return z[0] === a.freq })[0] || FQ[0])[1]) + '</span><span class="fmtag">' + (due <= td ? '📅 Due now' : '📅 Next ' + nice(due)) + '</span><span class="fmtag">✅ ' + n + ' this year</span>' + (idea ? '<p class="why" style="margin-top:6px">💡 Idea: ' + esc(idea) + '</p>' : '') + '<div class="fmacts"><button class="btn sm" data-ad="' + a.id + '">✅ Done today</button><button class="btn ghost sm" data-ae="' + a.id + '">✏️ Edit</button></div></div>' }).join('') : '<p class="sub">Nothing planned yet. Start with one: a date night, a family dinner or a call home.</p>') +
      '<button class="btn full" id="faadd" style="margin-top:8px">➕ Plan time together</button>');
    c.classList.add('full');
    c.querySelector('#faadd').onclick = function () { actSheet(D, k, x) };
    [].forEach.call(c.querySelectorAll('[data-ad]'), function (b) { b.onclick = function () { var a = L.filter(function (y) { return y.id === b.getAttribute('data-ad') })[0]; a.log = a.log || []; if (a.log.slice(-1)[0] !== td) a.log.push(td); a.log = a.log.slice(-200); if (window.FX && FX.win) FX.win('Lovely 💛', (a.title || 'Time together') + ' done'); _().sync(D, k); k.save(); k.go('fam') } });
    [].forEach.call(c.querySelectorAll('[data-ae]'), function (b) { b.onclick = function () { actSheet(D, k, x, L.filter(function (y) { return y.id === b.getAttribute('data-ae') })[0]) } });
  }
  function actSheet(D, k, x, a) {
    var nw = !a; a = a || { id: uid(), type: 'date', freq: 'm', who: [], lvl: 1, log: [] }; var ty = [a.type], fq = [a.freq], who = (a.who || []).slice(), lv = [String(a.lvl == null ? 1 : a.lvl)];
    var o = sheet('<div class="h2">' + (nw ? '➕ Plan time together' : '✏️ ' + esc(a.title || '')) + '</div><label class="lbl">What</label><div>' + chips(Object.keys(E().ACT).map(function (key) { return [key, E().ACT[key][0]] }), ty, 'data-at') + '</div>' +
      '<label class="lbl">Name (optional)</label><input class="in" id="fat" value="' + esc(a.title || '') + '" placeholder="e.g. Friday family dinner"><label class="lbl">With</label><div>' + (x.people.length ? chips(peopleChips(x), who, 'data-aw') : '<small class="sub">Add people in My circle to choose them here.</small>') + '</div>' +
      '<label class="lbl">How often</label><div>' + chips(FQ, fq, 'data-af') + '</div><label class="lbl">Budget each time</label><div>' + chips([['0', 'Free'], ['1', 'Low'], ['2', 'Medium'], ['3', 'Special']], lv, 'data-al') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:12px">' + (nw ? '<button class="btn ghost" id="fax" style="flex:1">Cancel</button>' : '<button class="btn ghost" id="far" style="flex:1">🗑 Remove</button>') + '<button class="btn" id="fao" style="flex:2">Save</button></div>');
    bindChips(o, 'data-at', ty, 1); bindChips(o, 'data-aw', who); bindChips(o, 'data-af', fq, 1); bindChips(o, 'data-al', lv, 1);
    var cx = o.querySelector('#fax'); if (cx) cx.onclick = function () { o.remove() };
    var rr = o.querySelector('#far'); if (rr) rr.onclick = function () { x.acts = x.acts.filter(function (y) { return y.id !== a.id }); o.remove(); _().sync(D, k); k.save(); k.go('fam') };
    o.querySelector('#fao').onclick = function () { a.type = ty[0]; a.freq = fq[0]; a.who = who; a.lvl = +lv[0]; a.title = o.querySelector('#fat').value.trim().slice(0, 60) || E().ACT[a.type][0]; x.acts = x.acts || []; if (nw) x.acts.push(a); o.remove(); _().sync(D, k); k.save(); k.go('fam') };
  }

  // ============ TRIPS ============
  var TS = [['idea', '💭 Idea'], ['saving', '💰 Saving'], ['booked', '✅ Booked'], ['done', '🏁 Done']];
  function tripsV(D, k, x, td) {
    css2(); var L = x.trips = x.trips || [];
    var c = k.card('<div class="h2">✈️ Trips and experiences</div><p class="sub">Plan family trips: budget, saving per month, checklists and a countdown. Always check visa and travel rules on official government sites.</p>' +
      (L.length ? L.slice().sort(function (a, b) { return (a.from || '9') < (b.from || '9') ? -1 : 1 }).map(function (t) { var dd = t.from ? E().days(td, t.from) : null, pr = +t.cost > 0 ? Math.min(100, Math.round((+t.saved || 0) / t.cost * 100)) : 0, ck = tripCk(t), dn = ck.filter(function (z) { return (t.ck || {})[z] }).length;
        return '<div class="fmrow" data-te="' + t.id + '" style="cursor:pointer"><div class="fmdays">' + (dd == null ? '✈️' : dd < 0 ? '🏁' : dd) + '<small>' + (dd == null || dd < 0 ? '' : 'days') + '</small></div><div class="tx"><b>' + esc(t.dest) + '</b><small>' + (TS.filter(function (z) { return z[0] === t.st })[0] || TS[0])[1] + (t.from ? ' · ' + nice(t.from) : '') + (+t.cost > 0 ? ' · ' + pr + '% of AED ' + f(t.cost) + (t.from && pr < 100 && dd > 0 ? ' · AED ' + f(E().perMonth(t.cost, t.saved, td, t.from)) + '/month' : '') : '') + ' · ☑️ ' + dn + '/' + ck.length + '</small></div><span class="sub">›</span></div>' }).join('') : '<p class="sub">No trips yet.</p>') +
      '<button class="btn full" id="ftadd" style="margin-top:10px">➕ Plan a trip</button>');
    c.classList.add('full');
    c.querySelector('#ftadd').onclick = function () { tripSheet(D, k, x) };
    [].forEach.call(c.querySelectorAll('[data-te]'), function (r) { r.onclick = function () { tripSheet(D, k, x, L.filter(function (t) { return t.id === r.getAttribute('data-te') })[0]) } });
  }
  var tripCk = function (t) { return E().tripChecklist(t).concat(E().PACK.map(function (p) { return '🧳 ' + p })) };
  function tripSheet(D, k, x, t) {
    var nw = !t; t = t || { id: uid(), st: 'idea', abroad: 'yes', who: [], ck: {} }; var who = (t.who || []).slice(), st = [t.st], ab = [t.abroad || 'yes'], td = ld();
    var pass = (t.who || []).map(function (id) { return x.people.filter(function (p) { return p.id === id })[0] }).filter(function (p) { return p && p.pass && t.to && p.pass < E().addD(t.to, 183) });
    var o = sheet('<div class="row" style="justify-content:space-between;align-items:center"><div class="h2" style="margin:0">' + (nw ? '✈️ Plan a trip' : '✈️ ' + esc(t.dest)) + '</div><button class="btn ghost sm" id="ftc" style="flex:none">Close</button></div>' +
      '<label class="lbl">Where</label><input class="in" id="ftd" value="' + esc(t.dest || '') + '" placeholder="e.g. Japan, or Pokhara with Mum and Dad"><div>' + chips([['yes', '🌍 Abroad'], ['no', '🏠 In my country']], ab, 'data-tab') + '</div>' +
      '<div class="grid2"><div><label class="lbl">From</label><input class="in" id="ftf" type="date" value="' + esc(t.from || '') + '"></div><div><label class="lbl">To</label><input class="in" id="ftt" type="date" value="' + esc(t.to || '') + '"></div></div>' +
      '<label class="lbl">Who is going</label><div>' + (x.people.length ? chips(peopleChips(x), who, 'data-tw') : '<small class="sub">Add people in My circle to choose them.</small>') + '</div>' +
      '<div class="grid2"><div><label class="lbl">Budget (AED)</label><input class="in" id="ftb" type="number" inputmode="numeric" value="' + (+t.cost || '') + '"></div><div><label class="lbl">Saved (AED)</label><input class="in" id="fts" type="number" inputmode="numeric" value="' + (+t.saved || '') + '"></div></div><p class="sub" id="ftm" style="font-size:12.5px"></p>' +
      '<div class="grid2"><div><label class="lbl">Stay</label><input class="in" id="ftst" value="' + esc(t.stay || '') + '" placeholder="e.g. family hotel, 2 rooms"></div><div><label class="lbl">Getting there</label><input class="in" id="fttr" value="' + esc(t.trans || '') + '" placeholder="e.g. direct flight"></div></div>' +
      '<label class="lbl">Status</label><div>' + chips(TS, st, 'data-tst') + '</div>' +
      (pass.length ? '<p class="sub" style="color:#ff7a90">⚠️ Passport for ' + esc(pass.map(function (p) { return p.name }).join(', ')) + ' expires less than 6 months after the trip. Renew it first.</p>' : '') +
      (nw ? '' : '<label class="lbl">Checklist</label>' + tripCk(t).map(function (z, i) { var on = (t.ck || {})[z]; return '<div class="fmrow"><button class="fmck' + (on ? ' on' : '') + '" data-tc="' + i + '">' + (on ? '✓' : '') + '</button><div class="tx"><b style="font-weight:600;font-size:13.5px">' + esc(z) + '</b></div></div>' }).join('') +
        '<label class="lbl">Plan / itinerary</label><textarea class="in" id="fti" rows="3" placeholder="Day 1: …">' + esc(t.plan || '') + '</textarea>' + (t.st === 'done' ? '<label class="lbl">💛 A memory from this trip</label><textarea class="in" id="ftme" rows="2" placeholder="The best moment was…">' + esc(t.mem || '') + '</textarea>' : '')) +
      '<div class="row" style="gap:6px;margin-top:12px">' + (nw ? '' : '<button class="btn ghost" id="ftr" style="flex:1">🗑 Remove</button>') + '<button class="btn" id="fto" style="flex:2">Save</button></div>');
    bindChips(o, 'data-tw', who); bindChips(o, 'data-tst', st, 1); bindChips(o, 'data-tab', ab, 1);
    var calc = function () { var c = +o.querySelector('#ftb').value || 0, s = +o.querySelector('#fts').value || 0, b = o.querySelector('#ftf').value; o.querySelector('#ftm').textContent = c > 0 && b && b > td ? '💡 Save about AED ' + f(E().perMonth(c, s, td, b)) + ' a month until the trip.' : '' };
    ['#ftb', '#fts', '#ftf'].forEach(function (s) { o.querySelector(s).oninput = calc }); calc();
    var V = function (id) { var e = o.querySelector(id); return e ? e.value.trim() : '' };
    var put = function () { var d = V('#ftd'); if (!d) { o.querySelector('#ftd').style.borderColor = '#ff5d7a'; return false } t.dest = d.slice(0, 80); t.abroad = ab[0]; t.from = V('#ftf'); t.to = V('#ftt'); if (t.to && t.from && t.to < t.from) t.to = t.from; t.who = who; t.cost = Math.max(0, +V('#ftb') || 0); t.saved = Math.max(0, +V('#fts') || 0); t.stay = V('#ftst').slice(0, 80); t.trans = V('#fttr').slice(0, 80); t.st = st[0]; if (o.querySelector('#fti')) t.plan = V('#fti').slice(0, 2000); if (o.querySelector('#ftme')) t.mem = V('#ftme').slice(0, 1000); x.trips = x.trips || []; if (!x.trips.some(function (y) { return y.id === t.id })) x.trips.push(t); return true };
    o.querySelector('#ftc').onclick = function () { o.remove() };
    [].forEach.call(o.querySelectorAll('[data-tc]'), function (b) { b.onclick = function () { var z = tripCk(t)[+b.getAttribute('data-tc')]; t.ck = t.ck || {}; t.ck[z] = !t.ck[z]; b.classList.toggle('on', !!t.ck[z]); b.textContent = t.ck[z] ? '✓' : ''; k.save() } });
    var rr = o.querySelector('#ftr'); if (rr) rr.onclick = function () { if (!confirm('Remove this trip?')) return; x.trips = x.trips.filter(function (y) { return y.id !== t.id }); o.remove(); _().sync(D, k); k.save(); k.go('fam') };
    o.querySelector('#fto').onclick = function () { if (!put()) return; o.remove(); _().sync(D, k); k.save(); k.go('fam') };
  }

  // ============ LIFE BALANCE ============
  function wheel(sc) {
    var A = E().AREAS, n = A.length, cx = 160, cy = 160, R = 120, pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + R * v / 10 * Math.cos(a), cy + R * v / 10 * Math.sin(a)] };
    var g = '<svg class="fmwheel" viewBox="0 0 320 320" role="img" aria-label="Life balance wheel">' + [2, 4, 6, 8, 10].map(function (v) { return '<circle cx="160" cy="160" r="' + (R * v / 10) + '" fill="none" stroke="rgba(243,220,151,.18)"/>' }).join('');
    A.forEach(function (a, i) { var e = pt(i, 10), l = pt(i, 12.2); g += '<line x1="160" y1="160" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="rgba(243,220,151,.18)"/><text x="' + l[0].toFixed(1) + '" y="' + l[1].toFixed(1) + '" font-size="15" text-anchor="middle" dominant-baseline="middle">' + a[1].split(' ')[0] + '</text>' });
    var pts = A.map(function (a, i) { return pt(i, +(sc || {})[a[0]] || 0).map(function (v) { return v.toFixed(1) }).join(',') }).join(' ');
    return g + '<polygon points="' + pts + '" fill="rgba(255,210,63,.28)" stroke="#ffd23f" stroke-width="2"/></svg>';
  }
  function balV(D, k, x, td) {
    css2(); var B = x.bal = x.bal || { sc: {}, wt: {}, hist: [] }, r = E().balance(B.sc, B.wt), prev = B.hist.length > 1 ? B.hist[B.hist.length - 2] : null;
    var LINK = { health: ['💪 Open Health', 'health'], wealth: ['💰 Open Money', 'money'], family: ['🕒 Plan time together', 'f:time'], rel: ['🕒 Plan a date night', 'f:time'], me: ['🕒 Plan time for me', 'f:time'], fun: ['✈️ Plan a trip', 'f:trips'], grow: ['🌟 Add a dream', 'f:vis'], career: ['🎯 Open Goals', 'plan'], comm: ['🌟 Add a giving goal', 'f:vis'], life: ['🎯 Family goals', 'f:goals'] };
    var c = k.card('<div class="h2">🧭 Life balance</div><p class="sub">How satisfied are you with each part of your life (1-10), and how important is it to you? A personal reflection tool, not a psychological test or a score of you as a person. It is never compared with anyone else.</p>' + wheel(B.sc) +
      (r.avg ? '<p style="text-align:center;margin:0"><b style="font-size:20px">' + r.avg + '</b> / 10 overall (weighted by what matters to you)' + (prev ? ' · last time ' + E().balance(prev.sc, B.wt).avg : '') + '</p>' : '') +
      (r.focus.length ? '<div class="lbl" style="margin-top:10px">🎯 A small step could help most here</div>' + r.focus.map(function (a) { var L = LINK[a[0]]; return '<div class="fmrow"><div class="tx"><b>' + esc(a[1]) + '</b><small>Satisfaction ' + (B.sc[a[0]] || '–') + '/10</small></div>' + (L ? '<button class="btn ghost sm" data-bl="' + L[1] + '" style="flex:none">' + L[0] + '</button>' : '') + '</div>' }).join('') : '') +
      '<div class="lbl" style="margin-top:12px">My check-in · satisfaction and importance</div>' + E().AREAS.map(function (a) { return '<div class="fmsel"><span style="font-weight:700;font-size:14px">' + a[1] + '</span><select class="sel" data-bs="' + a[0] + '" aria-label="' + esc(a[1]) + ' satisfaction"><option value="">–</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option' + (+B.sc[a[0]] === n ? ' selected' : '') + '>' + n + '</option>' }).join('') + '</select><select class="sel" data-bw="' + a[0] + '" aria-label="' + esc(a[1]) + ' importance">' + [[1, 'Less important'], [2, 'Important'], [3, 'Very important']].map(function (z) { return '<option value="' + z[0] + '"' + ((+B.wt[a[0]] || 2) === z[0] ? ' selected' : '') + '>' + z[1] + '</option>' }).join('') + '</select></div>' }).join('') +
      '<button class="btn full" id="fbsave" style="margin-top:10px">💾 Save this check-in</button>' + (B.hist.length ? '<p class="sub" style="font-size:12px;margin-top:6px">Check-ins: ' + B.hist.slice(-6).map(function (h) { return nice(h.d) + ' (' + E().balance(h.sc, B.wt).avg + ')' }).join(' · ') + '</p>' : ''));
    c.classList.add('full');
    [].forEach.call(c.querySelectorAll('[data-bs]'), function (s) { s.onchange = function () { B.sc[s.getAttribute('data-bs')] = +s.value || undefined; k.save() } });
    [].forEach.call(c.querySelectorAll('[data-bw]'), function (s) { s.onchange = function () { B.wt[s.getAttribute('data-bw')] = +s.value; k.save() } });
    c.querySelector('#fbsave').onclick = function () { var h = { d: td, sc: JSON.parse(JSON.stringify(B.sc)) }; if (B.hist.length && B.hist[B.hist.length - 1].d === td) B.hist[B.hist.length - 1] = h; else B.hist.push(h); B.hist = B.hist.slice(-60); k.save(); if (window.FX && FX.tick) FX.tick(); k.go('fam') };
    [].forEach.call(c.querySelectorAll('[data-bl]'), function (b) { b.onclick = function () { var t = b.getAttribute('data-bl'); if (t.indexOf('f:') === 0) go(k, x, t.slice(2)); else k.go(t) } });
  }

  // ============ MONEY LINK (permission) ============
  function moneyCard(D, k, x) {
    var fc = x.useMoney ? E().freeCash(D.money) : null;
    var c = k.card('<div class="h2">💰 Link with Money</div><p class="sub">Let Family read your monthly income and expenses from the Money section to check which family goals you can afford. Family never changes your Money data.</p>' +
      '<label class="row" style="gap:6px;align-items:center;font-weight:700"><input type="checkbox" id="fmny"' + (x.useMoney ? ' checked' : '') + '> Yes, use my Money numbers</label>' +
      (x.useMoney ? (fc ? '<p class="sub" style="margin-top:8px">Money says: income AED ' + f(fc.inc) + ', expenses AED ' + f(fc.exp) + ' → <b>AED ' + f(fc.free) + ' free a month</b>.' + (+x.a.bud ? ' Your family budget is AED ' + f(x.a.bud) + (x.a.bud > fc.free ? ' ⚠️ more than what is free.' : ' ✅ fits.') : '') + '</p>' + (!+x.a.bud && fc.free > 0 ? '<button class="btn ghost full" id="fmuse">Use AED ' + f(Math.round(fc.free * 0.3 / 50) * 50) + ' (30% of free money) as my family budget</button>' : '') : '<p class="sub" style="margin-top:8px">No income and expenses in Money yet. Add them in 💰 Money first.</p>') : ''));
    c.querySelector('#fmny').onchange = function () { x.useMoney = this.checked ? 1 : 0; x.moneyAt = ld(); k.save(); k.go('fam') };
    var u = c.querySelector('#fmuse'); if (u) u.onclick = function () { x.a.bud = Math.round(fc.free * 0.3 / 50) * 50; k.save(); k.go('fam') };
  }

  // ============ reminders for activities, trips and gifts (called from family.js sync) ============
  function sync(D, x, td, mail) {
    var add = function (id, date, time, title, note) { if (!date || date < td) return; D.cal.push({ id: 'fm_' + id, date: date, time: time, title: title, done: false, remind: 1, fam: 1 }); if (date <= E().addD(td, 60)) mail.push({ id: id, day: date, title: title.slice(0, 140), note: note || 'Open Family in your Planner.' }) };
    (x.acts || []).forEach(function (a) { var due = E().actDue(a, td); add('a_' + a.id, due < td ? td : due, '18:00', '🕒 ' + (a.title || 'Time together'), 'A small reminder for time together. No pressure 💛') });
    (x.trips || []).forEach(function (t) { if (!t.from || t.st === 'done') return; [[30, '✈️ ' + t.dest + ' in 30 days: check passports, bookings and insurance'], [7, '🧳 ' + t.dest + ' in 7 days: start packing'], [1, '✈️ ' + t.dest + ' tomorrow: documents ready?'], [0, '🎉 Trip day: ' + t.dest]].forEach(function (z) { add('t_' + t.id + '_' + z[0], E().addD(t.from, -z[0]), '09:00', z[1]) }) });
    x.people.forEach(function (p) { if (p.pass) [[365, '12 months'], [270, '9 months'], [240, '8 months'], [183, '6 months'], [91, '3 months'], [30, '1 month'], [15, '15 days'], [7, '7 days']].forEach(function (z, zi) { var dd = E().addD(p.pass, -z[0]); if (dd < td && zi !== 3) return; add('pp_' + p.id + (zi === 3 ? '' : '_' + z[0]), dd < td ? td : dd, '09:00', '🛂 Passport expiry reminder: ' + p.name + '\'s passport expires in ' + z[1] + ' (' + nice(p.pass) + ')' + (z[0] >= 240 ? '. Renew it now' : ': renew before any trip'), 'Most countries need at least 6 months left on a passport to let you travel. Renewing when 1 year is left means a renewal never stops a trip.') });   // 12, 9, 8 and 6 months before (Sam, 2 Jan 2027)
      (p.gifts || []).forEach(function (g, i) { if (!g.got && g.by) add('g_' + p.id + '_' + i, g.by, '19:00', x.surprise ? '🎁 Gift to buy for ' + p.name : '🎁 Buy for ' + p.name + ': ' + g.t) }) });
  }
  function homeCard(D, k, x, td) {
    var trips = (x.trips || []).filter(function (t) { return t.from && t.from >= td && t.st !== 'done' }).sort(function (a, b) { return a.from < b.from ? -1 : 1 }), acts = (x.acts || []).map(function (a) { return [a, E().actDue(a, td)] }).sort(function (a, b) { return a[1] < b[1] ? -1 : 1 }), gifts = 0;
    x.people.forEach(function (p) { (p.gifts || []).forEach(function (g) { if (!g.got) gifts++ }) });
    if (!trips.length && !acts.length && !gifts && !(x.vis || []).length) return;
    var c = k.card('<div class="h2">✨ Plans</div>' + (acts.length ? '<div class="fmrow" data-hl="time" style="cursor:pointer"><div class="tx"><b>🕒 ' + esc(acts[0][0].title) + '</b><small>' + (acts[0][1] <= td ? 'Due now' : 'Next ' + nice(acts[0][1])) + '</small></div><span class="sub">›</span></div>' : '') +
      (trips.length ? '<div class="fmrow" data-hl="trips" style="cursor:pointer"><div class="tx"><b>✈️ ' + esc(trips[0].dest) + ' in ' + E().days(td, trips[0].from) + ' days</b><small>' + (+trips[0].cost ? Math.min(100, Math.round((+trips[0].saved || 0) / trips[0].cost * 100)) + '% saved' : 'Add a budget') + '</small></div><span class="sub">›</span></div>' : '') +
      (gifts ? '<div class="fmrow" data-hl="gifts" style="cursor:pointer"><div class="tx"><b>🎁 ' + gifts + ' gift' + (gifts > 1 ? 's' : '') + ' on your list</b><small>' + (x.surprise ? 'Surprise mode on' : 'Tap to see what to buy and by when') + '</small></div><span class="sub">›</span></div>' : '') +
      ((x.vis || []).length ? '<div class="fmrow" data-hl="vis" style="cursor:pointer"><div class="tx"><b>🌟 ' + x.vis.length + ' dream' + (x.vis.length > 1 ? 's' : '') + ' on your board</b><small>' + x.vis.filter(function (v) { return v.gid }).length + ' turned into goals</small></div><span class="sub">›</span></div>' : ''));
    [].forEach.call(c.querySelectorAll('[data-hl]'), function (r) { r.onclick = function () { go(k, x, r.getAttribute('data-hl')) } });
  }

  window.FAM2 = { views: { gifts: giftsV, vis: visV, time: timeV, trips: tripsV, bal: balV }, moneyCard: moneyCard, sync: sync, homeCard: homeCard };
})();
