/**
 * Principia Synthetica
 * Modern editorial interactive treatise on sound synthesis
 * Physics, Mathematics, Circuits and Computation
 * Ciechanowski & Ableton-grade interactive physical exhibits
 */

import React, { useState, useEffect } from 'react';
import { NavigationManual, ViewMode } from './components/NavigationManual';
import { TreatiseReader } from './components/treatise/TreatiseReader';
import { TREATISE_PARTS, Inciso } from './data/treatiseCurriculum';

// 14 Step Physical & Musical Interactive Exhibits
import { WireCurrentStage } from './components/te/WireCurrentStage';
import { MagneticCoilStage } from './components/te/MagneticCoilStage';
import { TransductionStage } from './components/te/TransductionStage';
import { ConeMechanicsStage } from './components/te/ConeMechanicsStage';
import { AcousticBaffleStage } from './components/te/AcousticBaffleStage';
import { AirStage } from './components/te/AirStage';
import { EarReceptionStage } from './components/te/EarReceptionStage';
import { RCOscillatorStage } from './components/te/RCOscillatorStage';
import { EtymologyStage } from './components/te/EtymologyStage';
import { SinePhaseStage } from './components/te/SinePhaseStage';
import { EnvelopeStage } from './components/te/EnvelopeStage';
import { ProphetSyncStage } from './components/te/ProphetSyncStage';
import { FMChowningStage } from './components/te/FMChowningStage';
import { BuchlaFoldStage } from './components/te/BuchlaFoldStage';

import { fieldAudio } from './audio/fieldAudio';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const EXPLORATION_STAGES = [
  { num: '01', title: 'La Materia Eléctrica y el Voltaje', tag: 'ELECTRÓNICA' },
  { num: '02', title: 'La Bobina y el Campo Magnético', tag: 'AMPÈRE' },
  { num: '03', title: 'El Motor Electromecánico', tag: 'LORENTZ' },
  { num: '04', title: 'Masa, Resorte e Inercia del Cono', tag: 'MECÁNICA' },
  { num: '05', title: 'El Cortocircuito Acústico (Bafle)', tag: 'ACÚSTICA' },
  { num: '06', title: 'Perturbación de Presión en el Aire', tag: 'FLUIDOS' },
  { num: '07', title: 'Recepción y Tonotopía Coclear', tag: 'BIOMECÁNICA' },
  { num: '08', title: 'El Generador Crudo (Oscilador RC)', tag: 'CIRCUITOS' },
  { num: '09', title: 'Por Qué se Llama "Síntesis"', tag: 'ONTOLOGÍA' },
  { num: '10', title: 'La Onda y el Círculo (Fasor y Timbre)', tag: 'GEOMETRÍA' },
  { num: '11', title: 'El Tiempo y la Envolvente ADSR', tag: 'DINÁMICA' },
  { num: '12', title: 'Prophet-5 Hard Sync (CEM3340)', tag: 'NICHO' },
  { num: '13', title: 'FM Chowning y Funciones de Bessel', tag: 'DIGITAL FM' },
  { num: '14', title: 'Plegador de Ondas Buchla (West Coast)', tag: 'WEST COAST' },
];

export default function App() {
  // Default to the step-by-step visual exploration journey
  const [viewMode, setViewMode] = useState<ViewMode>('field_guide');
  const [activeIncisoId, setActiveIncisoId] = useState<string>('inc-1-1');
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.4);

  const allIncisos: Inciso[] = TREATISE_PARTS.flatMap(p => p.incisos);
  const currentInciso = allIncisos.find(i => i.id === activeIncisoId) || allIncisos[0];
  const currentIncisoIndex = allIncisos.findIndex(i => i.id === currentInciso.id);

  // Keyboard navigation across steps and incisos
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (viewMode === 'treatise') {
          if (currentIncisoIndex < allIncisos.length - 1) {
            setActiveIncisoId(allIncisos[currentIncisoIndex + 1].id);
          }
        } else {
          setStageIndex(prev => Math.min(EXPLORATION_STAGES.length - 1, prev + 1));
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        if (viewMode === 'treatise') {
          if (currentIncisoIndex > 0) {
            setActiveIncisoId(allIncisos[currentIncisoIndex - 1].id);
          }
        } else {
          setStageIndex(prev => Math.max(0, prev - 1));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentIncisoIndex, allIncisos, stageIndex]);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    fieldAudio.setMuted(next);
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    fieldAudio.setVolume(vol);
    if (isMuted && vol > 0) {
      setIsMuted(false);
      fieldAudio.setMuted(false);
    }
  };

  const currentStage = EXPLORATION_STAGES[stageIndex];
  const prevStage = stageIndex > 0 ? EXPLORATION_STAGES[stageIndex - 1] : null;
  const nextStage = stageIndex < EXPLORATION_STAGES.length - 1 ? EXPLORATION_STAGES[stageIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 flex flex-col font-sans selection:bg-amber-400/20 selection:text-amber-200">
      {/* Editorial Navigation Bar */}
      <NavigationManual
        viewMode={viewMode}
        onSelectViewMode={setViewMode}
        currentIncisoCode={currentInciso.code}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        volume={volume}
        onVolumeChange={handleVolumeChange}
      />

      {/* Main Reading & Demonstration Canvas */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-10 md:py-16">
        {viewMode === 'treatise' ? (
          <TreatiseReader
            activeIncisoId={activeIncisoId}
            onSelectIncisoId={setActiveIncisoId}
          />
        ) : (
          <article className="space-y-12">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-500 border-b border-white/[0.06] pb-3">
              <span className="text-amber-400 font-bold">
                PASO {currentStage.num} DE {EXPLORATION_STAGES.length} / {currentStage.tag}
              </span>
              <span>{currentStage.title}</span>
            </div>

            {/* 14 Dedicated Interactive Exhibits */}
            {stageIndex === 0 && <WireCurrentStage />}
            {stageIndex === 1 && <MagneticCoilStage />}
            {stageIndex === 2 && <TransductionStage />}
            {stageIndex === 3 && <ConeMechanicsStage />}
            {stageIndex === 4 && <AcousticBaffleStage />}
            {stageIndex === 5 && <AirStage />}
            {stageIndex === 6 && <EarReceptionStage />}
            {stageIndex === 7 && <RCOscillatorStage />}
            {stageIndex === 8 && <EtymologyStage />}
            {stageIndex === 9 && <SinePhaseStage />}
            {stageIndex === 10 && <EnvelopeStage />}
            {stageIndex === 11 && <ProphetSyncStage />}
            {stageIndex === 12 && <FMChowningStage />}
            {stageIndex === 13 && <BuchlaFoldStage />}

            {/* Step-by-Step Bottom Pagination */}
            <nav className="pt-12 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
              {prevStage ? (
                <button
                  onClick={() => setStageIndex(stageIndex - 1)}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-zinc-500 group-hover:-translate-x-0.5 transition-transform" />
                  <span>
                    {prevStage.num} {prevStage.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              <div className="text-[11px] text-zinc-600 hidden sm:block">
                PASO {stageIndex + 1} DE {EXPLORATION_STAGES.length}
              </div>

              {nextStage ? (
                <button
                  onClick={() => setStageIndex(stageIndex + 1)}
                  className="flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium transition-colors ml-auto group"
                >
                  <span>
                    {nextStage.num} {nextStage.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ) : (
                <button
                  onClick={() => setViewMode('treatise')}
                  className="flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium transition-colors ml-auto group"
                >
                  <span>Consultar Tratado Teórico Completo (25 Incisos)</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
              )}
            </nav>
          </article>
        )}
      </main>

      {/* Discrete Quiet Footer */}
      <footer className="border-t border-white/[0.04] py-8 text-xs font-mono text-zinc-600">
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between">
          <div>Principia Synthetica</div>
          <div>Física, Electromagnetismo y Computación Sonora</div>
        </div>
      </footer>
    </div>
  );
}
