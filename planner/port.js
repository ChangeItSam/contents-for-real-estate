/* Wealth Path Planner: Portfolio tab. Net worth at a glance, assets and debts with expected returns,
   and free projections: milestone date, time to double, on track vs plan, debt-free date, FIRE date, property deposit date.
   PORT.render(D, k) draws into the planner's #app using the planner's helpers k = {card, save, go, esc, fmt, $}. */
(function () {
  var CAT = { prop: ['🏠', 'Real estate', 0], land: ['🏞️', 'Land plots', 0], bank: ['🏦', 'Bank & cash', 1], inv: ['📈', 'Investments', 0], shares: ['📊', 'Shares', 0], gold: ['🪙', 'Gold', 0], crypto: ['🪙', 'Crypto', 0], ret: ['🧓', 'Pension / gratuity', 0], watch: ['⌚', 'Watches', 0], car: ['🚗', 'Vehicle', 0], biz: ['💼', 'Business', 0], other: ['📦', 'Other', 0] };
  // ➕ your own asset types and account types (Sam, 1 Jan 2027): added once from the Type list, then always there
  // + Add an asset from anywhere (the Summary card too): go to I own, unfold the card, open the form and put the cursor in it (Sam, 1 Jan 2027)
  window.PLADDASSET = function (cat) { try { PLGOPORT('own') } catch (e) {} var n = 0, fin = false;
    var t = setInterval(function () { n++; var f = document.getElementById('pform'); if (!f) { if (n > 40) clearInterval(t); return }
      var hc = f.closest('.hcol'); if (hc && !hc.classList.contains('hopen')) { if (n % 3 === 1) { var mb = hc.querySelector('.hmore'); if (mb) mb.click() } if (n < 40) return }
      if (f.style.display === 'none') { var tg = document.getElementById('ptog'); if (tg && n % 3 === 1) tg.click(); if (n < 40) return }
      if (!f.offsetHeight && n < 40) return; clearInterval(t); if (fin) return; fin = true;
      var pc = document.getElementById('pac'); if (cat && pc) { pc.value = cat; pc.dispatchEvent(new Event('change')) }
      try { f.scrollIntoView({ block: 'start' }); scrollBy(0, -140) } catch (e) {} setTimeout(function () { var a = document.getElementById('pan'); if (a) try { a.focus({ preventScroll: true }) } catch (e) {} }, 300) }, 250) };
  var BT0 = ['Current account', 'Savings account', 'Fixed deposit', 'Cash in hand', 'Digital wallet', 'Exchange / broker account'];
  function extTypes(p) { (p.dtypes || []).forEach(function (t) { if (t && t.k) DC[t.k] = t.n });   // custom debt types (Sam, 2 Jan 2027)
    (p.ctypes || []).forEach(function (t) { if (!t || !t.k) return; CAT[t.k] = [t.i || '📦', t.n, 0]; if (DEF[t.k] == null) DEF[t.k] = 0; DYC[t.k] = 1 }) }
  function btList(p) { return BT0.concat((p.btypes || []).filter(function (x) { return BT0.indexOf(x) < 0 })) }
  var GK = ['Gold coin', 'Gold bar', 'Bracelet', 'Bangle', 'Necklace', 'Chain', 'Ring', 'Earrings', 'Pendant', 'Set', 'Other jewellery'], OPENG = {};
  var DYC = { inv: 1, shares: 1, biz: 1, other: 1, ret: 1, crypto: 1 };   // assets that can pay a yearly income (dividends, interest, profit share): it counts as passive income (Sam, 12 Dec 2026)
  var DEF = { shares: 8, land: 8, watch: 3, bank: 2, inv: 7, prop: 6, gold: 5, crypto: 10, ret: 5, car: -12, biz: 8, other: 0 };
  // add-asset form wording per type: [title label, title example, bought-for label (null = hide), value label, growth label, tip]
  var FORM = { prop: ['Title (project or building name)', 'e.g. Binghatti Amberhall', 'Bought for / OP (AED)', 'Current value (AED)', 'Expected yearly growth %', ''],
    bank: ['Account (bank or wallet)', 'e.g. Emirates NBD savings', null, 'Balance today (AED)', 'Interest rate % a year', 'Add each account separately: current, savings, fixed deposit, cash at home.'],
    inv: ['Name (stock, fund or portfolio)', 'e.g. S&P 500 ETF', 'Amount invested (AED)', 'Value today (AED)', 'Expected yearly return %', 'Use the value in your broker app today.'],
    shares: ['Company', 'e.g. RailBus, Skypod', 'Total you paid (AED, automatic)', 'Worth today (AED, automatic)', 'Expected yearly growth %', 'Type how many shares you own and the price per share: the AED value is worked out for you. When the company announces a new price, tap ✏️ to update it.'],
    gold: ['What you hold', 'e.g. Gold bars, wedding jewellery', 'Total price you paid (AED)', 'Worth today (AED, automatic)', 'Expected yearly growth %', 'Type the grams and what you paid: today’s value is worked out from today’s gold price.'],
    crypto: ['Coin (type the name or symbol)', 'e.g. XRP, BTC, ETH', 'Total you paid (AED, optional)', 'Worth today (AED, automatic)', 'Expected yearly growth %', 'Type the coin and how many you own: today’s price in AED comes up by itself.'],
    ret: ['Scheme or employer', 'e.g. End-of-service gratuity', null, 'Balance today (AED)', 'Yearly growth %', 'Gratuity, pension or provident fund you have built up so far.'],
    land: ['Plot (place and name)', 'e.g. Pokhara, Lekhnath ward 5', 'Total price you paid', 'Worth now (your estimate, optional)', 'Yearly appreciation % (your estimate)', 'The value grows by your yearly % on its own. Every 6–12 months, tap ✏️ to put the real value and fine-tune the %.'],
    watch: ['Watch (brand, model and reference)', 'e.g. Rolex Submariner Date 126610LN', 'Bought for (AED)', 'Worth today (AED)', 'Expected yearly growth %', 'Type the model and reference, then paste a few prices from the market links below.'],
    car: ['Vehicle', 'e.g. Toyota Land Cruiser 2023', 'Bought for (AED)', 'Worth today (AED)', 'Yearly change % (cars lose value)', 'Check a resale site for today’s price.'],
    biz: ['Business name', 'e.g. My trading company', 'Amount invested (AED)', 'Your share is worth (AED)', 'Expected yearly growth %', ''],
    other: ['Name', 'e.g. Watch collection', 'Bought for (AED)', 'Worth today (AED)', 'Expected yearly growth %', ''] };
  var WREF = ['Rolex Submariner Date 126610LN', 'Rolex Submariner Date 126610LV', 'Rolex Submariner 124060', 'Rolex Daytona 126500LN', 'Rolex Daytona 116500LN', 'Rolex GMT-Master II Pepsi 126710BLRO', 'Rolex GMT-Master II Batman 126710BLNR', 'Rolex GMT-Master II Sprite 126720VTNR', 'Rolex GMT-Master II Root Beer 126711CHNR', 'Rolex GMT-Master II Zombie 126713GRNR', 'Rolex Datejust 41 126334', 'Rolex Datejust 41 126300', 'Rolex Datejust 36 126234', 'Rolex Datejust 36 126200', 'Rolex Datejust 41 126331', 'Rolex Oyster Perpetual 41 124300', 'Rolex Oyster Perpetual 36 126000', 'Rolex Explorer 124270', 'Rolex Explorer II 226570', 'Rolex Sea-Dweller 126600', 'Rolex Deepsea 136660', 'Rolex Yacht-Master 40 126622', 'Rolex Sky-Dweller 336934', 'Rolex Day-Date 40 228238', 'Rolex Day-Date 36 128238', 'Rolex Air-King 126900', 'Rolex Milgauss 116400GV', 'Rolex Submariner Date 116610LN', 'Rolex GMT-Master II 116710LN', 'Patek Philippe Nautilus 5711/1A', 'Patek Philippe Aquanaut 5167A', 'Audemars Piguet Royal Oak 15500ST', 'Audemars Piguet Royal Oak 15510ST', 'Omega Speedmaster Moonwatch 310.30.42.50.01.001', 'Omega Seamaster 300M 210.30.42.20.01.001', 'Cartier Santos Medium WSSA0029', 'Tudor Black Bay 58 M79030N-0001'];
  // watches: median of the market prices the owner saw, less the usual gap between dealer asking and what a watch actually sells for,
  // then box & papers and condition. Market prices are typed by the owner: no free licensed source publishes them for automatic use.
  var WADJ = { pwb: { full: [0, 'Full set'], pap: [-0.05, 'Papers but no box'], none: [-0.12, 'No box or papers'] }, pwc: { exc: [0, 'Excellent'], new: [0.03, 'Unworn / like new'], worn: [-0.08, 'Worn, visible marks'] } };
  var DC = { card: 'Credit card', loan: 'Personal loan', car: 'Car loan', mort: 'Mortgage', other: 'Other' };
  var CSS = '.fn-as{border:1px solid rgba(243,220,151,.2);border-radius:12px;padding:8px;margin-top:6px}.fn-as b{display:flex;justify-content:space-between;gap:6px;font:800 13px Montserrat,system-ui,sans-serif;color:#fff}.fn-as b span{color:#ffd23f;white-space:nowrap}.fn-as div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:6px}.fn-as label{display:flex;flex-direction:column;justify-content:space-between;color:#9FB2CF;font:700 10px/1.2 Montserrat,system-ui,sans-serif}.fn-as input{display:block;width:100%;box-sizing:border-box;margin-top:2px;background:#0b1222;border:1px solid rgba(243,220,151,.3);border-radius:8px;color:#fff;padding:5px;font:700 13px Montserrat,system-ui,sans-serif}.fn-f{position:relative;margin:8px auto 0;display:flex;flex-direction:column;align-items:center;gap:3px}.fn-l{box-sizing:border-box;text-align:center;padding-top:9px;padding-bottom:9px;background:linear-gradient(180deg,rgba(255,210,63,.16),rgba(30,91,216,.18));color:#fff;position:relative;z-index:1}.fn-l small{display:block;color:#F3DC97;font:800 11px Montserrat,system-ui,sans-serif;letter-spacing:.06em}.fn-l b{display:block;font:900 19px/1.15 Montserrat,system-ui,sans-serif}.fn-l span{display:block;font:600 11.5px/1.3 Montserrat,system-ui,sans-serif;color:#cfe0f5}.fn-rim{background:linear-gradient(180deg,rgba(255,210,63,.42),rgba(255,210,63,.18))!important;border-radius:14px 14px 0 0}.fn-rim b{color:#ffd23f}.fn-now{background:linear-gradient(180deg,rgba(60,230,210,.35),rgba(60,230,210,.15))!important}.fn-now b{color:#3ce6d2}.fn-yr b{color:#fff}.fn-ph{background:rgba(180,140,255,.22)!important}.fn-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:4px 0}.fn-chips i{font-style:normal;font:700 10.5px/1.25 Montserrat,system-ui,sans-serif;border:1px solid;border-radius:10px;padding:3px 6px;background:rgba(11,18,34,.6)}.fn-chips em{font-style:normal;font-weight:900}.fn-chips u{text-decoration:none;opacity:.8}.fn-sp{width:62%;min-width:200px;box-sizing:border-box;text-align:center;padding:10px 6px 12px;border:2px solid #ffd23f;border-radius:0 0 22px 22px;background:#0b1222;box-shadow:0 0 22px rgba(255,210,63,.35)}.fn-sp small{display:block;color:#F3DC97;font:800 11px Montserrat,system-ui,sans-serif;letter-spacing:.08em}.fn-sp span{display:block;font:600 11.5px/1.35 Montserrat,system-ui,sans-serif;color:#cfe0f5}.fn-t{display:block;font:900 22px/1.15 Montserrat,system-ui,sans-serif;color:#ffd23f;text-shadow:0 0 14px rgba(255,210,63,.6);word-break:break-word}.fn-cd{display:flex;justify-content:center;gap:8px;margin:6px 0 2px;font:800 12px Montserrat,system-ui,sans-serif;color:#9FB2CF}.fn-cd b{font:900 18px ui-monospace,Menlo,monospace;color:#3ce6d2}.fn-cd #fnc_t{font:800 14px ui-monospace,Menlo,monospace;color:#3ce6d2;align-self:center}.fn-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:12px}.fn-sum div{background:rgba(255,255,255,.05);border:1px solid rgba(243,220,151,.2);border-radius:12px;padding:8px 6px;text-align:center}.fn-sum small{display:block;color:#9FB2CF;font:700 10.5px Montserrat,system-ui,sans-serif}.fn-sum b{font:900 14px Montserrat,system-ui,sans-serif;color:#fff}.fn-set{margin-top:12px}.fn-set summary{cursor:pointer;font:800 14px Montserrat,system-ui,sans-serif;color:#F3DC97;padding:8px 0}.fn-drop{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}.fn-drop i{position:absolute;top:-6%;font-style:normal;font-size:16px;opacity:0}@media (prefers-reduced-motion:no-preference){.fn-drop i{animation:fnd 5.5s linear infinite}.fn-drop i:nth-child(1){left:12%;animation-delay:0s}.fn-drop i:nth-child(2){left:84%;animation-delay:1.1s}.fn-drop i:nth-child(3){left:30%;animation-delay:2.2s}.fn-drop i:nth-child(4){left:68%;animation-delay:3.3s}.fn-drop i:nth-child(5){left:50%;animation-delay:4.4s}}@keyframes fnd{0%{opacity:0;transform:translateY(0) scale(.8)}10%{opacity:.9}80%{opacity:.8}100%{opacity:0;transform:translateY(560px) scale(1.15)}}.fn-drop i:nth-child(1),.fn-drop i:nth-child(2){--x:1}.fut .h2{font-size:22px}.fring{position:relative;width:220px;height:220px;margin:6px auto 4px}.fring svg{width:100%;height:100%;transform:rotate(-90deg)}.fr0{fill:none;stroke:rgba(255,255,255,.08);stroke-width:14}.fr1{fill:none;stroke:url(#fg);stroke:#ffd23f;stroke-width:14;stroke-linecap:round;filter:drop-shadow(0 0 8px rgba(255,210,63,.7));transition:stroke-dashoffset 1s}.fin{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.fymd{display:flex;gap:10px}.fymd span{display:flex;flex-direction:column;align-items:center}.fymd small{font-size:10px!important;letter-spacing:.12em!important}.fin b{font:900 34px/1 Montserrat,system-ui,sans-serif;color:#fff;text-shadow:0 0 18px rgba(60,230,210,.5)}.fin small{color:#9FB2CF;font:700 12px Montserrat,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase}.fhms{margin-top:6px;font:800 20px/1 ui-monospace,Menlo,monospace;color:#3ce6d2}.fdate{text-align:center;font:900 28px Montserrat,system-ui,sans-serif;color:#ffd23f;margin-top:6px}.pt-tile{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}.pt-tile .stat{min-width:0;padding:10px 8px;container-type:inline-size;overflow:hidden}.pt-tile .stat b{font-size:15px;font-size:min(15px,15cqw);white-space:nowrap;letter-spacing:-.01em}' +
    '.pt-big{font:800 34px Montserrat,system-ui,sans-serif;color:#fff;text-align:center;margin:6px 0 2px}.pt-chg{text-align:center;font-size:13px}' +
    '.pt-svg{width:100%;height:150px;display:block;margin-top:10px}.pt-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin:4px 0 10px;scrollbar-width:none}.pt-tabs::-webkit-scrollbar{display:none}' +
    '.pt-tabs button{flex:none;border:1px solid rgba(243,220,151,.3);background:rgba(255,255,255,.04);color:#cfd8e8;border-radius:999px;padding:8px 12px;font:700 13px Montserrat,system-ui,sans-serif;cursor:pointer}.pt-tabs button.on{background:#ffd23f;color:#0b1222;border-color:#ffd23f}' +
    '.pt-date{font:800 30px Montserrat,system-ui,sans-serif;color:#ffd23f}.pt-row{display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)}.pt-row b{color:#fff}' +
    '.pt-rg{width:100%;accent-color:#ffd23f;margin:6px 0}.pt-g{font-size:12px;color:#9FB2CF;text-transform:uppercase;letter-spacing:.06em;margin:12px 0 4px}' +
    '.pt-leg{display:flex;gap:12px;justify-content:center;font-size:12px;color:#9FB2CF;margin-top:4px}.pt-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}';
  var view = 'mile', PFOPEN = false, SHOWALL = false, MTO = false;
  // ---------- tentative valuation from Dubai Land Department sales (site data, refreshed daily) ----------
  var MK = null, MKp = null, DDB = 'https://datadubai.ae', LV = {};
  var J = function (u) { return fetch(u).then(function (r) { return r.json() }).catch(function () { return {} }) };
  // gold spot price in AED per gram: live when the browser can reach it, else the site's copy refreshed every 3 hours
  var GP = null, GPq = null;
  function goldPrice(cb) {
    if (GP) return cb(GP); if (GPq) return GPq.push(cb); GPq = [cb];
    var fin = function (g) { GP = g; var q = GPq; GPq = null; q.forEach(function (f) { f(g) }) };
    var mk = function (usd, at, src) { var g24 = usd / 31.1034768 * 3.6725; return { g: { 24: g24, 22: g24 * 22 / 24, 21: g24 * 21 / 24, 18: g24 * 18 / 24 }, at: at, src: src } };
    var site = function () { J('/checklist/data/gold_price.json').then(function (j) { fin(j && j.usd_oz ? mk(j.usd_oz, String(j.updated || '').replace('T', ' ').slice(0, 16) + ' UTC', j.source) : null) }) };
    var done = false, t = setTimeout(function () { if (!done) { done = true; site() } }, 5000);
    fetch('https://api.gold-api.com/price/XAU').then(function (r) { return r.json() }).then(function (j) { if (done) return; done = true; clearTimeout(t); if (j && j.price > 500) fin(mk(+j.price, 'live', 'gold-api.com')); else site() }).catch(function () { if (!done) { done = true; clearTimeout(t); site() } });
  }
  // AED per NPR (or other currency): site copy refreshed every 3 hours, else live, else a recent fallback
  var FX = null, FXq = null;
  // units of each currency per 1 AED (USD is pegged at 3.6725 AED)
  function fxAll(r, more) { var base = { USD: 1 / 3.6725, EUR: 0.2355, GBP: 0.2045, SAR: 1.0211, CNY: 1.95, SGD: 0.355, AED: 1 }; for (var c in base) r[c] = (more && more[c]) || r[c] || base[c]; if (more) for (var c2 in more) if (r[c2] == null && +more[c2] > 0) r[c2] = +more[c2]; r.USD = 1 / 3.6725; return r }
  function fxRate(cb) {
    if (FX) return cb(FX); if (FXq) return FXq.push(cb); FXq = [cb];
    var fin = function (r) { FX = r; var q = FXq; FXq = null; q.forEach(function (f) { f(r) }) };
    J('/checklist/data/fx.json').then(function (j) {
      if (j && j.npr_per_aed) return fin(fxAll({ NPR: j.npr_per_aed, INR: j.inr_per_aed, at: j.updated }, j.per_aed));
      J('https://open.er-api.com/v6/latest/AED').then(function (x) { fin(x && x.rates && x.rates.NPR ? fxAll({ NPR: x.rates.NPR, INR: x.rates.INR, at: 'live' }, x.rates) : fxAll({ NPR: 37.5, INR: 23.4, at: 'approx.' })) });
    });
  }
  // a debt pays itself down: each full month since it was entered, add the month's interest and take off the monthly payment
  // what one asset pays you each month (one rule for every screen, Sam's number audit 12 Dec 2026): your own rent/income figure,
  // else dividend/interest %, else bank interest, else land/planned income once it has started
  // 👥 ownership share (Sam, 28 Dec 2026): a.v stays the full value; a.own = my % (e.g. 50 with my wife). Totals count only my share
  var shr = function (a) { var s = +(a && a.own); return s > 0 && s < 100 ? s / 100 : 1 };
  function cinOf(a) { var Y0 = new Date().getFullYear(); if (a.cin != null) return +a.cin; if (+a.dy > 0) return Math.round((+a.v || 0) * a.dy / 1200); if (a.cat === 'bank') return Math.round((+a.v || 0) * (a.r || 0) / 1200); if (a.cat === 'land' || (a.fp && a.cat !== 'prop')) { var pl = fnPlan(a, { ry: 0 }, Y0); return pl.rs <= Y0 ? Math.round((+a.v || 0) * pl.ry / 1200) : 0 } if (a.fp && a.fp.rs <= Y0) return Math.round((a.cat === 'prop' ? (+a.op || +a.v || 0) : (+a.v || 0)) * (+a.fp.ry || 0) / 1200); return 0 }   // property: net yield on what was paid (Sam, 19 Dec 2026)
  // pay myself first = the % of every dirham that goes to Property + Shares/crypto/business + Savings + Invest in me, the same split you use when money lands (Sam, 12 Dec 2026)
  var SPDEF = { prop: 40, oth: 10, sav: 10, me: 10, fam: 10, liv: 20, fun: 0 }, PYF = ['prop', 'oth', 'sav', 'me'], NPYF = ['fam', 'liv', 'fun'];
  function spOf(S) { var f = (S.fn && S.fn.sp) || {}, o = {}; Object.keys(SPDEF).forEach(function (k) { o[k] = f[k] != null ? +f[k] || 0 : SPDEF[k] }); return o }
  function pyfPct(S) { var inc = (+S.earned || 0) + (+S.otherin || 0); if (!(S.fn && S.fn.sp) && inc > 0 && +S.monthly > 0) return Math.round(+S.monthly / inc * 100); var o = spOf(S); return PYF.reduce(function (t, k) { return t + o[k] }, 0) }   // no split yet: shows what you already put aside
  function pyfAmt(S) { if (!(S.fn && S.fn.sp) && +S.monthly > 0) return Math.round(+S.monthly); return Math.round(((+S.earned || 0) + (+S.otherin || 0)) * pyfPct(S) / 100) }
  function setPyf(S, pct) {
    pct = Math.max(0, Math.min(100, Math.round(+pct || 0))); var o = spOf(S), cur = pyfPct(S), rest = 100 - pct;
    var scale = function (keys, tot, fallback) { var c = keys.reduce(function (t, k) { return t + o[k] }, 0); if (c > 0) keys.forEach(function (k) { o[k] = Math.round(o[k] * tot / c) }); else { keys.forEach(function (k) { o[k] = 0 }); o[fallback] = tot } var d = tot - keys.reduce(function (t, k) { return t + o[k] }, 0); if (d) { var big = keys.slice().sort(function (a, b) { return o[b] - o[a] })[0]; o[big] += d } };
    scale(PYF, pct, 'sav'); scale(NPYF, rest, 'liv');
    S.fn = S.fn || {}; S.fn.sp = o; S.monthly = pyfAmt(S); S.moAuto = S.monthly;
  }
  function pyfLine(S, pp) { var o = spOf(S), has = !!(S.fn && S.fn.sp); return '= <b style="color:#ffd23f">AED ' + fmt(pyfAmt(S)) + ' a month</b> of your AED ' + fmt((+S.earned || 0) + (+S.otherin || 0)) + ' income' + (has ? ' · 🏠 Property ' + o.prop + '% · 📈 Shares, crypto, business ' + o.oth + '% · 🏦 Savings ' + o.sav + '% · 🎓 Invest in me ' + o.me + '%. Same % as your payday and commission split.' : '. Type a % and it becomes your split for every payday and commission too.') + (function () { var left = (+S.earned || 0) + (+S.otherin || 0) - (+S.expenses || 0) - ((pp && pp.debts) || []).reduce(function (t, d) { return t + (+d.pay || 0) }, 0); return pyfAmt(S) > left && left >= 0 ? '<br><b style="color:#ff9f43">⚠️ That is more than the AED ' + fmt(left) + ' left after your living costs and debt repayments. Lower the % or your costs.</b>' : '' })() }
  function debtNow(d) {
    if (!d.at) return d.bal;
    // only regular loans pay down by themselves each month; other debts (payment plans, money owed to people) stay as entered until you change them
    if (!/^(car|loan|mort)$/.test(d.cat || '')) return d.base != null ? d.base : d.bal;
    var a = new Date(d.at), n = new Date(), m = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth() - (n.getDate() < a.getDate() ? 1 : 0), b = d.base != null ? d.base : d.bal;
    for (var i = 0; i < Math.max(0, m) && b > 0; i++) b = b * (1 + (d.rate || 0) / 1200) - (d.pay || 0);
    return Math.max(0, Math.round(b));
  }
  // the numbers behind the Home money meter and the goals section
  function money(p) {
    p = p || {}; p.assets = p.assets || []; p.debts = p.debts || []; p.set = p.set || {};   // a brand-new member has no portfolio yet (audit, 19 Dec 2026)
    var S = p.set, Y0 = new Date().getFullYear(), cin = cinOf;
    var A = p.assets.reduce(function (t, a) { return t + (+a.v || 0) * shr(a) }, 0), Dt = p.debts.reduce(function (t, d) { return t + (debtNow(d) || 0) }, 0);
    var pas = p.assets.reduce(function (t, a) { return t + cin(a) }, 0), cash = p.assets.filter(function (a) { return a.cat === 'bank' }).reduce(function (t, a) { return t + (+a.v || 0) }, 0);
    var ymC = (function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) })(), cmi = S.comM === ymC ? +S.comIn || 0 : 0, inc = (+S.earned || 0) + (+S.otherin || 0) + pas + cmi, ovr = S.overM === ymC ? +S.over || 0 : 0, out = (+S.expenses || 0) + ovr + p.debts.reduce(function (t, d) { return t + (+d.pay || 0) }, 0) + p.assets.reduce(function (t, a) { return t + (+a.cout || 0) }, 0);
    var G = (S.goals || []).filter(function (g) { return +g.amt > 0 }), need = G.reduce(function (t, g) { return t + (+g.amt) }, 0);
    var pend = (S.pending || []).reduce(function (t, x) { return t + (+x.amt || 0) }, 0), have = Math.min(need, cash + pend);
    var now = new Date(), mons = G.map(function (g) { var d = new Date((g.by || '') + '-01'); return isNaN(d) ? 36 : Math.max(1, (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth()) });
    var M = mons.length ? Math.max.apply(null, mons) : 0, gap = Math.max(0, need - have), spare = inc - out;
    // goals with earlier deadlines need money sooner: take the toughest monthly pace across all deadlines
    var rate = 0; mons.slice().sort(function (a, b) { return a - b }).forEach(function (mo) { var due = G.reduce(function (t, g, i) { return t + (mons[i] <= mo ? +g.amt : 0) }, 0); rate = Math.max(rate, Math.max(0, due - (cash + pend)) / mo) });
    var perMo = Math.ceil(rate / 100) * 100;
    // when does each debt finish, and what does the freed payment add over the goal period?
    var dfM = 0, freed = 0, extra = 0, H = M || 36;
    p.debts.forEach(function (d) { var b = debtNow(d), pay = +d.pay || 0, r = (+d.rate || 0) / 1200, n = 0; if (!(b > 0) || !(pay > 0)) return; while (b > 0 && n < 600) { b = b * (1 + r) - pay; n++ } if (n >= 600) return; dfM = Math.max(dfM, n); freed += pay; extra += pay * Math.max(0, H - n) });
    var canSave = Math.max(0, spare) * H + extra;
    return { A: A, D: Dt, nw: A - Dt, pas: pas, cash: cash, inc: inc, out: out, ovr: ovr, spare: spare, G: G, need: need, pend: pend, have: have, gap: gap, M: M, perMo: perMo, pct: need ? Math.round(have / need * 100) : 0, dfM: dfM, freed: freed, canSave: canSave, H: H };
  }
  function meter(D) {
    var p = init(D);
    var m = money(p), f = function (n) { return Math.round(n || 0).toLocaleString('en-US') };
    var R = 54, C = 2 * Math.PI * R, pc = Math.min(100, m.pct), ok = m.canSave >= m.gap, avg = Math.round(m.canSave / m.H / 100) * 100;
    var ring = '<svg viewBox="0 0 140 140" style="width:118px;height:118px;flex:none"><circle cx="70" cy="70" r="' + R + '" stroke="rgba(255,255,255,.1)" stroke-width="14" fill="none"/><circle cx="70" cy="70" r="' + R + '" stroke="url(#mg)" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="' + (C * pc / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 70 70)"/><defs><linearGradient id="mg"><stop offset="0" stop-color="#F3DC97"/><stop offset="1" stop-color="#3ce6d2"/></linearGradient></defs>' +
      '<text x="70" y="70" text-anchor="middle" fill="#fff" font-size="26" font-weight="900" font-family="Montserrat,system-ui">' + (m.need ? pc + '%' : '—') + '</text><text x="70" y="90" text-anchor="middle" fill="#F3DC97" font-size="10" font-weight="800" font-family="Montserrat,system-ui">' + (m.need ? 'OF MY GOALS' : 'ADD A GOAL') + '</text></svg>';
    var st = function (v, l, c, j) { return '<div data-jump="' + j + '" style="flex:1;min-width:0;text-align:center;padding:8px 4px;border-radius:12px;background:rgba(255,255,255,.05)"><b style="display:block;font-size:16px;color:' + c + '">' + v + '</b><small style="font-size:11px;color:#cfd8e6">' + l + '</small></div>' };
    return '<div class="h2">💹 My money meter</div>' +
      '<div data-jump="goals" style="display:flex;gap:14px;align-items:center;margin-top:6px">' + ring + '<div style="flex:1;min-width:0;font-size:13.5px;line-height:1.5">' +
      (m.need ? '<div>Goals: <b>AED ' + f(m.need) + '</b>' + (m.M ? ' in ' + (m.M >= 12 ? (m.M / 12).toFixed(1).replace('.0', '') + ' yrs' : m.M + ' mo') : '') + '</div><div>Ready: <b style="color:#3ce6d2">AED ' + f(m.have) + '</b>' + (m.pend ? ' <small class="sub">(incl. AED ' + f(m.pend) + ' coming)</small>' : '') + '</div><div>Still needed: <b style="color:#ff8fb0">AED ' + f(m.gap) + '</b></div>' +
        (m.gap ? '<div style="margin-top:4px;font-weight:800;color:' + (ok ? '#3ce6d2' : '#ff9f43') + '">' + (ok ? '✅ On track: need AED ' + f(m.perMo) + '/mo, you can save about AED ' + f(avg) + '/mo' : '⚠️ Need AED ' + f(m.perMo) + '/mo · you can save about AED ' + f(avg) + '/mo') + '</div>' + (m.dfM ? '<div class="sub" style="font-size:12.5px;margin-top:2px">💳 Debt-free in ' + m.dfM + ' months (' + new Date(new Date().getFullYear(), new Date().getMonth() + m.dfM, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' }) + '), then +AED ' + f(m.freed) + '/mo to your goals. Counted in.</div>' : '') + '<div style="display:none">' + '</div>' : '<div style="margin-top:4px;font-weight:800;color:#3ce6d2">🎉 Fully covered</div>')
        : '<div class="sub">Add your money goals in Portfolio (e.g. a property deposit) to see how far you are.</div>') +
      '</div></div><div style="display:flex;gap:6px;margin-top:10px">' + st('AED ' + f(m.nw), 'I’m worth', '#fff', 'worth') + st('AED ' + f(m.D), 'I owe', '#ff8fb0', 'owe') + st('AED ' + f(m.pas) + '/mo', 'Passive', '#3ce6d2', 'rich') + '</div>' +
      '<div style="display:flex;gap:6px;margin-top:6px">' + st('AED ' + f(m.inc), 'In / month', '#3ce6d2', 'truth') + st('AED ' + f(m.out), 'Out / month', '#ff8fb0', 'truth') + st((m.spare < 0 ? '−' : '+') + 'AED ' + f(Math.abs(m.spare)), m.spare < 0 ? 'Shortfall' : 'Spare / month', m.spare < 0 ? '#ff5d7a' : '#F3DC97', 'truth') + '</div>' +
      '<button class="btn sm full" data-goport style="margin-top:10px">📈 Open my Portfolio</button>';
  }
  function alertMsg(m) { try { var d = document.createElement('div'); d.textContent = m; d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#0b1f3a;color:#ffd23f;border:1px solid #ffd23f;border-radius:12px;padding:10px 14px;z-index:99999;font-weight:700'; document.body.appendChild(d); setTimeout(function () { d.remove() }, 3000) } catch (e) {} }
  function landNow(L) { var yrs = Math.max(0, (Date.now() - new Date(L.at)) / 3.15576e10); return L.base * Math.pow(1 + (L.g || 0) / 100, Math.floor(yrs * 365) / 365) }
  // crypto prices in AED: CoinGecko live (open to browsers), else the site's copy refreshed every 3 hours
  var CK = { BTC: 'bitcoin', ETH: 'ethereum', XRP: 'ripple', USDT: 'tether', BNB: 'binancecoin', SOL: 'solana', USDC: 'usd-coin', DOGE: 'dogecoin', ADA: 'cardano', TRX: 'tron', TON: 'the-open-network', AVAX: 'avalanche-2', LINK: 'chainlink', SHIB: 'shiba-inu', DOT: 'polkadot', XLM: 'stellar', BCH: 'bitcoin-cash', LTC: 'litecoin', HBAR: 'hedera-hashgraph', SUI: 'sui', PEPE: 'pepe', UNI: 'uniswap', NEAR: 'near', APT: 'aptos', ICP: 'internet-computer', POL: 'polygon-ecosystem-token', MATIC: 'matic-network', ETC: 'ethereum-classic', ATOM: 'cosmos', FIL: 'filecoin', ARB: 'arbitrum', OP: 'optimism', INJ: 'injective-protocol', XMR: 'monero', KAS: 'kaspa', RNDR: 'render-token', TAO: 'bittensor', ONDO: 'ondo-finance', WLD: 'worldcoin-wld', HYPE: 'hyperliquid', ENA: 'ethena', AAVE: 'aave', ALGO: 'algorand', VET: 'vechain', XDC: 'xdce-crowd-sale', QNT: 'quant-network', SEI: 'sei-network', TRUMP: 'official-trump', BONK: 'bonk', FLOKI: 'floki' };
  var CNAME = { bitcoin: 'Bitcoin', ethereum: 'Ethereum', ripple: 'XRP', tether: 'Tether', binancecoin: 'BNB', solana: 'Solana', 'usd-coin': 'USD Coin', dogecoin: 'Dogecoin', cardano: 'Cardano', tron: 'TRON' };
  var CP = {}, CL = null;
  function cryptoList(cb) { if (CL) return cb(CL); J('/checklist/data/crypto_price.json').then(function (j) { CL = (j && j.c) || []; CL.at = j && j.updated; cb(CL) }) }
  function coinId(q, cb) {
    q = String(q || '').trim(); if (!q) return cb(null); var u = q.toUpperCase().replace(/[^A-Z0-9]/g, ''), l = q.toLowerCase();
    if (CK[u]) return cb({ id: CK[u], sym: u });
    for (var k in CK) if (CK[k] === l || (CNAME[CK[k]] || '').toLowerCase() === l) return cb({ id: CK[k], sym: k });
    cryptoList(function (L) {
      var hit = L.filter(function (r) { return r[1] === u || r[0] === l || r[2].toLowerCase() === l })[0];
      if (hit) return cb({ id: hit[0], sym: hit[1], name: hit[2] });
      J('https://api.coingecko.com/api/v3/search?query=' + encodeURIComponent(q)).then(function (x) { var c = x && x.coins && x.coins[0]; cb(c ? { id: c.id, sym: String(c.symbol).toUpperCase(), name: c.name } : null) });
    });
  }
  function coinPrice(ids, cb) {
    var need = ids.filter(function (i) { return !CP[i] || Date.now() - CP[i].t > 120000 });
    if (!need.length) return cb(CP);
    var done = false, fb = function () { cryptoList(function (L) { L.forEach(function (r) { if (ids.indexOf(r[0]) >= 0 && !CP[r[0]]) CP[r[0]] = { p: r[3], ch: r[4], t: Date.now() - 100000, at: String(L.at || '').replace('T', ' ').slice(0, 16) + ' UTC' } }); cb(CP) }) };
    var t = setTimeout(function () { if (!done) { done = true; fb() } }, 5000);
    J('https://api.coingecko.com/api/v3/simple/price?vs_currencies=aed&include_24hr_change=true&ids=' + need.join(',')).then(function (x) {
      if (done) return; done = true; clearTimeout(t); var ok = false;
      Object.keys(x || {}).forEach(function (i) { if (x[i] && x[i].aed) { CP[i] = { p: x[i].aed, ch: x[i].aed_24h_change, t: Date.now(), at: 'live' }; ok = true } });
      if (!ok) fb(); else cb(CP);
    });
  }
  var STOP = { by: 1, the: 1, at: 1, of: 1, and: 1, in: 1, a: 1, dubai: 1, apartment: 1, apartments: 1, apt: 1, flat: 1, villa: 1, villas: 1, townhouse: 1, townhouses: 1, bedroom: 1, bedrooms: 1, bed: 1, beds: 1, br: 1, studio: 1, unit: 1, project: 1, phase: 1, residence: 1, residences: 1, l: 1, c: 1, llc: 1 };
  function toks(t) { var o = []; norm(String(t || '').replace(/\b\d+\s*(b\s*\/?\s*r|bed(room)?s?|bhk)\b/gi, ' ')).trim().split(' ').forEach(function (w) { if (w && !STOP[w] && o.indexOf(w) < 0) o.push(w) }); return o }
  function lev1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++ } } return e + (a.length - i) + (b.length - j) <= 1 }
  function tm(u, p) { if (u === p) return true; if (/^\d+$/.test(u) || /^\d+$/.test(p)) return false; if (u.replace(/s$/, '') === p.replace(/s$/, '')) return true; if (u.length >= 4 && p.indexOf(u) === 0) return true; return u.length >= 5 && p.length >= 5 && lev1(u, p) }
  var EMN = { dxb: 'Dubai', auh: 'Abu Dhabi', shj: 'Sharjah', ajm: 'Ajman', rak: 'Ras Al Khaimah', uaq: 'Umm Al Quwain', fuj: 'Fujairah' }, UAEP = null;
  function uaeP(cb) { if (UAEP) return cb(UAEP); J('/planner/data/uae-areas.json').then(function (j) { UAEP = ((j && j.p) || []).filter(function (x) { return x.em && x.em !== 'dxb' }); cb(UAEP) }).catch(function () { UAEP = []; cb(UAEP) }) }
  function market(cb) {
    if (MK) return cb(MK); if (MKp) return MKp.push(cb); MKp = [cb];
    Promise.all([J('/checklist/data/market_stats.json'), J('/checklist/data/projects.json'), J('/checklist/data/cma.json'), J('/checklist/data/insights.json'), J('/checklist/data/dd_projects.json')]).then(function (j) {
      // every DLD-registered project with sales: the site's nightly copy, or the live Data Dubai list when that copy is missing
      var ddP = j[4].p ? Promise.resolve(j[4].p) : J(DDB + '/projects.json').then(function (x) { return (x.projects || []).map(function (p) { return [p.pn, p.name, p.slug, p.community || '', p.status, p.completion, p.completion_date, p.developer, p.psf_median, p.n, null] }) });
      ddP.then(function (dd) {
        var by = {}, pj = [];
        (j[1].p || []).forEach(function (x) { var o = { no: String(x[0]), n: x[1], area: x[7], fin: x[3] === 'Finished', dev: x[2] || '', end: x[6], reg: x[8] || '' }; by[o.no] = o; pj.push(o) });
        (dd || []).forEach(function (r) {
          var no = r[0] ? String(r[0]) : 'dd-' + r[2], o = by[no];
          if (!o) { o = { no: no, n: r[1], area: r[3], fin: r[4] === 'Finished', dev: r[7] || '', end: r[6] }; by[no] = o; pj.push(o) }
          o.slug = r[2]; o.reg = r[11] || o.reg || ''; o.dla = r[13] || o.dla || ''; o.pct = r[5]; if (!o.area && r[3]) o.area = r[3]; o.st = r[4]; o.pct = r[5]; o.psf12 = r[8]; o.n12 = r[9]; o.dev = o.dev || r[7] || '';
          if (r[10]) { o.beds = {}; r[10].forEach(function (b) { o.beds[b[0]] = [b[1], b[2], b[3], b[4]] }) }
        });
        pj.forEach(function (x) { x.nn = norm(x.n); x.tk = toks(x.n); x.dk = (norm(x.dev).trim().split(' ')[0] || '') });
        MK = { areas: j[4].areas || {}, cm: j[0].cm || {}, thru: j[0].data_through || j[2].updated, pj: pj, cma: j[2].p || {}, ip: (j[3] && j[3].p) || {}, rent: (j[3] && j[3].r) || {}, yoy: (j[3] && j[3].y) || {} };
        var q = MKp; MKp = null; q.forEach(function (f) { f(MK) });
      });
    });
  }
  // the newest DLD registrations for one project (Data Dubai, refreshed nightly; open to browsers)
  function live(slug, cb) {
    if (!slug) return cb(null); if (LV[slug]) return cb(LV[slug]);
    var done = false, t = setTimeout(function () { if (!done) { done = true; cb(null) } }, 6000);
    J(DDB + '/projects/' + slug + '.json').then(function (x) { if (done) return; done = true; clearTimeout(t); if (x && x.summary) LV[slug] = x; cb(x && x.summary ? x : null) });
  }
  function norm(t) { return ' ' + String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ' }
  var ALIAS = { 'jvc': 'Jumeirah Village Circle', 'jvt': 'Jumeirah Village Triangle', 'jlt': 'Jumeirah Lakes Towers', 'jbr': 'Jumeriah Beach Residence - JBR', 'downtown': 'DownTown Dubai', 'marina': 'Dubai Marina', 'dso': 'Silicon Oasis', 'silicon oasis': 'Silicon Oasis', 'creek harbour': 'Dubai Creek Harbour', 'creek beach': 'Dubai Creek Harbour', 'dubai hills': 'Dubai Hills Estate', 'sports city': 'Dubai Sports City', 'studio city': 'Dubai Studio City', 'damac hills 2': 'DAMAC HILLS 2', 'damac hills': 'DAMAC HILLS', 'akoya': 'DAMAC HILLS 2', 'palm jumeirah': 'Palm Jumeirah', 'the palm': 'Palm Jumeirah', 'business bay': 'Business Bay', 'town square': 'TOWN SQUARE', 'al furjan': 'Al Furjan', 'furjan': 'Al Furjan', 'arjan': 'Arjan', 'meydan': 'Meydan One Community', 'mbr city': 'Mohammed Bin Rashid AL Maktoum District 11', 'sobha hartland': 'SOBHA HARTLAND', 'discovery gardens': 'Discovery Gardens', 'international city': 'International City Phase 1', 'motor city': 'Motor City', 'dubai south': 'Dubai South Residential District', 'emaar south': 'Dubai South Residential District', 'expo city': 'EXPO CITY', 'city walk': 'City Walk', 'citywalk': 'City Walk', 'la mer': 'LA MER', 'the valley': 'The Valley', 'tilal al ghaf': 'TILAL AL GHAF', 'arabian ranches 3': 'Arabian Ranches 3', 'arabian ranches': 'Arabian Ranches - 1', 'jumeirah park': 'Jumeirah Park', 'jumeirah golf estates': 'Jumeirah Golf Estates', 'remraam': 'Remraam', 'mudon': 'Mudon', 'majan': 'Majan', 'dubailand': 'Dubai Land Residence Complex', 'dlrc': 'Dubai Land Residence Complex', 'dwc': 'Dubai World Central', 'damac lagoons': 'DAMAC Lagoons', 'lagoons': 'DAMAC Lagoons', 'falcon city': 'Falcon City', 'the greens': 'The Greens', 'barsha heights': 'Barsha Heights', 'tecom': 'Barsha Heights', 'jebel ali': 'Down Town Jabal Ali', 'emaar beachfront': 'Dubai Harbour', 'beachfront': 'Dubai Harbour', 'dubai harbour': 'Dubai Harbour', 'dubai islands': 'Palm Deira', 'al barari': 'Al Barari', 'bluewaters': 'Bluewaters Island', 'difc': 'Dubai International Financial Center', 'nad al sheba': 'Nad Al Sheba Gardens', 'jumeirah islands': 'Jumeirah Islands', 'palm jebel ali': 'Palm Jabal Ali', 'festival city': 'Festival City', 'al jaddaf': 'Sama Al Jadaf', 'jaddaf': 'Sama Al Jadaf', 'the grounds': 'Silicon Oasis' };
  var VHINT = ['the grounds', 'haven', 'the wilds', 'lagoons', 'tilal al ghaf', 'arabian ranches', 'the valley', 'grand polo', 'akoya', 'damac hills 2', 'mudon', 'villanova', 'emaar south', 'golf trails', 'jumeirah golf', 'al barari', 'sobha reserve', 'district one', 'jumeirah park', 'jumeirah islands'];
  var DEVSYN = { aldar: ['aurora'], emaar: ['emaar'], damac: ['damac'] };
  var DEVHINT = { 'the grounds': 'aldar', 'haven': 'aldar', 'the wilds': 'aldar', 'creek beach': 'emaar', 'beachfront': 'emaar', 'lagoons': 'damac', 'akoya': 'damac' };
  var SZ = { apt: [420, 750, 1150, 1650, 2400, 3500], villa: [0, 0, 1500, 2100, 2900, 4200] };
  var titled = function (k) { return k.replace(/\b\w+/g, function (w) { return w[0] + w.slice(1).toLowerCase() }) };
  // name matching: whole name in the title, else word-by-word (typos, plurals and short forms allowed); r.alt = close names to pick from
  function findProject(M, title) {
    var t = norm(title), ut = toks(title), best = null, sc = [];
    M.pj.forEach(function (x) { if (x.nn.length > 4 && t.indexOf(x.nn) >= 0 && (!best || x.nn.length > best.nn.length || (x.nn.length === best.nn.length && (x.n12 || 0) > (best.n12 || 0)))) best = x });
    if (ut.length) M.pj.forEach(function (x) {
      if (!x.tk.length) return; var m = 0, u = 0;
      x.tk.forEach(function (p) { if (ut.some(function (w) { return tm(w, p) })) m++ });
      ut.forEach(function (w) { if (x.tk.some(function (p) { return tm(w, p) })) u++ });
      if (!m) return; var mr = m / x.tk.length, ur = u / ut.length, s = mr * 0.6 + ur * 0.4;
      if (s >= 0.45) sc.push({ x: x, s: s + Math.min(0.03, (x.n12 || 0) / 3000), strong: (ur === 1 && (m >= 2 || mr >= 0.5)) || (ur >= 0.75 && mr >= 0.6) });
    });
    sc.sort(function (a, b) { return b.s - a.s });
    if (!best) { var st = sc.filter(function (c) { return c.strong }); if (st[0]) best = st[0].x }
    var seen = {}, alt = [];
    sc.forEach(function (c) { if (alt.length < 4 && c.x !== best && !seen[c.x.n]) { seen[c.x.n] = 1; alt.push(c.x.n) } });
    return { p: best, alt: alt };
  }
  // DLD land area typed in the title (e.g. "Al Yelayiss 2"): its communities and every project registered there
  function findArea(M, title) {
    var t = norm(title), ut = toks(title), hit = null;
    Object.keys(M.areas).forEach(function (a) { var n = norm(a), at = toks(a); if (t.indexOf(n) >= 0 || (at.length && ut.length >= at.length && at.every(function (p) { return ut.some(function (w) { return tm(w, p) }) }))) { if (!hit || n.length > norm(hit).length) hit = a } });
    if (!hit) return null;
    var coms = M.areas[hit][0] || [];
    var list = M.pj.filter(function (x) { return x.dla === hit || (x.area && coms.indexOf(x.area) >= 0) }).sort(function (a, b) { var k = function (x) { return x.reg || (x.st === 'Pending' ? '9999' : '') }; return k(b) < k(a) ? -1 : 1 });
    return { area: hit, coms: coms, list: list };
  }
  function comPsf(M, com) { var rows = (M.cm[com] || []).filter(function (r) { return r[1] && r[3] }).slice(-6), s = 0, n = 0; rows.forEach(function (r) { s += r[1] * r[3]; n += r[3] }); return n ? { psf: s / n, n: n, m: rows.length } : null }
  // Valuer-style estimate: sold comparables (same building, nearby buildings in the same community, community median),
  // indexed to today's market, plus asking prices the member saw (less a typical negotiation gap), then property adjustments.
  var ADJ = { fl: { low: [-0.02, 'Low floor'], mid: [0, 'Mid floor'], high: [0.04, 'High floor'] }, vw: { std: [0, 'Standard view'], good: [0.04, 'Good view'], prem: [0.1, 'Premium view'] }, cd: { orig: [0, 'Original condition'], up: [0.05, 'Upgraded'], work: [-0.07, 'Needs work'] }, st: { ready: [0, 'Ready'], off: [0, 'Off-plan'] } };
  var fmt = function (n) { return Math.round(n || 0).toLocaleString('en-US') };
  function med(a) { a = a.slice().sort(function (x, y) { return x - y }); var n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0 }
  function estimate(title, br, size, cb, o) {
    o = o || {};
    market(function (M) {
      var t = norm(title), fp = findProject(M, title), proj = fp.p, com = null, best = '';
      if (proj && t.indexOf(proj.nn) < 0 && (ALIAS[t.trim()] || Object.keys(M.cm).some(function (k) { return norm(k) === t }))) proj = null;
      live(proj && proj.slug, function (L) { calc(M, t, fp, proj, L) });
    });
    function calc(M, t, fp, proj, L) {
      var com = null, best = '';
      if (proj && M.cm[proj.area]) com = proj.area;
      if (!com) Object.keys(M.cm).forEach(function (k) { var n = norm(k); if (n.length > 5 && t.indexOf(n) >= 0 && n.length > best.length) { best = n; com = k } });
      if (!com) { var fa = findArea(M, t); if (fa) fa.coms.some(function (c) { if (M.cm[c]) { com = c; return true } }) }
      if (!com) Object.keys(ALIAS).sort(function (a, b) { return b.length - a.length }).some(function (a) { if (t.indexOf(' ' + a + ' ') >= 0 && M.cm[ALIAS[a]]) { com = ALIAS[a]; return true } });
      var code = br ? br + ' B/R' : 'Studio', label = br ? br + '-bed' : 'studio';
      var c = proj && M.cma[proj.no], ip = proj && M.ip[proj.no];
      var beds = (L && L.bedrooms) ? (function () { var b = {}; L.bedrooms.forEach(function (x) { if (x.psf_median) b[x.code] = [x.psf_median, x.n, x.sqft_median, x.rent_median] }); return b })() : proj && proj.beds;
      var recent = ((L && L.recent_sales) || []).filter(function (r) { return r.sqft > 0 && r.price_aed > 0 && (code === 'Studio' ? /studio/i.test(r.property) : String(r.property).indexOf(code) === 0) && (Date.now() - new Date(r.date)) < 1.2e10 });
      var villa = (br >= 3 && !(proj && proj.beds && proj.beds[br + ' B/R'] && proj.beds[br + ' B/R'][2] < 1400) && VHINT.some(function (h) { return t.indexOf(' ' + h + ' ') >= 0 })) || /villa|town/i.test(((L && L.recent_sales) || []).map(function (r) { return r.property }).join(' ')) || (c && c[0] !== 'apt') || /villa|townhouse|town house|\bth\b/.test(t);
      var okT = function (r) { return !villa || !r[2] || r[2] >= (SZ.villa[br] || 1500) * 0.75 };
      var bd = beds && beds[code], row = c && c[1][code];
      var ready = proj ? (proj.fin || proj.st === 'Finished') : o.st !== 'off', rc = com && M.rent[com] && M.rent[com][code];
      var typ = (bd && bd[1] >= 3 && bd[2]) || (row && row[1] >= 3 && row[2]) || (villa && SZ.villa[br]) || (rc && rc[3]) || SZ[villa ? 'villa' : 'apt'][br] || SZ.apt[br] || 0, sz = +size || Math.round(typ), ev = [], fresh = 0;
      var add = function (k, psf, w) { if (psf > 0 && w > 0) ev.push({ k: k, psf: psf, w: w }) };
      // A · same building, same bedroom type, sold in the last 12 months
      if (bd && bd[1] >= 3) add('Sold in ' + proj.n + ' (' + label + ', ' + bd[1] + ' sales, last 12 months)', bd[0], 0.45 * Math.min(1, bd[1] / 20));
      else if (row && row[1] >= 3) add('Sold in ' + proj.n + ' (' + label + ', ' + row[1] + ' sales)', row[0], 0.45 * Math.min(1, row[1] / 20));
      // A2 · the newest registrations in the same building (last 4 months): already at today's prices
      if (recent.length >= 2) { var rp = med(recent.map(function (r) { return r.price_aed / r.sqft })); fresh = 0.3 * Math.min(1, recent.length / 6); add('Latest DLD sales in ' + proj.n + ' (' + label + ', ' + recent.length + ', newest ' + recent[0].date + ')', rp, fresh) }
      // B · same building, all unit types (only when A is thin)
      if (!ev.length && proj) { if (proj.psf12 && proj.n12 >= 5) add('Sold in ' + proj.n + ' (all units, ' + proj.n12 + ' sales)', proj.psf12, 0.2 * Math.min(1, proj.n12 / 40)); else if (ip && ip[12] && ip[5] >= 5) add('Sold in ' + proj.n + ' (all units, ' + ip[5] + ' sales)', ip[12], 0.2 * Math.min(1, ip[5] / 40)) }
      var cy = null;
      if (com) {
        // C · nearby buildings in the same community at the same stage, same bedroom type where known
        var ps = 0, pn = 0, pb = 0;
        M.pj.forEach(function (x) {
          if (x.area !== com || (proj && x.no === proj.no) || !!(x.fin || x.st === 'Finished') !== !!ready) return;
          var r = (x.beds && x.beds[code]) || (M.cma[x.no] && M.cma[x.no][1][code]);
          if (r && r[1] >= 3 && okT(r)) { ps += r[0] * r[1]; pn += r[1]; pb++ }
          else if (ready && M.ip[x.no] && M.ip[x.no][12] && M.ip[x.no][5] >= 5 && !villa) { ps += M.ip[x.no][12] * M.ip[x.no][5]; pn += M.ip[x.no][5]; pb++ }
        });
        if (pn) add('Sold in ' + pb + ' nearby ' + (ready ? 'ready' : 'off-plan') + ' project' + (pb > 1 ? 's' : '') + ' in ' + titled(com) + ' (' + label + ', ' + pn + ' sales)', ps / pn, 0.25 * Math.min(1, pn / 60));
        // D · income approach: what tenants pay for this bedroom type here, divided by the area's gross yield
        var yl = rc && (rc[2] || (M.rent[com].all && M.rent[com].all[2]));
        if (rc && rc[0] && yl && rc[3] && (!villa || (proj && okT([0, 0, rc[3]])))) add('Rent approach: AED ' + fmt(rc[0]) + ' a year (' + rc[1] + ' Ejari contracts) ÷ ' + yl + '% yield', rc[0] / (yl / 100) / rc[3], ready ? 0.25 : 0.08);
        // E · whole community, all sales
        cy = M.yoy[com]; var cp = comPsf(M, com);
        if (cp && (!villa || !ev.length)) add(titled(com) + ' all sales, last ' + cp.m + ' months (' + cp.n + ')', cp.psf, villa ? 0.05 : 0.08);
      }
      // G · the same developer's other projects at the same stage (for launches with few or no registered sales yet)
      var dk = proj ? proj.dk : '', W0 = ev.reduce(function (a, e) { return a + e.w }, 0);
      if (!dk) Object.keys(DEVHINT).some(function (h) { if (t.indexOf(' ' + h + ' ') >= 0) { dk = DEVHINT[h]; return true } });
      if (!dk) { var tw = toks(title); M.pj.some(function (x) { if (x.dk.length >= 4 && tw.indexOf(x.dk) >= 0) { dk = x.dk; return true } }) }
      if (dk && W0 < 0.45) {
        var dl, dn, dc, anyStage = false;
        for (var pass = 0; pass < 2; pass++) { dl = []; dn = 0; dc = 0; anyStage = pass === 1;
        var dks = [dk].concat(DEVSYN[dk] || []);
        M.pj.forEach(function (x) { if ((dks.indexOf(x.dk) < 0 && x.nn.indexOf(' ' + dk + ' ') < 0) || (proj && x.no === proj.no) || (!anyStage && !!(x.fin || x.st === 'Finished') !== !!ready)) return; var r = x.beds && x.beds[code]; if (r && r[1] >= 3 && okT(r)) { var same = com && x.area === com; for (var i = 0; i < (same ? 3 : 1); i++) dl.push(r[0]); dn += r[1]; if (same) dc++ } });
        if (dl.length >= 2) break }
        if (dl.length >= 2) add(dk[0].toUpperCase() + dk.slice(1) + '’s other ' + (anyStage ? '' : ready ? 'ready ' : 'off-plan ') + 'projects' + (dc ? ' (nearby ones weighted up)' : '') + ' (' + label + ', ' + dn + ' sales)', med(dl), (dc ? 0.25 : 0.15) * Math.min(1, dn / 80));
      }
      // F · asking prices the member saw, less a typical 5% gap to the sale price
      var asks = String(o.asks || '').replace(/,/g, '').match(/\d{5,}/g) || [];
      if (asks.length && sz) { var am = asks.map(Number).sort(function (a, b) { return a - b })[Math.floor(asks.length / 2)]; add(asks.length + ' asking price' + (asks.length > 1 ? 's' : '') + ' (median AED ' + fmt(am) + ', less 5%)', am * 0.95 / sz, 0.25) }
      var W = ev.reduce(function (a, e) { return a + e.w }, 0);
      var link = proj && proj.slug ? DDB + '/projects/' + proj.slug + '/' : '';
      if (!W || !sz) return cb(null, { com: com, proj: proj && proj.n, alt: fp.alt, link: link });
      var psf = ev.reduce(function (a, e) { return a + e.psf * e.w }, 0) / W, adj = [], tot = 0;
      // market: 12-month medians are about 6 months old, so bring them to today with half the yearly change (not the newest sales)
      var yy = cy && cy[1] != null ? cy[1] / 100 : null;
      if (yy == null && com) { var rows = (M.cm[com] || []).filter(function (r) { return r[1] && r[3] }), avg = function (a) { var s = 0, n = 0; a.forEach(function (r) { s += r[1] * r[3]; n += r[3] }); return n ? s / n : 0 }, r3 = avg(rows.slice(-3)), r12 = avg(rows.slice(-15, -3)); if (r3 && r12) yy = r3 / r12 - 1 }
      if (yy) { var mk = Math.max(-0.08, Math.min(0.08, yy / 2)) * (1 - fresh / W); if (Math.abs(mk) >= 0.002) { adj.push(['Market: ' + titled(com) + ' ' + (yy > 0 ? '+' : '') + (yy * 100).toFixed(1) + '% a year, so older sales are indexed to today', mk]); tot += mk } }
      // size: bigger units sell for a little less per sq ft than the typical one, smaller for a little more
      if (+size && typ && Math.abs(sz / typ - 1) > 0.05) { var sa = Math.max(-0.1, Math.min(0.1, Math.pow(sz / typ, -0.15) - 1)); adj.push(['Size ' + fmt(sz) + ' vs typical ' + fmt(typ) + ' sq ft', sa]); tot += sa }
      // age: older ready buildings trade a little lower (from the DLD completion date)
      var cd = (ip && ip[3]) || (proj && proj.end);
      if (ready && cd) { var age = (Date.now() - new Date(cd)) / 3.156e10; if (age > 5) { var aa = -Math.min(0.08, (age - 5) * 0.007); adj.push(['Building age about ' + Math.round(age) + ' years', aa]); tot += aa } }
      [['fl', o.fl], ['vw', o.vw], ['cd', o.cd]].forEach(function (x) { var a = ADJ[x[0]][x[1]]; if (a && a[0]) { adj.push([a[1], a[0]]); tot += a[0] } });
      var v = Math.round(psf * (1 + tot) * sz / 1000) * 1000;
      var conf = W >= 0.6 ? 'High' : W >= 0.35 ? 'Medium' : 'Low', band = conf === 'High' ? 0.06 : conf === 'Medium' ? 0.1 : 0.15;
      var rr = rc && rc[0] ? rc : bd && bd[3] ? [bd[3], 0, 0, bd[2]] : null;
      var rent = rr ? Math.round(rr[0] * Math.pow(sz / (rr[3] || sz), 0.6) / 1000) * 1000 : 0;
      cb({ v: v, lo: Math.round(v * (1 - band) / 1000) * 1000, hi: Math.round(v * (1 + band) / 1000) * 1000, psf: Math.round(psf * (1 + tot)), sz: sz, typ: !size,
        ev: ev.map(function (e) { return { k: e.k, psf: Math.round(e.psf), w: Math.round(e.w / W * 100) } }), adj: adj, conf: conf, rent: rent, yld: rent ? rent / v * 100 : 0,
        proj: proj && proj.n, pinfo: proj ? [proj.no.indexOf('dd-') ? 'DLD project ' + proj.no : '', proj.st || (proj.fin ? 'Finished' : ''), proj.pct != null && proj.pct !== '' && !proj.fin ? proj.pct + '% built' : '', proj.area ? titled(proj.area) + (proj.dla && norm(proj.dla) !== norm(proj.area) ? ' (DLD area ' + proj.dla + ')' : '') : proj.dla ? 'DLD area ' + proj.dla : '', proj.reg ? 'registered ' + proj.reg : ''].filter(Boolean).join(' · ') : '',
        has: beds && !bd ? Object.keys(beds).filter(function (k) { return beds[k][1] >= 3 }).map(function (k) { return k === 'Studio' ? 'studio' : k.split(' ')[0] + '-bed' }).join(', ') : '', alt: fp.alt, link: link, com: com && titled(com), thru: (L && L.through) || M.thru, src: (proj ? proj.n : titled(com || dk || '')) + ' · ' + conf + ' confidence' });
    }
  }
  // wealth vs debt meter: how much of what you own is really yours, and what to do about the debt
  function dmeter(s, p, part) {
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
    var a = s.a || 0, d = s.d || 0; if (!a && !d) return part === 'tips' ? '' : apie(p);
    var r = a ? d / a : 1, pc = Math.min(100, Math.round(r * 100)), own = Math.max(0, 100 - pc);
    var z = r <= 0.3 ? ['#3ce6d2', 'Healthy'] : r <= 0.5 ? ['#F3DC97', 'Watch it'] : r <= 0.8 ? ['#ff9f43', 'High'] : ['#ff5d7a', 'Danger'];
    var h = '<div style="margin-top:14px"><div style="display:flex;justify-content:space-between;font:800 12px Montserrat,system-ui,sans-serif;letter-spacing:.04em"><span style="color:#5aa0ff">WEALTH (YOURS) ' + own + '%</span><span style="color:#ff6b6b">DEBT ' + pc + '%</span></div>' +
      '<div style="position:relative;height:16px;border-radius:9px;overflow:hidden;background:#ff6b6b;margin-top:6px"><i style="position:absolute;left:0;top:0;bottom:0;width:' + own + '%;background:linear-gradient(90deg,#3a7bd5,#5aa0ff)"></i>' +
      '<i style="position:absolute;left:70%;top:-2px;bottom:-2px;width:2px;background:#fff;opacity:.85" title="Aim: debt under 30%"></i></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:11px;color:#9FB2CF;margin-top:4px"><span>Debt is <b style="color:' + z[0] + '">' + z[1] + '</b> · ' + pc + '% of what you own</span><span>Aim: under 30%</span></div>';
    var tips = [], ds = (p.debts || []).map(function (x) { return { n: x.n, b: debtNow(x), r: +x.rate || 0, pay: +x.pay || 0 } }).filter(function (x) { return x.b > 0 });
    if (!d) tips.push('✅ No debt. Keep it that way: let your spare cash buy assets, not liabilities.');
    else {
      var top = ds.slice().sort(function (x, y) { return y.r - x.r })[0];
      if (r > 0.3) tips.push('📉 Bring debt under 30%: pay off about <b>AED ' + fmt(Math.round(d - 0.3 * a)) + '</b> (or grow your assets).');
      if (top && top.r >= 8) tips.push('🔥 Pay <b>' + esc(top.n) + '</b> first: at ' + top.r + '% it costs you about AED ' + fmt(Math.round(top.b * top.r / 1200)) + ' a month in interest.');
      else if (top && top.r > 0) tips.push('🎯 Extra money goes to the highest rate first: <b>' + esc(top.n) + '</b> (' + top.r + '%).');
      var pay = ds.reduce(function (t, x) { return t + x.pay }, 0); if (pay > 0) { var mo = Math.ceil(d / pay); tips.push('⏳ At AED ' + fmt(pay) + ' a month you are debt-free in about <b>' + (mo >= 24 ? Math.round(mo / 12) + ' years' : mo + ' months') + '</b>' + (ds.some(function (x) { return x.r > 0 }) ? ' (a bit longer with interest)' : '') + '.') }
      if (r <= 0.3) tips.push('👍 Your debt is at a healthy level. Good debt (a property that grows and pays rent) is fine; avoid new card and car debt.');
    }
    var th = tips.map(function (t) { return '<div class="tip" style="margin-top:6px">' + t + '</div>' }).join('');
    if (part === 'tips') return th ? '<div style="margin-top:12px"><div class="sub" style="font-weight:700">💡 About my debt</div>' + th + '</div>' : '';
    return h + apie(p) + '</div>';
  }
  function line(series, colors, mark) {
    var all = [].concat.apply([], series), W = 600, H = 150, mx = Math.max.apply(null, all.concat([1])), mn = Math.min.apply(null, all.concat([0])), n = Math.max.apply(null, series.map(function (s) { return s.length })) - 1 || 1;
    var P = function (i, v) { return (i / n * (W - 10) + 5).toFixed(1) + ',' + (H - 8 - (v - mn) / (mx - mn || 1) * (H - 20)).toFixed(1) };
    var h = '<svg class="pt-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    [0.25, 0.5, 0.75].forEach(function (f) { h += '<line x1="0" x2="' + W + '" y1="' + (H * f) + '" y2="' + (H * f) + '" stroke="rgba(255,255,255,.06)"/>' });
    series.forEach(function (s, k) { if (s.length < 2) return; h += '<polyline fill="none" stroke="' + colors[k] + '" stroke-width="3" vector-effect="non-scaling-stroke" points="' + s.map(function (v, i) { return P(i, v) }).join(' ') + '"/>' });
    if (mark != null && mark >= 0 && mark <= n) { var x = (mark / n * (W - 10) + 5).toFixed(1); h += '<line x1="' + x + '" x2="' + x + '" y1="0" y2="' + H + '" stroke="#ffd23f" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>' }
    return h + '</svg>';
  }
  function init(D) {
    if (D.port) return D.port;
    var M = D.money || {}, p = { assets: [], debts: [], snaps: [], set: { monthly: (D.goal && D.goal.mo) || 0, target: 1000000, expenses: 10000, age: 0, extra: 0, price: 1000000, dep: 20 } };
    (M.assets || []).forEach(function (a) { p.assets.push({ n: a.n, cat: a.qz || /saving/i.test(a.n) ? 'bank' : a.mtag === 'grat' ? 'ret' : 'other', v: +a.v || 0, r: a.qz ? 2 : 0, mtag: a.mtag, qz: a.qz }) });
    (M.debts || []).forEach(function (a) { p.debts.push({ n: a.n, cat: /card/i.test(a.n) ? 'card' : /car/i.test(a.n) ? 'car' : /mortgage/i.test(a.n) ? 'mort' : /loan/i.test(a.n) ? 'loan' : 'other', bal: +a.v || 0, rate: +a.rate || (/card/i.test(a.n) ? 36 : 0), pay: +a.pay || 0 }) });
    return (D.port = p);
  }
  // Ivory Gold look (Sam's approved reference, 13 Dec 2026): allocation by type, then my properties as cards
  function apieIvory(p) {
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
    var G = { prop: 'Real Estate', land: 'Real Estate', shares: 'Shares / Funds', inv: 'Shares / Funds', crypto: 'Shares / Funds', bank: 'Cash & Savings', ret: 'Cash & Savings' }, C = { 'Real Estate': '#2ECC71', 'Shares / Funds': '#4F8EF7', 'Cash & Savings': '#D9C46A', 'Other Assets': '#C9932E' };
    var sums = {}, tot = 0; p.assets.forEach(function (a) { var v = +a.v || 0; if (v <= 0) return; var g = G[a.cat] || 'Other Assets'; sums[g] = (sums[g] || 0) + v; tot += v });
    if (!tot) return '';
    var L = ['Real Estate', 'Shares / Funds', 'Cash & Savings', 'Other Assets'].filter(function (g) { return sums[g] }).map(function (g) { return { n: g, v: sums[g], c: C[g] } });
    var R = 70, r = 46, cx = 90, cy = 90, a0 = -Math.PI / 2, paths = '';
    L.forEach(function (x) { var f = x.v / tot, a1 = a0 + f * Math.PI * 2, big = f > 0.5 ? 1 : 0, P = function (rr, a) { return (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2) };
      paths += f >= 0.9999 ? '<circle cx="90" cy="90" r="' + ((R + r) / 2) + '" fill="none" stroke="' + x.c + '" stroke-width="' + (R - r) + '"/>' : '<path d="M ' + P(R, a0) + ' A ' + R + ' ' + R + ' 0 ' + big + ' 1 ' + P(R, a1) + ' L ' + P(r, a1) + ' A ' + r + ' ' + r + ' 0 ' + big + ' 0 ' + P(r, a0) + ' Z" fill="' + x.c + '"/>'; a0 = a1 });
    var fk = function (v) { return v >= 1e6 ? (v / 1e6).toFixed(2).replace(/0$/, '') + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v)) };
    var h = '<div class="h2" style="margin-top:16px;font-size:18px">Asset Allocation</div><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:6px"><svg class="ds-alloc" viewBox="0 0 180 180" style="width:150px;height:150px;flex:none" data-nolt>' + paths + '<text x="90" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" opacity=".75">AED</text><text x="90" y="101" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">' + fk(tot) + '</text><text x="90" y="118" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">Assets</text></svg>' +
      '<div style="flex:1;min-width:170px">' + L.map(function (x) { var pc = x.v / tot * 100; return '<div style="display:flex;align-items:center;gap:10px;margin:8px 0;font-size:14px"><i style="width:12px;height:12px;border-radius:50%;background:' + x.c + ';flex:none" data-nolt></i><span style="flex:1">' + x.n + '</span><b>' + (pc > 0 && pc < 1 ? '<1' : Math.round(pc)) + '%</b></div>' }).join('') + '</div></div>';
    var props = p.assets.filter(function (a) { return a.cat === 'prop' || a.cat === 'land' });
    if (props.length) h += '<div class="h2" style="margin-top:18px;font-size:18px">My Properties (' + props.length + ')</div>' + props.map(function (a) {
      var g = a.op ? (a.v - a.op) / a.op * 100 : null, off = a.kind === 'off';
      return '<div class="ds-prop" role="button" tabindex="0" data-ivp="' + p.assets.indexOf(a) + '" style="cursor:pointer" title="Open this property"><span class="ds-pimg" aria-hidden="true"></span><div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:15px">' + esc(a.n || 'Property') + '</b>' + (off ? '<span class="ds-chip">Off-plan</span>' : a.kind === 'rent' ? '<span class="ds-chip ds-chip-g">Rented</span>' : '') + '</div>' +
        (a.ho ? '<small class="sub">Handed over ' + esc(String(a.ho).slice(0, 10)) + '</small>' : off ? '<small class="sub">Under construction</small>' : '') +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:2px"><b style="font-size:16px">AED ' + Math.round(a.v).toLocaleString('en-US') + '</b>' + (g != null ? '<small style="font-weight:800;color:' + (g >= 0 ? '#2FA36F' : '#E0505A') + '">' + (g >= 0 ? '▲ +' : '▼ ') + g.toFixed(1) + '%</small>' : '') + '</div><small class="sub" style="display:block;margin-top:2px;opacity:.75">Tap to open this property ›</small></div></div>' }).join('');
    return h;
  }
  // tap a property card → jump to its row in "What I own" to edit the value or ✕ remove it (Sam, 13 Dec 2026)
  // tap a property card → open the Properties tab on that property to edit, remove or add (Sam, 13 Dec 2026)
  if (!window.__ivpTap) { window.__ivpTap = 1; var ivp = function (e) { var c = e.target && e.target.closest && e.target.closest('[data-ivp]'); if (!c || (e.type === 'keydown' && e.key !== 'Enter')) return; e.preventDefault(); var i = c.getAttribute('data-ivp');
    try { var D0 = window.PLK && PLK.getD && PLK.getD(); if (D0) { D0.ui = D0.ui || {}; D0.ui.v_prop = 'land' } } catch (x) {} if (window.PLGOPORT) PLGOPORT('prop'); var n = 0; (function wait() { var row = document.querySelector('[data-pai="' + i + '"]'); if (row && row.classList.contains('lc-h')) { var mb = row.parentElement && [].filter.call(row.parentElement.children, function (x) { return x.classList.contains('lc-btn') })[0]; if (mb) mb.click(); row.classList.remove('lc-h') } if (row) { var hc = row.closest('.hcol'); if (hc && !hc.classList.contains('hopen')) { var hmb = hc.querySelector('.hmore'); if (hmb) hmb.click(); else hc.classList.add('hopen') } } if (row) { var dt = row.parentElement; while (dt) { if (dt.tagName === 'DETAILS' && !dt.open) dt.open = true; dt = dt.parentElement } } if (row && row.offsetParent && !(n < 6)) { setTimeout(function () { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.style.transition = 'box-shadow .3s'; row.style.boxShadow = '0 0 0 2px #ffd23f'; setTimeout(function () { row.style.boxShadow = '' }, 2600) }, 150); return } if (++n < 50) setTimeout(wait, 100) })() };
    document.addEventListener('click', ivp); document.addEventListener('keydown', ivp) }
  // 🥧 what makes up 100% of what I own: one slice per property / asset (Sam, 10 Dec 2026)
  function apie(p) {
    return apieIvory(p);
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
    var L = p.assets.filter(function (a) { return +a.v > 0 }).map(function (a) { return { n: a.n || 'Asset', v: +a.v, ic: (CAT[a.cat] || ['📦'])[0] } }).sort(function (a, b) { return b.v - a.v });
    var tot = L.reduce(function (t, a) { return t + a.v }, 0); if (!tot || L.length < 1) return '';
    if (L.length > 8) { var rest = L.slice(7).reduce(function (t, a) { return t + a.v }, 0); L = L.slice(0, 7).concat([{ n: 'Others (' + (L.length - 7) + ')', v: rest, ic: '📦' }]) }
    var C = ['#ffd23f', '#5aa0ff', '#3ce6d2', '#ff8fb0', '#b48cff', '#ff9f43', '#7cf29c', '#9fb2cf'], R = 70, r = 44, cx = 90, cy = 90, a0 = -Math.PI / 2, paths = '';
    L.forEach(function (x, i) { var f = x.v / tot, a1 = a0 + f * Math.PI * 2, big = f > 0.5 ? 1 : 0, P = function (rr, a) { return (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy + rr * Math.sin(a)).toFixed(2) };
      paths += f >= 0.9999 ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((R + r) / 2) + '" fill="none" stroke="' + C[i % 8] + '" stroke-width="' + (R - r) + '"/>' : '<path d="M ' + P(R, a0) + ' A ' + R + ' ' + R + ' 0 ' + big + ' 1 ' + P(R, a1) + ' L ' + P(r, a1) + ' A ' + r + ' ' + r + ' 0 ' + big + ' 0 ' + P(r, a0) + ' Z" fill="' + C[i % 8] + '" stroke="#0b1222" stroke-width="1.5"/>'; a0 = a1 });
    var fmtK = function (v) { return v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v)) };
    return '<div class="sub" style="margin-top:14px;font-weight:700">🥧 What makes up my 100%</div><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:6px"><svg viewBox="0 0 180 180" style="width:150px;height:150px;flex:none">' + paths + '<text x="90" y="86" text-anchor="middle" font-size="13" fill="#9FB2CF">I own</text><text x="90" y="104" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">' + fmtK(tot) + '</text></svg>' +
      '<div style="flex:1;min-width:170px">' + L.map(function (x, i) { var pc = x.v / tot * 100; return '<div style="display:flex;align-items:center;gap:8px;margin:5px 0;font-size:13px"><i style="width:11px;height:11px;border-radius:3px;background:' + C[i % 8] + ';flex:none"></i><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff">' + x.ic + ' ' + esc(x.n) + '</span><b style="color:' + C[i % 8] + '">' + (pc >= 10 ? Math.round(pc) : pc.toFixed(1)) + '%</b><small style="color:#9FB2CF;width:46px;text-align:right">' + fmtK(x.v) + '</small></div>' }).join('') + '</div></div>';
  }
  function sums(p) {
    p = p || {}; p.assets = p.assets || []; p.debts = p.debts || [];   // a brand-new member has no portfolio yet
    var a = 0, l = 0, wr = 0, gain = 0; p.assets.forEach(function (x) { var f = shr(x), xv = (+x.v || 0) * f; if (x.op) gain += (x.v - x.op) * f; a += xv; wr += xv * (+x.r || 0); if (CAT[x.cat] && CAT[x.cat][2]) l += xv });   // 👥 my share only
    var d = p.debts.reduce(function (s, x) { return s + (debtNow(x) || 0) }, 0);
    var dl = p.debts.map(function (x) { return { b: debtNow(x) || 0, i: (+x.rate || 0) / 1200, pay: x.cat === 'card' ? 0 : (+x.pay || 0) } }).filter(function (x) { return x.b > 0 });
    return { a: a, d: d, nw: a - d, liq: l, r: a ? wr / a : 5, gain: gain, dl: dl };
  }
  function snap(p, k) {
    var s = sums(p), td = new Date().toISOString().slice(0, 10), last = p.snaps[p.snaps.length - 1];
    if (last && last.d === td) { last.a = s.a; last.b = s.d } else p.snaps.push({ d: td, a: s.a, b: s.d });
    if (p.snaps.length > 400) p.snaps.splice(0, p.snaps.length - 400);
  }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function ym(m) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m); return MON[d.getMonth()] + ' ' + d.getFullYear() }
  function away(m) { var y = Math.floor(m / 12), r = m % 12; return '~' + (y ? y + ' year' + (y > 1 ? 's' : '') : '') + (y && r ? ' ' : '') + (r ? r + ' month' + (r > 1 ? 's' : '') : '') + ' away' }
  function grow(v0, c, r, months) { v0 = +v0 || 0; c = +c || 0; r = +r || 0; var out = [v0], v = v0, m = r / 100 / 12; for (var i = 0; i < months; i++) { v = v * (1 + m) + c; out.push(v) } return out }
  // net worth over time (audit M2, 19 Dec 2026): assets grow at their return with the monthly saving; each loan shrinks by its own payment and interest,
  // and a paid-off loan's payment then goes to savings. Card balances stay as they are.
  function nwPath(s, c, months, stop) { c = +c || 0; var A = +s.a || 0, m = (+s.r || 0) / 1200, L = (s.dl || []).map(function (x) { return { b: x.b, i: x.i, pay: x.pay } }), out = [];
    var D0 = function () { return L.reduce(function (t, x) { return t + x.b }, 0) }; out.push(A - D0()); if (stop && out[0] >= stop) return { out: out, n: 0 };
    for (var k = 1; k <= months; k++) { var fr = 0; L.forEach(function (x) { if (x.b <= 0) { fr += x.pay; return } if (x.pay > 0) { x.b = x.b * (1 + x.i) - x.pay; if (x.b <= 0) { fr += -x.b; x.b = 0 } } }); A = A * (1 + m) + c + fr; var nw = A - D0(); out.push(nw); if (stop && nw >= stop) return { out: out, n: k } }
    return { out: out, n: -1 } }
  function nwUntil(s, c, goal) { if (!(isFinite(+goal))) return -1; var r = nwPath(s, c, 1200, +goal); return r.n }
  function nwGrow(s, c, months) { return nwPath(s, c, Math.max(0, months | 0)).out }
  function until(v0, c, r, goal) { v0 = +v0 || 0; c = +c || 0; r = +r || 0; goal = +goal; if (!isFinite(goal)) return -1; var v = v0, m = r / 100 / 12; for (var i = 0; i < 1200; i++) { if (v >= goal) return i; v = v * (1 + m) + c } return -1 }

  // ---------- countdowns: each projection as a date (Sam, 5 Dec 2026: Future section + countdown on the wheel) ----------
  var PV = { mile: ['🏁', 'My number'], dep: ['🏠', 'Property deposit'], dbl: ['✖️2', 'Double my net worth'], plan: ['🎯', 'My goal'], debt: ['🔓', 'Debt-free'], fire: ['🏖️', 'My retirement goal'], phone: ['📱', 'Phone-number goal'], fun: ['🌪️', 'My wealth funnel'] };
  function phoneT(S) {
    var ph0 = S.phone; if (!ph0) { try { ph0 = (JSON.parse(localStorage.getItem('pl_s') || '{}').ph) || '' } catch (e) { ph0 = '' } }
    var dg = String(ph0 || '').replace(/\D/g, ''); if (/^00/.test(dg)) dg = dg.slice(2);
    return { ph: ph0 || '', T: +(dg.replace(/^(971|91|977|92|880|44|1|20|63|234|7|86)(?=\d{8,})/, '').replace(/^0+/, '')) || 0 };
  }

  // My retirement goal (Sam, 5 Dec 2026): retire when BOTH are true:
  // 1) recurring (passive) income covers monthly expenses, 2) net worth (own − owe) reaches My number.
  function retire(p, xtra) {
    var S = p.set, s = sums(p); s.nw += +xtra || 0; var mn = money(p), mo = +S.monthly || 0, y = (S.yld == null ? 6 : +S.yld) / 100;
    var out = Math.max(0, mn.out - (mn.ovr || 0) - p.debts.reduce(function (t, d) { return t + (+d.pay || 0) }, 0)), pas = mn.pas, T = +S.target > 0 ? +S.target : out * 12 * 25;
    var m1 = pas >= out ? 0 : (mo * y > 0 ? Math.ceil((out - pas) / (mo * y / 12)) : -1); if (m1 > 1200) m1 = -1;
    var m2 = nwUntil(s, mo, T);
    if (!(+S.target > 0) && m2 > 0 && window.PLM) { var Ti = Math.round(T * Math.pow(1 + PLM.infl({ port: p }) / 100, m2 / 12)); var m3 = nwUntil(s, mo, Ti); if (m3 > 0) { T = Ti; m2 = m3 } }   // freedom number in future money (3% inflation)
    var m = (m1 < 0 || m2 < 0) ? -1 : Math.max(m1, m2);
    return { out: out, pas: pas, T: T, nw: s.nw, m1: m1, m2: m2, m: m, y: y * 100, tset: +S.target > 0, p1: out ? Math.min(1, pas / out) : 1, p2: T ? Math.max(0, Math.min(1, s.nw / T)) : 0 };
  }
  function pinInfo(D, v) {
    var p = init(D), S = p.set, s = sums(p), m = -1, pct = 0, mo = +S.monthly || 0;
    v = v || S.pin || 'mile';
    if (v === 'mile') { if (+S.target > 0) { m = nwUntil(s, mo, S.target); pct = s.nw / S.target } }
    else if (v === 'dep') { var need = S.price * S.dep / 100 + S.price * 0.04; m = until(s.liq, mo, 2, need); pct = need ? s.liq / need : 0 }
    else if (v === 'dbl') { if (s.nw > 0) { m = nwUntil(s, mo, s.nw * 2); pct = 0.5 } }
    else if (v === 'plan') { var gy = (D.goal && +D.goal.year) || new Date().getFullYear() + 3; m = Math.max(0, (gy - new Date().getFullYear()) * 12 + (11 - new Date().getMonth())); pct = S.target ? s.nw / S.target : 0 }
    else if (v === 'debt') { var tb = s.d, pays = p.debts.reduce(function (a, d) { return a + d.pay }, 0), wr = tb ? p.debts.reduce(function (a, d) { return a + d.bal * d.rate }, 0) / tb : 0; if (tb) { m = payoff(tb, wr, pays + (S.extra || 0)).n; var b0 = p.debts.reduce(function (a, d) { return a + (d.base || d.bal) }, 0); pct = b0 ? 1 - tb / b0 : 0 } else { m = 0; pct = 1 } }
    else if (v === 'fire') { var rt = retire(p); m = rt.m; pct = Math.min(rt.p1, rt.p2) }
    else if (v === 'phone') { var T = phoneT(S).T; if (T) { m = nwUntil(s, mo, T); pct = s.nw / T } }
    else if (v === 'fun') { var fs = fnSim(D, p); m = fs.hit; pct = fs.T ? s.nw / fs.T : 0 }
    var when = null; if (m >= 0) { when = new Date(); when.setHours(0, 0, 0, 0); when.setDate(1); when.setMonth(when.getMonth() + m) }
    return { v: v, ic: PV[v][0], name: PV[v][1], m: m, when: when, pct: Math.max(0, Math.min(1, pct || 0)) };
  }
  function cdParts(when) {
    var now = new Date(), ms = Math.max(0, when - now), z = function (n) { return (n < 10 ? '0' : '') + n };
    // calendar years, months and days left, then the time left today
    var a = new Date(now.getFullYear(), now.getMonth(), now.getDate()), y = when.getFullYear() - a.getFullYear(), mo = when.getMonth() - a.getMonth(), d = when.getDate() - a.getDate();
    if (d < 0) { mo--; d += new Date(when.getFullYear(), when.getMonth(), 0).getDate() }
    if (mo < 0) { y--; mo += 12 }
    var left = ms % 864e5, h = Math.floor(left / 36e5), mi = Math.floor(left / 6e4) % 60, se = Math.floor(left / 1e3) % 60;
    if (h || mi || se) { if (d > 0) d--; else if (mo > 0) { mo--; d = new Date(when.getFullYear(), when.getMonth(), 0).getDate() - 1 } else if (y > 0) { y--; mo = 11; d = 30 } }
    if (ms <= 0) { y = mo = d = 0 }
    return { y: Math.max(0, y), mo: Math.max(0, mo), d: Math.max(0, d), h: z(h), m: z(mi), s: z(se), done: ms <= 0, ymd: Math.max(0, y) + 'y ' + Math.max(0, mo) + 'm ' + Math.max(0, d) + 'd' };
  }
  // ---------- Wealth funnel (Sam, 6 Dec 2026): commission in at the top → split → property multiplies → my number ----------
  // Split per Sam's own rule (book ch. 27): 50% invest (40% property, 10% shares/crypto/business), 20% living, 10% savings, 10% me, 10% family.
  var FSPL = [['prop', '🏠', 'Property', 40, '#ffd23f'], ['oth', '📈', 'Shares, crypto, business', 10, '#3ce6d2'], ['sav', '🏦', 'Savings', 10, '#5aa0ff'], ['me', '🎓', 'Invest in me', 10, '#b48cff'], ['fam', '👨‍👩‍👧', 'Family', 10, '#ff8fb0'], ['liv', '🧾', 'Living costs', 20, '#9FB2CF'], ['fun', '🎁', 'Personal / treats', 0, '#ff9f5a']];
  var LCUR = { ne: 'NPR', hi: 'INR', ur: 'PKR', ar: 'AED', en: 'AED' };
  function fnSet(D, p) {
    var S = p.set, F = S.fn = S.fn || {}, pl = D.plan || {};
    // each member starts from their own income; only agents start from their commission target (Sam, 6 Dec 2026)
    var ag = pl.pro === 'realestate' || pl.pro === 'sales', mi = ((D.money && D.money.inc) || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0), own = ((+S.earned || 0) + (+S.otherin || 0)) * 12 || mi * 12;
    if (F.inc == null || (!F.incSet && !ag && F.inc === 600000)) F.inc = ag ? (+pl.target || own) : own;
    if (!F.incSet && !F.inc && own) F.inc = own;
    if (F.ig == null) F.ig = 10; if (F.pa == null) F.pa = 7; if (F.ry == null) F.ry = 6; if (F.or == null) F.or = 10; if (F.sr == null) F.sr = 3;
    if (F.up == null) F.up = 1200000; if (F.yr == null) F.yr = 2030; if (F.pp == null) F.pp = 40;
    F.sp = F.sp || {}; FSPL.forEach(function (x) { if (F.sp[x[0]] == null) F.sp[x[0]] = x[3] });
    return F;
  }
  function fnTarget(p) { var S = p.set; if (+S.target > 0) return +S.target; var T = phoneT(S).T || 1000000, F = S.fn || {}, L = (window.PLLANG && PLLANG.get()) || 'en', c = F.cur || LCUR[L] || 'AED', r = FX && FX[c]; return c !== 'AED' && r ? T / r : T }
  // each asset's own future (Sam, 6 Dec 2026): it keeps growing at its %, rents out from a year, and is sold ("recycled") in a year;
  // the sale money (principal + profit) goes back into new property and other investments by the same split
  var FREC = { prop: 7, land: 7, shares: 10, crypto: 10, inv: 10, biz: 10, gold: 10 };
  // what each kind of asset pays you (Sam, 6 Dec 2026): [growth label, income label, income-from label]
  var FLAB = { prop: ['Value grows %/yr', 'Net rent % of price paid (Dubai ~6)', 'Rent from'], land: ['Value grows %/yr', 'Rent %/yr', 'Rent from'], bank: ['Interest %/yr', 'Profit / bonus %/yr', 'Paid from'],
    shares: ['Price grows %/yr', 'Dividend / bonus %/yr', 'Paid from'], crypto: ['Price grows %/yr', 'APR % (lending, staking)', 'APR from'], gold: ['Price grows %/yr', 'Lease APR %', 'APR from'],
    inv: ['Value grows %/yr', 'Payout %/yr', 'Paid from'], biz: ['Value grows %/yr', 'Profit share %/yr', 'Paid from'], ret: ['Grows %/yr', 'Payout %/yr', 'Paid from'],
    watch: ['Value grows %/yr', 'Rental / lending %', 'From'], car: ['Value change %/yr', 'Rental income %/yr', 'From'], other: ['Value grows %/yr', 'Income %/yr', 'From'] };

  // 📸 shares from a broker screenshot (Sam, 12 Dec 2026): read on the phone (Tesseract), checked by you, then added or updated.
  // Dividends from each company's recent payout history (annual AED per share), turned into a yield at today's price.
  var DIVS = { SALIK: [0.21, 'Salik paid about AED 0.21 a share over the last 12 months (twice a year)'], DTC: [0.12, 'Dubai Taxi paid about AED 0.12 a share for 2025; the 2026 interim was deferred'], DEWA: [0.124, 'DEWA pays AED 0.124 a share a year (6.2 fils twice a year)'], AMLAK: [0, 'Amlak paid a one-off AED 0.49 in 2026, its first since 2008: not counted as regular income'] };
  function divOf(n) { var k = String(n || '').toUpperCase().replace(/[^A-Z]/g, ''); return DIVS[k] || null }
  function parseHold(text) {   // a broker app screenshot (holdings list) read on the phone: name, shares, price; columns may come out in any order

  var L = String(text || '').split(/\n+/).map(function (l) { return l.trim() }).filter(Boolean);
  var fixN = function (t) { return +String(t).replace(/[Oo]/g, '0').replace(/[Il|]/g, '1').replace(/[Ss]/g, '5').replace(/[^\d.]/g, '') || 0 };
  var bad = /^(stocks?|shares?|portfolio|holdings?|total|nav|equity|equities|my stocks|investments?|cash)$/i, used = {}, H = [], M = [];
  L.forEach(function (l, i) {
    var q = l.match(/([0-9A-Za-z][\d,OoSsIl]*)\s*(shares?|units?|qty)\b/i);
    if (q) {
      var nm = ''; for (var j = i; j >= Math.max(0, i - 2) && !nm; j--) { var t = (j === i ? l.slice(0, q.index) : L[j]).replace(/[^A-Za-z0-9 &.\-]/g, ' ').replace(/\b\d[\d,.]*\b/g, ' ').replace(/\s+/g, ' ').trim(); var w = t.split(' ').filter(function (x) { return /[A-Za-z]{2,}/.test(x) && !bad.test(x) && !/^(of|nav)$/i.test(x) }); if (w.length && !used[j + ':' + w.join(' ')]) { nm = w.join(' '); used[j + ':' + nm] = 1 } }
      var qs = q[1]; if (/^[A-Za-z]/.test(qs)) qs = qs.slice(/^[A-Z][^\dOoSsIl]/.test(qs) ? 1 : 0);
      H.push({ n: nm, q: fixN(qs) });
    }
    if (/%/.test(l)) return;
    var re = /(\d{1,3}(?:,\d{3})+|\d+)\.(\d{1,4})/g, m; while ((m = re.exec(l))) M.push(+(m[1].replace(/,/g, '') + '.' + m[2]));
  });
  var P = []; for (var k = 0; k + 1 < M.length; k++) { if (M[k + 1] <= M[k]) { P.push([M[k], M[k + 1]]); k++ } }
  var n = Math.max(H.length, P.length), out = [];
  for (var i = 0; i < n; i++) { var h = H[i] || { n: '', q: 0 }, p = P[i], q = h.q, pr = 0;
    if (p) { pr = p[1]; var qc = p[0] / p[1]; if (Math.abs(qc - Math.round(qc)) < 0.06 * Math.max(1, qc / 100)) q = Math.round(qc); else if (!q) q = Math.round(qc) }
    if (q || pr) out.push({ n: h.n, q: q, p: pr }) }
  return out;
}

  function ocrShot(files, cb, prog) {
    var go = function () { var out = [], i = 0, next = function () { if (i >= files.length) return cb(out.join('\n')); var f = files[i++]; prog && prog('Reading screenshot ' + i + ' of ' + files.length + '…'); Tesseract.recognize(f, 'eng').then(function (r) { out.push(String((r && r.data && r.data.text) || '')); next() }).catch(function () { next() }) }; next() };
    if (window.Tesseract) return go(); var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js'; sc.onload = go; sc.onerror = function () { cb('', 1) }; document.head.appendChild(sc);
  }
  function shEsc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function shotReview(p, rows, put) {
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(3,8,20,.82);display:flex;align-items:center;justify-content:center;padding:12px';
    var draw = function () {
      o.innerHTML = '<div class="card" style="max-width:560px;width:100%;max-height:calc(100dvh - 24px);overflow:auto;margin:0"><div class="h2">📸 Check your shares</div><p class="sub">I read ' + rows.length + ' holding' + (rows.length === 1 ? '' : 's') + ' from your screenshot. Fix any name or number, untick what you don\'t want, then add. Dividends are filled in from each company\'s recent payout history where I know it; type your own if you know better.</p>' +
        rows.map(function (r, i) { var d = divOf(r.n); return '<div style="border:1px solid rgba(243,220,151,.25);border-radius:12px;padding:8px 10px;margin:8px 0"><label class="row" style="gap:8px;align-items:center;margin:0 0 6px"><input type="checkbox" data-sk="' + i + '"' + (r.off ? '' : ' checked') + '><input class="in" data-sf="n" data-si="' + i + '" value="' + shEsc(r.n || '') + '" placeholder="Company name" style="margin:0"></label>' +
          '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px"><label class="lbl" style="margin:0">Shares<input class="in" type="number" data-sf="q" data-si="' + i + '" value="' + (r.q || '') + '" style="margin:2px 0 0"></label><label class="lbl" style="margin:0">Price (AED)<input class="in" type="number" step="0.01" data-sf="p" data-si="' + i + '" value="' + (r.p || '') + '" style="margin:2px 0 0"></label><label class="lbl" style="margin:0">Dividend a share / yr<input class="in" type="number" step="0.001" data-sf="d" data-si="' + i + '" value="' + (r.d != null ? r.d : d ? d[0] : '') + '" placeholder="0" style="margin:2px 0 0"></label></div>' +
          '<small class="sub" style="display:block;margin-top:4px">Worth AED ' + fmt(Math.round((+r.q || 0) * (+r.p || 0))) + ((r.d != null ? +r.d : d ? d[0] : 0) > 0 && +r.p ? ' · pays about AED ' + fmt(Math.round((+r.q || 0) * (r.d != null ? +r.d : d[0]))) + ' a year (' + ((r.d != null ? +r.d : d[0]) / r.p * 100).toFixed(1) + '%)' : '') + (d && r.d == null ? '<br>ℹ️ ' + shEsc(d[1]) : '') + '</small></div>' }).join('') +
        '<button class="btn full" id="shok" style="margin-top:8px">✅ Add to my assets</button><button class="btn ghost full sm" id="shno" style="margin-top:6px">Cancel</button><p class="sub" style="font-size:11.5px;margin-top:8px">The screenshot was read on your phone and is not saved or uploaded. Dividends are a guide from past payouts, not a promise.</p></div>';
      [].forEach.call(o.querySelectorAll('[data-sf]'), function (e) { e.onchange = function () { var r = rows[+e.getAttribute('data-si')], f = e.getAttribute('data-sf'); r[f] = f === 'n' ? e.value.trim() : e.value === '' ? (f === 'd' ? undefined : 0) : +e.value; setTimeout(draw, 0) } });
      [].forEach.call(o.querySelectorAll('[data-sk]'), function (e) { e.onchange = function () { rows[+e.getAttribute('data-sk')].off = !e.checked } });
      o.querySelector('#shno').onclick = function () { o.remove() };
      o.querySelector('#shok').onclick = function () { var at = new Date().toLocaleDateString('en-CA'), n = 0;
        rows.forEach(function (r) { if (r.off || !r.n || !(+r.q > 0) || !(+r.p > 0)) return; var d = r.d != null ? +r.d : (divOf(r.n) || [0])[0], v = Math.round(r.q * r.p), dy = d > 0 ? Math.round(d / r.p * 1000) / 10 : 0;
          var ex = p.assets.filter(function (a) { return a.cat === 'shares' && String(a.n).toLowerCase() === r.n.toLowerCase() })[0];
          if (ex) { ex.v = v; ex.sh = { q: +r.q, p: +r.p, cur: 'AED', paid: (ex.sh && ex.sh.paid) || 0, at: at }; if (dy) ex.dy = dy; else if (r.d != null) delete ex.dy }
          else { var a = { n: r.n, cat: 'shares', v: v, op: 0, r: DEF.shares, sh: { q: +r.q, p: +r.p, cur: 'AED', paid: 0, at: at } }; if (dy) a.dy = dy; p.assets.push(a) }
          n++ });
        o.remove(); if (n) put() };
    };
    draw(); document.body.appendChild(o);
  }
  function fnPlan(a, F, y0) {
    var fp = a.fp || {}, g = a.land ? +a.land.g || +a.r || 0 : +a.r || 0;
    var dr = +a.dy > 0 ? +a.dy : a.cat === 'prop' ? (+F.ry || 0) : a.cat === 'land' ? 3 : 0, ds = a.cat === 'prop' || +a.dy > 0 ? y0 : y0 + 1, dy = FREC[a.cat] ? y0 + FREC[a.cat] : 0;
    return { g: g, ry: fp.ry != null ? +fp.ry : dr, rs: fp.rs != null ? +fp.rs : ds, sy: fp.sy != null ? +fp.sy : dy };
  }
  function fnSim(D, p) {
    var F = fnSet(D, p), s = sums(p), y0 = new Date().getFullYear(), T = fnTarget(p), sp = F.sp, ivs = (+sp.prop || 0) + (+sp.oth || 0) || 1;
    var AS = p.assets.map(function (a) { var pl = fnPlan(a, F, y0); return { v: (+a.v || 0) * shr(a), g: pl.g, ry: pl.ry, rs: pl.rs, sy: pl.sy, u: a.cat === 'prop' || a.cat === 'land' ? 1 : 0 } });
    var olNow = F.ol !== false && window.PLAN && PLAN.olMonth ? Math.max(0, PLAN.olMonth(D, new Date().toISOString().slice(0, 7))) * 12 : 0;
    var nU = AS.reduce(function (t, x) { return t + x.u }, 0), r0 = AS.reduce(function (t, x) { return t + (x.rs <= y0 ? x.v * x.ry / 100 : 0) }, 0);
    var NB = 0, OB = 0, SB = 0, D0 = s.d, rows = [{ y: y0, inc: 0, nw: s.nw, u: nU, rent: r0 + olNow, sold: [] }], hit = -1, free = -1, out = money(p).out;
    var mo0 = new Date().getMonth(), part = (12 - mo0) / 12;
    for (var t = 1; t <= 60; t++) {
      var yr = y0 + t - 1, f = t === 1 ? part : 1, OL = F.ol !== false && window.PLAN && PLAN.olYear ? Math.max(0, PLAN.olYear(D, yr)) * f : 0, I = F.inc * Math.pow(1 + F.ig / 100, t - 1) * f + OL;
      var rentA = 0, sale = 0, uA = 0, sold = [];
      AS.forEach(function (x, i) { if (!x.v) return; rentA += x.rs <= yr ? x.v * x.ry / 100 * f : 0; x.v = x.v * (1 + x.g / 100 * f); if (x.sy && x.sy === yr) { sale += x.v * 0.98; sold.push(p.assets[i].n); x.v = 0 } else uA += x.u });
      var back = rentA + sale, rentN = NB * F.ry / 100 * f;
      NB = NB * (1 + F.pa / 100 * f) + rentN + I * sp.prop / 100 + back * (+sp.prop || 0) / ivs;
      OB = OB * (1 + F.or / 100 * f) + I * sp.oth / 100 + back * (+sp.oth || 0) / ivs;
      SB = SB * (1 + F.sr / 100 * f) + I * sp.sav / 100;
      var Av = AS.reduce(function (t2, x) { return t2 + x.v }, 0), nw = Av + NB + OB + SB - D0, up = F.up * Math.pow(1 + F.pa / 100, t), u = uA + Math.floor(NB / (up * Math.max(10, F.pp) / 100) + 0.0001);
      // passive income at the end of this year: asset rents + rent on new property + online income (a full year)
      var pas = AS.reduce(function (t2, x) { return t2 + (x.v && x.rs <= yr + 1 ? x.v * x.ry / 100 : 0) }, 0) + NB * F.ry / 100 + (f ? OL / f : 0);
      var prev = rows[rows.length - 1];
      if (hit < 0 && nw >= T) { var m1 = t === 1 ? 0 : (12 - mo0) + 12 * (t - 2), m2 = (12 - mo0) + 12 * (t - 1), fr = prev.nw < T && nw > prev.nw ? (T - prev.nw) / (nw - prev.nw) : 0; hit = m1 + fr * (m2 - m1) }
      if (free < 0 && out > 0 && pas / 12 >= out) free = yr;
      rows.push({ yy: y0 + t, ol: OL, inc: I, nw: nw, nb: NB, ob: OB, sb: SB, u: u, rent: pas, sold: sold });
    }
    // rows[t] is the end of calendar year y0+t-1 (t=1 → end of this year)
    rows.forEach(function (r, i) { r.y = y0 + Math.max(0, i - 1) });
    var when = null; if (hit >= 0) { when = new Date(); when.setHours(0, 0, 0, 0); when.setDate(1); when.setMonth(when.getMonth() + Math.round(hit)) }
    return { F: F, T: T, rows: rows, hit: hit >= 0 ? Math.round(hit) : -1, when: when, free: free, out: out, y0: y0 };
  }
  function fnCard(D, p, k, GT) {
    window.__fnk = { k: k, D: D };
    if (!window.__fnchg) { window.__fnchg = 1; document.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('#fnchg'); if (!t) return; e.preventDefault();
      var z = window.__fnk; if (!z) return; view = 'mile'; z.D.ui = z.D.ui || {}; z.D.ui.v_future = 'proj'; z.k.save(); z.k.go('future');
      setTimeout(function () { var x = document.getElementById('pst'); if (x) { x.scrollIntoView({ behavior: 'smooth', block: 'center' }); x.focus(); x.select && x.select() } }, 300) }) }
    var F = fnSet(D, p), sm = fnSim(D, p), S = p.set, esc = k.esc, L = (window.PLLANG && PLLANG.get()) || 'en';
    // the number follows the screen currency now (Sam, 9 Dec 2026): saved in the main currency, shown in the screen currency
    var cur = window.PLCUR && PLCUR.lab ? PLCUR.lab() : 'AED', R = window.PLCUR && PLCUR.cv ? PLCUR.cv(1) : 1;
    var cv = function (v) { return v * R }, big = function (v) { v = cv(v); var a = Math.abs(v); return cur + ' ' + (a >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M' : a >= 1e4 ? Math.round(v / 1e3) + 'K' : Math.round(v).toLocaleString('en-US')) };
    var full = function (v) { return cur + ' ' + Math.round(cv(v)).toLocaleString('en-US') };
    var rows = sm.rows, now = rows[0], yE = Math.max(sm.y0 + 1, +F.yr || 2030), last = rows[Math.min(rows.length - 1, yE - sm.y0 + 1)];
    var pl = D.plan || {}, got = (pl.deals || []).filter(function (x) { return x.t === 'deal' }).reduce(function (a, x) { return a + (x.parts || (x.rcv ? [{ d: x.rcv, amt: +x.rcvAmt || +x.comm || 0 }] : [])).filter(function (q) { return String(q.d).slice(0, 4) === String(sm.y0) }).reduce(function (t, q) { return t + (+q.amt || 0) }, 0) }, 0);
    var sp = F.sp, tot = FSPL.reduce(function (a, x) { return a + (+sp[x[0]] || 0) }, 0);
    // layers: widths (% of card) narrowing down the funnel
    var L0 = [], add = function (cls, html) { L0.push([cls, html]) };
    var AG = D.plan && (D.plan.pro === 'realestate' || D.plan.pro === 'sales');
    add('fn-rim', '<small>💸 ' + (AG ? 'Commission coming in' : 'Income coming in') + ' · ' + sm.y0 + '</small>' + (F.inc ? '<b>' + full(F.inc) + ' a year</b>' : '<b style="font-size:16px">Add your yearly ' + (AG ? 'commission' : 'income') + ' ⚙️</b>') + (AG ? '<span>' + full(got) + ' received so far this year · ' + Math.round(F.inc ? got / F.inc * 100 : 0) + '%</span>' : '<span>' + (F.inc ? 'from your income in Money and Portfolio' : 'Tap ⚙️ My strategy and numbers below') + '</span>') + (F.ol !== false && rows[2] && rows[2].ol > 0 ? '<span style="color:#3ce6d2">🚀 + online income ' + big(rows[2].ol / 12) + '/mo next year</span>' : ''));
    add('fn-spl', '<small>Every dirham is split the moment it lands</small><div class="fn-chips">' + FSPL.map(function (x) { return '<i style="border-color:' + x[4] + '"><em style="color:' + x[4] + '">' + (+sp[x[0]] || 0) + '%</em> ' + x[1] + ' ' + x[2] + '<br><u>' + big(F.inc * (+sp[x[0]] || 0) / 100) + '</u></i>' }).join('') + '</div><span style="color:#ffd23f">50% to investing: 40% property, 10% shares, crypto and business</span>');
    add('fn-now', '<small>📍 You are here · ' + sm.y0 + '</small><b>' + big(now.nw) + '</b><span>net worth today · 🏠 ' + now.u + ' propert' + (now.u === 1 ? 'y' : 'ies') + '</span><span>passive income ' + big(now.rent / 12) + '/mo</span>');
    for (var y = sm.y0 + 1; y <= yE; y++) {
      var r = rows[y - sm.y0 + 1]; if (!r) break; var x = now.nw > 0 ? r.nw / now.nw : 0;
      add('fn-yr', '<small>' + y + ' · earn ' + big(r.inc) + '</small><b>' + big(r.nw) + '</b><span>🏠 ' + r.u + ' · passive ' + big(r.rent / 12) + '/mo' + (x >= 1.5 ? ' · ×' + x.toFixed(1) : '') + '</span>' + (r.sold && r.sold.length ? '<span style="color:#3ce6d2">🔁 <i style="font-style:normal">Sell and reinvest:</i> <bdi class="notranslate">' + r.sold.map(esc).join(', ') + '</bdi></span>' : ''));
    }
    var after = sm.hit >= 0 ? new Date(sm.when).getFullYear() : 0;
    var rec = rows.filter(function (r) { return r.sold && r.sold.length }).slice(0, 3).map(function (r) { return '<b style="color:#3ce6d2;font-size:13px">' + r.y + '</b> <i style="font-style:normal">sell and reinvest:</i> <bdi class="notranslate">' + r.sold.map(esc).join(', ') + '</bdi>' }).join('<br>');
    add('fn-ph', '<small>🔁 Phase 2 · rent + growth buy the next property</small>' + (rec ? '<span>' + rec + '</span>' : '') + '<span>' + (sm.free > 0 ? 'Passive income alone pays your expenses from <b>' + sm.free + '</b>' : 'Keep multiplying: every unit pays for the next') + '</span>');
    var hit = sm.hit >= 0, pc = Math.max(0, Math.min(1, now.nw / sm.T));
    var spout = '<small>🏁 My number</small><b class="fn-t">' + full(sm.T) + '</b>' +
      (hit ? '<div class="fn-cd"><span><b id="fnc_y">0</b>y</span><span><b id="fnc_m">0</b>m</span><span><b id="fnc_d">0</b>d</span><span id="fnc_t">00:00:00</span></div><span>' + (sm.hit ? 'Your future worth reaches it in <b>' + ym(sm.hit) + '</b>' : 'Reached! 🎉') + '</span>'
        : '<span>Not reached in 60 years with this plan. Raise income or the property share.</span>') +
      '<div class="gmb" style="height:8px;margin:6px auto 0;width:80%"><i style="width:' + (pc * 100).toFixed(2) + '%;background:#ffd23f"></i></div><span>' + (pc * 100).toFixed(pc < 0.01 ? 3 : 1) + '% there</span>';
    spout += '<a href="#" id="fnchg" style="display:block;margin-top:8px;color:#ffd23f;font-weight:800;font-size:13px">✏️ Change my number</a>';
    var n = L0.length, W = function (i) { return 100 - (100 - 62) * i / n };
    var html = '<div class="fn"><div class="h2" style="text-align:center">🌪️ My wealth funnel</div><p class="sub" style="text-align:center">' + (D.plan && (D.plan.pro === 'realestate' || D.plan.pro === 'sales') ? 'Commission' : 'Your income') + ' goes in at the top. 50% is invested, rent and growth are put back in, and your property count multiplies all the way down to your number.</p><div class="fn-f">' +
      '<div class="fn-drop" aria-hidden="true"><i>🪙</i><i>💵</i><i>🏠</i><i>🪙</i><i>💵</i></div>' +
      L0.map(function (l, i) { var a = W(i), b = W(i + 1), d = (a - b) / 2 / a * 100; return '<div class="fn-l ' + l[0] + '" style="width:' + a + '%;clip-path:polygon(0 0,100% 0,' + (100 - d) + '% 100%,' + d + '% 100%);padding-left:' + (d + 3) + '%;padding-right:' + (d + 3) + '%">' + l[1] + '</div>' }).join('') +
      '<div class="fn-sp">' + spout + '</div></div>' +
      (tot !== 100 ? '<p class="sub" style="color:#ff8fb0;text-align:center">Your split adds up to ' + tot + '%. Make it 100%.</p>' : '') +
      '<div class="fn-sum"><div><small>Worth in ' + yE + '</small><b>' + big(last.nw) + '</b></div><div><small>Properties in ' + yE + '</small><b>🏠 ' + last.u + '</b></div><div><small>Passive income in ' + yE + '</small><b>' + big(last.rent / 12) + '/mo</b></div></div>' +
      '<details class="fn-set"' + (window.__fnopen ? ' open' : '') + '><summary>⚙️ My strategy and numbers</summary>' +
      '<label class="lbl" for="fncur">Show money in</label><select class="sel" id="fncur">' + ['AED', 'USD', 'EUR', 'GBP', 'INR', 'NPR', 'PKR', 'SAR', 'PHP', 'BDT', 'CNY'].map(function (c) { return '<option' + (c === cur ? ' selected' : '') + '>' + c + '</option>' }).join('') + '</select>' +
      '<label class="lbl" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fnol"' + (F.ol !== false ? ' checked' : '') + '> Add my online income (🚀 in Money) to the funnel</label>' + '<label class="lbl" for="fninc">' + (D.plan && (D.plan.pro === 'realestate' || D.plan.pro === 'sales') ? 'My yearly commission' : 'My yearly income') + ' (' + cur + ')</label><input class="in" id="fninc" type="number" value="' + Math.round(cv(F.inc)) + '">' +
      '<div class="grid2"><div><label class="lbl" for="fnig">Income grows % a year</label><input class="in" id="fnig" type="number" step="0.5" value="' + F.ig + '"></div><div><label class="lbl" for="fnyr">Show the years up to</label><input class="in" id="fnyr" type="number" value="' + yE + '"></div></div>' +
      '<div class="lbl" style="margin-top:10px">How every payment is split (must add up to 100%)</div><div class="grid2">' + FSPL.map(function (x) { return '<div><label class="lbl" for="fns_' + x[0] + '">' + x[1] + ' ' + x[2] + ' %</label><input class="in" id="fns_' + x[0] + '" data-fns="' + x[0] + '" type="number" value="' + (+sp[x[0]] || 0) + '"></div>' }).join('') + '</div>' +
      '<div class="grid2"><div><label class="lbl" for="fnpa">Property growth % a year</label><input class="in" id="fnpa" type="number" step="0.5" value="' + F.pa + '"></div><div><label class="lbl" for="fnry">Net rent % a year (after service charge; Dubai ~6)</label><input class="in" id="fnry" type="number" step="0.5" value="' + F.ry + '"></div>' +
      '<div><label class="lbl" for="fnor">Shares, crypto, business % a year</label><input class="in" id="fnor" type="number" step="0.5" value="' + F.or + '"></div><div><label class="lbl" for="fnsr">Savings interest %</label><input class="in" id="fnsr" type="number" step="0.5" value="' + F.sr + '"></div></div>' +
      '<div class="grid2"><div><label class="lbl" for="fninf">Inflation % a year (cash &amp; savings)</label><input class="in" id="fninf" type="number" step="0.5" value="' + (p.set.infl != null && p.set.infl !== '' ? p.set.infl : 3) + '"></div><div></div></div>' +
      '<div class="grid2"><div><label class="lbl" for="fnup">Average property price (' + cur + ')</label><input class="in" id="fnup" type="number" value="' + Math.round(cv(F.up)) + '"></div><div><label class="lbl" for="fnpp">Off-plan: % paid before keys</label><input class="in" id="fnpp" type="number" value="' + F.pp + '"></div></div>' +
      (p.assets.length ? '<div class="lbl" style="margin-top:12px">🏘️ What I own today: what it earns and when I sell and reinvest</div><p class="sub" style="font-size:12px">Every asset can earn: rent from property, interest from the bank, dividend or bonus from shares, APR (annual percentage rate) from lending or staking crypto. What it earns counts as passive income and is reinvested. Sell year 0 = keep it. When it sells, the money and the profit go into new property and investments by your split.</p>' + p.assets.map(function (a, i) { var pl = fnPlan(a, F, sm.y0); var lb = FLAB[a.cat] || FLAB.other; return '<div class="fn-as"><b>' + (CAT[a.cat] ? CAT[a.cat][0] : '📦') + ' ' + esc(a.n) + ' <span>' + big(a.v) + '</span></b><div><label>' + lb[0] + '<input type="number" step="0.5" data-fa="' + i + '|g" value="' + pl.g + '"></label><label>' + lb[1] + '<input type="number" step="0.5" data-fa="' + i + '|ry" value="' + pl.ry + '"></label><label>' + lb[2] + '<input type="number" data-fa="' + i + '|rs" value="' + pl.rs + '"></label><label>Sell in<input type="number" data-fa="' + i + '|sy" value="' + pl.sy + '"></label></div></div>' }).join('') : '') +
      '<button class="btn ghost full" id="fnrst" style="margin-top:8px">↺ Back to Sam\'s split</button>' +
      '<p class="sub" style="font-size:12px;margin-top:8px">How it works: each year your income (growing by your %) is split as above. The property share pays the instalments on off-plan property (so one property counts once its paid-in share is covered), and that property grows in value and earns rent that is put straight back into the next property. Shares, crypto and business grow at their own %, savings earn interest, and your assets today keep growing at the % you gave each one. Debts are taken off. Your number comes from 🏁 My number or your phone-number goal.</p></details>' +
      '<button class="btn ' + ((S.pin || 'mile') === 'fun' ? 'ghost' : '') + ' full" id="fnpin" style="margin-top:10px">' + ((S.pin || 'mile') === 'fun' ? '📌 The funnel date is on your wheel' : '📌 Put the funnel date on my wheel') + '</button>' +
      '<p class="sub" style="margin-top:8px;font-size:12px">A projection for planning only, not financial advice. Growth, rent and income are never guaranteed.</p></div>';
    var c = k.card(html); c.className += ' full';
    var setN = function (id, fn) { var e = c.querySelector('#' + id); if (e) e.onchange = function () { fn(+e.value || 0); window.__fnopen = 1; k.save(); k.go(GT) } };
    setN('fninc', function (v) { F.inc = Math.max(0, v / R); F.incSet = 1 }); setN('fnig', function (v) { F.ig = v }); setN('fnyr', function (v) { F.yr = Math.max(sm.y0 + 1, Math.min(sm.y0 + 30, Math.round(v))) });
    setN('fnpa', function (v) { F.pa = v }); setN('fnry', function (v) { F.ry = Math.max(0, v) }); setN('fnor', function (v) { F.or = v }); setN('fnsr', function (v) { F.sr = Math.max(0, v) }); setN('fninf', function (v) { p.set.infl = Math.max(0, Math.min(20, v)) }); setN('fnup', function (v) { F.up = Math.max(10000, v / R) }); setN('fnpp', function (v) { F.pp = Math.max(10, Math.min(100, v)) });
    [].forEach.call(c.querySelectorAll('[data-fns]'), function (e) { e.onchange = function () { F.sp[e.getAttribute('data-fns')] = Math.max(0, Math.min(100, +e.value || 0)); window.__fnopen = 1; k.save(); k.go(GT) } });
    [].forEach.call(c.querySelectorAll('[data-fa]'), function (e) { e.onchange = function () { var q = e.getAttribute('data-fa').split('|'), a = p.assets[+q[0]], v = +e.value || 0; if (q[1] === 'g') { a.r = v; if (a.land) a.land.g = v } else { var pl = fnPlan(a, F, sm.y0); a.fp = { ry: pl.ry, rs: pl.rs, sy: pl.sy }; a.fp[q[1]] = q[1] === 'ry' ? Math.max(0, v) : v } window.__fnopen = 1; k.save(); k.go(GT) } });
    c.querySelector('#fnol').onchange = function () { F.ol = this.checked; window.__fnopen = 1; k.save(); k.go(GT) };
    var cs = c.querySelector('#fncur'); cs.onchange = function () { F.cur = cs.value; window.__fnopen = 1; k.save(); if (!FX) fxRate(function () { k.go(GT) }); else k.go(GT) };
    c.querySelector('#fnrst').onclick = function () { F.sp = {}; FSPL.forEach(function (x) { F.sp[x[0]] = x[3] }); window.__fnopen = 1; k.save(); k.go(GT) };
    c.querySelector('#fnpin').onclick = function () { S.pin = 'fun'; k.save(); k.go(GT); if (window.PLCD) PLCD() };
    c.querySelector('details').ontoggle = function () { window.__fnopen = this.open ? 1 : 0 };
    if (sm.when && sm.hit > 0) { var tk = function () { var a = document.getElementById('fnc_d'); if (!a) return clearInterval(window.__ffd); var q = cdParts(sm.when); document.getElementById('fnc_y').textContent = q.y; document.getElementById('fnc_m').textContent = q.mo; a.textContent = q.d; document.getElementById('fnc_t').textContent = q.h + ':' + q.m + ':' + q.s }; clearInterval(window.__ffd); tk(); window.__ffd = setInterval(tk, 1000) }
  }
  function payoff(bal, rate, pay) { var b = bal, m = rate / 100 / 12, i = 0, int = 0, path = [b]; if (pay <= b * m) return { n: -1, int: 0, path: path }; while (b > 0.5 && i < 1200) { var it = b * m; int += it; b = b + it - pay; i++; path.push(Math.max(0, b)) } return { n: i, int: int, path: path } }
  // one list of goals everywhere (Sam, 2 Jan 2027): Portfolio › Goals shows the goals from Goals (the dial list);
  // a goal added here becomes a real goal with its parameters still to set; Portfolio's money sums use the open goals with an AED amount
  function gReal(g) { return g && !g.done && !g.reached && !g.auto && !g.health && !g.fam }
  function gList(D) { var L = []; if (D.goal && String(D.goal.text || '').trim() && gReal(D.goal)) L.push({ id: 'main', g: D.goal }); (D.goals || []).forEach(function (g) { if (gReal(g)) L.push({ id: g.id, g: g }) }); return L }
  function gYM(by) { by = String(by || ''); return /^\d{4}$/.test(by) ? by + '-12' : by.slice(0, 7) }
  function gsync(D, p) {
    var S = p.set, b4 = JSON.stringify([S.goals, S.xgoals, (D.goals || []).length]); S.goals = S.goals || []; D.goals = D.goals || [];
    if (!S.gsync) { var old = S.goals.filter(function (g) { return !g.gid }); if (old.length) S.xgoals = (S.xgoals || []).concat(old); S.goals = S.goals.filter(function (g) { return g.gid }); S.gsync = 1 }
    var td0 = new Date().toISOString().slice(0, 10);
    S.goals.forEach(function (g, i) { if (g.gid || !(+g.amt > 0)) return; var id = 'g' + Date.now().toString(36) + i; D.goals.push({ id: id, typeSet: 1, type: 'per', text: String(g.n || 'My goal'), by: g.by, amt: Math.round(+g.amt), unit: 'AED', at: td0, fromPort: 1 }); g.gid = id });
    S.goals = gList(D).filter(function (x) { return +x.g.amt > 0 && (!x.g.unit || x.g.unit === 'AED') }).map(function (x) { return { n: String(x.g.text || ''), amt: +x.g.amt, by: gYM(x.g.by), gid: x.id } });
    return JSON.stringify([S.goals, S.xgoals, D.goals.length]) !== b4;
  }
  function render(D, k) {
    if (!document.getElementById('ptcss')) { var st = document.createElement('style'); st.id = 'ptcss'; st.textContent = CSS; document.head.appendChild(st) }
    var p = init(D), S = p.set, s = sums(p), fmt = function (n) { return Math.round(n || 0).toLocaleString('en-US') }, esc = k.esc, card = k.card, $ = k.$, GT = k.future ? 'future' : 'port';
    try { if (gsync(D, p)) k.save() } catch (eG) {}
    var put = function (nv) { var b0 = sums(p).nw; snap(p, k); k.save(); var a0 = sums(p).nw; if (window.FX && S.target && b0 < S.target && a0 >= S.target) FX.win('You hit your number! 🏁', 'Net worth AED ' + fmt(a0)); if (nv) view = nv; k.go(GT) };
    var dch = false, today = new Date().toISOString().slice(0, 10);
    p.debts.forEach(function (x) { if (!x.at) { x.at = today; x.base = x.bal; dch = true } var nb = debtNow(x); if (nb !== x.bal) { x.bal = nb; dch = true } if (!(+x.bal > 0) && +x.pay > 0) { x.pay0 = +x.pay; x.pay = 0; dch = true } else if (+x.bal > 0 && !(+x.pay > 0) && +x.pay0 > 0) { x.pay = +x.pay0; delete x.pay0; dch = true } });
    if (dch) { k.save(); s = sums(p) }
    if (!p.snaps.length && (s.a || s.d)) snap(p, k);
    // gold assets follow today's gold price
    var cids = p.assets.filter(function (a) { return a.crypto }).map(function (a) { return a.crypto.id });
    // live prices come in AED; members who chose another currency see them in that currency (× today's rate)
    var UC = (window.PLCUR && PLCUR.get()) || 'AED', ucr = function (R) { return UC === 'AED' ? 1 : (+R[UC] || 1) };
    if (cids.length) setTimeout(function () { fxRate(function (R) { var cr = ucr(R); coinPrice(cids, function (P) {
      var ch = false, nr = false;
      p.assets.forEach(function (a) { if (!a.crypto || !P[a.crypto.id]) return; var pr = P[a.crypto.id].p, v = Math.round(a.crypto.q * pr * cr); if (a.crypto.p !== pr) { a.crypto.p = pr; nr = true } if (v !== a.v) { a.v = v; ch = true } });
      if (ch) put(); else if (nr) k.go(GT);
    }) }) }, 0);
    if (p.assets.some(function (a) { return a.land })) setTimeout(function () { fxRate(function (R) {
      var ch = false, cr = ucr(R);
      p.assets.forEach(function (a) { if (!a.land) return; var L = a.land, r = L.cur === 'NPR' ? R.NPR : 1, v = Math.round(landNow(L) / r * cr), op = Math.round(L.paid / r * cr); a.r = L.g; if (v !== a.v || op !== a.op) { a.v = v; a.op = op; ch = true } });
      if (ch) put();
    }) }, 0);
    if (p.assets.some(function (a) { return a.gold })) setTimeout(function () { fxRate(function (R) { var cr = ucr(R); goldPrice(function (G) {
      if (!G) return; var ch = false, nr = false;
      p.assets.forEach(function (a) { if (!a.gold) return; var r = G.g[a.gold.k] || G.g[24], v = Math.round(a.gold.g * r * cr); if (a.gold.rate !== r) { a.gold.rate = r; nr = true } if (v !== a.v) { a.v = v; ch = true } });
      if (ch) put(); else if (nr) k.go(GT);
    }) }) }, 0);
    if (!k.future) {
    // 0 · net worth check (Sam, 9 Dec 2026): every asset and debt, biggest first, with anything that looks wrong flagged,
    // so a wrong number (a copy, a coin matched to the wrong token, land in rupees counted as dirhams) is found and fixed in one tap
    if (!k.future && (p.assets.length || p.debts.length)) (function () {
      var tot = s.a || 1, nm = function (x) { return String(x || '').toLowerCase().replace(/\s+/g, ' ').trim() }, cnt = {};
      p.assets.forEach(function (a) { var key = nm(a.n); cnt[key] = (cnt[key] || 0) + 1 });
      var L = p.assets.map(function (a, i) { return { a: a, i: i } }).sort(function (x, y) { return (+y.a.v || 0) - (+x.a.v || 0) });
      var flag = function (a) { var f = [];
        if (cnt[nm(a.n)] > 1) f.push('same name ' + cnt[nm(a.n)] + '×');
        if (a.crypto && a.crypto.sym && nm(a.n).indexOf(nm(a.crypto.sym)) < 0 && nm(a.crypto.name || '').indexOf(nm(a.n)) < 0) f.push('priced as ' + a.crypto.sym);
        if (a.v > tot * 0.4 && p.assets.length > 3) f.push(Math.round(a.v / tot * 100) + '% of everything');
        return f };
      // growth is not a problem: up on what you paid = green, down = red
      var gainTag = function (a) { if (!(+a.op > 0) || !(+a.v >= 0)) return ''; var d = a.v - a.op, x = a.v / a.op; if (Math.abs(d) < 1) return '';
        return ' · <span style="color:' + (d > 0 ? '#3ce6d2' : '#ff5d7a') + ';font-weight:800">' + (d > 0 ? '▲ ' + (x >= 2 ? (x >= 10 ? Math.round(x) : x.toFixed(1)) + '× what you paid' : '+' + Math.round((x - 1) * 100) + '%') : '▼ ' + Math.round((1 - x) * 100) + '% below what you paid') + '</span>' };
      var bad = L.filter(function (x) { return flag(x.a).length }).length + p.debts.filter(function (d) { return !(+d.bal > 0) }).length, open = !!(S.nwchk || bad);
      var rowsA = L.map(function (x) { var a = x.a, f = flag(a), src = a.crypto ? (a.crypto.q + ' ' + a.crypto.sym + ' × ' + fmt(a.crypto.p || 0)) : a.land ? ('land · ' + (a.land.cur || 'AED')) : a.gold ? (a.gold.g + ' g gold') : (CAT[a.cat] || ['', ''])[1];
        var ico = a.cat === 'prop' ? '🏠' : a.cat === 'land' ? '🏞️' : a.cat === 'gold' ? '🥇' : a.crypto ? '🪙' : a.cat === 'bank' ? '🏦' : a.cat === 'stock' || a.cat === 'shares' ? '📈' : a.cat === 'car' ? '🚗' : '💼';
        return '<div class="li" style="align-items:center;gap:10px' + (f.length ? ';background:rgba(255,93,122,.08);border-radius:10px' : '') + '"><span style="flex:none;width:36px;height:36px;border-radius:50%;background:rgba(11,31,58,.6);border:1.5px solid #C49C47;display:flex;align-items:center;justify-content:center;font-size:18px">' + ico + '</span><span class="tx" style="font-size:13px"><b>' + esc(a.n) + '</b><br><small class="sub">' + esc(src) + gainTag(a) + (f.length ? ' · <span style="color:#ff8fb0">⚠️ ' + esc(f.join(' · ')) + '</span>' : '') + '</small></span>' +
          '<input class="in" type="number" data-ckv="' + x.i + '" value="' + Math.round(+a.v || 0) + '" style="max-width:104px;margin:0;font-size:13px"><button class="x" data-ckx="' + x.i + '" title="Remove">✕</button></div>' }).join('');
      var rowsD = p.debts.map(function (d, i) { var z = !(+d.bal > 0); return '<div class="li" style="align-items:center' + (z ? ';background:rgba(255,93,122,.08);border-radius:10px' : '') + '"><span class="tx" style="font-size:13px"><b>' + esc(d.n) + '</b><br><small class="sub">pays ' + fmt(d.pay || 0) + '/month' + (z ? ' · <span style="color:#ff8fb0">⚠️ 0: type the balance from your statement</span>' : '') + '</small></span><input class="in" type="number" data-ckd="' + i + '" value="' + Math.round(+d.bal || 0) + '" style="max-width:118px;margin:0;font-size:13px"><button class="x" data-ckdx="' + i + '">✕</button></div>' }).join('');
      var c = card('<div class="h2" style="justify-content:space-between">🔎 Check my net worth' + (bad ? ' <span style="color:#ff8fb0;font-size:13px">⚠️ ' + bad + ' to check</span>' : ' <span style="color:#3ce6d2;font-size:13px">✓ looks right</span>') + '</div>' +
        (window.PLI ? PLI('Everything counted in your net worth, biggest first. Fix a wrong value here, or ✕ remove something that should not be there.') : '') +
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0">' + [['🟢', 'I own', s.a, p.assets.length + ' items', '#3ce6d2'], ['🔴', 'I owe', s.d, p.debts.length + ' debts', '#ff8fb0'], ['💎', 'Net worth', s.nw, bad ? '⚠️ ' + bad + ' to check' : '✓ looks right', '#ffd23f']].map(function (x) { return '<div class="stat" style="text-align:center;padding:12px 6px"><div style="font-size:26px;line-height:1">' + x[0] + '</div><small style="display:block;margin-top:6px;font-weight:800">' + x[1] + '</small><b style="display:block;font:900 15px Montserrat,system-ui;color:' + x[4] + ';margin-top:2px">' + (Math.abs(x[2]) >= 1e6 ? (x[2] / 1e6).toFixed(2) + 'M' : Math.abs(x[2]) >= 1e3 ? Math.round(x[2] / 1e3) + 'K' : fmt(x[2])) + '</b><small style="display:block;font-size:11px;opacity:.75;margin-top:2px">' + x[3] + '</small></div>' }).join('') + '</div>' +
        '<button class="btn ghost sm" id="ckt">' + (open ? '▴ Hide the list' : '▾ Show all ' + p.assets.length + ' assets and ' + p.debts.length + ' debts') + '</button>' +
        (open ? '<div class="lbl" style="margin-top:10px">What I own · AED ' + fmt(s.a) + '</div>' + rowsA + (rowsD ? '<div class="lbl" style="margin-top:10px">What I owe · AED ' + fmt(s.d) + '</div>' + rowsD : '') +
          '<div class="pt-row" style="margin-top:8px"><span>Net worth</span><b>AED ' + fmt(s.nw) + '</b></div>' : ''));
      c.id = 'nwchkc';
      c.querySelector('#ckt').onclick = function () { S.nwchk = !open; k.save(); k.go(GT) };
      [].forEach.call(c.querySelectorAll('[data-ckv]'), function (e) { e.onchange = function () { var a = p.assets[+e.getAttribute('data-ckv')], v = +e.value || 0; a.v = v; delete a.crypto; delete a.land; delete a.gold; delete a.est; put() } });
      [].forEach.call(c.querySelectorAll('[data-ckx]'), function (e) { e.onclick = function () { var a = p.assets[+e.getAttribute('data-ckx')]; if (!confirm('Remove “' + a.n + '” (AED ' + fmt(a.v) + ') from what you own?')) return; (D.dupBak = D.dupBak || []).push({ w: 'own', i: a, at: new Date().toISOString().slice(0, 10) }); p.assets.splice(+e.getAttribute('data-ckx'), 1); put() } });
      [].forEach.call(c.querySelectorAll('[data-ckd]'), function (e) { e.onchange = function () { var d = p.debts[+e.getAttribute('data-ckd')]; d.bal = d.base = +e.value || 0; d.at = new Date().toISOString().slice(0, 10); put() } });
      [].forEach.call(c.querySelectorAll('[data-ckdx]'), function (e) { e.onclick = function () { var d = p.debts[+e.getAttribute('data-ckdx')]; if (!confirm('Remove “' + d.n + '” from what you owe?')) return; (D.dupBak = D.dupBak || []).push({ w: 'owe', i: d, at: new Date().toISOString().slice(0, 10) }); p.debts.splice(+e.getAttribute('data-ckdx'), 1); put() } });
    })();
    // 1 · net worth at a glance
    // one-time: drop history points saved while amounts were wrong (currency mix-up, early Dec 2026)
    if (!p.snapFix && s.nw) { var nw0 = Math.abs(s.nw); p.snaps = p.snaps.filter(function (x) { var v = Math.abs(x.a - x.b); return !v || (v > nw0 / 5 && v < nw0 * 5) }); p.snapFix = 1; snap(p, k); try { k.save() } catch (e) {} }
    var first = p.snaps.filter(function (x) { var v = Math.abs(x.a - x.b); return v && v > Math.abs(s.nw) / 5 && v < Math.abs(s.nw) * 5 })[0], chg = first && (first.a - first.b) ? ((s.nw - (first.a - first.b)) / Math.abs(first.a - first.b) * 100) : 0;
    var nwc = card('<div class="h2">📈 My Net Worth</div><div class="pt-big">AED ' + fmt(s.nw) + '</div>' +
      (p.snaps.length > 1 && first && Math.abs(chg) < 400 ? '<div class="pt-chg" style="color:' + (chg >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (chg >= 0 ? '↑ ' : '↓ ') + Math.abs(chg).toFixed(1) + '% since ' + esc(first.d) + '</div>' : '<div class="pt-chg sub">Add what you own and owe below. Your history builds every day you update.</div>') +
      dmeter(s, p) +
      (p.snaps.length >= 5 ? '<div class="sub" style="margin-top:12px;font-weight:700">History</div>' + line([p.snaps.map(function (x) { return x.a - x.b }), p.snaps.map(function (x) { return x.b })], ['#5aa0ff', '#ff6b6b']) + '<div class="pt-leg"><span><i style="background:#5aa0ff"></i>Net worth</span><span><i style="background:#ff6b6b"></i>Debt</span></div>' : '') +
      (s.gain ? '<div class="pt-chg" style="margin-top:6px;color:' + (s.gain >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (s.gain >= 0 ? '+' : '−') + 'AED ' + fmt(Math.abs(s.gain)) + ' gain on what you bought</div>' : '') + '<div class="pt-tile"><div class="stat"><b>' + fmt(s.a) + '</b><small>Assets</small></div><div class="stat"><b>' + fmt(s.d) + '</b><small>Debts</small></div><div class="stat"><b>' + fmt(s.liq) + '</b><small>Cash</small></div></div><button class="btn full" id="pgo" style="margin-top:12px">+ Add an asset</button>' + dmeter(s, p, 'tips')); nwc.classList.add('ds-emerald', 'nw-gold');   // rich gold net worth card (Sam, 13 Dec 2026)
    // 2 · assets
    extTypes(p);
    var groups = {}; p.assets.forEach(function (a, i) { var g = a.lent ? 'lent' : a.cat; (groups[g] = groups[g] || []).push(i) }); var GC = {}; Object.keys(CAT).forEach(function (c) { GC[c] = CAT[c]; if (c === 'bank') GC.lent = ['🤝', 'Lent to others', 0] }); if (!GC.lent) GC.lent = ['🤝', 'Lent to others', 0];   // money I lent is mine: its own group (Sam, 2 Jan 2027)
    var ah = '<div class="h2">✅ What I own</div><p class="sub">No bank login needed. For a property: its title, what you bought it for (OP) and what it’s worth today. Your net worth uses today’s valuation.</p>';
    var top = p.assets.map(function (a, i) { return i }).sort(function (x, y) { return p.assets[y].v - p.assets[x].v }).slice(0, 3), lim = false, lh = '';   // grouped by type, each group opens and closes in place (Sam, 1 Jan 2027)
    Object.keys(GC).forEach(function (c) { if (!groups[c]) return; var vis = groups[c].filter(function (i) { return !lim || top.indexOf(i) >= 0 }); if (!vis.length) return; var t = groups[c].reduce(function (s2, i) { return s2 + p.assets[i].v }, 0); var gop = OPENG[c] != null ? OPENG[c] : groups[c].length === 1; lh += '<div class="pt-g" data-gt="' + c + '" role="button" aria-expanded="' + gop + '" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>' + GC[c][0] + ' ' + GC[c][1] + ' · AED ' + fmt(t) + ' <span style="opacity:.6">(' + groups[c].length + ')</span></span><span>' + (/^c[a-z0-9]+$/.test(c) ? '<button class="x" data-gte="' + c + '" title="Rename this type" aria-label="Rename this type" style="color:#ffd23f">✏️</button>' : '') + '<span data-ga style="font-size:16px">' + (gop ? '▾' : '▸') + '</span></span></div><div data-gb="' + c + '" style="' + (gop ? '' : 'display:none') + '">' + vis.map(function (i) { var a = p.assets[i]; var gn = a.op ? (a.v - a.op) / a.op * 100 : null; return '<div class="li"><span class="tx">' + esc(a.n) + '<br><small class="sub">' + (a.cat === 'prop' ? '<span data-pjb="' + i + '" style="display:block;margin:2px 0"></span><a href="#" data-pj="' + i + '" style="color:#ffd23f;font-weight:800">🏗️ Journey & payments</a> · ' : '') + (a.crypto ? '<span style="color:#ffd23f">' + a.crypto.q.toLocaleString('en', { maximumFractionDigits: 8 }) + ' ' + esc(a.crypto.sym) + (a.crypto.p ? ' · AED ' + a.crypto.p.toLocaleString('en', { maximumFractionDigits: a.crypto.p >= 100 ? 2 : a.crypto.p >= 1 ? 4 : 8 }) + ' each today' : '') + '</span> · ' : a.cat === 'crypto' ? '<a href="#" data-cq="' + i + '" style="color:#3ce6d2;font-weight:700">🪙 Add coins for live price</a> · ' : '') + (a.land ? '<span style="color:#ffd23f">' + (a.land.sz ? a.land.sz + ' ' + esc(a.land.u) + ' · ' : '') + a.land.cur + ' ' + fmt(landNow(a.land)) + ' now (+' + a.land.g + '%/yr since your check ' + esc(a.land.at) + ')</span> · ' + (a.land.paid ? 'paid ' + a.land.cur + ' ' + fmt(a.land.paid) + (a.land.by ? ' in ' + a.land.by : '') + ' · ' : '') + '<a href="#" data-lu="' + i + '" style="color:#3ce6d2;font-weight:700">✏️ Update value</a> · ' : '') + (a.watch ? '<span style="color:#ffd23f">Market check ' + esc(a.watch.at) + '</span> · <a href="https://www.chrono24.com/search/index.htm?dosearch=true&query=' + encodeURIComponent(a.n) + '" target="_blank" rel="noopener" style="color:#3ce6d2">prices today ↗</a> · ' : '') + (a.sh ? '<span style="color:#ffd23f">' + fmt(a.sh.q) + ' shares × ' + a.sh.cur + ' ' + a.sh.p + ' (price of ' + esc(a.sh.at) + ')</span> · <a href="#" data-su="' + i + '" style="color:#3ce6d2;font-weight:700">✏️ Update price</a> · ' : a.cat === 'shares' ? '<a href="#" data-su="' + i + '" style="color:#3ce6d2;font-weight:700">📊 Add shares & price</a> · ' : '') + (a.cat === 'gold' && a.gs ? '<span style="color:#F3DC97;font-weight:800">' + esc(a.gs) + '</span> · ' : '') + (a.cat === 'bank' && a.bt ? '<span style="color:#F3DC97;font-weight:800">' + esc(a.bt) + '</span>' + (a.l4 ? ' ··' + esc(a.l4) : '') + ' · ' : '') + (a.gold ? '<span style="color:#ffd23f">' + fmt(a.gold.g) + ' g · ' + a.gold.k + 'K' + (a.gold.rate ? ' · AED ' + a.gold.rate.toFixed(2) + '/g today' : '') + '</span> · ' : '') + (a.est ? '<span style="color:#ffd23f">Est. ' + esc(a.est.at) + '</span> · ' : '') + (a.op ? (a.lent ? 'Lent AED ' : 'Bought AED ') + '' + fmt(a.op) + ' · <span style="color:' + (gn >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (gn >= 0 ? '+' : '') + gn.toFixed(1) + '%</span> · ' : '') + (a.r != null && a.r !== '' ? a.r : 0) + '% a year' + (a.oq ? ' · <span style="color:#3ce6d2;font-weight:800">📑 Oqood ✅' + (a.oqn ? ' ' + esc(a.oqn) : '') + '</span>' : '') +   /* Sam, 29 Dec 2026 */ (DYC[a.cat] ? ' · <a href="#" data-dy="' + i + '" style="color:#3ce6d2;font-weight:700">' + (+a.dy > 0 ? '💵 pays ' + a.dy + '% = AED ' + fmt(Math.round((+a.v || 0) * a.dy / 1200)) + '/mo passive ✏️' : '💵 Pays me income?') + '</a>' : '') + '</small></span><input class="in" style="width:110px;margin:0" type="number" data-av="' + i + '" value="' + a.v + '"' + (a.land ? ' readonly title="Use ✏️ Update value"' : '') + ' aria-label="Value of ' + esc(a.n) + '">' + (a.cat === 'gold' && !a.gold ? '<button class="x" data-gg="' + i + '" title="Add grams for automatic price" aria-label="Add grams for automatic price" style="color:#ffd23f;width:auto;padding:0 6px;font-size:12px">⚖️ grams</button>' : '') + (a.est && a.est.q ? '<button class="x" data-rv="' + i + '" aria-label="Revalue today" title="Revalue today" style="color:#ffd23f">↻</button>' : '') + '<button class="x" data-aed="' + i + '" aria-label="Edit ' + esc(a.n) + '" title="Edit" style="color:#ffd23f">✏️</button><button class="x" data-ax="' + i + '" aria-label="Remove">✕</button></div>' }).join('') + '<button class="btn ghost full sm" data-gadd="' + c + '" style="margin:6px 0 10px">➕ Add ' + (c === 'gold' ? 'gold (coin, bar, bracelet…)' : GC[c][1].toLowerCase()) + '</button></div>' });
    if (false) lh += '<button class="btn ghost full" id="pmore" style="margin-top:10px">' + (SHOWALL ? 'Show top 3 only ▴' : 'Show all ' + p.assets.length + ' assets ▾') + '</button>';
    var fh = '<label class="lbl" for="pac">Type</label><select class="sel" id="pac">' + Object.keys(CAT).map(function (c) { return '<option value="' + c + '">' + CAT[c][0] + ' ' + CAT[c][1] + '</option>' }).join('') + '<option value="__new">➕ Add a new type…</option>' + '</select><label class="lbl" for="pan">Title (project or building name)</label><input class="in" id="pan" list="pjl" autocomplete="off" placeholder="e.g. Binghatti Amberhall"><datalist id="pjl"></datalist><p class="sub" id="pnew" style="margin:4px 0 0;font-size:12px"></p><div id="pinfo"></div>' +
      '<div id="pprop"><div class="grid2"><div><label class="lbl" for="pbr">Bedrooms</label><select class="sel" id="pbr"><option value="0">Studio</option><option value="1" selected>1 bedroom</option><option value="2">2 bedrooms</option><option value="3">3 bedrooms</option><option value="4">4 bedrooms</option><option value="5">5+ bedrooms</option></select></div><div><label class="lbl" for="psz">Size (sq ft)</label><input class="in" id="psz" type="number" placeholder="Optional"></div></div>' +
      '<div class="grid2"><div><label class="lbl" for="pfl">Floor</label><select class="sel" id="pfl"><option value="mid">Mid floor</option><option value="low">Low floor</option><option value="high">High floor</option></select></div><div><label class="lbl" for="pvw">View</label><select class="sel" id="pvw"><option value="std">Standard</option><option value="good">Good (park, pool, open)</option><option value="prem">Premium (sea, Burj, golf, lagoon)</option></select></div></div>' +
      '<div class="grid2"><div><label class="lbl" for="pcd">Condition</label><select class="sel" id="pcd"><option value="orig">Original</option><option value="up">Upgraded</option><option value="work">Needs work</option></select></div><div><label class="lbl" for="pst">Status</label><select class="sel" id="pst"><option value="ready">Ready</option><option value="off">Off-plan</option></select></div></div>' +
      '<label class="lbl" for="pask">Asking prices you saw for similar units (AED, optional)</label><input class="in" id="pask" placeholder="e.g. 1,150,000, 1,200,000"><p class="sub" style="margin:4px 0 0">Find them: <a id="plk" href="#" target="_blank" rel="noopener" style="color:#3ce6d2">search listings for this building ↗</a></p></div>' +
      '<div id="pcrypto" style="display:none"><label class="lbl" for="pcq">How many coins you own</label><input class="in" id="pcq" type="number" step="any" placeholder="e.g. 1250"></div>' +
      '<datalist id="pclist">' + Object.keys(CK).map(function (k) { return '<option value="' + k + '">' + (CNAME[CK[k]] || '') + '</option>' }).join('') + '</datalist>' +
      '<div id="pland" style="display:none"><div class="grid2"><div><label class="lbl" for="pls">Size</label><input class="in" id="pls" type="number" step="0.01" placeholder="e.g. 8"></div><div><label class="lbl" for="plu">Unit</label><select class="sel" id="plu"><option>Ropani</option><option>Aana</option><option>Bigha</option><option>Kattha</option><option>Dhur</option><option>sq ft</option><option>sq m</option></select></div></div>' +
      '<div class="grid2"><div><label class="lbl" for="plc">Currency</label><select class="sel" id="plc"><option value="NPR">NPR (Nepali rupees)</option><option value="AED">AED</option></select></div><div><label class="lbl" for="ply">Year you bought it</label><input class="in" id="ply" type="number" placeholder="e.g. 2019"></div></div></div>' +
      '<div id="pwatch" style="display:none"><div class="grid2"><div><label class="lbl" for="pwb">Box & papers</label><select class="sel" id="pwb"><option value="full">Full set (box + papers)</option><option value="pap">Papers only</option><option value="none">Watch only</option></select></div><div><label class="lbl" for="pwc">Condition</label><select class="sel" id="pwc"><option value="exc">Excellent</option><option value="new">Unworn / like new</option><option value="worn">Worn, visible marks</option></select></div></div>' +
      '<label class="lbl" for="pwa">Market prices you saw for the same reference</label><div class="grid2" style="grid-template-columns:1fr 90px"><input class="in" id="pwa" placeholder="e.g. 52,000, 54,500, 55,000"><select class="sel" id="pwu"><option value="AED">AED</option><option value="USD">USD</option></select></div>' +
      '<p class="sub" style="margin:4px 0 0">Check today’s prices: <a id="pwl1" href="#" target="_blank" rel="noopener" style="color:#3ce6d2">Chrono24 ↗</a> · <a id="pwl2" href="#" target="_blank" rel="noopener" style="color:#3ce6d2">WatchCharts ↗</a> · <a id="pwl3" href="#" target="_blank" rel="noopener" style="color:#3ce6d2">Google ↗</a></p></div>' +
      '<datalist id="pwlist">' + WREF.map(function (w) { return '<option value="' + w + '">' }).join('') + '</datalist>' +
      '<div id="pshares" style="display:none"><div class="grid2"><div><label class="lbl" for="shq">Number of shares</label><input class="in" id="shq" type="number" placeholder="e.g. 26004"></div><div><label class="lbl" for="shc">Currency</label><select class="sel" id="shc">' + ['USD', 'AED', 'EUR', 'GBP', 'INR', 'NPR', 'SAR'].map(function (c) { return '<option>' + c + '</option>' }).join('') + '</select></div></div><div class="grid2"><div><label class="lbl" for="shp">Price per share today</label><input class="in" id="shp" type="number" step="any" placeholder="e.g. 1"></div><div><label class="lbl" for="shb">Total you paid (same currency)</label><input class="in" id="shb" type="number" step="any" placeholder="e.g. 1500"></div></div></div>' +
      '<div id="pgold" style="display:none"><label class="lbl" for="pgs">What kind of gold</label><select class="sel" id="pgs">' + GK.map(function (x) { return '<option>' + x + '</option>' }).join('') + '</select><div class="grid2"><div><label class="lbl" for="pgg">Total grams you own</label><input class="in" id="pgg" type="number" step="0.01" placeholder="e.g. 100"></div><div><label class="lbl" for="pgk">Purity</label><select class="sel" id="pgk"><option value="24">24K (bars, coins)</option><option value="22">22K (jewellery)</option><option value="21">21K</option><option value="18">18K</option></select></div></div></div>' +
      '<div class="grid2" id="pvrow"><div id="paocol"><label class="lbl" for="pao">Bought for / OP (AED)</label><input class="in" id="pao" type="number" placeholder="Optional"></div><div><label class="lbl" for="pav">Current value (AED)</label><input class="in" id="pav" type="number" placeholder="Today"></div></div><p class="sub" id="pest" style="margin:6px 0 0"></p>' +
      '<label class="lbl" for="par">Expected yearly growth %</label><input class="in" id="par" type="number" step="0.5"><div id="pdyw"><label class="lbl" for="pdy">💵 Pays me income every year (dividends, interest, profit share) %</label><input class="in" id="pdy" type="number" step="0.5" placeholder="e.g. 23 · leave empty if it only grows in value"></div><div id="pl4w" style="display:none"><label class="lbl" for="pbt">Account type</label><select class="sel" id="pbt">' + btList(p).map(function (x) { return '<option>' + esc(x) + '</option>' }).join('') + '<option value="__new">➕ Add a new account type…</option></select><label class="lbl" for="pl4">Last 4 digits of this account (optional)</label><input class="in" id="pl4" inputmode="numeric" maxlength="4" placeholder="e.g. 5678 · lets bank SMS move money to the right account"></div><button class="btn full" id="paa">+ Add asset</button>';
    ah += '<button class="btn ghost full" id="pshot" style="margin:6px 0 0">📸 Add my shares from a screenshot</button><input type="file" id="pshf" accept="image/*" multiple style="display:none"><small class="sub" id="pshm" style="display:block;text-align:center"></small>';
    if (window.UNIT) ah += '<button class="btn ghost full" id="pucode" style="margin:6px 0 0">🔖 I have a code from my agent (new property)</button>'; if (window.UNIT && UNIT.mine) ah += '<button class="btn ghost full" id="puotp" style="margin:6px 0 0">📄 Scan my offer to purchase (new property)</button>';   // agent-shared unit (Sam, 21 Dec 2026)
    ah += '<button class="btn full" id="ptog" data-q="1" data-ql="➕ Add asset" data-qopen="1" style="margin:6px 0 10px">' + (PFOPEN ? '✕ Close' : '+ Add an asset') + '</button><div id="pform" style="' + (PFOPEN ? '' : 'display:none;') + 'border:1px solid rgba(60,230,210,.25);border-radius:14px;padding:4px 12px 12px;margin-bottom:12px">' + fh + '</div>' + lh;
    if (!k.future) { var pc = card('<div class="h2">🏠 My properties</div><p class="sub">Loading…</p>'); var goP = function () { OWN.section(D, k, pc, p) }; if (window.OWN && OWN.section) goP(); else { var so = document.createElement('script'); so.src = '/planner/own.js?v=47'; so.onload = goP; document.head.appendChild(so) } }   // 🏠 My properties (Sam, 10 Dec 2026)
    // two boxes: the list, then adding (Sam, 2 Jan 2027)
    var iL = lh ? ah.lastIndexOf(lh) : ah.length, addH = ah.slice(0, iL), hEnd = addH.indexOf('</p>') + 4, headH = addH.slice(0, hEnd), subT = (headH.match(/<p class="sub">([\s\S]*?)<\/p>/) || [, ''])[1];
    var ac = card(headH.replace(/<p class="sub">[\s\S]*?<\/p>/, window.PLI ? PLI(subT.replace(/<[^>]+>/g, '')) : '') + (lh || '<p class="sub">Nothing added yet. Use the box below.</p>'));
    var adc = card('<div class="h2">➕ Add what I own</div>' + addH.slice(hEnd)); adc.id = 'paddbox'; adc.setAttribute('data-calm', '1');
    var openF = function (o) { PFOPEN = o; $('pform').style.display = o ? '' : 'none'; $('ptog').textContent = o ? '✕ Close' : '+ Add an asset'; if (o) setTimeout(function () { var y = $('ptog').getBoundingClientRect().top + window.pageYOffset - 90; window.scrollTo({ top: y, behavior: 'smooth' }) }, 30) };
    $('ptog').onclick = function () { openF(!PFOPEN) };
    $('pac').addEventListener('change', function () { if ($('pac').value !== '__new') return; var back = function (v) { $('pac').value = v; $('pac').dispatchEvent(new Event('change')) };
      ASK('➕ New asset type', [{ l: 'Name (e.g. Diamonds, Art, Private loan given)' }, { l: 'Icon (an emoji, optional)', v: '💎' }], function (v) { var n = String(v[0] || '').trim().slice(0, 30); if (!n) return back('other');
        var ex = Object.keys(CAT).filter(function (c) { return CAT[c][1].toLowerCase() === n.toLowerCase() })[0]; if (ex) return back(ex);
        var key = 'c' + Date.now().toString(36); p.ctypes = p.ctypes || []; p.ctypes.push({ k: key, i: String(v[1] || '📦').trim().slice(0, 4) || '📦', n: n }); extTypes(p);
        var o = document.createElement('option'); o.value = key; o.textContent = CAT[key][0] + ' ' + n; $('pac').insertBefore(o, $('pac').querySelector('option[value="__new"]')); back(key); k.save() }) });
    if ($('pbt')) $('pbt').onchange = function () { if ($('pbt').value !== '__new') return;
      ASK('➕ New account type', [{ l: 'Name (e.g. OKX account, Nepal savings, Business account)' }], function (v) { var n = String(v[0] || '').trim().slice(0, 40); if (!n) { $('pbt').value = BT0[0]; return } p.btypes = p.btypes || []; if (btList(p).indexOf(n) < 0) p.btypes.push(n);
        var o = document.createElement('option'); o.textContent = n; $('pbt').insertBefore(o, $('pbt').querySelector('option[value="__new"]')); $('pbt').value = n; k.save() }) }; if ($('pucode')) $('pucode').onclick = function () { UNIT.claim(D, k) }; if ($('puotp')) $('puotp').onclick = function () { UNIT.mine(D, k) }; if ($('pgo')) $('pgo').onclick = function () { PLADDASSET() };
    if ($('pmore')) $('pmore').onclick = function () { SHOWALL = !SHOWALL; k.go(GT) };
    [].forEach.call(ac.querySelectorAll('[data-gt]'), function (h) { h.onclick = function () { var c = h.getAttribute('data-gt'), b = ac.querySelector('[data-gb="' + c + '"]'); if (!b) return; var o = b.style.display === 'none'; b.style.display = o ? '' : 'none'; OPENG[c] = o; h.setAttribute('aria-expanded', o); h.querySelector('[data-ga]').textContent = o ? '▾' : '▸' } });   // opens in place: no jump to the top
    [].forEach.call(ac.querySelectorAll('[data-gte]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); var c = b.getAttribute('data-gte'), T = (p.ctypes || []).filter(function (x) { return x.k === c })[0]; if (!T) return;
      ASK('✏️ Asset type', [{ l: 'Name', v: T.n }, { l: 'Icon (an emoji)', v: T.i }, { l: 'Remove this type? (its items move to Other)', v: 'Keep it', o: ['Keep it', 'Remove the type'] }], function (v) {
        if (v[2] === 'Remove the type') { p.assets.forEach(function (a) { if (a.cat === c) a.cat = 'other' }); p.ctypes = p.ctypes.filter(function (x) { return x !== T }); delete CAT[c]; put(); return }
        var n = String(v[0] || '').trim().slice(0, 30); if (n) T.n = n; var i = String(v[1] || '').trim().slice(0, 4); if (i) T.i = i; extTypes(p); put() }) } });
    [].forEach.call(ac.querySelectorAll('[data-gadd]'), function (b) { b.onclick = function () { var c = b.getAttribute('data-gadd'); openF(true); var pc = $('pac'); if (pc) { pc.value = c; pc.dispatchEvent(new Event('change', { bubbles: true })) } try { $('pform').scrollIntoView({ block: 'start', behavior: 'smooth' }) } catch (e) {} setTimeout(function () { try { $('pan').focus() } catch (e) {} }, 400) } });
    var pjb = ac.querySelectorAll('[data-pjb]'); if (pjb.length) { var fillB = function () { [].forEach.call(pjb, function (e) { OWN.badge(D, p.assets[+e.getAttribute('data-pjb')], e, k) }) }; if (window.OWN) fillB(); else { var sb = document.createElement('script'); sb.src = '/planner/own.js?v=47'; sb.onload = fillB; document.head.appendChild(sb) } }   // construction % from DLD on each property, automatically
    [].forEach.call(ac.querySelectorAll('[data-pj]'), function (e) { e.onclick = function (ev) { ev.preventDefault(); var go2 = function () { OWN.open(D, p.assets[+e.getAttribute('data-pj')], k) }; if (window.OWN) return go2(); var sc = document.createElement('script'); sc.src = '/planner/own.js?v=47'; sc.onload = go2; document.head.appendChild(sc) } });   // my property journey (Sam, 10 Dec 2026)
    var est = null, tm = 0;
    $('pac').onchange = function () {
      var c = this.value, F = FORM[c] || FORM.other, L = function (id) { return document.querySelector('label[for="' + id + '"]') };
      $('par').placeholder = 'e.g. ' + DEF[c]; $('pprop').style.display = c === 'prop' ? '' : 'none';
      L('pan').textContent = F[0]; $('pan').placeholder = F[1]; $('pan').setAttribute('list', c === 'prop' ? 'pjl' : ''); $('pnew').style.display = c === 'prop' ? '' : 'none';
      $('paocol').style.display = F[2] ? '' : 'none'; if (F[2]) L('pao').textContent = F[2]; else $('pao').value = '';
      $('pvrow').style.gridTemplateColumns = F[2] ? '' : '1fr'; L('pav').textContent = F[3]; $('pav').placeholder = c === 'prop' ? 'Today' : c === 'land' ? 'Optional' : 'AED'; L('par').textContent = F[4];
      $('pdyw').style.display = DYC[c] ? '' : 'none'; $('pl4w').style.display = c === 'bank' ? '' : 'none'; $('pgold').style.display = c === 'gold' ? '' : 'none'; $('pshares').style.display = c === 'shares' ? '' : 'none'; $('pwatch').style.display = c === 'watch' ? '' : 'none'; $('pland').style.display = c === 'land' ? '' : 'none'; $('pcrypto').style.display = c === 'crypto' ? '' : 'none'; if (c === 'crypto') $('pan').setAttribute('list', 'pclist'); if (c === 'watch') $('pan').setAttribute('list', 'pwlist');
      if (c === 'prop') check(); else { if (est) { $('pav').value = ''; est = null } $('pest').textContent = F[5]; if (c === 'gold') gcalc(); if (c === 'shares') scalc(); if (c === 'watch') wcalc(); if (c === 'land') lcalc(); if (c === 'crypto') ccalc() }
    }; $('pac').onchange();
    market(function (M) {
      var dl = $('pjl'); if (dl) { dl.innerHTML = M.pj.map(function (x) { return '<option value="' + esc(x.n) + '">' }).join(''); uaeP(function (A) { dl.innerHTML += A.map(function (x) { return '<option value="' + esc(x.n) + '">' + esc((x.cm ? x.cm + ', ' : '') + (EMN[x.em] || '')) + '</option>' }).join('') }) }   // all emirates (Sam, 21 Dec 2026)
      // newest projects registered with DLD, tap to fill the title
      var nw = M.pj.filter(function (x) { return x.reg && !x.fin && (Date.now() - new Date(x.reg)) < 1.6e10 }).sort(function (a, b) { return a.reg < b.reg ? 1 : -1 }).slice(0, 4), pe = $('pnew');
      if (pe && nw.length) { pe.innerHTML = '🆕 Newly registered with DLD: ' + nw.map(function (x) { return '<a href="#" data-nw="' + esc(x.n) + '" style="color:#3ce6d2;font-weight:700">' + esc(x.n) + '</a> <span style="opacity:.6">' + x.reg.slice(5).split('-').reverse().join('/') + '</span>' }).join(' · ');
        [].forEach.call(pe.querySelectorAll('[data-nw]'), function (a) { a.onclick = function (ev) { ev.preventDefault(); $('pan').value = a.getAttribute('data-nw'); check() } }) }
    });
    // 📋 tap a project → what is known about it: status, % built, DLD registration date, completion, developer, sales (Dubai); community, developer, handover (other emirates)
    function pinfo(ti) { var box = $('pinfo'); if (!box) return; var n0 = norm(ti); if (!n0) { box.innerHTML = ''; return }
      var nice = function (d) { if (!d) return ''; var x = new Date(String(d).slice(0, 10) + 'T12:00:00'); return isNaN(x) ? String(d) : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) }, row = function (ic, t) { return t ? '<div>' + ic + ' ' + t + '</div>' : '' };
      var show = function (h) { box.innerHTML = h ? '<div class="stat" style="text-align:left;margin:8px 0 4px;padding:10px 12px;font-size:13px;line-height:1.65">' + h + '</div>' : '' };
      var x = MK && MK.pj.filter(function (z) { return z.nn === n0 })[0];
      if (x) { var age = x.reg ? Math.max(0, (Date.now() - new Date(x.reg)) / 3.156e10) : 0;
        show('<b>📋 ' + esc(x.n) + '</b>' + row('🏢', esc(x.dev || '')) + row('📍', esc(x.area || '') + (x.area ? ', Dubai' : '')) +
          row('🏗️', x.fin ? 'Status: <b>Completed</b>' : 'Status: <b>' + esc(!x.st || /^active$/i.test(x.st) ? 'Under construction' : x.st) + '</b>' + (x.pct != null && x.pct !== '' ? ' · <b>' + Math.round(+x.pct) + '% built</b>' : '')) +
          row('📅', x.reg ? 'Registered with DLD: <b>' + nice(x.reg) + '</b>' + (age >= 1 ? ' (' + Math.floor(age) + ' yr' + (age >= 2 ? 's' : '') + ' ago)' : '') : '') + row('🔑', x.end ? (x.fin ? 'Completed: ' : 'Expected completion: ') + '<b>' + nice(x.end) + '</b>' : '') +
          row('📈', +x.n12 ? fmt(x.n12) + ' sales registered in the last 12 months' + (+x.psf12 ? ' · median AED ' + fmt(x.psf12) + '/sq ft' : '') : '') + '<small class="sub" style="display:block;margin-top:4px">Source: Dubai Land Department (Dubai Pulse open data). Add your booking date and what you paid below.</small>' + (x.slug ? '<div id="pirs"></div>' : '')); if (x.slug) salesInto($('pirs'), x.slug);
        try { if ($('pst')) { var o2 = [].filter.call($('pst').options, function (op) { return x.fin ? /ready|complet|hand/i.test(op.text) : /off|plan|constr/i.test(op.text) })[0]; if (o2) $('pst').value = o2.value } } catch (e) {} return }
      uaeP(function (A) { var y = A.filter(function (z) { return norm(z.n) === n0 })[0]; if (!y) { show(''); return }
        show('<b>📋 ' + esc(y.n) + '</b>' + row('🏢', esc(y.dev || '')) + row('📍', esc((y.cm ? y.cm + ', ' : '') + (EMN[y.em] || ''))) + row('🔑', y.ho ? 'Expected handover: <b>' + esc(y.ho) + '</b>' : '') + row('💳', y.plan ? 'Payment plan: ' + esc(y.plan) : '') +
          '<small class="sub" style="display:block;margin-top:4px">' + esc(EMN[y.em] || 'This emirate') + '\'s land department has no public open data like Dubai\'s, so construction % and registration dates aren\'t available here. Source: listing portals. Add your booking date and what you paid below.</small>') }) }
    function check() {
      if ($('pac').value !== 'prop') return; var ti = $('pan').value.trim(); pinfo(ti); if (!ti) { $('pest').textContent = 'Type the project name, pick bedrooms: today’s value appears here.'; return }
      $('pest').textContent = 'Checking Dubai Land Department sales…';
      estimate(ti, +$('pbr').value, +$('psz').value, function (e, miss) {
        $('plk').href = 'https://www.google.com/search?q=' + encodeURIComponent(ti + ' ' + ($('pbr').value === '0' ? 'studio' : $('pbr').value + ' bedroom') + ' for sale site:bayut.com OR site:propertyfinder.ae');
        var est0 = est; est = e;
        var altH = function (a, lead) { return a && a.length ? '<span style="display:block;margin-top:6px;font-size:12.5px">' + lead + ' ' + a.map(function (n) { return '<a href="#" data-pj="' + esc(n) + '" style="color:#3ce6d2;font-weight:700">' + esc(n) + '</a>' }).join(' · ') + '</span>' : '' };
        var wire = function () { [].forEach.call($('pest').querySelectorAll('[data-pj]'), function (a) { a.onclick = function (ev) { ev.preventDefault(); $('pan').value = a.getAttribute('data-pj'); check() } }) };
        var areaH = (function () { var M = MK, fa = M && findArea(M, ti); if (!fa || !fa.list.length || (e && e.proj && !fa.list.some(function (x) { return norm(x.n) === norm(ti) }) && norm(ti).indexOf(norm(fa.area)) < 0)) return ''; return '<span style="display:block;margin-top:6px;font-size:12.5px">All ' + fa.list.length + ' projects registered in <b>' + esc(fa.area) + '</b>' + (fa.coms.length ? ' (' + esc(fa.coms.map(titled).join(', ')) + ')' : '') + ', newest first: ' + fa.list.map(function (x) { return '<a href="#" data-pj="' + esc(x.n) + '" style="color:#3ce6d2;font-weight:700">' + esc(x.n) + '</a>' + (x.pct != null && x.pct !== '' && !x.fin ? ' <span style="opacity:.6">' + Math.round(x.pct) + '%</span>' : '') }).join(' · ') + '</span>' })();
        if (!e) { if (est0) $('pav').value = ''; $('pest').innerHTML = (!miss.com && !miss.proj ? 'Not found among the DLD-registered projects with sales. Add the area to the title, e.g. “' + esc(ti) + ', JVC”, or type the value yourself.' : 'Not enough registered sales for this one yet. Add the area to the title, or type the value yourself.') + altH(miss.alt, 'Did you mean:') + areaH; wire(); return }
        $('pav').value = e.v; if ($('pao').value) { var g = (e.v - +$('pao').value) / +$('pao').value * 100 }
        $('pest').innerHTML = '<b style="color:#ffd23f">Today’s value ≈ AED ' + fmt(e.v) + '</b>' + (g != null ? ' <span style="color:' + (g >= 0 ? '#3ce6d2' : '#ff8fb0') + '">(' + (g >= 0 ? '+' : '') + g.toFixed(1) + '% on OP)</span>' : '') + '<br>Range ' + fmt(e.lo) + '–' + fmt(e.hi) + ' · <b>' + e.conf + ' confidence</b>' + (e.proj ? '<br><span style="font-size:12.5px">Matched: <b>' + esc(e.proj) + '</b>' + (e.pinfo ? ' (' + esc(e.pinfo) + ')' : '') + '</span>' : '') + (e.has ? '<br><span style="font-size:12.5px;color:#ff8fb0">No ' + esc($('pbr').selectedOptions[0] ? $('pbr').selectedOptions[0].textContent : '') + ' sales registered here yet; sold here: ' + esc(e.has) + '. Check the bedrooms.</span>' : '') + altH(e.alt, e.proj ? 'Not this one?' : 'Is it one of these?') + areaH +
          '<span style="display:block;margin-top:6px;font-size:12px;line-height:1.5">' + e.ev.map(function (x) { return '• ' + esc(x.k) + ': AED ' + fmt(x.psf) + '/sq ft · weight ' + x.w + '%' }).join('<br>') +
          e.adj.map(function (x) { return '<br>• ' + x[0] + ': ' + (x[1] > 0 ? '+' : '') + (x[1] * 100).toFixed(0) + '%' }).join('') +
          '<br>= AED ' + fmt(e.psf) + '/sq ft × ' + fmt(e.sz) + ' sq ft' + (e.typ ? ' (typical size: type yours for a closer value)' : '') + (e.rent ? '<br>Likely rent about AED ' + fmt(e.rent) + ' a year, a ' + e.yld.toFixed(1) + '% gross yield at this value.' : '') + '<br>Sold prices: Dubai Land Department registrations to ' + esc(e.thru || '') + (e.link ? ', via <a href="' + e.link + '" target="_blank" rel="noopener" style="color:#3ce6d2">Data Dubai</a>' : '') + '. An estimate to track your net worth, not a formal RICS valuation.</span>'; wire();
      }, { fl: $('pfl').value, vw: $('pvw').value, cd: $('pcd').value, st: $('pst').value, asks: $('pask').value });
    }
    function scalc() {
      if ($('pac').value !== 'shares') return; var q = +$('shq').value, pr = +$('shp').value, cu = $('shc').value, pd = +$('shb').value;
      fxRate(function (R) { if ($('pac').value !== 'shares') return; var r = 1 / R[cu], h = '';
        if (q && pr) { var v = Math.round(q * pr * r); $('pav').value = v; h = fmt(q) + ' shares × ' + cu + ' ' + pr + ' = ' + cu + ' ' + fmt(q * pr) + (cu !== 'AED' ? ' = <b style="color:#ffd23f">AED ' + fmt(v) + '</b> <span style="font-size:12px;opacity:.7">(1 ' + cu + ' = AED ' + r.toFixed(4) + ')</span>' : '') }
        if (pd) { var po = Math.round(pd * r); $('pao').value = po; if (q && pr) { var gn = (q * pr * r - po) / po * 100; h += '<br>You paid ' + cu + ' ' + fmt(pd) + ' (AED ' + fmt(po) + ') · <b style="color:' + (gn >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (gn >= 0 ? '+' : '') + gn.toFixed(0) + '%</b>' } }
        $('pest').innerHTML = h || esc(FORM.shares[5]) });
    }
    function gcalc() {
      if ($('pac').value !== 'gold') return; var gr = +$('pgg').value, k = $('pgk').value, paid = +$('pao').value;
      goldPrice(function (G) {
        if ($('pac').value !== 'gold') return;
        if (!G) { $('pest').textContent = 'Couldn’t load today’s gold price. Type today’s value yourself.'; return }
        var rate = G.g[k], h = '<b style="color:#ffd23f">Today’s ' + k + 'K gold: AED ' + rate.toFixed(2) + ' a gram</b> <span style="font-size:12px;opacity:.7">(spot price, ' + esc(G.at) + ')</span>';
        if (gr) { var v = Math.round(gr * rate); $('pav').value = v; h += '<br>' + fmt(gr) + ' g × AED ' + rate.toFixed(2) + ' = <b style="color:#ffd23f">AED ' + fmt(v) + ' today</b>';
          if (paid) { var pg = paid / gr, gn = (v - paid) / paid * 100; h += '<br>You paid AED ' + fmt(paid) + ' = AED ' + pg.toFixed(2) + ' a gram · <b style="color:' + (gn >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (gn >= 0 ? '+' : '−') + 'AED ' + fmt(Math.abs(v - paid)) + ' (' + (gn >= 0 ? '+' : '') + gn.toFixed(1) + '%)</b>' } }
        else h += '<br>Type the total grams you own.';
        $('pest').innerHTML = h + '<br><span style="font-size:12px;opacity:.7">Shop buy-back prices are usually a little below spot; jewellery making charges aren’t paid back.</span>';
      });
    }
    var wv = null;
    function wcalc() {
      if ($('pac').value !== 'watch') return; var ti = $('pan').value.trim(), q = encodeURIComponent(ti || 'Rolex');
      $('pwl1').href = 'https://www.chrono24.com/search/index.htm?dosearch=true&query=' + q; $('pwl2').href = 'https://watchcharts.com/watches/search?q=' + q; $('pwl3').href = 'https://www.google.com/search?q=' + q + '+price+pre-owned';
      var fx = $('pwu').value === 'USD' ? 3.6725 : 1, asks = (String($('pwa').value).replace(/,/g, '').match(/\d{3,}(\.\d+)?/g) || []).map(function (x) { return +x * fx }).filter(function (x) { return x > 500 }).sort(function (a, b) { return a - b });
      if (!asks.length) { if (wv && +$('pav').value === wv) $('pav').value = ''; wv = null; $('pest').innerHTML = ti ? 'Open Chrono24 or WatchCharts for <b>' + esc(ti) + '</b>, copy 3–5 prices of the same reference (similar year and set) and paste them above: today’s value appears here.' : FORM.watch[5]; return }
      var md = med(asks), gap = -0.08, adj = [['Dealer asking → typical sale price', gap]], tot = gap;
      ['pwb', 'pwc'].forEach(function (id) { var a = WADJ[id][$(id).value]; if (a[0]) { adj.push([a[1], a[0]]); tot += a[0] } });
      var v = Math.round(md * (1 + tot) / 100) * 100, paid = +$('pao').value; wv = v; $('pav').value = v;
      var h = '<b style="color:#ffd23f">Worth today ≈ AED ' + fmt(v) + '</b>';
      if (paid) { var gn = (v - paid) / paid * 100; h += ' <span style="color:' + (gn >= 0 ? '#3ce6d2' : '#ff8fb0') + '">(' + (gn >= 0 ? '+' : '−') + 'AED ' + fmt(Math.abs(v - paid)) + ', ' + (gn >= 0 ? '+' : '') + gn.toFixed(1) + '% on what you paid)</span>' }
      h += '<span style="display:block;margin-top:6px;font-size:12px;line-height:1.5">• ' + asks.length + ' market price' + (asks.length > 1 ? 's' : '') + ', middle one AED ' + fmt(md) + (asks.length > 1 ? ' (range ' + fmt(asks[0]) + '–' + fmt(asks[asks.length - 1]) + ')' : '') + adj.map(function (x) { return '<br>• ' + x[0] + ': ' + (x[1] > 0 ? '+' : '') + Math.round(x[1] * 100) + '%' }).join('') + '<br>An estimate to track your net worth, not an appraisal. Check again every few months with ↻.</span>';
      $('pest').innerHTML = h;
    }
    ['pwa'].forEach(function (id) { $(id).oninput = wcalc }); ['pwb', 'pwc', 'pwu'].forEach(function (id) { $(id).onchange = wcalc });
    var cv = null, cc = null, ctm = 0;
    function ccalc() {
      if ($('pac').value !== 'crypto') return; var q = $('pan').value, n = +$('pcq').value, paid = +$('pao').value;
      clearTimeout(ctm); ctm = setTimeout(function () { coinId(q, function (C) {
        if ($('pac').value !== 'crypto' || $('pan').value !== q) return;
        if (!C) { cc = null; if (cv && +$('pav').value === cv) $('pav').value = ''; cv = null; $('pest').textContent = q ? 'Coin not found. Try its symbol, e.g. XRP or BTC.' : FORM.crypto[5]; return }
        coinPrice([C.id], function (P) {
          if ($('pan').value !== q) return; var pr = P[C.id];
          if (!pr) { $('pest').textContent = 'Couldn’t load the price for ' + C.sym + ' right now. Type today’s value yourself.'; return }
          cc = { id: C.id, sym: C.sym }; var dp = pr.p >= 100 ? 2 : pr.p >= 1 ? 4 : 8;
          var h = '<b style="color:#ffd23f">' + esc(C.sym) + (C.name ? ' (' + esc(C.name) + ')' : '') + ' today: AED ' + pr.p.toLocaleString('en', { maximumFractionDigits: dp }) + ' each</b>' + (pr.ch != null ? ' <span style="color:' + (pr.ch >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (pr.ch >= 0 ? '+' : '') + pr.ch.toFixed(1) + '% 24h</span>' : '');
          if (n) { var v = Math.round(n * pr.p); cv = v; $('pav').value = v; h += '<br>' + n.toLocaleString('en', { maximumFractionDigits: 8 }) + ' ' + esc(C.sym) + ' × AED ' + pr.p.toLocaleString('en', { maximumFractionDigits: dp }) + ' = <b style="color:#ffd23f">AED ' + fmt(v) + ' today</b>';
            if (paid) { var gn = (v - paid) / paid * 100; h += '<br>You paid AED ' + fmt(paid) + ' = AED ' + (paid / n).toLocaleString('en', { maximumFractionDigits: dp }) + ' each · <b style="color:' + (gn >= 0 ? '#3ce6d2' : '#ff8fb0') + '">' + (gn >= 0 ? '+' : '−') + 'AED ' + fmt(Math.abs(v - paid)) + ' (' + (gn >= 0 ? '+' : '') + gn.toFixed(1) + '%)</b>' } }
          else h += '<br>Now type how many ' + esc(C.sym) + ' you own.';
          $('pest').innerHTML = h + '<br><span style="font-size:12px;opacity:.7">Price: CoinGecko, ' + esc(pr.at) + '. Updates each time you open Portfolio.</span>';
        });
      }) }, 350);
    }
    $('pcq').oninput = ccalc;
    var lman = false, lauto = 0;
    function lcalc() {
      if ($('pac').value !== 'land') return; var cur = $('plc').value, paid = +$('pao').value, g = $('par').value === '' ? DEF.land : +$('par').value, by = +$('ply').value, sz = +$('pls').value, u = $('plu').value;
      var Lb = function (id) { return document.querySelector('label[for="' + id + '"]') }; Lb('pao').textContent = 'Total price you paid (' + cur + ')'; Lb('pav').textContent = 'Worth now (' + cur + ', automatic)';
      // worth now = what you paid, grown by your yearly % from the middle of the year you bought it (you can overwrite it)
      var yrs = by && by <= new Date().getFullYear() ? Math.max(0, (Date.now() - new Date(by, 6, 1)) / 3.15576e10) : 0;
      if (!lman || !+$('pav').value) { lman = false; lauto = paid ? Math.round(paid * Math.pow(1 + g / 100, yrs)) : 0; $('pav').value = lauto || '' }
      var now = +$('pav').value;
      fxRate(function (R) {
        if ($('pac').value !== 'land') return; var r = cur === 'NPR' ? R.NPR : 1, h = '';
        if (!now) { $('pest').textContent = 'Type the size, the total price you paid and the year: today’s worth appears here and goes into your net worth.'; return }
        h = '<b style="color:#ffd23f">Worth now ' + cur + ' ' + fmt(now) + (cur !== 'AED' ? ' = AED ' + fmt(now / r) : '') + '</b> <span style="font-size:12px">(added to your net worth in AED)</span>';
        if (!lman && yrs > 0) h += '<br>' + cur + ' ' + fmt(paid) + ' grown ' + g + '% a year for ' + yrs.toFixed(1) + ' years.';
        if (lman && paid && yrs > 0.5 && now !== paid) h += '<br>Your figure means it grew about <b>' + ((Math.pow(now / paid, 1 / yrs) - 1) * 100).toFixed(1) + '% a year</b> since ' + by + '.';
        if (sz) h += '<br>Per ' + u + ': paid ' + cur + ' ' + fmt(paid / sz) + ' · worth now ' + cur + ' ' + fmt(now / sz);
        h += '<br>At ' + g + '% a year it keeps growing by itself: ' + cur + ' ' + fmt(now * (1 + g / 100)) + ' next year, ' + fmt(now * Math.pow(1 + g / 100, 5)) + ' in 5 years.' + (cur !== 'AED' ? '<br><span style="font-size:12px;opacity:.7">1 AED = NPR ' + R.NPR.toFixed(2) + (R.at === 'approx.' ? ' (approx.)' : '') + '</span>' : '');
        $('pest').innerHTML = h;
      });
    }
    ['pls', 'ply'].forEach(function (id) { $(id).oninput = lcalc }); $('plc').onchange = lcalc; $('pav').addEventListener('input', function () { if ($('pac').value !== 'land') return; lman = +$('pav').value !== lauto; lcalc() }); $('par').addEventListener('input', function () { if ($('pac').value === 'land') lcalc() });
    $('pgg').oninput = gcalc; $('pgk').onchange = gcalc; ['shq', 'shp', 'shb'].forEach(function (x) { $(x).oninput = scalc }); $('shc').onchange = scalc;
    var soon = function () { clearTimeout(tm); tm = setTimeout(check, 500) };
    ['pfl', 'pvw', 'pcd', 'pst'].forEach(function (id) { $(id).onchange = check }); $('pask').oninput = soon;
    $('pan').oninput = function () { if ($('pac').value === 'watch') wcalc(); else if ($('pac').value === 'crypto') ccalc(); else soon() }; $('pan').onchange = function () { if ($('pac').value === 'watch') wcalc(); else if ($('pac').value === 'crypto') ccalc(); else check() }; $('pbr').onchange = check; $('psz').oninput = soon; $('pao').oninput = function () { if ($('pac').value === 'crypto') ccalc(); else if ($('pac').value === 'land') lcalc(); else if ($('pac').value === 'gold') gcalc(); else if ($('pac').value === 'watch') wcalc(); else soon() };
    var addLand = function () {
      var n = $('pan').value.trim(), cur = $('plc').value, paid = +$('pao').value, base = +$('pav').value || paid, g = $('par').value === '' ? DEF.land : +$('par').value;
      if (!n || !base) return; if (!CHK('Add', n, cur === 'AED' ? base : 0)) return; PFOPEN = false;
      fxRate(function (R) { var r = cur === 'NPR' ? R.NPR : 1; p.assets.push({ n: n, cat: 'land', v: Math.round(base / r), op: Math.round(paid / r) || 0, r: g, land: { sz: +$('pls').value || 0, u: $('plu').value, cur: cur, paid: paid, by: +$('ply').value || 0, base: base, at: new Date().toISOString().slice(0, 10), g: g, hist: [[new Date().toISOString().slice(0, 10), base]] } }); put() });
    };
    var CHK = function (what, n, v) { return confirm(what + ' “' + n + '”' + (v ? ' (AED ' + fmt(v) + ')' : '') + '?\n\nThis will change your net worth, the goals that count your assets, debts or properties, your Future plan, and any reminders linked to it.' + (what === 'Remove' ? ' It can\'t be undone.' : '')) };   // confirm before changing what I own / owe (Sam, 10 Dec 2026)
    $('paa').onclick = function () { if ($('pac').value === 'land') return addLand(); var n = $('pan').value.trim(), v = +$('pav').value || +$('pao').value; if (!n || !v) return; if (!CHK('Add', n, v)) return; PFOPEN = false; var c = $('pac').value; p.assets.push({ n: n, cat: c, v: v, op: +$('pao').value || 0, est: est && est.v === v ? { psf: est.psf, sz: est.sz, src: est.src, conf: est.conf, at: new Date().toISOString().slice(0, 10), q: { br: +$('pbr').value, sz: +$('psz').value, fl: $('pfl').value, vw: $('pvw').value, cd: $('pcd').value, st: $('pst').value } } : null, r: $('par').value === '' ? DEF[c] : +$('par').value, dy: DYC[c] && +$('pdy').value > 0 ? +$('pdy').value : undefined, l4: c === 'bank' && /^\d{4}$/.test($('pl4').value.trim()) ? $('pl4').value.trim() : undefined, bt: c === 'bank' && $('pbt') && $('pbt').value !== '__new' ? $('pbt').value : undefined, gold: c === 'gold' && +$('pgg').value ? { g: +$('pgg').value, k: $('pgk').value } : undefined, gs: c === 'gold' && $('pgs') ? $('pgs').value : undefined, sh: c === 'shares' && +$('shq').value ? { q: +$('shq').value, p: +$('shp').value || 0, cur: $('shc').value, paid: +$('shb').value || 0, at: new Date().toLocaleDateString('en-CA') } : undefined, crypto: c === 'crypto' && cc && +$('pcq').value ? { id: cc.id, sym: cc.sym, q: +$('pcq').value } : undefined, watch: c === 'watch' && wv === v ? { at: new Date().toISOString().slice(0, 10), b: $('pwb').value, c: $('pwc').value } : undefined }); put() };
    [].forEach.call(ac.querySelectorAll('[data-av]'), function (e) { e.onchange = function () { p.assets[+e.getAttribute('data-av')].v = +e.value || 0; put() } });
    var psb = document.getElementById('pshot'), psf = document.getElementById('pshf'); if (psb && psf) { psb.onclick = function () { psf.click() }; psf.onchange = function () { var fs = [].slice.call(psf.files || []); if (!fs.length) return; var m = document.getElementById('pshm'); ocrShot(fs, function (t, err) { if (m) m.textContent = ''; psf.value = ''; if (err) { if (m) m.textContent = 'Could not load the screenshot reader. Check your internet.'; return } var rows = parseHold(t); if (!rows.length) { if (m) m.textContent = 'I could not find shares in that picture. Try a clearer screenshot of your holdings list.'; return } shotReview(p, rows, put) }, function (s) { if (m) m.textContent = s }) } }
    [].forEach.call(ac.querySelectorAll('[data-dy]'), function (e) { e.onclick = function (ev) { ev.preventDefault(); var a = p.assets[+e.getAttribute('data-dy')]; ASK('💵 Income it pays you', [{ l: 'Dividends, interest or profit share it pays a year (%). 0 = it only grows in value.', t: 'number', v: a.dy || '' }], function (v) { var x = Math.max(0, parseFloat(String(v[0]).replace(/,/g, '.')) || 0); if (x > 0) a.dy = x; else delete a.dy; put() }) } });
    [].forEach.call(ac.querySelectorAll('[data-rv]'), function (e) { e.onclick = function () { var a = p.assets[+e.getAttribute('data-rv')], q = a.est.q; e.textContent = '…'; estimate(a.n, q.br, q.sz, function (r) { if (!r) { e.textContent = '↻'; return } a.v = r.v; a.est = { psf: r.psf, sz: r.sz, src: r.src, conf: r.conf, at: new Date().toISOString().slice(0, 10), q: q }; put() }, q) } });
    [].forEach.call(ac.querySelectorAll('[data-cq]'), function (e) { e.onclick = function (ev) {
      ev.preventDefault(); var a = p.assets[+e.getAttribute('data-cq')];
      ASK('🪙 Live crypto price', [{ l: 'Which coin? (e.g. XRP or BTC)', v: a.n.split(' ')[0] }, { l: 'How many do you own?', t: 'number' }], function (v) { var sym = v[0].trim(), q = parseFloat(String(v[1]).replace(/,/g, '')); if (!sym || !(q > 0)) return;
      coinId(sym, function (C) { if (!C) return alertMsg('Coin not found: ' + sym);
        if (!a.op && a.v) a.op = a.v; a.crypto = { id: C.id, sym: C.sym, q: q }; coinPrice([C.id], function (P) { if (P[C.id]) { a.crypto.p = P[C.id].p; a.v = Math.round(q * P[C.id].p) } put() }) }) });
    } });
    [].forEach.call(ac.querySelectorAll('[data-lu]'), function (e) { e.onclick = function (ev) {
      ev.preventDefault(); var a = p.assets[+e.getAttribute('data-lu')], L = a.land, est = Math.round(landNow(L));
      ASK('🏞️ Update “' + a.n + '”', [{ l: 'What is it worth now, in ' + L.cur + '? (our estimate: ' + fmt(est) + ')', v: est, t: 'number' }], function (v1) { var nv = parseFloat(String(v1[0]).replace(/,/g, '')); if (!(nv > 0)) return;
      var yrs = (Date.now() - new Date(L.at)) / 3.15576e10, real = yrs > 0.2 ? (Math.pow(nv / L.base, 1 / yrs) - 1) * 100 : null, since = L.paid && L.by && new Date().getFullYear() > L.by ? (Math.pow(nv / L.paid, 1 / (new Date().getFullYear() - L.by)) - 1) * 100 : null;
      var sug = since != null ? since : real != null ? real : L.g;
      ASK('Yearly appreciation % to use from now on', [{ l: (real != null ? 'Since your last check it grew about ' + real.toFixed(1) + '% a year.\n' : '') + (since != null ? 'Since you bought it: about ' + since.toFixed(1) + '% a year (average).\n' : '') + 'Yearly %', v: (+sug || 0).toFixed(1), t: 'number' }], function (v2) { var ng = parseFloat(v2[0]);
      L.base = nv; L.at = new Date().toISOString().slice(0, 10); if (!isNaN(ng)) L.g = ng; (L.hist = L.hist || []).push([L.at, nv]); a.r = L.g;
      fxRate(function (R) { a.v = Math.round(nv / (L.cur === 'NPR' ? R.NPR : 1)); put() }) }) });
    } });
    [].forEach.call(ac.querySelectorAll('[data-su]'), function (e) { e.onclick = function (ev) {
      ev.preventDefault(); var a = p.assets[+e.getAttribute('data-su')], h = a.sh || { q: '', p: '', cur: 'USD', paid: '' };
      ASK('📊 ' + a.n, [{ l: 'Number of shares', v: h.q, t: 'number' }, { l: 'Price per share today', v: h.p, t: 'number' }, { l: 'Currency', v: h.cur, o: ['USD', 'AED', 'EUR', 'GBP', 'INR', 'NPR', 'SAR'] }, { l: 'Total you paid (same currency, optional)', v: h.paid || '', t: 'number' }], function (v) {
        var q = +v[0], pr = +v[1], cu = v[2], pd = +v[3] || 0; if (!(q > 0) || !(pr > 0)) return;
        a.sh = { q: q, p: pr, cur: cu, paid: pd, at: new Date().toLocaleDateString('en-CA') };
        fxRate(function (R) { var r = 1 / R[cu]; a.v = Math.round(q * pr * r); if (pd) a.op = Math.round(pd * r); put() }) });
    } });
    // ✏️ edit any asset: name, what you paid, what it's worth, yearly growth; gold also grams and purity (Sam, 13 Dec 2026)
    [].forEach.call(ac.querySelectorAll('[data-aed]'), function (e) { e.onclick = function () { var a = p.assets[+e.getAttribute('data-aed')], auto = !!(a.gold || a.crypto || a.sh || a.land);
      var TK = Object.keys(CAT), TL = TK.map(function (c) { return CAT[c][0] + ' ' + CAT[c][1] });   // change the type of an asset (Sam, 1 Jan 2027)
      var F = [{ l: 'Name', v: a.n }, { l: 'Type', v: CAT[a.cat] ? CAT[a.cat][0] + ' ' + CAT[a.cat][1] : TL[TL.length - 1], o: TL }, { l: 'What I paid in total (AED)', v: Math.round(+a.op || 0) || '', t: 'number' }];
      if (!auto) F.push({ l: 'What it is worth today (AED)', v: Math.round(+a.v || 0), t: 'number' });
      F.push({ l: 'Expected yearly growth in value % (price going up)', v: a.r != null ? a.r : '', t: 'number' });
      if (DYC[a.cat]) F.push({ l: '💵 Pays me income every year % (staking, dividends, interest, profit share; 0 = none)', v: +a.dy > 0 ? a.dy : '', t: 'number' });   // Sam, 1 Jan 2027
      if (a.cat === 'gold') F.push({ l: 'What kind of gold', v: a.gs || GK[0], o: GK });
      if (a.gold) { F.push({ l: 'Total grams', v: a.gold.g, t: 'number' }); F.push({ l: 'Purity (karat)', v: String(a.gold.k || '24'), o: ['24', '22', '21', '18'] }) }
      if (a.cat === 'bank') F.push({ l: 'Account type', v: a.bt || BT0[0], o: btList(p) });
      if (a.cat === 'bank') F.push({ l: 'Last 4 digits of this account (bank SMS use it to pick the right account)', v: a.l4 || '', t: 'number' });   // Sam, 15 Dec 2026
      ASK('✏️ Edit “' + a.n + '”', F, function (v) { var j = 0, nm = String(v[j++] || '').trim(), ti = TL.indexOf(v[j++]), nc = ti >= 0 ? TK[ti] : a.cat, opS = v[j], op = parseFloat(v[j++]); if (nm) a.n = nm.slice(0, 60); if (op >= 0 && opS !== '') a.op = Math.round(op); else if (opS === '') delete a.op;
        if (!auto) { var nv = parseFloat(v[j++]); if (nv >= 0) { a.v = Math.round(nv); delete a.est } }
        var r = parseFloat(v[j++]); if (!isNaN(r)) a.r = Math.max(-50, Math.min(100, r));
        if (DYC[a.cat]) { var y = parseFloat(String(v[j++] == null ? '' : v[j - 1]).replace(/,/g, '.')); if (y > 0) a.dy = Math.min(100, y); else delete a.dy }
        if (a.cat === 'gold') a.gs = v[j++] || a.gs;
        if (a.gold) { var g = parseFloat(v[j++]); if (g > 0) a.gold.g = g; a.gold.k = v[j++] || a.gold.k; delete a.gold.rate }
        if (a.cat === 'bank') a.bt = v[j++] || a.bt;
        if (a.cat === 'bank') { var l4 = String(v[j++] || '').replace(/\D/g, '').slice(-4); if (l4.length === 4) a.l4 = l4; else if (!l4) delete a.l4 }
        if (nc && nc !== a.cat) { a.cat = nc; OPENG[nc] = true }
        put() }) } });
    [].forEach.call(ac.querySelectorAll('[data-gg]'), function (e) { e.onclick = function () { var a = p.assets[+e.getAttribute('data-gg')]; ASK('⚖️ Gold in “' + a.n + '”', [{ l: 'Total grams', t: 'number' }, { l: 'Purity (karat)', v: '22', o: ['24', '22', '21', '18'] }], function (v) { var g = parseFloat(v[0]); if (!(g > 0)) return; if (!a.op && a.v) a.op = a.v; a.gold = { g: g, k: v[1] }; put() }) } });
    [].forEach.call(ac.querySelectorAll('[data-ax]'), function (e) { e.onclick = function () { var a = p.assets[+e.getAttribute('data-ax')]; if (!a || !CHK('Remove', a.n, a.v)) return; p.assets.splice(+e.getAttribute('data-ax'), 1); put() } });
    // 3 · debts
    var dh = '<div class="h2">⚠️ What I owe</div><p class="sub" style="font-size:11.5px;margin:0 0 6px">Loans and mortgages go down each month, assuming each payment is made on time. Credit card balances stay as you enter them: update them after you pay.</p>' + p.debts.map(function (d, i) { var cd = d.cat === 'card'; return '<div class="li"><span class="tx">' + esc(d.n) + '<br><small class="sub">' + (cd ? d.rate + '%' + (d.c4 ? ' · card ••' + esc(d.c4) : '') + (+d.lim ? ' · limit ' + fmt(d.lim) : '') + ' · ' + (d.sms ? '<span style="color:#3ce6d2">updated from bank SMS ' + esc(d.sms) + '</span>' : 'changes only when you spend or pay') : d.rate + '% · pays ' + fmt(d.pay) + '/mo') + (!cd && d.pay && /^(car|loan|mort)$/.test(d.cat || '') ? ' · goes down by itself every month' + (d.bal > 0 && d.pay > d.bal * (d.rate || 0) / 1200 ? ', paid off in about ' + Math.ceil(Math.log(d.pay / (d.pay - d.bal * (d.rate || 0) / 1200)) / Math.log(1 + (d.rate || 0) / 1200) || d.bal / d.pay) + ' months' : '') : '') + '</small></span><input class="in" style="width:110px;margin:0" type="number" data-dv="' + i + '" value="' + d.bal + '" aria-label="Balance of ' + esc(d.n) + '"><button class="x" data-dpy="' + i + '" aria-label="I made a payment on ' + esc(d.n) + '" title="I made a payment">💸</button><button class="x" data-de="' + i + '" aria-label="Edit ' + esc(d.n) + '" title="Edit" style="color:#F3DC97">✏️</button><button class="x" data-dx="' + i + '" aria-label="Remove">✕</button></div>' }).join('') +
      '<div class="grid2" style="margin-top:8px"><input class="in" id="pdn" placeholder="Name, e.g. Credit card"><select class="sel" id="pdc">' + Object.keys(DC).map(function (c) { return '<option value="' + c + '">' + DC[c] + '</option>' }).join('') + '<option value="__newd">➕ Add a new type…</option></select></div><div class="grid2"><input class="in" id="pdb" type="number" placeholder="Balance (AED)"><input class="in" id="pdr" type="number" step="0.1" placeholder="Interest % a year"></div><input class="in" id="pdp" type="number" placeholder="Monthly payment (AED)"><div class="grid2" id="pdcc" style="display:none"><input class="in" id="pdl" inputmode="numeric" maxlength="4" placeholder="Card last 4 digits"><input class="in" id="pdm" type="number" placeholder="Credit limit (AED)"></div><p class="sub" id="pdcn" style="display:none;font-size:12.5px;margin:2px 0 6px">💳 With the bank-SMS automation, this card\'s balance updates by itself: purchases and withdrawals add, your bill payments take off. Nothing is deducted automatically each month.</p><button class="btn full" id="pda">+ Add debt</button><button class="btn ghost full" id="pdk" style="display:none;margin-top:6px">Cancel</button>';
    var dc = card(dh);
    var dEd = -1;   // index of the debt being edited, -1 = adding a new one
    $('pda').onclick = function () {
      var n = $('pdn').value.trim(), b = +$('pdb').value; if (!n || !b) return;
      var o = { n: n, cat: $('pdc').value, bal: b, rate: +$('pdr').value || 0, pay: +$('pdp').value || 0, base: b, at: new Date().toISOString().slice(0, 10) };
      if (dEd >= 0 && p.debts[dEd]) ['c4', 'lim', 'sms', 'log'].forEach(function (f) { if (p.debts[dEd][f] != null) o[f] = p.debts[dEd][f] });   // keep the card link and its SMS history
      if (o.cat === 'card') { var l4 = ($('pdl').value || '').replace(/\D/g, '').slice(-4); if (l4.length === 4) o.c4 = l4; else delete o.c4; if (+$('pdm').value > 0) o.lim = +$('pdm').value; else delete o.lim }
      if (!CHK(dEd >= 0 && p.debts[dEd] ? 'Save changes to' : 'Add', o.n, o.bal)) return; if (dEd >= 0 && p.debts[dEd]) p.debts[dEd] = o; else p.debts.push(o); put();
    };
    var ccShow = function () { var on = $('pdc').value === 'card'; $('pdcc').style.display = on ? '' : 'none'; $('pdcn').style.display = on ? '' : 'none' }; $('pdc').onchange = function () { var sl = $('pdc'); if (sl.value === '__newd') { sl.value = Object.keys(DC)[0]; ccShow(); if (window.ASK) ASK('➕ New kind of debt', [{ l: 'Name (e.g. Family loan, Gold loan, Tuition loan)', v: '' }], function (v) { var n = String(v[0] || '').trim().slice(0, 30); if (!n) return; var k2 = 'd' + Date.now().toString(36); p.dtypes = p.dtypes || []; p.dtypes.push({ k: k2, n: n }); DC[k2] = n; var op = document.createElement('option'); op.value = k2; op.textContent = n; sl.insertBefore(op, sl.querySelector('[value=__newd]')); sl.value = k2; ccShow(); try { k.save() } catch (eS) {} }); return } ccShow() }; ccShow();
    $('pdk').onclick = function () { dEd = -1; ['pdn', 'pdb', 'pdr', 'pdp', 'pdl', 'pdm'].forEach(function (id) { $(id).value = '' }); $('pda').textContent = '+ Add debt'; $('pdk').style.display = 'none' };
    [].forEach.call(dc.querySelectorAll('[data-de]'), function (e) { e.onclick = function () {
      dEd = +e.getAttribute('data-de'); var d = p.debts[dEd];
      $('pdn').value = d.n; $('pdc').value = DC[d.cat] ? d.cat : Object.keys(DC)[0]; $('pdb').value = d.bal; $('pdr').value = d.rate || ''; $('pdp').value = d.pay || ''; $('pdl').value = d.c4 || ''; $('pdm').value = d.lim || ''; ccShow();
      $('pda').textContent = '✓ Save changes'; $('pdk').style.display = '';
      var y = $('pdn').getBoundingClientRect().top + window.pageYOffset - 120; window.scrollTo({ top: y, behavior: 'smooth' }); $('pdn').focus();
    } });
    [].forEach.call(dc.querySelectorAll('[data-dv]'), function (e) { e.onchange = function () { var x = p.debts[+e.getAttribute('data-dv')], was = +x.bal || 0, nv = +e.value || 0; x.bal = x.base = nv; x.at = new Date().toISOString().slice(0, 10);
      if (nv < was && window.MONEY && MONEY.debtPay) { put(); setTimeout(function () { MONEY.debtPay(D, x, { v: was - nv, only: 1 }, function () { k.save(); k.go(GT) }) }, 60); return }   // a payment also leaves one of your accounts (Sam, 15 Dec 2026)
      put() } });
    [].forEach.call(dc.querySelectorAll('[data-dpy]'), function (e) { e.onclick = function () { var x = p.debts[+e.getAttribute('data-dpy')]; if (x && window.MONEY && MONEY.debtPay) MONEY.debtPay(D, x, {}, function () { k.save(); k.go(GT) }) } });
    [].forEach.call(dc.querySelectorAll('[data-dx]'), function (e) { e.onclick = function () { var d = p.debts[+e.getAttribute('data-dx')]; if (!d || !CHK('Remove', d.n, d.bal)) return; p.debts.splice(+e.getAttribute('data-dx'), 1); put() } });
    // 2b · money goals (e.g. a property deposit by a date) and money already on its way (pending commission, bonus)
    (function () {
      S.goals = S.goals || []; S.pending = S.pending || [];
      var m = money(p), ym = function (d) { var x = new Date(d + '-01'); return isNaN(x) ? d : x.toLocaleString('en-US', { month: 'short', year: 'numeric' }) };
      // goals and money coming in as picture boxes, details behind (i) (Sam, 2 Jan 2027)
      var emo = function (n, d) { var m0 = String(n).match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u); return m0 ? [m0[1], String(n).slice(m0[0].length)] : [/home|house|villa|propert|deposit|flat|apartment/i.test(n) ? '🏠' : /car/i.test(n) ? '🚗' : /holiday|trip|travel/i.test(n) ? '✈️' : /school|uni|educat/i.test(n) ? '🎓' : /wedding/i.test(n) ? '💍' : /debt|loan/i.test(n) ? '🔓' : /rain|emergen|safety/i.test(n) ? '🛟' : /business/i.test(n) ? '💼' : d, n] };
      var gbox = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:10px';
      var GL = gList(D), gT = function (g) { return window.ONB && ONB.gTitle ? ONB.gTitle(g) : String(g.text || '') }, needP = function (g) { return !(g.plan || g.lad || g.pm) };
      var gAmt = function (g) { return +g.amt > 0 ? (g.unit && g.unit !== 'AED' ? fmt(g.amt) + ' ' + esc(g.unit) : 'AED ' + fmt(g.amt)) : (g.lad ? '🪜 levels' : '📏 parameters') };
      var gBy = function (g) { var b = String(g.by || ''); return /^\d{4}$/.test(b) ? b : b ? ym(b.slice(0, 7)) : '' };
      var gl = GL.length ? '<div style="' + gbox + '">' + GL.map(function (x, i) { var g = x.g, e = emo(gT(g), '🎯'), np = needP(g); return '<div class="stat" data-gopen="' + esc(x.id) + '" role="button" tabindex="0" style="position:relative;text-align:center;padding:14px 8px 12px;cursor:pointer' + (np ? ';border:1.5px dashed #ff9f43' : '') + '">' + (x.id !== 'main' ? '<button class="x" data-gx="' + esc(x.id) + '" aria-label="Remove" style="position:absolute;top:4px;right:6px;opacity:.55">✕</button>' : '<span style="position:absolute;top:6px;left:8px;font-size:14px" title="Ultimate Goal">🏆</span>') + '<div style="font-size:38px;line-height:1.1">' + e[0] + '</div><b style="display:block;margin-top:6px;font-size:13.5px;line-height:1.3">' + esc(e[1]) + '</b><b style="display:block;margin-top:4px;font:900 15px Montserrat,system-ui;color:#ffd23f">' + gAmt(g) + '</b>' + (gBy(g) ? '<small style="display:inline-block;margin-top:5px;padding:2px 9px;border-radius:999px;border:1px solid rgba(196,156,71,.6);font-size:11px;font-weight:800">📅 ' + esc(gBy(g)) + '</small>' : '') + (np ? '<small style="display:block;margin-top:6px;font-weight:800;font-size:11.5px;color:#ff9f43">⚙️ Set parameters ›</small>' : '<small style="display:block;margin-top:6px;font-weight:700;font-size:11px;opacity:.7">Open in Goals ›</small>') + '</div>' }).join('') + '</div>' : '';
      var XG = S.xgoals || [], xgl = XG.length ? '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:800;color:#9FB2CF">📦 Older money targets, not in your goals (' + XG.length + ')</summary>' + XG.map(function (g, i) { return '<div class="li" style="align-items:center"><span class="tx">' + esc(g.n) + '<br><small class="sub">AED ' + fmt(g.amt) + (g.by ? ' · ' + esc(ym(g.by)) : '') + '</small></span><button class="btn ghost sm" data-xga="' + i + '" style="flex:none;padding:4px 10px;min-height:0">➕ Make it a goal</button><button class="x" data-xgx="' + i + '" aria-label="Remove">✕</button></div>' }).join('') + '</details>' : '';
      var pl = S.pending.length ? '<div style="' + gbox + '">' + S.pending.map(function (x, i) { var e = emo(x.n, '💸'); return '<div class="stat" style="position:relative;text-align:center;padding:14px 8px 12px"><button class="x" data-px="' + i + '" aria-label="Remove" style="position:absolute;top:4px;right:6px;opacity:.55">✕</button><div style="font-size:34px;line-height:1.1">' + e[0] + '</div><b style="display:block;margin-top:6px;font-size:13.5px;line-height:1.3">' + esc(e[1]) + '</b><b style="display:block;margin-top:4px;font:900 15px Montserrat,system-ui;color:#3ce6d2">AED ' + fmt(x.amt) + '</b><button class="btn ghost sm" data-pr="' + i + '" title="Received: move to Bank & cash" style="margin-top:6px;padding:3px 10px;min-height:0;color:#3ce6d2">✓ Received</button></div>' }).join('') + '</div>' : '';
      var d3 = new Date(); d3.setFullYear(d3.getFullYear() + 3); var def = d3.toISOString().slice(0, 7);
      var pI = window.PLI || function () { return '' }, K2 = function (v) { v = +v || 0; return Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + 'K' : fmt(v) };
      var sb = function (e, v, t, c) { return '<div class="stat" style="text-align:center;padding:10px 4px;min-width:0"><div style="font-size:26px;line-height:1.1">' + e + '</div><b style="display:block;margin-top:3px;font:900 15px Montserrat,system-ui;color:' + c + '">AED ' + K2(v) + '</b><small style="font-weight:800;font-size:11px">' + t + '</small></div>' };
      var sumH = m.need ? '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">' + sb('🎯', m.need, 'my goals', '#ffd23f') + sb('✅', m.have, 'ready', '#3ce6d2') + sb('⏳', m.gap, 'still needed', m.gap ? '#ff8fb0' : '#3ce6d2') + '</div>' +
        (m.gap ? '<div style="position:relative;margin-top:10px;padding:10px 34px 10px 12px;border-radius:14px;background:rgba(11,31,58,.55);border:1px solid ' + (m.canSave >= m.gap ? '#3ce6d2' : '#ff9f43') + ';font:800 13.5px Montserrat,system-ui;text-align:center">' + (m.canSave >= m.gap ? '✅ On track: AED ' + fmt(m.perMo) + ' a month gets you there' : '⚠️ Save AED ' + fmt(m.perMo) + ' a month to get there') + pI('Goals AED ' + fmt(m.need) + ' · ready AED ' + fmt(m.have) + ' (cash ' + fmt(m.cash) + (m.pend ? ' + coming ' + fmt(m.pend) : '') + ') · still needed AED ' + fmt(m.gap) + '. Over ' + m.M + ' months that is AED ' + fmt(m.perMo) + ' a month. You can save about AED ' + fmt(Math.round(m.canSave / m.H)) + ' a month on average' + (m.canSave >= m.gap ? ': that covers it.' : ': short by AED ' + fmt(m.gap - m.canSave) + ' in total. Fill in Moment of Truth to check.') + (m.dfM ? ' Debts are paid off in ' + m.dfM + ' months, then their AED ' + fmt(m.freed) + ' a month goes to your goals.' : '')).replace('class="pl-i"', 'class="pl-i" style="top:9px;right:9px"') + '</div>' : '<div style="margin-top:10px;text-align:center;font:800 14px Montserrat,system-ui;color:#3ce6d2">🎉 Your goals are covered!</div>') : '';
      var h = '<div class="h2">🎯 My money goals</div>' + pI('What you need, by when. Cash in the bank and money already on its way (pending commission, bonus, sale) count toward it.') + (gl || '<p class="sub" style="text-align:center">🎯 Add your first goal below.</p>') + sumH + xgl +
        '<details style="margin-top:12px"' + (GL.length ? '' : ' open') + '><summary style="cursor:pointer;font-weight:800;color:#F3DC97">➕ Add a goal</summary><div class="grid2" style="margin-top:8px"><input class="in" id="gn" placeholder="e.g. Deposit for 3rd property"><input class="in" id="ga" type="number" placeholder="Amount (AED)"></div><div class="grid2"><div><label class="lbl" for="gb">By</label><input class="in" id="gb" type="month" value="' + def + '"></div><div style="display:flex;align-items:flex-end"><button class="btn full" id="gad">+ Add goal</button></div></div></details>' +
        '<div class="h2" style="margin-top:16px;font-size:18px">💸 Money coming in</div>' + (pl || '<p class="sub" style="text-align:center">Pending commission, bonus or a sale? Add it here.</p>') +
        '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:800;color:#F3DC97">➕ Add money coming in</summary><div class="grid2" style="margin-top:8px"><input class="in" id="pn" placeholder="e.g. Pending commission"><input class="in" id="pa" type="number" placeholder="Amount (AED)"></div><button class="btn ghost full" id="pad">+ Add money coming in</button></details>' +
        '';
      var gcard = card(h);
      $('gad').onclick = function () { var n = $('gn').value.trim(), a = +$('ga').value; if (!n || !a) return; D.goals = D.goals || []; D.goals.push({ id: 'g' + Date.now().toString(36), typeSet: 1, type: 'per', text: n, by: $('gb').value || def, amt: Math.round(a), unit: 'AED', at: new Date().toISOString().slice(0, 10), fromPort: 1 }); gsync(D, p); k.save(); if (window.FX && window.FX.toast) window.FX.toast('🎯 Added to your goals · set its parameters any time'); k.go(GT) };
      var openG = function (id) { var g = id === 'main' ? Object.assign({ main: 1 }, D.goal) : (D.goals || []).filter(function (q) { return q.id === id })[0]; if (!g) return; k.go('plan'); setTimeout(function () { if (window.ONB && ONB.addGoal) ONB.addGoal(D, { save: k.save, go: k.go, card: k.card, esc: esc }, g) }, 450) };
      [].forEach.call(gcard.querySelectorAll('[data-gopen]'), function (e) { e.onclick = function (ev) { if (ev.target.closest('[data-gx]')) return; openG(e.getAttribute('data-gopen')) } });
      [].forEach.call(gcard.querySelectorAll('[data-xga]'), function (e) { e.onclick = function () { var x = XG.splice(+e.getAttribute('data-xga'), 1)[0]; if (!x) return; D.goals = D.goals || []; D.goals.push({ id: 'g' + Date.now().toString(36), typeSet: 1, type: 'per', text: String(x.n).replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, ''), by: x.by, amt: Math.round(+x.amt), unit: 'AED', at: new Date().toISOString().slice(0, 10), fromPort: 1 }); gsync(D, p); k.save(); k.go(GT) } });
      [].forEach.call(gcard.querySelectorAll('[data-xgx]'), function (e) { e.onclick = function () { var x = XG[+e.getAttribute('data-xgx')]; if (x && !confirm('Remove “' + x.n + '”?')) return; XG.splice(+e.getAttribute('data-xgx'), 1); k.save(); k.go(GT) } });
      $('pad').onclick = function () { var n = $('pn').value.trim(), a = +$('pa').value; if (!n || !a) return; S.pending.push({ n: n, amt: a }); k.save(); k.go(GT) };
      [].forEach.call(gcard.querySelectorAll('[data-gx]'), function (e) { e.onclick = function (ev) { ev.stopPropagation(); var id = e.getAttribute('data-gx'), g0 = (D.goals || []).filter(function (q) { return q.id === id })[0]; if (!g0 || !confirm('Are you ready to remove the goal “' + String(g0.text || '').slice(0, 80) + '”' + (+g0.amt > 0 ? ' (AED ' + fmt(g0.amt) + ')' : '') + '?\n\nIt is removed from Goals and your dial too.')) return; var t0 = new Date().toISOString().slice(0, 10); D.cal = (D.cal || []).filter(function (c) { return !(c.gid === id && (c.rep || (!c.done && c.date >= t0))) }); if (window.GPLAN && GPLAN.clearCal) try { GPLAN.clearCal(D, g0) } catch (eC) {} if (window.ONB && ONB.dropGoal) try { ONB.dropGoal(D, id, g0.text) } catch (eD) {} D.goals = D.goals.filter(function (q) { return q.id !== id }); gsync(D, p); k.save(); k.go(GT) } });
      [].forEach.call(gcard.querySelectorAll('[data-px]'), function (e) { e.onclick = function () { var x0 = S.pending[+e.getAttribute('data-px')]; if (x0 && !confirm('Remove “' + x0.n + '” (AED ' + fmt(x0.amt) + ') from money coming in?' + (x0.deal ? '\n\nIf it was paid, tap ✓ Received instead.' : ''))) return; S.pending.splice(+e.getAttribute('data-px'), 1); k.save(); k.go(GT) } });
      [].forEach.call(gcard.querySelectorAll('[data-pr]'), function (e) { e.onclick = function () { var x = S.pending[+e.getAttribute('data-pr')]; if (!x) return;
        // a commission box is linked to its deal: receiving it marks the deal paid and adds it to your commission account (Sam, 2 Jan 2027)
        var dl = x.deal && D.plan && (D.plan.deals || []).filter(function (q) { return q.id === x.deal })[0];
        if (dl && window.PLAN && PLAN.rcv) { var acc = window.PLCOMMACC ? PLCOMMACC(D) : null; if (!confirm('✅ ' + x.n + ': AED ' + fmt(x.amt) + ' received?\n\nIt goes into ' + (acc ? acc.n : 'your commission account') + ' and the deal is marked paid.')) return; PLAN.rcv(D, dl, x.amt, new Date().toISOString().slice(0, 10)); k.save(); k.go(GT); return }
        S.pending.splice(+e.getAttribute('data-pr'), 1); p.assets.push({ n: x.n + ' (received)', cat: 'bank', v: x.amt, r: DEF.bank }); put() } });
    })();
    // 3a · Moment of Truth: all money in vs all money out, the gap, and where it goes wrong
    (function () {
      var cin = cinOf;
      var EB = [['housing', '🏠 Housing (rent, service charge)'], ['bills', '🍽️ Food & bills'], ['transport', '🚗 Transport'], ['family', '👨‍👩‍👧 Family, school & sending home'], ['life', '🛍️ Lifestyle & wants']];
      var xb = S.exb || {}, xs = EB.reduce(function (t, e) { return t + (+xb[e[0]] || 0) }, 0);
      if (xs) S.expenses = xs;
      var earned = +S.earned || 0, other = +S.otherin || 0, pas = p.assets.reduce(function (t, a) { return t + cin(a) }, 0), inc = earned + other + pas;
      var ex = +S.expenses || 0, dpay = p.debts.reduce(function (t, d) { return t + (+d.pay || 0) }, 0), acost = p.assets.reduce(function (t, a) { return t + (+a.cout || 0) }, 0), outg = ex + dpay + acost;
      var save = +S.monthly || 0, gap = inc - outg, free = gap - save, ratio = inc ? outg / inc : 0;
      var col = !inc ? '#8b9bb4' : ratio > 1 ? '#ff5d7a' : ratio > 0.9 ? '#ff9f43' : ratio > 0.7 ? '#F3DC97' : '#3ce6d2';
      // gauge: share of income that goes out (0 to 120%)
      var ang = Math.min(1.2, ratio) / 1.2 * 180, R = 110, cx = 140, cy = 130, pt = function (a) { var r = (180 - a) * Math.PI / 180; return (cx + R * Math.cos(r)).toFixed(1) + ' ' + (cy - R * Math.sin(r)).toFixed(1) };
      var arc = function (a0, a1, c) { return '<path d="M ' + pt(a0) + ' A ' + R + ' ' + R + ' 0 0 1 ' + pt(a1) + '" stroke="' + c + '" stroke-width="22" fill="none"/>' };
      var g = '<svg viewBox="0 0 280 160" style="width:100%;max-width:340px;display:block;margin:6px auto 0">' + arc(0, 105, '#2c7a6f') + arc(105, 135, '#7a6a2c') + arc(135, 150, '#7a4a1c') + arc(150, 180, '#7a2c3c') +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + pt(ang).split(' ')[0] + '" y2="' + pt(ang).split(' ')[1] + '" stroke="' + col + '" stroke-width="5" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + col + '"/>' +
        '<text x="' + cx + '" y="' + (cy - 34) + '" text-anchor="middle" fill="' + col + '" font-size="30" font-weight="900" font-family="Montserrat,system-ui">' + (inc ? Math.round(ratio * 100) + '%' : '—') + '</text>' +
        '<text x="' + cx + '" y="' + (cy - 12) + '" text-anchor="middle" fill="#cfd8e6" font-size="11" font-weight="700" font-family="Montserrat,system-ui">OF YOUR INCOME GOES OUT</text>' +
        '<text x="22" y="152" fill="#3ce6d2" font-size="10" font-weight="700">SAFE</text><text x="232" y="152" fill="#ff5d7a" font-size="10" font-weight="700">DANGER</text></svg>';
      // where it goes wrong
      var W2 = [], ok = [];
      var cash = p.assets.filter(function (a) { return a.cat === 'bank' }).reduce(function (t, a) { return t + a.v }, 0);
      if (!inc) W2.push(['📝', 'Add your monthly income below to see your moment of truth.']);
      else {
        if (gap < 0) W2.push(['🚨', 'You spend <b>AED ' + fmt(-gap) + ' more than comes in</b> every month. That shortfall is coming from savings or debt.']);
        if (gap >= 0 && free < 0) W2.push(['⚠️', 'You plan to save AED ' + fmt(save) + ', but only <b>AED ' + fmt(gap) + '</b> is left after your bills. Short by <b>AED ' + fmt(-free) + '</b> a month.']);
        if (dpay / inc > 0.35) W2.push(['💳', 'Debt payments take <b>' + Math.round(dpay / inc * 100) + '%</b> of your income. Keep them under 30–35%.']);
        p.debts.filter(function (d) { return (+d.rate || 0) >= 15 }).forEach(function (d) { W2.push(['🔥', '<b>' + esc(d.n) + '</b> charges ' + d.rate + '% a year. Clear it first: nothing you invest beats that.']) });
        if (ex / inc > 0.6) W2.push(['🏷️', 'Living costs are <b>' + Math.round(ex / inc * 100) + '%</b> of your income. Aim for under 50–60%.']);
        if (xs && (+xb.life || 0) > inc * 0.3) W2.push(['🛍️', 'Lifestyle & wants: <b>AED ' + fmt(+xb.life) + '</b>, over 30% of your income.']);
        if (acost) W2.push(['⚠️', 'Things you own cost you <b>AED ' + fmt(acost) + '</b> a month (car, a home you live in…). Rich Dad calls these liabilities.']);
        if (ex && cash < ex * 3) W2.push(['🛟', 'Your cash covers <b>' + (cash / ex).toFixed(1) + ' months</b> of expenses. Build it to 3–6 months first.']);
        if (!pas) W2.push(['⏳', 'All your income is earned. If you stop working, it stops. Start one asset that pays you.']);
        if (earned && save / earned < 0.1) W2.push(['💰', 'You pay yourself first only <b>' + Math.round(save / earned * 100) + '%</b>. Aim for 10–20% before you spend.']);
        if (gap > 0 && free >= 0) ok.push('✅ You keep <b>AED ' + fmt(gap) + '</b> a month before saving' + (save ? ', and <b>AED ' + fmt(free) + '</b> is still free after you pay yourself first' : '') + '.');
        if (cash >= ex * 6 && ex) ok.push('✅ Emergency fund: ' + (cash / ex).toFixed(1) + ' months covered.');
        if (pas && pas >= outg) ok.push('✅ Your passive income covers everything. You’re free.');
      }
      // each line as a picture box (Sam, 2 Jan 2027)
      var bar = function (lb, v, mx, c) { var m = String(lb).match(/^(\S+)\s+(.*)$/) || [, '', lb], nm = m[2], sub = (nm.match(/\(([^)]*)\)/) || [, ''])[1]; nm = nm.replace(/\s*\([^)]*\)/, ''); var pc = mx ? Math.min(100, v / mx * 100) : 0;
        return '<div class="stat" style="min-width:0;text-align:center;padding:12px 8px 10px;display:flex;flex-direction:column;align-items:center;gap:3px"><div style="font-size:44px;line-height:1.1;margin-bottom:4px">' + m[1] + '</div><b style="font:900 15px Montserrat,system-ui;color:' + c + '">' + (v >= 1e3 ? 'AED ' + fmt(v) : 'AED ' + fmt(v)) + '</b><small style="font-weight:800;font-size:12px;line-height:1.25">' + nm + '</small>' + (sub ? '<small style="font-size:10.5px;opacity:.65;line-height:1.2">' + sub + '</small>' : '') + '<div style="width:100%;height:6px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:auto"><div style="height:100%;width:' + pc + '%;background:' + c + '"></div></div></div>' };
      var grid = function (x) { return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-top:10px">' + x + '</div>' };
      var mx = Math.max(inc, outg);
      var h = '<div class="h2">⚖️ Moment of Truth</div>' + (window.PLI ? PLI('Everything that comes in against everything that goes out, every month. No judging, just the truth.') : '') + g +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;text-align:center;margin:8px 0">' +
        '<div class="stat" style="min-width:0;padding:10px 4px"><b style="font-size:19px;color:#3ce6d2">' + fmt(inc) + '</b><small>In / month</small></div><div class="stat" style="min-width:0;padding:10px 4px"><b style="font-size:19px;color:#ff8fb0">' + fmt(outg) + '</b><small>Out / month</small></div>' +
        '<div class="stat" style="min-width:0;padding:10px 4px"><b style="font-size:19px;color:' + (gap < 0 ? '#ff5d7a' : '#F3DC97') + '">' + (gap < 0 ? '−' : '+') + fmt(Math.abs(gap)) + '</b><small>' + (gap < 0 ? 'Shortfall' : 'Left over') + '</small></div></div>' +
        '<!--S1--><div class="h2">📥 Coming in</div>' + grid(bar('💼 Earned (salary, commission)', earned, mx, '#3ce6d2') + bar('➕ Salary & other income', other, mx, '#3ce6d2') + bar('🔁 Passive (rent, interest, dividends)', pas, mx, '#3ce6d2')) +
        '<!--S2--><div class="h2">📤 Going out</div>' + grid((xs ? EB.filter(function (e) { return +xb[e[0]] }).map(function (e) { return bar(e[1], +xb[e[0]], mx, '#ff8fb0') }).join('') : bar('🏠 Living expenses', ex, mx, '#ff8fb0')) + bar('💳 Debt payments', dpay, mx, '#ff8fb0') + (acost ? bar('⚠️ What your things cost you', acost, mx, '#ff8fb0') : '') +
        (save ? bar('💰 Pay yourself first (saving)', save, mx, '#F3DC97') : '')) +
        '<!--S3--><div class="h2">🩺 Where it’s going wrong</div>' + (W2.length ? W2.map(function (w) { return '<div class="stat" style="display:flex;gap:12px;align-items:center;text-align:left;padding:10px 12px;margin-top:8px;border-color:rgba(255,93,122,.45)"><span style="font-size:26px;flex:none">' + w[0] + '</span><span style="font-size:13.5px;line-height:1.45">' + String(w[1]).replace(/<b>/g, '<span style="font-weight:900;color:#F3DC97">').replace(/<\/b>/g, '</span>') + '</span></div>' }).join('') : '<div class="stat" style="text-align:center;padding:12px;margin-top:8px"><div style="font-size:28px">💪</div><b>Nothing major. Keep going</b></div>') +
        (ok.length ? ok.map(function (o) { return '<div class="stat" style="display:flex;gap:12px;align-items:center;text-align:left;padding:10px 12px;margin-top:8px;border-color:rgba(60,230,210,.45)"><span style="font-size:26px;flex:none">✅</span><span style="font-size:13.5px;line-height:1.45">' + o.replace(/^✅\s*/, '').replace(/<b>/g, '<span style="font-weight:900;color:#3ce6d2">').replace(/<\/b>/g, '</span>') + '</span></div>' }).join('') : '') +
        '<!--S4--><details id="mtd" style="margin-top:12px"' + (MTO ? ' open' : '') + '><summary style="cursor:pointer;font-weight:800;color:#F3DC97">✏️ My monthly numbers</summary>' +
        '<div class="grid2"><div><label class="lbl" for="mte">Earned income (commission, business)</label><input class="in" id="mte" type="number" value="' + (S.earned || '') + '"></div><div><label class="lbl" for="mto">Salary & other income</label><input class="in" id="mto" type="number" value="' + (S.otherin || '') + '" placeholder="Salary, side job"></div></div>' +
        '<p class="sub" style="margin:6px 0 0">Spending, by type (or just the total below):</p>' + EB.map(function (e) { return '<label class="lbl" for="mtx_' + e[0] + '">' + e[1] + '</label><input class="in" id="mtx_' + e[0] + '" type="number" data-mtx="' + e[0] + '" value="' + (xb[e[0]] || '') + '">' }).join('') +
        '<label class="lbl" for="mtt">Or total living expenses</label><input class="in" id="mtt" type="number" value="' + (xs ? '' : (S.expenses || '')) + '"' + (xs ? ' disabled placeholder="= AED ' + fmt(xs) + ' from the types above"' : '') + '>' +
        '<label class="lbl" for="mts">Pay myself first: % of every dirham that comes in</label><div class="row" style="gap:6px;align-items:center"><input class="in" id="mts" type="number" min="0" max="100" value="' + pyfPct(S) + '" style="max-width:110px;margin:0"><b>%</b></div><p class="sub" style="font-size:12px;margin:4px 0 0">' + pyfLine(S, p) + '</p>' +
        '<p class="sub" style="font-size:11.5px">Debt payments come from “What I owe”; passive income and what things cost you come from the Rich Dad check below.</p></details>';
      // four boxes: the truth, coming in, going out, where it goes wrong (Sam, 2 Jan 2027)
      var sp = function (a, b) { var i = h.indexOf(a), j = b ? h.indexOf(b) : h.length; return h.slice(i + a.length, j) };
      var h0 = h.slice(0, h.indexOf('<!--S1-->')), hIn = sp('<!--S1-->', '<!--S2-->'), hOut = sp('<!--S2-->', '<!--S3-->'), hW = sp('<!--S3-->', '<!--S4-->'), hNum = sp('<!--S4-->');
      var mc = card(h0 + hNum); card(hIn).setAttribute('data-calm', '1'); card(hOut).setAttribute('data-calm', '1'); card(hW).setAttribute('data-calm', '1');
      $('mtd').ontoggle = function () { MTO = this.open };
      var setS = function (key, v) { S[key] = Math.max(0, +v || 0); k.save(); k.go(GT) };
      $('mte').onchange = function () { setS('earned', this.value) }; $('mto').onchange = function () { setS('otherin', this.value) };
      $('mts').onchange = function () { setPyf(S, this.value); k.save(); k.go(GT) }; if (!xs) $('mtt').onchange = function () { setS('expenses', this.value) };
      [].forEach.call(mc.querySelectorAll('[data-mtx]'), function (e) { e.onchange = function () { S.exb = S.exb || {}; S.exb[e.getAttribute('data-mtx')] = Math.max(0, +e.value || 0); var t = 0; for (var q in S.exb) t += +S.exb[q] || 0; S.expenses = t; k.save(); k.go(GT) } });
    })();
    // 3b · Rich Dad Poor Dad check (Robert Kiyosaki): assets put money in your pocket, liabilities take it out
    (function () {
      var cin = cinOf, cout = function (a) { return +a.cout || 0 };
      var pas = p.assets.reduce(function (t, a) { return t + cin(a) }, 0), acost = p.assets.reduce(function (t, a) { return t + cout(a) }, 0);
      var dpay = p.debts.reduce(function (t, d) { return t + (+d.pay || 0) }, 0), ex = +S.expenses || 0, out = ex + dpay + acost, earned = +S.earned || 0;
      var pct = out ? Math.min(100, Math.round(pas / out * 100)) : 0, pyf = earned ? Math.round((+S.monthly || 0) / earned * 100) : 0;
      var Q = { E: ['Employee', 'You trade time for a salary'], S: ['Self-employed', 'You own a job: stop working, income stops'], B: ['Business owner', 'A system and people work for you'], I: ['Investor', 'Your money works for you'] };
      var tag = function (a) { var n = cin(a) - cout(a); return n > 0 ? ['✅ Asset', '#3ce6d2', '+AED ' + fmt(n) + '/mo'] : n < 0 ? ['⚠️ Liability', '#ff8fb0', '−AED ' + fmt(-n) + '/mo'] : ['⏳ No cash flow yet', '#F3DC97', 'grows in value only'] };
      var rows = p.assets.map(function (a, i) { var tg = tag(a); return '<div class="li" style="flex-wrap:wrap;gap:6px"><span class="tx" style="flex:1 1 100%">' + esc(a.n) + '<br><small style="color:' + tg[1] + ';font-weight:800">' + tg[0] + '</small> <small class="sub">' + tg[2] + '</small></span>' +
        '<input class="in" style="flex:1 1 0;min-width:0;margin:0;font-size:14px" type="number" data-rci="' + i + '" value="' + (a.cin != null ? a.cin : '') + '" placeholder="' + (cin(a) || 'Pays me') + '" aria-label="What ' + esc(a.n) + ' pays you a month">' +
        '<input class="in" style="flex:1 1 0;min-width:0;margin:0;font-size:14px" type="number" data-rco="' + i + '" value="' + (a.cout || '') + '" placeholder="Costs me" aria-label="What ' + esc(a.n) + ' costs you a month"></div>' }).join('');
      // months to get out of the rat race if what you set aside each month goes into cash-flow assets at 6% a year
      var mo = +S.monthly || 0, mExit = -1;
      // each month's saving adds 6% a year (0.5% a month) of itself to monthly cash flow
      if (mo > 0 && pas < out) { var K = 0; for (var m2 = 1; m2 <= 600; m2++) { K = K * 1.005 + mo; if (pas + K * 0.005 >= out) { mExit = m2; break } } }
      var qq = S.quad || '';
      var pI = window.PLI || function () { return '' }, chip = function (e, t, c, tip) { return '<span style="position:relative;display:inline-flex;align-items:center;gap:6px;padding:7px 30px 7px 11px;border-radius:999px;background:rgba(11,31,58,.55);border:1px solid ' + c + ';font:800 12.5px Montserrat,system-ui;color:#fff;margin:4px 6px 0 0"><span style="font-size:17px">' + e + '</span>' + t + (tip ? pI(tip).replace('class="pl-i"', 'class="pl-i" style="top:5px;right:5px;width:19px;height:19px;line-height:16px;font-size:11px"') : '') + '</span>' };
      var h = '<div class="h2">📘 Rich Dad check</div>' + pI('From Rich Dad Poor Dad by Robert Kiyosaki: an asset puts money in your pocket, a liability takes money out. You are out of the rat race when your passive income pays all your expenses. Rent, dividends and interest count as passive income; a home you live in or a car usually costs you, so the book calls it a liability. Motivation and planning only, not financial advice.') +
        '<!--R1--><div class="grid2"><div><label class="lbl" for="rde">Earned income a month (AED)</label><input class="in" id="rde" type="number" value="' + (S.earned || '') + '" placeholder="Salary or commission"></div><div><label class="lbl" for="rdx">Living expenses a month (AED)</label><input class="in" id="rdx" type="number" value="' + (S.expenses || '') + '"></div></div>' +
        '<label class="lbl" for="rdp">I pay myself first: % of every dirham that comes in</label><div class="row" style="gap:6px;align-items:center"><input class="in" id="rdp" type="number" min="0" max="100" value="' + pyfPct(S) + '" style="max-width:110px;margin:0"><b>%</b></div><p class="sub" style="font-size:12px;margin:4px 0 0">' + pyfLine(S, p) + '</p>' +
        '<div class="lbl" style="margin-top:12px">Where most of my income comes from</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + Object.keys(Q).map(function (k2) { return '<button class="btn ' + (qq === k2 ? '' : 'ghost') + '" data-rq="' + k2 + '" style="padding:10px 12px;font-size:13px;text-align:left;border-radius:16px!important;white-space:normal;height:auto;min-height:0;line-height:1.3;display:block;width:100%;overflow:hidden;overflow-wrap:anywhere"><b>' + k2 + '</b> · ' + Q[k2][0] + '<br><span style="font-weight:600;font-size:11.5px;opacity:.85">' + Q[k2][1] + '</span></button>' }).join('') + '</div>' +
        '<!--R2--><div class="h2">🏘️ What my assets pay me</div>' + pI('For each thing you own: what it pays you a month (rent, dividends, interest) and what it costs you (service charge, loan, upkeep). More in than out = an asset; more out = a liability.') + '<div class="lbl" style="margin-top:10px">Pays me · Costs me, a month (AED)</div>' + (rows || '<p class="sub">Add what you own above, then come back here.</p>') +
        // the result as a picture: a ring, two boxes and chips with (i) (Sam, 2 Jan 2027)
        '<!--R3-->' +
        (function () { var R = 50, C = 2 * Math.PI * R;
          return '<div style="margin-top:14px;padding:14px;border-radius:16px;background:rgba(243,220,151,.08);border:1px solid rgba(243,220,151,.3)"><div style="display:flex;align-items:center;gap:14px"><div style="position:relative;flex:none;width:116px;height:116px"><svg viewBox="0 0 116 116" width="116" height="116" aria-hidden="true"><circle cx="58" cy="58" r="' + R + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="11"/><circle cx="58" cy="58" r="' + R + '" fill="none" stroke="url(#rdg)" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + (C * pct / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 58 58)"/><defs><linearGradient id="rdg"><stop offset="0" stop-color="#F3DC97"/><stop offset="1" stop-color="#3ce6d2"/></linearGradient></defs></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:24px">' + (pct >= 100 ? '🎉' : '🐭') + '</span><b style="font:900 20px Montserrat,system-ui;color:#F3DC97">' + pct + '%</b></div></div>' +
            '<div style="flex:1;min-width:0"><b style="display:block;font:900 16px Montserrat,system-ui;color:#F3DC97;line-height:1.3">' + (out ? (pct >= 100 ? 'You’re out of the rat race!' : 'of the way out of the rat race') : 'Add your monthly expenses') + '</b><small style="display:block;margin-top:4px;font-weight:700;opacity:.8">' + (out ? (pct >= 100 ? 'Your money pays your life.' : 'Keep buying assets that pay you.') : 'to see how far out you are.') + '</small></div></div>' +
            '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px"><div class="stat" style="text-align:center;padding:10px 6px"><div style="font-size:26px">💧</div><b style="display:block;font:900 15px Montserrat,system-ui;color:#3ce6d2">AED ' + fmt(pas) + '/mo</b><small style="font-weight:800;font-size:11.5px">Passive income</small></div><div class="stat" style="text-align:center;padding:10px 6px"><div style="font-size:26px">🔥</div><b style="display:block;font:900 15px Montserrat,system-ui;color:#ff8fb0">AED ' + fmt(out) + '/mo</b><small style="font-weight:800;font-size:11.5px">Going out</small></div></div>' +
            '<div style="margin-top:8px">' +
            (earned ? chip('💰', 'Pay yourself first ' + pyf + '%', pyf >= 20 ? '#3ce6d2' : pyf >= 10 ? '#F3DC97' : '#ff8fb0', pyf < 10 ? 'Aim for at least 10–20% of what you earn, before you spend.' : pyf >= 20 ? 'Great habit! Keep paying yourself first every month.' : 'Good. Push it to 20% and you get out faster.') : '') +
            (mExit > 0 ? chip('⏳', 'Out in ~' + (mExit >= 12 ? (mExit / 12).toFixed(1) + ' yrs' : mExit + ' months'), '#F3DC97', 'If the AED ' + fmt(mo) + ' you set aside each month goes into assets that pay about 6% a year, and you reinvest what they pay, you’re out of the rat race in about this time.') : '') +
            (qq ? chip('🧭', qq === 'E' || qq === 'S' ? 'Build your B or I side' : 'Right side of the quadrant', '#3ce6d2', qq === 'E' || qq === 'S' ? 'Rich Dad’s lesson for the ' + Q[qq][0].toLowerCase() + ': keep your job, but build the B or I side with every dirham you pay yourself first.' : 'You’re on the right side of the quadrant: buy more assets that pay you, and keep liabilities small.') : '') +
            '</div></div>' })();
      // three boxes: the result, my numbers, what my assets pay me (Sam, 2 Jan 2027)
      var cut = function (a0, b0) { var i = h.indexOf(a0), j = b0 ? h.indexOf(b0) : h.length; return h.slice(i + a0.length, j) };
      var hHead = h.slice(0, h.indexOf('<!--R1-->')), hNums = cut('<!--R1-->', '<!--R2-->'), hAs = cut('<!--R2-->', '<!--R3-->'), hRes = cut('<!--R3-->');
      var rc = card(hHead + hRes.replace(/^<div style="margin-top:14px;/, '<div style="margin-top:6px;')); rc.setAttribute('data-calm', '1');
      var rcN = card('<div class="h2">✏️ My Rich Dad numbers</div>' + hNums); var rcA = card(hAs);
      rc.querySelectorAll = (function (f) { return function (q) { return [].concat([].slice.call(f.call(rc, q)), [].slice.call(rcN.querySelectorAll(q)), [].slice.call(rcA.querySelectorAll(q))) } })(rc.querySelectorAll);
      var setS = function (key, v) { S[key] = Math.max(0, +v || 0); k.save(); k.go(GT) };
      $('rde').onchange = function () { setS('earned', this.value) }; $('rdx').onchange = function () { setS('expenses', this.value) }; $('rdp').onchange = function () { setPyf(S, this.value); k.save(); k.go(GT) };
      [].forEach.call(rc.querySelectorAll('[data-rq]'), function (e) { e.onclick = function () { S.quad = e.getAttribute('data-rq'); k.save(); k.go(GT) } });
      [].forEach.call(rc.querySelectorAll('[data-rci]'), function (e) { e.onchange = function () { var a = p.assets[+e.getAttribute('data-rci')]; if (e.value === '') delete a.cin; else a.cin = Math.max(0, +e.value || 0); k.save(); k.go(GT) } });
      [].forEach.call(rc.querySelectorAll('[data-rco]'), function (e) { e.onchange = function () { p.assets[+e.getAttribute('data-rco')].cout = Math.max(0, +e.value || 0); k.save(); k.go(GT) } });
      delete rc.querySelectorAll;
    })();
    }
    // 4 · projections live in their own Future tab; Portfolio shows a teaser
    if (!k.future) {
      var pi0 = pinInfo(D);
      var tz = card('<div class="h2">🔮 My Future</div><p class="sub">Your countdowns: my number, property deposit, debt-free, FIRE, phone-number goal and more.</p>' + (pi0.when ? '<div class="pt-row"><span>' + pi0.ic + ' ' + pi0.name + '</span><b>' + ym(pi0.m) + '</b></div>' : '') + '<button class="btn full" id="pgfut">Open my Future ›</button>');
      tz.querySelector('#pgfut').onclick = function () { k.go('future') };
      return;
    }
    // ---- the Future tab: a live countdown for the pinned goal ----
    if (!window.__fv) { view = S.pin || 'mile'; window.__fv = 1 }
    var pi = pinInfo(D);
    fnCard(D, p, k, GT);
    // ---- my family: freedom is for the whole household (Sam, 5 Dec 2026) ----
    (function () {
      S.family = S.family || []; var F = S.family, mn = money(p), rt0 = retire(p);
      // pictures, few words (Sam, 2 Jan 2027): family as avatar boxes, money as a ring and picture boxes
      var FIC = function (r) { return r === 'Child' ? '🧒' : r === 'Parent' ? '🧓' : r === 'Me' ? '🙋' : r === 'Spouse' ? '💑' : '🧑' };
      var tot = F.reduce(function (t, f) { return t + (+f.inc || 0) }, 0), pI = window.PLI || function () { return '' };
      var K = function (v) { v = +v || 0; return Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e4 ? Math.round(v / 1e3) + 'K' : fmt(v) };
      var av = F.map(function (f, i) { return '<div class="stat" style="position:relative;text-align:center;padding:14px 8px 12px"><button class="x" data-fmx="' + i + '" aria-label="Remove" style="position:absolute;top:4px;right:6px;opacity:.55">✕</button><div style="width:64px;height:64px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,#1d4f7a,#0B1F3A);border:2px solid #C49C47;display:flex;align-items:center;justify-content:center;font-size:32px;box-shadow:0 0 18px rgba(196,156,71,.35)">' + FIC(f.rel) + '</div><b style="display:block;margin-top:8px;font-size:14.5px">' + esc(f.n) + '</b><small style="display:inline-block;margin-top:4px;padding:2px 9px;border-radius:999px;border:1px solid rgba(196,156,71,.6);font-size:11px;font-weight:800">' + esc(f.rel) + '</small><b style="display:block;margin-top:6px;font:900 14px Montserrat,system-ui;color:#3ce6d2">' + (+f.inc ? 'AED ' + K(f.inc) + '/mo' : '—') + '</b></div>' }).join('');
      var addT = '<button class="stat" id="fmopen" style="cursor:pointer;color:inherit;font:inherit;text-align:center;padding:14px 8px;border:1.5px dashed rgba(196,156,71,.7)"><div style="width:64px;height:64px;margin:0 auto;border-radius:50%;border:2px dashed #C49C47;display:flex;align-items:center;justify-content:center;font-size:30px;color:#C49C47">＋</div><b style="display:block;margin-top:8px;font-size:14px">Add family</b></button>';
      var fc = card('<div class="h2">👨‍👩‍👧 My family\'s freedom</div>' + pI('Freedom means your whole family never worries about money: recurring income pays the household\'s expenses, and your net worth reaches your number.') +
        (F.length ? '<div style="text-align:center;margin:6px 0 2px;font:800 13px Montserrat,system-ui;opacity:.85">👪 ' + F.length + ' ' + (F.length === 1 ? 'person' : 'people') + ' · AED ' + fmt(tot) + ' a month together</div>' : '') +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:10px">' + av + addT + '</div>' +
        '<div id="fmform" style="display:none;margin-top:10px"><div class="grid2"><input class="in" id="fmn" placeholder="Name"><select class="sel" id="fmr"><option>Me</option><option>Spouse</option><option>Child</option><option>Parent</option><option>Other</option></select></div>' +
        '<div class="grid2"><input class="in" id="fmi" type="number" placeholder="Monthly income (AED)"><button class="btn" id="fma">+ Add</button></div></div>');
      fc.querySelector('#fmopen').onclick = function () { var f = fc.querySelector('#fmform'); f.style.display = f.style.display === 'none' ? '' : 'none'; if (f.style.display === '') fc.querySelector('#fmn').focus() };
      if (!F.length) fc.querySelector('#fmform').style.display = '';
      /* second box: the family's money each month, as a ring and picture boxes */
      var pc1 = Math.max(0, Math.min(100, Math.round(rt0.p1 * 100))), R0 = 58, C0 = 2 * Math.PI * R0, wk = ((+S.earned || 0) + (+S.otherin || 0)) || tot;
      var bx = function (e, v, t, c) { return '<div class="stat" style="text-align:center;padding:12px 6px"><div style="font-size:34px;line-height:1.1">' + e + '</div><b style="display:block;margin-top:4px;font:900 15px Montserrat,system-ui;color:' + c + '">AED ' + K(v) + '</b><small style="display:block;font-weight:800;font-size:11.5px;line-height:1.25;margin-top:2px">' + t + '</small></div>' };
      var fc2 = card('<div class="h2">⚖️ Family income vs expenses</div>' + pI('How much of your family\'s monthly costs recurring income (rent, dividends, interest) already pays. At 100% your family is free.') +
        '<div style="position:relative;width:150px;height:150px;margin:8px auto 4px"><svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true"><circle cx="75" cy="75" r="' + R0 + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="14"/><circle cx="75" cy="75" r="' + R0 + '" fill="none" stroke="#3ce6d2" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (C0 * pc1 / 100).toFixed(1) + ' ' + C0.toFixed(1) + '" transform="rotate(-90 75 75)"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:26px">🏡</span><b style="font:900 26px Montserrat,system-ui;color:#3ce6d2">' + pc1 + '%</b><small style="font-size:10.5px;font-weight:800;opacity:.8">paid by recurring</small></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px">' + bx('💼', wk, 'Income from work', '#3ce6d2') + bx('🔁', mn.pas, 'Recurring income', '#F3DC97') + bx('🏠', rt0.out, 'Expenses + asset costs', '#ff8fb0') + '</div>' +
        '<div style="text-align:center;margin-top:10px;font:800 13px Montserrat,system-ui">' + (pc1 >= 100 ? '🎉 Your family is free!' : '🎯 AED ' + fmt(Math.max(0, rt0.out - mn.pas)) + ' more recurring income a month to go') + '</div>' +
        '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:800;color:#F3DC97">✏️ Our monthly expenses</summary><label class="lbl" for="fme">Our family\'s monthly expenses (AED)</label><input class="in" id="fme" type="number" value="' + (S.expenses || '') + '"></details>');
      var sync = function () { var me = F.filter(function (f) { return f.rel === 'Me' })[0]; if (me) S.earned = +me.inc || 0; S.otherin = F.filter(function (f) { return f.rel !== 'Me' }).reduce(function (t, f) { return t + (+f.inc || 0) }, 0) };
      fc.querySelector('#fma').onclick = function () { var n = fc.querySelector('#fmn').value.trim(); if (!n) return; F.push({ n: n, rel: fc.querySelector('#fmr').value, inc: Math.max(0, +fc.querySelector('#fmi').value || 0) }); sync(); k.save(); k.go(GT) };
      fc2.querySelector('#fme').onchange = function () { S.expenses = Math.max(0, +this.value || 0); k.save(); k.go(GT) };
      [].forEach.call(fc.querySelectorAll('[data-fmx]'), function (b) { b.onclick = function () { var f0 = F[+b.getAttribute('data-fmx')]; if (f0 && !confirm('Remove ' + f0.n + ' from your family?')) return; F.splice(+b.getAttribute('data-fmx'), 1); sync(); k.save(); k.go(GT) } });
    })();
    if (pi.when) { var tickF = function () { var a = document.getElementById('fcd_d'); if (!a) return clearInterval(window.__fcd); var c = cdParts(pi.when); document.getElementById('fcd_y').textContent = c.y; document.getElementById('fcd_m').textContent = c.mo; a.textContent = c.d; document.getElementById('fcd_t').textContent = c.h + ':' + c.m + ':' + c.s }; clearInterval(window.__fcd); tickF(); window.__fcd = setInterval(tickF, 1000) }
    // ---- 🏆 my financial freedom timeline: out of the rat race → financial freedom → retire, from everything entered (Sam, 10 Dec 2026) ----
    (function () {
      var rt = retire(p), sm = sums(p), mo0 = +S.monthly || 0, has = sm.nw > 0 || mo0 > 0 || p.assets.length > 0;
      // financial freedom = my own 4 parameters (Sam, 10 Dec 2026); retirement = my chosen age, or earlier if freedom comes first
      var FF = S.ff || {}, mn = money(p), outA = mn.out || rt.out || 0, yl = rt.y / 100;
      var nowE = Math.round(rt.out || 0), life = +FF.life > 0 ? +FF.life : (+FF.pi > 0 ? +FF.pi : nowE), lifeSet = +FF.life > 0 || +FF.pi > 0;
      var piT = life, prT = +FF.props > 0 ? +FF.props : 3, cuT = +FF.cush > 0 ? +FF.cush : 6, rAge = +FF.ret > 0 ? +FF.ret : 65;
      var rented = p.assets.filter(function (a) { return a.cat === 'prop' && ((+a.cin > 0) || (a.rent && +a.rent.a > 0)) }).length;
      var price = +S.price || 1000000, perProp = price * ((+S.dep || 20) + 4) / 100, cushT = cuT * outA, liq = sm.liq || 0;
      var mA = mn.pas >= piT ? 0 : (mo0 * yl > 0 ? Math.ceil((piT - mn.pas) / (mo0 * yl / 12)) : -1);
      var dTot = p.debts.reduce(function (t, d) { return t + (debtNow(d) || 0) }, 0), dPay = p.debts.reduce(function (t, d) { return t + (+d.pay || 0) }, 0), aTot = sm.a || 0;
      var mB = dTot <= 0 ? 0 : (dPay > 0 ? Math.ceil(dTot / dPay) : (mo0 > 0 ? Math.ceil(dTot / mo0) : -1));
      var mC = liq >= cushT ? 0 : (mo0 > 0 ? Math.ceil((cushT - liq) / mo0) : -1);
      var Tn0 = +S.target > 0 ? +S.target : life * 12 * 25; if (Tn0 > 0) { rt.T = Tn0; rt.m2 = nwUntil(sm, mo0, Tn0) }
      var mD = rt.m2;
      if (mA > 1200) mA = -1; if (mB > 1200) mB = -1; if (mC > 1200) mC = -1;
      // the four tests advisers use: passive income ≥ expenses (Kiyosaki / FI), FI number = 25 × yearly expenses (4% rule, Trinity study),
      // a cushion for a money shock (CFPB, 3–6 months) and no debt (CFPB: in control of day-to-day money)
      var kfF = function (n) { n = +n || 0; var a = Math.abs(n); return a >= 1e6 ? (Math.round(n / 1e5) / 10) + 'M' : a >= 1e3 ? (Math.round(n / 100) / 10) + 'K' : fmt(Math.round(n)) };   // 3.5M · 76.6K
      var PRM = [['💸', 'Passive income pays my life', 'AED ' + fmt(mn.pas) + ' of ' + fmt(piT) + ' a month' + (lifeSet ? ' (my freedom lifestyle)' : ' (what I spend now)'), piT ? mn.pas / piT : 1, mA, '#34D399', kfF(mn.pas) + ' of ' + kfF(piT) + ' /mo', 'Passive income'],
        ['🏁', 'My FI number', 'AED ' + fmt(sm.nw) + ' of ' + fmt(rt.T) + (+S.target > 0 ? '' : ' (25 × ' + fmt(life * 12) + ' a year)'), rt.T ? sm.nw / rt.T : 0, mD, '#FBBF24', kfF(sm.nw) + ' of ' + kfF(rt.T), 'FI number'],
        ['🛟', 'Shock cushion', 'AED ' + fmt(liq) + ' of ' + fmt(cushT) + ' (' + cuT + ' months of expenses)', cushT ? liq / cushT : 1, mC, '#60A5FA', kfF(liq) + ' of ' + kfF(cushT), 'Shock cushion'],
        ['🔓', 'Debt-free', dTot > 0 ? 'AED ' + fmt(dTot) + ' still owed' : 'No debt ✓', dTot <= 0 ? 1 : (aTot > 0 ? 1 - dTot / aTot : 0), mB, '#A78BFA', dTot > 0 ? kfF(dTot) + ' still owed' : 'No debt ✓', 'Debt-free']];
      PRM.forEach(function (x) { x[3] = Math.max(0, Math.min(1, x[3] || 0)) });
      var mF = PRM.some(function (x) { return x[4] < 0 }) ? -1 : Math.max.apply(null, PRM.map(function (x) { return x[4] }));
      var age = +S.age || 0, mAge = age ? Math.max(0, (rAge - age) * 12) : -1;
      var mR = mF >= 0 && mAge >= 0 ? Math.min(mF, mAge) : mF >= 0 ? mF : mAge, rWhy = mR < 0 ? '' : mF >= 0 && (mAge < 0 || mF <= mAge) ? 'freedom comes first' : 'at age ' + rAge;
      var fPct = Math.round(PRM.reduce(function (t, x) { return t + x[3] }, 0) / 4 * 100);
      // ✂️ what cuts my years: re-run the same four tests with one change (Sam, 11 Dec 2026)
      var SIM = function (o) { o = o || {}; var mo = mo0 + (o.x || 0), L = Math.round(life * (o.lm || 1)), pas = mn.pas + (o.pa || 0), y2 = yl + (o.dy || 0), nw = sm.nw + (o.nw || 0);
        var a = pas >= L ? 0 : (mo * y2 > 0 ? Math.ceil((L - pas) / (mo * y2 / 12)) : -1), T2 = +S.target > 0 ? +S.target : L * 300, d = until(nw, mo, sm.r, T2);
        var c = liq + (o.lq || 0) >= cushT ? 0 : (mo > 0 ? Math.ceil((cushT - liq - (o.lq || 0)) / mo) : -1), dp = dPay + (o.xd || 0), b = dTot <= 0 ? 0 : (dp > 0 ? Math.ceil(dTot / dp) : (mo > 0 ? Math.ceil(dTot / mo) : -1));
        var r1 = Math.max(0, outA - dPay), rr = pas >= r1 ? 0 : (mo * y2 > 0 ? Math.ceil((r1 - pas) / (mo * y2 / 12)) : -1);
        var all = [a, d, c, b].map(function (v) { return v > 1200 ? -1 : v }); return { f: all.some(function (v) { return v < 0 }) ? -1 : Math.max.apply(null, all), rr: rr > 1200 ? -1 : rr, t: all } };
      var stepX = Math.max(1000, Math.round(mo0 * 0.3 / 1000) * 1000), sX = SIM({ x: stepX }), cutF = mF > 0 && sX.f >= 0 ? mF - sX.f : 0, cutR = rt.m1 > 0 && sX.rr >= 0 ? rt.m1 - sX.rr : 0;
      var cy = function (m) { var y = Math.round(m / 12); return y >= 1 ? y + ' yr' + (y === 1 ? '' : 's') : m + ' mo' };
      var slow = PRM.reduce(function (b, x) { return (x[4] < 0 || (b[4] >= 0 && x[4] > b[4])) ? x : b }, PRM[0]);
      var kx = (stepX >= 1000 ? Math.round(stepX / 1000) + 'k' : fmt(stepX)); var tipT = { '🐀': cutR > 0 ? '💡 +' + kx + '/mo = −' + cy(cutR) : '', '🕊️': cutF > 0 ? '💡 +' + kx + '/mo = −' + cy(cutF) : (mF > 0 ? '💡 Fix ' + slow[0] + ' first' : ''), '🏖️': mR > 0 && rAge !== 65 ? '💡 Retire at 65?' : (mR > 0 ? '💡 Go sooner' : '') };
      var M = [['🐀', 'Out of the rat race', 'Your recurring income (rent, dividends…) pays all your monthly expenses', has ? rt.m1 : 0, '#3ce6d2'],
        ['🕊️', 'Financial freedom', 'All 4 of my freedom parameters are met (' + fPct + '% there today)', has ? mF : 0, '#5aa0ff'],
        ['🏖️', 'I can retire', 'At ' + rAge + (age ? '' : ' (add your age)') + ', or earlier if financial freedom comes first', has ? mR : 0, '#ffd23f']];
      var meter = '<div class="ff-m"><div class="ff-h"><div><b>🕊️ My financial freedom meter</b><div class="ff-sub">Average of the 4 tests</div></div><span>' + (has ? fPct : 0) + '%</span></div><div class="ff-g" data-noclamp="1">' + PRM.map(function (x) { var pc = Math.round((has ? x[3] : 0) * 100); return '<div class="ff-t" data-ffgo="' + x[0] + '" role="button" title="' + x[1] + ': ' + x[2] + ' · tap to change"><div class="ff-rg"><i style="background:conic-gradient(' + x[5] + ' 0 ' + pc + '%,rgba(128,140,160,.28) 0)"></i><span style="color:' + x[5] + '">' + pc + '%</span></div><b>' + x[0] + ' ' + x[7] + '</b><small>' + x[6] + '</small>' + (has && pc >= 100 ? '<em style="background:' + x[5] + '33;color:' + x[5] + '">Done ✓</em>' : has && pc >= 80 ? '<em style="background:' + x[5] + '33;color:' + x[5] + '">Almost there</em>' : '') + '</div>' }).join('') + '</div>' +
        '<p class="sub" style="font-size:11.5px!important;line-height:1.45!important;margin:6px 0 0">The standard advisers use: passive income covers your expenses, 25 × your yearly expenses invested (the 4% rule), 3–6 months saved for a shock, and no debt.</p><div class="row" style="gap:6px;margin-top:8px"><button class="btn ghost sm" id="ffmore" style="flex:1">ℹ️ How it\'s calculated</button><button class="btn ghost sm" id="ffdef" style="flex:1">✏️ Set my numbers</button></div></div>';
      var yy = function (m) { if (m < 0) return 'Not yet at this pace'; var y = Math.floor(m / 12), r = m % 12; return y + ' yr' + (y === 1 ? '' : 's') + (r ? ' ' + r + ' mo' : '') }, yr = function (m) { var d = new Date(); d.setMonth(d.getMonth() + m); return d.getFullYear() };
      var mx = Math.max(12, M.reduce(function (t, x) { return Math.max(t, x[3] > 0 ? x[3] : 0) }, 0));
      var tiles = M.map(function (x) { var m = x[3]; return '<div class="ft-t" data-cut style="border-color:' + x[4] + '"><div class="ft-e">' + x[0] + '</div><div class="ft-n" style="color:' + x[4] + '">' + (m < 0 ? '–' : Math.floor(m / 12) + ' yr' + (Math.floor(m / 12) === 1 ? '' : 's') + (m % 12 ? '<small style="display:block;font-size:.55em;opacity:.85;white-space:nowrap">+ ' + (m % 12) + ' mo</small>' : '')) + '</div><div class="ft-l">' + x[1] + '</div><div class="ft-y">' + (m < 0 ? 'add a monthly amount' : m === 0 ? (has ? 'Done ✓' : 'in ' + new Date().getFullYear()) : 'in ' + yr(m) + (+S.age ? ' · age ' + (+S.age + Math.ceil(m / 12)) : '')) + (x[0] === '🏖️' && rWhy && has ? '<br><span style="color:#ffd23f">' + rWhy + '</span>' : '') + '</div>' + (has && tipT[x[0]] ? '<div class="ft-tip">' + tipT[x[0]] + '</div>' : '') + '</div>' }).join('');
      var lanes = M.map(function (x) { var m = x[3], w = m < 0 ? 100 : Math.max(3, Math.round(m / mx * 100)); return '<div class="ft-ln"><span>' + x[0] + ' ' + x[1] + '</span><div class="ft-tr"><i style="width:' + w + '%;background:' + (m < 0 ? 'repeating-linear-gradient(90deg,' + x[4] + ' 0 8px,transparent 8px 14px)' : 'linear-gradient(90deg,' + x[4] + '55,' + x[4] + ')') + '"></i><b style="left:calc(' + Math.min(96, w) + '% - 6px);background:' + x[4] + '"></b></div><small>' + x[2] + '</small></div>' }).join('');
      // net worth by year, with my number as a gold line
      var yrs = Math.min(40, Math.max(5, Math.ceil(mx / 12) + 1)), gw = nwGrow(sm, mo0, yrs * 12), vals = []; for (var i = 0; i <= yrs; i++) vals.push(has ? Math.max(0, gw[i * 12]) : 0);
      var top = Math.max(rt.T || 1, vals[vals.length - 1] || 1) * 1.08, W = 640, H = 230, bw = W / vals.length, y0 = new Date().getFullYear(), mk = {}; M.forEach(function (x) { if (x[3] > 0) mk[Math.ceil(x[3] / 12)] = (mk[Math.ceil(x[3] / 12)] || '') + x[0] });
      var bars = vals.map(function (v, i) { var h = Math.max(has ? 2 : 1, v / top * (H - 30)), over = has && rt.T && v >= rt.T; return '<rect x="' + (i * bw + bw * .18).toFixed(1) + '" y="' + (H - 18 - h).toFixed(1) + '" width="' + (bw * .64).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + (over ? '#ffd23f' : 'url(#ftg)') + '"/>' + (mk[i] ? '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 22 - h).toFixed(1) + '" text-anchor="middle" font-size="13">' + mk[i] + '</text>' : '') + (i % Math.ceil(vals.length / 8) === 0 ? '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="13" fill="#9FB2CF">' + (y0 + i) + '</text>' : '') }).join('');
      var ty = H - 18 - (rt.T || 0) / top * (H - 30);
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;margin-top:6px"><defs><linearGradient id="ftg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa0ff"/><stop offset="1" stop-color="#1e3f7a"/></linearGradient></defs>' + bars +
        (rt.T ? '<line x1="0" x2="' + W + '" y1="' + ty.toFixed(1) + '" y2="' + ty.toFixed(1) + '" stroke="#ffd23f" stroke-width="2" stroke-dasharray="6 5"/><text x="4" y="' + Math.max(16, ty - 8).toFixed(1) + '" font-size="16" font-weight="800" fill="#ffd23f" stroke="#0b1222" stroke-width="5" paint-order="stroke">🏁 My number AED ' + fmt(rt.T) + '</text>' : '') + '</svg>';
      if (!document.getElementById('ftcss')) { var st = document.createElement('style'); st.id = 'ftcss'; st.textContent = '.ft-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}.ft-t{border:2px solid;border-radius:16px;padding:12px 8px;text-align:center;background:rgba(255,255,255,.04)}.ft-e{font-size:28px}.ft-n{font:900 22px/1.15 Montserrat,system-ui,sans-serif;margin:4px 0;white-space:nowrap}.ft-l{font:800 13px Montserrat,system-ui,sans-serif;color:#fff}.ft-y{font-size:12px;color:#9FB2CF;margin-top:2px}.ft-t{cursor:pointer;display:flex;flex-direction:column}.ft-tip{margin-top:auto;padding-top:8px;font:800 11.5px/1.3 Montserrat,system-ui,sans-serif;color:#ffd23f}.cut-t{width:100%;border-collapse:collapse;font-size:13.5px;margin-top:6px}.cut-t td{padding:6px 4px;border-top:1px solid rgba(255,255,255,.08)}.cut-t td:last-child{text-align:right;font-weight:900;color:#3ce6d2;white-space:nowrap}.cut-c{display:flex;gap:6px;margin-top:8px}.cut-c button{flex:1}.ft-ln{margin:10px 0}.ft-ln>span{font:800 13.5px Montserrat,system-ui,sans-serif;color:#fff}.ft-ln small{display:block;color:#9FB2CF;font-size:12px;margin-top:2px}.ft-tr{position:relative;height:14px;border-radius:8px;background:rgba(255,255,255,.08);margin-top:5px}.ft-tr i{position:absolute;left:0;top:0;bottom:0;border-radius:8px}.ft-tr b{position:absolute;top:-3px;width:20px;height:20px;border-radius:50%;box-shadow:0 0 10px currentColor;border:3px solid #0b1222}.ff-m{margin:12px 0;padding:14px;border-radius:16px;background:rgba(128,140,160,.08);border:1px solid rgba(128,140,160,.3)}.ff-h{display:flex;justify-content:space-between;align-items:center;gap:10px;font:800 16px/1.25 Montserrat,system-ui,sans-serif;color:inherit}.ff-h span{font:900 32px Montserrat,system-ui;color:#60A5FA;flex:none}.ff-sub{font:500 12.5px system-ui;opacity:.75;margin-top:3px}.ff-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.ff-t{border-radius:14px;padding:12px 8px;background:rgba(128,140,160,.1);border:1px solid rgba(128,140,160,.25);text-align:center;min-width:0}.ff-rg{position:relative;width:72px;height:72px;margin:0 auto 6px;display:grid;place-items:center}.ff-rg i{position:absolute;inset:0;border-radius:50%;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 8px),#000 calc(100% - 7.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 8px),#000 calc(100% - 7.5px))}.ff-rg span{position:relative;font:900 17px Montserrat,system-ui}.ff-t b{display:block;font:800 13.5px/1.25 Montserrat,system-ui;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;max-width:none!important}.ff-t small{display:block;font-size:12px;opacity:.75;margin-top:3px}.ff-t{cursor:pointer;transition:transform .15s}.ff-t:active{transform:scale(.97)}.ff-go{display:block;margin-top:6px;font:800 11.5px Montserrat,system-ui;color:#F3C448}.ff-t em{display:inline-block;margin-top:6px;font:800 11px Montserrat,system-ui;font-style:normal;padding:3px 9px;border-radius:99px}@media (max-width:560px){.ft-n{font-size:17px}.ft-e{font-size:22px}}'; document.head.appendChild(st) }
      var fc = card('<div class="h2">🏆 My financial freedom timeline</div><p class="sub">' + (has ? 'Based on everything in your Planner.' : 'You haven\'t added your numbers yet, so every date shows zero. Add your expenses in Money, what you own and owe in Portfolio, and what you can add each month below.') + '</p>' +
        '<div class="ft-g">' + tiles + '</div>' + (has ? '<div id="ratsp"></div>' : '') + (has ? '<button class="btn full" id="ffcut" style="margin:2px 0 4px">✂️ How to cut my years: step-by-step guide</button>' : '') + meter + lanes + '<div class="lbl" style="margin-top:12px">📊 My net worth, year by year</div>' + svg +
        '<div class="grid2" style="margin-top:8px"><div><label class="lbl" for="ftm">I add every month (AED)</label><input class="in" id="ftm" type="number" value="' + (mo0 ? Math.round(mo0) : '') + '" placeholder="e.g. 5000"></div><div><label class="lbl" for="ftt">My freedom number (AED)</label><input class="in" id="ftt" type="number" value="' + (+S.target ? Math.round(S.target) : '') + '" placeholder="e.g. 5000000"></div></div>' +
        '<p class="sub" style="font-size:12px;margin-top:8px">Estimate only, not financial advice · ' + sm.r.toFixed(1) + '% a year average return</p>');
      fc.classList.add('full'); var fm = fc.querySelector('#ftm'); if (fm) fm.onchange = function () { S.monthly = Math.max(0, Math.round(+fm.value || 0)); k.save(); k.go(GT) }; var ftt = fc.querySelector('#ftt'); if (ftt) ftt.onchange = function () { var v = Math.round(+ftt.value || 0); if (v > 0) { S.target = v; k.save(); k.go(GT) } };
      var cutGo = function () {   // ✂️ act now, step by step: every move is done on the spot, then 3 SMART goals (Sam, 11 Dec 2026)
        var A = function (v) { return 'AED ' + fmt(Math.round(v)) }, Y = function (m) { return m < 0 ? 'not at this pace' : m === 0 ? 'now' : yr(m) + (age ? ' · age ' + (age + Math.ceil(m / 12)) : '') };
        var unit = Math.round(price / 10000) * 10000 || 1000000, rentM = Math.round(unit * yl / 12), cash = Math.max(0, liq - cushT), depN = Math.round(unit * ((+S.dep || 20) + 4) / 100);
        var DL = { x: 0, lm: 1, xd: 0 }, done = {}, rAg = null, base = SIM({}), WA = 'https://wa.me/' + (window.PLWA || (window.PLCO && PLCO.wa) || '971528728248') + '?text=';
        var gain = function (r) { return r.f < 0 || mF < 0 ? (r.f >= 0 ? 'now in reach' : '–') : mF - r.f > 0 ? '−' + cy(mF - r.f) : 'no change' };
        var Q = function (q, w) { return '<div class="cut-q">“' + q + '”<span>— ' + w + '</span></div>' };
        var inp = function (id, v, lab) { return '<label class="lbl" for="' + id + '" style="margin-top:8px">' + lab + '</label><input class="in" id="' + id + '" type="number" inputmode="numeric" value="' + v + '">' };
        var live = '<div class="cut-live" data-live></div>';
        // the moves: each has a "do it now" action that changes the Planner straight away
        var MV = [];
        MV.push({ e: '💰', t: 'Invest more every month', q: Q('Do not save what is left after spending; spend what is left after saving.', 'Warren Buffett'),
          b: 'Every extra dirham works on all four tests at once. Today you put away <b style="color:#fff">' + A(mo0) + '</b> a month. Choose your new amount and start this month.' + inp('cx', Math.round(mo0 + stepX), 'From this month I put away (AED a month)') + live,
          sim: function (v) { return SIM(Object.assign({}, DL, { x: Math.max(0, v - mo0) })) }, go: function (v) { v = Math.max(0, Math.round(v)); DL.x = v - mo0; S.monthly = v; return 'Done: you now put away ' + A(v) + ' a month.' } });
        MV.push({ e: '🏠', t: 'Turn savings into rent', q: Q('Landlords grow richer in their sleep.', 'John Stuart Mill'),
          b: 'Passive income is ' + (slow[0] === '💸' ? 'your <b style="color:#ffd23f">slowest test</b>' : 'one of the four tests') + '. A ' + A(unit) + ' unit at about ' + Math.round(yl * 100) + '% net rent pays about <b style="color:#fff">' + A(rentM) + '</b> a month. Your deposit plus 4% DLD is about ' + A(depN) + '.' + (cash > 0 ? ' You already hold ' + A(cash) + ' above your shock cushion.' : '') + '<div class="cut-live">With one rented unit: freedom <b>' + Y(SIM({ pa: rentM }).f) + '</b> (' + gain(SIM({ pa: rentM })) + ')</div>',
          act: 'Start my deposit goal now', go: function () { S.goals = S.goals || []; if (!S.goals.some(function (g) { return /rent-paying unit/.test(g.n) })) { var mo = Math.max(1, mo0 + DL.x), mths = Math.max(6, Math.ceil(Math.max(0, depN - cash) / mo)), d = new Date(); d.setMonth(d.getMonth() + mths); S.goals.push({ n: '🏠 Deposit for my first rent-paying unit', amt: depN, by: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) }) } return 'Done: your deposit goal (' + A(depN) + ') is in My goals. Sam will help you pick the unit.' } });
        if (!(+S.target > 0)) MV.push({ e: '✂️', t: 'Choose your freedom lifestyle', q: Q('Beware of little expenses; a small leak will sink a great ship.', 'Benjamin Franklin'),
          b: 'Your freedom lifestyle is <b style="color:#fff">' + A(life) + '</b> a month, so your FI number is ' + A(life * 300) + '. Every AED 1,000 less a month cuts it by AED 300,000. Be honest: what life do you really need?' + inp('cl', Math.round(life * 0.9), 'My freedom lifestyle (AED a month)') + live,
          sim: function (v) { return SIM(Object.assign({}, DL, { lm: v > 0 ? v / life : 1 })) }, go: function (v) { v = Math.max(1000, Math.round(v)); DL.lm = v / life; S.ff = Object.assign({}, S.ff || {}, { life: v }); return 'Done: your freedom lifestyle is ' + A(v) + ' a month, FI number ' + A(v * 300) + '.' } });
        else MV.push({ e: '✂️', t: 'Check your FI number', q: Q('Beware of little expenses; a small leak will sink a great ship.', 'Benjamin Franklin'),
          b: 'You set your own FI number: <b style="color:#fff">' + A(S.target) + '</b>. The 4% rule for your lifestyle (' + A(life) + ' a month) gives ' + A(life * 300) + '.' + inp('ct', Math.round(S.target), 'My FI number (AED)') + live,
          sim: function (v) { var o = S.target; S.target = v > 0 ? v : o; var r = SIM(DL); S.target = o; return r }, go: function (v) { if (v > 0) S.target = Math.round(v); return 'Done: your FI number is ' + A(S.target) + '.' } });
        MV.push({ e: '📈', t: 'Buy for better rent', q: Q('Price is what you pay. Value is what you get.', 'Warren Buffett'),
          b: 'One more point of net yield makes every dirham pay more: at ' + Math.round(yl * 100 + 1) + '% instead of ' + Math.round(yl * 100) + '%, freedom <b>' + Y(SIM({ dy: .01 }).f) + '</b> (' + gain(SIM({ dy: .01 })) + '). Sam compares rents building by building with Dubai Land Department data.',
          act: 'Ask Sam for 3 high-yield units now', link: WA + encodeURIComponent('Hi Sam, please send me 3 units with the best net rental yield for a budget of about AED ' + fmt(unit) + '.'), go: function () { return 'Sent to Sam on WhatsApp.' } });
        if (dTot > 0) MV.push({ e: '🔓', t: 'Clear debt faster', q: Q('The borrower is slave to the lender.', 'Proverbs 22:7'),
          b: 'You owe <b style="color:#fff">' + A(dTot) + '</b>' + (dPay ? ' and pay ' + A(dPay) + ' a month' : '') + '. Add an extra payment every month:' + inp('cd', 1000, 'Extra I pay off each month (AED)') + live,
          sim: function (v) { return SIM(Object.assign({}, DL, { xd: Math.max(0, v) })) }, go: function (v) { v = Math.max(0, Math.round(v)); DL.xd = v; var d0 = p.debts.filter(function (d) { return +d.pay > 0 })[0] || p.debts[0]; if (d0) d0.pay = (+d0.pay || 0) + v; return 'Done: ' + A(v) + ' a month more goes to ' + (d0 && d0.n ? d0.n : 'your debt') + '.' } });
        if (mC > 0) MV.push({ e: '🛟', t: 'Fill your shock cushion', q: Q('By failing to prepare, you are preparing to fail.', 'attributed to Benjamin Franklin'),
          b: 'You need <b style="color:#fff">' + A(cushT - liq) + '</b> more in savings for ' + cuT + ' months of costs. Keep it in cash, not in property, so a job loss or an empty unit never forces a sale.',
          act: 'Add it to my goals now', go: function () { S.goals = S.goals || []; if (!S.goals.some(function (g) { return /shock cushion/.test(g.n) })) { var d = new Date(); d.setMonth(d.getMonth() + Math.max(3, Math.ceil((cushT - liq) / Math.max(1, mo0 + DL.x)))); S.goals.push({ n: '🛟 My shock cushion (' + cuT + ' months)', amt: Math.round(cushT), by: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) }) } return 'Done: your cushion goal is in My goals.' } });
        // 3 SMART goals: 1 year, 3 years (mid-term), 5 years, worked out from the new monthly amount
        var goalsH = function () { var M = mo0 + DL.x, inc = +S.earned || 0, y0 = new Date(), r = SIM(DL), cut = mF > 0 && r.f >= 0 ? mF - r.f : 0;
          var by = function (n) { var d = new Date(); d.setMonth(d.getMonth() + n * 12); return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) };
          var nwAt = function (n) { return Math.round(nwGrow(sm, M, n * 12)[n * 12] / 1000) * 1000 }, units5 = Math.floor(M * 60 / Math.max(1, depN));
          var G3 = [[1, 'g1', M * 12, 'Save ' + A(M * 12) + ' (' + A(M) + ' a month)' + (inc ? '. Budget: spend at most ' + A(Math.max(0, inc - M)) + ' a month' : '') + '. Net worth ≈ ' + A(nwAt(1)) + '.'],
            [3, 'g3', M * 36, 'Save ' + A(M * 36) + (M * 36 >= depN ? ': enough for the deposit on a rent-paying unit (≈ ' + A(rentM) + ' a month rent)' : '') + '. Net worth ≈ ' + A(nwAt(3)) + '.'],
            [5, 'g5', M * 60, 'Save ' + A(M * 60) + (units5 ? ': ' + units5 + ' rent-paying unit' + (units5 > 1 ? 's' : '') + ' ≈ ' + A(units5 * rentM) + ' a month passive income' : '') + '. Net worth ≈ ' + A(nwAt(5)) + '.']];
          return '<div class="fx-row" style="border-color:#ffd23f"><div class="fx-t">🎯 Set my 3 goals now</div>A goal works when it is <b style="color:#fff">SMART</b>. Here are yours, worked out from what you now put away (' + A(M) + ' a month). Change any amount.' +
            G3.map(function (g) { return '<div class="cut-g"><div class="cut-gh">' + (g[0] === 1 ? '1-year goal' : g[0] === 3 ? '3-year goal (mid-term)' : '5-year goal (long-term)') + '<small>by ' + by(g[0]) + '</small></div><input class="in" id="' + g[1] + '" type="number" inputmode="numeric" value="' + Math.round(g[2]) + '"><small style="color:#9FB2CF;display:block;margin-top:4px">' + g[3] + '</small></div>' }).join('') +
            '<div class="cut-smart"><b>S</b>pecific: save and invest in rent-paying property<br><b>M</b>easurable: the AED amounts above, tracked in your Planner<br><b>A</b>chievable: ' + (inc ? A(M) + ' is ' + Math.round(M / inc * 100) + '% of your income' : A(M) + ' a month, the amount you chose') + '<br><b>R</b>elevant: ' + (cut > 0 ? 'cuts ' + cy(cut) + ' off your freedom date' : 'moves you toward freedom') + '<br><b>T</b>ime-bound: ' + by(1) + ', ' + by(3) + ', ' + by(5) + '</div>' + Q('A goal without a plan is just a wish.', 'attributed to Antoine de Saint-Exupéry') + '</div>' };
        var goGoals = function () { S.goals = (S.goals || []).filter(function (g) { return !/^🎯 My (1|3|5)-year goal/.test(g.n) }); [1, 3, 5].forEach(function (n) { var v = Math.round(+o4.querySelector('#g' + n).value || 0), d = new Date(); d.setMonth(d.getMonth() + n * 12); if (v > 0) S.goals.push({ n: '🎯 My ' + n + '-year goal: savings and investments reach', amt: Math.round(liq + v), by: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) }) }) };
        var ageH = function () { var r = SIM(DL), fa = age && r.f >= 0 ? age + Math.ceil(r.f / 12) : 0, v = rAg || rAge;
          return '<div class="fx-row" style="border-color:#ffd23f"><div class="fx-t">🏖️ My retirement age</div>' + (age ? (fa ? 'With your new moves, all four tests are met at <b style="color:#fff">age ' + fa + '</b>. ' + (fa > v ? 'Retiring at ' + v + ' would be before you are fully free. Give yourself a few more working years, or do more of the moves.' : 'Retiring at ' + v + ' means you retire fully free.') : 'At this pace you are not fully free yet, so each extra working year counts.') : 'Add your age to compare.') +
            '<div class="cut-age"><button class="btn ghost" data-am>−</button><input class="in" id="cage" type="number" inputmode="numeric" value="' + v + '"><button class="btn ghost" data-ap>+</button></div><div class="cut-live" data-live></div>' + Q('Someone is sitting in the shade today because someone planted a tree a long time ago.', 'Warren Buffett') + '</div>' };
        var ST = [{ k: 'start' }].concat(MV.map(function (m, i) { return { k: 'mv', i: i } }), [{ k: 'goals' }, { k: 'age' }, { k: 'end' }]), at = 0;
        var o4 = document.createElement('div'); o4.className = 'ob-wel'; o4.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.88);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
        var draw = function (msg) { var s0 = ST[at], body = '', nav = '', mv = s0.k === 'mv' ? MV[s0.i] : null, bk = '<button class="btn ghost" data-bk style="flex:none">←</button>';
          if (s0.k === 'start') { body = '<div class="fx-row" style="border-color:#5aa0ff"><div class="fx-t">🕊️ Where you are</div>Out of the rat race: <span class="fx-b">' + Y(rt.m1) + '</span><br>Financial freedom: <span class="fx-b">' + Y(mF) + '</span><br>Your slowest test is <b style="color:#fff">' + slow[0] + ' ' + slow[1] + '</b>.<br><br>We will go through ' + MV.length + ' moves. Each one you choose is done <b style="color:#fff">right now</b>, not tomorrow. Then we set your 1, 3 and 5-year goals.' + Q('The best time to plant a tree was 20 years ago. The second best time is now.', 'Chinese proverb') + '</div>'; nav = '<button class="btn full" data-nx>Let\'s start →</button>' }
          else if (mv) { body = '<div class="fx-row"><div class="fx-t">' + mv.e + ' ' + (s0.i + 1) + '. ' + mv.t + '</div>' + mv.b + (done[s0.i] ? '<div class="cut-ok">✅ ' + done[s0.i] + '</div>' : '') + mv.q + '</div>';
            nav = '<div class="row" style="gap:8px">' + bk + '<button class="btn ghost" data-sk style="flex:1">' + (done[s0.i] ? 'Next →' : '⏭️ Not now') + '</button>' + (done[s0.i] ? '' : '<button class="btn" data-ok style="flex:1.5">⚡ ' + (mv.act || 'Do it now') + '</button>') + '</div>' }
          else if (s0.k === 'goals') { body = goalsH(); nav = '<div class="row" style="gap:8px">' + bk + '<button class="btn" data-ok style="flex:1">⚡ Set my 3 goals now</button></div>' }
          else if (s0.k === 'age') { body = ageH(); nav = '<div class="row" style="gap:8px">' + bk + '<button class="btn" data-ok style="flex:1">⚡ Save my retirement age</button></div>' }
          else { var r = SIM(DL), n = Object.keys(done).length, rr0 = rt.m1, rr1 = r.rr;
            var ln = function (lab, a, b) { var f = function (v) { return v < 0 ? 'not in reach' : v === 0 ? 'done ✓' : cy(v) }; return '<div class="cut-ba"><span>' + lab + '</span>' + (a === b ? '<b>' + f(b) + '</b><i></i>' : '<s>' + f(a) + '</s><b>' + f(b) + '</b>') + '</div>' };
            body = '<div class="fx-row" style="border-color:#3ce6d2"><div class="fx-t">🎉 Look what you just did</div>' + (n ? 'You took ' + n + ' action' + (n > 1 ? 's' : '') + ' and set your goals.' : 'You set your goals. Every move you skip is still here next time.') + ln('🐀 Rat race', rr0, rr1) + ln('🕊️ Financial freedom', mF, r.f) + (rAg && rAg !== rAge ? '<div class="cut-ba"><span>🏖️ Retire at</span><s>' + rAge + '</s><b>' + rAg + '</b></div>' : '') +
              (mF > 0 && r.f >= 0 && r.f < mF ? '<p style="margin:10px 0 0">You cut <b style="color:#ffd23f">' + cy(mF - r.f) + '</b> off your freedom date. Now work on it, and I will help you at every step.</p>' : '<p style="margin:10px 0 0">Now work on it, and I will help you at every step.</p>') + Q('You don\'t have to be great to start, but you have to start to be great.', 'Zig Ziglar') + '</div>' +
              '<a class="btn full" style="margin-top:10px" href="' + WA + encodeURIComponent('Hi Sam, I just set my 1, 3 and 5-year goals in the Planner. My freedom date is now ' + (r.f >= 0 ? yr(r.f) : 'not set') + '. Can you help me with my first step?') + '" target="_blank" rel="noopener">💬 Sam, help me with step one</a><p class="sub" style="font-size:12px!important;margin-top:10px">Estimates for planning only, not financial advice. Rent is not guaranteed.</p>';
            nav = '<button class="btn ghost full" data-fin>Done</button>' }
          o4.innerHTML = '<div class="card" style="max-width:600px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="align-items:center;gap:8px"><div class="h2" style="flex:1;margin:0">✂️ Cut my years</div><button class="btn ghost sm" data-x style="flex:none;min-width:40px" aria-label="Close">✕</button></div>' +
            '<div class="cut-pg">' + ST.map(function (x, i) { return '<i class="' + (i < at ? 'dn' : i === at ? 'on' : '') + '"></i>' }).join('') + '</div><div class="sub" style="font-size:12px!important;margin:2px 0 0">Step ' + (at + 1) + ' of ' + ST.length + '</div>' +
            '<div class="cut-in">' + body + '</div><div style="margin-top:12px">' + nav + '</div></div>';
          var q = function (a, f) { var b = o4.querySelector(a); if (b) b.onclick = f }, fin = function () { o4.remove(); k.save(); k.go(GT) };
          q('[data-x]', fin); q('[data-fin]', fin); q('[data-nx]', function () { at++; draw() }); q('[data-bk]', function () { at = Math.max(0, at - 1); draw() }); q('[data-sk]', function () { at++; draw() });
          var inE = o4.querySelector('.cut-in input.in'), lv = o4.querySelector('[data-live]');
          if (mv && done[s0.i] && inE) { if (mv.last != null) inE.value = mv.last; inE.disabled = true }
          if (mv && mv.sim && inE && lv) { var up = function () { var r = mv.sim(+inE.value || 0); lv.innerHTML = 'Your freedom: <b>' + Y(r.f) + '</b> <span style="color:#3ce6d2;font-weight:900">' + gain(r) + '</span>' + (r.rr >= 0 && rt.m1 > 0 ? '<br>Out of the rat race: <b>' + Y(r.rr) + '</b>' : '') }; inE.oninput = up; up() }
          if (s0.k === 'age') { var ag = o4.querySelector('#cage'), upA = function () { var v = +ag.value || 0, r = SIM(DL), fa = age && r.f >= 0 ? age + Math.ceil(r.f / 12) : 0; lv.innerHTML = age ? (v > age ? 'Retire in ' + (new Date().getFullYear() + v - age) + ', in ' + (v - age) + ' years. ' : '') + (fa ? (v >= fa ? '<b style="color:#3ce6d2">✓ Fully free by then</b>' : '<b style="color:#ffd23f">' + (fa - v) + ' years short of full freedom</b>') : '') : '' }; ag.oninput = upA; upA(); q('[data-am]', function () { ag.value = Math.max(35, (+ag.value || 60) - 1); upA() }); q('[data-ap]', function () { ag.value = Math.min(85, (+ag.value || 60) + 1); upA() }) }
          q('[data-ok]', function () { if (mv && mv.link) window.open(mv.link, '_blank', 'noopener'); if (mv) { mv.last = inE ? +inE.value || 0 : null; done[s0.i] = mv.go(inE ? +inE.value || 0 : 0); k.save(); draw() } else if (s0.k === 'goals') { goGoals(); k.save(); at++; draw() } else if (s0.k === 'age') { var v = Math.round(+o4.querySelector('#cage').value || 0); if (v >= 35 && v <= 90) { rAg = v; S.ff = Object.assign({}, S.ff || {}, { ret: v }); k.save() } at++; draw() } });
        };
        if (!document.getElementById('fxcss')) { var st5 = document.createElement('style'); st5.id = 'fxcss'; st5.textContent = '.fx-row{margin-top:10px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);font-size:14px;line-height:1.6;color:#D5DDEA}.fx-t{font:800 15px Montserrat,system-ui,sans-serif;color:#fff;margin-bottom:4px}.fx-b{font-weight:900;color:#ffd23f}'; document.head.appendChild(st5) }
        if (!document.getElementById('cutcss2')) { var st6 = document.createElement('style'); st6.id = 'cutcss2'; st6.textContent = '.cut-pg{display:flex;gap:4px;margin-top:10px}.cut-pg i{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.12)}.cut-pg i.dn{background:#3ce6d2}.cut-pg i.on{background:#ffd23f}.cut-in{animation:cutin .35s ease}@keyframes cutin{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}.cut-q{margin-top:12px;padding:10px 12px;border-left:3px solid #ffd23f;background:rgba(255,210,63,.07);border-radius:0 10px 10px 0;font-style:italic;color:#F3DC97;font-size:13.5px;line-height:1.5}.cut-q span{display:block;font-style:normal;font-size:12px;color:#9FB2CF;margin-top:2px}.cut-live{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(60,230,210,.08);font-size:13.5px}.cut-live:empty{display:none}.cut-ok{margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(60,230,210,.15);color:#3ce6d2;font-weight:800}.cut-g{margin-top:10px;padding:10px;border-radius:12px;border:1px solid rgba(255,210,63,.3)}.cut-gh{display:flex;justify-content:space-between;font:800 14px Montserrat,system-ui;color:#fff;margin-bottom:6px}.cut-gh small{color:#ffd23f;font-weight:800}.cut-smart{margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(90,160,255,.08);border:1px solid rgba(90,160,255,.35);font-size:13px;line-height:1.7}.cut-smart b{color:#ffd23f;font-size:15px}.cut-age{display:grid;grid-template-columns:52px 1fr 52px;gap:8px;margin-top:10px}.cut-age .in{text-align:center;font-weight:900;font-size:22px}.cut-ba{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;margin-top:8px;font-size:14px}.cut-ba span{color:#fff;font-weight:800}.cut-ba s{color:#9FB2CF}.cut-ba b{color:#3ce6d2;font-weight:900}'; document.head.appendChild(st6) }
        document.body.appendChild(o4); o4.onclick = function (e) { if (e.target === o4) fin0() }; var fin0 = function () { o4.remove(); k.save(); k.go(GT) }; draw();
      };
      // 🐀 the rat race as a spiral: one round per year (or per few years), then the way out (Sam, 11 Dec 2026)
      (function () { var box = fc.querySelector('#ratsp'); if (!box) return; var m = rt.m1, yrsT = m > 0 ? m / 12 : 0, loop = m < 0;
        var n = m === 0 ? 1 : loop ? 4 : Math.max(1, Math.min(6, Math.ceil(yrsT))), per = loop ? 0 : Math.max(1, Math.ceil(yrsT / n)); if (!loop && m > 0) n = Math.max(1, Math.ceil(yrsT / per));
        var W = 400, H = 240, cx = 128, cy = 122, r0 = 12, r1 = 104, pts = [], N = n * 90;
        for (var i = 0; i <= N; i++) { var t = i / N * n * 2 * Math.PI, r = r0 + (r1 - r0) * i / N; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]) }
        var d = 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1) }).join(' L'), E = pts[pts.length - 1], ex = loop ? '' : ' C' + (E[0] + 2).toFixed(1) + ' ' + (E[1] + 40) + ' ' + (W - 110) + ' ' + (cy + 40) + ' ' + (W - 64) + ' ' + (cy + 18);
        var lab = ''; if (!loop && m > 0) for (var k = 1; k <= n; k++) { var rk = r0 + (r1 - r0) * k / n, yv = Math.min(Math.round(yrsT), k * per); if (k < n || yv < yrsT) lab += '<g><circle cx="' + (cx + rk).toFixed(1) + '" cy="' + cy + '" r="3.5" fill="#3ce6d2"/><text x="' + (cx + rk - 2).toFixed(1) + '" y="' + (cy - 7 - (k % 2) * 13) + '" font-size="12" font-weight="800" fill="#9FB2CF" text-anchor="middle">' + yv + 'y</text></g>' }
        var dt = new Date(); dt.setMonth(dt.getMonth() + Math.max(0, m));
        var fin = loop ? '<text x="' + (W - 8) + '" y="44" text-anchor="end" font-size="14" font-weight="900" fill="#ff8a8a">No way out yet</text><text x="' + (W - 8) + '" y="64" text-anchor="end" font-size="12" fill="#9FB2CF">add what you invest</text><text x="' + (W - 8) + '" y="80" text-anchor="end" font-size="12" fill="#9FB2CF">each month</text>' :
          '<text x="' + (W - 40) + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="34">🚪</text><text x="' + (W - 40) + '" y="' + (cy + 40) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#ffd23f">' + (m === 0 ? 'You\'re out 🎉' : 'Out in ' + dt.getFullYear()) + '</text>' + (m > 0 ? '<text x="' + (W - 40) + '" y="' + (cy + 57) + '" text-anchor="middle" font-size="12" fill="#9FB2CF">' + yy(m) + '</text>' + (age ? '<text x="' + (W - 40) + '" y="' + (cy + 73) + '" text-anchor="middle" font-size="12" fill="#9FB2CF">age ' + (age + Math.ceil(m / 12)) + '</text>' : '') : '');
        box.innerHTML = '<div style="margin:2px 0 6px;padding:8px 6px 2px;border-radius:16px;background:rgba(60,230,210,.06);border:1px solid rgba(60,230,210,.3)"><div style="font:800 13.5px Montserrat,system-ui,sans-serif;color:#fff;padding:0 6px">🐀 My rat race</div><div style="font-size:12px;color:#9FB2CF;padding:0 6px">' + (loop ? 'Round and round: at this pace your passive income never covers your costs.' : m === 0 ? 'Your passive income already pays your costs.' : 'Each round is ' + (per === 1 ? 'a year' : per + ' years') + ' of working to pay the bills, until rent and other passive income pay them for you.') + '</div>' +
          '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block"><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#9FB2CF">NOW</text>' +
          '<path d="' + d + ex + '" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path class="rs-tr" d="' + d + ex + '" fill="none" stroke="#3ce6d2" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 99999"/>' + lab + fin +
          (!loop && m > 0 ? '<text class="rs-yr" x="8" y="18" font-size="13" font-weight="900" fill="#ffd23f"></text><text x="8" y="34" font-size="11" fill="#9FB2CF">1 second = 1 year</text>' : '') + '<g class="rs-rat"><text font-size="24" text-anchor="middle" dominant-baseline="central">🐀</text></g></svg></div>';
        var P = box.querySelector('.rs-tr'), G2 = box.querySelector('.rs-rat'), Rt = G2.firstChild, L = P.getTotalLength ? P.getTotalLength() : 0; if (!L) return;
        // the rat walks at the speed of your years: 1 second = 1 year, so 10 years takes 10 seconds and 50 years a slow 50 (Sam, 13 Dec 2026)
        var cum = [0]; for (var c2 = 1; c2 < pts.length; c2++) cum.push(cum[c2 - 1] + Math.hypot(pts[c2][0] - pts[c2 - 1][0], pts[c2][1] - pts[c2 - 1][1])); var Ls = cum[cum.length - 1];
        var dur = loop ? 9000 : Math.max(1200, yrsT * 1000), exd = loop ? 0 : 900, rest = 2200, t0 = performance.now(), px = null, fl = 1, y0r = new Date().getFullYear(), yc = box.querySelector('.rs-yr');
        var go2 = function (now) { if (!box.isConnected) return; var e = Math.max(0, now - t0) % (dur + exd + rest), q, len, f = Math.max(0, Math.min(1, e / dur));
          if (loop) { len = (f * L) % L; q = P.getPointAtLength(len) }
          else if (e < dur) { var fi = f * (pts.length - 1), i0 = Math.floor(fi), i1 = Math.min(pts.length - 1, i0 + 1), w = fi - i0; q = { x: pts[i0][0] + (pts[i1][0] - pts[i0][0]) * w, y: pts[i0][1] + (pts[i1][1] - pts[i0][1]) * w }; len = cum[i0] + (cum[i1] - cum[i0]) * w }
          else { len = Ls + (L - Ls) * Math.min(1, (e - dur) / exd); q = P.getPointAtLength(len) }
          if (yc && !loop) { var yv2 = Math.min(yrsT, f * yrsT); yc.textContent = (e >= dur ? '🎉 ' : '') + 'Year ' + Math.min(Math.floor(yv2) + 1, Math.ceil(yrsT)) + ' of ' + Math.ceil(yrsT) + ' · ' + (y0r + Math.floor(yv2)) }
          if (px != null && Math.abs(q.x - px) > .2) fl = q.x > px ? -1 : 1; px = q.x;
          G2.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')'); Rt.setAttribute('transform', 'scale(' + fl + ' 1)'); P.setAttribute('stroke-dasharray', len.toFixed(1) + ' 99999');
          requestAnimationFrame(go2) };
        if (m === 0) { var q0 = P.getPointAtLength(L); G2.setAttribute('transform', 'translate(' + q0.x + ' ' + q0.y + ')'); P.setAttribute('stroke-dasharray', L + ' 99999') } else requestAnimationFrame(go2);
      })();
      var fcu = fc.querySelector('#ffcut'); if (fcu) fcu.onclick = cutGo; if (has) fc.querySelectorAll('[data-cut]').forEach(function (t) { t.onclick = cutGo });
      // tap a test: go where its numbers are added or changed (Sam, 26 Dec 2026)
      fc.querySelectorAll('[data-ffgo]').forEach(function (t) { t.onclick = function () { var e = t.getAttribute('data-ffgo'), go = window.PLGO;
        if (!go) return; if (e === '🔓') { go('port', 'owe'); var tries = 0; (function list() {   // land on the list of debts, ready to pay down or remove (Sam, 26 Dec 2026)
          var c = document.getElementById('sec-owe') || [].filter.call(document.querySelectorAll('#app section.card'), function (x) { var h = x.querySelector('.h2'); return h && /what i owe/i.test(h.textContent) })[0];
          if (!c) { if (++tries < 30) setTimeout(list, 150); return }
          setTimeout(function () { c = document.getElementById('sec-owe') || c; var mo = c.querySelector('.hmore'); if (mo && c.classList.contains('hcol') && !c.classList.contains('hopen')) mo.click(); }, 900);
          setTimeout(function () { c = document.getElementById('sec-owe') || c; var r = [].filter.call(c.querySelectorAll('.li'), function (x) { return x.offsetParent })[0] || c; var sc = document.documentElement.classList.contains('shell') && document.body.scrollHeight > document.body.clientHeight + 4 ? document.body : null, y = r.getBoundingClientRect().top - 150; if (sc) sc.scrollBy({ top: y, behavior: 'smooth' }); else window.scrollBy({ top: y, behavior: 'smooth' }); r.classList.add('flash'); setTimeout(function () { r.classList.remove('flash') }, 1600) }, 1500) })() } else if (e === '🏁') go('port', 'worth');
        else { go('port', 'own'); setTimeout(function () { var sc = document.getElementById('sec-own'), qb = sc && [].filter.call(sc.querySelectorAll('.hact,button'), function (x) { return /add asset/i.test(x.textContent) && x.offsetParent })[0], b = document.getElementById('ptog'); if (b && /close/i.test(b.textContent)) { if (!b.offsetParent && sc) { var mo = sc.querySelector('.hmore'); if (mo) mo.click() } setTimeout(function () { b.scrollIntoView({ block: 'center' }) }, 300) } else if (qb) qb.click(); else if (b) b.click(); var f = document.getElementById('pan'); if (f && f.focus) try { f.focus({ preventScroll: false }) } catch (x) {} if (e === '💸' && window.toast) try { toast('💡 Add the asset that pays you (rent, dividends…), with its monthly income') } catch (x) {} if (e === '🛟' && window.toast) try { toast('💡 Add your cash or savings account as an asset') } catch (x) {} }, 900) } } });
      var fmr = fc.querySelector('#ffmore'); if (fmr) fmr.onclick = function () {   // the four tests worked through with my own numbers (Sam, 10 Dec 2026)
        var ex = !has || !(rt.out > 0), mE = ex ? 10000 : life, yE = mE * 12, pasN = ex ? 4000 : mn.pas, piN = ex ? 10000 : piT, nwN = ex ? 1200000 : sm.nw, Tn = ex ? yE * 25 : rt.T, own = !ex && +S.target > 0;
        var liqN = ex ? 30000 : liq, cmN = ex ? 5000 : outA, cuN = ex ? 6 : cuT, cuTN = cuN * cmN, dN = ex ? 50000 : dTot, aN = ex ? 1250000 : aTot;
        var P = function (a, b) { return b > 0 ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 100 }, p1 = P(pasN, piN), p2 = P(nwN, Tn), p3 = P(liqN, cuTN), p4 = dN <= 0 ? 100 : Math.max(0, Math.round((1 - dN / Math.max(1, aN)) * 100)), avg = Math.round((p1 + p2 + p3 + p4) / 4);
        var A = function (v) { return 'AED ' + fmt(v) }, row = function (ic, t, body) { return '<div class="fx-row"><div class="fx-t">' + ic + ' ' + t + '</div>' + body + '</div>' };
        var o3 = document.createElement('div'); o3.className = 'ob-wel'; o3.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.88);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
        o3.innerHTML = '<div class="card" style="max-width:620px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="align-items:center;gap:8px"><div class="h2" style="flex:1;margin:0">ℹ️ How it\'s calculated</div><button class="btn ghost sm" data-x style="flex:none;min-width:40px" aria-label="Close">✕</button></div>' +
          '<div class="fx-row" style="border-color:#ffd23f"><div class="fx-t">🌴 Start with the life you want</div>' + (ex ? 'Example: you spend AED 5,000 a month today and want AED 10,000 a month when you stop working (travel, family, everything paid off). Add your own numbers with ✏️ Set my own numbers.' : 'You spend ' + A(nowE) + ' a month today. ' + (lifeSet ? 'Your freedom lifestyle is <span class="fx-b">' + A(mE) + '</span> a month.' : 'You haven\'t set a freedom lifestyle yet, so the app uses what you spend now. Tap ✏️ Set my own numbers to choose the life you want.')) +
            '<br>' + A(mE) + ' × 12 months = <span class="fx-b">' + A(yE) + '</span> a year. Every test below starts from this.</div>' +
          row('💸', '1. Passive income covers your lifestyle', 'Target: ' + A(piN) + ' a month coming in without working, the same as your freedom lifestyle.<br>You have: ' + A(pasN) + ' a month (rent, dividends, business).<br>= <span class="fx-b">' + p1 + '%</span>' + (pasN < piN ? ' · gap ' + A(piN - pasN) + ' a month. At about 6% net rent that is roughly ' + A(Math.round((piN - pasN) * 12 / 0.06)) + ' more in rented property.' : ' ✓')) +
          row('🏁', '2. 25 × your yearly expenses (the 4% rule)', (own ? 'Your own number: ' + A(Tn) + '.<br>The 4% rule would say ' + A(yE) + ' × 25 = ' + A(yE * 25) + '.' : 'Target: ' + A(yE) + ' × 25 = <span class="fx-b">' + A(Tn) + '</span>.') + '<br>Why 25: taking 4% a year out of it pays one year of living. In the Trinity Study a 4% withdrawal lasted 30 years in nearly every historical case (a cautious guide, based on US data). A safer 30× would be ' + A(yE * 30) + '.<br>You have: ' + A(nwN) + ' net worth = <span class="fx-b">' + p2 + '%</span>') +
          row('🛟', '3. 3–6 months saved for a shock', 'Target: ' + cuN + ' × ' + A(cmN) + ' (living costs + debt payments) = ' + A(cuTN) + ' in cash or savings, for a job loss, an empty unit or a medical bill.<br>You have: ' + A(liqN) + ' = <span class="fx-b">' + p3 + '%</span>') +
          row('🔓', '4. No debt', dN > 0 ? 'You owe ' + A(dN) + ' against ' + A(aN) + ' of assets.<br>Meter: 1 − ' + fmt(dN) + ' ÷ ' + fmt(aN) + ' = <span class="fx-b">' + p4 + '%</span>. Mortgages count too.' : 'Nothing owed = <span class="fx-b">100%</span> ✓') +
          '<div class="fx-row" style="border-color:#5aa0ff"><div class="fx-t">🕊️ Freedom meter</div>(' + p1 + ' + ' + p2 + ' + ' + p3 + ' + ' + p4 + ') ÷ 4 = <span style="font-weight:900;font-size:18px;color:#5aa0ff">' + avg + '%</span><br>You are financially free when all four reach 100%.</div>' +
          '<p class="sub" style="font-size:12px!important;margin-top:10px">Sources: CFPB financial well-being (security today, a cushion for shocks, freedom of choice); the 4% rule / Trinity Study (1998). Estimates for planning only, not financial advice.</p></div>';
        if (!document.getElementById('fxcss')) { var st3 = document.createElement('style'); st3.id = 'fxcss'; st3.textContent = '.fx-row{margin-top:10px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);font-size:14px;line-height:1.6;color:#D5DDEA}.fx-t{font:800 15px Montserrat,system-ui,sans-serif;color:#fff;margin-bottom:4px}.fx-b{font-weight:900;color:#ffd23f}'; document.head.appendChild(st3) } document.body.appendChild(o3); o3.querySelector('[data-x]').onclick = function () { o3.remove() }; o3.onclick = function (e) { if (e.target === o3) o3.remove() };
      };
      var fd = fc.querySelector('#ffdef'); if (fd) fd.onclick = function () {
        if (!document.getElementById('fxcss')) { var st4 = document.createElement('style'); st4.id = 'fxcss'; st4.textContent = '.fx-row{margin-top:10px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);font-size:14px;line-height:1.6;color:#D5DDEA}.fx-t{font:800 15px Montserrat,system-ui,sans-serif;color:#fff;margin-bottom:4px}.fx-b{font-weight:900;color:#ffd23f}'; document.head.appendChild(st4) }
        var o2 = document.createElement('div'); o2.className = 'ob-wel'; o2.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.88);display:flex;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 10px 10px';
        var q = function (id, lab, help, v, ph) { return '<label class="lbl" for="' + id + '" style="margin-top:12px">' + lab + '</label><input class="in" id="' + id + '" type="number" value="' + (v || '') + '" placeholder="' + ph + '"><small style="color:#9FB2CF">' + help + '</small>' };
        o2.innerHTML = '<div class="card" style="max-width:560px;width:100%;margin:0;max-height:calc(100dvh - 24px);overflow:auto;text-align:left"><div class="row" style="align-items:center;gap:8px"><div class="h2" style="flex:1;margin:0">🕊️ My freedom</div><button class="btn ghost sm" data-x style="flex:none;min-width:40px" aria-label="Close">✕</button></div>' +
          '<p class="sub">Financial advisers measure freedom with four tests. Start with the life you want; the app works out the rest.</p>' +
          '<label class="lbl" for="ffa" style="margin-top:12px">🌴 1. My freedom lifestyle: what I want to spend each month (AED)</label><input class="in" id="ffa" type="number" value="' + (lifeSet ? life : '') + '" placeholder="' + (nowE || 10000) + '">' +
          '<small style="color:#9FB2CF">' + (nowE ? 'You spend <b style="color:#fff">AED ' + fmt(nowE) + '</b> a month now (without debt payments). ' : '') + 'How much would you need each month to live the life you want without working: home, family, travel, everything paid off? Many people aim higher than today, e.g. ' + (nowE ? 'AED ' + fmt(nowE) + ' now → AED ' + fmt(Math.round(nowE * 2 / 1000) * 1000 || 10000) : 'AED 5,000 now → AED 10,000') + ' later.</small>' +
          '<div class="fx-row" id="ffcalc" style="margin-top:8px"></div>' +

          q('ffc', '🛟 2. Shock cushion: months of expenses in savings', 'Cash and savings that cover life if income stops. Advisers say 3 to 6 months.', FF.cush, '6') +
          q('ffd', '🏁 3. Use my own FI number instead (optional, AED)', 'Leave empty to use 25 × your freedom lifestyle (shown above).', +S.target ? Math.round(S.target) : '', String(Math.round(outA * 300) || 5000000)) + '<p class="sub" style="font-size:12.5px!important;margin-top:10px">🔓 4. Debt-free is counted from what you owe in Portfolio.</p>' +
          '<div class="grid2" style="margin-top:6px">' + q('ffr', '🏖️ I want to retire at age', 'Or earlier, if freedom comes first.', FF.ret, '65') + q('ffg', '🎂 My age now', 'For the retirement date.', +S.age || '', '35') + '</div>' +
          '<button class="btn full" id="ffsv" style="margin-top:14px">💾 Save my freedom</button></div>';
        document.body.appendChild(o2); o2.querySelector('[data-x]').onclick = function () { o2.remove() };
        var calc = function () { var L = Math.round(+o2.querySelector('#ffa').value || nowE || 0), Y = L * 12, N = Y * 25, el = o2.querySelector('#ffcalc'); if (!el) return;
          el.innerHTML = L ? '<div class="fx-t">🧮 Your numbers</div>AED ' + fmt(L) + ' a month × 12 = <span class="fx-b">AED ' + fmt(Y) + '</span> a year<br>AED ' + fmt(Y) + ' × 25 = <span class="fx-b">AED ' + fmt(N) + '</span> = your FI number<br>💸 Passive income you need: <span class="fx-b">AED ' + fmt(L) + '</span> a month' + (L > 0 ? '<br>🏠 At about 6% net rent that is AED ' + fmt(Math.round(Y / 0.06)) + ' of rented property' : '') : 'Type a monthly amount to see your FI number.' };
        o2.querySelector('#ffa').oninput = calc; calc();
        o2.querySelector('#ffsv').onclick = function () { var g = function (id) { return Math.max(0, Math.round(+o2.querySelector('#' + id).value || 0)) };
          S.ff = { life: g('ffa'), cush: g('ffc'), ret: g('ffr') }; S.target = g('ffd') || 0; if (g('ffg')) S.age = g('ffg'); o2.remove(); k.save(); k.go(GT) };
      };
    })();
    // 🌴 my dream life test and goal bars (Sam, 10 Dec 2026)
    if (window.DREAM) { try { var smD = sums(p), mnD = money(p); DREAM.card(D, k, { nw: smD.nw, a: smD.a, liq: smD.liq, debt: smD.d, pas: mnD.pas, mo: +S.monthly || 0, age: +S.age || 0, rented: p.assets.filter(function (a) { return a.cat === 'prop' && ((+a.cin > 0) || (a.rent && +a.rent.a > 0)) }).length }, function (h) { var c = card(h); c.classList.add('full'); var fr = [].filter.call(c.parentNode.children, function (x) { return /My financial freedom/.test(((x.querySelector && x.querySelector('.h2')) || {}).textContent || '') })[0]; if (fr && fr.nextSibling !== c) fr.parentNode.insertBefore(c, fr.nextSibling); return c }) } catch (e) {} }
    var V = [['mile', '🏁 My number'], ['dep', '🏠 Property deposit'], ['dbl', '✖️2 Time to double'], ['plan', '🎯 On track?'], ['debt', '🔓 Debt-free'], ['fire', '🏖️ My retirement goal'], ['phone', '📱 Phone-number goal']];
    var h = '<div class="h2">🔮 Projections</div><div class="pt-tabs">' + V.map(function (v) { return '<button data-pv="' + v[0] + '"' + (v[0] === view ? ' class="on"' : '') + '>' + v[1] + '</button>' }).join('') + '</div>';
    var inp = function (id, lbl, val, step) { return '<label class="lbl" for="' + id + '">' + lbl + '</label><input class="in" id="' + id + '" type="number" step="' + (step || 'any') + '" value="' + (val || val === 0 ? val : '') + '">' };
    var mo = inp('psm', 'I can add every month (AED)', S.monthly ? Math.round(S.monthly) : S.monthly), rr = '<p class="sub">Uses your assets’ average expected return: <b>' + s.r.toFixed(1) + '% a year</b>.</p>';
    if (view === 'mile') {
      var m = nwUntil(s, S.monthly, S.target), g = nwGrow(s, S.monthly, Math.max(12, m < 0 ? 120 : m + 12));
      h += '<p class="sub">Pick a number. Get a date. It starts from your net worth today (AED ' + fmt(s.nw) + ': what you own minus what you owe), adds what you put in every month, and grows it at your assets\' average return.</p>' + inp('pst', 'My target (AED)', S.target) + mo + rr +
        (!(+S.target > 0) ? '<p class="sub" style="color:#ffd23f">Type your target number above (for example AED 1,000,000 net worth) to see the month you reach it.</p>' : m < 0 ? '<p class="sub" style="color:#ff8fb0">Not reached in 100 years at this pace. Add a monthly amount.</p>' : '<div class="pt-date">' + (m ? ym(m) : 'Reached! 🎉') + '</div><div class="sub">' + (m ? away(m) : '') + ' · ' + Math.max(0, Math.min(100, s.nw / S.target * 100)).toFixed(1) + '% funded</div>') +
        line([g], ['#5aa0ff'], m >= 0 ? m : null);
    } else if (view === 'dep') {
      var need = S.price * S.dep / 100 + S.price * 0.04, md = until(s.liq, S.monthly, 2, need);
      h += '<p class="sub">When can I book my own property? Deposit plus the 4% DLD fee, saved in cash.</p>' + inp('psp', 'Property price (AED)', S.price) + inp('psd', 'Deposit %', S.dep, 1) + mo +
        '<div class="pt-row"><span>Cash needed</span><b>AED ' + fmt(need) + '</b></div><div class="pt-row"><span>Cash today</span><b>AED ' + fmt(s.liq) + '</b></div>' +
        (md < 0 ? '<p class="sub" style="color:#ff8fb0">Add a monthly amount to see your date.</p>' : '<div class="pt-date" style="margin-top:8px">' + (md ? ym(md) : 'Ready now 🎉') + '</div><div class="sub">' + (md ? away(md) : 'You have the deposit') + '</div>') +
        '<p class="sub" style="margin-top:8px">Many off-plan projects need only 5–20% to book, with the rest paid during construction. Ask Sam which fit your date.</p><a class="btn full" href="https://wa.me/' + (window.PLWA || '971528728248') + '?text=' + encodeURIComponent('Hi Sam, my Planner says I can book a property around ' + (md > 0 ? ym(md) : 'now') + ' with about AED ' + fmt(need) + '. Which projects fit?') + '" target="_blank" rel="noopener">💬 Ask Sam which projects fit</a>';
    } else if (view === 'dbl') {
      var yrs = s.r > 0 ? Math.log(2) / Math.log(1 + s.r / 100) : 0, mm = nwUntil(s, S.monthly, s.nw * 2);
      h += mo + rr + '<div class="pt-row"><span>Doubling by growth alone</span><b>' + (yrs ? yrs.toFixed(1) + ' years' : '–') + '</b></div><div class="pt-row"><span>With your monthly amount</span><b>' + (mm > 0 ? ym(mm) + ' (' + away(mm).replace('~', '') + ')' : mm === 0 ? '–' : 'Add a monthly amount') + '</b></div><div class="pt-row"><span>Net worth then</span><b>AED ' + fmt(s.nw * 2) + '</b></div><p class="sub" style="margin-top:8px">Rule of 72: 72 ÷ yearly return ≈ years to double.</p>';
    } else if (view === 'plan') {
      var gy = (D.goal && +D.goal.year) || new Date().getFullYear() + 3, mos = Math.max(1, (gy - new Date().getFullYear()) * 12 + (11 - new Date().getMonth())), planned = grow(0, (D.goal && D.goal.mo) || S.monthly, s.r, mos), act = nwGrow(s, S.monthly, mos), tg = S.target, end = act[act.length - 1];
      h += '<p class="sub">Your goal: <b>' + esc((D.goal && D.goal.text) || 'not set yet') + '</b> by ' + gy + '.</p>' + inp('pst', 'Target value (AED)', S.target) + mo + rr +
        '<div class="pt-row"><span>Projected by Dec ' + gy + '</span><b>AED ' + fmt(end) + '</b></div><div class="pt-row"><span>Target</span><b>AED ' + fmt(tg) + '</b></div>' +
        '<div class="pt-date" style="font-size:22px;margin-top:8px;color:' + (end >= tg ? '#3ce6d2' : '#ff8fb0') + '">' + (end >= tg ? '✓ On track' : 'Behind by AED ' + fmt(tg - end)) + '</div>' +
        (end < tg ? '<div class="sub">Add about AED ' + fmt(Math.max(0, (tg - end) / mos)) + ' more a month to catch up.</div>' : '') +
        line([act, planned], ['#5aa0ff', '#ffd23f']) + '<div class="pt-leg"><span><i style="background:#5aa0ff"></i>You</span><span><i style="background:#ffd23f"></i>Plan from zero</span></div>';
    } else if (view === 'debt') {
      var tb = s.d, pays = p.debts.reduce(function (a, d) { return a + d.pay }, 0), wr2 = tb ? p.debts.reduce(function (a, d) { return a + d.bal * d.rate }, 0) / tb : 0, o = payoff(tb, wr2, pays), x = payoff(tb, wr2, pays + S.extra);
      h += tb ? '<div class="pt-row"><span>Total owed</span><b>AED ' + fmt(tb) + '</b></div><div class="pt-row"><span>Paying each month</span><b>AED ' + fmt(pays) + '</b></div>' +
        '<label class="lbl" for="pse">Extra payment each month: <b id="psev">AED ' + fmt(S.extra) + '</b></label><input class="pt-rg" id="pse" type="range" min="0" max="' + Math.max(5000, Math.ceil(tb / 20 / 500) * 500) + '" step="100" value="' + S.extra + '">' +
        (x.n < 0 ? '<p class="sub" style="color:#ff8fb0">Your payments don’t cover the interest. Add each debt’s monthly payment.</p>' : '<div class="pt-date">' + ym(x.n) + '</div><div class="sub">' + away(x.n) + (S.extra && o.n > 0 ? ' · ' + (o.n - x.n) + ' months sooner, AED ' + fmt(o.int - x.int) + ' less interest' : '') + '</div>' + line([o.path, x.path], ['#5aa0ff', '#3ce6d2']) + '<div class="pt-leg"><span><i style="background:#5aa0ff"></i>Now</span><span><i style="background:#3ce6d2"></i>With extra</span></div>')
        : '<p class="sub">No debts added. 🎉 If you have any, add them above with their interest and monthly payment.</p>';
    } else if (view === 'phone') {
      var ph0 = S.phone; if (!ph0) { try { ph0 = (JSON.parse(localStorage.getItem('pl_s') || '{}').ph) || '' } catch (e) { ph0 = '' } }
      var dg = String(ph0 || '').replace(/\D/g, ''); if (/^00/.test(dg)) dg = dg.slice(2); dg = dg.replace(/^(971|91|977|92|880|44|1|20|63|234|7|86)(?=\d{8,})/, '').replace(/^0+/, '');
      var T = +dg || 0, by = S.pby || new Date().getFullYear() + 20, nmo = Math.max(1, (by - new Date().getFullYear()) * 12 + (11 - new Date().getMonth())), i = s.r / 100 / 12;
      var mt = T ? nwUntil(s, S.monthly, T) : -1, f = Math.pow(1 + i, nmo), needMo = T ? Math.max(0, i ? (T - s.nw * f) * i / (f - 1) : (T - s.nw) / nmo) : 0;
      h += '<p class="sub" style="font-style:italic">“A great man once told me: make sure the cash in your account equals the mobile number you own.” · shared by Sam Surya</p>' +
        '<label class="lbl" for="psph">My mobile number</label><input class="in" id="psph" type="tel" value="' + esc(ph0 || '') + '" placeholder="e.g. 052 872 8248">' +
        (T ? '<div class="pt-row"><span>📱 My phone-number goal</span><b style="color:#ffd23f">AED ' + fmt(T) + '</b></div><div class="pt-row"><span>Cash today</span><b>AED ' + fmt(s.liq) + '</b></div><div class="pt-row"><span>Net worth today</span><b>AED ' + fmt(s.nw) + '</b></div>' + mo + rr +
          '<div class="pt-date" style="margin-top:8px">' + (mt < 0 ? 'Not in 100 years at this pace' : mt ? ym(mt) : 'Reached! 🎉') + '</div><div class="sub">' + (mt > 0 ? away(mt) + ' · ' : '') + Math.max(0, Math.min(100, s.nw / T * 100)).toFixed(T > 1e7 ? 3 : 1) + '% there</div>' +
          inp('psby', 'I want to get there by (year)', by, 1) +
          '<div class="pt-row"><span>To reach it by ' + by + '</span><b>AED ' + fmt(needMo) + ' a month</b></div>' +
          '<p class="sub" style="margin-top:6px">Big number? Good. Now it has a date and a monthly amount. Grow your income, invest the gap, and check back every month.</p>' +
          (+S.target === T ? '<p class="sub" style="color:#3ce6d2">✅ This is your ultimate number: My number, retirement and the wheel all use it.</p>' : '<button class="btn full" id="pult" style="margin-bottom:8px">🚀 Make this my ultimate number</button>') + '<a class="btn full" href="https://wa.me/' + (window.PLWA || '971528728248') + '?text=' + encodeURIComponent('Hi Sam, my phone-number goal is AED ' + fmt(T) + '. Can we plan my next property step?') + '" target="_blank" rel="noopener">💬 Plan my next step with Sam</a>'
          : '<p class="sub" style="color:#ffd23f">Type your mobile number to turn it into your money goal.</p>');
    } else {
      var rt = retire(p), bar = function (pc, col) { return '<div class="gmb" style="height:10px;margin:6px 0 2px"><i style="width:' + Math.round(pc * 100) + '%;background:' + col + '"></i></div>' };
      h += '<p class="sub">You can retire when <b>both</b> are true: your recurring income pays all your monthly expenses, <b>and</b> your net worth (what you own minus what you owe) reaches your number.</p>' +
        '<div class="pt-row" style="margin-top:8px"><span>① 💰 Recurring income vs expenses</span><b>' + (rt.m1 === 0 ? '✓ Done' : rt.m1 > 0 ? ym(rt.m1) : '–') + '</b></div>' +
        '<div class="sub">AED ' + fmt(rt.pas) + ' a month coming in · AED ' + fmt(rt.out) + ' going out</div>' + bar(rt.p1, '#3ce6d2') +
        '<div class="pt-row" style="margin-top:10px"><span>② 🏁 Net worth vs my number</span><b>' + (rt.m2 === 0 ? '✓ Done' : rt.m2 > 0 ? ym(rt.m2) : '–') + '</b></div>' +
        '<div class="sub">AED ' + fmt(rt.nw) + ' of AED ' + fmt(rt.T) + (rt.tset ? '' : ' (25× your yearly spending, until you set My number)') + '</div>' + bar(rt.p2, '#ffd23f') +
        mo + rr + inp('psy', 'New money I invest earns income of (% a year)', rt.y, 0.1) +
        '<div class="pt-date" style="margin-top:10px">' + (rt.m < 0 ? 'Add a monthly amount' : rt.m ? ym(rt.m) : 'You can retire now 🎉') + '</div>' +
        '<div class="sub">' + (rt.m > 0 ? away(rt.m) + ' · the later of ① and ②' : '') + (S.age && rt.m > 0 ? ' · at age ' + (S.age + Math.ceil(rt.m / 12)) : '') + '</div>' +
        '<p class="sub" style="font-size:11.5px;margin:4px 0 0">ℹ️ An estimate (audit M8): it assumes you keep investing the same amount, new investments pay the income % above, loans are paid on time, and prices rise about ' + (S.infl != null && S.infl !== '' ? S.infl : 3) + '% a year. Check it again every few months.</p>' +
        inp('psa', 'My age (optional)', S.age || '', 1) +
        '<p class="sub" style="margin-top:8px;font-size:12px">Connected: expenses and recurring income come from Money and In vs out (rent, dividends, interest). Debts are taken off your net worth (I own minus I owe), so loan payments aren\'t counted twice. My number is set in 🏁 My number.</p>';
    }
    h += '<button class="btn ' + ((S.pin || 'mile') === view ? 'ghost' : '') + ' full" id="ppin" style="margin-top:12px">' + ((S.pin || 'mile') === view ? '📌 This countdown is pinned' : '📌 Pin this countdown to my wheel') + '</button>';
    h += '<p class="sub" style="margin-top:10px;font-size:12px">Estimates only, not financial advice.</p>';
    var pc = card(h);
    [].forEach.call(pc.querySelectorAll('[data-pv]'), function (b) { b.onclick = function () { view = b.getAttribute('data-pv'); k.go(GT) } });
    var ptt = pc.querySelector('.pt-tabs'), pon = ptt && ptt.querySelector('.on'); if (ptt) { if (pon) ptt.scrollLeft = Math.max(0, pon.offsetLeft - ptt.offsetLeft - 40); if (window.HSCROLL) HSCROLL(ptt) }
    var bind = function (id, key) { var e = $(id); if (e) e.onchange = function () { S[key] = Math.max(0, +e.value || 0); k.save(); k.go(GT) } };
    bind('psm', 'monthly'); var pm0 = $('psm'); if (pm0) pm0.addEventListener('change', function () { S.monthly = Math.round(S.monthly) }); var py = $('psy'); if (py) py.onchange = function () { S.yld = Math.max(0, +py.value || 0); k.save(); k.go(GT) }; bind('pst', 'target'); bind('psby', 'pby'); var pe = $('psph'); if (pe) pe.onchange = function () { S.phone = pe.value.trim(); k.save(); k.go(GT) }; bind('psp', 'price'); bind('psd', 'dep'); bind('psx', 'expenses'); bind('psa', 'age');
    var pu = $('pult'); if (pu) pu.onclick = function () { S.target = phoneT(S).T; k.save(); if (window.FX) FX.win('Your ultimate number is set 🚀', 'AED ' + fmt(S.target)); k.go(GT) };
    var pn = $('ppin'); if (pn) pn.onclick = function () { S.pin = view; k.save(); k.go(GT); if (window.PLCD) PLCD() };
    var se = $('pse'); if (se) { se.oninput = function () { $('psev').textContent = 'AED ' + fmt(+se.value) }; se.onchange = function () { S.extra = +se.value; k.save(); k.go(GT) } }
    // short by default (Sam, 18 Dec 2026): the date and the chart up front; the boxes to type in and the explanation one tap away
    try { pc.setAttribute('data-noclamp', ''); var tabs = pc.querySelector('.pt-tabs'), mv = [];
      var firstIn = pc.querySelector('label.lbl, input.in, input.pt-rg');
      [].forEach.call(pc.querySelectorAll('label.lbl, input.in, input.pt-rg, p.sub'), function (e) { if (e.tagName === 'P' && !/average expected return/.test(e.textContent) && !(firstIn && (e.compareDocumentPosition(firstIn) & 4))) return; mv.push(e) });
      mv.sort(function (x, y) { return x.compareDocumentPosition(y) & 4 ? -1 : 1 });
      var res = pc.querySelector('.pt-date, .pt-row'), pinb = $('ppin');
      if (mv.length > 1 && res && pinb) { var dd = document.createElement('div'), open = PJOPEN || !pc.querySelector('.pt-date');
        dd.className = 'pj-ed'; dd.hidden = !open; mv.forEach(function (e) { dd.appendChild(e) });
        var tb = document.createElement('button'); tb.className = 'btn ghost sm full'; tb.style.marginTop = '10px'; tb.textContent = open ? 'Hide my numbers ▴' : '✏️ Change my numbers ▾';
        tb.onclick = function () { PJOPEN = dd.hidden; dd.hidden = !dd.hidden; tb.textContent = dd.hidden ? '✏️ Change my numbers ▾' : 'Hide my numbers ▴' };
        pinb.parentNode.insertBefore(tb, pinb); pinb.parentNode.insertBefore(dd, pinb) } } catch (e) {}
  }
  var PJOPEN = 0;
  // 🧾 latest sales registered with the Dubai Land Department for a project (datadubai.ae copy of DLD open data) (Sam, 22 Dec 2026)
  function salesInto(el, slug) { if (!el || !slug) return; var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) }; el.innerHTML = '<small class="sub">🧾 Loading the latest DLD sales…</small>';
    live(slug, function (L) { if (!document.body.contains(el)) return; var R = ((L && L.recent_sales) || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1 }).slice(0, 8),
      nd = function (d) { var x = new Date(String(d).slice(0, 10) + 'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' }) };
      if (!L) { el.innerHTML = '<small class="sub">🧾 Couldn\'t load DLD sales right now. Try again later.</small>'; return }
      if (!R.length) { el.innerHTML = '<div class="stat" style="text-align:left;margin:6px 0;padding:9px 12px;font-size:12.5px">🧾 <b>No sales registered with DLD yet.</b> The latest sales will show here as soon as the first ones are registered.</div>'; return }
      el.innerHTML = '<div class="stat" style="text-align:left;margin:6px 0;padding:9px 12px;font-size:12.5px;line-height:1.5"><b>🧾 Latest sales registered with DLD</b><table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:12px">' +
        '<tr style="opacity:.7"><td>Date</td><td>Unit</td><td style="text-align:right">Sq ft</td><td style="text-align:right">AED</td><td style="text-align:right">/sq ft</td></tr>' +
        R.map(function (r) { return '<tr style="border-top:1px solid rgba(128,128,128,.2)"><td>' + esc(nd(r.date)) + '</td><td>' + esc(String(r.property || '').replace(/ Flat$/, '')) + (/off/i.test(r.registration || '') ? ' <small class="sub">off-plan</small>' : '') + '</td><td style="text-align:right">' + fmt(r.sqft) + '</td><td style="text-align:right">' + fmt(r.price_aed) + '</td><td style="text-align:right">' + fmt(r.psf) + '</td></tr>' }).join('') +
        '</table><small class="sub" style="display:block;margin-top:4px">Source: Dubai Land Department open data via datadubai.ae' + (L.through ? ', up to ' + esc(nd(L.through)) : '') + '.</small></div>' }) }
  window.PORT = { salesInto: salesInto, ocr: ocrShot, dreamCur: function (D) { var p = init(D), sm = sums(p), mn = money(p), S = p.set; return { nw: sm.nw, a: sm.a, liq: sm.liq, debt: sm.d, pas: mn.pas, mo: +S.monthly || 0, age: +S.age || 0, earned: +S.earned || 0, exp: +S.expenses || 0, propV: p.assets.filter(function (a) { return a.cat === 'prop' || a.cat === 'land' }).reduce(function (t, a) { return t + (+a.v || 0) * shr(a) }, 0), debtPay: p.debts.reduce(function (t, d) { return t + (+d.pay || 0) }, 0), rented: p.assets.filter(function (a) { return a.cat === 'prop' && ((+a.cin > 0) || (a.rent && +a.rent.a > 0)) }).length } }, pin: function (D, v) { return pinInfo(D, v) }, retireWith: function (D, x) { return retire(init(D), x) }, phoneLeft: function (D) { var p = init(D), T = phoneT(p.set).T; return T ? Math.max(0, T - sums(p).nw) : 0 }, cd: cdParts, ym: ym, render: render, estimate: estimate, meter: meter, money: function (D) { return money(init(D)) }, cin: cinOf };
})();
