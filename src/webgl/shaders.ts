/**
 * WebGL2 GLSL 3.00 ES Shaders for:
 * 1. Oscilloscope & Phase Space Vector Trace (CRT Phosphor)
 * 2. 3D Waterfall FFT Spectrogram Surface Mesh
 * 3. Acoustic Air Pressure Longitudinal Wave & Speaker Transduction
 * 4. Bessel Function Curves & Sideband Spectral Field
 */

// -------------------------------------------------------------
// 1. OSCILLOSCOPE & PHASE PORTRAIT (FULLSCREEN QUAD)
// -------------------------------------------------------------
export const QUAD_VS = `#version 300 es
in vec2 aPosition;
out vec2 vUV;

void main() {
  vUV = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const OSCILLOSCOPE_FS = `#version 300 es
precision highp float;
precision highp sampler2D;

in vec2 vUV;
out vec4 fragColor;

uniform sampler2D uAudioData; // 2048x1 Float texture containing time-domain samples
uniform vec2 uResolution;
uniform float uTime;
uniform int uDisplayMode;     // 0: Time-domain Oscilloscope, 1: Phase Space Orbit (Lissajous)
uniform float uVoltsPerDiv;   // Scale
uniform float uTimeDiv;       // Time stretch
uniform vec3 uTraceColor;     // Phosphor tint (e.g. Amber vec3(1.0, 0.65, 0.1) or Green)

// Sample time-domain waveform
float getSample(float u) {
  return texture(uAudioData, vec2(clamp(u, 0.0, 1.0), 0.5)).r;
}

// Distance from point p to line segment (a, b)
float distToSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec2 uv = vUV;
  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  
  // Background dark cathode tube glass
  vec3 col = vec3(0.015, 0.02, 0.035);

  // --- CALIBRATED RETICLE / GRATICULE ---
  // Standard 10 x 8 divisions
  vec2 gridUV = uv * vec2(10.0, 8.0);
  vec2 gridFract = abs(fract(gridUV - 0.5) - 0.5);
  vec2 gridPix = gridFract / fwidth(gridUV);
  float majorLine = 1.0 - min(gridPix.x, gridPix.y);
  majorLine = clamp(majorLine, 0.0, 1.0);

  // Sub-divisions (minor tick marks along axes)
  vec2 centerDist = abs(uv - 0.5);
  float isCenterAxisX = smoothstep(1.5 / uResolution.y, 0.0, centerDist.y);
  float isCenterAxisY = smoothstep(1.5 / uResolution.x, 0.0, centerDist.x);
  
  // Tick marks every 0.2 division on axes
  vec2 tickUV = fract(uv * vec2(50.0, 40.0) - 0.5) - 0.5;
  float tickX = (centerDist.y < 0.015) ? smoothstep(1.0 / uResolution.x, 0.0, abs(tickUV.x)) : 0.0;
  float tickY = (centerDist.x < 0.015) ? smoothstep(1.0 / uResolution.y, 0.0, abs(tickUV.y)) : 0.0;

  // Render graticule
  col += vec3(0.03, 0.06, 0.08) * majorLine * 0.45;
  col += vec3(0.06, 0.10, 0.12) * (isCenterAxisX + isCenterAxisY) * 0.5;
  col += vec3(0.05, 0.08, 0.10) * (tickX + tickY) * 0.4;

  float traceMinDist = 1e6;

  if (uDisplayMode == 0) {
    // --- MODE 0: TIME-DOMAIN OSCILLOSCOPE ---
    // Multi-segment distance evaluation
    float numSegments = 256.0;
    float pixelHeight = 1.0 / uResolution.y;

    for (float i = 0.0; i < 256.0; i += 1.0) {
      float u0 = (i / numSegments) * uTimeDiv;
      float u1 = ((i + 1.0) / numSegments) * uTimeDiv;

      float y0 = 0.5 + getSample(u0) * (0.38 / uVoltsPerDiv);
      float y1 = 0.5 + getSample(u1) * (0.38 / uVoltsPerDiv);

      vec2 p0 = vec2(i / numSegments, y0);
      vec2 p1 = vec2((i + 1.0) / numSegments, y1);

      float d = distToSegment(uv * aspect, vec2(p0.x * aspect.x, p0.y), vec2(p1.x * aspect.x, p1.y));
      traceMinDist = min(traceMinDist, d);
    }
  } else {
    // --- MODE 1: PHASE SPACE / LISSAJOUS ATTRACTOR ---
    // Plots x(t) vs x(t - tau) to reveal limit cycles & strange attractors
    float numSegments = 300.0;
    float tauOffset = 0.08; // Phase delay

    for (float i = 0.0; i < 300.0; i += 1.0) {
      float u0 = (i / 400.0);
      float u1 = ((i + 1.0) / 400.0);

      float s0 = getSample(u0);
      float s0_delay = getSample(u0 + tauOffset);

      float s1 = getSample(u1);
      float s1_delay = getSample(u1 + tauOffset);

      vec2 p0 = vec2(0.5 + s0 * 0.35, 0.5 + s0_delay * 0.35);
      vec2 p1 = vec2(0.5 + s1 * 0.35, 0.5 + s1_delay * 0.35);

      float d = distToSegment(uv * aspect, p0 * aspect, p1 * aspect);
      traceMinDist = min(traceMinDist, d);
    }
  }

  // --- PHOSPHOR BEAM CORE & BLOOM GLOW ---
  float beamCore = exp(-pow(traceMinDist * 500.0, 2.0));
  float beamHalo = exp(-traceMinDist * 90.0) * 0.6;
  float wideGlow = exp(-traceMinDist * 20.0) * 0.25;

  vec3 traceOutput = uTraceColor * (beamCore * 1.5 + beamHalo + wideGlow);
  
  // CRT edge vignetting
  vec2 vUvCenter = (uv - 0.5) * 2.0;
  float vignette = clamp(1.0 - dot(vUvCenter, vUvCenter) * 0.25, 0.0, 1.0);

  col += traceOutput;
  col *= vignette;

  fragColor = vec4(col, 1.0);
}
`;

// -------------------------------------------------------------
// 2. 3D WATERFALL FFT SPECTROGRAM MESH SHADERS
// -------------------------------------------------------------
export const WATERFALL_VS = `#version 300 es
layout(location = 0) in vec2 aGridCoord; // x in [0, 1] (freq), y in [0, 1] (time history)

uniform sampler2D uSpectrogramTexture; // Width = Bins (e.g. 128), Height = History (e.g. 64)
uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform float uHeightScale;

out vec2 vUV;
out float vHeight;
out vec3 vWorldNormal;
out vec3 vWorldPos;

void main() {
  vUV = aGridCoord;
  
  // Sample spectral energy at (freq, time)
  float rawEnergy = texture(uSpectrogramTexture, aGridCoord).r; // In range [0, 1]
  
  // Convert energy to 3D elevation
  float elevation = pow(rawEnergy, 1.2) * uHeightScale;
  vHeight = rawEnergy;

  // World coordinates: X: [-2, 2], Y: elevation [0, 2.5], Z: [-2, 2] (history depth)
  float xPos = (aGridCoord.x - 0.5) * 4.0;
  float yPos = elevation;
  float zPos = (aGridCoord.y - 0.5) * 4.5;

  vec3 pos = vec3(xPos, yPos, zPos);
  vWorldPos = pos;

  // Approximate normal by sampling neighbors
  float epsX = 1.0 / 128.0;
  float epsY = 1.0 / 64.0;
  float hL = pow(texture(uSpectrogramTexture, vec2(clamp(aGridCoord.x - epsX, 0.0, 1.0), aGridCoord.y)).r, 1.2) * uHeightScale;
  float hR = pow(texture(uSpectrogramTexture, vec2(clamp(aGridCoord.x + epsX, 0.0, 1.0), aGridCoord.y)).r, 1.2) * uHeightScale;
  float hD = pow(texture(uSpectrogramTexture, vec2(aGridCoord.x, clamp(aGridCoord.y - epsY, 0.0, 1.0))).r, 1.2) * uHeightScale;
  float hU = pow(texture(uSpectrogramTexture, vec2(aGridCoord.x, clamp(aGridCoord.y + epsY, 0.0, 1.0))).r, 1.2) * uHeightScale;

  vec3 dX = vec3(2.0 * epsX * 4.0, hR - hL, 0.0);
  vec3 dZ = vec3(0.0, hU - hD, 2.0 * epsY * 4.5);
  vWorldNormal = normalize(cross(dZ, dX));

  gl_Position = uProjectionMatrix * uModelViewMatrix * vec4(pos, 1.0);
}
`;

export const WATERFALL_FS = `#version 300 es
precision highp float;

in vec2 vUV;
in float vHeight;
in vec3 vWorldNormal;
in vec3 vWorldPos;

out vec4 fragColor;

uniform vec3 uBaseColor;
uniform vec3 uPeakColor;
uniform float uWireframeAlpha;

// Spectral Scientific Colormap (Turbo/Viridis inspired)
vec3 scientificColormap(float t) {
  t = clamp(t, 0.0, 1.0);
  // Deep indigo -> Cyan -> Amber -> Coral
  vec3 c0 = vec3(0.06, 0.08, 0.22);
  vec3 c1 = vec3(0.08, 0.55, 0.75);
  vec3 c2 = vec3(0.95, 0.65, 0.12);
  vec3 c3 = vec3(0.98, 0.25, 0.20);

  if (t < 0.33) {
    return mix(c0, c1, t / 0.33);
  } else if (t < 0.66) {
    return mix(c1, c2, (t - 0.33) / 0.33);
  } else {
    return mix(c2, c3, (t - 0.66) / 0.34);
  }
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(vec3(0.4, 1.0, 0.6));
  float diff = max(dot(N, L), 0.25);

  vec3 surfCol = scientificColormap(vHeight);

  // Wireframe grid lines overlay
  vec2 grid = fract(vUV * vec2(128.0, 64.0));
  float isEdge = step(grid.x, 0.08) + step(grid.y, 0.08);
  isEdge = clamp(isEdge, 0.0, 1.0);

  vec3 finalCol = surfCol * diff + isEdge * vec3(0.15, 0.3, 0.4) * uWireframeAlpha;

  // Depth fade into background
  float fog = clamp((vWorldPos.z + 2.5) / 5.0, 0.1, 1.0);
  finalCol = mix(vec3(0.01, 0.02, 0.035), finalCol, fog);

  fragColor = vec4(finalCol, 1.0);
}
`;

// -------------------------------------------------------------
// 4. BUCHLA WAVEFOLDER NON-LINEAR TRANSFER FUNCTION SHADER
// -------------------------------------------------------------
export const WAVEFOLDER_TRANSFER_FS = `#version 300 es
precision highp float;

in vec2 vUV;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uFolds;       // Number of folding diodes
uniform float uInputLevel;  // Instantaneous input probe [-1, 1]

// Buchla folding transfer function
float foldTransfer(float x, float folds) {
  float v = x * folds;
  for (int i = 0; i < 4; i++) {
    if (abs(v) > 1.0) {
      if (v > 1.0) v = 2.0 - v;
      else if (v < -1.0) v = -2.0 - v;
    }
  }
  return v;
}

void main() {
  vec2 uv = vUV;
  vec2 p = (uv - 0.5) * 2.4; // Coordinate space [-1.2, 1.2]

  vec3 col = vec3(0.015, 0.02, 0.035);

  // Axes
  float axisX = smoothstep(2.0 / uResolution.y, 0.0, abs(p.y));
  float axisY = smoothstep(2.0 / uResolution.x, 0.0, abs(p.x));
  col += vec3(0.12, 0.18, 0.22) * (axisX + axisY);

  // Linear reference dashed line (y = x)
  float diag = smoothstep(2.5 / uResolution.y, 0.0, abs(p.y - p.x));
  col += vec3(0.08, 0.12, 0.15) * diag * step(fract(p.x * 10.0), 0.5);

  // Evaluate transfer function curve
  float curveY = foldTransfer(p.x, uFolds);
  float dCurve = abs(p.y - curveY) / fwidth(p.y - curveY);
  float curveLine = 1.0 - clamp(dCurve, 0.0, 1.0);
  float glow = exp(-abs(p.y - curveY) * 20.0);

  vec3 curveCol = vec3(0.95, 0.65, 0.15) * curveLine * 1.5 + vec3(0.9, 0.4, 0.1) * glow * 0.4;
  col += curveCol;

  // Active operating point marker (uInputLevel, foldTransfer(uInputLevel))
  float opY = foldTransfer(uInputLevel, uFolds);
  float dMarker = length(p - vec2(uInputLevel, opY));
  float marker = smoothstep(0.04, 0.01, dMarker);
  col += vec3(0.2, 0.9, 1.0) * marker;

  fragColor = vec4(col, 1.0);
}
`;

export const TRANSDUCER_PHYSICS_FS = `#version 300 es
precision highp float;

in vec2 vUV;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uDisplacement; // Instantaneous speaker coil displacement (-1 to 1)
uniform float uFrequency;    // Frequency in Hz
uniform float uSpeedOfSound; // Simulated c (pixels / sec)

void main() {
  vec2 uv = vUV;
  vec2 pix = uv * uResolution;
  
  // Left side: Loudspeaker electromagnetic diagram (0.0 to 0.25)
  // Right side: Air acoustic medium showing longitudinal compression/rarefaction (0.25 to 1.0)

  vec3 col = vec3(0.02, 0.03, 0.05);

  if (uv.x < 0.22) {
    // --- LOUDSPEAKER CROSS-SECTION ---
    float diaphragmX = 0.18 + uDisplacement * 0.025;
    
    // Magnet core (North / South poles)
    if (uv.x > 0.04 && uv.x < 0.12 && abs(uv.y - 0.5) < 0.25) {
      bool isNorth = uv.y > 0.5;
      col = isNorth ? vec3(0.7, 0.2, 0.2) : vec3(0.2, 0.4, 0.7); // Red N, Blue S
    }

    // Voice coil cylinder (copper windings)
    if (abs(uv.x - diaphragmX) < 0.015 && abs(uv.y - 0.5) < 0.18) {
      col = vec3(0.9, 0.6, 0.2); // Copper coil carrying current I(t)
    }

    // Cone diaphragm membrane
    float coneTopY = 0.5 + (uv.x - 0.05) * 1.8;
    float coneBotY = 0.5 - (uv.x - 0.05) * 1.8;
    float dCone1 = abs(uv.y - coneTopY);
    float dCone2 = abs(uv.y - coneBotY);
    if ((dCone1 < 0.015 || dCone2 < 0.015) && uv.x >= 0.12 && uv.x <= diaphragmX) {
      col = vec3(0.4, 0.45, 0.5); // Diaphragm frame
    }

    // Moving edge line
    if (abs(uv.x - diaphragmX) < 0.005 && abs(uv.y - 0.5) < 0.35) {
      col = vec3(1.0, 0.9, 0.4); // Cone front edge
    }

  } else {
    // --- AIR MEDIUM: LONGITUDINAL ACOUSTIC PRESSURE WAVES ---
    // Pressure equation: delta_P(x, t) = Delta_P0 * sin(k*x - omega*t)
    // where k = 2*pi*f / c
    float xDist = (uv.x - 0.22);
    float k = (uFrequency * 0.06);
    float omega = (uFrequency * 0.06);
    
    // Acoustic pressure perturbation Delta P in Pascals
    float acousticPressure = sin(k * xDist * 20.0 - uTime * 8.0) * exp(-xDist * 0.8);
    
    // Density modulation: High density = Compression (Azure/White), Low density = Rarefaction (Deep navy)
    float density = 0.5 + acousticPressure * 0.45;

    // Molecular particle lattice jitter
    vec2 gridPos = fract(pix / 8.0) - 0.5;
    // Particle displacement along X axis (longitudinal motion!)
    float particleDisp = acousticPressure * 4.0;
    float dParticle = length(gridPos * 8.0 - vec2(particleDisp, 0.0));
    float particleDot = smoothstep(2.0, 0.5, dParticle);

    // Continuous pressure fluid color
    vec3 compressionColor = vec3(0.9, 0.5, 0.1); // High pressure (+Delta P)
    vec3 rarefactionColor = vec3(0.05, 0.15, 0.3); // Low pressure (-Delta P)
    vec3 fluid = mix(rarefactionColor, compressionColor, density);

    col = mix(fluid, vec3(1.0, 1.0, 1.0), particleDot * 0.65);

    // Divider line
    if (abs(uv.x - 0.22) < 0.002) {
      col = vec3(0.3, 0.4, 0.5);
    }
  }

  fragColor = vec4(col, 1.0);
}
`;
