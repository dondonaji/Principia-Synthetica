/**
 * Estación 04: La Onda, el Círculo y la Geometría del Timbre
 * El fasor rotatorio desenrollado en el tiempo.
 * Desmitificando el "átomo": el seno es la sombra de una rotación circular perfecta.
 * Interactivo con audio inmediato y morphing a Sierra y Cuadrada.
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Volume2, VolumeX, Play } from 'lucide-react';

export const SinePhaseStage: React.FC = () => {
  const [freq, setFreq] = useState<number>(164.81); // E3
  const [amplitude, setAmplitude] = useState<number>(0.75);
  const [waveShape, setWaveShape] = useState<'sine' | 'sawtooth' | 'square'>('sine');
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const trailRef = useRef<number[]>([]);

  useEffect(() => {
    if (isPlayingAudio) {
      fieldAudio.startSustainedTone(freq, waveShape);
      fieldAudio.updateSustainedTone(freq, amplitude * 0.45);
    } else {
      fieldAudio.stopSustainedTone();
    }
    return () => {
      fieldAudio.stopSustainedTone();
    };
  }, [isPlayingAudio, freq, waveShape]);

  useEffect(() => {
    if (isPlayingAudio) {
      fieldAudio.updateSustainedTone(freq, amplitude * 0.45);
    }
  }, [amplitude, isPlayingAudio, freq]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();
    let animId: number;

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) * 0.001);
      lastTime = now;

      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // Rotation speed corresponds to frequency (scaled for smooth visualization)
      const visualSpeed = Math.min(10, Math.max(1.2, Math.log2(freq / 20) * 2.2));
      phaseRef.current += visualSpeed * dt * Math.PI * 2;

      const circleCenterX = Math.min(140, w * 0.22);
      const centerY = h * 0.5;
      const radius = amplitude * (h * 0.35);

      // Rotating phasor on circle
      const pX = circleCenterX + radius * Math.cos(phaseRef.current);
      const pY = centerY - radius * Math.sin(phaseRef.current);

      trailRef.current.unshift(pY);
      const maxHistory = Math.floor(w - circleCenterX - 40);
      if (trailRef.current.length > maxHistory) {
        trailRef.current.length = maxHistory;
      }

      // 1. Center Reference Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(w, centerY);
      ctx.stroke();

      // 2. Reference Unit Circle
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(circleCenterX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Circle Crosshair
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.beginPath();
      ctx.moveTo(circleCenterX - radius - 10, centerY);
      ctx.lineTo(circleCenterX + radius + 10, centerY);
      ctx.moveTo(circleCenterX, centerY - radius - 10);
      ctx.lineTo(circleCenterX, centerY + radius + 10);
      ctx.stroke();

      // 3. Rotating Phasor Vector (Arrow)
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(circleCenterX, centerY);
      ctx.lineTo(pX, pY);
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(pX, pY, 5, 0, Math.PI * 2);
      ctx.fill();

      // 4. Connecting Projection Line (Phasor Tip to Time Axis)
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(pX, pY);
      ctx.lineTo(circleCenterX + radius + 25, pY);
      ctx.stroke();
      ctx.setLineDash([]);

      // 5. Unrolled Waveform into Time Domain
      const waveStartX = circleCenterX + radius + 25;
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 8;
      ctx.beginPath();

      const trail = trailRef.current;
      for (let i = 0; i < trail.length; i++) {
        const x = waveStartX + i;
        const y = trail[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Labels
      ctx.fillStyle = '#71717a';
      ctx.font = '9px monospace';
      ctx.fillText('FASOR ROTATORIO (ω = 2πf)', circleCenterX - 60, centerY + radius + 20);
      ctx.fillText('DOMINIO DEL TIEMPO y(t)', waveStartX + 10, 25);

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [amplitude, freq]);

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          ESTACIÓN 04 / LA GEOMETRÍA DEL TIEMPO
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          La Onda Senoidal: La Sombra de una Rotación
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          El seno <strong>no es un "átomo" natural</strong> (ningún instrumento físico vibra como un seno infinito). Es la proyección unidimensional de un fasor que gira en un círculo a velocidad angular constante $\omega = 2\pi f$. Al desenrollar esa rotación a lo largo del tiempo, nace la forma de onda fundamental.
        </p>
      </header>

      {/* Main Phasor Unrolling Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[240px] md:h-[280px] block select-none" />

        {/* Audio Toggle */}
        <button
          onClick={() => setIsPlayingAudio(!isPlayingAudio)}
          className="absolute top-3 right-3 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded border border-white/[0.1] text-xs font-mono text-white flex items-center gap-1.5 transition-colors"
        >
          {isPlayingAudio ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-400" />}
          <span>{isPlayingAudio ? `${freq} Hz Activo` : 'Activar Sonido'}</span>
        </button>
      </div>

      {/* Control Console */}
      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs space-y-4">
        {/* Frequency & Shape Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">VELOCIDAD ANGULAR (FRECUENCIA f):</span>
              <span className="text-amber-400 font-bold">{freq} Hz</span>
            </div>
            <input
              type="range"
              min="55"
              max="440"
              step="1"
              value={freq}
              onChange={e => setFreq(parseInt(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>55 Hz (La₁)</span>
              <span>110 Hz (La₂)</span>
              <span>220 Hz (La₃)</span>
              <span>440 Hz (La₄)</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-zinc-400 block">COMPARAR FORMA Y TIMBRE EN VIVO:</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setWaveShape('sine')}
                className={`py-2 px-3 rounded text-[11px] font-bold border transition-colors ${
                  waveShape === 'sine'
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-black/40 text-zinc-300 border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                Seno Puro
              </button>
              <button
                onClick={() => setWaveShape('sawtooth')}
                className={`py-2 px-3 rounded text-[11px] font-bold border transition-colors ${
                  waveShape === 'sawtooth'
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-black/40 text-zinc-300 border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                Sierra (Todos)
              </button>
              <button
                onClick={() => setWaveShape('square')}
                className={`py-2 px-3 rounded text-[11px] font-bold border transition-colors ${
                  waveShape === 'square'
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-black/40 text-zinc-300 border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                Cuadrada (Impar)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Insight Prompt */}
      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1 space-y-1">
        <div className="text-zinc-200 font-medium">Contraste Tímbrico Inmediato:</div>
        <div>
          Alterna entre <strong>Seno Puro</strong> (cero armónicos, un sonido opaco y redondo), <strong>Sierra</strong> (borde afilado, todos los armónicos enteros, sonido denso y brillante) y <strong>Cuadrada</strong> (anulación de armónicos pares, timbre hueco como clarinete). El oído reconoce la silueta geométrica al instante.
        </div>
      </div>
    </div>
  );
};
