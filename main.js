'use strict';
// ── NAV ─────────────────────────────────────────────────────────────────
const nav = document.getElementById('mainNav');
let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(() => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
      scrollTicking = false;
    });
    scrollTicking = true;
  }
}, {passive:true});

// ── REVEAL OBSERVER ──────────────────────────────────────────────────────
const revClasses = ['.reveal','.reveal-left','.reveal-right','.reveal-scale'];
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revObs.unobserve(e.target); } });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll(revClasses.join(',')).forEach(el => revObs.observe(el));

// ── COUNTER ANIMATION ────────────────────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const start = performance.now();
  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(target * ease);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(tick);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-target]').forEach(el => counterObs.observe(el));

// ── LIGHTBOX ─────────────────────────────────────────────────────────────
const lightbox  = document.getElementById('lightbox');
const lbImg     = document.getElementById('lbImg');
const lbTitle   = document.getElementById('lbTitle');
const lbClose   = document.getElementById('lbClose');

function openLightbox(img, title) {
  lbImg.src = img;
  lbImg.alt = title;
  lbTitle.textContent = title;
  lightbox.hidden = false;
  if (navigator.vibrate) navigator.vibrate(10);
  document.body.style.overflow = 'hidden';
  lbClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  lbImg.src = '';
  document.body.style.overflow = '';
}

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

// ── PORTFOLIO GRID ────────────────────────────────────────────────────────
const track = document.getElementById('bhTrack');

// Click to open lightbox (works on desktop and mobile)
track.addEventListener('click', e => {
  const card = e.target.closest('.bh-card[data-img]');
  if (card) openLightbox(card.dataset.img, card.dataset.title);
});

// Keyboard accessibility
track.querySelectorAll('.bh-card[data-img]').forEach(card => {
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox(card.dataset.img, card.dataset.title);
    }
  });
});

// ── FAQ ──────────────────────────────────────────────────────────────────
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
    if (!isOpen) {
      item.classList.add('open');
      if (navigator.vibrate) navigator.vibrate(8);
    }
  });
});

// ── SMOOTH SCROLL for anchor links ───────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ── HOVER RIPPLE on CTA buttons ──────────────────────────────────────────
(window.requestIdleCallback ? window.requestIdleCallback : function(fn){ setTimeout(fn, 0); })(function() {
  document.querySelectorAll('.btn-primary,.btn-wpp,.svc-cta').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const r = document.createElement('span');
      r.style.cssText = `position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:rgba(255,255,255,0.25);pointer-events:none;transform:scale(0);left:${x}px;top:${y}px;animation:ripple .6s ease-out forwards`;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(r);
      setTimeout(() => r.remove(), 600);
    });
  });
});

// ── MENU MOBILE HAMBURGER ─────────────────────────────────────────────────
(function() {
  const btn = document.getElementById('navHamburger');
  const menu = document.getElementById('navMobile');
  if (!btn || !menu) return;

  function openMenu() {
    btn.classList.add('open');
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    btn.classList.remove('open');
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  btn.addEventListener('click', () => {
    btn.classList.contains('open') ? closeMenu() : openMenu();
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.classList.contains('open')) closeMenu();
  });
})();
