const searchButton = document.querySelector('.header__search-button');
const searchPanel = document.querySelector('.header__search');
const searchInput = document.querySelector('.header__search-input');

searchButton.addEventListener('click', () => {
  const isOpen = searchPanel.hidden;

  searchPanel.hidden = !isOpen;
  searchButton.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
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


document.addEventListener('click', (event) => {
  const clickedOutsideSearch =
    !searchPanel.contains(event.target) &&
    !searchButton.contains(event.target);

  if (clickedOutsideSearch && !searchPanel.hidden) {
    searchPanel.hidden = true;
    searchButton.setAttribute('aria-expanded', 'false');
  }
});


const menuButton = document.querySelector('.header__menu-toggle');
const navigation = document.querySelector('.header__nav');

menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');

  menuButton.setAttribute('aria-expanded', String(isOpen));

  if (isOpen) {
    searchPanel.hidden = true;
    searchButton.setAttribute('aria-expanded', 'false');
    navigation.querySelector('a').focus();
  }
});


document.addEventListener('click', (event) => {
  const clickedOutsideMenu =
    !navigation.contains(event.target) &&
    !menuButton.contains(event.target);

  if (clickedOutsideMenu && navigation.classList.contains('is-open')) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});


navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');

  if (link) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});


document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
  }
});


const desktopMediaQuery = window.matchMedia('(min-width: 1280px)');

desktopMediaQuery.addEventListener('change', (event) => {
  if (event.matches) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});
