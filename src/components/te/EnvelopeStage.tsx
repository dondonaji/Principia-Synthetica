/**
 * Stage 05: De Pitido Estático a Sonido con Vida (Envolventes ADSR)
 * Shaping the breath and dynamic lifetime of acoustic energy
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Sparkles } from 'lucide-react';

export const EnvelopeStage: React.FC = () => {
  const [attack, setAttack] = useState<number>(0.04);
  const [decay, setDecay] = useState<number>(0.25);
  const [sustain, setSustain] = useState<number>(0.45);
  const [release, setRelease] = useState<number>(0.35);

  const [isPlayingTrigger, setIsPlayingTrigger] = useState<boolean>(false);
  const playheadProgressRef = useRef<number>(0);
  const animIdRef = useRef<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerNote = (freq: number = 220) => {
    setIsPlayingTrigger(true);
    playheadProgressRef.current = 0;
    fieldAudio.triggerEnvelopeNote(freq, attack, decay, sustain, release, 0.4);

    const totalDur = (attack + decay + 0.4 + release) * 1000;
    setTimeout(() => {
      setIsPlayingTrigger(false);
      playheadProgressRef.current = 0;
    }, totalDur);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        triggerNote(220);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [attack, decay, sustain, release]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) * 0.001;
      lastTime = now;

      const width = (canvas.width = canvas.clientWidth);
      const height = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#07080a';
      ctx.fillRect(0, 0, width, height);

      const padX = 20;
      const padY = 24;
      const graphW = width - padX * 2;
      const graphH = height - padY * 2;
      const baseLineY = height - padY;

      const holdTime = 0.4;
      const totalTime = attack + decay + holdTime + release;

      const x0 = padX;
      const xA = padX + (attack / totalTime) * graphW;
      const xD = xA + (decay / totalTime) * graphW;
      const xH = xD + (holdTime / totalTime) * graphW;
      const xR = padX + graphW;

      const yPeak = padY + 8;
      const ySustain = baseLineY - sustain * (graphH - 8);

      // Filled Area
      ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.beginPath();
      ctx.moveTo(x0, baseLineY);
      ctx.lineTo(xA, yPeak);
      ctx.lineTo(xD, ySustain);
      ctx.lineTo(xH, ySustain);
      ctx.lineTo(xR, baseLineY);
      ctx.closePath();
      ctx.fill();

      // Envelope Stroke
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, baseLineY);
      ctx.lineTo(xA, yPeak);
      ctx.lineTo(xD, ySustain);
      ctx.lineTo(xH, ySustain);
      ctx.lineTo(xR, baseLineY);
      ctx.stroke();

      // Base line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, baseLineY);
      ctx.lineTo(width, baseLineY);
      ctx.stroke();

      // Playhead cursor
      if (isPlayingTrigger) {
        playheadProgressRef.current += dt / totalTime;
        const currentPlayheadX = padX + Math.min(1.0, playheadProgressRef.current) * graphW;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(currentPlayheadX, padY);
        ctx.lineTo(currentPlayheadX, baseLineY);
        ctx.stroke();
      }

      animIdRef.current = requestAnimationFrame(loop);
    };

    animIdRef.current = requestAnimationFrame(loop);
    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [attack, decay, sustain, release, isPlayingTrigger]);

  const applyPreset = (a: number, d: number, s: number, r: number) => {
    setAttack(a);
    setDecay(d);
    setSustain(s);
    setRelease(r);
  };

  return (
    <section className="space-y-8">
      {/* Chapter Title */}
      <header className="space-y-3">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          05 / CONTROL DEL TIEMPO
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          De Pitido Muerto a Sonido con Vida: La Envolvente
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed max-w-2xl font-light">
          Un sonido que dura eternamente al mismo nivel es un zumbido de laboratorio.
          En la música y la naturaleza, el sonido <strong className="text-white font-medium">nace, respira y muere</strong>. La envolvente ADSR gobierna la energía temporal: Ataque, Decaimiento, Sostenimiento y Relajación.
        </p>
      </header>

      {/* Seamless ADSR Canvas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
          <span>CURVA TEMPORAL ADSR</span>
          <span>{isPlayingTrigger ? '● EN EMISIÓN' : 'PULSA ESPACIO PARA DISPARAR'}</span>
        </div>

        <canvas
          ref={canvasRef}
          className="w-full h-[200px] md:h-[240px] block border-y border-white/[0.08]"
        />
      </div>

      {/* Sleek Inline Controls (4 Horizontal Columns) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-2">
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-zinc-400">ATTACK:</span>
            <span className="text-amber-400">{(attack * 1000).toFixed(0)} ms</span>
          </div>
          <input
            type="range"
            min="0.01"
            max="1.2"
            step="0.01"
            value={attack}
            onChange={e => setAttack(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-zinc-400">DECAY:</span>
            <span className="text-amber-400">{(decay * 1000).toFixed(0)} ms</span>
          </div>
          <input
            type="range"
            min="0.05"
            max="1.2"
            step="0.02"
            value={decay}
            onChange={e => setDecay(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-zinc-400">SUSTAIN:</span>
            <span className="text-cyan-400">{(sustain * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={sustain}
            onChange={e => setSustain(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-zinc-400">RELEASE:</span>
            <span className="text-amber-400">{(release * 1000).toFixed(0)} ms</span>
          </div>
          <input
            type="range"
            min="0.05"
            max="1.8"
            step="0.02"
            value={release}
            onChange={e => setRelease(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
        </div>
      </div>

      {/* Minimalist Action & Presets Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <span>Presets:</span>
          <button
            onClick={() => applyPreset(0.01, 0.25, 0.0, 0.2)}
            className="hover:text-amber-400 underline underline-offset-4"
          >
            Pluck
          </button>
          <span>·</span>
          <button
            onClick={() => applyPreset(0.04, 0.15, 0.75, 0.25)}
            className="hover:text-amber-400 underline underline-offset-4"
          >
            Brass
          </button>
          <span>·</span>
          <button
            onClick={() => applyPreset(0.8, 0.6, 0.85, 1.2)}
            className="hover:text-amber-400 underline underline-offset-4"
          >
            Pad
          </button>
        </div>

        <button
          onClick={() => triggerNote(220)}
          className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Disparar Nota (Espacio)</span>
        </button>
      </div>

      {/* Editorial Body Text */}
      <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-light">
        <p>
          En los sintetizadores analógicos de Robert Moog, la envolvente no se calculaba con código: se construía físicamente con un <strong className="text-white font-medium">circuito capacitivo RC</strong>. Un condensador se cargaba exponencialmente a través de una resistencia para el ataque, y se descargaba a tierra para el decaimiento y la liberación.
        </p>
      </div>
    </section>
  );
};
