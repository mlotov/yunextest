(() => {
  'use strict';

  const menuButton = document.getElementById('menuButton');
  const navigation = document.getElementById('navigation');
  const yearElement = document.getElementById('currentYear');

  function closeMenu() {
    navigation.classList.remove('open');

    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
    menuButton.textContent = '+';
  }

  menuButton.addEventListener('click', () => {
    const open = !navigation.classList.contains('open');

    navigation.classList.toggle('open', open);

    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute(
      'aria-label',
      open ? 'Закрыть меню' : 'Открыть меню'
    );

    menuButton.textContent = open ? '−' : '+';
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      navigation.classList.contains('open') &&
      !navigation.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) {
      closeMenu();
    }
  });

  yearElement.textContent = String(new Date().getFullYear());
})();
