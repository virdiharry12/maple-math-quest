// Zero-dependency Web Audio API arcade sound effects for kids (with mute toggle)

let audioCtx = null;
let muted = false;

function getContext() {
  if (muted) return null;
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, startOffset, duration, type = 'sine', volume = 0.14) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function setMuted(val) {
  muted = Boolean(val);
}

export function isMuted() {
  return muted;
}

export function playCorrect() {
  playTone(523.25, 0, 0.12, 'triangle', 0.16);
  playTone(659.25, 0.09, 0.18, 'triangle', 0.16);
}

export function playCoin() {
  playTone(987.77, 0, 0.08, 'sine', 0.14);
  playTone(1318.51, 0.07, 0.22, 'sine', 0.16);
}

export function playStreak(streak = 2) {
  const base = 523.25 + Math.min(streak, 6) * 55;
  playTone(base, 0, 0.1, 'triangle', 0.16);
  playTone(base * 1.25, 0.08, 0.12, 'triangle', 0.16);
  playTone(base * 1.5, 0.16, 0.2, 'triangle', 0.18);
}

export function playWrong() {
  playTone(250, 0, 0.15, 'sawtooth', 0.08);
  playTone(195, 0.12, 0.2, 'sawtooth', 0.08);
}

export function playShopBuy() {
  playTone(587.33, 0, 0.09, 'triangle', 0.15);
  playTone(783.99, 0.08, 0.09, 'triangle', 0.15);
  playTone(1174.66, 0.16, 0.26, 'triangle', 0.18);
}

export function playUnlockFanfare() {
  playTone(523.25, 0, 0.12, 'triangle', 0.16);
  playTone(659.25, 0.1, 0.12, 'triangle', 0.16);
  playTone(783.99, 0.2, 0.12, 'triangle', 0.16);
  playTone(1046.5, 0.32, 0.38, 'triangle', 0.2);
}
