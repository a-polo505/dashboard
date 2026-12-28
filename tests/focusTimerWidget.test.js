/** @jest-environment jsdom */

describe("Focus Timer", () => {
  const originalAudio = window.AudioContext;
  let FocusTimerWidget, widget, action, reset, time, range, played;

  let initializeSoundToggle, sound, unsubscribe, sources;

  beforeEach(() => {
    jest.resetModules();
    ({ FocusTimerWidget } = jest.requireActual(
      "../src/components/widgets/focusTimerWidget/focusTimerWidget.js",
    ));
    ({ initializeSoundToggle } = jest.requireActual(
      "../src/components/ui/soundToggle/soundToggle.js",
    ));
    localStorage.clear();
    sessionStorage.clear();
    sources = [];
    sound = document.createElement("button");
    jest.useFakeTimers();
    played = [];
    window.AudioContext = jest.fn(() => ({
      state: "running",
      currentTime: 0,
      sampleRate: 48000,
      createGain: () => ({ gain: {}, connect: jest.fn() }),
      createBuffer: (_, length) => {
        const samples = new Float32Array(length);
        return { getChannelData: () => samples };
      },
      createBufferSource: () => ({
        connect: jest.fn(),
        stop: jest.fn(),
        start() {
          sources.push(this);
          played.push(this.buffer.getChannelData(0));
        },
      }),
    }));
    mount();
  });

  function mount() {
    document.body.innerHTML = '<div class="widgets"></div>';
    widget = new FocusTimerWidget();
    [action, reset] = document.querySelectorAll("button");
    time = document.querySelector('[role="timer"]');
    range = document.querySelector('input[type="range"]');
  }

  function reload(elapsed = 0) {
    widget.destroy();
    jest.advanceTimersByTime(elapsed);
    mount();
  }

  afterEach(() => {
    unsubscribe?.();
    localStorage.clear();
    jest.restoreAllMocks();
    sessionStorage.clear();
    widget.destroy();
    if (originalAudio === undefined) delete window.AudioContext;
    else window.AudioContext = originalAudio;
    jest.useRealTimers();
  });

  test("restores the original deadline and duration without replaying start", () => {
    range.value = "5";
    range.dispatchEvent(new window.Event("input"));
    action.click();
    jest.advanceTimersByTime(1250);
    reload(2750);
    expect(time.textContent).toBe("04:56");
    expect(action.getAttribute("aria-label")).toBe("Pause");
    expect(range.valueAsNumber).toBe(5);
    expect(played).toHaveLength(2);
    reload(295000);
    expect(time.textContent).toBe("00:01");
    jest.advanceTimersByTime(1000);
    expect(time.textContent).toBe("00:00");
    expect(played.map((samples) => samples.length / 48)).toEqual([
      55, 150, 2300,
    ]);
    reload();
    expect(time.textContent).toBe("25:00");
    expect(played).toHaveLength(3);
  });

  test("keeps pause precise across reloads, replaces the deadline on resume and clears reset", () => {
    range.value = "35";
    range.dispatchEvent(new window.Event("input"));
    action.click();
    jest.advanceTimersByTime(1750);
    action.click();
    reload(3600000);
    expect(time.textContent).toBe("34:59");
    expect(action.getAttribute("aria-label")).toBe("Resume");
    expect(reset.hidden).toBe(false);
    expect(jest.getTimerCount()).toBe(0);
    action.click();
    reload(249);
    expect(time.textContent).toBe("34:59");
    jest.advanceTimersByTime(1);
    expect(time.textContent).toBe("34:58");
    action.click();
    reset.click();
    expect(time.textContent).toBe("35:00");
    reload();
    expect(time.textContent).toBe("25:00");
    expect(action.getAttribute("aria-label")).toBe("Start");
  });

  test("shows Done once without a late alarm when the deadline passes during reload", () => {
    action.click();
    reload(1500001);
    expect(time.textContent).toBe("00:00");
    expect(action.getAttribute("aria-label")).toBe("Done");
    expect(jest.getTimerCount()).toBe(0);
    reload();
    expect(time.textContent).toBe("25:00");
    expect(played).toHaveLength(1);
  });

  test.each([
    "{invalid",
    "null",
    JSON.stringify({ mode: "running", minutes: 25, deadline: "tomorrow" }),
    JSON.stringify({ mode: "paused", minutes: 5, remaining: 300001 }),
    JSON.stringify({ mode: "paused", minutes: 7, remaining: 100 }),
  ])("discards an invalid session without affecting other data: %s", (raw) => {
    sessionStorage.setItem("focusTimerSession", raw);
    sessionStorage.setItem("currencySnapshot", "preserve");
    reload();
    expect(time.textContent).toBe("25:00");
    expect(sessionStorage.getItem("focusTimerSession")).toBeNull();
    expect(sessionStorage.getItem("currencySnapshot")).toBe("preserve");
  });

  test("runs in memory when session storage is unavailable", () => {
    jest.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new Error("Storage blocked");
    });
    reload();
    action.click();
    jest.advanceTimersByTime(2000);
    action.click();
    expect(time.textContent).toBe("24:58");
    reset.click();
    expect(time.textContent).toBe("25:00");
  });

  test("plays distinct cues on selection, start, pause and reset to the chosen duration", () => {
    expect(time.textContent).toBe("25:00");
    expect(window.AudioContext).not.toHaveBeenCalled();
    expect(reset.hidden).toBe(true);
    range.value = "35";
    range.dispatchEvent(new window.Event("input"));
    action.click();
    expect(range.disabled).toBe(true);
    jest.advanceTimersByTime(1250);
    action.click();
    expect(reset.hidden).toBe(false);
    expect(time.textContent).toBe("34:59");
    reset.click();
    expect(time.textContent).toBe("35:00");
    expect(range.disabled).toBe(false);
    expect(reset.hidden).toBe(true);
    expect(document.activeElement).toBe(action);
    expect(played.map((samples) => samples.length / 48)).toEqual([
      55, 150, 100, 190,
    ]);
    expect(
      played.every((samples) =>
        samples.some((sample) => Math.abs(sample) > 0.01),
      ),
    ).toBe(true);
  });

  test("resumes from the exact fraction of a second and finishes once after a delayed tick", () => {
    action.click();
    jest.advanceTimersByTime(750);
    action.click();
    jest.advanceTimersByTime(30000);
    expect(time.textContent).toBe("25:00");
    action.click();
    jest.advanceTimersByTime(250);
    expect(time.textContent).toBe("24:59");
    jest.setSystemTime(Date.now() + 1500000);
    jest.advanceTimersByTime(5000);
    expect(time.textContent).toBe("00:00");
    expect(document.querySelector('[role="status"]').textContent).toBe("Done");
    expect(played.map((samples) => samples.length / 48)).toEqual([
      150, 100, 150, 2300,
    ]);
    action.click();
    expect(time.textContent).toBe("25:00");
    expect(jest.getTimerCount()).toBe(0);
  });

  test("restores mute before interaction and suppresses every cue, including finish", () => {
    localStorage.setItem("soundMuted", "true");
    unsubscribe = initializeSoundToggle(sound);
    expect(sound.getAttribute("aria-pressed")).toBe("false");
    expect(sound.title).toBe("Enable sounds");
    range.value = "5";
    range.dispatchEvent(new window.Event("input"));
    action.click();
    action.click();
    reset.click();
    action.click();
    jest.advanceTimersByTime(300000);
    expect(time.textContent).toBe("00:00");
    expect(window.AudioContext).not.toHaveBeenCalled();
  });

  test("unmuting preserves the deadline and muting stops an active finish cue", () => {
    unsubscribe = initializeSoundToggle(sound);
    initializeSoundToggle(sound);
    expect(sound.title).toBe("Mute sounds");
    action.click();
    jest.advanceTimersByTime(1000);
    sound.click();
    expect(localStorage.getItem("soundMuted")).toBe("true");
    jest.setSystemTime(Date.now() + 1497000);
    jest.advanceTimersByTime(1000);
    expect(time.textContent).toBe("00:01");
    sound.click();
    expect(localStorage.getItem("soundMuted")).toBeNull();
    jest.advanceTimersByTime(1000);
    expect(played.map((samples) => samples.length / 48)).toEqual([
      150, 200, 2300,
    ]);
    expect(window.AudioContext).toHaveBeenCalledTimes(1);
    sound.click();
    expect(sources[2].stop).toHaveBeenCalledTimes(1);
    sound.click();
    expect(played.map((samples) => samples.length / 48)).toEqual([
      150, 200, 2300, 200,
    ]);
  });

  test("follows changes from another tab without playing confirmation there", () => {
    unsubscribe = initializeSoundToggle(sound);
    localStorage.setItem("soundMuted", "true");
    window.dispatchEvent(
      new window.StorageEvent("storage", {
        key: "soundMuted",
        newValue: "true",
        storageArea: localStorage,
      }),
    );
    action.click();
    expect(sound.getAttribute("aria-pressed")).toBe("false");
    localStorage.clear();
    window.dispatchEvent(
      new window.StorageEvent("storage", {
        key: null,
        storageArea: localStorage,
      }),
    );
    expect(sound.getAttribute("aria-pressed")).toBe("true");
    expect(played).toHaveLength(0);
    action.click();
    expect(played).toHaveLength(1);
  });

  test("keeps mute functional in memory when storage is blocked", () => {
    const blocked = () => {
      throw new Error("Storage disabled");
    };
    jest.spyOn(window.Storage.prototype, "getItem").mockImplementation(blocked);
    jest.spyOn(window.Storage.prototype, "setItem").mockImplementation(blocked);
    jest
      .spyOn(window.Storage.prototype, "removeItem")
      .mockImplementation(blocked);
    unsubscribe = initializeSoundToggle(sound);
    sound.click();
    action.click();
    expect(played).toHaveLength(0);
    sound.click();
    expect(played).toHaveLength(1);
  });

  test("keeps counting when audio is blocked and cancels scheduled work on destroy", () => {
    window.AudioContext.mockImplementation(() => {
      throw new Error("Blocked");
    });
    action.click();
    jest.advanceTimersByTime(2000);
    expect(time.textContent).toBe("24:58");
    widget.destroy();
    expect(jest.getTimerCount()).toBe(0);
    jest.advanceTimersByTime(1500000);
    expect(played).toHaveLength(0);
  });
});
