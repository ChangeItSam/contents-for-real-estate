/* HEALTH — Health & Fitness in the Planner (Sam, 11 Dec 2026; v2 to the LifeFit AI spec, on the Planner's own stack).
   Understand → Assess → Personalise → Plan → Guide → Monitor → Adapt → Achieve → Maintain.
   Consent → one-question-per-screen check-up (units, safety screening, body, health, goals, movement, sleep, food, habits)
   → safety class (health-engine.js, versioned) → validated goal and dates → plan (calories, macros, water, steps, workouts, food)
   → Today / My plan / Progress / Coach / Profile. Weekly review proposes changes; the member confirms them. Data: D.health.
   General wellness guidance, not medical advice. The engine's safety rules need professional review before production use. */
(function () {
  var E = function () { return window.HENG };
  var IMG = '/planner/img/goals/';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';' }) };
  var f = function (n) { return Math.round(+n || 0).toLocaleString('en-US') };
  var pad = function (n) { return (n < 10 ? '0' : '') + n };
  var ld = function (d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  var addD = function (s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ld(d) };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var nice = function (s) { var d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() };
  var p0 = function (s) { var d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()] };
  var CONSENT_V = 'HC-1.0';

  function H(D) { var h = D.health = D.health || {}; h.a = h.a || {}; h.log = h.log || {}; h.wl = h.wl || []; h.rem = h.rem || { on: 1 }; h.adj = h.adj || []; h.sx = h.sx || {}; h.meas = h.meas || []; h.safetyLog = h.safetyLog || []; h.mod = h.mod || {}; return h }
  var imp = function (h) { return h.a.units === 'imp' };
  var W = function (h, kg) { return kg == null ? '–' : imp(h) ? E().U.kgToLb(kg) + ' lb' : (Math.round(kg * 10) / 10) + ' kg' };

  // ---------- the check-up: [key, section, question, type, options, extra] ----------
  var Q = [
    ['units', '📏 Units', 'Which units do you use?', 'one', [['met', 'kg and cm'], ['imp', 'lb, feet and inches']]],
    ['now', '🚨 Safety first', 'Right now, do you have any of these?', 'multi', [['none', '✅ None of these'], ['chest', 'Chest pain or pressure'], ['breath', 'Severe shortness of breath'], ['faint', 'Fainting or feeling about to faint'], ['stroke', 'Sudden weakness, numbness, face drooping or confusion']], { why: 'We ask first so we never coach through warning signs.' }],
    ['sex', '🧍 My body today', 'Which body formula should we use?', 'one', [['m', '👨 Male'], ['f', '👩 Female']], { why: 'Only used for the calorie formula (Mifflin-St Jeor).' }],
    ['age', '🧍 My body today', 'How old are you?', 'num', null, { min: 13, max: 100, ph: 'e.g. 35', unit: 'years' }],
    ['ht', '🧍 My body today', 'How tall are you?', 'ht'],
    ['wt', '🧍 My body today', 'What do you weigh now?', 'wt'],
    ['waist', '🧍 My body today', 'Your waist at the belly button (optional)', 'num', null, { min: 40, max: 200, ph: 'e.g. 92', unit: 'cm', opt: 1 }],
    ['parq', '🩺 Ready for exercise?', 'Tick any that are true for you', 'multi', [['none', '✅ None of these'], ['heart', 'A doctor said I have a heart condition or high blood pressure'], ['cpact', 'I get chest pain during daily activity or exercise'], ['dizzy', 'I lost balance from dizziness or lost consciousness in the last 12 months'], ['chronic', 'I have another long-term medical condition'], ['meds', 'I take medicine for a long-term condition'], ['joint', 'I have a bone, joint or muscle problem that activity could make worse'], ['sup', 'A doctor said I should only exercise under medical supervision']], { why: 'Based on the PAR-Q+ physical activity readiness questions.' }],
    ['cond', '🩺 My health', 'Anything else your plan should respect? Tick all', 'multi', [['none', '✅ Nothing'], ['bp', 'High blood pressure'], ['sugar', 'Diabetes or high blood sugar'], ['heart', 'Heart condition'], ['joint', 'Joint, knee or back pain'], ['asthma', 'Asthma'], ['preg', 'Pregnant or gave birth in the last 6 months', 'f'], ['other', 'Something else']]],
    ['inj', '🩺 My health', 'Any injury or recent surgery we should work around? (optional)', 'text', null, { ph: 'e.g. left knee, lower back, shoulder', opt: 1 }],
    ['ed', '🩺 My health', 'Have you had an eating disorder, or do you often feel out of control or very anxious about food or your weight?', 'one', [['no', 'No'], ['yes', 'Yes'], ['skip', 'I\'d rather not say']], { why: 'If yes, we never set calorie targets or weight-loss goals, and show support instead.' }],
    ['goal', '🎯 My goals', 'Your main goal', 'one', [['lose', '🔥 Lose fat'], ['muscle', '💪 Build muscle / gain healthy weight'], ['fit', '🏃 Get fit and active'], ['athlete', '🏅 Train for performance or an event'], ['well', '🌿 Feel better: energy, sleep, stress']]],
    ['goal2', '🎯 My goals', 'Anything else you\'d like? Tick all (optional)', 'multi', [['sleep', '😴 Sleep better'], ['stress', '🧘 Less stress'], ['strength', '🏋️ Get stronger'], ['endurance', '🫀 More stamina'], ['mobility', '🤸 Move more freely'], ['nutrition', '🥗 Eat better'], ['water', '💧 Drink more water']], { opt: 1 }],
    ['twt', '🎯 My goals', 'Your target weight', 'wt', null, { opt: 1, when: function (a) { return a.goal === 'lose' || a.goal === 'muscle' } }],
    ['byM', '🎯 My goals', 'By when would you like to get there?', 'one', [[3, 'In 3 months'], [6, 'In 6 months'], [12, 'In a year'], [0, 'No deadline: at a safe pace']], { when: function (a) { return (a.goal === 'lose' || a.goal === 'muscle') && +a.twt } }],
    ['why', '🎯 My goals', 'Why does it matter to you? (optional)', 'text', null, { ph: 'e.g. to keep up with my kids', opt: 1 }],
    ['job', '🚶 How I move today', 'What is your day like?', 'one', [['desk', '💻 Mostly sitting (office, driving)'], ['feet', '🚶 On my feet a lot'], ['phys', '🏗️ Physical work']]],
    ['steps', '🚶 How I move today', 'Steps on a normal day?', 'one', [[2000, 'Under 3,000'], [4500, '3,000 – 6,000'], [7500, '6,000 – 9,000'], [10500, '9,000 – 12,000'], [13000, 'Over 12,000'], [4000, 'I don\'t know']]],
    ['exp', '🚶 How I move today', 'Your training experience', 'one', [['new', '🌱 New to exercise'], ['some', '🚶 Some, on and off'], ['exp', '🏋️ Regular for a year or more']]],
    ['wpw', '🚶 How I move today', 'Workouts a week right now?', 'one', [[0, 'None at the moment'], [1, '1 – 2'], [3, '3 – 4'], [5, '5 or more']]],
    ['likes', '🚶 How I move today', 'What do you enjoy, or would try? Tick all', 'multi', [['walk', '🚶 Walking'], ['run', '🏃 Running'], ['gym', '🏋️ Weights'], ['home', '🏠 Home workouts'], ['yoga', '🧘 Yoga / Pilates / stretching'], ['swim', '🏊 Swimming'], ['cycle', '🚴 Cycling'], ['sport', '⚽ Sports']]],
    ['place', '🚶 How I move today', 'Where can you train?', 'one', [['gym', '🏋️ A gym'], ['home', '🏠 At home, little or no equipment'], ['out', '🌳 Outdoors / building gym']]],
    ['days', '🚶 How I move today', 'How many days a week can you train?', 'one', [[2, '2 days'], [3, '3 days'], [4, '4 days'], [5, '5 days'], [6, '6 days']]],
    ['mins', '🚶 How I move today', 'Time per workout', 'one', [[20, '15 – 20 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, 'An hour or more']]],
    ['wtime', '🚶 How I move today', 'Best time to train', 'one', [['06:30', '🌅 Early morning'], ['12:30', '☀️ Lunch break'], ['18:30', '🌇 After work'], ['20:30', '🌙 Late evening']]],
    ['wake', '😴 Sleep and recovery', 'What time do you usually wake up?', 'time', null, { def: '07:00' }],
    ['sleep', '😴 Sleep and recovery', 'Hours of sleep a night?', 'one', [[4.5, 'Under 5'], [5.5, '5 – 6'], [6.5, '6 – 7'], [7.5, '7 – 8'], [8.5, 'More than 8']]],
    ['stress', '😴 Sleep and recovery', 'Stress on most days?', 'one', [['low', '😌 Low'], ['mid', '😐 Some'], ['high', '😣 A lot']]],
    ['energy', '😴 Sleep and recovery', 'Your energy most days?', 'one', [['low', '🪫 Low'], ['ok', '🙂 Okay'], ['high', '⚡ High']]],
    ['diet', '🥗 What I eat', 'How do you eat?', 'one', [['all', '🍗 Everything (halal)'], ['fish', '🐟 Fish, no meat'], ['egg', '🥚 Vegetarian with eggs'], ['veg', '🥦 Vegetarian'], ['vegan', '🌱 Vegan'], ['jain', '🙏 Jain']]],
    ['cuis', '🥗 What I eat', 'Food you love? Tick all', 'multi', [['ar', '🧆 Arabic'], ['in', '🍛 Indian'], ['np', '🥟 Nepali'], ['pk', '🍲 Pakistani'], ['ph', '🍚 Filipino'], ['we', '🥪 Western'], ['as', '🍜 East Asian']]],
    ['meals', '🥗 What I eat', 'Meals a day that suit you?', 'one', [[2, '2 meals'], [3, '3 meals'], [4, '3 meals + a snack'], [5, '3 meals + 2 snacks']]],
    ['cook', '🥗 What I eat', 'Who makes your food?', 'one', [['me', '👨‍🍳 I cook'], ['mix', '🔀 Home and outside'], ['out', '🛵 Mostly delivery / restaurants']]],
    ['budget', '🥗 What I eat', 'Food budget', 'one', [['low', '💰 Tight'], ['mid', '💰💰 Medium'], ['high', '💰💰💰 Flexible']]],
    ['sugar', '🥗 What I eat', 'Sugary drinks a day', 'one', [[0, 'None'], [1, 'One'], [2, 'Two or more']]],
    ['water', '🥗 What I eat', 'Glasses of water a day', 'one', [[3, 'Under 4'], [5, '4 – 6'], [8, '7 – 9'], [10, '10 or more']]],
    ['fv', '🥗 What I eat', 'Portions of fruit and vegetables a day', 'one', [[1, '0 – 1'], [3, '2 – 3'], [5, '4 – 5'], [6, 'More than 5']]],
    ['avoid', '🥗 What I eat', 'Foods you don\'t eat or are allergic to (optional)', 'text', null, { ph: 'e.g. peanuts, mushrooms, lactose, gluten', opt: 1, why: 'We leave these out of your menus. Always check labels yourself: we can\'t guarantee a meal is allergen-free.' }],
    ['smoke', '🚭 Habits (optional)', 'Do you smoke or vape?', 'one', [['no', 'No'], ['some', 'Sometimes'], ['daily', 'Every day'], ['skip', 'Skip']]],
    ['alc', '🚭 Habits (optional)', 'Alcohol', 'one', [['no', 'None'], ['wk', 'Some weekends'], ['often', 'Several times a week'], ['skip', 'Skip']]]
  ];
  function qs(a) { return Q.filter(function (q) { return (!q[5] || !q[5].when || q[5].when(a)) }) }
  var PICS = { '📏 Units': 'health_0', '🚨 Safety first': 'cat_health', '🧍 My body today': 'health_0', '🩺 Ready for exercise?': 'health_1', '🩺 My health': 'health_1', '🎯 My goals': 'cat_health', '🚶 How I move today': 'health_2', '😴 Sleep and recovery': 'health_4', '🥗 What I eat': 'health_5', '🚭 Habits (optional)': 'health_3' };

  // ---------- the plan ----------
  function stepPlan(h, a) {
    var cur = +a.steps || 4000, goal = a.goal === 'athlete' ? 12000 : a.goal === 'lose' ? 10000 : 9000, S = E().safety(a);
    if (S.block.intensity) goal = Math.min(goal, 7000); goal += (h.mod.steps || 0);
    var start = Math.min(goal, Math.round((cur + 1000) / 500) * 500), grow = h.mod.stepGrow || 1000, wk = Math.max(0, Math.floor((new Date(ld() + 'T12:00:00') - new Date((h.at || ld()) + 'T12:00:00')) / 6048e5));
    return { goal: goal, start: start, today: Math.min(goal, start + wk * grow) };
  }
  function all(h) {
    var a = h.a, S = E().safety(a), B = E().baseline(a, S), G = E().validateGoal(a, S, h.at || ld()), M = E().milestones(a, G, h.at || ld()), st = stepPlan(h, a);
    if (B && h.mod.kcal) B.kcal += h.mod.kcal;
    var sleepH = +a.age >= 65 ? 7.5 : 8, wake = a.wake || '07:00', wm = +wake.split(':')[0] * 60 + +wake.split(':')[1], bm = (wm - sleepH * 60 + 1440) % 1440;
    var wo = Math.max(2, Math.min(+a.days || 3, a.goal === 'athlete' ? 5 : 4) + (h.mod.wo || 0));
    return { S: S, B: B, G: G, M: M, st: st, sleepH: sleepH, bed: pad(Math.floor(bm / 60)) + ':' + pad(bm % 60), wo: wo, hideKcal: S.block.deficit && a.ed !== 'no' };
  }
  function score(a) {   // a habit score (not a clinical measure): movement, sleep, water, food, habits
    var sc = Math.min(20, (+a.steps || 4000) / 10000 * 20) + [0, 9, 15, 15, 15, 15][Math.min(5, +a.wpw || 0)] + ({ 4.5: 2, 5.5: 6, 6.5: 10, 7.5: 15, 8.5: 13 }[a.sleep] || 8) + Math.min(10, (+a.water || 5) / 8 * 10) + Math.min(10, (+a.fv || 1) / 5 * 10) + ([8, 4, 0][+a.sugar || 0] || 0) + ({ no: 8, some: 3, daily: 0 }[a.smoke] != null ? { no: 8, some: 3, daily: 0 }[a.smoke] : 4) + ({ no: 4, wk: 2, often: 0 }[a.alc] != null ? { no: 4, wk: 2, often: 0 }[a.alc] : 2) + ({ low: 5, mid: 3, high: 0 }[a.stress] != null ? { low: 5, mid: 3, high: 0 }[a.stress] : 3);
    return Math.max(0, Math.min(100, Math.round(sc)));
  }
  var LV = [['🌱', 'Starting out'], ['🚶', 'Moving'], ['🏃', 'Active'], ['💪', 'Fit'], ['🏅', 'Thriving']];
  var lvOf = function (sc) { return sc >= 85 ? 4 : sc >= 70 ? 3 : sc >= 55 ? 2 : sc >= 40 ? 1 : 0 };

  // ---------- exercise library ----------
  // id: [name, type, equipment, level, how-to, common mistake, muscles, easier alternative, avoid-with (knee/back/shoulder)]
  var X = {
    gsq: ['Goblet squat', 'str', 'gym', 1, 'Hold a dumbbell at your chest, feet shoulder-width, sit back and down, stand up through your heels.', 'Knees caving in; heels lifting.', 'Legs, glutes', 'bxs', 'knee'],
    bxs: ['Box squat to a chair', 'str', 'home', 1, 'Sit back to touch a chair lightly, then stand. Keep your chest up.', 'Dropping onto the chair.', 'Legs, glutes', null, ''],
    sq: ['Bodyweight squat', 'str', 'home', 1, 'Feet shoulder-width, sit back and down as far as comfortable, stand up tall.', 'Rounding the back.', 'Legs, glutes', 'bxs', 'knee'],
    lp: ['Leg press', 'str', 'gym', 1, 'Feet mid-platform, lower until knees are at about 90°, press without locking your knees.', 'Lower back lifting off the seat.', 'Legs', 'gbr', 'knee'],
    bp: ['Dumbbell bench press', 'str', 'gym', 2, 'Lie on a bench, press the dumbbells up over your chest, lower with control.', 'Bouncing at the bottom; elbows flared wide.', 'Chest, shoulders, triceps', 'wpu', 'shoulder'],
    pu: ['Push-up', 'str', 'home', 2, 'Hands under shoulders, body straight, lower your chest to the floor and press up. Knees down is fine.', 'Hips sagging.', 'Chest, shoulders, triceps', 'wpu', 'shoulder'],
    wpu: ['Wall push-up', 'str', 'home', 1, 'Hands on a wall at chest height, lean in and push back.', 'Head poking forward.', 'Chest, shoulders', null, ''],
    lpd: ['Lat pulldown', 'str', 'gym', 1, 'Pull the bar to your upper chest, squeeze your shoulder blades, return slowly.', 'Leaning far back; pulling behind the neck.', 'Back, biceps', 'brw', ''],
    brw: ['Backpack or band row', 'str', 'home', 1, 'Hinge slightly, pull the bag or band to your ribs, lower slowly.', 'Shrugging the shoulders.', 'Back, biceps', null, ''],
    crw: ['Seated cable row', 'str', 'gym', 1, 'Sit tall, pull the handle to your belly, squeeze, return slowly.', 'Rocking the body.', 'Back', 'brw', ''],
    rdl: ['Romanian deadlift', 'str', 'gym', 2, 'Soft knees, push hips back with a flat back until you feel the hamstrings, stand up.', 'Rounding the back.', 'Hamstrings, glutes, back', 'gbr', 'back'],
    gbr: ['Glute bridge', 'str', 'home', 1, 'Lie on your back, feet flat, lift your hips until your body is straight, lower slowly.', 'Arching the lower back.', 'Glutes, hamstrings', null, ''],
    ohp: ['Dumbbell shoulder press', 'str', 'gym', 2, 'Seated, press the dumbbells overhead, lower to ear height.', 'Arching the back.', 'Shoulders, triceps', 'lra', 'shoulder'],
    lra: ['Light lateral raise', 'str', 'home', 1, 'Raise light weights or bottles out to the side to shoulder height.', 'Swinging.', 'Shoulders', null, ''],
    lun: ['Reverse lunge', 'str', 'home', 2, 'Step back, lower the back knee towards the floor, push back up through the front heel.', 'Front knee wobbling.', 'Legs, glutes', 'stp', 'knee'],
    stp: ['Low step-up', 'str', 'home', 1, 'Step up onto a low step, stand tall, step down with control.', 'Pushing off the back foot.', 'Legs, glutes', null, ''],
    pl: ['Plank', 'core', 'home', 1, 'Forearms down, body in a straight line, breathe; hold.', 'Hips too high or sagging.', 'Core', 'db', 'back'],
    db: ['Dead bug', 'core', 'home', 1, 'Lie on your back, arms up, lower opposite arm and leg slowly, keep your lower back down.', 'Lower back lifting.', 'Core', null, ''],
    sup: ['Superman hold', 'core', 'home', 1, 'Lie face down, lift arms and legs a little, hold, breathe.', 'Lifting too high.', 'Back', 'db', 'back'],
    car1: ['Brisk walk', 'car', 'out', 1, 'Walk fast enough to breathe harder but still talk.', 'Too slow to raise your heart rate.', 'Heart, legs', null, ''],
    car2: ['Run / walk intervals', 'car', 'out', 2, '2 minutes easy running, 1 minute walking; repeat.', 'Starting too fast.', 'Heart, legs', 'car1', 'knee'],
    car3: ['Cycling', 'car', 'gym', 1, 'Steady pace with 5 short faster minutes.', 'Seat too low.', 'Heart, legs', null, ''],
    car4: ['Swim', 'car', 'out', 1, 'Easy continuous lengths, rest as needed.', 'Holding your breath.', 'Whole body', null, ''],
    mob: ['Mobility flow', 'mob', 'home', 1, 'Neck circles, shoulder rolls, cat-cow, hip circles, hamstring stretch: 1 minute each.', 'Rushing.', 'Whole body', null, ''],
    yg: ['Yoga / Pilates session', 'mob', 'home', 1, 'Follow a beginner video for your time; breathe slowly.', 'Forcing a stretch.', 'Whole body', null, '']
  };
  var SES = { gym: { A: ['gsq', 'bp', 'lpd', 'rdl', 'pl'], B: ['lp', 'crw', 'ohp', 'gbr', 'db'] }, home: { A: ['sq', 'pu', 'brw', 'gbr', 'pl'], B: ['lun', 'wpu', 'sup', 'stp', 'db'] }, out: { A: ['sq', 'pu', 'brw', 'lun', 'pl'], B: ['stp', 'wpu', 'gbr', 'sup', 'db'] } };
  function sore(a) { var t = String(a.inj || '').toLowerCase(), c = a.cond || [], pq = a.parq || [], out = []; if (/knee|ankle|hip|leg/.test(t) || c.indexOf('joint') >= 0 || pq.indexOf('joint') >= 0) out.push('knee'); if (/back|spine|disc/.test(t) || c.indexOf('joint') >= 0 || pq.indexOf('joint') >= 0) out.push('back'); if (/shoulder|arm|elbow|wrist/.test(t)) out.push('shoulder'); return out }
  function exFor(id, a, S) { var s = sore(a), x = X[id]; while (x && x[7] && ((x[8] && s.indexOf(x[8]) >= 0) || (S.block.intensity && x[3] > 1))) { id = x[7]; x = X[id] } return id }
  function dose(a, x) { var sets = a.exp === 'exp' ? 4 : a.exp === 'some' ? 3 : 2, reps = a.goal === 'muscle' ? '8–10' : '10–12'; return x[1] === 'core' ? sets + ' × 20–40 s' : sets + ' × ' + reps }
  function cardioId(a, S) { var L = a.likes || [], s = sore(a); if (S.block.intensity) return L.indexOf('swim') >= 0 ? 'car4' : L.indexOf('cycle') >= 0 ? 'car3' : 'car1'; if (L.indexOf('run') >= 0 && s.indexOf('knee') < 0) return 'car2'; if (L.indexOf('cycle') >= 0) return 'car3'; if (L.indexOf('swim') >= 0) return 'car4'; return 'car1' }
  function week(a, P) {
    var S = P.S, place = a.place || 'home', mins = +a.mins || 30, n = P.wo, preg = (a.cond || []).indexOf('preg') >= 0;
    var mk = function (k) {
      if (k === 'rest') return { k: 'rest', t: '😌 Rest day', ex: [] };
      if (k === 'walk') return { k: 'walk', t: '🚶 Easy walk', ex: [['car1', '20–30 min, relaxed']] };
      if (k === 'mob') return { k: 'mob', t: '🧘 Mobility', ex: [[(a.likes || []).indexOf('yoga') >= 0 ? 'yg' : 'mob', mins + ' min']] };
      if (k === 'car') return { k: 'car', t: '🫀 Cardio', ex: [[cardioId(a, S), mins + ' min']] };
      if (S.block.intensity || preg) return { k: 'car', t: '🚶 Gentle walk', ex: [['car1', mins + ' min at a talking pace']] };
      return { k: k, t: '💪 Strength ' + k, ex: SES[place][k].map(function (id) { var j = exFor(id, a, S); return [j, dose(a, X[j])] }) } };
    var T = { 2: ['A', 'rest', 'rest', 'car', 'rest', 'B', 'walk'], 3: ['A', 'rest', 'car', 'rest', 'B', 'walk', 'rest'], 4: ['A', 'car', 'rest', 'B', 'rest', 'car', 'walk'], 5: ['A', 'car', 'B', 'mob', 'A', 'car', 'rest'] }[Math.min(5, n)];
    if (a.goal === 'well') T = ['car', 'rest', 'A', 'mob', 'rest', 'car', 'walk'];
    if (S.cls === 'assess' || preg) T = ['walk', 'mob', 'walk', 'rest', 'walk', 'mob', 'rest'];
    return T.map(function (k, i) { var o = mk(k); o.day = (i + 1) % 7; return o });   // Monday first
  }
  var dayPlan = function (a, P, d) { var dw = new Date((d || ld()) + 'T12:00:00').getDay(); return week(a, P).filter(function (p) { return p.day === dw })[0] };

  // ---------- food library: [name, kcal, protein, diets, cuisines, ingredients] ----------
  // diets: a everything, f fish, e egg-veg, v veg, g vegan, j jain · cuisines: ar in np pk ph we as (* = any)
  var FOOD = {
    b: [['Oats with milk or laban, banana and nuts', 420, 16, 'afevj', 'we ar in', 'oats, milk or laban, bananas, almonds'], ['2–3 eggs, wholegrain toast, cucumber and tomato', 400, 22, 'afe', 'we ar', 'eggs, wholegrain bread, cucumber, tomatoes'],
      ['Greek yoghurt, berries, honey and granola', 380, 22, 'afevj', 'we', 'Greek yoghurt, berries, honey, granola'], ['Ful medames with khubz and salad', 430, 18, 'afevg', 'ar', 'fava beans (can), wholegrain khubz, tomatoes, cucumber, lemons'],
      ['Poha with peanuts and buttermilk', 400, 13, 'afev', 'in', 'poha, peanuts, onions, peas, buttermilk'], ['Paneer bhurji with 2 rotis', 450, 24, 'afevj', 'in pk', 'paneer, tomatoes, wholewheat flour (atta)'],
      ['Chiura with yoghurt and banana', 400, 14, 'afevj', 'np', 'chiura (beaten rice), plain yoghurt, bananas'], ['Tofu scramble on toast with spinach', 400, 24, 'afevg', 'we as', 'firm tofu, wholegrain bread, spinach'],
      ['Moong dal chilla with mint chutney', 380, 20, 'afevgj', 'in np', 'moong dal, mint, coriander'], ['Oat champorado with milk', 380, 14, 'afevj', 'ph', 'oats, cocoa powder, milk'], ['Labneh, olives, eggs and za\'atar khubz', 450, 24, 'afe', 'ar', 'labneh, olives, eggs, za\'atar, wholegrain khubz']],
    l: [['Grilled chicken, rice, salad and hummus', 620, 45, 'a', 'ar we', 'chicken breast, rice, mixed salad, hummus'], ['Chicken shawarma plate (light sauce) with salad', 650, 40, 'a', 'ar', 'chicken thighs, khubz, mixed salad, garlic sauce'],
      ['Grilled fish, rice and sautéed vegetables', 580, 40, 'af', 'ar in we', 'white fish fillets, rice, mixed vegetables'], ['Dal bhat tarkari (dal, rice, vegetable curry)', 600, 22, 'afev', 'np in', 'lentils, rice, mixed vegetables, spinach'],
      ['Dal, rice, sabzi and curd', 600, 22, 'afev', 'in pk', 'lentils, rice, seasonal vegetables, curd'], ['Rajma or chole with rice and salad', 620, 24, 'afevg', 'in pk', 'kidney beans or chickpeas, rice, onions, tomatoes'],
      ['Steamed chicken momo (10) with tomato achar', 560, 32, 'a', 'np', 'chicken mince, momo wrappers, tomatoes, coriander'], ['Steamed veg momo (10) with tomato achar', 520, 16, 'afev', 'np', 'cabbage, carrots, paneer, momo wrappers, tomatoes'],
      ['Chicken adobo with rice and greens', 620, 40, 'a', 'ph', 'chicken thighs, soy sauce, vinegar, rice, bok choy'], ['Chicken karahi (less oil) with 2 rotis', 640, 42, 'a', 'pk in', 'chicken, tomatoes, ginger, wholewheat flour (atta)'],
      ['Lentil soup, baked falafel and fattoush', 580, 24, 'afevg', 'ar', 'red lentils, falafel, lettuce, tomatoes, cucumber, sumac'], ['Egg curry with 2 rotis and salad', 560, 28, 'afe', 'in np', 'eggs, tomatoes, onions, wholewheat flour (atta)'],
      ['Quinoa bowl with chickpeas, greens and tahini', 600, 24, 'afevgj', 'we ar', 'quinoa, chickpeas (can), spinach, tahini'], ['Chicken and vegetable stir-fry with rice', 600, 40, 'a', 'as', 'chicken breast, mixed vegetables, rice, soy sauce']],
    d: [['Grilled salmon, sweet potato and greens', 580, 38, 'af', 'we', 'salmon fillets, sweet potatoes, broccoli'], ['Chicken kofta, grilled vegetables and a little rice', 600, 42, 'a', 'ar', 'chicken mince, peppers, courgettes, rice'],
      ['Mixed dal, 2 rotis and cucumber raita', 540, 24, 'afevj', 'in np pk', 'lentils, wholewheat flour (atta), cucumber, plain yoghurt'], ['Tofu and vegetable stir-fry with rice', 540, 26, 'afevg', 'as', 'firm tofu, mixed vegetables, rice'],
      ['Vegetable omelette and a side salad', 450, 28, 'afe', 'we ar', 'eggs, peppers, spinach, mixed salad'], ['Grilled hammour, quinoa and salad', 520, 40, 'af', 'ar', 'hammour fillets, quinoa, mixed salad'],
      ['Palak paneer with 2 rotis', 560, 26, 'afevj', 'in pk', 'spinach, paneer, wholewheat flour (atta)'], ['Chickpea and spinach curry with rice', 560, 22, 'afevg', 'in', 'chickpeas (can), spinach, tomatoes, rice'],
      ['Chicken tinola (ginger soup) with rice', 520, 38, 'a', 'ph', 'chicken, ginger, chayote, spinach, rice'], ['Thukpa (noodle soup) with chicken or tofu', 540, 32, 'afevg', 'np as', 'noodles, chicken or tofu, cabbage, carrots, spinach'],
      ['Grilled chicken salad with chickpeas and olive oil', 520, 44, 'a', 'we ar', 'chicken breast, lettuce, chickpeas (can), olive oil']],
    s: [['Apple and a handful of almonds', 200, 6, 'afevgj', '*', 'apples, almonds'], ['Laban or Greek yoghurt', 150, 12, 'afevj', '*', 'laban or Greek yoghurt'], ['Roasted chana', 180, 10, 'afevg', 'in np pk', 'roasted chana'],
      ['2 boiled eggs', 150, 12, 'afe', '*', 'eggs'], ['Hummus with carrot and cucumber', 200, 7, 'afevg', 'ar', 'hummus, carrots, cucumber'], ['3 dates and a glass of milk', 260, 10, 'afevj', 'ar', 'dates, milk'], ['Makhana (fox nuts)', 150, 5, 'afevgj', 'in', 'makhana'], ['Banana and peanut butter', 220, 7, 'afevgj', '*', 'bananas, peanut butter']]
  };
  var DT = { all: 'a', fish: 'f', egg: 'e', veg: 'v', vegan: 'g', jain: 'j' };
  function avoidHit(name, ingr, av) {
    var n = (name + ' ' + ingr).toLowerCase();
    return av.some(function (w) { return n.indexOf(w) >= 0 || ((w === 'lactose' || w === 'dairy') && /milk|laban|yoghurt|curd|paneer|raita|buttermilk|labneh/.test(n)) || (w === 'gluten' && /bread|khubz|roti|noodle|wrap|oats|atta|flour|wrapper|granola/.test(n)) || ((w === 'nuts' || w === 'nut') && /nut|almond|peanut|granola|tahini/.test(n)) || (w === 'peanuts' && /peanut/.test(n)) || ((w === 'egg' || w === 'eggs') && /egg/.test(n)) || (w === 'fish' && /fish|salmon|hammour/.test(n)) || (w === 'soy' && /soy|tofu/.test(n)) });
  }
  function pick(list, a, seed) {
    var tg = DT[a.diet] || 'a', av = String(a.avoid || '').toLowerCase().split(/[,;/]+| and /).map(function (x) { return x.trim() }).filter(function (x) { return x.length > 2 }), cu = a.cuis || [];
    var ok = list.filter(function (x) { return x[3].indexOf(tg) >= 0 && !avoidHit(x[0], x[5], av) });
    if (!ok.length) ok = list.filter(function (x) { return x[3].indexOf(tg) >= 0 }); if (!ok.length) ok = list;
    var fav = ok.filter(function (x) { return x[4] === '*' || cu.some(function (c) { return x[4].indexOf(c) >= 0 }) }); if (fav.length >= 2 && seed % 4) ok = fav;   // mostly their cuisines, sometimes something new
    return ok[((seed % ok.length) + ok.length) % ok.length];
  }
  function menu(h, P, d) {
    var a = h.a, n = +a.meals || 3, kc = P.B ? P.B.kcal : 2000, base = Math.floor(new Date((d || ld()) + 'T12:00:00').getTime() / 864e5), sw = h.swap || {};
    var slots = n === 2 ? [['🍳 Brunch', 'b', 0.45], ['🍽️ Dinner', 'd', 0.55]] : n === 3 ? [['🍳 Breakfast', 'b', 0.28], ['🥗 Lunch', 'l', 0.4], ['🍽️ Dinner', 'd', 0.32]]
      : n === 4 ? [['🍳 Breakfast', 'b', 0.25], ['🥗 Lunch', 'l', 0.35], ['🍎 Snack', 's', 0.1], ['🍽️ Dinner', 'd', 0.3]] : [['🍳 Breakfast', 'b', 0.23], ['🍎 Snack', 's', 0.08], ['🥗 Lunch', 'l', 0.32], ['🍎 Snack', 's', 0.09], ['🍽️ Dinner', 'd', 0.28]];
    return slots.map(function (s, i) { var key = (d || ld()) + ':' + i, m = pick(FOOD[s[1]], a, base * 3 + i * 7 + (sw[key] || 0)), want = kc * s[2], x = Math.max(0.6, Math.min(1.8, want / m[1]));
      return { i: i, key: key, slot: s[0], name: m[0], kcal: Math.round(m[1] * x / 10) * 10, prot: Math.round(m[2] * x), por: x < 0.85 ? 'smaller portion' : x > 1.25 ? (x > 1.55 ? 'double portion' : 'bigger portion') : 'normal portion', ingr: m[5] } });
  }
  function grocery(h, P) { var c = {}; for (var i = 0; i < 7; i++) menu(h, P, addD(ld(), i)).forEach(function (m) { m.ingr.split(',').forEach(function (x) { x = x.trim(); if (x) c[x] = (c[x] || 0) + 1 }) }); return Object.keys(c).sort().map(function (k) { return [k, c[k]] }) }

  // ---------- CSS ----------
  function css() { if (document.getElementById('hlcss')) return; var s = document.createElement('style'); s.id = 'hlcss';
    s.textContent = '.hlq{position:fixed;inset:0;z-index:9998;background:rgba(3,8,20,.92);display:flex;align-items:center;justify-content:center;padding:14px}.hlq>.card{max-width:540px;width:100%;margin:0;max-height:calc(100dvh - 28px);overflow:auto;text-align:left}' +
      '.hlq .hlimg{width:100%;aspect-ratio:16/7;object-fit:cover;border-radius:14px;display:block;margin-bottom:10px}.hlo{display:block;width:100%;text-align:left;margin:6px 0;padding:12px 14px;border-radius:14px;border:1px solid rgba(243,220,151,.28);background:rgba(255,255,255,.04);color:inherit;font:700 15px Montserrat,system-ui;cursor:pointer}.hlo.on{border-color:#ffd23f;background:rgba(255,210,63,.16)}' +
      '.hlbar{height:6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin:6px 0 10px}.hlbar i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#3ce6d2)}.hlsec{font:800 12px Montserrat;letter-spacing:.08em;color:#F3DC97;text-transform:uppercase}' +
      '.hlg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}.hlg .stat{margin:0;text-align:left}.hlg .stat b{display:block;font:800 22px Montserrat;color:#ffd23f}.hlg .stat small{color:#AFC0D8;font-weight:700}' +
      '.hlrow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}.hlrow:last-child{border-bottom:0}.hlrow .tx{flex:1;min-width:0}.hlrow small{display:block;color:#AFC0D8}' +
      '.hlck{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid rgba(243,220,151,.5);background:transparent;color:#F3DC97;font-weight:900;cursor:pointer}.hlck.on{background:#3ce6d2;border-color:#3ce6d2;color:#0b1f3a}' +
      '.hlwk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:8px 0}.hlwk div{border-radius:10px;padding:6px 3px;text-align:center;background:rgba(255,255,255,.05);font:700 11px Montserrat;border:1px solid transparent}.hlwk div.td{border-color:#ffd23f}.hlwk div span{display:block;font-size:18px}' +
      '.hlhero{position:relative;border-radius:16px;overflow:hidden;margin:-4px 0 10px}.hlhero img{width:100%;aspect-ratio:16/6;max-height:230px;object-fit:cover;display:block}.hlhero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(3,8,20,.85))}.hlhero .hlcap{position:absolute;z-index:1;left:14px;bottom:10px;right:14px;text-shadow:0 2px 8px #000;color:#fff;text-align:left}.hlhero .hlt{display:block;font:800 21px/1.2 Montserrat,system-ui}.hlhero .hls{display:block;font:700 13px/1.35 Montserrat,system-ui;color:#F3DC97;margin-top:2px}' +
      '.hlwat{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.hlwat button{width:30px;height:36px;border-radius:7px 7px 10px 10px;border:2px solid #4C8DFF;background:transparent;cursor:pointer;padding:0}.hlwat button.on{background:linear-gradient(0deg,#4C8DFF,#7fb0ff)}' +
      '.hlseg{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.hlseg::-webkit-scrollbar{display:none}.hlseg button{flex:none}.hlring{display:flex;gap:14px;align-items:center}.hlring svg{flex:none}' +
      '.hlwarn{border:2px solid #ff5a5f!important;background:rgba(255,90,95,.1)!important}.hlamber{border:1px solid #ff9f43!important;background:rgba(255,159,67,.08)!important}.hlchip{display:inline-block;border:1px solid rgba(243,220,151,.4);border-radius:999px;padding:6px 12px;margin:4px 4px 0 0;font:700 13px Montserrat;background:transparent;color:inherit;cursor:pointer}.hlchip.on{background:#ffd23f;color:#111827;border-color:#ffd23f}' +
      '.hlscale{display:flex;gap:4px}.hlscale button{flex:1;padding:8px 0;border-radius:10px;border:1px solid rgba(243,220,151,.3);background:transparent;color:inherit;font:800 14px Montserrat;cursor:pointer}.hlscale button.on{background:#ffd23f;color:#111827}' +
      '#hlmeter{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:6px;align-items:stretch;padding:8px max(10px,env(safe-area-inset-left));background:rgba(5,11,24,.96);border-top:1px solid rgba(60,230,210,.45);box-shadow:0 -8px 24px rgba(0,0,0,.35);backdrop-filter:blur(8px)}#hlmeter .hlmr{flex:none;background:none;border:0;padding:0;cursor:pointer}#hlmeter .hlmc{flex:1;min-width:0;text-align:left;border:1px solid rgba(243,220,151,.3);border-radius:12px;background:rgba(255,255,255,.04);color:#fff;padding:5px 8px;cursor:pointer;font:700 12px Montserrat,system-ui;line-height:1.25}#hlmeter .hlmc b{font-size:15px;color:#ffd23f}#hlmeter .hlmc.ok b{color:#3ce6d2}#hlmeter .hlmc small{display:block;color:#AFC0D8;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media (min-width:1000px){#hlmeter{left:50%;right:auto;transform:translateX(-50%);width:min(1100px,96vw);border:1px solid rgba(60,230,210,.45);border-radius:16px 16px 0 0;padding:10px 14px}#hlmeter .hlmc b{font-size:17px}}' +
      '@media (min-width:700px){.hlg{grid-template-columns:repeat(3,minmax(0,1fr))}}';
    document.head.appendChild(s) }
  var hero = function (img, t, s) { return '<div class="hlhero"><img alt="" src="' + IMG + img + '.jpg"><div class="hlcap"><span class="hlt">' + t + '</span>' + (s ? '<span class="hls">' + s + '</span>' : '') + '</div></div>' };

  // ---------- consent + check-up ----------
  function consent(D, k, then) {
    css(); var h = H(D), o = document.createElement('div'); o.className = 'hlq ob-wel'; document.body.appendChild(o);
    o.innerHTML = '<div class="card"><img class="hlimg" alt="" src="' + IMG + 'cat_health.jpg"><div class="h2">🔒 Your health data, your choice</div><p class="sub">To build your plan, the Planner keeps your health answers (body, health conditions, food and habits) in your private account. Your advisor does not see your health answers.</p>' +
      '<div style="line-height:1.7;margin:8px 0">✅ Used only to build and adjust your plan<br>✅ Never used for ads or shared<br>✅ Export or delete it any time in Health › Profile<br>✅ Sensitive questions say why we ask; optional ones can be skipped</div>' +
      '<p class="sub" style="font-size:12px">A general fitness and wellness companion for adults, not a medical device. It does not diagnose or treat. If you have a health condition, check your plan with your doctor. Read the <a href="/planner/privacy/#health" target="_blank" rel="noopener">privacy policy</a> and <a href="/planner/terms/#health" target="_blank" rel="noopener">terms</a>.</p>' +
      '<label class="row" style="gap:8px;align-items:flex-start;margin:10px 0"><input type="checkbox" id="hlc1" style="margin-top:3px"> <span>I agree that my health answers are stored and used to build my plan.</span></label>' +
      '<div class="sub" id="hlcm" style="color:#ff9f43;min-height:16px"></div><button class="btn full" id="hlcy">Agree and start</button><button class="btn ghost full sm" id="hlcn" style="margin-top:8px">Not now</button></div>';
    o.querySelector('#hlcn').onclick = function () { o.remove(); k.go('health') };
    o.querySelector('#hlcy').onclick = function () { if (!o.querySelector('#hlc1').checked) { o.querySelector('#hlcm').textContent = 'Tick the box to agree, or tap Not now.'; return } h.consent = { at: new Date().toISOString(), v: CONSENT_V }; k.save(); o.remove(); then() };
  }
  function test(D, k, from, only) {
    css(); var h = H(D); if (!h.consent) { consent(D, k, function () { test(D, k, from, only) }); return }
    var A = h.a, L = function () { var l = qs(A); return only ? l.filter(function (q) { return only.indexOf(q[0]) >= 0 }) : l }, i = from != null ? from : Math.min(h.qi || 0, L().length - 1);
    document.querySelectorAll('.hlq').forEach(function (x) { x.remove() });
    var o = document.createElement('div'); o.className = 'hlq ob-wel'; document.body.appendChild(o);
    var escK = function (e) { if (e.key === 'Escape') close() }; document.addEventListener('keydown', escK);
    function close() { o.remove(); document.removeEventListener('keydown', escK); k.go('health') }
    function draw() {
      var LL = L(); if (i >= LL.length) { finish(); return }
      var q = LL[i], v = A[q[0]], x = q[5] || {}, opts = (q[4] || []).filter(function (op) { return !op[2] || op[2] === A.sex });
      var hh = '<img class="hlimg" alt="" src="' + IMG + (PICS[q[1]] || 'cat_health') + '.jpg"><div class="hlsec">' + q[1] + ' · ' + (i + 1) + ' of ' + LL.length + '</div><div class="hlbar"><i style="width:' + Math.round(i / LL.length * 100) + '%"></i></div><div class="h2" style="margin:4px 0 6px">' + esc(q[2]) + '</div>' + (x.why ? '<p class="sub" style="font-size:12.5px;margin:0 0 6px">ℹ️ ' + esc(x.why) + '</p>' : '');
      if (q[3] === 'one' || q[3] === 'multi') hh += opts.map(function (op) { var on = q[3] === 'multi' ? (v || []).indexOf(op[0]) >= 0 : v === op[0]; return '<button type="button" class="hlo' + (on ? ' on' : '') + '" data-hv="' + esc(op[0]) + '">' + esc(op[1]) + '</button>' }).join('');
      else if (q[3] === 'ht') { if (imp(h)) { var fi = v ? E().U.cmToFtIn(v) : ['', '']; hh += '<div class="row" style="gap:8px;align-items:center"><input class="in" id="hlft" type="number" inputmode="numeric" placeholder="5" value="' + fi[0] + '" style="flex:1;margin:0"><b>ft</b><input class="in" id="hlinch" type="number" inputmode="numeric" placeholder="9" value="' + fi[1] + '" style="flex:1;margin:0"><b>in</b></div>' } else hh += '<div class="row" style="gap:8px;align-items:center"><input class="in" id="hlin" type="number" inputmode="numeric" placeholder="e.g. 172" value="' + (v || '') + '" style="flex:1;margin:0"><b>cm</b></div>' }
      else if (q[3] === 'wt') hh += '<div class="row" style="gap:8px;align-items:center"><input class="in" id="hlin" type="number" inputmode="decimal" step="0.1" placeholder="' + (imp(h) ? 'e.g. 180' : 'e.g. 82') + '" value="' + (v ? (imp(h) ? E().U.kgToLb(v) : v) : '') + '" style="flex:1;margin:0"><b>' + (imp(h) ? 'lb' : 'kg') + '</b></div>';
      else if (q[3] === 'num') hh += '<div class="row" style="gap:8px;align-items:center"><input class="in" id="hlin" type="number" inputmode="decimal" min="' + x.min + '" max="' + x.max + '" placeholder="' + esc(x.ph || '') + '" value="' + (v != null ? esc(v) : '') + '" style="flex:1;margin:0"><b>' + esc(x.unit || '') + '</b></div>';
      else if (q[3] === 'time') hh += '<input class="in" id="hlin" type="time" value="' + esc(v || x.def || '07:00') + '">';
      else hh += '<input class="in" id="hlin" type="text" maxlength="120" placeholder="' + esc(x.ph || '') + '" value="' + esc(v || '') + '">';
      hh += '<div class="sub" id="hlmsg" style="color:#ff9f43;min-height:18px"></div><div class="row" style="gap:8px;margin-top:6px">' + (i > 0 ? '<button class="btn ghost" id="hlbk" style="flex:none">‹ Back</button>' : '') + '<button class="btn" id="hlnx" style="flex:1">' + (i === LL.length - 1 ? (only ? 'Save ›' : 'See my plan ›') : 'Next ›') + '</button></div>' +
        (x.opt ? '<button class="btn ghost full sm" id="hlsk" style="margin-top:6px">Skip this one</button>' : '') +
        '<div class="row" style="justify-content:space-between;margin-top:8px"><small class="sub">💾 Saved as you go</small><a href="#" id="hlx" style="color:#9FB2CF;font:700 12px Montserrat">Later (Esc)</a></div>' +
        '<p class="sub" style="font-size:11px;margin-top:8px">Wellness guidance for adults, not medical advice.</p>';
      o.innerHTML = '<div class="card" data-qk="' + q[0] + '">' + hh + '</div>';
      var msg = o.querySelector('#hlmsg'), inp = o.querySelector('#hlin');
      var next = function () { i++; if (!only) h.qi = i; k.save(); if (q[0] === 'now' && (A.now || []).some(function (z) { return z !== 'none' })) { urgent(); return } draw() };
      [].forEach.call(o.querySelectorAll('[data-hv]'), function (b) { b.onclick = function () {
        var raw = b.getAttribute('data-hv'), op = opts.filter(function (p) { return String(p[0]) === raw })[0], val = op ? op[0] : raw;
        if (q[3] === 'multi') { var arr = (A[q[0]] || []).slice(), j = arr.indexOf(val); if (val === 'none') arr = j >= 0 ? [] : ['none']; else { arr = arr.filter(function (z) { return z !== 'none' }); if (j >= 0) arr.splice(j, 1); else arr.push(val) } A[q[0]] = arr; k.save(); draw() }
        else { A[q[0]] = val; next() } } });
      if (inp) { inp.focus(); inp.onkeydown = function (e) { if (e.key === 'Enter') o.querySelector('#hlnx').click() } }
      o.querySelector('#hlnx').onclick = function () {
        if (q[3] === 'ht') { var cm = imp(h) ? E().U.ftInToCm(o.querySelector('#hlft').value, o.querySelector('#hlinch').value) : +inp.value; if (!cm || cm < 120 || cm > 230) { msg.textContent = 'Please enter your height' + (imp(h) ? ' (4 ft to 7 ft 6 in).' : ' between 120 and 230 cm.'); return } A.ht = cm }
        else if (q[3] === 'wt') { var t = inp.value.trim(); if (!t && x.opt) { delete A[q[0]] } else { var kg = imp(h) ? E().U.lbToKg(+t) : +t; if (!kg || kg < 30 || kg > 300) { msg.textContent = 'Please enter a weight between ' + (imp(h) ? '66 and 660 lb.' : '30 and 300 kg.'); return } A[q[0]] = Math.round(kg * 10) / 10 } }
        else if (q[3] === 'num') { var t2 = inp.value.trim(); if (!t2 && x.opt) delete A[q[0]]; else { var n = +t2; if (!t2 || isNaN(n) || n < x.min || n > x.max) { msg.textContent = 'Please enter a number between ' + x.min + ' and ' + x.max + ' ' + (x.unit || '') + '.'; return } A[q[0]] = n } }
        else if (inp) A[q[0]] = inp.value.trim();
        else if (q[3] === 'one' && A[q[0]] == null) { msg.textContent = 'Pick one to continue.'; return }
        else if (q[3] === 'multi' && !(A[q[0]] || []).length && !x.opt) { msg.textContent = 'Tick at least one.'; return }
        next() };
      var sk = o.querySelector('#hlsk'); if (sk) sk.onclick = function () { delete A[q[0]]; next() };
      var bk = o.querySelector('#hlbk'); if (bk) bk.onclick = function () { i--; if (!only) h.qi = i; draw() };
      o.querySelector('#hlx').onclick = function (e) { e.preventDefault(); close() };
    }
    function urgent() { logSafety(h); k.save(); document.removeEventListener('keydown', escK);
      o.innerHTML = '<div class="card hlwarn"><div class="h2">🚨 Please get help now</div><p>The signs you ticked can be serious. <b>Stop any activity.</b></p><p style="font-size:18px;line-height:1.6">📞 UAE ambulance: <a href="tel:998" style="color:#ffd23f;font-weight:900">998</a><br>📞 Elsewhere: your local emergency number</p><p class="sub">If you are not in danger right now, still speak to a doctor today. Your health coaching is paused until you tell us the warning signs have been checked.</p><button class="btn ghost full" id="hlok">Close</button></div>';
      o.querySelector('#hlok').onclick = function () { o.remove(); k.go('health') } }
    function finish() {
      var first = !h.done; h.done = 1; h.v2 = 1; h.qi = 0; h.at = h.at || ld(); h.upd = ld();
      var P = all(h); logSafety(h); var sc = score(A); h.score = (h.score || []).concat([[ld(), sc]]).slice(-24);
      if (+A.wt) { if (!h.wl.length || h.wl[h.wl.length - 1][0] !== ld()) h.wl.push([ld(), +A.wt]); else h.wl[h.wl.length - 1][1] = +A.wt }
      h.plan = { v: ((h.plan && h.plan.v) || 0) + 1, at: ld(), kcal: P.B ? P.B.kcal : null, steps: P.st.goal, wo: P.wo, by: P.G.by, target: P.G.target, safety: P.S.cls, accepted: false };
      h.plans = (h.plans || []).concat([h.plan]).slice(-30);
      if (first || !h.rem.q) h.rem = { on: 1, water: 1, walk: 1, wo: 1, sleep: 1, wt: 1, q: { on: 1, from: '22:30', to: '07:00' }, priv: 0 };
      k.save(); document.removeEventListener('keydown', escK); review0(P, sc);
    }
    function review0(P, sc) {   // the roadmap, for the member to review and accept
      var lv = lvOf(sc), G = P.G;
      o.innerHTML = '<div class="card"><img class="hlimg" alt="" src="' + IMG + 'health_3.jpg"><div class="hlsec">Your roadmap · plan v' + h.plan.v + '</div><div class="h2" style="margin:4px 0">' + LV[lv][0] + ' ' + LV[lv][1] + ' · habit score ' + sc + '/100</div>' +
        safetyBox(P.S) +
        '<div style="line-height:1.75;margin:8px 0">' + (P.B && !P.hideKcal ? '🔥 About <b>' + f(P.B.kcal) + ' kcal</b> a day (estimate), ' + P.B.prot + ' g protein<br>' : P.B ? '🥗 Balanced plates, no calorie counting<br>' : '') + '👟 <b>' + f(P.st.today) + ' steps</b> to start, building to ' + f(P.st.goal) + '<br>💪 <b>' + P.wo + ' sessions</b> a week, ' + (+A.mins || 30) + ' min<br>💧 ' + (P.B ? P.B.glasses + ' glasses of water' : 'Water through the day') + ' · 😴 ' + P.sleepH + ' h sleep, bed at ' + P.bed + '<br>' +
        (G.target ? '🎯 <b>' + W(h, G.target) + ' around ' + nice(G.by) + '</b> at about ' + G.rate.toFixed(2).replace(/0$/, '') + ' kg a week (estimate, not a promise)' : '') + '</div>' +
        G.msgs.map(function (m) { return '<p class="sub" style="color:#ff9f43">⚠️ ' + esc(m) + '</p>' }).join('') +
        '<button class="btn full" id="hlacc">✅ Accept my plan</button><button class="btn ghost full sm" id="hlchg" style="margin-top:8px">✏️ Change my answers</button></div>';
      o.querySelector('#hlacc').onclick = function () { h.plan.accepted = true; goals(D, h, P); k.save(); o.remove(); if (window.FX && FX.win) FX.win('Your health plan is ready 💪', 'Plan v' + h.plan.v); k.go('health') };
      o.querySelector('#hlchg').onclick = function () { i = 0; only = null; draw() };
    }
    if (from == null && h.done && !only) i = 0;
    draw();
  }
  function logSafety(h) { var S = E().safety(h.a), last = h.safetyLog.filter(function (x) { return x.cls !== 'event' }).slice(-1)[0]; if (!last || last.cls !== S.cls || last.reasons.join('|') !== S.reasons.join('|')) { h.safetyLog.push({ at: new Date().toISOString(), v: S.v, cls: S.cls, reasons: S.reasons }); h.safetyLog = h.safetyLog.slice(-50) } }
  function safetyBox(S) {
    if (S.cls === 'standard') return '<p class="sub">🟢 Safety check: no concerns found from your answers. (This is a screen, not medical clearance.)</p>';
    var t = { urgent: ['hlwarn', '🚨 Coaching paused: please get urgent help (UAE ambulance 998).'], assess: ['hlamber', '🩺 Please see a doctor before the paused parts of your plan. Until then you get gentle walking, mobility, sleep and food quality.'], modified: ['hlamber', '🟠 Your plan is adjusted for what you told us.'] }[S.cls];
    return '<div class="stat ' + t[0] + '" style="text-align:left;margin:8px 0"><b style="font-size:14px;color:inherit">' + t[1] + '</b><div class="sub" style="font-size:12px;margin-top:4px">' + S.reasons.filter(function (r) { return r.indexOf('not answered') < 0 }).map(esc).join(' · ') + '</div></div>';
  }
  // health goals go into Goals too
  function goals(D, h, P) {
    D.goals = D.goals || []; var G = P.G, mk = function (id, text, by) { var g = D.goals.filter(function (x) { return x.id === id })[0]; if (!g) { g = { id: id, typeSet: 1, type: 'per', cat: 'health', at: ld() }; D.goals.push(g) } g.text = text; g.by = by; g.health = 1 };
    var hg = h.goals = h.goals || {}; hg.primary = h.a.goal; hg.secondary = h.a.goal2 || []; if (!hg.status || hg.status === 'complete') hg.status = 'active';
    if (G.target && !P.S.block.weightGoal) mk('hg_wt', (G.target < +h.a.wt ? 'Reach ' : 'Build up to ') + W(h, G.target) + ' by ' + nice(G.by), G.by); else D.goals = D.goals.filter(function (x) { return x.id !== 'hg_wt' });
    var wks = Math.max(0, Math.ceil((P.st.goal - P.st.start) / 1000)); mk('hg_steps', 'Walk ' + f(P.st.goal) + ' steps a day by ' + nice(addD(ld(), wks * 7 + 7)), addD(ld(), wks * 7 + 7));
    mk('hg_wo', 'Train ' + P.wo + ' times a week for 12 weeks, to ' + nice(addD(ld(), 84)), addD(ld(), 84));
  }

  // ---------- workout player ----------
  function player(D, k, dp) {
    css(); var h = H(D), td = ld(), lg = h.log[td] = h.log[td] || {}, ex = dp.ex, j = 0, done = lg.sets || {}, timer = null;
    var o = document.createElement('div'); o.className = 'hlq ob-wel'; document.body.appendChild(o);
    var stop = function () { if (timer) { clearInterval(timer); timer = null } };
    function draw() {
      stop(); if (j >= ex.length) return end();
      var id = ex[j][0], x = X[id], last = (h.sx[id] || []).slice(-1)[0], pr = E().progress(last), nSets = x[1] === 'str' || x[1] === 'core' ? (+String(ex[j][1]).split(' ')[0] || 3) : 1, ds = done[id] || 0;
      o.innerHTML = '<div class="card"><div class="hlsec">' + esc(dp.t) + ' · ' + (j + 1) + ' of ' + ex.length + '</div><div class="hlbar"><i style="width:' + Math.round(j / ex.length * 100) + '%"></i></div>' +
        '<div class="h2" style="margin:4px 0">' + esc(x[0]) + '</div><div class="sub"><b>' + esc(ex[j][1]) + '</b> · ' + esc(x[6]) + '</div>' +
        '<p style="margin:8px 0">' + esc(x[4]) + '</p><p class="sub" style="font-size:12.5px">⚠️ Common mistake: ' + esc(x[5]) + '</p>' + (pr ? '<p class="sub" style="font-size:12.5px">📈 ' + esc(pr.txt) + '</p>' : '') +
        '<div class="lbl">' + (nSets > 1 ? 'Sets done' : 'Done') + '</div><div class="row" style="gap:6px;flex-wrap:wrap">' + Array.apply(null, Array(nSets)).map(function (_, s) { return '<button class="hlck' + (s < ds ? ' on' : '') + '" data-st="' + (s + 1) + '">' + (s < ds ? '✓' : s + 1) + '</button>' }).join('') + '</div>' +
        '<div id="hlrt" class="sub" style="font:800 20px Montserrat;margin:10px 0;min-height:26px"></div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ghost sm" id="hlr60" style="flex:1">⏱️ Rest 60 s</button><button class="btn ghost sm" id="hlr90" style="flex:1">⏱️ Rest 90 s</button>' + (x[7] ? '<button class="btn ghost sm" id="hlsw" style="flex:1">🔄 Easier option</button>' : '') + '</div>' +
        '<div class="row" style="gap:8px;margin-top:10px">' + (j > 0 ? '<button class="btn ghost" id="hlpv" style="flex:none">‹</button>' : '') + '<button class="btn" id="hlnx2" style="flex:1">' + (j === ex.length - 1 ? 'Finish ›' : 'Next exercise ›') + '</button></div>' +
        '<div class="row" style="justify-content:space-between;margin-top:8px"><a href="#" id="hlpain" style="color:#ff9f43;font:700 12px Montserrat">🤕 It hurts: stop</a><a href="#" id="hlps" style="color:#9FB2CF;font:700 12px Montserrat">Pause and close</a></div></div>';
      [].forEach.call(o.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { var s = +b.getAttribute('data-st'); done[id] = (done[id] || 0) === s ? s - 1 : s; lg.sets = done; k.save(); draw(); if (done[id] >= s && s < nSets) rest(60) } });
      o.querySelector('#hlr60').onclick = function () { rest(60) }; o.querySelector('#hlr90').onclick = function () { rest(90) };
      var sw = o.querySelector('#hlsw'); if (sw) sw.onclick = function () { ex[j] = [x[7], ex[j][1]]; draw() };
      var pv = o.querySelector('#hlpv'); if (pv) pv.onclick = function () { j--; draw() };
      o.querySelector('#hlnx2').onclick = function () { j++; draw() };
      o.querySelector('#hlps').onclick = function (e) { e.preventDefault(); stop(); o.remove(); k.go('health') };
      o.querySelector('#hlpain').onclick = function (e) { e.preventDefault(); stop(); lg.pain = 1; lg.ci = Object.assign(lg.ci || {}, { pain: 1 }); (h.sx[id] = h.sx[id] || []).push({ d: td, pain: 1 }); h.safetyLog.push({ at: new Date().toISOString(), v: E().SAFETY_VERSION, cls: 'event', reasons: ['Pain reported during ' + x[0]] }); k.save();
        o.innerHTML = '<div class="card hlamber"><div class="h2">🤕 Stop for today</div><p>Rest and don\'t push through pain. Your plan won\'t increase until you feel better.</p><p class="sub">Sharp pain, swelling, or pain lasting more than a few days: see a doctor or physiotherapist. Chest pain, severe breathlessness or fainting: call 998.</p><button class="btn full" id="hlok">OK</button></div>';
        o.querySelector('#hlok').onclick = function () { o.remove(); k.go('health') } };
    }
    function rest(s) { stop(); var el = o.querySelector('#hlrt'), t = s; var tk = function () { if (!el) return; el.textContent = t > 0 ? '⏱️ Rest ' + t + ' s' : '✅ Go!'; if (t-- <= 0) stop() }; tk(); timer = setInterval(tk, 1000) }
    function end() {
      o.innerHTML = '<div class="card" style="text-align:center"><div style="font-size:44px">💪</div><div class="h2">Session done</div><p class="sub">How hard did it feel? (1 very easy · 10 maximum)</p><div class="hlscale">' + [3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button data-rpe="' + n + '">' + n + '</button>' }).join('') + '</div><label class="row" style="gap:8px;margin:12px 0;justify-content:center"><input type="checkbox" id="hlpn"> I had pain</label><button class="btn full" id="hlfin" disabled>Save</button></div>';
      var rpe = null; [].forEach.call(o.querySelectorAll('[data-rpe]'), function (b) { b.onclick = function () { rpe = +b.getAttribute('data-rpe'); [].forEach.call(o.querySelectorAll('[data-rpe]'), function (z) { z.classList.toggle('on', z === b) }); o.querySelector('#hlfin').disabled = false } });
      o.querySelector('#hlfin').onclick = function () { var pn = o.querySelector('#hlpn').checked; lg.wdone = 1; lg.rpe = rpe; if (pn) { lg.pain = 1; lg.ci = Object.assign(lg.ci || {}, { pain: 1 }) } ex.forEach(function (e) { (h.sx[e[0]] = h.sx[e[0]] || []).push({ d: td, rpe: rpe, pain: pn ? 1 : 0 }); h.sx[e[0]] = h.sx[e[0]].slice(-20) }); k.save(); o.remove(); if (window.FX && FX.win) FX.win('Workout done 💪', dp.t + ' · effort ' + rpe + '/10'); k.go('health') };
    }
    draw();
  }

  // ---------- reminders (respect quiet hours; private previews hide health details; no guilt wording) ----------
  function remTimes(h, P) {
    var a = h.a, r = h.rem || {}, out = []; if (!r.on || P.S.cls === 'urgent') return out;
    if (r.water) ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].forEach(function (t, i) { out.push([t, 'water' + i, '💧 Water time', 'A glass of water now.']) });
    if (r.walk) { out.push(['13:30', 'walk', '🚶 Walk break', 'A 10-minute walk after lunch helps you reach ' + f(P.st.today) + ' steps.']); out.push(['19:30', 'walk2', '👟 Steps check', 'Log your steps; an evening walk closes any gap.']) }
    var dp = dayPlan(a, P); if (r.wo && dp && dp.k !== 'rest') out.push([a.wtime || '18:30', 'wo', '💪 Your session', dp.t + ' is ready when you are.']);
    if (r.sleep) { var b = P.bed.split(':'), m = (+b[0] * 60 + +b[1] - 30 + 1440) % 1440; out.push([pad(Math.floor(m / 60)) + ':' + pad(m % 60), 'sleep', '😴 Wind down', 'Screens off soon: bed at ' + P.bed + '.']) }
    if (r.wt && new Date().getDay() === 1) out.push(['08:00', 'wt', '⚖️ Monday check-in', 'Weigh in before breakfast if you track weight.']);
    return out;
  }
  var tickOn = 0;
  function tick(D, go) {
    if (tickOn) return; tickOn = 1;
    setInterval(function () { try {
      if (!D || !D.health || !D.health.done || !window.PLNOTE) return; var h = D.health, P = all(h), now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), s = h.sent = h.sent || {};
      if (s.d !== ld()) h.sent = s = { d: ld() };
      remTimes(h, P).forEach(function (x) { if (x[0] <= hm && !s[x[1]] && hm < addMin(x[0], 45) && !E().quiet(hm, h.rem.q)) { s[x[1]] = 1; var pv = h.rem.priv; PLNOTE(pv ? '💚 Health reminder' : x[2], pv ? 'Open the Planner to see it.' : x[3], { remind: 1, tab: 'health', act: function () { go('health') } }) } });
    } catch (e) {} }, 60000);
  }
  // health reminders for today and tomorrow, sent by the server as notifications even when the app is closed (Sam, 12 Dec 2026)
  function pushList(D) {
    try { if (!D || !D.health || !D.health.done) return []; var h = D.health, P = all(h), out = [];
      [0, 1].forEach(function (d) { var dt = new Date(); dt.setDate(dt.getDate() + d); var ds = ld(dt), mon = dt.getDay() === 1;
        remTimes(h, P).forEach(function (x) { if (x[1] === 'wt' && !mon) return; if (E().quiet(x[0], h.rem.q)) return; var pv = h.rem.priv;
          out.push({ id: 'h_' + x[1] + '_' + ds, at: new Date(ds + 'T' + x[0] + ':00').getTime(), title: pv ? '💚 Health reminder' : x[2], body: pv ? 'Open the Planner to see it.' : x[3], tab: 'health' }) }) });
      return out } catch (e) { return [] }
  }
  function addMin(t, n) { var m = Math.min(1439, +t.split(':')[0] * 60 + +t.split(':')[1] + n); return pad(Math.floor(m / 60)) + ':' + pad(m % 60) }
  function calSync(D, h, P) {
    var a = h.a; D.cal = (D.cal || []).filter(function (e) { return String(e.id || '').indexOf('hl_') !== 0 }); var until = addD(ld(), 365), t0 = ld();
    week(a, P).forEach(function (p) { if (p.k === 'rest') return; var diff = (p.day - new Date().getDay() + 7) % 7; D.cal.push({ id: 'hl_w' + p.day, date: addD(t0, diff), time: a.wtime || '18:30', title: p.t + ' (' + (+a.mins || 30) + ' min)', done: false, remind: 1, rep: 'w', until: until, dl: {} }) });
    D.cal.push({ id: 'hl_walk', date: t0, time: '13:30', title: '🚶 10-minute walk after lunch', done: false, remind: 1, rep: 'd', until: until, dl: {} });
    var b = P.bed.split(':'), m = (+b[0] * 60 + +b[1] - 30 + 1440) % 1440; D.cal.push({ id: 'hl_sleep', date: t0, time: pad(Math.floor(m / 60)) + ':' + pad(m % 60), title: '😴 Wind down, bed at ' + P.bed, done: false, remind: 1, rep: 'd', until: until, dl: {} });
    h.calOn = 1;
  }

  // ---------- charts ----------
  function line(pts, col, unit, target) {
    if (pts.length < 2) return '<p class="sub">Log your weight on a few mornings to see your trend line.</p>';
    var Wd = 320, Hh = 130, ys = pts.map(function (p) { return p[1] }).concat(target ? [target] : []), mn = Math.min.apply(0, ys), mx = Math.max.apply(0, ys); if (mx - mn < 2) { mn -= 1; mx += 1 }
    var X2 = function (i) { return 10 + i * (Wd - 20) / (pts.length - 1) }, Y = function (v) { return 12 + (mx - v) / (mx - mn) * (Hh - 32) };
    var av = pts.map(function (p, i) { var s = pts.slice(Math.max(0, i - 6), i + 1); return s.reduce(function (t, x) { return t + x[1] }, 0) / s.length });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X2(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1) }).join(' '), d2 = av.map(function (v, i) { return (i ? 'L' : 'M') + X2(i).toFixed(1) + ' ' + Y(v).toFixed(1) }).join(' ');
    return '<svg viewBox="0 0 ' + Wd + ' ' + Hh + '" style="width:100%;height:auto">' + (target ? '<line x1="8" x2="' + (Wd - 6) + '" y1="' + Y(target) + '" y2="' + Y(target) + '" stroke="#3ce6d2" stroke-dasharray="4 4"/>' : '') +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-opacity=".35" stroke-width="2"/>' + pts.map(function (p, i) { return '<circle cx="' + X2(i) + '" cy="' + Y(p[1]) + '" r="2.5" fill="' + col + '" fill-opacity=".5"/>' }).join('') + '<path d="' + d2 + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>' +
      '<text x="' + X2(0) + '" y="' + (Hh - 4) + '" font-size="10" fill="#9FB2CF">' + p0(pts[0][0]) + '</text><text x="' + X2(pts.length - 1) + '" y="' + (Hh - 4) + '" font-size="10" fill="#9FB2CF" text-anchor="end">' + p0(pts[pts.length - 1][0]) + ' · trend ' + (Math.round(av[av.length - 1] * 10) / 10) + ' ' + unit + '</text></svg><small class="sub">Bold line = 7-day average (single days go up and down). Dashed = target.</small>';
  }
  function bars(days, goal) {
    var Wd = 320, Hh = 110, mx = Math.max(goal, Math.max.apply(0, days.map(function (x) { return x[1] || 0 }))) * 1.1, bw = (Wd - 20) / days.length, gy = 10 + (1 - goal / mx) * (Hh - 30);
    return '<svg viewBox="0 0 ' + Wd + ' ' + Hh + '" style="width:100%;height:auto"><line x1="8" x2="' + (Wd - 6) + '" y1="' + gy + '" y2="' + gy + '" stroke="#ffd23f" stroke-dasharray="4 4"/>' + days.map(function (x, i) { var v = x[1] || 0, bh = v / mx * (Hh - 30); return '<rect x="' + (12 + i * bw) + '" y="' + (Hh - 20 - bh) + '" width="' + (bw - 8) + '" height="' + Math.max(1, bh) + '" rx="4" fill="' + (v >= goal ? '#3ce6d2' : '#4C8DFF') + '"/><text x="' + (12 + i * bw + (bw - 8) / 2) + '" y="' + (Hh - 6) + '" font-size="10" fill="#9FB2CF" text-anchor="middle">' + DAYS[new Date(x[0] + 'T12:00:00').getDay()] + '</text>' }).join('') + '</svg>';
  }
  function ring(pct, lab) { var r = 34, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct)); return '<svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label="' + lab + ' progress"><circle cx="42" cy="42" r="' + r + '" stroke="rgba(255,255,255,.12)" stroke-width="8" fill="none"/><circle cx="42" cy="42" r="' + r + '" stroke="#ffd23f" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="' + (c * p / 100) + ' ' + c + '" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="16" font-weight="800" fill="#ffd23f">' + lab + '</text></svg>' }

  // ---------- weekly review ----------
  function weekly(h, P) {
    var age = Math.floor((new Date(ld() + 'T12:00:00') - new Date((h.at || ld()) + 'T12:00:00')) / 864e5);
    if (age < 7) { var st0 = E().weekStats(h, ld(), [], P.st.today, P.B ? P.B.glasses : 8); return { st: st0, tr: { change: null }, status: 'new', msg: 'Your first weekly review comes on ' + nice(addD(h.at || ld(), 7)) + '. Until then, log your steps, water, meals and workouts each day.', prop: null } }
    var end = addD(ld(), -1), planDays = week(h.a, P).filter(function (p) { return p.k !== 'rest' && p.k !== 'walk' }).map(function (p) { return p.day });
    var rv = E().review(h, { end: end, planDays: planDays, stepT: P.st.today, glasses: P.B ? P.B.glasses : 8, goal: h.a.goal, rate: P.G.rate || 0, S: P.S, stall: h.stall || 0 });
    var wkKey = addD(end, -((new Date(end + 'T12:00:00').getDay() + 6) % 7));   // the Monday of that week, reviewed once
    h.rvs = h.rvs || {}; if (!h.rvs[wkKey] && Object.keys(h.log).length >= 5) { h.rvs[wkKey] = rv.status; h.stall = rv.status === 'watch' || rv.status === 'adjust' ? (h.stall || 0) + 1 : 0 }
    return rv;
  }
  function applyProp(h, p) { var c = p.change || {}; if (c.wo) h.mod.wo = (h.mod.wo || 0) + c.wo; if (c.stepGrow) h.mod.stepGrow = c.stepGrow; if (c.steps) h.mod.steps = (h.mod.steps || 0) + c.steps; if (c.kcal) h.mod.kcal = (h.mod.kcal || 0) + c.kcal; h.stall = 0 }
  var chTxt = function (c) { var o = []; if (c.wo) o.push(c.wo < 0 ? 'one session fewer a week' : 'one more session a week'); if (c.stepGrow) o.push('step target grows ' + f(c.stepGrow) + ' a week'); if (c.steps) o.push('+' + f(c.steps) + ' steps a day'); if (c.kcal) o.push('+' + c.kcal + ' kcal a day'); return o.join(', ') || 'no change' };



  // ---------- 👟 automatic steps from Apple Health (an Apple Shortcuts automation sends today's steps with the member's private key) ----------
  var STEPAPI = '/api/pl/steps', lastSync = 0;
  function stepSync(D, k, force) {
    var S = k.S || window.__plS; if (!S || !S.t || !D.health || (!force && Date.now() - lastSync < 120000)) return; lastSync = Date.now();
    fetch(STEPAPI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S.t }) }).then(function (r) { return r.json() }).then(function (j) {
      if (!j || !j.ok) return; var h = D.health, ch = false; if (!!h.stepAuto !== !!j.on) { h.stepAuto = j.on ? 1 : 0; ch = true }
      (j.days || []).forEach(function (x) { var l = h.log[x[0]] = h.log[x[0]] || {}; if ((+x[1] || 0) > (l.steps || 0)) { l.steps = +x[1]; l.auto = 1; ch = true } });
      h.stepSyncAt = new Date().toISOString(); if (ch) { k.save(); if (window.PLTAB && PLTAB() === 'health' && !document.querySelector('.hlq')) k.go('health') }
    }).catch(function () {});
  }
  function stepSetup(D, k, h) {
    var S = k.S || window.__plS, o = document.createElement('div'); o.className = 'hlq ob-wel'; document.body.appendChild(o);
    o.innerHTML = '<div class="card"><div class="h2">📲 Automatic steps from your iPhone</div><p class="sub">Getting your private link…</p></div>';
    fetch(STEPAPI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S && S.t, act: 'key' }) }).then(function (r) { return r.json() }).then(function (j) {
      if (!j || !j.ok) { o.querySelector('.sub').textContent = 'Could not set it up right now. Check your connection and try again.'; return }
      var url = location.origin + STEPAPI + '?k=' + j.k + '&steps=';
      h.stepAuto = 1; k.save();
      o.innerHTML = '<div class="card"><div class="h2">📲 Automatic steps from your iPhone</div><p class="sub">Your iPhone (and Apple Watch) already count your steps in the Health app, on the road and on the treadmill, whenever the phone or watch is on you. This sends that number to your Planner by itself, a few times a day.</p>' +
        '<div class="lbl">1 · Your private link (keep it to yourself)</div><div class="row" style="gap:6px"><input class="in" id="hlsu" readonly value="' + esc(url) + '" style="flex:1;margin:0;font-size:12px"><button class="btn sm" id="hlsc" style="flex:none">Copy</button></div>' +
        '<div class="lbl" style="margin-top:10px">2 · Make the automation (2 minutes, once)</div><ol style="line-height:1.65;padding-left:20px;margin:6px 0">' +
        '<li>Open the <b>Shortcuts</b> app › <b>Automation</b> › <b>+</b> › <b>Time of Day</b>. Pick <b>9:00 PM</b>, <b>Daily</b>, and <b>Run Immediately</b>. Tap Next › <b>New Blank Automation</b>.</li>' +
        '<li>Add <b>Find Health Samples</b>: Type <b>Steps</b>, add the filter <b>Start Date is Today</b>, and set <b>Group By: Day</b>.</li>' +
        '<li>Add <b>Calculate Statistics</b>: <b>Sum</b> of the Health Samples.</li>' +
        '<li>Add <b>Get Contents of URL</b>. Paste your link, then put the <b>Statistics</b> result right after <b>steps=</b>.</li>' +
        '<li>Tap Done. The first time, allow Shortcuts to read Health and to connect to planner.samsuryarealty.com.</li></ol>' +
        '<p class="sub" style="font-size:12.5px">Tip: duplicate it for 1:00 PM and 6:00 PM so your meter moves during the day. If the number looks double your Health app (phone and watch both counted), add the filter <b>Source is</b> your Apple Watch, or your iPhone if you have no watch.</p>' +
        '<p class="sub" style="font-size:12.5px">Android: automatic steps come with the Play Store app. Until then, type your steps from Google Fit or Samsung Health.</p>' +
        '<button class="btn full" id="hlsok">Done</button></div>';
      o.querySelector('#hlsc').onclick = function () { var i = o.querySelector('#hlsu'); i.select(); try { navigator.clipboard.writeText(i.value) } catch (e) { document.execCommand('copy') } this.textContent = 'Copied ✓' };
      o.querySelector('#hlsok').onclick = function () { o.remove(); k.go('health') };
    }).catch(function () { o.querySelector('.sub').textContent = 'No connection. Try again.' });
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove() } });
  }

  // ---------- 💚 Health meter: the health goal as a ring, this week's targets, and a dock at the bottom of the Health section ----------
  function wkNums(h, P) {
    var td = ld(), dw = new Date(td + 'T12:00:00').getDay(), mon = addD(td, -((dw + 6) % 7)), Wk = week(h.a, P), due = Wk.filter(function (p) { return p.k !== 'rest' && p.k !== 'walk' }), done = 0, stepD = 0, watD = 0, mealD = 0, wts = 0;
    for (var i = 0; i < 7; i++) { var d = addD(mon, i); if (d > td) break; var l = h.log[d] || {}; if (l.wdone) done++; if ((l.steps || 0) >= P.st.today) stepD++; if ((l.water || 0) >= (P.B ? P.B.glasses : 8)) watD++; if ((l.ml || []).length) mealD++ }
    h.wl.forEach(function (x) { if (x[0] >= mon && x[0] <= td) wts++ });
    var lw = h.wl.length ? h.wl[h.wl.length - 1][1] : +h.a.wt, G = P.G, gp = null;
    if (G.target && +h.a.wt !== G.target) gp = Math.round(Math.max(0, Math.min(1, (+h.a.wt - lw) / (+h.a.wt - G.target))) * 100);
    var lg = h.log[td] || {}, wkP = Math.round(((due.length ? done / due.length : 1) * 0.4 + stepD / 7 * 0.3 + watD / 7 * 0.15 + mealD / 7 * 0.15) * 100);
    return { due: due, done: done, stepD: stepD, watD: watD, mealD: mealD, wts: wts, lw: lw, gp: gp, wkP: wkP, lg: lg, mon: mon,
      def: P.B && !P.hideKcal && P.B.tdee > P.B.kcal ? P.B.tdee - P.B.kcal : 0 };
  }
  function meterCard(D, k, h, P) {
    var N = wkNums(h, P), G = P.G, big = N.gp != null ? N.gp : N.wkP, lab = N.gp != null ? 'of the way to ' + W(h, G.target) : 'of this week\'s plan';
    var bar = function (ic, t, v, of, unit) { var p = of ? Math.min(100, Math.round(v / of * 100)) : 0; return '<div style="margin:7px 0"><div class="row" style="justify-content:space-between"><b>' + ic + ' ' + t + '</b><b style="color:' + (p >= 100 ? '#3ce6d2' : '#ffd23f') + '">' + f(v) + ' / ' + f(of) + (unit ? ' ' + unit : '') + '</b></div><div class="hlbar" style="margin:4px 0 0"><i style="width:' + p + '%"></i></div></div>' };
    var c = k.card('<div class="h2">💚 My health meter</div><div class="hlring" style="margin:6px 0 8px">' + ring(big, big + '%') + '<div><b>' + big + '% ' + lab + '</b><div class="sub">' + (N.gp != null ? 'Now ' + W(h, N.lw) + ' · estimated ' + nice(G.by) : 'Goal: ' + esc({ lose: 'lose fat', muscle: 'build muscle', fit: 'get fit', athlete: 'perform', well: 'feel better' }[h.a.goal] || '')) + '</div></div></div>' +
      '<div class="lbl">🗓️ This week (Mon–Sun)</div>' + bar('💪', 'Sessions', N.done, N.due.length, '') + bar('👟', 'Days at ' + f(P.st.today) + ' steps', N.stepD, 7, 'days') + bar('💧', 'Water days', N.watD, 7, 'days') + bar('🥗', 'Meals followed', N.mealD, 7, 'days') +
      '<div class="stat" style="text-align:left;margin-top:10px"><b style="font-size:14px;color:#ffd23f">🎯 Your targets</b><div style="line-height:1.75;margin-top:4px">' +
      '💪 ' + N.due.length + ' sessions: ' + N.due.map(function (p) { return DAYS[p.day] + ' ' + p.t.replace(/^\S+\s/, '') }).join(', ') + '<br>👟 ' + f(P.st.today) + ' steps a day (going up to ' + f(P.st.goal) + ')<br>' +
      (P.B && !P.hideKcal ? '🔥 Eat about ' + f(P.B.kcal) + ' kcal a day' + (N.def ? ' (about ' + f(N.def) + ' less than you burn)' : P.B.kcal > P.B.tdee ? ' (about ' + f(P.B.kcal - P.B.tdee) + ' more than you burn)' : '') + ' · ' + P.B.prot + ' g protein<br>' : '🥗 Regular, balanced meals<br>') +
      '💧 ' + (P.B ? P.B.glasses : 8) + ' glasses of water · 😴 bed at ' + P.bed + (G.target ? '<br>⚖️ Weigh in ' + (N.wts ? '✅ done this week' : 'once this week (Monday morning)') : '') + '</div></div>');
    c.classList.add('full'); return c;
  }
  function dock(D, k) {
    var el = document.getElementById('hlmeter');
    if (!D || !D.health || !D.health.done || !D.health.v2 || !document.body.classList.contains('thealth') || !document.body.classList.contains('in')) { if (el) el.remove(); return }
    css(); var h = H(D), P = all(h); if (P.S.cls === 'urgent') { if (el) el.remove(); return }
    var N = wkNums(h, P), big = N.gp != null ? N.gp : N.wkP, g = P.B ? P.B.glasses : 8;
    if (!el) { el = document.createElement('div'); el.id = 'hlmeter'; document.body.appendChild(el) }
    var chip = function (k2, ic, top, sub, ok) { return '<button type="button" data-hmk="' + k2 + '" class="hlmc' + (ok ? ' ok' : '') + '"><span>' + ic + ' <b>' + top + '</b></span><small>' + sub + '</small></button>' };
    el.innerHTML = '<button type="button" data-hmk="prog" class="hlmr" aria-label="My health meter">' + ring(big, big + '%').replace('width="84" height="84"', 'width="50" height="50"') + '</button>' +
      chip('wo', '💪', N.done + '/' + N.due.length, 'sessions this week', N.done >= N.due.length) +
      chip('steps', '👟', f(N.lg.steps || 0), 'of ' + f(P.st.today) + ' steps', (N.lg.steps || 0) >= P.st.today) +
      chip('water', '💧', (N.lg.water || 0) + '/' + g, 'glasses today', (N.lg.water || 0) >= g) +
      (P.B && !P.hideKcal ? chip('food', '🔥', f(P.B.kcal), N.def ? 'kcal · ' + f(N.def) + ' below burn' : 'kcal a day', false) : chip('food', '🥗', (N.lg.ml || []).length + '', 'meals today', false));
    [].forEach.call(el.querySelectorAll('[data-hmk]'), function (b) { b.onclick = function () { var x = b.getAttribute('data-hmk'); h.ui = x === 'prog' ? 'prog' : 'today'; k.save(); k.go('health'); if (x !== 'prog') setTimeout(function () { var t = document.getElementById(x === 'wo' ? 'hlwo' : x === 'food' ? 'hlmeals' : 'hlqlog'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 120) } });
    if (innerWidth < 1000) { var t2 = document.getElementById('tabs2'), h2 = t2 && !t2.hidden ? t2.offsetHeight : 0; el.style.bottom = h2 + 'px'; document.body.style.paddingBottom = (el.offsetHeight + h2 - 20) + 'px' } else { el.style.bottom = ''; document.body.style.paddingBottom = (el.offsetHeight - 16) + 'px' }
  }

  // ---------- the Health tab ----------
  function render(D, k) {
    css(); var h = H(D); tick(D, k.go);
    if ((!h.done || !h.v2) && E().safety(h.a).cls === 'urgent') {
      var cu0 = k.card('<div class="h2">🚨 Please get help now</div><p>You told us about warning signs. Please get urgent help: UAE ambulance <a href="tel:998" style="color:#ffd23f;font-weight:900">998</a>, or your local emergency number.</p><p class="sub">Your check-up and coaching are paused. Once a doctor has checked you and the signs have passed, update your answer to continue.</p><button class="btn full" id="hlsa0">The signs have been checked: update my answer</button>');
      cu0.classList.add('hlwarn', 'full'); cu0.querySelector('#hlsa0').onclick = function () { test(D, k, 1) }; return;
    }
    if (!h.done || !h.v2) {
      var c0 = k.card(hero('cat_health', '💪 Health & Fitness', 'Your body, your energy, your plan.') +
        '<p class="sub">' + (h.done ? 'Your Health section has been upgraded with safety checks, goals with safe dates, a workout player and weekly reviews. Check your answers (most are already filled in) and answer the new safety questions.' : 'First, let\'s see where you are today: your body, health, how you move, what you eat, your sleep and habits. About 5 minutes, one question at a time, saved as you go.') + '</p>' +
        '<div style="text-align:left;line-height:1.8;margin:8px 0">🩺 A safety check first, every time<br>🎯 Goals with safe, realistic dates<br>💪 Workouts for your place and time, with a guided player<br>🥗 Daily menus for how you eat, plus a grocery list<br>📈 A weekly review that adapts your plan, with your OK</div>' +
        '<button class="btn full" id="hlst">' + (h.qi ? '▶️ Continue my check-up' : h.done ? '🩺 Update my check-up' : '🩺 Start my health check-up') + '</button><p class="sub" style="font-size:11px;margin-top:8px">Wellness guidance for adults, not medical advice.</p>');
      c0.classList.add('full'); c0.querySelector('#hlst').onclick = function () { test(D, k) };
      if (!window.__hlAuto) { window.__hlAuto = 1; setTimeout(function () { if (!document.querySelector('.ob-wel')) test(D, k) }, 350) }   // it starts asking as soon as they open the section
      return;
    }
    var P = all(h), td = ld(), lg = h.log[td] = h.log[td] || {}, save = function () { k.save() }, T = h.ui || 'today';
    stepSync(D, k);
    var seg = k.card([['today', '☀️ Today'], ['plan', '🗺️ My plan'], ['prog', '📈 Progress'], ['coach', '💬 Coach'], ['prof', '👤 Profile']].map(function (x) { return '<button class="btn sm ' + (T === x[0] ? '' : 'ghost') + '" data-hu="' + x[0] + '">' + x[1] + '</button>' }).join(''));
    seg.classList.add('hlseg', 'full'); seg.style.padding = '8px';
    [].forEach.call(seg.querySelectorAll('[data-hu]'), function (b) { b.onclick = function () { h.ui = b.getAttribute('data-hu'); save(); k.go('health') } });
    if (P.S.cls === 'urgent') {
      var cu = k.card('<div class="h2">🚨 Coaching paused</div><p>You told us about warning signs. Please get urgent help: UAE ambulance <a href="tel:998" style="color:#ffd23f;font-weight:900">998</a>, or your local emergency number.</p><p class="sub">Once a doctor has checked you and the signs have passed, update your answer to continue.</p><button class="btn full" id="hlsa">The signs have been checked: update my answer</button>');
      cu.classList.add('hlwarn', 'full'); cu.querySelector('#hlsa').onclick = function () { test(D, k, 0, ['now']) }; return;
    }
    ({ today: today, plan: planV, prog: progV, coach: coachV, prof: profV })[T](D, k, h, P, td, lg, save);
    // ✨ skin check shortcut (Sam, 19 Dec 2026): free phone version, same as in the Reels Studio
    var sc = k.card('<div class="h2">✨ Skin check</div><p class="sub">One selfie in daylight: your skin type, tone and undertone, with products and make-up that suit you. Read on this phone only. General beauty tips, not medical advice.</p><button class="btn" id="hlskin" style="width:100%">📸 Check my skin</button>');
    sc.querySelector('#hlskin').onclick = function () { if (window.SKIN) return SKIN.open(); var s2 = document.createElement('script'); s2.src = '/planner/skin.js?v=1'; s2.onload = function () { SKIN.open() }; document.head.appendChild(s2) };
    k.card('<p class="sub" style="font-size:11.5px;margin:0">💡 Estimates use standard formulas (Mifflin-St Jeor) and general fitness guidance. Safety rules ' + esc(E().SAFETY_VERSION) + '. Not medical advice: check with your doctor if you have a health condition, are pregnant, or feel pain, dizziness or chest discomfort when exercising.</p>');
  }

  function today(D, k, h, P, td, lg, save) {
    var A = h.a, first = String((k.S && k.S.name) || '').split(' ')[0], hr = new Date().getHours(), dp = dayPlan(A, P), meals = menu(h, P), lw = h.wl.length ? h.wl[h.wl.length - 1][1] : +A.wt, G = P.G;
    var pct = G.target && +A.wt !== G.target ? Math.round(Math.max(0, Math.min(1, (+A.wt - lw) / (+A.wt - G.target))) * 100) : Math.round(Math.min(1, (lg.steps || 0) / P.st.today) * 100);
    meterCard(D, k, h, P);
    var c1 = k.card(hero('cat_health', (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening') + (first ? ', ' + esc(first) : '') + ' 👋', esc({ lose: '🔥 Lose fat', muscle: '💪 Build muscle', fit: '🏃 Get fit', athlete: '🏅 Perform', well: '🌿 Feel better' }[A.goal] || '') + (h.goals && h.goals.status === 'paused' ? ' · paused' : '')) +
      (P.S.cls !== 'standard' ? safetyBox(P.S) : '') +
      '<div class="hlg">' + (P.B && !P.hideKcal ? '<div class="stat"><small>🔥 Energy (estimate)</small><b>' + f(P.B.kcal) + '</b><small>P ' + P.B.prot + 'g · C ' + P.B.carb + 'g · F ' + P.B.fat + 'g</small></div>' : '<div class="stat"><small>🥗 Food</small><b>Balanced</b><small>½ veg · ¼ protein · ¼ grains</small></div>') +
      '<div class="stat"><small>👟 Steps</small><b>' + f(lg.steps || 0) + '</b><small>of ' + f(P.st.today) + '</small></div><div class="stat"><small>💧 Water</small><b>' + (lg.water || 0) + '/' + (P.B ? P.B.glasses : 8) + '</b><small>glasses</small></div><div class="stat"><small>😴 Sleep</small><b>' + P.sleepH + ' h</b><small>bed at ' + P.bed + '</small></div></div>');
    c1.classList.add('full');
    var c2 = k.card('<div class="h2">⚡ Quick log</div><div class="lbl">👟 Steps</div><div class="row" style="gap:6px;flex-wrap:wrap"><input class="in" id="hlsp" type="number" inputmode="numeric" placeholder="Steps so far" value="' + (lg.steps || '') + '" style="flex:1;min-width:120px;margin:0"><button class="btn sm" data-hs="1000" style="flex:none">+1,000</button><button class="btn sm" data-hs="2500" style="flex:none">+2,500</button></div>' +
      '<small class="sub">' + (h.stepAuto ? '📲 Automatic from Apple Health' + (lg.auto ? ' ✓' : ' (updates when your Shortcut runs)') + '. ' : 'From your phone\'s Health app or watch. <a href="#" id="hlauto" style="color:#ffd23f">📲 Make it automatic</a>. ') + ((lg.steps || 0) >= P.st.today ? '🎉 Target hit!' : f(Math.max(0, P.st.today - (lg.steps || 0))) + ' to go, about ' + Math.ceil(Math.max(0, P.st.today - (lg.steps || 0)) / 110) + ' min of brisk walking.') + '</small>' +
      '<div class="lbl" style="margin-top:12px">💧 Water · tap a glass</div><div class="hlwat">' + Array.apply(null, Array(P.B ? P.B.glasses : 8)).map(function (_, i) { return '<button type="button" data-hw="' + (i + 1) + '" class="' + (i < (lg.water || 0) ? 'on' : '') + '" aria-label="Glass ' + (i + 1) + '"></button>' }).join('') + '</div>' +
      '<div class="lbl" style="margin-top:12px">⚖️ Weight today (optional)</div><div class="row" style="gap:6px"><input class="in" id="hlwi" type="number" inputmode="decimal" step="0.1" placeholder="' + (imp(h) ? 'lb' : 'kg') + '" style="flex:1;margin:0"><button class="btn sm" id="hlws" style="flex:none">Log</button></div>');
    var au = c2.querySelector('#hlauto'); if (au) au.onclick = function (e) { e.preventDefault(); stepSetup(D, k, h) };
    var sp = c2.querySelector('#hlsp'); sp.onchange = function () { lg.steps = Math.max(0, Math.round(+sp.value || 0)); save(); k.go('health') };
    [].forEach.call(c2.querySelectorAll('[data-hs]'), function (b) { b.onclick = function () { lg.steps = (lg.steps || 0) + +b.getAttribute('data-hs'); save(); if (lg.steps >= P.st.today && !lg.sw && window.FX && FX.win) { lg.sw = 1; save(); FX.win('Step target hit 👟', f(lg.steps) + ' steps') } k.go('health') } });
    [].forEach.call(c2.querySelectorAll('[data-hw]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-hw'); lg.water = (lg.water || 0) === n ? n - 1 : n; save(); if (window.FX && FX.tick) FX.tick(); k.go('health') } });
    c2.querySelector('#hlws').onclick = function () { var v = +c2.querySelector('#hlwi').value; if (!v) return; var kg = imp(h) ? E().U.lbToKg(v) : v; if (kg < 30 || kg > 300) return; if (h.wl.length && h.wl[h.wl.length - 1][0] === td) h.wl[h.wl.length - 1][1] = kg; else h.wl.push([td, kg]); h.wl = h.wl.slice(-400); save(); k.go('health') };
    var c3 = k.card(hero(A.place === 'gym' ? 'health_1' : 'health_3', '💪 ' + esc(dp.t), dp.k === 'rest' ? 'Recovery matters: just your steps today' : (+A.mins || 30) + ' min · ' + (A.wtime || '18:30')) +
      (dp.k === 'rest' ? '<p class="sub">Rest helps your muscles recover. A relaxed walk and stretching are perfect.</p>' : dp.ex.map(function (e) { return '<div class="hlrow"><div class="tx"><b>' + esc(X[e[0]][0]) + '</b><small>' + esc(e[1]) + '</small></div></div>' }).join('') + (lg.wdone ? '<p class="sub">✅ Done today' + (lg.rpe ? ' · effort ' + lg.rpe + '/10' : '') + '</p>' : '<button class="btn full" id="hlpl">▶️ Start workout</button>')));
    c2.id = 'hlqlog'; c3.id = 'hlwo';
    var pl = c3.querySelector('#hlpl'); if (pl) pl.onclick = function () { player(D, k, JSON.parse(JSON.stringify(dp))) };
    var tot = meals.reduce(function (s, m) { return s + m.kcal }, 0);
    var c4 = k.card(hero('health_5', '🥗 Today\'s meals', P.hideKcal ? 'Balanced, regular meals' : 'About ' + f(tot) + ' kcal · ' + meals.reduce(function (s, m) { return s + m.prot }, 0) + ' g protein') +
      meals.map(function (m) { var on = (lg.ml || []).indexOf(m.i) >= 0; return '<div class="hlrow"><button class="hlck' + (on ? ' on' : '') + '" data-hm="' + m.i + '" aria-label="Ate it">' + (on ? '✓' : '') + '</button><div class="tx"><small>' + m.slot + (P.hideKcal ? '' : ' · ' + m.por) + '</small><b>' + esc(m.name) + '</b>' + (P.hideKcal ? '' : '<small>~' + f(m.kcal) + ' kcal · ' + m.prot + ' g protein</small>') + '</div><button class="btn ghost sm" data-hsw="' + m.key + '" style="flex:none" aria-label="Swap this meal">🔄</button></div>' }).join('') +
      '<div class="lbl" style="margin-top:10px">🍽️ Ate something else?</div><div class="row" style="gap:6px;flex-wrap:wrap"><input class="in" id="hlfn" placeholder="What did you eat?" style="flex:2;min-width:140px;margin:0">' + (P.hideKcal ? '' : '<input class="in" id="hlfk" type="number" inputmode="numeric" placeholder="kcal (estimate)" style="flex:1;min-width:90px;margin:0">') + '<button class="btn sm" id="hlfa" style="flex:none">Add</button></div>' +
      (lg.food || []).map(function (x) { return '<div class="hlrow"><div class="tx"><b>' + esc(x[0]) + '</b>' + (x[1] && !P.hideKcal ? '<small>~' + f(x[1]) + ' kcal (your estimate)</small>' : '') + '</div></div>' }).join('') +
      '<p class="sub" style="font-size:11px">Always check labels for allergens: menus leave out what you told us, but can\'t guarantee it.</p>');
    c4.id = 'hlmeals';
    [].forEach.call(c4.querySelectorAll('[data-hm]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-hm'), w = lg.ml = lg.ml || [], j = w.indexOf(n); if (j >= 0) w.splice(j, 1); else w.push(n); save(); k.go('health') } });
    [].forEach.call(c4.querySelectorAll('[data-hsw]'), function (b) { b.onclick = function () { var key = b.getAttribute('data-hsw'); h.swap = h.swap || {}; h.swap[key] = (h.swap[key] || 0) + 1; save(); k.go('health') } });
    c4.querySelector('#hlfa').onclick = function () { var n = c4.querySelector('#hlfn').value.trim(); if (!n) return; var kc = c4.querySelector('#hlfk'); (lg.food = lg.food || []).push([n.slice(0, 80), kc ? Math.max(0, Math.round(+kc.value || 0)) : 0]); save(); k.go('health') };
    var ci = lg.ci = lg.ci || {}, scl = function (key, lab, em) { return '<div class="lbl" style="margin-top:8px">' + lab + '</div><div class="hlscale">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-ci="' + key + '" data-v="' + n + '" class="' + (ci[key] === n ? 'on' : '') + '">' + em[n - 1] + '</button>' }).join('') + '</div>' };
    var c5 = k.card('<div class="h2">📝 Daily check-in</div>' + scl('en', '⚡ Energy', ['🪫', '😕', '🙂', '😃', '⚡']) + scl('mo', '🙂 Mood', ['😞', '😕', '😐', '🙂', '😄']) + scl('so', '💢 Muscle soreness', ['None', 'Mild', 'Some', 'A lot', 'Very']) +
      '<div class="lbl" style="margin-top:8px">😴 Sleep last night</div><div class="hlscale">' + [5, 6, 7, 8, 9].map(function (n) { return '<button data-sl="' + n + '" class="' + (lg.sl === n ? 'on' : '') + '">' + n + (n === 9 ? '+' : '') + 'h</button>' }).join('') + '</div>' +
      '<label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="hlpain"' + (ci.pain ? ' checked' : '') + '> 🤕 I have pain today</label>' + (ci.pain ? '<p class="sub" style="color:#ff9f43">Your plan won\'t increase while you have pain. Sharp or lasting pain: see a doctor or physiotherapist. Chest pain: call 998.</p>' : ''));
    [].forEach.call(c5.querySelectorAll('[data-ci]'), function (b) { b.onclick = function () { ci[b.getAttribute('data-ci')] = +b.getAttribute('data-v'); save(); k.go('health') } });
    [].forEach.call(c5.querySelectorAll('[data-sl]'), function (b) { b.onclick = function () { lg.sl = +b.getAttribute('data-sl'); save(); k.go('health') } });
    c5.querySelector('#hlpain').onchange = function () { ci.pain = this.checked ? 1 : 0; if (ci.pain) h.safetyLog.push({ at: new Date().toISOString(), v: E().SAFETY_VERSION, cls: 'event', reasons: ['Pain reported in check-in'] }); save(); k.go('health') };
    var tip = (lg.steps || 0) < P.st.today && hr >= 17 ? 'An after-dinner walk of 20 minutes adds about 2,000 steps.' : (lg.water || 0) < 3 && hr >= 13 ? 'Have a glass of water now and one with each meal.' : ci.en && ci.en <= 2 ? 'Low energy today? Keep the session light and get to bed on time.' : 'Small steps every day beat big efforts once in a while.';
    k.card('<div class="h2">💬 Coach tip</div><p style="margin:0">' + esc(tip) + '</p>');
  }

  function planV(D, k, h, P, td, lg, save) {
    var A = h.a, G = P.G, Wk = week(A, P), dw = new Date().getDay();
    var c1 = k.card(hero('cat_health', '🗺️ My roadmap', 'Plan v' + ((h.plan && h.plan.v) || 1) + (h.plan && h.plan.accepted ? ' · accepted' : '') + ' · ' + nice((h.plan && h.plan.at) || ld())) + safetyBox(P.S) +
      (G.target ? '<div class="lbl">📅 Monthly milestones (estimates)</div>' + P.M.map(function (m) { return '<div class="hlrow"><div class="tx"><b>Month ' + m.m + ' · ' + W(h, m.kg) + '</b><small>by ' + nice(m.by) + '</small></div></div>' }).join('') : '') +
      '<div class="lbl" style="margin-top:8px">🗓️ Every week</div><div style="line-height:1.7">💪 ' + P.wo + ' sessions · 👟 step target grows ' + f(h.mod.stepGrow || 1000) + ' a week to ' + f(P.st.goal) + ' · 😴 ' + P.sleepH + ' h sleep · 💧 water with every meal</div>' +
      '<div class="lbl" style="margin-top:8px">✅ Every day</div><div style="line-height:1.7">👟 ' + f(P.st.today) + ' steps · 🥗 your meals · 💧 ' + (P.B ? P.B.glasses : 8) + ' glasses · 📝 check in</div>');
    c1.classList.add('full');
    var c2 = k.card('<div class="h2">🏋️ My week</div><div class="hlwk">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { var p = Wk.filter(function (x) { return x.day === d })[0], l = h.log[addD(td, d - dw)] || {}; return '<div class="' + (d === dw ? 'td' : '') + '"><span>' + (l.wdone ? '✅' : p.t.split(' ')[0]) + '</span>' + DAYS[d] + '</div>' }).join('') + '</div>' +
      Wk.filter(function (p) { return p.k !== 'rest' }).map(function (p) { return '<details><summary style="cursor:pointer;padding:8px 0;font-weight:800">' + DAYS[p.day] + ' · ' + esc(p.t) + '</summary>' + p.ex.map(function (e) { var x = X[e[0]]; return '<div class="hlrow"><div class="tx"><b>' + esc(x[0]) + ' · ' + esc(e[1]) + '</b><small>' + esc(x[4]) + '</small><small>⚠️ ' + esc(x[5]) + '</small></div></div>' }).join('') + '</details>' }).join('') +
      '<p class="sub" style="font-size:12px">Warm up 5 minutes first. Progress only when the last session felt manageable (effort 7 or less) and pain-free.</p><button class="btn ghost full sm" id="hlcal">' + (h.calOn ? '🔄 Update my calendar' : '📅 Put my sessions, walks and bedtime in my calendar') + '</button>');
    c2.querySelector('#hlcal').onclick = function () { calSync(D, h, P); save(); if (window.FX && FX.toast) FX.toast('📅 Added to your calendar with reminders'); k.go('health') };
    var gl = grocery(h, P);
    k.card(hero('health_5', '🛒 Grocery list', 'For your next 7 days of meals') + '<div style="columns:2;column-gap:16px">' + gl.map(function (x) { return '<label style="display:block;break-inside:avoid;padding:3px 0"><input type="checkbox"> ' + esc(x[0]) + (x[1] > 1 ? ' <small class="sub">×' + x[1] + '</small>' : '') + '</label>' }).join('') + '</div>' +
      '<div class="lbl" style="margin-top:10px">📅 Next 3 days</div>' + [1, 2, 3].map(function (n) { return '<details><summary style="cursor:pointer;padding:6px 0;font-weight:800">' + DAYS[new Date(addD(td, n) + 'T12:00:00').getDay()] + ' ' + p0(addD(td, n)) + '</summary>' + menu(h, P, addD(td, n)).map(function (m) { return '<div class="hlrow"><div class="tx"><small>' + m.slot + '</small><b>' + esc(m.name) + '</b></div></div>' }).join('') + '</details>' }).join(''));
    k.card('<div class="h2">📚 Exercise library</div>' + Object.keys(X).map(function (id) { var x = X[id]; return '<details><summary style="cursor:pointer;padding:6px 0;font-weight:700">' + esc(x[0]) + ' <small class="sub">· ' + { str: 'strength', core: 'core', car: 'cardio', mob: 'mobility' }[x[1]] + ' · ' + { gym: 'gym', home: 'no equipment', out: 'outdoors' }[x[2]] + '</small></summary><p style="margin:4px 0">' + esc(x[4]) + '</p><p class="sub" style="font-size:12.5px">Muscles: ' + esc(x[6]) + ' · ⚠️ ' + esc(x[5]) + (x[7] ? ' · Easier: ' + esc(X[x[7]][0]) : '') + '</p></details>' }).join(''));
  }

  function progV(D, k, h, P, td, lg, save) {
    var A = h.a, rv = weekly(h, P), st = rv.st, pend = h.adj.filter(function (x) { return x.status === 'proposed' })[0];
    if (rv.prop && rv.prop.type !== 'hold' && !pend && !h.adj.some(function (x) { return x.wk === td.slice(0, 7) + rv.prop.type })) { pend = { id: 'adj' + Date.now().toString(36), wk: td.slice(0, 7) + rv.prop.type, at: new Date().toISOString(), type: rv.prop.type, reason: rv.prop.reason, benefit: rv.prop.benefit, change: rv.prop.change || {}, prev: JSON.parse(JSON.stringify(h.mod)), planV: (h.plan && h.plan.v) || 1, safety: P.S.cls + ' (' + P.S.v + ')', status: 'proposed' }; h.adj.push(pend); save() }
    var c1 = k.card(hero('health_2', '📈 Weekly review', rv.status === 'new' ? 'Your first review is after 7 days' : 'Last 7 days · ' + st.adh + '% on plan') +
      '<div class="hlg"><div class="stat"><small>💪 Sessions</small><b>' + st.wo + '/' + st.woDue + '</b></div><div class="stat"><small>👟 Step days</small><b>' + st.stepHit + '/7</b></div><div class="stat"><small>💧 Water days</small><b>' + st.water + '/7</b></div><div class="stat"><small>🥗 Meal days</small><b>' + st.meals + '/7</b></div>' + (rv.tr.change != null ? '<div class="stat"><small>⚖️ Weight trend</small><b>' + (rv.tr.change > 0 ? '+' : '') + rv.tr.change + ' kg</b><small>7-day average</small></div>' : '') + (st.energy ? '<div class="stat"><small>⚡ Energy</small><b>' + st.energy.toFixed(1) + '/5</b></div>' : '') + '</div>' +
      '<p>' + esc(rv.msg) + '</p>' +
      (pend ? '<div class="stat hlamber" style="text-align:left"><b style="color:inherit">Suggested change to your plan</b><div class="sub" style="margin:4px 0;line-height:1.6">Why: ' + esc(pend.reason) + '<br>Change: <b>' + esc(chTxt(pend.change)) + '</b><br>Expected benefit: ' + esc(pend.benefit) + '<br>Safety check: ' + esc(pend.safety) + '</div><div class="row" style="gap:8px"><button class="btn sm" id="hlay" style="flex:1">✅ Yes, change my plan</button><button class="btn ghost sm" id="hlan" style="flex:1">Not now</button></div></div>' : ''));
    c1.classList.add('full');
    if (pend) { c1.querySelector('#hlay').onclick = function () { applyProp(h, pend); pend.status = 'confirmed'; pend.eff = ld(); pend.next = JSON.parse(JSON.stringify(h.mod)); h.plan.v++; h.plan.at = ld(); h.plans = (h.plans || []).concat([JSON.parse(JSON.stringify(h.plan))]); save(); if (window.FX && FX.toast) FX.toast('✅ Plan updated (v' + h.plan.v + ')'); k.go('health') }; c1.querySelector('#hlan').onclick = function () { pend.status = 'declined'; save(); k.go('health') } }
    var wk7 = []; for (var i = 6; i >= 0; i--) { var dd = addD(td, -i); wk7.push([dd, (h.log[dd] || {}).steps || 0]) }
    var streak = 0; for (var j = 0; j < 400; j++) { var l2 = h.log[addD(td, -j)]; if (l2 && ((l2.steps || 0) >= P.st.today || l2.wdone)) streak++; else if (j > 0) break }
    k.card('<div class="h2">📊 Trends</div><div class="hlg"><div class="stat"><small>🔥 Active streak</small><b>' + streak + ' day' + (streak === 1 ? '' : 's') + '</b></div><div class="stat"><small>📈 Habit score</small><b>' + ((h.score || []).slice(-1)[0] || [0, '–'])[1] + '</b><small>from your last check-up</small></div></div>' +
      '<div class="lbl">👟 Steps, last 7 days</div>' + bars(wk7, P.st.today) + '<div class="lbl" style="margin-top:10px">⚖️ Weight</div>' + line(h.wl.slice(-60).map(function (x) { return [x[0], imp(h) ? E().U.kgToLb(x[1]) : x[1]] }), '#ffd23f', imp(h) ? 'lb' : 'kg', P.G.target ? (imp(h) ? E().U.kgToLb(P.G.target) : P.G.target) : null));
    var lm = h.meas.slice(-1)[0];
    var c3 = k.card('<div class="h2">📏 Measurements</div><p class="sub">Every 2–4 weeks, same time of day. Optional.</p><div class="grid2">' + [['waist', 'Waist'], ['hip', 'Hips'], ['chest', 'Chest'], ['arm', 'Upper arm']].map(function (x) { return '<div><div class="lbl">' + x[1] + ' (cm)</div><input class="in" data-ms="' + x[0] + '" type="number" inputmode="decimal" placeholder="' + (lm && lm[1][x[0]] ? lm[1][x[0]] : '') + '"></div>' }).join('') + '</div><button class="btn sm full" id="hlmsv" style="margin-top:6px">Save measurements</button>' +
      h.meas.slice(-6).reverse().map(function (m) { return '<div class="hlrow"><div class="tx"><b>' + p0(m[0]) + '</b><small>' + Object.keys(m[1]).map(function (key) { return key + ' ' + m[1][key] + ' cm' }).join(' · ') + '</small></div></div>' }).join(''));
    c3.querySelector('#hlmsv').onclick = function () { var o = {}; [].forEach.call(c3.querySelectorAll('[data-ms]'), function (i2) { if (+i2.value) o[i2.getAttribute('data-ms')] = +i2.value }); if (!Object.keys(o).length) return; h.meas.push([td, o]); h.meas = h.meas.slice(-60); save(); k.go('health') };
    var sx = Object.keys(h.sx).filter(function (id) { return X[id] && X[id][1] !== 'car' && X[id][1] !== 'mob' });
    if (sx.length) k.card('<div class="h2">🏋️ Strength log</div>' + sx.map(function (id) { var L = h.sx[id], l = L[L.length - 1], pr = E().progress(l); return '<div class="hlrow"><div class="tx"><b>' + esc(X[id][0]) + '</b><small>' + L.length + ' session' + (L.length === 1 ? '' : 's') + ' · last effort ' + (l.rpe || '–') + '/10' + (l.pain ? ' · pain' : '') + ' · ' + esc(pr ? pr.txt : '') + '</small></div></div>' }).join(''));
    if (h.adj.length) k.card('<div class="h2">🗂️ Plan history</div>' + h.adj.slice(-8).reverse().map(function (x) { return '<div class="hlrow"><div class="tx"><b>' + esc(x.at.slice(0, 10)) + ' · ' + esc(chTxt(x.change)) + '</b><small>' + esc(x.reason) + ' · ' + esc(x.status) + (x.eff ? ' from ' + x.eff : '') + '</small></div></div>' }).join(''));
    var lw = h.wl.length ? h.wl[h.wl.length - 1][1] : null, G = P.G, hit = G.target && lw != null && ((A.goal === 'lose' && lw <= G.target) || (A.goal === 'muscle' && lw >= G.target));
    var c4 = k.card((hit ? '<div class="h2">🏆 Goal reached!</div><p>You reached ' + W(h, G.target) + '. That took real consistency. Well done.</p><p class="sub">Next: keep it. Maintenance means eating at your new balance and keeping your habits. No pressure to go further.</p><button class="btn full" id="hlmn">🌿 Start my maintenance plan</button>' : '<div class="h2">📄 My report</div><p class="sub">A summary of your plan, trends, measurements and plan changes, to keep or show your doctor or coach.</p>') + '<button class="btn ghost full sm" id="hlrp" style="margin-top:8px">⬇️ Download my progress report</button>');
    var mn = c4.querySelector('#hlmn'); if (mn) mn.onclick = function () { h.goals = h.goals || {}; h.goals.history = (h.goals.history || []).concat([{ goal: A.goal, target: G.target, done: ld() }]); h.goals.status = 'maintain'; A.goal = 'well'; A.wt = lw; delete A.twt; delete A.byM; h.mod = {}; h.plan.v++; h.plan.at = ld(); goals(D, h, all(h)); save(); if (window.FX && FX.win) FX.win('Maintenance plan on 🌿', 'Keep what you built'); k.go('health') };
    c4.querySelector('#hlrp').onclick = function () { download('health-report-' + td + '.html', report(h, P, rv), 'text/html') };
  }
  function report(h, P, rv) {
    var A = h.a, r = function (l, v) { return '<tr><td>' + l + '</td><td><b>' + v + '</b></td></tr>' };
    return '<!doctype html><meta charset="utf-8"><title>My health report</title><style>body{font:15px/1.5 system-ui;max-width:720px;margin:24px auto;padding:0 16px;color:#111}h1{color:#0b1f3a}td{padding:4px 10px;border-bottom:1px solid #eee}small{color:#666}</style>' +
      '<h1>💪 My health report</h1><small>' + nice(ld()) + ' · Wealth Path Planner · wellness summary, not a medical record</small><h2>Plan v' + ((h.plan && h.plan.v) || 1) + '</h2><table>' + r('Main goal', esc(A.goal)) + (P.B ? r('BMI (estimate)', P.B.bmi.toFixed(1) + ' (' + E().bmiBand(P.B.bmi) + ')') + (P.hideKcal ? '' : r('Energy target (estimate)', f(P.B.kcal) + ' kcal')) + r('Protein', P.B.prot + ' g') : '') + r('Steps target', f(P.st.today) + ' → ' + f(P.st.goal)) + r('Sessions a week', P.wo) + (P.G.target ? r('Target', W(h, P.G.target) + ' by ' + nice(P.G.by)) : '') + r('Safety screen', P.S.cls + ' (' + esc(P.S.v) + ')') + '</table>' +
      '<h2>Last 7 days</h2><table>' + r('On plan', rv.st.adh + '%') + r('Sessions', rv.st.wo + '/' + rv.st.woDue) + r('Step target days', rv.st.stepHit + '/7') + (rv.tr.change != null ? r('Weight trend', rv.tr.change + ' kg') : '') + '</table>' +
      '<h2>Weight log</h2><table>' + h.wl.slice(-20).map(function (x) { return r(x[0], W(h, x[1])) }).join('') + '</table><h2>Measurements</h2><table>' + h.meas.slice(-10).map(function (m) { return r(m[0], Object.keys(m[1]).map(function (key) { return key + ' ' + m[1][key] + ' cm' }).join(', ')) }).join('') + '</table>' +
      '<h2>Plan changes</h2><table>' + h.adj.map(function (x) { return r(x.at.slice(0, 10), esc(chTxt(x.change) + ': ' + x.reason + ' (' + x.status + ')')) }).join('') + '</table><p><small>Estimates from standard formulas. Not medical advice.</small></p>';
  }
  function download(name, text, type) { try { var b = new Blob([text], { type: type }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove() }, 1500) } catch (e) {} }

  // ---------- coach: guided answers from their own plan (free-text AI chat when an API key is added) ----------
  var TOPICS = [['explain', '❓ Explain my plan'], ['busy', '⏱️ Busy day'], ['out', '🍽️ Eating out'], ['travel', '✈️ Travelling'], ['fast', '🌙 Fasting / Ramadan'], ['energy', '🪫 Low energy'], ['plateau', '⏸️ Stuck'], ['motiv', '🔥 Motivation']];
  function coachAns(t, h, P) {
    var A = h.a, S = P.S, cond = A.cond || [];
    if (t === 'busy') return 'No time today? Do the 10-minute version: 2 rounds of ' + X[exFor('sq', A, S)][0].toLowerCase() + ', ' + X[exFor('pu', A, S)][0].toLowerCase() + ' and a ' + X[exFor('pl', A, S)][0].toLowerCase() + ', then take calls while walking. Steps count. Something beats nothing.';
    if (t === 'out') return 'Pick grilled, not fried. Ask for sauce on the side, half the rice or bread, and add a salad. Water or sparkling water instead of sweet drinks. Enjoy it: one meal doesn\'t undo your week, and there is nothing to make up tomorrow.';
    if (t === 'travel') return 'Hotel-room plan, 20 minutes: ' + [exFor('sq', A, S), exFor('pu', A, S), exFor('gbr', A, S), exFor('pl', A, S)].map(function (id) { return X[id][0].toLowerCase() }).join(', ') + ': 3 rounds. Walk to explore instead of taxis. Breakfast with eggs or yoghurt and fruit; water with every meal; keep your bedtime if you can.';
    if (t === 'fast') return (cond.indexOf('sugar') >= 0 || cond.indexOf('preg') >= 0 || A.ed !== 'no' || +A.age < 18 || cond.indexOf('heart') >= 0 || (A.parq || []).indexOf('meds') >= 0) ? 'Because of what you told us (a health condition, medicine, pregnancy, age or eating history), please speak to your doctor before fasting. We won\'t give a fasting plan until then.' : 'During a fast: break it with water and dates, then a balanced meal; at suhoor choose slow foods (oats, eggs, yoghurt, whole grains) and plenty of water. Train lightly after iftar and keep walks easy. Stop and eat or drink if you feel dizzy or unwell.';
    if (t === 'energy') return 'Low energy often comes from short sleep, little water, skipped meals or stress. Tonight: bed at ' + P.bed + '. Today: 2 glasses of water now, a protein-rich meal, and a 10-minute walk outside. If tiredness lasts for weeks, see a doctor.';
    if (t === 'plateau') return 'A slow week is normal: weight goes up and down with water and salt. We look at your 7-day average over 3 weeks, and first check that snacks and drinks are all counted, that you weigh at the same time, and how you sleep. We never cut your food just because of a plateau; your weekly review suggests a safe change only if one is needed, and only with your OK.';
    if (t === 'motiv') return (A.why ? 'You said this matters because: "' + A.why + '". ' : '') + 'Don\'t wait to feel motivated: start with 2 minutes and let it grow. Your streak is your proof. Tick off today\'s steps and one set of your workout, and you\'ve won the day.';
    return 'Your plan: ' + (P.B && !P.hideKcal ? 'about ' + f(P.B.kcal) + ' kcal a day (estimated from your body and activity with the Mifflin-St Jeor formula), ' + P.B.prot + ' g protein to protect your muscle, ' : 'balanced, regular meals, ') + f(P.st.today) + ' steps growing to ' + f(P.st.goal) + ', ' + P.wo + ' sessions a week, ' + P.sleepH + ' hours of sleep.' + (P.G.target ? ' Your target date uses a safe pace of about ' + P.G.rate.toFixed(2).replace(/0$/, '') + ' kg a week; it is an estimate, not a promise.' : '') + ' Each week it adapts from your trends, and only with your OK.';
  }
  function coachV(D, k, h, P) {
    var t = h.ct || 'explain', c = k.card(hero('health_4', '💬 Coach', 'Answers from your own plan') + '<div>' + TOPICS.map(function (x) { return '<button class="hlchip' + (t === x[0] ? ' on' : '') + '" data-ct="' + x[0] + '">' + x[1] + '</button>' }).join('') + '</div><div class="stat" style="text-align:left;margin-top:12px"><p style="margin:0">' + esc(coachAns(t, h, P)) + '</p></div>' +
      '<p class="sub" style="font-size:12px;margin-top:10px">🤖 Free-text AI chat can be switched on once an AI key is added to the server. Until then, the coach answers from your own plan. It never diagnoses, changes medicine or suggests supplements.</p>');
    c.classList.add('full'); [].forEach.call(c.querySelectorAll('[data-ct]'), function (b) { b.onclick = function () { h.ct = b.getAttribute('data-ct'); k.save(); k.go('health') } });
  }

  function profV(D, k, h, P, td, lg, save) {
    var A = h.a, G = h.goals || {}, S = P.S;
    var c1 = k.card('<div class="h2">🎯 My goals</div><div class="hlrow"><div class="tx"><b>Main: ' + esc({ lose: '🔥 Lose fat', muscle: '💪 Build muscle', fit: '🏃 Get fit', athlete: '🏅 Perform', well: '🌿 Feel better' }[A.goal] || '') + '</b><small>Status: ' + esc(G.status || 'active') + (P.G.target ? ' · ' + W(h, P.G.target) + ' by ' + nice(P.G.by) : '') + '</small></div></div>' + ((A.goal2 || []).length ? '<div class="hlrow"><div class="tx"><b>Also</b><small>' + esc((A.goal2 || []).join(', ')) + '</small></div></div>' : '') +
      (P.G.msgs.length ? P.G.msgs.map(function (m) { return '<p class="sub" style="color:#ff9f43">⚠️ ' + esc(m) + '</p>' }).join('') : '') +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn ghost sm" id="hlgp" style="flex:1">' + (G.status === 'paused' ? '▶️ Resume' : '⏸️ Pause') + '</button><button class="btn ghost sm" id="hlgr" style="flex:1">🔁 Change my goal</button><button class="btn ghost sm" id="hlgc" style="flex:1">✅ Mark complete</button></div>');
    c1.classList.add('full');
    c1.querySelector('#hlgp').onclick = function () { G.status = G.status === 'paused' ? 'active' : 'paused'; h.goals = G; save(); k.go('health') };
    c1.querySelector('#hlgr').onclick = function () { test(D, k, 0, ['goal', 'goal2', 'twt', 'byM', 'why']) };
    c1.querySelector('#hlgc').onclick = function () { G.history = (G.history || []).concat([{ goal: A.goal, done: ld() }]); G.status = 'complete'; h.goals = G; save(); if (window.FX && FX.win) FX.win('Goal complete 🏆', 'Set a new one when you\'re ready'); k.go('health') };
    k.card('<div class="h2">🩺 Safety check</div>' + safetyBox(S) + '<p class="sub" style="font-size:12px">Rules ' + esc(S.v) + ' · last checked ' + esc((h.safetyLog.slice(-1)[0] || {}).at ? h.safetyLog.slice(-1)[0].at.slice(0, 10) : '–') + '</p><button class="btn ghost full sm" id="hlsq">🔄 Update my safety answers</button>').querySelector('#hlsq').onclick = function () { test(D, k, 0, ['now', 'parq', 'cond', 'inj', 'ed']) };
    var r = h.rem, q = r.q = r.q || { on: 1, from: '22:30', to: '07:00' }, perm = ('Notification' in window) ? Notification.permission : 'none';
    var c3 = k.card('<div class="h2">🔔 Reminders</div>' + [['on', 'All health reminders'], ['water', '💧 Water, every 2 hours'], ['walk', '🚶 Walk break and steps check'], ['wo', '💪 Session time'], ['sleep', '😴 Wind down'], ['wt', '⚖️ Monday check-in'], ['priv', '🙈 Private previews (no health details on the lock screen)']].map(function (x) { var on = !!r[x[0]]; return '<div class="hlrow"><button class="hlck' + (on ? ' on' : '') + '" data-hr="' + x[0] + '" aria-label="' + x[1] + '">' + (on ? '✓' : '') + '</button><div class="tx"><b>' + x[1] + '</b></div></div>' }).join('') +
      '<div class="hlrow"><button class="hlck' + (q.on ? ' on' : '') + '" data-hq="1" aria-label="Quiet hours">' + (q.on ? '✓' : '') + '</button><div class="tx"><b>🌙 Quiet hours</b><div class="row" style="gap:6px;margin-top:4px"><input class="in" type="time" id="hlqf" value="' + q.from + '" style="margin:0"><input class="in" type="time" id="hlqt" value="' + q.to + '" style="margin:0"></div></div></div>' +
      (perm === 'default' ? '<button class="btn full sm" id="hlnp" style="margin-top:8px">🔔 Allow notifications on this device</button>' : ''));
    [].forEach.call(c3.querySelectorAll('[data-hr]'), function (b) { b.onclick = function () { var x = b.getAttribute('data-hr'); r[x] = r[x] ? 0 : 1; save(); k.go('health') } });
    c3.querySelector('[data-hq]').onclick = function () { q.on = q.on ? 0 : 1; save(); k.go('health') };
    c3.querySelector('#hlqf').onchange = function () { q.from = this.value; save() }; c3.querySelector('#hlqt').onchange = function () { q.to = this.value; save() };
    var np = c3.querySelector('#hlnp'); if (np) np.onclick = function () { try { Notification.requestPermission().then(function () { k.go('health') }) } catch (e) {} };
    var c4 = k.card('<div class="h2">🧍 My answers</div><div class="row" style="gap:6px;margin-bottom:8px"><button class="btn sm ' + (imp(h) ? 'ghost' : '') + '" data-un="met" style="flex:1">kg · cm</button><button class="btn sm ' + (imp(h) ? '' : 'ghost') + '" data-un="imp" style="flex:1">lb · ft</button></div>' +
      '<div class="sub" style="line-height:1.7">' + [['Age', A.age], ['Height', A.ht ? (imp(h) ? E().U.cmToFtIn(A.ht).join(' ft ') + ' in' : A.ht + ' cm') : null], ['Weight at check-up', A.wt ? W(h, A.wt) : null], ['Diet', A.diet], ['Cuisines', (A.cuis || []).join(', ')], ['Avoid', A.avoid], ['Train at', A.place], ['Days / minutes', (A.days || '–') + ' / ' + (A.mins || '–')]].filter(function (x) { return x[1] }).map(function (x) { return x[0] + ': <b>' + esc(x[1]) + '</b>' }).join('<br>') + '</div>' +
      '<button class="btn ghost full sm" id="hlrt" style="margin-top:8px">✏️ Retake my full check-up</button>');
    [].forEach.call(c4.querySelectorAll('[data-un]'), function (b) { b.onclick = function () { A.units = b.getAttribute('data-un'); save(); k.go('health') } });
    c4.querySelector('#hlrt').onclick = function () { test(D, k, 0) };
    var cs = k.card('<div class="h2">📲 Automatic steps</div><p class="sub">' + (h.stepAuto ? '✅ On. Last check ' + esc(h.stepSyncAt ? new Date(h.stepSyncAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–') + '. Your iPhone sends today\'s steps from Apple Health.' : 'Let your iPhone send your steps from Apple Health (phone or Apple Watch, outdoors and on the treadmill) automatically.') + '</p>' +
      '<div class="row" style="gap:6px"><button class="btn sm" id="hlas" style="flex:1">' + (h.stepAuto ? '🔁 New link / set up again' : '📲 Set it up (iPhone)') + '</button>' + (h.stepAuto ? '<button class="btn ghost sm" id="hlao" style="flex:1">Turn off</button>' : '') + '</div>');
    cs.querySelector('#hlas').onclick = function () { stepSetup(D, k, h) };
    var ao = cs.querySelector('#hlao'); if (ao) ao.onclick = function () { var S2 = k.S || window.__plS; fetch(STEPAPI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S2 && S2.t, act: 'del' }) }).catch(function () {}); h.stepAuto = 0; save(); k.go('health') };
    var c5 = k.card('<div class="h2">🔒 Privacy</div><p class="sub">Consent given ' + esc(h.consent ? h.consent.at.slice(0, 10) : '–') + ' (' + esc(h.consent ? h.consent.v : '') + '). Your health answers are private to you and not used for ads.</p><p class="sub" style="font-size:12px"><a href="/planner/privacy/#health" target="_blank" rel="noopener">Privacy policy</a> · <a href="/planner/terms/#health" target="_blank" rel="noopener">Terms</a></p><button class="btn ghost full sm" id="hlex">⬇️ Export my health data (JSON)</button><button class="btn ghost full sm" id="hldl" style="margin-top:8px;color:#ff9f43">🗑️ Delete all my health data</button>');
    c5.querySelector('#hlex').onclick = function () { download('my-health-data-' + td + '.json', JSON.stringify(D.health, null, 2), 'application/json') };
    c5.querySelector('#hldl').onclick = function () {
      var o = document.createElement('div'); o.className = 'hlq ob-wel'; document.body.appendChild(o);
      o.innerHTML = '<div class="card"><div class="h2">🗑️ Delete all health data?</div><p>This removes your check-up answers, logs, weights, measurements, plan history and health goals. It cannot be undone.</p><div class="row" style="gap:8px"><button class="btn ghost" id="hlno" style="flex:1">Keep it</button><button class="btn" id="hlyes" style="flex:1;background:#ff5a5f;color:#fff">Delete</button></div></div>';
      o.querySelector('#hlno').onclick = function () { o.remove() };
      o.querySelector('#hlyes').onclick = function () { var S3 = k.S || window.__plS; try { fetch(STEPAPI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: S3 && S3.t, act: 'del' }) }) } catch (e) {} delete D.health; D.goals = (D.goals || []).filter(function (g) { return !g.health }); D.cal = (D.cal || []).filter(function (e) { return String(e.id || '').indexOf('hl_') !== 0 }); window.__hlAuto = 1; save(); o.remove(); if (window.FX && FX.toast) FX.toast('Health data deleted'); k.go('health') } };
  }

  window.HEALTH = { pushList: pushList, sync: stepSync, dock: dock, render: render, test: test, all: all, week: week, menu: menu, grocery: grocery, X: X, Q: Q, done: function (D) { return !!(D.health && D.health.done && D.health.v2) } };
})();
