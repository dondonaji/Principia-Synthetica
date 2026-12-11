/**
 * Formal Scientific Chapter Reader with Subtopics & Estancias
 * Academic navigation across stages: Fundamento -> Circuito -> Laboratorio -> Desafío
 */

import React, { useState } from 'react';
import { ChapterSection, TREATISE_CHAPTERS } from '../data/chapters';
import { ChevronLeft, ChevronRight, Binary, Cpu, Layers, BookOpen, Compass } from 'lucide-react';

interface ChapterReaderProps {
  chapter: ChapterSection;
  onSelectChapterId: (id: string) => void;
  onOpenLab?: () => void;
}

export const ChapterReader: React.FC<ChapterReaderProps> = ({
  chapter,
  onSelectChapterId,
  onOpenLab,
}) => {
  const [selectedSubtopicIndex, setSelectedSubtopicIndex] = useState<number>(0);
  const [selectedEstanciaIndex, setSelectedEstanciaIndex] = useState<number>(0);

  const activeSubtopic = chapter.subtopics[selectedSubtopicIndex] || chapter.subtopics[0];
  const activeEstancia = activeSubtopic?.estancias[selectedEstanciaIndex] || activeSubtopic?.estancias[0];

  const currentChapterIndex = TREATISE_CHAPTERS.findIndex(c => c.id === chapter.id);
  const prevChapter = currentChapterIndex > 0 ? TREATISE_CHAPTERS[currentChapterIndex - 1] : null;
  const nextChapter = currentChapterIndex < TREATISE_CHAPTERS.length - 1 ? TREATISE_CHAPTERS[currentChapterIndex + 1] : null;

  return (
    <article className="w-full bg-slate-900/70 border border-slate-800 rounded-xl p-6 md:p-8 space-y-7">
      {/* Chapter Title & Subtitle Header */}
      <div className="space-y-2 border-b border-slate-800 pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-mono">
          <span>Tratado Físico-Matemático</span>
          <span aria-hidden="true">·</span>
          <span>Acústica de Señales</span>
          <span aria-hidden="true">·</span>
          <span>{chapter.id.toUpperCase()}</span>
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
          {chapter.title}
        </h2>
        <p className="text-sm md:text-base text-slate-300 font-light">
          {chapter.subtitle}
        </p>
      </div>

      {/* Subtopics Tabs Strip */}
      {chapter.subtopics.length > 1 && (
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            <span>Subtemas del Capítulo</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {chapter.subtopics.map((sub, idx) => (
              <button
                key={sub.id}
                onClick={() => {
                  setSelectedSubtopicIndex(idx);
                  setSelectedEstanciaIndex(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedSubtopicIndex === idx
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {sub.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Estancias (Stages) Segmented Navigation */}
      {activeSubtopic && activeSubtopic.estancias.length > 1 && (
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-300">Estancias de Aprendizaje:</span>
          </div>
          <div className="flex items-center gap-1.5">
            {activeSubtopic.estancias.map((est, eIdx) => (
              <button
                key={est.id}
                onClick={() => setSelectedEstanciaIndex(eIdx)}
                className={`px-3 py-1 rounded-md text-xs font-mono transition-colors ${
                  selectedEstanciaIndex === eIdx
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {est.stageName.split(':')[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Estancia Academic Content */}
      {activeEstancia ? (
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              {activeEstancia.stageName}
            </span>
            <h3 className="text-lg font-bold text-white">
              {activeEstancia.title}
            </h3>
          </div>

          {/* Equation Callout */}
          {activeEstancia.equation && (
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
              <div className="text-amber-300 font-mono text-sm md:text-base tracking-wide overflow-x-auto py-1">
                {activeEstancia.equation}
              </div>
            </div>
          )}

          {/* Prose Content */}
          <div className="space-y-4 text-sm md:text-base text-slate-300 leading-relaxed font-normal">
            {activeEstancia.content.map((p, idx) => (
              <p key={idx} className="text-justify font-light">
                {p}
              </p>
            ))}
          </div>
        </div>
      ) : null}

      {/* Master Cardinal Mathematical Invariant */}
      {chapter.mathFormula && !activeEstancia?.equation && (
        <div className="bg-slate-950 p-4 md:p-5 rounded-lg border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <Binary className="w-3.5 h-3.5 text-amber-400" />
            <span>Fundamento Matemático Cardinal</span>
          </div>
          <div className="py-2 text-center text-amber-300 font-mono text-sm md:text-base tracking-wide overflow-x-auto">
            {chapter.mathFormula}
          </div>
        </div>
      )}

      {/* Key Principles Matrix */}
      <div className="space-y-3 pt-4 border-t border-slate-800">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5 text-amber-500" />
          <span>Principios Físicos e Invariantes del Capítulo</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {chapter.keyPrinciples.map((kp, idx) => (
            <div
              key={idx}
              className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-800/80 space-y-1.5"
            >
              <div className="text-xs font-semibold text-amber-300 font-mono">
                {kp.term}
              </div>
              <p className="text-xs text-slate-400 leading-normal">
                {kp.definition}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination Navigation */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-800 text-xs">
        {prevChapter ? (
          <button
            onClick={() => {
              onSelectChapterId(prevChapter.id);
              setSelectedSubtopicIndex(0);
              setSelectedEstanciaIndex(0);
            }}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="truncate max-w-[200px]">{prevChapter.title.split(':')[0]}</span>
          </button>
        ) : (
          <div />
        )}

        {nextChapter ? (
          <button
            onClick={() => {
              onSelectChapterId(nextChapter.id);
              setSelectedSubtopicIndex(0);
              setSelectedEstanciaIndex(0);
            }}
            className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors ml-auto"
          >
            <span className="truncate max-w-[200px]">{nextChapter.title.split(':')[0]}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </article>
  );
};
