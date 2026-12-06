/* Benjamen Beady, portfolio scripts */

// Header border once the page scrolls
const header = document.querySelector('.site-header');
const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
if (toggle && nav) {
  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
}

// Footer year
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// Screenshot fallback: if a live screenshot fails, show the domain instead
document.querySelectorAll('.screen img[data-shot]').forEach((img) => {
  img.addEventListener('error', () => img.remove());
});

// Project filters (projects page)
const filterBar = document.querySelector('.filters');
if (filterBar) {
  const cases = [...document.querySelectorAll('.case')];
  const count = document.querySelector('[data-count]');
  const apply = (type) => {
    let shown = 0;
    cases.forEach((c) => {
      const match = type === 'all' || c.dataset.type === type;
      c.hidden = !match;
      if (match) shown++;
    });
    if (count) count.textContent = `Showing ${shown} of ${cases.length} projects`;
    filterBar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === type)));
  };
  filterBar.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-filter]');
    if (b) apply(b.dataset.filter);
  });
  // If someone lands on a hidden case via a link, make sure it shows
  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target && target.classList.contains('case')) apply('all');
  }
  apply('all');
}

// Project inquiry form (get a site page)
const form = document.getElementById('inquiry');
if (form) {
  const rules = {
    name: (v) => (v ? '' : 'Enter your name.'),
    email: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'Enter an email address I can reply to.'),
    'project-type': (v) => (v ? '' : 'Choose the closest project type.'),
    description: (v) => (v.length >= 10 ? '' : 'Add a few sentences about the project.'),
  };
  const ok = document.getElementById('form-ok');
  const bad = document.getElementById('form-bad');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    ok.hidden = true; bad.hidden = true;
    let first = null;
    Object.entries(rules).forEach(([id, test]) => {
      const el = document.getElementById(id);
      const msg = test(el.value.trim());
      const err = form.querySelector(`[data-err="${id}"]`);
      err.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !first) first = el;
    });
    if (first) { first.focus(); return; }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending inquiry';
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch('https://formspree.io/f/mdajgaoj', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Request failed');
      form.reset();
      ok.hidden = false;
      btn.textContent = 'Inquiry sent';
      ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch {
      bad.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Send inquiry';
    }
  });
}
