/**
 * Teenage Engineering style Lightweight Field Audio Engine
 * Instantaneous, responsive audio synthesis for each chapter of the manual
 */

class FieldAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  public isMuted: boolean = false;
  public volume: number = 0.4;

  public async init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.01);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.01);
    }
  }

  /**
   * Stage 1: Single air pressure impulse click
   */
  public triggerImpulse(strength: number = 0.8) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.12);

    gain.gain.setValueAtTime(strength * 0.7, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.13);
  }

  /**
   * Stage 2 & 4: Sustained Tone Generator with live pitch & amplitude
   */
  private sustainedOsc: OscillatorNode | null = null;
  private sustainedGain: GainNode | null = null;

  public startSustainedTone(freq: number, type: OscillatorType = 'sine') {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    this.stopSustainedTone();

    const t = this.ctx.currentTime;
    this.sustainedOsc = this.ctx.createOscillator();
    this.sustainedGain = this.ctx.createGain();

    this.sustainedOsc.type = type;
    this.sustainedOsc.frequency.setValueAtTime(freq, t);

    this.sustainedGain.gain.setValueAtTime(0.001, t);
    this.sustainedGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.4, t + 0.04);

    this.sustainedOsc.connect(this.sustainedGain);
    this.sustainedGain.connect(this.masterGain);

    this.sustainedOsc.start(t);
  }

  public updateSustainedTone(freq: number, amp: number = 0.4) {
    if (!this.ctx || !this.sustainedOsc || !this.sustainedGain) return;
    const t = this.ctx.currentTime;
    this.sustainedOsc.frequency.setTargetAtTime(freq, t, 0.02);
    if (!this.isMuted) {
      this.sustainedGain.gain.setTargetAtTime(amp, t, 0.02);
    }
  }

  public stopSustainedTone() {
    if (!this.ctx || !this.sustainedOsc || !this.sustainedGain) return;
    const t = this.ctx.currentTime;
    this.sustainedGain.gain.linearRampToValueAtTime(0.0001, t + 0.04);
    const osc = this.sustainedOsc;
    setTimeout(() => {
      try {
        osc.stop();
        osc.disconnect();
      } catch { /* ignore */ }
    }, 50);
    this.sustainedOsc = null;
    this.sustainedGain = null;
  }

  /**
   * Stage 5: Envelope Note Trigger (ADSR)
   */
  public triggerEnvelopeNote(
    freq: number = 220,
    attack: number = 0.05,
    decay: number = 0.2,
    sustain: number = 0.4,
    release: number = 0.3,
    holdDuration: number = 0.4
  ) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);

    // Filter to warm it up
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);

    // ADSR curve
    gain.gain.setValueAtTime(0.0001, t);
    // Attack
    gain.gain.linearRampToValueAtTime(0.6, t + attack);
    // Decay to sustain
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, sustain * 0.6), t + attack + decay);

    // Gate Off / Release
    const releaseStart = t + attack + decay + holdDuration;
    gain.gain.setValueAtTime(Math.max(0.001, sustain * 0.6), releaseStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, releaseStart + release);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(releaseStart + release + 0.05);
  }

  /**
   * Stage 6: Prophet-5 Hard Sync note
   */
  public triggerProphetSync(
    masterFreq: number = 130.81,
    slaveFreq: number = 392.4,
    syncEnabled: boolean = true,
    duration: number = 0.8
  ) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let mPhase = 0;
    let sPhase = 0;
    const mInc = masterFreq / sampleRate;
    const sInc = slaveFreq / sampleRate;

    for (let i = 0; i < bufferSize; i++) {
      mPhase += mInc;
      if (mPhase >= 1.0) {
        mPhase -= 1.0;
        if (syncEnabled) {
          // Hard Sync: Slave reset to 0 immediately
          sPhase = 0;
        }
      }

      sPhase += sInc;
      if (sPhase >= 1.0) sPhase -= 1.0;

      // Sawtooth wave
      const env = Math.exp((-i / bufferSize) * 3);
      data[i] = (sPhase * 2 - 1) * 0.5 * env;
    }

    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.masterGain);
    node.start();
  }

  /**
   * Stage 7: FM Chowning Modulation Note
   */
  public triggerFM(
    carrierFreq: number = 220,
    modFreq: number = 440,
    modIndex: number = 2.5,
    duration: number = 1.0
  ) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    const carrier = this.ctx.createOscillator();
    const modulator = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const ampGain = this.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(carrierFreq, t);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(modFreq, t);

    const deltaF = modIndex * modFreq;
    modGain.gain.setValueAtTime(deltaF, t);
    // Envelope on modulation index creates characteristic FM decay (like a real chime)
    modGain.gain.exponentialRampToValueAtTime(Math.max(1, deltaF * 0.05), t + duration);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    ampGain.gain.setValueAtTime(0.5, t);
    ampGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    carrier.connect(ampGain);
    ampGain.connect(this.masterGain);

    modulator.start(t);
    carrier.start(t);

    modulator.stop(t + duration + 0.05);
    carrier.stop(t + duration + 0.05);
  }

  /**
   * Stage 8: Buchla Wavefolded note
   */
  public triggerBuchlaFold(freq: number = 146.83, folds: number = 3.5, duration: number = 0.8) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let phase = 0;
    const inc = freq / sampleRate;

    for (let i = 0; i < bufferSize; i++) {
      phase += inc;
      if (phase >= 1.0) phase -= 1.0;

      const env = Math.exp((-i / bufferSize) * 2.5);
      const activeFolds = Math.max(0.5, folds * env);
      let v = Math.sin(phase * 2 * Math.PI) * activeFolds;

      // Buchla wavefolding loop
      for (let f = 0; f < 4; f++) {
        if (abs(v) > 1.0) {
          if (v > 1.0) v = 2.0 - v;
          else if (v < -1.0) v = -2.0 - v;
        }
      }

      data[i] = v * 0.45 * env;
    }

    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.masterGain);
    node.start();
  }

  /**
   * Ring Modulation: Pure 4-quadrant carrier-free multiplication
   */
  public triggerRingMod(f1: number = 220, f2: number = 311.13, duration: number = 0.8) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let p1 = 0;
    let p2 = 0;
    const inc1 = (f1 * 2 * Math.PI) / sampleRate;
    const inc2 = (f2 * 2 * Math.PI) / sampleRate;

    for (let i = 0; i < bufferSize; i++) {
      p1 += inc1;
      p2 += inc2;
      const env = Math.exp((-i / bufferSize) * 2.5);
      // Ring modulation: s1 * s2 = 0.5 * (cos(w1 - w2) - cos(w1 + w2))
      data[i] = Math.sin(p1) * Math.sin(p2) * 0.5 * env;
    }

    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.masterGain);
    node.start();
  }

  /**
   * Additive Fourier Harmonic partials sum
   */
  public triggerHarmonics(fundamental: number = 130.81, amps: number[] = [1, 0.5, 0.33, 0.25], duration: number = 0.8) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    amps.forEach((amp, idx) => {
      if (amp <= 0.001 || !this.ctx || !this.masterGain) return;
      const n = idx + 1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * n, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime((amp / amps.length) * 0.6, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + duration + 0.05);
    });
  }

  /**
   * Pulse Width Modulation (PWM) audio trigger
   */
  public triggerPWM(freq: number = 164.81, duty: number = 0.5, duration: number = 0.8) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let phase = 0;
    const inc = freq / sampleRate;

    for (let i = 0; i < bufferSize; i++) {
      phase += inc;
      if (phase >= 1.0) phase -= 1.0;
      const env = Math.exp((-i / bufferSize) * 2.5);
      const val = phase < duty ? 1.0 : -1.0;
      data[i] = val * 0.35 * env;
    }

    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.masterGain);
    node.start();
  }

  /**
   * Wavetable continuous scan
   */
  public triggerWavetable(freq: number = 146.83, tablePos: number = 0.5, duration: number = 0.8) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let phase = 0;
    const inc = freq / sampleRate;

    for (let i = 0; i < bufferSize; i++) {
      phase += inc;
      if (phase >= 1.0) phase -= 1.0;
      const env = Math.exp((-i / bufferSize) * 2.2);

      // Morph between Sine (pos 0), Saw (pos 0.5) and Formant Vocal Pulse (pos 1.0)
      const sine = Math.sin(phase * 2 * Math.PI);
      const saw = 2 * phase - 1;
      const pulse = Math.sin(phase * 2 * Math.PI * 4) * Math.sin(phase * Math.PI);

      let val = 0;
      if (tablePos < 0.5) {
        const mix = tablePos * 2;
        val = (1 - mix) * sine + mix * saw;
      } else {
        const mix = (tablePos - 0.5) * 2;
        val = (1 - mix) * saw + mix * pulse;
      }

      data[i] = val * 0.4 * env;
    }

    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.masterGain);
    node.start();
  }

  /**
   * Buchla 292 Low-Pass Gate: Vactrol photoresistive natural bongo decay
   */
  public triggerLPG(freq: number = 110, decayMs: number = 180) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    // Vactrol simultaneously closes filter cutoff and amplifier gain with photochemical lag
    const decaySec = decayMs / 1000;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, t);
    filter.frequency.exponentialRampToValueAtTime(100, t + decaySec);

    gain.gain.setValueAtTime(0.7, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decaySec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + decaySec + 0.05);
  }

  /**
   * Granular cloud burst with micro-grains & Hann envelope
   */
  public triggerGranularBurst(baseFreq: number = 220, grainDurationMs: number = 35, count: number = 12) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    for (let i = 0; i < count; i++) {
      const delay = (i * 0.035) + (Math.random() * 0.02 - 0.01);
      const t = this.ctx.currentTime + Math.max(0, delay);
      const grainDur = (grainDurationMs / 1000) * (0.8 + Math.random() * 0.4);
      const jitterFreq = baseFreq * (1 + (Math.random() * 0.3 - 0.15));

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(jitterFreq, t);

      // Hann window: 0.5 * (1 - cos(2*pi*t / T))
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.25, t + grainDur * 0.5);
      gain.gain.linearRampToValueAtTime(0.0001, t + grainDur);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + grainDur + 0.02);
    }
  }

  /**
   * Analog RC Relaxation Sawtooth Generator
   */
  public triggerRCCharging(freq: number = 130.81, duration: number = 0.6) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let vCap = 0;
    const iConst = 0.001;
    const cVal = 1e-7;
    const vThreshold = 1.0;
    const dt = 1 / sampleRate;
    const periodSamples = sampleRate / freq;

    for (let i = 0; i < bufferSize; i++) {
      // Linear ramp dV = (I/C) * dt
      vCap += (vThreshold / periodSamples);
      if (vCap >= vThreshold) {
        // Schmitt trigger flyback discharge to 0
        vCap = 0;
      }
      const env = Math.exp((-i / bufferSize) * 2.0);
      data[i] = (vCap * 2 - 1) * 0.4 * env;
    }

    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.masterGain);
    node.start();
  }
}

function abs(n: number) {
  return Math.abs(n);
}

export const fieldAudio = new FieldAudioEngine();
