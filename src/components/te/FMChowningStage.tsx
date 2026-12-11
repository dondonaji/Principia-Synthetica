/**
 * Stage 07: La Explosión de la Síntesis FM (John Chowning, 1973)
 * The shift from slow vibrato LFO into audio-rate timbral explosion
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Sparkles } from 'lucide-react';

export const FMChowningStage: React.FC = () => {
  const [carrierFreq, setCarrierFreq] = useState<number>(220);
  const [modFreq, setModFreq] = useState<number>(6);
  const [modIndex, setModIndex] = useState<number>(2.5);
  const [isTriggering, setIsTriggering] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animIdRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  const triggerFMSound = () => {
    setIsTriggering(true);
    fieldAudio.triggerFM(carrierFreq, modFreq, modIndex, 1.4);
    setTimeout(() => setIsTriggering(false), 1400);
  };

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

      phaseRef.current += dt * 4.0;

      const centerY = height * 0.5;
      const numPoints = width - 40;
      const startX = 20;

      ctx.strokeStyle = modFreq < 20 ? '#38bdf8' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();

      const timeScale = 0.035;

      for (let i = 0; i < numPoints; i++) {
        const t = (i / numPoints) * timeScale + (phaseRef.current * 0.05);

        const wc = carrierFreq * 0.15;
        const wm = modFreq * 0.15;

        const instantaneousPhase = wc * t + modIndex * Math.sin(wm * t);
        const yVal = Math.sin(instantaneousPhase) * (height * 0.35);

        const px = startX + i;
        const py = centerY - yVal;

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      animIdRef.current = requestAnimationFrame(loop);
    };

    animIdRef.current = requestAnimationFrame(loop);
    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [carrierFreq, modFreq, modIndex]);

  const applyPreset = (c: number, m: number, beta: number) => {
    setCarrierFreq(c);
    setModFreq(m);
    setModIndex(beta);
  };

  return (
    <section className="space-y-8">
      {/* Chapter Title */}
      <header className="space-y-3">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          07 / JOHN CHOWNING (STANFORD, 1973)
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          La Magia de la FM: Cuando una Onda Muerde a Otra
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed max-w-2xl font-light">
          ¿Qué ocurre si la frecuencia de una onda es gobernada por otra onda?
          Si la modulación es lenta (&lt; 20 Hz), escuchamos un vaivén (<strong className="text-white font-medium">vibrato</strong>).
          Pero en el instante en que la moduladora supera los 20 Hz hacia el rango audible, el vibrato desaparece y la onda <span className="font-mono text-amber-400">estalla de golpe en un espectro armónico de campana</span>.
        </p>
      </header>

      {/* Seamless FM Waveform Canvas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
          <span>PORTADORA (fc: {carrierFreq} Hz) + MODULADORA (fm: {modFreq} Hz)</span>
          <span className={modFreq < 20 ? 'text-cyan-400' : 'text-amber-400'}>
            {modFreq < 20 ? '● VIBRATO LENTO (SUB-AUDIO)' : '★ MODULACIÓN EN FRECUENCIA (FM)'}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          className="w-full h-[240px] md:h-[280px] block border-y border-white/[0.08]"
        />
      </div>

      {/* Sleek Inline Mechanical Controls */}
      <div className="space-y-5 py-2">
        {/* Modulator Frequency */}
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-zinc-400 w-36 whitespace-nowrap">VELOCIDAD fm:</span>
          <input
            type="range"
            min="2"
            max="660"
            step="2"
            value={modFreq}
            onChange={e => {
              const val = parseInt(e.target.value);
              setModFreq(val);
              fieldAudio.triggerFM(carrierFreq, val, modIndex, 0.5);
            }}
            className="flex-1 accent-amber-400"
          />
          <span className={`text-xs font-mono w-24 text-right ${modFreq < 20 ? 'text-cyan-400' : 'text-amber-400'}`}>
            {modFreq} Hz
          </span>
        </div>

        {/* Modulation Index */}
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-zinc-400 w-36 whitespace-nowrap">ÍNDICE β (FUERZA):</span>
          <input
            type="range"
            min="0"
            max="6"
            step="0.1"
            value={modIndex}
            onChange={e => {
              const val = parseFloat(e.target.value);
              setModIndex(val);
              fieldAudio.triggerFM(carrierFreq, modFreq, val, 0.5);
            }}
            className="flex-1 accent-amber-400"
          />
          <span className="text-xs font-mono text-amber-400 w-24 text-right">
            β = {modIndex.toFixed(1)}
          </span>
        </div>

        {/* Presets and Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <span>Ratios Chowning:</span>
            <button
              onClick={() => applyPreset(220, 220 * 1.414, 3.5)}
              className="hover:text-amber-400 underline underline-offset-4"
            >
              Campana de Bronce (1:√2)
            </button>
            <span>·</span>
            <button
              onClick={() => applyPreset(220, 220, 2.2)}
              className="hover:text-amber-400 underline underline-offset-4"
            >
              Trompeta (1:1)
            </button>
            <span>·</span>
            <button
              onClick={() => applyPreset(220, 660, 1.8)}
              className="hover:text-amber-400 underline underline-offset-4"
            >
              Clarinete (1:3)
            </button>
          </div>

          <button
            onClick={triggerFMSound}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Disparar Acústica FM</span>
          </button>
        </div>
      </div>

      {/* Editorial Body Text */}
      <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-light">
        <p>
          Antes de 1973, construir el timbre inarmónico de una campana requería docenas de osciladores aditivos sumados individualmente.
          Chowning demostró que <strong className="text-white font-medium">solo dos osciladores senoidales</strong>, al modularse a gran velocidad, generan analíticamente infinitas bandas laterales simétricas dictadas por las <span className="font-mono text-amber-400">funciones de Bessel (Jn)</span>. Este descubrimiento salvó la viabilidad de la síntesis digital en los años 80 con el Yamaha DX7.
        </p>
      </div>
    </section>
  );
};
