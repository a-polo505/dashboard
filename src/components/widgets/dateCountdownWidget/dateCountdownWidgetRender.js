import flatpickr from "flatpickr";
import { BaseButton } from "../../ui/button/BaseButton.js";
import { diffDays, parseSelectedDate } from "../../../utils/dateUtils.js";
import {
  readCountdownDate,
  saveCountdownDate,
  removeCountdownDate,
} from "../../../utils/countdownDateStorage.js";

class DateCountdownRenderer {
  constructor() {
    this.selectedDate = null;
    this.selectedDateElement = null;
    this.selectedTextElement = null;
    this.buttonElement = null;
    this.button = new BaseButton("Choose Date", () => this.showDatePicker());
  }

  render() {
    const container = document.createElement("div");
    container.className = "countdown";
    container.innerHTML = `
    <svg aria-hidden="true" fill="currentColor" class="countdown__calendar" viewBox="0 0 16 16">
    <path d="M4 .5a.5.5 0 0 0-1 0V1H2a2 2 0 0 0-2 2v1h16V3a2 2 0 0 0-2-2h-1V.5a.5.5 0 0 0-1 0V1H4zM16 14V5H0v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M8 7.993c1.664-1.711 5.825 1.283 0 5.132-5.825-3.85-1.664-6.843 0-5.132"/>
    </svg>
    <div id="selected-date" class="countdown__value"></div>
    <p id="selected-text" class="days-label"></p>
    `;
    this.selectedDateElement = container.querySelector("#selected-date");
    this.selectedTextElement = container.querySelector("#selected-text");
    this.buttonElement = this.button.render();
    this.buttonElement.type = "button";
    this.buttonElement.classList.add("button-select-day");
    this.buttonElement.innerHTML = `<span></span>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
        <path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/>
      </svg>`;
    this.buttonLabel = this.buttonElement.querySelector("span");
    container.appendChild(this.buttonElement);
    this.checkStoredDate();
    return container;
  }

  showDatePicker() {
    const selectedDate = this.refreshSelectedDate();
    flatpickr(this.buttonElement, {
      clickOpens: true,
      dateFormat: "Y-m-d",
      minDate: "today",
      disableMobile: true,
      firstDayOfWeek: 1,
      defaultDate: selectedDate,
      onChange: (selectedDates, dateStr, instance) => {
        this.selectedDate = dateStr;
        if (this.refreshSelectedDate()) {
          saveCountdownDate(dateStr);
        }

        instance.close();
      },
      onReady: (selectedDates, dateStr, instance) => {
        instance.open();
      },
    });
  }

  checkStoredDate() {
    this.selectedDate = readCountdownDate(this.selectedDate);
    this.refreshSelectedDate();
  }

  refreshSelectedDate() {
    const selectedDate = parseSelectedDate(this.selectedDate);
    const diff = selectedDate ? diffDays(selectedDate) : 0;
    if (Number.isFinite(diff) && diff > 0) {
      this.updateDisplay(diff, selectedDate);
      return selectedDate;
    }

    if (this.selectedDate !== null) {
      removeCountdownDate();
    }
    this.selectedDate = null;
    this.resetDisplay();
    return null;
  }

  updateDisplay(days, date) {
    const formattedDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    this.selectedDateElement.classList.add("countdown__number");
    this.selectedDateElement.textContent = days;
    this.selectedDateElement.style.setProperty(
      "--countdown-digits",
      String(days).length,
    );
    this.selectedTextElement.textContent =
      days === 1 ? "Day Left" : "Days Left";
    this.buttonLabel.textContent = formattedDate;
    this.buttonElement.setAttribute(
      "aria-label",
      `Change Date, ${formattedDate}`,
    );
    this.buttonElement.classList.add("countdown__edit");
  }

  resetDisplay() {
    this.selectedDateElement.classList.remove("countdown__number");
    this.selectedDateElement.textContent = "What’s your special day?";
    this.selectedDateElement.style.removeProperty("--countdown-digits");
    this.selectedTextElement.textContent = "";
    this.buttonLabel.textContent = "Choose Date";
    this.buttonElement.removeAttribute("aria-label");
    this.buttonElement.classList.remove("countdown__edit");
  }
}

export { DateCountdownRenderer };
