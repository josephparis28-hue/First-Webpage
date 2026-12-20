/**
 * Joseph Paris | Portfolio navigation and interactive previews.
 */

const menuButton = document.querySelector('.menu-toggle');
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
    if (window.innerWidth > 650) {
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
  document.querySelectorAll('h2, .skill-card, .project-card, .goal-item')
    .forEach((element) => observer.observe(element));
}
