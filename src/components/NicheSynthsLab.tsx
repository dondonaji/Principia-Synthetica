/**
 * Niche & Legendary Synthesizer Architecture Laboratory
 * Prophet-5, Buchla 200 Series, Yamaha CS-80, Oberheim SEM
 */

import React, { useState } from 'react';
import { NICHE_SYNTHS, SynthArchitecture } from '../data/synthArchitectures';
import { SynthParams } from '../audio/engine';
import { Cpu, Zap, Sliders, Waves, Activity, Sparkles, BookOpen } from 'lucide-react';

interface NicheSynthsLabProps {
  params: SynthParams;
  onUpdateParams: (newParams: Partial<SynthParams>) => void;
  onSelectViewMode: (mode: any) => void;
}

export const NicheSynthsLab: React.FC<NicheSynthsLabProps> = ({
  params,
  onUpdateParams,
  onSelectViewMode,
}) => {
  const [selectedSynthId, setSelectedSynthId] = useState<string>('prophet-5');
  const activeSynth = NICHE_SYNTHS.find(s => s.id === selectedSynthId) || NICHE_SYNTHS[0];

  const handleSelectSynth = (synth: SynthArchitecture) => {
    setSelectedSynthId(synth.id);
    onUpdateParams({ mode: synth.demoMode });
    onSelectViewMode(synth.recommendedWebGLView);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 space-y-6">
      {/* Header and Synth Model Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Laboratorio de Arquitecturas de Nicho y Clásicos
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Estudio circuital y matemático: Prophet-5 (CEM3340), Buchla 200 (Wavefolder), Yamaha CS-80, Oberheim SEM
          </p>
        </div>

        {/* Synth Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800">
          {NICHE_SYNTHS.map(synth => (
            <button
              key={synth.id}
              onClick={() => handleSelectSynth(synth)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                selectedSynthId === synth.id
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {synth.name.split(' ')[0] === 'Sequential' ? 'Prophet-5 (1978)' : synth.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Architecture Card Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Historical & Circuit Dossier (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
              <span>{activeSynth.creator}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSynth.year}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">{activeSynth.circuitType}</span>
            </div>
            <h4 className="text-xl font-bold text-white tracking-tight">
              {activeSynth.name}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {activeSynth.breakdown}
            </p>
          </div>

          {/* Chips and Aesthetic School */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Escuela Estética:</span>
              <span className="text-amber-400 font-semibold">{activeSynth.aestheticSchool}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Circuitos Integrados / Chips Clave:</span>
              <span className="text-slate-200 font-mono text-[11px]">{activeSynth.iconicChips.join(' · ')}</span>
            </div>
          </div>

          {/* Circuit Topologies Breakdown */}
          <div className="space-y-3">
            <h5 className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Innovaciones Topológicas y Ecuaciones Circuitales</span>
            </h5>
            <div className="space-y-2.5">
              {activeSynth.circuitTopology.map((topo, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/70 p-3.5 rounded-lg border border-slate-800/80 space-y-1.5"
                >
                  <div className="text-xs font-semibold text-amber-300 font-mono">
                    {topo.title}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    {topo.description}
                  </p>
                  {topo.equation && (
                    <div className="pt-1.5 text-center text-cyan-300 font-mono text-xs overflow-x-auto">
                      {topo.equation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Hardware Control Deck (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-amber-500" />
              <span>Consola Paramétrica Activa</span>
            </span>
            <span className="text-[11px] font-mono text-amber-400">
              {activeSynth.id.toUpperCase()}
            </span>
          </div>

          {/* PROPHET-5 CONTROLS */}
          {activeSynth.id === 'prophet-5' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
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

              <div className="space-y-1.5">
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
                  Ratio Esclavo/Maestro: {(params.prophetSlaveFreq / params.prophetMasterFreq).toFixed(2)}x
                </div>
              </div>

              {/* Hard Sync Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800">
                <div>
                  <div className="text-xs font-semibold text-slate-200">Hard Sync Forzado</div>
                  <div className="text-[10px] text-slate-400">Resetea la fase de Osc 2 a 0°</div>
                </div>
                <button
                  onClick={() => onUpdateParams({ prophetSyncEnabled: !params.prophetSyncEnabled })}
                  className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition-colors ${
                    params.prophetSyncEnabled
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {params.prophetSyncEnabled ? 'SYNC ACTIVADO' : 'OFF'}
                </button>
              </div>

              {/* Poly-Mod Amount */}
              <div className="space-y-1.5">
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
          )}

          {/* BUCHLA 200 CONTROLS */}
          {activeSynth.id === 'buchla-200' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Frecuencia Base Senoidal</span>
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

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Pliegues de Onda (Wavefolds de Diodos)</span>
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
                  Multiplicación armónica no lineal sin filtro sustractivo
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs space-y-1">
                <div className="text-amber-400 font-semibold">Low-Pass Gate 292 (Vactrols)</div>
                <p className="text-[11px] text-slate-400">
                  El decaimiento químico del sulfuro de cadmio atenúa frecuencias altas al mismo tiempo que el volumen, recreando percusiones acústicas auténticas.
                </p>
              </div>
            </div>
          )}

          {/* YAMAHA CS-80 CONTROLS */}
          {activeSynth.id === 'yamaha-cs80' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Portadora Principal (VCO)</span>
                  <span className="font-mono text-amber-400">{params.ringCarrierFreq.toFixed(1)} Hz</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="800"
                  step="1"
                  value={params.ringCarrierFreq}
                  onChange={e => onUpdateParams({ ringCarrierFreq: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Frecuencia del Modulador en Anillo</span>
                  <span className="font-mono text-cyan-400">{params.ringModFreq.toFixed(1)} Hz</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="1200"
                  step="5"
                  value={params.ringModFreq}
                  onChange={e => onUpdateParams({ ringModFreq: parseFloat(e.target.value) })}
                  className="w-full"
                />
                <div className="text-[11px] text-slate-500 font-mono">
                  Bandas laterales resultantes: |f1 - f2| = {Math.abs(params.ringCarrierFreq - params.ringModFreq).toFixed(0)} Hz y (f1 + f2) = {(params.ringCarrierFreq + params.ringModFreq).toFixed(0)} Hz
                </div>
              </div>
            </div>
          )}

          {/* OBERHEIM SEM CONTROLS */}
          {activeSynth.id === 'oberheim-sem' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Corte del Filtro SVF (12 dB/oct)</span>
                  <span className="font-mono text-amber-400">{params.subFilterCutoff.toFixed(0)} Hz</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="8000"
                  step="10"
                  value={params.subFilterCutoff}
                  onChange={e => onUpdateParams({ subFilterCutoff: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Resonancia Q (Sin pérdida de graves)</span>
                  <span className="font-mono text-cyan-400">{params.subFilterResonance.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="15"
                  step="0.5"
                  value={params.subFilterResonance}
                  onChange={e => onUpdateParams({ subFilterResonance: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
