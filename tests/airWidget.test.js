/** @jest-environment jsdom */

import { AirWidget } from "../src/components/widgets/airWidget/airWidget.js";
import {
  getLivingSky,
  getSkyAtHour,
} from "../src/components/widgets/airWidget/livingSky.js";

const localTime = (hour, minute = 0, day = 1) =>
  new Date(2026, 2, day, hour, minute);

describe("Natural Light", () => {
  test("blends the palette through sunset independently of the message", () => {
    const before = getLivingSky(localTime(18, 59));
    const sunset = getLivingSky(localTime(19));
    expect(before.period).toBe("afternoon");
    expect(sunset.period).toBe("evening");
    expect(sunset.palette.surface).toBe("rgb(128, 109, 96)");
    expect(sunset.palette.ink).toBe("rgb(255, 254, 252)");
    expect(getSkyAtHour(19, false).palette.surface).toBe("rgb(52, 56, 68)");
    expect(getSkyAtHour(19, false).light).toEqual(sunset.light);
  });

  test("holds the night palette until 03:30 then brightens before sunrise", () => {
    const night = getSkyAtHour(23).palette;
    expect(getSkyAtHour(0).palette).toEqual(night);
    expect(getSkyAtHour(3.5).palette).toEqual(night);
    expect(getSkyAtHour(4.5).palette.surface).not.toBe(night.surface);
    expect(getSkyAtHour(6.5).palette.surface).toBe("rgb(215, 183, 153)");
  });

  test.each([
    [5, "Good\nmorning.", "Start your day\nwith fresh air."],
    [8, "Step\noutside.", "Enjoy the\nmorning light."],
    [12, "Take\na break.", "A little walk\nsounds nice."],
    [16, "Golden\nhour.", "Catch the last\nrays of sunshine."],
    [19, "Slow\ndown.", "You’ve done\nenough for today."],
    [22, "Sweet\ndreams.", "Tomorrow is a\nnew beginning."],
  ])("switches both messages at %i:00 local time", (hour, title, note) => {
    const previous = getLivingSky(localTime(hour, -1));
    expect(previous.title).not.toBe(title);
    expect(previous.note).not.toBe(note);
    for (const day of [1, 2, 3]) {
      expect(getLivingSky(localTime(hour, 0, day))).toMatchObject({
        title,
        note,
      });
    }
  });

  test("keeps the same night message across midnight", () => {
    expect(getLivingSky(localTime(23, 59)).note).toBe(
      getLivingSky(localTime(0, 0, 2)).note,
    );
  });

  test("moves the window light gradually between morning and noon", () => {
    const start = getLivingSky(localTime(9)).light;
    const middle = getLivingSky(localTime(11)).light;
    const end = getLivingSky(localTime(13)).light;
    for (const key of ["x", "angle", "blur", "opacity"]) {
      expect(middle[key]).toBeCloseTo((start[key] + end[key]) / 2);
    }
  });

  test("keeps the light moving continuously across midnight", () => {
    const before = getLivingSky(localTime(23, 59)).light;
    const after = getLivingSky(localTime(0, 1, 2)).light;
    expect(getLivingSky(localTime(0, 0, 2)).light.angle).toBeCloseTo(
      (before.angle + after.angle) / 2,
    );
  });
});

describe("AirWidget", () => {
  let widget;
  let hidden;
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 2, 1, 18, 59, 59, 500));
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

  test("reuses the artwork when switching to evening at the minute boundary", () => {
    const sky = document.querySelector(".air-sky");
    const light = sky.querySelector(".air-sky__light");
    const transform = light.getAttribute("transform");
    expect(sky.dataset.period).toBe("afternoon");
    jest.advanceTimersByTime(500);
    expect(sky.dataset.period).toBe("evening");
    expect(sky.querySelector(".air-sky__title").textContent).toBe(
      "Slow\ndown.",
    );
    expect(sky.querySelector(".air-sky__note").textContent).toBe(
      "You’ve done\nenough for today.",
    );
    expect(sky.querySelector(".air-sky__light")).toBe(light);
    expect(light.getAttribute("transform")).not.toBe(transform);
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
