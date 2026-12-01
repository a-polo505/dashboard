/** @jest-environment jsdom */

import { WeeksWidgetRenderer } from "../src/components/widgets/weeksWidget/weeksWidgetRender.js";

jest.mock("../src/components/ui/tooltip/TooltipManager.js", () => ({
  TooltipManager: jest.fn().mockImplementation(() => ({
    handleInteraction: jest.fn(),
    clearInteractions: jest.fn(),
  })),
}));

describe("weeks widget calendar consistency", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = "";
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  function renderAt(date) {
    jest.setSystemTime(date);
    const renderer = new WeeksWidgetRenderer();
    document.body.replaceChildren(renderer.render());
    return renderer;
  }

  test.each([
    [new Date(2026, 0, 1, 12), 53, 1, 365, "Just over 52 weeks"],
    [new Date(2026, 0, 4, 12), 53, 1, 362, "Almost 52 weeks"],
    [new Date(2026, 0, 5), 53, 2, 361, "Almost 52 weeks"],
    [new Date(2026, 9, 10, 12), 53, 41, 83, "Almost 12 weeks"],
    [new Date(2026, 11, 1, 12), 53, 49, 31, "Just over 4 weeks"],
    [new Date(2026, 11, 21, 12), 53, 52, 11, "Almost 2 weeks"],
    [new Date(2026, 11, 31, 12), 53, 53, 1, "Less than a week"],
    [new Date(2024, 1, 28, 12), 53, 9, 308, "Exactly 44 weeks"],
    [new Date(2012, 11, 31, 12), 54, 54, 1, "Less than a week"],
    [new Date(2028, 0, 1, 12), 53, 1, 366, "Just over 52 weeks"],
    [new Date(2028, 11, 31, 12), 53, 53, 1, "Less than a week"],
  ])(
    "aligns grid, highlighted week, and countdown on %s",
    (date, totalWeeks, week, days, summary) => {
      const renderer = renderAt(date);
      const futureWeeks = totalWeeks - week;

      expect(document.querySelectorAll(".grid-item")).toHaveLength(totalWeeks);
      expect(document.querySelectorAll(".current-week")).toHaveLength(1);
      expect(document.querySelector(".current-week").dataset.week).toBe(
        String(week),
      );
      expect(document.querySelectorAll(".past-week")).toHaveLength(week - 1);
      expect(document.querySelectorAll(".future-week")).toHaveLength(
        futureWeeks,
      );
      expect(document.querySelectorAll(".days-left > p")).toHaveLength(2);
      expect(document.querySelector(".weeks-summary__weeks").textContent).toBe(
        summary,
      );
      expect(document.querySelector(".weeks-summary__days").textContent).toBe(
        `${days} day${days === 1 ? "" : "s"} until ${date.getFullYear() + 1}`,
      );
      expect(renderer.tooltipManager.handleInteraction).toHaveBeenCalledTimes(
        totalWeeks,
      );
    },
  );

  test("does not change the calendar countdown during a DST-affected day", () => {
    renderAt(new Date(2026, 9, 24, 0));
    const summary = () =>
      [...document.querySelectorAll(".days-left > p")].map(
        (p) => p.textContent,
      );
    const midnightText = summary();

    renderAt(new Date(2026, 9, 24, 12));

    expect(summary()).toEqual(midnightText);
    expect(midnightText).toEqual(["Almost 10 weeks", "69 days until 2027"]);
  });

  test("switches to the new year's first week after midnight on January 1", () => {
    renderAt(new Date(2026, 11, 31, 23, 59));
    expect(document.querySelector(".current-week").dataset.week).toBe("53");
    expect(document.querySelector(".weeks-summary__weeks").textContent).toBe(
      "Less than a week",
    );
    expect(document.querySelector(".weeks-summary__days").textContent).toBe(
      "1 day until 2027",
    );

    renderAt(new Date(2027, 0, 1, 0));

    expect(document.querySelector(".current-week").dataset.week).toBe("1");
    expect(document.querySelectorAll(".past-week")).toHaveLength(0);
    expect(document.querySelector(".weeks-summary__weeks").textContent).toBe(
      "Just over 52 weeks",
    );
    expect(document.querySelector(".weeks-summary__days").textContent).toBe(
      "365 days until 2028",
    );
  });
});
