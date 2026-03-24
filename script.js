/**
 * The Art of Fading — script.js
 * Interactions: navbar scroll, mobile menu, intersection observer,
 * smooth scroll, back-to-top, active nav link tracking, year update.
 */

'use strict';

/* ============================================================
   DOM REFERENCES
   ============================================================ */
const navbar       = document.getElementById('navbar');
const hamburger    = document.getElementById('hamburger');
const navLinks     = document.getElementById('navLinks');
const mobileOverlay = document.getElementById('mobileOverlay');
const backToTop    = document.getElementById('backToTop');
const currentYear  = document.getElementById('currentYear');
const allNavLinks  = document.querySelectorAll('.nav-link');
const sections     = document.querySelectorAll('section[id], div[id]');

/* ============================================================
   CURRENT YEAR
   ============================================================ */
if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* ============================================================
   NAVBAR — SCROLL EFFECT
   ============================================================ */
let lastScrollY = 0;
let scrollTicking = false;

function handleNavbarScroll() {
  const scrollY = window.scrollY;

  if (scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Back to top visibility
  if (scrollY > 400) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }

  lastScrollY = scrollY;
  scrollTicking = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(handleNavbarScroll);
    scrollTicking = true;
  }
}, { passive: true });

// Run once on load
handleNavbarScroll();

/* ============================================================
   MOBILE MENU
   ============================================================ */
function openMenu() {
  navLinks.classList.add('open');
  mobileOverlay.classList.add('active');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  mobileOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navLinks.classList.remove('open');
  mobileOverlay.classList.remove('active');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.contains('open');
  if (isOpen) closeMenu();
  else openMenu();
});

mobileOverlay.addEventListener('click', closeMenu);

// Close menu when a nav link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    closeMenu();
  });
});

// Close menu on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMenu();
    hamburger.focus();
  }
});

/* ============================================================
   INTERSECTION OBSERVER — scroll animations
   ============================================================ */
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
};

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      scrollObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => {
  scrollObserver.observe(el);
});

/* ============================================================
   ACTIVE NAV LINK — Intersection Observer
   ============================================================ */
const sectionObserverOptions = {
  threshold: 0.25,
  rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '72')}px 0px -40% 0px`
};

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      allNavLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${id}`) {
          link.classList.add('active');
        }
      });
    }
  });
}, sectionObserverOptions);

document.querySelectorAll('section[id]').forEach(section => {
  sectionObserver.observe(section);
});

/* ============================================================
   SMOOTH SCROLL — anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    const navH = navbar.offsetHeight || 72;
    const targetY = target.getBoundingClientRect().top + window.scrollY - navH;

    window.scrollTo({
      top: targetY,
      behavior: 'smooth'
    });

    // Update URL without triggering a jump
    history.pushState(null, null, href);
  });
});

/* ============================================================
   BACK TO TOP
   ============================================================ */
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   GALLERY LIGHTBOX (minimal, accessible)
   ============================================================ */
const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach((item, index) => {
  // Make gallery items focusable for keyboard users
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');

  const img = item.querySelector('img');
  const label = item.querySelector('.gallery-overlay span');
  if (img && label) {
    item.setAttribute('aria-label', `View image: ${label.textContent}`);
  }

  item.addEventListener('click', () => openLightbox(item));
  item.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox(item);
    }
  });
});

function openLightbox(item) {
  const img = item.querySelector('img');
  if (!img) return;

  // Create lightbox
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Image viewer');

  lightbox.innerHTML = `
    <div class="lightbox-backdrop"></div>
    <div class="lightbox-content">
      <button class="lightbox-close" aria-label="Close image viewer">
        <i class="fa-solid fa-xmark"></i>
      </button>
      <img src="${img.src}" alt="${img.alt}" />
    </div>
  `;

  // Styles injected inline to keep this self-contained
  const style = document.createElement('style');
  style.textContent = `
    .lightbox {
      position: fixed; inset: 0; z-index: 2000;
      display: flex; align-items: center; justify-content: center;
      padding: 1rem;
      animation: fadeIn 0.25s ease;
    }
    .lightbox-backdrop {
      position: absolute; inset: 0;
      background: rgba(0,0,0,.92);
      backdrop-filter: blur(8px);
      cursor: pointer;
    }
    .lightbox-content {
      position: relative; z-index: 1;
      max-width: min(90vw, 1100px);
      max-height: 90svh;
      display: flex; align-items: center; justify-content: center;
      animation: scaleIn 0.3s ease;
    }
    .lightbox-content img {
      max-width: 100%; max-height: 90svh;
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 8px 60px rgba(0,0,0,.8);
    }
    .lightbox-close {
      position: absolute; top: -3rem; right: 0;
      width: 42px; height: 42px;
      background: rgba(139,0,0,.8); border: 1px solid rgba(139,0,0,.5);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-size: 1.1rem;
      cursor: pointer;
      transition: background 0.2s ease, transform 0.2s ease;
    }
    .lightbox-close:hover { background: #8B0000; transform: scale(1.1); }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.9); }
      to   { opacity: 1; transform: scale(1); }
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(lightbox);
  document.body.style.overflow = 'hidden';

  const closeBtn = lightbox.querySelector('.lightbox-close');
  const backdrop = lightbox.querySelector('.lightbox-backdrop');

  closeBtn.focus();

  function closeLightbox() {
    lightbox.style.animation = 'fadeIn 0.2s ease reverse';
    setTimeout(() => {
      lightbox.remove();
      style.remove();
      document.body.style.overflow = '';
    }, 180);
  }

  closeBtn.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      closeLightbox();
      document.removeEventListener('keydown', escHandler);
    }
  });
}

/* ============================================================
   HERO ANIMATIONS — enforce opacity for delayed items
   ============================================================ */
// Ensure animated elements with opacity:0 start hidden
// (JS handles the animation kick for the hero section specifically)
document.querySelectorAll('.hero-content .animate-slide-up, .hero-content .animate-fade-in').forEach(el => {
  el.style.animationFillMode = 'forwards';
});

/* ============================================================
   SERVICE CARD TILT — subtle 3D hover effect
   ============================================================ */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const cx    = rect.width  / 2;
      const cy    = rect.height / 2;
      const mx    = e.clientX - rect.left;
      const my    = e.clientY - rect.top;
      const rotX  = ((my - cy) / cy) * -5;
      const rotY  = ((mx - cx) / cx) * 5;
      card.style.transform = `translateY(-4px) perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ============================================================
   TESTIMONIAL CARDS — fade entrance stagger
   ============================================================ */
// Already handled by IntersectionObserver, but add slight delay per card
document.querySelectorAll('.testimonial-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.12}s`;
});

/* ============================================================
   GALLERY ITEMS — stagger entrance
   ============================================================ */
document.querySelectorAll('.gallery-item').forEach((item, i) => {
  item.style.transitionDelay = `${i * 0.08}s`;
});

/* ============================================================
   STAT COUNTER ANIMATION
   ============================================================ */
function animateCounter(el, target, suffix, duration) {
  const isDecimal = target !== Math.floor(target);
  const start     = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = start + (target - start) * eased;

    el.textContent = isDecimal
      ? current.toFixed(1) + suffix
      : Math.round(current) + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// Observe stat numbers
const statNumbers = document.querySelectorAll('.stat-number');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el      = entry.target;
      const text    = el.textContent.trim();
      const suffix  = text.replace(/[\d.]/g, '');
      const numStr  = text.replace(/[^\d.]/g, '');
      const target  = parseFloat(numStr);

      if (!isNaN(target) && target > 0) {
        animateCounter(el, target, suffix, 1800);
      }

      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

statNumbers.forEach(el => counterObserver.observe(el));

/* ============================================================
   RESIZE — close mobile menu on desktop breakpoint
   ============================================================ */
const desktopBreakpoint = 768;
let resizeTimer;

window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (window.innerWidth >= desktopBreakpoint && navLinks.classList.contains('open')) {
      closeMenu();
    }
  }, 100);
});

/* ============================================================
   INIT — run on DOMContentLoaded
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Force re-observe in case DOM settled after initial parse
  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    if (!el.classList.contains('is-visible')) {
      scrollObserver.observe(el);
    }
  });
});
