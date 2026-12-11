/* HEALTH — Health & Fitness (Sam, 11 Dec 2026)
   1. "Where am I now": a check-up questionnaire like Let's get real (body, goal, activity, food, sleep and habits, health),
      saved after every answer so a member who leaves comes back to the same question.
   2. The plan worked out from it: health score and level, calories and macros, water, a step target that grows each week,
      a weekly workout plan for their place, time and level, and a food plan for their diet.
   3. Every day: steps, water, sleep, workout and meals ticked; weight log with a chart; streaks.
   4. Reminders (water, walks, workout, wind-down, weigh-in) as in-app/phone notifications and calendar entries; health goals
      go into Goals. General wellness guidance only, not medical advice. Data: D.health. */
(function () {
  var IMG = '/planner/img/goals/';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var addD = function (s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ld(d) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var nice = function (s) { var d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function H(D) { var h = D.health = D.health || {}; h.a = h.a || {}; h.log = h.log || {}; h.wl = h.wl || []; h.rem = h.rem || { on: 1 }; return h }

  // ---------- the check-up: [key, section, question, type, options, extra] ----------
  // types: one (single choice), multi, num, time, text
  var Q = [
    ['sex', '🧍 My body today', 'Which body plan should we use?', 'one', [['m', '👨 Male'], ['f', '👩 Female']]],
    ['age', '🧍 My body today', 'How old are you?', 'num', null, { min: 14, max: 95, ph: 'e.g. 35', unit: 'years' }],
    ['ht', '🧍 My body today', 'How tall are you?', 'num', null, { min: 120, max: 230, ph: 'e.g. 172', unit: 'cm' }],
    ['wt', '🧍 My body today', 'What do you weigh now?', 'num', null, { min: 30, max: 300, ph: 'e.g. 82', unit: 'kg', step: 0.1 }],
    ['waist', '🧍 My body today', 'Your waist, at the belly button (optional)', 'num', null, { min: 40, max: 200, ph: 'e.g. 92', unit: 'cm', opt: 1 }],
    ['goal', '🎯 My goal', 'What do you want most?', 'one', [['lose', '🔥 Lose fat'], ['muscle', '💪 Build muscle'], ['fit', '🏃 Get fit and active'], ['athlete', '🏅 Perform like an athlete'], ['well', '🌿 Feel better, keep my weight']]],
    ['twt', '🎯 My goal', 'Your target weight', 'num', null, { min: 30, max: 300, ph: 'e.g. 75', unit: 'kg', step: 0.1, when: function (a) { return a.goal === 'lose' || a.goal === 'muscle' } }],
    ['job', '🚶 How I move today', 'What is your day like?', 'one', [['desk', '💻 Mostly sitting (office, driving)'], ['feet', '🚶 On my feet a lot (sales, retail, site visits)'], ['phys', '🏗️ Physical work']]],
    ['steps', '🚶 How I move today', 'How many steps do you walk on a normal day?', 'one', [[2000, 'Under 3,000'], [4500, '3,000 – 6,000'], [7500, '6,000 – 9,000'], [10500, '9,000 – 12,000'], [13000, 'Over 12,000'], [4000, 'I don\'t know']]],
    ['wpw', '🚶 How I move today', 'How many times a week do you work out now?', 'one', [[0, 'Not at the moment'], [1, '1 – 2 times'], [3, '3 – 4 times'], [5, '5 or more']]],
    ['likes', '🚶 How I move today', 'What do you enjoy, or would try? Tick all', 'multi', [['walk', '🚶 Walking'], ['run', '🏃 Running'], ['gym', '🏋️ Gym weights'], ['home', '🏠 Home workouts'], ['yoga', '🧘 Yoga / stretching'], ['swim', '🏊 Swimming'], ['cycle', '🚴 Cycling'], ['sport', '⚽ Sports (football, padel, cricket…)']]],
    ['place', '🚶 How I move today', 'Where can you train?', 'one', [['gym', '🏋️ A gym'], ['home', '🏠 At home, little or no equipment'], ['out', '🌳 Outdoors / building gym']]],
    ['mins', '🚶 How I move today', 'How much time can you give it on a workout day?', 'one', [[20, '15 – 20 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, 'An hour or more']]],
    ['wtime', '🚶 How I move today', 'Best time to work out', 'one', [['06:30', '🌅 Early morning'], ['12:30', '☀️ Lunch break'], ['18:30', '🌇 After work'], ['20:30', '🌙 Late evening']]],
    ['wake', '😴 Sleep and recovery', 'What time do you usually wake up?', 'time', null, { def: '07:00' }],
    ['sleep', '😴 Sleep and recovery', 'How many hours do you sleep a night?', 'one', [[4.5, 'Under 5'], [5.5, '5 – 6'], [6.5, '6 – 7'], [7.5, '7 – 8'], [8.5, 'More than 8']]],
    ['stress', '😴 Sleep and recovery', 'How stressed are you most days?', 'one', [['low', '😌 Low'], ['mid', '😐 Some'], ['high', '😣 A lot']]],
    ['diet', '🥗 What I eat', 'How do you eat?', 'one', [['all', '🍗 Everything (halal)'], ['fish', '🐟 Fish, no meat'], ['egg', '🥚 Vegetarian with eggs'], ['veg', '🥦 Vegetarian (dairy, no eggs)'], ['vegan', '🌱 Vegan'], ['jain', '🙏 Jain (no onion, garlic or root veg)']]],
    ['meals', '🥗 What I eat', 'How many meals a day suit you?', 'one', [[2, '2 meals'], [3, '3 meals'], [4, '3 meals + a snack'], [5, '3 meals + 2 snacks']]],
    ['cook', '🥗 What I eat', 'Who makes your food?', 'one', [['me', '👨‍🍳 I cook'], ['mix', '🔀 Mix of home and outside'], ['out', '🛵 Mostly delivery / restaurants']]],
    ['sugar', '🥗 What I eat', 'Sugary drinks a day (soda, juice, sweet tea or coffee)', 'one', [[0, 'None'], [1, 'One'], [2, 'Two or more']]],
    ['water', '🥗 What I eat', 'Glasses of water a day', 'one', [[3, 'Under 4'], [5, '4 – 6'], [8, '7 – 9'], [10, '10 or more']]],
    ['fv', '🥗 What I eat', 'Portions of fruit and vegetables a day', 'one', [[1, '0 – 1'], [3, '2 – 3'], [5, '4 – 5'], [6, 'More than 5']]],
    ['avoid', '🥗 What I eat', 'Foods you don\'t eat or are allergic to (optional)', 'text', null, { ph: 'e.g. peanuts, mushrooms, lactose', opt: 1 }],
    ['smoke', '🚭 Habits', 'Do you smoke or vape?', 'one', [['no', 'No'], ['some', 'Sometimes'], ['daily', 'Every day']]],
    ['alc', '🚭 Habits', 'Alcohol', 'one', [['no', 'None'], ['wk', 'Some weekends'], ['often', 'Several times a week']]],
    ['cond', '🩺 My health', 'Anything your doctor should know about? Tick all', 'multi', [['none', '✅ Nothing'], ['bp', 'High blood pressure'], ['sugar', 'Diabetes or high sugar'], ['heart', 'Heart condition'], ['joint', 'Joint, knee or back pain'], ['asthma', 'Asthma'], ['preg', 'Pregnant or just had a baby'], ['other', 'Something else']]],
    ['inj', '🩺 My health', 'Any injury we should work around? (optional)', 'text', null, { ph: 'e.g. left knee, lower back', opt: 1 }]
  ];
  function qs(a) { return Q.filter(function (q) { return !q[5] || !q[5].when || q[5].when(a) }) }
  function done(D) { return !!(D.health && D.health.done) }

  // ---------- the numbers ----------
  function calc(a) {
    var w = +a.wt || 75, h = +a.ht || 170, age = +a.age || 35, m = a.sex !== 'f';
    var bmi = w / Math.pow(h / 100, 2);
    var bmr = 10 * w + 6.25 * h - 5 * age + (m ? 5 : -161);
    var af = a.job === 'phys' ? 1.55 : a.job === 'feet' ? 1.375 : 1.2; af += (+a.wpw >= 5 ? 0.2 : +a.wpw >= 3 ? 0.12 : +a.wpw >= 1 ? 0.05 : 0); af = Math.min(1.9, af);
    var tdee = bmr * af, floor = m ? 1500 : 1200, kcal = tdee;
    if (a.goal === 'lose') kcal = Math.max(floor, Math.min(tdee - 400, tdee * 0.8)); else if (a.goal === 'muscle') kcal = tdee + 250; else if (a.goal === 'athlete') kcal = tdee * 1.05;
    kcal = Math.round(kcal / 10) * 10;
    var refW = a.goal === 'lose' && +a.twt ? Math.max(+a.twt, w * 0.85) : w;   // protein from a sensible weight, not the heaviest
    var pg = a.goal === 'muscle' || a.goal === 'athlete' ? 1.9 : a.goal === 'lose' ? 1.7 : 1.4;
    var prot = Math.round(refW * pg), fat = Math.round(kcal * 0.28 / 9), carb = Math.max(80, Math.round((kcal - prot * 4 - fat * 9) / 4));
    var water = Math.round(w * 0.03 * 4) / 4 + 0.25, glasses = Math.round(water * 4);   // 250 ml glasses
    var cur = +a.steps || 4000, stepGoal = a.goal === 'athlete' ? 12000 : a.goal === 'lose' ? 10000 : 9000;
    if (a.cond && a.cond.indexOf('preg') >= 0) stepGoal = Math.min(stepGoal, 7000);
    var stepStart = Math.min(stepGoal, Math.round((cur + 1000) / 500) * 500);
    var wo = a.goal === 'athlete' ? 5 : a.goal === 'well' ? 3 : +a.wpw >= 3 ? 4 : 3;
    // weight timeline: about 0.5 kg a week down (never faster than 0.75% of body weight), 0.25 kg a week up
    var tw = +a.twt || w, wk = 0, rate = 0;
    if (a.goal === 'lose' && tw < w) { rate = Math.min(0.5, w * 0.0075); wk = Math.ceil((w - tw) / rate) }
    if (a.goal === 'muscle' && tw > w) { rate = 0.25; wk = Math.ceil((tw - w) / rate) }
    var sleepH = age >= 65 ? 7.5 : 8, wake = a.wake || '07:00', wm = +wake.split(':')[0] * 60 + +wake.split(':')[1], bm = (wm - sleepH * 60 + 1440) % 1440;
    var bed = pad(Math.floor(bm / 60)) + ':' + pad(bm % 60);
    // health score out of 100, from the habits that matter most
    var sc = 0;
    sc += Math.min(20, cur / 10000 * 20);
    sc += [0, 9, 15, 15, 15, 15][Math.min(5, +a.wpw || 0)];
    sc += { 4.5: 2, 5.5: 6, 6.5: 10, 7.5: 15, 8.5: 13 }[a.sleep] || 8;
    sc += Math.min(10, (+a.water || 5) / 8 * 10);
    sc += Math.min(10, (+a.fv || 1) / 5 * 10);
    sc += [8, 4, 0][+a.sugar || 0] || 0;
    sc += { no: 8, some: 3, daily: 0 }[a.smoke] != null ? { no: 8, some: 3, daily: 0 }[a.smoke] : 4;
    sc += { no: 4, wk: 2, often: 0 }[a.alc] != null ? { no: 4, wk: 2, often: 0 }[a.alc] : 2;
    sc += bmi >= 18.5 && bmi < 25 ? 10 : bmi >= 25 && bmi < 30 ? 6 : bmi < 18.5 ? 5 : 2;
    sc = Math.max(0, Math.min(100, Math.round(sc)));
    var lv = sc >= 85 ? 4 : sc >= 70 ? 3 : sc >= 55 ? 2 : sc >= 40 ? 1 : 0;
    var whr = +a.waist && h ? +a.waist / h : null;
    return { bmi: bmi, bmr: Math.round(bmr), tdee: Math.round(tdee), kcal: kcal, prot: prot, fat: fat, carb: carb, water: water, glasses: glasses, stepGoal: stepGoal, stepStart: stepStart, wo: wo, wk: wk, rate: rate, tw: tw, sleepH: sleepH, bed: bed, sc: sc, lv: lv, whr: whr, care: careFlags(a) };
  }
  var LV = [['🌱', 'Starting out'], ['🚶', 'Moving'], ['🏃', 'Active'], ['💪', 'Fit'], ['🏅', 'Athlete']];
  function careFlags(a) { var c = (a.cond || []).filter(function (x) { return x !== 'none' }); return c }
  function bmiTxt(b) { return b < 18.5 ? ['Under the healthy range', '#ff9f43'] : b < 25 ? ['Healthy range', '#3ce6d2'] : b < 30 ? ['Above the healthy range', '#ffd23f'] : ['Well above the healthy range', '#ff9f43'] }
  // today's step target: starts at what they do + 1,000, and grows 1,000 a week to the goal
  function stepsToday(h, R) { var st = h.at || ld(), w = Math.max(0, Math.floor((new Date(ld() + 'T12:00:00') - new Date(st + 'T12:00:00')) / 6048e5)); return Math.min(R.stepGoal, R.stepStart + w * 1000) }

  // ---------- the workout plan ----------
  var EX = {
    gym: { A: [['Goblet squat or leg press', '3 × 10'], ['Dumbbell bench press', '3 × 10'], ['Lat pulldown', '3 × 10'], ['Romanian deadlift', '3 × 10'], ['Plank', '3 × 30 s']],
      B: [['Walking lunges', '3 × 10 each leg'], ['Seated cable row', '3 × 12'], ['Shoulder press', '3 × 10'], ['Hip thrust', '3 × 12'], ['Dead bug', '3 × 10']] },
    home: { A: [['Squats (to a chair if needed)', '3 × 12'], ['Push-ups (knees or wall is fine)', '3 × 8–12'], ['Backpack rows', '3 × 12'], ['Glute bridge', '3 × 15'], ['Plank', '3 × 30 s']],
      B: [['Reverse lunges', '3 × 10 each leg'], ['Chair dips', '3 × 10'], ['Superman hold', '3 × 20 s'], ['Step-ups on a stair', '3 × 10 each leg'], ['Side plank', '2 × 20 s each side']] },
    out: { A: [['Bodyweight squats', '3 × 15'], ['Incline push-ups on a bench', '3 × 12'], ['Park-bar or band rows', '3 × 10'], ['Walking lunges', '3 × 10 each leg'], ['Plank', '3 × 30 s']],
      B: [['Step-ups on a bench', '3 × 12 each leg'], ['Bench dips', '3 × 10'], ['Hill or stair walks', '6 × 30 s'], ['Glute bridge', '3 × 15'], ['Mountain climbers (slow)', '3 × 20']] }
  };
  function cardio(a, low, mins) {
    var L = a.likes || [], m = Math.max(20, mins);
    if (low) return L.indexOf('swim') >= 0 ? ['🏊 Easy swim', m + ' min, steady'] : L.indexOf('cycle') >= 0 ? ['🚴 Cycling', m + ' min, easy to steady'] : ['🚶 Brisk walk', m + ' min on flat ground'];
    if (L.indexOf('run') >= 0) return ['🏃 Run / walk intervals', m + ' min: 2 min easy run, 1 min walk'];
    if (L.indexOf('cycle') >= 0) return ['🚴 Cycling', m + ' min with 5 × 1 min faster'];
    if (L.indexOf('swim') >= 0) return ['🏊 Swim', m + ' min, rest as needed'];
    if (L.indexOf('sport') >= 0) return ['⚽ Your sport', m + ' min game or practice'];
    return ['🚶 Brisk walk / incline walk', m + ' min, slightly out of breath'];
  }
  function plan(a, R) {
    var low = R.care.length > 0 || (a.inj && a.inj.trim()), place = a.place || 'home', mins = +a.mins || 30, preg = (a.cond || []).indexOf('preg') >= 0;
    var S = { strA: ['💪 Strength A', EX[place].A], strB: ['💪 Strength B', EX[place].B], car: [cardio(a, low, mins)[0], [[cardio(a, low, mins)[1], '']]],
      mob: ['🧘 Mobility & stretch', [['Neck, shoulders, hips and hamstrings', '10–15 min'], ['Deep breathing', '2 min']]],
      walk: ['🚶 Active rest', [['A relaxed walk', '20–30 min'], ['Stretch', '5 min']]] };
    if (preg) S = { car: ['🚶 Gentle walk', [['Walk at a talking pace', mins + ' min']]], mob: ['🧘 Gentle stretch', [['As your doctor or midwife allows', '10 min']]], walk: S.walk, strA: ['🚶 Gentle walk', [['Walk at a talking pace', mins + ' min']]], strB: ['🧘 Gentle stretch', [['As your doctor or midwife allows', '10 min']]] };
    var n = R.wo, W = {
      3: ['strA', 'rest', 'car', 'rest', 'strB', 'walk', 'rest'],
      4: ['strA', 'car', 'rest', 'strB', 'rest', 'car', 'walk'],
      5: ['strA', 'car', 'strB', 'mob', 'strA', 'car', 'rest'] }[n] || ['strA', 'rest', 'car', 'rest', 'strB', 'walk', 'rest'];
    if (a.goal === 'well') W = ['car', 'rest', 'strA', 'mob', 'rest', 'car', 'walk'];
    return W.map(function (k, i) { var day = (i + 1) % 7; return k === 'rest' ? { day: day, k: 'rest', t: '😌 Rest day', ex: [['Just your steps', '']] } : { day: day, k: k, t: S[k][0], ex: S[k][1] } });   // Monday first
  }
  function todayPlan(a, R) { var dw = new Date().getDay(); return plan(a, R).filter(function (p) { return p.day === dw })[0] }

  // ---------- the food plan ----------
  // [name, kcal, protein g, tags] tags: a = everything, f = fish, e = egg, v = vegetarian dairy, g = vegan, j = jain-friendly
  var FOOD = {
    b: [['Oats with milk or laban, banana and a few nuts', 420, 16, 'afevj'], ['2–3 eggs, wholegrain toast, cucumber and tomato', 400, 22, 'afe'], ['Greek yoghurt, berries, honey and granola', 380, 22, 'afevj'],
      ['Ful medames with wholegrain khubz and salad', 430, 18, 'afevg'], ['Poha or upma with peanuts and a glass of buttermilk', 400, 13, 'afev'], ['Paneer bhurji with 2 rotis', 450, 24, 'afevj'],
      ['Tofu scramble on toast with spinach', 400, 24, 'afevg'], ['Smoothie: milk, oats, banana, peanut butter', 450, 20, 'afevj'], ['Moong dal chilla with mint chutney', 380, 20, 'afevgj']],
    l: [['Grilled chicken, rice, salad and hummus', 620, 45, 'a'], ['Chicken shawarma plate (less sauce) with salad', 650, 40, 'a'], ['Grilled fish, rice, sautéed vegetables', 580, 40, 'af'],
      ['Dal, rice, sabzi and curd', 600, 22, 'afev'], ['Rajma or chole with rice and salad', 620, 24, 'afevg'], ['Paneer tikka wrap with salad', 600, 30, 'afev'],
      ['Lentil soup, falafel (baked) and fattoush', 580, 24, 'afevg'], ['Egg curry with 2 rotis and salad', 560, 28, 'afe'], ['Quinoa bowl with chickpeas, greens and tahini', 600, 24, 'afevgj']],
    d: [['Grilled salmon, sweet potato and greens', 580, 38, 'af'], ['Chicken or beef kofta, grilled vegetables, small rice', 600, 42, 'a'], ['Chicken stir-fry with vegetables and noodles', 580, 40, 'a'],
      ['Mixed dal, 2 rotis, cucumber raita', 540, 24, 'afevj'], ['Tofu and vegetable stir-fry with rice', 540, 26, 'afevg'], ['Omelette with vegetables and a side salad', 450, 28, 'afe'],
      ['Grilled hammour, quinoa and salad', 520, 40, 'af'], ['Palak paneer with 2 rotis', 560, 26, 'afevj'], ['Chickpea and spinach curry with rice', 560, 22, 'afevg']],
    s: [['Apple and a handful of almonds', 200, 6, 'afevgj'], ['Laban or Greek yoghurt', 150, 12, 'afevj'], ['Roasted chana', 180, 10, 'afevg'], ['2 boiled eggs', 150, 12, 'afe'],
      ['Hummus with carrot and cucumber', 200, 7, 'afevg'], ['Dates (3) with a glass of milk', 260, 10, 'afevj'], ['Protein shake with water', 140, 25, 'afevj'], ['Makhana (fox nuts)', 150, 5, 'afevgj']]
  };
  var DT = { all: 'a', fish: 'f', egg: 'e', veg: 'v', vegan: 'g', jain: 'j' };
  function pick(list, a, seed) {
    var tg = DT[a.diet] || 'a', av = String(a.avoid || '').toLowerCase().split(/[,;/]+/).map(function (x) { return x.trim() }).filter(function (x) { return x.length > 2 });
    var ok = list.filter(function (x) { if (x[3].indexOf(tg) < 0) return false; var n = x[0].toLowerCase(); return !av.some(function (w) { return n.indexOf(w) >= 0 || (w === 'lactose' || w === 'dairy' ? /milk|laban|yoghurt|curd|paneer|raita|buttermilk/.test(n) : w === 'gluten' ? /toast|khubz|roti|noodle|wrap|oats/.test(n) : w === 'nuts' || w === 'peanuts' ? /nut|almond|peanut/.test(n) : false) }) });
    if (!ok.length) ok = list.filter(function (x) { return x[3].indexOf(tg) >= 0 }); if (!ok.length) ok = list;
    return ok[seed % ok.length];
  }
  function food(a, R, dayOffset) {
    var n = +a.meals || 3, seed = Math.floor(new Date(ld() + 'T12:00:00').getTime() / 864e5) + (dayOffset || 0);
    var slots = n === 2 ? [['🍳 Brunch', 'b', 0.45], ['🍽️ Dinner', 'd', 0.55]] : n === 3 ? [['🍳 Breakfast', 'b', 0.28], ['🥗 Lunch', 'l', 0.4], ['🍽️ Dinner', 'd', 0.32]]
      : n === 4 ? [['🍳 Breakfast', 'b', 0.25], ['🥗 Lunch', 'l', 0.35], ['🍎 Snack', 's', 0.1], ['🍽️ Dinner', 'd', 0.3]] : [['🍳 Breakfast', 'b', 0.23], ['🍎 Snack', 's', 0.08], ['🥗 Lunch', 'l', 0.32], ['🍎 Snack', 's', 0.09], ['🍽️ Dinner', 'd', 0.28]];
    return slots.map(function (s, i) { var m = pick(FOOD[s[1]], a, seed * 3 + i * 7), want = R.kcal * s[2], x = Math.max(0.6, Math.min(1.8, want / m[1])), por = x < 0.85 ? 'smaller portion' : x > 1.25 ? (x > 1.55 ? 'double portion' : 'bigger portion') : 'normal portion';
      return { slot: s[0], name: m[0], kcal: Math.round(m[1] * x / 10) * 10, prot: Math.round(m[2] * x), por: por } });
  }
  var TIPS = { sugar: 'Swap sugary drinks for water, laban or sparkling water with lemon: one can a day is about 7 kg of sugar a year.', water: 'Keep a 1-litre bottle on your desk and finish it by lunch.',
    fv: 'Add one fruit at breakfast and a salad or vegetables at lunch and dinner.', out: 'Eating out? Pick grilled, not fried; sauce on the side; half the rice or bread.', late: 'Finish dinner 2–3 hours before bed for better sleep.' };

  // ---------- CSS ----------
  function css() { if (document.getElementById('hlcss')) return; var s = document.createElement('style'); s.id = 'hlcss';
    s.textContent = '.hlq{position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.92);display:flex;align-items:center;justify-content:center;padding:14px}.hlq>.card{max-width:540px;width:100%;margin:0;max-height:calc(100dvh - 28px);overflow:auto}' +
      '.hlq .hlimg{width:100%;aspect-ratio:16/7;object-fit:cover;border-radius:14px;display:block;margin-bottom:10px}.hlo{display:block;width:100%;text-align:left;margin:6px 0;padding:12px 14px;border-radius:14px;border:1px solid rgba(243,220,151,.28);background:rgba(255,255,255,.04);color:inherit;font:700 15px Montserrat,system-ui;cursor:pointer}.hlo.on{border-color:#ffd23f;background:rgba(255,210,63,.16)}' +
      '.hlbar{height:6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin:6px 0 10px}.hlbar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#3ce6d2)}.hlsec{font:800 12px Montserrat;letter-spacing:.08em;color:#F3DC97;text-transform:uppercase}' +
      '.hlg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.hlg .stat{margin:0;text-align:left}.hlg .stat b{display:block;font:800 22px Montserrat;color:#ffd23f}.hlg .stat small{color:#AFC0D8;font-weight:700}' +
      '.hlrow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}.hlrow:last-child{border-bottom:0}.hlrow .tx{flex:1;min-width:0}.hlrow small{display:block;color:#AFC0D8}' +
      '.hlck{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid rgba(243,220,151,.5);background:transparent;color:#0b1f3a;font-weight:900;cursor:pointer}.hlck.on{background:#3ce6d2;border-color:#3ce6d2}' +
      '.hlwk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:8px 0}.hlwk div{border-radius:10px;padding:6px 3px;text-align:center;background:rgba(255,255,255,.05);font:700 11px Montserrat;border:1px solid transparent}.hlwk div.td{border-color:#ffd23f}.hlwk div span{display:block;font-size:18px}' +
      '.hlhero{position:relative;border-radius:16px;overflow:hidden;margin:-4px 0 10px}.hlhero img{width:100%;aspect-ratio:16/6;object-fit:cover;display:block}.hlhero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(3,8,20,.85))}.hlhero .hlcap{position:absolute;z-index:1;left:14px;bottom:10px;right:14px;text-shadow:0 2px 8px #000;color:#fff;text-align:left}.hlhero .hlt{display:block;font:800 21px/1.2 Montserrat,system-ui}.hlhero .hls{display:block;font:700 13px/1.35 Montserrat,system-ui;color:#F3DC97;margin-top:2px}html.lt .hlhero .hlcap{color:#fff}' +
      '.hlwat{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.hlwat button{width:30px;height:36px;border-radius:7px 7px 10px 10px;border:2px solid #4C8DFF;background:transparent;cursor:pointer;padding:0}.hlwat button.on{background:linear-gradient(0deg,#4C8DFF,#7fb0ff)}' +
      '@media (min-width:700px){.hlg{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
      'html.lt .hlo{background:#fff;border-color:#d7dde6}html.lt .hlq{background:rgba(20,30,50,.55)}';
    document.head.appendChild(s) }

  // ---------- the questionnaire ----------
  function test(D, k, from) {
    css(); var h = H(D), A = h.a, L = qs(A), i = from != null ? from : Math.min(h.qi || 0, L.length - 1);
    document.querySelectorAll('.hlq').forEach(function (x) { x.remove() });
    var o = document.createElement('div'); o.className = 'hlq ob-wel'; document.body.appendChild(o);
    var escK = function (e) { if (e.key === 'Escape') close() }; document.addEventListener('keydown', escK);
    function close() { o.remove(); document.removeEventListener('keydown', escK); k.go('health') }
    var pics = { '🧍 My body today': 'health_0', '🎯 My goal': 'cat_health', '🚶 How I move today': 'health_2', '😴 Sleep and recovery': 'health_4', '🥗 What I eat': 'health_5', '🚭 Habits': 'health_3', '🩺 My health': 'health_1' };
    function draw() {
      L = qs(A); if (i >= L.length) { finish(); return }
      var q = L[i], v = A[q[0]], x = q[5] || {};
      var hh = '<img class="hlimg" alt="" src="' + IMG + (pics[q[1]] || 'cat_health') + '.jpg"><div class="hlsec">' + q[1] + ' · ' + (i + 1) + ' of ' + L.length + '</div><div class="hlbar"><i style="width:' + Math.round(i / L.length * 100) + '%"></i></div><div class="h2" style="margin:4px 0 8px">' + esc(q[2]) + '</div>';
      if (q[3] === 'one' || q[3] === 'multi') hh += q[4].map(function (op) { var on = q[3] === 'multi' ? (v || []).indexOf(op[0]) >= 0 : v === op[0]; return '<button type="button" class="hlo' + (on ? ' on' : '') + '" data-hv="' + esc(op[0]) + '">' + esc(op[1]) + '</button>' }).join('');
      else if (q[3] === 'num') hh += '<div class="row" style="gap:8px;align-items:center"><input class="in" id="hlin" type="number" inputmode="decimal" step="' + (x.step || 1) + '" min="' + x.min + '" max="' + x.max + '" placeholder="' + esc(x.ph || '') + '" value="' + (v != null ? esc(v) : '') + '" style="flex:1;margin:0"><b>' + esc(x.unit || '') + '</b></div>';
      else if (q[3] === 'time') hh += '<input class="in" id="hlin" type="time" value="' + esc(v || x.def || '07:00') + '">';
      else hh += '<input class="in" id="hlin" type="text" maxlength="120" placeholder="' + esc(x.ph || '') + '" value="' + esc(v || '') + '">';
      hh += '<div class="sub" id="hlmsg" style="color:#ff9f43;min-height:18px"></div><div class="row" style="gap:8px;margin-top:6px">' + (i > 0 ? '<button class="btn ghost" id="hlbk" style="flex:none">‹ Back</button>' : '') + '<button class="btn" id="hlnx" style="flex:1">' + (i === L.length - 1 ? 'See my plan ›' : 'Next ›') + '</button></div>' +
        '<div class="row" style="justify-content:space-between;margin-top:8px"><small class="sub">💾 Saved as you go</small><a href="#" id="hlx" style="color:#9FB2CF;font:700 12px Montserrat">Later (Esc)</a></div>' +
        '<p class="sub" style="font-size:11px;margin-top:8px">General wellness guidance, not medical advice. If you have a health condition, check with your doctor before starting.</p>';
      o.innerHTML = '<div class="card">' + hh + '</div>';
      var msg = o.querySelector('#hlmsg'), inp = o.querySelector('#hlin');
      var save1 = function () { h.qi = i; k.save() };
      [].forEach.call(o.querySelectorAll('[data-hv]'), function (b) { b.onclick = function () {
        var raw = b.getAttribute('data-hv'), op = q[4].filter(function (p) { return String(p[0]) === raw })[0], val = op ? op[0] : raw;
        if (q[3] === 'multi') { var arr = (A[q[0]] || []).slice(), j = arr.indexOf(val); if (val === 'none') arr = j >= 0 ? [] : ['none']; else { arr = arr.filter(function (z) { return z !== 'none' }); if (j >= 0) arr.splice(arr.indexOf(val), 1); else arr.push(val) } A[q[0]] = arr; save1(); draw() }
        else { A[q[0]] = val; i++; h.qi = i; k.save(); draw() } } });
      if (inp) { inp.focus(); inp.onkeydown = function (e) { if (e.key === 'Enter') o.querySelector('#hlnx').click() } }
      o.querySelector('#hlnx').onclick = function () {
        if (inp) { var t = inp.value.trim(); if (q[3] === 'num') { if (!t && x.opt) { delete A[q[0]] } else { var n = +t; if (!t || isNaN(n) || n < x.min || n > x.max) { msg.textContent = 'Please enter a number between ' + x.min + ' and ' + x.max + ' ' + (x.unit || '') + '.'; return } A[q[0]] = n } } else A[q[0]] = t }
        else if (q[3] === 'one' && A[q[0]] == null) { msg.textContent = 'Pick one to continue.'; return }
        else if (q[3] === 'multi' && !(A[q[0]] || []).length) { msg.textContent = 'Tick at least one.'; return }
        i++; h.qi = i; k.save(); draw() };
      var bk = o.querySelector('#hlbk'); if (bk) bk.onclick = function () { i--; h.qi = i; draw() };
      o.querySelector('#hlx').onclick = function (e) { e.preventDefault(); save1(); close() };
    }
    function finish() {
      var first = !h.done; h.done = 1; h.qi = 0; h.at = h.at || ld(); h.upd = ld();
      var R = calc(A); h.score = h.score || []; h.score.push([ld(), R.sc]); h.score = h.score.slice(-24);
      if (!h.wl.length || h.wl[h.wl.length - 1][0] !== ld()) h.wl.push([ld(), +A.wt]); else h.wl[h.wl.length - 1][1] = +A.wt;
      goals(D, A, R); if (first) { h.rem = { on: 1, water: 1, walk: 1, wo: 1, sleep: 1, wt: 1 } }
      k.save(); document.removeEventListener('keydown', escK);
      o.innerHTML = '<div class="card" style="text-align:center"><img class="hlimg" alt="" src="' + IMG + 'health_3.jpg"><div style="font-size:44px">' + LV[R.lv][0] + '</div><div class="hlsec">Where you are today</div><div class="h2" style="margin:4px 0">' + LV[R.lv][1] + ' · health score ' + R.sc + '/100</div>' +
        '<p class="sub">Your plan is ready: ' + f(R.kcal) + ' kcal a day, ' + f(stepsToday(h, R)) + ' steps to start, ' + R.wo + ' workouts a week, ' + R.glasses + ' glasses of water and ' + R.sleepH + ' hours of sleep.' + (R.wk ? ' At a safe pace you reach ' + R.tw + ' kg around ' + nice(addD(ld(), R.wk * 7)) + '.' : '') + '</p>' +
        (R.care.length ? '<p class="sub" style="color:#ff9f43">🩺 You ticked a health condition, so your plan is kept gentle. Please check it with your doctor before you start.</p>' : '') +
        '<button class="btn full" id="hlgo">💪 Show my plan</button></div>';
      o.querySelector('#hlgo').onclick = function () { o.remove(); if (window.FX && FX.win) FX.win('Your health plan is ready 💪', LV[R.lv][1] + ' · ' + R.sc + '/100'); k.go('health') };
    }
    draw();
  }

  // health goals go into Goals too (one per kind, updated when they retake the check-up)
  function goals(D, A, R) {
    D.goals = D.goals || []; var yr = new Date().getFullYear(), mk = function (id, text, by) { var g = D.goals.filter(function (x) { return x.id === id })[0]; if (!g) { g = { id: id, typeSet: 1, type: 'per', cat: 'health', at: ld() }; D.goals.push(g) } g.text = text; g.by = by; g.health = 1 };
    D.goals = D.goals.filter(function (x) { return !(x.health && ['hg_wt', 'hg_steps', 'hg_wo'].indexOf(x.id) < 0) });
    if (R.wk) mk('hg_wt', (A.goal === 'lose' ? 'Reach ' : 'Build up to ') + R.tw + ' kg by ' + nice(addD(ld(), R.wk * 7)), addD(ld(), R.wk * 7)); else D.goals = D.goals.filter(function (x) { return x.id !== 'hg_wt' });
    var wks = Math.max(0, Math.ceil((R.stepGoal - R.stepStart) / 1000)); mk('hg_steps', 'Walk ' + f(R.stepGoal) + ' steps a day by ' + nice(addD(ld(), wks * 7 + 7)), addD(ld(), wks * 7 + 7));
    mk('hg_wo', 'Work out ' + R.wo + ' times a week for 12 weeks, to ' + nice(addD(ld(), 84)), addD(ld(), 84));
  }

  // ---------- reminders: in-app / phone notifications while the Planner is open, plus calendar entries ----------
  function remTimes(h, R) {
    var a = h.a, r = h.rem || {}, out = [];
    if (!r.on) return out;
    if (r.water) ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].forEach(function (t) { out.push([t, 'water', '💧 Water time', 'A glass of water now: ' + R.glasses + ' glasses is today\'s target.']) });
    if (r.walk) { out.push(['13:30', 'walk', '🚶 Walk break', 'A 10-minute walk after lunch: ' + f(stepsToday(h, R)) + ' steps is today\'s target.']); out.push(['19:30', 'walk2', '👟 Steps check', 'How many steps so far? Log them and close the gap with an evening walk.']) }
    var tp = todayPlan(a, R); if (r.wo && tp && tp.k !== 'rest') out.push([a.wtime || '18:30', 'wo', '💪 Workout time', tp.t + ': ' + tp.ex.map(function (x) { return x[0] }).slice(0, 2).join(', ') + '…']);
    if (r.sleep) { var b = R.bed.split(':'), m = (+b[0] * 60 + +b[1] - 30 + 1440) % 1440; out.push([pad(Math.floor(m / 60)) + ':' + pad(m % 60), 'sleep', '😴 Wind down', 'Screens off in 30 minutes: bed at ' + R.bed + ' gives you ' + R.sleepH + ' hours.']) }
    if (r.wt && new Date().getDay() === 1) out.push(['08:00', 'wt', '⚖️ Weigh-in Monday', 'Weigh yourself before breakfast and log it.']);
    return out;
  }
  var tickOn = 0;
  function tick(D, go) {
    if (tickOn) return; tickOn = 1;
    setInterval(function () { try {
      if (!D || !D.health || !D.health.done || !window.PLNOTE) return; var h = D.health, R = calc(h.a), now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), sent = h.sent = h.sent || {};
      if (sent.d !== ld()) h.sent = sent = { d: ld() };
      remTimes(h, R).forEach(function (x) { if (x[0] <= hm && !sent[x[1]] && hm < addMin(x[0], 45)) { sent[x[1]] = 1; PLNOTE(x[2], x[3], { remind: 1, tab: 'health', act: function () { go('health') } }) } });
    } catch (e) {} }, 60000);
  }
  function addMin(t, n) { var m = +t.split(':')[0] * 60 + +t.split(':')[1] + n; m = Math.min(m, 1439); return pad(Math.floor(m / 60)) + ':' + pad(m % 60) }
  function calSync(D, R) {
    var h = D.health, a = h.a; D.cal = (D.cal || []).filter(function (e) { return String(e.id || '').indexOf('hl_') !== 0 });
    var until = addD(ld(), 365), t0 = ld();
    plan(a, R).forEach(function (p) { if (p.k === 'rest') return; var d = new Date(); var diff = (p.day - d.getDay() + 7) % 7; D.cal.push({ id: 'hl_w' + p.day, date: addD(t0, diff), time: a.wtime || '18:30', title: p.t + ' (' + (+a.mins || 30) + ' min)', done: false, remind: 1, rep: 'w', until: until, dl: {} }) });
    D.cal.push({ id: 'hl_walk', date: t0, time: '13:30', title: '🚶 10-minute walk after lunch', done: false, remind: 1, rep: 'd', until: until, dl: {} });
    var b = R.bed.split(':'), m = (+b[0] * 60 + +b[1] - 30 + 1440) % 1440; D.cal.push({ id: 'hl_sleep', date: t0, time: pad(Math.floor(m / 60)) + ':' + pad(m % 60), title: '😴 Wind down, bed at ' + R.bed, done: false, remind: 1, rep: 'd', until: until, dl: {} });
    h.calOn = 1;
  }

  // ---------- charts ----------
  function line(pts, col, unit) {
    if (pts.length < 2) return '<p class="sub">Log your weight each week to see your line here.</p>';
    var W = 320, Hh = 120, ys = pts.map(function (p) { return p[1] }), mn = Math.min.apply(0, ys), mx = Math.max.apply(0, ys); if (mx - mn < 2) { mn -= 1; mx += 1 }
    var X = function (i) { return 10 + i * (W - 20) / (pts.length - 1) }, Y = function (v) { return 12 + (mx - v) / (mx - mn) * (Hh - 30) };
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1) }).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;height:auto"><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>' + pts.map(function (p, i) { return '<circle cx="' + X(i) + '" cy="' + Y(p[1]) + '" r="3.5" fill="' + col + '"/>' }).join('') +
      '<text x="' + X(0) + '" y="' + (Hh - 4) + '" font-size="10" fill="#9FB2CF">' + p0(pts[0][0]) + '</text><text x="' + X(pts.length - 1) + '" y="' + (Hh - 4) + '" font-size="10" fill="#9FB2CF" text-anchor="end">' + p0(pts[pts.length - 1][0]) + ' · ' + pts[pts.length - 1][1] + ' ' + unit + '</text></svg>';
  }
  function p0(s) { var d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] }
  function bars(days, goal) {
    var W = 320, Hh = 110, mx = Math.max(goal, Math.max.apply(0, days.map(function (x) { return x[1] || 0 }))) * 1.1, bw = (W - 20) / days.length;
    var gy = 10 + (1 - goal / mx) * (Hh - 30);
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;height:auto"><line x1="8" x2="' + (W - 6) + '" y1="' + gy + '" y2="' + gy + '" stroke="#ffd23f" stroke-dasharray="4 4"/>' +
      days.map(function (x, i) { var v = x[1] || 0, bh = v / mx * (Hh - 30), y = Hh - 20 - bh; return '<rect x="' + (12 + i * bw) + '" y="' + y + '" width="' + (bw - 8) + '" height="' + Math.max(1, bh) + '" rx="4" fill="' + (v >= goal ? '#3ce6d2' : '#4C8DFF') + '"/><text x="' + (12 + i * bw + (bw - 8) / 2) + '" y="' + (Hh - 6) + '" font-size="10" fill="#9FB2CF" text-anchor="middle">' + DAYS[new Date(x[0] + 'T12:00:00').getDay()] + '</text>' }).join('') + '</svg>';
  }

  // ---------- the Health tab ----------
  function render(D, k) {
    css(); var h = H(D), A = h.a; tick(D, k.go);
    if (!h.done) {
      var c0 = k.card('<div class="hlhero"><img alt="" src="' + IMG + 'cat_health.jpg' + '"><div class="hlcap"><span class="hlt">' + '💪 Health & Fitness' + '</span><span class="hls">' + 'Your body, your energy, your plan.' + '</span></div></div>' +
        '<p class="sub">First, let\'s see where you are today: your body, how you move, what you eat, your sleep and habits. About 4 minutes, saved as you go.</p>' +
        '<div style="text-align:left;line-height:1.8;margin:8px 0">🎯 Your calories, protein and water, worked out for you<br>👟 A daily step target that grows each week<br>💪 A weekly workout plan for your place and time<br>🥗 A food plan for how you eat<br>🔔 Reminders for water, walks, workouts and sleep</div>' +
        '<button class="btn full" id="hlst">' + (h.qi ? '▶️ Continue my check-up' : '🩺 Start my health check-up') + '</button><p class="sub" style="font-size:11px;margin-top:8px">General wellness guidance, not medical advice.</p>');
      c0.classList.add('full'); c0.querySelector('#hlst').onclick = function () { test(D, k) };
      if (!window.__hlAuto) { window.__hlAuto = 1; setTimeout(function () { if (!document.querySelector('.ob-wel')) test(D, k) }, 350) }   // it starts asking as soon as they open the section
      return;
    }
    var R = calc(A), td = ld(), lg = h.log[td] = h.log[td] || {}, sT = stepsToday(h, R), tp = todayPlan(A, R), meals = food(A, R, 0);
    var save = function () { k.save() };
    // 1 · where I am + today's targets
    var bt = bmiTxt(R.bmi), lw = h.wl.length ? h.wl[h.wl.length - 1][1] : +A.wt;
    var c1 = k.card('<div class="hlhero"><img alt="" src="' + IMG + 'cat_health.jpg' + '"><div class="hlcap"><span class="hlt">' + '💪 My health today' + '</span><span class="hls">' + LV[R.lv][0] + ' ' + LV[R.lv][1] + ' · health score ' + R.sc + '/100' + '</span></div></div>' +
      '<div class="hlbar" style="height:10px"><i style="width:' + R.sc + '%"></i></div>' +
      '<div class="hlg"><div class="stat"><small>🔥 Calories a day</small><b>' + f(R.kcal) + '</b><small>P ' + R.prot + 'g · C ' + R.carb + 'g · F ' + R.fat + 'g</small></div><div class="stat"><small>👟 Steps today</small><b>' + f(lg.steps || 0) + '</b><small>of ' + f(sT) + (sT < R.stepGoal ? ' · goal ' + f(R.stepGoal) : '') + '</small></div>' +
      '<div class="stat"><small>💧 Water</small><b>' + (lg.water || 0) + '/' + R.glasses + '</b><small>glasses (' + R.water + ' L)</small></div><div class="stat"><small>😴 Sleep</small><b>' + R.sleepH + ' h</b><small>bed at ' + R.bed + '</small></div>' +
      '<div class="stat"><small>⚖️ Weight</small><b>' + lw + ' kg</b><small>' + (R.wk ? 'target ' + R.tw + ' kg' : 'BMI ' + R.bmi.toFixed(1)) + '</small></div><div class="stat"><small>📏 BMI</small><b style="color:' + bt[1] + '">' + R.bmi.toFixed(1) + '</b><small>' + bt[0] + '</small></div></div>' +
      (R.wk ? '<p class="sub">🎯 At about ' + R.rate.toFixed(2).replace(/0$/, '') + ' kg a week, you reach <b>' + R.tw + ' kg around ' + nice(addD(h.at, R.wk * 7)) + '</b>.</p>' : '') +
      (R.care.length ? '<p class="sub" style="color:#ff9f43">🩺 Your plan is kept gentle because of the health condition you ticked. Check it with your doctor first.</p>' : '') +
      '<div class="row" style="gap:8px"><button class="btn ghost sm" id="hlre" style="flex:1">🔄 Retake my check-up</button><button class="btn ghost sm" id="hlrm" style="flex:1">🔔 Reminders</button></div>');
    c1.classList.add('full');
    c1.querySelector('#hlre').onclick = function () { test(D, k, 0) };
    c1.querySelector('#hlrm').onclick = function () { var e = document.getElementById('hlrem'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }) };

    // 2 · today: steps, water, workout, sleep
    var c2 = k.card('<div class="h2">✅ Today</div>' +
      '<div class="lbl">👟 Steps</div><div class="row" style="gap:6px;flex-wrap:wrap"><input class="in" id="hlsp" type="number" inputmode="numeric" placeholder="Steps so far" value="' + (lg.steps || '') + '" style="flex:1;min-width:120px;margin:0"><button class="btn sm" data-hs="1000" style="flex:none">+1,000</button><button class="btn sm" data-hs="2500" style="flex:none">+2,500</button></div>' +
      '<div class="hlbar"><i style="width:' + Math.min(100, Math.round((lg.steps || 0) / sT * 100)) + '%"></i></div><small class="sub">Copy the number from your phone\'s Health app or watch. ' + ((lg.steps || 0) >= sT ? '🎉 Target hit!' : f(Math.max(0, sT - (lg.steps || 0))) + ' to go: about ' + Math.ceil(Math.max(0, sT - (lg.steps || 0)) / 110) + ' minutes of brisk walking.') + '</small>' +
      '<div class="lbl" style="margin-top:12px">💧 Water · tap a glass</div><div class="hlwat">' + Array.apply(null, Array(R.glasses)).map(function (_, i) { return '<button type="button" data-hw="' + (i + 1) + '" class="' + (i < (lg.water || 0) ? 'on' : '') + '" aria-label="Glass ' + (i + 1) + '"></button>' }).join('') + '</div>' +
      '<div class="lbl" style="margin-top:12px">💪 ' + esc(tp ? tp.t : 'Workout') + (tp && tp.k !== 'rest' ? ' · ' + (+A.mins || 30) + ' min at ' + (A.wtime || '18:30') : '') + '</div>' +
      (tp ? tp.ex.map(function (x, i) { var on = (lg.wo || []).indexOf(i) >= 0; return '<div class="hlrow"><button class="hlck' + (on ? ' on' : '') + '" data-hx="' + i + '">' + (on ? '✓' : '') + '</button><div class="tx"><b>' + esc(x[0]) + '</b>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</div></div>' }).join('') : '') +
      '<div class="lbl" style="margin-top:12px">😴 Sleep last night</div><div class="row" style="gap:6px;flex-wrap:wrap">' + [5, 6, 7, 8, 9].map(function (n) { return '<button class="btn sm ' + (lg.sl === n ? '' : 'ghost') + '" data-hz="' + n + '" style="flex:1">' + n + (n === 9 ? '+' : '') + ' h</button>' }).join('') + '</div>');
    c2.id = 'hltoday';
    var sp = c2.querySelector('#hlsp'); sp.onchange = function () { lg.steps = Math.max(0, Math.round(+sp.value || 0)); save(); k.go('health') };
    [].forEach.call(c2.querySelectorAll('[data-hs]'), function (b) { b.onclick = function () { lg.steps = (lg.steps || 0) + +b.getAttribute('data-hs'); save(); if (lg.steps >= sT && window.FX && FX.win && !lg.sw) { lg.sw = 1; save(); FX.win('Step target hit 👟', f(lg.steps) + ' steps today') } k.go('health') } });
    [].forEach.call(c2.querySelectorAll('[data-hw]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-hw'); lg.water = (lg.water || 0) === n ? n - 1 : n; save(); if (window.FX && FX.tick) FX.tick(); k.go('health') } });
    [].forEach.call(c2.querySelectorAll('[data-hx]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-hx'), w = lg.wo = lg.wo || [], j = w.indexOf(n); if (j >= 0) w.splice(j, 1); else w.push(n); save(); if (tp && w.length === tp.ex.length && window.FX && FX.win) FX.win('Workout done 💪', tp.t); k.go('health') } });
    [].forEach.call(c2.querySelectorAll('[data-hz]'), function (b) { b.onclick = function () { lg.sl = +b.getAttribute('data-hz'); save(); k.go('health') } });

    // 3 · food plan
    var tot = meals.reduce(function (s, m) { return s + m.kcal }, 0), totP = meals.reduce(function (s, m) { return s + m.prot }, 0);
    var tips = []; if (+A.sugar) tips.push(TIPS.sugar); if (+A.water < 8) tips.push(TIPS.water); if (+A.fv < 5) tips.push(TIPS.fv); if (A.cook === 'out' || A.cook === 'mix') tips.push(TIPS.out); tips.push(TIPS.late);
    var c3 = k.card('<div class="hlhero"><img alt="" src="' + IMG + 'health_5.jpg' + '"><div class="hlcap"><span class="hlt">' + '🥗 Today\'s food plan' + '</span><span class="hls">' + 'About ' + f(tot) + ' kcal · ' + totP + ' g protein' + '</span></div></div>' +
      meals.map(function (m, i) { var on = (lg.ml || []).indexOf(i) >= 0; return '<div class="hlrow"><button class="hlck' + (on ? ' on' : '') + '" data-hm="' + i + '">' + (on ? '✓' : '') + '</button><div class="tx"><small>' + m.slot + ' · ' + m.por + '</small><b>' + esc(m.name) + '</b><small>~' + f(m.kcal) + ' kcal · ' + m.prot + ' g protein</small></div></div>' }).join('') +
      '<details style="margin-top:8px"><summary class="btn ghost full sm" style="list-style:none">📅 Tomorrow\'s menu</summary>' + food(A, R, 1).map(function (m) { return '<div class="hlrow"><div class="tx"><small>' + m.slot + '</small><b>' + esc(m.name) + '</b><small>~' + f(m.kcal) + ' kcal</small></div></div>' }).join('') + '</details>' +
      '<div class="lbl" style="margin-top:10px">💡 Your swaps</div>' + tips.slice(0, 3).map(function (t) { return '<p class="sub" style="margin:4px 0">• ' + esc(t) + '</p>' }).join('') +
      '<p class="sub" style="font-size:11px">Menus change every day and follow how you eat' + (A.avoid ? ', leaving out: ' + esc(A.avoid) : '') + '. Portions are a guide; for a medical diet, follow your doctor or dietitian.</p>');
    [].forEach.call(c3.querySelectorAll('[data-hm]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-hm'), w = lg.ml = lg.ml || [], j = w.indexOf(n); if (j >= 0) w.splice(j, 1); else w.push(n); save(); k.go('health') } });

    // 4 · the week's workout plan
    var P = plan(A, R), dw = new Date().getDay();
    var c4 = k.card('<div class="hlhero"><img alt="" src="' + IMG + (A.place === 'gym' ? 'health_1' : 'health_3') + '.jpg' + '"><div class="hlcap"><span class="hlt">' + '🏋️ My week' + '</span><span class="hls">' + R.wo + ' workouts · ' + (+A.mins || 30) + ' min · ' + ({ gym: 'gym', home: 'at home', out: 'outdoors' }[A.place] || 'at home') + '</span></div></div>' +
      '<div class="hlwk">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { var p = P.filter(function (x) { return x.day === d })[0], l = h.log[addD(td, d - dw)] || {}, dn = p.k !== 'rest' && (l.wo || []).length >= p.ex.length; return '<div class="' + (d === dw ? 'td' : '') + '"><span>' + (dn ? '✅' : p.t.split(' ')[0]) + '</span>' + DAYS[d] + '</div>' }).join('') + '</div>' +
      P.filter(function (p) { return p.k !== 'rest' }).map(function (p) { return '<details><summary style="cursor:pointer;padding:8px 0;font-weight:800">' + DAYS[p.day] + ' · ' + esc(p.t) + '</summary>' + p.ex.map(function (x) { return '<div class="hlrow"><div class="tx"><b>' + esc(x[0]) + '</b>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</div></div>' }).join('') + '</details>' }).join('') +
      '<p class="sub" style="font-size:12px">Warm up 5 minutes first. When the last set feels easy, add 2 reps or a little weight next week.' + (A.inj ? ' Work around your ' + esc(A.inj) + ': skip anything that hurts.' : '') + '</p>' +
      '<button class="btn ghost full sm" id="hlcal">' + (h.calOn ? '🔄 Update my calendar' : '📅 Put my workouts, walks and bedtime in my calendar') + '</button>');
    c4.querySelector('#hlcal').onclick = function () { calSync(D, R); save(); if (window.FX && FX.toast) FX.toast('📅 Added to your calendar with reminders'); k.go('health') };

    // 5 · progress: steps this week, weight line, log weight
    var wk7 = []; for (var i = 6; i >= 0; i--) { var dd = addD(td, -i); wk7.push([dd, (h.log[dd] || {}).steps || 0]) }
    var hit = wk7.filter(function (x) { return x[1] >= sT }).length, streak = 0; for (var j = 0; j < 400; j++) { var l2 = h.log[addD(td, -j)]; if (l2 && ((l2.steps || 0) >= sT || (l2.wo || []).length)) streak++; else if (j > 0) break }
    var c5 = k.card('<div class="h2">📈 My progress</div><div class="hlg"><div class="stat"><small>🔥 Active streak</small><b>' + streak + ' day' + (streak === 1 ? '' : 's') + '</b></div><div class="stat"><small>👟 Step target hit</small><b>' + hit + '/7</b><small>days this week</small></div></div>' +
      '<div class="lbl">👟 Steps, last 7 days</div>' + bars(wk7, sT) + '<div class="lbl" style="margin-top:10px">⚖️ Weight</div>' + line(h.wl.slice(-12), '#ffd23f', 'kg') +
      '<div class="row" style="gap:8px;margin-top:8px"><input class="in" id="hlwi" type="number" inputmode="decimal" step="0.1" placeholder="Today\'s weight (kg)" style="flex:1;margin:0"><button class="btn sm" id="hlws" style="flex:none">Log</button></div><small class="sub">Weigh in once a week, Monday morning before breakfast.</small>');
    c5.querySelector('#hlws').onclick = function () { var v = +c5.querySelector('#hlwi').value; if (!v || v < 30 || v > 300) return; if (h.wl.length && h.wl[h.wl.length - 1][0] === td) h.wl[h.wl.length - 1][1] = v; else h.wl.push([td, v]); h.wl = h.wl.slice(-120); save(); k.go('health') };

    // 6 · reminders
    var r = h.rem, RT = remTimes({ a: A, rem: { on: 1, water: 1, walk: 1, wo: 1, sleep: 1, wt: 1 }, at: h.at, log: h.log }, R);
    var tm = function (id) { return RT.filter(function (x) { return x[1] === id }).map(function (x) { return x[0] }).join(', ') };
    var perm = ('Notification' in window) ? Notification.permission : 'none';
    var c6 = k.card('<div class="h2">🔔 My reminders</div><p class="sub">They pop up in the Planner and on your phone' + (perm === 'granted' ? '' : ' once you allow notifications') + '. Use 📅 above to also put them in your phone\'s calendar.</p>' +
      [['on', 'All health reminders', ''], ['water', '💧 Water', '10:00 to 20:00, every 2 hours'], ['walk', '🚶 Walk break and steps check', tm('walk') + ', ' + tm('walk2')], ['wo', '💪 Workout', (A.wtime || '18:30') + ' on workout days'], ['sleep', '😴 Wind down', tm('sleep')], ['wt', '⚖️ Weigh-in', 'Mondays 08:00']]
        .map(function (x) { var on = x[0] === 'on' ? !!r.on : !!r[x[0]]; return '<div class="hlrow"><button class="hlck' + (on ? ' on' : '') + '" data-hr="' + x[0] + '">' + (on ? '✓' : '') + '</button><div class="tx"><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div></div>' }).join('') +
      (perm === 'default' ? '<button class="btn full sm" id="hlnp" style="margin-top:8px">🔔 Allow notifications on this phone</button>' : ''));
    c6.id = 'hlrem';
    [].forEach.call(c6.querySelectorAll('[data-hr]'), function (b) { b.onclick = function () { var x = b.getAttribute('data-hr'); r[x] = r[x] ? 0 : 1; save(); k.go('health'); setTimeout(function () { var e = document.getElementById('hlrem'); if (e) e.scrollIntoView({ block: 'start' }) }, 60) } });
    var np = c6.querySelector('#hlnp'); if (np) np.onclick = function () { try { Notification.requestPermission().then(function () { k.go('health') }) } catch (e) {} };
    k.card('<p class="sub" style="font-size:11.5px;margin:0">💡 Your plan uses standard formulas (Mifflin-St Jeor for calories, about 0.5 kg a week for weight loss) and general fitness guidance. It is not medical advice. Check with your doctor before starting if you have a health condition, are pregnant, or feel pain, dizziness or chest discomfort when exercising.</p>');
  }

  window.HEALTH = { render: render, test: test, calc: calc, plan: plan, food: food, done: done, Q: Q };
})();
