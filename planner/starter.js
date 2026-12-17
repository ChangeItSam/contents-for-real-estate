/* STARTER — starter goals by profession (Sam, 17 Dec 2026).
   Right after a member picks their profession, a short questionnaire asks a few questions, then sets an example
   1-year money goal with 5 parameters that fit the job. It then offers 3-, 5- and 10-year goals in the same ratio
   (x2, x4, x10, like a manager's 500k in 1 year and 1M in 3). Everything is an example they can change any time.
   Defaults: brokers AED 1,000,000 a year, managers AED 500,000 a year (1M in 3 years), everyone else AED 500,000 a year. */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  var fm = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var num = function (v) { return +String(v == null ? '' : v).replace(/[^\d.]/g, '') || 0 };
  var C = Math.ceil;
  function kind(role) { var r = String(role || '').toLowerCase();
    if (/real estate|broker|realtor|property|leasing/.test(r)) return 'broker';
    if (/sales|business development|account manager/.test(r) && !/manager|head/.test(r)) return 'sales';
    if (/manager|head of|director|ceo|founder|chief|supervisor|team lead/.test(r)) return 'manager';
    return 'other' }
  var K = {
    broker: { lab: 'Real estate agent / broker', amt: 1000000, type: 'pro', what: 'in commission',
      q: [['avg', 'About how much commission do you earn on one deal? (AED)', 25000], ['days', 'How many days a week do you work?', 6]],
      p: function (G, a) { var dy = C(G / Math.max(1000, a.avg)), dm = C(dy / 12), mw = C(dm * 8 / 4.33), cd = C(mw * 15 / Math.max(1, a.days));
        return [['🤝', 'Deals', dm, 'm', 'deals'], ['🗓️', 'Meetings / viewings', mw, 'w', 'meetings'], ['📞', 'Calls', cd, 'd', 'calls'], ['💬', 'WhatsApp, SMS & emails', cd * 4, 'd', 'messages'], ['🔁', 'Follow-ups', Math.max(3, C(cd / 4)), 'd', 'follow-ups']] } },
    sales: { lab: 'Sales', amt: 500000, type: 'pro', what: 'in commission and bonus',
      q: [['avg', 'About how much do you earn on one sale? (AED)', 5000], ['days', 'How many days a week do you work?', 5]],
      p: function (G, a) { var sy = C(G / Math.max(100, a.avg)), sm = C(sy / 12), mw = C(sm * 4 / 4.33), cd = C(mw * 10 / Math.max(1, a.days));
        return [['🤝', 'Sales closed', sm, 'm', 'sales'], ['🗓️', 'Meetings / demos', mw, 'w', 'meetings'], ['📞', 'Calls', cd, 'd', 'calls'], ['💬', 'WhatsApp, SMS & emails', cd * 3, 'd', 'messages'], ['🔁', 'Follow-ups', Math.max(3, C(cd / 4)), 'd', 'follow-ups']] } },
    manager: { lab: 'Manager / leader', amt: 500000, type: 'pro', what: 'in income, savings and investments',
      q: [['inc', 'Your monthly income now? (AED, optional)', ''], ['save', 'How much could you save or invest each month? (AED)', 10000]],
      p: function (G, a) { return [['💰', 'Saved & invested', Math.max(a.save || 0, C(G / 12 / 100) * 100), 'm', 'AED'], ['📈', 'Extra income (side business, bonus, rent)', Math.max(1000, C((G / 12 - (a.save || 0)) / 100) * 100), 'm', 'AED'], ['🎓', 'Learning & upskilling', 3, 'w', 'hours'], ['🤝', 'Networking: new contacts', 5, 'w', 'contacts'], ['👥', 'Team 1:1s & key meetings', 5, 'w', 'meetings']] } },
    other: { lab: 'My profession', amt: 500000, type: 'per', what: 'in income, savings and investments',
      q: [['inc', 'Your monthly income now? (AED, optional)', ''], ['save', 'How much could you save each month? (AED)', 2000]],
      p: function (G, a) { return [['💰', 'Saved & invested', Math.max(a.save || 0, C(G / 12 / 100) * 100), 'm', 'AED'], ['📈', 'Extra income earned', Math.max(500, C((G / 12 - (a.save || 0)) / 100) * 100), 'm', 'AED'], ['⏱️', 'Side-income work', 5, 'w', 'hours'], ['🎓', 'Learning a new skill', 3, 'w', 'hours'], ['🧾', 'Days I logged my spending', 7, 'w', 'days']] } }
  };
  var YRS = [[1, 1], [3, 2], [5, 4], [10, 10]];   // years, x the 1-year amount
  function by(y) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 12 * y); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) }
  function td() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) }
  function run(D, k, role, done) {
    var kd = kind(role || (D.prof && D.prof.role)), P = K[kd], A = {}, st = 0, G = P.amt, PR = null, o = document.createElement('div'); o.className = 'ob-wel'; o.id = 'starter';
    var fin = function () { o.remove(); if (done) done(); else k.go('plan') };
    var DIS = '<p class="sub" style="font-size:12px;margin:10px 0 0;padding:8px 10px;border-radius:10px;background:rgba(243,196,72,.1)">ℹ️ <b>Example goals only.</b> They are a starting point based on your answers, not advice or a promise. Change the money goal and the 5 parameters any time in Goals to match what you really plan to do.</p>';
    var draw = function () {
      var h = '<div style="text-align:left;max-height:calc(100dvh - 40px);overflow:auto;overscroll-behavior:contain"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">🎯 Your starter goals</h2><button type="button" class="btn ghost sm" data-sx style="flex:none">✕</button></div>' +
        '<p class="sub" style="margin:4px 0 10px">Step ' + (st + 1) + ' of 3</p>';
      if (st === 0) h += '<p>Let\'s set your first goal together. A few quick questions, then I\'ll suggest a goal with 5 daily, weekly and monthly numbers that fit your work.</p>' +
        '<label class="lbl">I work as</label><select class="in" id="skd">' + Object.keys(K).map(function (x) { return '<option value="' + x + '"' + (x === kd ? ' selected' : '') + '>' + esc(x === 'other' && role ? role : K[x].lab) + '</option>' }).join('') + '</select>' +
        P.q.map(function (q) { return '<label class="lbl">' + esc(q[1]) + '</label><input class="in" inputmode="numeric" data-sq="' + q[0] + '" value="' + (A[q[0]] != null ? A[q[0]] : q[2]) + '">' }).join('') +
        '<label class="lbl">Your money goal for the next 12 months (AED)</label><input class="in" inputmode="numeric" id="sg" value="' + fm(G) + '"><p class="sub" style="font-size:12px;margin:4px 0 0">We suggest AED ' + fm(P.amt) + ' a year for your profession. Make it yours.</p>' +
        DIS + '<button class="btn full" data-sn style="margin-top:12px">Next ›</button>';
      if (st === 1) { if (!PR) PR = P.p(G, A);
        h += '<p>Here is your 1-year goal and the 5 numbers that get you there. Change any number if it doesn\'t fit.</p><div class="li" style="flex-direction:column;align-items:stretch"><b style="font-size:16px">🏆 Earn AED ' + fm(G) + ' ' + esc(P.what) + ' in 12 months</b><small class="sub">By ' + by(1) + '</small></div>' +
          PR.map(function (r, i) { return '<div class="li" style="gap:8px"><span style="font-size:20px">' + r[0] + '</span><span class="tx" style="flex:1"><b>' + esc(r[1]) + '</b><br><small class="sub">' + (r[4] === 'AED' ? 'AED ' : '') + 'per ' + (r[3] === 'm' ? 'month' : r[3] === 'w' ? 'week' : 'day') + '</small></span><input class="in" inputmode="numeric" data-sp="' + i + '" value="' + fm(r[2]) + '" style="width:110px;text-align:right"></div>' }).join('') +
          DIS + '<div class="row" style="gap:6px;margin-top:12px"><button class="btn ghost" data-sb style="flex:1">‹ Back</button><button class="btn" data-sn style="flex:2">✅ Set this goal</button></div>' }
      if (st === 2) h += '<p>✅ Your 1-year goal is set. Want me to create your <b>3, 5 and 10-year goals</b> in the same ratio?</p>' +
        YRS.map(function (y) { return '<div class="li"><span class="tx"><b>' + y[0] + ' year' + (y[0] > 1 ? 's' : '') + '</b> · by ' + by(y[0]) + '</span><b style="color:#B8860B">AED ' + fm(G * y[1]) + '</b></div>' }).join('') +
        '<p class="sub" style="font-size:12.5px">Each one keeps the same 5 parameters, so your daily work feeds all of them. You can edit or delete any of them later.</p>' + DIS +
        '<div class="row" style="gap:6px;margin-top:12px"><button class="btn ghost" data-sx style="flex:1">Just the 1-year goal</button><button class="btn" data-sy style="flex:2">✅ Yes, create all 4</button></div>';
      h += '</div>'; o.innerHTML = h; bind() };
    var collect = function () { [].forEach.call(o.querySelectorAll('[data-sq]'), function (e) { A[e.getAttribute('data-sq')] = num(e.value) }); var g = o.querySelector('#sg'); if (g) G = num(g.value) || P.amt;
      [].forEach.call(o.querySelectorAll('[data-sp]'), function (e) { PR[+e.getAttribute('data-sp')][2] = num(e.value) }) };
    var mk = function (y, mult, main) { var t = (y === 1 ? 'Earn AED ' + fm(G) + ' ' + P.what + ' in 12 months' : 'Reach AED ' + fm(G * mult) + ' ' + (y >= 5 ? 'in wealth' : P.what) + ' in ' + y + ' years');
      var g = { typeSet: 1, type: y === 1 ? P.type : 'per', text: t, by: by(y), year: +by(y).slice(0, 4), amt: G * mult, unit: 'AED', at: td(), starter: kd, pm: { params: PR.map(function (r) { return { ic: r[0], n: r[1], of: r[2], per: r[3], u: r[4] } }), log: [] } };
      if (main) { D.goal = D.goal || {}; Object.keys(g).forEach(function (x) { D.goal[x] = g[x] }); return D.goal }
      g.id = 'g' + Date.now().toString(36) + y; (window.ONB && ONB.gclean ? ONB.gclean(D) : (D.goals = D.goals || [])).push(g); return g };
    var bind = function () {
      [].forEach.call(o.querySelectorAll('[data-sx]'), function (b) { b.onclick = function () { if (st === 2 || confirm('Close without setting your starter goal? You can set goals any time in Goals.')) fin() } });
      var sk = o.querySelector('#skd'); if (sk) sk.onchange = function () { collect(); kd = sk.value; P = K[kd]; A = {}; G = P.amt; PR = null; draw() };
      var nx = o.querySelector('[data-sn]'); if (nx) nx.onclick = function () { collect(); if (st === 0) { PR = null; st = 1; draw(); return }
        var main = !String(D.goal && D.goal.text || '').trim(), g1 = mk(1, 1, main); try { if (window.GPLAN && GPLAN.autoPlan) GPLAN.autoPlan(D, g1, null, 'steady', '09:00') } catch (e) {}
        D.starter = { kd: kd, at: td(), g: G }; k.save(); if (window.FX && FX.win) FX.win('Your goal is set 🎯', 'AED ' + fm(G) + ' in 12 months'); st = 2; draw() };
      var bk = o.querySelector('[data-sb]'); if (bk) bk.onclick = function () { collect(); st = 0; draw() };
      var yy = o.querySelector('[data-sy]'); if (yy) yy.onclick = function () { YRS.slice(1).forEach(function (y) { mk(y[0], y[1], false) }); D.starter.all = 1; k.save(); if (window.FX && FX.win) FX.win('4 goals set ✨', '1, 3, 5 and 10 years'); fin() };
    };
    draw(); document.body.appendChild(o);
  }
  window.STARTER = { run: run, kind: kind };
})();
