/**
 * Fundamento 07: La Recepción Biomecánica (El Oído y la Tonotopía)
 * Del aire al tímpano, palanca de huesecillos y membrana basilar de la cóclea.
 * Muestra visualmente la organización tonotópica:
 * Los agudos resuenan en la base rígida; los graves viajan hasta el ápice flexible.
 */

import React, { useState, useEffect, useRef } from 'react';
import { fieldAudio } from '../../audio/fieldAudio';
import { Volume2 } from 'lucide-react';

export const EarReceptionStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [testFreq, setTestFreq] = useState<number>(440); // 40 Hz to 3500 Hz
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (isPlaying) {
      fieldAudio.startSustainedTone(testFreq, 'sine');
      fieldAudio.updateSustainedTone(testFreq, 0.4);
    } else {
      fieldAudio.stopSustainedTone();
    }
    return () => {
      fieldAudio.stopSustainedTone();
    };
  }, [testFreq, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      fieldAudio.updateSustainedTone(testFreq, 0.4);
    }
  }, [testFreq, isPlaying]);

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
      t += dt * 3.5;

      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, w, h);

      // 1. Eardrum Membrane (Tímpano)
      const eardrumX = 65;
      const centerY = h * 0.5;
      const tympanumDisplacement = Math.sin(t * (testFreq * 0.05)) * 6;

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(eardrumX + tympanumDisplacement, centerY - 45);
      ctx.quadraticCurveTo(eardrumX + tympanumDisplacement * 1.5, centerY, eardrumX + tympanumDisplacement, centerY + 45);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = '10px monospace';
      ctx.fillText('TÍMPANO', eardrumX - 45, centerY - 55);

      // 2. Ossicles (Huesecillos: Martillo, Yunque, Estribo)
      const malleusX = eardrumX + 35;
      const incusX = malleusX + 30;
      const stapesX = incusX + 25;

      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 2.5;

      // Lever connection
      ctx.beginPath();
      ctx.moveTo(eardrumX + tympanumDisplacement, centerY);
      ctx.lineTo(malleusX + tympanumDisplacement * 0.8, centerY - 15);
      ctx.lineTo(incusX + tympanumDisplacement * 0.6, centerY + 10);
      ctx.lineTo(stapesX + tympanumDisplacement * 0.4, centerY);
      ctx.stroke();

      ctx.fillStyle = '#71717a';
      ctx.font = '9px monospace';
      ctx.fillText('PALANCA DE HUESECILLOS (×22 PRESIÓN)', eardrumX + 15, centerY + 50);

      // 3. Uncoiled Cochlea (Cóclea desenrollada con membrana basilar)
      const cochleaStartX = stapesX + 20;
      const cochleaEndX = w - 40;
      const cochleaLength = cochleaEndX - cochleaStartX;

      // Cochlear chamber boundaries
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cochleaStartX, centerY - 35, cochleaLength, 70);

      // Basilar Membrane Center line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(cochleaStartX, centerY);
      ctx.lineTo(cochleaEndX, centerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Tonotopic resonance position calculation (Greenwood function approximation)
      // High freqs (3500 Hz) peak near base (cochleaStartX)
      // Low freqs (50 Hz) peak near apex (cochleaEndX)
      const minLog = Math.log10(40);
      const maxLog = Math.log10(3500);
      const curLog = Math.log10(testFreq);
      const normPos = 1.0 - (curLog - minLog) / (maxLog - minLog);
      const peakX = cochleaStartX + normPos * cochleaLength;

      // Traveling Wave along Basilar Membrane
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();

      for (let x = cochleaStartX; x <= cochleaEndX; x += 3) {
        const distFromPeak = (x - peakX) / 28;
        // Envelope bell curve centered at tonotopic resonance
        const envelope = Math.exp(-distFromPeak * distFromPeak);
        const wave = Math.sin((x - cochleaStartX) * 0.15 - t * 1.5) * (envelope * 26);
        const py = centerY - wave;

        if (x === cochleaStartX) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();

      // Peak Hair Cell Resonance Indicator
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(peakX, centerY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`PICO DE RESONANCIA: ${testFreq} Hz`, peakX - 65, centerY - 42);

      // Labels: Base vs Apex
      ctx.fillStyle = '#71717a';
      ctx.font = '9px monospace';
      ctx.fillText('BASE RÍGIDA (AGUDOS)', cochleaStartX + 5, centerY + 28);
      ctx.fillText('ÁPICE FLEXIBLE (GRAVES)', cochleaEndX - 130, centerY + 28);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [testFreq]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="font-mono text-xs text-amber-400 tracking-wider">
          PASO 05 / RECEPCIÓN BIOMECÁNICA (LA CÓCLEA)
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          La Cóclea: El Analizador de Fourier Biológico
        </h1>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light max-w-2xl">
          El oído humano no tiene un microchip que calcula algoritmos digitales: tiene una <strong>membrana basilar física</strong> con rigidez mecánica gradual. 
          Al igual que una cuerda de piano resuena con su nota, las frecuencias agudas hacen vibrar la base rígida de la cóclea, mientras que las frecuencias graves viajan hasta el ápice flexible (organización tonotópica).
        </p>
      </header>

      {/* Interactive Cochlea Canvas */}
      <div className="border border-white/[0.08] rounded bg-[#060709] overflow-hidden relative">
        <canvas ref={canvasRef} className="w-full h-[250px] md:h-[290px] block select-none" />
      </div>

      {/* Control Console */}
      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded font-mono text-xs space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400">FRECUENCIA ACÚSTICA:</span>
          <span className="text-amber-400 font-bold">{testFreq} Hz</span>
        </div>
        <input
          type="range"
          min="50"
          max="3200"
          step="10"
          value={testFreq}
          onChange={e => setTestFreq(parseInt(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-zinc-500">
          <span>50 Hz (Ápice helicoidal flexible)</span>
          <span>440 Hz (Región media)</span>
          <span>3200 Hz (Base vestibular rígida)</span>
        </div>
      </div>

      <div className="text-xs font-mono text-zinc-400 border-l-2 border-amber-400 pl-3 py-1">
        <strong>Conclusión del Puente Acústico:</strong> Ya sabemos cómo la electricidad empuja una bobina (Lorentz), cómo la bobina mueve un cono con inercia, por qué el bafle evita que el aire se cancele y cómo tu cóclea decodifica esa onda física en el espacio. <em>Ahora sí podemos hacernos la pregunta madre de los sintetizadores:</em> <strong>¿cómo genera esa corriente alterna un circuito sin partes móviles?</strong>
      </div>
    </div>
  );
};
