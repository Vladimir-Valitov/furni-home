const searchButton = document.querySelector('.header__search-button');
const searchPanel = document.querySelector('.header__search');
const searchInput = document.querySelector('.header__search-input');

searchButton.addEventListener('click', () => {
  const isOpen = searchPanel.hidden;

  searchPanel.hidden = !isOpen;

  searchButton.setAttribute('aria-expanded', String(isOpen));

  if (isOpen) {
    searchInput.focus();
  }
});

searchPanel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    searchPanel.hidden = true;

    searchButton.setAttribute('aria-expanded', 'false');

    searchButton.focus();
  }
});
