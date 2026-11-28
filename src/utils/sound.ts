// Lightweight synthesized Web Audio API sound effects for tactile game feedback

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined' || isMuted) return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
}

export function getSoundMuted(): boolean {
  return isMuted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.09,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(540, 0.06, 'triangle', 0.07, 0, 720);
}

export function playLockIn() {
  playTone(523.25, 0.09, 'sine', 0.08, 0);
  playTone(659.25, 0.14, 'sine', 0.08, 0.07);
}

export function playSyncMatch() {
  playTone(523.25, 0.12, 'triangle', 0.1, 0);
  playTone(659.25, 0.12, 'triangle', 0.1, 0.09);
  playTone(783.99, 0.16, 'triangle', 0.1, 0.18);
  playTone(1046.5, 0.28, 'sine', 0.11, 0.27);
}

export function playMismatchDrop() {
  playTone(420, 0.18, 'sawtooth', 0.06, 0, 220);
  playTone(210, 0.26, 'triangle', 0.08, 0.14, 130);
}

export function playSplashLose() {
  playTone(320, 0.22, 'sawtooth', 0.07, 0, 110);
  playTone(180, 0.3, 'sine', 0.09, 0.16, 75);
  playTone(130, 0.35, 'triangle', 0.07, 0.28, 65);
}

export function playVictoryFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    playTone(n, idx === notes.length - 1 ? 0.42 : 0.14, 'triangle', 0.1, idx * 0.09);
  });
}
