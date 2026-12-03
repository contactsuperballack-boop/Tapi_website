(() => {
  'use strict';
  const f = document.getElementById('join'); if (!f) return;
  const C = window.TAPI_CONFIG || {}, tr = (k) => (window.__tr ? window.__tr(k) : k);
  const $ = (id) => document.getElementById(id);
  const panes = [...f.querySelectorAll('.jp')], err = $('j-err'), nx = $('j-next'), bk = $('j-back'), plane = $('plane'), fill = $('rfill'), dots = [...f.querySelectorAll('.dots li')];
  const st = { role: '' }; let step = 1, sending = false, adv = null;
  const okEmail = (v) => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const interests = () => [...f.querySelectorAll('.tgl[aria-pressed=true]')].map((x) => x.textContent.replace(/^✓\s*/, ''));
  const isBiz = () => st.role && st.role !== 'Traveller';
  const roleShort = { 'Traveller': 'Traveller', 'Travel agent or agency': 'Travel agent', 'Business partner': 'Partner' };

  /* live boarding pass */
  const tset = (id, v) => { const el = $(id), val = v || el.dataset.empty; if (el.textContent === val) return; el.textContent = val; el.classList.toggle('is-empty', !v); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
  const tick = () => { tset('t-n', $('j-n').value.trim()); tset('t-r', roleShort[st.role] || ''); tset('t-c', $('j-c').value.trim()); tset('t-w', interests().join(', ')); };
  ['t-n', 't-r', 't-c', 't-w'].forEach((id) => $(id).classList.add('is-empty'));

  const mark = (el, bad) => { if (el) el.setAttribute('aria-invalid', bad ? 'true' : 'false'); };
  const show = (n, back) => {
    step = n; err.textContent = ''; clearTimeout(adv);
    panes.forEach((p) => { const on = +p.dataset.s === n; p.classList.toggle('on', on); p.classList.toggle('back', on && !!back); });
    $('j-step').textContent = n <= 4 ? tr('Step') + ' ' + n + ' / 4' : '';
    const pct = (n > 4 ? 4 : n - 1) / 4 * 100 + (n > 4 ? 0 : 0);
    plane.style.left = pct + '%'; fill.style.width = pct + '%';
    dots.forEach((d, i) => { d.classList.toggle('on', i === n - 1); d.classList.toggle('past', i < n - 1); });
    bk.hidden = n === 1 || n === 5; nx.hidden = n === 5 || n === 1;
    nx.textContent = tr(n === 4 ? 'Submit' : 'Continue');
    if (n === 3) $('j-cow').hidden = !isBiz();
    if (n === 4) review();
    f.classList.toggle('fin', n === 5);
    const first = n === 2 ? $('j-n') : n === 3 ? $('j-c') : null; if (first && !back) setTimeout(() => first.focus({ preventScroll: true }), 60);
  };
  const data = () => ({ role: st.role, name: $('j-n').value.trim(), email: $('j-e').value.trim(), whatsapp: $('j-w').value.trim(), city: $('j-c').value.trim(), company: isBiz() ? $('j-co').value.trim() : '', interests: interests(), consent: $('j-ok').checked, website: $('j-hp').value, page: 'sign-up', lang: document.documentElement.lang || 'en' });
  const review = () => {
    const d = data(), rows = [['I am', d.role, 1], ['Name', d.name, 2], ['Email', d.email, 2], ['WhatsApp', d.whatsapp || '-', 2], ['City', d.city || '-', 3]];
    if (isBiz()) rows.push(['Company', d.company || '-', 3]); rows.push(['Wants', d.interests.join(', ') || '-', 3]);
    const dl = $('j-rev'); dl.textContent = '';
    rows.forEach(([k, v, to]) => { const b = document.createElement('button'), a = document.createElement('span'), c = document.createElement('span'), e = document.createElement('span'); b.type = 'button'; a.className = 'k'; c.className = 'v'; e.className = 'ed'; a.textContent = tr(k); c.textContent = v; e.textContent = tr('Edit'); b.append(a, c, e); b.onclick = () => show(to, true); dl.append(b); });
  };
  const pickRole = (b) => { f.querySelectorAll('.roles button').forEach((x) => x.setAttribute('aria-checked', 'false')); b.setAttribute('aria-checked', 'true'); st.role = b.dataset.v; err.textContent = ''; tick(); clearTimeout(adv); adv = setTimeout(() => { if (step === 1) show(2); }, 520); };
  f.querySelectorAll('.roles button').forEach((b) => b.onclick = () => pickRole(b));
  f.querySelectorAll('.tgl').forEach((c) => c.onclick = () => { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); tick(); });
  ['j-n', 'j-c'].forEach((id) => $(id).addEventListener('input', tick));
  [$('j-n'), $('j-e'), $('j-w')].forEach((el) => el.addEventListener('input', () => { mark(el, false); err.textContent = ''; }));
  bk.onclick = () => show(step - 1, true);

  const done = (viaMail) => {
    const first = (data().name.split(' ')[0]) || '';
    $('j-done-p').textContent = viaMail ? tr('Your email app is opening with your details ready to send. Press send so we have them.') : tr('Thanks') + (first ? ', ' + first : '') + '. ' + tr('We will use these details to set you up first when Tapi goes live, and we will contact you at') + ' ' + data().email + '.';
    show(5);
  };
  const mail = (d) => {
    const body = ['Early access sign-up', '', 'I am: ' + d.role, 'Name: ' + d.name, 'Email: ' + d.email, 'WhatsApp: ' + (d.whatsapp || '-'), 'City: ' + (d.city || '-'), 'Company: ' + (d.company || '-'), 'Wants: ' + (d.interests.join(', ') || '-')].join('\n');
    location.href = 'mailto:hello@tapitravels.com?subject=' + encodeURIComponent('Tapi early access') + '&body=' + encodeURIComponent(body);
  };
  nx.onclick = async () => {
    if (step === 2) {
      const n = $('j-n'), e = $('j-e');
      if (n.value.trim().length < 2) { mark(n, true); err.textContent = tr('Add your name.'); n.focus(); return; }
      if (!okEmail(e.value)) { mark(e, true); err.textContent = tr('Enter a valid email address.'); e.focus(); return; }
      show(3);
    } else if (step === 3) { show(4); }
    else if (step === 4) {
      if (!$('j-ok').checked) { err.textContent = tr('Tick the box so we can contact you.'); return; }
      if (sending) return; sending = true; nx.disabled = true; nx.textContent = tr('Sending…');
      const d = data();
      try {
        const r = await fetch(C.waitlistApi || '/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (r.ok) done(false);
        else if (r.status === 503) { mail(d); done(true); }
        else { const j = await r.json().catch(() => ({})); err.textContent = j.error || tr('Something went wrong. Try again.'); nx.textContent = tr('Submit'); }
      } catch (e) { mail(d); done(true); }
      sending = false; nx.disabled = false;
    }
  };
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); nx.click(); } });
  show(1);
})();
