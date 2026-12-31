'use client';

import type { WorldId } from '@/types/game';

export type MusicTheme =
  | 'menu'
  | 'story_1'
  | 'story_2'
  | 'story_3'
  | 'story_4'
  | 'endless'
  | 'puzzle'
  | 'victory'
  | 'game_over';

interface NoteStep {
  lead: number;
  harmony: number;
  bass: number;
  bell?: number;
}

const THEME_PATTERNS: Record<MusicTheme, { tempoMs: number; steps: NoteStep[] }> = {
  menu: {
    tempoMs: 260,
    steps: [
      { lead: 523.25, harmony: 659.25, bass: 130.81, bell: 1046.5 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 587.33, harmony: 783.99, bass: 196.0 },
      { lead: 659.25, harmony: 0, bass: 0 },
      { lead: 783.99, harmony: 987.77, bass: 164.81, bell: 1567.98 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 659.25, harmony: 783.99, bass: 196.0 },
      { lead: 587.33, harmony: 0, bass: 0 },
      { lead: 523.25, harmony: 659.25, bass: 174.61 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 440.0, harmony: 523.25, bass: 174.61 },
      { lead: 493.88, harmony: 0, bass: 196.0 },
      { lead: 523.25, harmony: 659.25, bass: 130.81, bell: 1046.5 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 392.0, harmony: 493.88, bass: 196.0 },
      { lead: 0, harmony: 0, bass: 0 },
    ],
  },
  story_1: {
    tempoMs: 205,
    steps: [
      { lead: 659.25, harmony: 523.25, bass: 130.81, bell: 1318.5 },
      { lead: 659.25, harmony: 0, bass: 0 },
      { lead: 659.25, harmony: 523.25, bass: 196.0 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 659.25, harmony: 523.25, bass: 130.81 },
      { lead: 783.99, harmony: 659.25, bass: 0, bell: 1567.98 },
      { lead: 523.25, harmony: 392.0, bass: 164.81 },
      { lead: 587.33, harmony: 0, bass: 196.0 },
      { lead: 659.25, harmony: 523.25, bass: 130.81 },
      { lead: 0, harmony: 0, bass: 196.0 },
      { lead: 698.46, harmony: 523.25, bass: 174.61 },
      { lead: 698.46, harmony: 0, bass: 0 },
      { lead: 659.25, harmony: 523.25, bass: 130.81 },
      { lead: 587.33, harmony: 493.88, bass: 146.83 },
      { lead: 587.33, harmony: 0, bass: 196.0 },
      { lead: 783.99, harmony: 587.33, bass: 196.0, bell: 1567.98 },
    ],
  },
  story_2: {
    tempoMs: 215,
    steps: [
      { lead: 440.0, harmony: 523.25, bass: 110.0, bell: 1760.0 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 523.25, harmony: 659.25, bass: 164.81 },
      { lead: 587.33, harmony: 0, bass: 0 },
      { lead: 659.25, harmony: 783.99, bass: 110.0, bell: 1318.5 },
      { lead: 587.33, harmony: 0, bass: 164.81 },
      { lead: 523.25, harmony: 659.25, bass: 146.83 },
      { lead: 493.88, harmony: 0, bass: 0 },
      { lead: 440.0, harmony: 523.25, bass: 130.81 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 392.0, harmony: 493.88, bass: 196.0 },
      { lead: 440.0, harmony: 0, bass: 0 },
      { lead: 493.88, harmony: 587.33, bass: 164.81 },
      { lead: 659.25, harmony: 783.99, bass: 0, bell: 1975.5 },
      { lead: 440.0, harmony: 523.25, bass: 110.0 },
      { lead: 0, harmony: 0, bass: 0 },
    ],
  },
  story_3: {
    tempoMs: 185,
    steps: [
      { lead: 783.99, harmony: 659.25, bass: 196.0, bell: 1567.98 },
      { lead: 880.0, harmony: 0, bass: 0 },
      { lead: 987.77, harmony: 783.99, bass: 146.83 },
      { lead: 783.99, harmony: 0, bass: 0 },
      { lead: 1046.5, harmony: 783.99, bass: 130.81, bell: 2093.0 },
      { lead: 987.77, harmony: 0, bass: 196.0 },
      { lead: 880.0, harmony: 659.25, bass: 174.61 },
      { lead: 783.99, harmony: 0, bass: 0 },
      { lead: 698.46, harmony: 587.33, bass: 174.61 },
      { lead: 783.99, harmony: 0, bass: 0 },
      { lead: 880.0, harmony: 698.46, bass: 146.83 },
      { lead: 659.25, harmony: 0, bass: 196.0 },
      { lead: 587.33, harmony: 493.88, bass: 196.0 },
      { lead: 659.25, harmony: 0, bass: 0 },
      { lead: 783.99, harmony: 587.33, bass: 130.81, bell: 1567.98 },
      { lead: 0, harmony: 0, bass: 0 },
    ],
  },
  story_4: {
    tempoMs: 175,
    steps: [
      { lead: 329.63, harmony: 392.0, bass: 82.41 },
      { lead: 0, harmony: 0, bass: 82.41 },
      { lead: 392.0, harmony: 493.88, bass: 123.47 },
      { lead: 369.99, harmony: 0, bass: 82.41 },
      { lead: 329.63, harmony: 493.88, bass: 98.0, bell: 1318.5 },
      { lead: 0, harmony: 0, bass: 98.0 },
      { lead: 440.0, harmony: 523.25, bass: 110.0 },
      { lead: 493.88, harmony: 0, bass: 123.47 },
      { lead: 523.25, harmony: 659.25, bass: 130.81 },
      { lead: 493.88, harmony: 0, bass: 123.47 },
      { lead: 440.0, harmony: 523.25, bass: 110.0 },
      { lead: 392.0, harmony: 0, bass: 98.0 },
      { lead: 369.99, harmony: 493.88, bass: 123.47 },
      { lead: 329.63, harmony: 0, bass: 82.41 },
      { lead: 493.88, harmony: 659.25, bass: 123.47, bell: 1975.5 },
      { lead: 0, harmony: 0, bass: 82.41 },
    ],
  },
  endless: {
    tempoMs: 175,
    steps: [
      { lead: 523.25, harmony: 659.25, bass: 130.81, bell: 1046.5 },
      { lead: 659.25, harmony: 0, bass: 130.81 },
      { lead: 783.99, harmony: 523.25, bass: 196.0 },
      { lead: 659.25, harmony: 0, bass: 196.0 },
      { lead: 880.0, harmony: 659.25, bass: 174.61, bell: 1760.0 },
      { lead: 783.99, harmony: 0, bass: 174.61 },
      { lead: 659.25, harmony: 523.25, bass: 196.0 },
      { lead: 587.33, harmony: 0, bass: 146.83 },
      { lead: 523.25, harmony: 659.25, bass: 130.81 },
      { lead: 587.33, harmony: 0, bass: 146.83 },
      { lead: 659.25, harmony: 783.99, bass: 164.81 },
      { lead: 783.99, harmony: 0, bass: 196.0 },
      { lead: 880.0, harmony: 659.25, bass: 174.61 },
      { lead: 987.77, harmony: 783.99, bass: 196.0 },
      { lead: 1046.5, harmony: 783.99, bass: 130.81, bell: 2093.0 },
      { lead: 0, harmony: 0, bass: 196.0 },
    ],
  },
  puzzle: {
    tempoMs: 310,
    steps: [
      { lead: 440.0, harmony: 523.25, bass: 110.0, bell: 1318.5 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 523.25, harmony: 659.25, bass: 164.81 },
      { lead: 493.88, harmony: 0, bass: 0 },
      { lead: 440.0, harmony: 523.25, bass: 146.83 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 392.0, harmony: 493.88, bass: 196.0 },
      { lead: 0, harmony: 0, bass: 0 },
    ],
  },
  victory: {
    tempoMs: 220,
    steps: [
      { lead: 523.25, harmony: 659.25, bass: 130.81, bell: 1046.5 },
      { lead: 659.25, harmony: 783.99, bass: 0 },
      { lead: 783.99, harmony: 1046.5, bass: 196.0, bell: 1567.98 },
      { lead: 1046.5, harmony: 783.99, bass: 130.81, bell: 2093.0 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 880.0, harmony: 698.46, bass: 174.61 },
      { lead: 1046.5, harmony: 783.99, bass: 130.81, bell: 2093.0 },
      { lead: 0, harmony: 0, bass: 0 },
    ],
  },
  game_over: {
    tempoMs: 320,
    steps: [
      { lead: 392.0, harmony: 493.88, bass: 98.0 },
      { lead: 349.23, harmony: 440.0, bass: 87.31 },
      { lead: 329.63, harmony: 392.0, bass: 82.41 },
      { lead: 261.63, harmony: 329.63, bass: 65.41 },
      { lead: 0, harmony: 0, bass: 0 },
      { lead: 0, harmony: 0, bass: 0 },
    ],
  },
};

const COIN_SCALE = [880, 987.77, 1046.5, 1174.66, 1318.5, 1567.98];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;

  private musicTimer: number | null = null;
  private currentTheme: MusicTheme = 'menu';
  private musicPlaying = false;
  private noteIndex = 0;

  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  private masterVolume = 0.85;
  private musicVolume = 0.48;
  private sfxVolume = 0.72;
  private muted = false;

  private lastPlayedAt = new Map<string, number>();
  private coinStreak = 0;

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.16;

      const master = ctx.createGain();
      const music = ctx.createGain();
      const sfx = ctx.createGain();
      const ambience = ctx.createGain();

      music.connect(master);
      sfx.connect(master);
      ambience.connect(master);
      master.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.masterGain = master;
      this.musicGain = music;
      this.sfxGain = sfx;
      this.ambienceGain = ambience;
      this.applyGains();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain || !this.ambienceGain) {
      return;
    }
    const t = this.ctx.currentTime;
    const masterVal = this.muted ? 0 : this.masterVolume;
    this.masterGain.gain.setTargetAtTime(masterVal, t, 0.04);
    this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.55, t, 0.05);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, t, 0.03);
    this.ambienceGain.gain.setTargetAtTime(this.sfxVolume * 0.24, t, 0.08);
  }

  public unlock(): void {
    this.ensureGraph();
  }

  public configure(
    musicVolume: number,
    sfxVolume: number,
    muted: boolean,
    masterVolume = this.masterVolume
  ): void {
    this.masterVolume = Math.max(0, Math.min(1, masterVolume));
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    this.muted = muted;
    this.applyGains();
  }

  private canTrigger(tag: string, minIntervalMs: number): boolean {
    const now = performance.now();
    const prev = this.lastPlayedAt.get(tag) ?? 0;
    if (now - prev < minIntervalMs) return false;
    this.lastPlayedAt.set(tag, now);
    return true;
  }

  private playVoice(options: {
    freq: number;
    duration: number;
    type?: OscillatorType;
    gain?: number;
    delay?: number;
    slideToFreq?: number;
    bus?: 'sfx' | 'music';
    filterHz?: number;
  }): void {
    if (this.muted) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxGain || !this.musicGain) return;

    const busNode = options.bus === 'music' ? this.musicGain : this.sfxGain;
    const start = ctx.currentTime + (options.delay ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = options.type ?? 'triangle';
    osc.frequency.setValueAtTime(Math.max(25, options.freq), start);
    if (options.slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(25, options.slideToFreq),
        start + options.duration
      );
    }

    const peak = Math.max(0.001, options.gain ?? 0.22);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + options.duration);

    if (options.filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(options.filterHz, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(busNode);
    osc.start(start);
    osc.stop(start + options.duration + 0.03);
  }

  private playNoiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    freq: number,
    gainVal: number,
    delay = 0
  ): void {
    if (this.muted) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxGain) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(gainVal, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(start);
    src.stop(start + duration + 0.02);
  }

  // --- A. Character & Sleigh Audio ---
  public playMove(): void {
    if (!this.canTrigger('move', 70)) return;
    this.playNoiseBurst(0.08, 'bandpass', 1200, 0.09);
    this.playVoice({ freq: 290, duration: 0.08, type: 'triangle', gain: 0.14, slideToFreq: 420 });
  }

  public playJump(): void {
    if (!this.canTrigger('jump', 120)) return;
    this.playNoiseBurst(0.12, 'highpass', 900, 0.1);
    this.playVoice({ freq: 240, duration: 0.2, type: 'sine', gain: 0.22, slideToFreq: 560 });
    this.playVoice({ freq: 480, duration: 0.14, type: 'triangle', gain: 0.1, delay: 0.03, slideToFreq: 760 });
  }

  public playLand(): void {
    if (!this.canTrigger('land', 140)) return;
    this.playNoiseBurst(0.11, 'lowpass', 420, 0.16);
    this.playVoice({ freq: 145, duration: 0.12, type: 'sine', gain: 0.18, slideToFreq: 68 });
  }

  public playSlide(): void {
    if (!this.canTrigger('slide', 140)) return;
    this.playNoiseBurst(0.24, 'bandpass', 720, 0.14);
    this.playVoice({ freq: 340, duration: 0.18, type: 'triangle', gain: 0.14, slideToFreq: 130, filterHz: 900 });
  }

  public playHit(): void {
    if (!this.canTrigger('hit', 180)) return;
    this.playNoiseBurst(0.25, 'lowpass', 500, 0.28);
    this.playVoice({ freq: 180, duration: 0.26, type: 'sawtooth', gain: 0.24, slideToFreq: 58, filterHz: 650 });
    this.playVoice({ freq: 120, duration: 0.24, type: 'triangle', gain: 0.2, delay: 0.02, slideToFreq: 48 });
  }

  public playShieldBlock(): void {
    if (!this.canTrigger('shieldBlock', 160)) return;
    this.playVoice({ freq: 740, duration: 0.16, type: 'sine', gain: 0.22, slideToFreq: 380 });
    this.playVoice({ freq: 1180, duration: 0.22, type: 'triangle', gain: 0.16, delay: 0.04, slideToFreq: 1620 });
  }

  // --- B. Collectible Audio ---
  public playCollectCoin(): void {
    if (!this.canTrigger('coin', 55)) return;
    const base = COIN_SCALE[this.coinStreak % COIN_SCALE.length];
    this.coinStreak = (this.coinStreak + 1) % COIN_SCALE.length;
    this.playVoice({ freq: base, duration: 0.09, type: 'sine', gain: 0.16 });
    this.playVoice({ freq: base * 1.5, duration: 0.11, type: 'triangle', gain: 0.12, delay: 0.04 });
  }

  public playCollectGift(): void {
    if (!this.canTrigger('gift', 85)) return;
    this.playVoice({ freq: 587.33, duration: 0.11, type: 'triangle', gain: 0.2 });
    this.playVoice({ freq: 783.99, duration: 0.12, type: 'triangle', gain: 0.2, delay: 0.05 });
    this.playVoice({ freq: 1046.5, duration: 0.2, type: 'sine', gain: 0.22, delay: 0.1 });
  }

  public playMysteryBox(): void {
    if (!this.canTrigger('mystery', 150)) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      this.playVoice({ freq: n, duration: 0.16, type: 'triangle', gain: 0.18, delay: idx * 0.045 });
    });
  }

  public playFragmentCollect(): void {
    [523.25, 783.99, 1046.5, 1567.98].forEach((n, idx) => {
      this.playVoice({ freq: n, duration: 0.28, type: 'sine', gain: 0.22, delay: idx * 0.07 });
    });
  }

  // --- C. Power-up Audio ---
  public playPowerUp(kind?: 'shield' | 'magnet' | 'speed' | 'double_gifts'): void {
    if (!this.canTrigger('powerup', 120)) return;
    if (kind === 'shield') {
      this.playVoice({ freq: 440, duration: 0.22, type: 'sine', gain: 0.2, slideToFreq: 880 });
      this.playVoice({ freq: 659.25, duration: 0.26, type: 'triangle', gain: 0.16, delay: 0.06 });
      return;
    }
    if (kind === 'speed') {
      this.playNoiseBurst(0.28, 'highpass', 1100, 0.16);
      this.playVoice({ freq: 360, duration: 0.26, type: 'sawtooth', gain: 0.14, slideToFreq: 1120, filterHz: 1800 });
      return;
    }
    this.playMysteryBox();
  }

  // --- D. Puzzle Audio ---
  public playPuzzleOpen(): void {
    this.playVoice({ freq: 523.25, duration: 0.18, type: 'sine', gain: 0.18 });
    this.playVoice({ freq: 659.25, duration: 0.24, type: 'triangle', gain: 0.16, delay: 0.08 });
  }

  public playPuzzleCorrect(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this.playVoice({ freq: n, duration: 0.2, type: 'sine', gain: 0.22, delay: idx * 0.07 });
    });
  }

  public playPuzzleWrong(): void {
    this.playVoice({ freq: 293.66, duration: 0.18, type: 'triangle', gain: 0.2, slideToFreq: 220 });
    this.playVoice({ freq: 220, duration: 0.26, type: 'sawtooth', gain: 0.11, delay: 0.12, slideToFreq: 146.83, filterHz: 700 });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    notes.forEach((n, idx) => {
      this.playVoice({ freq: n, duration: 0.28, type: 'triangle', gain: 0.22, delay: delays[idx] });
    });
  }

  public playCountdownTick(): void {
    this.playVoice({ freq: 540, duration: 0.1, type: 'sine', gain: 0.18 });
  }

  public playCountdownGo(): void {
    this.playVoice({ freq: 880, duration: 0.22, type: 'triangle', gain: 0.22, slideToFreq: 1046.5 });
  }

  // --- E. Environment Ambience ---
  public startAmbience(worldId: WorldId): void {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.ambienceGain) return;

    const filterFreq =
      worldId === 1 ? 520 : worldId === 2 ? 780 : worldId === 3 ? 980 : 340;

    if (!this.windSource) {
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft pink/brownian winter breeze
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
        data[i] *= 2.4;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.2;

      src.connect(filter);
      filter.connect(this.ambienceGain);
      src.start();
      this.windSource = src;
      this.windFilter = filter;
    } else if (this.windFilter) {
      this.windFilter.frequency.setTargetAtTime(filterFreq, ctx.currentTime, 0.25);
    }
  }

  public stopAmbience(): void {
    if (this.windSource) {
      try {
        this.windSource.stop();
        this.windSource.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.windSource = null;
      this.windFilter = null;
    }
  }

  // --- F. State-Aware Multi-Theme Music ---
  public setMusicTheme(theme: MusicTheme): void {
    if (this.currentTheme === theme && this.musicPlaying) return;
    this.currentTheme = theme;
    this.noteIndex = 0;
    if (this.musicPlaying) {
      this.stopMusicTimerOnly();
      this.startMusicLoop();
    }
  }

  public startMusic(theme?: MusicTheme): void {
    if (typeof window === 'undefined') return;
    if (theme) {
      this.currentTheme = theme;
      this.noteIndex = 0;
    }
    this.ensureGraph();
    if (this.musicPlaying) {
      this.stopMusicTimerOnly();
    }
    this.musicPlaying = true;
    this.startMusicLoop();
  }

  private startMusicLoop(): void {
    const pattern = THEME_PATTERNS[this.currentTheme];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicPlaying) return;
      const step = pattern.steps[this.noteIndex % pattern.steps.length];
      if (step.lead > 0) {
        this.playVoice({
          freq: step.lead,
          duration: (pattern.tempoMs / 1000) * 0.85,
          type: 'triangle',
          gain: 0.16,
          bus: 'music',
          filterHz: 2600,
        });
      }
      if (step.harmony > 0) {
        this.playVoice({
          freq: step.harmony,
          duration: (pattern.tempoMs / 1000) * 0.9,
          type: 'sine',
          gain: 0.08,
          bus: 'music',
        });
      }
      if (step.bass > 0) {
        this.playVoice({
          freq: step.bass,
          duration: (pattern.tempoMs / 1000) * 1.15,
          type: 'sine',
          gain: 0.2,
          bus: 'music',
        });
      }
      if (step.bell && step.bell > 0) {
        this.playVoice({
          freq: step.bell,
          duration: 0.26,
          type: 'sine',
          gain: 0.06,
          bus: 'music',
        });
      }
      this.noteIndex = (this.noteIndex + 1) % pattern.steps.length;
    }, pattern.tempoMs);
  }

  private stopMusicTimerOnly(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    this.stopMusicTimerOnly();
    this.stopAmbience();
  }

  public dispose(): void {
    this.stopMusic();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const soundEngine = new SoundEngine();
