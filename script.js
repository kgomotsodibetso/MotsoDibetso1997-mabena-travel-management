/* ==========================================================================
   Mabena Travel Management — shared behavior & Tailwind theme
   Loaded in <head> after the Tailwind CDN script so the theme applies
   before first paint. DOM-dependent logic waits for DOMContentLoaded.
   ========================================================================== */

/* --- Tailwind brand theme ------------------------------------------------- */
if (window.tailwind) {
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          ink: '#0f172a',
          brand: {
            50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc',
            400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1',
            800: '#075985', 900: '#0c4a6e',
          },
          gold: { DEFAULT: '#c9a227', 400: '#d9b54a', 500: '#c9a227' },
        },
        fontFamily: {
          sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
          display: ['Poppins', 'Inter', 'sans-serif'],
        },
        boxShadow: {
          card: '0 1px 2px rgba(15,23,42,0.04), 0 10px 30px -12px rgba(15,23,42,0.18)',
          soft: '0 1px 3px rgba(15,23,42,0.08)',
        },
      },
    },
  };
}

document.addEventListener('DOMContentLoaded', function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* AOS scroll animations (skipped when the user prefers reduced motion) */
  if (window.AOS) {
    AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, disable: reduceMotion });
  }

  /* Feather icons -> inline SVG */
  if (window.feather) feather.replace({ 'stroke-width': 2 });

  /* Sticky nav: solidify on scroll */
  var nav = document.querySelector('.site-nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Accessible mobile menu: toggle, icon swap, scroll lock, ESC + outside click */
  var menuBtn = document.querySelector('[data-menu-button]');
  var menu = document.querySelector('[data-mobile-menu]');
  if (menuBtn && menu) {
    var setOpen = function (open) {
      menu.classList.toggle('hidden', !open);
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('overflow-hidden', open);
      var icon = menuBtn.querySelector('[data-feather]') || menuBtn.querySelector('svg');
      if (icon && window.feather) {
        icon.outerHTML = feather.icons[open ? 'x' : 'menu'].toSvg({ 'stroke-width': 2 });
      }
    };
    menuBtn.addEventListener('click', function () {
      setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') setOpen(false);
    });
  }

  /* Count-up stats on first reveal */
  var counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    var run = function (el) {
      var target = parseFloat(el.getAttribute('data-counter'));
      var suffix = el.getAttribute('data-suffix') || '';
      var decimals = (el.getAttribute('data-decimals') | 0);
      if (reduceMotion) { el.textContent = target.toFixed(decimals) + suffix; return; }
      var start = null, dur = 1600;
      var step = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals) + suffix;
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* Accessible contact form validation */
  var form = document.getElementById('contactForm');
  if (form) {
    var showError = function (input, msg) {
      input.setAttribute('aria-invalid', 'true');
      var err = document.getElementById(input.id + '-error');
      if (err) { err.textContent = msg; err.classList.add('is-visible'); }
    };
    var clearError = function (input) {
      input.removeAttribute('aria-invalid');
      var err = document.getElementById(input.id + '-error');
      if (err) err.classList.remove('is-visible');
    };
    form.querySelectorAll('[required]').forEach(function (input) {
      input.addEventListener('input', function () { clearError(input); });
      input.addEventListener('blur', function () {
        if (!input.value.trim()) showError(input, 'This field is required.');
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      form.querySelectorAll('[required]').forEach(function (input) {
        var valid = input.checkValidity() && input.value.trim() !== '';
        if (!valid) {
          showError(input, input.validity.typeMismatch ? 'Please enter a valid value.' : 'This field is required.');
          if (!firstInvalid) firstInvalid = input;
        } else { clearError(input); }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      var btn = form.querySelector('[type="submit"]');
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…'; }
      setTimeout(function () {
        var success = document.getElementById('formSuccess');
        if (success) {
          success.classList.remove('hidden');
          if (window.feather) feather.replace({ 'stroke-width': 2 });
          success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        }
        form.reset();
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Send Message'; }
        setTimeout(function () { if (success) success.classList.add('hidden'); }, 6000);
      }, 700);
    });
  }

  /* Dynamic copyright year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});
