'use strict';
const site = document.body;
const q = (selector) => site.querySelector(selector);
const sections = [...site.querySelectorAll('.block')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = q('.language');
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const themeButton = q('.theme');
function theme(dark) {
  site.classList.toggle('ink', dark);
  q('.theme').innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' +
    (dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'
      : '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>') +
    '</svg>';
  themeButton.setAttribute('aria-label', dark ? themeButton.dataset.light : themeButton.dataset.dark);
}
let saved;
try {
  saved = localStorage.getItem('mf-theme');
} catch {}
theme(saved !== 'light');
themeButton.onclick = () => {
  const dark = !site.classList.contains('ink');
  theme(dark);
  try {
    localStorage.setItem('mf-theme', dark ? 'dark' : 'light');
  } catch {}
};

const wallet = q('.wallet');
function fold(open) {
  wallet.classList.toggle('open', open);
  wallet.setAttribute('aria-expanded', String(open));
}
wallet.disabled = false;
wallet.onclick = () => fold(!wallet.classList.contains('open'));

const rows = [...site.querySelectorAll('.list button')];
const parts = q('.wheel svg').children;
const label = q('.wheel small'),
  total = q('.wheel strong');
const all = [label.textContent, total.textContent];
function select(index) {
  rows.forEach((row, i) => {
    const selected = index === i;
    row.disabled = false;
    row.setAttribute('aria-expanded', String(selected));
    row.nextElementSibling.setAttribute('aria-hidden', String(!selected));
    parts[i].style.opacity = selected || index === -1 ? 1 : 0.22;
  });
  label.textContent = index < 0 ? all[0] : rows[index].dataset.name;
  total.textContent = index < 0 ? all[1] : rows[index].querySelector('strong').textContent;
}
select(-1);
rows.forEach((row, i) => (row.onclick = () => select(row.getAttribute('aria-expanded') === 'true' ? -1 : i)));

const action = q('.action'),
  heading = q('.import strong'),
  source = q('.via');
const original = [action.textContent, heading.textContent, source.textContent];
action.onclick = () => {
  const paired = q('.import').classList.toggle('paired');
  action.textContent = paired ? action.dataset.again : original[0];
  heading.textContent = paired ? action.dataset.linked : original[1];
  source.textContent = paired ? 'Wallet + SMS' : original[2];
  q('.result').textContent = paired ? action.dataset.result : '';
  q('.second').setAttribute('aria-hidden', String(paired));
};

const next = q('.next');
const topOf = (section) => section.getBoundingClientRect().top + scrollY - q('header').offsetHeight;
q('.up').onclick = () => window.scrollTo(0, 0);
next.onclick = () => {
  const target = sections.find((section) => topOf(section) > scrollY + 12);
  window.scrollTo(
    0,
    next.classList.contains('end') ? 0 : target ? topOf(target) : document.documentElement.scrollHeight,
  );
};
const header = q('header');
let ticking = false;
function progress() {
  const ratio = Math.max(
    0,
    Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
  );
  header.style.setProperty('--read', ratio);
  const end = ratio > 0.995;
  if (end !== next.classList.contains('end')) {
    next.classList.toggle('end', end);
    next.setAttribute('aria-label', end ? next.dataset.up : next.dataset.next);
  }
  ticking = false;
}
function schedule() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(progress);
  }
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(site);
site.classList.remove('static');
if ('IntersectionObserver' in window && !reduced.matches) {
  fold(false);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('shown');
        if (entry.target.contains(wallet)) fold(true);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 },
  );
  sections.forEach((section) => observer.observe(section));
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    observer.disconnect();
    sections.forEach((section) => section.classList.add('shown'));
  });
} else sections.forEach((section) => section.classList.add('shown'));
progress();
