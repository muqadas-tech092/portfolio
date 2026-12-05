/* =========================================================
   MUQADAS ZAHOOR — DIGITAL SERVICES
   script.js
   Handles: mobile navigation, smooth scroll active state,
   contact form validation, footer year.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initFooterYear();
  initContactForm();
  initMotion();
  initStack();
  initCurrentSection();
});

/* ---------------------------------------------------------
   Mobile navigation toggle
   --------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('primaryMenu');

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the mobile menu after a nav link is clicked
  menu.querySelectorAll('.nav-link, .nav-cta').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on Escape for keyboard users
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
}

/* ---------------------------------------------------------
   Footer year
   --------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/* ---------------------------------------------------------
   Contact form validation
   NOTE: This form performs CLIENT-SIDE VALIDATION ONLY.
   It does not currently send data anywhere, because no
   backend or form-submission service is connected yet.

   To make this form actually send messages, pick ONE option:

   OPTION A — Formspree (easiest, no backend code needed)
     1. Create a free account at https://formspree.io
     2. Create a new form and copy the endpoint URL it gives you
        (looks like https://formspree.io/f/xxxxxxxx)
     3. In index.html, change:
          <form class="contact-form" id="contactForm" novalidate>
        to:
          <form class="contact-form" id="contactForm" novalidate
                action="https://formspree.io/f/xxxxxxxx" method="POST">
     4. Delete or simplify the submit handler below so the form
        submits normally (remove the e.preventDefault() call),
        or keep validation and then call form.submit() /
        use fetch() to POST to that same endpoint.

   OPTION B — Your own backend endpoint
     1. Build a small server route (Node/Express, PHP, etc.)
        that accepts POST requests with name/email/subject/message
        and sends you an email (e.g. via Nodemailer or an email API).
     2. Replace the fetch URL in submitForm() below with your
        endpoint, e.g. fetch('/api/contact', { method: 'POST', ... })

   Until one of these is wired up, the form below only validates
   input and shows a message asking the visitor to email directly.
   --------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const formNote = document.getElementById('formNote');

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError'),
      validate: (value) => value.trim().length >= 2,
      message: 'Please enter your name (at least 2 characters).',
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      message: 'Please enter a valid email address.',
    },
    subject: {
      input: document.getElementById('subject'),
      error: document.getElementById('subjectError'),
      validate: (value) => value.trim().length >= 3,
      message: 'Please enter a subject (at least 3 characters).',
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate: (value) => value.trim().length >= 10,
      message: 'Please enter a message (at least 10 characters).',
    },
  };

  // Validate a single field and reflect state in the UI
  function validateField(key) {
    const field = fields[key];
    const value = field.input.value;
    const isValid = field.validate(value);
    const row = field.input.closest('.form-row');

    if (isValid) {
      row.classList.remove('has-error');
      field.error.textContent = '';
    } else {
      row.classList.add('has-error');
      field.error.textContent = field.message;
    }

    return isValid;
  }

  // Live validation as the user types/leaves a field
  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;
    input.addEventListener('blur', () => validateField(key));
    input.addEventListener('input', () => {
      if (input.closest('.form-row').classList.contains('has-error')) {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const allValid = Object.keys(fields)
      .map((key) => validateField(key))
      .every(Boolean);

    if (!allValid) {
      showFormNote(
        'Please fix the highlighted fields before sending.',
        false
      );
      return;
    }

    // Send the message through Formspree
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    })
      .then((response) => {
        if (response.ok) {
          form.reset();
          showFormNote('Thank you! Your message has been sent. I will reply as soon as I can.', true);
        } else {
          throw new Error('Request failed');
        }
      })
      .catch(() => {
        showFormNote(
          'Sorry, the message could not be sent. Please email me directly at muqadas.freelance@gmail.com.',
          false
        );
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      });
  });

  function showFormNote(text, success) {
    formNote.textContent = text;
    formNote.hidden = false;
    formNote.classList.toggle('form-note--success', Boolean(success));
    formNote.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/* ---------------------------------------------------------
   Motion: hero entrance and one-time scroll reveals
   --------------------------------------------------------- */
function initMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) return;

  const stagger = (selector, perRow) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.style.setProperty('--i', perRow ? i % perRow : i);
    });
  };

  stagger('.hero__services li');

  const groups = [
    ['.section-head', 1],
    ['.about__copy p', 4],
    ['.fact-card', 3],
    ['.service-row__body', 1],
    ['.skill-group', 3],
    ['.contact__intro', 1],
    ['.contact-form', 1],
  ];
  groups.forEach(([selector, perRow]) => {
    stagger(selector, perRow);
    document.querySelectorAll(selector).forEach((el) => el.setAttribute('data-reveal', ''));
  });
  stagger('.work-card', 2);

  document.documentElement.classList.add('anim');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('[data-reveal], .work-card').forEach((el) => observer.observe(el));
}

/* ---------------------------------------------------------
   Underline the nav link for the section being read
   --------------------------------------------------------- */
function initCurrentSection() {
  const links = [...document.querySelectorAll('.nav-link')];
  const update = () => {
    let current = '#top';
    links.forEach((link) => {
      const id = link.getAttribute('href');
      const section = id !== '#top' && document.querySelector(id);
      if (section && section.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
    });
    links.forEach((link) => link.classList.toggle('is-current', link.getAttribute('href') === current));
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------------------------------------------------------
   Hero print stack: turns over on its own until the visitor
   takes control; waits while hovered, focused or off screen.
   --------------------------------------------------------- */
function initStack() {
  const stack = document.getElementById('stack');
  if (!stack) return;
  const pile = document.getElementById('stackPile');
  const prints = [...pile.querySelectorAll('.print')];
  const total = prints.length;
  let current = 0;
  let busy = false;

  function render() {
    prints.forEach((el, i) => { el.dataset.pos = (i - current + total) % total; });
    const { title, note, url } = prints[current].dataset;
    document.getElementById('stackTitle').textContent = title;
    document.getElementById('stackNote').textContent = note;
    document.getElementById('stackLink').href = url;
    document.getElementById('stackCount').textContent = `${current + 1} / ${total}`;
  }

  function next() {
    if (busy) return;
    busy = true;
    const top = prints[current];
    top.classList.add('is-leaving');
    setTimeout(() => {
      current = (current + 1) % total;
      top.classList.remove('is-leaving');
      render();
      busy = false;
    }, 420);
  }

  function previous() {
    if (busy) return;
    current = (current - 1 + total) % total;
    render();
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = reduced ? null : setInterval(() => {
    const visible = stack.getBoundingClientRect().bottom > 100;
    if (visible && !document.hidden && !stack.matches(':hover, :focus-within')) next();
  }, 3200);
  const takeControl = () => { clearInterval(timer); timer = null; };

  pile.addEventListener('click', () => { takeControl(); next(); });
  document.getElementById('stackNext').addEventListener('click', () => { takeControl(); next(); });
  document.getElementById('stackPrev').addEventListener('click', () => { takeControl(); previous(); });
}
