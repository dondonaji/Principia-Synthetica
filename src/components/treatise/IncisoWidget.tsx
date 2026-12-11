/**
 * Interactive Academic Demonstrator Dispatcher
 * Directly embedded lightweight, reactive tools corresponding to each theoretical Inciso
 */

import React, { useState } from 'react';
import { Inciso } from '../../data/treatiseCurriculum';
import { fieldAudio } from '../../audio/fieldAudio';
import { Sparkles, Play, RotateCcw } from 'lucide-react';
import { AirStage } from '../te/AirStage';
import { TransductionStage } from '../te/TransductionStage';
import { ProphetSyncStage } from '../te/ProphetSyncStage';
import { FMChowningStage } from '../te/FMChowningStage';
import { BuchlaFoldStage } from '../te/BuchlaFoldStage';

interface IncisoWidgetProps {
  inciso: Inciso;
}

export const IncisoWidget: React.FC<IncisoWidgetProps> = ({ inciso }) => {
  // Common interactive state
  const [fValue, setFValue] = useState<number>(220);
  const [paramA, setParamA] = useState<number>(0.5);
  const [paramB, setParamB] = useState<number>(4);
  const [harmonics, setHarmonics] = useState<number[]>([1.0, 0.5, 0.33, 0.25, 0.2, 0.16, 0.14, 0.12]);

  // Dispatch to existing dedicated full-stage components
  if (inciso.interactiveDemoId === 'air_pressure') {
    return <AirStage />;
  }
  if (inciso.interactiveDemoId === 'lorentz_piston') {
    return <TransductionStage />;
  }
  if (inciso.interactiveDemoId === 'prophet_sync') {
    return <ProphetSyncStage />;
  }
  if (
    inciso.interactiveDemoId === 'fm_bessel' ||
    inciso.interactiveDemoId === 'fm_ratios' ||
    inciso.interactiveDemoId === 'fm_vs_pm'
  ) {
    return <FMChowningStage />;
  }
  if (inciso.interactiveDemoId === 'buchla_wavefolder') {
    return <BuchlaFoldStage />;
  }

  // --- RC RELAXATION OSCILLATOR ---
  if (inciso.interactiveDemoId === 'rc_relaxation') {
    const freq = fValue;
    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>INTEGRACIÓN RC Y DISPARO SCHMITT TRIGGER</span>
          <span className="text-amber-400 font-bold">{freq} Hz (RAMPA FLYBACK)</span>
        </div>

        <div className="h-[160px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none">
            {/* Schmitt Trigger Threshold */}
            <line x1="20" y1="40" x2="580" y2="40" stroke="rgba(239, 68, 68, 0.4)" strokeDasharray="3 3" strokeWidth="1" />
            <text x="30" y="34" fill="#ef4444" fontSize="10" fontFamily="monospace">
              UMBRAL SCHMITT TRIGGER V_th = 1.0V
            </text>

            {/* Sawtooth Flyback Waves */}
            <path
              d={(() => {
                const points = [];
                const cycles = 5;
                const cycleWidth = 540 / cycles;
                for (let c = 0; c < cycles; c++) {
                  const startX = 30 + c * cycleWidth;
                  const endX = startX + cycleWidth - 2;
                  points.push(`M ${startX} 130 L ${endX} 40 L ${endX + 2} 130`);
                }
                return points.join(' ');
              })()}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-36">CORRIENTE I_c:</span>
            <input
              type="range"
              min="65"
              max="520"
              step="5"
              value={fValue}
              onChange={e => setFValue(parseInt(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">{fValue} Hz</span>
          </div>

          <button
            onClick={() => fieldAudio.triggerRCCharging(fValue, 0.7)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Escuchar Rampa Analógica</span>
          </button>
        </div>
      </div>
    );
  }

  // --- SHOCKLEY BJT 1V/OCTAVE ---
  if (inciso.interactiveDemoId === 'shockley_bjt') {
    const inputVolts = paramA * 4; // 0 to 4 Volts
    const calculatedFreq = 55 * Math.pow(2, inputVolts);

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>CONVERSOR EXPONENCIAL 1V/OCTAVA: f = f0 · 2^(Vin)</span>
          <span className="text-amber-400 font-bold">{calculatedFreq.toFixed(1)} Hz</span>
        </div>

        <div className="h-[160px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none">
            {/* Coordinate grid */}
            <line x1="40" y1="130" x2="560" y2="130" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
            <line x1="40" y1="20" x2="40" y2="130" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />

            {/* Exponential Curve */}
            <path
              d={(() => {
                const points = [];
                for (let v = 0; v <= 4; v += 0.05) {
                  const px = 40 + (v / 4) * 500;
                  const f = 55 * Math.pow(2, v);
                  const py = 130 - ((f - 55) / (880 - 55)) * 105;
                  points.push(`${v === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
                }
                return points.join(' ');
              })()}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2"
            />

            {/* Current operating point marker */}
            {(() => {
              const curX = 40 + (inputVolts / 4) * 500;
              const curY = 130 - ((calculatedFreq - 55) / (880 - 55)) * 105;
              return (
                <g>
                  <circle cx={curX} cy={curY} r="6" fill="#f59e0b" />
                  <text x={curX + 8} y={curY - 4} fill="#f59e0b" fontSize="11" fontFamily="monospace">
                    {inputVolts.toFixed(2)}V → {calculatedFreq.toFixed(0)}Hz
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-36">TENSIÓN DE TECLADO:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.02"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-cyan-400 w-16 text-right">
              +{inputVolts.toFixed(2)} V
            </span>
          </div>

          <button
            onClick={() => fieldAudio.triggerEnvelopeNote(calculatedFreq, 0.02, 0.2, 0.4, 0.3, 0.4)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Verificar Afinación BJT</span>
          </button>
        </div>
      </div>
    );
  }

  // --- FOURIER ADDITIVE HARMONIC SLIDER BANK ---
  if (inciso.interactiveDemoId === 'fourier_additive') {
    const handleHarmonicChange = (idx: number, val: number) => {
      const updated = [...harmonics];
      updated[idx] = val;
      setHarmonics(updated);
    };

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>SUMATORIA DE FOURIER: x(t) = ∑ An · sin(2π n f0 t)</span>
          <span className="text-amber-400 font-bold">f0 = {fValue} Hz</span>
        </div>

        {/* Synthesized Waveform Display */}
        <div className="h-[140px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 140" preserveAspectRatio="none">
            <line x1="20" y1="70" x2="580" y2="70" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
            <path
              d={(() => {
                const points = [];
                for (let x = 0; x <= 560; x += 3) {
                  const t = (x / 560) * Math.PI * 4;
                  let yVal = 0;
                  harmonics.forEach((amp, nIdx) => {
                    yVal += amp * Math.sin((nIdx + 1) * t);
                  });
                  const py = 70 - yVal * 25;
                  points.push(`${x === 0 ? 'M' : 'L'} ${20 + x} ${py.toFixed(1)}`);
                }
                return points.join(' ');
              })()}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* 8 Harmonic Faders */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-2">
          {harmonics.map((amp, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1 font-mono text-[10px]">
              <span className="text-zinc-500">{idx + 1}×</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={amp}
                onChange={e => handleHarmonicChange(idx, parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
              <span className="text-amber-400">{amp.toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex gap-2">
            <button
              onClick={() => setHarmonics([1, 0.5, 0.33, 0.25, 0.2, 0.16, 0.14, 0.12])}
              className="text-[10px] font-mono px-2 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 rounded"
            >
              Rampa 1/n
            </button>
            <button
              onClick={() => setHarmonics([1, 0, 0.33, 0, 0.2, 0, 0.14, 0])}
              className="text-[10px] font-mono px-2 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 rounded"
            >
              Cuadrada 1/(2k-1)
            </button>
            <button
              onClick={() => setHarmonics([1, 0, 0, 0, 0, 0, 0, 0])}
              className="text-[10px] font-mono px-2 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 rounded"
            >
              Seno Puro
            </button>
          </div>

          <button
            onClick={() => fieldAudio.triggerHarmonics(fValue, harmonics, 0.8)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Escuchar Espectro Fourier</span>
          </button>
        </div>
      </div>
    );
  }

  // --- PWM DUTY CYCLE DEMO ---
  if (inciso.interactiveDemoId === 'pwm_duty') {
    const dutyPercent = Math.round(paramA * 90 + 5); // 5% to 95%
    const dutyVal = dutyPercent / 100;

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>CICLO DE TRABAJO D (DUTY CYCLE) Y MODULACIÓN PWM</span>
          <span className="text-amber-400 font-bold">{dutyPercent}% DE ANCHO</span>
        </div>

        <div className="h-[140px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 140" preserveAspectRatio="none">
            <line x1="20" y1="70" x2="580" y2="70" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
            <path
              d={(() => {
                const points = [];
                const cycles = 4;
                const cycleWidth = 540 / cycles;
                for (let c = 0; c < cycles; c++) {
                  const startX = 30 + c * cycleWidth;
                  const splitX = startX + cycleWidth * dutyVal;
                  const endX = startX + cycleWidth;
                  points.push(`M ${startX} 30 L ${splitX} 30 L ${splitX} 110 L ${endX} 110 L ${endX} 30`);
                }
                return points.join(' ');
              })()}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-36">ANCHO DE PULSO:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">{dutyPercent}%</span>
          </div>

          <button
            onClick={() => fieldAudio.triggerPWM(164.81, dutyVal, 0.8)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Escuchar Pulso PWM</span>
          </button>
        </div>
      </div>
    );
  }

  // --- GIBBS OVERSHOOT DEMO ---
  if (inciso.interactiveDemoId === 'gibbs_overshoot') {
    const numHarmonics = Math.floor(paramB); // 1 to 25

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>APROXIMACIÓN FINITA DE FOURIER</span>
          <span className="text-amber-400 font-bold">N = {numHarmonics} ARMÓNICOS IMPARES</span>
        </div>

        <div className="h-[180px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 180" preserveAspectRatio="none">
            {/* Target Ideal Square Wave */}
            <path
              d="M 20 45 L 160 45 L 160 135 L 300 135 L 300 45 L 440 45 L 440 135 L 580 135"
              fill="none"
              stroke="rgba(255, 255, 255, 0.15)"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />
            {/* 108.95% Gibbs boundary line */}
            <line x1="20" y1="37" x2="580" y2="37" stroke="rgba(239, 68, 68, 0.4)" strokeDasharray="2 4" strokeWidth="1" />
            <text x="30" y="32" fill="#ef4444" fontSize="10" fontFamily="monospace">
              +8.95% SOBREIMPULSO INEVITABLE DE GIBBS
            </text>

            {/* Summed Harmonics Curve */}
            <path
              d={(() => {
                const points = [];
                for (let x = 0; x <= 560; x += 2) {
                  const t = (x / 560) * Math.PI * 4;
                  let yVal = 0;
                  for (let k = 1; k <= numHarmonics; k++) {
                    const n = 2 * k - 1;
                    yVal += (4 / Math.PI) * (Math.sin(n * t) / n);
                  }
                  const py = 90 - yVal * 42;
                  points.push(`${x === 0 ? 'M' : 'L'} ${20 + x} ${py.toFixed(1)}`);
                }
                return points.join(' ');
              })()}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-zinc-400 w-44">ORDEN MÁXIMO N:</span>
          <input
            type="range"
            min="1"
            max="25"
            step="1"
            value={paramB}
            onChange={e => setParamB(parseInt(e.target.value))}
            className="flex-1 accent-amber-400"
          />
          <span className="text-xs font-mono text-amber-400 w-12 text-right">{numHarmonics}</span>
        </div>
      </div>
    );
  }

  // --- MOOG LADDER RESONANCE / BIFURCATION DEMO ---
  if (inciso.interactiveDemoId === 'moog_ladder') {
    const cutoff = fValue; // 60 to 4000 Hz
    const resK = paramA * 4.0; // 0 to 4.0

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>RESPUESTA EN FRECUENCIA H(s) [-24 dB/OCTAVA]</span>
          <span className={resK >= 3.8 ? 'text-red-400 font-bold' : 'text-amber-400'}>
            {resK >= 3.8 ? '⚠ AUTO-OSCILACIÓN (k = 4.0)' : `REALIMENTACIÓN k = ${resK.toFixed(2)}`}
          </span>
        </div>

        <div className="h-[180px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 180" preserveAspectRatio="none">
            <line x1="20" y1="75" x2="580" y2="75" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
            <text x="30" y="70" fill="#71717a" fontSize="10" fontFamily="monospace">
              0 dB GANANCIA DE BANDA
            </text>

            <path
              d={(() => {
                const points = [];
                const normCutoff = ((Math.log10(cutoff) - Math.log10(60)) / (Math.log10(4000) - Math.log10(60))) * 560;

                for (let x = 0; x <= 560; x += 4) {
                  const dist = (x - normCutoff) / 40;
                  const peak = Math.exp(-dist * dist) * (resK * 18);
                  const rolloff = x > normCutoff ? Math.pow((x - normCutoff) / 60, 2) * 12 : 0;
                  const py = Math.min(170, Math.max(15, 75 - peak + rolloff));
                  points.push(`${x === 0 ? 'M' : 'L'} ${20 + x} ${py.toFixed(1)}`);
                }
                return points.join(' ');
              })()}
              fill="none"
              stroke={resK >= 3.8 ? '#ef4444' : '#f59e0b'}
              strokeWidth="2.5"
            />
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400 w-32">CORTE (fc):</span>
            <input
              type="range"
              min="80"
              max="3500"
              step="10"
              value={fValue}
              onChange={e => setFValue(parseInt(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">{fValue} Hz</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400 w-32">RESONANCIA (k):</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.02"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-cyan-400 w-16 text-right">
              {(paramA * 4).toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // --- ADSR ENVELOPE TRANSIENT DEMO ---
  if (inciso.interactiveDemoId === 'adsr_transient') {
    const attack = 0.05 + paramA * 0.4;
    const decay = 0.1 + paramB * 0.03;
    const sustain = 0.4;
    const release = 0.3;

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>MODELO TRANSITORIO ADSR: A = {attack.toFixed(2)}s, D = {decay.toFixed(2)}s, S = {sustain}, R = {release}s</span>
          <span className="text-amber-400 font-bold">CELDA VCA</span>
        </div>

        <div className="h-[140px] w-full bg-[#07080a] relative">
          <svg className="w-full h-full" viewBox="0 0 600 140" preserveAspectRatio="none">
            {/* ADSR Trapezoid */}
            <path
              d={`M 30 120 L 150 20 L 260 70 L 420 70 L 560 120`}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.5"
            />
            <text x="75" y="65" fill="#71717a" fontSize="10" fontFamily="monospace">ATAQUE</text>
            <text x="195" y="45" fill="#71717a" fontSize="10" fontFamily="monospace">DECAY</text>
            <text x="320" y="62" fill="#71717a" fontSize="10" fontFamily="monospace">SUSTAIN</text>
            <text x="470" y="90" fill="#71717a" fontSize="10" fontFamily="monospace">RELEASE</text>
          </svg>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-32">TIEMPO ATAQUE:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.02"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">
              {attack.toFixed(2)} s
            </span>
          </div>

          <button
            onClick={() => fieldAudio.triggerEnvelopeNote(220, attack, decay, sustain, release, 0.4)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Disparar Nota ADSR</span>
          </button>
        </div>
      </div>
    );
  }

  // --- RING MODULATION DEMO ---
  if (inciso.interactiveDemoId === 'ring_modulation') {
    const f1 = 220;
    const f2 = Math.round(110 + paramA * 440);
    const sumF = f1 + f2;
    const diffF = Math.abs(f1 - f2);

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>MULTIPLICACIÓN ANALÓGICA: s1 · s2 = 0.5 [cos(f1-f2) - cos(f1+f2)]</span>
          <span className="text-amber-400 font-bold">PORTADORA SUPRIMIDA</span>
        </div>

        <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs flex flex-wrap gap-6 text-zinc-400">
          <div>Entrada f1: <span className="text-white font-bold">{f1} Hz</span></div>
          <div>Entrada f2: <span className="text-white font-bold">{f2} Hz</span></div>
          <div>Banda Resta |f1 - f2|: <span className="text-cyan-400 font-bold">{diffF} Hz</span></div>
          <div>Banda Suma (f1 + f2): <span className="text-amber-400 font-bold">{sumF} Hz</span></div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-32">MODULADOR f2:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.02"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-cyan-400 w-16 text-right">{f2} Hz</span>
          </div>

          <button
            onClick={() => fieldAudio.triggerRingMod(f1, f2, 0.8)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Escuchar Ring Mod</span>
          </button>
        </div>
      </div>
    );
  }

  // --- BUCHLA LPG / VACTROL DEMO ---
  if (inciso.interactiveDemoId === 'buchla_lpg') {
    const decayMs = Math.round(60 + paramA * 300);

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>LOW-PASS GATE (BUCHLA 292) Y VACTROLS CdS</span>
          <span className="text-amber-400 font-bold">DECAY QUÍMICO = {decayMs} ms</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-36">INERCIA CdS:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.02"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">{decayMs} ms</span>
          </div>

          <button
            onClick={() => fieldAudio.triggerLPG(110, decayMs)}
            className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Percutir Bongo LPG</span>
          </button>
        </div>
      </div>
    );
  }

  // --- WAVETABLE SCANNING DEMO ---
  if (inciso.interactiveDemoId === 'wavetable_scan') {
    const tablePos = paramA; // 0 to 1
    const stageDesc =
      tablePos < 0.33 ? 'SENO PURO' : tablePos < 0.66 ? 'DIENTE DE SIERRA' : 'FORMANTES VOCALES';

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>RECORRIDO DE TABLA PPG / WALDORF: W(θ, p)</span>
          <span className="text-amber-400 font-bold">{stageDesc}</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-36">POSICIÓN TABLA:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">
              {(paramA * 64).toFixed(0)} / 64
            </span>
          </div>

          <button
            onClick={() => fieldAudio.triggerWavetable(146.83, tablePos, 0.8)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Escanear Tabla</span>
          </button>
        </div>
      </div>
    );
  }

  // --- GRANULAR SYNTHESIS DEMO ---
  if (inciso.interactiveDemoId === 'granular_gabor') {
    const grainMs = Math.round(15 + paramA * 65); // 15 to 80 ms

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>ÁTOMOS DE GABOR: Δt · Δf ≥ 1/(4π)</span>
          <span className="text-amber-400 font-bold">DURACIÓN GRANO = {grainMs} ms</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-36">TAMAÑO DE GRANO:</span>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.02"
              value={paramA}
              onChange={e => setParamA(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">{grainMs} ms</span>
          </div>

          <button
            onClick={() => fieldAudio.triggerGranularBurst(220, grainMs, 14)}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dispersar Nube Granular</span>
          </button>
        </div>
      </div>
    );
  }

  // --- KARPLUS-STRONG DISCRETE WAVEGUIDE DEMO ---
  if (inciso.interactiveDemoId === 'karplus_strong') {
    const delayMuestras = Math.floor(44100 / fValue);

    const handlePluck = () => {
      fieldAudio.triggerImpulse(1.0);
      setTimeout(() => fieldAudio.startSustainedTone(fValue, 'triangle'), 30);
      setTimeout(() => fieldAudio.stopSustainedTone(), 700);
    };

    return (
      <div className="space-y-4 py-4 border-y border-white/[0.08]">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>BUCLE DE RETARDO DISCRETO N = fs / f0</span>
          <span className="text-amber-400 font-bold">{delayMuestras} MUESTRAS EN BUFFER</span>
        </div>

        <div className="flex items-center justify-between gap-6 py-2">
          <div className="flex items-center gap-4 flex-1">
            <span className="text-xs font-mono text-zinc-400 w-32">AFINACIÓN:</span>
            <input
              type="range"
              min="65"
              max="440"
              step="5"
              value={fValue}
              onChange={e => setFValue(parseInt(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="text-xs font-mono text-amber-400 w-16 text-right">{fValue} Hz</span>
          </div>

          <button
            onClick={handlePluck}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pulsar Cuerda (Ruido Blanco)</span>
          </button>
        </div>
      </div>
    );
  }

  // Fallback interactive frequency tone generator
  return (
    <div className="space-y-4 py-4 border-y border-white/[0.08]">
      <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
        <span>DEMOSTRADOR ACÚSTICO DIRECTO</span>
        <span className="text-amber-400 font-bold">{fValue} Hz</span>
      </div>

      <div className="flex items-center gap-4 py-2">
        <span className="text-xs font-mono text-zinc-400 w-32">PARÁMETRO:</span>
        <input
          type="range"
          min="55"
          max="880"
          step="5"
          value={fValue}
          onChange={e => setFValue(parseInt(e.target.value))}
          className="flex-1 accent-amber-400"
        />
        <button
          onClick={() => {
            fieldAudio.triggerEnvelopeNote(fValue, 0.05, 0.2, 0.5, 0.3, 0.4);
          }}
          className="px-4 py-1.5 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors"
        >
          Disparar
        </button>
      </div>
    </div>
  );
};
