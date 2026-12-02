/* Joins the departure-board list to the demo in the iframe. Same-origin messages only. */
(() => {
  'use strict';
  const frame = document.getElementById('demo'), board = document.getElementById('board');
  if (!frame || !board) return;
  board.hidden = false;
  const send = (m) => { try { frame.contentWindow.postMessage(m, location.origin); } catch (e) {} };
  board.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (b) { send({ tapiGo: b.dataset.s }); mark(b.dataset.s); }
    else if (e.target.closest('#board-reset')) { send({ tapiReset: 1 }); mark('onboarding'); }
  });
  const mark = (id) => board.querySelectorAll('button[data-s]').forEach((x) => x.setAttribute('aria-current', x.dataset.s === id ? 'true' : 'false'));
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.tapiScreen) mark(e.data.tapiScreen); });
  mark('onboarding');
})();
