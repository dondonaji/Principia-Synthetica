/**
 * Top Bar Header Component
 * Strict compliance with Top Bar Contract:
 * [Brand Wordmark] - [4 concise single-line links] - [1 Primary Action Button]
 */

import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export type MainSectionTab = 'tratado' | 'nicho' | 'desafios' | 'laboratorio';

interface HeaderProps {
  activeTab: MainSectionTab;
  onSelectTab: (tab: MainSectionTab) => void;
  isPlaying: boolean;
  onToggleAudio: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  isPlaying,
  onToggleAudio,
}) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
      {/* Zone 1: Brand Wordmark */}
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onSelectTab('tratado');
        }}
        className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors"
      >
        Principia Synthetica
      </a>

      {/* Zone 2: 4 concise single-line nav links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
        <button
          onClick={() => onSelectTab('tratado')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'tratado' ? 'text-amber-400 font-semibold underline underline-offset-4' : ''
          }`}
        >
          Tratado Teórico
        </button>
        <button
          onClick={() => onSelectTab('nicho')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'nicho' ? 'text-amber-400 font-semibold underline underline-offset-4' : ''
          }`}
        >
          Sintes de Nicho & Prophet
        </button>
        <button
          onClick={() => onSelectTab('desafios')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'desafios' ? 'text-amber-400 font-semibold underline underline-offset-4' : ''
          }`}
        >
          Desafíos de Deducción
        </button>
        <button
          onClick={() => onSelectTab('laboratorio')}
          className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'laboratorio' ? 'text-amber-400 font-semibold underline underline-offset-4' : ''
          }`}
        >
          Laboratorio GPU WebGL2
        </button>
      </nav>

      {/* Zone 3: 1 Primary Action Button */}
      <div className="flex items-center shrink-0">
        <button
          onClick={onToggleAudio}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
            isPlaying
              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
          }`}
        >
          {isPlaying ? (
            <>
              <Volume2 className="w-4 h-4 text-slate-950" />
              <span>Audio Activo</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-slate-400" />
              <span>Activar Motor de Audio</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
