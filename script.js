/* ============================================================
   포미서비스 - Main JavaScript
   ============================================================ */

/* ============================================================
   NAVBAR: scroll effect
   ============================================================ */
const navbar = document.getElementById('navbar');

function handleNavScroll() {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll(); // initial call


/* ============================================================
   SMOOTH SCROLL for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ============================================================
   MOBILE MENU
   ============================================================ */
const mobileMenu   = document.getElementById('mobile-menu');
const iconOpen     = document.getElementById('icon-open');
const iconClose    = document.getElementById('icon-close');

function toggleMobileMenu() {
  const isHidden = mobileMenu.classList.contains('hidden');
  mobileMenu.classList.toggle('hidden', !isHidden);
  iconOpen.classList.toggle('hidden', isHidden);
  iconClose.classList.toggle('hidden', !isHidden);
}

function closeMobileMenu() {
  mobileMenu.classList.add('hidden');
  iconOpen.classList.remove('hidden');
  iconClose.classList.add('hidden');
}

// Close on resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) closeMobileMenu();
});


/* ============================================================
   SCROLL ANIMATION (Intersection Observer)
   ============================================================ */
const scrollObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Respect the animation-delay set inline on the element
        entry.target.classList.add('visible');
        scrollObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.animate-on-scroll').forEach((el) => {
  scrollObserver.observe(el);
});


/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const startTime = performance.now();

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(ease * target);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll('.counter[data-target]').forEach((el) => {
  counterObserver.observe(el);
});


/* ============================================================
   MODAL
   ============================================================ */
const modal = document.getElementById('consultation-modal');

function openModal() {
  modal.classList.remove('hidden');
  modal.classList.add('open', 'flex');
  document.body.classList.add('modal-open');

  // Re-create panel animation each time
  const panel = modal.querySelector('.modal-panel');
  panel.style.animation = 'none';
  requestAnimationFrame(() => {
    panel.style.animation = '';
  });
}

function closeModal() {
  modal.classList.add('hidden');
  modal.classList.remove('open', 'flex');
  document.body.classList.remove('modal-open');
  resetForm();
}

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});


/* ============================================================
   FORM VALIDATION & SUBMISSION
   ============================================================ */
function showError(fieldId, errorId, show) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (!field || !error) return;

  if (show) {
    field.classList.add('error');
    error.classList.remove('hidden');
  } else {
    field.classList.remove('error');
    error.classList.add('hidden');
  }
}

function validatePhone(value) {
  const cleaned = value.replace(/\D/g, '');
  return cleaned.length >= 9 && cleaned.length <= 11;
}

function submitForm(e) {
  e.preventDefault();

  const name    = document.getElementById('form-name');
  const phone   = document.getElementById('form-phone');
  const privacy = document.getElementById('form-privacy');

  let valid = true;

  if (!name.value.trim()) {
    showError('form-name', 'error-name', true);
    valid = false;
  } else {
    showError('form-name', 'error-name', false);
  }

  if (!validatePhone(phone.value)) {
    showError('form-phone', 'error-phone', true);
    valid = false;
  } else {
    showError('form-phone', 'error-phone', false);
  }

  if (!privacy.checked) {
    document.getElementById('error-privacy').classList.remove('hidden');
    valid = false;
  } else {
    document.getElementById('error-privacy').classList.add('hidden');
  }

  if (!valid) return;

  // Simulate submission
  const form    = document.getElementById('consultation-form');
  const success = document.getElementById('form-success');
  form.classList.add('hidden');
  success.classList.remove('hidden');
}

// Real-time validation on blur
['form-name', 'form-phone'].forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('blur', () => {
    if (id === 'form-name') {
      showError('form-name', 'error-name', !el.value.trim());
    } else {
      showError('form-phone', 'error-phone', !validatePhone(el.value));
    }
  });
  el.addEventListener('input', () => {
    if (el.classList.contains('error')) {
      if (id === 'form-name' && el.value.trim()) showError('form-name', 'error-name', false);
      if (id === 'form-phone' && validatePhone(el.value)) showError('form-phone', 'error-phone', false);
    }
  });
});

// Auto-format phone number
document.getElementById('form-phone')?.addEventListener('input', function () {
  let v = this.value.replace(/\D/g, '');
  if (v.length <= 3) {
    this.value = v;
  } else if (v.length <= 7) {
    this.value = v.slice(0, 3) + '-' + v.slice(3);
  } else if (v.length <= 11) {
    this.value = v.slice(0, 3) + '-' + v.slice(3, 7) + '-' + v.slice(7);
  }
});

function resetForm() {
  const form    = document.getElementById('consultation-form');
  const success = document.getElementById('form-success');
  form?.reset();
  form?.classList.remove('hidden');
  success?.classList.add('hidden');

  ['form-name', 'form-phone'].forEach((id) => {
    showError(id, `error-${id.replace('form-', '')}`, false);
  });
  document.getElementById('error-privacy')?.classList.add('hidden');
}


/* ============================================================
   ACTIVE NAV LINK on scroll
   ============================================================ */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.remove('nav-active');
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('nav-active');
          }
        });
      }
    });
  },
  { threshold: 0.35 }
);

sections.forEach((s) => sectionObserver.observe(s));
