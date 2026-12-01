const menuButton = document.querySelector('.header__menu-toggle');
const navigation = document.querySelector('.header__nav');
const searchButton = document.querySelector('.header__search-button');
const searchPanel = document.querySelector('.header__search');
const searchInput = document.querySelector('.header__search-input');


const closeSearch = () => {
  searchPanel.hidden = true;
  searchButton.setAttribute('aria-expanded', 'false');
  searchButton.setAttribute('aria-label', 'Open search');
};

const closeMenu = () => {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
};


searchButton.addEventListener('click', () => {
  const isOpen = searchPanel.hidden;

  searchPanel.hidden = !isOpen;
  searchButton.setAttribute('aria-expanded', String(isOpen));
  
  searchButton.setAttribute(
    'aria-label',
    isOpen ? 'Close search' : 'Open search'
  );
  
  if (isOpen) {
    closeMenu();
    searchInput.focus();
  }
});


searchPanel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSearch();
    searchButton.focus();
  }
});


document.addEventListener('click', (event) => {
  const clickedOutsideSearch =
    !searchPanel.contains(event.target) &&
    !searchButton.contains(event.target);

  if (clickedOutsideSearch && !searchPanel.hidden) {
    closeSearch();
  }
});


menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');

  menuButton.setAttribute('aria-expanded', String(isOpen));

  menuButton.setAttribute(
    'aria-label',
    isOpen ? 'Close menu' : 'Open menu'
  );

  if (isOpen) {
    closeSearch();
    navigation.querySelector('a').focus();
  }
});


document.addEventListener('click', (event) => {
  const clickedOutsideMenu =
    !navigation.contains(event.target) &&
    !menuButton.contains(event.target);

  if (clickedOutsideMenu && navigation.classList.contains('is-open')) {
    closeMenu();
  }
});


navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');

  if (link && navigation.classList.contains('is-open')) {
    closeMenu();
    menuButton.focus();
  }
});


document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuButton.focus();
  }
});


const desktopMediaQuery = window.matchMedia('(min-width: 1280px)');

desktopMediaQuery.addEventListener('change', (event) => {
  if (event.matches) {
    closeMenu();
  }
});
