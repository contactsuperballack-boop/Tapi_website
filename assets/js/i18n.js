/* Language switcher. Loads /assets/locales/<code>.json on demand and swaps text in place.
   English is the source. Any string missing from a locale file stays in English. */
(() => {
  'use strict';
  const LN = [['en', 'English', 'EN'], ['ha', 'Hausa', 'HA'], ['ig', 'Igbo', 'IG'], ['yo', 'Yorùbá', 'YO'], ['fr', 'Français', 'FR'], ['ar', 'العربية', 'AR'], ['zh', '中文', 'ZH'], ['ru', 'Русский', 'RU'], ['de', 'Deutsch', 'DE']];
  const CODES = LN.map((x) => x[0]);
  const norm = (t) => t.replace(/\s+/g, ' ').trim();
  const cache = {}; let dict = {}, cur = 'en', entries = null;
  const box = document.querySelector('.lang'), lb = document.querySelector('.lb'), label = document.getElementById('lcur');
  const SKIP = /^(SCRIPT|STYLE|PRE|TEXTAREA|NOSCRIPT)$/;
  const ATTRS = ['placeholder', 'aria-label', 'alt'];

  function collect() {
    entries = [];
    document.querySelectorAll('[data-i18n-block]').forEach((el) => { if (!el.dataset.en) el.dataset.en = norm(el.textContent); });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentNode; if (!p || SKIP.test(p.nodeName) || p.closest('[translate=no],[data-i18n-block]')) return NodeFilter.FILTER_REJECT;
        return norm(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let n; while ((n = w.nextNode())) { const v = n.nodeValue; entries.push({ node: n, key: norm(v), pre: v.match(/^\s*/)[0], post: v.match(/\s*$/)[0] }); }
    document.querySelectorAll('[' + ATTRS.join('],[') + ']').forEach((el) => {
      if (el.closest('[translate=no]')) return;
      ATTRS.forEach((a) => { const v = el.getAttribute(a); if (v && norm(v)) entries.push({ el, attr: a, key: norm(v) }); });
    });
  }
  async function load(c) {
    if (c === 'en') return {};
    if (cache[c]) return cache[c];
    try { const r = await fetch('/assets/locales/' + c + '.json'); if (!r.ok) throw new Error(r.status); cache[c] = await r.json(); }
    catch (e) { cache[c] = {}; }
    return cache[c];
  }
  function apply(c) {
    document.documentElement.lang = c; document.documentElement.dir = c === 'ar' ? 'rtl' : 'ltr';
    if (!entries) collect();
    entries.forEach((o) => {
      const t = c === 'en' ? o.key : (dict[o.key] || o.key);
      if (o.node) { if (o.node.isConnected) o.node.nodeValue = o.pre + t + o.post; } else o.el.setAttribute(o.attr, t);
    });
    document.querySelectorAll('[data-i18n-block]').forEach((el) => {
      el.textContent = c === 'en' ? el.dataset.en : (dict[el.dataset.en] || el.dataset.en);
    });
    document.querySelectorAll('.ll button').forEach((b) => b.setAttribute('aria-selected', b.dataset.l === c ? 'true' : 'false'));
    const m = LN.find((x) => x[0] === c); if (label && m) label.textContent = m[2];
  }
  const CFG = window.TAPI_CONFIG || {};
  const store = (c) => { try { return JSON.parse(localStorage.getItem('tapi.tx.' + c) || '{}'); } catch (e) { return {}; } };
  const save = (c, o) => { try { localStorage.setItem('tapi.tx.' + c, JSON.stringify(o)); } catch (e) { /* full or blocked */ } };
  // Strings the locale file does not cover are translated on demand by /api/translate (needs the API key on Vercel).
  async function fillMissing(c) {
    if (c === 'en' || CFG.liveTranslate === false) return;
    const saved = store(c);
    Object.keys(saved).forEach((k) => { if (!dict[k]) dict[k] = saved[k]; });
    const miss = [...new Set(entries.map((o) => o.key).filter((k) => !dict[k] && /\p{L}/u.test(k) && k.length <= 700))];
    if (!miss.length) { apply(c); return; }
    apply(c);
    for (let i = 0; i < miss.length; i += 50) {
      if (cur !== c) return;
      const batch = miss.slice(i, i + 50);
      try {
        const r = await fetch(CFG.translateApi || '/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ target: c, strings: batch }) });
        if (!r.ok) return;
        const j = await r.json();
        batch.forEach((k, n) => { if (j.translations && j.translations[n]) { dict[k] = j.translations[n]; saved[k] = j.translations[n]; } });
        if (cur === c) apply(c);
        save(c, saved);
      } catch (e) { return; }
    }
  }
  async function setLang(c) {
    if (!CODES.includes(c)) c = 'en';
    dict = await load(c); cur = c; apply(c);
    try { localStorage.setItem('tapi.lang', c); } catch (e) { /* storage blocked */ }
    fillMissing(c);
  }
  window.__tapiLang = setLang;
  window.__tr = (k) => (cur === 'en' ? k : (dict[norm(k)] || k));
  if (box && lb) {
    const close = () => { box.classList.remove('open'); lb.setAttribute('aria-expanded', 'false'); };
    lb.addEventListener('click', () => { const o = !box.classList.contains('open'); box.classList.toggle('open', o); lb.setAttribute('aria-expanded', String(o)); });
    box.querySelector('.ll').addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (b) { setLang(b.dataset.l); close(); } });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
  let want = 'en';
  try { const q = new URLSearchParams(location.search).get('lang'); want = (q && CODES.includes(q)) ? q : (localStorage.getItem('tapi.lang') || 'en'); } catch (e) { /* ignore */ }
  if (want !== 'en') setLang(want);
})();
