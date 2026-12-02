(() => {
  'use strict';
  const f = document.getElementById('join'); if (!f) return;
  const C = window.TAPI_CONFIG || {}, tr = (k) => (window.__tr ? window.__tr(k) : k);
  const $ = (id) => document.getElementById(id);
  const panes = [...f.querySelectorAll('.jp')], err = $('j-err'), nx = $('j-next'), bk = $('j-back'), plane = $('plane');
  const st = { role: '' }; let step = 1, sending = false;
  const okEmail = (v) => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const interests = () => [...f.querySelectorAll('.tgl[aria-pressed=true]')].map((x) => x.textContent);
  const isBiz = () => st.role && st.role !== 'Traveller';
  const show = (n) => {
    step = n; err.textContent = '';
    panes.forEach((p) => p.classList.toggle('on', +p.dataset.s === n));
    $('j-step').textContent = n <= 4 ? tr('Step') + ' ' + n + ' / 4' : '';
    plane.parentNode.style.setProperty('--p', ((n > 4 ? 4 : n - 1) / 4 * 100) + '%');
    plane.style.setProperty('left', ((n > 4 ? 4 : n - 1) / 4 * 100) + '%');
    bk.hidden = n === 1 || n === 5; nx.hidden = n === 5;
    nx.textContent = tr(n === 4 ? 'Submit' : 'Continue');
    if (n === 3) $('j-cow').hidden = !isBiz();
    if (n === 4) review();
    if (n === 5) f.classList.add('fin'); else f.classList.remove('fin');
    const h = panes.find((p) => p.classList.contains('on')).querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  };
  const data = () => ({ role: st.role, name: $('j-n').value.trim(), email: $('j-e').value.trim(), whatsapp: $('j-w').value.trim(), city: $('j-c').value.trim(), company: isBiz() ? $('j-co').value.trim() : '', interests: interests(), consent: $('j-ok').checked, website: $('j-hp').value, page: 'sign-up', lang: document.documentElement.lang || 'en' });
  const review = () => {
    const d = data(), rows = [['I am', d.role], ['Name', d.name], ['Email', d.email], ['WhatsApp', d.whatsapp || '-'], ['City', d.city || '-']];
    if (isBiz()) rows.push(['Company', d.company || '-']); rows.push(['Wants', d.interests.join(', ') || '-']);
    const dl = $('j-rev'); dl.textContent = '';
    rows.forEach(([k, v]) => { const r = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = tr(k); dd.textContent = v; r.append(dt, dd); dl.append(r); });
  };
  f.querySelectorAll('.roles button').forEach((b) => b.onclick = () => { f.querySelectorAll('.roles button').forEach((x) => x.setAttribute('aria-checked', 'false')); b.setAttribute('aria-checked', 'true'); st.role = b.dataset.v; err.textContent = ''; });
  f.querySelectorAll('.tgl').forEach((c) => c.onclick = () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));
  bk.onclick = () => show(step - 1);
  const done = (viaMail) => {
    const first = (data().name.split(' ')[0]) || '';
    $('j-done-p').textContent = (viaMail ? tr('Your email app is opening with your details ready to send. Press send so we have them.') : tr('Thanks') + (first ? ', ' + first : '') + '. ' + tr('We will use these details to set you up first when Tapi goes live, and we will contact you at') + ' ' + data().email + '.');
    show(5);
  };
  const mail = (d) => {
    const body = ['Early access sign-up', '', 'I am: ' + d.role, 'Name: ' + d.name, 'Email: ' + d.email, 'WhatsApp: ' + (d.whatsapp || '-'), 'City: ' + (d.city || '-'), 'Company: ' + (d.company || '-'), 'Wants: ' + (d.interests.join(', ') || '-')].join('\n');
    location.href = 'mailto:hello@tapitravels.com?subject=' + encodeURIComponent('Tapi early access') + '&body=' + encodeURIComponent(body);
  };
  nx.onclick = async () => {
    if (step === 1) { if (!st.role) { err.textContent = tr('Pick the option that fits best.'); return; } show(2); }
    else if (step === 2) { if (data().name.length < 2) { err.textContent = tr('Add your name.'); return; } if (!okEmail($('j-e').value)) { err.textContent = tr('Enter a valid email address.'); return; } show(3); }
    else if (step === 3) { show(4); }
    else if (step === 4) {
      if (!$('j-ok').checked) { err.textContent = tr('Tick the box so we can contact you.'); return; }
      if (sending) return; sending = true; nx.disabled = true; nx.textContent = tr('Sending…');
      const d = data();
      try {
        const r = await fetch(C.waitlistApi || '/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (r.ok) done(false);
        else if (r.status === 503) { mail(d); done(true); }
        else { const j = await r.json().catch(() => ({})); err.textContent = j.error || tr('Something went wrong. Try again.'); }
      } catch (e) { mail(d); done(true); }
      sending = false; nx.disabled = false;
    }
  };
  f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); nx.click(); } });
  show(1);
})();
