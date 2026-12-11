/**
 * Fundamento 01: La Carga y la Tensión en el Conductor
 * Estilo Bartosz Ciechanowski:
 * Muestra el interior de un cable de cobre con electrones libres.
 * El voltaje V es la diferencia de potencial que los empuja.
 * La electricidad confinada no produce sonido por sí sola.
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';

export const WireCurrentStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [voltage, setVoltage] = useState<number>(0.0); // -5V to +5V
  const [isAC, setIsAC] = useState<boolean>(false);
  const [acFreq, setAcFreq] = useState<number>(60);

  const particlesRef = useRef<Array<{ x: number; y: number; vx: number }>>([]);

  // Initialize electrons inside copper wire
  useEffect(() => {
    const pList = [];
    const count = 75;
    for (let i = 0; i < count; i++) {
      pList.push({
        x: Math.random() * 600,
        y: 40 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 12,
      });
    }
    particlesRef.current = pList;
  }, []);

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
      t += dt;

      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // Determine active drift velocity based on voltage
      let currentV = voltage;
      if (isAC) {
        currentV = Math.sin(t * acFreq * 0.1) * 4.0;
      }
      const driftSpeed = currentV * 45; // pixels/sec

      const wireTop = h * 0.5 - 45;
      const wireHeight = 90;
      const wireBottom = wireTop + wireHeight;

      // 1. Copper Wire Conduit (Física del Cobre)
      ctx.fillStyle = 'rgba(217, 119, 6, 0.08)';
      ctx.fillRect(40, wireTop, w - 80, wireHeight);

      // Wire Borders
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, wireTop);
      ctx.lineTo(w - 40, wireTop);
      ctx.moveTo(40, wireBottom);
      ctx.lineTo(w - 40, wireBottom);
      ctx.stroke();

      // Crystal Lattice (Iones de Cobre Cu²⁺ estáticos)
      const numAtoms = 14;
      const spacingX = (w - 100) / (numAtoms - 1);
      for (let i = 0; i < numAtoms; i++) {
        const ax = 50 + i * spacingX;
        for (let row = 0; row < 2; row++) {
          const ay = wireTop + 24 + row * 42;
          ctx.fillStyle = '#78350f';
          ctx.beginPath();
          ctx.arc(ax, ay, 9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fde68a';
          ctx.font = '8px monospace';
          ctx.fillText('Cu⁺', ax - 7, ay + 3);
        }
      }

      // 2. Free Electrons e⁻ (Nube de Fermi)
      const particles = particlesRef.current;
      for (let p of particles) {
        // Random thermal motion + net drift velocity
        p.x += (p.vx + driftSpeed) * dt;
        p.y += (Math.random() - 0.5) * 15 * dt;

        // Bounded within wire height
        if (p.y < wireTop + 8) p.y = wireTop + 8;
        if (p.y > wireBottom - 8) p.y = wireBottom - 8;

        // Wrap around wire horizontally
        if (p.x < 42) p.x = w - 42;
        if (p.x > w - 42) p.x = 42;

        // Draw electron with cyan glow
        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 3. Electric Potential Indicators (+ y - en los extremos)
      ctx.font = 'bold 18px monospace';
      if (currentV > 0.1) {
        ctx.fillStyle = '#10b981';
        ctx.fillText('−', 18, h * 0.5 + 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillText('+', w - 28, h * 0.5 + 6);
      } else if (currentV < -0.1) {
        ctx.fillStyle = '#ef4444';
        ctx.fillText('+', 18, h * 0.5 + 6);
        ctx.fillStyle = '#10b981';
        ctx.fillText('−', w - 28, h * 0.5 + 6);
      } else {
        ctx.fillStyle = '#71717a';
        ctx.fillText('0V', 14, h * 0.5 + 6);
        ctx.fillText('0V', w - 32, h * 0.5 + 6);
      }

      // Drift velocity vector indicator
      if (Math.abs(currentV) > 0.1) {
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = '#38bdf8';
        ctx.lineWidth = 2;
        const arrowY = h - 22;
        const arrowStartX = w * 0.5;
        const arrowLength = currentV * 22;
        ctx.beginPath();
        ctx.moveTo(arrowStartX, arrowY);
        ctx.lineTo(arrowStartX + arrowLength, arrowY);
        ctx.stroke();

        ctx.font = '10px monospace';
        ctx.fillText(
          `DERIVA DE ELECTRONES (CORRIENTE I = ${Math.abs(currentV * 0.25).toFixed(2)} A)`,
          arrowStartX - 110,
          arrowY - 8
        );
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [voltage, isAC, acFreq]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          PASO 01 / LA MATERIA ELÉCTRICA
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          El Voltaje no es Sonido: Es Deriva de Electrones
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          En los circuitos de un sintetizador no hay aire ni ondas acústicas. Solo hay átomos de cobre fijados en una red cristalina y <strong>electrones libres que se desplazan</strong> cuando aplicas una diferencia de potencial (Voltaje). Si un cable oscila a 1,000 Voltios en una mesa, <em>es completamente mudo</em>.
        </p>
      </header>

      {/* Interactive Wire Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[220px] md:h-[260px] block select-none" />

        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={() => setIsAC(!isAC)}
            className={`px-3 py-1 rounded text-xs font-mono border transition-colors ${
              isAC ? 'bg-amber-400 text-black border-amber-400 font-bold' : 'bg-black/60 text-zinc-300 border-white/[0.1]'
            }`}
          >
            {isAC ? 'Modo: Corriente Alterna (CA)' : 'Modo: Corriente Continua (CC)'}
          </button>
        </div>
      </div>

      {/* Control Console */}
      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs space-y-3">
        {!isAC ? (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">TENSIÓN APLICADA (VOLTAJE V):</span>
              <span className={`font-bold ${voltage > 0 ? 'text-emerald-400' : voltage < 0 ? 'text-red-400' : 'text-zinc-400'}`}>
                {voltage > 0 ? `+${voltage.toFixed(1)} V` : `${voltage.toFixed(1)} V`}
              </span>
            </div>
            <input
              type="range"
              min="-5.0"
              max="5.0"
              step="0.1"
              value={voltage}
              onChange={e => setVoltage(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>-5V (Deriva a la izquierda)</span>
              <span>0V (Reposo térmico aleatorio)</span>
              <span>+5V (Deriva a la derecha)</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">FRECUENCIA DE ALTERNANCIA (Hz):</span>
              <span className="text-amber-400 font-bold">{acFreq} Hz</span>
            </div>
            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value={acFreq}
              onChange={e => setAcFreq(parseInt(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="text-[10px] text-zinc-500">
              En Corriente Alterna, los electrones oscilan adelante y atrás en su sitio sin desplazarse a lo largo del cable.
            </div>
          </div>
        )}
      </div>

      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1">
        <strong>Pregunta Fundamental:</strong> Si los electrones solo se mueven unos micrómetros por segundo dentro del metal, ¿cómo logramos que empujen el aire con la fuerza de un concierto? Respuesta: <em>enrollando el cable en una bobina</em>.
      </div>
    </div>
  );
};
