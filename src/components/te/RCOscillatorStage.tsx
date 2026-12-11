/**
 * Fundamento 08: El Generador Crudo (Oscilador de Relajación RC)
 * Cómo un circuito electrónico crea corriente alterna sin partes móviles.
 * Fuente de corriente constante + Condensador (rampa lineal) + Disparo Schmitt Trigger.
 * ¡Nace la onda de diente de sierra madre analógica con audio en vivo!
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Volume2, VolumeX, Zap } from 'lucide-react';

export const RCOscillatorStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [chargingCurrent, setChargingCurrent] = useState<number>(130); // controls frequency
  const [capacitance, setCapacitance] = useState<number>(1.0); // C factor
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Audio update
  useEffect(() => {
    if (isPlaying) {
      fieldAudio.startSustainedTone(chargingCurrent, 'sawtooth');
      fieldAudio.updateSustainedTone(chargingCurrent, 0.45);
    } else {
      fieldAudio.stopSustainedTone();
    }
    return () => {
      fieldAudio.stopSustainedTone();
    };
  }, [chargingCurrent, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      fieldAudio.updateSustainedTone(chargingCurrent, 0.45);
    }
  }, [chargingCurrent, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;
    let lastTime = performance.now();
    let capVoltage = 0;
    const vHistory: number[] = [];

    const render = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) * 0.001);
      lastTime = now;
      t += dt;

      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // Capacitor charging law: dV/dt = I / C
      const chargeRate = (chargingCurrent * 0.04) / capacitance;
      capVoltage += chargeRate * dt * 45;

      let triggered = false;
      if (capVoltage >= 1.0) {
        // Schmitt trigger threshold reached -> instantaneous discharge
        capVoltage = 0.0;
        triggered = true;
      }

      vHistory.unshift(capVoltage);
      const maxHistory = Math.floor(w * 0.45);
      if (vHistory.length > maxHistory) vHistory.length = maxHistory;

      // 1. Electronic Circuit Schematic (Left Half)
      const circuitW = w * 0.42;
      const circuitCenterY = h * 0.5;

      // Constant Current Source Icon
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(60, circuitCenterY - 45, 16, 0, Math.PI * 2);
      ctx.stroke();

      // Current arrow inside circle
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(60, circuitCenterY - 55);
      ctx.lineTo(60, circuitCenterY - 35);
      ctx.lineTo(65, circuitCenterY - 40);
      ctx.moveTo(60, circuitCenterY - 35);
      ctx.lineTo(55, circuitCenterY - 40);
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.font = '10px monospace';
      ctx.fillText('FUENTE I_const', 25, circuitCenterY - 70);

      // Capacitor Plates (Placas del condensador C)
      const capX = 140;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      // Plate 1
      ctx.beginPath();
      ctx.moveTo(capX, circuitCenterY - 25);
      ctx.lineTo(capX, circuitCenterY + 25);
      ctx.stroke();
      // Plate 2
      ctx.beginPath();
      ctx.moveTo(capX + 12, circuitCenterY - 25);
      ctx.lineTo(capX + 12, circuitCenterY + 25);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = '10px monospace';
      ctx.fillText('CONDENSADOR C', capX - 25, circuitCenterY + 45);

      // Schmitt Trigger Comparator Triangle
      const trigX = 205;
      ctx.strokeStyle = triggered ? '#ef4444' : '#a1a1aa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trigX, circuitCenterY - 25);
      ctx.lineTo(trigX + 35, circuitCenterY);
      ctx.lineTo(trigX, circuitCenterY + 25);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = triggered ? '#ef4444' : '#a1a1aa';
      ctx.font = '9px monospace';
      ctx.fillText('DISPARO', trigX - 5, circuitCenterY - 32);

      // Connecting Wires
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(76, circuitCenterY - 45);
      ctx.lineTo(capX, circuitCenterY - 45);
      ctx.lineTo(capX, circuitCenterY - 25);
      ctx.moveTo(capX + 12, circuitCenterY);
      ctx.lineTo(trigX, circuitCenterY);
      ctx.stroke();

      // 2. Oscilloscope Ramp Waveform V(t) (Right Half)
      const oscStartX = w * 0.48;
      const oscWidth = w - oscStartX - 25;
      const oscBaseY = h * 0.5 + 40;
      const oscHeight = 80;

      // Threshold line V_th = 1.0V
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(oscStartX, oscBaseY - oscHeight);
      ctx.lineTo(w - 25, oscBaseY - oscHeight);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#ef4444';
      ctx.font = '9px monospace';
      ctx.fillText('UMBRAL DE DISPARO V_th = 1.0V', oscStartX + 10, oscBaseY - oscHeight - 6);

      // 0V Line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(oscStartX, oscBaseY);
      ctx.lineTo(w - 25, oscBaseY);
      ctx.stroke();

      // Real-time Sawtooth Trace
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 6;
      ctx.beginPath();

      for (let i = 0; i < vHistory.length; i++) {
        const px = oscStartX + i;
        const py = oscBaseY - vHistory[i] * oscHeight;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#71717a';
      ctx.font = '9px monospace';
      ctx.fillText('ONDA SIERRA DE SALIDA: V(t) = (I/C)·t', oscStartX + 10, oscBaseY + 20);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [chargingCurrent, capacitance]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          PASO 06 / LA GÉNESIS ELECTRÓNICA DE LA OSCILACIÓN
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          El Oscilador de Relajación: La Madre de la Síntesis Analógica
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          ¿Cómo crea un circuito una oscilación continua sin que nadie mueva un interruptor mecánico?
          Una fuente de corriente constante carga un <strong>condensador C en una rampa recta</strong> (dV/dt = I/C). Cuando la tensión alcanza el umbral de disparo (1.0 Voltio), un transistor lo cortocircuita a tierra en microsegundos (<em>flyback</em>). 
          Así nace la <strong>onda de diente de sierra cruda analógica</strong>.
        </p>
      </header>

      {/* Interactive Circuit & Scope Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[250px] md:h-[290px] block select-none" />

        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded border border-white/[0.06] text-xs font-mono">
          <span className="text-zinc-500">FRECUENCIA RESULTANTE: </span>
          <span className="text-amber-400 font-bold">{chargingCurrent} Hz</span>
        </div>
      </div>

      {/* Control Console */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">CORRIENTE DE CARGA (I_const):</span>
            <span className="text-amber-400 font-bold">{chargingCurrent} Hz (Tono)</span>
          </div>
          <input
            type="range"
            min="45"
            max="380"
            step="5"
            value={chargingCurrent}
            onChange={e => setChargingCurrent(parseInt(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Rampa lenta (Grave)</span>
            <span>Rampa ultra rápida (Agudo)</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-zinc-400">CAPACIDAD DEL CONDENSADOR (C):</span>
            <span className="text-cyan-400 font-bold">{capacitance.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={capacitance}
            onChange={e => setCapacitance(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-600">
            <span>Condensador pequeño (Carga rápido)</span>
            <span>Condensador grande (Tarda en llenarse)</span>
          </div>
        </div>
      </div>

      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1">
        <strong>La Clave Tímbrica:</strong> Escucha el sonido que sale de este circuito. Es un zumbido brillante y cortante. Debido al salto instantáneo hacia abajo (flyback), esta onda contiene <strong>todos los armónicos enteros</strong> imaginables. Ahora que tenemos esta onda en el circuito, ¡es momento de moldearla!
      </div>
    </div>
  );
};
