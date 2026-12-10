// Vedic reading for the Planner (Sam, 9 Dec 2026): a tentative jyotish reading calculated from real planet positions
// (astronomy-engine, MIT) with the Lahiri ayanamsa: rashi, nakshatra, lagna, houses, Vimshottari dasha, Sade Sati, Manglik,
// a daily panchang and personal muhurat dates for a purchase, from the member's birth date, time and place.
// For those who believe in it; not financial advice. window.ASTRO.calc(...) is pure (also runs in node for tests).
(function (root) {
  var A = root.Astronomy || (typeof require === 'function' ? (function () { try { return require('./lib/astronomy.min.js') } catch (e) { return null } })() : null);
  var RAS = ['Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)', 'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrischika (Scorpio)', 'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'];
  var RLORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  var NAK = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  var SYL = ['Chu Che Cho La', 'Li Lu Le Lo', 'A I U E', 'O Va Vi Vu', 'Ve Vo Ka Ki', 'Ku Gha Na Chha', 'Ke Ko Ha Hi', 'Hu He Ho Da', 'Di Du De Do', 'Ma Mi Mu Me', 'Mo Ta Ti Tu', 'Te To Pa Pi', 'Pu Sha Na Tha', 'Pe Po Ra Ri', 'Ru Re Ro Ta', 'Ti Tu Te To', 'Na Ni Nu Ne', 'No Ya Yi Yu', 'Ye Yo Bha Bhi', 'Bhu Dha Pha Dha', 'Bhe Bho Ja Ji', 'Ju Je Jo Kha', 'Ga Gi Gu Ge', 'Go Sa Si Su', 'Se So Da Di', 'Du Tha Jha Tra', 'De Do Cha Chi'];
  var DSEQ = [['Ketu', 7], ['Venus', 20], ['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17]];
  var TITHI = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
  var YOGA = ['Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
  var BADYOGA = { 0: 1, 5: 1, 8: 1, 9: 1, 12: 1, 14: 1, 16: 1, 18: 1, 26: 1 };
  var COL = { Sun: ['Gold', 'Orange', 'Red'], Moon: ['White', 'Silver', 'Cream'], Mars: ['Red', 'Coral', 'Maroon'], Mercury: ['Green', 'Emerald', 'Light green'], Jupiter: ['Yellow', 'Gold', 'Saffron'], Venus: ['White', 'Pink', 'Light blue'], Saturn: ['Navy blue', 'Black', 'Dark grey'] };
  var NUM = { Sun: 1, Moon: 2, Jupiter: 3, Rahu: 4, Mercury: 5, Venus: 6, Ketu: 7, Saturn: 8, Mars: 9 };
  var WDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var RAHUPART = [8, 2, 7, 5, 6, 4, 3];   // which 8th of the daytime is Rahu Kaal, Sun..Sat
  // good nakshatras by purchase (traditional muhurat lists)
  var GOODNAK = {
    car: [0, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], prop: [3, 4, 6, 7, 11, 16, 20, 25, 26], gold: [3, 7, 12, 13, 26, 0, 16],
    other: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 25, 26],
    // more good works (Sam, 10 Dec 2026): traditional nakshatra lists per activity
    handover: [3, 4, 7, 11, 12, 13, 16, 20, 21, 25, 26], griha: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26], bhoomi: [3, 4, 11, 13, 16, 20, 21, 22, 23, 25, 26],
    sign: [0, 3, 6, 7, 11, 12, 13, 16, 20, 21, 25, 26], biz: [0, 3, 7, 11, 12, 13, 16, 20, 21, 25, 26], invest: [0, 6, 7, 12, 13, 16, 21, 22, 23, 26],
    job: [0, 6, 7, 12, 16, 21, 26], travel: [0, 4, 6, 7, 12, 16, 21, 22, 26], wed: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26] };
  var GOODDAY = { car: [1, 3, 4, 5], prop: [1, 3, 4, 5], gold: [0, 4, 5], other: [1, 3, 4, 5], handover: [1, 3, 4, 5], griha: [1, 3, 4, 5], bhoomi: [1, 3, 4, 5], sign: [3, 4, 5], biz: [0, 3, 4, 5], invest: [3, 4], job: [0, 3, 4, 5], travel: [1, 3, 4, 5], wed: [1, 3, 4, 5] };
  var TARA = ['Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyak', 'Sadhana', 'Naidhana', 'Mitra', 'Param Mitra'], GOODTARA = { 1: 1, 3: 1, 5: 1, 7: 1, 8: 1 };
  var GOODCB = { 1: 1, 3: 1, 6: 1, 7: 1, 10: 1, 11: 1 };

  // what a planet in a house traditionally points to (short, plain readings)
  var HOUSE = ['', 'self, body and personality', 'money, family and speech', 'courage, siblings and short trips', 'home, mother, property and vehicles', 'children, education and clever ideas', 'work, health, loans and rivals', 'marriage and business partners', 'longevity, hidden matters and sudden gains or losses', 'luck, father, faith and long journeys', 'career, status and reputation', 'income, gains and friends', 'spending, foreign lands and rest'];
  var PNAT = { Sun: 'authority and confidence', Moon: 'feelings and the public', Mars: 'energy, land and drive', Mercury: 'trade, numbers and talk', Jupiter: 'wisdom, growth and luck', Venus: 'comfort, beauty and luxury', Saturn: 'hard work, patience and delay', Rahu: 'big ambition and the unusual', Ketu: 'detachment and the spiritual' };
  var BENE = { Moon: 1, Mercury: 1, Jupiter: 1, Venus: 1 };
  function HREAD(b, h) { if (!h) return ''; var hard = h === 6 || h === 8 || h === 12, kendra = h === 1 || h === 4 || h === 7 || h === 10, trik = h === 5 || h === 9 || h === 11;
    var tone = BENE[b] ? (hard ? 'blessings come with effort here' : kendra || trik ? 'a strong, helpful place' : 'helpful') : (b === 'Rahu' || b === 'Ketu') ? (h === 3 || h === 6 || h === 11 ? 'traditionally good for winning and gains' : 'brings changes to watch') : (h === 3 || h === 6 || h === 11 ? 'traditionally strong: hard work pays off' : hard ? 'a place to go slow and be careful' : 'gives push but needs patience');
    return 'Brings ' + PNAT[b] + ' to ' + HOUSE[h] + ': ' + tone + '.' }

  function norm(x) { x %= 360; return x < 0 ? x + 360 : x }
  function ayan(d) { var y = 2000 + (d - Date.UTC(2000, 0, 1, 12)) / 31557600000; return 23.857 + 0.013969 * (y - 2000) }   // Lahiri (approx. to 0.01°)
  function T(d) { return (d - Date.UTC(2000, 0, 1, 12)) / 86400000 / 36525 }
  function trop(body, d) {
    if (body === 'Moon') return A.EclipticGeoMoon(d).lon;
    if (body === 'Rahu') return norm(125.04452 - 1934.136261 * T(d));   // mean node
    return A.Ecliptic(A.GeoVector(A.Body[body], d, true)).elon;
  }
  function sid(body, d) { return norm(trop(body, d) - ayan(d)) }
  function lagna(d, lat, lon) {
    var lst = norm(A.SiderealTime(d) * 15 + lon) * Math.PI / 180, e = (23.4393 - 0.013 * T(d)) * Math.PI / 180, la = lat * Math.PI / 180;
    var asc = Math.atan2(Math.cos(lst), -(Math.sin(lst) * Math.cos(e) + Math.tan(la) * Math.sin(e))) * 180 / Math.PI;
    return norm(norm(asc) - ayan(d));
  }
  // local wall time → UTC Date, using the place's IANA time zone (handles historic offsets, e.g. Nepal +5:30 before 1986)
  function zoned(ymd, hm, tz) {
    var p = ymd.split('-').map(Number), q = (hm || '12:00').split(':').map(Number), guess = Date.UTC(p[0], p[1] - 1, p[2], q[0], q[1]);
    if (!tz || typeof Intl === 'undefined') return new Date(guess);
    var off = function (t) { var f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(t)), o = {};
      f.forEach(function (x) { o[x.type] = +x.value }); return Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second) - t };
    var t = guess - off(guess); t = guess - off(t); return new Date(t);
  }
  function dasha(moonL, birth, now) {
    var nk = Math.floor(moonL / (360 / 27)), frac = (moonL % (360 / 27)) / (360 / 27), i = nk % 9, Y = 365.2425 * 864e5;
    var t = birth.getTime() - frac * DSEQ[i][1] * Y, out = [];
    for (var n = 0; n < 18; n++) { var L = DSEQ[(i + n) % 9], end = t + L[1] * Y; out.push({ lord: L[0], from: new Date(t), to: new Date(end) }); t = end }
    var cur = out.filter(function (x) { return x.from <= now && now < x.to })[0], sub = null;
    if (cur) { var j = DSEQ.map(function (x) { return x[0] }).indexOf(cur.lord), tt = cur.from.getTime(), md = DSEQ[j][1];
      for (var m = 0; m < 9; m++) { var L2 = DSEQ[(j + m) % 9], e2 = tt + md * L2[1] / 120 * Y; if (now >= tt && now < e2) { sub = { lord: L2[0], from: new Date(tt), to: new Date(e2) }; break } tt = e2 } }
    return { list: out, cur: cur, sub: sub };
  }
  function sun(obs, day) {   // sunrise/sunset on a local day (search from local midnight)
    var r = A.SearchRiseSet(A.Body.Sun, obs, +1, day, 1.2), s = r ? A.SearchRiseSet(A.Body.Sun, obs, -1, r.date, 1) : null;
    return r && s ? { rise: r.date, set: s.date } : null;
  }
  function panchang(d) {
    var su = sid('Sun', d), mo = sid('Moon', d), el = norm(mo - su), t = Math.floor(el / 12), y = Math.floor(norm(su + mo + 2 * ayan(d) - 2 * ayan(d)) / (360 / 27));
    return { tithi: t + 1, paksha: t < 15 ? 'Shukla' : 'Krishna', tname: t === 14 ? 'Purnima' : t === 29 ? 'Amavasya' : TITHI[t % 15], nak: Math.floor(mo / (360 / 27)), yoga: Math.floor(norm(su + mo) / (360 / 27)), moonSign: Math.floor(mo / 30), sunSign: Math.floor(su / 30) };
  }
  function fmtT(d, tz) { try { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz || undefined }) } catch (e) { return d.toISOString().slice(11, 16) } }

  // the whole reading: o = {name, dob 'YYYY-MM-DD', tob 'HH:MM' or '', bplace {lat,lon,tz,name}, cplace {lat,lon,tz,name}, type car|prop|gold|other, days}
  function calc(o) {
    if (!A) return { err: 'lib' };
    // o.chart (Sam, 10 Dec 2026): a chart typed in from the family cheena {lagna 0-11, signs {Sun..Ketu: 0-11}, nak 0-26 or null, pada 1-4 or null}; dob optional (for the dasha)
    var C = o.chart, now = new Date(), known = C ? true : !!o.tob, birth = o.dob ? zoned(o.dob, (C ? '' : o.tob) || '12:00', o.bplace && o.bplace.tz) : null;
    var P = {};
    if (C) { ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].forEach(function (b) { P[b] = C.signs[b] != null ? C.signs[b] * 30 + 15 : null });
      if (P.Rahu != null && P.Ketu == null) P.Ketu = norm(P.Rahu + 180); if (P.Ketu != null && P.Rahu == null) P.Rahu = norm(P.Ketu + 180);
      if (C.nak != null) { var mn = C.nak * 360 / 27 + ((C.pada || 2.5) - 0.5) * 360 / 108; if (Math.floor(mn / 30) === C.signs.Moon || C.signs.Moon == null) P.Moon = mn } }
    else { ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'].forEach(function (b) { P[b] = sid(b, birth) }); P.Ketu = norm(P.Rahu + 180) }
    Object.keys(P).forEach(function (b) { if (P[b] == null) delete P[b] });
    var moon = P.Moon, nk = Math.floor(moon / (360 / 27)), pada = Math.floor((moon % (360 / 27)) / (360 / 108)) + 1, ms = Math.floor(moon / 30);
    var unsure = C && C.nak == null ? 'nakc' : null;
    if (!C && !known) { var a0 = sid('Moon', zoned(o.dob, '00:00', o.bplace && o.bplace.tz)), a1 = sid('Moon', zoned(o.dob, '23:59', o.bplace && o.bplace.tz)); if (Math.floor(a0 / (360 / 27)) !== Math.floor(a1 / (360 / 27))) unsure = 'nak'; if (Math.floor(a0 / 30) !== Math.floor(a1 / 30)) unsure = 'sign' }
    var lg = C ? (C.lagna != null ? C.lagna * 30 + 15 : null) : known && o.bplace ? lagna(birth, o.bplace.lat, o.bplace.lon) : null, ls = lg != null ? Math.floor(lg / 30) : null;
    var house = function (L) { return ls == null ? null : ((Math.floor(L / 30) - ls + 12) % 12) + 1 };
    var planets = Object.keys(P).map(function (b) { var L = P[b]; return { b: b, sign: Math.floor(L / 30), deg: L % 30, nak: Math.floor(L / (360 / 27)), house: house(L) } });
    var D = birth && !(C && C.nak == null) ? dasha(moon, birth, now) : { list: [], cur: null, sub: null };
    var satNow = Math.floor(sid('Saturn', now) / 30), fromMoon = ((satNow - ms + 12) % 12) + 1, sade = fromMoon === 12 ? 'rising' : fromMoon === 1 ? 'peak' : fromMoon === 2 ? 'setting' : null;
    var marsH = P.Mars == null ? null : house(P.Mars), marsM = ((Math.floor(P.Mars / 30) - ms + 12) % 12) + 1, mang = { 1: 1, 2: 1, 4: 1, 7: 1, 8: 1, 12: 1 };
    var manglik = (marsH && mang[marsH]) || mang[marsM] ? (marsH && mang[marsH] && mang[marsM] ? 'yes' : 'mild') : 'no';
    // personal muhurat: the next days at the place they live, ranked
    var res = { fromChart: !!C, known: known, unsure: unsure, birthUTC: birth, planets: planets, moonSign: ms, nak: nk, pada: pada, lagna: ls, lagnaDeg: lg, dasha: D, sade: sade, manglik: manglik,
      rasi: RAS[ms], nakName: NAK[nk], syl: SYL[nk].split(' ')[pada - 1], nakLord: DSEQ[nk % 9][0], lagnaName: ls != null ? RAS[ls] : null, lagnaLord: ls != null ? RLORD[ls] : null, moonLord: RLORD[ms] };
    res.houses = ls == null ? [] : planets.map(function (p) { return { b: p.b, h: p.house, txt: HREAD(p.b, p.house) } }).sort(function (a, b) { return a.h - b.h });
    var lords = [res.lagnaLord, res.moonLord].filter(Boolean); res.colours = []; lords.forEach(function (l) { (COL[l] || []).forEach(function (c) { if (res.colours.indexOf(c) < 0) res.colours.push(c) }) }); res.colours = res.colours.slice(0, 5);
    res.numbers = [NUM[res.lagnaLord], NUM[res.moonLord], NUM[res.nakLord]].filter(function (x, i, a) { return x && a.indexOf(x) === i });
    var cp = o.cplace || o.bplace; res.days = [];
    if (cp) {
      var obs = new A.Observer(cp.lat, cp.lon, 0), type = GOODNAK[o.type] ? o.type : 'other', start = zoned(new Date().toISOString().slice(0, 10), '00:00', cp.tz);
      for (var i = 0; i <= (o.days || 45); i++) {
        var day0 = new Date(start.getTime() + i * 864e5), sr = sun(obs, day0); if (!sr) continue;
        var pc = panchang(sr.rise), wd = new Date(sr.rise.getTime() + 6 * 36e5).getUTCDay();
        try { wd = new Date(sr.rise).toLocaleDateString('en-US', { weekday: 'short', timeZone: cp.tz }); wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd) } catch (e) {}
        var tn = ((pc.nak - nk + 27) % 27), tara = tn % 9, cb = ((pc.moonSign - ms + 12) % 12) + 1, score = 0, why = [], warn = [];
        if (GOODNAK[type].indexOf(pc.nak) >= 0) { score += 3; why.push(NAK[pc.nak] + ' nakshatra') } else if ([1, 5, 8, 17, 18].indexOf(pc.nak) >= 0) { score -= 2; warn.push(NAK[pc.nak] + ' nakshatra') }
        if (GOODDAY[type].indexOf(wd) >= 0) { score += 2; why.push(WDAY[wd]) } else if (wd === 2 || wd === 6) { score -= 2; warn.push(WDAY[wd]) }
        if (GOODTARA[tara]) { score += 2; why.push(TARA[tara] + ' tara') } else if (tara === 2 || tara === 4 || tara === 6) { score -= 3; warn.push(TARA[tara] + ' tara') }
        if (GOODCB[cb]) { score += 2; why.push('Chandra bala') } else if (cb === 8 || cb === 12) { score -= 2; warn.push('Moon ' + cb + 'th from yours') }
        var tt = pc.tithi % 15; if (pc.tithi === 30 || tt === 4 || tt === 9 || tt === 14) { score -= 3; warn.push(pc.tname) } else if (pc.paksha === 'Shukla') { score += 1; why.push('Shukla ' + pc.tname) }
        if (BADYOGA[pc.yoga]) { score -= 1; warn.push(YOGA[pc.yoga] + ' yoga') }
        if (pc.nak === 7 && wd === 4) { score += 3; why.unshift('Guru Pushya yoga ✨') }
        var len = sr.set - sr.rise, part = len / 8, rk = RAHUPART[wd] - 1, mid = new Date(sr.rise.getTime() + len / 2);
        var r0 = sr.rise.getTime() + rk * part, r1 = r0 + part, a0 = mid.getTime() - len / 30, a1 = mid.getTime() + len / 30;
        if (a0 < r1 && a1 > r0) { if (a0 >= r0) a0 = r1; else a1 = Math.min(a1, r0) }   // never inside Rahu Kaal
        var abh = wd === 3 || a1 - a0 < 10 * 6e4 ? null : fmtT(new Date(a0), cp.tz) + '–' + fmtT(new Date(a1), cp.tz);
        res.days.push({ date: sr.rise, wd: wd, score: score, why: why, warn: warn, tithi: pc.paksha + ' ' + pc.tname, nak: NAK[pc.nak], yoga: YOGA[pc.yoga],
          rise: fmtT(sr.rise, cp.tz), set: fmtT(sr.set, cp.tz), abhijit: abh, after: fmtT(new Date(r1), cp.tz),
          rahu: fmtT(new Date(sr.rise.getTime() + rk * part), cp.tz) + '–' + fmtT(new Date(sr.rise.getTime() + (rk + 1) * part), cp.tz) });
      }
      res.best = res.days.filter(function (x) { return x.score >= 5 && !x.warn.length }).sort(function (a, b) { return b.score - a.score || a.date - b.date }).slice(0, 5).sort(function (a, b) { return a.date - b.date });
      if (res.best.length < 3) res.best = res.days.slice().sort(function (a, b) { return b.score - a.score || a.date - b.date }).slice(0, 4).sort(function (a, b) { return a.date - b.date });
      res.today = res.days[0];
      // festivals (approximate, by tithi at sunrise): Akshaya Tritiya, Dhanteras
      res.fest = [];
      for (var j = 1; j <= 400 && res.fest.length < 2; j += 1) {
        var dd = new Date(start.getTime() + j * 864e5 + 6 * 36e5), p2 = panchang(dd);
        if (p2.tithi === 3 && p2.sunSign === 0 && !res.fest.some(function (x) { return x.n === 'Akshaya Tritiya' })) res.fest.push({ n: 'Akshaya Tritiya', d: dd, tip: 'Traditionally the best day of the year to buy gold and start something new.' });
        if (p2.tithi === 28 && p2.sunSign === 6 && !res.fest.some(function (x) { return x.n === 'Dhanteras' })) res.fest.push({ n: 'Dhanteras', d: dd, tip: 'Traditionally a day to buy gold, silver, utensils and vehicles.' });
      }
    }
    return res;
  }
  var api = { calc: calc, zoned: zoned, RAS: RAS, NAK: NAK, WDAY: WDAY, HOUSE: HOUSE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ASTROCALC = api;
})(typeof window !== 'undefined' ? window : this);
