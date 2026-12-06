// Small router in front of the static site.
// agents.samsuryarealty.com  -> the Agent Pro portal lives at its root (the rest of the site works as usual).
// samsuryarealty.com/agent/  -> moves to the agent domain once AGENT_HOST is set in wrangler.jsonc.
export default {
  async fetch(request, env) {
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
    if (p.startsWith("/api/pl/")) return plApi(request, env, url);
    if (p === "/api/ics") {
      const k = (url.searchParams.get("k") || "").replace(/[^a-f0-9]/gi, "").slice(0, 40);
      const r = await fetch("https://script.google.com/macros/s/AKfycbzL_iF14unTfwziL1wRoB7uFWhXynmWX99ffPtOLHN6qG9yRkqJ-NZNSq9sX7feOTvH/exec?a=pl_ics&k=" + k, { redirect: "follow" });
      return new Response(await r.text(), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "max-age=900" } });
    }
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
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function plInit(db) {
  if (plReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS challenge (uid TEXT, ym TEXT, cid TEXT, days INTEGER DEFAULT 0, last TEXT, name TEXT, PRIMARY KEY (uid, ym))"),
    db.prepare("CREATE TABLE IF NOT EXISTS wins (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, name TEXT, text TEXT, at TEXT, ok INTEGER DEFAULT 0)"),
    db.prepare("CREATE TABLE IF NOT EXISTS buddies (uid TEXT PRIMARY KEY, name TEXT, lv INTEGER, goal TEXT, job TEXT, em TEXT, at TEXT, wants TEXT)")
  ]);
  plReady = true;
}
async function plIsAdmin(t) {
  t = cut(t, 80); if (!t) return false;
  const c = plAdm.get(t); if (c && c.exp > Date.now()) return c.ok;
  let ok = false;
  try { const r = await fetch(PL_API, { method: "POST", body: new URLSearchParams({ a: "pl_load", t }), redirect: "follow" }); const j = await r.json(); ok = !!(j && j.ok && j.s && j.s.admin); } catch (e) {}
  plAdm.set(t, { ok, exp: Date.now() + 10 * 60 * 1000 }); return ok;
}
async function plApi(request, env, url) {
  if (!env.DB) return J({ ok: false, err: "no-db" }, 503);
  const db = env.DB; await plInit(db);
  const route = url.pathname.slice(8), now = new Date().toISOString(), today = now.slice(0, 10);
  let b = {}; if (request.method === "POST") { try { b = await request.json(); } catch (e) { return J({ ok: false, err: "bad" }, 400); } }
  // monthly challenge: join / tick a day, and the live count
  if (route === "ch") {
    const ym = cut(url.searchParams.get("ym") || b.ym || today.slice(0, 7), 7);
    if (request.method === "POST") {
      if (!okId(b.uid)) return J({ ok: false, err: "id" }, 400);
      await db.prepare("INSERT INTO challenge (uid, ym, cid, days, last, name) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(uid, ym) DO UPDATE SET days = excluded.days, last = excluded.last, cid = excluded.cid, name = excluded.name")
        .bind(b.uid, ym, cut(b.cid, 20), Math.max(0, Math.min(31, +b.days || 0)), b.today ? today : cut(b.last, 10), cut(b.name, 20)).run();
    }
    const r = await db.prepare("SELECT COUNT(*) AS joined, SUM(CASE WHEN last = ?2 THEN 1 ELSE 0 END) AS today, SUM(CASE WHEN days >= 20 THEN 1 ELSE 0 END) AS done FROM challenge WHERE ym = ?1").bind(ym, today).first();
    return J({ ok: true, joined: r.joined || 0, today: r.today || 0, done: r.done || 0 });
  }
  // wins wall: members post, Sam approves, everyone sees approved wins (first name only)
  if (route === "wins") {
    if (request.method === "POST") {
      if (b.act === "approve" || b.act === "delete") {
        if (!(await plIsAdmin(b.t))) return J({ ok: false, err: "auth" }, 403);
        if (b.act === "approve") await db.prepare("UPDATE wins SET ok = 1 WHERE id = ?1").bind(+b.id || 0).run();
        else await db.prepare("DELETE FROM wins WHERE id = ?1").bind(+b.id || 0).run();
        return J({ ok: true });
      }
      if (!okId(b.uid)) return J({ ok: false, err: "id" }, 400);
      const text = cut(b.text, 200); if (text.length < 3) return J({ ok: false, err: "short" }, 400);
      const n = await db.prepare("SELECT COUNT(*) AS n FROM wins WHERE uid = ?1 AND at > ?2").bind(b.uid, new Date(Date.now() - 864e5).toISOString()).first();
      if ((n.n || 0) >= 3) return J({ ok: false, err: "limit" }, 429);
      await db.prepare("INSERT INTO wins (uid, name, text, at, ok) VALUES (?1, ?2, ?3, ?4, 0)").bind(b.uid, cut(b.name, 20).split(" ")[0], text, now).run();
      return J({ ok: true, pending: true });
    }
    if (url.searchParams.get("all") === "1") {
      if (!(await plIsAdmin(url.searchParams.get("t")))) return J({ ok: false, err: "auth" }, 403);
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
      if (b.off) { await db.prepare("DELETE FROM buddies WHERE uid = ?1").bind(b.uid).run(); return J({ ok: true }); }
      await db.prepare("INSERT INTO buddies (uid, name, lv, goal, job, em, at, wants) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT(uid) DO UPDATE SET name = excluded.name, lv = excluded.lv, goal = excluded.goal, job = excluded.job, em = excluded.em, at = excluded.at, wants = COALESCE(excluded.wants, buddies.wants)")
        .bind(b.uid, cut(b.name, 20).split(" ")[0], Math.max(0, Math.min(7, +b.lv || 0)), cut(b.goal, 80), cut(b.job, 40), cut(b.em, 80), now, b.wants ? cut(b.wants, 40) : null).run();
      return J({ ok: true });
    }
    if (url.searchParams.get("all") === "1") {
      if (!(await plIsAdmin(url.searchParams.get("t")))) return J({ ok: false, err: "auth" }, 403);
      const r = await db.prepare("SELECT * FROM buddies ORDER BY at DESC LIMIT 300").all();
      return J({ ok: true, buddies: r.results });
    }
    const r = await db.prepare("SELECT uid, name, lv, goal, job FROM buddies ORDER BY at DESC LIMIT 60").all();
    return J({ ok: true, buddies: r.results });
  }
  // admin overview: counts for this month
  if (route === "admin") {
    if (!(await plIsAdmin(url.searchParams.get("t")))) return J({ ok: false, err: "auth" }, 403);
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
