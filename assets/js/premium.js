/* Shared motion: background videos and the scroll-lit manifesto. Without this file, videos stay
   on their fallback gradient and text shows fully lit. With prefers-reduced-motion, nothing moves. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Videos fade in once they have a frame, and only play while on screen.
  const vids = [...document.querySelectorAll('video.sky')];
  // Data-saver or a slow link: keep the page's solid fallback and never fetch the video.
  const c = navigator.connection;
  if (c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) return void (document.documentElement.classList.add('no-vid'));
  vids.forEach((v) => {
    const show = () => { if (v.style.opacity === '1') return; v.style.opacity = '1'; if (v.animate && !reduce) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); };
    v.addEventListener('loadeddata', show);
    if (v.readyState >= 2) show();
    if (reduce) { v.removeAttribute('autoplay'); v.preload = 'metadata'; v.addEventListener('loadeddata', () => v.pause()); }
  });
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    }), { rootMargin: '200px 0px' });
    vids.forEach((v) => io.observe(v));
  } else if (!reduce) vids.forEach((v) => { v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => {}); });

  // 2. Manifesto: the paragraph lights up line by line as it crosses the screen.
  const lit = document.getElementById('lit');
  if (lit && !reduce) {
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = lit.getBoundingClientRect(), vh = innerHeight;
      const t = Math.min(1, Math.max(0, (vh * .82 - r.top) / (r.height + vh * .3)));
      lit.style.setProperty('--p', (-4 + t * 108).toFixed(1) + '%');
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    addEventListener('resize', paint, { passive: true });
    paint();
  }
})();
