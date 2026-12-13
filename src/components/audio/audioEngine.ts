import type { WeddingConfig } from '@/lib/wedding-schema';

/** Short synthesised cues, so no sound files are needed for effects. */
export type SoundEffect = 'curtain' | 'paper' | 'chime' | 'sparkle';

export interface AudioOptions {
  musicUrl?: string;
  effects: boolean;
}

const MUSIC_VOLUME = 0.5;
const FADE_MS = 700;
const FADE_STEP_MS = 50;

export function getAudioOptions(wedding: WeddingConfig): AudioOptions {
  const { musicEnabled, musicUrl } = wedding.media;
  return {
    musicUrl: musicEnabled ? musicUrl : undefined,
    effects: wedding.experience.enableSoundEffects,
  };
}

/** The sound control is only offered when there is something to play. */
export function isAudioAvailable(wedding: WeddingConfig): boolean {
  const { musicUrl, effects } = getAudioOptions(wedding);
  return Boolean(musicUrl) || effects;
}

function tone(ctx: AudioContext, start: number, frequency: number, duration: number, peak: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function noise(ctx: AudioContext, start: number, duration: number, peak: number, centre: number) {
  const length = Math.ceil(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = centre;
  const gain = ctx.createGain();
  gain.gain.value = peak;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

const SYNTHS: Record<SoundEffect, (ctx: AudioContext, t: number) => void> = {
  // Heavy silk being drawn: a low, slow rustle.
  curtain: (ctx, t) => {
    noise(ctx, t, 1.6, 0.14, 650);
    noise(ctx, t + 0.4, 1.4, 0.09, 1400);
  },
  paper: (ctx, t) => {
    noise(ctx, t, 0.35, 0.18, 3000);
    noise(ctx, t + 0.12, 0.25, 0.12, 4500);
  },
  chime: (ctx, t) => {
    tone(ctx, t, 659, 2.2, 0.12);
    tone(ctx, t + 0.02, 988, 1.8, 0.07);
    tone(ctx, t + 0.04, 1319, 1.4, 0.04);
  },
  sparkle: (ctx, t) => {
    [1568, 1976, 2349, 3136].forEach((frequency, index) => tone(ctx, t + index * 0.09, frequency, 0.5, 0.05));
  },
};

/**
 * Owns all sound. Nothing is created or played until the visitor turns sound on
 * (from a click handler, which satisfies mobile autoplay rules). Failures are
 * swallowed: the invitation never depends on audio.
 */
class AudioEngine {
  private options: AudioOptions = { effects: false };
  private enabled = false;
  private suspended = false;
  private ctx: AudioContext | null = null;
  private music: HTMLAudioElement | null = null;
  private musicFailed = false;
  private fade: number | undefined;

  configure(options: AudioOptions) {
    if (options.musicUrl !== this.options.musicUrl) this.disposeMusic();
    this.options = options;
    this.sync();
  }

  setEnabled(on: boolean) {
    if (on === this.enabled) return;
    this.enabled = on;
    this.sync();
  }

  /** Silences everything while the tab is hidden. */
  setSuspended(suspended: boolean) {
    if (suspended === this.suspended) return;
    this.suspended = suspended;
    this.sync();
  }

  play(effect: SoundEffect) {
    const ctx = this.ctx;
    if (!this.enabled || this.suspended || !this.options.effects || !ctx || ctx.state !== 'running') return;
    try {
      SYNTHS[effect](ctx, ctx.currentTime);
    } catch {
      // Audio is optional.
    }
  }

  dispose() {
    this.enabled = false;
    this.suspended = false;
    this.disposeMusic();
    this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }

  private sync() {
    if (this.enabled && !this.suspended) {
      this.resumeContext();
      this.startMusic();
    } else {
      this.ctx?.suspend().catch(() => undefined);
      this.stopMusic(this.suspended);
    }
  }

  private resumeContext() {
    if (!this.options.effects) return;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
      }
      this.ctx.resume().catch(() => undefined);
    } catch {
      this.ctx = null;
    }
  }

  private startMusic() {
    const { musicUrl } = this.options;
    if (!musicUrl || this.musicFailed) return;

    if (!this.music) {
      const element = new Audio();
      element.loop = true;
      element.preload = 'none';
      element.volume = 0;
      element.addEventListener('error', () => {
        this.musicFailed = true;
      });
      element.src = musicUrl;
      this.music = element;
    }
    this.music.play().catch(() => undefined);
    this.fadeTo(MUSIC_VOLUME);
  }

  private stopMusic(immediate: boolean) {
    const element = this.music;
    if (!element) return;
    if (immediate) {
      window.clearInterval(this.fade);
      element.pause();
      return;
    }
    this.fadeTo(0, () => element.pause());
  }

  private fadeTo(target: number, done?: () => void) {
    const element = this.music;
    window.clearInterval(this.fade);
    if (!element) return;

    const step = (target - element.volume) / (FADE_MS / FADE_STEP_MS);
    this.fade = window.setInterval(() => {
      const next = element.volume + step;
      const reached = step >= 0 ? next >= target : next <= target;
      element.volume = reached ? target : Math.min(1, Math.max(0, next));
      if (reached) {
        window.clearInterval(this.fade);
        done?.();
      }
    }, FADE_STEP_MS);
  }

  private disposeMusic() {
    window.clearInterval(this.fade);
    this.music?.pause();
    this.music = null;
    this.musicFailed = false;
  }
}

export const audioEngine = new AudioEngine();
