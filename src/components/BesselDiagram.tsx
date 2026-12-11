/**
 * Mathematical Bessel Function Diagram & Analytical FM Sideband Spectrum
 * Computes and renders real-time J_n(beta) curves and spectral sideband spikes.
 */

import React, { useMemo } from 'react';
import { besselJn, calculateFMSidebands } from '../math/bessel';

interface BesselDiagramProps {
  carrierFreq: number;
  modulatorFreq: number;
  modIndex: number;
}

export const BesselDiagram: React.FC<BesselDiagramProps> = ({
  carrierFreq,
  modulatorFreq,
  modIndex,
}) => {
  // Generate Bessel curves for x in [0, 10]
  const curves = useMemo(() => {
    const pointsCount = 120;
    const maxBeta = 10;
    const orders = [0, 1, 2, 3, 4];
    const curvePoints: Record<number, Array<{ x: number; y: number }>> = {
      0: [], 1: [], 2: [], 3: [], 4: []
    };

    for (let i = 0; i <= pointsCount; i++) {
      const beta = (i / pointsCount) * maxBeta;
      orders.forEach(n => {
        const val = besselJn(n, beta);
        curvePoints[n].push({ x: beta, y: val });
      });
    }
    return curvePoints;
  }, []);

  // Compute active theoretical sidebands at current (fc, fm, modIndex)
  const sidebands = useMemo(() => {
    return calculateFMSidebands(carrierFreq, modulatorFreq, modIndex, 6);
  }, [carrierFreq, modulatorFreq, modIndex]);

  // SVG dimensions
  const width = 640;
  const height = 180;
  const padX = 40;
  const padY = 24;

  const mapX = (x: number) => padX + (x / 10) * (width - 2 * padX);
  const mapY = (y: number) => height / 2 - y * ((height - 2 * padY) / 2.2);

  const colors = ['#f59e0b', '#06b6d4', '#10b981', '#ec4899', '#8b5cf6'];

  // Current Bessel values at active modIndex
  const currentJValues = [0, 1, 2, 3, 4].map(n => ({
    n,
    val: besselJn(n, modIndex),
  }));

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-200">
            Cálculo Analítico de Funciones de Bessel: J_n(β)
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Distribución teórica de amplitudes para índice activo β = {modIndex.toFixed(2)}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          {currentJValues.slice(0, 4).map((j, idx) => (
            <div key={j.n} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors[idx] }} />
              <span className="text-slate-400">J_{j.n}:</span>
              <span className="text-slate-200 font-semibold">{j.val.toFixed(3)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bessel Curves SVG */}
      <div className="relative w-full overflow-hidden bg-slate-950/60 rounded-lg p-2 border border-slate-800/60">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block font-mono text-[9px]">
          {/* Zero axes */}
          <line
            x1={padX}
            y1={height / 2}
            x2={width - padX}
            y2={height / 2}
            stroke="rgba(255,255,255,0.15)"
            strokeDasharray="2,2"
          />
          <line
            x1={padX}
            y1={padY}
            x2={padX}
            y2={height - padY}
            stroke="rgba(255,255,255,0.15)"
          />

          {/* Y ticks */}
          <text x={padX - 8} y={mapY(1.0) + 3} fill="#94a3b8" textAnchor="end">+1.0</text>
          <text x={padX - 8} y={mapY(0.0) + 3} fill="#94a3b8" textAnchor="end">0.0</text>
          <text x={padX - 8} y={mapY(-0.5) + 3} fill="#94a3b8" textAnchor="end">-0.5</text>

          {/* X ticks */}
          {[0, 2, 4, 6, 8, 10].map(xVal => (
            <text key={xVal} x={mapX(xVal)} y={height - 6} fill="#94a3b8" textAnchor="middle">
              β={xVal}
            </text>
          ))}

          {/* Bessel function plots */}
          {[0, 1, 2, 3, 4].map(n => {
            const pts = curves[n];
            const pathD = pts
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y).toFixed(1)}`)
              .join(' ');
            return (
              <path
                key={n}
                d={pathD}
                fill="none"
                stroke={colors[n]}
                strokeWidth="1.8"
                opacity="0.85"
              />
            );
          })}

          {/* Active beta vertical marker */}
          {modIndex <= 10 && (
            <g>
              <line
                x1={mapX(modIndex)}
                y1={padY}
                x2={mapX(modIndex)}
                y2={height - padY}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="3,3"
              />
              {currentJValues.map((j, idx) => (
                <circle
                  key={j.n}
                  cx={mapX(modIndex)}
                  cy={mapY(j.val)}
                  r="3.5"
                  fill={colors[idx]}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Sideband Theoretical Spectral Stems */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Espectro Teórico de Bandas Laterales: f_n = |f_c ± n · f_m|</span>
          <span className="font-mono">Carson B ≈ {(2 * modulatorFreq * (1 + modIndex)).toFixed(0)} Hz</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 font-mono text-xs">
          {sidebands.map((sb, i) => (
            <div
              key={i}
              className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{sb.order === 0 ? 'f_c' : sb.order > 0 ? `+${sb.order}·f_m` : `${sb.order}·f_m`}</span>
                <span className="text-slate-500">{sb.powerDb.toFixed(1)} dB</span>
              </div>
              <div className="mt-1">
                <div className="text-amber-400 font-semibold">{sb.freq.toFixed(0)} Hz</div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${Math.min(100, Math.abs(sb.amplitude) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
