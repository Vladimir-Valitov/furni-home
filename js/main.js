
"use strict";

// ========================================
// HEADER — MENU AND SEARCH
// ========================================

const menuButton = document.querySelector(".header__menu-toggle");
const navigation = document.querySelector(".header__nav");

const searchButton = document.querySelector(".header__search-button");
const searchPanel = document.querySelector(".header__search");
const searchInput = document.querySelector(".header__search-input");

const closeSearch = () => {
  hideHeaderSearchHistory();
  searchPanel.hidden = true;
  searchButton.setAttribute("aria-expanded", "false");
  searchButton.setAttribute("aria-label", "Open search");
};

const closeMenu = () => {
  navigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
};

// Открытие и закрытие поиска в шапке
searchButton.addEventListener("click", () => {
  const isOpen = searchPanel.hidden;

  searchPanel.hidden = !isOpen;
  searchButton.setAttribute("aria-expanded", String(isOpen));
  searchButton.setAttribute(
    "aria-label",
    isOpen ? "Close search" : "Open search"
  );

  if (isOpen) {
    closeMenu();
    searchInput.focus();
  }
});

// Escape закрывает поиск
searchPanel.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!headerSearchHistory.hidden) {
      hideHeaderSearchHistory();
      return;
    }
    closeSearch();
    searchButton.focus();
  }
});

// Закрытие поиска при клике вне панели
document.addEventListener("click", (event) => {
  const clickedOutsideSearch =
    !searchPanel.contains(event.target) &&
    !searchButton.contains(event.target);

  if (clickedOutsideSearch && !searchPanel.hidden) {
    closeSearch();
  }
});

// Открытие и закрытие меню шапки
menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("is-open");

  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute(
    "aria-label",
    isOpen ? "Close menu" : "Open menu"
  );

  if (isOpen) {
    closeSearch();
    navigation.querySelector("a")?.focus();
  }
});

// Закрытие меню при клике вне его
document.addEventListener("click", (event) => {
  const clickedOutsideMenu =
    !navigation.contains(event.target) &&
    !menuButton.contains(event.target);

  if (clickedOutsideMenu && navigation.classList.contains("is-open")) {
    closeMenu();
  }
});

// Закрытие меню после выбора ссылки
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (link && navigation.classList.contains("is-open")) {
    closeMenu();
    menuButton.focus();
  }
});

// Escape закрывает меню
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    navigation.classList.contains("is-open")
  ) {
    closeMenu();
    menuButton.focus();
  }
});

// Закрытие меню при переходе на Desktop
const desktopMediaQuery = window.matchMedia("(min-width: 1280px)");

desktopMediaQuery.addEventListener("change", (event) => {
  if (event.matches) {
    closeMenu();
  }
});



// ========================================
// HEADER — SEARCH HISTORY
// ========================================

const headerSearchHistory = document.querySelector(".header__search-history");
const HEADER_HISTORY_KEY = "velora-header-search-history";
const HEADER_HISTORY_LIMIT = 5;

function getHeaderSearchHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(HEADER_HISTORY_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((query) => typeof query === "string" && query.trim())
      : [];
  } catch {
    return [];
  }
}

function saveHeaderSearchHistory(history) {
  try {
    localStorage.setItem(HEADER_HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Search continues to work if storage is unavailable.
  }
}

function hideHeaderSearchHistory() {
  headerSearchHistory.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
}

function headerHistoryButtons() {
  return [...headerSearchHistory.querySelectorAll(".header__search-history-select")];
}

function renderHeaderSearchHistory() {
  if (searchPanel.hidden) {
    hideHeaderSearchHistory();
    return;
  }

  const searchValue = searchInput.value.trim().toLowerCase();
  const history = getHeaderSearchHistory().filter((query) =>
    query.toLowerCase().includes(searchValue)
  );

  headerSearchHistory.replaceChildren();

  if (!history.length) {
    hideHeaderSearchHistory();
    return;
  }

  history.forEach((query) => {
    const item = document.createElement("li");
    item.className = "header__search-history-item";

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "header__search-history-select";
    selectButton.textContent = query;
    selectButton.addEventListener("click", () => {
      searchInput.value = query;
      searchInput.focus();
      searchPanel.requestSubmit();
      hideHeaderSearchHistory();
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "header__search-history-remove";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Remove ${query} from search history`);
    removeButton.addEventListener("click", () => {
      const remaining = getHeaderSearchHistory().filter(
        (item) => item.toLowerCase() !== query.toLowerCase()
      );
      saveHeaderSearchHistory(remaining);
      searchInput.focus();
      renderHeaderSearchHistory();
    });

    // Keep input focus during mouse/touch interaction so focusout
    // cannot remove the history buttons before their click handlers run.
    for (const button of [selectButton, removeButton]) {
      button.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse") event.preventDefault();
      });
    }

    item.append(selectButton, removeButton);
    headerSearchHistory.append(item);
  });

  headerSearchHistory.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
}

searchInput.addEventListener("focus", renderHeaderSearchHistory);
searchInput.addEventListener("input", renderHeaderSearchHistory);

// The current demo has no product search results page. Save the query without navigation.
searchPanel.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    hideHeaderSearchHistory();
    return;
  }

  const history = getHeaderSearchHistory().filter(
    (item) => item.toLowerCase() !== query.toLowerCase()
  );
  history.unshift(query);
  saveHeaderSearchHistory(history.slice(0, HEADER_HISTORY_LIMIT));
  hideHeaderSearchHistory();
});

// Arrow keys move between saved searches; Enter selects the focused button.
searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const buttons = headerHistoryButtons();
  if (headerSearchHistory.hidden || !buttons.length) return;
  event.preventDefault();
  (event.key === "ArrowDown" ? buttons[0] : buttons.at(-1)).focus();
});

headerSearchHistory.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    hideHeaderSearchHistory();
    searchInput.focus();
    return;
  }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const current = event.target.closest(".header__search-history-select");
  if (!current) return;
  const buttons = headerHistoryButtons();
  const index = buttons.indexOf(current);
  if (index < 0) return;
  event.preventDefault();
  const next = index + (event.key === "ArrowDown" ? 1 : -1);
  if (next < 0) searchInput.focus();
  else buttons[next]?.focus();
});

// Close suggestions on Tab leaving the search panel.
searchPanel.addEventListener("focusout", () => {
  queueMicrotask(() => {
    if (!searchPanel.contains(document.activeElement)) hideHeaderSearchHistory();
  });
});

// ========================================
// EXPLORE BY CATEGORY — SCROLL CONTROLS
// ========================================

const categoriesMenu = document.querySelector(".categories__menu");

const categoriesScrollButtons = document.querySelectorAll(
  ".categories__nav-button[data-scroll-direction]"
);

const scrollbarTrack = document.querySelector(
  ".categories__scrollbar"
);

const scrollbarThumb = document.querySelector(
  ".categories__scrollbar-thumb"
);

const SCROLL_STEP = 100;

if (categoriesMenu) {
  const updateScrollControls = () => {
    const scrollTop = categoriesMenu.scrollTop;
    const visibleHeight = categoriesMenu.clientHeight;
    const contentHeight = categoriesMenu.scrollHeight;

    const maxScrollTop = Math.max(
      0,
      contentHeight - visibleHeight
    );

    // Обновление состояния стрелок
    categoriesScrollButtons.forEach((button) => {
      const direction = button.dataset.scrollDirection;

      if (direction === "up") {
        button.disabled = scrollTop <= 1;
      }

      if (direction === "down") {
        button.disabled = scrollTop >= maxScrollTop - 1;
      }
    });

    // Обновление положения ползунка
    if (scrollbarTrack && scrollbarThumb) {
      const trackHeight = scrollbarTrack.clientHeight;

      if (trackHeight === 0 || contentHeight === 0) {
        return;
      }

      const thumbHeight = Math.min(
        trackHeight,
        Math.max(
          20,
          trackHeight * (visibleHeight / contentHeight)
        )
      );

      const maxThumbTop = trackHeight - thumbHeight;

      const progress =
        maxScrollTop > 0 ? scrollTop / maxScrollTop : 0;

      scrollbarThumb.style.height = `${thumbHeight}px`;
      scrollbarThumb.style.top = `${
        progress * maxThumbTop
      }px`;
    }
  };

  // Прокрутка стрелками
  categoriesScrollButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.scrollDirection;

      const scrollAmount =
        direction === "up" ? -SCROLL_STEP : SCROLL_STEP;

      categoriesMenu.scrollBy({
        top: scrollAmount,
        behavior: "smooth",
      });
    });
  });

  categoriesMenu.addEventListener(
    "scroll",
    updateScrollControls
  );

  window.addEventListener(
    "resize",
    updateScrollControls
  );

  updateScrollControls();
}


// ========================================
// EXPLORE BY CATEGORY — MOBILE MENU
// ========================================

const categoriesMenuToggle = document.querySelector(
  ".categories__menu-toggle"
);

const categoriesNavigation = document.querySelector(
  "#categories-navigation"
);

if (categoriesMenuToggle && categoriesNavigation) {
  const closeCategoriesMenu = () => {
    categoriesNavigation.classList.remove("is-open");

    categoriesMenuToggle.setAttribute(
      "aria-expanded",
      "false"
    );

    categoriesMenuToggle.setAttribute(
      "aria-label",
      "Open menu"
    );
  };

  categoriesMenuToggle.addEventListener("click", () => {
    const isOpen =
      categoriesNavigation.classList.toggle("is-open");

    categoriesMenuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    categoriesMenuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close menu" : "Open menu"
    );
  });

  // Закрытие после выбора категории
  categoriesNavigation.addEventListener("click", (event) => {
    if (event.target.closest(".categories__link")) {
      closeCategoriesMenu();
    }
  });

  // Escape закрывает мобильное меню
  document.addEventListener("keydown", (event) => {
    const isOpen =
      categoriesNavigation.classList.contains("is-open");

    if (event.key !== "Escape" || !isOpen) {
      return;
    }

    const focusIsInsideMenu = categoriesNavigation.contains(
      document.activeElement
    );

    closeCategoriesMenu();

    if (focusIsInsideMenu) {
      categoriesMenuToggle.focus();
    }
  });

  // Закрытие при клике вне меню
  document.addEventListener("click", (event) => {
    const isOpen =
      categoriesNavigation.classList.contains("is-open");

    if (!isOpen) {
      return;
    }

    const clickedInsideMenu =
      categoriesNavigation.contains(event.target);

    const clickedToggle =
      categoriesMenuToggle.contains(event.target);

    if (!clickedInsideMenu && !clickedToggle) {
      closeCategoriesMenu();
    }
  });

  // Сброс меню на Tablet/Desktop
  const tabletBreakpoint = window.matchMedia(
    "(min-width: 768px)"
  );

  tabletBreakpoint.addEventListener("change", (event) => {
    if (event.matches) {
      closeCategoriesMenu();
    }
  });
}


// ========================================
// EXPLORE BY CATEGORY — SEARCH
// ========================================

const categoriesSearchInput = document.querySelector(
  ".categories__search-input"
);

const categoriesSearchForm = document.querySelector(
  ".categories__search"
);

const categoryCards = document.querySelectorAll(
  ".categories__card"
);

const categoriesEmpty = document.querySelector(
  ".categories__empty"
);

const categoriesSearchHistory = document.querySelector(
  ".categories__search-history"
);

// Фильтрация карточек
function filterCategoryCards() {
  const searchValue = categoriesSearchInput.value
    .trim()
    .toLowerCase();

  let visibleCardsCount = 0;

  categoryCards.forEach((card) => {
    const categoryName = card
      .querySelector(".categories__card-title")
      .textContent.toLowerCase();

    const isMatch = categoryName.includes(searchValue);

    card.hidden = !isMatch;

    if (isMatch) {
      visibleCardsCount++;
    }
  });

  categoriesEmpty.hidden = visibleCardsCount > 0;
}


// ========================================
// EXPLORE BY CATEGORY — SEARCH HISTORY
// ========================================

const SEARCH_HISTORY_KEY = "velora-categories-search-history";
const SEARCH_HISTORY_LIMIT = 5;

// Получение истории из localStorage
function getSearchHistory() {
  try {
    const savedHistory = JSON.parse(
      localStorage.getItem(SEARCH_HISTORY_KEY) || "[]"
    );

    return Array.isArray(savedHistory)
      ? savedHistory.filter(
          (item) => typeof item === "string"
        )
      : [];
  } catch {
    return [];
  }
}

// Сохранение истории
function saveSearchHistory(history) {
  try {
    localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(history)
    );
  } catch {
    // Поиск работает даже без localStorage.
  }
}

// Закрытие истории
function closeSearchHistory() {
  categoriesSearchHistory.hidden = true;

  categoriesSearchInput.setAttribute(
    "aria-expanded",
    "false"
  );
}

// Получение кнопок выбора запросов
function getHistorySelectButtons() {
  return Array.from(
    categoriesSearchHistory.querySelectorAll(
      ".categories__search-history-select"
    )
  );
}

// Отображение истории поиска
function renderSearchHistory() {
  const searchValue = categoriesSearchInput.value
    .trim()
    .toLowerCase();

  const history = getSearchHistory().filter((query) =>
    query.toLowerCase().includes(searchValue)
  );

  categoriesSearchHistory.replaceChildren();

  if (history.length === 0) {
    closeSearchHistory();
    return;
  }

  history.forEach((query) => {
    const item = document.createElement("li");

    item.classList.add(
      "categories__search-history-item"
    );

    // Кнопка выбора запроса
    const selectButton = document.createElement("button");

    selectButton.type = "button";
    selectButton.classList.add(
      "categories__search-history-select"
    );

    selectButton.textContent = query;

    selectButton.addEventListener("click", () => {
      categoriesSearchInput.value = query;

      categoriesSearchInput.dispatchEvent(
        new Event("input", { bubbles: true })
      );

      categoriesSearchForm.requestSubmit();

      closeSearchHistory();
      categoriesSearchInput.focus();
    });

    // Кнопка удаления запроса
    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.classList.add(
      "categories__search-history-remove"
    );

    removeButton.textContent = "×";

    removeButton.setAttribute(
      "aria-label",
      `Remove ${query} from search history`
    );

    removeButton.addEventListener("click", () => {
      const updatedHistory = getSearchHistory().filter(
        (item) => item !== query
      );

      saveSearchHistory(updatedHistory);
      renderSearchHistory();

      // После удаления возвращаем фокус в поиск
      categoriesSearchInput.focus();
    });

    item.append(selectButton, removeButton);
    categoriesSearchHistory.append(item);
  });

  categoriesSearchHistory.hidden = false;

  categoriesSearchInput.setAttribute(
    "aria-expanded",
    "true"
  );
}


// ========================================
// SEARCH — EVENTS
// ========================================

// При вводе обновляем карточки и историю
categoriesSearchInput.addEventListener("input", () => {
  filterCategoryCards();
  renderSearchHistory();
});

// Отправка поискового запроса
categoriesSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const query = categoriesSearchInput.value.trim();

  if (!query) {
    closeSearchHistory();
    return;
  }

  const history = getSearchHistory().filter(
    (item) => item.toLowerCase() !== query.toLowerCase()
  );

  history.unshift(query);

  saveSearchHistory(
    history.slice(0, SEARCH_HISTORY_LIMIT)
  );

  closeSearchHistory();
});

// Отображение истории при фокусе
categoriesSearchInput.addEventListener("focus", () => {
  renderSearchHistory();
});

// Закрытие при клике вне поиска и истории
document.addEventListener("pointerdown", (event) => {
  const clickedInsideSearch =
    categoriesSearchForm.contains(event.target);

  const clickedInsideHistory =
    categoriesSearchHistory.contains(event.target);

  if (!clickedInsideSearch && !clickedInsideHistory) {
    closeSearchHistory();
  }
});


// ========================================
// SEARCH HISTORY — KEYBOARD NAVIGATION
// ========================================

// Управление из поля поиска
categoriesSearchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeSearchHistory();
    categoriesSearchInput.focus();
    return;
  }

  if (
    event.key !== "ArrowDown" &&
    event.key !== "ArrowUp"
  ) {
    return;
  }

  const buttons = getHistorySelectButtons();

  if (
    categoriesSearchHistory.hidden ||
    buttons.length === 0
  ) {
    return;
  }

  event.preventDefault();

  if (event.key === "ArrowDown") {
    buttons[0].focus();
  } else {
    buttons[buttons.length - 1].focus();
  }
});

// Управление внутри истории
categoriesSearchHistory.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeSearchHistory();
    categoriesSearchInput.focus();
    return;
  }

  if (
    event.key !== "ArrowDown" &&
    event.key !== "ArrowUp"
  ) {
    return;
  }

  const currentButton = event.target.closest(
    ".categories__search-history-select"
  );

  // Не перехватываем стрелки на кнопках удаления
  if (!currentButton) {
    return;
  }

  const buttons = getHistorySelectButtons();

  const currentIndex = buttons.indexOf(currentButton);

  if (currentIndex === -1) {
    return;
  }

  event.preventDefault();

  if (event.key === "ArrowDown") {
    const nextButton = buttons[currentIndex + 1];

    if (nextButton) {
      nextButton.focus();
    }
  }

  if (event.key === "ArrowUp") {
    const previousButton = buttons[currentIndex - 1];

    if (previousButton) {
      previousButton.focus();
    } else {
      categoriesSearchInput.focus();
    }
  }
});

// Первоначальная фильтрация
filterCategoryCards();



 // ========================================
 // POPULAR PRODUCTS — HORIZONTAL SCROLL
 // ========================================

 const productsList = document.querySelector(".popular-products__list");
 const productsScrollbar = document.querySelector(".popular-products__scrollbar");
 const productsScrollbarThumb = document.querySelector(".popular-products__scrollbar-thumb");

 const productsScrollButtons = document.querySelectorAll(
   ".popular-products__nav-button[data-scroll-direction]"
 );

 if (productsList && productsScrollbar && productsScrollbarThumb) {
   const updateProductsScroll = () => {
     const visibleWidth = productsList.clientWidth;
     const contentWidth = productsList.scrollWidth;
     const scrollLeft = productsList.scrollLeft;

     const maxScrollLeft = Math.max(0, contentWidth - visibleWidth);

     // Обновляем состояние стрелок
     productsScrollButtons.forEach((button) => {
       const direction = button.dataset.scrollDirection;

       if (direction === "left") {
         button.disabled = scrollLeft <= 1;
       }

       if (direction === "right") {
         button.disabled = scrollLeft >= maxScrollLeft - 1;
       }
     });

     // Рассчитываем ширину ползунка
     const trackWidth = productsScrollbar.clientWidth;

     if (trackWidth === 0 || contentWidth === 0) {
       return;
     }

     const thumbWidth = Math.min(
       trackWidth,
       Math.max(20, trackWidth * (visibleWidth / contentWidth))
     );

     const maxThumbLeft = trackWidth - thumbWidth;

     // Рассчитываем положение ползунка
     const progress = maxScrollLeft > 0
       ? Math.min(1, Math.max(0, scrollLeft / maxScrollLeft))
       : 0;

     productsScrollbarThumb.style.width = `${thumbWidth}px`;
     productsScrollbarThumb.style.left = `${progress * maxThumbLeft}px`;
   };

   // Прокрутка на одну карточку
   productsScrollButtons.forEach((button) => {
     button.addEventListener("click", () => {
       const card = productsList.querySelector(".popular-products__list-item");

       if (!card) {
         return;
       }

       const styles = getComputedStyle(productsList);
       const gap = parseFloat(styles.columnGap) || 0;
       const scrollStep = card.getBoundingClientRect().width + gap;

       const direction = button.dataset.scrollDirection;
       const scrollAmount = direction === "left" ? -scrollStep : scrollStep;

       productsList.scrollBy({
         left: scrollAmount,
         behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
           ? "auto"
           : "smooth",
       });
     });
   });

   // Синхронизация ползунка с прокруткой
   productsList.addEventListener("scroll", updateProductsScroll);

   // Пересчёт при изменении размеров окна
   window.addEventListener("resize", updateProductsScroll);

   // Первоначальное состояние
   updateProductsScroll();
 }


 // ========================================
// POPULAR PRODUCTS — CARD ACTIONS
// ========================================

const productCards = document.querySelectorAll(
  ".popular-products__card"
);

function closeProductActions(card) {
  const button = card.querySelector(
    ".popular-products__card-menu-toggle"
  );

  const overlay = card.querySelector(
    ".popular-products__card-overlay"
  );

  if (!button || !overlay) {
    return;
  }

  overlay.classList.remove("is-open");

  button.setAttribute("aria-expanded", "false");
}



// Сброс открытых оверлеев при переходе на Desktop
const desktopProductActionsQuery = window.matchMedia(
  "(min-width: 1280px)"
);

desktopProductActionsQuery.addEventListener("change", (event) => {
  if (!event.matches) {
    return;
  }

  productCards.forEach((card) => {
    closeProductActions(card);
  });
});



productCards.forEach((card) => {
  const button = card.querySelector(
    ".popular-products__card-menu-toggle"
  );

  const overlay = card.querySelector(
    ".popular-products__card-overlay"
  );

  if (!button || !overlay) {
    return;
  }

  button.addEventListener("click", () => {
  const shouldOpen = !overlay.classList.contains("is-open");

  productCards.forEach((productCard) => {
    closeProductActions(productCard);
  });

  if (shouldOpen) {
    overlay.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
  }
  });
});


document.addEventListener("click", (event) => {
  const clickedInsideCard = event.target.closest(
    ".popular-products__card"
  );

  if (clickedInsideCard) {
    return;
  }

  productCards.forEach((card) => {
    closeProductActions(card);
  });
});


document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  productCards.forEach((card) => {
    const overlay = card.querySelector(
      ".popular-products__card-overlay"
    );

    if (!overlay?.classList.contains("is-open")) {
      return;
    }

    const button = card.querySelector(
      ".popular-products__card-menu-toggle"
    );

    closeProductActions(card);

    button?.focus();
  });
});