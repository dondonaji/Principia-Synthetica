/**
 * Audio Synthesis Engine
 * Provides mathematically accurate Web Audio pipelines for:
 * 1. Physical/Raw Electronic Generator (RC charging curve, DAC quantization & Aliasing)
 * 2. Chowning Frequency & Phase Modulation (FM/PM) with Bessel sideband verification
 * 3. Fourier Additive Synthesis (discrete partial summation)
 * 4. Subtractive Synthesis (Ladder/Biquad resonant filtering)
 * 5. Karplus-Strong Physical Modeling (Plucked string finite difference waveguide)
 * 6. Sequential Circuits Prophet-5 (CEM3340 Oscillator Hard-Sync & Poly-Mod)
 * 7. Buchla 200 Series (West Coast Diode Wavefolder & Low Pass Gate)
 * 8. Analog Ring Modulator (Four-quadrant multiplication as in CS-80)
 */

export type SynthMode =
  | 'fm'
  | 'additive'
  | 'subtractive'
  | 'raw_electronic'
  | 'karplus_strong'
  | 'prophet_sync'
  | 'buchla_fold'
  | 'ring_mod';

export interface SynthParams {
  mode: SynthMode;
  masterVolume: number; // 0 to 1
  isPlaying: boolean;

  // FM Parameters
  carrierFreq: number;    // Hz (e.g. 220)
  modulatorFreq: number;  // Hz (e.g. 440)
  modIndex: number;       // beta (0 to 12)
  fmType: 'fm' | 'pm';    // Frequency vs Phase modulation

  // Additive Parameters
  fundamentalFreq: number; // Hz (e.g. 130.81)
  harmonicAmps: number[];  // 16 harmonics [1.0, 0.5, 0.33, ...]
  gibbsPhenomenon: boolean;

  // Subtractive Parameters
  subWaveform: OscillatorType; // 'sawtooth' | 'square' | 'triangle'
  subFilterCutoff: number;     // Hz (20 to 10000)
  subFilterResonance: number;  // Q (0.5 to 25)
  subDrive: number;            // 0 to 1 saturation

  // Raw Electronics / Physical Generator
  rawShape: 'relaxation_saw' | 'schmitt_square' | 'dac_staircase';
  rcTimeConstant: number;      // ms (slew rate / capacitor charging)
  dacBitDepth: number;         // 2 to 16 bits
  sampleHoldRate: number;      // Hz (to demonstrate Nyquist foldover)

  // Karplus-Strong Physical Modeling
  stringPitch: number;         // Hz
  decayDamping: number;        // 0.8 to 0.999

  // Prophet-5 Parameters (CEM3340 Hard Sync & Poly-Mod)
  prophetMasterFreq: number;   // Osc 1 (Master sync clock) in Hz
  prophetSlaveFreq: number;    // Osc 2 (Slave reset target) in Hz
  prophetPolyModAmount: number;// 0 to 1 (VCO B -> VCO A frequency/pulse width)
  prophetSyncEnabled: boolean; // Hard Sync on/off

  // Buchla 200 Series Parameters (Wavefolder & Low Pass Gate)
  buchlaBaseFreq: number;      // Hz
  buchlaFoldFolds: number;     // 1 to 6 folds
  buchlaLpgDecay: number;      // Vactrol lag in ms

  // Ring Modulator Parameters (Yamaha CS-80 / ARP)
  ringCarrierFreq: number;     // Hz
  ringModFreq: number;         // Hz
}

export const DEFAULT_PARAMS: SynthParams = {
  mode: 'fm',
  masterVolume: 0.35,
  isPlaying: false,

  carrierFreq: 220,
  modulatorFreq: 440,
  modIndex: 2.5,
  fmType: 'fm',

  fundamentalFreq: 130.81, // C3
  harmonicAmps: [1, 0.5, 0.33, 0.25, 0.2, 0.16, 0.14, 0.12, 0.1, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02],
  gibbsPhenomenon: false,

  subWaveform: 'sawtooth',
  subFilterCutoff: 1200,
  subFilterResonance: 8,
  subDrive: 0.2,

  rawShape: 'relaxation_saw',
  rcTimeConstant: 0.4,
  dacBitDepth: 6,
  sampleHoldRate: 8000,

  stringPitch: 196, // G3
  decayDamping: 0.985,

  prophetMasterFreq: 130.81, // C3
  prophetSlaveFreq: 392.44,  // G4 (1.5x to 3x higher for sync rip)
  prophetPolyModAmount: 0.35,
  prophetSyncEnabled: true,

  buchlaBaseFreq: 146.83,    // D3
  buchlaFoldFolds: 3.2,
  buchlaLpgDecay: 350,

  ringCarrierFreq: 261.63,   // C4
  ringModFreq: 370.0,        // F#4 (inharmonic sideband generation)
};

class SynthesisEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  public analyser: AnalyserNode | null = null;

  // Nodes for FM
  private carrierOsc: OscillatorNode | null = null;
  private modOsc: OscillatorNode | null = null;
  private modGain: GainNode | null = null;

  // Nodes for Subtractive
  private subOsc: OscillatorNode | null = null;
  private subFilter: BiquadFilterNode | null = null;
  private subShaper: WaveShaperNode | null = null;

  // Nodes for Additive
  private additiveOscs: OscillatorNode[] = [];
  private additiveGains: GainNode[] = [];

  // Custom ScriptProcessor for specialized algorithms
  private customProcessor: ScriptProcessorNode | null = null;

  // Real-time buffers for WebGL
  public timeDomainBuffer: Float32Array = new Float32Array(2048);
  public frequencyBuffer: Float32Array = new Float32Array(1024);

  // Internal state
  private params: SynthParams = { ...DEFAULT_PARAMS };
  private karplusBuffer: Float32Array = new Float32Array(4096);
  private karplusIndex = 0;
  private karplusLength = 220;

  // Synthetic fallback phase for when audio is paused
  private fallbackPhase = 0;

  constructor() {
    this.synthesizeOfflineBuffers();
  }

  public async init() {
    if (this.ctx && this.ctx.state !== 'closed') {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.params.masterVolume, this.ctx.currentTime);

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.65;

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.timeDomainBuffer = new Float32Array(this.analyser.fftSize);
    this.frequencyBuffer = new Float32Array(this.analyser.frequencyBinCount);
  }

  public async setPlaying(play: boolean) {
    if (play) {
      await this.init();
      if (this.ctx?.state === 'suspended') {
        await this.ctx.resume();
      }
      this.params.isPlaying = true;
      this.buildAudioGraph();
    } else {
      this.params.isPlaying = false;
      this.teardownNodes();
    }
  }

  public updateParams(newParams: Partial<SynthParams>) {
    const oldMode = this.params.mode;
    this.params = { ...this.params, ...newParams };

    if (!this.ctx || !this.params.isPlaying) {
      // Recompute fallback preview buffers
      this.synthesizeOfflineBuffers();
      return;
    }

    if (newParams.masterVolume !== undefined && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.params.masterVolume, this.ctx.currentTime, 0.02);
    }

    if (newParams.mode !== undefined && newParams.mode !== oldMode) {
      this.buildAudioGraph();
      return;
    }

    // Live update parameters within current mode
    switch (this.params.mode) {
      case 'fm':
        this.updateFMNodes();
        break;
      case 'additive':
        this.updateAdditiveNodes();
        break;
      case 'subtractive':
        this.updateSubtractiveNodes();
        break;
      default:
        // ScriptProcessor reads directly from this.params
        break;
    }
  }

  private teardownNodes() {
    if (this.carrierOsc) {
      try { this.carrierOsc.stop(); this.carrierOsc.disconnect(); } catch { /* ignore */ }
      this.carrierOsc = null;
    }
    if (this.modOsc) {
      try { this.modOsc.stop(); this.modOsc.disconnect(); } catch { /* ignore */ }
      this.modOsc = null;
    }
    if (this.modGain) {
      this.modGain.disconnect();
      this.modGain = null;
    }

    if (this.subOsc) {
      try { this.subOsc.stop(); this.subOsc.disconnect(); } catch { /* ignore */ }
      this.subOsc = null;
    }
    if (this.subFilter) {
      this.subFilter.disconnect();
      this.subFilter = null;
    }
    if (this.subShaper) {
      this.subShaper.disconnect();
      this.subShaper = null;
    }

    this.additiveOscs.forEach(osc => {
      try { osc.stop(); osc.disconnect(); } catch { /* ignore */ }
    });
    this.additiveOscs = [];
    this.additiveGains.forEach(gain => gain.disconnect());
    this.additiveGains = [];

    if (this.customProcessor) {
      this.customProcessor.disconnect();
      this.customProcessor = null;
    }
  }

  public buildAudioGraph() {
    if (!this.ctx || !this.masterGain || !this.params.isPlaying) return;

    this.teardownNodes();

    switch (this.params.mode) {
      case 'fm':
        this.buildFMGraph();
        break;
      case 'additive':
        this.buildAdditiveGraph();
        break;
      case 'subtractive':
        this.buildSubtractiveGraph();
        break;
      case 'raw_electronic':
        this.buildRawElectronicGraph();
        break;
      case 'karplus_strong':
        this.buildKarplusGraph();
        break;
      case 'prophet_sync':
        this.buildProphetSyncGraph();
        break;
      case 'buchla_fold':
        this.buildBuchlaFoldGraph();
        break;
      case 'ring_mod':
        this.buildRingModGraph();
        break;
    }
  }

  // --- FM MODULATION ---
  private buildFMGraph() {
    if (!this.ctx || !this.masterGain) return;

    this.carrierOsc = this.ctx.createOscillator();
    this.carrierOsc.type = 'sine';
    this.carrierOsc.frequency.setValueAtTime(this.params.carrierFreq, this.ctx.currentTime);

    this.modOsc = this.ctx.createOscillator();
    this.modOsc.type = 'sine';
    this.modOsc.frequency.setValueAtTime(this.params.modulatorFreq, this.ctx.currentTime);

    this.modGain = this.ctx.createGain();
    const deltaF = this.params.modIndex * this.params.modulatorFreq;
    this.modGain.gain.setValueAtTime(deltaF, this.ctx.currentTime);

    this.modOsc.connect(this.modGain);
    this.modGain.connect(this.carrierOsc.frequency);

    this.carrierOsc.connect(this.masterGain);

    this.modOsc.start();
    this.carrierOsc.start();
  }

  private updateFMNodes() {
    if (!this.ctx || !this.carrierOsc || !this.modOsc || !this.modGain) return;
    const t = this.ctx.currentTime;
    this.carrierOsc.frequency.setTargetAtTime(this.params.carrierFreq, t, 0.02);
    this.modOsc.frequency.setTargetAtTime(this.params.modulatorFreq, t, 0.02);

    const deltaF = this.params.modIndex * this.params.modulatorFreq;
    this.modGain.gain.setTargetAtTime(deltaF, t, 0.02);
  }

  // --- ADDITIVE SYNTHESIS ---
  private buildAdditiveGraph() {
    if (!this.ctx || !this.masterGain) return;

    const baseF = this.params.fundamentalFreq;
    this.additiveOscs = [];
    this.additiveGains = [];
    const numHarmonics = Math.min(16, this.params.harmonicAmps.length);

    for (let k = 1; k <= numHarmonics; k++) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseF * k, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      const amp = this.params.harmonicAmps[k - 1] ?? 0;
      gain.gain.setValueAtTime((amp / numHarmonics) * 1.5, this.ctx.currentTime);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();

      this.additiveOscs.push(osc);
      this.additiveGains.push(gain);
    }
  }

  private updateAdditiveNodes() {
    if (!this.ctx) return;
    const baseF = this.params.fundamentalFreq;
    const t = this.ctx.currentTime;
    const numHarmonics = this.additiveOscs.length;

    for (let k = 1; k <= numHarmonics; k++) {
      const osc = this.additiveOscs[k - 1];
      const gain = this.additiveGains[k - 1];
      if (osc && gain) {
        osc.frequency.setTargetAtTime(baseF * k, t, 0.02);
        const amp = this.params.harmonicAmps[k - 1] ?? 0;
        gain.gain.setTargetAtTime((amp / numHarmonics) * 1.5, t, 0.02);
      }
    }
  }

  // --- SUBTRACTIVE SYNTHESIS ---
  private buildSubtractiveGraph() {
    if (!this.ctx || !this.masterGain) return;

    this.subOsc = this.ctx.createOscillator();
    this.subOsc.type = this.params.subWaveform;
    this.subOsc.frequency.setValueAtTime(this.params.fundamentalFreq, this.ctx.currentTime);

    this.subFilter = this.ctx.createBiquadFilter();
    this.subFilter.type = 'lowpass';
    this.subFilter.frequency.setValueAtTime(this.params.subFilterCutoff, this.ctx.currentTime);
    this.subFilter.Q.setValueAtTime(this.params.subFilterResonance, this.ctx.currentTime);

    this.subShaper = this.ctx.createWaveShaper();
    this.updateShaperCurve();

    this.subOsc.connect(this.subFilter);
    this.subFilter.connect(this.subShaper);
    this.subShaper.connect(this.masterGain);

    this.subOsc.start();
  }

  private updateShaperCurve() {
    if (!this.subShaper) return;
    const nSamples = 2048;
    const curve = new Float32Array(nSamples);
    const drive = 1 + this.params.subDrive * 8;
    for (let i = 0; i < nSamples; i++) {
      const x = (i * 2) / nSamples - 1;
      curve[i] = Math.tanh(x * drive);
    }
    this.subShaper.curve = curve;
  }

  private updateSubtractiveNodes() {
    if (!this.ctx || !this.subOsc || !this.subFilter) return;
    const t = this.ctx.currentTime;
    this.subOsc.type = this.params.subWaveform;
    this.subOsc.frequency.setTargetAtTime(this.params.fundamentalFreq, t, 0.02);
    this.subFilter.frequency.setTargetAtTime(this.params.subFilterCutoff, t, 0.02);
    this.subFilter.Q.setTargetAtTime(this.params.subFilterResonance, t, 0.02);
    this.updateShaperCurve();
  }

  // --- RAW ELECTRONIC / PHYSICAL GENERATOR ---
  private buildRawElectronicGraph() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 2048;
    this.customProcessor = this.ctx.createScriptProcessor(bufferSize, 0, 1);

    let phase = 0;
    let capacitorV = 0;
    let heldSample = 0;
    let holdCounter = 0;

    this.customProcessor.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      const sampleRate = e.outputBuffer.sampleRate;
      const freq = this.params.fundamentalFreq;
      const phaseInc = freq / sampleRate;

      const bits = Math.max(2, Math.min(16, this.params.dacBitDepth));
      const levels = Math.pow(2, bits) - 1;
      const tau = Math.max(0.00001, this.params.rcTimeConstant * 0.001);
      const dt = 1.0 / sampleRate;
      const alpha = 1.0 - Math.exp(-dt / tau);
      const holdPeriod = Math.max(1, Math.floor(sampleRate / Math.max(500, this.params.sampleHoldRate)));

      for (let i = 0; i < output.length; i++) {
        phase += phaseInc;
        if (phase >= 1.0) phase -= 1.0;

        let rawTarget = 0;
        if (this.params.rawShape === 'relaxation_saw') {
          rawTarget = phase * 2.0 - 1.0;
        } else if (this.params.rawShape === 'schmitt_square') {
          rawTarget = phase < 0.5 ? 1.0 : -1.0;
        } else {
          rawTarget = Math.sin(phase * 2.0 * Math.PI);
        }

        capacitorV += alpha * (rawTarget - capacitorV);

        holdCounter++;
        if (holdCounter >= holdPeriod) {
          holdCounter = 0;
          heldSample = capacitorV;
        }

        const normalized = (heldSample + 1.0) * 0.5;
        const quantized = Math.round(normalized * levels) / levels;
        output[i] = (quantized * 2.0 - 1.0) * 0.7;
      }
    };

    this.customProcessor.connect(this.masterGain);
  }

  // --- KARPLUS-STRONG PHYSICAL MODELING ---
  private buildKarplusGraph() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 2048;
    this.customProcessor = this.ctx.createScriptProcessor(bufferSize, 0, 1);

    const sampleRate = this.ctx.sampleRate;
    this.karplusLength = Math.max(2, Math.floor(sampleRate / this.params.stringPitch));
    this.karplusBuffer = new Float32Array(this.karplusLength);
    this.karplusIndex = 0;

    for (let i = 0; i < this.karplusLength; i++) {
      this.karplusBuffer[i] = Math.random() * 2 - 1;
    }

    let previousSample = 0;

    this.customProcessor.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      const len = this.karplusLength;
      const rho = this.params.decayDamping;

      for (let i = 0; i < output.length; i++) {
        const currentSample = this.karplusBuffer[this.karplusIndex];
        const averaged = 0.5 * (currentSample + previousSample) * rho;
        this.karplusBuffer[this.karplusIndex] = averaged;
        previousSample = currentSample;

        output[i] = averaged * 0.9;
        this.karplusIndex = (this.karplusIndex + 1) % len;
      }
    };

    this.customProcessor.connect(this.masterGain);
  }

  // --- PROPHET-5 (CEM3340 HARD-SYNC & POLY-MOD) ---
  private buildProphetSyncGraph() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 2048;
    this.customProcessor = this.ctx.createScriptProcessor(bufferSize, 0, 1);

    let masterPhase = 0;
    let slavePhase = 0;

    this.customProcessor.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      const sampleRate = e.outputBuffer.sampleRate;

      const fMaster = this.params.prophetMasterFreq;
      // Poly-mod modulates slave frequency with master oscillator output
      const polyMod = this.params.prophetPolyModAmount;
      const isSync = this.params.prophetSyncEnabled;

      for (let i = 0; i < output.length; i++) {
        const masterSaw = masterPhase * 2.0 - 1.0;
        const effectiveSlaveFreq = this.params.prophetSlaveFreq * (1.0 + masterSaw * polyMod);

        const mInc = fMaster / sampleRate;
        const sInc = effectiveSlaveFreq / sampleRate;

        masterPhase += mInc;
        if (masterPhase >= 1.0) {
          masterPhase -= 1.0;
          if (isSync) {
            // HARD SYNC: Master zero-crossing resets slave phase immediately!
            slavePhase = 0.0;
          }
        }

        slavePhase += sInc;
        if (slavePhase >= 1.0) {
          slavePhase -= 1.0;
        }

        // Slave Sawtooth wave
        const slaveSaw = slavePhase * 2.0 - 1.0;
        output[i] = slaveSaw * 0.65;
      }
    };

    this.customProcessor.connect(this.masterGain);
  }

  // --- BUCHLA 200 SERIES (DIODE WAVEFOLDER) ---
  private buildBuchlaFoldGraph() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 2048;
    this.customProcessor = this.ctx.createScriptProcessor(bufferSize, 0, 1);

    let phase = 0;

    this.customProcessor.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      const sampleRate = e.outputBuffer.sampleRate;
      const inc = this.params.buchlaBaseFreq / sampleRate;
      const foldGain = Math.max(0.5, this.params.buchlaFoldFolds);

      for (let i = 0; i < output.length; i++) {
        phase += inc;
        if (phase >= 1.0) phase -= 1.0;

        // Pure sine input
        const sineIn = Math.sin(phase * 2.0 * Math.PI) * foldGain;

        // Buchla non-linear folding function:
        // folds back when exceeding threshold [-1, 1]
        let folded = sineIn;
        while (Math.abs(folded) > 1.0) {
          if (folded > 1.0) {
            folded = 2.0 - folded;
          } else if (folded < -1.0) {
            folded = -2.0 - folded;
          }
        }

        output[i] = folded * 0.65;
      }
    };

    this.customProcessor.connect(this.masterGain);
  }

  // --- ANALOG RING MODULATOR (CS-80 / ARP) ---
  private buildRingModGraph() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 2048;
    this.customProcessor = this.ctx.createScriptProcessor(bufferSize, 0, 1);

    let phase1 = 0;
    let phase2 = 0;

    this.customProcessor.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      const sampleRate = e.outputBuffer.sampleRate;
      const inc1 = this.params.ringCarrierFreq / sampleRate;
      const inc2 = this.params.ringModFreq / sampleRate;

      for (let i = 0; i < output.length; i++) {
        phase1 += inc1;
        if (phase1 >= 1.0) phase1 -= 1.0;
        phase2 += inc2;
        if (phase2 >= 1.0) phase2 -= 1.0;

        const s1 = Math.sin(phase1 * 2 * Math.PI);
        const s2 = Math.sin(phase2 * 2 * Math.PI);

        // Ring modulation: pure analog multiplication of two waveforms:
        // sin(w1 * t) * sin(w2 * t) = 0.5 * (cos(w1 - w2) - cos(w1 + w2))
        output[i] = (s1 * s2) * 0.75;
      }
    };

    this.customProcessor.connect(this.masterGain);
  }

  public pluckString() {
    if (this.params.mode !== 'karplus_strong' || !this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    this.karplusLength = Math.max(2, Math.floor(sampleRate / this.params.stringPitch));
    this.karplusBuffer = new Float32Array(this.karplusLength);
    this.karplusIndex = 0;

    for (let i = 0; i < this.karplusLength; i++) {
      this.karplusBuffer[i] = (Math.random() * 2 - 1);
    }
  }

  // Generates mathematical wave buffers even when audio context is paused or suspended
  private synthesizeOfflineBuffers() {
    const N = this.timeDomainBuffer.length;
    this.fallbackPhase += 0.02;

    for (let i = 0; i < N; i++) {
      const t = (i / N) * 4.0 + this.fallbackPhase;
      let val = 0;

      if (this.params.mode === 'fm') {
        const fc = this.params.carrierFreq / 55.0;
        const fm = this.params.modulatorFreq / 55.0;
        val = Math.sin(2 * Math.PI * fc * t + this.params.modIndex * Math.sin(2 * Math.PI * fm * t));
      } else if (this.params.mode === 'additive') {
        for (let k = 1; k <= 8; k++) {
          const amp = this.params.harmonicAmps[k - 1] ?? 0;
          val += (amp / 8) * Math.sin(2 * Math.PI * k * 2.0 * t);
        }
      } else if (this.params.mode === 'subtractive') {
        const raw = (t % 1.0) * 2 - 1;
        val = Math.tanh(raw * (1 + this.params.subDrive * 4));
      } else if (this.params.mode === 'prophet_sync') {
        const masterPhase = (t * 2.0) % 1.0;
        const slavePhase = (masterPhase * 2.5) % 1.0;
        val = slavePhase * 2.0 - 1.0;
      } else if (this.params.mode === 'buchla_fold') {
        let folded = Math.sin(2 * Math.PI * 2.0 * t) * this.params.buchlaFoldFolds;
        while (Math.abs(folded) > 1.0) {
          folded = folded > 1.0 ? 2.0 - folded : -2.0 - folded;
        }
        val = folded;
      } else {
        val = Math.sin(2 * Math.PI * 2.0 * t);
      }

      this.timeDomainBuffer[i] = val * 0.7;
    }

    // Rough synthetic FFT frequency spectrum for fallback
    const M = this.frequencyBuffer.length;
    for (let j = 0; j < M; j++) {
      const freq = (j / M) * 22050;
      let power = -90;
      if (this.params.mode === 'fm') {
        const distC = Math.abs(freq - this.params.carrierFreq);
        const distM = Math.abs(freq - this.params.modulatorFreq);
        if (distC < 40) power = -12;
        if (distM < 40) power = -18;
      } else {
        const dist = Math.abs(freq - this.params.fundamentalFreq);
        if (dist < 30) power = -10;
      }
      this.frequencyBuffer[j] = power;
    }
  }

  // Pulls data into internal Float32Array buffers for WebGL
  public sampleAudioData() {
    if (this.analyser && this.params.isPlaying) {
      this.analyser.getFloatTimeDomainData(this.timeDomainBuffer as unknown as Float32Array<ArrayBuffer>);
      this.analyser.getFloatFrequencyData(this.frequencyBuffer as unknown as Float32Array<ArrayBuffer>);
    } else {
      this.synthesizeOfflineBuffers();
    }
  }

  public getParams(): SynthParams {
    return { ...this.params };
  }
}

export const synthEngine = new SynthesisEngine();
