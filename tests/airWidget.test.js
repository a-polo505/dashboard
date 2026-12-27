/** @jest-environment jsdom */

import { AirWidget } from "../src/components/widgets/airWidget/airWidget.js";
import { getLivingSky } from "../src/components/widgets/airWidget/livingSky.js";

const localTime = (hour, minute = 0, day = 1) =>
  new Date(2026, 2, day, hour, minute);

describe("Living Sky", () => {
  test.each([
    [5, "Good\nmorning."],
    [8, "Step\noutside."],
    [12, "Take\na break."],
    [16, "Golden\nhour."],
    [19, "Slow\ndown."],
    [22, "Sweet\ndreams."],
  ])(
    "switches at %i:00 and cycles through three daily notes",
    (hour, title) => {
      expect(getLivingSky(localTime(hour, -1)).title).not.toBe(title);
      expect(getLivingSky(localTime(hour)).title).toBe(title);
      const notes = [1, 2, 3, 4].map(
        (day) => getLivingSky(localTime(hour, 0, day)).note,
      );
      expect(new Set(notes).size).toBe(3);
      expect(notes[3]).toBe(notes[0]);
    },
  );

  test("keeps the same night message across midnight", () => {
    expect(getLivingSky(localTime(23, 59)).note).toBe(
      getLivingSky(localTime(0, 0, 2)).note,
    );
  });

  test("moves the sun and blends the palette between keyframes", () => {
    const start = getLivingSky(localTime(8));
    const middle = getLivingSky(localTime(9, 30));
    const end = getLivingSky(localTime(11));
    expect(middle.colors[0]).toBe("rgb(28, 56, 115)");
    expect(middle.y).toBeLessThan(start.y);
    expect(middle.y).toBeGreaterThan(end.y);
    expect(middle.colors).toHaveLength(6);
  });

  test("changes from moon to sun at 05:30 and back at 20:00", () => {
    expect(getLivingSky(localTime(5, 29)).moon).toBe(true);
    expect(getLivingSky(localTime(5, 30)).moon).toBe(false);
    expect(getLivingSky(localTime(19, 59)).moon).toBe(false);
    expect(getLivingSky(localTime(20)).moon).toBe(true);
  });
});

describe("AirWidget", () => {
  let widget;
  let hidden;
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 2, 1, 19, 59, 59, 500));
    hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(false);
    document.body.innerHTML = '<div class="widgets"></div>';
    widget = new AirWidget();
  });
  afterEach(() => {
    widget.destroy();
    hidden.mockRestore();
    jest.useRealTimers();
    document.body.replaceChildren();
  });

  test("reuses the same glow for sun and moon at the minute boundary", () => {
    const disc = document.querySelector(".air-sky__disc");
    const glow = disc.previousElementSibling;
    expect(Number(glow.getAttribute("opacity"))).toBe(0.21);
    expect(disc.getAttribute("mask")).toBe("none");
    jest.advanceTimersByTime(500);
    expect(document.querySelector(".air-sky__disc")).toBe(disc);
    expect(disc.getAttribute("mask")).toBe(
      `url(#${document.querySelector("mask").id})`,
    );
    expect(disc.previousElementSibling).toBe(glow);
  });

  test("pauses while hidden, resyncs on return and releases the timer and listener", () => {
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(jest.getTimerCount()).toBe(0);
    jest.setSystemTime(localTime(7, 12, 2));
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(document.querySelector(".air-sky__title").textContent).toBe(
      "Good\nmorning.",
    );
    expect(jest.getTimerCount()).toBe(1);
    widget.destroy();
    document.dispatchEvent(new Event("visibilitychange"));
    expect(jest.getTimerCount()).toBe(0);
  });
});
