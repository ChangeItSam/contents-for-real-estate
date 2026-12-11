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

  // ---------- Phase 2: gifts ----------
  // [id, category, idea, low AED, high AED, interest words, who (rels, '' = anyone), occasions ('' = any)]
  var GIFTS = [
    ['note', 'free', 'A handwritten letter about your favourite memories together', 0, 0, 'memory love', '', ''], ['cook', 'free', 'Cook their favourite meal at home', 0, 100, 'food cooking momo dinner', '', ''],
    ['day', 'free', 'A "day off" coupon: you handle everything for a day', 0, 0, 'rest relax', 'spouse partner parent', ''], ['photo', 'sentimental', 'A printed photo album of your year together', 80, 250, 'photo memory family', '', ''],
    ['video', 'free', 'A video of messages from family and friends', 0, 0, 'family friends memory', '', 'bd ann'], ['walk', 'free', 'A sunset walk at their favourite place, phones away', 0, 0, 'walk beach nature', 'spouse partner', 'ann'],
    ['flowers', 'flowers', 'A bouquet of their favourite flowers', 120, 400, 'flowers roses', 'spouse partner parent grand sibling friend', ''], ['plant', 'flowers', 'A long-lasting plant for their home', 80, 300, 'plants garden home nature', '', ''],
    ['book', 'books', 'A book by an author or on a topic they love', 40, 150, 'reading books learning', '', ''], ['kindle', 'electronics', 'An e-reader', 400, 800, 'reading books', '', ''],
    ['course', 'experience', 'A course or class in their hobby', 300, 1500, 'learning cooking art music dance language', '', ''], ['spa', 'experience', 'A spa or wellness day', 300, 1200, 'relax spa wellness', 'spouse partner parent sibling friend', ''],
    ['dinner', 'experience', 'Dinner at a restaurant they love', 300, 1200, 'food restaurant', 'spouse partner parent sibling friend', ''], ['concert', 'experience', 'Tickets to a show, concert or match', 250, 1500, 'music concert cricket football sport theatre', '', ''],
    ['staycation', 'travel', 'A one-night staycation', 600, 2500, 'travel hotel relax beach', 'spouse partner parent', 'ann bd'], ['trip', 'travel', 'A weekend trip together', 1500, 6000, 'travel adventure', 'spouse partner parent', 'ann'],
    ['desert', 'experience', 'A desert safari or outdoor adventure', 200, 800, 'adventure outdoor desert', '', ''], ['jewel', 'jewellery', 'A piece of jewellery in their style', 500, 5000, 'jewellery gold necklace', 'spouse partner parent', 'ann bd'],
    ['namejewel', 'personalised', 'A necklace or bracelet engraved with a name or date', 250, 1200, 'jewellery personal', 'spouse partner parent child', ''], ['watch', 'watches', 'A watch that fits their style', 500, 5000, 'watch style', 'spouse partner parent sibling', 'bd ann'],
    ['bag', 'fashion', 'A bag from a brand they like', 300, 3000, 'fashion bag handbag style', 'spouse partner parent sibling friend', ''], ['perfume', 'fashion', 'Their favourite perfume', 250, 900, 'perfume fragrance', 'spouse partner parent sibling friend', ''],
    ['clothes', 'fashion', 'Clothes in their favourite colour and size', 150, 800, 'fashion clothes style', '', ''], ['shoes', 'fashion', 'Shoes for their hobby or style', 200, 900, 'shoes running sport fashion', '', ''],
    ['phone', 'electronics', 'A new phone or tablet', 1500, 5000, 'tech phone gadgets', '', 'bd'], ['earbuds', 'electronics', 'Wireless earbuds', 200, 1000, 'music tech gadgets fitness', '', ''],
    ['smartwatch', 'electronics', 'A fitness or smart watch', 400, 2000, 'fitness running tech health', '', ''], ['camera', 'electronics', 'An instant camera for memories', 250, 600, 'photo memory', '', ''],
    ['handmade', 'handmade', 'Something you make yourself (a card, a painting, a scrapbook)', 0, 100, 'art craft memory', '', ''], ['custom', 'personalised', 'A custom portrait or illustration of your family', 200, 800, 'art family memory', '', ''],
    ['star', 'personalised', 'A framed map of where you met or got married', 150, 400, 'memory love', 'spouse partner', 'ann'], ['toy', 'practical', 'A learning toy or kit for their age', 80, 400, 'learning science lego art', 'child', ''],
    ['lessons', 'experience', 'Lessons in what they want to learn (music, sport, art)', 300, 1500, 'music piano guitar sport swimming football art', 'child', ''], ['bike', 'practical', 'A bicycle or scooter', 300, 1500, 'outdoor sport bike', 'child', ''],
    ['kitchen', 'practical', 'A good kitchen tool they keep wishing for', 150, 800, 'cooking food', '', ''], ['massager', 'practical', 'A massager or comfort gift', 150, 700, 'relax health comfort', 'parent grand', ''],
    ['visit', 'travel', 'A trip to visit them (or bring them to you)', 2000, 10000, 'family travel', 'parent grand sibling', ''], ['call', 'free', 'A long video call with the whole family', 0, 0, 'family', 'parent grand sibling relative', ''],
    ['charity', 'charity', 'A donation in their name to a cause they care about', 50, 1000, 'giving charity faith community', '', ''], ['tree', 'charity', 'Plant trees in their name', 50, 300, 'nature environment', '', ''],
    ['subscription', 'practical', 'A subscription they would enjoy (music, films, magazine)', 100, 500, 'music movies reading', '', ''], ['hamper', 'practical', 'A hamper of their favourite treats', 150, 600, 'food sweets chocolate', '', ''],
    ['petgift', 'practical', 'A treat or new toy', 30, 200, 'pet', 'pet', ''], ['frame', 'sentimental', 'A framed family photo for their wall', 80, 300, 'family photo memory', 'parent grand', '']
  ];
  var kw = function (t) { return String(t || '').toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 }) };
  // gift ideas for one person: best matches first; never above the budget; skips what they dislike and what was already given
  function gifts(p, occ, budget, n) {
    p = p || {}; budget = budget == null ? 500 : +budget; var likes = kw([p.hob, p.glike, p.col, p.brand, p.food, p.flw, (p.notes || []).map(function (x) { return x.t }).join(' ')].join(' ')), dis = kw(p.gdis), given = (p.gifts || []).filter(function (g) { return g.got }).map(function (g) { return g.k || '' });
    var L = GIFTS.filter(function (g) { return g[3] <= budget && (!g[6] || g[6].split(' ').indexOf(p.rel || 'other') >= 0) && (!g[7] || !occ || g[7].split(' ').indexOf(occ) >= 0) && given.indexOf(g[0]) < 0 && !kw(g[1] + ' ' + g[2] + ' ' + g[5]).some(function (w) { return dis.indexOf(w) >= 0 }) && (p.rel === 'pet' ? g[6] === 'pet' : true) })
      .map(function (g) { var hit = kw(g[5]).filter(function (w) { return likes.some(function (l) { return l.indexOf(w) === 0 || w.indexOf(l) === 0 }) }), sc = hit.length * 3 + (g[6] ? 1 : 0) + (budget > 0 && g[4] <= budget ? 1 : 0) + (g[3] === 0 && budget < 150 ? 1 : 0);
        return { k: g[0], cat: g[1], t: g[2], lo: g[3], hi: Math.min(g[4], Math.max(g[3], budget)), score: sc, why: hit.length ? 'Matches what they like (' + hit.slice(0, 3).join(', ') + ')' : g[3] === 0 ? 'Costs nothing and means a lot' : 'A good fit for ' + (p.name || 'them') } })
      .sort(function (a, b) { return b.score - a.score || a.lo - b.lo });
    return L.slice(0, n || 6);
  }
  function giftMsg(p, kind, n) { var nm = (p && p.name) || ''; return kind === 'ann' ? 'Happy ' + (n ? ord(n) + ' ' : '') + 'anniversary, ' + nm + '. Every year with you is my favourite chapter. 💛' : kind === 'bd' ? 'Happy birthday, ' + nm + '! Thank you for everything you bring to our family. Here\'s to your best year yet 🎉' : 'Thinking of you, ' + nm + '. You mean so much to me 💛' }

  // ---------- time together ----------
  var ACT = { date: ['Date night', 'spouse partner', [['Dinner at a new restaurant', 2], ['Cook together at home', 0], ['Sunset walk on the beach', 0], ['Movie night at home with your favourite snacks', 0], ['A show or concert', 3], ['Coffee and a long talk, phones away', 1]]],
    dinner: ['Family dinner', '', [['Everyone cooks one dish', 0], ['Theme night (Nepali, Italian, Indian…)', 1], ['Dinner out at a family favourite', 2], ['Picnic dinner in the park', 1]]],
    weekend: ['Weekend outing', '', [['Beach morning and breakfast', 1], ['Park and bike ride', 0], ['Museum or exhibition', 1], ['Desert or nature trip', 2], ['Visit friends or relatives', 0]]],
    kid: ['Parent-child time', 'child', [['Read or build something together', 0], ['Their choice of activity for an hour', 0], ['Teach them a skill you know', 0], ['Sports together', 0], ['A small "just us" outing', 1]]],
    callp: ['Call my parents', 'parent grand', [['Weekly call with news and photos', 0], ['Video call with the whole family', 0], ['Ask them a story from their childhood', 0]]],
    visit: ['Visit relatives', 'relative sibling parent grand', [['Lunch at their place', 0], ['Bring a small gift and spend the afternoon', 1]]],
    hobby: ['Shared hobby', '', [['Walk, run or gym together', 0], ['Learn something together', 1], ['Play a game night', 0]]],
    me: ['Time for me', '', [['A quiet hour with no screens', 0], ['Your own hobby', 0], ['Exercise or a long walk', 0]]] };
  var FREQ = { w: 7, '2w': 14, m: 30, q: 91 };
  function actDue(a, from) { var last = (a.log || []).slice(-1)[0], gap = FREQ[a.freq] || 7; return last ? addD(last, gap) : from }

  // ---------- trips ----------
  function tripChecklist(t) {
    var abroad = t.abroad !== 'no';
    return (abroad ? ['Check every passport is valid for 6+ months after the return date', 'Check visa rules on the destination\'s official government website', 'Buy travel insurance'] : []).concat(['Agree dates with everyone', 'Book flights or transport', 'Book where you will stay', 'Plan 2-3 things everyone will enjoy', 'Note any accessibility or food needs', 'Pack (see packing list)', 'Tell your bank you are travelling']);
  }
  var PACK = ['Passports and ID', 'Tickets and booking confirmations', 'Phone, charger and adapter', 'Medicines you take', 'Clothes for the weather', 'Comfortable shoes', 'Toiletries', 'Some local cash', 'Snacks and water for the journey'];

  // ---------- life balance (a personal reflection tool, not a psychological test) ----------
  var AREAS = [['family', '👪 Family'], ['rel', '❤️ Relationships'], ['health', '💪 Health'], ['wealth', '💰 Wealth'], ['career', '💼 Career'], ['grow', '📚 Personal growth'], ['fun', '🎉 Fun'], ['comm', '🤲 Community'], ['me', '🧘 Time for me'], ['life', '😊 Life overall']];
  function balance(sc, wt) {   // weighted average 1-10 and the 2 areas where a small step helps most (low score x high importance)
    var tot = 0, w = 0, gaps = []; AREAS.forEach(function (a) { var s = +((sc || {})[a[0]]) || 0, i = +((wt || {})[a[0]]) || 2; if (!s) return; tot += s * i; w += i; gaps.push([a, (10 - s) * i]) });
    gaps.sort(function (x, y) { return y[1] - x[1] }); return { avg: w ? Math.round(tot / w * 10) / 10 : 0, focus: gaps.slice(0, 2).filter(function (g) { return g[1] > 0 }).map(function (g) { return g[0] }) };
  }

  // ---------- Money link (only with the member's permission) ----------
  function freeCash(money) { if (!money) return null; var s = function (L) { return (L || []).reduce(function (t, x) { return t + (+x.v || 0) }, 0) }, inc = s(money.inc), exp = s(money.exp); if (!inc) return null; return { inc: inc, exp: exp, free: inc - exp } }

  var api = { VERSION: VERSION, ld: ld, addD: addD, days: days, leap: leap, onYear: onYear, nextOcc: nextOcc, nth: nth, ord: ord, reminders: reminders, step: step, months: months, perMonth: perMonth, feas: feas, feasOne: feasOne, suggest: suggest, GIFTS: GIFTS, gifts: gifts, giftMsg: giftMsg, ACT: ACT, FREQ: FREQ, actDue: actDue, tripChecklist: tripChecklist, PACK: PACK, AREAS: AREAS, balance: balance, freeCash: freeCash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FENG = api;
})(this);
