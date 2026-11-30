// Fills the gaps in assets/locales/<code>.json with Google Cloud Translation.
// Hand-written entries are never overwritten. Run:  GOOGLE_TRANSLATE_API_KEY=... npm run translate
// Optional: npm run translate -- fr de   (only those languages)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const KEY = process.env.GOOGLE_TRANSLATE_API_KEY;
if (!KEY) { console.error('Set GOOGLE_TRANSLATE_API_KEY first (see .env.example).'); process.exit(1); }

const LANGS = { ha: 'ha', ig: 'ig', yo: 'yo', fr: 'fr', ar: 'ar', zh: 'zh-CN', ru: 'ru', de: 'de' };
const only = process.argv.slice(2);
const targets = Object.keys(LANGS).filter((c) => !only.length || only.includes(c));
const source = JSON.parse(readFileSync(join(ROOT, 'assets/locales/source.json'), 'utf8'));
const decode = (t) => t.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function translate(batch, target) {
  const r = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: batch, source: 'en', target, format: 'text' })
  });
  if (!r.ok) throw new Error(`${target}: HTTP ${r.status} ${await r.text()}`);
  const j = await r.json();
  return j.data.translations.map((x) => decode(x.translatedText));
}

for (const code of targets) {
  const file = join(ROOT, `assets/locales/${code}.json`);
  const have = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const missing = source.filter((s) => !have[s]);
  console.log(`${code}: ${missing.length} to translate`);
  for (let i = 0; i < missing.length; i += 100) {
    const batch = missing.slice(i, i + 100);
    const res = await translate(batch, LANGS[code]);
    batch.forEach((s, k) => { have[s] = res[k]; });
  }
  const sorted = Object.fromEntries(Object.entries(have).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(file, JSON.stringify(sorted, null, 1) + '\n');
}
console.log('Done. Have a native speaker review Hausa, Igbo and Yoruba before launch.');
