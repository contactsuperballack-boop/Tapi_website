(() => {
  'use strict';
  const C = window.TAPI_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const tr = (k) => (window.__tr ? window.__tr(k) : k);
  const TO = 'hello@tapitravels.com';
  const okEmail = (v) => /^\S+@\S+\.\S+$/.test(v.trim());
  const send = (subject, body) => { location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); };

  // ----- Account (sign in / sign up / reset) -----
  const si = $('f-signin'), su = $('f-signup');
  if (si || su) {
    const inline = !!C.inlineAuth;
    document.querySelectorAll('.acct-form').forEach((f) => { f.hidden = !inline; });
    document.querySelectorAll('.acct-go').forEach((g) => {
      g.hidden = inline;
      const a = g.querySelector('a'); if (a && C.appUrl) a.href = C.appUrl.replace(/\/?$/, '/') + '#/' + (si ? 'signin' : 'signup');
    });
    document.querySelectorAll('.pwt').forEach((b) => b.addEventListener('click', () => {
      const i = $(b.dataset.for), hid = i.type === 'password';
      i.type = hid ? 'text' : 'password'; b.textContent = tr(hid ? 'Hide' : 'Show'); b.setAttribute('aria-label', hid ? 'Hide password' : 'Show password');
    }));
    const HOME = (C.appUrl || '/app/').replace(/\/?$/, '/') + '#/trips';
    const post = async (path, body) => {
      let r;
      try { r = await fetch((C.apiBase || '') + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
      catch (e) { throw new Error('Could not reach the server. Check your connection and try again.'); }
      let d = {}; try { d = await r.json(); } catch (e) { /* no body */ }
      if (!r.ok) throw new Error(d.detail || d.title || 'Something went wrong. Please try again.');
      return d;
    };
    const enter = (tok, p) => { sessionStorage.setItem('tapi.auth', JSON.stringify({ kind: 'session', token: tok, principal: Object.assign({ type: 'session' }, p) })); location.href = HOME; };
    const busy = (f, on) => { const b = f.querySelector('button[type=submit]'); b.disabled = on; b.dataset.t = b.dataset.t || b.textContent; b.textContent = on ? 'One moment…' : b.dataset.t; };
    if (si && inline) {
      si.addEventListener('submit', async (e) => {
        e.preventDefault(); const er = $('si-err'); er.textContent = '';
        if (!okEmail($('si-e').value) || !$('si-p').value) { er.textContent = 'Enter your email and password.'; return; }
        busy(si, true);
        try { const r = await post('/v1/account/login', { email: $('si-e').value.trim(), password: $('si-p').value }); enter(r.token, r.principal); }
        catch (x) { er.textContent = x.message; busy(si, false); }
      });
      $('si-forgot').onclick = () => { si.hidden = true; $('f-forgot').hidden = false; };
      $('fg-back').onclick = () => { $('f-forgot').hidden = true; si.hidden = false; };
      $('f-forgot').addEventListener('submit', async (e) => {
        e.preventDefault(); const f = $('f-forgot'); $('fg-err').textContent = ''; $('fg-ok').textContent = '';
        if (!okEmail($('fg-e').value)) { $('fg-err').textContent = 'Enter a valid email address.'; return; }
        busy(f, true);
        try { await post('/v1/account/password-reset/request', { email: $('fg-e').value.trim() }); $('fg-ok').textContent = 'If that email has an account, a reset link is on its way.'; }
        catch (x) { $('fg-err').textContent = x.message; }
        busy(f, false);
      });
    }
    if (su && inline) {
      su.addEventListener('submit', async (e) => {
        e.preventDefault(); const er = $('su-err'); er.textContent = ''; $('su-ok').textContent = '';
        if (!$('su-f').value.trim() || !$('su-l').value.trim()) { er.textContent = 'Enter your first and last name.'; return; }
        if (!okEmail($('su-e').value)) { er.textContent = 'Enter a valid email address.'; return; }
        if (!$('su-p').value) { er.textContent = 'Choose a password.'; return; }
        busy(su, true);
        const b = { email: $('su-e').value.trim(), password: $('su-p').value, firstName: $('su-f').value.trim(), lastName: $('su-l').value.trim() };
        try { await post('/v1/account/signup', b); } catch (x) { er.textContent = x.message; busy(su, false); return; }
        try { const r = await post('/v1/account/login', { email: b.email, password: b.password }); $('su-ok').textContent = 'Account created. We sent a confirmation link to your email. Taking you to the app…'; setTimeout(() => enter(r.token, r.principal), 1400); }
        catch (x) { busy(su, false); er.textContent = 'If this email is new, we sent a confirmation link. If you already have an account, sign in instead.'; }
      });
    }
  }

  // ----- Demo wizard -----
  const w = $('wiz');
  if (w) {
    let step = 1; const st = { type: '' };
    const panes = [...w.querySelectorAll('.wp')], dots = [...w.querySelectorAll('.wst li')], nx = $('w-next'), bk = $('w-back');
    const show = (n) => { step = n; panes.forEach((p) => p.classList.toggle('on', +p.dataset.s === n)); dots.forEach((d, i) => d.classList.toggle('on', i < Math.min(n, 3))); bk.hidden = n === 1 || n === 4; $('w-nav').hidden = n === 4; nx.textContent = tr(n === 3 ? 'Send request' : 'Continue'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    w.querySelectorAll('.opt').forEach((o) => { o.setAttribute('role', 'radio'); o.onclick = () => { w.querySelectorAll('.opt').forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-checked', 'false'); }); o.classList.add('sel'); o.setAttribute('aria-checked', 'true'); st.type = o.dataset.v; $('w-e1').textContent = ''; }; });
    w.querySelectorAll('.tgl,.tm').forEach((c) => c.onclick = () => { if (c.classList.contains('tm')) w.querySelectorAll('.tm').forEach((x) => x !== c && x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
    bk.onclick = () => show(step - 1);
    nx.onclick = () => {
      if (step === 1) { if (!st.type) { $('w-e1').textContent = 'Pick the option that fits best.'; return; } show(2); }
      else if (step === 2) { const e = $('w-e2'); if (!$('w-n').value.trim()) { e.textContent = 'Add your name.'; return; } if (!okEmail($('w-em').value)) { e.textContent = 'Enter a valid email address.'; return; } e.textContent = ''; show(3); }
      else if (step === 3) {
        const ints = [...w.querySelectorAll('.tgl[aria-pressed=true]')].map((x) => x.textContent), tm = [...w.querySelectorAll('.tm[aria-pressed=true]')].map((x) => x.textContent);
        const lines = ['Name: ' + $('w-n').value.trim(), 'Email: ' + $('w-em').value.trim(), 'Company: ' + ($('w-co').value.trim() || '-'), 'Phone or WhatsApp: ' + ($('w-ph').value.trim() || '-'), 'I am a: ' + st.type, 'Interested in: ' + (ints.join(', ') || '-'), 'Best time: ' + (tm.join(', ') || '-'), '', 'Notes: ' + ($('w-ms').value.trim() || '-')];
        const txt = 'Hi Tapi, I would like a demo.\n\n' + lines.join('\n');
        $('w-pre').textContent = txt; $('w-sum').textContent = 'Thanks, ' + $('w-n').value.trim().split(' ')[0] + '. We’ll reach out at ' + $('w-em').value.trim() + '.';
        show(4); send('Tapi demo request', txt);
      }
    };
    $('w-copy').onclick = async () => { try { await navigator.clipboard.writeText($('w-pre').textContent); $('w-copy').textContent = tr('Copied'); } catch (e) { $('w-copy').textContent = 'Select the text to copy'; } };
  }

  // ----- Contact form -----
  const cf = $('cf');
  if (cf) {
    let topic = '';
    cf.querySelectorAll('.tp').forEach((c) => c.onclick = () => { cf.querySelectorAll('.tp').forEach((x) => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); topic = c.textContent; });
    cf.addEventListener('submit', (e) => {
      e.preventDefault(); const er = $('c-err'); er.textContent = ''; $('c-ok').textContent = '';
      if (!topic) { er.textContent = 'Choose what this is about.'; return; }
      if (!$('c-n').value.trim() || !okEmail($('c-e').value) || !$('c-m').value.trim()) { er.textContent = 'Add your name, a valid email and a message.'; return; }
      $('c-ok').textContent = 'Your email app is opening with the message ready to send.';
      send('Tapi: ' + topic, 'From: ' + $('c-n').value.trim() + ' (' + $('c-e').value.trim() + ')\n\n' + $('c-m').value.trim());
    });
  }
})();
