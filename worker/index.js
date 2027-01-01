// Small router in front of the static site.
// agents.samsuryarealty.com  -> the Agent Pro portal lives at its root (the rest of the site works as usual).
// samsuryarealty.com/agent/  -> moves to the agent domain once AGENT_HOST is set in wrangler.jsonc.
export default {
  async scheduled(event, env, ctx) {   // every 5 minutes: each member's own reminders go out as phone notifications; every 10 minutes Planner data is copied back to the Google Sheet
    ctx.waitUntil(pushDue(env).catch(() => {}));
    if (new Date(event.scheduledTime || Date.now()).getUTCMinutes() % 10 < 5) ctx.waitUntil(acSync(env));
    { const d0 = new Date(event.scheduledTime || Date.now()); if (d0.getUTCHours() === 5 && d0.getUTCMinutes() >= 30 && d0.getUTCMinutes() < 35) ctx.waitUntil(buildCheck(env).catch(() => {}));
      if (d0.getUTCHours() === 5 && d0.getUTCMinutes() >= 40 && d0.getUTCMinutes() < 45) ctx.waitUntil(newsCheck(env).catch(() => {}));
      if (d0.getUTCHours() === 7 && d0.getUTCMinutes() < 5) ctx.waitUntil(actPush(env).catch(() => {}));
      if (d0.getUTCMinutes() % 15 < 5) ctx.waitUntil(mktAlert(env).catch(() => {}));   // 📈 big market news → phone alerts for members who switched them on   // 11:00 Dubai: a nudge to members who haven't set a goal yet
      if (d0.getUTCDay() === 6 && d0.getUTCHours() === 16 && d0.getUTCMinutes() < 5) ctx.waitUntil(mktDraft(env).catch(() => {})); }   // Saturday 20:00 Dubai: this week's market news, waiting for Sam's OK   // 09:40 Dubai: news for buyers' projects and areas   // 09:30 Dubai: construction % changes (after the 06:17 DLD refresh)
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Always serve over HTTPS (the browser shows "Not Secure" on http://). Cloudflare's "Always Use HTTPS" setting covers every path;
    // this covers the pages the worker sees first (home, portal, policies) even if that setting is off.
    if (url.protocol === "http:" && !/^(localhost|127\.)/.test(url.hostname)) { url.protocol = "https:"; return Response.redirect(url.toString(), 301); }
    // AGENT_HOST: the agent site's domain(s), comma-separated (e.g. "dataproagent.ae,www.dataproagent.ae"). The first is the main one.
    const hosts = String(env.AGENT_HOST || "").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
    const onAgents = hosts.includes(url.hostname) || url.hostname.startsWith("agents.");
    const p = url.pathname;
    // Home Like Home preview lives at hlh.samsuryarealty.com (and samsuryarealty.com/hlh/): the subdomain's root serves /hlh/.
    // Planner calendar feed (Google Calendar / iPhone subscribe here): proxies the Apps Script .ics so calendars get a plain URL.
    if (p === "/api/pl/sig") return plSig(env, url);
    if (p === "/api/pl/sheetping") {   // is the Google Sheet script answering? only "json" or the error page's title, never anyone's data (Sam, 23 Dec 2026)
      try { const r = await fetch(PL_API, { method: "POST", body: new URLSearchParams({ a: "pl_ver", t: "x" }), redirect: "follow" }); const tx = await r.text(); let ok = false; try { JSON.parse(tx); ok = true; } catch (e) {}
        const m = tx.match(/<title>([^<]{0,120})<\/title>/i), b = tx.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").match(/(Exception|Error|Service|quota|Authorization|limit)[^.]{0,140}/i);
        let n = 0; try { n = env.DB ? ((await env.DB.prepare("SELECT COUNT(*) c FROM plsignq").first()) || {}).c || 0 : 0; } catch (e) {}
        return new Response(JSON.stringify({ sheet: ok ? "json" : "not-json", status: r.status, title: m ? m[1] : "", why: ok ? "" : (b ? b[0] : tx.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200)), local_signups: n }), { headers: { "content-type": "application/json", "cache-control": "no-store" } }); }
      catch (e) { return new Response(JSON.stringify({ sheet: "unreachable", why: String(e).slice(0, 160) }), { headers: { "content-type": "application/json" } }); }
    }   // tiny "is there a new version?" answer instead of the whole 430 KB page (audit M4)
    if (p === "/api/pl/acct") return acApi(request, env, ctx);
    if (p === "/api/pl/push") return pushApi(request, env, url);
    if (p === "/api/pl/team") return teamApi(request, env);
    if (p === "/api/pl/hh") return hhApi(request, env);   // 👫 household: share the money view with a partner   // 🧭 Manager Command Centre teams
    if (p === "/api/pl/co") return coApi(request, env);   // company packages   // push notifications to all members   // Planner logins, loads and saves (D1)
    if (p === "/api/pl/profask" || p === "/api/pl/profasks") return profAsk(request, env, url);
    if (p === "/api/pl/mktnews") return request.method === "POST" ? mktSub(request, env) : mktNews(url, ctx);   // 📈 market news headlines for the Planner's Market news app (Sam, 30 Dec 2026)   // professions people looked for and did not find (job title only)
    if (p.startsWith("/api/pl/")) return plApi(request, env, url);
    if (p === "/api/ics") {
      const k = (url.searchParams.get("k") || "").replace(/[^a-f0-9]/gi, "").slice(0, 40);
      const r = await fetch("https://script.google.com/macros/s/AKfycbzL_iF14unTfwziL1wRoB7uFWhXynmWX99ffPtOLHN6qG9yRkqJ-NZNSq9sX7feOTvH/exec?a=pl_ics&k=" + k, { redirect: "follow" });
      return new Response(icsTidy(await r.text()), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "max-age=900" } });
    }
    // Android app (Google Play, package com.samsuryarealty.planner): proves the app and this site belong together, so it opens full screen.
    if (p === "/.well-known/assetlinks.json") return new Response(JSON.stringify([{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: "com.samsuryarealty.planner", sha256_cert_fingerprints: ["06:B5:FB:E8:0D:85:D4:A4:8F:86:E6:54:55:93:93:44:35:F0:53:0F:B5:12:7A:CF:64:F5:A0:80:97:67:3B:2A", "3B:B4:BF:E0:3F:10:C1:B1:53:B5:EB:10:1C:CA:F9:AF:EA:03:0D:E4:D7:51:29:1A:DC:52:AF:D6:26:C6:43:EF"] } }]), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=3600", "Access-Control-Allow-Origin": "*" } });
    // Wealth Path Planner lives at planner.samsuryarealty.com (and samsuryarealty.com/planner/): the subdomain's root serves /planner/.
    if (/^planner\./.test(url.hostname) && (p === "/" || p === "/index.html")) {
      url.pathname = "/planner/";
      return fresh(await env.ASSETS.fetch(new Request(url.toString(), request)));
    }
    if (/^(www\.)?hlh\./.test(url.hostname) && (p === "/" || p === "/index.html")) {
      url.pathname = "/hlh/";
      return fresh(await env.ASSETS.fetch(new Request(url.toString(), request)));
    }
    if (p === "/api/story") return story();
    // IncomeOS lives at /incomeos. Until the app is hosted (INCOMEOS_ORIGIN set in wrangler.jsonc), visitors go to the early-access page.
    if (/^\/incomes?os(\/|$)/i.test(p) && !p.startsWith("/incomeos")) { url.pathname = p.replace(/^\/incomes?os/i, "/incomeos"); return Response.redirect(url.toString(), 301); }
    if (p === "/incomeos" || p.startsWith("/incomeos/")) {
      const origin = String(env.INCOMEOS_ORIGIN || "").replace(/\/$/, "");
      if (!origin) return Response.redirect(new URL("/build-your-deposit/", url).toString(), 302);
      const up = new Request(origin + p + url.search, request);           // the app is built with basePath /incomeos
      up.headers.set("x-forwarded-host", url.host); up.headers.set("x-forwarded-proto", "https");
      return fetch(up, { redirect: "manual" });
    }
    if (onAgents) {
      if (p === "/agent" || p.startsWith("/agent/")) {           // old portal path -> the subdomain root
        url.pathname = "/" + p.replace(/^\/agent\/?/, "");
        return Response.redirect(url.toString(), 301);
      }
      if (p === "/legal" || p.startsWith("/legal/")) {         // DealPro's own policies (no SamSurya Realty wording)
        url.pathname = "/dpa-legal" + p.replace(/^\/legal/, "");
        return env.ASSETS.fetch(new Request(url.toString(), request));
      }
      if (p === "/" || p === "/index.html") {                    // root = the portal
        url.pathname = "/agent/";
        return fresh(await env.ASSETS.fetch(new Request(url.toString(), request)));
      }
    } else if (hosts.length && (p === "/pricing" || p.startsWith("/pricing/"))) {   // Sam: no paid plans / DealPro on samsuryarealty.com
      url.hostname = hosts[0];
      return Response.redirect(url.toString(), 301);
    } else if (hosts.length && (p === "/agent" || p.startsWith("/agent/"))) {
      url.hostname = hosts[0];
      url.pathname = "/";
      return Response.redirect(url.toString(), 301);
    }
    return fresh(await env.ASSETS.fetch(request));
  }
};
// Pages (HTML) always revalidate, so a phone never keeps an old copy of the portal after an update.
function fresh(res) {
  if (!/text\/html/.test(res.headers.get("content-type") || "")) return res;
  const r = new Response(res.body, res); r.headers.set("Cache-Control", "no-cache"); return r;
}

// Sam's life-story series: finds "Part 1" to "Part 6" on his YouTube channel by title, so a part shows on the site as soon as he uploads it.
// A title counts when it has "Part N" plus one of STORY_WORDS (e.g. "My Story Part 1", "Beyond the Mountains | Part 2").
const YT_HANDLE = "https://www.youtube.com/@SamtheRealRealtor";
const YT_ID = "UCqzHM5IKM_xEO-vexLv5Ygw";
const STORY_WORDS = /beyond the mountains|my story|my life|biography|autobiography/i;
async function story() {
  const cache = caches.default, key = new Request("https://samsuryarealty.com/api/story?v=1");
  const hit = await cache.match(key); if (hit) return hit;
  const parts = {};
  try {
    let id = YT_ID;
    try { const h = await (await fetch(YT_HANDLE, { headers: { "accept-language": "en" } })).text(); const m = h.match(/rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) || h.match(/"externalId":"(UC[\w-]{22})"/); if (m) id = m[1]; } catch (e) {}
    const x = await (await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + id)).text();
    for (const e of x.split("<entry>").slice(1)) {
      const v = (e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
      const t = ((e.match(/<title>([^<]*)<\/title>/) || [])[1] || "").replace(/&amp;/g, "&");
      const n = (t.match(/\bpart\s*([1-6])\b/i) || [])[1];
      if (v && n && STORY_WORDS.test(t) && !parts[n]) parts[n] = { id: v, title: t.slice(0, 120) };
    }
  } catch (e) {}
  const res = new Response(JSON.stringify({ parts }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=900" } });
  await cache.put(key, res.clone()); return res;
}

// ---------- Planner shared server (Cloudflare D1, binding DB) ----------
// Members: a random id kept in their Planner (D.grow.uid). Only first names, levels and short texts are public.
// Admin actions are checked against the Planner login (Apps Script pl_load says whether the token is an admin).
const PL_API = "https://script.google.com/macros/s/AKfycbzL_iF14unTfwziL1wRoB7uFWhXynmWX99ffPtOLHN6qG9yRkqJ-NZNSq9sX7feOTvH/exec";
let plReady = false; const plAdm = new Map();
const cut = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const okId = v => /^[a-z0-9]{12,40}$/i.test(String(v || ""));
const SKIN_FREE = 3;   // free deep AI skin scans per member (Sam, 27 Dec 2026)
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function plInit(db) {
  if (plReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS challenge (uid TEXT, ym TEXT, cid TEXT, days INTEGER DEFAULT 0, last TEXT, name TEXT, PRIMARY KEY (uid, ym))"),
    db.prepare("CREATE TABLE IF NOT EXISTS wins (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, name TEXT, text TEXT, at TEXT, ok INTEGER DEFAULT 0)"),
    db.prepare("CREATE TABLE IF NOT EXISTS buddies (uid TEXT PRIMARY KEY, name TEXT, lv INTEGER, goal TEXT, job TEXT, em TEXT, at TEXT, wants TEXT)"),
    // usage: who uses the Planner, how many minutes a day, on which device (for testing, support and the later donation ask)
    db.prepare("CREATE TABLE IF NOT EXISTS users (em TEXT PRIMARY KEY, name TEXT, first TEXT, last TEXT, days INTEGER DEFAULT 0, secs INTEGER DEFAULT 0, plat TEXT, mail INTEGER DEFAULT 1)"),
    db.prepare("CREATE TABLE IF NOT EXISTS usage (em TEXT, day TEXT, secs INTEGER DEFAULT 0, opens INTEGER DEFAULT 0, tabs TEXT, PRIMARY KEY (em, day))"),
    db.prepare("CREATE TABLE IF NOT EXISTS toks (t TEXT PRIMARY KEY, em TEXT, day TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS mails (em TEXT, kind TEXT, at TEXT, PRIMARY KEY (em, kind))"),
    db.prepare("CREATE TABLE IF NOT EXISTS newssub (em TEXT, comm TEXT, at TEXT, PRIMARY KEY (em, comm))"),   // 📰 buyers' communities, for the monthly big-news email (Sam, 22 Dec 2026)
    db.prepare("CREATE TABLE IF NOT EXISTS conf (k TEXT PRIMARY KEY, v TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS rems (em TEXT, id TEXT, day TEXT, title TEXT, note TEXT, sent TEXT, PRIMARY KEY (em, id))"),
    db.prepare("CREATE TABLE IF NOT EXISTS trems (em TEXT, id TEXT, day TEXT, tto TEXT, tname TEXT, owner TEXT, subj TEXT, body TEXT, sent TEXT, PRIMARY KEY (em, id))"),
    // account deletions: the Planner data is wiped at once; Sam removes the login row from the members sheet and ticks it done
    db.prepare("CREATE TABLE IF NOT EXISTS dels (em TEXT PRIMARY KEY, name TEXT, at TEXT, done TEXT)"),
    // reports from members: a buddy listing, a wins-wall post or an AI-written script they find offensive or wrong (store policy)
    db.prepare("CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT, ref TEXT, text TEXT, why TEXT, by TEXT, at TEXT, done TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS bugs (id INTEGER PRIMARY KEY AUTOINCREMENT, by TEXT, em TEXT, tab TEXT, ver TEXT, ua TEXT, txt TEXT, errs TEXT, at TEXT, st TEXT DEFAULT 'open', note TEXT, fixed TEXT)")
  ]);
  plReady = true;
}
async function plIsAdmin(t) {
  t = cut(t, 80); if (!t) return false;
  const c = plAdm.get(t); if (c && c.exp > Date.now()) return c.ok;
  try { if (globalThis.__acdb) { const r = await globalThis.__acdb.prepare("SELECT admin, iss FROM acct WHERE t = ?1").bind(t).first(); if (r) { const ok1 = !!r.admin && !(+r.iss > 0 && Date.now() - r.iss > AC_LIFE_ADM); plAdm.set(t, { ok: ok1, exp: Date.now() + 10 * 60 * 1000 }); return ok1; } } } catch (e) {}
  let ok = false;
  try { const r = await fetch(PL_API, { method: "POST", body: new URLSearchParams({ a: "pl_load", t }), redirect: "follow" }); const j = await r.json(); ok = !!(j && j.ok && j.s && j.s.admin); } catch (e) {}
  plAdm.set(t, { ok, exp: Date.now() + 10 * 60 * 1000 }); return ok;
}
// any signed-in Planner member (not only admins): the token is in the D1 accounts or the Apps Script says it loads
const plOk = new Map();
async function plValid(t) {
  t = cut(t, 80); if (!t) return false;
  const c = plOk.get(t); if (c && c.exp > Date.now()) return c.ok;
  let ok = false;
  try { if (globalThis.__acdb) { const r = await globalThis.__acdb.prepare("SELECT admin, iss FROM acct WHERE t = ?1").bind(t).first(); if (r) { if (+r.iss > 0 && Date.now() - r.iss > (r.admin ? AC_LIFE_ADM : AC_LIFE)) { plOk.set(t, { ok: false, exp: Date.now() + 6e4 }); return false; } ok = true; } } } catch (e) {}
  if (!ok) { try { const r = await fetch(PL_API, { method: "POST", body: new URLSearchParams({ a: "pl_load", t }), redirect: "follow" }); const j = await r.json(); ok = !!(j && j.ok); } catch (e) {} }
  plOk.set(t, { ok, exp: Date.now() + 10 * 60 * 1000 }); return ok;
}
async function sha(x) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function mailKey(db) {
  let r = await db.prepare("SELECT v FROM conf WHERE k = 'mailkey'").first(); if (r) return r.v;
  const k = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, "0")).join("");
  await db.prepare("INSERT OR IGNORE INTO conf (k, v) VALUES ('mailkey', ?1)").bind(k).run();
  return (await db.prepare("SELECT v FROM conf WHERE k = 'mailkey'").first()).v;
}
// a Planner login token -> its email, checked with the Planner server once a day per token
function newsComm(x) { x = String(x || "").replace(/[^A-Za-z0-9\u0600-\u06FF &'()./-]/g, " ").replace(/\s+/g, " ").trim(); return x.length >= 3 && x.length <= 60 ? x : ""; }
async function plWho(db, t, emHint, today) {
  t = cut(t, 80); if (!t) return null; const th = await sha("t:" + t);
  const c = await db.prepare("SELECT em, day FROM toks WHERE t = ?1").bind(th).first();
  if (c && c.day === today) return c.em;
  try { await acInit(db); const r = await db.prepare("SELECT em, admin, iss FROM acct WHERE t = ?1").bind(t).first(); if (r && +r.iss > 0 && Date.now() - r.iss > (r.admin ? AC_LIFE_ADM : AC_LIFE)) return null; if (r && r.em) { await db.prepare("INSERT INTO toks (t, em, day) VALUES (?1, ?2, ?3) ON CONFLICT(t) DO UPDATE SET em = excluded.em, day = excluded.day").bind(th, r.em, today).run(); return r.em; } } catch (e) {}
  let em = null;
  try { const r = await fetch(PL_API, { method: "POST", body: new URLSearchParams({ a: "pl_load", t }), redirect: "follow" }); const j = await r.json(); if (j && j.ok && j.s) em = cut((j.s.em || emHint || ""), 120).toLowerCase(); } catch (e) { if (c) return c.em; }
  if (!em || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return null;
  await db.prepare("INSERT INTO toks (t, em, day) VALUES (?1, ?2, ?3) ON CONFLICT(t) DO UPDATE SET em = excluded.em, day = excluded.day").bind(th, em, today).run();
  return em;
}
// Engagement score (Sam, 8 Dec 2026): who uses the Planner most and uses the most of it.
// score = active days x 2 + minutes / 10 (max 300) + features used x 10; features = different screens opened (Goals, Money, Portfolio, Calendar, Studio, School...)
async function plRank(db) {
  const r = await db.prepare("SELECT u.em, u.name, u.first, u.last, u.days, u.secs, (SELECT GROUP_CONCAT(x.tabs, ',') FROM usage x WHERE x.em = u.em) AS tabs FROM users u").all();
  const out = r.results.map(u => {
    const f = new Set(String(u.tabs || "").split(",").map(x => x.trim()).filter(x => x && x !== "admin"));
    const mins = Math.round((u.secs || 0) / 60), score = (u.days || 0) * 2 + Math.min(300, Math.round(mins / 10)) + f.size * 10;
    return { em: u.em, name: u.name, first: u.first, last: u.last, days: u.days || 0, mins, feats: f.size, fl: [...f].slice(0, 20).join(", "), score,
      since: Math.floor((Date.now() - new Date(u.first || Date.now()).getTime()) / 864e5) };
  }).sort((a, b) => b.score - a.score);
  out.forEach((x, i) => { x.rank = i + 1; x.top = i < Math.max(10, Math.ceil(out.length * 0.25)) });   // top quarter (at least the top 10)
  return out;
}
// Donation ask: members 6+ months in, in the top quarter (or well used), once a month at most, only when Sam has set a donation link
const DON_DAYS = 180;
const LIFE_DAYS = 14;   // days in a row for the lifetime free code
const unsubTok = async (db, em) => (await sha("u:" + (await mailKey(db)) + ":" + em)).slice(0, 20);
// Planner feed clean-up (Sam, 9 Dec 2026): steps that "Plan it for me" puts on the calendar (UID gp...) show in the
// phone calendar but no longer pop a reminder, and copies of the same step (same title, start and repeat) appear once.
function icsTidy(t) {
  const parts = String(t || "").split(/(?=BEGIN:VEVENT)/), seen = new Set();
  let out = "";
  parts.forEach((p, i) => {
    if (i === 0 || !p.startsWith("BEGIN:VEVENT")) { out += p; return; }
    const end = p.indexOf("END:VEVENT"); if (end < 0) { out += p; return; }
    let ev = p.slice(0, end + 10); const rest = p.slice(end + 10);
    const get = (k) => ((ev.match(new RegExp("^" + k + "[^\\r\\n]*", "m")) || [""])[0]).replace(/^[^:]*:/, "");
    const key = get("SUMMARY") + "|" + get("DTSTART") + "|" + get("RRULE");
    if (seen.has(key)) { out += rest.replace(/^\r?\n/, ""); return; }
    seen.add(key);
    if (/^UID:gp/m.test(ev)) ev = ev.replace(/BEGIN:VALARM[\s\S]*?END:VALARM\r?\n?/g, "");
    if (/^UID:rent/m.test(ev) && !/TRIGGER:-P14D/.test(ev)) ev = ev.replace(/END:VEVENT$/, "BEGIN:VALARM\r\nTRIGGER:-P14D\r\nACTION:DISPLAY\r\nDESCRIPTION:Rent cheque in 2 weeks\r\nEND:VALARM\r\nEND:VEVENT");
    out += ev + rest;
  });
  return out;
}

// community writes need a signed-in member, and a buddy or challenge entry can only be changed by the member who made it (audit WPP-H2, 19 Dec 2026)
let plOwnReady = false;
async function plOwnInit(db) { if (plOwnReady) return; for (const tb of ["buddies", "challenge"]) { try { await db.prepare("ALTER TABLE " + tb + " ADD COLUMN own TEXT").run(); } catch (e) {} } plOwnReady = true; }
async function plOwner(db, tb, where, binds, t) {   // true when this member may write the row
  const h = await sha("o:" + t), r = await db.prepare("SELECT own FROM " + tb + " WHERE " + where).bind(...binds).first();
  return { ok: !r || !r.own || r.own === h, h };
}
let PLSIG_C = null;
async function plSig(env, url) {
  if (!PLSIG_C || Date.now() - PLSIG_C.at > 30000) {
    let r = await env.ASSETS.fetch(new Request(url.origin + "/planner/")); if (r.status >= 300 && r.status < 400 && r.headers.get("location")) r = await env.ASSETS.fetch(new Request(new URL(r.headers.get("location"), url.origin).toString()));
    if (!r.ok) return new Response(JSON.stringify({ ok: false }), { status: 502, headers: { "content-type": "application/json" } }); const t = await r.text();
    const m = t.match(/(?:src|href)="[^"?]+\.(?:js|css)\?v=\d+"/g) || [];
    PLSIG_C = { at: Date.now(), b: JSON.stringify({ ok: true, sig: m.join(" "), h: (await sha("pg:" + t)).slice(0, 16) }) };
  }
  return new Response(PLSIG_C.b, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
}
// at most 20 code look-ups per member in 15 minutes (team and household codes; audit L4)
async function peekOk(db, t) { const k = "peek:" + String(t).slice(0, 80), now = Date.now(); await acInit(db);
  const f = await db.prepare("SELECT n, until FROM acct_fail WHERE em = ?1").bind(k).first(); if (f && f.until > now && f.n >= 20) return false;
  await db.prepare("INSERT INTO acct_fail (em, n, until) VALUES (?1, 1, ?2) ON CONFLICT(em) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = CASE WHEN until < ?3 THEN ?2 ELSE until END").bind(k, now + 15 * 60000, now).run(); return true; }
async function plApi(request, env, url) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await plInit(db); globalThis.__acdb = db;
  const route = url.pathname.slice(8), now = new Date().toISOString(), today = now.slice(0, 10);
  let b = {}; if (request.method === "POST") { const raw = await request.text(); try { b = JSON.parse(raw || "{}"); } catch (e) {
    // Android automation apps (MacroDroid, Tasker…) may post the bank SMS as plain text or a form, and an SMS with quotes breaks hand-made JSON (Sam, 13 Dec 2026)
    if (route === "spend" && url.searchParams.get("k")) { let t = raw; try { const f = new URLSearchParams(raw); if (f.get("sms")) t = f.get("sms"); } catch (e2) {} const mm = t.match(/"sms"\s*:\s*"([\s\S]*)"\s*}?\s*$/); b = { sms: mm ? mm[1] : t }; }
    else return J({ ok: false, err: "bad" }, 400); } }
  // monthly challenge: join / tick a day, and the live count
  if (route === "ch") {
    const ym = cut(url.searchParams.get("ym") || b.ym || today.slice(0, 7), 7);
    if (request.method === "POST") {
      if (!okId(b.uid)) return J({ ok: false, err: "id" }, 400);
      if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
      await plOwnInit(db); const ow = await plOwner(db, "challenge", "uid = ?1 AND ym = ?2", [b.uid, ym], b.t); if (!ow.ok) return J({ ok: false, err: "auth" }, 403);
      await db.prepare("INSERT INTO challenge (uid, ym, cid, days, last, name) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(uid, ym) DO UPDATE SET days = excluded.days, last = excluded.last, cid = excluded.cid, name = excluded.name")
        .bind(b.uid, ym, cut(b.cid, 20), Math.max(0, Math.min(31, +b.days || 0)), b.today ? today : cut(b.last, 10), cut(b.name, 20)).run();
      await db.prepare("UPDATE challenge SET own = ?3 WHERE uid = ?1 AND ym = ?2").bind(b.uid, ym, ow.h).run();
    }
    const r = await db.prepare("SELECT COUNT(*) AS joined, SUM(CASE WHEN last = ?2 THEN 1 ELSE 0 END) AS today, SUM(CASE WHEN days >= 20 THEN 1 ELSE 0 END) AS done FROM challenge WHERE ym = ?1").bind(ym, today).first();
    return J({ ok: true, joined: r.joined || 0, today: r.today || 0, done: r.done || 0 });
  }
  // wins wall: members post, Sam approves, everyone sees approved wins (first name only)
  // 🧩 shared goal parameters (Sam, 19 Dec 2026): a member's own parameter becomes an option for everyone in that profession; names only, never who added it
  if (route === "params") {
    await db.prepare("CREATE TABLE IF NOT EXISTS pparam (prof TEXT, k TEXT, n TEXT, ic TEXT, per TEXT, u TEXT, of REAL, cnt INTEGER DEFAULT 0, hide INTEGER DEFAULT 0, at TEXT, PRIMARY KEY (prof, k))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS pparam_by (prof TEXT, k TEXT, own TEXT, PRIMARY KEY (prof, k, own))").run();
    if (request.method !== "POST") { const pf = String(url.searchParams.get("prof") || "").slice(0, 20); const L = await db.prepare("SELECT k, n, ic, per, u, of, cnt FROM pparam WHERE prof = ?1 AND hide = 0 ORDER BY cnt DESC, at DESC LIMIT 40").bind(pf).all(); return new Response(JSON.stringify({ ok: true, L: L.results || [] }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=120" } }); }
    if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
    const pf = String(b.prof || "").toLowerCase().replace(/[^a-z_]/g, "").slice(0, 20); if (!pf) return J({ ok: false, err: "prof" });
    if (b.hide) { if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403); await db.prepare("UPDATE pparam SET hide = 1 WHERE prof = ?1 AND k = ?2").bind(pf, String(b.k || "").slice(0, 60)).run(); return J({ ok: true }); }
    let n = String(b.n || "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (n.length < 3 || /https?:|www\.|@|\d{5,}|<|>/i.test(n)) return J({ ok: false, err: "name" });   // no links, emails, phone numbers or markup
    const k = n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); if (!k) return J({ ok: false, err: "name" });
    const per = /^[dwm]$/.test(b.per) ? b.per : "w", u = String(b.u || "").replace(/[<>]/g, "").slice(0, 20) || "times", ic = String(b.ic || "✍️").slice(0, 4), of = Math.max(0, Math.min(1e7, +b.of || 1));
    const own = await sha("o:" + b.t); const nw = await db.prepare("INSERT OR IGNORE INTO pparam_by (prof, k, own) VALUES (?1, ?2, ?3)").bind(pf, k, own).run();
    await db.prepare("INSERT INTO pparam (prof, k, n, ic, per, u, of, cnt, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1, ?8) ON CONFLICT(prof, k) DO UPDATE SET cnt = cnt + ?9").bind(pf, k, n, ic, per, u, of, now, nw.meta && nw.meta.changes ? 1 : 0).run();
    return J({ ok: true, k });
  }
  if (route === "wins") {
    if (request.method === "POST") {
      if (b.act === "approve" || b.act === "delete") {
        if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
        if (b.act === "approve") await db.prepare("UPDATE wins SET ok = 1 WHERE id = ?1").bind(+b.id || 0).run();
        else await db.prepare("DELETE FROM wins WHERE id = ?1").bind(+b.id || 0).run();
        return J({ ok: true });
      }
      if (!okId(b.uid)) return J({ ok: false, err: "id" }, 400);
      if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
      const text = cut(b.text, 200); if (text.length < 3) return J({ ok: false, err: "short" }, 400);
      const n = await db.prepare("SELECT COUNT(*) AS n FROM wins WHERE uid = ?1 AND at > ?2").bind(b.uid, new Date(Date.now() - 864e5).toISOString()).first();
      if ((n.n || 0) >= 3) return J({ ok: false, err: "limit" }, 429);
      await db.prepare("INSERT INTO wins (uid, name, text, at, ok) VALUES (?1, ?2, ?3, ?4, 0)").bind(b.uid, cut(b.name, 20).split(" ")[0], text, now).run();
      return J({ ok: true, pending: true });
    }
    if (url.searchParams.get("all") === "1") {
      if (!(await plIsAdmin(url.searchParams.get("t") || request.headers.get("x-pl-t")))) return J({ ok: false, err: "auth" }, 403);
      const r = await db.prepare("SELECT id, name, text, at, ok FROM wins ORDER BY id DESC LIMIT 100").all();
      return J({ ok: true, wins: r.results });
    }
    const r = await db.prepare("SELECT id, name, text, at FROM wins WHERE ok = 1 ORDER BY id DESC LIMIT 30").all();
    return J({ ok: true, wins: r.results });
  }
  // buddy finder: opt-in list (first name, level, goal); Sam connects people himself
  if (route === "buddy") {
    if (request.method === "POST") {
      if (!okId(b.uid)) return J({ ok: false, err: "id" }, 400);
      if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
      await plOwnInit(db); const ow = await plOwner(db, "buddies", "uid = ?1", [b.uid], b.t); if (!ow.ok) return J({ ok: false, err: "auth" }, 403);
      if (b.off) { await db.prepare("DELETE FROM buddies WHERE uid = ?1").bind(b.uid).run(); return J({ ok: true }); }
      await db.prepare("INSERT INTO buddies (uid, name, lv, goal, job, em, at, wants) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT(uid) DO UPDATE SET name = excluded.name, lv = excluded.lv, goal = excluded.goal, job = excluded.job, em = excluded.em, at = excluded.at, wants = COALESCE(excluded.wants, buddies.wants)")
        .bind(b.uid, cut(b.name, 20).split(" ")[0], Math.max(0, Math.min(7, +b.lv || 0)), cut(b.goal, 80), cut(b.job, 40), cut(b.em, 80), now, b.wants ? cut(b.wants, 40) : null).run();
      await db.prepare("UPDATE buddies SET own = ?2 WHERE uid = ?1").bind(b.uid, ow.h).run();
      return J({ ok: true });
    }
    if (url.searchParams.get("all") === "1") {
      if (!(await plIsAdmin(url.searchParams.get("t") || request.headers.get("x-pl-t")))) return J({ ok: false, err: "auth" }, 403);
      const r = await db.prepare("SELECT * FROM buddies ORDER BY at DESC LIMIT 300").all();
      return J({ ok: true, buddies: r.results });
    }
    const r = await db.prepare("SELECT uid, name, lv, goal, job FROM buddies ORDER BY at DESC LIMIT 60").all();
    return J({ ok: true, buddies: r.results });
  }
  // 🎟️ Lifetime free code (Sam, 26 Dec 2026): a member who uses the Planner every day for 14 days in a row (at least a minute a day)
  // gets a personal lifetime code for the main Planner. It stays in their Settings and, once the Planner starts charging, unlocks it free
  // for that same account for life. Extra apps (HR Desk, Lead to Deal and the rest) are not included: they need their own codes.
  if (route === "life" && request.method === "POST") {
    await db.prepare("CREATE TABLE IF NOT EXISTS lifecode (em TEXT PRIMARY KEY, code TEXT UNIQUE, at TEXT, streak INTEGER, st TEXT DEFAULT 'ok')").run();
    if (b.all) {   // Sam's list in Admin
      if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
      const r = await db.prepare("SELECT l.em, l.code, l.at, l.streak, l.st, u.name FROM lifecode l LEFT JOIN users u ON u.em = l.em ORDER BY l.at DESC LIMIT 500").all();
      return J({ ok: true, list: r.results });
    }
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    let have = await db.prepare("SELECT code, at, st, streak FROM lifecode WHERE em = ?1").bind(em).first();
    if (!have && await db.prepare("SELECT 1 FROM conf WHERE k = ?1").bind("pp:" + em).first()) { await lifeGrant(db, em); have = await db.prepare("SELECT code, at, st, streak FROM lifecode WHERE em = ?1").bind(em).first() }   // Sam's buyer
    if (have) return J({ ok: true, code: have.st === "off" ? "" : have.code, at: have.at, off: have.st === "off" ? 1 : 0, need: LIFE_DAYS, buyer: +have.streak === -1 ? 1 : 0 });
    const from = new Date(Date.now() - 70 * 864e5).toISOString().slice(0, 10);
    const r = await db.prepare("SELECT day FROM usage WHERE em = ?1 AND day >= ?2 AND secs >= 60 ORDER BY day DESC").bind(em, from).all();
    const days = new Set(r.results.map(x => x.day));
    let d = new Date(today + "T00:00:00Z"); if (!days.has(today)) d = new Date(d.getTime() - 864e5);   // today not used yet: the run is still alive from yesterday
    let streak = 0; while (days.has(d.toISOString().slice(0, 10))) { streak++; d = new Date(d.getTime() - 864e5); }
    if (streak < LIFE_DAYS) return J({ ok: true, code: "", streak, usedToday: days.has(today) ? 1 : 0, need: LIFE_DAYS });
    const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let code = "";
    for (let i = 0; i < 5 && !code; i++) {
      const rb = crypto.getRandomValues(new Uint8Array(8)), c = "LIFE-" + [...rb].map(x => AL[x % AL.length]).join("").replace(/^(.{4})/, "$1-");
      const ins = await db.prepare("INSERT OR IGNORE INTO lifecode (em, code, at, streak) VALUES (?1, ?2, ?3, ?4)").bind(em, c, now, streak).run();
      if (ins.meta && ins.meta.changes) code = c;
      else { const h2 = await db.prepare("SELECT code, at FROM lifecode WHERE em = ?1").bind(em).first(); if (h2) return J({ ok: true, code: h2.code, at: h2.at, need: LIFE_DAYS }); }
    }
    if (!code) return J({ ok: false, err: "busy" });
    return J({ ok: true, code, at: now, fresh: 1, streak, need: LIFE_DAYS });
  }
  if (route === "lifeok" && request.method === "POST") {   // redeeming later: the code counts only for the email it was issued to
    await db.prepare("CREATE TABLE IF NOT EXISTS lifecode (em TEXT PRIMARY KEY, code TEXT UNIQUE, at TEXT, streak INTEGER, st TEXT DEFAULT 'ok')").run();
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    const c = String(b.code || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
    const r = await db.prepare("SELECT em, st FROM lifecode WHERE code = ?1").bind(c).first();
    return J(r && r.em === em && r.st !== "off" ? { ok: true, life: 1 } : { ok: false, err: r && r.em !== em ? "other" : "code" });
  }
  if (route === "lifegive" && request.method === "POST") {   // Sam makes a lifetime code for one email himself (28 Dec 2026); works only for that email
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("CREATE TABLE IF NOT EXISTS lifecode (em TEXT PRIMARY KEY, code TEXT UNIQUE, at TEXT, streak INTEGER, st TEXT DEFAULT 'ok')").run();
    const em = cut(b.em, 120).toLowerCase().trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return J({ ok: false, err: "em" });
    const have = await db.prepare("SELECT code FROM lifecode WHERE em = ?1").bind(em).first();
    if (have) { await db.prepare("UPDATE lifecode SET st = 'ok' WHERE em = ?1").bind(em).run(); return J({ ok: true, code: have.code, had: 1 }); }
    const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (let i = 0; i < 5; i++) {
      const rb = crypto.getRandomValues(new Uint8Array(8)), c = "LIFE-" + [...rb].map(x => AL[x % AL.length]).join("").replace(/^(.{4})/, "$1-");
      const ins = await db.prepare("INSERT OR IGNORE INTO lifecode (em, code, at, streak) VALUES (?1, ?2, ?3, 0)").bind(em, c, now).run();
      if (ins.meta && ins.meta.changes) return J({ ok: true, code: c });
    }
    return J({ ok: false, err: "busy" });
  }
  if (route === "lifeoff" && request.method === "POST") {   // Sam can take a code back (e.g. shared or abused) or give it back
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("UPDATE lifecode SET st = ?2 WHERE em = ?1").bind(cut(b.em, 120).toLowerCase(), b.on ? "ok" : "off").run();
    return J({ ok: true });
  }
  // usage ping from the Planner (about once a minute while it is open and being used)
  if (route === "ping" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    const sec = Math.max(0, Math.min(180, Math.round(+b.sec || 0))), open = b.open ? 1 : 0, plat = cut(b.plat, 12), tab = cut(b.tab, 12);
    const u = await db.prepare("SELECT secs FROM usage WHERE em = ?1 AND day = ?2").bind(em, today).first();
    const first = !u;
    await db.batch([
      db.prepare("INSERT INTO usage (em, day, secs, opens, tabs) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(em, day) DO UPDATE SET secs = usage.secs + excluded.secs, opens = usage.opens + excluded.opens, tabs = CASE WHEN ?5 = '' OR instr(',' || COALESCE(usage.tabs, '') || ',', ',' || ?5 || ',') > 0 THEN usage.tabs ELSE substr(COALESCE(usage.tabs || ',', '') || ?5, 1, 200) END").bind(em, today, sec, open, tab),
      db.prepare("INSERT INTO users (em, name, first, last, days, secs, plat) VALUES (?1, ?2, ?3, ?3, 1, ?4, ?5) ON CONFLICT(em) DO UPDATE SET name = COALESCE(NULLIF(excluded.name, ''), users.name), last = excluded.last, days = users.days + ?6, secs = users.secs + excluded.secs, plat = CASE WHEN excluded.plat = '' THEN users.plat ELSE excluded.plat END")
        .bind(em, cut(b.name, 40), now, sec, plat, first ? 1 : 0)
    ]);
    return J({ ok: true });
  }
  // 📈 investor numbers (Sam only, 18 Dec 2026): counts and percentages only, no names, no money, no personal data
  if (route === "metrics") {
    if (!(await plIsAdmin(url.searchParams.get("t") || request.headers.get("x-pl-t")))) return J({ ok: false, err: "auth" }, 403);
    const dd = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    const [U, A] = await db.batch([
      db.prepare("SELECT em, first, last, days, secs, plat FROM users"),
      db.prepare("SELECT em, day, secs, tabs FROM usage WHERE day >= ?1").bind(dd(120))
    ]);
    const users = U.results || [], act = A.results || [], byEm = {};
    for (const r of act) (byEm[r.em] = byEm[r.em] || []).push(r);
    const dset = (n) => { const s = new Set(); const lim = dd(n - 1); for (const r of act) if (r.day >= lim) s.add(r.em); return s; };
    const dau = dset(1).size, wau = dset(7).size, mau = dset(30).size;
    // sign-ups per week, last 12 weeks (week starting Monday)
    const wk = (d) => { const x = new Date(String(d).slice(0, 10) + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); };
    const W = {}; for (let i = 11; i >= 0; i--) W[wk(dd(i * 7))] = 0;
    for (const u of users) { const k = u.first ? wk(u.first) : null; if (k && k in W) W[k]++; }
    // retention: of people who started at least N days ago, how many came back on day N or later (rolling)
    const ret = (n) => { let base = 0, back = 0; for (const u of users) { if (!u.first) continue; const f = String(u.first).slice(0, 10); if (f > dd(n)) continue; base++;
      const d0 = new Date(f + "T12:00:00Z"); d0.setUTCDate(d0.getUTCDate() + n); const lim = d0.toISOString().slice(0, 10);
      if ((u.last && String(u.last).slice(0, 10) >= lim)) back++; } return { base, back, pct: base ? Math.round(back / base * 100) : null }; };
    // minutes per weekly user, and which features monthly users open
    const lim7 = dd(6), lim30 = dd(29); let s7 = 0; const feat = {}, fu = {};
    for (const r of act) { if (r.day >= lim7) s7 += r.secs || 0; if (r.day >= lim30) for (const t of String(r.tabs || "").split(",").map(x => x.trim()).filter(x => x && x !== "admin")) { (fu[t] = fu[t] || new Set()).add(r.em); } }
    for (const t in fu) feat[t] = Math.round(fu[t].size / (mau || 1) * 100);
    const plat = {}; for (const u of users) { const p = u.plat || "unknown"; plat[p] = (plat[p] || 0) + 1; }
    const daily = []; for (let i = 29; i >= 0; i--) { const d = dd(i); let n = 0; for (const em in byEm) if (byEm[em].some(r => r.day === d)) n++; daily.push({ d, n }); }
    return J({ ok: true, at: new Date().toISOString(), total: users.length, dau, wau, mau, stick: mau ? Math.round(wau / mau * 100) : null,
      minsPerWau: wau ? Math.round(s7 / 60 / wau) : 0, signups: Object.keys(W).map(k => ({ w: k, n: W[k] })),
      ret: { d1: ret(1), d7: ret(7), d30: ret(30) }, feat, plat, daily });
  }
  // who is using the Planner (Sam only)
  if (route === "usage") {
    if (!(await plIsAdmin(url.searchParams.get("t") || request.headers.get("x-pl-t")))) return J({ ok: false, err: "auth" }, 403);
    const d7 = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10), d30 = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
    const [us, tot, daily] = await db.batch([
      db.prepare("SELECT u.em, u.name, u.first, u.last, u.days, u.secs, u.plat, u.mail, (SELECT COALESCE(SUM(secs), 0) FROM usage x WHERE x.em = u.em AND x.day >= ?1) AS s7, (SELECT COUNT(*) FROM usage x WHERE x.em = u.em AND x.day >= ?1) AS d7 FROM users u ORDER BY u.last DESC LIMIT 1000").bind(d7),
      db.prepare("SELECT COUNT(*) AS users, SUM(CASE WHEN last >= ?1 THEN 1 ELSE 0 END) AS a7, SUM(CASE WHEN last >= ?2 THEN 1 ELSE 0 END) AS a30, SUM(secs) AS secs FROM users").bind(d7, d30),
      db.prepare("SELECT day, COUNT(*) AS users, SUM(secs) AS secs FROM usage WHERE day >= ?1 GROUP BY day ORDER BY day").bind(d30)
    ]);
    const dl = await db.prepare("SELECT em, name, at FROM dels WHERE done IS NULL ORDER BY at").all();
    const rp = await db.prepare("SELECT id, kind, ref, text, why, at FROM reports WHERE done IS NULL ORDER BY id DESC LIMIT 50").all();
    const bg = await db.prepare("SELECT id, txt, at, st, note, tab, errs FROM bugs ORDER BY id DESC LIMIT 40").all();
    const don = await db.prepare("SELECT v FROM conf WHERE k = 'don'").first();
    return J({ ok: true, users: us.results, tot: tot.results[0], daily: daily.results, dels: dl.results, reports: rp.results, bugs: bg.results, key: await mailKey(db), rank: (await plRank(db)).slice(0, 50), don: don ? don.v : "", donDays: DON_DAYS });
  }
  // automated emails: the email script asks who should get which email, then reports what it sent
  if (route === "mailq") {
    const k = url.searchParams.get("k") || b.k; if (!k || k !== (await mailKey(db))) return J({ ok: false, err: "auth" }, 403);
    if (request.method === "POST") {
      const em = cut(b.em, 120).toLowerCase(), kind = cut(b.kind, 20); if (!em || !kind) return J({ ok: false, err: "bad" }, 400);
      const kind2 = kind === "activate" ? "act" + Math.max(1, Math.min(6, +b.step || 1)) : kind;
      await db.prepare("INSERT INTO mails (em, kind, at) VALUES (?1, ?2, ?3) ON CONFLICT(em, kind) DO UPDATE SET at = excluded.at").bind(em, kind2, now).run();
      if (kind === "tenant" && Array.isArray(b.ids)) { await db.batch(b.ids.slice(0, 100).map(id => db.prepare("UPDATE trems SET sent = ?3 WHERE em = ?1 AND id = ?2").bind(em, cut(id, 80), now))); return J({ ok: true }) }
      if (kind === "remind" && Array.isArray(b.ids)) await db.batch(b.ids.slice(0, 60).map(id => db.prepare("UPDATE rems SET sent = ?3 WHERE em = ?1 AND id = ?2").bind(em, cut(id, 80), now)));
      return J({ ok: true });
    }
    const ago = n => new Date(Date.now() - n * 864e5).toISOString();
    const pick = async (sql, ...a) => (await db.prepare(sql).bind(...a).all()).results;
    const base = "SELECT u.em, u.name, u.days, u.secs, u.last, u.first FROM users u WHERE u.mail = 1 AND ";
    const q = {
      welcome: await pick(base + "NOT EXISTS (SELECT 1 FROM mails m WHERE m.em = u.em AND m.kind = 'welcome') LIMIT 40"),
      // used it, then stopped for 4+ days: one gentle nudge (again only after they come back and stop again)
      // not back for 1 week, then 2 weeks, then 1 month: one email at each step, once per absence; coming back starts it again (Sam, 25 Dec 2026)
      nudge: (await pick("SELECT u.em, u.name, u.days, u.secs, u.last, u.first, (SELECT m.at FROM mails m WHERE m.em = u.em AND m.kind = 'nudge') AS lastn FROM users u WHERE u.mail = 1 AND u.last < ?1 AND u.last > ?2 LIMIT 300", ago(7), ago(45)))
        .map(r => { const l = Date.parse(r.last), away = (Date.now() - l) / 864e5, stage = away >= 30 ? 30 : away >= 14 ? 14 : 7; return (!r.lastn || Date.parse(r.lastn) < l + stage * 864e5) ? Object.assign(r, { stage, away: Math.floor(away) }) : null }).filter(Boolean).slice(0, 40),
      // 🚀 signed up but no goal yet: a short series (up to 6), every 3-5 days on a varying day, until they set a goal (Sam, 30 Dec 2026)
      // weekly progress for people active in the last 7 days (Sundays only, decided by the script)
      weekly: await pick(base + "u.last >= ?1 AND NOT EXISTS (SELECT 1 FROM mails m WHERE m.em = u.em AND m.kind = 'weekly' AND m.at > ?2) LIMIT 80", ago(7), ago(6)),
      // regular users (10+ days, 2+ hours in total): candidates for the later "support the app" email
      regulars: await pick(base + "u.days >= 10 AND u.secs >= 7200 AND NOT EXISTS (SELECT 1 FROM mails m WHERE m.em = u.em AND m.kind = 'support') LIMIT 80"),
      // reminders the member asked for (rent cheques…), due today or overdue and not sent yet; one email per person lists them all
      remind: await pick("SELECT u.em, u.name, r.id, r.day, r.title, r.note FROM rems r JOIN users u ON u.em = r.em WHERE u.mail = 1 AND r.sent IS NULL AND r.day <= ?1 ORDER BY r.em, r.day LIMIT 150", today),
      // rent reminders to tenants, on the owner's behalf (owner is reply-to); only today's, an older one that was missed is skipped (Sam, 13 Dec 2026)
      tenant: []   // OFF (Sam, 13 Dec 2026): tenant emails must go from the landlord's own email, never Sam's; switched on again once landlords can connect Gmail/Outlook
    };
    // 📰 monthly big news for buyers: only news Sam approved (planner/data/news/<YYYY-MM>.json, "approved": true), each buyer once a month,
    // one email with the news for their own communities (Sam, 22 Dec 2026)
    q.activate = []; try { q.activate = (await pick("SELECT u.em, u.name, u.days, u.secs, u.last, u.first, (SELECT COUNT(*) FROM mails m WHERE m.em = u.em AND m.kind LIKE 'act_') AS n, (SELECT MAX(m.at) FROM mails m WHERE m.em = u.em AND m.kind LIKE 'act_') AS lastA FROM users u WHERE u.mail = 1 AND u.first < ?1 AND u.first > ?2 AND NOT EXISTS (SELECT 1 FROM acct a WHERE lower(a.em) = u.em AND a.goal IS NOT NULL AND a.goal != '') LIMIT 300", ago(1), ago(120)))
        .map(r => { const n = +r.n || 0; if (n >= 6) return null; let h = 0; for (const c of r.em + n) h = (h * 31 + c.charCodeAt(0)) % 997; const gap = 3 + h % 3; return (!r.lastA || Date.now() - Date.parse(r.lastA) >= gap * 864e5) ? Object.assign(r, { step: n + 1 }) : null }).filter(Boolean).slice(0, 40) } catch (e) {}
    q.news = [];
    try { const ym = today.slice(0, 7), nr = await env.ASSETS.fetch(new Request("https://x/planner/data/news/" + ym + ".json"));
      if (nr.ok) { const N = await nr.json(); if (N && N.approved && Array.isArray(N.items) && N.items.length) {
        const lc = s0 => String(s0 || "").toLowerCase(), rows = (await db.prepare("SELECT s.em, s.comm, u.name FROM newssub s JOIN users u ON u.em = s.em WHERE u.mail = 1 AND NOT EXISTS (SELECT 1 FROM mails m WHERE m.em = s.em AND m.kind = ?1) LIMIT 400").bind("news:" + ym).all()).results || [], by = {};
        for (const r of rows) { const hit = N.items.filter(it => (it.match || [it.comm]).some(m => lc(r.comm).includes(lc(m)) || lc(m).includes(lc(r.comm)))); if (!hit.length) continue;
          const o = by[r.em] = by[r.em] || { em: r.em, name: r.name, ym, subj: N.subject || "", intro: N.intro || "", items: [] }; for (const it of hit) if (!o.items.some(z => z.comm === it.comm)) o.items.push({ comm: it.comm, title: it.title, body: it.body, src: it.src || "" }); }
        q.news = Object.values(by).slice(0, 90); } } } catch (e) {}
    for (const kind of Object.keys(q)) if (kind !== "tenant") for (const r of q[kind]) r.unsub = "https://planner.samsuryarealty.com/api/pl/unsub?e=" + encodeURIComponent(r.em) + "&h=" + (await unsubTok(db, r.em));
    return J({ ok: true, q });
  }
  // email reminders a member asks for (Sam, 9 Dec 2026: rent cheques 2 weeks ahead): the app sends its list, the email script sends the due ones
  // 🏗️ construction updates (Sam, 28 Dec 2026): a member's app tells the server which DLD projects their off-plan units are in,
  // so when DLD's % built changes they get a phone notification, an email and a note in the app; Sam gets a summary with names
  if (route === "projsub" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    await bcInit(db);
    const L = (Array.isArray(b.pj) ? b.pj : []).map(x => ({ pn: cut(String(x && x.pn || ""), 12).replace(/\D/g, ""), n: cut(x && x.n, 80) })).filter(x => x.pn).slice(0, 20);
    if (b.pref && typeof b.pref === "object") { const f = k => b.pref[k] === 0 || b.pref[k] === false ? 0 : 1; await db.prepare("INSERT INTO newspref (em, prop, comm, dxb, uae) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(em) DO UPDATE SET prop = excluded.prop, comm = excluded.comm, dxb = excluded.dxb, uae = excluded.uae").bind(em, f("prop"), f("comm"), f("dxb"), f("uae")).run() }
    const AR = [...new Set((Array.isArray(b.areas) ? b.areas : []).map(x => cut(String(x || "").trim(), 60)).filter(x => x.length >= 4))].slice(0, 10);   // areas of ready homes not linked to a DLD project
    await db.batch([db.prepare("DELETE FROM projsub WHERE em = ?1").bind(em), db.prepare("DELETE FROM areasub WHERE em = ?1").bind(em)].concat(L.map(x => db.prepare("INSERT OR REPLACE INTO projsub (em, pn, n, at) VALUES (?1, ?2, ?3, ?4)").bind(em, x.pn, x.n, today)), AR.map(a => db.prepare("INSERT OR REPLACE INTO areasub (em, term) VALUES (?1, ?2)").bind(em, a))));
    return J({ ok: true, n: L.length });
  }
  if (route === "buildcheck" && request.method === "POST") {   // Sam: run the check now (normally 09:30 Dubai every day)
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    await bcInit(db); const n = await db.prepare("SELECT COUNT(DISTINCT pn) AS p, COUNT(DISTINCT em) AS m FROM projsub").first();
    const r = await buildCheck(env, 1), r2 = b.news ? await newsCheck(env, 1) : null; return J(Object.assign({ projects: n.p, members: n.m, news: r2 }, r));
  }
  // 📈 weekly Dubai property good news for all members (Sam, 28 Dec 2026): Sam picks up to 3 stories and approves; nothing goes out without his OK
  if (route === "mktnews" && request.method === "POST") {
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    await bcInit(db);
    if (b.act === "make") await mktDraft(env, 1);
    const w = await db.prepare("SELECT wk, items, pick, st, at, sent_at FROM mktwk ORDER BY at DESC LIMIT 1").first();
    if (b.act === "send") {
      if (!w || w.st === "sent") return J({ ok: false, err: w ? "sent" : "none" });
      const I = JSON.parse(w.items || "[]"), P = [...new Set((Array.isArray(b.pick) ? b.pick : []).map(x => +x).filter(x => x >= 0 && x < I.length))].slice(0, 3); if (!P.length) return J({ ok: false, err: "pick" });
      const S2 = P.map(i => I[i]), H = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
      await db.prepare("UPDATE mktwk SET pick = ?2, st = 'sent', sent_at = ?3 WHERE wk = ?1").bind(w.wk, JSON.stringify(S2), now).run();
      const dh = (new Date().getUTCHours() + 4) % 24, at = dh >= 10 && dh < 21 ? Date.now() + 60000 : Date.parse(new Date(Date.now() + (dh >= 21 ? 864e5 : 0)).toISOString().slice(0, 10) + "T06:00:00Z");   // quiet hours: phones ring 10:00–21:00 Dubai
      const U = (await db.prepare("SELECT em, mail FROM users WHERE em != '' ORDER BY last DESC LIMIT 900").all()).results || [], st = [], pf = await nwPref(db); let n = 0;
      for (const u of U) { const my = S2.filter(x => pf(u.em)[mkKind(x.t)]); if (!my.length) continue; n++;   // only the kinds this member chose (Dubai / UAE)
        const title = "📈 Property news this week: " + my[0].t, body = my.length > 1 ? "+ " + (my.length - 1) + " more good stor" + (my.length === 2 ? "y" : "ies") + ". Open your Planner to read them." : "Source: " + my[0].s + ". Open your Planner to read it.";
        const note = my.map(x => "• " + H(x.t) + " <small>(" + H(x.s) + ")</small>" + (/^https:\/\//.test(x.u || "") ? ' <a href="' + H(x.u) + '">Read</a>' : "")).join("<br>");
        st.push(db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES ('mk:' || ?1, ?1, ?2, ?3, ?4, ?5, 'home', 0)").bind(u.em, "mk" + w.wk, at, title.slice(0, 110), body));
        if (u.mail) st.push(db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO NOTHING").bind(u.em, "build:mk" + w.wk, today, "📈 Good news for " + (my.every(x => mkKind(x.t) === "dxb") ? "Dubai" : "UAE") + " property this week", note)) }
      for (let i = 0; i < st.length; i += 50) await db.batch(st.slice(i, i + 50));
      return J({ ok: true, sent: n });
    }
    return J({ ok: true, w: w ? { wk: w.wk, items: JSON.parse(w.items || "[]"), pick: JSON.parse(w.pick || "[]"), st: w.st, at: w.at, sent_at: w.sent_at } : null });
  }
  if (route === "projnews" && request.method === "POST") {   // the in-app note: changes for my projects in the last 60 days
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    await bcInit(db);
    const since = new Date(Date.now() - 60 * 864e5).toISOString(), pf = (await nwPref(db))(em);
    const r = await db.prepare("SELECT e.id, e.pn, e.name, e.old, e.new, e.st, e.endd, e.at, s.n FROM projevt e JOIN projsub s ON s.pn = e.pn AND s.em = ?1 WHERE e.at > ?2 ORDER BY e.at DESC LIMIT 20").bind(em, since).all();
    const nw = await db.prepare("SELECT n.id, n.label, n.title, n.src, n.link, n.at, t.kind FROM newsevt n JOIN newsto t ON t.term = n.term AND t.em = ?1 WHERE n.at > ?2 ORDER BY n.at DESC LIMIT 15").bind(em, new Date(Date.now() - 30 * 864e5).toISOString()).all();
    const mk = await db.prepare("SELECT wk, pick FROM mktwk WHERE st = 'sent' AND sent_at > ?1 ORDER BY sent_at DESC LIMIT 1").bind(new Date(Date.now() - 10 * 864e5).toISOString()).first();
    const MI = mk ? JSON.parse(mk.pick || "[]").filter(x => pf[mkKind(x.t)]) : [];
    return J({ ok: true, L: pf.prop ? (r.results || []) : [], N: (nw.results || []).filter(x => pf[x.kind === "p" ? "prop" : "comm"]), M: MI.length ? { wk: mk.wk, items: MI } : null });
  }
  // 📰 a buyer's app tells the server which communities their properties are in (only for buyers Sam unlocked); replaces the old list
  if (route === "newssub" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    const pp = await db.prepare("SELECT 1 FROM conf WHERE k = ?1").bind("pp:" + em).first(); if (!pp) return J({ ok: true, n: 0 });
    const C = [...new Set((Array.isArray(b.comms) ? b.comms : []).map(x => newsComm(x)).filter(Boolean))].slice(0, 20);
    await db.batch([db.prepare("DELETE FROM newssub WHERE em = ?1").bind(em)].concat(C.map(c => db.prepare("INSERT INTO newssub (em, comm, at) VALUES (?1, ?2, ?3)").bind(em, c, today))));
    return J({ ok: true, n: C.length });
  }
  // communities with buyers in them, and how many: names and counts only, no emails (for the monthly news research)
  if (route === "newscomms") {
    const r = await db.prepare("SELECT comm, COUNT(*) AS buyers FROM newssub GROUP BY comm ORDER BY buyers DESC LIMIT 200").all();
    return J({ ok: true, list: r.results || [] });
  }
  if (route === "rems" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    const kind = cut(b.kind, 20).replace(/[^a-z0-9_]/g, ""); if (!kind) return J({ ok: false, err: "bad" }, 400);
    const L = (Array.isArray(b.list) ? b.list : []).slice(0, 60).filter(x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.day || ""));
    const st = [db.prepare("DELETE FROM rems WHERE em = ?1 AND id LIKE ?2 AND sent IS NULL").bind(em, kind + ":%")];
    for (const x of L) st.push(db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO UPDATE SET day = excluded.day, title = excluded.title, note = excluded.note WHERE rems.sent IS NULL")
      .bind(em, kind + ":" + cut(x.id, 60), x.day, cut(x.title, 140), cut(x.note, 400)));
    await db.batch(st);
    return J({ ok: true, n: L.length });
  }
  // rent reminders a landlord switched on for their tenant (Sam, 13 Dec 2026): the app sends the schedule, the email script sends each one on its day
  if (route === "trems" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    const kind = cut(b.kind, 20).replace(/[^a-z0-9_]/g, ""); if (!kind) return J({ ok: false, err: "bad" }, 400);
    const ok = x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.day || "") && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.to || "") && String(x.to).toLowerCase() !== em;
    const L = (Array.isArray(b.list) ? b.list : []).slice(0, 60).filter(ok);
    const st = [db.prepare("DELETE FROM trems WHERE em = ?1 AND id LIKE ?2 AND sent IS NULL").bind(em, kind + ":%")];
    for (const x of L) st.push(db.prepare("INSERT INTO trems (em, id, day, tto, tname, owner, subj, body, sent) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, NULL) ON CONFLICT(em, id) DO UPDATE SET day = excluded.day, tto = excluded.tto, tname = excluded.tname, owner = excluded.owner, subj = excluded.subj, body = excluded.body WHERE trems.sent IS NULL")
      .bind(em, kind + ":" + cut(x.id, 60), x.day, cut(x.to, 120).toLowerCase(), cut(x.tname, 60), cut(b.owner, 60), cut(x.subj, 160), String(x.body == null ? "" : x.body).replace(/[<>\u0000-\u0009\u000b-\u001f]/g, " ").slice(0, 1500)));
    await db.batch(st);
    return J({ ok: true, n: L.length });
  }
  if (route === "unsub") {
    const em = cut(url.searchParams.get("e"), 120).toLowerCase(), h = url.searchParams.get("h") || "";
    const good = em && h === (await unsubTok(db, em));
    if (good) await db.prepare("UPDATE users SET mail = 0 WHERE em = ?1").bind(em).run();
    return new Response('<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:system-ui;background:#0b1220;color:#fff;display:grid;place-items:center;min-height:90vh;text-align:center"><div><h2>' + (good ? "You're unsubscribed" : "Link not valid") + '</h2><p>' + (good ? "You won't get Planner emails any more. Your Planner keeps working as normal." : "Please use the link from the email.") + '</p></div>', { headers: { "content-type": "text/html; charset=utf-8" } });
  }
  // the user deletes their account: remove their usage and email records here
  if (route === "forget" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    await acInit(db);
    // also remove data kept under the account's login keys: saved SMS / WhatsApp provider keys and a waiting sign-up (Sam, 25 Dec 2026, privacy check)
    try { const tk = ((await db.prepare("SELECT t FROM acct WHERE em = ?1").bind(em).all()).results || []).map(r => r.t).filter(Boolean); if (b.t) tk.push(b.t); for (const t0 of tk) { try { await db.prepare("DELETE FROM acct_bulk WHERE t = ?1").bind(t0).run(); } catch (e) {} for (const q of ["DELETE FROM mktsub WHERE t = ?1", "DELETE FROM pushsub WHERE t = ?1"]) { try { await db.prepare(q).bind(t0).run(); } catch (e) {} } } } catch (e) {}
    // market alerts, notification addresses, and the link to a property an advisor shared (Sam, 30 Dec 2026, privacy check)
    for (const q of ["DELETE FROM pushsub WHERE em = ?1", "DELETE FROM unit_oq WHERE uem = ?1", "UPDATE unit_share SET uem = '' WHERE uem = ?1"]) { try { await db.prepare(q).bind(em).run(); } catch (e) {} }
    try { await db.prepare("DELETE FROM plsignq WHERE em = ?1").bind(em).run(); } catch (e) {}
    await db.batch(["users", "usage", "mails", "toks", "acct"].map(tb => db.prepare("DELETE FROM " + tb + " WHERE em = ?1").bind(em))
      .concat([db.prepare("DELETE FROM buddies WHERE em = ?1").bind(em), db.prepare("INSERT INTO dels (em, name, at, done) VALUES (?1, ?2, ?3, NULL) ON CONFLICT(em) DO UPDATE SET at = excluded.at, done = NULL").bind(em, cut(b.name, 40), now)]));
    return J({ ok: true });
  }
  // 🤖 Skin Studio AI scan (Sam, 27 Dec 2026): owner only for now, Sam pays (secret SKIN_AI_KEY).
  // Deep scan: up to 5 photos (front, left, right, chin-up, close-up) read together, zone by zone, with a cosmetic routine.
  // Photos are sent to Claude once, never stored. Output is checked here: cosmetic only, no diagnosis or prescription medicine.
  if (route === "skinai") {
    if (request.method !== "POST") return J({ ok: true, hasKey: !!env.SKIN_AI_KEY });
    if (!env.SKIN_AI_KEY) return J({ ok: false, err: "nokey" }, 503);
    // 🎟️ who pays: Sam (admin) is free; every member gets 3 free deep scans, then uses credits from a code Sam gives on WhatsApp (Sam, 27 Dec 2026)
    let isAdm = await plIsAdmin(b.t), who = isAdm ? "admin" : await plWho(db, b.t, b.em, today); if (!who) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("CREATE TABLE IF NOT EXISTS skincred (em TEXT PRIMARY KEY, used INTEGER DEFAULT 0, cr INTEGER DEFAULT 0, scans INTEGER DEFAULT 0, at TEXT)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS skinvip (em TEXT PRIMARY KEY, at TEXT, how TEXT)").run();
    try { await db.prepare("ALTER TABLE skinvip ADD COLUMN until TEXT").run() } catch (e) {}
    if (!isAdm && await db.prepare("SELECT em FROM skinvip WHERE em = ?1 AND (until IS NULL OR until > ?2)").bind(who, now).first()) isAdm = true;   // 👑 owner access, or a monthly / yearly pass still running: unlimited
    let wallet = isAdm ? null : await db.prepare("SELECT used, cr FROM skincred WHERE em = ?1").bind(who).first(); wallet = wallet || { used: 0, cr: 0 };
    if (!isAdm && wallet.used >= SKIN_FREE && wallet.cr <= 0) return J({ ok: false, err: "credits", free: 0, cr: 0 }, 402);
    const VIEWS = ["front", "left", "right", "chin_up", "close_up"];
    let shots = Array.isArray(b.imgs) ? b.imgs.slice(0, 5) : (b.img ? [{ v: "front", img: b.img }] : []);
    shots = shots.map(x => ({ v: VIEWS.includes(x && x.v) ? x.v : "front", img: String(x && x.img || ""), m: /^data:image\/(jpeg|png|webp);base64,/.exec(String(x && x.img || "")) })).filter(x => x.m && x.img.length < 2.2e6);
    if (!shots.length) return J({ ok: false, err: "img" }, 400);
    await acInit(db); const rk = "skinai:" + today, nowMs = Date.now();
    const f = await db.prepare("SELECT n FROM acct_fail WHERE em = ?1").bind(rk).first(); if (f && f.n >= 30) return J({ ok: false, err: "limit" }, 429);
    await db.prepare("INSERT INTO acct_fail (em, n, until) VALUES (?1, 1, ?2) ON CONFLICT(em) DO UPDATE SET n = n + 1").bind(rk, nowMs + 864e5).run();
    const P = b.prof && typeof b.prof === "object" ? b.prof : {}, prev = b.prev && typeof b.prev === "object" ? b.prev : null;
    const ZONES = ["forehead", "temples", "under_eyes", "nose", "left_cheek", "right_cheek", "mouth_area", "chin", "jawline", "neck"];
    const OBS = ["visible_shine", "dry_looking", "flaky_looking", "visible_texture", "uneven_looking_tone", "dark_spots_look", "redness", "blemish_like_spots", "blackhead_like_dots", "visible_pores", "under_eye_shadow", "puffiness_look", "fine_lines_look", "dull_look", "ingrown_hair_like_bumps", "lip_dryness"];
    const CF = ["low", "moderate", "high"], LV = ["slight", "some", "noticeable"], ISS = ["low_light", "blur", "filter_detected", "face_not_visible", "glare", "heavy_makeup", "strong_shadow", "compression", "angle_missing"];
    const STEP = { type: "object", properties: { step: { type: "string" }, what: { type: "string" }, why: { type: "string" } }, required: ["step", "what", "why"] };
    const schema = { type: "object", properties: {
      image_quality: { type: "object", properties: { status: { type: "string", enum: ["acceptable", "retake_required"] }, issues: { type: "array", items: { type: "string", enum: ISS } }, confidence: { type: "string", enum: CF } }, required: ["status", "issues", "confidence"] },
      summary: { type: "string" },
      top_priorities: { type: "array", maxItems: 3, items: { type: "string" } },
      skin_type_look: { type: "string", enum: ["normal", "dry", "oily", "combination"], description: "the skin type these photos suggest (looks only)" },
      skin_age_look: { type: "object", description: "the cosmetic 'skin look age' range these photos suggest, from visible skin quality only (texture, lines, tone), 3-4 years wide", properties: { low: { type: "integer" }, high: { type: "integer" } }, required: ["low", "high"] },
      metrics: { type: "object", description: "0-100 visible cosmetic levels in these photos (looks, not measurements). For moisture_look and smoothness higher is better; for the others higher means more of it is visible.", properties: { moisture_look: { type: "integer" }, smoothness: { type: "integer" }, pore_visibility: { type: "integer" }, redness: { type: "integer" }, oiliness_tzone: { type: "integer" }, blemishes: { type: "integer" }, pigmentation: { type: "integer" }, fine_lines: { type: "integer" }, dark_circles: { type: "integer" } }, required: ["moisture_look", "smoothness", "pore_visibility", "redness", "oiliness_tzone", "blemishes", "pigmentation", "fine_lines", "dark_circles"] },
      scores: { type: "object", description: "0-10 visible cosmetic levels in these photos, 10 = very even/smooth/balanced", properties: { evenness: { type: "integer" }, smoothness: { type: "integer" }, oil_balance: { type: "integer" }, radiance: { type: "integer" }, under_eye: { type: "integer" } }, required: ["evenness", "smoothness", "oil_balance", "radiance", "under_eye"] },
      zones: { type: "array", maxItems: 10, items: { type: "object", properties: { zone: { type: "string", enum: ZONES }, findings: { type: "array", maxItems: 4, items: { type: "object", properties: { observation: { type: "string", enum: OBS }, level: { type: "string", enum: LV }, confidence: { type: "string", enum: CF } }, required: ["observation", "level", "confidence"] } }, note: { type: "string" }, likely_factors: { type: "array", maxItems: 3, items: { type: "string" } }, fix: { type: "string" } }, required: ["zone", "findings", "note", "likely_factors", "fix"] } },
      routine: { type: "object", properties: { am: { type: "array", maxItems: 5, items: STEP }, pm: { type: "array", maxItems: 5, items: STEP }, weekly: { type: "array", maxItems: 3, items: STEP } }, required: ["am", "pm", "weekly"] },
      key_ingredients: { type: "array", maxItems: 6, items: { type: "object", properties: { name: { type: "string" }, for: { type: "string" }, how: { type: "string" } }, required: ["name", "for", "how"] } },
      avoid: { type: "array", maxItems: 4, items: { type: "string" } },
      habits: { type: "array", maxItems: 5, items: { type: "string" } },
      camera_tips: { type: "array", maxItems: 3, items: { type: "string" } },
      lighting: { type: "object", properties: { verdict: { type: "string", enum: ["good", "too_dark", "too_bright", "uneven", "harsh_overhead"] }, tip: { type: "string" } }, required: ["verdict", "tip"] },
      timeline: { type: "string" },
      change_since_last: { type: "string" },
      see_dermatologist: { type: "object", properties: { flag: { type: "boolean" }, reason: { type: "string" } }, required: ["flag", "reason"] } },
      required: ["image_quality", "summary", "top_priorities", "skin_type_look", "skin_age_look", "scores", "metrics", "zones", "routine", "key_ingredients", "avoid", "habits", "camera_tips", "lighting", "timeline", "see_dermatologist"] };
    const sys = "You are an expert cosmetic skincare advisor inside a creator app. You get up to five photos of the same person (front, left side, right side, chin up, close-up). Study the face ZONE BY ZONE across all angles and describe VISIBLE cosmetic characteristics only, as they appear under this lighting. Be specific and genuinely useful, like a skilled aesthetician's consultation. " +
      "Rules: never diagnose or name a medical condition (no acne, eczema, rosacea, psoriasis, melasma, dermatitis, infection, cancer, allergy, fungal) - describe what is visible instead (e.g. 'blemish-like spots', 'redness around the nose'). Never recommend prescription medicines (tretinoin, adapalene, antibiotics, steroids, hydroquinone, isotretinoin) or procedures as must-dos. " +
      "You MAY recommend over-the-counter cosmetic ingredients with sensible strengths and how often (e.g. niacinamide 4-10%, salicylic acid 0.5-2% for visible blackhead-like dots, vitamin C serum, azelaic acid 10% cosmetic, low-strength retinol 0.1-0.3% at night 2-3x a week, ceramides, hyaluronic acid, caffeine eye serum, broad-spectrum SPF 30-50), always with patch-testing and starting slowly. " +
      "Respect the user's avoid list and sensitivity strictly: never suggest anything on the avoid list; if sensitive, prefer gentle options and fewer actives; if they report irritation now, only gentle basics and pause actives. " +
      "Never estimate sex, ethnicity, emotion or identity, and never guess the person's real age in any text; the only age figure allowed is skin_age_look, a cosmetic 'skin look age' range read from visible skin quality (the owner asked for it). Never judge attractiveness. Never use skin colour as a sign of health. A photo cannot measure hydration or oil production: say 'looks' not 'is'. Separate lighting effects from skin (put them in lighting). " +
      "likely_factors: everyday contributors only (sun exposure, oil build-up, friction/shaving, dehydration-looking, sleep, screen-time squinting, pillow, touching the face, lighting) - never diseases. " +
      "The FIRST (front) photo is the base of the face map: if it does not clearly show the whole face from forehead to chin with both eyes open, or if photos are dark, blurred/shaken, cropped, mostly background or filtered, set image_quality.status to retake_required with the right issues and do not guess any zone. If something looks inflamed, painful-looking, bleeding, or an unusual changing mark, set see_dermatologist.flag true with a plain reason that does not name a condition. " +
      "Write in simple, warm English. Each text under 160 characters. timeline: when to expect visible change with consistent use. change_since_last: compare with the previous result if given, else empty. Answer by calling the report tool only.";
    const usr = "User says: skin type " + cut(P.type, 20) + ", sensitivity " + cut(P.sens, 20) + ", irritated now " + cut(P.irr, 5) + ", wants to improve " + cut((P.con || []).join(","), 120) + ", uses now " + cut((P.now || []).join(","), 120) + ", never suggest " + cut((P.av || []).join(","), 200) + ", budget " + cut(P.bud, 10) + ", shops in " + cut(P.mkt, 4) + "." +
      (prev ? " Previous scan (" + cut(prev.at, 12) + ") scores: " + cut(JSON.stringify(prev.scores || {}), 200) + "; priorities: " + cut((prev.top_priorities || []).join(" | "), 300) + "." : "");
    const content = [];
    shots.forEach(s => { content.push({ type: "text", text: "Photo: " + s.v.replace("_", " ") }); content.push({ type: "image", source: { type: "base64", media_type: "image/" + s.m[1], data: s.img.slice(s.m[0].length) } }) });
    content.push({ type: "text", text: usr });
    let out;
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": env.SKIN_AI_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 4000, system: sys, tools: [{ name: "report", description: "Zone-by-zone cosmetic skin report", input_schema: schema }], tool_choice: { type: "auto" }, messages: [{ role: "user", content }] }) });
      const j = await r.json(); if (!r.ok) return J({ ok: false, err: "ai", code: r.status, msg: cut(j && j.error && j.error.message, 160) }, 502);
      const tu = (j.content || []).find(c => c.type === "tool_use" && c.name === "report"); out = tu && tu.input; if (!out) { try { const tt = (j.content || []).filter(c => c.type === "text").map(c => c.text).join(" "); const m0 = tt.match(/\{[\s\S]*\}/); if (m0) out = JSON.parse(m0[0]); } catch (e) {} }
      if (!out) return J({ ok: false, err: "ai", msg: "no report: " + cut(j.stop_reason, 40) }, 502);
    } catch (e) { return J({ ok: false, err: "ai", msg: cut(String(e && e.message || e), 160) }, 502); }
    // server-side check: allowed values only, short texts, no diagnosis / prescription words
    const BAD = /\b(acne|eczema|rosacea|psoriasis|melasma|dermatitis|keratosis|folliculitis|infect|cancer|melanoma|carcinoma|allerg|fung|bacteri|disease|disorder|diagnos|prescri|antibiot|steroid|cortiso|tretinoin|isotretinoin|adapalene|accutane|hydroquinone|clindamycin|doxycycline|ugly|unhealthy|defect|years old)/i;
    const tx = (v, n) => { v = String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 180); return BAD.test(v) ? "" : v };
    const avl = (P.av || []).map(x => String(x).toLowerCase().trim()).filter(Boolean), hitsAv = v => avl.some(a => String(v || "").toLowerCase().includes(a));
    const stp = a => (Array.isArray(a) ? a : []).map(s => ({ step: tx(s && s.step, 40), what: tx(s && s.what), why: tx(s && s.why) })).filter(s => s.what && !hitsAv(s.what + " " + s.step));
    const q = out.image_quality || {}, sc = out.scores || {}, n10 = v => Math.max(0, Math.min(10, Math.round(+v || 0)));
    const safe = { analysis_scope: "cosmetic_appearance_only", deep: 1, views: shots.map(s => s.v),
      image_quality: { status: q.status === "acceptable" ? "acceptable" : "retake_required", issues: (q.issues || []).filter(x => ISS.includes(x)).slice(0, 5), confidence: CF.includes(q.confidence) ? q.confidence : "low" },
      summary: tx(out.summary, 240), top_priorities: (out.top_priorities || []).map(x => tx(x)).filter(Boolean).slice(0, 3),
      skin_type_look: ["normal", "dry", "oily", "combination"].includes(out.skin_type_look) ? out.skin_type_look : "",
      skin_age_look: (function () { const a = out.skin_age_look || {}, lo = Math.round(+a.low || 0), hi = Math.round(+a.high || 0); return lo >= 16 && hi >= lo && hi <= 90 && hi - lo <= 8 ? { low: lo, high: hi } : null })(),
      metrics: (function () { const m = out.metrics || {}, c = v => Math.max(0, Math.min(100, Math.round(+v || 0))), R = {}; ["moisture_look", "smoothness", "pore_visibility", "redness", "oiliness_tzone", "blemishes", "pigmentation", "fine_lines", "dark_circles"].forEach(k => { R[k] = c(m[k]) }); return R })(),
      scores: { evenness: n10(sc.evenness), smoothness: n10(sc.smoothness), oil_balance: n10(sc.oil_balance), radiance: n10(sc.radiance), under_eye: n10(sc.under_eye) },
      zones: [], routine: { am: stp((out.routine || {}).am).slice(0, 5), pm: stp((out.routine || {}).pm).slice(0, 5), weekly: stp((out.routine || {}).weekly).slice(0, 3) },
      key_ingredients: (out.key_ingredients || []).map(k => ({ name: tx(k && k.name, 50), for: tx(k && k.for), how: tx(k && k.how) })).filter(k => k.name && !hitsAv(k.name)).slice(0, 6),
      avoid: (out.avoid || []).map(x => tx(x)).filter(Boolean).slice(0, 4), habits: (out.habits || []).map(x => tx(x)).filter(Boolean).slice(0, 5),
      camera_tips: (out.camera_tips || []).map(x => tx(x)).filter(Boolean).slice(0, 3),
      lighting: { verdict: ["good", "too_dark", "too_bright", "uneven", "harsh_overhead"].includes((out.lighting || {}).verdict) ? out.lighting.verdict : "good", tip: tx((out.lighting || {}).tip) },
      timeline: tx(out.timeline, 200), change_since_last: prev ? tx(out.change_since_last, 220) : "",
      see_dermatologist: { flag: !!(out.see_dermatologist || {}).flag, reason: tx((out.see_dermatologist || {}).reason) },
      limitations: ["Photos cannot measure skin hydration or diagnose a condition.", "Lighting, camera and make-up change how skin looks."] };
    if (safe.image_quality.status === "acceptable") safe.zones = (out.zones || []).filter(z => z && ZONES.includes(z.zone)).slice(0, 10).map(z => ({ zone: z.zone,
      findings: (z.findings || []).filter(x => x && OBS.includes(x.observation)).slice(0, 4).map(x => ({ observation: x.observation, level: LV.includes(x.level) ? x.level : "slight", confidence: CF.includes(x.confidence) ? x.confidence : "low" })),
      note: tx(z.note), likely_factors: (z.likely_factors || []).map(x => tx(x, 60)).filter(Boolean).slice(0, 3), fix: hitsAv(z.fix) ? "" : tx(z.fix) }));
    if (P.irr === "yes") { safe.routine = { am: [{ step: "Cleanse", what: "Gentle, fragrance-free cleanser", why: "Your skin is irritated now: keep it simple." }, { step: "Moisturise", what: "Plain, fragrance-free moisturiser", why: "Helps skin settle." }, { step: "Protect", what: "Mineral sunscreen SPF 30+", why: "Protects while it settles." }], pm: [{ step: "Cleanse", what: "Gentle cleanser", why: "No actives until it settles." }, { step: "Moisturise", what: "Plain moisturiser", why: "Comfort." }], weekly: [] }; safe.key_ingredients = [] }
    // unclear photos: no report, no charge — the app asks for new photos (Sam, 28 Dec 2026)
    if (safe.image_quality.status !== "acceptable") return J({ ok: false, err: "retake", issues: safe.image_quality.issues });
    // a scan is charged only when a report came back: free scans first, then credits
    let left = null;
    if (!isAdm) { if (wallet.used < SKIN_FREE) await db.prepare("INSERT INTO skincred (em, used, cr, scans, at) VALUES (?1, 1, 0, 1, ?2) ON CONFLICT(em) DO UPDATE SET used = used + 1, scans = scans + 1, at = ?2").bind(who, now).run();
      else await db.prepare("UPDATE skincred SET cr = cr - 1, scans = scans + 1, at = ?2 WHERE em = ?1").bind(who, now).run();
      const w2 = await db.prepare("SELECT used, cr FROM skincred WHERE em = ?1").bind(who).first(); left = { free: Math.max(0, SKIN_FREE - (w2.used || 0)), cr: w2.cr || 0 } }
    return J({ ok: true, r: safe, left });
  }
  // 🎟️ Skin Studio credits: balance, redeem a code, and (Sam only) make codes / list them
  if (route === "skincred" && request.method === "POST") {
    await db.prepare("CREATE TABLE IF NOT EXISTS skincred (em TEXT PRIMARY KEY, used INTEGER DEFAULT 0, cr INTEGER DEFAULT 0, scans INTEGER DEFAULT 0, at TEXT)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS skincode (code TEXT PRIMARY KEY, n INTEGER, note TEXT, mk TEXT, em TEXT, used TEXT)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS skinvip (em TEXT PRIMARY KEY, at TEXT, how TEXT)").run();
    try { await db.prepare("ALTER TABLE skinvip ADD COLUMN until TEXT").run() } catch (e) {}   // monthly / yearly passes end on this date (Sam, 28 Dec 2026); empty = lifetime
    try { await db.prepare("ALTER TABLE skincode ADD COLUMN days INTEGER DEFAULT 0").run() } catch (e) {}
    const isAdm = await plIsAdmin(b.t);
    // 👑 owner access: Sam adds or removes an email, or lists them (Sam, 27 Dec 2026)
    if (b.act === "vip_add" || b.act === "vip_del" || b.act === "vip_list") { if (!isAdm) return J({ ok: false, err: "auth" }, 403);
      const ve = cut(String(b.vem || "").trim().toLowerCase(), 120);
      if (b.act === "vip_add") { if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ve)) return J({ ok: false, err: "email" }); await db.prepare("INSERT INTO skinvip (em, at, how, until) VALUES (?1, ?2, 'email', NULL) ON CONFLICT(em) DO UPDATE SET until = NULL, how = 'email'").bind(ve, now).run() }
      if (b.act === "vip_del" && ve) await db.prepare("DELETE FROM skinvip WHERE em = ?1").bind(ve).run();
      const L = await db.prepare("SELECT em, at, how, until FROM skinvip ORDER BY at DESC LIMIT 200").all(); return J({ ok: true, L: L.results || [] }) }
    if (b.act === "make") { if (!isAdm) return J({ ok: false, err: "auth" }, 403);
      const days = [30, 365].includes(+b.days) ? +b.days : 0, n = (+b.n === -1 || days) ? -1 : Math.max(5, Math.min(500, Math.round(+b.n || 0))), A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", rnd = crypto.getRandomValues(new Uint8Array(8)); let code = "SKIN-"; for (let i = 0; i < 8; i++) { code += A[rnd[i] % A.length]; if (i === 3) code += "-" }
      await db.prepare("INSERT INTO skincode (code, n, note, mk, days) VALUES (?1, ?2, ?3, ?4, ?5)").bind(code, n, cut(b.note, 80), now, days).run(); return J({ ok: true, code, n, days }) }
    if (b.act === "codes") { if (!isAdm) return J({ ok: false, err: "auth" }, 403); const L = await db.prepare("SELECT code, n, note, mk, em, used, days FROM skincode ORDER BY mk DESC LIMIT 100").all(); return J({ ok: true, L: L.results || [] }) }
    if (isAdm) return J({ ok: true, admin: 1, free: SKIN_FREE, cr: 9999 });
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    if (b.act !== "redeem") { const v = await db.prepare("SELECT until, how FROM skinvip WHERE em = ?1 AND (until IS NULL OR until > ?2)").bind(em, now).first(); if (v) return J({ ok: true, vip: 1, until: v.until || "", pass: v.until ? v.how : "", free: SKIN_FREE, cr: 9999 }) }
    if (b.act === "redeem") {
      const ck = em + ":skincode", nowMs = Date.now(); await acInit(db); const fl = await db.prepare("SELECT n, until FROM acct_fail WHERE em = ?1").bind(ck).first(); if (fl && fl.until > nowMs && fl.n >= 8) return J({ ok: false, err: "wait" }, 429);
      const code = cut(String(b.code || "").toUpperCase().replace(/\s+/g, ""), 20), row = code ? await db.prepare("SELECT code, n, em, days FROM skincode WHERE code = ?1").bind(code).first() : null;
      if (!row || row.em) { await db.prepare("INSERT INTO acct_fail (em, n, until) VALUES (?1, 1, ?2) ON CONFLICT(em) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = CASE WHEN until < ?3 THEN ?2 ELSE until END").bind(ck, nowMs + 15 * 60000, nowMs).run(); return J({ ok: false, err: row ? "used" : "bad" }) }
      const u = await db.prepare("UPDATE skincode SET em = ?1, used = ?2 WHERE code = ?3 AND em IS NULL").bind(em, now, code).run(); if (!u.meta || !u.meta.changes) return J({ ok: false, err: "used" });
      if (+row.n === -1 && +row.days > 0) {   // 📅 monthly / yearly pass: unlimited until the end date; a second pass adds on top of the time left
        const cur = await db.prepare("SELECT until FROM skinvip WHERE em = ?1").bind(em).first();
        if (cur && !cur.until) return J({ ok: true, vip: 1, free: SKIN_FREE, cr: 9999, added: 1 });   // already lifetime
        const from = cur && cur.until && cur.until > now ? new Date(cur.until).getTime() : Date.now(), until = new Date(from + row.days * 864e5).toISOString(), how = +row.days >= 365 ? "year" : "month";
        await db.prepare("INSERT INTO skinvip (em, at, how, until) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(em) DO UPDATE SET until = ?4, how = ?3").bind(em, now, how, until).run();
        return J({ ok: true, vip: 1, until, pass: how, free: SKIN_FREE, cr: 9999, added: 1 }) }
      if (+row.n === -1) { await db.prepare("INSERT INTO skinvip (em, at, how, until) VALUES (?1, ?2, 'code', NULL) ON CONFLICT(em) DO UPDATE SET until = NULL, how = 'code'").bind(em, now).run(); return J({ ok: true, vip: 1, free: SKIN_FREE, cr: 9999, added: 1 }) }   // ♾️ lifetime code = owner access
      await db.prepare("INSERT INTO skincred (em, used, cr, scans, at) VALUES (?1, 0, ?2, 0, ?3) ON CONFLICT(em) DO UPDATE SET cr = cr + ?2, at = ?3").bind(em, row.n, now).run();
    }
    const w = await db.prepare("SELECT used, cr FROM skincred WHERE em = ?1").bind(em).first() || { used: 0, cr: 0 };
    return J({ ok: true, free: Math.max(0, SKIN_FREE - (w.used || 0)), cr: w.cr || 0, added: b.act === "redeem" ? 1 : 0 });
  }
  // ✨ detailed skin analysis waiting list (Sam, 19 Dec 2026): members join; only Sam (admin) reads the list
  if (route === "skinwait" && request.method === "POST") {
    await db.prepare("CREATE TABLE IF NOT EXISTS skinwait (em TEXT PRIMARY KEY, name TEXT, ph TEXT, skin TEXT, at TEXT)").run();
    if (b.list) { if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403); const L = await db.prepare("SELECT em, name, ph, skin, at FROM skinwait ORDER BY at DESC LIMIT 500").all(); return J({ ok: true, L: L.results || [] }); }
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("INSERT INTO skinwait (em, name, ph, skin, at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(em) DO UPDATE SET name = excluded.name, ph = excluded.ph, skin = excluded.skin, at = excluded.at").bind(em, cut(b.name, 60), cut(b.ph, 30), cut(b.skin, 200), now).run();
    return J({ ok: true });
  }
  if (route === "report" && request.method === "POST") {
    if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
    const by = cut(b.uid || b.em || "", 80), n = await db.prepare("SELECT COUNT(*) AS n FROM reports WHERE by = ?1 AND at > ?2").bind(by, new Date(Date.now() - 864e5).toISOString()).first();
    if ((n.n || 0) >= 20) return J({ ok: false, err: "limit" }, 429);
    await db.prepare("INSERT INTO reports (kind, ref, text, why, by, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)").bind(cut(b.kind, 20), cut(b.ref, 80), cut(b.text, 600), cut(b.why, 300), by, now).run();
    return J({ ok: true });
  }
  // 🐞 bug reports from Planner members (Sam, 8 Dec 2026): anyone can send one; the nightly fixer (00:00-02:00 Dubai) reads the open ones with its key,
  // fixes them in the code and marks them fixed; the member sees the status under "My reports"
  // the support WhatsApp number every "WhatsApp Sam" button in the Planner opens; Sam changes it in Admin (8 Dec 2026)
  if (route === "donlink" && request.method === "POST") {
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    const v = cut(b.v, 300); if (v && !/^https:\/\/[^\s]+$/.test(v)) return J({ ok: false, err: "url" }, 400);
    await db.prepare("INSERT INTO conf (k, v) VALUES ('don', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(v).run();
    return J({ ok: true, v });
  }
  if (route === "dask" && request.method === "POST") {
    const em = await plWho(db, b.t, b.em, today); if (!em) return J({ ok: false, err: "auth" }, 403);
    const don = await db.prepare("SELECT v FROM conf WHERE k = 'don'").first(); if (!don || !don.v) return J({ ok: true, ask: false });
    const me = (await plRank(db)).filter(x => x.em === em)[0];
    const ok = !!me && me.since >= DON_DAYS && (me.top || (me.days >= 45 && me.feats >= 6));
    return J({ ok: true, ask: ok, link: ok ? don.v : "", days: me ? me.days : 0, feats: me ? me.feats : 0 });
  }
  if (route === "bnimg") {   // Sam's image banner as a real, cacheable image
    const coId = String(new URL(request.url).searchParams.get("co") || "").toLowerCase().slice(0, 40);
    const bn = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind(coId ? "bn_co:" + coId : "bn").first(); let B = null; try { B = bn ? JSON.parse(bn.v) : null; } catch (e) {}
    const m = B && /^data:(image\/(?:jpeg|png|webp));base64,(.*)$/.exec(B.img || ""); if (!m) return new Response("", { status: 404 });
    const bin = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
    return new Response(bin, { headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=31536000, immutable" } });
  }
  // 🛠 Page control panel (Sam, 2 Jan 2027): page styles, text and small code add-ons, saved as a layer on top of the app. Members get the published layer; Sam edits a draft that only he sees until he publishes.
  if (route === "skin") {
    const get = async k => { const r = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind(k).first(); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } };
    const put = (k, v) => db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, JSON.stringify(v)).run();
    if (request.method !== "POST" || !b.act) { const P = await get("skin_pub"); return new Response(JSON.stringify({ ok: true, pub: P || { pages: {} } }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } }); }
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    const clean = L => { const out = { pages: {}, at: now }; const P = (L && L.pages) || {}; Object.keys(P).slice(0, 300).forEach(k => { if (!/^[a-z0-9_\-\/]{1,80}$/i.test(k)) return; const x = P[k] || {}, o = {};
        ["ts", "bs"].forEach(f => { const v = +x[f]; if (v >= 8 && v <= 60) o[f] = v; });
        ["tc", "bc", "cb", "ac"].forEach(f => { if (/^#[0-9a-f]{3,8}$/i.test(x[f] || "")) o[f] = x[f]; });
        if (Array.isArray(x.txt)) o.txt = x.txt.slice(0, 60).map(r => [cut(r && r[0], 300), cut(r && r[1], 300)]).filter(r => r[0]);
        if (x.css) o.css = String(x.css).slice(0, 20000); if (x.js) o.js = String(x.js).slice(0, 20000);
        if (Object.keys(o).length) out.pages[k] = o; }); return out; };
    if (b.act === "get") return J({ ok: true, draft: (await get("skin_draft")) || (await get("skin_pub")) || { pages: {} }, pub: (await get("skin_pub")) || { pages: {} }, prev: !!(await get("skin_prev")) });
    if (b.act === "save") { const L = clean(b.layer); if (JSON.stringify(L).length > 400000) return J({ ok: false, err: "big" }, 400); await put("skin_draft", L); return J({ ok: true, draft: L }); }
    if (b.act === "publish") { const D0 = (await get("skin_draft")) || { pages: {} }, P0 = await get("skin_pub"); if (P0) await put("skin_prev", P0); await put("skin_pub", D0); return J({ ok: true, pub: D0 }); }
    if (b.act === "undo") { const V = await get("skin_prev"); if (!V) return J({ ok: false, err: "none" }); const P0 = await get("skin_pub"); await put("skin_pub", V); await put("skin_draft", V); if (P0) await put("skin_prev", P0); return J({ ok: true, pub: V }); }
    if (b.act === "discard") { const P0 = (await get("skin_pub")) || { pages: {} }; await put("skin_draft", P0); return J({ ok: true, draft: P0 }); }
    return J({ ok: false, err: "act" }, 400);
  }
  if (route === "conf") {
    if (request.method === "POST") {
      if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
      if (b.bn) {   // Sam's banner: scrolling lines with links + a fixed image banner (Settings › My banner)
        const B = b.bn, items = (Array.isArray(B.items) ? B.items : []).slice(0, 8).map(x => ({ t: cut(x.t, 160), u: /^https:\/\//.test(x.u || "") ? String(x.u).slice(0, 400) : "", p: /^[a-z]{2,10}$/.test(x.p || "") ? x.p : "all" })).filter(x => x.t);
        let img = /^data:image\/(jpeg|png|webp);base64,/.test(B.img || "") && B.img.length < 400000 ? B.img : "";
        if (!img && /^\/api\/pl\/bnimg/.test(B.img || "")) { const old = await db.prepare("SELECT v FROM conf WHERE k = 'bn'").first(); try { img = old ? (JSON.parse(old.v).img || "") : ""; } catch (e) {} }   // unchanged picture
        const iu = /^https:\/\//.test(B.iu || "") ? String(B.iu).slice(0, 400) : "";
        await db.prepare("INSERT INTO conf (k, v) VALUES ('bn', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ items, img, iu, on: B.on === 0 ? 0 : 1, at: now })).run();
        return J({ ok: true });
      }
      const wa = String(b.wa || "").replace(/\D/g, ""); if (!/^\d{8,15}$/.test(wa)) return J({ ok: false, err: "wa" }, 400);
      await db.prepare("INSERT INTO conf (k, v) VALUES ('wa', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(wa).run();
      return J({ ok: true, wa });
    }
    const r = await db.prepare("SELECT v FROM conf WHERE k = 'wa'").first(), bn = await db.prepare("SELECT v FROM conf WHERE k = 'bn'").first();
    let B = null; try { B = bn ? JSON.parse(bn.v) : null; } catch (e) {}
    if (B && B.img) B.img = "/api/pl/bnimg?v=" + encodeURIComponent(B.at || "1");   // the picture is fetched separately and cached
    return J({ ok: true, wa: r ? r.v : "971528728248", bn: B });
  }
  // My properties & Landlord: for Sam's buyers only, switched on per member by Sam in Admin (Sam, 11 Dec 2026)
  // 👟 steps sent automatically from the member's iPhone (an Apple Shortcuts automation reads Apple Health and calls this link
  // with the member's private step key); the Planner pulls them into Health › Today (Sam, 11 Dec 2026). Keys and members are stored hashed.
  // 💳 card spends sent automatically from the member's iPhone: a Shortcuts automation forwards each bank SMS (or Apple Pay
  // Wallet transaction) to this link with the member's private spend key. Only amount, shop, date and currency are kept;
  // the SMS text itself is never stored. The Planner pulls them into Money › Expenses and skips duplicates (Sam, 12 Dec 2026).
  // 🏗️ broker update links for the Developer Sales Hub (Sam, 15 Dec 2026). A developer agent makes a secure link for ONE opportunity;
  // the broker (who has no account) opens it, proves it is them with the last 4 digits of their phone, and fills in a short update.
  // The link shows only the opportunity reference, the broker's first name and the project, never client or agent data.
  // It expires (1–14 days), works once, locks after 5 wrong checks and can be revoked. The answer waits here until the agent's app
  // pulls it, then it is deleted. The agent still reviews and accepts every change.
  if (route === "bup") {
    const rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, "0")).join("");
    const kq = url.searchParams.get("k") || b.k;
    if (kq && !b.t) {
      const k = cut(kq, 80); if (k.length < 30) return J({ ok: false, err: "link" }, 403);
      const key = "bul:" + await sha(k), row = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind(key).first(); if (!row) return J({ ok: false, err: "link" }, 404);
      let L = {}; try { L = JSON.parse(row.v); } catch (e) {}
      if (!L.exp || L.exp < Date.now() || L.used) return J({ ok: false, err: "expired" }, 410);
      if (request.method !== "POST") return J({ ok: true, ref: L.ref, bn: L.bn, proj: L.proj || "", exp: L.exp });
      if ((L.tries || 0) >= 5) return J({ ok: false, err: "locked" }, 429);
      const p4 = String(b.p4 || "").replace(/\D/g, "").slice(-4);
      if (p4.length !== 4 || await sha("p4:" + p4 + ":" + L.salt) !== L.p4h) { L.tries = (L.tries || 0) + 1; await db.prepare("UPDATE conf SET v = ?2 WHERE k = ?1").bind(key, JSON.stringify(L)).run(); return J({ ok: false, err: "check", left: Math.max(0, 5 - L.tries) }, 403); }
      const F = {}; ["status", "last", "interest", "obj", "short", "dec", "support", "next", "resp", "nextUpd"].forEach(f => { if (b[f] != null && String(b[f]).trim()) F[f] = cut(String(b[f]), 400); });
      if (!Object.keys(F).length) return J({ ok: false, err: "empty" }, 400);
      await db.prepare("INSERT OR REPLACE INTO conf (k, v) VALUES (?1, ?2)").bind("bur:" + L.uid + ":" + L.id, JSON.stringify({ id: L.id, rq: L.rq, f: F, at: Date.now() })).run();
      L.used = 1; await db.prepare("UPDATE conf SET v = ?2 WHERE k = ?1").bind(key, JSON.stringify(L)).run();
      return J({ ok: true });
    }
    const t = cut(b.t, 80); if (!(await plValid(t))) return J({ ok: false, err: "auth" }, 403);
    const uid = (await sha("u:" + t)).slice(0, 32);
    if (b.act === "mk") {
      const p4 = String(b.p4 || "").replace(/\D/g, "").slice(-4); if (p4.length !== 4) return J({ ok: false, err: "p4" }, 400);
      const n = await db.prepare("SELECT COUNT(*) AS n FROM conf WHERE k >= ?1 AND k < ?1 || char(65535)").bind("bui:" + uid + ":").first(); if (n && n.n >= 300) return J({ ok: false, err: "many" }, 429);
      const k = rnd(24), id = rnd(6), salt = rnd(8), days = Math.min(14, Math.max(1, +b.days || 7)), exp = Date.now() + days * 864e5, kh = await sha(k);
      const L = { uid, id, rq: cut(b.rq, 30), ref: cut(b.ref, 40), bn: cut(b.bn, 40), proj: cut(b.proj, 60), exp, salt, p4h: await sha("p4:" + p4 + ":" + salt), tries: 0 };
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2)").bind("bul:" + kh, JSON.stringify(L)).run();
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2)").bind("bui:" + uid + ":" + id, JSON.stringify({ h: kh, exp })).run();
      return J({ ok: true, k, id, exp });
    }
    if (b.act === "revoke") { const id = cut(b.id, 20), r = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("bui:" + uid + ":" + id).first(); if (r) { let o = {}; try { o = JSON.parse(r.v); } catch (e) {} if (o.h) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("bul:" + o.h).run(); await db.prepare("DELETE FROM conf WHERE k = ?1").bind("bui:" + uid + ":" + id).run(); } return J({ ok: true }); }
    if (b.act === "ack") { for (const id of (Array.isArray(b.ids) ? b.ids : []).slice(0, 100)) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("bur:" + uid + ":" + cut(id, 20)).run(); return J({ ok: true }); }
    const I = await db.prepare("SELECT k, v FROM conf WHERE k >= ?1 AND k < ?1 || char(65535)").bind("bui:" + uid + ":").all(), live = [];   // tidy expired links
    for (const r of (I.results || [])) { let o = {}; try { o = JSON.parse(r.v); } catch (e) {} if (!o.exp || o.exp < Date.now() - 864e5) { if (o.h) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("bul:" + o.h).run(); await db.prepare("DELETE FROM conf WHERE k = ?1").bind(r.k).run(); } else live.push({ id: r.k.split(":").pop(), exp: o.exp }); }
    const R = await db.prepare("SELECT v FROM conf WHERE k >= ?1 AND k < ?1 || char(65535)").bind("bur:" + uid + ":").all();
    return J({ ok: true, links: live, items: (R.results || []).map(x => { try { return JSON.parse(x.v); } catch (e) { return null; } }).filter(Boolean) });
  }
  if (route === "spend") {
    const dub = () => new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
    if (b.k || url.searchParams.get("k")) {
      const k = cut(url.searchParams.get("k") || b.k, 80); if (!k || k.length < 20) return J({ ok: false, err: "key" }, 403);
      const row = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("spk:" + await sha(k)).first(); if (!row) return J({ ok: false, err: "key" }, 403);
      const txt = String(b.sms || url.searchParams.get("sms") || "").slice(0, 1500);
      let x = null;
      if (b.amount != null || url.searchParams.get("amount")) {   // Apple Pay (Wallet) automation: amount + merchant
        const v = +String(b.amount ?? url.searchParams.get("amount")).replace(/[^0-9.]/g, ""); if (v > 0 && v < 1e6) x = { v, n: cut(b.merchant || url.searchParams.get("merchant") || "", 40), cur: /[A-Z]{3}/.test(String(b.amount ?? url.searchParams.get("amount"))) ? String(b.amount ?? url.searchParams.get("amount")).match(/[A-Z]{3}/)[0] : "" };
      } else x = spendParse(txt);
      const bal = txt && !/credit card|\bcr\.? ?card/i.test(txt) ? bankBal(txt) : null;
      if (!x && bal != null && acct4(txt)) x = { v: Math.max(0.01, bal), k: "bal", c4: acct4(txt), n: "Balance from bank", cur: "AED" };   // a balance-only SMS: no money moved, the account gets its real balance
      if (x && bal != null && !x.cc) { x.ab = bal; if (!x.c4) x.c4 = acct4(txt) }
      if (!x) return J({ ok: true, skipped: "not a spend" });
      const d = x.d || dub(), rec = { d, v: Math.round(x.v * 100) / 100, n: x.n || "", cur: x.cur || "", k: x.k || "", ik: x.ik || "", c4: x.c4 || "", ob: x.ob ?? null, al: x.al ?? null, cc: x.cc || 0, min: x.min || 0, due: x.due || "", ab: x.ab ?? null, bv: x.k === "bal" ? bal : null, src: b.amount != null ? "pay" : "sms", at: Date.now() };
      const hk = (await sha(row.v + "|" + d + "|" + rec.v + "|" + rec.n.toLowerCase() + "|" + (txt ? txt.length : 0))).slice(0, 24);   // the same SMS sent twice is stored once
      await db.prepare("INSERT OR IGNORE INTO conf (k, v) VALUES (?1, ?2)").bind("spq:" + row.v + ":" + hk, JSON.stringify(rec)).run();
      return J({ ok: true, added: rec });
    }
    const t = cut(b.t, 80); if (!(await plValid(t))) return J({ ok: false, err: "auth" }, 403);
    const uid = (await sha("u:" + t)).slice(0, 32);
    if (b.act === "key") {
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("spu:" + uid).first(); if (old) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("spk:" + old.v).run();
      const k = [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, "0")).join(""), kh = await sha(k);
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind("spu:" + uid, kh).run();
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2)").bind("spk:" + kh, uid).run();
      return J({ ok: true, k });
    }
    if (b.act === "del") {
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("spu:" + uid).first(); if (old) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("spk:" + old.v).run();
      await db.prepare("DELETE FROM conf WHERE k = ?1 OR (k >= ?2 AND k < ?2 || char(65535))").bind("spu:" + uid, "spq:" + uid + ":").run();
      return J({ ok: true });
    }
    if (b.act === "ack") { for (const id of (Array.isArray(b.ids) ? b.ids : []).slice(0, 200)) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("spq:" + uid + ":" + cut(id, 30)).run(); return J({ ok: true }); }
    const on = !!(await db.prepare("SELECT 1 AS x FROM conf WHERE k = ?1").bind("spu:" + uid).first());
    const r = await db.prepare("SELECT k, v FROM conf WHERE k >= ?1 AND k < ?1 || char(65535)").bind("spq:" + uid + ":").all();
    return J({ ok: true, on, items: (r.results || []).map(x => { let o = {}; try { o = JSON.parse(x.v); } catch (e) {} o.id = x.k.split(":").pop(); return o; }) });
  }
  if (route === "steps") {
    const dub = () => new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10);
    const okDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") ? d : dub();
    if (request.method === "GET" || b.k) {
      const k = cut(url.searchParams.get("k") || b.k, 80); if (!k || k.length < 20) return J({ ok: false, err: "key" }, 403);
      const row = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("stk:" + await sha(k)).first();
      if (!row) return J({ ok: false, err: "key" }, 403);
      const n = Math.round(+String(url.searchParams.get("steps") ?? b.steps ?? "").replace(/[^0-9.]/g, "")); if (!(n >= 0 && n <= 150000)) return J({ ok: false, err: "steps" }, 400);
      const d = okDate(url.searchParams.get("date") || b.date), key = "sts:" + row.v + ":" + d, old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind(key).first();
      const v = Math.max(n, old ? +old.v || 0 : 0);
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(key, String(v)).run();
      return J({ ok: true, date: d, steps: v });
    }
    const t = cut(b.t, 80); if (!(await plValid(t))) return J({ ok: false, err: "auth" }, 403);
    const uid = (await sha("u:" + t)).slice(0, 32);
    if (b.act === "key") {
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("stu:" + uid).first(); if (old) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("stk:" + old.v).run();
      const k = [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, "0")).join(""), kh = await sha(k);
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind("stu:" + uid, kh).run();
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2)").bind("stk:" + kh, uid).run();
      return J({ ok: true, k });
    }
    if (b.act === "del") {
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("stu:" + uid).first(); if (old) await db.prepare("DELETE FROM conf WHERE k = ?1").bind("stk:" + old.v).run();
      await db.prepare("DELETE FROM conf WHERE k = ?1 OR (k >= ?2 AND k < ?2 || char(65535))").bind("stu:" + uid, "sts:" + uid + ":").run();
      return J({ ok: true });
    }
    const on = !!(await db.prepare("SELECT 1 AS x FROM conf WHERE k = ?1").bind("stu:" + uid).first());
    const r = await db.prepare("SELECT k, v FROM conf WHERE k >= ?1 AND k < ?1 || char(65535)").bind("sts:" + uid + ":").all();
    const since = new Date(Date.now() - 40 * 864e5).toISOString().slice(0, 10);
    return J({ ok: true, on, days: (r.results || []).map(x => [x.k.slice(-10), +x.v || 0]).filter(x => x[0] >= since) });
  }
  // 📞 auto call counter (Sam, 26 Dec 2026): an Android automation app (MacroDroid) pings this link when a call ends.
  // Only the count is kept, per day: outgoing (o), answered incoming (i), missed (m). No phone numbers or names are sent or stored.
  if (route === "calls") {
    if (b.k || url.searchParams.get("k")) {
      const k = cut(url.searchParams.get("k") || b.k, 80); if (!k || k.length < 20) return J({ ok: false, err: "key" }, 403);
      const row = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("clk:" + await sha(k)).first(); if (!row) return J({ ok: false, err: "key" }, 403);
      const uid = row.v; let tz = 240; try { const u = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("clu:" + uid).first(); const o = JSON.parse((u && u.v) || "{}"); if (typeof o.tz === "number") tz = o.tz; } catch (e) {}
      const dir0 = String(url.searchParams.get("dir") || b.dir || "out").toLowerCase(), dur = Math.max(0, Math.round(+String(url.searchParams.get("dur") ?? b.dur ?? "").replace(/[^0-9.]/g, "") || 0));
      const dir = /miss|reject|declin/.test(dir0) ? "m" : /in/.test(dir0) ? (dur > 0 || /answer/.test(dir0) ? "i" : "m") : "o";
      const d = new Date(Date.now() + tz * 60e3).toISOString().slice(0, 10), key = "cls:" + uid + ":" + d;
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind(key).first(); let o = { o: 0, i: 0, m: 0, at: 0 }; try { if (old) o = Object.assign(o, JSON.parse(old.v)); } catch (e) {}
      if (Date.now() - (+o.at || 0) < 3000 && o.ld === dir) return J({ ok: true, date: d, dup: 1, calls: o.o + o.i });   // the same call reported twice
      o[dir] = (+o[dir] || 0) + 1; o.at = Date.now(); o.ld = dir;
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(key, JSON.stringify(o)).run();
      return J({ ok: true, date: d, calls: o.o + o.i });
    }
    const t = cut(b.t, 80); if (!(await plValid(t))) return J({ ok: false, err: "auth" }, 403);
    const uid = (await sha("u:" + t)).slice(0, 32);
    const tzIn = Math.max(-720, Math.min(840, Math.round(+b.tz || 240)));
    if (b.act === "key") {
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("clu:" + uid).first(); if (old) { try { await db.prepare("DELETE FROM conf WHERE k = ?1").bind("clk:" + JSON.parse(old.v).kh).run(); } catch (e) {} }
      const k = [...crypto.getRandomValues(new Uint8Array(20))].map(x => x.toString(16).padStart(2, "0")).join(""), kh = await sha(k);
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind("clu:" + uid, JSON.stringify({ kh, tz: tzIn })).run();
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2)").bind("clk:" + kh, uid).run();
      return J({ ok: true, k });
    }
    if (b.act === "del") {
      const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("clu:" + uid).first(); if (old) { try { await db.prepare("DELETE FROM conf WHERE k = ?1").bind("clk:" + JSON.parse(old.v).kh).run(); } catch (e) {} }
      await db.prepare("DELETE FROM conf WHERE k = ?1 OR (k >= ?2 AND k < ?2 || char(65535))").bind("clu:" + uid, "cls:" + uid + ":").run();
      return J({ ok: true });
    }
    const u = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("clu:" + uid).first();
    if (u && b.tz != null) { try { const o = JSON.parse(u.v); if (o.tz !== tzIn) { o.tz = tzIn; await db.prepare("UPDATE conf SET v = ?2 WHERE k = ?1").bind("clu:" + uid, JSON.stringify(o)).run(); } } catch (e) {} }
    const r = await db.prepare("SELECT k, v FROM conf WHERE k >= ?1 AND k < ?1 || char(65535)").bind("cls:" + uid + ":").all();
    const since = new Date(Date.now() - 40 * 864e5).toISOString().slice(0, 10);
    return J({ ok: true, on: !!u, days: (r.results || []).map(x => { let o = {}; try { o = JSON.parse(x.v); } catch (e) {} return [x.k.slice(-10), +o.o || 0, +o.i || 0, +o.m || 0]; }).filter(x => x[0] >= since) });
  }
  if (route === "pp" && request.method === "POST") {
    const t = cut(b.t, 80); if (!t) return J({ ok: false, err: "auth" }, 403);
    const adm = await plIsAdmin(t);
    // buyer codes: Sam makes one per buyer and sends it; the buyer types it once in the app
    if (b.act === "mk" || b.act === "codes" || b.act === "rmcode") {
      if (!adm) return J({ ok: false, err: "auth" }, 403);
      if (b.act === "mk") {
        const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", rnd = crypto.getRandomValues(new Uint8Array(8)); let c = "SAM-";
        for (let i = 0; i < 8; i++) { c += A[rnd[i] % A.length]; if (i === 3) c += "-"; }
        await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2)").bind("ppc:" + c, JSON.stringify({ n: cut(b.n, 60), at: now, em: "" })).run();
        return J({ ok: true, code: c });
      }
      if (b.act === "rmcode") { await db.prepare("DELETE FROM conf WHERE k = ?1").bind("ppc:" + cut(b.code, 20).toUpperCase()).run(); return J({ ok: true }); }
      const r = await db.prepare("SELECT k, v FROM conf WHERE k >= 'ppc:' AND k < 'ppc:' || char(65535)").all();
      return J({ ok: true, codes: (r.results || []).map(x => { let v = {}; try { v = JSON.parse(x.v); } catch (e) {} return { code: x.k.slice(4), n: v.n || "", at: v.at || "", em: v.em || "", used: v.used || "" }; }).sort((x, y) => String(y.at).localeCompare(String(x.at))) });
    }
    if (b.act === "redeem") {
      let em = ""; try { const m = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(t).first(); em = m ? acMail(m.em) : ""; } catch (e) {}
      if (!em) em = acMail(b.em); if (!em) return J({ ok: false, err: "em" }, 400);
      const code = cut(String(b.code || "").trim().toUpperCase(), 20), row = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("ppc:" + code).first();
      if (!row) return J({ ok: false, err: "code" }, 404);
      let v = {}; try { v = JSON.parse(row.v); } catch (e) {}
      if (v.em && v.em !== em) return J({ ok: false, err: "used" }, 409);
      v.em = em; v.used = now;
      await db.prepare("UPDATE conf SET v = ?2 WHERE k = ?1").bind("ppc:" + code, JSON.stringify(v)).run();
      await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind("pp:" + em, now).run();
      try { await lifeGrant(db, em) } catch (e) {}
      return J({ ok: true, on: true });
    }
    if (b.act === "set" || b.act === "get" || b.act === "list") {
      if (!adm) return J({ ok: false, err: "auth" }, 403);
      if (b.act === "list") { const r = await db.prepare("SELECT k FROM conf WHERE k >= 'pp:' AND k < 'pp:' || char(65535)").all(); return J({ ok: true, ems: (r.results || []).map(x => x.k.slice(3)) }); }
      const em = acMail(b.em); if (!em) return J({ ok: false, err: "em" }, 400);
      if (b.act === "set") {
        if (b.on) { await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind("pp:" + em, now).run(); try { await lifeGrant(db, em) } catch (e) {} }
        else await db.prepare("DELETE FROM conf WHERE k = ?1").bind("pp:" + em).run();
      }
      const r = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("pp:" + em).first();
      return J({ ok: true, on: !!r, at: r ? r.v : "" });
    }
    if (adm) return J({ ok: true, on: true, adm: true });
    let em = ""; try { const m = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(t).first(); em = m ? acMail(m.em) : ""; } catch (e) {}
    if (!em) em = acMail(b.em);
    const r = em ? await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("pp:" + em).first() : null;
    if (r) try { await lifeGrant(db, em) } catch (e) {}   // buyers from before 28 Dec get theirs the next time they open the app
    return J({ ok: true, on: !!r, at: r ? String(r.v || "") : "" });
  }
  if (route === "bug" && request.method === "POST") {
    const by = cut(b.by || "", 40); if (!okId(by)) return J({ ok: false, err: "id" }, 400);
    const n = await db.prepare("SELECT COUNT(*) AS n FROM bugs WHERE by = ?1 AND at > ?2").bind(by, new Date(Date.now() - 864e5).toISOString()).first();
    if ((n.n || 0) >= 10) return J({ ok: false, err: "limit" }, 429);
    const txt = cut(b.txt, 1500); if (txt.length < 5) return J({ ok: false, err: "short" }, 400);
    const r = await db.prepare("INSERT INTO bugs (by, em, tab, ver, ua, txt, errs, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)").bind(by, cut(b.em, 120).toLowerCase(), cut(b.tab, 30), cut(b.ver, 200), cut(b.ua, 200), txt, cut(b.errs, 1500), now).run();
    return J({ ok: true, id: r.meta && r.meta.last_row_id });
  }
  // Sam reviews every problem report before anything is changed (Sam, 14 Dec 2026): open = waiting for him
  if (route === "bugset" && request.method === "POST") {
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    const st = String(b.st || ""); if (!["approved", "declined", "need-info", "idea", "open"].includes(st)) return J({ ok: false, err: "st" }, 400);
    await db.prepare("UPDATE bugs SET st = ?1, note = ?2 WHERE id = ?3").bind(st, cut(b.note, 300), +b.id || 0).run();
    return J({ ok: true });
  }
  if (route === "bugwait") {
    if (!(await plIsAdmin(url.searchParams.get("t") || request.headers.get("x-pl-t")))) return J({ ok: false, err: "auth" }, 403);
    const n = await db.prepare("SELECT COUNT(*) AS n FROM bugs WHERE st IS NULL OR st = 'open'").first();
    return J({ ok: true, n: n.n || 0 });
  }
  if (route === "mybugs") {
    const by = cut(url.searchParams.get("by"), 40); if (!okId(by)) return J({ ok: false, err: "id" }, 400);
    const r = await db.prepare("SELECT id, txt, at, st, note, fixed FROM bugs WHERE by = ?1 ORDER BY id DESC LIMIT 20").bind(by).all();
    return J({ ok: true, bugs: r.results });
  }
  // the list for the nightly fixer, only with the private mail key (the email script copies it into Sam's own Google Drive each night)
  if (route === "bugs") {
    const k = url.searchParams.get("k") || b.k; if (!k || k !== (await mailKey(db))) return J({ ok: false, err: "auth" }, 403);
    const r = await db.prepare("SELECT id, tab, ver, ua, txt, errs, at, st, note FROM bugs WHERE at > ?1 ORDER BY id LIMIT 80").bind(new Date(Date.now() - 30 * 864e5).toISOString()).all();
    return J({ ok: true, bugs: r.results });
  }
  if (route === "repdone" && request.method === "POST") {
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("UPDATE reports SET done = ?2 WHERE id = ?1").bind(+b.id || 0, now).run();
    if (b.removeBuddy) await db.prepare("DELETE FROM buddies WHERE uid = ?1").bind(cut(b.removeBuddy, 40)).run();
    return J({ ok: true });
  }
  if (route === "deldone" && request.method === "POST") {
    if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("UPDATE dels SET done = ?2 WHERE em = ?1").bind(cut(b.em, 120).toLowerCase(), now).run();
    return J({ ok: true });
  }
  // admin overview: counts for this month
  if (route === "admin") {
    if (!(await plIsAdmin(url.searchParams.get("t") || request.headers.get("x-pl-t")))) return J({ ok: false, err: "auth" }, 403);
    const ym = today.slice(0, 7);
    const [c, w, bd, top] = await db.batch([
      db.prepare("SELECT COUNT(*) AS joined, SUM(CASE WHEN last = ?2 THEN 1 ELSE 0 END) AS today FROM challenge WHERE ym = ?1").bind(ym, today),
      db.prepare("SELECT SUM(CASE WHEN ok = 0 THEN 1 ELSE 0 END) AS pending, SUM(CASE WHEN ok = 1 THEN 1 ELSE 0 END) AS live FROM wins"),
      db.prepare("SELECT COUNT(*) AS n, SUM(CASE WHEN wants IS NOT NULL THEN 1 ELSE 0 END) AS asks FROM buddies"),
      db.prepare("SELECT name, days FROM challenge WHERE ym = ?1 ORDER BY days DESC LIMIT 10").bind(ym)
    ]);
    return J({ ok: true, ch: c.results[0], wins: w.results[0], buddies: bd.results[0], top: top.results });
  }
  return J({ ok: false, err: "route" }, 404);
}

// ---------- Planner accounts on Cloudflare (Sam, 10 Dec 2026) ----------
// Logins, loads and saves are served from D1 so hundreds of members can use the Planner at once
// (Google Apps Script runs one request at a time behind a lock, 30 at most). The Google Sheet stays the
// master list: sign-up, email codes, Sam's admin tools and the reminder digests keep running there, and
// every member's data is copied back to the sheet within about 10 minutes (sheetSync + the cron below).
// Members move over by themselves: the first login or load on the new app copies their row from the sheet.
const AC_META_MS = 10 * 60 * 1000, AC_SYNC_MS = 10 * 60 * 1000, AC_MAXD = 45000 * 8, AC_ITER = 20000;
let acReady = false;
async function acInit(db) {
  if (acReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS acct (t TEXT PRIMARY KEY, em TEXT, name TEXT, ph TEXT, hash TEXT, salt TEXT, admin INTEGER DEFAULT 0, note TEXT, ck TEXT, st TEXT, d TEXT, at INTEGER DEFAULT 0, meta_at INTEGER DEFAULT 0, sync_at INTEGER DEFAULT 0, dirty INTEGER DEFAULT 0, lvl TEXT, stage TEXT, goal TEXT, sum TEXT, upd INTEGER DEFAULT 0)"),
    db.prepare("CREATE INDEX IF NOT EXISTS acct_em ON acct (em)"),
    db.prepare("CREATE INDEX IF NOT EXISTS acct_dirty ON acct (dirty, upd)"),
    db.prepare("CREATE TABLE IF NOT EXISTS acct_fail (em TEXT PRIMARY KEY, n INTEGER, until INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS acct_pend (em TEXT PRIMARY KEY, hash TEXT, salt TEXT, at INTEGER)")
  ]);
  try { await db.prepare("ALTER TABLE acct ADD COLUMN iss INTEGER DEFAULT 0").run(); } catch (e) {}   // when this login token was issued (audit H1)
  acReady = true;
}
// 🔐 logins expire (audit H1, Sam 19 Dec 2026): members every 90 days, admins every 30. A token we see for the first time starts its clock now.
const AC_LIFE = 90 * 864e5, AC_LIFE_ADM = 30 * 864e5;
async function acAlive(db, t) {   // null = not on this server, false = expired, else the row
  const r = await db.prepare("SELECT t, admin, iss FROM acct WHERE t = ?1").bind(t).first(); if (!r) return null;
  if (!(+r.iss > 0)) { await db.prepare("UPDATE acct SET iss = ?2 WHERE t = ?1").bind(t, Date.now()).run(); return r; }
  return Date.now() - r.iss > (r.admin ? AC_LIFE_ADM : AC_LIFE) ? false : r;
}
// a new token for the same member: everything saved under the old one moves with it
async function acMove(db, o, n) {
  if (!o || !n || o === n) return;
  const has = await db.prepare("SELECT t FROM acct WHERE t = ?1").bind(n).first();
  const q = [has ? db.prepare("DELETE FROM acct WHERE t = ?1").bind(o) : db.prepare("UPDATE acct SET t = ?2, iss = ?3 WHERE t = ?1").bind(o, n, Date.now())];
  for (const tb of ["co_mem", "hh_snap", "pushq", "pushsub", "team_mem", "acct_arc", "acct_bulk"]) q.push(db.prepare("UPDATE " + tb + " SET t = ?2 WHERE t = ?1").bind(o, n));
  for (const s0 of q) { try { await s0.run(); } catch (e) {} }
  const oo = await sha("o:" + o), on = await sha("o:" + n);
  for (const tb of ["buddies", "challenge"]) { try { await db.prepare("UPDATE " + tb + " SET own = ?2 WHERE own = ?1").bind(oo, on).run(); } catch (e) {} }
  try { await db.prepare("DELETE FROM toks WHERE t = ?1").bind(await sha("t:" + o)).run(); } catch (e) {}
  plOk.delete(o); plAdm.delete(o);
}
const acHex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
async function acHash(pw, salt) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(pw)), "PBKDF2", false, ["deriveBits"]);
  return acHex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: AC_ITER }, k, 256));
}
const acSame = (a, b) => { a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const acMail = e => { e = String(e || "").trim().toLowerCase(); return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length <= 120 ? e : ""; };
const acTok = t => { t = String(t || ""); return /^[a-z0-9]{20,80}$/i.test(t) ? t : ""; };
const acAt = d => { try { return +JSON.parse(d)._at || 0 } catch (e) { return 0 } };
// 🔐 members' financial data is encrypted at rest in D1 with the PL_ENC_KEY secret (Sam, 19 Dec 2026). Until that secret
// exists everything keeps working unencrypted; old rows are encrypted on their next save. AES-GCM, a fresh IV each time.
let AC_ENV = null, acKeyP = null, acKeySrc = "", AC_ENCDONE = 0;
const AC_LITE_CUT = Date.UTC(2026, 11, 19, 8, 0);   // sheet copies made before this still hold full data
function acKey() { const s = AC_ENV && AC_ENV.PL_ENC_KEY; if (!s) return null; if (acKeySrc !== s) { acKeySrc = s; acKeyP = crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s))).then(h => crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"])); } return acKeyP; }
async function acEnc(d) { if (!d) return d; const k = await acKey(); if (!k) return d; const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(d))); return "enc1:" + b64u(cat(iv, ct)); }
async function acDec(d) { if (!d || !String(d).startsWith("enc1:")) return d; const k = await acKey(); if (!k) throw new Error("enc-key"); const b = unb64u(String(d).slice(5)); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, k, b.slice(12))); }
// the Google Sheet keeps logins and progress only: its daily email and calendar feed get just what they use (no money figures)
function acLite(d) { let o = {}; try { o = JSON.parse(d || "{}") || {}; } catch (e) { return "{}"; }
  const L = { _at: o._at || 0, lite: 1 }; if (o.deleted) L.deleted = o.deleted;
  ["cal", "notif", "routine"].forEach(k => { if (o[k] !== undefined) L[k] = o[k]; });
  if (o.goal) L.goal = { text: String(o.goal.text || "").slice(0, 300), year: o.goal.year || "", by: o.goal.by || "" };
  return JSON.stringify(L); }
async function acSheet(params) {   // one call to the Google Sheet backend (Apps Script)
  const r = await fetch(globalThis.__plapi || PL_API, { method: "POST", body: new URLSearchParams(params), redirect: "follow" });
  const txt = await r.text(); try { return JSON.parse(txt); } catch (e) { return { ok: false, err: "sheet" }; }
}
function acSession(r) {
  let d = {}; try { d = r.d ? JSON.parse(r.d) : {}; } catch (e) {}
  let st = {}; try { st = r.st ? JSON.parse(r.st) : {}; } catch (e) {}
  return { t: r.t, name: r.name || "", em: r.em || "", ph: r.ph || "", admin: !!r.admin, note: r.note || "", ck: r.ck || "", d, st };
}
// copy a session that came from the sheet into D1 (new member on this server, or a fresher copy)
async function acStore(db, s, extra) {
  if (!s || !acTok(s.t)) return;
  const d = s.d && Object.keys(s.d).length ? JSON.stringify(s.d) : "", now = Date.now(), x = extra || {};
  const cur = await db.prepare("SELECT at, d FROM acct WHERE t = ?1").bind(s.t).first();
  const keepD = cur && cur.d && (!d || (s.d && s.d.lite) || (+cur.at || 0) >= acAt(d));   // never replace newer data with an older or a login-only sheet copy   // never replace newer data with an older sheet copy
  const dStore = keepD ? "" : await acEnc(d);
  await db.prepare("INSERT INTO acct (t, em, name, ph, admin, note, ck, st, d, at, meta_at, sync_at, dirty, upd) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11, 0, ?11) " +
    "ON CONFLICT(t) DO UPDATE SET em = excluded.em, name = excluded.name, ph = excluded.ph, admin = excluded.admin, note = excluded.note, ck = excluded.ck, st = excluded.st, meta_at = excluded.meta_at" +
    (keepD ? "" : ", d = excluded.d, at = excluded.at"))
    .bind(s.t, acMail(s.em) || String(s.em || "").toLowerCase(), cut(s.name, 80), cut(s.ph, 40), s.admin ? 1 : 0, String(s.note || "").slice(0, 300), cut(s.ck, 40), JSON.stringify(s.st || {}), dStore, acAt(d), now).run();
  if (x.pw) { const salt = acHex(crypto.getRandomValues(new Uint8Array(16))); await db.prepare("UPDATE acct SET hash = ?2, salt = ?3 WHERE t = ?1").bind(s.t, await acHash(x.pw, salt), salt).run(); }
  plAdm.set(s.t, { ok: !!s.admin, exp: now + AC_META_MS });
}
// name, admin, Sam's note, Studio access… still change in the sheet: refresh them now and then, in the background
async function acMeta(db, t) {
  try { const j = await acSheet({ a: "pl_load", t }); if (j && j.ok && j.s) await acStore(db, j.s); } catch (e) {}   // an "auth" answer no longer deletes the member's data here (tokens now change, audit H1)
}
async function acPush(db, r) {   // copy one member's latest data back to the sheet
  let plain = "{}"; try { plain = (await acDec(r.d)) || "{}"; } catch (e) { return false; }
  const j = await acSheet({ a: "pl_save", t: r.t, d: acLite(plain), level: r.lvl || "", stage: r.stage || "", goal: r.goal || "", sum: r.sum || "" });
  if (j && j.ok) await db.prepare("UPDATE acct SET dirty = 0, sync_at = ?2 WHERE t = ?1 AND upd <= ?3").bind(r.t, Date.now(), r.upd).run();
  return j && j.ok;
}

// 🧑‍💼 Professions people typed because they weren't in the goal interview (Sam, 22 Dec 2026).
// Only the job title is kept (no name, email, phone or account), cleaned, with a count and dates.
// GET /api/pl/profasks?since=YYYY-MM-DD lists them for the daily "new professions" check.
function profClean(t) {
  t = String(t || "").replace(/\S+@\S+/g, " ").replace(/[+\d][\d\s-]{6,}/g, " ").replace(/https?:\/\/\S+/g, " ").replace(/[^A-Za-z\u00C0-\u024F\u0600-\u06FF &/'().,-]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  return t.length >= 3 && t.length <= 40 ? t : "";
}
async function profAsk(request, env, url) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await db.prepare("CREATE TABLE IF NOT EXISTS prof_ask (job TEXT PRIMARY KEY, n INTEGER DEFAULT 1, first TEXT, last TEXT)").run();
  if (request.method === "POST") {
    let b = {}; try { b = await request.json(); } catch (e) {}
    const job = profClean(b.job); if (!job) return J({ ok: false, err: "bad" });
    const day = new Date().toISOString().slice(0, 10), ip = request.headers.get("cf-connecting-ip") || "";
    // a little flood guard: one count per job per IP per day, without keeping the IP
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + job + "|" + day)))].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
    await db.prepare("CREATE TABLE IF NOT EXISTS prof_seen (h TEXT PRIMARY KEY, day TEXT)").run();
    const seen = await db.prepare("INSERT INTO prof_seen (h, day) VALUES (?1, ?2) ON CONFLICT(h) DO NOTHING").bind(h, day).run();
    if (seen.meta && seen.meta.changes === 0) return J({ ok: true });
    await db.prepare("INSERT INTO prof_ask (job, n, first, last) VALUES (?1, 1, ?2, ?2) ON CONFLICT(job) DO UPDATE SET n = n + 1, last = ?2").bind(job, day).run();
    await db.prepare("DELETE FROM prof_seen WHERE day < ?1").bind(new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10)).run();
    return J({ ok: true });
  }
  const since = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get("since") || "") ? url.searchParams.get("since") : "2000-01-01";
  const r = await db.prepare("SELECT job, n, first, last FROM prof_ask WHERE last >= ?1 ORDER BY n DESC, last DESC LIMIT 200").bind(since).all();
  return J({ ok: true, since, list: r.results || [] });
}
async function acSync(env) {   // cron: anything not yet copied to the sheet
  if (!env.DB) return; AC_ENV = env; const db = env.DB; await acInit(db);
  // also replace every older full copy in the sheet with the login-only copy, 25 members a run (Sam, 19 Dec 2026)
  const L = await db.prepare("SELECT t, d, lvl, stage, goal, sum, upd FROM acct WHERE (dirty = 1 AND upd < ?1) OR (d IS NOT NULL AND d != '' AND sync_at < ?2) ORDER BY upd LIMIT 25").bind(Date.now() - 60000, AC_LITE_CUT).all();
  for (const r of (L.results || [])) { try { await acPush(db, r); } catch (e) {} }
  // encrypt records saved before the key existed, 25 a run; skips any row changed meanwhile (Sam, 19 Dec 2026)
  if (env.PL_ENC_KEY && !(AC_ENCDONE && Date.now() - AC_ENCDONE < 864e5)) {   // once everything is encrypted, check again only once a day (audit M7)
    const P = await db.prepare("SELECT t, d FROM acct WHERE d IS NOT NULL AND d != '' AND d NOT LIKE 'enc1:%' LIMIT 25").all(); if (!(P.results || []).length) AC_ENCDONE = Date.now();
    for (const r of (P.results || [])) { try { await db.prepare("UPDATE acct SET d = ?1 WHERE t = ?2 AND d = ?3").bind(await acEnc(r.d), r.t, r.d).run(); } catch (e) {} }
  }
}
async function acApi(request, env, ctx) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  AC_ENV = env; const db = env.DB; await acInit(db); globalThis.__acdb = globalThis.__acdb || db; if (env.PL_API_TEST) globalThis.__plapi = env.PL_API_TEST;   // local load tests only
  let p = {}; try { const ct = request.headers.get("content-type") || ""; p = ct.includes("json") ? await request.json() : Object.fromEntries(new URLSearchParams(await request.text())); } catch (e) { return J({ ok: false, err: "bad" }, 400); }
  const a = String(p.a || ""), now = Date.now(), bg = f => { try { ctx && ctx.waitUntil ? ctx.waitUntil(f) : f.catch(() => {}); } catch (e) {} };
  // is encryption switched on? only yes/no and counts, never the key or anyone's data (Sam, 19 Dec 2026)
  if (a === "pl_encst") {
    const on = !!env.PL_ENC_KEY; let rt = false;
    if (on) { try { rt = (await acDec(await acEnc("check"))) === "check"; } catch (e) {} }
    const c = await db.prepare("SELECT SUM(CASE WHEN d LIKE 'enc1:%' THEN 1 ELSE 0 END) AS enc, SUM(CASE WHEN d IS NOT NULL AND d != '' AND d NOT LIKE 'enc1:%' THEN 1 ELSE 0 END) AS plain FROM acct").first();
    return J({ ok: true, on, works: rt, encrypted: +(c && c.enc) || 0, notYet: +(c && c.plain) || 0 });
  }
  // tiny check every 30 s: has my data changed on the server?
  if (a === "pl_ver") {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); if ((await acAlive(db, t)) === false) return J({ ok: false, err: "expired" });
    const r = await db.prepare("SELECT at FROM acct WHERE t = ?1").bind(t).first();
    return J(r ? { ok: true, at: +r.at || 0 } : { ok: false, err: "nf" });
  }
  if (a === "pl_load") {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); if ((await acAlive(db, t)) === false) return J({ ok: false, err: "expired" });
    const r = await db.prepare("SELECT * FROM acct WHERE t = ?1").bind(t).first();
    if (r && r.d) { try { r.d = await acDec(r.d); } catch (e) { return J({ ok: false, err: "enc" }, 503); } if (now - (+r.meta_at || 0) > AC_META_MS) bg(acMeta(db, t)); return J({ ok: true, s: acSession(r) }); }
    const j = await acSheet({ a: "pl_load", t }); if (j && j.ok && j.s) await acStore(db, j.s);
    return J(j);
  }
  if (a === "pl_save") {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); if ((await acAlive(db, t)) === false) return J({ ok: false, err: "expired" });
    const d = String(p.d || ""); if (d.length > AC_MAXD) return J({ ok: false, err: "big" });
    try { JSON.parse(d || "{}"); } catch (e) { return J({ ok: false, err: "json" }); }
    let r = await db.prepare("SELECT t, sync_at, at FROM acct WHERE t = ?1").bind(t).first();
    if (!r) { const j = await acSheet({ a: "pl_load", t }); if (!(j && j.ok && j.s)) return J({ ok: false, err: "auth" }); await acStore(db, j.s); r = await db.prepare("SELECT t, sync_at, at FROM acct WHERE t = ?1").bind(t).first() || { t, sync_at: 0, at: 0 }; }
    // the server's clock stamps every save (audit M6): a phone with a wrong date can't make old data look newer. Always later than the last save.
    const sat = Math.max(now, (+r.at || 0) + 1); let dd = d; try { const o = JSON.parse(d || "{}"); if (o && typeof o === "object" && !Array.isArray(o)) { o._at = sat; dd = JSON.stringify(o); } } catch (e) {}
    await db.prepare("UPDATE acct SET d = ?2, at = ?3, lvl = ?4, stage = ?5, goal = ?6, sum = ?7, dirty = 1, upd = ?8 WHERE t = ?1")
      .bind(t, await acEnc(dd), sat, cut(p.level, 80), cut(p.stage, 80), cut(p.goal, 300), cut(p.sum, 300), now).run();
    if (now - (+r.sync_at || 0) > AC_SYNC_MS || /"deleted"\s*:\s*true/.test(d)) bg(acPush(db, { t, d: dd, lvl: cut(p.level, 80), stage: cut(p.stage, 80), goal: cut(p.goal, 300), sum: cut(p.sum, 300), upd: now }));
    return J({ ok: true, sat, at: new Date(now + 4 * 3600e3).toISOString().slice(0, 16).replace("T", " ") });
  }
  // 🔖 share a unit with the buyer (Sam, 21 Dec 2026): the agent saves the unit details of a deal (project, unit, type, size, price,
  // payment plan) under the lead reference + a random PIN; the buyer, logged in to their own Planner, enters the code once to fill
  // their Add-property form. Only unit details are stored (no client name, phone, commission), encrypted; one use; 30 days.
  if (a === "pl_unit_put" || a === "pl_unit_get" || a === "pl_unit_used" || a === "pl_unit_del" || a === "pl_unit_st" || a === "pl_unit_oq" || a === "pl_oq_mine" || a === "pl_unit_mine") {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); const al = await acAlive(db, t); if (al === false) return J({ ok: false, err: "expired" }); if (!al) return J({ ok: false, err: "auth" });
    await db.prepare("CREATE TABLE IF NOT EXISTS unit_share (code TEXT PRIMARY KEY, own TEXT, d TEXT, exp INTEGER, used INTEGER, tries INTEGER)").run();
    try { await db.prepare("ALTER TABLE unit_share ADD COLUMN uat INTEGER").run() } catch (e) {}
    try { await db.prepare("ALTER TABLE unit_share ADD COLUMN uem TEXT").run() } catch (e) {}
    await db.prepare("CREATE TABLE IF NOT EXISTS unit_oq (code TEXT PRIMARY KEY, uem TEXT, oq TEXT, at INTEGER, proj TEXT, unit TEXT)").run();
    const oqSend = async (code, uem, oq, proj, unit) => {   // 📑 store + notify the buyer (also used when a saved Oqood waits for the client to open the link, Sam 29 Dec 2026)
      const lab = proj + (unit ? " · " + unit : ""), day = new Date(now).toISOString().slice(0, 10), r = { uem };
      await db.prepare("INSERT INTO unit_oq (code, uem, oq, at, proj, unit) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(code) DO UPDATE SET uem = excluded.uem, oq = excluded.oq, at = excluded.at").bind(code, uem, oq, now, proj, unit).run();
      try { await pushInit(db); await db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'port', 0)").bind("oq:" + r.uem, r.uem, "oq" + code + "-" + now, now + 30000, "🎉 Your Oqood is registered", "Congratulations! " + lab + " is registered with Dubai Land Department (Oqood no. " + oq + "). Get your Oqood in the Dubai REST app; we've emailed you how.").run() } catch (e) {}
      try { await db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO UPDATE SET title = excluded.title, note = excluded.note, sent = NULL").bind(r.uem, "build:oq" + code, day, "🎉 Congratulations! Your Oqood for " + lab.replace(/[<>]/g, "") + " is registered", "<p>🎉 <b>Congratulations!</b> Your property <b>" + lab.replace(/[<>&]/g, "") + "</b> is now registered with Dubai Land Department (Oqood, the off-plan registration in your name).</p>" + "<p>Oqood / DLD registration no.: <b>" + oq + "</b></p>" + "<p><b>Get your Oqood directly from the Dubai REST app</b> (the official Dubai Land Department app):<br>1. Download Dubai REST: <a href=\"https://apps.apple.com/ae/app/dubai-rest/id1437805105\">iPhone (App Store)</a> · <a href=\"https://play.google.com/store/apps/details?id=ae.gov.dubailand.selfregistration\">Android (Google Play)</a><br>2. Log in with UAE PASS (outside the UAE: use the title deed / Oqood login option).<br>3. Open your properties: your unit and its Oqood (Initial Contract of Sale) are there to view and download.</p>" + "<p>If you can't find it in the app, speak to the developer and they will send you a copy, or simply message me and I'll arrange it for you.</p>" + "<p>If you have already received your Oqood, you can ignore this email. Keep a copy in your Wealth Path Planner (📁 Papers) so everything stays in one place.</p>").run() } catch (e) {}
    };
    if (a === "pl_oq_mine") {   // 📑 the buyer's app: Oqood registrations Sam sent for my units (by my account, or by the codes my properties came from: Sam, 29 Dec 2026)
      const m = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(t).first(), em = m ? acMail(m.em) : "";
      const C = String(p.codes || "").toUpperCase().split(",").map(x => x.replace(/[^A-Z0-9-]/g, "").slice(0, 24)).filter(x => /^[A-Z0-9]{1,12}-[A-Z0-9]{4}$/.test(x)).slice(0, 30), out = {};
      for (const c of C) { const q = await db.prepare("SELECT o.code, o.oq, o.at, o.proj, o.unit, o.uem, s.used, s.uem AS su FROM unit_oq o JOIN unit_share s ON s.code = o.code WHERE o.code = ?1").bind(c).first(); if (!q || !q.oq || !+q.used) continue;
        if (q.su && em && q.su !== em) continue;   // someone else's unit
        if (em && !q.uem) { try { await db.prepare("UPDATE unit_share SET uem = ?2 WHERE code = ?1 AND (uem IS NULL OR uem = '')").bind(c, em).run(); await oqSend(c, em, q.oq, q.proj || "your property", q.unit || "") } catch (e) {} }   // was waiting: notify + email now
        out[c] = { code: c, oq: q.oq, at: q.at, proj: q.proj, unit: q.unit } }
      const U = String(p.units || "").split("\n").map(x => x.split("|").map(y => y.trim().toLowerCase().slice(0, 80))).filter(x => x[0] && x[1]).slice(0, 20);   // properties added from an agent before the code was kept (before 28 Dec 2026): match the waiting Oqood by project + unit
      for (const u of U) { const W = "FROM unit_oq o JOIN unit_share s ON s.code = o.code WHERE (o.uem IS NULL OR o.uem = '') AND +s.used = 1 AND (s.uem IS NULL OR s.uem = '') AND lower(trim(o.proj)) = ?1";
        let q = await db.prepare("SELECT o.code, o.oq, o.at, o.proj, o.unit " + W + " AND lower(trim(o.unit)) = ?2").bind(u[0], u[1]).first();
        if (!q || !q.oq) continue;
        if (em) { try { await db.prepare("UPDATE unit_share SET uem = ?2 WHERE code = ?1 AND (uem IS NULL OR uem = '')").bind(q.code, em).run(); await oqSend(q.code, em, q.oq, q.proj || "your property", q.unit || "") } catch (e) {} }
        out[q.code] = { code: q.code, oq: q.oq, at: q.at, proj: q.proj, unit: q.unit, pu: u[0] + "|" + u[1] } }
      if (em) { const r = await db.prepare("SELECT code, oq, at, proj, unit FROM unit_oq WHERE uem = ?1 ORDER BY at DESC LIMIT 30").bind(em).all(); for (const x of (r.results || [])) out[x.code] = x }
      return J({ ok: true, L: Object.values(out) });
    }
    const code = String(p.code || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
    if (a === "pl_unit_oq") {   // 📑 Sam types the Oqood number on a completed deal → the client gets a notification, an email and their property turns "Oqood registered" (Sam, 28 Dec 2026)
      const r = await db.prepare("SELECT d, used, uem FROM unit_share WHERE code = ?1 AND own = ?2").bind(code, t).first(); if (!r) return J({ ok: false, err: "nf" });
      const oq = String(p.oq || "").replace(/[^A-Za-z0-9\/ -]/g, "").trim().slice(0, 40); if (!oq) return J({ ok: false, err: "oq" });
      let d = {}; try { d = JSON.parse(await acDec(r.d)) } catch (e) {}
      const proj = String(d.proj || "your property").slice(0, 80), unit = String(d.unit || "").slice(0, 20);
      if (!+r.used) { await db.prepare("INSERT INTO unit_oq (code, uem, oq, at, proj, unit) VALUES (?1, '', ?2, ?3, ?4, ?5) ON CONFLICT(code) DO UPDATE SET oq = excluded.oq, at = excluded.at").bind(code, oq, now, proj, unit).run(); return J({ ok: true, pend: 1 }) }   // waits for the client to open the link
      if (!r.uem) { await db.prepare("INSERT INTO unit_oq (code, uem, oq, at, proj, unit) VALUES (?1, '', ?2, ?3, ?4, ?5) ON CONFLICT(code) DO UPDATE SET uem = '', oq = excluded.oq, at = excluded.at").bind(code, oq, now, proj, unit).run(); return J({ ok: true, pend: 2 }) }   // added before 28 Dec: goes out (notification + email) the next time the client opens their Planner
      await oqSend(code, r.uem, oq, proj, unit);
      return J({ ok: true, at: now });
    }
    if (a === "pl_unit_mine") {   // 🔄 the agent's own sent unit codes, to bring back a past deal that went missing from the app (Sam, 29 Dec 2026)
      const R = await db.prepare("SELECT code, d, used, uat, exp FROM unit_share WHERE own = ?1 ORDER BY exp DESC LIMIT 100").bind(t).all(), L = [];
      for (const x of (R.results || [])) { let d = null; try { d = JSON.parse(await acDec(x.d)) } catch (e) {} if (!d) continue; let oq = null; try { oq = await db.prepare("SELECT oq, at, uem FROM unit_oq WHERE code = ?1").bind(x.code).first() } catch (e) {}
        L.push({ code: x.code, used: +x.used ? 1 : 0, uat: x.uat || 0, exp: x.exp || 0, d, oq: oq ? oq.oq : "", oqat: oq && oq.uem ? oq.at : 0 }) }
      return J({ ok: true, L });
    }
    if (a === "pl_unit_st") {   // 🔔 the agent's past deals: which of MY codes has the client used (Sam, 28 Dec 2026)
      const C = String(p.codes || "").toUpperCase().split(",").map(x => x.replace(/[^A-Z0-9-]/g, "").slice(0, 24)).filter(Boolean).slice(0, 100), st = {};
      for (const c of C) { const r = await db.prepare("SELECT used, uat FROM unit_share WHERE code = ?1 AND own = ?2").bind(c, t).first(); if (r) st[c] = { used: +r.used ? 1 : 0, uat: r.uat || 0 } }
      return J({ ok: true, st });
    }
    if (a === "pl_unit_put") {
      if (!env.PL_ENC_KEY) return J({ ok: false, err: "enc" });
      const d = String(p.d || ""); if (d.length < 10 || d.length > 8000) return J({ ok: false, err: "size" }); try { JSON.parse(d); } catch (e) { return J({ ok: false, err: "json" }); }
      const ref = String(p.ref || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || "U";
      const AB = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", rnd = new Uint8Array(4); crypto.getRandomValues(rnd); const pin = Array.from(rnd, b => AB[b % AB.length]).join("");
      const c2 = ref + "-" + pin, old = String(p.old || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
      if (old) await db.prepare("DELETE FROM unit_share WHERE code = ?1 AND own = ?2").bind(old, t).run();
      await db.prepare("DELETE FROM unit_share WHERE exp < ?1").bind(now).run();
      await db.prepare("INSERT OR REPLACE INTO unit_share (code, own, d, exp, used, tries) VALUES (?1, ?2, ?3, ?4, 0, 0)").bind(c2, t, await acEnc(d), now + 30 * 864e5).run();
      return J({ ok: true, code: c2, exp: now + 30 * 864e5 });
    }
    if (!/^[A-Z0-9]{1,12}-[A-Z0-9]{4}$/.test(code)) return J({ ok: false, err: "code" });
    if (a === "pl_unit_del") { await db.prepare("DELETE FROM unit_share WHERE code = ?1 AND own = ?2").bind(code, t).run(); return J({ ok: true }); }
    await db.prepare("CREATE TABLE IF NOT EXISTS unit_fail (t TEXT, at INTEGER)").run();   // guessing guard: 8 wrong codes an hour per account
    const fl = await db.prepare("SELECT COUNT(*) AS n FROM unit_fail WHERE t = ?1 AND at > ?2").bind(t, now - 36e5).first(); if (fl && +fl.n >= 8) return J({ ok: false, err: "slow" });
    const r = await db.prepare("SELECT code, own, d, exp, used FROM unit_share WHERE code = ?1").bind(code).first();
    if (!r || r.exp < now) { await db.prepare("INSERT INTO unit_fail (t, at) VALUES (?1, ?2)").bind(t, now).run(); await db.prepare("DELETE FROM unit_fail WHERE at < ?1").bind(now - 864e5).run(); return J({ ok: false, err: "nf" }); }
    if (+r.used) return J({ ok: false, err: "used" });
    if (a === "pl_unit_used") { let ue = ""; try { const um = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(t).first(); ue = um ? acMail(um.em) : "" } catch (e) {}
      await db.prepare("UPDATE unit_share SET used = 1, uat = ?2, uem = ?3 WHERE code = ?1").bind(code, now, ue).run();   // who added it, so Sam can send them the Oqood later
      try { const po = ue && await db.prepare("SELECT oq, proj, unit FROM unit_oq WHERE code = ?1 AND (uem IS NULL OR uem = '')").bind(code).first(); if (po && po.oq) await oqSend(code, ue, po.oq, po.proj || "your property", po.unit || "") } catch (e) {}   // 📑 a saved Oqood goes out now
      try { const ow = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(r.own).first(); if (ow && ow.em) { await pushInit(db); await db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'plan', 0)").bind("ua:" + ow.em, ow.em, "ua" + code, now + 30000, "🏠 Your client added their property", "Code " + code + " was used. It's locked in your Past deals now.").run() } } catch (e) {}   // tell the agent
      try { const m = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(t).first(), em = m ? acMail(m.em) : ""; if (em) { await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO NOTHING").bind("pp:" + em, new Date(now).toISOString()).run(); await lifeGrant(db, em) } } catch (e) {}
      return J({ ok: true, pp: true }); }
    let d = null; try { d = JSON.parse(await acDec(r.d)); } catch (e) { return J({ ok: false, err: "nf" }); }
    return J({ ok: true, d, exp: r.exp });
  }
  // 🔔 property approvals (Sam, 21 Dec 2026): a buyer's own property bought after they became Sam's buyer (or whose proof date
  // could not be read) waits for Sam / a company admin. Stored: the property they typed + the date, amount and developer read
  // from their Oqood or booking form (the document itself stays on their phone). Encrypted.
  if (/^pl_prop_(req|mine|done|list|act)$/.test(a)) {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); const al = await acAlive(db, t); if (al === false) return J({ ok: false, err: "expired" }); if (!al) return J({ ok: false, err: "auth" });
    await db.prepare("CREATE TABLE IF NOT EXISTS prop_req (id TEXT PRIMARY KEY, t TEXT, d TEXT, at INTEGER, st TEXT, by TEXT, nt TEXT)").run();
    const enc = async v => env.PL_ENC_KEY ? await acEnc(v) : v, dec = async v => { try { return JSON.parse(await acDec(v)); } catch (e) { try { return JSON.parse(v); } catch (e2) { return null; } } };
    if (a === "pl_prop_req") { const d = String(p.d || ""); if (d.length < 10 || d.length > 6000) return J({ ok: false, err: "size" }); try { JSON.parse(d); } catch (e) { return J({ ok: false, err: "json" }); }
      const n = await db.prepare("SELECT COUNT(*) AS n FROM prop_req WHERE t = ?1 AND st = 'wait'").bind(t).first(); if (n && +n.n >= 10) return J({ ok: false, err: "many" });
      const id = "pr" + now.toString(36) + Math.random().toString(36).slice(2, 6); let nm = ""; try { const m = await db.prepare("SELECT name, em FROM acct WHERE t = ?1").bind(t).first(); nm = m ? (m.name || m.em || "") : ""; } catch (e) {}
      const o = JSON.parse(d); o.who = String(nm).slice(0, 80);
      await db.prepare("INSERT INTO prop_req (id, t, d, at, st) VALUES (?1, ?2, ?3, ?4, 'wait')").bind(id, t, await enc(JSON.stringify(o)), now).run(); return J({ ok: true, id }); }
    if (a === "pl_prop_mine") { const r = await db.prepare("SELECT id, d, at, st, nt FROM prop_req WHERE t = ?1 AND st != 'done' ORDER BY at").bind(t).all(); const L = [];
      for (const x of (r.results || [])) L.push({ id: x.id, at: x.at, st: x.st, nt: x.nt || "", d: x.st === "ok" ? await dec(x.d) : null }); return J({ ok: true, L }); }
    if (a === "pl_prop_done") { await db.prepare("UPDATE prop_req SET st = 'done' WHERE id = ?1 AND t = ?2 AND st IN ('ok','no')").bind(String(p.id || ""), t).run(); return J({ ok: true }); }
    if (!(await plIsAdmin(t))) return J({ ok: false, err: "auth" });
    if (a === "pl_prop_list") { const r = await db.prepare("SELECT id, d, at, st FROM prop_req WHERE st = 'wait' ORDER BY at LIMIT 50").all(); const L = [];
      for (const x of (r.results || [])) L.push({ id: x.id, at: x.at, d: await dec(x.d) }); return J({ ok: true, L }); }
    if (a === "pl_prop_act") { const id = String(p.id || ""), ok = p.ok === "1", row = await db.prepare("SELECT d FROM prop_req WHERE id = ?1 AND st = 'wait'").bind(id).first(); if (!row) return J({ ok: false, err: "nf" });
      let d = await dec(row.d) || {}; if (ok && p.d) { try { const e = JSON.parse(String(p.d)); ["unit", "price", "bk", "ho", "type", "sz", "rows"].forEach(f => { if (e[f] != null) d[f] = e[f]; }); } catch (e) {} }
      await db.prepare("UPDATE prop_req SET st = ?2, d = ?3, by = ?4, nt = ?5 WHERE id = ?1").bind(id, ok ? "ok" : "no", await enc(JSON.stringify(d)), t, String(p.nt || "").slice(0, 200)).run(); return J({ ok: true }); }
  }
  // 📣 bulk SMS / WhatsApp (Sam, 21 Dec 2026): an agent connects their own provider (Unifonic, Twilio, Wati or their own API).
  // The keys are stored encrypted here and never sent back to the phone; sends go provider-direct from this server, with UAE rules:
  // the agent confirms consent, promotional sends only 07:00–21:00 Dubai time, promotional SMS carry an opt-out line, at most 300 numbers a send.
  if (a === "pl_bulk_cfg" || a === "pl_bulk_get" || a === "pl_bulk_del" || a === "pl_bulk_send") {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); const al = await acAlive(db, t); if (al === false) return J({ ok: false, err: "expired" }); if (!al) return J({ ok: false, err: "auth" });
    await db.prepare("CREATE TABLE IF NOT EXISTS acct_bulk (t TEXT PRIMARY KEY, c TEXT, at INTEGER)").run();
    const mask = v => { v = String(v || ""); return v.length <= 6 ? "•••" : v.slice(0, 3) + "•••" + v.slice(-3); };
    const pub = c => ({ prov: c.prov, sender: c.sender || "", wanum: c.wanum || "", tpl: c.tpl || "", sid: c.sid ? mask(c.sid) : "", key: c.key ? mask(c.key) : "", url: c.prov === "custom" ? String(c.url || "").replace(/^(https:\/\/[^/]+).*$/, "$1/…") : (c.prov === "wati" ? String(c.url || "").replace(/^(https:\/\/[^/]+).*$/, "$1/…") : ""), at: c.at || 0 });
    if (a === "pl_bulk_del") { await db.prepare("DELETE FROM acct_bulk WHERE t = ?1").bind(t).run(); return J({ ok: true }); }
    const row = await db.prepare("SELECT c FROM acct_bulk WHERE t = ?1").bind(t).first(); let cur = null; if (row) { try { cur = JSON.parse(await acDec(row.c)); } catch (e) { cur = null; } }
    if (a === "pl_bulk_get") return J({ ok: true, cfg: cur ? pub(cur) : null });
    if (a === "pl_bulk_cfg") {
      let c; try { c = JSON.parse(String(p.c || "{}")); } catch (e) { return J({ ok: false, err: "json" }); }
      const prov = String(c.prov || ""); if (!/^(twilio|unifonic|wati|custom)$/.test(prov)) return J({ ok: false, err: "prov" });
      const keep = f => (c[f] == null || c[f] === "" || /•/.test(String(c[f]))) && cur && cur.prov === prov ? cur[f] : String(c[f] || "").trim().slice(0, 600);
      const n = { prov, sid: keep("sid"), key: keep("key"), sender: String(c.sender || "").trim().slice(0, 30), wanum: String(c.wanum || "").replace(/[^\d+]/g, "").slice(0, 16), tpl: String(c.tpl || "").trim().slice(0, 80), url: keep("url"), hdr: String(c.hdr || "Authorization").trim().slice(0, 60), body: String(c.body || "").slice(0, 1500), at: now };
      if ((prov === "custom" || prov === "wati") && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(n.url || "")) return J({ ok: false, err: "url" });
      if ((prov === "custom" || prov === "wati") && /^https:\/\/(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(n.url)) return J({ ok: false, err: "url" });
      if (prov !== "custom" && !n.key) return J({ ok: false, err: "key" });
      if (!env.PL_ENC_KEY) return J({ ok: false, err: "enc" });   // API keys are only ever stored encrypted
      await db.prepare("INSERT INTO acct_bulk (t, c, at) VALUES (?1, ?2, ?3) ON CONFLICT(t) DO UPDATE SET c = excluded.c, at = excluded.at").bind(t, await acEnc(JSON.stringify(n)), now).run();
      return J({ ok: true, cfg: pub(n) });
    }
    // send
    if (!cur) return J({ ok: false, err: "nocfg" });
    if (p.consent !== "1") return J({ ok: false, err: "consent" });
    const promo = p.promo !== "0", hr = (new Date(now).getUTCHours() + 4) % 24; if (promo && (hr < 7 || hr >= 21)) return J({ ok: false, err: "hours" });
    let to = []; try { to = JSON.parse(String(p.to || "[]")); } catch (e) {} if (!Array.isArray(to) || !to.length) return J({ ok: false, err: "to" }); if (to.length > 300) return J({ ok: false, err: "max" });
    const ch = p.ch === "wa" ? "wa" : "sms", camp = String(p.camp || "Campaign").slice(0, 60); let text = String(p.text || "").slice(0, 1000);
    if (ch === "sms" && promo && text && !/stop|opt.?out|7726|إيقاف|إلغاء/i.test(text)) text += "\nTo opt out, reply STOP";
    const norm = v => { let d = String(v || "").replace(/[^\d+]/g, ""); if (d.startsWith("00")) d = "+" + d.slice(2); if (/^0?5\d{8}$/.test(d)) d = "+971" + d.replace(/^0/, ""); if (!d.startsWith("+")) d = "+" + d; return /^\+\d{8,15}$/.test(d) ? d : ""; };
    const fill = (tp, r) => String(tp || "").replace(/\{name\}/g, String(r.name || "").split(" ")[0] || "there");
    const one = async r => { const num = norm(r.to); if (!num) return "bad number"; const msg = fill(text, r);
      try {
        if (cur.prov === "twilio") { const f = new URLSearchParams(); if (ch === "wa") { f.set("From", "whatsapp:" + (cur.wanum || cur.sender)); f.set("To", "whatsapp:" + num); if (cur.tpl) { f.set("ContentSid", cur.tpl); f.set("ContentVariables", JSON.stringify({ 1: String(r.name || "").split(" ")[0] || "there" })); } else f.set("Body", msg); } else { if (/^MG/.test(cur.sender)) f.set("MessagingServiceSid", cur.sender); else f.set("From", cur.sender); f.set("To", num); f.set("Body", msg); }
          const res = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + encodeURIComponent(cur.sid) + "/Messages.json", { method: "POST", headers: { Authorization: "Basic " + btoa(cur.sid + ":" + cur.key), "Content-Type": "application/x-www-form-urlencoded" }, body: f });
          if (res.ok) return ""; const j = await res.json().catch(() => ({})); return String(j.message || res.status).slice(0, 120); }
        if (cur.prov === "unifonic") { const f = new URLSearchParams({ AppSid: cur.key, SenderID: cur.sender, Recipient: num.replace("+", ""), Body: msg });
          const res = await fetch("https://el.cloud.unifonic.com/rest/SMS/messages", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: f }); const j = await res.json().catch(() => ({})); if (res.ok && (j.success === true || j.success === "true")) return ""; return String(j.message || j.errorCode || res.status).slice(0, 120); }
        if (cur.prov === "wati") { const base = String(cur.url).replace(/\/+$/, ""); const res = await fetch(base + "/api/v1/sendTemplateMessage?whatsappNumber=" + num.replace("+", ""), { method: "POST", headers: { Authorization: /^bearer /i.test(cur.key) ? cur.key : "Bearer " + cur.key, "Content-Type": "application/json" }, body: JSON.stringify({ template_name: cur.tpl, broadcast_name: camp, parameters: [{ name: "name", value: String(r.name || "").split(" ")[0] || "there" }] }) });
          const j = await res.json().catch(() => ({})); if (res.ok && j.result !== false) return ""; return String(j.info || j.message || res.status).slice(0, 120); }
        if (cur.prov === "custom") { const body = String(cur.body || '{"to":"{to}","text":"{text}"}').replace(/\{to\}/g, num).replace(/\{to_plain\}/g, num.replace("+", "")).replace(/\{text\}/g, JSON.stringify(msg).slice(1, -1)).replace(/\{name\}/g, JSON.stringify(String(r.name || "")).slice(1, -1)).replace(/\{sender\}/g, cur.sender || "");
          const h = { "Content-Type": "application/json" }; if (cur.key) h[cur.hdr || "Authorization"] = cur.key; const res = await fetch(cur.url, { method: "POST", headers: h, body }); return res.ok ? "" : ("HTTP " + res.status); }
      } catch (e) { return "network"; }
      return "provider"; };
    let sent = 0, errs = []; for (let i = 0; i < to.length; i += 5) { const R2 = await Promise.all(to.slice(i, i + 5).map(one)); R2.forEach((e, j) => { if (!e) sent++; else if (errs.length < 8) errs.push((to[i + j].to || "") + ": " + e); }); }
    return J({ ok: true, sent, failed: to.length - sent, errs, ch, camp });
  }
  // 📦 yearly archive (Sam, 19 Dec 2026): old years' transactions move out of the everyday data so it never hits the size limit; encrypted like the rest
  if (a === "pl_arc_put" || a === "pl_arc_get" || a === "pl_arc_list") {
    const t = acTok(p.t); if (!t) return J({ ok: false, err: "auth" }); const al = await acAlive(db, t); if (al === false) return J({ ok: false, err: "expired" }); if (!al) return J({ ok: false, err: "auth" });
    await db.prepare("CREATE TABLE IF NOT EXISTS acct_arc (t TEXT, yr TEXT, d TEXT, at INTEGER, PRIMARY KEY (t, yr))").run();
    if (a === "pl_arc_list") { const L = await db.prepare("SELECT yr, length(d) AS n, at FROM acct_arc WHERE t = ?1 ORDER BY yr").bind(t).all(); return J({ ok: true, L: L.results || [] }); }
    const yr = String(p.yr || ""); if (!/^(19|20)\d\d$/.test(yr)) return J({ ok: false, err: "yr" });
    if (a === "pl_arc_get") { const r = await db.prepare("SELECT d, at FROM acct_arc WHERE t = ?1 AND yr = ?2").bind(t, yr).first(); if (!r) return J({ ok: true, d: null }); let d0; try { d0 = JSON.parse(await acDec(r.d)); } catch (e) { return J({ ok: false, err: "enc" }, 503); } return J({ ok: true, d: d0, at: r.at }); }
    const d = String(p.d || ""); if (d.length > 1500000) return J({ ok: false, err: "big" }); try { JSON.parse(d); } catch (e) { return J({ ok: false, err: "json" }); }
    await db.prepare("INSERT INTO acct_arc (t, yr, d, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(t, yr) DO UPDATE SET d = excluded.d, at = excluded.at").bind(t, yr, await acEnc(d), now).run();
    return J({ ok: true });
  }
  if (a === "pl_login") {
    const em = acMail(p.email), pw = String(p.password || ""); if (!em || !pw) return J({ ok: false, err: "login" });
    const f = await db.prepare("SELECT n, until FROM acct_fail WHERE em = ?1").bind(em).first();
    if (f && f.n >= 8 && f.until > now) return J({ ok: false, err: "login", wait: 1 });
    const r = await db.prepare("SELECT * FROM acct WHERE em = ?1 AND hash IS NOT NULL ORDER BY upd DESC LIMIT 1").bind(em).first();
    if (r && r.hash && acSame(await acHash(pw, r.salt), r.hash)) {
      await db.prepare("DELETE FROM acct_fail WHERE em = ?1").bind(em).run();
      const exp = +r.iss > 0 && now - r.iss > (r.admin ? AC_LIFE_ADM : AC_LIFE), rot = String(p.rot || "") === "1";
      if (exp || rot) {   // a new token from the sheet (it checks the password too); every device on the old one has to log in again
        const j0 = await acSheet({ a: "pl_login", email: em, password: pw, rot: "1" });
        if (j0 && j0.ok && j0.s && acTok(j0.s.t) && j0.s.t !== r.t) { await acMove(db, r.t, j0.s.t); const r2 = await db.prepare("SELECT * FROM acct WHERE t = ?1").bind(j0.s.t).first(); if (r2) { Object.assign(r, r2); } }
        else if (rot) return J({ ok: false, err: "rot" });   // the sheet script isn't updated yet
        else await db.prepare("UPDATE acct SET iss = ?2 WHERE t = ?1").bind(r.t, now).run();
      }
      if (now - (+r.meta_at || 0) > AC_META_MS) bg(acMeta(db, r.t));
      try { r.d = await acDec(r.d); } catch (e) { return J({ ok: false, err: "enc" }, 503); }
      return J({ ok: true, s: acSession(r) });
    }
    // not on this server yet, or the password changed: ask the sheet, then remember
    const j = await acSheet({ a: "pl_login", email: em, password: pw, rot: String(p.rot || "") });
    if (j && j.ok && j.s && acTok(j.s.t)) { const ot = await db.prepare("SELECT t FROM acct WHERE em = ?1 AND t != ?2 ORDER BY upd DESC LIMIT 1").bind(em, j.s.t).first(); if (ot) await acMove(db, ot.t, j.s.t); }
    if (j && j.ok && j.s) { await acStore(db, j.s, { pw }); await db.prepare("UPDATE acct SET iss = ?2 WHERE t = ?1 AND (iss IS NULL OR iss = 0 OR ?3 = 1)").bind(j.s.t, now, j.s.prev ? 1 : 0).run(); await db.prepare("DELETE FROM acct_fail WHERE em = ?1").bind(em).run(); }
    else if (j && j.err === "login") await db.prepare("INSERT INTO acct_fail (em, n, until) VALUES (?1, 1, ?2) ON CONFLICT(em) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = ?2").bind(em, now + 15 * 60000, now).run();
    if ((!j || j.err === "sheet") && r && r.hash) { await db.prepare("INSERT INTO acct_fail (em, n, until) VALUES (?1, 1, ?2) ON CONFLICT(em) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = ?2").bind(em, now + 15 * 60000, now).run(); return J({ ok: false, err: "login" }); }   // sheet down but we know this member: it's the password (Sam, 23 Dec 2026)
    return J(j);
  }
  // 📱 members who joined while the Google Sheet was down: listed for Sam in Admin › Members (Sam, 24 Dec 2026). Admins only.
  // 🔑 app access codes (Sam, 25 Dec 2026): the HR Desk is open to HR / recruiter members; anyone else asks Sam for a code made for their email.
  if (a === "pl_appcode_make" || a === "pl_appcode_ok") {
    await db.prepare("CREATE TABLE IF NOT EXISTS appsec (k TEXT PRIMARY KEY, v TEXT)").run();
    let sec = await db.prepare("SELECT v FROM appsec WHERE k = 'code'").first();
    if (!sec) { const v = acHex(crypto.getRandomValues(new Uint8Array(24))); await db.prepare("INSERT OR IGNORE INTO appsec (k, v) VALUES ('code', ?1)").bind(v).run(); sec = await db.prepare("SELECT v FROM appsec WHERE k = 'code'").first(); }
    const app = String(p.app || "hr").replace(/[^a-z0-9_]/g, "").slice(0, 20) || "hr";
    const mk = async em => { const h = (await sha(sec.v + "|" + app + "|" + em)).slice(0, 8).toUpperCase(); return h.slice(0, 4) + "-" + h.slice(4); };
    if (a === "pl_appcode_make") { if (!(await plIsAdmin(p.t))) return J({ ok: false, err: "auth" }); const em = acMail(p.em); if (!em) return J({ ok: false, err: "email" }); return J({ ok: true, em, app, code: await mk(em) }); }
    const r = acTok(p.t) ? await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(p.t).first() : null; if (!r || !r.em) return J({ ok: false, err: "auth" });
    const want = await mk(acMail(r.em)), got = String(p.code || "").toUpperCase().replace(/[^0-9A-F]/g, "");
    return J(got.length === 8 && got === want.replace("-", "") ? { ok: true, app } : { ok: false, err: "code" });
  }
  if (a === "pl_admin_local") {
    if (!(await plIsAdmin(p.t))) return J({ ok: false, err: "auth" });
    let rows = []; try { rows = (await db.prepare("SELECT q.em, q.name, q.ph, q.at, a.at AS last FROM plsignq q LEFT JOIN acct a ON a.em = q.em ORDER BY q.at DESC LIMIT 200").all()).results || []; } catch (e) {}
    if (p.done) { try { await db.prepare("DELETE FROM plsignq WHERE em = ?1").bind(acMail(p.done)).run(); } catch (e) {} return J({ ok: true }); }
    return J({ ok: true, users: rows.map(r => ({ name: r.name || "", em: r.em, ph: r.ph || "", since: new Date(+r.at).toISOString(), last: r.last ? new Date(+r.last).toISOString() : "" })) });
  }
  if (a === "pl_signup") {   // the sheet creates the account and sends the email code; keep the password hash for later logins here
    let j = null; try { j = await acSheet(p); } catch (e) { j = { ok: false, err: "sheet" }; }
    const em = acMail(p.email), pw = String(p.password || "");
    // (Sam, 23 Dec 2026) the sheet didn't answer: open the Planner here anyway, so nobody is turned away; it is listed for Sam to check later
    if ((!j || j.err === "sheet") && em && pw.length >= 8 && String(p.name || "").trim().length >= 2) {
      const ex = await db.prepare("SELECT t FROM acct WHERE em = ?1 LIMIT 1").bind(em).first();
      if (ex) return J({ ok: false, err: "exists" });
      const t = acHex(crypto.getRandomValues(new Uint8Array(20)));
      let d = {}; try { d = JSON.parse(p.d || "{}") || {}; } catch (e) { d = {}; }
      const s = { t, em, name: String(p.name || "").trim().slice(0, 80), ph: String(p.phone || "").slice(0, 40), d, st: { lvl: p.level || "", stage: p.stage || "" } };
      await acStore(db, s, { pw });
      await db.prepare("UPDATE acct SET iss = ?2, dirty = 1 WHERE t = ?1").bind(t, now).run();
      await db.prepare("CREATE TABLE IF NOT EXISTS plsignq (em TEXT PRIMARY KEY, name TEXT, ph TEXT, at INTEGER)").run();
      await db.prepare("INSERT INTO plsignq (em, name, ph, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(em) DO UPDATE SET at = excluded.at").bind(em, s.name, s.ph, now).run();
      return J({ ok: true, s: { t, em, name: s.name, ph: s.ph, d: s.d, st: s.st, local: 1 } });
    }
    if (j && j.ok && em && pw.length >= 8) { const salt = acHex(crypto.getRandomValues(new Uint8Array(16))); await db.prepare("INSERT INTO acct_pend (em, hash, salt, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(em) DO UPDATE SET hash = excluded.hash, salt = excluded.salt, at = excluded.at").bind(em, await acHash(pw, salt), salt, now).run(); }
    return J(j);
  }
  // 🔑 forgot password (Sam, 25 Dec 2026): members who joined while the sheet was down live only here, so the sheet had no row and sent nothing.
  // Give them a sheet row first (it emails the code), then the usual reset; their Planner moves to the sheet's login token on reset.
  if (a === "pl_forgot" || a === "pl_admin_forgot") {   // pl_admin_forgot: Sam sends the code for a member from Admin and sees what happened
    const adm = a === "pl_admin_forgot"; if (adm && !(await plIsAdmin(p.t))) return J({ ok: false, err: "auth" });
    const em = acMail(p.email); if (!em) return J({ ok: false, err: "email" });
    let j = null; try { j = await acSheet({ a: "pl_forgot", email: em }); } catch (e) { j = { ok: false, err: "sheet" }; }
    if (j && j.err === "sent") {
      const r = await db.prepare("SELECT name, ph FROM acct WHERE em = ?1 ORDER BY upd DESC LIMIT 1").bind(em).first();
      if (!r) return J({ ok: true, err: "none", how: adm ? "none" : undefined });
      const nm = String(r.name || "").trim().length >= 2 ? String(r.name).trim() : "Member";
      let k = null; try { k = await acSheet({ a: "pl_signup", email: em, name: nm, phone: r.ph || "", password: acHex(crypto.getRandomValues(new Uint8Array(16))) }); } catch (e) { k = { ok: false, err: "sheet" }; }
      if (k && (k.ok || k.need)) return J({ ok: true, sent: 1, how: adm ? "made" : undefined });
      if (k && k.err === "exists") { try { j = await acSheet({ a: "pl_forgot", email: em }); } catch (e) { j = { ok: false, err: "sheet" }; } return J(j || { ok: false, err: "sheet" }); }
      return J({ ok: false, err: "sheet" });
    }
    if (adm && j && j.ok) j.how = j.err === "wait" ? "wait" : "sheet";
    return J(j || { ok: false, err: "sheet" });
  }
  if (a === "pl_verify" || a === "pl_reset") {   // email codes stay on the sheet; keep the session it returns
    const j = await acSheet({ a, email: p.email || "", code: p.code || "", password: p.password || "" });
    let moved = false;
    if (j && j.ok && j.s && acTok(j.s.t)) { const ot = await db.prepare("SELECT t FROM acct WHERE em = ?1 AND t != ?2 ORDER BY upd DESC LIMIT 1").bind(acMail(j.s.em), j.s.t).first(); if (ot) { await acMove(db, ot.t, j.s.t); moved = true; } }   // a member who was only here keeps their Planner under the new login
    if (j && j.ok && j.s) await acStore(db, j.s, a === "pl_reset" ? { pw: String(p.password || "") } : null);
    if (moved) { const r3 = await db.prepare("SELECT * FROM acct WHERE t = ?1").bind(j.s.t).first(); if (r3) { try { r3.d = await acDec(r3.d); return J({ ok: true, s: acSession(r3) }); } catch (e) {} } }
    if (j && j.ok && j.s && a === "pl_verify") { const pe = await db.prepare("SELECT hash, salt FROM acct_pend WHERE em = ?1").bind(acMail(j.s.em)).first();
      if (pe) { await db.prepare("UPDATE acct SET hash = ?2, salt = ?3 WHERE t = ?1 AND hash IS NULL").bind(j.s.t, pe.hash, pe.salt).run(); await db.prepare("DELETE FROM acct_pend WHERE em = ?1").bind(acMail(j.s.em)).run(); } }
    return J(j);
  }
  return J({ ok: false, err: "bad" }, 400);
}

// ---------- Push notifications to every member's phone/computer (Sam, 10 Dec 2026) ----------
// Standard Web Push (works in the Android app, Chrome/Edge, and iPhone when the Planner is on the Home Screen).
// The sender keys (VAPID) are made once and kept in D1 conf. Sam sends from Admin › 📣 Send a notification.
const b64u = b => { let s = ""; const a = new Uint8Array(b); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = s => { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const r = atob(s), o = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; };
const cat = (...a) => { const n = a.reduce((t, x) => t + x.length, 0), o = new Uint8Array(n); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const te = s => new TextEncoder().encode(s);
async function hmac(key, data) { const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return new Uint8Array(await crypto.subtle.sign("HMAC", k, data)); }
async function hkdf(salt, ikm, info, len) { const prk = await hmac(salt, ikm); return (await hmac(prk, cat(info, new Uint8Array([1])))).slice(0, len); }
let pushKeys = null;
async function pushInit(db) {
  await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS pushsub (ep TEXT PRIMARY KEY, p256dh TEXT, auth TEXT, t TEXT, em TEXT, at INTEGER, fail INTEGER DEFAULT 0)"),
    db.prepare("CREATE TABLE IF NOT EXISTS pushlog (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, url TEXT, at TEXT, sent INTEGER DEFAULT 0, gone INTEGER DEFAULT 0)"),
    db.prepare("CREATE TABLE IF NOT EXISTS pushq (t TEXT, em TEXT, id TEXT, at INTEGER, title TEXT, body TEXT, tab TEXT, sent INTEGER DEFAULT 0, PRIMARY KEY (t, id, at))"),
    db.prepare("CREATE INDEX IF NOT EXISTS pushq_due ON pushq (sent, at)")]);
  if (pushKeys) return pushKeys;
  let r = await db.prepare("SELECT v FROM conf WHERE k = 'vapid'").first();
  if (!r) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const v = JSON.stringify({ pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)), jwk: await crypto.subtle.exportKey("jwk", kp.privateKey) });
    await db.prepare("INSERT OR IGNORE INTO conf (k, v) VALUES ('vapid', ?1)").bind(v).run();
    r = await db.prepare("SELECT v FROM conf WHERE k = 'vapid'").first();
  }
  const v = JSON.parse(r.v);
  pushKeys = { pub: v.pub, key: await crypto.subtle.importKey("jwk", v.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]) };
  return pushKeys;
}
async function vapidJwt(keys, endpoint) {
  const aud = new URL(endpoint).origin, h = b64u(te(JSON.stringify({ typ: "JWT", alg: "ES256" }))), c = b64u(te(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:support@samsuryarealty.com" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keys.key, te(h + "." + c));
  return h + "." + c + "." + b64u(sig);
}
async function pushEncrypt(sub, payload) {   // RFC 8291 (aes128gcm)
  const uaPub = unb64u(sub.p256dh), auth = unb64u(sub.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const peer = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: peer }, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(salt, ikm, te("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, cat(te(payload), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), asPub, ct);
}
async function pushSend(keys, sub, payload) {
  const body = await pushEncrypt(sub, payload);
  const r = await fetch(sub.ep, { method: "POST", body, headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "172800", Urgency: "normal",
    Authorization: "vapid t=" + (await vapidJwt(keys, sub.ep)) + ", k=" + keys.pub } });
  return r.status;
}
// cron: send every member's reminders that are due now to all their phones/computers that allowed notifications
// read one bank SMS: amount, shop, date and currency. Credits, refunds, OTPs and balances are skipped (Sam, 12 Dec 2026)
// symbols and local words → currency codes. "Rs" is used in India and Nepal, so it stays "RS" and the app picks INR or NPR from the member's own currency.
function curOf(c) { c = String(c || "").toUpperCase().replace(/\.$/, ""); return /^DHS?$/.test(c) ? "AED" : c === "$" || c === "US$" ? "USD" : c === "€" ? "EUR" : c === "£" ? "GBP" : c === "₹" ? "INR" : c === "NRS" ? "NPR" : c === "SR" ? "SAR" : c }
// the account balance the bank puts in its SMS ("Avl Bal AED 12,340.50", "available balance in a/c XX1234 is AED…"): the Planner sets that account to it (Sam, 1 Jan 2027). Card limits are not balances.
function bankBal(t) { t = String(t || "").replace(/\s+/g, " "); if (/\b(OTP|verification code)\b/i.test(t)) return null;
  const A = String.raw`(?:AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|\$|€|£|₹)\s*(-?[\d,]+(?:\.\d{1,2})?)`;
  const m = t.match(new RegExp(String.raw`(?:avl\.?|available|avail\.?|a\/c|account|acc\.?|current|clear(?:ed)?|ledger)\s*(?:bal(?:ance)?\.?)(?!\s*(?:transfer|limit))\s*(?:in\s+(?:your\s+)?(?:a\/c|acc(?:ount)?)\s*(?:no\.?)?\s*[x*]*\d{0,4}\s*)?(?:is|:|of|=|now)?\s*(?:now\s*)?` + A, "i")) || t.match(new RegExp(String.raw`\bbal(?:ance)?\s*(?:is|:)\s*` + A, "i"));
  if (!m) return null; if (/(avl|available|avail)\.?\s*(cr\.?|credit)\s*(limit|lmt|bal)|credit limit/i.test(m[0])) return null; const v = +String(m[1]).replace(/,/g, ""); return isFinite(v) && v > -1e7 && v < 1e9 ? v : null }
function acct4(t) { const m = String(t || "").match(/(?:a\/c|acc(?:ount)?|card)\s*(?:no\.?|number|ending(?:\s+(?:with|in))?)?\s*:?\s*(?:x{2,}|\*{2,})?[\dX*]*?(\d{4})\b/i) || String(t || "").match(/(?:x{2,}|\*{2,}|ending(?:\s+(?:with|in))?:?)\s*(\d{4})\b/i); return m ? m[1] : "" }
function spendParse(t) {
  t = String(t || "").replace(/\s+/g, " ").trim(); if (t.length < 8) return null;
  t = t.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g, ".").replace(/٬/g, ",").replace(/(ر\.?\s?س\.?|ريال(?: سعودي)?)/g, " SAR ");   // Saudi SMS in Arabic (KSA, 12 Dec 2026)
  if (/\b(OTP|one[- ]time (pass)?code|verification code)\b|رمز التحقق|كلمة المرور لمرة/i.test(t)) return null;
  const AMT = String.raw`(?:AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)`, num = m => m ? +String(m[1]).replace(/,/g, "") : null;
  // bank adverts and offers ("earn AED 500 cashback when you spend…", "SMS GROC to 2121", "Conditions apply"): never counted; held for the member to check (Sam, 13 Dec 2026)
  const adHit = [/conditions apply|t\s*&\s*cs? apply|terms (and|&) conditions/i, /\bSMS\s+[A-Z]{2,}\s+to\s+\d{3,}/i, /\b(earn|win|enjoy|get) (up to|extra|\d)/i, /offer (is )?valid|valid (from|until|till)|limited[- ]time|hurry|don'?t miss/i, /\b(register|apply now|unlock|pre-?approved|eligible for|instalment plan|0% EPP|cashback offer|rewards? points? offer)\b/i, /https?:\/\/|\bwww\.|\b(bit\.ly|vkq\.be|tinyurl|t\.co|goo\.gl)\//i].filter(r => r.test(t)).length;
  const txHit = /(?:x{2,}|\*{2,})\d{3,4}|ending(?: with| in)? \d{4}|\b(avl|available) (bal|balance|limit)|\bref(erence)?\.? ?(no\.?)?:? ?\w*\d{4}|has been (debited|credited)|was (debited|credited|used)|\bis debited|\bis credited/i.test(t);
  if (adHit >= 2 || (adHit >= 1 && !txHit && /\b(earn|offer|reward|cashback|bonus|promo|discount)\b/i.test(t))) return null;   // adverts and offers are dropped on arrival: nothing kept, no message text stored (Sam, 13 Dec 2026)
  const c4 = ((t.match(/(?:x{2,}|\*{2,}|ending(?:\s+(?:with|in))?:?|card\s+no\.?:?)\s*(\d{4})\b/i) || [])[1] || "");   // last 4 digits of the card, when the bank gives them
  // 📄 a card statement ("E-stmt for your Credit Card ending 7016… Total due AED 1115.25; Min.due AED 55.77. Due date 19/01/2027") moves no money:
  // it is returned as k "stmt" so the app shows what is due and when, and never counts it as spending or a transfer (Sam, 1 Jan 2027)
  if (/\be-?stmt\b|\bstatement\b|\bmin(imum)?\.?\s*(amount\s*)?(due|payment)\b|\btotal (amount )?dues?\b|\bdue date\b|amount to avoid|full (balance|amount)/i.test(t) && !/has been (debited|paid|deducted)|payment (of .{0,20})?(has been )?received|is debited|was debited|purchase|spent at|used at/i.test(t)) {
    const tot = num(t.match(new RegExp(String.raw`(?:total (?:amount )?dues?(?: are| is)?|statement balance|outstanding|amount to avoid (?:interest|charges)(?: is)?|full (?:balance|amount)(?: due)?)\s*(?:is|:|of)?\s*` + AMT, "i")));
    const mn = num(t.match(new RegExp(String.raw`min(?:imum)?\.?\s*(?:amount\s*)?(?:due|payment)\s*(?:is|:|of)?\s*` + AMT, "i")));
    let dd = ""; const dm2 = t.match(/due (?:date|by|on)\s*:?\s*(\d{1,2})[\/\-. ](\d{1,2}|[A-Za-z]{3})[\/\-. ](\d{2,4})/i);
    if (dm2) { const mo = isNaN(+dm2[2]) ? "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(dm2[2].toLowerCase().slice(0, 3)) / 3 + 1 : +dm2[2], yy = +dm2[3] < 100 ? 2000 + +dm2[3] : +dm2[3]; if (mo >= 1 && mo <= 12) dd = yy + "-" + String(mo).padStart(2, "0") + "-" + String(+dm2[1]).padStart(2, "0") }
    const s4 = ((t.match(/(?:x{2,}|\*{2,}|ending(?:\s+(?:with|in))?:?|card\s+no\.?:?)\s*(\d{4})\b/i) || [])[1] || "");
    return tot > 0 ? { v: tot, cur: "AED", d: "", n: "Card statement", k: "stmt", c4: s4, min: mn || 0, due: dd, cc: 1 } : null;
  }
  // reminders and notices ("pay AED 540 to avoid service interruption", "will be debited on…", "systems under maintenance") move no money either
  if (/to avoid (service )?(interruption|disconnection|suspension|late (fee|payment)|commitment)|avoid service interruption|will be (debited|deducted|charged|auto-?debited)|is due (on|by)|\bdue on\b|under maintenance|scheduled maintenance|kindly pay|please pay|pay (your|the) (bill|dues) (by|before)/i.test(t) && !/has been (debited|paid|deducted)|is debited|was debited|purchase|spent at|used at/i.test(t)) return null;
  const ob = num(t.match(new RegExp(String.raw`(?:outstanding|o\/s|total due|total amount due|current balance|card balance|statement balance)\s*(?:balance|bal\.?|amt|amount)?\s*(?:is|:|of)?\s*` + AMT, "i")));
  const al = num(t.match(new RegExp(String.raw`(?:avl|available|avail)\.?\s*(?:cr\.?|credit)?\s*(?:limit|lmt|bal(?:ance)?)\s*(?:is|:)?\s*` + AMT, "i")));
  const cc = /credit card|\bcr\.? ?card|\bCC\b/i.test(t) && !/debit card/i.test(t);
  if (/(payment|paid|repayment).{0,60}(received|credited|towards|to your).{0,40}(credit card|card)|credit card (re)?payment of|card payment received|payment received for your (credit )?card/i.test(t) && !/purchase|spent at|used at/i.test(t)) {   // paying the card bill: lowers the card debt, not an expense
    const pm = t.match(/(?<![A-Za-z])(AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i); const pv = pm ? +pm[2].replace(/,/g, "") : 0; if (!(pv > 0)) return null;
    return { v: pv, cur: curOf(pm[1]), d: "", n: "Card payment", k: "cpay", c4, ob, al, cc: 1 };
  }
  // paying the card bill from the bank (Sam, 14 Dec 2026): "AED 2,000 debited from a/c XXX1234 towards your credit card XXX9876" is not spending either.
  // bk: 1 = the bank's side; c4 = the bank account, cd4 = the card (the second last-4 in the message), so the app takes it off that bank and the card debt
  if (/(credit ?card|\bcc\b|card)\s*(bill\s*)?(re)?payment|towards (your |the )?(credit )?card|to (your |the )?credit ?card|for (your |the )?credit ?card (bill|dues|payment)|card (bill|dues) (paid|payment)/i.test(t) && /debited|paid|transferred|deducted|has been (sent|made)|payment of/i.test(t) && !/purchase|spent at|used at|declined|unsuccessful/i.test(t)) {
    const pm = t.match(/(?<![A-Za-z])(AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i); const pv = pm ? +pm[2].replace(/,/g, "") : 0;
    if (pv > 0) { const L4 = [...t.matchAll(/(?:x{2,}|\*{2,}|ending(?:\s+(?:with|in))?:?|a\/c(?:\s*no\.?)?:?|account(?:\s*no\.?)?:?|card(?:\s*no\.?)?:?)\s*[x*]*(\d{4})\b/gi)].map(m => m[1]);
      return { v: pv, cur: curOf(pm[1]), d: "", n: "Card payment", k: "cpay", bk: 1, c4: L4[0] || "", cd4: L4[1] || "", ob, al, cc: 1 } }
  }
  // a loan / EMI / instalment / mortgage payment (Sam, 15 Dec 2026): not spending. k "lpay" so the app lowers that debt and takes it off the bank it came from
  if (/\bloan\b|\binstal?ll?ment\b|\bEMI\b|\bmortgage\b|finance (payment|repayment)|\brepayment\b|قرض|قسط/i.test(t) && /debited|paid|transferred|deducted|payment|has been (sent|made)|recovered|collected/i.test(t) && !/purchase|spent at|used at|declined|unsuccessful|\bcredited to your (a\/c|account)\b|disbursed|approved|offer|eligible/i.test(t)) {
    const lm = t.match(/(?<![A-Za-z])(AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i); const lv = lm ? +lm[2].replace(/,/g, "") : 0;
    if (lv > 0 && lv < 1e7) { let ld = ""; const lis = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/); if (lis) ld = lis[1] + "-" + lis[2] + "-" + lis[3]; else { const ldm = t.match(/(\d{1,2})[\/\-. ](\d{1,2}|[A-Za-z]{3})[\/\-. ](\d{2,4})/); if (ldm) { const mo = isNaN(+ldm[2]) ? "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(ldm[2].toLowerCase().slice(0, 3)) / 3 + 1 : +ldm[2], yy = +ldm[3] < 100 ? 2000 + +ldm[3] : +ldm[3]; if (mo >= 1 && mo <= 12 && +ldm[1] >= 1 && +ldm[1] <= 31) ld = yy + "-" + String(mo).padStart(2, "0") + "-" + String(+ldm[1]).padStart(2, "0") } }
      const lw = (t.match(/\b(?:to|towards|for)\s+(?:your\s+)?(?:beneficiary\s+)?([A-Za-z][A-Za-z&'.\- ]{2,40}?)(?=\s+(?:on|is|was|has|from|ref|a\/c|acc|account|loan|dated|successful|avl|available)\b|[.,;]|$)/i) || [])[1] || "";
      const lc4 = (t.match(/(?:from|a\/c|acc(?:ount)?)\s*(?:no\.?|number|ending(?:\s+(?:with|in))?)?\s*:?\s*(?:x{2,}|\*{2,})?[\dX*]*?(\d{4})\b/i) || t.match(/(?:x{2,}|\*{2,}|ending(?:\s+(?:with|in))?:?)\s*(\d{4})\b/i) || [])[1] || "";
      return { v: lv, cur: curOf(lm[1]), d: ld, n: /^(your|the|loan|installment|instalment|emi)$/i.test(lw.trim()) ? "" : lw.trim().slice(0, 40), k: "lpay", c4: lc4, ob, al, cc: 0 } }
  }
  // a payment that didn't go through moves no money (Sam, 13 Dec 2026)
  if (/\b(declined|unsuccessful|was not processed|could not be processed|insufficient (funds|balance))\b/i.test(t) && !/\brevers/i.test(t)) return null;
  // a charge that was reversed / cancelled / voided: money back for that same shop, so the Planner can cancel the expense (Sam, 13 Dec 2026)
  if (/\brevers(ed|al)\b|has been (cancelled|canceled|voided)|\bvoided\b|عكس|إلغاء العملية/i.test(t)) {
    const mr = t.match(/(?<![A-Za-z])(AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|SR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i) || t.match(/([\d,]+(?:\.\d{1,2})?)\s*(AED|Dhs?|USD|EUR|GBP|INR|NPR|SAR|SR)\b/i);
    if (mr) { const cr = !/^[\d,.]+$/.test(mr[1]), vr = +String(cr ? mr[2] : mr[1]).replace(/,/g, "");
      if (vr > 0 && vr < 1e7) { let dr = ""; const isr = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/); if (isr) dr = isr[1] + "-" + isr[2] + "-" + isr[3];
        const nr = (t.match(/\b(?:at|from|by|merchant)\s*:?\s+([A-Za-z0-9][A-Za-z0-9&'.\- ]{2,40}?)(?=\s+(?:on|has|have|was|is|for|dated|of|to|in|with|ref|card|a\/c|acc)\b|[.,;]|$)/i) || [])[1] || "";
        const c4r = (t.match(/(?:a\/c|acc(?:ount)?|card)\s*(?:no\.?|number)?\s*:?\s*(?:x{2,}|\*{2,}|ending\s*(?:with|in)?\s*)?[\dX*]*?(\d{4})\b/i) || [])[1] || "";
        return { v: vr, cur: curOf(cr ? mr[1] : mr[2]), d: dr, n: nr.trim().slice(0, 40), k: "in", ik: "rev", c4: c4r } } }
  }
  // money coming in (Sam, 13 Dec 2026): salary, a tenant's cheque or transfer, a refund. Returned as k "in" so the Planner can add it to the bank and match rent
  const inc = /credited|salary|refund|reversal|received|deposited|cashback|cheque.{0,30}(cleared|realized|realised)|إيداع|ايداع|راتب|استرداد|مسترد|حوالة واردة/i.test(t) && !/debited|purchase|spent|paid|payment of|withdraw|transferred to|sent to|شراء|سحب|خصم/i.test(t);
  if (inc) {
    const m0 = t.match(/(?<![A-Za-z])(AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|SR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i) || t.match(/([\d,]+(?:\.\d{1,2})?)\s*(AED|Dhs?|USD|EUR|GBP|INR|NPR|SAR|SR)\b/i);
    if (!m0) return null; const cf = !/^[\d,.]+$/.test(m0[1]), v0 = +String(cf ? m0[2] : m0[1]).replace(/,/g, ""); if (!(v0 > 0 && v0 < 1e7)) return null;
    let d0 = ""; const iso0 = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/); if (iso0) d0 = iso0[1] + "-" + iso0[2] + "-" + iso0[3];
    const fr = (t.match(/\b(?:from|by|remitter|sender)\s*:?\s+([A-Za-z][A-Za-z&'.\- ]{2,40}?)(?=\s+(?:on|to|in|into|a\/c|acc|account|ref|via|is|has|was|dated|avl|available|bal)\b|[.,;]|$)/i) || [])[1] || "";
    const kind = /salary|payroll|wps|راتب/i.test(t) ? "sal" : /refund|reversal|cashback|استرداد|مسترد/i.test(t) ? "ref" : /cheque|chq|clearing/i.test(t) ? "chq" : "";
    const c40 = (t.match(/(?:a\/c|acc(?:ount)?|card)\s*(?:no\.?|number)?\s*:?\s*(?:x{2,}|\*{2,}|ending\s*(?:with|in)?\s*)?[\dX*]*?(\d{4})\b/i) || [])[1] || "";
    return { v: v0, cur: curOf(cf ? m0[1] : m0[2]), d: d0, n: fr.trim().slice(0, 40), k: "in", ik: kind, c4: c40 };
  }
  if (/own account|between (your|my) accounts|self[- ]transfer|to your (own|savings|deposit)/i.test(t)) return null;   // moving your own money is not spending   // moving your own money is not spending
  const tr = /transfer|transferred|remit|sent to|beneficiary|\bIPP\b|aani|wire|\bFTS\b|\bIBAN\b|sarie|حوالة|تحويل/i.test(t);
  if (!tr && !/debit|purchase|spent|paid|payment|withdraw|pos|txn|transaction|charged|used|mada|شراء|سحب|خصم|دفع|مدى|عملية/i.test(t)) return null;
  const m = t.match(/(?<![A-Za-z])(AED|Dhs?\.?|USD|US\$|EUR|GBP|INR|Rs\.?|NPR|NRs\.?|SAR|SR|\$|€|£|₹)\s*([\d,]+(?:\.\d{1,2})?)/i) || t.match(/([\d,]+(?:\.\d{1,2})?)\s*(AED|Dhs?|USD|EUR|GBP|INR|NPR|SAR|SR)\b/i);
  if (!m) return null;
  const isCurFirst = !/^[\d,.]+$/.test(m[1]), cur = curOf(isCurFirst ? m[1] : m[2]), v = +String(isCurFirst ? m[2] : m[1]).replace(/,/g, "");
  if (!(v > 0 && v < 1e6)) return null;
  let d = ""; const iso = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/); if (iso) d = iso[1] + "-" + iso[2] + "-" + iso[3]; const dm = iso ? null : t.match(/(\d{1,2})[\/\-. ](\d{1,2}|[A-Za-z]{3})[\/\-. ](\d{2,4})/);
  if (dm) { const mo = isNaN(+dm[2]) ? "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(dm[2].toLowerCase().slice(0, 3)) / 3 + 1 : +dm[2], yy = +dm[3] < 100 ? 2000 + +dm[3] : +dm[3];
    if (mo >= 1 && mo <= 12 && +dm[1] >= 1 && +dm[1] <= 31 && yy > 2000) d = yy + "-" + String(mo).padStart(2, "0") + "-" + String(+dm[1]).padStart(2, "0"); }
  const STOP = String.raw`(?=\s+(?:on|is|was|has|for|dated|using|with|via|card|a\/c|acc|account|iban|ref|avl|available|bal|balance|from|successful|successfully|done|completed|date|time|amount|amt|card|mada)\b|\s+(?:في|بتاريخ|تاريخ|مبلغ|بطاقة|عبر|الرصيد)|\s+\d|\s*\(|[.,;]|$)`, tN = t.replace(/@[a-z0-9.\-]+/gi, " "), grab = re => (tN.match(new RegExp(re + STOP, "i")) || [])[1] || "";   // UPI ids (zomato@icici) → just the name
  const who = (tr ? (grab(String.raw`\b(?:beneficiary|benef\.?)\s*:?\s+(?:name\s*:?\s*)?([A-Za-z][A-Za-z&'.\- ]{2,40}?)`) || grab(String.raw`(?:\bto|إلى|الى|للمستفيد)\s*:?\s*(?:beneficiary\s+)?([A-Za-z][A-Za-z&'.\- ]{2,40}?)`)) : "") || grab(String.raw`(?:لدى|في)\s*:?\s*([A-Za-z0-9][A-Za-z0-9&'.\- ]{2,40}?)`) || grab(String.raw`\b(?:at|to|@|merchant|from merchant)\s*:?\s+([A-Za-z0-9&'.\- ]{3,40}?)`);
  const atm = /\bATM\b|cash withdraw|withdrawal|withdrawn|سحب|صراف/i.test(t);
  const to4 = tr ? ((t.match(/\bto\s+(?:your\s+)?(?:a\/c|acc(?:ount)?|card|iban)?\s*(?:no\.?|number)?\s*:?\s*(?:x{2,}|\*{2,}|ending\s*(?:with|in)?\s*)?[\dX*]*?(\d{4})\b/i) || [])[1] || "") : "";   // the account the money went to, so the app can tell transfers between your own accounts
  return { v, cur, d, n: atm ? "Cash withdrawal" : who.trim().replace(/^(VPA|UPI|POS)\s+/i, "").slice(0, 40), k: atm ? "atm" : tr ? "tr" : "", c4, to4, ob, al, cc: cc ? 1 : 0 };
}
// 🎟️ Sam's buyers get the Planner free for life (Sam, 28 Dec 2026): anyone who becomes his buyer (adds a unit from his link,
// uses his buyer code, or is switched on by him) gets a lifetime code. Skin scans are not included: they stay on credits.
async function lifeGrant(db, em) {
  em = String(em || "").toLowerCase().trim(); if (!em) return "";
  await db.prepare("CREATE TABLE IF NOT EXISTS lifecode (em TEXT PRIMARY KEY, code TEXT UNIQUE, at TEXT, streak INTEGER, st TEXT DEFAULT 'ok')").run();
  const have = await db.prepare("SELECT code FROM lifecode WHERE em = ?1").bind(em).first(); if (have) return have.code;   // already has one (or Sam took it back: left as he set it)
  const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", now = new Date().toISOString();
  for (let i = 0; i < 5; i++) { const rb = crypto.getRandomValues(new Uint8Array(8)), c = "LIFE-" + [...rb].map(x => AL[x % AL.length]).join("").replace(/^(.{4})/, "$1-");
    const ins = await db.prepare("INSERT OR IGNORE INTO lifecode (em, code, at, streak) VALUES (?1, ?2, ?3, -1)").bind(em, c, now).run(); if (ins.meta && ins.meta.changes) return c }
  return "";
}
// 🏗️ construction % watch (Sam, 28 Dec 2026)
async function bcInit(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS projsub (em TEXT, pn TEXT, n TEXT, at TEXT, PRIMARY KEY (em, pn))"),
    db.prepare("CREATE TABLE IF NOT EXISTS projpct (pn TEXT PRIMARY KEY, name TEXT, pct REAL, st TEXT, endd TEXT, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS projevt (id INTEGER PRIMARY KEY AUTOINCREMENT, pn TEXT, name TEXT, old REAL, new REAL, st TEXT, endd TEXT, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS areasub (em TEXT, term TEXT, PRIMARY KEY (em, term))"),
    db.prepare("CREATE TABLE IF NOT EXISTS mktwk (wk TEXT PRIMARY KEY, items TEXT, pick TEXT, st TEXT, at TEXT, sent_at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS newspref (em TEXT PRIMARY KEY, prop INTEGER DEFAULT 1, comm INTEGER DEFAULT 1, dxb INTEGER DEFAULT 1, uae INTEGER DEFAULT 1)"),   // 📰 what news each member wants (Sam, 28 Dec 2026)
    db.prepare("CREATE TABLE IF NOT EXISTS newsto (em TEXT, term TEXT, label TEXT, PRIMARY KEY (em, term))"),
    db.prepare("CREATE TABLE IF NOT EXISTS newsseen (h TEXT PRIMARY KEY, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS newsevt (id INTEGER PRIMARY KEY AUTOINCREMENT, term TEXT, label TEXT, title TEXT, src TEXT, link TEXT, at TEXT)")]);
  try { await db.prepare("ALTER TABLE newsto ADD COLUMN kind TEXT").run() } catch (e) {}
}
// a member's news choices; no row = everything on
async function nwPref(db) { const P = {}; for (const r of ((await db.prepare("SELECT em, prop, comm, dxb, uae FROM newspref").all()).results || [])) P[r.em] = r; return em => P[em] || { prop: 1, comm: 1, dxb: 1, uae: 1 } }
function mkKind(t) { return /dubai/i.test(t || "") ? "dxb" : "uae" }
function bcMonth(d) { const m = /^(\d{4})-(\d{2})/.exec(String(d || "")); return m ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[+m[2] - 1] + " " + m[1] : "" }
// once a day after the DLD refresh: compare each followed project with what we saw last time; any change (even 0.5%) goes out
async function buildCheck(env, force) {
  if (!env.DB || !env.ASSETS) return { ok: false }; const db = env.DB; await plInit(db); await acInit(db); await pushInit(db); await bcInit(db);
  const H = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const now = new Date().toISOString(), today = now.slice(0, 10), done = await db.prepare("SELECT v FROM conf WHERE k = 'bc:last'").first();
  if (!force && done && done.v === today) return { ok: true, skip: 1 };
  await db.prepare("INSERT INTO conf (k, v) VALUES ('bc:last', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(today).run();
  const subs = (await db.prepare("SELECT s.em, s.pn, s.n, u.name FROM projsub s LEFT JOIN users u ON u.em = s.em").all()).results || []; if (!subs.length) return { ok: true, subs: 0 };
  const r = await env.ASSETS.fetch(new Request("https://x/checklist/data/dd_projects.json")); if (!r.ok) return { ok: false, err: "data" };
  const D = await r.json(), F = D.f || [], iP = F.indexOf("pn"), iN = F.indexOf("name"), iPct = F.indexOf("pct"), iSt = F.indexOf("status"), iE = F.indexOf("end"), want = new Set(subs.map(x => x.pn)), cur = {};
  for (const row of (D.p || [])) { const pn = String(row[iP]); if (want.has(pn)) cur[pn] = { name: row[iN], pct: +row[iPct] || 0, st: row[iSt] || "", endd: row[iE] || "" } }
  const old = {}; for (const x of ((await db.prepare("SELECT pn, name, pct, st, endd FROM projpct").all()).results || [])) old[x.pn] = x;
  const ev = [];
  for (const pn of want) { const c = cur[pn]; if (!c) continue; const o = old[pn];
    await db.prepare("INSERT INTO projpct (pn, name, pct, st, endd, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(pn) DO UPDATE SET name = excluded.name, pct = excluded.pct, st = excluded.st, endd = excluded.endd, at = excluded.at").bind(pn, c.name, c.pct, c.st, c.endd, now).run();
    if (!o) continue;   // first time we follow it: this is the starting point, nothing to announce
    if (+o.pct === c.pct && o.st === c.st && o.endd === c.endd) continue;
    await db.prepare("INSERT INTO projevt (pn, name, old, new, st, endd, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)").bind(pn, c.name, +o.pct, c.pct, c.st, c.endd, now).run();
    ev.push({ pn, name: c.name, old: +o.pct, pct: c.pct, st: c.st, endd: c.endd, oend: o.endd });
  }
  if (!ev.length) return { ok: true, changes: 0 };
  const at = Date.parse(today + "T06:00:00Z") > Date.now() ? Date.parse(today + "T06:00:00Z") : Date.now() + 60000;   // phones ring at 10:00 Dubai
  const fin = e => e.st === "Finished" || e.pct >= 100;
  const title = e => fin(e) ? "✅ " + e.name + " is completed (DLD)" : "🏗️ " + e.name + ": now " + e.pct + "% built";
  const body = e => (e.pct !== e.old ? "Up from " + e.old + "% at the last DLD check. " : "") + (e.endd !== e.oend && e.endd ? "Handover date changed to " + bcMonth(e.endd) + ". " : e.endd && !fin(e) ? "Handover expected " + bcMonth(e.endd) + ". " : "") + "See it in your Planner, Portfolio.";
  const st = [], sam = [], pf = await nwPref(db);
  for (const e of ev) { const who = subs.filter(x => x.pn === e.pn && pf(x.em).prop); if (!who.length) continue;
    for (const w of who) {
      st.push(db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES ('bd:' || ?1, ?1, ?2, ?3, ?4, ?5, 'port', 0)").bind(w.em, "bd" + e.pn + "-" + today, at, title(e), body(e)));
      st.push(db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO NOTHING").bind(w.em, "build:" + e.pn + ":" + today, today, (title(e) + (w.n ? " (" + w.n + ")" : "")).replace(/[<>]/g, ""), H(body(e))));
    }
    sam.push(H(e.name) + " " + e.old + "% → " + e.pct + "%" + (e.endd !== e.oend && e.endd ? ", handover now " + bcMonth(e.endd) : "") + " · " + who.length + " buyer" + (who.length === 1 ? "" : "s") + ": " + H(who.map(w => w.name || w.em).join(", ")));
  }
  // Sam's summary: one notification and one email with each project and the buyers in it
  if (!sam.length) { for (let i = 0; i < st.length; i += 50) await db.batch(st.slice(i, i + 50)); return { ok: true, changes: ev.length, sent: 0 } }
  const adm = (await db.prepare("SELECT DISTINCT em FROM acct WHERE admin = 1 AND em != ''").all()).results || [];
  for (const a of adm) {
    st.push(db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES ('bd:' || ?1, ?1, ?2, ?3, ?4, ?5, 'admin', 0)").bind(a.em, "bdsam-" + today, at, "🏗️ Construction update: " + sam.length + " project" + (sam.length === 1 ? "" : "s") + " moved", sam.join(" | ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').slice(0, 300)));
    st.push(db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO NOTHING").bind(a.em, "build:sam:" + today, today, "🏗️ Construction update: " + sam.length + " project" + (sam.length === 1 ? "" : "s") + " moved at the last DLD check", sam.join("<br>")));
  }
  for (let i = 0; i < st.length; i += 50) await db.batch(st.slice(i, i + 50));
  return { ok: true, changes: ev.length };
}
// 📰 project & area news (Sam, 28 Dec 2026): every morning, Google News for each project and master community buyers own in;
// good news from trusted sources goes out on its own (Sam chose automatic), right away: phone notification, email, note in the app; Sam gets a summary
const NW_SRC = /gulf news|khaleej times|the national|wam|emirates news agency|dubai media office|media office|arabian business|zawya|gulf business|emirates 24|construction week|time out dubai|what'?s on|dubai eye|gulf today|trade arabia|tradearabia|meed|construction business news|big project|rta|dubai municipality|dubai land department/i;
const NW_GOOD = /open|launch|unveil|complet|handover|hand over|school|nursery|park|metro|tram|bus |road|bridge|interchange|tunnel|mall|retail|hospital|clinic|mosque|beach|cycl|track|phase|expan|upgrade|infrastructure|transport|community|centre|center|facilit|amenit|award|record|sales|sold out|investment|plan|project|develop|new /i;
const NW_BAD = /fire|blaze|smoke|crash|accident|collision|dies|died|death|dead|killed|kill|arrest|police|court|jail|prison|fraud|scam|lawsuit|sued|stab|murder|flood|drown|injur|collapse|robber|theft|steal|smuggl|suicide|for sale|for rent|to let|listing|price drop|prices fall|bubble|crisis|downturn|slump|warning|fined|penalt|evict|dispute|delay|stalled|cancel/i;
function nwTitle(t) { return String(t || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<!\[CDATA\[|\]\]>/g, "").trim() }
function nwParse(xml) {
  const out = []; for (const m of String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)) { const it = m[1], g = re => { const x = it.match(re); return x ? nwTitle(x[1]) : "" };
    let t = g(/<title>([\s\S]*?)<\/title>/), src = g(/<source[^>]*>([\s\S]*?)<\/source>/); if (src && t.endsWith(" - " + src)) t = t.slice(0, -src.length - 3);
    out.push({ t: t.trim(), src: src.trim(), link: g(/<link>([\s\S]*?)<\/link>/), d: Date.parse(g(/<pubDate>([\s\S]*?)<\/pubDate>/)) || 0 }) }
  return out;
}
function nwKeep(x, term) { const low = x.t.toLowerCase(); return x.t && low.includes(term) && NW_SRC.test(x.src) && NW_GOOD.test(low) && !NW_BAD.test(low) && Date.now() - x.d < 4 * 864e5 }
// this week's candidates from the market news feed (checklist/data/news.json, refreshed every 6 hours): good news from trusted sources only
const MK_BAD = /violation|suspend|rate rise|rate hike|rates rise|interest rate|deadline|crack ?down|fake|illegal|unlicensed|outpac|falls? behind|cool(s|ing)|slow(s|ing|down)/i;
const MK_GOOD = /record|high|surge|soar|rise|rising|grow|growth|boom|strong|robust|invest|billion|demand|golden visa|confidence|expan|launch|top |best|leads|attract|millionaire|population|infrastructure|metro|new law|protect|transparen|boost|jump|climb|milestone|first/i;
async function mktDraft(env, force) {
  if (!env.DB || !env.ASSETS) return { ok: false }; const db = env.DB; await plInit(db); await acInit(db); await pushInit(db); await bcInit(db);
  const now = new Date().toISOString(), today = now.slice(0, 10), have = await db.prepare("SELECT st FROM mktwk WHERE wk = ?1").bind(today).first();
  if (have && (have.st === "sent" || !force)) return { ok: true, skip: 1 };
  const r = await env.ASSETS.fetch(new Request("https://x/checklist/data/news.json")); if (!r.ok) return { ok: false, err: "data" };
  const D = await r.json(), since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), seen = new Set(), L = [];
  for (const x of [].concat(D.m || [], D.l || [])) { const t = String(x.t || ""), low = t.toLowerCase(), k = low.replace(/[^a-z0-9]+/g, " ").slice(0, 60);
    if (!t || (x.d || "") < since || seen.has(k) || !NW_SRC.test(x.s || "") || NW_BAD.test(low) || MK_BAD.test(low) || !MK_GOOD.test(low) || !/dubai|uae|emirat/i.test(low) && !/dubai|uae/i.test(x.s || "")) continue;
    seen.add(k); L.push({ t, s: x.s || "", d: x.d || "", u: x.u || "", g: x.g || "" }) }
  L.sort((a, b) => (b.d > a.d ? 1 : b.d < a.d ? -1 : 0)); const items = L.slice(0, 8);
  await db.prepare("INSERT INTO mktwk (wk, items, pick, st, at) VALUES (?1, ?2, '[]', 'draft', ?3) ON CONFLICT(wk) DO UPDATE SET items = excluded.items, at = excluded.at").bind(today, JSON.stringify(items), now).run();
  if (!items.length) return { ok: true, items: 0 };
  if (!force) { const adm = (await db.prepare("SELECT DISTINCT em FROM acct WHERE admin = 1 AND em != ''").all()).results || [];   // tell Sam the night before (he approves after 10:00)
    for (const a of adm) await db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES ('mk:' || ?1, ?1, ?2, ?3, ?4, ?5, 'admin', 0)").bind(a.em, "mkd" + today, Date.now() + 60000, "📈 This week's property news is ready", items.length + " good stories found. Pick up to 3 in Admin and tap Send.").run() }
  return { ok: true, items: items.length };
}
async function newsCheck(env, force) {
  if (!env.DB || !env.ASSETS) return { ok: false }; const db = env.DB; await plInit(db); await acInit(db); await pushInit(db); await bcInit(db);
  const now = new Date().toISOString(), today = now.slice(0, 10), done = await db.prepare("SELECT v FROM conf WHERE k = 'nw:last'").first();
  if (!force && done && done.v === today) return { ok: true, skip: 1 };
  await db.prepare("INSERT INTO conf (k, v) VALUES ('nw:last', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(today).run();
  const H = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const tc = t => String(t || "").toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
  // who follows what: each linked DLD project gives its name and its master community; ready homes add the area typed in the app
  const subs = (await db.prepare("SELECT s.em, s.pn, u.name FROM projsub s LEFT JOIN users u ON u.em = s.em").all()).results || [], ars = (await db.prepare("SELECT a.em, a.term, u.name FROM areasub a LEFT JOIN users u ON u.em = a.em").all()).results || [];
  if (!subs.length && !ars.length) return { ok: true, terms: 0 };
  const pf = await nwPref(db), T = {}, add = (label, em, name, kind) => { label = String(label || "").replace(/\s+/g, " ").trim(); const k = label.toLowerCase(); if (k.length < 4 || /^(dubai|uae|business bay 1)$/.test(k)) return; if (!pf(em)[kind === "p" ? "prop" : "comm"]) return; const o = T[k] = T[k] || { label, kind, who: {} }; if (kind === "p") o.kind = "p"; o.who[em] = name || em };
  if (subs.length) { const r = await env.ASSETS.fetch(new Request("https://x/checklist/data/dd_projects.json")); if (r.ok) { const D = await r.json(), F = D.f || [], iP = F.indexOf("pn"), iN = F.indexOf("name"), iC = F.indexOf("community"), by = {};
    for (const row of (D.p || [])) by[String(row[iP])] = row;
    for (const s0 of subs) { const row = by[s0.pn]; if (!row) continue; add(row[iN], s0.em, s0.name, "p"); if (row[iC]) add(tc(row[iC]), s0.em, s0.name, "c") } } }
  for (const a of ars) add(a.term, a.em, a.name, "c");
  const st = [db.prepare("DELETE FROM newsto")]; for (const k in T) for (const em in T[k].who) st.push(db.prepare("INSERT OR IGNORE INTO newsto (em, term, label, kind) VALUES (?1, ?2, ?3, ?4)").bind(em, k, T[k].label, T[k].kind));
  for (let i = 0; i < st.length; i += 50) await db.batch(st.slice(i, i + 50));
  // up to 35 searches a day (Cloudflare's limit per run); with more, they take turns day by day
  let keys = Object.keys(T).sort(); const per = 35; if (keys.length > per) { const off = (Math.floor(Date.now() / 864e5) * per) % keys.length; keys = keys.concat(keys).slice(off, off + per) }
  const ev = [], sent = {};
  for (const k of keys) {
    let items = []; try { const r = await fetch("https://news.google.com/rss/search?" + new URLSearchParams({ q: '"' + T[k].label + '" Dubai when:3d', hl: "en-AE", gl: "AE", ceid: "AE:en" }), { headers: { "User-Agent": "Mozilla/5.0 planner-news" } }); if (r.ok) items = nwParse(await r.text()) } catch (e) {}
    for (const x of items.filter(x => nwKeep(x, k)).slice(0, 2)) {
      const h = x.t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 80); if (await db.prepare("SELECT 1 FROM newsseen WHERE h = ?1").bind(h).first()) continue;
      await db.prepare("INSERT OR IGNORE INTO newsseen (h, at) VALUES (?1, ?2)").bind(h, now).run();
      const ins = await db.prepare("INSERT INTO newsevt (term, label, title, src, link, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)").bind(k, T[k].label, x.t.slice(0, 220), x.src.slice(0, 60), x.link.slice(0, 600), now).run();
      ev.push({ id: ins.meta && ins.meta.last_row_id, k, label: T[k].label, t: x.t, src: x.src, link: x.link });
    }
  }
  await db.prepare("DELETE FROM newsseen WHERE at < ?1").bind(new Date(Date.now() - 120 * 864e5).toISOString()).run();
  if (!ev.length) return { ok: true, terms: keys.length, news: 0 };
  const at = Date.now() + 60000, out = [], sam = [];
  for (const e of ev) { const who = Object.keys(T[e.k].who);
    for (const em of who) { sent[em] = (sent[em] || 0) + 1; if (sent[em] > 3) continue;   // at most 3 stories a day per buyer
      out.push(db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES ('nw:' || ?1, ?1, ?2, ?3, ?4, ?5, 'home', 0)").bind(em, "nw" + e.id, at, ("📰 " + e.label + ": " + e.t).slice(0, 110), "Source: " + e.src + ". Open your Planner to read it."));
      out.push(db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO NOTHING").bind(em, "build:nw" + e.id, today, ("📰 News for " + e.label + ": " + e.t).replace(/[<>]/g, ""), "Source: " + H(e.src) + (e.link ? ' · <a href="' + H(e.link) + '">Read the story</a>' : "")));
    }
    sam.push(H(e.label) + ": " + H(e.t) + " (" + H(e.src) + ")" + " · sent to " + who.length + " buyer" + (who.length === 1 ? "" : "s") + ": " + H(who.map(em => T[e.k].who[em]).join(", ")));
  }
  const adm = (await db.prepare("SELECT DISTINCT em FROM acct WHERE admin = 1 AND em != ''").all()).results || [];
  for (const a of adm) {
    out.push(db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES ('nw:' || ?1, ?1, ?2, ?3, ?4, ?5, 'admin', 0)").bind(a.em, "nwsam-" + today, at, "📰 " + ev.length + " project news stor" + (ev.length === 1 ? "y" : "ies") + " sent to your buyers", sam.join(" | ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').slice(0, 300)));
    out.push(db.prepare("INSERT INTO rems (em, id, day, title, note, sent) VALUES (?1, ?2, ?3, ?4, ?5, NULL) ON CONFLICT(em, id) DO NOTHING").bind(a.em, "build:nwsam:" + today, today, "📰 Project news sent to your buyers today: " + ev.length, sam.join("<br>")));
  }
  for (let i = 0; i < out.length; i += 50) await db.batch(out.slice(i, i + 50));
  return { ok: true, terms: keys.length, news: ev.length };
}
// 🚀 members who signed up but have no goal yet: a phone notification every 3-5 days, up to 6, until they set one (Sam, 30 Dec 2026)
const ACT_PUSH = [
  ["🎯 Your Planner is ready", "People who write their goal and track it weekly reached 76% of their goals in a month. Set yours in 2 minutes."],
  ["📈 43% vs 76%", "Goals kept in your head: 43% reached. Written with weekly check-ins: 76%. Tap to write your first goal."],
  ["🧭 One goal, one date", "Pick one thing you want by the end of 2027. The Planner turns it into today's small step."],
  ["💡 2 minutes today", "Set one goal and the Planner checks in with you every week, so you don't have to remember."],
  ["🏠 Wealth starts with a number", "Write your number and the date. The Planner works out the monthly, weekly and daily steps."],
  ["🔥 Still with you", "Your Planner is saved and waiting. One goal is all it takes to start. Tap to set it now."]
];
async function actPush(env) {
  if (!env.DB) return; const db = env.DB, keys = await pushInit(db), now = Date.now();
  const L = await db.prepare("SELECT a.t, lower(a.em) AS em FROM acct a WHERE (a.goal IS NULL OR a.goal = '') AND a.em != '' AND EXISTS (SELECT 1 FROM pushsub p WHERE p.t = a.t OR p.em = a.em) LIMIT 300").all();
  for (const r of (L.results || [])) {
    const M = await db.prepare("SELECT COUNT(*) AS n, MAX(at) AS last FROM mails WHERE em = ?1 AND kind LIKE 'pa_'").bind(r.em).first(), n = +(M && M.n) || 0; if (n >= ACT_PUSH.length) continue;
    let h = 0; for (const c of r.em + n) h = (h * 31 + c.charCodeAt(0)) % 997; if (M && M.last && now - Date.parse(M.last) < (3 + h % 3) * 864e5) continue;
    const S = await db.prepare("SELECT ep, p256dh, auth FROM pushsub WHERE t = ?1 OR (em != '' AND em = ?2)").bind(r.t, r.em).all(), m = ACT_PUSH[n];
    const payload = JSON.stringify({ title: m[0], body: m[1], tab: "plan", tag: "act-" + n });
    for (const s0 of (S.results || [])) { try { const st = await pushSend(keys, s0, payload); if (st === 404 || st === 410) await db.prepare("DELETE FROM pushsub WHERE ep = ?1").bind(s0.ep).run(); } catch (e) {} }
    await db.prepare("INSERT INTO mails (em, kind, at) VALUES (?1, ?2, ?3) ON CONFLICT(em, kind) DO UPDATE SET at = excluded.at").bind(r.em, "pa" + (n + 1), new Date().toISOString()).run();
  }
}
// 📈 Market news: public headlines (Google News RSS) for the stocks, indices and commodities a member picks. Headlines + links only,
// cached 20 minutes, no account needed, nothing about the member is sent or kept (Sam, 30 Dec 2026)
const MKT_Q = { gold: "gold price", silver: "silver price", oil: "oil prices Brent", spx: "S&P 500", ndx: "Nasdaq", dji: "Dow Jones", btc: "Bitcoin price", eth: "Ethereum price",
  aapl: "Apple stock AAPL", msft: "Microsoft stock MSFT", nvda: "Nvidia stock NVDA", amzn: "Amazon stock AMZN", googl: "Alphabet Google stock", meta: "Meta Platforms stock", tsla: "Tesla stock TSLA",
  brk: "Berkshire Hathaway", jpm: "JPMorgan stock", v: "Visa stock", avgo: "Broadcom stock", amd: "AMD stock", nflx: "Netflix stock",
  emaar: "Emaar Properties DFM", dewa: "DEWA shares DFM", salik: "Salik shares", dtc: "Dubai Taxi Company shares", adnoc: "ADNOC shares", fab: "First Abu Dhabi Bank shares", dfm: "Dubai Financial Market index", fed: "Federal Reserve interest rates" };
async function mktFetch(id, ctx) {
  let q = MKT_Q[id]; if (!q) { if (!/^c:[a-z0-9 .&-]{2,40}$/.test(id)) return null; q = id.slice(2) + " stock" }
  const src = "https://news.google.com/rss/search?q=" + encodeURIComponent(q + " when:3d") + "&hl=en-AE&gl=AE&ceid=AE:en", key = new Request("https://mkt.cache/" + encodeURIComponent(q)), cache = caches.default;
  let tx = null; try { const hit = await cache.match(key); if (hit) tx = await hit.text() } catch (e) {}
  if (!tx) { try { const r = await fetch(src, { headers: { "user-agent": "Mozilla/5.0 (WealthPathPlanner news)" } }); if (r.ok) { tx = await r.text(); const put = cache.put(key, new Response(tx, { headers: { "cache-control": "max-age=1200" } })); if (ctx) ctx.waitUntil(put); else await put } } catch (e) {} }
  if (!tx) return null;
  const L = []; for (const m of tx.matchAll(/<item>([\s\S]*?)<\/item>/g)) { const it = m[1], g = re => { const x = it.match(re); return x ? x[1].replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim() : "" };
    const t = g(/<title>([\s\S]*?)<\/title>/), l = g(/<link>([\s\S]*?)<\/link>/), so = g(/<source[^>]*>([\s\S]*?)<\/source>/), d = g(/<pubDate>([\s\S]*?)<\/pubDate>/);
    if (t && /^https:\/\//.test(l)) L.push({ t: t.replace(new RegExp("\\s+-\\s+" + so.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"), "").slice(0, 200), l: l.slice(0, 600), s: so.slice(0, 60), at: Date.parse(d) || 0 }); if (L.length >= 10) break }
  L.sort((a, b) => b.at - a.at); return L;
}
// 🔔 the member's alert settings (which picks buzz their phone), kept with their account token only
async function mktSub(request, env) {
  if (!env.DB) return J({ ok: false }, 503); const db = env.DB; let b = {}; try { b = await request.json() } catch (e) { return J({ ok: false, err: "bad" }, 400) }
  await db.prepare("CREATE TABLE IF NOT EXISTS mktsub (t TEXT PRIMARY KEY, em TEXT, sel TEXT, push TEXT, on1 INTEGER DEFAULT 0, day TEXT, n INTEGER DEFAULT 0, at INTEGER)").run();
  const t = acTok(b.t); if (!t) return J({ ok: false, err: "auth" }, 403); const a = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(t).first(); if (!a) return J({ ok: false, err: "auth" }, 403);
  const cl = v => (Array.isArray(v) ? v : []).map(x => String(x).toLowerCase().slice(0, 42)).filter(x => MKT_Q[x] || /^c:[a-z0-9 .&-]{2,40}$/.test(x)).slice(0, 12).join(",");
  await db.prepare("INSERT INTO mktsub (t, em, sel, push, on1, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(t) DO UPDATE SET em = excluded.em, sel = excluded.sel, push = excluded.push, on1 = excluded.on1, at = excluded.at").bind(t, String(a.em || "").toLowerCase(), cl(b.sel), cl(b.push), b.on ? 1 : 0, Date.now()).run();
  return J({ ok: true });
}
const MKT_BIG = /record high|all-time high|record low|plunge|plummet|crash|soar|surge|skyrocket|tumble|slump|sell-?off|rout|rally|rate cut|rate hike|cuts? (interest )?rates|raises? (interest )?rates|hikes? rates|holds? rates|emergency|halt|bankrupt|default|recall|charges|probe|antitrust|lawsuit|beats? (estimates|expectations|forecasts)|miss(es)? (estimates|expectations)|guidance|downgrade|upgrade|merger|acquir|takeover|buyback|stock split|war\b|sanction|tariff|OPEC|inflation (jumps|surges|cools|eases)|jobs report|payrolls|CEO (resigns|steps down|ousted)/i;
async function mktAlert(env) {
  if (!env.DB) return; const db = env.DB; try { await db.prepare("CREATE TABLE IF NOT EXISTS mktsent (h TEXT PRIMARY KEY, at INTEGER)").run() } catch (e) {}
  let S; try { S = (await db.prepare("SELECT t, em, sel, push, day, n FROM mktsub WHERE on1 = 1 LIMIT 500").all()).results || [] } catch (e) { return } if (!S.length) return;
  const now = Date.now(), day = new Date(now + 4 * 36e5).toISOString().slice(0, 10), keys = await pushInit(db), want = {};
  S.forEach(u => String(u.push || u.sel || "").split(",").filter(Boolean).forEach(id => { (want[id] = want[id] || []).push(u) }));
  for (const id of Object.keys(want).slice(0, 40)) {
    const L = await mktFetch(id, null); if (!L) continue;
    for (const x of L.filter(x => x.at && now - x.at < 90 * 6e4 && MKT_BIG.test(x.t)).slice(0, 2)) {
      let h = 0; for (const c of (id + "|" + x.t.toLowerCase())) h = (h * 33 + c.charCodeAt(0)) >>> 0; const hk = id + ":" + h.toString(36);
      if (await db.prepare("SELECT 1 FROM mktsent WHERE h = ?1").bind(hk).first()) continue; await db.prepare("INSERT OR IGNORE INTO mktsent (h, at) VALUES (?1, ?2)").bind(hk, now).run();
      for (const u of want[id]) { const n = u.day === day ? +u.n || 0 : 0; if (n >= 8) continue; u.day = day; u.n = n + 1;
        const P = await db.prepare("SELECT ep, p256dh, auth FROM pushsub WHERE t = ?1 OR (em != '' AND em = ?2)").bind(u.t, u.em || "").all();
        const payload = JSON.stringify({ title: "📈 " + (MKT_N[id] || id.replace(/^c:/, "").toUpperCase()) + ": big news", body: x.t + (x.s ? " (" + x.s + ")" : ""), tab: "mkt", tag: "mkt-" + hk });
        for (const s0 of (P.results || [])) { try { const st = await pushSend(keys, s0, payload); if (st === 404 || st === 410) await db.prepare("DELETE FROM pushsub WHERE ep = ?1").bind(s0.ep).run() } catch (e) {} }
        await db.prepare("UPDATE mktsub SET day = ?2, n = ?3 WHERE t = ?1").bind(u.t, day, u.n).run() } } }
  await db.prepare("DELETE FROM mktsent WHERE at < ?1").bind(now - 7 * 864e5).run();
}
const MKT_N = { gold: "Gold", silver: "Silver", oil: "Oil", spx: "S&P 500", ndx: "Nasdaq", dji: "Dow Jones", btc: "Bitcoin", eth: "Ethereum", aapl: "Apple", msft: "Microsoft", nvda: "Nvidia", amzn: "Amazon", googl: "Alphabet", meta: "Meta", tsla: "Tesla", brk: "Berkshire", jpm: "JPMorgan", v: "Visa", avgo: "Broadcom", amd: "AMD", nflx: "Netflix", emaar: "Emaar", dewa: "DEWA", salik: "Salik", dtc: "Dubai Taxi", adnoc: "ADNOC", fab: "FAB", dfm: "DFM index", fed: "Fed & rates" };
async function mktNews(url, ctx) {
  const ids = String(url.searchParams.get("q") || "").toLowerCase().split(",").map(x => x.trim()).filter(Boolean).slice(0, 12), out = {};
  await Promise.all(ids.map(async id => { const L = await mktFetch(id, ctx); if (L) out[id] = L.slice(0, 6).map(x => Object.assign(x, { big: MKT_BIG.test(x.t) ? 1 : 0 })) }));
  return new Response(JSON.stringify({ ok: true, at: Date.now(), n: out }), { headers: { "content-type": "application/json", "cache-control": "max-age=300" } });
}
async function pushDue(env) {
  if (!env.DB) return; const db = env.DB; const keys = await pushInit(db), now = Date.now();
  const L = await db.prepare("SELECT rowid AS r, t, em, id, title, body, tab FROM pushq WHERE sent = 0 AND at <= ?1 AND at > ?2 ORDER BY at LIMIT 200").bind(now + 150000, now - 1800000).all();
  for (const q of (L.results || [])) {
    await db.prepare("UPDATE pushq SET sent = 1 WHERE rowid = ?1").bind(q.r).run();
    const S = await db.prepare("SELECT ep, p256dh, auth FROM pushsub WHERE t = ?1 OR (em != '' AND em = ?2)").bind(q.t, q.em || "").all();
    const payload = JSON.stringify({ title: q.title, body: q.body, tab: q.tab, id: q.id, tag: "r-" + q.id });   // id: the tap opens that exact reminder (Sam, 13 Dec 2026)
    for (const s of (S.results || [])) { try { const st = await pushSend(keys, s, payload); if (st === 404 || st === 410) await db.prepare("DELETE FROM pushsub WHERE ep = ?1").bind(s.ep).run(); } catch (e) {} }
  }
  await db.prepare("UPDATE pushq SET sent = 1 WHERE sent = 0 AND at <= ?1").bind(now - 1800000).run();   // too late to be useful: skip
}
async function pushApi(request, env, url) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await plInit(db); await acInit(db); globalThis.__acdb = db; const keys = await pushInit(db);
  if (request.method === "GET") return J({ ok: true, key: keys.pub });
  let b = {}; try { b = await request.json(); } catch (e) { return J({ ok: false, err: "bad" }, 400); }
  if (b.act === "sub") {   // a member's phone/computer said yes to notifications
    const s = b.sub || {}, k = s.keys || {}; if (!/^https:\/\//.test(s.endpoint || "") || !k.p256dh || !k.auth) return J({ ok: false, err: "sub" }, 400);
    const r = acTok(b.t) ? await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(b.t).first() : null;
    await db.prepare("INSERT INTO pushsub (ep, p256dh, auth, t, em, at, fail) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0) ON CONFLICT(ep) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, t = excluded.t, em = excluded.em, at = excluded.at, fail = 0")
      .bind(cut(s.endpoint, 600), cut(k.p256dh, 200), cut(k.auth, 60), acTok(b.t) || "", r ? r.em : "", Date.now()).run();
    return J({ ok: true });
  }
  if (b.act === "unsub") { await db.prepare("DELETE FROM pushsub WHERE ep = ?1").bind(cut(b.ep, 600)).run(); return J({ ok: true }); }
  if (b.act === "test") {   // "Send a test to my phone": a real push from the server to every device on this account (Sam, 12 Dec 2026)
    if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
    const tk = String(b.t), a = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(tk).first(), em = a ? a.em : "";
    const S = await db.prepare("SELECT ep, p256dh, auth FROM pushsub WHERE t = ?1 OR (em != '' AND em = ?2)").bind(tk, em).all(), L = S.results || [];
    const payload = JSON.stringify({ title: "✅ Test: notifications work", body: "This came from the Planner server, so reminders will reach this device even when the app is closed.", tab: "notif", tag: "test" });
    let sent = 0; for (const s2 of L) { try { const st = await pushSend(keys, s2, payload); if (st >= 200 && st < 300) sent++; else if (st === 404 || st === 410) await db.prepare("DELETE FROM pushsub WHERE ep = ?1").bind(s2.ep).run(); } catch (e) {} }
    return J({ ok: true, devices: L.length, sent, kinds: L.map(x => /apple/.test(x.ep) ? "iPhone/iPad/Mac" : /fcm|google/.test(x.ep) ? "Android/Chrome" : /mozilla/.test(x.ep) ? "Firefox" : /windows|notify\.windows/.test(x.ep) ? "Windows/Edge" : "browser") });
  }
  if (b.act === "plan") {   // a member's own reminders for the next 2 days (water, calendar, family…), sent later as notifications even when the app is closed (Sam, 12 Dec 2026)
    if (!(await plValid(b.t))) return J({ ok: false, err: "auth" }, 403);
    const tk = String(b.t), a = await db.prepare("SELECT em FROM acct WHERE t = ?1").bind(tk).first(), em = a ? a.em : "", now = Date.now();
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 80).filter(x => x && +x.at > now - 60000 && +x.at < now + 3 * 864e5 && x.id && x.title);
    await db.prepare("DELETE FROM pushq WHERE t = ?1 AND sent = 0 AND id NOT LIKE 'tm%'").bind(tk).run();   // keep manager requests (team) queued
    for (const x of items) await db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0)")
      .bind(tk, em, cut(x.id, 80), Math.round(+x.at), cut(x.title, 80), cut(x.body || "", 200), /^[a-z]{2,8}$/.test(x.tab || "") ? x.tab : "notif").run();
    await db.prepare("DELETE FROM pushq WHERE sent = 1 AND at < ?1").bind(now - 3 * 864e5).run();
    const n = await db.prepare("SELECT COUNT(*) AS n FROM pushsub WHERE t = ?1 OR (em != '' AND em = ?2)").bind(tk, em).first();
    return J({ ok: true, queued: items.length, devices: n ? n.n : 0 });
  }
  if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
  if (b.act === "count") { const r = await db.prepare("SELECT COUNT(*) AS n FROM pushsub").first(); const L = await db.prepare("SELECT title, at, sent, gone FROM pushlog ORDER BY id DESC LIMIT 5").all(); return J({ ok: true, n: r.n || 0, log: L.results || [] }); }
  if (b.act === "send") {   // the admin page calls this in batches (offset) until done
    const title = cut(b.title, 80), body = cut(b.body, 240), link = /^\/(planner\/)?/.test(b.url || "") ? cut(b.url, 200) : "/planner/";
    if (title.length < 2) return J({ ok: false, err: "title" }, 400);
    let id = +b.id || 0; if (!id) { const ins = await db.prepare("INSERT INTO pushlog (title, body, url, at) VALUES (?1, ?2, ?3, ?4)").bind(title, body, link, new Date().toISOString()).run(); id = ins.meta.last_row_id; }
    const off = Math.max(0, +b.off || 0), L = await db.prepare("SELECT ep, p256dh, auth FROM pushsub ORDER BY at LIMIT 40 OFFSET ?1").bind(off).all(), subs = L.results || [];
    const payload = JSON.stringify({ title, body, url: link, tag: "news-" + id });
    let sent = 0, gone = 0; const dead = [];
    await Promise.all(subs.map(async s => { try { const st = await pushSend(keys, s, payload); if (st >= 200 && st < 300) sent++; else if (st === 404 || st === 410) { gone++; dead.push(s.ep); } } catch (e) {} }));
    for (const ep of dead) await db.prepare("DELETE FROM pushsub WHERE ep = ?1").bind(ep).run();
    await db.prepare("UPDATE pushlog SET sent = sent + ?2, gone = gone + ?3 WHERE id = ?1").bind(id, sent, gone).run();
    return J({ ok: true, id, sent, gone, next: subs.length === 40 ? off + 40 - dead.length : null });
  }
  return J({ ok: false, err: "bad" }, 400);
}

// ---------- Company packages (Sam, 10 Dec 2026) ----------
// A real-estate company buys a package of buyer logins. Its buyers join with the company's link (?c=<id>),
// see the company's name, logo and WhatsApp, and their requests ("Sam can help" / next property) go to the company only.
// Company managers (Planner members whose email Sam adds) see their buyers' name, contact and activity — never money or papers.
const CO_PKGS = [{ id: "starter", name: "Starter", seats: 50, months: 12, price: "" }, { id: "growth", name: "Growth", seats: 200, months: 12, price: "" }, { id: "pro", name: "Pro", seats: 500, months: 12, price: "" }];
let coReady = false;
async function coInit(db) {
  if (coReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS co (id TEXT PRIMARY KEY, name TEXT, short TEXT, wa TEXT, logo TEXT, pkg TEXT, seats INTEGER, until TEXT, active INTEGER DEFAULT 1, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS co_mgr (em TEXT, co TEXT, PRIMARY KEY (em, co))"),
    db.prepare("CREATE TABLE IF NOT EXISTS co_mem (t TEXT PRIMARY KEY, co TEXT, em TEXT, at TEXT)"),
    db.prepare("CREATE INDEX IF NOT EXISTS co_mem_co ON co_mem (co)"),
    db.prepare("CREATE TABLE IF NOT EXISTS co_lead (id INTEGER PRIMARY KEY AUTOINCREMENT, co TEXT, t TEXT, name TEXT, em TEXT, ph TEXT, interest TEXT, msg TEXT, at TEXT, done INTEGER DEFAULT 0)"),
    // company logins (separate from Planner accounts): email + password set with a one-time code from Sam
    db.prepare("CREATE TABLE IF NOT EXISTS co_login (em TEXT PRIMARY KEY, hash TEXT, salt TEXT, code TEXT, code_at INTEGER, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS co_tok (tok TEXT PRIMARY KEY, em TEXT, exp INTEGER)")
  ]);
  coReady = true;
}
const coBrand = (c, used) => ({ id: c.id, name: c.name, short: c.short || c.name, wa: c.wa || "", logo: c.logo || "", full: used != null && used >= c.seats, open: !!c.active && (!c.until || c.until >= new Date().toISOString().slice(0, 10)) });
async function coUsed(db, id) { const r = await db.prepare("SELECT COUNT(*) AS n FROM co_mem WHERE co = ?1").bind(id).first(); return r.n || 0; }
async function coPkgs(db) { const r = await db.prepare("SELECT v FROM conf WHERE k = 'co_pkgs'").first(); try { return r ? JSON.parse(r.v) : CO_PKGS; } catch (e) { return CO_PKGS; } }
async function coCode(db, em) {   // a fresh one-time setup code for a company manager (Sam sends it to them)
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await db.prepare("INSERT INTO co_login (em, code, code_at, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(em) DO UPDATE SET code = excluded.code, code_at = excluded.code_at").bind(em, code, Date.now(), new Date().toISOString()).run();
  return code;
}
function bnClean(B, oldImg) {   // banner lines + image, cleaned (Sam's and companies')
  B = B || {}; const cut2 = (v, n) => String(v == null ? "" : v).slice(0, n);
  const items = (Array.isArray(B.items) ? B.items : []).slice(0, 8).map(x => ({ t: cut2(x && x.t, 160).trim(), u: /^https:\/\//.test((x && x.u) || "") ? String(x.u).slice(0, 400) : "", p: /^[a-z]{2,10}$/.test((x && x.p) || "") ? x.p : "all" })).filter(x => x.t);
  let img = /^data:image\/(jpeg|png|webp);base64,/.test(B.img || "") && B.img.length < 400000 ? B.img : "";
  if (!img && /^\/api\/pl\/bnimg/.test(B.img || "")) img = oldImg || "";
  return { items, img, iu: /^https:\/\//.test(B.iu || "") ? String(B.iu).slice(0, 400) : "", on: B.on === 0 ? 0 : 1, at: new Date().toISOString() };
}
async function coBn(db, id) {   // a company's banner, with the picture as a link
  const r = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("bn_co:" + id).first(); let B = null; try { B = r ? JSON.parse(r.v) : null; } catch (e) {}
  if (B && B.img) B.img = "/api/pl/bnimg?co=" + encodeURIComponent(id) + "&v=" + encodeURIComponent(B.at || "1");
  return B;
}
async function coApi(request, env) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await plInit(db); await acInit(db); await coInit(db); globalThis.__acdb = db;
  const url = new URL(request.url), today = new Date().toISOString().slice(0, 10), nowIso = new Date().toISOString();
  if (request.method === "GET") {   // the join page: who invited me?
    const c = await db.prepare("SELECT * FROM co WHERE id = ?1").bind(cut(url.searchParams.get("c"), 40).toLowerCase()).first();
    return J(c ? { ok: true, co: coBrand(c, await coUsed(db, c.id)) } : { ok: false, err: "nf" });
  }
  let b = {}; try { b = await request.json(); } catch (e) { return J({ ok: false, err: "bad" }, 400); }
  // ----- company login (no Planner account needed) -----
  if (b.act === "mset" || b.act === "mlogin") {
    const em0 = acMail(b.em), pw = String(b.pw || ""); if (!em0) return J({ ok: false, err: "email" });
    const L0 = await db.prepare("SELECT * FROM co_login WHERE em = ?1").bind(em0).first();
    const isMgr = await db.prepare("SELECT 1 AS x FROM co_mgr WHERE em = ?1").bind(em0).first();
    const f = await db.prepare("SELECT n, until FROM acct_fail WHERE em = ?1").bind("co:" + em0).first(); if (f && f.n >= 8 && f.until > Date.now()) return J({ ok: false, err: "wait" });
    const fail = () => db.prepare("INSERT INTO acct_fail (em, n, until) VALUES (?1, 1, ?2) ON CONFLICT(em) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = ?2").bind("co:" + em0, Date.now() + 15 * 60000, Date.now()).run();
    if (!L0 || !isMgr) { await fail(); return J({ ok: false, err: b.act === "mset" ? "code" : "login" }); }   // the same answer as a wrong password: nobody can test which emails are managers (audit L3)
    if (b.act === "mset") {
      if (!L0.code || String(b.code || "").trim() !== L0.code || Date.now() - (+L0.code_at || 0) > 14 * 864e5) { await fail(); return J({ ok: false, err: "code" }); }
      if (pw.length < 8) return J({ ok: false, err: "short" });
      const salt = acHex(crypto.getRandomValues(new Uint8Array(16)));
      await db.prepare("UPDATE co_login SET hash = ?2, salt = ?3, code = NULL WHERE em = ?1").bind(em0, await acHash(pw, salt), salt).run();
    } else if (!L0.hash || !acSame(await acHash(pw, L0.salt), L0.hash)) { await fail(); return J({ ok: false, err: "login" }); }
    await db.prepare("DELETE FROM acct_fail WHERE em = ?1").bind("co:" + em0).run();
    const tok = acHex(crypto.getRandomValues(new Uint8Array(24)));
    await db.prepare("INSERT INTO co_tok (tok, em, exp) VALUES (?1, ?2, ?3)").bind(tok, em0, Date.now() + 90 * 864e5).run();
    const mg = await db.prepare("SELECT co.id, co.name FROM co_mgr JOIN co ON co.id = co_mgr.co WHERE co_mgr.em = ?1").bind(em0).all();
    return J({ ok: true, ct: tok, em: em0, mgr: mg.results || [] });
  }
  let em = "", me = null, t = acTok(b.t), isAdm = false;
  if (b.ct) {   // a company manager signed in with the company login
    const k = await db.prepare("SELECT em, exp FROM co_tok WHERE tok = ?1").bind(cut(b.ct, 80)).first();
    if (!k || k.exp < Date.now()) return J({ ok: false, err: "auth" }, 403);
    em = k.em; t = "";
    if (b.act === "mme") { const mg = await db.prepare("SELECT co.id, co.name FROM co_mgr JOIN co ON co.id = co_mgr.co WHERE co_mgr.em = ?1").bind(em).all(); return J({ ok: true, em, mgr: mg.results || [] }); }
    if (b.act === "mout") { await db.prepare("DELETE FROM co_tok WHERE tok = ?1").bind(cut(b.ct, 80)).run(); return J({ ok: true }); }
    if (!/^(dash|set|leaddone|bnget|bnset)$/.test(b.act || "")) return J({ ok: false, err: "auth" }, 403);
  } else {
    if (!t) return J({ ok: false, err: "auth" }, 403);
    me = await db.prepare("SELECT t, em, name, ph FROM acct WHERE t = ?1").bind(t).first();
    em = me ? me.em : "";
    isAdm = await plIsAdmin(t);
  }
  const mgrOf = async id => isAdm || (!!em && !!(await db.prepare("SELECT 1 AS x FROM co_mgr WHERE em = ?1 AND co = ?2").bind(em, id).first()));
  if (b.act === "me") {
    const m = await db.prepare("SELECT co FROM co_mem WHERE t = ?1").bind(t).first();
    const c = m ? await db.prepare("SELECT * FROM co WHERE id = ?1").bind(m.co).first() : null;
    const mg = em ? await db.prepare("SELECT co.id, co.name FROM co_mgr JOIN co ON co.id = co_mgr.co WHERE co_mgr.em = ?1").bind(em).all() : { results: [] };
    return J({ ok: true, co: c && c.active ? coBrand(c) : null, bn: c && c.active ? await coBn(db, c.id) : null, mgr: mg.results || [] });
  }
  if (b.act === "join") {
    if (!me) return J({ ok: false, err: "auth" }, 403);
    const have = await db.prepare("SELECT co FROM co_mem WHERE t = ?1").bind(t).first(); if (have) return J({ ok: false, err: "already", co: have.co });
    const c = await db.prepare("SELECT * FROM co WHERE id = ?1").bind(cut(b.c, 40).toLowerCase()).first(); if (!c) return J({ ok: false, err: "nf" });
    const used = await coUsed(db, c.id), br = coBrand(c, used);
    if (!br.open) return J({ ok: false, err: "closed" }); if (br.full) return J({ ok: false, err: "full" });
    await db.prepare("INSERT OR IGNORE INTO co_mem (t, co, em, at) VALUES (?1, ?2, ?3, ?4)").bind(t, c.id, em, nowIso).run();
    return J({ ok: true, co: coBrand(c) });
  }
  if (b.act === "lead") {   // a request from a company's buyer goes to that company only
    const m = await db.prepare("SELECT co FROM co_mem WHERE t = ?1").bind(t).first(); if (!m) return J({ ok: false, err: "nf" });
    await db.prepare("INSERT INTO co_lead (co, t, name, em, ph, interest, msg, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)")
      .bind(m.co, t, cut(me && me.name, 80), em, cut(b.ph || (me && me.ph), 40), cut(b.interest, 120), String(b.msg || "").slice(0, 1500), nowIso).run();
    try {   // ping the company's managers on their phones
      const keys = await pushInit(db), subs = await db.prepare("SELECT p.ep, p.p256dh, p.auth FROM pushsub p JOIN co_mgr g ON g.em = p.em WHERE g.co = ?1").bind(m.co).all();
      const payload = JSON.stringify({ title: "🔔 New request: " + cut(b.interest, 60), body: cut(me && me.name, 60) + " · " + cut(b.ph || (me && me.ph), 30), url: "/planner/?go=co", tag: "lead" });
      await Promise.all((subs.results || []).slice(0, 20).map(s => pushSend(keys, s, payload).catch(() => 0)));
    } catch (e) {}
    return J({ ok: true });
  }
  if (b.act === "dash") {   // the company manager's view: seats, buyers (contact + activity only) and requests
    const id = cut(b.c, 40).toLowerCase(); if (!(await mgrOf(id))) return J({ ok: false, err: "auth" }, 403);
    const c = await db.prepare("SELECT * FROM co WHERE id = ?1").bind(id).first(); if (!c) return J({ ok: false, err: "nf" });
    const mem = await db.prepare("SELECT m.at AS joined, a.name, a.em, a.ph, a.lvl, a.stage, a.upd FROM co_mem m LEFT JOIN acct a ON a.t = m.t WHERE m.co = ?1 ORDER BY m.at DESC LIMIT 1000").bind(id).all();
    const leads = await db.prepare("SELECT id, name, em, ph, interest, msg, at, done FROM co_lead WHERE co = ?1 ORDER BY id DESC LIMIT 200").bind(id).all();
    const mgrs = await db.prepare("SELECT em FROM co_mgr WHERE co = ?1").bind(id).all();
    return J({ ok: true, co: { ...coBrand(c), seats: c.seats, until: c.until, pkg: c.pkg }, used: (mem.results || []).length, members: mem.results || [], leads: leads.results || [], mgrs: (mgrs.results || []).map(x => x.em) });
  }
  if (b.act === "set") {   // a manager changes the name, short name, WhatsApp or logo their buyers see
    const id = cut(b.c, 40).toLowerCase(); if (!(await mgrOf(id))) return J({ ok: false, err: "auth" }, 403);
    const wa = String(b.wa || "").replace(/\D/g, ""), logo = /^data:image\/(png|jpeg|webp);base64,/.test(b.logo || "") && b.logo.length < 120000 ? b.logo : null;
    const setLogo = logo !== null || b.logo === "", args = [id, cut(b.name, 80), cut(b.short || b.name, 30), /^\d{8,15}$/.test(wa) ? wa : ""];
    if (cut(b.name, 80).length < 2) return J({ ok: false, err: "name" }, 400);
    await db.prepare("UPDATE co SET name = ?2, short = ?3, wa = ?4" + (setLogo ? ", logo = ?5" : "") + " WHERE id = ?1").bind(...(setLogo ? args.concat([logo || ""]) : args)).run();
    return J({ ok: true });
  }
  if (b.act === "bnget") { const id = cut(b.c, 40).toLowerCase(); if (!(await mgrOf(id))) return J({ ok: false, err: "auth" }, 403); return J({ ok: true, bn: await coBn(db, id) }); }
  if (b.act === "bnset") {   // a company admin's banner: only their company's members see it (Sam, 10 Dec 2026)
    const id = cut(b.c, 40).toLowerCase(); if (!(await mgrOf(id))) return J({ ok: false, err: "auth" }, 403);
    const old = await db.prepare("SELECT v FROM conf WHERE k = ?1").bind("bn_co:" + id).first(); let oi = ""; try { oi = old ? (JSON.parse(old.v).img || "") : ""; } catch (e) {}
    await db.prepare("INSERT INTO conf (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind("bn_co:" + id, JSON.stringify(bnClean(b.bn, oi))).run();
    return J({ ok: true, bn: await coBn(db, id) });
  }
  if (b.act === "leaddone") { const id = cut(b.c, 40).toLowerCase(); if (!(await mgrOf(id))) return J({ ok: false, err: "auth" }, 403); await db.prepare("UPDATE co_lead SET done = ?3 WHERE id = ?1 AND co = ?2").bind(+b.id || 0, id, b.done ? 1 : 0).run(); return J({ ok: true }); }
  // ----- Sam only -----
  if (!isAdm) return J({ ok: false, err: "auth" }, 403);
  if (b.act === "pkgs") { if (Array.isArray(b.pkgs)) await db.prepare("INSERT INTO conf (k, v) VALUES ('co_pkgs', ?1) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(b.pkgs.slice(0, 6).map(p => ({ id: cut(p.id, 20), name: cut(p.name, 30), seats: Math.max(1, Math.min(100000, +p.seats || 1)), months: Math.max(1, Math.min(60, +p.months || 12)), price: cut(p.price, 30) })))).run(); return J({ ok: true, pkgs: await coPkgs(db) }); }
  if (b.act === "list") {
    const L = await db.prepare("SELECT c.id, c.name, c.pkg, c.seats, c.until, c.active, c.wa, (SELECT COUNT(*) FROM co_mem m WHERE m.co = c.id) AS used, (SELECT COUNT(*) FROM co_lead l WHERE l.co = c.id) AS leads, (SELECT GROUP_CONCAT(em, ', ') FROM co_mgr g WHERE g.co = c.id) AS mgrs FROM co c ORDER BY c.at DESC").all();
    const lg = await db.prepare("SELECT g.co, g.em, l.code, l.hash IS NOT NULL AS ready FROM co_mgr g LEFT JOIN co_login l ON l.em = g.em").all();
    const by = {}; for (const r of (lg.results || [])) (by[r.co] = by[r.co] || []).push({ em: r.em, code: r.ready ? "" : (r.code || ""), ready: !!r.ready });
    return J({ ok: true, list: (L.results || []).map(x => ({ ...x, logins: by[x.id] || [] })), pkgs: await coPkgs(db) });
  }
  if (b.act === "mcode") { const m = acMail(b.em); if (!m) return J({ ok: false, err: "email" }); return J({ ok: true, code: await coCode(db, m) }); }   // new setup / reset code
  if (b.act === "create" || b.act === "update") {
    const pk = (await coPkgs(db)).filter(p => p.id === b.pkg)[0];
    let id = cut(b.c, 40).toLowerCase();
    if (b.act === "create") {
      const name = cut(b.name, 80); if (name.length < 2) return J({ ok: false, err: "name" }, 400);
      id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "co"; let n = 1, base = id;
      while (await db.prepare("SELECT 1 AS x FROM co WHERE id = ?1").bind(id).first()) id = base + "-" + (++n);
      const until = new Date(Date.now() + (pk ? pk.months : 12) * 30.44 * 864e5).toISOString().slice(0, 10);
      await db.prepare("INSERT INTO co (id, name, short, wa, logo, pkg, seats, until, active, at) VALUES (?1, ?2, ?3, ?4, '', ?5, ?6, ?7, 1, ?8)")
        .bind(id, name, cut(b.short || name, 30), String(b.wa || "").replace(/\D/g, "").slice(0, 15), pk ? pk.id : "custom", pk ? pk.seats : Math.max(1, +b.seats || 50), until, nowIso).run();
    } else {
      const c = await db.prepare("SELECT * FROM co WHERE id = ?1").bind(id).first(); if (!c) return J({ ok: false, err: "nf" });
      if (pk) await db.prepare("UPDATE co SET pkg = ?2, seats = ?3 WHERE id = ?1").bind(id, pk.id, pk.seats).run();
      if (b.seats) await db.prepare("UPDATE co SET seats = ?2 WHERE id = ?1").bind(id, Math.max(1, +b.seats)).run();
      if (/^\d{4}-\d{2}-\d{2}$/.test(b.until || "")) await db.prepare("UPDATE co SET until = ?2 WHERE id = ?1").bind(id, b.until).run();
      if (b.active === 0 || b.active === 1) await db.prepare("UPDATE co SET active = ?2 WHERE id = ?1").bind(id, b.active).run();
      if (b.rmMgr) await db.prepare("DELETE FROM co_mgr WHERE em = ?1 AND co = ?2").bind(acMail(b.rmMgr), id).run();
    }
    for (const m of String(b.mgr || "").split(/[\s,;]+/).map(acMail).filter(Boolean)) { await db.prepare("INSERT OR IGNORE INTO co_mgr (em, co) VALUES (?1, ?2)").bind(m, id).run(); const lg = await db.prepare("SELECT hash FROM co_login WHERE em = ?1").bind(m).first(); if (!lg || !lg.hash) await coCode(db, m); }
    return J({ ok: true, id });
  }
  return J({ ok: false, err: "bad" }, 400);
}

// ---------- 👫 Household: two members share their money view (Sam, 18 Dec 2026: "like Monarch") ----------
// One member makes an invite code; the partner sees exactly what is shared and taps Accept. Each phone sends only the summary its owner
// chose to share (spending by category, budgets, bills, optionally net worth). Either one can stop sharing at any time: both summaries
// are deleted at once. Nobody else, Sam included, sees them in the app.
let hhReady = false;
async function hhInit(db) {
  if (hhReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS hh (id TEXT PRIMARY KEY, a TEXT, an TEXT, b TEXT, bn TEXT, code TEXT UNIQUE, at TEXT)"),
    db.prepare("CREATE INDEX IF NOT EXISTS hh_a ON hh (a)"),
    db.prepare("CREATE INDEX IF NOT EXISTS hh_b ON hh (b)"),
    db.prepare("CREATE TABLE IF NOT EXISTS hh_snap (t TEXT PRIMARY KEY, hh TEXT, snap TEXT, at TEXT)")
  ]);
  hhReady = true;
}
async function hhApi(request, env) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await plInit(db); await acInit(db); await hhInit(db); globalThis.__acdb = db;
  let b = {}; try { b = await request.json(); } catch (e) { return J({ ok: false, err: "bad" }, 400); }
  const t = acTok(b.t); if (!t) return J({ ok: false, err: "auth" }, 403);
  const me = await db.prepare("SELECT t, em, name FROM acct WHERE t = ?1").bind(t).first();
  if (!me) return J({ ok: false, err: "auth" }, 403);
  const now = new Date().toISOString(), myName = cut(me.name || String(me.em || "").split("@")[0] || "Member", 60);
  const mine = () => db.prepare("SELECT * FROM hh WHERE a = ?1 OR b = ?1").bind(t).first();
  const a = b.act;
  if (a === "mine") {
    const h = await mine(); if (!h) return J({ ok: true, hh: null });
    const partner = h.a === t ? h.b : h.a, pn = h.a === t ? h.bn : h.an;
    const mys = await db.prepare("SELECT at FROM hh_snap WHERE t = ?1").bind(t).first();
    let ps = null; if (partner) { const r = await db.prepare("SELECT snap, at FROM hh_snap WHERE t = ?1 AND hh = ?2").bind(partner, h.id).first(); if (r) ps = { snap: tmJ(r.snap), at: r.at }; }
    return J({ ok: true, hh: { id: h.id, on: !!(h.a && h.b), code: h.a === t && !h.b ? h.code : null, pn: pn || null, mine: mys ? mys.at : null, partner: ps } });
  }
  if (a === "invite") {
    const h = await mine(); if (h && h.a && h.b) return J({ ok: false, err: "already" });
    if (h) return J({ ok: true, code: h.code });
    const id = "H" + tmId(10), code = tmId(4) + "-" + tmId(4);
    await db.prepare("INSERT INTO hh (id, a, an, b, bn, code, at) VALUES (?1, ?2, ?3, NULL, NULL, ?4, ?5)").bind(id, t, myName, code, now).run();
    return J({ ok: true, code });
  }
  if (a === "peek") {
    if (!(await peekOk(db, t))) return J({ ok: false, err: "wait" }, 429);
    const h = await db.prepare("SELECT an, b FROM hh WHERE code = ?1").bind(cut(b.code, 12).toUpperCase()).first();
    return J(h && !h.b ? { ok: true, name: h.an } : { ok: false, err: "nf" });
  }
  if (a === "join") {
    if (!(await peekOk(db, t))) return J({ ok: false, err: "wait" }, 429);
    const h = await db.prepare("SELECT * FROM hh WHERE code = ?1").bind(cut(b.code, 12).toUpperCase()).first(); if (!h || h.b) return J({ ok: false, err: "nf" });
    if (h.a === t) return J({ ok: false, err: "self" });
    const have = await mine(); if (have && have.a && have.b) return J({ ok: false, err: "already" });
    if (have) await db.batch([db.prepare("DELETE FROM hh WHERE id = ?1").bind(have.id), db.prepare("DELETE FROM hh_snap WHERE hh = ?1").bind(have.id)]);   // their own unused invite goes
    await db.prepare("UPDATE hh SET b = ?2, bn = ?3, code = ?4 WHERE id = ?1").bind(h.id, t, myName, "X" + tmId(11)).run();
    return J({ ok: true, pn: h.an });
  }
  if (a === "snap") {
    const h = await mine(); if (!h || !(h.a && h.b)) return J({ ok: false, err: "nf" });
    const s = JSON.stringify(b.snap || {}); if (s.length > 120000) return J({ ok: false, err: "big" });
    await db.prepare("INSERT INTO hh_snap (t, hh, snap, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(t) DO UPDATE SET hh = excluded.hh, snap = excluded.snap, at = excluded.at").bind(t, h.id, s, now).run();
    return J({ ok: true, at: now });
  }
  if (a === "leave") {   // either partner stops: the link and both shared summaries are deleted
    const h = await mine(); if (!h) return J({ ok: true });
    await db.batch([db.prepare("DELETE FROM hh WHERE id = ?1").bind(h.id), db.prepare("DELETE FROM hh_snap WHERE hh = ?1").bind(h.id), db.prepare("DELETE FROM hh_snap WHERE t = ?1").bind(t)]);
    return J({ ok: true });
  }
  return J({ ok: false, err: "bad" }, 400);
}

// ---------- 🧭 Manager Command Centre: teams (Sam, 17 Dec 2026; his unified blueprint, Part III) ----------
// A manager makes a team and shares its code; an agent sees exactly what is shared and taps Accept, and can leave any time.
// Each agent's Planner sends a limited summary of their Lead to Deal work: client NAME and stage only (never phone or email),
// follow-ups, EOIs, deals and commission status. Personal goals, spending and wealth never leave the agent's phone.
// Managers can request updates, assign follow-ups, coach and escalate; every action is kept (audit). Managers can't mark money paid.
let tmReady = false;
async function tmInit(db) {
  if (tmReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS team (id TEXT PRIMARY KEY, name TEXT, owner TEXT, oname TEXT, code TEXT UNIQUE, cfg TEXT, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS team_mem (mid TEXT PRIMARY KEY, team TEXT, t TEXT, name TEXT, role TEXT, test INTEGER DEFAULT 0, snap TEXT, snap_at TEXT, at TEXT, UNIQUE (team, t))"),
    db.prepare("CREATE INDEX IF NOT EXISTS team_mem_t ON team_mem (t)"),
    db.prepare("CREATE TABLE IF NOT EXISTS team_act (id INTEGER PRIMARY KEY AUTOINCREMENT, team TEXT, mid TEXT, kind TEXT, text TEXT, ref TEXT, due TEXT, st TEXT DEFAULT 'open', note TEXT, at TEXT, upd TEXT)"),
    db.prepare("CREATE INDEX IF NOT EXISTS team_act_mid ON team_act (mid, st)"),
    db.prepare("CREATE TABLE IF NOT EXISTS team_log (id INTEGER PRIMARY KEY AUTOINCREMENT, team TEXT, who TEXT, what TEXT, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS pushq (t TEXT, em TEXT, id TEXT, at INTEGER, title TEXT, body TEXT, tab TEXT, sent INTEGER DEFAULT 0, PRIMARY KEY (t, id, at))")
  ]);
  tmReady = true;
}
const tmId = (n) => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = crypto.getRandomValues(new Uint8Array(n)); let s = ""; for (const x of r) s += A[x % A.length]; return s; };
const tmJ = (s) => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
async function teamApi(request, env) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await plInit(db); await acInit(db); await tmInit(db); globalThis.__acdb = db;
  let b = {}; try { b = await request.json(); } catch (e) { return J({ ok: false, err: "bad" }, 400); }
  const t = acTok(b.t); if (!t) return J({ ok: false, err: "auth" }, 403);
  const me = await db.prepare("SELECT t, em, name FROM acct WHERE t = ?1").bind(t).first();
  if (!me) return J({ ok: false, err: "auth" }, 403);
  const now = new Date().toISOString(), myName = cut(me.name || String(me.em || "").split("@")[0] || "Member", 60);
  const log = (team, what) => db.prepare("INSERT INTO team_log (team, who, what, at) VALUES (?1, ?2, ?3, ?4)").bind(team, myName, cut(what, 300), now).run();
  const own = async (id) => { const tm = await db.prepare("SELECT * FROM team WHERE id = ?1").bind(cut(id, 20)).first(); if (!tm) return null; if (tm.owner === t) return tm; return null; };
  const a = b.act;
  if (a === "mine") {
    const T = await db.prepare("SELECT id, name, code, at, (SELECT COUNT(*) FROM team_mem m WHERE m.team = team.id) AS n FROM team WHERE owner = ?1 ORDER BY at").bind(t).all();
    const M = await db.prepare("SELECT m.mid, m.team, m.role, m.snap_at, tm.name, tm.oname FROM team_mem m JOIN team tm ON tm.id = m.team WHERE m.t = ?1").bind(t).all();
    return J({ ok: true, teams: T.results || [], member: M.results || [], admin: await plIsAdmin(t) });
  }
  if (a === "create") {
    const n = await db.prepare("SELECT COUNT(*) AS n FROM team WHERE owner = ?1").bind(t).first(); if (n.n >= 5) return J({ ok: false, err: "max" });
    const id = "T" + tmId(9), code = tmId(4) + "-" + tmId(4), name = cut(b.name, 60) || myName + "'s team";
    await db.prepare("INSERT INTO team (id, name, owner, oname, code, cfg, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)").bind(id, name, t, myName, code, "{}", now).run();
    await log(id, "Team created");
    return J({ ok: true, team: { id, name, code, n: 0 } });
  }
  if (a === "peek") {
    if (!(await peekOk(db, t))) return J({ ok: false, err: "wait" }, 429);
    const tm = await db.prepare("SELECT id, name, oname FROM team WHERE code = ?1").bind(cut(b.code, 12).toUpperCase()).first();
    return J(tm ? { ok: true, name: tm.name, oname: tm.oname } : { ok: false, err: "nf" });
  }
  if (a === "join") {
    if (!(await peekOk(db, t))) return J({ ok: false, err: "wait" }, 429);
    const tm = await db.prepare("SELECT * FROM team WHERE code = ?1").bind(cut(b.code, 12).toUpperCase()).first(); if (!tm) return J({ ok: false, err: "nf" });
    if (tm.owner === t) return J({ ok: false, err: "self" });
    const have = await db.prepare("SELECT mid, team FROM team_mem WHERE t = ?1").bind(t).first(); if (have && have.team !== tm.id) return J({ ok: false, err: "already" });
    const c = await db.prepare("SELECT COUNT(*) AS n FROM team_mem WHERE team = ?1").bind(tm.id).first(); if (c.n >= 300) return J({ ok: false, err: "full" });
    const mid = have ? have.mid : "M" + tmId(10), role = b.role === "dev" ? "dev" : "broker";
    await db.prepare("INSERT INTO team_mem (mid, team, t, name, role, test, at) VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6) ON CONFLICT(mid) DO UPDATE SET role = excluded.role, name = excluded.name").bind(mid, tm.id, t, myName, role, now).run();
    await log(tm.id, myName + " joined (accepted what is shared)");
    return J({ ok: true, mid, team: { id: tm.id, name: tm.name, oname: tm.oname } });
  }
  if (a === "leave") {
    const m = await db.prepare("SELECT mid, team FROM team_mem WHERE t = ?1").bind(t).first(); if (!m) return J({ ok: true });
    await db.batch([db.prepare("DELETE FROM team_mem WHERE mid = ?1").bind(m.mid), db.prepare("UPDATE team_act SET st = 'closed', upd = ?2 WHERE mid = ?1 AND st IN ('open','ack')").bind(m.mid, now)]);
    await log(m.team, myName + " left the team; their shared summary was deleted");
    return J({ ok: true });
  }
  if (a === "snap") {   // the agent's own summary, made on their phone
    const m = await db.prepare("SELECT mid FROM team_mem WHERE t = ?1").bind(t).first(); if (!m) return J({ ok: false, err: "nf" });
    const s = JSON.stringify(b.snap || {}); if (s.length > 250000) return J({ ok: false, err: "big" });
    await db.prepare("UPDATE team_mem SET snap = ?2, snap_at = ?3, name = ?4 WHERE mid = ?1").bind(m.mid, s, now, myName).run();
    return J({ ok: true, at: now });
  }
  if (a === "inbox") {   // what the manager asked this agent
    const m = await db.prepare("SELECT m.mid, tm.name, tm.oname FROM team_mem m JOIN team tm ON tm.id = m.team WHERE m.t = ?1").bind(t).first(); if (!m) return J({ ok: true, items: [] });
    const L = await db.prepare("SELECT id, kind, text, ref, due, st, note, at FROM team_act WHERE mid = ?1 AND kind != 'dismiss' AND st IN ('open','ack') ORDER BY id DESC LIMIT 50").bind(m.mid).all();
    return J({ ok: true, items: L.results || [], team: m.name, oname: m.oname });
  }
  if (a === "actset") {
    const x = await db.prepare("SELECT a.*, m.t AS mt, tm.owner FROM team_act a LEFT JOIN team_mem m ON m.mid = a.mid JOIN team tm ON tm.id = a.team WHERE a.id = ?1").bind(+b.id || 0).first();
    if (!x) return J({ ok: false, err: "nf" });
    const st = String(b.st || ""), isMgr = x.owner === t, isAgent = x.mt === t;
    if (!((isMgr && /^(done|dismissed|open)$/.test(st)) || (isAgent && /^(ack|done)$/.test(st)))) return J({ ok: false, err: "auth" }, 403);
    await db.prepare("UPDATE team_act SET st = ?2, note = ?3, upd = ?4 WHERE id = ?1").bind(x.id, st, cut(b.note, 500) || x.note || "", now).run();
    await log(x.team, myName + " set request #" + x.id + " to " + st);
    return J({ ok: true });
  }
  // ----- manager only from here -----
  const tm = await own(b.team); if (!tm) return J({ ok: false, err: "auth" }, 403);
  if (a === "board") {
    const M = await db.prepare("SELECT mid, name, role, test, snap, snap_at, at FROM team_mem WHERE team = ?1 ORDER BY name LIMIT 300").bind(tm.id).all();
    const A = await db.prepare("SELECT id, mid, kind, text, ref, due, st, note, at, upd FROM team_act WHERE team = ?1 ORDER BY id DESC LIMIT 500").bind(tm.id).all();
    const G = await db.prepare("SELECT who, what, at FROM team_log WHERE team = ?1 ORDER BY id DESC LIMIT 60").bind(tm.id).all();
    return J({ ok: true, team: { id: tm.id, name: tm.name, code: tm.code, cfg: tmJ(tm.cfg) || {} }, members: (M.results || []).map(m => ({ mid: m.mid, name: m.name, role: m.role, test: m.test, at: m.at, snap_at: m.snap_at, snap: tmJ(m.snap) })), acts: A.results || [], log: G.results || [], admin: await plIsAdmin(t) });
  }
  if (a === "act") {   // request update · assign follow-up · coaching · escalate · finance task · dismiss an alert
    const kind = String(b.kind || ""); if (!/^(upd|task|coach|esc|fin|dismiss)$/.test(kind)) return J({ ok: false, err: "bad" });
    let m = null; if (b.mid) { m = await db.prepare("SELECT mid, t, test, name FROM team_mem WHERE mid = ?1 AND team = ?2").bind(cut(b.mid, 20), tm.id).first(); if (!m) return J({ ok: false, err: "nf" }); }
    const r = await db.prepare("INSERT INTO team_act (team, mid, kind, text, ref, due, st, at, upd) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)").bind(tm.id, m ? m.mid : "", kind, cut(b.text, 600), cut(b.ref, 120), cut(b.due, 10), kind === "dismiss" ? "dismissed" : "open", now).run();
    const id = r.meta && r.meta.last_row_id;
    if (m && !m.test && kind !== "dismiss" && kind !== "fin") {   // the agent hears about it on their phone (their manager's words, no client contact details)
      const T = { upd: "📝 Your manager asks for an update", task: "⏰ New follow-up from your manager", coach: "🎯 Coaching from your manager", esc: "🚨 Your manager escalated a case" }[kind];
      try { await db.prepare("INSERT OR IGNORE INTO pushq (t, em, id, at, title, body, tab, sent) VALUES (?1, '', ?2, ?3, ?4, ?5, 'port', 0)").bind(m.t, "tm" + id, Date.now(), T, cut(b.text, 160)).run(); } catch (e) {}
    }
    await log(tm.id, ({ upd: "Requested an update", task: "Assigned a follow-up", coach: "Booked coaching", esc: "Escalated", fin: "Raised a finance task", dismiss: "Dismissed an alert" })[kind] + (m ? " from " + m.name : "") + (b.text ? ": " + cut(b.text, 80) : ""));
    return J({ ok: true, id });
  }
  if (a === "cfg") {
    const c = JSON.stringify(b.cfg || {}); if (c.length > 20000) return J({ ok: false, err: "big" });
    await db.prepare("UPDATE team SET cfg = ?2, name = ?3 WHERE id = ?1").bind(tm.id, c, cut(b.name, 60) || tm.name).run();
    await log(tm.id, "Changed team settings / targets");
    return J({ ok: true });
  }
  if (a === "remove") {
    const m = await db.prepare("SELECT mid, name FROM team_mem WHERE mid = ?1 AND team = ?2").bind(cut(b.mid, 20), tm.id).first(); if (!m) return J({ ok: false, err: "nf" });
    await db.batch([db.prepare("DELETE FROM team_mem WHERE mid = ?1").bind(m.mid), db.prepare("UPDATE team_act SET st = 'closed', upd = ?2 WHERE mid = ?1 AND st IN ('open','ack')").bind(m.mid, now)]);
    await log(tm.id, "Removed " + m.name + " (reason: " + (cut(b.why, 120) || "none given") + ")");
    return J({ ok: true });
  }
  if (a === "newcode") { const code = tmId(4) + "-" + tmId(4); await db.prepare("UPDATE team SET code = ?2 WHERE id = ?1").bind(tm.id, code).run(); await log(tm.id, "Made a new team code (the old one stops working)"); return J({ ok: true, code }); }
  if (a === "testadd" || a === "testclear") {   // 🧪 sample agents + dummy leads so a manager can see every chart before adding real agents; marked SAMPLE, removable in one tap (Sam, 17 Dec 2026)
    if (a === "testclear") { await db.batch([db.prepare("DELETE FROM team_act WHERE mid IN (SELECT mid FROM team_mem WHERE team = ?1 AND test = 1)").bind(tm.id), db.prepare("DELETE FROM team_mem WHERE team = ?1 AND test = 1").bind(tm.id)]); await log(tm.id, "Removed the sample data"); return J({ ok: true }); }
    const have = await db.prepare("SELECT COUNT(*) AS n FROM team_mem WHERE team = ?1 AND test = 1").bind(tm.id).first(); const L = (Array.isArray(b.agents) ? b.agents : []).slice(0, Math.max(0, 60 - (have.n || 0))); let n = 0;
    for (const x of L) { const s = JSON.stringify(x.snap || {}); if (s.length > 250000) continue; await db.prepare("INSERT INTO team_mem (mid, team, t, name, role, test, snap, snap_at, at) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?7)").bind("M" + tmId(10), tm.id, "test-" + tmId(16), cut(x.name, 60), x.role === "dev" ? "dev" : "broker", s, cut(x.at, 30) || now).run(); n++; }
    await log(tm.id, "Added " + n + " sample agents"); return J({ ok: true, n });
  }
  if (a === "del") { await db.batch([db.prepare("DELETE FROM team_act WHERE team = ?1").bind(tm.id), db.prepare("DELETE FROM team_mem WHERE team = ?1").bind(tm.id), db.prepare("DELETE FROM team WHERE id = ?1").bind(tm.id)]); return J({ ok: true }); }
  return J({ ok: false, err: "bad" }, 400);
}
