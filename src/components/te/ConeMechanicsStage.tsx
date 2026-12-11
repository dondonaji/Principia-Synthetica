/**
 * Fundamento 04: La Masa y el Resorte (La Mecánica del Cono)
 * El cono no es un punto matemático: es un oscilador armónico forzado y amortiguado:
 * m d²x/dt² + γ dx/dt + k x = F(t)
 * Puedes arrastrar el cono con el cursor, soltarlo y ver el rebote elástico.
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';

export const ConeMechanicsStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mechanical parameters
  const [coneMass, setConeMass] = useState<number>(1.0); // 0.4 (tweeter) to 2.5 (subwoofer)
  const [stiffness, setStiffness] = useState<number>(1.2); // Suspension tension k
  const [damping, setDamping] = useState<number>(0.35); // Viscous damping gamma

  const simRef = useRef({
    x: 0, // displacement in pixels
    v: 0, // velocity
    isDragging: false,
    dragStartX: 0,
  });

  // Calculate natural mechanical resonance: fs = 1/(2pi) * sqrt(k/m)
  const resonanceHz = Math.round((1 / (2 * Math.PI)) * Math.sqrt((stiffness * 4000) / coneMass) * 1.8);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    simRef.current.isDragging = true;
    simRef.current.dragStartX = clientX;
    simRef.current.v = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!simRef.current.isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const dx = clientX - (canvas.width * 0.45);
    simRef.current.x = Math.max(-80, Math.min(80, dx));
  };

  const handlePointerUp = () => {
    if (simRef.current.isDragging) {
      simRef.current.isDragging = false;
      fieldAudio.triggerImpulse(Math.min(1.0, Math.abs(simRef.current.x) / 60));
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.03, (now - lastTime) * 0.001);
      lastTime = now;

      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      const sim = simRef.current;
      const centerY = h * 0.5;
      const neutralX = w * 0.45;

      // Integrate differential equation: m*a + gamma*v + k*x = 0
      if (!sim.isDragging) {
        const kFactor = stiffness * 180;
        const gammaFactor = damping * 12;
        const springForce = -kFactor * sim.x;
        const dampingForce = -gammaFactor * sim.v;
        const accel = (springForce + dampingForce) / coneMass;

        sim.v += accel * dt;
        sim.x += sim.v * dt;
      }

      const currentConeX = neutralX + sim.x;

      // 1. Rigid Basket Frame (Chasis metálico estático)
      const basketLeftX = neutralX - 110;
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(basketLeftX, centerY - 80);
      ctx.lineTo(basketLeftX, centerY + 80);
      ctx.stroke();

      // Spider Springs (Araña elástica k)
      const numFolds = 5;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;

      // Top Spring
      ctx.beginPath();
      ctx.moveTo(basketLeftX, centerY - 45);
      for (let s = 1; s <= numFolds; s++) {
        const sx = basketLeftX + ((currentConeX - basketLeftX) / numFolds) * s;
        const sy = centerY - 45 + (s % 2 === 1 ? -9 : 9);
        ctx.lineTo(sx, sy);
      }
      ctx.lineTo(currentConeX, centerY - 25);
      ctx.stroke();

      // Bottom Spring
      ctx.beginPath();
      ctx.moveTo(basketLeftX, centerY + 45);
      for (let s = 1; s <= numFolds; s++) {
        const sx = basketLeftX + ((currentConeX - basketLeftX) / numFolds) * s;
        const sy = centerY + 45 + (s % 2 === 1 ? -9 : 9);
        ctx.lineTo(sx, sy);
      }
      ctx.lineTo(currentConeX, centerY + 25);
      ctx.stroke();

      // 2. Paper Cone (Diafragma móvil con masa m)
      const coneTipX = currentConeX;
      const coneLipX = currentConeX + 75;
      const coneTopY = centerY - 85;
      const coneBottomY = centerY + 85;

      ctx.fillStyle = sim.isDragging ? 'rgba(245, 158, 11, 0.2)' : 'rgba(212, 212, 216, 0.12)';
      ctx.strokeStyle = sim.isDragging ? '#f59e0b' : '#e4e4e7';
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(coneTipX, centerY - 25);
      ctx.lineTo(coneLipX, coneTopY);
      ctx.lineTo(coneLipX, coneBottomY);
      ctx.lineTo(coneTipX, centerY + 25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dust cap
      ctx.fillStyle = '#a1a1aa';
      ctx.beginPath();
      ctx.arc(coneTipX + 8, centerY, 22, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();

      // Rest position marker
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(neutralX, 20);
      ctx.lineTo(neutralX, h - 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Displacement Arrow
      if (Math.abs(sim.x) > 2) {
        ctx.strokeStyle = '#06b6d4';
        ctx.fillStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(neutralX, h - 35);
        ctx.lineTo(currentConeX, h - 35);
        ctx.stroke();

        ctx.font = '10px monospace';
        ctx.fillText(`x = ${(sim.x * 0.2).toFixed(1)} mm`, Math.min(neutralX, currentConeX) + 8, h - 42);
      }

      // Drag Prompt
      ctx.fillStyle = '#71717a';
      ctx.font = '11px monospace';
      ctx.fillText('PINCHA Y ARRASTRA EL CONO PARA COMPROBAR EL REBOTE', w * 0.5 - 150, 30);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [coneMass, stiffness, damping]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          PASO 03 / MECÁNICA DEL CONO (MASA Y RESORTE)
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          La Inercia Mecánica: El Altavoz no es Matemáticas
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          El diafragma tiene <strong>masa física ($m$)</strong> y está retenido por la araña elástica <strong>($k$)</strong>. Cuando la corriente deja de fluir, el cono no se detiene de golpe: <em>rebota como un muelle</em> disipando energía térmica:
          <span className="block font-mono text-amber-300 text-sm mt-1">
            m · d²x/dt² + γ · dx/dt + k · x = F(t)
          </span>
        </p>
      </header>

      {/* Interactive Elastic Cone Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative cursor-ew-resize">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full h-[240px] md:h-[280px] block select-none"
        />

        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded border border-white/[0.06] text-xs font-mono">
          <span className="text-zinc-500">RESONANCIA PROPIA fs: </span>
          <span className="text-amber-400 font-bold">{resonanceHz} Hz</span>
        </div>
      </div>

      {/* Mechanical Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">MASA DEL CONO (m):</span>
            <span className="text-amber-400 font-bold">{coneMass.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.4"
            max="2.5"
            step="0.1"
            value={coneMass}
            onChange={e => setConeMass(parseFloat(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Tweeter ligero</span>
            <span>Subwoofer pesado</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">RIGIDEZ DE SUSPENSIÓN (k):</span>
            <span className="text-cyan-400 font-bold">{stiffness.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.2"
            step="0.1"
            value={stiffness}
            onChange={e => setStiffness(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Suspensión blanda</span>
            <span>Suspensión dura</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">AMORTIGUAMIENTO (γ):</span>
            <span className="text-emerald-400 font-bold">{damping.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.05"
            max="0.8"
            step="0.05"
            value={damping}
            onChange={e => setDamping(parseFloat(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Rebote prolongado</span>
            <span>Frenado crítico</span>
          </div>
        </div>
      </div>

      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1">
        <strong>Experimento Táctil:</strong> Arrastra el cono con el ratón hacia la derecha y suéltalo. Fíjate en cómo oscila solo hasta detenerse en el centro. Esto significa que un altavoz tiene una <strong>frecuencia de resonancia propia</strong> donde vibrará con mucha más fuerza que en el resto del espectro.
      </div>
    </div>
  );
};
