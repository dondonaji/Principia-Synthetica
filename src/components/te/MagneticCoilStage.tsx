/**
 * Fundamento 02: De la Corriente al Campo Magnético (Ley de Ampère)
 * Muestra una bobina cilíndrica devanada.
 * Al pasar corriente por las espiras, el campo magnético B se concentra en el centro,
 * transformando un simple cable en un electroimán activo.
 */

import React, { useState, useEffect, useRef } from 'react';

export const MagneticCoilStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [current, setCurrent] = useState<number>(1.2); // Amperes
  const [turns, setTurns] = useState<number>(8); // Number of coil loops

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

      const centerX = w * 0.5;
      const centerY = h * 0.5;
      const coilRadius = 45;
      const coilLength = 260;
      const startX = centerX - coilLength * 0.5;
      const loopSpacing = coilLength / (turns + 1);

      // 1. Magnetic Field Lines (Líneas de flujo B de la bobina)
      const fieldStrength = Math.abs(current) * (turns / 8);
      if (fieldStrength > 0.05) {
        ctx.lineWidth = 1.2;
        const numLines = 7;
        const lineSpacing = 16;
        const dir = current > 0 ? 1 : -1;

        for (let i = -numLines; i <= numLines; i++) {
          const offsetY = i * lineSpacing;
          const alpha = Math.max(0.08, 0.45 - Math.abs(i) * 0.05) * Math.min(1.0, fieldStrength);
          ctx.strokeStyle = current > 0 ? `rgba(6, 182, 212, ${alpha})` : `rgba(239, 68, 68, ${alpha})`;

          ctx.beginPath();
          // Loop around the coil like a bar magnet field
          if (Math.abs(i) <= 2) {
            // Internal core field: straight lines through cylinder
            ctx.moveTo(startX - 60, centerY + offsetY);
            ctx.lineTo(startX + coilLength + 60, centerY + offsetY);
          } else {
            // External looped field
            const curveSpan = 70 + Math.abs(i) * 18;
            ctx.moveTo(startX - 30, centerY + (offsetY > 0 ? 25 : -25));
            ctx.bezierCurveTo(
              startX - curveSpan,
              centerY + offsetY * 2.2,
              startX + coilLength + curveSpan,
              centerY + offsetY * 2.2,
              startX + coilLength + 30,
              centerY + (offsetY > 0 ? 25 : -25)
            );
          }
          ctx.stroke();

          // Field flow arrows
          const arrowX = centerX + Math.sin(t * 3.0 + i) * 80;
          if (arrowX > startX - 40 && arrowX < startX + coilLength + 40 && Math.abs(i) <= 2) {
            ctx.fillStyle = current > 0 ? '#06b6d4' : '#ef4444';
            ctx.beginPath();
            ctx.moveTo(arrowX, centerY + offsetY);
            ctx.lineTo(arrowX - dir * 6, centerY + offsetY - 3);
            ctx.lineTo(arrowX - dir * 6, centerY + offsetY + 3);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // 2. Copper Wire Loops (Espiras helicoidales)
      for (let i = 0; i < turns; i++) {
        const loopX = startX + (i + 1) * loopSpacing;

        // Back half of loop (dimmer)
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(loopX, centerY, coilRadius, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();

        // Front half of loop (bright copper)
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(loopX, centerY, coilRadius, Math.PI * 0.5, -Math.PI * 0.5);
        ctx.stroke();

        // Current flow indicator on wire
        if (Math.abs(current) > 0.1) {
          ctx.fillStyle = '#ffffff';
          const dotY = centerY + Math.sin(t * 4.0 * Math.sign(current) + i) * coilRadius;
          ctx.beginPath();
          ctx.arc(loopX, dotY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Magnetic Poles Labels (Polos Norte y Sur)
      if (Math.abs(current) > 0.1) {
        ctx.font = 'bold 16px monospace';
        if (current > 0) {
          ctx.fillStyle = '#06b6d4';
          ctx.fillText('S', startX - 45, centerY + 5);
          ctx.fillStyle = '#ef4444';
          ctx.fillText('N', startX + coilLength + 32, centerY + 5);
        } else {
          ctx.fillStyle = '#ef4444';
          ctx.fillText('N', startX - 45, centerY + 5);
          ctx.fillStyle = '#06b6d4';
          ctx.fillText('S', startX + coilLength + 32, centerY + 5);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [current, turns]);

  // Magnetic induction calculation: B = mu_0 * (N/L) * I
  const bMagneticMicroTesla = Math.abs((4 * Math.PI * 1e-7 * (turns / 0.1) * current) * 1e6).toFixed(1);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          PASO 02 / ELECTROMAGNETISMO (LEY DE AMPÈRE)
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          La Bobina: Cómo la Corriente se Vuelve Imán
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          Un cable recto dispersa su fuerza magnética en el espacio. Pero cuando enrollamos ese mismo cable en <strong>múltiples espiras cilíndricas</strong>, el campo magnético de cada vuelta se suma coaxialmente en el centro:
          <span className="block font-mono text-amber-300 text-sm mt-1">
            B = μ₀ · (N / L) · I
          </span>
          La bobina de voz es un <strong>electroimán temporal</strong> cuya fuerza magnética puedes invertir a voluntad cambiando la polaridad de la corriente.
        </p>
      </header>

      {/* Interactive Coil Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[240px] md:h-[280px] block select-none" />

        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded border border-white/[0.06] text-xs font-mono">
          <span className="text-zinc-500">INDUCCIÓN MAGNÉTICA B: </span>
          <span className="text-cyan-400 font-bold">{bMagneticMicroTesla} μT</span>
        </div>
      </div>

      {/* Control Console */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">CORRIENTE I (AMPERIOS):</span>
            <span className={`font-bold ${current > 0 ? 'text-emerald-400' : current < 0 ? 'text-red-400' : 'text-zinc-400'}`}>
              {current > 0 ? `+${current.toFixed(2)} A` : `${current.toFixed(2)} A`}
            </span>
          </div>
          <input
            type="range"
            min="-2.5"
            max="2.5"
            step="0.1"
            value={current}
            onChange={e => setCurrent(parseFloat(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Inversión de Polos (Norte a la izq)</span>
            <span>0 A (Inactivo)</span>
            <span>Polo Norte a la der</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">NÚMERO DE ESPIRAS (N):</span>
            <span className="text-amber-400 font-bold">{turns} VUELTAS</span>
          </div>
          <input
            type="range"
            min="4"
            max="16"
            step="1"
            value={turns}
            onChange={e => setTurns(parseInt(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="text-[10px] text-zinc-500">
            A mayor número de vueltas de alambre en la bobina de voz, mayor fuerza magnética por cada miliamperio.
          </div>
        </div>
      </div>

      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1">
        <strong>Siguiente Paso:</strong> Ahora que la bobina es un electroimán móvil, ¿qué sucede si la colocamos dentro de un imán permanente gigantesco que nunca se apaga? Nace la <em>Fuerza de Lorentz</em>.
      </div>
    </div>
  );
};
