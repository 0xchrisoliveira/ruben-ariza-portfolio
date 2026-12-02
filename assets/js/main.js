(() => {
  const header = document.getElementById('site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const year = document.getElementById('year');
  const progress = document.getElementById('scroll-progress');

  if (year) year.textContent = String(new Date().getFullYear());

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0;
      progress.style.width = pct + '%';
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && nav) {
    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
      nav.classList.remove('is-open');
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
      nav.classList.toggle('is-open', !open);
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Active nav link on scroll
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const setActiveNav = () => {
    let current = '';
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom > 140) current = section.id;
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const active = href === '#' + current;
      link.classList.toggle('is-current', active);
    });
  };
  setActiveNav();
  window.addEventListener('scroll', setActiveNav, { passive: true });

  // Filters
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const items = Array.from(document.querySelectorAll('.gallery-item'));
  const visibleCount = document.getElementById('visible-count');
  const applyFilter = (filter) => {
    let count = 0;
    items.forEach((item) => {
      const show = filter === 'all' || item.dataset.category === filter;
      item.hidden = !show;
      item.classList.toggle('is-filtered-out', !show);
      if (show) count += 1;
    });
    if (visibleCount) visibleCount.textContent = String(count);
  };
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      applyFilter(filter);
    });
  });

  // Reveal
  const reveals = document.querySelectorAll('[data-reveal]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  // Lightbox with navigation
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('.lightbox-img') : null;
  const closeBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  const prevBtn = lightbox ? lightbox.querySelector('.lightbox-prev') : null;
  const nextBtn = lightbox ? lightbox.querySelector('.lightbox-next') : null;
  const counter = document.getElementById('lightbox-counter');
  const caption = document.getElementById('lightbox-alt');
  const triggers = Array.from(document.querySelectorAll('.gallery-trigger'));
  let lastFocus = null;
  let currentIndex = -1;

  const visibleTriggers = () => triggers.filter((t) => !t.closest('.gallery-item')?.hidden);

  const renderLightbox = (index) => {
    const visible = visibleTriggers();
    if (!lightbox || !lightboxImg || !visible.length) return;
    const safeIndex = (index + visible.length) % visible.length;
    currentIndex = safeIndex;
    const trigger = visible[safeIndex];
    lightboxImg.src = trigger.dataset.full || '';
    lightboxImg.alt = trigger.dataset.alt || '';
    if (counter) counter.textContent = `${safeIndex + 1} / ${visible.length}`;
    if (caption) caption.textContent = trigger.dataset.alt || '';
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    lightboxImg.alt = '';
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  const openLightbox = (trigger) => {
    if (!lightbox || !lightboxImg) return;
    lastFocus = trigger;
    const visible = visibleTriggers();
    const idx = visible.indexOf(trigger);
    renderLightbox(idx >= 0 ? idx : 0);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderLightbox(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderLightbox(currentIndex + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
  });

  // Service quick select -> prefill contact form
  const serviceButtons = Array.from(document.querySelectorAll('.service-select'));
  const projectSelect = document.getElementById('projeto');
  const message = document.getElementById('mensagem');
  const nameInput = document.getElementById('nome');
  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const service = btn.dataset.service || '';
      if (projectSelect) {
        const match = Array.from(projectSelect.options).find((o) => o.textContent.trim() === service);
        if (match) projectSelect.value = match.value;
      }
      if (message && !message.value.trim()) {
        message.value = `Olá, Ruben. Gostaria de solicitar um orçamento para ${service.toLowerCase()}.`;
      }
      document.getElementById('contato')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => (nameInput || projectSelect || message)?.focus(), reduceMotion ? 0 : 350);
    });
  });

  // Contact form -> mailto draft
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('nome')?.value.trim() || '';
      const email = document.getElementById('email')?.value.trim() || '';
      const projeto = document.getElementById('projeto')?.value.trim() || '';
      const mensagem = document.getElementById('mensagem')?.value.trim() || '';
      if (!nome || !email || !mensagem) {
        if (feedback) {
          feedback.textContent = 'Preencha nome, e-mail e mensagem para montar a solicitação.';
          feedback.className = 'form-feedback is-error';
        }
        return;
      }
      const subject = encodeURIComponent(`Orçamento — ${projeto} — ${nome}`);
      const body = encodeURIComponent(
        `Nome: ${nome}\nE-mail: ${email}\nTipo de projeto: ${projeto}\n\nMensagem:\n${mensagem}`
      );
      const mailto = `mailto:contato@rubenariza.example?subject=${subject}&body=${body}`;
      if (feedback) {
        feedback.textContent = 'Solicitação pronta. Abrindo seu e-mail para envio.';
        feedback.className = 'form-feedback is-success';
      }
      window.location.href = mailto;
    });
  }
})();