(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)');
  const darkPref = window.matchMedia('(prefers-color-scheme: dark)');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */

  const themeToggle = $('#theme-toggle');
  const themeMetas = $$('meta[name="theme-color"]');

  function currentTheme() {
    if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') {
      return root.dataset.theme;
    }
    return darkPref.matches ? 'dark' : 'light';
  }

  function syncThemeUi() {
    const theme = currentTheme();
    if (themeToggle) {
      const next = theme === 'dark' ? '浅色' : '暗色';
      themeToggle.setAttribute('aria-label', `切换到${next}模式`);
      themeToggle.setAttribute('title', `切换到${next}模式`);
    }
    const color = theme === 'dark' ? '#0b0f0d' : '#f2efe6';
    themeMetas.forEach((meta) => {
      meta.removeAttribute('media');
      meta.setAttribute('content', color);
    });
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem('imnzak-theme', theme);
      } catch (_) {
        /* storage unavailable */
      }
    }
    syncThemeUi();
    window.dispatchEvent(new CustomEvent('imnzak-theme', { detail: { theme } }));
  }

  syncThemeUi();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      if (document.startViewTransition && !reduceMotion.matches) {
        document.startViewTransition(() => applyTheme(next, true));
      } else {
        applyTheme(next, true);
      }
    });
  }

  const onSystemThemeChange = () => {
    if (!root.dataset.theme) syncThemeUi();
  };

  if (typeof darkPref.addEventListener === 'function') {
    darkPref.addEventListener('change', onSystemThemeChange);
  }

  /* ------------------------------------------------------------------------
     Header, scroll progress & active nav
     ------------------------------------------------------------------------ */

  const header = $('#site-header');
  const progressBar = $('#scroll-progress-bar');
  const navLinks = $$('.main-nav a');
  const sections = ['products', 'stack', 'about', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let scrollTicking = false;

  function updateOnScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 10);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    let activeId = '';
    const probe = y + 170;
    sections.forEach((section) => {
      if (section.offsetTop <= probe) activeId = section.id;
    });
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Safety net for fast scrolls / anchor jumps: never leave content hidden
    // once it is already inside or above the viewport.
    if (!reduceMotion.matches) {
      const viewportBottom = window.innerHeight * 0.98;
      $$('.reveal:not(.is-visible)').forEach((el) => {
        if (el.getBoundingClientRect().top < viewportBottom) {
          el.classList.add('is-visible');
        }
      });
    }

    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateOnScroll();

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开菜单');
    mobileMenu.hidden = true;
    body.classList.remove('menu-open');
  }

  function openMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', '关闭菜单');
    mobileMenu.hidden = false;
    body.classList.add('menu-open');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      if (menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      } else {
        openMenu();
      }
    });

    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !event.target.closest('.site-header')
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  const revealEls = $$('.reveal');

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.06 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Product filters
     ------------------------------------------------------------------------ */

  const filterButtons = $$('.filter-btn');
  const productCards = $$('.product-card');
  const filterCount = $('#filter-count');
  const filterLabels = {
    all: '全部',
    user: '用户级',
    dev: '开发者级',
    compete: '竞赛生态',
  };

  if (filterButtons.length && productCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter || 'all';

        filterButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        let visible = 0;

        productCards.forEach((card) => {
          const show = filter === 'all' || card.dataset.layer === filter;
          card.classList.remove('is-entering');
          card.classList.toggle('is-hidden', !show);

          if (show) {
            visible += 1;
            card.classList.add('is-visible');
            if (!reduceMotion.matches) {
              // Restart the entry animation on the newly visible cards.
              void card.offsetWidth;
              card.classList.add('is-entering');
            }
          }
        });

        if (filterCount) {
          filterCount.textContent =
            filter === 'all'
              ? `显示全部 ${visible} 件`
              : `${filterLabels[filter] || filter} · 显示 ${visible} 件`;
        }
      });
    });

    productCards.forEach((card) => {
      card.addEventListener('animationend', (event) => {
        if (event.animationName === 'cardIn') {
          card.classList.remove('is-entering');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Pointer spotlight & hero matrix tilt
     ------------------------------------------------------------------------ */

  if (hoverCapable.matches && !reduceMotion.matches) {
    productCards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    });

    const matrixCard = $('#matrix-card');

    if (matrixCard) {
      matrixCard.addEventListener('pointermove', (event) => {
        if (window.innerWidth <= 980) return;
        const rect = matrixCard.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 4.2;
        const ry = (x - 0.5) * 5.4;
        matrixCard.classList.add('is-tilting');
        matrixCard.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        matrixCard.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      });

      matrixCard.addEventListener('pointerleave', () => {
        matrixCard.classList.remove('is-tilting');
        matrixCard.style.removeProperty('--rx');
        matrixCard.style.removeProperty('--ry');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */

  const toast = $('#toast');
  let toastTimer = 0;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-show');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-show');
    }, 2200);
  }

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(area);
    if (!ok) throw new Error('copy failed');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    }
    return new Promise((resolve, reject) => {
      try {
        legacyCopy(text);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  $$('[data-copy-email]').forEach((button) => {
    button.addEventListener('click', () => {
      const email = button.dataset.email || '2012952041@qq.com';
      const label = $('span', button);
      const original = label ? label.textContent : '';

      copyText(email)
        .then(() => {
          showToast('邮箱已复制 · 2012952041@qq.com');
          if (label) {
            label.textContent = '已复制';
            window.setTimeout(() => {
              label.textContent = original;
            }, 1800);
          }
        })
        .catch(() => {
          showToast('复制失败，请手动选择邮箱');
        });
    });
  });

  /* ------------------------------------------------------------------------
     3D stage fallback (if the module fails to load or WebGL is unavailable)
     ------------------------------------------------------------------------ */

  const stageHero = document.getElementById('top');
  if (stageHero && stageHero.classList.contains('stage-hero')) {
    window.setTimeout(() => {
      if (!stageHero.classList.contains('is-ready') && !stageHero.classList.contains('is-fallback')) {
        stageHero.classList.remove('is-loading');
        stageHero.classList.add('is-fallback');
      }
    }, 6500);
  }
})();
