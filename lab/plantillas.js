// Chimera · Race Lab — plantillas de escenarios (módulo puro: lo usan la interfaz y las pruebas).
// RECORRIDO-PRUEBA conserva su forma de L0.1 (arcade-lab-0.1 con referencia de pie): es la base de la
// primera prueba real y de su grabación. Las plantillas nuevas usan arcade-lab-0.2.
import { DEFAULT_PARAMS, DEFAULT_PARAMS_02, CURVE_PRESETS, MODEL_VERSION, MODEL_VERSION_01, clone } from './motor.js';
import { TERRENOS } from './terrenos.js';

export const equipo = (preset = 'neutral', n = 4, o = {}) =>
  Array.from({ length: n }, (_, i) => ({ id: 'B' + (i + 1), preset, speed: 0.5, traction: 0.5, curve: clone(CURVE_PRESETS[preset]), ...o }));
// Rasgos de los equipos homogéneos (E02). Las curvas son las del brief; velocidad/tracción acompañan la identidad.
export const EQUIPOS = {
  neutral: () => equipo('neutral'),
  titan: () => equipo('titan', 4, { speed: 0.3, traction: 0.8 }),
  errante: () => equipo('errante', 4, { speed: 0.5, traction: 0.5 }),
  velocista: () => equipo('velocista', 4, { speed: 0.8, traction: 0.3 }),
};

// Cadencias de planificación (las naturales medidas a Mafer: sentada ~80, de pie ~53-55). Solo se usan en
// simulaciones sintéticas y para estimar duraciones; en vivo la cadencia sale del sensor.
const RPM_SENTADA = { 1: 80, 2: 80, 3: 74, 4: 68 };
const RPM_PIE = { 1: 55, 2: 55, 3: 54, 4: 52 };

/** Tramo L0.1 (RECORRIDO-PRUEBA). */
const tramoR = (id, length_m, terrain, o = {}) => ({ id, length_m, grade_pct: 0, terrain, driveFactor: TERRENOS[terrain].driveFactor, rolling_mps2: TERRENOS[terrain].rolling_mps2, rpm: 75, referenceRpm: 100, posture: 'seated', level: 1, standingAllowed: false, ...o });

/**
 * Tramo 0.2. req = postura requerida ('free'|'seated'|'standing'); diff = dificultad técnica; obst = obstáculo.
 * La postura sintética sigue a la requerida (libre → sentada, o de pie si sube ≥ 6 %).
 */
export function tramo(id, terrain, o = {}) {
  const { len, dur, grade = 0, req = 'free', diff = 'regular', obst = 'recta', level = 2, turn, rpm, posture } = o;
  const post = posture ?? (req === 'standing' || (req === 'free' && grade >= 6) ? 'standing' : 'seated');
  const s = {
    id, terrain, driveFactor: TERRENOS[terrain].driveFactor, rolling_mps2: TERRENOS[terrain].rolling_mps2, grade_pct: grade,
    requiredPosture: req, difficulty: diff, obstacle: obst, level,
    rpm: rpm ?? (post === 'standing' ? RPM_PIE[level] : RPM_SENTADA[level]), referenceRpm: 100,
    posture: post, standingAllowed: req !== 'seated',
  };
  if (len != null) s.length_m = len; else s.duration_s = dur;
  if (turn) s.turn = turn;
  return s;
}
const base02 = (id, nombre, descripcion, segments, o = {}) => ({
  id, nombre, plantilla: id, descripcion, modelVersion: MODEL_VERSION, ...(segments[0].length_m != null ? { meta: 'distancia' } : {}),
  params: { ...DEFAULT_PARAMS_02, ...(o.params || {}) }, initialSpeed_mps: 0, beasts: o.beasts || EQUIPOS.neutral(), segments,
});

export const RECORRIDO = {
  id: 'RECORRIDO-PRUEBA', nombre: 'Recorrido de prueba (terrenos y curvas)', plantilla: 'RECORRIDO-PRUEBA', meta: 'distancia', modelVersion: MODEL_VERSION_01,
  params: { ...DEFAULT_PARAMS, climbBonusMax: 0.6 }, // 22-dic: bono de pie 0,4 → 0,6 y referencia de pie 65 rpm (decisiones de Mafer)
  initialSpeed_mps: 0,
  beasts: equipo('neutral'),
  segments: [
    tramoR('salida', 400, 'tierra'),
    tramoR('curva-izq', 200, 'hierba', { turn: 'izquierda' }),
    tramoR('subida', 300, 'tierra', { grade_pct: 6, level: 2, rpm: 60, posture: 'standing', standingAllowed: true }),
    tramoR('arena', 300, 'arena', { level: 3, rpm: 70 }),
    tramoR('bajada', 250, 'tierra', { grade_pct: -6 }),
    tramoR('curva-der', 200, 'hierba', { turn: 'derecha' }),
    tramoR('hielo', 200, 'hielo'),
    tramoR('llegada', 300, 'tierra'),
  ],
};

// A01–A03: el mismo recorrido en 0.2 (referencia de pie 65, bono 0,6) con dos paradas de prueba marcadas.
export const RECORRIDO_02 = base02('RECORRIDO-PRUEBA-02', 'Recorrido de prueba L0.2 (señal, pausa y subida de pie)',
  'A01: en la subida, ponte de pie. A02: en "prueba-senal" pulsa "Cortar cadencia 10 s". A03: en "prueba-pausa" pulsa "Pausa de prueba 20 s".', [
    tramo('salida', 'tierra', { len: 400, level: 1 }),
    tramo('curva-izq', 'hierba', { len: 200, level: 1, turn: 'izquierda', obst: 'curva' }),
    tramo('subida', 'tierra', { len: 300, grade: 6, level: 2, req: 'standing', diff: 'baja', obst: 'colina' }),
    tramo('prueba-senal', 'tierra', { len: 300, level: 1 }),
    tramo('arena', 'arena', { len: 300, level: 3 }),
    tramo('bajada', 'tierra', { len: 250, grade: -6, level: 1, obst: 'bajada' }),
    tramo('prueba-pausa', 'hierba', { len: 200, level: 1 }),
    tramo('hielo', 'hielo', { len: 200, level: 1 }),
    tramo('llegada', 'tierra', { len: 300, level: 2 }),
  ]);

// D03: circuito técnico de 115 s del brief L0.2 (dificultades: propuesta mía, el brief no las fija).
// Con las rectas sentada en "regular" (sin pérdida), ir siempre de pie empata con respetar (experimento D04): por eso
// los tramos de postura sentada llevan dificultad baja (rectas) y media (curva, hielo).
export const TECNICO_D03 = base02('TECNICO-D03', 'Circuito técnico D03 (115 s)', 'Tabla D03 del brief L0.2. Dificultad técnica propuesta: rectas baja; curva, hielo, ondulaciones y colina media; rocas alta.', [
  tramo('t1-recta', 'hierba', { dur: 20, req: 'seated', diff: 'baja', obst: 'recta', level: 2 }),
  tramo('t2-ondulaciones', 'tierra', { dur: 15, req: 'standing', diff: 'media', obst: 'ondulaciones', level: 2 }),
  tramo('t3-curva', 'tierra', { dur: 20, req: 'seated', diff: 'media', obst: 'curva', level: 2, turn: 'izquierda' }),
  tramo('t4-colina', 'hierba', { dur: 20, grade: 8, req: 'standing', diff: 'media', obst: 'colina', level: 3 }),
  tramo('t5-hielo', 'hielo', { dur: 20, grade: -3, req: 'seated', diff: 'media', obst: 'recta', level: 1 }),
  tramo('t6-rocas', 'tierra', { dur: 10, req: 'standing', diff: 'alta', obst: 'rocas', level: 3 }),
  tramo('t7-recta', 'hierba', { dur: 10, req: 'seated', diff: 'baja', obst: 'recta', level: 2 }),
]);

// C04: transiciones de resistencia (60 s por tramo, tierra llana, postura libre).
const tN = (id, level, dur = 60) => tramo(id, 'tierra', { dur, level });
export const NIVELES_C04 = base02('NIVELES-C04', 'Transiciones de nivel C04', 'N1→N2→N3→N2, N2→N4→N1, N3 sostenido y alternancia N2/N3 cada 20 s.', [
  tN('a-N1', 1), tN('a-N2', 2), tN('a-N3', 3), tN('a-N2b', 2),
  tN('b-N2', 2), tN('b-N4', 4), tN('b-N1', 1),
  tN('c-N3', 3, 120),
  ...[2, 3, 2, 3, 2, 3].map((n, i) => tN(`d-${i + 1}-N${n}`, n, 20)),
]);

// F01–F04: recorridos de modalidad (por distancia; la duración estimada usa las cadencias de planificación).
export const F01_FUERZA = base02('F01-FUERZA', 'Circuito de fuerza (~17 min)', 'N3 y N4 en subidas y terrenos pesados, sentada y de pie, con recuperaciones en bajadas.', [
  tramo('calentar', 'tierra', { len: 700, level: 1 }),
  tramo('subida-1', 'tierra', { len: 400, grade: 6, level: 3, req: 'standing', diff: 'baja', obst: 'colina' }),
  tramo('bajada-1', 'tierra', { len: 500, grade: -5, level: 1, obst: 'bajada' }),
  tramo('arena', 'arena', { len: 350, level: 3, req: 'seated', diff: 'baja' }),
  tramo('subida-2', 'hierba', { len: 300, grade: 10, level: 4, req: 'standing', diff: 'media', obst: 'colina' }),
  tramo('recupera-1', 'hierba', { len: 500, level: 2 }),
  tramo('barro', 'barro', { len: 250, level: 3, req: 'seated', diff: 'baja' }),
  tramo('subida-3a', 'tierra', { len: 250, grade: 8, level: 3, req: 'seated', diff: 'regular', obst: 'colina' }),
  tramo('subida-3b', 'tierra', { len: 250, grade: 8, level: 4, req: 'standing', diff: 'media', obst: 'colina' }),
  tramo('bajada-2', 'tierra', { len: 700, grade: -6, level: 1, obst: 'bajada' }),
  tramo('raices', 'tierra', { len: 200, level: 3, req: 'standing', diff: 'media', obst: 'raices' }),
  tramo('recupera-2', 'hierba', { len: 450, level: 2 }),
  tramo('subida-final', 'tierra', { len: 250, grade: 12, level: 4, req: 'standing', diff: 'media', obst: 'colina' }),
  tramo('llegada', 'tierra', { len: 500, level: 2 }),
]);
export const F02_VELOCIDAD = base02('F02-VELOCIDAD', 'Circuito de velocidad (~15 min)', 'Superficies regulares, rectas de aceleración a cadencia alta y recuperaciones.', [
  tramo('salida', 'tierra', { len: 500, level: 1 }),
  ...[1, 2, 3, 4, 5].flatMap((i) => [
    tramo(`recta-${i}`, i % 2 ? 'tierra' : 'hierba', { len: 400, level: 2, rpm: 95, obst: 'recta' }),
    tramo(`curva-${i}`, 'tierra', { len: 100, level: 2, req: 'seated', diff: 'baja', obst: 'curva', turn: i % 2 ? 'derecha' : 'izquierda' }),
    tramo(`recupera-${i}`, 'tierra', { len: 220, level: 1, rpm: 70 }),
  ]),
  tramo('sprint', 'tierra', { len: 300, level: 2, rpm: 100 }),
  tramo('llegada', 'hierba', { len: 250, level: 1, rpm: 70 }),
]);
export const F03_RESISTENCIA = base02('F03-RESISTENCIA', 'Circuito de resistencia (~25 min)', 'Tramos largos y sostenidos en N2–N3, pendientes suaves y pocas transiciones.', [
  tramo('salida', 'tierra', { len: 600, level: 1 }),
  tramo('pradera', 'hierba', { len: 1000, level: 2 }),
  tramo('falso-llano', 'tierra', { len: 900, grade: 3, level: 3 }),
  tramo('meseta', 'tierra', { len: 1000, level: 2 }),
  tramo('ladera', 'hierba', { len: 700, grade: 4, level: 3, req: 'seated', diff: 'regular' }),
  tramo('descenso', 'tierra', { len: 700, grade: -4, level: 1, obst: 'bajada' }),
  tramo('valle', 'tierra', { len: 1000, level: 2 }),
  tramo('arenal', 'arena', { len: 400, level: 3 }),
  tramo('regreso', 'hierba', { len: 800, level: 2 }),
  tramo('llegada', 'tierra', { len: 500, level: 2 }),
]);
const T = (id, terrain, len, req, diff, obst, o = {}) => tramo(id, terrain, { len, req, diff, obst, ...o });
export const F04_TECNICO = base02('F04-TECNICO', 'Circuito técnico (~12 min)', 'Alternancias frecuentes de postura con aviso, obstáculos, curvas y superficies variadas; postura, pendiente y nivel combinados de forma independiente.', [
  T('salida', 'tierra', 400, 'free', 'regular', 'recta', { level: 1 }),
  T('ondulaciones-1', 'tierra', 150, 'standing', 'media', 'ondulaciones'),
  T('curva-1', 'hierba', 150, 'seated', 'baja', 'curva', { turn: 'izquierda' }),
  T('raices-1', 'hierba', 120, 'standing', 'media', 'raices', { level: 3 }),
  T('recta-1', 'tierra', 250, 'seated', 'regular', 'recta'),
  T('rocas-1', 'tierra', 100, 'standing', 'alta', 'rocas', { level: 3 }),
  T('bajada-curva', 'tierra', 200, 'seated', 'media', 'curva', { grade: -5, level: 1, turn: 'derecha' }),
  T('subida-sentada', 'hierba', 200, 'seated', 'baja', 'colina', { grade: 5, level: 3 }),
  T('subida-pie', 'tierra', 150, 'standing', 'media', 'colina', { grade: 9, level: 3 }),
  T('hielo', 'hielo', 200, 'seated', 'media', 'recta', { level: 1 }),
  T('ondulaciones-2', 'arena', 120, 'standing', 'media', 'ondulaciones', { level: 3 }),
  T('recta-2', 'tierra', 300, 'free', 'regular', 'recta'),
  T('curva-2', 'tierra', 150, 'seated', 'baja', 'curva', { turn: 'izquierda' }),
  T('rocas-2', 'tierra', 100, 'standing', 'alta', 'rocas', { level: 4 }),
  T('barro', 'barro', 150, 'seated', 'media', 'recta', { level: 2 }),
  T('raices-2', 'hierba', 120, 'standing', 'media', 'raices'),
  T('bajada-pie', 'tierra', 200, 'standing', 'baja', 'ondulaciones', { grade: -4, level: 1 }),
  T('curva-3', 'hierba', 150, 'seated', 'baja', 'curva', { turn: 'derecha' }),
  T('subida-rocas', 'tierra', 120, 'standing', 'alta', 'rocas', { grade: 6, level: 4 }),
  T('llegada', 'tierra', 400, 'free', 'regular', 'recta'),
]);

export const PLANTILLAS_02 = [RECORRIDO_02, TECNICO_D03, NIVELES_C04, F01_FUERZA, F02_VELOCIDAD, F03_RESISTENCIA, F04_TECNICO];

/** Configuraciones B01 (referencia sentada siempre 100 por tramo). */
export const CONFIGS_B01 = [
  { id: 'original', nombre: 'Original', params: { standingReferenceRpm: 100, climbBonusMax: 0.4 } },
  { id: 'bono', nombre: 'Bono ampliado', params: { standingReferenceRpm: 100, climbBonusMax: 0.6 } },
  { id: 'ref', nombre: 'Referencia diferenciada', params: { standingReferenceRpm: 65, climbBonusMax: 0.4 } },
  { id: 'combinado', nombre: 'Modelo combinado', params: { standingReferenceRpm: 65, climbBonusMax: 0.6 } },
];
/** Juegos de variantes listos para la matriz A/B de la interfaz. */
export const VARIANTES = {
  B01: { nombre: 'B01 · referencia de pie y bono', configs: CONFIGS_B01 },
  B03: { nombre: 'B03 · curvas con referencia de postura o de tramo', configs: [
    { id: 'curva-postura', nombre: 'Curvas con cadencia relativa a la postura', params: { curveReference: 'postura' } },
    { id: 'curva-tramo', nombre: 'Curvas con la referencia del tramo', params: { curveReference: 'tramo' } },
  ] },
  C02: { nombre: 'C02 · efecto del nivel', configs: [
    { id: 'niveles-control', nombre: 'Control: el nivel no cuenta', params: { levelN1: 1, levelN2: 1, levelN3: 1, levelN4: 1 } },
    { id: 'niveles-hipotesis', nombre: 'Hipótesis 0,85 / 1 / 1,15 / 1,3', params: { levelN1: 0.85, levelN2: 1, levelN3: 1.15, levelN4: 1.3 } },
    { id: 'niveles-fuerte', nombre: 'Hipótesis fuerte 0,7 / 1 / 1,3 / 1,6', params: { levelN1: 0.7, levelN2: 1, levelN3: 1.3, levelN4: 1.6 } },
  ] },
  D01: { nombre: 'D01 · efectividad técnica', configs: [
    { id: 'tecnica-off', nombre: 'Sin efectividad técnica', params: { techPenaltyBaja: 0, techPenaltyMedia: 0, techPenaltyAlta: 0 } },
    { id: 'tecnica-15-35-55', nombre: 'Pérdidas 15 / 35 / 55 %', params: { techPenaltyBaja: 0.15, techPenaltyMedia: 0.35, techPenaltyAlta: 0.55 } },
  ] },
  SUBIDA: { nombre: 'Tope de velocidad en subida (variante 24-dic)', configs: [
    { id: 'sin-tope', nombre: 'Sin tope (modelo 0.2)', params: { climbMaxRatio: 0 } },
    { id: 'tope-90', nombre: 'Tope 90 % del llano', params: { climbMaxRatio: 0.9 } },
    { id: 'tope-85', nombre: 'Tope 85 % del llano', params: { climbMaxRatio: 0.85 } },
  ] },
  D02: { nombre: 'D02 · tolerancia 1, 2 y 3 s', configs: [1, 2, 3].map((t) => ({ id: `tolerancia-${t}s`, nombre: `Tolerancia ${t} s`, params: { techTolerance_s: t } })) },
};
/** Pasa un escenario 0.1 a 0.2 sin cambiar sus resultados: niveles, técnica y alcance de la referencia de pie en control. */
export function a02Neutro(esc) {
  const e = clone(esc);
  e.modelVersion = MODEL_VERSION;
  e.params = { ...DEFAULT_PARAMS_02, standingReferenceRpm: undefined, ...e.params, standingRefScope: 'permitido', curveReference: 'postura',
    levelN1: 1, levelN2: 1, levelN3: 1, levelN4: 1, techPenaltyBaja: 0, techPenaltyMedia: 0, techPenaltyAlta: 0, agilityMitigation: 0 };
  if (e.params.standingReferenceRpm === undefined) e.params.standingReferenceRpm = 100; // sin referencia propia = la del tramo (100)
  return e;
}
/** Aplica una configuración a un escenario (lo pasa a 0.2 si hace falta, con los valores por defecto de 0.2). */
export function aplicarConfig(esc, cfg) {
  let e = clone(esc);
  if (e.modelVersion !== MODEL_VERSION) e = a02Neutro(e);
  Object.assign(e.params, cfg.params);
  e.id = `${esc.id}·${cfg.id}`; e.nombre = `${esc.nombre || esc.id} · ${cfg.nombre}`; delete e.plantilla;
  return e;
}
