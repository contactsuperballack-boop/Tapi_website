(() => {
  'use strict';
  const f = document.getElementById('demo'), l = document.getElementById('dload'); if (!f || !l) return;
  const t0 = Date.now(); let done = false;
  const hide = () => { if (done) return; done = true; setTimeout(() => { l.classList.add('off'); setTimeout(() => { l.style.display = 'none'; }, 400); }, Math.max(0, 1500 - (Date.now() - t0))); };
  f.addEventListener('load', hide); setTimeout(hide, 12000);
})();
