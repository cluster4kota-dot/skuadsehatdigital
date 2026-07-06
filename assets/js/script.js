'use strict';

/* ============================================================
   PLATFORM DIGITAL SKUAD SEHAT — FOUNDATION SCRIPT
   Berisi utilitas dasar yang dipakai oleh seluruh section.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. UTILITY FUNCTIONS ---------- */
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ---------- 2. DEBOUNCE ---------- */
  function debounce(fn, wait = 200) {
    let timeoutId;
    return function debounced(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /* ---------- 3. THROTTLE ---------- */
  function throttle(fn, limit = 200) {
    let inThrottle = false;
    return function throttled(...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => { inThrottle = false; }, limit);
      }
    };
  }

  /* ---------- 4. SMOOTH SCROLL (anchor links) ---------- */
  function initSmoothScroll() {
    qsa('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId.length <= 1) return;

        const targetEl = qs(targetId);
        if (!targetEl) return;

        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ---------- 5. ANIMATION HELPER (reveal on scroll) ---------- */
  function initRevealAnimations() {
    const revealEls = qsa('.reveal, .reveal-left, .reveal-scale');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.2,
      rootMargin: '0px 0px -60px 0px'
    });

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ---------- 6. INTERSECTION OBSERVER FACTORY (reusable) ---------- */
  function createObserver(callback, options = {}) {
    const defaultOptions = { threshold: 0.3, rootMargin: '0px' };
    return new IntersectionObserver(callback, { ...defaultOptions, ...options });
  }

  /* ---------- 7. COUNTER HELPER (reusable oleh section statistik) ---------- */
  function animateCounter(el, options = {}) {
    const target = parseFloat(el.getAttribute('data-count') || '0');
    const duration = options.duration || 1800;
    const decimals = options.decimals || 0;
    const locale = options.locale || 'id-ID';
    const startTime = performance.now();

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = easeOutCubic(progress);
      const currentValue = eased * target;

      el.textContent = decimals > 0
        ? currentValue.toFixed(decimals)
        : Math.floor(currentValue).toLocaleString(locale);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = decimals > 0
          ? target.toFixed(decimals)
          : target.toLocaleString(locale);
      }
    }

    requestAnimationFrame(tick);
  }

  function initCounterObserver(selector = '[data-count]') {
    const counters = qsa(selector);
    if (!counters.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach((el) => observer.observe(el));
  }

  /* ---------- 8. INIT FONDASI ---------- */
  initSmoothScroll();
  initRevealAnimations();
  initCounterObserver();

  /* ---------- 9. EXPORT UTILITIES ke namespace global ----------
     Supaya script section berikutnya bisa memakai ulang
     tanpa mendefinisikan ulang.
  ------------------------------------------------------------- */
  window.SSD = window.SSD || {};
  window.SSD.qs = qs;
  window.SSD.qsa = qsa;
  window.SSD.debounce = debounce;
  window.SSD.throttle = throttle;
  window.SSD.animateCounter = animateCounter;
  window.SSD.createObserver = createObserver;


  /* ============================================================
     SSD NAVBAR PREMIUM SCRIPT
     ============================================================ */

  function initNavbar() {
    const navbar = qs('#ssdNavbar');
    const hamburger = qs('#ssdHamburger');
    const navMenu = qs('#ssdNavMenu');
    const overlay = qs('#ssdNavOverlay');
    const navLinks = qsa('[data-nav-link]');

    if (!navbar) return;

    /* ---- Navbar shrink & background berubah saat scroll ---- */
    const handleScroll = throttle(() => {
      if (window.scrollY > 20) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }, 100);

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    /* ---- Hamburger toggle (mobile) ---- */
    function openMenu() {
      navMenu.classList.add('is-open');
      hamburger.classList.add('is-open');
      overlay.classList.add('is-visible');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
      navMenu.classList.remove('is-open');
      hamburger.classList.remove('is-open');
      overlay.classList.remove('is-visible');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    function toggleMenu() {
      const isOpen = navMenu.classList.contains('is-open');
      isOpen ? closeMenu() : openMenu();
    }

    if (hamburger) {
      hamburger.addEventListener('click', toggleMenu);
    }
    if (overlay) {
      overlay.addEventListener('click', closeMenu);
    }

    /* ---- Close menu ketika salah satu link dipilih ---- */
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.forEach((l) => l.classList.remove('is-active'));
        link.classList.add('is-active');
        closeMenu();
      });
    });

    /* ---- Tutup menu otomatis jika layar dibesarkan ke desktop ---- */
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth > 1400) {
        closeMenu();
      }
    }, 150));

    /* ---- Scroll-spy: highlight menu sesuai section yang aktif ---- */
    const sectionIds = navLinks
      .map((link) => link.getAttribute('href'))
      .filter((href) => href && href.startsWith('#'));

    const sections = sectionIds
      .map((id) => qs(id))
      .filter(Boolean);

    if (sections.length) {
      const spyObserver = createObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      }, { threshold: 0.5, rootMargin: '-90px 0px -50% 0px' });

      sections.forEach((section) => spyObserver.observe(section));
    }
  }

  initNavbar();


  /* ============================================================
     SSD HERO SECTION SCRIPT
     ============================================================ */

  function initHeroSlider() {
    const slider = qs('#ssdHeroSlider');
    if (!slider) return;

    const slides = qsa('.ssd-hero__slide', slider);
    const dots = qsa('.ssd-hero__dot', slider);
    const prevBtn = qs('#ssdHeroPrev');
    const nextBtn = qs('#ssdHeroNext');

    let current = 0;
    let autoplayTimer = null;

    function goToSlide(index) {
      slides[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      dots[current].classList.add('is-active');
    }

    function nextSlide() { goToSlide(current + 1); }
    function prevSlide() { goToSlide(current - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(nextSlide, 4000);
    }
    function stopAutoplay() {
      if (autoplayTimer) clearInterval(autoplayTimer);
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoplay(); });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goToSlide(i); startAutoplay(); });
    });

    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', startAutoplay);

    startAutoplay();
  }

  /* ---------- Mouse parallax ringan pada sisi kanan Hero ---------- */
  function initHeroParallax() {
    const hero = qs('.ssd-hero');
    const heroRight = qs('.ssd-hero__right');
    if (!hero || !heroRight) return;

    hero.addEventListener('mousemove', throttle((e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      heroRight.style.transform = `translate(${x * 14}px, ${y * 14}px)`;
    }, 40));

    hero.addEventListener('mouseleave', () => {
      heroRight.style.transform = 'translate(0, 0)';
    });
  }

  initHeroSlider();
  initHeroParallax();


  /* ============================================================
     SSD DASHBOARD CAPAIAN SCRIPT
     ============================================================ */

  function initDashboardReveal() {
    const revealEls = qsa('.ssd-dashboard-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  function initDashboardLineChart() {
    const svg = qs('#ssdDashboardLineChart');
    const labelsWrap = qs('#ssdDashboardLineLabels');
    const tooltip = qs('#ssdDashboardTooltip');
    const chartBody = qs('.ssd-dashboard-chart-card--line .ssd-dashboard-chart-body');
    if (!svg) return;

    const data = [
      { label: 'TW III 2023', value: 504 },
      { label: 'TW IV 2023', value: 571 },
      { label: 'TW I 2024', value: 911 },
      { label: 'TW II 2024', value: 718 },
      { label: 'TW III 2024', value: 1024 },
      { label: 'TW IV 2024', value: 1172 },
      { label: 'TW I 2025', value: 973 },
      { label: 'TW II 2025', value: 1079 },
      { label: 'TW III 2025', value: 1364 },
      { label: 'TW IV 2025', value: 1393 },
      { label: 'Semester I 2026', value: 2985 }
    ];

    const width = 680, height = 300;
    const padding = { top: 20, right: 10, bottom: 10, left: 10 };
    const maxVal = 3000;
    const innerW = width - padding.left - padding.right;
    const innerH = height - padding.top - padding.bottom;

    const points = data.map((d, i) => {
      const x = padding.left + (i * innerW) / (data.length - 1);
      const y = padding.top + innerH - (d.value / maxVal) * innerH;
      return { x, y, ...d };
    });

    const linePath = points.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');
    const areaPath = `${linePath} L${points[points.length - 1].x},${height - padding.bottom} L${points[0].x},${height - padding.bottom} Z`;

    svg.innerHTML = `
      <defs>
        <linearGradient id="ssdDashboardLineGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.35"></stop>
          <stop offset="100%" stop-color="#10B981" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path class="ssd-dashboard-line-area" id="ssdDashboardLineArea" d="${areaPath}"></path>
      <path class="ssd-dashboard-line-stroke" id="ssdDashboardLineStroke" d="${linePath}"></path>
      ${points.map((p, i) => `<circle class="ssd-dashboard-line-dot" data-index="${i}" cx="${p.x}" cy="${p.y}" r="5"></circle>`).join('')}
    `;

    if (labelsWrap) {
      labelsWrap.innerHTML = data.map((d) => `<span>${d.label}</span>`).join('');
    }

    /* ---- Animated draw ---- */
    const strokeEl = qs('#ssdDashboardLineStroke');
    const areaEl = qs('#ssdDashboardLineArea');
    const length = strokeEl.getTotalLength();
    strokeEl.style.strokeDasharray = length;
    strokeEl.style.strokeDashoffset = length;
    strokeEl.style.transition = 'stroke-dashoffset 1.8s var(--ease-out)';

    function drawChart() {
      requestAnimationFrame(() => {
        strokeEl.style.strokeDashoffset = 0;
        areaEl.style.opacity = 1;
      });
    }

    /* ---- Tooltip ---- */
    const dots = qsa('.ssd-dashboard-line-dot', svg);
    dots.forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        if (!tooltip || !chartBody) return;
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        const d = data[idx];
        const svgRect = svg.getBoundingClientRect();
        const bodyRect = chartBody.getBoundingClientRect();
        const scaleX = svgRect.width / width;
        const scaleY = svgRect.height / height;
        const cx = parseFloat(dot.getAttribute('cx')) * scaleX;
        const cy = parseFloat(dot.getAttribute('cy')) * scaleY;

        tooltip.textContent = `${d.label}: ${d.value.toLocaleString('id-ID')}`;
        tooltip.style.left = `${(svgRect.left - bodyRect.left) + cx}px`;
        tooltip.style.top = `${(svgRect.top - bodyRect.top) + cy}px`;
        tooltip.classList.add('is-visible');
      });
      dot.addEventListener('mouseleave', () => {
        if (tooltip) tooltip.classList.remove('is-visible');
      });
    });

    /* ---- Trigger draw when visible ---- */
    const chartCard = qs('.ssd-dashboard-chart-card--line');
    if (chartCard) {
      const observer = createObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            drawChart();
            obs.disconnect();
          }
        });
      }, { threshold: 0.3 });
      observer.observe(chartCard);
    }
  }

  function initDashboardDonutChart() {
    const svg = qs('#ssdDashboardDonutChart');
    const legend = qs('#ssdDashboardLegend');
    const totalEl = qs('#ssdDashboardDonutTotal');
    const chartCard = qs('.ssd-dashboard-chart-card--donut');
    if (!svg || !legend) return;

    const data = [
      { label: 'Ibu Hamil', value: 165, color: '#0F766E' },
      { label: 'Bayi & Balita', value: 980, color: '#10B981' },
      { label: 'Remaja', value: 140, color: '#2563EB' },
      { label: 'Dewasa', value: 1180, color: '#1D4ED8' },
      { label: 'Lansia', value: 520, color: '#6EE7B7' }
    ];

    const total = data.reduce((sum, d) => sum + d.value, 0);
    const radius = 78;
    const strokeWidth = 22;
    const circumference = 2 * Math.PI * radius;

    let cumulative = 0;
    const circlesHTML = data.map((d) => {
      const fraction = d.value / total;
      const segLen = fraction * circumference;
      const html = `<circle
        cx="100" cy="100" r="${radius}"
        fill="none"
        stroke="${d.color}"
        stroke-width="${strokeWidth}"
        stroke-dasharray="0 ${circumference}"
        stroke-dashoffset="${-cumulative}"
        data-target="${segLen} ${circumference - segLen}"
      ></circle>`;
      cumulative += segLen;
      return html;
    }).join('');

    svg.innerHTML = circlesHTML;

    legend.innerHTML = data.map((d) => `
      <li>
        <span class="ssd-dashboard-legend-dot" style="background:${d.color}"></span>
        <span>${d.label}</span>
        <span class="ssd-dashboard-legend-value">${d.value.toLocaleString('id-ID')}</span>
      </li>
    `).join('');

    if (totalEl) totalEl.textContent = '0';

    function animateDonut() {
      const circles = qsa('circle', svg);
      circles.forEach((c) => {
        c.setAttribute('stroke-dasharray', c.getAttribute('data-target'));
      });

      if (totalEl) {
        const duration = 1600;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          totalEl.textContent = Math.floor(progress * total).toLocaleString('id-ID');
          if (progress < 1) requestAnimationFrame(tick);
          else totalEl.textContent = total.toLocaleString('id-ID');
        }
        requestAnimationFrame(tick);
      }
    }

    if (chartCard) {
      const observer = createObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateDonut();
            obs.disconnect();
          }
        });
      }, { threshold: 0.3 });
      observer.observe(chartCard);
    }
  }

  initDashboardReveal();
  initDashboardLineChart();
  initDashboardDonutChart();


  /* ============================================================
     SSD STORYTELLING SECTION SCRIPT
     ============================================================ */

  function initStoryReveal() {
    const revealEls = qsa('.ssd-story-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  initStoryReveal();


  /* ============================================================
     SSD FEATURE SECTION SCRIPT
     ============================================================ */

  function initFeatureReveal() {
    const revealEls = qsa('.ssd-feature-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  function initFeatureBannerRipple() {
    const btn = qs('#ssdFeatureBannerBtn');
    if (!btn) return;

    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.className = 'ssd-feature-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());

      const dashboard = qs('#dashboard');
      if (dashboard) {
        dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  initFeatureReveal();
  initFeatureBannerRipple();


  /* ============================================================
     SSD RUMAH SEHAT BANGKIT (RSB) SCRIPT
     ============================================================ */

  function initRsbReveal() {
    const revealEls = qsa('.ssd-rsb-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ---------- Counter khusus RSB (mendukung nilai desimal, mis. 69.8) ---------- */
  function animateRsbCounter(el) {
    const target = parseFloat(el.getAttribute('data-count') || '0');
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = eased * target;

      el.textContent = decimals > 0
        ? value.toFixed(decimals).replace('.', ',')
        : Math.floor(value).toLocaleString('id-ID');

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = decimals > 0
          ? target.toFixed(decimals).replace('.', ',')
          : target.toLocaleString('id-ID');
      }
    }
    requestAnimationFrame(tick);
  }

  function initRsbCounters() {
    const counters = qsa('.ssd-rsb-implementation [data-count]');
    if (!counters.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateRsbCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach((el) => observer.observe(el));
  }

  /* ---------- Progress Bar Animation ---------- */
  function initRsbProgress() {
    const fill = qs('#ssdRsbProgressFill');
    const wrap = qs('.ssd-rsb-implementation');
    if (!fill || !wrap) return;

    const target = parseFloat(fill.getAttribute('data-target'));
    const max = parseFloat(fill.getAttribute('data-max'));
    const percentage = Math.min((target / max) * 100, 100);

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            fill.style.width = `${percentage}%`;
          });
          obs.disconnect();
        }
      });
    }, { threshold: 0.4 });

    observer.observe(wrap);
  }

  initRsbReveal();
  initRsbCounters();
  initRsbProgress();


  /* ============================================================
     SSD DAMPAK IMPLEMENTASI (IMPACT) SCRIPT
     ============================================================ */

  function initImpactReveal() {
    const revealEls = qsa('.ssd-impact-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  function initImpactCounters() {
    const counters = qsa('.ssd-impact-section [data-count]');
    if (!counters.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach((el) => observer.observe(el));
  }

  initImpactReveal();
  initImpactCounters();


  /* ============================================================
     SSD DIGITAL KNOWLEDGE CENTER SCRIPT
     ============================================================ */

  function initBookReveal() {
    const revealEls = qsa('.ssd-book-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  function initBookRipple() {
    qsa('.ssd-book-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        const size = Math.max(rect.width, rect.height);
        ripple.className = 'ssd-book-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });
  }

  function initBookReader() {
    const PDF_SRC = 'assets/ebook/buku-pedoman-skuad-sehat.pdf';
    const TOTAL_PAGES = 84;
    const STORAGE_KEY_PROGRESS = 'ssdBookProgress';
    const STORAGE_KEY_BOOKMARK = 'ssdBookBookmark';

    const modal = qs('#ssdBookModal');
    if (!modal) return;

    const overlay = qs('#ssdBookOverlay');
    const panel = qs('#ssdBookPanel');
    const closeBtn = qs('#ssdBookCloseBtn');
    const readBtn = qs('#ssdBookReadBtn');
    const fullscreenBtnOutside = qs('#ssdBookFullscreenBtn');
    const modalFullscreenBtn = qs('#ssdBookModalFullscreenBtn');
    const iframe = qs('#ssdBookIframe');
    const viewerScale = qs('#ssdBookViewerScale');
    const zoomInBtn = qs('#ssdBookZoomIn');
    const zoomOutBtn = qs('#ssdBookZoomOut');
    const zoomValue = qs('#ssdBookZoomValue');
    const bookmarkBtn = qs('#ssdBookBookmarkBtn');
    const searchInput = qs('#ssdBookSearchInput');
    const tocLinks = qsa('.ssd-book-toc-link');
    const previewCards = qsa('.ssd-book-preview-card');
    const currentChapterLabel = qs('#ssdBookCurrentChapter');
    const progressFill = qs('#ssdBookProgressFill');
    const progressText = qs('#ssdBookProgressText');

    let currentPage = 1;
    let zoomLevel = 100;

    function loadPage(page, chapterName) {
      currentPage = page;
      iframe.src = `${PDF_SRC}#page=${page}`;
      if (currentChapterLabel && chapterName) currentChapterLabel.textContent = chapterName;

      tocLinks.forEach((link) => {
        link.classList.toggle('is-active', parseInt(link.getAttribute('data-page'), 10) === page);
      });

      const pct = Math.min((page / TOTAL_PAGES) * 100, 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressText) progressText.textContent = `Halaman ${page} dari ${TOTAL_PAGES}`;

      try {
        localStorage.setItem(STORAGE_KEY_PROGRESS, String(page));
      } catch (err) {
        /* localStorage tidak tersedia, lewati penyimpanan progres */
      }
    }

    function openModal(page, chapterName) {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      let startPage = page;
      let startChapter = chapterName;

      if (!startPage) {
        try {
          const saved = localStorage.getItem(STORAGE_KEY_PROGRESS);
          if (saved) startPage = parseInt(saved, 10);
        } catch (err) {
          /* abaikan */
        }
      }

      loadPage(startPage || 1, startChapter || 'Pendahuluan');
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      iframe.src = 'about:blank';
    }

    if (readBtn) {
      readBtn.addEventListener('click', () => openModal());
    }
    if (fullscreenBtnOutside) {
      fullscreenBtnOutside.addEventListener('click', () => {
        openModal();
        requestAnimationFrame(() => {
          if (panel.requestFullscreen) panel.requestFullscreen().catch(() => {});
        });
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay) overlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });

    if (modalFullscreenBtn) {
      modalFullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          if (panel.requestFullscreen) panel.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen();
        }
      });
    }

    /* ---- Zoom ---- */
    function applyZoom() {
      viewerScale.style.transform = `scale(${zoomLevel / 100})`;
      zoomValue.textContent = `${zoomLevel}%`;
    }
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        zoomLevel = Math.min(zoomLevel + 10, 160);
        applyZoom();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        zoomLevel = Math.max(zoomLevel - 10, 60);
        applyZoom();
      });
    }

    /* ---- Bookmark ---- */
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', () => {
        try {
          const saved = localStorage.getItem(STORAGE_KEY_BOOKMARK);
          if (saved && parseInt(saved, 10) === currentPage) {
            localStorage.removeItem(STORAGE_KEY_BOOKMARK);
            bookmarkBtn.style.background = '';
          } else {
            localStorage.setItem(STORAGE_KEY_BOOKMARK, String(currentPage));
            bookmarkBtn.style.background = 'rgba(255,255,255,0.5)';
          }
        } catch (err) {
          /* localStorage tidak tersedia */
        }
      });
    }

    /* ---- Klik TOC & Preview Card ---- */
    tocLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const page = parseInt(link.getAttribute('data-page'), 10);
        const chapter = link.getAttribute('data-chapter');
        loadPage(page, chapter);
      });
    });

    previewCards.forEach((card) => {
      card.addEventListener('click', () => {
        const page = parseInt(card.getAttribute('data-page'), 10);
        const chapter = card.getAttribute('data-chapter');
        openModal(page, chapter);
      });
    });

    /* ---- Pencarian cepat (mencocokkan judul bab) ---- */
    if (searchInput) {
      searchInput.addEventListener('input', debounce(() => {
        const keyword = searchInput.value.trim().toLowerCase();
        if (!keyword) return;

        const match = tocLinks.find((link) =>
          link.getAttribute('data-chapter').toLowerCase().includes(keyword)
        );
        if (match) {
          const page = parseInt(match.getAttribute('data-page'), 10);
          const chapter = match.getAttribute('data-chapter');
          loadPage(page, chapter);
        }
      }, 400));
    }
  }

  initBookReveal();
  initBookRipple();
  initBookReader();


  /* ============================================================
     SSD JADWAL PELAKSANAAN — DATA
     Sumber: Dokumen "Jadwal Pelaksanaan SKUAD SEHAT Tahun 2026"
     Untuk pembaruan tahun berikutnya, cukup ubah array ini.
     ============================================================ */

  const jadwalSKUAD = [
    { bulan: "Januari", kegiatan: "CTPS & Pembuatan Sabun Cair", tanggal: 2, posyandu: "Kemala", kelurahan: "Tappanjeng" },
    { bulan: "Januari", kegiatan: "CTPS & Pembuatan Sabun Cair", tanggal: 7, posyandu: "Merpati Baru", kelurahan: "Pallantikang" },
    { bulan: "Januari", kegiatan: "CTPS & Pembuatan Sabun Cair", tanggal: 13, posyandu: "Indah", kelurahan: "Malilingi" },

    { bulan: "Februari", kosong: true, alasanKosong: "Ramadan" },

    { bulan: "Maret", kosong: true, alasanKosong: "Ramadan" },

    { bulan: "April", kegiatan: "Pemeriksaan Jentik & PSN Rumah Tangga", tanggal: 3, posyandu: "Srikandi II", kelurahan: "Tappanjeng" },
    { bulan: "April", kegiatan: "Pemeriksaan Jentik & PSN Rumah Tangga", tanggal: 18, posyandu: "Lestari", kelurahan: "Karatuang" },
    { bulan: "April", kegiatan: "Pemeriksaan Jentik & PSN Rumah Tangga", tanggal: 21, posyandu: "Melati", kelurahan: "Onto" },

    { bulan: "Mei", kegiatan: "Demo Masak Sehat & Hemat", tanggal: 8, posyandu: "Sejahtera", kelurahan: "Pallantikang" },
    { bulan: "Mei", kegiatan: "Demo Masak Sehat & Hemat", tanggal: 14, posyandu: "Melati", kelurahan: "Malilingi" },
    { bulan: "Mei", kegiatan: "Demo Masak Sehat & Hemat", tanggal: 19, posyandu: "Sejahtera 2", kelurahan: "Karatuang" },

    { bulan: "Juni", kegiatan: "Pelatihan Make Up Sehat (Kosmetik Aman BPOM)", tanggal: 4, posyandu: "Flamboyan", kelurahan: "Tappanjeng" },
    { bulan: "Juni", kegiatan: "Pelatihan Make Up Sehat (Kosmetik Aman BPOM)", tanggal: 9, posyandu: "Sehati", kelurahan: "Pallantikang" },
    { bulan: "Juni", kegiatan: "Pelatihan Make Up Sehat (Kosmetik Aman BPOM)", tanggal: 22, posyandu: "Teratai", kelurahan: "Onto" },

    { bulan: "Juli", kegiatan: "Pengelolaan Sampah Rumah Tangga (Kompos)", tanggal: 5, posyandu: "Lima Dara", kelurahan: "Tappanjeng" },
    { bulan: "Juli", kegiatan: "Pengelolaan Sampah Rumah Tangga (Kompos)", tanggal: 15, posyandu: "Andika", kelurahan: "Malilingi" },
    { bulan: "Juli", kegiatan: "Pengelolaan Sampah Rumah Tangga (Kompos)", tanggal: 20, posyandu: "Beringin Jaya", kelurahan: "Karatuang" },

    { bulan: "Agustus", kegiatan: "Taman Obat Keluarga (TOGA) di Kebun Posyandu", tanggal: 10, posyandu: "Mujur", kelurahan: "Pallantikang" },
    { bulan: "Agustus", kegiatan: "Taman Obat Keluarga (TOGA) di Kebun Posyandu", tanggal: 17, posyandu: "Melati", kelurahan: "Malilingi" },

    { bulan: "September", kegiatan: "CTPS & Pembuatan Sabun Cair", tanggal: 6, posyandu: "Abbulo Sibatang", kelurahan: "Tappanjeng" },
    { bulan: "September", kegiatan: "CTPS & Pembuatan Sabun Cair", tanggal: 12, posyandu: "Matahari", kelurahan: "Pallantikang" },
    { bulan: "September", kegiatan: "CTPS & Pembuatan Sabun Cair", tanggal: 18, posyandu: "Lestari", kelurahan: "Karatuang" },

    { bulan: "Oktober", kegiatan: "Pemeriksaan Jentik & PSN Rumah Tangga", tanggal: 8, posyandu: "Sejahtera", kelurahan: "Pallantikang" },
    { bulan: "Oktober", kegiatan: "Pemeriksaan Jentik & PSN Rumah Tangga", tanggal: 16, posyandu: "Segar", kelurahan: "Malilingi" },
    { bulan: "Oktober", kegiatan: "Pemeriksaan Jentik & PSN Rumah Tangga", tanggal: 22, posyandu: "Anggrek I", kelurahan: "Onto" },

    { bulan: "November", kegiatan: "Demo Masak Sehat & Hemat", tanggal: 4, posyandu: "Flamboyan", kelurahan: "Tappanjeng" },
    { bulan: "November", kegiatan: "Demo Masak Sehat & Hemat", tanggal: 11, posyandu: "Mawar", kelurahan: "Pallantikang" },
    { bulan: "November", kegiatan: "Demo Masak Sehat & Hemat", tanggal: 19, posyandu: "Sejahtera 2", kelurahan: "Karatuang" },

    { bulan: "Desember", kegiatan: "Pameran SKUAD SEHAT Tingkat Kecamatan", tanggal: null, posyandu: "Seluruh Posyandu", kelurahan: "Lintas Kelurahan", spesial: true }
  ];

  const URUTAN_BULAN = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  /* ============================================================
     SSD JADWAL PELAKSANAAN — SCRIPT
     ============================================================ */

  function initScheduleSection() {
    const grid = qs('#ssdScheduleGrid');
    if (!grid) return;

    const emptyState = qs('#ssdScheduleEmptyState');
    const filterBulan = qs('#ssdScheduleFilterBulan');
    const filterKelurahan = qs('#ssdScheduleFilterKelurahan');
    const searchInput = qs('#ssdScheduleSearch');
    const resetBtn = qs('#ssdScheduleResetBtn');

    const ICON_CALENDAR = `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M3 9h18" stroke="currentColor" stroke-width="1.8"/><path d="M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    const ICON_LOCATION = `<svg viewBox="0 0 24 24" fill="none"><path d="M12 21s7-6.5 7-11.5A7 7 0 0 0 5 9.5C5 14.5 12 21 12 21Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.3" stroke="currentColor" stroke-width="1.8"/></svg>`;
    const ICON_POSYANDU = `<svg viewBox="0 0 24 24" fill="none"><path d="M4 11.5 12 5l8 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 13v5M9.5 15.5h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    const ICON_MOON = `<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

    /* ---------- Populate dropdown Bulan (urut kalender, hanya bulan yang ada di data) ---------- */
    const bulanTersedia = URUTAN_BULAN.filter((b) => jadwalSKUAD.some((item) => item.bulan === b));
    bulanTersedia.forEach((bulan) => {
      const opt = document.createElement('option');
      opt.value = bulan;
      opt.textContent = bulan;
      filterBulan.appendChild(opt);
    });

    /* ---------- Populate dropdown Kelurahan (unik, tanpa "Lintas Kelurahan") ---------- */
    const kelurahanUnik = [...new Set(
      jadwalSKUAD.filter((i) => !i.kosong && i.kelurahan !== 'Lintas Kelurahan').map((i) => i.kelurahan)
    )].sort();
    kelurahanUnik.forEach((kel) => {
      const opt = document.createElement('option');
      opt.value = kel;
      opt.textContent = kel;
      filterKelurahan.appendChild(opt);
    });

    /* ---------- Hitung & tampilkan counter (dinamis dari data) ---------- */
    function renderStats() {
      const jumlahPosyandu = new Set(
        jadwalSKUAD.filter((i) => !i.kosong && i.posyandu !== 'Seluruh Posyandu').map((i) => i.posyandu)
      ).size;
      const jumlahKelurahan = kelurahanUnik.length;
      const jumlahKegiatan = jadwalSKUAD.filter((i) => !i.kosong).length;
      const jumlahBulan = new Set(jadwalSKUAD.map((i) => i.bulan)).size;

      const statMap = {
        ssdScheduleStatPosyandu: jumlahPosyandu,
        ssdScheduleStatKelurahan: jumlahKelurahan,
        ssdScheduleStatKegiatan: jumlahKegiatan,
        ssdScheduleStatBulan: jumlahBulan
      };

      Object.keys(statMap).forEach((id) => {
        const el = qs(`#${id}`);
        if (el) el.setAttribute('data-count', statMap[id]);
      });
    }
    renderStats();

    function initScheduleCounters() {
      const counters = qsa('[data-count-schedule]');
      if (!counters.length) return;
      const observer = createObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach((el) => observer.observe(el));
    }
    initScheduleCounters();

    /* ---------- Render satu kartu ---------- */
    function createCard(item) {
      const card = document.createElement('div');

      if (item.kosong) {
        card.className = 'ssd-schedule-card ssd-schedule-card--empty';
        card.innerHTML = `
          <span class="ssd-schedule-card-badge">${item.bulan}</span>
          <div class="ssd-schedule-empty-icon">${ICON_MOON}</div>
          <p>Tidak ada kegiatan karena ${item.alasanKosong}</p>
        `;
        return card;
      }

      card.className = 'ssd-schedule-card';
      const tanggalDisplay = item.tanggal ? `${item.tanggal} ${item.bulan}` : 'Menyusul';

      card.innerHTML = `
        <span class="ssd-schedule-card-badge">${item.bulan}</span>
        <h3 class="ssd-schedule-card-title">${item.kegiatan}</h3>
        <div class="ssd-schedule-card-info">
          <div class="ssd-schedule-card-info-row">${ICON_CALENDAR}<span>${tanggalDisplay}</span></div>
          <div class="ssd-schedule-card-info-row">${ICON_POSYANDU}<span>${item.posyandu}</span></div>
          <div class="ssd-schedule-card-info-row">${ICON_LOCATION}<span>${item.kelurahan}</span></div>
        </div>
        <div class="ssd-schedule-card-footer">
          <span class="ssd-schedule-status">Terjadwal</span>
        </div>
      `;
      return card;
    }

    /* ---------- Filter & Render ---------- */
    function matchesFilter(item, bulan, kelurahan, keyword) {
      if (bulan !== 'semua' && item.bulan !== bulan) return false;

      if (item.kosong) {
        if (kelurahan !== 'semua') return false;
        if (keyword) return false;
        return true;
      }

      if (kelurahan !== 'semua' && item.kelurahan !== kelurahan) return false;

      if (keyword) {
        const kw = keyword.toLowerCase();
        if (!item.posyandu.toLowerCase().includes(kw)) return false;
      }

      return true;
    }

    function renderGrid() {
      const bulan = filterBulan.value;
      const kelurahan = filterKelurahan.value;
      const keyword = searchInput.value.trim();

      const filtered = jadwalSKUAD.filter((item) => matchesFilter(item, bulan, kelurahan, keyword));

      grid.innerHTML = '';

      if (!filtered.length) {
        emptyState.hidden = false;
        return;
      }
      emptyState.hidden = true;

      filtered.forEach((item) => {
        grid.appendChild(createCard(item));
      });
    }

    renderGrid();

    /* ---------- Event Listeners (realtime, tanpa reload) ---------- */
    filterBulan.addEventListener('change', renderGrid);
    filterKelurahan.addEventListener('change', renderGrid);
    searchInput.addEventListener('input', debounce(renderGrid, 200));

    resetBtn.addEventListener('click', (e) => {
      filterBulan.value = 'semua';
      filterKelurahan.value = 'semua';
      searchInput.value = '';
      renderGrid();

      const rect = resetBtn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ssd-schedule-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      resetBtn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  }

  function initScheduleReveal() {
    const revealEls = qsa('.ssd-schedule-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  initScheduleReveal();
  initScheduleSection();


  /* ============================================================
     SSD DOWNLOAD CENTER SCRIPT
     ============================================================ */

  function initDownloadReveal() {
    const revealEls = qsa('.ssd-download-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  function initDownloadRipple() {
    qsa('.ssd-download-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        const size = Math.max(rect.width, rect.height);
        ripple.className = 'ssd-download-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });
  }

  initDownloadReveal();
  initDownloadRipple();


  /* ============================================================
     SSD FOOTER PREMIUM SCRIPT
     ============================================================ */

  function initFooterReveal() {
    const revealEls = qsa('.ssd-footer-reveal');
    if (!revealEls.length) return;

    const observer = createObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  function initFooterRipple() {
    qsa('.ssd-footer-complaint-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        const size = Math.max(rect.width, rect.height);
        ripple.className = 'ssd-footer-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });
  }

  function initFooterBackToTop() {
    const fabBtn = qs('#ssdFooterFabTop');
    const inlineBtn = qs('#ssdFooterBackToTopInline');

    function scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (fabBtn) {
      const handleFabVisibility = throttle(() => {
        if (window.scrollY > 400) {
          fabBtn.classList.add('is-visible');
        } else {
          fabBtn.classList.remove('is-visible');
        }
      }, 150);

      window.addEventListener('scroll', handleFabVisibility);
      handleFabVisibility();

      fabBtn.addEventListener('click', scrollToTop);
    }

    if (inlineBtn) {
      inlineBtn.addEventListener('click', scrollToTop);
    }
  }

  initFooterReveal();
  initFooterRipple();
  initFooterBackToTop();

});
