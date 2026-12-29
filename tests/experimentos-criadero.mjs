// Corre los experimentos del laboratorio de criadero (varias semillas, en paralelo) → docs/criadero/evidencia/
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync, mkdirSync } from 'node:fs';
import { cpus } from 'node:os';
import * as K from '../criadero/catalogo.js';
import { repetir, METRICAS } from '../criadero/comparar.js';
import { csvComparacion } from '../criadero/exportar.js';

const base = { regaloSemana: 1, compraCada: 3, politicaCria: 'cuidada', asistidaPlazas: 1, semanas: 52 };
const v = (g, id, p, semillas = 12) => ({ g, id, p: { ...base, ...p }, semillas });
const prog = (o) => ({ ...K.PRESETS.find((x) => x.id === 'PROGRESION').p, premioAuto: true, semanas: 52, ...o }), tres = { compraCada: 3, mejoraAdquisicion: 25, mejoraCria: 0 }, sin = { politicaCria: 'ninguna', naturalActiva: false };
export const LISTA = [
  v('Progresión objetivo', 'Buen manejo: rota, cría y campamentos', prog({})), v('Progresión objetivo', 'Buen manejo, sin ninguna cría', prog(sin)), v('Progresión objetivo', 'Siempre las mismas, con cría y campamentos', prog({ politicaFormacion: 'fijas' })), v('Progresión objetivo', 'Siempre las mismas, sin cría ni campamentos', prog({ politicaFormacion: 'fijas', campAuto: false, ...sin })), v('Progresión objetivo', 'Buen manejo, sin compras', prog({ regaloSemana: 0, compraCada: 0 })), v('Progresión objetivo', 'Sin puntos de retiro', prog({ premioRetiro: 0 })), v('Progresión objetivo', '30 puntos de retiro', prog({ premioRetiro: 30 })),
v('Cuándo importa criar', 'Compras cada 3 semanas, con cría', prog(tres)), v('Cuándo importa criar', 'Compras cada 3 semanas, sin ninguna cría', prog({ ...tres, ...sin })), v('Cuándo importa criar', 'Compras cada 6 semanas, crías que no mejoran', prog({ mejoraCria: 0 })),
  v('Fuentes de bestias', 'Solo las cuatro iniciales', { regaloSemana: 0, compraCada: 0, politicaCria: 'ninguna' }),
  v('Fuentes de bestias', 'Compras, sin crianza asistida', { politicaCria: 'ninguna' }),
  v('Fuentes de bestias', 'Compras y crianza asistida (1 plaza)', {}),
  v('Fuentes de bestias', 'Compras y crianza asistida (2 plazas)', { asistidaPlazas: 2 }),
  v('Fuentes de bestias', 'Crianza asistida sin compras', { regaloSemana: 0, compraCada: 0 }),
  v('Sesiones por semana', '2 sesiones', { sesionesSemana: 2 }), v('Sesiones por semana', '4 sesiones', { sesionesSemana: 4 }),
  v('Vida deportiva', 'Vida 35', { vidaUnica: 35 }), v('Vida deportiva', 'Vida 70', { vidaUnica: 70 }), v('Vida deportiva', 'Vida 120', { vidaUnica: 120 }),
  v('Parentesco', 'Buscar parientes, sin compras', { regaloSemana: 0, compraCada: 0, politicaCria: 'consanguinea' }), v('Parentesco', 'Buscar parientes, sin riesgo por parentesco', { regaloSemana: 0, compraCada: 0, politicaCria: 'consanguinea', consanguinidad: 0 }),
  v('Riesgo y viabilidad', 'Riesgo 0 %', { riesgoAsistida: 0, riesgoNatural: 0 }), v('Riesgo y viabilidad', 'Riesgo 40 %', { riesgoAsistida: 40, riesgoNatural: 40 }), v('Riesgo y viabilidad', 'Estabilidad por bandas', { modoEstabilidad: 'umbrales' }),
  v('Natural', 'Natural apagada', { naturalActiva: false }), v('Natural', 'Natural 10 % diario y 5 plazas', { naturalProb: 10, naturalPlazas: 5 }),
  v('Desarrollo', 'Desarrollo libre 70 %', { umbralGeneral: 70 }), v('Desarrollo', 'Desarrollo libre 100 %', { umbralGeneral: 100 }), v('Desarrollo', 'Sin límite avanzado', { presupuestoAvanzado: 100 }), v('Desarrollo', 'Ganancia por sesión doble', { gananciaSesion: 1.6, recursosSesion: 8 }), v('Desarrollo', 'Campamentos automáticos', { campAuto: true }), v('Desarrollo', 'Campamentos automáticos, solo maduras', { campAuto: true, campJuvenil: false }), v('Desarrollo', 'Puntos a la de mejor futuro', { politicaRecursos: 'mejor' }), v('Desarrollo', 'Puntos a la menos desarrollada', { politicaRecursos: 'parejo' }),
  v('Por qué la crianza rinde poco', 'Corren siempre las mejores', { politicaFormacion: 'mejores' }), v('Por qué la crianza rinde poco', 'Potencial casi exacto a la vista', { rangoVisible: 2 }), v('Por qué la crianza rinde poco', 'Doble variedad genética', { variedadInterna: 20 }),
  v('Por qué la crianza rinde poco', 'Doble variedad y potencial a la vista', { variedadInterna: 20, rangoVisible: 2 }), v('Por qué la crianza rinde poco', 'Crías nacen al 50 % de desarrollo', { actualCria: 50 }), v('Por qué la crianza rinde poco', 'Todo lo anterior y ganancia doble', { variedadInterna: 20, rangoVisible: 2, actualCria: 50, gananciaSesion: 1.6, recursosSesion: 8 }),
  v('Por qué la crianza rinde poco', 'Lo mismo sin crianza asistida', { variedadInterna: 20, rangoVisible: 2, actualCria: 50, gananciaSesion: 1.6, recursosSesion: 8, politicaCria: 'ninguna' }),
  v('Largo plazo (3 años)', 'Sin alteración', { semanas: 156 }, 6), v('Largo plazo (3 años)', 'Alteración en cada cruce', { semanas: 156, infraAlteracion: true, alterAuto: true }, 6), v('Largo plazo (3 años)', 'Alteración, sin compensación ni margen', { semanas: 156, infraAlteracion: true, alterAuto: true, correlacion: 0, envolventeHibrida: 100, margenEspecie: 40 }, 6),
  v('Largo plazo (3 años)', 'Con raras y excepcionales', { semanas: 156, mercadoRaras: true, mercadoExcepcionales: true, infraCrianza: true }, 6),
];
if (!isMainThread) {
  parentPort.on('message', async (i) => { const x = LISTA[i], c = K.configBase({ id: 'E' + String(i + 1).padStart(2, '0'), nombre: x.id, p: x.p }); const e = K.validarConfig(c); if (e.length) throw new Error(x.id + e[0].mensaje); parentPort.postMessage([i, await repetir(c, x.semillas)]); });
} else {
  const R = [], n = Math.min(cpus().length, 8); let sig = 0;
  const orden = LISTA.map((_, i) => i).sort((a, b) => LISTA[b].p.semanas - LISTA[a].p.semanas);
  await Promise.all(Array.from({ length: n }, () => new Promise((ok, mal) => { const w = new Worker(new URL(import.meta.url)); const da = () => (sig < orden.length ? w.postMessage(orden[sig++]) : (w.terminate(), ok())); w.on('message', ([i, r]) => { R[i] = r; da(); }); w.on('error', mal); da(); })));
  const f = (r, k, t) => { const x = r.series[k][t], d = METRICAS[k].dec ?? 1; return x?.n ? x.media.toFixed(d).replace('.', ',') + (x.n < r.semillas.length ? ` (${x.n}/${r.semillas.length})` : '') : '—'; };
  let md = `# Experimentos del laboratorio de criadero\n\nModelo ${K.MODELO}. Generado con \`npm run experimentos-criadero\`. Rutina automática, objetivo perfil fuerza, 12 semillas por fila (6 en tres años). Salvo lo que dice cada fila: 3,5 sesiones por semana, regalo en la semana 1, una compra cada 3 semanas y una plaza asistida.\n\nNota = media de las cuatro mejores maduras en el perfil fuerza. Potencial = media de las cuatro con más potencial en ese perfil. Categoría = la más alta que supera esa nota (media). "(n/12)" = corridas que aún tenían cuatro bestias maduras.\n`;
  for (const g of [...new Set(LISTA.map((x) => x.g))]) { md += `\n## ${g}\n\n| Condición | Nota sem. 12 | Nota sem. 26 | Nota final | Final, 4 perfiles | Potencial inicial | Potencial final | Activas | Omitidas | Categoría | Mejor nivel sem. 26 | Legendarias al final | Parentesco | Estabilidad | Generación |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`; LISTA.forEach((x, i) => { if (x.g !== g) return; const r = R[i], T = x.p.semanas; md += `| ${x.id} | ${f(r, 'plantel', 12)} | ${f(r, 'plantel', 26)} | ${f(r, 'plantel', T)} | ${f(r, 'todos', T)} | ${f(r, 'futuro', 0)} | ${f(r, 'futuro', T)} | ${f(r, 'activas', T)} | ${f(r, 'omitidas', T)} | ${f(r, 'supera', T)} | ${f(r, 'mejorNivel', 26)} | ${f(r, 'legendarias', T)} | ${f(r, 'F', T)} | ${f(r, 'estabilidad', T)} | ${f(r, 'generacion', T)} |\n`; }); }
  mkdirSync(new URL('../docs/criadero/evidencia/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../docs/criadero/evidencia/experimentos.md', import.meta.url), md); writeFileSync(new URL('../docs/criadero/evidencia/experimentos.csv', import.meta.url), csvComparacion(R)); console.log(md);
}
