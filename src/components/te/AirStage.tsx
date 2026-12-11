/**
 * Estación 01: La Perturbación Mecánica del Aire
 * Inspirado en Bartosz Ciechanowski y Ableton Learning Synths:
 * Un pistón interactivo empuja moléculas de aire en tiempo real.
 * Ves la compresión, ves la longitud de onda y escuchas el tono continuo al arrastrar.
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';

export const AirStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Frequency control: 20 Hz (sub-bass) to 440 Hz (Concert A)
  const [frequency, setFrequency] = useState<number>(110);
  const [amplitude, setAmplitude] = useState<number>(0.65);
  const [isOscillating, setIsOscillating] = useState<boolean>(true);
  const [manualPistonX, setManualPistonX] = useState<number>(0);
  const [isDraggingPiston, setIsDraggingPiston] = useState<boolean>(false);

  // Audio synch
  useEffect(() => {
    if (isOscillating) {
      fieldAudio.startSustainedTone(frequency, 'sine');
      fieldAudio.updateSustainedTone(frequency, amplitude * 0.4);
    } else {
      fieldAudio.stopSustainedTone();
    }
    return () => {
      fieldAudio.stopSustainedTone();
    };
  }, [isOscillating]);

  useEffect(() => {
    if (isOscillating) {
      fieldAudio.updateSustainedTone(frequency, amplitude * 0.4);
    }
  }, [frequency, amplitude, isOscillating]);

  // Physics simulation
  const particlesRef = useRef<
    Array<{
      baseX: number;
      baseY: number;
      x: number;
      y: number;
      vx: number;
    }>
  >([]);

  const initGrid = useCallback((w: number, h: number) => {
    const cols = 64;
    const rows = 16;
    const pList = [];
    const spacingX = (w - 120) / cols;
    const spacingY = h / (rows + 1);

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const bx = 90 + c * spacingX;
        const by = (r + 1) * spacingY + (Math.sin(c * 0.4) * 2);
        pList.push({
          baseX: bx,
          baseY: by,
          x: bx,
          y: by,
          vx: 0,
        });
      }
    }
    particlesRef.current = pList;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = canvas.clientWidth);
    let h = (canvas.height = canvas.clientHeight);
    initGrid(w, h);

    let animId: number;
    let t = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) * 0.001);
      lastTime = now;
      t += dt;

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // Piston displacement
      let currentDisplacement = 0;
      if (isOscillating) {
        // Piston oscillates back and forth
        currentDisplacement = Math.sin(t * frequency * 0.08) * (amplitude * 24);
      } else {
        currentDisplacement = manualPistonX;
      }

      const pistonBaseX = 60;
      const pistonActualX = pistonBaseX + currentDisplacement;

      // 1. Draw Piston Head
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(pistonActualX - 14, 25, 14, h - 50);

      // Piston Rod
      ctx.fillStyle = '#71717a';
      ctx.fillRect(0, h * 0.5 - 6, pistonActualX - 14, 12);

      // Piston boundary label
      ctx.fillStyle = '#d4d4d8';
      ctx.font = '10px monospace';
      ctx.fillText('PISTÓN', pistonActualX - 32, 20);

      // 2. Draw Listener / Eardrum on the far right
      const eardrumX = w - 30;
      ctx.fillStyle = '#27272a';
      ctx.fillRect(eardrumX, 25, 6, h - 50);

      // Eardrum membrane displacement
      const soundSpeedPixels = 340; // simulated speed of sound
      const timeDelay = (eardrumX - pistonBaseX) / soundSpeedPixels;
      const eardrumVibe = isOscillating ? Math.sin((t - timeDelay) * frequency * 0.08) * (amplitude * 6) : 0;

      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(eardrumX + 3 + eardrumVibe, 30);
      ctx.quadraticCurveTo(eardrumX + 3 + eardrumVibe * 1.8, h * 0.5, eardrumX + 3 + eardrumVibe, h - 30);
      ctx.stroke();

      ctx.fillStyle = '#06b6d4';
      ctx.fillText('TÍMPANO', eardrumX - 35, 20);

      // 3. Update & Draw Particles (Adiabatic Compression & Rarefaction)
      const particles = particlesRef.current;
      const soundSpeed = 380; // pixels per second
      const omega = frequency * 0.08;
      const kWave = omega / soundSpeed; // wavenumber

      // Calculate and plot local pressure profile at bottom
      const pressurePoints: Array<{ x: number; y: number }> = [];

      for (let p of particles) {
        // Physical displacement equation: xi(x, t) = xi_0 * sin(k*x - omega*t)
        const distFromPiston = p.baseX - pistonBaseX;
        let disp = 0;

        if (isOscillating) {
          const phase = distFromPiston * kWave - t * omega;
          // Exponential spatial damping
          const damp = Math.exp(-distFromPiston * 0.0012);
          disp = Math.sin(-phase) * (amplitude * 22) * damp;
        } else {
          // Manual impulse decay
          const dist = Math.abs(distFromPiston - 20);
          disp = Math.max(0, 1 - dist / 80) * manualPistonX;
        }

        p.x = p.baseX + disp;

        // Draw particle
        // Density color: brighter amber under high compression, dimmer zinc under rarefaction
        const compressionLocal = -disp * 0.05;
        const alpha = Math.max(0.2, Math.min(1.0, 0.45 + compressionLocal * 0.4));

        ctx.fillStyle = compressionLocal > 0 ? `rgba(245, 158, 11, ${alpha})` : `rgba(161, 161, 170, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, compressionLocal > 0.1 ? 2.5 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Pressure Curve Wave at the bottom (ΔP barométrica)
      const graphY = h - 22;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pistonBaseX, graphY);
      ctx.lineTo(eardrumX, graphY);
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = pistonBaseX; x <= eardrumX; x += 4) {
        const dist = x - pistonBaseX;
        const phase = dist * kWave - t * omega;
        const press = Math.sin(-phase) * (amplitude * 14);
        const py = graphY - press;
        if (x === pistonBaseX) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#71717a';
      ctx.font = '9px monospace';
      ctx.fillText('+ΔP COMPRESIÓN', pistonBaseX + 8, graphY - 14);
      ctx.fillText('-ΔP RAREFACCIÓN', pistonBaseX + 8, graphY + 14);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [frequency, amplitude, isOscillating, manualPistonX, initGrid]);

  // Wavelength in air at current frequency (c = 343 m/s)
  const wavelengthMeters = (343 / frequency).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          ESTACIÓN 01 / LA FÍSICA DEL AIRE
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          El Sonido es Presión en Movimiento
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          El sonido <strong>no viaja como un objeto</strong>: ninguna molécula de aire se traslada desde el altavoz hasta tu oído. Lo que viaja a 343 metros por segundo es la <em>perturbación de presión adiabática</em>. Observa cómo cada átomo oscila sobre su propia posición de reposo mientras la energía cruza el espacio.
        </p>
      </header>

      {/* Main Interactive Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas
          ref={canvasRef}
          className="w-full h-[260px] md:h-[320px] block cursor-pointer select-none"
          onClick={() => setIsOscillating(!isOscillating)}
        />

        {/* Live metric overlay */}
        <div className="absolute top-3 right-3 flex items-center gap-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded border border-white/[0.06] text-xs font-mono">
          <div>
            <span className="text-zinc-500">FRECUENCIA: </span>
            <span className="text-amber-400 font-bold">{frequency} Hz</span>
          </div>
          <div>
            <span className="text-zinc-500">LONGITUD DE ONDA λ: </span>
            <span className="text-cyan-400 font-bold">{wavelengthMeters} m</span>
          </div>
        </div>
      </div>

      {/* Tactile Controls Deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs">
        {/* Frequency Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">VELOCIDAD DE EMPUJE (FRECUENCIA):</span>
            <span className="text-amber-400 font-bold">{frequency} Hz</span>
          </div>
          <input
            type="range"
            min="20"
            max="440"
            step="1"
            value={frequency}
            onChange={e => setFrequency(parseInt(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>20 Hz (Subgrave profundo)</span>
            <span>110 Hz (La₂ grave)</span>
            <span>440 Hz (La₄ concierto)</span>
          </div>
        </div>

        {/* Amplitude Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">DESPLAZAMIENTO DEL PISTÓN (AMPLITUD ΔP):</span>
            <span className="text-cyan-400 font-bold">{Math.round(amplitude * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={amplitude}
            onChange={e => setAmplitude(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Presión acústica suave</span>
            <span>Sobrepresión acústica máxima</span>
          </div>
        </div>
      </div>

      {/* Tactile Insight Prompt */}
      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1 space-y-1">
        <div className="text-zinc-200 font-medium">Experimento Táctil:</div>
        <div>
          Desliza la frecuencia de 20 Hz hacia 440 Hz. Fíjate cómo las zonas de compresión (naranja denso) se aprietan en el espacio: a mayor frecuencia, <strong>menor es la longitud de onda ($\lambda = c / f$)</strong> y más impactos por segundo recibe el tímpano.
        </div>
      </div>
    </div>
  );
};
