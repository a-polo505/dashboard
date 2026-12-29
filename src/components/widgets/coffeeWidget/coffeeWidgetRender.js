import { getCurrentDate } from "../../../utils/dateUtils.js";
import {
  readCoffeeProgress,
  saveCoffeeProgress,
} from "../../../utils/coffeeProgressStorage.js";
import { FILLED_COFFEE_ICON, EMPTY_COFFEE_ICON } from "./coffeeIcons.js";

class CoffeeWidgetRenderer {
  constructor() {
    this.maxCups = 6;
    this.cups = [];
    this.progressDate = null;
    this.container = null;
  }

  render() {
    this.container = document.createElement("div");
    this.container.classList.add(
      "flex",
      "flex-col",
      "justify-between",
      "h-100",
      "wrapper",
    );
    this.container.innerHTML = `
      <p class="widget-title">Coffee today</p>
      <div class="coffee-cups-container"></div>
      <div class="flex align-center justify-center max-cups-text-container">
        <p class="max-cups-text" aria-hidden="true">${this.getMaxCupsText()}</p>
      </div>
    `;

    this.loadProgress();
    this.renderCups();
    this.updateMaxCupsText();

    return this.container;
  }

  renderCups(pressedIndex) {
    const cupsContainer = this.container.querySelector(
      ".coffee-cups-container",
    );
    for (let i = 0; i < this.maxCups; i++) {
      let cupIcon = cupsContainer.children[i];
      if (!cupIcon) {
        cupIcon = document.createElement("button");
        cupIcon.type = "button";
        cupIcon.classList.add("coffee-cup");
        cupIcon.setAttribute("aria-label", `Coffee cup ${i + 1}`);
        cupIcon.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "mouse") return;
          const icon = cupIcon.firstElementChild;
          icon.classList.remove("coffee-icon--press");
          icon.classList.add("coffee-icon--hover");
        });
        cupIcon.addEventListener("pointerleave", () => {
          cupIcon.firstElementChild.classList.remove("coffee-icon--hover");
        });
        cupIcon.addEventListener("click", () => this.toggleCup(i));
        cupsContainer.appendChild(cupIcon);
      }

      const pressed = String(this.cups[i]);
      if (
        i !== pressedIndex &&
        cupIcon.getAttribute("aria-pressed") === pressed
      )
        continue;
      cupIcon.setAttribute("aria-pressed", pressed);
      cupIcon.innerHTML = this.cups[i] ? FILLED_COFFEE_ICON : EMPTY_COFFEE_ICON;
      if (i === pressedIndex)
        cupIcon.firstElementChild.classList.add("coffee-icon--press");
    }
  }

  toggleCup(index) {
    if (this.progressDate !== getCurrentDate().toDateString()) {
      this.loadProgress();
    }

    if (this.cups[index]) {
      for (let i = index; i < this.maxCups; i++) {
        this.cups[i] = false;
      }
    } else {
      for (let i = 0; i <= index; i++) {
        this.cups[i] = true;
      }
    }

    this.saveProgress();
    this.renderCups(index);
    this.updateMaxCupsText();
  }

  updateMaxCupsText() {
    const textElement = this.container.querySelector(".max-cups-text");
    const isVisible = this.isMaxCupsReached();
    textElement.classList.toggle("visible", isVisible);
    textElement.setAttribute("aria-hidden", String(!isVisible));
  }

  isMaxCupsReached() {
    return this.cups.every((cup) => cup);
  }

  getMaxCupsText() {
    return "Take it easy, coffee lover!";
  }

  loadProgress() {
    const currentDate = getCurrentDate().toDateString();
    this.progressDate = currentDate;
    const progress = readCoffeeProgress(currentDate, this.maxCups);
    this.cups = progress ?? Array(this.maxCups).fill(false);
    if (progress === null) {
      this.saveProgress();
    }
  }

  saveProgress() {
    saveCoffeeProgress(this.cups, this.progressDate);
  }
}

export { CoffeeWidgetRenderer };
