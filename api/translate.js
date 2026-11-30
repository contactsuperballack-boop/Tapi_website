'use strict';
/* Vercel serverless function: translates site text the locale files do not cover yet.
   Needs the environment variable GOOGLE_TRANSLATE_API_KEY. Without it the site simply stays in English
   for those strings. Prefer `npm run translate` to pre-fill the locale files, which makes this rarely needed. */
const LANGS = { ha: 'ha', ig: 'ig', yo: 'yo', fr: 'fr', ar: 'ar', zh: 'zh-CN', ru: 'ru', de: 'de' };
const MAX_STRINGS = 60, MAX_LEN = 700, MAX_TOTAL = 14000, PER_MINUTE = 30;
const hits = new Map();   // ip -> timestamps (best effort, per instance)
const cache = new Map();  // "lang|text" -> translation (best effort, per instance)

const send = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
const decode = (t) => t.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const key = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!key) return send(res, 503, { error: 'Translation is not configured' });

  // Same-origin only
  const origin = req.headers.origin;
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Forbidden' }); } catch (e) { return send(res, 403, { error: 'Forbidden' }); } }

  // Light rate limit
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now(); const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= PER_MINUTE) return send(res, 429, { error: 'Too many requests' });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { return send(res, 400, { error: 'Bad JSON' }); } }
  const target = body && body.target, strings = body && body.strings;
  if (!LANGS[target]) return send(res, 400, { error: 'Unsupported language' });
  if (!Array.isArray(strings) || !strings.length || strings.length > MAX_STRINGS) return send(res, 400, { error: 'Bad strings' });
  let total = 0;
  for (const s of strings) { if (typeof s !== 'string' || !s.trim() || s.length > MAX_LEN) return send(res, 400, { error: 'Bad string' }); total += s.length; }
  if (total > MAX_TOTAL) return send(res, 400, { error: 'Too much text' });

  const out = new Array(strings.length); const todo = [];
  strings.forEach((s, i) => { const c = cache.get(target + '|' + s); if (c) out[i] = c; else todo.push(i); });
  if (todo.length) {
    try {
      const r = await fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: todo.map((i) => strings[i]), source: 'en', target: LANGS[target], format: 'text' })
      });
      if (!r.ok) return send(res, 502, { error: 'Upstream error' });
      const j = await r.json();
      todo.forEach((i, k) => { const t = decode(j.data.translations[k].translatedText); out[i] = t; cache.set(target + '|' + strings[i], t); });
      if (cache.size > 20000) cache.clear();
    } catch (e) { return send(res, 502, { error: 'Upstream error' }); }
  }
  return send(res, 200, { translations: out });
};
