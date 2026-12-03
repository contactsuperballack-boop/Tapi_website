(() => {
  'use strict';
  const C = window.TAPI_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const tr = (k) => (window.__tr ? window.__tr(k) : k);

  // Sign in / Get started links go straight to the app unless inline auth is on.
  document.querySelectorAll('a[data-auth]').forEach((a) => {
    if (a.dataset.auth === 'signup' && !C.appLive) return; /* Get started opens the early-access sign-up until the app is live */
    if (!C.inlineAuth && C.appUrl) a.href = C.appUrl.replace(/\/?$/, '/') + '#/' + a.dataset.auth;
  });
  // WhatsApp buttons
  document.querySelectorAll('[data-wa]').forEach((a) => {
    if (C.whatsapp) { a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Hi Tapi, I need help with a trip.'); a.hidden = false; }
  });

  // Navigation: dropdowns, mobile menu, scroll shadow
  const nav = document.querySelector('nav[aria-label="Main"]');
  if (nav) {
    const bar = document.querySelector('.navbar');
    const burger = nav.querySelector('.burger');
    const dds = [...nav.querySelectorAll('.dd')];
    const closeAll = () => dds.forEach((d) => { d.classList.remove('open'); d.querySelector('.ddb').setAttribute('aria-expanded', 'false'); });
    const closeMenu = () => { closeAll(); nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); };
    const hover = () => matchMedia('(hover:hover) and (min-width:961px)').matches;
    dds.forEach((d) => {
      const b = d.querySelector('.ddb'); let t;
      b.addEventListener('click', () => { const o = !d.classList.contains('open'); closeAll(); if (o) { d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } });
      d.addEventListener('mouseenter', () => { if (hover()) { clearTimeout(t); closeAll(); d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } });
      d.addEventListener('mouseleave', () => { if (hover()) t = setTimeout(() => { d.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }, 160); });
    });
    burger.addEventListener('click', () => { const o = !nav.classList.contains('open'); closeMenu(); if (o) { nav.classList.add('open'); burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu'); } });
    nav.addEventListener('click', (e) => { if (e.target.closest('.ddp a, #menu>li>a')) closeMenu(); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    const onScroll = () => bar && bar.classList.toggle('sc', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Help search
  const q = $('q');
  if (q) q.addEventListener('input', () => {
    const v = q.value.toLowerCase(); let n = 0;
    document.querySelectorAll('#cols .box').forEach((b) => { const m = (b.dataset.t || '').includes(v); b.style.display = m ? '' : 'none'; if (m) n++; });
    const nr = $('nr'); if (nr) nr.style.display = n ? 'none' : 'block';
  });

  // Try Tapi chat
  const cb = $('cb'), cc = $('cc');
  if (cb && cc) {
    const SC = {
      a: ['Lagos to Abuja next Friday', 'Found 3 flights. The best fit leaves at 07:40 from ₦148,500, with a hotel near your venue from ₦96,000 a night.', 'Approve to continue'],
      b: ['Hotel in Calabar, 2 nights', 'Two good options near the city centre. Both include breakfast, from ₦85,000 a night.', 'Approve to continue'],
      c: ['I need to change a booking', 'I’ve passed this to the support desk with your booking details. A person will reply here and on WhatsApp.', null]
    };
    const add = (c, t) => { const d = document.createElement('div'); d.className = 'msg ' + c; d.textContent = tr(t); cb.appendChild(d); return d; };
    cc.addEventListener('click', (e) => {
      const b = e.target.closest('[data-s]'); if (!b) return; const x = SC[b.dataset.s];
      add('me', x[0]);
      setTimeout(() => {
        add('ai', x[1]);
        if (x[2]) { const a = document.createElement('button'); a.className = 'chip'; a.textContent = tr(x[2]); a.onclick = () => { a.remove(); add('me', 'Approved'); setTimeout(() => add('ai', 'Thanks. Once the supplier confirms, I’ll send your naira payment link.'), 500); }; cb.appendChild(a); }
      }, 500);
    });
  }

  // Book now widget demo
  const m = $('wm');
  if (m) {
    let n = 1; const unit = 185000, o = $('wn'), t = $('wt');
    const r = () => { o.textContent = n; t.textContent = '₦' + (unit * n).toLocaleString('en-NG'); };
    $('wb').onclick = () => { m.style.display = 'flex'; };
    $('wb').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); m.style.display = 'flex'; } };
    $('wc').onclick = () => { m.style.display = 'none'; };
    $('wm1').onclick = () => { if (n > 1) { n--; r(); } };
    $('wp1').onclick = () => { if (n < 10) { n++; r(); } };
  }
})();
