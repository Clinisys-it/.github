document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-ready');

  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Register GSAP plugins
  try {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      initGSAPAnimations();
    } else {
      initIntersectionObservers();
    }
  } catch (error) {
    revealIndexUi();
  }

  initNavbar();
  initTicker();
  initTestimonialCarousel();
  initCursorGlow();
  initBranchNetworkVisualization();
  initScrollSpy();
  initHashScroll();
  initBillingToggle();

  window.addEventListener('load', () => {
    window.setTimeout(revealIndexUi, 1400);
  });
});

function revealIndexUi() {
  const selectors = [
    '[data-animate]',
    '.card',
    '.pricing-card',
    '.timeline-step',
    '.comparison-box',
    '.solution-card'
  ];

  document.querySelectorAll(selectors.join(',')).forEach(element => {
    element.style.opacity = '1';
    element.style.transform = 'none';
  });
}

function scrollToSection(hash, behavior = 'smooth') {
  if (!hash || hash === '#') return false;

  const target = document.querySelector(hash);
  if (!target) return false;

  const navbar = document.querySelector('.navbar');
  const navbarOffset = (navbar?.offsetHeight || 80) + 18;
  const targetTop = target.getBoundingClientRect().top + window.scrollY - navbarOffset;

  window.scrollTo({
    top: Math.max(targetTop, 0),
    behavior
  });

  return true;
}

function initHashScroll() {
  if (window.location.hash) {
    window.setTimeout(() => {
      scrollToSection(window.location.hash, 'auto');
    }, 80);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href*="#"]');
    if (!link) return;

    const url = new URL(link.getAttribute('href'), window.location.href);
    const currentPath = window.location.pathname.replace(/\/$/, '/index.html');
    const targetPath = url.pathname.replace(/\/$/, '/index.html');

    if (url.origin === window.location.origin && targetPath === currentPath && url.hash) {
      const didScroll = scrollToSection(url.hash);
      if (didScroll) {
        event.preventDefault();
        history.pushState(null, '', url.hash);
      }
    }
  });
}

/* ==========================================================================
   NAVBAR & MOBILE MENU
   ========================================================================== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navClose = document.querySelector('.nav-close');
  const navMenu = document.querySelector('.nav-menu');
  const navOverlay = document.querySelector('.nav-overlay');
  const navLinks = document.querySelectorAll('.nav-menu a');

  function openMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.add('active');
    navMenu.classList.add('active');
    navOverlay?.classList.add('active');
    document.body.classList.add('menu-open');
    navToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove('active');
    navMenu.classList.remove('active');
    navOverlay?.classList.remove('active');
    document.body.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  // Handle scroll background class
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Open mobile drawer
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  // Close mobile drawer via close button (X) inside the drawer
  if (navClose && navMenu) {
    navClose.addEventListener('click', closeMenu);
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeMenu);
  }

  // Close menu when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });
}

/* ==========================================================================
   SCROLLSPY (Active Navigation Link on Screen Scroll)
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('header[id], section[id]');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');

  if (sections.length === 0 || navLinks.length === 0) return;

  const linkBySection = new Map(
    Array.from(navLinks).map(link => [link.getAttribute('href')?.replace('#', ''), link])
  );

  function setActive(sectionId) {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`);
    });
  }

  function updateActiveSection() {
    const viewportAnchor = window.scrollY + Math.min(window.innerHeight * 0.42, 360);
    let activeId = '';

    sections.forEach(section => {
      const id = section.getAttribute('id');
      if (!linkBySection.has(id)) return;
      if (section.offsetTop <= viewportAnchor) {
        activeId = id;
      }
    });

    if (!activeId) {
      const firstLinkedSection = Array.from(sections).find(section => linkBySection.has(section.getAttribute('id')));
      activeId = firstLinkedSection?.getAttribute('id') || '';
    }

    if (activeId) {
      setActive(activeId);
    }
  }

  updateActiveSection();
  window.addEventListener('scroll', updateActiveSection, { passive: true });
  window.addEventListener('resize', updateActiveSection);
}

/* ==========================================================================
   BILLING PLAN TOGGLE (Monthly vs Yearly Subscription)
   ========================================================================== */
function initBillingToggle() {
  const toggleContainer = document.querySelector('.billing-toggle-container');
  const toggleSwitch = document.querySelector('.toggle-switch');
  const labels = document.querySelectorAll('.billing-label');
  
  const starterPriceVal = document.getElementById('starterPriceVal');
  const starterPeriod = document.getElementById('starterPeriod');
  
  const growthPriceVal = document.getElementById('growthPriceVal');
  const growthPeriod = document.getElementById('growthPeriod');
  
  if (!toggleSwitch) return;

  function setBilling(isYearly) {
    toggleSwitch.setAttribute('aria-checked', String(isYearly));

    if (isYearly) {
      toggleSwitch.classList.add('yearly');
      labels[0].classList.remove('active');
      labels[1].classList.add('active');
      
      // Update values to Yearly (with 20% discount)
      if (starterPriceVal) {
        animatePriceChange(starterPriceVal, 2800);
        starterPeriod.innerHTML = '/ mo <span style="font-size:0.6875rem; display:block; color:var(--color-primary); font-weight:500;">(billed annually)</span>';
      }
      if (growthPriceVal) {
        animatePriceChange(growthPriceVal, 6000);
        growthPeriod.innerHTML = '/ mo <span style="font-size:0.6875rem; display:block; color:var(--color-primary); font-weight:500;">(billed annually)</span>';
      }
    } else {
      toggleSwitch.classList.remove('yearly');
      labels[0].classList.add('active');
      labels[1].classList.remove('active');
      
      // Update values to Monthly
      if (starterPriceVal) {
        animatePriceChange(starterPriceVal, 3500);
        starterPeriod.textContent = '/ mo';
      }
      if (growthPriceVal) {
        animatePriceChange(growthPriceVal, 7500);
        growthPeriod.textContent = '/ mo';
      }
    }
  }

  // Click handler on container elements
  toggleContainer.addEventListener('click', (e) => {
    const isYearlyClicked = e.target.id === 'labelYearly' || (toggleSwitch.classList.contains('yearly') === false && e.target === toggleSwitch);
    const isMonthlyClicked = e.target.id === 'labelMonthly' || (toggleSwitch.classList.contains('yearly') === true && e.target === toggleSwitch);

    if (e.target.closest('.toggle-switch')) {
      const activeState = !toggleSwitch.classList.contains('yearly');
      setBilling(activeState);
    } else if (isYearlyClicked) {
      setBilling(true);
    } else if (isMonthlyClicked) {
      setBilling(false);
    }
  });

  toggleSwitch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setBilling(!toggleSwitch.classList.contains('yearly'));
    }
  });

  // Smooth numeric transitions
  function animatePriceChange(element, targetPrice) {
    const currentPrice = parseInt(element.textContent.replace(/,/g, ''), 10) || 0;
    const duration = 300; // ms
    const startTime = performance.now();

    function updatePrice(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      
      const price = Math.round(currentPrice + (targetPrice - currentPrice) * easeProgress);
      element.textContent = price.toLocaleString('en-US');

      if (progress < 1) {
        requestAnimationFrame(updatePrice);
      }
    }
    requestAnimationFrame(updatePrice);
  }
}

/* ==========================================================================
   LIVE AUDIT LOG TICKER
   ========================================================================== */
function initTicker() {
  const tickerList = document.getElementById('tickerList');
  if (!tickerList) return;

  const mockLogs = [
    { branch: "Dhaka Central", action: "Reagent stock synchronized", status: "Verified ✓", type: "verified" },
    { branch: "Chittagong Branch", action: "CBC Analyzer calibrated", status: "10:14 AM", type: "time" },
    { branch: "Sylhet Branch", action: "Blood bank temperature logged", status: "Verified ✓", type: "verified" },
    { branch: "Khulna Branch", action: "MRI log file finalized", status: "10:18 AM", type: "time" },
    { branch: "Rajshahi Branch", action: "Staff credentials authorized", status: "Verified ✓", type: "verified" },
    { branch: "Barisal Branch", action: "Disposal of expired controls logged", status: "10:25 AM", type: "time" },
    { branch: "Comilla Branch", action: "Patient report hash locked to ledger", status: "Verified ✓", type: "verified" },
    { branch: "Mymensingh Branch", action: "Ultrasonography log updated", status: "10:32 AM", type: "time" },
    { branch: "Dhaka Central", action: "System audit logs archived", status: "Verified ✓", type: "verified" }
  ];

  let logIndex = 0;

  for (let i = 0; i < 3; i++) {
    addTickerItem(mockLogs[logIndex], false);
    logIndex = (logIndex + 1) % mockLogs.length;
  }

  setInterval(() => {
    addTickerItem(mockLogs[logIndex], true);
    logIndex = (logIndex + 1) % mockLogs.length;
  }, 3500);

  function addTickerItem(log, animate) {
    const item = document.createElement('div');
    item.className = 'hero-ticker-item';
    if (animate) {
      item.classList.add('new-entry');
    }

    const leftDiv = document.createElement('div');
    leftDiv.className = 'hero-ticker-item-left';
    
    const branchSpan = document.createElement('span');
    branchSpan.className = 'hero-ticker-branch';
    branchSpan.textContent = log.branch;

    const actionSpan = document.createElement('span');
    actionSpan.className = 'hero-ticker-action';
    actionSpan.textContent = `— ${log.action}`;

    leftDiv.appendChild(branchSpan);
    leftDiv.appendChild(actionSpan);

    const statusSpan = document.createElement('span');
    statusSpan.className = `hero-ticker-status ${log.type}`;
    statusSpan.textContent = log.status;

    item.appendChild(leftDiv);
    item.appendChild(statusSpan);

    tickerList.appendChild(item);

    const items = tickerList.querySelectorAll('.hero-ticker-item');
    if (items.length > 3) {
      if (animate) {
        const firstItem = items[0];
        firstItem.style.transition = 'opacity 0.4s ease, transform 0.4s ease, margin-top 0.4s ease';
        firstItem.style.opacity = '0';
        firstItem.style.transform = 'translateY(-15px)';
        firstItem.style.marginTop = `-${firstItem.offsetHeight + 8}px`;
        
        setTimeout(() => {
          firstItem.remove();
        }, 400);
      } else {
        items[0].remove();
      }
    }

    if (animate) {
      setTimeout(() => {
        item.classList.remove('new-entry');
      }, 1000);
    }
  }
}

/* ==========================================================================
   BRANCH NETWORK VISUALIZATION ANIMATION
   ========================================================================== */
function initBranchNetworkVisualization() {
  const svg = document.querySelector('.branch-vis-svg');
  if (!svg) return;

  const pulses = svg.querySelectorAll('.vis-pulse-circle');
  const branches = svg.querySelectorAll('.vis-node-branch');
  const lines = svg.querySelectorAll('.vis-conn-line');

  if (typeof gsap !== 'undefined') {
    const syncTimeline = gsap.timeline({ repeat: -1, delay: 1 });

    lines.forEach((line, index) => {
      const pulse = pulses[index];
      const branch = branches[index];
      
      if (!pulse || !branch) return;

      syncTimeline.to(pulse, {
        duration: 1.5,
        motionPath: {
          path: line,
          align: line,
          alignOrigin: [0.5, 0.5]
        },
        opacity: 1,
        ease: "power1.inOut",
        onStart: () => {
          line.classList.add('active');
        }
      }, index * 1.2)
      .to(branch, {
        duration: 0.3,
        scale: 1.2,
        backgroundColor: '#6FBF95',
        ease: "power2.out",
        onStart: () => {
          branch.classList.add('synced');
        }
      }, `-=${0.2}`)
      .to(branch, {
        duration: 0.5,
        scale: 1,
        ease: "bounce.out",
        onComplete: () => {
          pulse.style.opacity = 0;
          setTimeout(() => {
            line.classList.remove('active');
          }, 1000);
        }
      });
    });
  } else {
    branches.forEach((branch, index) => {
      setTimeout(() => {
        branch.classList.add('synced');
        lines[index].classList.add('active');
      }, (index + 1) * 800);
    });
  }
}

/* ==========================================================================
   GSAP SCROLLTRIGGER & MICRO-INTERACTIONS
   ========================================================================== */
function initGSAPAnimations() {
  const animateUpElements = document.querySelectorAll('[data-animate="up"]');
  animateUpElements.forEach(el => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out'
    });
  });

  const grids = document.querySelectorAll('[data-animate-grid]');
  grids.forEach(grid => {
    const cards = grid.querySelectorAll('.card, .pricing-card, .timeline-step, .comparison-box');
    gsap.from(cards, {
      scrollTrigger: {
        trigger: grid,
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      y: 50,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out'
    });
  });

  const verifiedCards = document.querySelectorAll('.solution-card');
  verifiedCards.forEach(card => {
    ScrollTrigger.create({
      trigger: card,
      start: 'top 75%',
      onEnter: () => {
        card.classList.add('is-verified');
        const stamp = card.querySelector('.verified-stamp');
        if (stamp) {
          gsap.fromTo(stamp, 
            { rotation: -45, scale: 3, opacity: 0 },
            { rotation: 0, scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" }
          );
        }
      }
    });
  });

  gsap.from('.hero-title', {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
    delay: 0.2
  });

  gsap.from('.hero-subtitle', {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
    delay: 0.4
  });

  gsap.from('.hero-actions', {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
    delay: 0.6
  });

  gsap.from('.hero-ticker-container', {
    y: 40,
    opacity: 0,
    duration: 1.2,
    ease: 'power3.out',
    delay: 0.8
  });

  gsap.from('.hero-mockup-wrapper', {
    x: 50,
    opacity: 0,
    duration: 1.2,
    ease: 'power3.out',
    delay: 0.5
  });
}

/* ==========================================================================
   FALLBACK INTERSECTION OBSERVERS
   ========================================================================== */
function initIntersectionObservers() {
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        
        if (entry.target.classList.contains('solution-card')) {
          entry.target.classList.add('is-verified');
          const stamp = entry.target.querySelector('.verified-stamp');
          if (stamp) {
            stamp.style.opacity = '1';
            stamp.style.transform = 'scale(1)';
          }
        }
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const targets = document.querySelectorAll('[data-animate="up"], .solution-card, .card, .pricing-card, .timeline-step, .comparison-box');
  targets.forEach(target => {
    target.style.opacity = '0';
    if (target.classList.contains('solution-card')) {
      const stamp = target.querySelector('.verified-stamp');
      if (stamp) {
        stamp.style.opacity = '0';
        stamp.style.transform = 'scale(0.3)';
        stamp.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease';
      }
    } else {
      target.style.transform = 'translateY(30px)';
      target.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
    }
    revealObserver.observe(target);
  });
}

/* ==========================================================================
   TESTIMONIAL CAROUSEL
   ========================================================================== */
function initTestimonialCarousel() {
  const track = document.querySelector('.testimonial-track');
  const slides = Array.from(document.querySelectorAll('.testimonial-slide'));
  const nextBtn = document.querySelector('.testimonial-btn.next');
  const prevBtn = document.querySelector('.testimonial-btn.prev');

  if (!track || slides.length === 0) return;

  let currentIndex = 0;

  function updateSlidePosition() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
  }

  if (nextBtn && prevBtn) {
    nextBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % slides.length;
      updateSlidePosition();
    });

    prevBtn.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateSlidePosition();
    });
  }

  setInterval(() => {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlidePosition();
  }, 7000);
}

/* ==========================================================================
   CUSTOM CURSOR / GLOW EFFECT
   ========================================================================== */
function initCursorGlow() {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);

  let mouseX = 0;
  let mouseY = 0;
  let glowX = 0;
  let glowY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateGlow() {
    const dx = mouseX - glowX;
    const dy = mouseY - glowY;

    glowX += dx * 0.08;
    glowY += dy * 0.08;

    glow.style.left = `${glowX}px`;
    glow.style.top = `${glowY}px`;

    requestAnimationFrame(animateGlow);
  }

  requestAnimationFrame(animateGlow);

  const ctaButtons = document.querySelectorAll('.btn-primary, .btn-secondary');
  ctaButtons.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      glow.style.transform = 'translate(-50%, -50%) scale(1.5)';
      glow.style.background = 'radial-gradient(circle, rgba(111, 191, 149, 0.22) 0%, rgba(111, 191, 149, 0) 70%)';
    });
    btn.addEventListener('mouseleave', () => {
      glow.style.transform = 'translate(-50%, -50%) scale(1)';
      glow.style.background = 'radial-gradient(circle, rgba(111, 191, 149, 0.12) 0%, rgba(111, 191, 149, 0) 70%)';
    });
  });
}
