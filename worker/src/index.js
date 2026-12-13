/*
 * Visit tracker for masanbat12.github.io: a Cloudflare Worker that receives anonymous beacons from app.js
 * and sends short Telegram alerts.
 *
 * Privacy and security rules this code enforces:
 *   - Country/city come from Cloudflare's edge metadata (request.cf), never from the client. Labelled "approx.".
 *   - The visitor's IP is used only in memory for rate limiting and is never stored or forwarded.
 *   - Only requests whose Origin is in ALLOWED_ORIGINS are accepted; bodies over 2 KB are rejected.
 *   - Every field is checked against an allow-list and trimmed before it reaches the alert text.
 *   - TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are Worker secrets (wrangler secret put), never in the repo.
 *
 * Alerts: one on "pageview", one on "summary" (sections viewed + CV) and one on "cv_download".
 * "section_view" events are accepted but not alerted, to keep the phone quiet.
 */

const MAX_BODY = 2048;
const TYPES = new Set(["pageview", "section_view", "cv_download", "summary"]);
const SECTIONS = new Set(["hero", "stack", "projects", "about", "contact"]);
const DEVICES = new Set(["mobile", "tablet", "desktop"]);

/* Best-effort rate limit per isolate: 30 events per IP per minute. Resets when the isolate recycles. */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now - rec.start > 60_000) {
    hits.set(ip, { start: now, n: 1 });
    if (hits.size > 5000) hits.clear(); // never let the map grow without bound
    return false;
  }
  rec.n += 1;
  return rec.n > 30;
}

/* Keeps only safe characters so nothing in an alert can be crafted into links or markup. */
const clean = (v, max) => String(v ?? "").replace(/[^\p{L}\p{N} ._\-,/:]/gu, "").slice(0, max);

function corsHeaders(origin, allowed) {
  return allowed.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" }
    : {};
}

/* Builds the alert line, e.g. "Visit: linkedin | IL / Tel Aviv (approx.) | mobile | he". */
function formatAlert(ev, cf) {
  const source = ev.ref || ev.utm_source || ev.referrer || "direct";
  const place = [clean(cf?.country, 4), clean(cf?.city, 40)].filter(Boolean).join(" / ") || "unknown";
  const head = `${source} | ${place} (approx.) | ${ev.device} | ${ev.lang}`;
  if (ev.type === "pageview") return `New visit: ${head}`;
  if (ev.type === "cv_download") return `CV downloaded: ${head}`;
  const sections = ev.sections ? ev.sections.split(",").filter((s) => SECTIONS.has(s)).join(", ") : "hero only";
  return `Visit ended: ${head}\nViewed: ${sections}${ev.cv ? "\nCV downloaded" : ""}`;
}

async function sendTelegram(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
  });
}

export default {
  async fetch(request, env, ctx) {
    const allowed = String(env.ALLOWED_ORIGINS || "https://masanbat12.github.io").split(",").map((s) => s.trim());
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin, allowed);

    if (request.method === "OPTIONS") return new Response(null, { status: allowed.includes(origin) ? 204 : 403, headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
    if (!allowed.includes(origin)) return new Response("Forbidden", { status: 403 });

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (rateLimited(ip)) return new Response("Too many requests", { status: 429, headers: cors });

    const len = Number(request.headers.get("Content-Length") || 0);
    if (len > MAX_BODY) return new Response("Payload too large", { status: 413, headers: cors });
    const raw = await request.text();
    if (raw.length > MAX_BODY) return new Response("Payload too large", { status: 413, headers: cors });

    let data;
    try { data = JSON.parse(raw); } catch { return new Response("Bad JSON", { status: 400, headers: cors }); }
    if (!data || !TYPES.has(data.type)) return new Response("Bad event", { status: 400, headers: cors });

    // Normalise every field; unknown values fall back to safe defaults.
    const ev = {
      type: data.type,
      ref: clean(data.ref, 32).toLowerCase(),
      utm_source: clean(data.utm_source, 48),
      referrer: clean(data.referrer, 96),
      device: DEVICES.has(data.device) ? data.device : "unknown",
      lang: data.lang === "he" ? "he" : "en",
      sections: clean(data.sections, 80),
      cv: data.cv === true,
    };

    if (ev.type !== "section_view") ctx.waitUntil(sendTelegram(env, formatAlert(ev, request.cf)));
    return new Response(null, { status: 204, headers: cors });
  },
};
