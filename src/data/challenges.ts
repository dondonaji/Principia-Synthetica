/**
 * Purpose-Driven Scientific Deduction Challenges
 * Rigorous laboratory experiments verifying physical and mathematical invariants
 */

import { SynthParams } from '../audio/engine';

export interface ScientificChallenge {
  id: string;
  title: string;
  domain: string;
  targetConcept: string;
  brief: string;
  instructions: string;
  hint: string;
  requiredMode: SynthParams['mode'];
  initialParams: Partial<SynthParams>;
  evaluateSuccess: (params: SynthParams) => {
    success: boolean;
    progressPercentage: number;
    feedback: string;
  };
  academicEpilogue: string;
}

export const SCIENTIFIC_CHALLENGES: ScientificChallenge[] = [
  {
    id: 'ch-bessel-zero',
    title: 'Desafío I: La Anulación del Primer Cero de Bessel',
    domain: 'Matemática de Señales / Síntesis FM',
    targetConcept: 'Cruce por cero de la función de Bessel J_0(β) = 0 a β ≈ 2.4048',
    brief:
      'En la síntesis FM descubierta por John Chowning, la amplitud de la frecuencia portadora está dictada por la función de Bessel de orden cero J_0(β). A diferencia de la modulación AM, en FM la energía de la portadora puede desaparecer por completo si se ajusta el índice β al valor exacto de su primera raíz.',
    instructions:
      'Configura el modo FM con Carrier f_c = 220 Hz y Modulator f_m = 440 Hz. Ajusta con precisión el slider de Índice de Modulación (β) hasta situarlo exactamente en el primer cero de Bessel (entre 2.38 y 2.43).',
    hint: 'Busca el valor teórico donde J_0(β) cruza el eje horizontal en el diagrama analítico (β ≈ 2.405).',
    requiredMode: 'fm',
    initialParams: {
      mode: 'fm',
      carrierFreq: 220,
      modulatorFreq: 440,
      modIndex: 1.0,
    },
    evaluateSuccess: (params: SynthParams) => {
      const target = 2.4048;
      const diff = Math.abs(params.modIndex - target);
      if (params.mode === 'fm' && diff <= 0.05) {
        return {
          success: true,
          progressPercentage: 100,
          feedback:
            '¡Objetivo alcanzado! En β = ' +
            params.modIndex.toFixed(2) +
            ', J_0(β) ≈ 0. La energía fundamental ha sido transferida íntegramente a las bandas laterales ±fm, ±2fm...',
        };
      }
      const progress = Math.max(0, Math.min(95, (1.0 - Math.min(1.0, diff / 2.0)) * 100));
      return {
        success: false,
        progressPercentage: progress,
        feedback: `Índice actual: β = ${params.modIndex.toFixed(2)}. Ajusta hacia β ≈ 2.405.`,
      };
    },
    academicEpilogue:
      'Acabas de verificar físicamente la solución a la ecuación diferencial de Bessel. En este punto de operación, el espectro audible no contiene la frecuencia portadora original, demostrando que en FM el timbre se dispersa en bandas laterales cuya amplitud oscila según funciones cilíndricas.',
  },
  {
    id: 'ch-prophet-sync',
    title: 'Desafío II: El Rasgado Armónico del Prophet-5 (Hard Sync)',
    domain: 'Circuitos Integrados / Dave Smith CEM3340',
    targetConcept: 'Discontinuidad de fase forzada por sincronización dura maestro-esclavo',
    brief:
      'En el legendario Prophet-5 de 1978, Dave Smith aprovechó la sincronización dura del chip CEM3340 para crear timbres agresivos no sinusoidales forzando el reinicio de fase del oscilador esclavo.',
    instructions:
      'Activa el sintetizador Prophet-5, asegúrate de que el interruptor "Hard Sync" esté ENCENDIDO, y eleva la afinación del Oscilador Esclavo a una relación de tercera octava (entre 380 Hz y 420 Hz) manteniendo el Maestro en 130.8 Hz.',
    hint: 'El ratio f_esclavo / f_maestro debe ser aproximadamente 3.0 para que se generen 3 ciclos cortados abruptamente por cada ciclo del reloj maestro.',
    requiredMode: 'prophet_sync',
    initialParams: {
      mode: 'prophet_sync',
      prophetMasterFreq: 130.81,
      prophetSlaveFreq: 180.0,
      prophetSyncEnabled: true,
      prophetPolyModAmount: 0.2,
    },
    evaluateSuccess: (params: SynthParams) => {
      if (
        params.mode === 'prophet_sync' &&
        params.prophetSyncEnabled &&
        params.prophetSlaveFreq >= 370 &&
        params.prophetSlaveFreq <= 430
      ) {
        return {
          success: true,
          progressPercentage: 100,
          feedback:
            '¡Hard Sync verificado! Observa en el osciloscopio cómo la rampa del oscilador esclavo se fractura verticalmente en cada reinicio del maestro.',
        };
      }
      return {
        success: false,
        progressPercentage: params.prophetSyncEnabled ? 50 : 10,
        feedback: params.prophetSyncEnabled
          ? `Frecuencia esclava actual: ${params.prophetSlaveFreq.toFixed(0)} Hz. Elévala a ~392 Hz.`
          : 'Enciende el interruptor Hard Sync.',
      };
    },
    academicEpilogue:
      'La discontinuidad vertical observada en el osciloscopio genera armónicos de altísima frecuencia que no decaen según la serie armónica tradicional, produciendo el icónico sonido "sync sweep" que definió bandas como The Cars o Tangerine Dream.',
  },
  {
    id: 'ch-buchla-folding',
    title: 'Desafío III: El Plegamiento No Lineal de Don Buchla',
    domain: 'Síntesis West Coast / Circuitos de Diodos',
    targetConcept: 'Multiplicación armónica por inversión de polaridad sobrepasando el umbral',
    brief:
      'En la Costa Oeste de California, Don Buchla demostró que una senoide pura puede transformarse en un sonido rico y estridente sin filtros paso-bajo, utilizando redes de diodos en oposición que doblan la onda sobre sí misma.',
    instructions:
      'Selecciona el generador Buchla 200 y aumenta el parámetro de "Pliegues de Onda" (Wavefolds) a un valor superior a 4.0 folds. Observa en la vista de Curva de Transferencia cómo la línea recta se dobla repetidas veces.',
    hint: 'Arrastra el slider de Pliegues hacia la derecha hasta alcanzar al menos 4.0 pliegues.',
    requiredMode: 'buchla_fold',
    initialParams: {
      mode: 'buchla_fold',
      buchlaBaseFreq: 146.83,
      buchlaFoldFolds: 1.0,
    },
    evaluateSuccess: (params: SynthParams) => {
      if (params.mode === 'buchla_fold' && params.buchlaFoldFolds >= 4.0) {
        return {
          success: true,
          progressPercentage: 100,
          feedback:
            '¡Plegamiento activo! La senoide pura ha sido doblada 4+ veces, produciendo una rica distribución de sobretonos metálicos.',
        };
      }
      const p = Math.min(90, (params.buchlaFoldFolds / 4.0) * 100);
      return {
        success: false,
        progressPercentage: p,
        feedback: `Pliegues actuales: ${params.buchlaFoldFolds.toFixed(1)}. Aumenta a ≥ 4.0.`,
      };
    },
    academicEpilogue:
      'Acabas de contrastar experimentalmente el paradigma West Coast con el East Coast: en vez de sustraer armónicos mediante un filtro de Moog, has sintetizado armónicos mediante deformación analógica no lineal del espacio de amplitud.',
  },
  {
    id: 'ch-fm-bell',
    title: 'Desafío IV: La Campana Inarmónica de Chowning',
    domain: 'Acústica Musical / Metalofonía',
    targetConcept: 'Espectros inarmónicos derivados de relaciones irracionales C:M',
    brief:
      'Los instrumentos melódicos tradicionales (violín, flauta) poseen espectros armónicos (múltiplos enteros fn = n·f0). Las campanas y placas metálicas vibran con modos inarmónicos no enteros.',
    instructions:
      'En el modo FM, ajusta el ratio Carrier:Modulator a un valor inarmónico irracional seleccionando el preset "1:√2" (f_c = 220 Hz, f_m ≈ 311.1 Hz) con un índice de modulación β entre 3.0 y 5.0.',
    hint: 'Haz clic en el botón de preset "1:√2 (Campana Inarmónica)" en la consola de parámetros FM.',
    requiredMode: 'fm',
    initialParams: {
      mode: 'fm',
      carrierFreq: 220,
      modulatorFreq: 440,
      modIndex: 1.0,
    },
    evaluateSuccess: (params: SynthParams) => {
      const ratio = params.carrierFreq / params.modulatorFreq;
      const isIrrational = Math.abs(ratio - 1 / 1.4142) < 0.05;
      if (params.mode === 'fm' && isIrrational && params.modIndex >= 3.0) {
        return {
          success: true,
          progressPercentage: 100,
          feedback:
            '¡Espectro inarmónico sintetizado! Las bandas laterales no coinciden con múltiplos armónicos, generando el sonido de campana de bronce.',
        };
      }
      return {
        success: false,
        progressPercentage: isIrrational ? 60 : 20,
        feedback: isIrrational
          ? `Ratio C:M correcto. Ahora eleva el índice β a ≥ 3.0 (actual: ${params.modIndex.toFixed(1)}).`
          : 'Aplica el preset 1:√2 o ajusta fm a ~311 Hz.',
      };
    },
    academicEpilogue:
      'Chowning utilizó exactamente esta propiedad matemática para sintetizar por primera vez campanas orquestales y gongs en una computadora digital en 1973, prescindiendo del costoso banco de cientos de osciladores aditivos que exigía la teoría previa.',
  },
  {
    id: 'ch-moog-self-osc',
    title: 'Desafío V: El Límite Crítico del Moog Ladder (Auto-Oscilación)',
    domain: 'Control y Estabilidad / Circuitos Activos',
    targetConcept: 'Polo en el eje imaginario y bifurcación de Hopf cuando k_res → 4',
    brief:
      'El filtro de 4 polos de Robert Moog contiene una realimentación negativa con ganancia k. Cuando k alcanza 4, los polos del sistema tocan el eje imaginario s = jω, transformando un filtro atenuador en un oscilador senoidal puro autónomo.',
    instructions:
      'En el modo Sustractivo, eleva la Resonancia (Q) a más de 18 (límite de auto-oscilación) y observa cómo el pico espectral domina totalmente la señal.',
    hint: 'Aumenta el fader de Resonancia (Q) hasta que aparezca el aviso de "Auto-oscilación" (Q > 18).',
    requiredMode: 'subtractive',
    initialParams: {
      mode: 'subtractive',
      fundamentalFreq: 130.81,
      subFilterCutoff: 1200,
      subFilterResonance: 4,
    },
    evaluateSuccess: (params: SynthParams) => {
      if (params.mode === 'subtractive' && params.subFilterResonance >= 18) {
        return {
          success: true,
          progressPercentage: 100,
          feedback:
            '¡Bifurcación de auto-oscilación alcanzada! El filtro ha entrado en régimen oscilatorio autónomo, generando una senoide pura a su frecuencia de corte.',
        };
      }
      const p = Math.min(95, (params.subFilterResonance / 18) * 100);
      return {
        success: false,
        progressPercentage: p,
        feedback: `Resonancia actual: Q = ${params.subFilterResonance.toFixed(1)}. Elévala a ≥ 18.`,
      };
    },
    academicEpilogue:
      'En la ingeniería de control, cruzar el eje imaginario representa inestabilidad; pero en la síntesis sonora analógica, esta "inestabilidad" es una herramienta deliberada para afinar el filtro con el teclado y usarlo como una fuente de sonido autónoma.',
  },
];
