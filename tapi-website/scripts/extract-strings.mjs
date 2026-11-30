// Collects every English string on the site into assets/locales/source.json.
// Run after you change any copy:  npm run strings
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP_DIRS = new Set(['node_modules', '.git', 'assets', 'scripts', '.vercel']);
const NEVER = new Set(['English', 'Hausa', 'Igbo', 'Yorùbá', 'Français', 'العربية', '中文', 'Русский', 'Deutsch', 'EN', 'HA', 'IG', 'YO', 'FR', 'AR', 'ZH', 'RU', 'DE', 'TAPI', 'Tapi', '@tapitravels', 'hello@tapitravels.com']);

const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(f)) walk(p); } else if (f.endsWith('.html')) files.push(p);
  }
})(ROOT);

const decode = (t) => t.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const norm = (t) => decode(t).replace(/\s+/g, ' ').trim();
const out = new Set();

for (const f of files) {
  let h = readFileSync(f, 'utf8');
  h = h.replace(/<head>[\s\S]*?<\/head>/i, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|pre|textarea|noscript)\b[\s\S]*?<\/\1>/gi, '<x>');
  // Elements marked translate="no" are skipped by the runtime too.
  h = h.replace(/<(div|ul|span|a)\b[^>]*translate="no"[^>]*>[\s\S]*?<\/\1>/gi, '<x>');
  for (const m of h.matchAll(/\s(?:placeholder|aria-label|alt)="([^"]+)"/g)) { const t = norm(m[1]); if (t) out.add(t); }
  for (const part of h.split(/<[^>]+>/)) {
    const t = norm(part);
    if (t && /\p{L}/u.test(t)) out.add(t);
  }
}
const list = [...out].filter((t) => !NEVER.has(t)).sort();
writeFileSync(join(ROOT, 'assets/locales/source.json'), JSON.stringify(list, null, 1) + '\n');
console.log(`${list.length} strings from ${files.length} pages -> assets/locales/source.json`);
