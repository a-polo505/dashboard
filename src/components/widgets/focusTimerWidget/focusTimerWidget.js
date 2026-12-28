import { WidgetContainer } from "../widget/WidgetContainer.js";
import { FocusTimerWidgetRenderer } from "./focusTimerWidgetRender.js";
import { FocusTimerSounds } from "./focusTimerSounds.js";
import {
  clearFocusSession,
  readFocusSession,
  saveFocusSession,
} from "../../../utils/focusTimerStorage.js";

export class FocusTimerWidget {
  constructor() {
    this.renderer = new FocusTimerWidgetRenderer();
    this.sounds = new FocusTimerSounds();
    this.focusTimerWidgetContainer = new WidgetContainer(
      this.renderer,
      "focus-timer-widget-container",
    );
    this.focusTimerWidgetContainer.addToDOM("widgets");
    this.focusTimerWidgetContainer.renderWidgetContent();
    this.minutes = this.renderer.range.valueAsNumber;
    this.pointerId = null;
    this.bindControls();
    this.restoreSession();
  }

  restoreSession() {
    const session = readFocusSession();
    if (!session) return this.reset();

    this.minutes = session.minutes;
    this.mode = session.mode;
    if (this.mode === "paused") {
      this.remaining = session.remaining;
      this.render();
      return;
    }
    this.deadline = session.deadline;
    this.tick({ restoring: true });
  }

  bindControls() {
    const { range, handle, action, reset } = this.renderer;
    this.events = new window.AbortController();
    const options = { signal: this.events.signal };
    range.addEventListener(
      "input",
      () => this.select(range.valueAsNumber),
      options,
    );
    handle.addEventListener(
      "pointerdown",
      (event) => {
        if (
          this.mode !== "ready" ||
          this.pointerId !== null ||
          event.button !== 0
        )
          return;
        this.sounds.unlock();
        this.pointerId = event.pointerId;
        handle.setPointerCapture(event.pointerId);
        this.select(this.renderer.minutesAt(event, this.minutes));
      },
      options,
    );
    handle.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerId === this.pointerId)
          this.select(this.renderer.minutesAt(event, this.minutes));
      },
      options,
    );
    handle.addEventListener(
      "lostpointercapture",
      () => {
        this.pointerId = null;
        this.render();
      },
      options,
    );
    action.addEventListener("click", () => this.toggle(), options);
    reset.addEventListener(
      "click",
      () => {
        if (this.mode !== "paused") return;
        this.reset();
        this.sounds.play("reset");
        action.focus({ preventScroll: true });
      },
      options,
    );
  }

  select(value) {
    if (this.mode !== "ready") return;
    const { min, max, step } = this.renderer.range;
    const next = Math.max(min, Math.min(max, Math.round(value / step) * step));
    if (next !== this.minutes) this.sounds.play("tick");
    this.minutes = next;
    this.reset();
  }

  reset() {
    if (this.mode === "paused") clearFocusSession();
    this.mode = "ready";
    this.remaining = this.minutes * 60000;
    this.render();
  }

  toggle() {
    if (this.pointerId !== null) return;
    if (this.mode === "done") return this.reset();
    if (this.mode === "running") {
      window.clearTimeout(this.timeout);
      this.remaining = Math.max(0, this.deadline - Date.now());
      if (!this.remaining) return this.finish();
      this.mode = "paused";
      saveFocusSession({
        mode: this.mode,
        minutes: this.minutes,
        remaining: this.remaining,
      });
      this.sounds.play("pause");
      this.render();
      return;
    }
    this.mode = "running";
    this.deadline = Date.now() + this.remaining;
    saveFocusSession({
      mode: this.mode,
      minutes: this.minutes,
      deadline: this.deadline,
    });
    this.sounds.play("start");
    this.tick();
  }

  tick({ restoring = false } = {}) {
    if (!this.renderer.root.isConnected) return this.destroy();
    this.remaining = Math.max(0, this.deadline - Date.now());
    if (!this.remaining) return this.finish({ silent: restoring });
    this.render();
    // Align to the next visible second, including partial seconds after resume.
    this.timeout = window.setTimeout(
      () => this.tick(),
      this.remaining % 1000 || 1000,
    );
  }

  finish({ silent = false } = {}) {
    clearFocusSession();
    this.mode = "done";
    this.render();
    if (!silent) this.sounds.play("finish");
  }

  render() {
    this.renderer.update(
      this.mode,
      this.minutes,
      Math.ceil(this.remaining / 1000),
      this.pointerId !== null,
    );
  }

  destroy() {
    window.clearTimeout(this.timeout);
    this.events.abort();
    this.sounds.destroy();
  }
}
