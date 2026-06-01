/* ═══════════════════════════════════════════
   ROMAIN. — Street Art Portfolio
   script.js
═══════════════════════════════════════════ */

/* ─── Loader ─── */
const loader    = document.getElementById('loader');
const loaderBar = document.getElementById('loaderBar');

let progress = 0;
const loadInterval = setInterval(() => {
  progress += Math.random() * 18;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loadInterval);
    loaderBar.style.width = '100%';
    setTimeout(() => loader.classList.add('hidden'), 350);
  }
  loaderBar.style.width = progress + '%';
}, 80);

window.addEventListener('load', () => {
  progress = 100;
  loaderBar.style.width = '100%';
  clearInterval(loadInterval);
  setTimeout(() => loader.classList.add('hidden'), 350);
});

/* ─── Custom cursor ─── */
const cursor    = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');

let mouseX = 0, mouseY = 0;
let curX = 0, curY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

// Smooth cursor follow
function animateCursor() {
  curX += (mouseX - curX) * 0.12;
  curY += (mouseY - curY) * 0.12;
  cursor.style.left = curX + 'px';
  cursor.style.top  = curY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Hover state on interactive elements
document.querySelectorAll('a, button, .gallery-item, .filter-btn, .temoignage').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});
document.addEventListener('mousedown', () => document.body.classList.add('cursor-active'));
document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-active'));

/* ─── Scroll to top ─── */
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
}, { passive: true });

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ─── Navbar : scroll behavior + burger ─── */
const navbar   = document.getElementById('navbar');
const burger   = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  updateActiveLink();
}, { passive: true });

burger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  burger.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    burger.classList.remove('open');
  });
});

/* ─── Active nav link on scroll ─── */
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

function updateActiveLink() {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) current = section.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active-link', a.getAttribute('href') === `#${current}`);
  });
}

/* ─── Scroll reveal ─── */
const fadeEls = document.querySelectorAll('.fade-up');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const siblings = entry.target.closest('.gallery-grid')
        ? [...entry.target.parentElement.querySelectorAll('.fade-up:not(.visible)')]
        : null;
      if (siblings) {
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.07}s`;
      }
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

fadeEls.forEach(el => revealObserver.observe(el));

/* ─── Counters ─── */
const counters = document.querySelectorAll('.stat-number');

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el     = entry.target;
    const target = parseInt(el.dataset.target);
    const duration = 1600;
    const start  = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

counters.forEach(el => counterObserver.observe(el));

/* ─── Gallery slider ─── */
const galleryWrap = document.getElementById('galleryWrap');
const galleryPrev = document.getElementById('galleryPrev');
const galleryNext = document.getElementById('galleryNext');

function updateArrows() {
  if (!galleryWrap || !galleryPrev || !galleryNext) return;
  galleryPrev.classList.toggle('hidden', galleryWrap.scrollLeft <= 4);
  galleryNext.classList.toggle('hidden',
    galleryWrap.scrollLeft + galleryWrap.clientWidth >= galleryWrap.scrollWidth - 4);
}

if (galleryWrap) {
  galleryPrev.addEventListener('click', () => {
    galleryWrap.scrollBy({ left: -820, behavior: 'smooth' });
  });
  galleryNext.addEventListener('click', () => {
    galleryWrap.scrollBy({ left: 820, behavior: 'smooth' });
  });
  galleryWrap.addEventListener('scroll', updateArrows, { passive: true });
  updateArrows();

  let isDragging = false, dragStartX, dragScrollLeft;
  galleryWrap.addEventListener('mousedown', e => {
    isDragging = true;
    dragStartX = e.pageX - galleryWrap.offsetLeft;
    dragScrollLeft = galleryWrap.scrollLeft;
  });
  document.addEventListener('mouseup', () => { isDragging = false; });
  galleryWrap.addEventListener('mousemove', e => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - galleryWrap.offsetLeft;
    galleryWrap.scrollLeft = dragScrollLeft - (x - dragStartX) * 1.4;
  });
}

/* ─── Gallery filter ─── */
const filterBtns   = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    galleryItems.forEach(item => {
      const match = filter === 'all' || item.dataset.cat === filter;
      if (match) {
        item.style.display = '';
        void item.offsetHeight;
        item.style.opacity   = '1';
        item.style.transform = 'none';
      } else {
        item.style.opacity   = '0';
        item.style.transform = 'scale(0.95)';
        setTimeout(() => {
          if (item.dataset.cat !== btn.dataset.filter && btn.dataset.filter !== 'all') {
            item.style.display = 'none';
          }
        }, 350);
      }
    });
    if (galleryWrap) {
      galleryWrap.scrollTo({ left: 0, behavior: 'smooth' });
      setTimeout(updateArrows, 400);
    }
  });
});

/* ─── Lightbox ─── */
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev  = document.getElementById('lightboxPrev');
const lightboxNext  = document.getElementById('lightboxNext');

let currentIdx   = 0;
let visibleItems = [];

function getVisible() {
  return [...galleryItems].filter(i => i.style.display !== 'none');
}

function openLightbox(idx) {
  visibleItems = getVisible();
  currentIdx   = idx;
  const img    = visibleItems[currentIdx].querySelector('img');
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function navigate(dir) {
  visibleItems = getVisible();
  currentIdx   = (currentIdx + dir + visibleItems.length) % visibleItems.length;
  const img    = visibleItems[currentIdx].querySelector('img');
  lightboxImg.style.opacity = '0';
  setTimeout(() => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxImg.style.opacity = '1';
  }, 150);
}

galleryItems.forEach(item => {
  item.addEventListener('click', () => {
    visibleItems = getVisible();
    const idx    = visibleItems.indexOf(item);
    if (idx !== -1) openLightbox(idx);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click',  () => navigate(-1));
lightboxNext.addEventListener('click',  () => navigate(1));
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  navigate(-1);
  if (e.key === 'ArrowRight') navigate(1);
});

/* ─── Contact form ─── */
const contactForm    = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  const fname   = document.getElementById('fname').value.trim();
  const email   = document.getElementById('femail').value.trim();
  const type    = document.getElementById('ftype').value;
  const message = document.getElementById('fmessage').value.trim();

  const subject = encodeURIComponent(`Commande de toile — ${fname}`);
  const body    = encodeURIComponent(
    `Bonjour Romain,\n\nJe souhaite commander une toile.\n\n` +
    `Nom : ${fname}\nEmail : ${email}\nType : ${type || 'Non précisé'}\n\n` +
    `Description :\n${message}\n\nMerci !`
  );
  window.location.href = `mailto:romainfranck@example.com?subject=${subject}&body=${body}`;

  contactForm.style.transition = 'opacity 0.4s ease';
  contactForm.style.opacity    = '0';
  setTimeout(() => {
    contactForm.style.display = 'none';
    contactSuccess.classList.add('visible');
  }, 420);
});

/* ─── Parallax engine ─── */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  const parallaxItems = [];

  const heroLogo    = document.querySelector('.hero-logo-wrap');
  const heroTagline = document.querySelector('.hero-tagline');
  if (heroLogo)    parallaxItems.push({ el: heroLogo,    speed: 0.12, type: 'translateY' });
  if (heroTagline) parallaxItems.push({ el: heroTagline, speed: 0.06, type: 'translateY' });

  document.querySelectorAll('.pw').forEach(el => {
    parallaxItems.push({ el, speed: parseFloat(el.dataset.speed) || 0.1, type: 'translateY' });
  });

  document.querySelectorAll('.pdot').forEach(el => {
    parallaxItems.push({ el, speed: -(parseFloat(el.dataset.speed) || 0.1), type: 'translateY' });
  });

  const orbs = [
    { el: document.querySelector('.orb-1'), speedY: 0.20, speedX:  0.05 },
    { el: document.querySelector('.orb-2'), speedY: 0.14, speedX: -0.04 },
    { el: document.querySelector('.orb-3'), speedY: 0.09, speedX:  0.03 },
  ].filter(o => o.el);

  const vsBack  = document.querySelector('.vs-back');
  const vsFront = document.querySelector('.vs-front');
  const vsMid   = document.querySelector('.vs-mid');

  let ticking = false;

  function applyParallax() {
    const scrollY = window.scrollY;
    const vH      = window.innerHeight;

    parallaxItems.forEach(({ el, speed, type, section }) => {
      if (type === 'translateY') {
        el.style.transform = `translateY(${scrollY * speed}px)`;
      } else if (type === 'section' && section) {
        const rect   = section.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - vH / 2;
        el.style.transform = `translateY(calc(-50% + ${center * speed}px))`;
      }
    });

    orbs.forEach(({ el, speedY, speedX }) => {
      el.style.transform = `translate(${scrollY * speedX}px, ${scrollY * speedY}px)`;
    });

    if (vsBack)  vsBack.style.transform  = `rotate(4deg) translateY(${scrollY * 0.04}px)`;
    if (vsFront) vsFront.style.transform = `rotate(-3deg) translateY(${scrollY * -0.03}px)`;
    if (vsMid)   vsMid.style.transform   = `translate(-50%, calc(-50% + ${scrollY * 0.02}px)) rotate(1deg)`;

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(applyParallax); ticking = true; }
  }, { passive: true });

  applyParallax();
}
