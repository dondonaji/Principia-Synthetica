/**
 * Academic Treatise Reader
 * Rigorous multi-part curriculum with 24 dedicated Incisos and embedded live demonstrators
 */

import React, { useState } from 'react';
import { TREATISE_PARTS, Inciso } from '../../data/treatiseCurriculum';
import { IncisoWidget } from './IncisoWidget';
import { ArrowLeft, ArrowRight, BookOpen, Layers } from 'lucide-react';

interface TreatiseReaderProps {
  activeIncisoId: string;
  onSelectIncisoId: (id: string) => void;
}

export const TreatiseReader: React.FC<TreatiseReaderProps> = ({
  activeIncisoId,
  onSelectIncisoId,
}) => {
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);

  // Flatten all incisos for sequential pagination
  const allIncisos: Inciso[] = TREATISE_PARTS.flatMap(p => p.incisos);
  const currentIndex = allIncisos.findIndex(i => i.id === activeIncisoId);
  const activeInciso = allIncisos[currentIndex >= 0 ? currentIndex : 0];

  const currentPart = TREATISE_PARTS.find(p => p.incisos.some(i => i.id === activeInciso.id)) || TREATISE_PARTS[0];

  const prevInciso = currentIndex > 0 ? allIncisos[currentIndex - 1] : null;
  const nextInciso = currentIndex < allIncisos.length - 1 ? allIncisos[currentIndex + 1] : null;

  return (
    <div className="space-y-10">
      {/* Index Toggle / Current Breadcrumb Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08] text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-400">
          <span className="text-amber-400 font-semibold">{currentPart.partNumber}</span>
          <span>/</span>
          <span className="text-zinc-200">{currentPart.title}</span>
          <span>/</span>
          <span className="text-amber-400 font-bold">{activeInciso.code}</span>
        </div>

        <button
          onClick={() => setIsIndexOpen(!isIndexOpen)}
          className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
        >
          <Layers className="w-3.5 h-3.5 text-amber-400" />
          <span>{isIndexOpen ? 'CERRAR ÍNDICE ANALÍTICO' : `VER ÍNDICE COMPLETO (${allIncisos.length} INCISOS)`}</span>
        </button>
      </div>

      {/* Collapsible Analytical Table of Contents */}
      {isIndexOpen && (
        <div className="bg-[#050608] border border-white/[0.08] rounded p-6 space-y-6 text-xs font-mono">
          <div className="text-zinc-400 uppercase tracking-widest text-[11px] font-semibold border-b border-white/[0.06] pb-2">
            Índice General del Tratado Académico
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TREATISE_PARTS.map(part => (
              <div key={part.partNumber} className="space-y-2">
                <div className="text-amber-400 font-bold">{part.partNumber}: {part.title}</div>
                <div className="space-y-1 pl-2 border-l border-white/[0.08]">
                  {part.incisos.map(inc => (
                    <button
                      key={inc.id}
                      onClick={() => {
                        onSelectIncisoId(inc.id);
                        setIsIndexOpen(false);
                      }}
                      className={`block text-left w-full truncate py-0.5 transition-colors ${
                        inc.id === activeInciso.id
                          ? 'text-white font-bold underline underline-offset-4'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {inc.code} {inc.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Inciso Article */}
      <article className="space-y-8">
        {/* Inciso Title Header */}
        <header className="space-y-3">
          <div className="font-mono text-xs text-amber-400 tracking-wider">
            {activeInciso.code} / {activeInciso.category.toUpperCase()}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            {activeInciso.title}
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed max-w-2xl font-light">
            {activeInciso.subtitle}
          </p>
        </header>

        {/* Primary Mathematical / Physical Formula */}
        {activeInciso.formula && (
          <div className="py-2">
            <div className="text-center font-mono text-amber-300 text-sm md:text-base py-3 border-y border-white/[0.08] tracking-wider overflow-x-auto">
              {activeInciso.formula}
            </div>
          </div>
        )}

        {/* Dedicated Live Interactive Tool for this Inciso */}
        <div className="space-y-2">
          <IncisoWidget inciso={activeInciso} />
        </div>

        {/* Rigorous Academic Prose Content */}
        <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-light">
          {activeInciso.prose.map((paragraph, pIdx) => (
            <p key={pIdx}>
              {paragraph}
            </p>
          ))}
        </div>

        {/* Invariant Scientific Principles */}
        <div className="space-y-3 pt-6 border-t border-white/[0.08]">
          <div className="font-mono text-xs text-zinc-400 uppercase tracking-wider">
            Invariantes y Principios Físicos del Inciso:
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeInciso.keyInvariants.map((inv, idx) => (
              <div key={idx} className="space-y-1">
                <div className="font-mono text-xs font-semibold text-amber-400">
                  {inv.name}
                </div>
                <div className="text-xs text-zinc-400 font-light leading-relaxed">
                  {inv.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stepper Pagination */}
        <nav className="pt-10 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
          {prevInciso ? (
            <button
              onClick={() => onSelectIncisoId(prevInciso.id)}
              className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-zinc-500 group-hover:-translate-x-0.5 transition-transform" />
              <span>{prevInciso.code} {prevInciso.title}</span>
            </button>
          ) : (
            <div />
          )}

          <div className="text-[11px] text-zinc-600 hidden sm:block">
            INCISO {currentIndex + 1} DE {allIncisos.length}
          </div>

          {nextInciso ? (
            <button
              onClick={() => onSelectIncisoId(nextInciso.id)}
              className="flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium transition-colors ml-auto group"
            >
              <span>{nextInciso.code} {nextInciso.title}</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ) : (
            <div />
          )}
        </nav>
      </article>
    </div>
  );
};
