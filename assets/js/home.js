/* Home page motion. Without this file the page shows its finished state: the pill fully open,
   the manifesto fully lit. With prefers-reduced-motion it shows the same, with videos paused. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pill = document.getElementById('pill');
  const phone = () => matchMedia('(max-width: 720px)').matches;

  // 1. The reveal: a hairline between TA and PI opens into a slit, a circle, then the wide pill.
  let anims = [];
  function reveal() {
    if (!pill || reduce || !pill.animate) return;
    const cs = getComputedStyle(pill);
    const W = parseFloat(cs.width), H = parseFloat(cs.height);
    const fs = parseFloat(getComputedStyle(pill.parentNode).fontSize);
    const T = { duration: 2100, fill: 'both', delay: 120 };
    const hair = pill.querySelector('.hair');
    if (phone()) {
      // On a phone the pill spans the width and opens vertically.
      anims.push(pill.animate([
        { height: '1.5px', clipPath: 'inset(0 50%)', offset: 0 },
        { height: '1.5px', clipPath: 'inset(0 0%)', offset: .14, easing: 'cubic-bezier(.5,0,.3,1)' },
        { height: H * .1 + 'px', offset: .3, easing: 'cubic-bezier(.45,0,.3,1)' },
        { height: H * .55 + 'px', offset: .58, easing: 'cubic-bezier(.4,0,.2,1)' },
        { height: H + 'px', clipPath: 'inset(0 0%)', offset: 1 }
      ], T));
    } else {
      anims.push(pill.animate([
        { width: fs * .012 + 'px', height: H + 'px', marginInline: fs * .026 + 'px', clipPath: 'inset(50% 0)', offset: 0 },
        { width: fs * .012 + 'px', marginInline: fs * .026 + 'px', clipPath: 'inset(0% 0)', offset: .14, easing: 'cubic-bezier(.5,0,.3,1)' },
        { width: fs * .16 + 'px', offset: .3, easing: 'cubic-bezier(.45,0,.3,1)' },
        { width: H + 'px', marginInline: fs * .05 + 'px', offset: .58, easing: 'cubic-bezier(.4,0,.2,1)' },
        { width: W + 'px', height: H + 'px', marginInline: fs * .09 + 'px', clipPath: 'inset(0% 0)', offset: 1 }
      ], T));
    }
    if (hair) anims.push(hair.animate([{ opacity: 1 }, { opacity: 1, offset: .14 }, { opacity: 0, offset: .3 }, { opacity: 0 }], T));
    // When the reveal ends, drop the inline sizes so CSS owns the layout again (resizes stay correct).
    anims[0].onfinish = () => { anims.forEach((a) => a.cancel()); anims = []; };
  }
  if (pill) {
    // The pill is sized from the viewport, not the font, so it can start before fonts arrive (no flash of the open pill).
    reveal();
    addEventListener('resize', () => { if (anims.length) anims.forEach((a) => a.finish()); }, { passive: true });
  }

  // 2. Videos fade in once they have a frame, and only play while on screen.
  const vids = [...document.querySelectorAll('video.sky')];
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

  // 3. Manifesto: the paragraph lights up line by line as it crosses the screen.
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
