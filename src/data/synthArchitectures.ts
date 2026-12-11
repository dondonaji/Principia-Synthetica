/**
 * Architectural, Physical and Historical Treatise on Classic & Niche Synthesizers
 * Prophet-5, Buchla 200, Yamaha CS-80, Oberheim SEM
 */

export interface SynthArchitecture {
  id: string;
  name: string;
  creator: string;
  year: number;
  circuitType: string;
  aestheticSchool: 'East Coast (Sustractiva/Filtro)' | 'West Coast (Aditiva/Wavefolder)' | 'Híbrida Analógica';
  iconicChips: string[];
  breakdown: string;
  circuitTopology: {
    title: string;
    description: string;
    equation?: string;
  }[];
  demoMode: 'prophet_sync' | 'buchla_fold' | 'ring_mod' | 'subtractive';
  recommendedWebGLView: 'oscilloscope' | 'phase_space' | 'wavefolder_transfer' | 'waterfall3d';
}

export const NICHE_SYNTHS: SynthArchitecture[] = [
  {
    id: 'prophet-5',
    name: 'Sequential Circuits Prophet-5',
    creator: 'Dave Smith & John Bowen',
    year: 1978,
    circuitType: 'Polifónico Analógico gobernado por Microprocesador Z80',
    aestheticSchool: 'East Coast (Sustractiva/Filtro)',
    iconicChips: ['CEM3340 (VCO)', 'CEM3320 / SSM2040 (VCF)', 'CEM3310 (ADSR)'],
    breakdown:
      'El Prophet-5 fue el primer sintetizador polifónico totalmente programable con memoria de parches. Diseñado por Dave Smith, combinó una voz sustractiva clásica con dos innovaciones circuitales cruciales que definieron el sonido de los años 80: la sección Poly-Mod y el Hard-Sync analógico gobernado por los circuitos integrados de Doug Curtis (CEM).',
    circuitTopology: [
      {
        title: 'Oscillator Hard-Sync (Sincronización Dura CEM3340)',
        description:
          'El circuito utiliza dos osciladores: el Oscilador 1 actúa como reloj maestro y el Oscilador 2 como esclavo. Cada vez que el capacitor del Oscilador 1 se descarga y reinicia su rampa, un pulso de conmutación fuerza instantáneamente a cero la fase del Oscilador 2, independientemente de en qué punto de su ciclo se encuentre. Al variar la afinación del Oscilador 2 mediante una envolvente o modulación, se rasgan los armónicos generando un timbre metálico, vocal y desgarrador característico de solos de rock y funk.',
        equation: '\\theta_{\\text{slave}}(t) = 0 \\quad \\forall \\, t \\, | \\, \\theta_{\\text{master}}(t) = 0',
      },
      {
        title: 'Matriz Poly-Mod (Modulación Cruzada Analógica)',
        description:
          'Permite enrutar la envolvente de filtro y la forma de onda del Oscilador 2 (VCO B) directamente para modular la frecuencia del Oscilador 1 (FM analógica cruda), su ancho de pulso (PWM) o el corte del filtro (VCF). Esto transforma un sintetizador tradicionalmente sustractivo en un generador de texturas complejas, campanas FM y ruidos percusivos de rayo láser.',
        equation: 'f_{\\text{VCO1}}(t) = f_1 \\cdot 2^{\\alpha \\cdot V_{\\text{VCO2}}(t)}',
      },
      {
        title: 'Filtro CEM3320 (4 Polos -24dB/oct)',
        description:
          'Un chip monolítico que integraba 4 celdas transconductoras operacionales (OTAs) con realimentación resonante ajustable. A diferencia del filtro Moog de transistores discretos, el CEM3320 mantenía una estabilidad térmica absoluta pero conservaba una agresiva resonancia cortante.',
      },
    ],
    demoMode: 'prophet_sync',
    recommendedWebGLView: 'oscilloscope',
  },
  {
    id: 'buchla-200',
    name: 'Buchla 200 Series & Harmonic Generator 259',
    creator: 'Don Buchla (Berkeley, California)',
    year: 1973,
    circuitType: 'Modular Analógico de Tensión Compleja (West Coast)',
    aestheticSchool: 'West Coast (Aditiva/Wavefolder)',
    iconicChips: ['Diodos de Germanio/Silicio en Cascada', 'Vactrols VTL5C3/VTL5C4 (LPG 292)'],
    breakdown:
      'Frente al paradigma de Moog ("East Coast") que parte de ondas ricas y las filtra mediante un teclado de teclas de piano, Don Buchla rechazó la limitación del teclado y la filosofía sustractiva. En la Costa Oeste, el sonido nace como una onda senoidal pura y se esculpe sumando armónicos mediante circuitos no lineales de plegamiento (Wavefolding) y compuertas acústicas controladas por luz (Low Pass Gates).',
    circuitTopology: [
      {
        title: 'Wavefolder (Plegador de Onda no Lineal Buchla 259)',
        description:
          'En un amplificador estándar, al saturar la señal se produce un recorte (clipping) que aplasta las crestas hacia una onda cuadrada. El Wavefolder de Buchla utiliza redes de diodos en oposición polar que, al alcanzar el umbral de conducción, invierten el signo de la señal forzándola a rebotar hacia adentro. A medida que se incrementa el control "Timbre", la onda sufre múltiples pliegues sucesivos, multiplicando las frecuencias armónicas impares y pares sin utilizar ningún filtro paso-bajo.',
        equation: 'y(t) = \\left| \\left(x(t) \\cdot k \\pmod 4\\right) - 2 \\right| - 1',
      },
      {
        title: 'Low-Pass Gate (LPG Buchla 292 con Vactrols)',
        description:
          'En vez de utilizar un VCA y un VCF separados, el LPG combina ambos en un solo circuito pasivo gobernado por optoacopladores (Vactrols: un LED acoplado ópticamente a un fotorresistor de sulfuro de cadmio). Al enviar un pulso de disparo (Trigger), el fotorresistor tarda decenas de milisegundos en relajarse tras apagarse el LED, provocando una caída simultánea de volumen y de brillo espectral de naturaleza orgánica idéntica a la reverberación física de una membrana percusiva.',
        equation: 'R_{\\text{vactrol}}(t) = R_0 + \\Delta R \\cdot e^{-t/\\tau_{\\text{químico}}}',
      },
    ],
    demoMode: 'buchla_fold',
    recommendedWebGLView: 'wavefolder_transfer',
  },
  {
    id: 'yamaha-cs80',
    name: 'Yamaha CS-80',
    creator: 'Yamaha Corporation',
    year: 1977,
    circuitType: 'Polifónico Monstruoso de 8 Voces Dual-Channel',
    aestheticSchool: 'Híbrida Analógica',
    iconicChips: ['Yamaha Custom IG00156 (VCO)', 'IG00158 (VCF 12dB)', 'Custom Ring Modulator'],
    breakdown:
      'Célebre por ser el instrumento matriz de Vangelis (Blade Runner). El CS-80 pesaba más de 100 kg y poseía dos capas completas e independientes de sintetizador por cada una de sus 8 voces, con aftertouch polifónico y un Modulador en Anillo analógico legendario.',
    circuitTopology: [
      {
        title: 'Filtros Duales de 12dB/oct en Serie (Highpass + Lowpass)',
        description:
          'Cada voz pasa sucesivamente por un filtro paso-alto de 2 polos seguido de un filtro paso-bajo de 2 polos. Esta arquitectura permite estrechar el contorno espectral en una franja formántica móvil, emulando con fidelidad la resonancia acústica del tracto vocal o los cuerpos de madera de instrumentos de cuerda frotada.',
        equation: 'H_{\\text{total}}(s) = \\frac{s^2}{s^2 + \\frac{\\omega_{hp}}{Q_{hp}}s + \\omega_{hp}^2} \\cdot \\frac{\\omega_{lp}^2}{s^2 + \\frac{\\omega_{lp}}{Q_{lp}}s + \\omega_{lp}^2}',
      },
      {
        title: 'Modulador en Anillo Analógico de Cuatro Cuadrantes',
        description:
          'Multiplica matemáticamente la señal de audio de las voces por un oscilador senoidal dedicado sin portadora remanente. El espectro resultante contiene exclusivamente las frecuencias suma (f1 + f2) y resta |f1 - f2|, produciendo sonidos de campana, metales alienígenas y timbres expresivos no tonales.',
        equation: 'y(t) = \\frac{1}{2}\\left[\\cos(2\\pi(f_1 - f_2)t) - \\cos(2\\pi(f_1 + f_2)t)\\right]',
      },
    ],
    demoMode: 'ring_mod',
    recommendedWebGLView: 'phase_space',
  },
  {
    id: 'oberheim-sem',
    name: 'Oberheim SEM (Synthesizer Expander Module)',
    creator: 'Tom Oberheim',
    year: 1974,
    circuitType: 'Módulo Analógico Discreto con Filtro de Variables de Estado',
    aestheticSchool: 'East Coast (Sustractiva/Filtro)',
    iconicChips: ['Amplificadores Operacionales Integradores (Dual Op-Amps CA3080)'],
    breakdown:
      'El primer módulo monofónico de Tom Oberheim diseñado para expandir sintetizadores existentes. Su corazón técnico es el filtro SVF de 2 polos (-12 dB/oct), famoso por conservar el cuerpo de los graves aun con resonancia elevada, y por su control de morphing espectral continuo.',
    circuitTopology: [
      {
        title: 'Filtro de Variables de Estado (State Variable Filter - SVF)',
        description:
          'Resuelve simultáneamente la ecuación diferencial de un oscilador armónico amortiguado mediante dos integradores analógicos y un sumador. Esto produce de forma simultánea cuatro salidas desacopladas: Paso-Bajo, Paso-Alto, Paso-Banda y Notch (Rechazo de Banda). Un potenciómetro analógico permite realizar un morphing continuo desde paso-bajo hasta paso-alto pasando por notch.',
        equation: '\\ddot{y} + \\frac{\\omega_0}{Q} \\dot{y} + \\omega_0^2 y = \\omega_0^2 x(t)',
      },
    ],
    demoMode: 'subtractive',
    recommendedWebGLView: 'waterfall3d',
  },
];
