(() => {
  'use strict';
  const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ANIME = 'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js';
  const ECHARTS = 'https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js';
  const loadScript = (src) => new Promise((ok, no) => { const t = document.createElement('script'); t.src = src; t.async = true; t.onload = ok; t.onerror = no; document.head.appendChild(t); });

  // Scroll reveal (CSS driven, no library needed)
  const els = document.querySelectorAll('section h2, section .box, .tl li, .pr>div, .srow, .lnks a, .two>div, .page h1, figure');
  els.forEach((e) => e.classList.add('rv'));
  if (rm || !('IntersectionObserver' in window)) els.forEach((e) => e.classList.add('in'));
  else { const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' }); els.forEach((e) => io.observe(e)); }

  // Cursor spotlight on cards
  let raf = 0;
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest && e.target.closest('.box,.pcard'); if (!c || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  }, { passive: true });

  // Hero + service rows with Anime.js (loaded only on the home page)
  const h = document.querySelector('.hero h1');
  if (h && !rm) {
    loadScript(ANIME).then(() => {
      const words = h.textContent.trim().split(/\s+/); h.textContent = '';
      words.forEach((w, i) => { const sp = document.createElement('span'); sp.className = 'w'; sp.style.opacity = 0; sp.textContent = w; h.appendChild(sp); if (i < words.length - 1) h.appendChild(document.createTextNode(' ')); });
      anime({ targets: '.hero h1 .w', translateY: [30, 0], opacity: [0, 1], delay: anime.stagger(90), duration: 1200, easing: 'easeOutExpo' });
      anime({ targets: ['.hero p', '.hero .actions', '.hero .route'], translateY: [16, 0], opacity: [0, 1], delay: anime.stagger(140, { start: 500 }), duration: 1000, easing: 'easeOutCubic' });
      const rows = document.querySelectorAll('.srow');
      if (rows[0] && 'IntersectionObserver' in window) {
        rows.forEach((r) => { r.classList.remove('rv'); r.style.opacity = 0; });
        const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { anime({ targets: '.srow', translateY: [26, 0], opacity: [0, 1], delay: anime.stagger(110), duration: 900, easing: 'easeOutCubic' }); io.disconnect(); } }, { threshold: .15 });
        io.observe(rows[0]);
      }
    }).catch(() => { /* animation is optional */ });
  }

  // Budget chart with Apache ECharts (loaded only when it nears the screen)
  const el = document.getElementById('bchart');
  if (el) {
    const cs = () => getComputedStyle(document.documentElement); const col = (n) => cs().getPropertyValue(n).trim();
    let ch;
    const draw = () => {
      if (ch) ch.dispose();
      ch = echarts.init(el, null, { renderer: 'svg' });
      ch.setOption({ animationDuration: 1600, animationEasing: 'cubicOut', tooltip: { trigger: 'item', formatter: (p) => p.name + ': ₦' + p.value.toLocaleString('en-NG') },
        series: [{ type: 'pie', radius: ['64%', '84%'], startAngle: 90, avoidLabelOverlap: false, itemStyle: { borderRadius: 8, borderColor: col('--bg2') || '#18211e', borderWidth: 4 },
          label: { show: true, position: 'center', formatter: '{a|₦340,500}\n{b|committed of ₦400,000}', rich: { a: { fontSize: 26, fontFamily: 'Cormorant Garamond, Georgia, serif', color: col('--ink'), lineHeight: 34 }, b: { fontSize: 13, color: col('--mute'), lineHeight: 20 } } },
          labelLine: { show: false }, emphasis: { scaleSize: 5, label: { show: true } },
          data: [{ value: 148500, name: 'Flight', itemStyle: { color: col('--mint') } }, { value: 192000, name: 'Hotel', itemStyle: { color: '#5f9a91' } }, { value: 59500, name: 'Left', itemStyle: { color: col('--line') } }] }] });
    };
    const go = () => { if (el.dataset.d) return; el.dataset.d = 1; (window.echarts ? Promise.resolve() : loadScript(ECHARTS)).then(draw).catch(() => { el.style.display = 'none'; }); };
    if ('IntersectionObserver' in window) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { go(); o.disconnect(); } }, { rootMargin: '400px' }).observe(el); else go();
    addEventListener('resize', () => ch && ch.resize());
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (el.dataset.d && window.echarts) setTimeout(draw, 50); });
  }
})();
