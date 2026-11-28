import './styles.css';

/**
 * main.js: Framework-free interactive behaviors
 * - Mobile menu toggle with ARIA state updates
 * - Cross-platform hotkeys (Cmd+K / Ctrl K) via event.code
 * - Lead capture form and quick search dialog
 */

document.addEventListener('DOMContentLoaded', () => {
  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const kbdHint = document.getElementById('search-kbd');
  if (kbdHint) kbdHint.textContent = isMac ? '⌘K' : 'Ctrl K';

  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenu.classList.toggle('hidden');
    });
  }

  const searchDialog = document.getElementById('search-dialog');
  const searchBtn = document.getElementById('search-btn');
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('search-input');

  const openSearch = () => {
    if (!searchDialog) return;
    if (typeof searchDialog.showModal === 'function') {
      if (!searchDialog.open) searchDialog.showModal();
    } else {
      searchDialog.classList.remove('hidden');
    }
    searchInput?.focus();
  };

  const closeSearch = () => {
    if (!searchDialog) return;
    if (typeof searchDialog.close === 'function' && searchDialog.open) {
      searchDialog.close();
    } else {
      searchDialog.classList.add('hidden');
    }
  };

  searchBtn?.addEventListener('click', openSearch);
  searchClose?.addEventListener('click', closeSearch);

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyK' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (searchDialog?.open) closeSearch();
      else openSearch();
    }

    if (event.key === 'Escape') {
      closeSearch();
    }
  });

  const leadForm = document.getElementById('lead-form');
  const emailInput = document.getElementById('lead-email');
  const formStatus = document.getElementById('form-status');
  leadForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = emailInput?.value.trim();
    if (!email || !formStatus) return;
    formStatus.textContent = `Starter access prepared for ${email}.`;
    formStatus.classList.remove('hidden');
  });

  const priceEl = document.getElementById('starter-price');
  if (priceEl) {
    priceEl.textContent = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(0);
  }
});
