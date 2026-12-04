// ---------------------------------------------------------------------------
// Tiny WebAudio chiptune sound effects. No audio files required.
// ---------------------------------------------------------------------------

export class AudioBus {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
  }

  /** Browsers only allow audio after a user gesture. */
  unlock() {
    if (this.muted) return;
    if (!this.context) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.context = new AudioCtx();
        this.master = this.context.createGain();
        this.master.gain.value = 0.12;
        this.master.connect(this.context.destination);
      } catch {
        this.context = null;
      }
    }
    if (this.context?.state === "suspended") {
      this.context.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master) {
      this.master.gain.value = this.muted ? 0 : 0.12;
    }
  }

  beep(frequency, options = {}) {
    if (this.muted || !this.context || !this.master) return;
    const {
      start = 0,
      duration = 0.08,
      type = "square",
      volume = 0.5,
      endFrequency = null,
    } = options;
    const now = this.context.currentTime + start;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), now);
    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(30, endFrequency),
        now + duration,
      );
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  play(name) {
    if (this.muted) return;
    this.unlock();
    if (!this.context) return;

    switch (name) {
      case "jump":
        this.beep(330, { duration: 0.12, endFrequency: 620, volume: 0.35 });
        break;
      case "land":
        this.beep(140, { duration: 0.05, endFrequency: 90, volume: 0.18 });
        break;
      case "collect":
        this.beep(880, { duration: 0.07, volume: 0.3 });
        this.beep(1320, { start: 0.07, duration: 0.1, volume: 0.25 });
        break;
      case "checkpoint":
        this.beep(523, { duration: 0.08, volume: 0.25 });
        this.beep(659, { start: 0.08, duration: 0.08, volume: 0.25 });
        this.beep(784, { start: 0.16, duration: 0.14, volume: 0.25 });
        break;
      case "correct":
        this.beep(523, { duration: 0.09, volume: 0.32 });
        this.beep(659, { start: 0.09, duration: 0.09, volume: 0.32 });
        this.beep(784, { start: 0.18, duration: 0.09, volume: 0.32 });
        this.beep(1047, { start: 0.27, duration: 0.18, volume: 0.32 });
        break;
      case "wrong":
        this.beep(220, { duration: 0.12, endFrequency: 150, volume: 0.35 });
        this.beep(180, {
          start: 0.12,
          duration: 0.16,
          endFrequency: 110,
          volume: 0.3,
        });
        break;
      case "hurt":
        this.beep(300, {
          duration: 0.18,
          type: "sawtooth",
          endFrequency: 80,
          volume: 0.4,
        });
        break;
      case "stomp":
        this.beep(260, { duration: 0.07, endFrequency: 120, volume: 0.3 });
        break;
      case "door":
        this.beep(392, { duration: 0.1, volume: 0.28 });
        this.beep(494, { start: 0.1, duration: 0.1, volume: 0.28 });
        this.beep(587, { start: 0.2, duration: 0.22, volume: 0.28 });
        break;
      case "complete":
        [523, 659, 784, 1047, 1319].forEach((freq, index) => {
          this.beep(freq, {
            start: index * 0.11,
            duration: index === 4 ? 0.35 : 0.1,
            volume: 0.3,
          });
        });
        break;
      case "select":
        this.beep(660, { duration: 0.04, volume: 0.2 });
        break;
      default:
        break;
    }
  }
}
