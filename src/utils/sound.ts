/**
 * Utilitas Audio WebAudio API:
 * 1. Efek suara interaksi ringan (click, record, success, error, complete).
 * 2. Backsound looping bergaya aransemen kotak musik & string pad lembut
 *    yang terinspirasi melodi OST Beauty and the Beast ("Tale as Old as Time").
 */
let audioCtx: AudioContext | null = null;
let bgmTimer: number | null = null;
let bgmRunning = false;
let bgmStepIndex = 0;
let bgmMuted = false;

// Frekuensi nada (Hz) dalam tangga nada C Mayor / F Mayor lembut
const NOTE: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

interface BgmStep {
  melody?: string;
  duration: number; // dalam ketukan (1 ketuk = 460ms, tempo lembut ~130 bpm eighth / ~65 bpm)
  chord?: string[];
}

// Aransemen melodi & akor lembut terinspirasi OST Beauty and the Beast (looping)
const BEAUTY_BEAST_SEQUENCE: BgmStep[] = [
  // "Tale as old as time"
  { melody: 'G4', duration: 1, chord: ['C3', 'E3', 'G3'] },
  { melody: 'A4', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'E4', duration: 3.5, chord: ['F3', 'A3', 'C4'] },

  // "True as it can be"
  { melody: 'G4', duration: 1, chord: ['C3', 'E3', 'G3'] },
  { melody: 'A4', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'F4', duration: 3.5, chord: ['F3', 'A3', 'C4'] },

  // "Barely even friends"
  { melody: 'G4', duration: 1, chord: ['E3', 'G3', 'B3'] },
  { melody: 'A4', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'D5', duration: 3.5, chord: ['A3', 'C4', 'E4'] },

  // "Then somebody bends, unexpectedly"
  { melody: 'E5', duration: 1, chord: ['F3', 'A3', 'C4'] },
  { melody: 'D5', duration: 1 },
  { melody: 'C5', duration: 1 },
  { melody: 'G4', duration: 2 },
  { melody: 'A4', duration: 1, chord: ['G3', 'B3', 'D4'] },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1 },
  { melody: 'D5', duration: 4 },

  // Bagian B: "Certain as the sun, rising in the east"
  { melody: 'G4', duration: 1, chord: ['C3', 'E3', 'G3'] },
  { melody: 'A4', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'E4', duration: 3.5, chord: ['F3', 'A3', 'C4'] },

  { melody: 'G4', duration: 1, chord: ['C3', 'E3', 'G3'] },
  { melody: 'A4', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'F4', duration: 3.5, chord: ['D3', 'F3', 'A3'] },

  // Klimaks lembut: "Tale as old as time, song as old as rhyme, Beauty and the Beast"
  { melody: 'G4', duration: 1, chord: ['C3', 'E3', 'G3'] },
  { melody: 'A4', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'E5', duration: 3.5, chord: ['A3', 'C4', 'E4'] },

  { melody: 'D5', duration: 1, chord: ['F3', 'A3', 'C4'] },
  { melody: 'C5', duration: 1 },
  { melody: 'B4', duration: 1 },
  { melody: 'C5', duration: 1.5 },
  { melody: 'A4', duration: 3.5, chord: ['G3', 'B3', 'D4'] },

  { melody: 'G4', duration: 1.5, chord: ['C3', 'E3', 'G3'] },
  { melody: 'F4', duration: 1 },
  { melody: 'E4', duration: 1 },
  { melody: 'D4', duration: 1.5 },
  { melody: 'C4', duration: 4, chord: ['C3', 'G3', 'C4'] },
];

const BEAT_SEC = 0.44;

export function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isAudioUnlocked(): boolean {
  return Boolean(audioCtx && audioCtx.state === 'running');
}

function playMusicBoxNote(ctx: AudioContext, freq: number, durationSec: number) {
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  // Gabungan sine + triangle lembut agar menyerupai celesta/piano hangat
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.14, now);
  osc2.connect(overtoneGain);

  osc1.connect(gain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.038, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.012, now + durationSec * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.15);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + durationSec + 0.2);
  osc2.stop(now + durationSec + 0.2);
}

function playPadChord(ctx: AudioContext, notes: string[], durationSec: number) {
  const now = ctx.currentTime;
  notes.forEach((n) => {
    const freq = NOTE[n];
    if (!freq) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.014, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.45);
  });
}

function scheduleNextBgmStep() {
  if (!bgmRunning) return;
  const ctx = getAudioContext();

  const step = BEAUTY_BEAST_SEQUENCE[bgmStepIndex % BEAUTY_BEAST_SEQUENCE.length];
  const stepDurationSec = step.duration * BEAT_SEC;

  if (ctx && ctx.state === 'running' && !bgmMuted) {
    try {
      if (step.chord) {
        playPadChord(ctx, step.chord, Math.max(1.4, stepDurationSec * 1.4));
      }
      if (step.melody && NOTE[step.melody]) {
        playMusicBoxNote(ctx, NOTE[step.melody], stepDurationSec);
      }
      bgmStepIndex = (bgmStepIndex + 1) % BEAUTY_BEAST_SEQUENCE.length;
    } catch {
      // Abaikan gangguan sesaat
    }
  }

  bgmTimer = window.setTimeout(scheduleNextBgmStep, stepDurationSec * 1000);
}

export function startBackgroundMusic(muted: boolean) {
  bgmMuted = muted;
  if (bgmRunning) return;
  bgmRunning = true;
  getAudioContext();
  scheduleNextBgmStep();
}

export function stopBackgroundMusic() {
  bgmRunning = false;
  if (bgmTimer !== null) {
    clearTimeout(bgmTimer);
    bgmTimer = null;
  }
}

export function updateBgmState(enabled: boolean, muted: boolean) {
  bgmMuted = muted;
  if (enabled && !muted) {
    startBackgroundMusic(false);
  } else {
    stopBackgroundMusic();
  }
}

export function playFeedbackSound(
  type: 'click' | 'success' | 'record' | 'error' | 'complete',
  muted: boolean
) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const playTone = (
      freq: number,
      start: number,
      duration: number,
      gainVal = 0.055,
      oscType: OscillatorType = 'sine'
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (type === 'click') {
      playTone(540, now, 0.07, 0.04, 'triangle');
    } else if (type === 'record') {
      playTone(523.25, now, 0.1, 0.05);
      playTone(659.25, now + 0.08, 0.14, 0.05);
    } else if (type === 'success') {
      playTone(587.33, now, 0.11, 0.05);
      playTone(783.99, now + 0.09, 0.18, 0.06);
    } else if (type === 'error') {
      playTone(260, now, 0.16, 0.045, 'triangle');
    } else if (type === 'complete') {
      playTone(523.25, now, 0.12, 0.05);
      playTone(659.25, now + 0.1, 0.12, 0.05);
      playTone(783.99, now + 0.2, 0.14, 0.05);
      playTone(1046.5, now + 0.32, 0.28, 0.06);
    }
  } catch {
    // Abaikan error WebAudio di browser yang membatasi
  }
}
