import type { ElementCategory } from '../data/categories';

// Pleasant C-major pentatonic frequencies spanning 2.5 octaves (C4 to G6)
const PENTATONIC_RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
const BASE_C4_HZ = 261.63;

const CATEGORY_OCTAVE_OFFSET: Record<ElementCategory, number> = {
  'alkali-metal': 0,
  'alkaline-earth': 0,
  'transition-metal': 1,
  'post-transition': 1,
  metalloid: 1,
  'reactive-nonmetal': 2,
  'noble-gas': 2,
  lanthanide: 0,
  actinide: 0,
  unknown: 1,
};

/**
 * Pure deterministic frequency mapper for element acoustic feedback.
 * Maps atomic number and family onto a gentle musical pentatonic range (~261 Hz - ~1046 Hz).
 */
export function getElementToneFrequency(
  atomicNumber: number,
  category: ElementCategory
): number {
  const clamped = Math.max(1, Math.min(118, Math.round(atomicNumber)));
  const noteIndex = (clamped - 1) % PENTATONIC_RATIOS.length;
  const sweepOctave = Math.floor(((clamped - 1) / 118) * 1.4);
  const categoryOffset = CATEGORY_OCTAVE_OFFSET[category] ?? 1;
  const octaveMultiplier = Math.pow(
    2,
    Math.min(2, Math.floor((sweepOctave + categoryOffset) / 2))
  );

  return Number(
    (BASE_C4_HZ * PENTATONIC_RATIOS[noteIndex] * octaveMultiplier).toFixed(2)
  );
}

export type AudioContextStatus =
  | 'unsupported'
  | 'uninitialized'
  | 'suspended'
  | 'running'
  | 'closed';

class WebAudioSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private tonesPlayedCount = 0;

  private getAudioContextCtor(): typeof AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const win = window as Window & {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    return win.AudioContext ?? win.webkitAudioContext ?? null;
  }

  public isSupported(): boolean {
    return this.getAudioContextCtor() !== null;
  }

  public getStatus(): AudioContextStatus {
    if (!this.isSupported()) {
      return 'unsupported';
    }
    if (!this.ctx) {
      return 'uninitialized';
    }
    return this.ctx.state as AudioContextStatus;
  }

  public getTonesPlayedCount(): number {
    return this.tonesPlayedCount;
  }

  private ensureContext(): AudioContext | null {
    const Ctor = this.getAudioContextCtor();
    if (!Ctor) {
      return null;
    }

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new Ctor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    return this.ctx;
  }

  /**
   * Must be called inside a user gesture to unlock Web Audio hardware on Safari/Chrome/iOS.
   */
  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) {
      return false;
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    // Play a silent 1-sample buffer to ensure WebKit audio hardware wakes up
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore if context is still blocked before a real user gesture
    }

    return ctx.state === 'running';
  }

  private async scheduleNote(
    freqHz: number,
    startOffsetSec: number,
    durationSec: number,
    peakGain: number,
    wave: OscillatorType = 'sine',
    allowUnlock = false
  ): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return false;
    }

    if (ctx.state === 'suspended') {
      if (!allowUnlock) {
        return false;
      }
      const unlocked = await this.unlock();
      if (!unlocked) {
        return false;
      }
    }

    if (ctx.state !== 'running') {
      return false;
    }

    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freqHz, now);

    // Subtle 2nd harmonic warmth
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freqHz * 2, now);
    overtoneGain.gain.setValueAtTime(0.16, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.02);
    overtone.stop(now + durationSec + 0.02);

    this.tonesPlayedCount += 1;
    return true;
  }

  public async playElementChime(
    atomicNumber: number,
    category: ElementCategory,
    mode: 'hover' | 'pin',
    allowUnlock = false
  ): Promise<boolean> {
    const baseFreq = getElementToneFrequency(atomicNumber, category);

    if (mode === 'pin') {
      const first = await this.scheduleNote(
        baseFreq,
        0,
        0.14,
        0.055,
        'sine',
        allowUnlock
      );
      const second = await this.scheduleNote(
        baseFreq * 1.5,
        0.045,
        0.18,
        0.045,
        'sine',
        allowUnlock
      );
      return first || second;
    }

    return this.scheduleNote(baseFreq, 0, 0.11, 0.042, 'sine', allowUnlock);
  }

  public async playUiCue(
    kind: 'filter' | 'clear' | 'enable',
    allowUnlock = true
  ): Promise<boolean> {
    if (kind === 'enable') {
      const a = await this.scheduleNote(
        523.25,
        0,
        0.12,
        0.045,
        'sine',
        allowUnlock
      );
      const b = await this.scheduleNote(
        659.25,
        0.055,
        0.16,
        0.045,
        'sine',
        allowUnlock
      );
      return a || b;
    }
    if (kind === 'filter') {
      return this.scheduleNote(587.33, 0, 0.08, 0.035, 'triangle', allowUnlock);
    }
    return this.scheduleNote(440.0, 0, 0.075, 0.03, 'sine', allowUnlock);
  }
}

export const soundEngine = new WebAudioSoundEngine();
