let contextMenuContainer;
let contextMenuOpen = false;
let searchInput;
let currencies;
let currencyList;
let menuTrigger;

const triggerCurrencyChangeEvent = (userCurrency) => {
  const currencyChangeEvent = new CustomEvent("currencyChange", {
    detail: {
      userCurrency,
    },
  });
  document.dispatchEvent(currencyChangeEvent);
};

const handleClickOutside = (e) => {
  if (
    contextMenuOpen &&
    !contextMenuContainer.contains(e.target) &&
    !menuTrigger.contains(e.target)
  ) {
    closeContextMenu();
  }
};

export const closeContextMenu = ({ animate = true } = {}) => {
  if (contextMenuOpen) {
    contextMenuOpen = false;
    const animationCircle = animate ? createAnimationCircle(menuTrigger) : null;
    menuTrigger.setAttribute("aria-expanded", "false");
    window.removeEventListener("resize", positionMenu);
    menuTrigger = undefined;

    contextMenuContainer.remove();
    document.removeEventListener("mousedown", handleClickOutside);
    document.removeEventListener("keydown", handleKeydown);

    if (animationCircle) animateAndRemoveCircle(animationCircle);
  }
};

const createAnimationCircle = (trigger) => {
  const animationCircle = document.createElement("div");
  animationCircle.classList.add("animation-circle");

  const buttonRect = trigger.getBoundingClientRect();
  const left = buttonRect.left + window.scrollX;
  const top = buttonRect.bottom + window.scrollY;

  animationCircle.style.left = `${left}px`;
  animationCircle.style.top = `${top}px`;

  document.body.appendChild(animationCircle);

  return animationCircle;
};

const animateAndRemoveCircle = (animationCircle) => {
  setTimeout(() => {
    animationCircle.style.transform = "scale(2)";
    animationCircle.style.opacity = "0";
  }, 0);

  setTimeout(() => {
    animationCircle.remove();
  }, 300);
};

function getCurrencies(codes, selected) {
  const names =
    typeof Intl.DisplayNames === "function"
      ? new Intl.DisplayNames("en", { type: "currency", fallback: "none" })
      : null;
  const ordered = codes.includes(selected)
    ? [selected, ...codes.filter((code) => code !== selected)]
    : codes;
  return ordered.map((code) => ({
    code,
    name: /^[A-Z]{3}$/.test(code) ? names?.of(code) : undefined,
    selected: code === selected,
  }));
}

function renderCurrencyList() {
  const query = searchInput.value.trim().toLowerCase();
  const matches = currencies.filter(
    ({ code, name }) =>
      code.toLowerCase().startsWith(query) ||
      name?.toLowerCase().includes(query),
  );
  currencyList.replaceChildren(...matches.map(createCurrencyItem));
  if (!matches.length) {
    const empty = document.createElement("li");
    empty.className = "context-menu-empty";
    empty.textContent = "No currencies found";
    currencyList.appendChild(empty);
  }
  currencyList.parentElement.scrollTop = 0;
}

function createCurrencyItem({ code, name, selected }) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.value = code;
  button.setAttribute("aria-pressed", String(selected));
  button.textContent = code;
  if (name && name !== code) {
    const label = document.createElement("small");
    label.textContent = name;
    button.appendChild(label);
  }
  button.addEventListener("click", () => {
    triggerCurrencyChangeEvent(code);
    closeContextMenu();
  });
  item.appendChild(button);
  return item;
}

function positionMenu() {
  const rect = menuTrigger.getBoundingClientRect();
  const menu = contextMenuContainer;
  const margin = 8;
  const left = Math.max(
    margin,
    Math.min(rect.left, window.innerWidth - menu.offsetWidth - margin),
  );
  const below = window.innerHeight - rect.bottom;
  const above = rect.top;
  const flip = below < 300 && above > below;
  menu.style.maxHeight =
    Math.max(110, (flip ? above : below) - margin * 2) + "px";
  menu.style.left = window.scrollX + left + "px";
  menu.style.top = window.scrollY + (flip ? above : rect.bottom) + "px";
  menu.classList.toggle("opens-above", flip);
}

export const showContextMenu = (codes, trigger) => {
  if (!Array.isArray(codes) || codes.length === 0) return;
  if (!trigger || typeof trigger.getBoundingClientRect !== "function") {
    throw new Error("Currency context menu trigger not found");
  }
  if (!contextMenuContainer) {
    contextMenuContainer = document.getElementById("contextMenuContainer");
    if (!contextMenuContainer) {
      throw new Error("Currency context menu container not found");
    }
  }
  menuTrigger?.setAttribute("aria-expanded", "false");
  menuTrigger = trigger;
  menuTrigger.setAttribute("aria-expanded", "true");
  currencies = getCurrencies(codes, trigger.dataset.currency);
  contextMenuContainer.innerHTML = "";
  contextMenuContainer.classList.add("context-menu-container");

  searchInput = createSearchInput();
  const search = document.createElement("label");
  search.className = "context-menu-field";
  search.appendChild(searchInput);
  currencyList = document.createElement("ul");
  currencyList.tabIndex = 0;
  const contextMenu = document.createElement("div");
  contextMenu.id = "contextMenu";
  contextMenu.className = "context-menu";
  contextMenu.appendChild(currencyList);
  contextMenuContainer.append(search, contextMenu);
  contextMenuContainer.classList.add("open");
  renderCurrencyList();

  if (!contextMenuOpen) {
    window.addEventListener("resize", positionMenu);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeydown);
  }

  document.body.appendChild(contextMenuContainer);
  contextMenuOpen = true;

  positionMenu();
  currencyList.focus({ preventScroll: true });
};

function createSearchInput() {
  const input = document.createElement("input");
  input.type = "search";
  input.className = "context-menu-search";
  input.placeholder = "Search currency";
  input.setAttribute("aria-label", "Search currencies");
  input.addEventListener("input", renderCurrencyList);
  return input;
}

const handleKeydown = (event) => {
  if (event.key === "Enter" && document.activeElement === searchInput) {
    currencyList.querySelector("button")?.click();
  }
  if (event.key === "Escape") {
    event.preventDefault();
    if (document.activeElement === searchInput) {
      searchInput.blur();
      currencyList.focus();
    } else if (contextMenuOpen) {
      menuTrigger.focus({ preventScroll: true });
      closeContextMenu();
    }
  }
};
