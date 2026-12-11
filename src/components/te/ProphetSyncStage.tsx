/**
 * Stage 06: El Rugido del Prophet-5: Oscillator Hard Sync
 * Dave Smith & Doug Curtis (CEM3340): Forcing phase discontinuities between master and slave
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Sparkles } from 'lucide-react';

export const ProphetSyncStage: React.FC = () => {
  const [masterFreq, setMasterFreq] = useState<number>(130.81);
  const [slaveFreq, setSlaveFreq] = useState<number>(360);
  const [syncEnabled, setSyncEnabled] = useState<boolean>(true);
  const [isTriggering, setIsTriggering] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animIdRef = useRef<number | null>(null);

  const triggerSyncNote = () => {
    setIsTriggering(true);
    fieldAudio.triggerProphetSync(masterFreq, slaveFreq, syncEnabled, 1.0);
    setTimeout(() => setIsTriggering(false), 1000);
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

      const numSamples = width - 40;
      const startX = 20;

      const mRatio = masterFreq / 60.0;
      const sRatio = slaveFreq / 60.0;

      const topCenterY = height * 0.28;
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();

      let mSyncPoints: number[] = [];

      for (let x = 0; x < numSamples; x++) {
        const t = (x / numSamples) * 3.0;
        const mPhase = (t * mRatio) % 1.0;
        const mWave = (mPhase * 2 - 1) * (height * 0.16);

        if (x > 0) {
          const prevPhase = (((x - 1) / numSamples) * 3.0 * mRatio) % 1.0;
          if (mPhase < prevPhase) {
            mSyncPoints.push(startX + x);
          }
        }

        if (x === 0) ctx.moveTo(startX + x, topCenterY - mWave);
        else ctx.lineTo(startX + x, topCenterY - mWave);
      }
      ctx.stroke();

      ctx.fillStyle = '#71717a';
      ctx.font = '10px monospace';
      ctx.fillText(`OSC 1 MAESTRO (${masterFreq.toFixed(0)} Hz)`, startX, topCenterY - height * 0.18);

      // Vertical Sync Strobes
      if (syncEnabled) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.setLineDash([2, 4]);
        for (let sx of mSyncPoints) {
          ctx.beginPath();
          ctx.moveTo(sx, 10);
          ctx.lineTo(sx, height - 10);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // Slave Oscillator
      const botCenterY = height * 0.74;
      ctx.strokeStyle = syncEnabled ? '#f59e0b' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();

      let currentSlavePhase = 0;

      for (let x = 0; x < numSamples; x++) {
        const curScreenX = startX + x;
        const inc = (sRatio / numSamples) * 3.0;

        if (syncEnabled && mSyncPoints.includes(curScreenX)) {
          currentSlavePhase = 0;
        } else {
          currentSlavePhase = (currentSlavePhase + inc) % 1.0;
        }

        const sWave = (currentSlavePhase * 2 - 1) * (height * 0.18);

        if (x === 0) ctx.moveTo(curScreenX, botCenterY - sWave);
        else ctx.lineTo(curScreenX, botCenterY - sWave);
      }
      ctx.stroke();

      ctx.fillStyle = syncEnabled ? '#f59e0b' : '#38bdf8';
      ctx.font = '10px monospace';
      ctx.fillText(
        syncEnabled
          ? `OSC 2 ESCLAVO (FRACTURADO A ${slaveFreq.toFixed(0)} Hz)`
          : `OSC 2 ESCLAVO (LIBRE / SIN SYNC)`,
        startX,
        botCenterY - height * 0.18
      );

      animIdRef.current = requestAnimationFrame(loop);
    };

    animIdRef.current = requestAnimationFrame(loop);
    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [masterFreq, slaveFreq, syncEnabled]);

  return (
    <section className="space-y-8">
      {/* Chapter Title */}
      <header className="space-y-3">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          06 / PROPHET-5 (DAVE SMITH, 1978)
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          El Rugido del Prophet-5: Oscillator Hard Sync
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed max-w-2xl font-light">
          En los sintetizadores polifónicos de Dave Smith, el timbre no solo se filtraba.
          Con el chip <strong className="text-white font-medium">CEM3340</strong>, cada vez que el Oscilador Maestro completa su rampa, <span className="font-mono text-amber-400">fuerza violentamente a cero la fase del Oscilador Esclavo</span>. La onda resultante se fractura verticalmente, creando un desgarro armónico estridente.
        </p>
      </header>

      {/* Seamless Wave Canvas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
          <span>OSC 1 RELOJ MAESTRO (ARRIBA)</span>
          <span>{syncEnabled ? '● HARD SYNC FORZADO' : '○ LIBRE'}</span>
          <span>OSC 2 ESCLAVO (ABAJO)</span>
        </div>

        <canvas
          ref={canvasRef}
          className="w-full h-[260px] md:h-[300px] block border-y border-white/[0.08]"
        />
      </div>

      {/* Sleek Inline Controls */}
      <div className="space-y-5 py-2">
        {/* Slave Pitch Sweep */}
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-zinc-400 w-36 whitespace-nowrap">AFINACIÓN ESCLAVO:</span>
          <input
            type="range"
            min="140"
            max="680"
            step="5"
            value={slaveFreq}
            onChange={e => {
              const val = parseInt(e.target.value);
              setSlaveFreq(val);
              fieldAudio.triggerProphetSync(masterFreq, val, syncEnabled, 0.4);
            }}
            className="flex-1 accent-amber-400"
          />
          <span className="text-xs font-mono text-amber-400 w-24 text-right">
            {slaveFreq} Hz ({(slaveFreq / masterFreq).toFixed(1)}x)
          </span>
        </div>

        {/* Sync Toggle & Audio Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSyncEnabled(!syncEnabled)}
              className={`px-3 py-1.5 text-xs font-mono rounded transition-colors ${
                syncEnabled
                  ? 'bg-amber-400 text-black font-semibold'
                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {syncEnabled ? 'Hard Sync: Activo' : 'Hard Sync: Desconectado'}
            </button>
            <span className="text-xs font-mono text-zinc-500">
              {syncEnabled ? 'Fase esclava reseteada a 0°' : 'Osciladores independientes'}
            </span>
          </div>

          <button
            onClick={triggerSyncNote}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-black font-mono font-medium text-xs rounded transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Escuchar Rasgado Prophet</span>
          </button>
        </div>
      </div>

      {/* Editorial Body Text */}
      <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-light">
        <p>
          Observa las líneas tenues verticales: cada vez que el maestro llega al final de su ciclo, la rampa del esclavo es arrancada de su trayectoria y obligada a recomenzar.
        </p>
        <p>
          Esa discontinuidad matemática no decae según los múltiplos de Fourier estándar: genera energía dispersa en bandas altas que simulan la cavidad resonante de una garganta humana o una guitarra con distorsión pesada.
        </p>
      </div>
    </section>
  );
};
