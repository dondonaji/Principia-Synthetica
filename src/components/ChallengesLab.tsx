/**
 * Purpose-Driven Scientific Deduction Challenges Lab
 * Academic Gamification with real physical & mathematical verification
 */

import React, { useState, useEffect } from 'react';
import { SCIENTIFIC_CHALLENGES, ScientificChallenge } from '../data/challenges';
import { SynthParams } from '../audio/engine';
import { CheckCircle2, AlertCircle, Award, Target, HelpCircle, ArrowRight, RotateCcw } from 'lucide-react';

interface ChallengesLabProps {
  params: SynthParams;
  onUpdateParams: (newParams: Partial<SynthParams>) => void;
  onSelectViewMode: (mode: any) => void;
}

export const ChallengesLab: React.FC<ChallengesLabProps> = ({
  params,
  onUpdateParams,
  onSelectViewMode,
}) => {
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>('ch-bessel-zero');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [solvedChallenges, setSolvedChallenges] = useState<Record<string, boolean>>({});

  const activeChallenge = SCIENTIFIC_CHALLENGES.find(c => c.id === selectedChallengeId) || SCIENTIFIC_CHALLENGES[0];

  // Evaluate active challenge with current live params
  const evaluation = activeChallenge.evaluateSuccess(params);

  useEffect(() => {
    if (evaluation.success && !solvedChallenges[activeChallenge.id]) {
      setSolvedChallenges(prev => ({ ...prev, [activeChallenge.id]: true }));
    }
  }, [evaluation.success, activeChallenge.id, solvedChallenges]);

  const handleSelectChallenge = (challenge: ScientificChallenge) => {
    setSelectedChallengeId(challenge.id);
    setShowHint(false);
    onUpdateParams(challenge.initialParams);

    // Route recommended WebGL mode
    if (challenge.requiredMode === 'fm') onSelectViewMode('phase_space');
    else if (challenge.requiredMode === 'prophet_sync') onSelectViewMode('oscilloscope');
    else if (challenge.requiredMode === 'buchla_fold') onSelectViewMode('wavefolder_transfer');
    else if (challenge.requiredMode === 'subtractive') onSelectViewMode('waterfall3d');
  };

  const handleResetChallenge = () => {
    onUpdateParams(activeChallenge.initialParams);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 space-y-6">
      {/* Header and Challenge Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Desafíos de Deducción Científica y Calibración
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Comprueba empíricamente las leyes invariantes de la síntesis acústica en el laboratorio GPU
          </p>
        </div>

        {/* Global Progress Tally */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Progreso del Tratado:</span>
          <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-bold rounded border border-amber-500/30">
            {Object.keys(solvedChallenges).length} / {SCIENTIFIC_CHALLENGES.length} Completados
          </span>
        </div>
      </div>

      {/* Challenge Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {SCIENTIFIC_CHALLENGES.map((ch, idx) => {
          const isSelected = ch.id === selectedChallengeId;
          const isSolved = solvedChallenges[ch.id];
          return (
            <button
              key={ch.id}
              onClick={() => handleSelectChallenge(ch)}
              className={`p-3 rounded-lg border text-left transition-all relative ${
                isSelected
                  ? 'border-amber-500 bg-amber-500/10 text-white shadow-md'
                  : 'border-slate-800 bg-slate-950/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                <span className="text-amber-400 font-semibold">0{idx + 1}</span>
                {isSolved ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <span className="text-slate-500">PENDIENTE</span>
                )}
              </div>
              <div className="text-xs font-semibold truncate text-slate-200">
                {ch.title.split(':')[1]?.trim() || ch.title}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                {ch.domain}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Challenge Deep-Dive Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start bg-slate-950 p-5 rounded-xl border border-slate-800">
        {/* Left: Academic Brief & Instructions (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-amber-400 uppercase tracking-wider">
              {activeChallenge.domain} · {activeChallenge.targetConcept}
            </div>
            <h4 className="text-lg font-bold text-white tracking-tight">
              {activeChallenge.title}
            </h4>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-light">
            {activeChallenge.brief}
          </p>

          <div className="bg-slate-900/90 p-3.5 rounded-lg border border-slate-800 space-y-1.5">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              <span>Instrucciones de Calibración:</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {activeChallenge.instructions}
            </p>
          </div>

          {/* Hint disclosure */}
          <div>
            <button
              onClick={() => setShowHint(!showHint)}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors font-mono"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showHint ? 'Ocultar Pista Teórica' : 'Consultar Pista Teórica'}</span>
            </button>
            {showHint && (
              <p className="text-xs text-slate-400 mt-2 p-2.5 bg-slate-900/60 rounded border border-slate-800/80 italic">
                {activeChallenge.hint}
              </p>
            )}
          </div>
        </div>

        {/* Right: Real-time Evaluation Meter & Epilogue (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-xs font-mono text-slate-400 uppercase">Verificación Experimental</span>
            <button
              onClick={handleResetChallenge}
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors text-xs flex items-center gap-1"
              title="Restablecer parámetros del desafío"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reiniciar</span>
            </button>
          </div>

          {/* Evaluation Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Alineación Teórica:</span>
              <span className={evaluation.success ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                {evaluation.progressPercentage.toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-300 ${
                  evaluation.success ? 'bg-emerald-400' : 'bg-amber-500'
                }`}
                style={{ width: `${evaluation.progressPercentage}%` }}
              />
            </div>
          </div>

          {/* Live Feedback Box */}
          <div
            className={`p-3 rounded-lg border text-xs leading-relaxed ${
              evaluation.success
                ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                : 'bg-slate-950/80 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold mb-1">
              {evaluation.success ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>DEDUCCIÓN COMPLETA</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <span>MONITOREANDO PARÁMETROS</span>
                </>
              )}
            </div>
            <p>{evaluation.feedback}</p>
          </div>

          {/* Epilogue unlocked on success */}
          {evaluation.success && (
            <div className="pt-2 border-t border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold font-mono">
                <Award className="w-3.5 h-3.5" />
                <span>Epílogo Académico</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {activeChallenge.academicEpilogue}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
