/**
 * Fundamento 05: El Cortocircuito Acústico y la Caja (Bafle)
 * Por qué un cono al aire libre es completamente mudo en graves.
 * El aire frontal cancela al trasero a menos que se coloque una barrera física (bafle).
 * Incluye audio en vivo conmutando entre sonido cancelado y sonido con caja.
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Volume2, VolumeX, Shield, ShieldAlert } from 'lucide-react';

export const AcousticBaffleStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasBaffle, setHasBaffle] = useState<boolean>(true);
  const [freq, setFreq] = useState<number>(85); // 85 Hz bass
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Audio update: without baffle, bass is drastically attenuated by dipole cancellation
  useEffect(() => {
    if (isPlaying) {
      fieldAudio.startSustainedTone(freq, 'triangle');
      const gain = hasBaffle ? 0.6 : 0.08; // 18 dB attenuation
      fieldAudio.updateSustainedTone(freq, gain);
    } else {
      fieldAudio.stopSustainedTone();
    }
    return () => {
      fieldAudio.stopSustainedTone();
    };
  }, [hasBaffle, freq, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      const gain = hasBaffle ? 0.6 : 0.08;
      fieldAudio.updateSustainedTone(freq, gain);
    }
  }, [hasBaffle, freq, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) * 0.001);
      lastTime = now;
      t += dt * 4.0;

      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      const centerX = w * 0.5;
      const centerY = h * 0.5;

      // 1. Loudspeaker Driver
      const coneHeight = 80;
      const coneVibe = Math.sin(t * (freq * 0.08)) * 12;

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX + coneVibe, centerY - coneHeight * 0.5);
      ctx.lineTo(centerX - 24 + coneVibe * 0.6, centerY);
      ctx.lineTo(centerX + coneVibe, centerY + coneHeight * 0.5);
      ctx.stroke();

      // Dust cap
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(centerX + coneVibe, centerY, 14, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();

      // 2. Physical Baffle Enclosure Wall (El Bafle / La Caja)
      if (hasBaffle) {
        ctx.fillStyle = '#27272a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;

        // Top Wall
        ctx.fillRect(centerX - 10, 0, 20, centerY - coneHeight * 0.5);
        ctx.strokeRect(centerX - 10, 0, 20, centerY - coneHeight * 0.5);

        // Bottom Wall
        ctx.fillRect(centerX - 10, centerY + coneHeight * 0.5, 20, h - (centerY + coneHeight * 0.5));
        ctx.strokeRect(centerX - 10, centerY + coneHeight * 0.5, 20, h - (centerY + coneHeight * 0.5));

        // Enclosure Box Label
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('BAFLE CERRADO (AISLAMIENTO ACÚSTICO)', centerX - 120, 25);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('¡SIN CAJA! (EL AIRE RODEA EL CONO)', centerX - 110, 25);
      }

      // 3. Air Circulation / Cancellation Currents
      if (!hasBaffle) {
        // Dipole acoustic short-circuit flow paths around the cone
        const numStreams = 6;
        for (let s = 0; s < numStreams; s++) {
          const flowProgress = (t * 0.4 + s / numStreams) % 1.0;
          const alpha = Math.sin(flowProgress * Math.PI) * 0.7;
          ctx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
          ctx.lineWidth = 1.5;

          // Top wrap-around loop (Front + to Back -)
          ctx.beginPath();
          ctx.arc(centerX, centerY - 50, 35 + s * 8, 0, Math.PI, true);
          ctx.stroke();

          // Bottom wrap-around loop
          ctx.beginPath();
          ctx.arc(centerX, centerY + 50, 35 + s * 8, 0, Math.PI, false);
          ctx.stroke();
        }

        ctx.fillStyle = '#ef4444';
        ctx.font = '10px monospace';
        ctx.fillText('CANCELACIÓN DESTRUCCIÓN DE FASE (0 dB GRAVES)', centerX - 130, h - 20);
      } else {
        // Forward propagating plane waves (Presión útil proyectada)
        ctx.lineWidth = 2;
        for (let wOff = 0; wOff < w * 0.45; wOff += 32) {
          const wavePhase = t * 1.5 - wOff * 0.05;
          const alpha = Math.max(0, Math.sin(wavePhase)) * Math.exp(-wOff * 0.003);
          ctx.strokeStyle = `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(centerX + 20, centerY, wOff + 20, -Math.PI * 0.38, Math.PI * 0.38);
          ctx.stroke();
        }

        ctx.fillStyle = '#10b981';
        ctx.font = '10px monospace';
        ctx.fillText('PRESIÓN ACÚSTICA PROYECTADA AL ENTORNO', centerX + 40, h - 20);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [hasBaffle, freq]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          PASO 04 / EL MEDIO Y LA IMPEDANCIA ACÚSTICA
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          El Cortocircuito Acústico: Por Qué Todo Altavoz Lleva Caja
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          Cuando el cono se mueve hacia adelante, comprime el aire frontal <em>pero succiona el aire trasero al mismo tiempo</em>. 
          Como las ondas graves miden varios metros de largo, el aire frontal simplemente <strong>fluye alrededor de los bordes hacia atrás para llenar el vacío</strong>. Las dos fases se cancelan exactamente y el grave desaparece.
        </p>
      </header>

      {/* Interactive Baffle Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[260px] md:h-[300px] block select-none" />

        {/* Baffle Toggle Button inside Canvas */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <button
            onClick={() => setHasBaffle(!hasBaffle)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors flex items-center gap-1.5 ${
              hasBaffle
                ? 'bg-cyan-500 text-black border-cyan-400'
                : 'bg-red-500/20 text-red-300 border-red-500'
            }`}
          >
            {hasBaffle ? <Shield className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            <span>{hasBaffle ? 'Bafle / Caja Activada' : 'Sin Bafle (Al Aire Libre)'}</span>
          </button>
        </div>
      </div>

      {/* Control Console */}
      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400">FRECUENCIA GRAVE DE PRUEBA:</span>
          <span className="text-amber-400 font-bold">{freq} Hz</span>
        </div>
        <input
          type="range"
          min="40"
          max="220"
          step="5"
          value={freq}
          onChange={e => setFreq(parseInt(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-zinc-500">
          <span>40 Hz (Onda de 8.5 metros de longitud)</span>
          <span>85 Hz (Onda de 4 metros)</span>
          <span>220 Hz (Onda de 1.5 metros)</span>
        </div>
      </div>

      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1">
        <strong>Experimento Auditivo Inmediato:</strong> Pulsa el botón <em>"Sin Bafle"</em>. Escucha cómo el tono de 85 Hz pierde inmediatamente casi 20 dB de potencia y se vuelve un zumbido raquítico. La caja acústica no es un adorno estético: es la pared física que <strong>impide que el aire se escape</strong> y obliga al cono a transferir su trabajo mecánico al fluido.
      </div>
    </div>
  );
};
