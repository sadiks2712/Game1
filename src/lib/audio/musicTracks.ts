'use client';

export type CoreMusicTrack =
  | 'menu'
  | 'story_1'
  | 'story_2'
  | 'story_3'
  | 'story_4';

interface InstrumentCtx {
  offline: OfflineAudioContext;
  dest: AudioNode;
  loopDur: number;
  noiseBuf: AudioBuffer;
}

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 1.0): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

/** Schedules a helper callback twice if its tail crosses the loop seam, ensuring seamless looping. */
function scheduleLooped(
  loopDur: number,
  time: number,
  dur: number,
  fn: (t: number) => void
): void {
  fn(time);
  if (time + dur > loopDur) {
    fn(time - loopDur);
  }
}

function playBell(
  ic: InstrumentCtx,
  time: number,
  freq: number,
  dur: number,
  vol: number,
  variant: 'christmas' | 'crystal' | 'playful' | 'dark' = 'christmas'
): void {
  const partials =
    variant === 'crystal'
      ? [1, 2.756, 5.404]
      : variant === 'dark'
        ? [0.5, 1, 1.5, 2.42]
        : variant === 'playful'
          ? [1, 2, 4]
          : [1, 2, 3.01, 4.18];

  const gains =
    variant === 'dark'
      ? [0.5, 1.0, 0.38, 0.24]
      : variant === 'crystal'
        ? [1.0, 0.45, 0.22]
        : [1.0, 0.36, 0.16, 0.08];

  scheduleLooped(ic.loopDur, time, dur + 0.08, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    partials.forEach((ratio, idx) => {
      const osc = ic.offline.createOscillator();
      const gain = ic.offline.createGain();
      osc.type = variant === 'dark' && idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * ratio, safeStart);
      const pVol = vol * gains[idx];
      gain.gain.setValueAtTime(0.0001, safeStart);
      gain.gain.linearRampToValueAtTime(pVol, safeStart + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, Math.max(safeStart + 0.05, t + dur));
      osc.connect(gain);
      gain.connect(ic.dest);
      osc.start(safeStart);
      osc.stop(Math.max(safeStart + 0.06, t + dur + 0.04));
    });
  });
}

function playSleighBells(ic: InstrumentCtx, time: number, vol: number): void {
  const dur = 0.13;
  scheduleLooped(ic.loopDur, time, dur + 0.04, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const src = ic.offline.createBufferSource();
    src.buffer = ic.noiseBuf;

    const bp = ic.offline.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(7600, safeStart);
    bp.Q.value = 3.2;

    const hp = ic.offline.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4800, safeStart);

    const g = ic.offline.createGain();
    g.gain.setValueAtTime(0.0001, safeStart);
    g.gain.linearRampToValueAtTime(vol, safeStart + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, Math.max(safeStart + 0.04, t + dur));

    src.connect(bp);
    bp.connect(hp);
    hp.connect(g);
    g.connect(ic.dest);
    src.start(safeStart);
    src.stop(Math.max(safeStart + 0.05, t + dur + 0.02));
  });
}

function playFlute(
  ic: InstrumentCtx,
  time: number,
  freq: number,
  dur: number,
  vol: number
): void {
  scheduleLooped(ic.loopDur, time, dur + 0.08, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const end = Math.max(safeStart + 0.08, t + dur);

    const osc = ic.offline.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, safeStart);

    // Expressive vibrato
    const lfo = ic.offline.createOscillator();
    const lfoGain = ic.offline.createGain();
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = freq * 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const lp = ic.offline.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, safeStart);

    const gain = ic.offline.createGain();
    gain.gain.setValueAtTime(0.0001, safeStart);
    gain.gain.linearRampToValueAtTime(vol, safeStart + 0.06);
    gain.gain.setValueAtTime(vol * 0.85, Math.max(safeStart + 0.07, end - 0.08));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ic.dest);

    lfo.start(safeStart);
    osc.start(safeStart);
    lfo.stop(end + 0.03);
    osc.stop(end + 0.03);
  });
}

function playStringPad(
  ic: InstrumentCtx,
  time: number,
  freqs: number[],
  dur: number,
  vol: number,
  cutoff = 1150,
  sawMix = false
): void {
  scheduleLooped(ic.loopDur, time, dur + 0.25, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const end = Math.max(safeStart + 0.25, t + dur);

    const filter = ic.offline.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.7, safeStart);
    filter.frequency.linearRampToValueAtTime(cutoff, safeStart + dur * 0.35);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.75, end);

    const padGain = ic.offline.createGain();
    const atk = Math.min(0.32, dur * 0.28);
    padGain.gain.setValueAtTime(0.0001, safeStart);
    padGain.gain.linearRampToValueAtTime(vol / Math.max(1, freqs.length * 0.65), safeStart + atk);
    padGain.gain.setValueAtTime(
      (vol * 0.82) / Math.max(1, freqs.length * 0.65),
      Math.max(safeStart + atk + 0.02, end - 0.25)
    );
    padGain.gain.exponentialRampToValueAtTime(0.0001, end);

    filter.connect(padGain);
    padGain.connect(ic.dest);

    freqs.forEach((f) => {
      [-4, 4].forEach((detuneCents) => {
        const osc = ic.offline.createOscillator();
        osc.type = sawMix ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, safeStart);
        osc.detune.setValueAtTime(detuneCents, safeStart);
        osc.connect(filter);
        osc.start(safeStart);
        osc.stop(end + 0.04);
      });
    });
  });
}

function playGuitarPluck(
  ic: InstrumentCtx,
  time: number,
  freq: number,
  dur: number,
  vol: number
): void {
  scheduleLooped(ic.loopDur, time, dur + 0.05, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const end = Math.max(safeStart + 0.08, t + dur);

    const osc = ic.offline.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, safeStart);

    const lp = ic.offline.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3100, safeStart);
    lp.frequency.exponentialRampToValueAtTime(420, end);

    const gain = ic.offline.createGain();
    gain.gain.setValueAtTime(0.0001, safeStart);
    gain.gain.linearRampToValueAtTime(vol, safeStart + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ic.dest);
    osc.start(safeStart);
    osc.stop(end + 0.02);
  });
}

function playPiano(
  ic: InstrumentCtx,
  time: number,
  freq: number,
  dur: number,
  vol: number
): void {
  scheduleLooped(ic.loopDur, time, dur + 0.08, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const end = Math.max(safeStart + 0.1, t + dur);

    const lp = ic.offline.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2100, safeStart);
    lp.frequency.exponentialRampToValueAtTime(520, end);

    const gain = ic.offline.createGain();
    gain.gain.setValueAtTime(0.0001, safeStart);
    gain.gain.linearRampToValueAtTime(vol, safeStart + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    lp.connect(gain);
    gain.connect(ic.dest);

    [1, 2].forEach((mult, idx) => {
      const osc = ic.offline.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * mult, safeStart);
      const g = ic.offline.createGain();
      g.gain.value = idx === 0 ? 1 : 0.25;
      osc.connect(g);
      g.connect(lp);
      osc.start(safeStart);
      osc.stop(end + 0.03);
    });
  });
}

function playMallet(
  ic: InstrumentCtx,
  time: number,
  freq: number,
  vol: number,
  kind: 'xylophone' | 'marimba'
): void {
  const dur = kind === 'xylophone' ? 0.18 : 0.34;
  scheduleLooped(ic.loopDur, time, dur + 0.04, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const end = Math.max(safeStart + 0.06, t + dur);

    const osc1 = ic.offline.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, safeStart);

    const osc2 = ic.offline.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * (kind === 'xylophone' ? 3 : 4), safeStart);

    const g1 = ic.offline.createGain();
    g1.gain.setValueAtTime(0.0001, safeStart);
    g1.gain.linearRampToValueAtTime(vol, safeStart + 0.005);
    g1.gain.exponentialRampToValueAtTime(0.0001, end);

    const g2 = ic.offline.createGain();
    g2.gain.setValueAtTime(0.0001, safeStart);
    g2.gain.linearRampToValueAtTime(vol * 0.32, safeStart + 0.003);
    g2.gain.exponentialRampToValueAtTime(0.0001, safeStart + 0.055);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(ic.dest);
    g2.connect(ic.dest);
    osc1.start(safeStart);
    osc2.start(safeStart);
    osc1.stop(end + 0.02);
    osc2.stop(safeStart + 0.07);
  });
}

function playDrum(
  ic: InstrumentCtx,
  time: number,
  kind: 'kick' | 'snare' | 'shaker' | 'timpani' | 'woodblock',
  vol: number
): void {
  const dur = kind === 'timpani' ? 0.55 : kind === 'kick' ? 0.18 : 0.14;
  scheduleLooped(ic.loopDur, time, dur + 0.04, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);

    if (kind === 'kick' || kind === 'timpani') {
      const osc = ic.offline.createOscillator();
      osc.type = 'sine';
      const startF = kind === 'timpani' ? 110 : 135;
      const endF = kind === 'timpani' ? 48 : 44;
      osc.frequency.setValueAtTime(startF, safeStart);
      osc.frequency.exponentialRampToValueAtTime(endF, safeStart + dur);

      const g = ic.offline.createGain();
      g.gain.setValueAtTime(0.0001, safeStart);
      g.gain.linearRampToValueAtTime(vol, safeStart + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, safeStart + dur);
      osc.connect(g);
      g.connect(ic.dest);
      osc.start(safeStart);
      osc.stop(safeStart + dur + 0.02);
      return;
    }

    if (kind === 'woodblock') {
      const osc = ic.offline.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, safeStart);
      osc.frequency.exponentialRampToValueAtTime(680, safeStart + 0.06);
      const g = ic.offline.createGain();
      g.gain.setValueAtTime(0.0001, safeStart);
      g.gain.linearRampToValueAtTime(vol, safeStart + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, safeStart + 0.08);
      osc.connect(g);
      g.connect(ic.dest);
      osc.start(safeStart);
      osc.stop(safeStart + 0.09);
      return;
    }

    const src = ic.offline.createBufferSource();
    src.buffer = ic.noiseBuf;
    const f = ic.offline.createBiquadFilter();
    f.type = kind === 'snare' ? 'bandpass' : 'highpass';
    f.frequency.setValueAtTime(kind === 'snare' ? 1900 : 5400, safeStart);
    const g = ic.offline.createGain();
    g.gain.setValueAtTime(0.0001, safeStart);
    g.gain.linearRampToValueAtTime(vol, safeStart + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, safeStart + dur);
    src.connect(f);
    f.connect(g);
    g.connect(ic.dest);
    src.start(safeStart);
    src.stop(safeStart + dur + 0.02);
  });
}

function playBass(
  ic: InstrumentCtx,
  time: number,
  freq: number,
  dur: number,
  vol: number,
  type: OscillatorType = 'triangle'
): void {
  scheduleLooped(ic.loopDur, time, dur + 0.05, (t) => {
    if (t + dur < 0) return;
    const safeStart = Math.max(0, t);
    const end = Math.max(safeStart + 0.08, t + dur);

    const osc = ic.offline.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, safeStart);

    const lp = ic.offline.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(380, safeStart);

    const g = ic.offline.createGain();
    g.gain.setValueAtTime(0.0001, safeStart);
    g.gain.linearRampToValueAtTime(vol, safeStart + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(lp);
    lp.connect(g);
    g.connect(ic.dest);
    osc.start(safeStart);
    osc.stop(end + 0.02);
  });
}

// Note frequency helpers
const N: Record<string, number> = {
  C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, Eb6: 1244.51, E6: 1318.51, F6: 1396.91, G6: 1567.98, A6: 1760.0,
};

/** 1. Main Menu: Magical, cheerful, festive & adventurous Christmas suite (C major, 112 BPM, 8 bars). */
function composeMenuTrack(ic: InstrumentCtx, beat: number): void {
  const chords = [
    [N.C4, N.E4, N.G4, N.B4],
    [N.G3, N.B3, N.D4, N.G4],
    [N.A3, N.C4, N.E4, N.G4],
    [N.F3, N.A3, N.C4, N.E4],
    [N.D3, N.F4, N.A4, N.C5],
    [N.G3, N.B3, N.D4, N.F4],
    [N.C4, N.E4, N.G4, N.C5],
    [N.G3, N.D4, N.G4, N.B4],
  ];
  const bassNotes = [N.C3, N.B2, N.A2, N.F2, N.D2, N.G2, N.C3, N.G2];

  // Soft orchestral string swells + sleigh bells + gentle percussion
  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 4 * beat;
    playStringPad(ic, t0, chords[bar], 3.95 * beat, 0.22, 1250);
    playBass(ic, t0, bassNotes[bar], 3.6 * beat, 0.22);

    for (let b = 0; b < 4; b++) {
      const bt = t0 + b * beat;
      if (b === 0 || b === 2) playDrum(ic, bt, 'kick', 0.14);
      playSleighBells(ic, bt + 0.5 * beat, 0.065);
      playDrum(ic, bt + 0.5 * beat, 'shaker', 0.03);
    }
  }

  // Sparkling Christmas bells melody + lyrical flute counter-phrase
  const bellMelody: Array<[number, string, number]> = [
    [0, 'G5', 1], [1, 'E5', 0.5], [1.5, 'G5', 0.5], [2, 'C6', 1.5], [3.5, 'B5', 0.5],
    [4, 'G5', 1.5], [5.5, 'D5', 0.5], [6, 'E5', 1], [7, 'D5', 1],
    [8, 'C5', 1], [9, 'E5', 0.5], [9.5, 'G5', 0.5], [10, 'A5', 1.5], [11.5, 'G5', 0.5],
    [12, 'F5', 1.5], [13.5, 'E5', 0.5], [14, 'C5', 2],
    [16, 'D5', 1], [17, 'F5', 0.5], [17.5, 'A5', 0.5], [18, 'G5', 1.5], [19.5, 'F5', 0.5],
    [20, 'E5', 1], [21, 'D5', 1], [22, 'G5', 2],
    [24, 'C6', 1], [25, 'B5', 0.5], [25.5, 'A5', 0.5], [26, 'G5', 1.5], [27.5, 'E5', 0.5],
    [28, 'D5', 1], [29, 'G5', 1], [30, 'C6', 2],
  ];
  bellMelody.forEach(([b, note, len]) => {
    playBell(ic, b * beat, N[note], len * beat * 1.15, 0.14, 'christmas');
  });

  // Flute soaring counter-melody in bars 3–8
  const fluteLine: Array<[number, string, number]> = [
    [8, 'E5', 2], [10, 'C5', 2], [12, 'A4', 2], [14, 'G4', 2],
    [16, 'F5', 1.5], [17.5, 'E5', 0.5], [18, 'D5', 2], [20, 'B4', 2], [22, 'D5', 2],
    [24, 'E5', 2], [26, 'C5', 2], [28, 'B4', 1.5], [29.5, 'D5', 0.5], [30, 'E5', 2],
  ];
  fluteLine.forEach(([b, note, len]) => {
    playFlute(ic, b * beat, N[note], len * beat * 0.92, 0.11);
  });
}

/** 2. World 1 – Snowy Village: Warm, joyful, playful (G major, 124 BPM, 8 bars). */
function composeVillageTrack(ic: InstrumentCtx, beat: number): void {
  const chords = [
    [N.G3, N.B3, N.D4],
    [N.D3, N.Fs3, N.A3],
    [N.E3, N.G3, N.B3],
    [N.C3, N.E3, N.G3],
    [N.G3, N.B3, N.D4],
    [N.C3, N.E3, N.G3],
    [N.A3, N.C4, N.E4],
    [N.D3, N.Fs3, N.A3],
  ];
  const bassNotes = [N.G2, N.Fs2, N.E2, N.C2, N.G2, N.C3, N.A2, N.D2];

  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 4 * beat;
    const ch = chords[bar];
    // Light strings on second half for lift
    if (bar >= 4) {
      playStringPad(ic, t0, ch.map((f) => f * 2), 3.85 * beat, 0.16, 1300);
    }
    playBass(ic, t0, bassNotes[bar], 1.8 * beat, 0.2);
    playBass(ic, t0 + 2 * beat, bassNotes[bar] * 1.5, 1.5 * beat, 0.15);

    // Acoustic guitar fingerpicked bouncy pattern
    const arp = [ch[0], ch[1], ch[2], ch[1], ch[0], ch[2], ch[1], ch[2]];
    arp.forEach((f, idx) => {
      playGuitarPluck(ic, t0 + idx * 0.5 * beat, f, 0.65 * beat, 0.13);
    });

    // Jingle bells + soft festive percussion
    for (let b = 0; b < 4; b++) {
      const bt = t0 + b * beat;
      if (b === 0 || b === 2) playDrum(ic, bt, 'kick', 0.16);
      if (b === 1 || b === 3) playDrum(ic, bt, 'woodblock', 0.055);
      playSleighBells(ic, bt, 0.055);
      playSleighBells(ic, bt + 0.5 * beat, 0.042);
    }
  }

  // Cheerful flute lead melody
  const fluteMelody: Array<[number, string, number]> = [
    [0, 'B4', 0.5], [0.5, 'D5', 0.5], [1, 'G5', 1], [2, 'Fs5', 0.5], [2.5, 'D5', 0.5], [3, 'B4', 1],
    [4, 'A4', 0.5], [4.5, 'D5', 0.5], [5, 'Fs5', 1], [6, 'E5', 0.5], [6.5, 'D5', 0.5], [7, 'A4', 1],
    [8, 'B4', 0.5], [8.5, 'E5', 0.5], [9, 'G5', 1], [10, 'Fs5', 0.5], [10.5, 'E5', 0.5], [11, 'B4', 1],
    [12, 'C5', 1], [13, 'E5', 1], [14, 'D5', 2],
    [16, 'G5', 0.75], [16.75, 'Fs5', 0.25], [17, 'G5', 1], [18, 'A5', 1], [19, 'B5', 1],
    [20, 'G5', 1], [21, 'E5', 1], [22, 'C5', 1.5], [23.5, 'D5', 0.5],
    [24, 'E5', 1], [25, 'C5', 0.5], [25.5, 'E5', 0.5], [26, 'Fs5', 1], [27, 'G5', 1],
    [28, 'A5', 1.5], [29.5, 'Fs5', 0.5], [30, 'D5', 2],
  ];
  fluteMelody.forEach(([b, note, len]) => {
    playFlute(ic, b * beat, N[note], len * beat * 0.9, 0.16);
  });
}

/** 3. World 2 – Frozen Forest: Mysterious, peaceful, icy fantasy (D Dorian / A Minor, 98 BPM, 8 bars). */
function composeFrozenForestTrack(ic: InstrumentCtx, beat: number): void {
  const chords = [
    [N.D3, N.F3, N.A3, N.C4],
    [N.Bb2, N.D3, N.F3, N.A3],
    [N.G3, N.Bb3, N.D4, N.F4],
    [N.A3, N.D4, N.E4, N.A4],
    [N.D3, N.F3, N.A3, N.E4],
    [N.C3, N.E3, N.G3, N.B3],
    [N.Bb2, N.D3, N.F3, N.C4],
    [N.A2, N.E3, N.A3, N.C4],
  ];
  const bassNotes = [N.D2, N.Bb2, N.G2, N.A2, N.D2, N.C2, N.Bb2, N.A2];

  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 4 * beat;
    // Ambient icy synthesizer pad
    playStringPad(ic, t0, chords[bar], 4.0 * beat, 0.25, 880);
    playBass(ic, t0, bassNotes[bar], 3.8 * beat, 0.22, 'sine');

    // Soft piano icy arpeggio
    const notes = chords[bar];
    [0, 1, 2, 3, 2, 1, 3, 2].forEach((nIdx, step) => {
      playPiano(ic, t0 + step * 0.5 * beat, notes[nIdx] * 2, 1.35 * beat, 0.11);
    });

    // Atmospheric frost shimmer
    playDrum(ic, t0 + 2 * beat, 'shaker', 0.024);
  }

  // Shimmering crystal chimes
  const chimes: Array<[number, string, number]> = [
    [0, 'A5', 2.4], [2, 'F5', 2.0], [4, 'D5', 2.5], [7, 'A5', 2.0],
    [8, 'G5', 2.2], [11, 'Bb5', 2.2], [12, 'A5', 2.8], [15, 'E5', 2.0],
    [16, 'F5', 2.4], [18, 'E5', 2.0], [20, 'G5', 2.4], [23, 'D6', 2.2],
    [24, 'C6', 2.4], [26, 'A5', 2.0], [28, 'E5', 2.8], [30, 'A5', 2.4],
  ];
  chimes.forEach(([b, note, len]) => {
    playBell(ic, b * beat, N[note], len * beat, 0.11, 'crystal');
  });

  // Mysterious flute solo
  const fluteLine: Array<[number, string, number]> = [
    [1, 'A4', 1.5], [2.5, 'C5', 1.5], [4, 'D5', 2.5], [6.5, 'C5', 1.5],
    [8, 'Bb4', 2], [10, 'G4', 1.5], [11.5, 'A4', 2.5],
    [16, 'F5', 1.5], [17.5, 'E5', 1], [18.5, 'D5', 1.5], [20, 'C5', 2], [22, 'E5', 2],
    [24, 'D5', 2], [26, 'F5', 1.5], [27.5, 'E5', 0.5], [28, 'A4', 3.5],
  ];
  fluteLine.forEach(([b, note, len]) => {
    playFlute(ic, b * beat, N[note], len * beat * 0.95, 0.14);
  });
}

/** 4. World 3 – Candy Kingdom: Energetic, colorful, bouncy fantasy (F Major, 136 BPM, 8 bars). */
function composeCandyKingdomTrack(ic: InstrumentCtx, beat: number): void {
  const chords = [
    [N.F3, N.A3, N.C4],
    [N.C3, N.E3, N.G3],
    [N.D3, N.F3, N.A3],
    [N.Bb2, N.D3, N.F3],
    [N.F3, N.A3, N.C4],
    [N.G3, N.Bb3, N.D4],
    [N.C3, N.E3, N.G3],
    [N.C3, N.G3, N.Bb3],
  ];
  const bassNotes = [N.F2, N.C2, N.D2, N.Bb2, N.F2, N.G2, N.C2, N.C3];

  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 4 * beat;
    const ch = chords[bar];
    playStringPad(ic, t0, ch.map((f) => f * 2), 3.6 * beat, 0.14, 1500);

    // Bouncy octave bass & marimba comping
    for (let b = 0; b < 4; b++) {
      const bt = t0 + b * beat;
      playBass(ic, bt, b % 2 === 0 ? bassNotes[bar] : bassNotes[bar] * 2, 0.45 * beat, 0.19);
      playMallet(ic, bt + 0.5 * beat, ch[b % 3] * 2, 0.12, 'marimba');

      // Bouncy percussion groove
      if (b === 0 || b === 2) playDrum(ic, bt, 'kick', 0.18);
      if (b === 1 || b === 3) playDrum(ic, bt, 'snare', 0.085);
      playDrum(ic, bt + 0.5 * beat, 'woodblock', 0.05);
    }
  }

  // Energetic xylophone lead + playful glockenspiel bells
  const xyloMelody: Array<[number, string]> = [
    [0, 'F5'], [0.5, 'A5'], [1, 'C6'], [1.5, 'A5'], [2, 'F5'], [2.5, 'G5'], [3, 'A5'], [3.5, 'C6'],
    [4, 'G5'], [4.5, 'E5'], [5, 'C5'], [5.5, 'E5'], [6, 'G5'], [7, 'E5'],
    [8, 'D5'], [8.5, 'F5'], [9, 'A5'], [9.5, 'F5'], [10, 'D5'], [10.5, 'E5'], [11, 'F5'], [11.5, 'A5'],
    [12, 'Bb5'], [12.5, 'A5'], [13, 'G5'], [13.5, 'F5'], [14, 'D5'], [15, 'F5'],
    [16, 'F5'], [16.5, 'C6'], [17, 'A5'], [17.5, 'F5'], [18, 'G5'], [18.5, 'A5'], [19, 'C6'],
    [20, 'D6'], [20.5, 'C6'], [21, 'Bb5'], [21.5, 'A5'], [22, 'G5'], [23, 'D5'],
    [24, 'E5'], [24.5, 'G5'], [25, 'C6'], [25.5, 'Bb5'], [26, 'A5'], [26.5, 'G5'], [27, 'F5'],
    [28, 'G5'], [28.5, 'A5'], [29, 'Bb5'], [29.5, 'G5'], [30, 'C6'], [31, 'A5'],
  ];
  xyloMelody.forEach(([b, note]) => {
    playMallet(ic, b * beat, N[note], 0.16, 'xylophone');
    if (b % 2 === 0) {
      playBell(ic, b * beat, N[note] * 2, 0.25, 0.055, 'playful');
    }
  });
}

/** 5. World 4 – Shadow Castle: Dark, mysterious, suspenseful & epic (C Harmonic Minor, 118 BPM, 8 bars). */
function composeShadowCastleTrack(ic: InstrumentCtx, beat: number): void {
  const chords = [
    [N.C3, N.Eb3, N.G3],
    [N.Ab2, N.C3, N.Eb3],
    [N.F2, N.Ab2, N.C3],
    [N.G2, N.B2, N.D3],
    [N.C3, N.Eb3, N.G3],
    [N.Ab2, N.Eb3, N.G3],
    [N.D3, N.F3, N.Ab3],
    [N.G2, N.B2, N.D3],
  ];
  const bassNotes = [N.C2, N.Ab2, N.F2, N.G2, N.C2, N.Ab2, N.D2, N.G2];

  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 4 * beat;
    // Deep dramatic orchestral strings + dark synth pulse
    playStringPad(ic, t0, chords[bar], 4.0 * beat, 0.26, 760, true);
    playBass(ic, t0, bassNotes[bar], 3.7 * beat, 0.28, 'sawtooth');

    // Epic timpani + marching percussion
    playDrum(ic, t0, 'timpani', 0.26);
    playDrum(ic, t0 + 2 * beat, 'timpani', 0.21);
    playDrum(ic, t0 + 3.5 * beat, 'timpani', 0.16);
    for (let s = 0; s < 8; s++) {
      if (s % 2 === 1) {
        playDrum(ic, t0 + s * 0.5 * beat, 'snare', s === 3 || s === 7 ? 0.08 : 0.04);
      }
    }
  }

  // Dark cathedral gothic bells
  const darkBells: Array<[number, string, number]> = [
    [0, 'C4', 3.4], [4, 'Eb4', 3.2], [8, 'F4', 3.2], [12, 'B3', 3.4],
    [16, 'C4', 3.4], [20, 'Ab4', 3.2], [24, 'F4', 3.2], [28, 'G4', 3.6],
  ];
  darkBells.forEach(([b, note, len]) => {
    playBell(ic, b * beat, N[note], len * beat, 0.14, 'dark');
  });

  // Suspenseful epic high string / lead motif
  const epicLead: Array<[number, string, number]> = [
    [0, 'G4', 1.5], [1.5, 'Ab4', 0.5], [2, 'G4', 1.5], [3.5, 'Eb4', 0.5],
    [4, 'Eb4', 2], [6, 'C4', 2],
    [8, 'F4', 1.5], [9.5, 'G4', 0.5], [10, 'Ab4', 1.5], [11.5, 'G4', 0.5],
    [12, 'B4', 2], [14, 'G4', 2],
    [16, 'C5', 1.5], [17.5, 'B4', 0.5], [18, 'C5', 1.5], [19.5, 'G4', 0.5],
    [20, 'Ab4', 2], [22, 'Eb4', 2],
    [24, 'F4', 1], [25, 'Eb4', 1], [26, 'D4', 2],
    [28, 'G4', 2], [30, 'B4', 2],
  ];
  epicLead.forEach(([b, note, len]) => {
    playFlute(ic, b * beat, N[note], len * beat * 0.92, 0.13);
  });
}

const TRACK_CONFIG: Record<
  CoreMusicTrack,
  { bpm: number; composer: (ic: InstrumentCtx, beat: number) => void }
> = {
  menu: { bpm: 112, composer: composeMenuTrack },
  story_1: { bpm: 124, composer: composeVillageTrack },
  story_2: { bpm: 98, composer: composeFrozenForestTrack },
  story_3: { bpm: 136, composer: composeCandyKingdomTrack },
  story_4: { bpm: 118, composer: composeShadowCastleTrack },
};

/** Pre-renders a seamless 8-bar stereo AudioBuffer for the requested track. */
export async function renderTrackBuffer(
  track: CoreMusicTrack,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const cfg = TRACK_CONFIG[track];
  const beat = 60 / cfg.bpm;
  const loopDur = 32 * beat; // 8 bars of 4/4
  const frameCount = Math.floor(loopDur * sampleRate);

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  const offline = new OfflineCtx(2, frameCount, sampleRate);

  // Master track limiter/warmth inside offline render
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 16;
  comp.ratio.value = 4;
  comp.connect(offline.destination);

  const ic: InstrumentCtx = {
    offline,
    dest: comp,
    loopDur,
    noiseBuf: createNoiseBuffer(offline, 1.0),
  };

  cfg.composer(ic, beat);
  return offline.startRendering();
}
