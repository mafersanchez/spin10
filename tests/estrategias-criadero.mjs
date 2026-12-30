// Estrategias de juego del criadero: quién corre, quién entrena, quién cría y a quién se compra.
// Uso: npm run estrategias-criadero   → docs/criadero/evidencia/estrategias.md y .csv
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { writeFileSync } from 'node:fs';
import * as K from '../criadero/catalogo.js';
import * as M from '../criadero/motor.js';

const N = 24, SEM = 52;
const sinCria = { politicaCria: 'ninguna', naturalActiva: false }, sinCamp = { campAuto: false };
const e = (grupo, nombre, p) => ({ grupo, nombre, p });
export const CASOS = [
  e('Una decisión cada vez', 'Base: mitad mejores y mitad promesas, cría cuidada, campamento mixto', {}),
  e('Quién corre', 'Las mejores del perfil', { politicaFormacion: 'mejores' }), e('Quién corre', 'Siempre las mismas', { politicaFormacion: 'fijas' }), e('Quién corre', 'Las menos gastadas', { politicaFormacion: 'rotar' }), e('Quién corre', 'Las promesas por desarrollar', { politicaFormacion: 'desarrollo' }),
  e('Quién entrena', 'Nadie', sinCamp), e('Quién entrena', 'Solo juveniles', { politicaCampamento: 'juveniles' }), e('Quién entrena', 'Solo las mejores gastadas', { politicaCampamento: 'veteranas' }), e('Quién entrena', 'Juveniles y las menos desarrolladas', { politicaCampamento: 'desarrollo' }),
  e('Quién cría', 'Nadie', sinCria), e('Quién cría', 'Las mejores, sin mirar parentesco', { politicaCria: 'mejores' }), e('Quién cría', 'Mezcla de especies', { politicaCria: 'diversidad' }), e('Quién cría', 'Entre parientes', { politicaCria: 'consanguinea' }),
  e('A quién compras', 'A nadie', { compraCada: 0, regaloSemana: 0 }), e('A quién compras', 'La mejor para el objetivo', { politicaCompra: 'objetivo' }), e('A quién compras', 'La de vida más larga', { politicaCompra: 'longeva' }), e('A quién compras', 'La más estable', { politicaCompra: 'estable' }),
  ...K.ESTRATEGIAS.map((x) => e('Partidas completas', x.nombre.replace('Historia · ', ''), x.p)),
  ...Object.values(K.ADMINISTRADORES).map((x) => e('Administradores', x.nombre, x.p)),
];
export const configDe = (p, semilla) => { const c = K.configDe('PROGRESION'); c.semilla = semilla; Object.assign(c.p, { semanas: SEM, premioAuto: true }, p); return c; };
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
export function medir(s) {
  const w = s.semanas, mad = w.map((x) => 100 * x.madurez), l = s.eventos.find((x) => x.tipo === 'desbloqueo'); let mx = 0, caida = 0, baja = 0;
  for (const m of mad) { if (m < mx - 2) baja++; caida = Math.max(caida, mx - m); mx = Math.max(mx, m); }
  const puestos = s.carreras.filter((r) => r.dia > 84).flatMap((r) => r.formacion), cr = puestos.filter((i) => M.bestia(s, i).padres).length;
  return { m12: mad[12], m26: mad[26], m52: mad[52], mejor26: w[26].mejorNivel, leg: l ? M.semanaDe(l.dia) : 99, caida, baja, omitidas: s.omitidas, crias: (100 * cr) / Math.max(1, puestos.length), activas: w[52].vivas, retiradas: s.bestias.filter((b) => b.retiro != null).length, ganadas: w[52].ganadas };
}
if (isMainThread && process.argv[1]?.endsWith('estrategias-criadero.mjs')) {
  const cola = CASOS.map((_, i) => i), R = [];
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => { while (cola.length) { const i = cola.shift(); R[i] = await new Promise((r, j) => new Worker(new URL(import.meta.url), { workerData: { caso: i } }).on('message', r).on('error', j)); } }));
  const f = (x, d = 0) => x.toFixed(d).replace('.', ','), m = (xs, k) => med(xs.map((x) => x[k]));
  let md = `# Estrategias de juego del criadero\n\nModelo ${K.MODELO}. Generado con \`npm run estrategias-criadero\`. Escenario PROGRESION, ${SEM} semanas, ${N} semillas por fila, mediana salvo que se indique. Madurez = nivel medio de las cuatro mejores frente al máximo de la escala.\n`, csv = 'grupo,estrategia,semilla,' + Object.keys(R[0][0]).join(',') + '\n', g = '';
  CASOS.forEach((c, i) => {
    if (c.grupo !== g) { g = c.grupo; md += `\n## ${g}\n\n| Estrategia | Madurez sem. 12 | sem. 26 | sem. 52 | Peor corrida | Llegan al 90 % | Legendarias (semana) | Sin legendarias | Mayor caída | Sesiones perdidas | Puestos de crías | Activas |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n`; }
    const x = R[i], l = m(x, 'leg'); md += `| ${c.nombre} | ${f(m(x, 'm12'))} % | ${f(m(x, 'm26'))} % | ${f(m(x, 'm52'))} % | ${f(Math.min(...x.map((y) => y.m52)))} % | ${x.filter((y) => y.m52 >= 90).length} de ${N} | ${l === 99 ? 'nunca' : l} | ${x.filter((y) => y.leg === 99).length} | ${f(m(x, 'caida'))} | ${m(x, 'omitidas')} | ${f(m(x, 'crias'))} % | ${m(x, 'activas')} |\n`;
    x.forEach((y, j) => { csv += `"${c.grupo}","${c.nombre}",${j + 1},${Object.values(y).map((v) => Math.round(v * 100) / 100).join(',')}\n`; });
  });
  const d = new URL('../docs/criadero/evidencia/', import.meta.url); writeFileSync(new URL('estrategias.md', d), md); writeFileSync(new URL('estrategias.csv', d), csv); console.log(md);
} else if (!isMainThread && workerData?.caso != null) parentPort.postMessage(Array.from({ length: N }, (_, i) => medir(M.simular(configDe(CASOS[workerData.caso].p, i + 1)))));
