/**
 * WebGL2 Real-Time Visualization Canvas
 * Implements high-precision GPU shaders for:
 * 1. Oscilloscope Vectorial & Lissajous Phase Portrait (CRT Phosphor) with Live Measurement Probe
 * 2. 3D Waterfall FFT Spectrogram Surface with interactive orbital camera & zoom
 * 3. Electromagnetic Transducer & Longitudinal Acoustic Pressure Waves with draggable cone
 * 4. Buchla Wavefolding Non-Linear Diode Transfer Function
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { synthEngine } from '../audio/engine';
import {
  QUAD_VS,
  OSCILLOSCOPE_FS,
  WATERFALL_VS,
  WATERFALL_FS,
  TRANSDUCER_PHYSICS_FS,
  WAVEFOLDER_TRANSFER_FS,
} from './shaders';
import { RotateCcw, Compass, Pause, Play, Crosshair, ZoomIn, ZoomOut } from 'lucide-react';

export type WebGLViewMode =
  | 'oscilloscope'
  | 'phase_space'
  | 'waterfall3d'
  | 'transducer_physics'
  | 'wavefolder_transfer';

interface WebGLCanvasProps {
  viewMode?: WebGLViewMode;
  onViewModeChange?: (mode: WebGLViewMode) => void;
  heightClass?: string;
}

export const WebGLCanvas: React.FC<WebGLCanvasProps> = ({
  viewMode: controlledMode,
  onViewModeChange,
  heightClass = 'h-[440px]',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [internalMode, setInternalMode] = useState<WebGLViewMode>('oscilloscope');
  const activeMode = controlledMode ?? internalMode;

  const handleModeChange = (mode: WebGLViewMode) => {
    setInternalMode(mode);
    onViewModeChange?.(mode);
  };

  // Oscilloscope parameters & interactive probe
  const [voltsPerDiv, setVoltsPerDiv] = useState<number>(1.0);
  const [timeDiv, setTimeDiv] = useState<number>(1.0);
  const [phosphorColor, setPhosphorColor] = useState<'amber' | 'green' | 'cyan'>('amber');
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [probePos, setProbePos] = useState<{ x: number; y: number } | null>(null);
  const [probeReadout, setProbeReadout] = useState<{ voltage: number; timeMs: number } | null>(null);

  // Manual diaphragm drag for transducer physics
  const [manualDiaphragmOffset, setManualDiaphragmOffset] = useState<number>(0);
  const isDraggingDiaphragmRef = useRef(false);

  // 3D Camera Angles & Zoom
  const [cameraRot, setCameraRot] = useState<{ pitch: number; yaw: number; dist: number }>({
    pitch: 0.65,
    yaw: 0.78,
    dist: 5.2,
  });
  const isDragging3DRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  // WebGL resources reference
  const glRef = useRef<WebGL2RenderingContext | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Shader program handles
  const oscProgramRef = useRef<WebGLProgram | null>(null);
  const waterfallProgramRef = useRef<WebGLProgram | null>(null);
  const physicsProgramRef = useRef<WebGLProgram | null>(null);
  const wavefolderProgramRef = useRef<WebGLProgram | null>(null);

  // Buffers & Textures
  const quadVAORef = useRef<WebGLVertexArrayObject | null>(null);
  const waterfallVAORef = useRef<WebGLVertexArrayObject | null>(null);
  const waterfallIndexCountRef = useRef<number>(0);

  const audioTextureRef = useRef<WebGLTexture | null>(null);
  const fftHistoryTextureRef = useRef<WebGLTexture | null>(null);

  // FFT Waterfall Ring Buffer (128 frequency bins x 64 history lines)
  const FFT_BINS = 128;
  const FFT_HISTORY = 64;
  const fftHistoryDataRef = useRef<Float32Array>(new Float32Array(FFT_BINS * FFT_HISTORY));

  // Helper: Compile Shader
  const createShader = (gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const createProgram = (gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null => {
    const vs = createShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    if (!prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  };

  // Matrix Math Utilities
  const createPerspectiveMatrix = (fovRad: number, aspect: number, near: number, far: number) => {
    const f = 1.0 / Math.tan(fovRad / 2);
    const out = new Float32Array(16);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) / (near - far);
    out[11] = -1;
    out[14] = (2 * far * near) / (near - far);
    return out;
  };

  const createLookAtMatrix = (eye: [number, number, number], target: [number, number, number], up: [number, number, number]) => {
    const zx = eye[0] - target[0];
    const zy = eye[1] - target[1];
    const zz = eye[2] - target[2];
    const zlen = Math.hypot(zx, zy, zz) || 1;
    const z = [zx / zlen, zy / zlen, zz / zlen];

    const xx = up[1] * z[2] - up[2] * z[1];
    const xy = up[2] * z[0] - up[0] * z[2];
    const xz = up[0] * z[1] - up[1] * z[0];
    const xlen = Math.hypot(xx, xy, xz) || 1;
    const x = [xx / xlen, xy / xlen, xz / xlen];

    const y = [
      z[1] * x[2] - z[2] * x[1],
      z[2] * x[0] - z[0] * x[2],
      z[0] * x[1] - z[1] * x[0],
    ];

    const out = new Float32Array(16);
    out[0] = x[0]; out[4] = x[1]; out[8] = x[2];  out[12] = -(x[0]*eye[0] + x[1]*eye[1] + x[2]*eye[2]);
    out[1] = y[0]; out[5] = y[1]; out[9] = y[2];  out[13] = -(y[0]*eye[0] + y[1]*eye[1] + y[2]*eye[2]);
    out[2] = z[0]; out[6] = z[1]; out[10] = z[2]; out[14] = -(z[0]*eye[0] + z[1]*eye[1] + z[2]*eye[2]);
    out[3] = 0;    out[7] = 0;    out[11] = 0;     out[15] = 1;
    return out;
  };

  // Mouse drag handlers for 3D camera and canvas interaction
  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeMode === 'waterfall3d') {
      isDragging3DRef.current = true;
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    } else if (activeMode === 'transducer_physics') {
      isDraggingDiaphragmRef.current = true;
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeMode === 'oscilloscope' || activeMode === 'phase_space') {
      const normX = x / rect.width;
      const normY = 1.0 - y / rect.height; // Invert Y for canvas math
      setProbePos({ x, y });

      // Calculate approximate voltage and time
      const v = (normY - 0.5) * (2.63 * voltsPerDiv);
      const tMs = normX * (10.0 / timeDiv);
      setProbeReadout({ voltage: v, timeMs: tMs });
    }

    if (activeMode === 'transducer_physics' && isDraggingDiaphragmRef.current) {
      const normX = x / rect.width;
      if (normX < 0.3) {
        const offset = ((normX - 0.18) / 0.1) * 2.0;
        setManualDiaphragmOffset(Math.max(-1, Math.min(1, offset)));
      }
    }
  };

  const handleCanvasMouseLeave = () => {
    setProbePos(null);
    setProbeReadout(null);
    isDraggingDiaphragmRef.current = false;
  };

  const handleMouseMoveGlobal = useCallback((e: MouseEvent) => {
    if (isDragging3DRef.current) {
      const dx = e.clientX - lastMousePosRef.current.x;
      const dy = e.clientY - lastMousePosRef.current.y;
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };

      setCameraRot(prev => ({
        ...prev,
        pitch: Math.max(0.1, Math.min(1.4, prev.pitch + dy * 0.005)),
        yaw: prev.yaw - dx * 0.008,
      }));
    }
  }, []);

  const handleMouseUpGlobal = useCallback(() => {
    isDragging3DRef.current = false;
    isDraggingDiaphragmRef.current = false;
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    if (activeMode === 'waterfall3d') {
      e.preventDefault();
      setCameraRot(prev => ({
        ...prev,
        dist: Math.max(2.5, Math.min(9.0, prev.dist + e.deltaY * 0.005)),
      }));
    }
  };

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMoveGlobal);
    window.addEventListener('mouseup', handleMouseUpGlobal);
    return () => {
      window.removeEventListener('mousemove', handleMouseMoveGlobal);
      window.removeEventListener('mouseup', handleMouseUpGlobal);
    };
  }, [handleMouseMoveGlobal, handleMouseUpGlobal]);

  // Main WebGL2 Initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      depth: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      console.error('WebGL2 is not supported in this environment.');
      return;
    }
    glRef.current = gl;

    gl.getExtension('EXT_color_buffer_float');

    // 1. Quad VAO
    const quadVAO = gl.createVertexArray();
    gl.bindVertexArray(quadVAO);
    const quadVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVBO);
    const quadVerts = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    quadVAORef.current = quadVAO;

    // 2. 3D Mesh Grid for Waterfall Spectrogram
    const waterfallVAO = gl.createVertexArray();
    gl.bindVertexArray(waterfallVAO);
    const waterfallVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, waterfallVBO);

    const cols = FFT_BINS;
    const rows = FFT_HISTORY;
    const gridCoords: number[] = [];
    const indices: number[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const v = r / (rows - 1);
        gridCoords.push(u, v);
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gridCoords), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i0 = r * cols + c;
        const i1 = i0 + 1;
        const i2 = (r + 1) * cols + c;
        const i3 = i2 + 1;

        indices.push(i0, i2, i1);
        indices.push(i1, i2, i3);
      }
    }
    const waterfallIBO = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, waterfallIBO);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
    waterfallIndexCountRef.current = indices.length;
    waterfallVAORef.current = waterfallVAO;

    // 3. Compile Shaders
    oscProgramRef.current = createProgram(gl, QUAD_VS, OSCILLOSCOPE_FS);
    waterfallProgramRef.current = createProgram(gl, WATERFALL_VS, WATERFALL_FS);
    physicsProgramRef.current = createProgram(gl, QUAD_VS, TRANSDUCER_PHYSICS_FS);
    wavefolderProgramRef.current = createProgram(gl, QUAD_VS, WAVEFOLDER_TRANSFER_FS);

    // 4. Create Audio Time-Domain Texture
    const audioTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, audioTex);
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.R32F, 2048, 1, 0,
      gl.RED, gl.FLOAT, new Float32Array(2048)
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    audioTextureRef.current = audioTex;

    // 5. Create 3D FFT Spectrogram History Texture
    const fftTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fftTex);
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.R32F, FFT_BINS, FFT_HISTORY, 0,
      gl.RED, gl.FLOAT, fftHistoryDataRef.current
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fftHistoryTextureRef.current = fftTex;

    let startTime = performance.now();
    let simTime = 0;

    const render = () => {
      if (!gl || !canvas) return;

      const now = performance.now();
      const dt = (now - startTime) * 0.001;
      if (!isFrozen) {
        simTime += dt;
      }
      startTime = now;

      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl.viewport(0, 0, displayWidth, displayHeight);
      }

      if (!isFrozen) {
        synthEngine.sampleAudioData();
      }
      const timeData = synthEngine.timeDomainBuffer;
      const freqData = synthEngine.frequencyBuffer;

      // Update Audio Time Texture
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, audioTextureRef.current);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2048, 1, gl.RED, gl.FLOAT, timeData);

      // Update FFT Waterfall Ring Buffer
      if (!isFrozen) {
        const history = fftHistoryDataRef.current;
        for (let r = FFT_HISTORY - 1; r > 0; r--) {
          const destOffset = r * FFT_BINS;
          const srcOffset = (r - 1) * FFT_BINS;
          history.copyWithin(destOffset, srcOffset, srcOffset + FFT_BINS);
        }
        for (let c = 0; c < FFT_BINS; c++) {
          const binIndex = Math.floor(Math.pow(c / FFT_BINS, 1.4) * (freqData.length * 0.65));
          const rawDb = freqData[binIndex] ?? -100;
          const norm = Math.max(0.0, Math.min(1.0, (rawDb + 90) / 90));
          history[c] = norm;
        }
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fftHistoryTextureRef.current);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, FFT_BINS, FFT_HISTORY, gl.RED, gl.FLOAT, fftHistoryDataRef.current);

      if (activeMode === 'waterfall3d') {
        gl.enable(gl.DEPTH_TEST);
        gl.clearColor(0.015, 0.02, 0.035, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const prog = waterfallProgramRef.current;
        if (prog && waterfallVAORef.current) {
          gl.useProgram(prog);

          const dist = cameraRot.dist;
          const eyeX = dist * Math.sin(cameraRot.yaw) * Math.cos(cameraRot.pitch);
          const eyeY = dist * Math.sin(cameraRot.pitch);
          const eyeZ = dist * Math.cos(cameraRot.yaw) * Math.cos(cameraRot.pitch);

          const aspect = displayWidth / displayHeight;
          const projMatrix = createPerspectiveMatrix(Math.PI / 3.8, aspect, 0.1, 100.0);
          const viewMatrix = createLookAtMatrix([eyeX, eyeY, eyeZ], [0, 0.5, 0], [0, 1, 0]);

          gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uProjectionMatrix'), false, projMatrix);
          gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'uModelViewMatrix'), false, viewMatrix);
          gl.uniform1f(gl.getUniformLocation(prog, 'uHeightScale'), 1.8);
          gl.uniform1f(gl.getUniformLocation(prog, 'uWireframeAlpha'), 0.45);
          gl.uniform1i(gl.getUniformLocation(prog, 'uSpectrogramTexture'), 1);

          gl.bindVertexArray(waterfallVAORef.current);
          gl.drawElements(gl.TRIANGLES, waterfallIndexCountRef.current, gl.UNSIGNED_INT, 0);
        }
      } else if (activeMode === 'transducer_physics') {
        gl.disable(gl.DEPTH_TEST);
        gl.clearColor(0.02, 0.03, 0.05, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const prog = physicsProgramRef.current;
        if (prog && quadVAORef.current) {
          gl.useProgram(prog);

          const params = synthEngine.getParams();
          const disp = isDraggingDiaphragmRef.current
            ? manualDiaphragmOffset
            : (timeData[0] || Math.sin(simTime * 10));

          gl.uniform2f(gl.getUniformLocation(prog, 'uResolution'), displayWidth, displayHeight);
          gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), simTime);
          gl.uniform1f(gl.getUniformLocation(prog, 'uDisplacement'), disp);
          gl.uniform1f(gl.getUniformLocation(prog, 'uFrequency'), params.carrierFreq || params.fundamentalFreq || 220);
          gl.uniform1f(gl.getUniformLocation(prog, 'uSpeedOfSound'), 343.0);

          gl.bindVertexArray(quadVAORef.current);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      } else if (activeMode === 'wavefolder_transfer') {
        gl.disable(gl.DEPTH_TEST);
        gl.clearColor(0.015, 0.02, 0.035, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const prog = wavefolderProgramRef.current;
        if (prog && quadVAORef.current) {
          gl.useProgram(prog);
          const params = synthEngine.getParams();

          gl.uniform2f(gl.getUniformLocation(prog, 'uResolution'), displayWidth, displayHeight);
          gl.uniform1f(gl.getUniformLocation(prog, 'uFolds'), params.buchlaFoldFolds || 3.0);
          gl.uniform1f(gl.getUniformLocation(prog, 'uInputLevel'), timeData[0] || Math.sin(simTime * 3));

          gl.bindVertexArray(quadVAORef.current);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      } else {
        gl.disable(gl.DEPTH_TEST);
        gl.clearColor(0.015, 0.02, 0.035, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const prog = oscProgramRef.current;
        if (prog && quadVAORef.current) {
          gl.useProgram(prog);

          gl.uniform2f(gl.getUniformLocation(prog, 'uResolution'), displayWidth, displayHeight);
          gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), simTime);
          gl.uniform1i(gl.getUniformLocation(prog, 'uDisplayMode'), activeMode === 'phase_space' ? 1 : 0);
          gl.uniform1f(gl.getUniformLocation(prog, 'uVoltsPerDiv'), voltsPerDiv);
          gl.uniform1f(gl.getUniformLocation(prog, 'uTimeDiv'), timeDiv);
          gl.uniform1i(gl.getUniformLocation(prog, 'uAudioData'), 0);

          let traceCol = [1.0, 0.65, 0.1]; // Amber
          if (phosphorColor === 'green') traceCol = [0.2, 0.95, 0.35];
          if (phosphorColor === 'cyan') traceCol = [0.1, 0.85, 0.95];
          gl.uniform3fv(gl.getUniformLocation(prog, 'uTraceColor'), new Float32Array(traceCol));

          gl.bindVertexArray(quadVAORef.current);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [activeMode, voltsPerDiv, timeDiv, phosphorColor, cameraRot, isFrozen, manualDiaphragmOffset]);

  return (
    <div className={`relative w-full ${heightClass} bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col select-none`}>
      {/* Viewport Top HUD Toolbar */}
      <div className="absolute top-0 left-0 right-0 z-10 px-4 py-2.5 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => handleModeChange('oscilloscope')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              activeMode === 'oscilloscope'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Osciloscopio
          </button>
          <button
            onClick={() => handleModeChange('phase_space')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              activeMode === 'phase_space'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Espacio Fásico (Lissajous)
          </button>
          <button
            onClick={() => handleModeChange('waterfall3d')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              activeMode === 'waterfall3d'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Cascada 3D
          </button>
          <button
            onClick={() => handleModeChange('wavefolder_transfer')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              activeMode === 'wavefolder_transfer'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Curva de Transferencia (Buchla)
          </button>
          <button
            onClick={() => handleModeChange('transducer_physics')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition-colors ${
              activeMode === 'transducer_physics'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Física Acústica
          </button>
        </div>

        {/* Action and Probe Toolbar */}
        <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
          {/* Pause / Freeze Frame Button */}
          <button
            onClick={() => setIsFrozen(!isFrozen)}
            className={`px-2 py-1 rounded flex items-center gap-1.5 border transition-colors ${
              isFrozen
                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
            title="Congelar traza instantánea (Hold Trigger)"
          >
            {isFrozen ? <Play className="w-3 h-3 text-red-400" /> : <Pause className="w-3 h-3" />}
            <span>{isFrozen ? 'CONGELADO' : 'RUN'}</span>
          </button>

          {activeMode === 'waterfall3d' ? (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" /> Rotar/Zoom
              </span>
              <button
                onClick={() => setCameraRot(prev => ({ ...prev, dist: Math.max(2.5, prev.dist - 0.5) }))}
                className="p-1 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCameraRot(prev => ({ ...prev, dist: Math.min(9.0, prev.dist + 0.5) }))}
                className="p-1 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCameraRot({ pitch: 0.65, yaw: 0.78, dist: 5.2 })}
                className="p-1 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
                title="Restablecer ángulo orbital"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : activeMode === 'oscilloscope' || activeMode === 'phase_space' ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">T/Div:</span>
                <button
                  onClick={() => setTimeDiv(prev => Math.max(0.2, prev * 0.75))}
                  className="px-1.5 py-0.5 bg-slate-800 rounded hover:bg-slate-700 text-slate-300"
                >
                  -
                </button>
                <span className="w-8 text-center text-slate-200">{timeDiv.toFixed(2)}x</span>
                <button
                  onClick={() => setTimeDiv(prev => Math.min(4.0, prev * 1.33))}
                  className="px-1.5 py-0.5 bg-slate-800 rounded hover:bg-slate-700 text-slate-300"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">V/Div:</span>
                <button
                  onClick={() => setVoltsPerDiv(prev => Math.max(0.4, prev * 0.75))}
                  className="px-1.5 py-0.5 bg-slate-800 rounded hover:bg-slate-700 text-slate-300"
                >
                  -
                </button>
                <span className="w-8 text-center text-slate-200">{voltsPerDiv.toFixed(1)}x</span>
                <button
                  onClick={() => setVoltsPerDiv(prev => Math.min(3.0, prev * 1.33))}
                  className="px-1.5 py-0.5 bg-slate-800 rounded hover:bg-slate-700 text-slate-300"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPhosphorColor('amber')}
                  className={`w-3.5 h-3.5 rounded-full border ${
                    phosphorColor === 'amber' ? 'border-white scale-110' : 'border-transparent'
                  } bg-amber-500`}
                  title="Fósforo Ámbar P3"
                />
                <button
                  onClick={() => setPhosphorColor('green')}
                  className={`w-3.5 h-3.5 rounded-full border ${
                    phosphorColor === 'green' ? 'border-white scale-110' : 'border-transparent'
                  } bg-emerald-400`}
                  title="Fósforo Verde P31"
                />
                <button
                  onClick={() => setPhosphorColor('cyan')}
                  className={`w-3.5 h-3.5 rounded-full border ${
                    phosphorColor === 'cyan' ? 'border-white scale-110' : 'border-transparent'
                  } bg-cyan-400`}
                  title="Fósforo Cian"
                />
              </div>
            </div>
          ) : activeMode === 'transducer_physics' ? (
            <div className="text-amber-400 flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5" />
              <span>Arrastra el cono del altavoz a la izquierda para perturbar manualmente el aire</span>
            </div>
          ) : (
            <div className="text-slate-400">
              <span>Transferencia no lineal y pliegues armónicos</span>
            </div>
          )}
        </div>
      </div>

      {/* WebGL2 Main Canvas with Event Handlers */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={handleCanvasMouseLeave}
        onWheel={handleWheel}
        className={`w-full flex-1 block ${
          activeMode === 'waterfall3d'
            ? 'cursor-grab active:cursor-grabbing'
            : activeMode === 'transducer_physics'
            ? 'cursor-ew-resize'
            : 'cursor-crosshair'
        }`}
      />

      {/* On-screen Measurement Probe Crosshair HUD */}
      {probePos && probeReadout && (activeMode === 'oscilloscope' || activeMode === 'phase_space') && (
        <div
          className="absolute pointer-events-none z-20 transform -translate-y-8 translate-x-3 bg-slate-950/90 border border-amber-500/50 rounded px-2.5 py-1 text-[10px] font-mono text-amber-300 shadow-xl"
          style={{ left: probePos.x, top: probePos.y }}
        >
          <div>V = {probeReadout.voltage.toFixed(2)} V</div>
          <div className="text-slate-400">t = {probeReadout.timeMs.toFixed(2)} ms</div>
        </div>
      )}

      {/* Viewport Bottom Calibration Reticle Overlay */}
      <div className="absolute bottom-2 left-4 right-4 z-10 flex items-center justify-between pointer-events-none text-[11px] font-mono text-slate-500">
        <div>
          {activeMode === 'oscilloscope' && 'SONDA CALIBRADA: Mueve el cursor sobre la retícula para medir V(t) · TECLA ESPACIO: CONGELAR'}
          {activeMode === 'phase_space' && 'ÓRBITA ATRACTORA: x(t) vs x(t - τ) · RETARDO DE EMBEBIDO τ = 80ms'}
          {activeMode === 'waterfall3d' && 'CASCADA FOURIER 3D: FRECUENCIA [20Hz - 14kHz] · ZOOM CON RUEDA DEL RATÓN'}
          {activeMode === 'transducer_physics' && 'TRANSDUCCIÓN ELECTROMECÁNICA: F = I(L × B) · ONDAS ADIABÁTICAS DE COMPRESIÓN'}
          {activeMode === 'wavefolder_transfer' && 'CARACTERÍSTICA DE TRANSFERENCIA: DIODOS DE CORTE Y PLEGAMIENTO BUCHLA'}
        </div>
        <div className="text-slate-400">WebGL 2.0 (GLSL ES 3.00)</div>
      </div>
    </div>
  );
};
