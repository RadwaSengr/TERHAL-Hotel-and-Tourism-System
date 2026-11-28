/**
 * Authentication Helper (auth.js)
 * Manages user state, token persistence, dynamic navbar rendering, and RBAC guards.
 */

(function () {
  const TOKEN_KEY = 'voyage_token';
  const USER_KEY = 'voyage_user';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token');
  }

  function getUser() {
    try {
      const u = localStorage.getItem(USER_KEY) || localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(user, token) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    renderNav();
  }

  function clearSession() {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    renderNav();
  }

  function isLoggedIn() {
    return !!getToken() && !!getUser();
  }

  function isAdmin() {
    const user = getUser();
    return user && user.role === 'admin';
  }

  function logout() {
    clearSession();
    window.location.href = 'login.html';
  }

  /**
   * Route guard to enforce authentication and roles
   */
  function requireAuth(requiredRole = null) {
    if (!isLoggedIn()) {
      const page = window.location.pathname.split('/').pop() || 'index.html';
      window.location.href = 'login.html?redirect=' + encodeURIComponent(page);
      return false;
    }

    if (requiredRole && requiredRole === 'admin' && !isAdmin()) {
      alert('Access forbidden: Administrator privileges required.');
      window.location.href = 'dashboard.html';
      return false;
    }

    return true;
  }

  /**
   * Renders dynamic user navigation in header
   */
  function renderNav() {
    let navActions = document.getElementById('nav-auth-area') || document.querySelector('.nav-auth-area, .nav-user-actions');
    const container = document.querySelector('.navbar .nav-actions') || document.querySelector('.nav-actions');
    
    // Auto-create #nav-auth-area if absent in DOM
    if (!navActions && container) {
      navActions = document.createElement('div');
      navActions.id = 'nav-auth-area';
      navActions.className = 'nav-auth-area nav-user-actions';
      const mobBtn = container.querySelector('#mobileMenuBtn, .mobile-toggle');
      if (mobBtn) {
        container.insertBefore(navActions, mobBtn);
      } else {
        container.appendChild(navActions);
      }
    }

    const user = getUser();
    const loggedIn = Boolean(user && isLoggedIn());
    const isAdminUser = Boolean(loggedIn && user.role === 'admin');
    const lang = window.I18n ? window.I18n.get() : 'ar';
    const t = window.I18n ? window.I18n.t : (k) => k;

    // Ensure and toggle center navigation links in #mainNav / .nav-links
    const mainNav = document.getElementById('mainNav') || document.querySelector('.nav-links');
    if (mainNav) {
      // 1. My Bookings link (for any logged in user, or when on dashboard.html)
      let dashLink = mainNav.querySelector('.nav-dashboard-link');
      if (!dashLink) {
        dashLink = document.createElement('a');
        dashLink.href = 'dashboard.html';
        dashLink.className = 'nav-link nav-dashboard-link';
        dashLink.setAttribute('data-i18n', 'nav_dashboard');
        mainNav.appendChild(dashLink);
      }
      dashLink.textContent = t('nav_dashboard');
      const isDashboardPage = window.location.pathname.includes('dashboard.html');
      dashLink.style.display = (loggedIn || isDashboardPage) ? 'inline-flex' : 'none';
      if (isDashboardPage) {
        dashLink.classList.add('active');
      } else {
        dashLink.classList.remove('active');
      }

      // 2. Admin Control / Admin Dashboard link (for admin role, or when on admin.html)
      let adminLink = mainNav.querySelector('.nav-admin-link');
      if (!adminLink) {
        adminLink = document.createElement('a');
        adminLink.href = 'admin.html';
        adminLink.className = 'nav-link nav-admin-link';
        adminLink.setAttribute('data-i18n', 'nav_admin');
        mainNav.appendChild(adminLink);
      }
      adminLink.textContent = t('nav_admin');
      const isAdminPage = window.location.pathname.includes('admin.html');
      adminLink.style.display = (isAdminUser || isAdminPage) ? 'inline-flex' : 'none';
      if (isAdminPage) {
        adminLink.classList.add('active');
      } else {
        adminLink.classList.remove('active');
      }

      // 3. Mobile drawer auth container inside #mainNav
      let drawerAuth = mainNav.querySelector('.nav-drawer-auth');
      if (!drawerAuth) {
        drawerAuth = document.createElement('div');
        drawerAuth.className = 'nav-drawer-auth';
        mainNav.appendChild(drawerAuth);
      }

      const displayName = (user && (user.full_name === 'System Administrator' || user.email === 'admin@hotelvoyage.com' || user.email === 'admin@terhal.com'))
        ? (lang === 'ar' ? 'مدير النظام' : 'System Administrator')
        : ((user && user.full_name) || (lang === 'ar' ? 'المستخدم' : 'User'));
      const adminBadgeText = lang === 'ar' ? 'مسؤول' : 'Admin';
      const customerBadgeText = lang === 'ar' ? 'عميل' : 'Customer';

      if (loggedIn) {
        drawerAuth.innerHTML = `
          <a href="dashboard.html" class="user-profile-chip" title="${displayName}" style="text-decoration:none;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span class="user-chip-icon"><i data-lucide="user"></i></span>
              <span class="user-chip-name">${displayName}</span>
            </div>
            ${isAdminUser 
              ? `<span class="badge badge-role-admin">${adminBadgeText}</span>` 
              : `<span class="badge badge-role-customer">${customerBadgeText}</span>`}
          </a>
          <button class="nav-logout-btn drawer-logout-btn" title="${t('nav_logout')}">
            <span><i data-lucide="log-out"></i></span>
            <span data-i18n="nav_logout">${t('nav_logout')}</span>
          </button>
        `;
        const drawerLogout = drawerAuth.querySelector('.drawer-logout-btn');
        if (drawerLogout) {
          drawerLogout.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.MobileNav) {
              window.MobileNav.close();
            } else {
              mainNav.classList.remove('show', 'open', 'active');
            }
            logout();
          });
        }
      } else {
        drawerAuth.innerHTML = `
          <a href="login.html" class="btn btn-outline nav-auth-btn" data-i18n="nav_login">
            <span><i data-lucide="key"></i></span> <span data-i18n="nav_login">${t('nav_login')}</span>
          </a>
          <a href="login.html?mode=register" class="btn btn-primary nav-auth-btn" data-i18n="nav_signup">
            <span><i data-lucide="sparkles"></i></span> <span data-i18n="nav_signup">${t('nav_signup')}</span>
          </a>
        `;
      }

      // Close mobile drawer when clicking navigation links inside it
      mainNav.querySelectorAll('.nav-link, .user-profile-chip, .nav-auth-btn').forEach(link => {
        link.addEventListener('click', () => {
          if (window.MobileNav) {
            window.MobileNav.close();
          } else {
            mainNav.classList.remove('show', 'open', 'active');
          }
        });
      });
    }

    if (!navActions) {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
      return;
    }

    if (loggedIn) {
      const displayName = (user && (user.full_name === 'System Administrator' || user.email === 'admin@hotelvoyage.com' || user.email === 'admin@terhal.com'))
        ? (lang === 'ar' ? 'مدير النظام' : 'System Administrator')
        : ((user && user.full_name) || (lang === 'ar' ? 'المستخدم' : 'User'));
      const adminBadgeText = lang === 'ar' ? 'مسؤول' : 'Admin';
      const customerBadgeText = lang === 'ar' ? 'عميل' : 'Customer';

      navActions.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.65rem; white-space: nowrap;">
          <a href="dashboard.html" class="user-profile-chip" title="${displayName}">
            <span class="user-chip-icon"><i data-lucide="user"></i></span>
            <span class="user-chip-name">${displayName}</span>
            ${isAdminUser 
              ? `<span class="badge badge-role-admin">${adminBadgeText}</span>` 
              : `<span class="badge badge-role-customer">${customerBadgeText}</span>`}
          </a>
          <button type="button" id="navLogoutBtn" class="nav-logout-btn" title="${t('nav_logout')}">
            <span><i data-lucide="log-out"></i></span>
            <span data-i18n="nav_logout">${t('nav_logout')}</span>
          </button>
        </div>
      `;

      const logoutBtn = document.getElementById('navLogoutBtn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
      }
    } else {
      navActions.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.65rem; white-space: nowrap;">
          <a href="login.html" class="btn btn-sm btn-outline nav-auth-btn" data-i18n="nav_login">
            <span><i data-lucide="key"></i></span> <span data-i18n="nav_login">${t('nav_login')}</span>
          </a>
          <a href="login.html?mode=register" class="btn btn-sm btn-primary nav-auth-btn" data-i18n="nav_signup">
            <span><i data-lucide="sparkles"></i></span> <span data-i18n="nav_signup">${t('nav_signup')}</span>
          </a>
        </div>
      `;
    }

    // Immediately render Lucide icons in both desktop and mobile navbar
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Subscribe to i18n changes to re-render nav labels
  if (window.I18n && typeof window.I18n.onChange === 'function') {
    window.I18n.onChange(() => renderNav());
  }

  // Always execute immediately or as soon as DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderNav);
  } else {
    renderNav();
  }
  window.addEventListener('load', renderNav);

  window.Auth = {
    getToken,
    getUser,
    saveSession,
    clearSession,
    isLoggedIn,
    isAdmin,
    logout,
    requireAuth,
    renderNav
  };
})();
