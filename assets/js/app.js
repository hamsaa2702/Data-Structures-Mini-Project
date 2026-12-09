(function (global) {
  'use strict';

  var NS = global.DSAPortal = global.DSAPortal || {};
  var THEME_KEY = 'dsa-portal-theme';

  var state = {
    query: '',
    category: 'All',
    slideIndex: 0
  };

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ==================== THEME MANAGEMENT ==================== */
  function applyTheme(theme) {
    var resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_KEY, resolved);
    } catch (e) {}

    document.querySelectorAll('[data-theme-icon]').forEach(function (el) {
      el.textContent = resolved === 'dark' ? '☀️' : '🌙';
    });
    document.querySelectorAll('[data-theme-label]').forEach(function (el) {
      el.textContent = resolved === 'dark' ? 'Light' : 'Dark';
    });
  }

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (e) {}
    applyTheme(saved || 'light');

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    });
  }

  /* ==================== MOBILE NAVIGATION ==================== */
  function initMobileNav() {
    var btn = $('mobile-menu-btn');
    var drawer = $('mobile-nav');
    if (!btn || !drawer) return;

    function closeDrawer() {
      drawer.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });

    drawer.querySelectorAll('a, [data-close-mobile]').forEach(function (el) {
      el.addEventListener('click', closeDrawer);
    });
  }

  /* ==================== HERO 3D PARALLAX ==================== */
  function initHeroTilt() {
    var stage = $('hero-3d-stage');
    if (!stage || global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    stage.addEventListener('mousemove', function (e) {
      var rect = stage.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      stage.style.transform = 'rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)';
    });

    stage.addEventListener('mouseleave', function () {
      stage.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  /* ==================== FILTERING & CARD RENDERING ==================== */
  function hydrateStats() {
    var stats = NS.getStats();
    if ($('stat-modules')) $('stat-modules').textContent = stats.totalModules;
    if ($('stat-categories')) $('stat-categories').textContent = stats.totalCategories;
    if ($('stat-deployed')) $('stat-deployed').textContent = stats.deployedModules;
    if ($('stat-frontend')) $('stat-frontend').textContent = stats.frontendOnlyPercent + '%';
  }

  function renderCategoryFilters() {
    var wrap = $('category-filters');
    if (!wrap) return;
    wrap.innerHTML = NS.CATEGORY_FILTERS.map(function (cat) {
      var active = cat === state.category ? ' is-active' : '';
      return '<button type="button" class="category-pill' + active + '" data-cat="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</button>';
    }).join('');

    wrap.querySelectorAll('[data-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.category = btn.getAttribute('data-cat');
        renderCategoryFilters();
        renderCards();
      });
    });
  }

  function getFilteredModules() {
    var q = state.query.trim().toLowerCase();
    return NS.MODULES.filter(function (mod) {
      var catMatch = state.category === 'All' || mod.category === state.category;
      if (!catMatch) return false;
      if (!q) return true;

      var haystack = [
        mod.title,
        mod.category,
        mod.description,
        mod.complexityNote,
        mod.operations.join(' '),
        mod.keywords.join(' ')
      ].join(' ').toLowerCase();

      return haystack.indexOf(q) !== -1;
    });
  }

  function renderCards() {
    var grid = $('cards-grid');
    var summary = $('results-summary');
    var empty = $('empty-state');
    if (!grid) return;

    var list = getFilteredModules();
    if (summary) {
      summary.textContent = 'Showing ' + list.length + ' of ' + NS.MODULES.length + ' visualizations';
    }

    if (!list.length) {
      grid.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;

    grid.innerHTML = list.map(function (mod) {
      var opsHtml = mod.operations.slice(0, 4).map(function (op) {
        return '<span class="viz-op-chip">' + escapeHtml(op) + '</span>';
      }).join('');

      var badges = [];
      if (mod.supports.liveCCodeSync) badges.push('C Code');
      if (mod.supports.stepByStep) badges.push('Step-by-Step');

      return (
        '<article class="glass-card viz-card">' +
          '<div class="viz-card-top">' +
            '<span class="viz-category-badge">' + escapeHtml(mod.category) + '</span>' +
            '<span class="viz-deploy-badge">' + escapeHtml(mod.deploymentLabel) + '</span>' +
          '</div>' +
          '<div class="viz-preview">' + NS.renderPreview(mod.id) + '</div>' +
          '<h3 class="viz-card-title">' + escapeHtml(mod.title) + '</h3>' +
          '<p class="viz-card-desc">' + escapeHtml(mod.description) + '</p>' +
          '<div class="viz-ops-list">' + opsHtml + '</div>' +
          '<div class="viz-meta-row">' +
            '<span>' + escapeHtml(mod.complexityNote) + '</span>' +
            '<span>' + escapeHtml(badges.join(' • ')) + '</span>' +
          '</div>' +
          '<div class="viz-card-actions">' +
            '<a href="' + escapeHtml(mod.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Launch Visualizer ↗</a>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-open-shot="' + escapeHtml(mod.id) + '" title="View live screenshot">🖼 Preview</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-open-shot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openShotModal(btn.getAttribute('data-open-shot'));
      });
    });
  }

  function initSearch() {
    var input = $('viz-search');
    var clearBtn = $('search-clear-btn');
    var emptyReset = $('empty-reset-btn');
    if (!input) return;

    function syncClear() {
      if (clearBtn) clearBtn.classList.toggle('is-visible', Boolean(input.value));
    }

    input.addEventListener('input', function () {
      state.query = input.value;
      syncClear();
      renderCards();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        state.query = '';
        syncClear();
        renderCards();
        input.focus();
      });
    }

    if (emptyReset) {
      emptyReset.addEventListener('click', function () {
        input.value = '';
        state.query = '';
        state.category = 'All';
        syncClear();
        renderCategoryFilters();
        renderCards();
      });
    }
  }

  /* ==================== SCREENSHOT MODAL ==================== */
  function openShotModal(modId) {
    var modal = $('shot-modal');
    var img = $('shot-img');
    var title = $('shot-title');
    var launch = $('shot-launch');
    var mod = NS.MODULES.find(function (m) { return m.id === modId; });
    if (!modal || !mod) return;

    title.textContent = mod.title + ' — Live Interface Preview';
    img.src = mod.screenshot;
    img.alt = mod.title + ' Visualizer screenshot';
    launch.href = mod.url;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function initShotModal() {
    var modal = $('shot-modal');
    var closeBtn = $('shot-close');
    if (!modal) return;

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  /* ==================== PRESENTATION MODE ==================== */
  function getSlides() {
    var slides = [
      {
        type: 'cover',
        label: 'Overview',
        kicker: 'Data Structures Mini Project',
        title: 'DSA Visualizations',
        description: 'An interactive computer science learning platform covering 8 fundamental Data Structures & Recursive Algorithms with live animations, step-by-step execution, and C implementations.',
        stats: ['8 Interactive Visualizers', '5 Core Categories', '100% Client-Side HTML/CSS/JS']
      }
    ];

    NS.MODULES.forEach(function (mod, idx) {
      slides.push({
        type: 'module',
        label: (idx + 1) + '. ' + mod.title,
        mod: mod
      });
    });

    slides.push({
      type: 'cover',
      label: 'Summary',
      kicker: 'Thank You',
      title: 'Explore Any Module Live',
      description: 'Every visualizer runs directly in the browser with zero backend setup—ideal for lab demos, classroom lectures, and viva preparation.',
      stats: ['Singly & Circular Lists', 'Stack & Queues', 'Sparse Matrix, BT/BST, AVL & Hanoi']
    });

    return slides;
  }

  function renderPresentationSlide() {
    var slides = getSlides();
    var stage = $('pres-stage');
    var counter = $('pres-counter');
    var dock = $('pres-dock');
    if (!stage || !dock) return;

    var slide = slides[state.slideIndex];
    if (counter) {
      counter.textContent = 'Slide ' + (state.slideIndex + 1) + ' / ' + slides.length;
    }

    if (slide.type === 'cover') {
      var chips = slide.stats.map(function (s) {
        return '<span class="viz-op-chip">' + escapeHtml(s) + '</span>';
      }).join('');
      stage.innerHTML =
        '<div class="pres-slide is-cover">' +
          '<span class="pres-slide-kicker">' + escapeHtml(slide.kicker) + '</span>' +
          '<h2>' + escapeHtml(slide.title) + '</h2>' +
          '<p>' + escapeHtml(slide.description) + '</p>' +
          '<div class="viz-ops-list" style="justify-content:center;margin-top:14px">' + chips + '</div>' +
        '</div>';
    } else {
      var m = slide.mod;
      var ops = m.operations.map(function (op) {
        return '<span class="viz-op-chip">' + escapeHtml(op) + '</span>';
      }).join('');
      stage.innerHTML =
        '<div class="pres-slide">' +
          '<div>' +
            '<span class="pres-slide-kicker">' + escapeHtml(m.category) + '</span>' +
            '<h2>' + escapeHtml(m.title) + '</h2>' +
            '<p>' + escapeHtml(m.description) + '</p>' +
            '<div class="viz-ops-list" style="margin-bottom:16px">' + ops + '</div>' +
            '<div class="hero-actions">' +
              '<a href="' + escapeHtml(m.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Launch Live Visualizer ↗</a>' +
              '<span class="stage-pill" style="align-self:center">' + escapeHtml(m.complexityNote) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="pres-preview-box">' + NS.renderPreview(m.id) + '</div>' +
        '</div>';
    }

    dock.innerHTML = slides.map(function (s, idx) {
      var cls = idx === state.slideIndex ? ' is-active' : '';
      return '<button type="button" class="pres-dock-btn' + cls + '" data-slide="' + idx + '">' + escapeHtml(s.label) + '</button>';
    }).join('');

    dock.querySelectorAll('[data-slide]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.slideIndex = Number(btn.getAttribute('data-slide'));
        renderPresentationSlide();
      });
    });

    if ($('pres-prev-btn')) $('pres-prev-btn').disabled = state.slideIndex === 0;
    if ($('pres-next-btn')) $('pres-next-btn').disabled = state.slideIndex === slides.length - 1;
  }

  function initPresentationMode() {
    var overlay = $('pres-overlay');
    if (!overlay) return;

    function openPres() {
      state.slideIndex = 0;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      renderPresentationSlide();
    }

    function closePres() {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
      }
    }

    function stepSlide(delta) {
      var total = getSlides().length;
      state.slideIndex = Math.max(0, Math.min(total - 1, state.slideIndex + delta));
      renderPresentationSlide();
    }

    document.querySelectorAll('[data-open-presentation]').forEach(function (btn) {
      btn.addEventListener('click', openPres);
    });
    if ($('pres-exit-btn')) $('pres-exit-btn').addEventListener('click', closePres);
    if ($('pres-prev-btn')) $('pres-prev-btn').addEventListener('click', function () { stepSlide(-1); });
    if ($('pres-next-btn')) $('pres-next-btn').addEventListener('click', function () { stepSlide(1); });

    if ($('pres-fullscreen-btn')) {
      $('pres-fullscreen-btn').addEventListener('click', function () {
        if (!document.fullscreenElement) {
          overlay.requestFullscreen().catch(function () {});
        } else {
          document.exitFullscreen().catch(function () {});
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') closePres();
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        stepSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSlide(-1);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMobileNav();
    initHeroTilt();
    hydrateStats();
    renderCategoryFilters();
    renderCards();
    initSearch();
    initShotModal();
    initPresentationMode();
  });
})(window);
