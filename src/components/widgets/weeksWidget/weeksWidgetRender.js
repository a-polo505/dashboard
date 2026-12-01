import {
  getCurrentDate,
  getWeeksInYear,
  getWeekNumber,
  diffDays,
} from "../../../utils/dateUtils.js";
import { TooltipManager } from "../../ui/tooltip/TooltipManager.js";
import { formatWeeksRemaining } from "./formatWeeksRemaining.js";

class WeeksWidgetRenderer {
  constructor() {
    this.tooltipManager = new TooltipManager();
  }

  render() {
    this.tooltipManager.clearInteractions();
    const currentDate = getCurrentDate();
    const currentYear = currentDate.getFullYear();
    const weeksInYear = getWeeksInYear(currentYear);
    const currentWeek = getWeekNumber(currentDate);

    const weeksContentContainer = document.createElement("div");
    weeksContentContainer.classList.add(
      "flex",
      "flex-col",
      "justify-between",
      "h-100",
    );

    const gridContainer = this.renderGrid(weeksInYear, currentWeek);
    weeksContentContainer.appendChild(gridContainer);

    const nextYear = new Date(currentDate);
    nextYear.setFullYear(currentYear + 1, 0, 1);
    const daysLeft = diffDays(nextYear, currentDate);
    this.displayDaysLeft(weeksContentContainer, daysLeft, currentYear);

    return weeksContentContainer;
  }

  renderGrid(weeksInYear, currentWeek) {
    const gridContainer = document.createElement("div");
    gridContainer.classList.add("weeks-grid", "flex", "gap-5", "wrap");

    for (let week = 1; week <= weeksInYear; week++) {
      const gridItem = document.createElement("div");
      gridItem.classList.add("grid-item");
      gridItem.dataset.week = week;

      if (week < currentWeek) {
        gridItem.classList.add("past-week");
      } else if (week === currentWeek) {
        gridItem.classList.add("current-week");
      } else {
        gridItem.classList.add("future-week");
      }

      this.tooltipManager.handleInteraction(gridItem, `Week ${week}`);

      gridContainer.appendChild(gridItem);
    }

    return gridContainer;
  }

  displayDaysLeft(container, daysLeft, currentYear) {
    const daysLeftContainer = document.createElement("div");
    daysLeftContainer.classList.add("days-left");

    const dayPlural = daysLeft === 1 ? "" : "s";

    const weeksLeftText = document.createElement("p");
    weeksLeftText.classList.add("weeks-summary__weeks");
    weeksLeftText.textContent = formatWeeksRemaining(daysLeft);

    const daysLeftText = document.createElement("p");
    daysLeftText.classList.add("weeks-summary__days");
    daysLeftText.textContent = `${daysLeft} day${dayPlural} until ${currentYear + 1}`;

    daysLeftContainer.append(weeksLeftText, daysLeftText);
    container.appendChild(daysLeftContainer);
  }
}

export { WeeksWidgetRenderer };
