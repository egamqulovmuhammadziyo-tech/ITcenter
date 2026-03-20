
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeStorageKey = 'preferred-theme';
const leadDraftStorageKey = 'lead-form-draft';
const telegramAdminUrl = 'https://t.me/ITCBeshariq_admin';
const leadApiUrl =
  window.location.protocol === 'file:'
    ? 'http://localhost:3000/api/leads'
    : '/api/leads';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function applyTheme(theme) {
  root.dataset.theme = theme;

  if (themeToggle) {
    const isLight = theme === 'light';
    const toggleIcon = themeToggle.querySelector('.theme-toggle-icon');
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Dark mode yoqish' : 'Light mode yoqish');
    themeToggle.setAttribute('title', isLight ? 'Dark mode yoqish' : 'Light mode yoqish');
    toggleIcon.classList.toggle('fa-sun', isLight);
    toggleIcon.classList.toggle('fa-moon', !isLight);
  }
}

function getInitialTheme() {
  const savedTheme = localStorage.getItem(themeStorageKey);
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

applyTheme(getInitialTheme());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    localStorage.setItem(themeStorageKey, nextTheme);
  });
}

// Nav scroll
const navbar = document.getElementById('navbar');
let navTicking = false;

function updateNavbarState() {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }
  navTicking = false;
}

window.addEventListener('scroll', () => {
  if (!navTicking) {
    window.requestAnimationFrame(updateNavbarState);
    navTicking = true;
  }
}, { passive: true });

updateNavbarState();

// Mobile menu
function toggleMenu() {
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) mobileMenu.classList.toggle('open');
}

// Reveal on scroll
if (prefersReducedMotion) {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

const roadmapTabs = Array.from(document.querySelectorAll('.rtab[data-roadmap-tab]'));
const roadmapContents = Array.from(document.querySelectorAll('.roadmap-content'));
const roadmapModules = Array.from(document.querySelectorAll('.rm-module'));

function setModuleState(moduleEl, isOpen) {
  if (!moduleEl) return;

  const weeks = moduleEl.querySelector('.rm-weeks');
  moduleEl.classList.toggle('open', isOpen);
  moduleEl.setAttribute('aria-expanded', String(isOpen));

  if (weeks) {
    weeks.style.maxHeight = isOpen ? `${weeks.scrollHeight}px` : '0px';
  }
}

function closeContentModules(contentEl) {
  contentEl.querySelectorAll('.rm-module').forEach(moduleEl => setModuleState(moduleEl, false));
}

function openFirstModule(contentEl) {
  const firstModule = contentEl.querySelector('.rm-module');
  if (firstModule) setModuleState(firstModule, true);
}

function switchTab(name) {
  const nextContent = document.getElementById(`rm-${name}`);
  if (!nextContent) return;

  roadmapTabs.forEach(tab => {
    const isActive = tab.dataset.roadmapTab === name;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  roadmapContents.forEach(content => {
    const isActive = content.id === `rm-${name}`;
    content.classList.toggle('active', isActive);
    content.hidden = !isActive;
    content.style.display = isActive ? 'block' : 'none';

    if (!isActive) {
      closeContentModules(content);
    }
  });

  openFirstModule(nextContent);
}

function toggleModule(el) {
  const moduleEl = el.classList.contains('rm-module') ? el : el.closest('.rm-module');
  if (!moduleEl) return;

  const parentContent = moduleEl.closest('.roadmap-content');
  const willOpen = !moduleEl.classList.contains('open');

  if (parentContent) {
    parentContent.querySelectorAll('.rm-module').forEach(item => {
      if (item !== moduleEl) setModuleState(item, false);
    });
  }

  setModuleState(moduleEl, willOpen);
}

roadmapTabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.roadmapTab));
});

roadmapModules.forEach(moduleEl => {
  const header = moduleEl.querySelector('.rm-module-hdr');
  if (!header) return;

  moduleEl.removeAttribute('onclick');
  header.setAttribute('role', 'button');
  header.setAttribute('tabindex', '0');

  header.addEventListener('click', () => toggleModule(moduleEl));
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleModule(moduleEl);
    }
  });
});

roadmapContents.forEach(content => {
  content.hidden = !content.classList.contains('active');
  content.style.display = content.classList.contains('active') ? 'block' : 'none';
  if (content.classList.contains('active')) {
    openFirstModule(content);
  } else {
    closeContentModules(content);
  }
});

const leadForm = document.getElementById('leadForm');
const leadStatus = document.getElementById('leadStatus');

function saveLeadDraft() {
  if (!leadForm) return;

  const payload = Object.fromEntries(new FormData(leadForm).entries());
  localStorage.setItem(leadDraftStorageKey, JSON.stringify(payload));
}

function restoreLeadDraft() {
  if (!leadForm) return;

  const savedDraft = localStorage.getItem(leadDraftStorageKey);
  if (!savedDraft) return;

  try {
    const payload = JSON.parse(savedDraft);

    Object.entries(payload).forEach(([key, value]) => {
      const field = leadForm.elements.namedItem(key);
      if (field && typeof value === 'string') {
        field.value = value;
      }
    });
  } catch (_error) {
    localStorage.removeItem(leadDraftStorageKey);
  }
}

function buildTelegramLeadUrl(payload) {
  const text = [
    "Assalomu alaykum, sayt orqali murojaat qoldirdim.",
    "",
    `Ism: ${payload.name || '-'}`,
    `Telefon: ${payload.phone || '-'}`,
    `Manzil: ${payload.address || '-'}`,
    `Kurs: ${payload.course || '-'}`,
    `Izoh: ${payload.message || '-'}`,
  ].join('\n');

  return `${telegramAdminUrl}?text=${encodeURIComponent(text)}`;
}

if (leadForm && leadStatus) {
  restoreLeadDraft();

  leadForm.querySelectorAll('input, select, textarea').forEach((field) => {
    if (field.type !== 'hidden') {
      field.addEventListener('input', saveLeadDraft);
      field.addEventListener('change', saveLeadDraft);
    }
  });

  leadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = leadForm.querySelector('button[type="submit"]');
    const formData = new FormData(leadForm);
    const payload = Object.fromEntries(formData.entries());

    leadStatus.className = 'lead-status';
    leadStatus.textContent = "Yuborilmoqda...";
    submitButton.disabled = true;

    try {
      const response = await fetch(leadApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await response.text();
      let result = null;

      if (rawText) {
        try {
          result = JSON.parse(rawText);
        } catch (_error) {
          result = null;
        }
      }

      if (!response.ok) {
        throw new Error(
          result?.message ||
            "Server javobi noto'g'ri. Sayt backend orqali ochilganini tekshiring.",
        );
      }

      if (!result?.ok) {
        throw new Error(
          result?.message ||
            "Lead yuborilmadi. Server yoki Telegram sozlamasini tekshiring.",
        );
      }

      leadStatus.classList.add('is-success');
      leadStatus.textContent = result.message;
      leadForm.reset();
      localStorage.removeItem(leadDraftStorageKey);
    } catch (error) {
      leadStatus.textContent = "Yuborishda uzilish bo'ldi. Telegramga yo'naltirilmoqda...";
      window.setTimeout(() => {
        window.location.href = buildTelegramLeadUrl(payload);
      }, 700);
    } finally {
      submitButton.disabled = false;
    }
  });
}

// FAQ accordion
function toggleFaq(el) {
  const wasOpen = el.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(f => f.classList.remove('open'));
  if (!wasOpen) el.classList.add('open');
}

// Counter animation for stats
function animateCount(el, target, suffix='') {
  const duration = 1800;
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const isFloat = String(target).includes('.');
    el.textContent = isFloat
      ? (eased * target).toFixed(1) + suffix
      : Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.stat-num').forEach(el => {
        // Only animate if it's a number (skip placeholders like [N]+)
        const txt = el.textContent;
        if (txt === '8') animateCount(el, 8, '');
      });
      statsObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('#stats').forEach(el => statsObserver.observe(el));

// Smooth scroll offset for fixed nav
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      const offset = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({
        top: offset,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  });
});

document.querySelectorAll('.nav-mobile a').forEach((link) => {
  link.addEventListener('click', () => {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) mobileMenu.classList.remove('open');
  });
});
