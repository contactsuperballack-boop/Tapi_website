(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => '₦' + n.toLocaleString('en-NG');

  /* Steps drive panels (home story, how it works) */
  document.querySelectorAll('[data-av]').forEach((root) => {
    const steps = [...root.querySelectorAll('[data-step]')], panels = [...root.querySelectorAll('[data-panel]')];
    const win = root.querySelector('.aw'); let cur = 0, timer = null, touched = false;
    const set = (i) => {
      cur = (i + steps.length) % steps.length;
      steps.forEach((s, k) => { s.classList.toggle('on', k === cur); if (k === cur) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
      panels.forEach((p, k) => p.classList.toggle('on', k === cur));
      const t = win && win.querySelector('[data-av-title]'); if (t && steps[cur].dataset.title) t.textContent = steps[cur].dataset.title;
    };
    if (win) win.classList.add('ready');
    steps.forEach((s, i) => {
      s.setAttribute('role', 'button'); s.tabIndex = 0;
      const go = () => { touched = true; clearInterval(timer); set(i); };
      s.addEventListener('click', go);
      s.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); touched = true; clearInterval(timer); set(i + 1); steps[cur].focus(); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); touched = true; clearInterval(timer); set(i - 1); steps[cur].focus(); }
      });
    });
    set(0);
    if (!reduce && root.hasAttribute('data-auto') && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && !touched && !timer) timer = setInterval(() => { if (!touched) set(cur + 1); else clearInterval(timer); }, 5200);
        if (!e.isIntersecting) { clearInterval(timer); timer = null; }
      }), { threshold: .45 });
      io.observe(root);
    }
  });

  /* Tabs (product) */
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role=tab]')], panes = [...root.querySelectorAll('.tabpane')];
    const set = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); panes.forEach((p, k) => p.classList.toggle('on', k === i)); if (focus) tabs[i].focus(); };
    tabs.forEach((t, i) => { t.onclick = () => set(i); t.onkeydown = (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); set((i + 1) % tabs.length, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); set((i + tabs.length - 1) % tabs.length, true); } }; });
    set(0);
  });

  /* Workspace: approve each item, then the booking button unlocks */
  const ws = document.getElementById('pw');
  if (ws) {
    const aps = [...ws.querySelectorAll('[data-ap]')], tot = document.getElementById('pw-t'), go = document.getElementById('pw-go'), st = document.getElementById('pw-st'), bar = document.getElementById('pw-bar'), left = document.getElementById('pw-left');
    const upd = () => {
      const on = aps.filter((b) => b.getAttribute('aria-pressed') === 'true'), sum = on.reduce((a, b) => a + +b.dataset.ap, 0);
      tot.textContent = fmt(sum); bar.style.setProperty('--w', (sum / 400000 * 100) + '%'); left.textContent = fmt(400000 - sum);
      const all = on.length === aps.length; go.disabled = !all; st.className = 'cp ' + (all ? 'ok' : 'est'); st.textContent = all ? ws.dataset.ready : ws.dataset.wait;
      go.textContent = all ? go.dataset.on : go.dataset.off;
    };
    aps.forEach((b) => b.onclick = () => { const on = b.getAttribute('aria-pressed') === 'true'; b.setAttribute('aria-pressed', !on); b.textContent = !on ? b.dataset.done : b.dataset.todo; upd(); });
    go.onclick = () => { if (go.disabled) return; go.disabled = true; go.textContent = go.dataset.sent; st.className = 'chip pend'; st.textContent = ws.dataset.sent; };
    upd();
  }

  /* Trips list: filter and select */
  const tl = document.getElementById('tripsw');
  if (tl) {
    const trips = [...tl.querySelectorAll('.trip')], fs = [...tl.querySelectorAll('.chips2 button')], det = document.getElementById('trip-det');
    const pick = (t) => { trips.forEach((x) => x.setAttribute('aria-pressed', x === t)); det.querySelector('b').textContent = t.dataset.title; det.querySelector('p').textContent = t.dataset.note; };
    fs.forEach((f) => f.onclick = () => { fs.forEach((x) => x.setAttribute('aria-pressed', x === f)); trips.forEach((t) => t.hidden = f.dataset.f !== 'all' && t.dataset.s !== f.dataset.f); const v = trips.find((t) => !t.hidden); if (v) pick(v); });
    trips.forEach((t) => t.onclick = () => pick(t));
    pick(trips[0]);
  }

  /* Phone chat: each quick reply reveals the next part of the conversation */
  const ph = document.getElementById('phn');
  if (ph) {
    const feed = ph.querySelector('.phn-feed'), qrs = [...ph.querySelectorAll('.qr')];
    const reveal = (n) => {
      const items = [...feed.querySelectorAll('[data-g="' + n + '"]')];
      items.forEach((el, i) => setTimeout(() => { el.hidden = false; el.classList.add('pop'); feed.scrollTop = feed.scrollHeight; if (i === items.length - 1) { const q = ph.querySelector('.qr[data-g="' + n + '"]'); if (q) q.hidden = false; } }, reduce ? 0 : 450 * i));
    };
    qrs.forEach((q) => q.querySelectorAll('button').forEach((b) => b.onclick = () => {
      qrs.forEach((x) => x.hidden = true);
      if (b.dataset.restart) { feed.querySelectorAll('[data-g]').forEach((e) => { if (+e.dataset.g > 0) e.hidden = true; }); feed.scrollTop = 0; ph.querySelector('.qr[data-g="0"]').hidden = false; return; }
      reveal(b.dataset.next);
    }));
  }
})();
