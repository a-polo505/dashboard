export function createSoundBuffer(ctx, duration) {
  const hz = ctx.sampleRate;
  const samples = ctx.createBuffer(1, Math.ceil(hz * duration), hz);
  const data = samples.getChannelData(0);
  function strike(delay, freq, level, decay, attack = 0.0006, bend = 0) {
    const offset = Math.round(delay * hz);
    for (let i = offset; i < data.length; i++) {
      const t = (i - offset) / hz;
      const envelope = (1 - Math.exp(-t / attack)) * Math.exp(-t / decay);
      data[i] +=
        level *
        envelope *
        Math.sin(
          2 * Math.PI * freq * (t + bend * 0.009 * (1 - Math.exp(-t / 0.009))),
        );
    }
  }
  return { samples, strike };
}

function buildConfirmation(ctx) {
  const { samples, strike } = createSoundBuffer(ctx, 0.2);
  strike(0, 420, 0.14, 0.008, 0.0004, 0.36);
  strike(0.001, 920, 0.08, 0.004);
  strike(0.028, 685, 0.2, 0.018, 0.0008, 0.14);
  strike(0.029, 1380, 0.04, 0.008);
  return samples;
}

class SoundManager {
  constructor() {
    this.muted = false;
    this.playing = new Map();
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stop();
  }

  unlock() {
    if (this.muted) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.context) {
        this.context = new Audio();
        this.output = this.context.createGain();
        this.output.gain.value = 0.65;
        this.output.connect(this.context.destination);
      }
      if (this.context.state !== "running") {
        this.context.resume().catch(() => {});
      }
      return this.context;
    } catch {
      // Audio is optional, including on browsers that block playback.
    }
  }

  play(owner, getBuffer) {
    const ctx = this.unlock();
    if (!ctx) return;
    try {
      const buffer = getBuffer(ctx);
      if (!buffer) return;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.output);
      source.onended = () => {
        this.playing.delete(source);
        source.disconnect();
      };
      source.start();
      this.playing.set(source, owner);
    } catch {
      // A failed audio cue must not interrupt the underlying action.
    }
  }

  stop(owner) {
    for (const [source, sender] of this.playing) {
      if (owner && owner !== sender) continue;
      source.stop();
      this.playing.delete(source);
    }
  }

  confirmEnabled() {
    this.play(this, buildConfirmation);
  }
}

export const soundManager = new SoundManager();
