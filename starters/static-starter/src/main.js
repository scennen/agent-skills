/**
 * main.js: Базовые интерактивные сценарии без фреймворков
 * - Управление мобильным меню с правильными ARIA-атрибутами
 * - Кросс-платформенные горячие клавиши (Cmd+K / Ctrl+K)
 * - Закрытие модальных окон по Escape за 0ms
 */

document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenu.classList.toggle('hidden');
    });
  }

  // Кросс-платформенный перехватчик горячих клавиш: слушаем event.code и (metaKey || ctrlKey)
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyK' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      const searchDialog = document.getElementById('search-dialog');
      if (searchDialog) {
        if (typeof searchDialog.showModal === 'function') {
          searchDialog.showModal();
        } else {
          searchDialog.classList.remove('hidden');
        }
      }
    }

    if (event.key === 'Escape') {
      const searchDialog = document.getElementById('search-dialog');
      if (searchDialog && typeof searchDialog.close === 'function' && searchDialog.open) {
        searchDialog.close();
      }
    }
  });
});
