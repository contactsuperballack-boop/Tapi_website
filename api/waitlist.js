'use strict';
/* Vercel serverless function: stores early-access sign-ups.
   Set WAITLIST_WEBHOOK_URL (for example a Google Apps Script web app that appends a Google Sheet row, or Zapier/Make/Airtable).
   Without it this returns 503 and the sign-up page falls back to an email draft to hello@tapitravels.com. */
const ROLES = ['Traveller', 'Travel agent or agency', 'Business partner'];
const INTERESTS = ['Flights', 'Hotels', 'Itineraries', 'eSIM', 'Private trips', 'Client quotes', 'Naira payments'];
const PER_MINUTE = 6; const hits = new Map();
const send = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const hook = process.env.WAITLIST_WEBHOOK_URL;
  if (!hook) return send(res, 503, { error: 'Sign-up storage is not configured' });
  const origin = req.headers.origin;
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Forbidden' }); } catch (e) { return send(res, 403, { error: 'Forbidden' }); } }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now(); const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= PER_MINUTE) return send(res, 429, { error: 'Too many requests. Try again in a minute.' });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { return send(res, 400, { error: 'Bad request' }); } }
  if (!b || typeof b !== 'object') return send(res, 400, { error: 'Bad request' });
  if (b.website) return send(res, 200, { ok: true }); // honeypot: pretend success
  const d = {
    role: clean(b.role, 40), name: clean(b.name, 80), email: clean(b.email, 120).toLowerCase(), whatsapp: clean(b.whatsapp, 24),
    city: clean(b.city, 60), company: clean(b.company, 80),
    interests: (Array.isArray(b.interests) ? b.interests : []).map((x) => clean(x, 30)).filter((x) => INTERESTS.includes(x)).slice(0, 7),
    lang: clean(b.lang, 5), consent: b.consent === true, receivedAt: new Date().toISOString(), source: 'tapitravels.com/sign-up'
  };
  if (!ROLES.includes(d.role)) return send(res, 400, { error: 'Pick who you are.' });
  if (d.name.length < 2) return send(res, 400, { error: 'Add your name.' });
  if (!/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return send(res, 400, { error: 'Enter a valid email address.' });
  if (d.whatsapp && !/^[+\d][\d\s()-]{6,22}$/.test(d.whatsapp)) return send(res, 400, { error: 'Check the WhatsApp number.' });
  if (!d.consent) return send(res, 400, { error: 'Please agree so we can contact you.' });
  try {
    const r = await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), redirect: 'follow' });
    if (!r.ok) throw new Error('hook ' + r.status);
    return send(res, 200, { ok: true });
  } catch (e) { return send(res, 502, { error: 'We could not save that. Try again in a moment.' }); }
};
