/**
 * Minimalist Editorial Navigation Header
 * Zero-box discipline: Clean typography, mode toggle, and discrete audio controls
 */

import React from 'react';
import { Volume2, VolumeX, BookOpen, Sparkles, Layers } from 'lucide-react';

export type ViewMode = 'field_guide' | 'treatise';

interface NavigationManualProps {
  viewMode: ViewMode;
  onSelectViewMode: (mode: ViewMode) => void;
  currentIncisoCode?: string;
  isMuted: boolean;
  onToggleMute: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
}

export const NavigationManual: React.FC<NavigationManualProps> = ({
  viewMode,
  onSelectViewMode,
  currentIncisoCode = '1.1',
  isMuted,
  onToggleMute,
  volume,
  onVolumeChange,
}) => {
  return (
    <header className="w-full bg-[#050608]/90 backdrop-blur-md border-b border-white/[0.06] sticky top-0 z-50 select-none">
      <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between gap-6">
        {/* Brand Wordmark & Mode Badge */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold tracking-widest text-zinc-100 uppercase whitespace-nowrap">
            Principia Synthetica
          </span>
          <span className="text-zinc-600 font-mono text-xs hidden sm:inline">/</span>
          <span className="text-zinc-400 font-mono text-xs hidden sm:inline">
            {viewMode === 'treatise' ? `TRATADO ${currentIncisoCode}` : 'CURSO RÁPIDO'}
          </span>
        </div>

        {/* View Mode Switcher (Clean Typographic Links, No chunky box tabs!) */}
        <nav className="flex items-center gap-6 text-xs font-mono">
          <button
            onClick={() => onSelectViewMode('field_guide')}
            className={`transition-colors relative py-1 ${
              viewMode === 'field_guide'
                ? 'text-amber-400 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span>Exploración Interactiva (14 Pasos)</span>
            {viewMode === 'field_guide' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-amber-400" />
            )}
          </button>

          <button
            onClick={() => onSelectViewMode('treatise')}
            className={`transition-colors relative py-1 ${
              viewMode === 'treatise'
                ? 'text-amber-400 font-bold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span>Tratado Académico (25 Incisos)</span>
            {viewMode === 'treatise' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-amber-400" />
            )}
          </button>
        </nav>

        {/* Discrete Master Audio Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMute}
            className={`transition-colors p-1 ${
              isMuted ? 'text-zinc-600 hover:text-zinc-400' : 'text-amber-400 hover:text-amber-300'
            }`}
            title={isMuted ? 'Activar sonido' : 'Silenciar'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
