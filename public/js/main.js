/* ============================================================
   INSIDE. — Main JS  v2.0
   Loader · Cursor · Transitions · Reveal · Parallax · Magnetic
   ============================================================ */

'use strict';

/* ── PAGE LOADER ─────────────────────────────────────────────── */
const loader = document.getElementById('pageLoader');
if (loader) {
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('done');
      setTimeout(() => loader.remove(), 800);
    }, 1900);
  });
}

/* ── PAGE TRANSITION ─────────────────────────────────────────── */
const overlay = document.createElement('div');
overlay.id = 'pageTransition';
document.body.appendChild(overlay);

document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('http') ||
      href.startsWith('mailto') || href.startsWith('tel') ||
      a.target === '_blank' || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  overlay.style.transform = 'scaleY(1)';
  overlay.style.transformOrigin = 'bottom';
  setTimeout(() => { window.location.href = href; }, 560);
});

window.addEventListener('pageshow', e => {
  overlay.style.transition = 'none';
  overlay.style.transform = 'scaleY(0)';
  overlay.style.transformOrigin = 'top';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.style.transition = 'transform .6s cubic-bezier(.785,.135,.15,.86)';
    });
  });
});

/* ── CUSTOM CURSOR ───────────────────────────────────────────── */
if (window.matchMedia('(pointer:fine)').matches) {
  const dot  = document.createElement('div');
  const ring = document.createElement('div');
  dot.id  = 'cursorDot';
  ring.id = 'cursorRing';

  const dotStyle = {
    position: 'fixed', width: '6px', height: '6px',
    borderRadius: '50%', background: '#b8935a',
    pointerEvents: 'none', zIndex: '10002',
    transform: 'translate(-50%,-50%)',
    transition: 'width .3s, height .3s, background .3s',
    mixBlendMode: 'normal',
  };
  const ringStyle = {
    position: 'fixed', width: '38px', height: '38px',
    borderRadius: '50%',
    border: '1px solid rgba(184,147,90,.5)',
    pointerEvents: 'none', zIndex: '10001',
    transform: 'translate(-50%,-50%)',
    transition: 'width .4s cubic-bezier(.19,1,.22,1), height .4s cubic-bezier(.19,1,.22,1), border-color .4s, opacity .4s',
  };
  Object.assign(dot.style, dotStyle);
  Object.assign(ring.style, ringStyle);
  document.body.append(dot, ring);

  let mx = 0, my = 0, rx = window.innerWidth / 2, ry = window.innerHeight / 2;
  let visible = false;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!visible) {
      dot.style.opacity = '1'; ring.style.opacity = '1';
      visible = true;
    }
  });
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0'; ring.style.opacity = '0'; visible = false;
  });

  dot.style.opacity = '0'; ring.style.opacity = '0';

  (function tick() {
    rx += (mx - rx) * .1;
    ry += (my - ry) * .1;
    dot.style.left  = mx + 'px'; dot.style.top  = my + 'px';
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(tick);
  })();

  const expand = () => {
    dot.style.width = '4px'; dot.style.height = '4px';
    ring.style.width = '56px'; ring.style.height = '56px';
    ring.style.borderColor = 'rgba(184,147,90,.28)';
  };
  const shrink = () => {
    dot.style.width = '6px'; dot.style.height = '6px';
    ring.style.width = '38px'; ring.style.height = '38px';
    ring.style.borderColor = 'rgba(184,147,90,.5)';
  };
  document.querySelectorAll('a, button, .filter-btn, .project-card__link, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', expand);
    el.addEventListener('mouseleave', shrink);
  });
}

/* ── NAV ─────────────────────────────────────────────────────── */
const nav = document.getElementById('mainNav');
if (nav) {
  const syncNav = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();
  if (!document.querySelector('.hero')) nav.classList.add('scrolled');
}

/* ── MOBILE MENU ─────────────────────────────────────────────── */
const toggle   = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (toggle && navLinks) {
  toggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* ── HERO PARALLAX ───────────────────────────────────────────── */
const heroImg = document.querySelector('.hero__img--active');
if (heroImg && !window.matchMedia('(max-width:768px)').matches) {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const sy = window.scrollY;
        heroImg.style.transform = `scale(1.03) translateY(${sy * 0.14}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ── PROJECT HERO KEN BURNS ──────────────────────────────────── */
const phImg = document.querySelector('.project-hero__img');
if (phImg) requestAnimationFrame(() => phImg.classList.add('in'));

/* ── SCROLL REVEAL ───────────────────────────────────────────── */
function initReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-reveal]').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const selectors = [
    '.project-card', '.stat', '.contact-detail', '.about-strip__text',
    '.about-strip__stat', '.section__header', '.contact-info > *',
    '.contact-form', '.project-detail__desc', '.project-detail__meta-box',
    '.project-gallery__item', '.cta-section__inner', '.footer__inner > *',
    '.page-hero__label', '.page-hero__title',
  ];

  const els = document.querySelectorAll(selectors.join(','));

  // Stagger delays
  document.querySelectorAll('.projects-grid .project-card').forEach((c, i) => { c.dataset.delay = i * 75; });
  document.querySelectorAll('.stat').forEach((s, i) => { s.dataset.delay = i * 95; });
  document.querySelectorAll('.contact-detail').forEach((d, i) => { d.dataset.delay = i * 60; });
  document.querySelectorAll('.project-gallery__item').forEach((g, i) => { g.dataset.delay = i * 65; });
  document.querySelectorAll('.footer__inner > *').forEach((f, i) => { f.dataset.delay = i * 90; });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const d = parseInt(e.target.dataset.delay || 0);
      setTimeout(() => {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
      }, d);
      io.unobserve(e.target);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(34px)';
    el.style.transition = 'opacity .85s cubic-bezier(.19,1,.22,1), transform .85s cubic-bezier(.19,1,.22,1)';
    io.observe(el);
  });
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', initReveal)
  : initReveal();

/* ── COUNT-UP NUMBERS ────────────────────────────────────────── */
if ('IntersectionObserver' in window) {
  const countIo = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const raw = parseInt(el.textContent.replace(/\D/g, ''));
      const suffix = el.textContent.replace(/[\d]/g, '');
      if (isNaN(raw) || raw === 0) return;
      let start = null;
      const dur = 1600;
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(eased * raw) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countIo.unobserve(el);
    });
  }, { threshold: .5 });
  document.querySelectorAll('.stat__num').forEach(s => countIo.observe(s));
}

/* ── MAGNETIC BUTTONS ────────────────────────────────────────── */
if (!window.matchMedia('(max-width:768px)').matches) {
  document.querySelectorAll('.btn, .nav__link').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * .14;
      const y = (e.clientY - r.top - r.height / 2) * .18;
      btn.style.transform = `translate(${x}px,${y}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)';
      btn.style.transform = '';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });
}

/* ── LAZY IMAGE FADE ─────────────────────────────────────────── */
document.querySelectorAll('img[loading="lazy"]').forEach(img => {
  if (img.complete) { img.classList.add('loaded'); return; }
  img.addEventListener('load', () => img.classList.add('loaded'));
});

/* ── SMOOTH ANCHOR SCROLL ────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── ACTIVE NAV LINK ─────────────────────────────────────────── */
(function() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav__link').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (href !== '/' && path.startsWith(href))) {
      a.style.color = 'var(--accent)';
      a.style.setProperty('--active', '1');
    }
  });
})();
