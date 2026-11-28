/**
 * Theme & Navbar Manager (theme.js)
 * Manages Dark and Light mode toggling with localStorage persistence,
 * and reliable mobile navigation drawer interaction across all views.
 */

(function () {
  const THEME_KEY = 'voyage_theme';

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);

    // Update all theme toggle buttons across the page
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.innerHTML = theme === 'dark' 
        ? '<i data-lucide="sun"></i>' 
        : '<i data-lucide="moon"></i>';
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      btn.setAttribute('title', theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    });
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  }

  // Initialize immediately on script load to prevent flash of wrong theme
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  // Centralized, robust mobile navigation drawer controller
  function openMobileNav(nav, btn) {
    if (nav) {
      nav.classList.add('show', 'open', 'active');
    }
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.add('open', 'active');
      btn.innerHTML = '<i data-lucide="x"></i>';
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  }

  function closeMobileNav(nav, btn) {
    if (nav) {
      nav.classList.remove('show', 'open', 'active');
    }
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.classList.remove('open', 'active');
      btn.innerHTML = '<i data-lucide="menu"></i>';
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  }

  function toggleMobileNav(nav, btn) {
    const targetNav = nav || document.getElementById('mainNav') || document.querySelector('.nav-links');
    const targetBtn = btn || document.getElementById('mobileMenuBtn') || document.querySelector('.mobile-toggle, .mobile-menu-btn, .hamburger-btn');
    if (!targetNav) return;
    const isOpen = targetNav.classList.contains('show') || targetNav.classList.contains('open') || targetNav.classList.contains('active');
    if (isOpen) {
      closeMobileNav(targetNav, targetBtn);
    } else {
      openMobileNav(targetNav, targetBtn);
    }
  }

  // Delegated click listener: reliable regardless of script load order
  document.addEventListener('click', function (e) {
    // 1. Check if click is on or inside mobile hamburger toggle
    const toggleBtn = e.target.closest('#mobileMenuBtn, .mobile-toggle, .mobile-menu-btn, .hamburger-btn');
    const nav = document.getElementById('mainNav') || document.querySelector('.nav-links');

    if (toggleBtn) {
      e.preventDefault();
      e.stopPropagation();
      toggleMobileNav(nav, toggleBtn);
      return;
    }

    // 2. Check if click is on theme toggle button (works globally via delegation)
    const themeBtn = e.target.closest('.theme-toggle-btn');
    if (themeBtn) {
      e.preventDefault();
      toggleTheme();
      return;
    }

    // 3. Click outside or on nav link inside the drawer -> close mobile menu
    if (nav && (nav.classList.contains('show') || nav.classList.contains('open') || nav.classList.contains('active'))) {
      const isInsideNav = nav.contains(e.target);
      const isNavLink = e.target.closest('.nav-link, .user-profile-chip, .nav-logout-btn, .nav-auth-btn');

      if (!isInsideNav || isNavLink) {
        const btn = document.getElementById('mobileMenuBtn') || document.querySelector('.mobile-toggle, .mobile-menu-btn, .hamburger-btn');
        closeMobileNav(nav, btn);
      }
    }
  });

  // Close mobile drawer on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const nav = document.getElementById('mainNav') || document.querySelector('.nav-links');
      const btn = document.getElementById('mobileMenuBtn') || document.querySelector('.mobile-toggle, .mobile-menu-btn, .hamburger-btn');
      if (nav) closeMobileNav(nav, btn);
    }
  });

  // Expose globally
  window.Theme = {
    toggle: toggleTheme,
    apply: applyTheme,
    current: () => document.documentElement.getAttribute('data-theme') || 'light'
  };

  window.MobileNav = {
    open: (nav, btn) => openMobileNav(nav || document.getElementById('mainNav'), btn || document.getElementById('mobileMenuBtn')),
    close: (nav, btn) => closeMobileNav(nav || document.getElementById('mainNav'), btn || document.getElementById('mobileMenuBtn')),
    toggle: (nav, btn) => toggleMobileNav(nav, btn)
  };
})();
