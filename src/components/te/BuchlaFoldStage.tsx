/**
 * Stage 08: La Costa Oeste de Buchla (Plegar en Lugar de Filtrar)
 * Don Buchla (1973): Harmonic generation via non-linear diode wavefolding
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Sparkles } from 'lucide-react';

export const BuchlaFoldStage: React.FC = () => {
  const [folds, setFolds] = useState<number>(3.2);
  const [basePitch, setBasePitch] = useState<number>(146.83);
  const [isTriggering, setIsTriggering] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerBuchlaSound = () => {
    setIsTriggering(true);
    fieldAudio.triggerBuchlaFold(basePitch, folds, 0.9);
    setTimeout(() => setIsTriggering(false), 900);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = (canvas.width = canvas.clientWidth);
    const height = (canvas.height = canvas.clientHeight);

    ctx.fillStyle = '#07080a';
    ctx.fillRect(0, 0, width, height);

    const centerY = height * 0.5;
    const padX = 20;
    const numPoints = width - padX * 2;
    const railLimit = height * 0.35;

    // Folding Rails (+/- 1.0)
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);

    ctx.beginPath();
    ctx.moveTo(padX, centerY - railLimit);
    ctx.lineTo(width - padX, centerY - railLimit);
    ctx.moveTo(padX, centerY + railLimit);
    ctx.lineTo(width - padX, centerY + railLimit);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ef4444';
    ctx.font = '10px monospace';
    ctx.fillText('+1.0 UMBRAL DIODO', padX + 5, centerY - railLimit - 6);
    ctx.fillText('-1.0 UMBRAL DIODO', padX + 5, centerY + railLimit + 14);

    // Folded Waveform
    ctx.strokeStyle = folds > 1.2 ? '#f59e0b' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const cycles = 3;

    for (let i = 0; i < numPoints; i++) {
      const t = (i / numPoints) * Math.PI * 2 * cycles;
      const pureSine = Math.sin(t) * folds;

      let folded = pureSine;
      while (Math.abs(folded) > 1.0) {
        if (folded > 1.0) folded = 2.0 - folded;
        else if (folded < -1.0) folded = -2.0 - folded;
      }

      const py = centerY - folded * railLimit;
      const px = padX + i;

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }, [folds, basePitch]);

  return (
    <section className="space-y-8">
      {/* Chapter Title */}
      <header className="space-y-3">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          08 / DON BUCHLA (BERKELEY, 1973)
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          La Costa Oeste de Buchla: Plegar en Vez de Filtrar
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed max-w-2xl font-light">
          Bob Moog (Costa Este) partía de una onda rica y usaba un filtro paso-bajo para recortarla.
          Don Buchla (Costa Oeste) tomó el camino inverso: partió de un <strong className="text-white font-medium">seno puro y silencioso</strong>, y en lugar de filtrarlo, lo empujó contra diodos que <span className="font-mono text-amber-400">doblan la onda sobre sí misma</span>.
        </p>
      </header>

      {/* Seamless Wavefolder Canvas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
          <span>BUCHLA 259: PLEGADO NO LINEAL CONTRA RIELES DE VOLTAJE</span>
          <span className="text-amber-400">
            {folds <= 1.0 ? 'SENO PURO' : `${folds.toFixed(1)}x PLIEGUES ARMÓNICOS`}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          className="w-full h-[240px] md:h-[280px] block border-y border-white/[0.08]"
        />
      </div>

      {/* Sleek Inline Controls */}
      <div className="flex flex-wrap items-center justify-between gap-6 py-2">
        <div className="flex items-center gap-4 flex-1 min-w-[260px]">
          <span className="text-xs font-mono text-zinc-400 w-36 whitespace-nowrap">PLIEGUES:</span>
          <input
            type="range"
            min="0.8"
            max="4.8"
            step="0.1"
            value={folds}
            onChange={e => {
              const val = parseFloat(e.target.value);
              setFolds(val);
              fieldAudio.triggerBuchlaFold(basePitch, val, 0.4);
            }}
            className="flex-1 accent-amber-400"
          />
          <span className="text-xs font-mono text-amber-400 w-16 text-right">
            {folds.toFixed(1)}x
          </span>
        </div>

        <button
          onClick={triggerBuchlaSound}
          className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Disparar Timbre Buchla</span>
        </button>
      </div>

      {/* Editorial Body Text */}
      <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-light">
        <p>
          En la electrónica común, cuando una señal supera el límite de un circuito se produce un recorte plano (<span className="font-mono text-zinc-400">clipping</span>).
          El circuito de Don Buchla utiliza diodos en oposición para que la energía que supera el umbral <strong className="text-white font-medium">rebote hacia adentro</strong>.
        </p>
        <p>
          Cada pliegue sucesivo añade nuevos sobretonos a la vibración, logrando el timbre percusivo, acuático o metálico (los famosos "bongos de Buchla") sin haber tocado un solo filtro paso-bajo.
        </p>
      </div>
    </section>
  );
};
