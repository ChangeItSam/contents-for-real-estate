/* HEALTH ENGINE — pure, testable rules for the Planner's Health & Fitness section (Sam, 11 Dec 2026).
   Runs in the browser (window.HENG) and in node (module.exports) for tests.
   Safety rules are deterministic and versioned (SAFETY_VERSION). They screen, they do not diagnose,
   and they need review by a qualified professional before being relied on in production (docs/health/HEALTH_SAFETY.md). */
(function (root) {
  var SAFETY_VERSION = 'HS-1.0 (2026-12-11)';
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var addD = function (s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ld(d) };

  // ---------- units ----------
  var U = {
    lbToKg: function (lb) { return Math.round(lb * 0.45359237 * 10) / 10 }, kgToLb: function (kg) { return Math.round(kg / 0.45359237 * 10) / 10 },
    ftInToCm: function (ft, inch) { return Math.round(((+ft || 0) * 12 + (+inch || 0)) * 2.54) }, cmToFtIn: function (cm) { var t = cm / 2.54, ft = Math.floor(t / 12); return [ft, Math.round(t - ft * 12)] }
  };

  // ---------- safety screening (HS-1.0) ----------
  // Classes, most serious first: urgent > assess (professional assessment before the affected parts) > modified > standard.
  // Sources the rules follow: PAR-Q+ 2024 screening questions (physical activity readiness); widely published
  // guidance that weight-loss energy deficits are not for pregnancy, under-18s or eating-disorder risk.
  var URGENT = { chest: 'Chest pain or pressure now', breath: 'Severe shortness of breath now', faint: 'Fainting or near-fainting now', stroke: 'Sudden weakness, numbness, face drooping or confusion now' };
  var PARQ = { heart: 'A doctor has said you have a heart condition or high blood pressure', cpact: 'Chest pain during daily activity or exercise', dizzy: 'Losing balance from dizziness or losing consciousness in the last 12 months',
    chronic: 'Another long-term medical condition', meds: 'Taking medicine for a long-term condition', joint: 'A bone, joint or soft-tissue problem that activity could make worse', sup: 'A doctor has said you should only exercise under medical supervision' };
  function safety(a) {
    a = a || {}; var r = [], cls = 'standard', B = { calc: false, deficit: false, intensity: false, plan: false, weightGoal: false };
    var up = function (c) { var o = ['standard', 'modified', 'assess', 'urgent']; if (o.indexOf(c) > o.indexOf(cls)) cls = c };
    var now = (a.now || []).filter(function (x) { return x !== 'none' });
    if (now.length) { up('urgent'); r.push('Warning signs right now: ' + now.map(function (k) { return URGENT[k] || k }).join(', ')); B.plan = B.intensity = B.deficit = true }
    if (a.age != null && +a.age < 18) { up('assess'); r.push('Under 18: adult weight and calorie plans are not used'); B.deficit = B.weightGoal = B.intensity = true }
    var pq = (a.parq || []).filter(function (x) { return x !== 'none' });
    pq.forEach(function (k) { if (k === 'heart' || k === 'cpact' || k === 'dizzy' || k === 'sup') { up('assess'); B.intensity = true } else up('modified'); r.push(PARQ[k] || k) });
    var cond = (a.cond || []).filter(function (x) { return x !== 'none' });
    if (cond.indexOf('preg') >= 0) { up('assess'); r.push('Pregnant or recently gave birth: no calorie deficit, gentle activity only until your doctor or midwife agrees'); B.deficit = B.weightGoal = B.intensity = true }
    if (cond.indexOf('heart') >= 0) { up('assess'); B.intensity = true; r.push('Heart condition') }
    ['bp', 'sugar', 'asthma', 'joint', 'other'].forEach(function (k) { if (cond.indexOf(k) >= 0) { up('modified'); r.push({ bp: 'High blood pressure', sugar: 'Diabetes or high blood sugar', asthma: 'Asthma', joint: 'Joint, knee or back pain', other: 'Another health condition' }[k]) } });
    if (a.ed === 'yes' || a.ed === 'skip') { up('assess'); B.deficit = B.weightGoal = true; r.push(a.ed === 'yes' ? 'Eating-disorder risk: no calorie targets or weight-loss goals; support is shown instead' : 'Eating question skipped: calorie targets for weight loss stay off until it is answered') }
    if (a.inj && String(a.inj).trim()) { up('modified'); r.push('Injury to work around: ' + String(a.inj).trim()) }
    // missing safety-critical information blocks what depends on it
    if (!(+a.age) || !(+a.ht) || !(+a.wt)) { B.calc = true; r.push('Age, height or weight missing: calculations are off until they are filled in') }
    if (a.now == null || a.parq == null) { B.plan = true; r.push('Safety questions not answered yet') }
    if (cls === 'urgent') B.plan = true;
    return { v: SAFETY_VERSION, cls: cls, reasons: r, block: B };
  }

  // ---------- baseline (Mifflin-St Jeor; estimates, not measurements) ----------
  function baseline(a, S) {
    S = S || safety(a); if (S.block.calc) return null;
    var w = +a.wt, h = +a.ht, age = +a.age, m = a.sex !== 'f';
    var bmi = w / Math.pow(h / 100, 2), bmr = 10 * w + 6.25 * h - 5 * age + (m ? 5 : -161);
    var af = a.job === 'phys' ? 1.55 : a.job === 'feet' ? 1.375 : 1.2; af += (+a.wpw >= 5 ? 0.2 : +a.wpw >= 3 ? 0.12 : +a.wpw >= 1 ? 0.05 : 0); af = Math.min(1.9, af);
    var tdee = bmr * af, floor = m ? 1500 : 1200, goal = a.goal, kcal = tdee;
    if (goal === 'lose' && !S.block.deficit) kcal = Math.max(floor, Math.min(tdee - 400, tdee * 0.8));
    else if (goal === 'muscle') kcal = tdee + 250; else if (goal === 'athlete') kcal = tdee * 1.05;
    kcal = Math.round(kcal / 10) * 10;
    var refW = goal === 'lose' && +a.twt ? Math.max(+a.twt, w * 0.85) : w, pg = goal === 'muscle' || goal === 'athlete' ? 1.8 : goal === 'lose' ? 1.6 : 1.2;
    var prot = Math.round(refW * pg), fat = Math.round(kcal * 0.28 / 9), carb = Math.max(80, Math.round((kcal - prot * 4 - fat * 9) / 4)), fibre = Math.round(kcal / 1000 * 14);
    var water = Math.round(w * 0.03 * 4) / 4 + 0.25;
    return { bmi: bmi, bmr: Math.round(bmr), tdee: Math.round(tdee), af: af, kcal: kcal, prot: prot, fat: fat, carb: carb, fibre: fibre, water: water, glasses: Math.round(water * 4), floor: floor, est: true };
  }
  function bmiBand(b) { return b < 18.5 ? 'below' : b < 25 ? 'healthy' : b < 30 ? 'above' : 'well above' }

  // ---------- goals: validate the target and the date, then milestones ----------
  function validateGoal(a, S, today) {
    S = S || safety(a); today = today || ld(); var w = +a.wt, h = +a.ht, out = { ok: true, msgs: [], target: null, reqBy: null, by: null, rate: 0, weeks: 0 };
    if (a.goal !== 'lose' && a.goal !== 'muscle') return out;
    if (S.block.weightGoal) { out.ok = false; out.msgs.push('A weight target is paused for your safety (see your safety check). Your plan focuses on habits, movement and energy instead.'); return out }
    if (!w || !h || !+a.twt) return out;
    var t = +a.twt, minW = Math.ceil(18.5 * Math.pow(h / 100, 2) * 10) / 10;
    if (a.goal === 'lose') {
      if (t >= w) { out.msgs.push('Your target is not below your weight now, so your goal is set to keep your weight and get fitter.'); return out }
      if (t < minW) { out.msgs.push('A target under ' + minW + ' kg would put you below the healthy BMI range (18.5), so we use ' + minW + ' kg instead.'); t = minW }
      out.rate = Math.min(0.5, w * 0.0075);   // about 0.5 kg a week, never more than 0.75% of body weight
    } else { if (t <= w) { out.msgs.push('Your target is not above your weight now.'); return out } out.rate = 0.25 }
    out.target = t; out.weeks = Math.ceil(Math.abs(w - t) / out.rate);
    var safeBy = addD(today, out.weeks * 7); out.by = safeBy;
    if (+a.byM) { out.reqBy = addD(today, Math.round(+a.byM * 30.44)); if (out.reqBy < safeBy) out.msgs.push('Reaching ' + t + ' kg by your date would need more than ' + out.rate.toFixed(2).replace(/0$/, '') + ' kg a week, which is faster than is safe. Your validated date is ' + safeBy + '.'); else out.by = out.reqBy }
    return out;
  }
  function milestones(a, G, today) {
    today = today || ld(); if (!G || !G.target || !G.weeks) return [];
    var w = +a.wt, dir = G.target < w ? -1 : 1, out = [], m = 1;
    while (true) { var wk = Math.round(m * 4.345), d = addD(today, wk * 7); if (wk >= G.weeks) { out.push({ m: m, by: G.by, kg: G.target }); break } out.push({ m: m, by: d, kg: Math.round((w + dir * G.rate * wk) * 10) / 10 }); m++; if (m > 36) break }
    return out;
  }

  // ---------- adaptive weekly review: trends, adherence, safety, then a proposal that needs confirmation ----------
  function avg(xs) { return xs.length ? xs.reduce(function (s, x) { return s + x }, 0) / xs.length : null }
  function weekStats(h, end, planDays, stepT, glasses) {
    var L = h.log || {}, days = [], wo = 0, woDue = 0, stepHit = 0, water = 0, meals = 0, pain = 0, eng = [];
    for (var i = 6; i >= 0; i--) { var d = addD(end, -i), l = L[d] || {}; days.push(d); if ((l.steps || 0) >= stepT) stepHit++; if ((l.water || 0) >= glasses) water++; if ((l.ml || []).length) meals++; if (l.ci && l.ci.pain) pain++; if (l.ci && l.ci.en) eng.push(l.ci.en);
      var dw = new Date(d + 'T12:00:00').getDay(); if (planDays.indexOf(dw) >= 0) { woDue++; if (l.wdone) wo++ } }
    var adh = Math.round(((woDue ? wo / woDue : 1) * 0.4 + stepHit / 7 * 0.3 + water / 7 * 0.15 + meals / 7 * 0.15) * 100);
    return { wo: wo, woDue: woDue, stepHit: stepHit, water: water, meals: meals, pain: pain, energy: avg(eng), adh: adh };
  }
  function weightTrend(wl, end) {   // rolling 7-day averages: this week vs the week before (single days ignored)
    var inR = function (a, b) { return wl.filter(function (x) { return x[0] > a && x[0] <= b }).map(function (x) { return +x[1] }) };
    var a1 = avg(inR(addD(end, -7), end)), a0 = avg(inR(addD(end, -14), addD(end, -7)));
    return { now: a1, before: a0, change: a1 != null && a0 != null ? Math.round((a1 - a0) * 100) / 100 : null };
  }
  function review(h, ctx) {
    // ctx: {end, planDays, stepT, glasses, goal, rate, S (safety), stall (weeks of no change so far)}
    var st = weekStats(h, ctx.end, ctx.planDays, ctx.stepT, ctx.glasses), tr = weightTrend(h.wl || [], ctx.end), out = { st: st, tr: tr, status: 'continue', msg: '', prop: null };
    if (ctx.S && (ctx.S.cls === 'urgent' || ctx.S.cls === 'assess')) { out.status = 'paused'; out.msg = 'Some parts of your plan are paused until a professional has checked them. Keep to walking, sleep, water and food quality.'; return out }
    if (st.pain >= 2) { out.status = 'hold'; out.msg = 'You reported pain on ' + st.pain + ' days. Your workouts stay the same (no increase) this week. If pain continues or is sharp, see a doctor or physiotherapist.'; out.prop = { type: 'hold', reason: 'Pain reported ' + st.pain + ' days', benefit: 'Lets your body recover before any progression' }; return out }
    if (st.adh < 60) { out.status = 'simplify'; out.msg = 'This week was ' + st.adh + '% on plan. Rather than changing your targets, let\'s make the plan easier to follow.'; out.prop = { type: 'simplify', reason: 'Adherence ' + st.adh + '%', benefit: 'Fewer, shorter sessions are easier to keep; consistency matters more than intensity', change: { wo: -1, stepGrow: 500 } }; return out }
    var expected = ctx.goal === 'lose' ? -ctx.rate : ctx.goal === 'muscle' ? ctx.rate : 0;
    if (tr.change == null) { out.msg = 'Great week: ' + st.adh + '% on plan. Log your weight on two or more days a week so we can see your trend.'; return out }
    var onTrack = expected === 0 ? Math.abs(tr.change) <= 0.5 : expected < 0 ? tr.change <= -0.15 : tr.change >= 0.05;
    if (onTrack) { out.msg = 'On track: ' + st.adh + '% on plan, weight trend ' + (tr.change > 0 ? '+' : '') + tr.change + ' kg this week. Keep going.'; return out }
    if ((ctx.stall || 0) + 1 >= 3 && st.adh >= 80) {
      out.status = 'adjust'; out.msg = 'Three weeks without the expected change, with good consistency. Before changing anything: are portions, snacks and drinks all logged, and do you weigh at the same time each morning?';
      out.prop = ctx.goal === 'lose' ? { type: 'steps', reason: '3-week plateau at ' + st.adh + '% adherence', benefit: 'About 1,500 more steps a day adds roughly 60–80 kcal a day without eating less', change: { steps: 1500 } } : ctx.goal === 'muscle' ? { type: 'kcal', reason: '3-week plateau at ' + st.adh + '% adherence', benefit: 'A small 150 kcal increase supports muscle gain', change: { kcal: 150 } } : null;
      return out }
    out.status = 'watch'; out.stall = 1; out.msg = 'Weight trend ' + (tr.change > 0 ? '+' : '') + tr.change + ' kg this week. One week is normal noise; nothing changes yet.';
    return out;
  }
  // strength progression: only up when the last session felt manageable and there was no pain
  function progress(last) { if (!last) return null; if (last.pain) return { act: 'hold', txt: 'Pain last time: keep the same or lighter, and stop if it hurts.' }; if (last.rpe != null && last.rpe <= 7) return { act: 'up', txt: 'Felt manageable last time: add 2 reps or a little weight.' }; if (last.rpe >= 9) return { act: 'hold', txt: 'Very hard last time: keep the same.' }; return { act: 'same', txt: 'Same as last time, aim for better form.' } }

  // ---------- quiet hours ----------
  function quiet(hm, q) { if (!q || !q.on) return false; var s = q.from || '22:00', e = q.to || '07:00'; return s > e ? (hm >= s || hm < e) : (hm >= s && hm < e) }

  var API = { SAFETY_VERSION: SAFETY_VERSION, U: U, URGENT: URGENT, PARQ: PARQ, safety: safety, baseline: baseline, bmiBand: bmiBand, validateGoal: validateGoal, milestones: milestones, weekStats: weekStats, weightTrend: weightTrend, review: review, progress: progress, quiet: quiet, ld: ld, addD: addD };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.HENG = API;
})(typeof window !== 'undefined' ? window : this);
