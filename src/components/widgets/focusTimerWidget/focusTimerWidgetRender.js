const icon = {
  play: '<path d="M6 4.8c0-1.5 1.5-2.3 2.8-1.5l11 7.1c1.2.7 1.2 2.5 0 3.2l-11 7.1c-1.3.8-2.8 0-2.8-1.5Z"/>',
  pause:
    '<rect x="5" y="3" width="5" height="18" rx="1.6"/><rect x="14" y="3" width="5" height="18" rx="1.6"/>',
  done: '<path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
};

const actions = {
  ready: "Start",
  running: "Pause",
  paused: "Resume",
  done: "Done",
};
const labels = {
  ready: "Focus",
  running: "Focus",
  paused: "Paused",
  done: "Done",
};
const segmentCount = 25;
const arc = 274;

function rotation(fraction) {
  return `rotate(${arc * (fraction - 0.5)} 87.5 87.5)`;
}

export class FocusTimerWidgetRenderer {
  render() {
    this.root = document.createElement("div");
    this.root.className = "focus-timer";
    this.root.innerHTML = `
      <svg class="focus-timer__gauge" viewBox="0 0 175 175" aria-hidden="true">
       <g class="focus-timer__ticks"></g>
       <g class="focus-timer__index"><path fill="currentColor" d="M84 33.5Q83 32 85 32H90Q92 32 91 33.5L88.4 37Q87.5 38 86.6 37Z"/></g>
       <path class="focus-timer__handle" fill="none" stroke="transparent" stroke-width="40" stroke-linecap="round" d="M41.4 136.9 A67.5 67.5 0 1 1 133.6 136.9"/>
      </svg>
      <input class="focus-timer__range" type="range" aria-label="Focus duration in minutes" min="5" max="60" step="5" value="25">
      <div class="focus-timer__mode" role="status"></div>
      <div class="focus-timer__time" role="timer"></div>
      <button type="button" class="focus-timer__action" aria-label="Start"></button>
      <button type="button" class="focus-timer__back" aria-label="Reset timer" hidden>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>
      </button>
    `;
    const find = (name) => this.root.querySelector(".focus-timer__" + name);
    this.dial = find("gauge");
    this.handle = find("handle");
    this.range = find("range");
    this.action = find("action");
    this.reset = find("back");
    this.time = find("time");
    this.label = find("mode");
    this.index = find("index");
    const group = find("ticks");
    this.ticks = Array.from({ length: segmentCount }, (_, i) => {
      const tick = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect",
      );
      tick.setAttribute("x", "84.8");
      tick.setAttribute("width", "5.4");
      tick.setAttribute("rx", "2.7");
      tick.setAttribute("transform", rotation(i / (segmentCount - 1)));
      group.append(tick);
      return tick;
    });
    return this.root;
  }

  minutesAt(event, minutes) {
    const bounds = this.dial.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    if (Math.hypot(x, y) < bounds.width * 0.2) return minutes;
    const angle = (Math.atan2(x, -y) * 180) / Math.PI;
    const max = Number(this.range.max);
    // Stay on the same end of the dial while crossing the gap below it.
    if (Math.abs(angle) > 145)
      return minutes > max / 2 ? max : Number(this.range.min);
    return (angle / arc + 0.5) * max;
  }

  update(mode, minutes, seconds, dragging) {
    const ready = mode === "ready";
    if (this.root.dataset.mode !== mode) {
      this.root.dataset.mode = mode;
      this.range.disabled = !ready;
      this.reset.hidden = mode !== "paused";
      this.action.setAttribute("aria-label", actions[mode]);
      const symbol =
        mode === "running"
          ? icon.pause
          : mode === "done"
            ? icon.done
            : icon.play;
      this.action.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${symbol}</svg>`;
    }
    const label = dragging ? "Set time" : labels[mode];
    if (this.label.textContent !== label) this.label.textContent = label;
    const pad = (value) => String(value).padStart(2, "0");
    this.time.textContent =
      pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
    const fraction = minutes / Number(this.range.max);
    const durationLabel = minutes + " minutes";
    if (this.range.getAttribute("aria-valuetext") !== durationLabel) {
      this.range.value = minutes;
      this.range.setAttribute("aria-valuetext", durationLabel);
    }
    if (ready) {
      this.index.setAttribute("transform", rotation(fraction));
    }
    const selected = Math.round(fraction * (segmentCount - 1));
    const lit = ready
      ? selected + 1
      : Math.ceil((segmentCount * seconds) / (minutes * 60));
    this.ticks.forEach((tick, i) => {
      const current = ready && i === selected;
      const short = ready && i % 2;
      tick.setAttribute("y", current ? 10 : short ? 15 : 12);
      tick.setAttribute("height", current ? 19 : short ? 9 : 15);
      tick.classList.toggle("is-lit", i < lit);
    });
  }
}
