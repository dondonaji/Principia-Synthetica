/**
 * Formal Scientific & Mathematical Treatise on Sound Synthesis
 * Curated Academic Curriculum: Chapters, Subtopics, Estancias & Physical Principles
 */

import { SynthMode } from '../audio/engine';
import { WebGLViewMode } from '../webgl/WebGLCanvas';

export interface Estancia {
  id: string;
  stageName: string;
  stageType: 'fundamento' | 'circuito' | 'laboratorio' | 'desafio';
  title: string;
  content: string[];
  equation?: string;
}

export interface Subtopic {
  id: string;
  title: string;
  description: string;
  estancias: Estancia[];
}

export interface ChapterSection {
  id: string;
  title: string;
  subtitle: string;
  mathFormula?: string;
  circuitEquation?: string;
  subtopics: Subtopic[];
  keyPrinciples: { term: string; definition: string }[];
  interactiveDemoMode: SynthMode;
  recommendedWebGLView: WebGLViewMode;
}

export const TREATISE_CHAPTERS: ChapterSection[] = [
  {
    id: 'ch0-ontology',
    title: 'Capítulo 0: Ontología y Epistemología del Sonido Sintético',
    subtitle: '¿Por qué se denomina "Síntesis"? La resolución del problema inverso de Fourier',
    mathFormula: 'x(t) = a_0 + \\sum_{n=1}^{\\infty} \\left[ a_n \\cos(n \\omega_0 t) + b_n \\sin(n \\omega_0 t) \\right]',
    interactiveDemoMode: 'additive',
    recommendedWebGLView: 'waterfall3d',
    keyPrinciples: [
      {
        term: 'Síntesis vs Análisis',
        definition: 'El análisis descompone una señal existente en sus componentes espectrales; la síntesis construye la señal en el dominio temporal sumando o modulando componentes fundamentales.'
      },
      {
        term: 'Teorema de Fourier (1822)',
        definition: 'Garantía matemática de que cualquier función periódica continua a trozos equivale a la superposición de senoides en múltiplos enteros de la frecuencia fundamental.'
      },
      {
        term: 'Continuo Espectro-Temporal',
        definition: 'La noción de que el timbre no es una propiedad estática del material, sino la trayectoria dinámica de la distribución de energía en el espacio tiempo-frecuencia.'
      }
    ],
    subtopics: [
      {
        id: 'sub-0-1',
        title: '0.1 Raíz Etimológica y Filosofía Constructiva',
        description: 'La transición del análisis físico pasivo a la computación acústica constructiva.',
        estancias: [
          {
            id: 'est-0-1-a',
            stageName: 'Estancia I: Fundamento Epistemológico',
            stageType: 'fundamento',
            title: 'Etimología: Composición frente a Descomposición',
            content: [
              'El término síntesis proviene del griego antiguo σύνθεσις (sýnthesis), compuesto por σύν (juntos) y θέσις (colocación o disposición). En el método científico y en la lógica formal, la síntesis es el proceso de recomponer un todo complejo a partir de sus elementos más simples constitutivos, actuando en estricta reciprocidad opuesta al análisis (ἀνάλυσις, la descomposición de un todo en sus partes).',
              'En el dominio acústico, un instrumento convencional (un violín, una trompeta o un tambor) produce sonido mediante la excitación de un cuerpo físico resonante que disipa energía en el aire. Hasta principios del siglo XX, todo sonido musical era un fenómeno puramente analítico: existía el objeto material, y el físico o músico sólo podía analizar la perturbación resultante.',
              'Un sintetizador, por definición estricta, no es una grabadora ni un reproductor: es una máquina de computación acústica constructiva que materializa señales directamente en el dominio del tiempo y de la frecuencia.'
            ],
            equation: '\\text{Análisis}: x(t) \\xrightarrow{\\mathcal{F}} X(\\omega) \\quad \\Longleftrightarrow \\quad \\text{Síntesis}: X(\\omega) \\xrightarrow{\\mathcal{F}^{-1}} x(t)',
          },
          {
            id: 'est-0-1-b',
            stageName: 'Estancia II: El Teorema de Fourier (1822)',
            stageType: 'circuito',
            title: 'La Base Matemática del Sonido Compuesto',
            content: [
              'En su tratado Théorie analytique de la chaleur (1822), Jean-Baptiste Joseph Fourier demostró que cualquier señal periódica continua a trozos x(t) con periodo T = 2π/ω₀ puede expresarse exactamente como la suma ponderada de componentes sinusoidales armónicos.',
              'A partir de este teorema, la síntesis sonora se define formalmente como la solución instrumental del problema inverso de Fourier: en vez de registrar o analizar un fenómeno vibratorio existente, se calculan, generan y ensamblan vibraciones elementales artificiales para engendrar un timbre inexistente de forma deliberada.'
            ],
            equation: 'x(t) = \\frac{a_0}{2} + \\sum_{n=1}^\\infty \\left( a_n \\cos(n \\omega_0 t) + b_n \\sin(n \\omega_0 t) \\right)',
          }
        ]
      }
    ]
  },
  {
    id: 'ch1-genesis',
    title: 'Capítulo 1: La Génesis Física Cruda',
    subtitle: '¿Cómo genera sonido un aparato? De la corriente eléctrica a la onda barométrica',
    mathFormula: '\\mathbf{F} = I (\\mathbf{L} \\times \\mathbf{B}) \\quad \\wedge \\quad I_C = I_S \\left(e^{\\frac{V_{BE}}{V_T}} - 1\\right)',
    circuitEquation: '\\frac{dV_C}{dt} = \\frac{V_{in} - V_C}{RC} \\quad \\implies \\quad V_C(t) = V_{in}(1 - e^{-t/RC})',
    interactiveDemoMode: 'raw_electronic',
    recommendedWebGLView: 'transducer_physics',
    keyPrinciples: [
      {
        term: 'Transducción por Fuerza de Lorentz',
        definition: 'F = I(L × B). Conversión directa de la corriente eléctrica variable en fuerza mecánica que acelera el diafragma contra la impedancia del aire.'
      },
      {
        term: 'Circuito RC y Constante de Tiempo (τ = RC)',
        definition: 'Gobernador de la velocidad de integración de voltaje en osciladores analógicos de relajación y filtros pasivos.'
      },
      {
        term: 'Conversor Exponencial 1V/Octava',
        definition: 'Uso de la característica exponencial I_C ∝ e^(V_BE/V_T) del transistor BJT para igualar la respuesta logarítmica de la percepción auditiva humana.'
      },
      {
        term: 'Acumulador de Fase (DDS / NCO)',
        definition: 'Mecanismo digital que incrementa un puntero de fase modular en cada ciclo de reloj para leer una tabla o calcular valores trigonométricos.'
      }
    ],
    subtopics: [
      {
        id: 'sub-1-1',
        title: '1.1 Transducción Electromecánica y Acústica',
        description: 'La conversión física de la corriente I(t) en perturbación barométrica ΔP(t).',
        estancias: [
          {
            id: 'est-1-1-a',
            stageName: 'Estancia I: El Medio Material y la Fuerza de Lorentz',
            stageType: 'fundamento',
            title: 'Física Barométrica y la Ley de Lorentz',
            content: [
              'Para comprender la síntesis sonora sin abstracciones superficiales, es imperativo descender a la física más elemental: ¿Qué es el sonido en el mundo material? No es un número ni una línea en una pantalla; es una perturbación mecánica de presión barométrica ΔP(t) que se propaga adiabáticamente a través de un medio compresible (el aire). El oído humano percibe fluctuaciones de presión que van desde el umbral de audición (20 micropascales) hasta el umbral del dolor (20 pascales), en un rango espectral de aproximadamente 20 Hz a 20,000 Hz.',
              '¿Cómo logra un circuito electrónico transformar un flujo de electrones en una compresión de aire? El eslabón físico es el transductor electromecánico (el altavoz). Cuando una corriente eléctrica variable I(t) atraviesa una bobina cilíndrica sumergida en el campo magnético B de un imán permanente, se engendra una fuerza de Lorentz instantánea perpendicular: F = I(L × B). Esta fuerza desplaza el cono del altavoz, forzando a las moléculas de aire adyacentes a comprimirse (alta densidad, ΔP > 0) o expandirse (rarefacción, ΔP < 0).'
            ],
            equation: 'F(t) = I(t) \\cdot (\\mathbf{L} \\times \\mathbf{B}) \\quad \\wedge \\quad m \\ddot{x} + \\gamma \\dot{x} + k x = F(t)',
          }
        ]
      },
      {
        id: 'sub-1-2',
        title: '1.2 Osciladores Analógicos de Relajación y Estándar 1V/Octava',
        description: 'Carga capacitiva RC, Schmitt Trigger y conversión exponencial por transistor BJT.',
        estancias: [
          {
            id: 'est-1-2-a',
            stageName: 'Estancia II: Disección del Oscilador RC y Ley de Shockley',
            stageType: 'circuito',
            title: 'El Circuito de Relajación y el Par BJT Exponencial',
            content: [
              '¿Cómo nace ese voltaje oscilante en un circuito analógico antes de llegar al altavoz? El generador más primitivo es el Oscilador de Relajación RC. Una fuente de corriente carga un capacitor a través de una resistencia. El voltaje en bornes del condensador responde a la ecuación diferencial dV/dt = (V_in - V)/RC. Al alcanzar un voltaje de umbral prefijado, un circuito con histéresis (Schmitt Trigger) activa un interruptor semiconductor que descarga el capacitor a tierra casi instantáneamente en microsegundos. El ciclo se repite periódicamente, creando una forma de onda de rampa o diente de sierra pura.',
              'El gran desafío de la síntesis analógica fue el control del tono musical. El oído percibe el tono de forma logarítmica (duplicar la frecuencia equivale a subir una octava: f = f_0 · 2^(V_in)). Sin embargo, los circuitos RC son intrínsecamente lineales. La solución histórica fue el convertidor exponencial de 1 Voltio por Octava de Robert Moog: explota la ecuación cuántica de Shockley de la unión PN de un transistor bipolar (BJT): I_C = I_S · exp(V_BE / V_T). Al aplicar una tensión lineal en la base, la corriente de colector responde de forma exponencial pura, duplicando la frecuencia de carga del condensador con cada voltio añadido.'
            ],
            equation: 'I_C = I_S \\left( e^{\\frac{q V_{BE}}{k_B T}} - 1 \\right) \\implies f(V_{in}) = f_0 \\cdot 2^{V_{in}}',
          }
        ]
      }
    ]
  },
  {
    id: 'ch2-control',
    title: 'Capítulo 2: La Teoría Formal del Control Dinámico',
    subtitle: 'Envolventes ADSR, amplificadores controlados por voltaje y tasas de muestreo',
    mathFormula: 'y(t) = x(t) \\cdot A(t) \\quad \\wedge \\quad \\frac{dV_{env}}{dt} = \\frac{V_{meta} - V_{env}}{\\tau_k}',
    circuitEquation: 'V_{Attack}(t) = V_{cc} \\left(1 - e^{-t/\\tau_A}\\right), \\quad V_{Decay}(t) = V_S + (V_{cc} - V_S)e^{-t/\\tau_D}',
    interactiveDemoMode: 'subtractive',
    recommendedWebGLView: 'oscilloscope',
    keyPrinciples: [
      {
        term: 'Jerarquía Audio-Rate vs Control-Rate',
        definition: 'Separación computacional y física entre señales audibles (>20 Hz) y trayectorias lentas de modulación paramétrica (<50 Hz).'
      },
      {
        term: 'Multiplicación en VCA (Célula de Gilbert)',
        definition: 'y(t) = x(t) · A(t). La atenuación analógica como escalado lineal de la amplitud instantánea de corriente.'
      },
      {
        term: 'Envolvente ADSR (Carga/Descarga RC)',
        definition: 'Curva temporal de cuatro fases gobernada por la carga y descarga capacitiva mediante constantes de tiempo τ = RC.'
      }
    ],
    subtopics: [
      {
        id: 'sub-2-1',
        title: '2.1 Separación de Dominios: Audio-Rate vs Control-Rate',
        description: 'Jerarquía de señales en computación y síntesis acústica.',
        estancias: [
          {
            id: 'est-2-1-a',
            stageName: 'Estancia I: El VCA y las Frecuencias Subaudibles',
            stageType: 'fundamento',
            title: 'La Multiplicación Escalar Continua',
            content: [
              'Un oscilador permanente y estático es percibido por el aparato auditivo humano como un zumbido industrial o tono de calibración de laboratorio. La música, el lenguaje y los sonidos naturales se distinguen no por su forma estática, sino por su dinámica temporal transitoria. Para convertir una oscilación cruda en un instrumento expresivo, es indispensable una arquitectura rigurosa de control.',
              'La primera ley del diseño de sintetizadores es la separación jerárquica de dos dominios temporales: la Tasa de Audio (Audio Rate: 20 Hz a 20 kHz), que conforma la materia vibratoria, y la Tasa de Control (Control Rate: 0.01 Hz a 50 Hz), que modula los parámetros constitutivos sin generar tonos audibles propios.',
              'El corazón de la dinámica es el Amplificador Controlado por Voltaje (VCA) o multiplicador analógico de cuatro cuadrantes (célula de Gilbert). Matemáticamente: y(t) = x(t) · A(t).'
            ],
            equation: 'y(t) = x(t) \\cdot A(t) \\quad \\text{donde } A(t) = f(V_{\\text{ctrl}}(t))',
          }
        ]
      },
      {
        id: 'sub-2-2',
        title: '2.2 El Circuito ADSR y Ecuaciones Diferenciales Transitorias',
        description: 'Modelado analógico de Attack, Decay, Sustain y Release.',
        estancias: [
          {
            id: 'est-2-2-a',
            stageName: 'Estancia II: Disección del Generador Transitorio RC',
            stageType: 'circuito',
            title: 'Las Cuatro Fases de Ussachevsky y Moog',
            content: [
              'Para gobernar A(t) durante la vida de una nota, Vladimir Ussachevsky y Robert Moog formalizaron en 1965 el generador de envolvente de cuatro estados: Attack, Decay, Sustain y Release (ADSR). En un circuito analógico, el generador ADSR es una red de conmutación de tres ramas RC:',
              '1. Ataque (Attack): Carga exponencial hacia V_cc: V(t) = V_cc(1 - exp(-t/RC_A)).',
              '2. Decaimiento (Decay): Descarga hacia el nivel prefijado de Sustain (V_S) con constante τ_D = RC_D.',
              '3. Sostenimiento (Sustain): Régimen estacionario mientras el Gate esté activo.',
              '4. Liberación (Release): Descarga hacia tierra tras la caída de Gate: V(t) = V_S · exp(-t/RC_R).'
            ],
            equation: 'V_{\\text{env}}(t) = V_{\\text{final}} + (V_{\\text{inicial}} - V_{\\text{final}}) e^{-t / \\tau}',
          }
        ]
      }
    ]
  },
  {
    id: 'ch3-fm',
    title: 'Capítulo 3: Síntesis por Modulación en Frecuencia (FM) y Fase (PM)',
    subtitle: 'El Teorema de John Chowning (1973) y la expansión analítica de Bessel',
    mathFormula: 'y(t) = A \\sin\\left(2\\pi f_c t + \\beta \\sin(2\\pi f_m t)\\right) = A \\sum_{n=-\\infty}^{\\infty} J_n(\\beta) \\sin\\left(2\\pi (f_c + n f_m) t\\right)',
    circuitEquation: '\\beta = \\frac{\\Delta f}{f_m} \\quad \\wedge \\quad B_{Carson} \\approx 2(f_m + \\Delta f) = 2 f_m (1 + \\beta)',
    interactiveDemoMode: 'fm',
    recommendedWebGLView: 'phase_space',
    keyPrinciples: [
      {
        term: 'Descubrimiento de Chowning (1973)',
        definition: 'Traspaso de la modulación de frecuencia del ámbito de las telecomunicaciones por radio al dominio acústico de audio-rate.'
      },
      {
        term: 'Índice de Modulación (β = Δf / f_m)',
        definition: 'Parámetro adimensional que cuantifica la excursión de frecuencia y gobierna directamente el ancho de banda y la dispersión espectral.'
      },
      {
        term: 'Funciones de Bessel de Primera Especie J_n(β)',
        definition: 'Soluciones a la ecuación diferencial cilíndrica de Bessel que dictan analíticamente la amplitud exacta de cada banda lateral a f_c ± n·f_m.'
      },
      {
        term: 'Cociente Armónico C:M',
        definition: 'Relación entera f_c / f_m que determina si el espectro es armónico (instrumentos melódicos) o inarmónico (campanas y percusión metálica).'
      }
    ],
    subtopics: [
      {
        id: 'sub-3-1',
        title: '3.1 El Descubrimiento de Chowning y las Funciones de Bessel',
        description: 'La expansión armónica exacta y el índice de dispersión espectral β.',
        estancias: [
          {
            id: 'est-3-1-a',
            stageName: 'Estancia I: El Teorema de Chowning (1973)',
            stageType: 'fundamento',
            title: 'De las Telecomunicaciones a la Acústica Cuántica',
            content: [
              'En 1973, en los laboratorios CCRMA de la Universidad de Stanford, John Chowning descubrió que modular la frecuencia a audio-rate engendra un espectro armónico inmensamente denso y musical.',
              'La demostración matemática rigurosa descansa en la expansión en Funciones de Bessel de primera especie y orden entero J_n(β):',
              'y(t) = A · sum_{n = -∞}^{+∞} [ J_n(β) · sin(2π (f_c + n f_m) t) ]',
              'Cada banda lateral en f_c ± n·f_m tiene una amplitud dictada analíticamente por J_n(β).'
            ],
            equation: 'y(t) = A \\sum_{n=-\\infty}^\\infty J_n(\\beta) \\sin(2\\pi (f_c + n f_m) t)',
          }
        ]
      },
      {
        id: 'sub-3-2',
        title: '3.2 Ratios Armónicos vs Inarmónicos y la Modulación de Fase (PM)',
        description: 'Por qué el Yamaha DX7 implementó PM en lugar de FM pura para evitar el DC drift.',
        estancias: [
          {
            id: 'est-3-2-a',
            stageName: 'Estancia II: FM frente a Phase Modulation (Yamaha DX7)',
            stageType: 'circuito',
            title: 'La Prevención del Corrimiento DC de Afinación',
            content: [
              'Si se modula la frecuencia directamente (f(t) = f_c + Δf · m(t)), la fase instantánea es la integral de la modulación: θ(t) = 2π ∫ f(t) dt. En un sistema digital con índices variables gobernados por envolventes, cualquier componente continua (DC) acumula un error en la integral, provocando una deriva incontrolada del tono (pitch drift).',
              'Al modular la fase directamente: y(t) = sin(θ_c(t) + β · m(t)), el tono fundamental permanece matemáticamente clavado en f_c sin importar qué tan violenta sea la envolvente de modulación.'
            ],
            equation: '\\theta_{\\text{PM}}(t) = \\omega_c t + \\beta \\cdot m(t) \\quad \\text{vs} \\quad \\theta_{\\text{FM}}(t) = \\omega_c t + 2\\pi \\Delta f \\int m(\\tau) d\\tau',
          }
        ]
      }
    ]
  },
  {
    id: 'ch4-families',
    title: 'Capítulo 4: Las Grandes Familias y Clásicos de Nicho',
    subtitle: 'Prophet-5 (Hard Sync), Buchla 200 (Wavefolder), Moog Ladder y Karplus-Strong',
    mathFormula: 's_{\\text{aditiva}}(t) = \\sum_{k=1}^K A_k \\sin(k \\omega_0 t) \\quad \\wedge \\quad y[n] = \\frac{y[n-N] + y[n-(N+1)]}{2} \\cdot \\rho',
    circuitEquation: 'H_{\\text{Moog}}(s) = \\frac{1}{(1 + s/\\omega_c)^4 + k_{\\text{res}}}, \\quad k_{\\text{res}} \\to 4 \\implies \\text{Auto-oscilación}',
    interactiveDemoMode: 'prophet_sync',
    recommendedWebGLView: 'oscilloscope',
    keyPrinciples: [
      {
        term: 'Hard Sync del Prophet-5 (CEM3340)',
        definition: 'Reinicio forzado a 0° de la rampa del oscilador esclavo por el reloj maestro, forzando armónicos no lineales agresivos.'
      },
      {
        term: 'Wavefolding de Buchla (Costa Oeste)',
        definition: 'Generación armónica mediante deformación no lineal con diodos en oposición en vez de filtrado sustractivo.'
      },
      {
        term: 'Filtro Moog Ladder de 4 Polos (-24 dB/oct)',
        definition: 'Circuito de 4 polos en cascada con realimentación resonante que atenúa drásticamente el espectro y auto-oscila al saturar en el límite k = 4.'
      },
      {
        term: 'Algoritmo Karplus-Strong',
        definition: 'Estructura de guía de ondas que implementa la ecuación de d\'Alembert en una cuerda mediante un búfer de retardo N = f_s / f_0 y un filtro promedio.'
      }
    ],
    subtopics: [
      {
        id: 'sub-4-1',
        title: '4.1 Sequential Circuits Prophet-5 y el Hard-Sync del CEM3340',
        description: 'La arquitectura de Dave Smith y la sección Poly-Mod.',
        estancias: [
          {
            id: 'est-4-1-a',
            stageName: 'Estancia I: El Rasgado Armónico de Dave Smith',
            stageType: 'circuito',
            title: 'Hard Sync y Sincronización Forzada',
            content: [
              'En 1978, Dave Smith lanzó el Prophet-5 utilizando los circuitos integrados CEM3340 de Doug Curtis. La sincronización dura (Hard Sync) reinicia instantáneamente a cero la fase del oscilador esclavo cada vez que el oscilador maestro completa un ciclo.',
              'Al modular la afinación del esclavo con una envolvente, la forma de onda resultante se fractura verticalmente en cada ciclo maestro, creando un contorno formántico estridente y característico que ningún filtro sustractivo puede replicar por sí solo.'
            ],
            equation: '\\theta_{\\text{esclavo}}(t) = 0 \\quad \\forall t \\, | \\, \\theta_{\\text{maestro}}(t) = 0',
          }
        ]
      },
      {
        id: 'sub-4-2',
        title: '4.2 Buchla 200 Series: El Plegador de Ondas (Wavefolder)',
        description: 'La síntesis de la Costa Oeste de California frente al dogma de Moog.',
        estancias: [
          {
            id: 'est-4-2-a',
            stageName: 'Estancia II: Plegamiento No Lineal de Diodos',
            stageType: 'fundamento',
            title: 'Generación Armónica por Inversión de Signo',
            content: [
              'Don Buchla rechazó el paradigma del teclado de piano y el filtrado sustractivo. En la Costa Oeste, la síntesis parte de una onda pura senoidal y enriquece su espectro mediante un Wavefolder (módulo 259).',
              'Una red de diodos en oposición polar invierte la señal cuando excede el umbral de conducción, haciendo que la onda rebote hacia adentro. Cada pliegue sucesivo genera sobretonos impares y pares de naturaleza metálica y percusiva.'
            ],
            equation: 'y(t) = \\left| \\left( k \\cdot x(t) \\pmod 4 \\right) - 2 \\right| - 1',
          }
        ]
      }
    ]
  }
];
