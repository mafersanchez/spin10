// Race Lab L0.2 · experimentos sintéticos y con grabación real.
// Uso: node tests/experimentos-L02.mjs [ruta-grabacion.json]
// Sin grabación se ejecutan solo los experimentos sintéticos. La grabación no se guarda en el repositorio
// (contiene pulso); el informe solo incluye agregados de cadencia, postura y física.
import fs from 'node:fs';
import * as M from '../lab/motor.js';
import * as P from '../lab/plantillas.js';
import * as X from '../lab/experimentos.js';
import { TERRENOS } from '../lab/terrenos.js';

const rutaG = process.argv[2];
const G = rutaG && fs.existsSync(rutaG) ? JSON.parse(fs.readFileSync(rutaG)) : null;
const dir = new URL('../docs/race-lab/evidencia-L0.2/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });

const f1 = (v, d = 1) => (v == null || !Number.isFinite(v) ? '—' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ','));
const sec = [];
const tabla = (cols, filas) => `| ${cols.join(' | ')} |\n|${cols.map(() => '---').join('|')}|\n${filas.map((f) => `| ${f.join(' | ')} |`).join('\n')}\n`;
const add = (id, titulo, tipo, cuerpo) => sec.push({ id, titulo, tipo, cuerpo });
const conP = (esc, params) => ({ ...M.clone(esc), params: { ...esc.params, ...params } });
const N = (n) => `N${n}`;
const datos = {};

/* -------- A05 · calidad de señales de la sesión 1 -------- */
if (G) {
  const rep = M.simularGrabacion(G.escenarios[0], G);
  const a = X.analizarGrabacion(G, rep.resultado);
  datos.A05 = a;
  add('A05', 'Calidad de señales de la sesión 1 (21-dic)', 'grabación real', `
${tabla(['Medida', 'Valor'], [
    ['Muestras grabadas', String(a.muestras)],
    ['Duración de la grabación', `${f1(a.duracion_s)} s (${Math.floor(a.duracion_s / 60)}:${String(Math.round(a.duracion_s % 60)).padStart(2, '0')})`],
    ['Frecuencia nominal / efectiva', `${a.hzNominal} Hz / ${f1(a.hzEfectivo, 2)} Hz`],
    ['Intervalo entre muestras p10 / p50 / p90 / máx', `${a.intervalo_ms.p10} / ${a.intervalo_ms.p50} / ${a.intervalo_ms.p90} / ${a.intervalo_ms.max} ms`],
    ['Pasos de física (reloj de pared ÷ 0,1 s)', String(a.pasosFisica)],
    ['Tiempo de pared / de carrera / activo', `${f1(a.tiempos.pared_s)} / ${f1(a.tiempos.carrera_s)} / ${f1(a.tiempos.activa_s)} s`],
    ['Pausa / sin señal', `${f1(a.tiempos.pausa_s)} / ${f1(a.tiempos.contingencia_s)} s`],
    ['Rachas de postura indeterminada', `${a.postura.indeterminadas} (total ${f1(a.postura.indeterminada_s)} s, p90 ${f1(a.postura.indeterminadaP90_s, 2)} s, máx ${f1(a.postura.indeterminadaMax_s, 2)} s)`],
    ['Cambios sentada ↔ de pie', `${a.postura.transiciones} (hueco indeterminado p50 ${f1(a.postura.huecoTransicionP50_s, 2)} s, máx ${f1(a.postura.huecoTransicionMax_s, 2)} s)`],
    ['Rebotes de clasificación (< 1 s y vuelve)', String(a.postura.rebotes)],
    ['Confianza de postura p10 / p50', `${f1(a.postura.confianza.p10, 2)} / ${f1(a.postura.confianza.p50, 2)}`],
    ['Cadencia sin señal', a.cadencia.sinSenal.map((r) => `${f1(r.dur_s, 2)} s en ${f1(r.desde_s)} s`).join(', ') || 'ninguna'],
    ['Cadencia 0 válida (dejó de pedalear)', `${a.cadencia.ceros} rachas, ${f1(a.cadencia.ceros_s)} s`],
    ['Giro marcado estando de pie (sin curvas de pie en la sesión)', `${a.giroDePie.muestras} de ${a.giroDePie.muestrasDePie} muestras de pie (${f1((a.giroDePie.muestras / Math.max(1, a.giroDePie.muestrasDePie)) * 100, 0)} %): falsos giros`],
    ['Velocidad de rueda en 0 más de 10 s', a.rueda.cerosLargos.map((r) => `${f1(r.dur_s)} s desde ${f1(r.desde_s)} s`).join(', ') || 'ninguna'],
  ])}`);
}

/* -------- A01 / B01 · referencia de pie y bono en la subida -------- */
{
  // Ventaja de ponerse de pie en una subida, con la diferencia natural de cadencia (sentada 80, de pie 53).
  const filas = [];
  for (const g of [5, 6, 10, 15, 20]) for (const cfg of P.CONFIGS_B01) {
    const seg = P.tramo('s', 'tierra', { len: 300, grade: g, req: 'free', level: 2 });
    const e = P.aplicarConfig({ ...P.RECORRIDO_02, segments: [seg] }, cfg);
    const sent = X.ensayoTramo({ ...e, segments: [{ ...seg, posture: 'seated', rpm: 80 }] }, { v0: 4 });
    const pie = X.ensayoTramo({ ...e, segments: [{ ...seg, posture: 'standing', rpm: 53 }] }, { v0: 4 });
    filas.push([`${g} %`, cfg.nombre, f1(sent.vEstable_kmh), f1(pie.vEstable_kmh), sent.completo ? f1(sent.tiempo_s) : 'atascada', pie.completo ? f1(pie.tiempo_s) : 'atascada',
      sent.completo && pie.completo ? `${f1(((sent.tiempo_s - pie.tiempo_s) / sent.tiempo_s) * 100)} %` : '—']);
  }
  add('A01-B01', 'Ventaja de ponerse de pie en subida (tierra, 300 m, entrada a 4 m/s, sentada 80 rpm vs de pie 53 rpm)', 'sintética',
    tabla(['Pendiente', 'Configuración', 'V estable sentada (km/h)', 'V estable de pie (km/h)', 'Tiempo sentada (s)', 'Tiempo de pie (s)', 'Ahorro de pie'], filas));
}
if (G) {
  // B01 sobre la grabación real: recorrido completo y comparación causal por tramo.
  const base = P.a02Neutro(G.escenarios[0]);
  const filas = [], causal = [];
  const orig = P.aplicarConfig(base, P.CONFIGS_B01[0]);
  for (const cfg of P.CONFIGS_B01) {
    const e = P.aplicarConfig(base, cfg);
    const r = M.simularGrabacion(e, G).resultado, sub = r.segments.find((s) => s.id === 'subida');
    filas.push([cfg.nombre, f1(r.summary.time_s), f1(sub.time_s), f1(sub.meanSpeed_mps * 3.6), f1(sub.postureMultiplier, 3)]);
    const c = X.compararPorTramo(orig, e, G).tramos.find((t) => t.id === 'subida');
    causal.push([cfg.nombre, f1(c.a.time_s), f1(c.b.time_s), f1(c.deltaTime_s)]);
  }
  datos.B01grab = filas;
  add('A01-B01-grab', 'B01 con la grabación real de la sesión 1 (RECORRIDO-PRUEBA)', 'grabación real', `Recorrido completo (cada configuración entra a cada tramo en otro momento):

${tabla(['Configuración', 'Recorrido (s)', 'Subida (s)', 'Subida (km/h)', 'Multiplicador medio de pie'], filas)}
Comparación causal solo en la subida (misma velocidad de entrada y mismas muestras desde el mismo instante):

${tabla(['Configuración', 'Original (s)', 'Configuración (s)', 'Δ (s)'], causal)}`);
}

/* -------- B02 · matriz de pendientes -------- */
{
  const filas = [];
  const e0 = P.RECORRIDO_02;
  for (const ter of ['tierra', 'hierba', 'arena', 'barro', 'hielo']) for (const g of [0, 5, 10, 15, 20]) {
    const seg = P.tramo('s', ter, { len: 200, grade: g, req: 'free', level: 2 });
    const e = { ...M.clone(e0), segments: [seg] };
    const minS = M.rpmMinimaParaAvanzar(e.params, e.beasts, seg, 'seated', { v02: true });
    const minP = M.rpmMinimaParaAvanzar(e.params, e.beasts, seg, 'standing', { v02: true });
    const sent = X.ensayoTramo({ ...e, segments: [{ ...seg, posture: 'seated', rpm: 80 }] }, { largo_m: 200 });
    const pie = X.ensayoTramo({ ...e, segments: [{ ...seg, posture: 'standing', rpm: 53 }] }, { largo_m: 200 });
    filas.push([TERRENOS[ter].nombre, `${g} %`, minS == null ? 'imposible' : `${Math.ceil(minS)}`, minP == null ? 'imposible' : `${Math.ceil(minP)}`,
      f1(sent.vEstable_kmh), f1(pie.vEstable_kmh), sent.completo ? f1(sent.t90_s) : 'atascada', pie.completo ? f1(pie.t90_s) : 'atascada',
      sent.completo ? f1(sent.tiempo_s) : '—', pie.completo ? f1(pie.tiempo_s) : '—']);
  }
  add('B02', 'Matriz de pendientes (modelo combinado 0.2, N2, equipo neutral, arranque desde parado, 200 m; sentada 80 rpm, de pie 53 rpm)', 'sintética',
    `${tabla(['Superficie', 'Pendiente', 'Mín. sentada (rpm)', 'Mín. de pie (rpm)', 'V estable sentada (km/h)', 'V estable de pie (km/h)', 'Recupera 90 % sentada (s)', 'Recupera 90 % de pie (s)', '200 m sentada (s)', '200 m de pie (s)'], filas)}
La cadencia mínima es un resultado de la física, no una instrucción para la jugadora. "Recupera 90 %" = segundos desde parado hasta el 90 % de la velocidad estable.`);
}

/* -------- B03 · normalización vs especialización -------- */
{
  const filas = [];
  for (const sp of ['titan', 'errante', 'velocista']) for (const [post, rpm] of [['seated', 80], ['standing', 53]]) for (const g of [0, 10]) {
    const seg = P.tramo('s', 'tierra', { len: 300, grade: g, req: 'free', level: 2, posture: post, rpm });
    const r = {};
    for (const mode of ['postura', 'tramo']) {
      const e = { ...M.clone(P.RECORRIDO_02), params: { ...P.RECORRIDO_02.params, curveReference: mode }, beasts: P.EQUIPOS[sp](), segments: [seg] };
      const f = M.factores(e.params, e.beasts, seg, rpm, post, { v02: true, L: 1, E: 1 });
      r[mode] = { rc: f.rCurva, team: f.teamResponse, v: X.velocidadEstable(e.params, e.beasts, seg, rpm, post, { v02: true, L: 1, E: 1 }) * 3.6 };
    }
    filas.push([sp, post === 'seated' ? 'sentada 80' : 'de pie 53', `${g} %`, f1(r.postura.rc, 2), f1(r.postura.team, 3), f1(r.postura.v), f1(r.tramo.rc, 2), f1(r.tramo.team, 3), f1(r.tramo.v)]);
  }
  add('B03', 'Curvas de especie con cadencia relativa a la postura (H1) o a la referencia del tramo (H2)', 'sintética',
    `${tabla(['Especie', 'Postura', 'Pendiente', 'H1 r curva', 'H1 respuesta', 'H1 V estable (km/h)', 'H2 r curva', 'H2 respuesta', 'H2 V estable (km/h)'], filas)}
En ambas hipótesis la propulsión usa la cadencia relativa a la postura (53/65 = 0,82); solo cambia el punto donde se lee la curva de cada especie.`);
}

/* -------- C03 · aislamiento de niveles -------- */
{
  const filas = [];
  const casos = [
    ['Base: tierra 0 %, neutral, 75 rpm sentada', {}],
    ['Pendiente 8 %', { grade: 8 }], ['Arena', { ter: 'arena' }], ['Titanes', { sp: 'titan' }], ['Velocistas', { sp: 'velocista' }],
    ['Cadencia 60', { rpm: 60 }], ['Cadencia 95', { rpm: 95 }], ['De pie 53 en 8 %', { grade: 8, post: 'standing', rpm: 53 }],
  ];
  for (const [nombre, o] of casos) {
    const v = [];
    for (const n of [1, 2, 3, 4]) {
      const seg = P.tramo('s', o.ter || 'tierra', { len: 300, grade: o.grade || 0, level: n, posture: o.post || 'seated', rpm: o.rpm || 75 });
      const e = { ...M.clone(P.RECORRIDO_02), beasts: P.EQUIPOS[o.sp || 'neutral'](), segments: [seg] };
      v.push(X.velocidadEstable(e.params, e.beasts, seg, seg.rpm, seg.posture, { v02: true, L: M.factorNivel(e.params, seg, null, 0), E: 1 }) * 3.6);
    }
    filas.push([nombre, ...v.map((x) => f1(x)), `${f1(((v[3] - v[0]) / Math.max(v[0], 0.01)) * 100, 0)} %`]);
  }
  // cadencia natural que baja con la resistencia
  const nat = [80, 80, 74, 68].map((rpm, i) => { const seg = P.tramo('s', 'tierra', { len: 300, level: i + 1, rpm }); return X.velocidadEstable(P.RECORRIDO_02.params, P.RECORRIDO_02.beasts, seg, rpm, 'seated', { v02: true, L: M.factorNivel(P.RECORRIDO_02.params, seg, null, 0), E: 1 }) * 3.6; });
  filas.push(['Cadencia natural por nivel (80/80/74/68)', ...nat.map((x) => f1(x)), `${f1(((nat[3] - nat[0]) / nat[0]) * 100, 0)} %`]);
  add('C03', 'Velocidad estable por nivel requerido (hipótesis 0,85 / 1 / 1,15 / 1,3; km/h)', 'sintética', tabla(['Caso', 'N1', 'N2', 'N3', 'N4', 'N4 vs N1'], filas));
}

/* -------- C04 · transiciones de nivel -------- */
{
  const filas = [];
  for (const [nombre, params] of [['Control (niveles sin efecto)', { levelN1: 1, levelN2: 1, levelN3: 1, levelN4: 1 }], ['Hipótesis, rampa 0 s', { levelRamp_s: 0 }], ['Hipótesis, rampa 3 s', { levelRamp_s: 3 }]]) {
    const e = conP(P.NIVELES_C04, params);
    const r = M.simular(e).resultado;
    let maxJ = 0, maxDv = 0;
    for (let k = 1; k < r.trace.length; k++) { maxJ = Math.max(maxJ, Math.abs(r.trace[k].propulsion_mps2 - r.trace[k - 1].propulsion_mps2)); maxDv = Math.max(maxDv, Math.abs(r.trace[k].speed_mps - r.trace[k - 1].speed_mps) * 3.6); }
    filas.push([nombre, f1(r.summary.distance_m, 0), f1(maxJ, 3), f1(maxDv, 2), ...['a-N3', 'b-N4', 'b-N1'].map((id) => { const s = r.segments.find((x) => x.id === id); return `${f1(s.startSpeed_mps * 3.6)}→${f1(s.endSpeed_mps * 3.6)}`; })]);
  }
  add('C04', 'Transiciones N1→N2→N3→N2, N2→N4→N1, N3 sostenido y alternancia N2/N3 (cadencia de planificación por nivel)', 'sintética',
    `${tabla(['Configuración', 'Distancia (m)', 'Salto máx. de propulsión entre pasos (m/s²)', 'Cambio máx. de velocidad en un paso (km/h)', 'a-N3 (km/h)', 'b-N4 (km/h)', 'b-N1 (km/h)'], filas)}
La velocidad es continua en todos los casos: el nivel cambia la propulsión, no la velocidad. Con rampa de 3 s el salto de fuerza al cambiar de nivel se reparte en 30 pasos; el cambio de cadencia de la jugadora sigue siendo instantáneo en esta simulación.`);
}

/* -------- D04 · estrategias de postura en el circuito técnico -------- */
const estrategias = [['Siempre sentada', 'sentada'], ['Siempre de pie', 'de-pie'], ['Respeta las posturas', 'respetar'], ['Transiciones 3 s tarde', 'tardia']];
function correrD04(esc, rpm, retraso_s = 3) {
  return estrategias.map(([nombre, est]) => {
    const r = M.simularPolitica(esc, X.politicaPostura(est, { rpm, retraso_s })).resultado;
    return { nombre, r, s: r.summary, t: r.summary.tech };
  });
}
const filaD04 = ({ nombre, s, t }, ref) => [nombre, f1(s.distance_m, 1), `${f1(((s.distance_m - ref) / ref) * 100)} %`, f1(t.correctPct, 0) + ' %', f1(t.meanLoss * 100) + ' %', f1(t.wrong_s), `${t.transitionsOk}/${t.transitions}`, f1(t.meanReaction_s, 1)];
const colsD04 = ['Estrategia', 'Distancia en 115 s (m)', 'vs respetar', 'Postura correcta', 'Pérdida media', 'Fuera de postura (s)', 'Transiciones a tiempo', 'Reacción media (s)'];
{
  const out = [];
  for (const [titulo, rpm] of [['Cadencia natural (sentada 80, de pie 53)', { seated: 80, standing: 53 }], ['Misma cadencia absoluta (70 y 70)', { seated: 70, standing: 70 }]]) {
    const R = correrD04(P.TECNICO_D03, rpm), ref = R[2].s.distance_m;
    out.push(`**${titulo}**\n\n${tabla(colsD04, R.map((x) => filaD04(x, ref)))}`);
    datos['D04-' + titulo] = R.map((x) => ({ nombre: x.nombre, distancia: x.s.distance_m, tech: x.t }));
  }
  // Variante a: tramos de postura sentada fáciles (rectas regular = sin pérdida, curva y hielo baja)
  const D03a = { ...M.clone(P.TECNICO_D03), id: 'TECNICO-D03-a', segments: P.TECNICO_D03.segments.map((s) => (s.requiredPosture === 'seated' ? { ...s, difficulty: s.obstacle === 'recta' && s.terrain === 'hierba' ? 'regular' : 'baja' } : s)) };
  if (G) {
    const series = X.seriesDeGrabacion(G);
    const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], prom = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    datos.series = { seated: { n: series.seated.length, mediana: med(series.seated), media: prom(series.seated) }, standing: { n: series.standing.length, mediana: med(series.standing), media: prom(series.standing) } };
    const R = correrD04(P.TECNICO_D03, X.rpmDeSeries(series)), ref = R[2].s.distance_m;
    out.push(`**Cadencia real de la sesión 1 (sus muestras sentada y de pie, en orden; sentada media ${f1(datos.series.seated.media)} rpm, de pie media ${f1(datos.series.standing.media)} rpm)**\n\n${tabla(colsD04, R.map((x) => filaD04(x, ref)))}`);
    const ref72 = Math.round((100 * datos.series.standing.media) / datos.series.seated.media);
    datos.refPieCalibrada = ref72;
    const Rc = correrD04(conP(P.TECNICO_D03, { standingReferenceRpm: ref72 }), X.rpmDeSeries(X.seriesDeGrabacion(G))), refc = Rc[2].s.distance_m;
    out.push(`**Cadencia real con referencia de pie calibrada a sus medias (100 × ${f1(datos.series.standing.media)} / ${f1(datos.series.seated.media)} = ${ref72} rpm)**\n\n${tabla(colsD04, Rc.map((x) => filaD04(x, refc)))}`);
    const Rb = correrD04(D03a, X.rpmDeSeries(X.seriesDeGrabacion(G))), refb = Rb[2].s.distance_m;
    out.push(`**Variante D03-a con cadencia real: tramos de postura sentada un grado más fáciles (rectas regular, curva y hielo baja)**\n\n${tabla(colsD04, Rb.map((x) => filaD04(x, refb)))}`);
  }
  {
    const Rb = correrD04(D03a, { seated: 80, standing: 53 }), refb = Rb[2].s.distance_m;
    out.push(`**Variante D03-a con cadencia natural (80 / 53)**\n\n${tabla(colsD04, Rb.map((x) => filaD04(x, refb)))}`);
  }
  add('D04', 'Estrategias en el circuito técnico D03 (tolerancia 2 s, pérdidas 15/35/55 %; tramos sentada: rectas baja, curva y hielo media)', G ? 'sintética + cadencia real' : 'sintética', out.join('\n'));
}
{
  // D02 · tolerancia 1, 2, 3 s frente a distintos retrasos de transición
  const filas = [];
  for (const tol of [1, 2, 3]) {
    const fila = [`${tol} s`];
    for (const retraso of [0.5, 1.5, 2.5, 3.5]) {
      const e = conP(P.TECNICO_D03, { techTolerance_s: tol });
      const r = M.simularPolitica(e, X.politicaPostura('tardia', { retraso_s: retraso })).resultado;
      const ref = M.simularPolitica(e, X.politicaPostura('respetar')).resultado;
      fila.push(`${f1(((r.summary.distance_m - ref.summary.distance_m) / ref.summary.distance_m) * 100)} %`);
    }
    filas.push(fila);
  }
  add('D02', 'Tolerancia: pérdida de distancia frente a respetar a tiempo, según el retraso al cambiar de postura (D03)', 'sintética',
    `${tabla(['Tolerancia', 'Retraso 0,5 s', 'Retraso 1,5 s', 'Retraso 2,5 s', 'Retraso 3,5 s'], filas)}
${datos.A05 ? `En la sesión 1, el hueco indeterminado al cambiar de postura fue de ${f1(datos.A05.postura.huecoTransicionP50_s, 2)} s de mediana (máx. ${f1(datos.A05.postura.huecoTransicionMax_s, 2)} s); la cámara retiene la última postura ${P.RECORRIDO_02.params.techHold_s} s.` : ''}`);
}

/* -------- E01 · superficies con entradas iguales -------- */
{
  const filas = [];
  for (const ter of ['tierra', 'hierba', 'arena', 'barro', 'hielo', 'nieve']) {
    const seg = P.tramo('s', ter, { len: 300, level: 2, posture: 'seated', rpm: 80 });
    const e = { ...M.clone(P.RECORRIDO_02), segments: [seg] };
    const a = X.ensayoTramo(e, { largo_m: 300 });
    const sub = X.ensayoTramo({ ...e, segments: [{ ...seg, grade_pct: 8, posture: 'standing', rpm: 53 }] }, { largo_m: 300 });
    filas.push([TERRENOS[ter].nombre, f1(TERRENOS[ter].driveFactor, 2), f1(TERRENOS[ter].rolling_mps2, 2), f1(a.vEstable_kmh), f1(a.t90_s), f1(a.tiempo_s), sub.completo ? f1(sub.vEstable_kmh) : 'atascada']);
  }
  add('E01', 'Superficies con la misma entrada (sentada 80 rpm, N2, neutral, desde parado, 300 m)', 'sintética',
    `${tabla(['Superficie', 'Agarre', 'Rodadura (m/s²)', 'V estable (km/h)', 'Llega al 90 % (s)', '300 m (s)', 'Subida 8 % de pie 53 rpm (km/h)'], filas)}`);
}

/* -------- E02 · especialización de equipos -------- */
{
  const circuitos = [
    ['Llano (tierra 600 m)', { ...P.RECORRIDO_02, meta: 'distancia', segments: [P.tramo('llano', 'tierra', { len: 600, level: 2 })] }, 'respetar'],
    ['Ascenso (tierra 8 %, 400 m, de pie)', { ...P.RECORRIDO_02, meta: 'distancia', segments: [P.tramo('sube', 'tierra', { len: 400, grade: 8, level: 3, req: 'standing', diff: 'baja' })] }, 'respetar'],
    ['Alta resistencia (arena + barro)', { ...P.RECORRIDO_02, meta: 'distancia', segments: [P.tramo('arena', 'arena', { len: 300, level: 3 }), P.tramo('barro', 'barro', { len: 300, level: 3 })] }, 'respetar'],
    ['Alternancia de postura (D03)', P.TECNICO_D03, 'respetar'],
    ['Mixto (F04 técnico)', P.F04_TECNICO, 'respetar'],
    ['Mixto con referencia de pie = 100', { ...P.F04_TECNICO, params: { ...P.F04_TECNICO.params, standingReferenceRpm: 100 } }, 'respetar'],
  ];
  const filas = [];
  for (const hip of ['postura', 'tramo']) for (const [nombre, esc, est] of circuitos) {
    const v = {};
    for (const sp of ['titan', 'errante', 'velocista']) {
      const r = M.simularPolitica({ ...M.clone(esc), params: { ...esc.params, curveReference: hip }, beasts: P.EQUIPOS[sp]() }, X.politicaPostura(est), { traza: false, maxWall_s: 1800 }).resultado;
      v[sp] = M.esDistancia(esc) ? (r.summary.completed ? r.summary.time_s : Infinity) : r.summary.distance_m;
    }
    const mejor = M.esDistancia(esc) ? Object.entries(v).sort((a, b) => a[1] - b[1])[0][0] : Object.entries(v).sort((a, b) => b[1] - a[1])[0][0];
    const c = (x) => (x === Infinity ? 'atascados' : f1(x));
    filas.push([hip === 'postura' ? 'H1' : 'H2', nombre, M.esDistancia(esc) ? 'tiempo (s)' : 'distancia (m)', c(v.titan), c(v.errante), c(v.velocista), mejor]);
  }
  add('E02', 'Equipos homogéneos (titán: curva titán, vel 0,3, tracción 0,8 · errante: 0,5/0,5 · velocista: 0,8/0,3), respetando posturas', 'sintética',
    `${tabla(['Hipótesis B03', 'Circuito', 'Medida', 'Titanes', 'Errantes', 'Velocistas', 'Mejor'], filas)}\nH1: curvas con cadencia relativa a la postura. H2: curvas con la referencia del tramo (100 rpm). Cadencias: sentada 80, de pie 53 (natural).`);
}

/* -------- E03 · agilidad (hipótesis opcional) -------- */
{
  const filas = [];
  for (const mit of [0, 0.5]) {
    const fila = [mit ? `Agilidad evita hasta 50 % de la pérdida` : 'Sin hipótesis de agilidad'];
    for (const ag of [0.2, 0.5, 0.8]) {
      const e = { ...conP(P.TECNICO_D03, { agilityMitigation: mit }), beasts: P.equipo('neutral', 4, { agility: ag }) };
      const r = M.simularPolitica(e, X.politicaPostura('tardia', { retraso_s: 3 })).resultado;
      fila.push(`${f1(r.summary.distance_m)} m (pérdida ${f1(r.summary.tech.meanLoss * 100)} %)`);
    }
    filas.push(fila);
  }
  add('E03', 'Agilidad con transiciones 3 s tarde en D03 (resto de atributos iguales)', 'sintética', tabla(['Configuración', 'Agilidad 0,2', 'Agilidad 0,5', 'Agilidad 0,8'], filas));
}

/* -------- A02 / A03 · contingencia y pausa sintéticas -------- */
{
  const esc = P.RECORRIDO_02;
  const pol = (corte) => (c, t) => ({ rpm: 80, postura: 'seated', ...(t >= 60 && t < 70 && corte === 'senal' ? { rpm: null, rpmEstado: 'desconectada' } : {}), ...(t >= 60 && t < 80 && corte === 'pausa' ? { pausa: true } : {}) });
  const filas = [];
  const base = M.simularPolitica(esc, pol(null)).resultado;
  for (const [nombre, tipo] of [['Sin cortes', null], ['Cadencia desconectada 10 s (t = 60 s)', 'senal'], ['Pausa 20 s (t = 60 s)', 'pausa']]) {
    const r = M.simularPolitica(esc, pol(tipo)).resultado, s = r.summary;
    const tr = r.trace, i = tr.findIndex((p) => p.wall_s > 60);
    const antes = tr[i - 1], despues = tr.find((p) => p.wall_s > (tipo === 'pausa' ? 80 : tipo === 'senal' ? 70 : 60));
    filas.push([nombre, f1(s.wall_s), f1(s.time_s), f1(s.contingencia_s), f1(s.pausa_s), String(s.contingencyEvents), `${f1(antes.speed_mps * 3.6, 2)} → ${f1(despues.speed_mps * 3.6, 2)}`, f1(s.distance_m - base.summary.distance_m, 3)]);
  }
  add('A02-A03', 'Desconexión de 10 s y pausa de 20 s (RECORRIDO-PRUEBA-02, 80 rpm sentada)', 'sintética',
    `${tabla(['Caso', 'Reloj de pared (s)', 'Reloj de carrera (s)', 'Sin señal (s)', 'Pausa (s)', 'Eventos de desconexión', 'Velocidad antes → después (km/h)', 'Δ distancia final (m)'], filas)}
La velocidad al reanudar es la misma que al cortar: la física y el reloj de carrera se congelan. Falta probarlo con el sensor real.`);
}

/* -------- Duraciones de las plantillas -------- */
{
  const filas = [P.RECORRIDO, ...P.PLANTILLAS_02].map((e) => {
    const r = M.simularPolitica(e, X.politicaPostura('respetar', { rpm: (post, c) => c.tramo.rpm }), { traza: false }).resultado;
    const req = e.segments.filter((s) => s.requiredPosture && s.requiredPosture !== 'free').length;
    return [e.id, e.modelVersion, String(e.segments.length), M.esDistancia(e) ? `${f1(M.longitudTotal(e), 0)} m` : `${f1(e.segments.reduce((a, s) => a + s.duration_s, 0), 0)} s`, `${Math.floor(r.summary.time_s / 60)}:${String(Math.round(r.summary.time_s % 60)).padStart(2, '0')}`, String(req), [...new Set(e.segments.map((s) => s.level))].sort().map(N).join(' ')];
  });
  add('F', 'Plantillas: duración estimada con las cadencias de planificación y respetando posturas', 'sintética', tabla(['Plantilla', 'Modelo', 'Tramos', 'Largo', 'Duración estimada', 'Tramos con postura requerida', 'Niveles'], filas));
}

const md = `# Race Lab L0.2 · experimentos\n\nGenerado con \`node tests/experimentos-L02.mjs${G ? ' <grabación>' : ''}\` · modelo ${M.MODEL_VERSION} · ${new Date().toISOString().slice(0, 10)}.\n` +
  `Tipo de cada prueba: **sintética** (física con entradas fijas), **grabación real** (muestras de la sesión del 21-dic) o **bici** (no hay en este informe).\n\n` +
  sec.map((s) => `## ${s.id} · ${s.titulo}\n\n_Tipo: ${s.tipo}_\n\n${s.cuerpo}\n`).join('\n');
fs.writeFileSync(new URL('experimentos.md', dir), md);
fs.writeFileSync(new URL('experimentos.json', dir), JSON.stringify(M.redondear6({ generado: new Date().toISOString(), modelo: M.MODEL_VERSION, conGrabacion: !!G, datos }), null, 1));
console.log(`${sec.length} experimentos. Informe en docs/race-lab/evidencia-L0.2/experimentos.md`);
