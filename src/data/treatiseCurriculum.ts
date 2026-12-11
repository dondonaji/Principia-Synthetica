/**
 * Formal Academic Treatise on Sound Synthesis
 * Complete syllabus: 8 Cardinal Parts, 24 Rigorous Incisos with physical, mathematical and historical grounding
 */

export interface Inciso {
  id: string;
  code: string; // e.g. "1.1", "1.2", "4.3"
  title: string;
  subtitle: string;
  category: string;
  formula?: string;
  circuitLaw?: string;
  prose: string[];
  keyInvariants: { name: string; desc: string }[];
  interactiveDemoId:
    | 'air_pressure'
    | 'lorentz_piston'
    | 'fletcher_munson'
    | 'rc_relaxation'
    | 'shockley_bjt'
    | 'dds_accumulator'
    | 'fourier_additive'
    | 'gibbs_overshoot'
    | 'pwm_duty'
    | 'noise_colors'
    | 'moog_ladder'
    | 'svf_morph'
    | 'vca_gilbert'
    | 'adsr_transient'
    | 'prophet_sync'
    | 'ring_modulation'
    | 'fm_bessel'
    | 'fm_ratios'
    | 'fm_vs_pm'
    | 'buchla_wavefolder'
    | 'buchla_lpg'
    | 'wavetable_scan'
    | 'karplus_strong'
    | 'granular_gabor';
}

export interface TreatisePart {
  partNumber: string;
  title: string;
  subtitle?: string;
  description: string;
  incisos: Inciso[];
}

export const TREATISE_PARTS: TreatisePart[] = [
  {
    partNumber: 'PARTE I',
    title: 'Acústica Fundamental y Mecánica de Medios Continuos',
    description: 'De la molécula de aire al tímpano: presión barométrica, velocidad del sonido y transducción electromecánica.',
    incisos: [
      {
        id: 'inc-1-1',
        code: '1.1',
        title: 'Naturaleza Ondulatoria del Sonido y Presión Barométrica',
        subtitle: 'El sonido como perturbación adiabática de presión ΔP en un fluido compresible',
        category: 'Física Clásica',
        formula: 'c = \\sqrt{\\frac{\\gamma R T}{M}} \\quad \\wedge \\quad L_p = 20 \\log_{10}\\left(\\frac{P_{\\text{rms}}}{P_0}\\right) \\,\\text{dB SPL}',
        prose: [
          'El sonido no es un gráfico en dos dimensiones ni una línea luminosa: es una perturbación mecánica de presión barométrica ΔP(t) que se propaga a través de un medio físico compresible (el aire). El equilibrio estático de la atmósfera terrestre es de aproximadamente P₀ ≈ 101,325 Pa (1 atmósfera). Las vibraciones audibles representan fluctuaciones infinitesimales sobre esta presión estática, abarcando desde 20 micropascales (umbral auditivo, 0 dB SPL) hasta 20 pascales (umbral del dolor, 120 dB SPL).',
          'En un gas ideal, estas ondas sonoras son adiabáticas: las compresiones y rarefacciones ocurren con tal rapidez que no hay transferencia térmica con el entorno. La velocidad de propagación c depende estrictamente de la temperatura termodinámica T y del cociente de capacidades caloríficas γ (en aire seco a 20°C, c ≈ 343 m/s).',
          'Al desplazarse por el aire, ninguna molécula viaja desde el instrumento hasta el receptor: cada átomo solo oscila alrededor de su posición de reposo colisionando con los vecinos. Lo que se transporta a 343 m/s es exclusivamente la energía cinética y el momento lineal.'
        ],
        keyInvariants: [
          { name: 'Presión de Referencia P₀', desc: '20 μPa (2 × 10⁻⁵ Pa), la mínima fluctuación de presión detectable por el oído humano a 1 kHz.' },
          { name: 'Onda Longitudinal', desc: 'La dirección de oscilación de las moléculas es paralela a la dirección de propagación de la energía.' }
        ],
        interactiveDemoId: 'air_pressure',
      },
      {
        id: 'inc-1-2',
        code: '1.2',
        title: 'Transducción Electromecánica y la Ley de Lorentz',
        subtitle: 'La conversión física de corriente eléctrica I(t) en fuerza mecánica aceleradora',
        category: 'Electromagnetismo',
        formula: '\\mathbf{F}(t) = I(t) \\cdot (\\mathbf{L} \\times \\mathbf{B}) \\quad \\wedge \\quad m \\ddot{x} + \\gamma \\dot{x} + k x = F(t)',
        prose: [
          'Un circuito sintetizador manipula electrones y voltajes; para que esa información se perciba acústicamente es indispensable un transductor electromecánico (el altavoz electrodinámico).',
          'El principio físico descansa en la Ley de Lorentz: cuando una corriente eléctrica variable I(t) circula a través de un conductor cilíndrico (bobina de voz) de longitud L sumergido en un campo magnético uniforme de inducción B engendrado por un imán permanente, se engendra una fuerza mecánica instantánea perpendicular: F = I(L × B).',
          'Esta fuerza acciona el sistema oscilante mecánico del altavoz compuesto por la masa móvil del cono (m), la resistencia de amortiguamiento viscoso del aire (γ) y la constante elástica de suspensión (k). Al acelerar hacia afuera comprime el aire frontal; al retraerse provoca una rarefacción.'
        ],
        keyInvariants: [
          { name: 'Factor de Fuerza Bl', desc: 'Producto de la inducción magnética por la longitud de cable devanado en la bobina (medido en N/A o T·m).' },
          { name: 'Impedancia Acústica Z₀', desc: 'Resistencia que el aire opone a ser movido: Z₀ = ρ·c ≈ 415 Pa·s/m a temperatura ambiente.' }
        ],
        interactiveDemoId: 'lorentz_piston',
      },
      {
        id: 'inc-1-3',
        code: '1.3',
        title: 'Psicoacústica: Curvas de Fletcher-Munson y Percepción Logarítmica',
        subtitle: 'La no linealidad del sistema auditivo humano y la escala tonal de semitonos',
        category: 'Psicoacústica',
        formula: 'f(n) = f_0 \\cdot 2^{\\frac{n - n_0}{12}} \\quad \\wedge \\quad \\Delta L \\approx 10 \\log_{10}(2) \\approx 3\\,\\text{dB}',
        prose: [
          'El oído humano no es un micrófono de medición con respuesta plana ni lineal. En 1933, Harvey Fletcher y Wilden A. Munson mapearon las Curvas Isofónicas (contornos de igual sonoridad), demostrando que el oído es notablemente sordo en las bajas frecuencias (necesitando hasta 60 dB más de presión en 30 Hz que en 3 kHz para percibir la misma sonoridad aparente).',
          'Asimismo, la percepción del tono musical es logarítmica, dictada por la ley psicofísica de Weber-Fechner: subir un intervalo fijo de una octava no equivale a sumar una cantidad fija de hercios, sino a multiplicar la frecuencia fundamental por dos: f = f_0 · 2^k.'
        ],
        keyInvariants: [
          { name: 'Sensibilidad Máxima (2–4 kHz)', desc: 'Región de resonancia acústica del canal auditivo externo, coincidente con la inteligibilidad de la voz humana.' },
          { name: 'Escala Temperada', desc: 'División geométrica de la octava en 12 semitonos iguales con razón de frecuencia r = 2^(1/12) ≈ 1.05946.' }
        ],
        interactiveDemoId: 'fletcher_munson',
      }
    ]
  },
  {
    partNumber: 'PARTE II',
    title: 'La Génesis Electrónica y Digital de la Oscilación',
    subtitle: 'De la carga capacitiva RC analógica al acumulador de fase numérico digital.',
    description: 'Cómo un circuito analógico o un microprocesador engendra una onda periódica periódica autónoma.',
    incisos: [
      {
        id: 'inc-2-1',
        code: '2.1',
        title: 'El Oscilador Analógico de Relajación (RC y Schmitt Trigger)',
        subtitle: 'Integración lineal de corriente y descarga por histéresis semiconductora',
        category: 'Circuitos Analógicos',
        circuitLaw: 'I = C \\frac{dV}{dt} \\implies V(t) = \\frac{I_{\\text{const}}}{C} \\cdot t \\quad \\xrightarrow{\\text{Trigger}} \\quad V(t) \\to 0',
        prose: [
          '¿Cómo puede un circuito generar una onda antes de que exista el sonido? El bloque fundamental del sintetizador analógico es el Oscilador de Relajación. Una fuente de corriente constante carga un condensador C de forma lineal, provocando que el voltaje en bornes suba como una rampa recta dV/dt = I/C.',
          'Cuando esta rampa alcanza el umbral de disparo de un comparador con histéresis (Schmitt Trigger), un transistor de conmutación rápida cortocircuita el condensador a tierra en fracciones de microsegundo, forzando la tensión a cero y reiniciando el ciclo. Esta es la forma de onda de diente de sierra (sawtooth) cruda analógica.'
        ],
        keyInvariants: [
          { name: 'Tiempo de Carga vs Descarga', desc: 'El periodo T está dominado por la carga lineal; el tiempo de caída (flyback) es prácticamente instantáneo.' },
          { name: 'Onda Rampa Maestra', desc: 'En los sintetizadores analógicos, la rampa es la onda madre a partir de la cual se derivan la cuadrada y el triángulo por conformación de diodos.' }
        ],
        interactiveDemoId: 'rc_relaxation',
      },
      {
        id: 'inc-2-2',
        code: '2.2',
        title: 'La Ecuación de Shockley y el Estándar 1V/Octava',
        subtitle: 'La conversión exponencial por unión PN de transistores bipolares BJT',
        category: 'Semiconductores',
        formula: 'I_C = I_S \\left( e^{\\frac{q V_{BE}}{k_B T}} - 1 \\right) \\implies f(V_{\\text{in}}) = f_0 \\cdot 2^{V_{\\text{in}}}',
        prose: [
          'El oído percibe el tono de forma logarítmica (f = f₀ · 2^V), pero los osciladores de relajación responden de forma estrictamente lineal a la corriente de carga (f ∝ I). Si se controlara la frecuencia con voltaje lineal, cada tecla del teclado añadiría la misma cantidad de hercios, produciendo intervalos musicales disonantes e inútiles.',
          'Para resolver esto, Robert Moog explotó la característica cuántica del transistor bipolar (BJT) regida por la ecuación de Shockley: la corriente de colector I_C es una función exponencial pura del voltaje base-emisor V_BE.',
          'Un circuito convertidor exponencial polariza un par de transistores emparejados para que un incremento de exactamente 1.0 Voltio en la entrada duplique la corriente que carga el condensador, duplicando la frecuencia de oscilación (estándar 1 Voltio / Octava).'
        ],
        keyInvariants: [
          { name: 'Voltaje Térmico V_T', desc: 'V_T = k_B·T / q ≈ 25.85 mV a 25°C. Hace que los sintetizadores analógicos antiguos se desafinen si cambia la temperatura ambiente.' },
          { name: 'Resistencia Tempco', desc: 'Resistencia con coeficiente térmico positivo de +3300 ppm/°C usada para estabilizar la afinación del par diferencial BJT.' }
        ],
        interactiveDemoId: 'shockley_bjt',
      },
      {
        id: 'inc-2-3',
        code: '2.3',
        title: 'El Oscilador Numéricamente Controlado (NCO / DDS)',
        subtitle: 'Acumulador de fase de N bits, resolución de frecuencia y síntesis digital directa',
        category: 'Computación Digital',
        formula: '\\theta[n] = (\\theta[n-1] + M) \\pmod{2^N} \\quad \\wedge \\quad f_{\\text{out}} = \\frac{M \\cdot f_s}{2^N}',
        prose: [
          'En el dominio digital moderno, no hay condensadores que cargar. El generador se implementa como un Oscilador Numéricamente Controlado (NCO) mediante la técnica de Síntesis Digital Directa (DDS).',
          'El núcleo es un registro acumulador de fase de N bits (típicamente N = 32). En cada pulso de reloj del conversor a tasa de muestreo f_s (por ejemplo 44,100 Hz o 48,000 Hz), el acumulador suma un número entero fijo M denominado "palabra de afinación de frecuencia" (tuning word).',
          'Los bits más significativos de este acumulador indexan una tabla de consulta (LUT) que contiene los valores de una onda senoidal. Cuando el acumulador desborda 2^N, recomienza el ciclo automáticamente sin requerir comparadores analógicos.'
        ],
        keyInvariants: [
          { name: 'Resolución de Frecuencia Δf', desc: 'Δf = f_s / 2^N. Con N = 32 bits y f_s = 48 kHz, la precisión de afinación es de 0.000011 Hz.' },
          { name: 'Jitter de Fase Digital', desc: 'Error de truncamiento al convertir el puntero de 32 bits a los 10 o 12 bits necesarios para direccionar la memoria LUT.' }
        ],
        interactiveDemoId: 'dds_accumulator',
      }
    ]
  },
  {
    partNumber: 'PARTE III',
    title: 'Análisis Espectral, Series de Fourier y Formas de Onda',
    subtitle: 'La descomposición del timbre en armónicos elementales y el fenómeno de Gibbs.',
    description: 'La relación matemática entre la geometría temporal de la onda y su distribución espectral.',
    incisos: [
      {
        id: 'inc-3-1',
        code: '3.1',
        title: 'El Teorema de Fourier y la Serie de la Onda Sierra',
        subtitle: 'Presencia de todos los armónicos enteros con decaimiento de amplitud 1/n',
        category: 'Matemática de Señales',
        formula: 'x_{\\text{sierra}}(t) = \\frac{2}{\\pi} \\sum_{n=1}^\\infty \\frac{(-1)^{n+1}}{n} \\sin(2\\pi n f_0 t)',
        prose: [
          'En 1822, Joseph Fourier demostró que cualquier señal periódica continua a trozos equivale exactamente a una sumatoria de ondas sinusoidales en frecuencias múltiplos enteros de la fundamental: f_n = n · f₀.',
          'La onda de diente de sierra (sawtooth) es la forma de onda analógica más rica y brillante: contiene **todos los armónicos enteros** (1, 2, 3, 4, 5, 6...). La amplitud de cada armónico decae de forma inversamente proporcional a su número de orden (1/n, lo que equivale a una caída espectral suave de -6 dB por octava).',
          'Debido a su espectro completo, la onda sierra es la materia prima fundamental de la síntesis sustractiva para imitar cuerdas frotadas, vientos metales y timbres brillantes.'
        ],
        keyInvariants: [
          { name: 'Armónicos Pares e Impares', desc: 'La presencia de múltiplos pares e impares produce una sonoridad llena, densa y brillante.' },
          { name: 'Pendiente Espectral', desc: 'La amplitud decae a -6 dB/octava (-20 dB/década), conservando gran energía en frecuencias audibles agudas.' }
        ],
        interactiveDemoId: 'fourier_additive',
      },
      {
        id: 'inc-3-2',
        code: '3.2',
        title: 'La Onda Cuadrada, Pulso y Modulación PWM',
        subtitle: 'Ausencia de armónicos pares y el espectro hueco dependiente del ciclo de trabajo',
        category: 'Teoría de Ondas',
        formula: 'x_{\\text{cuadrada}}(t) = \\frac{4}{\\pi} \\sum_{k=1}^\\infty \\frac{1}{2k-1} \\sin\\left(2\\pi (2k-1) f_0 t\\right)',
        prose: [
          'A diferencia de la rampa, una onda cuadrada simétrica (con ciclo de trabajo del 50%) posee simetría de media onda impar: x(t + T/2) = -x(t). Esta propiedad anula matemáticamente todos los armónicos pares.',
          'El espectro contiene exclusivamente **armónicos impares** (1, 3, 5, 7, 9...) con decaimiento 1/n. Esto engendra un timbre característico "hueco", similar al de un clarinete o una flauta de pan.',
          'Si se modifica el ciclo de trabajo D (Duty Cycle, el porcentaje del tiempo en que el pulso está en estado alto), los armónicos que caen en múltiplos de 1/D se cancelan por completo. Modular este ciclo periódicamente a baja frecuencia engendra la **Modulación de Ancho de Pulso (PWM)**, produciendo un coro de dos osciladores desafinados con un solo circuito.'
        ],
        keyInvariants: [
          { name: 'Cancelación de Armónicos por Ciclo D', desc: 'Si D = 1/3, desaparecen los armónicos 3, 6, 9... Si D = 1/4, desaparecen el 4, 8, 12...' },
          { name: 'PWM (Pulse Width Modulation)', desc: 'Modulación cíclica del ancho de pulso que genera el efecto acústico de un conjunto de cuerdas masivo.' }
        ],
        interactiveDemoId: 'pwm_duty',
      },
      {
        id: 'inc-3-3',
        code: '3.3',
        title: 'El Fenómeno de Gibbs en Discontinuidades Finitas',
        subtitle: 'El sobreimpulso oscilatorio del 8.95% inevitable al truncar series de Fourier',
        category: 'Matemática Aplicada',
        formula: '\\lim_{N \\to \\infty} \\text{Max}(x_N(t)) \\approx x(0^+) + \\frac{2}{\\pi} \\int_0^\\pi \\frac{\\sin u}{u} du - 1 \\approx 1.089490',
        prose: [
          'Cuando intentamos sintetizar una forma de onda con un salto vertical discontinuo (como el borde de caída de una onda cuadrada o sierra) sumando un número finito N de armónicos senoidales, surge una paradoja matemática descubierta por J. Willard Gibbs en 1899.',
          'Cerca de la discontinuidad, la sumatoria finita produce oscilaciones parásitas conocidas como "ringing". A medida que añadimos más armónicos (N → ∞), la frecuencia de estas oscilaciones aumenta, pero su amplitud máxima nunca desaparece: converge a un sobreimpulso residual del **8.949%** de la altura del salto.',
          'En la síntesis digital, este sobreimpulso causa que las señales discretas saturen numéricamente (clipping inter-sample) si no se aplica un margen dinámico de seguridad (headroom).'
        ],
        keyInvariants: [
          { name: 'Sobreimpulso Constante', desc: 'El pico del 8.95% es independiente del número de armónicos; solo se estrecha en el dominio temporal.' },
          { name: 'Filtrado de Lanczos', desc: 'Ventana de atenuación multiplicativa sinc usada para suavizar los armónicos superiores y suprimir el ringing de Gibbs.' }
        ],
        interactiveDemoId: 'gibbs_overshoot',
      }
    ]
  },
  {
    partNumber: 'PARTE IV',
    title: 'Síntesis Sustractiva y Filtrado Activo (VCF)',
    subtitle: 'El modelo fuente-filtro, polos complejos y el filtro Ladder de 4 polos de Robert Moog.',
    description: 'Cómo esculpir timbres atenuando regiones del espectro y explotando la resonancia en bucle cerrado.',
    incisos: [
      {
        id: 'inc-4-1',
        code: '4.1',
        title: 'El Filtro Moog Ladder de 4 Polos (-24 dB/octava)',
        subtitle: 'La escalera de transistores bipolares y la auto-oscilación crítica cuando k → 4',
        category: 'Circuitos Analógicos Históricos',
        circuitLaw: 'H(s) = \\frac{1}{\\left(1 + \\frac{s}{\\omega_c}\\right)^4 + k_{\\text{res}}} \\quad \\wedge \\quad k_{\\text{res}} = 4 \\implies \\text{Polo en } j\\omega',
        prose: [
          'Patentado por Robert Moog en 1966, el Filtro Ladder es el circuito más influyente de la historia de los sintetizadores. Consiste en cuatro pares diferenciales de transistores bipolares apilados en escalera vertical desacoplados por cuatro condensadores de paso bajo de 1 polo (-6 dB/octava).',
          'En cascada, los cuatro polos producen una pendiente de atenuación pronunciada de **-24 dB por octava** (-80 dB por década). Moog añadió un bucle de realimentación negativa controlable mediante una perilla denominada "Resonancia" o "Emphasis" (ganancia k).',
          'Al elevar k, la respuesta del filtro desarrolla un pico resonante pronunciado en la frecuencia de corte ω_c. Cuando k alcanza el valor crítico k = 4, los polos del sistema tocan el eje imaginario s = jω: el filtro entra en **auto-oscilación pura**, transformándose en un oscilador senoidal sin requerir ninguna señal de entrada.'
        ],
        keyInvariants: [
          { name: 'Pérdida de Graves en Resonancia', desc: 'En el diseño original pasivo Moog, elevar la resonancia reduce el volumen de las frecuencias graves de paso.' },
          { name: 'Saturación no lineal tanh(x)', desc: 'Los transistores saturan suavemente con la función tangente hiperbólica, otorgando el clásico sonido cálido analógico.' }
        ],
        interactiveDemoId: 'moog_ladder',
      },
      {
        id: 'inc-4-2',
        code: '4.2',
        title: 'El Filtro de Variables de Estado (SVF, Oberheim SEM)',
        subtitle: 'Resolución de ecuaciones diferenciales analógicas con salidas simultáneas LP, BP y HP',
        category: 'Topología de Filtros',
        formula: '\\ddot{y} + \\frac{\\omega_0}{Q} \\dot{y} + \\omega_0^2 y = \\omega_0^2 x(t) \\implies H_{\\text{LP}}(s), \\, H_{\\text{BP}}(s), \\, H_{\\text{HP}}(s)',
        prose: [
          'Diseñado por Tom Oberheim para el sintetizador SEM (Synthesizer Expander Module) en 1974. En vez de una escalera de transistores, el filtro SVF utiliza dos amplificadores operacionales integradores conectados en bucle cerrado que resuelven mecánicamente la ecuación diferencial de un oscilador armónico amortiguado.',
          'Esta topología produce de forma simultánea e independiente tres salidas desacopladas en el circuito: Paso-Bajo (LP), Paso-Banda (BP) y Paso-Alto (HP).',
          'Al mezclar las salidas LP y HP mediante un potenciómetro continuo, se engendra un filtro Notch (rechazo de banda) móvil, permitiendo un morphing tímbrico suave que no existe en los filtros ladder convencionales.'
        ],
        keyInvariants: [
          { name: 'Pendiente de -12 dB/octava', desc: '2 polos activos. Atenuación más suave y musical que preserva el contenido armónico medio.' },
          { name: 'Retención de Graves', desc: 'A diferencia del Moog Ladder, el SVF no sufre caída de ganancia en graves al elevar la resonancia Q.' }
        ],
        interactiveDemoId: 'svf_morph',
      },
      {
        id: 'inc-4-3',
        code: '4.3',
        title: 'Control Dinámico: El VCA, la Celda de Gilbert y el Modelo ADSR',
        subtitle: 'Multiplicación de corriente y la evolución microtemporal del sonido',
        category: 'Control de Amplitud',
        circuitLaw: 'I_{\\text{out}} = I_{\\text{control}} \\cdot \\tanh\\left(\\frac{V_{\\text{in}}}{2 V_T}\\right) \\quad \\wedge \\quad V_{\\text{env}}(t) = V_0 \\cdot (1 - e^{-t/\\tau})',
        prose: [
          'Un oscilador crudo emite un tono continuo monótono; para que un evento sonoro cobre vida musical y física, su amplitud debe evolucionar en el tiempo. Esta función la cumple el Amplificador Controlado por Voltaje (VCA).',
          'En el diseño analógico de estado sólido, el VCA utiliza la célebre Celda Multiplicadora de Gilbert (par de transistores diferenciales cruzados polarizados por una fuente de corriente de control). La señal de audio se multiplica directamente por un voltaje de envolvente.',
          'La envolvente clásica ADSR (Ataque, Decaimiento, Sostenimiento, Relajación), estandarizada por Vladimir Ussachevsky y Bob Moog, modela la física transitoria de los instrumentos acústicos: el choque inicial de la masa percutora (Ataque), la disipación del exceso de energía (Decaimiento), el equilibrio cuasi-estático forzado (Sostenimiento) y la liberación viscoelástica libre al soltar la tecla (Relajación).'
        ],
        keyInvariants: [
          { name: 'Curvas de Carga Exponencial', desc: 'Envolventes analógicas reales cargan y descargan condensadores siguiendo leyes exponenciales naturales e^(-t/RC).' },
          { name: 'Saturación en la Celda de Gilbert', desc: 'La linealidad del VCA está acotada por la función tanh(x); excesos de modulación introducen distorsión armónica cálida.' }
        ],
        interactiveDemoId: 'adsr_transient',
      }
    ]
  },
  {
    partNumber: 'PARTE V',
    title: 'Modulación Analógica: Poly-Mod, Hard Sync y Modulación en Anillo',
    subtitle: 'El sintetizador Prophet-5 de Dave Smith y el Yamaha CS-80.',
    description: 'Técnicas avanzadas de modulación de audio-rate en sintetizadores analógicos clásicos.',
    incisos: [
      {
        id: 'inc-5-1',
        code: '5.1',
        title: 'El Hard-Sync del Prophet-5 (Chips CEM3340)',
        subtitle: 'Discontinuidades forzadas de fase entre osciladores maestro y esclavo',
        category: 'Arquitectura de Sintetizadores',
        formula: '\\theta_{\\text{slave}}(t) = 0 \\quad \\forall t \\, | \\, \\theta_{\\text{master}}(t) = 0',
        prose: [
          'Lanzado en 1978 por Dave Smith (Sequential Circuits), el Prophet-5 utilizó los circuitos integrados CEM3340 diseñados por Doug Curtis. Su innovación tímbrica más célebre fue el "Oscillator Hard-Sync".',
          'En esta configuración, el Oscilador 1 actúa como reloj maestro constante y el Oscilador 2 como esclavo. Cada vez que la rampa del Oscilador 1 completa un periodo y cae a cero, un pulso de conmutación fuerza instantáneamente a cero la fase del Oscilador 2, independientemente de en qué punto de su ciclo se encuentre.',
          'Si se barre la frecuencia del Oscilador 2 hacia arriba con una envolvente, la forma de onda resultante se fractura verticalmente en múltiples dientes rotos por ciclo. Esto genera un timbre rasgado, nasal y vocal característico que se convirtió en la firma acústica de los solos de sintetizador de los años 80.'
        ],
        keyInvariants: [
          { name: 'Afinación Fundamental Invariante', desc: 'El tono percibido sigue siendo el del Oscilador Maestro; el Oscilador Esclavo solo gobierna el contenido formántico.' },
          { name: 'Ruptura Armónica No Lineal', desc: 'La fractura crea sobretonos que no decaen según la serie armónica estándar.' }
        ],
        interactiveDemoId: 'prophet_sync',
      },
      {
        id: 'inc-5-2',
        code: '5.2',
        title: 'Modulación en Anillo (Ring Modulation, Yamaha CS-80)',
        subtitle: 'Multiplicación pura de 4 cuadrantes y supresión de frecuencias fundamentales portadoras',
        category: 'Telecomunicaciones y Audio',
        formula: 's_1(t) \\cdot s_2(t) = \\frac{1}{2} \\left[ \\cos\\left(2\\pi (f_1 - f_2) t\\right) - \\cos\\left(2\\pi (f_1 + f_2) t\\right) \\right]',
        prose: [
          'La Modulación en Anillo (Ring Modulation), legendaria en el sintetizador Yamaha CS-80 de Vangelis (Blade Runner), es una operación matemática de multiplicación analógica pura de cuatro cuadrantes entre dos señales periódicas sin añadir componente continua (DC).',
          'En el espectro resultante, **desaparecen totalmente las frecuencias originales f₁ y f₂**. Solo subsisten las bandas laterales suma (f₁ + f₂) y resta |f₁ - f₂|.',
          'Si las dos frecuencias no comparten un divisor común simple, el espectro es radicalmente inarmónico, produciendo timbres metálicos de campana, gongs alienígenas y la clásica voz robótica de los Daleks de la BBC.'
        ],
        keyInvariants: [
          { name: 'Supresión de Portadora', desc: 'A diferencia de la modulación de amplitud estándar (AM), en Ring Mod no queda energía en la frecuencia central.' },
          { name: 'Generación Inarmónica Pura', desc: 'Ideal para percusión metálica y efectos de ciencia ficción no tonales.' }
        ],
        interactiveDemoId: 'ring_modulation',
      },
      {
        id: 'inc-5-3',
        code: '5.3',
        title: 'Poly-Mod: Modulación Cruzada a Frecuencia de Audio (Prophet-5)',
        subtitle: 'VCO B y Envolvente de Filtro modulando Frecuencia, PWM y Corte de VCF A',
        category: 'Ruteo y Matrices Modulares',
        formula: 'f_{A}(t) = f_{A,0} \\cdot 2^{k_{\\text{poly}} \\cdot v_B(t)} \\quad \\wedge \\quad \\omega_c(t) = \\omega_{c,0} \\cdot 2^{k_{\\text{filt}} \\cdot v_B(t)}',
        prose: [
          'La sección "Poly-Mod" del Prophet-5 rompió la separación estricta entre osciladores de baja frecuencia (LFO) y generadores de audio. Permitió enrutar las fuentes del Oscilador B y la envolvente del filtro directamente a los destinos del Oscilador A (su frecuencia y su ancho de pulso) y la frecuencia de corte del filtro.',
          'Al desacoplar el Oscilador B del teclado (modo LFO/libre) o dejarlo afinado cromáticamente a frecuencias de audio, el Oscilador A sufre una modulación exponencial continua a tasa de audio.',
          'El resultado es una síntesis FM analógica cruda con inestabilidad térmica, engendrando timbres chirriantes de rayo láser, campanas rugientes y texturas formánticas vocales imposibles de lograr con LFOs estándar.'
        ],
        keyInvariants: [
          { name: 'FM Exponencial Analógica', desc: 'A diferencia de la FM lineal digital de Chowning, la modulación exponencial modula octavas por voltio, desplazando la fundamental aparente.' },
          { name: 'Matriz Compacta Normalizada', desc: 'Precursora de las matrices de modulación digital modernas (Matrix-12, Waldorf Wave).' }
        ],
        interactiveDemoId: 'prophet_sync',
      }
    ]
  },
  {
    partNumber: 'PARTE VI',
    title: 'Síntesis por Modulación en Frecuencia (FM) y Fase (PM)',
    subtitle: 'El descubrimiento de John Chowning (1973), funciones de Bessel y el Yamaha DX7.',
    description: 'La formulación matemática rigurosa de las bandas laterales FM y el cociente armónico C:M.',
    incisos: [
      {
        id: 'inc-6-1',
        code: '6.1',
        title: 'El Teorema de John Chowning y la Expansión de Bessel',
        subtitle: 'Expansión analítica en funciones cilíndricas de primera especie Jn(β)',
        category: 'Síntesis Digital Matemática',
        formula: 'y(t) = A \\sum_{n=-\\infty}^\\infty J_n(\\beta) \\sin\\left(2\\pi (f_c + n f_m) t\\right) \\quad \\wedge \\quad B_{\\text{Carson}} \\approx 2 f_m (1 + \\beta)',
        prose: [
          'En 1973, en el centro CCRMA de la Universidad de Stanford, John Chowning descubrió que modular la frecuencia de una onda senoidal portadora (Carrier f_c) con otra moduladora (f_m) a tasas audibles (>20 Hz) engendra de golpe un espectro tímbrico inmensamente rico.',
          'La solución analítica rigurosa se obtiene mediante la expansión trigonométrica en **Funciones de Bessel de primera especie J_n(β)**. La amplitud de cada par de bandas laterales situadas en f_c ± n·f_m responde exactamente al valor numérico de J_n(β).',
          'Al elevar el índice de modulación β = Δf / f_m, la energía se retira de la portadora central (J₀ cruza por cero en β ≈ 2.4048) y se dispersa hacia las bandas laterales de orden superior. La anchura total del espectro responde con precisión a la Regla de Carson: B ≈ 2 f_m (1 + β).'
        ],
        keyInvariants: [
          { name: 'Cero de Bessel (J₀ = 0)', desc: 'En β ≈ 2.405, 5.520 y 8.654, la frecuencia portadora original desaparece completamente del espectro audible.' },
          { name: 'Bandas Laterales Negativas', desc: 'Las frecuencias f_c - n·f_m que caen por debajo de 0 Hz se reflejan en el espectro positivo con inversión de fase de 180°.' }
        ],
        interactiveDemoId: 'fm_bessel',
      },
      {
        id: 'inc-6-2',
        code: '6.2',
        title: 'El Cociente C:M y la Generación Armónica vs Inarmónica',
        subtitle: 'Ratios racionales para cuerdas y metales vs irracionales para campanas y gongs',
        category: 'Teoría Tímbrica',
        formula: '\\frac{f_c}{f_m} \\in \\mathbb{Q} \\implies \\text{Tono Armónico} \\quad \\wedge \\quad \\frac{f_c}{f_m} \\in \\mathbb{R} \\setminus \\mathbb{Q} \\implies \\text{Campana Inarmónica}',
        prose: [
          'El carácter tímbrico de un sonido FM está gobernado por el cociente entre la frecuencia portadora y la moduladora (Ratio C:M = f_c / f_m):',
          '• **Ratio Racional Simple (1:1, 2:1, 3:2, 1:3)**: Todas las bandas laterales f_c ± n·f_m caen exactamente en múltiplos enteros de una frecuencia fundamental común. Se obtienen timbres armónicos de viento madera, metales cálidos, trompetas y órganos.',
          '• **Ratio Irracional (1:1.414, 1:2.718, 1:π)**: Las bandas laterales caen en frecuencias espurias que no guardan relación con la serie armónica musical. El resultado es el timbre metálico y complejo característico de campanas tubulares, platillos, campanólogos y yunques.'
        ],
        keyInvariants: [
          { name: 'Ratio 1:1', desc: 'Produce espectros densos que imitan trompetas y metales agresivos al elevar β con la velocidad de pulsación.' },
          { name: 'Ratio 1:1.414 (1:√2)', desc: 'El ratio clásico de Chowning para síntesis de campanas orquestales de bronce.' }
        ],
        interactiveDemoId: 'fm_ratios',
      },
      {
        id: 'inc-6-3',
        code: '6.3',
        title: 'FM Verdadera vs Modulación de Fase (PM, Yamaha DX7)',
        subtitle: 'Por qué Yamaha implementó modulación de fase para evitar la deriva DC de afinación',
        category: 'Arquitectura Digital DX7',
        formula: 'y_{\\text{PM}}(t) = \\sin\\left(2\\pi f_c t + \\beta \\cdot m(t)\\right) \\quad \\text{vs} \\quad y_{\\text{FM}}(t) = \\sin\\left(2\\pi f_c t + 2\\pi \\Delta f \\int m(\\tau) d\\tau\\right)',
        prose: [
          'Aunque comercialmente el sintetizador Yamaha DX7 (1983) se vendió como "Síntesis FM", internamente implementó **Modulación de Fase (Phase Modulation, PM)** pura.',
          'Si se modula la frecuencia directamente (FM analógica), la fase instantánea es la integral matemática de la señal moduladora. En un motor digital polifónico donde los índices β cambian rápidamente con envolventes complejas, cualquier asimetría o componente continua (DC) en el modulador acumula un error en la integral, provocando una deriva incontrolada del tono (pitch drift).',
          'Al modular la fase directamente en la tabla LUT (PM): θ(t) = ω_c t + β · m(t), no hay integración temporal. El tono fundamental permanece clavado a la perfección matemática sin importar qué tan violenta sea la envolvente.'
        ],
        keyInvariants: [
          { name: 'Estabilidad Absoluta de Afinación', desc: 'La modulación de fase no sufre deriva de frecuencia al modular dinámicamente con envolventes de ataque percusivo.' },
          { name: 'Auto-retroalimentación Estable', desc: 'Facilita la retroalimentación de un operador sobre sí mismo (feedback) para generar ruido blanco o dientes de sierra.' }
        ],
        interactiveDemoId: 'fm_vs_pm',
      }
    ]
  },
  {
    partNumber: 'PARTE VII',
    title: 'La Síntesis West Coast de Don Buchla: Wavefolding',
    subtitle: 'El Plegador de Ondas no lineal (Harmonic Generator 259) y Low-Pass Gates.',
    description: 'Enriquecimiento armónico a partir de ondas puras sin filtrado sustractivo.',
    incisos: [
      {
        id: 'inc-7-1',
        code: '7.1',
        title: 'El Plegador de Ondas No Lineal (Buchla 259 Wavefolder)',
        subtitle: 'Generación armónica por inversión de polaridad sobrepasando el umbral de diodos',
        category: 'Síntesis West Coast',
        formula: 'y(t) = \\left| \\left(k \\cdot x(t) \\pmod 4\\right) - 2 \\right| - 1',
        prose: [
          'En Berkeley, California, Don Buchla rechazó el dogma sustractivo de Bob Moog. En la Costa Oeste, la síntesis no comienza con una onda sierra para recortar armónicos con un filtro paso-bajo; parte de una **onda senoidal pura** y le añade armónicos de forma no lineal.',
          'El circuito del Plegador de Ondas (Wavefolder, módulo Buchla 259) utiliza redes de diodos en oposición polar. Cuando la señal supera el umbral de conducción de los diodos (±1V), en lugar de saturar de forma plana (clipping), la polaridad se invierte y la cresta de la onda se dobla hacia adentro.',
          'A medida que se aumenta el control de ganancia de plegado, la onda rebota repetidamente contra los rieles superior e inferior, multiplicando los sobretonos impares y pares de manera rica, orgánica y agresiva sin haber tocado un solo filtro paso-bajo.'
        ],
        keyInvariants: [
          { name: 'Adición Armónica No Lineal', desc: 'A mayor amplitud de entrada, mayor número de pliegues y mayor brillo espectral resultante.' },
          { name: 'Simetría de Pliegues', desc: 'Añadir un offset de corriente continua (DC) rompe la simetría y engendra armónicos pares cálidos.' }
        ],
        interactiveDemoId: 'buchla_wavefolder',
      },
      {
        id: 'inc-7-2',
        code: '7.2',
        title: 'El Low-Pass Gate (LPG Buchla 292 con Vactrols)',
        subtitle: 'Control simultáneo de amplitud y timbre mediante el retardo químico del sulfuro de cadmio',
        category: 'Optoelectrónica',
        circuitLaw: 'R_{\\text{CdS}}(t) = R_0 + \\Delta R \\cdot e^{-t/\\tau_{\\text{químico}}} \\quad (\\tau \\approx 40 - 250\\,\\text{ms})',
        prose: [
          'En los sistemas convencionales, el volumen se controla con un VCA y el brillo con un VCF en serie. Don Buchla unificó ambos en un solo circuito pasivo: el Low-Pass Gate (módulo 292).',
          'El corazón del LPG son los **Vactrols**: optoacopladores formados por un diodo LED sellado junto a una fotorresistencia de sulfuro de cadmio (CdS). Al enviar un pulso de disparo de disparo corto (trigger), el LED destella instantáneamente, pero el material fotoquímico tarda decenas de milisegundos en desexcitarse tras apagarse la luz.',
          'Este retardo intrínseco produce una atenuación simultánea de volumen y frecuencias agudas idéntica a la reverberación física de una membrana percusiva real, dando origen a los célebres "bongos de Buchla".'
        ],
        keyInvariants: [
          { name: 'Inercia Fotoquímica Pasiva', desc: 'El comportamiento no lineal del CdS no puede emularse con un simple generador de envolvente ADSR lineal.' },
          { name: 'Respuesta Orgánica', desc: 'Cada componente físico de vactrol tiene tolerancias únicas que dotan al sintetizador de un carácter acústico no determinista.' }
        ],
        interactiveDemoId: 'buchla_lpg',
      },
      {
        id: 'inc-7-3',
        code: '7.3',
        title: 'Generadores de Funciones y Slew Rate (Buchla 281 & Serge DUSG)',
        subtitle: 'Integradores analógicos continuos de subida/bajada y auto-ciclo VCO/LFO',
        category: 'Computación Analógica',
        circuitLaw: '\\frac{dV}{dt} = \\begin{cases} +R_{\\text{rise}} & \\text{si } V_{\\text{in}} > V(t) \\\\ -F_{\\text{fall}} & \\text{si } V_{\\text{in}} < V(t) \\end{cases} \\quad \\xrightarrow{\\text{Cycle}} \\quad f = \\frac{1}{t_r + t_f}',
        prose: [
          'En el paradigma West Coast (Don Buchla y Serge Tcherepnin con el DUSG, Dual Universal Slope Generator), no existe división entre "envolvente", "LFO", "VCO" o "filtro de slew". Todos son una única primitiva matemática: un integrador limitador de pendiente (Slew Limiter) con tiempos de subida (Rise) y bajada (Fall) independientes controlados por voltaje.',
          'Si la señal de fin de ciclo (End of Cycle) se retroalimenta a la entrada de disparo (Trigger), el circuito entra en oscilación auto-mantenida continua. A velocidades bajas actúa como un LFO de formas triangulares asimétricas; a velocidades de audio se convierte en un oscilador de audio analógico (VCO) de baja distorsión.',
          'Si se pasa una señal de audio por su entrada con slew bajo, actúa como un filtro paso-bajo seguidor de envolvente (envelope follower) y distorsionador de slew no lineal.'
        ],
        keyInvariants: [
          { name: 'Unificación Topológica', desc: 'Una única ecuación diferencial dV/dt produce envolvente, LFO, oscilador primario o filtro paso-bajo según la calibración temporal.' },
          { name: 'Curvatura Log-Exp Continua', desc: 'Control continuo entre respuestas lineales (triangulares puras) y curvas exponenciales percusivas.' }
        ],
        interactiveDemoId: 'buchla_lpg',
      }
    ]
  },
  {
    partNumber: 'PARTE VIII',
    title: 'Modelado Físico, Tablas de Ondas y Síntesis Granular',
    subtitle: 'La simulación directa de la materia acústica y la descomposición cuántica temporal.',
    description: 'En vez de simular formas de onda abstractas, se simula la física del objeto o se descompone el tiempo en micro-átomos.',
    incisos: [
      {
        id: 'inc-8-1',
        code: '8.1',
        title: 'El Algoritmo Karplus-Strong (1983)',
        subtitle: 'Línea de retardo discreta N = fs / f0 y filtro paso-bajo promedio de dos puntos',
        category: 'Modelado Físico',
        formula: 'y[n] = x[n] + \\frac{y[n - N] + y[n - (N + 1)]}{2} \\cdot \\rho \\quad \\wedge \\quad N = \\left\\lfloor \\frac{f_s}{f_0} - \\frac{1}{2} \\right\\rfloor',
        prose: [
          'Publicado por Kevin Karplus y Alexander Strong en 1983, este algoritmo representó una revolución epistemológica: en vez de generar ondas geométricas abstractas (sierras, senos), se simula la física mecánica de una cuerda pulsada gobernada por la ecuación de onda de d\'Alembert: ∂²u/∂t² = c² (∂²u/∂x²).',
          'El sistema se compone de una línea de retardo circular de longitud N muestras cerrada en bucle sobre sí misma a través de un filtro paso-bajo elemental que promedia dos muestras consecutivas y un factor de decaimiento ρ < 1.',
          'La excitación inicial es una ráfaga corta de ruido blanco que simula el impacto de la púa en la cuerda. Cada vez que la señal recorre el bucle de retardo, el filtro promedio atenúa las frecuencias altas a una tasa superior que las frecuencias graves, replicando exactamente la amortiguación viscoelástica de una cuerda real de guitarra, arpa o laúd.'
        ],
        keyInvariants: [
          { name: 'Afinación por Longitud N', desc: 'La frecuencia fundamental f₀ está dictada estrictamente por el retardo en muestras: f₀ ≈ f_s / (N + 1/2).' },
          { name: 'Filtro Promedio como Guía de Onda', desc: 'H(z) = 0.5 (1 + z⁻¹). Introduce una pérdida dependiente de la frecuencia con retardo de fase fraccionario.' }
        ],
        interactiveDemoId: 'karplus_strong',
      },
      {
        id: 'inc-8-2',
        code: '8.2',
        title: 'Síntesis por Tablas de Ondas (Wavetable, PPG Wave & Waldorf)',
        subtitle: 'Interpolación en espacios multidimensionales y mitigación de aliasing por tablas limitadas en banda',
        category: 'Síntesis Digital',
        formula: 'W(\\theta, p) = (1 - \\alpha) \\cdot T_{\\lfloor p \\rfloor}(\\theta) + \\alpha \\cdot T_{\\lfloor p \\rfloor + 1}(\\theta) \\quad (\\alpha = p - \\lfloor p \\rfloor)',
        prose: [
          'Pionera por Wolfgang Palm en el PPG Wave (1981) y perfeccionada por Waldorf y sintetizadores modernos, la Síntesis por Tablas de Ondas almacena una serie secuencial de ciclos de onda de un solo periodo en memoria digital (típicamente 64 o 128 ondas por tabla).',
          'Un puntero continuo de posición de tabla p(t) gobernado por una envolvente o LFO recorre el espacio espectral, interpolando linealmente o mediante splines cúbicos entre ondas adyacentes para lograr un morphing tímbrico dinámico sin saltos discontinuos.',
          'Para evitar el aliasing digital (plegamiento de frecuencias de Nyquist f_s / 2), los sintetizadores modernos almacenan versiones "band-limited" de cada tabla: a medida que el oscilador sube a notas agudas, el motor conmuta automáticamente a tablas donde se han eliminado previamente los armónicos que superarían la mitad de la tasa de muestreo.'
        ],
        keyInvariants: [
          { name: 'Espacio Tímbrico No Lineal', desc: 'Permite transicionar suavemente de una campana metálica a una onda vocal humana recorriendo el índice de tabla.' },
          { name: 'Mitigación de Aliasing Mipmap', desc: 'Al igual que las texturas gráficas en GPUs, se precalculan versiones con diferente ancho de banda espectral.' }
        ],
        interactiveDemoId: 'wavetable_scan',
      },
      {
        id: 'inc-8-3',
        code: '8.3',
        title: 'Síntesis Granular y los Átomos Temporales de Dennis Gabor',
        subtitle: 'Micro-fragmentación de 10 a 50 ms y el principio de incertidumbre tiempo-frecuencia',
        category: 'Acústica Cuántica y Estocástica',
        formula: '\\Delta t \\cdot \\Delta f \\ge \\frac{1}{4\\pi} \\quad \\wedge \\quad g(t) = w(t - t_k) \\cdot \\cos(2\\pi f_k t + \\phi_k)',
        prose: [
          'En 1946, el físico húngaro Dennis Gabor (Premio Nobel) propuso que cualquier sonido puede descomponerse en una matriz de "quanta acústicos" o átomos elementales de tiempo-frecuencia de duración infinitesimal delimitados por una campana gaussiana.',
          'La Síntesis Granular, llevada a la música por Iannis Xenakis y Curtis Roads, fragmenta el audio en miles de micro-granos de 10 a 50 milisegundos de duración, multiplicados por una ventana suave (Hann o Gaussiana) para eliminar clics de borde.',
          'Al dispersar miles de estos granos con pequeñas variaciones aleatorias (jitter) en su posición de reproducción, tono, panorama estéreo y densidad, se logra una hazaña acústica imposible en la física analógica: el **Time-Stretching independiente del Pitch-Shifting** (estirar el tiempo 1,000 veces sin cambiar la afinación del sonido).'
        ],
        keyInvariants: [
          { name: 'Principio de Incertidumbre de Gabor', desc: 'Cuanto más corto es un grano de sonido (Δt pequeño), más ancho e indefinido es su espectro de frecuencias (Δf grande).' },
          { name: 'Nube Estocástica', desc: 'La superposición asíncrona de cientos de granos produce texturas orgánicas que imitan lluvia, cristales rotos o coros etéreos.' }
        ],
        interactiveDemoId: 'granular_gabor',
      },
      {
        id: 'inc-8-4',
        code: '8.4',
        title: 'Resíntesis Aditiva Espectral y la Transformada Inversa de Fourier (IFFT)',
        subtitle: 'Reconstrucción discreta de cientos de osciladores sinusoidales a partir del análisis STFT',
        category: 'Procesamiento Digital de Señales (DSP)',
        formula: 'x[n] = \\frac{1}{N} \\sum_{k=0}^{N-1} X[k] \\cdot e^{j \\frac{2\\pi}{N} k n} \\quad \\wedge \\quad y(t) = \\sum_{m=1}^{M} A_m(t) \\sin\\left(\\phi_m(t)\\right)',
        prose: [
          'La Síntesis Aditiva pura fue el primer ideal de la música electrónica: construir cualquier timbre sumando ondas senoidales elementales (como lo soñó Thaddeus Cahill en el Telharmonium de 1897). Sin embargo, controlar cientos de osciladores analógicos requería hardware astronómico.',
          'En la era digital, la Resíntesis Aditiva utiliza la Transformada Rápida de Fourier Inversa (IFFT) o bancos de osciladores en GPU. Primero, se analiza un sonido acústico real (como un piano o una voz) mediante la STFT (Short-Time Fourier Transform) para extraer las trayectorias de amplitud A_m(t) y frecuencia f_m(t) de cientos de componentes sinusoidales.',
          'Al resintetizar la señal banco a banco, el compositor puede congelar el espectro en cualquier instante temporal, alterar las relaciones armónicas individuales o cruzar los formantes de una voz con el espectro de un instrumento de cuerda con total pureza matemática.'
        ],
        keyInvariants: [
          { name: 'Control Armónico Total', desc: 'Cada componente espectral es una entidad matemática independiente manipulable en amplitud, frecuencia y fase.' },
          { name: 'Costo Computacional O(N log N)', desc: 'La IFFT permite calcular miles de senos simultáneos en una fracción de milisegundo en procesadores modernos.' }
        ],
        interactiveDemoId: 'fourier_additive',
      }
    ]
  }
];
