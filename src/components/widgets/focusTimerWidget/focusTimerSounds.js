import {
  createSoundBuffer,
  soundManager,
} from "../../../utils/soundManager.js";

const durations = {
  tick: 0.055,
  start: 0.15,
  pause: 0.1,
  reset: 0.19,
  finish: 2.3,
};

function buildSound(ctx, name) {
  const { samples, strike } = createSoundBuffer(ctx, durations[name]);
  if (name === "reset") {
    strike(0, 965, 0.16, 0.007, 0.0005, 0.28);
    strike(0.004, 487, 0.12, 0.01, 0.0006, 0.17);
    strike(0.054, 351, 0.26, 0.021, 0.0008, 0.5);
    strike(0.056, 813, 0.085, 0.006, 0.0004, 0.32);
    strike(0.059, 198, 0.12, 0.018, 0.001, 0.22);
  } else if (name === "finish") {
    for (const [delay, f, amp] of [
      [0, 784, 0.21],
      [0.34, 1046.5, 0.18],
    ]) {
      strike(delay, f, amp, 0.32, 0.008);
      strike(delay, f * 1.003, amp * 0.33, 0.24, 0.007);
      strike(delay, f * 2.014, amp * 0.21, 0.14, 0.003);
      strike(delay, f * 3.87, amp * 0.045, 0.05, 0.002);
    }
  } else {
    const tick = name === "tick";
    const start = name === "start";
    const f = tick ? 1130 : start ? 395 : 287;
    strike(0, f, tick ? 0.16 : 0.29, tick ? 0.005 : 0.014, 0.00045, 0.55);
    strike(0, f * 2.32, 0.09, 0.003);
    strike(0.003, f * 0.56, 0.11, 0.006);
    if (start) strike(0.032, 695, 0.115, 0.013, 0.001, 0.18);
    const hz = ctx.sampleRate;
    const data = samples.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < 0.012 * hz; i++) {
      prev = 0.55 * prev + 0.45 * (Math.random() * 2 - 1);
      data[i] += 0.09 * prev * Math.exp(-i / (0.002 * hz));
    }
  }
  return samples;
}

export class FocusTimerSounds {
  constructor() {
    this.buffers = new Map();
    this.lastTick = -1;
  }

  unlock() {
    soundManager.unlock();
  }

  play(name) {
    soundManager.play(this, (ctx) => {
      if (name === "tick") {
        if (ctx.currentTime - this.lastTick < 0.032) return;
        this.lastTick = ctx.currentTime;
      }
      if (!this.buffers.has(name))
        this.buffers.set(name, buildSound(ctx, name));
      return this.buffers.get(name);
    });
  }

  destroy() {
    soundManager.stop(this);
    this.buffers.clear();
  }
}
