/* FENG — Life & Family engine (Sam, 11 Dec 2026). Pure logic, no screen code, so it can be tested on its own.
   Dates and recurring occasions (leap-year aware), reminder lead days, goal suggestions from the member's answers,
   money and time feasibility. Suggestions are rule-based from the member's own answers; nothing becomes active
   until the member approves it. */
(function (root) {
  var VERSION = 'FE-1.0 (2026-12-11)';
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var D0 = function (s) { return new Date(s + 'T12:00:00') };
  var addD = function (s, n) { var d = D0(s); d.setDate(d.getDate() + n); return ld(d) };
  var days = function (a, b) { return Math.round((D0(b) - D0(a)) / 864e5) };
  var leap = function (y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 };
  var r10 = function (n) { return Math.round(n / 10) * 10 };

  // month-day of an occasion in year y; 29 Feb falls on 28 Feb or 1 Mar in other years (member's choice)
  function onYear(md, y, feb29) {
    var m = +md.slice(0, 2), d = +md.slice(3, 5);
    if (m === 2 && d === 29 && !leap(y)) return feb29 === 'mar1' ? y + '-03-01' : y + '-02-28';
    return y + '-' + pad(m) + '-' + pad(d);
  }
  // next time an occasion happens on or after `from` (YYYY-MM-DD). date is 'YYYY-MM-DD' or 'MM-DD'; yearly or one-off
  function nextOcc(ev, from, feb29) {
    var s = String(ev.date || ''); if (!/^(\d{4}-)?\d{2}-\d{2}$/.test(s)) return null;
    if (ev.rep !== 'y') { var one = s.length === 10 ? s : null; return one && one >= from ? one : null; }
    var md = s.slice(-5), y = +from.slice(0, 4), d = onYear(md, y, feb29);
    if (d < from) d = onYear(md, y + 1, feb29);
    if (s.length === 10 && d < s) d = onYear(md, +s.slice(0, 4), feb29);   // a yearly date that starts in the future
    return d;
  }
  // how many years: "turns 40", "10th anniversary" (only when the first year is known)
  function nth(ev, on) { var s = String(ev.date || ''); if (s.length !== 10 || ev.rep !== 'y') return 0; var n = +on.slice(0, 4) - +s.slice(0, 4); return n > 0 ? n : 0 }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]) }

  // every reminder an occasion needs between from and from+horizon: [day, leadDays]
  function reminders(ev, from, horizon, feb29) {
    var out = [], lead = (ev.lead && ev.lead.length ? ev.lead : [7, 1, 0]).filter(function (n) { return n >= 0 && n <= 60 }), end = addD(from, horizon || 400);
    var occ = nextOcc(ev, from, feb29), guard = 0;
    // also catch an occasion that is close enough that some lead days are still ahead
    while (occ && occ <= addD(end, 60) && guard++ < 3) {
      lead.forEach(function (n) { var d = addD(occ, -n); if (d >= from && d <= end) out.push([d, n, occ]) });
      if (ev.rep !== 'y') break;
      occ = nextOcc(ev, addD(occ, 1), feb29);
    }
    return out.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : b[1] - a[1] });
  }
  // occasion workflow text for a lead day (anniversary / birthday planning steps)
  function step(kind, n) {
    var party = kind === 'ann' ? 'celebration' : kind === 'bd' ? 'birthday' : 'day';
    if (n >= 21) return 'Pick a ' + party + ' idea and set a budget';
    if (n >= 10) return 'Choose a gift or an experience';
    if (n >= 5) return 'Book a table or order the gift now';
    if (n >= 2) return 'Check everything is ready';
    if (n === 1) return 'Write your message and do the final check';
    return 'Today is the day 💛';
  }

  // ---------- money and time ----------
  function months(from, by) { var a = D0(from), b = D0(by); return Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()) }
  function perMonth(total, saved, from, by) { var left = Math.max(0, (+total || 0) - (+saved || 0)); return Math.ceil(left / months(from, by)) }
  // feasibility of a set of goals against the member's monthly lifestyle budget and weekly free family hours
  function feas(goals, a) {
    var cost = 0, hrs = 0; goals.forEach(function (g) { cost += +g.month || 0; hrs += +g.hpw || 0 });
    var bud = +a.bud || 0, free = +a.hfree || 0;
    var m = !bud ? 'unknown' : cost <= bud * 0.8 ? 'ok' : cost <= bud ? 'tight' : 'over';
    var t = !free ? 'unknown' : hrs <= free * 0.8 ? 'ok' : hrs <= free ? 'tight' : 'over';
    return { cost: cost, hrs: Math.round(hrs * 10) / 10, bud: bud, free: free, money: m, time: t };
  }
  function feasOne(g, a) {
    var bud = +a.bud || 0; if (!(+g.month > 0)) return { k: 'ok', t: 'No money needed' };
    if (!bud) return { k: 'unknown', t: 'Add your monthly lifestyle budget to check this' };
    var share = g.month / bud;
    if (share <= 0.25) return { k: 'ok', t: 'Fits your budget (' + Math.round(share * 100) + '% of your monthly lifestyle budget)' };
    if (share <= 0.5) return { k: 'tight', t: 'Possible but tight (' + Math.round(share * 100) + '% of your budget). A later date lowers the monthly amount.' };
    return { k: 'over', t: 'Too much for now (' + Math.round(share * 100) + '% of your budget). Try a later date or a smaller version.' };
  }

  // ---------- goal suggestions ----------
  // each: id, title, why, cat, people, pri, by, cost (total), month (per month), hpw (hours a week), res, ms, acts, crit, measure, deps, review
  function suggest(A, people, from, skip) {
    A = A || {}; people = people || []; skip = skip || {}; from = from || ld(new Date());
    var out = [], add = function (g) { if (!skip[g.id] && !out.some(function (x) { return x.id === g.id })) out.push(g) };
    var has = function (k, v) { return (A[k] || []).indexOf(v) >= 0 }, by = function (m) { var d = D0(from); d.setMonth(d.getMonth() + m); return ld(d) };
    var bud = +A.bud || 0, trav = +A.trav || 0, gift = +A.gift || 0;
    var rel = function (r) { return people.filter(function (p) { return p.rel === r }) }, names = function (L) { return L.map(function (p) { return p.name }).join(' and ') };
    var partner = rel('partner').concat(rel('spouse')), kids = rel('child'), parents = rel('parent'), withP = /^(married|partner)$/.test(A.status || '');
    var pn = partner.length ? names(partner) : 'my partner';
    if (withP || partner.length) {
      var dn = Math.max(150, Math.min(800, r10(bud * 0.08) || 300));
      add({ id: 'date_night', title: 'A monthly date night with ' + pn, why: 'You said your relationship matters and you want more quality time together.', cat: 'couple', people: partner.map(function (p) { return p.id }), pri: 'high', by: by(12), cost: dn * 12, month: dn, hpw: 0.75,
        res: ['One evening a month', 'About AED ' + dn + ' a month'], ms: ['Agree a regular evening', 'Make a list of things you both enjoy', 'First date night done', '3 date nights in a row', 'Review together after 3 months'],
        acts: [['m', 'Date night: alternate a restaurant and something at home']], crit: '12 date nights in 12 months', measure: 'Date nights done this year', deps: [], review: 'Every 3 months' });
    }
    kids.forEach(function (c) {
      add({ id: 'kid_' + c.id, title: 'One-to-one time with ' + c.name + ' every week', why: c.name + ' is in your family circle; small regular time together builds the strongest bond.', cat: 'parent', people: [c.id], pri: 'high', by: by(6), cost: 0, month: 0, hpw: 1,
        res: ['One hour a week'], ms: ['Ask ' + c.name + ' what they would like to do', 'First 4 weeks done', '3 months done'], acts: [['w', 'One-to-one time with ' + c.name]], crit: 'One hour a week, most weeks', measure: 'Weeks done', deps: [], review: 'Every month' });
    });
    if (kids.length && (has('asp', 'edu') || has('asp', 'fin'))) {
      var ed = 1000 * kids.length;
      add({ id: 'edu_fund', title: 'Start an education fund for ' + names(kids), why: 'You chose education as a dream, and you have children in your circle.', cat: 'parent', people: kids.map(function (p) { return p.id }), pri: 'med', by: by(12), cost: ed * 12, month: ed, hpw: 0,
        res: ['AED ' + ed + ' a month'], ms: ['Open a separate savings account', 'First 3 months saved', 'First year saved'], acts: [['m', 'Move AED ' + ed + ' into the education fund']], crit: 'AED ' + (ed * 12).toLocaleString('en-US') + ' saved in a year', measure: 'Amount saved', deps: [], review: 'Every 3 months' });
    }
    var pnm = parents.length ? names(parents) : 'my parents';
    if ((has('sup', 'calls') || parents.length || A.away === 'yes') && !(parents.length && parents.every(function (p) { return p.call }))) add({ id: 'call_parents', title: 'Call ' + pnm + ' every week', why: A.away === 'yes' ? 'You live away from family; a regular call keeps you close.' : 'You want to support your parents; a regular call is the easiest start.', cat: 'parents', people: parents.map(function (p) { return p.id }), pri: 'high', by: by(6), cost: 0, month: 0, hpw: 0.5,
      res: ['30 minutes a week'], ms: ['Pick a fixed day and time', '4 weeks in a row', '3 months in a row'], acts: [['w', 'Call ' + pnm]], crit: 'A call most weeks', measure: 'Calls made', deps: [], review: 'Every month' });
    if (has('sup', 'visit') || (A.away === 'yes' && has('stop', 'dist'))) {
      var vc = trav ? Math.round(trav * 0.6) : 4000;
      add({ id: 'visit_home', title: 'Visit ' + pnm + ' once this year', why: 'You told us visiting family matters to you.', cat: 'parents', people: parents.map(function (p) { return p.id }), pri: 'high', by: by(12), cost: vc, month: perMonth(vc, 0, from, by(12)), hpw: 0,
        res: ['Annual leave days', 'About AED ' + vc.toLocaleString('en-US')], ms: ['Choose the dates', 'Save the money', 'Book tickets', 'Visit done'], acts: [['m', 'Put money aside for the trip home']], crit: 'Trip done by ' + by(12), measure: 'Money saved and trip booked', deps: [], review: 'Every 3 months' });
    }
    if (has('sup', 'bring')) {
      var bc = trav ? Math.max(trav, 8000) : 12000;
      add({ id: 'parents_visit', title: 'Bring ' + pnm + ' to visit me', why: 'You want to bring your parents here for a holiday.', cat: 'parents', people: parents.map(function (p) { return p.id }), pri: 'med', by: by(18), cost: bc, month: perMonth(bc, 0, from, by(18)), hpw: 0,
        res: ['About AED ' + bc.toLocaleString('en-US'), 'Leave to spend time with them'], ms: ['Agree dates with them', 'Check passports and visa needs on official sites', 'Book flights', 'Plan the week together', 'Visit done'], acts: [['m', 'Put money aside for my parents\' visit']], crit: 'A 7-day visit within 18 months', measure: 'Money saved and steps done', deps: [], review: 'Every 3 months' });
    }
    if (has('sup', 'money')) add({ id: 'parents_support', title: 'A fixed monthly support for ' + pnm, why: 'You want to support your parents with money; a fixed amount is easier to plan.', cat: 'parents', people: parents.map(function (p) { return p.id }), pri: 'med', by: by(12), cost: 0, month: 0, hpw: 0,
      res: ['An amount you set in Money'], ms: ['Decide the monthly amount', 'Set it as a fixed expense in Money', '6 months on time'], acts: [['m', 'Send support to ' + pnm]], crit: 'Sent every month', measure: 'Months sent', deps: ['Money section'], review: 'Every 6 months' });
    if (has('asp', 'travel') || (A.travel && A.travel !== 'none')) {
      var tc = trav || 10000;
      add({ id: 'family_trip', title: 'A family holiday within 12 months', why: 'You want to travel together' + (A.dest ? ' (' + A.dest + ')' : '') + '.', cat: 'travel', people: partner.concat(kids).map(function (p) { return p.id }), pri: 'med', by: by(12), cost: tc, month: perMonth(tc, 0, from, by(12)), hpw: 0,
        res: ['About AED ' + tc.toLocaleString('en-US'), 'Annual leave'], ms: ['Choose the place together', 'Save the money', 'Check passports and visa needs on official sites', 'Book', 'Trip done'], acts: [['m', 'Put money aside for the family holiday']], crit: 'Trip done by ' + by(12), measure: 'Money saved and trip booked', deps: [], review: 'Every 3 months' });
    }
    var now = +A.hnow || 0, want = +A.hwant || 0;
    if (want > now) add({ id: 'family_hours', title: 'Protect ' + want + ' family hours every week', why: 'You spend about ' + now + ' hours a week with family now and want ' + want + '.', cat: 'bond', people: [], pri: 'high', by: by(3), cost: 0, month: 0, hpw: Math.max(0, want - now),
      res: [(want - now) + ' more hours a week'], ms: ['Choose the days' + (A.days && A.days.length ? ' (' + A.days.join(', ') + ')' : ''), 'First 2 weeks', 'First 3 months'], acts: [['w', 'Family time block (phone away)']], crit: want + ' hours a week, most weeks', measure: 'Weeks on target', deps: [], review: 'Every month' });
    if (A.trad) add({ id: 'tradition', title: 'Keep our tradition: ' + String(A.trad).slice(0, 60), why: 'You told us about a family tradition you want to keep.', cat: 'trad', people: [], pri: 'med', by: by(12), cost: 0, month: 0, hpw: 0,
      res: ['Time with family'], ms: ['Put the next date in the calendar', 'Done once', 'Done every time this year'], acts: [], crit: 'Kept every time this year', measure: 'Times kept', deps: [], review: 'Every year' });
    var A2 = { home: ['dream_home', 'Save for my dream home', 'You chose a dream home.', 'life', 'Use Portfolio to set the property and its price', 60], car: ['dream_car', 'Save for my dream car', 'You chose a dream car.', 'life', 'Set the car and its price', 24],
      fin: ['fin_free', 'Build an emergency fund for my family', 'You want financial security for your family.', 'money', 'Aim for 3 to 6 months of expenses', 12],
      peace: ['peace', 'One calm, phone-free evening a week', 'You want simple, peaceful living.', 'life', 'One evening a week', 3], dev: ['grow', 'Learn one new skill this year', 'You want personal development.', 'grow', '2 hours a week', 12],
      hobby: ['hobby', 'Weekly time for my hobby', 'You want time for hobbies.', 'life', '2 hours a week', 3], comm: ['give', 'Give back once a month', 'You want to contribute to your community.', 'give', 'A few hours a month', 12],
      spirit: ['spirit', 'A weekly time for my faith or reflection', 'You chose spiritual growth.', 'life', 'Once a week', 3], retire: ['retire', 'Plan my retirement lifestyle', 'You are thinking about retirement.', 'money', 'A plan in the Future section', 12],
      near: ['near_family', 'Plan to live closer to family', 'You want to live closer to family.', 'life', 'Look at options and costs', 24] };
    (A.asp || []).forEach(function (k) { var x = A2[k]; if (!x) return; var wk = /week/.test(x[4]) || /evening a week|Once a week/.test(x[4]);
      add({ id: x[0], title: x[1], why: x[2], cat: x[3], people: [], pri: 'med', by: by(x[5]), cost: 0, month: 0, hpw: wk ? (/2 hours/.test(x[4]) ? 2 : 1.5) : 0, res: [x[4]], ms: ['Decide exactly what it is', 'Set the amount or time', 'First step done', 'Halfway', 'Done'], acts: wk ? [['w', x[1]]] : [], crit: 'Done by ' + by(x[5]), measure: 'Steps done', deps: x[3] === 'money' ? ['Money section'] : [], review: 'Every 3 months' }) });
    var rank = { high: 0, med: 1, low: 2 }; out.sort(function (a, b) { return rank[a.pri] - rank[b.pri] });
    return out;
  }

  var api = { VERSION: VERSION, ld: ld, addD: addD, days: days, leap: leap, onYear: onYear, nextOcc: nextOcc, nth: nth, ord: ord, reminders: reminders, step: step, months: months, perMonth: perMonth, feas: feas, feasOne: feasOne, suggest: suggest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FENG = api;
})(this);
