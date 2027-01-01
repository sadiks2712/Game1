'use client';

import type { WorldId } from '@/types/game';
import { type CoreMusicTrack, renderTrackBuffer } from './musicTracks';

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

interface ActiveMusicDeck {
  track: CoreMusicTrack;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

const CORE_TRACKS: CoreMusicTrack[] = [
  'menu',
  'story_1',
  'story_2',
  'story_3',
  'story_4',
];

const COIN_SCALE = [880, 987.77, 1046.5, 1174.66, 1318.5, 1567.98];
const CROSSFADE_SECONDS = 0.85;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;

  private trackBuffers = new Map<CoreMusicTrack, AudioBuffer>();
  private renderPromises = new Map<CoreMusicTrack, Promise<AudioBuffer>>();
  private activeDeck: ActiveMusicDeck | null = null;
  private fadingOutDecks: Array<{
    source: AudioBufferSourceNode;
    gain: GainNode;
    timerId: number;
  }> = [];

  private currentTheme: MusicTheme = 'menu';
  private desiredTrack: CoreMusicTrack | null = null;
  private musicPaused = false;
  private musicDucked = false;
  private musicRequestId = 0;
  private preloaded = false;

  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  private masterVolume = 0.85;
  private musicVolume = 0.52;
  private sfxVolume = 0.75;
  private musicEnabled = true;
  private sfxEnabled = true;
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
    if (
      !this.ctx ||
      !this.masterGain ||
      !this.musicGain ||
      !this.sfxGain ||
      !this.ambienceGain
    ) {
      return;
    }

    const t = this.ctx.currentTime;
    const masterVal = this.muted ? 0 : this.masterVolume;

    let musicLevel = this.musicEnabled ? this.musicVolume * 0.72 : 0;
    if (this.musicPaused) {
      musicLevel *= 0.16; // Smoothly lower background music while paused
    } else if (this.musicDucked) {
      musicLevel *= 0.32;
    }

    const sfxLevel = this.sfxEnabled ? this.sfxVolume : 0;
    const ambienceLevel =
      this.musicEnabled && !this.musicPaused ? this.sfxVolume * 0.2 : 0;

    this.masterGain.gain.setTargetAtTime(masterVal, t, 0.04);
    this.musicGain.gain.setTargetAtTime(musicLevel, t, 0.12);
    this.sfxGain.gain.setTargetAtTime(sfxLevel, t, 0.03);
    this.ambienceGain.gain.setTargetAtTime(ambienceLevel, t, 0.12);
  }

  public unlock(): void {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (!this.preloaded) {
      this.preloaded = true;
      this.preloadTracks(ctx.sampleRate);
    }
  }

  private preloadTracks(sampleRate: number): void {
    // Render sequentially in tiny idle slices so UI stays silky smooth
    let chain = Promise.resolve();
    for (const track of CORE_TRACKS) {
      chain = chain
        .then(() => this.getOrRenderTrack(track, sampleRate))
        .then(() => undefined)
        .catch(() => undefined);
    }
  }

  private getOrRenderTrack(
    track: CoreMusicTrack,
    sampleRate = 44100
  ): Promise<AudioBuffer> {
    const cached = this.trackBuffers.get(track);
    if (cached) return Promise.resolve(cached);

    const existing = this.renderPromises.get(track);
    if (existing) return existing;

    const promise = renderTrackBuffer(track, sampleRate).then((buf) => {
      this.trackBuffers.set(track, buf);
      this.renderPromises.delete(track);
      return buf;
    });
    this.renderPromises.set(track, promise);
    return promise;
  }

  public configure(
    musicVolume: number,
    sfxVolume: number,
    muted: boolean,
    masterVolume = this.masterVolume,
    musicEnabled = this.musicEnabled,
    sfxEnabled = this.sfxEnabled
  ): void {
    this.masterVolume = Math.max(0, Math.min(1, masterVolume));
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    this.muted = muted;
    this.musicEnabled = musicEnabled;
    this.sfxEnabled = sfxEnabled;
    this.applyGains();

    // If music was re-enabled while on a screen with a desired track, ensure it plays
    if (this.musicEnabled && !this.muted && this.desiredTrack && !this.activeDeck) {
      void this.playCoreTrack(this.desiredTrack);
    }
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
    filterHz?: number;
  }): void {
    if (this.muted || !this.sfxEnabled) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxGain) return;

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

    gain.connect(this.sfxGain);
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
    if (this.muted || !this.sfxEnabled) return;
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
    this.playVoice({
      freq: 290,
      duration: 0.08,
      type: 'triangle',
      gain: 0.14,
      slideToFreq: 420,
    });
  }

  public playJump(): void {
    if (!this.canTrigger('jump', 120)) return;
    this.playNoiseBurst(0.12, 'highpass', 900, 0.1);
    this.playVoice({
      freq: 240,
      duration: 0.2,
      type: 'sine',
      gain: 0.22,
      slideToFreq: 560,
    });
    this.playVoice({
      freq: 480,
      duration: 0.14,
      type: 'triangle',
      gain: 0.1,
      delay: 0.03,
      slideToFreq: 760,
    });
  }

  public playLand(): void {
    if (!this.canTrigger('land', 140)) return;
    this.playNoiseBurst(0.11, 'lowpass', 420, 0.16);
    this.playVoice({
      freq: 145,
      duration: 0.12,
      type: 'sine',
      gain: 0.18,
      slideToFreq: 68,
    });
  }

  public playSlide(): void {
    if (!this.canTrigger('slide', 140)) return;
    this.playNoiseBurst(0.24, 'bandpass', 720, 0.14);
    this.playVoice({
      freq: 340,
      duration: 0.18,
      type: 'triangle',
      gain: 0.14,
      slideToFreq: 130,
      filterHz: 900,
    });
  }

  public playHit(): void {
    if (!this.canTrigger('hit', 180)) return;
    this.playNoiseBurst(0.25, 'lowpass', 500, 0.28);
    this.playVoice({
      freq: 180,
      duration: 0.26,
      type: 'sawtooth',
      gain: 0.24,
      slideToFreq: 58,
      filterHz: 650,
    });
    this.playVoice({
      freq: 120,
      duration: 0.24,
      type: 'triangle',
      gain: 0.2,
      delay: 0.02,
      slideToFreq: 48,
    });
  }

  public playShieldBlock(): void {
    if (!this.canTrigger('shieldBlock', 160)) return;
    this.playVoice({
      freq: 740,
      duration: 0.16,
      type: 'sine',
      gain: 0.22,
      slideToFreq: 380,
    });
    this.playVoice({
      freq: 1180,
      duration: 0.22,
      type: 'triangle',
      gain: 0.16,
      delay: 0.04,
      slideToFreq: 1620,
    });
  }

  // --- B. Collectible Audio ---
  public playCollectCoin(): void {
    if (!this.canTrigger('coin', 55)) return;
    const base = COIN_SCALE[this.coinStreak % COIN_SCALE.length];
    this.coinStreak = (this.coinStreak + 1) % COIN_SCALE.length;
    this.playVoice({ freq: base, duration: 0.09, type: 'sine', gain: 0.16 });
    this.playVoice({
      freq: base * 1.5,
      duration: 0.11,
      type: 'triangle',
      gain: 0.12,
      delay: 0.04,
    });
  }

  public playCollectGift(): void {
    if (!this.canTrigger('gift', 85)) return;
    this.playVoice({ freq: 587.33, duration: 0.11, type: 'triangle', gain: 0.2 });
    this.playVoice({
      freq: 783.99,
      duration: 0.12,
      type: 'triangle',
      gain: 0.2,
      delay: 0.05,
    });
    this.playVoice({
      freq: 1046.5,
      duration: 0.2,
      type: 'sine',
      gain: 0.22,
      delay: 0.1,
    });
  }

  public playMysteryBox(): void {
    if (!this.canTrigger('mystery', 150)) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      this.playVoice({
        freq: n,
        duration: 0.16,
        type: 'triangle',
        gain: 0.18,
        delay: idx * 0.045,
      });
    });
  }

  public playFragmentCollect(): void {
    [523.25, 783.99, 1046.5, 1567.98].forEach((n, idx) => {
      this.playVoice({
        freq: n,
        duration: 0.28,
        type: 'sine',
        gain: 0.22,
        delay: idx * 0.07,
      });
    });
  }

  // --- C. Power-up Audio ---
  public playPowerUp(kind?: 'shield' | 'magnet' | 'speed' | 'double_gifts'): void {
    if (!this.canTrigger('powerup', 120)) return;
    if (kind === 'shield') {
      this.playVoice({
        freq: 440,
        duration: 0.22,
        type: 'sine',
        gain: 0.2,
        slideToFreq: 880,
      });
      this.playVoice({
        freq: 659.25,
        duration: 0.26,
        type: 'triangle',
        gain: 0.16,
        delay: 0.06,
      });
      return;
    }
    if (kind === 'speed') {
      this.playNoiseBurst(0.28, 'highpass', 1100, 0.16);
      this.playVoice({
        freq: 360,
        duration: 0.26,
        type: 'sawtooth',
        gain: 0.14,
        slideToFreq: 1120,
        filterHz: 1800,
      });
      return;
    }
    this.playMysteryBox();
  }

  // --- D. Puzzle, UI, Pause/Resume & Progression Audio ---
  public playButtonClick(): void {
    if (!this.canTrigger('btn', 45)) return;
    this.playVoice({
      freq: 620,
      duration: 0.06,
      type: 'sine',
      gain: 0.14,
      slideToFreq: 880,
    });
  }

  public playPause(): void {
    if (!this.canTrigger('pause', 100)) return;
    this.playVoice({
      freq: 520,
      duration: 0.11,
      type: 'triangle',
      gain: 0.16,
      slideToFreq: 340,
    });
  }

  public playResume(): void {
    if (!this.canTrigger('resume', 100)) return;
    this.playVoice({
      freq: 360,
      duration: 0.11,
      type: 'triangle',
      gain: 0.16,
      slideToFreq: 580,
    });
  }

  public playWorldUnlock(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      this.playVoice({
        freq: n,
        duration: 0.26,
        type: 'triangle',
        gain: 0.2,
        delay: idx * 0.065,
      });
    });
  }

  public playGameOver(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playVoice({
        freq: n,
        duration: 0.32,
        type: 'triangle',
        gain: 0.2,
        delay: idx * 0.14,
      });
    });
  }

  public playPuzzleOpen(): void {
    this.playVoice({ freq: 523.25, duration: 0.18, type: 'sine', gain: 0.18 });
    this.playVoice({
      freq: 659.25,
      duration: 0.24,
      type: 'triangle',
      gain: 0.16,
      delay: 0.08,
    });
  }

  public playPuzzleCorrect(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this.playVoice({
        freq: n,
        duration: 0.2,
        type: 'sine',
        gain: 0.22,
        delay: idx * 0.07,
      });
    });
  }

  public playPuzzleWrong(): void {
    this.playVoice({
      freq: 293.66,
      duration: 0.18,
      type: 'triangle',
      gain: 0.2,
      slideToFreq: 220,
    });
    this.playVoice({
      freq: 220,
      duration: 0.26,
      type: 'sawtooth',
      gain: 0.11,
      delay: 0.12,
      slideToFreq: 146.83,
      filterHz: 700,
    });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
    notes.forEach((n, idx) => {
      this.playVoice({
        freq: n,
        duration: 0.28,
        type: 'triangle',
        gain: 0.22,
        delay: delays[idx],
      });
    });
  }

  public playCountdownTick(): void {
    this.playVoice({ freq: 540, duration: 0.1, type: 'sine', gain: 0.18 });
  }

  public playCountdownGo(): void {
    this.playVoice({
      freq: 880,
      duration: 0.22,
      type: 'triangle',
      gain: 0.22,
      slideToFreq: 1046.5,
    });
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

  // --- F. Dual-Deck Crossfading Multi-Track Music System ---
  public setPaused(paused: boolean): void {
    this.musicPaused = paused;
    this.applyGains();
  }

  public setMusicTheme(theme: MusicTheme): void {
    this.startMusic(theme);
  }

  public startMusic(theme?: MusicTheme): void {
    if (typeof window === 'undefined') return;
    if (theme) {
      this.currentTheme = theme;
    }

    if (this.currentTheme === 'puzzle') {
      this.musicDucked = true;
      this.applyGains();
      return;
    }

    this.musicDucked = false;
    this.musicPaused = false;
    this.applyGains();

    const coreTrack = resolveTrackForTheme(this.currentTheme, this.desiredTrack);
    if (this.currentTheme === 'victory' || this.currentTheme === 'game_over') {
      this.desiredTrack = null;
      this.fadeOutActiveDeck();
      return;
    }

    if (!coreTrack) return;
    this.desiredTrack = coreTrack;

    if (this.activeDeck?.track === coreTrack) {
      return;
    }

    void this.playCoreTrack(coreTrack);
  }

  private async playCoreTrack(track: CoreMusicTrack): Promise<void> {
    const reqId = ++this.musicRequestId;
    const ctx = this.ensureGraph();
    if (!ctx || !this.musicGain) return;

    try {
      const buffer = await this.getOrRenderTrack(track, ctx.sampleRate);
      // Guard against stale async resolve or world changed while rendering
      if (reqId !== this.musicRequestId || this.desiredTrack !== track) {
        return;
      }

      // Smoothly crossfade out any previous deck before starting the new one
      this.fadeOutActiveDeck();

      const now = ctx.currentTime;
      const deckGain = ctx.createGain();
      deckGain.gain.setValueAtTime(0.0001, now);
      deckGain.gain.linearRampToValueAtTime(1.0, now + CROSSFADE_SECONDS);
      deckGain.connect(this.musicGain);

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(deckGain);
      src.start(now);

      this.activeDeck = { track, source: src, gain: deckGain };
    } catch {
      // Ignore audio failures when context is blocked prior to user gesture
    }
  }

  private fadeOutActiveDeck(): void {
    if (!this.activeDeck || !this.ctx) return;
    const ctx = this.ctx;
    const deck = this.activeDeck;
    this.activeDeck = null;

    const now = ctx.currentTime;
    try {
      deck.gain.gain.cancelScheduledValues(now);
      deck.gain.gain.setValueAtTime(Math.max(0.0001, deck.gain.gain.value), now);
      deck.gain.gain.linearRampToValueAtTime(0.0001, now + CROSSFADE_SECONDS);
    } catch {
      // Ignore
    }

    const timerId = window.setTimeout(() => {
      try {
        deck.source.stop();
        deck.source.disconnect();
        deck.gain.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.fadingOutDecks = this.fadingOutDecks.filter(
        (d) => d.timerId !== timerId
      );
    }, Math.ceil((CROSSFADE_SECONDS + 0.08) * 1000));

    this.fadingOutDecks.push({
      source: deck.source,
      gain: deck.gain,
      timerId,
    });
  }

  public stopMusic(): void {
    this.musicRequestId += 1;
    this.desiredTrack = null;
    this.musicPaused = false;
    this.musicDucked = false;
    this.fadeOutActiveDeck();
    this.stopAmbience();
  }

  public dispose(): void {
    this.stopMusic();
    for (const d of this.fadingOutDecks) {
      window.clearTimeout(d.timerId);
      try {
        d.source.stop();
        d.source.disconnect();
        d.gain.disconnect();
      } catch {
        // Ignore
      }
    }
    this.fadingOutDecks = [];
    this.trackBuffers.clear();
    this.renderPromises.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

function resolveTrackForTheme(
  theme: MusicTheme,
  fallback: CoreMusicTrack | null
): CoreMusicTrack | null {
  switch (theme) {
    case 'menu':
      return 'menu';
    case 'story_1':
    case 'endless':
      return 'story_1';
    case 'story_2':
      return 'story_2';
    case 'story_3':
      return 'story_3';
    case 'story_4':
      return 'story_4';
    case 'puzzle':
      return fallback;
    case 'victory':
    case 'game_over':
      return null;
  }
}

export const soundEngine = new SoundEngine();
