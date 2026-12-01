// Sunpatch Garden — audio.js
// All sound is synthesized with WebAudio: short blips and plucks, no audio
// files, no network. The garden stays silent until the player first
// interacts, because browsers require a gesture before sound may start.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, dur, type, gain, when = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function unlock() {
    ensureContext();
  }

  function plant() {
    tone(520, 0.12, 'sine', 0.12);
    tone(780, 0.14, 'sine', 0.08, 0.06);
  }

  function water() {
    tone(880, 0.07, 'triangle', 0.07);
    tone(660, 0.07, 'triangle', 0.07, 0.07);
    tone(520, 0.1, 'triangle', 0.07, 0.14);
  }

  function harvest() {
    tone(660, 0.1, 'sine', 0.12);
    tone(880, 0.12, 'sine', 0.12, 0.07);
    tone(1320, 0.16, 'sine', 0.1, 0.14);
  }

  function coin() {
    tone(990, 0.09, 'square', 0.05);
    tone(1480, 0.14, 'square', 0.05, 0.08);
  }

  function newDay() {
    tone(392, 0.14, 'sine', 0.09);
    tone(523, 0.14, 'sine', 0.09, 0.12);
    tone(659, 0.2, 'sine', 0.09, 0.24);
  }

  function seasonChange() {
    tone(523, 0.16, 'triangle', 0.1);
    tone(659, 0.16, 'triangle', 0.1, 0.14);
    tone(784, 0.16, 'triangle', 0.1, 0.28);
    tone(1046, 0.28, 'triangle', 0.1, 0.42);
  }

  function error() {
    tone(180, 0.12, 'sawtooth', 0.05);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    unlock,
    plant,
    water,
    harvest,
    coin,
    newDay,
    seasonChange,
    error,
    toggleMute,
    isMuted: () => muted,
  };
}
