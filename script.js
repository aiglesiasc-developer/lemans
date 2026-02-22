/* ============================================
   Autoescuela Lemans — Interactions & Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---- Mobile Navigation ----
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navbar = document.getElementById('navbar');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ---- Navbar Scroll Effect ----
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // ---- Active Nav Link on Scroll ----
  const sections = document.querySelectorAll('section[id]');
  const navLinksAll = navLinks.querySelectorAll('a[href^="#"]');

  function updateActiveLink() {
    const scrollPos = window.scrollY + 200;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinksAll.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

  // ---- Reveal on Scroll (Intersection Observer) ----
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  // ---- Permiso Cards Toggle ----
  document.querySelectorAll('.permiso-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const details = document.getElementById(targetId);

      document.querySelectorAll('.permiso-details.open').forEach(d => {
        if (d.id !== targetId) {
          d.classList.remove('open');
          const otherBtn = document.querySelector(`[data-target="${d.id}"]`);
          if (otherBtn) {
            otherBtn.classList.remove('open');
            otherBtn.innerHTML = `Más información <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
          }
        }
      });

      const isOpen = details.classList.toggle('open');
      btn.classList.toggle('open', isOpen);
      btn.innerHTML = isOpen
        ? `Menos información <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`
        : `Más información <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
    });
  });

  // ---- Contact Form ----
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);

    if (!data.nombre || !data.email || !data.telefono || !data.mensaje) {
      showFormMessage('Por favor, rellena todos los campos obligatorios.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      showFormMessage('Por favor, introduce un email válido.', 'error');
      return;
    }

    showFormMessage('¡Mensaje enviado correctamente! Nos pondremos en contacto contigo pronto.', 'success');
    contactForm.reset();
  });

  function showFormMessage(message, type) {
    const existing = contactForm.querySelector('.form-message');
    if (existing) existing.remove();

    const msg = document.createElement('div');
    msg.className = `form-message form-message--${type}`;
    msg.style.cssText = `
      margin-top: 1rem; padding: 1rem 1.25rem; border-radius: 0.5rem;
      font-size: 0.9rem; font-weight: 500; animation: fadeIn 0.3s ease;
      ${type === 'success'
        ? 'background: #d1fae5; color: #065f46; border: 1px solid #a7f3d0;'
        : 'background: #fee2e2; color: #991b1b; border: 1px solid #fecaca;'}
    `;
    msg.textContent = message;
    contactForm.appendChild(msg);
    setTimeout(() => {
      msg.style.opacity = '0';
      msg.style.transition = 'opacity 0.3s ease';
      setTimeout(() => msg.remove(), 300);
    }, 5000);
  }

  // ---- Animated Counters ----
  const statElements = document.querySelectorAll('.hero-stat h3');

  function animateCounter(el) {
    const text = el.textContent;
    const match = text.match(/^(\d+)/);
    if (!match) return;
    const target = parseInt(match[1]);
    const suffix = text.replace(match[1], '');
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.innerHTML = `${current}<span>${suffix.trim()}</span>`;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        statElements.forEach(animateCounter);
        heroObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) heroObserver.observe(heroStats);

  // ---- Smooth scroll for anchor links ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ---- Add fadeIn keyframe ----
  const style = document.createElement('style');
  style.textContent = `@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`;
  document.head.appendChild(style);


  // ===========================================
  //  DYNAMIC DATA LOADING — Exámenes & Ofertas (API)
  // ===========================================

  // ---- Load Exámenes from API ----
  async function loadExamenes() {
    const container = document.getElementById('timelineContainer');
    if (!container) return;

    try {
      const response = await fetch('/api/examenes');
      if (!response.ok) throw new Error('No se pudieron cargar las fechas');
      const examenes = await response.json();

      if (examenes.length === 0) {
        container.innerHTML = `
          <div class="ofertas-loading">
            No hay fechas de exámenes disponibles en este momento.
          </div>`;
        return;
      }

      container.innerHTML = '';
      const delays = ['', 'reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3'];

      examenes.forEach((exam, index) => {
        const delay = delays[index % delays.length];
        const item = document.createElement('div');
        item.className = `timeline-item reveal ${delay}`;
        item.innerHTML = `
          <div class="timeline-dot">📝</div>
          <div class="timeline-content">
            <div class="timeline-date">📅 ${exam.mes} ${exam.anio}</div>
            <h4>Exámenes de ${exam.mes}${exam.descripcion ? ' — ' + exam.descripcion : ''}</h4>
            <p>Días ${exam.fechas} de ${exam.mes.toLowerCase()}</p>
          </div>
        `;
        container.appendChild(item);

        // Re-observe for reveal animation
        revealObserver.observe(item);
      });

    } catch (err) {
      container.innerHTML = `
        <div class="ofertas-loading">
          No se pudieron cargar las fechas. Contacta con nosotros para más información.
        </div>`;
    }
  }

  // ---- Load Ofertas from API ----
  async function loadOfertas() {
    const grid = document.getElementById('ofertasGrid');
    if (!grid) return;

    try {
      const response = await fetch('/api/ofertas');
      if (!response.ok) throw new Error('No se pudieron cargar las ofertas');
      const ofertas = await response.json();

      // API already returns only active offers
      const activas = ofertas;

      if (activas.length === 0) {
        grid.innerHTML = `
          <div class="ofertas-loading">
            No hay ofertas disponibles en este momento. ¡Visítanos pronto!
          </div>`;
        return;
      }

      grid.innerHTML = '';
      const delays = ['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3'];

      activas.forEach((oferta, index) => {
        const delay = delays[index % delays.length];
        const card = document.createElement('div');
        card.className = `oferta-card reveal ${delay} ${oferta.destacada ? 'destacada' : ''}`;
        card.innerHTML = `
          ${oferta.destacada ? '<div class="oferta-badge">⭐ Destacada</div>' : ''}
          <h3>${oferta.titulo}</h3>
          <p>${oferta.descripcion}</p>
          <div class="oferta-precio">
            <span class="precio-actual">${oferta.precio}</span>
            ${oferta.precioAnterior ? `<span class="precio-anterior">${oferta.precioAnterior}</span>` : ''}
          </div>
          <a href="#contacto" class="oferta-cta">
            Infórmate ahora
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
        `;
        grid.appendChild(card);
        revealObserver.observe(card);
      });

    } catch (err) {
      grid.innerHTML = `
        <div class="ofertas-loading">
          No se pudieron cargar las ofertas. Contacta con nosotros para más información.
        </div>`;
    }
  }

  // Load both data sets
  loadExamenes();
  loadOfertas();

});
