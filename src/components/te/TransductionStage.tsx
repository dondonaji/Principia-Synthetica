/**
 * Estación 02: La Transducción Electromecánica
 * Cómo la electricidad se convierte en fuerza física mecánica y empuja el aire.
 * Bobina de voz en entrehierro magnético + Ley de Lorentz F = I(L x B).
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Play, Pause, ArrowRight, Zap } from 'lucide-react';

export const TransductionStage: React.FC = () => {
  // Mode: Manual DC (Direct Current) or AC (Alternating Current Audio Rate)
  const [mode, setMode] = useState<'dc' | 'ac'>('ac');
  const [manualCurrent, setManualCurrent] = useState<number>(0.0); // -1.0 to +1.0
  const [acFrequency, setAcFrequency] = useState<number>(110); // Hz
  const [acAmplitude, setAcAmplitude] = useState<number>(0.7);
  const [isPlayingAC, setIsPlayingAC] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio synch for AC mode
  useEffect(() => {
    if (mode === 'ac' && isPlayingAC) {
      fieldAudio.startSustainedTone(acFrequency, 'sine');
      fieldAudio.updateSustainedTone(acFrequency, acAmplitude * 0.45);
    } else {
      fieldAudio.stopSustainedTone();
    }
    return () => {
      fieldAudio.stopSustainedTone();
    };
  }, [mode, isPlayingAC]);

  useEffect(() => {
    if (mode === 'ac' && isPlayingAC) {
      fieldAudio.updateSustainedTone(acFrequency, acAmplitude * 0.45);
    }
  }, [acFrequency, acAmplitude, mode, isPlayingAC]);

  // When manual DC changes, produce a physical displacement impulse click
  const handleDCChange = (val: number) => {
    const diff = Math.abs(val - manualCurrent);
    setManualCurrent(val);
    if (diff > 0.05) {
      fieldAudio.triggerImpulse(diff * 0.8);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = canvas.clientWidth);
    let h = (canvas.height = canvas.clientHeight);

    let animId: number;
    let t = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) * 0.001);
      lastTime = now;
      t += dt;

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // Determine current I(t) and displacement
      let currentI = 0;
      if (mode === 'ac') {
        currentI = isPlayingAC ? Math.sin(t * acFrequency * 0.08) * acAmplitude : 0;
      } else {
        currentI = manualCurrent;
      }

      // Lorentz force F = I * L * B
      const forceNewtons = currentI * 1.8;
      // Mechanical cone displacement with damping: x = F / k
      const displacementPx = currentI * 32;

      const centerX = w * 0.38;
      const centerY = h * 0.5;

      // 1. Permanent Magnet Structure (Polo Norte & Polo Sur en entrehierro)
      const magWidth = 70;
      const magHeight = 36;
      const poleGap = 48;

      // North Pole (Top)
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(centerX - magWidth, centerY - poleGap - magHeight, magWidth, magHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('N', centerX - magWidth + 28, centerY - poleGap - magHeight + 22);

      // South Pole (Bottom)
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(centerX - magWidth, centerY + poleGap, magWidth, magHeight);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('S', centerX - magWidth + 28, centerY + poleGap + 22);

      // Magnetic field lines (B vector downward in the gap)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      for (let gx = centerX - magWidth + 10; gx <= centerX - 10; gx += 14) {
        ctx.beginPath();
        ctx.moveTo(gx, centerY - poleGap);
        ctx.lineTo(gx, centerY + poleGap);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '9px monospace';
      ctx.fillText('CAMPO MAGNÉTICO B', centerX - magWidth + 4, centerY - 4);

      // 2. Copper Voice Coil (Bobina de Voz devanada)
      const coilBaseX = centerX - 16 + displacementPx;
      const coilWidth = 16;
      const coilHeight = poleGap * 2 + 10;

      // Cylinder bobbin
      ctx.fillStyle = '#d97706';
      ctx.fillRect(coilBaseX, centerY - coilHeight * 0.5, coilWidth, coilHeight);

      // Copper winding wires
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      for (let wy = centerY - coilHeight * 0.5 + 4; wy <= centerY + coilHeight * 0.5 - 4; wy += 6) {
        ctx.beginPath();
        ctx.moveTo(coilBaseX, wy);
        ctx.lineTo(coilBaseX + coilWidth, wy);
        ctx.stroke();
      }

      // 3. Flexible Spider Suspension (Araña elástica k)
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(coilBaseX, centerY - coilHeight * 0.5);
      ctx.bezierCurveTo(coilBaseX - 15, centerY - 40, coilBaseX - 30, centerY - 60, centerX - magWidth, centerY - 70);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(coilBaseX, centerY + coilHeight * 0.5);
      ctx.bezierCurveTo(coilBaseX - 15, centerY + 40, coilBaseX - 30, centerY + 60, centerX - magWidth, centerY + 70);
      ctx.stroke();

      // 4. Loudspeaker Paper Cone (Diafragma / Cono mecánico)
      const coneTipX = coilBaseX + coilWidth;
      const coneLipX = coneTipX + 70;
      const coneTopY = centerY - 95;
      const coneBottomY = centerY + 95;

      ctx.fillStyle = 'rgba(212, 212, 216, 0.12)';
      ctx.strokeStyle = '#e4e4e7';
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
      ctx.arc(coneTipX + 8, centerY, 24, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();

      // 5. Force Vector Arrow F = I(L x B)
      if (Math.abs(currentI) > 0.05) {
        const arrowStartX = coneTipX + 15;
        const arrowLength = displacementPx * 1.6;
        const arrowEndX = arrowStartX + arrowLength;

        ctx.strokeStyle = currentI > 0 ? '#10b981' : '#ef4444';
        ctx.fillStyle = currentI > 0 ? '#10b981' : '#ef4444';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(arrowStartX, centerY);
        ctx.lineTo(arrowEndX, centerY);
        ctx.stroke();

        // Arrowhead
        const arrowDir = currentI > 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(arrowEndX, centerY);
        ctx.lineTo(arrowEndX - arrowDir * 8, centerY - 6);
        ctx.lineTo(arrowEndX - arrowDir * 8, centerY + 6);
        ctx.closePath();
        ctx.fill();

        ctx.font = 'bold 10px monospace';
        ctx.fillText(
          `FUERZA F = ${forceNewtons.toFixed(2)} N`,
          Math.min(arrowStartX, arrowEndX),
          centerY - 12
        );
      }

      // 6. Air Waves Emission to the right
      if (mode === 'ac' && isPlayingAC && acAmplitude > 0.1) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
        ctx.lineWidth = 1.5;
        const emitX = coneLipX + 8;
        const speed = 280;

        for (let waveOffset = 0; waveOffset < w - emitX; waveOffset += 45) {
          const wavePhase = (t * acFrequency * 0.08 - waveOffset * 0.06);
          const waveAlpha = Math.max(0, Math.sin(wavePhase)) * Math.exp(-waveOffset * 0.005) * acAmplitude;

          if (waveAlpha > 0.05) {
            ctx.strokeStyle = `rgba(245, 158, 11, ${waveAlpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(emitX - 10, centerY, waveOffset + 20, -Math.PI * 0.35, Math.PI * 0.35);
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [mode, manualCurrent, acFrequency, acAmplitude, isPlayingAC]);

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          ESTACIÓN 02 / TRANSDUCCIÓN ELECTROMECÁNICA
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          De la Corriente Eléctrica a la Fuerza Mecánica
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          El sintetizador manipula únicamente <em>tensión y corriente</em>. Para que esa señal invisible empuje el aire, viaja por una bobina de cobre sumergida en un campo magnético permanente. La <strong>Ley de Lorentz</strong> convierte cada amperio de corriente en una fuerza mecánica instantánea:
          <span className="block font-mono text-amber-300 text-sm mt-1">
            F(t) = I(t) · (L × B)
          </span>
        </p>
      </header>

      {/* Main Interactive Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[280px] md:h-[340px] block select-none" />

        {/* Mode Selector Pill inside canvas */}
        <div className="absolute top-3 left-3 flex gap-1 bg-black/70 backdrop-blur-md p-1 rounded border border-white/[0.08] text-xs font-mono">
          <button
            onClick={() => setMode('ac')}
            className={`px-3 py-1 rounded transition-colors ${
              mode === 'ac' ? 'bg-amber-400 text-black font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Señal Alterna (CA / Audio-Rate)
          </button>
          <button
            onClick={() => setMode('dc')}
            className={`px-3 py-1 rounded transition-colors ${
              mode === 'dc' ? 'bg-amber-400 text-black font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Corriente Continua Manual (CC / DC)
          </button>
        </div>

        {mode === 'ac' && (
          <button
            onClick={() => setIsPlayingAC(!isPlayingAC)}
            className="absolute top-3 right-3 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded border border-white/[0.1] text-xs font-mono text-white flex items-center gap-1.5 transition-colors"
          >
            {isPlayingAC ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            <span>{isPlayingAC ? 'Pausar Oscilación' : 'Activar Audio'}</span>
          </button>
        )}
      </div>

      {/* Control Console */}
      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs">
        {mode === 'ac' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">FRECUENCIA DE AUDIO:</span>
                <span className="text-amber-400 font-bold">{acFrequency} Hz</span>
              </div>
              <input
                type="range"
                min="40"
                max="330"
                step="2"
                value={acFrequency}
                onChange={e => setAcFrequency(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-600">
                <span>40 Hz (Sub)</span>
                <span>110 Hz (Grave)</span>
                <span>220 Hz (Medio)</span>
                <span>330 Hz (Agudo)</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">INTENSIDAD DE CORRIENTE (AMPLITUD I):</span>
                <span className="text-cyan-400 font-bold">{Math.round(acAmplitude * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={acAmplitude}
                onChange={e => setAcAmplitude(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-600">
                <span>Fuerza débil</span>
                <span>Fuerza máxima (Mayor excursión del cono)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400">CORRIENTE MANUAL I(t) [POLARIDAD DE BATERÍA]:</span>
              <span
                className={`font-bold ${
                  manualCurrent > 0 ? 'text-emerald-400' : manualCurrent < 0 ? 'text-red-400' : 'text-zinc-400'
                }`}
              >
                {manualCurrent > 0
                  ? `+${manualCurrent.toFixed(2)} A (Hacia Afuera)`
                  : manualCurrent < 0
                  ? `${manualCurrent.toFixed(2)} A (Hacia Adentro)`
                  : '0.00 A (Reposo)'}
              </span>
            </div>
            <input
              type="range"
              min="-1.0"
              max="1.0"
              step="0.02"
              value={manualCurrent}
              onChange={e => handleDCChange(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>-1.0V (Bobina succionada)</span>
              <span>0.0V (Posición de reposo)</span>
              <span>+1.0V (Bobina eyectada)</span>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Insight Prompt */}
      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1 space-y-1">
        <div className="text-zinc-200 font-medium">Principio Físico Clave:</div>
        <div>
          En modo <em>Corriente Continua</em>, arrastra el deslizador: si la corriente es positiva (+), la fuerza de Lorentz empuja la bobina hacia adelante; si es negativa (-), la succiona hacia el imán. Si alternas la corriente 110 veces por segundo (Modo CA), el cono se convierte en el <strong>pistón mecánico de la Estación 01</strong> que comprime el aire a 110 Hz.
        </div>
      </div>
    </div>
  );
};
