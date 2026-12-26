(() => {
  'use strict';
  const doc = document;
  doc.documentElement.classList.add('js');

  /* ---------- Language: German lives in the page, English and Turkish in js/i18n.js ---------- */
  const DICTS = { en: window.DUETT_EN || {}, tr: window.DUETT_TR || {} };
  const LANGS = ['de', 'en', 'tr'];
  const DE = {
    'meta.title': doc.title,
    'meta.desc': doc.querySelector('meta[name="description"]').content,
  };
  const attrItems = el => el.dataset.i18nAttr.split(';').map(s => s.split(':'));
  for (const el of doc.querySelectorAll('[data-i18n]')) DE[el.dataset.i18n] ??= el.textContent;
  for (const el of doc.querySelectorAll('[data-i18n-attr]'))
    for (const [attr, key] of attrItems(el)) DE[key] ??= el.getAttribute(attr);

  let lang = 'de';
  const tr = key => (lang === 'de' ? DE : DICTS[lang])[key] ?? DE[key];
  function apply(next) {
    lang = LANGS.includes(next) ? next : 'de';
    doc.documentElement.lang = lang;
    doc.title = tr('meta.title');
    doc.querySelector('meta[name="description"]').content = tr('meta.desc');
    for (const el of doc.querySelectorAll('[data-i18n]')) el.textContent = tr(el.dataset.i18n);
    for (const el of doc.querySelectorAll('[data-i18n-attr]'))
      for (const [attr, key] of attrItems(el)) el.setAttribute(attr, tr(key));
    for (const a of doc.querySelectorAll('[data-lang]')) {
      if (a.dataset.lang === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
    const url = new URL(location.href);
    if (lang === 'de') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    try { localStorage.setItem('duett-lang', lang); } catch {}
    if (active) show(active, false);
    refreshChain();
  }
  doc.addEventListener('click', e => {
    const a = e.target.closest('[data-lang]');
    if (!a) return;
    e.preventDefault();
    apply(a.dataset.lang);
    const pop = a.closest('[popover]');
    if (pop?.matches(':popover-open')) pop.hidePopover();
  });
  // For checks: keys on the page with no English or Turkish string.
  window.__i18nMissing = () => Object.keys(DE).flatMap(k => ['en', 'tr'].filter(l => !(k in DICTS[l])).map(l => `${l}:${k}`));

  /* ---------- Project index ---------- */
  const rows = [...doc.querySelectorAll('.index li')];
  const preview = doc.querySelector('.preview');
  const pImg = preview?.querySelector('img');
  const pCap = preview?.querySelector('figcaption');
  const sectorName = s => doc.querySelector(`[data-filter="${s}"] span`)?.textContent ?? '';
  let active = null;

  function show(li, swap = true) {
    if (!li || !preview) return;
    active = li;
    for (const r of rows) r.querySelector('button').toggleAttribute('aria-current', r === li);
    li.querySelector('button').setAttribute('aria-current', 'true');
    const name = li.querySelector('.name').textContent;
    const meta = li.querySelector('.meta').textContent;
    pCap.innerHTML = '';
    const b = doc.createElement('b'); b.textContent = name;
    pCap.append(b, ` · ${meta} · ${sectorName(li.dataset.sector)}`);
    const src = `img/${li.dataset.img}.jpg`;
    pImg.alt = name;
    if (!pImg.src.endsWith(src)) {
      if (swap) pImg.classList.add('swap');
      const next = new Image();
      next.onload = next.onerror = () => { if (active === li) { pImg.src = src; pImg.classList.remove('swap'); } };
      next.src = src;
    }
  }
  for (const li of rows) {
    const btn = li.querySelector('button');
    btn.addEventListener('pointerenter', () => show(li));
    btn.addEventListener('focus', () => show(li));
    btn.addEventListener('click', () => show(li));
  }

  const filters = [...doc.querySelectorAll('[data-filter]')];
  for (const f of filters) {
    const s = f.dataset.filter;
    f.querySelector('small').textContent = s === 'all' ? rows.length : rows.filter(r => r.dataset.sector === s).length;
    f.addEventListener('click', () => {
      for (const o of filters) o.setAttribute('aria-pressed', String(o === f));
      for (const r of rows) r.hidden = !(s === 'all' || r.dataset.sector === s);
      if (!active || active.hidden) show(rows.find(r => !r.hidden));
    });
  }

  /* ---------- Contact form → mailto, with a copy fallback ---------- */
  const DE_EXTRA = { 'form.copied': 'Kopiert.', 'form.copy.fail': 'Kopieren hat nicht geklappt. Bitte markieren Sie den Text und kopieren Sie ihn von Hand.' };
  const say = key => (lang === 'de' ? DE_EXTRA[key] ?? DE[key] : DICTS[lang][key]) ?? DE_EXTRA[key];
  const MAIL = {
    de: { subject: 'Projektanfrage: ', general: 'allgemein', label: 'Betreff' },
    en: { subject: 'Project enquiry: ', general: 'general', label: 'Subject' },
    tr: { subject: 'Proje talebi: ', general: 'genel', label: 'Konu' },
  };
  const form = doc.getElementById('contact-form');
  if (form) {
    const done = form.querySelector('.form-done');
    const draft = done.querySelector('textarea');
    const status = done.querySelector('.done-status');
    const mark = (field, bad) => {
      field.setAttribute('aria-invalid', String(bad));
      doc.getElementById(field.getAttribute('aria-describedby')).hidden = !bad;
    };
    for (const f of [form.name, form.message]) f.addEventListener('input', () => { if (f.value.trim()) mark(f, false); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const name = (d.get('name') || '').trim();
      const msg = (d.get('message') || '').trim();
      mark(form.name, !name); mark(form.message, !msg);
      if (!name || !msg) { (name ? form.message : form.name).focus(); return; }
      const company = (d.get('company') || '').trim();
      const type = d.get('type');
      const m = MAIL[lang];
      const subject = m.subject + (type || m.general) + (company ? ' – ' + company : '');
      const body = `${msg}\n\n${name}${company ? '\n' + company : ''}`;
      const href = `mailto:office@duettbau.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      draft.value = `${m.label}: ${subject}\n\n${body}`;
      done.querySelector('.done-mail').href = href;
      status.textContent = '';
      done.hidden = false;
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      location.href = href;
    });
    done.querySelector('.done-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(draft.value); status.textContent = say('form.copied'); }
      catch { draft.select(); status.textContent = say('form.copy.fail'); }
    });
  }

  /* ---------- Sectors × services: tabs light up the chain ---------- */
  const tabs = [...doc.querySelectorAll('.cap-tabs [role="tab"]')];
  const chain = [...doc.querySelectorAll('.chain li')];
  const chainH = doc.getElementById('chain-h');
  for (const li of chain) li.append(Object.assign(doc.createElement('span'), { className: 'vh' }));
  let picked = null;
  /* The list heading names the chosen sector; highlighted items also say so to screen readers. */
  function refreshChain() {
    if (!picked || !chainH) return;
    let name = picked.textContent.trim();
    if (lang === 'en') name = name.toLowerCase();
    chainH.textContent = tr('cap.chain.for').replace('{s}', name);
    for (const li of chain) li.querySelector('.vh').textContent = li.classList.contains('on') ? ` (${tr('cap.chain.on')})` : '';
  }
  function pick(tab, focus) {
    picked = tab;
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      doc.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    const caps = doc.getElementById(tab.getAttribute('aria-controls')).dataset.caps.split(' ');
    for (const li of chain) li.classList.toggle('on', caps.includes(li.dataset.cap));
    refreshChain();
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); pick(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); pick(tabs[tabs.length - 1], true); }
    });
  });
  if (tabs.length) pick(tabs[0]);

  /* ---------- Reveal on scroll ---------- */
  const targets = doc.querySelectorAll('.ts-flow > :not(.result, .band), .band > *, .foot');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const t of targets) { t.classList.add('reveal'); io.observe(t); }
  }

  /* ---------- Start ---------- */
  for (const y of doc.querySelectorAll('[data-year]')) y.textContent = new Date().getFullYear();
  let start = new URLSearchParams(location.search).get('lang');
  if (!start) { try { start = localStorage.getItem('duett-lang'); } catch {} }
  show(rows[0], false);
  apply(start || 'de');
})();
