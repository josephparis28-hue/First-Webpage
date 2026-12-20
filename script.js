/**
 * Joseph Paris | Portfolio navigation and interactive previews.
 */

const menuButton = document.querySelector('.menu-toggle');
if (menuButton) menuButton.hidden = false;
const primaryNav = document.querySelector('#primary-nav');
const yearElement = document.querySelector('#year');

/** Close the mobile navigation and reset the accessible button label. */
function closeMenu() {
  if (!menuButton || !primaryNav) {
    return;
  }

  primaryNav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation menu');
}

if (menuButton && primaryNav) {
  menuButton.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');

    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  });

  // Close the mobile menu after selecting a page section.
  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Keyboard support: Escape closes an open menu.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
      closeMenu();
      menuButton.focus();
    }
  });

  // Dismiss the menu when clicking elsewhere on the page.
  document.addEventListener('click', (event) => {
    if (
      !primaryNav.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });

  // Reset the mobile menu when returning to a desktop layout.
  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) {
      closeMenu();
    }
  });
}

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

document.documentElement.classList.add('enhanced');

// Basic links become preview controls once JavaScript is available.
const controls = [...document.querySelectorAll('.switcher a')].map((link) => {
  const panel = document.getElementById('preview-' + link.hash.slice(1));
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = link.textContent;
  button.setAttribute('aria-controls', panel.id);
  link.replaceWith(button);
  return { button, panel };
});

function showPreview(index) {
  controls.forEach(({ button, panel }, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    panel.hidden = i !== index;
    panel.classList.toggle('entering', i === index);
  });
}

controls.forEach(({ button }, i) => {
  button.addEventListener('click', () => showPreview(i));
  button.addEventListener('keydown', (event) => {
    const count = controls.length;
    const next = {
      ArrowRight: (i + 1) % count,
      ArrowLeft: (i + count - 1) % count,
      Home: 0,
      End: count - 1
    }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    showPreview(next);
    controls[next].button.focus();
  });
});
showPreview(0);

const header = document.querySelector('.site-header');
const sections = [...primaryNav.querySelectorAll('a')].map((link) => ({
  link,
  section: document.querySelector(link.hash)
}));
let pending = false;
let current;

function trackPosition() {
  pending = false;
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
  const line = header.offsetHeight + 48;
  let active;
  for (const { link, section } of sections) {
    if (section.getBoundingClientRect().top <= line || progress >= .999) active = link;
  }
  header.style.setProperty('--progress', progress);
  if (active !== current) {
    current?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    current = active;
  }
}

function queuePosition() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(trackPosition);
}

window.addEventListener('scroll', queuePosition, { passive: true });
window.addEventListener('resize', queuePosition);
window.addEventListener('pageshow', queuePosition);
queuePosition();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('h2, article, li')
    .forEach((element) => observer.observe(element));
}

// Color preference stays on this device.
const theme = document.querySelector('#theme');
function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  theme.textContent = light ? '☾' : '☼';
  theme.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  document.querySelector('meta[name="theme-color"]').content = light ? '#f7faf9' : '#06111f';
}
theme.hidden = false;
try { applyTheme(localStorage.getItem('jp-theme') === 'light'); } catch { applyTheme(false); }
theme.addEventListener('click', () => {
  const light = !document.documentElement.classList.contains('light');
  applyTheme(light);
  try { localStorage.setItem('jp-theme', light ? 'light' : 'dark'); } catch {}
});

// A small, fixed set of local commands. No user input is executed.
const terminal = document.querySelector('#terminal');
terminal.hidden = false;
terminal.addEventListener('submit', event => {
  event.preventDefault();
  const field = terminal.querySelector('input');
  const command = field.value.trim().toLowerCase();
  const replies = new Map([
    ['help', 'Commands: profile, skills, projects, goals, contact, clear'],
    ['profile', 'Joseph Paris · Computer Applications student'],
    ['skills', 'HTML, CSS, JavaScript · Learning C, C++, C# and Python'],
    ['projects', 'ROEH 111 · Open Door Church · Joseph Paris'],
    ['goals', 'Write cleaner code, test with people and learn from feedback.'],
    ['contact', 'Josephparis28@gmail.com'],
    ['clear', '']
  ]);
  const index = ['profile', 'projects', 'goals'].indexOf(command);
  if (index >= 0) showPreview(index);
  terminal.querySelector('output').textContent = replies.get(command) ?? 'Unknown command. Try help.';
  field.value = '';
  field.focus();
});

const filters = document.querySelector('.filters');
filters.hidden = false;
filters.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => {
    for (const option of filters.children) option.setAttribute('aria-pressed', String(option === button));
    for (const card of document.querySelectorAll('#projects .cards article')) {
      card.hidden = button.textContent !== 'All' && button.textContent !== card.dataset.category;
    }
  });
});

// Create a single live project frame only when requested.
const dialog = document.querySelector('dialog');
const stage = dialog.querySelector('.stage');
const sizes = [...dialog.querySelectorAll('.sizes button')];
let previewWidth;
function fitPreview() {
  const frame = stage.firstElementChild;
  if (!frame || !stage.clientWidth) return;
  const scale = Math.min(1, stage.clientWidth / previewWidth);
  frame.style.width = previewWidth + 'px';
  frame.style.height = Math.ceil(stage.clientHeight / scale) + 'px';
  frame.style.left = (stage.clientWidth - previewWidth * scale) / 2 + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  sizes.forEach(b => b.setAttribute('aria-pressed', String(+b.value === previewWidth)));
}
sizes.forEach(button => button.addEventListener('click', () => {
  previewWidth = +button.value;
  fitPreview();
}));
window.addEventListener('resize', fitPreview);
dialog.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => stage.replaceChildren());
if (window.self === window.top && dialog.showModal) {
  document.querySelectorAll('.launch').forEach(button => {
    const name = button.closest('article').querySelector('h3').textContent;
    button.hidden = false;
    button.setAttribute('aria-label', 'Preview ' + name);
    button.addEventListener('click', () => {
      const url = button.previousElementSibling.href;
      dialog.querySelector('#project-name').textContent = name;
      dialog.querySelector('#external').href = url;
      const frame = document.createElement('iframe');
      frame.title = name + ' website';
      frame.src = url;
      stage.replaceChildren(frame);
      previewWidth = window.innerWidth < 700 ? 390 : 1280;
      dialog.showModal();
      fitPreview();
    });
  });
}

/* Kingdom Ascension: progressive, reversible scroll illumination. */
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [...document.querySelectorAll('.ascension-chapter')];
  const hero = document.querySelector('.hero');
  const visible = new Set();
  let frame = 0;
  const paint = () => {
    frame = 0;
    if (preference.matches || document.hidden) return;
    const height = innerHeight;
    for (const el of visible) {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (height - rect.top) / (height + rect.height)));
      el.style.setProperty('--ascension-progress', progress.toFixed(3));
    }
  };
  const queue = () => { if (!frame && !preference.matches && !document.hidden) frame = requestAnimationFrame(paint); };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      queue();
    }, { rootMargin: '80px' });
    [hero, ...chapters].filter(Boolean).forEach(el => observer.observe(el));
    addEventListener('scroll', queue, {passive:true});
    addEventListener('resize', queue);
    document.addEventListener('visibilitychange', queue);
    preference.addEventListener('change', () => {
      if (preference.matches) {
        cancelAnimationFrame(frame); frame = 0;
        [hero, ...chapters].filter(Boolean).forEach(el => el.style.removeProperty('--ascension-progress'));
      } else queue();
    });
  }
})();
