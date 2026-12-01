import type { AudioZone, SceneId, SurfaceType } from '../types/game';

interface ZoneBgmProfile {
  tempoMs: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  filterHz: number;
  notes: readonly number[];
  bassNotes: readonly number[];
  padChord: readonly number[];
  ambFilterHz: number;
  ambLevel: number;
  chimeProb: number;
}

const ZONE_PROFILES: Record<AudioZone, ZoneBgmProfile> = {
  city: {
    tempoMs: 460,
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 1150,
    notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0],
    bassNotes: [130.81, 130.81, 146.83, 164.81],
    padChord: [261.63, 329.63, 392.0],
    ambFilterHz: 420,
    ambLevel: 0.03,
    chimeProb: 0.25,
  },
  cave: {
    tempoMs: 760,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 560,
    notes: [196.0, 233.08, 261.63, 293.66, 233.08, 196.0, 174.61, 220.0],
    bassNotes: [98.0, 98.0, 87.31, 98.0],
    padChord: [196.0, 233.08, 293.66],
    ambFilterHz: 145,
    ambLevel: 0.055,
    chimeProb: 0.4,
  },
  cave_street: {
    tempoMs: 410,
    wave: 'triangle',
    bassWave: 'triangle',
    filterHz: 1280,
    notes: [293.66, 349.23, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23],
    bassNotes: [146.83, 174.61, 196.0, 146.83],
    padChord: [293.66, 349.23, 440.0],
    ambFilterHz: 480,
    ambLevel: 0.036,
    chimeProb: 0.35,
  },
  cave_mall: {
    tempoMs: 380,
    wave: 'sine',
    bassWave: 'triangle',
    filterHz: 1450,
    notes: [329.63, 392.0, 493.88, 523.25, 587.33, 523.25, 493.88, 392.0],
    bassNotes: [164.81, 196.0, 220.0, 196.0],
    padChord: [261.63, 329.63, 493.88],
    ambFilterHz: 540,
    ambLevel: 0.032,
    chimeProb: 0.45,
  },
  backyard: {
    tempoMs: 620,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 880,
    notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66],
    bassNotes: [130.81, 110.0, 116.54, 130.81],
    padChord: [261.63, 329.63, 493.88],
    ambFilterHz: 620,
    ambLevel: 0.028,
    chimeProb: 0.3,
  },
  subway: {
    tempoMs: 490,
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 680,
    notes: [220.0, 261.63, 293.66, 329.63, 261.63, 246.94, 220.0, 196.0],
    bassNotes: [110.0, 110.0, 98.0, 123.47],
    padChord: [220.0, 261.63, 329.63],
    ambFilterHz: 210,
    ambLevel: 0.068,
    chimeProb: 0.2,
  },
  convenience: {
    tempoMs: 430,
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 1180,
    notes: [349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23],
    bassNotes: [174.61, 164.81, 146.83, 130.81],
    padChord: [349.23, 440.0, 523.25],
    ambFilterHz: 340,
    ambLevel: 0.032,
    chimeProb: 0.32,
  },
  hellstone: {
    tempoMs: 680,
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    filterHz: 420,
    notes: [146.83, 155.56, 174.61, 164.81, 146.83, 130.81, 116.54, 130.81],
    bassNotes: [73.42, 73.42, 65.41, 69.3],
    padChord: [146.83, 174.61, 220.0],
    ambFilterHz: 165,
    ambLevel: 0.08,
    chimeProb: 0.14,
  },
  hospital: {
    tempoMs: 700,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 720,
    notes: [220.0, 246.94, 261.63, 329.63, 293.66, 261.63, 246.94, 220.0],
    bassNotes: [110.0, 98.0, 103.83, 110.0],
    padChord: [220.0, 261.63, 329.63],
    ambFilterHz: 190,
    ambLevel: 0.028,
    chimeProb: 0.28,
  },
  platform: {
    tempoMs: 560,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 840,
    notes: [261.63, 293.66, 392.0, 440.0, 392.0, 329.63, 293.66, 246.94],
    bassNotes: [130.81, 146.83, 110.0, 98.0],
    padChord: [261.63, 329.63, 392.0],
    ambFilterHz: 520,
    ambLevel: 0.068,
    chimeProb: 0.25,
  },
  office: {
    tempoMs: 520,
    wave: 'sine',
    bassWave: 'triangle',
    filterHz: 940,
    notes: [293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 246.94],
    bassNotes: [146.83, 146.83, 130.81, 123.47],
    padChord: [293.66, 349.23, 440.0],
    ambFilterHz: 240,
    ambLevel: 0.024,
    chimeProb: 0.18,
  },
  mall: {
    tempoMs: 390,
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 1380,
    notes: [329.63, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0],
    bassNotes: [164.81, 196.0, 174.61, 146.83],
    padChord: [261.63, 329.63, 392.0],
    ambFilterHz: 440,
    ambLevel: 0.038,
    chimeProb: 0.36,
  },
  garage: {
    tempoMs: 540,
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 520,
    notes: [196.0, 220.0, 246.94, 261.63, 246.94, 220.0, 196.0, 164.81],
    bassNotes: [98.0, 98.0, 82.41, 87.31],
    padChord: [196.0, 246.94, 293.66],
    ambFilterHz: 145,
    ambLevel: 0.038,
    chimeProb: 0.15,
  },
  infirmary: {
    tempoMs: 610,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 860,
    notes: [261.63, 329.63, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66],
    bassNotes: [130.81, 130.81, 116.54, 130.81],
    padChord: [261.63, 349.23, 440.0],
    ambFilterHz: 300,
    ambLevel: 0.018,
    chimeProb: 0.24,
  },
  school_bbq: {
    tempoMs: 430,
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 1200,
    notes: [329.63, 392.0, 440.0, 493.88, 523.25, 493.88, 440.0, 392.0],
    bassNotes: [164.81, 146.83, 130.81, 146.83],
    padChord: [261.63, 329.63, 440.0],
    ambFilterHz: 480,
    ambLevel: 0.035,
    chimeProb: 0.3,
  },
  zigzag: {
    tempoMs: 500,
    wave: 'sine',
    bassWave: 'triangle',
    filterHz: 1020,
    notes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 293.66],
    bassNotes: [146.83, 130.81, 116.54, 130.81],
    padChord: [293.66, 392.0, 440.0],
    ambFilterHz: 620,
    ambLevel: 0.032,
    chimeProb: 0.34,
  },
  park_lot: {
    tempoMs: 470,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 1060,
    notes: [261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
    bassNotes: [130.81, 164.81, 146.83, 130.81],
    padChord: [261.63, 329.63, 392.0],
    ambFilterHz: 680,
    ambLevel: 0.036,
    chimeProb: 0.28,
  },
  airport: {
    tempoMs: 510,
    wave: 'triangle',
    bassWave: 'sine',
    filterHz: 960,
    notes: [246.94, 293.66, 369.99, 440.0, 392.0, 329.63, 293.66, 246.94],
    bassNotes: [123.47, 146.83, 110.0, 98.0],
    padChord: [246.94, 329.63, 392.0],
    ambFilterHz: 350,
    ambLevel: 0.045,
    chimeProb: 0.26,
  },
  waterpark: {
    tempoMs: 400,
    wave: 'sine',
    bassWave: 'triangle',
    filterHz: 1320,
    notes: [329.63, 392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0],
    bassNotes: [164.81, 130.81, 146.83, 196.0],
    padChord: [261.63, 329.63, 392.0],
    ambFilterHz: 780,
    ambLevel: 0.052,
    chimeProb: 0.42,
  },
  studio: {
    tempoMs: 560,
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 1080,
    notes: [261.63, 311.13, 392.0, 466.16, 440.0, 392.0, 311.13, 293.66],
    bassNotes: [130.81, 116.54, 103.83, 116.54],
    padChord: [261.63, 311.13, 392.0],
    ambFilterHz: 380,
    ambLevel: 0.02,
    chimeProb: 0.32,
  },
};

export class SoundFX {
  private ctx: AudioContext | null = null;
  private ambGain: GainNode | null = null;
  private ambSrc: AudioBufferSourceNode | null = null;
  private ambFilter: BiquadFilterNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private _pendingZone: AudioZone = 'platform';
  private _lastPlay: Record<string, number> = {};
  private audioOn = true;
  private bgmOn = true;
  private bgmVolume = 0.55;
  private sfxOn = true;
  private sfxVolume = 0.8;
  private bgmTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;

  setAudioOn(on: boolean): void {
    this.audioOn = on;
    this.syncMasterGains();
    if (this._pendingZone) {
      this.setAudioZone(this._pendingZone);
    }
  }

  setBgmOn(on: boolean): void {
    this.bgmOn = on;
    this.syncMasterGains();
    if (on && this.audioOn) {
      this.resume();
    }
  }

  setBgmVolume(vol: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    this.syncMasterGains();
  }

  setSfxOn(on: boolean): void {
    this.sfxOn = on;
    this.syncMasterGains();
  }

  setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.syncMasterGains();
  }

  private syncMasterGains(): void {
    if (!this.ctx) {
      return;
    }
    const now = this.ctx.currentTime;
    const prof = ZONE_PROFILES[this._pendingZone] ?? ZONE_PROFILES.city;
    if (this.bgmGain) {
      const targetBgm = this.audioOn && this.bgmOn ? this.bgmVolume * 0.22 : 0;
      this.bgmGain.gain.setTargetAtTime(targetBgm, now, 0.18);
    }
    if (this.ambGain) {
      const targetAmb = this.audioOn && this.bgmOn ? prof.ambLevel * (0.35 + this.bgmVolume * 0.85) : 0;
      this.ambGain.gain.setTargetAtTime(targetAmb, now, 0.28);
    }
    if (this.sfxGain) {
      const targetSfx = this.audioOn && this.sfxOn ? this.sfxVolume : 0;
      this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.05);
    }
  }

  init(): void {
    if (this.ctx) {
      return;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) {
      return;
    }
    try {
      this.ctx = new AC();

      this.ambGain = this.ctx.createGain();
      this.ambGain.gain.value = 0;
      this.ambFilter = this.ctx.createBiquadFilter();
      this.ambFilter.type = 'lowpass';
      this.ambFilter.frequency.value = 320;
      const buf = this.ctx.createBuffer(
        1,
        this.ctx.sampleRate * 2,
        this.ctx.sampleRate,
      );
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.04 * w) / 1.04;
        d[i] = last * 2.8;
      }
      this.ambSrc = this.ctx.createBufferSource();
      this.ambSrc.buffer = buf;
      this.ambSrc.loop = true;
      this.ambSrc.connect(this.ambFilter);
      this.ambFilter.connect(this.ambGain);
      this.ambGain.connect(this.ctx.destination);
      this.ambSrc.start();

      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 1050;
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0;
      this.bgmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.audioOn && this.sfxOn ? this.sfxVolume : 0;
      this.sfxGain.connect(this.ctx.destination);

      this.nextStepTime = this.ctx.currentTime + 0.08;
      if (this.bgmTimer === null) {
        this.bgmTimer = window.setInterval(() => this.scheduleBgmTick(), 120);
      }

      this.setAudioZone(this._pendingZone);
      this.syncMasterGains();
    } catch {
      this.ctx = null;
    }
  }

  private scheduleBgmNote(
    freq: number,
    startTime: number,
    durSec: number,
    wave: OscillatorType,
    peakGain: number,
  ): void {
    if (!this.ctx || !this.bgmFilter) {
      return;
    }
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);
    const attack = Math.min(0.06, durSec * 0.25);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);
    osc.connect(env);
    env.connect(this.bgmFilter);
    osc.start(startTime);
    osc.stop(startTime + durSec + 0.03);
  }

  private scheduleBgmTick(): void {
    if (!this.ctx || !this.bgmGain || !this.bgmFilter || !this.audioOn || !this.bgmOn) {
      return;
    }
    if (this.ctx.state !== 'running') {
      return;
    }
    const prof = ZONE_PROFILES[this._pendingZone] ?? ZONE_PROFILES.city;
    const now = this.ctx.currentTime;
    if (this.nextStepTime < now - 0.5) {
      this.nextStepTime = now + 0.05;
    }
    const stepSec = prof.tempoMs / 1000;
    while (this.nextStepTime < now + 0.42) {
      const idx = this.stepIndex++;
      const note = prof.notes[idx % prof.notes.length];
      this.scheduleBgmNote(note, this.nextStepTime, stepSec * 1.35, prof.wave, 0.22);

      if (idx % 2 === 0) {
        const bass = prof.bassNotes[Math.floor(idx / 2) % prof.bassNotes.length];
        this.scheduleBgmNote(bass, this.nextStepTime, stepSec * 1.9, prof.bassWave, 0.19);
      }

      if (idx % 4 === 0) {
        for (const pFreq of prof.padChord) {
          this.scheduleBgmNote(pFreq, this.nextStepTime, stepSec * 3.8, 'sine', 0.075);
        }
      }

      if (idx % 4 === 2 && ((idx * 17) % 100) / 100 < prof.chimeProb) {
        this.scheduleBgmNote(note * 2, this.nextStepTime + stepSec * 0.25, stepSec * 0.9, 'sine', 0.065);
      }

      this.nextStepTime += stepSec;
    }
  }

  resume(): void {
    if (!this.audioOn) {
      return;
    }
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.syncMasterGains();
  }

  setAmbient(sceneId: SceneId | 'city'): void {
    this.setAudioZone(sceneId);
  }

  setAudioZone(zone: AudioZone): void {
    const zoneChanged = this._pendingZone !== zone;
    this._pendingZone = zone;
    if (this.audioOn && !this.ctx) {
      this.init();
    }
    if (this.audioOn && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.ctx || !this.ambGain || !this.ambFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    const prof = ZONE_PROFILES[zone] ?? ZONE_PROFILES.city;
    this.ambFilter.frequency.setTargetAtTime(prof.ambFilterHz, now, 0.35);
    if (this.bgmFilter) {
      this.bgmFilter.frequency.setTargetAtTime(prof.filterHz, now, 0.35);
    }
    if (zoneChanged && this.bgmGain && this.audioOn && this.bgmOn) {
      this.bgmGain.gain.setTargetAtTime(0.01, now, 0.08);
      this.bgmGain.gain.setTargetAtTime(this.bgmVolume * 0.22, now + 0.14, 0.24);
    }
    this.syncMasterGains();
  }

  step(surface: SurfaceType): void {
    if (!this.audioOn || !this.sfxOn || !this.ctx || !this.sfxGain) {
      return;
    }
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    let freq = 110;
    let dur = 0.07;
    let vol = 0.06;
    let cut = 550;
    if (surface === 'wood') {
      freq = 150;
      dur = 0.08;
      vol = 0.08;
    } else if (surface === 'metal') {
      freq = 240;
      dur = 0.09;
      vol = 0.06;
    } else if (surface === 'water') {
      freq = 420;
      dur = 0.11;
      vol = 0.05;
      cut = 1200;
    } else if (surface === 'grass') {
      freq = 85;
      dur = 0.06;
      vol = 0.035;
    } else if (surface === 'carpet') {
      freq = 70;
      dur = 0.055;
      vol = 0.025;
      cut = 260;
    } else if (surface === 'dirt') {
      freq = 92;
      dur = 0.07;
      vol = 0.045;
      cut = 380;
    } else if (surface === 'marble') {
      freq = 165;
      dur = 0.05;
      vol = 0.03;
      cut = 720;
    }
    o.type = surface === 'water' ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(freq * (0.92 + Math.random() * 0.16), t);
    o.frequency.exponentialRampToValueAtTime(40, t + dur);
    f.type = 'lowpass';
    f.frequency.value = cut;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + dur);
  }

  play(type: string): void {
    if (!this.audioOn || !this.sfxOn) {
      return;
    }
    const nowMs = performance.now();
    if (this._lastPlay[type] && nowMs - this._lastPlay[type] < 140) {
      return;
    }
    this._lastPlay[type] = nowMs;
    this.resume();
    if (!this.ctx || !this.sfxGain) {
      return;
    }
    const ctx = this.ctx;
    const out = this.sfxGain;
    const t = ctx.currentTime;
    const tone = (
      freq: number,
      dur: number,
      tp: OscillatorType = 'sine',
      vol = 0.08,
      slide: number | null = null,
    ) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = tp;
      o.frequency.setValueAtTime(freq, t);
      if (slide) {
        o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      }
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + dur);
    };
    if (type === 'switch') {
      tone(680, 0.06, 'square', 0.04, 420);
    } else if (type === 'bell') {
      tone(1320, 0.45, 'sine', 0.09);
      window.setTimeout(() => tone(1980, 0.35, 'sine', 0.04), 20);
    } else if (type === 'chime') {
      tone(880, 0.28, 'sine', 0.07);
      window.setTimeout(() => tone(1108, 0.35, 'sine', 0.06), 110);
    } else if (type === 'paper') {
      tone(340, 0.09, 'triangle', 0.04, 520);
    } else if (type === 'door') {
      tone(95, 0.35, 'sawtooth', 0.05, 58);
    } else if (type === 'splash') {
      tone(280, 0.22, 'sine', 0.08, 740);
    } else if (type === 'collect') {
      tone(587, 0.12, 'sine', 0.07);
      window.setTimeout(() => tone(880, 0.24, 'sine', 0.08), 90);
    } else if (type === 'wood') {
      tone(190, 0.11, 'triangle', 0.09, 110);
    } else if (type === 'train') {
      tone(72, 0.7, 'sawtooth', 0.06, 64);
    } else if (type === 'sizzle') {
      tone(920, 0.18, 'sawtooth', 0.03, 400);
    } else if (type === 'paint') {
      tone(310, 0.08, 'sine', 0.04, 220);
    } else if (type === 'cat') {
      tone(520, 0.22, 'sine', 0.05, 680);
    } else if (type === 'click') {
      tone(1040, 0.04, 'sine', 0.05, 760);
    } else if (type === 'ignition' || type === 'ignition_truck') {
      tone(64, 0.26, 'sawtooth', 0.07, 118);
      window.setTimeout(() => tone(92, 0.22, 'triangle', 0.05, 74), 120);
    } else if (type === 'ignition_coupe') {
      tone(115, 0.16, 'sawtooth', 0.065, 290);
      window.setTimeout(() => tone(190, 0.24, 'sawtooth', 0.055, 138), 95);
    } else if (type === 'ignition_offroad') {
      tone(52, 0.28, 'sawtooth', 0.08, 108);
      tone(78, 0.28, 'triangle', 0.05, 140);
      window.setTimeout(() => tone(86, 0.2, 'sawtooth', 0.045, 68), 130);
    } else if (type === 'horn' || type === 'horn_truck') {
      tone(215, 0.28, 'sawtooth', 0.055);
      tone(272, 0.28, 'sawtooth', 0.045);
    } else if (type === 'horn_coupe') {
      tone(415, 0.22, 'triangle', 0.05);
      tone(523, 0.22, 'sine', 0.045);
    } else if (type === 'horn_offroad') {
      tone(265, 0.26, 'sawtooth', 0.055);
      tone(334, 0.26, 'triangle', 0.045);
    } else if (type === 'crash') {
      tone(145, 0.26, 'sawtooth', 0.11, 46);
      tone(420, 0.18, 'square', 0.065, 160);
      window.setTimeout(() => tone(92, 0.24, 'triangle', 0.09, 38), 70);
    } else {
      tone(460, 0.1, 'sine', 0.06);
    }
  }

  dispose(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    try {
      this.ambSrc?.stop();
      this.ctx?.close();
    } catch {
    }
    this.ctx = null;
    this.ambSrc = null;
    this.ambGain = null;
    this.ambFilter = null;
    this.bgmGain = null;
    this.bgmFilter = null;
    this.sfxGain = null;
  }
}
