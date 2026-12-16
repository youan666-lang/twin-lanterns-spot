// audio.js — tiny synthesized chimes, no audio files.
// Every sound is a few WebAudio oscillators shaped by an envelope, so the
// game stays a handful of text files and plays offline.

export class Chimes {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, at, dur, type = 'sine', gain = 0.16) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  found(streak) {
    // A rising pentatonic step for each link in the streak.
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const base = scale[Math.min(streak, scale.length - 1)];
    this.tone(base, 0, 0.5, 'sine', 0.18);
    this.tone(base * 2, 0.02, 0.35, 'triangle', 0.07);
    this.tone(base * 1.5, 0.09, 0.45, 'sine', 0.1);
  }

  wrong() {
    this.tone(196, 0, 0.28, 'triangle', 0.13);
    this.tone(185, 0.07, 0.32, 'triangle', 0.11);
  }

  hint() {
    this.tone(1567.98, 0, 0.7, 'sine', 0.08);
    this.tone(2093, 0.12, 0.7, 'sine', 0.05);
  }

  clear() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this.tone(f, i * 0.11, 0.8, 'sine', 0.15);
      this.tone(f / 2, i * 0.11, 0.8, 'triangle', 0.06);
    });
  }

  tick() {
    this.tone(1174.66, 0, 0.09, 'square', 0.035);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
