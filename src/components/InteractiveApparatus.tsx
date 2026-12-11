/**
 * Interactive Synthesis Apparatus Console
 * Precision scientific parameter controls for all synthesis paradigms
 */

import React from 'react';
import { synthEngine, SynthParams } from '../audio/engine';
import { BesselDiagram } from './BesselDiagram';
import { Play, Volume2, Sparkles, Sliders, Waves, Activity } from 'lucide-react';

interface InteractiveApparatusProps {
  params: SynthParams;
  onUpdateParams: (newParams: Partial<SynthParams>) => void;
}

export const InteractiveApparatus: React.FC<InteractiveApparatusProps> = ({
  params,
  onUpdateParams,
}) => {
  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 space-y-6">
      {/* Paradigm Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-amber-500" />
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
            Aparato Experimental Activo
          </span>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800">
          <button
            onClick={() => onUpdateParams({ mode: 'fm' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'fm'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Modulación FM / Bessel
          </button>
          <button
            onClick={() => onUpdateParams({ mode: 'raw_electronic' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'raw_electronic'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Génesis RC & DAC Crudo
          </button>
          <button
            onClick={() => onUpdateParams({ mode: 'additive' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'additive'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Aditiva (Fourier)
          </button>
          <button
            onClick={() => onUpdateParams({ mode: 'subtractive' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'subtractive'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sustractiva (Moog Ladder)
          </button>
          <button
            onClick={() => onUpdateParams({ mode: 'prophet_sync' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'prophet_sync'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Prophet-5 (Sync)
          </button>
          <button
            onClick={() => onUpdateParams({ mode: 'buchla_fold' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'buchla_fold'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Buchla (Wavefold)
          </button>
          <button
            onClick={() => onUpdateParams({ mode: 'karplus_strong' })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              params.mode === 'karplus_strong'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Karplus-Strong (Cuerda)
          </button>
        </div>
      </div>

      {/* PARAMETERS PANEL BY MODE */}
      {params.mode === 'fm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Carrier Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Frecuencia Portadora (f_c)</span>
                <span className="font-mono text-amber-400">{params.carrierFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="55"
                max="880"
                step="1"
                value={params.carrierFreq}
                onChange={e => onUpdateParams({ carrierFreq: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>55 Hz (A1)</span>
                <span>440 Hz (A4)</span>
                <span>880 Hz</span>
              </div>
            </div>

            {/* Modulator Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Frecuencia Moduladora (f_m)</span>
                <span className="font-mono text-cyan-400">{params.modulatorFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="20"
                max="1320"
                step="1"
                value={params.modulatorFreq}
                onChange={e => onUpdateParams({ modulatorFreq: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>20 Hz (Subaudio)</span>
                <span>Ratio C:M = {(params.carrierFreq / params.modulatorFreq).toFixed(2)}</span>
                <span>1320 Hz</span>
              </div>
            </div>

            {/* Modulation Index */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Índice de Modulación (β = Δf / f_m)</span>
                <span className="font-mono text-emerald-400">{params.modIndex.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.05"
                value={params.modIndex}
                onChange={e => onUpdateParams({ modIndex: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>0 (Seno Puro)</span>
                <span>β ≈ 2.4 (J_0 cruce 0)</span>
                <span>10 (Complejo)</span>
              </div>
            </div>
          </div>

          {/* Quick Harmonic / Inharmonic Ratio Presets */}
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="text-slate-400">Ratios Matemáticos C:M:</span>
            <button
              onClick={() => onUpdateParams({ carrierFreq: 220, modulatorFreq: 220, modIndex: 2.5 })}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 font-mono"
            >
              1:1 (Trompeta / Viento)
            </button>
            <button
              onClick={() => onUpdateParams({ carrierFreq: 220, modulatorFreq: 440, modIndex: 2.0 })}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 font-mono"
            >
              1:2 (Madera Brillante)
            </button>
            <button
              onClick={() => onUpdateParams({ carrierFreq: 220, modulatorFreq: 660, modIndex: 1.8 })}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 font-mono"
            >
              1:3 (Clarinete / Oboe)
            </button>
            <button
              onClick={() => onUpdateParams({ carrierFreq: 220, modulatorFreq: 220 * 1.4142, modIndex: 3.5 })}
              className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-mono"
            >
              1:√2 (Campana Inarmónica)
            </button>
            <button
              onClick={() => onUpdateParams({ carrierFreq: 200, modulatorFreq: 200 * 3.14159, modIndex: 4.5 })}
              className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-mono"
            >
              1:π (Gong Metálico)
            </button>
          </div>

          {/* Live Bessel Curves Evaluation */}
          <BesselDiagram
            carrierFreq={params.carrierFreq}
            modulatorFreq={params.modulatorFreq}
            modIndex={params.modIndex}
          />
        </div>
      )}

      {/* MODE RAW ELECTRONIC / PHYSICAL GENERATOR */}
      {params.mode === 'raw_electronic' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Fundamental Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Frecuencia del Oscilador (f_0)</span>
                <span className="font-mono text-amber-400">{params.fundamentalFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="40"
                max="600"
                step="1"
                value={params.fundamentalFreq}
                onChange={e => onUpdateParams({ fundamentalFreq: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">1V/Octava: f = f_0 · 2^V</div>
            </div>

            {/* RC Time Constant (Slew Rate / Integrator) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Constante RC (τ = RC)</span>
                <span className="font-mono text-cyan-400">{params.rcTimeConstant.toFixed(2)} ms</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="2.5"
                step="0.05"
                value={params.rcTimeConstant}
                onChange={e => onUpdateParams({ rcTimeConstant: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Carga de condensador: dV/dt = (V_in - V)/RC
              </div>
            </div>

            {/* DAC Bit Depth Quantization */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Resolución del DAC (Cuantización)</span>
                <span className="font-mono text-emerald-400">{params.dacBitDepth} bits ({Math.pow(2, params.dacBitDepth)} niveles)</span>
              </div>
              <input
                type="range"
                min="2"
                max="16"
                step="1"
                value={params.dacBitDepth}
                onChange={e => onUpdateParams({ dacBitDepth: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Ruido de cuantización SNR ≈ {params.dacBitDepth * 6.02} dB
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {/* Generator Topology */}
            <div className="space-y-2">
              <label className="text-xs text-slate-300 font-medium block">Topología del Circuito Analógico</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => onUpdateParams({ rawShape: 'relaxation_saw' })}
                  className={`p-2.5 rounded-lg border text-xs font-medium text-left transition-colors ${
                    params.rawShape === 'relaxation_saw'
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-semibold">Relajación RC</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Rampa / Diente de sierra</div>
                </button>
                <button
                  onClick={() => onUpdateParams({ rawShape: 'schmitt_square' })}
                  className={`p-2.5 rounded-lg border text-xs font-medium text-left transition-colors ${
                    params.rawShape === 'schmitt_square'
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-semibold">Schmitt Trigger</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Cuadrada con histéresis</div>
                </button>
                <button
                  onClick={() => onUpdateParams({ rawShape: 'dac_staircase' })}
                  className={`p-2.5 rounded-lg border text-xs font-medium text-left transition-colors ${
                    params.rawShape === 'dac_staircase'
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-semibold">Escalera DAC (ZOH)</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Cuantización discreta</div>
                </button>
              </div>
            </div>

            {/* Sample & Hold Rate (Aliasing demonstrator) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Tasa de Muestreo y Retención (Sample & Hold)</span>
                <span className="font-mono text-amber-400">{params.sampleHoldRate} Hz</span>
              </div>
              <input
                type="range"
                min="1000"
                max="24000"
                step="500"
                value={params.sampleHoldRate}
                onChange={e => onUpdateParams({ sampleHoldRate: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Límite de Nyquist = {(params.sampleHoldRate / 2).toFixed(0)} Hz · Si f_armónico &gt; f_Nyquist ocurre plegamiento (Aliasing).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE ADDITIVE (FOURIER SUMMATION) */}
      {params.mode === 'additive' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs text-slate-300 font-medium">Fundamental f_0</span>
              <div className="font-mono text-sm text-amber-400">{params.fundamentalFreq.toFixed(1)} Hz</div>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400">Reconstrucción de Fourier:</span>
              <button
                onClick={() => {
                  const amps = Array.from({ length: 16 }, (_, i) => 1 / (i + 1));
                  onUpdateParams({ harmonicAmps: amps });
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 font-mono"
              >
                Sierra (∑ 1/k)
              </button>
              <button
                onClick={() => {
                  const amps = Array.from({ length: 16 }, (_, i) => ((i + 1) % 2 === 1 ? 1 / (i + 1) : 0));
                  onUpdateParams({ harmonicAmps: amps });
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 font-mono"
              >
                Cuadrada (∑ 1/(2k-1))
              </button>
              <button
                onClick={() => {
                  const amps = Array.from({ length: 16 }, (_, i) => ((i + 1) % 2 === 1 ? 1 / Math.pow(i + 1, 2) : 0));
                  onUpdateParams({ harmonicAmps: amps });
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 font-mono"
              >
                Triangular (∑ 1/k²)
              </button>
              <button
                onClick={() => {
                  const amps = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
                  onUpdateParams({ harmonicAmps: amps });
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 font-mono"
              >
                Seno Puro (k=1)
              </button>
            </div>
          </div>

          {/* 16 Harmonics Sliders Grid */}
          <div className="space-y-2">
            <div className="text-xs text-slate-400 font-mono flex justify-between">
              <span>Banco de 16 Armónicos: s(t) = ∑ A_k · sin(2π k f_0 t)</span>
              <span>Amplitud Relativa [0.0 - 1.0]</span>
            </div>
            <div className="grid grid-cols-8 md:grid-cols-16 gap-1.5 bg-slate-950 p-3 rounded-lg border border-slate-800">
              {Array.from({ length: 16 }, (_, i) => {
                const k = i + 1;
                const amp = params.harmonicAmps[i] ?? 0;
                return (
                  <div key={k} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-mono text-slate-400">{amp.toFixed(2)}</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.02"
                      value={amp}
                      onChange={e => {
                        const newAmps = [...params.harmonicAmps];
                        newAmps[i] = parseFloat(e.target.value);
                        onUpdateParams({ harmonicAmps: newAmps });
                      }}
                      className="h-24 [writing-mode:vertical-lr] [direction:rtl] cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-amber-400 font-semibold">{k}f_0</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODE SUBTRACTIVE (MOOG LADDER FILTER) */}
      {params.mode === 'subtractive' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {/* Waveform Selector */}
            <div className="space-y-2">
              <label className="text-xs text-slate-300 font-medium block">Fuente de Ondas Rica</label>
              <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                {(['sawtooth', 'square', 'triangle'] as OscillatorType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => onUpdateParams({ subWaveform: type })}
                    className={`py-1.5 text-xs font-mono rounded capitalize transition-colors ${
                      params.subWaveform === type
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {type === 'sawtooth' ? 'Sierra' : type === 'square' ? 'Cuadrada' : 'Triángulo'}
                  </button>
                ))}
              </div>
            </div>

            {/* Cutoff Frequency */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Frecuencia de Corte (f_c)</span>
                <span className="font-mono text-amber-400">{params.subFilterCutoff.toFixed(0)} Hz</span>
              </div>
              <input
                type="range"
                min="40"
                max="8000"
                step="10"
                value={params.subFilterCutoff}
                onChange={e => onUpdateParams({ subFilterCutoff: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">Atenuación: -24 dB / Octava</div>
            </div>

            {/* Resonance (Q) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Resonancia (Q / Feedback)</span>
                <span className="font-mono text-cyan-400">
                  {params.subFilterResonance.toFixed(1)} {params.subFilterResonance > 15 ? '⚠ Auto-oscilación' : ''}
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="25"
                step="0.5"
                value={params.subFilterResonance}
                onChange={e => onUpdateParams({ subFilterResonance: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">Bucle cerrado: k → 4</div>
            </div>

            {/* Saturation Drive (tanh) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Saturación Transistor (Drive)</span>
                <span className="font-mono text-emerald-400">{(params.subDrive * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={params.subDrive}
                onChange={e => onUpdateParams({ subDrive: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">No-linealidad: y = tanh(k · x)</div>
            </div>
          </div>
        </div>
      )}

      {/* MODE KARPLUS-STRONG (PHYSICAL MODELING) */}
      {params.mode === 'karplus_strong' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
            {/* String Pitch */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Afinación de la Cuerda (f_0)</span>
                <span className="font-mono text-amber-400">{params.stringPitch.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="65"
                max="500"
                step="1"
                value={params.stringPitch}
                onChange={e => onUpdateParams({ stringPitch: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Longitud de retardo N = ⌊f_s / f_0⌋ = {Math.floor(44100 / params.stringPitch)} muestras
              </div>
            </div>

            {/* Damping / Decay */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Factor de Disipación (ρ)</span>
                <span className="font-mono text-cyan-400">{params.decayDamping.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0.90"
                max="0.999"
                step="0.001"
                value={params.decayDamping}
                onChange={e => onUpdateParams({ decayDamping: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Amortiguación viscoelástica del material
              </div>
            </div>

            {/* Excitation Trigger */}
            <div>
              <button
                onClick={() => synthEngine.pluckString()}
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                Pulsar Cuerda (Impulso de Ruido)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE PROPHET-5 (CEM3340 HARD-SYNC & POLY-MOD) */}
      {params.mode === 'prophet_sync' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Osc 1 Maestro (CEM3340 Sync Clock)</span>
                <span className="font-mono text-amber-400">{params.prophetMasterFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="65"
                max="440"
                step="1"
                value={params.prophetMasterFreq}
                onChange={e => onUpdateParams({ prophetMasterFreq: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Osc 2 Esclavo (Frecuencia de Rasgado)</span>
                <span className="font-mono text-cyan-400">{params.prophetSlaveFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="65"
                max="880"
                step="1"
                value={params.prophetSlaveFreq}
                onChange={e => onUpdateParams({ prophetSlaveFreq: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Ratio Sync: {(params.prophetSlaveFreq / params.prophetMasterFreq).toFixed(2)}x
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Matriz Poly-Mod (VCO B → VCO A)</span>
                <span className="font-mono text-emerald-400">{(params.prophetPolyModAmount * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={params.prophetPolyModAmount}
                onChange={e => onUpdateParams({ prophetPolyModAmount: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-lg border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-200">Sincronización Dura (Hard Sync)</div>
              <div className="text-[11px] text-slate-400">Fuerza a cero la fase del Oscilador Esclavo en cada ciclo del Maestro</div>
            </div>
            <button
              onClick={() => onUpdateParams({ prophetSyncEnabled: !params.prophetSyncEnabled })}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-colors ${
                params.prophetSyncEnabled ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {params.prophetSyncEnabled ? 'HARD SYNC ACTIVADO' : 'SYNC APAGADO'}
            </button>
          </div>
        </div>
      )}

      {/* MODE BUCHLA 200 (WAVEFOLDER) */}
      {params.mode === 'buchla_fold' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Frecuencia Fundamental (Seno Puro)</span>
                <span className="font-mono text-amber-400">{params.buchlaBaseFreq.toFixed(1)} Hz</span>
              </div>
              <input
                type="range"
                min="55"
                max="500"
                step="1"
                value={params.buchlaBaseFreq}
                onChange={e => onUpdateParams({ buchlaBaseFreq: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Pliegues de Onda (Diodos de Germanio)</span>
                <span className="font-mono text-cyan-400">{params.buchlaFoldFolds.toFixed(1)} folds</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                step="0.1"
                value={params.buchlaFoldFolds}
                onChange={e => onUpdateParams({ buchlaFoldFolds: parseFloat(e.target.value) })}
                className="w-full"
              />
              <div className="text-[11px] text-slate-500 font-mono">
                Multiplicación de armónicos pares e impares sin filtro paso-bajo
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
