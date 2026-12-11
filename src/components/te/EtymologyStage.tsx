/**
 * Estación 03: Por Qué se Llama "Síntesis"
 * La resolución del problema inverso de Fourier:
 * Del silencio a la construcción acústica sumando ondas elementales.
 * ¡Totalmente interactivo y con audio reactivo en tiempo real!
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Volume2, Play, Sparkles } from 'lucide-react';

export const EtymologyStage: React.FC = () => {
  // Additive synthesis state: Partial 1 (fundamental), 2, 3, 4, 5
  const [partials, setPartials] = useState<number[]>([1.0, 0.0, 0.0, 0.0, 0.0]);
  const [baseFreq, setBaseFreq] = useState<number>(130.81); // C3
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio update
  useEffect(() => {
    if (isPlaying) {
      fieldAudio.startSustainedTone(baseFreq, 'sine');
      fieldAudio.triggerHarmonics(baseFreq, partials, 0.7);
    }
    const interval = setInterval(() => {
      if (isPlaying) {
        fieldAudio.triggerHarmonics(baseFreq, partials, 0.65);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [partials, baseFreq, isPlaying]);

  const setPartialGain = (index: number, val: number) => {
    const next = [...partials];
    next[index] = val;
    setPartials(next);
  };

  // Real-time Waveform Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = canvas.clientWidth);
    let h = (canvas.height = canvas.clientHeight);

    let animId: number;
    let t = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) * 0.001);
      lastTime = now;
      t += dt * 3.0;

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // Draw center 0V line
      const centerY = h * 0.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(w, centerY);
      ctx.stroke();

      // 1. Draw individual constituent partials (faint background waves)
      const colors = ['#f59e0b', '#06b6d4', '#10b981', '#a855f7', '#ec4899'];
      partials.forEach((amp, idx) => {
        if (amp <= 0.02) return;
        const n = idx + 1;
        ctx.strokeStyle = colors[idx];
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < w; x += 3) {
          const phase = (x / w) * Math.PI * 4 * n + t * n * 1.5;
          const y = centerY - Math.sin(phase) * (amp * 28);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      ctx.globalAlpha = 1.0;

      // 2. Draw the resulting SUMMED SYNTHETIC WAVE (The composite result)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.beginPath();

      for (let x = 0; x < w; x += 2) {
        let sumY = 0;
        partials.forEach((amp, idx) => {
          const n = idx + 1;
          const phase = (x / w) * Math.PI * 4 * n + t * n * 1.5;
          sumY += Math.sin(phase) * (amp * 28);
        });
        const y = centerY - sumY;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [partials]);

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          ESTACIÓN 03 / ONTOLOGÍA & ETIMOLOGÍA
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          ¿Por Qué se le Llama "Síntesis"?
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          El término proviene del griego <span className="font-mono text-amber-300">σύνθεσις</span>: <em>syn</em> (juntos) + <em>thesis</em> (colocación). 
          Un violín o una campana existen en la materia física y los micrófonos solo pueden <strong>analizarlos</strong> (descomponerlos). En un sintetizador ocurre el proceso inverso: <strong>desde el silencio absoluto</strong>, sumamos y modelamos componentes elementales para componer un cuerpo acústico que antes no existía.
        </p>
      </header>

      {/* Main Composite Oscilloscope Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[220px] md:h-[260px] block select-none" />

        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-white/[0.06] text-xs font-mono text-zinc-400">
          FORMA DE ONDA COMPUESTA: <span className="text-white font-bold">x(t) = ∑ An · sin(2π n f0 t)</span>
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="absolute top-3 right-3 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded border border-white/[0.1] text-xs font-mono text-white flex items-center gap-1.5 transition-colors"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>{isPlaying ? 'Audio Activo' : 'Audio en Pausa'}</span>
        </button>
      </div>

      {/* Tactile Additive Faders (Building the sound element by element) */}
      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs space-y-4">
        <div className="flex justify-between items-center text-zinc-400">
          <span>SUMAR ELEMENTOS CONSTITUTIVOS (PARCIALES DE FOURIER):</span>
          <span className="text-amber-400">FUNDAMENTAL: {baseFreq.toFixed(1)} Hz</span>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {partials.map((amp, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 p-2 bg-black/40 rounded border border-white/[0.04]">
              <span className="text-[11px] text-zinc-400 font-bold">{idx + 1}× f₀</span>
              <span className="text-[10px] text-zinc-600">{(baseFreq * (idx + 1)).toFixed(0)} Hz</span>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={amp}
                onChange={e => setPartialGain(idx, parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <span className="text-[11px] text-amber-400">{Math.round(amp * 100)}%</span>
            </div>
          ))}
        </div>

        {/* Quick Timbre Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
          <span className="text-[11px] text-zinc-500">PRESITUAR FORMA:</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPartials([1.0, 0.0, 0.0, 0.0, 0.0])}
              className="px-2.5 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 rounded text-[11px]"
            >
              1. Seno Aislado
            </button>
            <button
              onClick={() => setPartials([1.0, 0.5, 0.33, 0.25, 0.2])}
              className="px-2.5 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 rounded text-[11px]"
            >
              2. Diente de Sierra (1/n)
            </button>
            <button
              onClick={() => setPartials([1.0, 0.0, 0.33, 0.0, 0.2])}
              className="px-2.5 py-1 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 rounded text-[11px]"
            >
              3. Onda Cuadrada (Impares)
            </button>
          </div>
        </div>
      </div>

      {/* Tactile Insight Prompt */}
      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1 space-y-1">
        <div className="text-zinc-200 font-medium">Observación Táctil:</div>
        <div>
          Comienza con solo el parcial 1 (un tono plano y hueco). Ahora eleva los parciales 2, 3 y 4: <strong>escucha cómo el brillo y el grosor del sonido aparecen al sumar ondas</strong>. La línea blanca curva en la pantalla no es un dibujo: es la suma física de las tensiones eléctricas que empujarán el cono del altavoz.
        </div>
      </div>
    </div>
  );
};
