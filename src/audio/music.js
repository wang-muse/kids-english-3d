// Original miniature scores. MIDI voicings, melody and beat length in seconds.
export const scores = [
  {
    title: 'Meadowlight',
    beat: 0.66,
    chords: [
      [41, 53, 57, 60, 67],
      [48, 55, 59, 64, 67],
      [45, 52, 55, 60, 64],
      [43, 50, 57, 59, 62],
    ],
    tune: [
      76, 79, 81, 79, 72, 71, 67, 0, 72, 76, 74, 72, 69, 0, 67, 71, 69, 72, 76, 79, 76, 0, 74, 72, 67,
      71, 74, 81, 79, 74, 0, 0,
    ],
  },
  {
    title: 'Blue Lanterns',
    beat: 0.83,
    chords: [
      [38, 50, 53, 57, 64],
      [34, 46, 53, 57, 60],
      [41, 48, 55, 57, 60],
      [36, 48, 52, 55, 62],
    ],
    tune: [
      69, 72, 76, 0, 77, 76, 72, 69, 65, 69, 72, 77, 81, 0, 79, 77, 76, 72, 69, 67, 69, 72, 0, 65, 67,
      72, 74, 76, 74, 0, 0, 0,
    ],
  },
  {
    title: 'Cloud Islands',
    beat: 0.56,
    chords: [
      [43, 50, 54, 59, 62],
      [40, 52, 55, 59, 66],
      [36, 48, 52, 55, 62],
      [38, 50, 54, 57, 64],
    ],
    tune: [
      83, 81, 79, 74, 71, 74, 0, 79, 78, 76, 71, 74, 76, 0, 78, 79, 76, 72, 67, 71, 74, 76, 79, 0, 81,
      78, 74, 0, 76, 78, 74, 0,
    ],
  },
];

export class Music {
  constructor(sound, refresh) {
    this.sound = sound;
    this.refresh = refresh;
    this.index = 0;
    this.playing = false;
  }
  get title() {
    return scores[this.index].title;
  }
  play(next = false) {
    this.stop();
    if (next) this.index = (this.index + 1) % scores.length;
    this.sound.init();
    this.sound.resumeCtx();
    const ctx = this.sound.ctx;
    if (!ctx) return;
    this.bus = ctx.createGain();
    this.bus.gain.value = 0.6;
    this.bus.connect(this.sound.masterGain);
    this.playing = true;
    this.step = 0;
    this.time = ctx.currentTime + 0.03;
    this.tick();
    this.timer = setInterval(() => this.tick(), 150);
    this.refresh();
  }
  stop() {
    clearInterval(this.timer);
    if (this.bus) {
      const bus = this.bus;
      bus.gain.setTargetAtTime(0, this.sound.ctx.currentTime, 0.06);
      setTimeout(() => bus.disconnect(), 500);
      this.bus = null;
    }
    this.playing = false;
    this.refresh();
  }
  tick() {
    const ctx = this.sound.ctx;
    if (ctx.currentTime > this.time) this.time = ctx.currentTime;
    while (this.time < ctx.currentTime + 0.4) {
      if (this.step === 96) {
        this.index = (this.index + 1) % scores.length;
        this.step = 0;
        this.refresh();
      }
      this.schedule(scores[this.index]);
    }
  }
  schedule({ beat, chords, tune }) {
    const i = this.step % 32,
      chord = chords[i >> 3];
    if (i % 8 === 0) chord.forEach((n, j) => this.tone(n, this.time + 0.13 * j, 0.064, 0.62, beat * 11));
    if (i % 2 === 0) this.tone(chord[1 + ((i / 2) % 4)], this.time, 0.07, 0.016, 3);
    if (tune[i] && (this.step < 64 || i % 2 === 0)) {
      const n = tune[i] + (this.step >= 32 && this.step < 64 ? -12 : 0);
      this.tone(n, this.time, 0.11, 0.018, 3.2);
      this.tone(n + 12, this.time, 0.022, 0.008, 1.4);
      this.tone(n, this.time + beat * 0.75, 0.026, 0.04, 2);
    }
    this.time += beat;
    this.step++;
  }
  tone(note, time, amp, attack, life) {
    const ctx = this.sound.ctx,
      wave = ctx.createOscillator(),
      env = ctx.createGain();
    wave.frequency.value = 440 * 2 ** ((note - 69) / 12);
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(amp, time + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, time + life);
    wave.connect(env).connect(this.bus);
    wave.start(time);
    wave.stop(time + life);
  }
}
